// Construit une ile en relief : blocs textures, mer, ciel peint, accessoires et lumieres.
var DECOR3D = (function (T, X, K, AMBIANCES, NAVIRE3D) {
  'use strict';

  const ZONE = { x0: -15, x1: 15, z0: -8, z1: 7 }, MARCHE = 0.5, MER = -1.35, MARE = -0.17, FOND = -11.8, ROULIS = 0.011; // MARE : surface de l'eau dans un trou de l'arene
  const COULEUR = (hex) => new T.Color(hex), plat = () => K.geo('dessusCase', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; });

  // --- relief ----------------------------------------------------------------
  /** Cases d'eau de l'arene, en blocs : celles ou l'on tombe, et celles que des planches enjambent. */
  const trousDe = (terrain) => new Set(Object.keys(terrain).filter((c) => terrain[c] === 'mer' || terrain[c] === 'passerelle').map((c) => { const [x, y] = c.split(',').map(Number); return (x - 4) + ',' + (y - 2); }));
  const ENTRE_COQUES = new Set([-1, 0].flatMap((i) => [-2, -1, 0, 1].map((j) => i + ',' + j)));
  /** Deux ponts bord a bord, la mer tout autour et entre les deux. */
  const reliefNavires = (trous) => { const vides = trous.size ? trous : ENTRE_COQUES; return (i, j) => (j < -2 || j > 1 || vides.has(i + ',' + j) ? null : 0); };
  /** Hauteur du bloc (i, j), ou null dans la mer. L'arene occupe i de -4 a 3 et j de -2 a 1. */
  function carteRelief(graine, trous) {
    const n = X.bruit(graine + 3, 7), m = X.bruit(graine + 9, 5);
    return (i, j) => {
      const dx = Math.max(0, i > 0 ? i - 3 : -4 - i), dz = j < -2 ? -2 - j : j > 1 ? j - 1 : 0, u = ((i + 40) % 28) / 28, v = ((j + 40) % 28) / 28;
      if (!dx && !dz) return trous.has(i + ',' + j) ? null : 0;
      const cote = 7.6 + n(u, 0.3) * 3.4 - (j < -4 ? (-4 - j) * 1.1 : 0); if (dx > cote || j < -5 - m(u, 0.6) * 2.6 || j > 5) return null;
      if (j >= 2) return dx < 2 && j === 2 ? 0 : -MARCHE * Math.min(2, Math.floor((j - 1) / 2 + n(u, v) * 0.7));
      if (dx <= 1 && dz <= 1) return 0;
      const pente = dx * 0.34 + dz * 0.12 + (n(u, v) - 0.45) * 1.3 - (dx < 3 ? 0.55 : 0);
      return MARCHE * Math.max(0, Math.min(4, Math.round(pente)));
    };
  }

  /** Taches de couleur continues d'un bloc a l'autre, calees sur les pixels du sol. */
  function tacher(m) {
    if (m.userData.tache) return m; m.userData.tache = true; m.customProgramCacheKey = () => 'sol';
    m.onBeforeCompile = (s) => {
      s.vertexShader = 'varying vec3 vSol;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vSol = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;\n#else\n vSol = (modelMatrix * vec4(position, 1.)).xyz;\n#endif');
      s.fragmentShader = 'varying vec3 vSol; float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n vec2 qs = floor(vSol.xz*16.)/16.; float ts = floor((ns(qs*.55+9.)*.65 + ns(qs*1.7)*.35)*6.)/6.; diffuseColor.rgb *= mix(vec3(.80,.82,.90), vec3(1.10,1.08,1.02), ts);');
    }; return m;
  }

  function materiauxBloc(a, biome) {
    const cote = (coiffe) => K.matiere(`${biome}cote${coiffe}`, () => (a.coque ? X.bordage(a.cote, 11) : X.flanc(a.cote, 11, coiffe ? a.dessus : null, a.brique))), dessous = K.couleur(a.cote[0]);
    const pile = (dessus, bord) => [bord, bord, dessus, dessous, bord, bord];
    return {
      dessus: [0, 1, 2].map((v) => pile(tacher(K.matiere(`${biome}dessus${v}`, () => X.MOTIFS[a.sol](a.dessus, 100, 40 + v * 7))), cote(!a.brique))),
      dalle: [0, 1, 2].map((v) => pile(K.matiere(`${biome}dalle${v}`, () => X.dalle(a.dalle, 200 + v * 5, a.bois)), cote(false))), profond: pile(dessous, cote(false)),
    };
  }

  /** Regroupe les blocs identiques pour les dessiner d'un coup. */
  function instancier(liste, materiaux, alea, ecart = 0.03) {
    const g = K.geo('blocsol', () => new T.BoxGeometry(1, MARCHE, 1)), im = new T.InstancedMesh(g, materiaux, liste.length), m = new T.Matrix4(), c = new T.Color();
    liste.forEach((b, k) => { im.setMatrixAt(k, m.makeTranslation(b.x, b.y, b.z)); const ton = b.ton * (1 - ecart + alea() * ecart * 2); im.setColorAt(k, c.setRGB(ton, ton, ton)); });
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
  }

  function construireSol(a, biome, h, alea) {
    const lots = { dessus: [[], [], []], dalle: [[], [], []], profond: [] }, g = new T.Group(), M = materiauxBloc(a, biome);
    for (let i = ZONE.x0; i < ZONE.x1; i++) for (let j = ZONE.z0; j < ZONE.z1; j++) {
      const y = h(i, j); if (y === null) continue;
      const arene = i >= -4 && i <= 3 && j >= -2 && j <= 1, voisins = [h(i - 1, j), h(i + 1, j), h(i, j - 1), h(i, j + 1)], creux = voisins.filter((v) => v !== null && v > y).length, bas = Math.min(...voisins.map((v) => (v === null ? -2.5 : v)), h(i, j + 1) === null ? -2.5 : y);
      const b = { x: i + 0.5, z: j + 0.5, ton: 1 - creux * 0.09 }, v = Math.floor(alea() * 3);
      (arene ? lots.dalle : lots.dessus)[v].push({ ...b, y: y - MARCHE / 2 });
      for (let p = y - MARCHE; p > bas - 0.01; p -= MARCHE) lots.profond.push({ ...b, y: p - MARCHE / 2, ton: Math.max(0.55, 0.95 - (y - p) * 0.12) });
    }
    ['dessus', 'dalle'].forEach((k) => lots[k].forEach((l, v) => { if (l.length) g.add(instancier(l, M[k][v], alea, k === 'dalle' ? 0.05 : 0.012)); })); if (lots.profond.length) g.add(instancier(lots.profond, M.profond, alea));
    return g;
  }

  // --- mer -------------------------------------------------------------------
  /** Image du rivage : blanc pres de la terre, noir au large. */
  const distanceBlocs = (h) => {
    const vues = new Map(), pleine = (i, j) => { const cle = i * 512 + j; let v = vues.get(cle); if (v === undefined) { v = h(i, j) !== null; vues.set(cle, v); } return v; }; // chaque case sert a des centaines de points
    return (wx, wz) => { const i0 = Math.floor(wx), j0 = Math.floor(wz); let d = 2; for (let i = i0 - 2; i <= i0 + 2; i++) { const a = Math.max(i - wx, 0, wx - i - 1); if (a >= d) continue; for (let j = j0 - 2; j <= j0 + 2; j++) { const b = Math.max(j - wz, 0, wz - j - 1); if (b < d && pleine(i, j)) d = Math.min(d, Math.hypot(a, b)); } } return d; };
  };
  /** cadre : { x, z, l, p } en blocs, e : pixels par bloc. */
  function rivage(distance, cadre, e) {
    const l = cadre.l * e, p = cadre.p * e, toile = X.creerToile(l, p), c = toile.getContext('2d'), im = c.createImageData(l, p);
    for (let y = 0; y < p; y++) for (let x = 0; x < l; x++) {
      const d = Math.min(2, distance(x / e + cadre.x, y / e + cadre.z)), k = (y * l + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.round(255 * (1 - d / 2)); im.data[k + 3] = 255;
    }
    c.putImageData(im, 0, 0); const t = new T.CanvasTexture(toile); t.flipY = false; return t;
  }

  const EAU_V = 'varying vec3 vM; varying float vP; void main(){ vec4 m = modelMatrix * vec4(position,1.); vM = m.xyz; vec4 v = viewMatrix * m; vP = -v.z; gl_Position = projectionMatrix * v; }';
  // Un pixel de mer vaut un pixel de sol, 1/32 de case, et davantage au loin. Du dessous au dessus : la houle, les rides, le haut-fond, les vagues qui vont au bord, l'ecume, les eclats.
  const EAU_F = `uniform float temps, lave, soleilX, grain; uniform vec3 c0, c1, c2, c3, brume; uniform vec2 brumeZ; uniform vec4 cadre; uniform sampler2D rive; uniform vec3 astre, dore, ombre; uniform float reflet, miroir; varying vec3 vM; varying float vP;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float berge(vec2 p){ return step(.93, texture2D(rive, (p - cadre.xy) / cadre.zw).r); }
    float trame(vec2 q){ vec2 a = mod(q, 4.), b = floor(a * .5); a = mod(a, 2.); return (mod(a.x * 2. + a.y * 3., 4.) * 4. + mod(b.x * 2. + b.y * 3., 4.)) / 16. - .47; }
    void main(){
      vec2 fin = fwidth(vM.xz); float pas = exp2(clamp(ceil(log2(max(fin.x, fin.y) * .8)), -5., -1.)); vec2 q = floor(vM.xz / pas), p = (q + .5) * pas; float t = temps * mix(1., .45, lave), g = trame(q); vec2 o = p * grain;
      float houle = n(o*vec2(.34, .9) + vec2(t*.16, t*.09)) * .62 + n(o*vec2(1.1, 2.9) + vec2(-t*.24, t*.15)) * .38, k = houle + g * .13;
      vec3 c = mix(c0, c1, k < .34 ? 0. : k < .47 ? .4 : k < .6 ? .75 : 1.); if (k > .71) c = mix(c1, c2, .4);
      vec2 w = o*vec2(1.15, 2.7) + vec2(t*.2, -t*.12); w += (n(o*1.6 + t*.17) - .5) * 1.1; float ride = abs(n(w) - .5), force = n(o*vec2(.5, .8) - t*.1);
      c = mix(c, c2, step(ride, .05) * step(.42, force) * .7); c = mix(c, c3, step(ride, .018) * step(.64, force) * .75);
      float d = texture2D(rive, (p - cadre.xy) / cadre.zw).r, bord = d + sin(t*.8 + n(o*.6) * 5.) * .045 + (n(o*3.6 + vec2(t*.3, -t*.2)) - .5) * .16;
      c = mix(c, c2, smoothstep(.2, .95, d + g*.12) * .5); c = mix(c, c3, step(fract((d + (n(o*2.1 - t*.15) - .5) * .16)*2.4 - t*.2), .1) * step(.4, d) * step(.45, n(o*2.3 + 7.)) * .8); c = mix(c, c3, step(.93, bord));
      if (miroir > 0.) { vec2 s = vec2((n(vec2(o.x*1.3, o.y*5.) + t*.35) - .5) * .5, 0.); float m = berge(p + s - vec2(0., .5)) * .34 + berge(p + s*1.4 - vec2(0., 1.1)) * .3 + berge(p + s*1.8 - vec2(0., 1.9)) * .22 + berge(p + s*2.2 - vec2(0., 2.8)) * .14; c = mix(c, ombre, floor(clamp(m + g*.16, 0., 1.) * 4. + .5) * .25 * miroir * step(d, .9)); }
      vec2 e = floor(p * 18.); float eclat = step(.972, h(e + floor(t * 3.))) * smoothstep(5.5, 0., abs(p.x - soleilX)) * step(.45, k); c += c3 * eclat * 2.2;
      if (reflet > 0.) { vec2 r = vec2(n(o*vec2(2.6, 8.) + t*.5), n(o*vec2(3.1, 7.2) + vec2(19., 7.) - t*.43)) - .5; vec3 v = reflect(normalize(vec3(p.x, vM.y, p.y) - cameraPosition), normalize(vec3(r.x*.36, 1., r.y*.5))); float s = pow(max(dot(v, astre), 0.), 90.) * reflet * (.55 + houle) + g*.12; c = mix(c, dore, step(.34, s)*.38); c = mix(c, dore*1.25, step(.72, s)*.9); }
      c *= mix(1., 1.1 + houle * 1.5, lave);
      gl_FragColor = vec4(mix(c, brume, smoothstep(brumeZ.x, brumeZ.y, vP) * .85), 1.); }`;
  const AUTOUR = { x: -20, z: -13, l: 40, p: 26 }, ARENE = { x: -4, z: -2, l: 8, p: 4 };
  const HAUTEUR = 0.3; // le soleil se brise la ou l'oeil le retrouve : ici, vers le haut de l'image, au loin
  /** D'ou vient le reflet du soleil. astre : { x } : sa place dans le tableau du lointain, de 0 a 1. */
  const versAstre = (astre) => new T.Vector3(((astre && astre.x !== undefined ? astre.x : 0.7) - 0.5) * 1.5, HAUTEUR, -1).normalize();
  function matiereEau(a, distance, cadre, e, grain = 1, astre = null) { // sans grain, tout le calcul des vagues serait vide, et l'eau brillerait en blanc
    const u = { grain: { value: grain }, ombre: { value: COULEUR(a.eau[0]).multiplyScalar(0.62) }, miroir: { value: a.lave ? 0 : 0.6 }, // miroir : la rive qui se reflete au pied des cotes
      cadre: { value: new T.Vector4(cadre.x, cadre.z, cadre.l, cadre.p) }, temps: { value: 0 }, lave: { value: a.lave ? 1 : 0 }, soleilX: { value: (a.astre[1] - 0.5) * 30 }, brume: { value: COULEUR(a.brume[0]) }, brumeZ: { value: new T.Vector2(a.brume[1], a.brume[2]) }, rive: { value: rivage(distance, cadre, e) }, astre: { value: versAstre(astre) }, dore: { value: COULEUR((astre && astre.route) || a.soleil[0]) }, reflet: { value: astre && !a.lave ? (astre.reflet === undefined ? 1 : astre.reflet) : 0 } };
    a.eau.forEach((c, i) => { u['c' + i] = { value: COULEUR(c) }; });
    return new T.ShaderMaterial({ uniforms: u, vertexShader: EAU_V, fragmentShader: EAU_F });
  }
  /** cadre : la zone ou l'on dessine le rivage, a e points par unite ; grain : plus il est grand, plus les vagues sont petites ; taille : celle de l'eau, centree en z. Par defaut, celles d'une arene. */
  function construireMer(a, distance, { cadre = AUTOUR, l = 60, p = 36, z = FOND + 18, niveau = MER, e = 4, grain = 1, astre = null } = {}) {
    const m = new T.Mesh(new T.PlaneGeometry(l, p), matiereEau(a, distance, cadre, e, grain, astre)); m.rotation.x = -Math.PI / 2; m.position.set(0, niveau, z); return m;
  }
  /** Une mer de nuages, vue par un trou d'une case, ne serait qu'une tache blanche qui brille : on lui rend sa profondeur. */
  const PALE = 0.7, CREUX = [[0, 0.62], [0, 0.8], [1, 0.9], [2, 0.95]]; // clarte a partir de laquelle l'eau est faite de nuages ; pour chaque ton : lequel reprendre, et ce qu'on en garde
  const enCreux = (eau) => { const [r, v, b] = X.rvb(eau[0]); return (r * 0.3 + v * 0.59 + b * 0.11) / 255 < PALE ? eau : CREUX.map(([i, k]) => '#' + X.rvb(eau[i]).map((n) => Math.round(n * k).toString(16).padStart(2, '0')).join('')); };
  /** Eau qui affleure dans les trous de l'arene. Une seule matiere pour toutes les cases, ou null s'il n'y en a pas. */
  function construireMares(a, h, trous) {
    if (!trous.size || a.navire) return null; const g = new T.Group(), loin = distanceBlocs(h), m = matiereEau({ ...a, eau: enCreux(a.eau) }, (x, z) => loin(x, z) * 5, ARENE, 16);
    trous.forEach((c) => { const [i, j] = c.split(',').map(Number), q = new T.Mesh(plat(), m); q.position.set(i + 0.5, MARE, j + 0.5); g.add(q); }); g.userData = { matiere: m }; return g;
  }

  // --- ciel ------------------------------------------------------------------
  function nuage(c, d, x, y, l, teintes) {
    const boules = Array.from({ length: 7 }, (_, i) => [x + (i / 6 - 0.5) * l, y - Math.sin(i / 6 * 3.14) * l * 0.13 * (0.6 + d() * 0.8), l * (0.07 + d() * 0.075)]);
    [2, 1, 0].forEach((k) => boules.forEach(([bx, by, r]) => { c.fillStyle = teintes[k]; for (let yy = -r; yy < r * 0.55; yy++) { const w = Math.sqrt(Math.max(0, r * r - yy * yy)) * (1 - k * 0.02), dec = (2 - k) * r * 0.2; if (yy - dec > r * 0.5 - (2 - k) * r * 0.42) continue; c.fillRect(Math.round(bx - w - dec * 0.4), Math.round(by + yy - dec), Math.round(w * 2 * (1 - (2 - k) * 0.12)), 1); } }));
  }
  function peindreCiel(a, graine) {
    const l = 512, h = 150, d = X.des(graine + 77), lisse = X.peindre(l, h, a.voute.flatMap((c, i) => { const s = a.voute[i + 1]; if (!s) return [c]; const A = X.rvb(c), B = X.rvb(s); return [0, 1, 2, 3].map((k) => '#' + A.map((v, q) => Math.round(v + (B[q] - v) * k / 4).toString(16).padStart(2, '0')).join('')); }), (u, v) => v, 1), c = lisse.getContext('2d');
    if (a.etoiles) for (let i = 0; i < 90; i++) { c.fillStyle = d() > 0.8 ? '#ffffff' : '#aab4e0'; c.fillRect(Math.floor(d() * l), Math.floor(d() * h * 0.55), 1, 1); }
    if (a.spirale) for (let b = 0; b < 3; b++) for (let i = 0; i < 520; i++) { const t = i / 520, ang = t * 7.5 + b * 2.09, r = 14 + t * 210, x = l * a.astre[1] + Math.cos(ang) * r, y = h * a.astre[2] + Math.sin(ang) * r * 0.24; c.fillStyle = a.nuages[i % 3 ? 1 : 0]; c.globalAlpha = 0.65 * (1 - t * 0.6); c.fillRect(Math.round(x), Math.round(y), 5 + Math.round(t * 16), 1 + Math.round(t * 3)); }
    c.globalAlpha = 1; for (let i = 0; i < 11; i++) nuage(c, d, d() * l, h * (0.3 + d() * 0.52), 40 + d() * 74, a.nuages); return lisse;
  }
  function peindreLointain(a, graine) {
    const n = X.bruit(graine + 21, 9), m = X.bruit(graine + 22, 31), f = X.rvb(a.loin), clair = '#' + f.map((v) => Math.min(255, v + 22).toString(16).padStart(2, '0')).join('');
    return X.sprite(512, 60, (c) => { for (let x = 0; x < 512; x++) { const u = x / 512, k = n(u, 0.4), y = Math.max(0, k - 0.42) * 74 + (k > 0.42 ? m(u, 0.2) * 7 : 0); if (y < 1) continue; c.fillStyle = a.loin; c.fillRect(x, 60 - Math.round(y), 1, 60); c.fillStyle = clair; c.fillRect(x, 60 - Math.round(y), 1, m(u, 0.8) > 0.5 ? 3 : 1); } });
  }
  function construireCiel(a, graine) {
    const g = new T.Group(), plan = (l, h, map, z, y, plus) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map, fog: false, ...plus })); m.position.set(0, y + h / 2, z); g.add(m); return m; };
    const pixel = (toile) => { const t = new T.CanvasTexture(toile); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; };
    plan(44, 12.9, pixel(peindreCiel(a, graine)), FOND - 0.6, MER - 0.4);
    const r = a.astre[3] * 0.09, astre = new T.Mesh(new T.CircleGeometry(r, 14), new T.MeshBasicMaterial({ color: COULEUR(a.astre[0]).multiplyScalar(2.6), fog: false })); astre.position.set((a.astre[1] - 0.5) * 30, MER + 1.4 + (1 - a.astre[2]) * 6, FOND - 0.5); g.add(astre);
    const loin = plan(44, 3.3, pixel(peindreLointain(a, graine)), FOND - 0.1, MER - 0.05, { alphaTest: 0.5 }); g.userData = { loin }; return g;
  }

  // --- accessoires -----------------------------------------------------------
  function garnir(a, h, alea) {
    const g = new T.Group(), lampes = [], poser = (o, x, y, z, tourne) => { o.position.x += x; o.position.y += y; o.position.z += z; if (tourne) o.rotation.y += tourne; g.add(o); return o; }, derniers = new Map(), tirer = (l) => { let k = Math.floor(alea() * l.length); if (derniers.get(l) === k) k = (k + 1) % l.length; derniers.set(l, k); return l[k](Math.floor(alea() * 6)); };
    const pris = new Set(), libre = (i, j, r) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (pris.has(i + x + ',' + (j + z))) return false; return true; };
    for (let j = ZONE.z0; j < ZONE.z1; j++) for (let i = ZONE.x0; i < ZONE.x1; i++) {
      const y = h(i, j), dx = Math.max(0, i > 0 ? i - 3 : -4 - i); if (y === null || (dx <= 1 && j >= -3 && j <= 2) || (j > 2 && dx < 3)) continue;
      const x = i + 0.5, z = j + 0.5, t = alea(), arriere = j <= -4 || (dx >= 4 && j < 1), gene = j <= -3 && dx < 1;
      if (arriere && !gene && t < 0.36 && libre(i, j, 1)) { pris.add(i + ',' + j); poser(tirer(a.props.grand), x, y, z); }
      else if (t < 0.13 && libre(i, j, 1) && j < 3) { pris.add(i + ',' + j); poser(tirer(a.props.moyen), x, y, z); }
      else if (t > 0.72 && libre(i, j, 0)) poser(tirer(a.props.petit), x + (alea() - 0.5) * 0.5, y, z + (alea() - 0.5) * 0.5);
    }
    [[-5.5, -2.5], [4.6, -2.5], [-5.5, 2.4]].slice(0, a.lampes || 0).forEach(([x, z]) => { const l = K.lanterne(), y = h(Math.floor(x), Math.floor(z)) || 0; poser(l, x, y, z); const [lx, ly, lz] = l.userData.lampe; lampes.push([x + lx, y + ly, z + lz]); });
    return { groupe: g, lampes };
  }

  /** Rayons de soleil : de grands voiles lumineux, tres doux. */
  function rayons(a) {
    const g = new T.Group(); if (!a.rayons) return g;
    const f = 'varying vec2 vU; uniform vec3 c; uniform float f, temps, k; void main(){ float b = smoothstep(0.,.35,vU.x)*smoothstep(1.,.65,vU.x)*smoothstep(0.,.5,vU.y); gl_FragColor = vec4(c, b*f*(.7+.3*sin(temps*.6+k))); }';
    [[-5, -3.4, 1.5], [-1.4, -4.2, 1], [2.6, -3.7, 1.9], [6, -4.4, 1.2]].forEach(([x, z, l], k) => { const m = new T.Mesh(new T.PlaneGeometry(l, 9), new T.ShaderMaterial({ uniforms: { c: { value: COULEUR(a.soleil[0]) }, f: { value: a.rayons * 0.3 }, temps: { value: 0 }, k: { value: k * 2 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: f, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(x, 3, z); m.rotation.z = -0.5; g.add(m); }); return g;
  }

  /** Objets de terrain poses sur l'arene. */
  function construireTerrain(terrain, a, biome, famille) {
    const g = new T.Group(), M = materiauxBloc(a, biome); g.userData.lampes = []; g.userData.bornes = [];
    Object.entries(terrain).forEach(([cle, type], n) => {
      const [x, y] = cle.split(',').map(Number), wx = x - 3.5, wz = y - 1.5; let o = null;
      if (type === 'bloc') o = OBSTACLES3D.bloc(famille, n);
      if (type === 'baril') o = K.baril();
      if (type === 'borne') { o = K.borne(); g.userData.bornes.push({ x, y, drapeau: o.userData.drapeau }); o.position.set(-0.36, 0, -0.34); }
      if (type === 'abri') { o = K.groupe(OBSTACLES3D.abri(famille, n)); o.position.z = 0.42; }
      if (type === 'hauteur') { o = new T.Mesh(K.geo('estrade', () => new T.BoxGeometry(0.96, 0.32, 0.96)), M.dalle[n % 3]); o.position.y = 0.16; o.castShadow = o.receiveShadow = true; o = K.groupe(o); const c = new T.Mesh(plat(), K.materiau('chevron', () => new T.MeshBasicMaterial({ map: X.texture('chevron', X.chevron, { repete: false }), transparent: true, opacity: 0.55, depthWrite: false }))); c.position.y = 0.33; o.add(c); }
      if (type === 'piege') { o = new T.Mesh(plat(), K.materiau('braises', () => new T.MeshLambertMaterial({ map: X.texture('braises', () => X.braises(false)), emissiveMap: X.texture('braisesL', () => X.braises(true)), emissive: '#ffffff', emissiveIntensity: 1.35 }))); o.position.y = 0.012; o = K.groupe(o); g.userData.lampes.push([wx, 0.45, wz]); }
      if (type === 'eau') { o = new T.Mesh(plat(), K.materiau('flots', () => new T.MeshLambertMaterial({ map: X.texture('flots', () => X.flots(false)), emissiveMap: X.texture('flotsL', () => X.flots(true)), emissive: '#ffffff', emissiveIntensity: 1 }))); o.position.y = 0.014; o = K.groupe(o); }
      if (type === 'glace') { o = new T.Mesh(plat(), K.materiau('glace', () => new T.MeshLambertMaterial({ map: X.texture('glace', X.glace), emissive: '#9fdcf5', emissiveIntensity: 0.16 }))); o.position.y = 0.013; o.scale.setScalar(0.97); o.receiveShadow = true; o = K.groupe(o); }
      if (type === 'canon' || type === 'affut') { o = K.canon(type === 'affut'); if (x > 3) o.rotation.y = Math.PI; }
      if (type === 'passerelle') o = K.passerelle();
      if (o) { o.position.x += wx; o.position.z += wz; g.add(o); }
    }); return g;
  }

  function lumieres(a) {
    const [c, f, p] = a.soleil, s = new T.DirectionalLight(c, f), g = new T.Group(); s.position.set(...p).multiplyScalar(1.6); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 2.2;
    Object.assign(s.shadow.camera, { left: -13, right: 13, top: 10, bottom: -9, near: 1, far: 32 }); g.add(s, s.target, new T.HemisphereLight(a.ciel[0], a.ciel[1], a.ciel[2])); return { groupe: g, soleil: s };
  }

  /** Monte le decor complet. terrain : celui du combat, pour creuser les cases de mer. livrees : couleurs des deux navires. Renvoie la scene et `animer(secondes)`. */
  function construire(biome, graine, { terrain = {}, livrees = null } = {}) {
    const a = AMBIANCES[biome], alea = X.des(graine), trous = trousDe(terrain), h = a.navire ? reliefNavires(trous) : carteRelief(graine, trous), scene = new T.Scene(), loin = distanceBlocs(h), mer = construireMer(a, a.navire ? (x, z) => loin(x, z) * 2.6 : loin), // pres des coques, un mince filet d'ecume
      mares = construireMares(a, h, trous), ciel = construireCiel(a, graine), { groupe, lampes } = a.navire ? { groupe: NAVIRE3D.greer(livrees), lampes: [] } : garnir(a, h, alea), voiles = rayons(a), jour = lumieres(a), horizon = K.groupe(mer, ciel);
    scene.fog = new T.Fog(a.brume[0], a.brume[1], a.brume[2]); scene.background = COULEUR(a.voute[0]); scene.add(jour.groupe, construireSol(a, biome, h, alea), horizon, groupe, voiles); if (mares) scene.add(mares);
    const plantes = groupe.children.filter((m) => m.isMesh && m.geometry.type === 'PlaneGeometry');
    const eaux = mares ? [mer.material, mares.userData.matiere] : [mer.material];
    const animer = (t, calme) => { const tt = calme ? 0 : t; eaux.forEach((m) => { m.uniforms.temps.value = tt; }); if (a.navire) { horizon.rotation.z = Math.sin(tt * 0.62) * ROULIS; horizon.position.y = Math.sin(tt * 0.83) * 0.07; } // le pont ne bouge pas : c'est la mer qui penche
      voiles.children.forEach((m) => { m.material.uniforms.temps.value = tt; }); if (!calme) plantes.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + p.position.x * 0.7 + i) * 0.022; }); ciel.userData.loin.position.x = Math.sin(tt * 0.02) * 0.4; };
    const liberer = () => { scene.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); }); [mer, ...ciel.children, ...voiles.children].forEach((m) => { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); eaux.forEach((m) => { m.uniforms.rive.value.dispose(); m.dispose(); }); };
    return { scene, ambiance: a, lampes, hauteur: h, soleil: jour.soleil, animer, liberer };
  }

  return { construire, trousDe, construireTerrain, construireMer, construireMares, construireCiel, lumieres, materiauxBloc, instancier, tacher, FOND, MER, MARE, MARCHE };
})(THREE, TEXTURES, KIT, AMBIANCES, NAVIRE3D);
