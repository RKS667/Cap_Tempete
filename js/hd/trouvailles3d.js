// Les petites choses egarees dans les grandes villes (js/iles/virees.js) : croquis, flacon, bulle, soulier, eventail, tartelette, grue en papier, casque a cornes. Une lueur au sol aide a les voir. Globale TROUVAILLES3D.
var TROUVAILLES3D = (function (T, K, B, A, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, halo } = K, { rond, boule, poser } = B, { tube, tourner } = A, { oeuf } = DECOUPE3D;
  /** Pose la chose sur sa lueur ; bouger : son petit mouvement, s'il y en a un. */
  function montrer(chose, bouger = null) { const g = groupe(poser(halo(0.55, '#ffe2a0', 0.5, { couche: true }), 0, 0.03, 0), chose); if (bouger) g.userData.tourner = bouger; return g; }
  /** Une piece plate, taillee d'apres ses points [x, y]. */
  const plaque = (cle, points, epais, m) => DECOUPE3D.decoupe('trouv' + cle, points, epais, m);
  const flotter = (q, y, pas = 1) => (t) => { q.position.y = y + Math.sin(t * 1.7 * pas) * 0.04; };

  /** Une feuille cornee, avec un visage au fusain. */
  function croquis() {
    const f = groupe(bloc(0.46, 0.02, 0.58, couleur('#f6ecd4')), rond(0.13, 0.13, 0.012, couleur('#d8c4a4'), 0, 0.02, -0.05, 16), bloc(0.16, 0.014, 0.05, couleur('#4a3c38'), 0, 0.022, -0.17), ...[-1, 1].map((k) => bloc(0.03, 0.016, 0.03, couleur('#2c2428'), k * 0.05, 0.022, -0.06)), bloc(0.08, 0.016, 0.018, couleur('#2c2428'), 0, 0.022, 0.02), bloc(0.3, 0.012, 0.014, couleur('#8c7c6c'), 0, 0.02, 0.19), bloc(0.22, 0.012, 0.014, couleur('#8c7c6c'), -0.04, 0.02, 0.235));
    f.rotation.set(0.62, 0.3, 0); f.position.y = 0.2; return montrer(f, (t) => { f.rotation.z = Math.sin(t * 2.3) * 0.07; });
  }
  /** Un flacon de parfum, taille comme une pierre, avec son bouchon d'or. */
  function flacon() {
    const verre = couleur('#d67ab8'), or = couleur('#e8b84c');
    return montrer(groupe(rond(0.13, 0.2, 0.12, verre, 0, 0, 0, 8), rond(0.2, 0.13, 0.17, couleur('#f0a4d0'), 0, 0.12, 0, 8), rond(0.06, 0.06, 0.07, or, 0, 0.29, 0, 10), boule(0.075, or, 0, 0.42, 0), oeuf(0.035, couleur('#fff0f8'), [1, 1.8, 0.6], -0.09, 0.2, 0.15)));
  }
  const RUBANS = ['#e8554c', '#4c9ce0', '#f0b83c', '#8a5cc8', '#48b478'];
  /** Une bulle de savon qui porte un paquet. */
  function bulle_cadeau({ teinte = 0 }) {
    const peau = new T.Mesh(K.geo('bullecadeau', () => new T.SphereGeometry(0.34, 20, 14)), K.materiau('bullecadeau', () => new T.MeshLambertMaterial({ color: '#bfeaf4', emissive: '#7cc8dc', emissiveIntensity: 0.35, transparent: true, opacity: 0.3, depthWrite: false }))), ruban = couleur(RUBANS[teinte % 5]), papier = couleur('#fbf4e0');
    const b = groupe(peau, bloc(0.24, 0.2, 0.24, papier, 0, -0.12, 0), bloc(0.25, 0.205, 0.05, ruban, 0, -0.12, 0), bloc(0.05, 0.205, 0.25, ruban, 0, -0.12, 0), ...[-1, 1].map((k) => tourner(oeuf(0.055, ruban, [1.3, 0.8, 0.6], k * 0.06, 0.11, 0), 0, 0, k * 0.5)), oeuf(0.045, couleur('#ffffff'), [0.7, 1.3, 0.4], -0.17, 0.17, 0.2));
    b.position.y = 0.55; return montrer(b, flotter(b, 0.55));
  }
  const CUIRS = [['#7c4c30', '#4c2c20'], ['#d03c44', '#8c2030'], ['#d8b068', '#9c7438'], ['#6c5cb0', '#443880'], ['#4c90b8', '#2c5c80']];
  /** Un soulier seul, la pointe vers nous. */
  function soulier({ teinte = 0 }) {
    const [clair, fonce] = CUIRS[teinte % 5].map((c) => couleur(c)), haute = teinte === 0 ? 0.3 : 0.14;
    const s = groupe(bloc(0.19, 0.05, 0.46, fonce, 0, 0, 0.02), oeuf(0.12, clair, [0.84, 0.72, 1.35], 0, 0.1, 0.13), rond(0.095, 0.1, haute, clair, 0, 0.08, -0.1, 12), rond(0.108, 0.108, 0.045, fonce, 0, 0.06 + haute, -0.1, 12), bloc(0.13, 0.03, 0.03, couleur('#f4e4b0'), 0, 0.18, 0.07)); s.rotation.y = 0.7; s.scale.setScalar(1.2); return montrer(s);
  }
  const SOIES = [['#d8343c', '#ffd0a0'], ['#f0c038', '#fff0b8'], ['#3c78c8', '#c0e0fc'], ['#2c2830', '#d04858'], ['#f8f4ec', '#e8a8b4']];
  /** Un eventail ouvert, plante droit. */
  function eventail({ teinte = 0 }) {
    const [soie, bord] = SOIES[teinte % 5], n = 9, brins = Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * 2.3, lame = groupe(plaque(`soie${teinte}${i % 2}`, [[-0.02, 0], [0.02, 0], [0.085, 0.42], [-0.085, 0.42]], 0.02, couleur(soie)), plaque(`bord${teinte}`, [[-0.085, 0.42], [0.085, 0.42], [0.097, 0.49], [-0.097, 0.49]], 0.022, couleur(bord))); lame.rotation.z = -a; lame.position.z = (i % 2) * 0.012; return lame; });
    const e = groupe(...brins, boule(0.035, couleur('#e8b84c'), 0, 0.01, 0.03)); e.position.y = 0.06; e.rotation.x = -0.25; e.scale.setScalar(1.15); return montrer(e, (t) => { e.rotation.z = Math.sin(t * 1.4 + teinte) * 0.06; });
  }
  const CREMES = ['#f4a8bc', '#f8e08c', '#b8dca0', '#a47858', '#fcf4ec'];
  /** Une tartelette vivante : deux yeux, deux pieds, et une cerise. */
  function tartelette({ teinte = 0 }) {
    const pate = couleur('#d89c54'), creme = couleur(CREMES[teinte % 5]), noir = couleur('#2c1c1c'), t0 = groupe(rond(0.24, 0.17, 0.17, pate, 0, 0.06, 0, 12), ...Array.from({ length: 10 }, (_, i) => boule(0.045, couleur('#e8b46c'), Math.cos(i * 0.628) * 0.225, 0.22, Math.sin(i * 0.628) * 0.225)), oeuf(0.19, creme, [1, 0.62, 1], 0, 0.25, 0), oeuf(0.11, creme, [1, 0.7, 1], 0, 0.36, 0), boule(0.065, couleur('#d02c3c'), 0, 0.46, 0), ...[-1, 1].flatMap((k) => [oeuf(0.035, noir, [0.8, 1.3, 0.5], k * 0.075, 0.15, 0.2), oeuf(0.05, pate, [0.9, 0.6, 1.4], k * 0.09, 0.03, 0.06)]), bloc(0.05, 0.018, 0.02, noir, 0, 0.09, 0.2));
    return montrer(t0, (t) => { t0.position.y = Math.abs(Math.sin(t * 3.1 + teinte)) * 0.06; t0.rotation.y = Math.sin(t * 0.9 + teinte) * 0.35; });
  }
  const PAPIERS = ['#fbf6ea', '#f4b8c0', '#b8d4f0', '#f4dc98', '#d4c0ec'];
  /** Une grue pliee : le corps, deux ailes, le cou et la queue. */
  function grue_papier({ teinte = 0 }) {
    const clair = couleur(PAPIERS[teinte % 5]), ombre = couleur('#d8d0c4'), aile = (k) => { const a = plaque('aile', [[-0.12, 0], [0.12, 0], [0.02, 0.36]], 0.015, clair); a.rotation.set(0, Math.PI / 2, 0); const q = groupe(a); q.position.y = 0.16; q.rotation.z = -k * 0.95; return q; }, ailes = [-1, 1].map(aile);
    const g = groupe(plaque('corps', [[-0.13, 0.12], [0, 0], [0.13, 0.12], [0, 0.2]], 0.07, ombre), plaque('cou', [[0.07, 0.13], [0.12, 0.09], [0.29, 0.4], [0.38, 0.35], [0.27, 0.44]], 0.03, clair), plaque('queue', [[-0.07, 0.13], [-0.12, 0.09], [-0.36, 0.38]], 0.03, clair), ...ailes);
    g.scale.setScalar(1.2); g.rotation.y = 0.5; g.position.y = 0.02; return montrer(g, (t) => { ailes.forEach((q, i) => { q.rotation.z = (i ? -1 : 1) * (0.95 + Math.sin(t * 1.9 + teinte) * 0.09); }); });
  }
  const FERS = ['#8c949c', '#a87848', '#c8a04c', '#6c7c8c', '#b05c48'];
  /** Un casque de geant : on dirait une baignoire avec des cornes. */
  function casque_cornes({ teinte = 0 }) {
    const fer = couleur(FERS[teinte % 5]), os = couleur('#f4e8cc'), clou = couleur('#f0c858'), corne = (k) => tube(`corne${k}`, [[k * 0.3, 0.24, 0], [k * 0.46, 0.27, 0], [k * 0.57, 0.4, 0], [k * 0.58, 0.6, 0.02]], [0.09, 0.08, 0.055, 0.012], os, 8);
    return montrer(groupe(oeuf(0.34, fer, [1, 1.05, 1], 0, 0.14, 0), rond(0.36, 0.37, 0.1, couleur('#5c4430'), 0, 0.02, 0, 18), bloc(0.07, 0.3, 0.05, couleur('#5c4430'), 0, 0.16, 0.31), ...Array.from({ length: 8 }, (_, i) => boule(0.03, clou, Math.cos(i * 0.785 + 0.39) * 0.365, 0.075, Math.sin(i * 0.785 + 0.39) * 0.365)), corne(-1), corne(1)));
  }

  return { croquis, flacon, bulle_cadeau, soulier, eventail, tartelette, grue_papier, casque_cornes };
})(THREE, KIT, BATI, ATELIER3D, DECOUPE3D);
