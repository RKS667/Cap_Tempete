// L'eau des bassins, des fontaines et des cascades : des rides en pixels qui glissent, jamais un disque d'une seule couleur. Globale EAUX3D.
var EAUX3D = (function (T, X, K) {
  'use strict';

  const TOUR = Math.PI * 2, COTE = 64, CASES = 2; // COTE : pixels d'une image ; CASES : largeur de sol qu'elle couvre
  /** Cinq couleurs, du fond aux eclats. vive : une fontaine ; chaude : un bain ; lait : l'eau blanche des Brumes ; ciel : l'eau des nuages. */
  const TONS = { vive: ['#1c6490', '#2f82ac', '#54a6c6', '#8ccfe0', '#f0fcff'], chaude: ['#3c8480', '#54a298', '#7cc0b0', '#b0e0d0', '#f4fffa'], lait: ['#9cb0a8', '#bccec4', '#d6e4da', '#ecf4ec', '#ffffff'], ciel: ['#5aa4d4', '#7cc0e4', '#a4d8f0', '#d0eefa', '#ffffff'], huile: ['#8c4414', '#b8681c', '#dc942c', '#f8c858', '#a87830'] };
  const secondes = () => (typeof document !== 'undefined' && document.documentElement.dataset.animations === 'calmes' ? 0 : performance.now() / 1000);
  const parPixel = (v) => Math.floor(((v % 1) + 1) % 1 * COTE) / COTE; // l'image avance d'un pixel a la fois, comme le reste du decor
  const poser = (m, ombre) => { m.castShadow = ombre; m.receiveShadow = true; return m; };
  function figure(pos, uv, idx, ton) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (ton) g.setAttribute('color', new T.Float32BufferAttribute(ton, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // --- l'eau qui dort ------------------------------------------------------------------------------------------------
  /** Le fond ride, et par-dessus les eclats du soleil, qui glissent dans l'autre sens. */
  const onde = (ton) => K.materiau('onde' + ton, () => {
    const tons = TONS[ton], fond = X.cellules(131, 5), haut = X.cellules(57, 4), flou = X.bruit(17, 6);
    const map = X.texture('onde' + ton, () => X.peindre(COTE, COTE, tons.slice(0, 4), (u, v) => { const q = fond(u, v); return q.bord < 0.12 ? 0.92 - q.bord * 4 : 0.16 + q.ton * 0.22 + (flou(u, v) - 0.5) * 0.4; }, 0.5));
    const eclats = X.texture('eclats' + ton, () => X.peindre(COTE, COTE, ['#000000', '#000000', '#1c3a48', tons[4]], (u, v) => { const q = haut(u, v); return q.bord < 0.07 && flou(v, u) > 0.42 ? 0.98 - q.bord * 3 : q.bord < 0.16 ? 0.5 : 0.1; }, 0.35));
    const m = new T.MeshLambertMaterial({ map, emissiveMap: eclats, emissive: '#ffffff', emissiveIntensity: 0.55, vertexColors: true });
    m.onBeforeRender = () => { const t = secondes(); map.offset.set(parPixel(t * 0.03), parPixel(Math.sin(t * 0.5) * 0.03)); eclats.offset.set(parPixel(0.3 - t * 0.024), parPixel(t * 0.02)); }; return m;
  });
  /** Le bord d'une nappe d'eau, un point par pas, pour des demi-axes d'une case. */
  const BORDS = {
    ronde: (i, n) => [Math.cos(i / n * TOUR), Math.sin(i / n * TOUR)],
    droite: (i, n) => { const q = i / n * 4, c = Math.floor(q) % 4, r = (q - Math.floor(q)) * 2 - 1; return [[1, r], [-r, 1], [-1, -r], [r, -1]][c]; },
    flaque: (i, n) => { const a = i / n * TOUR, l = 0.86 + 0.08 * Math.sin(2 * a + 1) + 0.07 * Math.sin(3 * a + 4) + 0.04 * Math.sin(7 * a); return [Math.cos(a) * l, Math.sin(a) * l]; },
  };
  const COURONNES = [[0, 0.86], [0.5, 0.9], [0.8, 1], [0.93, 1.16], [1, 1.5]]; // [distance au milieu, clarte] : le fond est profond, le bord mousse
  /** Une nappe d'eau posee a plat, son milieu en (0, 0, 0). rx, rz : demi-largeur et demi-profondeur, en cases. */
  function bassin(rx, rz = rx, { ton = 'vive', forme = 'ronde' } = {}) {
    const g = K.geo(['bassin', rx, rz, forme].join('_'), () => {
      const n = Math.max(24, Math.round((rx + rz) * 10) * 4), pos = [], uv = [], tons = [], idx = [];
      COURONNES.forEach(([u, clair]) => { for (let i = 0; i < n; i++) { const [a, b] = BORDS[forme](i, n), x = a * rx * u, z = b * rz * u; pos.push(x, 0, z); uv.push(x / CASES, -z / CASES); tons.push(clair, clair, clair); } });
      for (let j = 0; j < COURONNES.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
      return figure(pos, uv, idx, tons);
    }); return poser(new T.Mesh(g, onde(ton)), false);
  }
  /** Les ronds que fait un filet d'eau en tombant : quatre images, du petit au grand. */
  const ronds = () => K.materiau('remous', () => {
    const N = 24, map = X.texture('remous', () => X.sprite(N * 4, N, (c) => { for (let k = 0; k < 4; k++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2), r = 2.4 + k * 2.7; if (Math.abs(d - r) < 0.75 - k * 0.08 || (k < 2 && d < 1.6) || (k > 1 && Math.abs(d - r + 5) < 0.6)) { if (k === 3 && (x * 3 + y * 5) % 7 > 3) continue; c.fillStyle = k > 1 ? '#c4ecf6' : '#ffffff'; c.fillRect(k * N + x, y, 1, 1); } } }), { repete: true, net: true });
    const m = new T.MeshLambertMaterial({ map, emissive: '#9cd4e4', emissiveIntensity: 0.4, alphaTest: 0.5, side: T.DoubleSide }); m.onBeforeRender = () => { map.offset.x = Math.floor(secondes() * 6 % 4) / 4; }; return m;
  });
  const remous = (r, x, y, z) => { const m = poser(new T.Mesh(K.geo('remous' + r, () => figure([-r, 0, -r, r, 0, -r, -r, 0, r, r, 0, r], [0, 1, 0.25, 1, 0, 0, 0.25, 0], [0, 2, 1, 1, 2, 3])), ronds()), false); m.position.set(x, y + 0.012, z); return m; };

  // --- l'eau qui tombe -----------------------------------------------------------------------------------------------
  const VIVES = ['#3a7cac', '#5ca2c8', '#8ccce2', '#cceef6', '#ffffff'], TOMBE = 1.15; // TOMBE : images par seconde
  const vive = () => K.materiau('eauvive', () => {
    const gros = X.bruit(31, 6), fin = X.bruit(37, 8), map = X.texture('eauvive', () => X.peindre(COTE, COTE, VIVES, (u, v) => 0.5 + (gros(u * 3, v) - 0.5) * 0.9 + (fin(u * 4, v) - 0.5) * 0.7));
    const m = new T.MeshLambertMaterial({ map, emissive: '#2c5c7c', emissiveIntensity: 0.35, side: T.DoubleSide }); m.onBeforeRender = () => { map.offset.y = parPixel(secondes() * TOMBE); }; return m;
  });
  /** Une nappe qui passe une levre de pierre et tombe, son pied en (0, 0, 0). l, h : largeur et hauteur ; levre : ce qu'on en voit a plat, en haut. */
  function chute(l, h, { graine = 1, levre = 0.9 } = {}) {
    return poser(new T.Mesh(K.geo(['chute', l, h, graine, levre].join('_'), () => {
      const d = X.des(graine * 23 + 7), f = Array.from({ length: 3 }, () => d() * TOUR), n = Math.max(6, Math.round(l * 4)), coude = Math.min(0.18, h * 0.2), pos = [], uv = [], idx = []; let long = 0;
      const profil = [[h + 0.03, -levre], [h + 0.05, -levre * 0.4], [h - coude * 0.1, -levre * 0.1], [h - coude, 0.06], ...Array.from({ length: 7 }, (_, i) => [(h - coude) * (1 - (i + 1) / 7), 0.06 + 0.24 * Math.min(1, h / 3) * ((i + 1) / 7) ** 1.4])];
      profil.forEach(([y, z], j) => { if (j) long += Math.hypot(y - profil[j - 1][0], z - profil[j - 1][1]); for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * l, bosse = (0.06 * Math.sin(x * 3.1 + f[0]) + 0.05 * Math.sin(x * 7.7 + f[1])) * Math.min(1, l / 2), bord = i === 0 || i === n ? Math.sin(j * 1.9 + f[2]) * Math.min(0.05, l * 0.06) : 0; pos.push(x + bord, y, z + (j > 2 ? bosse : bosse * 0.3)); uv.push(x / CASES, long / -CASES); } });
      for (let j = 0; j < profil.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      return figure(pos, uv, idx);
    }), vive()), true);
  }
  /** Un filet d'eau qui monte et retombe. de, vers : [x, y, z] ; monte : la hauteur de sa courbe au-dessus du plus haut des deux. */
  function filet(de, vers, monte = 0.3, gros = 0.05) {
    return poser(new T.Mesh(K.geo(['filet', ...de, ...vers, monte, gros].map((v) => (typeof v === 'number' ? v.toFixed(2) : v)).join('_'), () => {
      const N = 10, S = 5, haut = Math.max(de[1], vers[1]) + monte, a = Math.sqrt(haut - de[1]), b = Math.sqrt(haut - vers[1]), pos = [], uv = [], idx = []; let long = 0, avant = null;
      for (let i = 0; i <= N; i++) {
        const u = i / N, w = u * (a + b) - a, p = [de[0] + (vers[0] - de[0]) * u, haut - w * w, de[2] + (vers[2] - de[2]) * u], r = gros * (0.8 + 0.5 * u); if (avant) long += Math.hypot(...p.map((v, k) => v - avant[k])); avant = p;
        for (let k = 0; k <= S; k++) { const q = k / S * TOUR; pos.push(p[0] + Math.cos(q) * r, p[1], p[2] + Math.sin(q) * r); uv.push(k / S * 0.25, long / -CASES * 1.4); }
      }
      for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const c = i * (S + 1) + k, e = c + S + 1; idx.push(c, c + 1, e, c + 1, e + 1, e); }
      return figure(pos, uv, idx);
    }), vive()), true);
  }
  /** Une gerbe : n filets partent d'un point et retombent en rond, chacun dans ses remous. Renvoie la liste des morceaux. */
  function gerbe(n, [x, y, z], bas, portee, { monte = 0.3, gros = 0.05, aplati = 1, tourne = 0.3 } = {}) {
    return Array.from({ length: n }, (_, i) => { const a = i / n * TOUR + tourne, vers = [x + Math.cos(a) * portee, bas, z + Math.sin(a) * portee * aplati]; return [filet([x + Math.cos(a) * 0.05, y, z + Math.sin(a) * 0.05 * aplati], vers, monte, gros), remous(Math.min(0.3, 0.1 + gros * 2.4), ...vers)]; }).flat();
  }

  // --- l'eau qui monte -----------------------------------------------------------------------------------------------
  const DEBOUT = ['#1c5a8c', '#3682b4', '#6cb2d2', '#b4e0ee', '#ffffff'];
  const debout = () => K.materiau('eaudebout', () => {
    const gros = X.bruit(41, 5), fin = X.bruit(43, 9), map = X.texture('eaudebout', () => X.peindre(COTE, COTE, DEBOUT, (u, v) => 0.46 + (gros(u * 3, v) - 0.5) * 1.1 + (fin(u * 5, v) - 0.5) * 0.7));
    const m = new T.MeshLambertMaterial({ map, emissive: '#1c4c6c', emissiveIntensity: 0.35, vertexColors: true }); m.onBeforeRender = () => { map.offset.y = parPixel(-secondes() * TOMBE * 1.4); }; return m;
  });
  /** Une trombe : une colonne d'eau creusee de sillons, qui tourne en montant. profil : [[rayon, hauteur]...] du bas vers le haut ; lobes : ses bourrelets ; tours : ce qu'elle tourne. */
  function trombe(profil, { lobes = 7, tours = 0.8, creux = 0.12 } = {}) {
    return poser(new T.Mesh(K.geo(['trombe', lobes, tours, creux, ...profil.flat()].join('_'), () => {
      const H = profil[profil.length - 1][1], n = Math.round(H * 2.6), cotes = 72, b = X.bruit(71, 6), fin = X.bruit(73, 14), pos = [], uv = [], ton = [], idx = [];
      const rayon = (y) => { const i = Math.max(1, profil.findIndex(([, h]) => h >= y)), [a, c] = profil[i - 1], [d, e] = profil[i], t = (y - c) / (e - c); return a + (d - a) * t * t * (3 - 2 * t); }, fois = Math.round(TOUR * rayon(H * 0.4) / CASES);
      for (let i = 0; i <= n; i++) for (let k = 0; k <= cotes; k++) {
        const y = i / n * H, q = k / cotes, a = q * TOUR, w = Math.cos(lobes * (a - y / H * tours * TOUR)) * 0.5 + 0.5, w2 = Math.cos((lobes * 2 + 1) * (a - y / H * tours * 1.5 * TOUR)) * 0.5 + 0.5, bosse = w ** 0.7 * creux + w2 * creux * 0.4 + (b(q, y / H * 2) - 0.5) * 0.12, r = rayon(y) * (1 - creux * 0.7 + bosse), clair = 0.5 + 0.5 * w ** 0.8 + 0.16 * w2 + (fin(q, y / H * 3) - 0.5) * 0.3;
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push((q + y / H * tours) * fois, y / CASES); ton.push(clair, clair, clair);
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < cotes; k++) { const a = i * (cotes + 1) + k, c = a + cotes + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      return figure(pos, uv, idx, ton);
    }), debout()), true);
  }

  return { bassin, remous, chute, filet, gerbe, trombe, TONS };
})(THREE, TEXTURES, KIT);
