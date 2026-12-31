// Ce qui cache quelqu'un s'ouvre : une fenetre ronde, au bord trame comme un vieux jeu, dans les arbres, les maisons et les hauts objets de l'histoire (une tour, un mat, une statue). Globale VOILES3D.
var VOILES3D = (function () {
  const T = THREE;
  const DOUCEUR = 110, RYTHME = 90, TENUE = 700, PRESQUE = 0.01; // DOUCEUR : ms pour s'ouvrir ; RYTHME : ms entre deux coups d'oeil ; TENUE : ms pendant lesquelles un haut objet reste perce apres coup, le temps que la fenetre se ferme ; PRESQUE : a cet ecart, le mouvement est fini
  const COUVERT = 1.35, HAUT = 2.1, ARBRE = 5, PRES = 4.2; // COUVERT : cases cachees derriere un decor, pour une case de haut ; HAUT : un objet plus bas ne cache personne ; ARBRE : ce qu'un arbre cache derriere lui ; PRES : a cette distance du joueur, en cases, tout ce qui compte doit se voir
  const POINTS = [[-1, 0.35], [1, 0.35], [-1, 1], [1, 1]], CARRURE = 0.3, LARGE = 0.9, ASSEZ = 2, MARGE = { devant: 0.5, cote: 1.2, bout: 0.25 }; // on vise les quatre coins d'une porte ou d'une personne : ASSEZ de caches, et on ne la voit plus bien ; CARRURE : la demi-largeur de quelqu'un ; LARGE : celle de la plus grande porte
  const FENETRES = 6, MILIEU = 0.7, RAYON = 1.15, LUCARNE = 0.75, MASSIF = 3, DEVANT = 0.25, NEZ = { debut: 0.8, fin: 0.66 }; // NEZ : ce qui passe sous le nez de la camera s'efface, entre ces deux parts de la distance au joueur ; FENETRES : autant de choses cachees a la fois ; MILIEU : on ouvre a mi-corps ; RAYON : en cases, plus la carrure ; LUCARNE : pour un arbre, juste de quoi voir la personne, sinon il n'en reste rien ; MASSIF : plus large que ca, ce n'est plus un arbre ; DEVANT : seul ce qui est plus pres de la camera, d'au moins autant, est perce

  // --- les matieres percees ---------------------------------------------------------------------------
  /** Les fenetres ouvertes, partagees par toutes les matieres percees : x, y et rayon en pixels de l'image, puis la profondeur de ce qu'il faut voir. */
  const vues = { trous: { value: Array.from({ length: FENETRES }, () => new T.Vector4()) }, combien: { value: 0 }, grain: { value: 2 }, nez: { value: new T.Vector2() } };
  const PERCER = `uniform vec4 trous[${FENETRES}]; uniform int combien; uniform float grain; uniform vec2 nez;
    float damier(vec2 p){ p = floor(p); return fract(p.x*.5 + p.y*p.y*.75); }
    void percer(){ vec2 p = gl_FragCoord.xy/grain; float seuil = damier(p*.5)*.25 + damier(p) + .03; if (gl_FragCoord.z < nez.y && smoothstep(nez.x, nez.y, gl_FragCoord.z) < seuil) discard;
      for (int i = 0; i < ${FENETRES}; i++){ if (i >= combien) return; vec4 q = trous[i]; if (gl_FragCoord.z > q.w) continue; vec2 e = (gl_FragCoord.xy-q.xy)*vec2(1., .86); if (1.-smoothstep(.7, 1., length(e)/q.z) > seuil) discard; } }\n`;
  const percees = new WeakMap(); // chaque matiere du jeu, et sa copie percee
  function percee(m) {
    if (m.transparent || m.isShaderMaterial) return m; const deja = percees.get(m); if (deja) return deja;
    const copie = m.clone(), propre = Object.hasOwn(m, 'onBeforeCompile'), nom = propre ? m.customProgramCacheKey() : ''; // propre : la matiere avait deja sa retouche, de la neige sur une pierre par exemple
    copie.onBeforeCompile = (s, r) => { if (propre) m.onBeforeCompile(s, r); Object.assign(s.uniforms, vues); s.fragmentShader = PERCER + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n percer();'); }; copie.customProgramCacheKey = () => 'voile' + nom; if (Object.hasOwn(m, 'onBeforeRender')) copie.onBeforeRender = m.onBeforeRender; /* clone() l'oublie, et la flamme se figerait */ percees.set(m, copie); return copie;
  }
  /** Donne a un grand decor les copies percees de ses matieres. */
  const percer = (g) => { g.traverse((m) => { if (m.isMesh) m.material = percee(m.material); }); return g; };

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
  /** Les hauts objets d'un lieu. Ils gardent leurs vraies matieres, que l'histoire peut allumer ou changer : ils n'en prennent d'autres que le temps d'etre perces. */
  const hauts = (l) => l.flatMap(({ g, sol }) => { const b = boiteDe(g), h = b ? b.max.y - sol : 0; return h < HAUT ? [] : [{ g, objet: true, vu: -Infinity, vraies: new Map(), l: b.max.x - b.min.x, p: b.max.z - b.min.z, h, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, y: sol }]; });

  /** Vrai si le decor v peut cacher le point c, de pres ou de loin : un tri rapide, avant de regarder vraiment. Perche plus haut que lui, il cache de plus loin. */
  function possible(v, { x, y = 0, z }) {
    const p = v.g.position, l = v.l || 1.9, prof = v.p || 1, h = v.h || ARBRE / COUVERT, cx = v.x === undefined ? p.x : v.x, cz = v.z === undefined ? p.z : v.z, leve = Math.max(0, (v.y === undefined ? p.y : v.y) - y), dz = cz + prof / 2 - z, cote = Math.abs(cx - x);
    const dedans = !v.objet && v.h && cote <= l / 2 && Math.abs(cz - z) <= prof / 2; return !dedans && dz > 0 && dz < prof + (h + leve) * COUVERT + MARGE.devant && cote < l / 2 + MARGE.cote; // dedans : une maison ne cache pas sa propre porte
  }

  /** Les voiles d'un lieu : ses grands decors, ses hauts objets, et ses decors qui bougent, ou leur part qui bouge (vivants : { g, sol }), dont la matiere peut changer aussi. */
  function creer({ grands, poses, vivants = [] }) {
    grands.forEach((v) => percer(v.g)); const voiles = [...grands.map((v) => ({ ...v })), ...hauts([...[...poses.values()].map((g) => ({ g, sol: g.position.y })), ...vivants])], rayon = new T.Raycaster(), oeil = new T.Vector3(), vers = new T.Vector3(), carrures = new Map([...poses.values()].map((g) => [g, carrureDe(g)])), ouvertes = new Map(); let dernier = -Infinity;
    /** Combien des quatre points de c le decor v cache-t-il vraiment ? Une voile haute ou une arche laisse voir dessous. */
    function couvre(v, c, camera) {
      oeil.copy(camera.position); const demi = carrures.get(c.g) || CARRURE;
      return POINTS.filter(([dx, dy]) => { vers.set(c.x + dx * demi, (c.y || 0) + dy, c.z).sub(oeil); const loin = vers.length(); rayon.set(oeil, vers.normalize()); rayon.far = loin - MARGE.bout; return rayon.intersectObject(v.g, true).some((q) => !q.object.material.transparent && montre(q.object, v.g)); }).length >= ASSEZ;
    }
    const cacher = (v, c, camera) => possible(v, c) && couvre(v, c, camera);

    /** Un haut objet perce prend des copies de ses matieres. Relu a chaque image : l'histoire a pu l'allumer entre-temps. */
    function deguiser(v) { v.g.traverse((m) => { if (!m.isMesh) return; const vraie = m.material === percees.get(v.vraies.get(m)) ? v.vraies.get(m) : m.material, copie = percee(vraie); if (copie === vraie) return; copie.copy(vraie); v.vraies.set(m, vraie); m.material = copie; }); }
    const rendre = (v) => { v.vraies.forEach((vraie, m) => { if (m.material === percees.get(vraie)) m.material = vraie; }); v.vraies.clear(); };

    /** Un coup d'oeil : qui est cache, et par quoi. */
    function regarder(joueur, cibles, camera, ms) {
      const pres = cibles.filter((c) => Math.hypot(c.x - joueur.x, c.z - joueur.z) < PRES), aVoir = [{ cle: 'moi', c: joueur }, ...pres.map((c) => ({ cle: c.g || c, c }))]; ouvertes.forEach((f) => { f.but = 0; });
      aVoir.forEach(({ cle, c }) => { const devant = voiles.filter((v) => v.g.visible && v.g !== c.g && cacher(v, c, camera)); if (!devant.length) return; devant.forEach((v) => { v.vu = ms; }); const large = devant.some((v) => (v.l || 0) > MASSIF); ouvertes.set(cle, { part: 0, ...ouvertes.get(cle), but: 1, c, r: (large ? RAYON : LUCARNE) + (carrures.get(c.g) || CARRURE) }); });
    }
    /** Ecrit la fenetre f dans le trou q, telle que la voit la camera. */
    function tailler(q, { c, r, part }, camera, l, h) {
      vers.set(c.x, (c.y || 0) + MILIEU, c.z).sub(camera.position); const loin = vers.length(), pixels = h / 2 / Math.tan(camera.fov * Math.PI / 360) / loin; vers.multiplyScalar((loin - DEVANT) / loin).add(camera.position).project(camera); q.set((vers.x + 1) / 2 * l, (vers.y + 1) / 2 * h, Math.max(1, r * part * pixels), (vers.z + 1) / 2);
    }

    /** La profondeur, dans l'image, de ce qui est a tant de cases de la camera. */
    const fondeur = (camera, loin) => (vers.set(0, 0, -loin).applyMatrix4(camera.projectionMatrix).z + 1) / 2;
    /** Vrai si le haut objet v passe sous le nez de la camera. */
    const sousLeNez = (v, camera, loin) => Math.hypot(v.x - camera.position.x, v.y + v.h - camera.position.y, v.z - camera.position.z) - Math.max(v.l, v.p) / 2 < loin;

    /** joueur : ou il est ; cibles : ce qui doit se voir pres de lui, { x, y, z, g } ; g : l'objet lui-meme, qui ne se cache pas tout seul. l, h : la taille de l'image, en pixels. A appeler une fois la camera en place. */
    function maj({ joueur, cibles, camera, dt, ms, calme, l, h }) {
      if (calme || ms - dernier > RYTHME) { dernier = ms; regarder(joueur, cibles, camera, ms); } const moi = ouvertes.get('moi'); if (moi) moi.c = joueur;
      ouvertes.forEach((f, cle) => { const ecart = (f.but - f.part) * (1 - Math.exp(-dt / DOUCEUR)); f.part = calme || Math.abs(f.but - f.part - ecart) < PRESQUE ? f.but : f.part + ecart; if (!f.part && !f.but) ouvertes.delete(cle); });
      const loin = Math.hypot(joueur.x - camera.position.x, (joueur.y || 0) - camera.position.y, joueur.z - camera.position.z); vues.nez.value.set(fondeur(camera, loin * NEZ.fin), fondeur(camera, loin * NEZ.debut));
      voiles.forEach((v) => { if (!v.objet) return; if (sousLeNez(v, camera, loin * NEZ.debut)) v.vu = ms; if (v.vu > -Infinity && (calme ? v.vu === ms : ms - v.vu < TENUE)) deguiser(v); else if (v.vraies.size) rendre(v); });
      const l6 = [...ouvertes.values()].sort((a, b) => b.part - a.part).slice(0, FENETRES); l6.forEach((f, i) => tailler(vues.trous.value[i], f, camera, l, h)); vues.combien.value = l6.length; vues.grain.value = Math.max(2, Math.round(h / 480));
    }
    const liberer = () => { voiles.forEach((v) => v.objet && rendre(v)); vues.combien.value = 0; vues.nez.value.set(0, 0); };
    return { maj, liberer, voiles, cacher };
  }
  return { creer, percer, HAUT };
})();
if (typeof module !== 'undefined') module.exports = VOILES3D;
