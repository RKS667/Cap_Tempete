// L'archipel Sabaody : le bar de Shakky, la zone sans loi, le parc, la salle des ventes, et les racines ou tout s'arrete.
// Camie, Pappag, Shakky, Rayleigh, les Dragons Celestes, Duval et les Supernovas viennent du manga ; les paroles et les petites quetes sont de nous.
var BOURG_AMBRELUNE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Rayleigh, Kuma, Kid, Law ou Hatchan peuvent tenir la barre : leur place est alors vide, ou prise par quelqu'un d'autre. Apres le depart, chacun est rentre chez soi.
  const AVANT = '!ile:ambrelune', APRES = 'ile:ambrelune', RAY = 'chef:rayleigh', KUMA = 'chef:kuma', HACHI = 'chef:hatchan';

  const AFFICHES = semer('affiche_sn', { modele: 'affiche_prime', invite: 'Décrocher l\'affiche', titre: 'Un avis de recherche', son: 'affiche' }, [
    { zone: 'ile', x: 31, y: 21, plus: { teinte: 0 }, dit: '« EUSTASS KID. » Une crinière rouge, un sourire qui n\'invite personne. Dessous, une phrase au crayon : « Ne pas le bousculer. Ne pas porter de clous. Ne pas rire. »' },
    { zone: 'bosquet13', x: 7, y: 15, plus: { teinte: 1 }, dit: '« TRAFALGAR LAW, le Chirurgien de la mort. » Un bonnet tacheté, des cernes. Quelqu\'un a dessiné un petit cœur dans le coin. Quelqu\'un d\'autre l\'a barré, puis redessiné.' },
    { zone: 'sans_loi', x: 33, y: 20, plus: { teinte: 2 }, dit: '« JEWELRY BONNEY, la Gloutonne. » L\'affiche est pleine de sauce tomate. Il manque un coin : il a été mordu.' },
    { zone: 'parc', x: 21, y: 21, plus: { teinte: 3 }, dit: '« BASIL HAWKINS, le Magicien. » Au dos, il a écrit lui-même : « Probabilité que cette affiche soit décrochée aujourd\'hui : cent pour cent. »' },
    { zone: 'parvis', x: 35, y: 12, plus: { teinte: 4 }, dit: '« SCRATCHMEN APOO, le Rugissement des mers. » Quand tu la touches, elle fait « TCHAK ». Tu la lâches. Tu la ramasses. Elle refait « TCHAK ».' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'ambrelune', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const SOLS = { nu: ['herbe', ['#5c9c4c', '#78b858', '#9ccc6c', '#c4e08c', '#e8f4b8']], herbe: ['herbe', ['#4c9450', '#68b058', '#90c86c', '#bce08c', '#e4f4b4']], terre: ['terre', ['#a88c64', '#c4a878', '#dcc490', '#f0e0b4']], dalle: ['dalle', ['#b4a890', '#ccc0a4', '#e0d6bc', '#f4eed8']], crete: ['roche', ['#7c6448', '#9c8058', '#bc9c70', '#dcc094']] };
  const EAU = { eau: ['#1480a8', '#2ca8c4', '#78d4dc', '#f0ffff'], bord: '#e8fcfc', loin: '#a4d8ec' };
  const JOUR = { ...EAU, soleil: ['#fff4d8', 3.1, [-4, 9, 3]], ciel: ['#d8f0ff', '#94a878', 1.6], voute: ['#2c90d8', '#68b8ec', '#b4e0f8', '#f4fcff'], brume: ['#d4f0f4', 28, 62], air: ['#f0fcff', 'poussiere', 90] };
  const TROUBLE = { ...EAU, soleil: ['#f0dcc0', 2.5, [-6, 6, 3]], ciel: ['#c8ccc4', '#7c7c64', 1.5], voute: ['#5c84a4', '#94acb8', '#ccccbc', '#ecdcc0'], brume: ['#c8c8b8', 22, 52], air: ['#f4f0dc', 'poussiere', 70] };
  const bulles = (...l) => l.map(([x, y], i) => ({ meuble: 'bulle_sol', x, y, teinte: i % 3 })), arbre = (cle, x, y, teinte = 0) => chose(cle, 'mangrove_geante', x, y, 'Regarder l\'arbre', { l: 5, p: 3, teinte, scene: 'mangrove' });
  const bosquet13 = {
    nom: 'Le bosquet 13', sous: 'Ni touristes, ni Marine. Un bar', biome: 'plage', semis: 'mangrove', taille: [40, 26], graine: 13, teintes: { ...JOUR, sols: SOLS },
    traits: [
      ['terre', 20, 13.4, 18, 11.4, 0.25], ['boite', 8, 6, 24, 3], ['boite', 7, 9, 26, 6, '_'], ['sentier', 20, 25, 20, 5], ['sentier', 20, 12, 36, 12], ['boite', 19, 22, 4, 4], ['pre', 10, 18, 4, 3], ['pre', 29, 18, 5, 2.6], ['bois', 11, 21, 4, 1.6, 0.2], ['bois', 29, 21, 5, 1.6, 0.2],
    ],
    batiments: [{ cle: 'bar_shakky', modele: 'bar_shakky', x: 8, y: 6, l: 9, p: 3, porte: 4, dans: 'bar', si: ['revetisseur_su'], ferme: 'L\'enseigne dit « L\'ARNAQUE ». Tu ne connais personne, ici. Demande d\'abord ton chemin à Camie, au stand de takoyaki.' }],
    choses: [
      { cle: 'promeneuse', genre: 'pnj', x: 22, y: 12, sens: 1, si: ['regle_sue', '!dragons_vus'], gens: 'promeneuse' }, { cle: 'client_bar', genre: 'pnj', x: 18, y: 10, sens: -1, gens: 'client_bar' }, ...AFFICHES.dans('bosquet13'), arbre('mangrove_c', 26, 6, 1),
    ],
    meubles: [...bulles([10, 13], [30, 14], [24, 19]), { meuble: 'pancarte_bosquet', x: 18, y: 21, teinte: 13 }, { meuble: 'tonneau', x: 7, y: 9 }, { meuble: 'caisses', x: 18, y: 8 }],
  };
  const sans_loi = {
    nom: 'La zone sans loi', sous: 'Bosquets 1 à 29. La Marine n\'entre pas', biome: 'plage', semis: 'mangrove', taille: [46, 28], graine: 24, teintes: { ...JOUR, ...TROUBLE, sols: { ...SOLS, nu: ['terre', ['#8c7858', '#a89068', '#c4ac80', '#e0c8a0']] } },
    traits: [['terre', 23, 14, 21, 12.4, 0.2], ['boite', 5, 6, 35, 4], ['boite', 7, 10, 31, 6, '_'], ['sentier', 22, 27, 22, 5], ['boite', 21, 24, 4, 4], ['pre', 11, 20, 5, 3], ['pre', 32, 21, 5, 2.4], ['enclos', 36, 15, 6, 5, 39], ['bois', 10, 22, 5, 2, 0.2], ['bois', 33, 23, 5, 1.6, 0.2]],
    batiments: [
      maison('taudis_a', 6, 6, 6, 0, { type: 'chope', ferme: 'Un restaurant. À l\'intérieur, plus une chaise debout. Le patron écrit une addition, très longue, sans lever les yeux.' }), maison('taudis_b', 14, 6, 5, 1, { type: 'rien', ferme: 'Sur la porte : « ACHAT, VENTE ». On n\'écrit pas de quoi. Tout le monde sait. Personne ne le dit.' }), maison('taudis_c', 27, 6, 6, 0, { type: 'boulet', ferme: 'Une planque de chasseurs de primes. Derrière la porte, quelqu\'un essaie de se souvenir du mot de passe.' }),
    ],
    choses: [
      adversaire('ravisseurs', 22, 12, { troupe: ['pirate_tireur', 'hache', 'pirate_recrue'], noms: ['Peterman', 'Ravisseur', 'Ravisseur'], gagne: ['ravisseurs_battus'], sens: 1, si: ['camie_enlevee', '!ravisseurs_battus'] }),
      adversaire('duval', 10, 18, { troupe: ['hache', 'arbalete', 'pirate_recrue'], noms: ['Duval au masque de fer', 'Cavalier des Roses', 'Cavalier des Roses'], gagne: ['duval_battu'], sens: 1, si: ['!duval_battu'] }), { cle: 'duval_beau', genre: 'pnj', x: 10, y: 18, sens: 1, si: ['duval_battu'], gens: 'duval_beau' },
      { cle: 'bonney_table', genre: 'pnj', x: 10, y: 11, sens: 1, si: ['!depart', '!avec:bonney'], gens: 'bonney_table' }, { cle: 'bege_table', genre: 'pnj', x: 13, y: 11, sens: -1, si: ['!depart', '!avec:bege'], gens: 'bege_table' }, { cle: 'drake_ruelle', genre: 'pnj', x: 25, y: 9, sens: 1, si: ['!depart', '!avec:drake'], gens: 'drake_ruelle' }, { cle: 'moine', genre: 'pnj', x: 31, y: 14, sens: -1, si: ['!depart', '!avec:revolutionnaire'], gens: 'moine' },
      ...AFFICHES.dans('sans_loi'), coffre('coffre_sans_loi', 38, 17), barre('grille_sans_loi', 'grille', 39, 19),
    ],
    meubles: [...bulles([18, 17], [28, 18]), { meuble: 'table', x: 11, y: 12 }, { meuble: 'pancarte_bosquet', x: 24, y: 21, teinte: 24 }, { meuble: 'tonneau', x: 20, y: 7 }, { meuble: 'caisses', x: 34, y: 8 }, { meuble: 'arbre_sec', x: 36, y: 12 }],
  };
  const parc = {
    nom: 'Le parc de Sabaody', sous: 'La plus grande roue du monde. La plus chère aussi', biome: 'plage', semis: 'mangrove', taille: [48, 28], graine: 33, teintes: { ...JOUR, sols: { ...SOLS, dalle: ['dalle', ['#c89c94', '#dcb8a8', '#ecd0bc', '#fcecd8']] } },
    eclaircie: { si: ['manege_fini', '!depart'], teintes: TROUBLE },
    traits: [['terre', 24, 14, 22, 12.4, 0.2], ['boite', 5, 6, 38, 4], ['boite', 3, 10, 40, 11, '_'], ['boite', 0, 12, 5, 4], ['pre', 12, 23, 6, 1.6], ['pre', 33, 23, 6, 1.6], ['fleurs', 24, 23, 4, 1.2]],
    epreuve: { fait: 'manege_fini', si: ['dragons_vus'], genre: 'course', nom: 'Toutes les attractions', depart: 'guichet', bornes: ['anneau_1', 'anneau_2', 'anneau_3', 'anneau_4', 'anneau_5', 'anneau_6'], temps: 12, signal: 'Camie saute sur ton dos. « On fait TOUT ? Avant la fermeture ? » Cours ! La prochaine bulle brille.', rate: 'La cloche du parc sonne. « Oh. On n\'a pas fait les tasses qui tournent », dit Camie, tout bas. Impossible de la laisser comme ça.', son: 'recrue', bravo: 'La roue, les tasses, le train, encore la roue. Camie n\'a plus de voix. « Je la voyais d\'en bas, dit-elle. Depuis toute petite. À travers l\'eau. » Elle s\'assoit sur le banc. Tu vas chercher des glaces.', puis: [{ paie: 1 }, { gain: { ecus: 200, xp: 180 } }] },
    choses: [
      { cle: 'guichet', genre: 'chose', modele: 'guichet_parc', x: 7, y: 11, jeu: true, invite: 'Prendre deux billets' }, ...[[14, 15], [20, 11], [27, 17], [33, 11], [39, 15], [32, 19]].map(([x, y], i) => ({ cle: 'anneau_' + (i + 1), genre: 'chose', modele: 'anneau_bulle', x, y, plat: true, jeu: 'borne', invite: 'Passer', si: ['dragons_vus'] })),
      { cle: 'camie_parc', genre: 'pnj', x: 9, y: 13, sens: 1, si: ['dragons_vus', '!manege_fini'], gens: 'camie_parc' }, { cle: 'bulleur', genre: 'pnj', x: 24, y: 20, sens: -1, gens: 'bulleur' }, chose('grande_roue', 'grande_roue', 17, 6, 'Regarder la grande roue', { l: 9, p: 3 }), chose('manege', 'manege_tasses', 30, 6, 'Regarder le manège', { l: 5, p: 3 }), chose('banc_vide', 'banc_glaces', 26, 21, 'Regarder le banc', { l: 2, si: ['manege_fini'] }),
      ...AFFICHES.dans('parc'), coffre('coffre_parc', 41, 11),
    ],
    meubles: [...bulles([12, 18], [36, 17], [17, 13], [29, 13]), { meuble: 'lampadaire', x: 15, y: 10 }, { meuble: 'lampadaire', x: 27, y: 10 }, { meuble: 'lampadaire', x: 37, y: 10 }],
  };
  const parvis = {
    nom: 'Le bosquet 1', sous: 'Une belle façade. On n\'entend rien, du dehors', biome: 'plage', semis: 'mangrove', taille: [44, 28], graine: 1, teintes: { ...JOUR, ...TROUBLE, sols: SOLS },
    traits: [['terre', 22, 14, 20, 12.4, 0.2], ['boite', 6, 4, 32, 4], ['boite', 9, 7, 27, 11, '_'], ['boite', 20, 17, 4, 11, '_'], ['pre', 11, 21, 5, 2.4], ['pre', 32, 21, 5, 2.4], ['enclos', 4, 13, 5, 5, 6]],
    batiments: [{ cle: 'maison_ventes', modele: 'maison_ventes', x: 17, y: 4, l: 9, p: 3, porte: 4, dans: 'vente', si: [['!charlos_frappe', 'depart']], ferme: 'La façade a un trou, de la taille d\'un noble. Il n\'y a plus rien à vendre, là-dedans. Il n\'y aura plus jamais rien.' }],
    choses: [
      { cle: 'garde_encan', genre: 'pnj', x: 24, y: 8, sens: -1, si: ['!charlos_frappe'], gens: 'garde_encan' }, adversaire('marines', 22, 14, { troupe: ['marine_sabreur', 'marine_recrue', 'pirate_tireur', 'marine_sabreur'], noms: ['Officier du bosquet 66', 'Marine du bosquet 66', 'Fusilier du bosquet 66', 'Marine du bosquet 66'], gagne: ['marines_battus'], sens: -1, si: ['charlos_frappe', '!marines_battus'] }),
      { cle: 'kid_parvis', genre: 'pnj', x: 19, y: 12, sens: 1, si: ['charlos_frappe', '!marines_battus', '!avec:kid'], gens: 'kid_parvis' }, { cle: 'law_parvis', genre: 'pnj', x: 25, y: 12, sens: -1, si: ['charlos_frappe', '!marines_battus', '!avec:law'], gens: 'law_parvis' },
      { cle: 'hawkins_banc', genre: 'pnj', x: 31, y: 10, sens: -1, si: ['!depart', '!avec:hawkins'], gens: 'hawkins_banc' }, { cle: 'apoo_banc', genre: 'pnj', x: 33, y: 15, sens: -1, si: ['!depart', '!avec:apoo'], gens: 'apoo_banc' }, ...AFFICHES.dans('parvis'), coffre('coffre_parvis', 6, 15), barre('ronces_parvis', 'ronces', 6, 17),
    ],
    meubles: [...bulles([12, 9], [34, 17]), { meuble: 'pancarte_bosquet', x: 25, y: 20, teinte: 1 }, { meuble: 'lampadaire', x: 15, y: 9 }, { meuble: 'lampadaire', x: 28, y: 9 }],
  };
  const racines = {
    nom: 'Les racines', sous: 'Bosquet 27. Il faut tenir jusqu\'à ce que le navire soit prêt', biome: 'plage', semis: 'mangrove', taille: [46, 26], graine: 27, poses: { G: [32, 12], B: [38, 9] }, plus: { G1: { si: [['px4_battu', APRES]] } }, teintes: { ...JOUR, ...TROUBLE, sols: SOLS }, fete: { si: ['depart'], genre: 'plumes' },
    eclaircie: { si: ['depart'], teintes: JOUR },
    traits: [['terre', 23, 13, 21.4, 11, 0.2], ['boite', 0, 10, 8, 5], ['boite', 9, 5, 28, 4], ['sentier', 0, 12, 34, 12], ['boite', 28, 8, 11, 8, '_'], ['pre', 13, 18, 6, 3], ['pre', 31, 19, 6, 2.4], ['bois', 14, 21, 6, 1.8, 0.2], ['bois', 34, 21, 4, 1.6, 0.2]],
    choses: [
      adversaire('px4', 16, 12, { troupe: ['kuma:corsaire'], noms: ['PX-4'], marque: 'c_cuirasse', gagne: ['px4_battu'], sens: -1, si: ['rayleigh_su', '!px4_battu', AVANT] }), { cle: 'kuma_fin', genre: 'pnj', x: 26, y: 13, sens: -1, si: [APRES, '!depart', '!' + KUMA], gens: 'kuma_fin' }, chose('bible', 'bible_kuma', 26, 13, 'Ramasser ta bible', { si: [APRES, '!depart', KUMA] }),
      arbre('mangrove_d', 11, 5), arbre('mangrove_e', 22, 5, 1), coffre('coffre_racines', 8, 18), chose('traces', 'traces_coussin', 22, 15, 'Regarder les traces', { l: 2, plat: true, si: ['depart'] }),
    ],
    meubles: [...bulles([12, 15], [20, 9], [36, 17]), { meuble: 'pancarte_bosquet', x: 9, y: 10, teinte: 27 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const bar = {
    nom: 'L\'Arnaque', sous: 'Le bar de Shakky. Tout est hors de prix, c\'est écrit dessus', biome: 'ruines', interieur: 'maison', tapis: [{ x: 6, y: 6, l: 4, p: 2, teinte: 0 }],
    tons: { plancher: ['#5c3c2c', '#7c5438', '#a07450', '#c49c74'], tapis: ['#6c2434', '#943c48', '#b8646c', '#dca4a0'], murs: { haut: '#c49870', clair: '#dcb890', bas: ['#4c3024', '#6c4834', '#8c644c', '#b08c70'] } },
    plan: ['E..W..W..W..e.', '..............', '..............', '...c..........', '..............', '..............', '..............', '..............', '..............', 'p............1', '..............'], legende: { c: ['comptoir', 5, 1, {}], 1: { genre: 'coffre', cle: 'coffre_bar' } },
    choses: [
      { cle: 'shakky', genre: 'pnj', x: 5, y: 2, sens: 1, gens: 'shakky' }, { cle: 'rayleigh_bar', genre: 'pnj', x: 10, y: 5, sens: -1, si: ['marines_battus', AVANT, '!' + RAY], gens: 'rayleigh_bar' },
      { cle: 'camie_bar', genre: 'pnj', x: 4, y: 6, sens: 1, si: ['charlos_frappe', '!depart'], gens: 'camie_bar' }, { cle: 'hatchan_bar', genre: 'pnj', x: 2, y: 7, sens: 1, si: ['charlos_frappe', '!depart', '!avec:hatchan'], gens: 'hatchan_bar' },
    ],
    meubles: [{ meuble: 'tabouret', x: 9, y: 4 }, { meuble: 'table', x: 11, y: 7 }, { meuble: 'tonneau', x: 13, y: 3 }],
  };
  const vente = {
    nom: 'La salle des ventes', sous: 'On y vend tout. Vraiment tout', biome: 'ruines', interieur: 'maison', tapis: [{ x: 7, y: 4, l: 3, p: 8, teinte: 0 }],
    tons: { plancher: ['#4c2c30', '#6c4040', '#8c5c54', '#b08474'], tapis: ['#5c1420', '#8c2430', '#b44448', '#dc8c80'], murs: { haut: '#7c4c50', clair: '#a47068', bas: ['#34181c', '#542830', '#744048', '#9c6c6c'] } },
    plan: ['.................', '.................', '.....e...........', '.................', '.................', '..bb..bb.bb..bb..', '.................', '..bb..bb.bb..bb..', '.................', '.................', 'p................', '.................'], legende: { e: ['estrade_vente', 7, 1, {}], b: ['fauteuil', 1, 1, {}] },
    choses: [
      { cle: 'disco', genre: 'pnj', x: 8, y: 3, sens: -1, si: ['!charlos_frappe'], gens: 'disco' }, { cle: 'charlos', genre: 'pnj', x: 5, y: 4, sens: 1, si: ['!charlos_frappe'], gens: 'charlos' }, { cle: 'shalria', genre: 'pnj', x: 12, y: 4, sens: -1, si: ['!charlos_frappe'], gens: 'shalria' }, { cle: 'rosward', genre: 'pnj', x: 14, y: 4, sens: -1, si: ['!charlos_frappe'], gens: 'rosward' },
      { cle: 'kid_fond', genre: 'pnj', x: 3, y: 9, sens: 1, si: ['!charlos_frappe', '!avec:kid'], gens: 'kid_fond' }, { cle: 'law_fond', genre: 'pnj', x: 14, y: 9, sens: -1, si: ['!charlos_frappe', '!avec:law'], gens: 'law_fond' }, chose('registre_ventes', 'registre_encan', 8, 3, 'Lire le registre', { si: ['charlos_frappe'] }),
    ],
  };

  const gens = {
    camie: { nom: 'Camie, sirène', id: 'v_camie' }, camie_parc: { nom: 'Camie', id: 'v_camie' }, camie_bar: { nom: 'Camie', id: 'v_camie' }, hatchan_stand: { nom: 'Hatchan, vendeur de takoyaki', id: 'hatchan' }, hatchan_bar: { nom: 'Hatchan', id: 'hatchan' }, shakky: { nom: 'Shakky, patronne', id: 'v_shakky' }, rayleigh_bar: { nom: 'Rayleigh, revêtisseur', id: 'rayleigh' },
    promeneuse: { nom: 'Une passante', id: 'v_promeneuse' }, client_bar: { nom: 'Un pirate sans portefeuille', id: 'v_rolling_bandana' }, bulleur: { nom: 'Marchand de bulles', id: 'v_bulleur' }, garde_encan: { nom: 'Garde de la salle', id: 'v_garde_encan' }, disco: { nom: 'Disco, commissaire-priseur', id: 'v_disco' }, charlos: { nom: 'Saint Charlos, Dragon Céleste', id: 'v_charlos' }, shalria: { nom: 'Sainte Shalria, Dragon Céleste', id: 'v_shalria' }, rosward: { nom: 'Saint Rosward, Dragon Céleste', id: 'v_rosward' },
    ravisseurs: { nom: 'Peterman, ravisseur', id: 'v_peterman' }, duval: { nom: 'Duval au masque de fer', id: 'hache' }, duval_beau: { nom: 'Duval', id: 'v_duval' }, marines: { nom: 'Officier du bosquet 66', id: 'marine_sabreur' }, px4: { nom: 'PX-4', id: 'kuma_corsaire' }, kuma_fin: { nom: 'Bartholomew Kuma', id: 'kuma_tyran' },
    bonney_table: { nom: 'Jewelry Bonney', id: 'bonney' }, bege_table: { nom: 'Capone Bege', id: 'bege' }, drake_ruelle: { nom: 'X Drake', id: 'drake' }, moine: { nom: 'Urouge, le moine fou', id: 'revolutionnaire_moine' }, hawkins_banc: { nom: 'Basil Hawkins', id: 'hawkins' }, apoo_banc: { nom: 'Scratchmen Apoo', id: 'apoo' }, kid_fond: { nom: 'Eustass Kid', id: 'kid' }, law_fond: { nom: 'Trafalgar Law', id: 'law_supernova' }, kid_parvis: { nom: 'Eustass Kid', id: 'kid' }, law_parvis: { nom: 'Trafalgar Law', id: 'law_supernova' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const DEBOUT = [{ si: ['chef:bonney'], texte: 'Tes genoux refusent. Alors tu fais ce que tu fais toujours : tu te jettes par terre, et tu pleures. Très fort. Ça marche. Ça marche à chaque fois, et tu détestes ça.' }, { si: ['!chef:bonney', 'avec:bonney'], texte: 'Tes genoux refusent. Bonney te percute à pleine vitesse, la bouche pleine. Elle te plaque au sol, et fait semblant de pleurer. « Reste PAR TERRE. Je t\'ai déjà vu faire cette tête-là. Tu veux tous nous faire tuer ? »' }, { si: ['!chef:bonney', '!avec:bonney'], texte: 'Tes genoux refusent. Quelqu\'un te percute à pleine vitesse : une fille aux cheveux roses, la bouche pleine. Elle te plaque au sol, et fait semblant de pleurer. « Reste PAR TERRE. Tu veux tous nous faire tuer ? »' }];
  const PASSAGE = [{ fait: 'dragons_vus' }, { paie: 1 }, { scene: 'saba_dragons' }];
  const histoire = {
    camie: [
      { si: ['depart'], dit: ['Vous êtes revenus ! Il a neigé trois fois, sur mon île, depuis. Enfin, il a neigé des bulles. Hachi dit que ça compte.', { si: ['!' + KUMA], texte: 'Votre navire n\'a pas bougé. Quelqu\'un l\'a gardé, tout ce temps. Quelqu\'un de très grand, qui ne parlait pas. Je lui apportais des takoyaki. Il disait merci. Je crois.' }, { si: [KUMA], texte: 'Votre navire n\'a pas bougé. Quelqu\'un l\'a gardé, tout ce temps. Il avait votre taille, et votre bible. Je lui apportais des takoyaki. Il disait merci. Comme vous, quand vous oubliez qu\'on vous regarde.' }] },
      { si: ['dragons_vus'], dit: ['Hein ? Le parc ? On irait au PARC ? Vraiment ? (Elle est déjà partie. Elle revient. Elle avait oublié sa couverture.) Par la navette, à l\'est ! VITE !'] },
      { si: ['revetisseur_su'], dit: ['Le bar de Shakky, c\'est au bosquet 13, au nord ! L\'enseigne dit « L\'Arnaque ». Ce n\'est pas une blague. C\'est vraiment cher.'] },
      { signe: '!', dit: ['Oh, des pirates ! Des GENTILS ? Je suis Camie ! Je suis une sirène ! ... Oups. (Elle remet la couverture sur sa nageoire.) Je suis Camie. Je suis une dame avec une couverture.', 'Vous avez vu le grand mur rouge ? On ne passe pas dessus. On passe DESSOUS ! Par mon île, à dix mille mètres sous la mer. Il suffit de mettre votre navire dans une bulle.', { si: [HACHI], texte: 'Hachi, c\'est TOI ! Alors tu sais ! Il leur faut un VRAI revêtisseur, pas un escroc, sinon on coule. Emmène-les voir Shakky, au bosquet 13 !' }, { si: ['!' + HACHI], texte: 'Il vous faut un revêtisseur. Un VRAI, sinon on coule. Hachi en connaît un, le meilleur du monde. Demandez à Shakky, au bar du bosquet 13 !' }], choix: [oui('Lui remettre sa couverture', { puis: [{ fait: 'revetisseur_su' }] })] },
    ],
    hatchan_stand: [
      { si: ['depart'], dit: ['Nyuuu ! La plaque est chaude ! J\'ai une petite cicatrice, maintenant. Camie trouve que ça fait capitaine. Assieds-toi. Pour toi, c\'est gratuit. Toute la vie.'] },
      { dit: ['Nyuuu ! C\'est toi ! Tu te souviens d\'Arlong Park ? Moi, oui. Tous les soirs. J\'étais du mauvais côté. Alors je cuisine. On ne répare pas tout avec des boulettes. Mais on commence quelque part.', 'Écoute. Ici, je cache mes bras. Les humains n\'aiment pas trop les gens comme nous. Alors, quoi qu\'il arrive aujourd\'hui... ne te mets pas en colère pour moi. D\'accord ?'] },
    ],
    shakky: [
      { si: ['depart'], dit: ['Ils sont tous passés, tu sais. Un par un. Ils demandaient si tu étais là. Je disais non. Ils laissaient un mot, et une ardoise. J\'ai gardé les deux.'] },
      { si: ['marines_battus', '!rayleigh_su', RAY], signe: '!', dit: ['Ils ont des questions plein les yeux, tes jeunes. Ils t\'ont vu, dans cette salle. Quarante hommes par terre, et tu n\'avais pas bougé un doigt. Raconte-leur, Ray. Ils ont bien mérité ça.'], choix: [oui('Leur raconter qui tu étais', { puis: [{ fait: 'rayleigh_su' }, { paie: 1 }, { scene: 'saba_rayleigh' }] })] },
      { si: ['rayleigh_su'], dit: ['Le bosquet 27, par l\'est. Restez dans les racines. Trois jours. ... Un pirate, ça ne prie pas. Alors je fume.'] },
      { si: ['marines_battus'], dit: ['Tu as promis, et tu l\'as fait quand même. (Elle te sert un verre. Il est offert. C\'est très mauvais signe.) Un amiral arrive. Va parler à Ray.'] },
      { si: ['charlos_frappe'], dit: ['(Le bar est fermé. Elle essuie le même verre depuis dix minutes.) J\'ai entendu le coup d\'ici. Va, ils sont encore devant la salle. Je laisse la porte ouverte.'] },
      { si: ['regle_sue'], dit: [{ si: [RAY], texte: 'Les parcs, les bars, les maisons de jeu : tu connais le chemin mieux que moi, Ray.' }, { si: ['!' + RAY], texte: 'Rayleigh ? Les parcs, les bars, les maisons de jeu. S\'il ronfle quelque part, c\'est lui. Il a les cheveux blancs, une cicatrice, et l\'air de ne pas écouter.' }] },
      { signe: '!', dit: [{ si: ['chef:shakuyaku'], texte: '(Elle te regarde. La cape, les bottes, les boucles d\'oreilles. Elle éteint sa cigarette.) Je savais bien que j\'avais été jeune. Je ne savais pas que ça se voyait à ce POINT.' }, '(Elle tord l\'oreille d\'un pirate, d\'une main. De l\'autre, elle te sert.) Lui, il ne voulait pas payer. Toi, c\'est offert. J\'ai lu les journaux. Enies Lobby, hein ? J\'ai failli encadrer la page.', { si: [RAY], texte: 'Six mois, Ray. Et tu rentres avec un équipage. Des jeunes, en plus. Ça te va bien. Trois jours pour revêtir leur navire, alors ? Montre-leur d\'abord l\'archipel. La petite sirène rêve du parc.' }, { si: ['!' + RAY], texte: 'Le revêtisseur s\'appelle Rayleigh. Six mois qu\'il n\'est pas rentré. Il boit, il joue, il dort où il tombe. Cherche du côté du parc : il adore les manèges, et il triche au tir.' }, 'Une seule règle, ici. Quand un Dragon Céleste passe, tu t\'agenouilles. Quoi qu\'il fasse. À n\'importe qui. Tu en touches un, et c\'est un AMIRAL qui débarque. Promets-le-moi.'], choix: [
        oui('« Promis. »', { dit: ['(Elle te regarde longtemps.) Tu mens très mal. C\'est une qualité.'], puis: [{ fait: 'regle_sue' }] }), oui('« Et si je n\'y arrive pas ? »', { dit: ['Alors fais-le bien. Et cours. (Elle souffle sa fumée.) Je savais que tu dirais ça.'], puis: [{ fait: 'regle_sue' }] })] },
    ],
    promeneuse: [{ signe: '!', dit: ['À genoux ! À GENOUX, vite ! Ils arrivent ! (Toute la rue se couche d\'un coup, comme de l\'herbe sous le vent. On n\'entend plus qu\'une chaîne, qui traîne.)'], choix: [oui('S\'agenouiller', { puis: PASSAGE }), oui('Rester debout', { dit: DEBOUT, puis: PASSAGE })] }],
    camie_parc: [{ dit: ['La GRANDE ROUE ! Je la voyais d\'en bas ! À travers l\'eau ! Elle tournait comme une lune ! Prends les billets, au guichet ! Je peux monter sur ton dos ? Avec la couverture, je marche mal.'] }],
    bulleur: [
      { si: ['depart'], dit: ['La petite est revenue, hier. Avec sa couverture. Je lui ai offert un tour. Dix tours. Je ne lui ai pas dit pourquoi.'] },
      { si: ['charlos_frappe'], dit: ['(Il a une bulle au bout de sa perche. Il ne la lâche pas.) Vous l\'avez ramenée. On ne ramène jamais personne, d\'habitude. ... Je crois que je vais dire quelque chose, la prochaine fois.'] },
      { si: ['camie_enlevee'], dit: ['La zone sans loi. Au nord du bosquet 13. Dépêchez-vous. ... Je ne vous ai rien dit.'] },
      { si: ['manege_fini'], signe: '!', dit: ['La petite à la couverture ? Elle était là, sur le banc. Elle attendait sa glace. Deux hommes. Un sac. Trois secondes. ... Je n\'ai rien dit. Ici, personne ne dit jamais rien.', 'Une sirène, ça se vend. Au bosquet 1. Très cher. Ils passent toujours par la zone sans loi. La Marine le sait. (Il regarde ses bulles.) Moi aussi, je le savais.'], choix: [oui('Lâcher les glaces, et courir', { puis: [{ fait: 'camie_enlevee' }] })] },
      { dit: ['Une bulle, monsieur, madame ? On s\'assoit dedans, on pédale, et on flotte ! Ça ne marche qu\'ici. Plus loin, elle éclate. Comme beaucoup de choses.'] },
    ],
    ravisseurs: [{ signe: '!', dit: ['Une sirène ? Quelle sirène ? Nous, on est d\'honnêtes commerçants. On trouve des gens. On les range. On les vend. ... Vous avez du sorbet sur la chemise.', 'Trop tard, de toute façon. Elle passe en dernier. Le clou du spectacle. Vous n\'avez qu\'à lever la main, comme tout le monde. Vous avez de l\'argent, au moins ?'], choix: [oui('Lever la main. Fermée', { puis: [{ combat: 'ravisseurs' }] })] }],
    garde_encan: [{ dit: ['Les armes au vestiaire. ... Les scrupules aussi, il y a de la place. Prochain lot dans cinq minutes. Ne parlez pas aux nobles. Ne les regardez pas non plus.'] }],
    disco: [{ signe: '!', dit: ['Et voici, nobles des cieux, mesdames et messieurs, le DERNIER lot de la journée ! (Le rideau bouge. Derrière, il y a de l\'eau. Quelqu\'un tape contre du verre, de toutes ses forces.)', 'Commençons à... « CINQ CENTS MILLIONS », dit une voix, au premier rang. Elle s\'ennuie déjà. Un grand silence. Personne ne montera. Tu as compté l\'argent du bord. Deux fois.'], choix: [oui('Se lever', { puis: [{ fait: 'charlos_frappe' }, { scene: 'saba_vente' }, { aller: { zone: 'parvis', x: 21, y: 9 } }] })] }],
    charlos: [{ dit: ['(Il parle dans une bulle, pour ne pas respirer ton air.) Père ! La chose me regarde ! Est-ce que je peux la garder ? J\'ai déjà un géant, mais il est cassé.'] }],
    shalria: [{ dit: ['(Elle ne te voit pas. Elle ne fait pas semblant. Elle ne te VOIT pas. Pour elle, il y a un meuble devant elle, et il est mal placé.)'] }],
    rosward: [{ dit: ['Un esclave ne se remplace pas, il se rachète. C\'est ce que je dis toujours à mes enfants. Il faut leur donner des valeurs.'] }],
    kid_fond: [{ dit: ['Regarde-les. Les nobles, les marchands, la Marine à la porte. Et c\'est nous qu\'on appelle des criminels. Au moins, moi, je suis honnête : je suis MAUVAIS.'] }],
    law_fond: [{ dit: ['Tu as fait du bruit, à Enies Lobby. (Il ne tourne pas la tête.) Si tu as l\'intention d\'en faire encore, préviens-moi. J\'aimerais être bien assis.'] }],
    marines: [{ signe: '!', dit: ['Vous êtes CERNÉS ! Vous avez frappé un NOBLE MONDIAL ! L\'amiral est en route ! Rendez-vous, tous les trois !', { si: ['chef:kid'], texte: '« Je m\'en charge. Restez derrière », dit Law. « Ferme-la », dis-tu. Il avance. Tu avances aussi. Plus vite.' }, { si: ['chef:law'], texte: '« Je m\'en charge. Restez derrière », dit Kid. Il ne sait pas à qui il parle. Tu avances. Il avance aussi. Plus vite.' }, { si: ['!chef:kid', '!chef:law'], texte: '« Je m\'en charge », dit Kid. « Restez derrière », dit Law. Personne ne te donne d\'ordre. Tu passes devant. Ils passent devant toi. Vous sortez tous les trois en même temps.' }], choix: [oui('Passer devant, encore', { puis: [{ combat: 'marines' }] })] }],
    kid_parvis: [{ dit: ['Le Nouveau Monde. Là-bas, ceux qui parlent du One Piece, on rit d\'eux. Moi, on a ri une fois. Et TOI, ils rient, quand tu en parles ? ... On se reverra là-bas. Pousse-toi, maintenant.'] }],
    law_parvis: [{ dit: ['Un coup de poing. Dans la figure d\'un Dieu. (Il a presque souri.) On m\'avait dit que tu n\'avais pas toute ta tête. On m\'avait mal renseigné : c\'est pire.'] }],
    rayleigh_bar: [
      { si: ['rayleigh_su'], dit: ['Trois jours. Je déplacerai ton navire, pour qu\'on ne le trouve pas. Cette carte avance toute seule vers moi : suis-la. Et d\'ici là, reste en vie. Ça m\'éviterait de travailler pour rien.'] },
      { signe: '!', dit: ['Ah, te voilà. J\'étais dans la réserve, moi aussi. Je m\'étais vendu. Des dettes de jeu. J\'avais prévu de voler la caisse et de rentrer pour le dîner. Tu m\'as pris de vitesse.', 'Tu te demandes pourquoi ils sont tombés, là-bas, sans que je les touche. Et pourquoi un vieil homme t\'attendait. Assieds-toi. Shakky, la bonne bouteille. Celle qui était au Roi.'], choix: [oui('« Qui êtes-vous ? »', { puis: [{ fait: 'rayleigh_su' }, { paie: 1 }, { scene: 'saba_rayleigh' }] })] },
    ],
    camie_bar: [{ dit: ['(Elle a un collier de moins, et une marque rouge à la place.)', { si: ['!' + RAY], texte: 'Le monsieur aux cheveux blancs l\'a arraché. Avec les mains. Ça a explosé très loin.' }, { si: [RAY], texte: 'Vous l\'avez arraché. Avec les MAINS. Ça a explosé très loin. Vous n\'avez même pas l\'air essoufflé.' }, '... Vous êtes venus. Vous êtes TOUS venus. Ça, je ne l\'oublierai pas.'] }],
    hatchan_bar: [{ dit: ['Nyuuu... Ça va. J\'ai connu pire. Pardon. J\'avais dit : pas de colère pour moi. (Il pleure.) Personne ne s\'était JAMAIS mis en colère pour moi.'] }],
    px4: [{ signe: '!', dit: [{ si: [KUMA], texte: 'Il a ta taille. Il a ta bible. Il a ton visage. Il ne te reconnaît pas. « Cible identifiée », dit ta voix, dans sa bouche. Alors c\'est donc ça, qu\'ils ont fait des mesures.' }, { si: ['!' + KUMA], texte: 'Un homme immense, avec une bible. Tu connais cette ombre. Il était à Thriller Bark. Sauf qu\'il ne dit rien. Il ouvre la bouche, et au fond, il y a de la LUMIÈRE.' }, '« Cible identifiée. » BOUM. L\'arbre, derrière toi, n\'a plus de milieu. Ce n\'est pas un homme. C\'est une machine. Sur sa nuque, il y a écrit : PX-4.', { choeur: 'saba_px', combien: 1 }], choix: [oui('Trouver le bouton', { puis: [{ combat: 'px4' }] })] }],
    kuma_fin: [{ signe: '!', dit: ['(Le vrai. Celui de Thriller Bark. Il enlève un gant. Derrière lui, il y a un amiral, et derrière l\'amiral, il y a toute la Marine.)', '« Si tu partais en voyage... où voudrais-tu aller ? »'], choix: [oui('Se mettre devant les autres', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'saba_adieu' }, { partir: true }] })] }],
    bible: [{ signe: '!', titre: 'Ta bible', dit: ['Elle est tombée pendant le combat. Tu la refermes. L\'amiral va se relever. Il y a des navires tout autour. Tes amis tiennent à peine debout. Tu as déjà compté : ça ne passe pas.', 'Il n\'y a qu\'une façon de les sauver. Tu la connais depuis le début. Ils vont te haïr. Un peu. Le temps de comprendre.'], choix: [oui('Enlever ton gant', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'saba_adieu' }, { partir: true }] })] }],
  };
  const detours = {
    petit_curieux: [
      { si: ['curieux_paye'], dit: ['Je les ai toutes accrochées au-dessus de mon lit. Maman dit que je vais faire des cauchemars. J\'en ai fait un. C\'était GÉNIAL.'] },
      { si: AFFICHES.faits, signe: '?', dit: ['Toutes les cinq ! Et celle de Bonney a une vraie MORSURE ! Je vais les mettre à côté de la tienne ! ... Oui, j\'ai la tienne. Tu ne souris pas, dessus. Enfin si. Tu souris TROP.'], choix: [oui('Signer la tienne', { puis: [{ fait: 'curieux_vu' }, { fait: 'curieux_paye' }, { paie: 3 }] })] },
      { si: ['curieux_vu', ['chef:kid', 'chef:law', 'chef:bonney', 'chef:hawkins', 'chef:apoo']], dit: ['Il m\'en manque cinq ! Dont la TIENNE ! Il y en a une dans chaque bosquet, mais les grands les arrachent ! Si tu trouves la tienne, tu ne la gardes pas, hein ? HEIN ?'] },
      { si: ['curieux_vu'], dit: ['Il m\'en manque cinq ! Kid, Law, Bonney, Hawkins et Apoo ! Il y en a une dans chaque bosquet, mais les grands les arrachent !'] },
      { signe: '?', dit: ['Tu sais qu\'il y a ONZE pirates à plus de cent millions, en ce moment, sur l\'archipel ? ONZE ! D\'habitude, il y en a zéro ! Ils sont tous arrivés la même semaine ! Papa a fermé la boutique !', 'Je collectionne les affiches. Il m\'en manque cinq. Tu me les ramènes ? Je n\'ai pas le droit de quitter le bosquet 41. Les enfants, ici, on ne les laisse pas se promener.'], choix: [oui('Lui rapporter ses affiches', { puis: [{ fait: 'curieux_vu' }] })] },
    ],
    client_bar: [{ si: ['depart'], dit: ['Je suis revenu payer. Avec les intérêts. Et des fleurs. Mon oreille va mieux.'] }, { dit: ['J\'ai demandé un verre d\'eau. Un VERRE D\'EAU. Elle m\'a dit le prix. J\'ai ri. ... Je ne ris plus. Tu n\'aurais pas trois cent mille berrys ?'] }],
    duval: [{ signe: '!', dit: [{ si: ['chef:prince'], texte: 'TOI ! C\'EST TOI ! Le cuisinier ! Des mois que je te CHERCHE ! Regarde ton affiche ! Regarde ce DESSIN ! (Il arrache son masque de fer. En dessous, il y a exactement le dessin.) J\'ai sa TÊTE !' }, { si: ['!avec:prince'], texte: 'HALTE ! Des PIRATES ! Vous le connaissez forcément, ce CUISINIER ! Regardez son affiche ! Regardez ce DESSIN ! (Il arrache son masque de fer. En dessous, il y a exactement le dessin.) J\'ai sa TÊTE !' }, { si: ['!chef:prince', 'avec:prince'], texte: 'HALTE ! C\'est VOUS ! C\'est l\'équipage du cuisinier ! Regardez son affiche ! Regardez ce DESSIN ! (Il arrache son masque de fer. En dessous, il y a exactement le dessin.) J\'ai sa TÊTE !' }, 'La Marine me poursuit ! Les chasseurs de primes me poursuivent ! Ma GRAND-MÈRE a appelé la Marine ! Je n\'ai rien fait, MOI ! Quelqu\'un va PAYER pour ce visage !'], choix: [oui('Payer. En coups de pied', { puis: [{ combat: 'duval' }] })] }],
    duval_beau: [
      { si: ['duval_merci'], dit: ['Appelle-moi Beau. Duval-le-Beau. (Il fait un clin d\'œil. Les deux yeux se ferment. Il reste longtemps comme ça.) Tu as vu ? ... Tu as vu ?'] },
      { signe: '?', dit: ['(Il a pris un coup de pied en pleine figure. Il se relève. Quelque chose a craqué, puis s\'est remis, ailleurs. Il se regarde dans une vitre. Un long silence.)', '... C\'est MOI ? Ce menton ? Ces CILS ? Je suis... je suis BEAU ! Je peux rentrer voir ma grand-mère ! Prends ça ! Prends TOUT ! Et si un jour il faut garder ton navire, je le garderai avec ma VIE !'], choix: [oui('Prendre, avant qu\'il t\'embrasse', { puis: [{ fait: 'duval_merci' }, { paie: 3 }] })] },
    ],
    bonney_table: [{ dit: ['Mmf. Quoi ? Che manche. (Elle finit la pizza. Elle finit l\'assiette. Presque.) Tu regardes mes côtes de porc comme quelqu\'un qui veut mourir. REMETS-MOI ÇA, PATRON !'] }],
    bege_table: [{ dit: ['Regardez-moi cette fille manger. Une honte. (Il coupe sa viande en tout petits carrés.) Un repas, c\'est un ROYAUME. Chacun à sa place. Et moi au bout de la table.'] }],
    drake_ruelle: [{ dit: ['J\'ai porté l\'uniforme, avant. Je sais à quoi ressemble la Marine quand elle se prépare. (Il regarde vers la mer.) Il y a trop de silence. Pars tant que tu peux.'] }],
    moine: [{ dit: ['Ah ah ah ! Que le destin est joueur ! Onze orages, un seul ciel ! Dites-moi, mon enfant : quand la foudre tombera, serez-vous l\'arbre... ou la foudre ?'] }],
    hawkins_banc: [{ si: ['px4_battu'], dit: ['(Il retourne une carte. Il la regarde longtemps.) Probabilité que tu quittes l\'archipel avec tout ton équipage : ... (Il range la carte.) Bonne chance.'] }, { dit: ['(Il retourne une carte, en l\'air. Elle reste en l\'air.) Probabilité que quelqu\'un frappe un Dragon Céleste aujourd\'hui : trente-deux pour cent. ... (Il te regarde.) Quatre-vingt-dix-neuf.'] }],
    apoo_banc: [{ dit: ['TCHAK ! Hé hé ! Tu écoutes ? Tout le monde se bat, là-dedans, en silence, avec les yeux. Moi, j\'attends le REFRAIN. Boum ! Quelqu\'un va le lancer. J\'ai mis mes oreilles.'] }],
    mangrove: [{ titre: 'Un arbre de Sabaody', dit: ['Une mangrove. Les racines boivent la mer, et respirent de la résine. Chaque souffle fait une bulle. Sur l\'écorce, un numéro, grand comme une maison.'] }],
    stand: [{ titre: 'Le stand', dit: ['« TAKOYAKI DE HACHI. Huit bras, huit fois plus vite. » En dessous, plus petit : « Le poulpe n\'est PAS de la famille. »'] }],
    grande_roue: [{ titre: 'La grande roue', dit: ['Des bulles à la place des nacelles. De là-haut, on voit toute la mer. Et d\'en bas, sous l\'eau, il paraît qu\'on voit la roue.'] }],
    manege: [{ titre: 'Les tasses qui tournent', dit: ['Six tasses, une théière, et un enfant qui refuse de descendre. Il en est à son quarantième tour. Il est vert, et très heureux.'] }],
    banc_vide: [{ si: ['depart'], titre: 'Un banc', dit: ['Quelqu\'un y a gravé, avec un coquillage : « Camie. Dix tours. »'] }, { titre: 'Un banc', dit: ['Une couverture, par terre. Deux glaces qui fondent. Il n\'y a plus personne.'] }],
    registre_ventes: [{ titre: 'Le registre', dit: ['Des numéros, des prix. Pas un seul nom. Tu tournes les pages. Il y en a beaucoup. Tu le jettes dans le trou du plafond. On entend un plouf, très loin. C\'est peu. C\'est déjà ça.'] }],
    traces: [{ titre: 'Des traces', dit: ['Dans l\'herbe, une empreinte. Une patte, ronde, avec des coussinets, grande comme une barque. Il y en a une par personne. Tu les comptes. Tu les connais par cœur.'] }],
  };

  return {
    lieux: { bosquet13, sans_loi, parc, parvis, racines, bar, vente }, gens, scenes: { ...AFFICHES.scenes, ...histoire, ...detours }, objets: {},
    acquis: ['revetisseur_su', 'regle_sue', 'dragons_vus', 'manege_fini', 'camie_enlevee', 'ravisseurs_battus', 'charlos_frappe', 'marines_battus', 'rayleigh_su', 'px4_battu', 'duval_battu'],
    fete: { si: ['depart'], genre: 'plumes' }, embleme: { genre: 'chose', modele: 'mangrove_geante', x: 18, y: 3, l: 5, p: 3 },
    chemins: [
      { de: 'ile', a: 'bosquet13', porte: { x: 21, y: 6, modele: 'portail_racines', invite: 'Aller au bosquet 13' }, sortie: { x: 19, y: 25, sens: 'sud', l: 4 } },
      { de: 'ile', a: 'parc', porte: { x: 35, y: 13, modele: 'navette_bulle', invite: 'Prendre la navette du parc', serrure: [['dragons_vus', APRES]], ferme: 'La navette du parc. Camie la regarde passer, chaque fois. Elle n\'ose rien demander. Fais d\'abord un tour au bosquet 13.' }, sortie: { x: 0, y: 12, sens: 'ouest', l: 4 } },
      { de: 'bosquet13', a: 'sans_loi', porte: { x: 20, y: 5, modele: 'portail_racines', invite: 'Entrer dans la zone sans loi', serrure: [['regle_sue', APRES]], ferme: 'Le pont vers la zone sans loi. Il manque des planches. Et des gens. Parle d\'abord à la patronne du bar.' }, sortie: { x: 21, y: 27, sens: 'sud', l: 4 } },
      { de: 'bosquet13', a: 'racines', porte: { x: 35, y: 11, modele: 'portail_racines', invite: 'Suivre la carte de Rayleigh', serrure: [['rayleigh_su', APRES]], ferme: 'Des racines à perte de vue, jusqu\'au bosquet 27. On s\'y perdrait trois jours.' }, sortie: { x: 0, y: 11, sens: 'ouest', l: 3 } },
      { de: 'sans_loi', a: 'parvis', porte: { x: 22, y: 5, modele: 'portail_racines', invite: 'Aller au bosquet 1', serrure: [['ravisseurs_battus', APRES]], ferme: 'Un pont gardé, vers le bosquet 1. « Sur invitation », dit la pancarte. Tu n\'as pas d\'invitation. Pas encore.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 4 } },
    ],
    choses: [{ cle: 'camie', genre: 'pnj', x: 22, y: 18, sens: 1, si: [['!dragons_vus', 'depart']], gens: 'camie' }, { cle: 'hatchan_stand', genre: 'pnj', x: 29, y: 18, sens: -1, si: ['!avec:hatchan', ['!charlos_frappe', 'depart']], gens: 'hatchan_stand' }, ...AFFICHES.dans('ile')],
    histoire: {
      nom: 'Là où tout s\'arrête', bilan: 'Tu as frappé un dieu, tenu tête à la lumière, et tu as perdu tout le monde. Pour l\'instant.', etapes: [
        { fin: ['revetisseur_su'], texte: 'Une fille avec une couverture te fait signe, près du stand.', ou: 'camie' }, { fin: ['regle_sue'], texte: 'Le bar de Shakky est au bosquet 13, au nord.', ou: 'shakky' }, { fin: ['dragons_vus'], texte: 'Dehors, la rue s\'est tue d\'un coup.', ou: 'promeneuse' },
        { fin: ['manege_fini'], texte: 'Camie rêve du parc. Prends la navette, au bosquet 41, puis deux billets.', ou: 'guichet' }, { fin: ['camie_enlevee'], texte: 'Le banc est vide. Le marchand de bulles a tout vu.', ou: 'bulleur' }, { fin: ['ravisseurs_battus'], texte: 'Les ravisseurs passent par la zone sans loi, au nord du bosquet 13.', ou: 'ravisseurs' },
        { fin: ['charlos_frappe'], texte: 'Camie est à la salle des ventes, au bosquet 1.', ou: 'disco' }, { fin: ['marines_battus'], texte: 'La Marine encercle la salle. Les autres capitaines sont déjà dehors.', ou: 'marines' }, { fin: ['rayleigh_su'], texte: 'Retourne au bar de Shakky. Quelqu\'un t\'y attend.', ou: [[RAY, 'rayleigh_bar'], ['rayleigh_su', 'shakky']] },
        { fin: ['px4_battu'], texte: 'Cache-toi trois jours dans les racines du bosquet 27, à l\'est du bar.', ou: 'px4' }, { fin: [APRES], texte: 'Une lumière descend entre les arbres. Tiens bon.', ou: 'G1' }, { fin: ['depart'], texte: 'Tout le monde est encore là. Quelqu\'un referme une bible.', ou: [[KUMA, 'kuma_fin'], ['depart', 'bible']] },
      ],
    },
    quetes: [
      { cle: 'affiches', nom: 'Onze têtes à cent millions', si: ['curieux_vu'], etapes: [{ fin: AFFICHES.faits, texte: 'Une affiche par bosquet : 41, 13, 24, le parc, et le 1. {n} sur 5.', ou: AFFICHES.faits.map((f, i) => [f, 'affiche_sn_' + (i + 1)]) }, { fin: ['curieux_paye'], texte: 'Rapporte les affiches au gamin du bosquet 41.', ou: 'petit_curieux' }], bilan: 'Cinq cauchemars au-dessus d\'un petit lit. Le tien est au milieu.' },
      { cle: 'visage', nom: 'Le visage d\'un autre', si: ['duval_battu'], etapes: [{ fin: ['duval_merci'], texte: 'Duval se regarde dans une vitre. Il a l\'air ému.', ou: 'duval_beau' }], bilan: 'Il est beau. Il l\'a dit à tout l\'archipel.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_AMBRELUNE;
