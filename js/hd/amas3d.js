// Ce qui n'a pas d'arete : buissons, nuages, neige, sable, montagnes, lave. Une boule lisse se voit tout de suite ; ici chaque masse a son contour et la matiere du sol. Globale AMAS3D.
var AMAS3D = (function (T, X, K, V, P, TERRAINS) {
  'use strict';

  const { feuillu, masse, touffe, vec, TUILE, PX } = V.ATELIER, TOUR = Math.PI * 2;
  const BLANCS = ['#9fb6cc', '#c6d6e6', '#e2ecf4', '#f8fcfe', '#ffffff'], PETIT = 0.16, FIN = 0.18, HAUT = 0.7, GRAND = 0.5, IMAGE = 8; // PETIT : en cases, un oeuf plus petit reste une bille ; FIN : plus plat que ca, c'est une feuille ou une trace ; HAUT : plus haut que ca, un tas devient une boule ; GRAND : a partir de cette taille, un feuillage se divise ; IMAGE : cases couvertes par l'image du sol
  const poserLa = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };

  // --- feuillages et nuages : des touffes de pixels sur des masses rondes ------------------------------------------
  /** boules : [rayon, x, y, z, aplati, elargi, creuse] ; serre : combien de touffes par case carree. */
  function fondre(cle, tons, boules, { serre = 26, pinceau = 'feuille', graine = 61, eclat = 0 } = {}) {
    return feuillu(cle, tons, graine, (f, d) => { const ys = boules.map((b) => b[2]), bas = Math.min(...ys), ecart = Math.max(...ys) - bas; boules.forEach((b) => masse(f, b, ecart > 0.05 ? (b[2] - bas) / ecart : 0.55, Math.round(serre * b[0] * b[0]) + 7, d, b[0] < 0.34)); }, { pinceau, eclat });
  }
  /** Les masses qui remplissent un oeuf de demi-axes rx, ry, rz : une seule s'il est petit, sinon un coeur, une couronne et un dessus. */
  function diviser([rx, ry, rz], graine) {
    const g = Math.max(rx, rz); if (g < GRAND) return [[g, 0, 0, 0, ry / g, rx / g, rz / g]];
    const d = X.des(graine * 29 + 13), n = 5 + Math.round(g * 1.6), l = [[g * 0.74, 0, 0, 0, ry / g, rx / g, rz / g]], ecart = (v) => (d() - 0.5) * v;
    for (let i = 0; i < n; i++) { const a = i / n * TOUR + ecart(0.5), r = g * (0.36 + d() * 0.1); l.push([r, Math.cos(a) * Math.max(0.05, rx - r * 0.8), -ry * 0.12 + ecart(ry * 0.4), Math.sin(a) * Math.max(0.05, rz - r * 0.8), Math.min(0.95, ry / g * 1.3)]); }
    for (let i = 0; i < 3; i++) l.push([g * (0.32 + d() * 0.08), (i - 1) * rx * 0.42 + ecart(0.1), ry * (0.42 + d() * 0.12), ecart(rz * 0.5), Math.min(0.95, ry / g * 1.2)]);
    return l;
  }
  const cleDe = (l) => l.map((v) => (Array.isArray(v) ? cleDe(v) : typeof v === 'number' ? v.toFixed(2) : v)).join('_');
  /** Un feuillage de la forme d'un oeuf. */
  const touffu = (tons, axes) => fondre('oeuf' + cleDe(axes) + tons.join(''), tons, diviser(axes, Math.round(axes[0] * 100)));
  /** Un nuage, une ecume. boules : ses masses. tons : cinq couleurs, de l'ombre a la lumiere. eclat : il brille tout seul, plus ou moins fort. */
  const nuage = (boules, tons = BLANCS, eclat = 0) => fondre('nuage' + cleDe(boules) + tons.join('') + eclat, tons, boules, { serre: 20, pinceau: 'bouffee', eclat });
  /** Un gaz : on voit a travers. */
  const vapeur = (boules, tons) => { const m = fondre('vapeur' + cleDe(boules) + tons.join(''), tons, boules, { serre: 16, pinceau: 'vapeur' }); m.castShadow = false; return m; };

  /** Une haie taillee, posee au sol : un mur de feuilles, ses faces presque planes, ses aretes un peu mangees. */
  function haie(l, h, p, tons, graine = 1) {
    return feuillu(`haie${l}_${h}_${p}_${graine}`, tons, graine * 23 + 7, (f, d) => {
      const f0 = [d() * 6, d() * 6, d() * 6], MAILLON = 0.34, use = 0.05, bosse = (q) => { const k = 0.03 * (Math.sin(q.x * 7 + f0[0]) + Math.sin(q.y * 8 + f0[1]) + Math.sin(q.z * 9 + f0[2])), bords = [Math.abs(q.x) > l / 2 - 0.01, q.y > h - 0.01, Math.abs(q.z) > p / 2 - 0.01].filter(Boolean).length, serre = bords > 1 ? 1 - use * bords / Math.max(0.6, Math.min(l, p)) : 1; return vec(q.x * serre + k * 0.6 * Math.sign(q.x) * (Math.abs(q.x) > l / 2 - 0.01), q.y * (bords > 1 && q.y > h - 0.01 ? 1 - use / h : 1) + k * (q.y > h - 0.01), q.z * serre + k * Math.sign(q.z) * (Math.abs(q.z) > p / 2 - 0.01)); };
      const pan = (n, coin, u, v, lu, lv, ton, combien) => {
        const nu = Math.max(1, Math.round(lu / MAILLON)), nv = Math.max(1, Math.round(lv / MAILLON)), en = (i, j) => coin.clone().addScaledVector(u, i / nu * lu).addScaledVector(v, j / nv * lv), jour = n.clone().add(vec(0, 0.3, 0.2)).normalize();
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const t = Math.min(TUILE - 3, MAILLON * PX), k = Math.max(0, Math.min(3, ton + (d() < 0.25 ? 1 : 0))), x = k * TUILE + 1 + d() * (TUILE - 2 - t), y = 1 + d() * (TUILE - 2 - t); f.carre(...[[i, j, 0, t], [i + 1, j, t, t], [i + 1, j + 1, t, 0], [i, j + 1, 0, 0]].map(([a, b, du, dv]) => f.point(bosse(en(a, b)), jour, x + du, y + dv))); }
        const m = Math.round(lu * lv * combien); for (let i = 0; i < m; i++) touffe(f, bosse(en((0.06 + (i * 0.618 + d() * 0.2) % 0.88) * nu, (0.08 + ((i + 0.5) / m * 0.84 + d() * 0.06)) * nv)).addScaledVector(n, n.y > 0.5 ? -0.13 : -0.03), n, Math.max(0, Math.min(3, ton + Math.round((d() - 0.35) * 1.6))), d, true);
      };
      const X1 = vec(1, 0, 0), Y1 = vec(0, 1, 0), Z1 = vec(0, 0, 1), non = (q) => q.clone().multiplyScalar(-1);
      pan(non(Z1), vec(l / 2, 0, -p / 2), non(X1), Y1, l, h, 0, 0); pan(non(X1), vec(-l / 2, 0, -p / 2), Z1, Y1, p, h, 1, 9); pan(X1, vec(l / 2, 0, p / 2), non(Z1), Y1, p, h, 0, 9);
      pan(Y1, vec(-l / 2, h, p / 2), X1, non(Z1), l, p, 2, 13); pan(Z1, vec(-l / 2, 0, p / 2), X1, Y1, l, h, 1, 14);
    });
  }

  // --- neige et sable : un tas au bord irregulier ------------------------------------------------------------------
  function galbe([rx, ry, rz], graine) {
    const d = X.des(graine * 37 + 5), f = Array.from({ length: 6 }, () => d() * TOUR), R = 8, S = Math.max(14, Math.round((rx + rz) * 9)), pos = [], uv = [], idx = [];
    const bord = (a) => 1 + 0.1 * Math.sin(2 * a + f[0]) + 0.07 * Math.sin(3 * a + f[1]) + 0.045 * Math.sin(5 * a + f[2]) + 0.03 * Math.sin(9 * a + f[3]), haut = (u, a) => Math.sqrt(Math.max(0, 1 - u * u)) * (0.88 + 0.12 * Math.sin(a * 2 + u * 3 + f[4]) + 0.07 * Math.sin(a * 5 - u * 4 + f[5]) * u);
    const mettre = (x, y, z) => { pos.push(x, y, z); uv.push(x / IMAGE + graine * 0.37, -z / IMAGE + graine * 0.61); };
    mettre(0, ry * haut(0, 0), 0);
    for (let j = 1; j <= R + 1; j++) { const u = Math.min(1, (j / R) ** 0.72); for (let i = 0; i < S; i++) { const a = i / S * TOUR, l = bord(a) * (j > R ? 0.985 : u); mettre(Math.cos(a) * rx * l, j > R ? -ry * 0.4 - 0.03 : ry * haut(u, a), Math.sin(a) * rz * l); } }
    for (let i = 0; i < S; i++) idx.push(0, 1 + (i + 1) % S, 1 + i);
    for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const a = 1 + j * S + i, b = 1 + j * S + (i + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const sol = (nom, tons) => K.materiau('amas' + nom + tons.join(''), () => new T.MeshLambertMaterial({ map: X.texture('amas' + nom + tons.join(''), () => TERRAINS.toile(nom, tons)) }));
  /** Un tas de demi-axes rx, ry, rz. nom : 'neige' ou 'sable'. */
  const tas = (nom, tons, axes, graine = Math.round(axes[0] * 100 + axes[2] * 31)) => new T.Mesh(K.geo('tas' + graine % 97 + cleDe(axes), () => galbe(axes, graine % 97)), sol(nom, tons));

  /** Ce qu'il faut mettre a la place d'un oeuf lisse, selon sa matiere ; rien si la boule convient. */
  function tailler(r, m, [sx, sy, sz], x, y, z) {
    const p = m && m.userData.parement, axes = [r * sx, r * sy, r * sz].map(Math.abs), grand = Math.max(axes[0], axes[2]); if (!p || grand < PETIT) return null;
    if (p.nom === 'feuilles' && axes[1] / grand > FIN) return poserLa(touffu(p.tons, axes), x, y, z);
    if ((p.nom === 'neige' || p.nom === 'sable') && axes[1] / grand < HAUT) return poserLa(tas(p.nom, p.tons, axes), x, y, z);
    return null;
  }

  // --- montagnes ----------------------------------------------------------------------------------------------------
  const arete = (a) => 1 - 2 * Math.abs(Math.sin(a)); // 1 sur une crete, -1 au fond d'une ravine
  /** Le relief d'une montagne : (angle, hauteur de 0 a 1) => [x, y, z]. pointe : le rayon du sommet ; rude : la profondeur des ravines ; creuse : au-dessus de 1, le pied s'evase. */
  function versant({ r, h, graine = 1, pointe = 0.05, rude = 0.2, creuse = 1.3 }) {
    const d = X.des(graine * 41 + 9), f = Array.from({ length: 6 }, () => d() * TOUR), n = 5 + Math.floor(d() * 3);
    return (a, v) => {
      const t = a + 0.34 * Math.sin(v * 4 + f[0]) * (1 - v), force = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.14)), relief = arete(t * n / 2 + f[1]) * 0.6 + arete(t * (n + 3) + f[2] + v * 2) * 0.28 + Math.sin(a * 3 + f[3] + v * 5) * 0.2;
      const l = (pointe + (r - pointe) * (1 - v) ** creuse) * (1 + rude * relief * force); return [Math.cos(a) * l, h * (v + 0.05 * Math.sin(a * 4 + f[4] + v * 9) * Math.sin(v * Math.PI)), Math.sin(a) * l];
    };
  }
  function batirMont(o) {
    const relief = versant(o), NA = Math.max(20, Math.min(54, Math.round(o.r * 13))), NV = Math.max(7, Math.min(18, Math.round(o.h * 2.6))), pos = [], coin = (i, j) => (j > NV ? [0, o.h - (o.pointe > 0.3 ? o.pointe * 0.5 : 0), 0] : relief(i / NA * TOUR, j / NV)), tri = (...l) => l.forEach((q) => pos.push(...q));
    for (let j = 0; j <= NV; j++) for (let i = 0; i < NA; i++) { const a = coin(i, j), b = coin(i + 1, j), c = coin(i, j + 1), e = coin(i + 1, j + 1); tri(a, c, b); if (j < NV) tri(b, c, e); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals();
    P.habiller(g, 1, o.graine || 1, (k) => { const y = pos[k * 3 + 1] / o.h, l = Math.hypot(pos[k * 3], pos[k * 3 + 2]); return Math.min(1, 0.5 + y * 1.4 + (l > o.r * 0.7 ? 0.1 : 0)); }); return g;
  }
  /** Une montagne, son milieu en (0, 0, 0). o : versant, plus rampe : les tons de sa pierre, et neige : les tons de sa coiffe, qui descend plus bas quand `enneige` monte (0 a 1). */
  function mont(o) {
    const coiffe = o.neige ? { genre: 'neige', rampe: o.neige, seuil: 0.86 - (o.enneige === undefined ? 0.5 : o.enneige) * 0.7, montee: 0.42 / o.h } : null;
    return poserLa(new T.Mesh(K.geo(['mont', o.r, o.h, o.graine, o.pointe, o.rude, o.creuse].join('_'), () => batirMont(o)), P.matiere(o.rampe, coiffe)), 0, 0, 0);
  }

  // --- lave ----------------------------------------------------------------------------------------------------------
  const LAVES = ['#3a1014', '#7c1e14', '#d8431a', '#ff7c24', '#ffb84a', '#ffe894'], COULE = 0.09; // COULE : images par seconde
  const calme = () => typeof document !== 'undefined' && document.documentElement.dataset.animations === 'calmes';
  /** De la lave qui descend : la croute sur les bords, le feu au milieu. nappe : une flaque, sans bords. */
  const lave = (nappe) => K.materiau('lave' + nappe, () => {
    const map = X.texture('lave' + nappe, () => X.sprite(24, 64, (c) => { const gros = X.bruit(17, 4), fin = X.bruit(23, 9); for (let y = 0; y < 64; y++) for (let x = 0; x < 24; x++) { const u = Math.abs((x + 0.5) / 12 - 1), v = gros(x / 24, y / 64) * 0.75 + fin(x / 24, y / 64) * 0.45 + (nappe ? 0.12 : 0.5 - u * u * 0.85); c.fillStyle = LAVES[Math.max(0, Math.min(5, Math.floor(v * 5.4 + X.BAYER[(y & 3) * 4 + (x & 3)] * 0.5)))]; c.fillRect(x, y, 1, 1); } }));
    const m = new T.MeshBasicMaterial({ map, color: new T.Color('#ffffff').multiplyScalar(1.35) }); m.onBeforeRender = () => { map.offset.y = calme() ? 0 : Math.floor((performance.now() / 1000 * COULE % 1) * 64) / 64; }; return m;
  });
  /** Une coulee qui suit le relief d'une montagne, du sommet au pied. a : son angle en haut ; large : sa largeur en bas ; bas : la hauteur ou elle s'arrete, de 0 a 1. */
  function coulee(o, a, large, bas = 0, graine = 1) {
    return poserLa(new T.Mesh(K.geo(['coulee', o.r, o.h, o.graine, a, large, bas, graine].join('_'), () => {
      const relief = versant(o), d = X.des(graine * 19 + 3), f = [d() * TOUR, d() * TOUR], N = Math.max(10, Math.round(o.h * 5)), pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const v = 0.985 - (0.985 - bas) * i / N, milieu = a + Math.sin(v * 7 + f[0]) * 0.1 + Math.sin(v * 15 + f[1]) * 0.05, l = large * (0.42 + 0.58 * (1 - v)) * (i === N ? 0.7 : 1), loin = Math.hypot(...[0, 2].map((k) => relief(milieu, v)[k])); for (let j = -2; j <= 2; j++) { const q = relief(milieu + j / 4 * l / Math.max(0.12, loin), v), c = Math.hypot(q[0], q[2]) || 1, sort = 0.035 + (2 - Math.abs(j)) * 0.028; pos.push(q[0] * (1 + sort / c), q[1] + sort * 0.6, q[2] * (1 + sort / c)); uv.push((j + 2) / 4, -i / N * o.h * 0.5); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const p = i * 5 + j; idx.push(p, p + 1, p + 5, p + 1, p + 6, p + 5); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }), Object.assign(lave(false), { side: T.DoubleSide })), 0, 0, 0);
  }
  /** Une mare de lave dans sa croute. axes : [rx, rz]. */
  function mare([rx, rz], graine = 3) {
    const feu = new T.Mesh(K.geo(`mare${rx}_${rz}_${graine}`, () => { const g = galbe([rx, 0.03, rz], graine), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 1.333, p.getZ(i) * 0.5); return g; }), lave(true)), croute = P.bloc(['#1c1216', '#33222a', '#4c343a', '#6c4a4c'], graine, [rx * 2.5, 0.16, rz * 2.5]);
    feu.position.y = 0.075; feu.castShadow = false; croute.position.y = 0.01; return K.groupe(croute, feu);
  }

  return { BLANCS, nuage, vapeur, touffu, haie, tas, tailler, mont, coulee, mare, fondre };
})(THREE, TEXTURES, KIT, VEGETAL3D, PIERRES3D, TERRAINS);
