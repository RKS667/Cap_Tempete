// Les emblemes des attaques (emblemes.js) dans le rendu HD : une image en gris, teintee, pixelisee et defaite par la carte graphique.
var EMBLEMES3D = (function (T, EMBLEMES) {
  'use strict';

  const PAR_CASE = 46, MARGE = EMBLEMES.COTE / (EMBLEMES.COTE - 2 * EMBLEMES.MARGE), SOUS = 4.6, DESSUS = 6, LEVE = 0.94; // LEVE : un grand embleme se tient sur le sol, qui le couperait ; PAR_CASE : pixels de l'image pour une case du monde, plus fins que ceux des matieres ; SOUS : au-dessus du voile, sous les personnages
  const SOMMET = 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  // grille : rouge, l'intensite ; vert, le halo ; bleu, la forme. Une couleur claire est bridee, pour qu'on voie encore ses traits. fonte : il se defait par morceaux, et leur bord brule.
  const DESSIN = `uniform sampler2D grille; uniform float fonte, force, vif, graine; uniform vec3 c, c2; uniform vec2 pix; varying vec2 vU;
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))+graine)*43758.5); }
    float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1, 0)), f.x), mix(h(i+vec2(0, 1)), h(i+vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 u = (floor(vU*pix)+.5)/pix; vec4 t = texture2D(grille, u); float reste = n(u*8.)*.62+n(u*19.)*.38-fonte*1.12+.04, plein = step(.42, t.b)*step(0., reste), bord = fonte > .01 ? smoothstep(.15, .0, reste) : 0.;
      vec3 teinte = mix(c, c2, smoothstep(.52, .93, t.r))*(.42+t.r*.95); teinte *= min(1., (.3+t.r*.66)/max(dot(teinte, vec3(.3, .59, .11)), .01)); teinte = mix(teinte, c2*1.5, bord*.9); teinte = mix(teinte, vec3(1.3), vif*.8);
      float halo = t.g*.62*(1.-step(.42, t.b))*(1.-fonte), a = max(plein, halo)*force; if (a < .03) discard; gl_FragColor = vec4(mix(c*1.35, teinte, plein), a); }`;

  const textures = new Map();
  function texture(nom) {
    if (!textures.has(nom)) { const t = new T.CanvasTexture(EMBLEMES.grise(nom)); t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.premultiplyAlpha = false; textures.set(nom, t); }
    return textures.get(nom);
  }

  /** unite : pixels de la scene pour une case du monde ; teinte(hex) : une couleur deja lue. */
  function creer(scene, plan, unite, teinte) {
    const reserve = [];
    function prendre(i) {
      if (!reserve[i]) { const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { grille: { value: null }, fonte: { value: 0 }, force: { value: 1 }, vif: { value: 0 }, graine: { value: 1 }, c: { value: new T.Color() }, c2: { value: new T.Color() }, pix: { value: new T.Vector2(32, 32) } }, vertexShader: SOMMET, fragmentShader: DESSIN, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; scene.add(m); reserve[i] = m; }
      reserve[i].visible = true; return reserve[i];
    }
    const ranger = () => reserve.forEach((m) => { m.visible = false; });

    /** Pose un embleme. Renvoie son foyer. */
    function poser(i, f, lieu) {
      const m = prendre(i), u = m.material.uniforms, q = EMBLEMES.pose(f), R = f.r / unite, d = R * 2 * q.t * MARGE, route = EMBLEMES.EN_ROUTE.has(f.mouv), a = lieu(f.x, f.sol, EMBLEMES.DU_SOL.has(f.mouv) ? f.sol : f.y); const sol = a.y - (EMBLEMES.DU_SOL.has(f.mouv) ? 0 : (f.sol - f.y) / unite); let sens = f.sens, chemin = 0;
      if (route) { const v = lieu(f.x2, f.sol2, f.y2).sub(a); if (Math.abs(v.x) > 0.01) sens = Math.sign(v.x); chemin = Math.atan2(v.y - v.z * 0.5, Math.abs(v.x)); a.addScaledVector(v, q.part); }
      u.grille.value = texture(f.embleme); u.fonte.value = q.fonte; u.force.value = q.alpha; u.vif.value = q.vif; u.graine.value = f.graine % 97; u.c.value.copy(teinte(f.couleur)); u.c2.value.copy(teinte(f.couleur2)); const cote = Math.max(10, Math.round(d * PAR_CASE)); u.pix.value.set(cote, cote);
      m.position.copy(a); m.scale.set(d * sens, d * q.ty, 1);
      if (f.mouv === 'marque') { m.position.y += 0.045; m.rotation.set(-Math.PI / 2, 0, -q.a * sens); m.renderOrder = SOUS; return m.position; }
      const fond = f.mouv === 'dresse'; m.position.x += q.x * R * sens; m.position.y = Math.max(a.y + q.y * R, sol + R * q.t * q.ty * LEVE); m.position.z += fond ? -0.55 : f.mouv === 'ronde' ? q.z * f.h / unite * 0.6 + 0.1 : 0.48; m.rotation.set(0, 0, (chemin - q.a) * sens); m.renderOrder = fond ? SOUS : DESSUS; return m.position;
    }
    return { poser, ranger, prevoir: () => { prendre(0).visible = false; }, liberer: () => reserve.forEach((m) => m.material.dispose()) };
  }
  return { creer };
})(THREE, EMBLEMES);
