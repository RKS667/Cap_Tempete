// Ce qui cache le capitaine devient transparent, d'un bloc : l'arbre, la maison ou le haut objet de l'histoire (une tour, un mat, une statue) reste la, et l'on voit qui est derriere. Globale VOILES3D.
var VOILES3D = (function () {
  const T = THREE;
  const DOUCEUR = 110, RYTHME = 90, TENUE = 260, PRESQUE = 0.01, CLAIR = 0.5; // DOUCEUR : ms pour palir ; RYTHME : ms entre deux coups d'oeil ; TENUE : ms pendant lesquelles un decor reste pale apres coup, pour ne pas clignoter au coin d'un mur ; PRESQUE : a cet ecart, le mouvement est fini ; CLAIR : ce qu'il reste d'un decor pali
  const COUVERT = 1.35, HAUT = 2.1, ARBRE = 5, PRES = 4.2; // COUVERT : cases cachees derriere un decor, pour une case de haut ; HAUT : un objet plus bas ne cache personne ; ARBRE : ce qu'un arbre cache derriere lui ; PRES : quand le joueur est derriere, tout ce qui compte a cette distance, en cases, doit se voir aussi
  const POINTS = [[-1, 0.35], [1, 0.35], [-1, 1], [1, 1]], CARRURE = 0.3, LARGE = 0.9, ASSEZ = 2, MARGE = { devant: 0.5, cote: 1.2, bout: 0.25 }; // on vise les quatre coins d'une porte ou d'une personne : ASSEZ de caches, et on ne la voit plus bien ; CARRURE : la demi-largeur de quelqu'un ; LARGE : celle de la plus grande porte
  const NEZ = { debut: 0.56, fin: 0.44 }, APRES = 10, TOUJOURS = 1; // NEZ : ce qui passe sous le nez de la camera s'efface, entre ces deux parts de la distance au joueur ; APRES : un decor pali se dessine une fois que tout ce qui est derriere lui est la, auras comprises ; TOUJOURS : ecrire la profondeur sans la comparer (AlwaysDepth, que notre copie de three.js ne nomme pas)

  // --- les matieres ---------------------------------------------------------------------------
  /** Ce qui s'efface sous le nez de la camera, partage par toutes les matieres percees. */
  const vues = { grain: { value: 2 }, nez: { value: new T.Vector2() }, foyer: { value: 0.5 } }; // foyer : la profondeur du joueur, la ou l'image est nette
  const PERCER = `uniform float grain; uniform vec2 nez;
    float damier(vec2 p){ p = floor(p); return fract(p.x*.5 + p.y*p.y*.75); }
    void percer(){ vec2 p = gl_FragCoord.xy/grain; float seuil = damier(p*.5)*.25 + damier(p) + .03; if (gl_FragCoord.z < nez.y && smoothstep(nez.x, nez.y, gl_FragCoord.z) < seuil) discard; }\n`;
  const percees = new WeakMap(), RETOUCHES = ['onBeforeCompile', 'customProgramCacheKey', 'onBeforeRender']; // percees : chaque matiere du jeu, et sa copie percee ; RETOUCHES : ce que clone() oublie, et la flamme se figerait
  function percee(m) {
    if (m.transparent || m.isShaderMaterial) return m; const deja = percees.get(m); if (deja) return deja;
    const copie = m.clone(), propre = Object.hasOwn(m, 'onBeforeCompile'), nom = propre ? m.customProgramCacheKey() : ''; // propre : la matiere avait deja sa retouche, de la neige sur une pierre par exemple
    copie.onBeforeCompile = (s, r) => { if (propre) m.onBeforeCompile(s, r); Object.assign(s.uniforms, vues); s.fragmentShader = PERCER + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n percer();'); }; copie.customProgramCacheKey = () => 'voile' + nom; if (Object.hasOwn(m, 'onBeforeRender')) copie.onBeforeRender = m.onBeforeRender; percees.set(m, copie); return copie;
  }
  /** Donne a un grand decor les copies percees de ses matieres. */
  const percer = (g) => { g.traverse((m) => { if (m.isMesh) m.material = percee(m.material); }); return g; };
  /** Les deux copies d'une matiere palie. fond : ne se voit pas, mais note ce qui est devant ; clair : la couleur, une seule epaisseur. Deux decors l'un derriere l'autre : seul le plus proche se dessine, et l'on voit toujours aussi bien le joueur. Sans la premiere, on verrait l'interieur des murs. */
  function palir(m) {
    const copier = (plus) => { const c = m.clone(); RETOUCHES.forEach((k) => { if (Object.hasOwn(m, k)) c[k] = m[k]; }); return Object.assign(c, { transparent: true, forceSinglePass: true }, plus); };
    return { fond: copier({ colorWrite: false }), clair: copier({ depthWrite: false }) };
  }
  /** Le flou des lointains lit la profondeur : il prendrait celui qui est derriere pour le mur qui est devant. Une fois le decor pali, on note donc que tout ce qui s'y voit est a la distance du joueur. part : { value }, de 0 a 1. */
  function nettete(part) {
    const m = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, depthFunc: TOUJOURS });
    m.onBeforeCompile = (s) => { s.uniforms.foyer = vues.foyer; s.uniforms.part = part; s.fragmentShader = 'uniform float foyer; uniform float part;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragDepth = mix(gl_FragCoord.z, foyer, part);'); }; m.customProgramCacheKey = () => 'nettete'; return m;
  }

  // --- ce qui cache ---------------------------------------------------------------------------------------
  /** Vrai si le morceau m de l'objet g se voit : une lueur eteinte est dans le modele, mais pas a l'image. */
  function montre(m, g) { for (let q = m; q && q !== g; q = q.parent) if (!q.visible) return false; return true; }
  /** La boite qui contient tout ce qu'on voit d'un objet, ou null. */
  function boiteDe(g) {
    let boite = null; g.updateMatrixWorld(true);
    g.traverse((m) => { if (!m.isMesh || !montre(m, g)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); boite = boite ? boite.union(b) : b; });
    return boite;
  }
  /** La demi-largeur a surveiller d'un objet : tout un portail, pas seulement son milieu. */
  function carrureDe(g) { const b = boiteDe(g); return b ? Math.max(CARRURE, Math.min(LARGE, (b.max.x - b.min.x) / 2 - 0.15)) : CARRURE; }
  /** Les hauts objets d'un lieu. Ils gardent leurs vraies matieres, que l'histoire peut allumer ou changer : ils n'en prennent d'autres que le temps de palir, ou de passer sous le nez de la camera. */
  const hauts = (l) => l.flatMap(({ g, sol }) => { const b = boiteDe(g), h = b ? b.max.y - sol : 0; return h < HAUT ? [] : [{ g, objet: true, vu: -Infinity, vraies: new Map(), l: b.max.x - b.min.x, p: b.max.z - b.min.z, h, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, y: sol }]; });

  /** Vrai si le decor v peut cacher le point c, de pres ou de loin : un tri rapide, avant de regarder vraiment. Perche plus haut que lui, il cache de plus loin. */
  function possible(v, { x, y = 0, z }) {
    const p = v.g.position, l = v.l || 1.9, prof = v.p || 1, h = v.h || ARBRE / COUVERT, cx = v.x === undefined ? p.x : v.x, cz = v.z === undefined ? p.z : v.z, leve = Math.max(0, (v.y === undefined ? p.y : v.y) - y), dz = cz + prof / 2 - z, cote = Math.abs(cx - x);
    const dedans = !v.objet && v.h && cote <= l / 2 && Math.abs(cz - z) <= prof / 2; return !dedans && dz > 0 && dz < prof + (h + leve) * COUVERT + MARGE.devant && cote < l / 2 + MARGE.cote; // dedans : une maison ne cache pas sa propre porte
  }

  /** Les voiles d'un lieu : ses grands decors, ses hauts objets, et ses decors qui bougent, ou leur part qui bouge (vivants : { g, sol }), dont la matiere peut changer aussi. */
  function creer({ grands, poses, vivants = [] }) {
    grands.forEach((v) => percer(v.g)); const voiles = [...grands.map((v) => ({ ...v, vu: -Infinity, vraies: new Map() })), ...hauts([...[...poses.values()].map((g) => ({ g, sol: g.position.y })), ...vivants])].map((v) => ({ ...v, part: 0, pales: new Map(), net: null, fondu: { value: 0 } })), rayon = new T.Raycaster(), oeil = new T.Vector3(), vers = new T.Vector3(), carrures = new Map([...poses.values()].map((g) => [g, carrureDe(g)])); let dernier = -Infinity;
    /** Combien des quatre points de c le decor v cache-t-il vraiment ? Une voile haute ou une arche laisse voir dessous. */
    function couvre(v, c, camera) {
      oeil.copy(camera.position); const demi = carrures.get(c.g) || CARRURE;
      return POINTS.filter(([dx, dy]) => { vers.set(c.x + dx * demi, (c.y || 0) + dy, c.z).sub(oeil); const loin = vers.length(); rayon.set(oeil, vers.normalize()); rayon.far = loin - MARGE.bout; return rayon.intersectObject(v.g, true).some((q) => (!q.object.material.transparent || q.object.userData.pali) && montre(q.object, v.g)); }).length >= ASSEZ;
    }
    const cacher = (v, c, camera) => possible(v, c) && couvre(v, c, camera);

    /** Les copies pales d'une matiere, pour ce decor seul : son voisin, du meme bois, palit a son propre rythme. */
    const palesDe = (v, m) => { if (!v.pales.has(m)) v.pales.set(m, palir(m)); return v.pales.get(m); };
    /** Un double de m, qui suit sa forme sans se voir ni se toucher. */
    const doubler = (m, matiere, rang) => { const d = new T.Mesh(m.geometry, matiere); d.userData.fond = true; d.raycast = () => {}; d.renderOrder = rang; m.add(d); return d; };
    /** Palit un decor. part : de 0, tel quel, a 1. Relu a chaque image : l'histoire a pu l'allumer entre-temps, et sa matiere est alors une autre. */
    function voiler(v) {
      v.fondu.value = v.part; if (!v.net) v.net = nettete(v.fondu); const morceaux = []; v.g.traverse((m) => { if (m.isMesh && !m.userData.fond) morceaux.push(m); });
      morceaux.forEach((m) => {
        const l = v.vraies.get(m), vraie = l && m.material === l.clair ? l.vraie : m.material; if (!l && (vraie.transparent || vraie.isShaderMaterial)) return;
        if (!l || l.vraie !== vraie) { if (l) m.remove(...l.doubles); const { fond, clair } = palesDe(v, vraie), doubles = m.isInstancedMesh || m.isSkinnedMesh ? [] : [doubler(m, fond, APRES), doubler(m, v.net, APRES + 2)]; v.vraies.set(m, { vraie, clair, doubles, rang: l ? l.rang : m.renderOrder }); m.material = clair; m.renderOrder = APRES + 1; m.userData.pali = true; }
        const { clair, doubles } = v.vraies.get(m); doubles.forEach((d) => { d.geometry = m.geometry; }); if (v.objet) { clair.color.copy(vraie.color); if (vraie.emissive) { clair.emissive.copy(vraie.emissive); clair.emissiveIntensity = vraie.emissiveIntensity; } } clair.opacity = vraie.opacity * (1 - v.part * (1 - CLAIR));
      });
    }
    function rendre(v) { v.vraies.forEach(({ vraie, clair, doubles, rang }, m) => { m.remove(...doubles); if (m.material === clair) m.material = vraie; m.renderOrder = rang; delete m.userData.pali; }); v.vraies.clear(); }

    /** Un coup d'oeil : ce qui cache le joueur, puis ce qui cache ses voisins, s'il est lui-meme derriere. Devant une facade, elle reste pleine. */
    function regarder(joueur, cibles, camera, ms) {
      const pres = cibles.filter((c) => Math.hypot(c.x - joueur.x, c.z - joueur.z) < PRES), devant = (v) => joueur.z > (v.z === undefined ? v.g.position.z : v.z) + (v.p || 1) / 2;
      voiles.forEach((v) => { if (v.g.visible && (cacher(v, joueur, camera) || (!devant(v) && pres.some((c) => v.g !== c.g && cacher(v, c, camera))))) v.vu = ms; });
    }

    /** La profondeur, dans l'image, de ce qui est a tant de cases de la camera. */
    const fondeur = (camera, loin) => (vers.set(0, 0, -loin).applyMatrix4(camera.projectionMatrix).z + 1) / 2;
    /** Vrai si le haut objet v passe sous le nez de la camera. */
    const sousLeNez = (v, camera, loin) => Math.hypot(v.x - camera.position.x, v.y + v.h - camera.position.y, v.z - camera.position.z) - Math.max(v.l, v.p) / 2 < loin;
    /** Un haut objet garde ses vraies matieres, que l'histoire peut changer : il ne prend les copies percees que le temps de passer sous le nez de la camera. */
    function effacer(v, oui) { if (oui === Boolean(v.nez)) return; v.nez = oui; rendre(v); if (oui) { v.nues = new Map(); v.g.traverse((m) => { if (m.isMesh && percee(m.material) !== m.material) { v.nues.set(m, m.material); m.material = percee(m.material); } }); } else { v.nues.forEach((nue, m) => { if (m.material === percees.get(nue)) m.material = nue; }); v.nues = null; } }

    /** joueur : ou il est ; cibles : ce qui doit se voir pres de lui, { x, y, z, g } ; g : l'objet lui-meme, qui ne se cache pas tout seul. h : la hauteur de l'image, en pixels. A appeler une fois la camera en place. */
    function maj({ joueur, cibles, camera, dt, ms, calme, h }) {
      if (calme || ms - dernier > RYTHME) { dernier = ms; regarder(joueur, cibles, camera, ms); }
      const loin = Math.hypot(joueur.x - camera.position.x, (joueur.y || 0) - camera.position.y, joueur.z - camera.position.z); vues.nez.value.set(fondeur(camera, loin * NEZ.fin), fondeur(camera, loin * NEZ.debut)); vues.foyer.value = fondeur(camera, loin); vues.grain.value = Math.max(2, Math.round(h / 480));
      voiles.forEach((v) => {
        if (v.objet) { effacer(v, sousLeNez(v, camera, loin * NEZ.debut)); if (v.nez) v.nues.forEach((nue) => percees.get(nue).copy(nue)); } const but = calme ? Number(v.vu === ms) : Number(ms - v.vu < TENUE); if (!but && !v.part) return;
        const ecart = (but - v.part) * (1 - Math.exp(-dt / DOUCEUR)); v.part = calme || Math.abs(but - v.part - ecart) < PRESQUE ? but : v.part + ecart; if (v.part) voiler(v); else rendre(v);
      });
    }
    /** Un petit objet par sorte de matiere palie, a preparer d'avance : la premiere maison qui palit ne fige pas l'image. */
    function echantillons() {
      const g = new T.Group(), vus = new Set(); voiles.forEach((v) => v.g.traverse((m) => { const q = m.isMesh && m.material; if (!q || q.transparent || q.isShaderMaterial) return; const cle = [q.type, q.customProgramCacheKey(), Boolean(q.map), Boolean(q.emissiveMap), q.alphaTest, q.vertexColors, q.side, q.flatShading, m.receiveShadow, q.fog].join(); if (vus.has(cle)) return; vus.add(cle); if (!v.net) v.net = nettete(v.fondu); const { fond, clair } = palesDe(v, q); [fond, clair, ...(vus.size === 1 ? [v.net] : [])].forEach((c) => { const e = new T.Mesh(m.geometry, c); e.receiveShadow = m.receiveShadow; g.add(e); }); }));
      return g;
    }
    const liberer = () => { voiles.forEach((v) => { rendre(v); if (v.objet) effacer(v, false); v.pales.forEach(({ fond, clair }) => { fond.dispose(); clair.dispose(); }); v.pales.clear(); if (v.net) v.net.dispose(); v.net = null; }); vues.nez.value.set(0, 0); };
    return { maj, liberer, voiles, cacher, echantillons };
  }
  return { creer, percer, HAUT, CLAIR };
})();
if (typeof module !== 'undefined') module.exports = VOILES3D;
