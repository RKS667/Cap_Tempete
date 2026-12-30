// Le Log Pose fou : un voyage de dix iles tirees au hasard, avec dix personnes a bord. Au Nouveau Monde, le Log Pose a trois aiguilles, et plus une aiguille s'affole, plus l'ile est dangereuse : c'est le choix a chaque etape.
// p.logpose : { haut, gagnes, faits, cours }. haut : le palier le plus dur ouvert ; gagnes : le plus dur gagne ; faits : les voyages partis. Fonctions pures ; les escales sont dans escales_folles.js, l'ecran dans aiguilles.js.
// Le voyage de la semaine : le meme pour tous les joueurs, au niveau 40, avec une contrainte qui change chaque lundi. Son cours a en plus { semaine, score }, et p.logpose.hebdo : { n (la semaine), record, pris (les seuils payes) }.
// cours : { palier, graine, etape, phase, niveau, force, cale, equipe, vies, venus, vents, caps, cap, choix, prises, etal, sac, plus, vus, engage, coupee }. vies : { id: part de PV }, 0 pour quelqu'un de K.O. jusqu'au retour ; venus : ceux qui se sont deja battus ; plus : ce qu'une escale change au prochain combat.
var LOGPOSE = (function (D, R, P, X, DANGER, DONS, EVOLUTIONS, TRAVERSEE, LIEUX, FRUITIER, ESCALES, EXPLOITS, DIVINS, SAISON, HAKI_EVEILLE) {
  'use strict';

  const ILES = 10, PLACES = 10, CHEFS = [4], PART_PRET = 0.5, EGAL = { pv: 1, atk: 1 }; // CHEFS : les etapes ou un gardien barre toutes les routes ; PART_PRET : a bord, chacun a au moins la moitie de ses evolutions et de ses talents
  const SOINS = { combat: 0.08, reserve: 0.15 }, FUITE = 0.25, PERDU = 0.75; // ce que les PV reprennent entre deux iles ; ce que coute un combat rompu ; la part du sac qu'on garde sans atteindre la derniere ile
  // le danger voulu a chaque etape, face a la meilleure equipe du depart, reposee : voir DANGER. Mesures : recherche/52-log-pose.md
  const VISE = [0.22, 0.245, 0.265, 0.285, 0.295, 0.31, 0.33, 0.35, 0.37, 0.4], FOLLE = 1.25, PAR_PALIER = 0.022, TREMPE = [0.2, 40], CORPS = 1.15;
  const NAVIRE = { ecus: (n) => 40 + 13 * n, pieces: 7 }, PARTS = { calme: 1, folle: 2.2, gardien: 4, boss: 16 }, PAR_PALIER_GAIN = 0.12, OFFERTES = { gardien: 2, boss: 5 }, XP = 0.35; // les gains se comptent en navires, comme au donjon
  const PREMIERE = { offertes: 5, pieces: 40 }; // la premiere victoire a chaque palier

  /** Chaque palier garde les contraintes d'avant. Au-dela du dernier, seule la force des ennemis monte encore. */
  const PALIERS = [
    { nom: 'Mer d\'huile', texte: 'Aucune contrainte. Apprends à lire les aiguilles.' },
    { nom: 'Vivres comptés', texte: 'Entre deux îles, les PV reviennent deux fois moins vite.', regle: { soins: 0.5 } },
    { nom: 'Marée haute', texte: 'La mer gagne tous les terrains dès la manche 6.', regle: { maree: 6 } },
    { nom: 'Cale étroite', texte: 'Huit personnes à bord, au lieu de dix.', regle: { places: 8 } },
    { nom: 'Ils t\'attendaient', texte: 'Les ennemis commencent avec 2 élan de plus.', regle: { elan: 2 } },
    { nom: 'Aiguille cassée', texte: 'Deux aiguilles à chaque étape, au lieu de trois.', regle: { aiguilles: 2 } },
    { nom: 'Marché noir', texte: 'Les marchands vendent deux fois plus cher.', regle: { prix: 2 } },
    { nom: 'Deux gardiens', texte: 'Un second gardien barre la route à la huitième île.', regle: { chefs: [4, 7] } },
    { nom: 'Un seul grand nom', texte: 'Une Légende ou un Souverain au combat, pas deux.', regle: { grands: 1 } },
    { nom: 'Deux trônes', texte: 'Sur la dernière île, deux Souverains t\'attendent.', regle: { trones: 2 } },
  ];
  /** Le voyage de la semaine. force : l'equipe a laquelle on mesure les ennemis, la meme pour tous (quatre personnes de fin de jeu, au niveau 40) ; palier : le danger, celui de ce palier-la. Mesures : recherche/77-laugh-tale.md */
  const HEBDO = { niveau: 40, force: 4000, palier: 3, type: ['luffy', 'rayleigh', 'king', 'marco'] };
  // Ce que vaut une ile gagnee, plus un dixieme par etape ; VITE : par manche sous la dixieme ; DEBOUT : au bout du voyage, pour quelqu'un qui a tous ses PV.
  const POINTS = { calme: 100, folle: 170, gardien: 260, boss: 600 }, VITE = 8, LENT = 10, DEBOUT = 45;
  /** Les seuils : le score a atteindre, et ce que cela paie, une fois par semaine. ecus : en navires, comme pour le boss. */
  const SEUILS = [{ score: 250, nom: 'Bon vent', gain: { ecus: 4, pieces: 12, offertes: 1 } }, { score: 600, nom: 'Le cap est bon', gain: { ecus: 5, pieces: 16, offertes: 1 } }, { score: 1200, nom: 'Loin des côtes', gain: { ecus: 7, pieces: 22, offertes: 2 } }, { score: 2000, nom: 'La dernière île en vue', gain: { ecus: 9, pieces: 30, offertes: 3 } }, { score: 3000, nom: 'Au bout de la semaine', gain: { ecus: 12, pieces: 40, offertes: 4 } }];
  const DEPART = { soins: 1, maree: 0, places: PLACES, elan: 0, aiguilles: 3, prix: 1, chefs: CHEFS, grands: R.TAILLE_EQUIPE, trones: 1 };
  const reglesDe = (palier) => PALIERS.slice(0, palier).reduce((r, x) => ({ ...r, ...(x.regle || {}) }), DEPART);
  /** La contrainte de cette semaine-la : une des neuf du Log Pose fou, seule. */
  const loiDe = (n) => PALIERS[1 + n % (PALIERS.length - 1)], reglesHebdo = (n) => ({ ...DEPART, ...loiDe(n).regle }), estHebdo = (c) => Boolean(c) && c.semaine !== undefined;
  /** Les regles du voyage en cours. */
  const reglesDu = (c) => (estHebdo(c) ? reglesHebdo(c.semaine) : reglesDe(c.palier));
  const nomDe = (palier) => (PALIERS[palier - 1] || { nom: 'Mer inconnue' }).nom, texteDe = (palier) => (PALIERS[palier - 1] || { texte: 'Toutes les contraintes, et des ennemis encore plus forts.' }).texte;

  // --- les bonus du voyage -------------------------------------------------------------------------
  const styleDe = (m) => D.PERSOS[m.id].style, rangDe = (m) => R.rareteAu(m.id, m.grade || 0), GRANDS = ['legende', 'souverain'], grand = (m) => GRANDS.includes(rangDe(m)), compter = (l, f) => l.filter(f).length;
  const parStyle = (s) => (l) => { const n = compter(l, (m) => styleDe(m) === s); return { atk: 1 + 0.07 * n, pv: 1 + 0.05 * n }; };
  /** Ceux de la Grande Traversee, et d'autres qui demandent de choisir son equipe. selon(equipe, cours) : un effet de FAVEURS ; chacun(m, cours) : { atk, pv } pour cette personne ; bord : ce qu'il change au voyage. */
  const VENTS = {
    ...TRAVERSEE.VENTS,
    poings: { nom: 'Poings liés', texte: '+7 % de dégâts et +5 % de PV pour chaque Poigne au combat.', selon: parStyle('poigne') },
    fil: { nom: 'Fil de la lame', texte: '+7 % de dégâts et +5 % de PV pour chaque Lame au combat.', selon: parStyle('lame') },
    malice: { nom: 'Vieille malice', texte: '+7 % de dégâts et +5 % de PV pour chaque Ruse au combat.', selon: parStyle('ruse') },
    ecoles: { nom: 'Trois écoles', texte: 'Une Poigne, une Lame et une Ruse ensemble : +18 % de dégâts et +10 % de PV.', selon: (l) => (new Set(l.map(styleDe)).size === 3 ? { atk: 1.18, pv: 1.1 } : {}) },
    petites: { nom: 'Petites primes', texte: 'Sans Légende ni Souverain au combat : +30 % de dégâts et +25 % de PV.', selon: (l) => (l.some(grand) ? {} : { atk: 1.3, pv: 1.25 }) },
    neuf: { nom: 'Sang neuf', texte: 'Qui se bat pour la première fois du voyage : +30 % de dégâts et +15 % de PV.', chacun: (m, c) => (c.venus.includes(m.id) ? {} : { atk: 1.3, pv: 1.15 }) },
    rage: { nom: 'Rage des blessés', texte: 'Qui commence le combat sous la moitié de ses PV : +35 % de dégâts.', chacun: (m, c) => ((c.vies[m.id] ?? 1) < 0.5 ? { atk: 1.35 } : {}) },
    carre: { nom: 'Dernier carré', texte: '+7 % de dégâts et de PV pour chaque K.O. à bord.', selon: (l, c) => { const n = compter(c.cale, (id) => c.vies[id] === 0); return { atk: 1 + 0.07 * n, pv: 1 + 0.07 * n }; } },
    trio: { nom: 'À trois, pas plus', texte: 'Trois au combat ou moins : +35 % de dégâts et +25 % de PV.', selon: (l) => (l.length <= 3 ? { atk: 1.35, pv: 1.25 } : {}) },
    cuistot: { nom: 'Cuistot à bord', texte: 'Entre deux îles, chacun reprend 8 % de PV en plus.', bord: { soins: 0.08 } },
    hamacs: { nom: 'Hamacs secs', texte: 'Qui se repose reprend 15 % de PV en plus.', bord: { reserve: 0.15 } },
    troc: { nom: 'Pavillon de commerce', texte: 'Les marchands vendent moitié prix.', bord: { prix: 0.5 } },
    flair: { nom: 'Bon flair', texte: 'Tu choisis tes bonus parmi quatre, au lieu de trois.', bord: { choix: 1 } },
    pillage: { nom: 'Mains libres', texte: 'Le sac se remplit moitié plus vite.', bord: { butin: 0.5 } },
  };
  const MULTIPLIES = ['atk', 'pv', 'def', 'choc', 'terrain'];
  const bordDe = (c, cle, depart = 0) => c.vents.reduce((s, v) => s + ((VENTS[v].bord || {})[cle] || 0), depart);
  /** Tous les effets reunis, pour cette equipe-la : { faveurs, chacun: { id: { atk, pv } } }. */
  function effets(c, equipe) {
    const l = c.vents.flatMap((v) => [VENTS[v].effet, VENTS[v].selon && VENTS[v].selon(equipe, c)]).filter(Boolean).flatMap(Object.entries), faveurs = l.reduce((f, [k, v]) => ({ ...f, [k]: MULTIPLIES.includes(k) ? f[k] * v : typeof v === 'number' ? f[k] + v : v }), R.FAVEURS);
    const chacun = Object.fromEntries(equipe.map((m) => [m.id, c.vents.map((v) => VENTS[v].chacun && VENTS[v].chacun(m, c)).filter(Boolean).reduce((s, x) => ({ atk: s.atk * (x.atk || 1), pv: s.pv * (x.pv || 1) }), { atk: 1, pv: 1 })])); return { faveurs, chacun };
  }

  // --- l'etat ------------------------------------------------------------------------------------------
  const entier = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max, liste = Array.isArray, GENRES = ['calme', 'folle', 'escale', 'marche', 'gardien', 'boss'], PHASES = ['cap', 'butin', 'escale', 'marche'];
  const gensValides = (l) => liste(l) && l.length > 0 && l.length <= 4 && l.every((m) => m && Object.hasOwn(D.PERSOS, m.id) && entier(m.niveau, 99) && m.niveau > 0 && m.coriace > 0 && m.hargne > 0);
  const capValide = (c) => Boolean(c && GENRES.includes(c.genre) && D.BIOMES.includes(c.biome) && typeof c.lieu === 'string' && (c.genre === 'escale' ? ESCALES.lire(c.cle) : c.genre === 'marche' || gensValides(c.gens)));
  function coursValide(p, c) {
    return Boolean(c && entier(c.palier, 999) && c.palier > 0 && Number.isInteger(c.graine) && entier(c.etape, ILES - 1) && PHASES.includes(c.phase) && entier(c.niveau, 99) && c.niveau > 0 && c.force > 0 && liste(c.cale) && c.cale.length > 0 && c.cale.length <= PLACES && c.cale.every((id) => P.possede(p, id))
      && liste(c.equipe) && c.equipe.length > 0 && c.equipe.length <= R.TAILLE_EQUIPE && c.vies && c.cale.every((id) => c.vies[id] === undefined || (c.vies[id] >= 0 && c.vies[id] <= 1)) && c.equipe.every((id) => c.cale.includes(id) && c.vies[id] !== 0) && liste(c.venus) && liste(c.vus) && liste(c.vents) && c.vents.every((v) => Object.hasOwn(VENTS, v))
      && liste(c.caps) && c.caps.length > 0 && c.caps.every(capValide) && entier(c.cap, c.caps.length - 1) && liste(c.choix) && c.choix.every((v) => Object.hasOwn(VENTS, v)) && (c.phase !== 'butin' || c.choix.length > 0) && entier(c.prises, 3) && (c.phase !== 'marche' || (liste(c.etal) && c.etal.every((a) => a && ESCALES.ETAL[a.genre] && entier(a.prix) && (a.genre !== 'vent' || Object.hasOwn(VENTS, a.cle))))) && c.sac && ['ecus', 'pieces', 'offertes'].every((k) => entier(c.sac[k])) && (!estHebdo(c) || (entier(c.semaine, 1e5) && entier(c.score, SCORE_MAX))));
  }
  /** Ce qu'en dit la partie, remis d'aplomb. Un voyage abime est oublie, le reste est garde. */
  function lire(p) { const l = p.logpose || {}, bon = (k) => (entier(l[k], 998) ? l[k] : 0), gagnes = bon('gagnes'), h = l.hebdo || {}, hebdo = { n: entier(h.n, 1e5) ? h.n : 0, record: entier(h.record, SCORE_MAX) ? h.record : 0, pris: entier(h.pris, SEUILS.length) ? h.pris : 0 }; return { haut: Math.max(1, gagnes + 1), gagnes, faits: bon('faits'), hebdo, cours: coursValide(p, l.cours) ? l.cours : null }; }
  const ranger = (p, plus) => { const { haut, ...l } = lire(p); return { ...p, logpose: { ...l, ...plus } }; }, suivre = (p, plus) => ranger(p, { cours: { ...lire(p).cours, ...plus } });

  // --- a bord --------------------------------------------------------------------------------------------
  /** Quelqu'un de l'equipage tel qu'il se bat ici : au niveau du voyage, avec au moins la moitie de ses evolutions et de ses talents. Le navire n'aide pas. */
  function matelot(p, id, niveau, ids = []) {
    const m = EVOLUTIONS.sansDouble(P.membre(p, id), ids), type = X.monter(id, niveau, PART_PRET, id.length), miens = m.choix || [], prete = (type.stade || 0) > (m.stade || 0), palierDe = (c) => c.slice(0, -1);
    const q = { ...m, niveau, grade: Math.max(m.grade || 0, type.grade || 0), choix: [...miens, ...type.choix.filter((c) => !miens.some((x) => palierDe(x) === palierDe(c)))], ...(prete ? { stade: type.stade, forme: type.forme } : {}) }; const { couleur } = EXPLOITS.tenue(p, id); return { ...q, dons: DONS.actifs(q), ...(couleur ? { halo: EXPLOITS.teinte(couleur) } : {}), ...HAKI_EVEILLE.porter(m, P.rayonne(p)) };
  }
  const gradesDe = (l) => (id) => (l.find((m) => m.id === id) || {}).grade || 0, permise = (l, regles) => R.equipePermise(l.map((m) => m.id), gradesDe(l), (id) => (l.find((m) => m.id === id) || {}).forme) && compter(l, grand) <= regles.grands;
  const peser = (l) => DANGER.force(l, EGAL);
  /** Les meilleurs d'abord, quatre au plus, en respectant les regles de l'equipe. */
  const composer = (l, regles) => [...l].sort((a, b) => peser([b]) - peser([a])).reduce((e, m) => (e.length < R.TAILLE_EQUIPE && permise([...e, m], regles) ? [...e, m] : e), []);
  const niveauDe = (p) => P.niveauRevanche(p);
  /** Ceux qu'on emmenerait sans y penser : les plus forts, sans oublier un style. Si un seul grand nom peut se battre, deux suffisent a bord. */
  const conseiller = (p, palier) => choisir(p, reglesDe(palier), niveauDe(p)), conseillerHebdo = (p, ms) => choisir(p, reglesHebdo(SAISON.semaine(ms)), HEBDO.niveau);
  function choisir(p, { places, grands }, niveau) {
    const l = p.equipage.map((m) => matelot(p, m.id, niveau)).map((m) => ({ m, v: peser([m]) })).sort((a, b) => b.v - a.v).map((x) => x.m).filter((m, i, t) => grands > 1 || !grand(m) || compter(t.slice(0, i), grand) < 2 * grands), base = Object.keys(D.STYLES).flatMap((s) => l.filter((m) => styleDe(m) === s).slice(0, 2)); return [...new Set([...base, ...l].map((m) => m.id))].slice(0, places);
  }

  // --- les iles -------------------------------------------------------------------------------------------
  const des = (graine) => { let g = graine; const tirer = () => { const t = R.tirage(g); g = t.graine; return t.valeur; }; return { tirer, parmi: (l) => l[Math.floor(tirer() * l.length)], melanger: (l) => l.map((v) => [tirer(), v]).sort((a, b) => a[0] - b[0]).map((c) => c[1]), graine: () => g }; };
  /** Leur donne le danger voulu, face a la meilleure equipe du depart. Les PV bougent un peu plus que les coups. */
  function dresser(c, gens, vise) { const t = Math.min(TREMPE[1], Math.max(TREMPE[0], vise / DANGER.peser(gens, c.force, c.niveau))); return gens.map((m) => ({ ...m, coriace: t ** CORPS, hargne: t ** (2 - CORPS) })); }
  const alleger = ({ id, niveau, stade, forme, grade, choix, coriace, hargne }) => ({ id, niveau, stade, forme, grade, choix, coriace, hargne }); // ce qu'il faut garder d'eux dans la sauvegarde : leurs dons se recalculent
  /** De 0, une recrue, a 4, un Souverain : D.PERSOS[id].rang, lui, met Legendes et Souverains ensemble. */
  const ORDRE = Object.keys(D.RANGS), cranDe = (id) => ORDRE.indexOf(D.PERSOS[id].rarete);
  const RANG_MAX = (etape) => (etape < 3 ? 2 : 3); // aucun Souverain avant la derniere ile
  /** Le hasard d'une etape de la semaine : le meme pour tous, quoi qu'on ait fait avant. */
  const graineHebdo = (c, quoi) => FRUITIER.melanger(`semaine|${c.semaine}|${c.etape}|${quoi}`) % 1e9, graineDe = (c, quoi, plus = 0) => (estHebdo(c) ? graineHebdo(c, quoi) : c.graine + plus);
  /** Ceux qu'on ne croise pas : les notres. Pendant le voyage de la semaine, personne n'est ecarte, sinon chacun aurait d'autres ennemis. */
  const aNous = (c, id) => !estHebdo(c) && c.cale.includes(id);
  /** Un equipage du manga, sans personne de chez nous. */
  function bande(p, c, d, etape) {
    const nous = estHebdo(c) ? HEBDO.type.map((id, k) => X.monter(id, c.niveau, 1, k)) : composer(c.cale.map((id) => matelot(p, id, c.niveau)), DEPART), quatre = [...nous, ...nous, ...nous, ...nous].slice(0, etape < 2 ? 3 : 4), libre = (m) => !aNous(c, m.id) && cranDe(m.id) <= RANG_MAX(etape), l = X.bandesAu(quatre, c.niveau, Math.floor(d.tirer() * 1e9), libre).filter((x) => !c.vus.includes(x.nom)), choisie = d.parmi(l.slice(0, 16));
    return choisie || { nom: 'Équipage de passage', gens: d.melanger(D.JOUABLES.filter((id) => libre({ id }))).slice(0, 3).map((id, k) => X.monter(id, c.niveau, PART_PRET, k)) };
  }
  /** Un grand chef et les siens. rang : 3 pour une Legende, 4 pour un Souverain. */
  function cour(p, c, d, rang, trones) {
    const libres = D.JOUABLES.filter((id) => !aNous(c, id)), au = (r) => libres.filter((id) => cranDe(id) === r && !c.vus.includes(id)), chefs = d.melanger(au(rang).length >= trones ? au(rang) : [...au(rang), ...libres.filter((id) => cranDe(id) >= 2 && !au(rang).includes(id))]).filter((id, k, l) => !DIVINS.rival(l.slice(0, k), id)).slice(0, trones), siens = X.BANDES.filter((b) => b.ids.includes(chefs[0])).flatMap((b) => b.ids).filter((id) => libres.includes(id) && !chefs.includes(id) && cranDe(id) < rang);
    const suite = [...new Set([...d.melanger(siens), ...d.melanger(libres.filter((id) => cranDe(id) === 2 && !chefs.includes(id)))])].slice(0, rang === 4 ? 4 - trones : 2); return { nom: D.PERSOS[chefs[0]].nom, gens: [...chefs, ...suite].map((id, k) => X.monter(id, c.niveau, 1, k)) };
  }
  const viser = (c, genre) => VISE[c.etape] * (genre === 'folle' ? FOLLE : 1) * (1 + PAR_PALIER * (c.palier - 1)) * ((c.plus || {}).danger || 1);
  /** Les aiguilles de cette etape : une calme, une folle, et une qui tourne a vide ; un gardien ou le grand chef les remplace toutes. */
  function tracer(p, c0) {
    const c = { ...c0, vus: c0.vus.slice(-40) }, d = des(graineDe(c, 'iles')), regles = reglesDu(c), dernier = c.etape === ILES - 1, gardien = regles.chefs.includes(c.etape), biomes = d.melanger(D.BIOMES), noms = [];
    const poser = (genre, x, k) => { const biome = biomes[k], lieu = d.parmi(LIEUX.noms(biome)); if (x.nom) noms.push(x.nom); return { genre, biome, lieu, ...(x.gens ? { nom: x.nom, gens: dresser(c, x.gens, viser(c, genre)).map(alleger) } : {}), ...(x.cle ? { cle: x.cle } : {}) }; };
    const combat = (genre, k) => { const x = bande(p, { ...c, vus: [...c.vus, ...noms] }, d, c.etape); return poser(genre, x, k); };
    const avant = (!estHebdo(c) && c.passee) || 'calme', vide = () => { if (['escale', 'marche'].includes(avant) || d.tirer() < 0.3) return combat('calme', 2); const marche = c.etape === 5 || c.etape === 8 || d.tirer() < 0.3, cle = marche ? null : d.parmi(ESCALES.CLES.filter((x) => !c.vus.includes(x))); return poser(cle ? 'escale' : 'marche', { cle }, 2); };
    const caps = dernier ? [poser('boss', cour(p, c, d, 4, regles.trones), 0)] : gardien ? [poser('gardien', cour(p, c, d, 3, 1), 0)] : [combat('calme', 0), combat('folle', 1), vide()].slice(0, c.etape ? 3 : 2);
    const garde = regles.aiguilles < caps.length ? [caps[0], caps[c.etape % 2 ? 1 : 2]] : caps;
    return { ...c, caps: garde, cap: 0, choix: [], prises: 0, etal: [], phase: 'cap', graine: d.graine(), vus: [...c.vus, ...noms, ...garde.map((x) => x.cle).filter(Boolean)] };
  }

  // --- le voyage --------------------------------------------------------------------------------------------
  /** On part. ids : ceux qu'on emmene. La meme partie si quelque chose cloche. */
  function partir(p, ids, palier) {
    const l = lire(p), regles = reglesDe(palier), cale = [...new Set(ids)].filter((id) => P.possede(p, id)); if (!P.auBout(p) || l.cours || !entier(palier, l.haut) || !palier || !cale.length || cale.length > regles.places) return p;
    return ranger(p, { faits: l.faits + 1, cours: appareiller(p, cale, regles, { palier, niveau: niveauDe(p) }, l.faits) });
  }
  /** On part pour le voyage de la semaine. Autant de fois qu'on veut : seul le meilleur score compte. */
  function partirHebdo(p, ids, ms) {
    const l = lire(p), n = SAISON.semaine(ms), regles = reglesHebdo(n), cale = [...new Set(ids)].filter((id) => P.possede(p, id)); if (!P.auBout(p) || l.cours || !cale.length || cale.length > regles.places) return p;
    return ranger(p, { cours: appareiller(p, cale, regles, { palier: HEBDO.palier, niveau: HEBDO.niveau, force: HEBDO.force, semaine: n, score: 0 }, l.faits) });
  }
  function appareiller(p, cale, regles, plus, faits) {
    const gens = cale.map((id) => matelot(p, id, plus.niveau)), equipe = composer(gens, regles), graine = FRUITIER.melanger(`${p.graine}|logpose|${faits}`) % 1e9, c = { graine, etape: 0, phase: 'cap', force: peser(equipe), ...plus, cale, equipe: equipe.map((m) => m.id), vies: {}, venus: [], vents: [], caps: [], cap: 0, choix: [], prises: 0, etal: [], sac: { ecus: 0, pieces: 0, offertes: 0 }, plus: {}, vus: [], passee: null, engage: false, coupee: false };
    return tracer(p, c);
  }
  const vieDe = (c, id) => c.vies[id] ?? 1, debout = (c) => c.cale.filter((id) => vieDe(c, id) > 0);
  const gensDe = (p, c = lire(p).cours) => c.equipe.map((id) => matelot(p, id, c.niveau, c.equipe));
  /** Fait entrer ou sortir quelqu'un de l'equipe qui se battra. */
  function basculer(p, id) {
    const { cours: c } = lire(p); if (!c || c.engage || !c.cale.includes(id) || !vieDe(c, id)) return p; if (c.equipe.includes(id)) return c.equipe.length > 1 ? suivre(p, { equipe: c.equipe.filter((x) => x !== id) }) : p;
    const l = [...gensDe(p, c), matelot(p, id, c.niveau)]; return l.length <= R.TAILLE_EQUIPE && permise(l, reglesDu(c)) ? suivre(p, { equipe: l.map((m) => m.id) }) : p;
  }
  const reprendrePlace = (p, c) => { const reste = c.equipe.filter((id) => vieDe(c, id) > 0); return reste.length ? reste : composer(debout(c).map((id) => matelot(p, id, c.niveau)), reglesDu(c)).slice(0, R.TAILLE_EQUIPE).map((m) => m.id); };
  /** Ce que rapporte ce cap : { ecus, pieces, offertes }. */
  function gain(c, genre) { const part = (PARTS[genre] || 0) * sacDe(c.palier) * (1 + bordDe(c, 'butin')) * ((c.plus || {}).butin || 1); return { ecus: Math.round(NAVIRE.ecus(c.niveau) * part / 10) * 10, pieces: Math.round(NAVIRE.pieces * part), offertes: OFFERTES[genre] || 0 }; }
  /** Par combien ce palier multiplie le sac. */
  const sacDe = (palier) => 1 + PAR_PALIER_GAIN * (palier - 1);
  const ajouter = (a, b) => ({ ecus: a.ecus + (b.ecus || 0), pieces: a.pieces + (b.pieces || 0), offertes: a.offertes + (b.offertes || 0) });

  /** De quoi lancer le combat de ce cap. La force des ennemis ne depend pas de la difficulte choisie dans les reglages : ici, ce sont les paliers qui la reglent. */
  function combat(p, k = lire(p).cours.cap) {
    const { cours: c } = lire(p), cap = c.caps[k], regles = reglesDu(c), l = gensDe(p, c), { faveurs, chacun } = effets(c, l), grandChef = ['gardien', 'boss'].includes(cap.genre);
    return { joueurs: l.map((m) => ({ ...m, vie: vieDe(c, m.id), coriace: chacun[m.id].pv, hargne: chacun[m.id].atk })), ennemis: ennemisDe(cap), boss: grandChef, vagues: [], but: grandChef ? 'chef' : null, barils: cap.genre === 'calme' ? 1 : 0, maree: regles.maree, faveurs: { ...faveurs, elanEnnemi: faveurs.elanEnnemi + regles.elan }, ordre: null, biome: cap.biome, vigueur: P.vigueurDe('houle', c.niveau) };
  }
  const ennemisDe = (cap) => cap.gens.map((m) => ({ ...m, dons: DONS.actifs(m) }));
  /** Ce que montre l'aiguille, de 1 a 5. L'echelle n'est pas celle des navires : ici les blessures restent, et un combat moyen coute deja cher. */
  const HUMEURS = ['Tranquille', 'Nerveuse', 'Agitée', 'Furieuse', 'Folle à lier'], CRANS = [0.27, 0.33, 0.39, 0.47];
  const jauge = (c, cap) => { const v = viser(c, cap.genre) * (['gardien', 'boss'].includes(cap.genre) ? 1.15 : 1), rang = CRANS.filter((s) => v >= s).length; return { cran: rang + 1, nom: HUMEURS[rang] }; };

  const estCombat = (cap) => Boolean(cap.gens);
  /** Met le cap sur cette aiguille : un combat s'engage, ou l'on debarque a l'escale. */
  function mettreCap(p, k) {
    const { cours: c } = lire(p), cap = c && c.phase === 'cap' && !c.engage && c.caps[k]; if (!cap) return p; if (estCombat(cap)) return suivre(p, { cap: k, engage: true });
    return cap.genre === 'marche' ? suivre(p, { cap: k, phase: 'marche', etal: garnir(c) }) : suivre(p, { cap: k, phase: 'escale' });
  }
  /** Le jeu s'etait ferme en plein combat. La premiere fois, on le refait ; la seconde, il est perdu. Renvoie { p, issue }. */
  function reprendre(p) { const { cours: c } = lire(p); if (!c || !c.engage) return { p, issue: null }; if (!c.coupee) return { p: suivre(p, { engage: false, coupee: true }), issue: 'reprise' }; const r = perdre(p, null); return { p: r.p, issue: r.fin ? 'finie' : 'perdue', fin: r.fin }; }

  const soigner = (c, vies, part, qui = () => true) => Object.fromEntries(c.cale.map((id) => { const v = vies[id] ?? 1; return [id, v > 0 && qui(id) ? Math.max(0.01, Math.min(1, v + part)) : v]; }));
  /** Les PV apres un combat : les blessures restent, qui est tombe ne se releve plus, et la reserve se repose. */
  function panser(c, etat) {
    const regles = reglesDu(c), plus = bordDe(c, 'soins'), apres = Object.fromEntries(c.cale.map((id) => { const u = etat && etat.unites.find((x) => x.camp === 'joueur' && x.id === id), v = vieDe(c, id); if (!v) return [id, 0]; if (!c.equipe.includes(id)) return [id, Math.min(1, v + (SOINS.reserve + bordDe(c, 'reserve') + plus) * regles.soins)]; return [id, !u || u.pv <= 0 ? 0 : Math.min(1, u.pv / u.pvMax + (SOINS.combat + plus) * regles.soins)]; })); return apres;
  }
  const tirerVents = (c, d, n) => d.melanger(Object.keys(VENTS)).filter((v) => !c.vents.includes(v)).slice(0, n); // melanger d'abord : ce qu'on a deja ne change pas ce qui suit
  const offrirVents = (c, prises) => { const d = des(graineDe(c, 'bonus')), choix = tirerVents(c, d, 3 + bordDe(c, 'choix')); return { choix, prises, phase: 'butin', graine: d.graine() }; };
  const avancer = (p, c) => ({ ...tracer(p, { ...c, etape: c.etape + 1, plus: c.suite || {}, suite: undefined }) });

  /** Verse le sac. part : ce qu'on en garde. */
  function verser(p, sac, part) { const g = { ecus: Math.round(sac.ecus * part), pieces: Math.round(sac.pieces * part), offertes: Math.floor(sac.offertes * part) }, r = P.trouver(p, { ecus: g.ecus, planches: 0 }); return { p: P.gagnerPieces(P.offrir(r.partie, g.offertes), g.pieces), sac: g, payes: r.payes }; }
  const bilanDe = (c, plus) => ({ equipe: c.equipe, palier: c.palier, etape: c.etape, vents: c.vents, tombes: c.cale.filter((id) => !vieDe(c, id)), debout: debout(c).length, ...plus });
  function finir(p, c, { reussi, part, premiere = false }) { if (estHebdo(c)) return finirHebdo(p, c, reussi); const cadeau = premiere ? PREMIERE : { offertes: 0, pieces: 0 }, l = lire(p), v = verser(ranger(p, { cours: null, gagnes: reussi ? Math.max(l.gagnes, c.palier) : l.gagnes }), c.sac, part), q = P.gagnerPieces(P.offrir(v.p, cadeau.offertes), cadeau.pieces); return { p: q, payes: v.payes, fin: bilanDe(c, { reussi, sac: ajouter(v.sac, cadeau), premiere }) }; }

  // --- le voyage de la semaine ------------------------------------------------------------------------------
  /** Ce que vaut cette ile, sans compter la vitesse. */
  const pointsDe = (c, genre) => Math.round((POINTS[genre] || 0) * (1 + 0.1 * c.etape)), vitesse = (manche) => VITE * Math.max(0, LENT - (manche || LENT));
  const SCORE_MAX = Array.from({ length: ILES }, (_, etape) => pointsDe({ etape }, etape === ILES - 1 ? 'boss' : 'gardien') + VITE * LENT).reduce((s, x) => s + x, 0) + DEBOUT * PLACES;
  /** Ce qu'en dit la partie, a la semaine d'aujourd'hui. */
  const lireHebdo = (p, ms) => { const n = SAISON.semaine(ms), { hebdo } = lire(p); return hebdo.n === n ? hebdo : { n, record: 0, pris: 0 }; }, seuilDe = (score) => SEUILS.filter((s) => score >= s.score).length;
  /** Le voyage de la semaine est fini, au bout ou non : le score compte, et chaque seuil atteint se paie une fois. Le sac, lui, reste a bord. tard : la semaine a change en route, il ne compte plus. */
  function finirHebdo(p, c, reussi, ms) {
    const l = lireHebdo(p, ms), tard = c.semaine !== l.n, score = Math.min(SCORE_MAX, c.score + (reussi ? Math.round(c.cale.reduce((s, id) => s + DEBOUT * vieDe(c, id), 0)) : 0)), pris = tard ? l.pris : Math.max(l.pris, seuilDe(score)), neufs = SEUILS.slice(l.pris, pris), gain = neufs.reduce((s, x) => ({ ecus: s.ecus + NAVIRE.ecus(P.niveauRevanche(p)) * x.gain.ecus, pieces: s.pieces + x.gain.pieces, offertes: s.offertes + x.gain.offertes }), { ecus: 0, pieces: 0, offertes: 0 });
    const v = verser(ranger(p, { cours: null, hebdo: tard ? l : { ...l, record: Math.max(l.record, score), pris } }), gain, 1); return { p: v.p, payes: v.payes, fin: bilanDe(c, { reussi, hebdo: true, tard, score, avant: l.record, record: !tard && score > l.record, neufs, pris, sac: v.sac }) };
  }

  /** Le combat est gagne. Renvoie { p, gain, montees, maitrises, payes, fin } ; fin : le bilan, si c'etait la derniere ile. */
  function gagner(p0, { etat }) {
    const { cours: c, gagnes } = lire(p0), cap = c.caps[c.cap], g = gain(c, cap.genre), { partie, bilan } = P.escarmouche({ ...p0, equipe: c.equipe }, ennemisDe(cap), { etat, ecus: 0, part: XP });
    const p = { ...partie, equipe: p0.equipe }, suite = { ...c, vies: panser(c, etat), venus: [...new Set([...c.venus, ...c.equipe])], sac: ajouter(c.sac, g), engage: false, coupee: false, passee: cap.genre, plus: {}, ...(estHebdo(c) ? { score: c.score + pointsDe(c, cap.genre) + vitesse(etat.manche) } : {}) }, commun = { gain: g, montees: bilan.montees, maitrises: bilan.maitrises, payes: bilan.payes };
    if (cap.genre === 'boss') { const f = finir(p, suite, { reussi: true, part: 1, premiere: c.palier > gagnes }); return { ...commun, p: f.p, payes: [...bilan.payes, ...f.payes], fin: f.fin }; }
    const c2 = { ...suite, equipe: reprendrePlace(p, suite) }; return { ...commun, fin: null, p: ranger(p, { cours: { ...c2, ...offrirVents(c2, cap.genre === 'folle' || cap.genre === 'gardien' ? 2 : 1) } }) };
  }
  /** Le combat est perdu : ceux qui s'y battaient sont K.O. jusqu'au retour. S'il reste quelqu'un debout, le voyage continue, devant les memes aiguilles. */
  function perdre(p, etat) { const { cours: c } = lire(p), c2 = { ...c, vies: panser(c, etat && { unites: etat.unites.map((u) => ({ ...u, pv: 0 })) }), engage: false, coupee: false }; if (!debout(c2).length) return finir(p, c2, { reussi: false, part: PERDU }); return { p: ranger(p, { cours: { ...c2, equipe: reprendrePlace(p, c2) } }), fin: null, payes: [] }; }
  /** Rompre le combat : ceux qui s'y battaient y laissent un quart de leurs PV, et l'on revient aux aiguilles. */
  function rompre(p) { const { cours: c } = lire(p); return suivre(p, { vies: soigner(c, c.vies, -FUITE, (id) => c.equipe.includes(id)), engage: false, coupee: false }); }
  /** Rentrer au port avant la derniere ile. */
  const rentrer = (p) => { const { cours: c } = lire(p); return !c || c.engage ? { p, fin: null, payes: [] } : finir(p, c, { reussi: false, part: PERDU }); };

  /** Prend un bonus. Puis l'ile d'apres, une fois tous les siens pris. */
  function prendre(p, k) {
    const { cours: c } = lire(p), v = c && c.phase === 'butin' && c.choix[k]; if (!v) return p; const c2 = { ...c, vents: [...c.vents, v], choix: c.choix.filter((x) => x !== v), prises: c.prises - 1 };
    return ranger(p, { cours: c2.prises > 0 && c2.choix.length ? c2 : avancer(p, c2) });
  }

  // --- les escales -----------------------------------------------------------------------------------------
  const NAV = (c, n) => Math.round(NAVIRE.ecus(c.niveau) * n / 10) * 10;
  /** Repond a l'evenement. Renvoie { p, texte, reussi }. */
  function repondre(p, k) {
    const { cours: c } = lire(p), e = c && c.phase === 'escale' && ESCALES.lire(c.caps[c.cap].cle), o = e && e.choix[k]; if (!o || (o.prix && c.sac.ecus < NAV(c, o.prix))) return { p, texte: '', reussi: false };
    const d = des(graineDe(c, 'reponse')), oui = o.chance === undefined || d.tirer() < o.chance, x = oui ? o.oui : o.non, vies = x.vie ? soigner(c, c.vies, x.vie) : x.soin ? soignerUn(c) : c.vies;
    const c2 = { ...c, vies, sac: ajouter(c.sac, { ecus: NAV(c, x.ecus || 0) - NAV(c, o.prix || 0), pieces: x.pieces || 0 }), graine: d.graine(), passee: 'escale', suite: x.suite || {} }; return { p: ranger(p, { cours: x.vent ? { ...c2, ...offrirVents(c2, x.vent) } : avancer(p, c2) }), texte: x.texte, reussi: oui };
  }
  /** Le plus blesse de ceux qui tiennent debout retrouve tous ses PV. */
  function soignerUn(c) { const [id] = debout(c).sort((a, b) => vieDe(c, a) - vieDe(c, b)); return { ...c.vies, [id]: 1 }; }
  function garnir(c) { const d = des(graineDe(c, 'etal', 7)), fois = reglesDu(c).prix * Math.max(0.5, 1 - bordDe(c, 'prix')), prix = (n) => NAV(c, n * fois); return [...['repas', 'banquet'].map((genre) => ({ genre, prix: prix(ESCALES.ETAL[genre].prix) })), ...tirerVents(c, d, 3).map((cle) => ({ genre: 'vent', cle, prix: prix(ESCALES.ETAL.vent.prix) }))]; }
  function acheter(p, k) {
    const { cours: c } = lire(p), a = c && c.phase === 'marche' && c.etal[k]; if (!a || c.sac.ecus < a.prix) return p; const x = ESCALES.ETAL[a.genre];
    return suivre(p, { sac: { ...c.sac, ecus: c.sac.ecus - a.prix }, etal: c.etal.filter((_, i) => i !== k), ...(a.genre === 'vent' ? { vents: [...c.vents, a.cle] } : { vies: soigner(c, c.vies, x.vie) }) });
  }
  const lever = (p) => { const { cours: c } = lire(p); return c && c.phase === 'marche' ? ranger(p, { cours: avancer(p, { ...c, graine: (c.graine + 13) | 0, passee: 'marche' }) }) : p; };

  return { cranDe, ILES, PLACES, PALIERS, PREMIERE, HEBDO, SEUILS, SCORE_MAX, estHebdo, loiDe, reglesHebdo, reglesDu, lireHebdo, seuilDe, pointsDe, conseillerHebdo, partirHebdo, sacDe, VENTS, VISE, SOINS, PARTS, PERDU, FUITE, reglesDe, nomDe, texteDe, lire, niveauDe, matelot, conseiller, partir, gensDe, effets, vieDe, debout, basculer, gain, combat, ennemisDe, jauge, HUMEURS, estCombat, mettreCap, reprendre, gagner, perdre, rompre, rentrer, prendre, repondre, prixDe: NAV, acheter, lever };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof TRAVERSEE !== 'undefined' ? TRAVERSEE : require('./traversee.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ESCALES_FOLLES !== 'undefined' ? ESCALES_FOLLES : require('./escales_folles.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'));
if (typeof module !== 'undefined') module.exports = LOGPOSE;
