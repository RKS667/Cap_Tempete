// La mer et le ciel des scenes animees, en gros pixels : un ciel trame, des nuages en volume, une houle en perspective, le soleil qui se brise dessus.
// Tout est peint dans une petite image, agrandie sans lissage : ses pixels ont la taille de ceux des personnages. Une couleur s'ecrit [r, v, b].
var MARINE = (function () {
  'use strict';

  const L = 1280, H = 720, PX = 3, l = Math.ceil(L / PX), h = H / PX, HORIZON = 0.56, FOND = 0.44, LARGE = 760, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), trame = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const rvb = (t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)), meler = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), nombre = ([r, v, b]) => (255 << 24 | Math.round(b) << 16 | Math.round(v) << 8 | Math.round(r)) >>> 0;
  /** ciel : du haut jusqu'a l'horizon. nuage : de l'ombre a la lumiere. mer : au loin, tout pres, creux, crete. astre : [x, hauteur au-dessus de l'horizon, rayon, couleur, halo]. jour, ombre : la lumiere que prennent les bateaux. */
  const CIELS = {
    mer: { ciel: ['#2f7fd0', '#4fa4e2', '#86c8ee', '#c8ecf4'], nuage: ['#8fb4d8', '#bcd8ec', '#e8f4fa', '#ffffff'], mer: ['#5fb8d8', '#1a6ea8', '#0c4a80', '#9be4ee'], ecume: '#f4fdff', eclat: '#ffffff', astre: [0.8, 0.5, 0, '#ffffff', 0.25], jour: [255, 244, 214, 0.1], ombre: [20, 60, 120, 0.16], nuages: 9, mouettes: 4 },
    aube: { ciel: ['#34346e', '#6a559c', '#c4749a', '#f4a37c', '#ffdc9a'], nuage: ['#6b4f8c', '#b8668e', '#f09a80', '#ffe2a8'], mer: ['#f0a184', '#35538e', '#1f2f66', '#f6b08a'], ecume: '#ffe9cf', eclat: '#fff0b4', astre: [0.75, 0.035, 25, '#fff4c4', 1], jour: [255, 176, 92, 0.34], ombre: [44, 34, 104, 0.4], nuages: 11, mouettes: 5, lampe: 0.4 },
    soir: { ciel: ['#221d4a', '#5a2f6c', '#b8455c', '#f07a48', '#ffc060'], nuage: ['#452a5e', '#8c3c62', '#dc6650', '#ffb866'], mer: ['#e07a50', '#432c66', '#221844', '#f59a5c'], ecume: '#ffd9b0', eclat: '#ffe08a', astre: [0.72, 0.05, 28, '#ffe48c', 1], jour: [255, 138, 62, 0.36], ombre: [38, 20, 74, 0.44], nuages: 10, mouettes: 3, lampe: 0.9 },
    nuit: { ciel: ['#060a22', '#0e1a44', '#1c3468', '#3a5c94'], nuage: ['#141f48', '#22386c', '#3c5890', '#7f9cc8'], mer: ['#33548c', '#0c1a40', '#060d26', '#5c82bc'], ecume: '#c8dcf6', eclat: '#eaf4ff', astre: [0.74, 0.3, 17, '#f2f6ff', 0.5], jour: [150, 185, 255, 0.16], ombre: [6, 10, 40, 0.5], nuages: 7, mouettes: 0, etoiles: 130, lampe: 1 },
    tempete: { ciel: ['#0e131c', '#1c2632', '#33424f', '#586a74'], nuage: ['#121820', '#202b36', '#33414d', '#566772'], mer: ['#4c626e', '#14242f', '#0a141c', '#7e98a2'], ecume: '#dfeaee', eclat: '#8ea6b0', astre: null, jour: [150, 175, 190, 0.1], ombre: [8, 14, 24, 0.46], nuages: 20, mouettes: 0, houle: 1.7, lampe: 1 },
  };

  // --- ce qui ne se peint qu'une fois ------------------------------------------------------------
  const toile = (x, y) => { const c = document.createElement('canvas'); c.width = x; c.height = y; return c; }, faits = new Map();
  /** Le degrade du ciel, trame, et le halo du soleil. Le bas de l'image est l'horizon. */
  function peindreCiel(P) {
    const c = toile(LARGE, h), g = c.getContext('2d'), d = g.createImageData(LARGE, h), px = new Uint32Array(d.data.buffer), tons = P.ciel.map(rvb), ax = P.astre && P.astre[0] * l + (LARGE - l) / 2, ay = P.astre && h - P.astre[1] * h, lueur = P.astre && rvb(P.astre[3]), haut = h * 0.62;
    for (let y = 0; y < h; y++) for (let x = 0; x < LARGE; x++) {
      const p = borne((y - (h - haut)) / haut) * (tons.length - 1), t = trame(x, y), k = Math.min(tons.length - 2, Math.floor(p)), q = Math.floor((p - k) * 6 + t) / 6; let ton = meler(tons[k], tons[k + 1], Math.min(1, q));
      if (P.astre) { const r = Math.hypot(x - ax, (y - ay) * 1.15), f = Math.floor(P.astre[4] * 0.72 * Math.max(0, 1 - r / 150) ** 2 * 8 + t) / 8; if (P.astre[2] && r < P.astre[2]) ton = lueur; else if (f > 0) ton = meler(ton, lueur, f); } px[y * LARGE + x] = nombre(ton);
    }
    g.putImageData(d, 0, 0); if (P.etoiles) for (let k = 0; k < P.etoiles; k++) { g.globalAlpha = 0.35 + 0.65 * hasard(k + 3); g.fillStyle = '#f2f6ff'; g.fillRect(Math.floor(hasard(k) * LARGE), Math.floor(hasard(k + 500) * h * 0.86), 1, 1); } return c;
  }
  /** Une bande de nuages qui se referme sur elle-meme. Chaque nuage est un tas de boules eclairees par le soleil. proche : gros et hauts ; sinon petits, poses sur l'horizon. */
  function peindreNuages(P, proche) {
    const g = toile(LARGE, h), c = g.getContext('2d'), d = c.createImageData(LARGE, h), px = new Uint32Array(d.data.buffer), tons = P.nuage.map((t) => nombre(rvb(t))), bas = P.astre ? P.astre[1] < 0.2 : false, jour = bas ? [0.42, 0.5, 0.6] : [0.3, -0.72, 0.62], n = proche ? P.nuages : P.nuages + 5, graine = proche ? 40 : 900;
    for (let k = 0; k < n; k++) {
      const X = (k + hasard(graine + k) * 0.8) / n * LARGE, Y = proche ? h * (0.36 + 0.36 * hasard(graine + k + 50)) : h * (0.84 + 0.12 * hasard(graine + k + 50)), G = proche ? 10 + 15 * hasard(graine + k + 90) : 4 + 5 * hasard(graine + k + 90), nb = 20 + Math.floor(hasard(graine + k + 130) * 12), dos = 0.3 * (hasard(graine + k + 170) * 2 - 1), boules = Array.from({ length: nb }, (_, i) => { const d = (n) => hasard(graine + k * 97 + i * 7 + n), q = d(1) * 2 - 1, bosse = Math.max(0, 1 - ((q - dos) / 1.05) ** 2), r = G * (0.24 + 0.34 * bosse * (0.5 + d(2))); return [X + q * G * 2.9, Y - r * 0.6 - d(3) * bosse * G * 1.25, r]; }), x0 = Math.floor(X - G * 4.4), x1 = Math.ceil(X + G * 4.4);
      for (let y = Math.max(0, Math.floor(Y - G * 2.2)); y <= Math.min(h - 1, Y + G * 0.3); y++) for (let x = x0; x <= x1; x++) {
        let mieux = -1, lum = 0; for (const [bx, by, r] of boules) { const u = (x - bx) / r, v = (y - by) / r, w = 1 - u * u - v * v; if (w <= 0) continue; const z = Math.sqrt(w) * r; if (z > mieux) { mieux = z; lum = 0.62 * (u * jour[0] + v * jour[1] + Math.sqrt(w) * jour[2]) + 0.5 * ((x - X) / (G * 3) * jour[0] + (y - Y + G * 0.6) / G * jour[1]); } } if (mieux < 0) continue;
        const ton = borne((lum * 0.9 + 0.34) * 4 + (trame(x, y) - 0.5) * 0.7, 0, 3.99); px[y * LARGE + ((x % LARGE) + LARGE) % LARGE] = tons[Math.floor(ton)];
      }
    }
    c.putImageData(d, 0, 0); return g;
  }
  /** Les teintes de l'eau : seize distances, douze hauteurs de vague. */
  function teindreMer(P) { const [loin, pres, creux, crete] = P.mer.map(rvb), t = new Uint32Array(16 * 12); for (let k = 0; k < 16; k++) { const base = meler(loin, pres, Math.pow(k / 15, 0.5)); for (let i = 0; i < 12; i++) { const q = i / 11 * 2 - 1; t[k * 12 + i] = nombre(q < 0 ? meler(base, creux, -q * (0.35 + 0.5 * k / 15)) : meler(base, crete, q * (0.75 - 0.25 * k / 15))); } } return t; }
  const preparer = (nom) => { if (!faits.has(nom)) { const P = CIELS[nom]; faits.set(nom, { P, ciel: peindreCiel(P), loin: peindreNuages(P, false), pres: peindreNuages(P, true), eau: teindreMer(P), ecume: nombre(rvb(P.ecume)), eclat: nombre(rvb(P.eclat)) }); } return faits.get(nom); };

  // --- la houle --------------------------------------------------------------------------------------
  const TABLE = 2048, SINUS = Float32Array.from({ length: TABLE }, (_, k) => Math.sin(k / TABLE * Math.PI * 2)), TOUR = TABLE / (Math.PI * 2), sin = (v) => SINUS[(v * TOUR) & (TABLE - 1)];
  /** L'eau, ligne par ligne : plus on descend, plus elle est proche. hy : la ligne d'horizon. vogue : de combien le bateau a avance. */
  function peindreEau(px, F, cam, hy, t, vogue) {
    const { P, eau, ecume, eclat } = F, force = P.houle || 1, ax = P.astre ? l / 2 + (P.astre[0] - 0.5 - (cam.x - 0.5) * 0.35) * l : 0, pan = (cam.x - 0.5) * l, reflet = P.astre ? P.astre[4] : 0;
    for (let j = Math.max(0, hy); j < h; j++) {
      const s = (j - hy + 0.6) / (h * FOND * cam.zoom), z = 1 / (s + 0.035), Z = z * 1.7, net = borne(s * 9), fin = borne(s * 3.4 - 0.15), rang = Math.min(15, Math.floor(borne(s) * 15.99)) * 12, a1 = Z * 2.3 + t * 0.9, a2 = Z * 3.9 + t * 1.35, a3 = Z * 1.6 - t * 1.05, rides = Math.log(z) * 46, a4 = rides + t * 2.6, b1 = rides * 2.1 + t * 3.1, b2 = rides * 1.5 - t * 2.2, large = 4 + 74 * Math.pow(s * cam.zoom, 0.8), pas = z * 0.021 / cam.zoom;
      for (let i = 0, X = (-l / 2 + pan * cam.zoom) * pas + vogue; i < l; i++, X += pas) {
        const c1 = sin(X * 1.3 + a1), c2 = sin(a2 - X * 2.3), v = (0.95 - 1.7 * (c1 < 0 ? -c1 : c1) + 0.75 * c2) * net * 0.8 + (sin(X * 5.1 + a3) * 0.34 + sin(X * 13 + a4) * sin(X * 3.1 - a3) * 0.62) * fin, haut = v * force, d = trame(i, j); let k = Math.floor(5.2 + haut * 2.5 + d * 1.6 + (1 - net) * (hasardLigne(i, j, t) - 0.5) * 3); k = k < 0 ? 0 : k > 11 ? 11 : k; let ton = eau[rang + k];
        if (reflet) { const e = 1 - Math.abs(i - ax) / large; if (e > 0 && sin(X * 17 + b1 + haut * 2.3) + sin(b2 - X * 12 + haut * 3.1) > 1.55 - (e * 1.9 + 0.2) * reflet) ton = eclat; }
        if (haut > 1.42 + 0.3 * d && s > 0.12) ton = ecume; px[j * l + i] = ton;
      }
    }
  }
  /** Tout au loin, la houle est trop serree pour etre dessinee : de petits traits qui scintillent. */
  const hasardLigne = (i, j, t) => SINUS[((i >> 2) * 397 + j * 911 + Math.floor(t * 3) * 131) & (TABLE - 1)] * 0.5 + 0.5;

  /** Une mouette : deux ailes qui battent. */
  function peindreMouettes(c, P, cam, hy, ms) { c.fillStyle = P.nuage[3]; for (let k = 0; k < P.mouettes; k++) { const x = Math.round(((hasard(k + 7) * 1.4 + ms * 0.000016 * (1 + hasard(k))) % 1.4 - 0.2 - (cam.x - 0.5) * 0.5) * l), y = Math.round(hy - h * (0.12 + 0.3 * hasard(k + 21)) + Math.sin(ms / 900 + k * 2) * 3), a = Math.round(Math.sin(ms / 170 + k * 1.7) * 2), g = hasard(k + 33) > 0.5 ? 4 : 3; c.fillRect(x, y, 2, 1); for (let i = 1; i <= g; i++) { const dy = Math.round(-a * Math.min(i, 2) / 2 + (i > 2 ? 1 : 0)); c.fillRect(x - i, y + dy, 1, 1); c.fillRect(x + 1 + i, y + dy, 1, 1); } } }

  let petite = null, eauPx = null, image = null;
  /** Peint tout le decor dans c (L x H). ms : l'heure ; figee, la mer ne bouge plus. */
  function peindre(c, nom, cam, ms) {
    const F = preparer(nom), { P } = F, hy = Math.round((H / 2 + (HORIZON - cam.y) * H * cam.zoom) / PX), t = ms / 1000; if (!petite) { petite = toile(l, h); image = petite.getContext('2d').createImageData(l, h); eauPx = new Uint32Array(image.data.buffer); } const g = petite.getContext('2d'), decale = (part) => Math.round(-(LARGE - l) / 2 - (cam.x - 0.5) * l * part);
    if (hy < h) { peindreEau(eauPx, F, cam, hy, t, t * 0.32); g.putImageData(image, 0, 0, 0, Math.max(0, hy), l, h - Math.max(0, hy)); }
    if (hy > 0) { g.save(); g.beginPath(); g.rect(0, 0, l, hy); g.clip(); g.drawImage(F.ciel, decale(0.35), hy - h); [[F.loin, 0.4, 1.1], [F.pres, 0.55, 2.6]].forEach(([im, part, vite]) => { const x = ((decale(part) - Math.round(t * vite)) % LARGE + LARGE) % LARGE; g.drawImage(im, x - LARGE, hy - h); if (x < l) g.drawImage(im, x, hy - h); }); peindreMouettes(g, P, cam, hy, ms); g.restore(); }
    c.imageSmoothingEnabled = false; c.drawImage(petite, 0, 0, l * PX, H); c.imageSmoothingEnabled = true;
  }

  // --- un bateau pose sur l'eau -------------------------------------------------------------------------
  let calque = null;
  /** Une image vide de la taille de l'ecran, ou dessiner un bateau et ceux qu'il porte. */
  const vider = () => { if (!calque) calque = toile(L, H); const c = calque.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, L, H); return c; };
  /** La lumiere du ciel sur le bateau : chaude du cote du soleil, froide de l'autre. */
  function eclairer(P, x, large) { const c = calque.getContext('2d'), g = c.createLinearGradient(x + large * 0.6, H * 0.2, x - large * 0.7, H * 0.8), ton = ([r, v, b, a], k = 1) => `rgba(${r},${v},${b},${a * k})`; g.addColorStop(0, ton(P.jour)); g.addColorStop(0.42, ton(P.jour, 0.25)); g.addColorStop(0.55, ton(P.ombre, 0.3)); g.addColorStop(1, ton(P.ombre)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, L, H); c.globalCompositeOperation = 'source-over'; }
  /** Le reflet : le bateau retourne sous sa ligne d'eau, par tranches qui ondulent. */
  function refleter(c, x, y, large, haut, ms) { const x0 = Math.max(0, Math.floor(x - large)), x1 = Math.min(L, Math.ceil(x + large)); if (x1 <= x0) return; c.save(); for (let d = 0; d < haut; d += PX) { const sy = y - d * 1.25 - PX; if (sy < 0 || y + d > H) break; c.globalAlpha = 0.42 * (1 - d / haut) ** 1.3; const o = Math.round(Math.sin(d * 0.14 - ms / 260) * (1 + d * 0.045) / PX * 1.6) * PX; c.drawImage(calque, x0, sy, x1 - x0, PX, x0 + o, y + d, x1 - x0, PX); } c.restore(); }
  /** L'ecume le long de la coque, la vague de proue, et le sillage. ligne : la ligne d'eau, de la poupe a la proue, a l'ecran. p : un pixel de la planche. */
  function ecumer(c, P, ligne, p, ms, sens = 1) {
    const [r, v, b] = rvb(P.ecume), [px, py] = ligne[0], [qx, qy] = ligne[ligne.length - 1], long = Math.abs(qx - px), pas = Math.max(PX, p), t = ms / 1000, trait = (x, y, la, ha, a) => { if (a <= 0.03) return; c.fillStyle = `rgba(${r},${v},${b},${Math.min(1, a)})`; c.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, la, ha); }, bruit = (k) => hasard(Math.floor(k));
    const surLigne = (q) => { const i = Math.min(ligne.length - 2, Math.floor(q * (ligne.length - 1))), f = q * (ligne.length - 1) - i; return [ligne[i][0] + (ligne[i + 1][0] - ligne[i][0]) * f, ligne[i][1] + (ligne[i + 1][1] - ligne[i][1]) * f]; };
    for (let col = Math.ceil(Math.min(px, qx) / PX); col * PX < Math.max(px, qx); col++) { const ex = col * PX, x = Math.abs(ex - px), q = x / long, ey = surLigne(q)[1], u = x / p, f = 0.5 + 0.5 * Math.sin(u * 0.13 + t * 2.6) * Math.sin(u * 0.31 - t * 1.7), force = 0.7 + 1.5 * q ** 4 + 0.5 * (1 - q) ** 6; trait(ex, ey - pas * (0.4 + 0.9 * f * force), PX, pas * (1.5 + 2.1 * f * force), 0.9); trait(ex, ey + pas * (1.5 + 1.2 * f), PX, pas * (1 + 2.2 * (1 - f)), 0.34); if (f > 0.62 && bruit(u / 2 + 7) > 0.55) trait(ex, ey + pas * (3.4 + 2 * f), PX * 2, pas, 0.5); }
    for (let k = 0; k < 46; k++) { const vie = (hasard(k) + t * (0.34 + 0.2 * hasard(k + 9))) % 1, x = px - sens * vie * long * 1.15, ecart = (hasard(k + 30) * 2 - 1) * (4 + vie * 30) * p; trait(x, py + pas + ecart * 0.42 + Math.sin(t * 2 + k) * p, pas * (2 + 6 * vie * hasard(k + 60)), pas, 0.75 * (1 - vie) ** 1.1); }
    for (let k = 0; k < 40; k++) { const vie = (hasard(k + 200) + t * (0.5 + 0.2 * hasard(k + 240))) % 1, cote = k % 3 ? 1 : -0.35; trait(qx - sens * vie * long * 0.62, qy + cote * vie * 30 * p + pas, pas * (1 + 3 * hasard(k + 260)), pas, 0.85 * (1 - vie)); }
    for (let k = 0; k < 16; k++) { const vie = (hasard(k + 400) + t * 0.9) % 1, elan = 0.4 + 0.6 * Math.max(0, Math.sin(ms / 700 + 2)), x = qx + sens * (2 + 14 * vie * (hasard(k + 420) - 0.25)) * p, y = qy - Math.sin(vie * Math.PI) * (6 + 16 * hasard(k + 440)) * p * elan; trait(x, y, pas * 0.9, pas * 0.9, 0.9 * (1 - vie)); }
  }
  /** Une lampe allumee : un halo qui tremble, et sa trace sur l'eau. */
  function briller(c, x, y, rayon, force, ms) { const f = force * (0.86 + 0.14 * Math.sin(ms / 130) * Math.sin(ms / 47)), g = c.createRadialGradient(x, y, 0, x, y, rayon); g.addColorStop(0, `rgba(255,214,120,${0.7 * f})`); g.addColorStop(0.25, `rgba(255,180,80,${0.3 * f})`); g.addColorStop(1, 'rgba(255,160,60,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2); c.restore(); }
  /** Pose sur l'eau le bateau dessine dans le calque. x, y : le milieu de sa ligne d'eau. */
  function poser(c, nom, { x, y, large, haut, ligne, p, sens, lampe, monte }, ms) { const P = CIELS[nom]; if (P) { eclairer(P, x, large); refleter(c, x, y, large, haut, ms); } c.drawImage(calque, 0, 0); if (!monte) ecumer(c, P || CIELS.mer, ligne, p, ms, sens); if (P && P.lampe && lampe) briller(c, lampe[0], lampe[1], 52 * p, P.lampe, ms); }

  return { CIELS, peindre, vider, poser, preparer };
})();
if (typeof module !== 'undefined') module.exports = MARINE;
