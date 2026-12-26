// Des formes que Three ne fait pas dans notre version allegee : la boule etiree, et la forme plate decoupee d'apres ses points.
var DECOUPE3D = (function (T, B, AMAS3D, PIERRES3D) {
  'use strict';
  const { maille, boule } = B;
  /** Une boule etiree. */
  const PLAT = 0.4; // un oeuf plus aplati que ca se voit d'en haut : une lumiere y reste unie
  /** Un oeuf de feuilles devient un buisson, un oeuf de neige ou de sable un tas : js/hd/amas3d.js. */
  const oeuf = (r, m, echelle, x = 0, y = 0, z = 0) => AMAS3D.tailler(r, m, echelle, x, y, z) || lisse(r, m, echelle, x, y, z);
  const lisse = (r, m, [sx, sy, sz], x, y, z) => { const o = boule(r, m, x, y, z); o.scale.set(sx, sy, sz); if (sy < PLAT || sz < PLAT) o.material = m; return o; };
  /** Comme un oeuf, mais en vrai rocher : des faces taillees et la pierre du sol, dans les tons de la matiere donnee. */
  const roc = (r, m, [sx, sy, sz], x = 0, y = 0, z = 0, sorte = 1) => { const q = PIERRES3D.bloc(m.userData.parement.tons, sorte, [sx, sy, sz].map((v) => v * r * 2.16)); q.position.set(x, y, z); return q; };
  /** Les triangles d'un contour ferme, oreille par oreille : [[a, b, c]], des rangs de points. */
  function trianguler(pts) {
    const aire = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), sens = Math.sign(pts.reduce((n, a, i) => { const b = pts[(i + 1) % pts.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0)), dedans = (q, a, b, c) => [aire(a, b, q), aire(b, c, q), aire(c, a, q)].every((v) => v * sens >= 0);
    const reste = pts.map((_, i) => i), faces = [];
    while (reste.length > 3) {
      const n = reste.length, k = reste.findIndex((_, i) => { const [a, b, c] = [reste[(i + n - 1) % n], reste[i], reste[(i + 1) % n]]; return aire(pts[a], pts[b], pts[c]) * sens > 0 && !reste.some((q) => ![a, b, c].includes(q) && dedans(pts[q], pts[a], pts[b], pts[c])); });
      if (k < 0) throw new Error('Contour croise'); faces.push([reste[(k + n - 1) % n], reste[k], reste[(k + 1) % n]]); reste.splice(k, 1);
    }
    return [...faces, reste].map((f) => (sens > 0 ? f : [...f].reverse()));
  }
  /** Une forme plate et epaisse, decoupee d'apres ses points, debout face a nous. */
  const decoupe = (cle, pts, e, m) => maille('decoupe' + cle, () => {
    const tour = trianguler(pts).flat(), z = e / 2, poin = [], contour = pts.reduce((n, a, i) => { const b = pts[(i + 1) % pts.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? pts : [...pts].reverse();
    tour.forEach((i) => poin.push(pts[i][0], pts[i][1], z)); for (let i = tour.length - 1; i >= 0; i--) poin.push(pts[tour[i]][0], pts[tour[i]][1], -z);
    contour.forEach((a, i) => { const b = contour[(i + 1) % contour.length]; poin.push(a[0], a[1], z, a[0], a[1], -z, b[0], b[1], -z, a[0], a[1], z, b[0], b[1], -z, b[0], b[1], z); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(poin, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(poin.flatMap((v, i) => (i % 3 === 2 ? [] : [v])), 2)); g.computeVertexNormals(); return g;
  }, m);
  /** Des boules fondues en un seul maillage : un feuillage, des fruits. boules : [[rayon, x, y, z, sx, sy, sz]]. */
  const amas = (cle, boules, m) => maille('amas' + cle, () => {
    const poin = [], norm = [], uv = []; boules.forEach(([r, x, y, z, sx = 1, sy = 1, sz = 1]) => { const g = new T.SphereGeometry(r, 9, 7).toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); poin.push(...g.attributes.position.array); norm.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); g.dispose(); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(poin, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
  }, m);
  return { oeuf, lisse, roc, trianguler, decoupe, amas };
})(THREE, BATI, AMAS3D, PIERRES3D);
