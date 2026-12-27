// Carte de l'archipel en miniature : une mer vivante, une petite ile par etape (js/hd/iles3d.js), de la brume sur les iles fermees.
var CARTE3D = (function (T, X, K, DECOR3D, FLOTTILLE3D, AMBIANCES, ZONE3D, SILHOUETTES, CAP, ILES3D, AMAS3D, DRAPEAUX3D, PARAGES, HUBLOT) {
  'use strict';

  const CASE = 0.152, GROS = 1.2, ECHELLE = { repere: 0.17, grand: 0.135, moyen: 0.13 }; // CASE : cote d'une case de silhouette ; GROS : la mer est longue, les iles y prennent leurs aises
  const placeDe = (s, x, y) => ({ x: (x - s.l / 2) * CASE, z: (y - s.h / 2) * CASE }), dressees = new Map();
  /** L'ile vue du large. Ses decors sont ses propres modeles, agrandis, fondus en une figure par matiere. */
  function silhouette(s, graine) {
    const g = new T.Group(), decors = new T.Group(), { a } = ZONE3D.teindre(s.zone), semis = s.zone.semis; ZONE3D.preparer(a); // sa neige, ses vitres : a elle, pas au dernier lieu visite
    const ile = ILES3D.sculpter(s, a, graine);
    const planter = (o, x, y, k, haut = ile.haut(x, y)) => { const p = placeDe(s, x, y), q = K.groupe(o); q.position.set(p.x, haut, p.z); q.scale.setScalar(k); decors.add(q); return q; };
    s.reperes.forEach((r, k) => planter(ZONE3D.modele(a, r.objet), r.x, r.y, ECHELLE.repere, ile.poses[k].flotte && !ile.tillac ? 0 : ile.haut(r.x, r.y)));
    ILES3D.pousses(s, ile.poses).forEach((r) => { const l = a.props[r.genre]; planter(semis ? ZONE3D.semer(semis, r.genre, r.v) : l[r.v % l.length](r.v), r.x, r.y, ECHELLE[r.genre] * r.taille).rotation.y = (r.v - 2.5) * 0.2; });
    const fondus = ZONE3D.fondre(decors); g.add(ile.groupe, fondus); return { groupe: g, haut: ile.haut, cotes: ile.cotes };
  }
  /** Ce que l'on voit d'une ile : { groupe, mat: ou planter le drapeau, cotes: les points ou bat la mer }. Batie une fois, gardee pour les visites suivantes. */
  function dresser(ile, graine) {
    if (dressees.has(ile.id)) return dressees.get(ile.id); const s = SILHOUETTES.de(ile.id), loin = (q) => ({ ...q, x: q.x * GROS, z: q.z * GROS }), { groupe, haut, cotes } = silhouette(s, graine), { x, y } = s.pavillon; groupe.scale.setScalar(GROS);
    const prete = { groupe, mat: loin({ ...placeDe(s, x, y), y: haut(x, y) * GROS }), cotes: cotes.map(loin) }; dressees.set(ile.id, prete); return prete;
  }

  const NAPPES = [[[1, 0, 0, 0, 0.62, 1.7], [0.74, 1.4, -0.1, 0.24, 0.6, 1.5], [0.7, -1.4, -0.12, 0.2, 0.6, 1.4], [0.56, 0.5, 0.42, -0.1, 0.7, 1.3]], [[0.9, -0.5, 0, 0, 0.6, 1.6], [0.8, 0.9, 0.06, 0.1, 0.64, 1.5], [0.5, 1.9, -0.14, 0.2, 0.6, 1.5], [0.5, -1.6, -0.1, 0.1, 0.6, 1.3]], [[0.84, 0.2, 0, 0, 0.6, 1.9], [0.6, -1.2, 0.02, 0.2, 0.62, 1.4], [0.46, 1.5, -0.08, 0.1, 0.6, 1.4]]];
  const VOILE = [[-0.62, 0.2, 0.58, 0.26], [0.66, 0.24, 0.42, 0.25], [0.02, 0.5, -0.3, 0.3], [-0.05, 0.16, 0.86, 0.2]]; // autour d'une ile fermee : place et taille de chaque nappe ; on devine l'ile derriere
  /** Un nuage bas. */
  function nuage(k, taille) { const q = AMAS3D.nuage(NAPPES[k % NAPPES.length]); q.scale.setScalar(taille); return q; }

  /** Pointilles entre deux iles. */
  function route(a, b, faite) {
    const g = new T.Group(), n = Math.floor(a.distanceTo(b) / 0.34), m = K.materiau('route' + faite, () => new T.MeshBasicMaterial({ color: faite ? new T.Color('#ffcf5a').multiplyScalar(1.35) : new T.Color('#d9f0ee'), transparent: true, opacity: faite ? 1 : 0.4 }));
    for (let i = 3; i < n - 2; i++) { const q = new T.Mesh(K.geo('point', () => { const p = new T.PlaneGeometry(0.15, 0.09); p.rotateX(-Math.PI / 2); return p; }), m); q.position.lerpVectors(a, b, i / n); q.position.y += 0.05; q.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); g.add(q); } return g;
  }

  /** Le drapeau de l'equipage, plante sur une ile gagnee : le meme que dans l'ile, en petit. */
  function fanion(livree) { const q = DRAPEAUX3D.pavillon(); q.userData.allumer(livree); q.scale.setScalar(0.4); return q; }

  // --- navires --------------------------------------------------------------------
  const TRAINE = 9, RETARD = 62; // points d'ecume de chaque cote du sillage, et temps entre deux, en ms
  const surMer = (versMer, q) => versMer({ x: q.x, y: q.y }).setY(DECOR3D.MER);
  /** Ton navire et son sillage. flotte.ou(ms) dit ou il est, en % de la carte. */
  function monNavire(scene, flotte, versMer) {
    const n = FLOTTILLE3D.maquette(flotte.moi.navire, flotte.moi.livree), goutte = K.geo('goutte', () => { const p = new T.PlaneGeometry(0.17, 0.1); p.rotateX(-Math.PI / 2); return p; }), tons = flotte.moi.livree.sillage || ['#f4fff8'], encre = (ton) => K.materiau(`traine${ton}`, () => new T.MeshBasicMaterial({ color: ton })), traine = Array.from({ length: TRAINE * 2 }, (_, i) => new T.Mesh(goutte, encre(tons[Math.floor(Math.floor(i / 2) * tons.length / TRAINE)]))); scene.add(n, ...traine); let pret = false, bord = 1; // bord : le cote ou pointe la proue une fois a l'arret
    const maj = (ms, calme) => {
      const q = flotte.ou(calme ? Infinity : ms), p = surMer(versMer, q), cap = surMer(versMer, { x: q.x + q.dx / CAP.PX, y: q.y + q.dy / CAP.PY }).sub(p); if (q.vogue && Math.abs(q.dx) > 0.25) bord = Math.sign(q.dx); n.position.copy(p); FLOTTILLE3D.orienter(n, q.vogue ? cap.x : bord, q.vogue ? cap.z : 0.32, pret && !calme ? (q.vogue ? 0.14 : 0.05) : 1); pret = true; if (!calme) FLOTTILLE3D.tanguer(n, ms / 1000, 0);
      traine.forEach((g, i) => { const k = Math.floor(i / 2) + 1, a = calme ? q : flotte.ou(ms - k * RETARD), lieu = surMer(versMer, a), d = lieu.distanceTo(p); g.visible = d > 0.35; if (!g.visible) return; const cote = (i % 2 ? 1 : -1) * (0.07 + k * 0.028), l = Math.hypot(a.dx, a.dy) || 1; g.position.set(lieu.x - a.dy / l * cote, DECOR3D.MER + 0.045, lieu.z + a.dx / l * cote); g.rotation.y = Math.atan2(-a.dy, a.dx); g.scale.setScalar(1.15 - k / TRAINE * 0.8); });
    };
    return { n, maj };
  }
  /** Voile a aborder : elle tire des bords autour de son mouillage. */
  function voileEnnemie(scene, v, versMer, k) {
    const n = FLOTTILLE3D.maquette(v.navire, v.livree), p = surMer(versMer, v), sens = k % 2 ? 1 : -1; if (v.amiral) n.scale.multiplyScalar(1.12); n.position.copy(p); FLOTTILLE3D.orienter(n, sens, 0.35); scene.add(n);
    const maj = (ms, calme) => { if (calme) return; const t = ms / 1000; n.position.set(p.x + Math.sin(t * 0.3 + k * 2) * 0.1, p.y, p.z + Math.cos(t * 0.23 + k) * 0.05); FLOTTILLE3D.orienter(n, sens, 0.35 + Math.sin(t * 0.3 + k * 2) * 0.12); FLOTTILLE3D.tanguer(n, t, k * 1.7 + 1); }; return { n, maj };
  }

  /** Un roi des mers : le buste hors de l'eau, et l'ecume autour de lui. prendre(image) : { im, pret } ; regard : l'orientation de la camera, toujours la meme sur la carte. */
  const PLONGE = 0.2, BETE = 1.5; // la part du corps qui reste sous l'eau, et sa hauteur
  function beteDuLarge(scene, v, versMer, k, { prendre, regard }) {
    const p = surMer(versMer, v), [x, y, pl, ph] = PIXELS[v.bete].anims.attente[0], haut = Math.round(ph * (1 - PLONGE)), toile = X.creerToile(pl, haut), carte = new T.CanvasTexture(toile); carte.colorSpace = T.SRGBColorSpace; carte.magFilter = carte.minFilter = T.NearestFilter; carte.generateMipmaps = false;
    const { im, pret } = prendre(v.bete); pret.then((la) => { if (!la) return; toile.getContext('2d').drawImage(im, x, y, pl, haut, 0, 0, pl, haut); carte.needsUpdate = true; });
    const n = new T.Group(), corps = new T.Mesh(K.geo('bete-carte', () => { const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); return g; }), new T.MeshBasicMaterial({ map: carte, alphaTest: 0.4, side: T.DoubleSide })), l = BETE * pl / haut, sens = k % 2 ? 1 : -1; corps.scale.set(l, BETE, 1); corps.quaternion.copy(regard); const mousse = FLOTTILLE3D.ecume(Math.min(2.2, l * 1.05)); mousse.position.y = 0.05; const etale = mousse.scale.x; n.add(mousse, corps); n.position.copy(p); scene.add(n);
    const maj = (ms, calme) => { if (calme) return; const t = ms / 1000; corps.position.y = Math.sin(t * 1.1) * 0.05 - 0.03; corps.scale.x = l * sens * (1 + Math.sin(t * 0.8) * 0.02); mousse.scale.x = etale * (1 + Math.sin(t * 2.2) * 0.05); };
    return { n, maj, liberer: () => { carte.dispose(); corps.material.dispose(); } };
  }

  // --- les noms des mers, ecrits sur l'eau ----------------------------------------------------------------------------
  const LETTRES = 58, POLICE = `900 ${LETTRES}px "Enseigne du Cap", sans-serif`, GRAIN = 0.021, ESPACE = 12; // hauteur des lettres et ecart entre elles, en pixels de l'image ; GRAIN : un de ces pixels, dans le monde
  function inscription(mot, p) {
    const toile = X.creerToile(mot.length * (LETTRES * 0.62 + ESPACE) + 20, LETTRES + 12), c = toile.getContext('2d'), carte = new T.CanvasTexture(toile); carte.colorSpace = T.SRGBColorSpace; carte.magFilter = carte.minFilter = T.NearestFilter; carte.generateMipmaps = false;
    const ecrire = () => { c.clearRect(0, 0, toile.width, toile.height); c.font = POLICE; c.textBaseline = 'middle'; c.fillStyle = '#c9f3ee'; const larges = [...mot].map((l) => c.measureText(l).width || LETTRES * 0.5), tout = larges.reduce((s, l) => s + l + ESPACE, -ESPACE); let x = (toile.width - tout) / 2; [...mot].forEach((l, k) => { c.fillText(l, x, toile.height / 2); x += larges[k] + ESPACE; }); const im = c.getImageData(0, 0, toile.width, toile.height); for (let k = 3; k < im.data.length; k += 4) im.data[k] = im.data[k] > 120 ? 255 : 0; c.putImageData(im, 0, 0); carte.needsUpdate = true; };
    ecrire(); if (document.fonts && document.fonts.load) document.fonts.load(POLICE).then(ecrire).catch(() => {}); // la police peut arriver apres la carte
    const q = new T.Mesh(K.geo('inscription', () => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; }), new T.MeshBasicMaterial({ map: carte, transparent: true, opacity: 0.32, depthWrite: false, fog: false })); q.scale.set(toile.width * GRAIN, 1, toile.height * GRAIN * 1.5); q.position.set(p.x, DECOR3D.MER + 0.03, p.z); q.userData.inscription = carte; return q;
  }

  function lumieres() { const s = new T.DirectionalLight('#ffe6bd', 3); s.position.set(-9, 13, 5); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; Object.assign(s.shadow.camera, { left: -14.5, right: 14.5, top: 12, bottom: -12, near: 1, far: 42 }); return [s, s.target, new T.HemisphereLight('#bfe4ff', '#c9a878', 1.5)]; }

  const LARGE = 1, FIN = 10, VAGUES = 1.7; // LARGE : au-dela, plus d'ecume ; FIN : points releves par unite du monde ; VAGUES : la mer vue de haut a de plus petites vagues
  /** Distance d'un point de la mer a la cote la plus proche, pour l'ecume : chaque point de la cote marque l'eau autour de lui. */
  function rivages(lieux, cadre) {
    const l = cadre.l * FIN, h = cadre.p * FIN, carte = new Float32Array(l * h).fill(LARGE), r = LARGE * FIN;
    lieux.forEach(({ p, cotes }) => cotes.forEach((c) => { const x = (p.x + c.x - cadre.x) * FIN, z = (p.z + c.z - cadre.z) * FIN; for (let j = Math.max(0, Math.ceil(z - r)); j <= Math.min(h - 1, z + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(l - 1, x + r); i++) { const d = Math.hypot(i - x, j - z) / FIN; if (d < carte[j * l + i]) carte[j * l + i] = d; } }));
    return (x, z) => { const i = Math.round((x - cadre.x) * FIN), j = Math.round((z - cadre.z) * FIN); return i < 0 || j < 0 || i >= l || j >= h ? LARGE * 3 : carte[j * l + i] * 3.2; };
  }

  /**
   * Construit la carte. `versMer(i)` donne le point du monde ou poser l'ile i.
   * etat : { ouvertes, gagnees } (listes d'identifiants), teinte : couleur du pavillon, facultative ; mer : 1 ou 2, pour sa lumiere (js/hd/parages.js).
   * flotte, facultative : { moi: { rang, livree }, ou(ms), voiles: [{ x, y, rang, livree, amiral }] }, places en % d'ecran.
   * large : longueur de la mer, en % ; murs, noms : voir MERS dans archipel.js. `suivre(x)` deplace le soleil avec la vue, et ne dessine que ce qu'elle montre.
   */
  const ECLAT = [-5.4, -10.6], TIRAGE = { rais: 0.3, halo: 0.18, ou: [0.12, 1.12], loin: 60, couleur: 1.14 }; // ECLAT : ou le soleil se brise sur l'eau, depuis le milieu de la vue
  /** La direction du soleil qui se refleterait la, vue de l'oeil de la carte. */
  function versEclat() { const { haut, recul } = HUBLOT.OEIL, [x, z] = ECLAT; return new T.Vector3(x, haut - DECOR3D.MER, z - recul).normalize(); }
  const VUE = 13.5, MARGE = 4; // demi-largeur de ce que l'oeil voit, et l'eau autour de la mer, en unites du monde
  function construire(iles, etat, versMer) {
    const scene = new T.Scene(), points = new Map(iles.map((i) => [i.id, versMer(i)])), nuages = [], livree = etat.flotte ? etat.flotte.moi.livree : { teinte: etat.teinte, embleme: 'ancre' }, a = { ...AMBIANCES.plage, eau: ['#17617f', '#2788a0', '#7fd3cc', '#f4fff8'], brume: ['#bfe6e2', 24, 70], astre: ['#fff', 0.35, 0.5, 1] };
    const vues = new Map(iles.map((i, k) => [i.id, dresser(i, k + 1)])), large = etat.large || 100, bouts = [versMer({ x: 0, y: 50 }).x, versMer({ x: large, y: 50 }).x], gauche = Math.floor(bouts[0]) - MARGE, l = Math.ceil(bouts[1]) + MARGE - gauche;
    const murs = (etat.murs || []).map(({ x, passe }, k) => { const p = versMer({ x, y: 50 }); return { p: { x: p.x, z: 0 }, ...ILES3D.muraille(p, passe === undefined ? null : versMer({ x, y: passe }).z, 71 + k, DECOR3D.MER) }; }), cadre = { x: gauche, z: -13, l, p: 26 };
    const mer = DECOR3D.construireMer(a, rivages([...iles.map((i) => ({ p: points.get(i.id), cotes: vues.get(i.id).cotes })), ...murs], cadre), { cadre, l: l + 40, e: FIN, grain: VAGUES, astre: { reflet: 0.74 } }); mer.material.uniforms.astre.value.copy(versEclat()); mer.position.x = gauche + l / 2; const [soleil, visee, ciel] = lumieres(), base = soleil.position.clone(), noms = (etat.noms || []).map(([mot, x, y]) => inscription(mot, versMer({ x, y }))), aVoir = [];
    scene.background = new T.Color('#17617f'); scene.add(mer, soleil, visee, ciel, ...murs.map((m) => m.groupe), ...noms);
    const flotter = (k, taille, x, y, z) => { const q = nuage(k, taille); q.position.set(x, y, z); q.userData.x = x; scene.add(q); nuages.push(q); aVoir.push(q); }; murs.forEach((m) => m.nuees.forEach((q, k) => flotter(k, q.taille, q.x, q.y, q.z)));
    iles.forEach((i, k) => {
      const p = points.get(i.id), ouverte = etat.ouvertes.includes(i.id), { groupe, mat } = vues.get(i.id); groupe.position.set(p.x, DECOR3D.MER, p.z); scene.add(groupe); aVoir.push(groupe);
      i.suite.forEach((s) => { const bas = (q) => q.clone().setY(DECOR3D.MER); scene.add(route(bas(p), bas(points.get(s)), etat.gagnees.includes(i.id) && etat.ouvertes.includes(s))); });
      if (etat.teinte && etat.gagnees.includes(i.id)) { const f = fanion({ ...livree, teinte: etat.teinte }); f.position.set(p.x + mat.x, DECOR3D.MER + mat.y, p.z + mat.z); scene.add(f); aVoir.push(f); }
      if (!ouverte) VOILE.forEach(([dx, dy, dz, taille], n) => flotter(k + n, taille * GROS, p.x + dx * GROS, DECOR3D.MER + dy * GROS, p.z + dz * GROS));
    });
    const navires = etat.flotte ? [monNavire(scene, etat.flotte, versMer), ...etat.flotte.voiles.map((v, k) => (v.bete ? beteDuLarge(scene, v, versMer, k, etat) : voileEnnemie(scene, v, versMer, k)))] : [];
    const animer = (t, calme) => { navires.forEach((n) => n.maj(t * 1000, calme)); mer.material.uniforms.temps.value = calme ? 0 : t; DRAPEAUX3D.souffler(calme ? 0 : t); if (!calme) nuages.forEach((q, i) => { q.position.x = q.userData.x + Math.sin(t * 0.35 + i * 1.7) * 0.12; }); };
    const soleilX = mer.material.uniforms.soleilX.value, suivre = (x) => { const px = Math.round(x * 4) / 4; soleil.position.set(base.x + px, base.y, base.z); visee.position.set(px, 0, 0); mer.material.uniforms.soleilX.value = soleilX + x; aVoir.forEach((g) => { g.visible = Math.abs(g.position.x - x) < VUE; }); eclairer(x); };
    /** La lumiere des parages que l'on regarde : le soleil, le ciel, l'eau et le tirage de l'image. x : le milieu de la vue. */
    let tirage = TIRAGE, nues = 0, dernier = null; const eclairer = (x) => {
      const ici = Math.round((x - bouts[0]) / (bouts[1] - bouts[0]) * large * 2) / 2; if (ici === dernier) return; dernier = ici; const p = PARAGES.en(etat.mer, ici), u = mer.material.uniforms;
      soleil.color.set(p.soleil[0]); soleil.intensity = p.soleil[1]; ciel.color.set(p.ciel[0]); ciel.groundColor.set(p.ciel[1]); ciel.intensity = p.ciel[2]; p.eau.forEach((c, i) => u['c' + i].value.set(c)); u.dore.value.set(p.dore); u.brume.value.set(p.eau[1]); scene.background.set(p.eau[0]);
      tirage = { ...TIRAGE, ombre: p.ombre, clair: p.clair, dore: p.dore }; nues = p.nuages;
    };
    const liberer = () => { navires.forEach((q) => q.liberer && q.liberer()); noms.forEach((q) => { q.userData.inscription.dispose(); q.material.dispose(); }); murs.forEach((m) => m.groupe.geometry.dispose()); scene.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow) o.shadow.dispose(); }); mer.geometry.dispose(); mer.material.uniforms.rive.value.dispose(); mer.material.dispose(); };
    return { scene, animer, suivre, liberer, get tirage() { return tirage; }, get nuages() { return nues; } };
  }
  return { construire };
})(THREE, TEXTURES, KIT, DECOR3D, FLOTTILLE3D, AMBIANCES, ZONE3D, SILHOUETTES, CAP, ILES3D, AMAS3D, DRAPEAUX3D, PARAGES, HUBLOT);
