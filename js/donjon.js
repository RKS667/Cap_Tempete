// Le donjon d'Impel Down : huit etages, un combat par etage, et un sac qui se remplit. Apres chaque victoire on remonte avec, ou l'on descend encore. Une defaite, et tout le sac est perdu.
// p.donjon : { faites, derniere, record, reussies, garde, etages, cours }. faites et derniere : les descentes depuis la derniere recharge, et quand finit la derniere. cours : la descente en train, { equipe, fait, etages, sac, engage, coupee }. Fonctions pures ; l'ecran est dans descente.js.
var DONJON = (function (D, R, P, N, E, ARENES, DANGER, CHASSE, FRUITIER, LIEUX, SOIGNEURS, DIVINS) {
  'use strict';

  const ILE = 'gueule', DESCENTES = 3, PAUSE = 60 * 60 * 1000; // trois descentes, puis une heure, comme les coffres
  const PLAFOND = 80, TREMPE = [0.3, 6], PAS = 0.02, SOINS = 1.15, DIVIN = 1.12, PLATEAU = 30, SOMMET = { des: 40, pente: 0.01 }, INONDE = 14, UN_FRUIT_SUR = 12; // SOINS, DIVIN : ce qu'un soigneur ou un Divin dans l'equipe ajoutent au danger, qui ne compte que les PV et les coups ; PLATEAU : au-dela de ce niveau, le danger voulu ne monte plus, sinon les meilleures equipes seraient punies ; SOMMET : passe le niveau `des`, il baisse un peu a chaque niveau, car les talents de maitre des gardiens ne se lisent ni dans leurs PV ni dans leurs coups ; TREMPE : ce qui peut multiplier les PV et l'attaque de tout l'etage, pour lui donner son danger ; INONDE : la manche ou la mer s'infiltre, rien ne traine. Plus tot tout en bas, voir eau ; UN_FRUIT_SUR : la premiere descente complete en donne un a coup sur, les autres une fois sur tant
  const GARDE = { bornes: [0.45, 1.5], baisses: [0.4, 0.2, 0.1, 0.05, 0.03, 0.025, 0.02, 0.015], pas: 0.01, fond: 1.1, fin: 1000 }; // la garde suit le joueur, a tous les etages a la fois. baisses : ce qu'elle perd a chaque defaite, selon l'etage ou l'on tombe, a peu pres moitie moins a chaque marche ; les defaites s'ajoutent. Remonter avec le sac la renforce de `pas` par etage pris : qui va jusqu'au cinquieme et s'en tient la a reussi cinq etages. fond : une fois le grand coffre vide : c'est ce qui l'arrete la ou le joueur gagne de temps en temps, sans jamais le renvoyer d'un coup aux premiers etages. Elle multiplie le danger, et le sac avec. fin : son pas, au millieme, sinon les petites baisses se perdraient dans l'arrondi
  const NAVIRE = { ecus: (n) => 40 + 13 * n, planches: 4 }, VIDE = Object.freeze({ ecus: 0, planches: 0, pieces: 0, offertes: 0 }); // NAVIRE : ce que laisse un navire ordinaire de ce niveau. Les gains se comptent en navires. Aucun donjon ne donne de pieces d'evolution : `pieces` reste dans le sac pour les descentes commencees avant

  const geolier = ['marine_recrue', 'Geôlier', 'geolier'], sabreur = ['marine_sabreur', 'Gardien-chef', 'geolier'], blugori = ['hache', 'Blugori', 'blugori'], detenu = ['pirate_recrue', 'Détenu'], tireur = ['pirate_tireur', 'Détenu'], brute = ['hache', 'Détenu enragé'], danseur = ['pirate_recrue', 'Newkama', 'newkama'], danseuse = ['pirate_tireur', 'Newkama', 'newkama'], oublie = ['hache', 'Sans nom', 'cauchemar'], perdue = ['pirate_tireur', 'Sans nom', 'cauchemar'];
  /**
   * num : son numero a la prison, qui n'est pas son rang : le 5,5 est entre le 5 et le 6, et le dernier n'en a pas. cran : le danger montre, de 1 a 5. ecart : son niveau, compare a celui de l'equipe. part : ses gains, en navires. offertes : les tournees. eau : la manche ou la mer s'infiltre, INONDE sinon. ou : [zone, x, y], sur l'ile de la prison, sauf si ile en dit une autre. xp : sa part d'experience, gardee meme si l'on perd.
   * chefs : ceux qu'on peut y trouver. vise : son danger, en part de celui du boss des quinze navires ; regle chef par chef pour qu'une equipe bien menee gagne 96, 91, 84, 74, 62 puis 40 fois sur cent en descendant, voir recherche/36-donjon.md. apres : seulement une fois cette ile gagnee.
   */
  const ETAGES = [
    { num: '1', nom: 'L\'Enfer cramoisi', sous: 'Les feuilles coupent. L\'herbe pique.', biome: 'volcan', ou: ['cramoisi', 24, 16], plan: ['....n...', '..x..#..', '..#..x..', '...n....'], cran: 1, ecart: -3, part: 1, offertes: 0, xp: 0.5, chefs: [
      { qui: 'mr5', vise: 0.6, bande: [['miss_valentine'], detenu], texte: 'Deux anciens de Baroque Works tiennent le premier palier. Il n\'a pas le droit de fumer. Il explose quand même.' },
      { qui: 'morgan', vise: 0.56, bande: [detenu, detenu], texte: 'L\'homme à la hache de Shells Town. Il dirige sa cellule comme il dirigeait sa base : personne n\'ose lui rendre son oreiller.' },
      { qui: 'caribou', vise: 0.6, apres: 'miroirs', bande: [detenu, detenu], texte: 'Repêché au fond de la mer, il a déjà volé toutes les cuillères de l\'étage. Elles sont dans son ventre.' }] },
    { num: '2', nom: 'L\'Enfer des bêtes', sous: 'Les cellules sont ouvertes. Personne ne sort.', biome: 'ruines', ou: ['betes', 23, 12], plan: ['..n..#..', '...#..n.', '.n..#...', '..#..n..'], cran: 2, ecart: -2, part: 1.5, offertes: 0, xp: 0.6, chefs: [
      { qui: 'sadie', vise: 0.86, bande: [blugori, blugori], texte: 'La geôlière en chef a sorti son fouet. Ses gorilles bleus ont l\'air plus inquiets que toi.' },
      { qui: 'arlong', vise: 0.52, bande: [['kuroobi'], detenu], texte: 'Son parc a brûlé, son rire est resté. Il t\'a reconnu avant même que tu poses le pied sur la dernière marche.' }] },
    { num: '3', nom: 'L\'Enfer de la faim', sous: 'Un désert sous la mer. Rien à boire, rien à manger.', biome: 'desert', ou: ['betes', 23, 12], teintes: 'faim', plan: ['..^..n..', '....#..^', '^..#....', '..n..^..'], cran: 3, ecart: -1, part: 2.2, offertes: 1, xp: 0.7, chefs: [
      { qui: 'mr1', vise: 0.58, bande: [detenu, tireur], texte: 'Le désert ne le dérange pas : il en vient. Il n\'a pas mangé depuis neuf jours, et il coupe toujours l\'acier.' },
      { qui: 'hannyabal', vise: 0.72, bande: [sabreur, geolier], texte: 'Le directeur par intérim descend vérifier lui-même. Il a apporté sa lance, sa plaque, et aucun sandwich.' },
      { qui: 'diamante', vise: 0.84, apres: 'marche', bande: [['machvise'], detenu], texte: 'L\'ancien héros de la corrida réclame un public. Ici, il n\'a que du sable et des gens qui ont faim.' }] },
    { num: '4', nom: 'L\'Enfer brûlant', sous: 'Un lac qui bout, et le bureau du directeur.', biome: 'volcan', ou: ['brasier', 23, 13], plan: ['..x..n..', '.n.x..x.', '..x..#..', '...n.x..'], cran: 4, ecart: 0, part: 3.2, offertes: 0, xp: 0.85, chefs: [
      { qui: 'magellan', vise: 0.75, bande: [sabreur, geolier, blugori], texte: 'Il s\'est réveillé. Il a compté les cellules vides. Une goutte violette tombe de son menton et fait un trou dans le pont.' },
      { qui: 'pica', vise: 0.79, apres: 'marche', bande: [detenu, tireur, brute], texte: 'Il est entré dans la pierre du mur, et le mur s\'est levé. Personne ne se moque de sa voix. Personne n\'a le temps.' }] },
    { num: '5', nom: 'L\'Enfer glacé', sous: 'Même les escargophones y gèlent.', biome: 'neige', ou: ['glace', 31, 13], plan: ['..*..#..', '.n.**.n.', '..**.*..', '..#..n..'], cran: 4, ecart: 1, part: 4.5, offertes: 1, xp: 1, chefs: [
      { qui: 'hina', vise: 0.84, bande: [sabreur, sabreur, geolier], texte: 'La Marine a envoyé du renfort après les évasions. Elle n\'a pas besoin de barreaux : elle les fabrique.' },
      { qui: 'smoker', vise: 0.86, bande: [['tashigi'], sabreur, geolier], texte: 'Il a demandé l\'étage le plus froid. Ses cigares y durent plus longtemps. Il t\'attendait, et il ne s\'en cache pas.' },
      { qui: 'whos_who', vise: 0.91, apres: 'forge', bande: [brute, detenu, tireur], texte: 'Il s\'était déjà évadé d\'ici une fois. On l\'a remis dans la même cellule. Il a gardé les mêmes griffes.' }] },
    { num: '5,5', nom: 'Le Paradis des Newkamas', sous: 'Un étage qui n\'est sur aucun plan. On y danse.', biome: 'ruines', ou: ['newkama', 10, 6], plan: ['...n....', '..#..n..', '..n..#..', '....n...'], cran: 5, ecart: 2, part: 6.5, offertes: 1, eau: 12, xp: 1.2, chefs: [
      { qui: 'mr2', vise: 0.94, bande: [danseur, danseuse, danseur], texte: 'La nouvelle reine des Newkamas. Il est resté en bas pour que les autres remontent. Personne ne passe sans avoir dansé, et ici, on danse avec les pieds dans la figure.' },
      { qui: 'ivankov', vise: 0.74, apres: 'bastion', bande: [['inazuma'], danseuse, danseur], texte: 'De passage, pour une seule nuit de gala. Un clin d\'œil, et trois rangées de spectateurs tombent à la renverse. Tu es au quatrième rang.' },
      { qui: 'queen', vise: 0.95, apres: 'forge', bande: [danseur, danseuse, brute], texte: 'On l\'avait mis à l\'étage du dessous. Il a entendu la musique à travers le plafond. Il a pris le micro, et il ne le rend pas.' }] },
    { num: '6', nom: 'L\'Enfer éternel', sous: 'Ceux dont on a effacé les noms.', biome: 'ruines', ou: ['niveau6', 8, 5], plan: ['...n.#..', '..#...n.', '.n...#..', '..#.n...'], cran: 5, ecart: 3, part: 12, offertes: 2, eau: 10, xp: 1.5, chefs: [
      { qui: 'bullet', vise: 1.05, bande: [brute, brute, tireur], texte: 'On avait ouvert toutes les cellules, sauf la sienne. Il n\'a jamais eu besoin de clef. Il attendait seulement quelqu\'un d\'assez fort pour descendre.' },
      { qui: 'shiki', vise: 1.25, bande: [brute, brute, tireur], texte: 'Le seul homme sorti d\'ici. Il est revenu, vingt ans plus tard, chercher ce qu\'il avait laissé dans les fers. Il flotte à un mètre du sol, et il rit.' },
      { qui: 'doflamingo', vise: 1.07, apres: 'marche', bande: [brute, brute, tireur], texte: 'Enchaîné de la tête aux pieds, allongé sur le dos, et il sourit au plafond. Un fil brille déjà entre deux de ses doigts.' }] },
    { num: null, nom: 'Le fond sans nom', sous: 'Sous la prison, il n\'y a plus que la mer.', biome: 'tempete', ile: 'miroirs', ou: ['foret', 28, 9], teintes: 'abysse', garde: ['epave'], plan: ['..n..^..', '...#...n', '.^...#..', '...n....'], cran: 5, ecart: 4, part: 40, offertes: 6, eau: 9, xp: 2.5, chefs: [
      { qui: 'teach', vise: 1.12, bande: [oublie, oublie, perdue], texte: 'Il a vidé l\'étage du dessus en une heure. Puis il a trouvé la trappe. Zehahaha ! Deux équipages, un seul coffre : il compte sur ses doigts, et il trouve que c\'est un équipage de trop.' },
      { qui: 'kaido', vise: 1.3, apres: 'forge', bande: [oublie, oublie, perdue], texte: 'Dix-huit fois capturé, dix-huit fois ressorti. Cette fois, il est descendu tout seul, avec un tonneau. Ici, au moins, personne ne lui demande de mourir. Tu viens de faire du bruit.' },
      { qui: 'xebec', vise: 1.42, apres: 'col', bande: [oublie, oublie, perdue], texte: 'Le monde entier jure qu\'il est mort à God Valley. Le monde entier n\'est jamais descendu jusqu\'ici. Il demande quelle année on est. Il n\'aime pas la réponse.' }] },
  ];
  const DERNIER = ETAGES.length, ANCIENS = 6;
  /** Deux etages n'ont pas de lieu dans l'histoire. Le troisieme : celui des betes, sous le sable et une lumiere de four. Le dernier : la foret du fond de la mer, sans soleil, avec les epaves des navires de la prison. */
  const TEINTES = { faim: { soleil: ['#ffe09a', 3.1, [-3, 8, 3]], ciel: ['#f0c478', '#6c4420', 1.9], voute: ['#4c2c18', '#7c4c24', '#b07c3c', '#d8ac60'], brume: ['#c08c4c', 20, 52], air: ['#ffe4a0', 'poussiere', 90], sols: { nu: ['sable', ['#b48448', '#d0a460', '#e8c480', '#fce4b0']], herbe: ['sable', ['#a87840', '#c49858', '#deb878', '#f4d8a4']], terre: ['sable', ['#a07038', '#bc9050', '#d8b070', '#f0d098']], dalle: ['sable', ['#ac7c40', '#c89858', '#e0b876', '#f8dca8']], crete: ['roche', ['#6c4424', '#8c6034', '#b08450', '#d0ac78']] } },
    abysse: { eau: ['#01040c', '#030c1a', '#06182a', '#0e3444'], bord: '#0e3444', loin: '#02060e', soleil: ['#8cdce0', 1.9, [-2, 8, 4]], ciel: ['#2c6474', '#0a1420', 1.2], voute: ['#010208', '#02060e', '#030c18', '#061824'], brume: ['#020a14', 13, 34], air: ['#9ce4e4', 'bulles', 120], sols: { nu: ['sable', ['#33424a', '#404f56', '#506068', '#66787e']], herbe: ['herbe', ['#0c3430', '#14463e', '#205c50', '#348070', '#58a890']], terre: ['sable', ['#38464c', '#46565c', '#56686e', '#6c8086']], dalle: ['dalle', ['#2c363e', '#38444e', '#485660', '#5c6c76']], crete: ['roche', ['#1a2026', '#262e36', '#363f48', '#4c5862']] } } };

  // --- l'etat -------------------------------------------------------------------------------
  const NEUF = Object.freeze({ faites: 0, derniere: 0, record: 0, reussies: 0, garde: 1, cours: null, etages: ETAGES.length }), entier = (n, max = Infinity) => Number.isInteger(n) && n >= 0 && n <= max;
  const chefDe = (k, qui) => ETAGES[k].chefs.find((c) => c.qui === qui) || null;
  const etageValide = (x, k) => Boolean(x && chefDe(k, x.qui) && entier(x.niveau, PLAFOND) && x.niveau > 0 && x.trempe >= TREMPE[0] && x.trempe <= TREMPE[1]);
  const coursValide = (p, c) => Boolean(c && Array.isArray(c.equipe) && c.equipe.length && c.equipe.length <= P.TAILLE_EQUIPE && c.equipe.every((id) => P.possede(p, id)) && entier(c.fait, DERNIER - 1) && Array.isArray(c.etages) && c.etages.length === DERNIER && c.etages.every(etageValide) && c.sac && Object.keys(VIDE).every((k) => entier(c.sac[k])));
  /** Une partie d'avant le 27/12/2026, quand la prison n'avait que six etages, ramenee a huit : son record montre le meme lieu, le fond reste a atteindre, et la descente en cours trouve les deux etages neufs sur son chemin. */
  function agrandir(p, d) {
    if (d.etages === DERNIER) return d; const c = d.cours, vieille = c && Array.isArray(c.etages) && c.etages.length === ANCIENS && Array.isArray(c.equipe) && c.equipe.length && c.equipe.every((id) => P.possede(p, id)), neuf = (k) => doser({ ...p, equipe: c.equipe }, k, ETAGES[k].chefs[0].qui);
    return { ...d, record: d.record === ANCIENS ? DERNIER - 1 : d.record, reussies: 0, cours: vieille ? { ...c, etages: [...c.etages.slice(0, ANCIENS - 1), neuf(ANCIENS - 1), c.etages[ANCIENS - 1], neuf(DERNIER - 1)] } : c };
  }
  /** Ce qu'en dit la partie, remis d'aplomb : une descente abimee est oubliee, le reste est garde. */
  function lire(p) {
    const d = agrandir(p, p.donjon || NEUF), bon = (k, max) => (entier(d[k], max) ? d[k] : 0); return { faites: bon('faites', DESCENTES), derniere: Number.isFinite(d.derniere) ? d.derniere : 0, record: bon('record', DERNIER), reussies: bon('reussies'), garde: gardeDe(p), cours: coursValide(p, d.cours) ? d.cours : null, etages: DERNIER };
  }
  /** Combien la garde pese aujourd'hui : 1 au depart. */
  const gardeDe = (p) => { const { garde } = p.donjon || NEUF, [bas, haut] = GARDE.bornes; return garde >= bas && garde <= haut ? garde : 1; };
  const peser = (g) => { const [bas, haut] = GARDE.bornes; return Math.round(Math.min(haut, Math.max(bas, g)) * GARDE.fin) / GARDE.fin; };
  /** La garde d'apres une remontee, quand on a pris n etages : chacun compte. Seul un combat perdu la fait baisser. */
  const resserrer = (p, n) => peser(gardeDe(p) * (n === DERNIER ? GARDE.fond : 1 + GARDE.pas * n));
  /** La garde d'apres une defaite, quand on avait pris n etages : on est tombe au suivant. */
  const relacher = (p, n) => peser(gardeDe(p) * (1 - GARDE.baisses[n]));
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
  /** Le niveau de cet etage pour cette equipe. */
  const niveauDe = (p, k) => Math.min(PLAFOND, Math.max(1, P.niveauMoyen(p) + ETAGES[k].ecart));
  /** Son niveau suit celui de l'equipe, un peu plus haut a chaque etage. Sa trempe lui donne le danger voulu, pour cette equipe-la. */
  function doser(p, k, qui) {
    const moyen = P.niveauMoyen(p), niveau = niveauDe(p, k), vise = chefDe(k, qui).vise * CHASSE.viser(Math.min(PLATEAU, moyen)) * (1 - Math.max(0, moyen - SOMMET.des) * SOMMET.pente) * (p.equipe.some((id) => SOIGNEURS.de(id)) ? SOINS : 1) * (p.equipe.some(DIVINS.est) ? DIVIN : 1) * gardeDe(p), brut = mesurer(p, k, { qui, niveau, trempe: 1 }); // le danger suit la trempe, trait pour trait
    return { qui, niveau, trempe: Math.min(TREMPE[1], Math.max(TREMPE[0], Math.round(vise / brut / PAS) * PAS)) };
  }
  /** Les etages de cette descente. Ils changent de l'une a l'autre, et le chef n'est jamais quelqu'un de l'equipe s'il y a le choix. */
  function preparer(p) {
    const { reussies, faites, derniere } = lire(p);
    return ETAGES.map((et, k) => {
      const la = et.chefs.filter((c) => !c.apres || p.gagnees.includes(c.apres)), libres = la.filter((c) => !p.equipe.includes(c.qui)), l = libres.length ? libres : la, sel = FRUITIER.melanger(`${p.graine}|${derniere}|${faites}|${reussies}|${k}`), x = doser(p, k, l[sel % l.length].qui); return x;
    });
  }

  // --- la descente ---------------------------------------------------------------------------
  /** Ce que rapporte cet etage a ce niveau. Le navire y ajoute son bonus de berrys. */
  function gain(p, k, niveau) {
    const { offertes } = ETAGES[k], part = ETAGES[k].part * gardeDe(p); return { ecus: Math.round(NAVIRE.ecus(niveau) * part * N.partEcus(p) / 10) * 10, planches: Math.round(NAVIRE.planches * part), pieces: 0, offertes };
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
    return { rang: k + 1, num: et.num, dernier: k + 1 === DERNIER, eau: et.eau || INONDE, nom: et.nom, sous: et.sous, biome: et.biome, qui: t.qui, niveau: t.niveau, texte: chefDe(k, t.qui).texte, ennemis, danger: { cran: et.cran, nom: DANGER.NOMS[et.cran - 1] }, gain: gain(q, k, t.niveau) };
  }
  const sansSols = ({ sols, ...reste }) => reste;
  /** Le vrai lieu de l'etage, pour l'arene et le fond de l'ecran. */
  function lieu(k) { const { nom, ile = ILE, ou: [zone, x, y], teintes, garde } = ETAGES[k], tout = LIEUX.meubler(ile, zone, x, y), t = garde ? { ...tout, objets: tout.objets.filter((o) => garde.includes(o.cle)) } : tout; return teintes ? { ...t, ile: { ...t.ile, nom, teintes: { ...t.ile.teintes, ...TEINTES[teintes] }, ...(ile !== ILE ? { heure: { ...t.ile.heure, ...sansSols(TEINTES[teintes]) } } : {}) } } : t; } // hors de la prison, l'heure du lieu ferait passer le jour par-dessus
  function combat(p) {
    const { cours } = lire(p), k = cours.fait, q = avec(p, cours), { ennemis, biome, eau } = etage(p); return { joueurs: q.equipe.map((id) => P.combattant(q, id)), ennemis, boss: true, vagues: [], but: 'chef', barils: 0, maree: eau, faveurs: N.faveurs(p), ordre: p.ordre || null, biome, terrain: ARENES.lire(ETAGES[k].plan) };
  }
  /** Le combat commence : si le jeu se ferme maintenant, on le saura. */
  const engager = (p) => { const { cours } = lire(p); return garder(p, { cours: { ...cours, engage: true } }); };
  const finir = (p, plus, maintenant) => garder(p, { ...plus, cours: null, derniere: maintenant });
  /** Le jeu s'etait ferme en plein combat. La premiere fois, on le reprend du debut ; la seconde, c'est une defaite. Renvoie { p, issue } : issue vaut null, « reprise » ou « perdue ». */
  function reprendre(p, maintenant = Date.now()) {
    const { cours } = lire(p); if (!cours || !cours.engage) return { p, issue: null }; return cours.coupee ? { p: perdre(p, maintenant, false), issue: 'perdue' } : { p: garder(p, { cours: { ...cours, engage: false, coupee: true } }), issue: 'reprise' };
  }
  /** Le fruit du grand coffre, tout en bas. */
  function fruitDuFond(p, reussies) {
    const n = FRUITIER.melanger(`${p.graine}|fond|${reussies}`), l = FRUITIER.CLES.filter((c) => !FRUITIER.trouves(p).includes(c)); return l.length && (!reussies || n % UN_FRUIT_SUR === 0) ? l[Math.floor(n / UN_FRUIT_SUR) % l.length] : null;
  }
  /** Ce qu'on vient chercher, a montrer avant de descendre : { coffre, tout, fruit }. coffre : le grand coffre du dernier etage ; tout : le sac entier, des huit etages ; fruit : « sur » la premiere fois, « rare » ensuite, null quand il n'en reste aucun a trouver. */
  function tresor(p) {
    const etages = ETAGES.map((_, k) => gain(p, k, niveauDe(p, k))), reste = FRUITIER.CLES.some((c) => !FRUITIER.trouves(p).includes(c));
    return { coffre: etages[DERNIER - 1], tout: etages.reduce(ajouter, VIDE), fruit: !reste ? null : lire(p).reussies ? 'rare' : 'sur' };
  }
  /** Verse le sac. */
  const verser = (p, sac) => { const r = P.trouver(p, { ecus: sac.ecus, planches: sac.planches }); return { ...r, partie: P.gagnerPieces(P.offrir(r.partie, sac.offertes), sac.pieces) }; };
  /** L'etage est pris. L'experience reste acquise, le reste va dans le sac. Au dernier, tout est verse. Renvoie { p, gain, sac, fini, fruit, montees, maitrises, payes, xp }. */
  function gagner(p0, { etat }, maintenant = Date.now()) {
    const { cours, record, reussies } = lire(p0), k = cours.fait, x = etage(p0), sans = x.ennemis.map((m) => ({ ...m, dons: (m.dons || []).filter((d) => d !== 'c_grand') })), { partie, bilan } = P.escarmouche(avec(p0, cours), sans, { etat, ecus: 0, part: ETAGES[k].xp }); // sans la marque du chef : ses planches iraient droit dans la cale
    const sac = ajouter(cours.sac, x.gain), p = { ...partie, equipe: p0.equipe }, commun = { gain: x.gain, sac, montees: bilan.montees, maitrises: bilan.maitrises, payes: bilan.payes, xp: bilan.xp }; if (!x.dernier) return { ...commun, fini: false, fruit: null, p: garder(p, { record: Math.max(record, k + 1), cours: { ...cours, fait: k + 1, sac, engage: false } }) };
    const fruit = fruitDuFond(p, reussies), paye = verser(finir(p, { record: DERNIER, reussies: reussies + 1, garde: resserrer(p, DERNIER) }, maintenant), sac); return { ...commun, fini: true, fruit, payes: [...bilan.payes, ...paye.payes], p: fruit ? FRUITIER.trouver(paye.partie, fruit) : paye.partie };
  }
  /** On remonte avec le sac. Renvoie { p, sac, payes }. La meme partie si le combat est engage ou si personne n'est descendu. */
  function remonter(p, maintenant = Date.now()) { const { cours } = lire(p); if (!cours || cours.engage) return { p, sac: VIDE, payes: [] }; const r = verser(finir(p, { garde: resserrer(p, cours.fait) }, maintenant), cours.sac); return { p: r.partie, sac: cours.sac, payes: r.payes }; }
  /** Le sac reste en bas. battu : au combat, et la garde se relache. Un abandon ou un jeu ferme deux fois ne la change pas, sinon il suffirait d'entrer et de sortir pour la faire tomber. */
  const perdre = (p, maintenant = Date.now(), battu = true) => { const { cours } = lire(p); return finir(p, cours && battu ? { garde: relacher(p, cours.fait) } : {}, maintenant); };

  return { ILE, DESCENTES, PAUSE, INONDE, BAISSES: GARDE.baisses, UN_FRUIT_SUR, ETAGES, DERNIER, VIDE, lire, ouvert, passages, preparer, gain, tresor, entrer, etage, lieu, combat, engager, reprendre, gagner, remonter, perdre };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof CHASSE !== 'undefined' ? CHASSE : require('./chasse.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'));
if (typeof module !== 'undefined') module.exports = DONJON;
