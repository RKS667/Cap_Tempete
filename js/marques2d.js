// Marques au sol et jets des epreuves, rendu classique. Les teintes servent aussi au rendu HD (js/hd/marques3d.js).
var MARQUES2D = (function () {
  'use strict';

  // forme : 'anneau', 'pave', 'bouche', 'trait', 'nappe' (de l'eau : m.l et m.p, sa taille en cases) ou 'frange' (son bord d'ecume) ; teinte : r,g,b ; part : opacite
  const TONS = {
    or: { forme: 'anneau', teinte: '255,215,106', part: 0.95 }, cible: { forme: 'anneau', teinte: '255,240,190', part: 0.6 }, rayon: { forme: 'trait', teinte: '255,247,196', part: 0.9 }, regard: { forme: 'pave', teinte: '255,86,70', part: 0.34 },
    mer: { forme: 'nappe', teinte: '34,84,118', part: 0.8, haut: 0.09 }, ecume: { forme: 'frange', teinte: '226,244,250', part: 0.92, haut: 0.11 },
    // casse-tete : dalles peintes, fleches, haltes. fixe : elles ne battent pas
    passe: { forme: 'pave', teinte: '255,176,120', part: 0.16, fixe: true }, dalle: { forme: 'dalle', teinte: '214,238,250', part: 0.62, fixe: true }, fait: { forme: 'dalle', teinte: '255,206,92', part: 0.72, fixe: true }, pre: { forme: 'pave', teinte: '255,246,190', part: 0.13, fixe: true }, halte: { forme: 'halte', teinte: '255,226,150', part: 0.85, fixe: true },
    ...Object.fromEntries(Object.entries({ v: '72,190,92', j: '255,214,64', r: '232,66,58', b: '66,132,236' }).map(([k, teinte]) => ['tache_' + k, { forme: 'tache_' + k, teinte, part: 0.86, fixe: true }])), ...Object.fromEntries(['e', 'o', 'n', 's'].map((k) => ['fleche_' + k, { forme: 'fleche_' + k, teinte: '255,196,84', part: 0.88, fixe: true }])),
    calme: { forme: 'bouche', teinte: '18,14,30', part: 0.34 }, gronde: { forme: 'bouche', teinte: '255,140,60', part: 0.62 }, vif: { forme: 'pave', teinte: '255,120,60', part: 0.5 },
  };
  const FLOCON = 9; // largeur d'un paquet d'ecume, en pixels
  /** De combien l'ecume avance ici, en pixels : des bosses qui bougent lentement, jamais une ligne droite. */
  const bosse = (k, t) => 5 + Math.round(4 * Math.sin(k * 0.9 + t / 420) + 3 * Math.sin(k * 2.3 - t / 610));
  /** Les demi-cases qu'un rayon traverse, du milieu de la case vers ses bords. Au bout, il continue tout droit jusqu'a ce qui l'arrete. */
  const branches = ({ liens = [] }) => (liens.length === 1 ? [liens[0], liens[0].map((v) => -v)] : liens);
  // coeur, bord ; haut : en unites
  const JETS = { vapeur: { coeur: '255,255,255', bord: '196,216,226', haut: 2.3 }, eau: { coeur: '240,252,255', bord: '86,170,206', haut: 2 }, foudre: { coeur: '255,255,238', bord: '255,214,92', haut: 4.2, brise: true }, gaz: { coeur: '252,240,255', bord: '176,116,206', haut: 2.3 }, lave: { coeur: '255,232,150', bord: '226,74,28', haut: 2.1 }, braise: { coeur: '255,214,120', bord: '232,96,36', haut: 1.7 }, lumiere: { coeur: '255,253,232', bord: '255,226,140', haut: 3.6 } };
  /** Hauteur d'un jet, de 0 a 1, selon la part de sa duree deja passee. */
  const elan = (part) => Math.sin(Math.min(1, Math.max(0, part)) * Math.PI) ** 0.55;

  /** Les figures d'un casse-tete, dans un carre de cote n : une tache de peinture et son signe (pour qui distingue mal les couleurs), une dalle, une fleche, une halte. Memes dessins pour les deux rendus. c : deja a la bonne couleur. */
  const TOURS = { e: 0, s: 1, o: 2, n: 3 }, SIGNES = { v: (c, n) => { c.moveTo(n * 0.5, n * 0.36); c.lineTo(n * 0.64, n * 0.62); c.lineTo(n * 0.36, n * 0.62); }, j: (c, n) => c.arc(n / 2, n / 2, n * 0.13, 0, 7), r: (c, n) => c.rect(n * 0.38, n * 0.38, n * 0.24, n * 0.24), b: (c, n) => { c.moveTo(n * 0.5, n * 0.34); c.lineTo(n * 0.66, n * 0.5); c.lineTo(n * 0.5, n * 0.66); c.lineTo(n * 0.34, n * 0.5); } };
  const estFigure = (forme) => /^(tache_|fleche_|dalle|halte)/.test(forme);
  function figurer(c, forme, n) {
    const [genre, k] = forme.split('_'); c.beginPath();
    if (genre === 'tache') { for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = n * (0.41 + 0.045 * Math.sin(a * 5 + k.charCodeAt(0)) + 0.025 * Math.sin(a * 3)); c.lineTo(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r); } c.closePath(); SIGNES[k](c, n); c.closePath(); c.fill('evenodd'); return; }
    if (genre === 'dalle') { c.rect(n * 0.05, n * 0.05, n * 0.9, n * 0.9); c.rect(n * 0.11, n * 0.11, n * 0.78, n * 0.78); c.fill('evenodd'); c.save(); c.globalAlpha *= 0.42; c.fillRect(n * 0.11, n * 0.11, n * 0.78, n * 0.78); c.restore(); return; }
    if (genre === 'halte') { c.arc(n / 2, n / 2, n * 0.4, 0, 7); c.moveTo(n * 0.8, n / 2); c.arc(n / 2, n / 2, n * 0.3, 0, 7); c.fill('evenodd'); c.beginPath(); c.arc(n / 2, n / 2, n * 0.12, 0, 7); c.fill(); return; }
    c.save(); c.translate(n / 2, n / 2); c.rotate(TOURS[k] * Math.PI / 2); [[0.4, 0], [0.02, -0.34], [0.02, -0.13], [-0.36, -0.13], [-0.36, 0.13], [0.02, 0.13], [0.02, 0.34]].forEach(([x, y]) => c.lineTo(x * n, y * n)); c.closePath(); c.fill(); c.restore();
  }
  /** pose : { x(x), y(x, y), CL, CH, UN } place un point du plan a l'ecran. */
  function marquer(c, pose, m, t) {
    const q = TONS[m.ton], x = pose.x(m.x), y = pose.y(m.x, m.y), bat = q.fixe ? 1 : 0.82 + Math.sin(t / 170 + m.x + m.y) * 0.18, { CL, CH } = pose; if (estFigure(q.forme)) { c.save(); c.translate(x - CL / 2, y - CH / 2); c.scale(CL / 48, CH / 48); c.fillStyle = `rgb(${q.teinte})`; c.globalAlpha = q.part; figurer(c, q.forme, 48); c.restore(); return; }
    if (q.forme === 'pave') { c.fillStyle = `rgba(${q.teinte},${q.part * bat})`; c.fillRect(x - CL / 2, y - CH / 2, CL + 0.6, CH + 0.6); return; }
    if (q.forme === 'nappe') { const l = CL * m.l + 0.6, p = CH * m.p + 0.6, x0 = x - l / 2, y0 = y - p / 2; c.fillStyle = `rgba(${q.teinte},${q.part})`; c.fillRect(x0, y0, l, p); if (m.ton === 'mer') { c.fillStyle = 'rgba(150,206,226,.35)'; for (let k = 0; k < m.l; k++) c.fillRect(x0 + ((k * 61 + t / 40) % l), y0 + (k * 37 % 10) / 10 * p, 22, 2); } return; }
    if (q.forme === 'frange') { const l = CL * m.l, x0 = x - l / 2, rang = Math.round(m.x * CL / FLOCON); for (let k = 0; k * FLOCON < l; k++) { const h = bosse(rang + k, t); c.fillStyle = 'rgba(34,84,118,.55)'; c.fillRect(x0 + k * FLOCON, y - h - 3, Math.min(FLOCON, l - k * FLOCON) + 0.5, 3); c.fillStyle = `rgba(${q.teinte},${q.part})`; c.fillRect(x0 + k * FLOCON, y - h, Math.min(FLOCON, l - k * FLOCON) + 0.5, h + 8 + bosse(rang + k + 9, t)); } return; }
    if (q.forme === 'trait') {
      const eclat = q.part * (0.9 + Math.sin(t / 200) * 0.1); branches(m).forEach(([dx, dy]) => { [[dx ? CH * 0.42 : CL * 0.34, 0.42], [4, 1]].forEach(([demi, part]) => {
        const g = dx ? c.createLinearGradient(0, y - demi, 0, y + demi) : c.createLinearGradient(x - demi, 0, x + demi, 0); [[0, 0], [0.3, 0.35], [0.5, 1], [0.7, 0.35], [1, 0]].forEach(([k, v]) => g.addColorStop(k, `rgba(${q.teinte},${v * part * eclat})`)); c.fillStyle = g;
        if (dx) c.fillRect(dx > 0 ? x : x - CL / 2, y - demi, CL / 2 + 0.5, demi * 2); else c.fillRect(x - demi, dy > 0 ? y : y - CH / 2, demi * 2, CH / 2 + 0.5);
      }); }); return;
    }
    if (q.forme === 'bouche') { c.fillStyle = `rgba(${q.teinte},${q.part * (m.ton === 'gronde' ? bat : 1)})`; c.beginPath(); c.ellipse(x, y, CL * 0.36, CH * 0.34, 0, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(12,10,20,.4)'; c.stroke(); return; }
    c.strokeStyle = `rgba(${q.teinte},${q.part * bat})`; c.lineWidth = 4; [0.42, 0.26].forEach((r) => { c.beginPath(); c.ellipse(x, y, CL * r * (m.l || 1), CH * r * (m.p || 1), 0, 0, 7); c.stroke(); });
  }
  function jaillir(c, pose, j, t) {
    const q = JETS[j.genre] || JETS.vapeur, x = pose.x(j.x), y = pose.y(j.x, j.y), h = q.haut * pose.UN * elan(j.part); if (h < 4) return;
    if (q.brise) { [[9, q.bord], [4, q.coeur]].forEach(([l, teinte]) => { c.strokeStyle = `rgba(${teinte},.95)`; c.lineWidth = l; c.beginPath(); c.moveTo(x, y); for (let k = 1; k <= 7; k++) c.lineTo(x + (k === 7 ? 0 : Math.sin(k * 12.9 + Math.floor(t / 60) * 3.7) * 22), y - q.haut * pose.UN * k / 7); c.stroke(); }); return; }
    const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(${q.bord},0)`); g.addColorStop(0.35, `rgba(${q.bord},.7)`); g.addColorStop(1, `rgba(${q.coeur},.95)`); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 13, y + 5); c.quadraticCurveTo(x - 12 + Math.sin(t / 70) * 5, y - h * 0.5, x - 30, y - h); c.lineTo(x + 30, y - h); c.quadraticCurveTo(x + 12 + Math.cos(t / 80) * 5, y - h * 0.5, x + 13, y + 5); c.fill();
    for (let k = 0; k < 5; k++) { const p = (t / 420 + k / 5) % 1, r = 5 + p * 12; c.fillStyle = `rgba(${k % 2 ? q.coeur : q.bord},${(1 - p) * 0.75})`; c.beginPath(); c.arc(x + Math.sin(k * 2.4 + t / 260) * (8 + p * 18), y - h * p, r, 0, 7); c.fill(); }
  }
  return { TONS, JETS, branches, elan, estFigure, figurer, marquer, jaillir };
})();
if (typeof module !== 'undefined') module.exports = MARQUES2D;
