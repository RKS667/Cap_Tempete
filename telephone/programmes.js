// Version telephone : les programmes de la carte graphique, fabriques d'avance et par petits pas. Globale PROGRAMMES.
// three.js fabrique un programme au moment ou il s'en sert, et l'image attend, figee : jusqu'a une demi-seconde au premier coup d'un combat. Ici, un decor prepare d'abord tout ce que sa premiere image demande, et un programme ne se fabrique qu'une fois par seance.
var PROGRAMMES = (function (T) {
  'use strict';

  const ENVERS = { [T.FrontSide]: T.BackSide, [T.BackSide]: T.FrontSide, [T.DoubleSide]: T.DoubleSide }, IMAGE = new T.Texture(), LOT = 6; // ENVERS : la face que three.js dessine pour l'ombre d'une matiere ; IMAGE : tient la place d'une vraie, dans une matiere qu'on ne dessine jamais ; LOT : combien d'objets on essaie d'un coup
  const ombres = new Map(), jumelles = new Map(), connus = new WeakSet(); // ombres, jumelles : des matieres jamais liberees, pour que three.js n'oublie pas leurs programmes ; connus : les programmes deja essayes

  /** La matiere d'ombre que three.js se fera pour m. */
  function ombreDe(m) {
    const side = m.shadowSide === null ? ENVERS[m.side] : m.shadowSide, troue = Boolean(m.alphaToCoverage) || m.alphaTest > 0, cle = [side, Boolean(m.map), Boolean(m.alphaMap), troue].join();
    if (!ombres.has(cle)) ombres.set(cle, new T.MeshDepthMaterial({ side, map: m.map ? IMAGE : null, alphaMap: m.alphaMap ? IMAGE : null, alphaTest: troue ? 0.5 : 0 })); return ombres.get(cle);
  }
  /** La jumelle d'une matiere faite main ; rien si elle existe deja. Sans elle, le texte du programme s'oublie avec la derniere matiere liberee, et tout se refait au decor suivant. */
  function jumelleDe(m) {
    const cle = [m.side, m.transparent, m.blending, m.vertexShader, m.fragmentShader].join('\n'); if (jumelles.has(cle)) return null;
    jumelles.set(cle, new T.ShaderMaterial({ side: m.side, transparent: m.transparent, blending: m.blending, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader })); return jumelles.get(cle);
  }
  /** De quoi tout essayer une seule fois : un objet par matiere et par sorte de forme, et un par sorte d'ombre. */
  function pieces(monde) {
    const vues = new Set(), l = [];
    const voir = (o, m, ombre) => { const a = o.geometry.attributes, cle = [m.uuid, o.isInstancedMesh, Boolean(o.instanceColor), Boolean(a.normal), a.color ? a.color.itemSize : 0].join(); if (!vues.has(cle)) { vues.add(cle); l.push({ o, m, ombre }); } };
    monde.traverse((o) => { if (o.material) [o.material].flat().forEach((m) => { voir(o, m, false); if (o.castShadow) voir(o, o.customDepthMaterial || ombreDe(m), true); }); }); return l;
  }
  const imagesDe = (m) => [m.map, m.emissiveMap, m.alphaMap, ...Object.values(m.uniforms || {}).map((u) => u.value)].filter((t) => t && t.isTexture && !t.isRenderTargetTexture && t.version > 0 && t.image && t.image.complete !== false);
  /** Les lampes allumees d'une scene, et ce qu'elles visent : un programme ne vaut que pour leur nombre. */
  function lampesDe(monde) { const l = []; monde.traverseVisible((o) => { if (o.isLight) l.push(o, ...(o.target && o.target.parent ? [o.target] : [])); }); return l; }

  /**
   * Prepare la premiere image d'une scene : ses programmes, ceux de ses ombres et des traitements, puis ses images si `images` ; enfin, chaque programme neuf sert une fois, hors de l'ecran, car la carte graphique garde un dernier travail pour ce moment-la.
   * Un generateur : chaque pas est court et rend la main ; il repond vrai quand il ne reste qu'a attendre la carte graphique. moteur : celui de js/hd/vuehd.js.
   */
  function* appreter({ gl, image }, monde, oeil, { images = true } = {}) {
    const l = pieces(monde), lampes = lampesDe(monde), neufs = new Map(), { cible, passes, traiter } = image.coulisses, vus = new Set(gl.info.programs); yield false;
    /** Le temps de `faire`, la scene n'a que ces enfants-la : three.js n'a pas a parcourir le reste. */
    const avec = (enfants, faire) => { const tous = monde.children; monde.children = enfants; try { faire(); } finally { monde.children = tous; } };
    const demander = (o, m, ou, scene, camera) => { gl.setRenderTarget(ou); gl.compile({ traverse: (f) => f(Object.create(o, { material: { value: m } })), traverseVisible() {} }, camera, scene); };
    /** Lance la fabrication de ce qu'il faut pour dessiner o avec m, sans l'attendre. essai : l'objet a dessiner ensuite. */
    function lancer(o, m, ou, scene, camera, essai) {
      demander(o, m, ou, scene, camera); const siens = [gl.properties.get(m).currentProgram, ...gl.info.programs.filter((p) => !vus.has(p))].filter((p) => p && !connus.has(p) && !neufs.has(p)); if (!siens.length) return;
      siens.forEach((p) => { vus.add(p); neufs.set(p, essai); p.isReady(); }); const jumelle = m.isShaderMaterial && jumelleDe(m); if (jumelle) demander(o, jumelle, ou, scene, camera);
    }
    for (const { o, m, ombre } of l) { const { fog } = monde; if (ombre) monde.fog = null; try { avec(lampes, () => lancer(o, m, cible, monde, oeil, o)); } finally { monde.fog = fog; } yield false; } // three.js dessine les ombres sans la brume
    for (const q of passes) { lancer(q.objet, q.objet.material, q.cible, q.scene, q.camera, null); yield false; }
    for (const p of neufs.keys()) { while (!p.isReady()) yield true; p.getUniforms(); p.getAttributes(); yield false; }
    if (images) for (const t of new Set(l.flatMap(({ m }) => imagesDe(m)))) if (gl.properties.get(t).__version !== t.version) { gl.initTexture(t); yield false; }
    const essais = [...new Set(neufs.values())].filter(Boolean); if (essais.length) monde.updateMatrixWorld(true);
    for (let i = 0; i < essais.length; i += LOT) {
      const lot = essais.slice(i, i + LOT), avant = lot.map((o) => [o.visible, o.frustumCulled]); lot.forEach((o) => { o.visible = true; o.frustumCulled = false; });
      try { avec([...lampes, ...lot], () => { gl.shadowMap.needsUpdate = true; gl.setRenderTarget(cible); gl.render(monde, oeil); }); } finally { lot.forEach((o, k) => { [o.visible, o.frustumCulled] = avant[k]; }); } yield false;
    }
    if ([...neufs.values()].includes(null)) { traiter(); yield false; }
    neufs.forEach((_, p) => { connus.add(p); p.usedTimes += 1; }); // un utilisateur de plus, qui ne le rendra jamais
  }

  return { appreter, pieces, ombreDe };
})(THREE);
if (typeof module !== 'undefined') module.exports = PROGRAMMES;
