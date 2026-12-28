// L'ecran titre : le Cap Tempete au couchant. Une pointe d'herbe et de falaises, un phare qui tourne, un feu de camp, le navire du joueur a l'ancre, et l'orage au large. Globale CAP3D.
var CAP3D = (function (T, X, K, B, LOGIS, FEUX3D, FLOTTE3D, DESSIN, ZONE3D, CIEL3D, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, boisSombre } = K, { maille, rond, boule, boyau, arc, poser } = B, { surface } = LOGIS, { oeuf } = DECOUPE3D, repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // --- le lieu ---------------------------------------------------------------------------------------------
  const HERBE = ['#3c4a34', '#5c6a3c', '#848648', '#b4a45c', '#e4c884'], TEINTES = {
    soleil: ['#ffb078', 3.3, [6.4, 5.4, -4.6]], ciel: ['#a88cc8', '#6c4a50', 1.35], brume: ['#e89c80', 60, 260], bord: '#ffd09a', voute: ['#171334', '#5c346c', '#dc7464', '#ffd890'], eau: ['#2a2450', '#4c3c70', '#c87870', '#ffe4b8'], air: ['#ffd9a0', 'poussiere', 46],
    sols: { nu: ['terre', ['#6c5040', '#8a6a50', '#a88464', '#cca47c']], herbe: ['herbe', HERBE], terre: ['terre', ['#7c5c44', '#9c7854', '#bc946c', '#dcb88c']], dalle: ['appareil', ['#64545c', '#8c7674', '#b09890', '#d4bca8']], crete: ['herbe', HERBE] },
  };
  // La vue part du bas du plan et regarde vers le haut : la pelouse, la cote a droite, le phare au bout, et la mer partout ailleurs.
  const PLAN = DESSIN.tracer({ taille: [72, 62], graine: 5, traits: [
    ['terre', 32, 53, 29, 8.6, 0.7], ['terre', 47, 40, 7.4, 8, 0.8], ['terre', 44, 24, 6.4, 8.4, 0.8],
    ['pre', 32, 54, 30, 9], ['pre', 47, 40, 8, 8], ['pre', 44, 24, 6, 8], ['fleurs', 27, 53, 2.6, 1.5], ['fleurs', 36, 55, 3, 1.4], ['fleurs', 41, 50, 3, 1.4], ['fleurs', 45, 40, 2.4, 2],
    ['haut', 4, 32, 54, 31, 11, 0], ['haut', 5, 48, 40, 8, 6.4, 0.6], ['haut', 6, 44, 23, 7, 8.6, 0.6], ['sentier', 33, 58, 35, 52, 41, 47, 45, 40, 44, 27] ] });
  const LIEU = { biome: 'mouillage', teintes: TEINTES, palette: 'cap', semis: 'tourmente', ...PLAN, legende: {}, batiments: [], meubles: [] };

  // --- le phare ---------------------------------------------------------------------------------------------
  const PIEDS = 0.5, NIVEAUX = 5, ETAGE = 1.06, LAMPE = PIEDS + NIVEAUX * ETAGE + 0.72, RAYON = (y) => 1.16 - y * 0.075;
  function phare() {
    const pierre = surface('moellon', ['#54464e', '#7c6a6c', '#a49088', '#d0b8a0'], 580), clair = surface('crepi', ['#ac948c', '#d0b8a8', '#f0dcc8', '#fff6e8'], 581), rouge = surface('crepi', ['#702830', '#9c3a38', '#c8584a', '#ec9070'], 582), fer = couleur('#2c2834'), tuile = surface('tuiles', ['#40243c', '#643448', '#90504f', '#c07c64'], 583), vitre = lueur('#ffcc74', 1.7);
    const fut = repeter(NIVEAUX, (i) => rond(RAYON(PIEDS + (i + 1) * ETAGE), RAYON(PIEDS + i * ETAGE), ETAGE, i % 2 ? rouge : clair, 0, PIEDS + i * ETAGE, 0, 18)), baies = [[0.5, 0], [2.6, -0.34], [3.9, 0.3]].map(([y, a], i) => { const q = groupe(bloc(0.38, 0.62, 0.1, fer, 0, 0, 0), bloc(0.26, 0.48, 0.12, i ? vitre : boisSombre(), 0, 0.06, 0.02)), r = RAYON(PIEDS + y); q.position.set(Math.sin(a) * r, PIEDS + y, Math.cos(a) * r); q.rotation.y = a; if (!i) q.scale.set(1.7, 1.7, 1); return q; });
    const haut = PIEDS + NIVEAUX * ETAGE, garde = [0.26, 0.5].map((y) => { const q = maille('gardecap', () => boyau(arc(0, 0, 1.12, 0, 360, 26), 0.03, 5), fer); q.rotation.x = Math.PI / 2; q.position.y = haut + 0.2 + y; return q; }), poteaux = repeter(16, (i) => rond(0.026, 0.026, 0.52, fer, Math.cos(i * 0.3927) * 1.12, haut + 0.2, Math.sin(i * 0.3927) * 1.12, 5));
    return groupe(rond(1.62, 1.86, 0.3, pierre, 0, 0, 0, 18), rond(1.34, 1.5, 0.28, pierre, 0, 0.26, 0, 18), ...fut, ...baies, rond(1.2, 0.86, 0.22, pierre, 0, haut, 0, 18), ...garde, ...poteaux, rond(0.56, 0.62, 0.2, pierre, 0, haut + 0.2, 0, 12), rond(0.5, 0.5, 0.72, lueur('#ffe6a8', 1.5), 0, haut + 0.38, 0, 12), ...repeter(8, (i) => rond(0.034, 0.034, 0.74, fer, Math.cos(i * 0.785) * 0.52, haut + 0.38, Math.sin(i * 0.785) * 0.52, 5)), rond(0.08, 0.76, 0.52, tuile, 0, haut + 1.1, 0, 14), rond(0.03, 0.05, 0.5, fer, 0, haut + 1.58, 0, 6), boule(0.1, fer, 0, haut + 1.74, 0));
  }
  /** Les deux faisceaux : des voiles de lumiere qui tournent, plus vifs quand ils passent devant nous. */
  function faisceaux() {
    const long = 34, m = new T.ShaderMaterial({ uniforms: { force: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU = uv; vec4 v = modelViewMatrix * vec4(position, 1.); vF = abs(dot(normalize(normalMatrix * normal), normalize(v.xyz))); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying vec2 vU; varying float vF; uniform float force; void main(){ float l = 1. - vU.y, g = fract(dot(floor(gl_FragCoord.xy / 2.), vec2(.5, .25))); float k = floor(l * l * .8 * smoothstep(.0, .9, vF) * 14. + g) / 14.; gl_FragColor = vec4(vec3(1., .82, .5) * k * force, 1.); }' });
    const cone = new T.CylinderGeometry(2.3, 0.3, long, 14, 1, true); cone.translate(0, long / 2, 0); cone.rotateZ(-Math.PI / 2); const g = groupe(...[0, Math.PI].map((a) => { const q = new T.Mesh(cone, m); q.rotation.y = a; q.renderOrder = 5; return q; })); g.position.y = LAMPE;
    return { g, tourner: (t) => { g.rotation.y = t * 0.42 + 0.9; m.uniforms.force.value = 0.26 + 0.3 * Math.abs(Math.sin(g.rotation.y)) ** 6; }, liberer: () => { cone.dispose(); m.dispose(); } };
  }

  // --- la mer ------------------------------------------------------------------------------------------------
  // Peinte dans l'espace de l'ecran, pour que ses pixels gardent la taille des personnages jusqu'a l'horizon.
  const MER_V = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const MER_F = `uniform mat4 retour; uniform vec2 ecran; uniform float temps, niveau, astre, grain, foudre; uniform vec4 cadre; uniform sampler2D rive;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    vec3 ton(float k){ return k < 1. ? vec3(.055,.045,.13) : k < 2. ? vec3(.09,.07,.19) : k < 3. ? vec3(.17,.105,.25) : k < 4. ? vec3(.33,.15,.27) : k < 5. ? vec3(.62,.27,.26) : k < 6. ? vec3(.93,.5,.31) : vec3(1.35,.95,.55); }
    void main(){
      vec2 s = (floor(gl_FragCoord.xy / grain) + .5) * grain / ecran * 2. - 1.; vec4 a = retour * vec4(s, -1., 1.), b = retour * vec4(s, 1., 1.); vec3 o = a.xyz / a.w, d = normalize(b.xyz / b.w - o);
      float l = d.y < -.0002 ? (niveau - o.y) / d.y : 9999.; vec3 p = o + d * l; float loin = length(p.xz - o.xz), v = log(loin), u = (p.x - o.x) / loin;
      float houle = n(vec2(p.x * .16 + temps * .1, p.z * .42 - temps * .34)), clapot = n(vec2(u * 46. + temps * .22, v * 46. + temps * .5)), fil = n(vec2(u * 120. - temps * .3, v * 90. + temps * .8));
      float w = houle * .34 + clapot * .42 + fil * .24, plage = smoothstep(2.6, 5.4, v), k = 1.1 + w * 2.1 + plage * 2.5;
      float route = exp(-pow((p.x - o.x - astre * loin) / (2.2 + loin * .055), 2.)); k += route * (1.1 + 2.6 * step(.52, w)) * smoothstep(2.2, 3.6, v); k += foudre * (.5 + step(.6, w));
      float bord = texture2D(rive, (p.xz - cadre.xy) / cadre.zw).r; vec2 q = (p.xz - cadre.xy) / cadre.zw; bord *= step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.); float ecume = step(.86, bord + (n(p.xz * 3. + temps * .4) - .5) * .24) + step(.5, fract(bord * 3. - temps * .24)) * step(.42, bord) * step(.62, n(p.xz * 2.3 + 7.)) * .5;
      vec3 c = ton(floor(clamp(k, 0., 6.))); c = mix(c, vec3(.95, .68, .56), min(1., ecume) * .85); gl_FragColor = vec4(c, 1.); }`;
  const GRAIN = 480, BORD = 380; // GRAIN : lignes de pixels a l'ecran ; BORD : ou finit la mer, en cases
  function mer(origine, pente) {
    const { cadre, rive } = origine.material.uniforms, m = new T.ShaderMaterial({ uniforms: { retour: { value: new T.Matrix4() }, ecran: { value: new T.Vector2(1, 1) }, temps: { value: 0 }, niveau: { value: origine.position.y }, astre: { value: pente }, grain: { value: 3 }, foudre: { value: 0 }, cadre, rive }, vertexShader: MER_V, fragmentShader: MER_F }), q = new T.Mesh(new T.PlaneGeometry(760, BORD + 60), m); q.rotation.x = -Math.PI / 2; q.position.set(0, origine.position.y, 30 - BORD / 2); q.renderOrder = -10; q.frustumCulled = false; const taille = new T.Vector2();
    q.onBeforeRender = (gl, scene, oeil) => { const cible = gl.getRenderTarget(); if (cible) taille.set(cible.width, cible.height); else gl.getDrawingBufferSize(taille); m.uniforms.ecran.value.copy(taille); m.uniforms.grain.value = Math.max(1, Math.round(taille.y / GRAIN)); m.uniforms.retour.value.multiplyMatrices(oeil.matrixWorld, oeil.projectionMatrixInverse); };
    return q;
  }

  // --- l'ensemble -----------------------------------------------------------------------------------------------
  const PENTE = -2.4 * Math.PI / 180, OEIL = { x: -5.5, y: 1.55, z: 20.5, d: 9.5 }, LOIN = 460, CIEL = { loin: 380, large: 400, soleil: 0.6, orage: 0.82 };
  const PLACES = [[1.15, 0.5, 1], [2.2, -0.2, -1], [0.22, -0.4, 1], [3.1, 0.3, -1], [-0.6, 0.3, 1]]; // pas a pas depuis l'axe de la vue : le capitaine d'abord
  const RADE = { x: 0.6, z: -60, tour: -0.5, long: 13 }; // le navire a l'ancre : sa place depuis l'oeil, et sa vraie longueur
  /** Un camp au bord du vide : le feu, une marmite, un tronc pour s'asseoir, une vieille ancre. */
  function camp(sol) {
    const ecorce = surface('planche', ['#33241f', '#4a342a', '#6c4e3a', '#94705a'], 584), pierre = () => couleur('#6c6068'), feu = groupe(...repeter(9, (i) => oeuf(0.13, pierre(), [1.2, 0.8, 1], Math.cos(i * 0.698) * 0.42, 0.05, Math.sin(i * 0.698) * 0.36)), ...repeter(4, (i) => { const q = rond(0.05, 0.07, 0.62, ecorce, 0, 0.06, 0, 7); q.rotation.set(1.2, i * 1.57 + 0.4, 0, 'YXZ'); return q; }), poser(FEUX3D.flamme(1.25, 0), 0, 0.08, 0.02), poser(FEUX3D.flamme(0.8, 3), -0.16, 0.06, 0.08), poser(FEUX3D.flamme(0.7, 6), 0.17, 0.06, 0.1)), tronc = rond(0.19, 0.21, 1.7, ecorce, 0, 0, 0, 10); tronc.rotation.z = Math.PI / 2; tronc.position.set(0.85, 0.18, 0); const banc = groupe(tronc); banc.rotation.y = 0.24;
    const ancre = B.MODELES.ancre_rouillee ? B.MODELES.ancre_rouillee({}) : groupe(); return [[feu, 3.7, 1.35], [banc, 4.5, -0.5], [ancre, -2.6, -1.6], [K.tonneau(), 4.15, -1.7]].map(([q, u, v]) => { const g = groupe(q), x = OEIL.x + u, z = OEIL.z + v; g.position.set(x, sol(x, z), z); return g; });
  }
  /** Des ecueils au large, la ou la mer se brise. Places depuis l'oeil : [x, z, taille]. */
  const ECUEILS = [[-15, -44, 3.4], [-12.4, -46, 1.8], [8.6, -52, 2.6], [-24, -70, 4.6]];
  const ecueils = (niveau) => ECUEILS.map(([u, v, n], i) => { const q = K.rocher(['#2c2038', '#4a3450', '#74505c', '#ac7468'], i, n); q.position.set(OEIL.x + u, niveau - 0.2, OEIL.z + v); q.scale.y *= 1.5; return q; });
  /** navire, livree : ce que le joueur a a l'ancre. Meme interface que DECOR3D.construire, et de quoi placer la camera et l'equipage. Se dresse un morceau a la fois. */
  function* dresser({ navire = 'merry', livree = FLOTTE3D.NEUTRE } = {}) {
    const monde = yield* ZONE3D.dresser(LIEU, [], 5), ciel = yield* CIEL3D.couchant(CIEL), chezLui = () => ZONE3D.preparer(monde.ambiance); yield; chezLui(); // ses pierres suivent son climat, meme si un autre lieu est passe entre deux morceaux
    const { scene } = monde, sol = (x, z) => monde.hauteur(x - monde.versX(0), z - monde.versZ(0)), ancienne = scene.children.find((m) => m.material && m.material.uniforms && m.material.uniforms.rive), eau = mer(ancienne, (CIEL.soleil - 0.5) * CIEL.large / CIEL.loin), base = sol(OEIL.x + 1.5, OEIL.z), PH = [monde.versX(43), monde.versZ(22)];
    const tour = groupe(phare()), rayons = faisceaux(); yield; const { corps, l } = FLOTTE3D.miniature(navire, livree); yield; chezLui(); const bivouac = camp(sol); yield; chezLui(); const barque = groupe(corps), rade = groupe(barque), echelle = RADE.long / l;
    scene.remove(ancienne); scene.background = new T.Color('#171334'); scene.add(eau, ciel.groupe, tour, rade, ...bivouac, ...ecueils(eau.position.y)); tour.add(rayons.g); tour.position.set(PH[0], sol(...PH), PH[1]); barque.scale.setScalar(echelle); rade.position.set(OEIL.x + RADE.x, eau.position.y, OEIL.z + RADE.z); rade.rotation.y = RADE.tour; monde.suivre(OEIL.x + 2, OEIL.z - 2);
    let eclat = 0;
    const animer = (t, calme) => { const tt = calme ? 0 : t; monde.animer(t, calme); eclat = ciel.animer(tt, calme); eau.material.uniforms.temps.value = tt; eau.material.uniforms.foudre.value = eclat; rayons.tourner(tt); barque.position.y = Math.sin(tt * 0.9) * 0.07 * echelle; barque.rotation.set(Math.sin(tt * 0.7) * 0.035, 0, Math.sin(tt * 0.9 + 1) * 0.02); };
    /** Le ciel suit l'oeil, et sa ligne tombe pile au bout de la mer. */
    const suivre = ({ position: { x, y, z } }) => { ciel.groupe.position.set(x, y - (y - eau.position.y) * CIEL.loin / (BORD + z), z); };
    const liberer = () => { monde.liberer(); ancienne.geometry.dispose(); eau.geometry.dispose(); eau.material.dispose(); ciel.liberer(); rayons.liberer(); };
    return { scene, ambiance: monde.ambiance, feux: [[[OEIL.x + 3.5, base + 0.75, OEIL.z + 1.9], '#ff9a48', 5.5], [[PH[0], tour.position.y + 1.4, PH[1] + 2.2], '#ffc478', 5]], base, sol, camera: { ...OEIL, y: base + OEIL.y }, pente: PENTE, loin: LOIN, places: PLACES.map(([u, v, sens]) => ({ x: OEIL.x + u, z: OEIL.z + v, sens })), suivre, eclat: () => eclat, animer, liberer };
  }

  const construire = (...x) => X.finir(dresser(...x));
  return { dresser, construire, LIEU };
})(THREE, TEXTURES, KIT, BATI, LOGIS, FEUX3D, FLOTTE3D, DESSIN, ZONE3D, CIEL3D, DECOUPE3D);
