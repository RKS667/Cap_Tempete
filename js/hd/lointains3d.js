// Ce qui bouge au bout du monde, devant le tableau peint : la nappe de brume qui cache la couture entre le decor et la peinture, les voiles au large, et la fumee qui sort des volcans et des usines.
// Monte par js/hd/horizons3d.js, dans le repere du tableau : l'origine au milieu, en bas ; une unite vaut PAS pixels peints.
var LOINTAINS3D = (function (T, X, AMERS) {
  'use strict';

  // --- la brume -------------------------------------------------------------------------------------------
  // Deux nappes : l'une au pied du tableau, l'autre plus pres, entre les collines d'en face. avance : en unites devant le tableau ; haut : sa hauteur ; fort : ce qu'elle cache au plus epais.
  const NAPPES = [{ avance: 0.4, haut: 3.6, fort: 0.62, cours: 0.05 }, { avance: 3.6, haut: 2.5, fort: 0.3, cours: -0.085 }];
  const LARGE = 0.45; // sans terre en face, la mer se fond deja dans le ciel : a peine un voile
  const NAPPE_V = 'varying vec2 vU; varying float vX; void main(){ vU = uv; vec4 m = modelMatrix * vec4(position, 1.); vX = m.x; gl_Position = projectionMatrix * viewMatrix * m; }';
  const NAPPE_F = `uniform float temps, haut, fort, cours; uniform vec3 ton; varying vec2 vU; varying float vX;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 p = floor(vec2(vX, vU.y * haut) * 27.) / 27.; float t = temps * cours * 6., y = p.y / haut;
      float k = n(vec2(p.x * .3 + t, p.y * .9)) * .62 + n(vec2(p.x * .95 - t * .7, p.y * 2.3 + t * .3)) * .38;
      float a = smoothstep(0., .22, y) * (1. - smoothstep(.34, .98, y - (k - .5) * .5)) * (.62 + k * .6);
      gl_FragColor = vec4(ton, clamp(a * fort, 0., 1.)); }`;
  function brumer(g, l, ton, part) {
    return NAPPES.map(({ avance, haut, fort, cours }) => {
      const m = new T.Mesh(new T.PlaneGeometry(l, haut), new T.ShaderMaterial({ uniforms: { temps: { value: 0 }, haut: { value: haut }, fort: { value: fort * part }, cours: { value: cours }, ton: { value: new T.Color(ton) } }, vertexShader: NAPPE_V, fragmentShader: NAPPE_F, transparent: true, depthWrite: false }));
      m.position.set(0, haut / 2 - 0.25, avance); m.frustumCulled = false; g.add(m); return m;
    });
  }

  // --- les vignettes : de petites images peintes comme les amers --------------------------------------------
  const texture = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t; };
  const VOILIER = { l: 72, h: 52 }, BOUFFEE = 30;
  /** Un voilier vu de loin. brume : la couleur de l'air devant lui ; k : sa taille ; voile : ce que l'air en cache. */
  function voilier(brume, k, voile) {
    const t = X.creerToile(VOILIER.l, VOILIER.h), c = t.getContext('2d'), im = c.createImageData(VOILIER.l, VOILIER.h);
    AMERS.peindre(new Uint32Array(im.data.buffer), [['voile', { x: 0.5, E: k, y: 4, voile }]], { L: VOILIER.l, H: VOILIER.h, LIGNE: VOILIER.h - 2, cote: 1, brume }); c.putImageData(im, 0, 0); return t;
  }
  /** Une bouffee de fumee : des volutes rondes, claires d'un cote. */
  function volute(tons, graine) {
    const d = X.des(graine), r = BOUFFEE / 2, boules = Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + d(), e = i ? r * (0.25 + d() * 0.25) : 0; return [r + Math.cos(a) * e, r + Math.sin(a) * e, r * (i ? 0.3 + d() * 0.18 : 0.5)]; });
    return X.sprite(BOUFFEE, BOUFFEE, (c) => { for (let y = 0; y < BOUFFEE; y++) for (let x = 0; x < BOUFFEE; x++) {
      let z = 0, jour = 0; boules.forEach(([bx, by, q]) => { const u = (x - bx) / q, v = (y - by) / q, s = 1 - u * u - v * v; if (s > z) { z = s; jour = 0.5 - u * 0.3 - v * 0.4; } }); if (z <= 0.04) continue;
      c.fillStyle = tons[Math.max(0, Math.min(tons.length - 1, Math.floor(jour * tons.length + (X.BAYER[(y % 4) * 4 + x % 4] - 0.5) * 0.8)))]; c.fillRect(x, y, 1, 1);
    } });
  }

  // --- les voiles au large ----------------------------------------------------------------------------------
  // [taille, unites par seconde et sens, depart, ce que l'air en cache]
  const VOILES = [[0.55, 0.05, 0.4, 0.4], [0.85, -0.085, 0.6, 0.24], [0.46, 0.036, 0.74, 0.46]];
  const plan = (map, l, h, ordre, plus) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map, fog: false, depthWrite: false, depthTest: false, ...plus })); m.renderOrder = ordre; m.frustumCulled = false; return m; };
  /** Des voiliers entre la mer peinte et la terre d'en face. ligne : la hauteur de l'horizon. */
  function naviguer(g, l, ligne, brume, pas) {
    const flotte = VOILES.map(([k, cours, u, voile]) => { const m = plan(texture(voilier(brume, k, voile)), VOILIER.l / pas, VOILIER.h / pas, -26.5, { alphaTest: 0.5 }); m.scale.x = cours < 0 ? -1 : 1; g.add(m); return { m, cours, u, k }; }), tour = l * 0.9;
    return { figures: flotte.map((v) => v.m), animer: (t, ou) => flotte.forEach(({ m, cours, u, k }, i) => { const x = u * tour + t * cours - ou * 0.05; m.position.set(((x % tour) + tour) % tour - tour / 2, ligne - 0.06 * k + VOILIER.h / pas / 2 - 0.2 + Math.sin(t * 0.7 + i * 2) * 0.012, 0); m.rotation.z = Math.sin(t * 0.5 + i) * 0.02; }) };
  }

  // --- la fumee ---------------------------------------------------------------------------------------------
  // Par amer : d'ou elle sort, dans son repere (pixels) : [x, hauteur, grosseur, ce qu'elle monte] ; ses tons.
  const FUMEES = { volcan: { sorties: [[2, 94, 34, 92]], tons: ['#4c4450', '#746870', '#a89890', '#dcc4ac'] }, usines: { sorties: [[-70, 58, 15, 50], [-38, 74, 15, 62], [2, 62, 15, 50], [40, 80, 15, 62], [74, 56, 15, 50]], tons: ['#3c3440', '#5c5058', '#887874', '#b4a498'] } };
  const BOUFFEES = 6, DUREE = 15; // DUREE : en secondes, d'un bout a l'autre du panache
  function fumer(g, l, ciel, ligne, pas, part) {
    const l2 = (ciel.amers || []).filter(([nom]) => FUMEES[nom]).flatMap(([nom, { x = 0.5, E = 1, y = 0 } = {}], i) => FUMEES[nom].sorties.map(([dx, dy, r, haut], j) => ({ nom, x: x * l + dx * E / pas, y: ligne + (dy * E + y) / pas, r: r * E / pas, haut: haut * E / pas, graine: i * 7 + j })));
    const cartes = {}, carte = (nom, k) => { const c = nom + k; if (!cartes[c]) cartes[c] = texture(volute(FUMEES[nom].tons, k * 31 + 5)); return cartes[c]; };
    const l3 = l2.flatMap((s) => Array.from({ length: BOUFFEES }, (_, k) => { const m = plan(carte(s.nom, k % 3), 1, 1, -25.5, { transparent: true, opacity: 0 }); g.add(m); return { m, s, k }; }));
    return { figures: l3.map((q) => q.m), animer: (t, ou) => l3.forEach(({ m, s, k }) => { const v = (t / DUREE + k / BOUFFEES + s.graine * 0.23) % 1, r = s.r * (0.7 + v * 1.5); m.position.set(s.x - ou * (1 - part) - l / 2 + v * v * s.haut * 0.7, s.y + v * s.haut, 0); m.scale.set(r, r, 1); m.rotation.z = (k % 2 ? 1 : -1) * v * 0.7; m.material.opacity = Math.min(1, v * 6) * (1 - v) ** 0.8 * 0.9; }) };
  }

  /** g : le groupe du tableau ; l : sa largeur ; ligne : la hauteur de l'horizon ; ciel : { mer, desert, amers, brume } ; part : combien la terre peinte suit l'oeil ; pas : pixels par unite. Renvoie { animer(t, ou), figures }. */
  function monter(g, { l, ligne, ciel, ton, part, pas }) {
    const nappes = brumer(g, l, ton, (ciel.terre || []).length ? 1 : LARGE), rien = { figures: [], animer: () => {} }, voiles = ciel.mer !== false && !ciel.desert ? naviguer(g, l, ligne, ciel.brume || ton, pas) : rien, fumees = fumer(g, l, ciel, ligne, pas, part);
    return { figures: [...nappes, ...voiles.figures, ...fumees.figures], animer: (t, ou) => { nappes.forEach((m) => { m.material.uniforms.temps.value = t; }); voiles.animer(t, ou); fumees.animer(t, ou); } };
  }
  return { monter, FUMEES };
})(THREE, TEXTURES, AMERS);
