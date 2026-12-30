// Les ecrans du Log Pose fou et du voyage de la semaine : le depart (palier et cale), les trois aiguilles, les bonus, les escales, le marchand, le retour. Regles : logpose.js ; textes des escales : escales_folles.js.
var AIGUILLES = (function (D, R, P, LOGPOSE, ESCALES, CARTOUCHE, BILAN, HISTOIRE, EVOLUTIONS, PARTANCE, LIEUX, SONS, AIRS, DIVINS, SAISON, TABLEAU) {
  'use strict';

  const L = LOGPOSE, GRAINE = 5, FIN_CALME = 4, nomDe = (id) => D.PERSOS[id].nom, pct = (v) => Math.max(1, Math.round(v * 100)), pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const REGLES = [['boussole', 'Dix îles tirées au hasard. Au bout, un Souverain et les siens.'], ['fleche', 'À chaque étape, choisis une aiguille. Plus elle s\'affole, plus l\'île est dure, et plus elle rapporte.'], ['etoile', 'Chaque victoire donne un bonus à choisir, valable jusqu\'au retour.'], ['coeur', 'Les blessures restent. Qui tombe K.O. ne se relève plus du voyage.'], ['sac', 'Le sac est à toi au bout du voyage. Sinon, tu n\'en gardes que les trois quarts.']];
  const GENRES = { calme: ['Aiguille calme', 'Un équipage de passage'], folle: ['Aiguille folle', 'Rude, mais deux bonus'], escale: ['Aiguille endormie', 'Pas de combat'], marche: ['Aiguille endormie', 'Un marchand'], gardien: ['Les trois aiguilles', 'Un gardien barre la route'], boss: ['Les trois aiguilles', 'La dernière île'] };
  const VUES = { marmites: 'jardin_riviere', oeil: 'oni_ciel' }; // deux iles sans decor d'histoire
  /** Le vrai lieu : son image pour la carte, et de quoi s'y battre. */
  const imageDe = (cap) => { const l = LIEUX.LIEUX[cap.biome].find((x) => x.nom === cap.lieu); return `${(l && PARTANCE.VUES[l.ile]) || VUES[l && l.ile] || 'logue_orage'}.jpg`; }, lieuDe = (cap) => LIEUX.theatre(cap.biome, cap.lieu);

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, noter: { niveaux, maitrises, contrats }, prix: { ecus, pieces, tournees }, fiche(id), sortir, quitter }. */
  function creer(ctx, jeu) {
    const { el } = ctx, bouton = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom), lire = () => L.lire(jeu.partie()), tete = (image, t = 50) => ctx.moteur().vignette(image, t, t, 'tete');
    let palier = null, cale = null, avant = null, hebdo = false; // ce qu'on prepare au port ; avant : la partie telle qu'elle etait au depart, pour montrer les niveaux gagnes ; hebdo : on prepare le voyage de la semaine
    const points = (n) => `${TABLEAU.milliers(n)} points`;
    const butin = (g) => [['ecus', 'ecus'], ['pieces', 'pieces'], ['offertes', 'tournees']].filter(([k]) => g[k]).map(([k, prix]) => jeu.prix[prix](g[k])), vide = (g) => !g.ecus && !g.pieces && !g.offertes;
    const fond = (cap, images = [], pose = 'palier') => ctx.fondDecor(cap.biome, GRAINE, images, pose, lieuDe(cap));
    const viser = () => { const b = ctx.scene.querySelector('.lp .principal:not(:disabled)'); if (b) b.focus({ preventScroll: true }); };

    // --- au port : le palier, et qui l'on emmene -------------------------------------------------------
    function preparer() { const l = lire(); palier = palier && palier <= l.haut ? palier : l.haut; const { places } = L.reglesDe(palier); if (!cale) cale = L.conseiller(jeu.partie(), palier); cale = cale.filter((id) => P.possede(jeu.partie(), id)).slice(0, places); }
    function echelle(l) {
      const n = Math.max(L.PALIERS.length, l.haut), marche = (_, k) => { const x = k + 1, ouvert = x <= l.haut, gagne = x <= l.gagnes; return el('li', {}, el('button', { classe: `${x === palier ? 'choisi ' : ''}${gagne ? 'gagne' : ouvert ? 'ouvert' : 'ferme'}`, disabled: !ouvert, 'aria-pressed': String(x === palier), 'data-palier': x, clic: () => { palier = x; cale = null; port(); } }, el('b', {}, String(x)), el('span', {}, el('strong', {}, L.nomDe(x)), el('small', {}, L.texteDe(x))), el('i', { 'aria-hidden': 'true' }))); };
      return el('nav', { classe: 'lp-echelle', 'aria-label': 'Paliers' }, el('h2', {}, 'Paliers'), el('p', {}, 'Chaque palier garde les contraintes d\'avant.'), el('ol', {}, ...Array.from({ length: n }, marche)));
    }
    const reglesPort = () => (hebdo ? L.reglesHebdo(SAISON.semaine()) : L.reglesDe(palier)), conseil = () => (hebdo ? L.conseillerHebdo(jeu.partie()) : L.conseiller(jeu.partie(), palier)), revoir = (change) => (hebdo ? portHebdo(change) : port(change));
    function embarquer(id) { const { places } = reglesPort(); cale = cale.includes(id) ? cale.filter((x) => x !== id) : cale.length < places ? [...cale, id] : cale; revoir(id); }
    /** Le choix de ceux qui montent a bord, le meme pour les deux voyages. */
    function quai(niveau) {
      const p = jeu.partie(), { places } = reglesPort(), gens = [...p.equipage].sort((a, b) => L.cranDe(b.id) - L.cranDe(a.id) || b.niveau - a.niveau), carte = (m) => { const dedans = cale.includes(m.id); return el('button', { classe: `lp-gars rang${L.cranDe(m.id)}${dedans ? ' dedans' : ''}`, 'aria-pressed': String(dedans), 'data-gars': m.id, disabled: !dedans && cale.length >= places, title: `${nomDe(m.id)}. ${dedans ? 'À bord' : 'Reste à terre'}`, clic: () => embarquer(m.id) }, tete(P.imageDe(p, m.id), 58), el('span', {}, nomDe(m.id)), el('i', { classe: `style-${D.PERSOS[m.id].style}`, 'aria-hidden': 'true' })); };
      return el('div', { classe: 'lp-cale ardoise' }, el('header', {}, el('h2', {}, 'Qui monte à bord ?'), el('b', { classe: cale.length < places ? 'reste' : '' }, `${cale.length} sur ${places}`), bouton('Les meilleurs', () => { cale = conseil(); revoir(); }, 'petit'), bouton('Vider', () => { cale = []; revoir(); }, 'petit')), el('div', { classe: 'lp-gens' }, ...gens.map(carte)), el('p', { classe: 'lp-pret' }, `Tout le monde part au niveau ${niveau}, avec au moins la moitié de ses évolutions et de ses talents, même les nouveaux. Le navire n'aide pas.`));
    }
    /** Affiche le port, sans faire sauter la liste, et rend la main la ou elle etait. */
    function amarrer(page, change) {
      const ancienne = ctx.scene.querySelector('.lp-gens'), haut = ancienne ? ancienne.scrollTop : 0; ctx.afficher(ctx.fondPaysage('route', 0), jeu.barre(), page);
      const g = ctx.scene.querySelector('.lp-gens'); if (g) g.scrollTop = haut; const f = change && ctx.scene.querySelector(`[data-gars="${change}"]`); if (f) f.focus({ preventScroll: true }); else viser(); if (!change) { const e = ctx.scene.querySelector('.lp-echelle .choisi'); if (e) e.scrollIntoView({ block: 'nearest' }); } SONS.musique('mer');
    }
    function port(change = null) {
      hebdo = false; preparer(); const l = lire(), niveau = L.niveauDe(jeu.partie());
      amarrer(el('section', { classe: 'page lp lp-port' }, echelle(l), quai(niveau),
        el('aside', { classe: 'lp-feuille' }, el('h2', {}, 'Le Log Pose fou'), el('ul', { classe: 'lp-regles' }, ...REGLES.map(([ico, t]) => el('li', { 'data-ico': ico }, t))), el('p', { classe: 'lp-prime' }, el('b', {}, palier > l.gagnes ? 'Première victoire : ' : 'Palier déjà gagné. '), ...(palier > l.gagnes ? [...butin(L.PREMIERE), ...cadeaux(palier)] : [palier > 1 ? `Le sac se remplit ${Math.round((L.sacDe(palier) - 1) * 100)} % plus vite qu'au palier 1.` : 'Le sac se remplit toujours.'])),
          el('div', { classe: 'rangee' }, bouton('Prendre la mer', partir, 'principal', { disabled: !cale.length }), bouton('Retour', jeu.sortir)))), change);
    }

    // --- le voyage de la semaine : le meme pour tous, et un classement ----------------------------------
    const tableau = TABLEAU.creer(ctx, jeu, { titre: 'Scores de la semaine', lignes: (p, monde) => TABLEAU.ranger(p, monde, (c) => (c.voyage && c.voyage.n === SAISON.semaine() ? c.voyage.s : 0)), vide: 'Personne n\'est encore parti.', sansNom: 'Choisis ton nom au Classé pour que les autres voient ton score.', seul: 'Personne d\'autre cette semaine, pour l\'instant.', accompagne: 'Remis à zéro chaque lundi.' });
    const payeDe = (g) => butin({ ...g, ecus: Math.round(L.prixDe({ niveau: P.niveauRevanche(jeu.partie()) }, g.ecus)) });
    function portHebdo(change = null) {
      if (!hebdo) cale = null; hebdo = true; const p = jeu.partie(), n = SAISON.semaine(), loi = L.loiDe(n), { record, pris } = L.lireHebdo(p); cale = (cale || conseil()).filter((id) => P.possede(p, id)).slice(0, reglesPort().places);
      const seuil = (x, k) => el('li', { classe: k < pris ? 'pris' : k === pris ? 'ici' : '' }, el('b', {}, TABLEAU.milliers(x.score)), el('span', {}, el('strong', {}, x.nom), el('span', { classe: 'lieu-butin' }, ...payeDe(x.gain))), el('i', { 'aria-hidden': 'true' }));
      amarrer(el('section', { classe: 'page lp lp-port lp-hebdo' },
        el('div', { classe: 'ass-feuille' }, el('h3', {}, 'Le voyage de la semaine'), el('p', {}, `Les mêmes îles, les mêmes ennemis et les mêmes bonus pour tous. Encore ${SAISON.resteSemaine()}.`), el('p', { classe: 'lp-loi' }, el('b', {}, loi.nom), loi.texte), el('p', { classe: 'ass-record' }, el('b', {}, 'Ton record : '), record ? points(record) : 'aucun départ'), el('ol', { classe: 'ass-paliers' }, ...L.SEUILS.map(seuil)), el('div', { classe: 'rangee' }, bouton('Prendre la mer', partirHebdo, 'principal', { disabled: !cale.length }), bouton('Retour', jeu.sortir))),
        quai(L.HEBDO.niveau), tableau.liste()), change); tableau.rejoindre();
    }
    function partirHebdo() { const p = jeu.partie(), q = L.partirHebdo(p, cale); if (q === p) { portHebdo(); return; } avant = null; jeu.avancer(q, true); SONS.jouer('cloche'); carte(); }
    /** Ce que le voyage a valu : le score, le record, et les seuils payes. */
    function bilanHebdo(f) {
      const suivant = L.SEUILS[f.pris]; cale = null; SONS.musique(f.record ? 'victoire' : 'mer'); SONS.jouer(f.record ? 'victoire' : 'parfait');
      const mot = f.tard ? 'La semaine a changé pendant ton voyage : ce score ne compte plus.' : f.record ? (f.avant ? `Ton ancien record : ${points(f.avant)}.` : 'Ton premier score de la semaine.') : `Ton record reste à ${points(f.avant)}.`;
      ctx.afficher(ctx.fondPaysage('route', 0), jeu.barre(), el('section', { classe: 'page lp ass-fin' }, el('div', { classe: 'panneau resultat' }, el('h2', {}, f.record ? 'Nouveau record !' : f.reussi ? 'Au bout de la semaine' : 'Retour au port'), el('p', { classe: 'ass-total' }, el('b', {}, TABLEAU.milliers(f.score)), ' points'), el('p', {}, f.reussi ? `Dix îles, et ${pluriel(f.debout, 'pirate')} debout. ${mot}` : `Île ${f.etape + 1} sur ${L.ILES}. ${mot}`),
        f.neufs.length ? el('div', { classe: 'ass-gagne' }, el('b', {}, f.neufs.length > 1 ? `${pluriel(f.neufs.length, 'seuil')} : ` : `${f.neufs[0].nom} : `), ...butin(f.sac)) : null, suivant ? el('p', { classe: 'vide' }, `Seuil suivant à ${points(suivant.score)}.`) : el('p', { classe: 'defi-gagne' }, 'Tous les seuils de la semaine sont à toi.'), el('div', { classe: 'rangee' }, bouton('Repartir', () => portHebdo(), 'principal'), bouton('Retour', jeu.sortir))))); const b = ctx.scene.querySelector('.ass-fin .principal'); if (b) b.focus({ preventScroll: true });
    }
    const cadeaux = (n) => jeu.cadeaux(n).map((x) => el('span', { classe: 'lp-cadeau' }, x));
    function partir() { const p = jeu.partie(), q = L.partir(p, cale, palier); if (q === p) { port(); return; } avant = p; jeu.avancer(q, true); SONS.jouer('cloche'); carte(); }

    // --- a bord : ce qui reste a l'ecran pendant tout le voyage --------------------------------------------
    function route(c) {
      const chefs = L.reglesDu(c).chefs; return el('ol', { classe: 'lp-route', 'aria-label': `Île ${c.etape + 1} sur ${L.ILES}` }, ...Array.from({ length: L.ILES }, (_, k) => el('li', { classe: `${k < c.etape ? 'fait' : k === c.etape ? 'ici' : ''}${chefs.includes(k) ? ' chef' : k === L.ILES - 1 ? ' boss' : ''}`, title: k === L.ILES - 1 ? 'Le grand boss' : chefs.includes(k) ? 'Un gardien' : `Île ${k + 1}`, 'aria-current': k === c.etape ? 'step' : false }, k === L.ILES - 1 || chefs.includes(k) ? '' : String(k + 1))));
    }
    const sac = (c) => el('div', { classe: 'lp-sac' + (vide(c.sac) ? ' vide' : ''), title: 'Le sac du voyage' }, ...(vide(c.sac) ? ['Sac vide'] : butin(c.sac)));
    /** Rentrer se confirme : la moitie du sac reste en mer. */
    function rentrer() { const b = bouton('Rentrer', () => { if (!b.dataset.sur) { b.dataset.sur = '1'; b.textContent = L.estHebdo(lire().cours) ? 'Sûr ? Ton score s\'arrête là' : 'Sûr ? Un quart du sac perdu'; return; } const r = L.rentrer(jeu.partie()); if (!r.fin) return; jeu.avancer(r.p); jeu.noter.contrats(r.payes); bilan(r.fin, null); }, 'petit'); return b; }
    const entete = (c) => el('header', { classe: 'lp-haut' }, L.estHebdo(c) ? el('div', { classe: 'lp-titre' }, el('b', {}, points(c.score)), el('small', { title: L.loiDe(c.semaine).texte }, L.loiDe(c.semaine).nom)) : el('div', { classe: 'lp-titre' }, el('b', {}, `Palier ${c.palier}`), el('small', {}, L.nomDe(c.palier))), route(c), sac(c), rentrer(), bouton('Menu', jeu.quitter, 'petit', { title: 'Revenir au menu. Ton voyage t\'attendra.' }));
    function matelot(c, id) {
      const v = L.vieDe(c, id), dedans = c.equipe.includes(id), ko = v <= 0, n = v > 0 ? pct(v) : 0; return el('button', { classe: `lp-homme rang${L.cranDe(id)}${ko ? ' ko' : dedans ? ' dedans' : ''}`, 'aria-pressed': String(dedans), disabled: ko, 'data-homme': id, title: ko ? `${nomDe(id)} : K.O. jusqu'au retour` : `${nomDe(id)}, ${n} % de PV. ${dedans ? 'Se bat' : 'Se repose'}`, clic: () => basculer(id) }, tete(P.imageDe(jeu.partie(), id), 62), el('span', { classe: 'nom' }, nomDe(id)), el('span', { classe: 'vie' + (v < 0.4 ? ' basse' : '') }, el('i', { style: `width:${n}%` })), el('small', {}, ko ? 'K.O.' : dedans ? 'Se bat' : 'Se repose'));
    }
    let redessiner = () => {};
    function basculer(id) {
      const p = jeu.partie(), c = L.lire(p).cours, q = L.basculer(p, id); if (q === p) { SONS.jouer('refus'); ctx.avertir(c.equipe.includes(id) ? 'Il faut quelqu\'un au combat.' : P.direDouble(p, c.equipe, id) || (c.equipe.length >= R.TAILLE_EQUIPE ? 'Quatre au combat, pas plus. Fais d\'abord reposer quelqu\'un.' : L.reglesDu(c).grands === 1 ? 'À ce palier, une seule Légende ou un seul Souverain au combat.' : DIVINS.rival(c.equipe, id) ? 'Un seul Divin au combat, pas plus.' : 'Deux Souverains au combat, pas plus.')); return; }
      jeu.avancer(q, true); redessiner(); const b = ctx.scene.querySelector(`[data-homme="${id}"]`); if (b) b.focus({ preventScroll: true });
    }
    const bord = (c) => el('div', { classe: 'lp-bord ardoise', role: 'group', 'aria-label': 'À bord' }, ...c.cale.map((id) => matelot(c, id)));
    const listeVents = (c) => el('aside', { classe: 'lp-vents ardoise' }, el('h3', {}, c.vents.length ? `Bonus (${c.vents.length})` : 'Bonus'), c.vents.length ? el('ul', {}, ...[...c.vents].reverse().map((v) => el('li', {}, el('b', {}, L.VENTS[v].nom), el('span', {}, L.VENTS[v].texte)))) : el('p', {}, 'Gagne un combat pour en choisir un.'));
    /** L'ecran du voyage : l'en-tete, ce qu'on y fait, les bonus et l'equipage. */
    function poser(c, cap, images, classe, ...milieu) {
      redessiner = () => poser2(); const poser2 = () => { const c2 = lire().cours; ctx.scene.querySelector('.lp-bord').replaceWith(bord(c2)); };
      const debout = classe === 'lp-chef' && !ctx.moteur().fond ? el('div', { classe: 'lp-debout', 'aria-hidden': 'true' }, ...images.map((i) => ctx.moteur().vignette(i, 150, 200))) : null; // sans relief, le decor ne porte personne
      ctx.afficher(fond(cap, images), el('section', { classe: `page lp lp-mer ${classe}` }, debout, entete(c), el('div', { classe: 'lp-milieu' }, ...milieu), listeVents(c), bord(c))); viser();
    }

    // --- les aiguilles ---------------------------------------------------------------------------------------
    /** Une bulle de verre et son aiguille. cran : de 0, endormie, a 5, folle a lier. */
    const bulle = (cran) => el('span', { classe: `lp-bulle cran${cran}`, 'aria-hidden': 'true' }, el('i', {}));
    function aiguille(c, cap, k) {
      const [genre, sous] = GENRES[cap.genre], combat = L.estCombat(cap), d = combat ? L.jauge(c, cap) : null, g = L.gain(c, cap.genre), prises = ['folle', 'gardien'].includes(cap.genre) ? 2 : 1;
      return el('article', { classe: `lp-cap ${cap.genre}`, 'data-cap': k }, el('header', {}, bulle(d ? d.cran : 0), el('div', {}, el('b', {}, genre), el('small', {}, sous))), el('div', { classe: 'lp-vue', style: `--vue: url(../assets/scenes/${imageDe(cap)})` }, el('h3', {}, cap.lieu)),
        combat ? CARTOUCHE.troupe(el, ctx.moteur().vignette, [L.ennemisDe(cap)]) : el('p', { classe: 'lp-calme' }, cap.genre === 'marche' ? 'Une voile rayée, des caisses jusqu\'au mât, et quelqu\'un qui agite un prix. On y soigne aussi.' : 'Pas une voile, pas un canon. Mais il se passe quelque chose, là-bas.'),
        combat ? el('p', { classe: 'lp-danger' }, el('b', {}, d.nom), el('span', { 'aria-hidden': 'true' }, ...L.HUMEURS.map((_, i) => el('i', { classe: i < d.cran ? 'plein' : '' })))) : null,
        combat ? el('div', { classe: 'lieu-butin' }, L.estHebdo(c) ? el('b', { classe: 'lp-points' }, `+${points(L.pointsDe(c, cap.genre))}`) : null, ...butin(L.estHebdo(c) ? { ecus: g.ecus } : g), cap.genre === 'boss' ? null : el('span', { classe: 'lp-bonus' }, `${prises} bonus`)) : null, bouton(cap.genre === 'boss' ? 'L\'affronter' : 'Mettre le cap', () => mettreCap(k), 'principal'));
    }
    function carte(avis = '') {
      const { cours: c } = lire(), grand = ['gardien', 'boss'].includes(c.caps[0].genre), dernier = c.caps[0].genre === 'boss'; SONS.musique(grand ? 'gardien' : 'mer');
      poser(c, c.caps[0], grand ? c.caps[0].gens.map((m) => EVOLUTIONS.image(m)) : [], grand ? 'lp-chef' : 'lp-caps', el('p', { classe: 'lp-mot', role: 'status' }, avis || (dernier ? 'La dernière île. Les trois aiguilles pointent le même navire.' : grand ? 'Les trois aiguilles pointent la même île. Personne ne la contourne.' : `Île ${c.etape + 1} sur ${L.ILES}. Quelle aiguille suis-tu ?`)), el('div', { classe: 'lp-aiguilles' }, ...c.caps.map((cap, k) => aiguille(c, cap, k))));
    }
    function mettreCap(k) { const p = L.mettreCap(jeu.partie(), k); if (p === jeu.partie()) return; jeu.avancer(p, true); if (L.lire(p).cours.engage) combattre(); else ouvrir(); }
    async function combattre() {
      const p = jeu.partie(), { cours: c } = L.lire(p), cap = c.caps[c.cap], chef = ['gardien', 'boss'].includes(cap.genre), titre = cap.genre === 'boss' ? `La dernière île : ${cap.nom}` : `Île ${c.etape + 1} : ${cap.lieu}`;
      const r = await jeu.livrer({ id: null, biome: cap.biome }, L.combat(p), { titre, note: c.equipe.length === L.debout(c).length ? 'Si tu perds ici, le voyage s\'arrête.' : 'Qui tombe ici ne se relève plus du voyage.', air: chef ? 'gardien' : 'combat', lieu: lieuDe(cap), fiche: { genre: 'logpose', lieu: `${L.estHebdo(c) ? 'semaine' : `palier${c.palier}`}ile${c.etape + 1}` } });
      if (r.issue === 'abandon') { jeu.avancer(L.rompre(p), true); carte('Tu romps le combat : ton équipe y laisse un quart de ses PV. Les mêmes aiguilles t\'attendent.'); return; }
      if (r.issue === 'defaite') { const x = L.perdre(p, r.etat); jeu.avancer(x.p, true); if (x.fin) { jeu.noter.contrats(x.payes); bilan(x.fin, cap); return; } SONS.jouer('defaite'); carte(`${c.equipe.map(nomDe).join(', ')} : K.O. jusqu'au retour. Les autres reprennent la barre.`); return; }
      const g = L.gagner(p, r); jeu.avancer(g.p, true); jeu.noter.contrats(g.payes); if (g.fin) { bilan(g.fin, cap); return; } jeu.noter.niveaux(g.montees); jeu.noter.maitrises(g.maitrises); SONS.jouer('victoire'); bonus(g.gain);
    }

    // --- les bonus -------------------------------------------------------------------------------------------
    function bonus(gain = null) {
      const { cours: c } = lire(), cap = c.caps[c.cap]; SONS.musique('mer');
      const carteVent = (v, k) => { const x = L.VENTS[v]; return el('article', { classe: `lp-vent${x.risque ? ' risque' : ''}` }, el('small', {}, x.risque ? 'Bonus risqué' : x.bord ? 'Pour le navire' : x.selon || x.chacun ? 'Selon ton équipe' : 'Bonus'), el('h3', {}, x.nom), el('p', {}, x.texte), bouton('Prendre', () => { jeu.avancer(L.prendre(jeu.partie(), k), true); SONS.jouer('soin'); ouvrir(); }, 'principal')); };
      poser(c, cap, c.equipe.map((id) => P.imageDe(jeu.partie(), id)), 'lp-choix', el('div', { classe: 'lp-pris', role: 'status' }, el('h2', {}, c.prises > 1 ? `Choisis ${c.prises} bonus` : 'Choisis un bonus'), gain ? el('p', {}, 'Dans le sac : ', ...butin(gain)) : el('p', {}, 'Il vaut jusqu\'à la fin du voyage.')), el('div', { classe: 'lp-offre' }, ...c.choix.map(carteVent)));
    }

    // --- les escales --------------------------------------------------------------------------------------------
    function escale() {
      const { cours: c } = lire(), cap = c.caps[c.cap], e = ESCALES.lire(cap.cle), prix = (o) => (o.prix ? L.prixDe(c, o.prix) : 0); SONS.musique('mer');
      const choix = (o, k) => bouton([o.nom, prix(o) ? ` (${prix(o)} berrys)` : o.chance !== undefined ? ` (${Math.round(o.chance * 100)} % de chances)` : ''].join(''), () => { const r = L.repondre(jeu.partie(), k); if (!r.texte) return; jeu.avancer(r.p, true); SONS.jouer(r.reussi ? 'parfait' : 'defaite'); suite(e, r, cap); }, k ? '' : 'principal', { disabled: prix(o) > c.sac.ecus, title: prix(o) > c.sac.ecus ? 'Pas assez de berrys dans le sac' : '' });
      poser(c, cap, c.equipe.map((id) => P.imageDe(jeu.partie(), id)), 'lp-recit', el('div', { classe: 'lp-feuille' }, el('h2', {}, e.nom), el('p', {}, e.texte), el('div', { classe: 'lp-reponses' }, ...e.choix.map(choix))));
    }
    function suite(e, r, cap) { const { cours: c } = lire(); poser(c, cap, c.equipe.map((id) => P.imageDe(jeu.partie(), id)), 'lp-recit', el('div', { classe: 'lp-feuille', role: 'status' }, el('h2', {}, e.nom), el('p', {}, r.texte), el('div', { classe: 'lp-reponses' }, bouton(c.phase === 'butin' ? 'Choisir mon bonus' : 'Reprendre la mer', () => ouvrir(), 'principal')))); }
    function marche() {
      const { cours: c } = lire(), cap = c.caps[c.cap]; SONS.musique('mer');
      const article = (a, k) => { const x = a.genre === 'vent' ? L.VENTS[a.cle] : ESCALES.ETAL[a.genre], cher = a.prix > c.sac.ecus; return el('article', { classe: `lp-vent ${a.genre}` }, el('small', {}, a.genre === 'vent' ? 'Bonus' : 'À manger'), el('h3', {}, x.nom), el('p', {}, x.texte), el('button', { classe: cher ? '' : 'dore', disabled: cher, clic: () => { jeu.avancer(L.acheter(jeu.partie(), k), true); SONS.jouer('piece'); marche(); } }, jeu.prix.ecus(a.prix))); };
      poser(c, cap, [], 'lp-etal', el('div', { classe: 'lp-pris' }, el('h2', {}, 'Le marchand'), el('p', {}, 'Il ne prend que les berrys du sac : ', jeu.prix.ecus(c.sac.ecus))), el('div', { classe: 'lp-offre serre' }, ...c.etal.map(article)), el('div', { classe: 'rangee' }, bouton('Reprendre la mer', () => { jeu.avancer(L.lever(jeu.partie()), true); ouvrir(); }, 'principal')));
    }

    // --- le retour ------------------------------------------------------------------------------------------------
    function bilan(f, cap) {
      if (f.hebdo) { bilanHebdo(f); return; }
      const p = jeu.partie(), la = cap || { biome: 'port', lieu: 'Loguetown' }, neuf = f.premiere ? cadeaux(f.palier) : [], suivant = L.lire(p).haut; cale = null; palier = f.reussi ? Math.min(suivant, f.palier + 1) : f.palier;
      const gains = [{ classe: 'ecus', valeur: f.sac.ecus, ecrire: (n) => `+${n} berrys` }, { classe: 'gemmes', valeur: f.sac.pieces, ecrire: (n) => '+' + pluriel(n, 'pièce') }, ...(f.sac.offertes ? [{ classe: 'tournees', valeur: f.sac.offertes, ecrire: (n) => '+' + pluriel(n, 'tournée') + (n > 1 ? ' offertes' : ' offerte') }] : [])];
      const blocs = [f.premiere ? el('p', { classe: 'defi-gagne' }, el('b', {}, `Palier ${f.palier} gagné. `), `Le palier ${f.palier + 1} s'ouvre : ${L.nomDe(f.palier + 1)}.`) : null, neuf.length ? el('p', {}, el('b', {}, 'Au Chantier et sur ton avis : '), ...neuf) : null, el('p', {}, `${f.vents.length} bonus, ${pluriel(f.debout, 'pirate')} debout${f.tombes.length ? `, ${f.tombes.length} K.O. Au port, tout le monde se relève.` : '.'}`)], boutons = [bouton('Repartir', () => port(), 'principal'), bouton('Retour', jeu.sortir)];
      if (f.reussi) { const equipe = f.equipe, depuis = avant && equipe.every((id) => P.possede(avant, id)) ? { ...avant, equipe } : { ...p, equipe }; avant = null; SONS.musique('victoire'); SONS.jouer('victoire'); BILAN.montrer(ctx, { biome: la.biome, lieu: lieuDe(la), titre: 'Au bout du Log Pose !', mots: `Dix îles, et ${cap ? cap.nom : 'le dernier'} à genoux. Les trois aiguilles ne bougent plus.`, avant: depuis, apres: { ...p, equipe }, recrues: [], gagner: () => SONS.jouer('parfait'), blocs, gains, boutons }); return; }
      avant = null; SONS.musique('defaite'); SONS.jouer('defaite'); ctx.afficher(ctx.fondPaysage('perdu'), el('section', { classe: 'panneau resultat lp-perdu' }, el('h2', {}, f.debout ? 'Retour au port' : 'Le Log Pose se tait'), el('p', {}, `Île ${f.etape + 1} sur ${L.ILES}, au palier ${f.palier}. ${f.etape + 1 >= L.ILES - FIN_CALME / 2 ? 'Tout près du but.' : 'La prochaine fois, garde des forces pour la fin.'}`), el('div', { classe: 'lp-garde' }, el('b', {}, vide(f.sac) ? 'Le sac était vide.' : 'Tu gardes les trois quarts du sac : '), ...butin(f.sac)), ...blocs.filter(Boolean).slice(-1), el('div', { classe: 'rangee' }, ...boutons)));
    }

    const PHASES = { cap: () => carte(), butin: () => bonus(), escale, marche };
    /** Ouvre le voyage en cours, ou le port. */
    function ouvrir() {
      const { p, issue, fin } = L.reprendre(jeu.partie()); if (p !== jeu.partie()) jeu.avancer(p, true); if (fin) { bilan(fin, null); return; } const { cours } = L.lire(p); if (!cours) { if (hebdo) portHebdo(); else port(); return; }
      if (issue) carte(issue === 'reprise' ? 'Le combat s\'était coupé. Tu peux le refaire, une seule fois.' : 'Le combat s\'est coupé deux fois : il est perdu.'); else PHASES[cours.phase]();
    }
    /** semaine : vrai pour le voyage de la semaine. Un voyage deja en mer passe devant, quel qu'il soit. */
    return { ouvrir: (semaine = false) => { if (semaine !== hebdo) cale = null; hebdo = semaine; ouvrir(); } };
  }
  return { creer, GENRES, imageDe };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof LOGPOSE !== 'undefined' ? LOGPOSE : require('./logpose.js'), typeof ESCALES_FOLLES !== 'undefined' ? ESCALES_FOLLES : require('./escales_folles.js'), typeof CARTOUCHE !== 'undefined' ? CARTOUCHE : null, typeof BILAN !== 'undefined' ? BILAN : require('./bilan.js'), typeof HISTOIRE !== 'undefined' ? HISTOIRE : require('./histoire.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof PARTANCE !== 'undefined' ? PARTANCE : require('./partance.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : null, typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof TABLEAU !== 'undefined' ? TABLEAU : require('./tableau.js'));
if (typeof module !== 'undefined') module.exports = AIGUILLES;
