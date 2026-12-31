// Renom de l'equipage et navire : la progression longue de la campagne. Fonctions pures.
var NAVIRE = (function (D, R, BORD, SAGA, FLOTTE, DRAPEAUX, EMPLETTES) {
  'use strict';

  // Chaque rang ouvre quelque chose de concret.
  const RANGS = [
    { seuil: 0, nom: 'Coquille sans nom', gain: 'Une barque, trois bras et des dettes.' },
    { seuil: 150, nom: 'Équipage remarqué', gain: 'Chantier naval : premier niveau de chaque amélioration.' },
    { seuil: 450, nom: 'Nom qui circule', gain: 'Taverne : dix tournées d\'un coup pour le prix de neuf.' },
    { seuil: 1000, nom: 'Terreur des criques', gain: 'Chantier naval : deuxième niveau.' },
    { seuil: 1900, nom: 'Équipage redouté', gain: 'Taverne : un quart de moins sur chaque tournée.' },
    { seuil: 3200, nom: 'Fléau de Grand Line', gain: 'Chantier naval : troisième niveau.' },
    { seuil: 5200, nom: 'Maîtres de Grand Line', gain: 'Taverne : un tiers de moins sur chaque tournée.' },
    { seuil: 9000, nom: 'Voile du Nouveau Monde', gain: 'Chantier naval : quatrième niveau. Deux fois plus de planches dans les coffres.' },
    { seuil: 15000, nom: 'Légende du large', gain: 'Chantier naval : cinquième et dernier niveau. Entraînement moitié prix.' },
    { seuil: 24000, nom: 'Nom gravé dans la pierre', gain: 'Plus rien à prouver. Reste le plaisir.' },
  ];
  const RANG_REQUIS = [1, 3, 5, 7, 8], PRIX = [{ ecus: 80, planches: 4 }, { ecus: 260, planches: 10 }, { ecus: 620, planches: 20 }, { ecus: 1300, planches: 36 }, { ecus: 2400, planches: 55 }];
  const pc = (v) => `${(Math.round(v * 1000) / 10).toString().replace('.', ',')} %`;
  const AMELIORATIONS = {
    coque: { nom: 'Coque renforcée', texte: (v) => `+${pc(v)} de PV pour toute l'équipe`, valeurs: [0.03, 0.06, 0.09, 0.12, 0.16] },
    canons: { nom: 'Canons', texte: (v) => `Une bordée ouvre chaque combat : les ennemis perdent ${pc(v)} de PV`, valeurs: [0.03, 0.05, 0.07, 0.09, 0.12] },
    cuisine: { nom: 'Cambuse', texte: (v) => `+${v} élan au début de chaque combat`, valeurs: [1, 2, 3], paliers: [0, 2, 4] },
    proue: { nom: 'Figure de proue', texte: (v) => `On la voit de loin : +${pc(v)} de Légendes à la taverne`, valeurs: [0.003, 0.006, 0.009, 0.012, 0.015] },
    cale: { nom: 'Grande cale', texte: (v) => `+${pc(v)} de berrys gagnés`, valeurs: [0.08, 0.16, 0.24, 0.32, 0.4] },
    hamacs: { nom: 'Hamacs', texte: (v) => `Ceux qui restent à bord gagnent ${pc(v)} de l'expérience du combat`, valeurs: [0.4, 0.45, 0.5, 0.55, 0.6], socle: 0.35, plafond: 0.65 }, // socle : ce que la reserve gagne deja sans hamac ; plafond : jamais plus que ceux qui se battent
    vigie: { nom: 'Nid-de-pie', texte: (v) => `+${v} en vitesse : ton équipe joue plus tôt`, valeurs: [1, 2, 3], paliers: [0, 2, 4] },
    infirmerie: { nom: 'Infirmerie', texte: (v) => `Chaque combattant récupère ${pc(v)} de ses PV à chaque tour`, valeurs: [0.005, 0.01, 0.015, 0.02, 0.025] },
    forge: { nom: 'Forge de bord', texte: (v) => `+${pc(v)} de dégâts`, valeurs: [0.02, 0.04, 0.06, 0.08, 0.1] },
    cartes: { nom: 'Cabine des cartes', texte: (v) => `+${pc(v)} d'expérience pour tout l'équipage`, valeurs: [0.04, 0.08, 0.12, 0.16, 0.2] },
  };
  // Couleurs du pavillon, emblemes et sillages : rien qu'une question de gout, payee en planches. amiral : un trophee, pris a un navire amiral. rang : un souvenir du classe, pour qui a fini une saison a ce rang ou au-dessus.
  const RANGS_CLASSE = ['mousse', 'pirate', 'supernova', 'corsaire', 'commandant', 'empereur', 'roi'];
  const LIVREES = {
    couleur: { lagon: { nom: 'Lagon', teinte: '#2fae9f', planches: 0 }, corail: { nom: 'Corail', teinte: '#e2574c', planches: 8 }, soleil: { nom: 'Soleil', teinte: '#eebc3a', planches: 8 }, prune: { nom: 'Prune', teinte: '#8a5bc0', planches: 12 }, mousse: { nom: 'Mousse', teinte: '#5f9b4a', planches: 12 }, givre: { nom: 'Givre', teinte: '#8fc7ea', planches: 18 }, encre: { nom: 'Encre', teinte: '#2d3550', planches: 18 }, braise: { nom: 'Braise', teinte: '#f07a2e', planches: 24 },
      rouille: { nom: 'Rouille', teinte: '#a3522a', planches: 24 }, jade: { nom: 'Jade', teinte: '#1f8a5b', planches: 30 }, cerisier: { nom: 'Cerisier', teinte: '#f3a6c0', planches: 36 }, ivoire: { nom: 'Ivoire', teinte: '#efe3c3', planches: 40 },
      acier: { nom: 'Acier', teinte: '#7d93a6', rang: 'corsaire' }, royale: { nom: 'Royale', teinte: '#5b4bd6', rang: 'commandant' }, pourpre: { nom: 'Pourpre', teinte: '#9b1c3f', rang: 'empereur' }, or: { nom: 'Or du Roi', teinte: '#d9a520', rang: 'roi' },
      aimant: { nom: 'Aimant', teinte: '#c2453a', voyage: 2 }, abysses: { nom: 'Abysses', teinte: '#12555f', voyage: 5 }, minuit: { nom: 'Minuit', teinte: '#3a1f5c', voyage: 8 } },
    embleme: { aucun: { nom: 'Aucun', planches: 0 }, ancre: { nom: 'Ancre', planches: 10 }, vague: { nom: 'Vague', planches: 10 }, etoile: { nom: 'Étoile', planches: 18 }, lune: { nom: 'Lune', planches: 18 }, eclair: { nom: 'Éclair', planches: 28 }, phare: { nom: 'Phare', planches: 40 },
      chope: { nom: 'Chope', amiral: 'ricaneur' }, tortue: { nom: 'Tortue', amiral: 'tortue' }, tour: { nom: 'Tour', amiral: 'intraitable' }, masque: { nom: 'Masque', amiral: 'rideau' }, plume: { nom: 'Plume', amiral: 'plume' }, rire: { nom: 'Grand rire', amiral: 'rire' },
      poisson: { nom: 'Poisson', planches: 24 }, coeur: { nom: 'Cœur', planches: 30 }, astre: { nom: 'Soleil', planches: 34 }, trident: { nom: 'Trident', planches: 44 },
      comete: { nom: 'Comète', rang: 'supernova' }, barre: { nom: 'Gouvernail', rang: 'corsaire' }, ailes: { nom: 'Ailes', rang: 'commandant' }, laurier: { nom: 'Laurier', rang: 'empereur' }, couronne: { nom: 'Couronne', rang: 'roi' },
      boussole: { nom: 'Trois aiguilles', voyage: 1 }, spirale: { nom: 'Tourbillon', voyage: 4 }, typhon: { nom: 'Œil du typhon', voyage: 7 } },
    // tons : les couleurs des gouttes que le navire laisse derriere lui sur la carte, l'une apres l'autre
    sillage: { ecume: { nom: 'Écume', tons: ['#f4fff8'], planches: 0 }, s_braise: { nom: 'Braise', tons: ['#ffd35a', '#ff9a3c', '#f0562e'], planches: 40 }, s_petales: { nom: 'Pétales', tons: ['#ffd9e6', '#ff9fc0', '#f3719f'], planches: 40 }, s_abysse: { nom: 'Abysse', tons: ['#9fe8ff', '#5a8cff', '#7a4be0'], planches: 60 },
      s_foudre: { nom: 'Foudre', tons: ['#fff6b0', '#ffe14a', '#b48cff'], rang: 'commandant' }, s_or: { nom: 'Or', tons: ['#fff3b8', '#ffd95e', '#d9962a'], rang: 'empereur' }, s_arc: { nom: 'Arc-en-ciel', tons: ['#ff6b5e', '#ffb23e', '#ffe75a', '#6fdc7a', '#5ab8ff', '#b07bff'], rang: 'roi' },
      s_aurore: { nom: 'Aurore', tons: ['#c8fff0', '#5af0c0', '#4aa8ff'], voyage: 3 }, s_lave: { nom: 'Lave', tons: ['#fff0a0', '#ff7a2e', '#8a1c1c'], voyage: 6 }, s_etoiles: { nom: 'Voie lactée', tons: ['#ffffff', '#cfd8ff', '#8f7bff', '#ffd0f0'], voyage: 10 },
      s_vent: { nom: 'Rafale', tons: ['#f4fff8', '#a8f4d8', '#4cc49c'], ville: 'lanterne', texte: 'Une rafale verte qui pousse ton navire, toujours dans le bon sens.' }, s_dune: { nom: 'Dunes', tons: ['#fff4c8', '#f0c868', '#c08c38'], ville: 'sablier', texte: 'Du sable fin d\'Alabasta. En pleine mer, oui.' }, s_canal: { nom: 'Eau des canaux', tons: ['#f0fcff', '#7cd0f8', '#2c7cc8'], ville: 'serre', texte: 'L\'eau claire de Water Seven, en tonneau. Elle ne se mélange pas.' },
      s_bulles: { nom: 'Chapelet de bulles', tons: ['#ffffff', '#b8f4f0', '#8cc8f0', '#ffd0e8'], ville: 'ambrelune', texte: 'Un vernisseur de Sabaody en a trop mis sous la coque.' }, s_corail: { nom: 'Corail', tons: ['#fff0e8', '#ff9c84', '#e8547c'], ville: 'miroirs', texte: 'De la poudre de corail, offerte par la mer d\'en bas.' }, s_confettis: { nom: 'Confettis', tons: ['#ffd034', '#e83c2c', '#4c9c4c', '#f8f0dc'], ville: 'marche', texte: 'Ceux des arènes de Dressrosa, les soirs de victoire.' },
      s_sucre: { nom: 'Sucre glace', tons: ['#fff8fc', '#ff9cc4', '#8cd4f8', '#fff0a0'], ville: 'fonderie', texte: 'Les poissons te suivent. Ils ont pris l\'habitude.' }, s_sakura: { nom: 'Mille cerisiers', tons: ['#fff4f8', '#ffc4dc', '#f084ac', '#c84c80'], ville: 'quilles', texte: 'Tout un printemps de Wano, semé derrière toi.' }, s_rune: { nom: 'Feu de géant', tons: ['#fff0b0', '#ffb040', '#e06c1c', '#6c2c1c'], ville: 'col', texte: 'La braise des grands feux d\'Elbaf. L\'eau ne l\'éteint pas.' } },
  };
  // Emblemes de voile : grilles de 9 cases sur 9, dessinees pour le jeu.
  const EMBLEMES = {
    boussole: '..11111.. .1..1..1. 1...1...1 1..111..1 1.1.1.1.1 11..1..11 1.......1 .1.....1. ..11111..', spirale: '..11111.. .1.....1. 1..111..1 1.1...1.1 1.1.1.1.1 1.1..11.1 1..1....1 .1..1111. ..1......', typhon: '......... ..11111.. .1.....1. 1..111..1 1.11.11.1 1..111..1 .1.....1. ..11111.. .........',
    ancre: '....1.... ...1.1... ....1.... ..11111.. ....1.... 1...1...1 11..1..11 .11.1.11. ..11111..', vague: '......... ..111.... .1..11... 1....1..1 1.....11. .11...... 1..11...1 .....111. .........',
    etoile: '....1.... ....1.... ...111... 111111111 .1111111. ..11111.. ..11.11.. .11...11. .1.....1.', lune: '...111... .111..... .11...... 111...... 111...... 111.....1 .111...11 ..111111. ....11...',
    eclair: '.....11.. ....11... ...11.... ..11111.. ....111.. ....11... ...11.... ..11..... ..1......', phare: '....1.... ...111... 1..1.1..1 ...111... 1..111..1 ...1.1... ..11111.. ..1...1.. .1111111.',
    chope: '..1.1.1.. .1111111. .111111.. .11111111 .111111.1 .111111.1 .11111111 .111111.. .111111..', tortue: '....1.... ...111... .1.111.1. ..11111.. .1111111. .1111111. ..11111.. .1.111.1. ....1....', tour: '.1.1.1.1. .1111111. ..11111.. ..11.11.. ..11111.. ..11111.. ..11111.. .1111111. 111111111',
    mouette: '......... 11.....11 111...111 .111.111. ..11111.. ...111... ....1.... ......... .........',
    masque: '.1111111. 111111111 1..111..1 111111111 111111111 1.11111.1 11.....11 .1111111. ...111...', plume: '......111 .....1111 ....1111. ...11111. ..1111... ..1111... .111..... .1....... 1........', rire: '......... 1.......1 11.....11 111111111 1.1.1.1.1 1.1.1.1.1 .1111111. ..11111.. .........',
    poisson: '......... ...111..1 ..11111.1 .11.11111 111111111 .11111111 ..11111.1 ...111..1 .........', coeur: '......... .11...11. 1111.1111 111111111 111111111 .1111111. ..11111.. ...111... ....1....', astre: '....1.... .1..1..1. ..11111.. ..11111.. 111111111 ..11111.. ..11111.. .1..1..1. ....1....', trident: '1...1...1 1...1...1 1...1...1 11..1..11 .1111111. ...111... ....1.... ....1.... ....1....',
    comete: '.....1..1 ....1..1. ...1..1.. ..1..1..1 .111...1. 11111.1.. .111..... .1.1..... .........', barre: '....1.... .1.111.1. ..1.1.1.. .1..1..1. 111111111 .1..1..1. ..1.1.1.. .1.111.1. ....1....', ailes: '1.......1 11.....11 111.1.111 .1111111. .1111111. ..11111.. ...111... ...1.1... .........', laurier: '.1.....1. 11.....11 1.1...1.1 .1.....1. 1.1...1.1 .11...11. ..11.11.. ...111... ....1....', couronne: '......... 1...1...1 1..111..1 11.111.11 111111111 111111111 .1111111. ......... .1111111.',
  };
  // Les drapeaux des grands equipages, gagnes un par un : voir drapeaux.js.
  DRAPEAUX.LISTE.forEach(({ cle, lien, grille }) => { LIVREES.embleme[cle] = { nom: lien, drapeau: true }; EMBLEMES[cle] = grille; });
  const LIVREE_DEPART = { couleur: 'lagon', embleme: 'aucun' };
  const NEUF = Object.freeze({ coque: 0, canons: 0, cuisine: 0, proue: 0, cale: 0, hamacs: 0 }); // les salles d'origine ; les autres sont rangees dans p.bord
  const GREEMENTS = [0, 4, 11, 20, 32]; // niveaux de salle, en tout, a partir desquels le navire porte une piece de plus

  const niveaux = (cle) => AMELIORATIONS[cle].valeurs.length;
  const niveauDe = (p, cle) => (Object.hasOwn(NEUF, cle) ? p.navire || NEUF : BORD.de(p).salles)[cle] || 0;
  const entiere = (cle) => Number.isInteger(AMELIORATIONS[cle].valeurs[0]);
  /** Ce que cette salle apporte au niveau n, sur le navire que l'on mene, avec qui la tient (voir FLOTTE.porter et BORD.tenue). */
  function vaut(p, cle, n) {
    if (!n) return 0; const { valeurs, socle = 0, plafond = Infinity } = AMELIORATIONS[cle], entier = entiere(cle);
    return Math.min(plafond, BORD.renforcer(socle + FLOTTE.porter(FLOTTE.choisi(p), cle, valeurs[n - 1] - socle, entier), entier, BORD.tenue(p, cle)));
  }
  const valeur = (p, cle) => vaut(p, cle, niveauDe(p, cle));
  const total = (p) => Object.keys(AMELIORATIONS).reduce((s, k) => s + niveauDe(p, k), 0);
  /** Pieces que le navire peut porter. */
  const emplacements = (p) => GREEMENTS.filter((seuil) => total(p) >= seuil).length;
  /** Niveaux de salle qui manquent pour porter une piece de plus, ou null s'il en porte deja le plus possible. */
  const avantPlace = (p) => { const suite = GREEMENTS[emplacements(p)]; return suite === undefined ? null : suite - total(p); };

  // --- renom ------------------------------------------------------------------
  const PART_DEFI = 0.3, PART_FOUDRE = 0.25, RENOM_LIEU = 12, RENOM_RECRUE = 25, RENOM_PRISE = 12, RENOM_QUETE = 30, RENOM_BETE = 40, RENOM_CHASSE = 120, RENOM_COMPLETE = 60;
  /** Le renom se deduit de tout ce que l'equipage a accompli : rien a sauver en plus. */
  function renom(p) {
    const prises = SAGA.prises(p), iles = D.ILES.filter((i) => prises.includes(i.id)).reduce((s, i) => s + i.prime, 0), defis = D.ILES.reduce((s, i) => s + ((p.defis || {})[i.id] || []).length * Math.round(i.prime * PART_DEFI), 0);
    const lieux = Object.values(p.lieux || {}).reduce((s, l) => s + l.length, 0) * RENOM_LIEU; const foudres = D.ILES.filter((i) => (p.foudres || []).includes(i.id)).reduce((s, i) => s + Math.round(i.prime * PART_FOUDRE), 0); return iles + defis + foudres + lieux + Math.max(0, p.equipage.length - 3) * RENOM_RECRUE + (p.contrats ? p.contrats.faits * 40 : 0) + (p.quetes || []).length * RENOM_QUETE + (p.completes || []).length * RENOM_COMPLETE + (p.betes ? p.betes.vaincues.length * RENOM_BETE : 0) + renomEnMer(p.abordages);
  }
  /** Une prise ordinaire compte un peu, un navire amiral compte sa prime. */
  const renomEnMer = (a) => (a ? a.faits * RENOM_PRISE + (a.chasses || 0) * RENOM_CHASSE + D.AMIRAUX.filter((x) => a.amiraux.includes(x.id)).reduce((s, x) => s + x.prime, 0) : 0);
  const rangDe = (points) => RANGS.filter((r) => points >= r.seuil).length - 1;
  const rang = (p) => rangDe(renom(p));
  /** { points, rang, nom, suivant, part } : ou en est l'equipage avant le prochain rang. */
  function etape(points) {
    const r = rangDe(points), suivant = RANGS[r + 1] || null, bas = RANGS[r].seuil; return { points, rang: r, nom: RANGS[r].nom, suivant, part: suivant ? (points - bas) / (suivant.seuil - bas) : 1 };
  }

  // --- chantier ----------------------------------------------------------------
  /** Prochaine amelioration : { niveau, ecus, planches, texte, bloque } ou null si tout est fait. bloque : la raison, ou null. */
  function offre(p, cle) {
    const n = niveauDe(p, cle); if (n >= niveaux(cle)) return null; const palier = (AMELIORATIONS[cle].paliers || [])[n] ?? n, { ecus, planches } = PRIX[palier], requis = RANG_REQUIS[palier], manque = rang(p) < requis;
    return { niveau: n + 1, ecus, planches, texte: AMELIORATIONS[cle].texte(vaut(p, cle, n + 1)), bloque: manque ? `Rang « ${RANGS[requis].nom} » requis` : p.ecus < ecus ? 'Pas assez de berrys' : (p.planches || 0) < planches ? 'Pas assez de planches' : null };
  }
  function ameliorer(p, cle) {
    const o = offre(p, cle); if (!o || o.bloque) return p;
    return { ...p, ecus: p.ecus - o.ecus, planches: p.planches - o.planches, ...(Object.hasOwn(NEUF, cle) ? { navire: { ...NEUF, ...p.navire, [cle]: o.niveau } } : { bord: { ...BORD.de(p), salles: { ...BORD.de(p).salles, [cle]: o.niveau } } }) };
  }
  // --- couleurs -------------------------------------------------------------------
  const livree = (p) => ({ couleur: (p.livree || LIVREE_DEPART).couleur, embleme: (p.livree || LIVREE_DEPART).embleme, sillage: (p.livree || {}).sillage || 'ecume' });
  const teinte = (p) => LIVREES.couleur[livree(p).couleur].teinte;
  /** Ce que le navire montre en mer : la couleur, l'embleme, son mat et sa toile. */
  const couleurs = (p) => ({ teinte: teinte(p), embleme: livree(p).embleme, sillage: LIVREES.sillage[livree(p).sillage].tons, ...FLOTTE.pont(p) });
  /** Le meilleur rang tenu a la fin d'une saison du classe, voir classe.js. -1 : aucun. */
  const souvenir = (p) => (p.classe && Array.isArray(p.classe.souvenirs) ? p.classe.souvenirs : []).reduce((m, s) => (s && Number.isInteger(s.rang) ? Math.max(m, s.rang) : m), -1);
  /** Vrai si le joueur a deja ce choix : gratuit, paye, pris a un amiral, ou gagne au classe. */
  function acquis(p, genre, cle) { const o = LIVREES[genre][cle]; if (o.ville) return ((p.livree || {}).prises || []).includes(cle); if (o.rang) return souvenir(p) >= RANGS_CLASSE.indexOf(o.rang); if (o.voyage) return ((p.logpose || {}).gagnes || 0) >= o.voyage; if (o.drapeau) return DRAPEAUX.eus(p).includes(cle); return o.amiral ? Boolean(p.abordages && p.abordages.amiraux.includes(o.amiral)) : !o.planches || ((p.livree || {}).prises || []).includes(cle); }
  /** Choisit une couleur, un embleme ou un sillage. Le premier choix se paie, les suivants sont libres. */
  function peindre(p, genre, cle) {
    const o = LIVREES[genre][cle], prises = (p.livree || {}).prises || [], neuf = !acquis(p, genre, cle); if (neuf && (o.amiral || o.rang || o.voyage || o.drapeau || o.ville || (p.planches || 0) < o.planches)) return p;
    return { ...p, planches: (p.planches || 0) - (neuf ? o.planches : 0), livree: { ...livree(p), prises: neuf ? [...prises, cle] : prises, [genre]: cle } };
  }
  const livreeValide = (l) => l === undefined || (!!l && Object.hasOwn(LIVREES.couleur, l.couleur) && Object.hasOwn(LIVREES.embleme, l.embleme) && (l.sillage === undefined || Object.hasOwn(LIVREES.sillage, l.sillage)) && Array.isArray(l.prises));

  /** Vrai si au moins une amelioration est payable tout de suite. */
  /** Ce que le Chantier peut faire tout de suite : les navires a construire, et le prochain niveau des salles. */
  const possibles = (p) => [...FLOTTE.possibles(p), ...Object.keys(AMELIORATIONS).filter((k) => { const o = offre(p, k); return o && !o.bloque; }).map((k) => `${k}:${niveauDe(p, k)}`)], disponible = (p) => possibles(p).length > 0;

  /** Bonus de combat donnes par le navire : ce qu'il est, ses salles, ceux qui les tiennent, ses pieces. */
  const faveurs = (p) => FLOTTE.joindre(p, BORD.joindre(p, { ...R.FAVEURS, pv: 1 + valeur(p, 'coque'), atk: 1 + valeur(p, 'forge'), bordee: valeur(p, 'canons'), elan: valeur(p, 'cuisine'), vit: valeur(p, 'vigie'), regen: valeur(p, 'infirmerie') }));
  const somme = (p, effet) => BORD.somme(p, effet) + FLOTTE.somme(p, effet) + EMPLETTES.somme(p, effet); // les pieces, le navire lui-meme, et ce qu'on a offert au bord en ville
  const attrait = (p) => valeur(p, 'proue') + somme(p, 'attrait'); // part de Legendes en plus a la taverne
  const partEcus = (p) => 1 + valeur(p, 'cale') + somme(p, 'ecus'), partXp = (p) => 1 + valeur(p, 'cartes') + somme(p, 'xp');
  const partReserve = (p) => valeur(p, 'hamacs') || AMELIORATIONS.hamacs.socle;
  const remise = (p) => somme(p, 'tarif'), boisDeCoffre = (p) => somme(p, 'bois');

  const bordValide = (b) => BORD.valide(b, Object.fromEntries(Object.keys(AMELIORATIONS).map((k) => [k, niveaux(k)])));
  const valide = (n) => n === undefined || (!!n && typeof n === 'object' && Object.entries(n).every(([k, v]) => Object.hasOwn(NEUF, k) && Number.isInteger(v) && v >= 0 && v <= niveaux(k)));

  return { RANGS, GREEMENTS, niveaux, AMELIORATIONS, NEUF, niveauDe, vaut, valeur, entiere, emplacements, avantPlace, total, renom, rang, rangDe, etape, offre, ameliorer, EMBLEMES, LIVREES, livree, teinte, couleurs, acquis, peindre, livreeValide, possibles, disponible, faveurs, partEcus, partXp, partReserve, attrait, remise, boisDeCoffre, valide, bordValide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof BORD !== 'undefined' ? BORD : require('./bord.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof FLOTTE !== 'undefined' ? FLOTTE : require('./flotte.js'), typeof DRAPEAUX !== 'undefined' ? DRAPEAUX : require('./drapeaux.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'));
if (typeof module !== 'undefined') module.exports = NAVIRE;
