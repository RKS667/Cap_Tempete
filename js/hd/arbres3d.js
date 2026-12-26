// Les arbres des iles lointaines, en feuilles de pixels comme ceux d'East Blue : cerisiers et pins de Wano, mangroves de Sabaody, sapins et fleurs geantes d'Elbaf, fougeres de Little Garden, barbes a papa de Whole Cake.
// Chaque plante tient en une seule figure et une seule image. Modeles originaux. Globale ARBRES3D.
var ARBRES3D = (function (T, X, V) {
  'use strict';

  const { PX, vec, feuillu, dresser, figure, tige, touffe, masse, couvrir, secouer, palme, bouquet, bille, GRAPPE, BOIS, PALME, TRONC, LP, HP, TUILE } = V.ATELIER;

  /** Ce qui est tombe au pied : n petits carres a plat, dans un rayon r. */
  function semer(f, d, n, r, y = 0.03) {
    for (let i = 0; i < n; i++) { const a = d() * 6.283, l = Math.sqrt(d()) * r, t = 0.03 + d() * 0.03, x = Math.cos(a) * l, z = Math.sin(a) * l * 0.8 + 0.1, u = (2 + (i % 2)) * TUILE + 6 + d() * 18, v = 6 + d() * 18, q = d() * 1.5, c = Math.cos(q) * t, s = Math.sin(q) * t; f.carre(...[[-c, -s], [s, -c], [c, s], [-s, c]].map(([i2, j2], k) => f.point(vec(x + i2, y + i * 0.0004, z - j2), vec(0, 1, 0.2), u + (k === 1 || k === 2 ? 2 : 0), v + (k > 1 ? 0 : 2)))); }
  }
  /** Des masses plus grosses que celles d'un arbre ordinaire : le nombre de touffes suit la surface, pour que la feuille garde sa taille. */
  function ample(f, boules, d, serre = 30) { const ys = boules.map((b) => b[2]), bas = Math.min(...ys), ecart = Math.max(0.01, Math.max(...ys) - bas); boules.forEach((b) => masse(f, b, (b[2] - bas) / ecart, Math.round(serre * b[0] * b[0]) + 8, d, false)); }

  // --- Wano --------------------------------------------------------------------------------------------
  const PETALES = [['#94386c', '#c05c88', '#e48cac', '#fcbcd0', '#fff0f2'], ['#b06484', '#d48ca4', '#f0b4c4', '#fcdce2', '#fffcf8'], ['#642c5c', '#944c84', '#bc78a8', '#e0a8cc', '#fadcea']], NEIGE = ['#8ca4c0', '#b8cce0', '#dce8f2', '#ffffff', '#ffffff'], ECORCES = { cerisier: ['#241a24', '#3a2a34', '#56404a', '#806468'], pin: ['#2c1c1c', '#48302a', '#6c4a3a', '#94705a'], mangrove: ['#6c4c3c', '#94705a', '#bc947c', '#e4c4a4'] };
  /** Un cerisier : un tronc noueux, des nuages de fleurs etages, des petales au pied. g : 0 rose, 1 pale, 2 prune, 3 sous la neige. */
  function cerisier(g = 0) {
    const n = g % 4;
    return feuillu('cerisier' + n, n === 3 ? NEIGE : PETALES[n], n * 13 + 7, (f, d) => {
      tige(f, [[0, -0.05, 0], [0.04, 0.18, 0], [0.17, 0.74, 0], [-0.07, 1.36, 0], [0.12, 1.95, -0.06], [0.1, 2.5, -0.1]], [0.38, 0.25, 0.2, 0.17, 0.12, 0.05], BOIS, 9);
      tige(f, [[0.05, 1.02, 0], [-0.5, 1.5, 0.16], [-1.05, 1.86, 0.18]], [0.13, 0.1, 0.04], BOIS, 6); tige(f, [[-0.03, 1.46, 0], [0.55, 1.8, 0.08], [1.1, 2.08, 0.04]], [0.12, 0.09, 0.04], BOIS, 6);
      couvrir(f, secouer(d, [[0.58, 0.05, 2.45, -0.45, 0.72], [0.6, -0.86, 2.22, -0.02, 0.66], [0.6, 0.94, 2.4, -0.08, 0.66], [0.5, 0.12, 2.28, 0.42, 0.62], [0.42, -1.42, 1.96, 0.16, 0.62], [0.42, 1.46, 2.12, 0.1, 0.62], [0.58, -0.42, 2.86, -0.12, 0.68], [0.58, 0.5, 2.98, -0.16, 0.68], [0.44, 0.02, 3.34, -0.12, 0.7]], 0.12), 15, d);
      semer(f, d, 60, 1.6);
    }, { ecorce: ECORCES.cerisier });
  }
  /** Un pin tordu, a plateaux d'aiguilles. g impair : il penche de l'autre cote. */
  function pin(g = 0) {
    const s = g % 2 ? -1 : 1;
    return feuillu('pinwano' + g % 2, ['#143028', '#22503e', '#387050', '#64945a', '#a4c070'], g % 2 * 17 + 3, (f, d) => {
      tige(f, [[0, -0.05, 0], [s * 0.12, 0.2, 0], [s * 0.32, 0.66, 0], [s * 0.04, 1.26, 0], [s * 0.5, 1.9, 0], [s * 0.44, 2.36, -0.05]], [0.32, 0.23, 0.19, 0.16, 0.11, 0.05], BOIS, 9);
      tige(f, [[s * 0.1, 1.2, 0], [-s * 0.36, 1.46, 0.08], [-s * 0.82, 1.54, 0.12]], [0.1, 0.08, 0.03], BOIS, 6); tige(f, [[s * 0.28, 1.58, 0], [s * 0.86, 1.52, 0.1], [s * 1.3, 1.5, 0.12]], [0.1, 0.07, 0.03], BOIS, 6);
      const plateau = (x, y, z, k) => [[0.46 * k, x, y, z, 0.42], [0.38 * k, x - 0.4 * k, y - 0.05, z + 0.06, 0.38], [0.38 * k, x + 0.4 * k, y - 0.05, z + 0.02, 0.38], [0.3 * k, x + 0.04, y + 0.14, z - 0.06, 0.5]];
      couvrir(f, [...plateau(s * 0.46, 2.42, -0.04, 1.06), ...plateau(-s * 0.76, 1.66, 0.08, 0.86), ...plateau(s * 1.2, 1.6, 0.1, 0.78)], 16, d, true);
    }, { ecorce: ECORCES.pin, pinceau: 'aiguille' });
  }

  // --- Sabaody -----------------------------------------------------------------------------------------
  const MANGROVES = [['#1c4c38', '#2c7048', '#4c9c60', '#84c878', '#c4ec9c'], ['#205444', '#348058', '#58ac70', '#90d08c', '#d0f0ac'], ['#184c48', '#286c58', '#489878', '#7cc498', '#b8ecbc']];
  /** Une jeune mangrove sur ses echasses. */
  function mangrove(g = 0) {
    const n = g % 3;
    return feuillu('mangrove' + n, MANGROVES[n], n * 23 + 9, (f, d) => {
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + n * 0.5, c = Math.cos(a), s = Math.sin(a); tige(f, [[c * 0.06, 0.95, s * 0.06], [c * 0.3, 0.72, s * 0.26], [c * 0.48, 0.32, s * 0.42], [c * 0.56, -0.04, s * 0.5]], [0.09, 0.085, 0.065, 0.045], BOIS, 6); }
      tige(f, [[0, 0.72, 0], [0.08, 1.3, 0], [-0.03, 1.95, -0.04], [0, 2.3, -0.06]], [0.2, 0.14, 0.12, 0.05], BOIS, 8);
      couvrir(f, secouer(d, [[0.46, 0, 2.2, -0.38], [0.48, -0.56, 2.12, 0.02], [0.48, 0.56, 2.16, -0.02], [0.4, 0.02, 2.02, 0.34], [0.48, -0.26, 2.56, -0.08], [0.46, 0.32, 2.6, -0.1], [0.34, 0.02, 2.88, -0.08]]), 13, d);
    }, { ecorce: ECORCES.mangrove });
  }
  /** Une couronne geante, a poser tres haut sur un tronc modele. boules : [rayon, x, y, z, aplati]. */
  const cimeGeante = (cle, r, boules, serre) => feuillu('geante' + cle, r, 61, (f, d) => ample(f, boules, d, serre));

  // --- Little Garden --------------------------------------------------------------------------------------
  const FOUGERES = [['#1c4a30', '#2c6c3c', '#4c9450', '#94c868'], ['#2c4c20', '#48702c', '#749c40', '#b4cc68'], ['#164840', '#266c58', '#44947c', '#84ccac']], CROSSE = { x: 83, y: 1, l: 12, h: 12 };
  /** Trois tons de fronde : des folioles serrees de chaque cote d'une nervure ; puis le stipe, marque par les vieilles frondes, et une pousse. */
  function peindreFougere(r) {
    return (c) => {
      const d = X.des(31);
      [0, 1, 2].forEach((k) => { const y0 = k * 28 + 13; for (let i = 0; i < LP; i++) { const t = i / LP, l = (HP / 2) * Math.sin(Math.min(1, t * 0.94 + 0.12) * 3) ** 0.8; for (let e = -Math.ceil(l); e <= l; e++) { const b = Math.abs(e), rang = (i - b * 0.55 + 60) % 4; if (rang < 1.1 && b > 1) continue; if (b > l - 1 && d() < 0.35) continue; c.fillStyle = r[Math.min(3, k + (rang < 2 ? 1 : 0) + (e < 0 ? 0 : -1) < 0 ? 0 : k + (rang < 2 ? 1 : 0) + (e < 0 ? 0 : -1))]; c.fillRect(i, y0 + e, 1, 1); } c.fillStyle = k ? r[3] : r[2]; c.fillRect(i, y0, 1, 1); } });
      for (let y = 0; y < 34; y++) for (let x = 0; x < 22; x++) { const q = (y + (Math.floor(x / 5) % 2) * 4) % 8, m = x % 5; c.fillStyle = q === 0 || m === 0 ? '#2c1e18' : q < 3 ? '#8c6a48' : q < 6 ? '#6a4c34' : '#4c3626'; c.fillRect(58 + x, y, 1, 1); }
      for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { c.fillStyle = r[(x + y * 2) % 5 === 0 ? 3 : x < 6 ? 2 : 1]; c.fillRect(82 + x, y, 1, 1); }
    };
  }
  /** Une fougere haute comme un arbre, avec ses crosses encore roulees. */
  function fougere(g = 0) {
    const n = g % 3;
    return dresser('fougere' + n, () => {
      const f = figure(PALME.l, PALME.h), d = X.des(n * 11 + 3), p = (n - 1) * 0.12; tige(f, [[0, -0.05, 0], [p * 0.3, 0.4, 0], [p, 0.95, 0], [p, 1.34, 0]], [0.27, 0.18, 0.16, 0.18], TRONC, 9);
      const haut = vec(p, 1.34, 0); bouquet(f, haut, d, 1.16);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.8, dx = Math.cos(a) * 0.16, dz = Math.sin(a) * 0.12, h = 0.42 + i * 0.1, s = i % 2 ? -1 : 1, spire = Array.from({ length: 9 }, (_, k) => { const q = k * 0.78, l = 0.16 * (1 - k / 11); return [p + dx + s * (0.16 - Math.cos(q) * l), 1.34 + h + Math.sin(q) * l, dz + 0.02]; }); tige(f, [[p + dx * 0.4, 1.3, dz * 0.4], [p + dx, 1.34 + h * 0.6, dz], ...spire], [0.05, 0.045, ...spire.map((_, k) => 0.044 - k * 0.003)], CROSSE, 5); }
      return f.finir();
    }, 'fougere' + n, PALME, () => peindreFougere(FOUGERES[n]));
  }

  // --- Whole Cake ------------------------------------------------------------------------------------------
  const SUCRES = [['#c85c90', '#e884ac', '#f8acc8', '#ffd0e0', '#fff4f8'], ['#5c9cc0', '#84bcd8', '#acd8ec', '#d4f0fa', '#ffffff'], ['#8c68b4', '#ac8ccc', '#ccb0e4', '#e8d4f6', '#fcf6ff']];
  /** Le nuage d'une barbe a papa, a poser sur son baton. */
  const nuee = (g = 0) => feuillu('nuee' + g % 3, SUCRES[g % 3], g % 3 * 7 + 2, (f, d) => couvrir(f, secouer(d, [[0.5, 0, 1.78, -0.34, 0.86], [0.52, -0.56, 1.84, 0, 0.84], [0.52, 0.56, 1.9, -0.02, 0.84], [0.46, 0.04, 1.72, 0.36, 0.8], [0.54, -0.22, 2.34, -0.06, 0.88], [0.5, 0.3, 2.4, -0.08, 0.88], [0.4, 0, 2.86, -0.06, 0.95], [0.2, 0.1, 3.24, -0.04, 1.2]], 0.1), 14, d), { pinceau: 'meche' });

  const HOMIES = [['#4c2868', '#744088', '#a060ac', '#cc90cc', '#f0c8ec'], ['#1c4c54', '#2c7470', '#4ca08c', '#88ccac', '#ccf0d0'], ['#701c4c', '#a03468', '#cc5c88', '#ec94b0', '#fcd0dc'], ['#5c3814', '#8c5c1c', '#c08c2c', '#e8bc54', '#fce8a0']];
  /** La coiffure d'un arbre qui parle. */
  const homie = (g = 0) => cimeGeante('homie' + g % 4, HOMIES[g % 4], [[0.86, 0, 3.05, -0.3, 0.8], [0.72, -0.86, 2.74, 0.05, 0.78], [0.72, 0.88, 2.82, 0, 0.78], [0.7, 0, 2.78, 0.42, 0.72], [0.74, -0.38, 3.56, -0.1, 0.8], [0.7, 0.44, 3.62, -0.12, 0.8], [0.52, 0.04, 4.12, -0.1, 0.9]]);

  // --- Dressrosa -------------------------------------------------------------------------------------------
  const AGRUMES = [['#1c4428', '#2c6834', '#4a8c40', '#7cb452', '#b8d87c'], ['#24502c', '#387034', '#5c9842', '#94c05a', '#cce088']], ORANGES = ['#b4481c', '#ec7c24', '#fcb44c'];
  /** Un oranger charge de fruits. */
  function oranger(g = 0) {
    return feuillu('oranger' + g % 4, AGRUMES[g % 2], g % 4 * 9 + 5, (f, d) => {
      tige(f, [[0, -0.05, 0], [0.04, 0.26, 0], [0.01, 0.7, 0], [0.06, 1.3, 0]], [0.22, 0.13, 0.11, 0.06], BOIS, 8);
      const boules = secouer(d, [[0.5, 0, 1.72, -0.3], [0.46, -0.52, 1.54, 0.02], [0.46, 0.52, 1.6, -0.02], [0.42, 0.04, 1.42, 0.3], [0.44, -0.22, 2.06, -0.04], [0.42, 0.28, 2.1, -0.06]], 0.12); couvrir(f, boules, 13, d);
      for (let i = 0; i < 14; i++) { const [r, x, y, z] = boules[i % 6], a = (d() - 0.5) * 2.4, h = (d() - 0.62) * 1.1; bille(f, vec(x + Math.sin(a) * Math.cos(h) * r, y + Math.sin(h) * r, z + Math.cos(a) * Math.cos(h) * r * 1.04), 0.088, GRAPPE); }
    }, { fruit: ORANGES });
  }

  // --- Elbaf --------------------------------------------------------------------------------------------------
  const GRANDS_SAPINS = [[['#142c30', '#1c3c3c', '#2c5850', '#a8c0d4'], ['#1c3c3c', '#2c5850', '#447860', '#d0e2ee'], ['#24504a', '#38705c', '#5c9470', '#f8fcff']], [['#162838', '#20384c', '#305468', '#a4bcd8'], ['#20384c', '#305468', '#487884', '#cce0f0'], ['#284860', '#3c687c', '#64989c', '#f8fcff']]];
  /** Un sapin de geant, charge de neige. */
  const sapin = (g = 0) => V.sapin(20 + g % 4, { etages: 8 + g % 2, ample: 0.84, tons: GRANDS_SAPINS[g % 2] });

  const FLEUR = { l: 96, h: 64 }, TIGE = { x: 1, y: 34, l: 12, h: 28 }, CHAIR = { x: 17, y: 34, l: 14, h: 14 };
  /** Un petale (30x32), une feuille (32x24), une tige et un coeur. r : quatre tons du petale ; o : trois tons du coeur. */
  function peindreFleur(r, o) {
    return (c) => {
      const d = X.des(19);
      for (let y = 0; y < 32; y++) for (let x = 0; x < 30; x++) { const v = y / 31, l = 14.5 * Math.sin(Math.min(1, (1 - v) * 0.86 + 0.16) * 2.75) ** 0.62, e = Math.abs(x - 14.5); if (e > l) continue; const n = v * 2.6 + (e / Math.max(1, l)) * 0.9 - (Math.round(e) % 4 === 0 && v > 0.3 ? 0.7 : 0) + (d() - 0.5) * 0.5; c.fillStyle = r[Math.max(0, Math.min(3, 3 - Math.round(n)))]; c.fillRect(x, y, 1, 1); }
      const V4 = ['#28502c', '#3f7a38', '#68a44c', '#acd878']; for (let x = 0; x < 34; x++) { const l = 10.5 * Math.sin(Math.min(1, x / 34 * 0.96 + 0.05) * 3) ** 0.7; for (let e = -Math.floor(l); e <= l; e++) { c.fillStyle = e === 0 ? V4[3] : V4[(Math.round(x - Math.abs(e) * 0.8) % 5 === 0 ? 0 : 1) + (e < 0 ? 1 : 0)]; c.fillRect(34 + x, 12 + e, 1, 1); } }
      for (let y = 0; y < 30; y++) for (let x = 0; x < 14; x++) { c.fillStyle = V4[x < 3 ? 2 : x % 5 === 0 ? 0 : (y + x) % 9 === 0 ? 3 : 1]; c.fillRect(x, 33 + y, 1, 1); }
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = o[(x + y) % 3 === 0 ? 0 : (x * 7 + y * 3) % 4 === 0 ? 2 : 1]; c.fillRect(16 + x, 33 + y, 1, 1); }
    };
  }
  const FLEURS = [[['#b87c1c', '#e4ac2c', '#f8d458', '#fff4ac'], ['#4c2c1c', '#744424', '#a06834']], [['#a83c70', '#d8689c', '#f49cc0', '#ffd8e8'], ['#b88424', '#f0c84c', '#fff4a4']], [['#4c54a8', '#747cd0', '#a4b0f0', '#e0e8ff'], ['#d8a83c', '#f8dc74', '#fffce0']]];
  /** Une fleur haute comme deux hommes, au bout de sa tige, tournee vers nous. */
  function fleur(g = 0) {
    const n = g % 3;
    return dresser('fleurgeante' + n, () => {
      const f = figure(FLEUR.l, FLEUR.h), d = X.des(n * 5 + 8), p = (n - 1) * 0.14, c = vec(p * 1.6, 1.98, 0.14), face = vec(0, 0.42, 0.9).normalize(), droite = vec(1, 0, 0), haut = face.clone().cross(droite).normalize();
      tige(f, [[0, -0.05, 0], [p * 0.4, 0.6, -0.04], [p, 1.3, -0.04], [p * 1.5, 1.8, 0.02], [p * 1.6, 1.96, 0.08]], [0.12, 0.09, 0.075, 0.07, 0.06], TIGE, 7);
      const petale = (a, long, large, creux) => { const s = droite.clone().multiplyScalar(Math.cos(a)).addScaledVector(haut, Math.sin(a)), t = droite.clone().multiplyScalar(-Math.sin(a)).addScaledVector(haut, Math.cos(a)), pt = (i, j, u, v) => f.point(c.clone().addScaledVector(s, 0.08 + j * long).addScaledVector(t, i * large).addScaledVector(face, creux * j - Math.abs(i) * 0.05 * j), face.clone().addScaledVector(s, 0.4).normalize(), u, v); for (const [a0, a1] of [[-1, 0], [0, 1]]) { const bord = (a, j, v) => pt(a, j, 15 + a * 14.5, v); f.carre(bord(a1, 0, 31.5), bord(a0, 0, 31.5), bord(a0, 0.6, 13), bord(a1, 0.6, 13)); f.carre(bord(a1, 0.6, 13), bord(a0, 0.6, 13), bord(a0, 1, 0.5), bord(a1, 1, 0.5)); } };
      for (let i = 0; i < 8; i++) petale(i / 8 * 6.283 + 0.39, 0.66, 0.25, -0.06); for (let i = 0; i < 8; i++) petale(i / 8 * 6.283, 0.56, 0.22, 0.1);
      const coeur = new T.IcosahedronGeometry(0.21, 1), q = coeur.attributes.position; for (let i = 0; i < q.count; i += 3) f.tri(...[0, 1, 2].map((k) => { const v = vec().fromBufferAttribute(q, i + k); return f.point(c.clone().addScaledVector(face, 0.06).add(v.clone().addScaledVector(face, -v.dot(face) * 0.45)), v.clone().normalize().add(vec(0, 0.3, 0.3)).normalize(), CHAIR.x + 7 + v.x * 32, CHAIR.y + 7 - v.y * 32); })); coeur.dispose();
      [[1, 0.42, 0.5], [-1, 0.72, 0.4], [1, 1.06, 0.2]].forEach(([s, y, z], k) => { const l = 0.95 - k * 0.16, base = vec(p * 0.5, y, 0), dir = vec(s, 0.16, z).normalize(), cote = vec(-dir.z, 0, dir.x).normalize(), rang = [0, 0.35, 0.7, 1].map((t) => [-1, 0, 1].map((e) => f.point(base.clone().addScaledVector(dir, l * t).add(vec(0, 0.34 * Math.sin(t * 2.5) - t * t * 0.3, 0)).addScaledVector(cote, e * 0.24).add(vec(0, -Math.abs(e) * 0.06, 0)), vec(0, 0.9, 0.4), 34.5 + t * 33, 12.5 + e * 11))); for (let i = 0; i < 3; i++) for (let e = 0; e < 2; e++) f.carre(rang[i][e], rang[i][e + 1], rang[i + 1][e + 1], rang[i + 1][e]); });
      return f.finir();
    }, 'fleurgeante' + n, FLEUR, () => peindreFleur(...FLEURS[n]));
  }

  return { cerisier, pin, mangrove, cimeGeante, MANGROVES, fougere, nuee, homie, HOMIES, sapin, fleur, oranger, semer };
})(THREE, TEXTURES, VEGETAL3D);
