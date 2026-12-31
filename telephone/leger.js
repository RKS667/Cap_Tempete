// Un telephone n'a ni la carte graphique ni la connexion d'un ordinateur. Ici : un lancement qui ne charge que ce qu'il montre, le reste prepare en coulisses, et une image a la mesure de l'appareil.
// Se charge juste avant js/ecrans.js, qui lance le jeu. Rien ici ne touche aux regles.
var LEGER = (function () {
  'use strict';

  // --- la finesse de l'image : calculs purs ---------------------------------------------------
  const CRANS = [1.5, 1.25, 1.1, 1, 0.85, 0.7, 0.55], DEPART = 1.1, LISSE = 1.2, NET = 0.7; // DEPART : le cran de la premiere image, avant d'avoir jauge l'appareil ; LISSE : au-dessus, les bords des decors sont lisses, ce qui coute cher ; NET : en dessous, l'image devient floue, on n'y va que si elle saccade
  const IDEAL = 1000 / 60, FENETRE = 36, GRACE = 10, TROU = 250, AISE = 1.32, INUTILE = 0.92, MARGE = 0.86, SACCADE = 36, INJOUABLE = 70; // en ms, ou en images. AISE : combien de fois la duree normale on tolere ; INUTILE : au-dessus de cette part de la duree d'avant, baisser n'a servi a rien
  const PART = 0.7, POIDS = 1.7, SOIN = 1.6, REPOS = 0.8, OISIVE = 0.2; // PART : ce qui depend du nombre de pixels dans le cout d'une image ; POIDS : la carte et les iles coutent ce nombre de fois l'ecran-titre ; SOIN : ce que coutent des bords lisses ; REPOS : la part du temps qu'on occupe, le telephone chauffe moins ; OISIVE : si la carte graphique ne prend que cette part, c'est le processeur qui freine
  const mediane = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];

  /** Ce que couterait une image a une autre finesse. */
  const prevoir = (cout, de, vers) => cout * (1 - PART + PART * (vers / de) ** 2) * (vers > LISSE ? SOIN : 1);
  /**
   * Choisit la finesse d'apres la duree des images.
   * juger(echelle, ms, occupe), a chaque image, ms etant l'heure : la finesse a prendre, 0 si plus rien n'aide, null pour ne rien changer. occupe : le jeu prepare quelque chose, cette image ne prouve rien.
   * jauger({ ms, cpu, echelle }) : ce que coute une image de l'ecran-titre a cette finesse, et la part du processeur ; la finesse qui en decoule part au prochain juger.
   */
  function creerJuge(crans = CRANS) {
    const dernier = crans[crans.length - 1]; let avant = null, durees = [], sauter = GRACE, demande = null;
    let periode = IDEAL, chute = null, lent = Infinity, fluide = 0; // periode : la duree qu'on vise ; chute : { de, m }, la ou l'on a commence a baisser ; lent, fluide : le cran le plus leger qui rame, le plus fin qui ne rame pas
    const repartir = () => { durees = []; sauter = GRACE; }, auPlus = (but) => crans.find((c) => c <= but + 0.02) || dernier;
    const admettre = (m, echelle) => { periode = m; chute = null; lent = Infinity; fluide = 0; return echelle; }; // on fera avec ce rythme-la
    function trancher(e, m) {
      if (m <= periode * AISE) { chute = null; fluide = Math.max(fluide, e); const plus = crans.filter((c) => c > e && c < lent).pop(); return lent < Infinity && plus ? plus : null; } // on a baisse large : on remonte d'un cran, tant que rien ne rame
      if (fluide && fluide < e) { lent = e; return fluide; } fluide = 0; lent = Math.min(lent, e); chute = chute || { de: e, m };
      if (e <= dernier && m > INJOUABLE) return 0;
      if (e <= Math.max(NET, dernier) && m > chute.m * INUTILE && chute.de > e) return admettre(m, chute.de); // ce n'est pas l'image qui freine, mais l'economie d'energie ou le processeur : on lui rend sa finesse
      if (e <= dernier || (e <= NET && m <= SACCADE)) return admettre(m, null);
      return auPlus(Math.min(e * 0.88, Math.max(e * Math.sqrt(MARGE * periode / m), e > NET ? NET : dernier)));
    }
    function juger(echelle, ms, occupe = false) {
      if (demande !== null) { const d = demande; demande = null; repartir(); if (d !== echelle) return d; }
      const dt = avant === null ? 0 : ms - avant; avant = ms; if (occupe || dt <= 0 || dt > TROU) { repartir(); return null; } // un chargement, ou le jeu qui revient au premier plan : on recommence a compter
      if (sauter > 0) { sauter -= 1; return null; } durees.push(dt); if (durees.length < FENETRE) return null;
      const m = mediane(durees); repartir(); return trancher(echelle, m);
    }
    function jauger({ ms, cpu, echelle }) { const va = crans.find((c) => prevoir(ms, echelle, c) * POIDS <= IDEAL * REPOS) || dernier; demande = va < echelle && ms - cpu < ms * OISIVE ? auPlus(echelle) : Math.max(va, Math.min(NET, echelle)); return demande; }
    return { juger, jauger };
  }
  /** Les crans utiles a cet ecran : plus fin que ses propres points, une image ne se voit pas. points : ceux de la largeur du jeu. */
  const cransPour = (points) => { const l = CRANS.filter((c) => c * 1280 <= points * 1.12); return l.length ? l : CRANS.slice(-1); };

  // --- les habitants : une image a la fois, quand on les voit ------------------------------------
  const venues = new Map(), attentes = new Map(), DE_FRONT = 4;
  /** Appele par telephone/habitants/<id>.js. */
  function recevoir(id, src) { const suite = attentes.get(id); attentes.delete(id); if (suite) suite(src); }
  /** L'image d'un habitant. Si elle ne vient pas, on la redemandera la prochaine fois. */
  function habitant(id) {
    if (venues.has(id)) return venues.get(id); const s = document.createElement('script');
    const p = new Promise((ok, echec) => { attentes.set(id, ok); s.onerror = () => { attentes.delete(id); echec(new Error('Script absent')); }; s.src = `telephone/habitants/${id}.js`; document.head.append(s); }).finally(() => s.remove());
    venues.set(id, p); p.catch(() => venues.delete(id)); return p;
  }
  /** Ceux qui vivent sur une ile. */
  const gensDe = (ile) => { const c = CONTREES.lire(ile); return c ? [...new Set(Object.values(c.gens || {}).flatMap((g) => [g.id, g.masque && g.masque.id]))].filter((id) => id && Object.hasOwn(VILLAGEOIS, id)) : []; };
  /** Le navire approche : on fait venir les habitants, quelques-uns a la fois, pour qu'ils soient la quand on debarque. */
  function accueillir(ile) { const l = gensDe(ile), suivre = () => { const id = l.shift(); if (id) habitant(id).catch((err) => console.info('Habitant en retard :', id, err.message)).then(suivre); }; for (let k = 0; k < DE_FRONT; k++) suivre(); }

  // --- en coulisses ---------------------------------------------------------------------------------
  const OCCUPE = '.hud, .ile-hud, .theatre, .transe-scene, .surgir', ACCUEIL = '.titre, .une.la', CALME = 500, TRANCHE = 12, REVOIR = 200, TRAINE = 400, REPOSER = 2000; // en ms. CALME : sans toucher l'ecran depuis ce temps ; TRANCHE : ce qu'on fait d'affilee ; REVOIR : avant de regarder de nouveau ; TRAINE : apres une tranche, les images trainent encore un peu ; REPOSER : sans toucher l'ecran depuis ce temps, le decor d'un menu se redessine deux fois moins
  let touche = -CALME, tranche = -TRAINE, ouvert = false; // touche, tranche : l'heure de la derniere ; ouvert : le premier ecran, annonce ou titre, est pose
  const libre = () => ouvert && !document.hidden && performance.now() - touche > CALME && !document.querySelector(OCCUPE);
  /** Promet un moment ou un petit accroc ne se verra pas : jamais pendant un combat, une marche ou une scene. Autant de repos que de travail. */
  const souffler = () => {
    const fait = performance.now() - tranche; if (fait < TRANCHE) return Promise.resolve();
    return new Promise((ok) => { const voir = () => { if (libre()) requestAnimationFrame(() => setTimeout(() => { tranche = performance.now(); ok(); }, 0)); else setTimeout(voir, REVOIR); }; setTimeout(voir, Math.min(REVOIR, fait)); });
  };
  /** Le plan de chaque ile, l'une apres l'autre : la carte les trouvera prets. */
  async function tracerIles() { for (const { id } of DONNEES.ILES) { await souffler(); ESCALE.zonesDe(id).forEach((z) => ESCALE.lire(id, z)); } }

  // --- mise en place -----------------------------------------------------------------------------------
  const veutHd = () => { try { const o = JSON.parse(localStorage.getItem('localgameop.options.v1')); return !o || o.hd !== false; } catch (err) { console.info('Options :', err.message); return true; } };
  /** Au lancement, le jeu fait venir toutes les images du rendu classique et toutes les photos de ses decors : une trentaine de Mo. En HD, elles ne servent pas ; en classique, chaque lieu demande deja les siennes. */
  function allegerLancement() {
    const hd = VUEHD.disponible() && veutHd(), { charger: persos } = RENDU, { prechauffer } = VUEHD, { parScript, parFichier } = IMAGES, { debarquer } = ESCALE;
    RENDU.charger = (progres) => (hd ? Promise.resolve() : persos(progres)); const derriere = (travail) => { travail().catch((err) => console.warn('Préparation interrompue', err)); return Promise.resolve(); }; // l'ecran n'attend plus : tout se prepare derriere lui
    ESCALE.preparer = () => (hd ? Promise.resolve() : derriere(tracerIles));
    IMAGES.parScript = (id) => (Object.hasOwn(VILLAGEOIS, id) ? habitant(id) : parScript(id)); IMAGES.parFichier = (id) => (Object.hasOwn(VILLAGEOIS, id) ? habitant(id) : parFichier(id));
    ESCALE.debarquer = (partie, ile, ...reste) => { accueillir(ile); return debarquer(partie, ile, ...reste); };
    VUEHD.prechauffer = (...x) => derriere(async () => { await tracerIles(); await prechauffer(...x); });
  }

  const ARBRES = 0.55; // la part des arbres gardee sur la rive d'en face
  /** La rive d'en face garde sa cote et ses collines, avec moins d'arbres. */
  function eclaircir() { const { tracer } = RIVES; RIVES.tracer = (lieu) => { const r = tracer(lieu); return r && { ...r, part: (x, y) => r.part(x, y) * ARBRES }; }; }

  const JAUGER = 500, MOTS = 1.5, FAIBLE = 0.85; // JAUGER : en ms, apres que l'ecran-titre est pose, puis entre deux essais ; MOTS : la finesse des toiles a plat, chiffres d'un combat et scenes peintes ; FAIBLE : a cette finesse ou en dessous, l'appareil peine, et elles se font moins fines aussi
  function installer() {
    const juge = creerJuge(cransPour(Math.max(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1)));
    let mots = MOTS; const alleger = (e) => { if (e) { mots = e <= FAIBLE ? 1 : MOTS; VUEHD.adapter({ calque: mots }); } return e; }, { animer } = LUEURS; LUEURS.animer = (el, classe, peindre, finesse = MOTS) => animer(el, classe, peindre, Math.min(finesse, mots));
    VUEHD.adapter({ depart: DEPART, lisse: LISSE, juger: (echelle) => { const t = performance.now(); return alleger(juge.juger(echelle, t, t - tranche < TRAINE)); }, reposer: () => performance.now() - touche > REPOSER, souffler, appreter: PROGRAMMES.appreter, ordre: ['cap', 'cartes', 'ile', 'village', 'combat'], ombres: 2, regard: (pos) => CADRE_MOBILE.regard(pos) });
    eclaircir(); allegerLancement(); ['pointerdown', 'pointermove', 'click'].forEach((n) => window.addEventListener(n, () => { touche = performance.now(); }, { capture: true, passive: true }));
    /** On jauge l'appareil une fois, sur l'image de l'ecran-titre. */
    const jauger = () => { if (!document.querySelector('.titre')) return; const j = VUEHD.jauger(); if (j) juge.jauger(j); else setTimeout(jauger, JAUGER); };
    const guetter = () => { ouvert = ouvert || Boolean(document.querySelector(ACCUEIL)); if (document.querySelector('.titre')) setTimeout(jauger, JAUGER); else setTimeout(guetter, REVOIR); }; guetter();
  }
  if (typeof window !== 'undefined' && typeof VUEHD !== 'undefined') installer();

  return { CRANS, creerJuge, cransPour, recevoir, accueillir };
})();
if (typeof module !== 'undefined') module.exports = LEGER;
