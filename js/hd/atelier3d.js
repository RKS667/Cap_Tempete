// Les outils communs aux grands modeles des iles : poser, courber, peindre une enseigne ou une couronne de feuilles.
var ATELIER3D = (function (T, X, K, BATI) {
  'use strict';

  const { bloc, groupe, boisSombre } = K, { boyau, maille, fer } = BATI;
  const tourner = (q, x = 0, y = 0, z = 0) => { q.rotation.set(x, y, z); return q; }, en = (q, x, y, z) => { q.position.set(x, y, z); return q; };
  /** Sa forme est dans sa cle : deux modeles peuvent donner le meme nom a deux tubes differents. */
  const tube = (cle, points, r, m, cotes = 7) => maille(`tube${cle}${JSON.stringify([points, r, cotes])}`, () => boyau(points, r, cotes), m);
  const roche = (cle, tons, g = 11) => K.matiere('rep' + cle, () => X.MOTIFS.roche(tons, g), K.parer('moellon', tons));
  const FEUILLES = ['#1d3a2b', '#2a5534', '#3f7440', '#649a4a', '#94bf5c'];
  /** Une couronne de feuilles, a poser sur un tronc modele. */
  const { couronne } = VEGETAL3D;
  /** Enseigne peinte sans texte : un dessin simple sur une planche. */
  const plaque = (cle, dessin, l = 1.2, h = 0.6) => { const L = Math.round(l * 32), H = Math.round(h * 32), m = K.materiau('plaque' + cle, () => new T.MeshLambertMaterial({ map: X.texture('plaque' + cle, () => { const t = X.creerToile(L, H), c = t.getContext('2d'); c.fillStyle = '#6b452f'; c.fillRect(0, 0, L, H); c.fillStyle = '#e8d3a0'; c.fillRect(2, 2, L - 4, H - 4); dessin(c, L, H); return t; }, { repete: false }) })); return groupe(bloc(l + 0.08, h + 0.08, 0.06, boisSombre(), 0, -0.04, -0.035), new T.Mesh(K.geo(`plaque${l},${h}`, () => { const q = new T.PlaneGeometry(l, h); q.translate(0, h / 2, 0.002); return q; }), m)); };
  /** Forme tournee autour de la verticale. profil : [[rayon, hauteur], ...] de bas en haut ; de haut en bas, on en voit l'interieur. */
  const tour = (cle, profil, m, n = 18) => maille('tour' + cle, () => {
    const pos = [], uv = [], idx = []; profil.forEach(([r, y]) => { for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(k / n * 3, y); } });
    for (let i = 0; i < profil.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * (n + 1) + k, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } return BATI.enveloppe(pos, null, uv, idx);
  }, m);
  /** Toit a deux pentes, pignons compris : l de long, p de profondeur, h de haut. */
  const pignon = (l, p, h, m) => maille(`pignon${l},${p},${h}`, () => {
    const x = l / 2, z = p / 2, A = [-x, 0, z], B = [x, 0, z], C = [x, h, 0], D = [-x, h, 0], E = [-x, 0, -z], G = [x, 0, -z], faces = [[A, B, C], [A, C, D], [G, E, D], [G, D, C], [B, G, C], [E, A, D]], pos = faces.flat(2);
    return BATI.enveloppe(pos, null, faces.flat().map(([a, b, c]) => [a + c, b + c]).flat(), Array.from({ length: pos.length / 3 }, (_, i) => i));
  }, m);
  /** Une bande refermee sur elle-meme, debout, face a nous : son bord interieur a ri, l'exterieur a dehors(i) sur chacun des n points, epaisse de e. */
  function bande(n, dehors, ri, e) {
    const pos = [], uv = [], z = e / 2, point = (i, l, k) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * l, Math.sin(a) * l, k]; }, face = (...q) => [0, 1, 2, 0, 2, 3].forEach((i) => { pos.push(...q[i]); uv.push(q[i][0] + q[i][2], q[i][1]); });
    for (let i = 0; i < n; i++) { const a = dehors(i), b = dehors(i + 1); face(point(i, ri, z), point(i, a, z), point(i + 1, b, z), point(i + 1, ri, z)); face(point(i + 1, ri, -z), point(i + 1, b, -z), point(i, a, -z), point(i, ri, -z)); face(point(i, a, z), point(i, a, -z), point(i + 1, b, -z), point(i + 1, b, z)); face(point(i + 1, ri, z), point(i + 1, ri, -z), point(i, ri, -z), point(i, ri, z)); }
    return BATI.enveloppe(pos, null, uv, Array.from({ length: pos.length / 3 }, (_, i) => i));
  }
  const bague = (ri, ro, e, m, n = 28) => maille(`bague${ri}_${ro}_${e}_${n}`, () => bande(n, () => ro, ri, e), m);
  /** Des bras qui partent du moyeu, et le moyeu lui-meme. */
  const bras = (r, n, large, long, e, m) => Array.from({ length: n }, (_, i) => tourner(groupe(bloc(large, long, e, m)), 0, 0, i / n * Math.PI * 2)), essieu = (r, e, m) => tourner(maille(`essieu${r}_${e}`, () => new T.CylinderGeometry(r, r, e, 14), m), Math.PI / 2);
  /** Une roue a rayons, debout, face a nous, son moyeu en (0, 0, 0). m : son bois ; cercle : son bandage. */
  const roue = (r, m, { e = 0.1, n = 8, cercle = fer(), axe = fer() } = {}) => groupe(bague(r * 0.93, r, e * 1.1, cercle), bague(r * 0.77, r * 0.935, e, m), ...bras(r, n, r * 0.11, r * 0.8, e * 0.6, m), essieu(r * 0.2, e * 1.5, m), essieu(r * 0.1, e * 1.9, axe));
  /** Une roue a pneu : la gomme, la jante, ses rayons fins. g : grosseur du pneu. */
  const pneu = (r, g, gomme, metal, n = 10) => groupe(maille(`pneu${r}_${g}`, () => boyau(BATI.arc(0, 0, r - g, 0, 360, 30), g, 10), gomme), bague(r - g * 1.9, r - g * 1.1, g * 1.5, metal), ...bras(r, n, 0.03, r - g * 1.5, 0.03, metal), essieu(r * 0.2, g * 2.4, metal), essieu(r * 0.11, g * 2.8, gomme));
  /** Une roue dentee debout, face a nous : sa couronne, ses rayons et son moyeu. creux : le vide au milieu ; rayons : combien de bras. */
  const rouage = (cle, r, m, { dents = 12, e = 0.3, creux = 0.6, rayons = 5, moyeu = 0.24, axe = null } = {}) => groupe(maille(`rouage${r}_${dents}_${e}_${creux}`, () => bande(dents * 4, (i) => ([1, 2].includes(i % 4) ? r : r * 0.84), r * creux, e), m), ...bras(r, rayons, r * 0.17, r * (creux + 0.06), e * 0.6, m), essieu(r * moyeu, e * 1.3, m), essieu(r * moyeu * 0.5, e * 1.5, axe || fer()));
  /** Une lumiere sans objet, pour les formes fondues en une seule. */
  const lampeA = (...l) => { const q = bloc(0.01, 0.01, 0.01, fer()); q.userData = { lampe: l }; return q; };
  /** Un disque debout, face au joueur. */
  const couche = (q, x, y, z) => en(tourner(q, Math.PI / 2), x, y, z);

  /** Une corde ou une chaine qui pend de a a b : ses points, du premier au dernier. creux : de combien elle descend sous la ligne droite. */
  const pendre = (a, b, creux = 0, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? creux * 4 * t * (1 - t) : 0)); });
  /** Une vraie chaine le long de pts : des maillons passes l'un dans l'autre, un a plat, un debout. r : la demi-longueur d'un maillon ; e : la grosseur de son fer. */
  function chaine(pts, m, r = 0.13, e = r * 0.27) {
    const P = pts.map((p) => new T.Vector3(...p)), L = P.reduce((l, p, i) => [...l, i ? l[i - 1] + p.distanceTo(P[i - 1]) : 0], []), total = L[L.length - 1], n = Math.max(1, Math.round(total / (2 * r - 2.1 * e))), g = new T.Group(), AXE = new T.Vector3(1, 0, 0);
    const lieu = (d) => { let i = 1; while (i < P.length - 1 && L[i] < d) i += 1; return P[i - 1].clone().lerp(P[i], Math.min(1, Math.max(0, (d - L[i - 1]) / (L[i] - L[i - 1] || 1)))); }, figure = () => boyau(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.8 * (r - e), Math.sign(s) * Math.abs(s) ** 0.8 * (r - e) * 0.56, 0]; }), e, 6);
    for (let i = 0; i < n; i++) { const a = lieu(i / n * total), b = lieu((i + 1) / n * total), q = new T.Mesh(K.geo(`maillonvrai${r}_${e}`, figure), m); q.position.copy(a).add(b).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(AXE, b.sub(a).normalize()); if (i % 2) q.rotateX(Math.PI / 2); q.castShadow = q.receiveShadow = true; g.add(q); } return g;
  }

  return { tourner, en, tube, tour, pendre, chaine, pignon, rouage, roue, pneu, bague, roche, couronne, plaque, lampeA, couche, croisee: CROISEES3D.croisee, FEUILLES };
})(THREE, TEXTURES, KIT, BATI);
