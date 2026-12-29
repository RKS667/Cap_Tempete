// Les tres grandes betes : le dragon du ciel, Nidhogg, les rois des mers, et Salome qui porte le trone de Hancock. Globale BETES3D.
var BETES3D = (function (T, X, K, B, LOGIS, DECOUPE3D) {
  'use strict';

  const { groupe, bloc, couleur, lueur } = K, { maille, poser, rond, boule } = B, { surface } = LOGIS, { oeuf } = DECOUPE3D, TOUR = Math.PI * 2;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), suivre = (pts) => FLOTTE3D.suivre(pts), borner = (v, a, b) => Math.max(a, Math.min(b, v));
  const or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 256), ivoire = () => surface('lisse', ['#bca884', '#dccaa8', '#f4e8cc', '#fffaea'], 625), noir = () => couleur('#1c1420'), dentine = () => couleur('#fbf6e6');
  /** Une suite de valeurs, lue en douceur. */
  const courbe = (l) => { const f = suivre(l.map((v) => [v, 0, 0])); return (u) => f(u).x; };

  // --- la peau ------------------------------------------------------------------------------------------------------
  /** Le repere d'une ligne en u : son sens, son dos (toujours vers le haut) et son cote. */
  function repere(ligne, u, dos) {
    const p = ligne(u), sens = ligne(Math.min(1, u + 0.008)).sub(ligne(Math.max(0, u - 0.008))).normalize(), cote = sens.clone().cross(dos).normalize(), haut = cote.clone().cross(sens).normalize(); return { p, sens, cote, haut };
  }
  /** Une bande de peau autour d'une ligne. de, a : l'angle ou elle commence et finit (0 : le dos, 0.5 : le ventre) ; plaques : autant de plaques qui se recouvrent ; gonfle : ce qu'elle depasse. */
  function peau(cle, ligne, rayon, long, m, { de = 0, a = 1, cotes = 18, pas = 7, plaques = 0, gonfle = 0, dos = new T.Vector3(0, 0, 1), aplati = 1 } = {}) {
    return maille('peaubete' + cle, () => {
      const n = Math.round(plaques ? plaques * 3 : long * pas), pos = [], uv = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, { p, cote, haut } = repere(ligne, u, dos), ecaille = plaques ? (1 - (u * plaques) % 1) * 0.09 : 0, r = rayon(u) * (1 + gonfle + ecaille);
        for (let k = 0; k <= cotes; k++) { const t = (de + (a - de) * k / cotes) * TOUR, x = Math.sin(t) * r * aplati, y = Math.cos(t) * r; pos.push(p.x + cote.x * x + haut.x * y, p.y + cote.y * x + haut.y * y, p.z + cote.z * x + haut.z * y); uv.push((a - de) * k / cotes * TOUR * rayon(0.5) / 4, u * long / 4); }
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < cotes; k++) { const q = i * (cotes + 1) + k, c = q + cotes + 1; idx.push(q, c, q + 1, c, c + 1, q + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }, m);
  }
  /** Un poil, une moustache, une corne : un tube qui finit en pointe. */
  const pointe = (cle, pts, r, m, { n = 16, force = 0.8 } = {}) => FLOTTE3D.tube('bete' + cle, suivre(pts), (u) => Math.max(0.004, r * (1 - u) ** force), m, n);
  /** Une lame couchee sur le dos : une ecaille dressee, une nageoire. */
  const lame = (cle, h, l, m) => maille(`lamebete${cle}${h}_${l}`, () => { const g = new T.BufferGeometry(), e = l * 0.16, v = [[-l * 0.5, 0, e], [l * 0.5, 0, e], [-l * 0.72, h, 0], [-l * 0.5, 0, -e], [l * 0.5, 0, -e]], tri = [[0, 1, 2], [4, 3, 2], [1, 4, 2], [3, 0, 2]], pos = [], uv = []; tri.forEach((t) => t.forEach((i) => { pos.push(...v[i]); uv.push(v[i][0] / 4 + 0.5, v[i][1] / 4); })); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }, m);
  /** Pose un objet sur le dos d'une ligne : sa hauteur suit le dos, son avant suit la ligne. */
  function planter(o, ligne, u, r, dos, tourne = 0) {
    const { p, sens, cote, haut } = repere(ligne, u, dos), h = haut.clone().multiplyScalar(Math.cos(tourne)).addScaledVector(cote, Math.sin(tourne)), z = sens.clone().cross(h).normalize(); o.position.copy(p).addScaledVector(h, r); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sens, h, z)); return o;
  }
  /** Une tete tendue sur des coupes [x, bas, haut, demi-largeur], du cou vers le museau, qui regarde vers +x. */
  function crane(cle, coupes, m, carre = 2.4) {
    return maille('cranebete' + cle, () => {
      const n = coupes.length - 1, pas = 6, tours = 26, pos = [], uv = [], idx = [], lire = (x, q) => { const i = Math.min(n - 1, Math.floor(x)), t = x - i, [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((k) => coupes[borner(k, 0, n)][q]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }, bord = (v) => Math.sign(v) * Math.abs(v) ** (2 / carre); let long = 0, avant = null;
      for (let i = -1; i <= n * pas + 1; i++) {
        const bout = i < 0 || i > n * pas, [x, bas, haut, l] = [0, 1, 2, 3].map((q) => lire(borner(i, 0, n * pas) / pas, q)), milieu = (bas + haut) / 2, h = bout ? 0.002 : Math.max(0.004, (haut - bas) / 2), large = bout ? 0.002 : Math.max(0.004, l); if (avant) long += Math.hypot(x - avant[0], haut - avant[1]); avant = [x, haut]; let tour = 0, q0 = null;
        for (let k = 0; k <= tours; k++) { const t = -Math.PI / 2 + k / tours * TOUR, z = bord(Math.cos(t)) * large, y = milieu + bord(Math.sin(t)) * h; if (q0) tour += Math.hypot(z - q0[0], y - q0[1]); q0 = [z, y]; pos.push(x, y, z); uv.push(tour / 4, long / 4); }
      }
      for (let i = 0; i < n * pas + 2; i++) for (let k = 0; k < tours; k++) { const a = i * (tours + 1) + k, b = a + tours + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }, m);
  }
  /** Une rangee de dents de chaque cote, le long d'une machoire. sens : 1 vers le haut, -1 vers le bas. */
  const dents = (cle, n, de, a, large, y, sens, h = 0.24, r = 0.06) => [-1, 1].flatMap((s) => repeter(n, (i) => { const t = i / (n - 1), x = de + (a - de) * t, z = s * large(t), k = h * (0.7 + (i * 5 % 3) * 0.2 + (t > 0.8 ? 0.35 : 0)); return pointe(`dent${cle}${s}${i}`, [[x, y(t), z], [x + 0.02, y(t) + sens * k * 0.55, z * 1.01], [x - 0.04, y(t) + sens * k, z * 0.98]], r, dentine(), { n: 5, force: 0.6 }); }));

  // --- le dragon -----------------------------------------------------------------------------------------------------
  const ROBES = [{ ecaille: ['#1c3c5c', '#2c5c80', '#4488a4', '#80c0c8'], ventre: ['#a88c5c', '#cdb484', '#e8d8b0', '#fbf4dc'], crin: ['#141420', '#242438', '#3c3c58', '#606080'], corne: ['#a88c5c', '#cdb484', '#ecdcb0', '#fff8e0'] }, { ecaille: ['#8c3c64', '#bc6488', '#e09cb0', '#fcd4d4'], ventre: ['#b89c74', '#dcc8a0', '#f4e8cc', '#fffaf0'], crin: ['#3c2454', '#5c3c7c', '#8460a4', '#b494cc'], corne: ['#a88c74', '#d0b8a0', '#ecdccc', '#fff8ee'] }];
  /** Une patte : la cuisse, l'avant-bras, quatre griffes ouvertes. */
  function patte(cle, x, y, z, s, m, corne, k = 1) {
    const bras = suivre([[0, 0, 0], [-0.34 * k, -0.5 * k, s * 0.42 * k], [0.12 * k, -1.02 * k, s * 0.62 * k], [0.62 * k, -1.18 * k, s * 0.6 * k]]), g = groupe(peau('patte' + cle, bras, courbe([0.34 * k, 0.3 * k, 0.19 * k, 0.17 * k]), 1.9 * k, m, { cotes: 12, dos: new T.Vector3(0.3, 0.2, 1) }), oeuf(0.24 * k, m, [1.2, 0.8, 1], 0.68 * k, -1.18 * k, s * 0.6 * k), ...repeter(4, (i) => { const a = -0.7 + i * 0.46, cx = Math.cos(a), cz = Math.sin(a); return pointe(`griffe${cle}${i}`, [[0.74 * k, -1.16 * k, s * 0.6 * k + cz * 0.1 * k], [(0.74 + cx * 0.32) * k, -1.08 * k, (s * 0.6 + cz * 0.34) * k], [(0.74 + cx * 0.56) * k, -1.3 * k, (s * 0.6 + cz * 0.5) * k], [(0.74 + cx * 0.58) * k, -1.56 * k, (s * 0.6 + cz * 0.5) * k]], 0.12 * k, i === 0 || i === 3 ? corne : corne, { n: 9 }); }), pointe('ergot' + cle, [[0.5 * k, -1.16 * k, s * 0.6 * k], [0.24 * k, -1.36 * k, s * 0.66 * k], [0.2 * k, -1.6 * k, s * 0.66 * k]], 0.1 * k, corne, { n: 8 }));
    g.position.set(x, y, z); return g;
  }
  /** Sa tete, tournee vers +x : la gueule ouverte, les cornes, la criniere, les moustaches. */
  function tete_dragon(t, robe) {
    const m = surface('ecailles', robe.ecaille, 495 + t), v = surface('ecailles', robe.ventre, 497), crin = surface('fibres', robe.crin, 631 + t), corne = surface('fibres', robe.corne, 633 + t), chair = couleur('#a83c4c');
    const haut = [[-1.1, -0.5, 0.6, 0.62], [-0.5, -0.34, 0.86, 0.8], [0.1, -0.2, 0.82, 0.78], [0.7, -0.06, 0.5, 0.56], [1.3, 0, 0.38, 0.48], [1.9, 0.02, 0.46, 0.5], [2.3, 0.06, 0.4, 0.38], [2.5, 0.12, 0.3, 0.16]], bas = [[-0.9, -0.76, -0.1, 0.56], [-0.3, -0.86, -0.42, 0.62], [0.4, -0.94, -0.62, 0.5], [1.1, -1, -0.74, 0.42], [1.7, -0.98, -0.74, 0.36], [2.02, -0.9, -0.76, 0.18]];
    const oeil = (s) => { const g = groupe(oeuf(0.2, lueur(t ? '#ffe48c' : '#ffd84c', 1.15), [1.3, 0.86, 0.5], 0, 0, 0), oeuf(0.11, noir(), [0.5, 1.3, 0.5], 0.05, 0, s * 0.08), oeuf(0.3, m, [1.35, 0.42, 0.62], -0.04, 0.17, 0)); g.position.set(0.46, 0.44, s * 0.6); g.rotation.set(s * 0.16, s * -0.24, -0.3); return g; };
    return groupe(crane('hautdragon' + t, haut, m), crane('basdragon' + t, bas, v), crane('gorgedragon', bas.map(([x, , h, l]) => [x * 0.96, h - 0.06, h + 0.05, l * 0.84]), chair), crane('palaisdragon', haut.map(([x, b, , l]) => [x * 0.95, b - 0.05, b + 0.1, l * 0.84]), chair), pointe('languedragon', [[-0.4, -0.5, 0], [0.5, -0.5, 0.06], [1.3, -0.5, -0.04], [1.9, -0.3, 0.06], [2.3, -0.42, 0]], 0.2, couleur('#d8586c'), { force: 0.4 }),
      ...dents('dh' + t, 9, 0.5, 2.24, (u) => 0.5 - u * 0.16, (u) => 0.02 + u * 0.05, -1, 0.3, 0.065), ...dents('db' + t, 8, 0.4, 1.9, (u) => 0.46 - u * 0.2, (u) => -0.64 - u * 0.1, 1, 0.24, 0.055), oeil(-1), oeil(1), ...[-1, 1].flatMap((s) => [oeuf(0.17, m, [1.2, 0.9, 0.9], 2.12, 0.44, s * 0.24), oeuf(0.07, noir(), [1.2, 0.8, 0.6], 2.24, 0.5, s * 0.3),
        pointe(`cornea${s}${t}`, [[-0.5, 0.7, s * 0.42], [-1.1, 1.2, s * 0.7], [-1.6, 1.9, s * 0.86], [-1.5, 2.7, s * 0.9], [-1.1, 3.1, s * 0.92]], 0.24, corne, { n: 22, force: 0.62 }), pointe(`corneb${s}${t}`, [[-0.9, 0.4, s * 0.6], [-1.6, 0.6, s * 0.94], [-2.1, 1.1, s * 1.1]], 0.14, corne, { n: 12, force: 0.62 }),
        pointe(`moustache${s}${t}`, [[2.1, 0.24, s * 0.4], [2.7, 0.5, s * 0.8], [3.3, 0.2, s * 1.1], [3.5, -0.7, s * 1.2], [3.1, -1.5, s * 1.3], [3.3, -2.3, s * 1.3]], 0.075, or(), { n: 30, force: 0.5 }), oeuf(0.3, m, [0.4, 1.1, 1], -0.66, -0.1, s * 0.72), pointe(`oreille${s}${t}`, [[-0.7, 0.24, s * 0.7], [-1.1, 0.4, s * 1.1], [-1.6, 0.3, s * 1.4]], 0.2, m, { n: 9 })]),
      ...repeter(26, (i) => { const a = -1.5 + i * 0.12, long = 1.5 + (i * 7 % 5) * 0.34, s = Math.sin(a), c = Math.cos(a), dx = -0.7 - (i * 3 % 4) * 0.16; return pointe(`crin${i}${t}`, [[dx, 0.5 * c + 0.1, 0.62 * s], [dx - long * 0.36, 0.86 * c + 0.2 + (i % 3) * 0.1, 0.94 * s], [dx - long * 0.76, 0.76 * c - 0.02 + (i % 4) * 0.12, 1.06 * s], [dx - long * 1.1, 0.9 * c + 0.12, 1 * s]], 0.17, crin, { n: 12, force: 0.7 }); }),
      ...repeter(9, (i) => { const x = 0.1 + i * 0.22, s = i % 2 ? 1 : -1, l = 0.7 + (i * 5 % 4) * 0.2; return pointe(`barbe${i}${t}`, [[x, -0.86, s * (0.36 - i * 0.02)], [x - 0.14, -0.9 - l * 0.5, s * 0.42], [x - 0.36, -0.9 - l, s * 0.3]], 0.1, crin, { n: 9, force: 0.7 }); }));
  }
  /** Un dragon long comme une rue, qui nage dans le ciel. Quatorze cases sur trois. teinte 1 : le dragon rose. */
  function dragon_ciel({ teinte = 0 } = {}) {
    const t = teinte % 2, robe = ROBES[t], m = surface('ecailles', robe.ecaille, 495 + t), v = surface('lisse', robe.ventre, 498), corne = surface('fibres', robe.corne, 633 + t), crin = surface('fibres', robe.crin, 631 + t);
    const ligne = suivre([[-7.4, 1.9, -0.9], [-6.8, 3.2, -0.4], [-5.2, 4, 0.2], [-3.5, 3.1, 0.6], [-2.5, 1.4, 0.3], [-1, 0.5, -0.4], [0.9, 0.9, -0.7], [2.2, 2.5, -0.3], [2.7, 4.3, 0.2], [3.7, 5.6, 0.5], [4.8, 6, 0.6]]), r = courbe([0.05, 0.26, 0.5, 0.7, 0.84, 0.9, 0.88, 0.8, 0.72, 0.66, 0.6]), LONG = 21;
    // le dos : du cote exterieur de chaque boucle ; on le prend en z puis on le tourne vers le haut, pour que la crete se voie de profil
    const dos = new T.Vector3(-0.55, 0.9, 0.12).normalize(), crete = repeter(46, (i) => { const u = 0.03 + i * 0.0205, k = r(u); return planter(lame('c' + t + i % 3, 0.26 + k * 0.5 * (0.8 + (i % 3) * 0.2), 0.42 + k * 0.34, i % 2 ? corne : crin), ligne, u, k * 0.93, dos); });
    const tete = tete_dragon(t, robe); tete.position.set(5.3, 6.1, 0.7); tete.rotation.set(0, -0.36, -0.06); const corps = groupe(peau('dosdragon' + t, ligne, r, LONG, m, { de: -0.34, a: 0.34, cotes: 22, dos }), peau('ventredragon' + t, ligne, r, LONG, v, { de: 0.335, a: 0.665, cotes: 10, plaques: 54, dos }), ...crete, ...repeter(11, (i) => { const a = i / 11 * TOUR; return pointe(`queue${t}${i}`, [[-7.35, 1.86, -0.9], [-7.8 - (i % 3) * 0.2, 1.3 + Math.sin(a) * 0.5, -0.9 + Math.cos(a) * 0.4], [-8.4 - (i % 4) * 0.2, 1 + Math.sin(a) * 0.9, -0.9 + Math.cos(a) * 0.6]], 0.16, crin, { n: 10, force: 0.7 }); }),
      patte('ag' + t, 2.7, 3.5, 0.62, 1, m, corne, 1.15), patte('ad' + t, 2.3, 3.3, -0.62, -1, m, corne, 1.1), patte('pg' + t, -3.3, 2.6, 1.0, 1, m, corne, 1.2), patte('pd' + t, -3.6, 2.8, -0.1, -1, m, corne, 1.1));
    const g = groupe(corps, tete); g.userData = { tourner: (s) => { g.position.y = Math.sin(s * 0.8) * 0.16; tete.rotation.z = -0.06 + Math.sin(s * 1.1) * 0.05; } }; return groupe(g);
  }

  // --- Nidhogg ----------------------------------------------------------------------------------------------------------
  /** Une aile de chauve-souris, du cote s : un bras, quatre doigts, et la peau tendue entre eux, en feston. */
  function voilure(s, membrane, m, corne) {
    const v = (x, y, z) => new T.Vector3(s * x, y, z), poignet = v(2.7, 2.8, 0.3), bouts = [v(8, 3.5, 0.1), v(7.7, 0.5, -0.1), v(5.7, -1.4, -0.2), v(3.2, -2, -0.2), v(0.3, -1.7, -0.1), v(0, 0, 0)], bras = [[0, 0, 0], [s * 1.2, 1.7, 0.36], poignet.toArray()], vers = (i) => (i > 4 ? [...bras].reverse() : [poignet.toArray(), poignet.clone().lerp(bouts[i], 0.5).add(v(0.1, i > 3 ? 0 : 0.42 - i * 0.06, i > 3 ? 0 : 0.22)).toArray(), bouts[i].toArray()]), rayons = repeter(6, (i) => suivre(vers(i))); // la peau suit les os : le bras, les doigts
    const pans = repeter(5, (i) => FLOTTE3D.nappe(`voilure${s}${i}`, 12, 8, (u, w) => { const creux = Math.sin(u * Math.PI) * w, p = rayons[i](w).lerp(rayons[i + 1](w), u).lerp(poignet, i < 4 ? creux * 0.2 : 0); p.z += creux * (i < 3 ? 0.5 : 0); return p; }, membrane));
    return groupe(...pans, FLOTTE3D.tube('brasaile' + s, suivre(bras), (u) => 0.42 - u * 0.2, m, 14), oeuf(0.3, m, [1, 1, 1], s * 2.7, 2.8, 0.3), ...repeter(4, (i) => pointe(`doigt${s}${i}`, vers(i), 0.19, m, { n: 14, force: 0.45 })), pointe('serre' + s, [[s * 2.7, 2.9, 0.4], [s * 2.6, 3.5, 0.6], [s * 3, 3.9, 0.7]], 0.17, corne, { n: 9 }));
  }
  /** Sa tete : un museau court, six cornes, des yeux de braise. Elle regarde vers +x. */
  function tete_nidhogg(m, v, corne) {
    const haut = [[-0.95, -0.42, 0.52, 0.52], [-0.4, -0.3, 0.76, 0.68], [0.1, -0.16, 0.68, 0.64], [0.7, -0.02, 0.44, 0.46], [1.3, 0.02, 0.36, 0.4], [1.8, 0.04, 0.38, 0.35], [2.1, 0.1, 0.24, 0.14]], bas = [[-0.75, -0.66, -0.1, 0.48], [0, -0.8, -0.44, 0.48], [0.7, -0.88, -0.62, 0.38], [1.3, -0.86, -0.66, 0.3], [1.72, -0.78, -0.68, 0.13]], chair = couleur('#a42c50');
    const oeil = (s) => { const g = groupe(oeuf(0.17, lueur('#ff5a34', 1.5), [1.4, 0.7, 0.5], 0, 0, 0), oeuf(0.07, noir(), [0.5, 1.5, 0.5], 0.04, 0, s * 0.08), oeuf(0.27, m, [1.4, 0.4, 0.62], -0.05, 0.15, 0)); g.position.set(0.42, 0.36, s * 0.5); g.rotation.set(s * 0.16, s * -0.22, -0.36); return g; };
    return groupe(crane('hautnidhogg', haut, m), crane('basnidhogg', bas, v), crane('gorgenidhogg', bas.map(([x, , h, l]) => [x * 0.96, h - 0.06, h + 0.05, l * 0.84]), chair), crane('palaisnidhogg', haut.map(([x, b, , l]) => [x * 0.95, b - 0.05, b + 0.1, l * 0.84]), chair), pointe('languenidhogg', [[-0.3, -0.46, 0], [0.5, -0.44, 0.06], [1.3, -0.3, 0], [2, -0.5, 0.1]], 0.16, couleur('#e0486c'), { force: 0.4 }), oeil(-1), oeil(1),
      ...dents('ch', 8, 0.4, 1.9, (u) => 0.42 - u * 0.14, (u) => 0.02 + u * 0.05, -1, 0.3, 0.065), ...dents('cb', 7, 0.3, 1.6, (u) => 0.38 - u * 0.2, (u) => -0.62 - u * 0.04, 1, 0.22, 0.055),
      ...[-1, 1].flatMap((s) => [pointe('cornec' + s, [[-0.5, 0.62, s * 0.4], [-1.1, 1.1, s * 0.76], [-1.2, 1.9, s * 1.1], [-0.6, 2.6, s * 1.2]], 0.26, corne, { n: 20, force: 0.62 }), pointe('corned' + s, [[-0.8, 0.36, s * 0.52], [-1.5, 0.6, s * 0.9], [-2, 1.1, s * 1]], 0.17, corne, { n: 12, force: 0.62 }), pointe('cornee' + s, [[-0.7, -0.36, s * 0.46], [-1.2, -0.6, s * 0.72], [-1.6, -0.6, s * 0.8]], 0.14, corne, { n: 10, force: 0.62 }), oeuf(0.05, noir(), [1.2, 0.8, 0.6], 2, 0.3, s * 0.14)]), ...repeter(4, (i) => pointe('nez' + i, [[0.3 + i * 0.42, 0.56 - i * 0.07, 0], [0.24 + i * 0.42, 0.86 - i * 0.12, 0]], 0.1, corne, { n: 5 })));
  }
  /** Nidhogg : le prince, en dragon noir, dresse, les ailes ouvertes. Seize cases sur trois, dix de haut. */
  function dragon_elb() {
    const m = surface('ecailles', ['#1c1628', '#372e4c', '#5e507a', '#a294c0'], 651), v = surface('ecailles', ['#44284c', '#6c4470', '#98689c', '#d0a4cc'], 652), membrane = surface('cuir', ['#2c1840', '#4c2c68', '#744c94', '#a880c4'], 653), corne = surface('fibres', ROBES[0].corne, 633), LONG = 15; membrane.side = T.DoubleSide;
    const ligne = suivre([[-7.4, -0.9, -0.5], [-6.6, -2.2, -0.2], [-4.9, -3, 0.2], [-2.8, -2.4, 0.3], [-0.8, -0.8, 0.1], [0.7, 0.9, 0.1], [1.3, 2.5, 0.3], [1.3, 3.9, 0.5], [2.1, 5, 0.6]]), r = courbe([0.05, 0.2, 0.42, 0.78, 1.2, 1.24, 0.78, 0.52, 0.46]), dos = new T.Vector3(-0.72, 0.68, 0.1).normalize();
    const crete = repeter(27, (i) => { const u = 0.05 + i * 0.034, k = r(u); return planter(lame('n' + i % 3, 0.24 + k * 0.5 * (0.8 + (i % 3) * 0.2), 0.42 + k * 0.4, corne), ligne, u, k * 0.93, dos); }), tete = tete_nidhogg(m, v, corne); tete.position.set(2.5, 5.2, 0.7); tete.rotation.set(0, -0.42, -0.14);
    const [g, d] = [-1, 1].map((s) => { const a = voilure(s, membrane, m, corne); a.position.set(0.1 + s * 0.5, 1.1, -1.05); a.rotation.y = s * 0.2; return a; });
    return groupe(g, d, peau('dosnidhogg', ligne, r, LONG, m, { de: -0.34, a: 0.34, cotes: 22, dos }), peau('ventrenidhogg', ligne, r, LONG, v, { de: 0.335, a: 0.665, cotes: 10, plaques: 34, dos }), ...crete, tete, pointe('dard', [[-7.3, -1, -0.5], [-7.8, -0.4, -0.5], [-7.6, 0.4, -0.5]], 0.3, corne, { n: 10 }), ...[-1, 1].map((s) => pointe('dardb' + s, [[-7.3, -0.9, -0.5], [-7.4 - s * 0.6, -0.5, -0.5], [-7.3 - s * 0.9, 0.05, -0.5]], 0.16, corne, { n: 8 })),
      patte('cag', -1.2, -1.4, 0.9, 1, m, corne, 1.5), patte('cad', -1.7, -1.5, -0.5, -1, m, corne, 1.4), patte('cbg', 1.3, 1.2, 0.7, 1, m, corne, 1), patte('cbd', 1.1, 1.1, -0.5, -1, m, corne, 0.95));
  }

  // --- les rois des mers ------------------------------------------------------------------------------------------------
  const ROIS = [
    { dos: ['#1c4c64', '#30708c', '#4c94ac', '#84c4d0'], ventre: ['#8cb4b8', '#a8ccc8', '#c4e0d8', '#ecf8ec'], fin: ['#a84c3c', '#cc6c50', '#e89470', '#fcc8a0'], museau: 1.7, large: 1, oreille: 1.2, cornes: 0, barbillons: 0 },
    { dos: ['#40205c', '#604080', '#845ca4', '#b890cc'], ventre: ['#b494b8', '#ccb0cc', '#e4cce0', '#faeef6'], fin: ['#24607c', '#3c84a0', '#64acc0', '#a8dce0'], museau: 0.9, large: 1.24, oreille: 1.5, cornes: 2, barbillons: 3 },
    { dos: ['#24503c', '#3c7450', '#609468', '#9cc890'], ventre: ['#a4b484', '#bccc9c', '#d4e0b8', '#f0f8dc'], fin: ['#8c6c24', '#b8943c', '#dcbc60', '#f8e4a0'], museau: 2.3, large: 0.86, oreille: 0.9, cornes: 1, barbillons: 1 },
  ];
  /** Une nageoire en eventail : des rayons, et une membrane tendue entre eux. */
  function nageoire(cle, n, r, ouvre, tons, graine) {
    const m = surface('rayures', [tons[0], tons[2], tons[3], '#ffffff'], graine); m.side = T.DoubleSide; const bord = (u) => r * (0.74 + 0.26 * Math.sin(u * Math.PI)) * (1 - 0.1 * Math.abs(Math.sin(u * n * Math.PI)));
    return groupe(FLOTTE3D.nappe('nageoire' + cle, n * 4, 4, (u, v) => { const a = (u - 0.5) * ouvre, d = 0.12 + (bord(u) - 0.12) * v; return new T.Vector3(Math.sin(a) * d, Math.cos(a) * d, Math.sin(u * n * Math.PI * 2) * 0.05 * v); }, m), ...repeter(n + 1, (i) => { const a = (i / n - 0.5) * ouvre, l = bord(i / n) * 1.1; return pointe(`rayon${cle}${i}`, [[0, 0, 0.02], [Math.sin(a) * l * 0.5, Math.cos(a) * l * 0.5, 0.05], [Math.sin(a) * l, Math.cos(a) * l, 0]], 0.06, couleur(tons[1]), { n: 6, force: 0.6 }); }));
  }
  /** Un roi des mers, dresse hors de l'abysse, qui nous regarde. Six cases sur trois, sept de haut. */
  function roi_mers({ teinte = 0 } = {}) {
    const k = teinte % 3, R = ROIS[k], m = surface('ecailles', R.dos, 350 + k), v = surface('ecailles', R.ventre, 353 + k), chair = couleur('#7c2c44'), L = R.large, M = R.museau, DOS = new T.Vector3(0, 0, -1);
    const cou = suivre([[1.5, -3.2, -2.2], [1.1, -1, -1.9], [0.2, 1.2, -1.5], [-0.1, 2.8, -1.1], [0, 4, -0.7]]), r = courbe([1.72, 1.6, 1.42, 1.26, 1.16]);
    const haut = [[-1.3, -0.5, 0.9, 1.1 * L], [-0.6, -0.4, 1.3, 1.56 * L], [0.1, -0.24, 1.2, 1.6 * L], [0.6 + M * 0.2, -0.1, 0.86, 1.36 * L], [0.6 + M * 0.55, 0, 0.62, 1.16 * L], [0.6 + M * 0.88, 0.06, 0.5, 0.86 * L], [0.6 + M, 0.12, 0.34, 0.4 * L]], bas = [[-1.2, -1.2, -0.2, 1 * L], [-0.5, -1.36, -0.5, 1.46 * L], [0.2, -1.3, -0.62, 1.5 * L], [0.5 + M * 0.3, -1.24, -0.7, 1.24 * L], [0.5 + M * 0.7, -1.1, -0.72, 0.98 * L], [0.5 + M * 0.94, -0.98, -0.74, 0.5 * L]];
    const oeil = (s) => { const g = groupe(oeuf(0.46, couleur('#fbe884'), [1, 1, 0.7], 0, 0, 0), oeuf(0.4, couleur('#fff8c8'), [0.86, 0.8, 0.4], 0, 0.04, 0.2), oeuf(0.24, noir(), [0.62, 1.2, 0.5], 0, 0, 0.3), oeuf(0.08, lueur('#ffffff', 1), [1, 1, 1], -0.12, 0.2, 0.4), oeuf(0.54, m, [1.04, 0.5, 0.96], 0, 0.27, -0.1), oeuf(0.52, m, [1.04, 0.36, 0.9], 0, -0.36, -0.08)); g.position.set(0.3, 0.8, s * 1.16 * L); g.rotation.set(0, Math.PI / 2 - s * 0.82, 0); g.rotation.order = 'YXZ'; g.rotation.x = -0.12; return g; };
    const tete = groupe(crane('hautroi' + k, haut, m, 2.6), crane('basroi' + k, bas, v, 2.6), crane('palaisroi' + k, haut.map(([x, b, , l]) => [x * 0.96, b - 0.05, b + 0.14, l * 0.86]), chair, 2.6), crane('gorgeroi' + k, bas.map(([x, , h, l]) => [x * 0.96, h - 0.12, h + 0.06, l * 0.86]), chair, 2.6), ...dents('rh' + k, 8, 0.2, 0.5 + M * 0.92, (u) => (1.42 - u * u * 0.76) * L, (u) => -0.12 + u * 0.16, -1, 0.42, 0.1), ...dents('rb' + k, 7, 0.1, 0.42 + M * 0.86, (u) => (1.32 - u * u * 0.7) * L, (u) => -0.6 - u * 0.12, 1, 0.34, 0.085), oeil(-1), oeil(1),
      ...[-1, 1].flatMap((s) => [oeuf(0.1, noir(), [0.8, 1, 0.6], 0.6 + M * 0.86, 0.5, s * 0.3 * L), (() => { const f = nageoire(`o${k}${s}`, 5, 1.5 * R.oreille, 1.9, R.fin, 634 + k); f.position.set(-0.8, 0.2, s * 1.36 * L); f.rotation.set(s * 1.15, Math.PI / 2 * 0.86, 0); f.rotation.order = 'YXZ'; return f; })(), ...repeter(R.cornes, (i) => pointe(`corneroi${k}${s}${i}`, [[-0.5 - i * 0.4, 1.1 - i * 0.1, s * (0.6 + i * 0.3)], [-0.9 - i * 0.5, 1.9, s * (1 + i * 0.4)], [-1.5 - i * 0.5, 2.5, s * (1.1 + i * 0.5)]], 0.24 - i * 0.05, ivoire(), { n: 14, force: 0.62 })), ...repeter(R.barbillons, (i) => pointe(`barbillon${k}${s}${i}`, [[0.5 + M * (0.86 - i * 0.24), -0.9, s * (0.5 + i * 0.24) * L], [0.8 + M * 0.8, -1.7 - i * 0.2, s * (0.9 + i * 0.3) * L], [0.6 + M * 0.8, -2.5 - i * 0.24, s * (0.8 + i * 0.44) * L]], 0.1, couleur(R.fin[1]), { n: 14, force: 0.5 }))]),
      (() => { const f = nageoire('crete' + k, 6, 1.5, 2, R.fin, 634 + k); f.position.set(-0.75, 0.86, 0); f.rotation.z = 0.5; return f; })());
    tete.position.set(0, 4.5, 0.1); tete.rotation.order = 'YXZ'; tete.rotation.set(0, -Math.PI / 2 + (k === 1 ? 0.3 : -0.34), -0.12);
    const g = groupe(peau('couroi' + k, cou, r, 8, m, { de: -0.36, a: 0.36, cotes: 24, dos: DOS }), peau('jaboroi' + k, cou, r, 8, v, { de: 0.355, a: 0.645, cotes: 12, plaques: 22, dos: DOS }), ...repeter(9, (i) => planter(lame('r' + k + i % 2, 0.7 - i * 0.03, 0.8, couleur(R.fin[1 + i % 2])), cou, 0.08 + i * 0.1, r(0.08 + i * 0.1) * 0.94, DOS)), tete);
    g.userData = { tourner: (s) => { tete.rotation.z = -0.12 + Math.sin(s * 0.7 + k * 2) * 0.05; } }; return groupe(g);
  }

  // --- Salome et le trone -------------------------------------------------------------------------------------------------
  /** Le trone de l'imperatrice : un long serpent blanc enroule, un coussin rouge sur ses anneaux, un dossier en eventail. Quatre cases sur deux. */
  function trone_boa() {
    const m = surface('ecailles', ['#b8a4a8', '#dccccc', '#f2e8e4', '#fffcf8'], 638), tache = surface('ecailles', ['#8c2c54', '#b44c74', '#d47c98', '#f0b4c4'], 639), velours = surface('toile', ['#6c1428', '#94203c', '#bc3c54', '#e0747c'], 640), rose = surface('toile', ['#a83c58', '#cc5c74', '#e88c98', '#fcc4c4'], 641), HAUT = new T.Vector3(0, 1, 0);
    const spire = (y, rx, rz, de, a, pts = 12) => repeter(pts, (i) => { const t = de + (a - de) * i / (pts - 1); return [Math.cos(t) * rx, y + (i / (pts - 1)) * 0.36, Math.sin(t) * rz]; });
    const ligne = suivre([[2.3, 0.12, 0.62], [1.9, 0.16, 0.8], ...spire(0.24, 1.52, 0.62, 1.1, 1.1 + TOUR, 14), ...spire(0.62, 1.3, 0.5, 1.1, 1.1 + TOUR * 0.86, 12), [1.7, 1.06, 0.06], [1.96, 1.5, 0.3], [1.86, 1.96, 0.56]]), r = courbe([0.03, 0.12, 0.2, 0.25, 0.28, 0.3, 0.3, 0.29, 0.27, 0.24, 0.22]);
    const oeil = (s) => groupe(oeuf(0.09, couleur('#f8d848'), [1, 1, 0.6], 0.22, 0.17, s * 0.2), oeuf(0.045, noir(), [0.5, 1.2, 0.6], 0.25, 0.17, s * 0.24)), tete = groupe(crane('salome', [[-0.3, -0.16, 0.14, 0.2], [-0.05, -0.18, 0.24, 0.29], [0.22, -0.14, 0.22, 0.27], [0.46, -0.1, 0.13, 0.2], [0.62, -0.06, 0.06, 0.1]], m), oeil(-1), oeil(1), ...[-1, 1].map((s) => pointe('cornesalome' + s, [[-0.06, 0.2, s * 0.16], [-0.24, 0.4, s * 0.24], [-0.44, 0.46, s * 0.26]], 0.06, couleur('#8c2c54'), { n: 8 })), oeuf(0.12, tache, [1.3, 0.3, 0.8], 0.06, 0.23, 0), pointe('languesalome', [[0.58, -0.02, 0], [0.76, -0.04, 0.03], [0.92, 0.02, 0.1]], 0.026, couleur('#d8344c'), { n: 7 }), pointe('languesalomeb', [[0.74, -0.04, 0.02], [0.86, -0.06, -0.02], [0.96, -0.02, -0.05]], 0.016, couleur('#d8344c'), { n: 6 }));
    tete.position.set(1.84, 2.04, 0.64); tete.rotation.order = 'YXZ'; tete.rotation.set(0, -1.1, -0.1);
    const pan = (i) => { const a = -0.96 + i * 0.32, g = groupe(oeuf(0.3, i % 2 ? velours : rose, [0.62, 2.6, 0.34], 0, 0.78, 0), oeuf(0.075, or(), [1, 1, 1], 0, 1.6, 0.02)); g.rotation.z = -a; g.position.set(Math.sin(a) * 0.34, 0.92, -0.42 - Math.abs(i - 3) * 0.015); return g; };
    return groupe(peau('salome', ligne, r, 15, m, { cotes: 16, dos: HAUT }), ...repeter(22, (i) => { const u = 0.1 + i * 0.038, k = r(u); return planter(oeuf(k * 0.6, tache, [1.5, 0.22, 0.9], 0, 0, 0), ligne, u, k * 0.93, HAUT); }), tete, ...repeter(7, pan), oeuf(0.92, velours, [1.08, 0.24, 0.62], 0, 1.18, 0.08), oeuf(0.3, rose, [1.5, 0.8, 0.5], 0, 1.5, -0.26), ...[-1, 1].flatMap((s) => [rond(0.03, 0.05, 0.16, or(), s * 0.94, 1.02, 0.3, 8), oeuf(0.08, or(), [1, 1.6, 1], s * 0.94, 0.94, 0.3)]), bloc(3.5, 0.1, 1.5, couleur('#8c2438'), 0, 0, 0), bloc(3.7, 0.06, 1.62, or(), 0, 0, 0));
  }

  return { dragon_ciel, dragon_elb, roi_mers, trone_boa, ATELIER: { repeter, courbe, peau, pointe, lame, planter, crane, dents } };
})(THREE, TEXTURES, KIT, BATI, LOGIS, DECOUPE3D);

