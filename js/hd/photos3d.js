// Les photos que l'on trouve dans le jeu : de petites scenes, avec les vrais personnages. Globale PHOTOS3D.
var PHOTOS3D = (function (T, X, K, PORTRAITS3D) {
  'use strict';

  const { pave, image } = PORTRAITS3D, FIN = 64; // FIN : pixels par case
  /** Couche une image sur le sol, tournee de `angle`. */
  function coucher(m, angle, y = 0.05) { m.geometry.computeBoundingBox(); const g = new T.Group(), q = new T.Group(); m.position.y = -m.geometry.boundingBox.max.y / 2; q.add(m); q.rotation.x = -Math.PI / 2 + 0.2; g.add(q); g.rotation.y = angle; g.position.y = y; return g; }
  /** Un cadre de bois de e pixels, le bord haut dans la lumiere. */
  function encadrer(c, l, h, e, [sombre, moyen, clair]) { pave(c, moyen, 0, 0, l, e); pave(c, moyen, 0, h - e, l, e); pave(c, moyen, 0, 0, e, h); pave(c, moyen, l - e, 0, e, h); pave(c, clair, 0, 0, l, 1); pave(c, clair, 0, 0, 1, h); pave(c, sombre, 0, h - 1, l, 1); pave(c, sombre, l - 1, 0, 1, h); pave(c, sombre, e - 1, e - 1, l - e * 2 + 2, 1); pave(c, sombre, e - 1, e - 1, 1, h - e * 2 + 2); }
  const semis = (c, d, n, x, y, l, h, tons) => { for (let i = 0; i < n; i++) pave(c, tons[Math.floor(d() * tons.length)], x + Math.floor(d() * l), y + Math.floor(d() * h), 1 + Math.floor(d() * 2), 1); };
  /** Dechire une image : tout ce qui est hors de dedans(x, y) s'en va, et le papier blanc se voit sur la dechirure. */
  function dechirer(c, l, h, dedans) { for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { if (dedans(x, y)) { if (!dedans(x + 2, y) || !dedans(x, y + 2) || !dedans(x - 2, y) || !dedans(x, y - 2)) pave(c, '#f4eee0', x, y, 1, 1); } else c.clearRect(x, y, 1, 1); } }

  /** Bell-mere et ses deux filles, devant les mandariniers. */
  const bellmere = () => image('bellmere', 58, 48, {
    n: FIN, gens: [{ id: 'bellmere', boite: [11, 6, 36, 38], part: 0.442 }, { id: 'v_petite_nojiko', boite: [5, 17, 22, 27], part: 0.49 }, { id: 'v_petite_nami', boite: [32, 18, 24, 26], part: 0.5 }],
    fond: (c) => { const d = X.des(4); pave(c, '#9cd0e0', 0, 0, 58, 48); pave(c, '#c0e4ea', 0, 0, 58, 12); [[2, 8], [44, 6], [14, 11]].forEach(([x, y]) => { pave(c, '#f4fbfb', x, y, 11, 3); pave(c, '#f4fbfb', x + 3, y - 2, 5, 2); }); pave(c, '#5c9440', 0, 34, 58, 14); pave(c, '#7cb454', 0, 34, 58, 2); semis(c, d, 40, 0, 36, 58, 11, ['#4c8034', '#7cb454', '#a0cc6c']); [[-2, 13, 17], [43, 12, 18]].forEach(([x, y, l]) => { pave(c, '#7a5230', x + l / 2 - 1, y + 14, 3, 9); pave(c, '#2f6a34', x, y + 2, l, 13); pave(c, '#3f8440', x + 1, y, l - 2, 12); semis(c, d, 26, x + 1, y, l - 3, 13, ['#58a04c', '#2f6a34', '#78bc5c']); [[3, 3], [9, 6], [5, 10], [12, 2], [13, 10]].forEach(([i, j]) => { pave(c, '#f08c1c', x + i, y + j, 2, 2); pave(c, '#ffc060', x + i, y + j, 1, 1); }); }); },
    dessus: (c) => encadrer(c, 58, 48, 4, ['#4c3018', '#80562e', '#b08450']),
  });

  /** Mere Carmel, dans son cadre d'or : une vieille dame en habit de nonne, qui sourit sans les yeux. */
  const NOIR = [[22, 20, 30], [40, 38, 52], [60, 58, 76]], LIN = [[176, 170, 164], [216, 210, 200], [246, 242, 232]];
  function habiller(r, v, b) { const clair = (r + v + b) / 3, rang = clair < 90 ? 0 : clair < 165 ? 1 : 2, peau = r > v + 8 && v > b + 4; if (clair < 46) return [r, v, b]; if (peau) return [r, v, b]; return (Math.max(r, v, b) - Math.min(r, v, b) < 22 ? LIN : NOIR)[rang]; }
  const carmel = () => image('carmel', 48, 60, {
    n: FIN, gens: [{ id: 'v_tisane', boite: [4, 12, 40, 48], part: 0.385, mue: habiller }],
    fond: (c) => { const d = X.des(9); pave(c, '#b8a890', 0, 0, 48, 60); pave(c, '#cbbca2', 5, 0, 38, 44); pave(c, '#dccfb6', 10, 0, 28, 30); semis(c, d, 90, 0, 0, 48, 60, ['#a89880', '#c4b498', '#e4d8c0']); [[8, 12, 32, 48], [6, 20, 36, 40], [10, 8, 28, 6], [14, 6, 20, 4]].forEach(([x, y, l, h]) => pave(c, '#1a1822', x, y, l, h)); pave(c, '#34323e', 10, 12, 2, 46); pave(c, '#34323e', 14, 8, 18, 2); },
    dessus: (c) => { pave(c, 'rgba(90,60,30,.12)', 0, 0, 48, 60); pave(c, '#c8a040', 22, 56, 4, 2); },
  });

  // --- Egghead : le jour de la pizza ------------------------------------------------------------------------------------------
  const L = 220, H = 128, [BX, BY] = [6, 6];
  /** Le savant, le geant, le soldat, l'homme a lunettes, et la petite qui a mange le gateau avant tout le monde. dechiree : il n'en reste qu'un quart. */
  const pizza = (dechiree) => image('pizza' + (dechiree ? 'trou' : ''), L, H, {
    n: 80,
    gens: [{ id: 'kuma', boite: [74, 7, 76, 114], part: 0.966 }, { id: 'vegapunk', boite: [48, 22, 56, 99], part: 0.786 }, { id: 'sentomaru', boite: [6, 46, 78, 76], part: 0.704, envers: true }, { id: 'kizaru', boite: [142, 34, 68, 88], part: 0.936 }, { id: 'v_egg_petite', boite: [94, 58, 44, 64], part: 0.865 }],
    fond: (c) => {
      const d = X.des(12); pave(c, '#f8f4e8', 0, 0, L, H); pave(c, '#a8d4dc', BX, BY, L - 12, 82); pave(c, '#c4e4e8', BX, BY, L - 12, 30); for (let x = 18; x < L - 12; x += 34) { pave(c, '#8cc0cc', x, BY, 1, 82); pave(c, '#dcf2f4', x + 1, BY, 1, 82); } pave(c, '#8cc0cc', BX, 40, L - 12, 1);
      [[24, 14, '#f0a040'], [182, 12, '#ec7c9c'], [156, 18, '#8cc860']].forEach(([x, y, t]) => { pave(c, t, x, y, 14, 10); pave(c, '#ffffff', x + 2, y + 2, 4, 2); }); pave(c, '#d0b48c', BX, 88, L - 12, 34); pave(c, '#e4cca4', BX, 88, L - 12, 3); semis(c, d, 120, BX, 90, L - 14, 31, ['#c0a478', '#dcc098', '#ecd8b4']);
      for (let i = 0; i < 9; i++) { const x = BX + i * 26; pave(c, ['#e85c54', '#f8c840', '#58b0d8', '#7cc058'][i % 4], x + 6, BY, 12, 3); pave(c, ['#e85c54', '#f8c840', '#58b0d8', '#7cc058'][i % 4], x + 8, BY + 3, 8, 3); pave(c, ['#e85c54', '#f8c840', '#58b0d8', '#7cc058'][i % 4], x + 11, BY + 6, 2, 2); }
    },
    dessus: (c) => {
      pave(c, '#e8ecf0', 78, 106, 76, 4); pave(c, '#b4bcc8', 78, 110, 76, 2); pave(c, '#f0b4c4', 88, 100, 16, 6); pave(c, '#fff4f0', 88, 98, 16, 3); pave(c, '#d08c5c', 88, 104, 16, 2); [[108, 104], [113, 105], [122, 104], [128, 105], [118, 105], [135, 104]].forEach(([x, y]) => pave(c, '#d08c5c', x, y, 2, 1)); pave(c, '#f8c840', 92, 93, 1, 5); pave(c, '#ffeca0', 92, 91, 1, 2);
      [[0, 0, L, BY], [0, H - BY, L, BY], [0, 0, BX, H], [L - BX, 0, BX, H]].forEach((q) => pave(c, '#f8f4e8', ...q)); pave(c, '#cfc6b0', 0, H - 1, L, 1); pave(c, '#cfc6b0', L - 1, 0, 1, H); if (dechiree) { const dent = X.bruit(7, 11); dechirer(c, L, H, (x, y) => x >= 0 && y >= 0 && y < H && x < 52 + (dent(0.3, y / H) - 0.5) * 46 + (y % 7 < 3 ? 1 : 0)); }
    },
  });
  const PETITES = [['ginny', 0.34], ['v_egg_petite', 0.42], ['kuma_corsaire', 0.3], ['v_egg_petite', 0.4]], FONDS = ['#f4b870', '#8cd0d8', '#e8c8a0', '#b4d888'];
  /** Une petite photo epinglee : 27 pixels de cote. */
  const petite = (i) => image('petite' + i, 27, 27, { n: FIN, gens: [{ id: PETITES[i][0], boite: [3, 3, 21, 17], part: PETITES[i][1], envers: i === 3 }], fond: (c) => { pave(c, '#c8c0b0', 0, 0, 27, 27); pave(c, '#fbf7ec', 0, 0, 26, 26); pave(c, FONDS[i], 3, 3, 21, 17); pave(c, 'rgba(255,255,255,.3)', 3, 3, 21, 6); }, dessus: (c) => { pave(c, '#c83c34', 12, 0, 3, 3); pave(c, '#ff9484', 12, 0, 1, 1); } });
  const BOUTS = [['vegapunk', 0.42, '#a8d4dc'], ['v_egg_petite', 0.5, '#f8d880'], ['kuma', 0.34, '#a8d4dc']];
  /** Un bout de la grande photo, arrache. */
  const bout = (i) => { const [id, part, ton] = BOUTS[i % 3]; return image('bout' + (i % 3), 44, 46, { n: FIN, gens: [{ id, boite: [1, 2, 42, 40], part }], fond: (c) => { pave(c, ton, 0, 0, 44, 46); pave(c, 'rgba(255,255,255,.28)', 0, 0, 44, 14); }, dessus: (c) => { pave(c, '#f8f4e8', 0, 41, 44, 5); const dent = X.bruit(20 + i, 7); dechirer(c, 44, 46, (x, y) => x > 1 + dent(0.2, y / 46) * 7 && x < 43 - dent(0.7, y / 46) * 7 && y > dent(x / 44, 0.4) * 8 && y < 46); } }); };

  // --- Whole Cake : elle dort ------------------------------------------------------------------------------------------------------
  const PEAU = ['#ffdcb0', '#f0b488', '#5c2430'], PAUPIERES = [[46, 21, 7], [55, 21, 7]];
  /** Big Mom, endormie sur le dos, la bouche ouverte : sa tete et ses epaules, debout ; le lit la couche. 40 pixels par case : c'est une geante. */
  const dormeuse = () => image('dormeuse', 104, 52, { n: 40, fond: () => {}, gens: [{ id: 'big_mom', boite: [0, 0, 104, 52], part: 0.51 }], dessus: (c) => { if (!c.getImageData(50, 24, 1, 1).data[3]) return; PAUPIERES.forEach(([x, y, l]) => { pave(c, PEAU[0], x, y - 1, l, 4); pave(c, PEAU[1], x, y - 1, l, 1); pave(c, PEAU[2], x, y + 2, l, 1); pave(c, PEAU[2], x + 1, y + 3, l - 2, 1); }); } });

  // --- Dressrosa : quelqu'un manque, et personne ne sait qui ----------------------------------------------------------------------
  const VIDE = () => [26, 24, 34], PALE = (r, v, b) => [r, v, b].map((q, k) => Math.round(q * 0.55 + [214, 196, 168][k] * 0.45)), NOCE = (r, v, b) => (r > v + 40 && r > b + 30 && v < 120 ? [236, 230, 224] : [r, v, b]);
  const MARI = { id: 'v_dress_papa', part: 0.62 }, moustachu = (c, x, y) => { pave(c, '#4a2c18', x, y, 9, 2); pave(c, '#4a2c18', x - 1, y + 1, 3, 2); pave(c, '#4a2c18', x + 7, y + 1, 3, 2); };
  const TROUEES = [
    { ciel: '#a8d0e0', sol: '#7cb454', gens: [{ ...MARI, boite: [30, 4, 40, 50], mue: VIDE }, { id: 'v_dress_fleuriste', boite: [4, 8, 38, 46], part: 0.66, mue: NOCE }], dessus: (c, d) => semis(c, d, 26, 4, 4, 64, 40, ['#f8a8c0', '#ffffff', '#f4d060']) },
    { ciel: '#d8c890', sol: '#c89c64', gens: [{ ...MARI, boite: [36, 4, 36, 50], mue: VIDE }, { id: 'v_dress_danseuse', boite: [2, 6, 34, 48], part: 0.62 }, { id: 'v_dress_lina', boite: [20, 24, 26, 30], part: 0.72 }], dessus: (c) => { pave(c, '#f4eee0', 4, 46, 64, 8); pave(c, '#d8483c', 4, 46, 64, 1); for (let i = 0; i < 4; i++) { pave(c, '#ffffff', 8 + i * 16, 48, 9, 3); pave(c, '#b8b0a4', 8 + i * 16, 51, 9, 1); pave(c, i === 3 ? '#e8a040' : '#d8d0c4', 10 + i * 16, 47, 5, 2); } } },
    { ciel: '#e0b8b8', sol: '#b48070', gens: [{ ...MARI, boite: [22, 4, 44, 50], part: 0.56, mue: PALE }], dessus: (c) => { moustachu(c, 40, 25); pave(c, '#c8d8e8', 12, 36, 30, 15); pave(c, '#e8f0f8', 14, 35, 26, 13); pave(c, '#f4c8a0', 17, 37, 11, 9); pave(c, '#6a4630', 18, 36, 8, 2); pave(c, '#6a4630', 19, 41, 3, 1); pave(c, '#6a4630', 24, 41, 3, 1); pave(c, '#e08c80', 21, 44, 3, 1); pave(c, '#e8b088', 38, 42, 7, 5); } },
  ];
  /** Une photo de famille, avec un trou en forme de quelqu'un. */
  const trouee = (i) => { const { ciel, sol, gens, dessus } = TROUEES[i % 3]; return image('trouee' + (i % 3), 72, 58, { n: 72, gens, fond: (c) => { pave(c, '#c8bca0', 0, 0, 72, 58); pave(c, '#fff8e8', 0, 0, 71, 57); pave(c, ciel, 4, 4, 64, 50); pave(c, 'rgba(255,255,255,.3)', 4, 4, 64, 14); pave(c, sol, 4, 40, 64, 14); }, dessus: (c) => { dessus(c, X.des(i + 3)); [[0, 0, 72, 4], [0, 54, 72, 3], [0, 0, 4, 58], [68, 0, 3, 58]].forEach((q) => pave(c, '#fff8e8', ...q)); } }); };

  return { bellmere, carmel, pizza, petite, bout, trouee, dormeuse, coucher };
})(THREE, TEXTURES, KIT, PORTRAITS3D);
