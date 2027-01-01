// Effets de combat en 3D : formes generiques pixelisees (entailles, ondes, boules, eclairs), particules, lumieres.
var EFFETS3D = (function (T, ECLATS, EMBLEMES3D) {
  'use strict';

  const { NUMEROS, SOMMET, DESSIN } = FORMES3D, MAX = 420, UNITE = 126, PIXELS_PAR_CASE = 26; // UNITE : pixels de la scene pour une case du monde
  const SANS_LUMIERE = new Set(['onde', 'faille', 'spirale', 'fumee', 'aura', 'dome', 'trace', 'debris', 'nuee', 'bulles', 'vitesse', 'rubans', 'gouttes']), ETEINTS = new Set(['marque', 'dresse', 'ronde', 'gerbe']); // ETEINTS : les emblemes qui n'eclairent pas autour d'eux
  const ECART = 1.2, NOIR = 0.7, AU_SOL = 3.5, DESSUS = 5; // ECART : deux lumieres plus proches que ca (au carre) brulent le sol, la plus recente suffit ; NOIR : part de lumiere perdue sous le voile ; puis l'ordre de dessin : marques au sol, voile, effets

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
  const DEVANT = new Set(['appel', 'vortex', 'vitesse', 'flash']); // face a la camera : le sol ne les coupe pas
  const LONGS = new Set(['trait', 'rayon', 'balafre']); // etires du depart a l'arrivee
  const GENRES = ['poussiere', 'neige', 'sable', 'braise', 'pluie', 'bulles'];

  function creerAir(a, alea) {
    const g = new T.BufferGeometry(), n = a.air[2]; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('germe', new T.BufferAttribute(Float32Array.from({ length: n * 4 }, alea), 4));
    const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { temps: { value: 0 }, haut: { value: 1 }, centre: { value: new T.Vector3() }, genre: { value: GENRES.indexOf(a.air[1]) }, c: { value: new T.Color(a.air[0]) } }, vertexShader: AIR_V, fragmentShader: AIR_F, transparent: true, depthWrite: false })); m.frustumCulled = false; return m;
  }

  const IMAGE_V = 'uniform vec4 cadre; varying vec2 vU; void main(){ vU = cadre.xy+uv*cadre.zw; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  const IMAGE_F = 'uniform sampler2D planche; uniform float fondu; varying vec2 vU; void main(){ vec4 t = texture2D(planche, vU); if (t.a < .04) discard; gl_FragColor = vec4(t.rgb*1.3, t.a*fondu); }';

  /** planche(id) donne la planche d'un perso, { carte, l, h, anims } : ses effets dessines viennent de la. */
  function creer(scene, ambiance, alea, planche) {
    const plan = new T.PlaneGeometry(1, 1), reserve = [], tampons = [], ombres = [0, 1].map(() => { const l = new T.PointLight('#ffffff', 0, 7, 1.6); scene.add(l); return l; });
    const air = creerAir(ambiance, alea); scene.add(air);
    const g = new T.BufferGeometry(), pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 4), tai = new Float32Array(MAX), teintes = new Map();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('teinte', new T.BufferAttribute(col, 4)); g.setAttribute('taille', new T.BufferAttribute(tai, 1));
    const points = new T.Points(g, new T.ShaderMaterial({ uniforms: { haut: { value: 1 } }, vertexShader: POINTS_V, fragmentShader: POINTS_F, transparent: true, depthWrite: false })); points.frustumCulled = false; scene.add(points);
    const voile = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { force: { value: 0 } }, vertexShader: VOILE_V, fragmentShader: VOILE_F, transparent: true, depthTest: false, depthWrite: false })); voile.frustumCulled = false; voile.renderOrder = 4; scene.add(voile);
    const teinte = (hex) => { if (!teintes.has(hex)) teintes.set(hex, new T.Color(hex)); return teintes.get(hex); }, emblemes = EMBLEMES3D.creer(scene, plan, UNITE, teinte);

    function prendre(i) {
      if (!reserve[i]) { const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { forme: { value: 0 }, p: { value: 0 }, graine: { value: 0 }, c: { value: new T.Color() }, c2: { value: new T.Color('#fff') }, pix: { value: new T.Vector2(32, 32) } }, vertexShader: SOMMET, fragmentShader: DESSIN, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; scene.add(m); reserve[i] = m; }
      reserve[i].visible = true; reserve[i].rotation.set(0, 0, 0); return reserve[i];
    }

    /** Dimensionne l'image de l'effet, avec une finesse de pixels constante. */
    function tailler(m, l, h) { m.scale.set(l, h, 1); m.material.uniforms.pix.value.set(Math.max(6, Math.round(l * PIXELS_PAR_CASE)), Math.max(6, Math.round(h * PIXELS_PAR_CASE))); }
    const poserAuSol = (m, d) => { m.rotation.x = -Math.PI / 2; m.position.y += 0.05; tailler(m, d, d); };
    const dresser = (m, l, h) => { m.position.y += h / 2; m.position.z += 0.2; tailler(m, l, h); };

    /** Effets fixes : a, le point du monde ; d, le diametre ; h, la hauteur. */
    const FIXES = {
      onde: (m, d) => poserAuSol(m, d), faille: (m, d) => poserAuSol(m, d), spirale: (m, d) => poserAuSol(m, d), trace: (m, d) => { poserAuSol(m, d); m.position.y -= 0.02; m.renderOrder = AU_SOL; },
      appel: (m, d) => { m.position.z += 0.35; tailler(m, d, d); }, debris: (m, d) => { m.position.z += 0.46; tailler(m, d, d); }, vortex: (m, d) => { m.position.z += 0.34; tailler(m, d, d); }, bulles: (m, d, h) => dresser(m, d, h || d),
      tornade: (m, d, h) => dresser(m, d, h), colonne: (m, d, h) => dresser(m, d, h), pointes: (m, d, h) => { dresser(m, d, h); m.material.uniforms.pix.value.multiplyScalar(1.5).round(); }, aura: (m, d, h) => dresser(m, d, h), dome: (m, d) => dresser(m, d, d / 2), eclair: (m, d) => dresser(m, Math.max(1.2, d * 1.4), 7),
      boule: (m, d) => { m.position.z += 0.45; tailler(m, d, d); }, etoile: (m, d) => { m.position.z += 0.4; tailler(m, d, d); }, fumee: (m, d) => { m.position.z += 0.3; tailler(m, d, d); }, decharge: (m, d) => { m.position.z += 0.4; tailler(m, d, d); },
      ...Object.fromEntries(['vitesse', 'flash', 'cisaille', 'braises', 'rubans', 'brisure', 'salve', 'gouttes'].map((forme) => [forme, (m, d, h, f) => { m.position.z += 0.44; tailler(m, d * (f.sens || 1), d); m.material.uniforms.pix.value.x = Math.abs(m.material.uniforms.pix.value.x); }])),
      taillade: (m, d, h, f) => { m.position.z += 0.42; m.rotation.z = -f.angle * f.sens; tailler(m, d * f.sens, d * 0.42); },
    };
    /** Effets qui vont de a vers b : l, la distance ; angle, l'inclinaison a l'ecran. */
    const MOBILES = {
      trait: (m, d, l) => tailler(m, l, d), rayon: (m, d, l) => tailler(m, l, d * 1.3), projectile: (m) => tailler(m, 1, 0.3), anneaux: (m, d) => tailler(m, d * 0.5, d), croissant: (m, d, l, f) => { m.rotation.z += f.angle * 0.35; tailler(m, d, d); }, comete: (m, d) => tailler(m, d * 2.6, d), nuee: (m, d) => { m.rotation.z = 0; m.position.z += 0.3; tailler(m, d, d * 0.8); }, balafre: (m, d, l) => tailler(m, l, d),
      vague: (m, d, l, f) => { m.rotation.z = 0; m.position.y += d * 0.36; m.position.z += 0.2; tailler(m, d * 1.3 * (f.x2 < f.x ? -1 : 1), d * 0.74); },
    };

    /** Place un effet. `lieu(x, sol, y)` convertit les coordonnees du combat en point du monde. Renvoie son foyer. */
    function placer(m, f, lieu) {
      const u = m.material.uniforms, a = lieu(f.x, f.sol, f.y), d = Math.max(0.12, f.r / UNITE * 2); u.forme.value = NUMEROS[f.type]; u.p.value = f.p; u.graine.value = f.graine || 1; u.c.value.copy(teinte(f.couleur)); u.c2.value.copy(teinte(f.couleur2)); m.renderOrder = DESSUS; m.material.depthTest = !DEVANT.has(f.type); m.position.copy(a);
      if (FIXES[f.type]) { FIXES[f.type](m, d, f.h / UNITE, f); return a; }
      const b = lieu(f.x2, f.sol2, f.y2), v = b.clone().sub(a), l = v.length() || 0.01, long = LONGS.has(f.type);
      if (f.type === 'balafre' && l < 0.1) { FIXES.taillade(m, d, 0, f); return a; } // sur place : elle garde son angle
      m.position.addScaledVector(v, long ? 0.5 : f.p); m.position.z += 0.12; m.rotation.z = Math.atan2(v.y - v.z * 0.5, v.x); MOBILES[f.type](m, d, l, f); return long ? b : m.position;
    }

    function prendreTampon(i) {
      if (!tampons[i]) { const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: { planche: { value: null }, cadre: { value: new T.Vector4() }, fondu: { value: 1 } }, vertexShader: IMAGE_V, fragmentShader: IMAGE_F, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = DESSUS + 1; scene.add(m); tampons[i] = m; }
      tampons[i].visible = true; return tampons[i];
    }
    /** Cree d'avance un effet de chaque sorte, sans le montrer : un appareil modeste prepare ainsi leurs programmes avant le premier coup. */
    const prevoir = () => { [prendre(0), prendreTampon(0)].forEach((m) => { m.visible = false; }); emblemes.prevoir(); };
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

    function maj(S, t, hautPixels, lieu) {
      air.material.uniforms.temps.value = S.calme ? 0 : t; air.material.uniforms.haut.value = points.material.uniforms.haut.value = hautPixels; [...reserve, ...tampons].forEach((m) => { m.visible = false; }); emblemes.ranger();
      const force = S.voile ? S.voile.force : 0; voile.visible = force > 0.01; voile.material.uniforms.force.value = force;
      const vus = S.effets.filter((f) => f.p >= 0), dessines = vus.filter((f) => f.serie), signes = vus.filter((f) => f.embleme), formes = vus.filter((f) => !f.serie && !f.embleme);
      const foyers = [...formes.map((f, i) => ({ p: placer(prendre(i), f, lieu).clone(), f })), ...dessines.map((f, i) => ({ p: tamponner(prendreTampon(i), f, lieu).clone(), f })), ...signes.map((f, i) => ({ p: emblemes.poser(i, f, lieu).clone(), f }))].filter(({ f }) => !SANS_LUMIERE.has(f.type) && !ETEINTS.has(f.mouv) && !f.echo && !f.rang && !f.pale).sort((a, b) => a.f.p - b.f.p).reduce((l, q) => (l.length < ombres.length && l.every((o) => o.p.distanceToSquared(q.p) > ECART) ? [...l, q] : l), []);
      ombres.forEach((l, i) => { const q = foyers[i]; l.intensity = q ? 3.6 * (1 - q.f.p) * (q.f.type === 'eclair' ? 1.8 : 1) : 0; if (q) { l.position.set(q.p.x, Math.max(0.7, q.p.y + 0.2), q.p.z + 0.7); l.color.copy(teinte(q.f.couleur)); } });
      semer(S, lieu);
    }
    const liberer = () => { emblemes.liberer(); [...reserve, ...tampons].forEach((m) => m.material.dispose()); voile.material.dispose(); plan.dispose(); g.dispose(); points.material.dispose(); air.geometry.dispose(); air.material.dispose(); };
    /** Le temps qu'il fait suit la vue : (x, y, z) est le sol qu'elle regarde. Un flocon ne bouge pas avec elle, il reparait de l'autre cote. */
    const centrer = (x, y, z) => air.material.uniforms.centre.value.set(x, y, z);
    return { maj, prevoir, centrer, liberer };
  }
  return { creer, compenser };
})(THREE, ECLATS, EMBLEMES3D);
