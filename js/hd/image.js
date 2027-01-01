// Traitement de l'image : ombres de contact, flou de profondeur, lueurs, ombres des nuages qui passent, couleurs.
var IMAGE = (function (T, X) {
  'use strict';

  const SOMMET = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const PROF = 'uniform sampler2D prof; uniform vec2 plans; float dist(vec2 u){ float z = texture2D(prof, u).r * 2. - 1.; return 2.*plans.x*plans.y / (plans.y + plans.x - z*(plans.y - plans.x)); }';

  // Ombres de contact + flou necessaire (alpha), en demi-resolution
  const PREPARER = `varying vec2 vU; uniform sampler2D image; uniform float loin; uniform vec2 champ, net; ${PROF}
    vec3 pos(vec2 u){ float d = dist(u); return vec3((u*2.-1.)*champ*d, -d); }
    void main(){
      vec3 p = pos(vU), n = normalize(cross(dFdx(p), dFdy(p))); float occ = 0., a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)))*43758.5)*6.283;
      for (int i = 0; i < 12; i++){ float r = (float(i)+.5)/12.; vec2 o = vec2(cos(a), sin(a))*r*.55/(champ*-p.z)*.5; a += 2.39996; vec3 v = pos(vU+o)-p; float l = length(v); occ += max(0., dot(v, n)/(l+.02)-.12) * smoothstep(1.1, .2, l); }
      float d = -p.z, flou = d > plans.y*.97 ? 0. : clamp((abs(d-net.x)-net.y)/(d > net.x ? loin : 4.), 0., 1.);
      gl_FragColor = vec4(texture2D(image, vU).rgb, flou); gl_FragColor.rgb *= clamp(1.-occ*.13, .45, 1.); }`;
  const FLOU = `varying vec2 vU; uniform sampler2D image; uniform vec2 pas; uniform float rayon;
    void main(){ vec4 c = texture2D(image, vU); vec3 s = c.rgb; float t = 1., a = 0., m = c.a;
      for (int i = 0; i < 26; i++){ float r = sqrt((float(i)+.5)/26.); a += 2.39996; vec4 q = texture2D(image, vU + vec2(cos(a), sin(a))*r*rayon*pas); float w = smoothstep(r-.25, r+.1, max(q.a, min(c.a, q.a+.15))); s += min(q.rgb, vec3(6.))*w; t += w; m = max(m, q.a*w*.8); }
      gl_FragColor = vec4(s/t, m); }`;
  const REDUIRE = `varying vec2 vU; uniform sampler2D image; uniform vec2 pas; uniform float seuil;
    void main(){ vec3 s = texture2D(image, vU).rgb*4.; for (int x = -1; x < 2; x += 2) for (int y = -1; y < 2; y += 2) s += texture2D(image, vU+vec2(x,y)*pas).rgb; s /= 8.; float l = max(s.r, max(s.g, s.b)); s *= seuil > 0. ? smoothstep(seuil, seuil+.7, l) : 1.; gl_FragColor = vec4(min(s, vec3(8.)), 1.); }`;
  const AGRANDIR = `varying vec2 vU; uniform sampler2D image; uniform vec2 pas;
    void main(){ vec3 s = vec3(0.); for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) s += texture2D(image, vU+vec2(x,y)*pas).rgb*(x == 0 ? 2. : 1.)*(y == 0 ? 2. : 1.); gl_FragColor = vec4(s/16., 1.); }`;
  const FINIR = `varying vec2 vU; uniform sampler2D image, doux, lueur; uniform float force, eclair, temps, couleur, loin; ${PROF} uniform vec2 net, champ, vent; uniform vec4 jour; uniform vec3 ombre, clair, dore; uniform mat4 lieu; uniform sampler2D nuees; uniform float voile, feuilles, ondes, marche, expose;
    float nuage(vec3 p){ vec2 q = (p.xz + vec2(p.y*.6, p.y*.35))*.03; return smoothstep(.47, .66, texture2D(nuees, q + vent).r*.68 + texture2D(nuees, q*2.3 - vent.yx).r*.32); }
    float taches(vec3 p){ vec2 q = floor((p.xz + vec2(p.y*.6, p.y*.35))*27.)/27., b = vec2(sin(marche*.31), cos(marche*.23))*.004; return smoothstep(.485, .55, texture2D(nuees, q*.083 + b).r*.45 + texture2D(nuees, q*.21 - b.yx).r*.55); }
    float filets(vec3 p){ vec2 q = mod(floor((p.xz + vec2(p.y*.5, p.y*.3))*27.)/27.*1.9, 6.28318)-250., i = q; float c = 1., t = marche*.5+23.; for (int n = 1; n < 5; n++){ float k = t*(1.-3.5/float(n)); i = q + vec2(cos(k-i.x)+sin(k+i.y), sin(k-i.y)+cos(k+i.x)); c += 1./length(vec2(q.x/(sin(i.x+k)/.005), q.y/(cos(i.y+k)/.005))); } c = 1.17-pow(c/4., 1.4); return clamp(pow(abs(c), 8.), 0., 1.); }
    float trame(vec2 q){ vec2 a = mod(q, 4.), b = floor(a * .5); a = mod(a, 2.); return (mod(a.x * 2. + a.y * 3., 4.) * 4. + mod(b.x * 2. + b.y * 3., 4.)) / 16.; }
    float soleil(float z){ vec2 q = floor(vU*vec2(853., 480.)), v = ((q+.5)/vec2(853., 480.)-jour.xy)*vec2(1.78, 1.); float r = length(v), a = atan(v.x, -v.y), b = sin(a*19.+temps*.05)*.5+sin(a*31.-temps*.035+1.7)*.32+sin(a*7.+.6)*.4;
      float s = smoothstep(-.1, 1.1, b)*(1.-smoothstep(.15, 1.15, r))*jour.w*.42+exp(-r*2.7)*jour.z*.5; s *= mix(.45, 1., smoothstep(9., 32., z)); return floor(s*40.+trame(q))/40.; }
    vec3 rouler(vec3 c){ vec3 h = max(c-.72, 0.); return min(c, .72) + .28*(1.-exp(-h/.42)); }
    void main(){ vec4 d = texture2D(doux, vU); float z = dist(vU), f = z > plans.y*.97 ? 0. : clamp((abs(z-net.x)-net.y)/(z > net.x ? loin : 4.), 0., 1.);
      vec3 brut = texture2D(image, vU).rgb; float occ = 1.; vec3 c = mix(brut*occ, d.rgb, smoothstep(.02, .22, f));
      c *= mix(expose, 1., smoothstep(22., 42., z));
      if (z < plans.y*.97 && voile + feuilles + ondes > 0.) { vec3 p = (lieu*vec4((vU*2.-1.)*champ*z, -z, 1.)).xyz; if (voile > 0.) c *= 1.-nuage(p)*voile*vec3(1.08, 1., .82);
        if (feuilles > 0.) c *= mix(vec3(1.), mix(vec3(.6, .67, .78), vec3(1.06)+dore*.52, taches(p)), feuilles); if (ondes > 0.) c *= vec3(1.-ondes*.2)+dore*filets(p)*ondes*4.; }
      c += texture2D(lueur, vU).rgb*force; if (jour.z + jour.w > 0.) c += dore*soleil(z); c = rouler(c*1.02);
      float l = dot(c, vec3(.3, .59, .11)); c = mix(c*ombre, c*clair, smoothstep(.05, .75, l)); c = mix(vec3(l), c, couleur);
      vec2 q = vU-.5; c *= 1.-dot(q, q)*.62; c += eclair;
      c = mix(c*12.92, 1.055*pow(max(c, vec3(.0031308)), vec3(1./2.4))-.055, step(.0031308, c));
      c += (fract(sin(dot(gl_FragCoord.xy+temps, vec2(12.9898, 78.233)))*43758.5)-.5)/160.; gl_FragColor = vec4(c, 1.); }`;

  const NUEES = 128, VENT = [0.0046, 0.0017]; // NUEES : cote de l'image des nuages, qui se repete ; VENT : tours de cette image par seconde
  let nuees = null;
  /** Des taches douces, sans couture : l'ombre des nuages. Une seule image pour tout le jeu. */
  function nuer() {
    const l = [[701, 4, 0.5], [702, 9, 0.32], [703, 19, 0.18]].map(([g, n, p]) => [X.bruit(g, n), p]), d = new Uint8Array(NUEES * NUEES * 4); for (let y = 0; y < NUEES; y++) for (let x = 0; x < NUEES; x++) { const v = l.reduce((s, [b, p]) => s + b(x / NUEES, y / NUEES) * p, 0); d.fill(Math.round(Math.max(0, Math.min(1, v)) * 255), (y * NUEES + x) * 4, (y * NUEES + x) * 4 + 4); }
    const t = new T.DataTexture(d, NUEES, NUEES); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }

  const TOUR = 3600; // en secondes : apres quoi la lumiere qui bouge reprend au debut
  const TIRAGE = { ombre: [0.95, 0.98, 1.08], clair: [1.04, 1.01, 0.95], couleur: 1.1, lueur: 0.42, loin: 15, rais: 0, halo: 0, ou: [0.5, 1.1], dore: '#ffffff', feuilles: 0, ondes: 0, expose: 1 }; // expose : combien on ouvre l'oeil, sauf sur le lointain ; feuilles : le soleil qui passe entre les feuilles, au sol, de 0 a 1 ; ondes : la lumiere qui danse sous l'eau ; ombre, clair : ce qu'on ajoute aux ombres et aux lumieres ; couleur : 1, les vraies ; lueur : ce qui deborde des lampes ; loin : en cases, la distance ou le lointain est tout a fait flou
  function creer(moteur, l, h, soigne) {
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new T.Scene(), ecran = new T.Mesh(new T.PlaneGeometry(2, 2)); ecran.frustumCulled = false; scene.add(ecran);
    const demi = (k) => new T.WebGLRenderTarget(Math.max(2, Math.round(l / k)), Math.max(2, Math.round(h / k)), { type: T.HalfFloatType, depthBuffer: false });
    const brut = new T.WebGLRenderTarget(l, h, { type: T.HalfFloatType, samples: soigne ? 4 : 0, depthTexture: new T.DepthTexture(l, h) }), prepare = demi(2), flou = demi(2), pyramide = [4, 8, 16, 32].map(demi), remonte = [4, 8, 16].map(demi);
    const passe = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
    const plans = new T.Vector2(), net = new T.Vector2(14, 3), v2 = () => new T.Vector2();
    const P = {
      preparer: passe(PREPARER, { image: brut.texture, prof: brut.depthTexture, plans, champ: v2(), net, loin: TIRAGE.loin }), flou: passe(FLOU, { image: prepare.texture, pas: new T.Vector2(2 / l, 2 / h), rayon: soigne ? 8 : 6 }), reduire: passe(REDUIRE, { image: null, pas: v2(), seuil: 0 }), agrandir: passe(AGRANDIR, { image: null, pas: v2() }),
      finir: passe(FINIR, { image: brut.texture, doux: flou.texture, lueur: remonte[0].texture, prof: brut.depthTexture, plans, net, force: 0.42, eclair: 0, temps: 0, ombre: new T.Vector3(...TIRAGE.ombre), clair: new T.Vector3(...TIRAGE.clair), couleur: TIRAGE.couleur, loin: TIRAGE.loin, jour: new T.Vector4(), dore: new T.Color('#ffffff'), champ: v2(), vent: v2(), lieu: new T.Matrix4(), nuees: nuees = nuees || nuer(), voile: 0, feuilles: 0, ondes: 0, marche: 0, expose: 1 }),
    };
    P.agrandir.blending = T.AdditiveBlending; P.agrandir.transparent = true;
    const tracer = (m, cible) => { ecran.material = m; moteur.setRenderTarget(cible); moteur.render(scene, camera); };

    function lueurs() {
      let source = prepare; pyramide.forEach((c, i) => { P.reduire.uniforms.image.value = source.texture; P.reduire.uniforms.pas.value.set(1 / source.width, 1 / source.height); P.reduire.uniforms.seuil.value = i ? 0 : 1.02; tracer(P.reduire, c); source = c; });
      for (let i = 2; i >= 0; i--) { const cible = remonte[i], bas = i === 2 ? pyramide[3] : remonte[i + 1]; P.reduire.uniforms.image.value = pyramide[i].texture; P.reduire.uniforms.seuil.value = 0; P.reduire.uniforms.pas.value.set(0, 0); tracer(P.reduire, cible); const garde = moteur.autoClear; moteur.autoClear = false; P.agrandir.uniforms.image.value = bas.texture; P.agrandir.uniforms.pas.value.set(1 / bas.width, 1 / bas.height); tracer(P.agrandir, cible); moteur.autoClear = garde; }
    }
    /** Tous les traitements, sauf celui qui arrive a l'ecran. */
    const traiter = () => { tracer(P.preparer, prepare); tracer(P.flou, flou); lueurs(); };
    /** Les reglages d'un lieu. rais, halo : ce qui deborde du soleil ; ou : sa place, de 0 a 1, souvent hors de l'image ; dore : sa couleur. */
    function tirer({ ombre, clair, couleur, lueur, loin, rais, halo, ou, dore, feuilles, ondes, expose }) { const f = P.finir.uniforms; f.expose.value = expose; f.feuilles.value = feuilles; f.ondes.value = ondes; f.loin.value = P.preparer.uniforms.loin.value = loin; f.ombre.value.set(...ombre); f.clair.value.set(...clair); f.couleur.value = couleur; f.force.value = lueur; f.jour.value.set(ou[0], ou[1], halo, rais); f.dore.value.set(dore); }
    /** Dessine la scene avec tous les traitements. muet : tout sauf la derniere etape, celle qui arrive a l'ecran. nuages : force de leur ombre au sol, 0 sous un toit ou la nuit. tirage : ce qui change des reglages ordinaires. */
    function rendre(monde, oeil, { distance, marge, eclair, temps, nuages = 0, tirage = null, muet = false }) {
      tirer({ ...TIRAGE, ...tirage });
      plans.set(oeil.near, oeil.far); net.set(distance, marge); const th = Math.tan(oeil.fov * Math.PI / 360); P.preparer.uniforms.champ.value.set(th * oeil.aspect, th); P.finir.uniforms.eclair.value = eclair; P.finir.uniforms.temps.value = temps % 97; P.finir.uniforms.marche.value = temps % TOUR;
      const f = P.finir.uniforms; f.voile.value = nuages; f.champ.value.set(th * oeil.aspect, th); f.vent.value.set((temps * VENT[0]) % 1, (temps * VENT[1]) % 1); oeil.updateMatrixWorld(); f.lieu.value.copy(oeil.matrixWorld);
      moteur.setRenderTarget(brut); moteur.render(monde, oeil); traiter(); if (!muet) tracer(P.finir, null);
    }
    /** Compile a l'avance les effets de `monde`, pour la cible ou ils seront dessines. */
    const compiler = (monde, oeil, lieu = null) => { moteur.setRenderTarget(brut); return moteur.compileAsync(monde, oeil, lieu); }; // lieu : la scene dont les lampes comptent, quand monde n'est qu'un echantillon
    /** Pour qui prepare une scene d'avance : la cible ou elle se dessine, et chaque traitement avec la sienne. */
    const coulisses = { cible: brut, traiter, passes: Object.values(P).map((m) => ({ objet: Object.create(ecran, { material: { value: m } }), scene, camera, cible: m === P.finir ? null : prepare })) };
    const liberer = () => { [brut, prepare, flou, ...pyramide, ...remonte].forEach((c) => c.dispose()); brut.depthTexture.dispose(); Object.values(P).forEach((m) => m.dispose()); ecran.geometry.dispose(); };
    return { rendre, compiler, coulisses, liberer };
  }
  return { creer };
})(THREE, TEXTURES);
