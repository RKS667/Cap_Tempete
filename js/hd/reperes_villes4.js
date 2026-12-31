// Les monuments des grandes villes, suite. Dressrosa : le Colisee entier, le plateau du roi, l'aqueduc, les champs de tournesols. L'ile des hommes-poissons : la tour-conque, la fabrique de bonbons, l'arche et les arbres de corail. Globale REPERES_VILLES4.
var REPERES_VILLES4 = (function (T, K, B, LOGIS, A, M, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { rond, boule, poser } = B, { surface } = LOGIS, { tube, tour, tourner } = A, { serie, ligne } = M, { oeuf } = DECOUPE3D, TOUR = Math.PI * 2;
  const agrandi = (o, k) => { const g = groupe(o); g.scale.setScalar(k); return groupe(g); }, aplati = (k, ...l) => { const g = groupe(...l); g.scale.z = k; return groupe(g); };
  /** n choses sur un ovale, tournees vers le dehors. k : ce que l'ovale garde de sa profondeur ; de, a : la part du tour, face a nous au milieu. */
  const ovale = (n, r, k, f, de = -Math.PI, a = Math.PI) => serie(n, (i) => { const u = de + (a - de) * (n === 1 ? 0.5 : i / (a - de >= TOUR - 0.01 ? n : n - 1)), g = groupe(f(i)); g.position.set(Math.sin(u) * r, 0, Math.cos(u) * r * k); g.rotation.y = Math.atan2(Math.sin(u) * k, Math.cos(u)); return g; });

  // --- Dressrosa ------------------------------------------------------------------------------------------------------
  const sable = () => surface('blocs', ['#a87850', '#c89868', '#e4bc8c', '#fce4bc'], 681), ocre = () => surface('blocs', ['#94603c', '#b47c50', '#d4a070', '#f0c898'], 682), tuile = () => surface('tuiles', ['#8c3424', '#b04c30', '#d06c44', '#ec9c6c'], 683), or = () => couleur('#f0b83c'), falaise = () => surface('moellon', ['#84604c', '#a47c60', '#c49c7c', '#e4c4a0'], 684);
  /** La forme d'une arche pleine : l de large, h de haut. */
  const baie = (l, h) => DECOUPE3D.decoupe(`baie${l}_${h}`, [[-l / 2, 0], ...serie(9, (i) => { const a = Math.PI - i / 8 * Math.PI; return [Math.cos(a) * l / 2, h - l / 2 + Math.sin(a) * l / 2]; }), [l / 2, 0]], 0.05, couleur('#4c2c24'));
  /** Le Colisee de la Corrida : quatre rangs d'arcades en rond, des statues, des drapeaux. Vingt cases sur neuf. */
  function colisee_ville() {
    const K2 = 0.46, rang = (r, y, h, n, l) => groupe(aplati(K2, rond(r, r, h, sable(), 0, y, 0, 48), rond(r + 0.22, r + 0.22, 0.26, ocre(), 0, y + h, 0, 48)), ...ovale(n, r + 0.02, K2, () => groupe(poser(baie(l, h * 0.74), 0, y + h * 0.1, 0), bloc(0.16, h, 0.18, ocre(), l * 0.86, y, 0)), -1.62, 1.62));
    return groupe(aplati(K2, rond(9.7, 9.9, 0.4, ocre(), 0, 0, 0, 48)), rang(9.3, 0.4, 2, 17, 0.98), rang(9, 2.66, 1.8, 17, 0.9), rang(8.7, 4.7, 1.5, 19, 0.7), aplati(K2, rond(8.5, 8.7, 0.5, ocre(), 0, 6.4, 0, 48), rond(8.1, 8.1, 0.1, couleur('#5c3424'), 0, 6.86, 0, 48)),
      ...ovale(9, 8.66, K2, (i) => groupe(bloc(0.4, 0.3, 0.4, ocre(), 0, 6.9, 0), rond(0.03, 0.04, 1.7, couleur('#5c4030'), 0, 7.1, 0, 6), poser(DRAPEAUX3D.uni(i % 2 ? '#e8b030' : '#c8343c', 0.96, 0.6, { bande: i % 2 ? '#c8343c' : '#f8d858' }), 0.03, 8.1, 0)), -1.5, 1.5), ...ovale(6, 9.04, K2, () => poser(agrandi(STATUES3D.tailler('kyros', STATUES3D.BRONZE, { haut: 1.5, fissures: 0 }), 1), 0, 2.92, 0.16), -1.2, 1.2),
      bloc(3.6, 3.5, 1, sable(), 0, 0, 4.1), bloc(4, 0.26, 1.3, ocre(), 0, 3.5, 4.1), poser(M.balustrade(3.4, ocre(), 0.4), 0, 3.76, 4.6), poser(baie(1.8, 2.3), 0, 0.02, 4.62), ...[-2.05, 2.05].map((x) => groupe(rond(0.18, 0.22, 2.3, ocre(), x, 0, 4.72, 12), boule(0.22, lueur('#ffcf7c', 1.3), x, 2.46, 4.72))), poser(M.mot('CORRIDA', 3.2, 0.8, { fond: '#7c1c24', encre: '#f8d858', bord: '#f0b83c' }), 0, 2.56, 4.66));
  }
  /** Le plateau du roi : une falaise ronde plantee au milieu de l'ile, des jardins, et le palais tout en haut. Quatorze cases sur sept. */
  function plateau_roi() {
    const f = falaise(), v = ['#2c6c34', '#4c9444', '#7cbc58', '#c0e084'];
    return groupe(aplati(0.5, tour('plateauroi', [[7, 0], [6.6, 0.8], [6.3, 2], [6.4, 3.4], [6.1, 4.8], [6.5, 5.4], [6.4, 5.7], [0.1, 5.8]], f, 40)), ...ovale(13, 6.3, 0.5, (i) => DECOUPE3D.oeuf(0.7 + (i % 3) * 0.2, surface('feuilles', v, 685), [1.3, 0.62, 0.9], 0, 5.7, 0)), ...ovale(7, 6.4, 0.5, (i) => EAUX3D.chute(0.5, 5.2, { graine: 7 + i, levre: 0.2 }), -1.1, 1.1).filter((_, i) => i === 1 || i === 5),
      ...serie(5, (i) => poser(bloc(1.5, 0.12, 0.6, ocre()), -4.4 + i * 1.1, 0.7 + i * 1.02, 2.9 + (i < 2 ? -0.2 : 0.14))), poser(agrandi(REPERES_BOURGS27.palais_dress(), 0.56), 0, 5.7, -0.1));
  }
  /** L'aqueduc : deux rangs d'arches, et l'eau qui court tout en haut. l : sa longueur. Deux cases de profondeur. */
  function aqueduc({ l = 10 } = {}) {
    const n = Math.max(2, Math.round(l / 2.5)), pas = l / n, m = sable(), o = ocre();
    return groupe(...ligne(n, l - pas, (x) => groupe(poser(LOGIS.arcature(pas, 2.7, m, { e: 0.7, plein: 0.2 }), x, 0, 0), ...[-1, 1].map((s) => poser(LOGIS.arcature(pas / 2, 1.3, m, { e: 0.56, plein: 0.16 }), x + s * pas / 4, 2.86, 0)))), ...serie(n + 1, (i) => bloc(0.44, 2.7, 0.94, o, -l / 2 + Math.min(l - 0.22, Math.max(0.22, i * pas)), 0, 0)), bloc(l, 0.18, 0.96, o, 0, 2.7, 0), bloc(l, 0.3, 0.8, o, 0, 4.14, 0), bloc(l, 0.24, 0.12, m, 0, 4.44, 0.34), bloc(l, 0.24, 0.12, m, 0, 4.44, -0.34), bloc(l - 0.1, 0.1, 0.56, lueur('#58b8d8', 0.35), 0, 4.44, 0));
  }
  /** Un champ de tournesols, serres comme une foule, tous tournes vers nous. l, p : sa taille. */
  function champ_tournesols({ l = 6, p = 2, teinte = 0 } = {}) {
    const petale = couleur('#f8c42c'), clair = couleur('#ffe070'), coeur = couleur('#6c3c1c'), tige = couleur('#4c8c34'), n = Math.round(l * 1.5), etoile = (m, r, k) => DECOUPE3D.decoupe('soleil' + r, serie(20, (i) => { const a = i / 20 * TOUR, q = i % 2 ? r * 0.62 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.04, m);
    return groupe(...serie(p, (j) => oeuf(1, surface('feuilles', ['#2c5c24', '#447c30', '#6ca044', '#a4cc64'], 686), [l / 2, 0.46, 0.62], 0, 0.1, j - (p - 1) / 2)), ...serie(p * 2, (j) => serie(n, (i) => { const x = (i + 0.5 + (j % 2) * 0.4 - 0.2) / n * l - l / 2, h = 0.8 + ((i * 7 + j * 5 + teinte * 3) % 5) * 0.09, z = (j + 0.5) / 2 - p / 2; return groupe(bloc(0.05, h, 0.05, tige, x, 0, z), poser(tourner(groupe(etoile(j % 2 ? petale : clair, 0.27), poser(rond(0.11, 0.11, 0.05, coeur, 0, 0, 0, 8).rotateX(Math.PI / 2), 0, 0, 0.03)), -0.4, ((i * 3 + j) % 5 - 2) * 0.09, i), x, h, z + 0.05)); })).flat());
  }

  // --- l'ile des hommes-poissons -------------------------------------------------------------------------------------------
  const nacre = () => surface('ecailles', ['#c88898', '#e4a8b0', '#f8ccc8', '#fff0e8'], 691), creme = () => surface('crepi', ['#d0b4a8', '#e8d0c0', '#f8e8d8', '#fffcf4'], 692), CORAUX = [['#b0304c', '#dc5468', '#f48c90', '#ffc8c0'], ['#c05c1c', '#e8843c', '#f8b06c', '#ffe0b0'], ['#6c3c9c', '#9460c4', '#bc90e0', '#e8ccf8'], ['#1c7c84', '#34a8a8', '#70d0c4', '#c8f4e4']], corail = (k) => surface('fibres', CORAUX[k % 4], 693 + k % 4);
  /** Une branche de corail et ses rameaux, du pied vers le ciel. */
  function rameaux(cle, m, bout, h, l) {
    return groupe(...serie(5, (i) => { const s = i % 2 ? 1 : -1, x = s * l * (0.24 + (i >> 1) * 0.3), y = h * (1 - (i >> 1) * 0.16), z = ((i * 7) % 3 - 1) * 0.2; return groupe(tube(`${cle}${i}`, [[0, 0, 0], [x * 0.3, y * 0.36, z * 0.4], [x * 0.86, y * 0.7, z], [x, y, z]], [0.26, 0.2, 0.15, 0.1], m, 8), boule(0.15, bout, x, y, z), ...[0.55, 0.78].map((q, j) => { const a = [x * q, y * q, z], b = [x * q - s * l * 0.17 * (j ? -1 : 1), y * q + h * 0.17, z + 0.12]; return groupe(tube(`${cle}${i}${j}`, [a, [(a[0] + b[0]) / 2, b[1] - h * 0.07, z + 0.06], b], [0.12, 0.1, 0.07], m, 6), boule(0.1, bout, ...b)); })); }));
  }
  /** Un arbre de corail, dans son rond de sable. teinte : sa couleur. Deux cases sur deux. */
  const corail_ville = ({ teinte = 0 } = {}) => groupe(rond(0.78, 0.86, 0.22, creme(), 0, 0, 0, 18), rond(0.66, 0.66, 0.05, couleur('#f0dcb0'), 0, 0.2, 0, 18), poser(rameaux('coraille' + teinte % 4, corail(teinte), couleur(CORAUX[teinte % 4][3]), 2.5 + (teinte % 3) * 0.3, 1.15), 0, 0.2, 0));
  /** Une bulle qui respire. */
  const bulle = (r, x, y, z) => groupe(boule(r, K.materiau('bullemer', () => new T.MeshLambertMaterial({ color: '#dcf8ff', transparent: true, opacity: 0.24, depthWrite: false, emissive: '#6cc0dc', emissiveIntensity: 0.34 })), x, y, z), poser(DECOUPE3D.lisse(r * 0.2, lueur('#ffffff', 0.9), [1.5, 0.7, 0.3], 0, 0, 0), x - r * 0.42, y + r * 0.5, z + r * 0.7));
  /** La tour-conque : un coquillage grand comme un palais, ses etages en spirale, ses fenetres rondes. Dix cases sur six. */
  function tour_conque() {
    const n = nacre(), c = creme(), spire = (k) => surface('ecailles', CORAUX[k], 697 + k), etages = [[3.3, 0, 2.6], [2.7, 2.3, 2.2], [2.1, 4.3, 1.9], [1.5, 6, 1.6], [0.95, 7.4, 1.3]];
    const helice = tube('heliceconque', serie(49, (i) => { const u = i / 48, a = u * TOUR * 4.6 + 1, r = 3.4 * (1 - u) + 0.3, y = 0.5 + 8.4 * Math.pow(u, 0.9); return [Math.sin(a) * r, y, Math.cos(a) * r * 0.86]; }), serie(49, (i) => 0.36 - i / 48 * 0.24), spire(1), 9);
    return groupe(...etages.map(([r, y, h], i) => aplati(0.86, tour('conque' + i, [[r * 0.94, y], [r * 1.05, y + h * 0.3], [r, y + h * 0.66], [r * 0.8, y + h]], i % 2 ? c : n, 32))), helice, tour('pointeconque', [[0.7, 8.5], [0.34, 9.6], [0.06, 11]], spire(1), 16), boule(0.2, lueur('#fff4c8', 1.2), 0, 11.1, 0),
      ...etages.slice(0, 4).flatMap(([r, y, h], i) => ovale(5 - i, r * 1.04, 0.86, () => groupe(poser(tourner(rond(0.34, 0.34, 0.08, c, 0, 0, 0, 16), Math.PI / 2, 0, 0), 0, y + h * 0.62, 0), poser(tourner(rond(0.25, 0.25, 0.12, lueur('#8cdcf4', 0.5), 0, 0, 0, 16), Math.PI / 2, 0, 0), 0, y + h * 0.62, 0)), -1.1, 1.1)),
      ...[-1, 1].map((s) => groupe(tourner(poser(oeuf(1.5, n, [1, 0.72, 0.8], 0, 0, 0), s * 3.6, 0.7, 0.9), 0, 0, 0), poser(rameaux('piedconque' + s, corail(s > 0 ? 2 : 3), couleur('#fff0e8'), 2.7, 0.9), s * 4.4, 0, 1.4))), poser(baie(1.5, 1.9), 0, 0, 2.94), tube('seuilconque', serie(13, (i) => { const a = Math.PI - i / 12 * Math.PI; return [Math.cos(a) * 0.92, 1.1 + Math.sin(a) * 0.96, 2.98]; }), serie(13, () => 0.16), spire(0), 8), bulle(0.6, -2.7, 7.2, 1.6), bulle(0.42, 2.4, 8.8, 1.2), bulle(0.34, 3.5, 5.2, 1.6));
  }
  /** La fabrique de bonbons : des murs de dragee, des cheminees de sucre d'orge qui soufflent des bulles, un tapis roulant. Dix cases sur quatre. */
  function fabrique_bonbons() {
    const rose = surface('crepi', ['#d080a0', '#e8a0b8', '#f8c4d0', '#ffecec'], 701), menthe = surface('crepi', ['#6cb8a4', '#90d0bc', '#bce8d4', '#ecfff4'], 702), raye = surface('rayures', ['#d8385c', '#f0607c', '#fff0f0', '#ffffff'], 703), dome = surface('ecailles', CORAUX[0], 704), BONBONS = ['#e84868', '#f8b830', '#48b8c8', '#8cc850', '#a870d0'], tapis = serie(9, (i) => oeuf(0.2, couleur(BONBONS[i % 5]), [1.3, 0.8, 1], 0, 1.02, 0));
    const roule = groupe(...tapis), bulles = serie(5, (i) => bulle(0.2 + (i % 3) * 0.08, 0, 0, 0)), g = groupe(bloc(5.6, 3, 2.6, rose, -1.4, 0, -0.4), poser(M.coupole('fabrique', 1.7, 1.7, dome, { n: 28, epi: 0.5 }), -1.4, 3.1, -0.4), bloc(5.9, 0.2, 2.9, creme(), -1.4, 3, -0.4), bloc(3.6, 2.1, 2.4, menthe, 3, 0, -0.4), bloc(3.8, 0.18, 2.6, creme(), 3, 2.1, -0.4),
      ...[[1.9, 3.2], [2.9, 4], [3.9, 3.2]].map(([x, h], i) => groupe(rond(0.34, 0.4, h, raye, x, 2.1, -0.8, 14), rond(0.46, 0.4, 0.2, creme(), x, 2.1 + h, -0.8, 14))), ...[-3.4, -1.4, 0.6].map((x, i) => groupe(poser(tourner(rond(0.52, 0.52, 0.1, creme(), 0, 0, 0, 20), Math.PI / 2, 0, 0), x, 2, 0.94), poser(tourner(rond(0.4, 0.4, 0.14, lueur(['#ffd88c', '#ffb8c8', '#b8f0dc'][i], 0.6), 0, 0, 0, 20), Math.PI / 2, 0, 0), x, 2, 0.94))),
      poser(baie(1.2, 1.5), -1.4, 0, 0.94), poser(M.mot('BONBONS', 3.4, 0.6, { fond: '#fff4ec', encre: '#d8385c', bord: '#f8b830' }), 3, 1.42, 0.86), bloc(4.4, 0.7, 0.7, creme(), 2.6, 0, 1.3), bloc(4.5, 0.14, 0.8, couleur('#5c3c54'), 2.6, 0.7, 1.3), poser(roule, 2.6, 0, 1.3), ...bulles);
    return M.vivre(g, (t) => { tapis.forEach((b, i) => { b.position.x = ((t * 0.3 + i * 0.5) % 4.5) - 2.25; }); bulles.forEach((b, i) => { const u = (t * 0.12 + i * 0.21) % 1; b.position.set([1.9, 2.9, 3.9][i % 3] + Math.sin(t + i) * 0.2, 5.4 + (i % 3 === 1 ? 0.8 : 0) + u * 3.4, -0.8); b.scale.setScalar(Math.max(0.001, Math.min(1, u * 6) * (u > 0.92 ? (1 - u) / 0.08 : 1))); }); });
  }
  /** Une arche de corail au-dessus de la rue. Dix cases sur deux ; on passe dessous. */
  function arche_corail({ teinte = 0 } = {}) {
    const m = corail(teinte), bout = couleur(CORAUX[teinte % 4][3]);
    return groupe(...[0, 1].map((k) => tube(`archecorail${k}`, serie(17, (i) => { const a = Math.PI - i / 16 * Math.PI; return [Math.cos(a) * (4.4 - k * 0.5), Math.sin(a) * (4.1 - k * 0.7), Math.sin(i * 1.7 + k * 2) * 0.16 + k * 0.3]; }), serie(17, (i) => 0.4 - Math.sin(i / 16 * Math.PI) * 0.12 - k * 0.12), m, 10)), ...serie(9, (i) => { const a = Math.PI - (i + 0.5) / 9 * Math.PI, x = Math.cos(a) * 4.4, y = Math.sin(a) * 4.1; return groupe(tube('piquant' + i, [[x, y, 0], [x * 1.08, y + 0.42, 0.1], [x * 1.12 + (i % 2 ? 0.2 : -0.2), y + 0.86, 0.1]], [0.17, 0.13, 0.07], m, 7), boule(0.11, bout, x * 1.12 + (i % 2 ? 0.2 : -0.2), y + 0.86, 0.1)); }), ...[-1, 1].map((s) => groupe(oeuf(0.8, nacre(), [1, 0.6, 0.8], s * 4.4, 0.1, 0.1), boule(0.2, lueur('#fff0c0', 1.2), s * 3.7, 2.2, 0.5))));
  }

  return { colisee_ville, plateau_roi, aqueduc, champ_tournesols, corail_ville, tour_conque, fabrique_bonbons, arche_corail };
})(THREE, KIT, BATI, LOGIS, ATELIER3D, MONUMENTS3D, DECOUPE3D);
