// Les flammes du jeu : un dessin en pixels, anime en huit images. Toutes les flammes d'une taille partagent la meme matiere, donc elles ne coutent rien de plus.
var FEUX3D = (function (T, X, K) {
  'use strict';
  const IMAGES = 8, RYTHME = 9, ECLAT = 1.55; // images, images par seconde, force de la lumiere
  const TONS = { feu: ['#b8321e', '#ec5a28', '#ff8c34', '#ffbe48', '#ffe88c', '#fffbe2'], ombre: ['#1c0c2c', '#3c1868', '#6c30b4', '#a45cf0', '#d09cff', '#f8ecff'], glace: ['#1c4c84', '#2c7cc0', '#4cb0e8', '#8cd8fc', '#c8f0ff', '#ffffff'] }, SEUILS = [0.1, 0.24, 0.44, 0.64, 0.86, 1.08]; // du bord au coeur
  /** Deux tailles, en pixels : le foyer d'un brasero, et le grand feu ou l'on danse autour. `maille` : la grosseur des langues. */
  const TAILLES = { foyer: { l: 26, h: 34, maille: 8, tour: 32, etincelles: 3 }, bucher: { l: 76, h: 84, maille: 16, tour: 64, etincelles: 9 } };

  /** Un bruit doux qui se repete en hauteur : la derniere image rejoint la premiere. */
  function bruit(graine, maille, rangs) {
    const d = X.des(graine), CASES = 16, g = Array.from({ length: CASES * rangs }, d), lisse = (t) => t * t * (3 - 2 * t), lire = (x, y) => g[((x % CASES) + CASES) % CASES + CASES * (((y % rangs) + rangs) % rangs)];
    return (px, py) => { const x = px / maille * 1.6, y = py / maille, x0 = Math.floor(x), y0 = Math.floor(y), a = lisse(x - x0), b = lisse(y - y0); return (lire(x0, y0) * (1 - a) + lire(x0 + 1, y0) * a) * (1 - b) + (lire(x0, y0 + 1) * (1 - a) + lire(x0 + 1, y0 + 1) * a) * b; };
  }
  /** Les huit images cote a cote. */
  const planche = ({ l, h, maille, tour, etincelles }, tons) => X.sprite(l * IMAGES, h, (c) => {
    const gros = bruit(3, maille, tour / maille), fin = bruit(8, maille / 2, tour / maille * 2), d = X.des(21), brins = Array.from({ length: etincelles }, () => ({ x: 0.2 + d() * 0.6, y: d(), p: d() * 6.28 }));
    for (let n = 0; n < IMAGES; n++) {
      const monte = n * tour / IMAGES, phase = n / IMAGES * Math.PI * 2;
      for (let y = 0; y < h - 1; y++) for (let x = 0; x < l; x++) {
        const v = (y + 0.5) / h, u = (x + 0.5) / l * 2 - 1 - Math.sin(phase + v * 5) * 0.12 * v, large = 0.84 * (1 - v) ** 0.6 * Math.min(1, 0.7 + v * 2.4);
        const force = (1 - Math.abs(u) / Math.max(0.03, large)) * 1.2 + (gros(x, y - monte) - 0.5) * (0.5 + v * 1.5) + (fin(x, y - monte) - 0.5) * 0.4 - v * 0.34, ton = tons[SEUILS.filter((s) => force >= s).length - 1];
        if (ton) { c.fillStyle = ton; c.fillRect(n * l + x, h - 1 - y, 1, 1); }
      }
      brins.forEach((b, i) => { const v = (b.y + n / IMAGES) % 1, x = Math.round((b.x + Math.sin(phase + b.p) * 0.08) * l), y = Math.round((0.35 + v * 0.62) * h), t = v > 0.7 || i % 3 ? 1 : 2; c.fillStyle = tons[v > 0.6 ? 2 : 4]; c.fillRect(n * l + Math.max(0, Math.min(l - t, x)), h - y - t, t, t); });
    }
  });
  const calme = () => typeof document !== 'undefined' && document.documentElement.dataset.animations === 'calmes';
  const matiere = (taille, ton) => K.materiau('feu' + taille + ton, () => {
    const map = X.texture('feu' + taille + ton, () => planche(TAILLES[taille], TONS[ton])), m = new T.MeshBasicMaterial({ map, alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(ECLAT), side: T.DoubleSide });
    map.generateMipmaps = false; map.minFilter = T.NearestFilter; map.wrapT = T.ClampToEdgeWrapping; m.onBeforeRender = () => { map.offset.x = calme() ? 0 : Math.floor(performance.now() / 1000 * RYTHME) % IMAGES / IMAGES; }; return m;
  });
  /** Un panneau de flammes, pied en (0, 0, 0). depart : l'image par laquelle il commence, pour que deux voisines ne dansent pas ensemble ; ton : 'feu', 'ombre' ou 'glace'. */
  function flamme(k = 1, depart = 0, taille = 'foyer', ton = 'feu') {
    const { l, h } = TAILLES[taille], n = depart % IMAGES, g = K.geo(`feu${taille}${n}`, () => { const q = new T.PlaneGeometry(l / K.DENSITE, h / K.DENSITE), uv = q.attributes.uv; q.translate(0, h / K.DENSITE / 2, 0); for (let i = 0; i < uv.count; i++) uv.setX(i, (n + 0.002 + uv.getX(i) * 0.996) / IMAGES); return q; });
    const f = new T.Mesh(g, matiere(taille, ton)); f.scale.setScalar(k); f.castShadow = false; return f;
  }
  /** Le grand feu : trois rideaux de flammes l'un derriere l'autre, a la taille de pixel des personnages. */
  function bucher(k = 1) {
    const g = K.groupe(...[[-0.36, 0, 0.8, 2], [0.38, 0.08, 0.74, 5], [0, 0.24, 1, 0]].map(([x, z, t, n]) => { const f = flamme(k * t, n, 'bucher'); f.position.set(x * k, 0, z * k); return f; })); return g;
  }
  return { flamme, bucher, IMAGES };
})(THREE, TEXTURES, KIT);
