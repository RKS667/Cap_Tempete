// Ce qui pousse sur chaque ile : un jeu de grands et de moyens decors par paysage. Sert aux deux rendus (le classique en a des photos).
// grand : un T du plan ; moyen : un m ; foret : part des collines couvertes, 0 pour des collines nues. Modeles originaux.
var SEMIS = (function (T, X, K) {
  'use strict';

  const { bloc, groupe, couleur, lueur, panneau, bois, boisSombre } = K;
  const cone = (cle, r1, r2, h, cotes, m) => { const q = new T.Mesh(K.geo(`semis${cle}`, () => { const c = new T.CylinderGeometry(r1, r2, h, cotes); c.translate(0, h / 2, 0); return c; }), m); q.castShadow = q.receiveShadow = true; return q; };
  const pencher = (q, a) => { q.rotation.z = a; return q; }, place = (q, x, y, z) => { q.position.set(x, y, z); return q; };

  // --- feuillages -----------------------------------------------------------------------
  const SOMBRES = ['#17302a', '#21473a', '#316149', '#4c8055', '#7ba564'], DOREES = ['#5a3c22', '#8a5b28', '#b9802f', '#dcaa45', '#f3d27a'], ROUSSES = ['#4a2220', '#7a3428', '#a94e30', '#d07a42', '#eda968'], ARGENT = ['#3c5560', '#54747c', '#76969a', '#9fbab6', '#cfdfd4'], MAUVES = ['#3a2a52', '#573f74', '#7a5d99', '#a184ba', '#cdb4d8'];
  const arbreDe = (r) => (g) => K.arbre(g % 5, r), buissonDe = (r) => (g) => K.buisson(g % 4, r);
  const cypres = (g) => VEGETAL3D.cypres(g % 3, SOMBRES), penche = (g) => VEGETAL3D.penche(g % 3, ['#2c4423', '#3d5a2c', '#5a7a35', '#83a045', '#b4c662']), vigne = (g) => VEGETAL3D.vigne(g % 3, ['#1f3f29', '#2b5232', '#3f7339', '#62994a', '#97c164']);
  /** Champignon de souffre, au bord des marmites. */
  const champignon = (r) => (g) => { const h = 0.7 + g % 3 * 0.35, pied = cone('pied', 0.1, 0.16, 1, 7, couleur('#d8c2a0')), chapeau = cone('chapeau', 0.12, 0.62, 0.36, 9, couleur(r[g % r.length])); pied.scale.y = h; return pencher(groupe(pied, place(chapeau, 0, h - 0.06, 0), place(cone('chapeau2', 0.02, 0.14, 0.1, 7, couleur('#f3e3b8')), 0, h + 0.28, 0)), (g % 3 - 1) * 0.08); };
  /** Roseaux raides. */
  const roseaux = (g) => panneau('roseaux' + g % 3, 52, 70, (c) => { const d = X.des(g % 3 + 71); for (let i = 0; i < 26; i++) { const x = 5 + d() * 42, h = 28 + d() * 38, p = (d() - 0.5) * 9; c.fillStyle = ['#38583a', '#5a7c42', '#8ba453', '#c2c274'][i % 4]; for (let y = 0; y < h; y++) c.fillRect(Math.round(x + p * (y / h) ** 2), 69 - y, 2, 1); if (i % 3 === 0) { c.fillStyle = '#6d4327'; c.fillRect(Math.round(x + p) - 1, 70 - h - 8, 4, 10); } } });

  // --- pierres ---------------------------------------------------------------------------
  const rocs = (r, grand, petit) => ({ grand: [(g) => K.rocher(r, g, grand), (g) => K.rocher(r, g + 2, grand * 0.82)], moyen: [(g) => K.rocher(r, g, petit), (g) => K.rocher(r, g + 1, petit * 0.8)] });
  /** Dent de craie : une lame de pierre plantee, blanche dessus, rayee de silex. */
  const dent = (g) => { const h = 1.9 + g % 3 * 0.5, m = K.matiere('craie', () => X.MOTIFS.roche(['#a9b3b4', '#cdd3cf', '#e8eae2', '#fbfbf4'], 63), { flatShading: true }), q = cone('dent', 0.12, 0.62, 1, 5, m); q.scale.set(1, h, 0.7); q.rotation.y = g; return pencher(groupe(q, place(bloc(0.9, 0.05, 0.62, couleur('#6d7680')), 0, h * 0.34, 0)), (g % 3 - 1) * 0.12); };
  /** Quille dressee comme une pierre levee, avec ses membrures. */
  const quille = (g) => { const h = 2 + g % 3 * 0.6, q = groupe(bloc(0.2, h, 0.34, boisSombre())); for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => { const m = bloc(0.62, 0.09, 0.1, bois(), s * 0.34, h * (0.28 + i * 0.17), 0); m.rotation.z = s * 0.5; q.add(m); }); q.add(bloc(0.44, 0.24, 0.05, couleur('#c9b083'), 0, h * 0.12, 0.2)); return pencher(q, (g % 3 - 1) * 0.07); };
  /** Tas de sel, haut et lisse. */
  const sel = (g) => { const h = 1.1 + g % 3 * 0.4, q = cone('sel', 0.06, 0.78, 1, 12, K.matiere('sel', () => X.MOTIFS.neige(['#b9cbd8', '#d8e4ea', '#edf4f6', '#ffffff', '#ffffff'], 17))); q.scale.y = h; return groupe(q); };
  /** Cheminee d'usine noyee, avec son cercle de fer. */
  const cheminee = (g) => { const h = 2 + g % 3 * 0.7, q = cone('cheminee', 0.3, 0.42, 1, 9, K.matiere('briquenoire', () => X.flanc(['#2c1f22', '#4a2f2e', '#6d4339', '#935d49'], 41, null, true))); q.scale.y = h; return pencher(groupe(q, place(cone('cercle', 0.4, 0.4, 0.12, 9, couleur('#22252c')), 0, h * 0.72, 0), place(cone('gueule', 0.36, 0.33, 0.16, 9, couleur('#22252c')), 0, h - 0.06, 0)), (g % 3 - 1) * 0.09); };
  /** Voile roulee sur un mat court : les dormeurs de la passe. */
  const matRoule = (g) => { const h = 2.7, toile = cone('rouleau', 0.13, 0.13, 1.7, 8, couleur(['#d9d2bd', '#c3b9a3', '#b7a7b8'][g % 3])); toile.rotation.z = Math.PI / 2; toile.position.set(0.85, h - 0.6, 0.05); return pencher(groupe(bloc(0.14, h, 0.14, boisSombre()), bloc(1.9, 0.08, 0.08, bois(), 0, h - 0.72), toile), (g % 3 - 1) * 0.06); };
  /** Grand cristal de sel ou de glace. */
  const aiguille = (g) => { const q = K.cristal(g); q.scale.setScalar(1.5 + g % 3 * 0.25); return q; };
  /** Colonne cassee et arche : ce qui reste d'une ville. */
  const ruine = (r) => ({ grand: [(g) => K.colonne(r, g, 1.5 + g % 3 * 0.5), () => K.arche(r), (g) => K.colonne(r, g, 2.3)], moyen: [(g) => K.colonne(r, g + 1, 0.7), (g) => K.rocher(r, g, 0.85)] });
  /** Poteau charge de lanternes eteintes ou allumees. */
  const poteau = (g) => { const f = couleur('#2a2430'), q = groupe(bloc(0.12, 2.3, 0.12, f), bloc(1.1, 0.07, 0.07, f, 0, 2.1)); [-0.45, 0, 0.45].forEach((x, i) => q.add(bloc(0.19, 0.24, 0.19, lueur(['#ffc46b', '#ff9a6a', '#ffe2a0'][(g + i) % 3], 2.4), x, 1.76))); return q; };
  const etalages = [(g) => K.pileCaisses(g), () => K.tonneau(), (g) => K.pileCaisses(g + 1)];

  const PIERRE = ['#75665a', '#93806a', '#b09c7d', '#cdbb98'], GRISE = ['#4a4f58', '#666d76', '#8a9197', '#b3b8b8'], NUIT = ['#262c44', '#363e5a', '#4c5676', '#69749a'], ROUGE = ['#4a2620', '#6f382a', '#94503a', '#bb7350'], NOIRE = ['#1e171b', '#33272c', '#4b3b40', '#66555a'], SABLE = ['#7a3c28', '#9a5234', '#b86b42', '#cf8654'], VERDIE = ['#3f4f45', '#58695a', '#788a70', '#a0ae8a'];
  return {
    futaie: { foret: 0.32, grand: [arbreDe(SOMBRES), cypres, arbreDe(['#1d3a2b', '#2a5534', '#3f7440', '#649a4a', '#94bf5c'])], moyen: [buissonDe(SOMBRES), roseaux] },
    prehistoire: { foret: 0.3, grand: [(g) => REPERES_BOURGS13.fougere_geante({ teinte: g % 3 }), arbreDe(['#1c3d2a', '#2c5c34', '#447c3e', '#6ea34a', '#a4cc62']), (g) => K.palmier(g % 4 + 1), (g) => REPERES_BOURGS13.fougere_geante({ teinte: (g + 1) % 3 })], moyen: [buissonDe(['#1f4a3a', '#2f6e4a', '#4f9a58', '#8cc268', '#d3e07a']), roseaux, (g) => { const q = REPERES_BOURGS13.fougere_geante({ teinte: g % 3 }); q.scale.setScalar(0.5); return groupe(q); }] },
    palmeraie: { foret: 0.22, grand: [(g) => K.palmier(g % 4), (g) => K.palmier(g % 4 + 1)], moyen: [(g) => K.buisson(g % 4), (g) => K.rocher(['#6b5a50', '#8a7565', '#a8937d', '#c4b197'], g, 0.85), () => K.tonneau()] },
    ruelles: { foret: 0, grand: [poteau, (g) => K.pileCaisses(g)], moyen: etalages },
    salins: { foret: 0.1, grand: [sel, aiguille], moyen: [(g) => { const q = sel(g); q.scale.setScalar(0.55); return q; }, K.cristal] },
    signaux: { foret: 0, ...rocs(GRISE, 1.9, 0.95) },
    automne: { foret: 0.26, grand: [arbreDe(ROUSSES), arbreDe(DOREES), (g) => K.colonne(PIERRE, g, 1.9)], moyen: [buissonDe(ROUSSES), (g) => K.colonne(PIERRE, g + 1, 0.7)] },
    dunes: { foret: 0, grand: [(g) => K.cactus(g % 4), (g) => K.rocher(SABLE, g, 2)], moyen: [(g) => K.cactus(g % 4), (g) => K.rocher(SABLE, g, 0.95)] },
    lagune: { foret: 0.06, grand: [(g) => K.palmier(g % 4), cypres, (g) => K.pileCaisses(g)], moyen: [etalages[0], () => K.tonneau(), buissonDe(['#1f4a3a', '#2f6e4a', '#4f9a58', '#8cc268', '#d3e07a'])] },
    celeste: { foret: 0, grand: [(g) => REPERES_BOURGS17.volute({ teinte: g % 3 }), (g) => K.palmier(g % 4), (g) => REPERES_BOURGS17.nuage({ teinte: g % 3, taille: 1.5 })], moyen: [(g) => REPERES_BOURGS17.nuage({ teinte: g % 3, taille: 0.8 }), buissonDe(['#5c9c64', '#7cbc78', '#a0d490', '#c8ecb0', '#eafcd4'])] },
    shandora: { foret: 0.24, grand: [arbreDe(['#1d3a2b', '#2a5534', '#3f7440', '#649a4a', '#94bf5c']), (g) => K.colonne(['#7c7a68', '#9c9a84', '#bcb89e', '#dcd6bc'], g, 1.9), arbreDe(SOMBRES)], moyen: [buissonDe(['#2a5534', '#3f7440', '#649a4a', '#94bf5c', '#c0dc80']), (g) => K.colonne(['#7c7a68', '#9c9a84', '#bcb89e', '#dcd6bc'], g + 1, 0.7)] },
    veille: { foret: 0.14, grand: [cypres, (g) => K.colonne(VERDIE, g, 1.7)], moyen: [(g) => K.rocher(VERDIE, g, 0.9), roseaux] },
    epaves: { foret: 0, grand: [(g) => K.epave(g % 5), quille], moyen: [(g) => K.pileCaisses(g), (g) => K.rocher(NUIT, g, 0.85)] },
    scories: { foret: 0, ...rocs(ROUGE, 2.1, 1) },
    soufre: { foret: 0.08, grand: [champignon(['#d9962f', '#c65a34', '#e0b84a']), (g) => K.rocher(['#4a3d28', '#6e5a32', '#9a803e', '#ccb45a'], g, 1.9)], moyen: [(g) => { const q = champignon(['#e0b84a', '#d9962f'])(g); q.scale.setScalar(0.6); return groupe(q); }, (g) => K.rocher(['#4a3d28', '#6e5a32', '#9a803e', '#ccb45a'], g, 0.9)] },
    rempart: { foret: 0, grand: [cypres, () => K.canon(true)], moyen: [(g) => K.pileCaisses(g), () => K.baril()] },
    cramoisi: { foret: 0.3, grand: [(g) => REPERES_BOURGS23.arbre_lame({ teinte: g % 3 }), (g) => REPERES_BOURGS23.arbre_lame({ teinte: (g + 1) % 3 })], moyen: [(g) => REPERES_BOURGS23.herbe_aiguille({ teinte: g % 3 }), (g) => K.rocher(['#4c2c30', '#6c4040', '#8c5c54', '#b08474'], g, 0.8)] },
    geole: { foret: 0, grand: [(g) => REPERES_BOURGS23.pilier_geole({ teinte: g % 3 })], moyen: [(g) => REPERES_BOURGS23.pique_geole({ teinte: g }), (g) => K.rocher(['#34343e', '#4a4a56', '#666672', '#8c8c98'], g, 0.8)] },
    geole_glacee: { foret: 0.16, grand: [(g) => REPERES_BOURGS23.pic_glace({ teinte: g % 3 }), (g) => REPERES_BOURGS23.pilier_gele({ teinte: g % 3 }), (g) => K.sapin(g % 4)], moyen: [(g) => K.rocher(['#4d6278', '#6b8297', '#93aaba', '#dfeaf0'], g, 0.8), K.cristal] },
    guerre: { foret: 0, grand: [(g) => K.epave(g % 5), (g) => REPERES_BOURGS24.poing_lave({ teinte: g })], moyen: [(g) => REPERES_BOURGS24.epee_plantee({ teinte: g }), K.cristal, (g) => K.rocher(['#5c6c7c', '#7c8c9c', '#a4b4c0', '#dce8f0'], g, 0.8), (g) => REPERES_BOURGS24.epee_plantee({ teinte: g + 1 })] },
    wano: { foret: 0.24, grand: [(g) => REPERES_BOURGS30.cerisier_wano({ teinte: g % 3 }), (g) => REPERES_BOURGS30.pin_wano({ teinte: g }), (g) => REPERES_BOURGS30.bambou_wano({ teinte: g }), (g) => REPERES_BOURGS30.bambou_wano({ teinte: g + 1 })], moyen: [(g) => REPERES_BOURGS30.bambou_wano({ teinte: g }), buissonDe(['#3c6c4c', '#548c58', '#7cac68', '#acc884'])] },
    banquet: { foret: 0, grand: [(g) => K.rocher(GRISE, g, 1.1), (g) => REPERES_BOURGS31.poteau_lampe({ teinte: g })], moyen: [(g) => K.rocher(GRISE, g, 0.7)] },
    givre_elb: { foret: 0.24, grand: [(g) => REPERES_BOURGS33.sapin_elb({ teinte: g % 3 }), (g) => REPERES_BOURGS33.sapin_elb({ teinte: (g + 1) % 3 }), (g) => K.rocher(['#5c6478', '#7c879c', '#a4b0c0', '#f4fafc'], g, 1.1)], moyen: [(g) => K.rocher(['#68728a', '#8a95ab', '#b4bfcc', '#ffffff'], g, 0.8), buissonDe(['#8ca4c4', '#b4c8dc', '#d8e4f0', '#ffffff'])] },
    jouets: { foret: 0.16, grand: [(g) => REPERES_BOURGS33.pile_elb({ teinte: g % 4 }), (g) => REPERES_BOURGS33.soldat_elb({ teinte: g % 2 })], moyen: [(g) => REPERES_BOURGS33.cube_elb({ teinte: g % 3 }), (g) => REPERES_BOURGS33.soldat_elb({ teinte: (g + 1) % 2 })] },
    geante: { foret: 0.2, grand: [(g) => REPERES_BOURGS33.pousse_elb({ teinte: g % 4 }), (g) => REPERES_BOURGS33.pousse_elb({ teinte: (g + 1) % 4 }), (g) => REPERES_BOURGS33.pousse_elb({ teinte: (g + 2) % 4 })], moyen: [(g) => REPERES_BOURGS33.pousse_elb({ teinte: g % 4 }), buissonDe(['#3c8448', '#5ca858', '#8ccc6c', '#d4f0a0'])] },
    egg: { foret: 0.2, grand: [(g) => REPERES_BOURGS32.arbre_egg({ teinte: 0 }), (g) => REPERES_BOURGS32.arbre_egg({ teinte: 1 }), (g) => K.palmier(g % 4)], moyen: [(g) => REPERES_BOURGS32.arbre_egg({ teinte: g % 2 }), buissonDe(['#3c7c4c', '#549c5c', '#7cbc70', '#c4e89c']), (g) => K.rocher(['#8c9cac', '#acbcc8', '#ccd8e0', '#ffffff'], g, 0.7)] },
    ferraille: { foret: 0.24, grand: [(g) => REPERES_BOURGS32.rebut_egg({ teinte: g }), (g) => REPERES_BOURGS32.engrenage_egg({ teinte: g }), (g) => REPERES_BOURGS32.rebut_egg({ teinte: g + 1 })], moyen: [(g) => REPERES_BOURGS32.rebut_egg({ teinte: g }), buissonDe(['#4c5c3c', '#687c4c', '#8c9c64', '#c4cc90'])] },
    nuages: { foret: 0.16, grand: [(g) => REPERES_BOURGS32.nuage_egg({ teinte: g }), (g) => REPERES_BOURGS32.arbre_egg({ teinte: 1 })], moyen: [(g) => REPERES_BOURGS32.nuage_egg({ teinte: g }), (g) => REPERES_BOURGS32.lampe_egg({ teinte: g })] },
    oni: { foret: 0.2, grand: [(g) => K.rocher(GRISE, g, 1.2), (g) => REPERES_BOURGS30.pin_wano({ teinte: g }), (g) => REPERES_BOURGS31.poteau_lampe({ teinte: g })], moyen: [(g) => K.rocher(GRISE, g, 0.8), buissonDe(['#3c4c44', '#546c58', '#7c9070', '#acb890'])] },
    udon: { foret: 0.2, grand: [(g) => REPERES_BOURGS30.pin_wano({ teinte: g }), (g) => K.rocher(GRISE, g, 1.1)], moyen: [(g) => K.rocher(GRISE, g, 0.8), buissonDe(['#5c5c40', '#7c7850', '#a09868', '#c8bc88'])] },
    cake: { foret: 0.2, grand: [(g) => REPERES_BOURGS29.barbapapa({ teinte: g }), (g) => REPERES_BOURGS29.sucette({ teinte: g }), (g) => REPERES_BOURGS29.barbapapa({ teinte: g + 1 })], moyen: [(g) => REPERES_BOURGS29.sucre_orge({ teinte: g }), (g) => REPERES_BOURGS29.douceur({ teinte: g % 3 })] },
    homie: { foret: 0.24, grand: [arbreDe(['#7c3c74', '#a4588c', '#cc84a8', '#ecb4c8', '#fce0e4']), arbreDe(['#5c3c84', '#7c5ca4', '#a488c4', '#ccb8e0', '#ecdcf8']), (g) => REPERES_BOURGS29.barbapapa({ teinte: g })], moyen: [buissonDe(['#a4588c', '#cc84a8', '#ecb4c8', '#fce0e4']), (g) => REPERES_BOURGS29.douceur({ teinte: g % 3 }), buissonDe(['#7c5ca4', '#a488c4', '#ccb8e0', '#ecdcf8'])] },
    zou: { foret: 0.26, grand: [arbreDe(['#1c5430', '#2c7838', '#4c9c40', '#80c454', '#c0e47c']), penche, arbreDe(['#24603c', '#388448', '#5ca850', '#90cc60', '#cce888'])], moyen: [buissonDe(['#2c7838', '#4c9c40', '#80c454', '#c0e47c']), (g) => K.rocher(['#5c5864', '#767284', '#92909c', '#b8b4c0'], g, 0.8), buissonDe(['#388448', '#5ca850', '#90cc60', '#e0f0a0'])] },
    tournesol: { foret: 0.2, grand: [(g) => REPERES_BOURGS27.oranger({ teinte: g }), cypres, (g) => REPERES_BOURGS27.oranger({ teinte: g + 1 })], moyen: [(g) => REPERES_BOURGS27.tournesol({ teinte: g }), (g) => REPERES_BOURGS27.tournesol({ teinte: g + 1 }), buissonDe(['#3c6c2c', '#5c8c38', '#8cb44c', '#c4dc7c']), (g) => REPERES_BOURGS27.pot_dress({ teinte: g })] },
    corail: { foret: 0.16, grand: [(g) => REPERES_BOURGS25.corail({ teinte: g, taille: 1.1 }), (g) => REPERES_BOURGS25.algue({ teinte: g % 3 }), (g) => REPERES_BOURGS25.corail({ teinte: g + 2, taille: 1.35 })], moyen: [(g) => REPERES_BOURGS25.anemone({ teinte: g % 4 }), (g) => REPERES_BOURGS25.algue({ teinte: (g + 1) % 3 }), (g) => REPERES_BOURGS25.coquillage({ teinte: g }), (g) => REPERES_BOURGS25.corail({ teinte: g + 1, taille: 0.6 })] },
    kuja: { foret: 0.26, grand: [arbreDe(['#1c4c30', '#2c6c38', '#48903c', '#78b850', '#b4dc78']), (g) => REPERES_BOURGS22.champignon_geant({ teinte: g % 3 }), penche, arbreDe(['#245434', '#347840', '#589c48', '#8cc45c', '#c4e484'])], moyen: [buissonDe(['#2c6c38', '#48903c', '#78b850', '#b4dc78']), roseaux, buissonDe(['#347840', '#589c48', '#8cc45c', '#c4e484'])] },
    mangrove: { foret: 0.22, grand: [(g) => REPERES_BOURGS21.petite_mangrove({ teinte: g % 3 }), (g) => REPERES_BOURGS21.petite_mangrove({ teinte: (g + 1) % 3 })], moyen: [buissonDe(['#34784c', '#54a068', '#84c47c', '#bce49c']), (g) => REPERES_BOURGS21.bulle_sol({ teinte: g % 3 }), buissonDe(['#287058', '#409470', '#6cb888', '#a8dcac'])] },
    macabre: { foret: 0.26, grand: [(g) => REPERES_BOURGS20.arbre_mort({ teinte: g % 3 }), arbreDe(MAUVES), (g) => REPERES_BOURGS20.arbre_mort({ teinte: (g + 1) % 3 })], moyen: [buissonDe(MAUVES), (g) => K.rocher(['#3a3848', '#54526a', '#74728c', '#9c9ab0'], g, 0.9), roseaux] },
    brumeux: { foret: 0.3, grand: [arbreDe(MAUVES), arbreDe(ARGENT)], moyen: [buissonDe(MAUVES), roseaux] },
    verriere: { foret: 0.16, grand: [(g) => K.palmier(g % 4), vigne], moyen: [roseaux, buissonDe(['#1f4a3a', '#2f6e4a', '#4f9a58', '#8cc268', '#d3e07a'])] },
    lames: { foret: 0.12, grand: [penche, (g) => K.rocher(PIERRE, g, 1.9)], moyen: [(g) => K.rocher(PIERRE, g, 0.9), (g) => K.herbes(g % 5, ['#7a6a3a', '#a08a47', '#c9b25c', '#e6d58a'])] },
    grele: { foret: 0.24, grand: [(g) => K.sapin(g % 4), aiguille], moyen: [K.cristal, (g) => K.rocher(['#4d6278', '#6b8297', '#93aaba', '#dfeaf0'], g, 0.9)] },
    fendu: { foret: 0, ...rocs(NOIRE, 2.2, 1.05) },
    tourmente: { foret: 0, grand: [(g) => K.epave(g % 5), (g) => K.rocher(NUIT, g, 2)], moyen: [(g) => K.rocher(NUIT, g, 0.95), (g) => K.pileCaisses(g)] },
    dormeurs: { foret: 0, grand: [matRoule, (g) => K.rocher(GRISE, g, 1.8)], moyen: etalages },
    miroitant: { foret: 0, grand: [aiguille, (g) => K.rocher(['#a88a78', '#c9ab97', '#e4ccb9', '#f8eadc'], g, 1.9)], moyen: [K.cristal, sel] },
    vignoble: { foret: 0.34, grand: [vigne, vigne, arbreDe(['#1d3a2b', '#2a5534', '#3f7440', '#649a4a', '#94bf5c'])], moyen: [(g) => { const q = vigne(g); q.scale.setScalar(0.55); return groupe(q); }, () => K.tonneau()] },
    usine: { foret: 0, grand: [cheminee, (g) => K.rocher(NOIRE, g, 1.9)], moyen: [(g) => K.pileCaisses(g), (g) => K.rocher(NOIRE, g, 0.9)] },
    cornes: { foret: 0.2, grand: [(g) => K.sapin(g % 4), (g) => K.rocher(['#51606e', '#6f7f8c', '#97a5ae', '#c9d3d8'], g, 2.1)], moyen: [(g) => K.rocher(['#51606e', '#6f7f8c', '#97a5ae', '#c9d3d8'], g, 0.95), K.cristal] },
    suspendu: { foret: 0, grand: [poteau, matRoule], moyen: etalages },
    quilles: { foret: 0.1, grand: [quille, quille, cypres], moyen: [(g) => K.rocher(GRISE, g, 0.85), (g) => { const q = quille(g); q.scale.setScalar(0.5); return groupe(q); }] },
    couchee: { foret: 0.14, grand: [penche, penche], moyen: [(g) => K.herbes(g % 5, ['#7a7a3a', '#a09c47', '#c9c25c', '#eee59a']), (g) => K.rocher(PIERRE, g, 0.85)] },
    craie: { foret: 0.12, grand: [dent, dent], moyen: [(g) => { const q = dent(g); q.scale.setScalar(0.45); return groupe(q); }, () => K.baril()] },
    renverse: { foret: 0.12, ...ruine(['#6a5a6a', '#8b7886', '#ae9aa0', '#d3c2bd']) },
    braise: { foret: 0, grand: [(g) => K.rocher(NOIRE, g, 2.3), (g) => { const q = K.rocher(NOIRE, g + 1, 1.7); q.add(place(bloc(0.5, 0.06, 0.5, lueur('#ff7a2e', 2)), 0, 0.72, 0.1)); return q; }], moyen: [(g) => K.rocher(NOIRE, g, 1), (g) => K.rocher(NOIRE, g + 3, 0.8)] },
    derniere: { foret: 0, grand: [cypres, (g) => K.rocher(NUIT, g, 2)], moyen: [(g) => K.rocher(NUIT, g, 0.95), roseaux] },
  };
})(THREE, TEXTURES, KIT);
