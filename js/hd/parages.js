// La lumiere de la grande carte change avec la mer que l'on regarde : le matin sur East Blue, midi sur Grand Line, la brume pres de Thriller Bark, le soir sur Marineford.
// REPERES : par mer, d'ouest en est. x : ou, en % de la mer (js/archipel.js). Entre deux, tout se fond.
var PARAGES = (function (X) {
  'use strict';

  // soleil, ciel, sol : la lumiere et sa force ; eau : du creux a l'ecume ; ombre, clair : le tirage ; dore : la trainee du soleil ; nuages : l'ombre qu'ils posent.
  const REPERES = {
    1: [
      { x: 20, soleil: ['#ffd698', 3.5], ciel: ['#b8d4ff', '#d8a878', 1.45], eau: ['#0e5a80', '#1f8ea4', '#8ce0cc', '#fff4d8'], ombre: [0.92, 0.95, 1.14], clair: [1.1, 1.02, 0.88], dore: '#ffd48c', nuages: 0.26 },
      { x: 105, soleil: ['#ffc888', 3.5], ciel: ['#c4c8f8', '#d49c80', 1.45], eau: ['#1c5088', '#2c84a8', '#a4d8cc', '#ffeccc'], ombre: [0.93, 0.92, 1.18], clair: [1.12, 1.01, 0.88], dore: '#ffc47c', nuages: 0.26 },
      { x: 165, soleil: ['#fff0d0', 3.5], ciel: ['#b4e0ff', '#c8b888', 1.5], eau: ['#0a4a90', '#1480b8', '#64d0e4', '#f4ffff'], ombre: [0.9, 0.98, 1.14], clair: [1.06, 1.03, 0.94], dore: '#fff4c8', nuages: 0.3 },
      { x: 260, soleil: ['#fff6e0', 3.6], ciel: ['#b8e4ff', '#c4bc94', 1.55], eau: ['#0c5494', '#188cbc', '#7cdce0', '#f8ffff'], ombre: [0.9, 0.99, 1.12], clair: [1.06, 1.03, 0.95], dore: '#fff8dc', nuages: 0.28 },
      { x: 331, soleil: ['#d4e4dc', 3], ciel: ['#b4c8dc', '#8c8ca4', 1.8], eau: ['#234658', '#3c6c78', '#84b0a8', '#e4f0dc'], ombre: [0.92, 1, 1.12], clair: [0.98, 1.04, 0.98], dore: '#dce8c8', nuages: 0.34 },
      { x: 365, soleil: ['#ffecc0', 3.4], ciel: ['#b4e4f0', '#c0b48c', 1.5], eau: ['#0e5878', '#1c9098', '#80e0bc', '#fcffe8'], ombre: [0.9, 1, 1.12], clair: [1.08, 1.03, 0.92], dore: '#ffecb0', nuages: 0.24 },
      { x: 425, soleil: ['#ffc08c', 4], ciel: ['#c4bcf0', '#d0988c', 1.75], eau: ['#2a4a80', '#4c6c9c', '#d8a89c', '#ffe4c0'], ombre: [0.97, 0.93, 1.14], clair: [1.12, 1.01, 0.89], dore: '#ffb070', nuages: 0.24 },
      { x: 475, soleil: ['#c0d0ff', 3], ciel: ['#98a8e8', '#6c6c98', 1.8], eau: ['#1a2c60', '#305090', '#7898d0', '#e8f0ff'], ombre: [0.94, 0.95, 1.14], clair: [1, 1, 1.06], dore: '#c8d8ff', nuages: 0.36 },
    ],
    2: [
      { x: 40, soleil: ['#c8dcff', 3.2], ciel: ['#8cb0f0', '#486c94', 1.7], eau: ['#143c74', '#24649c', '#6cb4d8', '#e4f8ff'], ombre: [0.93, 0.97, 1.12], clair: [1, 1.02, 1.04], dore: '#c8e4ff', nuages: 0.3 },
      { x: 56, soleil: ['#ffb888', 3.9], ciel: ['#bcb4e4', '#c08478', 1.75], eau: ['#2c4270', '#50648c', '#dc9c84', '#ffdcac'], ombre: [0.97, 0.94, 1.1], clair: [1.12, 1, 0.89], dore: '#ffb478', nuages: 0.26 },
      { x: 82, soleil: ['#ffeab4', 3.7], ciel: ['#b0dcff', '#d0b078', 1.5], eau: ['#0c5088', '#1c8cb0', '#84dcc8', '#fffce0'], ombre: [0.9, 0.98, 1.14], clair: [1.1, 1.03, 0.9], dore: '#ffe69c', nuages: 0.24 },
      { x: 118, soleil: ['#ffe0d4', 3.8], ciel: ['#ecccf4', '#dcacb0', 1.7], eau: ['#4c5894', '#8474b0', '#eca8c4', '#fff0ec'], ombre: [0.97, 0.94, 1.08], clair: [1.1, 1, 0.98], dore: '#ffd4c8', nuages: 0.22 },
      { x: 143, soleil: ['#ffc890', 3.4], ciel: ['#c4c4f0', '#cc8c80', 1.45], eau: ['#20487c', '#38789c', '#ecb4a4', '#fff0dc'], ombre: [0.94, 0.94, 1.16], clair: [1.12, 1, 0.92], dore: '#ffcc98', nuages: 0.26 },
      { x: 165, soleil: ['#d8bcf8', 3.3], ciel: ['#b09ce8', '#885c84', 1.85], eau: ['#28285c', '#4c448c', '#a07cc8', '#ffd0dc'], ombre: [0.97, 0.93, 1.12], clair: [1.06, 0.98, 1.04], dore: '#f4b8d8', nuages: 0.34 },
      { x: 188, soleil: ['#f4fcff', 3.5], ciel: ['#b4e8ff', '#94b8c4', 1.6], eau: ['#0c5c98', '#1ca0cc', '#8cecf0', '#ffffff'], ombre: [0.9, 1, 1.14], clair: [1.03, 1.04, 1], dore: '#ecffff', nuages: 0.2 },
      { x: 212, soleil: ['#ffecb8', 3.5], ciel: ['#b8d8f4', '#a4a880', 1.55], eau: ['#184c80', '#2c80a4', '#98d4cc', '#fffff0'], ombre: [0.92, 0.98, 1.14], clair: [1.08, 1.03, 0.92], dore: '#ffeebc', nuages: 0.26 },
    ],
  };

  const octets = (c) => X.rvb(c), fondre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), couleur = (a, b, k) => `#${fondre(octets(a), octets(b), k).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  /** La lumiere d'un point de la mer. x : en %. Entre deux reperes, un fondu qui s'attarde sur chacun. */
  function en(mer, x) {
    const l = REPERES[mer] || REPERES[1], i = l.findIndex((r) => r.x > x); if (i === 0) return l[0]; if (i < 0) return l[l.length - 1];
    const a = l[i - 1], b = l[i], u = (x - a.x) / (b.x - a.x), k = u * u * (3 - 2 * u), nombre = (p, q) => p + (q - p) * k;
    return { x, soleil: [couleur(a.soleil[0], b.soleil[0], k), nombre(a.soleil[1], b.soleil[1])], ciel: [couleur(a.ciel[0], b.ciel[0], k), couleur(a.ciel[1], b.ciel[1], k), nombre(a.ciel[2], b.ciel[2])], eau: a.eau.map((c, n) => couleur(c, b.eau[n], k)), ombre: fondre(a.ombre, b.ombre, k), clair: fondre(a.clair, b.clair, k), dore: couleur(a.dore, b.dore, k), nuages: nombre(a.nuages, b.nuages) };
  }
  return { REPERES, en };
})(TEXTURES);
