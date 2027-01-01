// Ce qu'il y a a faire dans les neuf grandes villes, quand on s'y promene : cinq choses egarees a retrouver, un service a rendre, un duel de rue, deux coffres, quelqu'un qui fait son numero, des enfants qui courent, des oiseaux.
// Tout est facultatif : l'histoire de l'ile n'en depend jamais, et rien de tout cela ne compte dans « ile complete » ni dans la fouille (js/ile_complete.js, ESCALE.fouille).
// CADASTRE.unir y prend de quoi completer la ville. Fonctions pures. Globale VIREES.
var VIREES = (function (PLUME) {
  'use strict';

  const { semer, coffre, oui } = PLUME, T3 = ['hache', 'pirate_tireur', 'pirate_recrue'];

  /**
   * egares : { nom, qui, modele, invite, titre, son, texte, ou, dit, rappel, merci, bilan, places: [[x, y, ce qu'on lit]] } ; qui : l'habitant qui les cherche ; ou : ou regarder, pour le journal.
   * course : { nom, de, si, dit, rappel, relais: [{ qui, dit, texte, titre }], bilan } ; le dernier relais paie. titre : quand le relais est une chose, pas quelqu'un.
   * duel : { nom, id, ou, sens, troupe, noms, dit, merci, encore, battu, bilan } ; on peut le refaire a chaque visite.
   * artiste : { nom, id, ou, sens, dit }. coffres : [[x, y]]. ronde : { par: [les images], coins: [[x, y]] }, un tour ferme. nuees : { sorte, lieux: [[x, y]] } (js/nuees.js).
   */
  const VILLES = {
    lanterne: {
      zone: 'ville',
      egares: {
        nom: 'Cinq visages envolés', qui: 'peintre', modele: 'croquis', invite: 'Ramasser le croquis', titre: 'Un croquis de Vernis', son: 'affiche', texte: 'Retrouve les croquis de Vernis', ou: 'Cherche sur les terrasses d\'en haut et près du port.',
        dit: ['Ah non ! Le vent m\'a pris cinq croquis ! Cinq visages du jour où Roger est mort !', 'Ils sont retombés en ville. Sur les terrasses d\'en haut, sur la place, près du port... Tu ouvres l\'œil ?'], rappel: 'Cinq croquis. Les terrasses d\'en haut, la place, la rue des voiliers, le port. Le vent n\'a oublié personne.',
        merci: ['Les cinq ! Tu les as regardés, hein ? On ne peut pas s\'en empêcher.', 'Tiens. Et si tu deviens célèbre, ne bouge pas trop vite. Je dessine lentement.'], bilan: 'Cinq visages dans une foule de dix mille. Chacun a vu autre chose.',
        places: [[8, 6, 'Un vieux marin qui pleure. Dans la marge : « Il dit que c\'est le vent. »'], [63, 10, 'Une petite fille sur des épaules. Dans la marge : « Elle a mieux vu que tout le monde. »'], [20, 30, 'Un soldat qui tourne le dos à l\'échafaud. Dans la marge : « Je n\'ai pas demandé pourquoi. »'], [64, 36, 'Deux mousses : un roux, et un avec un gros nez rouge. Dans la marge : « Ils se tiennent par la manche. »'], [10, 48, 'La place, vide, le lendemain. Dans la marge : « Il reste l\'écho. »']],
      },
      course: {
        nom: 'Un dîner froid', de: 'jumelle', dit: ['Tu passes par La Broche d\'Or ? L\'assiette de mon mari a encore refroidi.', 'Demande à Fagotin de la réchauffer, tu veux bien ? Dis-lui que c\'est la dernière fois. Il a l\'habitude.'], rappel: 'La Broche d\'Or, sur la place, à gauche. Et tiens-la bien droite, il y a de la sauce.', bilan: 'Six ans de patience, et des frites.',
        relais: [{ qui: 'marchand_table', texte: 'Fais réchauffer l\'assiette de Jumelle à La Broche d\'Or, sur la place.', dit: ['L\'assiette de Jumelle ! En six ans, j\'ai changé la viande deux cents fois. Ne lui dis rien.', 'Tiens, c\'est brûlant. Et j\'ai mis des frites.'] }, { qui: 'jumelle', texte: 'Rapporte l\'assiette à Jumelle, sur le port.', dit: ['... Il y a des frites. Il n\'y en avait pas, il y a six ans. Fagotin me prend pour une idiote.', 'C\'est gentil de sa part. Et de la tienne. Tu sais quoi ? Ce soir, c\'est moi qui la mange.'] }],
      },
      duel: { nom: 'Consigne, docker', id: 'v_consigne', ou: [44, 44], sens: -1, troupe: T3, noms: ['Consigne', 'Son cousin', 'Son autre cousin'], dit: ['Trois dockers, et personne pour nous tenir tête depuis lundi. Tu as des bras ?', 'Rien de méchant. Le perdant range le quai.'], merci: 'Ça, c\'est un équipage ! Tiens, la cagnotte. On la gagnait nous-mêmes depuis trois ans.', encore: 'Le quai est propre. Trop propre. On remet ça ?', battu: 'Ouh, mes côtes... Repasse à ton prochain voyage. D\'ici là, je range.', bilan: 'Le quai n\'a jamais été aussi bien rangé.' },
      artiste: { nom: 'Placard, crieur public', id: 'v_caboche', ou: [29, 21], sens: -1, dit: ['Oyez ! Nouveau pirate, nouvelle prime, même photo ratée !', 'Le journal dit tout. Moi, je le dis plus fort.'] },
      coffres: [[64, 5], [7, 48]], ronde: { par: ['lou', 'zoe', 'milo'], coins: [[33, 21], [39, 21], [39, 26], [33, 26]] }, nuees: { sorte: 'pigeon', lieux: [[36, 13], [28, 29], [51, 26], [14, 11]] },
    },
    sablier: {
      zone: 'ville',
      egares: {
        nom: 'Les cinq flacons du roi', qui: 'sentinelle', modele: 'flacon', invite: 'Ramasser le flacon', titre: 'Un flacon royal', son: 'cristal', texte: 'Retrouve les flacons du roi Cobra', ou: 'Cherche dans les jardins d\'en haut, au bazar et au bout du quai.',
        dit: ['Catastrophe. Le roi Cobra offrait cinq flacons de ses eaux. Le porteur a couru, et le panier avait un trou.', 'Ils sont quelque part dans Nanohana. Suis l\'odeur. Moi, je ne sens plus rien depuis mardi.'], rappel: 'Cinq flacons. Les jardins d\'en haut, le bazar, le bout du quai. Et n\'en ouvre aucun.',
        merci: ['Cinq ! Le palais te remercie. Le roi voulait t\'en offrir un.', 'On l\'en a empêché. Voilà des berrys, à la place. Ne me remercie pas.'], bilan: 'Le roi a bon goût. Il a aussi de drôles d\'idées.',
        places: [[8, 6, 'Rose du désert. Un scarabée dort contre le bouchon. Il sourit.'], [64, 9, 'Fleur d\'oranger. Un chat gardait le flacon. Il éternue, et il s\'en va.'], [8, 18, 'Poivre et fumée. L\'étiquette dit : « Pour les réunions trop longues. »'], [63, 26, 'Ça sent la pluie. Juste la pluie. Ici, c\'est le plus cher de tous.'], [69, 40, 'Canard mouillé. L\'étiquette est barrée trois fois. En dessous : « Non, Majesté. »']],
      },
      course: {
        nom: 'Un trou dans la voile', de: 'marin', dit: ['Ma voile a un trou. Un canard est passé au travers, ne demande pas.', 'Va voir Mestre Soufflet, aux Voiles de la Dune. Il me doit une toile depuis la guerre.'], rappel: 'Les Voiles de la Dune, en haut des marches, à gauche du bassin. Dis que tu viens pour Creuset.', bilan: 'Une voile, une tente, une voile. La toile a tout vu.',
        relais: [{ qui: 'marchand_parure', texte: 'Demande la toile de Creuset à Mestre Soufflet, aux Voiles de la Dune.', dit: ['La toile de Creuset ! Je l\'avais cousue en tente, pour les gens de Yuba.', 'Tiens. Elle a donné de l\'ombre à trente personnes. Elle tiendra bien tête au vent.'] }, { qui: 'marin', texte: 'Rapporte la toile à Creuset, sur le quai.', dit: ['C\'est elle. On voit encore la trace des piquets. Je ne la teindrai pas.', 'Un bateau qui a une histoire, ça rentre toujours au port. Tiens, pour ta peine.'] }],
      },
      duel: { nom: 'Sabir, ancien rebelle', id: 'v_rebelle', ou: [45, 29], sens: -1, troupe: ['hache', 'arbalete', 'pirate_tireur'], noms: ['Sabir', 'Un ancien garde', 'Un ancien voisin'], dit: ['J\'ai appris à me battre pour une guerre. Elle est finie, et c\'est tant mieux. Mais mon sabre s\'ennuie.', 'Mes deux amis étaient dans le camp d\'en face. Trois contre toi et les tiens ? Pour rire, cette fois.'], merci: 'Se battre, et se relever tous ensemble... On aurait dû faire comme ça dès le début. Tiens, de bon cœur.', encore: 'Toujours pour rire ? Toujours pour rire.', battu: 'Bien joué. On va boire un thé, tous les trois. Avant, on se tirait dessus.', bilan: 'Les deux camps ont perdu, et ils ont bien ri.' },
      artiste: { nom: 'Mirage, danseuse', id: 'v_airain', ou: [27, 31], sens: 1, dit: ['Avant, je dansais pour faire venir la pluie.', 'Maintenant qu\'elle vient, je danse pour lui dire merci. C\'est les mêmes pas, mais en souriant.'] },
      coffres: [[6, 10], [65, 5]], ronde: { par: ['datte', 'kappa'], coins: [[32, 24], [39, 24], [39, 29], [32, 29]] }, nuees: { sorte: 'colombe', lieux: [[13, 9], [57, 9], [25, 27], [48, 35]] },
    },
    serre: {
      zone: 'ville',
      egares: {
        nom: 'Cinq chats au sec', qui: 'lavandiere', modele: 'chat', invite: 'Dire « poisson »', titre: 'Un chat de Ciseline', son: 'cri', texte: 'Retrouve les chats de Ciseline', ou: 'Cherche tout en haut, sur les terrasses, et au bout des quais.', teinter: true,
        dit: ['Quand l\'eau monte, mes cinq chats montent aussi. Plus haut, toujours plus haut.', 'L\'eau est redescendue. Pas eux. Tu me les renvoies ? Ils répondent à « poisson ».'], rappel: 'Cinq chats. En haut de la ville, sur les terrasses, et au bout des quais. Dis « poisson », et ils rentreront.',
        merci: ['Un, deux, trois, quatre... et cinq ! Ils ont l\'air déçus. C\'est bon signe.', 'Le jour de la grande marée, je les suivrai, eux. Ils savent toujours où c\'est sec.'], bilan: 'Cinq chats rentrés, zéro poisson donné. Ils s\'en souviendront.',
        places: [[27, 2, 'Le roux ouvre un œil, se lève, et part devant. Il connaissait le chemin.'], [44, 5, 'Le gris te regarde. Tu dis « poisson ». Il demande à voir.'], [65, 11, 'Le blanc dormait dans un pot de fleurs. Il part avec le pot.'], [6, 22, 'Le brun avait trouvé une caisse avec vue sur le canal. Il la quitte à regret.'], [64, 46, 'Le noir n\'est pas perdu. Il visitait.']],
      },
      course: {
        nom: 'Le géant du quai', de: 'facteur', dit: ['J\'ai toujours cette lettre pour « le géant du quai ». Trois ans qu\'elle voyage dans mon sac !', 'Casimir connaît tous les charpentiers d\'ici. Tu lui demandes ? J\'ai encore deux cents lettres à sécher.'], rappel: 'Casimir, à L\'Atelier du Compagnon, sur le quai, à droite. Il connaît tout le monde.', bilan: 'Trois ans de voyage pour une seule ligne. Elle valait le timbre.',
        relais: [{ qui: 'marchand_atelier', texte: 'Demande à Casimir, à L\'Atelier du Compagnon, qui est « le géant du quai ».', dit: ['Le géant du quai ? Ha ! C\'était le surnom de Goutte ! Il portait un mât sur chaque épaule.', 'Il a rétréci, depuis. Va le voir tout là-haut, devant la grande fontaine.'] }, { qui: 'ancien', texte: 'Porte la lettre au vieux Goutte, devant la grande fontaine.', dit: ['Pour moi ? Ça vient d\'un ancien apprenti. « Le train roule toujours, patron. » C\'est tout. C\'est assez.', 'Merci, toi. Tu vois ? Je le dis à tout le monde, et un jour, ça revient.'] }],
      },
      duel: { nom: 'Le Masque Bleu, duelliste', id: 'v_masque_bleu', ou: [28, 37], sens: 1, troupe: ['hache', 'arbalete', 'pirate_recrue'], noms: ['Le Masque Bleu', 'Son témoin', 'Son autre témoin'], dit: ['En garde ! Au carnaval, on se bat masqué, poliment, et jusqu\'au goûter.', 'Mes témoins se battent aussi. Ils s\'ennuyaient.'], merci: 'Quelle allure ! Ne dis à personne qui je suis. ... Tu ne sais pas qui je suis ? Parfait. Tiens.', encore: 'Le carnaval est fini ? Quelle importance ! En garde !', battu: 'Touché ! Mon masque n\'a rien. C\'est l\'essentiel.', bilan: 'Personne ne sait qui a perdu. Tout le monde a vu comment.' },
      artiste: { nom: 'Barcarolle, chanteuse', id: 'v_vesperale', ou: [31, 28], sens: 1, dit: ['Je chante pour les canaux. Ils répondent, si on attend assez.', '... Non. Plus longtemps que ça.'] },
      coffres: [[6, 11], [2, 48]], ronde: { par: ['piment', 'zoe', 'meche'], coins: [[33, 26], [39, 26], [39, 29], [33, 29]] }, nuees: { sorte: 'mouette', lieux: [[12, 47], [60, 47], [14, 10], [57, 10]] },
    },
    ambrelune: {
      zone: 'ville',
      egares: {
        nom: 'Cinq bulles, cinq cadeaux', qui: 'petite', modele: 'bulle_cadeau', invite: 'Attraper la bulle', titre: 'Une bulle de Zeste', son: 'cristal', texte: 'Rattrape les bulles de Zeste', ou: 'Cherche au bord de l\'eau, sur chaque îlot.', teinter: true,
        dit: ['J\'ai gagné cinq bulles au parc ! Avec un cadeau dans chacune ! Et j\'ai ouvert la main...', 'Elles volent lentement. Mais moi, je cours lentement aussi. Tu m\'aides ?'], rappel: 'Cinq bulles. Elles s\'arrêtent toujours au bord de l\'eau. Elles n\'aiment pas se mouiller.',
        merci: ['Les cinq ! Tiens, je te donne celle qui est vide.', 'Comme ça, tu pourras mettre ce que tu veux dedans !'], bilan: 'Quatre cadeaux, et une bulle vide. C\'est la vide que tu gardes.',
        places: [[4, 36, 'Dedans, un sucre d\'orge. La bulle éclate. Le sucre d\'orge, non.'], [10, 6, 'Dedans, une petite roue en fer-blanc. Elle tourne encore.'], [62, 6, 'Dedans, un sifflet. Tu ne souffles pas. Ici, il vaut mieux ne pas se faire remarquer.'], [27, 47, 'Dedans, une bague en verre. Elle va à tous les doigts : elle est fausse.'], [14, 41, 'Dedans, une autre bulle. Dedans, rien. C\'est la plus jolie.']],
      },
      course: {
        nom: 'Une bulle de secours', de: 'matelot', dit: ['On descend bientôt à dix mille mètres sous la mer, et je ne sais toujours pas nager.', 'Demande à Fiole, à L\'Atelier de la Résine, si la bulle du navire peut éclater. Moi, je n\'ose pas.'], rappel: 'L\'Atelier de la Résine, sur l\'îlot de gauche. Prends ton temps. Non, dépêche-toi.', bilan: 'Il descendra les yeux fermés. Il les aurait fermés de toute façon.',
        relais: [{ qui: 'marchand_atelier', texte: 'Demande à Fiole, à L\'Atelier de la Résine, si une bulle peut éclater.', dit: ['Si elle peut éclater ? Bien sûr. Mais en quarante ans, je n\'en ai jamais raté une.', 'Donne-lui celle-ci. Une bulle de poche. Elle ne sert à rien. Ne le lui dis pas.'] }, { qui: 'matelot', texte: 'Donne la bulle de poche à Maël.', dit: ['Une bulle rien que pour moi ? Avec ça, je descends les yeux fermés !', 'Tiens, c\'était pour ma tombe. Je n\'en ai plus besoin !'] }],
      },
      duel: { nom: 'Crochet, chasseur de primes', id: 'v_velours', ou: [47, 13], sens: -1, troupe: T3, noms: ['Crochet', 'Collègue de Crochet', 'Stagiaire de Crochet'], dit: ['Neuf grosses primes en ville, et on n\'en a attrapé aucune.', 'On va commencer plus petit. Toi, par exemple. Sans rancune ?'], merci: 'Bon. On va commencer ENCORE plus petit. Tiens, notre prime du mois. Elle te revient.', encore: 'On s\'est entraînés. Sur un tonneau. Il a perdu.', battu: 'On retourne voir le tonneau.', bilan: 'Trois chasseurs, zéro prime, et un tonneau qui se méfie.' },
      artiste: { nom: 'Savonnette, artiste en bulles', id: 'v_suie', ou: [31, 24], sens: 1, dit: ['La plus grosse bulle du monde ! Une fois, j\'y ai mis mon beau-frère.', 'Il est quelque part au-dessus de la mer. Il m\'envoie des cartes postales.'] },
      coffres: [[59, 5], [4, 38]], ronde: { par: ['honorine', 'tinte'], coins: [[31, 20], [42, 20], [42, 22], [31, 22]] }, nuees: { sorte: 'perruche', lieux: [[13, 8], [58, 19], [14, 26], [56, 26]] },
    },
    miroirs: {
      zone: 'ville',
      egares: {
        nom: 'Cinq souliers dépareillés', qui: 'petite', modele: 'soulier', invite: 'Ramasser le soulier', titre: 'Un soulier tombé de la surface', son: 'pas', texte: 'Ramasse des souliers pour Bulotte', ou: 'Cherche dans les coins tranquilles, loin de l\'avenue.', teinter: true,
        dit: ['Il pleut des souliers, ici ! Ils tombent des bateaux, tout là-haut. Jamais par deux.', 'Moi, il m\'en faudra, à trente ans. Tu m\'en trouves cinq ? N\'importe lesquels, j\'apprendrai à boiter.'], rappel: 'Cinq souliers. Ils tombent dans les coins, là où personne ne passe. Regarde bien par terre.',
        merci: ['Cinq ! Tous différents ! J\'aurai les pieds les plus intéressants de l\'île !', 'Plus que vingt-quatre ans à attendre. Je m\'entraîne déjà à faire les lacets.'], bilan: 'Cinq souliers pour deux pieds qui n\'existent pas encore.',
        places: [[22, 3, 'Une botte de marin. Un crabe y habite. Il négocie, puis il déménage.'], [65, 14, 'Un escarpin rouge. Là-haut, quelqu\'un est rentré de la fête à cloche-pied.'], [4, 21, 'Une sandale de paille. Elle a l\'air d\'avoir beaucoup couru.'], [67, 37, 'Une pantoufle brodée « Capitaine ». Personne n\'est jamais venu la réclamer.'], [18, 45, 'Une chaussure d\'enfant. Tu la frottes un peu avant de la ranger.']],
      },
      course: {
        nom: 'La couleur du soleil', de: 'ancien', dit: ['Le soleil, je l\'ai vu une fois, il y a soixante ans. Je voudrais me rappeler sa couleur.', 'Coralie vend de la nacre, tout en haut de la ville. Demande-lui la plus chaude. Elle comprendra.'], rappel: 'La Nacre, tout en haut, avant la fabrique. « La plus chaude. » N\'oublie pas le mot.', bilan: 'Un morceau de soleil, à dix mille mètres sous la mer.',
        relais: [{ qui: 'marchand_parure', texte: 'Demande la nacre la plus chaude à Coralie, tout en haut de la ville.', dit: ['La plus chaude ? ... C\'est pour Bernard. Chaque année, il passe devant, et il n\'ose pas entrer.', 'Celle-ci s\'est formée sous la racine, là où tombe la lumière. Touche : elle est tiède.'] }, { qui: 'ancien', texte: 'Rapporte la nacre au vieux Bernard.', dit: ['Oui... C\'est cette couleur-là. Un peu plus fort, et ça ferait mal aux yeux.', 'Un jour, les petits d\'ici iront le voir eux-mêmes. Et ils diront que je racontais mal. Tant mieux.'] }],
      },
      duel: { nom: 'Harpin, élève du dojo', id: 'v_poisson_pirate', ou: [48, 23], sens: -1, troupe: ['hache:poisson', 'arbalete:poisson', 'pirate_recrue:poisson'], noms: ['Harpin', 'Élève du dojo', 'Petit élève du dojo'], dit: ['Au dojo, Maître Murex dit que la colère ne sert à rien. Je voudrais vérifier.', 'Mes deux amis et moi contre ton équipage. Et on salue avant. C\'est la règle.'], merci: 'Il avait raison. J\'ai perdu, et je n\'ai même pas envie de me venger. Tiens, ma bourse du tournoi.', encore: 'On salue d\'abord. Voilà. Maintenant, on peut.', battu: 'Je salue. Surtout parce que je n\'arrive plus à me redresser.', bilan: 'La colère ne sert à rien. C\'est vérifié.' },
      artiste: { nom: 'Tourteau, jongleur', id: 'v_ecaille', ou: [30, 22], sens: 1, dit: ['Je jongle avec des bulles. C\'est facile : elles ne retombent pas.', 'Le plus dur, c\'est la fin du numéro. Il n\'y en a pas.'] },
      coffres: [[2, 2], [69, 47]], ronde: { par: ['poisson_petit', 'petite_sirene'], coins: [[33, 23], [39, 23], [39, 26], [33, 26]] }, nuees: { sorte: 'poisson', lieux: [[25, 30], [54, 23], [36, 16], [12, 41]] },
    },
    marche: {
      zone: 'ville',
      egares: {
        nom: 'Merci, les fées', qui: 'cavaliere', modele: 'eventail', invite: 'Ramasser l\'éventail', titre: 'Un éventail de Cire', son: 'voile', texte: 'Retrouve les éventails de Cire', ou: 'Cherche dans les coins de la ville, et derrière le Colisée.', teinter: true,
        dit: ['Les fées m\'ont pris mes cinq éventails ! Ici, quand une chose disparaît, on remercie les fées. C\'est la tradition.', 'Merci, les fées. Voilà. Maintenant, tu veux bien me les retrouver ?'], rappel: 'Cinq éventails. Les fées aiment les coins tranquilles, au bord de la ville et derrière le Colisée.',
        merci: ['Mes cinq éventails ! ... Celui-là a des roulettes. Je le garde comme ça.', 'Ce soir, j\'en laisserai un sur la fenêtre. Pour les fées. On ne sait jamais.'], bilan: 'Les fées de Dressrosa ont bon goût, et de tout petits pieds.',
        places: [[24, 2, 'Rouge, à fleurs, planté bien droit dans la terre. Quelqu\'un s\'en est fait un parasol. Quelqu\'un de tout petit.'], [70, 14, 'Jaune. Il y a des miettes dessus, et des traces de pas grandes comme un ongle.'], [1, 26, 'Bleu. On l\'a monté sur deux roulettes. Les fées bricolent.'], [69, 36, 'Noir, attaché à une planche avec du fil. Une voile, sans doute. Il manque la mer.'], [4, 48, 'Blanc. Un mot dessous, écrit minuscule : « Pardon. Il était trop beau. »']],
      },
      course: {
        nom: 'Un bouquet qui pique', de: 'amoureuse', dit: ['Finalement, le vase, je le garde. Je vais lui offrir des fleurs. À lui. Pas sur lui.', 'Va voir Passerose, à La Corolle d\'Or. Dis-lui : « C\'est pour un gladiateur. » Elle saura.'], rappel: 'La Corolle d\'Or, en haut à gauche, sous l\'aqueduc. « C\'est pour un gladiateur. »', bilan: 'Des tournesols pour elle, un cactus pour lui.',
        relais: [{ qui: 'marchand_parure', texte: 'Demande un bouquet « pour un gladiateur » à Passerose, à La Corolle d\'Or.', dit: ['Un gladiateur ? C\'est le quatrième bouquet de la matinée. Toujours pour le même.', 'Je mets des tournesols. Et un cactus, au milieu. S\'il est sincère, il ne se piquera pas.'] }, { qui: 'amoureuse', texte: 'Rapporte le bouquet à Midinette.', dit: ['Un cactus ? Le quatrième bouquet ? ... Je vois.', 'Je garde les tournesols. Le cactus, je le lui envoie. De haut.'] }],
      },
      duel: { nom: 'Brasero, ancien gladiateur', id: 'v_brique', ou: [45, 26], sens: -1, troupe: T3, noms: ['Brasero', 'Porteur de filet', 'Jeune gladiateur'], dit: ['Deux cents combats au Colisée ! Et le public n\'a retenu que ma chute dans l\'escalier.', 'Aide-moi à finir sur une belle image. Trois contre ton équipage, ici, devant tout le monde.'], merci: 'J\'ai perdu, et ils ont applaudi ! En trente ans, c\'est la première fois ! Tiens, garde ma part.', encore: 'Le public en redemande. Enfin, ma mère.', battu: 'Magnifique. Tu as vu comme je suis tombé ? Avec grâce.', bilan: 'Une belle chute, sans escalier.' },
      artiste: { nom: 'Duende, chanteur de rue', id: 'v_barnabe', ou: [27, 17], sens: 1, dit: ['Ma chanson parle d\'un soldat de fer-blanc qui n\'a qu\'une jambe. Il protège une petite fille.', 'Je ne sais pas qui l\'a écrite. Mais tout le monde pleure au même couplet.'] },
      coffres: [[47, 1], [1, 23]], ronde: { par: ['rika', 'carotte', 'oignon'], coins: [[32, 40], [40, 40], [40, 43], [32, 43]] }, nuees: { sorte: 'colombe', lieux: [[36, 14], [13, 27], [60, 27], [27, 46]] },
    },
    fonderie: {
      zone: 'boulevards',
      egares: {
        nom: 'Un goûter en cavale', qui: 'petit', modele: 'tartelette', invite: 'Attraper la tartelette', titre: 'Une tartelette en fuite', son: 'cri', texte: 'Rattrape les tartelettes de Caramel', ou: 'Cherche au bord de la ville, derrière les maisons.', teinter: true,
        dit: ['Mon goûter s\'est sauvé ! Cinq tartelettes ! Elles ont entendu le mot « dessert ».', 'Rattrape-les, s\'il te plaît ! Je ne les mangerai pas. ... Pas toutes.'], rappel: 'Cinq tartelettes. Elles ont filé vers le bord de la ville. Elles ne courent pas vite, elles sont pleines de crème.',
        merci: ['Mes cinq tartelettes ! On a discuté. On va plutôt devenir amis.', '... Elles sentent quand même très bon, mes amies.'], bilan: 'Cinq fugitives, cinq amitiés, une très grosse tentation.',
        places: [[3, 2, 'Elle se cache derrière une cerise. C\'est sa cerise.'], [66, 2, '« Je suis un chapeau ! » Tu la poses sur ta tête. Elle avoue.'], [4, 30, 'Elle dort. Elle ronfle du sucre glace.'], [69, 24, 'Elle court en rond depuis ce matin. Elle te tombe dans les mains, à bout de souffle.'], [6, 48, 'Elle t\'attendait. « Je me rends. Mais je passe en dernier. »']],
      },
      course: {
        nom: 'La suite de « Halte »', de: 'pion', si: ['pion_vu'], dit: ['Halte ! ... Écoute, ça ne peut plus durer. Je dis « Halte », les gens s\'arrêtent, et après, on se regarde.', 'Madeleine connaît les bonnes manières. Demande-lui la suite de ma phrase.'], rappel: 'Halte ! ... Tu vois ? Rien ne vient. Madeleine, à L\'Heure du Thé, à l\'étage au-dessus !', bilan: 'Une phrase finie, et un soldat heureux.',
        relais: [{ qui: 'marchand_table', texte: 'Demande à Madeleine, à L\'Heure du Thé, ce qu\'on dit après « Halte ».', dit: ['La suite de « Halte » ? Pauvre petit. Personne ne lui a donné la deuxième feuille.', 'Dis-lui : « Halte, et bon appétit. » Ici, ça marche pour tout.'] }, { qui: 'pion', texte: 'Rapporte sa phrase au Pion à la menthe, à la porte de la ville.', dit: ['« Halte, et bon appétit. » ... Halte, et bon appétit ! Oh, c\'est beau. On sent que ça finit.', 'Tu peux passer. Tu pouvais déjà. Mais maintenant, tu passes BIEN.'] }],
      },
      duel: { nom: 'Pion au réglisse', id: 'v_cake_pion_noir', ou: [47, 32], sens: -1, troupe: ['hache:biscuit', 'pirate_recrue:biscuit', 'pirate_recrue:biscuit'], noms: ['Sergent au réglisse', 'Biscuit de gauche', 'Biscuit de droite'], dit: ['Exercice d\'alerte ! Les soldats de biscuit doivent rester croustillants !', 'Il nous faut un ennemi. Tu as l\'air libre.'], merci: 'Exercice réussi ! Nous sommes en miettes, mais en miettes disciplinées. Voici l\'indemnité d\'ennemi.', encore: 'Exercice numéro deux ! Ou trois. On s\'émiette, on oublie.', battu: 'Repos. Quelqu\'un aurait-il vu mon bras ? Il est au réglisse.', bilan: 'L\'armée est prête. Il faut juste balayer.' },
      artiste: { nom: 'Guimauve, jongleuse', id: 'v_pavois', ou: [28, 24], sens: 1, dit: ['Je jongle avec six œufs en chocolat. Au début, il y en avait douze.', 'Je ne les fais pas tomber. Je m\'entraîne juste à l\'heure du goûter.'] },
      coffres: [[2, 12], [69, 47]], ronde: { par: ['cake_petitbeurre', 'tinte'], coins: [[32, 35], [40, 35], [40, 39], [32, 39]] }, nuees: { sorte: 'macaron', lieux: [[21, 32], [51, 32], [24, 10], [56, 45]] },
    },
    quilles: {
      zone: 'ville',
      egares: {
        nom: 'Une histoire en papier', qui: 'conteur', modele: 'grue_papier', invite: 'Ramasser la grue', titre: 'Une grue en papier', son: 'affiche', texte: 'Retrouve les grues du conteur', ou: 'Cherche près des pagodes, et au bord des quais.', teinter: true,
        dit: ['Le vent m\'a pris ma plus belle histoire. Je l\'avais écrite sur cinq grues en papier.', 'Sans elles, je ne peux raconter que la fin. Et la fin toute seule, ça fait peur aux enfants.'], rappel: 'Cinq grues. Près des pagodes, là-haut, et au bord des quais. Lis-les, si tu veux. Une histoire, ça ne s\'use pas.',
        merci: ['Toute l\'histoire. Tu l\'as lue, n\'est-ce pas ? Alors tu sais pourquoi je ne donne jamais le nom.', 'Les murs écoutent, ici. Mais les grues, personne ne pense à les déplier.'], bilan: 'Une histoire en cinq morceaux, et un nom qu\'on ne dit pas.',
        places: [[2, 7, '« Il était une fois un samouraï si vivant que le pays était trop petit pour lui. »'], [69, 8, '« Il partit voir la mer. Il revint avec des amis, et trouva la maison prise. »'], [69, 41, '« Alors il dansa dans la rue. Tout le monde rit de lui. »'], [22, 41, '« Il dansa cinq ans. Personne ne lui demanda pourquoi. »'], [7, 48, '« Un jour, on sut pourquoi. Ce jour-là, plus personne ne riait. »']],
      },
      course: {
        nom: 'Un thé pour Tetsuo', de: 'serveuse', dit: ['Tetsuo n\'est pas sorti de son atelier depuis trois jours. Il polit, il polit, il oublie de manger.', 'Porte-lui ce thé, à La Pierre à Lames. Et reste jusqu\'à ce qu\'il le boive.'], rappel: 'La Pierre à Lames, à droite de l\'avenue. Il va dire « hm ». Insiste.', bilan: 'Une lame polie, un thé bu, et quelqu\'un qui sort enfin.',
        relais: [{ qui: 'marchand_atelier', texte: 'Porte le thé à Tetsuo, à La Pierre à Lames.', dit: ['Hm. ... Hm ? Du thé. De chez O-Cha. Il est encore chaud.', 'J\'ai poli cette lame jusqu\'à voir mon visage dedans. Il a l\'air fatigué. Dis-lui que j\'arrive.'] }, { qui: 'serveuse', texte: 'Rapporte la réponse à O-Cha.', dit: ['Il a tout bu ? Et il a dit « j\'arrive » ? Il dit ça depuis le printemps.', '... Attends. C\'est son pas, là-bas. Vite, je remets de l\'eau à chauffer !'] }],
      },
      duel: { nom: 'Mastoc, qui tient le quai', id: 'v_oni_fetard', ou: [46, 41], sens: -1, troupe: ['hache:cent_betes', 'pirate_recrue:cent_betes', 'pirate_tireur:cent_betes'], noms: ['Mastoc', 'Copain de Mastoc', 'Autre copain'], dit: ['Moi, je tiens ce quai. Enfin, je m\'assieds dessus. Personne ne m\'a poussé depuis un mois.', 'Tu veux essayer ? Mes deux copains comptent les points.'], merci: 'D\'accord, d\'accord ! Le quai est à tout le monde ! Tiens, ma solde du mois.', encore: 'Le quai est à celui qui tient debout. Et je suis debout.', battu: 'Assis, c\'est bien aussi.', bilan: 'Le quai est à tout le monde. Même à Mastoc.' },
      artiste: { nom: 'Dango, marchand de toupies', id: 'v_wano_marchand', ou: [48, 22], sens: -1, dit: ['Mes toupies tournent une heure ! J\'en ai lancé une ce matin.', '... Chut. Elle tourne encore.'] },
      coffres: [[2, 10], [69, 48]], ronde: { par: ['noctule', 'pepin'], coins: [[32, 39], [39, 39], [39, 42], [32, 42]] }, nuees: { sorte: 'moineau', lieux: [[20, 14], [51, 14], [21, 39], [56, 44]] },
    },
    col: {
      zone: 'ville',
      egares: {
        nom: 'Cinq casques à cornes', qui: 'orm', modele: 'casque_cornes', invite: 'Ramasser le casque', titre: 'Un casque de géant', son: 'coffre', texte: 'Retrouve les casques de la bataille', ou: 'Cherche au bord du village, des deux côtés de la rivière.', teinter: true,
        dit: ['On a fait la plus grande bataille de boules de neige du monde ! Cinq contre moi ! J\'ai gagné !', 'Mais les casques ont volé partout. Et maman les compte, ce soir. Tu m\'aides ?'], rappel: 'Cinq casques ! Au bord du village, et de l\'autre côté de la rivière. J\'ai lancé fort !',
        merci: ['Cinq casques ! Maman ne saura jamais rien !', '... Elle est derrière moi, c\'est ça ?'], bilan: 'Cinq casques rendus. Maman savait.',
        places: [[4, 6, 'Un casque grand comme une baignoire. Un oiseau s\'y baigne.'], [68, 1, 'Un casque retourné, plein de neige tassée. C\'était donc ça, la tactique.'], [69, 14, 'Un casque avec un mot cousu dedans : « Rends-le, Orm. »'], [3, 38, 'Un casque posé sur un piquet. De loin, on dirait un guerrier très maigre.'], [47, 47, 'Un tout petit casque. Enfin, petit. Tu tiendrais dedans.']],
      },
      course: {
        nom: 'Une branche pour le feu', de: 'ancien', dit: ['Le grand feu baisse. Avant, j\'allais moi-même chercher le bois. Avant, j\'avais des genoux.', 'Au pied du grand chêne, là-haut, il y a toujours une branche tombée. Prends-la. Elle sera un peu grande.'], rappel: 'Le grand chêne, tout en haut du village. Une branche. Et tu la mets au feu, pas à côté.', bilan: 'De la mer, on voit la maison.',
        relais: [{ qui: 'chene', titre: 'Une branche tombée', texte: 'Prends une branche au pied du grand chêne, tout en haut du village.', dit: [{ recit: 'Une branche longue comme un mât. Impossible à porter. Mais elle roule très bien.' }] }, { qui: 'bucher', titre: 'Le grand feu', texte: 'Mets la branche dans le grand feu.', dit: [{ recit: 'La branche roule dans les braises. Le feu monte d\'un coup, et tout le village se retourne.' }] }, { qui: 'ancien', texte: 'Retourne voir le vieux Skarde, près du feu.', dit: ['Voilà. De la mer, ils verront la maison. C\'est tout ce qu\'on demande à un feu.', 'Assieds-toi. Non, pas si près. Les géants tiédissent, les petits grillent.'] }],
      },
      duel: { nom: 'Hallvard, guerrier au repos', id: 'v_elb_garde', ou: [41, 28], sens: -1, troupe: ['hache', 'hache', 'arbalete'], noms: ['Hallvard', 'Son frère', 'Sa sœur'], dit: ['Chez nous, on se bat pour dire bonjour. Et toi, tu n\'as pas dit bonjour.', 'On fera attention où on marche. C\'est ma sœur qui le promet. Moi, je ne promets rien.'], merci: 'BONJOUR À TOI AUSSI ! Quelle poigne, dans un si petit format ! Prends ça, c\'est l\'usage.', encore: 'On ne s\'est pas encore dit bonjour, aujourd\'hui !', battu: 'Bonjour. Bonsoir. Bonne nuit.', bilan: 'À Elbaf, un bonjour laisse des bleus.' },
      artiste: { nom: 'Solveig, cuisinière', id: 'v_elb_cuisiniere', ou: [41, 21], sens: -1, dit: ['Ce soir, ragoût ! La marmite est grande comme une maison. C\'était une maison.', 'Goûte ! ... Ne te penche pas trop. Le dernier nage encore.'] },
      coffres: [[2, 16], [68, 46]], ronde: { par: ['elb_gamin', 'elb_gamine', 'elb_frileux'], coins: [[30, 27], [37, 27], [37, 31], [30, 31]] }, nuees: { sorte: 'corbeau', lieux: [[12, 15], [62, 31], [20, 27], [42, 38]] },
    },
  };

  // --- de quoi completer la ville ---------------------------------------------------------------------------------------
  const PAIE = 2, POIGNEE = 1; // en parts de salaire (RECIT.salaire) : une petite quete ; la premiere poignee de main d'un duel, deja paye comme une bande
  /** Cinq choses a retrouver, et celui qui les cherche. */
  function chercher({ nom, qui, modele, invite, titre, son, texte, ou, dit, rappel, merci, bilan, places, teinter }, zone) {
    const s = semer('egare', { modele, invite, titre, son }, places.map(([x, y, mot], i) => ({ zone, x, y, dit: mot, plus: teinter ? { teinte: i } : {} })));
    return {
      choses: s.dans(zone), scenes: { ...s.scenes, [qui]: [{ si: ['egare_vu', ...s.faits, '!egare_fini'], signe: '!', dit: merci, puis: [{ fait: 'egare_fini' }, { paie: PAIE }] }, { si: ['egare_vu', '!egare_fini'], dit: [rappel] }, { si: ['!egare_vu'], signe: '!', dit, puis: [{ fait: 'egare_vu' }] }] },
      quete: { cle: 'egares', nom, ville: true, si: ['egare_vu'], etapes: [{ fin: s.faits, compte: s.faits, texte: `${texte} : {n} sur ${places.length}. ${ou}`, ou: s.faits.map((f, i) => [f, `egare_${i + 1}`]) }, { fin: ['egare_fini'], texte: 'Tout y est. Va le dire à qui les cherchait.', ou: qui }], bilan },
    };
  }
  /** Un service : on va d'un relais a l'autre, et le dernier paie. Un marchand ouvre sa boutique dans la foulee, comme a chaque visite. */
  function courir(id, { nom, de, si = [], dit, rappel, relais, bilan }) {
    const fait = (i) => (i === relais.length - 1 ? 'course_finie' : `course_${i + 1}`), avant = (i) => (i ? fait(i - 1) : 'course_vue'), scenes = { [de]: [{ si: [...si, '!course_vue'], signe: '!', dit, puis: [{ fait: 'course_vue' }] }, { si: ['course_vue', '!' + fait(0)], dit: [rappel] }] };
    relais.forEach((r, i) => { const [, etal] = /^marchand_(\w+)$/.exec(r.qui) || []; scenes[r.qui] = [{ si: [avant(i), '!' + fait(i)], signe: '!', ...(r.titre ? { titre: r.titre } : {}), dit: r.dit, puis: [{ fait: fait(i) }, ...(etal ? [{ boutique: `${id}/${etal}` }] : []), ...(i === relais.length - 1 ? [{ paie: PAIE }] : [])] }, ...(scenes[r.qui] || [])]; });
    return { scenes, quete: { cle: 'course', nom, ville: true, si: ['course_vue'], etapes: relais.map((r, i) => ({ fin: [fait(i)], texte: r.texte, ou: r.qui })), bilan } };
  }
  /** Un duel de rue, a refaire a chaque visite. La premiere victoire se paie en plus. */
  function defier({ nom, id, ou, sens, troupe, noms, dit, merci, encore, battu, bilan }, zone) {
    const choix = [oui('Relever le défi', { puis: [{ fait: 'duel_vu' }, { combat: 'duelliste' }] })];
    return {
      gens: { duelliste: { nom, id, zone, ou, sens, plus: { troupe, noms, gagne: ['duel_gagne'], defi: true, prime: 0.7 } } },
      scenes: { duelliste: [{ si: ['duel_gagne', '!duel_paye'], signe: '!', dit: [merci], puis: [{ fait: 'duel_paye' }, { paie: POIGNEE }] }, { si: ['battu:duelliste'], dit: [battu] }, { si: ['!duel_gagne'], signe: '!', dit, choix }, { dit: [encore], choix }] },
      quete: { cle: 'duel', nom: 'Un duel de rue', ville: true, si: ['duel_vu'], etapes: [{ fin: ['duel_gagne'], texte: 'Un duel de rue, trois contre ton équipage. Gagne-le.', ou: 'duelliste' }, { fin: ['duel_paye'], texte: 'Beau duel ! Va serrer la main de celui qui t\'a défié.', ou: 'duelliste' }], bilan },
    };
  }
  /** Met des scenes devant celles qui existent deja. */
  const devant = (scenes, ajouts) => ({ ...scenes, ...Object.fromEntries(Object.entries(ajouts).map(([cle, l]) => [cle, [...l, ...(scenes[cle] || [])]])) });

  /** Tout ce qui s'ajoute a la ville d'une ile : { zone, choses, gens, scenes, quetes, fin }, ou null. fin : les faits qui disent que tout y est fait. scenes : a mettre devant celles des memes habitants (devant). */
  function lire(id) {
    const v = VILLES[id]; if (!v) return null; const { zone, artiste: { nom, id: image, ou, sens, dit } } = v, e = chercher(v.egares, zone), c = courir(id, v.course), d = defier(v.duel, zone);
    return { zone, choses: [...e.choses, ...v.coffres.map(([x, y], i) => coffre(`coffre_ville_${i + 1}`, x, y, { hors: true }))], gens: { ...d.gens, artiste_rue: { nom, id: image, zone, ou, sens } }, scenes: devant(devant({ ...d.scenes, artiste_rue: [{ dit }] }, e.scenes), c.scenes), quetes: [e.quete, c.quete, d.quete], fin: ['egare_fini', 'course_finie', 'duel_paye'] };
  }
  const ici = (id, zone) => (VILLES[id] && VILLES[id].zone === zone ? VILLES[id] : null);
  /** Les enfants qui courent ici : { par: [images], coins }, ou null. */
  const ronde = (id, zone) => { const v = ici(id, zone); return v ? v.ronde : null; };
  /** Les oiseaux poses ici : { sorte, lieux }, ou null. */
  const nuees = (id, zone) => { const v = ici(id, zone); return v ? v.nuees : null; };

  return { VILLES, lire, devant, ronde, nuees };
})(typeof PLUME !== 'undefined' ? PLUME : require('./plume.js'));
if (typeof module !== 'undefined') module.exports = VIREES;
