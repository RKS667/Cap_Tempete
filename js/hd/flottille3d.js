// Les navires de la carte : ceux de la flotte en miniature, avec leur collier d'ecume. Leurs formes : flotte3d.js et flotte_recettes.js.
var FLOTTILLE3D = (function (T, X, K, FLOTTE3D) {
  'use strict';

  const PETIT = 1.08, GRAND = 0.13, DRESSE = 1.5; // longueur du plus petit navire sur la carte, ce qu'y ajoute chaque case de plus, et de combien on le dresse : la carte se voit de haut, qui ecrase les voiles
  /** Un navire de la flotte en miniature (flotte3d.js). Renvoie un groupe ; `orienter` le tourne, `tanguer` le fait vivre. */
  function maquette(cle, livree) {
    const { corps, vergues, flamme, l } = FLOTTE3D.miniature(cle, livree), g = new T.Group(), pose = new T.Group(), k = (PETIT + (l - 4.6) * GRAND) / l, sillage = ecume(l * k); corps.scale.set(k, k * DRESSE, k); corps.position.multiplyScalar(k * DRESSE); pose.add(corps);
    g.add(sillage, pose); g.userData = { corps: pose, vergues, flamme, sillage, angle: 0 }; return g;
  }
  /** Collier d'ecume autour de la coque, a plat sur l'eau. */
  function ecume(l) {
    const q = new T.Mesh(K.geo('ecume-navire', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; }), K.materiau('ecume-navire', () => new T.MeshBasicMaterial({ map: X.texture('ecume-navire', () => X.sprite(48, 26, (c) => { const d = X.des(5); for (let i = 0; i < 150; i++) { const a = d() * 6.283, e = 0.8 + d() * 0.2; c.fillStyle = d() < 0.6 ? '#f4fff8' : '#a9e4de'; c.fillRect(Math.round(24 + Math.cos(a) * 22 * e), Math.round(13 + Math.sin(a) * 11 * e), 2 + Math.floor(d() * 3), 1); } }), { repete: false }), alphaTest: 0.5 }))); q.scale.set(l * 1.34, 1, l * 0.72); q.position.y = 0.035; return q;
  }

  /** Tourne le navire vers (dx, dz), d'un coup ou peu a peu (part de 0 a 1). Les voiles restent bien visibles de face. */
  function orienter(g, dx, dz, part = 1) {
    const u = g.userData, vise = Math.atan2(-dz, dx), ecart = Math.atan2(Math.sin(vise - u.angle), Math.cos(vise - u.angle)); u.angle += ecart * part; g.rotation.y = u.angle;
    const cx = Math.cos(u.angle), cz = -Math.sin(u.angle), face = Math.atan2(cx * 0.4, 0.85 + 0.3 * cz) - u.angle; u.vergues.forEach((v) => { v.rotation.y = face; });
  }
  /** Roulis, tangage et flamme au vent. */
  function tanguer(g, t, phase) { const u = g.userData; u.corps.position.y = Math.sin(t * 1.5 + phase) * 0.025; u.corps.rotation.set(Math.sin(t * 1.2 + phase) * 0.05, 0, Math.sin(t * 1.7 + phase * 2) * 0.035); u.flamme.rotation.y = Math.sin(t * 3.1 + phase) * 0.35; u.sillage.rotation.y = 0; }

  return { maquette, orienter, tanguer, ecume };
})(THREE, TEXTURES, KIT, FLOTTE3D);
