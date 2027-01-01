// Le village d'Elbaf, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_COL.
var VIE_COL = {
  zone: 'ville',
  tableau: [36, 26],
  caches: [[9, 5, 1, 'Vu tout en haut à gauche, sous les sapins.'], [61, 6, -1, 'Vu en haut à droite, sous le grand chêne.'], [5, 19, 1, 'Vu à gauche, derrière la Broche.'], [66, 13, -1, 'Vu à droite, près du puits.'], [2, 29, 1, 'Vu tout à gauche, derrière la forge.'], [58, 34, -1, 'Vu à droite, sous les sapins du bas.'], [15, 39, 1, 'Vu en bas à gauche, entre deux maisons.'], [66, 41, -1, 'Vu en bas, tout à droite.']],
  primes: [
    ['Petit Ulf', 'v_elb_frileux', 'Un géant de neuf mètres. Vole des couvertures. Toutes les couvertures.', 'J\'ai FROID ! Neuf mètres, tu te rends compte ? Il y en a, des endroits où avoir froid !'],
    ['Le Nain de Passage', 'v_gabelou', 'Un humain. Vend des « armes de géant » qui sont des cure-dents.', 'C\'est une lance ! Regarde la pointe ! ... Oui, bon, il y avait de la viande au bout.'],
    ['Hilda Deux-Parts', 'v_marigold', 'Mange la part des autres au banquet. Ici, c\'est le crime le plus grave.', 'Elle allait REFROIDIR ! J\'ai sauvé cette viande ! Je l\'ai sauvée quatre fois !'],
    ['Crâne de Mouton', 'v_verglas', 'Raconte la fin des sagas avant le conteur.', 'À la fin, le héros meurt. Celui de demain aussi. Tu veux celle de jeudi ?'],
    ['Grimnir le Borgne', 'v_zou_lion', 'Se fait passer pour un dieu. Demande des offrandes, et de la bière.', 'JE SUIS LE TONNERRE ! ... Ce bruit ? C\'était mon ventre. Le tonnerre a faim.'],
    ['Solvi la Taupe', 'v_milicien', 'Creuse sous les maisons pour trouver l\'or des anciens. Les maisons penchent.', 'Encore deux mètres, et j\'y suis ! Ne t\'appuie pas sur ce mur. Ni sur celui-là.'],
    ['Mauvais Rêve', 'v_zombie_valet', 'Crie la nuit pour faire croire aux cauchemars. Vend des bougies le matin.', 'BOUH ! ... Ça marche mieux dans le noir. Une bougie ?'],
  ],
  bande: ['hache', 'arbalete', 'hache'],
  services: [
    { nom: 'La dent de lait', hote: ['Petite Saga, qui a perdu une dent', 'v_elb_gamine', 18, 24], dit: 'Ma dent est tombée ! Elle a ROULÉ ! Elle est grosse comme toi ! Si je la mets pas sous l\'oreiller, la fée des neiges viendra pas !', chose: ['cube_elb', 46, 32, 'Pousser la dent', 'Elle pèse le poids d\'un homme. Il y a un petit trou dedans. Trop de miel.'], texte: 'Retrouve la dent, en bas à droite de la grande allée.', merci: 'MA DENT ! Maman dit que la fée laissera une pièce. Une pièce de géant. On pourra s\'asseoir dessus.' },
    { nom: 'Le clou du bateau', hote: ['Torsten, charpentier de marine', 'v_elb_forgeron', 51, 29], dit: 'Il me manque un clou pour la coque. Un seul. Il fait deux mètres. Je l\'ai posé là-haut, près de la grande salle, et je l\'ai oublié en chantant.', chose: ['chaine_granit', 26, 9, 'Traîner le clou', 'Quelqu\'un l\'a pris pour un poteau. Il y a une chèvre attachée dessus. Tu détaches la chèvre.'], texte: 'Rapporte le clou, en haut, à gauche de la grande salle.', merci: 'Et un clou ! Et un bateau ! On chante toujours trop tôt. C\'est comme ça qu\'on chante le plus.' },
    { nom: 'Le livre trop petit', hote: ['Bragi, instituteur', 'v_gnomon', 43, 16], dit: 'Un livre des humains. Il est grand comme mon ongle ! Je l\'ai éternué. Il est parti vers les tentes, à gauche.', chose: ['livre_elb', 13, 26, 'Ramasser le livre', '« Le Brave Guerrier de la Mer ». Les pages sont cornées, avec beaucoup de délicatesse, par de très gros doigts.', { l: 2 }], texte: 'Retrouve le petit livre, à gauche, près des tentes.', merci: 'Merci. Les petits me le demandent chaque soir. Je lis avec une loupe, et je fais toutes les voix.' },
    { nom: 'La corne d\'appel', hote: ['Ask, guetteur de la côte', 'v_scorbut', 62, 27], dit: 'Ma corne ! Sans elle, comment dire « navire en vue » ? J\'ai crié, hier. On m\'a entendu sur TROIS îles. Un oiseau est tombé.', chose: ['tambour', 20, 41, 'Soulever la corne', 'Tu souffles, pour voir. Un mur, au loin, perd deux pierres.'], texte: 'Retrouve la corne, tout en bas, à gauche.', merci: 'HOOOOOOO ! ... Pardon. Ça m\'avait manqué. Tu entends encore ? Tu m\'entends ? ... Je te remercie plus tard.' },
    { nom: 'Du miel pour l\'ours', hote: ['Ragna, qui soigne les bêtes', 'v_vendange', 9, 32], dit: 'Un ours a mal à la patte. Il veut du miel, et il a raison. Le pot est près du puits. Attention, les abeilles d\'ici ont des prénoms.', chose: ['jarre', 64, 15, 'Prendre le pot de miel', 'Bzz. Une abeille de la taille d\'un chat te regarde. Elle te laisse passer. Tu as dit « s\'il te plaît ».'], texte: 'Rapporte le pot de miel, tout à droite, près du puits.', merci: 'Il ronronne ! Un ours, ça ronronne. Personne ne le sait, parce que personne ne leur donne de miel.' },
  ],
  passants: [
    { id: 'hajrudin', nom: 'Hajrudin', ou: [39, 27, 1], dit: 'Un jour, tous les géants navigueront sous le même drapeau. En attendant, je m\'échauffe. Tu es petit. Ça m\'oblige à viser. C\'est bien.', apres: 'GABABABA ! Tu cours partout ! On dirait qu\'on se bat contre la pluie !' },
    { id: 'dorry', nom: 'Dorry, l\'Ogre Bleu', ou: [21, 20, 1], dit: 'Gegyagyagya ! J\'ai fait cent ans de duel, et je m\'ennuie depuis mardi ! Un petit combat, pour l\'honneur ? On oubliera aussi pourquoi !', apres: 'Cinquante-deux mille, quatre cent... Non. Je recompterai. C\'était beau, de toute façon.' },
    { id: 'v_elb_jarul', nom: 'Jarul, le plus vieux des géants', ou: [32, 9, 1], duel: false, dit: 'J\'ai un sabre dans la tête depuis si longtemps qu\'il fait partie de la famille. Mourir vieux ? Bah. J\'attends encore une occasion qui en vaille la peine.', apres: 'Quand on a mon âge, petit, tout le monde est un enfant. Même les montagnes.' },
    { id: 'broggy', nom: 'Broggy, l\'Ogre Rouge', ou: [50, 19, -1], dit: 'Gababababa ! Mon ami dort, et ma hache s\'ennuie ! Frappe fort, petit guerrier ! Ma barbe aime le bruit !', apres: 'Quel choc ! Une vraie bataille ! Viens boire ! Comment ça, le tonneau est plus grand que toi ? Entre dedans !' },
    { id: 'gab_snake', toujours: true, nom: 'Gab, de passage au port', ou: [48, 41, -1], dit: 'Le patron est retourné boire avec les géants. Trois jours qu\'il dit « un dernier ». Il me reste mes dents pour m\'occuper.', apres: 'Aïe. Mes dents. Ne le dis pas au patron, il rirait. Il rit déjà.' },
  ],
  place: {
    ou: [37, 31],
    decors: { marche: [['etal', 1, 0], ['tonneau', 6, 0], ['caisses', 7, 0]], musique: [['tambour', 1, 1], ['brasero', 7, 0]], lutte: [['brasero', 0, 0], ['brasero', 8, 0], ['tonneau', 7, 0]], conte: [['foyer_nuit', 2, 1], ['tonneau', 7, 0]], soupe: [['chaudron', 3, 0], ['table', 6, 1, 2, 1], ['tonneau', 1, 0]] },
    marche: ['Petit-Jean, marchand humain', 'v_mirliton', 'Je vends des choses MINUSCULES aux géants. Ils trouvent ça mignon. Toi, tu trouveras ça à ta taille.'],
    musique: [['Gunnar, à la corne', 'v_navarin', 'Trois notes, pas plus. À la quatrième, la neige tombe des toits.'], ['Ylva la Jeune, à la harpe', 'v_trait', 'Une corde de harpe, ici, c\'est un câble d\'ancre. J\'ai des bras, maintenant.'], ['Knut, qui tape des pieds', 'v_elb_gamin', 'Boum. Boum. Je suis PETIT, et regarde, tout le monde saute quand même !']],
    lutte: ['Magni, qui cherche un adversaire', 'v_varlope', 'Celui qui touche la neige a perdu ! Tu es plus près de la neige que moi, alors je te laisse commencer.', 'J\'ai de la neige jusque dans les oreilles. C\'est un honneur, petit guerrier.', ['hache']],
    conte: ['Grand-père Eldr', 'v_nord', [
      'Deux capitaines ont demandé, un soir, lequel avait tué le plus gros poisson. On leur a demandé de trancher. Cent ans après, ils tranchaient encore.',
      'Un roi voulait qu\'on n\'ait plus peur de nous. Il a passé sa vie à faire la paix. C\'est plus long que la guerre, et personne n\'en fait de chansons. Alors j\'en fais une.',
      'Un petit homme au long nez croyait tout ce qu\'on lui racontait sur les guerriers d\'Elbaf. Un jour, il est venu voir. On s\'est tenus bien droits.'], ['Embla, qui écoute', 'v_mocha', 'Moi, plus tard, je serai petite. Comme les humains. C\'est pratique, pour se cacher.']],
    soupe: ['Helga, au grand chaudron', 'v_graillon', 'Une louche, et tout ton équipage nage dedans ! Viande, racines, et de la neige, pour refroidir. Un bol ?', 'UN bol ! Tu as vu la taille du bol ? Il y a encore ton canot dedans.'],
  },
  bavards: ['eclaireuse', 'artiste_rue'],
  rumeurs: ['Un prince en colère rêvait de détruire le monde. Il nourrit les oiseaux, le matin. Il ne veut pas qu\'on le dise.', 'L\'arbre est si haut que, d\'en haut, on voit demain. Il faut juste y monter aujourd\'hui.', 'Une chouette apporte des livres. Une femme les lit, et elle sourit. On ne l\'avait pas vue sourire depuis vingt ans.', 'On a fêté un anniversaire, hier. On ne sait plus lequel. On continue, pour être sûrs.', 'Un humain a demandé une petite bière. On a cherché partout. On n\'a pas.', 'Une hache a pleuré, en perdant son maître. Le maître s\'était juste assis sur une autre.', 'Les loups saluent un garçon roux. Il ne les voit pas. Il mange.'],
  secrets: {
    panda: [71, 16],
    fixes: [{ chose: ['arme_geante', 38, 5, 'Regarder l\'arme cassée'], titre: 'Une hache de trois mètres', dit: ['Elle est brisée net. Sur le manche, deux noms d\'îles et un seul mot : « Honneur ». La rouille a pris la forme d\'un sourire.', 'À côté, un petit tas de pierres. Quelqu\'un compte encore les jours.'] }],
    volages: [
      { chose: ['casque_cornes', 30, 48, 'Soulever le casque'], titre: 'Un casque bien trop petit', dit: 'Un casque à cornes, taille poupée. À l\'intérieur : « Au capitaine Usopp, chef honoraire, huit mille hommes ». L\'encre a coulé. Le menteur a pleuré.' },
      { qui: ['Un énorme levraut', 'b_levraut', 2, 19, 1], dit: 'Un lièvre de la taille d\'un cheval. Il te tend une carotte de la taille d\'un mât. Il attend. Il est vexé, maintenant.' },
      { chose: ['empreinte_elb', 50, 48, 'Mesurer l\'empreinte', { l: 2 }], titre: 'Une très, très vieille empreinte', dit: 'Un pied humain, dans la pierre. À côté, d\'autres pas. Ils dansaient. On jurerait qu\'un tambour bat, sous la neige.' },
    ],
  },
  affaire: {
    nom: 'Pas de banquet sans la hache',
    pas: [
      { gens: ['Halla, maîtresse du banquet', 'v_elb_chasseuse', 29, 16, 1], texte: 'Écoute Halla, sous la grande salle.', dit: ['La hache du premier roi a disparu ! C\'est elle qui coupe la viande du banquet. Pas de hache, pas de viande. Pas de viande... Je n\'ose pas le dire.', 'Orm joue partout où il ne faut pas. Il a forcément vu quelque chose. Trouve-le.'], apres: 'On a mangé pendant deux jours. Il reste un os. Il sert de banc.' },
      { qui: 'orm', texte: 'Demande à Orm ce qu\'il a vu.', dit: ['Je jouais PAS dans la grande salle ! ... J\'ai vu un petit. Petit comme toi ! Avec une ÉNORME bâche, et dix copains qui poussaient.', 'Il a fait tomber un truc pointu. Je l\'ai donné à Gunnhild. Elle aime bien le fer. Moi, j\'aime bien Gunnhild.'] },
      { qui: 'foyer_forgeronne', texte: 'Demande à Gunnhild, la forgeronne, ce qu\'Orm lui a donné.', dit: ['Un crochet de traîneau. Du fer d\'humain, tout léger. On s\'en sert pour tirer les gros objets sur la neige. Donc, ils ne volent pas. Ils GLISSENT.', 'Cherche une trace bien droite, en bas, vers la mer. Une hache de roi, ça ne se cache pas dans une poche.'] },
      { chose: ['traineau', 56, 44, 'Examiner le traîneau', 'Un traîneau sous une bâche', { l: 2 }], texte: 'Suis la trace du traîneau, en bas à droite.', dit: ['Sous la bâche, la hache. Elle est plus longue que ton navire. Sur un papier : « Pièce unique. Départ ce soir. Prévoir un plus gros bateau. »', 'Les voleurs sont partis chercher le plus gros bateau. Leur chef, lui, est resté près de la grande allée, à compter.'] },
    ],
    chef: { nom: 'Le Commissaire-priseur', id: 'v_sombreval', ou: [31, 38], sens: 1, troupe: ['hache', 'arbalete', 'pirate_tireur'], noms: ['Le Commissaire-priseur', 'Son marteau', 'Sa balance'], texte: 'Arrête le Commissaire-priseur, en bas de la grande allée.', dit: ['Une arme de roi, intacte ! Tu sais ce que ça vaut ? Plus que l\'île ! Ils s\'en servent pour couper du RÔTI !', 'Une fois, deux fois... Adjugé ! Éliminez ce lot.'] },
    fin: { texte: 'La hache est sauvée. Annonce-le à Halla.', dit: ['ELLE EST REVENUE ! Allumez les feux ! Sortez les tables ! Sortez TOUTES les tables !', 'Tu auras la première tranche. Elle est plus large que toi. Et voilà l\'or des invités. Pour une fois qu\'on paie quelqu\'un pour manger !'] },
    bilan: 'Une hache de roi, un rôti, et deux jours de chansons.',
    retour: { ou: [58, 13], dit: 'J\'ai revu mes ambitions. Je vends des fourchettes. De géant. Ça fait quand même quatre mètres, une fourchette.' },
  },
  souvenir: {
    qui: ['Le scalde de la grande salle', 'v_sieste', 40, 10], affiches: [[22, 19], [47, 22], [28, 42]],
    dit: ['On a écrit ta saga. Elle dure trois jours. J\'ai un peu exagéré, mais seulement sur la taille : maintenant, tu fais dix mètres.', 'Un héros ne part pas les mains vides. Ce sont des pièces de géant. Prends le traîneau avec.'],
    apres: 'Au troisième jour de ta saga, tout le monde pleure. Même ceux qui dorment.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_COL;
