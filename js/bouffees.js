// La fumee et le feu des scenes, en pixels de la taille de ceux des personnages. Chaque bouffee est une petite image tiree une fois, eclairee d'en haut a gauche, qui se troue en s'usant.
var BOUFFEES = (function () {
  'use strict';

  const TONS = { // du plus sombre au plus clair
    poussiere: ['#a08c78', '#c9b496', '#e8d8b6', '#fdf4dc'], fumee: ['#2c2833', '#4a4452', '#6e6874', '#98929a'], feu: ['#a8321c', '#e8662a', '#ffab3c', '#ffe88a'], neige: ['#a9bdd4', '#c9d8e8', '#e6eff7', '#ffffff'], petales: ['#b8587e', '#e088a8', '#f6b4cc', '#ffe2ec'], poison: ['#4a1868', '#7c3098', '#b05cc4', '#dc9ce4'],
  };
  const PAS = 3, USURES = 7, SORTES = 3, RAYON_MAX = 60, TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const hasard = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, images = new Map();
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  /** Les boules dont l'union fait une bouffee, et l'eclairage de chaque point. Renvoie le ton (0 a 3) d'un point, ou -1 hors de la bouffee. */
  function tonDe(boules, x, y, r, usure) {
    const trame = TRAME[(y & 3) * 4 + (x & 3)]; let bord = -1, lumiere = 0;
    for (const b of boules) { const dx = (x - b.x) / b.r, dy = (y - b.y) / b.r, d = 1 - Math.hypot(dx, dy); if (d > bord) { bord = d; lumiere = -0.28 * dx - 0.5 * dy + 0.2 * d; } }
    if (bord <= 0) return -1; if (Math.min(1, bord * 1.5) * 0.55 + hasard((x >> 1) * 13 + (y >> 1) * 57 + r) * 0.45 < usure) return -1; // elle s'effiloche par le bord, puis se troue
    const haut = (r + 1 - y) / r * 0.62 + (r + 1 - x) / r * 0.2; // la bouffee entiere prend le jour par le dessus : ses boules ne font plus des cailloux
    return Math.max(0, Math.min(3, Math.floor(1.75 + (lumiere + haut) * 1.55 + trame - 0.5)));
  }
  function image(ton, r, usure, sorte) {
    const cle = `${ton}|${r}|${usure}|${sorte}`; if (images.has(cle)) return images.get(cle);
    const n = r * 2 + 2, m = document.createElement('canvas'), c = m.getContext('2d'); m.width = m.height = n; const d = c.createImageData(n, n), tons = TONS[ton].map(rvb);
    const boules = [{ x: r + 1, y: r + 1, r: r * 0.62 }, ...Array.from({ length: 6 }, (_, k) => { const a = k / 6 * 6.28 + hasard(sorte * 7 + k) * 0.9, t = r * (0.34 + 0.16 * hasard(sorte * 11 + k)); return { x: r + 1 + Math.cos(a) * (r - t), y: r + 1 + Math.sin(a) * (r - t) * 0.9, r: t }; })];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = tonDe(boules, x, y, r, usure / USURES); if (t >= 0) d.data.set([...tons[t], 255], (y * n + x) * 4); }
    c.putImageData(d, 0, 0); images.set(cle, m); return m;
  }
  /** Une bouffee de rayon `rayon` (pixels d'ecran) autour de (x, y). usure : de 0, pleine, a 1, partie. pixel : la taille d'un de ses points. */
  function poser(c, ton, { x, y, rayon, usure, pixel, sorte }) {
    if (usure >= 1 || rayon < pixel * 2) return; const r = Math.min(RAYON_MAX, Math.max(PAS, Math.round(rayon / pixel / PAS) * PAS)), im = image(ton, r, Math.floor(Math.max(0, usure) * USURES), sorte % SORTES), l = im.width * pixel, lisse = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false; c.drawImage(im, Math.round((x - l / 2) / pixel) * pixel, Math.round((y - l / 2) / pixel) * pixel, l, l); c.imageSmoothingEnabled = lisse;
  }
  const doux = (p) => 1 - (1 - p) ** 2, borne = (v) => Math.max(0, Math.min(1, v));

  /** Un nuage qui monte et se dissipe. p : de 0 a 1. n : graine. z : echelle. pixel : la taille d'un point a l'ecran. */
  function fumee(c, q, p, n, z, pixel, ton = 'poussiere') {
    for (let k = 0; k < 11; k++) {
      const age = borne((p - k * 0.022) / 0.76); if (age <= 0) continue; const cote = (hasard(n + k) - 0.5) * 2;
      poser(c, ton, { x: q.x + cote * (46 + 74 * doux(age)) * z, y: q.y - (6 + 96 * hasard(n + k + 5)) * doux(age) * z - (1 - Math.abs(cote)) * 34 * z * age, rayon: (20 + 26 * doux(age) + 14 * hasard(n + k + 9)) * z * Math.min(1, 0.35 + age * 4), usure: borne((age - 0.3) / 0.7), pixel, sorte: n + k });
    }
  }
  /** Une boule de feu, puis sa fumee noire. */
  function explosion(c, q, p, n, z, pixel) {
    const jeter = (ton, nombre, debut, fin, loin, gros) => { const age = borne((p - debut) / (fin - debut)); if (p < debut || age >= 1) return; for (let k = 0; k < nombre; k++) { const a = hasard(n + k) * 6.28, r = loin * (0.25 + 0.75 * hasard(n + k + 20)) * doux(age) * z; poser(c, ton, { x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r * 0.75 - age * 58 * z * (ton === 'fumee'), rayon: gros * (0.65 + 0.6 * hasard(n + k + 40)) * z * Math.min(1, 0.5 + age * 3), usure: borne((age - 0.35) / 0.65), pixel, sorte: n + k }); } };
    jeter('fumee', 12, 0.1, 1, 135, 40); jeter('feu', 12, 0, 0.55, 105, 40);
  }
  /** Un grand feu qui ne s'eteint pas : il prend en une seconde, puis brule. ms : depuis quand. large : sa largeur, en points d'ecran avant l'echelle. */
  function brasier(c, q, ms, n, z, pixel, large = 150) {
    const force = borne(ms / 1100);
    const monter = (ton, nombre, duree, haut, gros, assise) => { for (let k = 0; k < nombre; k++) { const age = (ms / duree + hasard(n + k)) % 1, cote = (hasard(n + k + 60) - 0.5) * large * (1 - 0.45 * age); poser(c, ton, { x: q.x + (cote + Math.sin(ms / 260 + k) * 7 * age) * z, y: q.y - (assise + haut * age * (1 - Math.abs(cote) / large * 0.9)) * z, rayon: gros * (0.7 + 0.5 * hasard(n + k + 90)) * (1 - 0.6 * age) * z * force, usure: borne(age ** 1.6), pixel, sorte: n + k }); } };
    monter('fumee', 12, 3400, 250, 30, 60); monter('feu', 40, 1300, 150, 28, 0);
  }
  return { fumee, explosion, brasier };
})();
if (typeof module !== 'undefined') module.exports = BOUFFEES;
