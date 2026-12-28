// Les lumieres de la taverne, en gros pixels trames : rayons qui tournent, lignes de vitesse, onde de choc, braises et gerbes.
// Tout se peint dans une petite image agrandie sans lissage, comme la mer des scenes animees. Rien n'est garde d'une image a l'autre : tout depend de l'heure.
var LUEURS = (function () {
  'use strict';

  const L = 1280, H = 720, PX = 4, l = L / PX, h = H / PX, TOUR = Math.PI * 2, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), NIVEAUX = 11, SECTEURS = 90;
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, borne = (v) => Math.max(0, Math.min(1, v)), rvb = (t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16));
  const eclaircir = (t, p) => `rgb(${rvb(t).map((v) => Math.round(v + (255 - v) * p)).join(',')})`;

  // --- autour d'un point : l'angle et la distance de chaque pixel, calcules une fois ---------------------------
  const tables = new Map(); let petite = null, image = null, px = null;
  function table(x, y) {
    const cle = `${Math.round(x / PX)},${Math.round(y / PX)}`; if (tables.has(cle)) return tables.get(cle);
    const cx = x / PX, cy = y / PX, angle = new Float32Array(l * h), loin = new Float32Array(l * h); for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) { angle[j * l + i] = Math.atan2(j - cy, i - cx) + Math.PI; loin[j * l + i] = Math.hypot(i - cx, j - cy); }
    const t = { angle, loin }; tables.set(cle, t); return t;
  }
  /**
   * Une couche de lumiere centree en x, y. rayons, vitesse : force de 0 a 1 ; portee : rayon ou tout s'eteint ; onde : avancement du choc, ou null.
   * @param {{ x: number, y: number, ton: string, clair?: string, ms: number, rayons?: number, vitesse?: number, portee?: number, onde?: number | null, calme?: boolean }} o
   */
  function peindre(c, { x, y, ton, clair = ton, ms, rayons = 0, vitesse = 0, portee = 760, onde = null, calme = false }) {
    if (!petite) { petite = document.createElement('canvas'); petite.width = l; petite.height = h; image = petite.getContext('2d').createImageData(l, h); px = new Uint32Array(image.data.buffer); }
    const { angle, loin } = table(x, y), t = calme ? 0 : ms / 1000, R = portee / PX, couleur = (q) => { const [r, v, b] = q.startsWith('#') ? rvb(q) : q.match(/\d+/g).map(Number); return (b << 16 | v << 8 | r) >>> 0; }, A = couleur(ton), B = couleur(clair), cercle = onde === null ? -99 : 6 + onde * R * 1.15, epais = onde === null ? 0 : 10 * (1 - onde) + 1.5, dansAnneau = onde === null ? 0 : 1 - onde;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < l; i++, k++) {
      const a = angle[k], d = loin[k], trame = BAYER[(j & 3) * 4 + (i & 3)]; let v = 0, vif = false;
      const plafond = rayons ? Math.max(0, 1 - d / R) * rayons : 0; if (plafond * NIVEAUX + trame >= 1) { const s = Math.sin(a * 9 + t * 0.5) + 0.6 * Math.sin(a * 14 - t * 0.33 + 1.7); v = (s > 0.1 ? 0.62 + 0.38 * Math.min(1, s) : 0.16) * plafond; vif = s > 0.9; } // plus loin, le meilleur rayon ne se verrait pas
      if (vitesse) { const s = Math.floor(a / TOUR * SECTEURS), q = hasard(s), p = (d / 150 + t * (1.8 + q) + q * 7) % 1; if (q > 0.42 && p < 0.42 && d > 34 + q * 26) { v = Math.max(v, vitesse * (0.4 + 0.6 * p / 0.42)); vif = true; } }
      if (Math.abs(d - cercle) < epais) { v = Math.max(v, dansAnneau); vif = true; }
      const n = Math.floor(v * NIVEAUX + trame) / NIVEAUX; px[k] = n <= 0 ? 0 : ((Math.min(255, Math.round(n * 255)) << 24) | (vif ? B : A)) >>> 0;
    }
    petite.getContext('2d').putImageData(image, 0, 0); c.save(); c.imageSmoothingEnabled = false; c.globalCompositeOperation = 'lighter'; c.drawImage(petite, 0, 0, L, H); c.restore();
  }

  const carre = (c, x, y, cote) => c.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, cote, cote);
  /** Des braises qui montent d'une bande large de `large`, sur une hauteur `haut`. */
  function braises(c, { x, y, large, haut, n, tons }, ms) {
    c.save(); for (let k = 0; k < n; k++) { const vie = (hasard(k) + ms / (2600 + 2200 * hasard(k + 40))) % 1, q = x + (hasard(k + 80) - 0.5) * large + Math.sin(ms / 700 + k * 2.1) * 14 * vie; c.globalAlpha = Math.min(1, vie * 6) * (1 - vie); c.fillStyle = tons[k % tons.length]; carre(c, q, y - vie * haut, k % 4 ? PX : PX * 2); } c.restore();
  }
  /** Une gerbe qui jaillit de x, y et retombe. p : de 0 a 1. */
  function gerbe(c, { x, y, n, force, tons }, p) {
    if (p <= 0 || p >= 1) return; c.save(); for (let k = 0; k < n; k++) { const a = hasard(k + 7) * TOUR, v = force * (0.35 + 0.65 * hasard(k + 90)), d = v * (1 - (1 - p) ** 2.4), q = hasard(k + 50); c.globalAlpha = borne((1 - p) * 1.7 - q * 0.4); c.fillStyle = tons[k % tons.length]; carre(c, x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.8 + 210 * p * p * (0.4 + q), q > 0.75 ? PX * 3 : q > 0.35 ? PX * 2 : PX); } c.restore();
  }
  /** Une lueur ronde et douce. */
  function halo(c, x, y, rayon, ton, force) { const [r, v, b] = rvb(ton), g = c.createRadialGradient(x, y, 0, x, y, rayon); g.addColorStop(0, `rgba(${r},${v},${b},${force})`); g.addColorStop(0.4, `rgba(${r},${v},${b},${force * 0.4})`); g.addColorStop(1, `rgba(${r},${v},${b},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2); c.restore(); }

  /** Une toile de la taille de l'ecran, un peu plus fine que lui, qui se redessine tant qu'elle est montree. peindreImage(c, ms) : ms depuis le debut. */
  function animer(el, classe, peindreImage, finesse = 1.5) {
    const n = el('canvas', { classe, 'aria-hidden': 'true' }), c = n.getContext('2d'); n.width = L * finesse; n.height = H * finesse; let debut = null, dernier = -99, vu = false, arret = false;
    const image = (t) => { if (arret || (vu && !n.isConnected)) return; vu = vu || n.isConnected; if (vu && t - dernier > 24) { debut = debut === null ? t : debut; dernier = t; c.setTransform(finesse, 0, 0, finesse, 0, 0); c.clearRect(0, 0, L, H); peindreImage(c, t - debut); } requestAnimationFrame(image); };
    requestAnimationFrame(image); return { toile: n, arreter: () => { arret = true; } };
  }

  return { L, H, PX, eclaircir, peindre, braises, gerbe, halo, animer };
})();
if (typeof module !== 'undefined') module.exports = LUEURS;
