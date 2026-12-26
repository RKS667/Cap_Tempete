// Enies Lobby : la grande place et son juge a trois tetes, le toit du tribunal, la tour de la Justice, le pont de l'Hesitation, et la greve ou l'on construit un navire.
// Oimo, Kashii, Baskerville, le CP9, Spandam et le vieux Merry viennent du manga ; les paroles et les deux petites quetes sont de nous.
var BOURG_CITADELLE = (function (PLUME, PRIME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Robin, Franky et Usopp manquent a l'appel, sauf quand l'un d'eux tient la barre. Le CP9 aussi peut la tenir : quelqu'un d'autre garde alors sa clef.
  const AVANT = '!ile:citadelle', APRES = 'ile:citadelle', USOPP = 'chef:usopp', ROBIN = 'chef:robin', FRANKY = 'chef:franky';

  const PAGES = semer('page', { modele: 'page_ohara', invite: 'Ramasser la page', titre: 'Une page brûlée', son: 'cristal' }, [
    { zone: 'place', x: 8, y: 20, si: ['garde_vu'], plus: { teinte: 0 }, dit: 'Une page roussie, cachée sous une pierre. Des étoiles, des noms d\'étoiles, et dans la marge, une écriture d\'enfant : « Celle-là, c\'est la mienne. »' },
    { zone: 'toit', x: 6, y: 15, si: ['garde_vu'], plus: { teinte: 1 }, dit: 'Une page coincée entre deux tuiles. Le dessin d\'un arbre immense, avec des portes et des fenêtres. Quelqu\'un a compté les étagères, et s\'est arrêté à neuf mille.' },
    { zone: 'tour', x: 3, y: 8, si: ['garde_vu'], plus: { teinte: 2 }, dit: 'Une page pliée en quatre, derrière une plinthe. Une seule phrase a survécu au feu : « Ce qu\'on interdit de lire finit toujours par se savoir. »' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'citadelle', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  // Ici, la mer tombe : tout autour, ce n'est plus de l'eau, c'est sa fumee.
  const CHUTE = { eau: ['#b8d4e8', '#d4e8f4', '#f0f8fc', '#ffffff'], bord: '#ffffff', loin: '#dcecf6' }, SOLS = { nu: ['dalle', ['#b4b0a4', '#ccc8ba', '#e2ded0', '#f6f2e6']], herbe: ['herbe', ['#4c7c44', '#649850', '#8cb868', '#b8d488', '#e0f0ac']], terre: ['dalle', ['#9c9c9c', '#b6b6b4', '#cececa', '#e8e8e2']], dalle: ['dalle', ['#a8a8ac', '#c0c0c2', '#d8d8d8', '#f0f0ee']], crete: ['roche', ['#8c8c90', '#a8a8aa', '#c6c6c4', '#e6e6e0']] };
  const MIDI = { soleil: ['#fff6dc', 3.1, [-4, 9, 3]], ciel: ['#dcecfa', '#a09c94', 1.6], voute: ['#2c84d8', '#64b0ec', '#b4dcf6', '#f4faff'], brume: ['#dcecf4', 28, 62], air: ['#ffffff', 'poussiere', 40] }, FEU = { soleil: ['#ffc48c', 2.4, [-5, 7, 3]], ciel: ['#e8b894', '#5c4440', 1.3], voute: ['#5c4458', '#94606c', '#d0907c', '#f0c4a0'], brume: ['#c09078', 22, 52], air: ['#ffa05c', 'braise', 80] };
  const place = {
    nom: 'La grande place', sous: 'Personne n\'a jamais été acquitté ici. Personne', biome: 'ruines', semis: 'rempart', taille: [44, 28], graine: 82, teintes: { ...CHUTE, ...MIDI, sols: SOLS },
    eclaircie: { si: [APRES], teintes: FEU },
    traits: [['terre', 22, 14, 20.4, 12, 0.2], ['boite', 4, 9, 36, 14, '_'], ['boite', 19, 22, 6, 6, '_'], ['boite', 3, 13, 3, 4], ['enclos', 33, 17, 6, 5, 35], ['pre', 8, 12, 2.4, 1.4], ['pre', 36, 12, 2.4, 1.4], ['pre', 12, 19, 2, 1.4], ['rocaille', 22, 16, 15, 7, 0.03]],
    batiments: [{ cle: 'tribunal', modele: 'tribunal', x: 17, y: 5, l: 9, p: 3, porte: 4, dans: 'greffe', si: ['juge_battu'], ferme: 'La porte du tribunal. Fermée. Un écriteau : « Audience dans cinq minutes. Coupable dans six. »' }, maison('caserne_a', 8, 6, 5, 0, { type: 'cloche', ferme: 'Une caserne. À travers la porte : « On est dix mille, et EUX, ils sont combien ? ... Combien ? ... Alors pourquoi on COURT ? »' }), maison('caserne_b', 30, 6, 5, 1, { type: 'chope', ferme: 'La cantine. Le menu du jour est écrit à la craie : « Justice de bœuf ». En dessous : « Encore ? »' })],
    choses: [
      chose('balance', 'balance_juge', 14, 14, 'Regarder la balance'), adversaire('juge', 21, 11, { troupe: ['hache', 'hache', 'arbalete'], noms: ['Baskerville de gauche', 'Baskerville du milieu', 'Baskerville de droite'], gagne: ['juge_battu'], sens: -1, si: ['!juge_battu', AVANT] }),
      { cle: 'zambai_place', genre: 'pnj', x: 26, y: 19, sens: -1, gens: 'zambai_place' }, { cle: 'mozu', genre: 'pnj', x: 17, y: 20, sens: 1, si: [AVANT], gens: 'mozu' }, { cle: 'paulie_place', genre: 'pnj', x: 30, y: 13, sens: -1, si: [AVANT, '!chef:paulie'], gens: 'paulie_place' },
      ...PAGES.dans('place'), coffre('coffre_place7', 35, 18), barre('grille_place', 'grille', 35, 21),
    ],
    meubles: [{ meuble: 'colonne', x: 15, y: 10 }, { meuble: 'colonne', x: 27, y: 10, teinte: 1 }, { meuble: 'canon', x: 11, y: 10 }, { meuble: 'canon', x: 32, y: 10 }, { meuble: 'caisses', x: 38, y: 15 }, { meuble: 'barriere', x: 24, y: 16, l: 2 }],
  };
  const toit = {
    nom: 'Le toit du tribunal', sous: 'En face, une tour. Entre les deux, plus rien', biome: 'ruines', semis: 'rempart', taille: [38, 26], graine: 91, teintes: { ...CHUTE, ...MIDI, sols: SOLS },
    eclaircie: { si: ['drapeau'], traits: [['boite', 18, 7, 3, 6, '_']], teintes: { ...MIDI, soleil: ['#ffe4b0', 3, [-6, 7, 3]], brume: ['#f4dcc0', 26, 58], air: ['#ffb060', 'braise', 50] } },
    traits: [['boite', 4, 12, 30, 11, '_'], ['boite', 11, 2, 16, 6, '_'], ['boite', 17, 7, 4, 6, '~'], ['boite', 0, 16, 5, 3, '_'], ['boite', 7, 14, 3, 1, '^'], ['boite', 28, 14, 3, 1, '^'], ['boite', 28, 20, 3, 1, '^'], ['boite', 7, 20, 3, 1, '^']],
    batiments: [{ cle: 'tour', modele: 'tour_justice', x: 15, y: 3, l: 9, p: 3, porte: 4, dans: 'tour' }],
    choses: [
      chose('balcon', 'garde_toit', 19, 13, 'Regarder la tour d\'en face', { si: ['blueno_battu', '!drapeau', AVANT], fige: true }), chose('pont_leve', 'pont_leve', 18, 11, 'Regarder le pont-levis', { l: 3, plat: true, decor: true, si: ['!drapeau'] }), chose('hampe', 'drapeau_mondial', 25, 6, 'Regarder le drapeau', { decor: true, si: ['!drapeau'] }), chose('hampe_nue', 'drapeau_mondial', 25, 6, 'Regarder la hampe', { teinte: 1, si: ['drapeau'] }),
      adversaire('blueno_toit', 21, 16, { troupe: ['blueno:apogee'], noms: ['Blueno, CP9'], gagne: ['blueno_battu'], sens: -1, si: ['!blueno_battu', AVANT, '!chef:blueno'] }), adversaire('huissiers', 21, 16, { troupe: ['marine_sabreur', 'marine_sabreur', 'marine_recrue'], noms: ['Huissier en chef', 'Huissier', 'Greffier armé'], gagne: ['blueno_battu'], sens: -1, si: ['!blueno_battu', AVANT, 'chef:blueno'] }),
      { cle: 'sogeking', genre: 'pnj', x: 14, y: 17, sens: 1, si: ['blueno_battu', AVANT, '!' + USOPP], gens: 'sogeking' }, ...PAGES.dans('toit'), coffre('coffre_toit7', 32, 21),
    ],
    meubles: [{ meuble: 'colonne', x: 5, y: 13 }, { meuble: 'colonne', x: 32, y: 13, teinte: 1 }, { meuble: 'canon', x: 31, y: 16 }, { meuble: 'caisses', x: 12, y: 21 }],
  };
  const pont = {
    nom: 'Le pont de l\'Hésitation', sous: 'On s\'y arrête une dernière fois. C\'est tout ce qu\'on y a le droit de faire', biome: 'ruines', semis: 'rempart', taille: [48, 24], graine: 104, poses: { G: [35, 11], B: [38, 9] }, plus: { G1: { si: [['clefs', APRES]] } },
    teintes: { eau: ['#1c5890', '#2c7cb8', '#5cb0dc', '#e8f8ff'], bord: '#ffffff', loin: '#6cacd0', ...FEU, sols: SOLS }, eclaircie: { si: [APRES], teintes: { ...MIDI, voute: ['#3c94dc', '#7cc0ec', '#d0e8f4', '#fff4dc'], brume: ['#e4ecec', 26, 60], air: ['#ffffff', 'poussiere', 60] } },
    traits: [['boite', 1, 9, 45, 5, '_'], ['boite', 30, 7, 12, 9, '_'], ['boite', 3, 7, 7, 9, '_'], ['boite', 21, 14, 3, 3, '_']],
    epreuve: { fait: 'pont_passe', si: ['souterrain', AVANT], genre: 'souffles', nom: 'Le Buster Call', but: 'chaine', abri: [8, 11], jet: 'braise', periode: 3300, gronde: 900, jaillit: 1500, bouches: [[12, 9, 3, 5, 300], [18, 9, 3, 5, 1500], [24, 9, 3, 5, 2700]], chute: 'seisme', son: 'canon', mot: 'Le boulet tombe exactement là où tu étais. Dix navires, et ils visent TOUS le même pont.', consigne: 'Quand la pierre rougeoie, recule', bravo: 'Tu attrapes la chaîne des deux mains. Au bout, quelqu\'un tire. Tu tires plus fort. Le pont tremble. Toi, non.', puis: [{ paie: 1 }, { gain: { ecus: 180, xp: 160 } }] },
    choses: [
      { cle: 'chaine', genre: 'chose', modele: 'chaine_granit', x: 30, y: 11, jeu: true, invite: 'Attraper la chaîne' }, { cle: 'robin_pont', scene: 'robin', genre: 'pnj', x: 32, y: 11, sens: -1, si: ['pont_passe', '!clefs', AVANT, '!' + ROBIN], gens: 'robin' }, { cle: 'franky_pont', genre: 'pnj', x: 32, y: 11, sens: -1, si: ['pont_passe', '!clefs', AVANT, ROBIN], gens: 'franky_pont' },
      chose('porte_justice', 'porte_justice', 38, 5, 'Regarder la porte', { l: 8, p: 2, fige: true, acces: { dx: 2, dy: 2 } }), chose('navire_a', 'navire_buster', 8, 21, 'Regarder les navires', { l: 6, p: 2, plat: true, decor: true, si: [AVANT] }), chose('navire_b', 'navire_buster', 29, 21, 'Regarder les navires', { l: 6, p: 2, plat: true, decor: true, si: [AVANT] }), chose('navire_c', 'navire_buster', 13, 3, 'Regarder les navires', { l: 6, p: 2, plat: true, decor: true, si: [AVANT] }),
      chose('merry_pont', 'merry', 14, 16, 'Regarder le Merry', { l: 6, p: 2, plat: true, acces: { dx: 7, dy: 0 }, si: [APRES, '!depart'] }), coffre('coffre_pont7', 4, 14),
    ],
    meubles: [{ meuble: 'lampadaire', x: 10, y: 9 }, { meuble: 'lampadaire', x: 28, y: 13 }, { meuble: 'colonne', x: 31, y: 7 }, { meuble: 'colonne', x: 31, y: 15, teinte: 1 }],
  };
  const greve = {
    nom: 'La grève de la Ferraille', sous: 'Water Seven, cinq jours plus tard. Quelqu\'un tape du marteau en chantant', biome: 'plage', semis: 'lagune', taille: [42, 27], graine: 117, fete: { si: ['depart'], genre: 'confettis' },
    teintes: { eau: ['#1c62a8', '#2c86cc', '#64bce8', '#e8f8ff'], bord: '#f4fcff', loin: '#7cbce0', sols: { nu: ['sable', ['#c8ac84', '#dcc29c', '#ecd8b6', '#faeed4']], herbe: ['herbe', ['#3c7c54', '#549c60', '#7cbc70', '#acd88c', '#dcf0b4']], terre: ['terre', ['#8c6c54', '#a68468', '#c09e80', '#d8ba9c']] }, soleil: ['#fff2d4', 3, [-4, 9, 3]], ciel: ['#d4ecff', '#a49c90', 1.6], voute: ['#1c6cc4', '#4ca0e0', '#a0d4f4', '#f0f8ff'], brume: ['#d8ecf4', 28, 62], air: ['#ffffff', 'poussiere', 40] },
    traits: [['terre', 21, 12, 19, 10, 0.35], ['mont', 21, 1.6, 15, 1.8], ['boite', 8, 6, 26, 9], ['boite', 0, 11, 6, 3], ['boite', 11, 17, 18, 9, '~'], ['quai', 28, 15, 3, 5], ['sentier', 1, 12, 14, 12, 29, 13], ['pre', 34, 12, 3, 2], ['bois', 34, 8, 6, 5, 0.24], ['bois', 8, 7, 6, 3, 0.2]],
    batiments: [maison('cabane7', 9, 5, 5, 2, { type: 'marteau', ferme: 'L\'atelier. Des plans partout, du sol au plafond. Sur la porte : « DÉFENSE D\'ENTRER. SURPRISE. SUPER SURPRISE. »' })],
    choses: [
      chose('bache', 'sunny_bache', 17, 21, 'Regarder sous la bâche', { l: 8, p: 3, plat: true, acces: { dx: 4, dy: -7 }, si: ['!sunny_vu'], fige: true }), chose('sunny', 'sunny_quai', 17, 21, 'Regarder le Thousand Sunny', { l: 8, p: 3, plat: true, acces: { dx: 4, dy: -7 }, si: ['sunny_vu'] }),
      { cle: 'franky_greve', scene: 'franky_pont', genre: 'pnj', x: 23, y: 12, sens: -1, si: ['!' + FRANKY, '!depart'], gens: 'franky_pont' }, { cle: 'iceburg_greve', genre: 'pnj', x: 23, y: 12, sens: -1, si: [FRANKY, '!chef:iceburg', '!depart'], gens: 'iceburg_greve' },
      { cle: 'usopp_greve', genre: 'pnj', x: 32, y: 11, sens: -1, si: ['sunny_vu', '!depart', '!' + USOPP], gens: 'usopp_greve' }, { cle: 'kokoro_greve', genre: 'pnj', x: 32, y: 11, sens: -1, si: ['sunny_vu', '!depart', USOPP], gens: 'kokoro' },
      { cle: 'crieur', genre: 'pnj', x: 14, y: 10, sens: 1, gens: 'crieur' }, coffre('coffre_greve', 34, 14),
    ],
    meubles: [{ meuble: 'tas_ferraille', x: 16, y: 8, l: 2 }, { meuble: 'tas_ferraille', x: 26, y: 8, l: 2, teinte: 1 }, { meuble: 'tas_planches', x: 19, y: 10, l: 2 }, { meuble: 'etabli', x: 27, y: 11, l: 2 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const greffe = {
    nom: 'Le greffe', sous: 'Dix mille dossiers. Un seul tampon', biome: 'ruines', interieur: 'maison', tapis: [{ x: 5, y: 3, l: 3, p: 5, teinte: 0 }],
    tons: { plancher: ['#787c84', '#949aa0', '#b0b6ba', '#d0d4d6'], tapis: ['#24447c', '#3860a0', '#6088c4', '#a0bce4'], murs: { haut: '#e0dccc', clair: '#f4f0e2', bas: ['#5c4430', '#7c5e44', '#9c7c5c', '#bc9c7c'] } },
    plan: ['E..W...W..E..', '.............', '.............', '..b.......b..', '.............', 'E.........E..', '.............', 'p...........1', '.............'], legende: { b: ['bureau', 2, 1, {}], 1: { genre: 'coffre', cle: 'coffre_greffe' } },
    choses: [{ cle: 'vieux_garde', genre: 'pnj', x: 4, y: 5, sens: 1, gens: 'vieux_garde' }, chose('encrier', 'encrier', 9, 5, 'Prendre l\'encrier', { si: ['lettre_vue'] })],
  };
  const tour = {
    nom: 'La tour de la Justice', sous: 'Cinq agents, cinq clefs. Une seule est la bonne', biome: 'ruines', interieur: 'maison', tapis: [{ x: 7, y: 3, l: 4, p: 6, teinte: 0 }],
    tons: { plancher: ['#8c8894', '#a8a4ae', '#c4c0c8', '#e2e0e4'], tapis: ['#7c2430', '#a43c44', '#c86460', '#e8a090'], murs: { haut: '#e8e4ec', clair: '#fcfaff', bas: ['#3c4c6c', '#546888', '#7488a8', '#a0b0c8'] } },
    plan: ['E..W...W...W..E..', '.................', '.................', '.................', '.................', '.................', '.................', '.................', '.................', 'p...............1', '.................'], legende: { 1: { genre: 'coffre', cle: 'coffre_tour7' } },
    choses: [
      adversaire('kalifa_tour', 4, 4, { troupe: ['kalifa:apogee', 'marine_recrue'], noms: ['Kalifa, CP9', 'Garde trempé de savon'], gagne: ['clef_bain'], sens: 1, si: ['!clef_bain', AVANT, '!chef:kalifa'] }), adversaire('lessive', 4, 4, { troupe: ['marine_sabreur', 'marine_recrue', 'marine_recrue'], noms: ['Remplaçant du CP9', 'Garde trempé de savon', 'Garde trempé de savon'], gagne: ['clef_bain'], sens: 1, si: ['!clef_bain', AVANT, 'chef:kalifa'] }),
      adversaire('kaku_tour', 13, 4, { troupe: ['kaku:girafe', 'hache'], noms: ['Kaku, girafe', 'Jabra, loup'], gagne: ['clef_girafe'], sens: -1, si: ['!clef_girafe', AVANT, '!chef:kaku'] }), adversaire('jabra', 13, 4, { troupe: ['hache', 'marine_sabreur', 'marine_sabreur'], noms: ['Jabra, loup', 'Garde de la tour', 'Garde de la tour'], gagne: ['clef_girafe'], sens: -1, si: ['!clef_girafe', AVANT, 'chef:kaku'] }),
      adversaire('kumadori', 9, 2, { troupe: ['arbalete', 'hache'], noms: ['Kumadori, CP9', 'Fukurou, CP9'], gagne: ['clef_rideau'], sens: -1, si: ['!clef_rideau', AVANT] }),
      { cle: 'chimney_tour', scene: 'chimney', genre: 'pnj', x: 12, y: 8, sens: -1, si: ['clef_bain', 'clef_girafe', 'clef_rideau', AVANT], gens: 'chimney' }, { cle: 'gonbe_tour', scene: 'gonbe', genre: 'pnj', x: 13, y: 8, sens: -1, si: ['clef_bain', 'clef_girafe', 'clef_rideau', AVANT], gens: 'gonbe' }, ...PAGES.dans('tour'),
    ],
  };

  const gens = {
    garnison: { nom: 'Lieutenant de garde', id: 'v_garde_enies' }, juge: { nom: 'Baskerville, juge', id: 'v_baskerville' }, zambai_place: { nom: 'Zambai', id: 'v_zambai' }, mozu: { nom: 'Mozu, sœur au carré', id: 'v_mozu' }, paulie_place: { nom: 'Paulie', id: 'paulie' }, blueno_toit: { nom: 'Blueno', id: 'blueno' }, huissiers: { nom: 'Huissier en chef', id: 'v_garde_enies' }, sogeking: { nom: 'Sogeking', id: 'usopp_sogeking' },
    kalifa_tour: { nom: 'Kalifa', id: 'kalifa' }, lessive: { nom: 'Remplaçant du CP9', id: 'v_garde_enies' }, kaku_tour: { nom: 'Kaku', id: 'kaku_cp9' }, jabra: { nom: 'Jabra', id: 'v_jabra' }, kumadori: { nom: 'Kumadori', id: 'v_kumadori' }, fukurou: { nom: 'Fukurou', id: 'v_fukurou' }, robin: { nom: 'Robin', id: 'robin' }, franky_pont: { nom: 'Franky', id: 'franky' },
    vieux_garde: { nom: 'Un vieux garde', id: 'v_garde_enies' }, usopp_greve: { nom: 'Usopp', id: 'usopp' }, iceburg_greve: { nom: 'Iceburg', id: 'iceburg' }, crieur: { nom: 'Un gamin du port', id: 'v_mousse_quai' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    garnison: [{ signe: '!', dit: ['HALTE ! Vous êtes sur une île du GOUVERNEMENT ! Elle est imprenable ! Personne n\'est entré ici en huit cents ans !', '... Vous êtes entrés en TRAIN ? Par-dessus le mur ? (Il regarde le trou. Il regarde le train.) Ça ne compte pas. Ce n\'est pas une PORTE.', { choeur: 'enies_porte', combien: 1 }], choix: [oui('Compter quand même', { puis: [{ combat: 'garnison' }] })] }],
    oimo: [
      { si: ['ile:citadelle'], dit: ['Oimo rentre à la maison ! Cinquante ans ! Ma femme va me tuer ! (Il rit si fort que trois drapeaux tombent.)'] },
      { si: ['porte_ouverte'], dit: ['Oimo a pleuré. Oimo s\'est mouché dans un drapeau. Maintenant, Oimo tient la porte. OUVERTE.'] },
      { si: ['garnison_battue'], signe: '!', dit: ['Oimo garde la porte. Kashii aussi. Encore cinquante ans, et ils libèrent nos deux capitaines. C\'est la promesse. Dorry et Broggy, les plus grands guerriers d\'Elbaf.',
        { si: ['!chef:dorry', '!chef:broggy'], texte: 'Dorry et Broggy ? Tu les connais. Tu as bu avec eux. Ils ne sont prisonniers de personne : ils se battent sur une île, depuis cent ans, pour une histoire dont ils ont oublié le début.' }, { si: [['chef:dorry', 'chef:broggy']], texte: 'Il te regarde. Il plisse les yeux. Il lâche sa massue. Le sol saute. « Ca... CAPITAINE ? Vous n\'êtes pas... on nous a dit que... CINQUANTE ANS ! »' }],
        choix: [oui('Lui dire la vérité', { dit: ['... Ils sont libres ? Ils ont TOUJOURS été libres ? (Les deux géants se regardent. Une larme tombe. Elle remplit un seau.)', 'KASHII. ON S\'EST FAIT AVOIR. (Il se retourne. Il pose les deux mains sur la porte. En fer. Haute comme dix maisons.) On ouvre.'], puis: [{ fait: 'porte_ouverte' }, { paie: 1 }] })] },
      { dit: ['On ne passe pas. (Une voix, très haut. Tu ne vois que des bottes.) Oimo garde la porte. Il a promis.'] },
    ],
    kashii: [
      { si: ['lettre_finie'], dit: ['Kashii a mis la lettre dans son casque. Kashii la donnera en main propre. Il a la main propre. Il l\'a lavée exprès.'] },
      { si: ['encre'], signe: '?', dit: ['L\'encre ! Bon. Kashii dicte, toi tu écris. Les plumes, ça casse dans ses doigts. « Chers capitaines. » Non. Trop froid. Comment on commence ?'], choix: [
        oui('« On arrive. Mettez deux couverts. »', { dit: ['DEUX COUVERTS ! Oui ! Ils vont comprendre ! (Il pleure dans son bouclier.) Signé : Kashii. Et Oimo. Il ne sait pas écrire son nom, mais il a dessiné un poisson.'], puis: [{ fait: 'lettre_finie' }, { paie: 2 }] }), oui('« Cinquante ans de retard. Pardon. »', { dit: ['Oui. C\'est mieux. C\'est vrai, et c\'est court. (Il plie la feuille en huit. Entre ses doigts, on dirait un confetti.)'], puis: [{ fait: 'lettre_finie' }, { paie: 2 }] })] },
      { si: ['porte_ouverte', '!lettre_vue'], signe: '?', dit: ['Kashii voudrait écrire aux capitaines. Leur dire qu\'on rentre. Mais Kashii n\'a pas d\'encre. Dans le tribunal, ils en ont plein. Ils écrivent « coupable » toute la journée.'], choix: [oui('Rapporter de l\'encre', { puis: [{ fait: 'lettre_vue' }] })] },
      { si: ['lettre_vue', '!lettre_finie'], dit: ['L\'encre est dans le tribunal. Un petit pot. Enfin, petit pour toi. Pour Kashii, c\'est une poussière.'] }, { dit: ['Kashii ne parle pas. Kashii garde. ... Tu as à manger ?'] },
    ],
    encrier: [{ titre: 'L\'encrier du juge', dit: ['Un pot d\'encre noire, presque vide. Le pot d\'encre ROUGE, à côté, celui qui sert à écrire « acquitté », est plein. Il n\'a jamais été ouvert.'], puis: [{ fait: 'encre' }], son: 'cristal' }],
    zambai_place: [{ si: [APRES], dit: ['On a tenu ! Soixante contre dix mille ! ... Bon, il y avait deux géants avec nous. Et trois charpentiers. Mais on a TENU !'] }, { dit: ['Avancez ! On tient la place ! Le premier qui recule paie sa tournée !', 'Je n\'ai jamais eu aussi peur de ma vie. (Il sourit jusqu\'aux oreilles.)', { si: ['!' + FRANKY], texte: 'Si le grand frère nous voyait...' }, { si: [FRANKY], texte: 'Tu nous vois, grand frère ? DIS QUE TU NOUS VOIS !' }] }],
    mozu: [{ dit: ['Trois têtes, et pas une seule qui ait une bonne idée. Le juge, là-bas. Les trois veulent te condamner. Elles se disputent sur la peine.'] }],
    paulie_place: [{ si: ['chef:lucci'], dit: ['J\'ai une corde pour chacun de ces cinq-là. (Il te regarde. Il regarde ton chapeau.) Il y en a un qui a ta tête. Fais-moi signe, quand je le tiendrai. Je ne voudrais pas me tromper. ... Enfin, pas trop.'] }, { si: ['chef:kaku'], dit: ['Lucci. Kalifa. J\'ai une corde pour chacun. Pour toi aussi, Kaku, j\'en avais tressé une. Je l\'ai gardée. On ne sait jamais. (Il sourit presque.) Passe devant, idiot.'] }, { dit: ['Lucci. Kaku. J\'ai une corde pour chacun. Si tu les trouves avant moi... (Il tire sur son cigare. Il est éteint.) Demande-leur s\'il y a eu UN jour, un seul, où ils ne faisaient pas semblant.'] }],
    juge: [{ signe: '!', dit: ['COUPABLE ! (dit la tête de gauche.) Coupable de QUOI ? (dit celle de droite.) On verra APRÈS ! (dit celle du milieu.) La cour est d\'accord avec elle-même !', 'Vous avez droit à un avocat. Il est coupable aussi. L\'audience est levée !'], choix: [oui('Faire appel', { puis: [{ combat: 'juge' }] })] }],
    balance: [{ titre: 'La balance de la Justice', dit: ['Elle penche. Tu enlèves le poids de gauche : elle penche encore. Quelqu\'un l\'a clouée.'] }],
    blueno_toit: [{ signe: '!', dit: ['Il sort d\'une porte. Il n\'y avait que du ciel, à cet endroit-là. « Vous êtes sur un toit. En bas, dix mille gardes. En face, le vide. Il est l\'heure de fermer. »', { choeur: 'enies_toit', combien: 1 }], choix: [oui('Commander une dernière tournée', { puis: [{ combat: 'blueno_toit' }] })] }],
    huissiers: [{ signe: '!', dit: ['Vous êtes... Blueno ? L\'agent Blueno ? Mais alors, vous êtes de notre... Non ? Pas du tout ? Ah. C\'est très gênant. On va devoir vous arrêter quand même.', { choeur: 'enies_toit', combien: 1 }], choix: [oui('Ouvrir une porte dans leur dos', { puis: [{ combat: 'huissiers' }] })] }],
    sogeking: [
      { si: ['drapeau'], dit: ['Le pont est baissé. Va chercher les clefs dans la tour. Moi, je monte. Tout en haut. Il me faut du VENT, et une vue dégagée. ... Et personne qui me regarde trembler.'] },
      { dit: ['Je suis Sogeking. Je viens de l\'Île des Tireurs. Elle est dans ton cœur. (Il porte une cape, un masque jaune, et des chaussures que tu connais par cœur.)', 'Ton ami Usopp m\'a dit de passer. Il va bien. Il a dit... il a dit qu\'il n\'osait pas venir. Alors je suis venu à sa place. Donne l\'ordre, et je tire. N\'importe où. Sur N\'IMPORTE QUI.'] },
    ],
    balcon: [{ signe: '!', titre: 'La tour d\'en face', dit: ['De l\'autre côté du vide, un balcon. Quelqu\'un te regarde. Au-dessus, un drapeau : quatre ronds, et une croix. Cent soixante-dix pays. Le monde entier.'], choix: [oui('Crier. Très fort', { puis: [{ fait: 'drapeau' }, { paie: 1 }, { scene: 'enies_drapeau' }] })] }],
    hampe_nue: [{ titre: 'Une hampe noircie', dit: ['Il reste un bout d\'étoffe, qui fume. En bas, dix mille soldats regardent en l\'air, sans rien dire. L\'un d\'eux a enlevé sa casquette.'] }],
    kalifa_tour: [{ signe: '!', dit: ['Vous êtes entrés sans rendez-vous. (Elle a une clef autour du cou. Ses mains moussent.) Je vais devoir vous RINCER.', { choeur: 'enies_clef', combien: 1 }], choix: [oui('Prendre un bain', { puis: [{ combat: 'kalifa_tour' }] })] }], lessive: [{ signe: '!', dit: ['L\'agente Kalifa a changé de camp, alors on m\'a donné sa clef. Et son savon. Je ne sais pas m\'en servir. Du savon, je veux dire. Demandez aux autres.'], choix: [oui('Lui montrer', { puis: [{ combat: 'lessive' }] })] }],
    kaku_tour: [{ signe: '!', dit: ['Tu veux ma clef ? J\'ai mangé un fruit, hier. Je suis devenu... Ne ris pas. NE RIS PAS. C\'est très noble, une GIRAFE. (Derrière lui, un homme-loup rit aux larmes.)', 'Pour ton navire... je n\'ai pas menti. Tout le reste, si. Ça, non. (Il retire sa casquette. Puis il la remet.) En garde.'], choix: [oui('Lui prendre la clef', { puis: [{ combat: 'kaku_tour' }] })] }], jabra: [{ signe: '!', dit: ['Tiens, l\'agent Kaku. Avec EUX. Je t\'ai toujours détesté, tu sais ? Non, c\'est vrai, je mens tout le temps. Cette fois, c\'est VRAI. Tu veux ma clef ? Je te la donne. ... Je mens encore.'], choix: [oui('Ne pas le croire', { puis: [{ combat: 'jabra' }] })] }],
    kumadori: [{ signe: '!', dit: ['Yoyoï ! ENTENDS, ô étranger, la COMPLAINTE de Kumadori ! Ma mère, du haut du ciel, me RE-GAR-DE ! Et moi, sa clef, je la GAR-DE !', { qui: 'fukurou', texte: 'Chapapa. Il a raté sa rime. Il a pleuré hier. Il dort avec une peluche. Oups. J\'ai encore tout dit, chapapa.' }], choix: [oui('Applaudir, puis taper', { puis: [{ combat: 'kumadori' }] })] }],
    chimney: [{ si: ['souterrain'], dit: ['Par la trappe, au fond ! Moi, je reste là : mémé dit que je suis trop petite pour les explosions. C\'est une INJUSTICE.'] }, { signe: '!', dit: [{ si: ['chef:spandam'], texte: 'Ah ! Tu es là ! ... Non. Ce n\'est pas toi. Il y en a un AUTRE, avec le même masque ! Il dit que c\'est LUI, le vrai, et qu\'il a gardé ton bureau !' }, 'Trouvé ! Gonbe a suivi une odeur de saucisse, et on a vu le monsieur au masque de cuir ! Celui qui crie tout le temps ! Il tirait quelqu\'un par une CHAÎNE !', 'Il est passé par là. Il y a une trappe. Ça descend sous la mer, et ça remonte sur un grand pont. Il criait dans un escargot. Après, il a dit « oups ».', '« Oups », mais très fort. « J\'ai lancé le BUSTER CALL ! » Sur sa PROPRE île ! C\'est quoi, un Buster Call ?', { choeur: 'enies_oups', combien: 1 }], choix: [oui('Courir', { puis: [{ fait: 'souterrain' }] })] }],
    gonbe: [{ dit: ['Nyaa. (C\'est un lapin. Il a une saucisse dans la gueule. Il a l\'air très fier de l\'enquête.)'] }],
    robin: [{ signe: '!', dit: ['(Elle est à genoux, une chaîne de granit aux poignets. Elle tient le sol avec ses DENTS.)', { si: ['!chef:spandam'], texte: '(Au bout de la chaîne, Spandam tire vers la porte, de toutes ses forces. Il glisse. Il recommence.)' }, { si: ['chef:spandam'], texte: '(Au bout de la chaîne, un homme tire vers la porte. Il a ton masque, ton bureau, et ton ancienne voix. Tu ne savais pas qu\'elle était si désagréable.)' }, 'Vous êtes venus. (Elle le dit tout bas. Comme on compte ses doigts, pour être sûr.) Vous êtes VRAIMENT venus.'], choix: [oui('Essayer les clefs', { puis: [{ fait: 'clefs' }, { scene: 'enies_clefs' }] })] }],
    franky_pont: [
      { si: ['sunny_vu', '!' + ROBIN], dit: ['Alors ? ALORS ? Il est SUPER, hein ? Je... j\'ai une poussière dans l\'œil. C\'est de la sciure. C\'est NORMAL, sur un chantier !'] }, { si: ['sunny_vu'], dit: ['Alors, capitaine ? Il est SUPER, hein ? Je n\'ai pas dormi depuis cinq jours. J\'ai de la sciure jusque dans mes RÊVES.'] },
      { si: [APRES], signe: '!', dit: ['AOW ! Cinq jours ! Cinq nuits ! Trois cents colas ! (Il est debout devant une bâche grande comme une maison.) Tu te demandais où étaient passés tes deux cents millions ? ILS SONT LÀ-DESSOUS !', 'C\'est du bois d\'Adam. L\'arbre le plus solide du monde. Tom m\'a appris une chose : un navire n\'est ni bon ni mauvais. Mais quand on l\'a construit, on doit pouvoir dire « je suis FIER de lui ».', 'Celui-là ira au bout. Il a un nom, aussi. Mille soleils : THOUSAND SUNNY. Et, euh. Il lui faudrait un charpentier. À bord. Tout le temps. Je dis ça comme ça.'], choix: [oui('Tirer la bâche, et tirer Franky avec', { puis: [{ fait: 'sunny_vu' }, { navire: 'sunny' }, { recrue: 'franky', niveau: 14 }, { paie: 1 }] })] },
      { signe: '!', dit: ['Il tire sur sa chaîne. Elle est en granit. La chaîne ne bouge pas, mais le PONT, un peu. « Les plans ? Je les ai BRÛLÉS ! Devant lui ! Il a pleuré ! C\'était SUPER ! »', 'Tu n\'aurais pas dû venir. C\'est toi qu\'ils veulent, depuis vingt ans. (Il renifle.) ... Merci d\'être venue. AOW. Sciure.'], choix: [oui('Essayer les clefs', { puis: [{ fait: 'clefs' }, { scene: 'enies_clefs' }] })] },
    ],
    porte_justice: [{ titre: 'La porte de la Justice', dit: ['Elle est si haute qu\'il y a des nuages devant. Elle ne s\'ouvre que dans un sens. Derrière, une prison sous la mer. On n\'en a jamais vu revenir personne.'] }],
    merry_pont: [{ titre: 'Le Merry', dit: ['Il est là. Sans personne à la barre, une planche sur deux, la voile en morceaux. Il est venu tout seul, à travers une armée. Il t\'attend. Il a l\'air content.'] }],
    iceburg_greve: [{ si: ['sunny_vu'], dit: ['N\'ma. Beau travail, Franky. Tom aurait ri. Il aurait ri si fort qu\'il aurait cassé quelque chose.'] }, { signe: '!', dit: ['N\'ma. Tu n\'as pas dormi depuis cinq jours, Franky. Retire donc cette bâche. Tu en as plus envie que nous tous.', '(Ta main tremble un peu. Dessous, il y a du bois d\'Adam, deux cents millions, trois cents colas, et tout ce que Tom t\'a appris.)'], choix: [oui('Tirer la bâche', { puis: [{ fait: 'sunny_vu' }, { navire: 'sunny' }, { paie: 1 }] })] }],
    sunny: [{ titre: 'Thousand Sunny', dit: ['Un lion à la proue, avec une crinière comme un soleil. De l\'herbe sur le pont. De l\'HERBE. Et dans un coin du mât, gravée tout petit, une tête de mouton.'] }], bache: [{ titre: 'Quelque chose, sous une bâche', dit: ['Ça a la taille d\'un navire. Ça sent le bois neuf. On te surveille de très près, avec un marteau.'] }],
    usopp_greve: [{ signe: '!', dit: ['Tiens ! Vous êtes là ! Moi, je passais. Je me promène. Je n\'ai rien à vous dire. D\'ailleurs, je pars. Je pars, hein ! ... Personne ne me retient ?', '(Le vent tombe. Il n\'a plus d\'histoire à raconter. Son menton tremble.)', 'PARDON ! J\'ai dit que je partais, et je ne veux PAS partir ! J\'ai eu tort ! Tout ce temps-là, j\'ai eu TORT ! Reprenez-moi ! S\'il vous plaît !'], choix: [oui('Lui tendre la main', { puis: [{ fait: 'depart' }, { prime: PRIME.MONTANTS.enies }, { paie: 1 }, { scene: 'enies_depart' }] })] }],
    kokoro: [{ dit: ['Ngagaga ! Je l\'avais dit, qu\'il n\'avait pas de frein ! On a tout de même trouvé comment s\'arrêter : il y avait un MUR. Va. Je garde la locomotive au chaud.'] }],
    kokoro_greve: [{ signe: '!', dit: ['Ngagaga ! Alors, Usopp, on ne porte plus son masque ? Tout le monde te cherche. Il y a un certain Sogeking sur une affiche. Trente millions. Il te ressemble beaucoup. Surtout le nez.', 'Pars, va. Avant que la Marine arrive. Et reviens. Les trains, ça revient toujours. C\'est pour ça qu\'on les aime.'], choix: [oui('Larguer les amarres', { puis: [{ fait: 'depart' }, { prime: PRIME.MONTANTS.enies }, { paie: 1 }, { scene: 'enies_depart' }] })] }],
    grande_porte: [{ si: ['porte_ouverte'], titre: 'La grande porte', dit: ['Ouverte. En huit cents ans, c\'est la première fois. Les gonds se plaignent encore.'] }, { titre: 'La grande porte', dit: ['Du fer, plus haut que dix maisons. Au milieu, quatre ronds et une croix. Même ta tête ne l\'a pas fait bouger. Tu as essayé.'] }],
    rocketman_mur: [{ titre: 'Le Rocketman', dit: ['Il a traversé une vague, une grille et un mur. Il a encore une dent. Il fume, et il a l\'air très satisfait.'] }],
    crieur: [{ si: ['depart'], dit: ['TROIS CENTS MILLIONS ! J\'ai collé ton affiche dans ma chambre ! Maman n\'est pas d\'accord !'] }, { dit: ['Édition spéciale ! Une bande de pirates brûle le drapeau du MONDE ! Le Gouvernement dit que ce n\'est pas arrivé ! Le Gouvernement est très en colère que ce ne soit pas arrivé !'] }],
  };
  const detours = {
    vieux_garde: [
      { si: ['pages_rendues'], dit: ['Elle les a lues ? ... Elle n\'a rien dit ? Non. C\'est bien. Je ne voulais pas qu\'elle me dise quelque chose. Je voulais qu\'elle les ait.'] },
      { si: PAGES.faits, signe: '?', dit: ['Les trois. Vous les avez. (Il les défroisse, une par une, avec le plat de la main.) J\'ai été grondé pour les avoir cachées. J\'ai été décoré pour avoir tiré. C\'est un drôle de métier.', { si: ['!' + ROBIN], texte: 'Donnez-les-lui. Ne dites pas que ça vient de moi. Dites... dites qu\'elles étaient à elle.' }, { si: [ROBIN], texte: '(Il lève enfin les yeux. Il te reconnaît. Il devient tout gris.) ... Elles sont à toi. Elles ont toujours été à toi. Pardon, petite.' }], choix: [oui('Garder les pages précieusement', { puis: [{ fait: 'pages_rendues' }, { paie: 3 }] })] },
      { si: ['garde_vu'], dit: ['Une sous une pierre de la place. Une sur le toit. Une dans la tour. J\'ai changé de cachette tous les ans, pendant vingt ans. Ça m\'occupait.'] },
      { signe: '?', dit: ['Ne tirez pas ! Je ne suis plus que gardien. J\'ai rendu mon fusil il y a vingt ans, en rentrant d\'une île. Elle s\'appelait Ohara. ... Elle ne s\'appelle plus.', 'Ils avaient jeté leurs livres dans le lac, pour les sauver. J\'en ai repêché trois pages. Je les ai cachées ici. Au milieu d\'eux. C\'était la seule chose courageuse que je savais faire.'], choix: [oui('Lui promettre de les retrouver', { puis: [{ fait: 'garde_vu' }] })] },
    ],
  };
  const CLEFS = ['clef_bain', 'clef_girafe', 'clef_rideau'];

  return {
    lieux: { place, toit, pont, greve, greffe, tour }, gens, scenes: { ...PAGES.scenes, ...histoire, ...detours },
    acquis: ['garnison_battue', 'porte_ouverte', 'juge_battu', 'blueno_battu', 'drapeau', ...CLEFS, 'souterrain', 'pont_passe', 'clefs'],
    fete: { si: [APRES], genre: 'braises' }, embleme: { genre: 'chose', modele: 'tour_justice', x: 17, y: 1, l: 9, p: 3 },
    chemins: [
      { de: 'ile', a: 'place', porte: { x: 21, y: 8, modele: 'portique', invite: 'Passer la grande porte', serrure: [['porte_ouverte', APRES]], ferme: 'Une porte en fer, haute comme dix maisons. Devant, deux paires de bottes. Au-dessus des bottes, deux géants.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 4 } },
      { de: 'place', a: 'toit', porte: { x: 28, y: 9, modele: 'portique', invite: 'Monter sur le toit', serrure: [['juge_battu', APRES]], ferme: 'L\'escalier du toit. Un juge à trois têtes te fait non. Trois fois.' }, sortie: { x: 0, y: 16, sens: 'ouest', l: 3 } },
      { de: 'tour', a: 'pont', porte: { x: 14, y: 8, modele: 'trappe', invite: 'Descendre par la trappe', si: [['souterrain', APRES]] }, sortie: { x: 1, y: 10, sens: 'ouest', l: 3 } },
      { de: 'pont', a: 'greve', porte: { x: 22, y: 15, modele: 'portique', invite: 'Sauter à bord du Merry', si: [APRES] }, sortie: { x: 0, y: 11, sens: 'ouest', l: 3 } },
    ],
    choses: [
      chose('grande_porte', 'porte_enies', 17, 5, 'Regarder la porte', { l: 9, p: 2, fige: true, acces: { dx: 2, dy: 3 } }), chose('rocketman_mur', 'rocketman', 7, 22, 'Regarder le Rocketman', { l: 9, p: 2, fige: true, acces: { dx: 4, dy: -1 } }),
      adversaire('garnison', 21, 17, { troupe: ['marine_sabreur', 'marine_recrue', 'marine_recrue', 'marine_sabreur'], noms: ['Lieutenant de garde', 'Garde d\'Enies Lobby', 'Garde d\'Enies Lobby', 'Garde d\'Enies Lobby'], gagne: ['garnison_battue'], sens: -1, si: ['!garnison_battue', AVANT] }),
      { cle: 'kokoro', genre: 'pnj', x: 17, y: 23, sens: 1, si: [AVANT], gens: 'kokoro' }, { cle: 'oimo', genre: 'pnj', x: 18, y: 9, sens: 1, gens: 'oimo' }, { cle: 'kashii', genre: 'pnj', x: 24, y: 9, sens: -1, gens: 'kashii' },
    ],
    histoire: {
      nom: 'Contre le monde entier', bilan: 'Tu venais chercher tes amis. Le monde entier a dit non. Vous êtes repartis ensemble.', etapes: [
        { fin: ['garnison_battue'], texte: 'La garnison barre l\'avant-poste. Passe.', ou: 'garnison' }, { fin: ['porte_ouverte'], texte: 'Deux géants gardent la grande porte. Parle à Oimo.', ou: 'oimo' }, { fin: ['juge_battu'], texte: 'Sur la place, un juge à trois têtes t\'a déjà condamné.', ou: 'juge' },
        { fin: ['blueno_battu'], texte: 'Monte sur le toit du tribunal.', ou: [['!chef:blueno', 'huissiers'], ['blueno_battu', 'blueno_toit']] }, { fin: ['drapeau'], texte: 'Au bord du toit, regarde la tour d\'en face.', ou: 'balcon' },
        { fin: CLEFS, texte: 'Dans la tour, le CP9 garde les clefs. {n} sur 3.', ou: [[['!chef:kalifa', 'clef_bain'], 'lessive'], ['clef_bain', 'kalifa_tour'], [['!chef:kaku', 'clef_girafe'], 'jabra'], ['clef_girafe', 'kaku_tour'], ['clef_rideau', 'kumadori']] },
        { fin: ['souterrain'], texte: 'Chimney est entrée dans la tour. Elle a vu quelque chose.', ou: 'chimney_tour' }, { fin: ['pont_passe'], texte: 'Traverse le pont sous les canons.', ou: 'chaine' }, { fin: ['clefs'], texte: 'Les clefs ! Essaie-les toutes.', ou: [[ROBIN, 'robin_pont'], ['clefs', 'franky_pont']] },
        { fin: [APRES], texte: 'Lucci t\'attend au bout du pont. Finis ce qu\'il a commencé.', ou: 'G1' }, { fin: ['sunny_vu'], texte: 'Franky t\'attend sur la grève. Il cache quelque chose d\'énorme.', ou: [[FRANKY, 'franky_greve'], ['sunny_vu', 'iceburg_greve']] },
        { fin: ['depart'], texte: 'Quelqu\'un se promène très fort, au bout de la grève.', ou: [[USOPP, 'usopp_greve'], ['depart', 'kokoro_greve']] },
      ],
    },
    quetes: [
      { cle: 'pages', nom: 'Trois pages d\'Ohara', si: ['garde_vu'], etapes: [{ fin: PAGES.faits, texte: 'Trois pages cachées : la place, le toit, la tour. {n} sur 3.', ou: PAGES.faits.map((f, i) => [f, 'page_' + (i + 1)]) }, { fin: ['pages_rendues'], texte: 'Montre les pages au vieux garde, au tribunal.', ou: 'vieux_garde' }], bilan: 'Trois pages d\'une île effacée. Elles ne le sont plus.' },
      { cle: 'lettre', nom: 'Cinquante ans de retard', si: ['lettre_vue'], etapes: [{ fin: ['encre'], texte: 'Il y a de l\'encre au tribunal, sur la grande place.', ou: 'encrier' }, { fin: ['lettre_finie'], texte: 'Rapporte l\'encre à Kashii, devant la porte.', ou: 'kashii' }], bilan: 'Deux géants rentrent chez eux avec une lettre dans un casque.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'), typeof PRIME !== 'undefined' ? PRIME : require('../../prime.js'));
if (typeof module !== 'undefined') module.exports = BOURG_CITADELLE;
