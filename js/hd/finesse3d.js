// La finesse des images : sur un grand modele, une petite image etiree fait de gros pixels. Ici, chaque face trop etiree recoit un grand parement, aussi fin que le sol. Globale FINESSE3D.
var FINESSE3D = (function (T, X, PAREMENTS) {
  'use strict';

  const CIBLE = 32, GROSSIER = 22, PETITE = 0.25, COLLE = 1e-3; // CIBLE : pixels par case, comme le sol ; GROSSIER : en dessous, on refait ; PETITE : en cases carrees, une face plus petite reste comme elle est ; COLLE : deux points plus proches que ca n'en font qu'un
  const grandes = new WeakMap(), retaillees = new WeakMap();

  /** Les morceaux separes d'une figure : les six faces d'une boite, le tour et les deux bouts d'un cylindre. Renvoie, par sommet, le numero de son morceau. */
  function separer(g) {
    const n = g.attributes.position.count, pere = Int32Array.from({ length: n }, (_, k) => k), i = g.index, total = i ? i.count : n; const racine = (k) => { while (pere[k] !== k) { pere[k] = pere[pere[k]]; k = pere[k]; } return k; };
    for (let k = 0; k < total; k += 3) { const [a, b, c] = i ? [i.getX(k), i.getX(k + 1), i.getX(k + 2)] : [k, k + 1, k + 2], r = racine(a); pere[racine(b)] = r; pere[racine(c)] = r; } return Int32Array.from({ length: n }, (_, k) => racine(k));
  }
  /** Combien de cases couvre l'image, en long et en large, sur chaque morceau. G : la matrice qui donne les longueurs du monde. */
  function mesurer(g, G) {
    const p = g.attributes.position, t = g.attributes.uv, i = g.index, morceaux = separer(g), l = new Map(), long = (x, y, z) => Math.sqrt(Math.max(0, x * x * G[0] + y * y * G[1] + z * z * G[2] + 2 * (x * y * G[3] + x * z * G[4] + y * z * G[5]))), total = i ? i.count : p.count;
    for (let k = 0; k < total; k += 3) {
      const [a, b, c] = i ? [i.getX(k), i.getX(k + 1), i.getX(k + 2)] : [k, k + 1, k + 2], e = [p.getX(b) - p.getX(a), p.getY(b) - p.getY(a), p.getZ(b) - p.getZ(a)], f = [p.getX(c) - p.getX(a), p.getY(c) - p.getY(a), p.getZ(c) - p.getZ(a)], [du, dv, eu, ev] = [t.getX(b) - t.getX(a), t.getY(b) - t.getY(a), t.getX(c) - t.getX(a), t.getY(c) - t.getY(a)], det = du * ev - eu * dv; if (Math.abs(det) < 1e-9) continue;
      const U = long(...[0, 1, 2].map((q) => (e[q] * ev - f[q] * dv) / det)), V = long(...[0, 1, 2].map((q) => (f[q] * du - e[q] * eu) / det)), aire = Math.abs(det) / 2 * U * V, m = morceaux[a], q = l.get(m) || { aire: 0, u: 0, v: 0 }; q.aire += aire; q.u += U * aire; q.v += V * aire; l.set(m, q);
    }
    l.forEach((q) => { q.u /= q.aire || 1; q.v /= q.aire || 1; }); return { morceaux, l };
  }
  /** Ce morceau fait-il un tour complet ? Alors son image doit se refermer : elle ne se repete qu'un nombre entier de fois. */
  function boucles(g, morceaux) {
    const p = g.attributes.position, t = g.attributes.uv, bords = new Map(), cle = (k) => [p.getX(k), p.getY(k), p.getZ(k)].map((v) => Math.round(v / COLLE)).join(), lieux = new Map(), l = new Map();
    for (let k = 0; k < p.count; k++) { const m = morceaux[k], b = bords.get(m) || [9e9, -9e9, 9e9, -9e9]; b[0] = Math.min(b[0], t.getX(k)); b[1] = Math.max(b[1], t.getX(k)); b[2] = Math.min(b[2], t.getY(k)); b[3] = Math.max(b[3], t.getY(k)); bords.set(m, b); }
    for (let k = 0; k < p.count; k++) { const m = morceaux[k], c = m + ':' + cle(k), autres = lieux.get(c) || []; autres.forEach((q) => { const b = bords.get(m), e = l.get(m) || { u: 0, v: 0 }, du = Math.abs(t.getX(k) - t.getX(q)), dv = Math.abs(t.getY(k) - t.getY(q)); if (du > (b[1] - b[0]) * 0.9 && dv < 1e-3 + (b[3] - b[2]) * 0.01) e.u += 1; if (dv > (b[3] - b[2]) * 0.9 && du < 1e-3 + (b[1] - b[0]) * 0.01) e.v += 1; l.set(m, e); }); autres.push(k); lieux.set(c, autres); }
    return (m) => { const e = l.get(m) || { u: 0, v: 0 }, b = bords.get(m); return { u: e.u > 1 ? b[1] - b[0] : 0, v: e.v > 1 ? b[3] - b[2] : 0 }; };
  }
  /** La meme matiere, avec le grand parement. */
  function grande(m) {
    if (!grandes.has(m)) { const { nom, tons } = m.userData.parement, q = m.clone(); q.map = X.texture(['parement', nom, ...tons].join('_'), () => PAREMENTS.toile(nom, tons)); if (Object.hasOwn(m, 'onBeforeCompile')) { q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; } q.userData = { ...m.userData, parement: null }; grandes.set(m, q); } return grandes.get(m);
  }
  /** La meme figure, dont les reperes d'image donnent CIBLE pixels par case partout ; null si elle est deja assez fine. */
  function retailler(g, G, cote) {
    if (!retaillees.has(g)) retaillees.set(g, new Map()); const deja = retaillees.get(g), cle = G.map((v) => v.toFixed(2)).join(); if (deja.has(cle)) return deja.get(cle);
    const { morceaux, l } = mesurer(g, G), grossiere = [...l.values()].some((q) => q.aire > PETITE && (cote / q.u < GROSSIER || cote / q.v < GROSSIER)); if (!grossiere) { deja.set(cle, null); return null; }
    const tour = boucles(g, morceaux), regles = new Map([...l].map(([m, q]) => { const b = tour(m), regler = (cases, boucle) => { const f = CIBLE * cases / PAREMENTS.M; return boucle ? Math.max(1, Math.round(f * boucle)) / boucle : f; }; return [m, [regler(q.u, b.u), regler(q.v, b.v)]]; }));
    const n = g.clone(), t = n.attributes.uv; for (let k = 0; k < t.count; k++) { const r = regles.get(morceaux[k]); if (r) t.setXY(k, t.getX(k) * r[0], t.getY(k) * r[1]); } deja.set(cle, n); return n;
  }
  /** Reprend toutes les figures trop grossieres d'un modele, sur place, et le renvoie. */
  function affiner(racine) {
    racine.updateMatrixWorld(true);
    racine.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material.userData.parement || !o.geometry.attributes.uv) return; const m = o.matrixWorld.elements, [a, b, c] = [0, 4, 8].map((k) => [m[k], m[k + 1], m[k + 2]]), fois = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
      const g = retailler(o.geometry, [fois(a, a), fois(b, b), fois(c, c), fois(a, b), fois(a, c), fois(b, c)], o.material.map.image.width); if (!g) return; o.geometry = g; o.material = grande(o.material);
    });
    return racine;
  }
  return { affiner, CIBLE };
})(THREE, TEXTURES, PAREMENTS);
