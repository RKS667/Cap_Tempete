// Les obstacles d'un combat, dans la matiere de chaque ile. bloc : plein, il arrete les tirs, il remplit sa case ; abri : une bordure basse, on se tient derriere. Quelle ile a quoi : js/obstacles.js.
var OBSTACLES3D = (function (K, B, LOGIS, A, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, globe } = K, { rond, boule, poser } = B, { surface } = LOGIS, { tourner, tour, tube } = A, { oeuf, roc, decoupe } = DECOUPE3D, DROIT = Math.PI / 2, TOUR = Math.PI * 2;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), enRond = (n, r, f, de = 0) => repeter(n, (i) => { const a = de + i / n * TOUR; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); });
  const TONS = {
    bois: ['planche', ['#5c4030', '#7c5a40', '#a07c58', '#c8a47c'], 760], ecorce: ['rondins', ['#3c2a20', '#5a4030', '#7c5a40', '#a07c58'], 761], aubier: ['poli', ['#a88458', '#c4a070', '#dcbc8c', '#f0d8ac'], 762], mousse: ['moellon', ['#3c5040', '#54705a', '#749472', '#a4bc8c'], 763],
    feuille: ['feuilles', ['#1d3a2b', '#2f5c38', '#4c8444', '#84b458'], 764], racine: ['ecorce', ['#5c4c44', '#7c6a5c', '#a08c78', '#c8b49c'], 765], glace: ['poli', ['#6c9cc4', '#98c4e0', '#c8e4f0', '#ffffff'], 766], neige: ['neige', ['#b8c4dc', '#d4dcec', '#ecf0f8', '#ffffff'], 767],
    gres: ['blocs', ['#a07c50', '#c09868', '#dcb888', '#f4dcb4'], 768], ruine: ['blocs', ['#5c5c4c', '#7c7c64', '#a09c7c', '#c8c4a0'], 769], or: ['poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 770], blanc: ['tole', ['#98a4b8', '#bcc8d8', '#dce4ec', '#fafcff'], 771],
    sac: ['toile', ['#847454', '#a4946c', '#c4b48c', '#e4d8b4'], 772], tombe: ['moellon', ['#34344c', '#4c4c68', '#6c6c88', '#9c9cb4'], 773], fer: ['tole', ['#2c3038', '#444a54', '#646c78', '#989ca4'], 774], granit: ['blocs', ['#44485c', '#60647a', '#848a9c', '#b4b8c4'], 775],
    basalte: ['moellon', ['#241c24', '#3a2c34', '#544448', '#786460'], 776], laque: ['planche', ['#2c1c24', '#44282c', '#643838', '#8c5448'], 777], danger: ['rayures', ['#2c2828', '#3c3430', '#d8a430', '#f4cc54'], 778], futur: ['lisse', ['#a8b8c8', '#c8d4e0', '#e4ecf4', '#ffffff'], 779],
    biscuit: ['crepi', ['#8c5a30', '#b07c44', '#d0a060', '#ecc88c'], 780], rose: ['crepi', ['#c86c88', '#e08ca4', '#f4b4c4', '#ffdce4'], 781], creme: ['lisse', ['#d8c4b4', '#f0e0d0', '#fcf4e8', '#ffffff'], 782], sucre: ['rayures', ['#c02c3c', '#d84454', '#f0e8e4', '#ffffff'], 783],
    paille: ['chaume', ['#8c7030', '#b09040', '#d4b45c', '#f0dc94'], 784], bambou: ['roseaux', ['#5c6c34', '#7c8c44', '#a0b05c', '#ccd48c'], 785], corail: ['crepi', ['#b04c64', '#d46c7c', '#f0989c', '#ffccc4'], 786], nacre: ['poli', ['#8cb4c4', '#b4d4dc', '#d8ecec', '#ffffff'], 787],
    recif: ['moellon', ['#3c5074', '#587090', '#7c98b0', '#b0c8d4'], 788], noir: ['moellon', ['#20283c', '#343e58', '#505c78', '#7c88a0'], 789], terre: ['crepi', ['#8c4c34', '#b06844', '#cc885c', '#e8b088'], 790], pierre: ['moellon', ['#5c5450', '#7c726a', '#a09488', '#c8bcac'], 791],
  };
  TONS.racine[0] = 'rondins'; // l'ecorce des racines n'est qu'une autre teinte de rondins
  const m = (nom) => surface(...TONS[nom]), IVOIRE = '#f0e4c4', CORDE = '#c8b080';
  /** Un bloc pose sur son pied, meme une fois tourne. */
  const cale = (...x) => groupe(bloc(...x));
  /** Un cylindre couche d'est en ouest, son bout d'une autre matiere. */
  const couche = (r, l, matiere, bout) => groupe(tourner(groupe(rond(r, r, l, matiere, 0, -l / 2, 0, 12), ...(bout ? [rond(r * 0.8, r * 0.8, l + 0.02, bout, 0, -l / 2 - 0.01, 0, 12)] : [])), 0, 0, DROIT));
  /** Trois choses couchees : deux dessous, une dessus. */
  const pile = (r, faire) => [[r, -r], [r, r], [r * 2.72, 0]].map(([y, z], i) => poser(faire(i), (i - 1) * 0.03, y, z));
  const chaine = (cle, points) => tube('chaineobs' + cle, points, points.map(() => 0.035), m('fer'), 6), panneau = (r, e, matiere, x, y, z) => poser(tourner(groupe(rond(r, r, e, matiere, 0, -e / 2, 0, 18)), DROIT), x, y, z);
  const barreaux = (n, h, matiere) => repeter(n, (i) => { const x = -0.42 + i * 0.84 / (n - 1); return groupe(rond(0.022, 0.022, h, matiere, x, 0, 0, 6), rond(0.003, 0.04, 0.11, matiere, x, h, 0, 6)); });

  const FAMILLES = {
    caisses: { bloc: (n) => K.pileCaisses(n), abri: () => K.barricade() },
    rondins: {
      bloc: () => groupe(...pile(0.215, () => couche(0.215, 0.9, m('ecorce'), m('aubier'))), poser(oeuf(0.13, m('feuille'), [1.2, 0.6, 1]), 0.3, 0.06, 0.42)),
      abri: () => groupe(...[-0.4, 0, 0.4].map((x) => rond(0.055, 0.065, 0.5, m('ecorce'), x, 0, 0, 8)), poser(couche(0.05, 0.96, m('ecorce'), m('aubier')), 0, 0.17, 0.05), poser(couche(0.05, 0.96, m('ecorce'), m('aubier')), 0, 0.37, 0.05)),
    },
    jungle: {
      bloc: () => groupe(roc(0.4, m('mousse'), [1.04, 1.16, 0.96], -0.04, 0.38, -0.02), roc(0.22, m('mousse'), [1, 1, 1], 0.28, 0.18, 0.28, 2), oeuf(0.21, m('feuille'), [1.3, 0.6, 1.1], -0.04, 0.84, -0.04), oeuf(0.13, m('feuille'), [1.1, 0.9, 1], -0.27, 0.12, 0.3)),
      abri: () => groupe(poser(couche(0.15, 0.94, m('ecorce'), m('aubier')), 0, 0.15, 0), oeuf(0.16, m('feuille'), [1.5, 0.5, 0.8], -0.16, 0.31, 0), rond(0.03, 0.04, 0.12, couleur(IVOIRE), 0.24, 0.27, 0.02, 8), oeuf(0.09, couleur('#d8503c'), [1, 0.6, 1], 0.24, 0.4, 0.02), rond(0.022, 0.03, 0.08, couleur(IVOIRE), 0.36, 0.27, 0.04, 8), oeuf(0.06, couleur('#d8503c'), [1, 0.6, 1], 0.36, 0.36, 0.04)),
    },
    mangrove: {
      bloc: () => groupe(rond(0.2, 0.3, 0.72, m('racine'), 0, 0.04, 0, 12), ...enRond(6, 1, (x, z, a, i) => tube('racineobs' + i, [[x * 0.12, 0.62, z * 0.12], [x * 0.3, 0.42, z * 0.3], [x * 0.38, 0.16, z * 0.38], [x * 0.46, -0.04, z * 0.46]], [0.1, 0.09, 0.07, 0.05], m('racine'), 7), 0.4), oeuf(0.24, m('feuille'), [1.3, 0.5, 1.3], 0, 0.8, 0), boule(0.17, globe('#c8f4ff', 0.5), 0.3, 0.82, 0.2)),
      abri: () => groupe(tube('racinebas1', [[-0.48, -0.03, 0], [-0.26, 0.34, 0], [0.02, 0.26, 0.02], [0.24, -0.03, 0.02]], [0.06, 0.08, 0.08, 0.06], m('racine'), 8), tube('racinebas2', [[-0.12, -0.03, 0.05], [0.12, 0.3, 0.04], [0.34, 0.4, 0], [0.48, -0.03, 0]], [0.05, 0.07, 0.07, 0.05], m('racine'), 8), boule(0.09, globe('#c8f4ff', 0.5), -0.2, 0.5, 0)),
    },
    glace: {
      bloc: () => groupe(poser(tourner(cale(0.5, 0.48, 0.52, m('glace')), 0, 0.08), -0.2, 0, 0.02), poser(tourner(cale(0.42, 0.42, 0.46, m('glace')), 0, -0.2), 0.26, 0, 0.06), poser(tourner(cale(0.44, 0.4, 0.42, m('glace')), 0, 0.42), -0.04, 0.47, 0), bloc(0.42, 0.06, 0.4, m('neige'), -0.04, 0.86, 0), oeuf(0.2, m('neige'), [1.6, 0.5, 1], -0.16, 0.04, 0.32)),
      abri: () => groupe(bloc(0.96, 0.24, 0.17, m('neige')), ...[-0.34, 0, 0.34].map((x, i) => poser(tourner(cale(0.24, 0.18, 0.15, m(i === 1 ? 'glace' : 'neige')), 0, i * 0.1), x, 0.24, 0)), oeuf(0.12, m('neige'), [1.7, 0.6, 0.8], 0.2, 0.03, 0.08)),
    },
    gres: {
      bloc: () => groupe(rond(0.36, 0.37, 0.42, m('gres'), -0.05, 0, -0.02, 16), rond(0.4, 0.4, 0.07, m('gres'), -0.05, 0.42, -0.02, 16), poser(tourner(rond(0.31, 0.33, 0.38, m('gres'), 0, 0, 0, 16), 0.07, 0, -0.1), -0.02, 0.5, 0), oeuf(0.2, surface('sable', ['#b08850', '#cca468', '#e4c48c', '#f4dcac'], 792), [1.5, 0.5, 1], 0.22, 0.02, 0.32)),
      abri: () => groupe(...[-0.33, 0, 0.33].map((x, i) => bloc(0.31, 0.22, 0.17, m('gres'), x, 0, i === 1 ? 0.01 : 0)), poser(tourner(cale(0.34, 0.19, 0.15, m('gres')), 0, 0.06), -0.22, 0.22, 0), poser(tourner(cale(0.26, 0.15, 0.15, m('gres')), 0, -0.12), 0.26, 0.22, 0)),
    },
    nuage: {
      bloc: () => { const c = m('neige'); return groupe(...[[0.28, -0.18, 0.24, 0.08], [0.26, 0.2, 0.22, 0.14], [0.27, 0, 0.26, -0.18], [0.27, -0.1, 0.58, 0], [0.22, 0.18, 0.54, 0.02], [0.2, 0.02, 0.86, 0]].map(([r, x, y, z]) => boule(r, c, x, y, z)), poser(tourner(rond(0.09, 0.09, 0.04, m('or'), 0, 0, 0, 14), DROIT), 0.04, 0.5, 0.27)); },
      abri: () => groupe(...[-0.37, -0.13, 0.12, 0.36].map((x, i) => boule([0.13, 0.18, 0.16, 0.13][i], m('neige'), x, [0.12, 0.17, 0.15, 0.12][i], 0)), ...[-0.24, 0, 0.24].map((x) => boule(0.12, m('neige'), x, 0.32, 0))),
    },
    ruine: {
      bloc: () => groupe(bloc(0.84, 0.44, 0.78, m('ruine')), bloc(0.86, 0.06, 0.8, m('or'), 0, 0.3, 0), poser(tourner(cale(0.56, 0.4, 0.54, m('ruine')), 0, 0.24), -0.06, 0.44, -0.04), oeuf(0.17, m('feuille'), [1.4, 0.5, 1.1], -0.08, 0.85, -0.02), oeuf(0.11, m('feuille'), [1.3, 0.7, 1], 0.25, 0.06, 0.34)),
      abri: () => groupe(bloc(0.96, 0.22, 0.17, m('ruine')), bloc(0.4, 0.2, 0.16, m('ruine'), -0.24, 0.22, 0), poser(tourner(cale(0.2, 0.13, 0.14, m('ruine')), 0, 0.3), 0.3, 0.22, 0), oeuf(0.11, m('feuille'), [1.6, 0.5, 0.9], 0.08, 0.24, 0.02)),
    },
    marine: {
      bloc: () => groupe(bloc(0.84, 0.5, 0.7, m('blanc')), bloc(0.86, 0.12, 0.72, couleur('#2c5c9c'), 0, 0.19, 0), poser(tourner(groupe(bloc(0.52, 0.38, 0.48, m('blanc')), bloc(0.54, 0.09, 0.5, couleur('#2c5c9c'), 0, 0.14, 0)), 0, 0.22), -0.1, 0.5, 0), oeuf(0.14, m('sac'), [1.3, 0.7, 0.9], 0.28, 0.58, 0.1)),
      abri: () => groupe(...[-0.32, 0, 0.32].map((x) => oeuf(0.16, m('sac'), [1.1, 0.62, 0.7], x, 0.1, 0)), ...[-0.17, 0.16].map((x) => oeuf(0.16, m('sac'), [1.1, 0.62, 0.68], x, 0.27, 0)), oeuf(0.15, m('sac'), [1.1, 0.6, 0.66], 0, 0.43, 0)),
    },
    tombes: {
      bloc: () => { const dalle = (cle, l, h, e) => decoupe('tombeobs' + cle, [[-l, 0], [l, 0], [l, h * 0.66], [l * 0.72, h * 0.9], [0, h], [-l * 0.72, h * 0.9], [-l, h * 0.66]], e, m('tombe')); return groupe(bloc(0.88, 0.16, 0.62, m('tombe'), 0, 0, -0.02), poser(tourner(dalle('a', 0.33, 0.92, 0.24), -0.04, 0, 0.04), -0.06, 0.14, -0.06), bloc(0.06, 0.34, 0.03, couleur('#c4c4d8'), -0.08, 0.48, 0.09), bloc(0.22, 0.06, 0.03, couleur('#c4c4d8'), -0.08, 0.65, 0.09), poser(tourner(dalle('b', 0.17, 0.44, 0.13), 0.02, -0.3, -0.12), 0.3, 0.02, 0.28), oeuf(0.13, m('mousse'), [1.4, 0.5, 1], -0.28, 0.16, 0.24)); },
      abri: () => groupe(bloc(0.96, 0.12, 0.17, m('tombe')), poser(groupe(...barreaux(7, 0.32, m('fer'))), 0, 0.12, 0), bloc(0.94, 0.035, 0.04, m('fer'), 0, 0.34, 0)),
    },
    prison: {
      bloc: () => groupe(bloc(0.86, 0.5, 0.78, m('granit')), poser(tourner(cale(0.6, 0.4, 0.58, m('granit')), 0, 0.2), -0.05, 0.5, -0.02), ...[-0.26, 0.26].map((x) => bloc(0.09, 0.52, 0.81, m('fer'), x, 0, 0)), chaine('bloc', [[-0.4, 0.5, 0.3], [-0.2, 0.36, 0.44], [0.05, 0.3, 0.45], [0.26, 0.42, 0.43], [0.42, 0.52, 0.28]]), boule(0.1, m('fer'), 0.38, 0.09, 0.42)),
      abri: () => groupe(...[-0.32, 0.02, 0.34].map((x, i) => bloc(0.31, [0.34, 0.26, 0.38][i], 0.17, m('granit'), x, 0, 0)), chaine('abri', [[-0.46, 0.34, 0.09], [-0.2, 0.2, 0.12], [0.1, 0.17, 0.12], [0.34, 0.36, 0.1], [0.46, 0.2, 0.1]])),
    },
    lave: {
      bloc: () => groupe(...[[0, -0.08, 0.98, 0.21], [-0.27, 0.06, 0.66, 0.19], [0.27, 0, 0.74, 0.19], [0.06, 0.27, 0.46, 0.18], [-0.2, 0.32, 0.26, 0.14]].map(([x, z, h, r]) => rond(r * 0.96, r, h, m('basalte'), x, 0, z, 6)), ...[[-0.1, 0.2, 0.3], [0.18, 0.18, 0.34], [-0.3, 0.27, 0.2]].map(([x, z, h]) => bloc(0.035, h, 0.03, lueur('#ff7a2c', 1.5), x, 0.02, z))),
      abri: () => groupe(...repeter(5, (i) => rond(0.105, 0.11, [0.32, 0.44, 0.3, 0.4, 0.28][i], m('basalte'), -0.38 + i * 0.19, 0, 0, 6)), ...[-0.28, 0.1].map((x) => bloc(0.03, 0.2, 0.03, lueur('#ff7a2c', 1.5), x, 0.02, 0.09))),
    },
    oni: {
      bloc: () => groupe(bloc(0.84, 0.54, 0.7, m('laque')), ...[-0.3, 0.3].map((x) => bloc(0.08, 0.57, 0.73, m('fer'), x, 0, 0)), bloc(0.87, 0.07, 0.73, m('fer'), 0, 0.5, 0), poser(couche(0.2, 0.6, m('laque'), couleur('#b83830')), 0, 0.76, -0.02), ...[-0.2, 0.2].map((x) => poser(couche(0.21, 0.05, m('or')), x, 0.76, -0.02)), ...[-1, 1].map((s) => tube('corneobs' + s, [[s * 0.3, 0.4, 0.35], [s * 0.4, 0.5, 0.46], [s * 0.38, 0.7, 0.48]], [0.07, 0.05, 0.012], couleur(IVOIRE), 8))),
      abri: () => groupe(...repeter(6, (i) => tourner(groupe(rond(0.055, 0.06, 0.36 + (i % 2) * 0.08, m('laque'), 0, 0, 0, 8), rond(0.004, 0.055, 0.13, couleur(IVOIRE), 0, 0.36 + (i % 2) * 0.08, 0, 8)), 0.14)).map((q, i) => poser(q, -0.4 + i * 0.16, 0, -0.03)), poser(couche(0.028, 0.96, couleur('#b83830')), 0, 0.22, 0.08)),
    },
    labo: {
      bloc: () => groupe(...[[-0.23, -0.14, '#7cf0a0'], [0.24, -0.1, '#ff6c9c'], [0, 0.24, '#7cf0a0']].map(([x, z, t], i) => groupe(rond(0.21, 0.21, 0.66, m('fer'), x, 0, z, 16), rond(0.217, 0.217, 0.13, m('danger'), x, 0.28, z, 16), ...[0.06, 0.56].map((y) => rond(0.225, 0.225, 0.04, m('fer'), x, y, z, 16)), rond(0.13, 0.13, 0.03, lueur(t, 1.1), x, 0.66, z, 14))), poser(couche(0.17, 0.5, m('danger'), m('fer')), 0, 0.86, -0.06)),
      abri: () => groupe(bloc(0.96, 0.15, 0.06, m('danger'), 0, 0.28, 0.02), bloc(0.96, 0.09, 0.05, m('danger'), 0, 0.09, 0.02), ...[-0.4, 0.4].map((x) => groupe(bloc(0.07, 0.46, 0.1, m('fer'), x, 0, 0), boule(0.05, lueur('#ff5c5c', 1.3), x, 0.51, 0)))),
    },
    futur: {
      bloc: () => groupe(tour('capsuleobs', [[0.4, 0], [0.44, 0.08], [0.44, 0.5], [0.4, 0.62], [0.3, 0.76], [0.14, 0.84], [0.001, 0.86]], m('futur'), 22), rond(0.45, 0.45, 0.045, lueur('#6cf0ff', 1.3), 0, 0.42, 0, 22), rond(0.46, 0.46, 0.05, couleur('#e88cb4'), 0, 0.06, 0, 22), poser(tourner(rond(0.13, 0.13, 0.04, lueur('#6cf0ff', 1.1), 0, 0, 0, 18), DROIT), 0, 0.24, 0.42), rond(0.012, 0.012, 0.2, m('fer'), 0, 0.84, 0, 6), boule(0.045, lueur('#ff9cf0', 1.3), 0, 1.06, 0)),
      abri: () => groupe(...[-0.42, 0.42].map((x) => tour('borneobs', [[0.075, 0], [0.08, 0.05], [0.06, 0.4], [0.03, 0.48], [0.001, 0.49]], m('futur'), 14)).map((q, i) => poser(q, i ? 0.4 : -0.4, 0, 0)), ...[0.12, 0.24, 0.36].map((y) => bloc(0.74, 0.03, 0.03, lueur('#6cf0ff', 1.3), 0, y, 0))),
    },
    gateau: {
      bloc: () => groupe(rond(0.42, 0.42, 0.3, m('biscuit'), 0, 0, 0, 20), rond(0.445, 0.44, 0.09, m('creme'), 0, 0.27, 0, 20), rond(0.32, 0.32, 0.28, m('rose'), 0, 0.36, 0, 18), rond(0.345, 0.34, 0.08, m('creme'), 0, 0.62, 0, 18), ...enRond(6, 0.38, (x, z, a, i) => oeuf(0.065, i % 2 ? couleur('#d8303c') : m('creme'), [1, 1, 1], x, 0.4, z)), ...enRond(5, 0.2, (x, z) => boule(0.06, m('creme'), x, 0.72, z)), oeuf(0.13, couleur('#d8303c'), [1, 1.25, 1], 0, 0.84, 0), oeuf(0.07, couleur('#4c8c3c'), [1.4, 0.4, 1.4], 0, 0.98, 0)),
      abri: () => groupe(...[-0.24, 0, 0.24].map((x, i) => groupe(poser(tourner(cale(0.22, 0.36, 0.09, m('biscuit')), 0, 0, (i - 1) * -0.03), x, 0, 0), ...[0.09, 0.2, 0.3].map((y) => boule(0.018, couleur('#6c3c1c'), x, y, 0.05)))), ...[-0.42, 0.42].map((x) => rond(0.05, 0.05, 0.46, m('sucre'), x, 0, 0, 10)), bloc(0.8, 0.05, 0.12, m('creme'), 0, 0.35, 0)),
    },
    wano: {
      bloc: () => groupe(...pile(0.215, () => groupe(couche(0.21, 0.86, m('paille'), m('paille')), ...[-0.28, 0, 0.28].map((x) => poser(couche(0.222, 0.05, couleur('#8c6c34')), x, 0, 0))))),
      abri: () => groupe(...repeter(8, (i) => rond(0.036, 0.036, 0.44 + (i % 2) * 0.05, m('bambou'), -0.42 + i * 0.12, 0, 0, 8)), ...[0.13, 0.33].map((y) => poser(couche(0.028, 0.96, m('bambou')), 0, y, 0.045)), ...[-0.3, 0.06, 0.42].map((x) => bloc(0.05, 0.07, 0.1, couleur('#5c3c28'), x, 0.3, 0.03))),
    },
    geant: {
      bloc: () => { const fer = m('fer'); return groupe(rond(0.42, 0.45, 0.7, m('ecorce'), 0, 0, -0.04, 16), rond(0.36, 0.36, 0.03, m('aubier'), 0, 0.7, -0.04, 16), rond(0.2, 0.2, 0.035, m('bois'), 0, 0.7, -0.04, 14), poser(tourner(groupe(panneau(0.3, 0.07, couleur('#b8443c'), 0, 0, 0), panneau(0.32, 0.05, fer, 0, 0, -0.01), panneau(0.09, 0.13, m('or'), 0, 0, 0.01), bloc(0.56, 0.05, 0.02, couleur(IVOIRE), 0, -0.025, 0.04)), -0.16), -0.06, 0.32, 0.45), poser(tourner(groupe(rond(0.03, 0.035, 0.6, m('bois'), 0, 0, 0, 8), decoupe('hacheobs', [[0.02, 0.42], [0.26, 0.32], [0.3, 0.52], [0.26, 0.7], [0.02, 0.58]], 0.05, fer)), 0, 0.3, 0.24), 0.1, 0.62, -0.06)); },
      abri: () => groupe(...[['#b8443c', -0.31], ['#3c6ca4', 0], ['#d8a43c', 0.31]].map(([t, x]) => groupe(panneau(0.17, 0.05, couleur(t), x, 0.21, 0.01), panneau(0.182, 0.035, m('fer'), x, 0.21, 0), panneau(0.05, 0.09, m('or'), x, 0.21, 0.02))), poser(couche(0.035, 0.96, m('ecorce')), 0, 0.42, -0.02), ...[-0.44, 0.44].map((x) => rond(0.035, 0.04, 0.46, m('ecorce'), x, 0, -0.02, 8))),
    },
    jouets: {
      bloc: () => { const cube = (c, t, d) => groupe(bloc(c, c, c, couleur(t)), bloc(c * 0.7, c * 0.7, c + 0.02, couleur(d), 0, c * 0.15, 0), bloc(c + 0.02, c * 0.7, c * 0.7, couleur(d), 0, c * 0.15, 0)); return groupe(poser(tourner(cube(0.46, '#c8443c', '#f0d890'), 0, 0.1), -0.22, 0, 0), poser(tourner(cube(0.42, '#3c7cb4', '#f4ecd8'), 0, -0.16), 0.25, 0, 0.06), poser(tourner(cube(0.38, '#e0a838', '#fff4d8'), 0, 0.4), -0.02, 0.46, 0.02), boule(0.13, couleur('#4ca46c'), 0.3, 0.55, 0.1), oeuf(0.13, couleur('#e87ca0'), [1, 1, 1], 0.02, 0.13, 0.38)); },
      abri: () => groupe(bloc(0.94, 0.2, 0.17, m('terre')), bloc(0.96, 0.05, 0.19, m('terre'), 0, 0.18, 0), ...[-0.27, 0, 0.27].map((x) => oeuf(0.12, m('feuille'), [1.1, 0.7, 0.8], x, 0.27, 0)), ...[-0.36, -0.16, 0.06, 0.26, 0.4].map((x, i) => groupe(poser(tourner(rond(0.07, 0.07, 0.025, couleur(i % 2 ? '#f08c3c' : '#f8cc3c'), 0, 0, 0, 10), 1.1), x, 0.38 + (i % 2) * 0.05, 0.05), boule(0.032, couleur('#6c3c1c'), x, 0.4 + (i % 2) * 0.05, 0.07)))),
    },
    corail: {
      bloc: () => { const branche = (cle, x, z, h, t) => groupe(...[[0, 0, 1], [-0.16, 0.05, 0.74], [0.16, -0.04, 0.8]].map(([a, b, k], i) => tube(`corailobs${cle}${i}`, [[x, 0.3, z], [x + a * 0.5, 0.3 + h * k * 0.5, z + b], [x + a, 0.3 + h * k, z + b * 1.4]], [0.06, 0.05, 0.035], t, 7)), ...[[0, 0, 1], [-0.16, 0.05, 0.74], [0.16, -0.04, 0.8]].map(([a, b, k]) => boule(0.05, t, x + a, 0.3 + h * k, z + b * 1.4))); return groupe(roc(0.38, m('recif'), [1.1, 0.72, 1.04], 0, 0.22, 0), branche('a', -0.12, -0.06, 0.66, m('corail')), branche('b', 0.22, 0.06, 0.5, couleur('#f0a044')), branche('c', -0.18, 0.24, 0.32, couleur('#a86cc8')), oeuf(0.13, m('nacre'), [1.1, 0.6, 0.9], 0.24, 0.1, 0.38)); },
      abri: () => { const coquille = (x, t, s) => groupe(...repeter(5, (i) => { const a = (i - 2) * 0.36; return poser(tourner(oeuf(0.17 * s, t, [0.42, 1.08, 0.36]), 0, 0, -a), x + Math.sin(a) * 0.13 * s, 0.05 + Math.cos(a) * 0.18 * s, 0); }), oeuf(0.07 * s, t, [1.4, 0.8, 0.9], x, 0.05, 0.03)); return groupe(coquille(-0.3, m('corail'), 1), coquille(0.02, m('nacre'), 1.14), coquille(0.33, couleur('#f0b060'), 0.94)); },
    },
    epave: {
      bloc: () => groupe(roc(0.38, m('noir'), [1.08, 1.02, 1], -0.06, 0.32, 0), roc(0.2, m('noir'), [1, 0.9, 1], 0.3, 0.14, 0.28, 2), poser(tourner(rond(0.07, 0.08, 1, m('ecorce'), 0, 0, 0, 10), -0.1, 0, -0.44), -0.02, 0.24, 0.18), poser(tourner(cale(0.14, 0.82, 0.05, m('bois')), -0.16, 0.2, 0.34), 0.16, 0.12, 0.36), tube('cordeobs', [[0.04, 0.46, 0.28], [0.2, 0.5, 0.34], [0.3, 0.68, 0.24], [0.16, 0.66, 0.1]], [0.028, 0.028, 0.028, 0.028], couleur(CORDE), 6)),
      abri: () => groupe(...repeter(6, (i) => poser(tourner(cale(0.14, [0.34, 0.46, 0.28, 0.42, 0.36, 0.24][i], 0.055, m('bois')), 0, 0, (i % 3 - 1) * 0.07), -0.4 + i * 0.16, 0, 0)), poser(tourner(cale(0.98, 0.08, 0.05, m('ecorce')), 0, 0, 0.05), 0, 0.15, 0.05), roc(0.09, m('noir'), [1.2, 0.9, 1], 0.36, 0.06, 0.08)),
    },
    charpente: {
      bloc: () => groupe(...repeter(5, (k) => groupe(...repeter(3, (i) => { const d = -0.3 + i * 0.3; return k % 2 ? bloc(0.24, 0.13, 0.86, m('bois'), d, k * 0.14, 0) : bloc(0.88, 0.13, 0.24, m('aubier'), 0, k * 0.14, d); }))), poser(tourner(cale(0.9, 0.05, 0.16, m('bois')), 0, 0.5, 0.05), 0, 0.72, 0), poser(couche(0.05, 0.5, couleur(CORDE), couleur('#8c7040')), 0.08, 0.83, 0.02)),
      abri: () => groupe(bloc(0.96, 0.08, 0.12, m('aubier'), 0, 0.36, 0), ...[-0.34, 0.34].flatMap((x) => [-1, 1].map((s) => poser(tourner(cale(0.07, 0.4, 0.05, m('bois')), s * 0.2, 0, 0), x, 0, -s * 0.08))), bloc(0.7, 0.05, 0.04, m('bois'), 0, 0.15, 0.05), bloc(0.4, 0.04, 0.14, m('bois'), 0.1, 0.44, 0)),
    },
    roche: {
      bloc: () => groupe(roc(0.42, m('pierre'), [1, 1.14, 0.96], -0.05, 0.4, -0.04), roc(0.24, m('pierre'), [1, 0.9, 1], 0.26, 0.18, 0.26, 2), roc(0.15, m('pierre'), [1.1, 0.8, 1], -0.3, 0.1, 0.34, 3)),
      abri: () => groupe(...[[-0.33, 0.17, 1], [-0.06, 0.2, 2], [0.2, 0.16, 3], [0.4, 0.13, 1]].map(([x, r, s]) => roc(r, m('pierre'), [1, 1.1, 0.62], x, r * 0.86, 0, s))),
    },
  };
  const lire = (famille) => FAMILLES[famille] || FAMILLES.caisses, BIAIS = 0.12;
  /** n : son rang sur le terrain ; deux tas voisins ne sont pas tournes pareil. */
  const tas = (famille, n = 0) => { const q = lire(famille).bloc(n); q.rotation.y = famille === 'caisses' ? 0 : (n % 3 - 1) * BIAIS; return q; };
  const HAUT = 0.58, ETROIT = 0.8; // un bloc plus haut cacherait la case de derriere : on ne saurait plus ou viser
  /** La hauteur d'un modele, en cases. */
  const hauteur = (q) => { let haut = 0; q.updateMatrixWorld(true); q.traverse((o) => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); haut = Math.max(haut, o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).max.y); }); return haut; };
  /** Le tas d'un combat : ramene a HAUT, un peu moins large pour ne pas avoir l'air ecrase. */
  const bloc3d = (famille, n) => { const q = tas(famille, n), k = Math.min(1, HAUT / hauteur(q)), large = Math.max(ETROIT, Math.sqrt(k)); q.scale.set(large, k, large); return groupe(q); };
  return {
    FAMILLES: Object.keys(FAMILLES),
    tas,
    bloc: bloc3d,
    abri: (famille, n = 0) => lire(famille).abri(n),
  };
})(KIT, BATI, LOGIS, ATELIER3D, DECOUPE3D);
