// Nanohana, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_SABLIER.
var VIE_SABLIER = {
  zone: 'ville',
  apres: true, // tout cela suppose l'ile liberee : la ville ne revit qu'ensuite
  tableau: [41, 20],
  caches: [[5, 11, 1, 'Vu tout en haut à gauche, dans les jardins.'], [62, 11, -1, 'Vu dans les jardins de droite, à l\'ombre.'], [22, 14, 1, 'Vu sous les jardins, côté gauche.'], [3, 24, 1, 'Vu à la sortie ouest, près du mur.'], [70, 24, -1, 'Vu à la sortie est, contre le mur.'], [24, 32, 1, 'Vu au bazar, derrière une tente, à gauche.'], [64, 31, -1, 'Vu au bazar, tout à droite, entre deux jarres.'], [57, 42, -1, 'Vu au bout d\'un ponton, sur le quai.']],
  primes: [
    ['Sahra la Dune', 'v_braisine', 'Vend des cartes du désert. Elles montrent toutes sa maison.', 'Ma carte est juste ! On y voit très bien ma maison. Le reste, c\'est du sable, tu l\'aurais trouvé seul.'],
    ['Le Faux Marchand d\'Ombre', 'v_paupiere', 'Loue une place à l\'ombre, puis déplace la tente.', 'Tu as payé pour de l\'ombre. Je n\'ai jamais dit qu\'elle resterait.'],
    ['Cactus', 'v_regain', 'Pique les bourses. Pique aussi les gens, mais sans le vouloir.', 'Ne me serre pas la main. Non, vraiment. C\'est un conseil.'],
    ['Monsieur Presque', 'v_bemol', 'Se dit ancien agent secret. Le dit à tout le monde.', 'Mon nom de code est secret. C\'est Monsieur Presque. ... Oublie ça.'],
    ['Dame Mirage', 'v_estoc', 'On la voit partout. Elle n\'y est jamais. Les caisses non plus.', 'Tu me vois ? Félicitations. D\'habitude, les gens frappent le mur.'],
    ['Zéphir le Chamelier', 'v_mirliton', 'Vend des chameaux. Toujours le même. Il revient tout seul.', 'Il rentre parce qu\'il m\'aime ! Ce n\'est pas du vol, c\'est de l\'affection !'],
    ['Gorge-Sèche', 'v_loueur', 'Boit l\'eau des puits du quartier. Tous les puits. Tout le quartier.', 'J\'avais soif. C\'est grave, d\'avoir soif ? Ça fait six ans que j\'ai soif.'],
  ],
  bande: ['arbalete', 'hache', 'pirate_recrue'],
  services: [
    { nom: 'La perruque d\'Igaram', hote: ['Bouclette, perruquière', 'v_meridienne', 50, 6], dit: 'Une perruque à rouleaux, commandée par le palais ! Elle s\'est envolée vers le bazar. On l\'a prise pour un oiseau.', chose: ['pelote_fil', 15, 24, 'Attraper la perruque', 'Un poussin dort dedans. Il ouvre un œil. Il a l\'air très bien coiffé.'], texte: 'Rattrape la perruque envolée, au bazar, côté gauche.', merci: 'Elle sent le poussin. Ça ne fait rien, le client aussi.' },
    { nom: 'L\'eau de la grand-mère', hote: ['Le petit Siloé', 'v_degre', 30, 23], dit: 'Mamie veut l\'eau de la jarre bleue. Pas une autre ! Elle est près du quai. Moi, je porte pas : je renverse.', chose: ['jarre', 57, 43, 'Remplir la gourde', 'L\'eau est fraîche. Au fond, quelqu\'un a peint un poisson qui sourit.'], texte: 'Remplis la gourde à la jarre bleue, près du quai, à droite.', merci: 'T\'as pas renversé ! Mamie dit que c\'est l\'eau de quand il pleuvait pas. Elle a meilleur goût, parce qu\'on l\'attendait.' },
    { nom: 'Le serment du canard', hote: ['Plume, dresseuse de canards', 'v_ciboulette', 60, 18], dit: 'Un canard coureur a perdu son foulard de la garde. Il refuse de courir sans. Il refuse même de marcher.', chose: ['serviette', 15, 6, 'Ramasser le foulard', 'Brodé dessus : « Escadron, toujours à l\'heure ». Il a séché au soleil trois jours.'], texte: 'Retrouve le foulard du canard, dans les jardins d\'en haut, à gauche.', merci: 'Regarde-le ! Il salue ! Bon, il salue le mur. Mais l\'intention est là.' },
    { nom: 'Une lettre sans timbre', hote: ['Sandale, gardien de la porte', 'v_gnomon', 46, 23], dit: 'Une lettre pour Yuba est tombée du sac. Le vieux Toto l\'attend. Il creuse, il lit, il creuse. Il lui faut bien ça.', chose: ['page_noland', 9, 32, 'Ramasser la lettre', '« Papa, on revient bientôt. Garde-nous un peu de sable. » C\'est signé de toute une famille.'], texte: 'Retrouve la lettre pour Yuba, au bazar, en bas à gauche.', merci: 'Une famille entière qui rentre... Je pars moi-même ce soir. À pied. Ça mérite qu\'on marche.' },
    { nom: 'L\'épice interdite', hote: ['Muscade, cuisinière pressée', 'v_ecoutille', 44, 32], dit: 'Il me faut du piment noir. Mon fournisseur a fui en le goûtant. Il a laissé le sac là-haut, près des jardins.', chose: ['sacs', 59, 7, 'Prendre le sac', 'Tu éternues. Un mur plus loin, quelqu\'un éternue aussi.'], texte: 'Rapporte le piment noir, laissé dans les jardins de droite.', merci: 'Une pincée pour dix litres ! Le dernier qui en a mis deux parle encore aux plantes.' },
  ],
  passants: [
    { id: 'mr2', nom: 'Bon Clay, en vacances', ou: [30, 18, 1], dit: 'Un, deux, trois, pirouette ! Je cherche quelqu\'un pour danser. Ou pour se battre. C\'est la même musique !', apres: 'Quel jeu de jambes ! Je pleure ! C\'est l\'amitié, ça, ou c\'est le mascara ?' },
    { id: 'ace', nom: 'Ace', ou: [41, 32, -1], dit: ['(Il dort debout, une brochette à la main. Il se réveille d\'un coup.) Hein ? Quoi ? J\'ai payé ! ... Je crois.', 'Tu as l\'air d\'avoir faim de bagarre. Moi, j\'ai fini de manger. Ça tombe bien.'], apres: 'Ouf ! Ça creuse. (Il se rendort. La brochette tient toujours.)' },
    { id: 'v_goldenweek', nom: 'Une petite peintre, sur un tonneau', ou: [9, 26, 1], duel: false, dit: 'Je peins les émotions. Celle-ci, c\'est le jaune du rire. Regarde bien. ... Tu ne ris pas ? J\'ai dû mettre trop de thé.', apres: 'Ma patronne veut rouvrir un café. Nos anciens collègues viendront tous. Moi, je viens pour les biscuits.' },
    { id: 'pell', nom: 'Pell, le Faucon', ou: [26, 7, 1], dit: 'D\'en haut, on voit qui regarde la ville et qui la surveille. Toi, tu la regardes. Montre-moi tout de même ce que tu vaux.', apres: 'Le royaume dort mieux quand des gens comme toi passent. Ne le répète pas aux gardes.' },
    { id: 'koza', nom: 'Koza', ou: [66, 7, -1], dit: 'Avant, je menais des hommes. Maintenant, je mène de l\'eau dans des tuyaux. Ça manque un peu de cris. Tu me rafraîchis ?', apres: 'Ha ! Ça fait du bien. Demain, j\'aurai mal partout, et mes tuyaux n\'en sauront rien.' },
  ],
  place: {
    ou: [46, 14],
    decors: { marche: [['etal_parfum', 0, 0, 2, 1], ['jarre', 2, 0], ['sacs', 6, 0], ['sacs', 7, 0], ['parasol', 8, 1]], musique: [['tambour', 1, 1], ['parasol', 8, 1]], lutte: [['brasero', 0, 0], ['brasero', 8, 0], ['jarre', 7, 1]], conte: [['foyer_nuit', 2, 1], ['parasol', 7, 0]], soupe: [['chaudron', 3, 0], ['table', 6, 1, 2, 1], ['jarre', 1, 0]] },
    marche: ['Caravane, marchande de passage', 'v_motus', 'Quarante jours de désert pour arriver ici. Regarde vite : je repars quand mes pieds seront froids.'],
    musique: [['Sistre, musicien', 'v_cabillot', 'Cette chanson parle de la pluie. On la jouait pour l\'appeler. Maintenant, on la joue pour la garder.'], ['Oasis, danseuse', 'v_perle', 'Le secret, c\'est les épaules. Le reste suit, ou pas.'], ['Derbouka, tambour', 'v_fricot', 'Le canard tape du pied. Il est plus juste que moi.']],
    lutte: ['Granit, lutteur des sables', 'v_varlope', 'On lutte à l\'ancienne : celui qui avale du sable a perdu. J\'en ai avalé beaucoup, pour apprendre.', 'Pfff. Ptou. Le sable d\'aujourd\'hui est moins bon que celui d\'hier.', ['hache']],
    conte: ['Dune, qui raconte', 'v_gnomon_jeune', [
      'Un homme creusait le même puits chaque nuit. Le vent le rebouchait chaque matin. Un jour, le vent s\'est fatigué. Pas lui.',
      'On dit qu\'un roi, ici, a refusé une poudre qui fait pleuvoir. Le peuple a eu soif, et le roi aussi. Il a bu le dernier.',
      'Une princesse est partie en mer sur un canard. Non, ne ris pas. Le canard, lui, ne riait pas du tout.'], ['Pistil, qui écoute', 'v_tinte', 'Le canard, c\'est mon préféré. Il est courageux, et il a peur de tout.']],
    soupe: ['Harissa, aux fourneaux', 'v_clepsine', 'Ragoût du désert ! Ça pique, ça réchauffe, et après, l\'eau a un goût de fête. Un bol pour tout l\'équipage ?', 'Un bol par équipage ! Après deux, on voit des oasis.'],
  },
  bavards: ['guide', 'epiciere'],
  rumeurs: ['Un homme a vendu sa part de pluie. L\'acheteur attend toujours devant chez lui, avec un seau.', 'Un crabe géant aide les caravanes à passer. Il ne prend que les dames. On le signale, mais il est bien élevé.', 'Il paraît que le casino était une banque. Ou l\'inverse. En tout cas, on y perdait son argent des deux façons.', 'Les tortues du désert seraient revenues près de Yuba. Elles ont l\'air de savoir où elles vont. Ce n\'est pas le cas des gens.', 'Un parfumeur a mis le désert en flacon. Ça sent le chaud. Ça se vend très bien en hiver, ailleurs.', 'On a vu un faucon plus grand qu\'un homme. C\'était un homme.', 'Un pirate endormi a mangé quinze plats sans se réveiller. Le patron lui a fait un prix, par respect.'],
  secrets: {
    panda: [68, 32],
    fixes: [{ chose: ['cape_canard', 13, 46, 'Toucher la petite cape'], titre: 'Une petite cape', dit: ['Taille canard. Brodée à l\'intérieur : « Au plus courageux de mes gardes. » L\'écriture est celle d\'une enfant.', 'Au bout du ponton, des traces de palmes. Elles partent vers le large, et elles reviennent.'] }],
    volages: [
      { chose: ['mouton', 5, 31, 'Saluer le mouton'], titre: 'Un mouton ?', dit: 'Il n\'y a pas de moutons, à Nanohana. Il le sait. Il te demande de ne rien dire.' },
      { qui: ['Un homme très ordinaire', 'v_sigisbert', 20, 7, 1], dit: ['Je suis un habitant tout à fait normal. J\'aime le sable. Et les impôts.', '(Il porte un numéro cousu dans le dos. Il s\'en aperçoit, et recule contre le mur.)'] },
      { chose: ['gourde_toto', 57, 45, 'Regarder la gourde'], titre: 'Une vieille gourde', dit: 'Elle est lourde. Dedans, de l\'eau de Yuba. Sur le cuir, une marque de dents, un X tracé au couteau, et un petit « merci ».' },
    ],
  },
  affaire: {
    nom: 'Les agents en retraite',
    pas: [
      { gens: ['Cardamome, marchande de tapis', 'v_mahaut', 43, 24, -1], texte: 'Écoute Cardamome, près du bassin du bazar.', dit: ['On me rackette ! Un homme vient chaque semaine. Il signe d\'un numéro. Il sent la poudre et le thé à la menthe.', 'Le vieux Sieste a tout vu, tous les régimes, toutes les bandes. Il dort, mais il voit. Demande-lui.'], apres: 'Ma boutique dort tranquille. Moi, pas encore. Ça viendra.' },
      { qui: 'conteur', texte: 'Demande au vieux Sieste qui sont ces hommes.', dit: ['Des numéros, oui. Ils étaient cent, avant. Leur patron est tombé, mais personne ne leur a dit d\'arrêter.', 'Poivrade leur vend du thé. Beaucoup de thé. L\'épicier, aux Trois Cents Épices, un peu plus loin.'] },
      { qui: 'foyer_epicier', texte: 'Interroge Poivrade, l\'épicier du bazar.', dit: ['Du thé à la menthe ? Trois sacs par semaine ! Pour un « club de lecture ». Personne n\'a jamais emprunté un livre.', 'Ils se retrouvent près des jardins, à droite. Ils laissent les ordres dans une jarre. Tu n\'as rien entendu !'] },
      { chose: ['jarre', 49, 11, 'Fouiller la jarre', 'La jarre aux ordres'], texte: 'Fouille la jarre, à l\'entrée des jardins de droite.', dit: ['Trente billets, tous pareils : « En attente des ordres de Monsieur Zéro. » Le plus vieux a jauni.', 'Le dernier est d\'hier : « Toujours pas d\'ordres. On se retrouve au ponton. Apporte les biscuits. »'] },
    ],
    chef: { nom: 'Monsieur 46', id: 'v_agent', ou: [57, 44], sens: -1, troupe: ['hache', 'arbalete', 'pirate_tireur'], noms: ['Monsieur 46', 'Mademoiselle Mardi', 'Monsieur 47'], texte: 'Trouve le club de lecture, au bout du ponton, sur le quai.', dit: ['Ah ! Enfin ! Monsieur Zéro t\'envoie ? Non ? ... Alors tu en sais trop. Ou pas assez. Dans le doute, on se bat.', 'Mademoiselle Mardi, pose les biscuits.'] },
    fin: { texte: 'Le club est dissous. Va rassurer Cardamome, au bazar.', dit: ['Ils attendaient des ordres depuis tout ce temps ? Personne ne leur avait dit que c\'était fini ?', 'Tiens, c\'est la caisse du racket. Et je leur ai trouvé du travail. Ils plient mes tapis. Ils plient très bien.'] },
    bilan: 'Cent agents, zéro ordre, trois sacs de thé.',
    retour: { ou: [18, 11], dit: 'Les tapis, c\'est bien. Mais un agent reste un agent. J\'ai reçu un ordre ! Bon. C\'est moi qui l\'ai écrit.' },
  },
  souvenir: {
    qui: ['Une dame du palais', 'v_terracotta', 28, 8], affiches: [[26, 22], [63, 15], [47, 42]],
    dit: ['Le palais tient un registre des gens qui ont aidé Nanohana. Ton nom y prend une page entière. Le scribe a mal au poignet.', 'Le roi Cobra te fait porter ceci. Il voulait ajouter un parfum. Nous l\'avons arrêté à temps.'],
    apres: 'Les enfants du bazar se fabriquent des chapeaux comme le tien. Même ceux qui ne t\'ont jamais vu de près.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_SABLIER;
