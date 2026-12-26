// Les fetes d'une ile : ce qui remplit l'air d'un lieu quand son histoire est finie. Une petite toile en gros pixels, posee sur la scene : la meme dans les deux rendus.
// Chaque fete ne depend que de l'heure : rien a retenir d'une image a l'autre.
var CIELS = (function () {
  'use strict';

  const L = 320, H = 180, TAU = Math.PI * 2;
  /** Un nombre de 0 a 1, toujours le meme pour les memes indices. */
  const sort = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const carre = (c, x, y, l, h, teinte, voile = 1) => { c.globalAlpha = voile; c.fillStyle = teinte; c.fillRect(Math.round(x), Math.round(y), l, h); };

  /** Des choses qui traversent l'ecran. vit : ecrans par seconde, vers le bas ; negatif, elles montent. forme(c, x, y, teinte, i, t) les dessine. */
  const semis = ({ n, vit, derive = 6, teintes, forme }) => (c, t) => {
    for (let i = 0; i < n; i++) { const va = vit * (0.7 + sort(i, 1) * 0.7), u = (((sort(i, 2) + t * va) % 1) + 1) % 1, x = sort(i, 3) * (L + 20) - 10 + Math.sin(t * (0.5 + sort(i, 4)) + i * 2.4) * derive; forme(c, x, u * (H + 24) - 12, teintes[i % teintes.length], i, t); }
  };

  // --- les formes -----------------------------------------------------------------------
  const point = (c, x, y, teinte, i) => carre(c, x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0), teinte, 0.9);
  const petale = (c, x, y, teinte, i, t) => { const plat = Math.sin(t * 2.2 + i) > 0; carre(c, x, y, plat ? 3 : 2, plat ? 1 : 2, teinte, 0.92); };
  const plume = (c, x, y, teinte, i, t) => { const s = Math.sin(t * 1.4 + i) > 0 ? 1 : -1; for (let k = 0; k < 5; k++) carre(c, x + k * s, y - Math.round(k * 0.5), 1, k === 0 || k === 4 ? 1 : 2, teinte, 0.92); carre(c, x - s, y + 1, 1, 1, '#b8a888', 0.9); };
  const lampion = (c, x, y, teinte) => { carre(c, x - 4, y - 5, 11, 12, teinte, 0.1); carre(c, x - 2, y - 3, 7, 8, teinte, 0.16); carre(c, x, y - 2, 3, 5, teinte, 0.95); carre(c, x + 1, y - 1, 1, 3, '#fff6d8', 0.95); carre(c, x, y + 3, 3, 1, '#7a3a24', 0.9); };
  const bulle = (c, x, y, teinte, i) => { const r = 1 + i % 3; carre(c, x - r, y - r + 1, 1, r * 2 - 1, teinte, 0.7); carre(c, x + r, y - r + 1, 1, r * 2 - 1, teinte, 0.7); carre(c, x - r + 1, y - r, r * 2 - 1, 1, teinte, 0.7); carre(c, x - r + 1, y + r, r * 2 - 1, 1, teinte, 0.7); carre(c, x - r + 1, y - r + 1, 1, 1, '#ffffff', 0.95); };
  const croche = (c, x, y, teinte, i) => { carre(c, x, y, 3, 2, teinte); carre(c, x + 2, y - 5, 1, 6, teinte); if (i % 2) { carre(c, x + 3, y - 5, 2, 1, teinte); carre(c, x + 4, y - 4, 1, 1, teinte); } else { carre(c, x + 3, y - 5, 4, 1, teinte); carre(c, x + 6, y - 5, 1, 6, teinte); carre(c, x + 4, y, 3, 2, teinte); } };
  const lettre = (c, x, y, teinte, i, t) => { const plat = Math.sin(t * 1.7 + i * 1.3) > -0.3; carre(c, x, y, 6, plat ? 4 : 2, teinte); if (plat) { carre(c, x, y, 1, 1, '#b8a070'); carre(c, x + 5, y, 1, 1, '#b8a070'); carre(c, x + 1, y + 1, 1, 1, '#b8a070'); carre(c, x + 4, y + 1, 1, 1, '#b8a070'); carre(c, x + 2, y + 2, 2, 1, '#c8453a'); } };
  const flocon = (c, x, y, teinte, i) => { carre(c, x, y, 1, 1, teinte, 0.95); if (i % 4 === 0) { carre(c, x - 1, y, 3, 1, teinte, 0.8); carre(c, x, y - 1, 1, 3, teinte, 0.8); } };
  const luciole = (c, x, y, teinte, i, t) => { const v = Math.max(0, Math.sin(t * 1.8 + i * 1.7)); carre(c, x - 1, y - 1, 3, 3, teinte, v * 0.28); carre(c, x, y, 1, 1, '#ffffd8', v); };
  const etincelle = (c, x, y, teinte, i, t) => { const v = 0.55 + Math.sin(t * 9 + i * 3) * 0.4; carre(c, x, y, 1, 1 + (i % 2), teinte, v); };
  const goutte = (c, x, y, teinte) => { carre(c, x, y, 1, 3, teinte, 0.75); carre(c, x - 1, y + 2, 3, 2, teinte, 0.75); };

  // --- les fetes ------------------------------------------------------------------------
  const GERBES = [['#ff7a5a', '#ffd08a'], ['#7ad0ff', '#e6f6ff'], ['#ffd24a', '#fff4c8'], ['#c88aff', '#f0dcff'], ['#8af09a', '#e6ffe0']], BRINS = 30, DUREE = 3.4, MONTEE = 0.22;
  /** Des fusees montent, s'ouvrent et retombent. Chaque tour, elles changent de place. */
  function feux(c, t) {
    carre(c, 0, 0, L, H, '#0b0e30', 0.36); // la nuit autour, sinon on ne voit que des points
    GERBES.forEach(([vif, clair], k) => {
      const age = t / DUREE + k * 0.21, tour = Math.floor(age), u = age - tour, x = 34 + sort(tour, k) * (L - 68), y = 22 + sort(tour, k + 9) * 48;
      if (u < MONTEE) { const v = u / MONTEE, q = H * 0.72 + (y - H * 0.72) * (1 - (1 - v) ** 2); for (let i = 0; i < 6; i++) carre(c, x + Math.sin(q * 0.4 + i) * 0.8, q + i * 2, 1, 2, i ? vif : '#ffffff', 1 - i / 6); return; }
      const v = (u - MONTEE) / (1 - MONTEE), r = 27 * (1 - (1 - Math.min(1, v * 1.8)) ** 3) * (0.8 + sort(tour, k + 4) * 0.4), reste = 1 - v; if (v < 0.07) carre(c, x - 3, y - 3, 7, 7, '#ffffff', 0.9);
      for (let i = 0; i < BRINS; i++) { const a = i / BRINS * TAU, d = i % 3 === 0 ? 0.55 : 1, px = x + Math.cos(a) * r * d, py = y + Math.sin(a) * r * d * 0.9 + v * v * 20, g = reste > 0.55 ? 2 : 1; carre(c, px, py, g, g, i % 3 ? vif : clair, Math.min(1, reste * 1.8)); if (reste > 0.3) carre(c, px - Math.cos(a) * 3, py - Math.sin(a) * 3, 1, 1, vif, reste * 0.6); }
    }); c.globalAlpha = 1;
  }
  /** La nuit tombe : des etoiles, et parfois une qui file. */
  function etoiles(c, t) {
    for (let y = 0; y < 96; y += 4) carre(c, 0, y, L, 4, '#060a26', 0.92 * (1 - y / 96) ** 0.8); for (let i = 0; i < 90; i++) { const v = 0.5 + Math.sin(t * (0.8 + sort(i, 5)) + i) * 0.4, x = sort(i, 6) * L, y = sort(i, 7) ** 1.3 * 82; carre(c, x, y, 1, 1, ['#ffffff', '#cfe0ff', '#ffe9c0'][i % 3], v); if (i % 17 === 0) { carre(c, x - 1, y, 3, 1, '#ffffff', v * 0.5); carre(c, x, y - 1, 1, 3, '#ffffff', v * 0.5); } }
    for (let k = 0; k < 2; k++) { const age = t / 4.6 + k * 0.5, tour = Math.floor(age), u = (age - tour) * 4; if (u > 1) continue; const x = 40 + sort(tour, k + 20) * 220, y = 8 + sort(tour, k + 30) * 40; for (let i = 0; i < 14; i++) carre(c, x + (u * 80 - i * 2), y + (u * 34 - i * 0.85), 1, 1, '#f4f8ff', (1 - i / 14) * (1 - u * 0.6)); }
  }
  /** Les etoiles, et une comete qui prend tout son temps. */
  function comete(c, t) {
    etoiles(c, t); const u = (t / 26 + 0.35) % 1, x = -30 + u * (L + 90), y = 34 + Math.sin(u * 3) * 10; for (let i = 46; i > 0; i--) { const v = 1 - i / 46, d = i * 1.5; carre(c, x - d, y - d * 0.34 + Math.sin(i * 0.9 + t * 3) * 0.7, 2, 2, i % 3 ? '#bfe0ff' : '#ffffff', v * v * 0.8); carre(c, x - d, y - d * 0.2 + 1, 1, 1, '#7ab8ff', v * 0.5); }
    carre(c, x - 3, y - 3, 7, 7, '#bfe0ff', 0.25); carre(c, x - 1, y - 2, 4, 5, '#ffffff', 0.95); carre(c, x - 2, y - 1, 6, 3, '#ffffff', 0.95);
  }
  /** Des voiles de lumiere, tout en haut. */
  function aurore(c, t) {
    carre(c, 0, 0, L, H, '#081228', 0.3); [['#4ae0a8', 0, 1], ['#5ab0ff', 1.9, 0.8], ['#c07aff', 4.1, 0.6]].forEach(([teinte, k, force]) => { for (let x = 0; x < L; x += 3) { const y = 20 + Math.sin(x * 0.021 + t * 0.35 + k) * 13 + Math.sin(x * 0.05 - t * 0.22 + k) * 6, v = (0.55 + Math.sin(x * 0.09 + t * 0.8 + k) * 0.35) * force; for (let i = 0; i < 6; i++) carre(c, x, y + i * 6, 3, 6, teinte, v * 0.42 * (1 - i / 6)); } });
  }
  /** Apres la pluie : un arc de six couleurs, et quelques gouttes qui trainent. */
  function arc_en_ciel(c, t) {
    ['#ff8a7a', '#ffc07a', '#fff0a0', '#a8ec9a', '#8ac8ff', '#c0a0ff'].forEach((teinte, k) => { const r = 196 - k * 6; for (let x = 0; x < L; x += 2) { const d = x - L / 2, q = r * r - d * d; if (q > 0) carre(c, x, 206 - Math.sqrt(q), 2, 6, teinte, 0.34 + Math.sin(t * 0.7 + x * 0.02) * 0.05); } });
    for (let i = 0; i < 26; i++) { const v = Math.max(0, Math.sin(t * 2 + i * 2.1)); carre(c, sort(i, 11) * L, sort(i, 12) * H, 1, 1, '#ffffff', v); if (i % 4 === 0) { carre(c, sort(i, 11) * L - 1, sort(i, 12) * H, 3, 1, '#ffffff', v * 0.6); carre(c, sort(i, 11) * L, sort(i, 12) * H - 1, 1, 3, '#ffffff', v * 0.6); } }
  }
  const LUNE = [258, 36, 24];
  /** Une pleine lune d'ambre, avec sa cicatrice, et de la poussiere d'or qui monte vers elle. */
  function pleine_lune(c, t) {
    const [cx, cy, R] = LUNE; for (let y = 0; y < 84; y += 4) carre(c, 0, y, L, 4, '#1a0f2c', 0.62 * (1 - y / 84)); [[R + 16, 0.07], [R + 10, 0.1], [R + 5, 0.16]].forEach(([r, v], k) => { const q = r + Math.sin(t * 0.8 + k) * 1.2; for (let y = -Math.floor(q); y <= q; y += 2) { const w = Math.sqrt(q * q - y * y); carre(c, cx - w, cy + y, Math.round(w * 2), 2, '#ffb648', v); } });
    for (let y = -R; y <= R; y++) { const w = Math.sqrt(R * R - y * y); carre(c, cx - w, cy + y, Math.round(w * 2), 1, y < -8 ? '#ffe6a4' : y < 10 ? '#ffd27a' : '#f4b252', 0.95); } [[-9, -7, 5, 3], [4, -12, 4, 2], [-13, 5, 4, 3], [7, 8, 6, 3], [-2, 12, 4, 2]].forEach(([x, y, l, h]) => carre(c, cx + x, cy + y, l, h, '#dc9a3e', 0.7));
    [[11, -21], [9, -16], [12, -11], [9, -6], [12, -1], [9, 4]].forEach(([x, y]) => carre(c, cx + x, cy + y, 2, 5, '#b8661e', 0.85)); // la cicatrice
    for (let i = 0; i < 46; i++) { const u = (sort(i, 31) + t * (0.03 + sort(i, 32) * 0.03)) % 1, x = sort(i, 33) * L, y = H * (1 - u); carre(c, x + (cx - x) * u * 0.55 + Math.sin(t + i) * 3, y, 1 + (i % 4 === 0), 1 + (i % 4 === 0), i % 3 ? '#ffd27a' : '#fff4d0', Math.min(1, u * 5) * (1 - u)); }
  }
  /** Le sable remonte vers le ciel, et midi tombe tout droit. */
  function midi(c, t) {
    for (let k = 0; k < 5; k++) { const x = 40 + k * 62 + Math.sin(t * 0.3 + k) * 8; for (let y = 0; y < 116; y += 4) carre(c, x - y * 0.12, y, 10 + y * 0.24, 4, '#fff0b8', 0.13 * (1 - y / 116)); }
    for (let i = 0; i < 90; i++) { const u = (sort(i, 41) + t * (0.05 + sort(i, 42) * 0.06)) % 1, x = sort(i, 43) * L + Math.sin(t * 0.9 + i * 1.7) * 5; carre(c, x, H - u * (H + 8), 1, 1 + (i % 3 === 0), ['#ffe2a0', '#f4c070', '#ffffff'][i % 3], Math.min(1, (1 - u) * 3) * 0.95); }
  }
  /** Des vols d'oiseaux en pointe, qui traversent tout l'ecran. Les ailes battent. */
  function envol(c, t) {
    for (let k = 0; k < 4; k++) { const vit = 15 + k * 5, taille = k > 1 ? 2 : 1, x0 = ((t * vit + k * 97) % (L + 130)) - 70, y0 = 20 + k * 25 + Math.sin(t * 0.5 + k) * 6; for (let i = 0; i < 7; i++) { const r = Math.ceil(i / 2), x = x0 - r * 9 * taille, y = y0 + (i % 2 ? r : -r) * 5 * taille, haut = Math.sin(t * 9 + i * 1.3 + k) > 0, m = ['#f4f6f8', '#cfd8e0', '#ffffff', '#e8dcc4'][(i + k) % 4]; carre(c, x, y, 2 * taille, taille, m); [-1, 1].forEach((s) => { carre(c, x + (s > 0 ? 2 * taille : -2 * taille), y + (haut ? -taille : taille), 2 * taille, taille, m, 0.95); if (taille > 1) carre(c, x + (s > 0 ? 4 : -4) * taille, y + (haut ? -2 : 2) * taille, 2 * taille, taille, m, 0.85); }); } }
    for (let i = 0; i < 9; i++) plume(c, sort(i, 51) * L + Math.sin(t * 0.8 + i) * 14, ((sort(i, 52) + t * 0.05) % 1) * (H + 20) - 10, '#ffffff', i, t);
  }
  /** Le pinceau du phare balaie la nuit, tour apres tour. */
  function faisceau(c, t) {
    carre(c, 0, 0, L, H, '#0a1030', 0.3); const a = Math.sin(t * 0.5) * 1.15, ox = L / 2, oy = -34; for (let r = 30; r < 260; r += 3) { const w = 5 + r * 0.17, x = ox + Math.sin(a) * r, y = oy + Math.cos(a) * r; carre(c, x - w, y, Math.round(w * 2), 3, '#ffe9a8', 0.2 * (1 - r / 270)); carre(c, x - w * 0.5, y, Math.round(w), 3, '#fff8dc', 0.2 * (1 - r / 270)); }
    for (let i = 0; i < 30; i++) { const v = Math.max(0, Math.sin(t * 1.3 + i * 1.9)); carre(c, sort(i, 61) * L, sort(i, 62) * 70, 1, 1, '#ffffff', v * 0.9); }
  }
  const FANIONS = ['#e8604a', '#f4cc5a', '#5aa86a', '#4f9ac8', '#f6ecd4'];
  /** Trois cordes de fanions tendues d'un bord a l'autre ; le vent les prend l'une apres l'autre. */
  function guirlandes(c, t) {
    [[6, 30, 0.9], [22, 26, 1.3], [40, 34, 1.1]].forEach(([haut, creux, vif], k) => {
      const y = (x) => haut + creux * (1 - ((x - L / 2) / (L / 2)) ** 2) * 0.6 + Math.sin(x * 0.03 + t * vif + k * 2) * 1.6; for (let x = 0; x < L; x++) carre(c, x, y(x), 1, 1, '#5a4030', 0.85);
      for (let i = 0; i < 20; i++) { const x = 6 + i * 16 + k * 5, haute = y(x), penche = Math.sin(t * 3.1 + i * 0.9 + k) * 1.6, teinte = FANIONS[(i + k * 2) % FANIONS.length]; for (let j = 0; j < 8; j++) { const l = 8 - j; carre(c, x + (j / 2) + penche * j / 8, haute + 1 + j, l, 1, teinte, 0.95); } }
    });
  }
  const FETES = {
    feux, etoiles, comete, aurore, arc_en_ciel, guirlandes, pleine_lune, midi, envol, faisceau,
    lampions: semis({ n: 24, vit: -0.045, derive: 9, teintes: ['#ffb45a', '#ff8a4a', '#ffd27a'], forme: lampion }), plumes: semis({ n: 26, vit: 0.06, derive: 16, teintes: ['#ffffff', '#f0e8d8', '#d8e8f0'], forme: plume }),
    petales: semis({ n: 60, vit: 0.08, derive: 14, teintes: ['#ffc0d0', '#ff9ab8', '#fff0f4'], forme: petale }), confettis: semis({ n: 70, vit: 0.12, derive: 10, teintes: ['#e8543a', '#f0c040', '#3f9ac0', '#6ab04a', '#f4f0e0'], forme: petale }),
    neige: semis({ n: 80, vit: 0.09, derive: 8, teintes: ['#ffffff', '#e4f0ff'], forme: flocon }), braises: semis({ n: 54, vit: -0.13, derive: 10, teintes: ['#ffb040', '#ff7030', '#ffe080'], forme: etincelle }), bulles: semis({ n: 30, vit: -0.08, derive: 7, teintes: ['#dff6ff', '#bfe8ff'], forme: bulle }),
    notes: semis({ n: 20, vit: -0.07, derive: 12, teintes: ['#fff0c0', '#ffd070', '#bfe8ff'], forme: croche }), lettres: semis({ n: 22, vit: 0.07, derive: 18, teintes: ['#fff6e0', '#f4e6c4'], forme: lettre }), lucioles: semis({ n: 46, vit: -0.02, derive: 20, teintes: ['#d8ff7a', '#ffe87a'], forme: luciole }),
    feuilles: semis({ n: 44, vit: 0.08, derive: 18, teintes: ['#e0902c', '#c8542c', '#e8c04a', '#8a9a3a'], forme: petale }), pluie_douce: semis({ n: 50, vit: 0.5, derive: 2, teintes: ['#a8d8ff', '#d8f0ff'], forme: goutte }), poussiere: semis({ n: 60, vit: -0.03, derive: 14, teintes: ['#ffe9a8', '#ffffff', '#ffd07a'], forme: point }),
  };
  const INSTANT = 1.9; // l'image fixe montree quand les animations sont coupees

  /** La toile d'un lieu : { toile, montrer(genre), tic(ms, calme) }. */
  function creer(el) {
    const toile = el('canvas', { classe: 'fete', width: L, height: H, 'aria-hidden': 'true', hidden: true }), c = toile.getContext('2d'); let genre = null, fige = false;
    const peindre = (t) => { c.clearRect(0, 0, L, H); FETES[genre](c, t); c.globalAlpha = 1; };
    return { toile, montrer(g) { const n = g && FETES[g] ? g : null; if (n === genre) return; genre = n; fige = false; toile.hidden = !n; }, tic(ms, calme) { if (!genre || (calme && fige)) return; fige = calme; peindre(calme ? INSTANT : ms / 1000); } };
  }

  return { FETES, creer, L, H };
})();
if (typeof module !== 'undefined') module.exports = CIELS;
