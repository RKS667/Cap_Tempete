// L'ecran du donjon d'Impel Down : la coupe de la prison a gauche, ceux qui attendent au milieu, le sac et le choix a droite. Regles : donjon.js.
var DESCENTE = (function (D, P, DONJON, DANGER, CARTOUCHE, BILAN, HISTOIRE, EVOLUTIONS, SONS, AIRS) {
  'use strict';

  const TIC = 1000, GRAINE = 5, ORDRE = ['ecus', 'planches', 'pieces', 'offertes'];
  const REGLES = [
    ['fleche', 'Plus tu descends, plus c\'est dur, et plus le sac se remplit.'], ['sac', 'Après chaque étage, tu remontes avec le sac, ou tu continues.'], ['alerte', 'Une défaite ou un abandon, et tout le sac reste en bas.'], ['equipage', 'L\'équipe ne change plus avant la remontée.'], ['cap', 'Un combat perdu rend tout le donjon plus facile, surtout si tu tombes tôt. Remonter avec le sac le rend plus dur, de 1 % par étage pris. Le sac suit.'],
  ];
  const duree = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m ? `${m} min ${String(s % 60).padStart(2, '0')}` : `${s} s`; };
  /** « Étage 5,5 ». Le dernier n'a pas de numero. */
  const nomEtage = (k) => (DONJON.ETAGES[k].num ? `étage ${DONJON.ETAGES[k].num}` : 'fond sans nom'), majuscule = (t) => t[0].toUpperCase() + t.slice(1);
  /** Ou en est la difficulte, si elle a change : « Donjon plus dur : +12 % de danger, et de butin ». */
  const direGarde = (g) => { const n = Math.round((g - 1) * 100); return n ? `${n > 0 ? 'Donjon plus dur' : 'Donjon plus facile'} : ${n > 0 ? '+' : '−'}${Math.abs(n)} % de danger à tous les étages, et de butin.` : null; };
  /** Ce que la defaite vient de changer : « Le donjon devient plus facile : 20 % de danger en moins à tous les étages. » avant, apres : son poids. Au demi pour cent pres. */
  const direRelache = (avant, apres) => { const n = Math.round((1 - apres / avant) * 200) / 2; return n > 0 ? `Le donjon devient plus facile : ${String(n).replace('.', ',')} % de danger en moins à tous les étages.` : 'Le donjon est déjà au plus facile.'; };
  /** Et ce qu'une remontee change : « Le donjon devient plus dur : 5 % de danger en plus à tous les étages, et de butin. » */
  const direRenfort = (avant, apres) => { const n = Math.round((apres / avant - 1) * 200) / 2; return n > 0 ? `Le donjon devient plus dur : ${String(n).replace('.', ',')} % de danger en plus à tous les étages, et de butin.` : 'Le donjon est déjà au plus dur.'; };
  const vide = (sac) => ORDRE.every((k) => !sac[k]);

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, noter: { niveaux, maitrises, contrats }, prix: { ecus, planches, pieces, tournees }, equipage, sortir, fruit(cle), quitter }. */
  function creer(ctx, jeu) {
    const { el } = ctx, bouton = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom);
    let avant = null; // la partie telle qu'elle etait en haut de l'escalier, pour montrer les niveaux gagnes a la remontee
    const butin = (g) => ORDRE.filter((k) => g[k]).map((k) => jeu.prix[k === 'offertes' ? 'tournees' : k](g[k]));

    /** Ce qu'on gagne au bout, en tete de la grille : le grand coffre, son fruit, et le sac entier. */
    function tresor(p) {
      const { coffre, tout, fruit } = DONJON.tresor(p); return el('div', { classe: 'descente-tresor' }, el('b', {}, 'À gagner tout en bas'), fruit ? el('p', { classe: 'fruit' }, el('strong', {}, 'Un fruit du démon'), fruit === 'sur' ? ' assuré la première fois' : ` : 1 chance sur ${DONJON.UN_FRUIT_SUR}`) : null,
        el('p', { classe: 'lot' }, ...butin(coffre)), el('p', { classe: 'tout' }, el('span', {}, 'Avec le sac des huit étages : '), ...butin(tout)));
    }

    // --- la coupe de la prison ------------------------------------------------------------------
    /** fait : combien d'etages sont pris ; la : ou l'on se tient, null quand on est en haut. */
    function coupe(fait, la, sac) {
      const p = jeu.partie(), record = DONJON.lire(p).record, chef = la === null ? null : ctx.moteur().vignette(P.imageDe(p, p.equipe[0]), 44, 44, 'tete');
      const etage = (et, k) => { const etat = k < fait ? 'pris' : k === la ? 'ici' : 'ferme', coffre = k === DONJON.DERNIER - 1; return el('li', { classe: etat + (coffre ? ' au-fond' : ''), style: `--vue: url(../assets/lieux/donjon_${k + 1}.jpg)`, 'aria-current': k === la ? 'step' : false }, el('b', { classe: et.num && et.num.length > 1 ? 'long' : '' }, et.num || '?'), el('span', {}, el('strong', {}, et.nom), el('small', {}, k < fait ? 'Franchi' : k === la ? 'Tu es ici' : coffre ? 'Le grand coffre est là' : k < record ? 'Déjà vu' : et.sous)), el('i', { 'aria-hidden': 'true' })); };
      return el('nav', { classe: 'coupe', 'aria-label': 'Les huit étages', style: `--etages: ${DONJON.DERNIER}` }, el('h2', {}, 'Impel Down'), el('ol', {}, ...DONJON.ETAGES.map(etage), chef ? el('span', { classe: 'coupe-moi', style: `--rang: ${la}`, 'aria-hidden': 'true' }, chef) : null), el('div', { classe: 'coupe-sac' + (vide(sac) ? ' vide' : '') }, el('b', {}, 'Dans le sac'), vide(sac) ? el('span', { classe: 'rien' }, 'Rien pour l\'instant') : el('span', {}, ...butin(sac))));
    }
    /** Pose l'ecran : le vrai lieu, ceux qui s'y tiennent, et les trois colonnes. */
    function poser(k, images, ...colonnes) {
      const et = DONJON.ETAGES[k], relief = Boolean(ctx.moteur().fond); ctx.afficher(ctx.fondDecor(et.biome, GRAINE, images, 'palier', DONJON.lieu(k)), el('section', { classe: 'descente' }, relief ? null : el('div', { classe: 'descente-debout', 'aria-hidden': 'true' }, ...images.map((i) => ctx.moteur().vignette(i, 150, 190))), ...colonnes, bouton('Menu', jeu.quitter, 'petit descente-menu', { title: 'Revenir au menu. Ta descente t\'attendra.' })));
      const b = ctx.scene.querySelector('.descente .principal:not(:disabled)'); if (b) b.focus({ preventScroll: true }); SONS.musique(AIRS.pourLieu({ ile: et.ile || DONJON.ILE, zone: et.ou[0], biome: et.biome }));
    }

    // --- en haut, devant la grille -----------------------------------------------------------------
    function descentes() {
      const temps = el('b', {}, ''), points = el('span', { classe: 'jetons', 'aria-hidden': 'true' }), texte = el('p', {}), n = el('div', { classe: 'descente-reste' }, points, texte); let montre = null;
      const dire = () => { const { restantes, attente } = DONJON.passages(jeu.partie()); if (montre !== restantes) { if (montre !== null && restantes > montre) { grille(); return false; } montre = restantes; points.replaceChildren(...Array.from({ length: DONJON.DESCENTES }, (_, k) => el('i', { classe: k < restantes ? 'plein' : '' }))); texte.replaceChildren(restantes ? `${CARTOUCHE.pluriel(restantes, 'descente')} sur ${DONJON.DESCENTES}. ` : 'La grille est fermée. ', ...(attente ? ['Trois nouvelles dans ', temps, '.'] : [])); } temps.textContent = duree(attente); return true; };
      dire(); let vue = false; const tour = setInterval(() => { if (!n.isConnected) { if (vue) clearInterval(tour); return; } vue = true; if (!dire()) clearInterval(tour); }, TIC); return n;
    }
    function grille(avis = '') {
      const p = jeu.partie(), { record, reussies, garde } = DONJON.lire(p), { restantes } = DONJON.passages(p);
      poser(0, p.equipe.map((id) => P.imageDe(p, id)), coupe(0, null, DONJON.VIDE), el('aside', { classe: 'panneau-ile serre' }, el('div', { classe: 'lieu-page' }, el('header', { classe: 'lieu-tete' }, el('p', { classe: 'sorte' }, 'La grille'), el('h2', {}, 'Les enfers')),
        avis ? el('p', { classe: 'attention' }, avis) : null, tresor(p), el('p', {}, 'Hannyabal, directeur par intérim, jure que ses six étages tiennent encore. Il a parié la caisse de la prison. Derrière lui, un détenu lève les mains et déplie huit doigts.'),
        el('ul', { classe: 'descente-regles' }, ...REGLES.map(([ico, t]) => el('li', { 'data-ico': ico }, t))), descentes(), record ? el('p', { classe: 'descente-record' }, el('b', {}, 'Ton record : '), reussies ? `le fond, ${reussies} fois.` : `${nomEtage(record - 1)}.`) : null, direGarde(garde) ? el('p', { classe: 'descente-garde' }, direGarde(garde)) : null),
      el('div', { classe: 'rangee' }, bouton('Descendre', entrer, 'principal', { disabled: !restantes }), bouton('Équipe', jeu.equipage), bouton('Partir', jeu.sortir))));
    }
    function entrer() { const p = jeu.partie(), q = DONJON.entrer(p); if (q === p) { grille(); return; } avant = p; jeu.avancer(q, true); SONS.jouer('cloche'); palier(); }

    // --- sur un palier -------------------------------------------------------------------------------
    /** arrivee : ce qu'on vient de gagner, null si l'on n'a encore rien battu. */
    function palier({ arrivee = null, avis = '' } = {}) {
      const p = jeu.partie(), { cours } = DONJON.lire(p), k = cours.fait, x = DONJON.etage(p), moyen = P.niveauMoyen({ ...p, equipe: cours.equipe }), nom = x.ennemis[0].surnom || D.PERSOS[x.qui].nom;
      const feuille = el('aside', { classe: 'panneau-ile serre' }, el('div', { classe: 'lieu-page' }, CARTOUCHE.entete(el, x.nom, x.niveau, moyen, `${x.dernier ? 'Sans numéro' : majuscule(nomEtage(k))} (${x.rang} sur ${DONJON.DERNIER})`), avis ? el('p', { classe: 'attention' }, avis) : null, el('p', {}, el('em', {}, x.sous + ' '), x.texte), CARTOUCHE.troupe(el, ctx.moteur().vignette, [x.ennemis]), el('p', { classe: 'objectif' }, el('b', {}, 'Objectif\u00a0: '), HISTOIRE.objectif('chef', [x.qui])), x.eau < DONJON.INONDE ? el('p', { classe: 'descente-eau' }, `La mer est tout près : l'eau monte dès la manche ${x.eau}.`) : null, DANGER.jauge(el, x.danger),
        el('div', { classe: 'lieu-butin' + (x.dernier ? ' tresor' : '') }, el('span', {}, x.dernier ? 'Le grand coffre' : 'À prendre'), x.dernier && DONJON.tresor(p).fruit === 'sur' ? el('strong', { classe: 'fruit' }, 'Un fruit du démon') : null, ...butin(x.gain)), k ? el('p', { classe: 'descente-choix' }, 'Si tu perds ici, tout le sac est perdu.') : null),
      el('div', { classe: 'rangee' }, bouton(!k ? 'Combattre' : x.dernier ? 'Descendre tout au fond' : `Descendre à l'${nomEtage(k)}`, combattre, 'principal'), k ? bouton('Remonter avec le sac', remonter, 'dore') : null));
      poser(k, x.ennemis.map((m) => EVOLUTIONS.image(m)), coupe(k, k, cours.sac), arrivee ? el('div', { classe: 'descente-pris', role: 'status' }, el('b', {}, `${majuscule(nomEtage(k - 1))} franchi`), el('span', {}, ...butin(arrivee), 'dans le sac')) : null, el('div', { classe: 'descente-chef' }, el('small', {}, 'Il t\'attend en bas'), el('b', {}, nom)), feuille);
    }
    async function combattre() {
      const p = DONJON.engager(jeu.partie()), x = DONJON.etage(p), k = x.rang - 1; jeu.avancer(p, true);
      const r = await jeu.livrer({ id: DONJON.ILE, biome: x.biome }, DONJON.combat(p), { titre: x.dernier ? x.nom : `${majuscule(nomEtage(k))} : ${x.nom}`, note: 'Si tu perds ou si tu abandonnes, le sac est perdu.', air: 'gardien', lieu: DONJON.lieu(k), fiche: { genre: 'donjon', lieu: `etage${x.rang}` }, chef: x.dernier });
      if (r.issue !== 'victoire') { perdu(p, x, r.issue); return; }
      const g = DONJON.gagner(p, r); jeu.avancer(g.p, true); jeu.noter.contrats(g.payes);
      if (g.fini) { fond(g, DONJON.lire(p).garde); return; } jeu.noter.niveaux(g.montees); jeu.noter.maitrises(g.maitrises); SONS.jouer('parfait'); palier({ arrivee: g.gain });
    }
    function perdu(p, x, issue) {
      const { cours: { sac }, garde } = DONJON.lire(p), battu = issue === 'defaite', q = DONJON.perdre(p, Date.now(), battu); jeu.avancer(battu ? jeu.lecon(q, x.niveau) : q); avant = null;
      ctx.ecranDefaite(() => grille(), jeu.sortir, `On vous remonte par le col, et on vous pose devant la grille. ${vide(sac) ? 'Le sac était vide, au moins.' : 'Le sac est resté en bas.'}`, el('div', {}, vide(sac) ? null : el('p', { classe: 'sac-perdu' }, el('b', {}, 'Perdu : '), ...butin(sac)), battu ? el('p', { classe: 'descente-garde' }, direRelache(garde, DONJON.lire(q).garde)) : null));
    }

    // --- la remontee ------------------------------------------------------------------------------------
    /** Le sac se vide sur le pont. fruit : celui du grand coffre, s'il y en avait un. */
    function verser({ titre, mots, sac, k, garde, fruit = null }) {
      const p = jeu.partie(), { restantes } = DONJON.passages(p), et = DONJON.ETAGES[k], depuis = avant && avant.equipe.every((id) => P.possede(p, id)) ? { ...avant, equipe: p.equipe } : p; avant = null; SONS.musique('victoire'); SONS.jouer('victoire');
      const suite = () => { if (fruit) jeu.fruit(fruit).then(() => grille()); else grille(); };
      BILAN.montrer(ctx, { biome: et.biome, lieu: DONJON.lieu(k), titre, mots, avant: depuis, apres: p, recrues: [], gagner: () => SONS.jouer('parfait'), blocs: [fruit ? el('p', { classe: 'defi-gagne' }, el('b', {}, 'Tout au fond du coffre : '), 'un fruit du démon.') : null, el('p', { classe: 'descente-garde' }, direRenfort(garde, DONJON.lire(p).garde)), el('p', {}, restantes ? `Encore ${CARTOUCHE.pluriel(restantes, 'descente')} avant que la grille se ferme.` : 'La grille se ferme derrière toi. Elle rouvrira dans une heure.')],
        gains: [{ classe: 'ecus', valeur: sac.ecus, ecrire: (n) => `+${n} berrys` }, { classe: 'planches', valeur: sac.planches, ecrire: (n) => '+' + CARTOUCHE.pluriel(n, 'planche') }, ...(sac.pieces ? [{ classe: 'gemmes', valeur: sac.pieces, ecrire: (n) => '+' + CARTOUCHE.pluriel(n, 'pièce') }] : []), ...(sac.offertes ? [{ classe: 'tournees', valeur: sac.offertes, ecrire: (n) => '+' + CARTOUCHE.pluriel(n, 'tournée') + (n > 1 ? ' offertes' : ' offerte') }] : [])],
        boutons: [bouton(fruit ? 'Voir le fruit' : 'Revenir à la grille', suite, 'principal'), fruit ? null : bouton('Partir', jeu.sortir)] });
    }
    function remonter() { const { cours, garde } = DONJON.lire(jeu.partie()), r = DONJON.remonter(jeu.partie()); jeu.avancer(r.p); jeu.noter.contrats(r.payes); verser({ titre: 'Le sac est à toi !', mots: `Vous remontez avant ${cours.fait + 1 === DONJON.DERNIER ? 'le ' : 'l\''}${nomEtage(cours.fait)}. En haut, Hannyabal compte les étages, et il blêmit.`, sac: r.sac, garde, k: cours.fait - 1 }); }
    const fond = (g, garde) => verser({ titre: 'Le fond d\'Impel Down !', mots: 'Huit étages, et plus rien en dessous. Hannyabal a perdu son pari. Il en avait compté six. Il demande si tu peux ne pas l\'écrire dans le registre.', sac: g.sac, garde, k: DONJON.DERNIER - 1, fruit: g.fruit });

    /** Ouvre le donjon : la descente en cours, ou la grille. */
    function ouvrir() {
      const { p, issue } = DONJON.reprendre(jeu.partie()); if (p !== jeu.partie()) jeu.avancer(p);
      if (DONJON.lire(p).cours) { palier({ avis: issue === 'reprise' ? 'Le combat s\'était coupé. Tu peux le refaire, une seule fois.' : '' }); return; } grille(issue === 'perdue' ? 'Le combat s\'est coupé deux fois : le sac est resté en bas.' : '');
    }
    return { ouvrir };
  }

  /** L'histoire d'Impel Down vient de finir : la prison devient un donjon, et voici comment. La promesse dit si l'on y descend tout de suite. */
  const DITES = [['Huit étages, un combat à chaque fois', 'Plus tu descends, plus c\'est dur, et plus ton sac se remplit.'], ['Remonter, ou continuer', 'Après chaque victoire, sors avec ton sac, ou tente l\'étage du dessous.'], ['Une défaite, et le sac est perdu', `Il faut tout reprendre du premier étage. Tu as ${DONJON.DESCENTES} descentes, puis une heure d\'attente.`], ['Tout en bas, le grand coffre', 'Un fruit du démon assuré la première fois, beaucoup de berrys, et des tournées offertes à la taverne.']];
  function presenter(el) {
    return new Promise((fini) => {
      let descendre = false; const oui = el('button', { classe: 'principal', clic: () => { descendre = true; d.close(); } }, 'Descendre maintenant'), non = el('button', { clic: () => d.close() }, 'Plus tard');
      const d = el('dialog', { classe: 'partance prison', 'aria-label': 'Le donjon d\'Impel Down' }, el('div', { classe: 'partance-vue', 'aria-hidden': 'true' }, el('img', { src: 'assets/scenes/impel_large.jpg', alt: '' })),
        el('div', { classe: 'partance-mots' }, el('p', { classe: 'partance-titre' }, 'On en sort une fois. Et deux ?'), el('h2', {}, 'Le donjon d\'Impel Down'), el('p', {}, 'La prison a refermé ses portes et remis du monde à chaque étage. Reviens quand tu veux : tente d\'atteindre le fond, et d\'en ressortir.'), el('ul', { classe: 'prison-regles' }, ...DITES.map(([a, b]) => el('li', {}, el('b', {}, a), el('span', {}, b)))),
          el('div', { classe: 'rangee' }, oui, non), el('p', { classe: 'partance-reste' }, 'Tu le retrouveras sur la carte, en choisissant Impel Down.')));
      d.addEventListener('close', () => { d.remove(); fini(descendre); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); oui.focus();
    });
  }
  /** L'enseigne du donjon, plantee au-dessus de la prison sur la carte : un clic, et on y est. Rien tant qu'il est ferme. */
  function enseigne(el, p, ouvrir) {
    if (!DONJON.ouvert(p)) return null; const { restantes, attente } = DONJON.passages(p), reste = restantes ? `${CARTOUCHE.pluriel(restantes, 'descente')} sur ${DONJON.DESCENTES}` : `Rouvre dans ${duree(attente)}`;
    return el('button', { classe: `ile donjon${restantes ? '' : ' repos'}`, 'data-donjon': true, 'aria-label': `Entrer dans le donjon. ${reste}`, clic: ouvrir }, el('b', {}, 'Le donjon'), el('small', {}, reste));
  }
  /** La ligne du donjon, dans le panneau de l'ile sur la carte. null tant qu'il est ferme. */
  function ligne(el, p, ouvrir) {
    if (!DONJON.ouvert(p)) return null; const { restantes, attente } = DONJON.passages(p); return el('div', { classe: 'donjon-ligne' }, el('p', {}, el('b', {}, 'Le donjon. '), restantes ? `${CARTOUCHE.pluriel(restantes, 'descente')} sur ${DONJON.DESCENTES}.` : `Rouvre dans ${duree(attente)}.`, el('small', {}, DONJON.tresor(p).fruit === 'sur' ? 'Au fond : un fruit du démon et le grand coffre.' : 'Au fond : le grand coffre.')), el('button', { classe: 'petit', clic: ouvrir }, 'Descendre'));
  }
  return { creer, ligne, enseigne, presenter, duree, direRelache, direRenfort };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DONJON !== 'undefined' ? DONJON : require('./donjon.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof CARTOUCHE !== 'undefined' ? CARTOUCHE : null, typeof BILAN !== 'undefined' ? BILAN : require('./bilan.js'), typeof HISTOIRE !== 'undefined' ? HISTOIRE : require('./histoire.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'));
if (typeof module !== 'undefined') module.exports = DESCENTE;
