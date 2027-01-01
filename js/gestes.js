// Mise en scene des attaques : quelles formes, ou, quand et de quelles couleurs. Donnees et calculs purs, communs aux deux rendus.
var GESTES = (function (MISES, ECLATS, SIGNATURES) {
  'use strict';

  // Un temps d'attaque : [forme, lieu, debut, duree, reglages].
  // lieu : lanceur | cible | cases (chacune) | touches (chaque combattant concerne, ou les cases si on ne les connait pas) | ligne (du lanceur au bout) | vers (du lanceur a la cible) | retour (de chaque case au lanceur) | ciel (d'en haut sur chaque case)
  // reglages : r rayon, h hauteur, n repetitions, ecart ms entre deux, saut hasard de position, a angle, c et c2 couleurs, haut decalage vers le haut
  // voile : de 0 a 1, combien la scene s'assombrit pendant l'attaque
  const g = (sons, impact, secousse, temps, voile = 0) => ({ sons, impact, secousse, temps, voile });
  const FEU = { c: '#ff6a24', c2: '#ffe48a' }, BRAISE = { c: '#d8321c', c2: '#ffb347' }, SUIE = { c: '#3c3438', c2: '#6d5a55' }, POUSSIERE = { c: '#b59a74', c2: '#e6d3ad' }, SABLE = { c: '#d9a955', c2: '#fff0bd' };
  const VENT = { c: '#8fe8c4', c2: '#f2fffa' }, BLANC = { c: '#cfdbe2', c2: '#ffffff' }, GIVRE = { c: '#7ec8ff', c2: '#f0fbff' }, OR = { c: '#ffc23a', c2: '#fff7cf' }, FOUDRE = { c: '#7db8ff', c2: '#ffffff' }, ACIER = { c: '#9fb4c4', c2: '#ffffff' }, POUDRE = { c: '#ffb14a', c2: '#fff3c9' };
  const ROCHE = { c: '#8a6a4c', c2: '#d8b98c' }, LAVE = { c: '#ff4416', c2: '#ffd257' }, NUIT = { c: '#6d4bd8', c2: '#d9ccff' }, ROSE = { c: '#ff6fae', c2: '#ffe3f0' }, POURPRE = { c: '#c02b45', c2: '#ff9a8c' }, JADE = { c: '#2fbf83', c2: '#d6ffe9' }, AZUR = { c: '#2f8fff', c2: '#c9efff' }, POISON = { c: '#7fbf3a', c2: '#e4ff9e' };

  const EAU = { c: '#4fb7d6', c2: '#f2fdff' };
  // Ce qui reste au sol, sombre d'abord : brule, fondu, terre retournee, suie, glace, sable
  const CENDRE = { c: '#2b1b17', c2: '#ff8a3c' }, SCORIE = { c: '#3a1410', c2: '#ffb52e' }, TERRE = { c: '#4a3626', c2: '#a98458' }, SUIE_SOL = { c: '#17151a', c2: '#4a434f' }, GEL = { c: '#cfeeff', c2: '#ffffff' }, DUNE = { c: '#e3bf78', c2: '#fff0bd' };
  const ENTAILLE = { c: '#1d3a30', c2: '#8fe8c4' }, SANG_SOMBRE = { c: '#2a0d18', c2: '#ff5a6e' }, ENCRE = { c: '#251b45', c2: '#9f86ff' }, PLUME = { c: '#241f26', c2: '#8a7f86' };
  /** Ce qui n'est pas une technique : bousculade, chute, canon, ordres de bord. */
  const SCENES = {
    bousculer: g(['coup@0'], 90, 4, [['anneaux', 'cible', 0, 300, { r: 44, ...BLANC }], ['fumee', 'cible', 40, 420, { r: 34, ...POUSSIERE }]]),
    plouf: g(['plouf@0'], 60, 7, [['colonne', 'cible', 0, 560, { r: 30, h: 150, ...EAU }], ['pointes', 'cible', 0, 480, { r: 46, h: 74, ...EAU }], ['onde', 'cible', 40, 760, { r: 96, n: 2, ecart: 150, ...EAU }], ['fumee', 'cible', 60, 640, { r: 44, ...BLANC }]]),
    soin_simple: g(['soin@60'], 220, 0, [['onde', 'lanceur', 0, 720, { r: 210, n: 2, ecart: 170, ...JADE }], ['colonne', 'touches', 120, 700, { r: 34, h: 130, ecart: 45, ...JADE }], ['bulles', 'touches', 170, 860, { r: 46, h: 120, ecart: 45, ...JADE }]]), // l'attaque simple d'un soigneur
    canon: g(['canon@0', 'coupFort@170'], 300, 24, [['boule', 'lanceur', 0, 280, { r: 58, ...POUDRE }], ['fumee', 'lanceur', 20, 980, { r: 54, ...BLANC }], ['projectile', 'ligne', 0, 260, { r: 16, ...SUIE }], ['etoile', 'cases', 110, 300, { r: 44, ecart: 34, ...POUDRE }], ['debris', 'cases', 130, 560, { r: 62, ecart: 34, ...ROCHE }], ['fumee', 'cases', 150, 640, { r: 32, ecart: 34, ...POUSSIERE }]]),
    ordre_tournee: g(['recrue@0'], 320, 0, [['aura', 'cases', 0, 820, { r: 40, h: 120, ecart: 60, ...OR }], ['etoile', 'cases', 120, 380, { r: 40, haut: 60, ecart: 60, ...OR }]]),
    ordre_filet: g(['voile@0', 'coup@260'], 340, 8, [['comete', 'ciel', 0, 280, { r: 26, ecart: 50, c: '#a08a5e', c2: '#efe2b8' }], ['spirale', 'cases', 240, 620, { r: 74, ecart: 50, c: '#a08a5e', c2: '#efe2b8' }]]),
    ordre_deferlante: g(['voile@0', 'plouf@160', 'deferlante@200'], 420, 22, [['vague', 'ligne', 0, 700, { r: 118, n: 2, ecart: 150, ...EAU }], ['colonne', 'cases', 200, 620, { r: 40, h: 170, ecart: 45, ...EAU }], ['fumee', 'cases', 240, 760, { r: 58, ecart: 45, ...BLANC }]]),
    ordre_fumee: g(['voile@0', 'gaz@120'], 340, 0, [['fumee', 'cases', 0, 1100, { r: 76, n: 2, ecart: 55, saut: 24, c: '#aab4bb', c2: '#eef3f5' }]]),
    secours: g(['cristal@0', 'soin@120'], 200, 0, [['onde', 'lanceur', 0, 700, { r: 190, n: 2, ecart: 150, ...JADE }], ['colonne', 'touches', 90, 780, { r: 40, h: 150, ...JADE }], ['bulles', 'touches', 150, 900, { r: 52, h: 140, ...VENT }]]), // une attaque simple qui soigne au loin : la Room de Law
    ordre_infirmerie: g(['soin@0'], 340, 0, [['colonne', 'cases', 0, 820, { r: 40, h: 150, ecart: 60, ...JADE }], ['aura', 'cases', 100, 760, { r: 40, h: 110, ecart: 60, ...BLANC }]]),
    pouvoir_dragon_sacre: g(['bourrasque@0', 'vent@140', 'orage@300'], 380, 16, [['appel', 'lanceur', 0, 260, { r: 150, ...VENT }], ['spirale', 'lanceur', 40, 720, { r: 170, ...VENT }], ['tornade', 'cases', 180, 760, { r: 58, h: 190, ecart: 60, ...VENT }], ['croissant', 'cases', 260, 460, { r: 52, a: 0.5, ecart: 60, ...JADE }], ['fumee', 'cases', 320, 900, { r: 60, ecart: 60, ...SUIE }]]), // la tempete de Dragon, une fois Souverain
    pouvoir_loki: g(['etincelle@0', 'orage@150'], 300, 22, [['appel', 'lanceur', 0, 260, { r: 150, ...NUIT }], ['decharge', 'lanceur', 60, 620, { r: 130, ...FOUDRE }], ['eclair', 'cases', 170, 460, { r: 60, ecart: 80, ...FOUDRE }], ['decharge', 'cases', 210, 560, { r: 74, ecart: 80, ...NUIT }], ['etoile', 'cases', 220, 300, { r: 58, ecart: 80, ...BLANC }], ['trace', 'cases', 260, 1500, { r: 60, ecart: 80, ...NUIT }]]), // la foudre de Loki : elle tombe sur chaque ennemi
    pouvoir_loki_sacre: g(['etincelle@0', 'orage@120', 'cristal@300'], 340, 26, [['appel', 'lanceur', 0, 260, { r: 170, ...NUIT }], ['decharge', 'lanceur', 40, 680, { r: 160, ...FOUDRE }], ['eclair', 'cases', 150, 500, { r: 74, ecart: 70, ...FOUDRE }], ['etoile', 'cases', 210, 320, { r: 76, ecart: 70, ...BLANC }], ['decharge', 'cases', 220, 620, { r: 90, ecart: 70, ...NUIT }], ['aura', 'cases', 300, 760, { r: 40, h: 104, ecart: 70, ...GIVRE }], ['trace', 'cases', 320, 1700, { r: 74, ecart: 70, ...GIVRE }]]), // la meme, une fois Souverain : plus large, et elle laisse du givre
    pouvoir_joyboy: g(['coeur@0', 'haki_royal@180', 'onde@320'], 420, 26, [['appel', 'lanceur', 0, 300, { r: 170, ...OR }], ['onde', 'lanceur', 180, 860, { r: 420, n: 3, ecart: 150, ...POURPRE }], ['decharge', 'lanceur', 200, 800, { r: 210, ...SANG_SOMBRE }], ['eclair', 'cases', 380, 480, { r: 58, ecart: 50, ...SANG_SOMBRE }], ['etoile', 'cases', 440, 320, { r: 54, ecart: 50, ...OR }], ['decharge', 'cases', 440, 620, { r: 70, ecart: 50, ...POURPRE }]], 0.45), // le noeud de Joy Boy : neuf cents ans de Haki, d'un coup
    ordre_doublon: g(['cloche@0', 'tintement@160'], 320, 0, [['spirale', 'lanceur', 0, 760, { r: 110, ...OR }], ['aura', 'lanceur', 80, 760, { r: 46, h: 140, ...BRAISE }]]),
  };

  const PARTITIONS = {
    // --- soldats et matelots -------------------------------------------------
    marine_recrue_1: g(['coup@0'], 110, 8, [['etoile', 'cible', 90, 300, { r: 58, ...POUDRE }], ['fumee', 'cible', 130, 520, { r: 46, ...POUSSIERE }]]),
    marine_recrue_2: g(['cri@0'], 220, 0, [['dome', 'lanceur', 0, 760, { r: 150, ...ACIER }], ['aura', 'touches', 120, 620, { r: 38, h: 90, ...GIVRE }]]),
    marine_sabreur_1: g(['lame@0'], 120, 5, [['taillade', 'cible', 60, 320, { r: 82, a: 0, ...ACIER }], ['etoile', 'cible', 130, 240, { r: 34, ...BLANC }]]),
    marine_sabreur_2: g(['lame@0', 'lame@110'], 260, 8, [['croissant', 'ligne', 0, 420, { r: 48, ...ACIER }], ['taillade', 'cases', 120, 340, { r: 78, a: -0.5, ecart: 90, ...GIVRE }]]),
    pirate_recrue_1: g(['coup@0'], 110, 8, [['taillade', 'cible', 40, 260, { r: 60, a: -0.9, ...POUSSIERE }], ['etoile', 'cible', 90, 300, { r: 62, ...OR }]]),
    pirate_recrue_2: g(['coup@0'], 90, 8, [['fumee', 'lanceur', 0, 560, { r: 52, ...POUSSIERE }], ['etoile', 'cible', 80, 300, { r: 64, ...POUDRE }]]),
    pirate_tireur_1: g(['tir@0'], 210, 5, [['fumee', 'lanceur', 0, 480, { r: 26, ...BLANC }], ['projectile', 'vers', 0, 210, { r: 8, ...POUDRE }], ['etoile', 'cible', 205, 260, { r: 44, ...POUDRE }]]),
    pirate_tireur_2: g(['tir@0', 'tir@110', 'tir@220'], 330, 8, [['comete', 'ciel', 0, 260, { r: 9, n: 2, ecart: 42, saut: 26, ...POUDRE }], ['etoile', 'cases', 250, 280, { r: 42, ecart: 50, ...POUDRE }], ['fumee', 'cible', 320, 620, { r: 74, ...POUSSIERE }]]),
    hache_1: g(['lame@0', 'lame@140'], 240, 8, [['spirale', 'lanceur', 0, 560, { r: 150, ...ACIER }], ['taillade', 'lanceur', 60, 340, { r: 120, a: 0.12, n: 2, ecart: 140, saut: 12, ...BLANC }]]),
    hache_2: g(['grande_lame@0', 'coupFort@170'], 190, 16, [['taillade', 'cible', 40, 340, { r: 118, a: 1.45, ...ACIER }], ['faille', 'cible', 180, 640, { r: 92, ...ROCHE }], ['debris', 'cible', 180, 620, { r: 110, ...ROCHE }], ['etoile', 'cible', 180, 280, { r: 62, ...OR }]]),
    arbalete_1: g(['tir@0'], 170, 6, [['rayon', 'vers', 0, 260, { r: 7, ...POUDRE }], ['etoile', 'cible', 160, 280, { r: 50, ...ACIER }]]),
    arbalete_2: g(['tir@0'], 210, 5, [['projectile', 'vers', 0, 210, { r: 8, ...POISON }], ['fumee', 'cible', 200, 720, { r: 54, ...POISON }]]),
    revolutionnaire_1: g(['elan@0', 'roche@120'], 150, 12, [['comete', 'ligne', 0, 210, { r: 40, c: '#6b5a4a', c2: '#b09a80' }], ['etoile', 'cases', 110, 280, { r: 60, ecart: 50, ...POUSSIERE }], ['debris', 'cases', 120, 560, { r: 86, ecart: 50, ...ROCHE }], ['fumee', 'cases', 140, 620, { r: 46, ecart: 50, ...POUSSIERE }]]),
    revolutionnaire_2: g(['cri@0', 'coupFort@390', 'seisme@410'], 430, 26, [['appel', 'lanceur', 0, 360, { r: 150, ...BRAISE }], ['aura', 'lanceur', 0, 460, { r: 78, h: 190, ...BRAISE }], ['etoile', 'cible', 400, 460, { r: 170, ...POUDRE }], ['onde', 'cible', 410, 640, { r: 230, ...POUSSIERE }], ['faille', 'cible', 410, 900, { r: 190, ...ROCHE }], ['debris', 'cible', 410, 860, { r: 210, n: 2, ecart: 90, ...ROCHE }], ['fumee', 'cible', 440, 860, { r: 110, ...POUSSIERE }], ['trace', 'cible', 420, 2000, { r: 170, ...TERRE }]], 0.6),
    revo_tireur_1: g(['voile@0', 'ombre@110', 'voile@240'], 350, 8, [['nuee', 'vers', 0, 420, { r: 96, n: 3, ecart: 80, saut: 26, ...PLUME }], ['nuee', 'cases', 240, 700, { r: 78, ecart: 40, saut: 10, ...SUIE }], ['fumee', 'cible', 330, 820, { r: 92, ...SUIE }]]),
    revo_tireur_2: g(['ombre@0', 'voile@150'], 340, 8, [['vague', 'ligne', 0, 520, { r: 74, ...SUIE }], ['nuee', 'ligne', 60, 520, { r: 62, ...PLUME }], ['fumee', 'cases', 90, 900, { r: 54, ecart: 70, ...SUIE }], ['trace', 'cases', 130, 2000, { r: 62, ecart: 60, ...SUIE_SOL }]]),

    // --- equipages -----------------------------------------------------------
    luffy_1: g(['elastique@0', 'coup@90', 'coup@180', 'coup@270', 'coup@360'], 400, 16, [['trait', 'ligne', 0, 260, { r: 28, n: 5, ecart: 80, saut: 34, ...POUDRE }], ['etoile', 'cases', 50, 230, { r: 58, n: 3, ecart: 42, saut: 26, ...OR }], ['debris', 'cases', 330, 520, { r: 74, ecart: 30, ...POUSSIERE }]]),
    luffy_2: g(['elastique@0', 'coupFort@300', 'onde@310'], 330, 28, [['appel', 'lanceur', 0, 290, { r: 130, ...POUDRE }], ['anneaux', 'vers', 50, 380, { r: 96, n: 2, ecart: 90, ...BLANC }], ['etoile', 'cible', 300, 480, { r: 180, ...OR }], ['onde', 'cible', 310, 660, { r: 250, n: 2, ecart: 120, ...POUDRE }], ['debris', 'cible', 310, 820, { r: 210, ...ROCHE }], ['fumee', 'cible', 340, 860, { r: 110, ...POUSSIERE }], ['trace', 'cible', 320, 2000, { r: 160, ...TERRE }]], 0.6),
    zoro_1: g(['bourrasque@0', 'lame@120', 'lame@240'], 330, 12, [['tornade', 'lanceur', 0, 860, { r: 96, h: 250, ...JADE }], ['taillade', 'cases', 150, 300, { r: 74, a: 0.7, ecart: 60, saut: 18, ...BLANC }]]),
    zoro_2: g(['grande_lame@0', 'lame@130', 'grande_lame@260'], 460, 20, [['appel', 'lanceur', 0, 260, { r: 130, ...JADE }], ['croissant', 'ligne', 0, 520, { r: 96, n: 3, ecart: 130, a: 1.1, ...JADE }], ['balafre', 'ligne', 230, 760, { r: 46, ...VENT }], ['debris', 'cases', 280, 640, { r: 84, ecart: 60, ...ROCHE }], ['onde', 'lanceur', 0, 420, { r: 130, ...JADE }], ['trace', 'cases', 260, 1900, { r: 66, ecart: 60, ...ENTAILLE }]], 0.65),
    nami_1: g(['vent@0', 'etincelle@180', 'orage@300'], 380, 16, [['fumee', 'cible', 0, 1150, { r: 150, haut: 235, c: '#3f4a66', c2: '#7d8cb0' }], ['eclair', 'cible', 300, 420, { r: 60, n: 2, ecart: 130, saut: 22, ...FOUDRE }], ['decharge', 'cases', 330, 480, { r: 50, ecart: 45, ...OR }], ['trace', 'cible', 330, 1900, { r: 104, ...CENDRE }]]),
    nami_2: g(['charme@0', 'vent@80'], 260, 0, [['bulles', 'touches', 0, 1100, { r: 56, h: 130, ecart: 40, ...GIVRE }], ['aura', 'touches', 80, 860, { r: 40, h: 116, ecart: 30, ...VENT }], ['spirale', 'lanceur', 80, 760, { r: 150, ...VENT }]]),
    prince_1: g(['elan@0', 'coup@60', 'coup@140'], 170, 10, [['taillade', 'cible', 0, 240, { r: 76, a: -0.6, n: 3, ecart: 60, saut: 16, ...POUDRE }], ['etoile', 'cible', 160, 300, { r: 70, ...BLANC }]]),
    prince_2: g(['feu@0', 'explosion@200'], 250, 16, [['taillade', 'cible', 0, 340, { r: 112, a: 0.9, ...FEU }], ['colonne', 'cible', 190, 680, { r: 52, h: 230, ...FEU }], ['etoile', 'cible', 220, 300, { r: 84, ...BRAISE }], ['debris', 'cible', 220, 620, { r: 110, ...FEU }], ['trace', 'cible', 220, 2000, { r: 92, ...CENDRE }]]),
    bellamy_1: g(['elastique@0', 'coup@90'], 120, 9, [['onde', 'lanceur', 0, 420, { r: 110, ...ROSE }], ['etoile', 'cible', 100, 300, { r: 66, ...ROSE }]]),
    bellamy_2: g(['elastique@0', 'coup@120', 'coupFort@240'], 280, 18, [['spirale', 'cible', 0, 480, { r: 110, ...ROSE }], ['etoile', 'cible', 240, 380, { r: 116, ...POUDRE }], ['faille', 'cible', 260, 640, { r: 120, ...ROCHE }], ['debris', 'cible', 260, 640, { r: 140, ...ROCHE }]]),
    smoker_1: g(['gaz@0', 'vent@160'], 360, 8, [['fumee', 'cases', 0, 860, { r: 70, n: 2, ecart: 70, saut: 18, ...BLANC }], ['rayon', 'ligne', 40, 480, { r: 24, ...BLANC }]]),
    smoker_2: g(['gaz@0', 'coup@320'], 420, 10, [['dome', 'cible', 0, 820, { r: 170, ...BLANC }], ['fumee', 'cases', 120, 980, { r: 84, ecart: 60, c: '#b9c3c9', c2: '#eef3f5' }]]),
    crocodile_1: g(['bourrasque@0', 'vent@180'], 400, 10, [['tornade', 'cible', 0, 980, { r: 120, h: 240, ...SABLE }], ['spirale', 'cible', 0, 860, { r: 190, ...SABLE }], ['fumee', 'cases', 260, 760, { r: 58, ecart: 40, ...POUSSIERE }], ['trace', 'cible', 360, 2000, { r: 176, ...DUNE }]]),
    crocodile_2: g(['seisme@0', 'grande_lame@140'], 420, 16, [['vague', 'ligne', 0, 560, { r: 88, ...SABLE }], ['pointes', 'cases', 90, 700, { r: 54, h: 128, ecart: 90, ...SABLE }], ['trace', 'cases', 160, 1900, { r: 66, ecart: 80, ...DUNE }]]),
    sabo_1: g(['roche@0', 'seisme@150'], 260, 16, [['faille', 'lanceur', 0, 760, { r: 190, ...ROCHE }], ['pointes', 'cases', 130, 600, { r: 48, h: 96, ecart: 40, ...ROCHE }], ['debris', 'cases', 180, 600, { r: 70, ecart: 40, ...POUSSIERE }], ['onde', 'lanceur', 150, 520, { r: 200, ...AZUR }]]),
    sabo_2: g(['feu@0', 'feu@180', 'explosion@360'], 400, 18, [['vague', 'ligne', 0, 560, { r: 112, ...FEU }], ['rayon', 'ligne', 0, 460, { r: 14, ...AZUR }], ['colonne', 'cases', 140, 680, { r: 54, h: 180, ecart: 90, ...FEU }], ['debris', 'cases', 180, 600, { r: 80, ecart: 90, ...FEU }], ['trace', 'cases', 180, 1900, { r: 68, ecart: 80, ...CENDRE }]]),
    ace_1: g(['feu@0', 'explosion@330'], 370, 18, [['comete', 'ligne', 0, 420, { r: 76, ...FEU }], ['fumee', 'cases', 120, 760, { r: 50, ecart: 70, ...SUIE }], ['boule', 'cases', 160, 460, { r: 76, ecart: 70, ...FEU }], ['trace', 'cases', 200, 1900, { r: 66, ecart: 60, ...CENDRE }]]),
    ace_2: g(['feu@0', 'charge@60', 'feu@240', 'explosion@430'], 500, 28, [['appel', 'lanceur', 0, 420, { r: 160, ...FEU }], ['spirale', 'cible', 0, 820, { r: 230, ...FEU }], ['colonne', 'cases', 240, 760, { r: 54, h: 180, ecart: 50, ...BRAISE }], ['colonne', 'cible', 420, 900, { r: 118, h: 400, ...FEU }], ['onde', 'cible', 430, 640, { r: 250, ...FEU }], ['debris', 'cible', 430, 920, { r: 250, n: 2, ecart: 110, ...FEU }], ['trace', 'cible', 440, 2200, { r: 230, ...CENDRE }]], 0.8),
    law_1: g(['cristal@0', 'etincelle@100'], 200, 4, [['spirale', 'lanceur', 0, 560, { r: 92, ...NUIT }], ['spirale', 'cible', 80, 560, { r: 92, ...NUIT }], ['aura', 'cible', 120, 520, { r: 40, h: 120, ...VENT }]]),
    law_2: g(['grande_lame@0', 'etincelle@140'], 270, 14, [['balafre', 'cible', 0, 560, { r: 132, a: 1.15, ...NUIT }], ['vortex', 'cible', 120, 620, { r: 92, ...JADE }], ['decharge', 'cible', 160, 620, { r: 108, ...JADE }]]),
    marco_1: g(['elan@0', 'feu@20', 'coup@90'], 130, 9, [['croissant', 'vers', 0, 300, { r: 54, ...GIVRE }], ['etoile', 'cible', 110, 320, { r: 66, ...AZUR }]]),
    marco_2: g(['feu@0', 'soin@140'], 320, 0, [['onde', 'lanceur', 0, 900, { r: 340, n: 3, ecart: 150, ...AZUR }], ['dome', 'lanceur', 40, 860, { r: 150, ...GIVRE }], ['colonne', 'touches', 160, 880, { r: 50, h: 190, ecart: 60, ...AZUR }], ['bulles', 'touches', 220, 1000, { r: 62, h: 170, ecart: 60, ...GIVRE }]]),
    katakuri_1: g(['feu@0', 'coup@140', 'coup@260'], 360, 16, [['rayon', 'ligne', 0, 480, { r: 30, ...POURPRE }], ['boule', 'cases', 110, 480, { r: 80, ecart: 90, ...BRAISE }], ['debris', 'cases', 130, 620, { r: 84, ecart: 90, ...ROSE }], ['trace', 'cases', 150, 1800, { r: 60, ecart: 80, ...CENDRE }]]),
    katakuri_2: g(['elan@0', 'coup@180', 'coup@280', 'coup@380', 'explosion@520'], 540, 28, [['appel', 'lanceur', 0, 300, { r: 140, ...POURPRE }], ['comete', 'ciel', 0, 300, { r: 48, n: 5, ecart: 80, saut: 34, ...POURPRE }], ['etoile', 'cible', 270, 300, { r: 92, n: 3, ecart: 90, saut: 24, ...ROSE }], ['boule', 'cible', 510, 520, { r: 170, ...BRAISE }], ['onde', 'cible', 510, 640, { r: 240, ...ROSE }], ['faille', 'cible', 500, 900, { r: 200, ...ROCHE }], ['debris', 'cible', 520, 860, { r: 230, n: 2, ecart: 90, ...ROCHE }], ['trace', 'cible', 520, 2100, { r: 180, ...CENDRE }]], 0.7),
    ivankov_1: g(['cri@0'], 240, 0, [['onde', 'lanceur', 0, 520, { r: 230, n: 2, ecart: 150, ...NUIT }], ['bulles', 'touches', 60, 1000, { r: 54, h: 150, ecart: 40, ...ROSE }], ['aura', 'touches', 140, 760, { r: 42, h: 130, ...OR }]]),
    ivankov_2: g(['soin@0'], 260, 0, [['spirale', 'cible', 0, 820, { r: 100, ...ROSE }], ['bulles', 'cible', 40, 1100, { r: 72, h: 170, ...JADE }], ['aura', 'cible', 120, 820, { r: 48, h: 130, ...JADE }]]),

    // --- legendes --------------------------------------------------------------
    kuma_1: g(['elan@0', 'onde@130', 'coup@280'], 360, 14, [['anneaux', 'ligne', 0, 480, { r: 88, n: 3, ecart: 110, ...BLANC }], ['fumee', 'cases', 180, 520, { r: 40, ecart: 70, ...VENT }]]),
    kuma_2: g(['charge@0', 'explosion@330', 'onde@340'], 460, 30, [['appel', 'lanceur', 0, 330, { r: 200, ...GIVRE }], ['vortex', 'lanceur', 0, 420, { r: 120, ...BLANC }], ['dome', 'lanceur', 330, 860, { r: 260, ...GIVRE }], ['onde', 'lanceur', 340, 640, { r: 260, n: 3, ecart: 110, ...BLANC }], ['faille', 'cases', 420, 700, { r: 62, ecart: 30, ...ROCHE }], ['debris', 'cases', 420, 700, { r: 90, ecart: 30, ...ROCHE }], ['trace', 'lanceur', 430, 2000, { r: 230, ...TERRE }]], 0.65),
    dragon_1: g(['bourrasque@0', 'vent@150', 'vent@300'], 420, 12, [['tornade', 'cases', 0, 640, { r: 52, h: 170, ecart: 90, ...VENT }], ['croissant', 'ligne', 60, 460, { r: 44, a: 0.5, n: 2, ecart: 150, ...JADE }]]),
    dragon_2: g(['bourrasque@0', 'orage@260', 'orage@420'], 440, 18, [['fumee', 'cible', 0, 1150, { r: 165, haut: 245, ...SUIE }], ['tornade', 'cible', 80, 900, { r: 84, h: 260, c: '#5f8f86', c2: '#d9fff0' }], ['eclair', 'cases', 280, 360, { r: 46, ecart: 85, ...FOUDRE }]]),
    mihawk_1: g(['lame@0', 'lame@110'], 200, 8, [['taillade', 'cible', 0, 320, { r: 96, a: 0.75, ...JADE }], ['taillade', 'cible', 110, 320, { r: 96, a: -0.75, ...JADE }]]),
    mihawk_2: g(['grande_lame@0', 'grande_lame@260'], 440, 24, [['appel', 'lanceur', 0, 230, { r: 120, ...JADE }], ['rayon', 'ligne', 0, 260, { r: 5, ...BLANC }], ['croissant', 'ligne', 80, 480, { r: 150, ...JADE }], ['balafre', 'ligne', 250, 860, { r: 66, ...JADE }], ['debris', 'cases', 280, 640, { r: 86, ecart: 50, ...ACIER }], ['trace', 'cases', 260, 1900, { r: 64, ecart: 50, ...ENTAILLE }]], 0.75),
    shanks_1: g(['haki_royal@0', 'onde@120'], 380, 22, [['onde', 'lanceur', 0, 720, { r: 330, n: 3, ecart: 150, ...POURPRE }], ['decharge', 'lanceur', 80, 760, { r: 190, ...SANG_SOMBRE }], ['faille', 'lanceur', 120, 760, { r: 150, ...POURPRE }], ['fumee', 'cases', 260, 560, { r: 34, ecart: 25, ...SUIE }]], 0.5),
    shanks_2: g(['grande_lame@0', 'haki_royal@180', 'coupFort@190'], 260, 28, [['appel', 'lanceur', 0, 180, { r: 130, ...POURPRE }], ['croissant', 'vers', 0, 260, { r: 80, ...BLANC }], ['balafre', 'cible', 40, 700, { r: 220, a: -0.7, ...POURPRE }], ['etoile', 'cible', 190, 440, { r: 140, ...BRAISE }], ['decharge', 'cible', 200, 700, { r: 180, ...SANG_SOMBRE }], ['onde', 'cible', 200, 660, { r: 250, ...POURPRE }], ['debris', 'cible', 200, 780, { r: 200, ...ROCHE }], ['trace', 'cible', 210, 2000, { r: 170, ...SANG_SOMBRE }]], 0.8),
    rayleigh_1: g(['lame@0', 'haki@60'], 150, 8, [['taillade', 'cible', 0, 340, { r: 92, a: 0.5, ...BLANC }], ['decharge', 'cible', 130, 380, { r: 56, ...ACIER }]]),
    rayleigh_2: g(['cristal@0'], 240, 0, [['spirale', 'lanceur', 0, 820, { r: 170, ...GIVRE }], ['aura', 'touches', 140, 760, { r: 40, h: 110, ...BLANC }]]),
    garp_1: g(['elan@0', 'canon@330'], 350, 22, [['comete', 'vers', 0, 350, { r: 38, c: '#4d5560', c2: '#aebac6' }], ['etoile', 'cible', 330, 360, { r: 124, ...POUDRE }], ['debris', 'cible', 340, 680, { r: 140, ...ROCHE }], ['fumee', 'cible', 350, 760, { r: 84, ...POUSSIERE }], ['trace', 'cible', 340, 1900, { r: 104, ...TERRE }]]),
    garp_2: g(['charge@0', 'haki_royal@300', 'explosion@320'], 350, 34, [['appel', 'lanceur', 0, 300, { r: 160, ...NUIT }], ['vortex', 'cible', 160, 980, { r: 220, ...NUIT }], ['etoile', 'cible', 310, 560, { r: 210, ...BLANC }], ['faille', 'cible', 320, 900, { r: 240, ...NUIT }], ['onde', 'cible', 330, 700, { r: 290, n: 2, ecart: 140, ...OR }], ['debris', 'cible', 320, 920, { r: 260, n: 2, ecart: 110, ...OR }], ['trace', 'cible', 330, 2200, { r: 210, ...ENCRE }]], 0.9),
    sengoku_1: g(['onde@0', 'cristal@120'], 240, 0, [['dome', 'lanceur', 0, 900, { r: 190, ...OR }], ['aura', 'touches', 160, 760, { r: 42, h: 110, ...OR }]]),
    sengoku_2: g(['charge@0', 'eclat@280', 'onde@300'], 440, 28, [['appel', 'lanceur', 0, 260, { r: 160, ...OR }], ['colonne', 'lanceur', 0, 660, { r: 84, h: 340, ...OR }], ['dome', 'lanceur', 270, 800, { r: 250, ...OR }], ['onde', 'lanceur', 260, 660, { r: 260, n: 3, ecart: 120, ...OR }], ['etoile', 'cases', 420, 360, { r: 64, ecart: 30, ...BLANC }], ['debris', 'cases', 420, 660, { r: 84, ecart: 26, ...OR }], ['trace', 'lanceur', 440, 2000, { r: 230, c: '#7a5516', c2: '#fff7cf' }]], 0.7),
    akainu_1: g(['seisme@0', 'feu@120', 'magma@200'], 390, 18, [['pointes', 'cases', 60, 720, { r: 54, h: 124, ecart: 100, ...LAVE }], ['faille', 'cases', 0, 860, { r: 70, ecart: 100, ...LAVE }], ['fumee', 'cases', 200, 860, { r: 52, ecart: 100, ...SUIE }], ['trace', 'cases', 160, 1900, { r: 68, ecart: 90, ...SCORIE }]]),
    akainu_2: g(['magma@0', 'explosion@320', 'coupFort@470', 'feu@560'], 580, 30, [['appel', 'lanceur', 0, 320, { r: 150, ...LAVE }], ['comete', 'ciel', 0, 360, { r: 38, n: 2, ecart: 58, saut: 34, ...LAVE }], ['boule', 'cases', 330, 480, { r: 88, ecart: 58, ...LAVE }], ['debris', 'cases', 340, 700, { r: 92, ecart: 58, ...SUIE }], ['faille', 'cible', 420, 900, { r: 220, ...LAVE }], ['fumee', 'cible', 480, 980, { r: 120, ...SUIE }], ['trace', 'cases', 340, 2000, { r: 82, ecart: 56, ...SCORIE }]], 0.8),
    barbe_blanche_1: g(['glace@0', 'seisme@40', 'cristal@200'], 400, 22, [['anneaux', 'ligne', 0, 560, { r: 130, n: 2, ecart: 130, ...BLANC }], ['debris', 'cases', 70, 760, { r: 104, n: 2, ecart: 60, ...GIVRE }], ['onde', 'cases', 0, 560, { r: 120, ecart: 85, ...BLANC }], ['faille', 'cases', 60, 760, { r: 74, ecart: 85, ...GIVRE }]]),
    barbe_blanche_2: g(['seisme@0', 'banquise@200', 'seisme@240', 'coupFort@400'], 480, 36, [['appel', 'lanceur', 0, 300, { r: 190, ...BLANC }], ['faille', 'lanceur', 0, 1000, { r: 270, n: 2, ecart: 200, ...ROCHE }], ['pointes', 'cases', 260, 660, { r: 54, h: 126, ecart: 40, ...ROCHE }], ['debris', 'cases', 300, 860, { r: 104, ecart: 34, ...ROCHE }], ['fumee', 'cases', 320, 860, { r: 60, ecart: 40, ...POUSSIERE }], ['onde', 'lanceur', 380, 680, { r: 300, n: 2, ecart: 130, ...BLANC }], ['trace', 'lanceur', 420, 2200, { r: 260, ...TERRE }]], 0.7),
    big_mom_1: g(['cri@0', 'ombre@160'], 380, 10, [['vortex', 'cible', 0, 960, { r: 150, ...ROSE }], ['bulles', 'cases', 120, 960, { r: 56, h: 170, ecart: 50, ...NUIT }], ['aura', 'cases', 140, 760, { r: 44, h: 140, ecart: 60, ...ROSE }]]),
    big_mom_2: g(['grande_lame@0', 'feu@120', 'explosion@400'], 480, 28, [['appel', 'lanceur', 0, 230, { r: 150, ...ROSE }], ['croissant', 'ligne', 60, 520, { r: 130, a: -0.6, ...ROSE }], ['balafre', 'ligne', 180, 860, { r: 78, ...ROSE }], ['colonne', 'cases', 220, 640, { r: 46, h: 190, ecart: 80, ...ROSE }], ['debris', 'cases', 260, 660, { r: 90, ecart: 60, ...BLANC }], ['trace', 'cases', 260, 1900, { r: 64, ecart: 50, c: '#4a1a34', c2: '#ff9fc8' }]], 0.75),
    roger_1: g(['haki_royal@0', 'cri@160'], 260, 0, [['onde', 'lanceur', 0, 620, { r: 240, ...POURPRE }], ['aura', 'touches', 100, 820, { r: 46, h: 150, ...BRAISE }]]),
    roger_2: g(['grande_lame@0', 'haki_royal@120', 'coupFort@280'], 330, 34, [['appel', 'lanceur', 0, 270, { r: 150, ...OR }], ['balafre', 'cible', 0, 620, { r: 230, a: 0.8, ...OR }], ['balafre', 'cible', 130, 700, { r: 230, a: -0.8, ...POURPRE }], ['etoile', 'cible', 290, 500, { r: 170, ...OR }], ['decharge', 'cible', 290, 760, { r: 200, ...SANG_SOMBRE }], ['faille', 'cible', 300, 900, { r: 220, ...POURPRE }], ['onde', 'cible', 300, 680, { r: 280, ...OR }], ['debris', 'cible', 300, 880, { r: 240, n: 2, ecart: 100, ...ROCHE }], ['trace', 'cible', 310, 2200, { r: 200, ...SANG_SOMBRE }]], 0.9),
    kaido_1: g(['etincelle@0', 'orage@60', 'coupFort@200'], 250, 24, [['balafre', 'cible', 0, 560, { r: 170, a: -0.35, ...NUIT }], ['decharge', 'cible', 190, 620, { r: 126, ...NUIT }], ['etoile', 'cible', 210, 340, { r: 100, ...FOUDRE }], ['debris', 'cible', 220, 660, { r: 130, ...ROCHE }], ['trace', 'cible', 220, 1900, { r: 110, ...ENCRE }]]),
    kaido_2: g(['rugissement@0', 'feu@200', 'explosion@420'], 480, 30, [['appel', 'lanceur', 0, 360, { r: 170, ...BRAISE }], ['rayon', 'ligne', 120, 800, { r: 78, ...FEU }], ['boule', 'cases', 260, 540, { r: 86, ecart: 70, ...BRAISE }], ['debris', 'cases', 300, 680, { r: 92, ecart: 66, ...FEU }], ['fumee', 'cases', 420, 860, { r: 60, ecart: 70, ...SUIE }], ['trace', 'cases', 280, 1900, { r: 74, ecart: 60, ...CENDRE }]], 0.8),
    loki_1: g(['glace@0', 'glace@140'], 280, 16, [['pointes', 'cible', 60, 860, { r: 90, h: 168, ...GIVRE }], ['fumee', 'cible', 0, 820, { r: 84, ...GIVRE }], ['etoile', 'cible', 250, 320, { r: 80, ...BLANC }], ['debris', 'cible', 260, 760, { r: 130, ...GIVRE }], ['trace', 'cible', 200, 2200, { r: 124, ...GEL }]]),
    loki_2: g(['etincelle@0', 'orage@180', 'banquise@320'], 460, 34, [['appel', 'lanceur', 0, 320, { r: 180, ...NUIT }], ['eclair', 'cases', 0, 420, { r: 50, ecart: 65, ...NUIT }], ['decharge', 'lanceur', 120, 820, { r: 200, ...NUIT }], ['onde', 'lanceur', 380, 660, { r: 270, n: 2, ecart: 120, ...FOUDRE }], ['faille', 'lanceur', 380, 800, { r: 210, ...NUIT }], ['debris', 'lanceur', 390, 880, { r: 240, n: 2, ecart: 90, ...GIVRE }], ['trace', 'lanceur', 400, 2200, { r: 220, ...ENCRE }]], 0.9),
  };

  Object.assign(PARTITIONS, MISES.PARTITIONS); // les renforts : voir mises.js
  Object.keys(PARTITIONS).forEach((cle) => { PARTITIONS[cle] = SIGNATURES.signer(cle, PARTITIONS[cle]); }); // ce que chacune a de propre a son auteur : voir signatures.js

  /** Mise en scene d'une attaque simple, d'apres sa nature. */
  const SIMPLES = {
    choc: g(['coup@0'], 90, 0, [['etoile', 'cible', 40, 280, { r: 52 }]]), lame: g(['lame@0'], 90, 0, [['taillade', 'cible', 0, 300, { r: 74, a: -0.55 }]]), feu: g(['feu@0'], 90, 0, [['boule', 'cible', 20, 380, { r: 52 }]]),
    foudre: g(['etincelle@0'], 90, 0, [['decharge', 'cible', 0, 360, { r: 56 }]]), tir: g(['tir@0'], 90, 0, [['etoile', 'cible', 40, 240, { r: 38 }]]), souffle: g(['vent@0'], 90, 0, [['anneaux', 'cible', 0, 360, { r: 48 }]]),
  };
  const aDistance = (s) => g(s.sons, 210, s.secousse, [['projectile', 'vers', 0, 210, { r: 8 }], ...s.temps.map(([forme, lieu, debut, ...reste]) => [forme, lieu, debut + 170, ...reste])]);
  const partition = (cle, nature, loin) => PARTITIONS[cle] || SCENES[cle] || (loin ? aDistance(SIMPLES[nature]) : SIMPLES[nature]);

  const hasard = (n) => { const v = Math.sin(n * 91.7 + 13.3) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const CORPS = 55, CIEL = { x: 190, y: 430 }, DEPART = 26, BOUT = 34, AU_SOL = new Set(['onde', 'faille', 'spirale', 'tornade', 'colonne', 'pointes', 'dome', 'aura', 'eclair', 'trace', 'vague', 'bulles']), BOUCLE = 430; // BOUCLE : duree d'un tour d'elan, en ms

  /** Points de depart et d'arrivee d'un temps, avant repetition. */
  function ancres(forme, lieu, l) {
    const k = l.echelle, pose = (q) => ({ x: q.x, sol: q.y, y: AU_SOL.has(forme) ? q.y : q.y - CORPS * k }), fixe = (q) => { const a = pose(q); return { ...a, x2: a.x, y2: a.y, sol2: a.sol }; };
    const vers = (q, bout) => { const a = pose(l.lanceur), b = pose(q); return { x: a.x + DEPART * k * l.sens, y: a.y, sol: a.sol, x2: b.x + bout * k * Math.sign(b.x - a.x), y2: b.y, sol2: b.sol }; };
    if (lieu === 'cases') return l.cases.map(fixe);
    if (lieu === 'touches') return (l.touches || l.cases).map(fixe);
    if (lieu === 'ligne') return [vers(l.fin, BOUT)];
    if (lieu === 'vers') return [vers(l.cible, 0)];
    if (lieu === 'retour') return l.cases.map((q) => { const a = pose(q), b = pose(l.lanceur); return { ...a, x2: b.x, y2: b.y, sol2: b.sol }; });
    if (lieu === 'ciel') return l.cases.map((q) => ({ x: q.x - CIEL.x * k * l.sens, y: q.y - CIEL.y * k, sol: q.y, x2: q.x, y2: q.y - 14 * k, sol2: q.y }));
    return [fixe(l[lieu])];
  }

  /**
   * Calcule les effets d'une attaque, en pixels de la scene.
   * lieux : { lanceur, cible, fin, cases (points au sol), sens, couleur, echelle, planche }. planche : { image, anims } du lanceur, pour jouer aussi les effets dessines avec lui.
   * Renvoie { effets: [{ type, retard, duree, x, y, sol, x2, y2, sol2, r, h, ... }], sons: [{ nom, quand }], impact, secousse }.
   */
  function composer(cle, nature, lieux) {
    const m = partition(cle, nature, lieux.loin), l = { echelle: 1, ...lieux }, propres = l.planche ? ECLATS.temps(l.planche.anims, { force: cle === 'attaque' ? 0 : m.voile ? 2 : 1, impact: m.impact, loin: l.loin, touches: Boolean(l.touches && l.touches.length), maniere: ECLATS.variante(cle) }) : [];
    return { effets: derouler([...m.temps, ...propres], l), sons: m.sons.map((s) => { const [nom, quand] = s.split('@'); return { nom, quand: Number(quand) }; }), impact: m.impact, secousse: m.secousse, voile: m.voile };
  }

  /** Au plus max points, repartis sur toute la zone : au-dela, on n'y verrait plus rien. */
  const clairsemer = (l, max) => (max && l.length > max ? Array.from({ length: max }, (_, i) => l[Math.round(i * (l.length - 1) / (max - 1))]) : l);
  /** Transforme des temps en effets places et dates. */
  function derouler(temps, l) {
    const k = l.echelle; let graine = 1;
    return temps.flatMap(([type, lieu, debut, duree, o]) => {
      const n = o.n || 1, points = clairsemer(ancres(type, lieu, l), o.max), saut = (o.saut || 0) * k;
      return Array.from({ length: n }, (_, tour) => points.map((q, i) => {
        const de = (tour * points.length + i), dx = hasard(graine += 1) * 2 * saut, dy = hasard(graine += 1) * 1.4 * saut, haut = (o.haut || 0) * k;
        return { type, retard: debut + de * (o.ecart || 0), duree, x: q.x + (lieu === 'ciel' ? 0 : dx) + (o.dx || 0) * k, y: q.y + (AU_SOL.has(type) ? 0 : dy) - haut, sol: q.sol, x2: q.x2 + dx, y2: q.y2 + (AU_SOL.has(type) ? 0 : dy) - haut, sol2: q.sol2, r: o.r * k, h: (o.h || 0) * k, angle: (o.a || 0) * (tour % 2 ? -1 : 1), sens: l.sens, graine, couleur: o.c || l.couleur, couleur2: o.c2 || '#ffffff', ...(o.serie ? { serie: o.serie, image: l.planche.image, ...(o.miroir ? { sens: -l.sens } : {}), ...(o.pale ? { pale: true } : {}) } : {}), ...(o.embleme ? { embleme: o.embleme, mouv: o.mouv, rang: tour, nombre: n, echo: o.echo || 0 } : {}) };
      })).flat();
    });
  }

  /** Elan d'une grosse attaque, joue en boucle tant que le coup n'est pas parti. Renvoie { effets, voile }, ou null si l'attaque n'en a pas. */
  function elan(cle, lieux) {
    if (!PARTITIONS[cle] || !PARTITIONS[cle].voile) return null; const { effets, voile } = composer(cle, 'choc', lieux);
    return { voile, effets: effets.filter((f) => f.type === 'appel' || f.mouv === 'dresse').map((f) => ({ ...f, retard: 0, duree: BOUCLE, boucle: true })) };
  }

  return { PARTITIONS, SCENES, composer, elan };
})(typeof MISES !== 'undefined' ? MISES : require('./mises.js'), typeof ECLATS !== 'undefined' ? ECLATS : require('./eclats.js'), typeof SIGNATURES !== 'undefined' ? SIGNATURES : require('./signatures.js'));
if (typeof module !== 'undefined') module.exports = GESTES;
