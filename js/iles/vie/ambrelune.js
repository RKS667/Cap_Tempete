// Sabaody, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_AMBRELUNE.
var VIE_AMBRELUNE = {
  zone: 'ville',
  tableau: [31, 29],
  caches: [[17, 5, 1, 'Vu derrière la galerie, à gauche.'], [51, 5, -1, 'Vu derrière la galerie, à droite.'], [5, 13, 1, 'Vu tout à gauche, entre deux racines.'], [67, 15, -1, 'Vu tout à droite, sous les bulles.'], [13, 30, 1, 'Vu près du vieux yarukiman, à gauche.'], [57, 30, -1, 'Vu près des Trois Bulles, à droite.'], [23, 45, 1, 'Vu en bas, près de l\'entrée, à gauche.'], [63, 38, -1, 'Vu derrière la grande roue.']],
  primes: [
    ['Bulle de Plomb', 'v_bulleur', 'Loue des vélos-bulles percés. La bulle éclate à mi-chemin.', 'Tu voulais aller loin ? Tu n\'avais pas lu les petites lignes. Elles étaient sur la bulle.'],
    ['Maître Enchère', 'v_sombreval', 'Vend des places assises dans des maisons où l\'on ne s\'assoit pas.', 'Une fois, deux fois, trois fois... Arrêté ? Attends, quelqu\'un propose plus !'],
    ['La Cireuse', 'v_goupille', 'Cire le sol devant les banques. Ramasse ce qui tombe.', 'C\'est propre, non ? Personne ne remercie jamais les gens qui nettoient.'],
    ['Trois-Chapeaux', 'v_tuile', 'Vole des chapeaux aux pirates célèbres. Il manque le plus célèbre.', 'Il me faut un chapeau qui ait une HISTOIRE. Le tien en a une ? On peut s\'arranger.'],
    ['Collier de Chien', 'v_detenu', 'Capture les gens pour les revendre. Rate souvent. Essaie encore.', 'Combien tu pèses ? C\'est pour savoir. Ne bouge pas, je mesure.'],
    ['Grand Huit', 'v_sigisbert', 'Arrête le manège en haut, et demande un supplément pour descendre.', 'Monter, c\'est cinquante berrys. Personne n\'a jamais demandé le prix de la descente.'],
    ['Madame Mousse', 'v_orsine', 'Vend des savons qui effacent les affiches de prime. Et la peau.', 'Un peu de mousse, et pfuit ! Plus de prime ! Plus de sourcils non plus, mais bon.'],
  ],
  bande: ['hache', 'arbalete', 'pirate_tireur'],
  services: [
    { nom: 'Le ticket de grand-père', hote: ['Nougat, guichetier', 'v_mirliton', 50, 29], dit: 'Un vieux monsieur a gagné un tour de grande roue, il y a quarante ans. Son ticket s\'est envolé ce matin, vers la galerie.', chose: ['tickets', 30, 10, 'Ramasser le ticket', '« Bon pour un tour. Sans limite de temps. » Le coin est tout usé. On l\'a beaucoup tenu.'], texte: 'Retrouve le vieux ticket, près de la galerie, à gauche.', merci: 'Il attendait que sa femme n\'ait plus le vertige. Elle dit que c\'est aujourd\'hui. Je leur laisse la nacelle toute la soirée.' },
    { nom: 'Une bulle pour l\'anniversaire', hote: ['Savon, qui fête ses sept ans', 'v_milo', 20, 37], dit: 'Ma bulle d\'anniversaire s\'est détachée ! Y a mon cadeau DEDANS ! Elle est montée vers la droite, très haut !', chose: ['bulle_cadeau', 65, 11, 'Percer la bulle', 'Pop. Dedans, un petit bateau en bois. Il a une tête de lion. Ou de tournesol.'], texte: 'Rattrape la bulle cadeau, tout à droite, vers le haut.', merci: 'C\'EST UN BATEAU ! Papa dit que c\'est un lion. Maman dit un tournesol. Moi, je dis que c\'est MON bateau !' },
    { nom: 'Le bon enduit', hote: ['Glaire, revêtisseuse pressée', 'v_ecoutille', 49, 37], dit: 'Je dois enduire un navire avant la marée. Trois jours de travail, et on m\'a chipé mon pot de résine. Il colle, ça se remarque.', chose: ['couvercle', 9, 20, 'Décoller le pot', 'Il y a une chaussure collée dessus. Et une deuxième chaussure. Et une chaussette.'], texte: 'Retrouve le pot de résine, à gauche, à mi-hauteur.', merci: 'Deux chaussures, une chaussette... Alors le voleur est pieds nus. Enfin, à moitié. Je le reconnaîtrai.' },
    { nom: 'La partie de cartes', hote: ['Double-Six, habitué des tripots', 'v_croupier', 23, 33], dit: 'Je joue depuis mardi avec une carte en moins. Personne ne l\'a vu. Retrouve-la avant que quelqu\'un apprenne à compter.', chose: ['pile_cartes', 45, 46, 'Ramasser la carte', 'La dame de cœur. Elle a un petit trou, pile entre les deux yeux. Elle sourit quand même.'], texte: 'Retrouve la carte perdue, en bas, près de l\'entrée.', merci: 'La dame ! J\'avais misé ma maison sur elle. Tiens, tu as gagné la porte. Enfin, le prix de la porte.' },
    { nom: 'Les nouvelles de la mer', hote: ['Corolle, qui attend un bateau', 'v_passerose', 9, 41], dit: 'Mon frère est parti au fond de la mer, dans un navire à bulle. Il m\'écrit en lâchant des bouteilles. Il y en a une ce matin !', chose: ['carte_dechiree', 49, 44, 'Ouvrir la bouteille', '« Ici, tout est bleu. Une sirène m\'a dit bonjour. J\'ai répondu que j\'étais marié. Je ne suis pas marié. »'], texte: 'Retrouve la bouteille, en bas à droite de l\'entrée.', merci: 'Quel idiot ! Il va bien ! ... Il va bien. Merci. Je vais lui répondre. Il me faut juste une bouteille vide. Allez, santé.' },
  ],
  passants: [
    { id: 'v_duval', nom: 'Duval, le beau', ou: [52, 20, -1], duel: ['hache', 'pirate_tireur'], dit: 'Regarde-moi dans les yeux. (Il cligne. Il rate.) On se bat ? Mais pas le visage ! Surtout pas le visage !', apres: 'Le visage est intact ? Oui ? Alors c\'est moi qui ai gagné.' },
    { id: 'rayleigh', nom: 'Rayleigh, revêtisseur', ou: [30, 35, 1], dit: ['J\'ai perdu ma paie au jeu. Il me reste une heure avant de devoir le dire à Shakky.', 'Passons-la utilement. Montre-moi où tu en es. Je n\'utiliserai qu\'une main. L\'autre tient mon verre.'], apres: 'Pas mal. J\'ai renversé une goutte. Ça ne m\'était pas arrivé depuis longtemps.' },
    { id: 'hawkins', nom: 'Hawkins, qui tire les cartes', ou: [46, 20, 1], dit: 'Probabilité que tu me défies : cent pour cent. Probabilité que je le regrette... Je préfère ne pas retourner cette carte.', apres: 'La carte disait vrai. Elles ont ce défaut.' },
    { id: 'law', nom: 'Trafalgar Law', ou: [9, 7, 1], dit: 'Tu me barres la route. Tu le fais exprès ? ... Évidemment que tu le fais exprès.', apres: 'Ne prends pas ça pour une alliance.' },
    { id: 'v_shachi', toujours: true, nom: 'Shachi, des Pirates du Heart', ou: [62, 22, -1], duel: false, dit: 'Le capitaine a dit : « On reste discrets. » Alors on a mis les combinaisons blanches. Avec notre nom dans le dos.', apres: 'Si Bepo s\'excuse, c\'est pas grave. Il s\'excuse tout le temps.' },
  ],
  place: {
    ou: [59, 12],
    decors: { marche: [['etal', 1, 0], ['bulle_sol', 6, 0], ['caisses', 7, 0]], musique: [['tambour', 1, 1], ['bulle_sol', 7, 0]], lutte: [['bulle_sol', 0, 0], ['bulle_sol', 8, 0]], conte: [['banc', 1, 1, 2, 1], ['bulle_sol', 8, 1]], soupe: [['tako_ustensile', 3, 0], ['table', 6, 1, 2, 1]] },
    marche: ['Bulle, camelote flottante', 'v_bouture', 'Tout flotte, tout se vend, et tout éclate un jour. Regarde vite. La marchandise monte.'],
    musique: [['Bémol de Savon, flûtiste', 'v_brouillon', 'Je souffle dans les bulles, pas dans la flûte. Ça fait le même bruit, en plus rond.'], ['Résine, chanteuse', 'v_vendange', 'Une amie chante sous la mer. Je lui réponds d\'ici. Elle n\'entend pas. Je crois.'], ['Un danseur de manège', 'v_disco', 'Sous les lumières, tout le monde sait danser. Fais-moi confiance, et ferme les yeux.']],
    lutte: ['Mangrove, qui pousse fort', 'v_fricot', 'Une bulle autour de chacun, et celui qui éclate a perdu ! Ce n\'est pas dangereux. C\'est humiliant.', 'Pop. J\'ai entendu « pop ». C\'était moi.', ['hache']],
    conte: ['Le vieux Soixante-Dix-Neuf', 'v_taillade', [
      'Il y a soixante-dix-neuf arbres, ici. J\'ai grimpé sur tous. Du dernier, on voit la falaise rouge, et rien après. Alors j\'ai imaginé.',
      'Un vieux monsieur enduit les navires au fond de la mer. Il rit souvent. On dit qu\'il a déjà fait le tour de tout. Il dit que ça valait le coup.',
      'Ici, un pirate a frappé quelqu\'un qu\'on ne frappe jamais. Toute la ville a couru se cacher. Moi, je suis resté. J\'ai applaudi, tout bas.'], ['Bubulle, qui écoute', 'v_noctule', 'Quand je serai grande, je serai le quatre-vingtième arbre.']],
    soupe: ['Tentacule, cuistot', 'v_fournel', 'Boulettes au poulpe ! Huit bras, huit boulettes, et huit sortes de brûlures. Une part pour tout l\'équipage ?', 'Une part par équipage ! Mon poulpe se repose. Moi, c\'est le poulpe.'],
  },
  bavards: ['guide', 'joueur'],
  rumeurs: ['Un homme en costume de nuage a voulu passer sans faire la queue à la grande roue. Personne n\'a osé rire. Après, si.', 'Le bar du Bosquet 13 arnaque ses clients. Ils reviennent tous les soirs se faire arnaquer. L\'ambiance est bonne.', 'Un navire noir a pris la mer sans son capitaine. Il dormait sur la grande roue.', 'Une bulle est montée si haut qu\'elle a vu les nuages d\'en dessus. Elle est redescendue avec une plume.', 'On a compté les primes dans les tavernes, l\'autre soir. On s\'est arrêté au milliard. On n\'avait plus de doigts.', 'Un ours s\'est excusé d\'avoir pris la dernière glace. Il l\'a partagée. Un ours très poli, en combinaison orange.', 'Un squelette cherchait des chaussettes. On lui a vendu des mitaines. Il a dit merci.'],
  secrets: {
    panda: [3, 38],
    fixes: [{ chose: ['traces_coussin', 57, 42, 'Regarder les traces', { l: 2 }], titre: 'Des traces de coussinets', dit: ['Une patte d\'ours, énorme, enfoncée dans la racine. Autour, l\'herbe a repoussé en cercle.', 'Quelqu\'un y a posé une fleur. Et une petite Bible, ouverte à une page blanche.'] }],
    volages: [
      { qui: ['Un très vieux client', 'v_archibald', 65, 18, -1], dit: ['Il boit seul. Il lève son verre vers le large. « À toi, capitaine. » Puis il te voit, et il fait comme s\'il toussait.'] },
      { chose: ['peluche', 10, 23, 'Ramasser la peluche'], titre: 'Une peluche perdue', dit: 'Un ours avec un bonnet rose, et des bois. Au cou, une étiquette : « Je ne suis PAS un tanuki. »' },
      { chose: ['affiche_prime', 41, 10, 'Lire le papier'], titre: 'Une affiche, au dos du mur', dit: '« Groupe de rock cherche squelette. Bon salaire. Pas d\'os, s\'abstenir. » Quelqu\'un a déjà arraché le coin avec l\'adresse.' },
    ],
  },
  affaire: {
    nom: 'Ceux qui ne rentrent pas',
    pas: [
      { gens: ['Lanterne, qui cherche sa sœur', 'v_tampon', 45, 33, -1], texte: 'Écoute Lanterne, à droite de la grande allée.', dit: ['Ma sœur est sortie acheter une glace. C\'était hier. Trois autres ne sont pas rentrés non plus. La Marine dit que « ça arrive ».', 'Non. Ça n\'arrive pas tout seul. Roulis répare des bulles toute la nuit. Il entend ce qui passe.'], apres: 'Elle a fini par l\'avoir, sa glace. On l\'a mangée à deux, sans parler. C\'était la meilleure.' },
      { qui: 'mecano', texte: 'Demande à Roulis ce qu\'il entend, la nuit.', dit: ['Des vélos-bulles, sans lumière, avec des caisses dessus. Et les caisses TOUSSENT. Je croyais que je rêvais.', 'Il y a une photo qui traîne chez Pellicule. Il photographie tout, même la nuit. Surtout la nuit.'] },
      { qui: 'foyer_photographe', texte: 'Regarde les photos de nuit de Pellicule, le photographe.', dit: ['Celle-là est floue, mais regarde le coin : trois types, une cage, et l\'entrée d\'un souterrain, près du vieil arbre.', 'Prends-la. Je voulais la jeter. J\'ai eu honte de l\'avoir prise sans rien dire.'] },
      { chose: ['trappe', 11, 20, 'Ouvrir la trappe', 'Une trappe sous les racines'], texte: 'Trouve l\'entrée du souterrain, à gauche, près des racines.', dit: ['Quatre voix, dans le noir. « Chut ! Il y a quelqu\'un ! » « C\'est un des leurs ? » « Non, regarde... Il sourit. »', 'Tu casses le verrou. Quatre personnes sortent en courant. La dernière se retourne : « Leur chef attend l\'acheteur, en haut ! »'] },
    ],
    chef: { nom: 'Main Gantée', id: 'v_saisie', ou: [20, 12], sens: 1, troupe: ['hache', 'arbalete', 'pirate_tireur'], noms: ['Main Gantée', 'Son comptable', 'Son porte-clés'], texte: 'Arrête Main Gantée, près de la galerie, à gauche.', dit: ['L\'acheteur ? Tu es en avance. Ils sont en parfait état. Un peu bruyants, mais ça passe.', 'Comment ça, la cage est vide ? ... Alors il me reste une place à remplir.'] },
    fin: { texte: 'Les quatre sont libres. Va retrouver Lanterne.', dit: ['Elle est rentrée ! Elle a faim, elle est en colère, elle va bien ! Les trois autres aussi !', 'On s\'est cotisés, dans le quartier. Ce n\'est pas assez. Ce ne sera jamais assez. Prends-le quand même.'] },
    bilan: 'Quatre personnes rentrées chez elles, une cage vide.',
    retour: { ou: [64, 30], dit: 'On m\'a relâché, faute de témoins. Ils courent vite, les témoins. Tu en es un ? Voyons si tu cours vite.' },
  },
  souvenir: {
    qui: ['La doyenne des bosquets', 'v_couvee', 42, 24], affiches: [[14, 17], [52, 30], [26, 43]],
    dit: ['Soixante-dix-neuf bosquets, et pas un où l\'on ne parle pas de toi. Ici, on n\'aime pas beaucoup les héros. On aime les gens qui reviennent.', 'Chaque bosquet a mis une pièce. Il y en a soixante-dix-neuf tas. Je te laisse compter.'],
    apres: 'On a lâché une bulle avec ton nom dessus. Elle monte encore.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_AMBRELUNE;
