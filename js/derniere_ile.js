// L'ecran de Laugh Tale : la route et ses quatre pierres rouges, les trois equipes a former sur la plage, le Souverain a choisir, et le mur des noms. Regles : rire.js. Lieu : laugh_tale.js. Mur : tableau.js.
var DERNIERE_ILE = (function (D, P, RIRE, LAUGH_TALE, TABLEAU, BILAN, EVOLUTIONS, FOUDRES, SONS, AIRS) {
  'use strict';

  const GRAINE = 5, VUE = 'assets/scenes/rire_nuit.jpg', SIGNES = { colonnes: 5, lignes: 4 }, REGLE = 'Trois combats à la suite. Personne ne se bat deux fois. Une défaite, et tout recommence.';
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`, bouton = (el) => (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom);

  /** Une pierre rouge, dessinee case par case : ses signes s'allument a mesure qu'on avance. part : de 0 a 1. */
  function pierre(part, graine) {
    const t = document.createElement('canvas'); t.width = 52; t.height = 56; t.className = 'pixel'; const c = t.getContext('2d'); let s = graine * 7919 + 13; const de = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let y = 0; y < 8; y++) { c.fillStyle = y ? '#c8463a' : '#e87258'; c.fillRect(8 - y, y, 44, 1); } for (let x = 0; x < 7; x++) { c.fillStyle = '#5c1418'; c.fillRect(45 + x, 8 - x, 1, 47); }
    c.fillStyle = '#8c2024'; c.fillRect(1, 8, 44, 47); for (let i = 0; i < 210; i++) { c.fillStyle = de() < 0.5 ? '#a42c2a' : '#741a20'; c.fillRect(1 + Math.floor(de() * 43), 8 + Math.floor(de() * 46), 1 + Math.floor(de() * 3), 1); } c.fillStyle = '#b83c34'; c.fillRect(1, 8, 44, 1); c.fillRect(1, 8, 1, 47); c.fillStyle = '#4a1014'; c.fillRect(1, 54, 44, 1);
    const n = SIGNES.colonnes * SIGNES.lignes, allumes = Math.floor(part * n + 1e-6);
    for (let i = 0; i < n; i++) { const x = 5 + (i % SIGNES.colonnes) * 8, y = 13 + Math.floor(i / SIGNES.colonnes) * 10, traits = Array.from({ length: 4 }, () => (de() < 0.5 ? [Math.floor(de() * 4), Math.floor(de() * 5), 3, 1] : [Math.floor(de() * 5), Math.floor(de() * 4), 1, 3])); if (i < allumes) { c.fillStyle = 'rgba(255, 150, 80, .28)'; c.fillRect(x - 1, y - 1, 8, 8); } c.fillStyle = i < allumes ? '#ffe6b0' : '#52131a'; traits.forEach((q) => c.fillRect(x + q[0], y + q[1], q[2], q[3])); }
    return t;
  }
  let planche = null;
  /** Quelqu'un, avec l'aura du Haki des Rois autour de lui. */
  function aureole(el, image, vignette, haut = 150) {
    if (!planche) planche = `url(${FOUDRES.planche().toDataURL()})`; const voile = (rang) => el('i', { classe: `eclair-rois r${rang}`, 'aria-hidden': 'true' }); return el('span', { classe: 'rire-aura', style: `--foudres: ${planche}; --images: ${FOUDRES.N}` }, voile(0), vignette(image, Math.round(haut * 0.8), haut, 'corps'), voile(1));
  }

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, noter: { niveaux, maitrises, contrats }, prix, barre(), nommer(), embarquer(id), retour() }. */
  function creer(ctx, jeu) {
    const { el } = ctx, b = bouton(el), image = (id) => P.imageDe(jeu.partie(), id), butin = (g) => [g.ecus ? jeu.prix.ecus(g.ecus) : null, g.pieces ? jeu.prix.pieces(g.pieces) : null, g.offertes ? jeu.prix.tournees(g.offertes) : null];
    const vignette = (...a) => ctx.moteur().vignette(...a), viser = (ou) => { const q = ctx.scene.querySelector(ou); if (q) q.focus({ preventScroll: true }); };
    const court = (jour) => new Date(jour * 864e5).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'UTC' });
    const mur = TABLEAU.creer(ctx, jeu, { titre: 'Le mur des noms', lignes: (p, monde) => TABLEAU.ranger(p, monde, (c) => c.rire, -1).map((x) => ({ ...x, note: court(x.note) })), vide: 'Personne n\'a encore gravé son nom.', sansNom: 'Choisis ton nom au Classé pour le graver ici.', seul: 'Personne d\'autre, pour l\'instant.', accompagne: 'Les premiers arrivés sont en haut.' });
    let choisie = 0, avant = null; // choisie : l'equipe qu'on remplit ; avant : la partie en debarquant, pour montrer les niveaux gagnes

    // --- la route ---------------------------------------------------------------------------------------
    function route(avis = '') {
      const p = jeu.partie(), { jour, eteint } = RIRE.lire(p), pierres = RIRE.pierres(p), prises = pierres.filter((x) => x.prise).length, ouverte = RIRE.ouverte(p); avant = null; SONS.musique('mer');
      const dire = avis || (jour ? `Atteinte le ${RIRE.dater(jour)}.` : ouverte ? 'Les quatre lignes se croisent. L\'île est là.' : `Quatre pierres rouges montrent la dernière île. ${prises ? `Tu en as lu ${prises}.` : 'Lis-les toutes.'}`);
      const carte = (x, i) => el('li', { classe: `rire-pierre${x.prise ? ' lue' : ''}` }, pierre(x.la / x.but, i + 1), el('h3', {}, x.nom), el('p', {}, el('b', {}, `${x.la} / ${x.but}`), ` ${x.faire}`));
      const prix = el('div', { classe: 'rire-prix ardoise' }, aureole(el, image(p.equipe[0]), vignette, 118), jour
        ? el('div', {}, el('h3', {}, 'Le Haki des Rois'), el('p', {}, 'Toute ton équipe le porte, et tes adversaires du Classé le voient.'), b(eteint ? 'Le montrer' : 'Le cacher', () => { SONS.jouer('affiche'); jeu.avancer(RIRE.eteindre(p, !eteint), true); route(); }, 'petit'))
        : el('ul', {}, el('li', {}, el('b', {}, 'Un Souverain au choix'), ' parmi les douze'), el('li', {}, el('b', {}, 'Le Haki des Rois'), ' autour de ton équipe, même au Classé'), el('li', {}, el('b', {}, 'Un avis de recherche en or'), ', que personne d\'autre n\'a'), el('li', { classe: 'lieu-butin' }, ...butin(RIRE.PRIX))));
      ctx.afficher(jeu.barre(), el('section', { classe: `page horizon rire-route${jour ? ' atteinte' : ''}`, style: `--vue: url(../${VUE})` },
        el('div', { classe: 'rire-corps' }, el('header', {}, el('h2', {}, 'Laugh Tale'), el('p', { role: avis ? 'status' : false }, dire)), el('ul', { classe: 'rire-pierres' }, ...pierres.map(carte)), prix,
          el('div', { classe: 'rangee' }, RIRE.promis(p) ? b('Choisir mon Souverain', () => choix(), 'principal') : b(jour ? 'Y retourner' : ouverte ? 'Mettre le cap' : 'La route est encore cachée', debarquer, 'principal', { disabled: !ouverte }), b('Retour', jeu.retour))), mur.liste()));
      viser('.rire-route .principal:not(:disabled)'); mur.rejoindre();
    }
    function debarquer() { const p = jeu.partie(), vides = RIRE.lire(p).equipes.every((q) => !q.length); if (vides) jeu.avancer(RIRE.conseiller(p), true); avant = jeu.partie(); SONS.jouer('cloche'); plage(); }

    // --- la plage : trois combats, trois equipes -------------------------------------------------------------
    function colonnes() {
      const p = jeu.partie(), { equipes, fait } = RIRE.lire(p); if (choisie < fait) choisie = fait;
      const changer = (q) => { if (q === p) { SONS.jouer('refus'); return; } SONS.jouer('clic'); jeu.avancer(q, true); refaire(); };
      const place = (k, id) => (id ? el('button', { classe: 'rire-place', disabled: k < fait, title: D.PERSOS[id].nom, 'aria-label': `Retirer ${D.PERSOS[id].nom}`, clic: () => { choisie = k; changer(RIRE.basculer(p, k, id)); } }, vignette(image(id), 46, 46, 'tete')) : el('button', { classe: 'rire-place vide', disabled: k < fait, 'aria-label': 'Place libre', clic: () => { choisie = k; refaire(); } }, '+'));
      const rang = (c, k) => el('li', { classe: k < fait ? 'gagne' : k === choisie ? 'choisie' : '', 'aria-current': k === fait ? 'step' : false }, el('button', { classe: 'nu rire-heure', disabled: k < fait, 'aria-pressed': String(k === choisie), clic: () => { choisie = k; refaire(); } }, el('small', {}, c.heure), el('b', {}, c.nom)), el('span', { classe: 'rire-eux' }, ...RIRE.troupe(k).map((m) => el('span', { title: D.PERSOS[m.id].nom }, vignette(EVOLUTIONS.image(m), 38, 38, 'tete')))), el('span', { classe: 'rire-nous' }, ...Array.from({ length: RIRE.PLACES }, (_, i) => place(k, equipes[k][i]))));
      const prises = new Map(equipes.flatMap((q, k) => q.map((id) => [id, k]))), gars = ({ id, niveau }) => { const k = prises.has(id) ? prises.get(id) : -1; return el('button', { classe: `rire-gars rang${D.PERSOS[id].rang}${k === choisie ? ' choisi' : k >= 0 ? ' ailleurs' : ''}`, disabled: k >= 0 && k < fait, title: D.PERSOS[id].nom, 'aria-label': `${D.PERSOS[id].nom}, niveau ${niveau}`, 'aria-pressed': String(k === choisie), clic: () => changer(RIRE.basculer(p, choisie, id)) }, vignette(image(id), 58, 58, 'tete'), el('small', {}, String(niveau)), k >= 0 ? el('b', {}, String(k + 1)) : null); };
      return [el('aside', { classe: 'rire-camp ardoise' }, el('p', { classe: 'rire-regle' }, REGLE), el('ol', {}, ...RIRE.COMBATS.map(rang)), b('Composer pour moi', () => changer(RIRE.conseiller(p)), 'petit')),
        el('aside', { classe: 'rire-bord ardoise' }, el('h3', {}, `Équipe ${choisie + 1} : ${RIRE.COMBATS[choisie].heure.toLowerCase()}`), el('div', { classe: 'rire-gens' }, ...RIRE.ranges(p).map(gars)))];
    }
    /** Ne redessine que les deux panneaux : la plage, derriere, ne bouge pas. */
    function refaire() { const vieux = [...ctx.scene.querySelectorAll('.rire-camp, .rire-bord')], haut = ctx.scene.querySelector('.rire-gens').scrollTop, neufs = colonnes(); vieux.forEach((n, i) => n.replaceWith(neufs[i])); ctx.scene.querySelector('.rire-gens').scrollTop = haut; ctx.scene.querySelector('.rire-chef .principal').disabled = !RIRE.prete(jeu.partie()); }
    function plage(avis = '') {
      const p = jeu.partie(), { fait } = RIRE.lire(p), c = RIRE.COMBATS[fait], eux = RIRE.troupe(fait), relief = Boolean(ctx.moteur().fond), images = eux.map((m) => EVOLUTIONS.image(m)); choisie = fait; if (!avant) avant = p;
      ctx.afficher(ctx.fondDecor('plage', GRAINE, images, 'palier', LAUGH_TALE.lieu(fait)), el('section', { classe: 'rire-plage' }, relief ? null : el('div', { classe: 'descente-debout', 'aria-hidden': 'true' }, ...images.map((i) => vignette(i, 150, 190))), ...colonnes(),
        el('div', { classe: 'rire-chef' }, el('p', { classe: 'rire-mot', role: 'status' }, avis || c.texte), el('small', {}, `${c.heure}. Combat ${fait + 1} sur ${RIRE.TOTAL}, niveau ${RIRE.NIVEAU}`), el('h2', {}, c.nom), el('div', { classe: 'rangee' }, b('Combattre', combattre, 'principal', { disabled: !RIRE.prete(p) }), b('Repartir', () => route())))));
      viser('.rire-chef .principal'); SONS.musique(AIRS.pourLieu({ ile: 'rire', zone: 'ile', biome: 'plage' }));
    }
    async function combattre() {
      const p = RIRE.engager(jeu.partie()), { fait } = RIRE.lire(p), c = RIRE.COMBATS[fait]; jeu.avancer(p, true);
      const r = await jeu.livrer({ id: null, biome: 'plage' }, RIRE.combat(p), { titre: `${c.heure} : ${c.nom}`, note: 'Si tu perds ou si tu abandonnes, tout recommence au soir.', air: 'gardien', lieu: LAUGH_TALE.lieu(fait), fiche: { genre: 'rire', lieu: `heure${fait + 1}` }, chef: true });
      if (r.issue !== 'victoire') { const q = RIRE.perdre(p); jeu.avancer(r.issue === 'defaite' ? jeu.lecon(q, RIRE.NIVEAU) : q); ctx.ecranDefaite(() => plage(), () => route(), fait ? 'L\'île rit encore. Le soleil se recouche : tout recommence au soir.' : 'L\'île rit encore. Reviens avec une autre équipe.'); return; }
      const g = RIRE.gagner(p, r); jeu.avancer(g.p, true); jeu.noter.contrats(g.payes); if (g.fini) { aube(g); return; }
      jeu.noter.niveaux(g.montees); jeu.noter.maitrises(g.maitrises); SONS.jouer('parfait'); plage(`${c.nom} : c'est fait. Ces quatre-là se reposent.`);
    }

    // --- au bout --------------------------------------------------------------------------------------------
    function aube(g) {
      const p = jeu.partie(), depuis = avant || p; avant = null; SONS.musique('victoire'); SONS.jouer('victoire');
      BILAN.montrer(ctx, { biome: 'plage', lieu: LAUGH_TALE.lieu(RIRE.TOTAL - 1), titre: g.premiere ? 'Laugh Tale !' : 'Encore une aube à Laugh Tale', mots: g.premiere ? 'Vous avez vu. Vous ne le direz à personne. Mais cette nuit-là, des marins ont entendu tout un équipage rire aux larmes, loin après la fin des cartes.' : 'Le visage de pierre pleure toujours de rire. Vous aussi.', avant: { ...depuis, equipe: p.equipe }, apres: p, recrues: [], gagner: () => SONS.jouer('parfait'),
        blocs: g.premiere ? [el('p', { classe: 'defi-gagne rire-arrivee' }, el('b', {}, 'Le Haki des Rois '), 'entoure ton équipe.'), el('p', { classe: 'defi-gagne' }, el('b', {}, 'Ton avis de recherche '), 'est en or, et ton nom est sur le mur.')] : [],
        gains: [{ classe: 'ecus', valeur: g.gain.ecus, ecrire: (n) => `+${TABLEAU.milliers(n)} berrys` }, ...(g.gain.pieces ? [{ classe: 'gemmes', valeur: g.gain.pieces, ecrire: (n) => `+${pluriel(n, 'pièce')}` }] : []), { classe: 'tournees', valeur: g.gain.offertes, ecrire: (n) => `+${pluriel(n, 'tournée')} ${n > 1 ? 'offertes' : 'offerte'}` }],
        boutons: [b(RIRE.promis(p) ? 'Choisir mon Souverain' : 'Revenir', () => (RIRE.promis(jeu.partie()) ? choix() : route()), 'principal')] });
    }
    /** Le Souverain au choix. qui : celui qu'on regarde. */
    function choix(qui = null) {
      const p = jeu.partie(), carte = (id) => el('li', {}, el('button', { classe: `rire-roi${id === qui ? ' choisi' : ''}`, 'data-roi': id, 'aria-pressed': String(id === qui), clic: () => { SONS.jouer('clic'); choix(id); } }, vignette(P.possede(p, id) ? image(id) : EVOLUTIONS.image({ id }), 150, 164, 'corps'), el('b', {}, D.PERSOS[id].nom), el('small', {}, P.possede(p, id) ? 'Déjà à bord' : 'Rejoint l\'équipage')));
      ctx.afficher(jeu.barre(), el('section', { classe: 'page horizon rire-choix', style: `--vue: url(../${VUE})` }, el('header', {}, el('h2', {}, 'Un Souverain, un seul'), el('p', {}, qui && P.possede(p, qui) ? `${D.PERSOS[qui].nom} est déjà à bord : ce serait un éveil et ${P.PIECES.souverain} pièces.` : 'Il montera à bord au niveau de ton équipe. Prends ton temps.')), el('ul', {}, ...RIRE.SOUVERAINS.map(carte)), b(qui ? `Choisir ${D.PERSOS[qui].nom}` : 'Choisis un nom', () => prendre(qui), 'principal', { disabled: !qui })));
      viser(qui ? '.rire-choix > .principal' : '.rire-roi');
    }
    async function prendre(id) { const r = RIRE.choisir(jeu.partie(), id); if (r.p === jeu.partie()) return; jeu.avancer(r.p, true); if (r.neuf) { await jeu.embarquer(id); route(); return; } SONS.jouer('recrue'); route(`${D.PERSOS[id].nom} était déjà à bord : ${r.eveil ? 'un éveil et ' : ''}${pluriel(r.pieces, 'pièce')}.`); }

    /** Ouvre Laugh Tale : la traversee en cours, le Souverain promis, ou la route. */
    function ouvrir() {
      const { p, issue } = RIRE.reprendre(jeu.partie()); if (p !== jeu.partie()) jeu.avancer(p, true); if (RIRE.promis(p)) { choix(); return; }
      if (issue === 'reprise') { plage('Le combat s\'était coupé. Tu peux le refaire, une seule fois.'); return; } if (RIRE.lire(p).fait) { plage(); return; } route(issue === 'perdue' ? 'Le combat s\'est coupé deux fois : tout recommence au soir.' : '');
    }
    return { ouvrir };
  }
  return { creer, pierre, aureole };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof RIRE !== 'undefined' ? RIRE : require('./rire.js'), typeof LAUGH_TALE !== 'undefined' ? LAUGH_TALE : require('./laugh_tale.js'), typeof TABLEAU !== 'undefined' ? TABLEAU : require('./tableau.js'), typeof BILAN !== 'undefined' ? BILAN : require('./bilan.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof FOUDRES !== 'undefined' ? FOUDRES : require('./foudres.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'));
if (typeof module !== 'undefined') module.exports = DERNIERE_ILE;
