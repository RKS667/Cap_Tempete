// Reperes d'Alabasta (modeles originaux, d'apres les lieux du manga) : un casino en pyramide, un palais de sable, une tour qui cache un canon, et des puits sans eau.
var REPERES_BOURGS15 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, fer, boyau } = B, { surface } = LOGIS, { tourner, en } = A, { tableau } = MOBILIER, { oeuf, amas, roc } = DECOUPE3D;
  const tube = (cle, points, r, m, cotes = 7) => maille(`tubeala${cle}`, () => boyau(points, r, cotes), m), repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const sable = () => surface('sable', ['#c08a54', '#d8a468', '#ecc084', '#f8dca8'], 171), pierre = () => surface('blocs', ['#b48c5c', '#cca672', '#e2c08e', '#f4dcb0'], 172), grise = () => surface('blocs', ['#6c6250', '#867a64', '#a2957c', '#c0b498'], 173), sombre = () => surface('blocs', ['#1e2430', '#2a3240', '#384252', '#4c586a'], 174);
  const tuile = () => surface('blocs', ['#a87820', '#c8962c', '#e4b648', '#f8d880'], 175), marin = () => surface('poli', ['#3c5c64', '#50747c', '#6c9298', '#96b6b8'], 176), os = () => surface('planche', ['#8a745a', '#a68e70', '#c2ab8a', '#dccaa8'], 177);
  const or = () => couleur('#e0b04a'), noir = () => couleur('#23202a'), blanc = () => couleur('#f8f2e2'), rouge = () => couleur('#b8403a'), vert = () => couleur('#3f7a68'), bleu = () => couleur('#33607f'), jour = (n = 1.5) => lueur('#ffcf7a', n);
  const demi = (r, m, x, y, z) => { const o = poser(maille('demidome', () => new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m), x, y, z); o.scale.setScalar(r); return o; };
  /** Un dome dore, sa pointe et sa collerette. */
  const dome = (x, y, z, r, m = tuile()) => groupe(rond(r * 1.06, r * 1.1, 0.14, blanc(), x, y, z, 16), demi(r, m, x, y + 0.14, z), rond(0.012, r * 0.12, r * 0.7, or(), x, y + 0.1 + r * 0.94, z, 7), boule(r * 0.11, or(), x, y + 0.14 + r * 1.3, z));
  const arche = (l, h, x, y, z, m) => groupe(bloc(l, h, 0.1, m, x, y, z), tourner(rond(l / 2, l / 2, 0.1, m, x, y + h, z + 0.05, 14), -Math.PI / 2, 0, 0));

  // --- Rainbase --------------------------------------------------------------------------------------
  /** Rain Dinners : une pyramide a degres, une enseigne qui clignote et un crocodile dore sur le toit. Neuf cases sur quatre. */
  function rain_dinners() {
    const p = pierre(), etages = [[8.6, 3.6, 1.5], [7, 3, 1.3], [5.4, 2.4, 1.2], [3.8, 1.8, 1.1], [2.2, 1.2, 1]]; let y = 0;
    const murs = etages.flatMap(([l, e, h], i) => { const q = [bloc(l, h, e, i % 2 ? sable() : p, 0, y, -0.1), bloc(l + 0.16, 0.12, e + 0.16, or(), 0, y + h - 0.06, -0.1), ...repeter(5 - i, (k) => A.croisee(0.36, 0.62, (k - (4 - i) / 2) * 1.45 + (i ? 0 : k < 2 ? -0.4 : k > 2 ? 0.4 : 40), y + h * 0.36, -0.1 + e / 2, { forme: 'arche', cadre: 'or', allumee: true, graine: k + i }))]; y += h; return q; });
    const enseigne = tableau('raindinners', 74, 20, (c) => { c.fillStyle = '#3a1c34'; c.fillRect(0, 0, 74, 20); c.strokeStyle = '#f0c850'; c.lineWidth = 2; c.strokeRect(1, 1, 72, 18); c.fillStyle = '#ffe08a'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('RAIN DINNERS', 37, 13); });
    const croco = groupe(oeuf(0.34, or(), [1.7, 0.8, 0.9], 0, 0.28, 0), oeuf(0.24, or(), [1.8, 0.6, 0.9], 0.72, 0.42, 0), oeuf(0.2, or(), [2.2, 0.5, 0.7], -0.72, 0.2, 0), tourner(oeuf(0.13, couleur('#f6d23c'), [0.8, 2.4, 0.8], 0.52, 0.86, 0), 0, 0, 0.3));
    return groupe(...murs, arche(1.5, 1.05, 0, 0, 1.72, noir()), arche(1.2, 0.95, 0, 0, 1.78, couleur('#7a2434')), poser(enseigne, 0, 2.15, 1.6), ...[-1.15, 1.15].flatMap((x) => [rond(0.16, 0.2, 1.7, blanc(), x, 0, 1.8, 10), boule(0.2, jour(2), x, 1.86, 1.8)]), en(croco, 0, y, -0.1));
  }
  /** Le panneau aux deux fleches : VIP a gauche, PIRATES a droite. Deux cases. */
  function ecriteau_casino() {
    const p = tableau('flechescasino', 60, 34, (c) => { c.fillStyle = '#4a1c30'; c.fillRect(0, 0, 60, 34); c.fillStyle = '#f0c850'; c.fillRect(0, 0, 60, 2); c.fillRect(0, 32, 60, 2); c.fillRect(29, 4, 2, 26); c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('VIP', 15, 13); c.font = 'bold 6px sans-serif'; c.fillText('PIRATES', 45, 12); [[15, -1], [45, 1]].forEach(([x, s]) => { c.fillRect(x - 7, 21, 14, 4); for (let i = 0; i < 6; i++) c.fillRect(x + s * (7 + i) - (s < 0 ? 1 : 0), 17 + i, 1, 12 - 2 * i); }); });
    return groupe(poser(p, 0, 0.64, 0.06), ...[-0.86, 0.86].map((x) => rond(0.05, 0.06, 1.7, or(), x, 0, 0, 8)), ...[-0.86, 0.86].map((x) => boule(0.1, or(), x, 1.76, 0)));
  }
  /** Une table de des, son tapis vert, et une pile de jetons qui rapetisse. Deux cases. */
  const table_des = () => groupe(bloc(1.8, 0.12, 0.84, boisSombre(), 0, 0.62), bloc(1.66, 0.05, 0.7, couleur('#2f7a58'), 0, 0.72), ...[[-0.76, 0.3], [0.76, 0.3], [-0.76, -0.3], [0.76, -0.3]].map(([x, z]) => rond(0.05, 0.07, 0.62, boisSombre(), x, 0, z, 7)), ...repeter(5, (i) => rond(0.08, 0.08, 0.05, i % 2 ? rouge() : blanc(), -0.5, 0.77 + i * 0.05, 0.1, 9)), ...repeter(2, (i) => rond(0.08, 0.08, 0.05, bleu(), -0.28, 0.77 + i * 0.05, 0.16, 9)), tourner(bloc(0.13, 0.13, 0.13, blanc(), 0.3, 0.77, 0.06), 0, 0.5, 0), tourner(bloc(0.13, 0.13, 0.13, blanc(), 0.54, 0.77, -0.08), 0, 0.2, 0));
  /** Les barreaux de granit marin. teinte 1 : la porte est ouverte. Cinq cases. */
  function barreaux_marins({ teinte = 0 }) {
    const m = marin(), barre = (x) => rond(0.07, 0.07, 2.3, m, x, 0, 0, 8), porte = groupe(...[0.1, 0.45, 0.8, 1.15].map((x) => rond(0.07, 0.07, 2, m, x, 0.06, 0, 8)), bloc(1.24, 0.14, 0.12, m, 0.62, 0.94), bloc(1.24, 0.12, 0.12, m, 0.62, 2), bloc(0.26, 0.34, 0.16, or(), 1.1, 0.86, 0.05), bloc(0.06, 0.12, 0.02, noir(), 1.1, 0.96, 0.14));
    return groupe(bloc(5, 0.2, 0.3, m, 0, 2.3), bloc(5, 0.12, 0.26, m, 0, 0), ...[-2.4, -2.05, -1.7, -1.35, -1, -0.65, 0.8, 1.15, 1.5, 1.85, 2.2, 2.45].map(barre), tourner(en(porte, -0.6, 0, 0), 0, teinte ? -1.15 : 0, 0));
  }
  /** Une bete peinte en volume : des boules enfilees, eclairees d'en haut a gauche, en tons trames. formes : [x0, y0, r0, x1, y1, r1, rampe, { avant, ecailles }] ; avant : de combien elle passe devant les autres. */
  function modeler(c, l, h, formes) {
    for (let y = -12; y < h; y++) for (let x = 0; x < l; x++) { // elle peut depasser son repere vers le haut
      let haut = -99, ton = null;
      formes.forEach(([x0, y0, r0, x1, y1, r1, rampe, { avant = 0, ecailles = 0 } = {}]) => {
        const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))), r = r0 + (r1 - r0) * t, u = (x - x0 - dx * t) / r, v = (y - y0 - dy * t) / r, q = 1 - u * u - v * v, z = Math.sqrt(Math.max(0, q)) * r + avant; if (q <= 0 || z <= haut) return; haut = z;
        const rang = Math.floor(y / 4), creux = ecailles && (y % 4 === 0 || (x + (rang % 2) * 3) % ecailles === 0) ? -0.16 : 0, jour = 0.34 - u * 0.16 - v * 0.44 + Math.sqrt(q) * 0.22 + creux, n = rampe.length - 1; ton = q < 0.1 && r > 2.5 ? rampe[0] : rampe[Math.max(0, Math.min(n, Math.round(jour * n + X.BAYER[(y & 3) * 4 + (x & 3)] * 0.7)))];
      }); if (ton) { c.fillStyle = ton; c.fillRect(x, y, 1, 1); }
    }
  }
  const WANI = { peau: ['#0c2c34', '#18484a', '#28685a', '#4a9270', '#86c08c'], ventre: ['#4c7c78', '#84b09c', '#bcd8b4', '#e8f2cc'], banane: ['#8c5c1c', '#cc9428', '#f4c83c', '#ffe870', '#fffac8'], bout: ['#3c2c1c', '#5c4428'], dent: ['#c8d8c8', '#fffff0'] };
  const BAS = 13; // de combien de pixels la bete descend dans la vitre
  /** Le fond du lac, vu de l'interieur : la lumiere qui tombe, des herbes, des bulles, et un Bananawani, sa banane sur la tete. */
  function peindreLac(c, l, h, envers) {
    const d = X.des(envers ? 71 : 53), fond = ['#0c3448', '#124a5e', '#1a6274', '#27808c', '#3ea0a4', '#6cc4bc'], b = X.bruit(91, 5), pave = (t, x, y, a, o) => { c.fillStyle = t; c.fillRect(Math.round(x), Math.round(y), a, o); };
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const rai = Math.max(0, Math.sin((x - y * 0.55) * 0.16 + (envers ? 2 : 0)) * Math.sin((x - y * 0.55) * 0.063 + 1)), v = 0.86 - y / h * 0.86 + (b(x / l, y / h) - 0.5) * 0.24 + rai * 0.34 * (1 - y / h); pave(fond[Math.max(0, Math.min(5, Math.round(v * 5 + X.BAYER[(y & 3) * 4 + (x & 3)] * 0.8)))], x, y, 1, 1); }
    for (let i = 0; i < 17; i++) { const x = d() * l, n = 7 + d() * 17, f = d() * 6; for (let k = 0; k < n; k++) { pave(k > n * 0.6 ? '#3c8c74' : '#1c5c58', x + Math.sin(k * 0.34 + f) * 2, h - 1 - k, k > n - 3 ? 1 : 2, 1); } }
    c.save(); if (envers) { c.translate(l, 0); c.scale(-1, 1); } c.translate(0, BAS); const { peau, ventre, banane, bout, dent } = WANI, E = { ecailles: 6 };
    modeler(c, l, h - BAS, [[66, 33, 4, 71, 45, 3, peau, { avant: -6 }], [38, 36, 4.4, 34, 48, 3, peau, { avant: -6 }], [38, 34, 11, 60, 33, 12.5, peau, E], [40, 40, 8.5, 62, 39.5, 9.6, ventre, { avant: 0.4 }], [38, 35, 10, 22, 31, 6, peau, E], [22, 31, 6, 9, 24, 3, peau, E], [9, 24, 3, 2, 15, 1.2, peau], [60, 32, 11, 76, 29, 9.4, peau, { avant: 1, ecailles: 6 }], [78, 31, 6, 106, 34, 3.6, peau, { avant: 3, ecailles: 7 }], [78, 38, 5, 102, 42, 2.6, ventre, { avant: 1 }], [80, 36, 5, 103, 40, 3, peau, { avant: 0.6 }], [105, 32, 4, 108, 32.5, 3.4, peau, { avant: 4 }], [80, 23, 4.6, 82, 22.6, 4.2, peau, { avant: 7 }], [54, 42, 5, 60, 53, 3.4, peau, { avant: 9 }], [60, 53, 3.2, 66, 54, 2.2, peau, { avant: 9 }], [28, 40, 5, 25, 50, 3.4, peau, { avant: 9 }], [25, 50, 3.2, 30, 53, 2.2, peau, { avant: 9 }],
      [69, 21, 3.4, 68, 14, 5, banane, { avant: 6 }], [68, 14, 5, 71, 6, 4.8, banane, { avant: 6 }], [71, 6, 4.8, 78, 0, 3.4, banane, { avant: 6 }], [78, 0, 3.4, 83, -2.4, 1.9, banane, { avant: 6 }], [84.5, -2.8, 1.4, 86, -3, 1.2, bout, { avant: 7 }]]);
    for (let i = 0; i < 9; i++) { pave(dent[i % 2], 82 + i * 2.6, 37 + i * 0.32, 1, 2); if (i % 2) pave(dent[1], 83 + i * 2.5, 40, 1, 1); } for (let i = 0; i < 12; i++) { const x = 14 + i * 4.2, y = 25.5 - Math.sin((x - 8) / 60 * Math.PI) * 4.4; pave(peau[4], x, y - 2, 1, 2); pave(peau[3], x - 1, y, 3, 1); }
    pave('#fffbe0', 80, 20, 5, 4); pave('#e8b430', 81, 20, 4, 4); pave('#141c20', 83, 20, 1, 4); pave('#ffffff', 81, 20, 1, 1); pave(peau[1], 79, 19, 7, 1); pave('#0c2024', 106, 30, 1, 1); c.restore();
    for (let i = 0; i < 15; i++) { const x = (envers ? 0.04 + d() * 0.5 : 0.46 + d() * 0.5) * l, y = d() * h * 0.8, n = 1 + Math.floor(d() * 3); if (n < 2) { pave('#c8f4f0', x, y, 1, 1); continue; } pave('#8cdcd8', x + 1, y, n, 1); pave('#8cdcd8', x + 1, y + n + 1, n, 1); pave('#8cdcd8', x, y + 1, 1, n); pave('#8cdcd8', x + n + 1, y + 1, 1, n); pave('#ffffff', x + 1, y + 1, 1, 1); }
    c.globalAlpha = 0.13; [[0.16, 13], [0.3, 4], [0.72, 9]].forEach(([u, e]) => { for (let y = 0; y < h; y++) pave('#e8fff8', u * l + (h - y) * 0.5, y, e, 1); }); c.globalAlpha = 1;
  }
  /** La vitre du lac : l'eau, ses rais de lumiere, et un Bananawani qui passe. teinte 1 : il regarde de l'autre cote. Quatre cases. */
  function vitre_lac({ teinte = 0 }) {
    const L = 128, H = 74, vue = poser(tableau('vitrelac3' + teinte, L, H, (c) => peindreLac(c, L, H, teinte % 2 === 1)), 0, 0.08, 0.03), m = marin();
    return groupe(vue, ...[-1.98, 0, 1.98].map((x) => bloc(0.1, 2.36, 0.12, m, x, 0.1, 0.04)), bloc(4.1, 0.16, 0.2, m, 0, 0.06, 0.04), bloc(4.1, 0.16, 0.2, m, 0, 2.34, 0.04), ...[-1.98, 0, 1.98].flatMap((x) => [0.4, 1.2, 2].map((y) => boule(0.035, or(), x, y, 0.11))));
  }
  /** Une grosse serrure a trois crans, au bout de sa chaine. */
  const serrure_cage = () => groupe(bloc(0.5, 0.6, 0.22, or(), 0, 0.5), bloc(0.4, 0.5, 0.04, couleur('#b8862c'), 0, 0.55, 0.12), rond(0.07, 0.07, 0.03, noir(), 0, 0.84, 0.14, 10), bloc(0.06, 0.2, 0.02, noir(), 0, 0.62, 0.15), tube('anse_cage', [[-0.17, 1.08, 0], [-0.15, 1.34, 0], [0, 1.44, 0], [0.15, 1.34, 0], [0.17, 1.08, 0]], 0.05, fer()), rond(0.05, 0.07, 0.5, marin(), 0, 0, 0, 8));

  // --- Alubarna --------------------------------------------------------------------------------------
  /** Le palais : un grand corps de pierre, trois domes d'or, quatre minarets et un perron. Douze cases sur quatre. */
  function palais_alubarna() {
    const p = pierre(), s = sable(), minaret = (x, z, h) => groupe(rond(0.42, 0.52, h, p, x, 0, z, 12), rond(0.62, 0.5, 0.2, blanc(), x, h * 0.7, z, 12), rond(0.58, 0.46, 0.18, blanc(), x, h, z, 12), dome(x, h + 0.16, z, 0.44), ...[0.3, 0.55].map((k) => A.croisee(0.2, 0.46, x, h * k, z + 0.5 - k * 0.1, { forme: 'arche', cadre: 'gres' })));
    const fenetre = (x, y, z, a = 1) => A.croisee(0.46 * a, 0.86 * a, x, y, z, { forme: 'arche', cadre: 'gres', graine: Math.round(x * 3 + 9) }), creneaux = repeter(12, (i) => bloc(0.46, 0.3, 0.34, i % 2 ? blanc() : s, -5.05 + i * 0.92, 3.1, 1.28));
    return groupe(bloc(11, 3.1, 2.8, p, 0, 0, 0), bloc(11.2, 0.16, 3, blanc(), 0, 2.94, 0), ...creneaux, bloc(6.6, 1.5, 2.2, s, 0, 3.1, -0.3), bloc(6.8, 0.14, 2.4, blanc(), 0, 4.56, -0.3), bloc(2.6, 0.5, 2, blanc(), 0, 4.66, -0.3), dome(0, 5.1, -0.3, 1.14), dome(-2.4, 4.7, -0.3, 0.72), dome(2.4, 4.7, -0.3, 0.72), minaret(-5.4, 1, 5), minaret(5.4, 1, 5), minaret(-3.7, -0.9, 6.2), minaret(3.7, -0.9, 6.2),
      bloc(3.2, 3.5, 0.5, s, 0, 0, 1.4), bloc(3.4, 0.18, 0.66, blanc(), 0, 3.46, 1.4), arche(1.9, 1.7, 0, 0, 1.64, or()), arche(1.6, 1.6, 0, 0, 1.7, boisSombre()), bloc(0.05, 2.3, 0.04, noir(), 0, 0, 1.82), ...[-0.18, 0.18].map((x) => boule(0.07, or(), x, 1.1, 1.84)), bloc(4, 0.16, 0.5, blanc(), 0, 0, 1.9), ...[-4.3, -3.1, -2.2, 2.2, 3.1, 4.3].map((x) => fenetre(x, 1.3, 1.42)), ...[-2.4, -1.2, 1.2, 2.4].map((x) => fenetre(x, 3.45, 0.82, 0.8)), ...[-1.35, 1.35].map((x) => tourner(bloc(0.5, 1.7, 0.04, x < 0 ? bleu() : rouge(), x, 1.6, 1.68), 0, 0, 0)));
  }
  /** La tour de l'horloge : quatre cadrans et une cachette derriere le plus grand. Deux cases sur deux. */
  function tour_horloge() {
    const cadran = tableau('cadranala', 34, 34, (c) => { c.fillStyle = '#cca672'; c.fillRect(0, 0, 34, 34); c.fillStyle = '#e0b04a'; c.beginPath(); c.arc(17, 17, 17, 0, 7); c.fill(); c.fillStyle = '#fbf4e0'; c.beginPath(); c.arc(17, 17, 14, 0, 7); c.fill(); c.fillStyle = '#3a2a30'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(Math.round(17 + Math.sin(a) * 11.5) - 1, Math.round(17 - Math.cos(a) * 11.5) - 1, 2, i % 3 ? 2 : 3); } c.strokeStyle = '#3a2a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(17, 17); c.lineTo(22, 23); c.moveTo(17, 17); c.lineTo(17, 26); c.stroke(); });
    const p = pierre(), s = sable(); const face = poser(cadran, 0, 5.1, 0.82); face.scale.set(1.35, 1.35, 1);
    return groupe(bloc(1.9, 0.5, 1.9, grise()), bloc(1.5, 6.2, 1.5, p, 0, 0.4), ...[1.7, 3.3].map((y) => bloc(1.66, 0.14, 1.66, blanc(), 0, y)), bloc(1.76, 0.2, 1.76, blanc(), 0, 6.5), ...[[-0.62, 0.62], [0.62, 0.62], [-0.62, -0.62], [0.62, -0.62]].map(([x, z]) => rond(0.1, 0.12, 1, s, x, 6.7, z, 8)), bloc(1.7, 0.18, 1.7, blanc(), 0, 7.7), dome(0, 7.86, 0, 0.72), rond(0.16, 0.34, 0.42, or(), 0, 6.96, 0, 12), face, arche(0.56, 0.8, 0, 0.5, 0.72, boisSombre()), ...[2.2, 3.8].map((y) => A.croisee(0.3, 0.6, 0, y, 0.75, { forme: 'arche', cadre: 'gres' })));
  }
  /** Un indice : 0, un cratere de tir ; 1, une trainee de poudre et une charrette ; 2, un plan a la craie. */
  function indice_bombe({ teinte = 0 }) {
    if (teinte === 1) return groupe(bloc(0.9, 0.1, 0.56, bois(), 0, 0.36), bloc(0.9, 0.2, 0.05, bois(), 0, 0.46, 0.26), bloc(0.9, 0.2, 0.05, bois(), 0, 0.46, -0.26), ...[-0.3, 0.3].map((z) => tourner(rond(0.24, 0.24, 0.07, boisSombre(), -0.1, 0.24, z, 12), Math.PI / 2, 0, 0)), tourner(bloc(0.7, 0.05, 0.05, boisSombre(), 0.72, 0.24), 0, 0, -0.32), ...repeter(7, (i) => oeuf(0.06, noir(), [1.4, 0.3, 1], 0.3 + i * 0.13 - 0.4, 0.02, 0.48 + Math.sin(i) * 0.04)));
    if (teinte === 2) return groupe(poser(tourner(tableau('plancraie', 40, 26, (c) => { c.fillStyle = '#5c5248'; c.fillRect(0, 0, 40, 26); c.strokeStyle = '#f4ecd8'; c.lineWidth = 1; c.strokeRect(3.5, 3.5, 12, 8); c.strokeRect(20.5, 5.5, 8, 6); c.beginPath(); c.moveTo(4, 18); c.lineTo(34, 18); c.moveTo(18, 4); c.lineTo(18, 22); c.stroke(); c.strokeStyle = '#d8443a'; c.lineWidth = 2; c.beginPath(); c.arc(32, 11, 5, 0, 7); c.stroke(); }), -Math.PI / 2, 0, 0), 0, 0.03, 0.42), rond(0.04, 0.04, 0.16, blanc(), 0.4, 0.04, 0.4, 7), oeuf(0.09, rouge(), [1, 0.9, 1], -0.44, 0.08, 0.38));
    return groupe(oeuf(0.6, noir(), [1.1, 0.07, 0.9], 0, 0.02, 0), ...repeter(9, (i) => { const a = i / 9 * Math.PI * 2; return tourner(oeuf(0.14, grise(), [1.2, 0.8, 0.9], Math.sin(a) * 0.6, 0.06, Math.cos(a) * 0.48), 0, a, 0.3); }), oeuf(0.12, couleur('#4a4650'), [1, 1, 1], 0.1, 0.07, 0));
  }
  /** Une cape posee sur un canard. On ne voit que le bec et les pattes, et ca suffit. */
  function cape_canard() {
    const cape = couleur('#6a5a48'); return groupe(oeuf(0.42, cape, [1.05, 1.05, 0.95], 0, 0.46, 0), oeuf(0.26, cape, [1, 1.1, 1], 0.08, 0.98, 0.02), rond(0.42, 0.52, 0.34, cape, 0, 0.1, 0, 12), tourner(oeuf(0.13, couleur('#f0a83c'), [1.7, 0.5, 1], 0.36, 0.92, 0.12), 0, -0.4, -0.05), ...[-0.14, 0.18].map((x) => oeuf(0.11, couleur('#e8953a'), [1, 0.4, 1.5], x, 0.05, 0.42)), boule(0.05, or(), 0.12, 0.74, 0.34), oeuf(0.035, noir(), [1, 1.3, 0.6], 0.2, 1.04, 0.24));
  }
  /** Le relais des canards : un porche, une auge, et une selle a rayures. */
  const relais_canards = () => groupe(...[-0.62, 0.62].map((x) => rond(0.08, 0.1, 1.9, boisSombre(), x, 0, -0.1, 8)), tourner(bloc(1.7, 0.08, 0.9, surface('rayures', ['#33607f', '#4a80a0', '#f0dcae', '#fff4d4'], 178), 0, 1.9, 0.02), 0.2, 0, 0), poser(tableau('canardenseigne', 24, 18, (c) => { c.fillStyle = '#f8ecd0'; c.fillRect(0, 0, 24, 18); c.fillStyle = '#e8c040'; c.fillRect(6, 7, 10, 6); c.fillRect(13, 4, 5, 6); c.fillStyle = '#e8853a'; c.fillRect(18, 6, 4, 2); c.fillRect(8, 13, 2, 3); c.fillRect(12, 13, 2, 3); c.fillStyle = '#23202a'; c.fillRect(15, 5, 1, 2); }), 0, 1.22, 0.12), bloc(0.7, 0.2, 0.3, bois(), 0.3, 0, 0.3), oeuf(0.26, rouge(), [1.2, 0.6, 0.9], -0.36, 0.3, 0.2));

  // --- le desert et ses morts ---------------------------------------------------------------------------
  /** Une fontaine a trois vasques, sans une goutte. Deux cases sur deux. */
  const fontaine_seche = () => groupe(rond(0.98, 1.04, 0.42, grise(), 0, 0, 0, 16), rond(0.82, 0.82, 0.03, couleur('#d8b47c'), 0, 0.42, 0, 16), rond(0.14, 0.2, 1.2, grise(), 0, 0.3, 0, 10), rond(0.52, 0.2, 0.2, grise(), 0, 0.94, 0, 14), rond(0.3, 0.12, 0.16, grise(), 0, 1.44, 0, 12), oeuf(0.5, sable(), [1.2, 0.36, 0.7], 0.42, 0.4, 0.42), boule(0.12, or(), 0, 1.68, 0), tourner(bloc(0.5, 0.08, 0.1, grise(), -0.86, 0.02, 0.86), 0, 0.6, 0));
  /** Un arbre qui n'a plus que ses os. teinte 1 : plus petit, penche. */
  function arbre_sec({ teinte = 0 }) {
    const m = os(), k = teinte ? 0.72 : 1, g = groupe(tube('sectronc', [[0, 0, 0], [0.06, 0.7, 0], [-0.04, 1.4, 0.04], [0.1, 2.1, 0]], [0.17, 0.13, 0.1, 0.05], m), tube('secb1', [[0, 1, 0], [0.42, 1.4, 0.1], [0.62, 1.86, 0.14]], [0.07, 0.05, 0.02], m), tube('secb2', [[-0.02, 1.3, 0], [-0.4, 1.66, -0.06], [-0.76, 1.74, -0.1]], [0.07, 0.045, 0.02], m), tube('secb3', [[0.02, 1.62, 0], [-0.2, 2.06, 0.1]], [0.05, 0.02], m), oeuf(0.34, sable(), [1.4, 0.3, 1], 0.06, 0.02, 0.06));
    g.scale.setScalar(k); if (teinte) g.rotation.z = 0.16; return groupe(g);
  }
  /** Une colonne. teinte 1 : cassee, son morceau par terre. */
  function colonne({ teinte = 0 }) {
    const m = grise(), h = teinte ? 1.1 : 2.5; return groupe(bloc(0.74, 0.2, 0.74, m), rond(0.24, 0.28, h, m, 0, 0.18, 0, 12), ...(teinte ? [tourner(rond(0.24, 0.24, 0.8, m, 0.62, 0.22, 0.34, 12), Math.PI / 2, 0, 0.5), ...[[-0.34, 0.24, 0.17, 1], [-0.12, 0.42, 0.11, 4], [0.24, -0.34, 0.12, 2]].map(([x, z, k, s]) => roc(k, m, [1.3, 0.8, 1], x, 0, z, s))] : [rond(0.36, 0.25, 0.16, m, 0, h + 0.14, 0, 12), bloc(0.76, 0.18, 0.76, m, 0, h + 0.3)]));
  }
  /** Un trou creuse a la pelle, et le tas qui essaie d'y retourner. */
  const trou_yuba = () => groupe(oeuf(0.44, couleur('#8a5c34'), [1.1, 0.08, 0.9], -0.1, 0.02, 0.06), oeuf(0.3, couleur('#5f3c22'), [1.1, 0.1, 0.9], -0.1, 0.03, 0.06), amas('tasyuba', [[0.32, 0.5, 0.08, -0.16, 1.2, 0.8, 1], [0.22, 0.3, 0.04, -0.36, 1.2, 0.7, 1]], sable()), tourner(groupe(rond(0.03, 0.03, 1.1, boisSombre(), 0, 0.2, 0, 6), bloc(0.22, 0.28, 0.04, fer(), 0, -0.04)), 0.12, 0, -0.34));
  /** Le feu de la nuit de Yuba : quatre pierres, trois braises, une theiere. */
  function foyer_nuit() { const f = groupe(...repeter(7, (i) => { const a = i / 7 * Math.PI * 2; return oeuf(0.13, grise(), [1.2, 0.8, 1], Math.sin(a) * 0.42, 0.06, Math.cos(a) * 0.36); }), ...[0, 1, 2].map((i) => tourner(rond(0.05, 0.06, 0.6, boisSombre(), 0, 0.06, 0, 6), 1.25, i * 2.1, 0)), poser(FEUX3D.flamme(0.92, 2), 0, 0.1, 0.02), rond(0.1, 0.13, 0.18, couleur('#4a4650'), 0.5, 0, 0.36, 9)); f.userData.fumee = [0, 0.7, 0]; return f; }
  /** La gourde de Toto, posee sur une pierre plate. */
  const gourde_toto = () => groupe(oeuf(0.4, grise(), [1.2, 0.5, 1], 0, 0.1, 0), oeuf(0.2, couleur('#a8683a'), [1, 1.1, 0.8], 0, 0.48, 0), rond(0.05, 0.07, 0.14, couleur('#7a4826'), 0, 0.66, 0, 8), rond(0.055, 0.055, 0.06, or(), 0, 0.8, 0, 8), tube('sangleyuba', [[-0.16, 0.6, 0.02], [-0.3, 0.42, 0.14], [-0.16, 0.3, 0.2]], 0.022, rouge()));
  /** L'etal de la parfumeuse : un auvent raye, des flacons de toutes les couleurs. Deux cases. */
  const etal_parfum = () => groupe(bloc(1.8, 0.62, 0.7, bois(), 0, 0, 0), bloc(1.9, 0.07, 0.8, blanc(), 0, 0.62, 0), ...[-0.88, 0.88].map((x) => rond(0.045, 0.045, 1.9, boisSombre(), x, 0, -0.34, 7)), tourner(bloc(2.1, 0.06, 1, surface('rayures', ['#a83c68', '#d0608c', '#f8e4c8', '#fff4e0'], 179), 0, 1.86, 0.02), 0.26, 0, 0), ...['#e86a8c', '#f0c040', '#58b0a8', '#8a6ac8', '#f08a4a', '#6a9ad8'].flatMap((t, i) => [rond(0.07, 0.09, 0.2 + (i % 3) * 0.05, lueur(t, 0.5), -0.72 + i * 0.29, 0.69, (i % 2) * 0.2 - 0.06, 8), boule(0.045, or(), -0.72 + i * 0.29, 0.93 + (i % 3) * 0.05, (i % 2) * 0.2 - 0.06)]));
  /** Une felouque, voile rouge, amarree a son piquet. */
  const felouque = () => groupe(oeuf(0.62, bois(), [0.8, 0.42, 1.5], 0, 0.14, 0), oeuf(0.5, couleur('#5a3a24'), [0.78, 0.2, 1.46], 0, 0.36, 0), rond(0.04, 0.05, 2.2, boisSombre(), 0, 0.2, -0.1, 7), tourner(rond(0.03, 0.03, 2.1, boisSombre(), -0.5, 0.86, -0.06, 6), 0, 0, -0.6), ...repeter(7, (i) => bloc(0.16 + (6 - i) * 0.15, 0.2, 0.03, i % 2 ? rouge() : blanc(), 0.12 + i * 0.03, 0.62 + i * 0.21, -0.04)), rond(0.05, 0.06, 0.7, boisSombre(), 0.6, 0, 0.6, 7));
  /** Seize signes anciens, dessines pour nous : cinq pixels sur six, un nombre par rang. */
  const SIGNES = [[31, 16, 22, 18, 30, 0], [4, 31, 4, 14, 21, 0], [17, 31, 17, 10, 4, 0], [31, 1, 15, 8, 31, 0], [14, 17, 21, 17, 14, 0], [28, 4, 31, 16, 23, 0], [21, 21, 31, 4, 4, 0], [31, 10, 10, 27, 0, 31], [16, 30, 2, 30, 16, 31], [4, 10, 17, 31, 4, 4], [31, 17, 23, 16, 31, 0], [9, 15, 8, 31, 2, 2], [31, 4, 12, 20, 31, 0], [17, 10, 31, 10, 17, 0], [30, 18, 31, 9, 15, 0], [1, 31, 16, 31, 4, 4]];
  /** Une face gravee : la pierre, un double cadre, une spirale a chaque coin, et des lignes de signes creuses, un reflet dessous. tons : [ombre, pierre, clair, signe, reflet]. */
  function graver(c, L, H, [ombre, pierre, clair, signe, reflet], graine) {
    const d = X.des(graine), gros = X.bruit(graine, 5), fin = X.bruit(graine + 1, 26), px = (t, x, y, l = 1, h = 1) => { c.fillStyle = t; c.fillRect(x, y, l, h); }, creuser = (x, y, l, h) => { px(reflet, x + 1, y + 1, l, h); px(signe, x, y, l, h); };
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const v = 0.5 + gros(x / L, y / H) * 0.7 + fin(x / L, y / H) * 0.5 + ((x + y * 2) % 4) * 0.05 - 0.08; px(v < 0.34 ? ombre : v > 0.74 ? clair : pierre, x, y); }
    [4, 7].forEach((m) => { creuser(m, m, L - 2 * m, 1); creuser(m, H - m - 1, L - 2 * m, 1); creuser(m, m, 1, H - 2 * m); creuser(L - m - 1, m, 1, H - 2 * m); });
    [[10, 10, 1, 1], [L - 11, 10, -1, 1], [10, H - 11, 1, -1], [L - 11, H - 11, -1, -1]].forEach(([x0, y0, sx, sy]) => [[0, 0, 8, 1], [7, 0, 1, 8], [0, 7, 8, 1], [0, 3, 1, 5], [0, 3, 5, 1], [4, 3, 1, 3]].forEach(([x, y, l, h]) => creuser(Math.min(x0 + sx * x, x0 + sx * (x + l - 1)), Math.min(y0 + sy * y, y0 + sy * (y + h - 1)), l, h)));
    for (let y = 12, rang = 0; y < H - 14; y += 9, rang++) { const large = rang === 0 || y > H - 23 ? 11 : 0; for (let x = 11 + large; x < L - 15 - large; x += 7) { if (d() < 0.07) continue; SIGNES[Math.floor(d() * 16)].forEach((n, j) => { for (let i = 0; i < 5; i++) if (n >> (4 - i) & 1) { px(reflet, x + i + 1, y + j + 1); } }); } }
    const e = X.des(graine); for (let y = 12, rang = 0; y < H - 14; y += 9, rang++) { const large = rang === 0 || y > H - 23 ? 11 : 0; for (let x = 11 + large; x < L - 15 - large; x += 7) { if (e() < 0.07) continue; SIGNES[Math.floor(e() * 16)].forEach((n, j) => { for (let i = 0; i < 5; i++) if (n >> (4 - i) & 1) px(signe, x + i, y + j); }); } }
  }
  /** Une pierre gravee : un cube de cote l, h, p, ses signes devant et sur les flancs. rouge : l'une des quatre qui montrent le chemin. */
  function pierre_gravee(l, h, p, rouge = false) {
    const tons = rouge ? ['#842420', '#a4322a', '#bc4638', '#4c0e12', '#dc7058'] : ['#232b3a', '#2f3a4c', '#3f4c60', '#9cb4c6', '#141a26'], nom = rouge ? 'rouge' : 'noire', bloc3 = surface('lisse', tons.slice(0, 3).concat(rouge ? '#d86850' : '#5c6c80'), rouge ? 608 : 609), face = (cle, large, graine) => tableau(`gravee${nom}${cle}`, Math.round(large * 32), Math.round(h * 32), (c) => graver(c, Math.round(large * 32), Math.round(h * 32), tons, graine));
    const devant = face('d', l, 71), gauche = face('g', p, 73), droite = face('r', p, 79); devant.position.z = p / 2 + 0.012; gauche.position.x = -l / 2 - 0.012; gauche.rotation.y = -Math.PI / 2; droite.position.x = l / 2 + 0.012; droite.rotation.y = Math.PI / 2; return groupe(bloc(l, h, p, bloc3, 0, 0, 0), bloc(l + 0.08, 0.1, p + 0.08, bloc3, 0, h - 0.04, 0), devant, gauche, droite);
  }
  /** Le Poneglyphe : un cube noir et ses signes. Trois cases. */
  const poneglyphe = () => groupe(bloc(3, 0.24, 1.3, grise()), poser(pierre_gravee(2.5, 2.6, 1.2), 0, 0.22, 0));
  /** L'escalier du tombeau, entre deux chacals de pierre. */
  const entree_tombeau = () => groupe(bloc(1.6, 0.1, 1.1, noir(), 0, 0, 0), ...repeter(4, (i) => bloc(1.1, 0.06, 0.2, grise(), 0, 0.1 - i * 0.02, 0.4 - i * 0.24)), bloc(0.3, 1.7, 0.5, pierre(), -0.76, 0, -0.3), bloc(0.3, 1.7, 0.5, pierre(), 0.76, 0, -0.3), bloc(2, 0.34, 0.6, pierre(), 0, 1.7, -0.3), bloc(1.2, 1.7, 0.1, noir(), 0, 0, -0.42), bloc(2.1, 0.08, 0.68, or(), 0, 2.02, -0.3), ...[-0.8, 0.8].flatMap((x) => [oeuf(0.2, grise(), [0.9, 1.5, 1], x, 0.34, 0.34), oeuf(0.14, grise(), [0.9, 1, 1.5], x, 0.76, 0.42), ...[-0.07, 0.07].map((d) => rond(0.01, 0.05, 0.22, grise(), x + d, 0.86, 0.34, 5))]));

  return { rain_dinners, ecriteau_casino, table_des, barreaux_marins, vitre_lac, serrure_cage, palais_alubarna, tour_horloge, indice_bombe, cape_canard, relais_canards, fontaine_seche, arbre_sec, colonne, trou_yuba, foyer_nuit, gourde_toto, etal_parfum, felouque, poneglyphe, pierre_gravee, entree_tombeau };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
