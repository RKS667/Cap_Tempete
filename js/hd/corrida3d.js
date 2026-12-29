// Le Colisee Corrida vu du sable : des tribunes en ovale pleines de monde, la loge du roi, la herse, le colosse de Kyros, et le lot du tournoi sur le dos d'un poisson. Lieu : ../arene_corrida.js.
var CORRIDA3D = (function (T, X, K, B, LOGIS, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { maille, rond, boule, poser, boyau, arc, enveloppe } = B, { surface } = LOGIS, { oeuf } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), RAD = Math.PI / 180;
  const ocre = (g = 0) => surface('blocs', [['#a87c54', '#c49a6c', '#dcb88c', '#f4dcb4'], ['#b89474', '#d0b08c', '#e4ccaa', '#f8ecd0']][g % 2], 390 + g % 2), crepi = () => surface('crepi', ['#c47c4c', '#dc9c64', '#f0bc84', '#fce0b4'], 393), tuile = () => surface('tuiles', ['#8c3424', '#b04c30', '#d06c44', '#ec9c6c'], 394), or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 256), fer = () => surface('poli', ['#3c4048', '#585e68', '#7c848c', '#b0b8bc'], 384), noir = () => couleur('#1c1a24');
  /** Un rang de l'ovale : son mur, de y0 a y1, puis son dessus, profond de p. A : jusqu'ou il tourne, en degres. */
  const rang = (cle, rx, rz, y0, y1, p, A, m, plis = 40) => maille(`rangcor${cle}`, () => {
    const pos = [], uv = [], idx = []; let long = 0, avant = null;
    for (let i = 0; i <= plis; i++) { const a = (-A + 2 * A * i / plis) * RAD, s = Math.sin(a), c = Math.cos(a), ici = [rx * s, -rz * c]; if (avant) long += Math.hypot(ici[0] - avant[0], ici[1] - avant[1]); avant = ici; const loin = [(rx + p) * s, -(rz + p) * c]; [[ici, y0, 0], [ici, y1, y1 - y0], [ici, y1, 0], [loin, y1, p]].forEach(([[x, z], y, v]) => { pos.push(x, y, z); uv.push(long, v); }); }
    for (let i = 0; i < plis; i++) [0, 2].forEach((d) => { const a = i * 4 + d, b = a + 4; idx.push(a, b, b + 1, a, b + 1, a + 1); }); return enveloppe(pos, null, uv, idx);
  }, m);

  // --- les tribunes --------------------------------------------------------------------------------------------------
  const A = 104, RX = 9.6, RZ = 6.7, PAS = 0.86, HAUT = 0.5, PIED = 0.62, RANGS = 8, MILIEU = 13; // MILIEU : du centre du modele au centre du sable
  const bord = (r, a) => [(RX + r * PAS) * Math.sin(a * RAD), -(RZ + r * PAS) * Math.cos(a * RAD)];
  /** L'ovale : le mur au bord de l'eau, sept rangs de monde, des colonnes et des drapeaux tout en haut. */
  function tribune_corrida() {
    const haut = PIED + RANGS * HAUT, cime = RANGS + 0.2, angles = repeter(17, (i) => -96 + i * 12);
    const marches = repeter(RANGS, (r) => rang(`m${r}`, RX + r * PAS, RZ + r * PAS, r ? PIED + (r - 1) * HAUT : -1.2, PIED + r * HAUT, PAS, A, ocre(r)));
    const lisse = [rang('lisse', RX - 0.1, RZ - 0.1, PIED - 0.06, PIED + 0.1, 0.26, A, or()), rang('plinthe', RX - 0.14, RZ - 0.14, -1.2, 0.06, 0.2, A, ocre(1))];
    const tentures = repeter(16, (i) => { const a = -90 + i * 12, [x, z] = bord(-0.12, a), q = poser(DRAPEAUX3D.uni(i % 2 ? '#c8343c' : '#e8b030', 0.8, 0.5, { bande: i % 2 ? '#f8d858' : '#c8343c', tenue: 'haut' }), x, PIED, z); q.rotation.y = -a * RAD; return q; });
    const colonnes = angles.flatMap((a) => { const [x, z] = bord(cime, a); return [rond(0.17, 0.2, 1.9, ocre(1), x, haut - HAUT, z, 10), rond(0.28, 0.2, 0.16, ocre(), x, haut + 1.24, z, 10)]; });
    const toit = [rang('fond', RX + (cime + 0.5) * PAS, RZ + (cime + 0.5) * PAS, haut - HAUT, haut + 1.4, 0.3, A, crepi()), rang('linteau', RX + (cime - 0.3) * PAS, RZ + (cime - 0.3) * PAS, haut + 1.36, haut + 1.74, 1.1, A, ocre()), rang('tuiles', RX + (cime - 0.42) * PAS, RZ + (cime - 0.42) * PAS, haut + 1.74, haut + 1.94, 1.4, A, tuile())];
    const mats = angles.filter((_, i) => i % 2).map((a, i) => { const [x, z] = bord(cime, a); return poser(groupe(rond(0.04, 0.05, 1.9, fer(), 0, 0, 0, 6), poser(DRAPEAUX3D.uni(i % 2 ? '#e8b030' : '#c8343c', 1.2, 0.7, { bande: i % 2 ? '#c8343c' : '#f8d858' }), 0.04, 1.2, 0)), x, haut + 1.9, z); });
    const monde = FOULES3D.rangs('dressrosa', repeter(RANGS, (r) => [PIED + r * HAUT, RZ + r * PAS + 0.34, (RX + r * PAS) * 3, RX + r * PAS + 0.34, A - 4]), { graine: 31, ecart: 0.6 });
    const flambeaux = [-66, -42, 42, 66].map((a) => { const [x, z] = bord(-0.35, a); return groupe(rond(0.16, 0.08, 0.24, fer(), x, PIED + 0.2, z, 10), poser(FEUX3D.flamme(0.7, a), x, PIED + 0.42, z)); });
    const tout = groupe(...marches, ...lisse, ...tentures, ...colonnes, ...toit, ...mats, monde, ...flambeaux); tout.position.z = MILIEU; return groupe(tout);
  }
  /** La loge du roi, au-dessus de la herse : un balcon de marbre et un dais rouge. Sept cases sur trois. */
  function loge_corrida() {
    const rideau = (s) => maille(`rideaucor${s}`, () => boyau([[s * 1.5, 0, 0], [s * 1.34, 0.9, 0.06], [s * 1.56, 1.7, 0], [s * 1.2, 2.3, 0.02]], [0.24, 0.12, 0.2, 0.3], 8), couleur('#a8242c'));
    return groupe(poser(herse(), 0, 0, 1.5), bloc(4.6, 3, 2.2, ocre(1), 0, 0, 0), bloc(5, 0.2, 2.6, ocre(), 0, 3, 0), ...repeter(9, (i) => rond(0.09, 0.13, 0.46, couleur('#fbf0dc'), -2.2 + i * 0.55, 3.2, 1.14, 8)), bloc(4.9, 0.12, 0.26, or(), 0, 3.66, 1.14), bloc(4, 2.5, 0.2, couleur('#5c1c2c'), 0, 3.2, -0.6), ...[-1, 1].map((s) => rond(0.13, 0.15, 2.5, or(), s * 1.9, 3.2, 0.9, 10)), poser(rideau(-1), 0, 3.2, 0.7), poser(rideau(1), 0, 3.2, 0.7), bloc(4.4, 0.36, 1.9, couleur('#c8343c'), 0, 5.6, 0.1), bloc(4.5, 0.1, 2, or(), 0, 5.56, 0.1), rond(0.02, 0.9, 0.7, couleur('#c8343c'), 0, 5.96, 0.1, 4), boule(0.16, or(), 0, 6.74, 0.1), bloc(0.9, 1.5, 0.24, or(), 0, 3.2, -0.3), bloc(0.7, 0.24, 0.6, couleur('#a8242c'), 0, 3.6, 0), ...[-1, 1].map((s) => poser(DRAPEAUX3D.uni('#7c1c24', 0.8, 1.9, { bande: '#f8d858', tenue: 'haut' }), s * 1.86, 2.8, 1.16)));
  }
  /** La herse par ou entrent les gladiateurs. Trois cases. */
  function herse() {
    const voute = maille('voutecor', () => boyau(arc(0, 0, 1.02, 0, 180, 14), Array(15).fill(0.17), 8), ocre()); voute.position.set(0, 1.2, 0.3);
    return groupe(bloc(3.4, 2.5, 0.5, crepi(), 0, 0, -0.1), bloc(3.6, 0.2, 0.7, ocre(1), 0, 2.5, -0.1), bloc(2, 1.2, 0.1, noir(), 0, 0, 0.12), poser(rond(1, 1, 0.1, noir(), 0, 0, 0, 20), 0, 1.2, 0.12).rotateX(Math.PI / 2), voute, ...[-1, 1].flatMap((s) => [bloc(0.32, 1.24, 0.34, ocre(), s * 1.02, 0, 0.26), boule(0.2, lueur('#ffcf7c', 1.6), s * 1.46, 1.8, 0.34)]), ...repeter(5, (i) => bloc(0.07, 1.1 + Math.sin((i + 1) * Math.PI / 6) * 0.8, 0.07, fer(), -0.7 + i * 0.35, 0.3, 0.24)), ...[0.9, 1.5].map((y) => bloc(1.8, 0.07, 0.05, fer(), 0, y, 0.26)));
  }
  /** Kyros, trois mille victoires, plus grand que les tribunes. Il a les pieds dans l'eau. */
  const colosse_corrida = () => groupe(rond(1, 1.2, 1.2, ocre(), 0, -1, 0, 20), rond(1.1, 1, 0.14, ocre(1), 0, 0.2, 0, 20), rond(0.8, 0.9, 0.3, ocre(1), 0, 0.32, 0, 20), poser(STATUES3D.tailler('kyros', STATUES3D.BRONZE, { haut: 2.5, fissures: 1 }), 0, 0.6, 0), poser(EAUX3D.remous(1.7), 0, 0.02, 0));
  /** Le lot : un fruit qui brule dans un coffre de verre, sanglé sur le dos d'un enorme poisson. Trois cases. */
  function trophee_corrida() {
    const dos = couleur('#4c6c94'), ventre = couleur('#e8dcc8'), oeil = (s) => [boule(0.17, couleur('#fbf6ec'), 1.02, 0.36, s * 0.52), boule(0.08, noir(), 1.12, 0.36, s * 0.6)];
    const fruit = groupe(oeuf(0.26, couleur('#f07820'), [1, 1.1, 1], 0, 0.24, 0), ...repeter(6, (i) => { const a = i * Math.PI / 3; return oeuf(0.13, couleur(i % 2 ? '#f8a030' : '#e85018'), [1, 1.3, 1], Math.cos(a) * 0.2, 0.22 + (i % 2) * 0.12, Math.sin(a) * 0.2); }), boule(0.4, K.materiau('halomera', () => new T.MeshBasicMaterial({ color: '#ffb040', transparent: true, opacity: 0.28, depthWrite: false })), 0, 0.28, 0), poser(FEUX3D.flamme(0.62, 2), 0, 0.4, 0.05));
    const verre = K.materiau('verrecor', () => new T.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, depthWrite: false })), coffre = groupe(bloc(1.3, 0.16, 0.9, or(), 0, 0, 0), bloc(1.16, 0.86, 0.78, verre, 0, 0.16, 0), ...[-1, 1].flatMap((s) => [-1, 1].map((t) => bloc(0.08, 0.86, 0.08, or(), s * 0.58, 0.16, t * 0.39))), bloc(1.3, 0.1, 0.9, or(), 0, 1.02, 0), poser(fruit, 0, 0.18, 0));
    const corps = groupe(oeuf(0.95, dos, [1.6, 0.8, 0.9], 0, 0, 0), oeuf(0.6, ventre, [1.5, 0.6, 1], 0.62, -0.16, 0.16), rond(0.02, 0.16, 0.9, or(), 1.1, 0.6, 0, 8), rond(0.02, 0.5, 0.9, dos, -1.5, 0.1, 0, 4), ...oeil(1), ...oeil(-1), ...[-0.5, 0.4].map((x) => { const q = maille(`sangle${x}`, () => boyau(arc(0, 0, 0.8, 0, 180, 12), Array(13).fill(0.06), 6), couleur('#5c4030')); q.position.set(x, 0, 0); q.rotation.y = Math.PI / 2; return q; }), poser(coffre, -0.06, 0.66, 0));
    const g = groupe(corps, poser(EAUX3D.remous(2.1), 0, 0.02, 0)); g.userData = { tourner: (t) => { corps.position.y = 0.1 + Math.sin(t * 1.1) * 0.12; corps.rotation.z = Math.cos(t * 1.1) * 0.05; } }; return g;
  }

  return { tribune_corrida, loge_corrida, colosse_corrida, trophee_corrida };
})(THREE, TEXTURES, KIT, BATI, LOGIS, DECOUPE3D);
