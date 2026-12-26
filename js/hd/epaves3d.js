// Les epaves : une coque de planches eventree, ses membrures a nu, un mat casse et ce qui reste d'une voile. Modeles originaux. Globale EPAVES3D.
var EPAVES3D = (function (T, X, K, DRAPEAUX3D) {
  'use strict';

  // Le galbe des coques et les espars viennent de l'atelier des grands navires (js/hd/flotte3d.js), qui se charge plus tard : rien ne se construit avant la demande.
  const VIRURE = 9, LONG = 160, NOYE = { bois: ['#33262a', '#4c3a38', '#665046', '#86705c', '#a89276'], mousse: ['#24483c', '#3a6c50', '#5c9468'] }, VIEUX = { bois: ['#241d24', '#372c31', '#4c3d3f', '#65524f', '#847068'], mousse: null }; // VIRURE : hauteur d'une planche, en pixels ; LONG : longueur de l'image d'une coque
  const hasard = (a, b, k = 0) => { const h = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); }, borner = (v, a, b) => Math.max(a, Math.min(b, v));

  /** L'image d'un bordage : une bande par planche, ses joints, ses clous, et la mousse qui monte du bas. */
  function peindre(n, { bois, mousse }) {
    return (c) => { const d = X.des(n * 5 + 3), b = X.bruit(n + 9, 9); for (let i = 0; i < n; i++) {
      const y0 = (n - 1 - i) * VIRURE, fond = 1.6 + (hasard(i, 2) - 0.5) * 1.5, joints = Array.from({ length: 4 }, (_, k) => Math.floor((k + hasard(i, k, 3) * 0.8) * LONG / 4));
      for (let y = 0; y < VIRURE; y++) for (let x = 0; x < LONG; x++) {
        const joint = joints.includes(x), clou = joints.some((j) => x === j + 3 || x === j - 3) && (y === 2 || y === 6), veine = Math.sin((y + b(x / LONG, i / n) * 7) * 2.1) > 0.75 ? -0.8 : 0, verte = mousse && b((x + 40) / LONG, (y0 + y) / (n * VIRURE)) + (n - i) / n * 0.5 > 0.86 + d() * 0.12;
        c.fillStyle = verte ? mousse[borner(Math.floor(d() * 2.2 + (y < 3 ? 1 : 0)), 0, 2)] : bois[borner(Math.round(joint || clou || y === VIRURE - 1 ? 0 : y === 0 ? fond + 1.4 : fond + veine + (d() - 0.5) * 0.9), 0, 4)]; c.fillRect(x, y0 + y, 1, 1);
      }
    } };
  }
  const bordure = (n, tons) => K.materiau(`epave${n}${tons.bois[1]}`, () => new T.MeshLambertMaterial({ map: X.texture(`epave${n}${tons.bois[1]}`, () => X.sprite(LONG, n * VIRURE, peindre(n, tons)), { repete: false }), side: T.DoubleSide, flatShading: true }));
  /** Des planches le long d'une coque, avec leurs trous. f(u, v) : un point ; pas : combien de morceaux par planche ; creve(u, i) : il n'y a plus rien ici. */
  function planches(cle, n, pas, f, creve, m) {
    const q = new T.Mesh(K.geo('epave' + cle, () => {
      const pos = [], uv = [], idx = []; for (let i = 0; i < n; i++) for (let k = 0; k < pas; k++) {
        if (creve((k + 0.5) / pas, i)) continue; const casse = (j, sens) => (j > 0 && j < pas && creve((j + (sens < 0 ? -0.5 : 0.5)) / pas, i) ? (hasard(j, i, 5) - 0.3) * 0.7 / pas * sens : 0), u0 = k / pas - casse(k, -1), u1 = (k + 1) / pas + casse(k + 1, 1), p = pos.length / 3; // une planche cassee depasse un peu
        [[u0, i], [u1, i], [u0, i + 0.999], [u1, i + 0.999]].forEach(([u, v], j) => { const w = f(borner(u, 0, 1), v / n, j < 2 ? 0.035 : 0); pos.push(w.x, w.y, w.z); uv.push(u, v / n); }); idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }), m); q.castShadow = q.receiveShadow = true; return q;
  }
  /** Une coque eventree. s : son galbe (js/hd/flotte3d.js) ; trous : [u, hauteur, demi-longueur, demi-hauteur, cote] ; usure : la part des planches du haut qui manquent. */
  function coque(cle, s, { trous = [], usure = 0.34, tons = NOYE, n = 8, pas = 16, cotes = 9, de = 0, pont = 0.8 } = {}) {
    const { galbe, tube, V } = FLOTTE3D, g = galbe(s), m = bordure(n, tons), sombre = bordure(3, tons), q = new T.Group();
    const creve = (cote) => (u, i) => u < de || trous.some(([x, y, l, h, c = 0]) => (!c || c === cote) && ((u - x) / l) ** 2 + (((i + 0.5) / n - y) / h) ** 2 < 1) || (i >= n - 2 && hasard(Math.floor(u * pas), i, cote + 7) < usure * (i === n - 1 ? 1 : 0.5));
    [-1, 1].forEach((cote) => {
      q.add(planches(`${cle}b${cote}`, n, pas, (u, v, dehors) => g.point(u, v, cote, dehors), creve(cote), m));
      for (let i = 0; i < cotes; i++) { const u = de + (0.06 + i / cotes * 0.88) * (1 - de), haut = 0.94 + hasard(i, cote, 9) * 0.24; q.add(tube(`${cle}m${cote}${i}`, (t) => { const p = g.point(u, Math.min(1, Math.max(0.02, t * haut)), cote, -0.05); p.y += Math.max(0, t * haut - 1) * s.h; return p; }, 0.05, sombre, 9)); }
    });
    q.add(planches(cle + 'pont', 4, pas, (u, v) => { const p = g.point(u, pont, 1); return V(p.x, p.y, p.z * (v * 2 - 1) * 0.98); }, (u, i) => u < de + 0.02 || u > 0.97 || hasard(Math.floor(u * pas), i, 21) < usure * 1.25, m));
    q.add(tube(cle + 'etrave', (u) => { const p = g.point(1, Math.min(1, u * 1.1), 1); return V(p.x + 0.03, p.y + Math.max(0, u * 1.1 - 1) * s.h * 0.6, 0); }, 0.085, sombre, 14)); if (!de) q.add(planches(cle + 'poupe', n, 3, (u, v) => { const p = g.point(0, v, 1); return V(p.x, p.y, p.z * (u * 2 - 1)); }, (u, i) => i > n - 3 && u > 0.6, m)); return q;
  }

  /** Une voile en lambeaux, pendue a sa vergue : elle bat au vent. l, h : en pixels. */
  function lambeau(cle, l, h, [creux, ton, clair]) {
    return DRAPEAUX3D.peint('lambeau' + cle, l, h, (c) => { const d = X.des(l + h + cle.length), b = X.bruit(l + 1, 7); for (let x = 0; x < l; x++) { const bas = h * (0.5 + 0.5 * b(x / l, 0.4)) - (x % 11 < 3 ? d() * h * 0.3 : 0); for (let y = 0; y < bas; y++) { if (b(x / l, y / h + 0.31) > 0.8 && y > 5) continue; c.fillStyle = (x + 5) % 17 === 0 || y === 2 ? creux : d() < 0.12 ? clair : x % 17 > 12 ? creux : ton; c.fillRect(x, y, 1, 1); } } }, { tenue: 'haut' });
  }
  /** Un mat casse, sa vergue de travers, sa voile dechiree et ses cordes. h : sa hauteur ; nid : il a garde sa hune. */
  function mat(cle, h, { nid = false, toile = ['#7c8098', '#a4a8bc', '#ccd0dc'], tons = VIEUX, l = 66 } = {}) {
    const { tube, tendre, V } = FLOTTE3D, m = bordure(3, tons), corde = K.couleur('#a08c64'), y = h * 0.78, voile = lambeau(cle, l, Math.round(h * 20), toile), eclat = [0, 1, 2, 3].map((i) => { const a = i * 1.7, p = new T.Mesh(K.geo('eclat' + i, () => { const c = new T.ConeGeometry(0.035, 0.2 + i * 0.06, 4); c.translate(0, 0.1 + i * 0.03, 0); return c; }), K.couleur('#a88c68')); p.position.set(Math.cos(a) * 0.045 + 0.05, h - 0.04, Math.sin(a) * 0.045); p.rotation.z = -Math.cos(a) * 0.2; p.castShadow = true; return p; });
    voile.position.set(0.02, y - 0.04, 0.1); voile.rotation.z = -0.1; const q = K.groupe(tube(`${cle}mat${h}`, (u) => V(Math.sin(u * 2) * 0.05, h * u - 0.05, 0), (u) => 0.11 - 0.035 * u, m, 10), tube(`${cle}vergue${l}`, (u) => V((u - 0.5) * l / 32 * 1.16, y + (u - 0.5) * -0.24, 0.07), (u) => 0.05 - Math.abs(u - 0.5) * 0.04, m, 8), voile, ...eclat, tendre(cle + 'e1', [0, h * 0.96, 0], [0.86, 0, 0.3], corde, 0.012), tendre(cle + 'e2', [0, h * 0.96, 0], [-0.8, 0, -0.26], corde, 0.012), tendre(cle + 'e3', [-l / 64, y + 0.1, 0.08], [-l / 64 - 0.06, y - 0.7, 0.16], corde, 0.01));
    if (nid) q.add(tube(cle + 'nid', (u) => V(Math.cos(u * 6.283) * 0.24, h * 0.6, Math.sin(u * 6.283) * 0.24), 0.03, m, 14), tube(cle + 'nid2', (u) => V(Math.cos(u * 5) * 0.27, h * 0.6 + 0.24, Math.sin(u * 5) * 0.27), 0.024, m, 14), ...[0, 1, 2, 3, 4, 5].map((i) => tendre(cle + 'nb' + i, [Math.cos(i) * 0.24, h * 0.6, Math.sin(i) * 0.24], [Math.cos(i) * 0.27, h * 0.6 + 0.26, Math.sin(i) * 0.27], m, 0.02))); return q;
  }
  const planter = (q, x, y, z, rx, ry, rz) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); return q; };

  const PROUE = { l: 4.4, w: 0.72, h: 1.3, avant: 0.6, arriere: 0.2, poupe: 0.7, nez: 0.6, rentre: 0.04, elan: 0.42, quille: 0.5 };
  /** Ce que la mer rejette : un mat et sa voile, une proue dressee, une hune. g : ce qui la distingue des autres. */
  function echouee(g = 0) {
    const k = ((g % 5) + 5) % 5, pence = (k - 2) * 0.07; if (k === 1 || k === 3) { const q = coque('proue', PROUE, { de: 0.52, usure: 0.4, tons: VIEUX, cotes: 6, trous: [[0.7, 0.45, 0.07, 0.24, k === 1 ? 1 : -1]] }); return K.groupe(planter(q, -0.72, -0.32, 0, 0.1 * (k - 2), k === 1 ? 0.34 : Math.PI - 0.3, 0.4)); }
    return K.groupe(planter(mat('ep' + k, 2.7 + (k % 3) * 0.28, { nid: k === 2 }), 0, 0, 0, 0.04, 0, pence));
  }

  // --- un grand navire, apres la bataille -------------------------------------------------------------------------------
  /** Une voile criblee : la meme toile, avec ses trous et son bas qui s'effiloche. */
  function cribler(m, graine) {
    return K.materiau('crible' + m.name + graine, () => {
      const image = m.map.image, l = image.width, h = image.height, map = X.texture('crible' + m.name + graine, () => X.sprite(l, h, (c) => {
        c.drawImage(image, 0, 0); const d = X.des(graine * 7 + l), b = X.bruit(graine + 5, 6), fin = X.bruit(graine + 9, 17);
        for (let x = 0; x < l; x++) { const bas = h * (0.42 + 0.62 * b(x / l, 0.7)) - (x % 9 < 3 ? d() * h * 0.22 : 0); for (let y = 0; y < h; y++) if (y > bas || (y > 4 && b(x / l, y / h) * 0.75 + fin(x / l, y / h) * 0.25 > 0.73)) c.clearRect(x, y, 1, 1); }
      }), { repete: false });
      return new T.MeshLambertMaterial({ map, alphaTest: 0.5, side: T.DoubleSide });
    });
  }
  /** Ce qui reste d'un objet deja fondu : les triangles dont le milieu plait a `garder`. */
  function rogner(q, garder) {
    q.children.forEach(({ geometry: g }) => {
      const p = g.attributes.position, idx = g.index ? g.index.array : Uint32Array.from({ length: p.count }, (_, i) => i), l = [], milieu = (i, f) => (p[f](idx[i]) + p[f](idx[i + 1]) + p[f](idx[i + 2])) / 3;
      for (let i = 0; i < idx.length; i += 3) if (garder(milieu(i, 'getX'), milieu(i, 'getY'), milieu(i, 'getZ'))) l.push(idx[i], idx[i + 1], idx[i + 2]); g.setIndex(l);
    }); return q;
  }
  /**
   * Un navire de la flotte, dans l'etat ou la mer l'a laisse : { corps } entier, ou { arriere, avant } si un coup de sabre l'a tranche.
   * trous : [x, y, demi-longueur, demi-hauteur] sur le flanc qu'on voit ; casse : [x, y], un mat brise a cette hauteur ; coupe : ou il est tranche.
   */
  function abimer(cle, livree, { trous = [], casse = null, coupe = null }) {
    const { monter, galbe, tube, deLivree, V, RECETTES } = FLOTTE3D, { corps, voiles } = monter(cle, livree), s = RECETTES[cle].coque, g = galbe(s), sombre = bordure(3, VIEUX), dedans = new T.Group(), ourlet = deLivree(livree.teinte);
    [0.34, 0.6].forEach((v, i) => dedans.add(planches(`${cle}cale${i}`, 4, 24, (u, w) => { const p = g.point(0.03 + u * 0.9, v, 1); return V(p.x, p.y, p.z * (w * 2 - 1) * 0.96); }, (u, k) => hasard(Math.floor(u * 24), k, i) < 0.12, bordure(3, VIEUX))));
    for (let i = 0; i < 15; i++) [-1, 1].forEach((cote) => dedans.add(tube(`${cle}cote${i}${cote}`, (t) => g.point(0.05 + i * 0.062, 0.04 + t * 0.94, cote, -0.07), 0.05, sombre, 8)));
    const brise = (x, y) => casse && Math.abs(x - casse[0]) < 0.9 && y > casse[1] + hasard(Math.floor(x * 9), Math.floor(y * 5)) * 0.3, tombees = voiles.filter((v) => { let x = 0, n = 0; v.traverse((m) => { if (m.isMesh && m.position.x) { x += m.position.x; n += 1; } }); return !casse || !n || Math.abs(x / n - casse[0]) > 0.5; });
    tombees.forEach((v, i) => v.traverse((m) => { if (!m.isMesh) return; if (m.material === ourlet) m.visible = false; else if (m.material.map && m.geometry.attributes.position.count > 200) m.material = cribler(m.material, i * 3 + 2); }));
    const tout = (garder, l) => rogner(ZONE3D.fondre(K.groupe(...l)), garder), crevee = (x, y, z) => z > 0.2 && trous.some(([a, b, m, n]) => ((x - a) / m) ** 2 + ((y - b) / n) ** 2 < 0.8 + hasard(Math.floor(x * 7), Math.floor(y * 9)) * 0.4);
    const coque = K.groupe(corps, dedans); if (coupe === null) return { corps: K.groupe(tout((x, y, z) => !crevee(x, y, z) && !brise(x, y), [coque]), ZONE3D.fondre(K.groupe(...tombees))) };
    const plaie = (y, z) => coupe + (hasard(Math.floor(y * 5), Math.floor(z * 4), 3) - 0.5) * 0.44, xDe = (v) => { let x = 0; v.traverse((m) => { if (m.isMesh && m.position.x) x = m.position.x; }); return x; }, moitie = (sens) => K.groupe(tout((x, y, z) => (x - plaie(y, z)) * sens > 0 && !crevee(x, y, z), [monter(cle, livree).corps, dedans.clone()]), ...[tombees.filter((v) => (xDe(v) - coupe) * sens > 0)].filter((l) => l.length).map((l) => ZONE3D.fondre(K.groupe(...l))));
    return { arriere: moitie(-1), avant: moitie(1) };
  }
  /** La meme, taillee une seule fois : d'une visite a l'autre, ses formes resservent, et rien ne s'accumule en memoire. */
  const abimees = new Map();
  function ruine(cle, livree, etat = {}) { const signe = JSON.stringify([cle, livree, etat]); if (!abimees.has(signe)) abimees.set(signe, abimer(cle, livree, etat)); return Object.fromEntries(Object.entries(abimees.get(signe)).map(([nom, q]) => [nom, q.clone()])); }
  return { ruine, NOYE, VIEUX, coque, mat, lambeau, echouee, planter };
})(THREE, TEXTURES, KIT, DRAPEAUX3D);
