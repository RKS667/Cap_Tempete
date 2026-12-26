// Reperes de Jaya (modeles originaux, d'apres les lieux du manga) : un chateau qui n'a qu'une face, un radeau de geants, et une mer qui se met debout.
var REPERES_BOURGS16 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D, NAVIRES) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, boyau } = B, { surface } = LOGIS, { tourner } = A, { tableau } = MOBILIER, { oeuf } = DECOUPE3D;
  const tube = (cle, points, r, m, cotes = 7) => maille(`tubejaya${cle}`, () => boyau(points, r, cotes), m), repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const or = () => couleur('#e8b840'), noir = () => couleur('#23202a'), blanc = () => couleur('#f8f2e2'), rouge = () => couleur('#b8403a'), papier = () => couleur('#ecdcb0');
  const planches = () => surface('planche', ['#6a4c34', '#866244', '#a47c58', '#c49c74'], 181), tronc = () => surface('planche', ['#4a3626', '#664c34', '#846648', '#a48460'], 182);

  // --- la cote de Cricket ------------------------------------------------------------------------------
  /** Le chateau de Cricket : trois tours et un donjon, peints sur des planches. Derriere, une moitie de maison. Huit cases sur deux ; la porte est a la quatrieme. */
  function facade_chateau() {
    const l = 184, h = 118, face = tableau('chateaujaya', l, h, (c) => {
      c.clearRect(0, 0, l, h); const mur = '#c8c0ac', ombre = '#9c9484', clair = '#e4dcc8', joint = '#aca490';
      const pan = (x, y, w) => { c.fillStyle = mur; c.fillRect(x, y, w, h - y); c.fillStyle = clair; c.fillRect(x, y, 3, h - y); c.fillStyle = ombre; c.fillRect(x + w - 4, y, 4, h - y); c.fillStyle = joint; for (let v = y + 6; v < h; v += 7) for (let u = x + 3 + (v % 2 ? 5 : 0); u < x + w - 5; u += 11) c.fillRect(u, v, 6, 1); };
      const creneaux = (x, y, w) => { c.fillStyle = mur; for (let u = x; u < x + w - 3; u += 9) c.fillRect(u, y - 6, 5, 6); }, toit = (x, y, w, t) => { for (let k = 0; k < t; k++) { const d = Math.round(k / t * (w / 2)); c.fillStyle = k % 5 === 4 ? '#7a2c2c' : '#a8443c'; c.fillRect(x + w / 2 - d - 1, y - t + k, d * 2 + 2, 1); } };
      const baie = (x, y) => { c.fillStyle = '#2c3a58'; c.fillRect(x, y, 6, 10); c.fillStyle = '#5c7ca4'; c.fillRect(x, y, 2, 10); };
      pan(12, 54, 160); creneaux(12, 54, 160); pan(64, 30, 56); creneaux(64, 30, 56); [[0, 40], [156, 40]].forEach(([x, y]) => { pan(x, y, 28); toit(x - 2, y, 32, 26); }); toit(74, 24, 36, 24);
      [[10, 56], [166, 56], [40, 70], [136, 70], [76, 42], [102, 42]].forEach(([x, y]) => baie(x, y)); c.fillStyle = '#6a4630'; c.fillRect(82, 86, 22, 32); c.fillStyle = '#8c6040'; c.fillRect(84, 88, 8, 30); c.fillRect(94, 88, 8, 30); c.fillStyle = '#e0b050'; c.fillRect(91, 104, 3, 3);
    }, true);
    const f = poser(face, 0, 0, 0.72); const maison = groupe(bloc(5.2, 1.9, 1.1, planches(), 0, 0, -0.1), tourner(bloc(5.6, 0.12, 1.3, surface('chaume', ['#7a5a30', '#9c7840', '#bc9854', '#dcbc78'], 183), 0, 1.9, -0.14), 0.1, 0, 0), rond(0.2, 0.22, 0.9, couleur('#8a5a4a'), 1.9, 1.9, -0.2, 8));
    return groupe(f, maison, ...[-2.6, -1.2, 1.2, 2.6].map((x) => tourner(bloc(0.12, 2, 0.12, boisSombre(), x, 0, 0.1), 0.2, 0, 0)), rond(0.03, 0.03, 0.9, boisSombre(), 0, 3.6, 0.7, 6), bloc(0.6, 0.34, 0.03, rouge(), 0.32, 4.1, 0.7));
  }
  /** Les cloches et l'oiseau d'or, sur leur etagere. */
  function lingots_noland() {
    const cloche = (x) => groupe(rond(0.05, 0.13, 0.2, or(), x, 0.78, 0, 10), boule(0.045, or(), x, 1.01, 0), boule(0.03, couleur('#a87820'), x, 0.76, 0)), oiseau = groupe(oeuf(0.13, or(), [0.9, 1, 0.8], 0.3, 0.9, 0), oeuf(0.09, or(), [1, 1, 0.9], 0.36, 1.1, 0), tourner(rond(0.005, 0.045, 0.2, or(), 0.46, 1.06, 0, 6), 0, 0, -1.6));
    return groupe(bloc(1, 0.72, 0.42, planches()), bloc(1.1, 0.06, 0.5, bois(), 0, 0.72, 0), cloche(-0.36), cloche(-0.12), cloche(0.1), oiseau);
  }
  /** Le radeau de Barbe Noire : des troncs enormes, une cabane, trois cranes. Quatre cases sur deux. */
  function radeau_teach() {
    const pavillon = DRAPEAUX3D.peint('teachjaya', 40, 26, (c) => { c.fillStyle = '#1c1a22'; c.fillRect(0, 0, 40, 26); c.fillStyle = '#f0ece0'; for (const x of [10, 20, 30]) { c.fillRect(x - 3, 8, 7, 6); c.fillRect(x - 2, 14, 5, 3); c.fillStyle = '#1c1a22'; c.fillRect(x - 2, 10, 2, 2); c.fillRect(x + 1, 10, 2, 2); c.fillStyle = '#f0ece0'; } c.fillRect(6, 19, 28, 2); });
    return groupe(...repeter(6, (i) => { const t = rond(0.17, 0.19, 3.8, tronc(), 0, 0, 0, 9); t.rotation.z = Math.PI / 2; t.position.set(1.9, 0.06, -0.78 + i * 0.31); return t; }), ...[-1.3, 0, 1.3].map((x) => bloc(0.16, 0.12, 1.9, boisSombre(), x, 0.2, 0)), bloc(1.2, 0.8, 0.9, planches(), 0.9, 0.26, -0.2), tourner(bloc(1.44, 0.08, 1.16, surface('chaume', ['#5a4a30', '#786440', '#98805a', '#b8a078'], 184), 0.9, 1.06, -0.2), 0, 0, 0.12), rond(0.07, 0.09, 3.2, boisSombre(), -0.5, 0.2, 0, 8), poser(pavillon, -0.44, 2.3, 0), rond(0.14, 0.14, 0.3, bois(), -1.4, 0.26, 0.4, 9));
  }

  // --- la foret, la ville ------------------------------------------------------------------------------
  const souche_geante = () => groupe(rond(0.62, 0.8, 0.7, tronc(), 0, 0, 0, 12), rond(0.56, 0.56, 0.03, couleur('#c8a878'), 0, 0.7, 0, 12), rond(0.3, 0.3, 0.035, couleur('#a88458'), 0, 0.7, 0, 10), ...[0.4, 2.2, 4.1].map((a) => tourner(oeuf(0.26, tronc(), [1.7, 0.5, 0.6], Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8), 0, -a, 0)), oeuf(0.12, couleur('#c86a4a'), [1, 0.5, 1], 0.5, 0.76, 0.3));
  /** Une page de journal vieille de quatre cents ans, sous une pierre. */
  const page_noland = () => groupe(tourner(bloc(0.5, 0.03, 0.62, papier(), 0, 0.02, 0), 0, 0.3, 0), tourner(bloc(0.34, 0.01, 0.03, couleur('#7a5a3a'), 0, 0.055, -0.14), 0, 0.3, 0), tourner(bloc(0.3, 0.01, 0.03, couleur('#7a5a3a'), 0, 0.055, 0), 0, 0.3, 0), oeuf(0.1, couleur('#8a8478'), [1.2, 0.7, 1], 0.1, 0.1, 0.18), poser(boule(0.04, lueur('#ffe8a0', 1.8)), 0, 0.5, 0));
  /** Une plume de l'oiseau du Sud, plantee, la pointe vers le sud. */
  const plume_sud = () => groupe(tourner(groupe(rond(0.012, 0.02, 1.1, blanc(), 0, 0, 0, 6), oeuf(0.13, couleur('#2f5a8c'), [0.9, 3, 0.25], 0, 0.7, 0), oeuf(0.08, couleur('#c8483a'), [0.9, 2, 0.35], 0, 1.02, 0)), 0.45, 0, 0.12), poser(boule(0.04, lueur('#ffe8a0', 1.8)), 0, 1.3, 0.3));
  /** Le plat de Meme, sur un tonneau. */
  const plat_tarte = () => groupe(K.tonneau(), rond(0.36, 0.28, 0.08, couleur('#d8e4ec'), 0, 0.84, 0, 14), rond(0.3, 0.3, 0.02, couleur('#c8864a'), 0, 0.91, 0, 14), ...repeter(5, (i) => boule(0.045, couleur('#b8243a'), Math.cos(i * 1.26) * 0.17, 0.94, Math.sin(i * 1.26) * 0.17)));

  // --- le courant ----------------------------------------------------------------------------------------
  /** Le courant ascendant : la mer debout. Une colonne d'eau qui s'evase, des nappes plus claires qui montent en vis, et des paquets d'ecume qui en debordent partout. */
  function courant_ciel() {
    const ECUME = ['#7cb4cc', '#acd8e8', '#d8f0f6', '#f6fdff', '#ffffff'], PROFIL = [[5.4, 0], [3.7, 1.1], [2.9, 3], [2.6, 7], [2.8, 12], [3.4, 18], [4.8, 26]], TOUR = Math.PI * 2, rayon = (y) => { const i = Math.max(1, PROFIL.findIndex(([, h]) => h >= y)), [a, b] = PROFIL[i - 1], [c, d] = PROFIL[i], t = (y - b) / (d - b); return a + (c - a) * t * t * (3 - 2 * t); };
    const pied = AMAS3D.nuage(repeter(30, (i) => { const a = i * 2.4, r = 4.6 + (i % 4) * 0.62; return [1.15 - (i % 4) * 0.17, Math.cos(a) * r, 0.1 + (i * 7 % 5) * 0.2 * (1.4 - (i % 4) * 0.3), Math.sin(a) * r * 0.9, 0.72]; }), ECUME, 0.74);
    // des paquets d'ecume arraches aux bourrelets, plus petits a mesure qu'ils montent
    const flocons = repeter(30, (i) => { const y = 0.9 + i * 0.8, a = i * 2.4, r = rayon(y) * 1.03, k = 0.42 - (i % 4) * 0.06, q = AMAS3D.nuage(repeter(5, (j) => [k * (1 - j * 0.13), (j - 2) * k * 0.5, j * k * 0.85, (j % 2) * k * 0.4, 0.95]), ECUME, 0.74); q.position.set(Math.cos(a) * r, y, Math.sin(a) * r); return q; });
    const jets = repeter(16, (i) => { const a = i / 16 * TOUR + 0.2, y = 2.2 + (i * 5 % 7) * 0.7, r = rayon(y), l = 3 + (i % 3) * 1.1; return EAUX3D.filet([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * (r + l), -0.2, Math.sin(a) * (r + l) * 0.9], 1.1 + (i % 4) * 0.7, 0.11 + (i % 3) * 0.05); });
    return groupe(EAUX3D.trombe(PROFIL, { lobes: 6, tours: 0.9, creux: 0.15 }), pied, ...flocons, ...jets);
  }
  /** Un galion de deux cents ans, tombe du ciel, le nez dans l'eau. */
  const galion_brise = () => groupe(tourner(NAVIRES.galion_krieg({ teinte: 1 }), 0.16, 0.5, -0.5));

  return { facade_chateau, lingots_noland, radeau_teach, souche_geante, page_noland, plume_sud, plat_tarte, courant_ciel, galion_brise };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D, REPERES_BOURGS11);
