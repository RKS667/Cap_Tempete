// Les fenetres des grands batiments : un cadre taille, des carreaux qui prennent le ciel le jour et la lumiere des lampes la nuit, un appui en relief. Globale CROISEES3D.
var CROISEES3D = (function (T, X, K, B) {
  'use strict';

  const { bloc, groupe, couleur } = K, PX = 32, PETITE = 0.24; // PETITE : en dessous, une fenetre n'a ni rideau ni linteau
  const CADRES = { pierre: ['#4a453f', '#7d7468', '#b0a592'], gres: ['#7c5a38', '#b88c5c', '#ecd0a0'], marbre: ['#6c7080', '#a8aeb8', '#f0f2ee'], bois: ['#3a2620', '#6b4630', '#a4744c'], sombre: ['#14121a', '#2a2632', '#4c4656'], laque: ['#5c1c1c', '#9c342c', '#d8644c'], or: ['#7a5420', '#c08c34', '#f4d47c'], fer: ['#22262e', '#48505c', '#8a949e'], cire: ['#7c6c98', '#b0a4c8', '#ece6f6'], creme: ['#c08c98', '#f0ccd0', '#fff6f0'], nuit: ['#1c2438', '#3a4a64', '#74889c'] };
  const JOUR = ['#1f3444', '#35566a', '#5b8799', '#93bdc8', '#dff2f2'], PAPIER = ['#b89c70', '#dcc498', '#f2e2ba', '#fbf4dc'], TROU = ['#0b0a10', '#15131c', '#221f2b', '#35303c'];
  const LUEURS = { chaude: ['#6e3a18', '#b86c26', '#eda545', '#ffd484', '#fff3c8'], violette: ['#3c2458', '#6c4894', '#a884cc', '#d8bcf0', '#fbf0ff'], braise: ['#5c180c', '#a83814', '#ee7426', '#ffb458', '#ffe9ac'], mer: ['#184458', '#2c7890', '#58b4c4', '#a8e4e4', '#f0fffa'], froide: ['#283c60', '#4c6c98', '#88acd0', '#c4e0f4', '#ffffff'] };

  /** Chaque forme dit si un pixel est dans l'ouverture ; m : l'epaisseur de cadre a retirer. */
  const FORMES = {
    droite: (x, y, L, H, m) => x >= m && x <= L - m && y >= m && y <= H - m,
    arche: (x, y, L, H, m) => (y < L / 2 ? Math.hypot(x - L / 2, y - L / 2) <= L / 2 - m : x >= m && x <= L - m && y <= H - m),
    ogive: (x, y, L, H, m) => { const h = L * 0.866; return y < h ? Math.hypot(x, y - h) <= L - m && Math.hypot(x - L, y - h) <= L - m : x >= m && x <= L - m && y <= H - m; },
    ronde: (x, y, L, H, m) => Math.hypot((x - L / 2) / (L / 2 - m), (y - H / 2) / (H / 2 - m)) <= 1,
  };
  const trame = (r, v, x, y) => r[Math.max(0, Math.min(r.length - 1, Math.round(v * (r.length - 1) + X.BAYER[(y & 3) * 4 + (x & 3)] * 0.6)))];

  /** Ce qu'on voit dans le cadre. (x, y) : le pixel, l et h : la taille de la vitre. Renvoie [teinte, brille]. */
  const DEDANS = {
    vitre({ l, h, allumee, lueur, tons, graine, rideau }) {
      const nx = Math.max(1, Math.round(l / 8)), ny = Math.max(1, Math.round(h / 10)), coupe = (v, n, t) => n > 1 && Array.from({ length: n - 1 }, (_, i) => Math.round((i + 1) * t / n) - 1).includes(v), d = X.des(graine + 7), par = Array.from({ length: nx * ny }, () => d());
      return (x, y) => {
        if (coupe(x, nx, l) || coupe(y, ny, h)) return [tons[0], false]; const u = (x + 0.5) / l, v = (y + 0.5) / h, k = par[Math.min(ny - 1, Math.floor(v * ny)) * nx + Math.min(nx - 1, Math.floor(u * nx))];
        if (allumee) { const bord = Math.min(u, 1 - u), tissu = rideau && bord < 0.24 - v * 0.05; return [trame(lueur, tissu ? 0.24 + (x % 3 === 0 ? 0.14 : 0) : 0.94 - Math.hypot((u - 0.5) * 0.9, v - 0.6) * 0.62 + (k - 0.5) * 0.12, x, y), true]; }
        const q = ((x + y * 0.8 + k * 9) % 13) / 13, reflet = q < 0.2 ? 0.34 : q > 0.32 && q < 0.4 ? 0.22 : 0; return [trame(JOUR, 0.5 - v * 0.4 + (k - 0.5) * 0.16 + reflet * (1 - v * 0.55), x, y), false];
      };
    },
    /** Des losanges de verre bleu, sertis de plomb. */
    losanges: ({ l, h, allumee, lueur, tons }) => (x, y) => ((x + y) % 5 === 0 || (x - y + 500) % 5 === 0 ? [allumee ? tons[0] : '#25405e', false] : allumee ? [trame(lueur, 0.9 - Math.hypot((x + 0.5) / l - 0.5, (y + 0.5) / h - 0.55) * 0.7, x, y), true] : [trame(['#2f5c92', '#4a86c0', '#78b4e0', '#b4dcf4'], 0.86 - (y / h) * 0.6, x, y), false]),
    papier: ({ l, h, allumee, lueur, tons }) => (x, y) => (x % 6 === 5 || y % 7 === 6 ? [tons[0], false] : allumee ? [trame(lueur, 0.8 - Math.abs((y + 0.5) / h - 0.55) * 0.4, x, y), true] : [trame(PAPIER, 0.86 - (y / h) * 0.4, x, y), false]),
    /** Une verriere d'atelier : de petits carreaux, dont quelques-uns sont casses. */
    atelier({ l, allumee, lueur, tons, graine }) { const d = X.des(graine + 23), n = Math.ceil(l / 6), par = Array.from({ length: n * 24 }, () => d()); return (x, y) => { if (x % 6 === 5 || y % 6 === 5) return [tons[0], false]; const k = par[(Math.floor(y / 6) % 24) * n + Math.floor(x / 6)], casse = k < 0.12 && (x % 6) + (y % 6) > 3; if (casse) return [TROU[0], false]; return allumee ? [trame(lueur, 0.5 + (k - 0.4) * 0.5 + (y % 6 < 2 ? 0.14 : 0), x, y), true] : [trame(JOUR, 0.24 + k * 0.4 + ((x + y) % 6 < 2 ? 0.2 : 0), x, y), false]; }; },
    /** Une ouverture sans vitre : le noir de la piece, et l'epaisseur du mur a gauche et en bas. */
    vide: ({ l, h, tons }) => (x, y) => (x < Math.max(1, l * 0.12) ? [tons[0], false] : y > h - 2 ? [tons[1], false] : [trame(TROU, 0.1 + (y / h) * 0.6, x, y), false]),
  };
  function peindre(L, H, bord, o, seulLueur) {
    const t = X.creerToile(L, H), c = t.getContext('2d'), forme = FORMES[o.forme], tons = CADRES[o.cadre], voir = DEDANS[o.sorte]({ ...o, l: L - bord * 2, h: H - bord * 2, lueur: LUEURS[o.lueur], tons }); if (seulLueur) { c.fillStyle = '#000'; c.fillRect(0, 0, L, H); }
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
      const [a, b] = [x + 0.5, y + 0.5]; if (!forme(a, b, L, H, 0)) continue; let ton, brille = false;
      if (!forme(a, b, L, H, bord)) ton = !forme(a - 1, b, L, H, 0) || !forme(a, b - 1, L, H, 0) ? tons[2] : !forme(a + 1, b, L, H, 0) || !forme(a, b + 1, L, H, 0) || forme(a, b + 1, L, H, bord) ? tons[0] : tons[1]; else [ton, brille] = voir(x - bord, y - bord);
      if (seulLueur && !brille) continue; c.fillStyle = ton; c.fillRect(x, y, 1, 1);
    } return t;
  }
  /**
   * Une fenetre de l cases sur h, posee sur un mur : (x, y) est le milieu de son bas, z la face du mur.
   * forme : droite, arche, ogive ou ronde ; cadre : voir CADRES ; sorte : vitre, losanges, papier, atelier ou vide ; allumee : sans rien dire, elle suit l'heure du lieu ; lueur : voir LUEURS ; appui : false pour ne pas avoir de relief.
   */
  function croisee(l, h, x, y, z, { forme = 'droite', cadre = 'pierre', sorte = 'vitre', allumee = B.allumees(), lueur = 'chaude', graine = 0, appui = true, rideau = l >= PETITE * 1.4 } = {}) {
    const petite = l < PETITE, bord = petite ? 1 : 2, L = Math.round(l * PX) + bord * 2, H = Math.round(h * PX) + bord * 2, o = { forme, cadre, sorte, allumee: allumee && sorte !== 'vide', lueur, graine: graine % 3, rideau }, nom = ['croisee', L, H, ...Object.values(o)].join('_');
    const m = K.materiau(nom + (B.allumees() ? 'n' : ''), () => new T.MeshLambertMaterial({ map: X.texture(nom, () => peindre(L, H, bord, o, false), { repete: false }), alphaTest: 0.5, ...(o.allumee ? { emissiveMap: X.texture(nom + 'L', () => peindre(L, H, bord, o, true), { repete: false }), emissive: '#ffffff', emissiveIntensity: B.allumees() ? 0.8 : 0.34 } : {}) }));
    const q = new T.Mesh(K.geo(`croisee${L},${H}`, () => { const g = new T.PlaneGeometry(L / PX, H / PX); g.translate(0, (H / 2 - bord) / PX, 0); return g; }), m), tons = CADRES[cadre], e = petite ? 0.6 : 1; q.position.z = 0.03; q.receiveShadow = true;
    const relief = !appui || forme === 'ronde' ? [] : [bloc(l + 0.2 * e, 0.07 * e, 0.16 * e, couleur(tons[2]), 0, -0.11 * e, 0.06), ...(forme === 'droite' && !petite ? [bloc(l + 0.2, 0.07, 0.11, couleur(tons[1]), 0, h + 0.05, 0.05)] : [])], g = groupe(q, ...relief); g.position.set(x, y, z); return g;
  }
  return { croisee, CADRES, FORMES, LUEURS };
})(THREE, TEXTURES, KIT, BATI);
