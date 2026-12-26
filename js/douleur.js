// La douleur, telle que Kuma la fait sortir des corps : une bulle rouge en forme de patte, en pixels de la taille de ceux des personnages. Et ce qu'elle fait a qui la touche.
var DOULEUR = (function () {
  'use strict';

  const TONS = ['#3a0612', '#6a0c1c', '#9c1626', '#cc2a30', '#ec5244', '#ff9a78', '#ffe0c4'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), RAYON_MAX = 74, COUSSINETS = [[0, 0.26, 0.44, 0.36], [-0.52, -0.2, 0.17, 0.22], [-0.19, -0.5, 0.17, 0.23], [0.19, -0.5, 0.17, 0.23], [0.52, -0.2, 0.17, 0.22]]; // la patte : un gros coussinet et quatre petits
  const hasard = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, borne = (v) => Math.max(0, Math.min(1, v)), doux = (p) => { const q = borne(p); return q * q * (3 - 2 * q); };
  let toile = null, eclairs = null;

  /** Le ton d'un point de la bulle : de 0, le plus sombre, a 6, ou -1 dehors. (x, y) : de -1 a 1. */
  function tonDe(x, y, ms, trame, patte) {
    const a = Math.atan2(y, x), bord = 1 - 0.045 * Math.sin(a * 3 + ms / 260) - 0.03 * Math.sin(a * 5 - ms / 190), d = Math.hypot(x, y) / bord; if (d > 1) return -1;
    if (patte) for (const [px, py, l, h] of COUSSINETS) { const e = Math.hypot((x - px) / l, (y - py) / h); if (e < 1) return e > 0.8 ? 1 : Math.min(6, Math.floor(4.1 + (0.4 - e * 0.5 - (y - py)) * 1.6 + trame)); }
    const veine = Math.abs(Math.sin(x * 5 + Math.sin(y * 4 + ms / 420) * 1.7 + ms / 700)) < 0.13 ? -1.1 : 0, reflet = Math.hypot(x + 0.5, y + 0.54) < 0.15 ? 3.4 : 0, tranche = d > 0.92 ? 1.6 : d > 0.8 ? 0.6 : 0;
    return Math.max(0, Math.min(6, Math.floor(1.7 + tranche + veine + reflet - 0.7 * y - 0.35 * x + trame)));
  }
  /** Une bulle de rayon `rayon` (pixels d'ecran) autour de (x, y). pixel : la taille d'un de ses points. force : son opacite. */
  function bulle(c, { x, y, rayon, pixel, ms, force = 1 }) {
    if (rayon < pixel * 1.5 || typeof document === 'undefined') return; const pas = Math.max(pixel, rayon / RAYON_MAX), r = Math.max(2, Math.round(rayon / pas)), n = r * 2 + 6; toile = toile || document.createElement('canvas'); toile.width = toile.height = n;
    const k = toile.getContext('2d'), d = k.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = tonDe((i + 0.5 - n / 2) / r, (j + 0.5 - n / 2) / r, ms, TRAME[(j & 3) * 4 + (i & 3)] - 0.5, r > 11); if (t >= 0) d.data.set([...TONS[t], t < 3 ? 205 : 238], (j * n + i) * 4); }
    k.putImageData(d, 0, 0); const lisse = c.imageSmoothingEnabled, l = n * pas; c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = 0.5 * force; const g = c.createRadialGradient(x, y, rayon * 0.6, x, y, rayon * 2.1); g.addColorStop(0, 'rgba(255,60,50,.62)'); g.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = g; c.fillRect(x - rayon * 2.2, y - rayon * 2.2, rayon * 4.4, rayon * 4.4);
    c.globalAlpha = force; c.drawImage(toile, Math.round((x - l / 2) / pas) * pas, Math.round((y - l / 2) / pas) * pas, l, l); c.restore(); c.imageSmoothingEnabled = lisse;
  }
  /** Des perles qui quittent (x, y) et rejoignent (x2, y2), sans arret. */
  function filet(c, { x, y, x2, y2, ms, pixel, n = 9, graine = 0, rayon = 9, force = 1 }) {
    for (let k = 0; k < n; k++) { const p = (ms / 1700 + k / n + hasard(graine + k) * 0.05) % 1, q = doux(p), cote = Math.sin(p * Math.PI) * (hasard(graine + k * 3) - 0.5) * 90; bulle(c, { x: x + (x2 - x) * q + cote, y: y + (y2 - y) * q - Math.sin(p * Math.PI) * 46, rayon: rayon * (0.55 + 0.75 * hasard(graine + k * 5)) * Math.sin(Math.min(1, p * 5) * Math.PI / 2), pixel, ms: ms + k * 300, force }); }
  }
  /** Ce qu'il ressent : le bord de l'image bat en rouge, des eclairs rouges et noirs lui sortent du corps. p : de 0 a 1. */
  function supplice(c0, { x: x0, y: y0, p, ms, z: z0, l: l0, h: h0 }) {
    const pas = 3.4, l = Math.round(l0 / pas), h = Math.round(h0 / pas), x = x0 / pas, y = y0 / pas, z = z0 / pas; eclairs = eclairs || document.createElement('canvas'); if (eclairs.width !== l) { eclairs.width = l; eclairs.height = h; } const c = eclairs.getContext('2d'); c.clearRect(0, 0, l, h); // dessine en petit, puis agrandi : les traits ont des pixels, comme les gens
    const coeur = 0.5 + 0.5 * Math.abs(Math.sin(ms / 170)), monte = Math.min(1, p * 7) * (1 - borne((p - 0.88) / 0.12)), g = c.createRadialGradient(x, y - 90 * z, 70 * z, x, y - 90 * z, l * 0.62); c.save(); g.addColorStop(0, 'rgba(150,8,20,0)'); g.addColorStop(0.55, `rgba(150,8,20,${0.34 * coeur * monte})`); g.addColorStop(1, `rgba(60,0,10,${0.9 * monte})`); c.fillStyle = g; c.fillRect(0, 0, l, h); c.lineJoin = 'miter';
    for (let k = 0; k < 11; k++) { const s = Math.floor(ms / 75) + k * 31, a = hasard(s) * Math.PI * 2, bout = (110 + 210 * hasard(s + 1)) * z * monte, trait = () => { c.beginPath(); c.moveTo(x, y - 90 * z); for (let i = 1; i <= 5; i++) { const t = i / 5, e = (hasard(s + i * 7) - 0.5) * 52 * z * (1 - t * 0.4); c.lineTo(x + Math.cos(a) * bout * t - Math.sin(a) * e, y - 90 * z + Math.sin(a) * bout * t * 0.8 + Math.cos(a) * e); } c.stroke(); }; c.strokeStyle = '#1a0208'; c.lineWidth = 9 * z; trait(); c.strokeStyle = k % 3 ? '#ff3a38' : '#ffd8c0'; c.lineWidth = 3.4 * z; trait(); }
    c.restore(); const lisse = c0.imageSmoothingEnabled; c0.imageSmoothingEnabled = false; c0.drawImage(eclairs, 0, 0, l * pas, h * pas); c0.imageSmoothingEnabled = lisse;
  }
  /** Une flaque rouge sous quelqu'un. */
  function flaque(c, { x, y, p, z, pixel }) {
    const r = 178 * z * doux(p * 1.6), pas = pixel * 1.2; c.save(); for (let j = -Math.ceil(r * 0.24 / pas); j <= r * 0.24 / pas; j++) { const v = j * pas / (r * 0.24 || 1), l = r * Math.sqrt(Math.max(0, 1 - v * v)) * (0.9 + 0.1 * Math.sin(j * 1.9)); c.fillStyle = v < -0.55 ? '#7e1420' : v < 0.35 ? '#a81c28' : '#6a0e1a'; c.fillRect(Math.round((x - l) / pas) * pas, y + j * pas, Math.round(l * 2 / pas) * pas, pas + 0.5); if (v > -0.5 && v < 0 && j % 2) { c.fillStyle = '#e0605a'; c.fillRect(x - l * 0.6, y + j * pas, l * 0.34, pas * 0.7); } } c.restore();
  }
  return { bulle, filet, supplice, flaque, doux };
})();
if (typeof module !== 'undefined') module.exports = DOULEUR;
