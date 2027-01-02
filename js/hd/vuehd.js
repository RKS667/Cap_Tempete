// Vue HD-2D : place les personnages en pixel art dans l'ile en relief, gere camera, clics et fonds de menu.
var VUEHD = (function (T, D, R, RENDU, X, K, AMBIANCES, DECOR3D, ILE3D, ZONE3D, ARENE3D, CAP3D, CARTE3D, EFFETS3D, FLUIDITE, CAMERA, IMAGE, PIXELS, MARQUES3D, IMAGES, EVOLUTIONS, STATURES, HUBLOT, LIEUX_LIBRES, FOUDRES, AURA_OMBRE) {
  'use strict';

  const L = 1280, H = 720, UNITE = 70, PENTE = 27 * Math.PI / 180, ETIRE = 1 / Math.cos(PENTE); // UNITE : pixels de perso par case
  const REPOS = { x: 0, y: 0.62, z: -1.15, d: 13.2 }, NET = 3.1, FINESSES = [1.5, 1.25, 1], ATTENTE_MAX = 15000, INJOUABLE = 34, LAMPES = 5; // LAMPES : toujours ce nombre, sinon la carte graphique recompile les materiaux
  const COULEURS = { zone: ['#ff8a2e', 0.95], cibles: ['#ff4a32', 0.7], allies: ['#5fe39a', 0.75], deplacements: ['#46d3e6', 0.62] };
  const VIOLET = '#b06bff', FLOT = '#2456ff'; // coup annonce ; case que la maree va prendre
  const images = IMAGES.reserve((id) => (PIXELS[id].src ? Promise.resolve(PIXELS[id].src) : IMAGES.parScript(id))), planches = {};
  /**
   * Les reglages d'un ordinateur. Un appareil plus modeste donne les siens par `adapter`, avant la premiere image ; sinon rien ne change.
   * depart : la finesse de la premiere image ; lisse : au-dessus de cette finesse, les bords sont lisses ; calque : la finesse des textes poses sur l'image ; ombres : les ombres portees se refont toutes les tant d'images ;
   * juger(echelle) : a chaque image, menus compris, dit a quelle finesse passer, 0 si plus rien n'aide, null pour ne rien changer ; souffler() : promet un moment libre, et tout se prepare alors en coulisses, morceau par morceau ; appreter : prepare les programmes d'une scene par petits pas, il va avec souffler ; ordre : dans quel ordre ;
   * regard(pos) : d'ou l'on regarde un combat, quand l'ecran n'a pas la forme prevue.
   */
  let reglages = { depart: FINESSES[0], lisse: 1, calque: 1.5, ombres: 1, juger: null, souffler: null, appreter: null, reposer: null, ordre: ['combat', 'cartes', 'ile', 'village'], regard: (pos) => pos };
  const adapter = (r) => { reglages = { ...reglages, ...r }; };
  let moteur = null, fondActif = null, perdue = false, tropLente = false, temoin = null, cadence = FLUIDITE.creer(1000 / 60);

  // --- mise en route ---------------------------------------------------------
  function preparer() {
    if (moteur) return moteur;
    const toile = document.createElement('canvas'); toile.className = 'toile'; toile.setAttribute('aria-hidden', 'true');
    toile.addEventListener('webglcontextlost', () => { perdue = true; }); toile.addEventListener('webglcontextrestored', () => { perdue = false; });
    const gl = new T.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = reglages.ombres === 1; gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.NoToneMapping; if (reglages.souffler) gl.debug.checkShaderErrors = false; // verifier un programme oblige a l'attendre
    moteur = { gl, toile, image: null, echelle: 0 }; regler(reglages.depart); return moteur;
  }
  /** Change la finesse de l'image : 1.5 normal, moins pour les petites cartes graphiques. */
  function regler(echelle) { if (moteur.echelle === echelle) return; const l = Math.round(L * echelle), h = Math.round(H * echelle); oublier(); ancienne = moteur.image; moteur.gl.setPixelRatio(1); moteur.gl.setSize(l, h, false); moteur.image = IMAGE.creer(moteur.gl, l, h, echelle > reglages.lisse); moteur.echelle = echelle; }

  let ancienne = null; // l'image d'avant un changement de finesse : on ne la rend qu'une fois la nouvelle dessinee, qui reprend ainsi ses programmes tout prets
  function oublier() { if (ancienne) ancienne.liberer(); ancienne = null; }
  let montree = null, tours = 0; // la scene de la derniere image, et le nombre d'images qu'elle a eues
  /** Dessine une scene. Les ombres portees se refont toutes les `reglages.ombres` images, et toujours pour les deux premieres d'une scene. */
  function peindre(scene, camera, vue) { if (scene !== montree) { montree = scene; tours = 0; } moteur.gl.shadowMap.needsUpdate = tours < 2 || tours % reglages.ombres === 0; tours += 1; moteur.image.rendre(scene, camera, vue); oublier(); }

  function disponible() { try { preparer(); return true; } catch (err) { console.warn('3D indisponible, retour au rendu classique', err); return false; } }

  /** La texture de quelqu'un. Tant que son image n'est pas arrivee, elle ne montre rien. */
  function texture(id) {
    if (planches[id]) return planches[id]; const { im, pret } = images.prendre(id), t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
    pret.then((la) => { if (la) t.needsUpdate = true; }); planches[id] = t; return t;
  }
  /** La planche de quelqu'un, pour les effets dessines avec lui. */
  const plancheDe = (id) => ({ ...PIXELS[id], carte: texture(id) });
  function charger(progres) {
    const ids = Object.keys(PIXELS).filter((id) => PIXELS[id].src); let faits = 0;
    return Promise.all(ids.map((id) => { texture(id); return images.prendre(id).pret.then((la) => { if (!la) throw new Error('Planche pixel illisible : ' + id); faits += 1; progres(faits / ids.length); }); }));
  }
  /** Fait venir a l'avance les images de ceux qu'on va voir. ids : des images, voir EVOLUTIONS.image. */
  const appreter = (ids) => ids.forEach(texture);

  /** Baisse la finesse d'un cran si la carte graphique ne suit pas l'ecran. Au dernier cran, si le jeu reste sous 30 images par seconde, `rame` le signale. */
  function surveiller(dt) {
    if (reglages.juger) { const e = reglages.juger(moteur.echelle); if (e === 0) tropLente = true; else if (e) regler(e); return; }
    if (tropLente || !cadence.mesurer(dt)) return; const cran = FINESSES.indexOf(moteur.echelle) + 1; if (cran >= FINESSES.length) { tropLente = true; return; }
    regler(FINESSES[cran]); if (cran === FINESSES.length - 1) cadence = FLUIDITE.creer(0, INJOUABLE);
  }

  const LAMPE = { portee: 6.5, chute: 0.9, part: 0.62 }; // chute : la lumiere baisse doucement, sinon le sol sous la lampe devient tout blanc ; part : ce qu'on retire en echange, pour garder la meme clarte a deux cases
  /** Lampes du decor ; les places libres recoivent une lampe eteinte. points : [[x, y, z], teinte, force]. */
  function allumer(scene, points) {
    return Array.from({ length: LAMPES }, (_, i) => { const [lieuLampe, teinte, force] = points[i] || [[0, 0, 0], '#000000', 0], l = new T.PointLight(teinte, force * LAMPE.part, LAMPE.portee, LAMPE.chute); l.position.set(...lieuLampe); l.userData.force = force * LAMPE.part; scene.add(l); return l; });
  }

  const REPIT = 4; // en ms : ce qu'il faut entre deux tranches, pour n'en faire qu'une par image
  /**
   * Un appareil modeste prepare une scene neuve sans rien figer, et ne la dessine qu'ensuite ; ailleurs, elle se dessine tout de suite. Renvoie de quoi le savoir : vrai quand elle est prete.
   * Chaque question avance le travail d'une tranche, en ms : si l'ecran se ferme, plus personne ne demande, et tout s'arrete.
   */
  function appreterScene(scene, camera, tranche = TRANCHE) {
    if (!reglages.souffler) return () => true; const travail = reglages.appreter(moteur, scene, camera), limite = performance.now() + ATTENTE_MAX; let prete = false, fin = -REPIT;
    function avancer(debut) { while (!prete && performance.now() - debut < tranche) { const pas = travail.next(); if (pas.done || debut > limite) prete = true; else if (pas.value) return; } }
    return () => { const debut = performance.now(); if (prete || debut - fin < REPIT) return prete; try { avancer(debut); } catch (err) { console.warn('Scène préparée en partie', err); prete = true; } fin = performance.now(); tours = 0; return prete; }; // tours : un essai refait les ombres avec quelques objets seulement, l'image suivante les refait toutes
  }

  /** Un decor qui se dresse par morceaux : avancer() en pose un et repond faux tant qu'il en reste ; prendre() le donne, en posant d'un trait ce qui manque. */
  function parMorceaux(travail) {
    let fini = null; const avancer = () => { if (!fini) { const p = travail.next(); if (p.done) fini = { valeur: p.value }; } return Boolean(fini); };
    return { avancer, prendre: () => { while (!avancer()); return fini.valeur; } };
  }
  /** Avance une file de preparatifs le temps d'une tranche ; celui qui repond faux n'est pas fini, on le rappelle. Vrai quand il n'en reste plus, et qu'il reste du temps. */
  function depiler(file, debut) { const reste = () => performance.now() - debut < TRANCHE; while (file.length && reste()) if (file[0]() !== false) file.shift(); return !file.length && reste(); }

  /**
   * Une vue qu'un appareil modeste monte apres l'ecran : le bandeau du combat ou le voile de l'ile parait tout de suite, le decor se dresse derriere.
   * batir() : la monte et la renvoie ; etapes : des preparatifs, voir depiler ; attente : ce que repond chacune de ses fonctions d'ici la. La toile porte la classe `attend` tant qu'elle n'a rien a montrer.
   */
  function dresserApres(toile, batir, etapes, attente) {
    if (!reglages.souffler) return batir(); const reste = [...etapes]; let vue = null, images_ = 0; toile.classList.add('attend');
    const relais = Object.fromEntries(Object.entries(attente).map(([nom, sinon]) => [nom, (...x) => (vue ? vue[nom](...x) : sinon(...x))]));
    function dessiner(...x) { if (vue) { vue.dessiner(...x); if (vue.prete()) toile.classList.remove('attend'); return; } images_ += 1; if (images_ >= 3 && depiler(reste, performance.now())) vue = batir(); }
    return { ...relais, dessiner, prete: () => Boolean(vue && vue.prete()), liberer: () => { toile.classList.remove('attend'); if (vue) vue.liberer(); } };
  }

  /** Refuse d'attendre sans fin : si la carte graphique ne repond plus, le jeu passe au rendu classique. */
  const limiter = (promesse) => Promise.race([promesse, new Promise((_, refuser) => { setTimeout(() => refuser(new Error('Carte graphique sans réponse')), ATTENTE_MAX); })]);

  /**
   * Compile et dessine une fois tout ce qu'un combat peut montrer, pendant le chargement : sans ca, le jeu se fige au premier coup.
   * Le temoin n'est jamais libere : tant qu'il vit, la carte graphique garde les programmes d'un combat a l'autre.
   * ecran : duree normale d'une image, en ms.
   */
  async function prechauffer(ecran, village) {
    cadence = FLUIDITE.creer(ecran); if (temoin) return; preparer(); temoin = {};
    const etapes = { cap: prechaufferCap, combat: prechaufferCombat, cartes: prechaufferCartes, ile: prechaufferIle, village: () => prechaufferLieu(village) }; for (const cle of reglages.ordre) temoin[cle] = await etapes[cle]();
  }
  /** Le decor de l'ecran titre, tant qu'une annonce le cache : ses images resteront peintes. */
  async function prechaufferCap() { await souffler(); if (!fondActif) (await mener(CAP3D.dresser())).liberer(); }
  async function prechaufferCombat() {
    await souffler(); const TEMOIN = { '0,0': 'bloc', '1,0': 'abri', '2,0': 'hauteur', '3,0': 'piege', '4,0': 'eau', '5,0': 'baril', '6,0': 'borne', '7,0': 'glace', '0,1': 'canon', '1,1': 'affut', '2,1': 'passerelle', '3,1': 'mer' }, decor = DECOR3D.construire('volcan', 1, { terrain: TEMOIN }), { scene, ambiance } = decor, camera = creerCamera(), effets = EFFETS3D.creer(scene, ambiance, X.des(1), plancheDe), marques = creerMarques(scene), bulle = creerBulle(scene), [perso, fantome] = [0, 1].map(() => creerPerso(Object.keys(PIXELS)[0], ambiance, 1)); percer(fantome, 0.5);
    scene.add(DECOR3D.construireTerrain(TEMOIN, ambiance, 'volcan'), perso.mesh, fantome.mesh); allumer(scene, []);
    [perso, fantome].forEach((o) => poser(o, PIXELS[o.id].anims.attente[0])); bulle.visible = true; [...marques.cases.flatMap((c) => [c.fond, c.bord, c.menace]), marques.anneau].forEach((m) => { m.material.opacity = 0.5; });
    effets.maj({ calme: false, voile: { force: 0.5 }, effets: [{ type: 'vfx', ...VFX.completer('impact', { p: 0.4, x: 640, y: 400, sol: 420, r: 60, duree: 400 }) }, { type: 'eclat', p: 0.4, x: 700, y: 400, sol: 420, r: 40, sens: 1, couleur: '#ffffff', image: perso.id, serie: 'attente' }], particules: [{ x: 640, y: 400, sol: 420, r: 4, vie: 1, couleur: '#ffffff' }] }, 1, 900, lieu);
    installerCamera(camera, REPOS);
    const temoin = { scene: await essayer(scene, camera, { distance: REPOS.d, marge: NET }), decor, effets, marques, bulle, perso };
    return reglages.souffler ? null : temoin;
  }
  const souffler = () => (reglages.souffler ? reglages.souffler() : null);
  /** Rend la memoire des ombres d'un temoin, sans toucher a ses matieres : ce sont elles qui gardent les programmes prets. */
  const alleger = (scene) => scene.traverse((o) => { if (o.isLight && o.shadow) o.shadow.dispose(); if (reglages.souffler && o.geometry) o.geometry.dispose(); }); // en coulisses, on ne garde rien : les programmes restent prets tant qu'aucune matiere n'est liberee
  /**
   * Compile un decor temoin, puis le dessine deux fois : tel quel, puis sous une scene neuve, car la premiere image d'une scene a ses propres programmes d'ombre.
   * vue : reglages de l'image. Renvoie la scene, a garder ; rien si tout se fait en coulisses, ou la memoire compte.
   */
  async function essayer(scene, camera, vue) {
    if (reglages.souffler) { await enCoulisses(scene, camera); alleger(scene); return null; }
    const neuve = new T.Scene(), comment = { eclair: 0, temps: 1, ...vue }; await limiter(moteur.image.compiler(scene, camera)); peindre(scene, camera, comment);
    neuve.fog = scene.fog; neuve.background = scene.background; neuve.add(...scene.children); peindre(neuve, camera, comment); alleger(neuve); return neuve;
  }
  const PATIENTER = 30; // en ms : entre deux questions a la carte graphique
  /** Prepare une scene temoin, un pas a chaque moment libre. Ses images attendront : la memoire d'un telephone compte. */
  async function enCoulisses(scene, camera) {
    let attente = 0; for (const attendre of reglages.appreter(moteur, scene, camera, { images: false })) {
      if (attendre) { attente += PATIENTER; if (attente > ATTENTE_MAX) throw new Error('Carte graphique sans réponse'); await new Promise((ok) => { setTimeout(ok, PATIENTER); }); } await souffler();
    }
  }

  /** Mene un travail decoupe, un morceau a chaque moment libre. */
  async function mener(travail) { let p = travail.next(); while (!p.done) { await souffler(); p = travail.next(); } return p.value; }

  /** L'oeil de la carte marine : son axe passe au milieu de la mer affichee, pas au milieu de l'ecran, dont la droite est prise par le panneau. */
  function oeilDeCarte() {
    const { OEIL, VUE } = HUBLOT, camera = new T.PerspectiveCamera(OEIL.champ, L / H, 1, 90); camera.position.set(0, OEIL.haut, OEIL.recul); camera.lookAt(0, 0, OEIL.vise); camera.setViewOffset(L, H, L / 2 - VUE.x - VUE.l / 2, 0, L, H); camera.updateMatrixWorld(); return camera;
  }
  const versMer = (large) => (q) => { const m = HUBLOT.monde(q, large / 2); return new T.Vector3(m.x, DECOR3D.MER, m.z); };

  /** Dessine une fois les deux mers, avec des iles ouvertes, fermees et gagnees : la premiere carte s'ouvre alors sans gel. Renvoie les decors, a garder. */
  async function prechaufferCartes() {
    const camera = oeilDeCarte(), cartes = [];
    for (const mer of [...new Set(D.ILES.map((i) => i.mer))]) {
      const ids = D.ILES.filter((i) => i.mer === mer).map((i) => i.id), iles = D.ILES.filter((i) => i.mer === mer).map((i) => ({ ...i, suite: i.suite.filter((s) => ids.includes(s)) })), livree = { teinte: '#2fae9f', embleme: 'ancre' }, flotte = { moi: { navire: 'merry', livree }, ou: () => ({ x: 50, y: 50, dx: 1, dy: 0 }), voiles: [{ x: 60, y: 60, navire: 'brick', livree }] }, etat = { ouvertes: ids.slice(1), gagnees: ids.slice(0, 4), teinte: '#2fae9f', flotte, large: 100, noms: D.MERS[mer].noms, murs: [{ x: 50, passe: 50 }] };
      await souffler(); const monde = await mener(CARTE3D.dresser(iles, etat, (i) => new T.Vector3((i.x % 100 - 50) / 5, DECOR3D.MER, (i.y - 50) / 7))); cartes.push(await essayer(monde.scene, camera, { distance: 20.2, marge: 3.4 }));
    }
    return cartes;
  }

  const PLAN_TEMOIN = ['~~~~~~', '~....~', '~.=_.~', '~~~~~~'];
  /**
   * Dessine une fois une ile minuscule ou tout se trouve : les decors de tous les climats, pleins puis perces, et chaque objet. Debarquer ne fige plus l'image.
   * Les effets apportent leurs lampes : un programme ne vaut que pour un nombre de lampes donne, le meme que dans `explorer`.
   */
  async function prechaufferIle() {
    await souffler(); const monde = ILE3D.construire({ plan: PLAN_TEMOIN, biome: 'port' }, ILE3D.echantillons(), 1), camera = creerCamera(), climats = Object.values(AMBIANCES).map((a) => a.props), de = async (taille) => { const l = []; for (const p of climats) { await souffler(); l.push(...p[taille].map((faire, k) => faire(k))); } return l; };
    const grands = await de('grand'), voiles = (await de('grand')).map(VOILES3D.percer); monde.scene.add(...grands, ...voiles, ...await de('moyen'), ...await de('petit')); allumer(monde.scene, []); const effets = EFFETS3D.creer(monde.scene, monde.ambiance, X.des(1));
    installerCamera(camera, PROMENADE); const vue = await essayer(monde.scene, camera, { distance: PROMENADE.d, marge: NET }); return vue && { scene: vue, voiles, effets };
  }
  const RECUL = 38; // assez loin pour voir tout le lieu d'un coup
  /** Dessine une fois un lieu ecrit a la main, { ile, objets }, ses grands decors perces : le premier debarquement ne fige plus l'image. Renvoie le decor, a garder. */
  async function prechaufferLieu({ ile, objets }) {
    await souffler(); const monde = await mener(ZONE3D.dresser(ile, objets, 1)), { angle, y, z } = monde.cadre, camera = creerCamera(angle * Math.PI / 180), voiles = monde.grands.map((v) => VOILES3D.percer(v.g)); allumer(monde.scene, []); const effets = EFFETS3D.creer(monde.scene, monde.ambiance, X.des(1)); // memes lampes que dans `explorer`
    installerCamera(camera, { x: 0, y, z, d: RECUL }); const vue = await essayer(monde.scene, camera, { distance: RECUL, marge: NET }); return vue && { monde, voiles, effets, scene: vue };
  }

  // --- geometrie : le combat raisonne en pixels d'ecran classiques -----------
  function versMonde(x, y) { const gy = (-56 + Math.sqrt(Math.max(0, 3136 + 16 * (y - 374)))) / 8; return { x: (x - 640) / (126 * RENDU.zoom(gy)), z: gy - 1.5 }; }
  const lieu = (x, sol, y) => { const m = versMonde(x, sol); return new T.Vector3(m.x, (sol - y) / 126 * 1.12, m.z); };

  function creerCamera(pente = PENTE) { const c = new T.PerspectiveCamera(29, L / H, 1, 60); c.userData = { pente, suivi: CAMERA.poser(REPOS), choc: { force: 0, quand: 0 } }; return c; }
  /** Place la camera d'emblee, sans trajet. */
  function installerCamera(c, pos) { c.userData.suivi = CAMERA.poser(pos); cadrer(c, 0, 0); }
  /** Mene la camera vers `but`. secousse : force du dernier coup. derive : lent balancement, pour les menus. */
  function placerCamera(c, but, dt, { secousse = 0, t = 0, derive = false } = {}) {
    const u = c.userData; u.suivi = CAMERA.suivre(u.suivi, but, dt); if (secousse >= CAMERA.SEUIL && secousse > u.choc.force) u.choc = { force: secousse, quand: t }; else if (secousse < 1) u.choc = { force: 0, quand: 0 };
    cadrer(c, derive ? Math.sin(t * 0.23) * 0.1 : 0, CAMERA.secouer(u.choc.force, (t - u.choc.quand) * 1000));
  }
  function cadrer(c, r, dy) { const { x, y, z, d } = c.userData.suivi.pos; const { pente } = c.userData; c.position.set(x + r, y + dy + Math.sin(pente) * d, z + Math.cos(pente) * d); c.lookAt(x + r * 0.4, y + dy, z); if (c.userData.penche) c.rotateZ(c.userData.penche); c.updateMatrixWorld(); }
  /** Un point a l'ecran. Ce qui est dans le dos de la camera se projetterait a l'envers : on le ramene juste devant elle, et il sort de l'ecran du bon cote. */
  function surEcran(c, v) { const q = v.clone().applyMatrix4(c.matrixWorldInverse), p = q.setZ(Math.min(q.z, -c.near)).applyMatrix4(c.projectionMatrix); return { x: (p.x + 1) * L / 2, y: (1 - p.y) * H / 2 }; }

  // --- personnages -----------------------------------------------------------
  const PIXEL_AVANT = 'uniform vec2 texel; uniform vec2 jour; uniform vec3 bordure; uniform float fondu; uniform float eclat; uniform float vif; uniform float aura; uniform vec3 lueur; uniform float presence;\n';
  const NUAGES = { jour: 0.24, nuit: 0.1 }, GRAND_JOUR = 1.8; // force de l'ombre des nuages ; GRAND_JOUR : un soleil plus faible que ca, c'est la nuit
  const ECLAIR = 0.05, eclatDe = (d) => (d.eclat ? d.eclat() * ECLAIR : 0); // ce que la foudre du lointain eclaircit de l'image
  const ombrages = (a) => (a.image && a.image.nuages !== undefined ? a.image.nuages : a.dedans || a.ferme || a.sousTerre ? 0 : a.soleil[1] >= GRAND_JOUR ? NUAGES.jour : NUAGES.nuit);

  const tirages = new WeakMap();
  /** Le tirage de l'image d'un lieu : ses couleurs, et le soleil qui deborde du cadre, du cote d'ou il vient. */
  function tirageDe(a) {
    if (!a.image) return null; if (!tirages.has(a)) { const [teinte, , [x, , z]] = a.soleil, { rais = 0, nuages, ...image } = a.image; tirages.set(a, { ...(a.horizon ? { loin: 60 } : {}), ...image, rais, halo: rais * 0.9, dore: teinte, ou: [0.5 + 0.66 * x / Math.hypot(x, z), z < 0 ? 1.1 : 1.3] }); } return tirages.get(a);
  }

  // Ceux a leur apogee ont un contour d'or. Celui qu'on a sacre bat du blanc a sa couleur (EVOLUTIONS.SACRES), avec une lueur dans le dos.
  const OR_APOGEE = [1.5, 1.12, 0.32], BLANC_SACRE = new T.Color(1.7, 1.6, 1.45), BATTEMENT = 520, LUEUR = { large: 1.75, haut: 1.6, force: 0.62 }; // LUEUR : large et haut, en hauteurs de corps
  /** De la plus claire a la plus sombre, pour le halo ; vive : celle du contour. */
  const TONS_SACRE = { luffy: { halo: ['255,226,206', '255,138,128', '232,48,84', '168,16,62'], vive: new T.Color(1.7, 0.36, 0.42) }, dragon: { halo: ['232,255,236', '142,240,184', '40,186,124', '14,112,92'], vive: new T.Color(0.3, 1.6, 0.92) }, loki: { halo: ['242,236,255', '196,170,255', '126,88,232', '64,40,150'], vive: new T.Color(0.95, 0.62, 1.8) } }, sacreDe = (id) => Object.keys(TONS_SACRE).find((k) => id.startsWith(k));
  // Un halo de sa couleur aux bords trames, comme le reste du dessin : plein au milieu, puis de moins en moins de points.
  const halo = (cle, TONS) => X.texture(`halo_${cle}`, () => X.sprite(144, 144, (c) => {
    const SEUILS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < 144; y++) for (let x = 0; x < 144; x++) { const d = Math.hypot(x - 71.5, y - 71.5) / 71.5, force = (1 - d) * 4 + SEUILS[(y % 4) * 4 + x % 4] / 16 - 0.5; if (d >= 1 || force < 0.35) continue; const n = Math.max(0, Math.min(3, 3 - Math.floor(force))); c.fillStyle = `rgba(${TONS[n]},${[0.85, 0.7, 0.5, 0.32][n]})`; c.fillRect(x, y, 1, 1); }
  }), { repete: false });
  /** Une lueur derriere lui, d'un sacre ou de la Zone : elle ne cache personne et ne fait pas d'ombre. */
  function lueurSacree(haut, qui, tons = TONS_SACRE[qui].halo) {
    const m = new T.Mesh(K.geo('lueurSacree', () => new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ map: halo(qui, tons), transparent: true, depthWrite: false, opacity: LUEUR.force, fog: false })); m.position.set(0, haut * 0.5, -0.09); m.scale.set(haut * LUEUR.large, haut * LUEUR.haut, 1); m.renderOrder = 1; return m;
  }

  /** Les eclairs du Haki (foudres.js) : une image derriere lui, une devant, qui claquent. */
  function porterFoudres(mesh, haut, { force, sorte }) {
    const f = haut / UNITE / FOUDRES.TETE * FOUDRES.FORCES[force].taille, map = X.texture(`foudres${force}${sorte}`, () => FOUDRES.planche(force, sorte), { repete: false });
    return [-0.05, 0.05].map((z, rang) => { const m = new T.Mesh(new T.PlaneGeometry(FOUDRES.L * f, FOUDRES.H * f), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false })); m.position.set((FOUDRES.L / 2 - FOUDRES.CORPS.x) * f, (FOUDRES.PIEDS - FOUDRES.H / 2) * f, z); m.renderOrder = rang ? 4 : 2; m.userData = { rang, n: -1 }; mesh.add(m); return m; });
  }
  /** L'aura d'Ombre (aura_ombre.js) : des flammes derriere lui, d'autres devant, et une flaque couchee sous ses pieds, avant les marques des cases. */
  const vives = {}, viveDe = (teinte) => vives[teinte] ||= AURA_OMBRE.battement(teinte).map((c) => new T.Color(c).multiplyScalar(1.5)), BATTRE_OMBRE = 640, ORDINAIRE = 86; // ORDINAIRE : la hauteur d'un corps, en pixels, voir statures.js
  function porterOmbre({ mesh, id, carrure }, teinte) {
    const f = AURA_OMBRE.echelle(PIXELS[id].haut * carrure, ORDINAIRE) / carrure / UNITE, fs = AURA_OMBRE.echelleSol(PIXELS[id].haut * carrure, ORDINAIRE) / carrure / UNITE, map = X.texture('auraombre' + teinte, () => AURA_OMBRE.planche(true, teinte), { repete: false });
    return [-0.06, 0.06, 0].map((z, rang) => {
      const sol = rang === 2, m = new T.Mesh(new T.PlaneGeometry(AURA_OMBRE.L * (sol ? fs : f), sol ? AURA_OMBRE.L * fs : AURA_OMBRE.H * f), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, ...(sol ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 } : {}) }));
      if (sol) m.rotation.x = -Math.PI / 2; else m.position.set(0, (AURA_OMBRE.PIEDS - AURA_OMBRE.H / 2) * f, z); m.renderOrder = [1.5, 4, 0.5][rang]; m.userData = { rang, n: -1 }; mesh.add(m); return m;
    });
  }
  /** La flaque reste au sol quand il saute. Dans la Zone, l'aura laisse la place a la sienne. */
  function flamber(o, v, ms, presence) {
    const calme = document.documentElement.dataset.animations === 'calmes', la = v.anim !== 'ko' && !v.transe, n = AURA_OMBRE.image(ms, v.decalage, calme), bas = 1 / AURA_OMBRE.RANGS, plein = AURA_OMBRE.L / AURA_OMBRE.H;
    o.ombre.forEach((m) => {
      const { rang } = m.userData, sol = rang === 2; m.visible = la && !(sol && v.plonge); m.material.opacity = v.alpha * presence; if (sol) m.position.y = 0.004 - (v.vol || 0) / UNITE / ETIRE; if (!m.visible || m.userData.n === n) return; m.userData.n = n;
      const { uv } = m.geometry.attributes, a = n / AURA_OMBRE.N, b = (n + 1) / AURA_OMBRE.N, haut = 1 - rang * bas, pied = haut - bas * (sol ? plein : 1); [[a, haut], [b, haut], [a, pied], [b, pied]].forEach(([x, y], i) => uv.setXY(i, x, y)); uv.needsUpdate = true;
    });
    if (!la) return; if (o.sacree) o.sacree.visible = false; o.uniformes.lueur.value.copy(viveDe(o.teinteOmbre)[0]).lerp(viveDe(o.teinteOmbre)[1], calme ? 0.3 : 0.5 + 0.5 * Math.sin(ms / BATTRE_OMBRE * Math.PI));
  }
  function claquer(o, v, ms, presence) {
    const debout = v.anim !== 'ko', n = FOUDRES.image(ms, v.decalage, document.documentElement.dataset.animations === 'calmes');
    o.foudres.forEach((m) => { m.visible = debout; m.material.opacity = v.alpha * presence; if (!debout || m.userData.n === n) return; m.userData.n = n; const { uv } = m.geometry.attributes, a = n / FOUDRES.N, b = (n + 1) / FOUDRES.N, haut = 1 - m.userData.rang / 2; [[a, haut], [b, haut], [a, haut - 0.5], [b, haut - 0.5]].forEach(([x, y], i) => uv.setXY(i, x, y)); uv.needsUpdate = true; });
  }

  /** Perso pixel : eclaire par le decor, lisere de lumiere cote soleil, disparition en pixels. */
  function creerPerso(id, { bord: couleurBord, soleil: [, , [, sy, sz]] }, versSoleil, carrure = 1, contour = null) {
    const p = PIXELS[id], g = new T.PlaneGeometry(1, 1), u = { texel: { value: new T.Vector2(1 / p.l, 1 / p.h) }, jour: { value: new T.Vector2(versSoleil, 1) }, bordure: { value: new T.Color(couleurBord) }, fondu: { value: 1 }, eclat: { value: 0 }, vif: { value: 1 }, presence: { value: 1 }, aura: { value: p.aura || contour ? 1 : 0 }, lueur: { value: contour ? new T.Color(contour).multiplyScalar(1.35) : new T.Color(...OR_APOGEE) } };
    const face = sz < 0 ? [sy / Math.hypot(sy, sz), sz / Math.hypot(sy, sz)] : [0.85, 0.53]; for (let i = 0; i < 4; i++) g.attributes.normal.setXYZ(i, 0, ...face); // a contre-jour, il se tourne vers la lumiere : on doit toujours bien le voir
    const m = new T.MeshLambertMaterial({ map: texture(id), alphaTest: 0.5, side: T.DoubleSide });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.fragmentShader = PIXEL_AVANT + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n vec2 grain = floor(vMapUv / texel); if (fract(sin(dot(grain, vec2(12.9898, 78.233))) * 43758.5) > fondu) discard; float vide = 1. - step(.5, texture2D(map, vMapUv + jour * texel).a); float cerne = 1. - step(.5, min(min(texture2D(map, vMapUv + vec2(texel.x, 0.)).a, texture2D(map, vMapUv - vec2(texel.x, 0.)).a), min(texture2D(map, vMapUv + vec2(0., texel.y)).a, texture2D(map, vMapUv - vec2(0., texel.y)).a)));').replace('#include <opaque_fragment>', 'outgoingLight = max(outgoingLight, diffuseColor.rgb * .6) * .94; outgoingLight += bordure * (diffuseColor.rgb * .8 + .12) * vide * .7; outgoingLight = mix(outgoingLight, lueur, aura * cerne); outgoingLight = mix(outgoingLight, vec3(1.15), eclat * .62) * vif;\n#include <opaque_fragment>\n gl_FragColor.a = presence;'); };
    m.customProgramCacheKey = () => 'perso'; const mesh = new T.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; const sacree = p.sacre ? lueurSacree(p.haut / UNITE, sacreDe(id)) : null; if (sacree) mesh.add(sacree); return { sacree, id, carrure: carrure * STATURES.de(id), mesh, uniformes: u, pose: null, sol: 0, versSoleil };
  }

  function poser(o, pose) {
    if (o.pose === pose) return; o.pose = pose; const [x, y, l, h, ax, ay] = pose, p = PIXELS[o.id], q = o.mesh.geometry.attributes, g = -ax / UNITE, d = (l - ax) / UNITE, haut = ay / UNITE, bas = (ay - h) / UNITE;
    [[g, haut], [d, haut], [g, bas], [d, bas]].forEach(([a, b], i) => q.position.setXYZ(i, a, b, 0)); [[x, y], [x + l, y], [x, y + h], [x + l, y + h]].forEach(([a, b], i) => q.uv.setXY(i, a / p.l, 1 - b / p.h)); q.position.needsUpdate = q.uv.needsUpdate = true;
  }

  const APRES_LES_CASES = 5; // plus que tous les marquages au sol
  /** Voir a travers quelqu'un : il se dessine apres les cases, et les laisse paraitre. presence : 1, on ne voit que lui. */
  function percer(o, presence) {
    const m = o.mesh.material, oui = presence < 1; if (m.transparent !== oui) { m.transparent = oui; m.needsUpdate = true; o.mesh.renderOrder = oui ? APRES_LES_CASES : 0; }
    o.uniformes.presence.value = presence; if (o.sacree) o.sacree.material.opacity *= presence; if (o.zone) o.zone.lueur.material.opacity *= presence;
  }

  const OMBRE = '#3d2f74'; // une ombre volee (ombres.js) : le meme dessin, presque eteint
  const FOULEE = 1.7; // longueur d'un tour de marche complet, en hauteurs de corps
  /** L'image de marche de celui qui a parcouru `chemin` cases, si sa planche en a une : elle avance avec le sol, ses pieds ne patinent pas. haut : sa hauteur, en cases. */
  function pasDe(id, chemin, haut) { const l = PIXELS[id].anims.marche || []; return l.length ? l[Math.floor(chemin / (FOULEE * haut) * l.length) % l.length] : null; }

  function choisirPose(id, v, ms) {
    const anims = PIXELS[id].anims, liste = anims[v.anim] && anims[v.anim].length ? anims[v.anim] : anims.attente, n = liste.length;
    if (v.anim === 'attaque') return liste[Math.min(n - 1, Math.floor(v.prog * n))]; if (n === 1) return liste[0];
    const i = Math.floor((ms + v.decalage) / (v.anim === 'ko' ? 420 : 190)) % (2 * n - 2); return liste[i < n ? i : 2 * n - 2 - i];
  }

  /** Le contour et la lueur d'un sacre battent comme un tambour. */
  function battre(o, v, ms) { const calme = document.documentElement.dataset.animations === 'calmes', b = calme ? 0.5 : 0.5 + 0.5 * Math.sin(ms / BATTEMENT * Math.PI); o.uniformes.lueur.value.copy(BLANC_SACRE).lerp(TONS_SACRE[sacreDe(o.id)].vive, b); o.sacree.material.opacity = LUEUR.force * (0.72 + 0.28 * b) * v.alpha; }
  /** De la plus claire a la plus sombre, les quatre teintes d'une lueur de cette couleur. */
  const degrader = (ton) => { const q = [1, 3, 5].map((i) => parseInt(ton.slice(i, i + 2), 16)); return [0.75, 0.3, 0, -0.38].map((p) => q.map((v) => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p)).join(',')); };
  const TAMBOUR = 300; // en ms : dans la Zone, le coeur bat plus vite que celui d'un sacre
  /** Dans la Zone (v.transe, sa couleur), son contour et une lueur dans son dos battent de cette couleur. Quand elle finit, il retrouve les siens. */
  function embraser(o, v, ms) {
    const ton = v.transe || null, u = o.uniformes; if (!ton && !o.zone) return;
    if (!ton) { o.mesh.remove(o.zone.lueur); o.zone.lueur.material.dispose(); u.aura.value = o.zone.aura; u.lueur.value = o.zone.contour; if (o.sacree) o.sacree.visible = true; o.zone = null; return; }
    if (!o.zone) { const lueur = lueurSacree(PIXELS[o.id].haut / UNITE, `zone_${ton}`, degrader(ton)); o.mesh.add(lueur); o.zone = { lueur, aura: u.aura.value, contour: u.lueur.value, vive: new T.Color(ton).multiplyScalar(1.7) }; u.aura.value = 1; u.lueur.value = new T.Color(); if (o.sacree) o.sacree.visible = false; }
    const b = document.documentElement.dataset.animations === 'calmes' ? 0.4 : 0.5 + 0.5 * Math.sin(ms / TAMBOUR * Math.PI); u.lueur.value.copy(BLANC_SACRE).lerp(o.zone.vive, b); o.zone.lueur.material.opacity = (0.66 + 0.3 * b) * v.alpha;
  }
  /** surface(x, z) : hauteur de l'eau ou plonge celui qui tombe. */
  function animerPerso(o, v, ms, dt, hauteurSol, surface) {
    const m = versMonde(v.x, v.y), couche = v.anim === 'ko' && !PIXELS[o.id].anims.ko.length; o.sol += (hauteurSol(m.x, m.z) - o.sol) * (1 - Math.exp(-dt / 55)); poser(o, choisirPose(o.id, v, ms));
    const souffle = v.anim === 'attente' ? 1 + Math.sin((ms + v.decalage) / 320) * 0.012 : 1; const chute = v.plonge ? v.plonge * v.plonge : 0, y = chute ? o.sol * (1 - chute) + (surface(m.x, m.z) - PIXELS[o.id].haut / UNITE * ETIRE * o.carrure * 1.04) * chute : o.sol; o.mesh.position.set(m.x, y + 0.012 + (v.vol || 0) / UNITE, m.z + 0.06); o.mesh.scale.set(v.sens * o.carrure, ETIRE * souffle * o.carrure, 1); o.mesh.rotation.z = couche ? 1.25 * v.sens : 0;
    if (o.sacree && !v.transe) battre(o, v, ms); embraser(o, v, ms); o.uniformes.fondu.value = v.alpha; o.uniformes.eclat.value = Math.min(1, v.flash); o.uniformes.jour.value.x = o.versSoleil * v.sens; o.mesh.visible = v.alpha > 0.01; o.mesh.castShadow = v.alpha > 0.5;
  }

  // --- marquages au sol ------------------------------------------------------
  const plat = () => K.geo('dessusCase', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; });
  function creerMarques(scene) {
    const cases = [], poserPlan = (map, ordre) => { const m = new T.Mesh(plat(), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = ordre; scene.add(m); return m; };
    const blanc = X.texture('plein', () => X.sprite(4, 4, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); })), cadre = X.texture('cadre', X.cadre, { repete: false }), rayures = X.texture('hachures', X.hachures, { repete: false });
    for (let y = 0; y < R.LIGNES; y++) for (let x = 0; x < R.COLS; x++) { const fond = poserPlan(blanc, 1), bord = poserPlan(cadre, 2); fond.scale.setScalar(0.9); bord.scale.setScalar(0.96);
      const menace = poserPlan(rayures, 2); menace.scale.setScalar(0.94); cases.push({ x, y, fond, bord, menace }); }
    const anneau = poserPlan(X.texture('anneau', X.anneau, { repete: false }), 3); return { cases, anneau, liberer: () => { [...cases.flatMap((c) => [c.fond, c.bord, c.menace]), anneau].forEach((m) => m.material.dispose()); } };
  }

  function majMarques(M, S, t, hauteurCase, actif) {
    const pouls = 0.82 + Math.sin(t * 4.2) * 0.18;
    M.cases.forEach((c) => {
      const cle = c.x + ',' + c.y, genre = R.terrainEn(S.e, c.x, c.y) === 'bloc' ? null : Object.keys(COULEURS).find((k) => S.surbrillance[k].has(cle)), vise = S.survol && S.survol.x === c.x && S.survol.y === c.y, y = hauteurCase(c.x, c.y) + 0.02;
      const menacee = S.surbrillance.menaces.has(cle); c.menace.visible = (menacee || S.surbrillance.flots.has(cle)) && R.terrainEn(S.e, c.x, c.y) !== 'bloc'; c.menace.material.color.set(menacee ? VIOLET : FLOT).multiplyScalar(1.5); c.menace.position.set(c.x - 3.5, y + 0.006, c.y - 1.5); c.menace.material.opacity = 0.95 * pouls;
      c.bord.material.depthTest = R.terrainEn(S.e, c.x, c.y + 1) !== 'bloc'; // derriere un bloc, le cadre de la case se voit a travers
      [c.fond, c.bord].forEach((m, i) => { m.visible = Boolean(genre || (vise && i)); m.position.set(c.x - 3.5, y + i * 0.004, c.y - 1.5); }); if (!genre && !vise) return;
      const [couleur, force] = genre ? COULEURS[genre] : ['#fff2cf', 0.8]; c.fond.material.color.set(couleur); c.fond.material.opacity = force * 0.42 * pouls; c.bord.material.color.set(vise ? '#fff6dc' : couleur).multiplyScalar(vise ? 1.7 : 1.35); c.bord.material.opacity = vise ? 1 : force;
    });
    M.anneau.visible = Boolean(actif); if (!actif) return; M.anneau.position.set(actif.o.mesh.position.x, actif.o.sol + 0.03, actif.o.mesh.position.z); M.anneau.rotation.y = t * 0.7; M.anneau.scale.setScalar(1.02 + Math.sin(t * 5) * 0.05); M.anneau.material.color.set(actif.mien ? '#ffd76a' : '#ff6a4a').multiplyScalar(1.6); M.anneau.material.opacity = 0.95;
  }

  // --- combat ----------------------------------------------------------------
  const theatreDe = ({ lieu, biome, graine }) => lieu || (AMBIANCES[biome].navire ? null : LIEUX_LIBRES.theatre(biome, graine));
  /** Le decor d'un combat, par morceaux : le vrai lieu si on le connait (lieu : voir ARENE3D), sinon un vrai lieu du meme climat, sinon le pont d'un navire. cases : faux pour un fond de menu, ou l'on ne se bat pas. */
  function* dresserDecor({ lieu, biome, graine, livrees, cases }, terrain) {
    const ou = theatreDe({ lieu, biome, graine }), barrage = OBSTACLES.famille(ou && ou.ile, biome); if (ou) { try { const d = yield* ARENE3D.dresser(ou, graine, { terrain, cases }); if (d) return { ...d, barrage }; } catch (err) { console.warn('Arene du lieu impossible, retour au decor du climat', err); } }
    const d = DECOR3D.construire(biome, graine, { terrain, livrees }); return { ...d, nom: biome, barrage, mare: DECOR3D.MARE, feux: d.lampes.map((p) => [p, '#ffb45e', 9]) };
  }
  /** Monte la vue pour la scene S. Renvoie l'interface commune aux deux rendus. */
  function creerVue(S, config) {
    oublierAvance(); const { toile } = preparer(), dessus = document.createElement('canvas'), loin = ({ uid }) => { const v = S.vis[uid]; return { x: v.x, y: v.y, h: 110 }; }, decor = parMorceaux(dresserDecor(config, S.e.terrain)); arreterFond(); dessus.width = L * reglages.calque; dessus.height = H * reglages.calque; dessus.className = 'toile';
    return { noeuds: [toile, dessus], toile: dessus, ...dresserApres(toile, () => monterCombat(S, config, dessus, decor.prendre()), [decor.avancer], { caseSous: () => null, uniteSous: () => null, tete: (uid) => loin({ uid }), sol: RENDU.proj }) };
  }
  function monterCombat(S, config, dessus, decor) {
    const { gl } = preparer(), alea = X.des(config.graine + 5), camera = creerCamera(), effets = EFFETS3D.creer(decor.scene, decor.ambiance, alea, plancheDe), marques = creerMarques(decor.scene);
    const c = dessus.getContext('2d'), versSoleil = Math.sign(decor.ambiance.soleil[2][0]), persos = {}, bulles = {};
    /** Donne un corps aux combattants, ceux du debut comme ceux des vagues. */
    const allureDe = (u) => [EVOLUTIONS.image(u), u.carrure || 1, u.halo || '', u.rois || 0, u.eclairs || ''].join(), oter = (o) => { decor.scene.remove(o.mesh); [o.mesh, ...(o.foudres || []), ...(o.ombre || [])].forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); };
    /** Un corps neuf, a la place de celui qu'il avait : un chef qui change de phase change d'image. */
    const incarnerUn = (u) => { const avant = persos[u.uid], o = creerPerso(EVOLUTIONS.image(u), decor.ambiance, versSoleil, u.carrure, u.halo); if (u.ombre) o.mesh.material.color.set(OMBRE); if (avant) { o.sol = avant.sol; oter(avant); } const eclairs = FOUDRES.de(u); if (eclairs) o.foudres = porterFoudres(o.mesh, PIXELS[o.id].haut, eclairs); if (AURA_OMBRE.de(u)) { o.teinteOmbre = u.halo; o.ombre = porterOmbre(o, u.halo); } o.allure = allureDe(u); persos[u.uid] = o; decor.scene.add(o.mesh); if (!bulles[u.uid]) bulles[u.uid] = creerBulle(decor.scene); };
    const incarner = () => S.e.unites.filter((u) => !persos[u.uid] || persos[u.uid].allure !== allureDe(u)).forEach(incarnerUn); incarner();
    let terrain = null, socle = null, lampes = [];
    const hauteurCase = (x, y) => (terrain && terrain[x + ',' + y] === 'hauteur' ? 0.32 : 0), hauteurSol = (x, z) => hauteurCase(Math.round(x + 3.5), Math.round(z + 1.5));
    const lierTerrain = () => { if (S.e.terrain === terrain) return; terrain = S.e.terrain; if (socle) { decor.scene.remove(socle); rangerDrapeaux(); } lampes.forEach((l) => decor.scene.remove(l)); socle = DECOR3D.construireTerrain(terrain, decor.ambiance, decor.nom, decor.barrage); decor.scene.add(socle); lampes = allumer(decor.scene, [...decor.feux, ...socle.userData.lampes.slice(0, 2).map((p) => [p, '#ff7a30', 3])]); };
    const rangerDrapeaux = () => socle.userData.bornes.forEach((b) => b.drapeau.material.dispose());
    /** Drapeau des bornes : la couleur de celui qui les tient. */
    const hisser = (t) => { DRAPEAUX3D.souffler(S.calme ? 0 : t); socle.userData.bornes.forEach(({ x, y, drapeau }) => { const c = RENDU.DRAPEAUX[RENDU.tenant(S, x, y)]; drapeau.material.color.set(c); drapeau.material.emissive.set(c); }); };
    const surface = () => (S.e.large ? DECOR3D.MER : decor.mare), solEffet = (x, z) => (R.estMer(S.e, Math.round(x + 3.5), Math.round(z + 1.5)) ? surface() : hauteurSol(x, z));
    const lieuSol = (x, sol, y) => { const p = lieu(x, sol, y); return p.setY(p.y + solEffet(p.x, p.z)); };
    lierTerrain(); installerCamera(camera, reglages.regard(S.calme ? REPOS : { ...REPOS, d: 14.6, y: 0.9 })); const prete = appreterScene(decor.scene, camera); let suite = null, prevu = null, fete = config.fete ? { lieu: config.lieu, biome: config.biome, graine: config.fete } : null;
    /** Une fois le combat a l'ecran, on prepare en douce ce qu'il montrera plus tard : un effet de chaque sorte, quelqu'un que l'on voit a travers, et la lueur de la Zone. */
    function prevoir() {
      effets.prevoir(S.formes); prevu = creerPerso(persos[S.e.unites[0].uid].id, decor.ambiance, versSoleil); percer(prevu, 0.5); prevu.mesh.add(new T.Mesh(prevu.mesh.geometry, new T.MeshBasicMaterial({ map: X.texture('anneau', X.anneau, { repete: false }), transparent: true, depthWrite: false, fog: false }))); prevu.mesh.visible = false; decor.scene.add(prevu.mesh);
      return appreterScene(decor.scene, camera, PEU);
    }

    const tete = (uid) => { const o = persos[uid], h = PIXELS[o.id].haut / UNITE * ETIRE * o.carrure, p = o.mesh.position, bas = surEcran(camera, p), haut = surEcran(camera, p.clone().setY(p.y + h)); return { x: bas.x, y: bas.y, h: bas.y - haut.y }; };
    const cible = () => { if (!S.devant || S.calme) return REPOS; const p = persos[S.devant].mesh.position; return { x: p.x * 0.16, y: 0.56, z: REPOS.z + (p.z + 0.3) * 0.1, d: 12.4 }; }; // un leger rapprochement : la scene doit rester lisible

    function dessiner(ms, dt) {
      if (!prete()) return; const t = ms / 1000; lierTerrain(); incarner(); hisser(t); surveiller(dt); S.e.unites.forEach((u) => { animerPerso(persos[u.uid], S.vis[u.uid], ms, dt, hauteurSol, surface); percer(persos[u.uid], S.presence); if (persos[u.uid].foudres) claquer(persos[u.uid], S.vis[u.uid], ms, S.presence); if (persos[u.uid].ombre) flamber(persos[u.uid], S.vis[u.uid], ms, S.presence); persos[u.uid].uniformes.vif.value = EFFETS3D.compenser(S.voile.force); majBulle(bulles[u.uid], u, persos[u.uid], t); }); placerCamera(camera, reglages.regard(cible()), dt, { secousse: S.calme ? 0 : S.secousse, t }); if (decor.suivre) decor.suivre(camera); decor.animer(t, S.calme);
      lampes.forEach((l, i) => { l.intensity = l.userData.force * (S.calme ? 1 : 0.9 + Math.sin(t * 7 + i * 3) * 0.06 + Math.sin(t * 13 + i) * 0.05); });
      const a = S.e.fini ? null : R.unite(S.e, S.e.actif); majMarques(marques, S, t, hauteurCase, a && { o: persos[a.uid], mien: a.camp === S.moi }); effets.maj(S, t, H * moteur.echelle / (2 * Math.tan(camera.fov * Math.PI / 360)), lieuSol);
      const orage = S.effets.find((f) => f.fx === 'foudre' && f.p >= 0 && f.p < 0.25); peindre(decor.scene, camera, { distance: camera.userData.suivi.pos.d - 0.4, marge: NET, eclair: orage && !S.calme ? 0.12 * (1 - S.voile.force * 0.75) : eclatDe(decor), temps: S.calme ? 0 : t, nuages: ombrages(decor.ambiance), tirage: tirageDe(decor.ambiance) });
      c.setTransform(dessus.width / L, 0, 0, dessus.height / H, 0, 0); c.clearRect(0, 0, L, H); RENDU.dessinerInterface(c, S, tete, (f) => { const p = lieu(f.x, f.sol, f.y); return surEcran(camera, p.setY(p.y * ETIRE + persos[f.uid].sol)); }, solEcran);
      if (suite) suite(); else if (reglages.souffler) suite = prevoir(); else { suite = () => {}; effets.prevoir(S.formes); moteur.image.compiler(decor.scene, camera).catch((e) => console.warn('Attaques non preparees : ' + e.message)); } // la carte graphique y travaille pendant que le combat s'ouvre
      if (fete && S.e.fini && (S.e.fini === 'victoire') === (S.moi === 'joueur')) try { avancerFond(fete, camera); } catch (e) { console.warn('Décor de victoire non préparé', e); avance = fete = null; }
    }
    const rayon = new T.Raycaster(), sol = new T.Plane(new T.Vector3(0, 1, 0), 0), impact = new T.Vector3(), solEcran = (x, y) => surEcran(camera, new T.Vector3(x - 3.5, 0.03, y - 1.5));
    function caseSous(px, py) {
      rayon.setFromCamera(new T.Vector2(px / L * 2 - 1, 1 - py / H * 2), camera);
      for (const h of [0.32, 0]) { sol.constant = -h; if (!rayon.ray.intersectPlane(sol, impact)) continue; const x = Math.round(impact.x + 3.5), y = Math.round(impact.z + 1.5); if (x >= 0 && x < R.COLS && y >= 0 && y < R.LIGNES && hauteurCase(x, y) === h) return { x, y }; } return null;
    }
    const uniteSous = (S2, px, py, pres) => RENDU.designer(R.vivants(S.e), px, py, (u) => ({ ...tete(u.uid), carrure: persos[u.uid].carrure }), pres);
    const liberer = () => { rangerDrapeaux(); Object.values(persos).flatMap((o) => [...(o.foudres || []), ...(o.ombre || [])]).forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); if (prevu) prevu.mesh.children.forEach((q) => q.material.dispose()); [...Object.values(persos), prevu].filter(Boolean).forEach((o) => { o.mesh.geometry.dispose(); o.mesh.material.dispose(); }); Object.values(bulles).forEach((b) => b.material.dispose()); marques.liberer(); effets.liberer(); decor.liberer(); gl.renderLists.dispose(); };
    return { dessiner, caseSous, uniteSous, liberer, tete, sol: solEcran, prete };
  }

  /** Bouclier de garde : une bulle pixel autour du perso. */
  function creerBulle(scene) { const m = new T.Mesh(K.geo('bulle', () => new T.PlaneGeometry(1.25, 1.6)), new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; uniform float t; void main(){ vec2 q = (floor(vU*46.)+.5)/23.-1.; float r = length(q), b = step(r,.96)*step(.86,r), v = step(r,.96)*(.1+.1*step(.9,fract(q.y*2.-t*.6))); gl_FragColor = vec4(vec3(.5,.8,.98), b*.6+v); }' })); m.renderOrder = 6; m.visible = false; scene.add(m); return m; }
  function majBulle(b, u, o, t) { b.visible = u.pv > 0 && Boolean(u.garde || u.etats.bouclier); if (!b.visible) return; b.position.copy(o.mesh.position); b.position.y += 0.68; b.position.z += 0.2; b.material.uniforms.t.value = t; }

  // --- ile a explorer --------------------------------------------------------
  const PROMENADE = { angle: 27, y: 0.75, z: -0.9, d: 12.6, x0: -9.5, x1: 9.5, z0: -5.5, z1: 5.5 };
  const RAYON_LAMPES = 11, ALLUMAGE = 160; // RAYON_LAMPES : au-dela, une lampe ne sert a rien ; ALLUMAGE : en ms, pour passer d'une lampe a l'autre
  /** Une ile sur un plan de 30 x 18, mise au format des zones ecrites a la main. */
  function monterIle(ile, objets, graine) {
    const m = ILE3D.construire(ile, objets, graine), feux = objets.filter((o) => ['feu', 'phare'].includes(o.genre)).map((o) => { const phare = o.genre === 'phare'; return { lieu: [ILE3D.versX(o.x), phare ? ILE3D.LAMPE : 0.7, ILE3D.versZ(o.y) + 0.3], teinte: phare ? '#ffe2a0' : '#ff9a40', force: phare ? 26 : 4.5, cle: phare ? o.cle : null, selon: phare }; });
    return { ...m, grands: m.grands.map((g) => ({ g })), versX: ILE3D.versX, versZ: ILE3D.versZ, hauteur: () => 0, surface: () => 0, etages: [0], lampes: feux, cadre: PROMENADE };
  }
  /** Un lieu ou l'on marche, par morceaux. */
  function* dresserMonde(ile, objets, graine) { return ile.legende || ile.interieur ? yield* ZONE3D.dresser(ile, objets, graine) : monterIle(ile, objets, graine); }

  /** Cinq lampes pour tout le decor : elles vont eclairer les points lumineux les plus proches du joueur. */
  function eclairage(scene, points) {
    const lampes = allumer(scene, []).map((l) => ({ l, vise: null, part: 0 }));
    return function eclairer(x, z, etats, dt, t, calme) {
      const proches = points.filter((q) => ZONE3D.brille(q, etats)).map((q) => ({ q, loin: Math.hypot(q.lieu[0] - x, q.lieu[2] - z) })).filter((v) => v.loin < RAYON_LAMPES).sort((a, b) => a.loin - b.loin).slice(0, LAMPES).map((v) => v.q);
      const libres = proches.filter((q) => !lampes.some((v) => v.vise === q)), pas = calme ? 1 : dt / ALLUMAGE;
      lampes.forEach((v, i) => {
        const garde = proches.includes(v.vise); v.part = Math.max(0, Math.min(1, v.part + (garde ? pas : -pas))); if (!garde && v.part === 0) { v.vise = libres.shift() || null; if (v.vise) { v.l.color.set(v.vise.teinte); v.l.position.set(...v.vise.lieu); } }
        v.l.intensity = v.vise ? v.vise.force * LAMPE.part * v.part * (calme ? 1 : 0.94 + Math.sin(t * 7 + i * 3) * 0.06) : 0;
      });
    };
  }
  const PAS_DE_PORTE = 0.48, A_VOIR = ['porte', 'coffre', 'carnet', 'chose']; // ce qu'un grand decor ne doit pas cacher quand le joueur est a cote, en plus des gens

  const COUCHE = 1.45, REBOND = 0.05; // COUCHE : l'angle de quelqu'un tombe sur le dos ; REBOND : hauteur d'un pas, en cases
  const DESCENTE = 0.05, FOND = -0.6; // DESCENTE : pas du rayon vers le sol, en hauteur ; FOND : plus bas que la pente des plages
  /** L'arrivee : la premiere fois qu'on voit un lieu, l'oeil part bas et loin, sur l'horizon, puis revient au capitaine. ms : sa duree ; d, y, nord : le recul, la hauteur et l'avance de depart ; presse : combien de fois plus vite des qu'on marche. */
  const ARRIVEE = { ms: 3000, d: 3.6, y: 0.7, nord: 4, presse: 5 }, dejaVus = new WeakSet();
  /** Vue d'une ile ou d'une zone a parcourir : meme interface que ILE2D. */
  function explorer(ile, objets, graine) {
    oublierAvance(); const { toile } = preparer(), dessus = document.createElement('canvas'), monde = parMorceaux(dresserMonde(ile, objets, graine)); arreterFond(); dessus.width = L * reglages.calque; dessus.height = H * reglages.calque; dessus.className = 'toile';
    return { noeuds: [toile, dessus], toile: dessus, ...dresserApres(toile, () => monterPromenade(ile, objets, graine, dessus, monde.prendre()), [monde.avancer], { caseSous: () => null, ecranDe: () => ({ x: L / 2, y: H / 2 }) }) };
  }
  function monterPromenade(ile, objets, graine, dessus, monde) {
    const { gl } = preparer(), { scene, ambiance, poses, cadre } = monde, camera = creerCamera(cadre.angle * Math.PI / 180), air = new T.Group(), effets = EFFETS3D.creer(air, ambiance, X.des(graine + 5)), versSoleil = Math.sign(ambiance.soleil[2][0]), persos = new Map();
    const c = dessus.getContext('2d'), vide = { effets: [], particules: [], calme: false }, eclairer = eclairage(scene, monde.lampes);
    let arrivee = cadre.nord && !dejaVus.has(ile) ? 1 : 0, elan = 0, dernier = null; dejaVus.add(ile); // elan : ce qu'il reste du mouvement d'arrivee, de 1 a 0, adouci
    const arriver = ({ x, y }, dt, calme) => { const marche = dernier && (dernier.x !== x || dernier.y !== y); dernier = { x, y }; arrivee = calme ? 0 : Math.max(0, arrivee - dt / ARRIVEE.ms * (marche ? ARRIVEE.presse : 1)); elan = arrivee * arrivee * (3 - 2 * arrivee); };
    /** Au nord d'un lieu, l'oeil s'abaisse et l'horizon se decouvre. De 0, au sud, a 1, au bout. */
    const auNord = (z) => { if (!cadre.nord) return 0; const k = Math.max(0, Math.min(1, 1 - (z - cadre.z0) / ((cadre.z1 - cadre.z0) * cadre.nord.part))); return k * k * (3 - 2 * k); };
    const incliner = (z) => { pente = (cadre.angle + Math.max(elan, auNord(z)) * ((cadre.nord ? cadre.nord.angle : cadre.angle) - cadre.angle)) * Math.PI / 180; etire = 1 / Math.cos(pente); camera.userData.pente = pente; };
    const reperes = MARQUES3D.creer(scene, (x, y, haut) => point(x, y, haut)), anneau = new T.Mesh(plat(), new T.MeshBasicMaterial({ map: X.texture('anneau', X.anneau, { repete: false }), transparent: true, depthWrite: false, color: new T.Color('#ffd76a').multiplyScalar(1.6) })); scene.add(air, anneau);
    const oiseaux = NUEES3D.creer(scene, monde), voiles = VOILES3D.creer(monde), viser = CAMERA.devancer(CAMERA.AVANCE), AVANT_DE_PALIR = 20; let images_ = 0, pret = false, penche = 0, droit = 0, pente = cadre.angle * Math.PI / 180, etire = 1 / Math.cos(pente); // penche : dans une epave, l'image s'incline ; droit : l'angle qui garde debout les gens et ce qui pend
    const point = (x, y, haut) => new T.Vector3(monde.versX(x), monde.hauteur(x, y) + haut, monde.versZ(y)), seuils = (ile.batiments || []).filter((b) => b.porte !== undefined && !b.loin).map((b) => point(b.x + b.porte, b.y + b.p - 1, 0).add(new T.Vector3(0, 0, PAS_DE_PORTE))); // seuils : les portes des maisons, vues de la rue

    function placer(a, ms, dt, calme) {
      const sol = monde.hauteur(a.x, a.y), teinte = a.aura || null, vieux = persos.get(a.cle); if (vieux && vieux.teinteOmbre !== teinte) { oter(vieux); persos.delete(a.cle); }
      if (!persos.has(a.cle)) { const o = creerPerso(a.id, ambiance, versSoleil); o.teinteOmbre = teinte; if (teinte) o.ombre = porterOmbre(o, teinte); o.sol = sol; o.ici = a; o.chemin = 0; scene.add(o.mesh); persos.set(a.cle, o); }
      const o = persos.get(a.cle), taille = a.echelle || o.carrure; o.sol += (sol - o.sol) * (1 - Math.exp(-dt / 45)); o.chemin += Math.min(1, Math.hypot(a.x - o.ici.x, a.y - o.ici.y)); o.ici = { x: a.x, y: a.y };
      const court = a.anim === 'course' && a.pas !== undefined && !calme, marche = court ? pasDe(a.id, o.chemin, PIXELS[a.id].haut / UNITE * taille) : null, saut = court && !marche ? Math.abs(Math.sin(a.pas * Math.PI)) * REBOND : 0; poser(o, marche || choisirPose(a.id, a, ms));
      o.mesh.position.set(monde.versX(a.x), o.sol + 0.012 + saut + (a.leve || 0), monde.versZ(a.y) + 0.06); o.mesh.rotation.z = a.couche ? droit + a.sens * COUCHE : droit; if (a.couche) o.mesh.position.y += 0.3 * taille; o.mesh.scale.set(a.sens * taille, taille * etire * (a.anim === 'attente' ? 1 + Math.sin((ms + a.decalage) / 320) * 0.012 : 1), 1); o.uniformes.jour.value.x = versSoleil * a.sens; o.mesh.castShadow = !a.sansOmbre; o.vu = true; if (o.ombre) flamber(o, { anim: a.anim, decalage: a.decalage, alpha: 1 }, ms, 1);
    }
    /** Un objet pousse rejoint sa nouvelle case en douceur. */
    function glisserObjet(q, e, dt, calme) { const { px, pz, x, y } = q.userData.depart, part = calme ? 1 : 1 - Math.exp(-dt / 60); q.position.x += (px + e.x - x - q.position.x) * part; q.position.z += (pz + e.y - y - q.position.z) * part; }
    const oter = (o) => { scene.remove(o.mesh); o.mesh.geometry.dispose(); o.mesh.material.dispose(); };
    const attendu = reglages.souffler ? creerPerso(Object.keys(planches)[0] || Object.keys(PIXELS)[0], ambiance, versSoleil) : null; if (attendu) { attendu.mesh.visible = false; scene.add(attendu.mesh); } // il tient la place du capitaine, le temps de preparer ce qui le dessinera
    const prete = appreterScene(scene, camera);
    function dessiner(ms, dt, s) {
      if (!prete()) return; if (attendu && attendu.mesh.parent) oter(attendu); images_ += 1; if (images_ === AVANT_DE_PALIR) moteur.image.compiler(voiles.echantillons(), camera, scene).catch((e) => console.warn('Decors pales non prepares : ' + e.message)); arriver(s.heros, dt, s.calme); const t = ms / 1000, hx = monde.versX(s.heros.x), hz = monde.versZ(s.heros.y), hy = monde.hauteur(s.heros.x, s.heros.y), ou = s.vise || s.heros, vx = monde.versX(ou.x), vy = monde.versZ(ou.y), vu = s.calme ? { x: vx, y: vy } : viser(vx, vy, dt), vz = Math.max(cadre.z0, Math.min(cadre.z1, vu.y)), large = Math.max(elan, auNord(vz)), but = { x: Math.max(cadre.x0, Math.min(cadre.x1, vu.x)), y: cadre.y + hy + large * (cadre.nord ? cadre.nord.y : 0) + elan * ARRIVEE.y, z: Math.max(cadre.z0, vz - elan * ARRIVEE.nord) + cadre.z, d: cadre.d + large * (cadre.nord ? cadre.nord.d : 0) + elan * ARRIVEE.d }; vide.calme = s.calme; surveiller(dt); penche = CAMERA.pencher(penche, s.penche || 0, dt, s.calme || !pret); camera.userData.penche = penche; droit = CAMERA.redresser(penche, pente); (monde.pendus || []).forEach((n) => { n.rotation.z = droit; });
      persos.forEach((o) => { o.vu = false; }); s.acteurs.forEach((a) => placer(a, s.calme ? 0 : ms, dt, s.calme)); persos.forEach((o, cle) => { if (!o.vu) { oter(o); persos.delete(cle); } });
      objets.forEach((o) => { const q = poses.get(o.cle), e = s.etats[o.cle]; if (!q) return; q.visible = Boolean(e && e.visible); if (!e) return; if (q.userData.ouvrir) q.userData.ouvrir(e.ouvert); if (q.userData.allumer) q.userData.allumer(e.allume); if (q.userData.orienter) q.userData.orienter(e.angle); if (e.x !== undefined) glisserObjet(q, e, dt, s.calme); }); reperes.maj(s.sols || [], s.jets || [], t, s.calme);
      const cibles = [...seuils, ...objets.filter((o) => A_VOIR.includes(o.genre) && !o.decor && s.etats[o.cle] && s.etats[o.cle].visible).map((o) => { const g = poses.get(o.cle); return g && { x: g.position.x, y: g.position.y, z: g.position.z, g }; }).filter(Boolean), ...s.acteurs.filter((a) => !a.suite && a.cle !== 'moi').map((a) => persos.get(a.cle).mesh.position)];
      oiseaux.maj(s.nuees || [], droit, etire); anneau.visible = Boolean(s.but); if (s.but) { anneau.position.copy(point(s.but.x, s.but.y, 0.03)); anneau.scale.setScalar(0.7); }
      incliner(!pret || s.calme ? vz : camera.userData.suivi.pos.z - cadre.z); if (!pret || s.calme) installerCamera(camera, but); else placerCamera(camera, but, dt, { t }); pret = true; if (monde.horizon) monde.horizon.suivre(camera); voiles.maj({ joueur: { x: hx, y: hy, z: hz }, cibles, camera, dt, ms, calme: s.calme, h: H * moteur.echelle }); const { pos } = camera.userData.suivi; eclairer(pos.x, pos.z, s.etats, dt, t, s.calme); monde.suivre(pos.x, pos.z); effets.centrer(pos.x, pos.y - cadre.y, pos.z - cadre.z); monde.animer(t, s.calme);
      effets.maj(vide, t, H * moteur.echelle / (2 * Math.tan(camera.fov * Math.PI / 360)), lieu); peindre(scene, camera, { distance: pos.d - 0.3, marge: NET + 0.8, eclair: eclatDe(monde), temps: s.calme ? 0 : t, nuages: ombrages(ambiance), tirage: tirageDe(ambiance) });
      c.setTransform(dessus.width / L, 0, 0, dessus.height / H, 0, 0); c.clearRect(0, 0, L, H); s.marques.forEach((m) => { const q = surEcran(camera, point(m.x, m.y, m.haut || 1.75)); RENDU.texte(c, m.texte, q.x, q.y, m.taille, m.couleur); });
    }
    const rayon = new T.Raycaster(), sol = new T.Plane(new T.Vector3(0, 1, 0), 0), impact = new T.Vector3();
    /** Case sous le pointeur : on descend le long du rayon, du sol le plus haut au plus bas, jusqu'a toucher le terrain. Juste aussi sur les escaliers. */
    function caseSous(px, py) {
      rayon.setFromCamera(new T.Vector2(px / L * 2 - 1, 1 - py / H * 2), camera);
      for (let h = monde.etages[0]; h > FOND; h -= DESCENTE) { sol.constant = -h; if (!rayon.ray.intersectPlane(sol, impact)) continue; const x = impact.x - monde.versX(0), y = impact.z - monde.versZ(0); if (monde.surface(x, y) >= h - DESCENTE / 2) return { x: Math.round(x), y: Math.round(y) }; } return null;
    }
    const ecranDe = (x, y, haut) => surEcran(camera, point(x, y, haut));
    const liberer = () => { persos.forEach(oter); persos.clear(); voiles.liberer(); anneau.material.dispose(); reperes.liberer(); effets.liberer(); monde.liberer(); gl.renderLists.dispose(); };
    return { dessiner, caseSous, ecranDe, liberer, prete };
  }

  // --- fond anime des menus --------------------------------------------------
  // Ou se tient l'equipage derriere un menu : premiere colonne, pas, camera. Sur un navire, il reste sur son pont.
  // large : place totale, que l'equipe se partage si elle est nombreuse.
  const POSES = { titre: { x: 4.1, pas: 1.12, cadrage: { x: 0.35, y: 1.05, z: -0.6, d: 8.6 } }, victoire: { x: 1.22, pas: 0.92, large: 3.7, joie: true, cadrage: { x: 1.35, y: 0.66, z: 0.05, d: 9 } }, pont: { x: 0.12, pas: 0.9, large: 2.72, joie: true, cadrage: { x: 0.42, y: 0.66, z: 0.05, d: 9 } }, palier: { x: 2.1, pas: 0.82, cadrage: { x: 0.02, y: 0.95, z: -0.4, d: 8.4 } } };
  const SAUTS = 2300;
  /** Petits sauts de joie, chacun a son rythme, juste apres une victoire. */
  const joie = (ms, i) => (ms > SAUTS ? 0 : Math.abs(Math.sin(ms / 170 + i * 0.9)) * 0.2 * (1 - ms / SAUTS));
  const calmes = () => document.documentElement.dataset.animations === 'calmes', RIEN_NE_VOLE = { effets: [], particules: [] };
  const TRANCHE = 10, PEU = 3, INSTALLE = 4000; // en ms. TRANCHE : ce qu'un appareil modeste prend sur chaque image pour dresser un decor ; PEU : la meme chose, quand le jeu tourne deja ; INSTALLE : apres ce temps a l'ecran, l'oeil est en place, et une image sur deux suffit si l'on ne touche a rien
  /**
   * Anime un decor de menu tant que sa toile est a l'ecran. batir() le dresse et renvoie { image(t, dt, ms) : le dessine ; rendre() : le libere ; scene, camera : ce qu'il montre }.
   * Un appareil modeste affiche d'abord l'ecran et ses boutons, puis dresse le decor : etapes, des preparatifs, voir depiler, puis batir. La toile porte la classe `attend` tant qu'elle n'a rien a montrer.
   */
  function vivre(toile, batir, cle, etapes = []) {
    const moi = { actif: true }, reste = [...etapes]; let d = null, prete = () => false, avant = performance.now(), vu = false, depuis = null, saute = false;
    const dresser = () => { d = batir(); prete = appreterScene(d.scene, d.camera); }, avancer = (debut) => { if (depiler(reste, debut)) dresser(); };
    fondActif = { cle, arreter: () => { moi.actif = false; toile.classList.remove('attend'); if (d) d.rendre(); }, image: () => (d && prete() ? (d.image(avant / 1000, 0, avant), true) : false) };
    if (!reglages.souffler) dresser();
    const tour = (ms) => {
      if (!moi.actif) return; const deja = vu; if (toile.isConnected) vu = true; else if (vu) { arreterFond(); return; } requestAnimationFrame(tour);
      const repos = Boolean(reglages.reposer) && depuis !== null && ms - depuis > INSTALLE && reglages.reposer(); saute = repos && !saute; if (saute) return; const dt = Math.max(0, Math.min(50, ms - avant)); avant = ms;
      if (!d) { toile.classList.add('attend'); if (deja) avancer(performance.now()); } else if (prete()) { if (depuis === null) depuis = ms; if (reglages.juger && !repos) surveiller(dt); d.image(ms / 1000, dt, ms); toile.classList.remove('attend'); }
    };
    requestAnimationFrame(tour); return toile;
  }
  /** L'equipage d'un decor de menu. ids : les images ; v(i) : de quoi l'animer (voir animerPerso). */
  const aligner = (decor, ids, v) => ids.map((id, i) => { const o = creerPerso(id, decor.ambiance, Math.sign(decor.ambiance.soleil[2][0])); decor.scene.add(o.mesh); return { o, v: { anim: 'attente', prog: 0, alpha: 1, flash: 0, decalage: i * 370, ...v(i) } }; });
  const ranger = (persos, lampes, effets, decor) => { persos.forEach(({ o }) => { o.mesh.geometry.dispose(); o.mesh.material.dispose(); }); effets.liberer(); decor.liberer(); lampes.forEach((l) => l.dispose()); };
  const hautPixels = (camera) => H * moteur.echelle / (2 * Math.tan(camera.fov * Math.PI / 360));

  /** Le decor d'un menu, par morceaux, avec ses effets et ses lampes : les programmes de la carte graphique ne valent que pour leur nombre. de : { lieu, biome, graine }, voir dresserDecor. */
  function* dresserFond(de) { const decor = yield* dresserDecor({ ...de, cases: false }, {}); yield; return { ...decor, effets: EFFETS3D.creer(decor.scene, decor.ambiance, X.des(de.graine + 5)), allumees: allumer(decor.scene, decor.feux) }; }

  // Le decor de l'ecran de victoire se dresse pendant que le vaincu tombe : bati d'un trait a l'ouverture de l'ecran, il figeait le jeu. avance : { de, lieu, envoi } ; PART : en ms, ce qu'il prend sur chaque image du combat.
  const PART = 5, memeDecor = (a, b) => a.biome === b.biome && a.graine === b.graine && (a.lieu || null) === (b.lieu || null); let avance = null;
  function oublierAvance() { if (!avance) return; const { lieu, envoi } = avance; avance = null; if (!envoi) return; const d = lieu.prendre(); ranger([], d.allumees, d.effets, d); } // pas fini : la carte graphique n'en a encore rien recu
  /** Donne a la carte graphique les images d'un decor pas encore montre, une a la fois. Un appareil modeste le fait deja, voir appreterScene. */
  function* envoyer(scene, camera) {
    if (reglages.souffler) return; moteur.image.compiler(scene, camera).catch((e) => console.warn('Décor de victoire non préparé : ' + e.message)); yield; const images_ = new Set();
    scene.traverse((o) => [o.material || []].flat().forEach((m) => [m.map, m.emissiveMap, m.alphaMap, ...Object.values(m.uniforms || {}).map((u) => u.value)].forEach((t) => { if (t && t.isTexture && !t.isRenderTargetTexture && t.version > 0 && t.image) images_.add(t); })));
    for (const t of images_) if (moteur.gl.properties.get(t).__version !== t.version) { moteur.gl.initTexture(t); yield; }
  }
  /** Avance le decor `de` d'une tranche. A rappeler a chaque image : fond() prendra ce qui est pret, et finira le reste. */
  function avancerFond(de, camera) {
    if (!avance) avance = { de, lieu: parMorceaux(dresserFond(de)), envoi: null }; if (avance.envoi) { avance.envoi.next(); return; }
    const debut = performance.now(); while (!avance.lieu.avancer()) if (performance.now() - debut > PART) return; avance.envoi = envoyer(avance.lieu.prendre().scene, camera);
  }
  /** Le decor `de`, deja avance s'il l'a ete. */
  function prendreFond(de) { if (!avance || !memeDecor(avance.de, de)) return parMorceaux(dresserFond(de)); const { lieu } = avance; avance = null; return lieu; }

  /** Diorama vivant derriere un menu ; `ids` : personnages a y placer ; `nom` : leur pose, voir POSES ; `ou` : le vrai lieu, voir dresserDecor. */
  function fond(biome, graine, ids = [], nom = 'titre', ou = null) {
    const pose = POSES[nom === 'victoire' && AMBIANCES[biome].navire ? 'pont' : nom], pas = Math.min(pose.pas, (pose.large || Infinity) / Math.max(1, ids.length - 1)), { toile } = preparer(), calme = calmes(), lieuPret = prendreFond({ lieu: ou, biome, graine }); arreterFond(); return vivre(toile, () => {
    const decor = lieuPret.prendre(), { effets, allumees: lampes } = decor, camera = creerCamera(), persos = aligner(decor, ids, (i) => { const p = RENDU.proj(pose.x + i * pas, 1.5 + (i % 2) * 0.7); return { x: p.x, y: p.y, sens: !pose.joie && i === ids.length - 1 && i ? -1 : 1 }; });
    const cadrage = ids.length ? pose.cadrage : { ...REPOS, y: 0.8 }, debut = performance.now(); installerCamera(camera, calme ? cadrage : { ...cadrage, d: cadrage.d + 2.5 });
    return { scene: decor.scene, camera, rendre: () => ranger(persos, lampes, effets, decor), image: (t, dt, ms) => {
      persos.forEach(({ o, v }, i) => { animerPerso(o, v, ms, dt, () => 0); if (pose.joie && !calme) o.mesh.position.y += joie(ms - debut, i); }); placerCamera(camera, cadrage, dt * 0.4, { t, derive: !calme }); if (decor.suivre) decor.suivre(camera); decor.animer(t, calme); effets.maj({ ...RIEN_NE_VOLE, calme }, t, hautPixels(camera), lieu);
      peindre(decor.scene, camera, { distance: cadrage.d - 0.2, marge: 1.7, eclair: eclatDe(decor), temps: calme ? 0 : t, nuages: ombrages(decor.ambiance), tirage: tirageDe(decor.ambiance) });
    } }; }, undefined, [lieuPret.avancer]);
  }
  // Un vrai lieu derriere un menu, l'oeil bas, tourne vers l'horizon. d, y : le recul et la hauteur ajoutes ; large, lent : jusqu'ou l'oeil se promene, et a quelle allure ; coule : en combien de ms il se pose.
  const PAYSAGE = { d: 2.6, y: 0.9, large: 2.2, lent: 0.09, coule: 2600 };
  /** v : un point de vue de js/lieux_libres.js. Le meme lieu, deja a l'ecran, continue sans se reconstruire. */
  function paysage({ ile, objets, etats, x, y, cle }) {
    const { toile } = preparer(); if (fondActif && fondActif.cle === cle) return toile; const lieuPret = parMorceaux(dresserMonde(ile, objets, 1)); arreterFond(); return vivre(toile, () => {
    const calme = calmes(), monde = lieuPret.prendre(), { scene, ambiance, cadre } = monde, bas = cadre.nord || { angle: cadre.angle, y: 0, d: 0 }, camera = creerCamera(bas.angle * Math.PI / 180), effets = EFFETS3D.creer(scene, ambiance, X.des(6)), eclairer = eclairage(scene, monde.lampes), debut = performance.now();
    const X0 = monde.versX(x), Z0 = monde.versZ(y), sol = monde.hauteur(x, y), but = (t, pose) => ({ x: X0 + (calme ? 0 : Math.sin(t * PAYSAGE.lent) * PAYSAGE.large), y: cadre.y + sol + bas.y + PAYSAGE.y, z: Z0 + cadre.z, d: cadre.d + bas.d + PAYSAGE.d + pose * 2.4 });
    objets.forEach((o) => { const q = monde.poses.get(o.cle), e = etats[o.cle]; if (!q) return; q.visible = Boolean(e && e.visible); if (e && q.userData.allumer) q.userData.allumer(e.allume); if (e && q.userData.orienter) q.userData.orienter(e.angle); });
    return { scene, camera, rendre: () => { effets.liberer(); monde.liberer(); }, image: (t, dt, ms) => {
      const reste = calme ? 0 : Math.max(0, 1 - (ms - debut) / PAYSAGE.coule); installerCamera(camera, but((ms - debut) / 1000, reste * reste)); if (monde.horizon) monde.horizon.suivre(camera);
      const { pos } = camera.userData.suivi; eclairer(pos.x, pos.z, etats, dt, t, calme); monde.suivre(pos.x, pos.z); effets.centrer(pos.x, pos.y - cadre.y, pos.z - cadre.z); monde.animer(t, calme); effets.maj({ ...RIEN_NE_VOLE, calme }, t, hautPixels(camera), lieu);
      peindre(scene, camera, { distance: pos.d - 0.3, marge: NET + 1.4, eclair: eclatDe(monde), temps: calme ? 0 : t, nuages: ombrages(ambiance), tirage: tirageDe(ambiance) });
    } }; }, cle, [lieuPret.avancer]);
  }
  /** L'ecran titre : le cap au couchant. ids : l'equipage du joueur, le capitaine d'abord ; navire, livree : ce qu'il a a l'ancre. */
  function cap(ids, { navire, livree } = {}) {
    const { toile } = preparer(), calme = calmes(), capPret = parMorceaux(CAP3D.dresser({ navire, livree })); arreterFond(); return vivre(toile, () => { const decor = capPret.prendre(), { places, base, camera: cadrage } = decor, camera = creerCamera(decor.pente); camera.far = decor.loin; camera.updateProjectionMatrix();
    const effets = EFFETS3D.creer(decor.scene, decor.ambiance, X.des(8)), lampes = allumer(decor.scene, decor.feux), persos = aligner(decor, ids.slice(0, places.length), (i) => ({ x: 640, y: 420, sens: places[i].sens })); installerCamera(camera, calme ? cadrage : { ...cadrage, d: cadrage.d + 2.5 }); effets.centrer(cadrage.x, base, cadrage.z);
    return { scene: decor.scene, camera, rendre: () => ranger(persos, lampes, effets, decor), image: (t, dt, ms) => {
      persos.forEach(({ o, v }, i) => { const { x, z } = places[i]; animerPerso(o, v, ms, dt, () => 0); o.mesh.position.set(x, decor.sol(x, z) + 0.012, z); o.mesh.scale.y /= ETIRE; }); placerCamera(camera, cadrage, dt * 0.4, { t, derive: !calme }); decor.suivre(camera); decor.animer(t, calme);
      effets.maj({ ...RIEN_NE_VOLE, calme }, t, hautPixels(camera), lieu); peindre(decor.scene, camera, { distance: cadrage.d, marge: decor.loin, eclair: decor.eclat() * 0.05, temps: calme ? 0 : t });
    } }; }, undefined, [capPret.avancer]);
  }
  /** Carte de l'archipel. Les iles tombent pile sous les boutons, places en % d'un cadre `zone` {x, y, l, h}. */
  /** La carte marine. etat : { ouvertes, gagnees, teinte, flotte, large, murs, noms, centre(ms) : le % que la vue regarde, a cet instant }. */
  function carte(iles, etat, nom = 0) {
    const { toile } = preparer(), f = etat.flotte, cle = JSON.stringify([etat.mer, etat.ouvertes, etat.gagnees, etat.teinte, nom, etat.large, f && [f.moi, f.voiles]]); if (fondActif && fondActif.cle === cle) return toile;
    const camera = oeilDeCarte(), ou = versMer(etat.large), merPrete = parMorceaux(CARTE3D.dresser(iles, { ...etat, prendre: images.prendre, regard: camera.quaternion }, ou)); arreterFond(); return vivre(toile, () => {
      const calme = calmes(), monde = merPrete.prendre();
      return { scene: monde.scene, camera, rendre: () => monde.liberer(), image: (t, dt, ms) => { const { x } = ou({ x: etat.centre(ms), y: 50 }); camera.position.x = x; monde.suivre(x); monde.animer(t, calme); peindre(monde.scene, camera, { distance: 20.2, marge: 3.6, eclair: 0, temps: calme ? 0 : t, nuages: monde.nuages, tirage: monde.tirage }); } };
    }, cle, [merPrete.avancer]);
  }
  let repere = null; // pose dans la file de la carte graphique
  /** Vrai quand la carte graphique a fini tout ce qu'on lui avait demande a la question d'avant. N'attend jamais. */
  function desoeuvree() {
    const c = moteur.gl.getContext(); if (!repere) { repere = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0); c.flush(); return false; }
    if (c.getSyncParameter(repere, c.SYNC_STATUS) !== c.SIGNALED) return false; c.deleteSync(repere); repere = null; return true;
  }
  /** Ce que coute une image du decor de menu a l'ecran : { ms, cpu, echelle }, ou null s'il n'est pas encore dresse, ou si la carte graphique est occupee ; cpu : la part du processeur. Lire un point oblige la carte graphique a finir son travail : c'est le seul moyen de le mesurer partout. */
  function jauger(fois = 3) {
    if (!fondActif || !fondActif.image() || !desoeuvree()) return null; const c = moteur.gl.getContext(), point = new Uint8Array(4), finir = () => c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, point); finir();
    const debut = performance.now(); for (let k = 0; k < fois; k++) fondActif.image(); const demande = performance.now(); finir(); return { ms: (performance.now() - debut) / fois, cpu: (demande - debut) / fois, echelle: moteur.echelle };
  }
  function arreterFond() { if (!fondActif) return; const f = fondActif; fondActif = null; f.arreter(); }

  // --- portraits -------------------------------------------------------------
  function vignette(id, l, h, cadrage = 'corps') {
    const toile = document.createElement('canvas'), [x, y, pl, ph, ax] = CADRER.pose(PIXELS[id].anims, cadrage), tete = cadrage === 'tete' ? CADRER.tete(PIXELS[id], { pl, ph, ax }) : null, k = tete ? null : CADRER.corps(id, { pl, ph, ax }, ph, l, h, cadrage === 'pose'), sl = tete ? tete.cote : k.sl, sh = tete ? tete.cote : ph, de = tete ? tete.de : k.de, haut = tete ? tete.haut : 0; toile.width = sl; toile.height = sh; toile.className = `pixel${PIXELS[id].aura ? ' aura' : ''}${PIXELS[id].sacre ? ' sacree' : ''}`; if (PIXELS[id].sacre) toile.style.setProperty('--sacre', PIXELS[id].sacre); toile.setAttribute('aria-hidden', 'true');
    const f = tete ? 1 : k.f; toile.style.width = (tete ? l : sl * f) + 'px'; toile.style.height = (tete ? h : sh * f) + 'px'; const peindre = () => { const c = toile.getContext('2d'); c.drawImage(images.prendre(id).im, x + de, y + haut, Math.min(sl, pl), sh, 0, 0, Math.min(sl, pl), sh); if (k) CADRER.estomper(c, sl, sh, k.coupe); };
    if (images.prete(id)) peindre(); else IMAGES.aLaVue(toile, () => images.prendre(id).pret.then((la) => { if (la) peindre(); }));
    if (tete) return toile; const boite = document.createElement('span'); boite.className = 'vignette' + CADRER.classe(id); boite.style.width = l + 'px'; boite.style.height = h + 'px'; boite.append(toile); return CADRER.marquer(boite, k.axe);
  }

  const planche = (id) => ({ anims: PIXELS[id].anims, get image() { return images.prendre(id).im; }, pixel: true });

  return { adapter, jauger, disponible, enPanne: () => perdue, rame: () => tropLente, planche, charger, appreter, prechauffer, creerVue, explorer, fond, paysage, cap, carte, arreterFond, vignette, versMonde };
})(THREE, DONNEES, REGLES, RENDU, TEXTURES, KIT, AMBIANCES, DECOR3D, ILE3D, ZONE3D, ARENE3D, CAP3D, CARTE3D, EFFETS3D, FLUIDITE, CAMERA, IMAGE, EVOLUTIONS.avecApogees(PIXELS), MARQUES3D, IMAGES, EVOLUTIONS, STATURES, HUBLOT, LIEUX_LIBRES, FOUDRES, AURA_OMBRE);
