// Les sols faits de main d'homme : dalles taillees, paves en eventail, briques, ecailles, gaufre, plots, tatamis… Chaque motif couvre huit cases sur huit, sans couture. Fabrique donnee a js/hd/terrains.js. Globale PAVAGES.
var PAVAGES = (() => {
  'use strict';

  /** o : les outils de TERRAINS : { G, N, des, bruit, chaque }. Chaque motif rend { v : une valeur par pixel, du plus sombre au plus clair, chaud, trame }. */
  function creer({ G, N, des, bruit, chaque }) {
    const vide = () => new Float32Array(G * G), tour = (n, m) => ((n % m) + m) % m;
    /** Un hasard entre -0,5 et 0,5, toujours le meme pour la meme piece. */
    const sort = (a, b, c = 0) => { const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h) - 0.5; };

    /** Des demi-disques qui se recouvrent, un rang sur deux decale : ou se trouve (x, y) dans celui qui le couvre. */
    function ecailler(x, y, L, H, R) {
      const r0 = Math.ceil((y + 0.5) / H); for (let r = r0; r <= r0 + 2; r++) { const dec = tour(r, 2) * L / 2, c = Math.round((x + 0.5 - dec) / L), dx = x + 0.5 - dec - c * L, dy = r * H - y - 0.5, d = Math.hypot(dx, dy); if (d <= R || r === r0 + 2) return { rang: tour(r, G / H), col: tour(c, G / L), dx, dy, d }; } return null;
    }
    /** Chevrons : des pieces n fois plus longues que larges, posees tete-beche. Rend la piece et la place du pixel dedans. */
    function chevronner(x, y, C, n) {
      const i = Math.floor(x / C), j = Math.floor(y / C), m = tour(i - j, n * 2), couche = m < n, bi = couche ? i - m : i, bj = couche ? j : j - (n * 2 - 1 - m);
      return { couche, u: couche ? x - bi * C : y - bj * C, w: couche ? y - j * C : x - i * C, long: n * C, a: tour(bi, G / C), b: tour(bj, G / C) };
    }

    return {
      /** Dalles taillees, en rangs decales : quelques-unes felees, ou ebrechees d'un coin. */
      appareil() {
        const RANG = 16, COURT = 22, d = des(141), grand = bruit(142, 9), moyen = bruit(143, 30), fin = bruit(144, 90), v = vide(), chaud = vide();
        for (let r = 0; r < G / RANG; r++) {
          const debut = Math.floor(d() * G); let pose = 0;
          while (pose < G) {
            let long = COURT + Math.floor(d() * COURT); if (G - pose - long < COURT) long = G - pose; const ton = d() - 0.5, tiede = (d() - 0.5) * 0.08, fele = d() < 0.12 ? 5 + d() * (long - 10) : -99, pente = (d() - 0.5) * 1.4, coin = d() < 0.16 ? Math.floor(d() * 4) : -1;
            for (let i = 0; i < long; i++) for (let j = 0; j < RANG; j++) {
              const k = (r * RANG + j) * G + (debut + pose + i) % G; chaud[k] = tiede; if (i === long - 1 || j === RANG - 1) { v[k] = 0.05; continue; } if (coin >= 0 && (coin & 1 ? long - 2 - i : i) + (coin & 2 ? RANG - 2 - j : j) < 3) { v[k] = 0.12; continue; }
              const fente = Math.abs(i - fele - (j - 8) * pente - Math.sin(j * 1.3) * 1.2) < 0.6; v[k] = 0.52 + ton * 0.28 + grand[k] * 0.26 + moyen[k] * 0.2 + fin[k] * 0.22 + (j === 0 ? 0.26 : i === 0 ? 0.18 : j === RANG - 2 ? -0.16 : i === long - 2 ? -0.1 : 0) - (fente ? 0.36 : 0);
            }
            pose += long;
          }
        }
        return { v, chaud };
      },
      /** Paves en eventail : des arcs de petites pierres, comme dans les vieilles villes. */
      eventail() {
        const EPAIS = 6.4, grand = bruit(151, 8), fin = bruit(152, 90), v = vide(), chaud = vide();
        chaque((x, y, k) => {
          const q = ecailler(x, y, 64, 32, 34), anneau = Math.floor(q.d / EPAIS), n = Math.max(2, Math.round(Math.PI * (anneau + 0.5) * EPAIS / 7.4)), s = Math.atan2(q.dy, q.dx) / Math.PI * n + (anneau % 2) * 0.5, piece = Math.floor(s), e = q.d - anneau * EPAIS, f = (s - piece) * Math.PI * Math.max(q.d, 2) / n, ton = sort(q.rang * 4 + q.col, anneau, piece);
          chaud[k] = sort(piece, q.rang + q.col * 8, anneau) * 0.1; v[k] = e < 1 || f < 1 ? 0.06 : 0.54 + ton * 0.36 + (e > EPAIS - 1.6 ? 0.18 : e < 2 ? -0.12 : 0) + grand[k] * 0.28 + fin[k] * 0.22;
        });
        return { v, chaud };
      },
      /** Ecailles : de grandes tuiles rondes, chacune posee sur les deux du rang derriere. */
      ecaille() {
        const L = 32, R = 16, grand = bruit(161, 8), fin = bruit(162, 84), v = vide(), chaud = vide(), rond = (x, y, r) => { const dec = tour(r, 2) * R, c = Math.round((x + 0.5 - dec) / L); return { d: Math.hypot(x + 0.5 - dec - c * L, r * R - y - 0.5), rang: tour(r, G / R), col: tour(c, G / L) }; };
        chaque((x, y, k) => {
          const r = Math.ceil((y + 0.5) / R), devant = rond(x, y, r), dessus = devant.d <= R, q = dessus ? devant : rond(x, y, r - 1), joint = Math.min(Math.abs(devant.d - R), dessus ? 99 : R - q.d), ton = sort(q.rang, q.col, 3);
          chaud[k] = sort(q.col, q.rang, 9) * 0.1; v[k] = joint < 0.8 ? 0.05 : 0.46 + ton * 0.34 + grand[k] * 0.24 + fin[k] * 0.14 + (dessus ? (devant.d > R - 2.6 ? 0.4 : devant.d > R - 5 ? 0.14 : 0) : devant.d < R + 3.4 ? -0.18 : 0);
        });
        return { v, chaud };
      },
      /** Briques en chevrons. */
      brique() {
        const moyen = bruit(171, 26), fin = bruit(172, 96), grand = bruit(173, 7), v = vide(), chaud = vide();
        chaque((x, y, k) => { const q = chevronner(x, y, 8, 2), ton = sort(q.a, q.b, q.couche ? 1 : 2); chaud[k] = sort(q.b, q.a, 5) * 0.12; v[k] = q.u === q.long - 1 || q.w === 7 ? 0.05 : 0.5 + ton * 0.42 + (q.w === 0 || q.u === 0 ? 0.18 : q.w === 6 ? -0.12 : 0) + moyen[k] * 0.22 + fin[k] * 0.26 + grand[k] * 0.22; }); return { v, chaud };
      },
      /** Parquet en chevrons : le fil du bois suit chaque lame. */
      parquet() {
        const couche = bruit(181, 10, 128), debout = bruit(182, 128, 10), use = bruit(183, 9), v = vide(), chaud = vide();
        chaque((x, y, k) => { const q = chevronner(x, y, 8, 4), ton = sort(q.a, q.b, q.couche ? 1 : 2); chaud[k] = sort(q.b, q.a, 5) * 0.08; v[k] = q.u === q.long - 1 || q.w === 7 ? 0.04 : 0.5 + ton * 0.34 + (q.couche ? couche : debout)[k] * 0.4 + use[k] * 0.22 + (q.w === 0 ? 0.16 : q.couche ? 0.04 : -0.06); }); return { v, chaud, trame: 0.6 };
      },
      /** Damier poli : une case sur deux, claire, avec un reflet. */
      damier() {
        const moyen = bruit(191, 22), fin = bruit(192, 84), v = vide();
        chaque((x, y, k) => { const u = x % N, w = y % N, clair = (Math.floor(x / N) + Math.floor(y / N)) % 2; if (u === N - 1 || w === N - 1) { v[k] = clair ? 0.42 : 0.02; return; } const reflet = tour(u - w, 44); v[k] = (clair ? 0.8 : 0.24) + moyen[k] * 0.16 + fin[k] * 0.1 + (u === 0 || w === 0 ? 0.12 : 0) + (reflet > 6 && reflet < 12 ? 0.09 : reflet > 14 && reflet < 16 ? 0.06 : 0); }); return { v, trame: 0.5 };
      },
      /** Gaufre : des croisillons dores, des creux plus cuits, un peu de sirop. */
      gaufre() {
        const BORD = 9, moyen = bruit(201, 20), fin = bruit(202, 88), sirop = bruit(203, 9), v = vide(), chaud = vide();
        chaque((x, y, k) => {
          const u = x % N, w = y % N, hu = u < BORD, hw = w < BORD, i = u - BORD, j = w - BORD; chaud[k] = fin[k] * 0.05; if (hu || hw) { v[k] = 0.7 + moyen[k] * 0.24 + fin[k] * 0.16 + ((hw && w === 0 && !hu) || (hu && u === 0 && !hw) ? 0.22 : (hw && w === BORD - 1 && !hu) || (hu && u === BORD - 1 && !hw) ? -0.2 : 0); return; }
          const fond = N - BORD, creux = i < 3 || j < 3 ? 0.12 : i > fond - 3 || j > fond - 3 ? 0.46 : 0.3; v[k] = sirop[k] > 0.16 && creux === 0.3 ? (j === 4 && i > 3 && i < 9) || (i === 4 && j > 3 && j < 7) ? 0.62 : 0.02 : creux + moyen[k] * 0.2 + fin[k] * 0.12;
        });
        return { v, chaud };
      },
      /** Panneaux a six pans, au joint net ; quelques-uns portent un cercle. */
      hexagone() {
        const C = 32, moyen = bruit(211, 14), fin = bruit(212, 80), v = vide(), chaud = vide();
        chaque((x, y, k) => {
          const i0 = Math.floor(x / C); let d1 = 1e9, d2 = 1e9, a = 0, b = 0; for (let i = i0 - 1; i <= i0 + 1; i++) { const dec = tour(i, 2) * C / 2, j0 = Math.floor((y - dec) / C); for (let j = j0 - 1; j <= j0 + 1; j++) { const d = Math.hypot((x + 0.5 - i * C - C / 2) * 1.12, y + 0.5 - j * C - dec - C / 2); if (d < d1) { d2 = d1; d1 = d; a = tour(i, G / C); b = tour(j, G / C); } else if (d < d2) d2 = d; } }
          const bord = d2 - d1, ton = sort(a, b, 1), orne = sort(b, a, 2) > 0.32; chaud[k] = sort(a, b, 7) * 0.05; v[k] = bord < 1.7 ? 0.08 : 0.58 + ton * 0.24 + (bord < 4 ? 0.24 : 0) + moyen[k] * 0.18 + fin[k] * 0.1 - (orne && d1 > 6 && d1 < 7.6 ? 0.34 : 0);
        });
        return { v, chaud, trame: 0.5 };
      },
      /** Plaques a plots, comme un jeu de construction. */
      plots() {
        const P = N / 2, moyen = bruit(221, 16), v = vide();
        chaque((x, y, k) => { const u = x % P - P / 2 + 0.5, w = y % P - P / 2 + 0.5, d = Math.hypot(u, w), rang = Math.floor(y / N), joint = y % N === N - 1 || (x + rang % 2 * N) % (N * 2) === N * 2 - 1; v[k] = d < 5 ? (u + w < -4 ? 1 : u + w > 5 ? 0.56 : 0.78) : d < 6.2 ? (u + w > 1 ? 0.12 : 0.4) : joint ? 0.16 : 0.56 + moyen[k] * 0.14 + ((y % N) === 0 ? 0.2 : 0); }); return { v, trame: 0.4 };
      },
      /** Nattes de paille, deux cases sur une, bordees de tissu sombre : deux dans un sens, deux dans l'autre. */
      tatami() {
        const C = N * 2, grand = bruit(231, 8), fil = bruit(232, 60, 128), travers = bruit(233, 128, 60), v = vide(), chaud = vide();
        chaque((x, y, k) => {
          const i = Math.floor(x / C), j = Math.floor(y / C), debout = (i + j) % 2, u = debout ? y % C : x % C, w = debout ? x % N : y % N, rang = Math.floor((debout ? x : y) % C / N), ton = sort(i * 2 + debout, j, rang + 4), bord = w < 3 || w > N - 4;
          chaud[k] = sort(i, j, rang) * 0.06; v[k] = bord ? (w === 2 || w === N - 4 ? 0.22 : (u % 8 < 2 ? 0.12 : 0.04)) : u === C - 1 ? 0.2 : 0.62 + ton * 0.2 + (w % 2 ? 0.1 : -0.04) + (debout ? -0.05 : 0.03) + (u % 8 === 0 ? -0.1 : 0) + (debout ? travers : fil)[k] * 0.2 + grand[k] * 0.18;
        });
        return { v, chaud, trame: 0.5 };
      },
      /** Un sol de chair : des plis mous, luisants sur le dessus, et quelques veines. */
      chair() {
        const grand = bruit(251, 5), moyen = bruit(252, 14), fin = bruit(253, 60), nerf = bruit(254, 9), v = vide(), chaud = vide();
        chaque((x, y, k) => { const onde = Math.sin((y / G * 9 + Math.sin(x / G * Math.PI * 4) * 0.3 + grand[k] * 1.4) * Math.PI * 2); chaud[k] = moyen[k] * 0.1; v[k] = Math.abs(nerf[k]) < 0.016 ? 0.16 : 0.44 + onde * 0.19 + moyen[k] * 0.34 + fin[k] * 0.12 + (onde > 0.94 ? 0.22 : 0); });
        return { v, chaud, trame: 0.6 };
      },
      /** Le ciel pour plancher : une nuit profonde, une trainee de lait, et des etoiles. */
      nuit() {
        const voie = bruit(261, 3), brume = bruit(262, 9), fin = bruit(263, 60), v = vide(), chaud = vide(), d = des(264);
        chaque((x, y, k) => { const lait = Math.max(0, 1 - Math.abs(Math.sin(((x + y) / G + voie[k] * 0.5) * Math.PI)) * 1.9); chaud[k] = brume[k] * 0.2; v[k] = 0.12 + lait * (0.3 + brume[k] * 0.4) + voie[k] * 0.16 + fin[k] * 0.12; });
        for (let i = 0; i < 130; i++) { const x = Math.floor(d() * G), y = Math.floor(d() * G), eclat = 0.62 + d() * 0.38; v[y * G + x] = eclat; if (i % 8 === 0) { v[y * G + x] = 1; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { v[tour(y + b, G) * G + tour(x + a, G)] = 0.74; }); } } return { v, chaud, trame: 0.7 };
      },
      /** Zellige : des etoiles a huit pointes, et les croix qu'elles laissent entre elles. */
      zellige() {
        const moyen = bruit(241, 22), fin = bruit(242, 86), v = vide(), chaud = vide();
        chaque((x, y, k) => { const u = Math.abs(x % N - N / 2 + 0.5), w = Math.abs(y % N - N / 2 + 0.5), bord = Math.max(Math.min(10 - Math.max(u, w), 99), 14.6 - u - w), c = Math.floor(x / N) + Math.floor(y / N) * 8; chaud[k] = sort(c, bord > 0 ? 1 : 2) * 0.12; v[k] = Math.abs(bord) < 0.8 ? 0.04 : bord > 0 ? 0.72 + sort(c, 3) * 0.2 + (u + w < 5 ? -0.34 : 0) + fin[k] * 0.14 : 0.36 + sort(c, 4) * 0.16 + moyen[k] * 0.24 + fin[k] * 0.12; }); return { v, chaud };
      },
    };
  }

  return { creer };
})();
if (typeof module !== 'undefined') module.exports = PAVAGES;
