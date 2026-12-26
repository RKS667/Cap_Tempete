// Reperes de Little Garden (modeles originaux, d'apres les lieux du manga) : une jungle d'avant les hommes, deux geants, et beaucoup de cire.
var REPERES_BOURGS13 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, laiton, fer, corde, boyau } = B, { surface } = LOGIS, { tourner, en } = A, { tableau } = MOBILIER, { oeuf, amas } = DECOUPE3D;
  const noir = () => couleur('#23242c'), ivoire = () => couleur('#f2e8cc'), vieilOs = () => couleur('#d6c69c'), planches = (cle, r) => surface('planche', r, cle);
  const tube = (cle, points, r, m, cotes = 8) => maille(`tube${cle}`, () => boyau(points, r, cotes), m), repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // --- les betes ------------------------------------------------------------------------------
  // Une peau par bete : le dos, le ventre, les taches ; quatre tons chacun, en pixels comme les personnages.
  const PEAUX = [
    [['#3f6a44', '#527f50', '#66965c', '#84b070'], ['#7aa866', '#90bc78', '#a8ce8c', '#c4e0a4'], ['#2f5438', '#3f6a44', '#4f7a4e', '#5f8a58']], [['#7a5030', '#94683e', '#ac7c4c', '#c89a64'], ['#c09060', '#d2a672', '#e2bc88', '#f0d4a4'], ['#5a3822', '#6e482c', '#825a38', '#966c46']],
    [['#3c5a78', '#4c6e8c', '#6084a0', '#80a2ba'], ['#7ea4ba', '#94b6ca', '#aecada', '#cce0ea'], ['#2c4560', '#3a5672', '#486884', '#587a96']], [['#56602f', '#6c783c', '#828e4c', '#a0aa66'], ['#98a25c', '#aab46e', '#bec684', '#d6dca4'], ['#404822', '#525c2c', '#646e38', '#788246']], [['#6a3a1c', '#8a5028', '#a86a38', '#c88c50'], ['#b07a40', '#c89250', '#dcaa66', '#eec888'], ['#4a2614', '#5e341c', '#744426', '#8a5632']],
  ].map((l) => l.map((t, i) => () => surface('ecailles', t, 150 + i))), peau = (n) => PEAUX[n].map((f) => f());
  /** Un long-cou endormi, enroule autour de sa sieste. Six cases sur trois. */
  function long_cou({ teinte = 0 }) {
    const [p, v, s] = peau(teinte % 3), cou = tube('cou_longcou', [[0.9, 0.9, 0.3], [1.7, 1.25, 0.5], [2.4, 0.95, 0.8], [2.7, 0.45, 1], [2.2, 0.26, 1.25], [1.5, 0.24, 1.35]], [0.62, 0.5, 0.4, 0.34, 0.3, 0.27], p), queue = tube('queue_longcou', [[-1.1, 0.7, 0], [-2, 0.5, 0.1], [-2.7, 0.26, 0.5], [-2.8, 0.14, 1], [-2.3, 0.08, 1.35]], [0.6, 0.42, 0.26, 0.14, 0.05], p);
    return groupe(oeuf(1.2, p, [1.35, 0.92, 0.95], 0, 0.72, 0), oeuf(1, v, [1.2, 0.45, 0.9], 0.1, 0.34, 0.34), cou, queue, oeuf(0.36, p, [1.35, 0.85, 0.95], 1.16, 0.28, 1.4), oeuf(0.24, v, [1.2, 0.6, 1], 0.84, 0.2, 1.46), ...[[1.2, 0.42, 1.7], [0.74, 0.3, 1.64]].map(([x, y, z], i) => oeuf(i ? 0.03 : 0.05, noir(), [i ? 1 : 2.2, i ? 1 : 0.4, 0.6], x, y, z)),
      ...[[-0.7, 0.9], [0.7, 0.96]].map(([x, z]) => oeuf(0.34, p, [1.5, 0.75, 0.9], x, 0.2, z)), ...repeter(7, (i) => oeuf(0.17, s, [1.2, 0.5, 1], -1.1 + i * 0.36, 1.66 - Math.abs(i - 3) * 0.1, 0.24 + (i % 2) * 0.24)));
  }
  /** Un grand triceratops qui a rencontre un bretteur, ou un cuisinier. Trois cases sur deux. teinte : sa peau. */
  function cornu({ teinte = 0 }) {
    const [p, v, s] = peau(teinte % 3), corne = (x, y, z, r, h, a) => tourner(rond(0.01, r, h, ivoire(), x, y, z, 7), 0, 0, a);
    const tete = groupe(oeuf(0.44, p, [1.2, 0.9, 0.95], 0, 0, 0), oeuf(0.6, couleur('#c87a4a'), [0.24, 1.2, 1.15], -0.36, 0.3, 0), corne(0.1, 0.3, 0.24, 0.08, 0.72, -0.9), corne(0.1, 0.3, -0.24, 0.08, 0.72, -0.9), corne(0.44, 0.1, 0, 0.07, 0.3, -0.5), tourner(rond(0.04, 0.18, 0.36, ivoire(), 0.42, -0.12, 0, 6), 0, 0, -1.7), ...[[0.22, 0.12], [0.3, 0.2]].map(([x, y], i) => tourner(bloc(0.16, 0.035, 0.02, noir(), x, y - 0.02, 0.4), 0, 0, i ? 0.7 : -0.7)));
    return groupe(oeuf(0.86, p, [1.35, 0.8, 0.9], -0.35, 0.56, 0), oeuf(0.7, v, [1.2, 0.5, 0.9], -0.3, 0.32, 0.3), tourner(en(tete, 0.95, 0.42, 0.14), 0, -0.3, -0.14), tube('cornuq', [[-1.2, 0.5, 0], [-1.7, 0.26, 0.2], [-2, 0.12, 0.5]], [0.3, 0.17, 0.04], p), ...[[-0.8, 0.66], [0.2, 0.7]].map(([x, z]) => oeuf(0.24, p, [1.5, 0.7, 0.9], x, 0.18, z)), ...repeter(4, (i) => oeuf(0.13, s, [1.2, 0.5, 1], -1 + i * 0.42, 1.18 - Math.abs(i - 1.5) * 0.08, 0.16)));
  }
  /** Une tete de tyrannosaure, tranchee net. teinte 1 : la meme, a la broche, bien doree. Deux cases sur deux. */
  function tete_rex({ teinte = 0 }) {
    const [p, v] = peau(teinte ? 4 : 3), dents = (y, s) => repeter(6, (i) => tourner(rond(0.01, 0.055, 0.17, ivoire(), 0.1 + i * 0.17, y, 0.36 - i * 0.012, 4), s < 0 ? Math.PI : 0, 0, 0));
    const g = groupe(oeuf(0.56, p, [1.05, 0.95, 0.85], -0.3, 0.74, 0), oeuf(0.44, p, [1.75, 0.68, 0.86], 0.5, 0.84, 0), oeuf(0.4, v, [1.7, 0.3, 0.88], 0.5, 0.62, 0), tourner(oeuf(0.42, p, [1.75, 0.4, 0.8], 0.4, 0.24, 0), 0, 0, -0.08), bloc(0.9, 0.05, 0.5, couleur('#a8443c'), 0.44, 0.34), ...dents(0.56, -1), ...dents(0.3, 1), oeuf(0.16, v, [1.3, 0.7, 0.6], -0.06, 1.08, 0.36), ...(teinte ? [] : [boule(0.07, couleur('#f4e6a0'), 0, 0.96, 0.44), oeuf(0.035, noir(), [0.6, 1.5, 1], 0.02, 0.96, 0.5)]), ...[0.94, 1.06].map((x) => boule(0.035, noir(), x, 0.96, 0.28)), tourner(rond(0.42, 0.42, 0.06, couleur('#b8483c'), -0.82, 0.7, 0, 12), 0, 0, 1.57));
    if (!teinte) return g; g.position.y = 0.7; const f = groupe(g, ...[-1.3, 1.5].map((x) => bloc(0.12, 1.7, 0.12, boisSombre(), x)), tourner(rond(0.05, 0.05, 3.2, fer(), 1.7, 1.42, 0, 7), 0, 0, 1.57), ...repeter(5, (i) => tourner(rond(0.09, 0.09, 0.9, boisSombre(), -0.7 + i * 0.36, 0.06, 0.3, 6), 1.3, i, 0)), ...repeter(4, (i) => poser(FEUX3D.flamme(0.72 + i % 2 * 0.14, i * 3), -0.52 + i * 0.36, 0.06, 0.08 + i % 2 * 0.16))); f.userData.fumee = [0.2, 2.1, 0]; return f;
  }

  // --- les geants -----------------------------------------------------------------------------
  /** Un crane grand comme une maison : on y entre par la bouche. Quatre cases sur trois. */
  function crane_geant() {
    const o = ivoire(), v = vieilOs(), n = couleur('#2a2430'), corne = (s) => tube('cornecrane' + s, [[s * 1.35, 2.35, -0.1], [s * 2, 2.6, -0.1], [s * 2.3, 3.2, 0], [s * 2.15, 3.9, 0.1]], [0.32, 0.27, 0.17, 0.03], v, 9);
    return groupe(oeuf(1.5, o, [1.12, 0.98, 0.95], 0, 1.95, -0.2), bloc(2.2, 1, 1.6, o, 0, 0.62, 0), corne(-1), corne(1), ...[-0.62, 0.62].map((x) => oeuf(0.44, n, [1, 1.05, 0.5], x, 1.82, 1.06)), ...[-0.13, 0.13].map((x, i) => tourner(bloc(0.15, 0.4, 0.2, n, x, 1.06, 1.06), 0, 0, i ? 0.3 : -0.3)), bloc(0.86, 0.98, 0.34, n, 0, 0, 0.72), ...repeter(6, (i) => (Math.abs(i - 2.5) < 1 ? null : bloc(0.28, 0.44, 0.22, o, -0.95 + i * 0.38, 0.36, 0.86))).filter(Boolean), ...repeter(3, (i) => bloc(0.27, 0.24, 0.22, o, -0.3 + i * 0.3, 0.86, 0.9)), bloc(2.3, 0.34, 1.7, v, 0, 0, -0.05), oeuf(0.7, couleur('#5a8a48'), [1.2, 0.24, 0.8], -0.5, 3.3, -0.3), ...repeter(4, (i) => tube('liane' + i, [[-1 + i * 0.3, 3.24, 0.2], [-1.16 + i * 0.3, 2.7, 0.96], [-1.2 + i * 0.32, 2.1 - (i % 2) * 0.3, 1.1]], 0.045, couleur('#4a7a3c'), 5)));
  }
  /** L'arme d'un geant, plantee en terre. teinte 0 : la hache de Broggy ; 1 : l'epee de Dorry ; 2 et 3 : les memes, brisees. Deux cases. */
  function arme_geante({ teinte = 0 }) {
    const a = couleur('#aeb8bc'), u = couleur('#8a9296'), rouille = couleur('#8a5a3c'), brise = teinte > 1;
    if (teinte % 2) return tourner(groupe(bloc(0.52, brise ? 1.2 : 2.5, 0.13, a, 0, 0), bloc(0.14, brise ? 1.1 : 2.4, 0.16, u), ...(brise ? [tourner(bloc(0.5, 0.9, 0.13, a, 0.9, 0.06, 0.3), 1.4, 0.4, 0.8)] : [bloc(1.2, 0.17, 0.28, laiton(), 0, 2.5), rond(0.1, 0.1, 0.72, couleur('#6a4030'), 0, 2.66, 0, 8), boule(0.17, laiton(), 0, 3.48, 0)]), ...[0.5, 0.9].map((y, i) => bloc(0.2, 0.09, 0.15, rouille, i ? 0.15 : -0.14, y))), 0, 0, 0.1);
    const lame = (s) => tourner(DECOUPE3D.decoupe('hache', [[0, -0.28], [0.45, -0.42], [0.8, -0.98], [1.06, -0.55], [1.16, 0], [1.06, 0.55], [0.8, 0.98], [0.45, 0.42], [0, 0.28]], 0.12, a), 0, s < 0 ? Math.PI : 0, 0);
    return tourner(groupe(rond(0.09, 0.12, brise ? 1.4 : 3.3, bois(), 0, 0, 0, 8), ...(brise ? [en(tourner(lame(1), -1.35, 0, 0.4), 0.3, 0.16, 0.5)] : [en(lame(1), 0.06, 2.55, 0), en(lame(-1), -0.06, 2.55, 0), rond(0.17, 0.17, 0.7, laiton(), 0, 2.2, 0, 9), rond(0.01, 0.12, 0.36, a, 0, 3.3, 0, 6)]), ...[0.5, 0.62, 0.74].map((y) => rond(0.13, 0.13, 0.05, corde(), 0, y, 0, 8))), 0, 0, -0.12);
  }
  /** Ce qui reste d'un repas de geant. teinte 0 : des cotes grandes comme des arches ; 1 : un os a moelle, long comme un banc. Trois cases. */
  function os_geants({ teinte = 0 }) {
    const o = vieilOs(); if (teinte) return tourner(groupe(tourner(rond(0.17, 0.17, 2, o, 1, 0.24, 0, 9), 0, 0, 1.57), ...[-1, 1].flatMap((x) => [boule(0.27, o, x, 0.3, 0.17), boule(0.27, o, x, 0.26, -0.17)])), 0, 0.2, 0);
    return groupe(...repeter(4, (i) => { const h = 1.7 - Math.abs(i - 1.5) * 0.28, x = -1.2 + i * 0.8; return groupe(...[-1, 1].map((s) => tube(`cote${i}${s}`, [[x, 0, s * 0.85], [x + 0.06, h * 0.6, s * 0.95], [x + 0.1, h * 0.94, s * 0.55], [x + 0.1, h, 0]], [0.1, 0.1, 0.09, 0.08], o, 6))); }), tourner(rond(0.13, 0.13, 3, o, 1.5, 1.52, 0, 7), 0, 0, 1.57), oeuf(0.5, couleur('#5a8a48'), [1.4, 0.16, 0.9], -0.6, 0.03, 0.3));
  }
  /** Un passage de geant : deux cotes plantees en terre, et la jungle qui s'y accroche. */
  const os_portique = () => { const o = vieilOs(), v = couleur('#4a7a3c'); return groupe(...[-1, 1].map((s) => tube('passage' + s, [[s * 0.86, 0, 0], [s * 0.98, 1, 0], [s * 0.72, 1.9, 0], [s * 0.1, 2.4, 0]], [0.17, 0.15, 0.12, 0.05], o, 8)), ...[[-0.86, 0.1], [0.86, 0.1]].map(([x, z]) => oeuf(0.3, v, [1.1, 0.5, 0.9], x, 0.08, z)), ...repeter(4, (i) => tube('pend' + i, [[-0.5 + i * 0.34, 2.08 - Math.abs(i - 1.5) * 0.06, 0.03], [-0.52 + i * 0.36, 1.7 - (i % 2) * 0.2, 0.06]], 0.035, v, 5)), boule(0.16, o, 0, 2.4, 0)); };
  /** Le crane d'un monstre marin, vieux de cent ans, sous la mousse. teinte : la couleur de la bete d'en face. Quatre cases sur deux. */
  function crane_marin({ teinte = 0 }) {
    const o = teinte ? couleur('#e4d6b8') : ivoire(), n = couleur('#2c2832'), m = couleur('#5a8a48');
    return groupe(oeuf(1.1, o, [1.2, 0.95, 0.9], -0.7, 1, 0), tourner(bloc(2.4, 0.5, 1.2, o, 0.9, 0.62), 0, 0, -0.14), tourner(bloc(2.3, 0.26, 1.05, vieilOs(), 0.8, 0.04), 0, 0, 0.04), oeuf(0.36, n, [1, 1, 0.5], -0.46, 1.24, 0.84), ...repeter(7, (i) => tourner(rond(0.02, 0.1, 0.34, o, 0.2 + i * 0.27, 0.78 - i * 0.036, 0.5, 5), Math.PI, 0, 0)), ...repeter(6, (i) => rond(0.02, 0.09, 0.26, o, 0.3 + i * 0.28, 0.28, 0.44, 5)), ...(teinte ? repeter(3, (i) => tourner(rond(0.02, 0.17, 0.9 - i * 0.2, o, -1 + i * 0.5, 1.86 - i * 0.08, 0, 6), 0, 0, 0.5)) : [tourner(rond(0.02, 0.2, 1.5, o, 1.9, 0.8, 0, 7), 0, 0, -1.1)]), oeuf(0.6, m, [1.4, 0.24, 0.9], -0.9, 1.94, -0.1), oeuf(0.4, m, [1.3, 0.2, 0.7], 0.7, 1, 0));
  }
  /** Un fut de biere d'Elbaf, haut comme une cabane. teinte 1 : eclate de l'interieur. Deux cases sur deux. */
  function fut_geant({ teinte = 0 }) {
    const d = surface('douves', ['#5a3a24', '#7a5234', '#9c6e48', '#c09468'], 141), c = couleur('#4a4c54'); if (!teinte) return groupe(rond(0.82, 0.78, 0.8, d, 0, 0, 0, 16), rond(0.78, 0.82, 0.8, d, 0, 0.8, 0, 16), ...[0.16, 0.74, 1.34].map((y) => rond(0.85, 0.85, 0.12, c, 0, y, 0, 16)), rond(0.68, 0.68, 0.03, bois(), 0, 1.6, 0, 16), tourner(rond(0.07, 0.09, 0.3, laiton(), 0, 0.42, 0.78, 8), 1.57, 0, 0));
    return groupe(rond(0.82, 0.78, 0.5, d, 0, 0, 0, 16), rond(0.85, 0.85, 0.12, c, 0, 0.16, 0, 16), rond(0.7, 0.7, 0.02, noir(), 0, 0.5, 0, 16), ...repeter(9, (i) => { const a = i * 0.7; return tourner(bloc(0.3, 0.5 + (i % 3) * 0.24, 0.07, d, Math.sin(a) * 0.86, 0.42, Math.cos(a) * 0.86), Math.cos(a) * 0.6, a, 0); }), ...[[1.1, 0.5], [-1.1, 0.6], [0.3, 1.2]].map(([x, z], i) => tourner(bloc(0.7, 0.07, 0.24, d, x, 0.05, z), 0, i * 1.3, 0.05)), oeuf(0.9, couleur('#e8d8a0'), [1.2, 0.03, 0.9], 0, 0.02, 0.4));
  }

  // --- la cire --------------------------------------------------------------------------------
  const CIRE = ['#cfc4a8', '#e6dcc2', '#f4ecd8', '#fffaf0'], cire = () => surface('crepi', CIRE, 143), coulures = (cle, r, y, n, m) => repeter(n, (i) => { const a = i / n * Math.PI * 2; return oeuf(0.1 + (i % 3) * 0.035, m, [1, 2.2 + (i % 4) * 0.7, 1], Math.sin(a) * r, y - (i % 3) * 0.07, Math.cos(a) * r); });
  const bougieGeante = (x, y, z, h, m) => { const f = poser(FEUX3D.flamme(0.4, Math.round(Math.abs(x * 5 + z * 3))), x, y + h + 0.05, z); return groupe(rond(0.13, 0.15, h, m, x, y, z, 9), rond(0.02, 0.02, 0.1, noir(), x, y + h, z, 5), f); };
  /** Le gateau de cire de Mr. 3 : trois etages, des bougies, et de la cire qui tombe en neige. Sept cases sur quatre. teinte 1 : fondu. */
  function gateau_cire({ teinte = 0 }) {
    const m = cire(), rose = surface('crepi', ['#c8788a', '#dc98a4', '#eebcc2', '#fbe0e0'], 144), bleu = surface('crepi', ['#6a90b0', '#8cb0c8', '#b4d0de', '#dcecf0'], 145);
    if (teinte) return groupe(oeuf(3, m, [1.1, 0.14, 0.62], 0, 0.1, 0), oeuf(1.5, rose, [1.3, 0.34, 0.8], -0.8, 0.3, -0.2), oeuf(1, bleu, [1.2, 0.5, 0.9], 1, 0.3, -0.3), rond(0.5, 0.9, 0.9, m, -0.4, 0.4, -0.3, 10), ...[[-2, 0.6, 0.7], [1.9, 0.9, 0.5], [0.4, 1.4, 0.34]].map(([x, z, h]) => rond(0.13, 0.2, h, m, x, 0.1, z, 8)));
    return groupe(rond(3, 3.2, 1.1, m, 0, 0, 0, 22), rond(3.06, 3.06, 0.16, rose, 0, 1.06, 0, 22), ...coulures('a', 3.02, 1, 22, m), rond(2, 2.1, 1.3, rose, 0, 1.2, 0, 18), ...coulures('b', 2.02, 2.44, 16, m), rond(2.06, 2.06, 0.14, m, 0, 2.46, 0, 18), rond(1, 1.1, 1.2, bleu, 0, 2.6, 0, 14), ...coulures('c', 1.02, 3.74, 10, m), rond(1.06, 1.06, 0.14, m, 0, 3.74, 0, 14),
      oeuf(0.8, couleur('#e88a3c'), [1, 0.72, 1], 0, 4.4, 0), ...repeter(3, (i) => bloc(0.2, 0.2, 0.1, lueur('#ffd060', 1.4), -0.34 + i * 0.34, 4.32, 0.72)), rond(0.05, 0.08, 0.3, couleur('#4a7a3c'), 0, 4.92, 0, 6), ...repeter(9, (i) => { const a = i / 9 * Math.PI * 2; return bougieGeante(Math.sin(a) * 2.5, 1.2, Math.cos(a) * 2.5, 0.7 + (i % 3) * 0.12, m); }), ...repeter(5, (i) => { const a = i / 5 * Math.PI * 2 + 0.5; return bougieGeante(Math.sin(a) * 1.5, 2.6, Math.cos(a) * 1.5, 0.6, m); }));
  }
  /** Un Mr. 3 de cire, un peu trop fier. teinte 1 : fondu jusqu'aux genoux. */
  function statue_cire({ teinte = 0 }) {
    const m = cire(), { tailler, CIRE } = STATUES3D; if (teinte) return groupe(oeuf(0.56, m, [1.1, 0.24, 0.9], 0, 0.06, 0), poser(tailler('mr3', CIRE, { haut: 1.8, de: 0.68, fissures: 0 }), 0, 0.06, 0), oeuf(0.16, m, [1.3, 0.8, 1], 0.02, 0.62, 0.06), ...coulures('f', 0.3, 0.2, 6, m));
    return groupe(rond(0.42, 0.46, 0.14, m, 0, 0, 0, 14), poser(tailler('mr3', CIRE, { haut: 1.8, fissures: 0 }), 0, 0.12, -0.04), ...coulures('s', 0.38, 0.14, 7, m));
  }
  /** La maison de cire, cachee entre deux collines. Quatre cases sur deux. */
  function maison_cire() {
    const m = cire(), t = surface('crepi', ['#a89ac0', '#c0b4d4', '#d8d0e6', '#f0ecf6'], 146), n = couleur('#3a2c30');
    const g = groupe(bloc(3.5, 1.6, 1.7, m), tourner(bloc(4, 0.24, 1.3, t, 0, 1.72, 0.42), 0.5, 0, 0), tourner(bloc(4, 0.24, 1.3, t, 0, 1.72, -0.42), -0.5, 0, 0), ...repeter(12, (i) => oeuf(0.09 + (i % 3) * 0.03, t, [1, 2 + (i % 4) * 0.6, 1], -1.9 + i * 0.345, 1.5, 1.02)), bloc(0.8, 1.2, 0.08, n, 0, 0, 0.84), bloc(0.66, 1.1, 0.06, couleur('#8a5a3c'), 0, 0, 0.88), boule(0.05, laiton(), 0.22, 0.56, 0.94), ...[-1.15, 1.15].flatMap((x) => [rond(0.34, 0.34, 0.05, t, 0, 0, 0, 14)].map((q) => en(tourner(q, 1.57, 0, 0), x, 0.94, 0.84)).concat([A.croisee(0.52, 0.52, x, 0.68, 0.87, { forme: 'ronde', cadre: 'cire' })])), rond(0.2, 0.24, 0.8, m, 1.1, 1.9, -0.3, 9)); g.userData.fumee = [1.1, 2.8, -0.3]; return g;
  }
  /** La corde trempee d'huile. teinte 1 : elle a brule jusqu'au bout. Trois cases, a plat. */
  const corde_huile = ({ teinte = 0 }) => groupe(tube('cordehuile', [[-1.4, 0.05, 0.1], [-0.8, 0.05, -0.18], [-0.2, 0.05, 0.16], [0.4, 0.05, -0.14], [1, 0.05, 0.12], [1.45, 0.05, 0]], 0.055, teinte ? noir() : couleur('#b08a4a'), 6), ...(teinte ? repeter(4, (i) => boule(0.05, lueur('#ff8a30', 1.2), -1 + i * 0.7, 0.08, 0)) : [tourner(groupe(K.tonneau()), 0, 0, 0)].map((q) => { q.scale.setScalar(0.62); return en(q, -1.35, 0, 0.1); })));
  /** Un signe peint a meme le sol. teinte : 0 noir (trahison), 1 jaune (rire), 2 bleu (tristesse), 3 vert (repos). */
  function signe_couleur({ teinte = 0 }) { const q = tableau('signe' + teinte, 40, 40, (c) => { c.clearRect(0, 0, 40, 40); c.strokeStyle = c.fillStyle = ['#2c2830', '#f0c030', '#3f7ac0', '#58a04a'][teinte % 4]; c.lineWidth = 4; c.beginPath(); c.arc(20, 20, 15, 0, 7); c.stroke(); c.beginPath(); c.arc(20, 20, 7, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.fillRect(19 + Math.cos(a) * 11, 19 + Math.sin(a) * 11, 3, 3); } }, 1.5, 1.5); q.material.transparent = true; q.rotation.x = -Math.PI / 2; q.position.y = 0.03; return groupe(q); }
  /** L'escargophone de Mr. 3, sur son gueridon. teinte 1 : raccroche, il dort. */
  function escargophone({ teinte = 0 }) {
    const p = couleur('#e8d8b0'), c = couleur('#c8583c'), yeux = [-0.07, 0.07].flatMap((z) => [rond(0.02, 0.025, teinte ? 0.06 : 0.18, p, 0.27, 0.98, z, 6), boule(0.05, couleur('#fffaf0'), 0.28, teinte ? 1.04 : 1.18, z), boule(0.022, noir(), 0.32, teinte ? 1.04 : 1.18, z)]);
    return groupe(rond(0.38, 0.38, 0.06, bois(), 0, 0.68, 0, 14), rond(0.06, 0.06, 0.68, boisSombre(), 0, 0, 0, 8), rond(0.24, 0.26, 0.06, boisSombre(), 0, 0, 0, 12), oeuf(0.17, p, [1.9, 0.5, 0.9], 0.04, 0.8, 0), oeuf(0.13, p, [1, 1.3, 0.9], 0.25, 0.92, 0), oeuf(0.22, c, [1, 1, 0.8], -0.06, 1, 0), tourner(rond(0.1, 0.1, 0.02, couleur('#f0c080'), -0.06, 1, 0.17, 12), 1.57, 0, 0), rond(0.09, 0.09, 0.04, fer(), -0.06, 1.2, 0, 10), ...yeux);
  }
  /** Le bout de poignet ou dort l'aiguille : un Eternal Pose. */
  const eternal_pose = () => groupe(rond(0.24, 0.26, 0.05, bois(), 0, 0, 0, 12), ...[[-0.18, 0], [0.18, 0], [0, 0.18], [0, -0.18]].map(([x, z]) => rond(0.02, 0.02, 0.56, bois(), x, 0.04, z, 6)), rond(0.24, 0.24, 0.05, bois(), 0, 0.58, 0, 12), boule(0.18, couleur('#bfe4ec'), 0, 0.32, 0), tourner(bloc(0.24, 0.03, 0.04, couleur('#d0402c'), 0, 0.32, 0.17), 0, 0, 0.3), bloc(0.3, 0.1, 0.03, laiton(), 0, 0.06, 0.25));

  // --- le paysage -----------------------------------------------------------------------------
  /** Le volcan qui sert de reveil. Huit cases sur quatre, au fond. */
  function volcan() {
    const m = { r: 4.1, h: 5.4, graine: 4, pointe: 1.05, rude: 0.17, creuse: 1.25, rampe: ['#3c3034', '#544648', '#70605c', '#947e74'] }, VERTS = ['#1c4a30', '#2c6c3c', '#4c9450', '#90c464', '#c8e494'];
    const g = groupe(AMAS3D.mont(m), poser(AMAS3D.mare([0.78, 0.78], 5), 0, 5.02, 0), ...[[1.9, 0.62, 0.04], [0.9, 0.44, 0.36], [2.6, 0.4, 0.5]].map(([a, l, bas], i) => AMAS3D.coulee(m, a, l, bas, i + 1)), ...repeter(13, (i) => { const a = i / 13 * Math.PI * 2 + 0.2; return poser(AMAS3D.touffu(VERTS, [0.8 + (i % 3) * 0.14, 0.44 + (i % 2) * 0.14, 0.6]), Math.sin(a) * 3.9, 0.2, Math.cos(a) * 3.8); })); g.userData.fumee = [0, 5.6, 0]; return g;
  }
  /** Une fougere d'avant les hommes. teinte : trois verts. Deux cases. */
  const fougere_geante = ({ teinte = 0 } = {}) => groupe(ARBRES3D.fougere(teinte));
  /** Le bulletin de chasse : une perche, des crans, et deux noms. */
  const perche_mesure = () => groupe(rond(0.05, 0.05, 1.8, bois(), 0, 0, 0, 7), ...repeter(8, (i) => bloc(i % 2 ? 0.16 : 0.24, 0.035, 0.05, couleur(i % 2 ? '#f0e8d0' : '#c8483a'), 0.06, 0.2 + i * 0.2, 0.03)), poser(tableau('chasse', 34, 24, (c) => { c.fillStyle = '#e8d8ac'; c.fillRect(0, 0, 34, 24); c.fillStyle = '#3f7a4c'; c.fillRect(3, 3, 12, 4); c.fillStyle = '#e0b040'; c.fillRect(19, 3, 12, 4); c.fillStyle = '#4a3428'; c.fillRect(16, 2, 1, 20); [[4, 10], [7, 10], [21, 10], [24, 10]].forEach(([x, y]) => c.fillRect(x, y, 1, 7)); }, 0.7, 0.5), 0.02, 1.3, 0.08));

  return { long_cou, cornu, tete_rex, crane_geant, arme_geante, os_geants, os_portique, crane_marin, fut_geant, gateau_cire, statue_cire, maison_cire, corde_huile, signe_couleur, escargophone, eternal_pose, volcan, fougere_geante, perche_mesure };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
