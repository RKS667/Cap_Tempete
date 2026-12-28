// Le ciel du large, peint en pixels : un couchant, des nuages en volume, et l'orage qui monte. Sert a l'ecran titre. Globale CIEL3D.
var CIEL3D = (function (T, X) {
  'use strict';

  const L = 860, H = 340, LIGNE = 292; // l'image, en pixels ; LIGNE : ou tombe l'horizon
  const BANDE = 24, GROS = 160, LARGEUR = 12, PLUS_GROS = 1.25; // BANDE, GROS : ce qu'on peint d'affilee, en lignes ou en colonnes ; on range les bouffees d'un nuage par bandes de LARGEUR pixels ; PLUS_GROS : ce que leur bord flou deborde
  const COUCHANT = [[0, '#171334'], [0.2, '#2c2050'], [0.42, '#5c346c'], [0.6, '#a04c74'], [0.74, '#dc7464'], [0.86, '#f8a868'], [0.95, '#ffd890'], [1, '#fff0b8']];
  const NUEES = { loin: ['#6c4074', '#94547c', '#c07080', '#e8947c', '#fcc08c', '#ffe4b0'], orage: ['#1c1634', '#2a2048', '#3e2c5c', '#5c3c70', '#8c5078', '#d07c78', '#f8b088'], pres: ['#3c2854', '#583864', '#805074', '#b46c7c', '#e89880', '#fcc89c'] };
  const melanger = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), octet = (c) => 0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0]);
  const trame = (x, y) => X.BAYER[(y & 3) * 4 + (x & 3)];

  /** Une toile peinte point par point. peindre : rend la main entre deux morceaux. */
  function* toile(peindre) { const t = X.creerToile(L, H), c = t.getContext('2d'), im = c.createImageData(L, H); yield* peindre(new Uint32Array(im.data.buffer)); c.putImageData(im, 0, 0); return t; }
  /** Le fond : des bandes tramees, le soleil a demi couche, ses rayons, et les premieres etoiles. soleil : sa place, de 0 a 1. */
  const fond = (soleil) => toile(function* (p) {
    const tons = COUCHANT.map(([t, c]) => [t, X.rvb(c)]), d = X.des(12), N = 26, sx = soleil * L, bandes = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, k = Math.max(1, tons.findIndex(([s]) => s >= t)), [a, ca] = tons[k - 1], [b, cb] = tons[k]; return melanger(ca, cb, (t - a) / (b - a)); }), pleins = bandes.map(octet);
    const etaler = (y0, y1) => { for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) {
      const r = Math.hypot((x - sx) * 0.62, y - LIGNE), halo = Math.max(0, 1 - r / 210) ** 2 * 0.2, v = Math.min(1, Math.max(0, y / LIGNE + halo)) * N, i = Math.max(0, Math.min(N, Math.round(v + trame(x, y)))); let rai = 0;
      if (y < LIGNE && r > 34 && r < 240) { const a = Math.atan2(LIGNE - y, x - sx); if (Math.sin(a * 23) + Math.sin(a * 13 + 1) > 1.05) rai = (1 - r / 240) * 0.13; }
      p[y * L + x] = rai ? octet(melanger(bandes[i], [255, 236, 180], rai)) : pleins[i];
    } };
    for (let y = 0; y < H; y += BANDE) { etaler(y, Math.min(H, y + BANDE)); yield; }
    for (let k = 0; k < 120; k++) { const x = Math.floor(d() * L), y = Math.floor(d() ** 1.6 * 130), c = d() > 0.75 ? [255, 246, 230] : [176, 168, 216]; p[y * L + x] = octet(c); if (d() > 0.93) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const q = (y + j) * L + x + i; if (p[q] !== undefined) p[q] = octet(melanger(c, [90, 60, 120], 0.5)); }); }
    for (let y = -30; y <= 0; y++) for (let x = -30; x <= 30; x++) if (Math.hypot(x, y) < 29) p[(LIGNE + y) * L + Math.round(sx) + x] = octet(y > -7 && (y & 1) ? [255, 214, 140] : [255, 250, 224]);
  });
  /** Les bouffees d'un nuage : un corps serre, puis des volutes de plus en plus petites vers le haut. Renvoie [[x, y, rayon]]. */
  function bouffer({ x, y, l, h }, d) {
    const pas = h * 0.17, n = Math.max(3, Math.round(l / pas)), pics = [d() * 6, d() * 6];
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n * 2 - 1, cime = Math.sqrt(Math.max(0, 1 - t * t)) * (0.7 + 0.2 * Math.sin(t * 5 + pics[0]) + 0.16 * Math.sin(t * 11 + pics[1])), u = x + t * l / 2, r = h * (0.07 + 0.25 * cime);
      return [[u, y - r * 0.5, r], ...[0.45, 0.68, 0.86].map((k) => { const q = h * (0.07 + d() * 0.09 + 0.17 * (1 - k)) * (0.45 + cime * 0.75); return [u + (d() - 0.5) * pas * 2, y - h * cime * k * (0.86 + d() * 0.24), q]; })];
    }).flat();
  }
  /** Des nuages en volume, eclaires par le soleil bas. nuees : [{ x, y, l, h }] ; tons : du creux au bord brulant. Le ciel defile : un nuage coupe par un bord reprend de l'autre cote. */
  function* amonceler(p, nuees, tons, graine, soleil) {
    const d = X.des(graine), b = X.bruitEnColonnes(graine + 3, 58, H), fin = X.bruitEnColonnes(graine + 4, 170, H), gros = new Float64Array(H), menu = new Float64Array(H), rvb = tons.map((t) => octet(X.rvb(t))), n = rvb.length, sx = soleil * L;
    for (const nuee of nuees) {
      yield; const { x, y, l, h } = nuee, B = Float64Array.from(bouffer(nuee, d).flat()), cases = new Map(), x0 = Math.floor(x - l / 2 - h * 0.3), x1 = Math.ceil(x + l / 2 + h * 0.3), y0 = Math.max(0, Math.floor(y - h * 1.5)), y1 = Math.min(H - 1, Math.round(y + h * 0.1));
      for (let k = 0; k < B.length; k += 3) { const r = B[k + 2] * PLUS_GROS; for (let q = Math.floor((B[k] - r) / LARGEUR); q <= Math.floor((B[k] + r) / LARGEUR); q++) { if (!cases.has(q)) cases.set(q, []); cases.get(q).push(k); } }
      const gonfler = (px) => { const ici = cases.get(Math.floor(px / LARGEUR)); if (!ici) return; b(px / L, gros, y0, y1); fin(px / L, menu, y0, y1); for (let py = y0; py <= y1; py++) {
        const flou = (gros[py] - 0.5) * 0.7 + (menu[py] - 0.5) * 0.3; if (py > y + flou * 7) continue; let z = 0, nx = 0, ny = 0, bord = 0;
        const large = 1 + flou * 0.7; if (large <= 0) continue; for (let m = 0; m < ici.length; m++) { const k = ici[m], r = B[k + 2], u = (px - B[k]) / r, q0 = large - u * u; if (q0 <= 0) continue; const v = (py - B[k + 1]) / r, q = q0 - v * v; if (q <= 0) continue; const fond = Math.sqrt(q) * r + B[k + 1] * 0.12; if (fond > z) { z = fond; nx = u; ny = v; bord = 1 - Math.min(1, q * 1.6); } } if (!z) continue;
        const loin = px - sx, vers = -Math.sign(loin) * Math.min(1, Math.abs(loin) / 120), pres = Math.max(0, 1 - Math.hypot(loin * 0.7, py - LIGNE) / 300), haut = Math.min(1, (y - py) / h), eclat = 0.3 + nx * vers * 0.24 - ny * (0.2 - pres * 0.3) + pres * 0.34 + haut * 0.12 + bord * (0.1 + pres * 0.2) + flou * 0.22;
        p[py * L + ((px % L) + L) % L] = rvb[Math.max(0, Math.min(n - 1, Math.floor(eclat * n + trame(px & 3, py) * 0.9)))];
      } };
      for (let px = x0; px <= x1; px++) { gonfler(px); if ((px - x0) % GROS === GROS - 1) yield; }
    }
  }
  /** Les rideaux de pluie sous l'orage : des voiles obliques, plus ou moins epais. */
  function* pleuvoir(p, { x, y, l }, ton, graine) {
    const b = X.bruit(graine, 74), fin = X.bruit(graine + 1, 300), [r, v, u] = X.rvb(ton);
    const tomber = (py) => { for (let px = Math.round(x - l / 2); px < x + l / 2; px++) {
      const q = px - (py - y) * 0.2, t = (px - x) / (l / 2), force = Math.max(0, b(q / L, 0.4) * 1.5 - 0.42) * (1 - t * t) * (0.8 + (fin(q / L, py / 900) - 0.5) * 0.9), a = Math.floor(Math.max(0, Math.min(1, force)) * 6 + trame(px & 3, py)) / 6 * 0.62, k = py * L + ((px % L) + L) % L; if (a > 0 && !(p[k] >>> 24)) p[k] = (Math.round(a * 255) << 24 | Math.round(u) << 16 | Math.round(v) << 8 | Math.round(r)) >>> 0;
    } };
    for (let py = Math.round(y - 6); py < LIGNE; py++) { tomber(py); if (py % BANDE === 0) yield; }
  }
  /** De longues bandes de nuages bas, posees sur l'horizon : le soleil passe entre elles. bandes : [[x, y, l, h]], x de 0 a 1. */
  function strier(p, bandes, tons, graine, soleil) {
    const b = X.bruit(graine, 40), rvb = tons.map((t) => octet(X.rvb(t))), n = rvb.length;
    bandes.forEach(([x, y, l, h]) => { for (let py = Math.floor(y - h); py <= y + h; py++) for (let px = Math.floor(x * L - l / 2); px < x * L + l / 2; px++) { const t = (px - x * L) / (l / 2), e = 1 - t * t - ((py - y) / (h * (0.5 + b(px / L * 1.6, y / 40)))) ** 2; if (e <= 0) continue; const pres = Math.max(0, 1 - Math.abs(px / L - soleil) * 3.4); p[py * L + ((px % L) + L) % L] = rvb[Math.max(0, Math.min(n - 1, Math.floor((0.12 + pres * 0.62 + (py > y ? 0.2 : 0)) * n + trame(px & 3, py))))]; } });
  }
  /** Un eclair : une ligne brisee qui se ramifie, dessinee sur sa propre toile. */
  const foudre = (graine) => X.sprite(60, 150, (c) => { const d = X.des(graine), tirer = (x, y, long, force) => { let u = x, v = y; for (let k = 0; k < long; k++) { u += (d() - 0.5) * 3.4; v += 1; if (k % 9 === 0) u += (d() - 0.5) * 11; c.fillStyle = force > 1 ? '#fffdf4' : '#d8ccff'; c.fillRect(Math.round(u), Math.round(v), force > 1 ? 2 : 1, 2); if (force > 1 && d() < 0.045) tirer(u, v, 16 + d() * 26, 1); } }; tirer(32, 0, 148, 2); });

  const texture = (t) => { const q = new T.CanvasTexture(t); q.colorSpace = T.SRGBColorSpace; q.magFilter = T.NearestFilter; q.minFilter = T.LinearFilter; q.generateMipmaps = false; q.wrapS = T.RepeatWrapping; return q; };
  const PASSAGE = { loin: 0.0009, orage: 0.0005, pres: 0.0024 }, CALME = 6.5, REPLIQUE = 0.16; // PASSAGE : vitesse des nuages, en largeurs d'image par seconde ; CALME : secondes entre deux eclairs
  let gardees = null; // ces images ne changent jamais : on ne les peint qu'une fois
  function* peintes(soleil, orage) {
    if (gardees) return gardees; const O = orage * L, au = (l) => l.map(([x, y, w, h]) => ({ x: x * L, y, l: w, h }));
    return gardees = {
      fond: yield* fond(soleil), loin: yield* toile(function* (p) { yield* amonceler(p, au([[0.03, LIGNE - 3, 190, 46], [0.2, LIGNE - 3, 150, 34], [0.4, LIGNE - 3, 210, 40], [0.74, LIGNE - 3, 240, 44], [0.95, LIGNE - 3, 200, 60]]), NUEES.loin, 5, soleil); strier(p, [[0.52, LIGNE - 40, 210, 3.4], [0.63, LIGNE - 25, 260, 3], [0.57, LIGNE - 13, 330, 2.6], [0.69, LIGNE - 52, 150, 2.6], [0.46, LIGNE - 62, 170, 2.8]], NUEES.loin, 31, soleil); }),
      orage: yield* toile(function* (p) { const corps = [{ x: O - 118, y: 158, l: 250, h: 66 }, { x: O + 120, y: 172, l: 330, h: 104 }, { x: O, y: 166, l: 360, h: 142 }]; yield* amonceler(p, corps, NUEES.orage, 9, soleil); yield* pleuvoir(p, { x: O + 34, y: 166, l: 400 }, NUEES.orage[1], 71); }),
      pres: yield* toile((p) => amonceler(p, au([[0.09, 84, 230, 40], [0.36, 50, 170, 28], [0.52, 104, 150, 24], [0.9, 40, 240, 34]]), NUEES.pres, 14, soleil)),
    };
  }
  /**
   * Le ciel d'un couchant, a `loin` cases de l'oeil, un morceau a la fois. soleil : sa place dans l'image, de 0 a 1 ; orage : celle de la tempete.
   * Renvoie { groupe, animer(t, calme) : l'eclat de la foudre, de 0 a 1, liberer }. L'horizon est a la hauteur 0 du groupe.
   */
  function* couchant({ loin, large, soleil, orage }) {
    const g = new T.Group(), k = large / L, S = soleil * L, O = orage * L, images = yield* peintes(soleil, orage), plan = (image, z, plus = {}) => { const m = new T.Mesh(new T.PlaneGeometry(large, H * k), new T.MeshBasicMaterial({ map: texture(image), fog: false, depthWrite: false, ...plus })); m.position.set(0, (LIGNE - H / 2) * k, -loin + z); m.renderOrder = -20 + z; g.add(m); return m; };
    plan(images.fond, 0); const couches = Object.fromEntries(['loin', 'orage', 'pres'].map((nom, i) => [nom, plan(images[nom], [1, 2, 4][i], { transparent: true })]));
    const eclairs = [21, 34, 55].map((n) => { const m = new T.Mesh(new T.PlaneGeometry(60 * k * 0.9, 118 * k), new T.MeshBasicMaterial({ map: texture(foudre(n)), transparent: true, fog: false, depthWrite: false, color: new T.Color('#ffffff').multiplyScalar(2.4) })); m.position.set(0, (LIGNE - 176 - 59) * k, -loin + 3); m.renderOrder = -17; m.visible = false; g.add(m); return m; }), blanc = couches.orage.material.color;
    const animer = (t, calme) => {
      if (calme) { eclairs.forEach((m) => { m.visible = false; }); blanc.setRGB(1, 1, 1); return 0; } Object.entries(PASSAGE).forEach(([nom, v]) => { couches[nom].material.map.offset.x = -t * v; });
      const tour = Math.floor(t / CALME), h = Math.abs(Math.sin(tour * 91.7) * 43758.5) % 1, u = t % CALME - h * 3, coup = u > 0 && u < 0.09 ? 1 : u > REPLIQUE && u < REPLIQUE + 0.13 ? 0.7 : u > 0 && u < 0.6 ? 0.25 * (1 - u / 0.6) : 0; eclairs.forEach((m, i) => { m.visible = coup > 0.5 && tour % 3 === i; m.position.x = (O - L / 2 + (h - 0.5) * 230) * k; }); blanc.setRGB(1 + coup * 0.9, 1 + coup * 0.9, 1 + coup * 1.4); return coup;
    };
    const liberer = () => g.children.forEach((m) => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); });
    return { groupe: g, animer, liberer, soleil: (S - L / 2) * k };
  }

  return { couchant };
})(THREE, TEXTURES);
