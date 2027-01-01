// Chocolat Town, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_FONDERIE.
var VIE_FONDERIE = {
  zone: 'boulevards',
  tableau: [33, 24],
  caches: [[2, 4, 1, 'Vu tout en haut à gauche, derrière la grande sucette.'], [68, 4, -1, 'Vu tout en haut à droite, derrière la tour aux boules.'], [7, 17, 1, 'Vu à gauche, près de la chaise à bascule.'], [65, 20, -1, 'Vu à droite, sous les maisons en sucre.'], [15, 24, 1, 'Vu près du kiosque de gauche.'], [70, 37, -1, 'Vu en bas, tout à droite.'], [4, 42, 1, 'Vu en bas, tout à gauche.'], [49, 47, -1, 'Vu près de l\'entrée, à droite.']],
  primes: [
    ['Croûton', 'v_regain', 'Mange les murs. Les gens rentrent chez eux, et il n\'y a plus de chez eux.', 'C\'était un tout petit mur ! Et il avait un goût de noisette ! Tu aurais fait pareil !'],
    ['Lady Glaçage', 'v_cake_dame', 'Recouvre les fissures de sucre. Encaisse. La maison s\'effondre.', 'Regarde comme ça brille ! Ne t\'appuie pas dessus. Ne respire pas non plus.'],
    ['Petit Four', 'v_escarbille', 'Revend les goûters de Mama. Personne n\'ose acheter. Lui, il ose vendre.', 'Un biscuit royal ! Mange-le vite, et surtout, mange-le SANS LE DIRE.'],
    ['Réglisse', 'v_talon', 'Dort dans les pots de crème. Ne paie pas la crème.', 'Cinq minutes encore. La crème est tiède. Viens, il y a de la place.'],
    ['Madame Grumeau', 'v_tenaille', 'Met du sel dans le sucre. Pour voir.', 'Tu aurais dû voir leurs TÊTES ! Mille goûters, mille grimaces ! Je suis une artiste !'],
    ['Le Collecteur', 'v_sombreval', 'Réclame un impôt qui n\'existe pas. Ici, c\'est courageux.', 'Il me faut un mois de ta vie. Ou cent berrys. J\'accepte aussi les tartes.'],
    ['Nougat Dur', 'v_fiole', 'Casse des dents avec son nougat. Il est aussi dentiste.', 'Ça t\'a fait mal ? Ouvre grand. Ah oui. Ça va coûter cher.'],
  ],
  bande: ['hache:biscuit', 'pirate_recrue:biscuit', 'hache:biscuit'],
  services: [
    { nom: 'Le chapeau de la théière', hote: ['Brioche, qui sert le thé', 'v_cire', 23, 30], dit: 'Le couvercle de ma théière est parti se promener. Il chante, et il ne revient pas. Il adore le gâteau rayé.', chose: ['couvercle', 26, 8, 'Appeler le couvercle', 'Il fredonne. Il te voit, il rougit, et il saute dans ta main en continuant la chanson.'], texte: 'Retrouve le couvercle qui chante, près du gâteau rayé.', merci: 'Te voilà, vilain ! Il t\'a chanté le deuxième couplet ? Ah. Il t\'aime bien. Il le garde pour les amis.' },
    { nom: 'La recette de Lola', hote: ['Ganache, pâtissière', 'v_mahaut', 48, 23], dit: 'Une vraie recette de mariage ! Une fiancée me l\'avait donnée, avant de s\'enfuir. Le vent me l\'a prise. Il est gourmand, le vent.', chose: ['page_noland', 8, 35, 'Ramasser la recette', '« Ingrédient numéro un : le bon mari. À défaut, doubler le chocolat. »'], texte: 'Retrouve la recette, en bas à gauche.', merci: 'Doubler le chocolat ! J\'avais oublié ! Trente ans que je cherchais le bon mari.' },
    { nom: 'L\'âme égarée', hote: ['Chausson, tailleur de pommes', 'v_courbouillon', 62, 17], dit: 'Mon fauteuil est parti. Un fauteuil vivant, c\'est bien, mais ça se vexe. Je me suis assis trop fort. Il boude, en bas, à droite.', chose: ['fauteuil', 62, 40, 'S\'excuser auprès du fauteuil', 'Il renifle. Il fait semblant de ne pas entendre. Puis il tapote son propre coussin.'], texte: 'Réconcilie-toi avec le fauteuil, en bas à droite.', merci: 'Il est revenu ! Il m\'a donné un coup de pied, puis il m\'a tendu l\'accoudoir. C\'est ça, l\'amour.' },
    { nom: 'Un goûter trop haut', hote: ['Dragibus, qui ne grandit pas', 'v_milo', 13, 32], dit: 'Mon goûter est sur la maison au chapeau ! Je l\'ai mis là pour que mon frère le voie pas. Maintenant, moi non plus je le vois pas.', chose: ['tartelette', 52, 8, 'Attraper le goûter', 'Une tarte aux fruits. Une petite bouchée en moins, et une petite plume à côté. Le voleur n\'a pas insisté.'], texte: 'Récupère le goûter, en haut à droite, sous la maison au chapeau.', merci: 'On partage ! La plus grosse moitié pour toi. Non. Pour moi. Mais la moitié quand même !' },
    { nom: 'Le faire-part', hote: ['Dame Dragée, qui marie tout le monde', 'v_gudule', 42, 20], dit: 'Il manque un faire-part sur deux cents ! Sans lui, la famille de la mariée se vexe. Et ici, quand une famille se vexe...', chose: ['photo_trou', 17, 46, 'Ramasser l\'enveloppe', 'Un cœur en sucre ferme l\'enveloppe. Il a fondu. On dirait presque un vrai.'], texte: 'Retrouve le faire-part, tout en bas, à gauche.', merci: 'Deux cents ! Le mariage est sauvé. Les mariés ne se connaissent pas encore, mais ça, c\'est un détail.' },
  ],
  passants: [
    { id: 'pekoms', nom: 'Pekoms', ou: [30, 31, 1], dit: 'Gao ! Tu me trouves MIGNON ? Répète un peu ! Non, ne répète pas ! Je suis un LION ! Enlève cette tête attendrie, et bats-toi !', apres: 'Gao... J\'ai glissé sur de la crème. Et mon nez n\'est PAS mignon.' },
    { id: 'pudding', nom: 'Pudding, et son panier', ou: [53, 18, -1], duel: false, dit: 'Qu\'est-ce que tu regardes ? Goûte ça. ... Alors ? ALORS ? C\'est raté ? Dis-le, que c\'est raté ! (Elle rougit. Le chocolat est parfait.)', apres: 'N\'en parle à personne. Surtout pas à... Surtout pas à LUI. Quoi, qui, lui ? Personne !' },
    { id: 'tamago', toujours: true, nom: 'Le baron Tamago', ou: [18, 23, 1], dit: 'Soft-boiled, bien cuit, ou brouillé ? Je parle de vous, naturellement. La coquille d\'abord, la politesse ensuite.', apres: 'Ma coquille est fêlée. Ce n\'est rien. J\'en ai une autre en dessous.' },
    { id: 'bege', nom: 'Capone Bege', ou: [66, 30, -1], dit: 'J\'attends ma femme, elle choisit un gâteau. J\'ai une heure, un cigare, et une armée dans la poche. Tu m\'occupes ?', apres: 'Range ça. Ma femme arrive. Tu n\'as rien vu, et moi, j\'ai été très sage.' },
    { id: 'brulee', nom: 'Brûlée', ou: [9, 29, 1], dit: 'Uiuiui ! Miroir, petit miroir, qui va finir dans ma marmite ? Il dit que c\'est toi. Il dit ça de tout le monde. Mais là, il insiste.', apres: 'Uiii... Ne dis pas à mon frère que j\'ai perdu. Il viendrait. Et là, tu regretterais.' },
  ],
  place: {
    ou: [37, 30],
    decors: { marche: [['gouter_cake', 0, 0, 4, 2], ['sucre_orge', 6, 0], ['bol_bonbons', 7, 0]], musique: [['tambour', 1, 1], ['sucette', 7, 0]], lutte: [['sucette', 0, 0], ['sucette', 8, 0]], conte: [['bol_bonbons', 2, 1], ['sucre_orge', 7, 0]], soupe: [['marmite_g5', 3, 0], ['table', 6, 1, 2, 1], ['bol_cake', 1, 0]] },
    marche: ['Cassonade, qui passe la frontière', 'v_mirliton', 'Produits d\'ailleurs ! Salés ! Ne crie pas, on n\'a pas le droit. Choisis vite, avant que ça fonde.'],
    musique: [['Une contrebasse vivante', 'v_navarin', 'C\'est elle qui joue. Moi, je la tiens. Si je lâche, elle part en tournée.'], ['Cannelle, à la flûte en sucre', 'v_vendange', 'Il faut finir le morceau avant d\'avoir mangé la flûte. J\'y arrive une fois sur deux.'], ['Un pion en permission', 'pirate_recrue_biscuit', 'En rang, on marche au pas. En permission, on danse au pas. C\'est tout de suite plus joli.']],
    lutte: ['Sablé, pion d\'élite', 'hache_biscuit', 'Un contre un, et le vaincu finit dans le lait ! C\'est une expression. Enfin, d\'habitude.', 'Je me suis effrité. C\'est l\'humidité. C\'est toujours l\'humidité.', ['hache:biscuit']],
    conte: ['Une vieille horloge qui parle', 'v_couvee', [
      'Une petite géante est arrivée un jour dans une maison pleine d\'enfants. Il y eut un anniversaire, un gâteau, et puis plus d\'enfants. On ne finit jamais cette histoire.',
      'Chaque habitant donne un mois de sa vie par an. En échange, il a la paix. Certains comptent les mois. D\'autres comptent les gâteaux.',
      'Un miroir, ici, mène à un autre miroir. Une dame en connaît tous les chemins. Un jour, elle s\'y est perdue, et elle a trouvé une forêt.'], ['Berlingot, qui écoute', 'v_meche', 'Moi, j\'ai donné un mois. J\'ai huit ans et un mois de moins. C\'est quoi, huit ans et un mois de moins ?']],
    soupe: ['Crème Anglaise, qui ne rit pas', 'v_ciboulette', 'Soupe de chocolat, avec ou sans guimauve. « Sans » n\'existe pas. Un bol pour tout l\'équipage ?', 'Un bol par équipage. Après, c\'est Mama qui a faim.'],
  },
  bavards: ['ombeline', 'grondine'],
  rumeurs: ['Un mariage a fini en bagarre, en gâteau, et en barbe à papa. Dans cet ordre. On en a parlé trois ans.', 'Une porte a refusé d\'ouvrir à son propriétaire. Elle dit qu\'il ne dit jamais bonjour. On lui donne raison.', 'Quelqu\'un a compté les enfants de Mama. Il s\'est endormi. Il rêvait encore de prénoms.', 'Le fleuve de jus a changé de goût. Abricot. Le quartier est divisé.', 'Un homme mange ses beignets en cachette, couché par terre, caché dans une maison en mochi. Il ne faut PAS le dire.', 'Un arbre s\'est marié avec un lampadaire. C\'était sobre, et très émouvant.', 'On cherche encore un cuisinier blond. Pas pour le punir. Pour la recette.'],
  secrets: {
    panda: [2, 46],
    fixes: [{ chose: ['miroir_cake', 30, 3, 'Regarder dans le miroir', { l: 2 }], titre: 'Un miroir oublié', dit: ['Ton reflet te regarde. Tu lèves la main gauche. Il lève la gauche aussi. Ce n\'est pas comme ça que ça marche, un miroir.', 'Il s\'en rend compte, il rougit, et il recommence correctement.'] }],
    volages: [
      { chose: ['beignet_cake', 20, 13, 'Regarder le beignet'], titre: 'Un beignet tout seul', dit: 'Il est posé sur un mouchoir blanc, bien plié. À côté, un mot : « Ceci n\'a jamais eu lieu. » L\'écriture est très, très soignée.' },
      { chose: ['lampe_ile', 68, 46, 'Écouter le lampadaire'], titre: 'Un lampadaire qui fredonne', dit: 'Il chante tout bas. Il te demande si Mama est loin. Oui ? Alors il chante un peu plus fort. Mais pas trop.' },
      { chose: ['bol_bonbons', 46, 8, 'Prendre un bonbon'], titre: '« Servez-vous »', dit: 'Tu en prends un. Le bol dit : « Merci ! » Tu en prends un deuxième. Le bol dit : « ... D\'accord. » Tu t\'arrêtes là.' },
    ],
  },
  affaire: {
    nom: 'Une famille sur la pointe des pieds',
    pas: [
      { gens: ['Amande, qui parle tout bas', 'v_tisane', 29, 16, 1], texte: 'Écoute Amande, sous le gâteau rayé.', dit: ['Parle doucement. Les murs écoutent. Vraiment, ils ont des oreilles, c\'est le quartier. Ma famille veut partir d\'ici. Ce soir.', 'On nous demande un mois de plus chaque année. Mon petit en a donné deux. Il me faut du sirop : ça fait dormir les maisons. Vanille en vend.'], apres: 'On est toujours là ! Mais c\'est pour dire au revoir aux meubles. Ils ont pleuré. Le bateau attend.' },
      { qui: 'marchand_parure', texte: 'Demande du sirop à Vanille, la glacière.', dit: ['Du sirop qui endort les maisons ? Je ne vends pas ça. ... Le troisième flacon, derrière la fraise. Tu ne l\'as pas eu ici.', 'Ma sœur est partie, il y a dix ans. Je lui ai donné le même. Il te faut aussi quelqu\'un au bon endroit : vois Coudée, elle a le bras long.'] },
      { qui: 'foyer_long_bras', texte: 'Demande de l\'aide à Coudée, aux longs bras.', dit: ['Il faut ouvrir la grille du fleuve sans s\'approcher ? Facile. J\'ouvre les bocaux d\'en face sans me lever de table.', 'Mais un pion fait la ronde. Il note tout dans un carnet. Il le laisse sur le muret, en bas, quand il mange.'] },
      { chose: ['registre_encan', 40, 43, 'Arracher la page', 'Le carnet de ronde'], texte: 'Trouve le carnet de ronde, en bas de la grande rue.', dit: ['« Famille d\'Amande : paie en retard. Petit : deux mois pris au lieu d\'un. À ne pas ébruiter. » Quelqu\'un vole des mois pour son compte !', 'Tu arraches la page. Derrière toi, ça craque. Un biscuit vient de marcher sur du sucre.'] },
    ],
    chef: { nom: 'Le sergent Spéculoos', id: 'v_cake_pion', ou: [33, 33], sens: 1, troupe: ['hache:biscuit', 'pirate_recrue:biscuit', 'hache:biscuit'], noms: ['Le sergent Spéculoos', 'Un pion au beurre', 'Un pion sans beurre'], texte: 'Arrête le sergent Spéculoos, sur la grande rue.', dit: ['C\'est MON carnet. Un mois pour Mama, un mois pour moi. Qui va se plaindre ? Ils vivent si longtemps, ces gens.', 'Rends-moi la page. Ou je te prends quarante ans, et je te laisse la monnaie.'] },
    fin: { texte: 'La voie est libre. Préviens Amande.', dit: ['La grille est ouverte, les maisons ronflent, et le sergent est en miettes ? ... On y va. On y va vraiment.', 'Le petit a voulu te laisser ça. C\'est notre argent d\'ici. Là où on va, on en gagnera du vrai.'] },
    bilan: 'Une famille partie sur la pointe des pieds. Les murs n\'ont rien dit.',
    retour: { ou: [57, 24], dit: 'On m\'a recollé. Au caramel. Je suis plus dur, maintenant. Et un peu plus sucré, je l\'admets.' },
  },
  souvenir: {
    qui: ['Le doyen de la ville', 'v_tardif', 44, 25], affiches: [[24, 18], [48, 15], [27, 46]],
    dit: ['Je ne devrais pas te parler. Personne ne devrait. Mais toute la ville te salue en secret. Les lampadaires s\'inclinent quand tu passes. Tu as vu ?', 'On a mis de côté le prix de cent gâteaux. Si Mama demande, c\'était pour cent gâteaux.'],
    apres: 'Les maisons parlent de toi la nuit. Elles disent que tu marches doucement. C\'est un grand compliment, pour un sol.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_FONDERIE;
