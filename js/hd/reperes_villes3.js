// Les monuments des grandes villes, suite. Water Seven : la grande fontaine, ses chutes, les portes numerotees des chantiers. Sabaody : la galerie du bosquet 30, le tronc raye, le ballon de savon. Globale REPERES_VILLES3.
var REPERES_VILLES3 = (function (T, K, B, LOGIS, A, M, R, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { rond, boule, poser } = B, { surface, corpsDe, hauteurDe } = LOGIS, { tube, tour, tourner, bague } = A, { serie, ligne } = M, TOUR = Math.PI * 2;
  const pale = () => surface('blocs', ['#8494a8', '#a4b4c4', '#c8d6de', '#f0f8fa'], 651), ombre = () => surface('blocs', ['#5c7088', '#7c90a8', '#9cb0c4', '#c8d8e4'], 652), bleu = () => surface('tuiles', ['#24507c', '#3a74a4', '#64a0c8', '#a4d0e8'], 653), noir = () => couleur('#22384c');
  /** Un arc de cercle plein, le pied au milieu : une bouche de tunnel. */
  const bouche = (r, h) => DECOUPE3D.decoupe(`bouche${r}_${h}`, [[-r, 0], ...serie(11, (i) => { const a = Math.PI - i / 10 * Math.PI; return [Math.cos(a) * r, h - r + Math.sin(a) * r]; }), [r, 0]], 0.05, noir());
  /** Range n choses en rond, chacune tournee vers le dehors. de, a : la part du tour, face a nous au milieu. */
  const ronde = (n, r, f, de = -Math.PI, a = Math.PI) => serie(n, (i) => { const u = n === 1 ? 0 : de + (a - de) * i / (a - de >= TOUR - 0.01 ? n : n - 1), g = groupe(f(i)); g.position.set(Math.sin(u) * r, 0, Math.cos(u) * r); g.rotation.y = u; return g; });

  // --- Water Seven ----------------------------------------------------------------------------------------------------
  /** La porte de la ville haute, au pied de la fontaine : deux colonnes qui debordent, et un linteau de pierre bleue. */
  function porte_eaux() {
    const colonne = (s) => groupe(rond(0.4, 0.46, 0.16, ombre(), 0, 0, 0, 18), rond(0.2, 0.25, 2, pale(), 0, 0.16, 0, 16), rond(0.25, 0.25, 0.12, bleu(), 0, 1.1, 0, 16), rond(0.46, 0.24, 0.3, pale(), 0, 2.1, 0, 20), poser(EAUX3D.bassin(0.42), 0, 2.42, 0), ...[-0.5, 0.1, 0.7].map((z) => EAUX3D.filet([s * 0.4, 2.4, z * 0.3], [s * 0.72, 0.1, z * 0.5], 0.14, 0.045)), rond(0.56, 0.56, 0.05, ombre(), s * 0.6, 0, 0.05, 18), poser(EAUX3D.bassin(0.5), s * 0.6, 0.07, 0.05));
    return groupe(poser(colonne(-1), -1.3, 0, 0), poser(colonne(1), 1.3, 0, 0), bloc(2.3, 0.3, 0.44, pale(), 0, 2.06), bloc(2.5, 0.1, 0.54, ombre(), 0, 2.36), ...ligne(5, 1.9, (x) => bloc(0.2, 0.2, 0.05, bleu(), x, 2.11, 0.23)));
  }
  /** Une vasque : son pied, sa coupe, son collier de panneaux, et l'eau qui en deborde. y : son bord ; bas : ou l'eau retombe, et a quel rayon. */
  function vasque(r, y, pied, [rb, yb], n) {
    return groupe(tour('piedvasque' + r, [[pied * 1.5, 0], [pied, 0.24], [pied * 0.62, 0.8], [pied * 0.7, 1.3], [r * 0.6, 1.75], [r * 0.96, 2.1]], ombre(), 24).translateY(y - 2.5), rond(r, r * 0.98, 0.46, pale(), 0, y - 0.42, 0, 28), rond(r * 1.05, r * 1.05, 0.1, ombre(), 0, y - 0.02, 0, 28), poser(EAUX3D.bassin(r * 0.98), 0, y + 0.09, 0), ...ronde(10, r * 1.0, () => bloc(r * 0.34, 0.28, 0.05, bleu(), 0, y - 0.35, 0)),
      ...serie(n, (i) => { const a = (i + 0.5) / n * TOUR; return EAUX3D.filet([Math.cos(a) * r, y + 0.06, Math.sin(a) * r], [Math.cos(a) * rb, yb, Math.sin(a) * rb], 0.22, r * 0.09); }));
  }
  /** La grande fontaine de Water Seven, en haut de la ville : un socle perce d'arches, trois vasques, et le jet. Dix cases sur huit. */
  function fontaine_geante() {
    const p = pale(), o = ombre();
    return groupe(rond(4.4, 4.6, 0.5, o, 0, 0, 0, 40), rond(4.44, 4.44, 0.1, p, 0, 0.5, 0, 40), poser(EAUX3D.bassin(4.2), 0, 0.62, 0), rond(3.3, 3.45, 2.3, p, 0, 0.5, 0, 36), rond(3.56, 3.4, 0.3, o, 0, 2.8, 0, 36), rond(3.5, 3.5, 0.1, p, 0, 3.1, 0, 36), poser(EAUX3D.bassin(3.2), 0, 3.22, 0),
      ...ronde(9, 3.42, (i) => groupe(poser(bouche(0.5, 1.5), 0, 0.66, 0.02), poser(LOGIS.arcature(1.3, 1.9, o, { e: 0.1, plein: 0.13 }), 0, 0.6, 0.02), ...(i % 2 ? [] : [poser(EAUX3D.chute(0.7, 0.9, { graine: 5 + i, levre: 0.3 }), 0, 0.62, 0.24)])), -1.9, 1.9), ...ronde(18, 3.5, () => bloc(0.16, 0.42, 0.16, p, 0, 3.12, 0)), rond(3.54, 3.54, 0.08, p, 0, 3.54, 0, 36),
      vasque(2.35, 5.9, 0.9, [3.05, 3.25], 14), vasque(1.35, 8.5, 0.5, [2.1, 6], 10), rond(0.3, 0.5, 0.7, p, 0, 8.4, 0, 12), EAUX3D.trombe([[0.5, 0], [0.62, 0.5], [0.42, 1.3], [0.3, 2.2], [0.12, 3]], { lobes: 6 }).translateY(8.9), ...EAUX3D.gerbe(7, [0, 9.4, 0], 8.6, 1, { monte: 0.9, gros: 0.07 }));
  }
  /** L'eau de la fontaine passe sous une arche et tombe dans le canal. taille : la hauteur du mur, en marches ; l'eau est une demi-case plus bas. Quatre cases sur deux. */
  function chute_serre({ taille = 4 } = {}) {
    const p = pale(), o = ombre(), h = taille * 0.5, H = h + 0.5, w = LOGIS.arcature(3.9, H + 1.9, p, { e: 0.5, plein: 0.5 });
    return groupe(poser(w, 0, -0.5, 0.5), poser(bouche(1.4, 2.4), 0, h * 0.42 - 0.5, 0.3), bloc(2.9, h * 0.42, 0.6, o, 0, -0.5, 0.4), poser(EAUX3D.chute(2.7, h * 0.42 + 0.1, { graine: 3, levre: 0.7 }), 0, -0.5, 0.86), bloc(4.1, 0.24, 0.8, o, 0, H + 1.4 - 0.5, 0.42), ...[-1, 1].map((s) => groupe(bloc(0.5, H + 2.2, 0.8, o, s * 1.8, -0.5, 0.5), boule(0.24, p, s * 1.8, H + 1.94, 0.5))), poser(M.balustrade(3.2, p, 0.5), 0, H + 1.14, 0.5), ...serie(5, (i) => boule(0.2 + (i % 2) * 0.08, couleur('#f4fcff'), (i - 2) * 0.56, -0.48, 1.1)));
  }
  /** La porte d'un chantier : un mur courbe, son grand numero, ses contreforts et les bras des grues derriere. Huit cases sur deux. */
  function porte_quai({ teinte = 1 } = {}) {
    const p = pale(), o = ombre(), bras = couleur('#4c6078'), numero = M.ecriteau('porteserre' + teinte, 2.2, 2.4, (c) => { c.fillStyle = '#7c90a8'; c.fillRect(0, 0, 88, 96); c.fillStyle = '#94a8bc'; for (let y = 0; y < 96; y += 12) c.fillRect(0, y, 88, 10); c.fillStyle = '#1c2c44'; c.font = 'bold 92px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(teinte), 44, 52); });
    return groupe(bloc(7.8, 3.4, 1.2, p), bloc(8, 0.3, 1.4, o), bloc(8, 0.26, 1.4, o, 0, 3.4), bloc(2.9, 4.1, 1.3, o, 0, 0, 0.05), poser(numero, 0, 1.0, 0.74), bloc(3.1, 0.24, 1.5, p, 0, 4.1, 0.05), ...[-3.6, -1.7, 1.7, 3.6].map((x) => groupe(bloc(0.44, 3.9, 1.5, o, x, 0, 0.06), bloc(0.54, 0.16, 1.6, p, x, 3.9, 0.06))), ...[-2.65, 2.65].map((x) => poser(bouche(0.6, 1.7), x, 0.3, 0.63)), poser(M.balustrade(2.4, p, 0.44), -2.65, 3.66, 0.5), poser(M.balustrade(2.4, p, 0.44), 2.65, 3.66, 0.5),
      ...[-2.6, 2.6].map((x, i) => groupe(tube('grueserre' + i, [[x, 3.5, -0.3], [x + (i ? 1.5 : -1.5), 6.4, -0.3]], 0.11, bras, 6), tube('grueserreb' + i, [[x + (i ? 0.7 : -0.7), 3.5, -0.3], [x + (i ? 1.5 : -1.5), 6.4, -0.3]], 0.07, bras, 6), bloc(0.02, 1.4, 0.02, couleur('#b8a880'), x + (i ? 1.5 : -1.5), 5, -0.3), bloc(0.5, 0.2, 0.3, couleur('#a8744a'), x + (i ? 1.5 : -1.5), 4.8, -0.3))));
  }
  /** Un Yagara Bull et sa nacelle : la tete d'un cheval de mer, la barque sur le dos. teinte : sa couleur. Trois cases sur une. */
  function yagara({ teinte = 0 } = {}) {
    const [peau, ventre, criniere] = [['#4c9cc8', '#d8f0f4', '#e8a83c'], ['#e08460', '#fce8d0', '#4c7cb0'], ['#7cb878', '#ecf8dc', '#c85c74'], ['#a888cc', '#f0e8fa', '#f0c050']][teinte % 4].map((t) => couleur(t)), bois = surface('planche', ['#5c3820', '#845430', '#ac7848', '#d4a474'], 654), dos = surface('toile', ['#8c2c38', '#b04450', '#d06c70', '#f0a8a0'], 655);
    return groupe(DECOUPE3D.oeuf(0.5, peau, [2.4, 0.62, 0.86], -0.1, -0.02, 0), tube('couyagara', [[0.86, 0.06, 0], [1.16, 0.44, 0], [1.14, 0.86, 0], [1.24, 1.1, 0]], [0.3, 0.22, 0.17, 0.17], peau, 9), DECOUPE3D.oeuf(0.21, peau, [1.5, 0.86, 0.86], 1.36, 1.14, 0), DECOUPE3D.oeuf(0.12, ventre, [1.4, 0.9, 1.1], 1.62, 1.08, 0), ...[-1, 1].map((s) => groupe(boule(0.06, couleur('#fffdf4'), 1.36, 1.22, s * 0.16), boule(0.032, couleur('#241c2c'), 1.38, 1.22, s * 0.205))), ...serie(5, (i) => DECOUPE3D.oeuf(0.1, criniere, [0.7, 1.3, 0.7], 1.08 - i * 0.03, 1.28 - i * 0.19, 0)), tourner(poser(DECOUPE3D.decoupe('queueyagara', [[0, 0], [-0.6, 0.42], [-0.44, 0.1], [-0.7, -0.14]], 0.08, criniere), -1.2, 0.16, 0), 0, 0, 0),
      bloc(1.5, 0.12, 0.84, bois, -0.14, 0.26), bloc(1.56, 0.26, 0.08, bois, -0.14, 0.32, 0.42), bloc(1.56, 0.26, 0.08, bois, -0.14, 0.32, -0.42), bloc(0.08, 0.36, 0.84, bois, -0.9, 0.32), bloc(0.46, 0.18, 0.7, dos, -0.6, 0.36), bloc(0.46, 0.18, 0.7, dos, 0.16, 0.36));
  }

  // --- Sabaody --------------------------------------------------------------------------------------------------------
  const creme = () => surface('crepi', ['#d0b8a0', '#e8d4bc', '#f8ead8', '#fffaf0'], 661), BULBES = [['#a82c54', '#d4507c', '#f088a8', '#ffc8d8'], ['#1c7870', '#30a498', '#6cccc0', '#bcf0e4'], ['#a8741c', '#d8a034', '#f4c860', '#fff0b0'], ['#5c3c94', '#8060bc', '#ac8cdc', '#dcc8f8']];
  const bulbe = (cle, r, h, k, epi = 0.6) => M.coupole('bulbe' + cle, r, h, surface('ecailles', BULBES[k % 4], 662 + k % 4), { bulbe: 1.05, pointe: 0.7, epi, n: 24 });
  /** Une bulle de resine : une peau claire, deux reflets. */
  const bulle = (r, x, y, z) => groupe(boule(r, K.materiau('peaubulle', () => new T.MeshLambertMaterial({ color: '#c8f4f0', transparent: true, opacity: 0.26, depthWrite: false, emissive: '#5cb8b8', emissiveIntensity: 0.3 })), x, y, z), poser(DECOUPE3D.lisse(r * 0.2, lueur('#ffffff', 0.9), [1.5, 0.7, 0.3], 0, 0, 0), x - r * 0.42, y + r * 0.5, z + r * 0.7));
  /** La galerie du bosquet 30 : un palais de boutiques, ses vitrines, et cinq bulbes de couleur. Seize cases sur quatre. */
  function galerie_sabaody() {
    const m = creme(), p = surface('blocs', ['#98a090', '#b8c0ac', '#d8dec8', '#f6faec'], 666), vitrine = (x, k) => groupe(bloc(1.7, 1.9, 0.1, p, x, 0.2, 1.52), bloc(1.44, 1.5, 0.06, lueur(['#ffd8e4', '#d8fff4', '#fff0c0', '#ecdcff'][k % 4], 0.62), x, 0.4, 1.58), ...ligne(3, 0.9, (u, i) => boule(0.14 + (i % 2) * 0.05, couleur(['#d4507c', '#30a498', '#d8a034', '#8060bc'][(i + k) % 4]), x + u, 0.56, 1.64)), bloc(1.44, 0.06, 0.3, p, x, 0.38, 1.66), tourner(poser(bloc(1.86, 0.06, 0.66, surface('rayures', [[...BULBES[k % 4]].slice(1, 3), ['#f4e8d8', '#fffaf0']].flat(), 667 + k % 4)), x, 2.12, 1.76), 0.34));
    const tourelle = (x, r, h, k) => groupe(rond(r, r * 1.06, h, m, x, 0, 0.3, 18), rond(r * 1.16, r * 1.04, 0.24, p, x, h, 0.3, 18), ...ronde(3, r + 0.02, () => groupe(bloc(0.34, 0.8, 0.06, couleur('#4c5c8c'), 0, h - 1.4, 0), bloc(0.42, 0.08, 0.1, p, 0, h - 1.48, 0)), -0.8, 0.8).map((g) => { g.position.x += x; g.position.z += 0.3; return g; }), poser(bulbe(r.toFixed(2), r * 1.02, r * 2, k), x, h + 0.24, 0.3));
    return groupe(bloc(15.4, 3, 2.8, m), bloc(15.6, 0.24, 3, p), bloc(15.7, 0.2, 3.1, p, 0, 3), poser(M.balustrade(15.4, p, 0.5), 0, 3.2, 1.4), ...[-6.5, -4.6, 4.6, 6.5].map((x, i) => vitrine(x, i)), poser(corpsDe({ sorte: 'ambrelune_ville', l: 6.4, p: 3.2, taille: 3, ton: 0, porte: 3 }), 0, 0, 0.1), bloc(6.8, 0.22, 3.5, p, 0, hauteurDe(3), 0.1), tourelle(-7.4, 0.86, 4, 1), tourelle(7.4, 0.86, 4, 3), tourelle(-3.4, 0.8, 5.2, 2), tourelle(3.4, 0.8, 5.2, 2), rond(1.5, 1.6, 0.8, m, 0, hauteurDe(3) + 0.2, 0, 22), ...ronde(5, 1.56, () => bloc(0.28, 0.46, 0.05, couleur('#4c5c8c'), 0, hauteurDe(3) + 0.38, 0), -1.1, 1.1), poser(bulbe('30', 1.6, 2.9, 0, 1), 0, hauteurDe(3) + 1, 0),
      poser(M.ecriteau('galerie30', 1.5, 1.3, (c) => { c.fillStyle = '#a8741c'; c.fillRect(0, 0, 60, 52); c.fillStyle = '#fff8e4'; c.fillRect(3, 3, 54, 46); c.fillStyle = '#c03c68'; c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('30', 30, 28); }), 0, 2.05, 1.82), bulle(0.5, -5.6, 4.6, 0.8), bulle(0.36, 5.4, 5.2, 0.9), bulle(0.28, 1.9, 7.4, 0.8), bulle(0.42, -2.1, 8.4, 0.6));
  }
  /** La porte du quartier des boutiques, au bout du sentier : deux racines de mangrove qui se croisent, de la mousse, et des bulles qui montent. */
  function porte_bulles() {
    const racine = surface('planche', ['#4c3a2c', '#745a42', '#9c7c5c', '#c8a884'], 672), mousse = couleur('#5c9a5c'), jambe = (s) => tube('portebulle' + s, [[s * 1.5, -0.3, 0.2], [s * 1.34, 0.7, 0.08], [s * 1.12, 1.6, 0], [s * 0.5, 2.5, -0.04 * s], [-s * 0.4, 2.86, -0.1 * s], [-s * 0.9, 2.7, -0.1 * s]], [0.3, 0.24, 0.2, 0.17, 0.12, 0.05], racine, 9), pied = (s) => tube('piedbulle' + s, [[s * 1.3, 0.9, 0.1], [s * 1.66, 0.5, 0.3], [s * 1.94, -0.2, 0.44]], [0.13, 0.12, 0.09], racine, 7);
    const montent = serie(6, (i) => bulle(0.13 + (i % 3) * 0.06, 0, 0, 0)), g = groupe(jambe(-1), jambe(1), pied(-1), pied(1), ...[[-1.28, 1.16], [1.2, 1.44], [0.66, 2.48], [-0.5, 2.62]].map(([x, y]) => poser(boule(0.15, mousse), x, y, 0.12)), bulle(0.3, -1.1, 2.7, 0.2), bulle(0.22, 1.3, 2.5, 0.24), bulle(0.16, 0.1, 3.14, 0.1), ...montent);
    return M.vivre(g, (t) => montent.forEach((b, i) => { const u = (t * 0.12 + i * 0.29) % 1; b.position.set((i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.2) + Math.sin(t + i * 2) * 0.1, u * 3.6, 0.3); b.scale.setScalar(Math.min(1, u * 8) * (u > 0.92 ? (1 - u) / 0.08 : 1) + 0.001); }));
  }
  /** Le Yarukiman, la mangrove geante : un tronc raye grand comme une tour, des racines en arches, une cime. teinte : son numero. Sept cases sur quatre. */
  function yarukiman({ teinte = 30 } = {}) {
    const ecorce = surface('rayures', ['#5c4634', '#a88c68', '#caa980', '#e8d4b0'], 671), racine = surface('planche', ['#4c3a2c', '#745a42', '#9c7c5c', '#c8a884'], 672), g = teinte % 7, h = 8.4;
    return groupe(tour('yarukiman', [[1.75, 0], [1.24, 1.1], [1.02, 2.6], [0.94, 5], [1.05, 7], [1.5, 8.6]], ecorce, 26), ...serie(9, (i) => { const a = i / 9 * TOUR + g, long = 2.5 + (i % 3) * 0.5, c = Math.cos(a) * long, s = Math.sin(a) * long * 0.62; return tube(`racineyaru${g}${i}`, [[c * 0.24, 2.1, s * 0.24], [c * 0.56, 1.7, s * 0.56], [c * 0.86, 0.8, s * 0.86], [c, -0.6, s]], [0.42, 0.38, 0.32, 0.26], racine, 8); }),
      poser(M.ecriteau('numero' + teinte, 1.5, 1.1, (c) => { c.fillStyle = '#7c5c42'; c.fillRect(0, 0, 60, 44); c.fillStyle = '#8c6a4c'; for (let x = 0; x < 60; x += 10) c.fillRect(x, 0, 6, 44); c.fillStyle = '#fffaf0'; c.font = 'bold 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(teinte), 30, 24); }), 0, 3.4, 1.08), ARBRES3D.cimeGeante('yarukiman' + g % 2, ['#1c4c38', '#2c6c48', '#4c9458', '#8cc470'], [[1.7, 0, h + 1, 0, 0.72], [1.5, -2, h + 0.5, 0.3, 0.7], [1.5, 2, h + 0.7, 0.2, 0.7], [1.3, -1.1, h + 1.9, -0.2, 0.74], [1.3, 1.2, h + 2, -0.2, 0.74], [1.2, 0, h + 0.4, 1, 0.66]]), bulle(0.4, -1.9, 3.6, 0.9), bulle(0.26, 1.7, 5.2, 0.8));
  }
  /** Des bulles qui montent du sol, et ne s'arretent jamais. Une case. */
  function bulles_ville({ teinte = 0 } = {}) {
    const l = serie(4, (i) => bulle(0.16 + ((i + teinte) % 3) * 0.09, 0, 0, 0)), g = groupe(...l);
    return M.vivre(g, (t) => { l.forEach((b, i) => { const u = (t * 0.09 + i * 0.27 + teinte * 0.13) % 1; b.position.set(Math.sin(t * 0.8 + i * 2 + teinte) * 0.24 + (i - 1.5) * 0.3, u * 6.4, Math.cos(i * 3 + teinte) * 0.3); b.scale.setScalar(Math.min(1, u * 8) * (u > 0.94 ? (1 - u) / 0.06 : 1) + 0.001); }); });
  }

  return { porte_eaux, porte_bulles, fontaine_geante, chute_serre, porte_quai, yagara, galerie_sabaody, yarukiman, bulles_ville };
})(THREE, KIT, BATI, LOGIS, ATELIER3D, MONUMENTS3D, RUES3D, DECOUPE3D);
