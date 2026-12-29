// L'ecran commun des donjons d'Enies Lobby, de Thriller Bark et de Skypiea : l'entree, la route en haut, ceux qui attendent, le choix entre deux combats, la fin, et le Haki qu'on eveille chez quelqu'un. Le tournoi du Colisee a le sien (tableau_corrida.js).
// Ce qui change de l'un a l'autre vient d'une fiche : justice_ecran.js, ombres_ecran.js, ordalies_ecran.js. Style : series.css.
var SERIE_ECRAN = (function (D, P, CARTOUCHE, DANGER, BILAN, EVOLUTIONS, SONS, AIRS, HAKI_EVEILLE, DONS, FOUDRES) {
  'use strict';

  const GRAINE = 5, BIOME = 'ruines', NOUS = 'equipage';
  const nomDe = (m) => m.surnom || D.PERSOS[m.id].nom, rangDe = (id) => D.PERSOS[id].rang;

  /**
   * ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, noter, prix, equipage, sortir, quitter }.
   * fabrique(outils) rend la fiche : { M (ses regles), cle, titre, sorte, regles, prix(p), bouton, entrer(p), entree(p), images(p), noeuds(p, c), equipe(p, c), palier(p, c), choix(p, c), combat(p, c), perdu(c), fin(g) }. M.promis(p) : les Hakis qu'il reste a eveiller, voir series.js.
   */
  function creer(ctx, jeu, fabrique) {
    const { el } = ctx, b = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom), vignette = (...a) => ctx.moteur().vignette(...a);
    let avant = null; // la partie en entrant, pour montrer les niveaux gagnes
    const tete = (image, rang, t = 52, plus = '') => el('span', { classe: `serie-tete rang${rang}${plus ? ` ${plus}` : ''}` }, vignette(image, t, t, 'tete'));
    const reste = (p) => (M.promis ? M.promis(p) : 0), parForce = (p, l = p.equipage) => [...l].sort((x, y) => Number(p.equipe.includes(y.id)) - Number(p.equipe.includes(x.id)) || y.niveau - x.niveau || rangDe(y.id) - rangDe(x.id));
    /** On a choisi quelque chose : la partie avance, et l'ecran suit. */
    const poursuivre = (q, son = 'soin') => { if (q === jeu.partie()) { SONS.jouer('refus'); return; } jeu.avancer(q, true); SONS.jouer(son); suivre(); };
    const f = fabrique({ el, b, vignette, tete, jeu, nomDe, rangDe, poursuivre, parForce, revoir: () => accueil() }), { M } = f;

    // --- ce que toutes les pages ont ---------------------------------------------------------------------------
    /** La route : une case par combat. Les faits, celui d'aujourd'hui, et ceux qui restent dans l'ombre. */
    function route(p, c) {
      const l = f.noeuds(p, c), fait = c ? c.fait : 0;
      return el('header', { classe: 'serie-route' }, el('h2', {}, f.titre), el('ol', { 'aria-label': c ? `Combat ${fait + 1} sur ${M.TOTAL}` : `${M.TOTAL} combats` }, ...l.map((n, k) => el('li', { classe: `${n.etat}${k === l.length - 1 ? ' bout' : ''}`, title: n.nom, 'aria-current': n.etat === 'ici' ? 'step' : false }, n.image ? vignette(n.image, 40, 40, 'tete') : el('b', {}, String(k + 1))))));
    }
    function poser(k, images, classe, ...reste) {
      const relief = Boolean(ctx.moteur().fond), lieu = M.lieu(k); ctx.afficher(ctx.fondDecor(BIOME, GRAINE, images, 'palier', lieu), el('section', { classe: `serie ${f.cle} ${classe}` }, relief || classe === 'choisir' ? null : el('div', { classe: 'serie-debout', 'aria-hidden': 'true' }, ...images.map((i) => vignette(i, 150, 190))), ...reste));
      const q = ctx.scene.querySelector('.serie .principal:not(:disabled)') || ctx.scene.querySelector('.serie-cartes button:not(:disabled)'); if (q) q.focus({ preventScroll: true }); SONS.musique(AIRS.pourLieu({ ile: M.ILE, zone: f.zone(k), biome: BIOME }));
    }
    const lot = ([classe, titre, mots, fait]) => el('li', { classe: fait ? 'pris' : '' }, el('i', { classe: `serie-prix ${classe}`, 'aria-hidden': 'true' }), el('span', {}, el('b', {}, titre), el('small', {}, fait ? 'Gagné' : mots)));
    function partir() { let sur = false; const n = b('Abandonner', () => { if (!sur) { sur = true; n.textContent = 'Vraiment ?'; return; } avant = null; jeu.avancer(M.perdre(jeu.partie()), true); accueil('Tu as abandonné. Tout est à refaire.'); }, 'petit'); return n; }

    // --- a l'entree ------------------------------------------------------------------------------------------------
    function accueil(avis = '') {
      const p = jeu.partie(), { record, reussies } = M.lire(p), n = reste(p); avant = null;
      poser(0, f.images(p), 'au-seuil', route(p, null), f.entree ? f.entree(p) : null, el('aside', { classe: 'panneau-ile serre' }, el('div', { classe: 'lieu-page' }, el('header', { classe: 'lieu-tete' }, el('p', { classe: 'sorte' }, f.sorte), el('h2', {}, f.titre)), avis ? el('p', { classe: 'attention' }, avis) : null, n ? el('p', { classe: 'serie-promis' }, el('b', {}, 'Un Haki attend.'), ' Choisis chez qui il s\'éveille.') : null,
        el('ul', { classe: 'descente-regles' }, ...f.regles.map(([ico, t]) => el('li', { 'data-ico': ico }, t))), el('ul', { classe: 'serie-lots' }, ...f.prix(p).map(lot)),
        reussies ? el('p', { classe: 'descente-record' }, el('b', {}, 'Réussi : '), `${reussies} fois.`) : record ? el('p', { classe: 'descente-record' }, el('b', {}, 'Ton record : '), `${CARTOUCHE.pluriel(record, 'combat')} sur ${M.TOTAL}.`) : null),
      el('div', { classe: 'rangee' }, n ? b('Éveiller le Haki', () => eveiller(), 'principal') : null, b(f.bouton, entrer, n ? '' : 'principal', { disabled: !M.ouvert(p) }), b('Équipe', jeu.equipage), b('Partir', jeu.sortir))));
    }
    function entrer() { const p = jeu.partie(), q = f.entrer(p); if (q === p) { SONS.jouer('refus'); return; } avant = p; jeu.avancer(q, true); SONS.jouer('cloche'); suivre(); }

    // --- entre deux combats ------------------------------------------------------------------------------------------
    /** gagne : ce que le combat d'avant a rapporte. avis : un mot en tete. */
    function suivre({ gagne = null, avis = '' } = {}) {
      const p = jeu.partie(), { cours: c } = M.lire(p); if (!avant) avant = p; const choix = f.choix && f.choix(p, c), pris = gagne ? el('p', { classe: 'serie-pris', role: 'status' }, el('b', {}, 'Combat gagné !'), jeu.prix.ecus(gagne.ecus), gagne.offertes ? jeu.prix.tournees(gagne.offertes) : null) : null;
      if (choix) { poser(choix.k, [], 'choisir', route(p, c), pris, el('div', { classe: 'serie-choix' }, el('h2', {}, choix.titre), el('p', {}, avis || choix.mots), el('div', { classe: 'serie-cartes', style: `--n: ${choix.cartes.length}` }, ...choix.cartes)), el('footer', { classe: 'serie-pied' }, f.equipe(p, c), el('div', { classe: 'rangee' }, choix.plus || null, b('Plus tard', jeu.sortir), partir()))); return; }
      const x = f.palier(p, c), eux = M.ennemis(p), danger = x.danger || DANGER.mesurer({ ...p, equipe: c.equipe }, eux);
      poser(x.k, eux.map((m) => EVOLUTIONS.image(m)), 'attendre', route(p, c), pris, el('footer', { classe: 'serie-pied' }, f.equipe(p, c)), el('aside', { classe: 'panneau-ile serre' }, el('div', { classe: 'lieu-page' }, CARTOUCHE.entete(el, x.titre, c.niveau, P.niveauMoyen({ ...p, equipe: c.equipe }), `Combat ${c.fait + 1} sur ${M.TOTAL}`), avis ? el('p', { classe: 'attention' }, avis) : null, el('p', {}, x.texte), CARTOUCHE.troupe(el, vignette, [eux]), x.regle ? el('p', { classe: 'serie-regle' }, x.regle) : null, DANGER.jauge(el, danger), el('p', { classe: 'descente-choix' }, 'Une défaite, et tout est à refaire.')),
        el('div', { classe: 'rangee' }, b('Combattre', combattre, 'principal'), x.plus || null, b('Plus tard', jeu.sortir), partir())));
    }
    async function combattre() {
      const p = M.engager(jeu.partie()), { cours: c } = M.lire(p), x = f.combat(p, c); jeu.avancer(p, true);
      const r = await jeu.livrer({ id: null, biome: BIOME }, M.combat(p), { titre: x.titre, note: x.note || 'Une défaite, et tout est à refaire.', air: x.chef ? 'gardien' : 'combat', lieu: M.lieu(x.k), fiche: { genre: f.cle, lieu: `combat${c.fait + 1}` }, chef: Boolean(x.chef) });
      if (r.issue !== 'victoire') { const q = M.perdre(p); avant = null; jeu.avancer(r.issue === 'defaite' ? jeu.lecon(q, c.niveau) : q); ctx.ecranDefaite(() => accueil(), jeu.sortir, f.perdu(c)); return; }
      const g = M.gagner(p, r); jeu.avancer(g.p, true); jeu.noter.contrats(g.payes); if (g.fini) { bilan(g); return; }
      jeu.noter.niveaux(g.montees); jeu.noter.maitrises(g.maitrises); SONS.jouer('parfait'); suivre({ gagne: g, avis: f.apres ? f.apres(g) : '' });
    }

    // --- le Haki a eveiller ------------------------------------------------------------------------------------------
    let elu = null; // celui qu'on regarde
    /** On choisit chez qui il s'eveille, parmi tout l'equipage. */
    function eveiller() {
      const p = jeu.partie(), x = HAKI_EVEILLE.lire(M.EVEIL), l = parForce(p, M.dormants(p)); if (!reste(p) || !l.length) { accueil(); return; } if (!l.some((m) => m.id === elu)) elu = l[0].id; const m = P.membre(p, elu), nom = D.PERSOS[elu].nom, haut = ctx.scene.querySelector('.serie-banc'), defile = haut ? haut.scrollTop : 0;
      const qui = (y) => el('button', { classe: `nu${y.id === elu ? ' choisi' : ''}`, 'aria-pressed': String(y.id === elu), title: `${D.PERSOS[y.id].nom}, niveau ${y.niveau}`, 'data-eveil': y.id, clic: () => { elu = y.id; SONS.jouer('clic'); eveiller(); } }, tete(P.imageDe(p, y.id), rangDe(y.id), 50), el('small', {}, `${y.niveau}`));
      poser(M.TOTAL - 1, [], `choisir eveil ${M.EVEIL}`, el('div', { classe: 'serie-qui' }, el('h3', {}, 'Chez qui ?'), el('div', { classe: 'serie-banc' }, ...l.map(qui))),
        el('div', { classe: 'eveil-lui' }, el('h2', {}, x.nom), FOUDRES.autour(el, vignette(P.imageDe(p, elu), 300, 330, 'corps'), M.EVEIL), el('h3', {}, nom), el('p', {}, el('b', {}, DONS.lire(HAKI_EVEILLE.don(M.EVEIL)).texte), ' Pour toujours, dans tous les modes.'), el('div', { classe: 'rangee' }, b(`L'éveiller chez ${nom}`, () => donner(m), 'principal'), b('Plus tard', () => accueil()))));
      const banc = ctx.scene.querySelector('.serie-banc'); if (banc) banc.scrollTop = defile;
    }
    function donner(m) { const p = jeu.partie(), q = M.eveiller(p, m.id); if (q === p) { SONS.jouer('refus'); return; } jeu.avancer(q, true); SONS.jouer('parfait'); elu = null; const mot = `${HAKI_EVEILLE.lire(M.EVEIL).nom} : ${D.PERSOS[m.id].nom} l'a pour toujours. Ses éclairs se choisissent dans La maîtrise.`; if (reste(q)) eveiller(); else accueil(mot); }

    // --- au bout ---------------------------------------------------------------------------------------------------------
    function bilan(g) {
      const p = jeu.partie(), x = f.fin(g), n = reste(p), depuis = avant && avant.equipe.every((id) => P.possede(p, id)) ? { ...avant, equipe: p.equipe } : p; avant = null; SONS.musique('victoire'); SONS.jouer('victoire');
      const gains = [['ecus', g.ecus, 'berrys'], ['gemmes', g.pieces, 'pièces d\'évolution'], ['tournees', g.offertes, g.offertes > 1 ? 'tournées' : 'tournée']].filter(([, n]) => n).map(([classe, valeur, mot]) => ({ classe, valeur, ecrire: (n) => `+${n} ${mot}` }));
      BILAN.montrer(ctx, { biome: BIOME, lieu: M.lieu(M.TOTAL - 1), titre: x.titre, mots: x.mots, avant: depuis, apres: p, recrues: [], gagner: () => SONS.jouer('parfait'), blocs: (x.lots || []).map(([nom, mots]) => el('p', { classe: 'defi-gagne' }, el('b', {}, `${nom} : `), mots)), gains, boutons: [n ? b('Éveiller le Haki', () => eveiller(), 'principal') : null, b('Revenir à l\'entrée', () => accueil(), n ? '' : 'principal'), b('Partir', jeu.sortir)].filter(Boolean) });
    }

    function ouvrir() {
      const { p, issue } = M.reprendre(jeu.partie()); if (p !== jeu.partie()) jeu.avancer(p, true);
      if (M.lire(p).cours) { suivre({ avis: issue === 'reprise' ? 'Le combat s\'était coupé. Tu peux le refaire, une seule fois.' : '' }); return; } accueil(issue === 'perdue' ? 'Le combat s\'est coupé deux fois : tout est à refaire.' : '');
    }
    return { ouvrir };
  }
  return { creer, NOUS };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CARTOUCHE !== 'undefined' ? CARTOUCHE : require('./cartouche.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof BILAN !== 'undefined' ? BILAN : require('./bilan.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof FOUDRES !== 'undefined' ? FOUDRES : require('./foudres.js'));
if (typeof module !== 'undefined') module.exports = SERIE_ECRAN;
