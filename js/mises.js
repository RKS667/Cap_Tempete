// Mise en scene des attaques des renforts. Chacun a sa matiere (glace, encre, or, petales...) et ses couleurs ; la forme du coup vient de son patron.
// Meme langage que gestes.js : g(sons, impact, secousse, temps, voile), un temps = [forme, lieu, debut, duree, reglages].
var MISES = (function (GENS, D, EVOLUTIONS) {
  'use strict';

  const p = (c, c2) => ({ c, c2 });
  // coup : ce qui eclate sur la cible. jet : ce qui part du lanceur. amas : ce qui sort de chaque case. sol : ce qui reste. sons : leger, lourd.
  const m = (ton, fond, sol, coup, jet, amas, leger, lourd) => ({ ton, fond, sol, coup, jet, amas, leger, lourd });
  const POUSSIERE = p('#b59a74', '#e6d3ad'), ROCHE = p('#8a6a4c', '#d8b98c'), SUIE = p('#3c3438', '#6d5a55'), BLANC = p('#cfdbe2', '#ffffff'), TERRE = p('#4a3626', '#a98458'), CENDRE = p('#2b1b17', '#ff8a3c'), GEL = p('#cfeeff', '#ffffff'), ENCRE = p('#251b45', '#9f86ff'), BRUNI = p('#17151a', '#4a434f');
  const MATIERES = {
    choc: m(p('#ffb14a', '#fff3c9'), POUSSIERE, TERRE, 'etoile', 'comete', 'debris', 'coup', 'coupFort'),
    roche: m(ROCHE, POUSSIERE, TERRE, 'etoile', 'comete', 'pointes', 'roche', 'seisme'),
    fer: m(p('#9fb4c4', '#ffffff'), SUIE, BRUNI, 'etoile', 'trait', 'debris', 'metal', 'enclume'),
    lame: m(p('#a9c0d0', '#ffffff'), BLANC, BRUNI, 'taillade', 'croissant', 'taillade', 'lame', 'grande_lame'),
    feu: m(p('#ff6a24', '#ffe48a'), SUIE, CENDRE, 'boule', 'comete', 'colonne', 'feu', 'explosion'),
    poudre: m(p('#ffb14a', '#fff3c9'), BLANC, CENDRE, 'etoile', 'projectile', 'boule', 'tir', 'canon'),
    foudre: m(p('#7db8ff', '#ffffff'), p('#3f4a66', '#7d8cb0'), CENDRE, 'decharge', 'rayon', 'eclair', 'etincelle', 'orage'),
    vent: m(p('#8fe8c4', '#f2fffa'), BLANC, p('#1d3a30', '#8fe8c4'), 'anneaux', 'croissant', 'tornade', 'vent', 'bourrasque'),
    glace: m(p('#7ec8ff', '#f0fbff'), BLANC, GEL, 'pointes', 'vague', 'pointes', 'glace', 'banquise'),
    eau: m(p('#4fb7d6', '#f2fdff'), BLANC, p('#1f4f66', '#7fd2ea'), 'bulles', 'vague', 'colonne', 'plouf', 'deferlante'),
    poison: m(p('#8a4fc0', '#e4b8ff'), p('#4f3a6a', '#a98ac8'), p('#2e1a3a', '#b06af0'), 'fumee', 'vague', 'nuee', 'poison', 'poison'),
    gaz: m(p('#b9a5d8', '#f3ecff'), p('#8f86a8', '#dcd4f0'), BRUNI, 'fumee', 'nuee', 'fumee', 'gaz', 'explosion'),
    ombre: m(p('#5a3fb0', '#cbb8ff'), p('#1c1630', '#5a4a80'), ENCRE, 'vortex', 'nuee', 'pointes', 'ombre', 'abime'),
    or: m(p('#ffc23a', '#fff7cf'), POUSSIERE, p('#6a4a10', '#ffd75a'), 'etoile', 'comete', 'colonne', 'tintement', 'enclume'),
    lumiere: m(p('#ffe25a', '#ffffff'), p('#fff0b0', '#ffffff'), CENDRE, 'etoile', 'rayon', 'decharge', 'laser', 'eclat'),
    coeur: m(p('#ff6fae', '#ffe3f0'), p('#ffb3d4', '#fff0f7'), p('#7a2a4e', '#ff9cc8'), 'bulles', 'anneaux', 'bulles', 'charme', 'charme'),
    petale: m(p('#e8456f', '#ffd0dc'), p('#ff9ab4', '#ffeef3'), p('#5a1a30', '#ff8aa8'), 'taillade', 'nuee', 'spirale', 'petales', 'grande_lame'),
    voix: m(p('#c98bff', '#fff0ff'), BLANC, ENCRE, 'anneaux', 'anneaux', 'dome', 'cri', 'onde'),
    haki: m(p('#c02b45', '#ff9a8c'), p('#2a0d18', '#ff5a6e'), p('#2a0d18', '#ff5a6e'), 'decharge', 'balafre', 'decharge', 'haki', 'haki_royal'),
    bois: m(p('#6f9a3f', '#dff0a8'), POUSSIERE, TERRE, 'pointes', 'projectile', 'pointes', 'bois', 'roche'),
    savon: m(p('#9fe0f0', '#ffffff'), BLANC, GEL, 'bulles', 'bulles', 'bulles', 'bulles', 'plouf'),
    fil: m(p('#dfe6ee', '#ffffff'), p('#ff9ad0', '#ffe8f6'), BRUNI, 'taillade', 'rayon', 'balafre', 'fil', 'fil'),
    lave: m(p('#ff4416', '#ffd257'), SUIE, p('#3a1410', '#ffb52e'), 'boule', 'comete', 'pointes', 'feu', 'magma'),
    sang: m(p('#b01f3a', '#ff8a9a'), SUIE, p('#2a0d18', '#ff5a6e'), 'taillade', 'croissant', 'balafre', 'lame', 'grande_lame'),
  };
  const PAR_NATURE = { choc: 'choc', lame: 'lame', feu: 'feu', foudre: 'foudre', tir: 'poudre', souffle: 'vent' };
  // Sa matiere, quand la nature du coup ne suffit pas a la dire : une pour ses deux techniques, ou « premiere/seconde ». « - » laisse la nature decider.
  const QUI = Object.fromEntries((`usopp:bois/poudre robin:petale brook:glace/voix jinbe:eau vivi:fil/voix alvida:fer mohji:roche/voix cabaji:-/fer morgan:fer/choc gaimon:-/bois django:voix/- krieg:-/gaz hatchan:-/ombre arlong:eau bellmere:-/voix momoo:eau seigneur_cote:eau buggy:-/poudre
    hina:fer mr1:fer mr3:savon miss_valentine:vent/roche koza:-/voix laboon:voix/eau calmar:ombre/eau chat_mer:eau wapol:fer/poudre kureha:choc/coeur hiriluk:gaz/petale eneru:lumiere/foudre nola:poison foxy:coeur/choc iceburg:bois lulu:-/fer
    lucci:vent/haki kaku:choc/vent kalifa:savon blueno:fer moria:ombre perona:ombre/coeur hogback:poison/roche absalom:sang ryuma:glace/feu oars:roche kid:fer/lumiere killer:sang hawkins:bois apoo:voix drake:lame/roche bonney:coeur bege:poudre/roche
    bepo:choc/foudre magellan:poison hannyabal:feu/voix sadie:petale/roche inazuma:fer aokiji:glace kizaru:lumiere fujitora:ombre/lave zephyr:poudre/fer ain:coeur/lame doll:eau/fer saul:roche olvia:-/petale jozu:lumiere/glace vista:petale izo:poudre/feu thatch:lame/voix
    rakuyo:fer whitey_bay:glace/voix oars_jr:roche teach:ombre burgess:vent/roche shiryu:poison/ombre devon:lumiere/ombre lafitte:voix/vent van_augur:poudre/vent doc_q:poison hancock:coeur shakuyaku:petale/coeur crocus:petale/fer marguerite:vent/coeur dadan:bois/voix hody:eau shirahoshi:eau fisher_tiger:lave/lumiere caribou:ombre/lame
    caesar:gaz vergo:haki/vent monet:glace doflamingo:feu/fil trebol:lave/bois diamante:sang/fer pica:roche sugar:coeur/bois baby5:poudre/lame buffalo:vent senor_pink:coeur/eau machvise:roche/fer gladius:poudre/sang violet:eau/petale dellinger:coeur/eau corazon:ombre/petale
    tesoro:or baccarat:coeur/or chinjao:haki/glace blue_gilly:vent/choc bartolomeo:lumiere cavendish:vent/petale hajrudin:lumiere/roche wanda:foudre/lame carrot:foudre/lumiere smoothie:savon/eau cracker:sang/or brulee:savon/ombre pudding:fil/bois amande:petale/sang
    pekoms:roche/foudre tamago:or/lame judge:foudre/fer reiju:poison/coeur ichiji:lumiere/feu niji:foudre yonji:fer/bois koala:eau/choc hack:eau belo_betty:voix/feu morley:roche/or ginny:poudre/voix gaban:lame/vent bullet:haki/fer shiki:roche/or xebec:haki/ombre oden:haki/lame john:fer/or joyboy:haki/foudre beckman:poudre/fer
    lucky_roux:roche/poudre hongo:eau/bois gab_snake:voix/lame bonk_monster:voix/eau uta:voix/ombre king:lave/feu queen:lumiere/poison jack:roche/lave ulti:coeur/choc page_one:bois/roche black_maria:fil/lave whos_who:sang/vent yamato:foudre/glace kinemon:feu momonosuke:feu/sang stussy:poison/ombre
    vegapunk:foudre/lumiere saturn:haki/ombre ju_peter:ombre/roche warcury:haki/roche nusjuro:glace garling:haki/lumiere shamrock:feu/sang gunko:petale/fil killingham:ombre/lumiere sommers:bois/petale imu:ombre/haki dorry:lame/fer broggy:haki/voix ripley:roche/bois indigo:gaz/eau
    saga:lumiere/sang adio:vent/poudre kraken:eau/ombre olvia:poudre/ombre genzo:bois/lame dragonfeu:feu/vent`).trim().split(/\s+/).map((x) => { const [id, l] = x.split(':'), [a, b = a] = l.split('/'); return [id, [a, b]]; }));
  const matiereDe = (id, n, nature) => MATIERES[(QUI[id] || [])[n]] || MATIERES[PAR_NATURE[nature]];

  const g = (sons, impact, secousse, temps, voile = 0) => ({ sons, impact, secousse, temps, voile });
  const CREUX = new Set(['colonne', 'pointes', 'tornade', 'aura']); // ces formes ont une hauteur
  /** Un temps. taille : rayon ; les formes hautes montent a proportion. */
  const t = (forme, lieu, debut, duree, r, ton, plus = {}) => [forme, lieu, debut, duree, { r, ...(CREUX.has(forme) ? { h: Math.round(r * 2.4) } : {}), ...(forme === 'taillade' || forme === 'croissant' ? { a: 0.7 } : {}), ...ton, ...plus }];

  // --- un patron, une mise en scene. x : { M sa matiere, moi sa couleur, v variante 0..2 } -------------------
  const DEPUIS = 300; // un coup a cinq d'elan part apres cet elan
  const final = (M, moi, lieu, r) => [t('appel', 'lanceur', 0, DEPUIS - 20, 150, moi), t(M.coup, lieu, DEPUIS, 480, r, M.ton), t('onde', lieu, DEPUIS + 10, 660, r + 60, moi, { n: 2, ecart: 120 }), t('debris', lieu, DEPUIS + 10, 820, r + 30, M.fond), t('trace', lieu, DEPUIS + 20, 1900, Math.round(r * 0.6), M.sol)];
  const SUITE = ['onde', 'spirale', 'fumee']; // ce qui accompagne un coup leger, selon la personne
  const PATRONS = {
    frappe: ({ M, moi, v }) => g([M.leger + '@0'], 120, 8, [t(M.coup, 'cible', 80, 320, 68, M.ton), t(SUITE[v], 'cible', 100, 460, 62, moi)]),
    assomme: ({ M, moi, v }) => g(['elan@0', M.lourd + '@200'], 240, 16, [t('comete', 'vers', 0, 230, 34, moi), t(M.coup, 'cible', 210, 380, 104, M.ton), t(['faille', 'onde', 'spirale'][v], 'cible', 230, 640, 116, M.fond), t('debris', 'cible', 230, 620, 110, M.fond)]),
    gros: ({ M, moi, v }) => g(['elan@0', M.lourd + '@230'], 270, 18, [t(M.jet, 'vers', 0, 260, 46, moi), t(M.coup, 'cible', 240, 420, 118, M.ton), t(['onde', 'faille', 'vortex'][v], 'cible', 250, 660, 130, moi), t('debris', 'cible', 250, 680, 124, M.fond), t('trace', 'cible', 260, 1800, 84, M.sol)]),
    marteau: ({ M, moi }) => g(['elan@0', M.lourd + '@300', 'seisme@330'], 340, 30, [...final(M, moi, 'cible', 176), t('faille', 'cible', DEPUIS + 10, 900, 190, M.fond), t(M.amas, 'cible', DEPUIS, 700, 96, M.ton)], 0.65),
    tir: ({ M, moi, v }) => g([M.leger + '@0'], 215, 6, [t(['fumee', 'onde', 'etoile'][v], 'lanceur', 0, 420, 28, moi), t(M.jet === 'comete' ? 'comete' : 'projectile', 'vers', 0, 210, 11, M.ton), t(M.coup, 'cible', 205, 320, 56, M.ton)]),
    harpon: ({ M, moi, v }) => g(['elan@0', M.leger + '@190', 'elan@260'], 225, 10, [t('rayon', 'vers', 0, 240, 4, moi), t('projectile', 'vers', 0, 215, 15, M.ton), t(M.coup, 'cible', 210, 340, 74, M.ton), t(['onde', 'debris', 'fumee'][v], 'cible', 220, 480, 78, M.fond), t('rayon', 'retour', 240, 330, 4, moi), t('fumee', 'retour', 260, 420, 26, M.fond)]),
    sniper: ({ M, moi }) => g(['voile@0', 'tir@300'], 360, 20, [t('rayon', 'vers', 0, 290, 3, moi), t('fumee', 'lanceur', 300, 620, 36, M.fond), t('rayon', 'vers', 300, 240, 12, M.ton), ...final(M, moi, 'cible', 104)], 0.7),
    sommeil: ({ M, moi, v }) => g(['charme@0'], 260, 0, [t(M.jet, 'vers', 0, 300, 40, M.ton), t('spirale', 'cible', 160, 760, 84, moi), t(['bulles', 'anneaux', 'fumee'][v], 'cible', 220, 860, 56, M.ton, { h: 130 })]),
    ligne: ({ M, moi, v }) => g([M.leger + '@0', M.leger + '@140'], 330, 12, [t(M.jet, 'ligne', 0, 480, 70, M.ton), t(M.amas, 'cases', 110, 520, 54, [moi, M.ton, moi][v], { ecart: 80 }), t(['debris', 'fumee', 'balafre'][v], v === 2 ? 'ligne' : 'cases', 150, 620, 58, M.fond, { ecart: v === 2 ? 0 : 70 }), t('trace', 'cases', 180, 1800, 60, M.sol, { ecart: 70 })]),
    rayon: ({ M, moi, v }) => g(['charge@0', M.lourd + '@300'], 420, 24, [t('appel', 'lanceur', 0, DEPUIS - 20, 150, moi), t(M.jet, 'ligne', DEPUIS, 620, [84, 104, 120][v], M.ton), t('rayon', 'ligne', DEPUIS, 520, 18, moi), t(M.amas, 'cases', DEPUIS + 60, 560, 66, M.ton, { ecart: 55 }), t('debris', 'cases', DEPUIS + 80, 680, 82, M.fond, { ecart: 50 }), t('trace', 'cases', DEPUIS + 90, 1900, 66, M.sol, { ecart: 50 })], 0.6),
    balaye: ({ M, moi }) => g([M.leger + '@0', 'vent@120'], 340, 14, [t('vague', 'ligne', 0, 620, 104, M.ton, { n: 2, ecart: 130 }), t('tornade', 'cases', 100, 620, 46, moi, { ecart: 80 }), t('fumee', 'cases', 180, 700, 54, M.fond, { ecart: 70 })]),
    tour: ({ M, moi, v }) => g([M.leger + '@0', M.leger + '@130'], 240, 12, [t(['spirale', 'onde', 'tornade'][v], 'lanceur', 0, 600, 140, moi), t(M.coup, 'cases', 90, 380, 62, M.ton, { ecart: 34 }), t('fumee', 'cases', 160, 560, 38, M.fond, { ecart: 30 })]),
    seisme: ({ M, moi }) => g(['elan@0', 'seisme@300', M.lourd + '@360'], 400, 32, [...final(M, moi, 'lanceur', 210), t('faille', 'lanceur', DEPUIS, 1000, 250, M.fond), t(M.amas, 'cases', DEPUIS + 60, 700, 60, M.ton, { ecart: 30 })], 0.65),
    aura: ({ M, moi, v }) => g(['onde@0', M.lourd + '@180'], 380, 20, [t('onde', 'lanceur', 0, 760, 320, moi, { n: 3, ecart: 140 }), t(M.coup, 'lanceur', 60, 760, 180, M.ton), t(['faille', 'dome', 'vortex'][v], 'lanceur', 120, 800, 170, M.fond), t('trace', 'lanceur', 200, 1800, 150, M.sol)], 0.45),
    // le pacte : l'ombre s'ouvre sous le lanceur, gagne tout le cercle, puis monte sur chacun, ami ou ennemi
    pacte: ({ M, moi }) => g(['charge@0', 'onde@200', M.lourd + '@320'], 430, 16, [t('appel', 'lanceur', 0, DEPUIS - 20, 190, moi), t('vortex', 'lanceur', 60, 940, 210, M.ton), t('onde', 'lanceur', 200, 900, 430, moi, { n: 3, ecart: 150 }), t('dome', 'lanceur', 220, 820, 290, M.fond), t('trace', 'lanceur', 240, 1900, 240, M.sol), t('aura', 'touches', 380, 900, 46, moi, { h: 140, ecart: 50 }), t('spirale', 'touches', 420, 760, 58, M.ton, { h: 120, ecart: 50 })], 0.55),
    aspire: ({ M, moi }) => g(['charge@0', M.leger + '@170', M.leger + '@300', M.lourd + '@430'], 440, 28, [t('appel', 'lanceur', 0, 400, 180, moi), t('spirale', 'lanceur', 0, 780, 250, moi), t('vortex', 'lanceur', 40, 640, 150, M.ton), t('comete', 'retour', 60, 340, 26, M.ton, { ecart: 14, saut: 24 }), t(M.coup, 'lanceur', 430, 460, 190, M.ton), t('onde', 'lanceur', 440, 660, 260, moi, { n: 2, ecart: 120 }), t('debris', 'lanceur', 440, 820, 230, M.fond), t('trace', 'lanceur', 450, 1900, 130, M.sol)], 0.65),
    zone: ({ M, moi, v }) => g([M.leger + '@0', M.leger + '@180'], 340, 13, [t(['comete', 'projectile', 'comete'][v], 'ciel', 0, 280, [24, 14, 34][v], moi, { ecart: 45 }), t(M.amas, 'cases', 250, 560, 60, M.ton, { ecart: 45 }), t(M.coup, 'cible', 270, 420, 96, [moi, M.ton, M.fond][v]), t('fumee', 'cases', 300, 680, 50, M.fond, { ecart: 40 })]),
    deluge: ({ M, moi }) => g(['charge@0', M.leger + '@280', M.lourd + '@420'], 480, 28, [t('appel', 'lanceur', 0, DEPUIS - 20, 160, moi), t('comete', 'ciel', 120, 330, 40, M.ton, { n: 2, ecart: 55, saut: 30 }), t(M.amas, 'cases', 400, 620, 76, M.ton, { ecart: 50 }), t(M.coup, 'cible', 420, 480, 170, moi), t('onde', 'cible', 430, 660, 240, moi, { n: 2, ecart: 120 }), t('debris', 'cases', 430, 720, 92, M.fond, { ecart: 40 }), t('trace', 'cases', 440, 1900, 72, M.sol, { ecart: 40 })], 0.7),
    charge: ({ M, moi, v }) => g(['elan@0', M.leger + '@120'], 160, 11, [t(['fumee', 'onde', 'tornade'][v], 'lanceur', 0, 460, 52, M.fond), t(M.coup, 'cible', 110, 360, 82, M.ton), t('onde', 'cible', 130, 460, 96, moi)]),
    ruee: ({ M, moi }) => g(['elan@0', 'elan@160', M.lourd + '@320'], 350, 28, [t('trait', 'ligne', 200, 320, 40, moi, { n: 3, ecart: 60, saut: 26 }), t(M.jet, 'ligne', 240, 420, 92, M.ton), ...final(M, moi, 'cible', 150)], 0.6),
    bond: ({ M, moi, v }) => g(['elan@0', M.leger + '@130'], 160, 8, [t('onde', 'lanceur', 0, 380, 80, moi), t(['trait', 'comete', 'anneaux'][v], 'vers', 0, 200, 26, moi), t(M.coup, 'cible', 120, 340, 72, M.ton)]),
    permute: ({ M, moi, v }) => g(['voile@0', 'cristal@80'], 220, 5, [t(['spirale', 'vortex', 'fumee'][v], 'lanceur', 0, 620, 88, M.ton), t(['vortex', 'spirale', 'fumee'][v], 'cible', 70, 620, 88, M.ton), t('aura', 'cible', 120, 560, 42, moi)]),
    cri: ({ M, moi, v }) => g(['cri@0'], 240, 0, [t(['onde', 'dome', 'spirale'][v], 'lanceur', 0, 760, 190, M.ton), t('aura', 'touches', 120, 780, 42, moi, { h: 130 }), t(['etoile', 'bulles', 'anneaux'][v], 'touches', 160, 620, 38, M.ton, { h: 110, ecart: 50 })]),
    soin: ({ M, moi, v }) => g(['soin@0'], 270, 0, [t('colonne', 'cible', 0, 880, 54, moi, { h: 190 }), t(['bulles', 'spirale', 'anneaux'][v], 'cible', 60, 1000, 74, M.ton, { h: 170 }), t('aura', 'cible', 120, 820, 44, M.fond, { h: 120 })]),
  };
  // les soins de zone : une onde part du centre, puis une colonne de lumiere sur chaque allie touche
  const foule = (M, moi, v, de, r, fort) => [t('onde', de, 0, 900, r, moi, { n: fort ? 4 : 3, ecart: 150 }), t('dome', de, 40, 900, Math.round(r * 0.6), M.ton), t('colonne', 'touches', 160, 900, fort ? 60 : 50, moi, { h: fort ? 230 : 180, ecart: 60 }), t(['bulles', 'spirale', 'anneaux'][v], 'touches', 220, 1000, 66, M.ton, { h: 170, ecart: 60 }), t('aura', 'touches', 260, 820, 42, M.fond, { h: 120, ecart: 60 })];
  PATRONS.ronde = ({ M, moi, v }) => g(['soin@0', 'charme@160'], 320, 0, foule(M, moi, v, 'cible', 190, false));
  PATRONS.vague = ({ M, moi, v }) => g(['onde@0', 'soin@140'], 320, 0, foule(M, moi, v, 'lanceur', 250, false));
  PATRONS.tisane = PATRONS.vague;
  PATRONS.miracle = ({ M, moi, v }) => g(['charge@0', 'soin@200', 'cristal@380'], 420, 0, [t('appel', 'lanceur', 0, DEPUIS - 20, 150, moi), ...foule(M, moi, v, 'cible', 230, true), t('etoile', 'touches', 320, 480, 70, M.ton, { ecart: 60 })], 0.35);
  PATRONS.grandevague = ({ M, moi, v }) => g(['charge@0', 'soin@200', 'cristal@380'], 420, 0, [t('appel', 'lanceur', 0, DEPUIS - 20, 170, moi), ...foule(M, moi, v, 'lanceur', 330, true), t('etoile', 'touches', 320, 480, 70, M.ton, { ecart: 60 })], 0.35);
  PATRONS.grandsoin = ({ M, moi, v }) => { const s = PATRONS.soin({ M, moi, v }); return g(['soin@0', 'cristal@200'], 320, 0, [...s.temps, t('dome', 'cible', 160, 900, 110, M.ton), t('etoile', 'cible', 200, 460, 90, moi)]); };

  /** La couleur de quelqu'un, et sa version claire. */
  const clair = (h) => '#' + [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16); return Math.round(x + (255 - x) * 0.72).toString(16).padStart(2, '0'); }).join('');
  /** Toutes les mises en scene : { luffy_1: partition, ... }, comme dans gestes.js. */
  const PARTITIONS = Object.fromEntries(GENS.IDS.flatMap((id, rang) => GENS.FICHES[id].t.map(([, nature, code], n) => {
    const moi = p(GENS.FICHES[id].k, clair(GENS.FICHES[id].k)); return [`${id}_${n + 1}`, PATRONS[code.split(':')[0]]({ M: matiereDe(id, n, nature), moi, v: (rang + n) % 3 })];
  })));

  /** Une couleur un peu tournee et eclaircie a chaque evolution : l'attaque gagnee garde un ton a elle, et reste dans les couleurs de son lanceur. */
  function tourner(h, n) {
    const [r, v, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), haut = Math.max(r, v, b), bas = Math.min(r, v, b), l0 = (haut + bas) / 2, e = haut - bas, s = e ? e / (1 - Math.abs(2 * l0 - 1)) : 0, l = Math.min(0.86, l0 + Math.floor(n / 5) * 0.05);
    const t = ((e ? (haut === r ? (v - b) / e : haut === v ? 2 + (b - r) / e : 4 + (r - v) / e) : 0) * 60 + ((n % 5) - 2) * PAS_TON + 360) % 360, a = Math.max(s, 0.5) * Math.min(l, 1 - l), canal = (k) => { const q = (k + t / 30) % 12; return Math.round((l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1))) * 255).toString(16).padStart(2, '0'); };
    return `#${canal(0)}${canal(8)}${canal(4)}`;
  }
  const PAS_TON = 9, ECLATS_EVOLUES = ['anneaux', 'spirale', 'onde', 'appel']; // l'eclat qui ouvre l'attaque, selon le rang de l'evolution
  /** Les attaques gagnees en evoluant : meme langage, la matiere est ecrite dans leur chaine. */
  const EVOLUEES = Object.fromEntries(Object.entries(EVOLUTIONS.PAR_PERSO).flatMap(([id, l]) => l.filter((f) => f.geste).map(({ attaque, rang, geste: { nature, patron, matiere } }) => {
    const c = tourner(D.PERSOS[id].couleur, rang); const s = PATRONS[patron.split(':')[0]]({ M: MATIERES[matiere || PAR_NATURE[nature]], moi: p(c, clair(c)), v: rang % 3 }); return [attaque, { ...s, temps: [...s.temps, t(ECLATS_EVOLUES[rang % ECLATS_EVOLUES.length], 'lanceur', 0, 520, 96, p(c, clair(c)))] }];
  })));

  return { PARTITIONS: { ...PARTITIONS, ...EVOLUEES }, MATIERES, QUI };
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'), typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = MISES;
