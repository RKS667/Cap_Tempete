// Le repere de chaque ile, suite : du Jardin des Brumes a l'Oeil de la Tempete. Modeles originaux, pied en (0, 0, 0), face vers +z.
var REPERES_FIN_RONDE = (function (T, X, K, BATI, A) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, boyau, maille, fer, laiton, pierre, corde } = BATI, { tourner, en, tube, roche, plaque, lampeA, couche } = A, TOUR = Math.PI * 2;
  const deuxFaces = (cle, c, plus = {}) => K.materiau('df' + cle, () => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, flatShading: true, ...plus }));
  const cuivre = () => K.materiau('cuivre', () => new T.MeshLambertMaterial({ color: '#c4713a', emissive: '#7a3414', emissiveIntensity: 0.25, flatShading: true }));
  /** Une baguette de longueur h qui part du centre dans la direction a (radians), au cran z. */
  const rayonner = (l, h, p, m, a, z = 0) => { const q = bloc(l, h, p, m); q.rotation.z = a - Math.PI / 2; return en(q, Math.cos(a) * h / 2, Math.sin(a) * h / 2, z); };
  /** Se cache quand le joueur l'a pris. */
  const prenable = (q, ...morceaux) => { q.userData = { ...q.userData, ouvrir: (oui) => { morceaux.forEach((m) => { m.visible = !oui; }); } }; return q; };

  // --- Jardin des Brumes ------------------------------------------------------------------------------------------------
  /** Bande de toile plissee, entre deux rayons, de l'angle a0 a l'angle a1 (en degres). */
  const plisse = (cle, r0, r1, a0, a1, n, m) => maille('plis' + cle, () => { const p = []; for (let i = 0; i < n; i++) { const pt = (k, r) => { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r, k % 2 ? 0.13 : -0.13]; }, [q, s, t, u] = [pt(i, r0), pt(i + 1, r0), pt(i + 1, r1), pt(i, r1)]; p.push(...q, ...s, ...t, ...q, ...t, ...u); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }, m);
  function grandEventail() {
    const toiles = groupe(plisse('a', 0.7, 1.35, 14, 166, 18, deuxFaces('ivoire', '#efe6c8')), plisse('b', 1.35, 2.3, 14, 166, 18, deuxFaces('jade', '#5f9c86')), plisse('c', 2.3, 2.62, 14, 166, 18, deuxFaces('ivoire', '#efe6c8')), plisse('d', 2.62, 2.74, 14, 166, 18, deuxFaces('ocre', '#d39a3c')));
    for (let i = 0; i <= 9; i++) { toiles.add(rayonner(0.07, 2.66, 0.05, i % 9 ? bois() : boisSombre(), (14 + 152 * i / 9) * Math.PI / 180, 0.15)); } toiles.position.y = 0.95; toiles.children.forEach((m) => { m.receiveShadow = false; });
    const p = pierre(), q = groupe(toiles, bloc(2.2, 0.34, 1.1, p), bloc(1.3, 0.3, 0.8, p, 0, 0.34), couche(rond(0.3, 0.3, 0.5, laiton(), 0, 0, 0, 12), 0, 0.95, -0.1), bloc(0.34, 0.5, 0.5, boisSombre(), 0, 0.5));
    // la manivelle et ses deux crans : un nuage, un rond vide
    q.add(bloc(0.3, 0.8, 0.3, p, 1.75, 0, 0.4), couche(tube('roueeventail', BATI.arc(0, 0, 0.3, 0, 360, 14), 0.05, laiton(), 5), 1.75, 1, 0.58)); q.children[q.children.length - 1].rotation.x = 0; q.add(tourner(bloc(0.06, 0.6, 0.06, laiton(), 1.75, 0.7, 0.58), 0, 0, 0), bloc(0.08, 0.08, 0.24, boisSombre(), 1.75, 1.26, 0.64));
    q.add(en(plaque('crans', (c, L, H) => { c.fillStyle = '#7f9a94'; [[9, 11, 5], [15, 9, 6], [20, 12, 4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); c.fillRect(7, 12, 16, 4); c.strokeStyle = '#7f9a94'; c.lineWidth = 2; c.beginPath(); c.arc(L - 11, 10, 5, 0, 7); c.stroke(); }, 1.2, 0.62), -1.7, 0.36, 0.5), bloc(0.1, 0.4, 0.1, boisSombre(), -1.7, 0, 0.46)); return q;
  }
  function fontaineBrume() {
    const p = pierre(), v = couleur('#6b8a62'), q = groupe(rond(0.92, 0.8, 0.4, p, 0, 0, 0, 14), en(EAUX3D.bassin(0.78, 0.78, { ton: 'lait' }), 0, 0.42, 0), rond(0.18, 0.26, 0.7, p, 0, 0.2, 0, 8), rond(0.42, 0.2, 0.14, p, 0, 0.86, 0, 12), en(EAUX3D.bassin(0.36, 0.36, { ton: 'lait' }), 0, 1.02, 0), ...EAUX3D.gerbe(5, [0, 1.02, 0], 0.42, 0.56, { monte: 0.1, gros: 0.03 }), boule(0.13, v, -0.7, 0.42, 0.3), boule(0.1, v, 0.66, 0.4, 0.42));
    q.scale.z = 0.55; q.userData = { fumee: [0, 1, 0] }; return q;
  }

  // --- Serre Engloutie --------------------------------------------------------------------------------------------------------
  const vitre = () => deuxFaces('vitre', '#c8f2e4', { transparent: true, opacity: 0.34, depthWrite: false, emissive: '#5fae98', emissiveIntensity: 0.35, flatShading: false });
  const blancFer = () => couleur('#e6efe6');
  /** Une aile vitree, au toit en berceau : l de long, r de rayon. */
  function aile(l, r) {
    const f = blancFer(), q = groupe(en(maille(`berceau${l},${r}`, () => { const g = new T.CylinderGeometry(r, r, l, 12, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); return g; }, vitre()), 0, 0.62, 0), bloc(l, 0.62, r * 2, vitre()), bloc(l + 0.1, 0.24, r * 2 + 0.14, pierre()));
    const n = Math.round(l / 0.62); for (let i = 0; i <= n; i++) { const a = tube('cintre' + r, [[0, 0.1, r], [0, 0.62, r], ...Array.from({ length: 9 }, (_, k) => { const t = (k + 1) / 10 * Math.PI; return [0, 0.62 + Math.sin(t) * r, Math.cos(t) * r]; }), [0, 0.62, -r], [0, 0.1, -r]], 0.035, f, 4); a.position.x = -l / 2 + l * i / n; q.add(a); } [[0.62, r], [0.62 + r * 0.72, r * 0.7], [0.62 + r, 0]].forEach(([y, z]) => q.add(bloc(l, 0.05, 0.05, f, 0, y, z))); return q;
  }
  function serreVerre() {
    const f = blancFer(), R = 1.42, q = groupe(en(aile(2.3, 0.92), -2.2, 0, 0), en(aile(2.3, 0.92), 2.2, 0, 0), rond(1.5, 1.56, 0.34, pierre(), 0, 0, 0, 16), rond(R, R, 1.2, vitre(), 0, 0.34, 0, 16), en(maille('coupoleserre', () => new T.SphereGeometry(R, 16, 6, 0, TOUR, 0, Math.PI / 2), vitre()), 0, 1.54, 0));
    for (let i = 0; i < 12; i++) { const c = tube('meridien', [[R, 0.34, 0], [R, 1.54, 0], ...Array.from({ length: 6 }, (_, k) => { const t = (k + 1) / 6 * Math.PI / 2; return [Math.cos(t) * R, 1.54 + Math.sin(t) * R, 0]; })], 0.04, f, 4); c.rotation.y = i / 12 * TOUR; q.add(c); } q.add(rond(R + 0.05, R + 0.05, 0.08, f, 0, 1.5, 0, 16), rond(0.3, 0.34, 0.26, f, 0, 2.94, 0, 8), rond(0.02, 0.34, 0.3, laiton(), 0, 3.2, 0, 8), boule(0.08, laiton(), 0, 3.54, 0));
    // dedans : de grandes feuilles, une palme qui a trouve la sortie, et des poissons au milieu des pots
    const F = ['#1f6b45', '#3f9e58', '#7cc46a'].map((c) => couleur(c)); [[-2.9, 0.4], [-2.2, 0.5], [-1.5, 0.42], [1.5, 0.45], [2.3, 0.52], [2.9, 0.4]].forEach(([x, r], i) => q.add(boule(r, F[i % 3], x, 0.6, -0.1), boule(r * 0.6, F[(i + 1) % 3], x + 0.24, 1, 0.1))); q.add(rond(0.1, 0.14, 1.5, bois(), 0, 0.3, -0.1, 7)); for (let i = 0; i < 7; i++) q.add(tourner(en(boule(0.34, F[i % 3]), Math.cos(i * 0.9) * 0.5, 1.9 + (i % 2) * 0.2, Math.sin(i * 0.9) * 0.4), 0, 0, i)); q.add(tube('palmesortie', [[0.5, 1.9, 0.5], [1, 2.5, 0.9], [1.5, 2.5, 1.2], [1.8, 2.1, 1.3]], [0.07, 0.08, 0.06, 0.02], F[2], 5));
    const eau = deuxFaces('eauserre', '#2f9c88', { transparent: true, opacity: 0.6, depthWrite: false }); q.add(bloc(6.6, 0.03, 1.8, eau, 0, 0.42, 0)); [[-2.6, 0.7, '#e8703a'], [2.4, 0.74, '#e8b03a'], [1.6, 0.66, '#e8703a']].forEach(([x, z, c]) => q.add(bloc(0.24, 0.13, 0.05, couleur(c), x, 0.46, z + 0.16), tourner(bloc(0.1, 0.1, 0.05, couleur(c), x - 0.15, 0.47, z + 0.16), 0, 0, 0.78)));
    q.add(bloc(1, 1.36, 0.12, f, 0, 0.1, 1.44), bloc(0.38, 1.16, 0.13, vitre(), -0.22, 0.2, 1.45), bloc(0.38, 1.16, 0.13, vitre(), 0.22, 0.2, 1.45), boule(0.05, laiton(), 0.08, 0.76, 1.54), lampeA(0, 1.4, 1.7, '#d8ffd8', 8)); return q;
  }
  const FRUITS = ['#f6d23a', '#f0a83a', '#f6d23a'];
  /** Citronnier en pot : on le pousse, il boude. */
  function pot({ teinte = 0 }) {
    const t = roche('terrecuite', ['#8a4a30', '#a85f3e', '#c57a52', '#dd9a70'], 53), v = [couleur('#2f7a46'), couleur('#4f9e50')], c = couleur(FRUITS[teinte % 3]), q = groupe(rond(0.36, 0.25, 0.4, t, 0, 0, 0, 12), rond(0.41, 0.41, 0.09, t, 0, 0.36, 0, 12), rond(0.32, 0.32, 0.02, couleur('#4a3426'), 0, 0.44, 0, 12), rond(0.04, 0.05, 0.42, bois(), 0, 0.42, 0, 6), boule(0.33, v[0], 0, 1.02, 0), boule(0.21, v[1], -0.17, 1.22, 0.08), boule(0.19, v[1], 0.2, 1.14, -0.04));
    [[-0.22, 0.88, 0.24], [0.16, 0.98, 0.29], [0.3, 0.82, 0.1], [-0.04, 1.26, 0.22], [-0.33, 1.08, 0.08]].slice(0, 4 + teinte % 2).forEach(([x, y, z]) => q.add(boule(0.075, c, x, y, z))); return q;
  }
  /** L'arrosoir de la serre, trop grand pour une seule personne. */
  function arrosoir() { const c = deuxFaces('zinc', '#6fa8a0'), q = groupe(rond(0.34, 0.38, 0.6, c, 0, 0.02, 0, 14), rond(0.36, 0.36, 0.05, laiton(), 0, 0.6, 0, 14), rond(0.4, 0.4, 0.05, laiton(), 0, 0, 0, 14), tube('becarrosoir', [[0.3, 0.16, 0.06], [0.52, 0.3, 0.1], [0.68, 0.72, 0.12]], [0.09, 0.07, 0.05], c, 6), tourner(rond(0.15, 0.06, 0.12, laiton(), 0.68, 0.7, 0.12, 10), 0, 0, -0.7), tube('ansearrosoir', [[-0.3, 0.16, 0], [-0.62, 0.4, 0], [-0.5, 0.86, 0], [-0.04, 0.98, 0], [0.2, 0.62, 0]], 0.05, laiton(), 5)); q.userData = { allumer: () => {} }; return q; }

  // --- Falaise du Duel ------------------------------------------------------------------------------------------------------------
  const acier = () => K.materiau('acierlame', () => new T.MeshLambertMaterial({ color: '#c9d2dc', emissive: '#7f8ea6', emissiveIntensity: 0.3, flatShading: true }));
  /** Trois lames plantees dans la roche : droite, courbe, cassee. */
  function lamePlantee({ sorte = 0 }) {
    const p = roche('socleduel', ['#4a4552', '#645e6c', '#827a88', '#a49ba4'], 67), a = acier(), k = sorte % 3, r = couleur(['#3f6f9a', '#b5452f', '#6f8a4a'][k]), q = groupe(rond(0.36, 0.5, 0.5, p, 0, 0, 0, 7), bloc(0.56, 0.3, 0.06, couleur('#cbbfa8'), 0, 0.08, 0.44)), lame = new T.Group();
    if (k === 0) lame.add(bloc(0.17, 1.5, 0.05, a, 0, 0.4), bloc(0.04, 1.5, 0.07, couleur('#8f9db0'), 0, 0.4), bloc(0.62, 0.09, 0.13, laiton(), 0, 1.9), rond(0.055, 0.055, 0.46, r, 0, 1.98, 0, 7), tube('anneaulame', BATI.arc(0, 2.54, 0.1, 0, 360, 10), 0.035, laiton(), 5));
    if (k === 1) lame.add(tube('sabre', [[-0.3, 0.42, 0], [-0.08, 0.86, 0], [0.04, 1.36, 0], [0.06, 1.84, 0]], [0.05, 0.085, 0.08, 0.07], a, 4), en(maille('coquille', () => { const g = new T.SphereGeometry(0.24, 10, 5, 0, TOUR, 0, Math.PI / 2); g.rotateX(Math.PI); return g; }, deuxFaces('laitonlame', '#d9a441')), 0.06, 2.02, 0), rond(0.05, 0.05, 0.42, r, 0.06, 2, 0, 7), boule(0.08, laiton(), 0.06, 2.46, 0));
    if (k === 2) lame.add(bloc(0.2, 0.62, 0.05, a, 0, 0.4), tourner(bloc(0.16, 0.14, 0.05, a, 0.03, 1, 0), 0, 0, 0.6), tourner(bloc(0.2, 0.6, 0.05, a, 0.56, 0.05, 0.3), 0, 0.5, -1.45), bloc(0.36, 0.36, 0.08, fer(), 0.62, 0.02, -0.18), tourner(rond(0.055, 0.055, 0.5, r, 0.72, 0.1, 0.02, 7), Math.PI / 2, 0, 0.5));
    lame.rotation.z = [0.07, -0.05, 0.1][k]; q.add(lame, tube('ruban' + k, [[0.02, 1.86 - (k === 2 ? 0.9 : 0), 0.08], [0.3, 1.7 - (k === 2 ? 0.9 : 0), 0.14], [0.52, 1.8 - (k === 2 ? 0.9 : 0), 0.08], [0.76, 1.62 - (k === 2 ? 0.9 : 0), 0.12]], [0.03, 0.05, 0.04, 0.015], r, 4)); return q;
  }
  function ratelier() {
    const b = boisSombre(), q = groupe(bloc(0.12, 1.2, 0.5, b, -0.86), bloc(0.12, 1.2, 0.5, b, 0.86), bloc(1.86, 0.1, 0.12, b, 0, 0.34, 0.14), bloc(1.86, 0.1, 0.12, b, 0, 0.98, -0.02));
    for (let i = 0; i < 5; i++) { const x = -0.62 + i * 0.31, neuf = i === 3, m = couleur(neuf ? '#e8c890' : '#a87a48'), s = groupe(bloc(0.08, 0.98, 0.05, m, 0, 0.34), bloc(0.2, 0.05, 0.08, b, 0, 0.32), bloc(0.06, 0.3, 0.06, couleur(neuf ? '#c2352a' : '#5a4636'), 0, 0.02)); s.position.set(x, 0.1, 0.24); s.rotation.x = -0.2; q.add(s); if (neuf) q.add(bloc(0.16, 0.12, 0.02, couleur('#f3e6c4'), x + 0.06, 0.56, 0.3)); } return q;
  }
  function tambour() { const b = boisSombre(), c = couleur('#8f3b2c'), peau = couleur('#efe0bc'), corps = groupe(rond(0.46, 0.46, 0.62, c, 0, -0.31, 0, 16), rond(0.43, 0.43, 0.66, peau, 0, -0.33, 0, 16), rond(0.49, 0.49, 0.07, laiton(), 0, 0.24, 0, 16), rond(0.49, 0.49, 0.07, laiton(), 0, -0.31, 0, 16)); corps.rotation.x = Math.PI / 2 - 0.25; corps.position.set(0, 0.94, 0); const q = groupe(corps, tourner(bloc(0.09, 1, 0.09, b, -0.36, 0, 0), 0, 0, 0.16), tourner(bloc(0.09, 1, 0.09, b, 0.36, 0, 0), 0, 0, -0.16), bloc(0.9, 0.09, 0.09, b, 0, 0.3), bloc(0.09, 0.08, 0.8, b, -0.34), bloc(0.09, 0.08, 0.8, b, 0.34)); [-0.2, 0.2].forEach((x, i) => q.add(tourner(rond(0.025, 0.025, 0.5, bois(), x, 0.06, 0.42, 5), 0.3, 0, i ? 1.2 : -1.2))); return q; }

  // --- Golfe Tonnerre ----------------------------------------------------------------------------------------------------------------
  /** Pile d'anneaux de cuivre autour d'un axe. */
  const enroule = (r, n, h) => { const q = groupe(rond(r * 0.62, r * 0.62, n * h + 0.1, boisSombre(), 0, 0, 0, 10)); for (let i = 0; i < n; i++) q.add(couche(tube('spire' + r, BATI.arc(0, 0, r, 0, 360, 14), h * 0.46, cuivre(), 5), 0, 0.08 + i * h, 0)); return q; };
  const ETINCELLE = '#bfe4ff';
  /** La machine de Voltine : tout y est branche sur la theiere. */
  function dynamo() {
    const f = fer(), l = laiton(), roue = groupe(tube('jante', BATI.arc(0, 0, 0.92, 0, 360, 26), 0.09, cuivre(), 6), couche(rond(0.2, 0.2, 0.2, l, 0, -0.1, 0, 10), 0, 0, 0)); for (let i = 0; i < 6; i++) { roue.add(rayonner(0.06, 0.88, 0.06, f, i / 6 * TOUR), boule(0.09, l, Math.sin(i / 6 * TOUR + 0.5) * 0.92, Math.cos(i / 6 * TOUR + 0.5) * 0.92, 0)); } roue.position.set(-0.82, 1.22, 0.36);
    const q = groupe(bloc(2.86, 0.26, 1.7, pierre()), bloc(0.16, 1.1, 0.16, f, -1.02, 0.24, 0.2), bloc(0.16, 1.1, 0.16, f, -0.62, 0.24, 0.2), roue, en(enroule(0.34, 6, 0.16), 0.36, 0.26, -0.3), en(enroule(0.34, 6, 0.16), 1.14, 0.26, -0.3), boule(0.24, l, 0.36, 1.46, -0.3), boule(0.24, l, 1.14, 1.46, -0.3), bloc(0.7, 0.62, 0.6, boisSombre(), 0.75, 0.26, 0.5), bloc(0.8, 0.07, 0.7, bois(), 0.75, 0.88, 0.5));
    // la theiere, ses fils et l'arc qui saute entre les deux boules
    const t = couleur('#d85a45'), eclair = tube('arcvolt', [[0.6, 1.48, -0.3], [0.68, 1.6, -0.24], [0.76, 1.42, -0.3], [0.84, 1.58, -0.24], [0.92, 1.48, -0.3]], 0.03, lueur(ETINCELLE, 2.6), 4); q.add(boule(0.25, t, 0.75, 1.16, 0.5), rond(0.12, 0.15, 0.06, t, 0.75, 1.36, 0.5, 9), boule(0.05, l, 0.75, 1.46, 0.5), tube('becthe', [[0.96, 1.12, 0.5], [1.12, 1.2, 0.52], [1.18, 1.34, 0.52]], [0.06, 0.045, 0.03], t, 5), tube('ansethe', [[0.54, 1.26, 0.5], [0.4, 1.26, 0.5], [0.4, 1.06, 0.5], [0.54, 1.04, 0.5]], 0.03, l, 5), eclair);
    q.add(tube('filthe', [[-0.82, 1.22, 0.5], [-0.3, 0.9, 0.8], [0.3, 0.95, 0.86], [0.6, 1.02, 0.7]], 0.03, couleur('#2b2430'), 4), tube('filthe2', [[1.14, 1.3, -0.1], [1.3, 0.9, 0.3], [1.1, 0.96, 0.6]], 0.03, couleur('#2b2430'), 4)); q.userData = { lampe: [0.75, 1.7, 0.4, ETINCELLE, 10], fumee: [1.18, 1.5, 0.52], tourner: (s) => { roue.rotation.z = -s * 2.2; eclair.visible = Math.sin(s * 17) + Math.sin(s * 6.3) > 0; } }; return q;
  }
  function bobine() { const corps = en(enroule(0.24, 4, 0.13), 0, 0.42, 0), h = rond(0.42, 0.44, 0.04, lueur(ETINCELLE, 1.4), 0, 0, 0, 14), haut = groupe(corps, rond(0.3, 0.3, 0.05, laiton(), 0, 0.4, 0, 12), rond(0.3, 0.3, 0.05, laiton(), 0, 1.02, 0, 12), boule(0.09, lueur(ETINCELLE, 2.4), 0, 1.14, 0)), q = groupe(rond(0.34, 0.4, 0.34, pierre(), 0, 0, 0, 8), haut, h); q.userData = { lampe: [0, 1.2, 0.3, ETINCELLE, 6] }; return prenable(q, haut, h); }
  function paratonnerre({ sorte = 0 }) { const c = cuivre(), q = groupe(rond(0.24, 0.32, 0.26, pierre(), 0, 0, 0, 8), rond(0.045, 0.07, 2.3, c, 0, 0.2, 0, 7), rond(0.13, 0.13, 0.05, c, 0, 0.7, 0, 9), rond(0.13, 0.13, 0.05, c, 0, 0.86, 0, 9)); if (sorte % 2) q.add(rond(0.01, 0.05, 0.4, laiton(), 0, 2.5, 0, 6), tourner(bloc(0.6, 0.05, 0.05, c, 0, 2.2, 0), 0, 0.4), boule(0.07, laiton(), -0.28, 2.22, 0.12), boule(0.07, laiton(), 0.28, 2.22, -0.12)); else q.add(boule(0.17, laiton(), 0, 2.6, 0), bloc(0.24, 0.14, 0.02, couleur('#f3e6c4'), 0.13, 1.2, 0.03)); return q; }

  // --- Cratere Fendu ----------------------------------------------------------------------------------------------------------------------
  /** La borne gravee a deux mains : une moitie de chaque roche. */
  function borne() { const n = couleur('#7f8fa8'), s = couleur('#a8745c'), g = couleur('#2b2730'), pierreB = groupe(bloc(0.3, 0.86, 0.36, n, -0.15, 0.2), bloc(0.3, 0.86, 0.36, s, 0.15, 0.2), bloc(0.46, 0.12, 0.3, n, 0, 1.06), bloc(0.2, 0.03, 0.02, g, -0.13, 0.82, 0.19), bloc(0.14, 0.03, 0.02, g, -0.15, 0.72, 0.19), tourner(bloc(0.2, 0.03, 0.02, g, 0.13, 0.8, 0.19), 0, 0, 0.14), tourner(bloc(0.12, 0.03, 0.02, g, 0.14, 0.7, 0.19), 0, 0, 0.14)), h = rond(0.44, 0.46, 0.04, lueur('#ffcf7c', 1.4), 0, 0.2, 0, 14); return prenable(groupe(rond(0.44, 0.5, 0.22, pierre(), 0, 0, 0, 8), pierreB, h), pierreB, h); }
  const CAMPS = [['#3f6f9a', '#dfe8ee'], ['#b5552f', '#f6e2bc']];
  function drapeauCamp({ teinte = 0 }) { const [c, clair] = CAMPS[teinte % 2], d = teinte % 2 ? -1 : 1, m = couleur(c), q = groupe(bloc(0.34, 0.16, 0.34, pierre()), bloc(0.08, 2.5, 0.08, bois(), 0, 0.1), boule(0.08, laiton(), 0, 2.64)); const drap = DRAPEAUX3D.peint('camp' + teinte % 2, 34, 22, (x) => { x.fillStyle = c; x.fillRect(0, 0, 34, 22); x.fillStyle = 'rgba(16,10,24,.4)'; x.fillRect(0, 0, 2, 22); x.fillRect(0, 21, 34, 1); x.fillStyle = clair; x.fillRect(14, 7, 5, 11); for (let k = 0; k < 6; k++) x.fillRect(16 - k, 3 + k, 2 * k + 1, 1); }); drap.position.set(d * 0.04, 1.84, 0); if (d < 0) drap.rotation.y = Math.PI; q.add(drap); q.add(bloc(0.72, 0.4, 0.06, boisSombre(), 0, 0.62, 0.1), bloc(0.62, 0.3, 0.07, couleur('#e8d3a0'), 0, 0.67, 0.1), bloc(0.4, 0.04, 0.02, m, 0, 0.86, 0.14), bloc(0.3, 0.04, 0.02, m, -0.04, 0.76, 0.14)); return q; }
  /** Une chaise usee, tournee vers l'autre rive. */
  function chaise({ teinte = 0 }) { const b = teinte % 2 ? bois() : boisSombre(), dos = teinte % 2 ? 1 : -1, q = groupe(bloc(0.56, 0.07, 0.5, b, 0, 0.44), bloc(0.46, 0.07, 0.4, couleur(CAMPS[teinte % 2][0]), 0, 0.51)); [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]].forEach(([x, z]) => q.add(bloc(0.07, 0.46, 0.07, b, x, 0, z))); [-0.23, 0.23].forEach((x) => q.add(bloc(0.07, 0.72, 0.07, b, x, 0.5, dos * 0.22))); q.add(bloc(0.5, 0.12, 0.05, b, 0, 1.06, dos * 0.22), bloc(0.5, 0.1, 0.05, b, 0, 0.8, dos * 0.22)); return q; }

  // --- L'Oeil de la Tempete ------------------------------------------------------------------------------------------------------------------
  /** Deux pinceaux de lumiere qui s'effacent au loin : en melange additif, le noir ne se voit pas. */
  function faisceaux() {
    const m = K.materiau('faisceaudoux', () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), q = new T.Group(); q.userData = { sansPhoto: true };
    [0, 1].forEach((i) => { const c = maille('conelampe', () => { const g = new T.CylinderGeometry(0.2, 1, 6, 12, 6, true), p = g.attributes.position, t = []; for (let k = 0; k < p.count; k++) { const f = Math.max(0, (p.getY(k) + 3) / 6) ** 1.6 * 0.12; t.push(f, f * 0.9, f * 0.62); } g.setAttribute('color', new T.Float32BufferAttribute(t, 3)); g.translate(0, -3, 0); g.rotateZ(Math.PI / 2); return g; }, m); c.castShadow = c.receiveShadow = false; c.rotation.y = i * Math.PI; q.add(c); }); return q;
  }
  /** Le phare d'Ysaure : pas une fissure, une bande bleue qui monte en tournant, et la lampe allumee. */
  function phareYsaure() {
    const b = roche('phareclair', ['#c3ccd8', '#dde3e8', '#f0f2ee', '#ffffff'], 71), azur = couleur('#4a74a8'), f = fer(), l = laiton(), feu = lueur('#ffe6a8', 2.4), rayon = (y) => 0.98 - (y - 0.5) * 0.105, q = groupe(rond(1.3, 1.44, 0.34, pierre(), 0, 0, 0, 14), rond(0.62, 1, 3.7, b, 0, 0.34, 0, 14), rond(1.02, 0.7, 0.2, b, 0, 4.04, 0, 14), rond(1.04, 1.04, 0.07, azur, 0, 4.24, 0, 14), rond(0.4, 0.4, 0.86, feu, 0, 4.36, 0, 10), rond(0.06, 0.78, 0.62, azur, 0, 5.2, 0, 12), boule(0.1, l, 0, 5.88, 0));
    q.add(tube('volute', Array.from({ length: 41 }, (_, i) => { const y = 0.6 + i / 40 * 3.2, a = 0.6 + i / 40 * 9.6; return [Math.cos(a) * (rayon(y) + 0.02), y, Math.sin(a) * (rayon(y) + 0.02)]; }), 0.11, azur, 5)); for (let i = 0; i < 6; i++) { const a = i / 6 * TOUR + 0.3; q.add(bloc(0.06, 0.88, 0.06, f, Math.cos(a) * 0.5, 4.34, Math.sin(a) * 0.5)); } for (let i = 0; i < 10; i++) { const a = i / 10 * TOUR; q.add(bloc(0.04, 0.32, 0.04, l, Math.cos(a) * 0.96, 4.28, Math.sin(a) * 0.96)); } q.add(couche(tube('rambarde', BATI.arc(0, 0, 0.96, 0, 360, 20), 0.03, l, 4), 0, 4.6, 0));
    // la porte, deux paires de sabots, et la cuisine ou mijote la soupe
    q.add(bloc(0.9, 1.3, 0.2, b, 0, 0.1, 0.98), bloc(0.62, 1.12, 0.1, azur, 0, 0.1, 1.1), boule(0.045, l, 0.18, 0.62, 1.17), bloc(1.1, 0.12, 0.5, pierre(), 0, 0, 1.26), bloc(1.3, 1, 1.1, b, -1.5, 0, 0.1), tourner(bloc(1.6, 0.12, 1.36, azur, -1.52, 1.04, 0.1), 0, 0, 0.12), bloc(0.36, 0.36, 0.06, lueur('#ffcf7c', 1.6), -1.6, 0.42, 0.66), rond(0.1, 0.12, 0.6, b, -1.9, 1, -0.1, 7), bloc(0.26, 0.4, 0.06, lueur('#ffcf7c', 1.6), 0, 2.1, 0.82));
    [[-0.42, '#c9a26a'], [0.34, '#7a5638']].forEach(([x, c]) => [0, 0.14].forEach((d) => q.add(bloc(0.1, 0.09, 0.24, couleur(c), x + d, 0.12, 1.42), bloc(0.1, 0.06, 0.08, couleur(c), x + d, 0.19, 1.34)))); const faisceau = faisceaux(); faisceau.position.y = 4.8; q.add(faisceau);
    q.userData = { lampe: [0, 4.9, 1.2, '#ffe2a0', 22], fumee: [-1.9, 1.8, -0.1], tourner: (s) => { faisceau.rotation.y = s * 0.35; } }; return q;
  }

  return { grand_eventail: grandEventail, fontaine_brume: fontaineBrume, serre_verre: serreVerre, jeu_pot: pot, jeu_arrosoir: arrosoir, lame_plantee: lamePlantee, ratelier, tambour, dynamo, jeu_bobine: bobine, paratonnerre, jeu_borne: borne, drapeau_camp: drapeauCamp, chaise_seule: chaise, phare_ysaure: phareYsaure };
})(THREE, TEXTURES, KIT, BATI, ATELIER3D);
