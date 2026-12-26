// Les tapis : persans, tresses, rayes, peaux de bete, nattes… Chaque motif dit de quel ton est chaque pixel ; js/tenues.js dit lequel va dans quelle piece. Globale TISSAGE.
var TISSAGE = (function (X, MOSAIQUES) {
  'use strict';

  const P = 32, FRANGE = 4, BORD = 12, FOND = 0, SOMBRE = 1, BANDE = 2, CLAIR = 3, VIF = 4; // P : pixels par case ; FRANGE, BORD : largeurs, en pixels ; puis les rangs des cinq tons
  const mod = (a, b) => ((a % b) + b) % b, hasard = (x, y, k = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); };
  const TONS = {
    rouge: ['#93392f', '#5a1e22', '#d9a24a', '#f4e4bc', '#2f6b73'], sarcelle: ['#2f6b73', '#1b424c', '#8fc0b0', '#f4ead0', '#d9a24a'], olive: ['#6f7a3c', '#424a24', '#d6b45c', '#f4eac8', '#a8503a'], nuit: ['#34406c', '#1d2546', '#8c9ccc', '#eceff6', '#d8a850'],
    violet: ['#6a3c6c', '#3e1f3e', '#c890c0', '#f6e8f2', '#e0b050'], rose: ['#dc849e', '#a24e6e', '#f8ccd6', '#fff6f2', '#fbe49c'], creme: ['#dcc8a0', '#a4845a', '#f2e4c4', '#fffaee', '#a8503a'], ocre: ['#c08438', '#784a20', '#ecc878', '#fcf0d0', '#3c6474'],
    gris: ['#5c6470', '#343a46', '#a4acb8', '#eceff2', '#b4483c'], paille: ['#c8a868', '#8a6a3c', '#e4cc90', '#f8ecc4', '#6c7c3c'], fourrure: ['#7c5a40', '#4a3226', '#a47c58', '#d4b088', '#2a1c18'], neige: ['#c8ccd4', '#8c94a4', '#e4e8ee', '#ffffff', '#30343e'], securite: ['#4a505c', '#2a2e38', '#646c7a', '#8c96a4', '#ecb830'],
  };

  // --- les bordures --------------------------------------------------------------------------------------------
  /** Une bordure tissee : filets, puis une frise de triangles. d : distance au bord ; s : place le long du bord. */
  const friser = (d, s) => (d < 1 ? SOMBRE : d < 3 ? BANDE : d === 3 ? SOMBRE : d < 9 ? (Math.abs(mod(s, 10) - 5) < 8.5 - d ? CLAIR : VIF) : d === 9 ? SOMBRE : d < 11 ? BANDE : SOMBRE);
  const liserer = (d) => (d < 1 ? SOMBRE : d < 4 ? BANDE : d === 4 ? SOMBRE : d === 7 ? CLAIR : d < BORD ? FOND : null);

  // --- les champs ----------------------------------------------------------------------------------------------
  // (u, v) : depuis le milieu ; a, b : demi-largeur et demi-hauteur du champ ; x, y : depuis le coin.
  const fleurette = (u, v) => { const i = Math.floor(u / 18), j = Math.floor((v + mod(i, 2) * 9) / 18), x = Math.abs(mod(u, 18) - 9), y = Math.abs(mod(v + mod(i, 2) * 9, 18) - 9); return x + y < 1.5 ? CLAIR : x + y < 3.5 && (x < 1 || y < 1) ? (mod(i + j, 2) ? BANDE : VIF) : null; };
  const CHAMPS = {
    persan(u, v, a, b) {
      const R = Math.min(b * 0.86, a * 0.6), medaillon = (x, y, k) => { const r = Math.hypot(x / 1.3, y), t = Math.atan2(y, x / 1.3), q = r / (R * k * (1 + 0.09 * Math.cos(t * 8))); return q > 1 ? null : q > 0.92 ? SOMBRE : q > 0.8 ? BANDE : q > 0.74 ? SOMBRE : q > 0.42 ? (Math.cos(t * 8) > 0.3 && q < 0.68 ? CLAIR : VIF) : q > 0.36 ? SOMBRE : q > 0.16 ? BANDE : CLAIR; };
      const m = medaillon(u, v, 1); if (m !== null) return m; const c = medaillon(a - Math.abs(u), b - Math.abs(v), 0.62); if (c !== null) return c; const pend = Math.abs(Math.abs(u) - R * 1.3 - 9) + Math.abs(v) * 0.8; return pend < 3 ? CLAIR : pend < 6 ? VIF : pend < 7.4 ? SOMBRE : fleurette(u + 9, v + 9) ?? FOND;
    },
    losanges(u, v, a, b) { const p = 30, rangs = Math.max(1, Math.floor(b * 2 / 34)), h = b * 2 / rangs, j = Math.floor((v + b) / h), x = Math.abs(mod(u + (j % 2) * 15 + 15, p) - 15), y = Math.abs(mod(v + b, h) - h / 2), k = Math.floor(x / 2) * 2 + Math.floor(y / 2) * 2; return k < 3 ? CLAIR : k < 6 ? SOMBRE : k < 10 ? BANDE : k < 12 ? VIF : k < 14 ? SOMBRE : x > 13 && y > h / 2 - 3 ? BANDE : FOND; },
    raye(u, v) { const s = mod(u, 44), t = mod(v, 8); return s < 2 ? SOMBRE : s < 7 ? BANDE : s < 9 ? SOMBRE : s === 11 || s === 41 ? CLAIR : s > 22 && s < 30 ? (Math.abs(s - 26) + Math.abs(t - 4) < 4 ? CLAIR : VIF) : s === 22 || s === 30 ? SOMBRE : FOND; },
    chevrons(u, v) { const z = mod(v + Math.abs(mod(u, 24) - 12), 20); return z < 2 ? CLAIR : z < 4 ? SOMBRE : z < 9 ? BANDE : z < 11 ? SOMBRE : z < 14 ? VIF : z < 15 ? SOMBRE : FOND; },
    vagues(u, v) { const R = 13, H = 6.5; for (let r = Math.floor((v + R) / H); r > (v - R) / H; r--) { const x = mod(u + mod(r, 2) * R, R * 2) - R, d = Math.hypot(x, r * H - v); if (d <= R) return d > R - 1.6 ? CLAIR : d > R - 4 ? FOND : d > R - 6 ? BANDE : d > R - 9 ? SOMBRE : d > 2 ? BANDE : CLAIR; } return FOND; },
    fleurs(u, v) { const T = 24; let vu = null; for (let j = -1; j <= 1 && vu === null; j++) for (let i = -1; i <= 1 && vu === null; i++) { const cx = Math.floor(u / T) + i, cy = Math.floor(v / T) + j, dx = u - (cx + 0.5 + (hasard(cx, cy) - 0.5) * 0.5) * T, dy = v - (cy + 0.5 + (hasard(cx, cy, 2) - 0.5) * 0.5) * T, r = Math.hypot(dx, dy), p = 5.4 + 2.2 * Math.cos(Math.atan2(dy, dx) * 5 + hasard(cx, cy, 3) * 6); vu = r < 2.2 ? VIF : r < p - 1 ? CLAIR : r < p ? BANDE : r < p + 1.2 && dy > 0 ? SOMBRE : null; } return vu === null ? FOND : vu; },
    carreaux(u, v) { const x = mod(u, 32), y = mod(v, 32), bx = x < 9, by = y < 9, fin = x === 20 || y === 20; return fin ? CLAIR : bx && by ? SOMBRE : bx || by ? ((u + v) & 1 ? SOMBRE : BANDE) : x > 24 && y > 24 ? VIF : FOND; },
    vichy(u, v) { const x = mod(Math.floor(u / 8), 2), y = mod(Math.floor(v / 8), 2); return x && y ? BANDE : x || y ? ((u + v) & 1 ? CLAIR : BANDE) : CLAIR; },
    runes(u, v, a, b) { const n = Math.max(1, Math.floor(b / 15)), h = b * 2 / n, y = mod(v + b, h) - h / 2, A = Math.min(9, h / 2 - 5), brin = (s) => Math.abs(y - s * A * Math.sin(u / 11)), dessus = mod(Math.floor(u / (11 * Math.PI)), 2) ? 1 : -1; for (const s of [dessus, -dessus]) { const d = brin(s); if (d < 2) return s > 0 ? CLAIR : BANDE; if (d < 3.4) return SOMBRE; } return Math.abs(y) > h / 2 - 2 ? VIF : Math.abs(mod(u + 17, 34.5) - 17) + Math.abs(y) < 3 ? VIF : FOND; },
    caoutchouc(u, v) { return Math.hypot(mod(u, 8) - 4, mod(v, 8) - 4) < 2 ? BANDE : FOND; },
  };
  const damas = (u, v) => (Math.abs(mod(u, 16) - 8) + Math.abs(mod(v, 16) - 8) === 8 ? BANDE : FOND), RANGS = [FOND, CLAIR, BANDE, SOMBRE, VIF]; // RANGS : les couleurs de js/hd/mosaiques.js, dans l'ordre d'ici

  // --- les formes : ce qui n'est pas un rectangle -------------------------------------------------------------------
  const FORMES = {
    /** Un tapis ovale, fait de tresses enroulees. */
    tresse(u, v, a, b) { const e = Math.hypot(u / a, v / b); if (e > 1) return null; const fil = (1 - e) * Math.min(a, b) / 5, n = Math.floor(fil), s = Math.atan2(v / b, u / a) * (Math.max(a, b) - n * 5) / 4; return fil - n < 0.18 ? SOMBRE : mod(Math.floor(s + (fil - n) * 1.6), 2) ? [FOND, BANDE, VIF, CLAIR][n % 4] : [SOMBRE, FOND, SOMBRE, BANDE][n % 4]; },
    /** Une grande peau : quatre pattes, une tete a droite, le poil plus clair au milieu. */
    peau(u, v, a, b) {
      const poil = (hasard(Math.floor(u / 2), v) - 0.5) * 3, corps = 1 - Math.hypot(u / (a * 0.68), v / (b * 0.66)), patte = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => { const t = Math.max(0, Math.min(1, ((u * i - a * 0.3) * a * 0.5 + (v * j - b * 0.3) * b * 0.56) / ((a * 0.5) ** 2 + (b * 0.56) ** 2))); return 1 - Math.hypot(u * i - a * (0.3 + t * 0.5), v * j - b * (0.3 + t * 0.56)) / (b * 0.2); }));
      const tete = 1 - Math.hypot(u - a * 0.78, v) / (b * 0.3), oreille = 1 - Math.hypot(u - a * 0.7, Math.abs(v) - b * 0.27) / (b * 0.1), m = Math.max(corps, patte, tete, oreille) * b + poil; if (m < 0) return null; if (tete > 0 && Math.hypot(u - a * 0.84, Math.abs(v) - b * 0.11) < 1.6) return VIF; if (tete > 0 && Math.hypot(u - a * 0.78 - b * 0.24, v) < 2) return VIF; return m < 2 ? SOMBRE : corps * b + poil * 3 > b * 0.5 ? CLAIR : corps * b + poil * 2 > b * 0.24 ? BANDE : hasard(u, Math.floor(v / 3)) < 0.2 ? SOMBRE : FOND;
    },
    /** Des brins croises, et deux lignes de couleur. */
    natte(u, v, a, b) { const d = Math.min(a - Math.abs(u), b - Math.abs(v)); if (d < 0) return null; const i = Math.floor(u / 6), j = Math.floor(v / 6), k = mod(i + j, 2) ? mod(u, 6) : mod(v, 6); if (d < 2) return SOMBRE; if (d > 5 && d < 9) return mod(Math.floor((u + v) / 4), 2) ? VIF : BANDE; return k < 1 ? SOMBRE : k < 3 ? (mod(i + j, 2) ? BANDE : CLAIR) : FOND; },
  };

  /** Le ton du pixel (x, y) d'un tapis de L sur H, ou null hors du tapis. */
  function tisser(motif, x, y, L, H) {
    const u = x - L / 2 + 0.5, v = y - H / 2 + 0.5; if (FORMES[motif]) return FORMES[motif](u, v, L / 2 - 1, H / 2 - 1); if (x < FRANGE || x >= L - FRANGE) return y % 3 === 1 ? CLAIR : null;
    const dx = Math.min(x - FRANGE, L - 1 - FRANGE - x), dy = Math.min(y, H - 1 - y), d = Math.min(dx, dy), [genre, embleme] = motif.split(':'), a = L / 2 - FRANGE - BORD, b = H / 2 - BORD;
    if (genre === 'caoutchouc') return d < 7 ? (mod(Math.floor((u + v) / 7), 2) ? VIF : SOMBRE) : CHAMPS.caoutchouc(u, v); if (d < BORD) { const t = genre === 'embleme' || genre === 'raye' || genre === 'vichy' ? liserer(d) : friser(d, dy < dx ? u : v); if (t !== null) return t; }
    if (genre !== 'embleme') return CHAMPS[genre](u, v, a, b); const R = Math.min(a, b * 1.06), r = Math.hypot(u, v) / R, k = r < 1 ? MOSAIQUES.MOTIFS[embleme](u / R, v / R, r, Math.atan2(v, u)) : undefined; return k === undefined || RANGS[k] === FOND ? damas(u, v) : RANGS[k];
  }
  /** Le tapis entier, 32 pixels par case. motif : un champ, une forme, ou 'embleme:<mosaique>' ; tons : sa palette. */
  function peindre({ l, p, motif = 'losanges', tons = 'rouge' }) {
    const L = l * P, H = p * P, rampe = TONS[tons].map(X.rvb), toile = X.creerToile(L, H), c = toile.getContext('2d'), im = c.createImageData(L, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const t = tisser(motif, x, y, L, H); if (t === null) continue; const f = 0.96 + ((x + y) & 1) * 0.05 + (hasard(x, y, 5) - 0.5) * 0.08 - (hasard(Math.floor(x / 9), Math.floor(y / 7), 6) < 0.12 ? 0.05 : 0), k = (y * L + x) * 4, q = rampe[t]; im.data[k] = Math.min(255, q[0] * f); im.data[k + 1] = Math.min(255, q[1] * f); im.data[k + 2] = Math.min(255, q[2] * f); im.data[k + 3] = 255; }
    c.putImageData(im, 0, 0); return toile;
  }
  const cleDe = ({ l, p, motif = 'losanges', tons = 'rouge' }) => `tapis${l},${p},${motif},${tons}`;
  /** Le meme, garde pour la fois suivante. */
  const texture = (t) => X.texture(cleDe(t), () => peindre(t), { repete: false }), faits = new Map(), image = (t) => { const cle = cleDe(t); if (!faits.has(cle)) faits.set(cle, peindre(t)); return faits.get(cle); };

  return { TONS, CHAMPS, FORMES, peindre, cleDe, texture, image };
})(TEXTURES, MOSAIQUES);
if (typeof module !== 'undefined') module.exports = TISSAGE;
