// Regles du combat. Fonctions pures : elles renvoient un nouvel etat, sans jamais modifier l'ancien.
var REGLES = (function (D, B, DONS, MAITRISE, EVOLUTIONS, PUISSANCE, POUVOIRS, DIVINS, PHASES, RENFORTS) {
  'use strict';

  const COLS = 8, LIGNES = 4, RETOUR = 3;
  const ELAN_MAX = 10, ELAN_DEPART = 3;
  const DISCORDE = 1.25; // un combattant blesse par son propre camp ne sait plus de qui se garder : il encaisse plus, jusqu'a la fin du combat
  const SANS_ORDRES = { brise: { attaque: 0.24, defense: 2.5 }, houle: { attaque: 0.88, defense: 1.14 }, tempete: { attaque: 0.9, defense: 1.13 } }; // Auto contre un chef : sans personne pour les commander, les siens frappent moins fort et encaissent plus
  const ELAN_SECONDE = 2; // elan gagne par le camp d'un grand chef qui se dechaine
  const PV_CHEF = 1.25; // le chef d'une ile encaisse plus
  // Coups annonces : les attaques d'au moins COUT_ANNONCE elan se preparent un tour a l'avance
  const COUT_ANNONCE = 3, PUISSANCE_ANNONCE = 1.5, FORMES_ANNONCEES = ['cible', 'ligne', 'zone', 'tour'];
  const BONUS_NIVEAU = 0.075;
  const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const TERRAINS = {
    hauteur: { nom: 'Hauteur', texte: '+20 % de dégâts infligés' },
    abri: { nom: 'Abri', texte: '-25 % de dégâts reçus' },
    piege: { nom: 'Braises', texte: 'Blesse en fin de tour' },
    eau: { nom: 'Marée', texte: 'Blesse en fin de tour' },
    bloc: { nom: 'Obstacle', texte: 'Infranchissable' },
    baril: { nom: 'Baril de poudre', texte: 'Explose quand on le frappe' },
    borne: { nom: 'Drapeau', texte: 'Compte à la fin de chaque manche, selon ton objectif' },
    mer: { nom: 'Mer', texte: 'Pousse quelqu\'un dedans : il boit la tasse' },
    glace: { nom: 'Glace', texte: 'Poussé dessus, on glisse jusqu\'au premier obstacle' },
    canon: { nom: 'Canon chargé', texte: 'Frappé, il tire une fois, tout droit vers l\'autre camp' },
    affut: { nom: 'Canon vide', texte: 'Il a déjà tiré' },
    passerelle: { nom: 'Passerelle', texte: 'De l\'eau des deux côtés' },
  };
  const CHANCE_SONNER = 0.55, PERTES_TERRAIN = { piege: [0.08, 'Braises'], eau: [0.12, 'Marée'] };
  const BORNES = ['3,1', '4,2']; // symetriques : aucune equipe n'est plus pres
  const MACHINES = { baril: { part: 0.17 }, canon: { part: 0.2, reste: 'affut' } }; // part : PV perdus par ceux qui sont touches ; reste : ce que devient la case
  const PLONGEON = { nage: 0.12, fruit: 0.26 }; // PV perdus en tombant a l'eau, sans ou avec un fruit du demon, au plus
  const CHOC = 0.08; // PV perdus contre un obstacle, au plus
  /** Contre un chef aux PV demesures, une part de ses PV vaudrait plus que toutes les techniques : le choc et la chute ne depassent donc jamais un coup de cette puissance, donne par celui qui pousse. L'attaque simple vaut 1. */
  const ELANCE = { choc: 0.75, nage: 1.6, fruit: 2.6 };
  const TECHNIQUE = { force: 1.4 }; // ce que vaut en plus un coup que l'equipage paye en elan ; ses adversaires ne l'ont pas, sauf en duel, ou tout est pareil des deux cotes (egal, creerCombat)
  /** Pousser quelqu'un avec les mains : ni degats, ni elan. Se lit comme une technique que tout le monde connait. */
  const BOUSCULADE = { nom: 'Bousculer', forme: 'cible', nature: 'choc', portee: 1, cout: 0, puissance: 0, pousse: 1, texte: 'Pousse un voisin d\'une case, sans le blesser : à l\'eau, contre un mur, devant un canon.' };
  const MANCHE_TEMPETE = 25, PART_TEMPETE = 0.03; // passe cette manche, chacun perd une part de PV qui grandit : aucun combat ne dure toujours. Qui se bat seul n'en perd pas : avec ses PV enormes et ses deux tours par manche, elle le tuait a la place du joueur
  // orage, dans un combat : la meme chose, plus tot, et pour un seul camp. { des, part, camp, cause, dit } : des quelle manche, combien de plus a chaque manche, qui, son nom, et ce qu'en dit l'ecran. Voir PERDUS dans escale.js.
  const FLOTS = [[0, 7], [1, 6], [2, 5]]; // colonnes noyees a chaque manche de maree : le milieu reste au sec
  /** Bonus de voyage de l'equipe, neutres par defaut. etat : pose sur chacun au depart ; survie : coups mortels evites. */
  const FAVEURS = { atk: 1, pv: 1, def: 1, vit: 0, mouvement: 0, elan: 0, elanEnnemi: 0, elanKo: 0, regen: 0, terrain: 1, choc: 1, dos: 0, survie: 0, etat: null, bordee: 0 };

  // --- hasard reproductible -------------------------------------------------
  function tirage(graine) {
    const t = (graine + 0x6D2B79F5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return { valeur: ((r ^ (r >>> 14)) >>> 0) / 4294967296, graine: t };
  }

  // --- creation -------------------------------------------------------------
  /** dons : cles de talents ou de marques, voir dons.js. */
  // Ce qu'un combattant gagne en passant au rang suivant, selon sa rarete : de quoi rattraper une part du retard, jamais de quoi doubler les Legendes.
  const RANG_MAX = 3, PASSAGES = { recrue: { 2: { pv: 1.24, atk: 1.16, def: 1.2 }, 3: { pv: 1.24, atk: 1.16, def: 1.2 } }, veteran: { 3: { pv: 1.25, atk: 1.17, def: 1.2 }, 4: { pv: 1.2, atk: 1.15, def: 1.1 } }, elite: { 3: { pv: 1.2, atk: 1.15, def: 1.1 }, 4: { pv: 1.083, atk: 1.042, def: 1.35 } }, legende: { 4: { pv: 1.05, atk: 1.03, def: 1.08 } } }; // 4 : le sacre, qui met le heros, Dragon ou Loki a la hauteur des plus grands, dernieres evolutions comprises ; pour un Veteran, la percee de Buggy, qui vaut le passage d'une Elite en Legende
  /** Rang d'un personnage apres ses promotions. grade : nombre de promotions. */
  const rangMax = (id) => RANG_MAX + (EVOLUTIONS.sacrable(id) || EVOLUTIONS.perce(id) ? 1 : 0), rangDe = (id, grade = 0) => Math.min(rangMax(id), D.PERSOS[id].rang + grade); // un cran de plus pour celui qui peut finir Souverain, et pour Buggy, qui finit Legende
  const ECHELLE = Object.keys(D.RANGS);
  /** Sa rarete aujourd'hui : chaque promotion le monte d'une marche, jamais de deux. */
  const rareteAu = (id, grade = 0) => ECHELLE[ECHELLE.indexOf(D.PERSOS[id].rarete) + rangDe(id, grade) - D.PERSOS[id].rang];
  // Une equipe de combat : quatre personnes, dont deux Souverains au plus, et un seul divin.
  const TAILLE_EQUIPE = 4, SOUVERAINS_MAX = 2, souverain = (id, grade = 0) => rareteAu(id, grade) === 'souverain';
  /** gradeDe(id) : ses promotions. formeDe(id) : la forme qu'il porte ; qui se bat deja a deux ne vient pas avec l'autre. */
  const equipePermise = (ids, gradeDe = () => 0, formeDe = () => null) => ids.length <= TAILLE_EQUIPE && !ids.some((id) => ids.includes(EVOLUTIONS.compagnon(id, formeDe(id)))) && ids.filter((id) => souverain(id, gradeDe(id))).length <= SOUVERAINS_MAX && ids.filter(DIVINS.est).length <= DIVINS.MAX;
  /** Ses forces et sa faiblesse, dans l'ordre ou on les lit. Sa force grandit avec sa rarete du moment. */
  const traitsDe = (id, grade = 0) => [...(DIVINS.est(id) ? ['divin'] : []), B.auRang(D.PERSOS[id].force, rareteAu(id, grade)), D.PERSOS[id].faiblesse];
  function croissance(id, grade = 0) {
    const gains = PASSAGES[D.PERSOS[id].rarete] || {}, passes = Object.keys(gains).map(Number).filter((r) => r > D.PERSOS[id].rang && r <= rangDe(id, grade)); return passes.reduce((f, r) => ({ pv: f.pv * gains[r].pv, atk: f.atk * gains[r].atk, def: f.def * gains[r].def }), { pv: 1, atk: 1, def: 1 });
  }
  /** enFace : un adversaire de l'aventure, qui n'a pas le coup de pouce de sa rarete (renforts.js). */
  function statsAuNiveau(id, niveau, dons, grade = 0, enFace = false) {
    const p = D.PERSOS[id], f = 1 + BONUS_NIVEAU * (niveau - 1), g = DONS.reunir(dons), k = croissance(id, grade), v = (base, facteur) => Math.round(Math.round(base * f) * facteur);
    const cran = (PUISSANCE[id] || 1) * (enFace ? 1 : RENFORTS[id] || 1); return { pvMax: v(p.pv, g.pv * k.pv * cran), atk: v(p.atk, g.atk * k.atk * cran), def: v(p.def, g.def * k.def) };
  }

  /** Une technique gratuite la premiere fois ne coute rien tant qu'on ne l'a pas lancee. plein : son prix ensuite. */
  const ouvrir = (arts) => arts && Object.fromEntries(Object.entries(arts).map(([k, t]) => [k, t.gratuite ? { ...t, cout: 0, plein: t.cout } : t]));
  /** Il vient de lancer `cle` : la gratuite retrouve son prix. */
  function noterUsage(e, uid, cle) {
    const u = unite(e, uid), t = u.arts && u.arts[cle]; return maj(e, uid, { faites: { ...u.faites, [cle]: (u.faites[cle] || 0) + 1 }, ...(t && t.plein ? { arts: { ...u.arts, [cle]: { ...t, cout: t.plein, plein: 0 } } } : {}) });
  }

  /** m : { id, niveau, dons, maitrise, grade }, comme dans la partie. surnom : nom affiche a la place de celui du perso. carrure : sa taille a l'ecran, 1 par defaut. masse : pour un colosse aux PV demesures, ce par quoi on les divise avant d'en prendre un pourcentage, voir POUVOIRS.assise. case : [x, y], s'il ne commence pas a la place habituelle. coriace : ce qui multiplie ses PV, 1 par defaut. hargne : la meme chose pour son attaque. seul : il affronte toute une equipe a lui seul, et joue deux fois par manche. */
  function creerUnite(uid, brute, camp, x, y, enFace = false) {
    const m = PHASES.entamer(brute, camp), { id, niveau, dons: cles = [], maitrise = {}, grade = 0, surnom, forme } = m, p = D.PERSOS[id], brut = statsAuNiveau(id, niveau, cles, grade, enFace), s = m.coriace || m.hargne ? { ...brut, pvMax: Math.round(brut.pvMax * (m.coriace || 1)), atk: Math.round(brut.atk * (m.hargne || 1)) } : brut, dons = DONS.reunir(cles);
    const mange = cles.find((c) => c.startsWith('fruit@')) || null; // le fruit du demon trouve en route : il ne sait plus nager
    return {
      uid, id, niveau, camp, x, y, ...(surnom ? { surnom } : {}), ...(m.carrure ? { carrure: m.carrure } : {}), ...(m.masse ? { masse: m.masse } : {}), ...(m.halo ? { halo: m.halo } : {}), ...(m.mue ? { mue: m.mue } : {}), ...(m.rois ? { rois: m.rois } : {}), ...(m.eclairs ? { eclairs: m.eclairs } : {}), ...(cles.some(DONS.estBienfait) ? { bienfaits: cles.filter(DONS.estBienfait) } : {}), ...(m.phase ? { phase: m.phase } : {}), ...(m.phase || m.seul ? { pvNus: brut.pvMax } : {}), ...(m.role ? { role: m.role } : {}), ...(m.seul ? { seul: true } : {}), ...(m.ombre ? { ombre: true } : {}), ...(forme ? { forme, stade: m.stade || 0 } : {}), ...(EVOLUTIONS.sacre(m) ? { grade } : {}), sens: camp === 'joueur' ? 1 : -1, ...s, pv: s.pvMax,
      vit: p.vit + dons.vit, mouvement: p.mouvement + dons.mouvement, portee: p.portee + dons.portee, style: p.style, rang: rangDe(id, grade), grand: ['legende', 'souverain'].includes(rareteAu(id, grade)), fruit: Boolean(p.fruit || mange), ...(mange ? { mange } : {}), techniques: [...p.techniques, EVOLUTIONS.attaqueDe(m), ...DONS.lecons(cles)].filter(Boolean), dons, marques: cles.filter((c) => DONS.MARQUES[c]), talents: cles.filter(DONS.estTalent), maitrises: MAITRISE.rangs(maitrise),
      arts: ouvrir(DONS.armer(id, cles)), faites: {}, pouvoir: POUVOIRS.parmi(cles), memo: {}, muet: false, regles: DONS.regles(cles), // faites : ce qu'il a deja lance ; pouvoir, memo : voir pouvoirs.js ; muet : prive de techniques jusqu'a la fin de son tour
      traits: traitsDe(id, grade), etats: Object.fromEntries(dons.depart.map((k) => [k, B.ETATS[k].duree])), garde: false, annonce: null, discorde: false, trophees: 0, // arts : ses attaques changees par ses talents ; trophees : K.O. de sa main
    };
  }

  /** Vrai s'il reste un chemin de gauche a droite sans casser de baril. */
  function passage(cases) {
    const vus = new Set(), file = Array.from({ length: LIGNES }, (_, y) => [0, y]);
    while (file.length) { const [x, y] = file.pop(), cle = x + ',' + y; if (vus.has(cle) || !dansGrille(x, y) || PLEINS.includes(cases[cle])) continue; vus.add(cle); DIRECTIONS.forEach(([dx, dy]) => file.push([x + dx, y + dy])); }
    return Array.from({ length: LIGNES }, (_, y) => (COLS - 1) + ',' + y).filter((c) => !PLEINS.includes(cases[c])).every((c) => vus.has(c));
  }

  /** barils : nombre de barils de poudre. bornes : vrai pour un combat de bornes. mares, verglas : nombre de cases de mer ou de glace. */
  function creerTerrain(graine, { barils = 0, bornes = false, mares = 0, verglas = 0 } = {}) {
    const cases = bornes ? Object.fromEntries(BORNES.map((c) => [c, 'borne'])) : {}; let g = graine;
    const des = () => { const t = tirage(g); g = t.graine; return t.valeur; };
    ['bloc', 'bloc', 'hauteur', 'hauteur', 'abri', 'abri', 'piege'].forEach((type) => {
      for (let essai = 0; essai < 20; essai++) {
        const x = 2 + Math.floor(des() * 4), y = Math.floor(des() * LIGNES), cle = x + ',' + y;
        // jamais deux obstacles dans des colonnes voisines : il reste toujours un passage
        const colonneBloquee = type === 'bloc' && Object.entries(cases).some(([k, v]) => v === 'bloc' && Math.abs(+k.split(',')[0] - x) < 2);
        if (!cases[cle] && !colonneBloquee) { cases[cle] = type; return; }
      }
    });
    for (let n = 0, essai = 0; n < barils && essai < 60; essai++) {
      const cle = (2 + Math.floor(des() * 4)) + ',' + Math.floor(des() * LIGNES);
      if (!cases[cle] && passage({ ...cases, [cle]: 'baril' })) { cases[cle] = 'baril'; n += 1; }
    }
    const couler = (type, nombre, rangs) => { const libres = rangs.flatMap((y) => [2, 3, 4, 5].map((x) => x + ',' + y)).filter((c) => !cases[c]); for (let n = 0; n < nombre && libres.length;) { const [cle] = libres.splice(Math.floor(des() * libres.length), 1); if (type === 'glace' || passage({ ...cases, [cle]: type })) { cases[cle] = type; n += 1; } } };
    if (mares) couler('mer', mares, [0, 1, 2, 3]); if (verglas) couler('glace', verglas, [0, 1, 2, 3]); // tires en dernier : le reste du terrain ne change pas
    return cases;
  }

  // Cases marquees d'un drapeau, selon l'objectif : les bornes a prendre, l'entree du lieu a defendre (derriere toi), ou le quai a rejoindre (derriere eux).
  const DRAPEAUX = { garde: [0], sortie: [COLS - 1, COLS - 2] };
  /**
   * « chef » : le premier ennemi, plus solide, decide pour les autres. « tenir:n » : rester debout n manches. « prise:n » : n points aux drapeaux.
   * « chrono:n » : battre le chef avant la fin de la manche n. « garde:n » : battre le chef sans que les siens finissent n fois une manche dans le lieu defendu. « sortie:n » : a partir de la manche n, la finir avec tous les siens encore debout sur le quai.
   */
  const AVANCE = 1.5; // aux drapeaux, il leur faut plus de points qu'a toi : le temps de comprendre et de monter les deloger
  function lireBut(but, uid) {
    if (!but) return null;
    const [type, n] = but.split(':'); return { chef: { type, uid }, chrono: { type, uid, limite: Number(n) }, garde: { type, uid, points: Number(n) }, prise: { type, points: Number(n), leurs: Math.ceil(Number(n) * AVANCE) }, sortie: { type, arrivee: Number(n) }, tenir: { type, manches: Number(n) } }[type];
  }

  /** Le terrain, drapeaux poses sur toutes les cases ou l'on peut marcher. */
  const marquer = (t, but) => (!but || !DRAPEAUX[but.type] ? t : { ...t, ...Object.fromEntries(DRAPEAUX[but.type].flatMap((x) => Array.from({ length: LIGNES }, (_, y) => x + ',' + y)).filter((c) => !['mer', 'eau', 'passerelle', 'canon', ...PLEINS].includes(t[c])).map((c) => [c, 'borne'])) });

  const PLACES = [[1, 0], [1, 2], [0, 1], [0, 3]], ZONE = 3; // ZONE : les colonnes ou ton equipe peut commencer
  const DEBOUT = [undefined, 'hauteur', 'abri', 'glace', 'borne', 'passerelle'];
  /**
   * Ou chacun de tes combattants commence : [[x, y], ...]. case : place imposee par l'histoire. place : celle que le joueur a choisie, voir partie.js ;
   * si un rocher, de l'eau ou quelqu'un l'occupe, la case libre la plus proche. Ceux dont la place est libre passent d'abord : personne ne la leur prend.
   */
  function installer(joueurs, terrain, prises) {
    const cle = ([x, y]) => x + ',' + y, pris = new Set([...prises, ...joueurs.filter((m) => m.case).map((m) => m.case)].map(cle)), ou = joueurs.map((m, i) => m.case || (m.place ? null : PLACES[i])); ou.filter(Boolean).forEach((c) => pris.add(cle(c)));
    const bonne = (c) => !pris.has(cle(c)) && DEBOUT.includes(terrain[cle(c)]), prendre = (i, c) => { ou[i] = c; pris.add(cle(c)); }, zone = Array.from({ length: ZONE * LIGNES }, (_, k) => [k % ZONE, Math.floor(k / ZONE)]);
    joueurs.forEach((m, i) => { if (!ou[i] && bonne(m.place)) prendre(i, m.place); });
    joueurs.forEach((m, i) => { if (ou[i]) return; const loin = ([x, y]) => Math.abs(x - m.place[0]) + Math.abs(y - m.place[1]) + x / 10; prendre(i, zone.filter(bonne).sort((a, b) => loin(a) - loin(b))[0] || PLACES[i]); });
    return ou;
  }
  /** Applique les faveurs et les blessures (vie : part de PV restante) a un combattant du joueur. */
  function favoriser(u, f, vie = 1) {
    const pvMax = Math.round(u.pvMax * f.pv);
    return { ...u, pvMax, pv: Math.max(1, Math.round(pvMax * vie)), atk: Math.round(u.atk * f.atk), def: Math.round(u.def * f.def), vit: u.vit + f.vit, mouvement: u.mouvement + f.mouvement, etats: f.etat ? { ...u.etats, [f.etat]: B.ETATS[f.etat].duree } : u.etats };
  }

  /**
   * maree : manche ou l'eau commence a monter, 0 pour jamais. faveurs : voir FAVEURS. barils : nombre de barils de poudre.
   * vagues : equipes ennemies qui debarquent l'une apres l'autre, apres `ennemis`. mares, verglas : voir creerTerrain.
   * large : vrai sur un navire, voir estMer. ordre : ordre de bord que le joueur pourra donner une fois, voir ordres.js.
   * ouvre : le camp qui a gagne le lancer de piece (pile_face.js). Son plus vif joue le tout premier, et a vitesse egale c'est toujours lui d'abord.
   */
  function creerCombat({ joueurs, ennemis, graine = 1, terrain, annonces = false, vigueur = D.DIFFICULTES.houle, but, faveurs: choisies = FAVEURS, maree = 0, barils = 0, vagues = [], mares = 0, verglas = 0, large = false, ordre = null, ouvre = null, orage = null, meneur = 0, egal = false, bande = false, pair = false }) { // pair : l'entrainement, ou ceux d'en face ont eux aussi le coup de pouce de leur rarete
    const faveurs = { ...FAVEURS, ...choisies };
    const objectif = lireBut(but, 'e' + meneur); // meneur : son rang dans l'ordre ou ils arrivent, quand le chef vient apres les siens
    const renforcer = (u) => { const pvMax = Math.round(u.pvMax * vigueur.pv * (objectif && objectif.uid === u.uid ? PV_CHEF : 1)); return { ...u, pvMax, pv: pvMax, atk: Math.round(u.atk * vigueur.atk) }; };
    const eux = ennemis.slice(0, 4).map((m, i) => m.case || [COLS - 1 - PLACES[i][0], PLACES[i][1]]);
    const sol = terrain && objectif && objectif.type === 'prise' ? { ...terrain, ...Object.fromEntries(BORNES.map((c) => [c, 'borne'])) } : terrain, entamer = (u) => ({ ...u, pv: Math.max(1, Math.round(u.pvMax * (1 - faveurs.bordee))) });
    const lieu = marquer(sol || creerTerrain(graine, { barils, bornes: Boolean(objectif) && objectif.type === 'prise', mares, verglas }), objectif), nous = installer(joueurs.slice(0, 4), lieu, eux), place = (liste, camp, ou) => liste.slice(0, 4).map((m, i) => creerUnite(camp[0] + i, m, camp, ...ou[i], camp === 'ennemi' && !egal && !bande && !pair));
    const etat = {
      unites: [...place(joueurs, 'joueur', nous).map((u, i) => favoriser(u, faveurs, joueurs[i].vie)), ...place(ennemis, 'ennemi', eux).map(renforcer).map(entamer)],
      terrain: lieu, large, ordre, graine, manche: 1, annonces, but: objectif, faveurs, maree, sursis: faveurs.survie, // sursis : coups mortels encore evitables
      elan: { joueur: ELAN_DEPART + faveurs.elan, ennemi: ELAN_DEPART + faveurs.elanEnnemi }, saisis: [], signes: [], // signes : les pouvoirs uniques qui viennent d'agir, dans l'ordre, voir montrer
      file: [], actif: null, fini: null, faits: { chocs: 0, retournes: 0, barils: 0, plongeons: 0 }, usages: {}, // faits : comptes pour les defis ; usages : attaques reussies, par personnage
      ...(ouvre ? { ouvre } : {}), ...(orage ? { orage } : {}), ...(egal ? { egal } : {}), ...(bande ? { bande } : {}), vagues, vague: 1, vaguesTotal: vagues.length + 1, vigueur, prise: { joueur: 0, ennemi: 0 },
    };
    return tourSuivant(['joueur', 'ennemi'].reduce((e, camp) => dominer(gagnerElan(e, camp, vivants(e, camp).reduce((s, u) => s + u.dons.elan, 0)), camp), etat)).etat;
  }

  /** Haki des Rois d'un camp : les rangs inferieurs d'en face commencent Affaiblis, ou Sonnes s'ils sont bien plus bas. Un champion tient bon. */
  function dominer(e, camp) {
    const rois = vivants(e, camp).filter((u) => u.dons.rois).sort((a, b) => b.rang - a.rang)[0]; if (!rois) return e;
    const saisis = vivants(e).filter((u) => u.camp !== camp && !u.marques.length && u.rang < rois.rang).map((u) => ({ par: rois.uid, uid: u.uid, etat: rois.rang - u.rang > 1 ? 'sonne' : 'affaibli' })).filter((s) => !B.immunise(unite(e, s.uid), s.etat));
    return saisis.reduce((s, x) => poserEtat(s, rois, x.uid, x.etat).etat, { ...e, saisis: [...e.saisis, ...saisis] });
  }

  // --- lectures -------------------------------------------------------------
  const vivant = (u) => u.pv > 0;
  const vivants = (e, camp) => e.unites.filter((u) => vivant(u) && (!camp || u.camp === camp));
  const unite = (e, uid) => e.unites.find((u) => u.uid === uid);
  const uniteEn = (e, x, y) => e.unites.find((u) => vivant(u) && u.x === x && u.y === y);
  const terrainEn = (e, x, y) => e.terrain[x + ',' + y];
  const dansGrille = (x, y) => x >= 0 && y >= 0 && x < COLS && y < LIGNES;
  const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const PLEINS = ['bloc', 'baril', 'canon', 'affut', 'mer']; // on n'y tient pas debout
  /** Vrai si tomber en (x, y), c'est tomber a l'eau. Un pont donne sur la mer devant et derriere ; a gauche et a droite, le navire continue. */
  const estMer = (e, x, y) => (dansGrille(x, y) ? terrainEn(e, x, y) === 'mer' : e.large === true && x >= 0 && x < COLS);
  const libre = (e, x, y) => dansGrille(x, y) && !PLEINS.includes(terrainEn(e, x, y)) && !uniteEn(e, x, y);
  const maj = (e, uid, changement) => ({ ...e, unites: e.unites.map((u) => (u.uid === uid ? { ...u, ...changement } : u)) });
  const borner = (v, a, b) => Math.max(a, Math.min(b, v));
  const gagnerElan = (e, camp, n) => ({ ...e, elan: { ...e.elan, [camp]: borner(e.elan[camp] + n, 0, ELAN_MAX) } });
  /** `u` : celui qui agit, utile pour l'attaque simple, qui change de nom et de nature selon le personnage. */
  const technique = (cle, u) => (u && u.arts && u.arts[cle]) || (cle === 'attaque' ? D.ATTAQUES[u.id] : cle === 'bousculer' ? BOUSCULADE : D.TECHNIQUES[cle]);
  /** La meme chose pour un menu, sans combattant : l'attaque de `id` telle que ses dons la changent. */
  const arme = (id, cle, dons = []) => technique(cle, { id, arts: DONS.armer(id, dons) });
  const porteeDe = (u, cle) => (cle === 'attaque' ? u.portee : technique(cle, u).portee);
  const mouvementDe = (u) => Math.max(1, u.mouvement + B.somme(u, 'mouvement'));
  const vitesseDe = (u) => u.vit + B.somme(u, 'vit');
  const voisins = (e, u) => vivants(e, u.camp).filter((v) => v.uid !== u.uid && distance(u, v) === 1);
  const tombes = (e, camp) => e.unites.filter((v) => v.camp === camp && !vivant(v)).length;
  /** Les liens grandissent pour l'equipage, et des deux cotes d'un vrai duel. En face, une bande de l'ordinateur garde ceux de deux personnes : ses combats sont regles comme ca. */
  const liens = (e, u) => B.liensDe(vivants(e, u.camp).map((v) => v.id), u.id, u.camp === 'joueur' || Boolean(e.egal && !e.bande));

  /** Cases atteignables : { "x,y": {x, y, chemin} }, depart compris. Qui vole survole tout, mais ne se pose que sur une case libre. */
  function deplacements(e, u) {
    const vole = u.dons.vole, depart = { x: u.x, y: u.y, chemin: [] }, vus = { [u.x + ',' + u.y]: depart };
    let front = [depart];
    for (let pas = 0; pas < mouvementDe(u); pas++) {
      const suivant = [];
      front.forEach((c) => DIRECTIONS.forEach(([dx, dy]) => {
        const x = c.x + dx, y = c.y + dy, cle = x + ',' + y;
        if (vus[cle] || !(vole ? dansGrille(x, y) : libre(e, x, y))) return;
        vus[cle] = { x, y, chemin: [...c.chemin, { x, y }] };
        suivant.push(vus[cle]);
      }));
      front = suivant;
    }
    return vole ? Object.fromEntries(Object.entries(vus).filter(([, c]) => c === depart || libre(e, c.x, c.y))) : vus;
  }

  function casesCharge(e, u, portee) {
    const res = [];
    DIRECTIONS.forEach(([dx, dy]) => {
      for (let i = 1; i <= portee; i++) {
        const x = u.x + dx * i, y = u.y + dy * i;
        if (!dansGrille(x, y) || PLEINS.includes(terrainEn(e, x, y))) return;
        const v = uniteEn(e, x, y);
        if (v) { if (v.camp !== u.camp) res.push({ x, y }); return; }
      }
    });
    return res;
  }

  /** L'attaque part de lui et touche autour ; elle ne se vise pas. */
  const autourDeLui = (t) => t.forme === 'tour' || t.forme === 'cri' || t.etendue === 'autour' || t.etendue === 'equipe';
  /** On vise une case : elle et ses quatre voisines sont touchees. */
  const enCroix = (t) => t.forme === 'zone' || t.etendue === 'croix';

  /** Vrai si un autre des siens se tient en (x, y). */
  const estAllie = (e, u, x, y) => { const v = uniteEn(e, x, y); return Boolean(v) && v.camp === u.camp && v.uid !== u.uid; };
  /**
   * Ceux que touche une attaque qui porte secours : l'ennemi vise, puis ses allies les plus blesses. S'il vise un allie, celui-la passe en premier et personne n'est frappe.
   * Lui-meme n'est pas compris.
   */
  function secourus(e, u, t, vise) {
    const blesses = vivants(e, u.camp).filter((v) => v.uid !== u.uid && v.pv < v.pvMax).sort((a, b) => a.pv / a.pvMax - b.pv / b.pvMax);
    if (!vise || vise.uid === u.uid) return [];
    if (vise.camp !== u.camp) return [vise, ...blesses.slice(0, t.secours)];
    return blesses.includes(vise) ? [vise, ...blesses.filter((v) => v !== vise).slice(0, t.secours - 1)] : [];
  }
  /** Combien compte la foule touchee, pour les talents qui la lisent : une attaque qui porte secours ne compte que les ennemis. */
  const fouleDe = (t, u, cibles) => (t.secours ? cibles.filter((c) => c.camp !== u.camp) : cibles).length;

  /** Cases que l'on peut viser depuis la position de u. */
  function casesVisables(e, u, cle) {
    const t = technique(cle, u), portee = porteeDe(u, cle), res = [];
    if (autourDeLui(t)) return [{ x: u.x, y: u.y }];
    if (t.forme === 'ligne') return DIRECTIONS.map(([dx, dy]) => ({ x: u.x + dx, y: u.y + dy })).filter((c) => dansGrille(c.x, c.y));
    if (t.forme === 'charge') return casesCharge(e, u, portee);
    for (let y = 0; y < LIGNES; y++) for (let x = 0; x < COLS; x++) {
      const d = distance(u, { x, y });
      if ((d > portee && !(t.secours && estAllie(e, u, x, y))) || (d === 0 && t.forme !== 'soin') || terrainEn(e, x, y) === 'bloc') continue;
      res.push({ x, y });
    }
    return res;
  }

  /** Les cases a sa portee : un carre, ou un vrai cercle, sans les coins, si l'attaque est ronde. */
  function carreAutour(u, t) {
    const res = [];
    for (let dy = -t.portee; dy <= t.portee; dy++) for (let dx = -t.portee; dx <= t.portee; dx++) {
      if ((dx || dy || t.forme !== 'tour' || t.pacte) && !(t.rond && dx * dx + dy * dy > t.portee * (t.portee + 1)) && dansGrille(u.x + dx, u.y + dy)) res.push({ x: u.x + dx, y: u.y + dy });
    }
    return res;
  }

  /** Cases touchees quand u vise (x, y). */
  function casesTouchees(e, u, cle, x, y) {
    const t = technique(cle, u);
    if (autourDeLui(t)) return carreAutour(u, t);
    if (enCroix(t)) return [[0, 0], ...DIRECTIONS].map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((c) => dansGrille(c.x, c.y));
    if (t.forme !== 'ligne') return [{ x, y }];
    const dx = Math.sign(x - u.x), dy = Math.sign(y - u.y), res = [];
    for (let i = 1; i <= t.portee; i++) {
      const c = { x: u.x + dx * i, y: u.y + dy * i };
      if (!dansGrille(c.x, c.y) || terrainEn(e, c.x, c.y) === 'bloc') break;
      res.push(c);
    }
    return res;
  }

  function ciblesTouchees(e, u, cle, x, y) {
    const t = technique(cle, u), { forme, mixte } = t, allies = forme === 'soin' || forme === 'cri', la = casesTouchees(e, u, cle, x, y).map((c) => uniteEn(e, c.x, c.y)).filter(Boolean);
    if (t.secours) return secourus(e, u, t, la[0]);
    if (mixte) return [...la.filter((v) => v.camp === u.camp), ...la.filter((v) => v.camp !== u.camp)]; // les siens d'abord
    return la.filter((v) => (forme === 'permute' ? v.uid !== u.uid : allies ? v.camp === u.camp : v.camp !== u.camp));
  }

  // --- barils et canons ----------------------------------------------------
  const autourDe = (x, y) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: x + dx, y: y + dy }))).filter((c) => (c.x !== x || c.y !== y) && dansGrille(c.x, c.y));
  /** Trajet du boulet d'un canon : tout droit vers l'autre camp, jusqu'au premier obstacle. */
  function tirDe(e, c) {
    const dx = c.x < COLS / 2 ? 1 : -1, res = [];
    for (let x = c.x + dx; dansGrille(x, c.y) && terrainEn(e, x, c.y) !== 'bloc'; x += dx) res.push({ x, y: c.y });
    return res;
  }
  /** Cases touchees quand la machine de la case c se declenche. */
  const souffleDe = (e, c) => (terrainEn(e, c.x, c.y) === 'canon' ? tirDe(e, c) : autourDe(c.x, c.y));
  /** Barils et canons que cette attaque ferait partir. */
  const barilsTouches = (e, u, cle, x, y) => (technique(cle, u).puissance && !technique(cle, u).mixte ? casesTouchees(e, u, cle, x, y).filter((c) => MACHINES[terrainEn(e, c.x, c.y)]) : []);
  /** Vrai si quelqu'un est dans le souffle d'un baril, ou devant un canon. */
  const barilUtile = (e, c) => souffleDe(e, c).some((v) => uniteEn(e, v.x, v.y));

  /** Declenche les barils et les canons des `cases`, puis ceux qu'ils atteignent. camp : celui qui a tout provoque. */
  function exploser(e0, cases, camp) {
    const file = [...cases], barils = [], tirs = [], touches = []; let e = e0;
    while (file.length) {
      const c = file.shift(), genre = terrainEn(e, c.x, c.y), m = MACHINES[genre]; if (!m) continue;
      const cle = c.x + ',' + c.y, zone = souffleDe(e, c), { [cle]: _, ...autres } = e.terrain;
      if (genre === 'canon') tirs.push({ x: c.x, y: c.y, zone }); else barils.push(c);
      e = { ...e, terrain: m.reste ? { ...autres, [cle]: m.reste } : autres };
      zone.forEach((v) => { const u = uniteEn(e, v.x, v.y); if (MACHINES[terrainEn(e, v.x, v.y)]) file.push(v); if (u) touches.push({ uid: u.uid, genre }); });
    }
    const impacts = [];
    touches.forEach(({ uid, genre }) => {
      const u = unite(e, uid); if (!vivant(u)) return; const montant = Math.max(1, Math.round(POUVOIRS.assise(u) * MACHINES[genre].part)), q = retenir(maj(e, uid, { pv: Math.max(0, u.pv - montant) }), u); e = q.etat;
      impacts.push({ uid, montant, choc: 0, baril: true, ...(genre === 'canon' ? { canon: true } : {}), notes: [], allie: u.camp === camp, sauve: q.sauve, releve: q.releve, dechaine: q.dechaine, ko: unite(e, uid).pv <= 0 });
    });
    return { etat: barils.length && camp === 'joueur' && impacts.some((i) => !i.allie) ? noter(e, 'barils') : e, impacts, barils, tirs };
  }

  const viseesUtiles = (e, u, cle) => casesVisables(e, u, cle).filter((c) => ciblesTouchees(e, u, cle, c.x, c.y).length > 0 || barilsTouches(e, u, cle, c.x, c.y).some((b) => barilUtile(e, b)));

  // --- degats ---------------------------------------------------------------
  const raisonsStyle = (a, c) => (D.STYLES[a.style].bat === c.style ? [B.raison('Avantage', 1.25)] : D.STYLES[c.style].bat === a.style ? [B.raison('Désavantage', 0.82)] : []);

  function raisonsPlace(e, a, c) {
    const dos = (a.x - c.x) * c.sens < 0;
    return [
      ...(dos ? B.position(c, 'Dans le dos', 1.3 + a.dons.dos + (a.camp === 'joueur' ? e.faveurs.dos : 0), true) : a.x === c.x ? B.position(c, 'Flanc', 1.1, false) : []),
      ...(terrainEn(e, a.x, a.y) === 'hauteur' ? [B.raison('Hauteur', 1.2)] : []),
      ...(terrainEn(e, c.x, c.y) === 'abri' ? [B.raison('Abri', 0.75)] : []),
      ...(c.garde ? [B.raison('En garde', 0.6 * c.dons.garde)] : []),
      ...(c.discorde ? [B.raison('Discorde', DISCORDE)] : []),
    ];
  }

  /** Une defense reduite ou renforcee s'exprime aussi comme un multiplicateur, pour l'affichage. */
  function raisonsDefense(c) {
    const part = B.produit(c, 'defense');
    return part === 1 ? [] : [B.raison(B.ETATS[part < 1 ? 'brise' : 'endurci'].nom, (70 + c.def) / (70 + c.def * part))];
  }

  /** Case d'arrivee d'une charge : la derniere case libre avant la cible. */
  const arriveeCharge = (u, x, y) => ({ x: x - Math.sign(x - u.x), y: y - Math.sign(y - u.y) });

  /** Ce que vaut une attaque : ce qui coute de l'elan frappe plus fort. */
  const puissanceDe = (e, u, t) => t.puissance * (t.cout > 0 && (e.egal || u.camp === 'joueur') ? TECHNIQUE.force : 1);
  /** Calcule les degats sans hasard, avec les raisons a afficher : [{texte, facteur, bon}]. Une charge frappe depuis sa case d'arrivee. */
  function estimer(e, depart, c, cle) {
    const t = technique(cle, depart), a = t.forme === 'charge' ? { ...depart, ...arriveeCharge(depart, c.x, c.y) } : depart;
    if (!t.puissance) return { montant: 0, notes: [] };
    const contexte = { nature: t.nature, simple: cle === 'attaque', distance: distance(a, c), tombes: a.regles.length ? tombes(e, a.camp) : 0, voisins: voisins(e, a), proches: voisins(e, c), liensA: liens(e, a), liensC: liens(e, c) };
    const notes = [...raisonsStyle(a, c), ...raisonsPlace(e, a, c), ...raisonsDefense(c), ...raisonsArt(e, a, c, cle, contexte), ...raisonsMontee(a), ...B.raisons(a, c, contexte), ...raisonsPouvoir(e, a, c, cle), ...raisonsMaitrise(a, cle)];
    const brut = a.atk * puissanceDe(e, a, t) * (70 / (70 + c.def));
    return { montant: plafonner(c, Math.max(1, Math.round(notes.reduce((v, n) => v * n.facteur, brut)))), notes };
  }

  /** Ce que ses talents ajoutent a cette technique, selon la cible et la place : { nom, si, facteur }, et la part de defense qu'elle ignore. */
  function raisonsArt(e, a, c, cle, contexte) {
    const t = technique(cle, a), def = c.def * B.produit(c, 'defense'), x = { ...contexte, moi: a, autre: c };
    const FOIS = { dos: () => ((a.x - c.x) * c.sens < 0 ? 1 : 0), premiere: () => (a.faites[cle] ? 0 : 1), foule: () => Math.min(3, (e.touches || 1) - 1) };
    const sous = (t.si || []).map((r) => ({ ...r, fois: FOIS[r.si] ? FOIS[r.si]() : B.compter(r.si, x) })).filter((r) => r.fois > 0).map((r) => B.raison(r.nom, 1 + (r.facteur - 1) * r.fois));
    return t.perce ? [...sous, B.raison('Perce la défense', (70 + def) / (70 + def * (1 - t.perce)))] : sous;
  }

  /** Ce que son attaque simple lui a deja donne, si c'est de celles qui montent : { nom, plus }, ou rien. */
  function montee(u) { const { nom, monte } = technique('attaque', u) || {}; const plus = monte ? Math.min(monte.max, Math.round(monte.part * (u.faites.attaque || 0) * 100) / 100) : 0; return plus ? { nom, plus } : null; }
  const raisonsMontee = (a) => { const m = montee(a); return [...(m ? [B.raison(m.nom, 1 + m.plus)] : []), ...(a.pacte ? [B.raison(B.PACTE[a.pacte > 0 ? 'bonus' : 'malus'].nom, 1 + a.pacte)] : [])]; };
  const raisonsMaitrise = (a, cle) => { const m = (a.maitrises || {})[cle]; return m ? [B.raison(MAITRISE.NOMS[m], MAITRISE.BONUS[m])] : []; };
  /** Compte une attaque reussie par un membre de l'equipage. */
  function exercer(e, u, cle) {
    if (u.camp !== 'joueur') return e; const siens = e.usages[u.id] || {}; return { ...e, usages: { ...e.usages, [u.id]: { ...siens, [cle]: (siens[cle] || 0) + 1 } } };
  }

  /** Etats que garde c quand il recoit le soin t. */
  const etatsGardes = (t, c) => (t.purge ? B.sansType(c, 'malus') : c.etats);

  /** PV rendus par le soin t a l'unite c. pvNus : qui se bat seul contre une equipe a jusqu'a douze fois ses PV ; son attaque simple, gratuite, ne le soigne que sur les siens, sinon il se rendait plus que ce qu'une equipe lui prend. */
  const soinDe = (t, c) => Math.min(c.pvMax - c.pv, Math.round((t.mixte && c.pvNus ? Math.min(c.pvNus, c.pvMax) : POUVOIRS.assise(c)) * t.soin * B.produit({ etats: etatsGardes(t, c) }, 'soins')));

  /** Case ou remonte celui qui tombe a l'eau en (x, y) : la plus proche dans sa moitie du terrain, au sec si possible. */
  function berge(e0, u, x, y) {
    const e = maj(e0, u.uid, { x: -9, y: -9 }), dx = u.camp === 'joueur' ? 0 : COLS / 2, note = (c) => Math.abs(c.x - x) + Math.abs(c.y - y) + (PERTES_TERRAIN[terrainEn(e, c.x, c.y)] ? 4 : 0);
    const libres = Array.from({ length: COLS / 2 * LIGNES }, (_, i) => ({ x: dx + i % (COLS / 2), y: Math.floor(i / (COLS / 2)) })).filter((c) => libre(e, c.x, c.y));
    return libres.reduce((a, b) => (!a || note(b) < note(a) ? b : a), null) || { x: u.x, y: u.y };
  }
  /** Ce que perd c, pousse ou attire par a : une part de ses PV, sans depasser ce que la force de a peut faire. */
  const heurt = (a, c, part, puissance) => Math.min(POUVOIRS.assise(c) * part, a.atk * puissance * (70 / (70 + c.def)));
  /** Tombe a l'eau, pousse ou attire par a : perd des PV, surtout avec un fruit du demon, perd le coup prepare, remonte Ralenti de son cote. L'eau eteint les flammes. */
  function plonger(e, a, uid, x, y) {
    const u = unite(e, uid); if (u.dons.nage) return { etat: maj(e, uid, { ...berge(e, u, x, y), annonce: null, etats: sansEtat(u, 'brule') }), choc: 0, bu: 0, plouf: { x, y } };
    const bu = Math.min(u.pv, Math.max(1, Math.round(u.fruit ? heurt(a, u, PLONGEON.fruit, ELANCE.fruit) : heurt(a, u, PLONGEON.nage, ELANCE.nage))));
    const sorti = maj(e, uid, { ...berge(e, u, x, y), pv: u.pv - bu, annonce: null, etats: sansEtat(u, 'brule') });
    return { etat: u.pv > bu ? poserEtat(sorti, u, uid, 'ralenti').etat : sorti, choc: 0, bu, plouf: { x, y } };
  }

  /** Repousse une unite a l'oppose de a, de n cases, ou plus loin sur la glace. Un choc contre un mur ou quelqu'un fait mal. */
  function pousser(e, a, uid, n) {
    const depart = unite(e, uid);
    if (B.possede(depart, 'inebranlable')) return { etat: e, choc: 0 };
    const dx = Math.sign(depart.x - a.x), dy = dx ? 0 : Math.sign(depart.y - a.y);
    let x = depart.x, y = depart.y;
    for (let i = 0; i < n || (i > 0 && terrainEn(e, x, y) === 'glace'); i++) {
      if (estMer(e, x + dx, y + dy)) return plonger(e, a, uid, x + dx, y + dy);
      if (!libre(e, x + dx, y + dy)) {
        const choc = Math.round(heurt(a, depart, CHOC, ELANCE.choc) * a.dons.choc * (a.camp === 'joueur' && depart.camp === 'ennemi' ? e.faveurs.choc : 1));
        return { etat: maj(e, uid, { x, y, pv: Math.max(0, depart.pv - choc) }), choc, contre: MACHINES[terrainEn(e, x + dx, y + dy)] ? { x: x + dx, y: y + dy } : null };
      }
      x += dx; y += dy;
    }
    return { etat: maj(e, uid, { x, y }), choc: 0 };
  }

  /** Attire une unite vers a, de n cases : elle s'arrete contre lui, ou contre un obstacle, sans se faire mal. Elle peut tomber a l'eau en route. */
  function tirer(e, a, uid, n) {
    const c = unite(e, uid); if (!vivant(c) || B.possede(c, 'inebranlable')) return { etat: e };
    let { x, y } = c;
    for (let i = 0; i < n; i++) {
      const versX = Math.abs(a.x - x) >= Math.abs(a.y - y), dx = versX ? Math.sign(a.x - x) : 0, dy = versX ? 0 : Math.sign(a.y - y);
      if (estMer(e, x + dx, y + dy)) return { ...plonger(e, a, uid, x + dx, y + dy), sauve: false };
      if (!libre(e, x + dx, y + dy)) break; x += dx; y += dy;
    }
    return { etat: maj(e, uid, { x, y }) };
  }

  /** Repousse c, compte ce qui lui arrive et evite le K.O. si c'est possible. Renvoie { etat, choc, bu, plouf, contre, sauve, releve, dechaine }. */
  function repousser(e0, a, c, n) {
    const p = pousser(e0, a, c.uid, n), compte = c.camp === 'ennemi' && a.camp === 'joueur'; let e = p.etat;
    if (compte && p.choc) e = noter(e, 'chocs'); if (compte && p.plouf) e = noter(e, 'plongeons');
    return { bu: 0, plouf: null, contre: null, ...p, ...retenir(e, c, a.uid) };
  }

  /** Bousculade : c recule d'une case, rien de plus. */
  function heurter(e, a, c) {
    const { etat, ...r } = repousser(e, a, c, BOUSCULADE.pousse); return { etat, impact: { uid: c.uid, montant: 0, notes: [], allie: false, ...r, ko: unite(etat, c.uid).pv <= 0 } };
  }

  const sansEtat = (u, nom) => Object.fromEntries(Object.entries(u.etats).filter(([k]) => k !== nom));

  /** Vrai si poser cet etat sur c change quelque chose. */
  const etatUtile = (c, nom) => !c.etats[nom] && !B.immunise(c, nom);

  /** Pose un etat, qui use d'abord son contraire tour pour tour. Renvoie { etat, suite }, la suite de BONUS.poser. */
  function poserEtat(e, a, cid, nom) { const { etats, suite } = B.poser(a, unite(e, cid), nom); return { etat: suite.immunise ? e : maj(e, cid, { etats }), suite }; }

  // --- actions --------------------------------------------------------------
  function orienter(e, uid, x) {
    const u = unite(e, uid);
    return x === u.x ? e : maj(e, uid, { sens: Math.sign(x - u.x) });
  }
  const deplacer = (e, uid, x, y) => maj(orienter(e, uid, x), uid, { x, y });

  /**
   * Lance une technique. `precision` : multiplicateur du coup au bon moment (1 par defaut).
   * Renvoie { etat, impacts: [{uid, montant, soin, choc, etatPose, annule, use, tours, immunise, ko, notes}] }.
   */
  function agir(e0, uid, cle, x, y, precision = 1) {
    const u = unite(e0, uid), t = technique(cle, u);
    if (!vivant(u) || e0.elan[u.camp] < t.cout || (u.muet && !SANS_ART.includes(cle))) return { etat: e0, impacts: [], refuse: true };
    let e = gagnerElan(orienter(e0, uid, x), u.camp, -t.cout);
    if (t.forme === 'charge') e = maj(e, uid, arriveeCharge(u, x, y));
    const la = unite(e, uid), trouves = ciblesTouchees(e, la, cle, x, y), vus = t.attire ? [...trouves].sort((a, b) => distance(la, a) - distance(la, b)) : trouves; // qui attire commence par les plus proches : ils laissent leur case a ceux de derriere
    const cibles = vus.map((c) => c.uid), impacts = [], vises = barilsTouches(e, la, cle, x, y);
    e = { ...e, touches: fouleDe(t, u, vus) }; // les talents qui comptent la foule le lisent
    cibles.forEach((cid) => {
      const r = appliquer(e, uid, cid, cle, precision); e = r.etat; impacts.push(r.impact);
    });
    if (cle === 'attaque' && u.dons.eclat && impacts[0] && impacts[0].montant) { const r = eclabousser(e, u, unite(e0, cibles[0]), impacts[0].montant); e = r.etat; impacts.push(...r.impacts); }
    if (cibles.length && cle !== 'bousculer') e = exercer(e, u, cle);
    const feu = exploser(e, [...vises, ...impacts.map((i) => i.contre).filter(Boolean)], u.camp); e = feu.etat;
    if (t.forme === 'permute' && cibles.length) {
      const a = unite(e, uid), c = unite(e, cibles[0]);
      e = maj(maj(e, a.uid, { x: c.x, y: c.y }), c.uid, { x: a.x, y: a.y });
    }
    if (t.soi && impacts.some((i) => i.montant)) { const p = poserEtat(e, u, uid, t.soi); e = p.etat; impacts.push({ uid, allie: true, notes: [], ...p.suite }); }
    if (cible(t) && impacts.length && vivant(unite(e, uid))) { const p = poserTous(e, u, uid, t.siens); e = p.etat; impacts.push({ uid, allie: true, notes: [], ...p.suites }); }
    impacts.push(...feu.impacts); if (cle === 'attaque' && !t.sansElan) e = gagnerElan(e, u.camp, 1); if (cle !== 'bousculer' && cibles.length) e = noterUsage(e, uid, cle);
    const suite = conclure(e0, e, uid, cle, impacts, true);
    return { etat: suite.etat, impacts: [...impacts, ...suite.impacts], barils: feu.barils, tirs: feu.tirs };
  }

  /** Vrai si l'action vient de faire passer un ennemi, seul de son camp, sous les trois quarts, la moitie ou le quart de ses PV : contre lui, c'est ce qui remplace un K.O. */
  function quartPerdu(avant, apres, camp) {
    const l = vivants(avant, camp); if (l.length !== 1) return false; const c = unite(apres, l[0].uid), quarts = (u) => Math.ceil(4 * u.pv / u.pvMax); return vivant(c) && quarts(c) < quarts(l[0]);
  }

  const SANS_ART = ['attaque', 'bousculer'], cible = (t) => Boolean(t.siens && t.siens.length);
  /** La fin d'une action de uid : les pouvoirs uniques repondent, puis les K.O. rapportent. avant : l'etat avant l'action. */
  function conclure(avant, e0, uid, cle, impacts, aSonTour) {
    const u = unite(avant, uid), autre = u.camp === 'joueur' ? 'ennemi' : 'joueur', debout = vivants(avant, autre).map((c) => c.uid), tombes = (e) => debout.filter((id) => !vivant(unite(e, id))).length;
    const touches = [...new Set(impacts.filter((i) => i.montant > 0 && debout.includes(i.uid) && !i.baril).map((i) => i.uid))], montant = Math.max(0, ...impacts.filter((i) => touches.includes(i.uid)).map((i) => i.montant));
    const total = impacts.filter((i) => touches.includes(i.uid) && !i.baril).reduce((s, i) => s + (i.montant || 0), 0), rendu = total ? porteurs(e0, autre).reduce((s, v) => reagir(s, v.uid, 'riposte', { a: unite(s, uid), total, cle }), e0) : e0;
    let e = reagir(rendu, uid, 'apres', { cle, touches, montant, ko: tombes(e0), quart: quartPerdu(avant, e0, autre), avant });
    if (touches.length) e = porteurs(e, u.camp).filter((v) => v.uid !== uid).reduce((s, v) => reagir(s, v.uid, 'allieFrappe', { c: touches[0], ko: tombes(e0), quart: quartPerdu(avant, e0, autre) }), e);
    const ko = tombes(e), t = technique(cle, u); if (ko && t.prime) e = gagnerElan(e, u.camp, t.prime);
    const { touches: compte, ...net } = e, prime = recompenser(net, uid, ko, aSonTour, quartPerdu(avant, e, autre)); return { etat: verifierFin(prime.etat), impacts: prime.impacts };
  }

  /** Effet attendu d'une action, sans hasard : pour l'apercu et pour l'IA. */
  function prevoir(e, uid, cle, x, y) {
    const r = agir({ ...e, prevision: true }, uid, cle, x, y), { prevision, ...etat } = r.etat;
    return { ...r, etat };
  }

  /** Pose d'autres etats a la suite. suites : ce qu'il en est advenu, a montrer. */
  function poserTous(e0, a, cid, etats = []) {
    const r = etats.reduce(({ etat, suites }, k) => { const p = poserEtat(etat, a, cid, k); return { etat: p.etat, suites: [...suites, p.suite] }; }, { etat: e0, suites: [] }); return { etat: r.etat, suites: r.suites.length ? { suites: r.suites } : {} };
  }
  /** Un cri donne son etat, ceux que ses talents y ajoutent, et parfois des PV. */
  function crier(e, a, c, t) {
    const libre = t.efface ? maj(e, c.uid, { etats: B.sansType(c, 'malus') }) : e, p = poserEtat(libre, a, c.uid, t.etat), plus = poserTous(p.etat, a, c.uid, t.aussi), moi = unite(plus.etat, c.uid), soin = t.rend ? soinDe({ soin: t.rend }, moi) : 0;
    return { etat: soin ? maj(plus.etat, c.uid, { pv: moi.pv + soin }) : plus.etat, impact: { uid: c.uid, allie: true, notes: [], ...(soin ? { soin } : {}), ...p.suite, ...plus.suites } };
  }

  function soigner(e, a, c, t, cle) {
    const soin = soinDe({ ...t, soin: t.soin * MAITRISE.BONUS[(a.maitrises || {})[cle] || 0] * B.soinsDe(a) }, c), soigne = maj(e, c.uid, { pv: c.pv + soin, etats: etatsGardes(t, c) }), p = t.etat ? poserEtat(soigne, a, c.uid, t.etat) : { etat: soigne, suite: {} }, plus = poserTous(p.etat, a, c.uid, t.aussi);
    return { etat: plus.etat, impact: { uid: c.uid, soin, allie: true, notes: [], ...p.suite, ...plus.suites } };
  }

  /** Ce que vaut l'attaque de c apres un pacte de plus : entre les deux bornes, au centieme. */
  const pacteApres = (c, part) => Math.round(Math.max(-B.PACTE.max, Math.min(B.PACTE.max, (c.pacte || 0) + part)) * 100) / 100;
  /** Domi Reversi : les siens montent, les autres baissent et recoivent son malus. rend, efface : ce que ses talents y ajoutent, PV pour les siens et bonus perdus pour les autres. */
  function pactiser(e0, a, c, t) {
    const allie = a.camp === c.camp, e = maj(e0, c.uid, { pacte: pacteApres(c, allie ? t.pacte : -t.pacte), ...(!allie && t.efface ? { etats: B.sansType(c, 'bonus') } : {}) });
    if (allie) { const moi = unite(e, c.uid), soin = t.rend ? soinDe({ soin: t.rend, mixte: true }, moi) : 0; return { etat: soin ? maj(e, c.uid, { pv: moi.pv + soin }) : e, impact: { uid: c.uid, allie, notes: [], ...(soin ? { soin } : {}) } }; }
    const p = poserEtat(e, a, c.uid, t.etat), plus = poserTous(p.etat, a, c.uid, t.aussi); return { etat: plus.etat, impact: { uid: c.uid, allie, notes: [], ...p.suite, ...plus.suites } };
  }

  function appliquer(e, uid, cid, cle, precision) {
    const a = unite(e, uid), c = unite(e, cid), t = technique(cle, a), allie = a.camp === c.camp;
    if (t.pacte) return pactiser(e, a, c, t);
    if (t.secours && allie) return soigner(e, a, c, { soin: t.soin }, cle); // ce que ses talents posent est pour l'ennemi
    if (t.recoud && allie && c.pv < c.pvMax) return soigner(e, a, c, { soin: t.recoud }, cle);
    if (t.forme === 'soin' && allie) return soigner(e, a, c, t, cle);
    if (t.forme === 'cri') return crier(e, a, c, t);
    if (allie) return { etat: e, impact: { uid: cid, allie, notes: [] } };
    return cle === 'bousculer' ? heurter(e, a, c) : blesser(e, a, c, cle, precision);
  }

  /** Cases de recul infligees a c. L'attaque simple fait reculer un ennemi qui prepare un coup, ce qui deplace sa zone. */
  const reculDe = (t, cle, a, c) => t.pousse || (cle === 'attaque' && c.annonce && a.camp !== c.camp ? 1 : 0);

  /** Etats de c apres un coup recu : ceux qui ne servent qu'une fois disparaissent. */
  const etatsApresCoup = (c) => Object.fromEntries(Object.entries(c.etats).filter(([k]) => !B.ETATS[k].unique));

  /** Hasard d'un coup : ecart de degats et sonnerie. Une prevision ignore le tirage, pour ne rien trahir au joueur. */
  function hasard(e) {
    if (e.prevision) return { ecart: 1, sonne: false, graine: e.graine };
    const de1 = tirage(e.graine), de2 = tirage(de1.graine);
    return { ecart: 0.95 + de1.valeur * 0.1, sonne: de2.valeur < CHANCE_SONNER, graine: de2.graine };
  }

  const noter = (e, fait) => ({ ...e, faits: { ...e.faits, [fait]: e.faits[fait] + 1 } });

  /** L'attaque simple de u deborde sur les voisins de sa cible c, pour une part des degats. */
  function eclabousser(e0, u, c, montant) {
    return vivants(e0, c.camp).filter((v) => v.uid !== c.uid && distance(v, c) === 1).reduce(({ etat, impacts }, v) => {
      const part = Math.max(1, Math.round(montant * u.dons.eclat)), r = retenir(maj(etat, v.uid, { pv: Math.max(0, unite(etat, v.uid).pv - part) }), v, u.uid);
      return { etat: r.etat, impacts: [...impacts, { uid: v.uid, montant: part, choc: 0, eclat: true, notes: [], allie: false, sauve: r.sauve, releve: r.releve, dechaine: r.dechaine, ko: unite(r.etat, v.uid).pv <= 0 }] };
    }, { etat: e0, impacts: [] });
  }

  /** Ce que rapportent `ko` K.O. a uid : elan, PV, assurance, et parfois un second tour. quart : voir quartPerdu, pour Roger. aSonTour : faux pour un coup annonce, qui precede deja son tour. */
  function recompenser(e0, uid, ko, aSonTour, quart) {
    const u = unite(e0, uid), peut = aSonTour && vivant(u) && e0.actif === uid, roi = peut && (ko || quart) && porteurs(e0, u.camp).find((v) => POUVOIRS.TOUS[v.pouvoir].relance && v.memo.manche !== e0.manche); if (!ko && !roi) return { etat: e0, impacts: [] };
    const soin = vivant(u) ? soinDe({ soin: u.dons.soinKo * ko }, u) : 0, rejoue = peut && (Boolean(roi) || (u.dons.enchaine && !u.enchaine));
    const fete = roi ? montrer(maj(e0, roi.uid, { memo: { ...roi.memo, manche: e0.manche } }), roi) : e0;
    const e = maj(gagnerElan(fete, u.camp, gainKo(e0, u, ko)), uid, { trophees: u.trophees + ko, pv: u.pv + soin, ...(rejoue && !roi ? { enchaine: true } : {}) });
    return { etat: rejoue ? { ...e, file: [uid, ...e.file] } : e, impacts: [...(soin ? [{ uid, soin, allie: true, notes: [] }] : []), ...(rejoue ? [{ uid, enchaine: true, allie: true, notes: [] }] : [])] };
  }

  /** Elan rapporte par les K.O. d'une action de u. */
  const gainKo = (e, u, ko) => ko * (1 + u.dons.elanKo + (u.camp === 'joueur' ? e.faveurs.elanKo : 0));

  /** Se relever : une fois par combat, avec une part de ses PV et en colere. Le coup qu'il preparait est perdu. */
  function relever(e, uid) {
    const u = unite(e, uid); if (u.pv > 0 || !u.dons.sursaut || u.releve) return { etat: e, releve: false };
    return { etat: maj(e, uid, { pv: Math.max(1, Math.round(POUVOIRS.assise(u) * u.dons.sursaut)), releve: true, annonce: null, etats: { ...B.transe(u), elan: B.ETATS.elan.duree } }), releve: true };
  }

  /** Un chef en trois phases (phases.js) : au tiers de ses PV il s'arrete la, quel que soit le coup, perd ses malus et repart plus fort. avant : ses PV d'avant le coup. Renvoie { etat, dechaine }. */
  function franchir(e, uid, avant = Infinity) {
    const u = unite(e, uid), x = PHASES.suivante(u); if (!x) return { etat: e, dechaine: false }; const cles = [...u.marques, ...u.talents, `${u.id}@${x.forme}`], gagnee = x.attaque || EVOLUTIONS.attaqueDe({ id: u.id, forme: x.forme });
    const neuf = { pv: Math.min(x.seuil, avant), phase: x.rang, atk: Math.round(u.atk * x.coups), vit: u.vit + x.vit, mouvement: u.mouvement + x.mouvement, portee: u.portee + x.portee, techniques: [...new Set([...u.techniques, gagnee].filter(Boolean))], dons: DONS.reunir(cles), arts: ouvrir(DONS.armer(u.id, cles)), regles: DONS.regles(cles), etats: { ...B.transe(u), ...Object.fromEntries(x.etats.map((k) => [k, B.ETATS[k].duree])) } };
    return { etat: gagnerElan(maj(e, uid, neuf), u.camp, x.elan), dechaine: true };
  }
  /** Il prend l'allure de sa phase, ou de celle de ce rang. A part, pour que l'ecran le montre tomber avant de se relever autre. */
  const revetir = (e, uid, rang = unite(e, uid).phase) => (rang ? maj(e, uid, PHASES.allure(PHASES.de(unite(e, uid))[rang - 1])) : e);
  /** La seconde phase d'un grand chef ordinaire, une fois sous la moitie de ses PV. */
  function dechainer(e, uid) {
    const u = unite(e, uid); if (!u.dons.seconde || u.dechaine || u.camp !== 'ennemi' || u.pv <= 0 || u.pv > u.pvMax * u.dons.seconde) return { etat: e, dechaine: false };
    return { etat: gagnerElan(maj(e, uid, { dechaine: true, etats: { ...B.transe(u), elan: B.ETATS.elan.duree, bouclier: B.ETATS.bouclier.duree } }), u.camp, ELAN_SECONDE), dechaine: true };
  }

  /** Il refuse de tomber : une fois par combat, il garde 1 PV jusqu'a la fin d'une manche a venir, quoi qu'il prenne. memo.jusque : cette manche. */
  function tenirBon(e, uid) {
    const c = unite(e, uid), n = c.pouvoir && POUVOIRS.TOUS[c.pouvoir].tient, { jusque } = c.memo; if (vivant(c) || !n || (jusque && e.manche > jusque)) return e;
    const debout = maj(e, uid, { pv: 1, memo: { ...c.memo, jusque: jusque || e.manche + n } }); return jusque ? debout : montrer(debout, c);
  }

  /** Vrai si u porte une fleche posee par quelqu'un qui tient encore debout, et qu'il lui reste un allie : son prochain coup fera demi-tour, voir gunko dans pouvoirs.js. */
  const flechee = (e, u) => { const g = u.fleche && unite(e, u.fleche); return Boolean(g && vivant(g) && vivants(e, u.camp).length > 1); };

  /** Quelqu'un des siens refuse de le voir tomber, quelques fois par combat, et le paie a chaque fois. */
  function proteger(e, uid) {
    const c = unite(e, uid); if (vivant(c)) return e; const pere = porteurs(e, c.camp).find((v) => v.uid !== uid && (v.memo.sauves || 0) < (POUVOIRS.TOUS[v.pouvoir].sauve || { fois: 0 }).fois); if (!pere) return e;
    const { part, prix } = POUVOIRS.TOUS[pere.pouvoir].sauve, soin = Math.round(POUVOIRS.assise(c) * part), perdu = Math.min(pere.pv - 1, Math.round(pere.pvMax * prix));
    return montrer(maj(maj(e, uid, { pv: soin }), pere.uid, { pv: pere.pv - perdu, memo: { ...pere.memo, sauves: (pere.memo.sauves || 0) + 1 } }), pere, [{ uid, soin }, { uid: pere.uid, montant: perdu }]);
  }

  /** Le noeud se defait : une fois par combat, lui ou l'un des siens garde 1 PV au lieu de tomber. Tous ceux d'en face perdent leurs bonus, et celui qui a frappe est Sonne. par : son uid, sinon celui dont c'est le tour. Sonner tout le monde lui donnait un tour gratuit ; mesures : recherche/114-joy-boy-et-vegapunk.md */
  function denouer(e, uid, par = e.actif) {
    const c = unite(e, uid), lie = !vivant(c) && e.unites.find((v) => v.camp === c.camp && v.pouvoir && POUVOIRS.TOUS[v.pouvoir].noeud && !v.memo.noeud && (vivant(v) || v.uid === uid)); if (!lie) return e;
    const garde = maj(e, uid, { pv: 1 }), defait = montrer(maj(garde, lie.uid, { memo: { ...lie.memo, noeud: true } }), lie);
    return vivants(defait).filter((v) => v.camp !== c.camp).reduce((s, v) => { const nu = OUTILS.oterBonus(s, v.uid); return v.uid === par ? sonnerPourDeBon(nu, lie, v.uid) : nu; }, defait);
  }
  /** Sonne quelqu'un, meme en plein dans son tour : sans un tour de plus, la fin de ce tour-la effacerait l'etat avant qu'il ne serve. */
  function sonnerPourDeBon(e, u, uid) {
    const f = OUTILS.poser(e, u, uid, 'sonne'), { etats } = unite(f, uid); return uid === e.actif && etats.sonne ? maj(f, uid, { etats: { ...etats, sonne: etats.sonne + 1 } }) : f;
  }

  /** Evite un K.O. : celui qui sait se relever d'abord, puis le « dernier souffle » d'un combattant du joueur, qui garde 1 PV. */
  function retenir(e0, c, par) {
    const passe = franchir(e0, c.uid, c.pv); if (passe.dechaine) return { ...passe, sauve: false };
    const { etat: e1, releve } = relever(e0, c.uid); if (releve) return { etat: e1, sauve: false, releve };
    const e = denouer(proteger(tenirBon(e1, c.uid), c.uid), c.uid, par);
    if (c.camp !== 'joueur' || e.sursis <= 0 || unite(e, c.uid).pv > 0) return { ...dechainer(e, c.uid), sauve: false };
    return { etat: maj({ ...e, sursis: e.sursis - 1 }, c.uid, { pv: 1 }), sauve: true };
  }

  /** Vol de vie de l'attaquant et epines de la cible. Les epines ne mettent jamais K.O. */
  function echanger(e, a, c, montant, volArt = 0) {
    if (a.camp === c.camp || !(a.dons.vol || volArt || c.dons.epines)) return { etat: e, gains: {} };
    const moi = unite(e, a.uid), vol = Math.min(moi.pvMax - moi.pv, Math.round(montant * (a.dons.vol + volArt))), epines = distance(a, c) === 1 ? Math.min(moi.pv + vol - 1, Math.round(montant * c.dons.epines)) : 0;
    return { etat: maj(e, a.uid, { pv: moi.pv + vol - epines }), gains: { ...(vol > 0 ? { vol } : {}), ...(epines > 0 ? { epines } : {}) } };
  }

  function blesser(e0, a, c, cle, precision) {
    const t = technique(cle, a), { montant: base, notes } = estimer(e0, a, c, cle);
    const { ecart, sonne, graine } = hasard(e0);
    const plein = plafonner(c, Math.max(1, Math.round(base * precision * ecart))), garde = partager({ ...e0, graine }, a, c, plein), { montant } = garde;
    const touche = retenir(maj(garde.etat, c.uid, { pv: Math.max(0, c.pv - montant), etats: t.efface ? B.sansType({ etats: etatsApresCoup(c) }, 'bonus') : etatsApresCoup(c) }), c, a.uid), { pv } = unite(touche.etat, c.uid);
    let e = touche.etat, { sauve, releve, dechaine } = touche, suite = {}, pousse = { choc: 0, contre: null, plouf: null, bu: 0 };
    const suites = [], debout = pv > 0 && !releve && !dechaine;
    if (t.etat && debout && (t.etat !== 'sonne' || sonne)) { const p = poserEtat(e, a, c.uid, t.etat); e = p.etat; suite = p.suite; }
    if (t.aussi && debout) t.aussi.filter((k) => k !== 'sonne' || sonne).forEach((k) => { const p = poserEtat(e, a, c.uid, k); e = p.etat; suites.push(p.suite); });
    const recul = sauve || releve ? 0 : reculDe(t, cle, a, c); if (recul && pv > 0) { pousse = repousser(e, a, c, recul); e = pousse.etat; sauve = pousse.sauve; releve = pousse.releve; dechaine = dechaine || pousse.dechaine; }
    if (t.attire && pv > 0 && !recul && !releve) { const p = tirer(e, a, c.uid, t.attire); e = p.etat; if (p.plouf) pousse = p; }
    const retour = echanger(e, a, c, montant, t.vol); e = retour.etat;
    if (a.camp !== c.camp) { e = reagir(e, c.uid, 'touche', { a, montant }); e = porteurs(e, c.camp).reduce((s, v) => reagir(s, v.uid, 'allieTouche', { c, a, montant }), e); }
    return { etat: e, impact: { uid: c.uid, montant, notes, choc: pousse.choc, contre: pousse.contre, plouf: pousse.plouf, bu: pousse.bu, sauve, releve, dechaine, ...retour.gains, ...suite, ...(suites.length ? { suites } : {}), allie: false, ko: unite(e, c.uid).pv <= 0 } };
  }

  /** Ennemis au contact que u peut bousculer : un colosse ne bouge pas. */
  const bousculables = (e, u) => vivants(e).filter((c) => c.camp !== u.camp && distance(u, c) === 1 && !B.possede(c, 'inebranlable'));
  /** Vrai si le terrain se prete aux bousculades : de l'eau, de la glace ou un canon. */
  const accidente = (e) => e.large || Object.values(e.terrain).some((t) => t === 'mer' || t === 'glace' || t === 'canon');
  /** Vrai si l'on peut etre jete a l'eau depuis (x, y) : de la mer d'un cote, de la place pour pousser de l'autre. */
  const auBord = (e, x, y) => DIRECTIONS.some(([dx, dy]) => estMer(e, x + dx, y + dy) && dansGrille(x - dx, y - dy) && !PLEINS.includes(terrainEn(e, x - dx, y - dy)));

  const garder = (e, uid) => (vivant(unite(e, uid)) ? gagnerElan(maj(e, uid, { garde: true }), unite(e, uid).camp, 1) : e);

  // --- coups annonces -------------------------------------------------------
  const annoncable = (t) => Boolean(t.puissance) && t.cout >= COUT_ANNONCE && FORMES_ANNONCEES.includes(t.forme);

  /** u prepare une grosse attaque. La visee est gardee par rapport a lui : le deplacer deplace son coup. */
  function annoncer(e, uid, cle, x, y) {
    const u = unite(e, uid), { cout } = technique(cle, u);
    if (e.elan[u.camp] < cout || u.muet) return e; const pret = gagnerElan(maj(e, uid, { annonce: { cle, dx: x - u.x, dy: y - u.y } }), u.camp, -cout);
    return porteurs(pret).filter((v) => v.camp !== u.camp).reduce((s, v) => (unite(s, uid).annonce ? reagir(s, v.uid, 'annonce', { par: uid }) : s), pret);
  }

  /** Vrai si le coup prepare par u va vraiment tomber : assomme, il le perdra. */
  const prepare = (u) => Boolean(u.annonce) && !u.etats.sonne;

  function casesAnnoncees(e, u) {
    if (!prepare(u)) return [];
    return casesTouchees(e, u, u.annonce.cle, u.x + u.annonce.dx, u.y + u.annonce.dy).filter((c) => dansGrille(c.x, c.y));
  }

  /** Ce qui tombera si personne ne bouge : [{ par, uid, montant, notes, allie }]. Les coups touchent les deux camps. */
  function menaces(e) {
    return vivants(e).filter(prepare).flatMap((u) => casesAnnoncees(e, u).map((c) => uniteEn(e, c.x, c.y)).filter((c) => c && c.uid !== u.uid).map((c) => {
      const { montant, notes } = estimer(e, u, c, u.annonce.cle);
      return { par: u.uid, uid: c.uid, montant: Math.round(montant * PUISSANCE_ANNONCE), notes, allie: c.camp === u.camp };
    }));
  }

  /** Fait tomber le coup prepare par uid. Un allie du lanceur touche entre en Discorde et donne 1 elan a l'autre camp. */
  function declencher(e0, uid, precision = 1) {
    const u = unite(e0, uid); if (!u.annonce) return { etat: e0, impacts: [] };
    const { cle } = u.annonce, t = technique(cle, u), cibles = menaces(e0).filter((m) => m.par === uid), autre = u.camp === 'joueur' ? 'ennemi' : 'joueur', vises = casesAnnoncees(e0, u).filter((c) => MACHINES[terrainEn(e0, c.x, c.y)]);
    let e = { ...maj(orienter(e0, uid, u.x + u.annonce.dx), uid, { annonce: null }), touches: cibles.length }; const impacts = [];
    cibles.forEach(({ uid: cid, allie }) => {
      const r = blesser(e, unite(e, uid), unite(e, cid), cle, PUISSANCE_ANNONCE * (allie ? 1 : precision)); e = r.etat;
      if (allie) e = gagnerElan(maj(e, cid, { discorde: true }), autre, 1);
      if (allie && u.camp === 'ennemi') e = noter(e, 'retournes');
      impacts.push(allie ? { ...r.impact, discorde: true } : r.impact);
    });
    const feu = exploser(e, [...vises, ...impacts.map((i) => i.contre).filter(Boolean)], u.camp); e = feu.etat;
    if (t.soi && impacts.length && vivant(unite(e, uid))) { const p = poserEtat(e, u, uid, t.soi); e = p.etat; impacts.push({ uid, allie: true, notes: [], ...p.suite }); }
    impacts.push(...feu.impacts); const suite = conclure(e0, noterUsage(e, uid, cle), uid, cle, impacts, false);
    return { etat: suite.etat, impacts: [...impacts, ...suite.impacts], barils: feu.barils, tirs: feu.tirs };
  }

  // --- pouvoirs uniques : ce qu'ils font est dans pouvoirs.js, ceci leur prete des mains ----------
  const porteurs = (e, camp) => e.unites.filter((v) => v.pouvoir && vivant(v) && (!camp || v.camp === camp));
  /** Montre qu'un pouvoir vient d'agir. effets : [{ uid, montant, soin, etatPose, ko, bouge }], pour l'ecran. */
  const montrer = (e, u, effets = []) => ({ ...e, signes: [...e.signes, { uid: u.uid, effets }] });
  const ajouter = (e, effet) => ({ ...e, signes: e.signes.map((s, i) => (i === e.signes.length - 1 ? { ...s, effets: [...s.effets, effet] } : s)) });
  const tenu = (e, uid) => { const c = unite(e, uid); return c && vivant(c) ? c : null; };
  const OUTILS = {
    maj, unite, vivant, vivants, distance, montrer, gagnerElan, terrain: terrainEn, malade: B.malade, estimer: (...a) => estimer(...a),
    poser(e, u, uid, nom) { if (!tenu(e, uid)) return e; const p = poserEtat(e, u, uid, nom); return p.suite.immunise ? p.etat : ajouter(p.etat, { uid, ...p.suite }); },
    soigner(e, u, uid, montant) { const c = tenu(e, uid), soin = c ? Math.min(c.pvMax - c.pv, Math.round(montant)) : 0; return soin > 0 ? ajouter(maj(e, uid, { pv: c.pv + soin }), { uid, soin }) : e; },
    /** leger : ne met jamais K.O. */
    infliger(e, u, uid, brut, leger) {
      const c = tenu(e, uid), montant = c ? Math.min(leger ? c.pv - 1 : Infinity, Math.max(1, Math.round(brut))) : 0; if (montant <= 0) return e;
      const r = retenir(maj(e, uid, { pv: Math.max(0, c.pv - montant) }), c, u.uid); return ajouter(r.etat, { uid, montant, ko: !vivant(unite(r.etat, uid)), releve: r.releve, dechaine: r.dechaine });
    },
    pousser(e, u, uid, n) { const c = tenu(e, uid); if (!c || B.possede(c, 'inebranlable')) return e; const r = repousser(e, unite(e, u.uid), c, n); return ajouter(r.etat, { uid, bouge: true, montant: r.choc || r.bu || 0, ko: !vivant(unite(r.etat, uid)) }); },
    attirer(e, u, uid, n) { const r = tirer(e, unite(e, u.uid), uid, n); return ajouter(r.etat, { uid, bouge: true, montant: r.bu || 0, ko: !vivant(unite(r.etat, uid)) }); },
    oterMalus(e, uid) { const c = unite(e, uid), cle = Object.keys(c.etats).find((k) => B.ETATS[k].type === 'malus'); return cle ? maj(e, uid, { etats: sansEtat(c, cle) }) : e; },
    purger: (e, uid) => maj(e, uid, { etats: B.sansType(unite(e, uid), 'malus') }),
    oterBonus: (e, uid) => maj(e, uid, { etats: B.sansType(unite(e, uid), 'bonus') }),
    /** Prend les bonus de uid, et les donne a u. */
    volerBonus(e, u, uid) { const c = tenu(e, uid), pris = c ? Object.keys(c.etats).filter((k) => B.ETATS[k].type === 'bonus') : []; return pris.length ? pris.reduce((s, k) => OUTILS.poser(s, u, u.uid, k), OUTILS.oterBonus(e, uid)) : e; },
    poserSol: (e, x, y, type) => ({ ...e, terrain: { ...e.terrain, [x + ',' + y]: type } }),
  };
  /** Fait repondre le pouvoir de uid a ce qui vient d'arriver, s'il en a un, s'il tient debout et s'il reste quelqu'un en face. */
  function reagir(e, uid, quand, x) {
    const u = tenu(e, uid), h = u && u.pouvoir && POUVOIRS.TOUS[u.pouvoir][quand]; return h && e.unites.some((v) => v.camp !== u.camp && vivant(v)) ? h(e, u, x, OUTILS) : e;
  }
  /** Celui qui, en face, brise en ce moment les techniques : une attaque simple lui echappe. Voir efface, pouvoirs.js. */
  const effaceur = (e, a, c, cle) => (a.camp === c.camp || SANS_ART.includes(cle) ? null : porteurs(e, c.camp).find((v) => { const p = POUVOIRS.TOUS[v.pouvoir].efface; return p && POUVOIRS.uneFois(e, v); }));
  function raisonsPouvoir(e, a, c, cle) {
    const lire = (u, sens, autre) => { const p = u.pouvoir && POUVOIRS.TOUS[u.pouvoir], f = p && p[sens] ? p[sens](e, u, { c: autre }, OUTILS) : 1; return f === 1 ? [] : [B.raison(p.nom, f)]; };
    const roux = effaceur(e, a, c, cle), brise = roux ? [B.raison(POUVOIRS.TOUS[roux.pouvoir].nom, POUVOIRS.TOUS[roux.pouvoir].efface)] : [];
    return a.pouvoir || c.pouvoir ? [...lire(a, 'inflige', c), ...lire(c, 'subit', a), ...brise] : brise;
  }
  /** Aucun coup ne prend plus qu'une part des PV de celui dont c'est le pouvoir. */
  const plafonner = (c, montant) => { const part = c.pouvoir && POUVOIRS.TOUS[c.pouvoir].plafond; return part ? Math.min(montant, Math.max(1, Math.round(c.pvMax * part))) : montant; };
  /** Un voisin prend sur lui une part du coup que a donne a c. Renvoie { etat, montant } : ce qui reste pour c. */
  function partager(e, a, c, montant) {
    const v = a.camp !== c.camp && porteurs(e, c.camp).find((p) => p.uid !== c.uid && POUVOIRS.TOUS[p.pouvoir].partage && distance(p, c) <= 2); if (!v || v.pv <= 1) return { etat: e, montant };
    const { part, sent } = POUVOIRS.TOUS[v.pouvoir].partage, pris = Math.round(montant * part), perdu = Math.min(v.pv - 1, Math.round(pris * sent)); return { etat: montrer(maj(e, v.uid, { pv: v.pv - perdu }), v, [{ uid: v.uid, montant: perdu }]), montant: Math.max(1, montant - pris) };
  }

  // --- deroulement ----------------------------------------------------------
  function verifierFin(e) {
    if (!vivants(e, 'joueur').length) return { ...e, fini: 'defaite' };
    const chef = e.but && e.but.uid && unite(e, e.but.uid), chefTombe = chef && !vivant(chef); // il n'est peut-etre pas encore arrive
    return chefTombe || (!vivants(e, 'ennemi').length && !e.vagues.length) ? { ...e, fini: 'victoire' } : e;
  }

  /** Vrai pour qui joue deux fois par manche : seul contre tous depuis le debut, ou dans la Zone, voir transe.js. */
  const joueDouble = (u) => Boolean(u.seul) || B.somme(u, 'double') > 0;
  /** Qui joue, et quand, dans une manche : du plus vif au plus lent. Qui joue deux fois revient une demi-equipe plus loin. */
  function ordre(e) {
    const file = vivants(e).sort((a, b) => vitesseDe(b) - vitesseDe(a) || (a.camp === b.camp ? 0 : a.camp === (e.ouvre || 'joueur') ? -1 : 1)).map((u) => u.uid);
    return file.filter((uid) => joueDouble(unite(e, uid))).reduce((l, uid) => { const i = l.indexOf(uid), autres = l.length - 1, saut = Math.ceil(autres / 2), ou = i + saut <= autres ? i + saut + 1 : Math.max(0, i - saut); return [...l.slice(0, ou), uid, ...l.slice(ou)]; }, file);
  }

  /** La toute premiere manche : le plus vif du camp qui ouvre passe devant tout le monde. */
  function entamerPar(e, file) { const k = e.ouvre ? file.findIndex((uid) => unite(e, uid).camp === e.ouvre) : -1; return k > 0 ? [file[k], ...file.slice(0, k), ...file.slice(k + 1)] : file; }

  function pertesDe(e, u) {
    const etats = Object.keys(u.etats).filter((k) => B.ETATS[k].perte).map((k) => [B.ETATS[k].perte, B.ETATS[k].nom]);
    const sol = u.dons.sol ? null : PERTES_TERRAIN[terrainEn(e, u.x, u.y)], part = sol ? sol[0] * (u.camp === 'joueur' ? e.faveurs.terrain : 1) : 0;
    const tempete = u.seul ? 0 : Math.max(0, e.manche - MANCHE_TEMPETE + 1) * PART_TEMPETE, orage = e.orage && e.orage.camp === u.camp ? Math.max(0, e.manche - e.orage.des + 1) * e.orage.part : 0;
    return [...etats, ...(part ? [[part, sol[1]]] : []), ...(tempete ? [[tempete, 'Tempête']] : []), ...(orage ? [[orage, e.orage.cause]] : [])];
  }

  // --- maree ----------------------------------------------------------------
  /** Cases que l'eau prendra a la manche donnee : ni les obstacles, ni les hauteurs, ni la mer. */
  function flotsDe(e, manche) {
    const colonnes = (e.maree && FLOTS[manche - e.maree]) || [];
    return colonnes.flatMap((x) => Array.from({ length: LIGNES }, (_, y) => ({ x, y }))).filter((c) => !['hauteur', 'eau', ...PLEINS].includes(terrainEn(e, c.x, c.y)));
  }
  /** Cases qui seront noyees a la prochaine manche, a montrer au joueur. */
  const casesMaree = (e) => flotsDe(e, e.manche + 1);
  function monterEau(e) {
    const flots = flotsDe(e, e.manche);
    return flots.length ? { ...e, terrain: { ...e.terrain, ...Object.fromEntries(flots.map((c) => [c.x + ',' + c.y, 'eau'])) } } : e;
  }

  /** Fin du tour de l'unite active : pertes, terrain, regeneration, durees. */
  function finirTour(e) {
    const u = unite(e, e.actif);
    if (!u || !vivant(u)) return { etat: e, evenements: [] };
    const portion = joueDouble(u) ? 0.5 : 1; // deux tours par manche : chacun ne compte que pour moitie dans ce qui ronge et ce qui soigne
    const pertes = pertesDe(e, u).map(([part, cause]) => ({ uid: u.uid, montant: Math.max(1, Math.round(POUVOIRS.assise(u) * part * portion)), cause }));
    const ronge = maj(e, u.uid, { pv: Math.max(0, u.pv - pertes.reduce((s, v) => s + v.montant, 0)) }), passe = pertes.length ? franchir(ronge, u.uid, u.pv) : { dechaine: false }; if (passe.dechaine) return { etat: passe.etat, evenements: [...pertes, { uid: u.uid, dechaine: true }] };
    const debout = relever(ronge, u.uid);
    if (debout.releve) return { etat: debout.etat, evenements: [...pertes, { uid: u.uid, releve: true }] };
    const tenu = denouer(tenirBon(debout.etat, u.uid), u.uid), reste = unite(tenu, u.uid).pv, colere = pertes.length ? dechainer(tenu, u.uid) : { dechaine: false }; if (colere.dechaine) return { etat: colere.etat, evenements: [...pertes, { uid: u.uid, dechaine: true }] };
    const apres = reste, soin = apres > 0 ? soinDe({ soin: (B.regenDe(u, liens(e, u)) + u.dons.regen + Math.max(0, ...voisins(e, u).map((v) => v.dons.soigne)) + (u.camp === 'joueur' ? e.faveurs.regen : 0)) * portion }, { ...u, pv: apres }) : 0;
    const etats = Object.fromEntries(Object.entries(u.etats).map(([k, n]) => [k, n - 1]).filter(([, n]) => n > 0));
    const evenements = soin > 0 ? [...pertes, { uid: u.uid, soin, cause: 'Régénération' }] : pertes;
    return { etat: verifierFin(maj(tenu, u.uid, { pv: apres + soin, etats, muet: false })), evenements };
  }

  // --- vagues et bornes -------------------------------------------------------
  const PART_SOUFFLE = 0.25; // PV rendus entre deux vagues a ceux qui sont encore debout
  const souffler = (e) => ({ ...e, unites: e.unites.map((u) => (u.camp === 'joueur' && vivant(u) ? { ...u, pv: Math.min(u.pvMax, u.pv + Math.round(u.pvMax * PART_SOUFFLE)) } : u)) });
  /** La vague suivante debarque a droite, sur des cases libres. Une nouvelle manche commence, sauf pour qui devait rejouer juste apres son tour. */
  function debarquer(e0) {
    const [equipe, ...vagues] = e0.vagues, rejoue = e0.file[0] === e0.actif ? [e0.actif] : [], places = [...PLACES.map(([x, y]) => [COLS - 1 - x, y]), ...Array.from({ length: COLS * LIGNES }, (_, i) => [COLS - 1 - Math.floor(i / LIGNES), i % LIGNES])], depart = e0.unites.filter((u) => u.camp === 'ennemi').length;
    return equipe.slice(0, PLACES.length).reduce((e, m, i) => {
      const [x, y] = places.find(([px, py]) => libre(e, px, py) && !['piege', 'eau'].includes(terrainEn(e, px, py))) || places.find(([px, py]) => libre(e, px, py)), u = creerUnite('e' + (depart + i), m, 'ennemi', x, y, !e.egal && !e.bande), pvMax = Math.round(u.pvMax * e.vigueur.pv * (e.but && e.but.uid === u.uid ? PV_CHEF : 1));
      return { ...e, unites: [...e.unites, { ...u, pvMax, pv: pvMax, atk: Math.round(u.atk * e.vigueur.atk) }] };
    }, { ...souffler(e0), vagues, vague: e0.vague + 1, file: rejoue });
  }

  /** Ceux d'un camp qui se tiennent sur une case a drapeau. */
  const auxDrapeaux = (e, camp) => vivants(e, camp).filter((u) => terrainEn(e, u.x, u.y) === 'borne');
  /** Ce que valent les drapeaux a la fin d'une manche : des points pour qui les tient, ou le depart de ceux qui les ont tous rejoints. */
  function compterBornes(e) {
    const but = e.but; if (!but || !['prise', 'garde', 'sortie'].includes(but.type)) return e;
    if (but.type === 'sortie') return e.manche >= but.arrivee && auxDrapeaux(e, 'joueur').length === vivants(e, 'joueur').length ? { ...e, fini: 'victoire' } : e;
    const prise = { joueur: e.prise.joueur + (but.type === 'prise' ? auxDrapeaux(e, 'joueur').length : 0), ennemi: e.prise.ennemi + auxDrapeaux(e, 'ennemi').length };
    return { ...e, prise, fini: prise.joueur >= but.points ? 'victoire' : prise.ennemi >= (but.leurs || but.points) ? 'defaite' : null };
  }

  /** Etats que ses talents lui rendent, toutes les RETOUR manches. */
  const renaitre = (e, u) => (u.dons.retour.length && e.manche > 1 && e.manche % RETOUR === 1 ? maj(e, u.uid, { etats: u.dons.retour.reduce((etats, k) => B.peser({ etats }, k, B.ETATS[k].duree).etats, u.etats) }) : e);

  /** Passe a l'unite suivante. `sonnes` : unites qui viennent de perdre leur tour. */
  function tourSuivant(e0) {
    let e = e0; const sonnes = [];
    while (!e.fini) {
      if (!vivants(e, 'ennemi').length && e.vagues.length) e = debarquer(e);
      const enCours = e.file.filter((id) => vivant(unite(e, id)));
      const nouvelleManche = !enCours.length, file = !nouvelleManche ? enCours : e.actif ? ordre(e) : entamerPar(e, ordre(e));
      if (nouvelleManche && e.actif) { e = compterBornes(e); if (e.fini) break; }
      const u = unite(e, file[0]);
      e = { ...e, file: file.slice(1), manche: e.manche + (nouvelleManche && e.actif ? 1 : 0), actif: u.uid };
      if (nouvelleManche) e = monterEau(e);
      if (e.but && e.manche > e.but.manches) return { etat: { ...e, fini: 'victoire' }, sonnes };
      if (e.but && e.manche > e.but.limite) return { etat: { ...e, fini: 'defaite' }, sonnes };
      if (nouvelleManche) { e = verifierFin(porteurs(e).reduce((s, v) => reagir(s, v.uid, 'manche', {}), e)); if (e.fini) break; if (!vivant(unite(e, u.uid))) continue; }
      const moi = unite(e, u.uid); if (!moi.etats.sonne) return { etat: verifierFin(reagir(gagnerElan(maj(renaitre(e, moi), u.uid, { garde: false }), u.camp, 1 + B.elanDuTour(moi)), u.uid, 'tour', {})), sonnes };
      const { sonne, ...reste } = moi.etats;
      e = maj(e, u.uid, { etats: reste, garde: false, annonce: null }); sonnes.push(u.uid); // assomme : son coup est perdu
    }
    return { etat: e, sonnes };
  }

  // --- demonstration pour les menus -----------------------------------------
  const DEMO = { x: 2, y: 1 };
  /** Distance de la cible : a portee maximale, en gardant la place de reculer si l'attaque repousse. Autour de lui : au contact, sauf s'il l'attire. */
  function ecartDemo(u, t, cle) {
    if (autourDeLui(t)) return t.attire ? t.portee : 1;
    return t.forme === 'soin' ? 2 : Math.min(porteeDe(u, cle), COLS - 1 - DEMO.x - (t.pousse || 0));
  }

  /** Cases a portee : celles que l'on peut viser pour une zone, sinon toutes celles que l'attaque peut toucher. */
  function casesAtteignables(e, u, cle) {
    if (technique(cle, u).forme === 'charge') return DIRECTIONS.flatMap(([dx, dy]) => Array.from({ length: porteeDe(u, cle) }, (_, i) => ({ x: u.x + dx * (i + 1), y: u.y + dy * (i + 1) }))).filter((c) => dansGrille(c.x, c.y));
    if (enCroix(technique(cle, u))) return casesVisables(e, u, cle);
    const vues = casesVisables(e, u, cle).flatMap((c) => casesTouchees(e, u, cle, c.x, c.y));
    return [...new Map(vues.map((c) => [c.x + ',' + c.y, c])).values()];
  }

  /**
   * Montre une attaque sur un terrain vide : ou elle porte, quelles cases elle touche,
   * et ses degats sur un adversaire moyen du meme niveau. plus : { dons, grade } d'un membre de l'equipage.
   */
  function exemple(id, niveau, cle, plus = {}) {
    const base = creerCombat({ joueurs: [{ ...plus, id, niveau }], ennemis: [{ id: 'marine_recrue', niveau }], terrain: {} });
    const t = technique(cle, unite(base, 'j0')), allie = t.forme === 'soin' || t.forme === 'cri', cible = { x: DEMO.x + ecartDemo(unite(base, 'j0'), t, cle), y: DEMO.y };
    const e = maj(maj(base, 'j0', DEMO), 'e0', { ...cible, camp: allie ? 'joueur' : 'ennemi' }), u = unite(e, 'j0');
    const ids = Object.keys(D.PERSOS), def = ids.reduce((s, k) => s + statsAuNiveau(k, niveau).def, 0) / ids.length;
    return {
      lanceur: DEMO, cible, allie, portee: casesAtteignables(e, u, cle), touchees: casesTouchees(e, u, cle, cible.x, cible.y),
      degats: t.puissance && !allie ? Math.max(1, Math.round(u.atk * puissanceDe(e, u, t) * (70 / (70 + def)))) : 0,
    };
  }

  /** Les prochaines unites a jouer, pour la barre d'initiative. */
  function prochains(e, n) {
    const res = [e.actif, ...e.file].filter((id) => id && vivant(unite(e, id))), cycle = ordre(e);
    while (cycle.length && res.length < n) res.push(...cycle);
    return res.slice(0, n);
  }

  return {
    COLS, LIGNES, PLACES, ZONE, FAVEURS, CHOC, ELANCE, TECHNIQUE, PART_SOUFFLE, MANCHE_TEMPETE, SANS_ORDRES, casesMaree, auxDrapeaux, dansGrille, ELAN_MAX, CHANCE_SONNER, DISCORDE, TERRAINS, tirage, RANG_MAX, rangMax, rangDe, rareteAu, TAILLE_EQUIPE, SOUVERAINS_MAX, souverain, equipePermise, traitsDe, statsAuNiveau, creerCombat, creerTerrain, passage, PLONGEON, BOUSCULADE, bousculables, accidente, auBord, estMer, tirDe, barilsTouches, barilUtile, autourDe, vivants, vivant, unite, uniteEn,
    terrainEn, distance, technique, enCroix, arme, porteeDe, mouvementDe, vitesseDe, liens, soinDe, etatUtile, deplacements, casesVisables, casesTouchees, ciblesTouchees, fouleDe, viseesUtiles, estimer, flechee, montee, pacteApres,
    arriveeCharge, deplacer, orienter, maj, poserEtat, renaitre, repousser, exploser, verifierFin, agir, garder, gagnerElan, franchir, revetir, reculDe, COUT_ANNONCE, prevoir, prepare, annoncable, annoncer, casesAnnoncees, menaces, declencher, finirTour, tourSuivant, prochains, exemple,
  };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof MAITRISE !== 'undefined' ? MAITRISE : require('./maitrise.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof PUISSANCE !== 'undefined' ? PUISSANCE : require('./puissance.js'), typeof POUVOIRS !== 'undefined' ? POUVOIRS : require('./pouvoirs.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof PHASES !== 'undefined' ? PHASES : require('./phases.js'), typeof RENFORTS !== 'undefined' ? RENFORTS : require('./renforts.js'));
if (typeof module !== 'undefined') module.exports = REGLES;
