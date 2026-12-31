// Ce qu'on apercoit au bout d'un porche : le lieu ou il mene, peint en petits pixels. Le ciel, le sol, puis des formes posees sur l'horizon. Globale VUES3D.
var VUES3D = (function (X) {
  'use strict';

  const L = 70, H = 76, HORIZON = 53, MILIEU = L / 2; // en pixels, 32 par case
  // Une vue : ciel et sol, quatre tons du plus lointain au plus proche ; route : le chemin qui part vers le fond, ou rien ; formes : « r x y l h ton » un pan, « t » un toit pointu, « o x y r ton » un disque, « a x y r e ton » un arc.
  // x part du milieu et y monte depuis l'horizon.
  const BLEU = ['#4c90d0', '#7cb4e4', '#b4dcf0', '#f4f4dc'], SOIR = ['#7c4c84', '#c8687c', '#f0a070', '#ffe0a0'], NUIT = ['#141c3c', '#24305c', '#3c4c80', '#6c80a8'], ABYSSE = ['#0c5c94', '#1c84b4', '#58bcd0', '#c4f4ec'], GRIS = ['#5c6878', '#8490a0', '#acb8c0', '#d8dcd8'];
  const PRE = ['#8cb45c', '#74a04c', '#5c8840', '#447034'], SABLE = ['#fce4a8', '#f0c880', '#dcac64', '#c4904c'], PAVE = ['#d8d0c0', '#c0b4a4', '#a49888', '#887c70'], MER = ['#a8e4ec', '#54acd4', '#2c80b8', '#1c5c98'], NEIGE = ['#ffffff', '#e8f4fc', '#cce0f0', '#a8c4dc'], CORAIL = ['#fcf0d0', '#e8d8b0', '#c8c4a0', '#98b0a0'];
  const VUES = {
    echafaud: [BLEU, PAVE, '#e8e0d0', 'r -34 0 14 20 #c8b8a4|t -36 20 18 10 #8c4c3c|r 20 0 15 24 #b8c0c4|t 18 24 19 11 #4c6480|r -12 0 3 17 #5c3c28|r 9 0 3 17 #5c3c28|r -15 17 30 3 #7c5438|r -9 20 2 16 #5c3c28|r 7 20 2 16 #5c3c28|r -10 35 20 2 #7c5438'],
    mer: [BLEU, MER, null, 'r -35 0 20 7 #7c8c78|r -35 7 12 5 #94a488|r 6 2 18 4 #6c4028|r 13 6 2 22 #4c3020|r 6 10 8 14 #fff8e8|r 15 9 9 16 #f4e8cc|r 14 28 6 3 #c83c34'],
    ruines: [['#e8a04c', '#f4bc6c', '#fcd898', '#fff0c8'], SABLE, '#fff0c4', 'r -30 0 9 20 #b88458|r -21 0 9 11 #a87448|r -6 0 4 24 #c89868|r -8 24 8 3 #d8ac7c|r 8 0 4 15 #c89868|r 18 0 13 17 #b07c50|r 21 17 6 7 #b07c50|r 22 6 4 6 #6c4430'],
    dunes: [['#f09c50', '#f8bc70', '#fcdc9c', '#fff4d0'], SABLE, '#fff4d0', 'o 18 26 7 #fffce0|t -40 0 50 15 #dca860|t -6 0 48 11 #e8bc78|r -13 0 2 14 #7c5030|o -12 17 6 #5c9048|r 12 0 7 6 #e0d0b0|t 10 6 11 4 #b86440'],
    casino: [['#28285c', '#5c4484', '#b86c8c', '#fcb884'], SABLE, '#ffe8b0', 't -27 0 54 34 #d8a84c|t -13 0 26 34 #f0cc74|r -5 0 10 8 #6c3428|r -31 0 5 9 #c88c50|r 26 0 6 12 #c88c50|o -24 34 1 #ffffff|o 22 38 1 #ffffff|o 27 24 1 #ffffff'],
    desert: [['#5cacdc', '#94cce8', '#cce8ec', '#fff4d4'], SABLE, '#fff4d0', 'r -32 0 64 10 #e4c490|r -17 10 34 9 #f0d4a4|r -7 19 14 6 #f8e4bc|o 0 27 8 #f4c04c|r -28 10 5 15 #f0d4a4|o -26 27 4 #4ca094|r 23 10 5 15 #f0d4a4|o 25 27 4 #4ca094|r -3 0 6 8 #8c5838'],
    grues: [BLEU, PAVE, '#e4dcd0', 'r -33 0 20 17 #b88c64|t -35 17 24 9 #c05c3c|r 8 0 4 34 #b8503c|r -12 32 40 3 #d06c4c|r -8 18 1 14 #403840|r -12 12 9 6 #a87848|r 16 0 17 12 #c89c70|r 18 12 13 5 #a87848'],
    rouille: [SOIR, ['#c89068', '#a87050', '#885440', '#684030'], '#dcb088', 'r -34 0 17 13 #8c5c44|r -31 13 11 6 #b8784c|o -8 5 7 #a05c3c|o -8 5 3 #5c3830|r 6 0 26 17 #6c8ca0|t 3 17 32 10 #c84c3c|r 14 0 9 10 #40343c|o 18 22 3 #fce08c'],
    rails: [BLEU, MER, null, 'r -34 0 13 18 #e4dcc4|t -37 18 19 8 #3c74a4|r -29 5 4 8 #6c4830|r -3 -28 2 28 #5c4c44|r 3 -28 2 28 #5c4c44|r -6 -6 14 2 #7c5c44|r -8 -13 18 2 #7c5c44|r -10 -21 22 3 #7c5c44|r 14 0 14 9 #34425c|r 23 9 4 6 #34425c|o 25 21 4 #f4f4f0|o 29 27 5 #f4f4f0'],
    mangrove: [['#64bcb4', '#98d8c0', '#ccecd0', '#f8fce0'], PRE, '#dce4b0', 'r -27 0 9 47 #8c7450|r 17 0 11 47 #7c6444|r -31 0 4 8 #7c6444|r 28 0 5 9 #8c7450|o -22 44 13 #4c9050|o 22 46 15 #3c7c48|o -4 22 5 #f0c8dc|o 7 32 4 #c8e4f8|o 3 12 3 #fce8b8'],
    sans_loi: [['#3c5450', '#5c7868', '#8ca080', '#c4c8a0'], ['#7c8058', '#64683c', '#4c5434', '#38402c'], null, 'r -28 0 10 47 #54442c|r 14 0 13 47 #483824|r -36 0 9 7 #483824|r 26 0 9 8 #54442c|o -23 46 14 #2c4c34|o 21 47 16 #243c2c|r -8 0 15 9 #6c5038|t -10 9 19 6 #8c3c34|r -2 0 4 6 #241c1c'],
    racines: [['#4c94a4', '#7cbcb0', '#b8dcc0', '#ecf8d8'], PRE, null, 'a 0 0 27 6 #7c6444|a -14 0 15 4 #947c54|a 16 0 13 4 #6c5438|o -20 42 12 #4c9050|o 24 40 13 #3c7c48|o 0 14 4 #f0c8dc|o 5 24 3 #c8e4f8'],
    roue: [['#4c9cdc', '#8cc8ec', '#c8e8f4', '#fff0dc'], PRE, '#fce4c0', 'a 6 21 18 2 #e85c7c|a 6 21 11 1 #f8c84c|r 5 0 2 22 #f4f0e8|r -12 20 36 1 #f4f0e8|r 5 4 1 35 #f4f0e8|o -12 21 3 #4cb4c8|o 24 21 3 #f8c84c|o 6 39 3 #e85c7c|r -33 0 15 11 #f4e4c8|t -36 11 21 13 #d8486c'],
    parvis: [['#6c84b8', '#a0b0d0', '#d0d4dc', '#f8ecd4'], PAVE, '#d8485c', 'r -30 0 60 19 #e8dcc4|r -32 19 64 3 #c8a45c|t -20 22 40 12 #b89454|r -24 0 4 19 #fff8e8|r -10 0 4 19 #fff8e8|r 6 0 4 19 #fff8e8|r 20 0 4 19 #fff8e8|r -4 0 8 12 #5c2430'],
    ville: [['#4c94d4', '#84bce8', '#bce0f0', '#fff0c8'], ['#f4d8a8', '#e4bc84', '#cc9c64', '#b07c4c'], '#fce8c0', 'r -34 0 15 21 #f4dcb0|t -37 21 21 7 #c4583c|r -19 0 11 14 #e8a868|t -21 14 15 6 #b04c34|r 9 0 12 17 #f0c08c|t 7 17 16 7 #c4583c|r 21 0 14 25 #f8e8cc|t 19 25 18 8 #b04c34|r -30 8 4 6 #4c6c8c|r 26 9 4 7 #4c6c8c'],
    arene: [['#4c94d4', '#84bce8', '#bce0f0', '#fff0c8'], ['#f4d8a8', '#e4bc84', '#cc9c64', '#b07c4c'], '#fce8c0', 'r -31 0 62 13 #d8ac78|r -28 13 56 10 #e8c08c|r -24 23 48 7 #f4d4a4|r -26 2 6 8 #7c4c38|r -15 2 6 8 #7c4c38|r -4 0 8 11 #4c2c28|r 9 2 6 8 #7c4c38|r 20 2 6 8 #7c4c38|r -20 15 5 6 #8c5c40|r -9 15 5 6 #8c5c40|r 4 15 5 6 #8c5c40|r 15 15 5 6 #8c5c40|r -1 30 2 11 #6c4430|r 1 35 9 6 #d8483c'],
    port: [['#1c1c28', '#30303c', '#4c4848', '#7c6450'], ['#7c7470', '#605858', '#484444', '#343238'], '#8c8078', 'r -34 0 18 20 #403c44|r -30 3 10 9 #6c5440|r -12 0 3 38 #5c5458|r -12 36 34 3 #6c6468|r 18 14 1 22 #8c8078|r 13 8 11 7 #a87848|r 14 0 19 6 #54505c|o -21 24 3 #ffd070|o 5 30 2 #ffd070'],
    palais: [['#4c94d4', '#84bce8', '#bce0f0', '#fff0c8'], PRE, '#fce8c0', 'r -31 0 62 9 #a87850|r -27 9 54 9 #bc8c60|r -18 18 36 11 #f8ecd4|r -22 18 5 17 #f4dcb4|t -25 35 11 8 #c4583c|r 17 18 5 17 #f4dcb4|t 14 35 11 8 #c4583c|r -6 29 12 7 #f8ecd4|t -9 36 18 9 #c4583c|r -3 18 6 7 #7c4c38'],
    coraux: [ABYSSE, CORAIL, '#fff8e4', 'r -9 0 18 13 #fcd8d0|o 0 13 9 #f08ca4|r -3 0 6 8 #8c4458|r -28 0 4 20 #e8607c|r -33 11 12 3 #e8607c|r -33 11 3 9 #e8607c|r 20 0 4 23 #f4a04c|r 15 13 14 3 #f4a04c|r 26 13 3 10 #f4a04c|o 12 34 2 #ecfffc|o -14 38 1 #ecfffc'],
    ryugu: [ABYSSE, CORAIL, '#fff8e4', 'r -26 0 52 12 #f4e0c4|r -28 12 56 3 #d8485c|t -34 15 68 8 #2c8c94|r -13 23 26 9 #f4e0c4|t -19 32 38 9 #2c8c94|r -4 0 8 9 #7c3440|r -33 0 5 22 #e8b04c|r 28 0 5 22 #e8b04c|o 0 42 2 #fce08c'],
    abysses: [['#042c54', '#0c4874', '#207094', '#4ca4ac'], ['#4c8c84', '#34706c', '#245858', '#184044'], null, 'r -29 0 5 38 #1c5c54|r -20 0 4 27 #287464|r -9 0 3 34 #1c5c54|r 9 0 4 30 #287464|r 18 0 5 41 #1c5c54|r 28 0 4 24 #287464|o 3 18 3 #a8fce4|o -14 32 2 #a8fce4|r -4 0 10 6 #143c44'],
    gyoncorde: [ABYSSE, CORAIL, '#fffcec', 'r -34 0 68 7 #e4d4b4|r -30 7 60 5 #f0e4c8|r -13 12 5 17 #f8ecd8|r 8 12 5 17 #f8ecd8|r -16 29 32 4 #f8ecd8|o 0 37 6 #f4a0b4|o -26 26 3 #ecfffc|o 25 31 3 #ecfffc|r -4 0 8 9 #5c8ca0'],
    bonbons: [['#f49cc4', '#fcc0d8', '#ffdce4', '#fff8ec'], ['#f8d8e4', '#ecbcd0', '#dc9cbc', '#c47ca4'], '#fff4e4', 'r -26 0 4 17 #a8684c|o -24 24 10 #f06ca0|r 21 0 4 20 #a8684c|o 23 28 11 #e85890|r -9 0 3 10 #a8684c|o -8 16 7 #f8a4c4|r 7 0 3 12 #a8684c|o 8 18 7 #f48cb4|o -28 27 2 #fff0f4|o 27 31 2 #fff0f4'],
    gateau: [['#84c4ec', '#b4dcf4', '#e0f0f4', '#fff0e4'], ['#fce8dc', '#f4ccc0', '#e4aca4', '#cc8c8c'], '#fff8ec', 'r -27 0 54 12 #fff4e8|r -27 9 54 4 #f088ac|r -19 13 38 11 #fcdcc4|r -19 21 38 4 #f8f4f4|r -11 25 22 9 #fff4e8|r -11 32 22 3 #f088ac|t -9 35 18 9 #a85c7c|r -4 0 8 8 #7c4438|o 0 45 2 #e83c4c'],
    nuages: [['#3c84d4', '#78b4e8', '#b8dcf4', '#ffffff'], ['#ffffff', '#fce4ec', '#f4c8d8', '#e4a8c0'], null, 'o -22 6 10 #ffffff|o -10 3 9 #f4f8fc|o 14 5 11 #ffffff|o 27 3 9 #f4f8fc|r -1 6 2 17 #a8684c|o 0 30 9 #f06ca0|r -9 29 18 2 #fff0f4|r -5 4 10 5 #c8885c'],
    miroir: [['#3c2c6c', '#6c509c', '#a884cc', '#ecd4f4'], ['#b8a0d8', '#8c70b8', '#645090', '#44386c'], '#e4d4f4', 'r -31 4 12 25 #d8a84c|r -29 6 8 21 #c8f0f8|r 18 0 13 29 #d8a84c|r 20 2 9 25 #a8dcf0|r -10 12 9 17 #d8a84c|r -8 14 5 13 #e8fcfc|r 4 20 9 14 #d8a84c|r 6 22 5 10 #c8f0f8'],
    bambous: [['#a8d8d4', '#c8e8d8', '#e4f4dc', '#fffce4'], PRE, '#e8dca8', 'r -31 0 3 47 #5c9c4c|r -25 0 3 47 #78b45c|r -19 0 2 47 #4c8840|r 18 0 3 47 #78b45c|r 25 0 3 47 #5c9c4c|r 31 0 2 47 #4c8840|r -10 0 19 9 #d8c49c|t -14 9 27 10 #8c6c44|r -3 0 5 7 #4c3828'],
    pagode: [['#e89cb8', '#f4bccc', '#fcdce0', '#fff4e4'], PAVE, '#f4e4d4', 'r -15 0 30 10 #f4e8d8|t -23 10 46 6 #3c4c6c|r -11 14 22 8 #f4e8d8|t -18 22 36 6 #3c4c6c|r -7 26 14 7 #f4e8d8|t -13 33 26 9 #3c4c6c|r -3 0 6 7 #a83434|o -28 11 8 #f49cbc|r -29 0 3 6 #6c4438|o 29 14 9 #f084ac|r 28 0 3 7 #6c4438'],
    chateau_mort: [SOIR, ['#a89868', '#8c7c50', '#6c6040', '#504830'], '#c8b484', 'r -25 0 50 8 #7c7474|r -21 8 42 5 #6c6468|r -16 13 13 13 #4c3c3c|r 5 13 9 7 #4c3c3c|t -20 26 13 7 #34303c|r 10 20 2 11 #40343c|r -29 0 2 18 #40343c|r -29 13 8 2 #40343c'],
    carriere: [GRIS, ['#b8a48c', '#988470', '#7c6858', '#5c4c44'], '#ccb89c', 't -44 0 50 34 #7c7068|t -8 0 52 41 #685c58|r -8 0 17 15 #4c3c34|r -5 0 11 12 #181418|r -10 13 21 3 #8c6444|r -24 0 10 5 #a87848|o -22 0 2 #34303c|o -16 0 2 #34303c'],
    orage: [['#242c44', '#3c4864', '#5c6c88', '#94a4b0'], ['#6c8ca4', '#486c8c', '#305070', '#1c3854'], null, 'o -20 38 12 #34405c|o -6 42 11 #404c68|o 17 39 14 #34405c|r 8 0 26 5 #4c3428|r 20 5 2 23 #34241c|r 13 9 7 13 #b8b4ac|r 23 9 8 15 #a4a09c|r -13 20 3 11 #fcf4a8|r -11 13 3 9 #fcf4a8|r -14 5 3 10 #fcf4a8|r -35 0 15 6 #44403c'],
    jouets: [BLEU, NEIGE, '#fce8b8', 'r -26 0 14 26 #e04c44|t -29 26 20 11 #3c7cc8|r 12 0 14 26 #f0c040|t 9 26 20 11 #e04c44|r -12 0 24 17 #4c94dc|r -12 17 6 5 #4c94dc|r -3 17 6 5 #4c94dc|r 6 17 6 5 #4c94dc|r -5 0 10 11 #7c3c2c|r -21 14 4 6 #fff4d0|r 17 14 4 6 #fff4d0'],
    grotte: [['#181420', '#282030', '#403444', '#6c5454'], ['#7c6854', '#5c4c40', '#443830', '#302824'], null, 'r -36 0 12 47 #3c2c24|r 23 0 13 47 #342620|a 0 14 29 8 #54402c|r -17 27 3 20 #54402c|r 9 31 3 16 #4c3828|o -12 6 2 #8cfcf4|o 14 10 2 #8cfcf4|o 2 4 3 #fcb454|r 0 0 5 2 #7c4c30'],
    arc_en_ciel: [['#54a8e8', '#8cccf4', '#c4e8f8', '#fffce4'], PRE, '#fcf0c4', 'a 0 0 34 3 #f0645c|a 0 0 31 3 #f8b44c|a 0 0 28 3 #f8ec7c|a 0 0 25 3 #7cd07c|a 0 0 22 3 #64b0ec|r -11 0 10 8 #c89868|t -14 8 16 8 #a8543c|r 5 0 8 7 #dcb484|t 2 7 14 7 #5c8c4c'],
    neige: [['#4c5c8c', '#7c8cb4', '#b4c0d8', '#ecf0f4'], NEIGE, '#d4dcec', 't -46 0 46 27 #8c9cb8|t 3 0 46 30 #9cacc4|r -15 0 30 20 #586480|r -20 0 7 31 #687490|t -22 31 11 11 #3c4460|r 13 0 7 31 #687490|t 11 31 11 11 #3c4460|r -7 20 14 9 #687490|t -9 29 18 11 #3c4460|r -4 0 8 10 #1c1c2c|r -17 20 2 4 #fcd47c|r 15 20 2 4 #fcd47c'],
  };
  const disque = (c, x, y, r) => { for (let j = -r; j <= r; j++) { const l = Math.floor(Math.sqrt(r * r + r * 0.8 - j * j)) || 0; c.fillRect(x - l, y + j, l * 2 + 1, 1); } };
  const FORMES = {
    r: (c, [x, y, l, h]) => c.fillRect(MILIEU + x, HORIZON - y - h, l, h),
    t: (c, [x, y, l, h]) => { for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(l * (1 - j / h))); c.fillRect(Math.round(MILIEU + x + (l - w) / 2), HORIZON - y - j - 1, w, 1); } },
    o: (c, [x, y, r]) => disque(c, MILIEU + x, HORIZON - y, r),
    a: (c, [x, y, r, e]) => { for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r && d > r - e) c.fillRect(MILIEU + x + i, HORIZON - y - j, 1, 1); } },
  };
  /** Une bande de quatre tons, du haut vers le bas, avec une trame entre deux tons. */
  function etager(c, tons, y0, y1) {
    for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) { const v = (y - y0) / (y1 - y0) * (tons.length - 1) + X.BAYER[(y & 3) * 4 + (x & 3)] * 0.9; c.fillStyle = tons[Math.max(0, Math.min(tons.length - 1, Math.round(v)))]; c.fillRect(x, y, 1, 1); }
  }
  /** Peint la vue `cle` sur une toile de L x H pixels. */
  function peindre(c, cle) {
    const [ciel, sol, route, formes] = VUES[cle]; etager(c, ciel, 0, HORIZON); etager(c, sol, HORIZON, H);
    if (route) { c.fillStyle = route; for (let y = HORIZON; y < H; y++) { const w = 3 + (y - HORIZON) * 0.9; c.fillRect(Math.round(MILIEU - w / 2), y, Math.round(w), 1); } }
    formes.split('|').forEach((mot) => { const [forme, ...reste] = mot.split(' '), ton = reste.pop(); c.fillStyle = ton; FORMES[forme](c, reste.map(Number)); });
    [[0.5, 2], [0.3, 4], [0.16, 7]].forEach(([force, e]) => { c.fillStyle = `rgba(16,10,24,${force})`; c.fillRect(0, 0, e, H); c.fillRect(L - e, 0, e, H); c.fillRect(e, 0, L - e * 2, e); }); // l'ombre du passage, sur les bords
  }
  return { L, H, VUES, peindre };
})(typeof TEXTURES !== 'undefined' ? TEXTURES : { BAYER: Array(16).fill(0) });
if (typeof module !== 'undefined') module.exports = VUES3D;
