// Les animations des attaques dans la scene HD : chaque effet est un plan dont la matiere est calculee en direct (voir vfx.js). Un programme par forme, prepare d'avance pour les attaques du combat.
var VFX3D = (function (T, VFX) {
  'use strict';

  const PAR_CASE = 72, PLUS_GRAND = 460; // pixels de matiere pour une case du monde, et le plus grand cote d'un effet
  const MONTE = 1.7, GROSSIT = 0.5, ASSEZ_GRAND = 130; // un personnage est plus haut ici qu'en vue de dessus : ce qui vise son torse monte d'autant, et les petits effets grandissent (au-dela de ASSEZ_GRAND pixels de rayon, plus besoin)
  const AU_SOL = 3.6, SOUS = 4.6, DESSUS = 5; // ordre de dessin : au sol, derriere les personnages mais devant le voile, devant tout
  const EN_L_AIR = new Set(['face', 'vole', 'long']); // le sol ne les coupe pas
  const SOMMET = 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }';
  const neuf = () => ({ p: { value: 0 }, s: { value: 0 }, g: { value: 0 }, asp: { value: 1 }, m: { value: 0 }, boucle: { value: 0 }, fondu: { value: 1 }, c: { value: new T.Color() }, c2: { value: new T.Color() }, c3: { value: new T.Color() }, pix: { value: new T.Vector2(64, 64) } });

  function creer(scene, plan, unite, teinte) {
    const reserves = new Map(); // forme -> les plans deja fabriques
    function fabriquer(nom) {
      const m = new T.Mesh(plan, new T.ShaderMaterial({ uniforms: neuf(), vertexShader: SOMMET, fragmentShader: VFX.source(nom), transparent: true, depthWrite: false, side: T.DoubleSide, premultipliedAlpha: true }));
      m.frustumCulled = false; m.visible = false; scene.add(m); return m;
    }
    function prendre(nom) {
      if (!reserves.has(nom)) reserves.set(nom, []); const l = reserves.get(nom); let m = l.find((q) => !q.visible); if (!m) { m = fabriquer(nom); l.push(m); } m.visible = true; m.rotation.set(0, 0, 0); return m;
    }
    const ranger = () => reserves.forEach((l) => l.forEach((m) => { m.visible = false; }));

    /** Place un effet. `lieu(x, sol, y)` convertit les coordonnees du combat en point du monde. Renvoie son foyer. */
    function poser(brut, lieuBas, t) {
      const { mode, base, pied } = VFX.PLANS[brut.fx], gros = 1 + GROSSIT * Math.max(0, 1 - brut.r / ASSEZ_GRAND), f = { ...brut, r: brut.r * gros, h: brut.h * gros }, lieu = base || !EN_L_AIR.has(mode) ? lieuBas : (x, sol, y) => { const a = lieuBas(x, sol, y), b = lieuBas(x, sol, sol); return a.setY(b.y + (a.y - b.y) * MONTE); };
      const q = VFX.cadrer(f), m = prendre(f.fx), u = m.material.uniforms, l = q.l / unite, h = q.h / unite; let asp = q.asp, L = l;
      m.position.copy(lieu(q.x, q.sol, VFX.auSol(f.fx) ? q.sol : q.y)); m.renderOrder = VFX.auSol(f.fx) ? AU_SOL : f.derriere ? SOUS : DESSUS; m.material.depthTest = Boolean(f.derriere) || !(EN_L_AIR.has(mode) || pied);
      if (mode === 'sol') { m.rotation.x = -Math.PI / 2; m.position.y += 0.05; }
      else if (mode === 'long' || mode === 'rampe' || mode === 'rase') { // du depart a l'arrivee, dans la profondeur aussi
        const a = lieu(f.x, f.sol, f.y), v = lieu(f.x2, f.sol2, f.y2).sub(a), d = Math.hypot(v.x, v.z); L = Math.max(d, l * 0.5); asp = L / h;
        if (mode === 'rase') { m.rotation.set(-Math.PI / 2, 0, d > 0.05 ? Math.atan2(-v.z, v.x) : q.angle); m.position.y += 0.04; } else { m.rotation.y = d > 0.05 ? Math.atan2(-v.z, v.x) + (v.x < 0 ? Math.PI : 0) : 0; if (mode === 'long' && d > 0.05) m.rotation.z = Math.atan2(v.y, d) * (v.x < 0 ? -1 : 1); m.position.z += 0.16; }
      } else { m.rotation.z = q.angle; m.position.z += f.derriere ? -0.22 : mode === 'debout' || mode === 'deferle' ? 0.24 : 0.42; }
      if (mode === 'face' || mode === 'vole') { const leve = h * 0.5 * 0.94 - m.position.y; if (leve > 0 && h > 1.6) m.position.y += leve * 0.55; } // un grand eclat se hisse : le sol n'en mange pas la moitie
      const sens = mode === 'rase' ? 1 : q.miroir, k = Math.min(PAR_CASE, PLUS_GRAND / Math.max(L, h)); m.scale.set(L * sens, h, 1);
      u.p.value = f.p; u.s.value = VFX.horloge(f, t); u.g.value = f.graine % 97; u.asp.value = asp; u.m.value = f.m; u.boucle.value = f.boucle ? 1 : 0; u.fondu.value = f.pale ? 0.6 : 1; u.c.value.copy(teinte(f.couleur)); u.c2.value.copy(teinte(f.couleur2)); u.c3.value.copy(teinte(f.couleur3)); u.pix.value.set(Math.max(8, Math.round(L * k)), Math.max(8, Math.round(h * k)));
      return mode === 'long' || mode === 'rampe' ? lieu(f.x2, f.sol2, f.y2) : m.position;
    }
    /** Fabrique d'avance un plan de chaque forme, pour que leurs programmes soient prets au premier coup. */
    const prevoir = (noms) => noms.forEach((nom) => { if (!reserves.has(nom)) reserves.set(nom, [fabriquer(nom)]); });
    const liberer = () => reserves.forEach((l) => l.forEach((m) => m.material.dispose()));
    return { poser, ranger, prevoir, liberer };
  }
  return { creer };
})(THREE, VFX);
