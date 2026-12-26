// Les statues : de vrais personnages du jeu, sculptes dans la pierre, le bronze ou la cire. Leurs silhouettes viennent de assets/statues.js. Globale STATUES3D.
var STATUES3D = (function (T, X, K, FIGURES) {
  'use strict';

  const TAILLE = 2, LEVRE = 2.1, RONDEUR = 12, CREUX = 0.012; // TAILLE : pixels entre deux points du relief ; LEVRE : les pixels du bord restent dans le meme plan, sinon le contour se herisse ; RONDEUR : a combien de pixels du bord le corps a pris toute son epaisseur ; CREUX : profondeur d'un trait, en cases
  const lues = new Map();
  /** La silhouette d'une statue : { l, h, tons, bords }. tons : 0, rien ; 1, le trait ; 2 a 5, du sombre au clair. bords : distance de chaque pixel au vide. */
  function lire(nom) {
    if (lues.has(nom)) return lues.get(nom); const f = FIGURES[nom]; if (!f) throw new Error('Statue inconnue : ' + nom);
    const { l, h } = f, tons = new Uint8Array(l * h); for (let i = 0; i < f.px.length; i++) { const n = parseInt(f.px[i], 36); tons[i * 2] = Math.floor(n / 6); if (i * 2 + 1 < tons.length) tons[i * 2 + 1] = n % 6; }
    const s = { l, h, tons, bords: eloigner(tons, l, h) }; lues.set(nom, s); return s;
  }
  /** Une statue brisee : ne garde que le corps entre `de` (0, la tete) et `a` (1, les pieds). La cassure est en dents, sa pierre est claire, et les miettes tombent. */
  function casser(nom, de, a) {
    const cle = [nom, de, a].join(), entier = lire(nom); if (de <= 0 && a >= 1) return entier; if (lues.has(cle)) return lues.get(cle);
    const { l, h } = entier, tons = entier.tons.slice(), dent = X.bruit(l + h, 9), bord = (x, part, k) => part * h + (dent(x / l, k) - 0.5) * 13 + (x % 5 < 2 ? 1 : 0);
    for (let x = 0; x < l; x++) { const [haut, bas] = [de <= 0 ? -1 : bord(x, de, 0.3), a >= 1 ? h : bord(x, a, 0.3)]; for (let y = 0; y < h; y++) { const k = y * l + x; if (!tons[k]) continue; if (y < haut || y > bas) tons[k] = 0; else if (y < haut + 2 || y > bas - 2) tons[k] = 5; } }
    const s = { l, h, tons, bords: eloigner(balayer(tons, l, h), l, h) }; lues.set(cle, s); return s;
  }
  /** Retire les morceaux de moins de `peu` pixels, detaches du reste. */
  function balayer(tons, l, h, peu = 60) {
    const vus = new Uint8Array(tons.length); for (let k0 = 0; k0 < tons.length; k0++) { if (!tons[k0] || vus[k0]) continue; const lot = [k0]; vus[k0] = 1; for (let i = 0; i < lot.length; i++) { const x = lot[i] % l, y = Math.floor(lot[i] / l); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { const n = (y + v) * l + x + u; if (x + u < 0 || x + u >= l || y + v < 0 || y + v >= h || !tons[n] || vus[n]) return; vus[n] = 1; lot.push(n); }); } if (lot.length < peu) lot.forEach((k) => { tons[k] = 0; }); } return tons;
  }
  /** Distance au vide, en deux passes : 1 tout droit, 1,4 en biais. */
  function eloigner(tons, l, h) {
    const d = new Float32Array((l + 2) * (h + 2)), en = (x, y) => (y + 1) * (l + 2) + x + 1; for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) d[en(x, y)] = tons[y * l + x] ? 1e6 : 0;
    const passe = (x, y, voisins) => { const k = en(x, y); voisins.forEach(([i, j, p]) => { d[k] = Math.min(d[k], d[en(x + i, y + j)] + p); }); };
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) passe(x, y, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.4], [1, -1, 1.4]]); for (let y = h - 1; y >= 0; y--) for (let x = l - 1; x >= 0; x--) passe(x, y, [[1, 0, 1], [0, 1, 1], [1, 1, 1.4], [-1, 1, 1.4]]);
    return (x, y) => (x < -1 || y < -1 || x > l || y > h ? 0 : d[en(x, y)]);
  }

  /** L'image : les tons de la pierre, son grain, et de fines fissures. usure : ses grandes taches ; fin : combien de points par pixel du dessin ; un geant en a besoin de plusieurs, sinon il est en gros carres. */
  function peindre({ l, h, tons }, rampe, { grain = 0.16, fissures = 4, fin = 1, usure = 1.1 } = {}) {
    const L = l * fin, H = h * fin; return X.sprite(L, H, (c) => {
      const d = X.des(l * 7 + h), g = X.bruit(l + 3, 14), u = X.bruit(l + 8, 40), v = X.bruit(l + 9, 40), sales = new Set(); for (let k = 0; k < fissures; k++) { let x = d() * L, y = d() * H; for (let i = 0; i < (9 + d() * 12) * fin; i++) { sales.add(Math.floor(y) * L + Math.floor(x)); y += 1; x += (d() - 0.5) * 2.4; } }
      const en = (x, y) => { if (fin === 1) return tons[y * l + x]; const net = tons[Math.floor(y / fin) * l + Math.floor(x / fin)]; if (!net) return 0; const i = Math.floor((x + (u(x / L, y / H) - 0.5) * fin * 0.9) / fin), j = Math.floor((y + (v(x / L, y / H) - 0.5) * fin * 0.9) / fin); return (i >= 0 && j >= 0 && i < l && j < h && tons[j * l + i]) || net; };
      for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const t = en(x, y); if (!t) continue; const q = t - 1 + (g(x / L, y / H) - 0.5) * usure + (d() - 0.5) * grain * 4 - (sales.has(y * L + x) ? 1.4 : 0); c.fillStyle = rampe[Math.max(t === 1 ? 0 : 1, Math.min(rampe.length - 1, Math.round(q)))]; c.fillRect(x, y, 1, 1); }
    });
  }
  /** Le relief : le corps s'arrondit en s'eloignant de son bord, et chaque trait du dessin y est grave. rangs : [premier, dernier] rang de pixels garde. */
  function sculpter({ l, h, tons, bords }, k, epais, [de, a]) {
    const nx = Math.ceil(l / TAILLE), ny = Math.ceil((a - de) / TAILLE), pos = [], uv = [], idx = [], plein = (x, y) => x >= 0 && y >= de && x < l && y < a && tons[y * l + x] > 0;
    const trait = (x, y) => { let n = 0, s = 0; for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) if (plein(x + i, y + j)) { n += 1; s += tons[(y + j) * l + x + i]; } return n ? s / n - 3 : 0; };
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = Math.min(l, i * TAILLE), y = Math.min(a, de + j * TAILLE), loin = Math.max(0, Math.min(1, (Math.min(bords(x, y), bords(x - 1, y), bords(x, y - 1), bords(x - 1, y - 1)) - LEVRE) / (RONDEUR - LEVRE))); pos.push((x - l / 2) * k, (a - y) * k, loin * (2 - loin) * epais + (loin > 0 ? trait(x, y) * CREUX : 0)); uv.push(x / l, 1 - y / h); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let la = false; for (let v = 0; v < TAILLE && !la; v++) for (let u = 0; u < TAILLE && !la; u++) la = plein(i * TAILLE + u, de + j * TAILLE + v); if (!la) continue; const p = j * (nx + 1) + i, q = p + nx + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  /** Le dos : la silhouette, repetee en tranches fines derriere elle. Vue d'en haut, elle a l'epaisseur d'un bloc ; la derniere tranche est dans l'ombre. */
  function trancher({ l, h, tons }, rampe, sombre) { return X.sprite(l, h, (c) => { const d = X.des(l + h + (sombre ? 5 : 9)); for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) if (tons[y * l + x]) { c.fillStyle = rampe[sombre ? 0 : d() < 0.2 ? 1 : d() < 0.6 ? 2 : 3]; c.fillRect(x, y, 1, 1); } }); }
  function empiler({ l, h }, k, dos, [de, a], envers) {
    const pas = Math.max(k, dos / 9), n = Math.max(1, Math.round(dos / pas)), faire = (rangs) => { const pos = [], uv = [], idx = []; rangs.forEach((z) => { const o = pos.length / 3, u = envers ? [1, 0] : [0, 1]; [[0, de], [1, de], [0, a], [1, a]].forEach(([i, y]) => { pos.push((i - 0.5) * l * k, (a - y) * k, z); uv.push(u[i], 1 - y / h); }); idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    return { tranches: () => faire(Array.from({ length: n - 1 }, (_, i) => -(i + 1) * dos / n)), fond: () => faire([-dos]), plusieurs: n > 1 };
  }
  /**
   * Quelqu'un, taille dans une matiere : le pied en (0, 0, 0), face a nous. rampe : cinq couleurs, de la plus sombre a la plus claire. haut : sa taille en cases, tout entier ;
   * epais : ce qui sort du plan, en cases ; dos : l'epaisseur du bloc, derriere ; de, a : la part du corps gardee, de haut (0) en bas (1), pour une statue cassee ; envers : tourne vers la gauche.
   */
  function tailler(nom, rampe, { haut = 1.4, epais = haut * 0.065, dos = haut * 0.1, de = 0, a = 1, envers = false, ...grain } = {}) {
    const s = casser(nom, de, a), k = haut / s.h, rangs = [Math.max(0, Math.floor(de * s.h - 8)), Math.min(s.h, Math.ceil(a * s.h + 8))], signe = [nom, de, a].join() + rampe[0] + rampe[rampe.length - 1];
    const map = X.texture('statue' + signe, () => peindre(s, rampe, grain), { repete: false }), m = new T.Mesh(K.geo(['statue', nom, haut, epais, rangs, envers].join(), () => { const g = sculpter(s, k, epais, rangs); if (envers) retourner(g); return g; }), K.materiau('statue' + signe, () => new T.MeshLambertMaterial({ map, alphaTest: 0.5, side: T.DoubleSide })));
    const pile = empiler(s, k, dos, rangs, envers), peau = (nom2, sombre) => K.materiau('statue' + nom2 + signe, () => new T.MeshLambertMaterial({ map: X.texture('statue' + nom2 + signe, () => trancher(s, rampe, sombre), { repete: false }), alphaTest: 0.5, side: T.DoubleSide })), cle = [nom, haut, dos, rangs, envers].join();
    const l = [m, ...(pile.plusieurs ? [new T.Mesh(K.geo('statuedos' + cle, pile.tranches), peau('dos', false))] : []), new T.Mesh(K.geo('statuefond' + cle, pile.fond), peau('fond', true))]; l.forEach((q) => { q.castShadow = q.receiveShadow = true; }); return K.groupe(...l);
  }
  /** Vers l'autre cote : les points passent a gauche, et chaque triangle est relu a l'envers pour que la lumiere reste juste. */
  function retourner(g) { const p = g.attributes.position, i = g.index, n = p.count; for (let k = 0; k < n; k++) p.setX(k, -p.getX(k)); for (let k = 0; k < i.count; k += 3) { const v = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, v); } g.computeVertexNormals(); }

  const PIERRE = ['#4c4a48', '#76726c', '#9c968c', '#c0b9ac', '#e0dacc'], CLAIRE = ['#7c7888', '#a8a6b4', '#ccccd8', '#e8e8f0', '#ffffff'], BRONZE = ['#2c3a2c', '#4c6450', '#74927c', '#a4bc94', '#dce4b0'], CIRE = ['#a08c64', '#ccb888', '#e4d4a8', '#f4e8c8', '#fffaec'], NOIRE = ['#2a2c38', '#444858', '#646a7c', '#8c94a4', '#c0c8d4'], ROCHE = ['#38261c', '#745038', '#a07a58', '#c8a47c', '#f0dcb4'];
  return { tailler, lire, NOMS: Object.keys(FIGURES), PIERRE, CLAIRE, BRONZE, CIRE, NOIRE, ROCHE };
})(THREE, TEXTURES, KIT, FIGURES);
