// Elements de decor originaux : constructions en blocs textures, herbes et petites choses en dessins pixel. Les arbres sont dans vegetal3d.js.
var KIT = (function (T, X) {
  'use strict';

  const DENSITE = 40; // pixels de sprite par unite de monde
  const geos = new Map(), mats = new Map();
  const geo = (cle, faire) => { if (!geos.has(cle)) geos.set(cle, faire()); return geos.get(cle); };
  const mat = (cle, faire) => { if (!mats.has(cle)) { const m = faire(); m.name = m.name || cle; mats.set(cle, m); } return mats.get(cle); };
  /** A donner en reglage d'une matiere : le grand parement a prendre quand la surface est trop large pour sa petite image (js/hd/finesse3d.js). */
  const parer = (nom, tons) => ({ userData: { parement: { nom, tons } } }), LATTES = ['#3f2a20', '#5d4029', '#7d5836', '#a07747', '#c09a62'], SOMBRES = ['#241d24', '#372c31', '#4c3d3f', '#65524f'];
  const matiere = (cle, faire, plus = {}) => mat('m' + cle, () => new T.MeshLambertMaterial({ map: X.texture(cle, faire), ...plus }));
  /** Une couleur unie a quand meme du grain : des pixels aussi fins que ceux du sol, poses dans l'espace, sans que le modele ait besoin d'une image. */
  function grainer(m) {
    m.onBeforeCompile = (s) => {
      s.vertexShader = 'varying vec3 vGrain;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGrain = (position - normal * .0107) * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));'); // un peu sous la surface : une face posee juste entre deux pixels scintillerait
      s.fragmentShader = 'varying vec3 vGrain;\nfloat brin(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= .9 + floor((brin(vGrain * 32.) * .5 + brin(vGrain * 11. + 3.7) * .3 + brin(vGrain * 4.3 + 9.1) * .2) * 5.) * .046;');
    };
    m.customProgramCacheKey = () => 'grain'; return m;
  }
  const couleur = (hex) => mat('c' + hex, () => grainer(new T.MeshLambertMaterial({ color: hex })));
  const lueur = (hex, force) => mat('l' + hex + force, () => { const m = new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(force) }); m.userData.lueur = [hex, force]; return m; });
  const TRAMER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // l'ordre des points d'un degrade tramme, sur quatre pixels par quatre
  /** Le modele d'une boule de lumiere, du haut vers le bas : ombree dessous, pour rester ronde a l'oeil. papier : un lampion, plus clair au milieu, cercle de baguettes. */
  const modele = (papier) => X.texture('globe' + papier, () => X.sprite(32, 32, (c) => { const d = X.des(97); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = (y + 0.5) / 32, clair = papier ? 0.6 + 0.46 * Math.sin(Math.PI * v) ** 0.8 : v < 0.3 ? 0.86 + v * 0.5 : 1.02 - (v - 0.3) * 0.62, baguette = papier && y % 5 === 2 ? 0.76 : papier && y % 5 === 3 ? 1.05 : 1, t = Math.min(1, clair * baguette * (d() < 0.06 ? 0.93 : 1)), n = Math.min(12, Math.floor(t * 12 + TRAMER[(y % 4) * 4 + x % 4] / 16)); const g = Math.round(n / 12 * 255); c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(x, y, 1, 1); } }), { repete: false });
  /** Une lumiere ronde, et un lampion de papier. */
  const ronde = (hex, force, papier) => mat('globe' + papier + hex + force, () => new T.MeshBasicMaterial({ map: modele(papier), color: new T.Color(hex).multiplyScalar(force) }));
  const globe = (hex, force) => ronde(hex, force * 1.08, false), papier = (hex, force) => ronde(hex, force * 1.12, true);

  /** Un halo doux, tramme : il s'ajoute a ce qu'il couvre. r : son rayon, en cases ; couche : une nappe de lumiere sur le sol, sinon un disque tourne vers nous. anneau : une onde, vide au milieu. */
  function halo(r, hex, force = 1, { couche = false, anneau = false } = {}) {
    const sorte = anneau ? 'onde' : 'halo', map = X.texture(sorte, () => { const toile = X.creerToile(64, 64), c = toile.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32, v = anneau ? Math.max(0, 1 - Math.abs(d - 0.86) * 9) * 0.8 : Math.max(0, 1 - d) ** 1.9, n = Math.floor(v * 7 + TRAMER[(y & 3) * 4 + (x & 3)] / 16) / 7; if (n > 0) { c.fillStyle = `rgba(255,255,255,${n})`; c.fillRect(x, y, 1, 1); } } return toile; }, { repete: false });
    const m = new T.Mesh(geo('halo', () => new T.PlaneGeometry(2, 2)), mat(sorte + hex + force, () => new T.MeshBasicMaterial({ map, color: new T.Color(hex).multiplyScalar(force), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }))); m.scale.setScalar(r); m.rotation.x = couche ? -Math.PI / 2 : -0.4; m.castShadow = m.receiveShadow = false; return m;
  }

  // --- briques ---------------------------------------------------------------
  function bloc(l, h, p, materiau, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo(`b${l},${h},${p}`, () => new T.BoxGeometry(l, h, p)), materiau); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; return m;
  }
  const groupe = (...enfants) => { const g = new T.Group(); g.add(...enfants); return g; };

  /** Plan vertical portant un dessin pixel, pied en (0, 0, 0), eclaire comme le sol. */
  function panneau(cle, l, h, dessin, echelle = 1) {
    const map = X.texture(cle, () => X.sprite(l, h, dessin), { repete: false });
    const g = geo(`p${l},${h}`, () => { const q = new T.PlaneGeometry(l / DENSITE, h / DENSITE); q.translate(0, h / DENSITE / 2, 0); const n = q.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.8, 0.6); return q; });
    const m = new T.Mesh(g, mat('s' + cle, () => new T.MeshLambertMaterial({ map, alphaTest: 0.5, side: T.DoubleSide })));
    m.scale.setScalar(echelle); m.castShadow = true; return m;
  }

  // --- vegetation ------------------------------------------------------------
  const { arbre, buisson, palmier, sapin, cactus } = VEGETAL3D; // en volume ; les herbes restent des dessins plats
  function herbes(g, rampe) { return panneau('herbes' + g + rampe[1], 24, 14, (c) => { const d = X.des(g * 5 + 2); for (let i = 0; i < 15; i++) { const x = 2 + d() * 20, h = 5 + d() * 9; c.fillStyle = rampe[Math.floor(d() * rampe.length)]; for (let y = 0; y < h; y++) c.fillRect(x + (y / h) ** 2 * (i % 2 ? 3 : -3), 13 - y, 1, 1); } }); }

  // --- pierres ---------------------------------------------------------------
  const { rocher } = PIERRES3D; // taillees par facettes, dans js/hd/pierres3d.js
  function cristal(g) {
    const d = X.des(g * 3 + 8), q = new T.Group(), verre = mat('verre', () => new T.MeshLambertMaterial({ color: '#a9dcf2', emissive: '#2f7fae', emissiveIntensity: 0.55, flatShading: true }));
    for (let i = 0; i < 4; i++) { const h = 0.5 + d() * 0.95, m = new T.Mesh(geo('cone5', () => { const c = new T.ConeGeometry(0.2, 1, 5); c.translate(0, 0.5, 0); return c; }), verre); m.scale.set(0.8 + d() * 0.4, h, 0.8 + d() * 0.4); m.position.set((d() - 0.5) * 0.6, 0, (d() - 0.5) * 0.4); m.rotation.set((d() - 0.5) * 0.5, d() * 3, (d() - 0.5) * 0.6); m.castShadow = true; q.add(m); }
    return q;
  }
  function colonne(rampe, g, h) {
    const p = matiere('fut' + rampe[1], () => X.MOTIFS.roche(rampe, 9)), fut = new T.Mesh(geo('cyl8', () => { const c = new T.CylinderGeometry(0.2, 0.23, 1, 8); c.translate(0, 0.5, 0); return c; }), p);
    fut.scale.y = h; fut.position.y = 0.16; fut.castShadow = fut.receiveShadow = true; const q = groupe(bloc(0.62, 0.16, 0.62, p), fut);
    if (g % 3) q.add(bloc(0.56, 0.14, 0.56, p, 0, h + 0.16)); else fut.rotation.z = 0.06; return q;
  }
  function arche(rampe) { const p = matiere('fut' + rampe[1], () => X.MOTIFS.roche(rampe, 9)); return groupe(bloc(0.5, 2, 0.5, p, -1.1), bloc(0.5, 2.3, 0.5, p, 1.1), bloc(1.5, 0.42, 0.56, p, -0.62, 2), bloc(0.7, 0.42, 0.56, p, 1.05, 2.3)); }

  // --- constructions ---------------------------------------------------------
  function maison(g, l = 2.2, h = 1.5) {
    const crepi = [['#a77c62', '#c79d7c', '#e2c19b', '#f0d8b4'], ['#6d7f93', '#8b9db0', '#aebccb', '#cfd9e2'], ['#9a6a5c', '#b98573', '#d3a48e', '#e7c3ac']][g % 3], toit = [['#4e2430', '#74343c', '#9a4a48', '#bd6656'], ['#23364e', '#345071', '#4b6e93', '#6c90b0'], ['#3b3a2c', '#5a5739', '#7d784a', '#a39c62']][(g + 1) % 3];
    const mur = mat('mur' + g % 3, () => new T.MeshLambertMaterial({ map: X.texture('fac' + g % 3, () => X.facade(crepi, g)), emissiveMap: X.texture('facl', () => X.facade(crepi, g, true)), emissive: '#ffb35a', emissiveIntensity: 1.7 }));
    const q = groupe(bloc(l, h, 1.3, mur)), pan = matiere('toit' + (g + 1) % 3, () => X.tuiles(toit, 3 + g));
    [-1, 1].forEach((s) => { const m = new T.Mesh(geo('pan' + l, () => { const b = new T.BoxGeometry(l + 0.4, 0.09, 1.08), uv = b.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.5); return b; }), pan); m.position.set(0, h + 0.34, s * 0.41); m.rotation.x = s * 0.72; m.castShadow = m.receiveShadow = true; q.add(m); });
    q.add(bloc(0.26, 0.6, 0.26, matiere('brique', () => X.flanc(['#3c2a2c', '#5e3f3d', '#7d5750', '#9d7468'], 4, null, true)), l * 0.3, h + 0.4, -0.2)); return q;
  }
  /** Lampadaire ou lanterne sur pied. Le decor place la lumiere au point `userData.lampe`. */
  function lanterne(h = 1.7) { const fer = couleur('#2a2430'), q = groupe(bloc(0.1, h, 0.1, fer), bloc(0.24, 0.08, 0.24, fer), bloc(0.42, 0.06, 0.06, fer, 0.16, h - 0.08), bloc(0.2, 0.24, 0.2, lueur('#ffc46b', 3.2), 0.32, h - 0.38), bloc(0.26, 0.05, 0.26, fer, 0.32, h - 0.14)); q.userData.lampe = [0.32, h - 0.3, 0.1]; return q; }
  const bois = () => matiere('bois', () => X.MOTIFS.planche(LATTES, 6), parer('planche', LATTES));
  const boisSombre = () => matiere('bois2', () => X.MOTIFS.planche(SOMBRES, 8), parer('planche', SOMBRES));
  function caisse(t = 0.6) { const f = matiere('caisse', () => { const im = X.MOTIFS.planche(['#5a3b22', '#7c5530', '#a0743f', '#c39755'], 12), c = im.getContext('2d'); c.fillStyle = '#5a3b22'; [[0, 0, 32, 4], [0, 28, 32, 4], [0, 0, 4, 32], [28, 0, 4, 32]].forEach((q) => c.fillRect(...q)); c.fillStyle = '#8f6637'; [[1, 1, 30, 1], [1, 29, 30, 1], [1, 1, 1, 30], [29, 1, 1, 30]].forEach((q) => c.fillRect(...q)); return im; }); return bloc(t, t, t, f); }
  function tonneau() { const q = new T.Mesh(geo('ton', () => { const c = new T.CylinderGeometry(0.21, 0.21, 0.56, 10, 3), p = c.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < 0.2) { p.setX(i, p.getX(i) * 1.18); p.setZ(i, p.getZ(i) * 1.18); } c.translate(0, 0.28, 0); return c; }), bois()); q.castShadow = q.receiveShadow = true; return groupe(q, bloc(0.44, 0.04, 0.44, couleur('#3b3438'), 0, 0.12)); }
  /** Baril de poudre : rouge, avec une flamme peinte. */
  function baril() { const q = tonneau(), corps = q.children[0]; corps.material = couleur('#9a3a28'); corps.scale.setScalar(1.12); q.children[1].visible = false; const f = lueur('#ffc94a', 1.5); q.add(bloc(0.12, 0.12, 0.03, f, 0, 0.2, 0.27), bloc(0.06, 0.07, 0.03, f, 0.01, 0.31, 0.27), bloc(0.49, 0.045, 0.49, couleur('#2c3034'), 0, 0.1, 0), bloc(0.44, 0.04, 0.44, couleur('#2c3034'), 0, 0.56, 0), bloc(0.045, 0.1, 0.045, couleur('#d9c69a'), 0, 0.6, 0)); return q; }
  /** Borne a tenir : socle, mat et drapeau. Le drapeau a sa propre matiere, pour changer de couleur (`userData.drapeau`). */
  function borne() { const m = new T.MeshLambertMaterial({ color: '#e9e2cd', emissive: '#e9e2cd', emissiveIntensity: 0.35, side: T.DoubleSide }), fer = couleur('#4a3a2a'), pierre = couleur('#8b9197'), d = new T.Mesh(DRAPEAUX3D.toile(0.5, 0.32), DRAPEAUX3D.onduler(m)); d.position.set(0.02, 0.94, 0); d.castShadow = true; const q = groupe(bloc(0.24, 0.16, 0.24, pierre), bloc(0.05, 1.28, 0.05, fer), d); q.userData.drapeau = d; return q; }
  /** Canon de pont, bouche vers +x. Vide, il pique du nez et sa meche est eteinte. */
  function canon(vide) {
    const fer = couleur(vide ? '#5a6068' : '#343a42'), laiton = couleur('#b98a3a'), b = bois(), tube = (cle, haut, bas, long, x, m) => { const t = new T.Mesh(geo(cle, () => { const c = new T.CylinderGeometry(haut, bas, long, 12); c.rotateZ(-Math.PI / 2); return c; }), m); t.position.x = x; t.castShadow = t.receiveShadow = true; return t; };
    const arme = groupe(tube('tube', 0.105, 0.16, 0.86, 0, fer), tube('bouche', 0.145, 0.145, 0.09, 0.42, fer), tube('ame', 0.075, 0.075, 0.02, 0.47, couleur('#0f1114')), tube('cercle1', 0.15, 0.158, 0.05, -0.2, laiton), tube('cercle2', 0.132, 0.138, 0.05, 0.14, laiton)); arme.position.set(0.03, vide ? 0.35 : 0.4, 0); arme.rotation.z = vide ? -0.24 : 0.08;
    const roue = (x, z) => { const q = new T.Mesh(geo('roue', () => { const c = new T.CylinderGeometry(0.12, 0.12, 0.07, 10); c.rotateX(Math.PI / 2); return c; }), boisSombre()); q.position.set(x, 0.12, z); q.castShadow = true; return q; };
    const g = groupe(bloc(0.66, 0.12, 0.3, b, -0.05, 0.12), bloc(0.36, 0.1, 0.36, b, -0.16, 0.23), roue(-0.28, 0.2), roue(0.2, 0.2), roue(-0.28, -0.2), roue(0.2, -0.2), arme); if (!vide) g.add(bloc(0.03, 0.12, 0.03, couleur('#e8d9ae'), -0.3, 0.52), bloc(0.07, 0.07, 0.07, lueur('#ffc94a', 2.2), -0.3, 0.63)); return g;
  }
  /** Planches jetees au-dessus de l'eau, de gauche a droite, avec une corde pour se tenir. */
  function passerelle() { const b = bois(), f = boisSombre(), q = groupe(bloc(1, 0.05, 0.23, b, 0, -0.055, -0.27), bloc(1, 0.05, 0.23, f, 0, -0.05, -0.02), bloc(1, 0.05, 0.23, b, 0, -0.055, 0.23), bloc(0.09, 0.05, 0.82, f, -0.3, -0.1), bloc(0.09, 0.05, 0.82, f, 0.3, -0.1), bloc(0.05, 0.36, 0.05, f, -0.46, -0.05, -0.42), bloc(1, 0.025, 0.025, couleur('#b79a63'), 0, 0.28, -0.42)); return q; }
  function pileCaisses(g) { const a = caisse(0.56), b = caisse(0.5), c = caisse(0.44); a.position.x = -0.22; b.position.set(0.27, 0.25, 0.08); b.rotation.y = 0.16; c.position.set(-0.08, 0.78, 0); c.rotation.y = 0.3 + g % 3 * 0.2; return groupe(a, b, c); }
  function barricade() { const b = bois(), q = groupe(bloc(0.96, 0.09, 0.06, b, 0, 0.1, 0.03), bloc(0.96, 0.09, 0.06, b, 0, 0.29, 0.03)); [-0.4, -0.2, 0.01, 0.21, 0.41].forEach((x, i) => q.add(bloc(0.15, 0.42 + (i % 2) * 0.07, 0.06, b, x))); return q; }
  const epave = (g) => EPAVES3D.echouee(g); // modelisee dans js/hd/epaves3d.js
  const barque = (g) => BARQUES3D.barque(g); // modelisee dans js/hd/barques3d.js, qui se charge juste apres
  function cloche(g) { const q = groupe(bloc(0.09, 1.9, 0.09, bois()), bloc(0.7, 0.08, 0.08, bois(), 0.28, 1.8)), c = new T.Mesh(geo('cloche', () => new T.CylinderGeometry(0.09, 0.2, 0.3, 8)), mat('laiton', () => new T.MeshLambertMaterial({ color: '#d9a441', emissive: '#6b4310', flatShading: true }))); c.position.set(0.5, 1.5, 0); c.castShadow = true; q.add(c); q.rotation.y = g % 2 ? 0 : 3.14; return q; }

  return { DENSITE, geo, matiere, parer, grainer, couleur, lueur, globe, halo, papier, bloc, groupe, panneau, arbre, buisson, palmier, sapin, cactus, herbes, rocher, cristal, colonne, arche, maison, lanterne, caisse, tonneau, baril, borne, canon, passerelle, pileCaisses, barricade, epave, barque, cloche, bois, boisSombre, materiau: mat };
})(THREE, TEXTURES);
