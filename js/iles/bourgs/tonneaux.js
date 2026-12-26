// Orange Town : le refuge des habitants, la grande rue vide, le Drinker Pub et sa terrasse, la cave aux Buggy Balls.
// Boodle, Chouchou, Mohji, Cabaji, Buggy et Nami viennent du manga ; les paroles, et les autres habitants, sont de nous.
var BOURG_TONNEAUX = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, adversaire, semer } = PLUME;

  // La voleuse est Nami. Si elle est deja du voyage, c'est un gamin du refuge qui a vole la carte, et le plan vient d'elle. nami_croisee : c'etait bien elle, meme une fois a bord.
  const NAMI_A_BORD = ['avec:nami', '!nami_croisee'], NAMI_NOUVELLE = [['!avec:nami', 'nami_croisee']], AVANT = '!ile:tonneaux';

  const EPICES = semer('epice', { modele: 'touffe', invite: 'Cueillir', titre: 'De quoi relever une soupe', son: 'cristal' }, [
    { zone: 'ile', x: 29, y: 20, plus: { teinte: 0, invite: 'Cueillir un piment' }, dit: 'Un piment-tonnerre, rouge comme un nez de clown. Rien qu\'en le regardant, tu as chaud aux oreilles.' },
    { zone: 'ville', x: 27, y: 13, plus: { teinte: 1, invite: 'Arracher une racine' }, dit: 'Du raifort de trottoir. Il sort des pavés en faisant « pop ». Tes yeux coulent déjà.' },
    { zone: 'reserve', x: 5, y: 9, plus: { teinte: 2, invite: 'Ramasser un champignon' }, dit: 'Un champignon-moutarde. Un rat en mangeait. Il court en rond depuis.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const auberge = {
    nom: 'La cantine du refuge', sous: 'Ici, on cuisine sans fumée', biome: 'plage', interieur: 'taverne', tapis: [{ x: 1, y: 4, l: 5, p: 2, teinte: 0 }, { x: 8, y: 4, l: 4, p: 2, teinte: 0 }],
    plan: ['.E..R..L.q...H', '...........M..', 'K....r......f.', '..............', '.ot.o...ot.o..', '..............', 'a...ot.o......', 'aa..........p.', '..............'],
    legende: { E: ['rayon', 3, 1, { sorte: 'bocaux' }], R: ['rayon', 3, 1, { sorte: 'barils' }], L: ['horloge'], H: ['herbes_seches', 1, 1, { plat: true }], K: ['comptoir', 5, 1, { sorte: 'froid' }], t: ['table', 2, 1, { sorte: 'froid' }], M: 'fournel', f: ['fourneau', 2, 1, { sorte: 'froid' }], r: { genre: 'chose', cle: 'ardoise', modele: 'chevalet', invite: 'Lire l\'ardoise' } },
  };
  const ville = {
    nom: 'Orange Town', sous: 'Pas un bruit, pas un volet ouvert', taille: [36, 24], graine: 27, sansFumee: true, teintes: { sols: { dalle: ['dalle', ['#8c7458', '#b4987a', '#d4ba96', '#ecd8b6']] } }, fete: { si: ['ile:tonneaux'], genre: 'petales' },
    traits: [['terre', 18, 12.5, 17, 11, 0.3], ['mont', 18, 1.2, 17, 2.4, 0.3], ['boite', 2, 7, 32, 3, '_'], ['boite', 2, 17, 32, 3, '_'], ['boite', 13, 9, 9, 9, '_'], ['boite', 34, 8, 2, 2, '_'], ['sentier', 24, 8, 24, 4], ['pre', 6, 12, 4, 2], ['pre', 27, 12.5, 5, 2], ['fleurs', 28, 12, 2, 1], ['fleurs', 6, 12, 2, 1], ['bois', 18, 21.5, 15, 1.6, 0.3], ['bois', 6, 12, 3, 1, 0.14]],
    batiments: [
      { cle: 'pub', modele: 'logis', sorte: 'orange', type: 'chope', taille: 2, teinte: 0, x: 3, y: 5, l: 6, p: 2, porte: 3, dans: 'pub', si: ['mohji_battu'], ferme: [{ si: ['!cage_vue'], texte: 'Des rires, un orgue de barbarie, quelqu\'un qui jongle avec des bouteilles. Entrer seul là-dedans serait du suicide.' }, 'Deux clowns sont assis contre la porte, de l\'autre côté. Tant que leur dompteur se promène en ville, ils n\'ouvriront pas.'] },
      { cle: 'volets', modele: 'logis', sorte: 'orange', eteint: true, teinte: 2, x: 10, y: 5, l: 4, p: 2, porte: 1, ferme: 'Un mot est glissé sous la porte : « Partis vivre plus loin. Le chat est chez Boodle. Les plantes sont chez elles. »' },
      { cle: 'cachette', modele: 'logis', sorte: 'orange', teinte: 1, x: 20, y: 5, l: 4, p: 2, porte: 1, dans: 'cachette', si: ['clowns_battus'], ferme: 'La porte est fermée, mais le rideau vient de bouger.' },
      { cle: 'atelier', modele: 'logis', sorte: 'orange', type: 'flamme', teinte: 0, x: 27, y: 5, l: 4, p: 2, porte: 2, dans: 'atelier' },
      { cle: 'mairie', modele: 'logis', sorte: 'orange', eteint: true, teinte: 1, x: 23, y: 15, l: 4, p: 2, porte: 1, ferme: [{ si: ['ile:tonneaux'], texte: '« Mairie. Ouvert. » Mais le maire dort sur un banc, avec une bosse et un sourire.' }, '« Mairie. Fermée pour cause de clown. Signé : Boodle. »'] },
      { cle: 'coin', modele: 'logis', sorte: 'orange', eteint: true, teinte: 2, x: 28, y: 15, l: 4, p: 2, porte: 2, ferme: 'Un biberon est resté sur le rebord de la fenêtre. Ils sont partis très vite.' },
    ],
    choses: [
      chose('ruine_nord', 'maison_rasee', 15, 5, 'Regarder la maison', { l: 4, p: 2, fige: true }), chose('ruine_sud', 'maison_rasee', 9, 15, 'Regarder la maison', { l: 4, p: 2, fige: true, teinte: 1 }), chose('ruine_coin', 'maison_rasee', 4, 15, 'Regarder la maison', { l: 4, p: 2, fige: true }),
      chose('boutique', 'animalerie', 16, 15, 'Regarder la boutique', { l: 4, p: 2, fige: true, si: ['!mohji_vu', AVANT] }), chose('boutique_brulee', 'animalerie', 16, 15, 'Regarder les cendres', { l: 4, p: 2, teinte: 1, si: [['mohji_vu', 'ile:tonneaux']] }),
      { cle: 'chouchou', genre: 'pnj', x: 17, y: 18, sens: 1, si: [['!mohji_vu', 'boite_rendue', 'ile:tonneaux']] }, { cle: 'chouchou_triste', genre: 'pnj', x: 18, y: 18, sens: 1, si: ['mohji_vu', '!boite_rendue', AVANT], scene: 'chouchou_triste', gens: 'chouchou' }, chose('boite', 'boite_patee', 20, 18, 'Fouiller les cendres', { si: ['mohji_battu', '!boite_prise', AVANT] }),
      adversaire('clowns', 25, 9, { troupe: ['pirate_recrue', 'pirate_recrue', 'pirate_tireur'], gagne: ['clowns_battus'], sens: 1 }), { cle: 'clown_b', genre: 'pnj', x: 24, y: 8, sens: 1, si: ['!clowns_battus'], scene: 'clowns', gens: 'clown' }, { cle: 'clown_c', genre: 'pnj', x: 24, y: 10, sens: 1, si: ['!clowns_battus'], scene: 'clowns', gens: 'clown' },
      adversaire('mohji', 21, 19, { troupe: ['mohji', 'pirate_recrue', 'pirate_recrue'], gagne: ['mohji_battu'], sens: -1, si: ['mohji_vu', '!mohji_battu', AVANT] }),
      { cle: 'boodle_ville', genre: 'pnj', x: 14, y: 18, sens: 1, si: ['cage_vue', '!cage_ouverte', AVANT], gens: 'boodle' }, { cle: 'boodle_pub', genre: 'pnj', x: 8, y: 8, sens: -1, si: ['boite_rendue', '!boodle_couche', AVANT], gens: 'boodle' }, { cle: 'boodle_dort', genre: 'pnj', x: 11, y: 8, sens: 1, si: [['boodle_couche', 'ile:tonneaux']], gens: 'boodle' },
      coffre('coffre_ville', 32, 18), ...EPICES.dans('ville'),
    ],
    meubles: [{ meuble: 'banc', x: 10, y: 7 }, { meuble: 'fontaine_sel', teinte: 1, x: 17, y: 11, l: 2 }, { meuble: 'lampadaire', x: 14, y: 9 }, { meuble: 'lampadaire', x: 21, y: 16 }, { meuble: 'caisses', x: 32, y: 7 }, { meuble: 'tonneau', x: 2, y: 9 }, { meuble: 'massif', x: 14, y: 14 }],
  };
  const cachette = {
    nom: 'Une maison empruntée', sous: 'Les volets sont tirés', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 4, p: 3, teinte: 1 }],
    tons: { plancher: ['#5a4030', '#7c5a40', '#a07a54', '#c49e70'], tapis: ['#8a4a24', '#b06a34', '#d28e4c', '#eeb878'], murs: { haut: '#d8a86a', clair: '#e8c088', bas: ['#5a3a28', '#7a5238', '#9a6e4c', '#ba9068'] } },
    plan: ['.E..F..W....', '............', 'l.......N..b', '............', '.....t.....C', '............', 'p..........1', '............'],
    legende: { N: 'voleuse', t: { genre: 'chose', cle: 'carte_gl', modele: 'table_cartes', invite: 'Regarder la carte', l: 2 }, b: { genre: 'chose', cle: 'butin', modele: 'butin_nami', invite: 'Regarder les sacs' }, C: ['commode', 1], 1: { genre: 'coffre', cle: 'coffre_cachette' } },
  };
  const pub = {
    nom: 'Le Drinker Pub', sous: 'Occupé par des clowns', biome: 'plage', interieur: 'taverne', tapis: [{ x: 5, y: 4, l: 4, p: 2, teinte: 0 }],
    plan: ['.E..R...B..q..', '..............', 'K..........e..', '..............', '.ot.o....ot.o.', '......c.......', 'a....ot.o...f.', 'aa...........1', '..............'],
    legende: { E: ['rayon', 3, 1, { sorte: 'bocaux' }], R: ['rayon', 3, 1, { sorte: 'barils' }], B: ['tableau_noir', 2, 1, { plat: true }], K: ['comptoir', 5], f: ['fauteuil', 1, 1, { teinte: 1 }], 1: { genre: 'coffre', cle: 'coffre_pub' },
      e: { genre: 'porte', cle: 'escalier_toit', modele: 'echelle_corde', invite: 'Monter sur la terrasse', vers: { zone: 'toit', x: 7, y: 9 } }, c: { genre: 'pnj', cle: 'cabaji', troupe: ['cabaji', 'arbalete'], gagne: ['cabaji_battu'], si: ['!cabaji_battu', AVANT] } },
  };
  // La terrasse, au soleil couchant : on voit tous les toits, et le trou que Buggy y a fait.
  const toit = {
    nom: 'La terrasse du Drinker Pub', sous: 'La meilleure vue de la ville', taille: [27, 19], graine: 9, fete: { si: ['feu_tire'], genre: 'feux' },
    teintes: { soleil: ['#ffb070', 2.1, [-7, 4.2, 3]], ciel: ['#a898d0', '#6a4a58', 1.5], brume: ['#c88a78', 26, 60], voute: ['#3a3a6a', '#7a5a8a', '#d8907a', '#ffcf9a'], eau: ['#1d3f6c', '#30659a', '#6fa0c8', '#ffe0b8'], sols: { dalle: ['planche', ['#5a4030', '#7e5a40', '#a47a54', '#c8a072']] }, bord: '#ffd09a', soir: '#d8a89c' },
    traits: [['terre', 13, 9.5, 12.6, 9, 0], ['boite', 0, 0, 27, 5, '~'], ['boite', 5, 5, 17, 7, '_'], ['palier', 3, 5, 5, 17, 7], ['bois', 13, 9, 12, 9, 0.08]],
    poses: { G: [14, 7], B: [20, 6] }, plus: { G1: { si: [['boodle_couche', 'ile:tonneaux']] } },
    choses: [
      { cle: 'descente', genre: 'porte', modele: 'trappe', x: 7, y: 8, invite: 'Redescendre dans le pub', vers: { zone: 'pub', x: 11, y: 3 } }, chose('canon', 'canon_buggy', 16, 6, 'Regarder le canon', { l: 2 }), chose('cage', 'cage_buggy', 11, 6, 'Regarder la cage', { teinte: 1 }), coffre('coffre_toit', 21, 10, { sorte: 'quai' }),
      { cle: 'goupille_soir', genre: 'pnj', x: 12, y: 9, sens: 1, si: ['ile:tonneaux', 'boutefeux_battus', 'goupille_vue'], scene: 'goupille_soir', gens: 'goupille' }, { cle: 'meche_soir', genre: 'pnj', x: 15, y: 9, sens: -1, si: ['ile:tonneaux', 'boutefeux_battus', 'goupille_vue'], scene: 'meche_soir', gens: 'meche' }, chose('fusees', 'mortiers', 13, 10, 'Regarder les mortiers', { l: 2, si: ['ile:tonneaux', 'boutefeux_battus', 'goupille_vue'] }),
    ],
    meubles: [{ meuble: 'logis', sorte: 'orange', teinte: 1, x: 2, y: 14, l: 4, p: 2, porte: 1 }, { meuble: 'logis', sorte: 'orange', teinte: 2, x: 17, y: 14, l: 4, p: 2, porte: 1 }, { meuble: 'drapeau_buggy', x: 9, y: 5 }, { meuble: 'tonneau', x: 6, y: 6 }, { meuble: 'tonneau', x: 6, y: 10 }, { meuble: 'caisses', x: 19, y: 10 }],
  };
  const atelier = {
    nom: 'Chez Goupille', sous: 'Elle a refusé de partir', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#4a3a4a', '#65506a', '#846a88', '#a88cac'], tapis: ['#7a2f4a', '#a0425c', '#c8627a', '#e89aa8'], murs: { haut: '#3f4a78', clair: '#55629a', bas: ['#2a2440', '#403a5e', '#5c547e', '#7e76a0'] } },
    plan: ['B.R...W..l..', '....G.......', '.d..........', '........o...', '........t...', 'A...........', 'q..........p', '............'],
    legende: { B: ['tableau_noir', 2, 1, { plat: true }], R: ['rayon', 3, 1, { sorte: 'rouleaux' }], t: ['table', 2, 1, { sorte: 'froid' }], G: 'goupille', d: { genre: 'chose', cle: 'croquis', modele: 'bureau', sorte: 'froid', l: 2, invite: 'Regarder les croquis' }, A: ['fauteuil', 1, 1, { teinte: 1 }] },
  };
  const reserve = {
    nom: 'La cave aux Buggy Balls', sous: 'Chacune peut raser une rue', biome: 'plage', interieur: 'grotte',
    plan: ['^^^^^^^^^^^^^^^^^^^^^^', '^^^^.....^^^^^^^^^^^^^', '^^^.......^^^^....^^^^', '^^..P......^^.a.a..^^^', '^^.........M......1^^^', '^^.....x...^^.aa...^^^', '^^^......N.^^^...^^^^^', '^^^........^^^^^^^^^^^', '^^^.....g...aa^^^^^^^^', '^^^^.........aa^^^^^^^', '^^^^^..........^^^^^^^', '^^^^^^^....^^^^^^^^^^^', '^^^^^^^^.^^^^^^^^^^^^^'],
    legende: { P: ['pyramide_futs', 4], x: { genre: 'chose', cle: 'poudre', modele: 'jeu_fut', teinte: '#c2352a', invite: 'Examiner la poudre' }, N: ['reserve_poudre'], M: { genre: 'obstacle', cle: 'mur_reserve', type: 'mur' }, 1: { genre: 'coffre', cle: 'coffre_reserve' }, g: { meuble: 'lampe_mine' } },
    choses: [adversaire('boutefeu', 6, 6, { troupe: ['pirate_tireur', 'arbalete', 'pirate_recrue'], gagne: ['boutefeux_battus'], sens: 1 }), { cle: 'complice', genre: 'pnj', x: 5, y: 7, sens: 1, si: ['!boutefeux_battus'], scene: 'boutefeu', gens: 'complice' }, ...EPICES.dans('reserve')],
  };

  const gens = {
    boodle: { nom: 'Boodle, maire d\'Orange Town', id: 'v_boodle', ou: [17, 14], sens: 1, si: ['!cage_vue', AVANT] }, douelle: { nom: 'Douelle, tonnelière', id: 'v_douelle', ou: [9, 13], sens: 1 }, tartane: { nom: 'Tartane, pêcheuse', id: 'v_tartane', ou: [27, 17], sens: -1 }, silex: { nom: 'Silex, marchand de pierres à feu', id: 'v_silex', ou: [12, 9], sens: 1 },
    voleuse: { nom: 'Nami, voleuse de pirates', id: 'nami', si: ['!cage_vue', AVANT], masque: { si: NAMI_A_BORD, nom: 'Grelot, gamin du refuge', id: 'v_grelot' } }, quai: { nom: 'Nami', id: 'nami', ou: [20, 13], sens: -1, si: ['ile:tonneaux', '!depart'], masque: { si: NAMI_A_BORD, nom: 'Boodle, maire d\'Orange Town', id: 'v_boodle' } },
    fournel: { nom: 'Fournel, cuisinier sans feu', id: 'v_fournel' }, goupille: { nom: 'Goupille, artificière', id: 'v_goupille', si: [['!ile:tonneaux', '!boutefeux_battus', '!goupille_vue']] }, meche: { nom: 'Mèche', id: 'v_meche', ou: [10, 10], sens: 1, si: [['!ile:tonneaux', '!boutefeux_battus', '!goupille_vue']] }, tonnelet: { nom: 'Le dormeur', id: 'v_tonnelet', zone: 'ville', ou: [31, 9], sens: -1 },
    chouchou: { nom: 'Chouchou', id: 'b_chouchou' }, clowns: { nom: 'Un clown essoufflé', id: 'pirate_recrue' }, clown: { nom: 'Un clown', id: 'pirate_recrue' }, mohji: { nom: 'Mohji le dompteur', id: 'mohji' }, richie: { nom: 'Richie', id: 'b_richie' }, cabaji: { nom: 'Cabaji l\'acrobate', id: 'cabaji' }, boutefeu: { nom: 'Un clown artilleur', id: 'pirate_tireur' }, complice: { nom: 'Son associé', id: 'arbalete' },
  };
  const objets = {
    fut_double: { nom: 'Un fût double épaisseur', texte: 'Vide, solide, et marqué au fer : « POUR ÉTERNUER ».' }, patee: { nom: 'La pâtée de Chouchou', texte: 'Boodle la prépare tous les matins, depuis que Hocker n\'est plus là pour le faire.' }, boite: { nom: 'La dernière boîte de Hocker', texte: 'Un peu noircie. Sur l\'étiquette, un os, et un petit chien qui sourit.' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const TENDRE = { puis: [{ fait: 'cage_vue' }, { gain: { xp: 40 } }, { scene: 'orange_cage' }, { aller: { zone: 'ville', x: 18, y: 19 } }] };
  const FEU = { fait: 'feu_tire' };
  const histoire = {
    arrivee_ville: [{ si: ['!ville_vue'], dit: ['Une rue entière, propre, fleurie, et personne. Des assiettes sont restées sur les tables. Au milieu, deux rangées de maisons ont été coupées net, comme au couteau.', { choeur: 'orange_vide' }], puis: [{ fait: 'ville_vue' }] }],
    boodle: [
      { si: ['clowns_battus'], dit: ['Trois clowns en moins ? Par toi ? ... Je n\'ose pas y croire. Je n\'y crois pas. Dis-le encore une fois.'] },
      { si: ['boodle_vu'], dit: ['La ville est au nord-ouest, passé le portique. Ne fais pas de feu, ne fais pas de bruit. Et si tu vois un petit chien blanc, dis-lui que j\'arrive avec sa pâtée.'] },
      { signe: '!', dit: ['Je suis Boodle, le maire de cette ville. Enfin, de ces tentes. La ville, c\'est là-haut, et on n\'a plus le droit d\'y vivre.', 'Buggy le Clown s\'est installé au Drinker Pub. Il s\'ennuie, alors il tire au canon sur les maisons. Une par une. Pour rire.', 'Il y a quarante-deux ans, ici, il n\'y avait que de l\'herbe et nous. Des pirates avaient brûlé notre ancienne ville. On a tout recommencé, planche après planche.', 'J\'ai une lance et un âge ridicule. Si personne ne fait rien, c\'est moi qui irai.'], puis: [{ fait: 'boodle_vu' }] },
    ],
    clowns: [{ dit: ['La carte ! Rends la carte ! C\'est la carte de Grand Line du capitaine, il va nous transformer en confettis !', 'Hein ? T\'es qui, toi ? Tu es avec la voleuse ? ... Tu n\'as pas dit non ! Il n\'a pas dit non !'], choix: [oui('Dire non, puis se battre quand même', { puis: [{ combat: 'clowns' }] })] }],
    voleuse: [
      { si: NAMI_NOUVELLE, signe: '!', dit: ['Merci pour les trois clowns. Du coup, je ne te dois rien, puisque je n\'avais rien demandé. Moi, c\'est Nami. Je vole les pirates. Uniquement les pirates.', 'Ça, c\'est la carte de Grand Line. Et sous cette terrasse, il y a dix millions de berrys de trésor. Je veux les deux. Toi, tu veux que Buggy s\'en aille.', 'J\'ai un plan. Il a l\'air mauvais, mais c\'est normal, on ne m\'écoute jamais jusqu\'au bout. D\'abord, donne tes poignets. J\'ai une corde.'], choix: [
        oui('Tendre les poignets', { dit: ['Tu es soit très malin, soit très... Non. Ne dis rien. Avance.'], puis: [{ fait: 'nami_croisee' }, ...TENDRE.puis] }), oui('Demander à quoi sert la corde', { dit: ['À faire un joli paquet. Buggy adore les cadeaux. Et pendant qu\'il te déballe, moi, je visite sa cave.', 'Tu auras compris avant la fin de la rue. Avance.'], puis: [{ fait: 'nami_croisee' }, ...TENDRE.puis] }),
      ] },
      { signe: '!', dit: ['J\'ai volé sa carte à Buggy ! Tout seul ! Bon, après, j\'ai surtout couru. Merci pour les trois clowns.', { qui: 'nami', texte: 'Fais voir... La carte de Grand Line. La vraie. Petit, tu viens de voler ce qu\'il a de plus cher.' }, { qui: 'nami', texte: 'J\'ai un plan. Il va me falloir une corde, une cage, et quelqu\'un qui sait avoir l\'air vaincu. Faites-moi confiance.' }], choix: [oui('Suivre le plan de Nami', TENDRE), oui('Demander à quoi sert la corde', { dit: [{ qui: 'nami', texte: 'À faire un joli paquet. Buggy adore les cadeaux. Pendant qu\'il le déballe, moi, je visite sa cave.' }], ...TENDRE })] },
    ],
    carte_gl: [{ titre: 'La carte de Grand Line', dit: ['Une mer longue comme une ceinture, qui fait le tour du monde. Des îles y sont notées à l\'encre, d\'autres au crayon, et l\'une d\'elles seulement avec un point d\'interrogation.'] }],
    butin: [{ titre: 'Des sacs bien rangés', dit: ['Chaque sac porte une étiquette : le nom d\'un pirate, une somme, une date. Tout au bout de la liste, un total : « encore sept millions ». Encore, pour quoi faire ?'], puis: [{ fait: 'butin_vu' }] }],
    boodle_ville: [
      { si: ['!patee'], signe: '!', dit: ['On t\'a mis dans une CAGE ? Et ton équipage te porte ? ... Bon. J\'ai vu pire ce mois-ci.', 'La clé est dans Chouchou. Il ne l\'a pas fait exprès : il garde la boutique de Hocker, et il se méfie de tout ce qui brille.', 'Hocker était mon ami. Il est parti à l\'hôpital, et il n\'est pas revenu. Le petit attend toujours. Ou peut-être qu\'il a compris, et qu\'il garde ce qui lui reste.', 'Tiens, sa pâtée. Il rend tout ce qu\'il n\'aime pas quand il y a de la pâtée.'], puis: [{ fait: 'patee' }, { sac: 'patee' }] },
      { dit: ['Pose-la devant lui, et recule d\'un pas. Il aime manger tranquille. C\'est un chien bien élevé.'] },
    ],
    chouchou: [
      { si: ['sac:patee'], signe: '?', dit: ['Il renifle la pâtée. Il te regarde. Il regarde la pâtée.', 'Gloup. ... Hic. ... CLING.', 'La clé roule jusqu\'à tes pieds, un peu mouillée. La cage s\'ouvre. Chouchou a déjà repris sa place, bien droit, devant la porte.'], puis: [{ rend: 'patee' }, { fait: ['cage_ouverte', 'mohji_vu'] }, { paie: 1 }, { scene: 'orange_boutique' }, { combat: 'mohji' }] },
      { si: ['ile:tonneaux'], dit: ['Ouaf ! Il remue la queue si fort que tout l\'arrière du chien suit. Derrière lui, on a déjà posé trois planches et une pancarte : « Chez Hocker et fils ».'] },
      { si: ['boite_rendue'], dit: ['Il dort, une patte posée sur la boîte. Personne n\'osera la lui prendre.'] },
      { si: ['cage_vue'], dit: ['Il ne bouge pas. Il ne bouge vraiment pas. Son ventre, en revanche, fait un petit bruit de clé.'] },
      { dit: ['Un petit chien blanc, assis devant la porte d\'une boutique. Il a des traces de coups. Il ne grogne pas. Il attend.'] },
    ],
    chouchou_triste: [{ si: ['sac:boite'], signe: '?', dit: ['Tu poses la boîte devant lui. « C\'est tout ce qui restait. Tu t\'es bien battu. Je n\'ai rien vu, mais je le sais. »', 'Il regarde la boîte. Longtemps. Puis il la prend dans sa gueule, se lève, et fait trois pas. Il se retourne.', 'Ouaf !', { choeur: 'orange_chouchou' }], puis: [{ rend: 'boite' }, { fait: 'boite_rendue' }, { paie: 2 }] }, { dit: ['Il est assis devant ce qui reste. Il n\'aboie plus. Il a cessé d\'aboyer quand le toit est tombé.'] }],
    mohji: [{ dit: ['Un lion énorme, avec un homme dessus. Le lion a des croquettes plein la moustache, et l\'air de regretter un peu.', 'Je suis Mohji, le dompteur ! Tous les animaux du monde m\'obéissent ! Assis ! ... Assis ! ... Bon. Tous, sauf les chiens.', 'Ton cabot m\'a mordu. Richie avait faim, il a mangé la moitié du magasin, et moi, j\'ai allumé l\'autre moitié. On est quittes.', { qui: 'richie', texte: 'Grrrmiam.' }], choix: [oui('Lui apprendre à s\'asseoir', { puis: [{ combat: 'mohji' }] })] }],
    boite: [{ titre: 'Dans les cendres', signe: '!', dit: ['Tout est noir. Sauf une boîte, une seule, qui a roulé sous le comptoir. L\'étiquette tient encore.'], choix: [oui('La prendre', { puis: [{ sac: 'boite' }, { fait: 'boite_prise' }] })] }],
    boutique: [{ titre: 'Chez Hocker', dit: ['« Tout pour nos amis à quatre pattes. » La vitrine est pleine. Il n\'y a pas un grain de poussière sur le seuil : quelqu\'un le balaie, avec sa queue.'] }],
    boutique_brulee: [{ si: ['ile:tonneaux'], titre: 'Chez Hocker', dit: ['Les voisins ont déblayé les cendres. Il y a des planches neuves, des clous, et une gamelle pleine, bien en évidence.'] }, { titre: 'Ce qui reste de chez Hocker', dit: ['Quatre poutres et de la fumée. C\'était son trésor, à lui.'] }],
    boodle_pub: [{ signe: '!', dit: ['Ce petit chien s\'est battu pour une boutique. Et moi, le maire, je me cache derrière un arbre depuis un mois !', 'J\'ai retrouvé ma lance. Elle est plus vieille que moi, et elle se tient mieux. BUGGY ! DESCENDS ! Cette ville, c\'est mon trésor à MOI !', 'Sa main tremble, mais il avance quand même. Il ne reviendra pas de cette terrasse.'], choix: [
      oui('Lui barrer la route', { dit: ['« Pousse-toi ! C\'est MA ville ! » Il pleure, et il avance toujours.', 'Alors tu fais la seule chose à faire. Un petit coup, bien net, derrière l\'oreille. Tu le couches sur le banc, et tu poses sa lance à côté.', { choeur: 'orange_boodle' }], puis: [{ fait: 'boodle_couche' }, { son: 'coup' }, { paie: 1 }] }),
      oui('Lui promettre que Buggy va payer', { dit: ['« Une promesse de pirate ? » Il rit, il pleure, il lève sa lance... et il glisse sur une peau de banane. Un reste de numéro.', 'Il dort, avec une belle bosse. Tu ramasses la banane. Personne n\'a besoin de savoir.', { choeur: 'orange_boodle' }], puis: [{ fait: ['boodle_couche', 'banane'] }, { son: 'coup' }, { paie: 1 }] }),
    ] }],
    boodle_dort: [{ si: ['ile:tonneaux'], dit: ['Il ronfle, un bras autour de sa lance. Quelqu\'un lui a mis une couverture. Chouchou lui a mis une chaussure.'] }, { dit: ['Zzz... quarante-deux ans... zzz... planche après planche...'] }],
    cabaji: [{ dit: ['Je peux te battre sur un monocycle. En jonglant. En crachant du feu. Et en ayant très mal aux côtes, parce que Mohji m\'est tombé dessus.', 'L\'échelle est derrière moi. Le coffre aussi. Choisis bien ce que tu regardes.'], choix: [oui('Le faire descendre de sa roue', { puis: [{ combat: 'cabaji' }] })] }],
    canon: [{ si: ['ile:tonneaux'], titre: 'Le canon de Buggy', dit: ['Les enfants l\'ont rempli de fleurs. Ils discutent encore pour savoir s\'il faut allumer la mèche.'] }, { titre: 'Le canon de Buggy', dit: ['Il est tourné vers la ville. À côté, une liste de maisons, avec des croix. La prochaine, c\'est la mairie.'] }],
    cage: [{ titre: 'Une cage', dit: ['La porte pend sur un gond. Tu connais très bien l\'intérieur, merci.'] }],
    G1: [{ si: [AVANT], signe: '!', dit: ['TOI ! Le cadeau ! Tu as cassé MA cage, volé MA carte et retourné MON canon !', 'Je suis Buggy le Clown ! On ne peut pas me couper, je suis DÉJÀ en morceaux ! J\'ai mangé le fruit de la fragmentation !', 'Et si tu dis un mot, UN SEUL, sur mon nez...'], choix: [oui('Regarder son nez, longuement', { puis: [{ combat: 'G1' }] })] }],
    quai: [{ si: NAMI_NOUVELLE, signe: '?', dit: ['La cale de Buggy est vide, et la mienne est pleine. C\'est ce que j\'appelle une bonne journée.', 'Je ne suis pas dans ton équipage. On est... associés. Provisoirement. Je déteste les pirates, je te l\'ai dit.', 'Et il faudrait partir. Les habitants viennent de trouver leur maire par terre, et j\'en connais qui ont des fourches.'], choix: [oui('Larguer les amarres', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'orange_depart' }] })] }, { signe: '?', dit: ['Attends ! Ne pars pas comme ça ! ... Aïe, ma tête. Buggy est parti ? Pour de bon ? Et la ville... elle est toujours debout ?', { qui: 'nami', texte: 'J\'ai vidé sa cale. Il faudrait filer : ils ont trouvé leur maire par terre, et j\'en connais qui ont des fourches.' }], choix: [oui('Larguer les amarres', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'orange_depart' }] })] }],
    tente_a: [{ titre: 'Une tente rayée', dit: ['Taillée dans un rideau de théâtre. Dedans, une famille de six, un perroquet et une armoire. L\'armoire prend la meilleure place.'] }], tente_b: [{ titre: 'Une tente bien rangée', dit: ['Quelqu\'un a posé un paillasson devant, et une boîte aux lettres. Il y a même du courrier.'] }], tente_c: [{ titre: 'Une tente trop petite', dit: ['Quatre pieds en dépassent. Aucun ne va avec un autre.'] }],
    ruine_nord: [{ titre: 'Une maison sans façade', dit: ['La cuisine est à l\'air libre. Une casserole attend toujours sur le fourneau.'] }], ruine_sud: [{ titre: 'Une maison sans toit', dit: ['Un seul boulet a traversé celle-ci, celle d\'en face et celle d\'après. Il fume encore, tout au bout, dans la colline.'] }], ruine_coin: [{ titre: 'Une maison sans rien', dit: ['Il reste une porte, bien fermée à clé. C\'est la seule chose qui tienne debout.'] }],
  };

  const detours = {
    fournel: [
      { si: [...EPICES.faits, '!soupe_servie'], signe: '?', dit: ['Piment, raifort, moutarde de cave. Attends, je mélange. Recule. Ça fume ! ÇA FUME ! Sans feu !', 'Goûte. ... Tu pleures ? C\'est la joie. Elle est glacée, et elle brûle. J\'ai inventé la soupe froide qui tient chaud !', { qui: 'luffy', texte: 'Za bique ! Encore !' }], puis: [{ fait: 'soupe_servie' }, { paie: 2 }] },
      { si: ['ile:tonneaux', 'soupe_servie'], dit: ['J\'ai le droit de rallumer mon fourneau. Et tu sais quoi ? Ils me réclament la froide.'] },
      { si: ['soupe_servie'], dit: ['Ils font la queue, maintenant. Ils transpirent, ils rient, ils en redemandent. Barnabé a vendu toute sa réserve d\'eau.'] },
      { si: ['fournel_vu'], dit: ['Un piment sur la plage du sud-est, du raifort entre les pavés de la ville, un champignon jaune dans la cave aux boulets. Et mouche-toi avant de revenir, ça pique.'] },
      { signe: '!', dit: ['Chef Fournel. Enfin, « chef ». Si j\'allume mon fourneau, ça fume. Et si ça fume, Buggy tire dessus. Un mois que je sers de la soupe froide à toute une ville.', 'Mais j\'ai une idée. Du chaud SANS feu. Il me faut trois choses qui piquent : un piment-tonnerre de la plage du sud-est, du raifort entre les pavés de la ville, et un champignon-moutarde de la cave.'], puis: [{ fait: 'fournel_vu' }] },
    ],
    ardoise: [{ titre: 'L\'ardoise de la cantine', dit: ['« Midi : soupe froide, 42 bols. Soir : soupe froide, 42 bols. (43 avec celui de Chouchou. NE PAS OUBLIER CHOUCHOU.) »'], puis: [{ fait: 'ardoise_lue' }] }],
    douelle: [
      { si: ['tartane_vue', '!fut_pris'], signe: '!', dit: ['Un fût pour éternuer dedans ? Pauvre Tartane. Prends celui-là : double épaisseur, cerclé de cuivre. J\'y avais mis mon ex-mari. Enfin, ses affaires.'], puis: [{ fait: 'fut_pris' }, { sac: 'fut_double' }] },
      { si: ['ile:tonneaux'], dit: ['On rentre ! J\'ai déjà quarante commandes : tout le monde veut une porte. Buggy tirait surtout dans les portes.'] },
      { dit: ['La cantine, là-haut ? C\'est mon plus grand fût, couché sur le côté. On y tient à trente si personne ne rit trop fort.', 'Le bruit, tu comprends. Au moindre boum, il répond. Il croit qu\'on l\'applaudit.'] },
    ],
    tartane: [
      { si: ['sac:fut_double'], signe: '?', dit: ['Un fût ? Pour boi... pour... AAAH... vite, vite, tourne-le vers la colline... AAAAH...', '... TCHOUM ! Le fût part comme un boulet, passe par-dessus les toits, et disparaît par un soupirail. On entend un mur s\'écrouler dans une cave. Puis un silence gêné.', 'Quatre jours que je le retenais. J\'ai les idées claires. Il fait beau, non ? Tiens, prends ça. Et va voir ce que j\'ai cassé, moi je n\'ose pas.'], puis: [{ rend: 'fut_double' }, { fait: 'eternue' }, { lieu: 'mur_reserve' }, { son: 'canon' }, { paie: 2 }] },
      { si: ['eternue'], dit: ['Je respire ! Tu sais que ça sent l\'iode, ici ? Et l\'orange. Et Barnabé. Je préférais avant, pour Barnabé.'] }, { si: ['tartane_vue'], dit: ['Dou... Douelle... un fût... é... épais... Ne me fais pas parler...'] },
      { signe: '!', dit: ['Ne... bouge... pas. Ça vient. ... Non. C\'est reparti. Quatre jours que j\'ai un éternuement coincé. Un gros. Si Buggy l\'entend, il tire.', 'Il me faudrait un fût vide pour le mettre dedans. Un très épais. Demande à la tonnelière, à l\'ouest du refuge, et dépêche-toi : ça me chat... ça me chatou... non. C\'est bon.'], puis: [{ fait: 'tartane_vue' }] },
    ],
    tonnelet: [
      { si: ['inspecte'], dit: ['Zzz... conforme... zzz... tamponné... zzz.', 'Son rapport est épinglé sur le mur : « Ville calme. Très calme. Rien à signaler. »'] },
      { si: ['mot_magique'], signe: '!', dit: ['Tu te penches et tu murmures : « formulaire ».', 'QUI ? QUOI ? EN TROIS EXEMPLAIRES ? ... Tonnelet, recenseur. Je venais compter les habitants. J\'ai dû fermer les yeux une minute. C\'est bien calme, d\'ailleurs. Aidez-moi : combien de bouches à nourrir ?'], choix: [
        oui('Quarante et une', { si: ['!faux_41'], dit: ['Quarante et une. Un compte rond plus une. C\'est louche. Je me rendors, réfléchissez.'], puis: [{ fait: 'faux_41' }] }), oui('Quarante-deux', { si: ['!faux_42'], dit: ['Quarante-deux. C\'est ce que dit le maire. Il confond avec l\'âge de la ville. Je me rendors.'], puis: [{ fait: 'faux_42' }] }),
        oui('Quarante-trois, avec le chien', { dit: ['Quarante-trois. Avec le chien. Vous êtes la première personne qui pense au chien. Je l\'inscris en premier.', 'Voici votre prime d\'exactitude. Elle est minuscule, comme tout ce qui est exact. Et maintenant, si vous permettez, je rédige. Zzz.'], puis: [{ fait: 'inspecte' }, { paie: 2 }] }),
      ] },
      { si: ['dormeur_vu'], dit: ['Zzz... en trois... zzz... exemplaires...', 'Il ne se réveille pas quand on crie, ni quand on secoue, ni quand un boulet passe. Quelqu\'un, au refuge, a sûrement essayé de lui vendre quelque chose.'] },
      { signe: '!', dit: ['Quelqu\'un ronfle, debout contre un mur, le chapeau sur le nez. La ville s\'est vidée autour de lui sans qu\'il s\'en aperçoive.', 'Tu secoues. Tu cries. Rien. Il sourit, même.'], puis: [{ fait: 'dormeur_vu' }] },
    ],
    silex: [
      { si: ['dormeur_vu', '!mot_magique'], signe: '!', dit: ['Le monsieur du mur ? Il est TOUJOURS là-haut ? J\'avais tout essayé. La démonstration, la remise, le lot de trois. Il ronflait sur mes arguments.', 'Une fois, Barnabé a dit « formulaire », et il s\'est redressé tout droit ! Il voulait savoir combien on était à table. L\'ardoise de la cantine doit le dire, elle.'], puis: [{ fait: 'mot_magique' }] },
      { si: ['ile:tonneaux'], dit: ['Le premier feu de cheminée depuis un mois. J\'ai vendu quarante-deux briquets. J\'ai PLEURÉ dans la caisse.'] },
      { dit: ['Pierre à feu ? Briquet ? Amadou ? Non ? ... Je vends du feu dans un camp où la moindre fumée nous vaut un boulet. Mon cousin m\'avait dit : « Va à Orange Town, il ne s\'y passe jamais rien. »', { qui: 'prince', texte: 'Une cigarette ? Non. Bien. Je mâcherai un cure-dent. Je souffre, sachez-le.' }] },
    ],
    goupille: [
      { si: ['boutefeux_battus', 'goupille_vue'], dit: ['Tu as la poudre ? La bonne ? Alors il ne manque plus que l\'heure, l\'endroit, et un clown de moins. L\'endroit, je le connais : sa terrasse. On y voit le ciel jusqu\'à la mer.'] },
      { si: ['goupille_vue'], dit: ['La cave est au fond de la ruelle, juste à côté, dans la colline. Ne tape pas trop fort sur les tonneaux. Ni sur les clowns, quand ils sont assis sur les tonneaux.'] },
      { signe: '!', dit: ['Partir ? Moi ? J\'étais artificière. On ne me fait pas déménager avec un petit boum de rien du tout.', 'La petite Mèche a sept ans, et elle ne connaît qu\'un bruit de poudre : celui des maisons. Je veux qu\'elle en entende un autre. Un seul. Un beau.', 'Mais les clowns ont pris toute la poudre de la ville. Elle est dans leur cave, au bout de la ruelle d\'à côté. Reprends-la, et je m\'occupe du ciel.'], puis: [{ fait: 'goupille_vue' }] },
    ],
    boutefeu: [{ dit: ['On compte les Buggy Balls. Une pour la mairie, une pour la fontaine, une pour le petit chien. Le chef a fait un planning.', { qui: 'complice', texte: 'Par contre, on est assis dessus, là. On en a discuté. On n\'a pas trouvé la suite.' }], choix: [oui('Leur éviter de trouver', { puis: [{ combat: 'boutefeu' }] })] }],
    poudre: [{ si: ['boutefeux_battus'], titre: 'La poudre de la ville', dit: ['Rouge, or, bleue. Les clowns ne savaient même pas que c\'était de la poudre à feux d\'artifice. Leurs maisons sautaient en couleurs.'] }, { titre: 'Des barils de poudre', dit: ['Deux clowns sont assis dessus. Ils te font un petit signe de la main.'] }],
    goupille_soir: [
      { si: ['!feu_tire'], signe: '!', dit: ['Te voilà. Tout est prêt. Quatre mortiers, une ville qui rentre chez elle, et une petite qui ne tient plus en place. Il ne manque que la flamme.', 'Alors, qui l\'allume ?'], choix: [
        oui('Toi, Mèche. C\'est ton feu', { dit: [{ qui: 'meche', texte: 'Moi ? MOI ? ... Elle tremble. L\'allumette. Pas moi.' }, 'Un trait de lumière file au-dessus des toits. Puis le ciel s\'ouvre, rouge, bleu, or. En bas, tout le monde se jette par terre. Puis tout le monde se relève. Puis tout le monde crie de joie.', { qui: 'goupille', texte: 'Raconte-moi les couleurs, petite. Même celles que je vois.' }], puis: [FEU, { son: 'canon' }, { paie: 2 }] }),
        oui('Toi, Goupille. Une dernière fois', { dit: ['Elle craque l\'allumette sans trembler, et souffle : « Couvrez-vous les oreilles. Non, ne les couvrez pas. »', 'Le ciel s\'ouvre, rouge, bleu, or. En bas, tout le monde se jette par terre. Puis tout le monde se relève. Puis tout le monde crie de joie.', { qui: 'meche', texte: 'C\'est donc ça, le bruit de la poudre ! Je croyais que ça cassait les maisons !' }], puis: [FEU, { son: 'canon' }, { paie: 2 }] }),
      ] },
      { dit: ['Je t\'ai menti : il m\'en restait un cinquième. Puis un sixième. Je crois que je ne suis pas très douée pour la retraite.'] },
    ],
    meche_soir: [{ si: ['feu_tire'], dit: ['Le vert, c\'est mon préféré. Et le bruit. Et l\'odeur. Et Barnabé, il a regardé caché sous une table.'] }, { dit: ['Mamie dit qu\'il faut attendre. J\'attends. J\'attends TRÈS fort.'] }],
    meche: [{ si: ['ile:tonneaux'], dit: ['Le clown est parti dans le CIEL ! Je l\'ai vu ! Il criait « mes PIEDS » !'] }, { dit: ['Je m\'appelle Mèche. C\'est mamie Goupille qui a choisi. Papa voulait « Prudence ».', 'Quand ça fait boum, je compte. Un boum, une maison. Ça m\'a appris à compter jusqu\'à onze.'] }],
    croquis: [{ si: ['goupille_vue'], titre: 'Croquis de feux', dit: ['« Le rouge pour la petite. Le bleu pour Douelle. L\'or pour ceux qui sont en mer. » Et dans un coin : « Le vert, pour Hocker. Il aimait le vert. »'], puis: [{ fait: 'croquis_vus' }] }, { titre: 'Des croquis', dit: ['Des fleurs, des dizaines de fleurs, de toutes les couleurs. Une vieille dame qui dessine des fleurs. Rien de suspect. Elles ont juste toutes l\'air d\'exploser.'] }],
    fusees: [{ si: ['feu_tire'], titre: 'Les mortiers', dit: ['Encore tièdes. Il en reste deux de plus que tout à l\'heure. Goupille regarde ailleurs en sifflotant.'] }, { titre: 'Quatre mortiers', dit: ['Quatre tubes de couleur, bien calés, tournés vers le ciel. Une petite étiquette pend à chacun : rouge, or, bleu, et « Hocker ».'] }],
  };

  return {
    lieux: { auberge, ville, cachette, pub, toit, atelier, reserve }, gens, objets, scenes: { ...histoire, ...detours, ...EPICES.scenes }, acquis: ['boodle_vu', 'clowns_battus', 'cage_vue', 'patee', 'cage_ouverte', 'mohji_vu', 'mohji_battu', 'boite_prise', 'boite_rendue', 'boodle_couche'],
    chemins: [
      { de: 'ile', a: 'ville', porte: { x: 5, y: 8, modele: 'portique', sorte: 'barils', invite: 'Monter vers Orange Town', serrure: ['boodle_vu'], ferme: 'Le chemin de la ville. Un vieil homme à la barbe blanche te fait de grands signes, près du ponton : « Pas par là ! Malheur ! Viens d\'abord me voir ! »' }, sortie: { x: 35, y: 8, sens: 'est', l: 2 } },
      { de: 'ville', a: 'reserve', porte: { x: 24, y: 4, modele: 'bouche', teinte: 2, invite: 'Descendre dans la cave', serrure: ['boodle_vu'], ferme: 'Une cave, au bout de la ruelle. Ça sent la poudre. Mieux vaut savoir où l\'on met les pieds : quelqu\'un, au refuge, doit pouvoir le dire.' }, sortie: { x: 8, y: 12, sens: 'sud' } },
    ],
    traits: [['sentier', 8, 12, 8, 11, 5, 11, 5, 9]],
    choses: [...EPICES.dans('ile'), chose('tente_a', 'tente_refuge', 24, 7, 'Regarder la tente', { l: 2, fige: true }), chose('tente_b', 'tente_refuge', 29, 7, 'Regarder la tente', { l: 2, fige: true, teinte: 1 }), chose('tente_c', 'tente_refuge', 12, 7, 'Regarder la tente', { l: 2, fige: true, teinte: 2 })],
    histoire: {
      nom: 'La ville sans habitants', bilan: 'Buggy s\'est envolé, Orange Town a rouvert ses volets, et un petit chien garde une boutique neuve.', etapes: [
        { fin: ['boodle_vu'], texte: 'Des tentes, au lieu d\'une ville. Parle au vieil homme à la barbe blanche, près du ponton.', ou: 'boodle' }, { fin: ['clowns_battus'], texte: 'On crie dans Orange Town ! Passe le portique, au nord-ouest, et remonte la rue.', ou: 'clowns' }, { fin: ['cage_vue'], texte: 'Le rideau d\'une maison a bougé. Va voir qui a volé la carte de Buggy.', ou: 'voleuse' },
        { fin: ['patee'], texte: 'Chouchou a avalé la clé de la cage. Boodle sait peut-être comment la récupérer.', ou: 'boodle_ville' }, { fin: ['cage_ouverte'], texte: 'Donne sa pâtée à Chouchou, devant la boutique.', ou: 'chouchou' }, { fin: ['mohji_battu'], texte: 'Mohji a brûlé la boutique de Chouchou. Va lui dire ce que tu en penses.', ou: 'mohji' },
        { fin: ['boite_prise', 'boite_rendue'], texte: 'Cherche ce qui reste dans les cendres, pour Chouchou.', ou: [['boite_prise', 'boite'], ['boite_rendue', 'chouchou_triste']] }, { fin: ['boodle_couche'], texte: 'Boodle part attaquer Buggy tout seul ! Rattrape-le devant le Drinker Pub.', ou: 'boodle_pub' },
        { fin: ['ile:tonneaux'], texte: 'Traverse le Drinker Pub, monte sur la terrasse et fais tomber Buggy.', ou: 'G1' }, { fin: ['depart'], texte: 'Retourne au ponton avant que la ville ne trouve son maire par terre.', ou: 'quai' },
      ],
    },
    quetes: [
      { cle: 'soupe', nom: 'Du chaud sans feu', si: ['fournel_vu'], etapes: [{ fin: EPICES.faits, texte: 'Trouve de quoi relever la soupe : {n} sur 3. Plage du sud-est, pavés de la ville, cave.', ou: 'fournel' }, { fin: ['soupe_servie'], texte: 'Rapporte tout à Fournel, à la cantine.', ou: 'fournel' }], bilan: 'La soupe froide qui tient chaud est née. On en pleure.' },
      { cle: 'eternuement', nom: 'L\'éternuement de Tartane', si: ['tartane_vue'], etapes: [{ fin: ['fut_pris'], texte: 'Demande un fût très épais à Douelle, la tonnelière, à l\'ouest du refuge.', ou: 'douelle' }, { fin: ['eternue'], texte: 'Porte le fût à Tartane. Vite.', ou: 'tartane' }], bilan: 'Tartane respire. Un mur de la cave, beaucoup moins.' },
      { cle: 'dormeur', nom: 'Le dormeur d\'Orange Town', si: ['dormeur_vu'], etapes: [{ fin: ['mot_magique'], texte: 'Rien ne réveille le dormeur. Un marchand, au refuge, a dû tout essayer.', ou: 'silex' }, { fin: ['inspecte'], texte: 'Dis le bon mot au dormeur, et donne-lui le bon nombre de bouches à nourrir.', ou: 'tonnelet' }], bilan: 'Quarante-trois habitants, dont un à quatre pattes. C\'est officiel.' },
      { cle: 'feu', nom: 'Un autre bruit de poudre', si: ['goupille_vue'], etapes: [{ fin: ['boutefeux_battus'], texte: 'Reprends la poudre de la ville aux clowns, dans la cave de la ruelle.', ou: 'boutefeu' }, { fin: ['ile:tonneaux'], texte: 'Goupille attend que la terrasse du pub soit libre.', ou: 'G1' }, { fin: ['feu_tire'], texte: 'Rejoins Goupille et Mèche sur la terrasse du Drinker Pub.', ou: 'goupille_soir' }], bilan: 'Mèche connaît maintenant deux bruits de poudre. Elle a choisi son préféré.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_TONNEAUX;
