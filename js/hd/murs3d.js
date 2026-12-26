// Les murs des pieces : l'enduit, la pierre, les planches ou le papier peint, puis les fenetres et le jour qui entre par elles. Ce qu'on y accroche est dans js/hd/accroches.js, et le choix de chaque lieu dans js/tenues.js. Globale MURS3D.
var MURS3D = (function (T, X, K, ACCROCHES, TENUES, PORTRAITS3D) {
  'use strict';

  const HAUT = 2.9, P = 32, PIED = 32, POUTRE = 9, TRAVEE = 3, MUR = -0.46, APPUI = 0.82; // P : pixels par case ; PIED : hauteur du lambris, en pixels ; TRAVEE : cases entre deux poteaux ; MUR : le fond, vu de la premiere rangee ; APPUI : hauteur du bas d'une fenetre
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), hasard = (x, y, k = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); };
  const fonce = (c, f) => c.map((v) => borne(Math.round(v * f), 0, 255)), css = ([r, v, b]) => `rgb(${r},${v},${b})`;

  // --- les peaux : ce dont le mur est fait ----------------------------------------------------------------
  /** Une rampe de tons, tramee comme le sol. */
  const degrader = (tons) => (v, x, y) => tons[borne(Math.round(v * (tons.length - 1) + X.BAYER[(y % 4) * 4 + x % 4] * 0.7), 0, tons.length - 1)];
  const gros = X.bruit(911, 5), fin = X.bruit(912, 13), veine = X.bruit(913, 8);
  /** Chaque peau recoit ses deux couleurs, et rend la couleur du pixel (x, y). */
  const PEAUX = {
    enduit(haut, clair) { const r = degrader([fonce(haut, 0.88), haut, clair, fonce(clair, 1.06)]); return (x, y) => { const g = gros(x / 150 % 1, y / 110), f = veine(x / 190 % 1, y / 130), fente = Math.abs(f - 0.5) < 0.009 && g > 0.52; const c = r(0.46 + (g - 0.5) * 0.9 + (fin(x / 90 % 1, y / 60) - 0.5) * 0.35, x, y); return fente ? fonce(c, 0.78) : c; }; },
    pierre(haut, clair) {
      const r = degrader([fonce(haut, 0.8), haut, clair, fonce(clair, 1.08)]); return (x, y) => {
        const rang = Math.floor(y / 15), dec = Math.floor(hasard(rang, 3) * 30); let u = x + dec, n = Math.floor(u / 34), coupe = n * 34 + Math.floor((hasard(n, rang) - 0.5) * 12); if (u < coupe) { n -= 1; coupe = n * 34 + Math.floor((hasard(n, rang) - 0.5) * 12); } u -= coupe;
        const v = y - rang * 15; if (v === 0 || u === 0) return fonce(haut, 0.52); if (v === 14 || u === 1) return fonce(haut, 0.72); const c = r(0.24 + hasard(n, rang, 7) * 0.5 + (fin(x / 70 % 1, y / 50) - 0.5) * 0.55, x, y); return v === 1 ? fonce(c, 1.14) : c;
      };
    },
    planches(haut, clair) { const r = degrader([fonce(haut, 0.78), fonce(haut, 0.9), haut, clair]); return (x, y) => { const n = Math.floor(x / 14), u = x - n * 14; if (u === 0) return fonce(haut, 0.48); const fil = veine((n * 0.37 + u / 40) % 1, y / 260 + hasard(n, 1)), c = r(0.28 + hasard(n, 5) * 0.34 + (fil - 0.5) * 0.9, x, y), nx = 7 + (hasard(n, 8) - 0.5) * 5, ny = hasard(n, 9) * 80; return Math.hypot(u - nx, (y - ny) * 0.7) < 2 ? fonce(c, 0.62) : u === 1 ? fonce(c, 1.12) : c; }; },
    rondins(haut, clair) { const r = degrader([fonce(haut, 0.55), fonce(haut, 0.76), haut, clair, fonce(clair, 1.1)]); return (x, y) => { const v = (y % 13) / 13, n = Math.floor(y / 13); return r(Math.sin(v * Math.PI) * 0.78 + (veine(x / 160 % 1, n * 0.31 % 1) - 0.5) * 0.45, x, y); }; },
    papier(haut, clair) { const f = fonce(haut, 0.92), or = fonce(clair, 1.1); return (x, y) => { const u = x % 24, v = y % 22, bande = x % 48 < 24; const dx = Math.abs(u - 12), dy = Math.abs(v - 11), motif = dx + dy < 5 && (dx + dy > 2 || dx + dy === 0); if (u === 0) return fonce(haut, 0.84); return motif ? or : bande ? haut : f; }; },
    /** De grosses briques de jouet : quatre par rangee, une couleur chacune, le bord du haut qui brille. */
    jouets(haut, clair) {
      const TONS = [haut, clair, [48, 132, 212], [72, 172, 72], [244, 246, 248]], L = 64, H = 24;
      return (x, y) => { const rang = Math.floor(y / H) % 4, u = (x + rang % 2 * 32) % 256, n = Math.floor(u / L), i = u - n * L, j = y % H, t = TONS[Math.floor(hasard(n, rang, 3) * 4.4) % 5]; if (j === H - 1 || i === L - 1) return fonce(t, 0.46); if (j === 0) return fonce(t, 1.34); if (i === 0 || j === 1) return fonce(t, 1.16); if (j > H - 5) return fonce(t, 0.8); if (j === 4 && i > 5 && i < 17) return fonce(t, 1.3); return fonce(t, 0.94 + (gros(x / 128 % 1, y / 96 % 1) - 0.5) * 0.14); };
    },
    metal(haut, clair) { const r = degrader([fonce(haut, 0.72), fonce(haut, 0.88), haut, clair]); return (x, y) => { const u = x % 48, v = y % 40; if (u === 0 || v === 0) return fonce(haut, 0.5); if (u === 1 || v === 1) return fonce(clair, 1.1); if ((u === 5 || u === 43) && (v === 5 || v === 35)) return fonce(clair, 1.2); return r(0.5 + (fin(x / 200 % 1, y / 22) - 0.5) * 0.5 + Math.sin((u + v * 0.6) / 14) * 0.12, x, y); }; },
    terre(haut, clair) { const r = degrader([fonce(haut, 0.6), fonce(haut, 0.8), haut, clair]); return (x, y) => { const n = gros(x / 120 % 1, y / 90), caillou = fin(x / 46 % 1, y / 34); return caillou > 0.76 ? fonce(clair, 0.9 + (caillou - 0.76) * 2) : caillou > 0.72 ? fonce(haut, 0.5) : r(0.2 + n * 0.75, x, y); }; },
    riz(haut, clair) { return (x, y) => { const u = x % 48; if (u < 3 || Math.abs(y - 46) < 2) return u === 0 || y === 45 ? [96, 66, 46] : [68, 44, 32]; return fonce(clair, 0.95 + (fin(x / 80 % 1, y / 60) - 0.5) * 0.12); }; },
    /** L'interieur d'une bete : des cotes en arc, et la chair qui se plisse entre elles. */
    chair(haut, clair) {
      const r = degrader([fonce(haut, 0.46), fonce(haut, 0.72), haut, clair, fonce(clair, 1.18)]), os = degrader([[116, 78, 74], [176, 146, 130], [224, 204, 180], [248, 238, 216]]), PAS = 46;
      return (x, y) => {
        const n = Math.round((x - 23) / PAS), u = x - 23 - n * PAS - Math.sin(Math.min(1, y / 86) * Math.PI) * 7 * (n % 2 ? 1 : -1), demi = 4.4 + 1.3 * Math.sin(y / 15 + n * 2); if (Math.abs(u) < demi) return os(0.46 - u / demi * 0.44 + (fin(x / 70 % 1, y / 50) - 0.5) * 0.45, x, y);
        const v = veine(x / 150 % 1, y / 110), g = gros(x / 120 % 1, y / 90), pli = Math.sin((y + Math.sin(x / 11) * 4 + g * 30) / 3.4); return Math.abs(v - 0.5) < 0.013 ? fonce(haut, 0.56) : r(0.16 + Math.min(1, (Math.abs(u) - demi) / 9) * 0.32 + pli * 0.17 + (g - 0.5) * 0.4, x, y);
      };
    },
    /** L'interieur d'un crane : des plaques d'os, leurs sutures en dents de scie, des pores. */
    os(haut, clair) {
      const r = degrader([fonce(haut, 0.7), fonce(haut, 0.86), haut, clair, fonce(clair, 1.06)]), dents = (t) => Math.abs(((t % 8) + 8) % 8 - 4) * 1.1, PAS = 78;
      return (x, y) => {
        const n = Math.round(x / PAS), a = x - n * PAS - 13 * Math.sin(y / 21 + n * 1.7) - dents(y), b = y - 33 - 7 * Math.sin(x / 25) - dents(x), pres = Math.abs(a) < Math.abs(b) ? a : b; if (Math.abs(pres) < 0.9) return fonce(haut, 0.42); if (pres > 0 && pres < 2) return fonce(clair, 1.1); if (pres < 0 && pres > -2) return fonce(haut, 0.72);
        const pore = fin(x / 52 % 1, y / 40); return pore > 0.8 ? fonce(haut, 0.62) : r(0.5 + (gros(x / 140 % 1, y / 100) - 0.5) * 1 + (pore - 0.5) * 0.3, x, y);
      };
    },
    toile(haut, clair) { return (x, y) => { const pli = Math.sin(x / 9 + Math.sin(y / 30) * 0.7), c = x % 64 < 32 ? haut : clair; return fonce(c, 0.92 + Math.round(pli * 3) / 3 * 0.1 - (fin(x / 40 % 1, y / 40) > 0.8 ? 0.04 : 0)); }; },
  };

  // --- le bas du mur, les poteaux, la poutre -----------------------------------------------------------------
  /** Chaque pied dessine sur la toile, entre la ligne H - PIED et le sol. t : quatre tons de bois, du plus sombre au plus clair. */
  const PIEDS = {
    panneaux(c, L, H, t) {
      const y0 = H - PIED; for (let x = 0; x < L; x++) for (let y = y0; y < H; y++) { const v = 0.4 + (veine(x / 120 % 1, y / 44) - 0.5) * 1.1; c.fillStyle = css(t[borne(Math.round(v * 2 + X.BAYER[(y % 4) * 4 + x % 4] * 0.6), 0, 2)]); c.fillRect(x, y, 1, 1); }
      for (let x = 2; x < L - 6; x += 24) { const l = Math.min(20, L - x - 3); c.fillStyle = css(t[0]); c.fillRect(x, y0 + 6, l, 1); c.fillRect(x, y0 + 6, 1, PIED - 14); c.fillStyle = css(t[3]); c.fillRect(x, H - 9, l, 1); c.fillRect(x + l - 1, y0 + 6, 1, PIED - 14); c.fillStyle = css(fonce(t[1], 0.86)); c.fillRect(x + 3, y0 + 9, l - 6, 1); }
      c.fillStyle = css(t[3]); c.fillRect(0, y0, L, 1); c.fillStyle = css(t[2]); c.fillRect(0, y0 + 1, L, 2); c.fillStyle = css(t[0]); c.fillRect(0, y0 + 3, L, 1); c.fillStyle = css(t[1]); c.fillRect(0, H - 6, L, 6); c.fillStyle = css(t[2]); c.fillRect(0, H - 6, L, 1);
    },
    plinthe(c, L, H, t) { c.fillStyle = css(t[1]); c.fillRect(0, H - 9, L, 9); c.fillStyle = css(t[3]); c.fillRect(0, H - 9, L, 1); c.fillStyle = css(t[0]); c.fillRect(0, H - 2, L, 2); },
    rien() {},
  };
  const LARGEUR_POTEAU = 8;
  /** Un poteau a un cote eclaire, un cote dans l'ombre, et l'ombre qu'il porte sur le mur. */
  function dresser(c, x, H, t) { c.fillStyle = 'rgba(20,10,20,.2)'; c.fillRect(x + 8, POUTRE, 3, H); c.fillStyle = css(t[1]); c.fillRect(x, 0, 8, H); c.fillStyle = css(t[2]); c.fillRect(x + 1, 0, 2, H); c.fillStyle = css(t[3]); c.fillRect(x, 0, 1, H); c.fillStyle = css(t[0]); c.fillRect(x + 7, 0, 1, H); c.fillStyle = css(fonce(t[1], 0.82)); for (let y = 12; y < H; y += 17) c.fillRect(x + 3 + (y % 3), y, 1, 9); }

  /** Le mur entier, sur l cases. tons : { haut, clair, bas } ; poteaux : leurs places, en cases ; vide, ni poteau ni poutre. */
  function peindre(l, { haut, clair, bas }, { peau = 'enduit', pied = 'panneaux', poteaux = [] } = {}) {
    const L = Math.round(l * P), H = Math.round(HAUT * P), t = bas.map(X.rvb), couleur = PEAUX[peau](X.rvb(haut), X.rvb(clair)), toile = X.creerToile(L, H), c = toile.getContext('2d', { willReadFrequently: true }), im = c.createImageData(L, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const coin = Math.min(x, L - 1 - x), ombre = Math.min(1, 0.72 + Math.max(0, y - POUTRE) / 16 * 0.28) * Math.min(1, 0.8 + coin / 14 * 0.2), k = (y * L + x) * 4, q = couleur(x, y); im.data[k] = q[0] * ombre; im.data[k + 1] = q[1] * ombre; im.data[k + 2] = q[2] * ombre; im.data[k + 3] = 255; } // sous la poutre et dans les coins, il fait plus sombre
    c.putImageData(im, 0, 0); PIEDS[pied](c, L, H, t); if (!poteaux.length) return toile; poteaux.forEach((x) => dresser(c, Math.min(Math.round(x * P), L - LARGEUR_POTEAU), H, t));
    c.fillStyle = css(t[1]); c.fillRect(0, 0, L, POUTRE); c.fillStyle = css(t[0]); c.fillRect(0, POUTRE - 1, L, 1); c.fillRect(0, 0, L, 1); c.fillStyle = css(t[2]); c.fillRect(0, POUTRE - 2, L, 1); for (let x = 5; x < L; x += 23) { c.fillStyle = css(t[0]); c.fillRect(x, 3 + (x % 3), 11, 1); } return toile;
  }

  /** Le mur d'une salle dessinee comme un lieu, vu dans js/hd/relief3d.js : huit cases sur huit, sans couture, le bas de l'image au sol. peau, pied : comme dans une piece ; travee : cases entre deux poteaux. */
  function cloison({ haut, clair, bas, peau = 'enduit', pied = 'panneaux', travee = 2 }) {
    const N = 256, ETAGE = 96, t = bas.map(X.rvb), couleur = PEAUX[peau](X.rvb(haut), X.rvb(clair)), toile = X.creerToile(N, N), c = toile.getContext('2d', { willReadFrequently: true }), im = c.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = (N - 1 - y) % ETAGE, k = (y * N + x) * 4, q = couleur(x, ETAGE - v), ombre = 0.82 + 0.18 * Math.min(1, (ETAGE - v) / 22); im.data[k] = q[0] * ombre; im.data[k + 1] = q[1] * ombre; im.data[k + 2] = q[2] * ombre; im.data[k + 3] = 255; } c.putImageData(im, 0, 0);
    for (let y0 = N - ETAGE; y0 > -ETAGE; y0 -= ETAGE) { c.save(); c.translate(0, y0); PIEDS[pied](c, N, ETAGE, t); for (let x = 0; travee && x < N; x += travee * P) dresser(c, x, ETAGE, t); if (travee) { c.fillStyle = css(t[1]); c.fillRect(0, 0, N, POUTRE); c.fillStyle = css(t[2]); c.fillRect(0, POUTRE - 2, N, 1); c.fillStyle = css(t[0]); c.fillRect(0, POUTRE - 1, N, 1); } c.restore(); }
    return toile;
  }

  // --- ce qu'on voit dehors --------------------------------------------------------------------------------------
  const FL = 96, FH = 58; // une fenetre, en pixels
  const ciel = (c, tons) => c.drawImage(X.peindre(FL, FH, tons, (u, v) => v, 0.9), 0, 0), pave = (c, t, x, y, l, h) => { c.fillStyle = t; c.fillRect(x, y, l, h); };
  const nuage = (c, x, y, l, t = '#ffffff') => { pave(c, t, x, y, l, 3); pave(c, t, x + 3, y - 2, l - 8, 2); pave(c, t, x + 6, y - 4, Math.max(2, l - 16), 2); };
  const mer = (c, y, tons) => { pave(c, tons[0], 0, y, FL, FH); pave(c, tons[1], 0, y, FL, 1); for (let i = 0; i < 22; i++) pave(c, tons[i % 3 ? 1 : 2], hasard(i, 1) * FL, y + 2 + hasard(i, 2) * (FH - y), 4 + hasard(i, 3) * 7, 1); };
  const bosse = (c, t, x0, x1, base, haut, k) => { c.fillStyle = t; for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); c.fillRect(x, base - Math.round(Math.sin(u * Math.PI) ** k * haut), 1, FH); } };
  const sapin = (c, x, y, h, a, b) => { for (let j = 0; j < h; j++) { const l = 1 + Math.floor((j % 5) * 0.8 + j * 0.35); pave(c, j % 5 > 3 ? b : a, x - l, y - h + j, l * 2 + 1, 1); } };
  /** Chaque dehors : son paysage, la couleur du jour qu'il envoie dans la piece, et sa force. */
  const DEHORS = {
    mer: { jour: '#ffeec2', force: 1, voir(c) { ciel(c, ['#7cc4ea', '#a4dcf2', '#d4f0f4', '#f4faee']); nuage(c, 8, 14, 26); nuage(c, 56, 10, 30); bosse(c, '#7fb0a0', 60, 92, 33, 7, 0.7); mer(c, 33, ['#3f9cbc', '#58b4cc', '#f2fbf4']); pave(c, '#f8f4e4', 24, 25, 1, 8); pave(c, '#f8f4e4', 25, 26, 4, 5); pave(c, '#7a5236', 21, 33, 9, 2); } },
    campagne: { jour: '#fff0be', force: 1, voir(c) { ciel(c, ['#86cce8', '#b0e0ee', '#e0f4ea', '#f8f8dc']); nuage(c, 20, 12, 30); bosse(c, '#a4c894', -10, 60, 38, 12, 1); bosse(c, '#7fae66', 34, 110, 40, 14, 1); bosse(c, '#5c9650', -20, 74, 50, 10, 1); [[12, 47], [70, 40], [82, 44]].forEach(([x, y]) => { pave(c, '#6a4a34', x, y - 5, 2, 6); pave(c, '#3f7a44', x - 5, y - 13, 12, 8); pave(c, '#68a454', x - 3, y - 15, 7, 5); }); } },
    neige: { jour: '#e2f0ff', force: 0.95, voir(c) { ciel(c, ['#8aa8c4', '#a8c2d8', '#cadcea', '#eef4f8']); bosse(c, '#b8cce0', -10, 58, 36, 20, 1.6); bosse(c, '#d4e2ee', 36, 112, 38, 24, 1.5); pave(c, '#f6fafc', 0, 42, FL, FH); [[10, 46, 16], [22, 50, 20], [66, 47, 18], [84, 50, 14]].forEach(([x, y, h]) => { sapin(c, x, y, h, '#2f5a54', '#e8f2f8'); }); for (let i = 0; i < 34; i++) pave(c, '#ffffff', hasard(i, 4) * FL, hasard(i, 5) * FH, 1, 1); } },
    desert: { jour: '#ffe0a0', force: 1.1, voir(c) { ciel(c, ['#7cb8dc', '#b8d8d8', '#f0e4b8', '#fce8b0']); bosse(c, '#e8bc78', -12, 66, 38, 10, 1); bosse(c, '#d8a45c', 30, 116, 44, 13, 1); bosse(c, '#c88c48', -30, 60, 54, 9, 1); pave(c, '#7a5638', 74, 22, 2, 14); [[68, 20], [71, 18], [76, 18], [78, 20]].forEach(([x, y]) => pave(c, '#5c8c44', x, y, 5, 2)); } },
    soir: { jour: '#ffb070', force: 1, voir(c) { ciel(c, ['#4a4a88', '#9a6090', '#ec8c6c', '#ffcc84']); nuage(c, 10, 18, 28, '#d47c80'); nuage(c, 58, 12, 26, '#a4688c'); mer(c, 36, ['#6a5a94', '#a8708c', '#ffd8a0']); pave(c, '#fff0b8', 43, 27, 10, 8); pave(c, '#fff0b8', 41, 29, 14, 6); pave(c, '#ffdca0', 44, 37, 8, 12); } },
    nuit: { jour: '#8ca8ff', force: 0.55, voir(c) { ciel(c, ['#0c1230', '#16204c', '#24346c', '#3c5490']); for (let i = 0; i < 26; i++) pave(c, i % 4 ? '#a8b8f0' : '#ffffff', hasard(i, 6) * FL, hasard(i, 7) * 32, 1, 1); pave(c, '#f4f4dc', 66, 9, 8, 10); pave(c, '#f4f4dc', 65, 11, 10, 6); mer(c, 38, ['#1c2c60', '#2c4484', '#c4d0f4']); } },
    orage: { jour: '#b4c4dc', force: 0.6, voir(c) { ciel(c, ['#2c3448', '#404c64', '#5c6c84', '#7c8ca0']); nuage(c, 0, 12, 44, '#4c586e'); nuage(c, 46, 16, 46, '#38425a'); mer(c, 38, ['#34465c', '#486078', '#9cb0c0']); c.fillStyle = '#a4b8cc'; for (let i = 0; i < 40; i++) c.fillRect(hasard(i, 8) * FL, hasard(i, 9) * FH, 1, 4); } },
    ciel: { jour: '#fff6dc', force: 1.1, voir(c) { ciel(c, ['#58b0ec', '#88ccf4', '#bce4f8', '#ecf8fc']); [[-6, 40, 60], [40, 44, 62], [4, 52, 90]].forEach(([x, y, l]) => { nuage(c, x, y, l); pave(c, '#ffffff', x, y, l, FH); pave(c, '#dcecf8', x + 4, y + 6, l - 14, 2); }); nuage(c, 58, 16, 24); } },
    fond: { jour: '#88e0f0', force: 0.8, voir(c) { ciel(c, ['#3c9cc8', '#2c80b4', '#20609c', '#184880']); c.fillStyle = '#7cc8e4'; [[14, 7], [40, 5], [70, 9]].forEach(([x, l]) => { for (let y = 0; y < 30; y++) c.fillRect(x + y * 0.4, y, l - y * 0.16, 1); }); [[22, 30, '#f4a860'], [50, 22, '#f4e078'], [64, 40, '#e87c8c']].forEach(([x, y, t]) => { pave(c, t, x, y, 7, 4); pave(c, t, x - 3, y + 1, 3, 2); pave(c, '#10203c', x + 5, y + 1, 1, 1); }); bosse(c, '#245078', -8, 50, 52, 8, 1); bosse(c, '#d06c84', 70, 90, 56, 12, 0.6); } },
    brume: { jour: '#b0a8d8', force: 0.6, voir(c) { ciel(c, ['#28243c', '#3c3654', '#5c5478', '#8c84a4']); pave(c, '#e4dcc4', 62, 10, 12, 14); pave(c, '#e4dcc4', 60, 12, 16, 10); bosse(c, '#3c3650', -10, 70, 44, 14, 1); bosse(c, '#2c263c', 30, 116, 52, 12, 1); c.strokeStyle = '#1c1628'; c.lineWidth = 2; c.beginPath(); [[20, 56, 22, 28], [22, 40, 12, 28], [21, 34, 32, 22], [28, 27, 36, 30]].forEach(([a, b, d, e]) => { c.moveTo(a, b); c.lineTo(d, e); }); c.stroke(); } },
    futur: { jour: '#f0fbff', force: 1.05, voir(c) { ciel(c, ['#8cd4f0', '#b4e8f4', '#e0f8f8', '#fcfff4']); [[4, 26, 24], [34, 18, 26], [66, 28, 26]].forEach(([x, y, l], i) => { const t = ['#f0b8c8', '#f8f8fc', '#a8dce4'][i]; pave(c, t, x, y, l, FH); pave(c, t, x + 3, y - 4, l - 6, 4); pave(c, t, x + 7, y - 7, l - 14, 3); pave(c, '#5cb4d0', x + 5, y + 6, l - 10, 3); pave(c, '#5cb4d0', x + 5, y + 14, l - 10, 3); }); } },
    jungle: { jour: '#f0f4a8', force: 0.9, voir(c) { ciel(c, ['#8cccc0', '#b4dcb4', '#dcecb4', '#f4f4c8']); bosse(c, '#7cb084', -20, 60, 30, 14, 1); bosse(c, '#6aa070', 40, 120, 34, 18, 1); for (let i = 0; i < 9; i++) { const x = i * 12 - 2, y = 30 + hasard(i, 11) * 10; pave(c, '#3c5c34', x + 4, y, 2, 30); for (let k = 0; k < 9; k++) pave(c, k % 3 ? '#3f7c3c' : '#6aa648', x - 3 + hasard(i, k) * 10, y - 7 + hasard(k, i) * 10, 7, 3); } pave(c, '#2c5830', 0, 52, FL, FH); for (let i = 0; i < 30; i++) pave(c, i % 2 ? '#4c8c40' : '#7cb450', i * 3.3, 48 + hasard(i, 12) * 5, 2, 8); } },
    gateau: { jour: '#ffd8e4', force: 1, voir(c) { ciel(c, ['#a4d8f0', '#c8e8f4', '#f4e4f0', '#ffe8e0']); nuage(c, 6, 12, 28, '#ffe4f0'); nuage(c, 60, 9, 26, '#fff4f8'); bosse(c, '#f4c4d4', -16, 60, 42, 14, 1); bosse(c, '#d8a0c0', 44, 120, 44, 12, 1); [[24, 20, 18, 30], [52, 28, 14, 22], [70, 16, 16, 34]].forEach(([x, y, l, h], i) => { pave(c, ['#f8e4c0', '#c88c60', '#f8f0e4'][i], x, y, l, h); pave(c, ['#e87c98', '#fff4e4', '#a45c3c'][i], x - 1, y - 3, l + 2, 5); [2, 7, 12].forEach((k) => pave(c, ['#e87c98', '#fff4e4', '#a45c3c'][i], x + k, y + 2, 2, 3 + k % 4)); pave(c, '#e83c54', x + l / 2 - 1, y - 6, 3, 3); }); pave(c, '#f4b8cc', 0, 50, FL, FH); } },
    cerisiers: { jour: '#ffe4d8', force: 0.95, voir(c) { ciel(c, ['#94c8e4', '#c0dcec', '#f0e0e4', '#fce8dc']); c.fillStyle = '#8c9cbc'; for (let y = 0; y < 22; y++) c.fillRect(56 - 3 - y * 1.3, 16 + y, 7 + y * 2.6, 1); pave(c, '#f4f8fc', 51, 16, 12, 2); pave(c, '#f4f8fc', 48, 18, 18, 2); bosse(c, '#7c9c80', -10, 106, 42, 6, 1); [[14, 34], [76, 38]].forEach(([x, y]) => { pave(c, '#5c4038', x, y, 3, 24); for (let k = 0; k < 26; k++) pave(c, ['#f8c4d4', '#f0a0bc', '#fce4ec'][k % 3], x - 13 + hasard(k, x) * 24, y - 14 + hasard(x, k) * 18, 5, 4); }); for (let i = 0; i < 16; i++) pave(c, '#fbd0dc', hasard(i, 13) * FL, hasard(i, 14) * FH, 2, 1); } },
    volcan: { jour: '#ffc48c', force: 0.95, voir(c) { ciel(c, ['#7c5c74', '#b07c74', '#e4a470', '#f8d090']); c.fillStyle = '#4c3444'; for (let y = 0; y < 34; y++) c.fillRect(48 - 7 - y * 0.95, 20 + y, 14 + y * 1.9, 1); pave(c, '#ff9c4c', 42, 20, 12, 2); pave(c, '#ffd078', 47, 20, 2, 12); nuage(c, 38, 12, 24, '#8c6c78'); } },
  };

  // --- les fenetres ------------------------------------------------------------------------------------------------
  /** Les baies de chaque forme : [x, y, largeur, hauteur, rayon du haut], et les barres : [en largeur, en hauteur]. rond : un hublot. */
  const FORMES = {
    bois: { baies: [[15, 7, 31, 42, 0], [50, 7, 31, 42, 0]], barres: [1, 2], rideaux: true, appui: true },
    doree: { baies: [[17, 3, 28, 47, 14], [51, 3, 28, 47, 14]], barres: [1, 3], rideaux: true, appui: true, cadre: ['#6c4818', '#b88434', '#e8bc5c', '#fff0a8'] },
    ogive: { baies: [[9, 3, 22, 48, 11], [37, 1, 22, 50, 11], [65, 3, 22, 48, 11]], barres: [1, 4], appui: true, cadre: ['#2c2834', '#4c4858', '#74707f', '#a09cac'] },
    hublot: { baies: [[5, 10, 36, 36, 18], [55, 10, 36, 36, 18]], barres: [0, 0], rond: true, cadre: ['#5a3a1a', '#9c6c2c', '#d9a24a', '#ffe08c'] },
    shoji: { baies: [[5, 5, 27, 46, 0], [35, 5, 27, 46, 0], [65, 5, 27, 46, 0]], barres: [2, 4], papier: true, cadre: ['#2c1c18', '#4c3024', '#6c4834', '#8c6448'] },
    fente: { baies: [[20, 8, 11, 42, 5], [43, 8, 11, 42, 5], [66, 8, 11, 42, 5]], barres: [0, 0], cadre: ['#34323c', '#54525c', '#7c7a84', '#a4a2ac'] },
    ronde: { baies: [[27, 5, 44, 44, 22]], barres: [1, 1], rond: true, rideaux: true, cadre: ['#5c3a24', '#8a5a38', '#b8804c', '#e4b478'] },
    egg: { baies: [[8, 9, 80, 38, 16]], barres: [0, 0], rond: false, cadre: ['#5c7484', '#a4bcc8', '#dcecf0', '#ffffff'] },
  };
  /** Le pixel (x, y) est-il dans la baie, agrandie de m ? */
  function dansBaie([bx, by, l, h, r], rond, x, y, m = 0) {
    const u = x - bx + m, v = y - by + m, L = l + m * 2, H = h + m * 2, R = r + m; if (u < 0 || v < 0 || u >= L || v >= H) return false; if (!r) return true; const cx = u < R ? R - 0.5 : u >= L - R ? L - R - 0.5 : u;
    if (v < R) return Math.hypot(u - cx, v - R + 0.5) <= R; return !rond || v < H - R || Math.hypot(u - cx, v - (H - R - 0.5)) <= R;
  }
  const RIDEAUX = [['#8c3430', '#b8483c', '#dc6c50'], ['#d8c8a0', '#efe4c4', '#fff8e0'], ['#2c5c78', '#3f7f9c', '#68a8bc'], ['#5c6c38', '#80904c', '#a8b46c'], ['#6c3c6c', '#94588c', '#bc80ac']];
  /** Le vitrage, tres clair : c'est lui la lumiere. */
  function vitrage(forme, dehors) {
    const { baies, rond, papier } = FORMES[forme]; return X.sprite(FL, FH, (c) => {
      const vue = X.creerToile(FL, FH), v = vue.getContext('2d', { willReadFrequently: true }); if (papier) { ciel(v, ['#fff6dc', '#fbeecb', '#f4e2b8']); bosse(v, '#d8cc9c', 8, 60, 58, 30, 0.8); } else DEHORS[dehors].voir(v);
      baies.forEach((b) => { for (let y = 0; y < FH; y++) for (let x = 0; x < FL; x++) if (dansBaie(b, rond, x, y)) c.drawImage(vue, x, y, 1, 1, x, y, 1, 1); if (papier) return; c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 4; k < b[3] - 8; k++) { const x = b[0] + b[2] - 6 - Math.round(k * 0.5); if (k < 16 && dansBaie(b, rond, x, b[1] + k + 3)) { c.fillRect(x, b[1] + k + 3, 2, 1); c.fillRect(x - 4, b[1] + k + 3, 1, 1); } } });
    });
  }
  /** Ce qui l'entoure : cadre, barreaux, appui, rideaux. */
  function encadrement(forme, tons, rideau) {
    const F = FORMES[forme], t = F.cadre || tons; return X.sprite(FL, FH, (c) => {
      F.baies.forEach((b) => { for (let y = 0; y < FH; y++) for (let x = 0; x < FL; x++) { if (!dansBaie(b, F.rond, x, y, 4) || dansBaie(b, F.rond, x, y)) continue; const bord = !dansBaie(b, F.rond, x, y, 3), pres = dansBaie(b, F.rond, x, y, 1); c.fillStyle = bord ? t[0] : pres ? t[0] : y < b[1] || x < b[0] ? t[2] : t[1]; c.fillRect(x, y, 1, 1); }
        const [nx, ny] = F.barres, [bx, by, l, h] = b; for (let i = 1; i <= nx; i++) { const x = Math.round(bx + l * i / (nx + 1)) - 1; for (let y = by; y < by + h; y++) if (dansBaie(b, F.rond, x, y)) { pave(c, t[1], x, y, 1, 1); pave(c, t[2], x + 1, y, 1, 1); } } for (let i = 1; i <= ny; i++) { const y = Math.round(by + h * i / (ny + 1)) - 1; for (let x = bx; x < bx + l; x++) if (dansBaie(b, F.rond, x, y)) { pave(c, t[2], x, y, 1, 1); pave(c, t[0], x, y + 1, 1, 1); } }
        if (F.rond && !F.rideaux) [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([i, j]) => pave(c, t[3], bx + l / 2 + i * (l / 2 + 2) - 1, by + h / 2 + j * (h / 2 + 2) - 1, 2, 2)); });
      if (F.appui) { pave(c, t[0], 6, 54, FL - 12, 4); pave(c, t[2], 6, 53, FL - 12, 2); pave(c, t[3] || t[2], 6, 53, FL - 12, 1); }
      if (F.rideaux && rideau) { const long = 50; [0, 1].forEach((d) => { for (let y = 2; y < long; y++) { const serre = y < 32 ? 1 - (y / 32) ** 2 * 0.55 : 0.45 + (y - 32) / 18 * 0.3, l = Math.round(17 * serre); for (let i = 0; i < l; i++) pave(c, rideau[Math.floor(i / l * 6 + (y % 7 === 0 ? 1 : 0)) % 3], d ? FL - 3 - i : 2 + i, y, 1, 1); } pave(c, rideau[0], d ? FL - 13 : 3, 32, 10, 2); }); pave(c, t[0], 0, 0, FL, 1); pave(c, t[2], 0, 1, FL, 2); pave(c, t[3] || t[2], 0, 0, 3, 4); pave(c, t[3] || t[2], FL - 3, 0, 3, 4); }
    });
  }

  // --- le jour qui entre ------------------------------------------------------------------------------------------------
  const SOL = { proche: 0.35, loin: 3.1, glisse: 0.85, large: 0.24 }, FORCE = { tache: 0.72, rayon: 0.085 }, ECLAIRER = { blending: 5, blendSrc: 208, blendDst: 201, premultipliedAlpha: true }; // SOL : ou tombe la tache de jour, en cases depuis le mur ; glisse : de combien elle part de cote ; large : elle s'ouvre un peu ; ECLAIRER : le sol garde sa couleur, il devient seulement plus clair (melange « a facon » : la tache fois le sol, plus le sol)
  /** La forme de la tache : les baies, vues de biais. */
  const ombreDeBaies = (forme) => { const { baies, rond, barres: [nx, ny] } = FORMES[forme]; return X.sprite(FL, FH, (c) => { c.fillStyle = '#ffffff'; baies.forEach((b) => { for (let y = 0; y < FH; y++) for (let x = 0; x < FL; x++) { if (!dansBaie(b, rond, x, y, 1)) continue; const u = (x - b[0]) / b[2] * (nx + 1), v = (y - b[1]) / b[3] * (ny + 1); if ((nx && Math.abs(u - Math.round(u)) < 0.05 && Math.round(u) % (nx + 1)) || (ny && Math.abs(v - Math.round(v)) < 0.05 && Math.round(v) % (ny + 1))) continue; if ((!dansBaie(b, rond, x, y, -1)) && (x + y) % 2) continue; c.fillRect(x, y, 1, 1); } }); }); };
  const voile = (cle, couleur, force, map, plus = {}) => K.materiau('jour' + cle, () => new T.MeshBasicMaterial({ map, color: new T.Color(couleur).multiplyScalar(force), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, ...plus }));
  /** Un carre de quatre coins, dans l'ordre de l'image : haut gauche, haut droite, bas gauche, bas droite. */
  function carre(cle, coins) { return K.geo(cle, () => { const g = new T.PlaneGeometry(1, 1); coins.forEach((p, i) => g.attributes.position.setXYZ(i, ...p)); g.computeVertexNormals(); return g; }); }
  /** La tache au sol, et le rai de poussiere entre elle et la vitre. */
  function jour(forme, dehors, pale) {
    const D = DEHORS[dehors], l = FL / P / 2, { proche, loin, glisse, large } = SOL, g = new T.Group(), a = [[-l + glisse * 0.35, 0.024, proche], [l + glisse * 0.35, 0.024, proche], [-l - large + glisse, 0.024, loin], [l + large + glisse, 0.024, loin]];
    const tache = new T.Mesh(carre('tachejour', a), voile(`t${forme}${dehors}${pale ? 'p' : ''}`, D.jour, D.force * FORCE.tache * (pale ? 0.5 : 1), X.texture('baies' + forme, () => ombreDeBaies(forme), { repete: false }), ECLAIRER));
    const rai = new T.Mesh(carre('raijour', [[-l * 0.8, 2.5, MUR + 0.12], [l * 0.8, 2.5, MUR + 0.12], [-l - large + glisse, 0.03, loin - 0.2], [l + large + glisse, 0.03, loin - 0.2]]), voile(`r${dehors}`, D.jour, D.force * FORCE.rayon, X.texture('raijour', () => { const t = X.creerToile(48, 32), c = t.getContext('2d'); for (let x = 0; x < 48; x++) for (let y = 0; y < 32; y++) { const bord = Math.min(1, Math.min(x, 47 - x) / 9), a = (0.55 + 0.45 * Math.sin(x * 0.8) * Math.sin(x * 0.31)) * bord * (1 - y / 32) ** 0.8; c.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; c.fillRect(x, y, 1, 1); } return t; }, { repete: false })));
    [tache, rai].forEach((m) => { m.castShadow = m.receiveShadow = false; g.add(m); }); g.userData.sansPhoto = true; return g; // une photo garde la fenetre, pas son rai
  }

  // --- les fenetres et les murs, tels qu'on les pose ----------------------------------------------------------------------
  const BOIS = ['#4a3224', '#6a4a32', '#8a6343', '#aa7f56'], PORTEE = 5; // BOIS : celui d'une fenetre qui n'en dit rien ; PORTEE : force de la lampe qu'elle fait
  /** Une fenetre de trois cases, au mur du fond : voir js/tenues.js. */
  function fenetre({ forme = 'bois', dehors = 'mer', rideau = 1, tons = BOIS, pale = false } = {}) {
    const r = RIDEAUX[rideau % RIDEAUX.length], D = DEHORS[dehors], cle = `${forme}${dehors}`, nom = cle + r[1] + tons[1], plan = K.geo('fenetreP', () => { const g = new T.PlaneGeometry(FL / P, FH / P); g.translate(0, FH / P / 2, 0); return g; });
    const vitre = new T.Mesh(plan, K.materiau('vitre' + cle, () => new T.MeshBasicMaterial({ map: X.texture('vitre' + cle, () => vitrage(forme, dehors), { repete: false }), alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(0.8 + D.force * 0.35) })));
    const cadre = new T.Mesh(plan, K.materiau('cadre' + nom, () => { const map = X.texture('cadre' + nom, () => encadrement(forme, tons, r), { repete: false }); return new T.MeshLambertMaterial({ map, alphaTest: 0.5, emissive: '#ffffff', emissiveIntensity: 0.1, emissiveMap: map }); }));
    vitre.position.set(0, APPUI, MUR + 0.05); cadre.position.set(0, APPUI, MUR + 0.09); const g = K.groupe(vitre, cadre, jour(forme, dehors, pale)); g.userData.lampe = [0, 1.5, 0.7, D.jour, PORTEE * D.force]; return g;
  }

  const DEFAUT = { cle: 'nu', peau: 'enduit', pied: 'panneaux', accroches: [] }, COTES = { fond: [0, 0.14], gauche: [2, 0.36], droite: [4, 0.36] }, JEU = 5; // COTES : ou chaque mur commence dans la liste des accroches, et la part de travees laissees nues ; JEU : ecart avec un poteau, en pixels
  /** Ou se dressent les poteaux : un toutes les trois cases, jamais devant une fenetre ou un meuble. */
  const dresserEn = (l, prises) => [...new Set([...Array.from({ length: Math.floor(l / TRAVEE) + 1 }, (_, i) => i * TRAVEE), l])].filter((x) => !prises.some(([a, b]) => x > a && x < b));
  /** Une accroche au plus par travee libre : { nom, x }, en pixels. */
  function disposer(l, prises, poteaux, noms, graine, vide) {
    if (!noms.length) return []; const bornes = [...new Set([0, l, ...poteaux, ...prises.flat()])].filter((x) => x >= 0 && x <= l).sort((a, b) => a - b), faites = []; let k = 0;
    bornes.slice(0, -1).forEach((a, i) => {
      const b = bornes[i + 1]; if (prises.some(([x0, x1]) => a >= x0 && a < x1) || hasard(a, graine) < vide) return; const x0 = a * P + (poteaux.includes(a) ? LARGEUR_POTEAU : 0) + JEU, large = b * P - (b === l ? LARGEUR_POTEAU : 0) - JEU - x0;
      const n = noms.findIndex((_, j) => ACCROCHES.LISTE[noms[(k + j) % noms.length]].l <= large); if (n < 0) return; const nom = noms[(k + n) % noms.length]; k += n + 1; faites.push({ nom, x: x0 + (large - ACCROCHES.LISTE[nom].l) / 2 });
    }); return faites;
  }
  /** Comment un mur est tenu : sa longueur, ses poteaux, et ce qu'on y a accroche : { nom, x, graine }. cote : 'fond', 'gauche' ou 'droite'. */
  function garnir(lue, a, cote) {
    const habit = a.habit || DEFAUT, fond = cote === 'fond', l = fond ? lue.l : lue.h, prises = fond ? TENUES.prises(lue) : [], poteaux = habit.poteaux === false ? [] : dresserEn(l, prises), [debut, vide] = COTES[cote];
    const graine = [...habit.cle].reduce((n, q) => (n * 31 + q.charCodeAt(0)) % 9973, debut), noms = habit.accroches.map((_, i, t) => t[(i + debut) % t.length]); return { habit, l, poteaux, choses: disposer(l, prises, poteaux, noms, graine, vide).map((q, i) => ({ ...q, graine: graine + i * 5 })) };
  }
  /** Un mur entier, avec ce qu'on y a accroche. lue : le plan de la piece ; a : son ambiance. */
  function peindreMur(lue, a, cote = 'fond') { const { habit, l, poteaux, choses } = garnir(lue, a, cote), toile = peindre(l, a.murs, { ...habit, poteaux }), c = toile.getContext('2d'); choses.forEach(({ nom, x, graine }) => ACCROCHES.poser(c, nom, x, POUTRE, graine)); return toile; }
  /** Les avis de recherche d'un mur : de vrais visages, poses par-dessus la peinture, plus fins qu'elle. */
  const placarder = (lue, a, cote) => garnir(lue, a, cote).choses.filter(({ nom }) => nom === 'avis').map(({ x, graine }) => { const q = PORTRAITS3D.placarder(graine), { l, h, y } = ACCROCHES.LISTE.avis; q.position.set((x + l / 2) / P - (cote === 'fond' ? lue.l : lue.h) / 2, HAUT - (POUTRE + y + h) / P, 0.02); return q; });
  /** Les trois murs d'une piece, et la poutre qui les coiffe. Sans ombre : le plafond est ouvert. */
  function murer(R, a, nom) {
    const { l, h } = R.lue, g = new T.Group(), cle = 'mur' + (a.habit ? a.habit.cle : nom), pan = (cote, long, x, z, ry) => { const m = new T.Mesh(K.geo(`mur${long}`, () => { const q = new T.PlaneGeometry(long, HAUT); q.translate(0, HAUT / 2, 0); return q; }), K.matiere(cle + cote + long, () => peindreMur(R.lue, a, cote))); m.position.set(x, 0, z); m.rotation.y = ry; m.receiveShadow = true; placarder(R.lue, a, cote).forEach((q) => m.add(q)); g.add(m); };
    pan('fond', l, 0, -h / 2, 0); pan('gauche', h, -l / 2, 0, Math.PI / 2); pan('droite', h, l / 2, 0, -Math.PI / 2); const s = K.couleur(a.murs.bas[0]); [K.bloc(l + 0.5, 0.2, 0.3, s, 0, HAUT, -h / 2 - 0.1), K.bloc(0.3, 0.2, h + 0.1, s, -l / 2 - 0.12, HAUT), K.bloc(0.3, 0.2, h + 0.1, s, l / 2 + 0.12, HAUT)].forEach((b) => { b.castShadow = false; g.add(b); }); return g;
  }

  return { HAUT, PEAUX, PIEDS, DEHORS, FORMES, RIDEAUX, peindre, cloison, peindreMur, disposer, dresserEn, murer, fenetre };
})(THREE, TEXTURES, KIT, ACCROCHES, TENUES, PORTRAITS3D);
