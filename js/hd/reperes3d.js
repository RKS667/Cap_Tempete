// Le repere de chaque ile de la Ronde : la grande chose que l'on voit de loin. Modeles originaux, pied en (0, 0, 0), face vers +z.
// Un repere occupe plusieurs cases (l, p dans la fiche de l'ile) ; il est fondu en une seule forme s'il porte fige: true.
var REPERES_RONDE = (function (T, X, K, BATI, A) {
  'use strict';

  const { bloc, groupe, couleur, lueur, panneau, bois, boisSombre } = K, { rond, boule, boyau, maille, poser, fer, laiton, pierre, corde, toile, coque } = BATI, { tourner, en, tube, roche, couronne, plaque, lampeA, couche, FEUILLES } = A;

  // --- Bois-Carillon : l'arbre aux coques -------------------------------------------------------
  function arbreCoques() {
    const ecorce = roche('ecorce', ['#2f201b', '#4a3327', '#6b4b36', '#8d6a4b'], 23), q = groupe(tube('tronc', [[0, -0.1, 0], [0.16, 1.1, 0], [-0.12, 2.3, 0], [0.12, 3.6, 0], [0, 4.6, 0]], [0.86, 0.6, 0.5, 0.44, 0.3], ecorce, 9));
    [[-1.5, 0.5], [1.4, 0.6], [-0.9, 0.9], [0.8, 1]].forEach(([x, z], i) => q.add(tube('racine' + i, [[0, 0.7, 0], [x * 0.5, 0.42, z * 0.4], [x, 0.02, z * 0.7]], [0.34, 0.2, 0.08], ecorce)));
    const branches = [[-2.8, 3.7, 0.1], [2.8, 3.9, 0.1], [-1.7, 4.9, -0.2], [1.8, 5, -0.2]]; branches.forEach(([x, y, z], i) => q.add(tube('branche' + i, [[0, 2.5 + i * 0.3, 0], [x * 0.5, y - 0.4, z], [x, y, z]], [0.3, 0.2, 0.09], ecorce)));
    [[-2.2, 3.4, -0.5, 1.15], [2.3, 3.6, -0.5, 1.15], [0, 4.4, -0.6, 1.35], [-1.2, 4.2, 0.25, 0.9], [1.3, 4.3, 0.25, 0.9]].forEach(([x, y, z, s], i) => { const f = couronne(i % 3, FEUILLES); f.scale.setScalar(s); q.add(en(f, x, y, z)); });
    // les coques, pendues par le nez ou par le travers
    [[-2.5, 1.95, 0.35, 0, 0.12], [2.45, 2.2, 0.4, 1, -0.16], [-1.35, 2.9, 0.5, 2, -0.1], [1.25, 1.35, 0.7, 3, 0.2]].forEach(([x, y, z, k, a]) => { const c = tourner(coque(1.35, 0.62, 0.46, k).children[0], Math.PI, 0, a), fil = bloc(0.035, 1.5, 0.035, corde(), x, y - 0.1, z); q.add(en(c, x, y, z), fil, en(rond(0.05, 0.13, 0.18, laiton(), 0, 0, 0, 8), x, y - 0.66, z), bloc(0.02, 0.22, 0.02, corde(), x, y - 0.52, z)); });
    return q;
  }

  // --- Anse aux Tonneaux : l'auberge dans une barrique couchee --------------------------------------------
  function aubergeTonneau() {
    const douves = K.matiere('douves', () => X.MOTIFS.planche(['#4a2c1c', '#6d432a', '#94613a', '#bd8850'], 19), { side: T.DoubleSide, ...K.parer('planche', ['#4a2c1c', '#6d432a', '#94613a', '#bd8850']) }), R = 1.55, corps = maille('barrique', () => { const g = new T.CylinderGeometry(R, R, 4.4, 20, 8, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / 2.2, k = 1 - 0.13 * u * u; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } g.rotateZ(Math.PI / 2); g.computeVertexNormals(); return g; }, douves), q = groupe(en(corps, 0, 1.42, -0.1));
    [-1.9, -0.75, 0.75, 1.9].forEach((x) => { const u = x / 2.2, r = R * (1 - 0.13 * u * u) + 0.03; q.add(en(maille('cercle' + Math.abs(x), () => { const g = new T.CylinderGeometry(r, r, 0.17, 20, 1, true); g.rotateZ(Math.PI / 2); return g; }, K.materiau('ferdouble', () => new T.MeshLambertMaterial({ color: '#3a3640', side: T.DoubleSide }))), x, 1.42, -0.1)); }); [-2.17, 2.17].forEach((x) => q.add(en(maille('fond', () => { const g = new T.CylinderGeometry(1.34, 1.34, 0.08, 20); g.rotateZ(Math.PI / 2); return g; }, douves), x, 1.42, -0.1)));
    // cales, porte, hublots, cheminee et robinet
    [-1.5, 1.5].forEach((x) => q.add(bloc(0.3, 0.4, 2.3, boisSombre(), x, 0, -0.1))); q.add(bloc(1.02, 1.5, 0.24, boisSombre(), 0, 0, 1.28), bloc(0.8, 1.34, 0.06, couleur('#7d3b2b'), 0, 0, 1.4), boule(0.05, laiton(), 0.26, 0.66, 1.46), bloc(1.5, 0.1, 0.7, bois(), 0, 1.56, 1.42));
    [-1.3, 1.3].forEach((x) => q.add(tourner(rond(0.3, 0.3, 0.1, laiton(), x, 1.62, 1.28, 12), Math.PI / 2), tourner(rond(0.22, 0.22, 0.11, lueur('#ffcf78', 1.5), x, 1.62, 1.29, 12), Math.PI / 2))); q.add(rond(0.18, 0.2, 0.9, fer(), 1.05, 2.7, -0.4, 8), rond(0.27, 0.24, 0.08, fer(), 1.05, 3.6, -0.4, 8));
    q.add(tourner(rond(0.09, 0.09, 0.5, laiton(), -2.2, 0.62, 0.2, 8), 0, 0, Math.PI / 2), bloc(0.08, 0.2, 0.3, laiton(), -2.5, 0.64, 0.2), rond(0.34, 0.3, 0.34, bois(), -2.62, 0, 0.2, 10)); const e = plaque('chope', (c, L, H) => { c.fillStyle = '#7d3b2b'; c.fillRect(L / 2 - 7, 5, 12, H - 9); c.fillRect(L / 2 + 5, 8, 4, 2); c.fillRect(L / 2 + 8, 8, 2, 6); c.fillStyle = '#fff6df'; c.fillRect(L / 2 - 8, 3, 14, 4); }, 0.9, 0.6); q.add(en(e, 0, 1.76, 1.6));
    q.userData = { fumee: [1.05, 3.8, -0.4] }; const f = bloc(0.01, 0.01, 0.01, boisSombre()); f.userData = { lampe: [0, 1.3, 2, '#ffb45e', 9] }; q.add(f); return q;
  }

  // --- Port-Lanterne : une lanterne grande comme une maison ------------------------------------------------
  function grandeLanterne() {
    const f = fer(), verre = K.materiau('verrejaune', () => new T.MeshBasicMaterial({ color: new T.Color('#ffca6e').multiplyScalar(1.5) })), q = groupe(bloc(3.5, 0.5, 1.9, pierre()), bloc(3.2, 0.24, 1.7, f, 0, 0.5), bloc(2.7, 1.9, 1.3, verre, 0, 0.74), bloc(3.3, 0.22, 1.8, f, 0, 2.64), bloc(2.3, 0.34, 1.3, f, 0, 2.86), bloc(1.3, 0.42, 0.8, f, 0, 3.2), rond(0.2, 0.34, 0.4, f, 0, 3.62, 0, 8));
    [-1.42, -0.5, 0.5, 1.42].forEach((x) => { [-0.72, 0.72].forEach((z) => q.add(bloc(0.13, 1.92, 0.13, f, x, 0.73, z))); }); [1.3, 2.05].forEach((y) => q.add(bloc(2.9, 0.07, 0.07, f, 0, y, 0.72)));
    q.add(tube('anse', Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [Math.cos(a) * 0.72, 3.75 + Math.sin(a) * 0.72, 0]; }), 0.08, laiton()), bloc(0.86, 1.36, 0.1, boisSombre(), -0.5, 0.5, 0.86), bloc(0.7, 1.24, 0.08, couleur('#2f6f86'), -0.5, 0.5, 0.92), boule(0.05, laiton(), -0.26, 1.1, 0.98), bloc(1.1, 0.24, 0.4, pierre(), -0.5, 0, 1.12));
    const papillons = [[-1.9, 2.4, 0.9], [1.7, 3, 0.8], [0.9, 3.9, 0.5]]; papillons.forEach(([x, y, z], i) => q.add(tourner(bloc(0.16, 0.02, 0.1, couleur('#e9d9b0'), x, y, z), 0.5, i, 0.5), tourner(bloc(0.16, 0.02, 0.1, couleur('#d2bd8c'), x + 0.12, y, z), 0.5, i, -0.5)));
    const l = bloc(0.01, 0.01, 0.01, f); l.userData = { lampe: [0, 1.7, 1.8, '#ffc46b', 16] }; q.add(l); return q;
  }

  // --- Salines Blanches : la meule de sel sculptee ---------------------------------------------------------
  const sel = () => K.matiere('sel', () => X.MOTIFS.neige(['#b9cbd8', '#d8e4ea', '#edf4f6', '#ffffff', '#ffffff'], 17)), OMBRE_SEL = '#9fb6c4';
  function grandeMeule() {
    const s = sel(), q = groupe(rond(0.9, 1.75, 1.7, s, 0, 0, -0.1, 14), rond(0.1, 0.92, 1.5, s, 0, 1.68, -0.1, 14), rond(0.14, 0.74, 0.9, s, -1.95, 0, 0.1, 11), rond(0.1, 0.6, 0.7, s, 2, 0, 0.15, 11)), o = couleur(OMBRE_SEL);
    // le visage : deux creux, un nez, et la moustache ajoutee apres coup
    q.add(boule(0.12, o, -0.36, 1.32, 1), boule(0.12, o, 0.36, 1.32, 1), boule(0.17, s, 0, 1.04, 1.24), tube('moustache', [[-0.62, 0.92, 1.16], [-0.3, 0.76, 1.32], [0, 0.88, 1.36], [0.3, 0.76, 1.32], [0.62, 0.92, 1.16]], [0.03, 0.09, 0.06, 0.09, 0.03], couleur('#6d5a48')));
    q.add(tourner(bloc(0.09, 1.9, 0.09, bois(), 1.24, 0.1, 0.9), -0.24, 0, -0.2), tourner(bloc(0.5, 0.4, 0.05, fer(), 1.4, 0, 1.26), -0.3), bloc(0.9, 0.12, 0.5, bois(), -1.2, 0, 1.1), rond(0.02, 0.36, 0.34, s, -1.2, 0.12, 1.1, 9)); return q;
  }
  /** Bloc de sel taille, pour arreter une glissade. */
  function blocSel({ sorte = 0 }) { const s = sel(); return sorte ? groupe(bloc(0.86, 0.5, 0.8, s), tourner(bloc(0.56, 0.36, 0.5, s, 0.08, 0.5, 0), 0, 0.4)) : groupe(rond(0.24, 0.48, 0.84, s, 0, 0, 0, 7), rond(0.1, 0.24, 0.24, s, -0.28, 0, 0.28, 6)); }
  /** Une paire de bottes, la gauche un peu vexee. */
  function bottes() { const cuir = couleur('#7a4a2c'), revers = couleur('#b98a52'), une = (x, a) => en(tourner(groupe(rond(0.11, 0.1, 0.42, cuir, 0, 0, 0, 8), rond(0.13, 0.12, 0.09, revers, 0, 0.38, 0, 8), bloc(0.2, 0.13, 0.36, cuir, 0, 0, 0.1), bloc(0.22, 0.04, 0.4, couleur('#33241f'), 0, 0, 0.1)), 0, a), x, 0.02, 0), h = rond(0.44, 0.46, 0.04, lueur('#ffe9a8', 1.3), 0, 0, 0, 14), q = groupe(une(-0.16, 0.25), une(0.17, -0.3), bloc(0.09, 0.16, 0.06, couleur('#d85a45'), 0.17, 0.46, 0)); q.add(h); q.userData = { ouvrir: (oui) => { q.visible = !oui; } }; return q; }

  // --- Ilot du Semaphore : la tour aux grands bras --------------------------------------------------------------
  /** Une paire de bras sur un mat : baisses, ils pendent ; leves, ils font signe. */
  function pairesDeBras(teinte, long, large) { const bras = [-1, 1].map((s) => { const p = en(bloc(long, large, 0.07, couleur(teinte)), s * long / 2, -large / 2, 0), g = groupe(p, en(bloc(large * 0.9, large * 1.3, 0.075, couleur('#f3e6c4')), s * long * 0.86, -large * 0.65, 0)); return g; }); return { bras, lever: (oui) => bras.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = oui ? s * 0.62 : -s * 1.15; }) }; }
  function brasDeSignal({ teinte = '#c2352a' }) { const b = pairesDeBras(teinte, 0.78, 0.2), haut = groupe(...b.bras), q = groupe(rond(0.3, 0.38, 0.2, pierre(), 0, 0, 0, 8), bloc(0.13, 1.9, 0.13, bois(), 0, 0.1), haut, bloc(0.3, 0.1, 0.3, laiton(), 0, 1.96), bloc(0.06, 0.7, 0.06, corde(), 0.2, 0.5, 0.1)); haut.position.set(0, 1.72, 0.1); b.lever(false); q.userData = { allumer: b.lever }; return q; }
  function tourSemaphore() {
    const p = pierre(), chaux = roche('chaux', ['#b9b09c', '#d3cab4', '#e9e2cd', '#f8f3e4'], 31), rouge = couleur('#c2352a'), q = groupe(rond(1.35, 1.6, 0.5, p, 0, 0, 0, 10), rond(1, 1.28, 2.5, chaux, 0, 0.5, 0, 10), rond(1.07, 1.1, 0.34, rouge, 0, 1.7, 0, 10), rond(1.34, 1.1, 0.24, p, 0, 3, 0, 10), rond(0.72, 0.78, 0.86, chaux, 0, 3.24, 0, 8), rond(0.06, 0.95, 0.62, rouge, 0, 4.1, 0, 8));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; q.add(bloc(0.06, 0.4, 0.06, fer(), Math.cos(a) * 1.26, 3.24, Math.sin(a) * 1.26)); } q.add(rond(1.29, 1.29, 0.05, fer(), 0, 3.62, 0, 16), bloc(0.86, 1.3, 0.3, p, -0.5, 0, 1.24), bloc(0.62, 1.16, 0.1, couleur('#2f5f7a'), -0.5, 0, 1.4), boule(0.05, laiton(), -0.3, 0.6, 1.48));
    const mat = bloc(0.16, 2.6, 0.16, bois(), 0, 4.5, 0.2), b = pairesDeBras('#e0a02c', 1.5, 0.34), h = groupe(...b.bras); b.bras[0].rotation.z = -0.5; b.bras[1].rotation.z = 0.2; q.add(mat, en(h, 0, 6.3, 0.34), boule(0.16, laiton(), 0, 7.16, 0.2)); const f = tourner(rond(0.24, 0.24, 0.1, lueur('#ffe6a0', 1.4), 0.3, 3.62, 0.72, 10), Math.PI / 2); q.add(f); return q;
  }

  // --- Ambrelune : une lune d'ambre cassee, et trois statues au visage de lune -----------------------------------
  const ambre = () => K.materiau('ambre', () => new T.MeshLambertMaterial({ color: '#e29a2c', emissive: '#c8640e', emissiveIntensity: 0.45, flatShading: true }));
  function archeAmbre() {
    const p = pierre(), corne = (a) => 0.06 + Math.sin(Math.max(0, Math.min(1, (a - 40) / 280)) * Math.PI) ** 0.8 * 0.46, morceau = (cle, a0, a1, n) => tube('lune' + cle, BATI.arc(0, 0, 1.62, a0, a1, n), Array.from({ length: n + 1 }, (_, i) => corne(a0 + (a1 - a0) * i / n)), ambre(), 7);
    const q = groupe(bloc(4.6, 0.3, 1.9, p), bloc(3.5, 0.28, 1.5, p, 0, 0.3), bloc(2.1, 0.26, 1.1, p, 0, 0.58), en(morceau('grande', 118, 320, 18), 0, 2.56, 0), en(tourner(morceau('petite', 40, 104, 7), 0, 0, 0.05), 0.08, 2.64, 0.04));
    [[-1.5, 0.3, 0.7, 0.3], [1.6, 0.58, 0.5, 0.24], [1.9, 0, 1.05, 0.2], [-1.9, 0, 1.1, 0.16]].forEach(([x, y, z, s], i) => q.add(tourner(bloc(s, s * 1.5, s, ambre(), x, y, z), 0.5, i, 0.4))); [-1.9, 1.9].forEach((x) => q.add(rond(0.12, 0.16, 0.9, p, x, 0.3, 0.6, 7), boule(0.15, ambre(), x, 1.3, 0.6))); q.add(lampeA(0, 2.2, 1.6, '#ffb045', 15)); return q;
  }
  const HUMEURS = [ // yeux et bouche : arcs [cx, cy, rayon, debut, fin]
    { yeux: [[-0.16, 0.06, 0.09, 20, 160], [0.16, 0.06, 0.09, 20, 160]], bouche: [0, -0.06, 0.2, 190, 350], penche: 0 }, { yeux: [[-0.17, 0.2, 0.12, 235, 300], [0.17, 0.2, 0.12, 240, 305]], bouche: [0, -0.32, 0.15, 25, 155], penche: 0 }, { yeux: [[-0.16, 0.12, 0.09, 200, 340], [0.16, 0.12, 0.09, 200, 340]], bouche: [0.03, -0.18, 0.06, 0, 360], penche: 0.3 },
  ];
  function statueLune({ sorte = 0 }) {
    const p = roche('lunaire', ['#6a625c', '#8f8578', '#b5a993', '#d8ccb2'], 53), t = couleur('#3a302c'), h = HUMEURS[sorte % 3], trait = (cle, a) => en(tube('trait' + sorte + cle, BATI.arc(...a, 8), 0.028, t, 5), 0, 0, 0.23), tete = groupe(couche(rond(0.46, 0.46, 0.24, p, 0, 0, 0, 18), 0, 0, -0.02), ...h.yeux.map((a, i) => trait('o' + i, a)), trait('b', h.bouche));
    tete.position.y = 1.42; tete.rotation.z = h.penche; const q = groupe(bloc(0.84, 0.2, 0.6, p), rond(0.27, 0.4, 0.8, p, 0, 0.2, 0, 9), tete, couche(rond(0.1, 0.1, 0.06, ambre(), 0, 0, 0, 10), 0, 0.72, 0.28));
    if (sorte === 1) q.add(tourner(bloc(0.62, 0.13, 0.14, p, 0, 0.54, 0.3), 0, 0, 0.12)); else [-1, 1].forEach((s) => q.add(tourner(bloc(0.13, 0.5, 0.15, p, s * 0.34, 0.42, 0.12), 0, 0, s * (sorte ? 0.5 : 0.25)))); return q;
  }

  // --- Dunes du Sablier ----------------------------------------------------------------------------------------------
  function grandSablier() {
    const b = roche('sablierbois', ['#5a3326', '#7d4a30', '#a3673f', '#c98b57'], 45), verre = K.materiau('verresable', () => new T.MeshLambertMaterial({ color: '#dff3f0', emissive: '#7fb4b0', emissiveIntensity: 0.25, transparent: true, opacity: 0.32, depthWrite: false })), s = K.matiere('sablechaud', () => X.MOTIFS.sable(['#d9954f', '#e9b168', '#f4ca88', '#fbe2b0'], 8)), grain = lueur('#ffe0a0', 1.5);
    const q = groupe(rond(1.22, 1.4, 0.3, b, 0, 0, 0, 14), rond(1.08, 1.08, 0.1, laiton(), 0, 0.3, 0, 14), rond(1.08, 1.08, 0.1, laiton(), 0, 4, 0, 14), rond(1.4, 1.22, 0.3, b, 0, 4.1, 0, 14), rond(0.1, 0.66, 0.42, s, 0, 0.4, 0, 14), rond(0.88, 0.3, 1.1, s, 0, 2.9, 0, 14)), bulles = [rond(0.13, 0.98, 1.8, verre, 0, 0.4, 0, 16), rond(0.98, 0.13, 1.8, verre, 0, 2.2, 0, 16)];
    bulles.forEach((m) => { m.castShadow = false; q.add(m); }); [[-0.86, -0.7], [0.86, -0.7], [-0.86, 0.7], [0.86, 0.7]].forEach(([x, z]) => q.add(rond(0.08, 0.08, 3.7, b, x, 0.4, z, 7), boule(0.13, laiton(), x, 2.2, z))); q.add(rond(0.2, 0.2, 0.12, laiton(), 0, 2.14, 0, 10));
    const grains = Array.from({ length: 7 }, (_, i) => bloc(0.07, 0.07, 0.07, grain, Math.sin(i * 2.1) * 0.04, 0.8 + i * 0.3, Math.cos(i * 2.1) * 0.04)); grains.forEach((g) => q.add(g)); q.userData = { tourner: (t) => grains.forEach((g, i) => { g.position.y = 0.8 + ((t * 0.32 + i / 7) % 1) * 2.2; }) }; return q;
  }
  function cadran() { const p = pierre(), g = tourner(bloc(0.05, 0.62, 0.3, laiton(), 0, 0.98, 0), -0.5), q = groupe(rond(0.42, 0.5, 0.18, p, 0, 0, 0, 10), rond(0.2, 0.26, 0.62, p, 0, 0.18, 0, 8), tourner(rond(0.56, 0.52, 0.12, p, 0, 0.82, 0, 16), 0.22), g); for (let i = 0; i < 7; i++) { const a = Math.PI * i / 6; q.add(bloc(0.06, 0.03, 0.06, couleur('#5a4438'), Math.cos(a) * 0.44, 0.94 - Math.sin(a) * 0.09, Math.sin(a) * 0.4)); } return q; }

  // --- Voliere Grise : une cage ou l'on entrerait a dix ---------------------------------------------------------------
  function oiselet(x, y, z, s) { const g = couleur('#8d99a8'), q = groupe(boule(0.15, g, 0, 0.14, 0), boule(0.1, couleur('#6d7e94'), 0.12 * s, 0.3, 0.02), tourner(bloc(0.26, 0.05, 0.1, couleur('#6a7484'), -0.2 * s, 0.1, 0), 0, 0, s * 0.3), bloc(0.09, 0.03, 0.04, couleur('#d8a860'), 0.23 * s, 0.28, 0.02)); return en(q, x, y, z); }
  /** sorte 1 : vide, avec un bol de graines, pour le cas ou. */
  function grandeCage({ sorte = 0 } = {}) {
    const f = couleur('#565f6c'), R = 2.15, cerceau = (r, y, e) => couche(tube('cerceau' + r, BATI.arc(0, 0, r, 0, 360, 26), e, f, 5), 0, y, 0), q = groupe(rond(2.3, 2.45, 0.24, pierre(), 0, 0, 0, 22), rond(R + 0.05, R + 0.05, 0.08, f, 0, 0.24, 0, 22), cerceau(R, 1.3, 0.05), cerceau(R, 2.3, 0.06), cerceau(1.45, 3.34, 0.045));
    for (let i = 0; i < 16; i++) { if (i === 3 || i === 4) continue; const b = tube('barreau', [[R, 0.26, 0], [R, 1.3, 0], [R, 2.3, 0], [R * 0.93, 2.85, 0], [R * 0.68, 3.4, 0], [R * 0.36, 3.75, 0], [0, 3.9, 0]], 0.042, f, 5); b.rotation.y = -(i + 0.5) / 16 * 2 * Math.PI; q.add(b); }
    q.add(boule(0.2, laiton(), 0, 3.98, 0), tube('anneaucage', BATI.arc(0, 4.36, 0.24, 0, 360, 14), 0.05, laiton(), 5), tourner(bloc(0.06, 1.6, 1.2, f, 0.95, 0.3, 2.5), 0, 0.5)); [[-0.9, 1.5, -0.3, 2.2], [0.5, 2.3, -0.5, 1.9], [0, 2.95, 0, 1.4]].forEach(([x, y, z, l], i) => { q.add(bloc(l, 0.07, 0.07, bois(), x, y, z)); if (!sorte) [-0.3, 0.32].forEach((d, k) => q.add(oiselet(x + d * l, y + 0.06, z, (i + k) % 2 ? 1 : -1))); });
    [[-1, 0.5], [0.4, 0.9], [1.3, -0.4]].forEach(([x, z], i) => q.add(tourner(bloc(0.24, 0.02, 0.08, couleur('#e2e6e6'), x, 0.34, z), 0, i))); if (sorte) q.add(rond(0.34, 0.22, 0.18, couleur('#c8743c'), 0.1, 0.32, 0.5, 12), rond(0.29, 0.29, 0.02, couleur('#e8cc7c'), 0.1, 0.47, 0.5, 12)); q.scale.z = 0.5; return q;
  }

  // --- Ilot des Veilleurs --------------------------------------------------------------------------------------------------
  const MOUSSUE = ['#5c675e', '#7c8778', '#a0a891', '#c8c9ae'];
  function phareEteint() {
    const p = roche('phare', MOUSSUE, 29), f = fer(), noir = couleur('#1c1a26'), q = groupe(rond(1.42, 1.62, 0.4, p, 0, 0, 0, 12), rond(1.02, 1.3, 3, p, 0, 0.4, 0, 12), rond(1.36, 1.1, 0.24, p, 0, 3.4, 0, 12), rond(0.62, 0.66, 0.16, p, 0, 3.64, 0, 10), rond(0.98, 1.02, 0.3, couleur('#8a4a42'), 0, 2.5, 0, 12));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; q.add(bloc(0.09, 0.96, 0.09, f, Math.cos(a) * 0.6, 3.76, Math.sin(a) * 0.6)); } q.add(tourner(rond(0.05, 0.86, 0.6, couleur('#5a4a5c'), 0.06, 4.7, 0, 8), 0, 0, -0.1)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; if (i !== 2) q.add(bloc(0.05, 0.36, 0.05, f, Math.cos(a) * 1.26, 3.64, Math.sin(a) * 1.26)); }
    q.add(bloc(0.92, 1.36, 0.3, p, 0, 0, 1.2), bloc(0.66, 1.2, 0.1, couleur('#6a4a34'), 0, 0, 1.34), boule(0.05, laiton(), 0.2, 0.6, 1.42), bloc(1.2, 0.14, 0.5, p, 0, 0, 1.5), bloc(0.34, 0.46, 0.1, noir, 0.3, 1.9, 1.06), bloc(0.34, 0.46, 0.1, lueur('#ffcf7c', 1.6), -0.34, 1.6, 1.12));
    // l'appentis ou l'on fait la soupe
    q.add(bloc(1.5, 1.1, 1.3, p, -1.8, 0, 0), tourner(bloc(1.8, 0.12, 1.6, couleur('#5a4a5c'), -1.8, 1.14, 0), 0.14), bloc(0.36, 0.36, 0.06, lueur('#ffcf7c', 1.6), -1.9, 0.5, 0.65), rond(0.12, 0.14, 0.7, p, -2.2, 1.1, -0.3, 7)); q.add(tube('lierre', [[1, 0.3, 0.75], [0.82, 1.2, 0.8], [0.98, 2, 0.6], [0.72, 2.8, 0.7]], [0.12, 0.09, 0.07, 0.03], couleur('#4f7a4a'), 5), boule(0.2, couleur('#5f8f52'), 0.9, 1.4, 0.8), boule(0.15, couleur('#5f8f52'), 0.86, 2.3, 0.72)); q.userData = { fumee: [-2.2, 1.9, -0.3] }; return q;
  }
  /** Un geant assis, taille dans la roche, qui ne regarde que d'un cote. */
  function veilleurPierre({ sens = 1 }) {
    const p = roche('veilleur', MOUSSUE, 61), o = couleur('#2b2f36'), v = couleur('#6b8a52'), tete = groupe(bloc(1.02, 0.86, 0.8, p), bloc(1.12, 0.2, 0.9, p, 0, 0.8), couche(rond(0.29, 0.29, 0.1, couleur('#e2dcc0'), 0, 0, 0, 16), 0, 0.46, 0.36), couche(rond(0.13, 0.13, 0.05, o, 0, 0, 0, 12), 0.09, 0.44, 0.45), bloc(0.34, 0.05, 0.05, o, 0, 0.12, 0.4));
    tete.position.set(0, 1.62, 0.02); const q = groupe(bloc(1.7, 0.4, 0.9, p), bloc(1.2, 1.24, 0.72, p, 0, 0.4, -0.05), tete); [-1, 1].forEach((s) => q.add(bloc(0.3, 0.98, 0.42, p, s * 0.74, 0.5, 0.05), bloc(0.42, 0.34, 0.62, p, s * 0.42, 0.4, 0.4), bloc(0.34, 0.3, 0.3, p, s * 0.42, 0.1, 0.62)));
    q.add(bloc(0.56, 0.05, 0.5, v, -0.2, 2.62, 0), bloc(0.32, 0.05, 0.4, v, 0.72, 1.46, 0.05), bloc(0.4, 0.05, 0.3, v, -0.6, 0.4, 0.3)); q.rotation.y = sens * 0.55; return q;
  }
  function tableDeux() { const b = bois(), q = groupe(bloc(1.66, 0.09, 0.72, b, 0, 0.56), bloc(0.1, 0.56, 0.5, boisSombre(), -0.6), bloc(0.1, 0.56, 0.5, boisSombre(), 0.6)); [-1, 1].forEach((s) => q.add(rond(0.15, 0.09, 0.1, couleur(s < 0 ? '#7a7ab0' : '#e0913a'), s * 0.46, 0.65, 0.08, 10), tourner(bloc(0.05, 0.02, 0.3, laiton(), s * 0.2, 0.66, 0.16), 0, s * 0.2), rond(0.19, 0.16, 0.34, boisSombre(), s * 0.46, 0, 0.56, 9))); for (let i = 0; i < 5; i++) q.add(tourner(bloc(0.24, 0.015, 0.18, couleur(i % 2 ? '#f6ead0' : '#e6d6b2'), 0.02 * i, 0.65 + i * 0.016, -0.12), 0, i * 0.35)); return q; }

  // --- Cimetiere des Coques : une proue plantee dans la vase, et quelqu'un dedans --------------------------------------------
  function proueHabitee({ teinte = 0 }) {
    const L = 4.6, P = 2.5, k = teinte % 4, nef = groupe(tourner(coque(L, P, 1.05, k).children[0], 0, 0, Math.PI / 2)), q = groupe(nef); nef.rotation.y = -Math.PI / 2; nef.position.y = 1.95; const large = (y) => P * (1 - 0.5 * Math.min(1, Math.abs((y - 1.95) / (L / 2))) ** 3.4);
    for (let i = 0; i < 13; i++) { const y = i * 0.32; q.add(bloc(large(y + 0.16) * 0.94, 0.3, 0.08, i % 2 ? bois() : boisSombre(), 0, y, -0.02)); }
    const volet = couleur(['#2f6f86', '#c0703a', '#5a7a3a'][teinte % 3]); q.add(bloc(0.92, 1.3, 0.1, boisSombre(), 0, 0, 0.03), bloc(0.72, 1.18, 0.1, volet, 0, 0, 0.07), boule(0.05, laiton(), 0.24, 0.56, 0.14), bloc(1.3, 0.1, 0.5, bois(), 0, 0, 0.3), tourner(bloc(1.24, 0.06, 0.6, volet, 0, 1.44, 0.28), 0.35));
    [[-0.5, 2.05], [0.48, 2.5]].forEach(([x, y]) => q.add(couche(rond(0.27, 0.27, 0.08, laiton(), 0, 0, 0, 14), x, y, 0.02), couche(rond(0.19, 0.19, 0.09, lueur('#ffcf7c', 1.6), 0, 0, 0, 14), x, y, 0.03), bloc(0.46, 0.1, 0.16, boisSombre(), x, y - 0.42, 0.1), boule(0.08, couleur('#d85a45'), x - 0.12, y - 0.27, 0.12), boule(0.07, couleur('#e8c04a'), x + 0.1, y - 0.28, 0.12)));
    q.add(rond(0.1, 0.1, 0.7, fer(), 0.92, 2.9, -0.4, 7), rond(0.17, 0.13, 0.08, fer(), 0.92, 3.6, -0.4, 7), bloc(0.12, 0.5, 0.12, boisSombre(), 0, 4.1, -0.1), rond(0.9, 1.3, 0.16, couleur('#4b4350'), 0, 0, -0.35, 12)); q.userData = { fumee: [0.92, 3.8, -0.4] }; q.rotation.z = (teinte % 2 ? -1 : 1) * 0.055; return q;
  }

  // --- Forge Rouge ---------------------------------------------------------------------------------------------------------------
  const brique = () => K.matiere('briquerouge', () => X.flanc(['#3c211f', '#66332a', '#8f4c38', '#b86f4e'], 41, null, true));
  function hautFourneau() {
    const b = brique(), f = fer(), feu = lueur('#ff8a2e', 2.2), tour = groupe(rond(1, 1.75, 3.2, b, 0, 0, 0, 14), rond(1.2, 1.2, 0.26, f, 0, 3.2, 0, 14), rond(0.46, 0.62, 1.4, b, 0, 3.44, 0, 10), rond(0.56, 0.5, 0.16, f, 0, 4.84, 0, 10), rond(0.36, 0.36, 0.02, feu, 0, 5, 0, 10)); [[0.5, 1.66], [1.5, 1.42], [2.5, 1.2]].forEach(([y, r]) => tour.add(rond(r, r + 0.04, 0.14, f, 0, y, 0, 14))); tour.scale.z = 0.6;
    const q = groupe(tour, bloc(1.7, 1.4, 0.5, pierre(), 0, 0, 0.86), bloc(1.1, 0.96, 0.1, feu, 0, 0.2, 1.09), bloc(1.3, 0.14, 0.62, pierre(), 0, 1.16, 0.92), bloc(1.9, 0.16, 0.7, pierre(), 0, 0, 0.98)); [-0.3, 0, 0.3].forEach((x) => q.add(bloc(0.06, 0.96, 0.05, f, x, 0.2, 1.16)));
    // le grand soufflet et le tas de charbon
    [0, 1, 2, 3, 4].forEach((i) => q.add(tourner(bloc(0.9 - i * 0.05, 0.1, 0.7 - i * 0.03, i % 2 ? couleur('#6a4430') : boisSombre(), -1.95, 0.42 + i * 0.13, 0.3), 0, 0, i * 0.045))); q.add(bloc(0.12, 0.44, 0.5, boisSombre(), -2.2, 0, 0.3), bloc(0.12, 0.44, 0.5, boisSombre(), -1.7, 0, 0.3), tourner(rond(0.09, 0.05, 0.7, f, -1.45, 0.58, 0.3, 7), 0, 0, -1.4));
    for (let i = 0; i < 9; i++) q.add(tourner(bloc(0.32, 0.26, 0.3, couleur(i % 3 ? '#231c22' : '#3a2f36'), 1.75 + Math.sin(i * 2.3) * 0.36, i > 5 ? 0.22 : 0, 0.4 + Math.cos(i * 2.3) * 0.34), 0, i)); q.add(lampeA(0, 0.8, 1.9, '#ff8a3a', 20)); q.userData = { fumee: [0, 5.1, 0] }; return q;
  }
  function bacTrempe() { const p = pierre(), q = groupe(bloc(1.7, 0.5, 0.86, p), bloc(1.44, 0.03, 0.6, lueur('#ff7a2e', 1.9), 0, 0.49), bloc(1.7, 0.12, 0.14, p, 0, 0.5, 0.37), bloc(1.7, 0.12, 0.14, p, 0, 0.5, -0.37), bloc(0.14, 0.12, 0.6, p, -0.78, 0.5), bloc(0.14, 0.12, 0.6, p, 0.78, 0.5), tourner(bloc(0.06, 1.1, 0.06, fer(), 0.4, 0.4, 0.1), 0, 0, -0.5), lampeA(0, 0.8, 0.6, '#ff8a3a', 9)); return q; }

  // --- Les Trois Marmites -----------------------------------------------------------------------------------------------------------
  const FONDS = [{ soupe: ['#d8f2b8', 1.1], pot: ['#5a5326', '#7f7434', '#a69647', '#cfc06a'] }, { soupe: ['#ff6a2a', 1.9], pot: ['#3a2020', '#5c2f28', '#844434', '#b06546'] }, { soupe: ['#1b2c3a', 1], pot: ['#1f2430', '#333a49', '#4c5566', '#6e7889'] }];
  function grandeMarmite({ sorte = 0 }) {
    const c = FONDS[sorte % 3], m = roche('marmite' + sorte, c.pot, 47), s = lueur(...c.soupe), rebord = couche(tube('rebordmarmite', BATI.arc(0, 0, 1.5, 0, 360, 24), 0.2, m, 6), 0, 1.24, 0), pot = groupe(rond(1.56, 1.1, 1.2, m, 0, 0.06, 0, 16), rebord, rond(1.36, 1.36, 0.05, s, 0, 1.25, 0, 18)); pot.scale.z = 0.62; const q = groupe(pot);
    [-1, 1].forEach((k) => { const a = tube('ansemarmite', BATI.arc(0, 0, 0.34, -80, 80, 8), 0.08, fer(), 6); if (k < 0) a.rotation.y = Math.PI; q.add(en(a, k * 1.5, 0.8, 0.1), bloc(0.5, 0.3, 0.4, m, k * 0.9, 0, 0.62)); }); const bulles = (sorte === 2 ? [] : [[-0.7, 0.1, 0.17], [0.3, 0.36, 0.22], [0.75, -0.2, 0.14], [-0.2, -0.3, 0.19], [0, 0.1, 0.12]]).map(([x, z, r]) => boule(r, s, x, 1.31, z)); bulles.forEach((b) => q.add(b));
    if (sorte === 0) [-0.95, 0.95].forEach((x) => q.add(rond(0.1, 0.18, 0.7, m, x, 1.2, -0.55, 8))); if (sorte === 1) [[-0.6, 0.4], [0.2, 0.62], [0.8, 0.35]].forEach(([x, y], i) => q.add(tourner(bloc(0.07, 0.4, 0.05, s, x, y, 0.78 - Math.abs(x) * 0.16), 0.2, 0, i - 1))); if (sorte === 2) q.add(tube('chainemarmite', [[-1.4, 0.7, 0.42], [-0.7, 0.42, 0.78], [0, 0.34, 0.86], [0.7, 0.42, 0.78], [1.4, 0.7, 0.42]], 0.06, laiton(), 5), bloc(0.3, 0.3, 0.12, laiton(), 0, 0.1, 0.86));
    q.userData = { lampe: [0, 1.7, 0.9, ['#e8ffc0', '#ff8a4a', '#6fa8d0'][sorte % 3], [7, 14, 3][sorte % 3]], ...(sorte === 2 ? {} : { fumee: [sorte ? 0.2 : -0.95, 2, sorte ? 0 : -0.5] }), tourner: (t) => bulles.forEach((b, i) => b.scale.setScalar(0.35 + 0.65 * Math.abs(Math.sin(t * (1.3 + i * 0.37) + i * 1.9)))) }; return q;
  }
  function grandeLouche() { const l = laiton(), bol = maille('bollouche', () => { const g = new T.SphereGeometry(0.36, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); return g; }, K.materiau('laitondouble', () => new T.MeshLambertMaterial({ color: '#c98f3a', side: T.DoubleSide }))), q = groupe(rond(0.34, 0.44, 0.3, pierre(), 0, 0, 0, 9), tourner(rond(0.05, 0.06, 1.7, l, 0, 0.24, 0, 7), 0.1, 0, -0.16), en(bol, 0.28, 2.16, 0.2), en(rond(0.32, 0.32, 0.03, lueur('#ffb765', 1.3), 0, 0, 0, 12), 0.28, 2.1, 0.2)); return q; }

  // --- Bastion Blanc : deux tours, une arche ------------------------------------------------------------------------------------------
  const blanc = () => roche('chaulee', ['#b4bcc0', '#d2d6d4', '#e9eae3', '#fbfaf2'], 37), azur = () => couleur('#2f6f9e');
  function tourBlanche() {
    const b = blanc(), q = groupe(bloc(2.06, 0.34, 1.9, pierre()), bloc(1.84, 3.1, 1.66, b, 0, 0.34), bloc(1.9, 0.3, 1.72, azur(), 0, 2.3), bloc(2.16, 0.26, 1.96, b, 0, 3.44)); [-0.86, 0, 0.86].forEach((x) => [-0.8, 0.8].forEach((z) => q.add(bloc(0.42, 0.4, 0.34, b, x, 3.7, z)))); [[0, 1.3], [0, 2.75]].forEach(([x, y]) => q.add(bloc(0.24, 0.5, 0.06, couleur('#26303c'), x, y, 0.82)));
    q.add(bloc(0.08, 1.5, 0.08, bois(), 0, 3.7, 0), bloc(0.7, 0.42, 0.03, azur(), 0.38, 4.7, 0), bloc(0.7, 0.1, 0.035, couleur('#f6f3e6'), 0.38, 4.86, 0)); return q;
  }
  /** La tour de gauche porte l'arche qui enjambe le passage : l'autre tour est six cases plus loin. */
  function porteBlanche() {
    const b = blanc(), q = groupe(tourBlanche(), bloc(4.4, 0.5, 1.2, b, 3, 2.9), bloc(4.6, 0.16, 1.36, azur(), 3, 3.4)); [1.45, 2.45, 3.55, 4.55].forEach((x) => q.add(bloc(0.46, 0.36, 1.1, b, x, 3.56))); [[1.3, 1], [4.7, -1]].forEach(([x, s]) => q.add(tourner(bloc(0.4, 1, 1.1, b, x, 2.2), 0, 0, s * 0.6)));
    q.add(rond(0.08, 0.26, 0.32, laiton(), 3, 2.36, 0.2, 9), boule(0.06, fer(), 3, 2.34, 0.2), bloc(0.8, 0.46, 0.06, laiton(), 0, 1.05, 0.86), bloc(0.7, 0.36, 0.07, couleur('#f3e6c4'), 0, 1.1, 0.87)); return q;
  }

  return { arche_ambre: archeAmbre, statue_lune: statueLune, grand_sablier: grandSablier, cadran, grande_cage: grandeCage, phare_eteint: phareEteint, veilleur_pierre: veilleurPierre, table_deux: tableDeux, proue_habitee: proueHabitee, haut_fourneau: hautFourneau, bac_trempe: bacTrempe, grande_marmite: grandeMarmite, grande_louche: grandeLouche, tour_blanche: tourBlanche, porte_blanche: porteBlanche,
    arbre_coques: arbreCoques, auberge_tonneau: aubergeTonneau, grande_lanterne: grandeLanterne, grande_meule: grandeMeule, bloc_sel: blocSel, jeu_bottes: bottes, jeu_bras: brasDeSignal, tour_semaphore: tourSemaphore };
})(THREE, TEXTURES, KIT, BATI, ATELIER3D);
