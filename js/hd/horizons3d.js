// Ce qu'on voit au loin : le ciel, ses nuages en volume, la terre ou la mer jusqu'a l'horizon. Chaque lieu a le sien (js/heures.js), peint en pixels la premiere fois qu'on y va. Globale HORIZONS3D.
var HORIZONS3D = (function (T, X, AMERS, LOINTAINS3D) {
  'use strict';

  const L = 1240, H = 344, LIGNE = 286, PAS = 27, GARDES = 6, BANDE = 24; // L, H : l'image, en pixels ; LIGNE : ou tombe l'horizon ; PAS : pixels par case ; GARDES : combien de ciels restent peints ; BANDE : ce qu'on peint d'affilee, en lignes ou en colonnes
  const melanger = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), octet = (c) => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0, borner = (v, a, b) => Math.max(a, Math.min(b, v));
  const trame = (x, y) => X.BAYER[(y & 3) * 4 + (x & 3)], tour = (x) => ((x % L) + L) % L;
  const lire = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255];
  /** Une toile peinte point par point. peindre : rend la main entre deux morceaux. */
  function* toile(peindre) { const t = X.creerToile(L, H), c = t.getContext('2d'), im = c.createImageData(L, H); yield* peindre(new Uint32Array(im.data.buffer)); c.putImageData(im, 0, 0); return t; }

  // --- le fond : le ciel nu, son astre, ses rayons, ses etoiles ---------------------------------------------------
  const ETAGES = [0, 0.36, 0.72, 1], BANDES = 30, CRANS = 14; // ETAGES : ou tombent les quatre couleurs de la voute, du haut du ciel a l'horizon ; CRANS : les forces de la lueur
  /** ciel : { voute: 4 couleurs, lueur: celle de l'horizon pres de l'astre, astre: { x: 0 a 1, y: pixels au-dessus de l'horizon, r, tons: [coeur, bord], lune, rais: force des rayons, halo }, etoiles } */
  const fond = (ciel) => toile(function* (p) {
    const tons = ciel.voute.map(X.rvb), a = { x: 0.7, y: 40, r: 0, tons: ['#ffffff', '#ffffff'], rais: 0, halo: 0.6, ...ciel.astre }, lueur = X.rvb(ciel.lueur || ciel.voute[3]), sx = a.x * L, sy = LIGNE - a.y, d = X.des(ciel.graine || 12), long = a.long || 260;
    const bande = Array.from({ length: BANDES + 1 }, (_, i) => { const t = i / BANDES, k = Math.max(1, ETAGES.findIndex((s) => s >= t)); return melanger(tons[k - 1], tons[k], (t - ETAGES[k - 1]) / (ETAGES[k] - ETAGES[k - 1])); });
    const prets = Uint32Array.from({ length: (BANDES + 1) * (CRANS + 1) }, (_, k) => octet(melanger(bande[Math.floor(k / (CRANS + 1))], lueur, k % (CRANS + 1) / CRANS))); // chaque bande a chaque force de la lueur : il n'y a pas d'autre couleur
    const etaler = (y0, y1) => { for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) {
      const dx = x - sx, dy = y - sy, r = Math.sqrt(dx * dx * 0.49 + dy * dy), g = trame(x, y), i = borner(Math.round(Math.min(1, y / LIGNE) * BANDES + g), 0, BANDES), halo = r < long ? (1 - r / long) ** 2 * a.halo : 0, portee = a.rais && r > a.r * 1.3 ? Math.max(0, 1 - r / (long * 1.5)) * a.rais : 0; let rai = 0;
      if (portee) { const angle = Math.atan2(dy, dx); rai = Math.max(0, Math.sin(angle * 23) + Math.sin(angle * 13 + 1) - 0.9) * portee; }
      p[y * L + x] = prets[i * (CRANS + 1) + Math.min(CRANS, Math.floor((halo + rai) * CRANS + g + 0.5))];
    } };
    for (let y = 0; y < H; y += BANDE) { etaler(y, Math.min(H, y + BANDE)); yield; }
    for (let k = 0; k < (ciel.etoiles || 0); k++) { const x = Math.floor(d() * L), y = Math.floor(d() ** 1.5 * LIGNE * 0.72), c = d() > 0.72 ? [255, 250, 236] : [176, 186, 232], q = y * L + x; p[q] = octet(melanger(lire(p[q]), c, 0.55 + d() * 0.45)); if (d() > 0.92) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const u = (y + j) * L + tour(x + i); if (p[u] !== undefined) p[u] = octet(melanger(lire(p[u]), c, 0.4)); }); }
    if (!a.r) return; const [coeur, bord] = a.tons.map(X.rvb), mer = X.bruit(77, 5);
    for (let y = -a.r - 2; y <= a.r + 2; y++) for (let x = -a.r - 2; x <= a.r + 2; x++) { const r = Math.hypot(x, y), u = Math.round(sx) + x, v = Math.round(sy) + y; if (r > a.r || u < 0 || u >= L || v < 0 || v >= LIGNE) continue; const tache = a.lune && mer(x / 60 + 0.5, y / 60 + 0.5) > 0.56; p[v * L + u] = octet(r > a.r - 2 ? bord : tache ? melanger(coeur, bord, 0.75) : coeur); }
  });

  const LARGEUR = 12, PLUS_GROS = 1.25, GROS = 160; // on range les bouffees d'un nuage par bandes de LARGEUR pixels ; PLUS_GROS : ce que leur bord flou deborde ; GROS : un nuage plus large se peint en plusieurs fois
  // --- les nuages --------------------------------------------------------------------------------------------------------
  /** Les bouffees d'un nuage : un corps serre, puis des volutes de plus en plus petites vers le haut. */
  function bouffer({ x, y, l, h, plat = 0 }, d) {
    const pas = h * 0.17, n = Math.max(3, Math.round(l / pas)), pics = [d() * 6, d() * 6];
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n * 2 - 1, cime = Math.sqrt(Math.max(0, 1 - t * t)) * (0.66 + (0.22 * Math.sin(t * 5 + pics[0]) + 0.18 * Math.sin(t * 11 + pics[1])) * (1 - plat)), u = x + t * l / 2, r = h * (0.07 + 0.25 * cime);
      return [[u, y - r * 0.5, r], ...[0.45, 0.68, 0.86].map((k) => { const q = h * (0.07 + d() * 0.09 + 0.17 * (1 - k)) * (0.45 + cime * 0.75); return [u + (d() - 0.5) * pas * 2, y - h * cime * k * (0.86 + d() * 0.24), q]; })];
    }).flat();
  }
  /**
   * Des nuages en volume. tons : du creux a l'arete qui brule. vers : d'ou vient la lumiere, [droite, bas, devant] ; pres : [x, y] de l'astre, qui embrase ce qui l'entoure.
   * brume : la couleur ou se fond leur pied, sur `fondre` de leur hauteur. Le ciel defile : un nuage coupe par un bord reprend de l'autre cote.
   */
  function* nuer(p, nuees, tons, { graine = 5, vers = [-0.5, -0.8, 0.35], pres = null, brume = null, fondre = 0.3, force = 1 }) {
    const d = X.des(graine), b = X.bruitEnColonnes(graine + 3, 58, H), fin = X.bruitEnColonnes(graine + 4, 170, H), gros = new Float64Array(H), menu = new Float64Array(H), rvb = tons.map(X.rvb), prets = rvb.map(octet), n = rvb.length, [vx, vy, vz] = vers, voile = brume && X.rvb(brume);
    for (const nuee of nuees) {
      yield; const { x, y, l, h } = nuee, B = Float64Array.from(bouffer(nuee, d).flat()), cases = new Map(), x0 = Math.floor(x - l / 2 - h * 0.3), x1 = Math.ceil(x + l / 2 + h * 0.3), y0 = Math.max(0, Math.floor(y - h * 1.5)), y1 = Math.min(H - 1, Math.round(y + h * 0.1));
      for (let k = 0; k < B.length; k += 3) { const r = B[k + 2] * PLUS_GROS; for (let q = Math.floor((B[k] - r) / LARGEUR); q <= Math.floor((B[k] + r) / LARGEUR); q++) { if (!cases.has(q)) cases.set(q, []); cases.get(q).push(k); } }
      const gonfler = (px) => { const ici = cases.get(Math.floor(px / LARGEUR)); if (!ici) return; b(px / L, gros, y0, y1); fin(px / L, menu, y0, y1); for (let py = y0; py <= y1; py++) {
        const flou = (gros[py] - 0.5) * 0.7 + (menu[py] - 0.5) * 0.3; if (py > y + flou * 7) continue; const large = 1 + flou * 0.7; let z = 0, nx = 0, ny = 0, nz = 0; if (large <= 0) continue;
        for (let m = 0; m < ici.length; m++) { const k = ici[m], r = B[k + 2], u = (px - B[k]) / r, q0 = large - u * u; if (q0 <= 0) continue; const v = (py - B[k + 1]) / r, q = q0 - v * v; if (q <= 0) continue; const s = Math.sqrt(q), loin = s * r + B[k + 1] * 0.12; if (loin > z) { z = loin; nx = u; ny = v; nz = s; } } if (!z) continue;
        const cime = Math.min(1, (y - py) / h), feu = pres ? Math.max(0, 1 - Math.hypot((px - pres[0]) * 0.7, py - pres[1]) / 280) : 0, bord = 1 - Math.min(1, nz * 1.5), jour = nx * vx + ny * vy + nz * vz, eclat = 0.36 + jour * 0.42 * force + cime * 0.16 * (vy < 0 ? 1 : -0.6) + bord * (0.06 + feu * 0.24) + feu * 0.2 + flou * 0.24, g = trame(px & 3, py), k = borner(Math.floor(eclat * n + g * 0.9), 0, n - 1), i = py * L + tour(px);
        const perd = voile && fondre ? borner(1 - (y - py) / (h * fondre), 0, 1) : 0; p[i] = perd > 0 && perd > g + 0.5 ? (perd > 0.75 + g * 0.4 ? p[i] || octet(melanger(rvb[k], voile, 0.8)) : octet(melanger(rvb[k], voile, 0.6))) : prets[k];
      } };
      for (let px = x0; px <= x1; px++) { gonfler(px); if ((px - x0) % GROS === GROS - 1) yield; }
    }
  }
  /** De longues bandes de nuages bas. bandes : [[x, y, l, h]], x de 0 a 1. */
  function strier(p, bandes, tons, { graine = 31, pres = null }) {
    const b = X.bruit(graine, 40), rvb = tons.map((t) => octet(X.rvb(t))), n = rvb.length, sx = pres ? pres[0] / L : 0.5;
    bandes.forEach(([x, y, l, h]) => { for (let py = Math.floor(y - h); py <= y + h; py++) for (let px = Math.floor(x * L - l / 2); px < x * L + l / 2; px++) { if (py < 0 || py >= H) continue; const t = (px - x * L) / (l / 2), e = 1 - t * t - ((py - y) / (h * (0.5 + b(px / L * 1.6, y / 40)))) ** 2; if (e <= 0) continue; const feu = Math.max(0, 1 - Math.abs(px / L - sx) * 3); p[py * L + tour(px)] = rvb[borner(Math.floor((0.2 + feu * 0.55 + (py > y ? 0.2 : 0)) * n + trame(px & 3, py)), 0, n - 1)]; } });
  }
  /** Des filets de nuages tres hauts, etires par le vent. [y0, y1] : entre quelles hauteurs ; part : combien. */
  function filer(p, tons, { graine = 40, y0 = 10, y1 = 150, part = 0.4, penche = 0.12 }) {
    const a = X.bruit(graine, 9), b = X.bruit(graine + 1, 31), rvb = tons.map((t) => octet(X.rvb(t))), n = rvb.length;
    for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) { const v = (y + x * penche) / H, f = a(x / L * 0.5, v * 1.7) * 0.6 + b(x / L * 0.35, v * 2.6) * 0.4, bord = Math.min(1, (y - y0) / 30, (y1 - y) / 40), k = (f - (1 - part * 0.8)) * 4 * bord; if (k + trame(x, y) * 0.5 > 0.16) p[y * L + x] = rvb[borner(Math.floor(k * n + trame(x, y)), 0, n - 1)]; }
  }
  /** Les brumes des estampes : de longues nappes plates aux bouts ronds, empilees, cernees d'un seul trait. nappes : [[x de 0 a 1, y, l, h]]. */
  function gazer(p, nappes, tons) {
    const [trait, creux, corps, clair] = tons.map((t) => octet(X.rvb(t))), lobes = nappes.flatMap(([x, y, l, h], i) => { const e = h * 1.35, cote = i % 2 ? 1 : -1; return [[x * L + cote * l * 0.2, y - e * 0.86, l * 0.52, e * 0.9], [x * L, y, l, e], [x * L - cote * l * 0.24, y + e * 0.84, l * 0.44, e * 0.8]]; });
    const remplir = (plus, peindre) => lobes.forEach(([x, y, l, h]) => { const r = h / 2, x0 = x - l / 2 + r, x1 = x + l / 2 - r; for (let py = Math.floor(y - r - plus); py <= y + r + plus; py++) for (let px = Math.floor(x0 - r - plus); px <= x1 + r + plus; px++) { const u = px < x0 ? x0 - px : px > x1 ? px - x1 : 0; if (Math.hypot(u, py - y) > r + plus || py < 0 || py >= H) continue; p[py * L + tour(px)] = peindre((py - y) / r, px, py); } });
    remplir(1.3, () => trait); remplir(0, (v, px, py) => (v > 0.34 + trame(px, py) * 0.5 ? creux : v < -0.44 + trame(px, py) * 0.4 ? clair : corps));
  }
  /** Des draperies de lumiere, dans le ciel du nord. */
  function draper(p, tons, { graine = 60, y = 120, haut = 110 }) {
    const plis = X.bruit(graine, 17), fin = X.bruit(graine + 1, 90), cs = tons.map(X.rvb);
    cs.forEach((c, k) => { for (let x = 0; x < L; x++) { const u = x / L, pied = y + Math.sin(u * 6.283 * 2 + k * 1.9) * 26 + Math.sin(u * 6.283 * 5 + k) * 9 + k * 17, fort = 0.35 + 0.65 * plis(u, k * 0.31), rai = 0.6 + 0.4 * fin(u, k * 0.17); for (let v = 0; v < haut; v++) { const py = Math.round(pied - v); if (py < 0 || py >= LIGNE) continue; const a = (v < 6 ? v / 6 : (1 - v / haut) ** 1.6) * fort * rai * 0.72, i = py * L + x, q = Math.floor(a * 8 + trame(x, py) + 0.5) / 8; if (q > 0) p[i] = octet(melanger(lire(p[i]), c, Math.min(0.9, q))); } } });
  }
  /** Des rideaux de pluie sous un nuage noir. */
  function pleuvoir(p, { x, y, l }, ton, graine) {
    const b = X.bruit(graine, 74), fin = X.bruit(graine + 1, 300), encre = octet(X.rvb(ton));
    for (let py = Math.round(y - 6); py < LIGNE; py++) for (let px = Math.round(x - l / 2); px < x + l / 2; px++) { const q = px - (py - y) * 0.2, t = (px - x) / (l / 2), force = Math.max(0, b(q / L, 0.4) * 1.5 - 0.42) * (1 - t * t) * (0.8 + (fin(q / L, py / 900) - 0.5) * 0.9), k = py * L + tour(px); if (borner(force, 0, 1) * 0.8 + trame(px & 3, py) > 0.5 && !(p[k] >>> 24)) p[k] = encre; }
  }

  /** Une rangee de nuages, d'un bord a l'autre. l, h : [moins, plus]. */
  const rang = (d, n, y, l, h, plus = {}) => Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5 + (d() - 0.5) * 0.7) / n) * L, y: y + (d() - 0.5) * 4, l: l[0] + d() * (l[1] - l[0]), h: h[0] + d() * (h[1] - h[0]), ...plus }));
  /** Les ciels, par genre : ce qui est loin, pose sur l'horizon. */
  const LOIN = {
    tours: (d) => [...rang(d, 6, LIGNE - 2, [190, 280], [30, 52]), ...[[0.1, 330, 128], [0.36, 250, 84], [0.6, 300, 104], [0.88, 390, 168]].map(([x, l, h]) => ({ x: (x + (d() - 0.5) * 0.08) * L, y: LIGNE - 3, l, h })), ...rang(d, 7, LIGNE, [150, 230], [20, 36])],
    moutons: (d) => [...rang(d, 5, LIGNE - 88, [90, 260], [12, 24]), ...rang(d, 4, LIGNE - 44, [120, 330], [16, 36]), ...rang(d, 6, LIGNE - 2, [150, 330], [18, 46])],
    basses: (d) => rang(d, 8, LIGNE - 1, [170, 280], [18, 34]),
    plafond: (d) => [[-24, 8, [210, 340], [15, 24]], [-46, 7, [260, 420], [24, 38]], [-84, 6, [360, 560], [40, 62]], [-140, 5, [460, 720], [64, 92]], [-206, 4, [620, 900], [92, 130]]].flatMap(([y, n, l, h]) => rang(d, n, LIGNE + y, l, h, { plat: 0.25 })),
    enclume: (d) => [...rang(d, 6, LIGNE - 2, [190, 280], [26, 40]), { x: L * 0.72, y: LIGNE - 92, l: 620, h: 96, plat: 0.5 }, { x: L * 0.7, y: LIGNE - 70, l: 360, h: 150 }, { x: L * 0.24, y: LIGNE - 84, l: 420, h: 80, plat: 0.4 }],
    mer_nues: (d) => [[4, 14, [70, 130], [9, 15]], [16, 12, [110, 200], [15, 24]], [34, 9, [170, 300], [24, 38]], [62, 7, [260, 420], [38, 56]]].flatMap(([y, n, l, h]) => rang(d, n, LIGNE + y, l, h, { plat: 0.3 })), // vue de haut : elle va de l'horizon au pied du tableau
    mur: (d) => [...rang(d, 5, LIGNE - 2, [420, 560], [150, 210]), ...rang(d, 6, LIGNE, [320, 440], [90, 140]), ...rang(d, 8, LIGNE + 2, [220, 320], [50, 80])],
  };
  /** Ce qui passe plus haut et plus pres. */
  const PRES = {
    moutons: (d) => [...rang(d, 5, 62, [150, 250], [24, 38]), ...rang(d, 6, 128, [100, 170], [16, 26])],
    gros: (d) => rang(d, 3, 92, [260, 380], [48, 74]),
    epars: (d) => rang(d, 4, 74, [120, 220], [18, 30]),
    plafond: (d) => rang(d, 4, 70, [420, 700], [70, 110], { plat: 0.2 }),
  };

  // --- ce qui n'est qu'a un pays ------------------------------------------------------------------------------------
  /** Le Fuji : { x, h, l }. Une pente qui se creuse, un sommet coupe, la neige qui descend en griffes. */
  function fuji(p, { x, h, l, tons = ['#2c4474', '#44648c', '#6c8ca4', '#a4b8b4'] }, brume) {
    const cs = tons.map(X.rvb), air = X.rvb(brume), b = X.bruit(5, 90), cx = x * L;
    for (let px = Math.round(cx - l / 2); px < cx + l / 2; px++) { const t = Math.abs(px - cx) / (l / 2), cime = Math.min(h, h * 1.13 * (1 - t) ** 1.75); if (cime < 1) continue; const g0 = b(px / L * 2, 0.2); for (let y = Math.round(LIGNE - cime); y < LIGNE + 3; y++) { const v = (LIGNE - y) / h, g = trame(px, y), neige = v > 0.62 + (g0 - 0.5) * 0.5 + (b(px / L, y / H) - 0.5) * 0.14, jour = px < cx, c = neige ? (jour ? [255, 250, 240] : [186, 200, 224]) : cs[borner(Math.floor((jour ? 1.6 : 0.4) + v * 1.2 + g), 0, 3)]; p[y * L + tour(px)] = octet(melanger(c, air, borner(0.62 - v * 0.8 + g * 0.1, 0, 0.62))); } }
  }
  /** La cage a oiseaux : des fils tendus du zenith a l'horizon. */
  function cager(p) {
    const clair = octet([255, 244, 236]), ombre = octet([206, 132, 132]);
    for (let k = -9; k <= 9; k++) { const a = Math.sin((k + 0.5) / 10 * 1.5); for (let q = 0; q < 1; q += 0.0011) { const x = Math.round(L / 2 + a * L * 0.66 * Math.sin(q * 1.571)), y = Math.round(LIGNE + 2 - Math.cos(q * 1.571) * (LIGNE + 46)); if (y < 0 || x < 0 || x >= L) continue; p[y * L + x] = clair; if (x + 1 < L && trame(x, y) > 0) p[y * L + x + 1] = ombre; } }
  }
  const ARC = ['#f87c74', '#fcb068', '#fce88c', '#a0e09c', '#84c8f0', '#9c94e0'];
  function irriser(p, x) { const cs = ARC.map(X.rvb), cx = x * L, cy = LIGNE + 30; for (let y = 0; y < LIGNE; y++) for (let px = Math.floor(cx - 260); px < cx + 260; px++) { const r = Math.hypot(px - cx, y - cy), k = Math.floor((250 - r) / 5); if (k < 0 || k > 5) continue; const i = y * L + tour(px); p[i] = octet(melanger(lire(p[i]), cs[k], trame(px, y) > 0 ? 0.42 : 0.3)); } }

  // --- la terre, au loin ------------------------------------------------------------------------------------------------------
  /** Profils : la hauteur de la terre, de 0 a 1, en x (de 0 a 1). Sans couture. */
  const PROFILS = {
    collines: (g) => { const a = X.bruit(g, 6), b = X.bruit(g + 1, 14); return (u) => a(u, 0.3) * 0.72 + b(u, 0.5) * 0.28; },
    dunes: (g) => { const a = X.bruit(g, 5), b = X.bruit(g + 1, 11); return (u) => { const v = a(u, 0.4); return (v < 0.62 ? v / 0.62 : (1 - v) / 0.38) * 0.8 + b(u, 0.2) * 0.2; }; },
    iles: (g) => { const a = X.bruit(g, 8), b = X.bruit(g + 1, 34); return (u) => Math.max(0, a(u, 0.3) - 0.58) * 2.1 * (0.75 + b(u, 0.4) * 0.5); },
  };
  /**
   * Une ligne de terre a l'horizon. genre : son profil ; h : sa hauteur ; pied : ou elle finit, en pixels sous l'horizon ; tons : du creux a l'arete ; cote : d'ou vient le soleil, -1 ou 1 ;
   * part : [milieu, largeur], de 0 a 1, une terre qui ne barre pas tout l'horizon ; brume, voile : la couleur de l'air, et combien il en reste devant.
   */
  /** Une plaine, du pied des collines vers nous. bas : pixels sous l'horizon. Des sillons couches qui s'elargissent ; champs : des parcelles, chacune sa culture et sa haie. Renvoie le ton, de 0 a 1. */
  function plaine(x, bas, sillon, champs) {
    const loin = Math.log2(1 + bas / 5), ride = sillon((x / L) * (1.6 / (1 + bas * 0.03)) + 0.1, loin * 0.9) - 0.5; if (!champs) return 0.44 + ride * 0.8;
    const rang = Math.floor(loin * 2.2), large = 26 + rang * rang * 9, u = x / large + rang * 0.37 + bas * 0.012 * (rang % 2 ? 1 : -1), num = Math.floor(u), k = Math.abs(Math.sin(num * 12.9 + rang * 78.2) * 43758.5) % 1, haie = u - num < 1.6 / large || loin * 2.2 - rang < 0.09;
    return haie ? 0.06 : 0.22 + k * 0.62 + ride * 0.24 + (k > 0.5 && bas % (2 + rang) === 0 ? -0.14 : 0);
  }
  function* crete(p, { genre = 'collines', h = 60, pied = 4, part = null, tons, graine = 80, cote = 1, brume, voile = 0.4, champs = false }) {
    const f = PROFILS[genre](graine), relief = X.bruit(graine + 5, 47), fin = X.bruit(graine + 6, 140), sillon = X.bruit(graine + 7, 24), air = X.rvb(brume), cs = tons.map((t) => melanger(X.rvb(t), air, voile)), n = cs.length, fenetre = (u) => { if (!part) return 1; const e = Math.abs((u - part[0] + 1.5) % 1 - 0.5) / (part[1] / 2); return e >= 1 ? 0 : (1 - e * e) ** 0.6; }, haut = Float64Array.from({ length: L + 1 }, (_, x) => f(x / L) * h * fenetre(x / L));
    const lever = (x) => {
      const cime = haut[x]; if (cime < 1) return; const pente = (haut[(x + 3) % L] - haut[(x - 3 + L) % L]) / 6 * -cote;
      for (let y = Math.round(LIGNE - cime); y < LIGNE + pied; y++) { const v = (y - LIGNE + cime) / Math.max(6, cime), pli = (relief(x / L + v * 0.05, v * 0.6) - 0.5) * 1.1 + (fin(x / L, y / H * 3) - 0.5) * 0.5, g = trame(x, y), bas = y - LIGNE, plat = bas > 2 && pied > 20, e = plat ? plaine(x, bas, sillon, champs) : 0.5 + borner(pente * 0.42, -0.4, 0.4) + pli * 0.5 - v * 0.24, c = cs[borner(Math.floor(e * n + g * 0.9), 0, n - 1)]; p[y * L + x] = octet(melanger(c, air, plat ? borner(0.5 - bas * 0.007 + g * 0.08, 0, 0.6) : borner(v * 0.55 + g * 0.1, 0, 0.6))); }
    };
    for (let x = 0; x < L; x++) { if (x % (BANDE * 4) === 0) yield; lever(x); }
  }
  /** Une nappe d'air entre deux plans : ce qui est deja peint s'y perd, de plus en plus vers le bas. y0, y1 : ou elle commence, ou elle est pleine ; fort : ce qu'elle cache en bas, de 0 a 1. */
  function voiler(p, air, y0, y1, fort) {
    for (let y = Math.max(0, Math.round(y0)); y < H; y++) { const k = fort * borner((y - y0) / (y1 - y0), 0, 1); for (let x = 0; x < L; x++) { const i = y * L + x; if (!p[i]) continue; const q = Math.floor(k * 10 + trame(x, y) + 0.5) / 10; if (q > 0) p[i] = octet(melanger(lire(p[i]), air, Math.min(0.92, q))); } }
  }
  /**
   * Des montagnes : trois plans de pics, l'air entre eux. Chaque pic a son arete, un versant au soleil, l'autre a l'ombre, et des ravins qui descendent du sommet. raide : la finesse des pics ; neige : la part du haut qui est blanche ;
   * plat : des sommets tranches net, comme a Drum. Le reste comme une ligne de terre.
   */
  function* dresser(p, { h = 60, pied = 4, part = null, tons, graine = 80, cote = 1, neige = 0, brume, voile = 0.4, raide = 1, plat = 0 }) {
    const d = X.des(graine), dent = X.bruit(graine + 5, 64), air = X.rvb(brume), n = tons.length, dans = (x) => { if (!part) return 1; const e = Math.abs((x / L - part[0] + 1.5) % 1 - 0.5) / (part[1] / 2); return e >= 1 ? 0 : (1 - e * e) ** 0.5; };
    for (let plan = 0; plan < 3; plan++) {
      const loin = voile + (1 - voile) * 0.56 * (2 - plan) / 2, cs = tons.map((t) => melanger(X.rvb(t), air, loin)), blanc = melanger([255, 255, 255], air, loin * 0.75), bleu = melanger([164, 184, 216], air, loin * 0.75), combien = Math.round((6 + plan * 2.4) * raide ** 0.7);
      const pics = Array.from({ length: combien }, (_, i) => { const x = (i + 0.1 + d() * 0.8) / combien * L, m = h * (0.34 + d() ** 0.8 * 0.66) * (1.08 - plan * 0.27) * dans(x); return { x, m, l: m * (plat ? 0.3 + d() * 0.24 : 0.95 + d() * 0.6) / raide ** 0.8 + 6, tord: d() * 9, epaules: [0.3 + d() * 0.4, 0.3 + d() * 0.4] }; }).filter((q) => q.m > 5).sort((q, w) => w.m - q.m);
      const lever = ({ x, m, l, tord, epaules }) => { const y0 = LIGNE - m, flanc = (v, s) => (plat ? 0.8 + 0.5 * Math.min(1, v) ** 3 : Math.min(1.5, v) ** 0.9 * (1 + 0.24 * Math.exp(-(((v - epaules[s]) / 0.13) ** 2)) * v)) + (dent(v * 0.13 + s * 0.5, tord * 0.11) - 0.5) * 0.44 * Math.min(1, v * 3); for (let y = Math.floor(y0); y < LIGNE + pied; y++) {
        const v = (y - y0) / m, gauche = l * flanc(v, 0), droite = l * flanc(v, 1), arete = x + (dent(tord * 0.1, v * 0.07 + tord) - 0.5) * l * 0.42 * Math.min(1, v * 1.6);
        for (let px = Math.floor(x - gauche); px <= x + droite; px++) {
          const u = (px - arete) / Math.max(5, px < arete ? gauche : droite), jour = u * cote > 0, g = trame(px & 3, y), ravin = dent(tord * 0.13 + u * 0.075, v * 0.03 + tord * 0.21) - 0.5, menu = dent(tord * 0.31 + u * 0.21 + v * 0.05, v * 0.12) - 0.5, e = (jour ? 0.72 : 0.24) + ravin * (jour ? 0.62 : 0.4) + menu * 0.3 - v * 0.1;
          const blanche = neige && v < neige + ravin * 0.62 + menu * 0.2, c = blanche ? (jour ? (ravin < -0.26 ? bleu : blanc) : ravin > 0.27 ? blanc : bleu) : cs[borner(Math.floor(e * n + g * 0.6), 0, n - 1)]; p[y * L + tour(px)] = octet(melanger(c, air, borner(v * 0.42 + g * 0.08 - 0.12, 0, 0.5)));
        }
      } };
      for (const pic of pics) { yield; lever(pic); }
      yield; if (pied > 10 && plan === 2) for (let y = LIGNE + 6; y < H; y++) for (let x = 0; x < L; x++) if (!p[y * L + x]) p[y * L + x] = octet(melanger(cs[1], air, 0.5));
      yield; voiler(p, air, LIGNE - h * (0.42 - plan * 0.12), LIGNE + 10 + plan * 14, 0.62 - plan * 0.1);
    }
  }
  /** Les boules de feuilles d'une cime ronde : [place sur la largeur, hauteur, rayon], en parts de sa demi-largeur. */
  const CIMES = [[[0, 0, 0.72], [-0.55, 0.36, 0.5], [0.52, 0.42, 0.52], [-0.18, 0.62, 0.56], [0.3, 0.74, 0.46]], [[-0.2, 0.06, 0.62], [0.36, 0, 0.6], [-0.62, 0.5, 0.42], [0.66, 0.5, 0.4], [0, 0.6, 0.66]], [[0.1, -0.1, 0.58], [-0.4, 0.28, 0.56], [0.5, 0.34, 0.5], [0.02, 0.62, 0.62], [-0.66, 0.72, 0.36]]];
  /** Une foret au loin : quatre plans de cimes, l'air entre eux, et le sous-bois sombre au pied. pointe : des sapins ; des boules de feuilles sinon. */
  function* boiser(p, { h = 26, tons, graine = 90, brume, voile = 0.4, cote = 1, rangs = 4, pointe = false }) {
    const d = X.des(graine), air = X.rvb(brume), feuille = X.bruit(graine + 2, 190), n = tons.length, houle = X.bruit(graine + 3, 7);
    for (let r = 0; r < rangs; r++) {
      const pres = r / (rangs - 1), k = Math.min(0.88, voile * (1.7 - pres * 0.85)), cs = tons.map((t) => octet(melanger(X.rvb(t), air, k))), nuit = octet(melanger(X.rvb(tons[0]).map((v) => v * 0.8), air, k)), sol = LIGNE + 2 + pres * 26, combien = Math.round((pointe ? 128 : 92) - r * 13);
      const planter = ({ x, m, l, forme }) => {
        const cime = sol - m * (0.62 + houle(x / L, r * 0.23) * 0.76), cy = cime + l * 0.7, x0 = Math.floor(x - l * 1.15), x1 = Math.ceil(x + l * 1.15), fond = Math.min(H, Math.round(sol + 10 + r * 6));
        for (let y = Math.max(0, Math.floor(cime - l * 0.3)); y < fond; y++) for (let px = x0; px <= x1; px++) {
          const f = feuille(px / L, y / H * 0.5) - 0.5, g = trame(px & 3, y); let e = -1;
          if (pointe) { const v = (y - cime) / (sol - cime), etage = (v * 5.5) % 1, large = l * (0.1 + v * 0.75) * (0.62 + etage * 0.5), u = (px - x) / large; if (v < 0 || v > 1 || Math.abs(u) > 1 + f * 0.5) { if (v < 0.72 || Math.abs(px - x) > l * 0.5) continue; } else e = 0.5 + u * cote * 0.3 - (etage - 0.42) * 0.5 + f * 0.5; }
          else { let z = 0; for (const [a, b, q] of CIMES[forme]) { const u = (px - x - a * l) / (q * l), w = (y - cy - b * l) / (q * l), s = 1 - u * u - w * w + f * 0.5; if (s <= 0 || Math.sqrt(s) * q + b * 0.55 <= z) continue; z = Math.sqrt(s) * q + b * 0.55; e = 0.48 + u * cote * 0.24 - w * 0.36 - b * 0.16 + f * 0.42; } if (e < 0 && (y < cy + l * 0.5 || Math.abs(px - x) > l * 0.72)) continue; }
          p[y * L + tour(px)] = e < 0 ? nuit : cs[borner(Math.floor(e * n + g * 0.7), 0, n - 1)];
        }
      };
      const cimes = Array.from({ length: combien }, (_, i) => ({ x: (i + d()) / combien * L, m: h * (0.62 + r * 0.05 + d() * 0.5), l: (pointe ? 7 : 9.5) + r * (pointe ? 1.5 : 2.4) + d() * 5, forme: Math.floor(d() * 3) })).sort((q, w) => w.m / w.l - q.m / q.l);
      for (let y = Math.round(sol - h * 0.34); y < Math.min(H, sol + 10 + r * 6); y++) for (let x = 0; x < L; x++) p[y * L + x] = nuit; // le sous-bois : pas de trou de ciel entre deux troncs
      for (const [i, cime] of cimes.entries()) { if (i % BANDE === 0) yield; planter(cime); }
      if (r === rangs - 1) for (let y = LIGNE + 12; y < H; y++) for (let x = 0; x < L; x++) if (!p[y * L + x]) p[y * L + x] = nuit;
      yield; voiler(p, air, sol - h * 0.55, sol + 16, 0.5 - pres * 0.12);
    }
  }
  /** Des toits et des fenetres allumees. */
  function batir(p, { h = 40, tons, graine = 95, brume, voile = 0.4, vitre = '#ffd98a', pied = 14 }) {
    const d = X.des(graine), air = X.rvb(brume), cs = tons.map((t) => octet(melanger(X.rvb(t), air, voile))), feu = octet(X.rvb(vitre)); let x = 0;
    while (x < L) { const l = 14 + Math.floor(d() * 22), m = Math.floor(h * (0.35 + d() * 0.65)), toit = 5 + Math.floor(d() * 9), k = d(); for (let i = 0; i < l && x + i < L; i++) { const t = Math.round(Math.max(0, toit - Math.abs(i - l / 2) * toit * 2 / l)); for (let y = LIGNE - m - t; y < LIGNE + pied; y++) { const mur = y >= LIGNE - m, v = (y - LIGNE + m); p[y * L + x + i] = mur && v % 9 > 3 && v % 9 < 7 && i % 7 > 2 && i % 7 < 5 && i < l - 2 && Math.sin((x + i - i % 7) * 7.3 + (y - v % 9)) > 0.1 ? feu : cs[borner(mur ? (i < l * 0.4 ? 1 : 0) + (k > 0.6 ? 1 : 0) : i < l / 2 ? 3 : 2, 0, cs.length - 1)]; } } x += l + (d() < 0.25 ? 6 : 0); }
  }

  const cote = (vers) => (vers[0] < 0 ? -1 : 1); // le versant que le soleil eclaire
  /** Ce qui se peint d'un geste, et non bouffee par bouffee. G : la graine du lieu ; vers : d'ou vient le soleil ; astre : sa place dans l'image. */
  const FAIRE = (G, vers, astre, brume) => ({
    strie: (p, tons, o) => strier(p, o.bandes || Array.from({ length: 9 }, (_, i) => { const d = X.des(G * 13 + i * 7); return [d(), LIGNE - 8 - d() * (o.haut || 120), 180 + d() * 300, 2.4 + d() * 3]; }), tons, { graine: G + 31, pres: astre }),
    filets: (p, tons, o) => filer(p, tons, { graine: G + 40, ...o }),
    gazes: (p, tons, o) => gazer(p, o.nappes, tons),
    aurore: (p, tons, o) => draper(p, tons, { graine: G + 60, ...o }),
    pluie: (p, tons, o) => pleuvoir(p, { x: (o.x || 0.7) * L, y: LIGNE - (o.y || 80), l: o.l || 420 }, tons[0], G + 71),
    foret: (p, tons, o) => boiser(p, { graine: G + 90, tons, brume, cote: cote(vers), ...o }),
    monts: (p, tons, o) => dresser(p, { graine: G + 80, tons, brume, cote: cote(vers), ...o }),
    aiguilles: (p, tons, o) => dresser(p, { graine: G + 80, tons, brume, cote: cote(vers), raide: 1.9, ...o }),
    tables: (p, tons, o) => dresser(p, { graine: G + 80, tons, brume, cote: cote(vers), plat: 1, ...o }),
    ville: (p, tons, o) => batir(p, { graine: G + 95, tons, brume, ...o }),
  });
  const GENRES = [LOIN, PRES, PROFILS, FAIRE(0, [0, 0, 0], null, '#000000')].flatMap(Object.keys);

  // --- l'image d'un lieu -------------------------------------------------------------------------------------------------------------
  /** Peint tout un horizon, par morceaux. Renvoie { fond, loin, terre, pres } : des toiles ; terre et pres peuvent manquer. ciel.amers : ce qu'on reconnait au loin (js/hd/amers.js), peint avec la terre, derriere elle ou devant. */
  function* peindreParBouts(ciel) {
    const a = ciel.astre || {}, astre = a.r || a.feu ? [(a.x === undefined ? 0.7 : a.x) * L, LIGNE - (a.y === undefined ? 40 : a.y)] : null, brume = ciel.brume, G = ciel.graine || 5, vers = ciel.vers || [((a.x === undefined ? 0.7 : a.x) - 0.5) * 1.6, -0.75, 0.3];
    const poser = (l) => (l || []).map(([genre, tons, plus = {}]) => ({ genre, tons, plus })), reste = { loin: poser(ciel.loin), terre: poser(ciel.terre), pres: poser(ciel.pres) };
    const faire = FAIRE(G, vers, astre, brume);
    const amers = ciel.amers || [], dresserAmers = (p, avant) => AMERS.peindre(p, amers.filter((q) => Boolean((q[1] || {}).avant) === avant), { L, H, LIGNE, cote: cote(vers), brume });
    const poserUn = (p, { genre, tons, plus }, i, genres) => { const g = G + i * 17 + (plus.graine || 0); if (faire[genre]) return faire[genre](p, tons, plus); if (PROFILS[genre]) return crete(p, { genre, tons, graine: g + 80, cote: cote(vers), brume, ...plus }); return nuer(p, (plus.liste ? plus.liste.map(([x, y, w, h]) => ({ x: x * L, y: LIGNE - y, l: w, h })) : (genres[genre] || LOIN[genre] || PRES[genre])(X.des(g))), tons, { graine: g, vers, pres: astre, brume, fondre: genres === LOIN ? 0.34 : 0, ...plus }); }; // ce qui se peint en plusieurs fois renvoie son travail, a mener
    function* couche(l, genres, puis, dabord) { if (!l.length && !puis) return null; return yield* toile(function* (p) { if (dabord) dabord(p); for (const [i, q] of l.entries()) { const suite = poserUn(p, q, i, genres); if (suite) yield* suite; yield; } if (puis) puis(p); }); }
    const nu = yield* fond(ciel), sus = [...reste.loin.filter((q) => q.genre === 'aurore').map((q) => (p) => faire.aurore(p, q.tons, q.plus)), ...(ciel.arc ? [(p) => irriser(p, 0.42)] : []), ...(ciel.fuji ? [(p) => fuji(p, ciel.fuji, brume)] : [])]; // ce qui se peint a meme le ciel
    if (sus.length) { const c = nu.getContext('2d'), im = c.getImageData(0, 0, L, H), p = new Uint32Array(im.data.buffer); for (const f of sus) { yield; f(p); } c.putImageData(im, 0, 0); }
    return { fond: nu, loin: yield* couche(reste.loin.filter((q) => q.genre !== 'aurore'), LOIN), terre: yield* couche(reste.terre, LOIN, amers.length ? (p) => dresserAmers(p, true) : null, (p) => dresserAmers(p, false)), pres: yield* couche(reste.pres, PRES, ciel.cage ? cager : null) };
  }
  /** Le meme, d'un trait. */
  const peindre = (ciel) => X.finir(peindreParBouts(ciel));

  const peints = new Map(); // les derniers ciels peints : { images, textures }
  const texture = (t) => { const q = new T.CanvasTexture(t); q.colorSpace = T.SRGBColorSpace; q.magFilter = T.NearestFilter; q.minFilter = T.LinearFilter; q.generateMipmaps = false; q.wrapS = T.RepeatWrapping; return q; };
  /** Les images d'un ciel, peintes une fois, par morceaux, puis gardees tant qu'on ne part pas trop loin. */
  function* appreter(ciel) {
    const cle = JSON.stringify(ciel), neuves = peints.has(cle) ? null : yield* peindreParBouts(ciel); let q = peints.get(cle); peints.delete(cle);
    if (!q) q = Object.fromEntries(Object.entries(neuves).filter(([, t]) => t).map(([k, t]) => [k, texture(t)])); peints.set(cle, q);
    if (peints.size > GARDES) { const [vieux, l] = peints.entries().next().value; Object.values(l).forEach((t) => t.dispose()); peints.delete(vieux); } return q;
  }
  const images = (ciel) => X.finir(appreter(ciel));

  // --- la mer, jusqu'a l'horizon ------------------------------------------------------------------------------------------------------
  const LARGE_V = 'varying vec2 vQ; varying float vX, vP; void main(){ vQ = uv; vec4 m = modelMatrix * vec4(position, 1.); vX = m.x; vec4 v = viewMatrix * m; vP = -v.z; gl_Position = projectionMatrix * v; }';
  // vQ.y : 0 la ou la vraie mer s'arrete, 1 a l'horizon. Les vagues se serrent et ralentissent en s'eloignant ; le pied suit le monde, l'horizon suit l'oeil.
  const LARGE_F = `uniform float temps, haut, soleil, oeil, force; uniform vec3 c0, c1, c2, c3, brume, route; uniform vec2 brumeZ; varying vec2 vQ; varying float vX, vP;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float trame(vec2 q){ vec2 a = mod(q, 4.), b = floor(a * .5); a = mod(a, 2.); return (mod(a.x * 2. + a.y * 3., 4.) * 4. + mod(b.x * 2. + b.y * 3., 4.)) / 16. - .47; }
    void main(){
      vec2 px = floor(vec2(vX - oeil, vQ.y * haut) * ${PAS}.); vec2 q = (px + .5) / ${PAS}.; float y = clamp(q.y / haut, 0., .985), t = 1. - y, d = -log(t), x = q.x + oeil * t, g = trame(px);
      float houle = n(vec2(x * .34 + temps * .05, d * 4. - temps * .2)), clapot = n(vec2(x * 1.4 + temps * .16, d * 11. - temps * .35)), fil = n(vec2(x * 4.2 - temps * .25, d * 25. + temps * .6)), k = houle * .3 + clapot * .44 + fil * .26 + g * .1;
      vec3 c = mix(c0, c1, k < .36 ? 0. : k < .47 ? .4 : k < .57 ? .75 : 1.); if (k > .67) c = mix(c1, c2, mix(.3, .75, y)); float r = exp(-pow((q.x - soleil) / (1.1 + t * 2.6), 2.)); c = mix(c, brume, mix(smoothstep(brumeZ.x, brumeZ.y, vP) * .85, .88, y*y));
      c = mix(c, route, step(.62, r * .7 * force + (k - .42) * 1.1) * min(1., r * 1.6) * .9); gl_FragColor = vec4(c, 1.); }`;
  const HAUT_MER = (H - LIGNE) / PAS; // ce que la mer peinte prend sur le tableau, en cases

  // --- la foudre --------------------------------------------------------------------------------------------------------------------------
  const CALME = 7.5, REPLIQUE = 0.16;
  const eclairer = (t) => { const tour3 = Math.floor(t / CALME), h = Math.abs(Math.sin(tour3 * 91.7) * 43758.5) % 1, u = t % CALME - h * 3; return { tour: tour3, h, coup: u > 0 && u < 0.09 ? 1 : u > REPLIQUE && u < REPLIQUE + 0.13 ? 0.7 : u > 0 && u < 0.6 ? 0.25 * (1 - u / 0.6) : 0 }; };
  const foudre = (graine) => X.sprite(60, 150, (c) => { const d = X.des(graine), tirer = (x, y, long, force) => { let u = x, v = y; for (let k = 0; k < long; k++) { u += (d() - 0.5) * 3.4; v += 1; if (k % 9 === 0) u += (d() - 0.5) * 11; c.fillStyle = force > 1 ? '#fffdf4' : '#d8ccff'; c.fillRect(Math.round(u), Math.round(v), force > 1 ? 2 : 1, 2); if (force > 1 && d() < 0.045) tirer(u, v, 16 + d() * 26, 1); } }; tirer(32, 0, 148, 2); });

  // --- l'ensemble ---------------------------------------------------------------------------------------------------------------------------
  const SUIT = { fond: 1, loin: 0.97, terre: 0.93, pres: 0.95 }, VENT = { loin: 0.0007, pres: 0.0021 }, REDRESSE = 1.1; // SUIT : combien une couche suit l'oeil, 1 : elle est a l'infini ; VENT : largeurs d'image par seconde ; REDRESSE : l'oeil plonge, ce qui tasse le tableau
  const NET = { alphaTest: 0.5 }; // tout ou rien : une matiere transparente se dessinerait apres les arbres et les maisons, donc par-dessus
  /**
   * Dresse le tableau du lointain derriere un lieu. ciel : voir js/heures.js ; z : ou il se dresse ; niveau : la hauteur de l'eau ; eau : les quatre couleurs de la mer ; brume : [couleur, debut, fin].
   * Renvoie { groupe, suivre(oeil), animer(t, calme) : l'eclat de la foudre, de 0 a 1, liberer }.
   */
  function monter({ ciel, z, niveau, eau, brume }) {
    const g = new T.Group(), l = L / PAS, bas = (H - LIGNE) / PAS, q = images(ciel), miens = [], decors = {}, a = ciel.astre || {}, soleil = ((a.x === undefined ? 0.7 : a.x) - 0.5) * l;
    const plan = (nom, ordre, plus) => { const map = q[nom].clone(); map.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(l, H / PAS), new T.MeshBasicMaterial({ map, fog: false, depthWrite: false, depthTest: false, ...plus })); m.position.y = H / PAS / 2; m.renderOrder = ordre; m.frustumCulled = false; g.add(m); miens.push(m); return m; };
    decors.fond = plan('fond', -30, {}); if (q.loin) decors.loin = plan('loin', -28, NET);
    let large = null; if (ciel.mer !== false) {
      const u = Object.fromEntries(eau.map((c, i) => ['c' + i, { value: new T.Color(c) }])), m = new T.ShaderMaterial({ uniforms: { ...u, temps: { value: 0 }, haut: { value: bas }, soleil: { value: soleil }, oeil: { value: 0 }, force: { value: a.reflet === undefined ? 1 : a.reflet }, brume: { value: new T.Color(ciel.brume || brume[0]) }, route: { value: new T.Color(a.route || ciel.lueur || '#fff4d8').multiplyScalar(1.25) }, brumeZ: { value: new T.Vector2(brume[1], brume[2]) } }, vertexShader: LARGE_V, fragmentShader: LARGE_F, depthWrite: false, depthTest: false });
      large = new T.Mesh(new T.PlaneGeometry(l, bas), m); large.position.y = bas / 2; large.renderOrder = -27; large.frustumCulled = false; g.add(large); miens.push(large);
    }
    if (q.terre) decors.terre = plan('terre', -26, NET); if (q.pres) decors.pres = plan('pres', -25, NET);
    const eclairs = ciel.foudre ? [21, 34, 55].map((n) => { const m = new T.Mesh(new T.PlaneGeometry(2.2, 5), new T.MeshBasicMaterial({ map: texture(foudre(n)), transparent: true, fog: false, depthWrite: false, depthTest: false, color: new T.Color('#ffffff').multiplyScalar(2.2) })); m.position.y = bas + 2.6; m.renderOrder = -27.5; m.visible = false; m.frustumCulled = false; g.add(m); miens.push(m); return m; }) : [];
    const vie = LOINTAINS3D.monter(g, { l, ligne: bas, ciel, ton: ciel.brume || brume[0], part: SUIT.terre, pas: PAS }); miens.push(...vie.figures);
    g.position.set(0, niveau, z); g.scale.y = REDRESSE; let ou = 0;
    const suivre = (oeil) => { g.position.x = oeil.position.x; ou = oeil.position.x; if (large) large.material.uniforms.oeil.value = ou; }, glisser = (t) => Object.entries(decors).forEach(([nom, m]) => { m.material.map.offset.x = ou * (1 - SUIT[nom]) / l + t * (VENT[nom] || 0) * (ciel.vent || 1); });
    const animer = (t, calme) => {
      const tt = calme ? 0 : t; glisser(tt); vie.animer(tt, ou); if (large) large.material.uniforms.temps.value = tt; if (!eclairs.length || calme) { eclairs.forEach((m) => { m.visible = false; }); return 0; }
      const { tour: n, h, coup } = eclairer(t); eclairs.forEach((m, i) => { m.visible = coup > 0.5 && n % 3 === i; m.position.x = (h - 0.5) * 24; }); if (decors.loin) decors.loin.material.color.setRGB(1 + coup * 0.8, 1 + coup * 0.8, 1 + coup * 1.2); return coup;
    };
    const liberer = () => miens.forEach((m) => { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); });
    return { groupe: g, suivre, animer, liberer };
  }

  return { GENRES, monter, peindre, appreter, L, H, LIGNE, PAS, HAUT_MER };
})(THREE, TEXTURES, AMERS, LOINTAINS3D);
