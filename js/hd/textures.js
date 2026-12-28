// Textures pixel art originales, calculees au demarrage : aucune image externe.
var TEXTURES = (function (T, R) {
  'use strict';

  const N = 32; // pixels par case de terrain
  const cache = new Map();
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

  // --- outils ----------------------------------------------------------------
  function des(graine) { let g = graine | 0; return () => { const t = R.tirage(g); g = t.graine; return t.valeur; }; }
  /** Mene d'un trait un travail decoupe : une fonction qui rend la main entre deux morceaux, pour qu'un appareil modeste n'en fasse que quelques-uns par image. Renvoie son resultat. */
  function finir(travail) { let p = travail.next(); while (!p.done) p = travail.next(); return p.value; }
  const rvb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  function creerToile(l, h) { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; }

  /** Bruit lisse qui se repete sans couture, n mailles par cote. */
  function bruit(graine, n) {
    const g = Float64Array.from({ length: n * n }, des(graine)), bas = Math.floor, tout = n * n; // appele des millions de fois au chargement : rien que des nombres
    return (u, v) => {
      const x = u * n, y = v * n, i = bas(x), j = bas(y), p = x - i, q = y - j, a = p * p * (3 - 2 * p), b = q * q * (3 - 2 * q), i0 = (i % n + n) % n, i1 = i0 + 1 === n ? 0 : i0 + 1, j0 = ((j % n + n) % n) * n, j1 = j0 + n === tout ? 0 : j0 + n;
      return (g[j0 + i0] * (1 - a) + g[j0 + i1] * a) * (1 - b) + (g[j1 + i0] * (1 - a) + g[j1 + i1] * a) * b;
    };
  }

  /** Le meme bruit que `bruit`, au bit pres, lu colonne par colonne sur une image de h pixels de haut. Renvoie (u, sortie, y0, y1) : remplit sortie[y0..y1] des valeurs en (u, y / h). Ce qui ne depend que de la ligne se calcule une fois, ce qui ne depend que de la colonne une fois par colonne. */
  function bruitEnColonnes(graine, n, h) {
    const g = Float64Array.from({ length: n * n }, des(graine)), bas = Math.floor, haut = new Int32Array(h), dessous = new Int32Array(h), part = new Float64Array(h);
    for (let l = 0; l < h; l++) { const y = l / h * n, j = bas(y), q = y - j; part[l] = q * q * (3 - 2 * q); haut[l] = ((j % n + n) % n) * n; dessous[l] = haut[l] + n === n * n ? 0 : haut[l] + n; }
    return (u, sortie, y0, y1) => {
      const x = u * n, i = bas(x), p = x - i, a = p * p * (3 - 2 * p), r = 1 - a, i0 = (i % n + n) % n, i1 = i0 + 1 === n ? 0 : i0 + 1;
      for (let l = y0; l <= y1; l++) { const j0 = haut[l], j1 = dessous[l], b = part[l]; sortie[l] = (g[j0 + i0] * r + g[j0 + i1] * a) * (1 - b) + (g[j1 + i0] * r + g[j1 + i1] * a) * b; }
    };
  }

  /** Cellules sans couture : distance au bord entre deux pierres et numero de la pierre. */
  function cellules(graine, n, etire = 1) {
    const d = des(graine), pts = Array.from({ length: n * n }, (_, i) => [(i % n + 0.15 + d() * 0.7) / n, (Math.floor(i / n) + 0.15 + d() * 0.7) / n, d()]);
    return (u, v) => {
      let d1 = 9, d2 = 9, id = 0;
      pts.forEach(([x, y, ton]) => { let dx = Math.abs(u - x), dy = Math.abs(v - y); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy) * etire; const q = Math.hypot(dx, dy); if (q < d1) { d2 = d1; d1 = q; id = ton; } else if (q < d2) d2 = q; });
      return { bord: (d2 - d1) * n, ton: id };
    };
  }

  /** Remplit une toile : valeur(u, v, x, y) entre 0 et 1, tramee sur la rampe de couleurs. */
  function peindre(l, h, rampe, valeur, tramage = 0.7) {
    const toile = creerToile(l, h), c = toile.getContext('2d', { willReadFrequently: true }), im = c.createImageData(l, h), cs = rampe.map(rvb), n = cs.length; // relue aussitot, ou envoyee a la carte graphique : elle reste en memoire vive
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
      const v = valeur(x / l, y / h, x, y), k = Math.max(0, Math.min(n - 1, Math.round(v * (n - 1) + BAYER[(y % 4) * 4 + x % 4] * tramage))), i = (y * l + x) * 4;
      im.data[i] = cs[k][0]; im.data[i + 1] = cs[k][1]; im.data[i + 2] = cs[k][2]; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0); return toile;
  }

  /** Dessin libre en basse resolution, bords nets (alpha tout ou rien). Relu aussitot : la toile reste en memoire vive, sans aller-retour par la carte graphique. */
  function sprite(l, h, dessin) {
    const toile = creerToile(l, h), c = toile.getContext('2d', { willReadFrequently: true }); dessin(c);
    const im = c.getImageData(0, 0, l, h);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 120 ? 255 : 0;
    c.putImageData(im, 0, 0); return toile;
  }

  function texture(cle, faire, { repete = true, net = false } = {}) {
    if (cache.has(cle)) return cache.get(cle);
    const t = new T.CanvasTexture(faire()); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = net ? T.LinearFilter : T.LinearMipmapLinearFilter; t.generateMipmaps = !net; t.anisotropy = 4;
    if (repete) t.wrapS = t.wrapT = T.RepeatWrapping; t.name = cle;
    cache.set(cle, t); return t;
  }

  // --- matieres du sol -------------------------------------------------------
  const MOTIFS = {
    // g : graine commune a toute l'ile (les bords se raccordent) ; g2 : details propres a la variante
    sable(r, g) { const a = bruit(g, 4), b = bruit(g + 1, 11); return peindre(N, N, r, (u, v) => 0.42 + (a(u, v) - 0.5) * 0.5 + (b(u, v) - 0.5) * 0.3 + Math.sin((v * 4 + a(u, v) * 1.4) * 6.283) * 0.09); },
    herbe(r, g, g2 = g + 2) {
      const a = bruit(g, 4), b = bruit(g + 1, 9), t = peindre(N, N, r, (u, v) => 0.36 + (a(u, v) - 0.5) * 0.6 + (b(u, v) - 0.5) * 0.35), c = t.getContext('2d'), d = des(g2);
      for (let i = 0; i < 26; i++) { const x = Math.floor(d() * N), y = Math.floor(d() * N); c.fillStyle = r[d() > 0.45 ? r.length - 1 : r.length - 2]; c.fillRect(x, y, 1, 2 + Math.floor(d() * 2)); c.fillStyle = r[0]; c.fillRect(x + 1, y + 2, 1, 1); }
      return t;
    },
    neige(r, g) { const a = bruit(g, 3), b = bruit(g + 1, 8); return peindre(N, N, r, (u, v) => 0.72 + (a(u, v) - 0.5) * 0.55 + (b(u, v) - 0.5) * 0.25); },
    /** Glace, sel ou metal poli : de longs reflets en biais, qui se raccordent. */
    glace(r, g) { const a = bruit(g, 3), b = bruit(g + 1, 7); return peindre(N, N, r, (u, v) => { const q = ((u + v + (a(u, v) - 0.5) * 0.35) % 1 + 1) % 1; return 0.5 + (b(u, v) - 0.5) * 0.22 + (q > 0.42 && q < 0.52 ? 0.42 : q > 0.6 && q < 0.63 ? 0.3 : 0); }); },
    pave(r, g) { const c = cellules(g, 4), b = bruit(g, 10); return peindre(N, N, r, (u, v) => { const k = c(u, v); return k.bord < 0.13 ? 0.02 : 0.38 + k.ton * 0.38 + (b(u, v) - 0.5) * 0.3 + (k.bord < 0.28 ? -0.12 : 0.06); }); },
    roche(r, g) { const c = cellules(g, 3, 1.7), b = bruit(g + 3, 9); return peindre(N, N, r, (u, v) => { const k = c(u, v); return k.bord < 0.08 ? 0 : 0.3 + k.ton * 0.4 + (b(u, v) - 0.5) * 0.45; }); },
    /** Plaques de metal, un rivet a chaque coin. */
    tole(r, g) { const b = bruit(g, 7); return peindre(N, N, r, (u, v, x, y) => { const i = x % 16, j = y % 16; return i === 15 || j === 15 ? 0.06 : (i === 2 || i === 12) && (j === 2 || j === 12) ? 0.98 : 0.42 + (b(u, v) - 0.5) * 0.5 + (j === 0 ? 0.22 : 0); }); },
    planche(r, g) {
      const d = des(g), tons = Array.from({ length: 4 }, d), b = bruit(g, 16), a = bruit(g + 5, 3);
      return peindre(N, N, r, (u, v, x, y) => { const p = Math.floor(y / 8), bas = y % 8; if (bas === 7) return 0; const joint = (x + p * 13) % 32 === 5; return joint ? 0.05 : 0.34 + tons[p] * 0.35 + (b(u * 0.25, v) - 0.5) * 0.5 + (a(u, v) - 0.5) * 0.2 + (bas === 0 ? 0.18 : 0); });
    },
  };

  /** Dalle de l'arene : biseau clair en haut a gauche, sombre en bas a droite. */
  function dalle(r, g, bois) {
    const a = bruit(g, 4), b = bruit(g + 1, 12), k = cellules(g + 2, 2), veine = bruit(g + 4, 16);
    return peindre(N, N, r, (u, v, x, y) => {
      const m = Math.min(x, y, N - 1 - x, N - 1 - y); if (m === 0) return 0;
      if (bois) { const p = y % 8 === 7; return p ? 0.12 : 0.5 + (veine(u * 0.25, v) - 0.5) * 0.7 + (a(u, v) - 0.5) * 0.2; }
      const biseau = m === 1 ? (x === 1 || y === 1 ? 0.32 : -0.28) : 0, fente = k(u, v).bord < 0.035 ? -0.32 : 0;
      return 0.52 + (a(u, v) - 0.5) * 0.4 + (b(u, v) - 0.5) * 0.3 + biseau + fente;
    });
  }

  /** Flanc de bloc (32 x 16). `coiffe` : la matiere du dessus deborde sur le bord. */
  function flanc(r, g, coiffe, brique) {
    const c = cellules(g, 3, 2), b = bruit(g + 1, 10), d = des(g + 2), ourlet = Array.from({ length: N }, (_, x) => 3 + Math.round(Math.sin(x * 0.8 + g) + d() * 2.4));
    const t = peindre(N, 16, r, (u, v, x, y) => {
      if (brique) { const rang = Math.floor(y / 5), jx = (x + (rang % 2) * 5) % 10; return y % 5 === 4 || jx === 9 ? 0.04 : 0.42 + (b(u, v * 0.5) - 0.5) * 0.6 + (y % 5 === 0 ? 0.16 : 0); }
      const k = c(u, v * 0.5); return (k.bord < 0.07 ? 0 : 0.32 + k.ton * 0.34 + (b(u, v * 0.5) - 0.5) * 0.4) - y / 90;
    });
    if (!coiffe) return t;
    const q = t.getContext('2d');
    for (let x = 0; x < N; x++) { const h = ourlet[x]; for (let y = 0; y < h; y++) { q.fillStyle = coiffe[Math.max(0, coiffe.length - 2 - Math.floor(y / 2) + (x % 3 ? 0 : 1))] || coiffe[0]; q.fillRect(x, y, 1, 1); } q.fillStyle = r[0]; q.fillRect(x, h, 1, 1); }
    return t;
  }

  /** Bordage d'une coque (32 x 16) : trois rangs de planches, des clous aux joints. */
  function bordage(r, g) {
    const d = des(g), tons = Array.from({ length: 3 }, d), veine = bruit(g, 16);
    return peindre(N, 16, r, (u, v, x, y) => { const rang = Math.min(2, Math.floor(y / 5)), bas = y % 5 === 4 || y === 15, joint = (x + rang * 11) % 32; return bas ? 0.02 : joint === 7 ? 0.06 : (joint === 5 || joint === 9) && y % 5 === 2 ? 0.95 : 0.38 + tons[rang] * 0.3 + (veine(u * 0.25, v * 0.5) - 0.5) * 0.5 + (y % 5 === 0 ? 0.2 : 0); });
  }

  /** Verglas : plaque bleu pale, fissures claires et reflets en travers. */
  function glace() {
    const a = bruit(41, 4), k = cellules(43, 3);
    return peindre(N, N, ['#6fb0d2', '#97cbe3', '#bfe4f1', '#e2f6fb', '#ffffff'], (u, v) => (k(u, v).bord < 0.05 ? 0.95 : 0.34 + (a(u, v) - 0.5) * 0.5) + (((u + v) * 1.5) % 1 < 0.16 ? 0.34 : 0), 0.5);
  }

  /** Braises : croute sombre, fentes lumineuses. `lueur` : seulement la partie qui eclaire. */
  function braises(lueur) {
    const c = cellules(77, 4), b = bruit(5, 8), r = lueur ? ['#000000', '#000000', '#b3330c', '#ff8a2a', '#ffe07a'] : ['#1c1214', '#33201f', '#8f2c10', '#f2702a', '#ffd66b'];
    return peindre(N, N, r, (u, v) => { const k = c(u, v); return k.bord < 0.2 ? 0.98 - k.bord * 2.2 + (b(u, v) - 0.5) * 0.2 : 0.12 + k.ton * 0.12; }, 0.5);
  }

  /** Eau peu profonde qui recouvre une case : des reflets clairs sur un fond sombre. */
  function flots(lueur) {
    const c = cellules(131, 5), b = bruit(17, 6), r = lueur ? ['#06202c', '#0b3a4e', '#125a70', '#2f8c9c', '#a9ecec'] : ['#0d3346', '#145069', '#1f7288', '#3f9fab', '#c9f4ee'];
    return peindre(N, N, r, (u, v) => { const k = c(u, v); return k.bord < 0.09 ? 0.96 - k.bord * 5 : 0.18 + k.ton * 0.16 + (b(u, v) - 0.5) * 0.3; }, 0.4);
  }

  function tuiles(r, g) { const d = des(g), tons = Array.from({ length: 32 }, d); return peindre(N, N, r, (u, v, x, y) => { const rang = Math.floor(y / 6), px = (x + (rang % 2) * 4) % 32, col = Math.floor(px / 8), jx = px % 8, bas = y % 6; if (bas === 5 || (jx === 7 && bas > 1)) return 0; return 0.35 + tons[(rang * 4 + col) % 32] * 0.35 + (bas === 0 ? 0.25 : 0) - bas * 0.03; }); }

  /** Facade a colombages, une fenetre au centre. `lueur` : seulement la vitre. */
  function facade(r, g, lueur) {
    const b = bruit(g, 6), t = peindre(48, 40, r, (u, v) => 0.62 + (b(u, v) - 0.5) * 0.5 - v * 0.2), c = t.getContext('2d'); if (lueur) { c.fillStyle = '#000'; c.fillRect(0, 0, 48, 40); }
    const bois = '#3a2620', bois2 = '#5b3d30';
    if (!lueur) { [[0, 0, 48, 3], [0, 37, 48, 3], [0, 0, 3, 40], [45, 0, 3, 40], [0, 20, 14, 2], [34, 20, 14, 2]].forEach(([x, y, l, h]) => { c.fillStyle = bois; c.fillRect(x, y, l, h); c.fillStyle = bois2; c.fillRect(x, y, l, 1); }); c.fillStyle = bois; c.fillRect(14, 8, 20, 22); }
    [[16, 10], [25, 10], [16, 20], [25, 20]].forEach(([x, y], i) => { c.fillStyle = i % 3 ? '#ffc766' : '#ffdf96'; c.fillRect(x, y, 7, 8); c.fillStyle = '#ffefc4'; c.fillRect(x + 1, y + 1, 2, 3); });
    return t;
  }

  // --- marquages de l'arene --------------------------------------------------
  const cadre = () => sprite(N, N, (c) => { c.fillStyle = '#fff'; [[1, 1, 30, 1], [1, 30, 30, 1], [1, 1, 1, 30], [30, 1, 1, 30]].forEach((q) => c.fillRect(...q)); [[1, 1], [24, 1], [1, 29], [24, 29]].forEach(([x, y]) => c.fillRect(x, y, 7, 2)); [[1, 1], [29, 1], [1, 24], [29, 24]].forEach(([x, y]) => c.fillRect(x, y, 2, 7)); });
  const hachures = () => sprite(N, N, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 3; for (let x = -N; x < N; x += 8) { c.beginPath(); c.moveTo(x, N); c.lineTo(x + N, 0); c.stroke(); } });
  const anneau = () => sprite(48, 48, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(24, 24, 21, 0, 7); c.stroke(); c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.arc(24, 24, 16, 0, 7); c.stroke(); });
  const chevron = () => sprite(N, N, (c) => { c.strokeStyle = '#fff'; c.lineWidth = 3; [13, 21].forEach((y) => { c.beginPath(); c.moveTo(9, y + 3); c.lineTo(16, y - 4); c.lineTo(23, y + 3); c.stroke(); }); });

  return { N, BAYER, des, finir, bruit, bruitEnColonnes, cellules, peindre, sprite, creerToile, texture, MOTIFS, dalle, flanc, bordage, glace, braises, flots, tuiles, facade, cadre, hachures, anneau, chevron, rvb };
})(THREE, REGLES);
