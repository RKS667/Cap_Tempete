// Les matieres du sol, en grand : un motif couvre huit cases sur huit avant de se repeter, sans couture. js/hd/sols.js les assemble. Globale TERRAINS.
var TERRAINS = (function (X, PAVAGES) {
  'use strict';

  const N = X.N, CASES = 8, G = N * CASES, DEMI = G / 2, TOUR = Math.PI * 2; // G : cote d'un motif, en pixels
  const chaque = (f) => { for (let y = 0, k = 0; y < G; y++) for (let x = 0; x < G; x++, k++) f(x, y, k); };
  const tenir = (v, bas = 0, haut = 1) => (v < bas ? bas : v > haut ? haut : v), adoucir = (v, a, b) => { const t = tenir((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  /** L'ecart le plus court entre deux points du motif, qui se referme sur lui-meme. */
  const ecart = (a, b) => { const d = a - b; return d > DEMI ? d - G : d < -DEMI ? d + G : d; };

  // --- outils ------------------------------------------------------------------------------------
  /** Bruit lisse sans couture, nx mailles en large et ny en haut : une valeur par pixel, autour de zero. */
  function bruit(graine, nx, ny = nx) {
    const d = X.des(graine), g = Array.from({ length: nx * ny }, () => d() - 0.5), sortie = new Float32Array(G * G), lisse = (t) => t * t * (3 - 2 * t);
    chaque((x, y, k) => { const u = x * nx / G, v = y * ny / G, i = Math.floor(u), j = Math.floor(v), a = lisse(u - i), b = lisse(v - j), i2 = (i + 1) % nx, j2 = ((j + 1) % ny) * nx, j1 = j * nx; sortie[k] = (g[j1 + i] * (1 - a) + g[j1 + i2] * a) * (1 - b) + (g[j2 + i] * (1 - a) + g[j2 + i2] * a) * b; }); return sortie;
  }
  /** Pierres sans couture, n par cote. id : la pierre de chaque pixel ; bord : 0 au joint ; liste : leurs centres et leurs tons. perdues : part de pierres oubliees, leurs voisines prennent la place. */
  function tailler(graine, n, { etire = 1, perdues = 0 } = {}) {
    const d = X.des(graine), m = G / n, liste = [], grille = Array.from({ length: n * n }, (_, i) => { const p = { x: (i % n + 0.14 + d() * 0.72) * m, y: (Math.floor(i / n) + 0.14 + d() * 0.72) * m, ton: d() - 0.5, chaud: d() - 0.5, n: liste.length }; if (d() < perdues) return null; liste.push(p); return p; }), id = new Uint16Array(G * G), bord = new Float32Array(G * G);
    chaque((x, y, k) => {
      const i = Math.floor(x / m), j = Math.floor(y / m); let d1 = 1e9, d2 = 1e9, q = 0;
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const p = grille[((j + b + n) % n) * n + (i + a + n) % n]; if (!p) continue; const dx = ecart(x + 0.5, p.x), dy = ecart(y + 0.5, p.y) * etire, r = dx * dx + dy * dy; if (r < d1) { d2 = d1; d1 = r; q = p.n; } else if (r < d2) d2 = r; }
      id[k] = q; bord[k] = (Math.sqrt(d2) - Math.sqrt(d1)) / m;
    });
    return { id, bord, liste, m };
  }
  /** Le jour vient d'en haut a gauche : le bord d'une pierre y est clair, l'autre dans l'ombre. */
  const relief = (P, x, y, k, large = 0.55) => { const p = P.liste[P.id[k]]; return -(ecart(x + 0.5, p.x) * 0.7 + ecart(y + 0.5, p.y)) / P.m * (1 - Math.min(1, P.bord[k] / large)); };
  /** Seme n petites formes au hasard. f(x, y, d, poser) ; poser(x, y, valeur). */
  function semer(v, graine, n, f) { const d = X.des(graine), poser = (x, y, valeur) => { v[((y + G) % G) * G + (x + G) % G] = valeur; }; for (let i = 0; i < n; i++) f(Math.floor(d() * G), Math.floor(d() * G), d, poser); }
  const caillou = (x, y, d, poser) => { const l = 2 + Math.floor(d() * 2); for (let i = 0; i < l; i++) { poser(x + i, y, 0.96); poser(x + i, y + 1, 0.7); } for (let i = 0; i <= l; i++) poser(x + i, y + 2, 0.02); };

  // --- les formes : une valeur par pixel, du plus sombre au plus clair, sans couleur --------------------------
  const PAVES = { graine: 23, n: 32 };
  const FORMES = {
    ...PAVAGES.creer({ G, N, des: X.des, bruit, chaque }),
    /** Paves : des pierres inegales, bombees, quelques-unes plus usees. */
    dalle() {
      const P = tailler(PAVES.graine, PAVES.n, { perdues: 0.16 }), fin = bruit(71, 84), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => { const p = P.liste[P.id[k]]; chaud[k] = p.chaud * 0.09; v[k] = P.bord[k] < 0.13 ? 0.04 : 0.52 + p.ton * 0.36 + relief(P, x, y, k) * 0.62 + fin[k] * 0.26; }); return { v, chaud, pierres: P };
    },
    /** Roche nue : de grandes plaques, des fentes qui s'interrompent. */
    roche() {
      const P = tailler(31, 17, { etire: 1.5, perdues: 0.12 }), grand = bruit(32, 7), moyen = bruit(33, 24), fin = bruit(34, 76), coupe = bruit(35, 15), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => { const p = P.liste[P.id[k]], fente = P.bord[k] < 0.07 && coupe[k] > -0.2; chaud[k] = p.chaud * 0.05; v[k] = fente ? 0.02 : 0.42 + p.ton * 0.22 + grand[k] * 0.24 + moyen[k] * 0.34 + fin[k] * 0.26 + relief(P, x, y, k, 0.4) * 0.34; }); return { v, chaud };
    },
    /** La peau d'un rocher : du grain, des veines, quelques feles. */
    pierre() {
      const P = tailler(121, 13, { etire: 1.2, perdues: 0.15 }), grand = bruit(122, 9), moyen = bruit(123, 28), fin = bruit(124, 92), veine = bruit(125, 12, 34), coupe = bruit(126, 13), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => { const fente = P.bord[k] < 0.05 && coupe[k] > 0.05, levre = P.bord[k] < 0.11 && coupe[k] > 0.05; chaud[k] = grand[k] * 0.08; v[k] = fente ? 0.05 : 0.52 + grand[k] * 0.3 + moyen[k] * 0.34 + veine[k] * 0.22 + fin[k] * 0.3 + (levre ? 0.12 : 0); }); return { v, chaud, trame: 0.6 };
    },
    /** Paroi de falaise : des blocs empiles, eclates en facettes, coupes de lits horizontaux. */
    falaise() {
      const P = tailler(131, 10, { etire: 1.3, perdues: 0.14 }), Q = tailler(132, 24, { etire: 1.15 }), grand = bruit(133, 6), fin = bruit(134, 88), coupe = bruit(135, 14), tord = bruit(136, 8, 6), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => {
        const p = P.liste[P.id[k]], q = Q.liste[Q.id[k]], lit = ((y * 7 / G + tord[k] * 1.3) % 1 + 1) % 1, fente = P.bord[k] < 0.055 && coupe[k] > -0.24; chaud[k] = p.chaud * 0.09 + q.chaud * 0.03;
        v[k] = fente ? 0.03 : 0.5 + p.ton * 0.24 + relief(P, x, y, k, 0.7) * 0.58 + q.ton * 0.16 + relief(Q, x, y, k, 0.6) * 0.24 + grand[k] * 0.2 + fin[k] * 0.2 - (lit < 0.05 ? 0.2 : lit < 0.1 ? -0.1 : 0);
      });
      return { v, chaud, trame: 0.6 };
    },
    /** Sable : des creux larges, et des rides la ou le vent est passe. */
    sable() {
      const grand = bruit(11, 7), moyen = bruit(12, 21), fin = bruit(13, 96), vent = bruit(14, 5), tord = bruit(15, 9), v = new Float32Array(G * G);
      chaque((x, y, k) => { v[k] = 0.5 + grand[k] * 0.36 + moyen[k] * 0.24 + fin[k] * 0.22 + Math.sin((y * 44 / G + tord[k] * 7) * TOUR) * 0.1 * adoucir(vent[k], -0.05, 0.2); });
      semer(v, 16, 420, (x, y, d, poser) => poser(x, y, d() < 0.55 ? 0.98 : 0.1)); return { v, trame: 0.55 };
    },
    /** Terre battue : des mottes, des cailloux. */
    terre() {
      const grand = bruit(21, 8), moyen = bruit(22, 30), fin = bruit(23, 100), v = new Float32Array(G * G);
      chaque((x, y, k) => { v[k] = 0.46 + grand[k] * 0.3 + moyen[k] * 0.36 + fin[k] * 0.28; }); semer(v, 24, 120, caillou); semer(v, 25, 300, (x, y, d, poser) => { poser(x, y, 0.08); poser(x + 1, y, 0.12); }); return { v, trame: 0.6 };
    },
    /** Herbe : des nappes claires et sombres, des brins par bouquets. */
    herbe() {
      const grand = bruit(41, 8), moyen = bruit(42, 26), fin = bruit(43, 90), pousse = bruit(44, 13), v = new Float32Array(G * G);
      chaque((x, y, k) => { v[k] = 0.4 + grand[k] * 0.32 + moyen[k] * 0.34 + fin[k] * 0.2; });
      semer(v, 45, 2300, (x, y, d, poser) => { if (pousse[y * G + x] < -0.12 && d() < 0.75) return; const h = 2 + Math.floor(d() * 2.4), biais = d() < 0.3 ? (d() < 0.5 ? 1 : -1) : 0; for (let i = 0; i < h; i++) poser(x + (i > 1 ? biais : 0), y - i, i === h - 1 ? 1 : 0.8); poser(x, y + 1, 0.04); poser(x + 1, y, 0.12); }); return { v, trame: 0.6 };
    },
    /** Neige : des bosses douces, quelques rides, des eclats. */
    neige() {
      const grand = bruit(51, 6), moyen = bruit(52, 17), fin = bruit(53, 70), vent = bruit(54, 5), tord = bruit(55, 7), v = new Float32Array(G * G);
      chaque((x, y, k) => { v[k] = 0.74 + grand[k] * 0.44 + moyen[k] * 0.24 + fin[k] * 0.08 + Math.sin((y * 15 / G + tord[k] * 4) * TOUR) * 0.07 * adoucir(vent[k], 0, 0.2); });
      semer(v, 56, 170, (x, y, d, poser) => poser(x, y, 1)); return { v, trame: 0.45 };
    },
    /** Glace, sel ou metal poli : de longs reflets en biais, et de fines feles. */
    glace() {
      const tord = bruit(61, 6), moyen = bruit(62, 20), P = tailler(63, 7), coupe = bruit(64, 11), v = new Float32Array(G * G);
      chaque((x, y, k) => { const q = ((x + y) * 5 / G + tord[k] * 1.1) % 1, r = q < 0 ? q + 1 : q; v[k] = P.bord[k] < 0.022 && coupe[k] > 0.02 ? 0.98 : 0.5 + moyen[k] * 0.26 + (r > 0.4 && r < 0.5 ? 0.4 : r > 0.58 && r < 0.61 ? 0.28 : 0); }); return { v };
    },
    /** Planches : des lattes de longueurs inegales, un clou a chaque bout, des noeuds. */
    planche() {
      const RANG = 8, d = X.des(81), fil = bruit(82, 10, 128), use = bruit(83, 9), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      for (let r = 0; r < G / RANG; r++) {
        const debut = Math.floor(d() * G); let pose = 0;
        while (pose < G) {
          let long = 38 + Math.floor(d() * 58); if (G - pose - long < 38) long = G - pose; const ton = d() - 0.5, tiede = (d() - 0.5) * 0.1, noeud = d() < 0.3 && long > 20 ? 8 + Math.floor(d() * (long - 16)) : -9;
          for (let i = 0; i < long; i++) for (let j = 0; j < RANG; j++) {
            const x = (debut + pose + i) % G, k = (r * RANG + j) * G + x; chaud[k] = tiede; if (j === RANG - 1) { v[k] = 0; continue; } if (i === long - 1) { v[k] = 0.04; continue; }
            const clou = (i === 2 || i === long - 4) && (j === 2 || j === 5), e = Math.hypot((i - noeud) * 0.6, j - 3); v[k] = clou ? 0.06 : e < 1.1 ? 0.08 : e < 1.9 ? 0.3 : 0.47 + ton * 0.4 + fil[k] * 0.42 + use[k] * 0.24 + (j === 0 ? 0.17 : j === RANG - 2 ? -0.08 : 0);
          }
          pose += long;
        }
      }
      return { v, chaud, trame: 0.6 };
    },
    /** Grands carreaux, un par case : le bord biseaute, quelques-uns feles. */
    carreau() {
      const d = X.des(91), carreaux = Array.from({ length: CASES * CASES }, () => ({ ton: d() - 0.5, chaud: (d() - 0.5) * 0.07, fele: d() < 0.18, x: 6 + d() * 20, pente: (d() - 0.5) * 1.6 })), grand = bruit(92, 12), fin = bruit(93, 80), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => {
        const c = carreaux[Math.floor(y / N) * CASES + Math.floor(x / N)], i = x % N, j = y % N, m = Math.min(i, j, N - 1 - i, N - 1 - j); chaud[k] = c.chaud; if (m === 0) { v[k] = 0; return; }
        const fente = c.fele && Math.abs(i - c.x - (j - 16) * c.pente - Math.sin(j * 0.9) * 1.6) < 0.6; v[k] = 0.52 + c.ton * 0.2 + grand[k] * 0.34 + fin[k] * 0.22 + (m === 1 ? (i === 1 || j === 1 ? 0.32 : -0.28) : 0) - (fente ? 0.4 : 0);
      });
      return { v, chaud };
    },
    /** Plaques de metal rivetees, en quinconce ; une sur cinq est striee contre la glisse. */
    tole() {
      const LARGE = 32, HAUT = 16, d = X.des(101), plaques = Array.from({ length: (G / LARGE) * (G / HAUT) }, () => ({ ton: d() - 0.5, chaud: (d() - 0.5) * 0.12, striee: d() < 0.2 })), grand = bruit(102, 9), moyen = bruit(103, 40), raye = bruit(104, 22, 110), v = new Float32Array(G * G), chaud = new Float32Array(G * G);
      chaque((x, y, k) => {
        const r = Math.floor(y / HAUT), q = (x + (r % 2) * HAUT) % G, p = plaques[r * (G / LARGE) + Math.floor(q / LARGE)], i = q % LARGE, j = y % HAUT; chaud[k] = p.chaud;
        if (i === LARGE - 1 || j === HAUT - 1) { v[k] = 0.05; return; } if ((i === 2 || i === LARGE - 4) && (j === 2 || j === HAUT - 4)) { v[k] = 0.98; return; } if ((i === 3 || i === LARGE - 3) && (j === 3 || j === HAUT - 3)) { v[k] = 0.1; return; }
        const strie = p.striee && i > 5 && i < LARGE - 6 && j > 2 && j < HAUT - 4 && (i + j) % 6 === 0; v[k] = 0.46 + p.ton * 0.22 + grand[k] * 0.3 + moyen[k] * 0.2 + raye[k] * 0.22 + (j === 0 ? 0.24 : i === 0 ? 0.12 : 0) + (strie ? 0.34 : 0);
      });
      return { v, chaud };
    },
  };
  const formes = new Map();
  /** La forme d'un motif, dessinee une fois pour toutes : seules les couleurs changent d'un lieu a l'autre. */
  const forme = (nom) => { if (!formes.has(nom)) formes.set(nom, FORMES[nom]()); return formes.get(nom); };

  // --- les couleurs ------------------------------------------------------------------------------------------------
  const TRAME = 0.7; // force du tramage entre deux couleurs voisines
  /** Le motif `nom` dans les couleurs `rampe` : G x G pixels, prets a copier dans une image. */
  function colorer(nom, rampe) {
    const lire = puiser(nom, rampe), sortie = new Uint32Array(G * G); for (let y = 0, k = 0; y < G; y++) for (let x = 0; x < G; x++, k++) sortie[k] = lire(k, x, y); return sortie;
  }
  /** Un pixel du motif a la fois, sans colorer le reste : (k : sa place dans le motif, x, y : celle qu'il prend dans l'image, pour le tramage) => sa couleur. */
  function puiser(nom, rampe) {
    const { v, chaud, trame = TRAME } = forme(nom), cs = rampe.map(X.rvb), n = cs.length - 1, R = Float64Array.from(cs, (c) => c[0]), B = Float64Array.from(cs, (c) => c[2]), V = Int32Array.from(cs, (c) => c[1] << 8), T4 = Float64Array.from(X.BAYER, (b) => b * trame), arrondir = Math.round;
    return (k, x, y) => { let q = arrondir(v[k] * n + T4[(y & 3) * 4 + (x & 3)]); if (q < 0) q = 0; else if (q > n) q = n; const t = chaud ? chaud[k] : 0, r = R[q] * (1 + t), b = B[q] * (1 - t); return 0xff000000 | ((b > 255 ? 255 : b) << 16) | V[q] | (r > 255 ? 255 : r); };
  }
  const colores = new Map(), GARDES = 40;
  /** Gardes : les lieux d'une meme ile partagent leurs couleurs, et l'on passe sans cesse de l'un a l'autre. */
  function motif(nom, rampe) {
    const cle = nom + rampe.join(), deja = colores.get(cle); if (deja) return deja; const m = colorer(nom, rampe);
    if (colores.size >= GARDES) colores.delete(colores.keys().next().value); colores.set(cle, m); return m;
  }

  /** Le meme, sur une toile : pour habiller un volume. */
  function toile(nom, rampe) { const t = X.creerToile(G, G), c = t.getContext('2d'), im = c.createImageData(G, G); new Uint32Array(im.data.buffer).set(colorer(nom, rampe)); c.putImageData(im, 0, 0); return t; }

  return { G, NOMS: Object.keys(FORMES), motif, puiser, toile, ecart, bruit, paves: () => forme('dalle').pierres };
})(TEXTURES, typeof PAVAGES !== 'undefined' ? PAVAGES : require('./pavages.js'));
if (typeof module !== 'undefined') module.exports = TERRAINS;
