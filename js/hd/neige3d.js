// La neige des toits : un manteau epais et arrondi, au bord ronge, des glacons, et un chapeau sur la cheminee. Globale NEIGE3D.
var NEIGE3D = (function (T, X, K, TERRAINS) {
  'use strict';

  const TONS = ['#8fa9c4', '#b4cade', '#d3e2ee', '#ecf4fa', '#ffffff'], EPAIS = 0.2, BORD = 0.17, PAS = 0.15, ARETE = 0.24, DEBORD = 0.05, IMAGE = 8; // EPAIS : en cases ; BORD : largeur de l'arrondi ; ARETE : de chaque cote du faite, la neige passe d'un pan a l'autre ; IMAGE : cases couvertes par l'image
  const COUPES = [0, 0.06, 0.14, 0.26, 0.42, 0.58, 0.72, 0.84, 0.92, 0.97, 1];
  const matiere = () => K.matiere('manteau', () => TERRAINS.toile('neige', TONS)), rond = (d) => Math.sqrt(1 - (1 - Math.min(1, Math.max(0, d))) ** 2);

  /** Le manteau d'un toit a deux pans. long : du faite ; demi : du faite au bord, a plat ; haut : du bord au faite ; bas : hauteur du bord. */
  function draper(long, demi, haut, bas, graine) {
    const d = X.des(graine * 53 + 7), phases = Array.from({ length: 6 }, () => d() * 6.28), pan = Math.hypot(demi, haut), nx = Math.ceil(long / PAS), cs = [...COUPES.slice(1).reverse().map((v) => -v), ...COUPES], pos = [], uv = [], idx = [];
    const vague = (x, k) => 0.5 + 0.3 * Math.sin(x * 3.1 + phases[k]) + 0.2 * Math.sin(x * 7.3 + phases[k + 1]), bosse = (x, w) => 0.86 + 0.16 * Math.sin(x * 2.3 + w * 1.7 + phases[4]) + 0.1 * Math.sin(x * 5.1 - w * 3.3 + phases[5]);
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * long; cs.forEach((s) => {
        const face = s < 0 ? -1 : 1, large = pan + DEBORD - vague(x, s < 0 ? 0 : 2) * 0.2, w = Math.abs(s) * large, e = EPAIS * bosse(x, w * face) * rond((large - w) / BORD) * rond((long / 2 - Math.abs(x)) / BORD), t = Math.min(1, w / ARETE), n = new T.Vector3(0, 1, 0).lerp(new T.Vector3(0, demi / pan, face * haut / pan), t * t * (3 - 2 * t)).normalize();
        pos.push(x, bas + haut - w * haut / pan + n.y * e + 0.012, face * w * demi / pan + n.z * e); uv.push(x / IMAGE + graine * 0.29, face * w / IMAGE + graine * 0.17);
      });
    }
    const m = cs.length; for (let i = 0; i < nx; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const glace = () => K.materiau('glacon', () => new T.MeshLambertMaterial({ color: '#d4e8f6', emissive: '#5a88b0', emissiveIntensity: 0.25, flatShading: true }));
  /** Des glacons le long du bord, de longueurs inegales. */
  function pendre(long, y, z, graine) {
    const d = X.des(graine * 71 + 5), l = []; for (let x = -long / 2 + 0.2 + d() * 0.3; x < long / 2 - 0.12; x += 0.13 + d() * d() * 0.9) { const m = new T.Mesh(K.geo('glacon', () => { const c = new T.ConeGeometry(0.034, 1, 5); c.rotateX(Math.PI); c.translate(0, -0.5, 0); return c; }), glace()), h = 0.09 + d() * d() * 0.34; m.scale.set(0.7 + h * 1.6, h, 0.7 + h * 1.6); m.position.set(x, y, z); m.castShadow = true; l.push(m); } return l;
  }

  /** Tout ce que l'hiver pose sur un toit a deux pans. o : { long, demi, haut, bas, graine }. */
  function manteau({ long, demi, haut, bas, graine }) {
    const m = new T.Mesh(K.geo(['manteau', long, demi, haut, bas, graine].join('_'), () => draper(long, demi, haut, bas, graine)), matiere()); m.castShadow = m.receiveShadow = true; return K.groupe(m, ...pendre(long, bas - 0.02, demi - 0.03, graine));
  }
  /** Un chapeau de neige, sur une cheminee ou un poteau. l : son cote. */
  function chapeau(l, x, y, z) { const m = new T.Mesh(K.geo('chapeau' + l, () => { const g = new T.SphereGeometry(l * 0.62, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.42, 1); return g; }), matiere()); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }

  return { manteau, chapeau };
})(THREE, TEXTURES, KIT, TERRAINS);
