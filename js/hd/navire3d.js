// Le greement des abordages : deux ponts cote a cote, leurs mats, leurs voiles. Les navires de la carte : flottille3d.js.
var NAVIRE3D = (function (T, X, K, N) {
  'use strict';

  const TOILE = ['#c3b186', '#ddcda6', '#efe4c6', '#fbf5e0'], NEUTRE = { teinte: '#8b6a45', embleme: 'aucun' };

  // --- voiles -------------------------------------------------------------------
  /** Embleme peint au centre d'une voile, `pas` pixels par case. */
  function signer(c, cle, x, y, pas, teinte) {
    const grille = N.EMBLEMES[cle]; if (!grille) return; c.fillStyle = teinte;
    grille.split(' ').forEach((ligne, j) => [...ligne].forEach((v, i) => { if (v === '1') c.fillRect(Math.round(x + (i - 4.5) * pas), Math.round(y + (j - 4.5) * pas), pas, pas); }));
  }
  /** Voile carree gonflee par le vent : coutures, ourlet a la couleur du navire, embleme. */
  function voile(l, h, { teinte, embleme, toile = TOILE } = NEUTRE, echelle = 1) {
    return K.panneau(`voilure${l},${h}${teinte}${embleme}${toile[2]}`, l, h, (c) => {
      for (let x = 1; x < l - 1; x++) {
        const u = x / l, creux = Math.sin(u * 3.14), bas = h - 3 - Math.round((1 - creux) * h * 0.08), haut = 1 + Math.round(creux * h * 0.03), k = u < 0.12 ? 1 : u < 0.55 ? 3 : u < 0.82 ? 2 : 1;
        for (let y = haut; y < bas; y++) { const v = (y - haut) / (bas - haut); c.fillStyle = v > 0.9 ? teinte : v > 0.86 || x % 16 === 0 ? toile[Math.max(0, k - 1)] : v < 0.07 ? toile[0] : toile[k]; c.fillRect(x, y, 1, 1); }
      }
      signer(c, embleme, l / 2, h * 0.48, Math.max(2, Math.floor(h / 16)), teinte);
    }, echelle);
  }
  /** Foc : un triangle de toile, du haut du mat vers la proue. sens : 1 vers la droite. */
  function foc(l, h, teinte, sens, toile = TOILE) {
    return K.panneau(`foc${l},${h}${teinte}${sens}${toile[2]}`, l, h, (c) => {
      for (let y = 2; y < h - 1; y++) { const t = y / h, w = t * t * 0.25 * l + t * 0.72 * l; for (let x = 0; x < w; x++) { c.fillStyle = y > h - 8 ? teinte : x > w - 2 ? toile[0] : x % 14 === 0 ? toile[1] : t < 0.4 ? toile[2] : toile[3]; c.fillRect(sens > 0 ? x : l - 1 - x, y, 1, 1); } }
    });
  }

  /** Cordage tendu entre deux points. */
  function cordage([x1, y1, z1], [x2, y2, z2], e = 0.025) {
    const a = new T.Vector3(x1, y1, z1), b = new T.Vector3(x2, y2, z2), m = new T.Mesh(K.geo('cube', () => new T.BoxGeometry(1, 1, 1)), K.couleur('#3a2c22')); m.scale.set(e, a.distanceTo(b), e); m.position.lerpVectors(a, b, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); return m;
  }

  // --- pont d'un abordage ---------------------------------------------------------
  const MAT = 5.35, BOUT = 1, FLANC = 2, SABORDS = [1.7, 2.9, 4.1, 5.3];
  /** Tout ce qui fait d'une coque un navire : lisses, sabords, mat, voiles, charge. cote : -1 le tien, a gauche ; 1 celui d'en face. */
  function bord(cote, livree) {
    const g = new T.Group(), b = K.bois(), fonce = livree.mat ? K.couleur(livree.mat) : K.boisSombre(), liston = K.couleur(livree.teinte), poser = (...o) => g.add(...o), x = (v) => cote * v, milieu = x(BOUT + 6);
    poser(K.bloc(12, 0.13, 0.07, liston, milieu, -0.34, FLANC + 0.03), K.bloc(12, 0.06, 0.09, b, milieu, -0.13, FLANC + 0.03), K.bloc(12, 0.09, 0.08, b, milieu, 0, FLANC - 0.02), K.bloc(12, 0.09, 0.08, b, milieu, 0.36, -FLANC + 0.02));
    for (let i = 0; i < 6; i++) poser(K.bloc(0.09, 0.4, 0.09, fonce, x(BOUT + 0.12 + i), 0, -FLANC + 0.02));
    [-FLANC + 0.08, FLANC - 0.08].forEach((z) => poser(K.bloc(0.17, 0.46, 0.17, fonce, x(BOUT + 0.05), 0, z), K.bloc(0.22, 0.06, 0.22, liston, x(BOUT + 0.05), 0.46, z)));
    SABORDS.forEach((v) => poser(K.bloc(0.36, 0.3, 0.04, K.couleur('#1b1210'), x(v), -0.86, FLANC + 0.01), K.bloc(0.4, 0.05, 0.2, liston, x(v), -0.54, FLANC + 0.1), K.bloc(0.13, 0.13, 0.26, K.couleur('#343a42'), x(v), -0.79, FLANC + 0.08)));
    const mat = K.bloc(0.24, 7, 0.24, fonce, x(MAT), 0, -1.2), toile = voile(150, 96, livree), pointe = foc(108, 116, livree.teinte, -cote, livree.toile); toile.position.set(x(MAT + 0.35), 1.95, -1.02); pointe.position.set(x(MAT - 1.62), 1.5, -1.62);
    poser(mat, K.bloc(4.1, 0.12, 0.12, fonce, x(MAT + 0.35), 4.32, -1.08), K.bloc(3.4, 0.1, 0.1, fonce, x(MAT + 0.35), 1.92, -1.1), toile, pointe, cordage([x(MAT), 4.6, -1.3], [x(BOUT + 0.1), 0.5, -FLANC + 0.1]), cordage([x(MAT), 4.4, -1.2], [x(MAT - 1.1), 0.38, -FLANC + 0.02]), cordage([x(MAT), 4.4, -1.2], [x(MAT + 0.9), 0.38, -FLANC + 0.02]));
    const caisses = K.pileCaisses(1), tonneau = K.tonneau(), boulets = K.groupe(...[[-0.13, 0.11, 0.08], [0.13, 0.11, 0.08], [0, 0.11, -0.14], [0, 0.31, 0]].map(([bx, by, bz]) => { const q = new T.Mesh(K.geo('boulet', () => new T.IcosahedronGeometry(0.13, 1)), K.couleur('#3a4048')); q.position.set(bx, by, bz); q.castShadow = q.receiveShadow = true; return q; })); caisses.position.set(x(5.1), 0, 0.2); tonneau.position.set(x(5.5), 0, 1.15); boulets.position.set(x(4.75), 0, 1.6); poser(caisses, tonneau, boulets); return g;
  }
  const greer = (livrees) => { const g = new T.Group(); [-1, 1].forEach((cote, i) => g.add(bord(cote, (livrees && livrees[i]) || NEUTRE))); return g; };

  return { voile, foc, cordage, greer, signer, NEUTRE };
})(THREE, TEXTURES, KIT, NAVIRE);
