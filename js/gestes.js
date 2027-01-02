// Mise en scene des attaques : leurs sons, quand elles touchent, et quelles matieres s'y deploient, ou et quand. Donnees et calculs purs, communs aux deux rendus.
var GESTES = (function (MISES, ECLATS, SIGNATURES, PHRASES, VFX) {
  'use strict';

  // Un temps d'attaque : [matiere, lieu, debut, duree, reglages]. Les matieres sont celles de vfx.js ; on les ecrit avec les mots de vfx_phrases.js.
  // lieu : lanceur | cible | cases (chacune) | touches (chaque combattant concerne, ou les cases si on ne les connait pas) | ligne (du lanceur au bout) | vers (du lanceur a la cible) | eventail (du lanceur a chaque case) | retour (de chaque case au lanceur) | chute (du ciel sur la cible) | pluie (du ciel, n coups semes sur les cases)
  // reglages : r rayon, h hauteur, n repetitions, ecart ms entre deux, max points, saut hasard de position, a angle, m matiere, c c2 c3 couleurs, haut decalage vers le haut, seme graine, derriere dans le dos du lanceur, elan : tourne deja pendant l'elan
  // voile : de 0 a 1, combien la scene s'assombrit pendant l'attaque
  const g = (sons, impact, secousse, voile = 0) => ({ sons, impact, secousse, voile });
  /** Une petite scene, ecrite avec les memes mots que les attaques. */
  const scene = (sons, impact, secousse, texte, voile = 0, w = 1) => ({ ...g(sons, impact, secousse, voile), temps: PHRASES.phrase(texte, { i: impact, w, seme: texte.length }, sons[0]) });
  /** Ce qui n'est pas une technique : bousculade, chute, canon, ordres de bord. */
  const SCENES = {
    bousculer: scene(['coup@0'], 90, 4, 'choc_/blanc fumee_/poussiere', 0, 0),
    plouf: scene(['plouf@0'], 60, 7, 'gouttes^/eau onde/eau fumee_/nuage', 0, 0),
    soin_simple: scene(['soin@60'], 220, 0, 'onde@/jade lueur+/menthe bulles+_/jade', 0, 0), // l'attaque simple d'un soigneur
    canon: scene(['canon@0', 'coupFort@170'], 300, 24, 'expl@_/feu fumee@/fumee bolide>/suie expl!_/feu rocs!_/poussiere'),
    ordre_tournee: scene(['recrue@0'], 320, 0, 'lueur!/or arcs!_/or'),
    ordre_filet: scene(['voile@0', 'coup@260'], 340, 8, 'fils!/cuivre fumee!_/poussiere'),
    ordre_deferlante: scene(['voile@0', 'plouf@160', 'deferlante@200'], 420, 22, 'vague>^/eau gouttes!/eau fumee!_/nuage', 0, 2),
    ordre_fumee: scene(['voile@0', 'gaz@120'], 340, 0, 'fumee!^/fumee .fumee!/nuage'),
    secours: scene(['cristal@0', 'soin@120'], 200, 0, 'onde@/menthe lueur+/menthe bulles+_/ciel'), // une attaque simple qui soigne au loin : la Room de Law
    ordre_infirmerie: scene(['soin@0'], 340, 0, 'lueur!/menthe bulles!_/blanc'),
    pouvoir_dragon_sacre: scene(['bourrasque@0', 'vent@140', 'orage@300'], 380, 16, 'aura@/vent onde@/vent tornade!/vent coupes!_/jade fumee!_/orage'), // la tempete de Dragon, une fois Souverain
    pouvoir_loki: scene(['etincelle@0', 'orage@150'], 300, 22, 'aura@/foudre arcs@/foudre foudre!^/foudre nova!_/electro trace!/ombre'), // la foudre de Loki : elle tombe sur chaque ennemi
    pouvoir_loki_sacre: scene(['etincelle@0', 'orage@120', 'cristal@300'], 340, 26, 'aura@/electro arcs@^/electro foudre!^/foudre nova!/foudre glace!/givre cristaux!_/givre trace!/givre'), // la meme, une fois Souverain : elle laisse du givre
    pouvoir_joyboy: scene(['coeur@0', 'haki_royal@180', 'onde@320'], 420, 26, 'aura@/or onde@^/rubis arcs@^/roi choc@^/aube arcs!/roi nova!_/or', 0.45, 2), // le noeud de Joy Boy : neuf cents ans de Haki, d'un coup
    ordre_doublon: scene(['cloche@0', 'tintement@160'], 320, 0, 'pieces@/or lueur@/or'),
  };

  const PARTITIONS = {
    // --- soldats et matelots -------------------------------------------------
    marine_recrue_1: g(['coup@0'], 110, 8),
    marine_recrue_2: g(['cri@0'], 220, 0),
    marine_sabreur_1: g(['lame@0'], 120, 5),
    marine_sabreur_2: g(['lame@0', 'lame@110'], 260, 8),
    pirate_recrue_1: g(['coup@0'], 110, 8),
    pirate_recrue_2: g(['coup@0'], 90, 8),
    pirate_tireur_1: g(['tir@0'], 210, 5),
    pirate_tireur_2: g(['tir@0', 'tir@110', 'tir@220'], 330, 8),
    hache_1: g(['lame@0', 'lame@140'], 240, 8),
    hache_2: g(['grande_lame@0', 'coupFort@170'], 190, 16),
    arbalete_1: g(['tir@0'], 170, 6),
    arbalete_2: g(['tir@0'], 210, 5),
    revolutionnaire_1: g(['elan@0', 'roche@120'], 150, 12),
    revolutionnaire_2: g(['cri@0', 'coupFort@390', 'seisme@410'], 430, 26, 0.6),
    revo_tireur_1: g(['voile@0', 'ombre@110', 'voile@240'], 350, 8),
    revo_tireur_2: g(['ombre@0', 'voile@150'], 340, 8),

    // --- equipages -----------------------------------------------------------
    luffy_1: g(['elastique@0', 'coup@90', 'coup@180', 'coup@270', 'coup@360'], 400, 16),
    luffy_2: g(['elastique@0', 'coupFort@300', 'onde@310'], 330, 28, 0.6),
    zoro_1: g(['bourrasque@0', 'lame@120', 'lame@240'], 330, 12),
    zoro_2: g(['grande_lame@0', 'lame@130', 'grande_lame@260'], 460, 20, 0.65),
    nami_1: g(['vent@0', 'etincelle@180', 'orage@300'], 380, 16),
    nami_2: g(['charme@0', 'vent@80'], 260, 0),
    prince_1: g(['elan@0', 'coup@60', 'coup@140'], 170, 10),
    prince_2: g(['feu@0', 'explosion@200'], 250, 16),
    bellamy_1: g(['elastique@0', 'coup@90'], 120, 9),
    bellamy_2: g(['elastique@0', 'coup@120', 'coupFort@240'], 280, 18),
    smoker_1: g(['gaz@0', 'vent@160'], 360, 8),
    smoker_2: g(['gaz@0', 'coup@320'], 420, 10),
    crocodile_1: g(['bourrasque@0', 'vent@180'], 400, 10),
    crocodile_2: g(['seisme@0', 'grande_lame@140'], 420, 16),
    sabo_1: g(['roche@0', 'seisme@150'], 260, 16),
    sabo_2: g(['feu@0', 'feu@180', 'explosion@360'], 400, 18),
    ace_1: g(['feu@0', 'explosion@330'], 370, 18),
    ace_2: g(['feu@0', 'charge@60', 'feu@240', 'explosion@430'], 500, 28, 0.8),
    law_1: g(['cristal@0', 'etincelle@100'], 200, 4),
    law_2: g(['grande_lame@0', 'etincelle@140'], 270, 14),
    marco_1: g(['elan@0', 'feu@20', 'coup@90'], 130, 9),
    marco_2: g(['feu@0', 'soin@140'], 320, 0),
    katakuri_1: g(['feu@0', 'coup@140', 'coup@260'], 360, 16),
    katakuri_2: g(['elan@0', 'coup@180', 'coup@280', 'coup@380', 'explosion@520'], 540, 28, 0.7),
    ivankov_1: g(['cri@0'], 240, 0),
    ivankov_2: g(['soin@0'], 260, 0),

    // --- legendes --------------------------------------------------------------
    kuma_1: g(['elan@0', 'onde@130', 'coup@280'], 360, 14),
    kuma_2: g(['charge@0', 'explosion@330', 'onde@340'], 460, 30, 0.65),
    dragon_1: g(['bourrasque@0', 'vent@150', 'vent@300'], 420, 12),
    dragon_2: g(['bourrasque@0', 'orage@260', 'orage@420'], 440, 18),
    mihawk_1: g(['lame@0', 'lame@110'], 200, 8),
    mihawk_2: g(['grande_lame@0', 'grande_lame@260'], 440, 24, 0.75),
    shanks_1: g(['haki_royal@0', 'onde@120'], 380, 22, 0.5),
    shanks_2: g(['grande_lame@0', 'haki_royal@180', 'coupFort@190'], 260, 28, 0.8),
    rayleigh_1: g(['lame@0', 'haki@60'], 150, 8),
    rayleigh_2: g(['cristal@0'], 240, 0),
    garp_1: g(['elan@0', 'canon@330'], 350, 22),
    garp_2: g(['charge@0', 'haki_royal@300', 'explosion@320'], 350, 34, 0.9),
    sengoku_1: g(['onde@0', 'cristal@120'], 240, 0),
    sengoku_2: g(['charge@0', 'eclat@280', 'onde@300'], 440, 28, 0.7),
    akainu_1: g(['seisme@0', 'feu@120', 'magma@200'], 390, 18),
    akainu_2: g(['magma@0', 'explosion@320', 'coupFort@470', 'feu@560'], 580, 30, 0.8),
    barbe_blanche_1: g(['glace@0', 'seisme@40', 'cristal@200'], 400, 22),
    barbe_blanche_2: g(['seisme@0', 'banquise@200', 'seisme@240', 'coupFort@400'], 480, 36, 0.7),
    big_mom_1: g(['cri@0', 'ombre@160'], 380, 10),
    big_mom_2: g(['grande_lame@0', 'feu@120', 'explosion@400'], 480, 28, 0.75),
    roger_1: g(['haki_royal@0', 'cri@160'], 260, 0),
    roger_2: g(['grande_lame@0', 'haki_royal@120', 'coupFort@280'], 330, 34, 0.9),
    kaido_1: g(['etincelle@0', 'orage@60', 'coupFort@200'], 250, 24),
    kaido_2: g(['rugissement@0', 'feu@200', 'explosion@420'], 480, 30, 0.8),
    loki_1: g(['glace@0', 'glace@140'], 280, 16),
    loki_2: g(['etincelle@0', 'orage@180', 'banquise@320'], 460, 34, 0.9),
  };

  Object.assign(PARTITIONS, MISES.PARTITIONS); // les renforts : voir mises.js
  PARTITIONS.joyboy_2 = g(['charge@0', 'coeur@40', 'coeur@210', 'orage@390', 'coeur@580', 'seisme@590', 'coeur@760'], 590, 36, 0.75); // il empoigne la foudre, les tambours battent, puis il la lance
  Object.keys(PARTITIONS).forEach((cle) => { PARTITIONS[cle] = SIGNATURES.signer(cle, PARTITIONS[cle]); }); // ce qu'on voit, propre a chacun : voir signatures.js

  /** L'attaque simple, d'apres sa nature et aux couleurs de son auteur. */
  const SIMPLES = Object.fromEntries(Object.entries({ choc: ['coup', 'impact', 'lueur'], lame: ['lame', 'taille', 'lueur'], feu: ['feu', 'expl', 'feu'], foudre: ['etincelle', 'arcs', 'foudre'], tir: ['tir', 'impact', 'lueur'], souffle: ['vent', 'choc', 'lueur'] }).map(([nature, [son, nom, matiere]]) => {
    const [forme, lieu, debut, duree, { r, h, a = 0 }] = PHRASES.dire(PHRASES.lire(nom, 'blanc', nature), { i: 90, w: 0 }); return [nature, { ...g([`${son}@0`], 90, 0), temps: [[forme, lieu, debut, duree, { r: Math.round(r * 0.84), a, ...(h ? { h } : {}), matiere }]] }];
  }));
  const LOIN = 210, aDistance = (s) => ({ ...s, impact: LOIN, temps: [['tir', 'vers', LOIN - 110, 260, { r: 12, matiere: 'lueur' }], ...s.temps.map(([forme, lieu, debut, ...reste]) => [forme, lieu, debut + LOIN - s.impact, ...reste])] });
  const partition = (cle, nature, loin) => PARTITIONS[cle] || SCENES[cle] || (loin ? aDistance(SIMPLES[nature]) : SIMPLES[nature]);

  const hasard = (n) => { const v = Math.sin(n * 91.7 + 13.3) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const CORPS = 55, CIEL = { x: 190, y: 430 }, DEPART = 26, BOUT = 34, BOUCLE = 430; // BOUCLE : duree d'un tour d'elan, en ms

  /** Points de depart et d'arrivee d'un temps, avant repetition. */
  function ancres(forme, lieu, l) {
    const k = l.echelle, pose = (q) => ({ x: q.x, sol: q.y, y: VFX.PLANS[forme] && VFX.plante(forme) ? q.y : q.y - CORPS * k }), fixe = (q) => { const a = pose(q); return { ...a, x2: a.x, y2: a.y, sol2: a.sol }; };
    const vers = (q, bout) => { const a = pose(l.lanceur), b = pose(q); return { x: a.x + DEPART * k * l.sens, y: a.y, sol: a.sol, x2: b.x + bout * k * Math.sign(b.x - a.x), y2: b.y, sol2: b.sol }; };
    if (lieu === 'cases') return l.cases.map(fixe);
    if (lieu === 'touches') return (l.touches || l.cases).map(fixe);
    const tombe = (q) => ({ x: q.x - CIEL.x * k * l.sens, y: q.y - CIEL.y * k, sol: q.y, x2: q.x, y2: q.y - 14 * k, sol2: q.y });
    if (lieu === 'ligne') return [vers(l.fin, BOUT)];
    if (lieu === 'vers') return [vers(l.cible, 0)];
    if (lieu === 'retour') return l.cases.map((q) => { const a = pose(q), b = pose(l.lanceur); return { ...a, x2: b.x, y2: b.y, sol2: b.sol }; });
    if (lieu === 'eventail') return l.cases.map((q) => vers(q, 0)); if (lieu === 'chute') return [tombe(l.cible)]; if (lieu === 'pluie') return (l.cases.length ? l.cases : [l.cible]).map(tombe);
    return [fixe(l[lieu])];
  }

  /**
   * Calcule les effets d'une attaque, en pixels de la scene.
   * lieux : { lanceur, cible, fin, cases (points au sol), sens, couleur, echelle, planche }. planche : { image, anims } du lanceur, pour jouer aussi les effets dessines avec lui.
   * Renvoie { effets: [{ type, retard, duree, x, y, sol, x2, y2, sol2, r, h, ... }], sons: [{ nom, quand }], impact, secousse }.
   */
  function composer(cle, nature, lieux) {
    const m = partition(cle, nature, lieux.loin), l = { echelle: 1, ...lieux }, propres = l.planche && cle === 'attaque' ? ECLATS.temps(l.planche.anims, { impact: m.impact, loin: l.loin, touches: Boolean(l.touches && l.touches.length) }) : []; // les images de la planche : seulement pour l'attaque simple
    return { effets: derouler([...m.temps, ...propres], l), sons: m.sons.map((s) => { const [nom, quand] = s.split('@'); return { nom, quand: Number(quand) }; }), impact: m.impact, secousse: m.secousse, voile: m.voile };
  }

  /** Au plus max points, repartis sur toute la zone : au-dela, on n'y verrait plus rien. */
  const clairsemer = (l, max) => (max && l.length > max ? Array.from({ length: max }, (_, i) => l[Math.round(i * (l.length - 1) / (max - 1))]) : l);
  /** Transforme des temps en effets places et dates. */
  function derouler(temps, l) {
    const k = l.echelle; let graine = 1;
    return temps.flatMap(([nom, lieu, debut, duree, o]) => {
      const semee = lieu === 'pluie', tous = ancres(nom, lieu, l), n = o.n || 1, points = semee ? [] : clairsemer(tous, o.max), saut = (o.saut || 0) * k, pied = VFX.PLANS[nom] && VFX.plante(nom), moi = o.serie || o.c ? null : VFX.teinter(l.couleur, o.matiere);
      const placer = (q, rang, tour) => {
        const dx = hasard(graine += 1) * 2 * saut, dy = hasard(graine += 1) * 1.4 * saut, haut = (o.haut || 0) * k, base = { retard: debut + rang * (o.ecart || 0), duree, x: q.x + (semee || lieu === 'chute' ? 0 : dx), y: q.y + (pied ? 0 : dy) - haut, sol: q.sol, x2: q.x2 + dx, y2: q.y2 + (pied ? 0 : dy) - haut, sol2: q.sol2, r: o.r * k, h: (o.h || 0) * k, angle: (o.a || 0) * (tour % 2 ? -1 : 1), sens: l.sens, graine: graine + (o.seme || 0) };
        if (o.serie) return { ...base, type: nom, serie: o.serie, image: l.planche.image, couleur: l.couleur, couleur2: '#ffffff' };
        const { m, c, c2, c3 } = moi || o; return { ...base, type: 'vfx', fx: nom, m, couleur: c, couleur2: c2, couleur3: c3, ...(o.derriere ? { derriere: true } : {}), ...(o.elan ? { elan: true } : {}) };
      };
      if (semee) return Array.from({ length: n }, (_, i) => placer(tous[Math.round(i * (tous.length - 1) / Math.max(1, n - 1))], i, i));
      return Array.from({ length: n }, (_, tour) => points.map((q, i) => placer(q, tour * points.length + i, tour))).flat();
    });
  }

  /** Elan d'une grosse attaque, joue en boucle tant que le coup n'est pas parti. Renvoie { effets, voile }, ou null si l'attaque n'en a pas. */
  function elan(cle, lieux) {
    if (!PARTITIONS[cle] || !PARTITIONS[cle].voile) return null; const { effets, voile } = composer(cle, 'choc', lieux);
    return { voile, effets: effets.filter((f) => f.elan).map((f) => ({ ...f, retard: 0, duree: BOUCLE, boucle: true })) };
  }

  /** Les matieres dont ces attaques auront besoin, pour preparer leurs programmes avant le premier coup. */
  const formes = (cles) => [...new Set([...cles.flatMap((cle) => (PARTITIONS[cle] || SCENES[cle] || { temps: [] }).temps), ...Object.values(SIMPLES).flatMap((s) => s.temps), ...SCENES.bousculer.temps, ...SCENES.plouf.temps, ['tir']].map(([nom]) => nom))];

  return { PARTITIONS, SCENES, composer, elan, formes };
})(typeof MISES !== 'undefined' ? MISES : require('./mises.js'), typeof ECLATS !== 'undefined' ? ECLATS : require('./eclats.js'), typeof SIGNATURES !== 'undefined' ? SIGNATURES : require('./signatures.js'), typeof VFX_PHRASES !== 'undefined' ? VFX_PHRASES : require('./vfx_phrases.js'), typeof VFX !== 'undefined' ? VFX : require('./vfx.js'));
if (typeof module !== 'undefined') module.exports = GESTES;
