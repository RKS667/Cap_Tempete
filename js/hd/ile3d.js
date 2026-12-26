// Ile a explorer, en relief : meme matiere que les arenes, mais dessinee d'apres un plan.
var ILE3D = (function (T, X, K, DECOR3D, AMBIANCES) {
  'use strict';

  const { MARCHE, MER } = DECOR3D, LARGE = 30, HAUT = 18, LAMPE = 3.45;
  const HAUTEURS = { '#': 1, '^': 3 }; // en marches
  const versX = (x) => x - LARGE / 2 + 0.5, versZ = (y) => y - HAUT / 2 + 0.5;

  // --- sol ------------------------------------------------------------------------
  function construireSol(plan, a, biome, alea) {
    const M = DECOR3D.materiauxBloc(a, biome), lots = { dessus: [[], [], []], dalle: [[], [], []], profond: [] }, g = new T.Group();
    const h = (x, y) => { const c = (plan[y] || '')[x]; return !c || c === '~' || c === '=' || c === 'D' ? null : (HAUTEURS[c] || 0) * MARCHE; };
    plan.forEach((ligne, y) => [...ligne].forEach((c, x) => {
      const haut = h(x, y); if (haut === null) return; const autour = [h(x - 1, y), h(x + 1, y), h(x, y + 1)], bas = Math.min(...autour.map((v) => (v === null ? -2 : v)), haut), creux = [h(x - 1, y), h(x + 1, y), h(x, y - 1)].filter((v) => v !== null && v > haut).length;
      const b = { x: versX(x), z: versZ(y), ton: 1 - creux * 0.08 }; lots[c === '_' ? 'dalle' : 'dessus'][Math.floor(alea() * 3)].push({ ...b, y: haut - MARCHE / 2 });
      for (let p = haut - MARCHE; p > bas - 0.01; p -= MARCHE) lots.profond.push({ ...b, y: p - MARCHE / 2, ton: Math.max(0.6, 0.95 - (haut - p) * 0.1) });
    }));
    ['dessus', 'dalle'].forEach((k) => lots[k].forEach((l, v) => { if (l.length) g.add(DECOR3D.instancier(l, M[k][v], alea, k === 'dalle' ? 0.05 : 0.012)); })); if (lots.profond.length) g.add(DECOR3D.instancier(lots.profond, M.profond, alea)); return g;
  }

  const distanceTerre = (plan) => (wx, wz) => {
    const cx = Math.floor(wx + LARGE / 2), cy = Math.floor(wz + HAUT / 2); let d = 2;
    for (let x = cx - 2; x <= cx + 2; x++) for (let y = cy - 2; y <= cy + 2; y++) { const c = (plan[y] || '')[x]; if (c && !'~=D'.includes(c)) d = Math.min(d, Math.hypot(Math.max(x - LARGE / 2 - wx, 0, wx - (x - LARGE / 2) - 1), Math.max(y - HAUT / 2 - wz, 0, wz - (y - HAUT / 2) - 1))); }
    return d;
  };

  // --- vegetation et objets du plan ---------------------------------------------------
  function garnir(plan, a, alea) {
    const g = new T.Group(), grands = [], tirer = (l) => l[Math.floor(alea() * l.length)](Math.floor(alea() * 5));
    plan.forEach((ligne, y) => [...ligne].forEach((c, x) => {
      const o = c === 'T' ? tirer(a.props.grand) : c === 'm' ? tirer(a.props.moyen) : c === ',' ? tirer(a.props.petit) : c === '=' ? ponton() : c === '^' && alea() < 0.18 ? tirer(a.props.petit) : null; if (!o) return;
      o.position.x += versX(x) + (c === ',' ? (alea() - 0.5) * 0.4 : 0); o.position.z += versZ(y) - (c === ',' ? 0.25 : 0); if (c === '^') o.position.y += HAUTEURS['^'] * MARCHE; g.add(o); if (c === 'T') grands.push(o);
    }));
    return { groupe: g, grands };
  }
  const planches = () => K.matiere('bois', () => X.MOTIFS.planche(['#3f2a20', '#5d4029', '#7d5836', '#a07747', '#c09a62'], 6));
  const ponton = () => K.groupe(K.bloc(0.98, 0.1, 0.98, planches(), 0, -0.1, 0), K.bloc(0.12, 1.3, 0.12, planches(), -0.38, -1.4, 0.38), K.bloc(0.12, 1.3, 0.12, planches(), 0.38, -1.4, 0.38));

  const laiton = () => K.couleur('#c98f3a'), braise = () => K.lueur('#ff9a40', 2.4);
  /** Petit phare trapu : socle, fut a deux bandes, galerie, lanterne et toit. */
  function phare(a) {
    const mur = K.matiere('pharemur', () => X.MOTIFS.roche(['#8d8377', '#b3a897', '#d6cbb6', '#efe6d2'], 21)), bande = K.couleur('#2f6f73'), fer = K.couleur('#2a2430'), verre = new T.Mesh(K.geo('lanternephare', () => new T.CylinderGeometry(0.24, 0.24, 0.5, 8)), new T.MeshBasicMaterial({ color: '#25303a' }));
    const fut = (r1, r2, h, y, m) => { const q = new T.Mesh(K.geo(`fut${r1},${r2},${h}`, () => new T.CylinderGeometry(r1, r2, h, 10)), m); q.position.y = y + h / 2; q.castShadow = q.receiveShadow = true; return q; };
    verre.position.y = LAMPE; const q = K.groupe(fut(0.62, 0.72, 0.5, 0, mur), fut(0.46, 0.56, 1.1, 0.5, mur), fut(0.42, 0.46, 0.5, 1.6, bande), fut(0.36, 0.42, 0.9, 2.1, mur), fut(0.56, 0.5, 0.14, 3, fer), verre, fut(0.04, 0.4, 0.42, 3.7, bande), K.bloc(0.34, 0.6, 0.08, fer, 0, 0, 0.66));
    const rayon = new T.Mesh(K.geo('faisceau', () => { const p = new T.PlaneGeometry(9, 1.5); p.translate(4.5, 0, 0); return p; }), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(a.lave ? '#ffd9a0' : '#fff0c0') } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform vec3 c; void main(){ float l = abs(vU.y-.5)*2., b = smoothstep(.12+vU.x*.88, 0., l); gl_FragColor = vec4(c*1.3, b*(1.-vU.x)*.5); }' }));
    rayon.position.y = LAMPE; rayon.visible = false; q.add(rayon); q.userData = { allumer: (oui) => { verre.material.color.set(oui ? '#ffe2a0' : '#25303a').multiplyScalar(oui ? 3 : 1); rayon.visible = oui; }, tourner: (t) => { rayon.rotation.y = t * 0.5; }, liberer: () => { verre.material.dispose(); rayon.material.dispose(); } }; return q;
  }
  const ACAJOU = ['#4a2418', '#71361f', '#9a4f2a', '#bf7038', '#dd9a50'], REFLET = { rythme: 0.38, part: 0.24 }, OUVERT = -1.3; // le reflet d'un coffre ferme : combien de fois par seconde, et pendant quelle part du temps ; l'angle du couvercle ouvert : pas plus, il traverserait ce qui est derriere
  /** Un demi-cylindre couche, pour le couvercle bombe et ses ferrures. */
  const voute = (l, r, m) => { const q = new T.Mesh(K.geo(`voute${l},${r}`, () => { const c = new T.CylinderGeometry(r, r, l, 10, 1, false, 0, Math.PI); c.rotateZ(Math.PI / 2); c.scale(1, 0.8, 1); return c; }), m); q.castShadow = q.receiveShadow = true; return q; };
  function reflet() { const q = K.panneau('refletcoffre', 17, 17, (c) => { c.fillStyle = '#ffffff'; c.fillRect(8, 0, 1, 17); c.fillRect(0, 8, 17, 1); c.fillRect(7, 4, 3, 9); c.fillRect(4, 7, 9, 3); }); q.material = K.materiau('refletlum', () => new T.MeshBasicMaterial({ map: q.material.map, alphaTest: 0.5, color: new T.Color('#fff2b8').multiplyScalar(2.2) })); q.castShadow = false; q.visible = false; q.userData.sansPhoto = true; return q; }
  /** Coffre d'acajou ferre de laiton, au couvercle bombe. Ferme, il jette un reflet de temps en temps. */
  function coffre() {
    const b = K.matiere('acajou', () => X.MOTIFS.planche(ACAJOU, 9)), ferrure = laiton(), creux = K.couleur('#1c120e'), etoile = reflet(), L = 0.84, P = 0.52, H = 0.36, or = K.couleur('#e8b23c');
    const caisse = K.groupe(K.bloc(L, H, P, b), ...[-0.3, 0.3].map((x) => K.bloc(0.09, H + 0.01, P + 0.03, ferrure, x)), K.bloc(L + 0.03, 0.05, P + 0.04, ferrure), K.bloc(L - 0.1, 0.012, P - 0.1, creux, 0, H)), dessus = K.groupe(voute(L, P / 2, b), ...[-0.3, 0.3].map((x) => { const v = voute(0.09, P / 2 + 0.02, ferrure); v.position.x = x; return v; }), K.bloc(L, 0.02, P, creux, 0, -0.012), K.bloc(0.17, 0.2, 0.05, or, 0, -0.1, P / 2), K.bloc(0.045, 0.08, 0.02, creux, 0, -0.05, P / 2 + 0.03)), toit = K.groupe(dessus);
    dessus.position.z = P / 2; toit.position.set(0, H + 0.012, -P / 2); etoile.position.set(0.26, 0.3, P / 2 + 0.06); const q = K.groupe(caisse, toit, etoile); let ferme = true;
    q.userData = { ouvrir: (oui) => { ferme = !oui; toit.rotation.x = oui ? OUVERT : 0; if (oui) etoile.visible = false; }, tourner: (t) => { const k = (t * REFLET.rythme + 0.5) % 1 / REFLET.part; etoile.visible = ferme && t > 0 && k < 1; if (etoile.visible) etoile.scale.setScalar(Math.max(0.05, Math.sin(k * Math.PI))); } }; return q;
  }
  function feu() { const b = planches(), q = K.groupe(...[0, 1.05, 2.1].map((r) => { const m = K.bloc(0.66, 0.1, 0.1, b); m.rotation.y = r; return m; })), f = K.panneau('flamme', 20, 26, (c) => { [['#ff7a2e', 9, 24], ['#ffb347', 6, 17], ['#fff0a8', 3, 10]].forEach(([t, l, h]) => { c.fillStyle = t; for (let y = 0; y < h; y++) { const w = l * Math.sin(Math.min(1, (1 - y / h) * 1.2) * 1.7); c.fillRect(Math.round(10 - w), 25 - y, Math.round(w * 2), 1); } }); }); f.material = K.materiau('flammelum', () => new T.MeshBasicMaterial({ map: f.material.map, alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(1.7) })); f.castShadow = false; f.position.y = 0.06; q.add(f); q.userData = { flamme: f }; return q; }
  /** Un rideau de ronces : des tiges qui s'enroulent, des epines claires, quelques fleurs. */
  const rideau = (g) => K.panneau('ronces' + g, 52, 46, (c) => {
    const d = X.des(71 + g * 13); for (let k = 0; k < 13; k++) { let x = 3 + d() * 46, y = 45, a = -1.57 + (d() - 0.5) * 1.1; const r = [['#2a1730', '#4a2648'], ['#3f2146', '#6b3a62'], ['#57305a', '#8c5480']][k % 3], tour = (d() - 0.5) * 0.12; for (let i = 0; i < 48; i++) { a += (d() - 0.5) * 0.5 + tour; x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.05; if (y > 44) break; c.fillStyle = r[0]; c.fillRect(Math.round(x), Math.round(y), 4, 4); c.fillStyle = r[1]; c.fillRect(Math.round(x), Math.round(y), 2, 2); if (i % 6 === 3) { c.fillStyle = '#e2bcd0'; c.fillRect(Math.round(x) + (i % 4 ? 4 : -2), Math.round(y) - 1, 2, 1); } } }
    for (let k = 0; k < 4; k++) { const x = 6 + d() * 38, y = 10 + d() * 24; c.fillStyle = '#d8496a'; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5); c.fillStyle = '#ffc2cc'; c.fillRect(x, y, 1, 1); }
  }, 0.95);
  function ronces() { return K.groupe(...[-0.24, 0.02, 0.26].map((z, i) => { const q = rideau(i); q.position.z = z; q.position.x = (i - 1) * 0.07; return q; })); }
  function grille() { const f = K.couleur('#4a4652'), sombre = K.couleur('#2c2934'), XS = [-0.4, -0.2, 0, 0.2, 0.4], pointe = (x) => { const m = new T.Mesh(K.geo('pointegrille', () => new T.ConeGeometry(0.065, 0.18, 4)), f); m.position.set(x, 1.2, 0); m.castShadow = true; return m; }; return K.groupe(...XS.map((x) => K.bloc(0.07, 1.12, 0.07, f, x)), ...XS.map(pointe), K.bloc(1, 0.1, 0.1, sombre, 0, 0.14), K.bloc(1, 0.1, 0.1, sombre, 0, 0.88), K.bloc(0.24, 0.26, 0.14, laiton(), 0, 0.42, 0.05), K.bloc(0.05, 0.1, 0.02, sombre, 0, 0.5, 0.13)); }
  function pupitre() { const b = planches(), page = K.bloc(0.46, 0.04, 0.34, K.couleur('#f1e5c9'), 0, 0.68, 0.02); page.rotation.x = 0.4; return K.groupe(K.bloc(0.12, 0.66, 0.12, b), K.bloc(0.54, 0.06, 0.4, b, 0, 0.62), page); }
  function croix() { return K.panneau('croixsable', 26, 14, (c) => { c.fillStyle = '#a8321c'; for (let i = 0; i < 12; i++) { c.fillRect(2 + i * 2, 1 + i, 3, 2); c.fillRect(23 - i * 2, 1 + i, 3, 2); } }); }
  function barqueAncree() { const q = BARQUES3D.voilier(); q.position.y = MER + 0.08; return q; }
  const tonneauHuile = () => { const q = K.groupe(K.tonneau()), s = K.bloc(0.14, 0.14, 0.02, braise(), 0, 0.25, 0.22); q.add(s); q.scale.setScalar(1.25); return q; };
  const OBJETS = { bateau: barqueAncree, phare, pavillon: () => DRAPEAUX3D.pavillon(), coffre, feu, carnet: pupitre, huile: tonneauHuile, cachette: croix };
  const OBSTACLES = { R: () => K.rocher(['#5b5048', '#7a6d60', '#9a8b79', '#bcae98'], 3, 1.25), V: ronces, S: grille };

  /**
   * Monte l'ile. objets : ceux du plan qui ne sont pas des personnages.
   * Renvoie la scene, les lampes, les objets poses, et de quoi suivre le joueur.
   */
  function construire(ile, objets, graine) {
    const { plan, biome } = ile, a = AMBIANCES[biome], alea = X.des(graine), scene = new T.Scene(), poses = new Map(), mer = DECOR3D.construireMer(a, distanceTerre(plan)), ciel = DECOR3D.construireCiel(a, graine), jour = DECOR3D.lumieres(a), { groupe: decor, grands } = garnir(plan, a, alea);
    scene.fog = new T.Fog(a.brume[0], a.brume[1] + 2, a.brume[2] + 8); scene.background = new T.Color(a.voute[0]); ciel.scale.x = 1.35; scene.add(jour.groupe, construireSol(plan, a, biome, alea), mer, ciel, decor);
    objets.forEach((o) => { const q = (OBSTACLES[o.lettre] || OBJETS[o.genre])(a); q.position.x += versX(o.x); q.position.z += versZ(o.y); scene.add(q); poses.set(o.cle, q); });
    const plantes = decor.children.filter((m) => m.isMesh && m.geometry.type === 'PlaneGeometry'), base = jour.soleil.position.clone();
    /** Le soleil et le ciel suivent le joueur, pour que ses ombres restent nettes partout. */
    const suivre = (x, z) => { const px = Math.round(x * 4) / 4, pz = Math.round(z * 4) / 4; jour.soleil.position.set(base.x + px, base.y, base.z + pz); jour.soleil.target.position.set(px, 0, pz); ciel.position.x = x * 0.72; };
    const animer = (t, calme) => {
      const tt = calme ? 0 : t; mer.material.uniforms.temps.value = tt; if (!calme) plantes.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + p.position.x * 0.7 + i) * 0.022; });
      poses.forEach((q) => { const u = q.userData; if (u.tourner) u.tourner(tt); });
    };
    const liberer = () => { scene.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); }); [mer, ...ciel.children].forEach((m) => { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); mer.material.uniforms.rive.value.dispose(); poses.forEach((q) => q.userData.liberer && q.userData.liberer()); };
    return { scene, ambiance: a, poses, grands, suivre, animer, liberer };
  }

  /** Un objet de chaque sorte, au milieu d'une ile, pour preparer la carte graphique. */
  const echantillons = () => [...Object.keys(OBSTACLES).map((lettre) => ({ cle: 'o' + lettre, lettre })), ...Object.keys(OBJETS).map((genre) => ({ cle: 'g' + genre, genre }))].map((o) => ({ ...o, x: LARGE / 2, y: HAUT / 2 }));

  return { construire, echantillons, versX, versZ, LAMPE, OBJETS, OBSTACLES, ponton };
})(THREE, TEXTURES, KIT, DECOR3D, AMBIANCES);
