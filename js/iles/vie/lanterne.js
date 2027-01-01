// Loguetown, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_LANTERNE.
var VIE_LANTERNE = {
  zone: 'ville',
  tableau: [38, 19],
  caches: [[17, 12, 1, 'Vu derrière La Broche d\'Or, côté ruelle.'], [49, 10, -1, 'Vu près du vestiaire, sur la terrasse de droite.'], [65, 24, -1, 'Vu tout à droite, contre les dernières maisons.'], [6, 27, 1, 'Vu tout à gauche, au bout du mur.'], [22, 34, 1, 'Vu rue des voiliers, près du bottier.'], [57, 42, -1, 'Vu sur le port, derrière les caisses.'], [10, 42, 1, 'Vu sur le port, chez le poissonnier.'], [45, 7, -1, 'Vu dans l\'ombre de la mairie.']],
  primes: [
    ['Griffe Molle', 'v_zenvers', 'Vole les bottes des marins endormis. Une seule à chaque fois.', 'Des bottes ? Quelles bottes ? Celle-ci est à moi. L\'autre aussi. Elles ne vont pas ensemble, et alors ?'],
    ['Madame Centime', 'v_gudule', 'Rend la monnaie en boutons peints. Très bien peints.', 'Ce sont de beaux boutons ! Certains valent plus cher que tes berrys !'],
    ['Oscar Trois-Noms', 'v_bouture', 'Loue la même chambre à trois clients. Ils se sont rencontrés.', 'Moi, c\'est Achille. Non, Oscar. Enfin, ça dépend de ce qu\'il y a sur ton papier.'],
    ['Gros Câlin', 'v_detenu_gros', 'Serre les gens très fort. Leur bourse reste dans ses bras.', 'Viens là, toi. Un câlin, un seul, et tu oublieras tout. Surtout ta bourse.'],
    ['Le Sourd', 'v_talon', 'N\'entend jamais « arrête-toi ». Entend très bien une pièce qui tombe.', 'Hein ? Quoi ? Plus fort ! ... Ah. Non, ça, j\'ai très bien entendu.'],
    ['Nine la Ficelle', 'v_timbale', 'Pêche les chapeaux depuis les toits. Cent douze, à ce jour.', 'Cent treize, si tu bouges pas. Ah. Tu bouges.'],
    ['Le Parrain du Sel', 'v_scorbut', 'Mouille le sel pour qu\'il pèse plus lourd. La ville entière a soif.', 'L\'eau, c\'est gratuit. C\'est tout le génie de l\'affaire, tu comprends ?'],
  ],
  bande: ['pirate_recrue', 'hache', 'pirate_tireur'],
  services: [
    { nom: 'La barbe du barbier', hote: ['Rasibus, barbier ambulant', 'v_laurier', 27, 6], dit: 'Mon rasoir ! Je rasais un pirate, il a éternué, et le rasoir est parti par-dessus les toits. Vers le port, je crois.', chose: ['lame_plantee', 23, 46, 'Retirer le rasoir', 'Il est planté entre deux pavés, bien droit. Un pigeon le regarde de loin. De très loin.'], texte: 'Retrouve le rasoir de Rasibus. Il est tombé vers le port.', merci: 'Il coupe encore ! Je t\'en offre une ? Non ? Dommage. J\'ai toujours la moitié du pirate à finir.' },
    { nom: 'Le parapluie de Roger', hote: ['Ondine, ouvreuse', 'v_margot', 54, 9], dit: 'J\'ai loué des parapluies, le jour de l\'exécution. Il en manque un depuis plus de vingt ans. On vient de le revoir en ville !', chose: ['parapluie', 8, 12, 'Prendre le parapluie', 'Le tissu est troué, mais l\'étiquette tient encore : « À rendre avant ce soir ».'], texte: 'Retrouve le parapluie loué. On l\'a vu en haut, à gauche.', merci: 'Plus de vingt ans de retard ! À un berry par jour, quelqu\'un me doit une maison.' },
    { nom: 'Un colis qui sonne', hote: ['Ficelle, coursier', 'v_milo', 15, 22], dit: 'J\'ai perdu un colis en courant. Il sonne. Enfin, il sonnait. Chez le libraire, ils ont entendu quelque chose.', chose: ['escargophone', 38, 33, 'Décrocher', '« Allô ? C\'est le colis ? » dit une voix. Puis, plus bas : « Chéri, il a répondu. »'], texte: 'Retrouve le colis qui sonne, du côté du libraire.', merci: 'Il sonnait encore ? C\'est une dame. Elle appelle tous ses colis, pour savoir s\'ils arrivent bien.' },
    { nom: 'La dernière mandarine', hote: ['Clémentine, confiseuse', 'v_passerose', 46, 20], dit: 'Une caisse de mandarines d\'Orange est tombée du chariot, tout en bas, sur le quai. Il m\'en faut une pour ma confiture !', chose: ['panier_mandarines', 31, 47, 'Ramasser le panier', 'Il en reste onze. Douze, il y a un instant. Un enfant s\'éloigne en mâchant.'], texte: 'Rapporte les mandarines tombées sur le quai.', merci: 'Parfaites ! Mon secret, c\'est de les laisser voyager. Elles arrivent plus sucrées, et un peu vexées.' },
    { nom: 'Un mot d\'adieu', hote: ['Fanal, veilleur du port', 'v_prudent', 62, 46], dit: 'Un jeune est parti en mer ce matin. Il a laissé une lettre pour sa mère, et le vent l\'a emportée vers la grande fontaine.', chose: ['photo_trou', 19, 23, 'Ramasser la lettre', '« Maman, je pars devenir pirate. J\'ai pris un pull. » Le deuxième mot est souligné. Le dernier aussi.'], texte: 'Retrouve la lettre envolée, près de la grande fontaine.', merci: 'Il a pris un pull ? Alors elle dormira. Merci. J\'irai la lui porter moi-même.' },
  ],
  passants: [
    { id: 'django', toujours: true, nom: 'Jango, de passage', ou: [32, 21, 1], dit: 'Un, deux, Jango ! Le concours de danse est annulé. Je suis venu de loin, et j\'ai déjà mes chaussures. On fait quoi, alors ?', apres: 'Tu as le rythme ! Pas le bon, mais tu en as un.' },
    { id: 'tashigi', nom: 'Tashigi', ou: [47, 42, 1], dit: ['Je cherche un sabre rare. Une de mes fiches dit qu\'il serait passé par ce port.', 'Toi ? Tu es... un instant, mes lunettes. Ah. Ah ! En garde !'], apres: 'Ça ne compte pas. J\'avais mes lunettes sur la tête.' },
    { id: 'v_johnny', toujours: true, nom: 'Johnny, chasseur de primes', ou: [41, 35, 1], duel: false, dit: 'Yosaku a le mal de mer. Sur le quai. Il n\'est même pas monté à bord.', apres: 'Si tu vois Yosaku, ne lui parle pas de soupe.' },
    { id: 'dragon', nom: 'Une silhouette encapuchonnée', ou: [30, 10, 1], duel: false, dit: 'Le vent tourne, aujourd\'hui. Il tourne souvent, ici. Cette ville a vu finir une époque. Elle en verra d\'autres.', apres: 'Va. La mer n\'attend pas, et ceux qui te cherchent non plus.' },
    { id: 'alvida', nom: 'Alvida', ou: [56, 18, -1], dit: 'Regarde-moi bien. Qui est la plus belle de toutes les mers ? Prends ton temps. Mais réponds juste.', apres: 'Tu frappes fort. Tu as bon goût, aussi. L\'un excuse l\'autre.' },
  ],
  place: {
    ou: [21, 17],
    decors: { marche: [['stand', 0, 0, 3, 2], ['caisses', 6, 0], ['tonneau', 7, 0], ['sacs', 7, 1]], musique: [['tambour', 1, 1], ['guirlande_oni', 3, -1, 4, 1]], lutte: [['tonneau', 1, 0], ['tonneaux_sake', 6, 0, 2, 1], ['banc', 1, 1, 2, 1]], conte: [['banc', 1, 1, 2, 1], ['lanterne_rue', 7, 0]], soupe: [['marmite_g5', 3, 0], ['table', 6, 1, 2, 1], ['tabouret', 1, 1]] },
    marche: ['Balluchon, marchand de passage', 'v_mirliton', 'Mes caisses viennent de partout, sauf d\'ici. Regarde vite : demain, je vends ailleurs.'],
    musique: [['Gigue, violoniste', 'v_tartane', 'On joue pour les bateaux qui partent. Ceux qui restent profitent aussi.'], ['Tempo, tambour', 'v_mousse_quai', 'Plus vite ? Je peux plus vite ! Elle, elle ne peut pas.'], ['Un danseur', 'v_docker', 'J\'ai porté quarante caisses ce matin. Là, je porte juste le rythme.']],
    lutte: ['Brasdur, champion du port', 'v_varlope', 'Bras de fer, lutte, chaises : tout est permis, sauf les dents. La cagnotte est dans mon chapeau.', 'Le chapeau est vide. Et moi, je vais m\'asseoir un peu.', ['hache']],
    conte: ['Mémoire, conteur de la place', 'v_tardif', [
      'Le jour de l\'exécution, Roger a souri. Dix mille personnes l\'ont vu. Le lendemain, il ne restait plus une barque au port.',
      'Ma grand-mère a connu Roger enfant. Elle disait : « Il mangeait bien. » C\'est tout. Vingt ans de secrets, et elle a gardé celui-là.',
      'On dit que celui qui monte sur l\'échafaud et qui sourit ira jusqu\'au bout. On a essayé. Le menuisier a souri. Il est toujours menuisier.'], ['Pois-Chiche, qui écoute', 'v_piment', 'Il raconte bien. Il change la fin quand je pleure.']],
    soupe: ['Louche-d\'Or, soupière', 'v_tatonne', 'Soupe du port ! Poisson, patate, et un secret. Le secret, c\'est encore de la patate. Un bol pour tout l\'équipage ?', 'Un bol par équipage et par marmite. Reviens quand j\'aurai épluché le reste.'],
  },
  bavards: ['guide', 'maraichere'],
  rumeurs: ['On dit qu\'un coffre de Roger dort sous la ville. On le dit surtout aux gens qui vendent des pelles.', 'La statue de la fontaine aurait changé de bras cette nuit. Ou alors c\'est moi qui suis passé de l\'autre côté.', 'Un enfant a écrasé sa glace sur un capitaine de la Marine. Le capitaine lui en a payé cinq boules. Ne le répète pas, il a une réputation.', 'Une dame achète toutes les bougies de la ville. Personne ne sait pourquoi. Sa maison est très bien éclairée.', 'Il paraît que les prix montent à Nanohana. Ici aussi, mais ici, c\'est de ma faute.', 'Un pirate a dormi sur l\'échafaud, pour voir. Il dit qu\'on y dort mal. Il dit aussi qu\'on y rêve grand.', 'La cloche a sonné treize fois hier. L\'horloger jure qu\'il y avait treize heures.'],
  secrets: {
    panda: [69, 49],
    fixes: [
      { qui: ['Un vieux, sur sa caisse', 'v_nord', 65, 31, -1], dit: ['J\'étais là. Au premier rang. Il a regardé la foule, et moi, j\'ai cru qu\'il me regardait, moi.', 'On était dix mille à croire ça. Je leur ai demandé.'] },
    ],
    volages: [
      { chose: ['chat', 6, 49, 'Gratter le chat', { teinte: 2 }], titre: 'Un chat tigré', dit: 'Il porte un petit bandana rouge. Il te regarde, tape deux fois du pied, et fait semblant de n\'avoir rien fait.' },
      { qui: ['Un homme au nez rouge', 'v_croute', 32, 6, 1], dit: ['Un nez rouge ? QUEL NEZ ROUGE ? C\'est le froid ! Il fait froid, non ?', '(Il fait très chaud. Il s\'en va en marchant de côté, avec une carte au trésor qui dépasse de sa poche.)'] },
      { chose: ['tas_journaux', 53, 49, 'Lire le journal du dessus'], titre: 'Un vieux journal', dit: ['La date est effacée. En une : « Un bébé rit pendant l\'averse. La mère s\'excuse auprès des voisins. »', 'Quelqu\'un a écrit à côté : « Gardez cette page. Vous verrez. »'] },
    ],
  },
  affaire: {
    nom: 'Les vraies fausses reliques',
    pas: [
      { gens: ['Maître Grippe-Sou, antiquaire', 'v_plumeau', 41, 16, 1], texte: 'Écoute Maître Grippe-Sou, sur la place.', dit: ['On a vendu hier la moustache de Roger. C\'est la neuvième ce mois-ci. Roger n\'avait qu\'une moustache !', 'Ces faux ruinent les honnêtes gens. Et moi aussi. Huppe a vu quelqu\'un coller des poils, près de la fontaine.'], apres: 'La neuvième moustache ! Et il y a déjà une liste d\'attente pour la dixième.' },
      { qui: 'gamin', texte: 'Demande à Huppe ce qu\'il a vu, près de la grande fontaine.', dit: ['Oui, j\'ai vu ! Un monsieur coupait les poils d\'un cheval. Il leur disait « tu es une légende ».', 'Après, il est descendu vers la rue des voiliers. Ça sentait la colle jusqu\'ici.'] },
      { chose: ['caisse_manteaux', 47, 34, 'Fouiller la caisse', 'Une caisse qui sent la colle'], texte: 'Cherche ce qui sent la colle, rue des voiliers.', dit: ['Douze chapeaux de Roger. Tous neufs. Trois ont encore le prix.', 'Au fond, un bon de livraison : « Dent de Roger, lot de quarante. À remettre à l\'horloger. »'] },
      { qui: 'foyer_horloger', texte: 'Suis le bon de livraison jusque chez Cadran, l\'horloger de la rue des voiliers.', dit: ['Quarante dents ? Je les vends pas, moi ! On me force à les garder ! Il revient les chercher ce soir, sur le port.', 'Il se fait appeler « le Neveu de Roger ». Il a aussi les papiers. Faux, les papiers.'] },
    ],
    chef: { nom: 'Le Neveu de Roger', id: 'v_cabillot', ou: [41, 43], sens: 1, troupe: ['hache', 'pirate_tireur', 'arbalete'], noms: ['Le Neveu de Roger', 'La Nièce', 'Le Cousin par alliance'], texte: 'Attrape le Neveu de Roger, sur le port, près de l\'arche.', dit: ['Je suis le neveu du Roi des Pirates ! Par ma mère ! Enfin, par une dame qui l\'a vu passer !', 'Tu veux une dent ? Je te fais un prix. Non ? Alors tu vas en laisser une.'] },
    fin: { texte: 'Le faux neveu est pris. Retourne voir Maître Grippe-Sou, sur la place.', dit: ['Quarante dents, douze chapeaux, neuf moustaches... Il y avait de quoi refaire quatre Roger !', 'Voilà ta part. Et garde un chapeau, si tu veux. Personne n\'est obligé de savoir.'] },
    bilan: 'Neuf moustaches au feu. Roger aurait bien ri.',
    retour: { ou: [27, 46], dit: 'Le Neveu de Roger ? Connais pas. Moi, je suis son filleul. J\'ai des papiers tout neufs.' },
  },
  souvenir: {
    qui: ['L\'adjoint à la mairie', 'v_soufflet', 39, 6], affiches: [[20, 9], [50, 16], [26, 38]],
    dit: ['La mairie a voté. Tu as retrouvé, réparé, rapporté et arrêté plus de choses ici que nous en dix ans.', 'On ne peut pas te donner de médaille, tu es pirate. Alors on a mis ton affiche partout. Et voici l\'argent de la médaille.'],
    apres: 'Les enfants jouent à « toi » dans la cour de l\'école. Ils se battent pour avoir ton rôle.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_LANTERNE;
