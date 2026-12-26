// Les grands murs : des images de 128 x 128, ou aucune pierre, aucune planche ne ressemble a sa voisine. Elles habillent ce qui est trop large pour une image de 32 x 32. Globale PAREMENTS.
var PAREMENTS = (function (X) {
  'use strict';

  const M = 128, TRAME = 0.55, REPLI = M - 1; // M : cote d'une image, en pixels ; TRAME : force du tramage entre deux tons
  const champ = (f) => { const v = new Float32Array(M * M); for (let y = 0, k = 0; y < M; y++) for (let x = 0; x < M; x++, k++) v[k] = f(x, y); return v; };
  /** Bruit lisse sans couture, avec un pas different en long et en large : le fil du bois, les plis d'une toile. Entre -0.5 et 0.5. */
  function fil(graine, nx, ny) {
    const d = X.des(graine), g = Array.from({ length: nx * ny }, () => d() - 0.5), lisse = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const u = x * nx / M, v = y * ny / M, i = Math.floor(u), j = Math.floor(v), a = lisse(u - i), b = lisse(v - j), i1 = i % nx, i2 = (i + 1) % nx, j1 = (j % ny) * nx, j2 = ((j + 1) % ny) * nx; return (g[j1 + i1] * (1 - a) + g[j1 + i2] * a) * (1 - b) + (g[j2 + i1] * (1 - a) + g[j2 + i2] * a) * b; };
  }
  /** Coupe un rang de M pixels en morceaux de `de` a `a` pixels : [{ x, l, ton, sort }], a partir d'un depart au hasard. */
  function couper(d, de, a) { const l = []; let reste = M; const depart = Math.floor(d() * M); while (reste > 0) { let n = de + Math.floor(d() * (a - de + 1)); if (reste - n < de) n = reste > a ? Math.floor(reste / 2) : reste; l.push({ x: depart + M - reste, l: n, ton: d() - 0.5, sort: d() }); reste -= n; } return l; }
  /** Des rangs de `hauts` pixels, chacun coupe a sa facon. f(piece, i, j, x, y) : la valeur d'un pixel, i et j comptes depuis le coin de la piece. */
  function rangs(graine, hauts, [de, a], f) {
    const d = X.des(graine), v = new Float32Array(M * M); let y0 = 0;
    hauts.forEach((h, r) => { couper(d, de, a).forEach((p) => { const piece = { ...p, h, r }; for (let j = 0; j < h; j++) for (let i = 0; i < p.l; i++) { const x = (p.x + i) & REPLI; v[(y0 + j) * M + x] = f(piece, i, j, x, y0 + j); } }); y0 += h; }); return v;
  }
  const egaux = (h) => Array.from({ length: M / h }, () => h), BRIQUES = Array.from({ length: 24 }, (_, k) => (k % 3 === 2 ? 6 : 5));
  /** Des traits fins qui se promenent : fissures, griffures. */
  function fendre(v, graine, n, valeur, [de, a], pente = 0.5) { const d = X.des(graine); for (let k = 0; k < n; k++) { let x = d() * M, y = d() * M, s = d() < 0.5 ? 1 : -1; const long = de + d() * (a - de); for (let i = 0; i < long; i++) { v[(Math.floor(y) & REPLI) * M + (Math.floor(x) & REPLI)] = valeur; y += 1; x += s * pente * d() * 2; if (d() < 0.16) s = -s; } } return v; }

  const CHAMPS = {
    /** De gros blocs tailles, use aux coins, avec des coulures. */
    blocs() {
      const gros = fil(11, 5, 5), fin = fil(12, 40, 40), coule = fil(13, 34, 4), v = rangs(14, egaux(16), [22, 40], (p, i, j, x, y) => {
        const bas = p.h - 1 - j, droite = p.l - 1 - i; if (bas === 0 || droite === 0) return 0.06; const coin = Math.min(i, droite) + Math.min(j, bas) < 2 + (p.sort > 0.7 ? 2 : 0); if (coin) return 0.16;
        return 0.46 + p.ton * 0.3 + gros(x, y) * 0.24 + fin(x, y) * 0.26 + Math.min(0, coule(x, y) + 0.16) * 0.5 + (j === 0 || i === 0 ? 0.2 : 0) - (bas === 1 || droite === 1 ? 0.13 : 0);
      }); return fendre(v, 15, 5, 0.2, [7, 13]);
    },
    crepi() { const gros = fil(21, 4, 4), moyen = fil(22, 13, 13), fin = fil(23, 50, 50), coule = fil(24, 26, 3), v = champ((x, y) => 0.58 + gros(x, y) * 0.34 + moyen(x, y) * 0.24 + fin(x, y) * 0.24 + Math.min(0, coule(x, y) + 0.2) * 0.4); return fendre(v, 25, 5, 0.24, [9, 22]); },
    /** Des pierres irregulieres, prises dans le mortier. */
    moellon() {
      const n = 8, pas = M / n, d = X.des(31), pts = Array.from({ length: n * n }, (_, k) => ({ x: (k % n + 0.16 + d() * 0.68) * pas, y: (Math.floor(k / n) + 0.16 + d() * 0.68) * pas, ton: d() - 0.5 })), gros = fil(32, 5, 5), fin = fil(33, 44, 44);
      return champ((x, y) => {
        const cx = Math.floor(x / pas), cy = Math.floor(y / pas); let d1 = 1e9, d2 = 1e9, p = null, ex = 0, ey = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = pts[((cy + j + n) % n) * n + (cx + i + n) % n], dx = x - q.x - (Math.floor((cx + i) / n)) * M, dy = (y - q.y - (Math.floor((cy + j) / n)) * M) * 1.25, e = Math.hypot(dx, dy); if (e < d1) { d2 = d1; d1 = e; p = q; ex = dx; ey = dy; } else if (e < d2) d2 = e; }
        const bord = d2 - d1; if (bord < 1.5) return 0.05; return 0.46 + p.ton * 0.34 + gros(x, y) * 0.16 + fin(x, y) * 0.3 + (bord < 3.4 ? (-ex - ey > 0 ? 0.16 : -0.15) : 0);
      });
    },
    /** Des planches couchees, leur fil, leurs noeuds et leurs clous. */
    planche() {
      const gros = fil(41, 4, 16), veine = fil(42, 9, 128); return rangs(43, egaux(8), [34, 72], (p, i, j, x, y) => {
        if (j === 7) return 0; if (i === p.l - 1) return 0.05; if ((i === 2 || i === p.l - 4) && (j === 2 || j === 5)) return 0.08; const noeud = p.sort < 0.35 ? Math.hypot((i - 10 - p.sort * 60) * 0.7, j - 3.4) : 9;
        return 0.44 + p.ton * 0.34 + gros(x, y) * 0.2 + veine(x, y) * 0.42 + (j === 0 ? 0.17 : 0) - (noeud < 1.3 ? 0.34 : noeud < 2.4 ? 0.14 : 0);
      });
    },
    /** Metal poli, glace, or : des reflets en biais, de largeurs inegales. */
    poli() { const onde = fil(51, 5, 5), moyen = fil(52, 14, 14), RAIES = [[0.06, 0.13, 0.36], [0.16, 0.18, 0.26], [0.45, 0.475, 0.24], [0.7, 0.79, 0.3], [0.81, 0.825, 0.24]]; return champ((x, y) => { const q = (((x + y) / M + onde(x, y) * 0.16) % 1 + 1) % 1, r = RAIES.find(([a, b]) => q > a && q < b); return 0.5 + onde(x, y) * 0.2 + moyen(x, y) * 0.16 + (r ? r[2] : 0); }); },
    /** Plastique, laque, porcelaine, bonbon : une seule couleur, a peine nuancee, et de rares reflets doux. */
    lisse() { const gros = fil(55, 3, 3), moyen = fil(56, 9, 9), d = X.des(57), v = champ((x, y) => 0.64 + gros(x, y) * 0.17 + moyen(x, y) * 0.05); for (let k = 0; k < 9; k++) { const x0 = Math.floor(d() * M), y0 = Math.floor(d() * M), l = 5 + Math.floor(d() * 9); for (let i = 0; i < l; i++) for (let j = 0; j < 2; j++) if (j === 0 || (i > 1 && i < l - 2)) v[((y0 + j) & REPLI) * M + ((x0 + i) & REPLI)] = 0.98; } return v; },
    /** De grandes plaques rivetees, la rouille coule sous les rivets. */
    tole() {
      const gros = fil(61, 6, 6), raye = fil(62, 5, 90), coule = fil(63, 40, 4), v = rangs(64, egaux(32), [34, 60], (p, i, j, x, y) => {
        const bas = p.h - 1 - j, droite = p.l - 1 - i; if (bas === 0 || droite === 0) return 0.05; const ri = i === 3 || droite === 4, rj = j === 3 || bas === 4; if ((ri && (j - 3) % 8 === 0 && bas > 3) || (rj && (i - 3) % 9 === 0 && droite > 3)) return 0.98; if (((ri && (j - 4) % 8 === 0) || (rj && (i - 3) % 9 === 0 && (j === 4 || bas === 3))) && j > 1) return 0.18;
        return 0.44 + p.ton * 0.22 + gros(x, y) * 0.24 + raye(x, y) * 0.2 + Math.min(0, coule(x, y) + 0.14) * 0.6 + (j === 0 || i === 0 ? 0.24 : 0);
      }); return fendre(v, 65, 4, 0.7, [5, 12], 1.4);
    },
    tuiles() { const d = X.des(71), tons = Array.from({ length: 256 }, () => d() - 0.5), gros = fil(72, 5, 5), fin = fil(73, 48, 48); return champ((x, y) => { const r = y >> 3, q = (x + (r % 2) * 4) & REPLI, i = q & 7, j = y & 7, t = tons[r * 16 + (q >> 3)]; if (j === 7 || (i === 7 && j > 1) || ((i === 0 || i === 6) && j === 6)) return 0.02; return 0.46 + t * 0.36 + gros(x, y) * 0.24 + fin(x, y) * 0.16 + (j === 0 ? 0.2 : j === 6 ? 0.08 : 0) - (j === 1 ? 0.1 : 0) + (i === 2 ? 0.07 : 0); }); },
    rondins() { const d = X.des(81), tons = Array.from({ length: 16 }, () => d() - 0.5), veine = fil(82, 10, 128), gros = fil(83, 5, 16); return champ((x, y) => { const r = y >> 3, j = y & 7; return j === 7 ? 0.02 : 0.2 + Math.sin((j + 0.6) / 8 * Math.PI) * 0.5 + tons[r] * 0.18 + veine(x, y) * 0.36 + gros(x, y) * 0.2; }); },
    /** Des feuilles jetees les unes sur les autres. */
    feuilles() { const gros = fil(91, 6, 6), moyen = fil(92, 18, 18), v = champ((x, y) => 0.26 + gros(x, y) * 0.4 + moyen(x, y) * 0.3), d = X.des(93); for (let k = 0; k < 900; k++) { const x = Math.floor(d() * M), y = Math.floor(d() * M), t = 0.36 + gros(x, y) * 0.5 + d() * 0.5, s = d() < 0.5 ? 1 : -1; [[0, 0, 0], [s, 0, 0.1], [s, -1, 0.16], [s * 2, -1, 0.06], [0, 1, -0.22], [s, 1, -0.26]].forEach(([i, j, e]) => { v[((y + j) & REPLI) * M + ((x + i) & REPLI)] = t + e; }); } return v; },
    toile() { const pli = fil(101, 9, 2), fin = fil(102, 60, 60), gros = fil(103, 5, 5); return champ((x, y) => (x % 64 === 0 ? 0.16 : 0.5 + Math.sin((x + pli(x, y) * 14) / M * Math.PI * 14) * 0.22 + gros(x, y) * 0.24 + fin(x, y) * 0.14 + ((x + y) % 4 === 0 ? 0.04 : 0))); },
    sable() { const a = fil(111, 6, 6), b = fil(112, 30, 44), c = fil(113, 60, 60); return champ((x, y) => 0.5 + a(x, y) * 0.34 + b(x, y) * 0.22 + c(x, y) * 0.2 + Math.sin((y / M * 11 + a(x, y) * 1.6) * Math.PI * 2) * 0.09); },
    roseaux() { const d = X.des(121), tons = Array.from({ length: 32 }, () => d() - 0.5), noeuds = Array.from({ length: 32 }, () => Math.floor(d() * 26)), b = fil(122, 32, 12); return champ((x, y) => { const k = x >> 2; if ((y + noeuds[k]) % 32 === 0) return 0.1; return y % 32 === 3 || y % 32 === 5 ? 0.04 : y % 32 === 4 ? 0.3 : [0.12, 0.6, 0.82, 0.46][x & 3] + tons[k] * 0.26 + b(x, y) * 0.3; }); },
    /** Des planches debout, comme les douves d'un tonneau. */
    douves() { const d = X.des(131), tons = Array.from({ length: 16 }, () => d() - 0.5), veine = fil(132, 128, 8), gros = fil(133, 16, 4); return champ((x, y) => { const k = x >> 3, i = x & 7; return i === 0 ? 0.03 : 0.46 + tons[k] * 0.32 + veine(x, y) * 0.4 + gros(x, y) * 0.2 + (i === 1 ? 0.17 : 0); }); },
    brique() { const fin = fil(141, 48, 48), gros = fil(142, 5, 5); return rangs(143, BRIQUES, [9, 13], (p, i, j, x, y) => (j === p.h - 1 || i === p.l - 1 ? 0.05 : 0.44 + p.ton * 0.46 + fin(x, y) * 0.26 + gros(x, y) * 0.2 + (j === 0 ? 0.15 : 0))); },
    pave() { return CHAMPS.moellon(); },
    chaume() { const brin = fil(151, 120, 10), gros = fil(152, 6, 6), d = X.des(153), tons = Array.from({ length: 8 }, () => d() - 0.5); return champ((x, y) => { const r = y >> 4, j = y & 15, frange = 15 - Math.floor((brin(x, 3) + 0.5) * 4); return j > frange ? 0.05 : 0.54 + tons[r] * 0.14 + brin(x, y) * 0.9 + gros(x, y) * 0.24 - j * 0.013; }); },
    /** De la neige tassee : presque blanche, avec des creux doux et quelques eclats. */
    neige() { const gros = fil(181, 5, 5), moyen = fil(182, 14, 14), d = X.des(183), v = champ((x, y) => 0.76 + gros(x, y) * 0.42 + moyen(x, y) * 0.2); for (let k = 0; k < 150; k++) v[Math.floor(d() * M * M)] = d() < 0.6 ? 1 : 0.3; return v; },
    /** Une peau epaisse, ridee en long : elephants et dinosaures. */
    cuir() {
      const nx = 9, ny = 18, d = X.des(191), pts = Array.from({ length: nx * ny }, (_, k) => ({ x: (k % nx + 0.1 + d() * 0.8) * M / nx, y: (Math.floor(k / nx) + 0.1 + d() * 0.8) * M / ny, ton: d() - 0.5 })), gros = fil(192, 4, 4), fin = fil(193, 40, 40), coupe = fil(194, 9, 9);
      return champ((x, y) => {
        const cx = Math.floor(x * nx / M), cy = Math.floor(y * ny / M); let d1 = 1e9, d2 = 1e9, p = null, ey = 0;
        for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) { const q = pts[((cy + j + ny) % ny) * nx + (cx + i + nx) % nx], dx = x - q.x - Math.floor((cx + i) / nx) * M, dy = (y - q.y - Math.floor((cy + j) / ny) * M) * 2.1, e = Math.hypot(dx, dy); if (e < d1) { d2 = d1; d1 = e; p = q; ey = dy; } else if (e < d2) d2 = e; }
        const bord = d2 - d1, ride = bord < 1.1 && coupe(x, y) > 0.02; return ride ? 0.24 : 0.52 + p.ton * 0.07 + gros(x, y) * 0.4 + fin(x, y) * 0.16 + (bord < 2.6 && coupe(x, y) > -0.12 ? (ey < 0 ? 0.1 : -0.09) : 0);
      });
    },
    /** Des ecailles serrees, en quinconce, chacune bombee : reptiles et dragons. */
    ecailles() {
      const nx = 21, ny = 28, d = X.des(196), pts = Array.from({ length: nx * ny }, (_, k) => ({ x: (k % nx + (Math.floor(k / nx) % 2) * 0.5 + 0.12 + d() * 0.3) * M / nx, y: (Math.floor(k / nx) + 0.36 + d() * 0.28) * M / ny, ton: d() - 0.5 })), gros = fil(197, 4, 4), fin = fil(198, 44, 44);
      return champ((x, y) => {
        const cx = Math.floor(x * nx / M), cy = Math.floor(y * ny / M); let d1 = 1e9, d2 = 1e9, p = null, ey = 0;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = pts[((cy + j + ny) % ny) * nx + (cx + i + nx) % nx], dx = x - q.x - Math.floor((cx + i) / nx) * M, dy = (y - q.y - Math.floor((cy + j) / ny) * M) * 1.25, e = Math.hypot(dx, dy); if (e < d1) { d2 = d1; d1 = e; p = q; ey = dy; } else if (e < d2) d2 = e; }
        const bord = d2 - d1; return bord < 1.05 ? 0.26 + gros(x, y) * 0.24 : 0.52 + p.ton * 0.2 + gros(x, y) * 0.42 + fin(x, y) * 0.12 + (ey < -0.7 ? 0.16 : ey > 1.1 ? -0.1 : 0);
      });
    },
    /** Un pelage : des meches qui se recouvrent, la pointe en bas. */
    poil() { const d = X.des(201), tons = Array.from({ length: 256 }, () => d() - 0.5), haut = Array.from({ length: 256 }, () => Math.floor(d() * 5)), gros = fil(202, 5, 5), brin = fil(203, 64, 6); return champ((x, y) => { const k = x >> 3, q = (y + haut[k] + (k % 2) * 8) & REPLI, j = q & 15, i = x & 7, t = tons[((q >> 4) * 16 + k) & 255], pointe = 15 - Math.abs(i - 3.5) * 1.5; return j > pointe ? 0.2 : 0.6 + t * 0.2 + gros(x, y) * 0.3 + brin(x, y) * 0.3 - j * 0.014 + (j === 0 ? -0.12 : 0); }); },
    /** Des carreaux de verre tenus par des fers clairs ; chacun a son reflet. */
    carreaux() { const d = X.des(161), tons = Array.from({ length: 128 }, () => d()), b = fil(162, 6, 6); return champ((x, y) => { const i = x & 7, j = y & 15, k = (y >> 4) * 16 + (x >> 3); return i === 7 || j === 15 ? 0.98 : 0.18 + ((i + j) % 11 < 1 + tons[k] * 4 ? 0.32 : 0) + b(x, y) * 0.3 + (tons[k] - 0.5) * 0.16; }); },
    /** Une tige : des fibres couchees dans sa longueur, des sillons sombres, des reflets. */
    fibres() { const brin = fil(211, 5, 46), gros = fil(212, 3, 9), creux = fil(213, 4, 22); return champ((x, y) => 0.5 + gros(x, y) * 0.46 + brin(x, y) * 0.5 - (creux(x, y) > 0.27 ? 0.34 : creux(x, y) < -0.36 ? -0.2 : 0)); },
    /** Deux couleurs en larges bandes : la moitie basse des tons, puis la moitie haute. */
    rayures() { const b = fil(171, 12, 5), fin = fil(172, 60, 60); return champ((x, y) => { const t = Math.max(0, Math.min(1, 0.5 + b(x, y) * 0.8 + fin(x, y) * 0.3)); return ((x >> 3) % 2 ? 0.7 : 0.02) + t * 0.28; }); }, // deux bandes nettes : leurs tons ne se touchent pas, sinon le tramage les emiette
  };
  const notes = new Map(), valeurs = (nom) => { if (!notes.has(nom)) notes.set(nom, CHAMPS[nom]()); return notes.get(nom); };
  /** L'image d'un parement, dans les tons donnes, du plus sombre au plus clair. */
  function toile(nom, rampe) {
    const v = valeurs(nom), t = X.creerToile(M, M), c = t.getContext('2d'), im = c.createImageData(M, M), px = new Uint32Array(im.data.buffer), n = rampe.length - 1, tons = Uint32Array.from(rampe, (h) => { const [r, g, b] = X.rvb(h); return 0xff000000 | (b << 16) | (g << 8) | r; });
    for (let k = 0; k < px.length; k++) px[k] = tons[Math.max(0, Math.min(n, Math.round(v[k] * n + X.BAYER[((k >> 7) & 3) * 4 + (k & 3)] * TRAME)))]; c.putImageData(im, 0, 0); return t;
  }
  return { M, NOMS: Object.keys(CHAMPS), toile, valeurs };
})(TEXTURES);
