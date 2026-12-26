// Le donjon d'Impel Down : six etages, un combat par etage, et un sac qui se remplit. Apres chaque victoire on remonte avec, ou l'on descend encore. Une defaite, et tout le sac est perdu.
// p.donjon : { faites, derniere, record, reussies, cours }. faites et derniere : les descentes depuis la derniere recharge, et quand finit la derniere. cours : la descente en train, { equipe, fait, etages, sac, engage, coupee }. Fonctions pures ; l'ecran est dans descente.js.
var DONJON = (function (D, R, P, N, E, ARENES, DANGER, CHASSE, FRUITIER, LIEUX) {
  'use strict';

  const ILE = 'gueule', DESCENTES = 3, PAUSE = 60 * 60 * 1000; // trois descentes, puis une heure, comme les coffres
  const PLAFOND = 55, TREMPE = [0.3, 4], PAS = 0.02, INONDE = 14, UN_FRUIT_SUR = 12; // TREMPE : ce qui peut multiplier les PV et l'attaque de tout l'etage, pour lui donner son danger ; INONDE : la manche ou la mer s'infiltre, rien ne traine ; UN_FRUIT_SUR : la premiere descente complete en donne un a coup sur, les autres une fois sur tant
  const NAVIRE = { ecus: (n) => 40 + 13 * n, planches: 4, pieces: 4.5 }, VIDE = Object.freeze({ ecus: 0, planches: 0, pieces: 0, offertes: 0 }); // NAVIRE : ce que laisse un navire ordinaire de ce niveau. Les gains se comptent en navires

  const geolier = ['marine_recrue', 'Geôlier', 'geolier'], sabreur = ['marine_sabreur', 'Gardien-chef', 'geolier'], blugori = ['hache', 'Blugori', 'blugori'], detenu = ['pirate_recrue', 'Détenu'], tireur = ['pirate_tireur', 'Détenu'], brute = ['hache', 'Détenu enragé'];
  /**
   * cran : le danger montre, de 1 a 5. ecart : son niveau, compare a celui de l'equipe. part : ses gains, en navires. offertes : les tournees. xp : sa part d'experience, gardee meme si l'on perd.
   * chefs : ceux qu'on peut y trouver. vise : son danger, en part de celui du boss des quinze navires ; regle chef par chef pour qu'une equipe bien menee gagne 96, 91, 84, 74, 62 puis 40 fois sur cent en descendant, voir recherche/36-donjon.md. apres : seulement une fois cette ile gagnee.
   */
  const ETAGES = [
    { nom: 'L\'Enfer cramoisi', sous: 'Les feuilles coupent. L\'herbe pique.', biome: 'volcan', ou: ['cramoisi', 24, 16], plan: ['....n...', '..x..#..', '..#..x..', '...n....'], cran: 1, ecart: -3, part: 1, offertes: 0, xp: 0.5, chefs: [
      { qui: 'mr5', vise: 0.45, bande: [['miss_valentine'], detenu], texte: 'Deux anciens de Baroque Works tiennent le premier palier. Il n\'a pas le droit de fumer. Il explose quand même.' },
      { qui: 'morgan', vise: 0.5, bande: [detenu, detenu], texte: 'L\'homme à la hache de Shells Town. Il dirige sa cellule comme il dirigeait sa base : personne n\'ose lui rendre son oreiller.' },
      { qui: 'caribou', vise: 0.46, apres: 'miroirs', bande: [detenu, detenu], texte: 'Repêché au fond de la mer, il a déjà volé toutes les cuillères de l\'étage. Elles sont dans son ventre.' }] },
    { nom: 'L\'Enfer des bêtes', sous: 'Les cellules sont ouvertes. Personne ne sort.', biome: 'ruines', ou: ['betes', 23, 12], plan: ['..n..#..', '...#..n.', '.n..#...', '..#..n..'], cran: 2, ecart: -2, part: 1.5, offertes: 0, xp: 0.6, chefs: [
      { qui: 'sadie', vise: 0.73, bande: [blugori, blugori], texte: 'La geôlière en chef a sorti son fouet. Ses gorilles bleus ont l\'air plus inquiets que toi.' },
      { qui: 'arlong', vise: 0.47, bande: [['kuroobi'], detenu], texte: 'Son parc a brûlé, son rire est resté. Il t\'a reconnu avant même que tu poses le pied sur la dernière marche.' }] },
    { nom: 'L\'Enfer de la faim', sous: 'Un désert sous la mer. Rien à boire, rien à manger.', biome: 'desert', ou: ['betes', 23, 12], teintes: 'faim', plan: ['..^..n..', '....#..^', '^..#....', '..n..^..'], cran: 3, ecart: -1, part: 2.2, offertes: 1, xp: 0.7, chefs: [
      { qui: 'mr1', vise: 0.53, bande: [detenu, tireur], texte: 'Le désert ne le dérange pas : il en vient. Il n\'a pas mangé depuis neuf jours, et il coupe toujours l\'acier.' },
      { qui: 'hannyabal', vise: 0.64, bande: [sabreur, geolier], texte: 'Le directeur par intérim descend vérifier lui-même. Il a apporté sa lance, sa plaque, et aucun sandwich.' },
      { qui: 'diamante', vise: 0.69, apres: 'marche', bande: [['machvise'], detenu], texte: 'L\'ancien héros de la corrida réclame un public. Ici, il n\'a que du sable et des gens qui ont faim.' }] },
    { nom: 'L\'Enfer brûlant', sous: 'Un lac qui bout, et le bureau du directeur.', biome: 'volcan', ou: ['brasier', 23, 13], plan: ['..x..n..', '.n.x..x.', '..x..#..', '...n.x..'], cran: 4, ecart: 0, part: 3.2, offertes: 0, xp: 0.85, chefs: [
      { qui: 'magellan', vise: 0.59, bande: [sabreur, geolier, blugori], texte: 'Il s\'est réveillé. Il a compté les cellules vides. Une goutte violette tombe de son menton et fait un trou dans le pont.' },
      { qui: 'pica', vise: 0.51, apres: 'marche', bande: [detenu, tireur, brute], texte: 'Il est entré dans la pierre du mur, et le mur s\'est levé. Personne ne se moque de sa voix. Personne n\'a le temps.' }] },
    { nom: 'L\'Enfer glacé', sous: 'Même les escargophones y gèlent.', biome: 'neige', ou: ['glace', 31, 13], plan: ['..*..#..', '.n.**.n.', '..**.*..', '..#..n..'], cran: 4, ecart: 1, part: 4.5, offertes: 1, xp: 1, chefs: [
      { qui: 'hina', vise: 0.67, bande: [sabreur, sabreur, geolier], texte: 'La Marine a envoyé du renfort après les évasions. Elle n\'a pas besoin de barreaux : elle les fabrique.' },
      { qui: 'smoker', vise: 0.79, bande: [['tashigi'], sabreur, geolier], texte: 'Il a demandé l\'étage le plus froid. Ses cigares y durent plus longtemps. Il t\'attendait, et il ne s\'en cache pas.' },
      { qui: 'whos_who', vise: 1.2, apres: 'forge', bande: [brute, detenu, tireur], texte: 'Il s\'était déjà évadé d\'ici une fois. On l\'a remis dans la même cellule. Il a gardé les mêmes griffes.' }] },
    { nom: 'L\'Enfer éternel', sous: 'Ceux dont on a effacé les noms.', biome: 'ruines', ou: ['niveau6', 8, 5], plan: ['...n.#..', '..#...n.', '.n...#..', '..#.n...'], cran: 5, ecart: 3, part: 25, offertes: 5, xp: 2, chefs: [
      { qui: 'bullet', vise: 0.84, bande: [brute, brute, tireur], texte: 'On avait ouvert toutes les cellules, sauf la sienne. Il n\'a jamais eu besoin de clef. Il attendait seulement quelqu\'un d\'assez fort pour descendre.' },
      { qui: 'shiki', vise: 1.03, bande: [brute, brute, tireur], texte: 'Le seul homme sorti d\'ici. Il est revenu, vingt ans plus tard, chercher ce qu\'il avait laissé dans les fers. Il flotte à un mètre du sol, et il rit.' },
      { qui: 'doflamingo', vise: 0.77, apres: 'marche', bande: [brute, brute, tireur], texte: 'Enchaîné de la tête aux pieds, allongé sur le dos, et il sourit au plafond. Un fil brille déjà entre deux de ses doigts.' }] },
  ];
  const DERNIER = ETAGES.length;
  /** Le troisieme etage n'a pas de lieu dans l'histoire : celui des betes, sous le sable et une lumiere de four. */
  const TEINTES = { faim: { soleil: ['#ffe09a', 3.1, [-3, 8, 3]], ciel: ['#f0c478', '#6c4420', 1.9], voute: ['#4c2c18', '#7c4c24', '#b07c3c', '#d8ac60'], brume: ['#c08c4c', 20, 52], air: ['#ffe4a0', 'poussiere', 90], sols: { nu: ['sable', ['#b48448', '#d0a460', '#e8c480', '#fce4b0']], herbe: ['sable', ['#a87840', '#c49858', '#deb878', '#f4d8a4']], terre: ['sable', ['#a07038', '#bc9050', '#d8b070', '#f0d098']], dalle: ['sable', ['#ac7c40', '#c89858', '#e0b876', '#f8dca8']], crete: ['roche', ['#6c4424', '#8c6034', '#b08450', '#d0ac78']] } } };

  // --- l'etat -------------------------------------------------------------------------------
  const NEUF = Object.freeze({ faites: 0, derniere: 0, record: 0, reussies: 0, cours: null }), entier = (n, max = Infinity) => Number.isInteger(n) && n >= 0 && n <= max;
  const chefDe = (k, qui) => ETAGES[k].chefs.find((c) => c.qui === qui) || null;
  const etageValide = (x, k) => Boolean(x && chefDe(k, x.qui) && entier(x.niveau, PLAFOND) && x.niveau > 0 && x.trempe >= TREMPE[0] && x.trempe <= TREMPE[1]);
  const coursValide = (p, c) => Boolean(c && Array.isArray(c.equipe) && c.equipe.length && c.equipe.length <= P.TAILLE_EQUIPE && c.equipe.every((id) => P.possede(p, id)) && entier(c.fait, DERNIER - 1) && Array.isArray(c.etages) && c.etages.length === DERNIER && c.etages.every(etageValide) && c.sac && Object.keys(VIDE).every((k) => entier(c.sac[k])));
  /** Ce qu'en dit la partie, remis d'aplomb : une descente abimee est oubliee, le reste est garde. */
  function lire(p) {
    const d = p.donjon || NEUF, bon = (k, max) => (entier(d[k], max) ? d[k] : 0); return { faites: bon('faites', DESCENTES), derniere: Number.isFinite(d.derniere) ? d.derniere : 0, record: bon('record', DERNIER), reussies: bon('reussies'), cours: coursValide(p, d.cours) ? d.cours : null };
  }
  const garder = (p, plus) => ({ ...p, donjon: { ...lire(p), ...plus } });
  /** Il s'ouvre quand l'histoire de l'ile est finie. */
  const ouvert = (p) => E.contee(p, ILE);
  /** Combien de descentes il reste, et combien de ms avant d'en retrouver trois : { restantes, attente }. Une horloge reculee n'enferme personne. */
  function passages(p, maintenant = Date.now()) {
    const { faites, derniere } = lire(p), reste = derniere + PAUSE - maintenant, dure = faites > 0 && reste > 0 && reste <= PAUSE; return { restantes: DESCENTES - (dure ? faites : 0), attente: dure ? reste : 0 };
  }

  // --- ceux qui attendent en bas ---------------------------------------------------------------
  /** Un des leurs, ou l'un des notres a sa place : personne ne se bat contre soi-meme. */
  const habiller = (p, [id, surnom, forme]) => { const [qui, nom, tenue] = p.equipe.includes(id) ? brute : [id, surnom, forme]; return { id: qui, ...(nom ? { surnom: nom } : {}), ...(tenue ? { forme: tenue } : {}) }; };
  function troupe(p, k, { qui, niveau, trempe }) {
    return [[qui], ...chefDe(k, qui).bande].map((x, n) => { const m = n ? habiller(p, x) : { id: qui }, le = Math.max(1, niveau - (n ? 1 : 0)); return { ...P.marquer({ ...m, niveau: le }, n || k + 1 < DERNIER ? null : 'c_grand', n), grade: P.gradeAttendu(m.id, le), coriace: trempe, hargne: trempe }; });
  }
  const mesurer = (p, k, t) => DANGER.mesurer(p, troupe(p, k, t)).mesure;
  /** Son niveau suit celui de l'equipe, un peu plus haut a chaque etage. Sa trempe lui donne le danger voulu, pour cette equipe-la. */
  function doser(p, k, qui) {
    const moyen = P.niveauMoyen(p), niveau = Math.min(PLAFOND, Math.max(1, moyen + ETAGES[k].ecart)), vise = chefDe(k, qui).vise * CHASSE.viser(moyen), brut = mesurer(p, k, { qui, niveau, trempe: 1 }); // le danger suit la trempe, trait pour trait
    return { qui, niveau, trempe: Math.min(TREMPE[1], Math.max(TREMPE[0], Math.round(vise / brut / PAS) * PAS)) };
  }
  /** Les six etages de cette descente. Ils changent de l'une a l'autre, et le chef n'est jamais quelqu'un de l'equipe s'il y a le choix. */
  function preparer(p) {
    const { reussies, faites, derniere } = lire(p);
    return ETAGES.map((et, k) => {
      const la = et.chefs.filter((c) => !c.apres || p.gagnees.includes(c.apres)), libres = la.filter((c) => !p.equipe.includes(c.qui)), l = libres.length ? libres : la, sel = FRUITIER.melanger(`${p.graine}|${derniere}|${faites}|${reussies}|${k}`), x = doser(p, k, l[sel % l.length].qui); return x;
    });
  }

  // --- la descente ---------------------------------------------------------------------------
  /** Ce que rapporte cet etage a ce niveau. Le navire y ajoute son bonus de berrys. */
  function gain(p, k, niveau) {
    const { part, offertes } = ETAGES[k]; return { ecus: Math.round(NAVIRE.ecus(niveau) * part * N.partEcus(p) / 10) * 10, planches: Math.round(NAVIRE.planches * part), pieces: Math.round(NAVIRE.pieces * part), offertes };
  }
  const ajouter = (a, b) => Object.fromEntries(Object.keys(VIDE).map((k) => [k, a[k] + b[k]]));
  const avec = (p, cours) => ({ ...p, equipe: cours.equipe });
  /** On entre : l'equipe est choisie jusqu'a la remontee, et la descente est comptee. La meme partie si la grille est fermee. */
  function entrer(p, maintenant = Date.now()) {
    const { restantes } = passages(p, maintenant); if (!ouvert(p) || !restantes || lire(p).cours) return p;
    return garder(p, { faites: DESCENTES - restantes + 1, derniere: maintenant, cours: { equipe: [...p.equipe], fait: 0, etages: preparer(p), sac: { ...VIDE }, engage: false, coupee: false } });
  }
  /** L'etage qui attend : tout ce qu'il faut pour le montrer et pour s'y battre. null si personne n'est descendu. */
  function etage(p, k = (lire(p).cours || {}).fait) {
    const { cours } = lire(p); if (!cours || !ETAGES[k]) return null; const et = ETAGES[k], t = cours.etages[k], q = avec(p, cours), ennemis = troupe(q, k, t);
    return { rang: k + 1, dernier: k + 1 === DERNIER, nom: et.nom, sous: et.sous, biome: et.biome, qui: t.qui, niveau: t.niveau, texte: chefDe(k, t.qui).texte, ennemis, danger: { cran: et.cran, nom: DANGER.NOMS[et.cran - 1] }, gain: gain(q, k, t.niveau) };
  }
  /** Le vrai lieu de l'etage, pour l'arene et le fond de l'ecran. */
  function lieu(k) { const { nom, ou: [zone, x, y], teintes } = ETAGES[k], t = LIEUX.meubler(ILE, zone, x, y); return teintes ? { ...t, ile: { ...t.ile, nom, teintes: { ...t.ile.teintes, ...TEINTES[teintes] } } } : t; }
  function combat(p) {
    const { cours } = lire(p), k = cours.fait, q = avec(p, cours), { ennemis, biome } = etage(p); return { joueurs: q.equipe.map((id) => P.combattant(q, id)), ennemis, boss: true, vagues: [], but: 'chef', barils: 0, maree: INONDE, faveurs: N.faveurs(p), ordre: p.ordre || null, biome, terrain: ARENES.lire(ETAGES[k].plan) };
  }
  /** Le combat commence : si le jeu se ferme maintenant, on le saura. */
  const engager = (p) => { const { cours } = lire(p); return garder(p, { cours: { ...cours, engage: true } }); };
  const finir = (p, plus, maintenant) => garder(p, { ...plus, cours: null, derniere: maintenant });
  /** Le jeu s'etait ferme en plein combat. La premiere fois, on le reprend du debut ; la seconde, c'est une defaite. Renvoie { p, issue } : issue vaut null, « reprise » ou « perdue ». */
  function reprendre(p, maintenant = Date.now()) {
    const { cours } = lire(p); if (!cours || !cours.engage) return { p, issue: null }; return cours.coupee ? { p: perdre(p, maintenant), issue: 'perdue' } : { p: garder(p, { cours: { ...cours, engage: false, coupee: true } }), issue: 'reprise' };
  }
  /** Le fruit du grand coffre, tout en bas. */
  function fruitDuFond(p, reussies) {
    const n = FRUITIER.melanger(`${p.graine}|fond|${reussies}`), l = FRUITIER.CLES.filter((c) => !FRUITIER.trouves(p).includes(c)); return l.length && (!reussies || n % UN_FRUIT_SUR === 0) ? l[Math.floor(n / UN_FRUIT_SUR) % l.length] : null;
  }
  /** Verse le sac. */
  const verser = (p, sac) => { const r = P.trouver(p, { ecus: sac.ecus, planches: sac.planches }); return { ...r, partie: P.gagnerPieces(P.offrir(r.partie, sac.offertes), sac.pieces) }; };
  /** L'etage est pris. L'experience reste acquise, le reste va dans le sac. Au dernier, tout est verse. Renvoie { p, gain, sac, fini, fruit, montees, maitrises, payes, xp }. */
  function gagner(p0, { etat }, maintenant = Date.now()) {
    const { cours, record, reussies } = lire(p0), k = cours.fait, x = etage(p0), sans = x.ennemis.map((m) => ({ ...m, dons: (m.dons || []).filter((d) => d !== 'c_grand') })), { partie, bilan } = P.escarmouche(avec(p0, cours), sans, { etat, ecus: 0, part: ETAGES[k].xp }); // sans la marque du chef : ses planches iraient droit dans la cale
    const sac = ajouter(cours.sac, x.gain), p = { ...partie, equipe: p0.equipe }, commun = { gain: x.gain, sac, montees: bilan.montees, maitrises: bilan.maitrises, payes: bilan.payes, xp: bilan.xp }; if (!x.dernier) return { ...commun, fini: false, fruit: null, p: garder(p, { record: Math.max(record, k + 1), cours: { ...cours, fait: k + 1, sac, engage: false } }) };
    const fruit = fruitDuFond(p, reussies), paye = verser(finir(p, { record: DERNIER, reussies: reussies + 1 }, maintenant), sac); return { ...commun, fini: true, fruit, payes: [...bilan.payes, ...paye.payes], p: fruit ? FRUITIER.trouver(paye.partie, fruit) : paye.partie };
  }
  /** On remonte avec le sac. Renvoie { p, sac, payes }. La meme partie si le combat est engage ou si personne n'est descendu. */
  function remonter(p, maintenant = Date.now()) { const { cours } = lire(p); if (!cours || cours.engage) return { p, sac: VIDE, payes: [] }; const r = verser(finir(p, {}, maintenant), cours.sac); return { p: r.partie, sac: cours.sac, payes: r.payes }; }
  /** Battus : le sac reste en bas. */
  const perdre = (p, maintenant = Date.now()) => finir(p, {}, maintenant);

  return { ILE, DESCENTES, PAUSE, ETAGES, DERNIER, VIDE, lire, ouvert, passages, preparer, gain, entrer, etage, lieu, combat, engager, reprendre, gagner, remonter, perdre };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof CHASSE !== 'undefined' ? CHASSE : require('./chasse.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'));
if (typeof module !== 'undefined') module.exports = DONJON;
