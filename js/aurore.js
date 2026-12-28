// L'aube du monde : la scene de la une (js/une.js), en gros pixels. Le soleil se leve derriere lui, la mer s'allume, Zunesha passe au loin, la foudre lui court sur les mains.
// Tout se peint dans une petite image agrandie sans lissage, et tout depend de l'heure : rien n'est garde d'une image a l'autre. Les images viennent de recherche/outils/atelier/une.py. Globale AURORE.
var AURORE = (function () {
  'use strict';

  const L = 640, H = 360, MER = 236, TOUR = Math.PI * 2, SOLEIL = { x: 165, y: 148, r: 126 }, IMAGES = ['joy', 'zunesha', 'tresor', 'nuages_loin', 'nuages_pres'];
  const PLACE = { joy: [55, 14], zunesha: [452, 125], tresor: [-16, 180], ciel: 331 }, MAINS = [[76, 60], [243, 62]]; // MAINS : d'ou part la foudre
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), trame = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rvb = (t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16));
  const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };
  /** Une suite de couleurs, de l'ombre a la lumiere, prete a ecrire dans une image. */
  const rampe = (tons, n) => Uint32Array.from({ length: n }, (_, i) => { const p = i / (n - 1) * (tons.length - 1), k = Math.min(tons.length - 2, Math.floor(p)), a = rvb(tons[k]), b = rvb(tons[k + 1]), [r, v, u] = a.map((q, j) => Math.round(q + (b[j] - q) * (p - k))); return (255 << 24 | u << 16 | v << 8 | r) >>> 0; });
  const CIEL = rampe(['#0e0a28', '#1a1240', '#301a56', '#542664', '#86346c', '#bc4a68', '#e46c5a', '#fb9854', '#ffc468', '#ffe494', '#fff6cc'], 44), EAU = rampe(['#120c30', '#22164a', '#3c2060', '#642e6c', '#983f6c', '#cc5c66', '#f28c5e', '#ffc27a', '#ffe9b0', '#fffbe4'], 40);

  // --- ce qui ne se calcule qu'une fois ----------------------------------------------------------------------------
  let fait = null;
  /** Pour chaque pixel du ciel : sa clarte, son angle autour du soleil, et la force qu'y ont les rayons. */
  function preparer() {
    if (fait) return fait; const n = L * MER, clarte = new Float32Array(n), angle = new Uint16Array(n), force = new Float32Array(n), loin = new Float32Array(n);
    for (let y = 0, k = 0; y < MER; y++) for (let x = 0; x < L; x++, k++) { const dx = x - SOLEIL.x, dy = y - SOLEIL.y, d = Math.hypot(dx, dy), t = y / MER; clarte[k] = 0.1 + 0.44 * t ** 1.5 + 0.46 * Math.exp(-((d / 210) ** 1.7)) + trame(x, y) / 43; angle[k] = Math.floor((Math.atan2(dy, dx) + Math.PI) / TOUR * 1023); force[k] = Math.max(0, 1 - Math.max(0, d - SOLEIL.r) / 430); loin[k] = d; }
    const r = SOLEIL.r, astre = toile(r * 2 + 2, r * 2 + 2), g = astre.getContext('2d'), im = g.createImageData(r * 2 + 2, r * 2 + 2), px = new Uint32Array(im.data.buffer), tons = rampe(['#ffc05c', '#ffd884', '#ffeaa8', '#fff6d0', '#fffdee'], 9);
    for (let y = 0; y < r * 2 + 2; y++) for (let x = 0; x < r * 2 + 2; x++) { const d = Math.hypot(x - r, y - r), bas = SOLEIL.y - r + y, raye = MER - bas < 26 && (MER - bas) % 7 < 2 - (MER - bas) / 16; if (d < r && !raye) px[y * (r * 2 + 2) + x] = tons[Math.floor(borne((1 - d / r) * 1.9 + trame(x, y) * 0.2 - 0.06) * 8.99)]; }
    g.putImageData(im, 0, 0); fait = { clarte, angle, force, loin, astre, foudres: Array.from({ length: 12 }, (_, i) => MAINS.map((_, cote) => foudroyer(i * 2 + cote + 3, cote, 1))), grandes: [0, 1, 2].map((i) => MAINS.map((_, cote) => foudroyer(i * 2 + cote + 90, cote, 1.75))) }; return fait;
  }

  // --- la foudre -----------------------------------------------------------------------------------------------------
  const PORTEE = 150; // la moitie d'une image de foudre
  /** Une ligne brisee qui zigzague en s'amincissant, et ses rameaux : une liste de traits [x, y, x2, y2, epaisseur]. */
  function briser(d, x, y, cap, long, large, rameaux = 2) {
    const l = []; let cote = d() < 0.5 ? -1 : 1, reste = long; while (reste > 3) {
      const pas = Math.min(reste, long * (0.1 + d() * 0.2)), a = cap + cote * (0.3 + d() * 0.75), u = x + Math.cos(a) * pas, v = y + Math.sin(a) * pas; l.push([x, y, u, v, large * (reste / long) ** 0.7]); cote = -cote; [x, y] = [u, v]; reste -= pas;
      if (rameaux && reste > long * 0.25 && d() < 0.4) { rameaux--; l.push(...briser(d, x, y, cap + cote * (0.7 + d() * 0.5), reste * 0.55, large * 0.45, 0)); }
    }
    return l;
  }
  /** Un trait en pixels, de cette epaisseur. */
  function tracer(c, [x, y, u, v], e) { const n = Math.ceil(Math.hypot(u - x, v - y) * 1.3) || 1, k = Math.max(1, Math.round(e)); for (let i = 0; i <= n; i++) c.fillRect(Math.round(x + (u - x) * i / n - k / 2), Math.round(y + (v - y) * i / n - k / 2), k, k); }
  /** La foudre du Haki des Rois autour d'une main : un coeur brulant, un bord rouge, un fil noir au milieu des plus gros traits. */
  function foudroyer(graine, cote, ampleur) {
    let n = graine; const d = () => hasard(++n * 7.3 + graine), t = toile(PORTEE * 2, PORTEE * 2), c = t.getContext('2d'), sens = cote ? 1 : -1;
    const l = [0.05, 0.5, 0.95, 1.4, -0.45].filter(() => d() > 0.3).flatMap((q) => { const cap = -q - (d() - 0.5) * 0.3; return briser(d, PORTEE + sens * 5 * Math.cos(cap), PORTEE + 5 * Math.sin(cap), sens > 0 ? cap : Math.PI - cap, (50 + d() * 46) * ampleur, 3 * ampleur ** 0.5); });
    [[2.6, 'rgba(214,16,52,.5)'], [1.5, '#e8203c'], [0, '#fff1e6']].forEach(([plus, ton]) => { c.fillStyle = ton; l.forEach((q) => tracer(c, q, q[4] + plus)); }); c.fillStyle = '#2a0412'; l.forEach((q) => { if (q[4] > 2.1) tracer(c, q, q[4] * 0.36); }); return t;
  }
  /** elan : de 0, quelques arcs, a 1, le ciel se dechire. */
  function tonner(g, ms, elan, calme) {
    const { foudres, grandes } = preparer(), coup = Math.floor(ms / 75), pose = ([x, y], im) => g.drawImage(im, x - PORTEE, y - PORTEE);
    MAINS.forEach((m, i) => { const vif = calme ? 0.8 : 0.5 + 0.5 * hasard(coup + i * 31), h = g.createRadialGradient(...m, 0, ...m, 58); h.addColorStop(0, `rgba(255,70,70,${0.5 * vif})`); h.addColorStop(0.4, `rgba(220,20,60,${0.2 * vif})`); h.addColorStop(1, 'rgba(200,0,50,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = h; g.fillRect(m[0] - 58, m[1] - 58, 116, 116); g.restore(); });
    if (calme) { MAINS.forEach((m, i) => pose(m, foudres[4][i])); return; }
    MAINS.forEach((m, i) => { if (elan > 0.35 && hasard(coup * 3 + i) < 0.85) pose(m, grandes[Math.floor(hasard(coup + i * 5) * grandes.length)][i]); if (hasard(coup * 1.7 + i * 11) < 0.46 + 0.4 * Math.max(elan, Math.sin(ms / 830 + i) ** 4)) pose(m, foudres[Math.floor(hasard(coup * 2.3 + i * 17) * foudres.length)][i]); });
  }

  // --- le ciel et la mer -----------------------------------------------------------------------------------------------
  const RAIS = new Float32Array(1024), TABLE = 2048, SINUS = Float32Array.from({ length: TABLE }, (_, k) => Math.sin(k / TABLE * TOUR)), sin = (v) => SINUS[(v * TABLE / TOUR) & (TABLE - 1)]; let imCiel = null, imEau = null;
  /** jour : de 0, la nuit, a 1, le soleil est la. ondes : les rayons des cercles que font les tambours, avec leur force. */
  function peindreCiel(g, t, jour, ondes) {
    const { clarte, angle, force, loin, astre } = preparer(); imCiel = imCiel || g.createImageData(L, MER); const px = imCiel.pix || (imCiel.pix = new Uint32Array(imCiel.data.buffer)), nuit = 0.3 + 0.7 * jour, haut = CIEL.length - 1;
    for (let a = 0; a < 1024; a++) { const q = a / 1024 * TOUR, s = Math.sin(q * 9 + t * 0.1) + 0.6 * Math.sin(q * 14 - t * 0.07 + 1.7); RAIS[a] = (s > 0.2 ? 0.055 + 0.075 * Math.min(1, s) : 0) * jour; }
    for (let k = 0; k < px.length; k++) { let v = (clarte[k] + RAIS[angle[k]] * force[k]) * nuit; for (let o = 0; o < ondes.length; o++) { const e = Math.abs(loin[k] - ondes[o][0]); if (e < 16) v += (1 - e / 16) * ondes[o][1]; } px[k] = CIEL[Math.min(haut, (v * haut) | 0)]; }
    g.putImageData(imCiel, 0, 0); const y = Math.round(SOLEIL.y - SOLEIL.r + (1 - jour) * 226); if (y < MER) g.drawImage(astre, 0, 0, astre.width, Math.min(astre.height, MER - y), SOLEIL.x - SOLEIL.r, y, astre.width, Math.min(astre.height, MER - y));
  }
  /** L'eau, ligne par ligne : plus on descend, plus elle est proche. Le soleil s'y brise en paillettes. */
  function peindreEau(g, t, jour) {
    imEau = imEau || g.createImageData(L, H - MER); const px = imEau.pix || (imEau.pix = new Uint32Array(imEau.data.buffer)), haut = EAU.length - 1, nuit = 0.4 + 0.6 * jour;
    for (let j = 0, k = 0; j < H - MER; j++) {
      const s = (j + 0.6) / (H - MER), z = 1 / (s + 0.045), Z = z * 1.7, net = borne(s * 7), fin = borne(s * 5 + 0.25), rides = Math.log(z) * 46, crete = rides * 0.62 + t * 1.5, a2 = Z * 0.8 + t * 0.5, a3 = Z * 1.1 - t * 0.7, a4 = rides * 1.3 + t * 2.2, b1 = rides * 2.1 + t * 3.1, b2 = rides * 1.5 - t * 2.2, large = 60 + 210 * s ** 0.7, pas = z * 0.0142, fond = (0.72 - 0.56 * Math.sqrt(s)) * nuit;
      for (let i = 0, X = -L / 2 * pas + 40; i < L; i++, k++, X += pas) {
        const roule = sin(X * 0.9 + a2) + 0.6 * sin(X * 2.3 - a3), v = sin(crete + roule * 1.5) * (0.55 + 0.45 * sin(X * 1.7 + a3)) * net + sin(X * 7 + a4) * sin(X * 2.6 - a2 + rides * 0.4) * 0.6 * fin, e = 1 - Math.abs(i - SOLEIL.x) / large;
        let ton = fond + v * 0.085 * nuit + trame(i, j) / haut + Math.max(0, e) * 0.16 * jour; const pique = sin(X * 17 + b1 + v * 2.3) + sin(b2 - X * 12 + v * 3.1); if (e > 0 ? pique > 1.62 - (e * 1.8 + 0.1) * jour : pique > 1.8) ton += e > 0 ? 0.5 * jour : 0.16 * jour; px[k] = EAU[borne((ton * haut) | 0, 0, haut)];
      }
    }
    g.putImageData(imEau, 0, MER);
  }
  /** Zunesha, de l'eau jusqu'aux pattes : son reflet se brise, l'ecume tourne autour d'elle. */
  function passer(g, im, x, y, t) {
    const h = MER + 1 - y, pattes = [46, 66, 92]; g.drawImage(im, 0, 0, im.width, h, x, y, im.width, h); g.save(); for (let d = 0; d < 46; d++) { const sy = h - 2 - Math.floor(d * 1.7); if (sy < 0) break; g.globalAlpha = 0.42 * (1 - d / 46); g.drawImage(im, 0, sy, im.width, 1, x + Math.round(Math.sin(d * 0.7 - t * 2.4) * (0.6 + d * 0.06)), MER + 1 + d, im.width, 1); } g.restore();
    pattes.forEach((p, i) => { for (let k = 0; k < 5; k++) { const u = (hasard(k + i * 9) + t * 0.22) % 1; g.fillStyle = u < 0.5 ? '#fff6dc' : '#ffc89a'; g.fillRect(x + p - 9 + Math.round(u * 30), MER - 1 + (k & 1) * 2, 3 + (k & 3), 1); } });
  }
  const defiler = (g, im, x) => { const d = ((-Math.round(x)) % im.width + im.width) % im.width; g.drawImage(im, d - im.width, 0); if (d < L) g.drawImage(im, d, 0); };
  function mouettes(g, t) { g.fillStyle = '#ffe9c0'; for (let k = 0; k < 5; k++) { const x = Math.round(L * 1.1 - ((hasard(k + 4) * 1.2 + t * 0.011 * (1 + hasard(k))) % 1.2) * L), y = Math.round(104 + 74 * hasard(k + 21) + Math.sin(t * 1.1 + k * 2) * 3), a = Math.round(Math.sin(t * 5.8 + k * 1.7) * 1.4); g.fillRect(x, y, 2, 1); for (let i = 1; i < 4; i++) { const dy = i < 3 ? -a : -a + 1; g.fillRect(x - i, y + dy, 1, 1); g.fillRect(x + 1 + i, y + dy, 1, 1); } } }

  // --- lui, et son tresor ----------------------------------------------------------------------------------------------
  const CAPE = { haut: 112, bas: 206, gauche: 50, droite: 165 }; // la part de son image qui flotte au vent
  /** Il respire, et sa cape bat au vent : ses deux pans glissent colonne par colonne. */
  function dresser(g, im, [x, y], t, calme) {
    const { haut, bas, gauche, droite } = CAPE, souffle = calme ? 0 : Math.round(0.5 + 0.5 * Math.sin(t * 1.7)); g.drawImage(im, 0, 0, im.width, haut, x, y + souffle, im.width, haut); g.drawImage(im, 0, bas, im.width, im.height - bas, x, y + bas, im.width, im.height - bas); g.drawImage(im, gauche, haut, droite - gauche, bas - haut, x + gauche, y + haut, droite - gauche, bas - haut);
    for (let i = 0; i < im.width; i++) { if (i >= gauche && i < droite) continue; const loin = i < gauche ? (gauche - i) / gauche : (i - droite) / (im.width - droite), dy = calme ? 0 : Math.round(Math.sin(t * 2.3 - loin * 3.4 + (i < gauche ? 0 : 1.2)) * 2.6 * loin); g.drawImage(im, i, haut, 1, bas - haut, x + i, y + haut + dy, 1, bas - haut); }
  }
  const nuits = new Map();
  /** La meme image, plongee dans l'ombre : force, de 0 a 1. */
  function noircir(im, force) { if (!nuits.has(im)) nuits.set(im, toile(im.width, im.height)); const n = nuits.get(im), c = n.getContext('2d'); c.globalCompositeOperation = 'copy'; c.globalAlpha = 1; c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = force; c.fillStyle = '#0a0518'; c.fillRect(0, 0, im.width, im.height); return n; }
  const ECLATS = [[22, 82], [58, 97], [112, 86], [146, 78], [196, 92], [232, 100], [276, 88], [306, 104], [84, 118], [168, 112], [262, 124], [40, 62], [290, 64], [336, 132]]; // ou l'or scintille, sur l'image du tresor
  function scintiller(g, [x, y], t) { ECLATS.forEach(([u, v], k) => { const p = (t * 0.42 + hasard(k + 3) * 3) % 3; if (p > 0.6) return; const n = Math.round(Math.sin(p / 0.6 * Math.PI) * (k % 3 ? 3 : 5)); g.fillStyle = '#fffdf0'; g.fillRect(x + u - n, y + v, n * 2 + 1, 1); g.fillRect(x + u, y + v - n, 1, n * 2 + 1); }); }
  /** La poussiere d'or qui monte du tas, et les braises de la foudre. */
  function poudrer(g, t, n) { for (let k = 0; k < n; k++) { const vie = (hasard(k) + t * (0.07 + 0.09 * hasard(k + 40))) % 1, x = hasard(k + 80) * (k % 3 ? 350 : L) + Math.sin(t * 1.3 + k * 2.1) * 9 * vie, y = 300 - vie * 270; g.globalAlpha = Math.min(1, vie * 5) * (1 - vie); g.fillStyle = ['#ffe9a0', '#ffb84a', '#fffbe0', '#ff7a5c'][k & 3]; const c = k % 5 ? 1 : 2; g.fillRect(Math.round(x), Math.round(y), c, c); } g.globalAlpha = 1; }
  /** Une gerbe d'or qui jaillit du tas au moment de l'eclair. p : de 0 a 1. */
  function jaillir(g, p) { if (p <= 0 || p >= 1) return; for (let k = 0; k < 130; k++) { const a = -Math.PI * (0.06 + 0.88 * hasard(k + 7)), v = 90 + 250 * hasard(k + 90), d = v * (1 - (1 - p) ** 2.2), c = 1 + Math.floor(hasard(k + 50) * 3); g.globalAlpha = borne((1 - p) * 1.8 - hasard(k + 20) * 0.4); g.fillStyle = ['#fff6cc', '#ffd256', '#f5a02c', '#ff6a5c'][k & 3]; g.fillRect(Math.round(SOLEIL.x + Math.cos(a) * d * 1.2), Math.round(264 + Math.sin(a) * d * 0.9 + 170 * p * p), c, c); } g.globalAlpha = 1; }

  /**
   * Toute la scene. jour : le soleil se leve, de 0 a 1 ; la : ms depuis l'eclair, negatif tant qu'il n'est qu'une ombre ; ondes : [[rayon, force]] ; penche : ou regarde la souris, de -1 a 1.
   * @param {{ ms: number, jour: number, la: number, ondes?: number[][], penche?: number[], calme?: boolean }} o
   */
  function peindre(g, images, { ms, jour, la, ondes = [], penche = [0, 0], calme = false }) {
    const t = calme ? 4 : ms / 1000, [px, py] = calme ? [0, 0] : penche, glisse = (q, force) => [Math.round(q[0] - px * force), Math.round(q[1] - py * force * 0.35)], revele = la >= 0; g.imageSmoothingEnabled = false;
    peindreCiel(g, t, jour, ondes); defiler(g, images.nuages_loin, PLACE.ciel + t * 0.7 + px * 2); defiler(g, images.nuages_pres, PLACE.ciel + t * 1.9 + px * 4); mouettes(g, t); peindreEau(g, t, jour); const [zx, zy] = PLACE.zunesha; passer(g, images.zunesha, Math.round(zx - Math.min(46, t * 0.22) - px * 3), zy + (Math.sin(t * 0.9) > 0.3 ? 1 : 0), t);
    if (jour < 1) { g.save(); g.globalCompositeOperation = 'multiply'; const q = 1 - jour; g.fillStyle = `rgb(${Math.round(255 - 222 * q)},${Math.round(255 - 224 * q)},${Math.round(255 - 168 * q)})`; g.fillRect(0, 0, L, H); g.restore(); }
    dresser(g, revele ? images.joy : noircir(images.joy, 0.92), glisse(PLACE.joy, 6), t, calme); if (revele) { g.save(); g.translate(-Math.round(px * 6), -Math.round(py * 2.1)); tonner(g, ms, calme ? 0 : Math.max(0, 1 - la / 900), calme); g.restore(); }
    const or = glisse(PLACE.tresor, 10); g.drawImage(revele ? images.tresor : noircir(images.tresor, 0.9 - 0.45 * jour), ...or);
    if (!revele) return; scintiller(g, or, t); if (!calme) { poudrer(g, t, 54); jaillir(g, la / 1500); if (la < 260) { g.fillStyle = `rgba(255,250,232,${(1 - la / 260) * 0.96})`; g.fillRect(0, 0, L, H); } }
  }

  /** Les images de la scene, toutes pretes a peindre, ou une promesse rompue. */
  const charger = (dossier = 'assets/une/') => Promise.all(IMAGES.map((nom) => new Promise((oui, non) => { const im = new Image(); im.onload = () => oui([nom, im]); im.onerror = () => non(new Error('image absente : ' + nom)); im.src = `${dossier}${nom}.webp`; }))).then(Object.fromEntries);

  return { L, H, IMAGES, SOLEIL, toile: () => toile(L, H), charger, preparer, peindre };
})();
if (typeof module !== 'undefined') module.exports = AURORE;
