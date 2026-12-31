// Les monuments des grandes villes, suite. Whole Cake : la sucette geante, la tour aux boules, le gateau raye, la maison au chapeau, les cornets qui volent. Wano : le chateau des fleurs sous son pin geant, le grand pont rouge, la pagode. Globale REPERES_VILLES5.
var REPERES_VILLES5 = (function (T, K, B, LOGIS, A, M, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { rond, boule, poser, maille } = B, { surface, anneaux } = LOGIS, { tube, tour, tourner } = A, { serie, ligne } = M, { oeuf } = DECOUPE3D, TOUR = Math.PI * 2;
  /** n choses en rond, tournees vers le dehors ; de, a : la part du tour, face a nous au milieu. */
  const ronde = (n, r, f, de = -Math.PI, a = Math.PI) => serie(n, (i) => { const u = de + (a - de) * (n === 1 ? 0.5 : i / (a - de >= TOUR - 0.01 ? n : n - 1)), g = groupe(f(i)); g.position.set(Math.sin(u) * r, 0, Math.cos(u) * r); g.rotation.y = u; return g; });
  const baie = (l, h, c = '#5c2c3c') => DECOUPE3D.decoupe(`baie5${l}_${h}`, [[-l / 2, 0], ...serie(9, (i) => { const a = Math.PI - i / 8 * Math.PI; return [Math.cos(a) * l / 2, h - l / 2 + Math.sin(a) * l / 2]; }), [l / 2, 0]], 0.05, couleur(c));

  // --- Whole Cake -------------------------------------------------------------------------------------------------------
  const sucre = () => surface('neige', ['#e8d4dc', '#f8e8ec', '#fffaf6', '#ffffff'], 711), gaufre = () => surface('carreaux', ['#a86c2c', '#cc8c3c', '#e8b05c', '#f8d48c'], 712), rose = () => surface('crepi', ['#d87ca8', '#ec9cc0', '#f8c0d8', '#ffe4f0'], 713), tuile = () => surface('tuiles', ['#981c34', '#c4304c', '#e85868', '#fc9ca0'], 714), dore = () => couleur('#f0b83c'), orge = (k = 0) => surface('rayures', [['#e03c5c', '#f06880', '#fff4f0', '#ffffff'], ['#3c88d0', '#64acec', '#f4faff', '#ffffff'], ['#e8a020', '#f8c448', '#fff8e4', '#ffffff']][k % 3], 715 + k % 3);
  /** Le glacage qui coule d'un gateau rond de rayon r : une couche bombee, et des gouttes tout autour. */
  const coulis = (r, y, m = sucre(), n = Math.round(r * 8)) => groupe(rond(r * 0.94, r * 1.05, 0.24, m, 0, y, 0, 30), rond(r * 1.05, r * 1.05, 0.16, m, 0, y - 0.14, 0, 30), ...ronde(n, r * 1.01, (i) => { const h = ((i * 7) % 5) * 0.11; return groupe(oeuf(r * 0.12 + 0.06, m, [1, 1 + h * 1.5, 0.6], 0, y - 0.06 - h * 0.34, 0)); }));
  /** Un cornet de gaufre, la pointe en haut, et sa boule. */
  const cornet = (r, h, m = gaufre()) => rond(0.03, r, h, m, 0, 0, 0, 16);
  /** Une spirale de chantilly, de plus en plus fine. */
  const chantilly = (cle, r, h, m) => tube('chantilly' + cle, serie(41, (i) => { const u = i / 40, a = u * TOUR * 4; return [Math.sin(a) * r * (1 - u) * 0.8, u * h + r * 0.2, Math.cos(a) * r * (1 - u) * 0.8]; }), serie(41, (i) => r * 0.42 * (1 - i / 40 * 0.82)), m, 9);
  /** Le visage d'un homie : deux yeux et un sourire, sur une boule de rayon r. */
  const visage = (r, y, z) => groupe(...[-1, 1].map((s) => groupe(boule(r * 0.2, couleur('#ffffff'), s * r * 0.34, y + r * 0.2, z + r * 0.9), boule(r * 0.1, couleur('#241c2c'), s * r * 0.32, y + r * 0.2, z + r * 1.06))), tube('sourire' + r, serie(7, (i) => { const a = Math.PI * (1.15 + i / 6 * 0.7); return [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.36, 0]; }), serie(7, () => r * 0.055), couleur('#5c1c34'), 6).translateY(y + r * 0.08).translateZ(z + r * 0.95));

  /** La sucette geante : une roue de sucre qui tourne au-dessus d'une tour de creme. Huit cases sur trois. */
  function sucette_geante() {
    const creme = surface('blocs', ['#c0a4a8', '#dcc4c0', '#f0e0d4', '#fffaf4'], 721), tete = groupe(rond(3.1, 3.1, 0.5, couleur('#f8c4dc'), 0, -0.25, 0, 44), ...serie(9, (i) => { const a = i / 9 * TOUR; return tube('volute' + i, serie(8, (k) => { const u = k / 7, b = a + u * 1.1; return [Math.cos(b) * u * 2.9, 0.2, Math.sin(b) * u * 2.9]; }), serie(8, (k) => 0.1 + k / 7 * 0.42), couleur(i % 3 ? '#8ca8e8' : '#a8bcf4'), 6); })), disque = groupe(tete), perles = serie(26, (i) => { const a = i / 26 * TOUR; return boule(0.32, couleur(i % 2 ? '#7cd8d0' : '#c4f4ec'), Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0); });
    tete.children.forEach((o, i) => { if (i) { o.scale.y = 0.32; o.position.y = 0.2; } }); disque.rotation.x = Math.PI / 2; const roue = groupe(disque, ...perles), g = groupe(rond(2.5, 2.7, 2.5, creme, 0, 0, 0, 30), coulis(2.6, 2.6), rond(1.7, 1.8, 1.3, creme, 0, 2.7, 0, 26), coulis(1.72, 4.1), ...ronde(7, 2.62, () => groupe(poser(baie(0.6, 1), 0, 0.9, 0)), -1.3, 1.3), ...ronde(4, 1.78, () => poser(baie(0.4, 0.6), 0, 3, 0), -0.9, 0.9), rond(0.3, 0.34, 1.4, orge(), 0, 4, 0, 12), poser(roue, 0, 7.6, 0));
    return M.vivre(g, (t) => { roue.rotation.z = t * 0.18; });
  }
  /** La tour aux boules : une maison ronde aux tuiles rouges, un col de gaufre, trois boules de glace, un cornet. Cinq cases sur quatre. */
  function tour_boules() {
    const m = rose(), q = surface('crepi', ['#8c4cb0', '#a868c8', '#c88ce0', '#ecc4f8'], 722);
    return groupe(rond(1.9, 2, 1.9, m, 0, 0, 0, 30), rond(1.62, 2.24, 0.7, tuile(), 0, 1.86, 0, 30), rond(1.5, 1.5, 1.5, m, 0, 2.5, 0, 28), rond(1.16, 1.78, 0.7, tuile(), 0, 3.9, 0, 28), ...ronde(8, 1.96, () => rond(0.12, 0.12, 1.9, orge(), 0, 0, 0, 8)), ...ronde(7, 1.54, () => rond(0.1, 0.1, 1.4, orge(1), 0, 2.5, 0, 8)), ...ronde(4, 1.5, () => poser(baie(0.42, 0.7), 0, 2.86, 0), -0.95, 0.95), poser(baie(0.9, 1.4, '#7c2438'), 0, 0, 1.98), rond(1.26, 0.9, 1.2, gaufre(), 0, 4.5, 0, 24), ...ronde(10, 1.2, () => bloc(0.36, 0.34, 0.2, gaufre(), 0, 5.7, 0)),
      boule(1.2, q, 0, 6.5, 0), ...ronde(9, 0.98, (i) => oeuf(0.24, sucre(), [1, 1.5 + (i % 3) * 0.5, 0.6], 0, 7.1, 0)), boule(1.02, rose(), 0, 8.1, 0), poser(M.mot('BIG', 1.3, 0.62, { fond: '#fff0f4', encre: '#c4304c', bord: '#f088a8' }), 0, 7.86, 1.02), boule(0.74, q, 0, 9.4, 0), visage(0.7, 9.4, 0), poser(cornet(0.62, 1.7), 0, 9.9, 0), boule(0.12, dore(), 0, 11.6, 0), ...ronde(8, 0.86, (i) => boule(0.12, couleur(i % 2 ? '#f8d858' : '#7cd8d0'), 0, 8.7, 0)));
  }
  /** Le gateau raye : des colonnes de citron et de miel, un glacage qui coule, une montagne de chantilly. Sept cases sur cinq. */
  function gateau_raye() {
    const jaune = surface('crepi', ['#e0a02c', '#f4c048', '#fcdc78', '#fff4b8'], 723), miel = surface('crepi', ['#a86820', '#c88830', '#e4a848', '#f8cc78'], 724);
    return groupe(rond(2.8, 2.5, 4.2, jaune, 0, 0, 0, 36), ...ronde(18, 2.58, (i) => tourner(bloc(0.44, 4.2, 0.26, i % 2 ? miel : jaune, 0, 0, 0.06), 0.07)), coulis(2.86, 4.3), rond(1.9, 2, 0.8, jaune, 0, 4.3, 0, 30), coulis(1.96, 5.2), poser(chantilly('raye', 1.7, 3.9, surface('crepi', ['#dca838', '#f0c458', '#fce090', '#fff8d4'], 725)), 0, 5.2, 0), poser(boule(0.42, couleur('#e03048'), 0, 0, 0), 0, 9.3, 0), tube('queuecerise', [[0, 9.6, 0], [0.12, 9.9, 0], [0.34, 10.1, 0]], [0.04, 0.03, 0.03], couleur('#4c7c34'), 5),
      poser(baie(1.1, 1.7, '#7c4018'), 0, 0, 2.72), tube('seuilgateau', serie(13, (i) => { const a = Math.PI - i / 12 * Math.PI; return [Math.cos(a) * 0.7, 1.12 + Math.sin(a) * 0.72, 2.78]; }), serie(13, () => 0.13), orge(), 8), ...ronde(6, 2.86, (i) => (i === 2 || i === 3 ? new T.Group() : poser(baie(0.6, 0.9, '#7c4018'), 0, 1.9, 0)), -1.2, 1.2));
  }
  /** La maison au chapeau : une boite de gaufre, un matelas de creme bleue, et un haut-de-forme. Cinq cases sur trois. */
  function maison_chapeau() {
    const bleu = surface('neige', ['#8cc0dc', '#acd8ec', '#d4f0f8', '#ffffff'], 726), noir = surface('toile', ['#2c1c2c', '#44303c', '#5c4450', '#7c6470'], 727);
    return groupe(bloc(4.6, 2.7, 2.5, gaufre()), ...[-2.24, 2.24].map((x) => rond(0.16, 0.16, 2.8, orge(2), x, 0, 1.2, 10)), bloc(4.7, 0.34, 2.7, bleu, 0, 2.7), ...ligne(9, 4.4, (x, i) => oeuf(0.32, bleu, [1, 1 + ((i * 5) % 4) * 0.34, 0.6], x, 2.66 - ((i * 5) % 4) * 0.07, 1.32)), oeuf(1.9, bleu, [1.06, 0.3, 0.66], 0, 3.06, 0), rond(1.36, 1.36, 0.12, noir, 0, 3.5, 0, 26), rond(0.98, 0.86, 1.5, noir, 0, 3.6, 0, 24), rond(0.9, 0.9, 0.26, couleur('#c4304c'), 0, 3.66, 0, 24), poser(baie(0.9, 1.5, '#5c2c18'), 0, 0, 1.28), ...[-1.4, 1.4].map((x) => groupe(poser(baie(0.6, 0.9, '#ffe4a0'), x, 1.1, 1.28), bloc(0.8, 0.1, 0.24, orge(), x, 1, 1.32))));
  }
  /** Le gateau aux fruits : deux etages de menthe, une rambarde de sucre, et une corbeille de fruits au sommet. Six cases sur quatre. */
  function gateau_fruits() {
    const menthe = surface('crepi', ['#94b878', '#b4d094', '#d4e8b4', '#f4fcdc'], 728), creme = surface('crepi', ['#dcb880', '#f0d4a0', '#fcecc8', '#fffcf0'], 729);
    return groupe(rond(2.7, 2.8, 2.1, creme, 0, 0, 0, 34), coulis(2.74, 2.2), rond(2, 2.1, 1.6, menthe, 0, 2.2, 0, 30), coulis(2.04, 3.9), rond(1.4, 1.5, 0.6, creme, 0, 3.9, 0, 26), coulis(1.42, 4.6, sucre(), 10), ...ronde(9, 2.76, (i) => (i === 4 ? new T.Group() : poser(baie(0.5, 0.9), 0, 0.7, 0)), -1.5, 1.5), ...ronde(5, 2.08, () => poser(baie(0.42, 0.7), 0, 2.7, 0), -1, 1), poser(baie(1, 1.5), 0, 0, 2.9), ...ronde(16, 2.5, () => rond(0.05, 0.05, 0.5, orge(), 0, 2.4, 0, 6)),
      oeuf(0.6, couleur('#e03c44'), [1, 0.94, 1], 0.7, 5.3, 0.2), tube('queuepomme', [[0.7, 5.8, 0.2], [0.76, 6.1, 0.2]], [0.05, 0.04], couleur('#5c3c1c'), 5), ...serie(9, (i) => boule(0.26, couleur(i % 2 ? '#5c3c8c' : '#7450a8'), Math.cos(i * 2.4) * 0.3 - 0.04, 5 + (i % 3) * 0.3, Math.sin(i * 2.4) * 0.3 + 0.5)), ...[0, 1, 2].map((i) => tube('banane' + i, [[-0.4, 4.9, 0.3], [-1 - i * 0.12, 5.3 + i * 0.16, 0.2 - i * 0.1], [-1.1 - i * 0.1, 6 + i * 0.2, 0 - i * 0.14]], [0.14, 0.24, 0.08], couleur('#f8d040'), 8)));
  }
  /** Une boule de glace sur son sucre d'orge. teinte : son parfum. Une case. */
  function arbre_glace({ teinte = 0 } = {}) {
    const [c, f] = [['#f08c30', '#ffc070'], ['#7cc4ec', '#d4f0ff'], ['#f07ca4', '#ffc8dc'], ['#94cc6c', '#dcf4b0']][teinte % 4], r = 0.74 + (teinte % 3) * 0.12, h = 1.7 + (teinte % 3) * 0.3;
    return groupe(rond(0.12, 0.14, h, orge(teinte), 0, 0, 0, 10), rond(0.42, 0.5, 0.18, couleur('#8c5438'), 0, 0, 0, 14), boule(r, couleur(c), 0, h + r * 0.7, 0), ...ronde(9, r * 0.82, (i) => oeuf(r * 0.24, sucre(), [1, 1.3 + (i % 3) * 0.5, 0.6], 0, h + r * 1.1, 0)), oeuf(r * 0.92, sucre(), [1, 0.5, 1], 0, h + r * 1.34, 0), boule(r * 0.16, couleur(f), 0, h + r * 1.86, 0));
  }
  /** Un cornet qui vole au bout de sa ficelle. teinte : sa hauteur et sa couleur. Une case ; on passe a cote. */
  function cornet_volant({ teinte = 0 } = {}) {
    const h = 6 + (teinte % 4) * 1.3, m = teinte % 2 ? surface('rayures', ['#c8541c', '#e8843c', '#ffd8a0', '#fff4dc'], 730) : gaufre(), nef = groupe(rond(0.62, 0.04, 1.6, m, 0, 0, 0, 16), oeuf(0.66, sucre(), [1, 0.6, 1], 0, 1.62, 0), ...ronde(8, 0.56, (i) => oeuf(0.17, sucre(), [1, 1.4 + (i % 3) * 0.5, 0.6], 0, 1.42, 0)), boule(0.16, couleur('#e03c54'), 0, 2.06, 0)), g = groupe(poser(nef, 0, h, 0), tube('ficelle' + teinte % 4, [[0, 0.1, 0], [0.12, h * 0.5, 0], [0, h, 0]], [0.02, 0.02, 0.02], couleur('#c8a878'), 4), rond(0.16, 0.24, 0.14, couleur('#c4304c'), 0, 0, 0, 10));
    return M.vivre(g, (t) => { nef.position.x = Math.sin(t * 0.5 + teinte * 2) * 0.12; nef.rotation.z = Math.sin(t * 0.5 + teinte * 2) * 0.05; });
  }
  /** Le pont de gaufre : une arche bordee de perles, au-dessus de l'avenue. Douze cases sur deux ; on passe dessous. */
  function pont_gaufre() {
    const arc = (r) => serie(21, (i) => { const a = Math.PI - i / 20 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r * 0.86, 0]; });
    return groupe(tube('pontgaufre', arc(5.2), serie(21, () => 0.42), gaufre(), 10), ...arc(5.7).filter((_, i) => i > 1 && i < 19).map(([x, y], i) => boule(0.3, couleur(i % 2 ? '#fff4f0' : '#f8a8c0'), x, y, 0)), ...[-1, 1].map((s) => groupe(rond(0.72, 0.9, 1.3, rose(), s * 5.2, 0, 0, 20), poser(coulis(0.74, 1.4, sucre(), 9), s * 5.2, 0, 0))));
  }

  // --- Wano ---------------------------------------------------------------------------------------------------------------
  const laque = () => couleur('#c8303c'), nuit = () => couleur('#2c2434'), blanc = () => surface('crepi', ['#c8bcc4', '#e0d8d8', '#f4f0ec', '#ffffff'], 741), violet = () => surface('tuiles', ['#342c5c', '#4c4480', '#7068a8', '#a8a0d4'], 742), pierre = () => surface('moellon', ['#5c5044', '#7c6c58', '#a08c70', '#ccb894'], 743), mousse = () => surface('feuilles', ['#1c5c40', '#2c7c4c', '#58a860', '#a4d880'], 744), orfin = () => surface('tuiles', ['#8c5c14', '#bc8824', '#e4b444', '#fce48c'], 745);
  /** Un toit releve aux quatre coins. l, p : ses murs ; h : sa hauteur ; reste : la part des murs de l'etage du dessus. */
  const toiture = (l, p, h, reste, m = violet()) => groupe(maille(`toiture${l}_${p}_${h}_${reste}`, () => anneaux(l, p, [[1.42, 1.5, 0.3], [1.26, 1.3, 0.06], [1.04, 1.06, 0.16], [reste + 0.16, reste + 0.16, h * 0.6], [reste, reste, h]], 9), m));
  /** Une rambarde rouge en rond ou en long. */
  const rambarde = (l, m) => groupe(bloc(l, 0.08, 0.08, m, 0, 0.5), bloc(l, 0.06, 0.06, m, 0, 0.26), ...ligne(Math.max(2, Math.round(l * 1.4)), l - 0.1, (x) => bloc(0.09, 0.6, 0.09, m, x)));
  /** Le chateau de la capitale des fleurs : un rocher a cascades, un donjon blanc aux toits violets, et le pin geant qui s'enroule au-dessus. Quatorze cases sur sept. */
  function chateau_fleurs() {
    const etage = (y, l, p, h, haut, reste) => groupe(bloc(l, h, p, blanc(), 0, y, 0), ...ligne(Math.round(l * 1.2), l - 0.7, (x) => bloc(0.22, 0.42, 0.06, couleur('#4c4870'), x, y + h * 0.4, p / 2)), poser(toiture(l, p, haut, reste), 0, y + h, 0)), tronc = surface('ecailles', ['#5c3c28', '#84583c', '#ac7c54', '#d8a878'], 746);
    const roche = tour('rocherfleurs', [[3.9, 0], [3.5, 1], [3.2, 2.6], [3.3, 4], [2.9, 4.9], [2.4, 5.2], [0.1, 5.3]], pierre(), 30), pin = tube('pingeant', [[3, 0.2, -1], [4.3, 2.6, -1.5], [5.3, 6, -1.6], [5.1, 9.6, -1.5], [3.4, 12.4, -1.3], [0.6, 13.4, -1], [-2, 12.6, -0.8], [-3.2, 10.9, -0.6]], [1, 0.9, 0.78, 0.66, 0.54, 0.44, 0.32, 0.18], tronc, 12), nuage = (r, x, y, z) => groupe(oeuf(r, mousse(), [1.5, 0.46, 1], x, y, z), oeuf(r * 0.7, mousse(), [1.4, 0.5, 1], x - r * 0.9, y + r * 0.16, z + 0.2), oeuf(r * 0.66, mousse(), [1.4, 0.5, 1], x + r * 0.9, y + r * 0.1, z + 0.1));
    const socle = groupe(roche, ...serie(5, (i) => { const u = -1 + i * 0.5; return poser(tourner(EAUX3D.chute(0.52, 3.6 + (i % 2) * 0.9, { graine: 11 + i, levre: 0.24 }), 0, u * 0.9, 0), Math.sin(u) * 3.5, 0.3, Math.cos(u) * 3.4); }).filter((_, i) => i !== 2), ...serie(6, (i) => oeuf(0.6 + (i % 2) * 0.2, mousse(), [1.3, 0.6, 1], Math.cos(i * 1.05) * 3.2, 1 + (i % 3) * 1.5, Math.sin(i * 1.05) * 2.7))), corps = groupe(
      bloc(5.6, 0.2, 4.4, laque(), 0, 5.2, 0), poser(rambarde(5.6, laque()), 0, 5.4, 2.1), ...[-1, 1].map((s) => poser(tourner(rambarde(4.2, laque()), 0, Math.PI / 2, 0), s * 2.7, 5.4, 0)), etage(5.3, 4.2, 3.2, 1.3, 1, 0.74), etage(7.4, 3.1, 2.36, 1, 0.9, 0.7), etage(9.1, 2.2, 1.7, 0.9, 1.3, 0.2), ...[-1, 1].map((s) => groupe(tube('dauphin' + s, [[s * 0.2, 11.3, 0], [s * 0.42, 11.5, 0], [s * 0.4, 11.9, 0]], [0.13, 0.11, 0.05], orfin(), 7))),
      pin, nuage(1.7, 3.3, 13.1, -1), nuage(1.9, 0.2, 14.1, -0.8), nuage(1.3, -3.3, 10.9, -0.3), nuage(1.1, 5.9, 9.6, -1), nuage(1, 6, 6.4, -1.1), nuage(0.9, 5.4, 4.4, -1));
    socle.scale.y = 0.62; corps.position.y = -1.95;
    return groupe(socle, corps,
      bloc(3.8, 2.2, 0.9, nuit(), 0, 0, 3.3), ...[-1.7, 1.7].map((x) => rond(0.2, 0.24, 2.4, laque(), x, 0, 3.7, 12)), bloc(1.7, 1.9, 0.1, couleur('#4c3020'), 0, 0, 3.78), ...[-0.42, 0.42].map((x) => groupe(bloc(0.76, 1.8, 0.06, orfin(), x, 0, 3.83), boule(0.07, nuit(), x * 0.3, 0.9, 3.9))), poser(maille('toitporte', () => anneaux(4, 1.5, [[1.3, 1.6, 0.4], [1.16, 1.34, 0.12], [0.9, 0.9, 0.34], [0.72, 0.3, 1], [0.7, 0.04, 1.06]], 9), orfin()), 0, 2.2, 3.4), tube('fronton', [[-1.6, 2.5, 4.3], [-0.7, 2.7, 4.4], [0, 3.2, 4.4], [0.7, 2.7, 4.4], [1.6, 2.5, 4.3]], [0.12, 0.16, 0.2, 0.16, 0.12], orfin(), 8));
  }
  /** Le grand pont rouge en arc, entre ses deux portes noires. l : sa longueur. Trois cases de profondeur. */
  function pont_wa({ l = 14 } = {}) {
    const r = l / 2 - 1.4, h = r * 0.62, arc = (dy, z) => serie(17, (i) => { const a = Math.PI - i / 16 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * h + dy, z]; }), porte = (x) => groupe(...[-0.9, 0.9].map((z) => bloc(0.32, 3.9, 0.32, nuit(), x, 0, z)), poser(tourner(groupe(bloc(2.9, 0.26, 0.4, nuit(), 0, 0, 0), ...[-1, 1].map((s) => tourner(bloc(0.7, 0.24, 0.42, nuit(), s * 1.6, 0.06, 0), 0, 0, s * 0.3)), bloc(2.5, 0.16, 0.24, nuit(), 0, -0.7, 0), bloc(2.9, 0.08, 0.5, violet(), 0, 0.26, 0)), 0, Math.PI / 2, 0), x, 3.9, 0));
    return groupe(...[-0.9, 0.9].flatMap((z) => [tube(`arcwa${l}${z}`, arc(0, z), serie(17, () => 0.17), laque(), 8), tube(`mainwa${l}${z}`, arc(0.72, z), serie(17, () => 0.08), laque(), 6)]), ...arc(0, 0).map(([x, y], i) => groupe(tourner(poser(bloc(l / 15, 0.12, 1.8, surface('planche', ['#8c2430', '#b43c40', '#d8605c', '#f49c8c'], 747), 0, 0, 0), x, y, 0), 0, 0, 0), ...(i % 2 ? [] : [-0.9, 0.9].map((z) => groupe(bloc(0.1, 0.74, 0.1, laque(), x, y, z), boule(0.12, orfin(), x, y + 0.86, z)))))), ...serie(5, (i) => { const x = (i - 2) * r * 0.36; return bloc(0.16, Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * h, 0.16, laque(), x, 0, 0); }), porte(-l / 2 + 0.8), porte(l / 2 - 0.8));
  }
  /** La pagode aux cinq toits. Quatre cases sur quatre. */
  function pagode() {
    const r = laque();
    return groupe(bloc(3.4, 0.4, 3.4, pierre()), ...serie(5, (i) => { const c = 2.5 - i * 0.32, y = 0.4 + i * 1.62; return groupe(bloc(c, 1.1, c, blanc(), 0, y, 0), ...[-1, 1].flatMap((s) => [bloc(0.13, 1.1, 0.13, r, s * c / 2, y, c / 2), bloc(0.13, 1.1, 0.13, r, s * c / 2, y, -c / 2)]), bloc(c * 0.36, 0.76, 0.06, couleur('#5c2430'), 0, y + 0.08, c / 2), poser(rambarde(c * 1.1, r), 0, y - 0.02, c / 2 + 0.16), poser(toiture(c, c, 0.62, 0.8), 0, y + 1.1, 0)); }), rond(0.05, 0.09, 1.9, orfin(), 0, 8.4, 0, 8), ...serie(5, (i) => rond(0.2 - i * 0.02, 0.2 - i * 0.02, 0.06, orfin(), 0, 8.8 + i * 0.24, 0, 12)), boule(0.12, orfin(), 0, 10.3, 0));
  }

  return { sucette_geante, tour_boules, gateau_raye, maison_chapeau, gateau_fruits, arbre_glace, cornet_volant, pont_gaufre, chateau_fleurs, pont_wa, pagode };
})(THREE, KIT, BATI, LOGIS, ATELIER3D, MONUMENTS3D, DECOUPE3D);
