// Ce qui entoure les attaques dans la scene HD : le voile, les lumieres, les particules, le temps qu'il fait, et l'image d'une attaque simple. Les matieres, elles, sont dans vfx3d.js.
var EFFETS3D = (function (T, ECLATS, VFX3D, VFX) {
  'use strict';

  const MAX = 420, UNITE = 126; // UNITE : pixels de la scene pour une case du monde
  const ECLAIRANTES = new Set(['impact', 'nova', 'expl', 'feu', 'jet', 'laser', 'foudre', 'arcs', 'eclairs', 'bolide', 'astre', 'poing', 'tornade']), ETEINTES = new Set(['nuee', 'eau', 'noir'].map((nom) => VFX.MATIERES.indexOf(nom))); // les formes qui eclairent autour d'elles, sauf faites de ces matieres-la
  const ECART = 1.2, NOIR = 0.7, DESSUS = 5; // ECART : deux lumieres plus proches que ca (au carre) brulent le sol, la plus recente suffit ; NOIR : part de lumiere perdue sous le voile ; DESSUS : l'ordre de dessin

  const POINTS_V = `attribute vec4 teinte; attribute float taille; varying vec4 vC; uniform float haut; void main(){ vC = teinte; vec4 v = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*v; gl_PointSize = max(2., taille*haut/-v.z); }`;
  const POINTS_F = 'varying vec4 vC; void main(){ if (vC.a < .02) discard; gl_FragColor = vC; }';
  const VOILE_V = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy*2., 0., 1.); }';
  const VOILE_F = `varying vec2 vU; uniform float force; void main(){ vec2 q = vU-.5; gl_FragColor = vec4(.012, .012, .045, force*min(.93, ${NOIR.toFixed(2)}+dot(q, q)*.5)); }`;
  /** Combien eclairer un personnage pour qu'il garde ses couleurs sous le voile. */
  const compenser = (force) => 1 / (1 - NOIR * force);

  /** Particules d'ambiance : le mouvement est calcule par la carte graphique. */
  const AIR_V = `attribute vec4 germe; uniform float temps, haut, genre; uniform vec3 centre; varying float vA; varying vec2 vS;
    void main(){ vec3 p = germe.xyz*vec3(24., 7.5, 14.)-vec3(12., 1., 9.5); float t = temps*(.6+germe.w*.8), s = .035;
      if (genre < .5){ p += vec3(sin(t*.5+germe.x*40.)*.8, sin(t*.35+germe.w*30.)*.5, cos(t*.4+germe.y*30.)*.6); s = .03+.03*germe.w; vA = .35+.35*sin(t*1.7+germe.w*50.); }
      else if (genre < 1.5){ p.y = mod(p.y+1.-t*.75, 7.5)-1.; p.x += sin(t+germe.w*20.)*.5-t*.12; s = .035+.045*germe.w; vA = .9; }
      else if (genre < 2.5){ p.x += t*2.6; p.y = p.y*.45+sin(t*2.+germe.w*9.)*.2; s = .03+.03*germe.w; vA = .5; }
      else if (genre < 3.5){ p.y = mod(p.y+1.+t*.8, 7.5)-1.; p.x += sin(t*1.6+germe.w*30.)*.5; s = .035+.045*germe.w; vA = 1.-p.y/7.; }
      else if (genre < 4.5){ p.y = mod(p.y+1.-t*8.5, 7.5)-1.; p.x += (7.-p.y)*-.3; s = .15; vA = .4; }
      else { p.y = mod(p.y+1.+t*.55, 7.5)-1.; p.x += sin(t*1.3+germe.w*30.)*.28; s = .05+.13*germe.w*germe.w; vA = .75; }
      p.xz = mod(p.xz-centre.xz+vec2(12., 9.5), vec2(24., 14.))-vec2(12., 9.5)+centre.xz; p.y += centre.y;
      vec4 v = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*v; vS = vec2(genre > 3.5 && genre < 4.5 ? 1. : 0., genre > 4.5 ? 1. : 0.); gl_PointSize = max(2., s*haut/-v.z); }`;
  const AIR_F = 'uniform vec3 c; uniform float genre; varying float vA; varying vec2 vS; void main(){ if (vS.x > .5 && abs(gl_PointCoord.x-.5+(gl_PointCoord.y-.5)*.28) > .06) discard; float d = length(gl_PointCoord-.5); if (vS.y > .5 && d > .5) discard; float corps = vS.y > .5 && d < .37 && length(gl_PointCoord-vec2(.34, .32)) > .1 ? .16 : 1.; gl_FragColor = vec4(c*(genre > 2.5 && genre < 3.5 ? 3. : 1.15), vA*corps); }';
  const GENRES = ['poussiere', 'neige', 'sable', 'braise', 'pluie', 'bulles'];

  function creerAir(a, alea) {
    const g = new T.BufferGeometry(), n = a.air[2]; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('germe', new T.BufferAttribute(Float32Array.from({ length: n * 4 }, alea), 4));
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { temps: { value: 0 }, haut: { value: 1 }, centre: { value: new T.Vector3() }, genre: { value: GENRES.indexOf(a.air[1]) }, c: { value: new T.Color(a.air[0]) } }, vertexShader: AIR_V, fragmentShader: AIR_F, transparent: true, depthWrite: false })); m.frustumCulled = false; return m;
  }

  const IMAGE_V = 'uniform vec4 cadre; varying vec2 vU; void main(){ vU = cadre.xy+uv*cadre.zw; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  const IMAGE_F = 'uniform sampler2D planche; uniform float fondu; varying vec2 vU; void main(){ vec4 t = texture2D(planche, vU); if (t.a < .04) discard; gl_FragColor = vec4(t.rgb*1.3, t.a*fondu); }';

  /** planche(id) donne la planche d'un perso, { carte, l, h, anims } : ses effets dessines viennent de la. */
  function creer(scene, ambiance, alea, planche) {
    const plan = new T.PlaneGeometry(1, 1), tampons = [], ombres = [0, 1].map(() => { const l = new T.PointLight('#ffffff', 0, 7, 1.6); scene.add(l); return l; });
    const air = creerAir(ambiance, alea); scene.add(air);
    const g = new T.BufferGeometry(), pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 4), tai = new Float32Array(MAX), teintes = new Map();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('teinte', new T.BufferAttribute(col, 4)); g.setAttribute('taille', new T.BufferAttribute(tai, 1));
    const points = new T.Points(g, new T.ShaderMaterial({ uniforms: { haut: { value: 1 } }, vertexShader: POINTS_V, fragmentShader: POINTS_F, transparent: true, depthWrite: false })); points.frustumCulled = false; scene.add(points);
    const voile = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { force: { value: 0 } }, vertexShader: VOILE_V, fragmentShader: VOILE_F, transparent: true, depthTest: false, depthWrite: false })); voile.frustumCulled = false; voile.renderOrder = 4; scene.add(voile);
    const teinte = (hex) => { if (!teintes.has(hex)) teintes.set(hex, new T.Color(hex)); return teintes.get(hex); }, matieres = VFX3D.creer(scene, plan, UNITE, teinte);

    function prendreTampon(i) {
      if (!tampons[i]) { const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { planche: { value: null }, cadre: { value: new T.Vector4() }, fondu: { value: 1 } }, vertexShader: IMAGE_V, fragmentShader: IMAGE_F, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = DESSUS + 1; scene.add(m); tampons[i] = m; }
      tampons[i].visible = true; return tampons[i];
    }
    /** Cree d'avance, sans les montrer, les matieres de ces formes : leurs programmes se preparent avant le premier coup. */
    const prevoir = (formes) => { prendreTampon(0).visible = false; matieres.prevoir(formes); };
    /** Pose une image de la planche du lanceur : sur place (eclat), ou en route vers la cible (jet). Renvoie son foyer. */
    function tamponner(m, f, lieu) {
      const { carte, l: L, h: H, anims } = planche(f.image), vole = f.type === 'jet', { pose: [x, y, l, h], echelle, alpha } = ECLATS.image(anims[f.serie], vole ? f.p * 0.6 : f.p, f.r / UNITE), u = m.material.uniforms, a = lieu(f.x, f.sol, f.y);
      u.planche.value = carte; u.cadre.value.set(x / L, 1 - (y + h) / H, l / L, h / H); u.fondu.value = alpha * (f.pale ? 0.45 : 1); m.position.copy(a); let sens = f.sens; m.rotation.z = -(f.angle || 0) * sens;
      if (vole) { const v = lieu(f.x2, f.sol2, f.y2).sub(a); sens = v.x < 0 ? -1 : 1; m.position.addScaledVector(v, f.p); m.rotation.z = Math.atan2(v.y - v.z * 0.5, Math.abs(v.x)) * sens; }
      m.position.z += 0.5; m.scale.set(l * echelle * sens, h * echelle, 1); return m.position;
    }

    function semer(S, lieu) {
      const ps = S.particules.slice(-MAX); ps.forEach((q, i) => { const w = lieu(q.x, q.sol, q.y), c = teinte(q.couleur); pos.set([w.x, Math.max(0.04, w.y), w.z + 0.25], i * 3); col.set([c.r * 1.3, c.g * 1.3, c.b * 1.3, Math.min(1, q.vie * 1.6)], i * 4); tai[i] = q.r * 0.024; });
      g.setDrawRange(0, ps.length); ['position', 'teinte', 'taille'].forEach((k) => { g.attributes[k].needsUpdate = true; });
    }

    const eclaire = (f) => (f.serie ? !f.pale : ECLAIRANTES.has(f.fx) && !ETEINTES.has(f.m) && !f.derriere);
    /** Les deux dernieres lumieres, assez loin l'une de l'autre. */
    const choisir = (foyers) => foyers.filter(({ f }) => eclaire(f)).sort((a, b) => a.f.p - b.f.p).reduce((l, q) => (l.length < ombres.length && l.every((o) => o.p.distanceToSquared(q.p) > ECART) ? [...l, q] : l), []);
    function maj(S, t, hautPixels, lieu) {
      air.material.uniforms.temps.value = S.calme ? 0 : t; air.material.uniforms.haut.value = points.material.uniforms.haut.value = hautPixels; tampons.forEach((m) => { m.visible = false; }); matieres.ranger();
      const force = S.voile ? S.voile.force : 0; voile.visible = force > 0.01; voile.material.uniforms.force.value = force;
      const vus = S.effets.filter((f) => f.p >= 0), images = vus.filter((f) => f.serie), foyers = choisir([...vus.filter((f) => f.fx).map((f) => ({ p: matieres.poser(f, lieu, t).clone(), f })), ...images.map((f, i) => ({ p: tamponner(prendreTampon(i), f, lieu).clone(), f }))]);
      ombres.forEach((l, i) => { const q = foyers[i]; l.intensity = q ? 3.6 * (1 - q.f.p) * (q.f.fx === 'foudre' ? 1.8 : 1) : 0; if (q) { l.position.set(q.p.x, Math.max(0.7, q.p.y + 0.2), q.p.z + 0.7); l.color.copy(teinte(q.f.couleur)); } });
      semer(S, lieu);
    }
    const liberer = () => { matieres.liberer(); tampons.forEach((m) => m.material.dispose()); voile.material.dispose(); plan.dispose(); g.dispose(); points.material.dispose(); air.geometry.dispose(); air.material.dispose(); };
    /** Le temps qu'il fait suit la vue : (x, y, z) est le sol qu'elle regarde. Un flocon ne bouge pas avec elle, il reparait de l'autre cote. */
    const centrer = (x, y, z) => air.material.uniforms.centre.value.set(x, y, z);
    return { maj, prevoir, centrer, liberer };
  }
  return { creer, compenser };
})(THREE, ECLATS, VFX3D, VFX);
