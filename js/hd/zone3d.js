// Monte une zone ecrite a la main : relief, mer, vegetation, maisons ou piece, meubles, objets et lumieres. Meme interface que ILE3D.
var ZONE3D = (function (T, X, K, DECOR3D, AMBIANCES, SOLS, BATI, MOBILIER, ILE3D, RELIEF3D, VIE3D, PLANS, SEMIS, REPERES, JEUX3D, LOGIS, MOBILIER_BOURGS, REPERES_BOURGS1, REPERES_BOURGS2, REPERES_BOURGS3, REPERES_BOURGS4, REPERES_BOURGS5, REPERES_BOURGS6, REPERES_BOURGS7, REPERES_BOURGS8, REPERES_BOURGS9, REPERES_BOURGS10, REPERES_BOURGS11, REPERES_BOURGS12, REPERES_BOURGS13, REPERES_BOURGS14, REPERES_BOURGS15, REPERES_BOURGS16, REPERES_BOURGS17, REPERES_BOURGS18, REPERES_BOURGS19, REPERES_BOURGS20, REPERES_BOURGS21, REPERES_BOURGS22, REPERES_BOURGS23, REPERES_BOURGS24, REPERES_BOURGS25, REPERES_BOURGS26, REPERES_BOURGS27, REPERES_BOURGS28, REPERES_BOURGS29, REPERES_BOURGS30, REPERES_BOURGS31, REPERES_BOURGS32, REPERES_BOURGS33, REPERES_VILLES, RUES3D, SORTIES3D, TROUVAILLES3D, REPERES_RIRE, PIECES3D, CORRIDA3D, CACHETTES3D, CACHETTES, PIERRES3D, MURS3D, FINESSE3D, MONUMENTS3D) {
  'use strict';

  const { EAU, BORDURE } = RELIEF3D, DEHORS = { jour: 0.2, nuit: 0.42 }, PALEUR = { de: 1.2, perte: 0.75, moins: 0.55, plus: 1.05 }, ECUME = 1.9, MODELES = { ...BATI.MODELES, ...LOGIS.MODELES, ...MOBILIER.MODELES, ...MOBILIER_BOURGS.MODELES, ...REPERES, ...REPERES_BOURGS1, ...REPERES_BOURGS2, ...REPERES_BOURGS3, ...REPERES_BOURGS4, ...REPERES_BOURGS5, ...REPERES_BOURGS6, ...REPERES_BOURGS7, ...REPERES_BOURGS8, ...REPERES_BOURGS9, ...REPERES_BOURGS10, ...REPERES_BOURGS11, ...REPERES_BOURGS12, ...REPERES_BOURGS13, ...REPERES_BOURGS14, ...REPERES_BOURGS15, ...REPERES_BOURGS16, ...REPERES_BOURGS17, ...REPERES_BOURGS18, ...REPERES_BOURGS19, ...REPERES_BOURGS20, ...REPERES_BOURGS21, ...REPERES_BOURGS22, ...REPERES_BOURGS23, ...REPERES_BOURGS24, ...REPERES_BOURGS25, ...REPERES_BOURGS26, ...REPERES_BOURGS27, ...REPERES_BOURGS28, ...REPERES_BOURGS29, ...REPERES_BOURGS30, ...REPERES_BOURGS31, ...REPERES_BOURGS32, ...REPERES_BOURGS33, ...REPERES_VILLES, ...RUES3D.MODELES, ...SORTIES3D.MODELES, ...TROUVAILLES3D, ...REPERES_RIRE, ...PIECES3D, ...CORRIDA3D, ...CACHETTES3D.MODELES, ...JEUX3D }; // DEHORS : part de la force des lampes en plein air, au soleil et la nuit ; PALEUR : un sol clair renvoie plus de lumiere, la lampe y est donc moins forte ; ECUME : plus grand, l'ecume est plus fine
  /** Un modele du jeu, avec des images aussi fines que le sol, quelle que soit sa taille. */
  const batir = (nom, o) => FINESSE3D.affiner(MODELES[nom](o));
  const VENT = { value: 0 }, teintees = new WeakMap(), VARIANTES = 6;
  /** Couleurs d'un lieu : celles de son climat, retouchees par l'ile, a son heure (js/heures.js). nom : sous lequel ranger ses images. */
  function teindre(ile) {
    const climat = ile.interieur || ile.biome, a = AMBIANCES[climat]; if (!ile.teintes && !ile.tenue && !ile.heure) return { nom: climat, a };
    if (!teintees.has(ile)) teintees.set(ile, { nom: ile.teintes ? climat + '_' + (ile.palette || ile.semis) : climat, a: vetir({ ...a, ...ile.teintes, ...ile.heure, sols: { ...a.sols, ...(ile.teintes || {}).sols } }, ile.tenue) }); return teintees.get(ile);
  }
  /** La tenue du lieu (js/tenues.js) : le motif de ses paves, dans ses couleurs a lui, et l'habit de la piece. */
  function vetir(a, tenue) { if (!tenue) return a; const { paves, mousse, mosaiques, murs, habit } = tenue; return { ...a, sols: Object.fromEntries(Object.entries(a.sols).map(([k, [motif, tons, ...plus]]) => [k, [paves[k] || motif, tons, ...plus]])), mousse, mosaiques, murs: murs || a.murs, habit }; }
  /** Un decor du semis de l'ile. genre : 'grand' ou 'moyen' ; v : sa variante. La meme place donne toujours le meme. */
  const semer = (nom, genre, v) => { const l = SEMIS[nom][genre]; return FINESSE3D.affiner(l[v % l.length](v)); }, varianteEn = (x, y) => (((x * 7 + y * 13 + (x * y) % 5) % VARIANTES) + VARIANTES) % VARIANTES;

  // --- fondre : une seule figure par matiere ---------------------------------------------
  /** Regroupe les morceaux immobiles d'un decor : moins de figures a dessiner. */
  function fondre(racine) {
    racine.updateMatrixWorld(true); const lots = new Map(), g = new T.Group();
    racine.traverse((o) => { if (!o.isMesh) return; const cle = o.material.uuid + o.castShadow; if (!lots.has(cle)) lots.set(cle, []); lots.get(cle).push(o); });
    lots.forEach((l) => { const m = new T.Mesh(coudre(l), l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; g.add(m); }); return g;
  }
  /** Toutes les figures en une seule, chacune a sa place dans le monde. Tableaux a leur taille d'avance : un lieu en coud des milliers. */
  function coudre(figures) {
    let points = 0, coins = 0; figures.forEach(({ geometry: g }) => { const n = g.attributes.position.count; points += n; coins += g.index ? g.index.count : n; });
    const pos = new Float32Array(points * 3), nor = new Float32Array(points * 3), uv = new Float32Array(points * 2), idx = points > 65535 ? new Uint32Array(coins) : new Uint16Array(coins), ton = figures.some((o) => o.geometry.attributes.color) ? new Float32Array(points * 3).fill(1) : null; let v = 0, c = 0;
    figures.forEach((o) => {
      const { attributes: a, index } = o.geometry, p = a.position.array, q = a.normal.array, n = a.position.count, e = o.matrixWorld.elements, det = o.matrixWorld.determinant(), miroir = det < 0, sens = miroir ? -1 : 1, f = [[4, 8], [8, 0], [0, 4]].flatMap(([i, j]) => [e[i + 1] * e[j + 2] - e[i + 2] * e[j + 1], e[i + 2] * e[j] - e[i] * e[j + 2], e[i] * e[j + 1] - e[i + 1] * e[j]].map((k) => k * sens)); // f : ce que deviennent les normales, a un facteur pres
      for (let k = 0, i = v * 3; k < n * 3; k += 3, i += 3) {
        const x = p[k], y = p[k + 1], z = p[k + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]), r = q[k], s = q[k + 1], t = q[k + 2], nx = f[0] * r + f[3] * s + f[6] * t, ny = f[1] * r + f[4] * s + f[7] * t, nz = f[2] * r + f[5] * s + f[8] * t, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        pos[i] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; pos[i + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; pos[i + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w; nor[i] = nx / l; nor[i + 1] = ny / l; nor[i + 2] = nz / l;
      }
      if (a.uv) uv.set(a.uv.array.subarray(0, n * 2), v * 2); if (ton && a.color) ton.set(a.color.array.subarray(0, n * 3), v * 3); // une figure unie n'a pas toujours de reperes d'image
      const total = index ? index.count : n, i = index ? index.array : null; for (let k = 0; k < total; k++) { const j = miroir && k % 3 ? k - k % 3 + 3 - k % 3 : k; idx[c + k] = v + (i ? i[j] : j); } v += n; c += total; // une figure en miroir a ses faces retournees : on les remet a l'endroit, sinon elles sont dans le noir
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (ton) g.setAttribute('color', new T.BufferAttribute(ton, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); return g;
  }

  // --- ce qui bouge dans le decor : ailes de moulin, fumees, drapeaux, tetes de tournesol ---------------
  const ESSAIS = [0.3, 1.7]; // deux instants, en secondes : une piece qui bouge n'y est pas au meme endroit
  const toursDe = (q) => { const l = []; q.traverse((o) => { if (o.userData.tourner) l.push(o.userData.tourner); }); return l; };
  /** Sort d'un modele les pieces qui bougent, pour fondre le reste avec le decor. Renvoie { tours, porteurs, cousus } : ce qu'il faut rejouer a chaque image, et ce qu'il faut poser dans la scene. */
  function detacher(q, tours = toursDe(q)) {
    if (!tours.length) return { tours, porteurs: [], cousus: [] };
    const releve = (t) => { tours.forEach((f) => f(t)); const l = new Map(); q.traverse((o) => { o.updateMatrix(); l.set(o, o.matrix.elements.join() + (o.isMesh ? '/' + o.geometry.attributes.position.version : '')); }); return l; }, [a, b] = ESSAIS.map(releve), bouge = (o) => a.get(o) !== b.get(o), mobiles = [], voir = (o) => { if (bouge(o)) mobiles.push(o); else o.children.slice().forEach(voir); };
    voir(q); tours.forEach((f) => f(0)); q.updateMatrixWorld(true); const cousus = [];
    const porteurs = mobiles.filter((o) => o !== q).map((o) => {
      const g = new T.Group(); o.parent.matrixWorld.decompose(g.position, g.quaternion, g.scale); o.removeFromParent(); g.add(o); let seul = !o.isMesh; o.traverse((e) => { if (e !== o && bouge(e)) seul = false; });
      if (seul && o.children.length > 1) { const l = new T.Group(); o.children.slice().forEach((e) => l.add(e)); fondre(l).children.slice().forEach((e) => { cousus.push(e.geometry); o.add(e); }); } return g;
    }); return { tours, porteurs, cousus };
  }

  // --- herbes folles ---------------------------------------------------------------------------
  const CASES_TOUFFE = 8, COTE_TOUFFE = 16;
  /** Huit petits dessins cote a cote : quatre herbes, trois fleurs, une touffe de sable. */
  function imageTouffes(herbe, sable) {
    const FLEURS = [['#e8604c', '#ffc2b0'], ['#f4c84a', '#fff2b8'], ['#b98ae6', '#ecd6ff']];
    return X.sprite(CASES_TOUFFE * COTE_TOUFFE, COTE_TOUFFE, (c) => { for (let k = 0; k < CASES_TOUFFE; k++) { const d = X.des(k * 11 + 5), r = k === 7 ? sable : herbe, x0 = k * COTE_TOUFFE; for (let i = 0; i < 9; i++) { const x = 3 + d() * 10, h = 5 + d() * (k > 3 && k < 7 ? 6 : 8), penche = (d() - 0.5) * 5; for (let y = 0; y < h; y++) { c.fillStyle = r[Math.min(r.length - 1, Math.floor(y / h * r.length))]; c.fillRect(x0 + Math.max(0, Math.min(15, Math.round(x + (y / h) ** 2 * penche))), 15 - y, 1, 1); } } if (k > 3 && k < 7) for (let i = 0; i < 4; i++) { const x = x0 + 2 + Math.floor(d() * 11), y = 2 + Math.floor(d() * 6), [t, clair] = FLEURS[k - 4]; c.fillStyle = t; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.fillStyle = clair; c.fillRect(x, y, 1, 1); } } });
  }
  /** Fait onduler les brins : le pied ne bouge pas. */
  function onduler(m) {
    m.onBeforeCompile = (s) => { s.uniforms.vent = VENT; s.vertexShader = 'uniform float vent;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(vent * 1.7 + position.x * 1.3 + position.z * .8) * .05 * uv.y;'); };
    m.customProgramCacheKey = () => 'herbes'; return m;
  }
  function gazon(R, a, biome, alea) {
    const pos = [], uv = [], nor = [], idx = [], piquer = (x, y, k, taille) => { const X0 = R.versX(x), Z0 = R.versZ(y), h = R.cime(x, y), n = pos.length / 3; [[-0.5, 1], [0.5, 1], [-0.5, 0], [0.5, 0]].forEach(([u, v]) => { pos.push(X0 + u * taille, h - 0.02 + v * taille, Z0); uv.push((k + 0.5 + u) / CASES_TOUFFE, v); nor.push(0, 0.9, 0.44); }); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); };
    for (let y = R.y0; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) {
      const c = R.signe(x, y), vert = a.sols.crete[0] === 'herbe' && c === '^', n = c === ';' ? 4 : c === '"' ? (alea() < 0.4 ? 1 + Math.floor(alea() * 2) : 0) : c === ',' ? 2 : vert && alea() < 0.4 ? 1 : 0; if (R.haut(x, y) === null) continue;
      for (let i = 0; i < n; i++) piquer(x + (alea() - 0.5) * 0.86, y + (alea() - 0.5) * 0.8, c === ',' ? 7 : c === ';' && i ? 4 + Math.floor((alea() * 1.6 + x * 0.7 + y * 0.4) % 3) : Math.floor(alea() * 4), 0.36 + alea() * 0.16);
    }
    if (!idx.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, onduler(new T.MeshLambertMaterial({ map: X.texture('touffes' + biome, () => imageTouffes(a.sols.herbe[1], ['#8a7a42', '#b09a55', '#d6c27c']), { repete: false }), alphaTest: 0.5, side: T.DoubleSide }))); m.receiveShadow = true; m.frustumCulled = false; return m;
  }

  // --- grands decors --------------------------------------------------------------------------------
  const FEUILLAGES = [['#1f4a33', '#2d6238', '#478542', '#76ab4c', '#abd062'], ['#23503a', '#336b3e', '#539147', '#86b84f', '#bfdb6c'], ['#2a4d30', '#437036', '#6a9740', '#97b94c', '#c6d368']];
  /** T et m du plan, puis les collines autour, avec les decors propres a l'ile. */
  const auLoin = (R, x, y) => Boolean(R.rive && R.rive.signe(x, y) && R.rive.nord(x, y));
  /** Les arbres de la rive d'en face, reunis en longs bosquets : une poignee de figures au lieu de mille. Deux bosquets se melent partout, chacun a son heure dans le vent. BOSQUET : la largeur, en cases. */
  const BOSQUET = 18;
  /** Des plantes cousues ensemble, l'origine a leur pied. */
  function gerbe(l, coller) {
    const g = new T.Group(), m = (k) => l.reduce((s, q) => s + q.position[k], 0) / l.length, pied = new T.Vector3(m('x'), Math.min(...l.map((q) => q.position.y)), m('z')); l.forEach((q) => { q.position.sub(pied); g.add(q); }); const b = coller(g); b.position.copy(pied); return b;
  }
  /** Vrai si personne ne peut se tenir derriere cette place, d'ou qu'on la regarde : ce qui y pousse ne cachera jamais quelqu'un. A surveiller, en cases : COTES, de chaque cote ; FOND, derriere elle, ou plus rien n'est assez haut pour cacher. */
  const COTES = 8, FOND = 8, sansDerriere = (R, x, y) => { for (let j = Math.min(y, R.lue.h - 1); j >= Math.max(0, y - FOND); j--) for (let i = Math.max(0, x - COTES); i <= Math.min(R.lue.l - 1, x + COTES); i++) if (PLANS.libre(R.lue, () => true, i, j)) return false; return true; };
  /** Ces plantes-la sont cousues par carres de TAPIS cases, et ne bougent pas : une paroi en porte des centaines. */
  const TAPIS = 40;
  function tapisser(grands, coller) {
    const lots = new Map(); grands.forEach((v) => { const c = [v.g.position.x, v.g.position.z].map((k) => Math.floor(k / TAPIS)).join(','); if (!lots.has(c)) lots.set(c, []); lots.get(c).push(v.g); }); return [...lots.values()].map((l) => gerbe(l, coller));
  }
  function reunir(grands, coller) {
    const lots = new Map(); grands.filter((v) => v.loin).forEach((v) => { const { x, z } = v.g.position, c = Math.floor(x / BOSQUET) + ',' + Math.abs(Math.round(x * 3 + z * 5)) % 2; if (!lots.has(c)) lots.set(c, []); lots.get(c).push(v.g); });
    return [...lots.values()].map((l) => { const b = gerbe(l, coller); b.matrixAutoUpdate = false; b.updateMatrix(); return b; });
  }
  /** Un bosquet penche sans se soulever : les cimes glissent, les pieds restent. */
  const pencher = (b, k) => { b.matrix.makeShear(0, 0, k, 0, 0, 0).setPosition(b.position); b.matrixWorldNeedsUpdate = true; };
  function* planterSemis(R, alea, semis) {
    const l = [], prises = new Set(), places = [], noter = (...x) => places.push(x), poser = (genre, x, y) => { const q = K.groupe(semer(semis, genre, varianteEn(x, y))), loin = auLoin(R, x, y); q.position.set(R.versX(x), R.cime(x, y) || 0, R.versZ(y)); if (loin) { q.scale.setScalar(0.95 + (varianteEn(x, y) % 5) * 0.09); q.rotation.y = x * 1.7 + y; } l.push({ g: q, l: genre === 'grand' ? 2.2 : 1, p: 0, h: genre === 'grand' ? 2.6 : 0.8, ...(loin ? { loin } : sansDerriere(R, x, y) ? { mur: true } : {}) }); };
    R.lue.plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (c === 'T') noter('grand', x, y); else if (c === 'm') noter('moyen', x, y); })); const { foret } = SEMIS[semis];
    if (foret || R.rive) parcourirCollines(R, alea, foret, prises, (x, y, grand) => noter(grand ? 'grand' : 'moyen', x, y)); for (const place of places) { yield; poser(...place); } return l;
  }
  /** Places boisees des falaises, assez loin les unes des autres. Les deux rendus les tirent de la meme facon. */
  function parcourirCollines(R, alea, part, prises, f) { const cache = CACHETTES.masque(R.lue.objets); for (let y = R.y0 + 1; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) { const rive = R.rive && R.rive.signe(x, y), c = R.signe(x, y); if ((c !== '^' && !(rive && c === '"')) || [-1, 0, 1].some((i) => prises.has(x + i + ',' + y) || prises.has(x + i + ',' + (y - 1)))) continue; if (alea() < (rive ? R.rive.part(x, y) : part)) { prises.add(x + ',' + y); const grand = alea() < (rive ? (R.rive.nord(x, y) ? 0.86 : 0) : 0.7); if (!cache(x, y)) f(x, y, grand); } } }
  /** Arbres du plan et de la foret autour ; e : la place que chacun cache derriere lui. */
  function* planter(R, a, alea, semis) {
    if (semis) return yield* planterSemis(R, alea, semis); const l = [], ajouter = (o, x, y, e) => { const q = K.groupe(o); q.position.set(R.versX(x), R.cime(x, y) || 0, R.versZ(y)); l.push({ g: q, ...e, ...(auLoin(R, x, y) ? { loin: true } : sansDerriere(R, x, y) ? { mur: true } : {}) }); }, vert = a.sols.crete[0] === 'herbe', ARBRE = { l: 2.6, p: 0, h: 3 };
    const arbre = (x, y) => { const k = Math.floor(alea() * 5), o = K.arbre(k, FEUILLAGES[(x + y * 3 + 99) % 3]); o.scale.setScalar(0.92 + alea() * 0.22); return o; };
    for (const m of R.lue.meubles) if (m.meuble === 'arbre') { yield; ajouter(arbre(m.x, m.y), m.x, m.y, ARBRE); } for (const [y, ligne] of R.lue.plan.entries()) { yield; [...ligne].forEach((c, x) => { if (c === 'T') ajouter(vert ? K.palmier(Math.floor(alea() * 4)) : K.rocher(a.dessus, x, 1.8), x, y, { l: 2.4, p: 0, h: 3 }); }); }
    if (!vert) return l; const prises = new Set(), cache = CACHETTES.masque(R.lue.objets);
    for (let y = R.y0; y < R.y1; y++) { yield; for (let x = R.x0; x < R.x1; x++) {
      const dans = x >= 0 && y >= 0 && x < R.lue.l && y < R.lue.h, c = R.signe(x, y); if ((dans && c !== '^') || !'^";'.includes(c) || (y >= R.lue.h - 1)) continue; if ([-1, 0, 1].some((i) => prises.has(x + i + ',' + y) || prises.has(x + i + ',' + (y - 1)))) continue;
      if (alea() < (c === '^' ? 0.3 : 0.2)) { prises.add(x + ',' + y); if (!cache(x, y)) ajouter(alea() < 0.75 ? arbre(x, y) : K.buisson(Math.floor(alea() * 4), FEUILLAGES[(x + 50) % 3]), x, y, ARBRE); }
    } }
    return l;
  }

  // --- objets ---------------------------------------------------------------------------------------------
  const centre = (R, o) => [R.versX(o.x) + ((o.l || 1) - 1) / 2, R.versZ(o.y) + ((o.p || 1) - 1) / 2];
  const HAUT_MAISON = 3.1; // la plus petite maison, pour savoir ce qu'elle cache
  const HAUT_CACHETTE = 1.7; // ce que le mur du fond d'une cachette peut cacher derriere lui
  /** Jusqu'ou monte un modele deja en place. */
  const hauteurDe = (g) => { let h = 0; g.updateMatrixWorld(true); g.traverse((m) => { if (!m.isMesh) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); h = Math.max(h, m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).max.y); }); return h; };
  const GRANDE_PIECE = 4, CACHE_QUELQU_UN = 1.4; // cases : a partir de cette taille, une piece de js/garnitures.js palit quand elle cache quelqu'un ; un autre meuble aussi, un etal par exemple, s'il est assez haut pour cacher
  /** Hauteur ou poser un objet : une chaine et une barque a flot sont sur l'eau, une barque tiree au sec est sur sa quille. */
  const altitude = (R, o) => (RADE3D.aFlot(R, o) ? EAU : o.modele === 'chaine' || o.meuble === 'chaine' ? EAU + 0.06 : !BARQUES3D.embarcation(o) ? R.sousPieds(o.x, o.y) : R.haut(o.x, o.y) === null ? EAU + 0.06 : R.sousPieds(o.x, o.y) + BARQUES3D.CALE);
  /** Fleche au sol, vers une autre zone. */
  function fleche(sens) { const m = new T.Mesh(K.geo('dessusCase', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; }), K.materiau('fleche', () => new T.MeshBasicMaterial({ map: X.texture('chevron', X.chevron, { repete: false }), transparent: true, opacity: 0.75, depthWrite: false, color: new T.Color('#fff2c4').multiplyScalar(1.3) }))), q = K.groupe(m); m.position.y = 0.03; m.rotation.y = { nord: 0, sud: Math.PI, est: -Math.PI / 2, ouest: Math.PI / 2 }[sens] || 0; q.userData = { fleche: m }; return q; }
  function murCreux(a) { const q = K.groupe(K.bloc(1, 1.72, 0.96, K.matiere('creux', () => X.MOTIFS.roche(a.cote, 77)))); for (let i = 0; i < 4; i++) q.add(K.bloc(0.03, 0.3 - i * 0.04, 0.02, K.lueur('#8fdcff', 1.1), -0.24 + i * 0.16, 0.36 + i * 0.27, 0.49)); return q; }
  const NEUTRES = ['porte', 'repere'];
  /** Le modele d'un objet du plan, ou null s'il n'y a rien a montrer. */
  function modeler(a, o) {
    if (NEUTRES.includes(o.genre) && !o.modele) return null; if (o.genre === 'coffre' && !o.modele) return CACHETTES3D.coffre(a, o); if (o.genre === 'passage') return fleche(o.sens); if (o.type === 'mur') return murCreux(a);
    const lettre = { rocher: 'R', ronces: 'V', grille: 'S' }[o.type]; if (lettre) return ILE3D.OBSTACLES[lettre](a); if (o.genre === 'bateau') { const q = ILE3D.OBJETS.bateau(a); q.position.y = 0; return q; } const faire = MODELES[o.modele || o.type] || ILE3D.OBJETS[o.genre]; if (!faire) throw new Error(`Objet sans modele : ${o.cle}`); return MONUMENTS3D.nommer(FINESSE3D.affiner(faire(o.modele || o.type ? o : a)), o);
  }

  // --- assemblage ---------------------------------------------------------------------------------------------
  const TEINTE_LAMPE = '#ffb45e', FORCE_LAMPE = 9;
  const clarte = (hex) => { const [r, v, b] = X.rvb(hex); return (0.3 * r + 0.59 * v + 0.11 * b) / 255; };
  /** Part de la force des lampes dans un lieu : selon l'heure, et selon la clarte de son sol. */
  function eclairement(a) {
    const heure = a.dedans || a.ferme ? 1 : BATI.grandJour(a) ? DEHORS.jour : DEHORS.nuit, tons = (a.sols.dalle && !a.dedans ? a.sols.dalle : a.sols.nu)[1], moyenne = tons.reduce((n, c) => n + clarte(c), 0) / tons.length;
    return heure * Math.max(PALEUR.moins, Math.min(PALEUR.plus, PALEUR.de - PALEUR.perte * moyenne));
  }
  /** Points lumineux d'un modele pose. cle : l'objet qui les porte ; selon : il faut encore qu'on l'ait allume. */
  function eclats(q, cle, part) { q.updateMatrixWorld(true); const l = []; q.traverse((o) => { const d = o.userData.lampe; if (d) l.push({ lieu: o.localToWorld(new T.Vector3(d[0], d[1], d[2])).toArray(), teinte: d[3] || TEINTE_LAMPE, force: (d[4] || FORCE_LAMPE) * part, cle, selon: Boolean(o.userData.selon) }); }); return l; }
  /** Une lampe n'eclaire que si l'objet qui la porte est la, et allume quand il peut s'eteindre. */
  const brille = ({ cle, selon }, etats) => { const e = cle && etats[cle]; return !cle || Boolean(e && (selon ? e.allume : e.visible)); };

  /** A faire avant de batir quoi que ce soit dans un lieu : ses pierres et ses vitres suivent son climat et son heure. */
  function preparer(a) { PIERRES3D.climat(a.dedans || a.ferme ? null : a.sols || null); BATI.eclairer(!BATI.grandJour(a)); }
  const RECUL = { mer: 2, terre: -1.5 }, reculDe = (a) => (a.horizon.mer === false ? RECUL.terre : RECUL.mer); // en cases, du bout de la terre au tableau du lointain ; au milieu des terres, il la touche
  /** La mer va jusqu'au pied du tableau du lointain, s'il y en a un ; sinon elle se perd dans la brume. */
  const etendue = (R, a) => { if (!a.horizon) return { p: R.lue.h + 50, z: 0 }; const nord = R.versZ(R.y0) - reculDe(a), sud = R.lue.h / 2 + 25; return { p: sud - nord, z: (nord + sud) / 2 }; };
  const cielDe = (a) => ({ brume: a.brume[0], voute: a.voute, ...a.horizon });
  /** Batit un lieu, morceau par morceau. objets : ceux du plan qui ne sont pas des personnages. */
  function* dresser(ile, objets, graine) { const { a } = teindre(ile), travail = assembler(ile, objets, graine); for (;;) { preparer(a); const p = travail.next(); if (p.done) return p.value; yield; } } // entre deux morceaux, un autre lieu a pu changer le climat des pierres et l'heure des vitres
  const construire = (...x) => X.finir(dresser(...x));
  function* assembler(ile, objets, graine) {
    const lue = PLANS.lire(ile), { nom: biome, a } = teindre(ile), dedans = Boolean(a.dedans); if (a.horizon && !dedans) yield* HORIZONS3D.appreter(cielDe(a));
    const alea = X.des(graine), R = RELIEF3D.relever(lue, graine, dedans, !RELIEF3D.sauvage(a), a.nord); yield; const scene = new T.Scene(), sol = yield* RELIEF3D.dresser(R, a, biome), jour = DECOR3D.lumieres(a), poses = new Map(), fixe = K.groupe(sol.gradins), vifs = [], pendus = [], lampes = [], cheminees = [], part = eclairement(a);
    const fumer = (q) => !ile.sansFumee && q.traverse((o) => { const f = o.userData.fumee, v = f && o.localToWorld(new T.Vector3(...f)).toArray(); if (v && !cheminees.some((w) => Math.hypot(w[0] - v[0], w[2] - v[2]) < 1)) cheminees.push(v); }); // les etats d'un meme objet se partagent une cheminee
    const cousus = [], mouvants = [], coller = (racine) => { const g = fondre(racine); cousus.push(...g.children.map((m) => m.geometry)); return g; }, degager = (q) => { const d = detacher(q); mouvants.push(...d.tours); cousus.push(...d.cousus); return d.porteurs; }; // les formes propres a ce lieu, a rendre en partant
    yield; const distance = dedans ? null : RELIEF3D.distance(R, sol.rive); yield; const mer = dedans ? null : DECOR3D.construireMer(a, (x, z) => distance(x, z) * ECUME, { cadre: { x: R.versX(R.x0) - BORDURE, z: R.versZ(R.y0) - BORDURE, l: R.x1 - R.x0 + BORDURE * 2, p: R.y1 - R.y0 + BORDURE * 2 }, l: lue.l + 60, ...etendue(R, a), niveau: EAU, astre: a.horizon && a.horizon.astre }); yield; const horizon = a.horizon && !dedans ? HORIZONS3D.monter({ ciel: cielDe(a), z: R.versZ(R.y0) - reculDe(a), niveau: EAU, eau: a.eau, brume: a.brume }) : null;
    scene.fog = new T.Fog(a.brume[0], a.brume[1], a.brume[2]); scene.background = new T.Color(a.voute[0]); scene.add(jour.groupe, sol.groupe); if (mer) scene.add(mer); if (horizon) { scene.background = new T.Color(a.brume[0]); scene.add(horizon.groupe); } yield; if (dedans) fixe.add(MURS3D.murer(R, a, biome)); (ile.tapis || []).forEach((t) => { const q = MOBILIER.tapis(t), [x, z] = centre(R, t); q.position.set(x, 0, z); fixe.add(q); });
    yield; const herbes = gazon(R, a, biome, alea); if (herbes) scene.add(herbes); yield; if (!dedans) R.falaises.eboulis().forEach(({ x, y, tour, taille }) => { const q = K.rocher(a.cote, tour, taille); q.position.set(R.versX(x), EAU - 0.12, R.versZ(y)); fixe.add(q); });

    lue.plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (R.signe(x, y) !== '=' ) return; const q = ILE3D.ponton(); q.position.set(R.versX(x), 0, R.versZ(y)); q.rotation.y = R.signe(x - 1, y) === '=' || R.signe(x + 1, y) === '=' ? 0 : Math.PI / 2; fixe.add(q); }));
    const hautes = [], vivants = [], elances = K.groupe(new T.Group()); for (const m of lue.meubles) { if (m.meuble === 'arbre' || m.voile) continue; yield; const q = K.groupe(BARQUES3D.embarcation(m) ? BARQUES3D.ranger(R, m, batir(m.meuble, m)) : batir(m.meuble, m)), [x, z] = centre(R, m); q.position.set(x, altitude(R, m), z); lampes.push(...eclats(q, null, part)); let anime = null, pendu = null; q.traverse((o) => { if (o.userData.flamme) anime = o.userData; if (o.userData.aplomb) pendu = o.userData.aplomb; }); if (pendu) pendus.push(pendu); const flotte = BARQUES3D.embarcation(m) && R.haut(m.x, m.y) === null; if (anime || pendu || flotte) { scene.add(q); vivants.push({ g: q, sol: q.position.y }); mouvants.push(...toursDe(q)); vifs.push({ q, u: anime || {}, base: q.position.y, flotte }); } else if (m.l * m.p >= GRANDE_PIECE && (m.garni || hauteurDe(q) - q.position.y >= CACHE_QUELQU_UN)) { const mobiles = degager(q), g = coller(q); mobiles.forEach((o) => g.add(o)); hautes.push({ g, l: m.l, p: m.p, h: hauteurDe(g) - q.position.y, x, z, y: q.position.y }); } else { const sol = q.position.y; degager(q).forEach((o) => { scene.add(o); vivants.push({ g: o, sol }); }); (hauteurDe(q) - q.position.y < VOILES3D.HAUT ? fixe : elances).add(q); } }
    const plantes = yield* planter(R, a, alea, ile.semis), bosquets = reunir(plantes, coller), grands = plantes.filter((v) => !v.loin && !v.mur).map((v) => ({ ...v, g: gerbe([v.g], coller) })); yield; [...bosquets, ...tapisser(plantes.filter((v) => v.mur), coller)].forEach((g) => scene.add(g)); for (const b of lue.batiments) { yield; const q = batir(b.modele, b), [x, z] = centre(R, b); q.position.set(x, R.haut(b.x, b.y + b.p - 1), z); if (b.loin) { fixe.add(q); continue; } const haut = Math.max(HAUT_MAISON, hauteurDe(q) - q.position.y); lampes.push(...eclats(q, null, part)); fumer(q); const mobiles = degager(q), g = coller(q); mobiles.forEach((o) => g.add(o)); grands.push({ g, l: b.l, p: b.p, h: haut, x, z, y: q.position.y }); }
    for (const m of lue.meubles) { if (!m.voile) continue; yield; const q = K.groupe(batir(m.meuble, m)), [x, z] = centre(R, m), y = R.sousPieds(m.x, m.y); q.position.set(x, y, z); lampes.push(...eclats(q, null, part)); grands.push({ g: coller(q), l: m.l, p: 1, h: HAUT_CACHETTE, x, z, y }); } grands.push(...hautes); grands.forEach((v) => scene.add(v.g));
    for (const o of objets) { yield; const modele = modeler(a, o), barque = BARQUES3D.embarcation(o), flotte = barque && R.haut(o.x, o.y) === null; if (!modele) continue; if (barque) BARQUES3D.ranger(R, o, modele); const pose = K.groupe(modele), [x, z] = centre(R, o); pose.position.set(x, altitude(R, o), z); lampes.push(...eclats(pose, o.cle, part)); fumer(pose); const { aplomb } = modele.userData, fond = o.fige && !aplomb, mobiles = fond ? degager(pose) : [], q = fond ? coller(pose) : pose; if (fond) mobiles.forEach((v) => q.add(v)); else mouvants.push(...toursDe(modele).filter((f) => f !== modele.userData.tourner)); if (aplomb) pendus.push(aplomb); q.userData = { ...modele.userData, depart: { x: o.x, y: o.y, px: x, pz: z } }; scene.add(q); poses.set(o.cle, q); if (flotte) vifs.push({ q, u: {}, base: q.position.y, flotte }); } yield; scene.add(coller(fixe), VOILES3D.percer(coller(elances))); yield; // elances : hauts et minces, ils s'effacent quand ils passent devant la camera

    const base = jour.soleil.position.clone(), suivre = (x, z) => { const px = Math.round(x * 4) / 4, pz = Math.round(z * 4) / 4; jour.soleil.position.set(base.x + px, base.y, base.z + pz); jour.soleil.target.position.set(px, 0, pz); };
    let eclat = 0; const auVent = grands.filter((v) => v.x === undefined).map((v) => v.g), vivre = dedans || a.ferme ? null : VIE3D.peupler(scene, { cheminees, large: auLarge(largeDe(R), horizon, R), fleurs: fleursDe(R) });
    const animer = (t, calme) => {
      const tt = calme ? 0 : t; if (horizon) eclat = horizon.animer(t, calme); VENT.value = tt; DRAPEAUX3D.souffler(tt); if (mer) mer.material.uniforms.temps.value = tt; if (vivre) vivre.animer(tt); mouvants.forEach((f) => f(tt)); if (!calme) bosquets.forEach((b, i) => pencher(b, Math.sin(t * 0.9 + i * 1.9) * 0.02 + Math.sin(t * 0.37 + b.position.x * 0.1) * 0.014)); if (!calme) auVent.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + p.position.x * 0.7 + i) * 0.018; });
      vifs.forEach(({ q, u, base: y, flotte }, i) => { if (flotte) { q.position.y = y + Math.sin(tt * 1.3 + i * 2) * 0.05; q.rotation.z = Math.sin(tt * 0.9 + i) * 0.03; } danser(u, t, calme); }); poses.forEach((q) => { const u = q.userData; if (u.tourner) u.tourner(tt); if (u.fleche && !calme) u.fleche.scale.setScalar(0.94 + Math.sin(t * 3) * 0.06); danser(u, t, calme); });
    };
    const liberer = () => { scene.traverse((o) => { if (o.isLight && o.shadow) o.shadow.dispose(); }); if (horizon) horizon.liberer(); if (mer) { mer.geometry.dispose(); mer.material.uniforms.rive.value.dispose(); mer.material.dispose(); } if (herbes) { herbes.geometry.dispose(); herbes.material.dispose(); } if (vivre) vivre.liberer(); sol.liberer(); cousus.forEach((g) => g.dispose()); poses.forEach((q) => q.userData.liberer && q.userData.liberer()); };
    return { scene, ambiance: a, poses, grands, vivants, pendus, lampes, suivre, animer, liberer, horizon, eclat: () => eclat, fond: dedans ? 0 : R.versZ(R.y0), versX: R.versX, versZ: R.versZ, hauteur: R.sousPieds, surface: R.surface, etages: etagesDe(R), cadre: ile.cadre || cadrer(lue, dedans, ile.pente !== undefined, horizon) };
  }
  function danser(u, t, calme) { if (u.flotteur && !calme) u.flotteur.position.y = 0.78 + Math.sin(t * 1.6) * 0.05; }
  /** Un coin de mer au-dessus duquel tournent les oiseaux, ou null. */
  /** Avec un horizon, des mouettes passent aussi dans le ciel, au bout de la terre. */
  const auLarge = (large, horizon, R) => (large && horizon ? { ...large, nord: R.versZ(R.y0) } : large);
  function largeDe(R) { const l = R.lue.plan.flatMap((ligne, y) => [...ligne].map((c, x) => ({ c, x, y }))).filter(({ c }) => c === '~'); if (l.length < 40) return null; const m = (k) => l.reduce((n, q) => n + q[k], 0) / l.length; return { x: R.versX(m('x')), z: R.versZ(m('y')) - 2 }; }
  const fleursDe = (R) => [...R.lue.meubles.filter((m) => m.meuble === 'massif'), ...R.lue.plan.flatMap((ligne, y) => [...ligne].map((c, x) => ({ c, x, y }))).filter(({ c, x, y }) => c === ';' && (x + y * 3) % 5 === 0)].map((m) => [R.versX(m.x), R.haut(m.x, m.y) || 0, R.versZ(m.y)]);
  /** Hauteurs de sol presentes, de la plus haute a la plus basse : pour savoir quelle case est sous le pointeur. */
  const etagesDe = (R) => [...new Set((R.lue.relief || ['0']).flatMap((l) => [...l].map(Number)))].sort((a, b) => b - a).map((n) => n * DECOR3D.MARCHE);
  const COURSE_PENCHEE = 0.6; // en cases : une image qui penche pousse les coins dehors, la camera va donc un peu plus loin
  /** Camera d'une zone : angle, distance, et limites de son trajet pour ne pas sortir du decor. */
  function cadrer({ l, h }, dedans, penche, horizon) { const serre = (n, marge) => Math.max(0, n / 2 - marge), cote = 5.6 - (penche ? COURSE_PENCHEE : 0); return dedans ? { angle: 36, y: 0.85, z: 0.1, d: 13.6, x0: -serre(l, cote), x1: serre(l, cote), z0: -serre(h, 3.6), z1: serre(h, 3.6) } : { angle: 33, y: 0.8, z: -0.7, d: 15, x0: -serre(l, 5), x1: serre(l, 5), z0: -serre(h, 3), z1: serre(h, 2.5), ...(horizon ? { nord: { angle: 15, y: 1.7, d: 0.8, part: 0.8 } } : {}) }; }

  /** Pour le rendu classique : un meuble, une maison ou un objet, seul, sans rien autour. */
  const modele = (a, o) => (o.meuble ? batir(o.meuble, o) : o.genre ? modeler(a, o) : batir(o.modele, o));
  return { construire, dresser, preparer, brille, fondre, modele, FEUILLAGES, teindre, semer, varianteEn, parcourirCollines, VARIANTES };
})(THREE, TEXTURES, KIT, DECOR3D, AMBIANCES, SOLS, BATI, MOBILIER, ILE3D, RELIEF3D, VIE3D, PLANS, SEMIS, REPERES, JEUX3D, LOGIS, MOBILIER_BOURGS, REPERES_BOURGS1, REPERES_BOURGS2, REPERES_BOURGS3, REPERES_BOURGS4, REPERES_BOURGS5, REPERES_BOURGS6, REPERES_BOURGS7, REPERES_BOURGS8, REPERES_BOURGS9, REPERES_BOURGS10, REPERES_BOURGS11, REPERES_BOURGS12, REPERES_BOURGS13, REPERES_BOURGS14, REPERES_BOURGS15, REPERES_BOURGS16, REPERES_BOURGS17, REPERES_BOURGS18, REPERES_BOURGS19, REPERES_BOURGS20, REPERES_BOURGS21, REPERES_BOURGS22, REPERES_BOURGS23, REPERES_BOURGS24, REPERES_BOURGS25, REPERES_BOURGS26, REPERES_BOURGS27, REPERES_BOURGS28, REPERES_BOURGS29, REPERES_BOURGS30, REPERES_BOURGS31, REPERES_BOURGS32, REPERES_BOURGS33, REPERES_VILLES, RUES3D, SORTIES3D, TROUVAILLES3D, REPERES_RIRE, PIECES3D, CORRIDA3D, CACHETTES3D, CACHETTES, PIERRES3D, MURS3D, FINESSE3D, MONUMENTS3D);
