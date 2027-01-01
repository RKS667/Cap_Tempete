// Ce qu'on trouve derriere les portes ouvertes des neuf grandes villes : quatre maisons par ville, deux avec une enigme, deux avec quelqu'un et un choix. Des donnees seulement ; js/iles/foyers.js les monte.
// La cle est celle de la maison dans js/iles/cites/<ile>.js : chaque interieur prolonge ce qu'on lisait sur la porte fermee.
//   nom, sous ; enseigne : si la maison n'en avait pas ; fond : le mur du fond (FOYERS.FONDS) ; hote : [nom, image, x, y] ; meubles : « modele x y l p teinte ».
//   jeu : { nom, d, choses: [[cle, modele, x, y, invite, plus]], dit, rappel, merci, apres, faire, retour, bilan }, une enigme (js/enigmes.js). Dans d : consigne, indices, bravo.
//   scene : { dit, choix: [[ce qu'on choisit, [ce qui se passe]]], apres }, une fois ; apres : ce qu'on entend aux visites suivantes.
var FOYERS_VILLES = (function () {
  'use strict';

  const ligne = (l, y, x = 4, pas = 2) => l.map(([cle, modele, invite, plus], i) => [cle, modele, x + i * pas, y, invite, plus]); // des choses en rang
  const voisines = (n, l) => Object.fromEntries(l.map((v, i) => [n + (i + 1), v.map((k) => n + k)]));
  const TONS = { b: 'tache_b', j: 'tache_j', r: 'tache_r' };

  return {
    lanterne: {
      horloger: {
        nom: 'Les vingt pendules', sous: 'Il y est toujours l\'heure de quelque chose', fond: 1, hote: ['Cadran, horloger', 'v_gnomon', 3, 2], meubles: 'horloge 1 4|horloge 1 6|horloge 13 4|horloge 13 6|etabli 11 2 2',
        jeu: {
          nom: 'La seule à l\'heure', choses: ligne([['pendule_marin', 'horloge', 'Regarder la pendule du marin'], ['pendule_boulanger', 'horloge', 'Regarder la pendule du boulanger'], ['pendule_juge', 'horloge', 'Regarder la pendule du juge'], ['pendule_veuve', 'horloge', 'Regarder la pendule de la veuve']], 4),
          dit: ['Vingt pendules, vingt heures. Seize sont pour le décor. Mais ces quatre-là, au milieu, on vient les chercher ce soir.', 'Une seule est à l\'heure. Une autre avance d\'un quart d\'heure, une autre retarde d\'un quart d\'heure, et la dernière avance d\'une demi-heure. Mais laquelle est laquelle ?'],
          rappel: 'Une juste. Une en avance d\'un quart d\'heure, une en retard d\'un quart d\'heure, une en avance d\'une demi-heure. Moi, je ne dors plus.', merci: ['Celle du juge ! Évidemment. Il n\'est jamais en retard pour condamner quelqu\'un.', 'Tiens. Et si on te demande l\'heure, en ville, dis « bientôt ». Ça marche toujours.'], apres: 'Il est trois heures dix. Enfin, il l\'était. Le temps que je te le dise, c\'est déjà faux.',
          faire: 'Trouve la seule pendule à l\'heure, chez l\'horloger de Loguetown.', retour: 'La bonne pendule est trouvée. Dis-le à Cadran.', bilan: 'Quatre pendules remises à l\'heure. Il en reste seize, pour le décor.',
          d: { genre: 'choix', options: { pendule_marin: 'Elle marque 2 h 55. Une ancre se balance au bout du balancier.', pendule_boulanger: 'Elle marque 3 h 25. Il y a de la farine dans les rouages.', pendule_juge: 'Elle marque 3 h 10. Elle est noire, et elle te regarde de haut.', pendule_veuve: 'Elle marque 3 h 40. Un petit mot dessus : « Ne pas arrêter. »' }, titres: { pendule_marin: 'La pendule du marin', pendule_boulanger: 'La pendule du boulanger', pendule_juge: 'La pendule du juge', pendule_veuve: 'La pendule de la veuve' }, vrais: ['pendule_juge'], geste: 'C\'est elle', faux: 'Cadran compte sur ses doigts, et secoue la tête. « Non. Les autres ne tombent plus juste. »', bravo: 'Cadran compte sur ses doigts. Puis il recompte. « Tout tombe juste ! » Vingt pendules sonnent en même temps, et aucune la même heure.', consigne: 'Une pendule est à l\'heure. Les autres : un quart d\'heure d\'avance, un quart d\'heure de retard, une demi-heure d\'avance.', indices: ['Lis les quatre heures, puis suppose qu\'une pendule est juste, et vérifie les trois autres.', 'Une seule pendule retarde. La bonne est donc la deuxième, dans l\'ordre des heures.', 'Les heures, dans l\'ordre : 2 h 55, 3 h 10, 3 h 25, 3 h 40.'] },
        },
      },
      libraire: {
        nom: 'La librairie du tome deux', sous: 'Le tome un est en vitrine depuis vingt-deux ans', fond: 2, hote: ['Folio, libraire', 'v_murmure', 3, 2], meubles: 'rayon 0 4 3|rayon 12 4 3|bureau 10 2 2',
        jeu: {
          nom: 'Quatre pages volantes', choses: ligne([['page_rire', 'pupitre', 'Lire la première feuille'], ['page_berceau', 'pupitre', 'Lire la deuxième feuille'], ['page_foule', 'pupitre', 'Lire la troisième feuille'], ['page_barque', 'pupitre', 'Lire la quatrième feuille']], 5),
          dit: ['Le tome deux ! Enfin, quatre feuilles du tome deux. Un marin me les a vendues, et il ne savait plus dans quel ordre.', 'Toute la vie de Roger est là. Mets la main dessus dans l\'ordre, de la première page à la dernière. Moi, je pleure dès la deuxième.'],
          rappel: 'Une vie, ça commence au début. C\'est la seule règle que je connaisse, dans ce métier.', merci: ['Dans l\'ordre, c\'est encore plus beau. Et c\'est encore plus court.', 'Je ne le mettrai pas en vitrine. Je vais le lire d\'abord. Et puis le relire.'], apres: 'J\'en suis à la quatrième page. J\'y suis depuis hier. Je n\'ai pas envie de la tourner.',
          faire: 'Range les quatre pages de la vie de Roger, à la librairie de Loguetown.', retour: 'Les pages sont en ordre. Dis-le à Folio.', bilan: 'Le tome deux a quatre pages. C\'est un début.',
          d: { genre: 'ordre', suite: ['page_berceau', 'page_barque', 'page_rire', 'page_foule'], dits: { page_berceau: '« Un berceau, au-dessus d\'une taverne de Loguetown. Le bébé rit déjà. »', page_barque: '« Un garçon, une barque, un chapeau de paille trop grand pour lui. »', page_rire: '« La dernière île. Tout l\'équipage est là, et tout l\'équipage rit. »', page_foule: '« Une foule immense. Un homme, tout en haut. Il sourit. »' }, rate: 'Ce n\'est pas l\'ordre : on reprend du début.', bravo: 'Les quatre feuilles se suivent, et on dirait qu\'elles l\'ont toujours fait. Folio a déjà sorti son mouchoir.', consigne: 'Touche les quatre pages dans l\'ordre de la vie de Roger.', indices: ['Touche chaque page une fois pour la lire, sans t\'inquiéter de l\'ordre.', 'Il naît, il part, il arrive, et il revient.', 'Le berceau, la barque, l\'île, la foule.'] },
        },
      },
      dortoir: {
        nom: 'Le dortoir des marins', sous: 'Dix lits, trois voix, une seule chanson', fond: 3, hote: ['Ronchon, qui ne dort pas', 'v_personne', 8, 4], meubles: 'lit 1 2 2 2|lit 1 5 2 2|lit 11 2 2 2|lit 11 5 2 2',
        scene: {
          dit: ['Chut ! Tu entends ? Le gros fait la basse, le maigre fait la mélodie. Et le petit, au fond, il manque toutes ses entrées.', 'Ça fait neuf nuits que je ne dors pas. Aide-moi. N\'importe quoi.'],
          choix: [['Ronfler avec eux', ['Tu prends la quatrième voix. Le petit, au fond, retrouve la mesure. C\'est... beau. Ronchon écoute, la bouche ouverte.', 'Quand tu te retournes, il dort debout. Il fait la cinquième voix.']], ['Pincer le nez du gros', ['Le gros s\'arrête. Le maigre s\'arrête. Un silence terrible. Puis les trois se lèvent d\'un coup et crient : « QUI A COUPÉ LA MUSIQUE ? »', 'Ronchon te glisse une pièce : « Ça en valait la peine. »']]], apres: 'Je dors très bien, maintenant. Je leur donne le la, et on y va.',
        },
      },
      greffier: {
        nom: 'L\'étude du notaire', sous: 'Dernière signature avant Grand Line', fond: 2, hote: ['Paraphe, notaire', 'v_brouillon', 7, 4], meubles: 'bureau 6 2 2|rayon 0 4 3|malle 12 4|malle 13 4|malle 12 6|malle 13 6',
        scene: {
          dit: ['Un départ pour Grand Line ? Alors c\'est le formulaire bleu. « Je soussigné, capitaine, laisse derrière moi... » Et là, on remplit.', 'J\'en ai douze mille à la cave. Il y en a trois qu\'on est venu reprendre. Alors ? Vous laissez quoi ?'],
          choix: [['Rien du tout. Je reviens', ['Il lève la tête. Il ne l\'avait pas levée depuis des années.', '« C\'est ce que disaient les trois. » Il range votre papier à part, dans le tiroir du haut.']], ['Mon plus beau souvenir', ['Il écrit longtemps. Puis il s\'arrête, la plume en l\'air, et il sourit. « Je ne savais pas qu\'on avait le droit d\'écrire ça. »', '« Je le garde au sec. Revenez le chercher, celui-là. »']], ['Une dette de taverne', ['« Ah. Classique. » Il ouvre un tiroir marqué DETTES. Il est si plein qu\'il ne se referme plus.', '« Personne ne l\'avait avoué, cette semaine. Tenez, pour la route. »']]], apres: 'Votre papier est au sec. J\'espère sincèrement ne jamais avoir à le lire.',
        },
      },
    },

    sablier: {
      epicier: {
        nom: 'L\'épicerie qui éternue', sous: 'Cent épices, un seul mouchoir', fond: 0, hote: ['Poivrade, épicier', 'v_palud', 3, 2], meubles: 'sacs 1 5|sacs 2 5|sacs 12 5|sacs 13 5|comptoir 9 2 5',
        jeu: {
          nom: 'Le mélange du désert', choses: ligne([['pot_menthe', 'jarre', 'Prendre de la menthe'], ['pot_poivre', 'jarre', 'Prendre du poivre'], ['pot_cannelle', 'jarre', 'Prendre de la cannelle'], ['pot_safran', 'jarre', 'Prendre du safran']], 5),
          dit: ['Le mélange du désert ! Ma grand-mère le préparait les yeux fermés. Moi aussi. Mais c\'est parce que j\'éternue.', '« D\'abord l\'or qu\'on cueille à la main. Puis la graine qui fait pleurer. Puis le bois qui se roule tout seul. Et la feuille, en dernier. » Tu m\'aides ?'],
          rappel: 'L\'or qu\'on cueille, la graine qui fait pleurer, le bois qui se roule, et la feuille. Atch... Atch... Non. C\'est passé.', merci: ['C\'est ça ! C\'est l\'odeur de chez elle ! Atch... ATCHOUM !', 'Pardon. Tiens, essuie-toi, et prends ça.'], apres: 'J\'en mets une pincée sur tout, maintenant. Même sur le mouchoir. C\'était une erreur.',
          faire: 'Prépare le mélange du désert, à l\'épicerie de Nanohana.', retour: 'Le mélange est prêt. Fais-le sentir à Poivrade.', bilan: 'Quatre épices, dans l\'ordre, et un éternuement pour finir.',
          d: { genre: 'ordre', suite: ['pot_safran', 'pot_poivre', 'pot_cannelle', 'pot_menthe'], rate: 'Ça sent le chameau. Ce n\'est pas l\'ordre : on vide le bol, et on recommence.', bravo: 'Le bol devient tiède, tout seul. Une odeur de soir d\'été remplit la boutique, puis la rue. Dehors, quelqu\'un s\'arrête de parler.', consigne: '« D\'abord l\'or qu\'on cueille à la main, puis la graine qui fait pleurer, puis le bois qui se roule tout seul, et la feuille. »', indices: ['La feuille vient en dernier : c\'est la seule plante verte.', 'L\'or qu\'on cueille pousse dans une fleur, et il coûte plus cher que l\'or.', 'Le safran, le poivre, la cannelle, la menthe.'] },
        },
      },
      cafetier: {
        nom: 'Le café des chameaux perdus', sous: 'On y joue tout, même le chameau', fond: 3, hote: ['Dédé, cafetier', 'v_saisie', 3, 2], meubles: 'table 1 5 2|tabouret 1 6|table 12 5 2|tabouret 13 6|comptoir 9 2 5',
        jeu: {
          nom: 'Vingt et une dattes', choses: ligne([['sac_quatre', 'jarre', 'Poser une poignée de quatre'], ['sac_neuf', 'jarre', 'Poser une poignée de neuf'], ['sac_dix', 'jarre', 'Poser une poignée de dix']], 5, 5),
          dit: ['Ici, on ne joue plus aux berrys. Trop de disputes. On joue aux dattes. Il faut en poser vingt et une sur la table, tout rond.', 'Par poignées de quatre, de neuf, ou de dix. Une de trop, et la table mange tout. J\'ai perdu six chameaux comme ça.'],
          rappel: 'Vingt et une. Des poignées de quatre, de neuf ou de dix, autant que tu veux. Et la table a faim.', merci: ['Vingt et une ! Tout rond ! En douze ans, je n\'ai jamais vu ça !', 'Tu viens de gagner un chameau. Il est au fond de la cour. Il préfère rester. Alors voilà des berrys.'], apres: 'Ton chameau va bien. Il a pris une table. Il gagne, même.',
          faire: 'Pose vingt et une dattes, tout rond, au café de Nanohana.', retour: 'Vingt et une dattes, tout rond. Dédé n\'en revient pas.', bilan: 'Un chameau gagné. Il habite toujours au café.',
          d: { genre: 'somme', cibles: { sac_quatre: 4, sac_neuf: 9, sac_dix: 10 }, total: 21, coup: 'poignée', trop: '{n} dattes. Une main sort de sous la table, et ramasse tout. « La table a mangé ! »', bravo: 'Vingt et une. Personne ne respire. Puis tout le café se lève, et quelqu\'un embrasse le chameau.', consigne: 'Pose exactement vingt et une dattes, par poignées de quatre, de neuf ou de dix.', indices: ['La poignée de dix a l\'air pratique. C\'est un piège.', 'Il faut quatre poignées en tout.', 'Une poignée de neuf, et le reste par quatre.'] },
        },
      },
      potier: {
        nom: 'La poterie à voix basse', sous: 'Qui casse paie, qui chuchote a une remise', enseigne: 'goutte', fond: 1, hote: ['Argile, potier', 'v_tuile', 7, 4], meubles: 'jarre 1 3|jarre 2 3|jarre 1 5|jarre 12 3|jarre 13 3|jarre 13 5|etabli 9 2 2',
        scene: {
          dit: ['... Chut. Elles sèchent. Une jarre qui a peur en séchant, elle se fend. Parle doucement.', 'Le tour est libre. Pose tes mains. Non, doucement. Voilà. Qu\'est-ce que tu fais, avec cette terre ?'],
          choix: [['Une tasse, toute simple', ['Elle est un peu tordue. Il la tourne dans la lumière. « Elle penche du côté du cœur. C\'est bien. »', 'Il la met sur l\'étagère du haut, avec les siennes.']], ['Une tête de lion, pour la proue', ['Elle a les yeux de travers, et elle tire la langue. Le potier rit, sans faire un bruit. Ses épaules tremblent.', 'Trois jarres se fendent quand même. « Ça valait trois jarres. »']]], apres: '... Chut. La tienne sèche encore. Elle fait de beaux rêves.',
        },
      },
      astrologue: {
        nom: 'Chez l\'astrologue', sous: 'Il savait que tu viendrais, mais pas quand', fond: 2, hote: ['Présage, astrologue', 'v_plumeau', 7, 4], meubles: 'globe 2 4|globe 12 4|table 9 3 2|rayon 0 6 3',
        scene: {
          dit: ['Je savais que tu entrerais ! ... Bon. J\'ai dit la même chose au facteur. Et au chat.', 'Choisis une étoile. Une seule. Je te dirai ce qu\'elle voit. Elle est plus honnête que moi.'],
          choix: [['La plus brillante', ['« Celle-là te regarde depuis longtemps. Elle dit... que tu vas avoir faim. Très bientôt. Et très souvent. »', 'Ton ventre gargouille. Il se lève et applaudit : c\'est la première fois que ça marche.']], ['La toute petite, au bord', ['« Oh. Personne ne la choisit jamais. » Il se penche sur sa carte, longtemps.', '« Elle dit merci. Je ne savais pas qu\'elles pouvaient. »']], ['Aucune. Je trace ma route', ['Il pose sa plume. « C\'est exactement ce qu\'elles avaient dit que tu dirais. »', 'Il a l\'air encore plus surpris que toi.']]], apres: 'Je savais que tu reviendrais. Celle-là, je ne l\'ai dite qu\'à toi. Et au chat.',
        },
      },
    },

    serre: {
      masques: {
        nom: 'L\'atelier des masques', sous: 'Douze visages, et un seul qui respire', fond: 2, hote: ['Grimace, faiseuse de masques', 'v_motus', 3, 2], meubles: 'mannequin_dress 1 4|mannequin_dress 1 6|mannequin_dress 13 4|mannequin_dress 13 6|etabli 11 2 2',
        jeu: {
          nom: 'Un seul masque dit vrai', choses: ligne([['masque_soleil', 'mannequin_dress', 'Écouter le masque du soleil', { teinte: 1 }], ['masque_lune', 'mannequin_dress', 'Écouter le masque de la lune', { teinte: 2 }], ['masque_etoile', 'mannequin_dress', 'Écouter le masque de l\'étoile', { teinte: 0 }]], 5, 5),
          dit: ['Ma bague est tombée dans la colle. Elle est prise derrière l\'un de ces trois masques, et ils sont trop fragiles pour qu\'on casse les trois.', 'Alors écoute-les. Oui, ils parlent. C\'est le carnaval, tout le monde parle. Mais un seul des trois dit la vérité.'],
          rappel: 'Trois masques, un seul qui dit vrai. Et ma bague derrière un seul. Ce n\'est pas forcément le même.', merci: ['Ma bague ! Et il n\'y a qu\'un masque de cassé. Je n\'aimais pas son nez, de toute façon.', 'Je t\'en ferai un, un jour. Mais avec ton visage à toi. Les gens ne se méfieront pas.'], apres: 'Ton masque avance. J\'en suis au sourire. C\'est toujours le plus long.',
          faire: 'Trouve derrière quel masque est la bague, à l\'atelier de Water Seven.', retour: 'La bague est retrouvée. Rends-la à Grimace.', bilan: 'Trois masques, une vérité, et une bague un peu collante.',
          d: { genre: 'choix', options: { masque_soleil: '« La bague ? Elle est derrière la lune ! Tout le monde le sait ! »', masque_lune: '« Derrière moi ? Jamais. Je ne porte pas de bijoux. »', masque_etoile: '« Ce n\'est pas derrière moi. Va voir ailleurs. »' }, titres: { masque_soleil: 'Le masque du soleil', masque_lune: 'Le masque de la lune', masque_etoile: 'Le masque de l\'étoile' }, vrais: ['masque_etoile'], geste: 'Regarder derrière celui-ci', faux: 'Rien, derrière. Les trois masques éclatent de rire. Grimace recolle un nez, en soupirant.', bravo: 'Le masque de l\'étoile se fend en deux. La bague roule sur la table. Les deux autres font semblant de regarder ailleurs.', consigne: 'Un seul des trois masques dit vrai. Derrière lequel est la bague ?', indices: ['Suppose que la bague est derrière un masque, puis compte ceux qui disent vrai.', 'Si elle est derrière la lune, le soleil et l\'étoile disent vrai tous les deux. C\'est un de trop.', 'Si elle est derrière le soleil, la lune et l\'étoile disent vrai. Il ne reste qu\'un masque.'] },
        },
      },
      tonnelier: {
        nom: 'La tonnellerie', sous: 'On y parle en tapant', fond: 1, hote: ['Douve, tonnelier', 'v_regain', 3, 2], meubles: 'tonneau 1 5|tonneau 1 6|tonneau 2 6|tonneau 13 5|tonneau 13 6|tonneau 12 6|etabli 11 2 2',
        jeu: {
          nom: 'Cinq louches, pas une de plus', choses: [['seau_quatre', 'jeu_fut', 5, 5, 'Prendre le seau de quatre louches', { teinte: '#3f76b8' }], ['seau_sept', 'jeu_fut', 7, 5, 'Prendre le seau de sept louches', { teinte: '#c2352a' }], ['chaudron_colle', 'chaudron', 10, 5, 'Verser l\'eau dans la colle']],
          dit: ['Toc. Toc toc. Pardon. L\'habitude. Ma colle à tonneaux est sur le feu, et il lui faut cinq louches d\'eau. Pas quatre. Pas six.', 'J\'ai un seau de quatre et un seau de sept. Ma femme avait le seau de cinq. Elle est partie avec. Toc.'],
          rappel: 'Cinq louches. Un seau de quatre, un seau de sept. On remplit, on vide, on verse de l\'un dans l\'autre. Toc.', merci: ['Toc toc toc toc toc ! Ça veut dire merci.', 'Et ça, c\'est pour toi. Je l\'avais mis dans un tonneau, mais je ne savais plus lequel.'], apres: 'Toc toc ? ... Toc. Oui, c\'est une blague. Elle est meilleure sur un grand tonneau.',
          faire: 'Mesure cinq louches d\'eau, à la tonnellerie de Water Seven.', retour: 'La colle a pris. Dis-le à Douve.', bilan: 'Cinq louches avec un seau de quatre et un seau de sept. Toc.',
          d: { genre: 'cruches', but: 'chaudron_colle', seaux: { seau_quatre: 4, seau_sept: 7 }, voulu: 5, titres: { seau_quatre: 'Le seau de quatre louches', seau_sept: 'Le seau de sept louches' }, faux: 'Il faut cinq louches dans le grand seau, tout juste. Douve retient ta main, et te rend le seau.', bravo: 'La colle avale l\'eau, fait une bulle énorme, et devient lisse comme un miroir. Douve tape un roulement sur le plus gros tonneau.', consigne: 'Mesure exactement cinq louches avec un seau de quatre et un seau de sept.', indices: ['Commence par le petit seau, et verse-le dans le grand.', 'Au deuxième voyage, le petit ne se vide pas en entier : il y reste une louche. Garde-la.', 'Vide le grand, verses-y cette louche, puis ajoute un petit seau plein : un et quatre font cinq.'] },
        },
      },
      pianiste: {
        nom: 'La maison du piano', sous: 'La marée haute fait les pédales', enseigne: 'cloche', fond: 0, hote: ['Arpège, pianiste', 'v_pervenche', 8, 5], meubles: 'piano_queue 5 3 2|fauteuil 2 5|fauteuil 12 5|tabouret 5 4',
        scene: {
          dit: ['Attends... attends... Voilà, la mer monte. Tu entends la pédale ? C\'est elle qui appuie. Moi, je ne fais que les doigts.', 'On joue tous les soirs, elle et moi. Ce soir, il me manque une main. Tu veux bien tenir les graves ?'],
          choix: [['Jouer doucement', ['Trois notes, lentes. L\'eau monte jusqu\'à la cheville, et redescend en mesure. Dans la rue, les Yagara se sont arrêtés.', 'Arpège ne dit rien. Ses yeux se sont fermés à la deuxième note.']], ['Taper de toutes ses forces', ['BLAM. Une vague entre par la fenêtre, et salue. Le piano fait le tour de la pièce.', 'Arpège a de l\'eau jusqu\'aux genoux, et un grand rire : « Elle n\'avait pas ri depuis des années ! » On parle de la mer.']]], apres: 'Elle demande de tes nouvelles. La mer. Elle fait trois petites notes, et puis elle attend.',
        },
      },
      retraite: {
        nom: 'Le petit train du salon', sous: 'Terminus, la cuisine', enseigne: 'roue', fond: 3, hote: ['Sifflet, ancien conducteur', 'v_vite', 7, 4], meubles: 'banc 2 4 2|banc 2 6 2|banc 11 4 2|banc 11 6 2|horloge 13 2',
        scene: {
          dit: ['En voiture ! Prochain arrêt, le salon ! Attention à la fermeture des portes ! ... Pardon. Quarante ans de train de mer. Ça ne part pas comme ça.', 'Votre billet, s\'il vous plaît. Pour quelle destination ?'],
          choix: [['La cuisine, aller simple', ['« La cuisine ! Huit pas, un virage, arrivée à l\'heure ! » Il ouvre la marche, et siffle dans le virage.', 'À l\'arrivée, il y a de la soupe. Le voyage était très agréable.']], ['Le bout de la ligne', ['Il s\'arrête. « Le bout de la ligne... J\'y suis allé une fois. Il n\'y avait que la mer, et le soleil qui se levait dessus. »', '« Je n\'ai jamais su le dire à personne. Asseyez-vous. Ce voyage-là est gratuit. »']], ['Je n\'ai pas de billet', ['« Une fraude ! » Il est ravi. Il n\'en avait pas eu depuis sa retraite. Il vous poursuit autour de la table.', 'Au troisième tour, il s\'assoit, très heureux, et il paie l\'amende lui-même.']]], apres: 'Le salon, trois minutes d\'arrêt ! Correspondance pour la chambre, quai numéro deux !',
        },
      },
    },

    ambrelune: {
      disquaire: {
        nom: 'Le disquaire', sous: 'Les lampes dansent mieux que toi', enseigne: 'oreille', fond: 3, hote: ['Vinyle, disquaire', 'v_braisine', 3, 2], meubles: 'etagere2 11 2 2|fauteuil 1 6|fauteuil 13 6',
        jeu: {
          nom: 'Cinq lampes en rythme', choses: ligne([1, 2, 3, 4, 5].map((n) => ['spot' + n, 'jeu_lampe', 'Toucher la lampe']), 5, 3),
          dit: ['Hé, hé, hé ! Tu entends ce morceau ? Il rend les lampes folles. Tu en touches une, et ses voisines s\'y mettent aussi.', 'Pour la fête de ce soir, il me les faut toutes les cinq allumées, en même temps. J\'ai essayé. J\'ai surtout dansé.'],
          rappel: 'Cinq lampes, toutes allumées. Chacune entraîne ses voisines. Hé, hé, hé !', merci: ['TOUTES LES CINQ ! Hé, hé, hé ! Maintenant, interdiction de s\'asseoir !', 'Prends ça, c\'est ton cachet. Oui, tu fais partie du spectacle. Depuis ton arrivée, en fait.'], apres: 'La fête d\'hier n\'est pas finie ! Celle de demain a déjà commencé ! Hé, hé !',
          faire: 'Allume les cinq lampes du disquaire, à Sabaody.', retour: 'Tout est allumé. Vinyle danse déjà : va le voir.', bilan: 'Cinq lampes allumées, et une fête qui dure encore.',
          d: { genre: 'lampes', depart: ['spot2', 'spot3', 'spot4'], liens: voisines('spot', [[1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5]]), bravo: 'Les cinq lampes s\'allument. La musique monte d\'un cran, toute seule. Dehors, une file commence à se former.', consigne: 'Toucher une lampe change aussi ses voisines. Allume les cinq en même temps.', indices: ['Toucher deux fois la même lampe ne sert à rien. L\'ordre ne compte pas.', 'Trois lampes suffisent.', 'La première, la troisième et la quatrième, en partant de la gauche.'] },
        },
      },
      chapelier: {
        nom: 'La chapellerie à bulles', sous: 'Les chapeaux y sont attachés. Presque tous', enseigne: 'fil', fond: 1, hote: ['Melon, chapelier', 'v_cabillot', 3, 2], meubles: 'mannequin_dress 11 2|mannequin_dress 12 2|comptoir 5 2 5',
        jeu: {
          nom: 'Le chapeau qui fait « pop »', choses: [[1, 1, 4], [2, 4, 4], [3, 9, 4], [4, 12, 4], [5, 3, 7], [6, 6, 7], [7, 11, 7]].map(([n, x, y]) => ['carton_' + n, 'malle', x, y, 'Ouvrir le carton']),
          dit: ['Trois chapeaux envolés ce matin, et le quatrième qui se cache ! C\'est mon plus beau. Il est gonflé à la bulle, et il est très timide.', 'Il s\'est glissé dans un de ces sept cartons. Quand on en ouvre un autre, il sursaute : un « pop » par pas de distance. Compte bien.'],
          rappel: 'Un « pop » par pas, sans compter les diagonales. Deux cartons ouverts, et tu sauras. Ne crie pas, il s\'envolerait.', merci: ['Le voilà ! Il tremble encore. Là, là, mon petit haut-de-forme.', 'Il t\'aime bien. Il a fait « pop » dès que la porte s\'est ouverte. D\'habitude, il attend une semaine.'], apres: 'Il est au chaud, sous un autre chapeau. Il dit « pop ». Ça veut dire bonjour.',
          faire: 'Trouve le chapeau timide dans les cartons du chapelier, à Sabaody.', retour: 'Le chapeau est retrouvé. Dis-le à Melon, sans crier.', bilan: 'Un chapeau timide, sept cartons, et beaucoup de « pop ».',
          d: { genre: 'fouilles', tas: [1, 2, 3, 4, 5, 6, 7].map((n) => 'carton_' + n), vrai: 'carton_3', dit: 'pas', faux: 'Du papier de soie. Quelque part, tu comptes les « pop » : {n}.', bravo: 'Pop ! Un haut-de-forme bleu sort du carton, flotte jusqu\'à ta tête, et s\'y pose. Il est chaud.', consigne: 'Chaque mauvais carton te dit à combien de pas est le chapeau. Recoupe pour trouver le bon.', indices: ['Compte les pas d\'un carton à l\'autre, sans les diagonales.', 'Un carton du bord élimine plus de monde qu\'un carton du milieu.', 'Le chapeau est au fond de la pièce, plutôt à droite.'] },
        },
      },
      photographe: {
        nom: 'Le studio du photographe', sous: 'Portraits de famille, et avis de recherche', fond: 0, hote: ['Pellicule, photographe', 'v_carrelet', 9, 5], meubles: 'paravent 5 2 3|escargot_camera 7 5|fauteuil 2 5|malle 12 5',
        scene: {
          dit: ['Ne bouge plus ! ... Si, bouge. Non. Attends. Qui t\'a fait cette photo, sur ton avis de recherche ? Un crabe ?', 'Je t\'en fais une vraie. La Marine m\'achète mes invendus, alors autant qu\'elle soit belle. Tu prends quelle pose ?'],
          choix: [['Un grand sourire', ['FLASH ! Il regarde la plaque, et il se met à rire. « On dirait que tu viens de trouver un trésor. Ou un jambon. »', '« Ils ne voudront jamais croire que c\'est toi. C\'est la meilleure cachette du monde. »']], ['Le regard qui fait peur', ['FLASH ! Une mouche se pose sur ton nez, juste à ce moment-là. « PARFAIT ! ON NE TOUCHE À RIEN ! »', 'Il l\'encadre. La mouche est très réussie.']], ['De dos, face à la mer', ['Il ne fait pas de flash. Il attend que la lumière tourne. Ça prend un moment, et personne ne parle.', '« Celle-là, je ne la vends pas. » Il te paie quand même.']]], apres: 'Ta photo est au mur. Trois personnes ont demandé qui c\'était. J\'ai dit : « La famille. »',
        },
      },
      couple: {
        nom: 'Un instant !', sous: 'Ils arrivent. Ils se décident', enseigne: 'cle', fond: 2, hote: ['Ginette, et Aimé derrière elle', 'v_calibre', 7, 4], meubles: 'table 2 4 2|tabouret 2 5|tabouret 3 5|lit 11 4 2 2|horloge 1 2',
        scene: {
          dit: ['« Tu vois, c\'était ouvert ! » « Parce que TU ne l\'as pas fermée ! » « Parce que c\'était TON tour ! »', 'Ah, du monde ! Tu tombes bien. Dis-le-lui, toi. Qui devait ouvrir ?'],
          choix: [['C\'était à Ginette', ['« HA ! » dit Aimé. Puis il voit sa tête. « ... Mais j\'aurais pu y aller. J\'étais debout. »', '« Tu étais debout ? » Ils se regardent. Ils ont oublié que tu étais là. C\'est assez joli.']], ['C\'était à Aimé', ['« HA ! » dit Ginette. « Quarante ans que je le dis ! » Aimé hoche la tête, très digne, et va fermer la porte.', 'Elle se rouvre. « Tu ne l\'as pas bien fermée. » « TOI, va la fermer ! »']], ['C\'était le vent', ['Un silence. « Le vent... » « Le VENT ! » Ils se prennent les mains. « Quarante ans qu\'on se dispute, et c\'était le vent ! »', 'Ils t\'offrent le dîner. Puis ils cherchent qui devait mettre la table.']]], apres: '« Un instant ! » « Non, toi, ouvre ! » « C\'est DÉJÀ ouvert ! »',
        },
      },
    },

    marche: {
      flamenco: {
        nom: 'L\'école du talon', sous: 'On y entre en marchant, on en sort en rythme', fond: 3, hote: ['Carmina, maîtresse de danse', 'v_clepsine', 2, 2], meubles: 'tabouret 1 4|tabouret 1 5|pot_dress 13 3|pot_dress 13 5|tabouret 13 6',
        jeu: {
          nom: 'Talon, talon, pointe', choses: [['rose_danse', 'pot_dress', 7, 4, 'Prendre la rose']],
          dit: ['Tu marches comme un tonneau. Ce n\'est pas grave. J\'ai fait danser un taureau, une fois. Il a pleuré.', 'La rose, au milieu. Va la prendre, mais en rythme : talon, talon, pointe. Le rouge, c\'est le talon. Le jaune, c\'est la pointe. Le bleu, c\'est ton pied qui glisse.'],
          rappel: 'Rouge, rouge, jaune. Rouge, rouge, jaune. Et si tu touches le bleu, on recommence. Olé.', merci: ['Olé ! Tu vois ? Le tonneau a des jambes !', 'Garde la rose. On la met entre les dents. Non, pas comme ça. Enlève les épines d\'abord.'], apres: 'Tu marches déjà mieux. Comme un tonneau qui a entendu de la musique.',
          faire: 'Prends la rose en rythme, à l\'école de danse de Dressrosa : rouge, rouge, jaune.', retour: 'Tu as la rose. Montre-la à Carmina.', bilan: 'Talon, talon, pointe. Le tonneau a des jambes.',
          d: { genre: 'couleurs', but: 'rose_danse', suite: ['r', 'r', 'j'], tons: TONS, damier: { x: 4, y: 2, cases: ['rrrrbrb', 'jrrbjrb', 'jrr.bbr', 'rrbbbjb', 'brrrrrr'] }, loin: 'La rose est trop loin : il faut passer par les dalles.', mot: 'Ton pied glisse. Carmina frappe dans ses mains : « On reprend ! »', bravo: 'Tu prends la rose sur le dernier temps. Dans la rue, quelqu\'un crie « Olé ! », et personne ne saura jamais qui.', consigne: 'Rouge est le talon, jaune est la pointe, bleu te fait glisser. Marche en rythme : rouge, rouge, jaune, rouge, rouge, jaune...', indices: ['Commence par une dalle rouge du bord. Toutes ne mènent pas à la rose.', 'On peut revenir sur une dalle : le rythme compte, pas le chemin.', 'Entre par le haut, sur la deuxième dalle en partant de la gauche. Va d\'abord dans le coin, puis redescends.'] },
        },
      },
      vigneron: {
        nom: 'La cave qui chuchote', sous: 'Le vin vieillit. Il faut le laisser faire', enseigne: 'chope', fond: 1, hote: ['Barrique, vigneron', 'v_courbouillon', 3, 2], meubles: 'tonneau 1 4|tonneau 1 5|tonneau 1 6|tonneau 13 4|tonneau 13 5|tonneau 13 6|tonneaux_sake 11 2 2',
        jeu: {
          nom: 'Juste après le plus vieux', choses: ligne([['fut_rouge', 'jeu_fut', 'Lire l\'étiquette rouge', { teinte: '#c2352a' }], ['fut_vert', 'jeu_fut', 'Lire l\'étiquette verte', { teinte: '#4c9a4a' }], ['fut_bleu', 'jeu_fut', 'Lire l\'étiquette bleue', { teinte: '#3f76b8' }], ['fut_jaune', 'jeu_fut', 'Lire l\'étiquette jaune', { teinte: '#e0a02c' }]], 5),
          dit: ['Chut... Tu entends ? Celui-là rêve. Mes quatre meilleurs tonneaux. Je les ai écoutés vieillir, l\'un après l\'autre.', 'Le plus vieux est pour mon enterrement. Ouvre celui qui vient JUSTE APRÈS. Je ne sais plus lequel c\'est : ils ont tous la même voix. Mais ils ont une étiquette.'],
          rappel: 'Pas le plus vieux. Celui qui vient juste après. Lis les étiquettes, et marche sur la pointe des pieds.', merci: ['Mmh. Il se souvient de tout. Le soleil, la pluie, et même du chien.', 'À ta santé. Enfin, c\'est moi qui bois. Toi, tu as un bateau à conduire.'], apres: 'Chut... Le vert vient de dire son premier mot.',
          faire: 'Trouve le deuxième plus vieux tonneau, à la cave de Dressrosa.', retour: 'Le bon tonneau est ouvert. Va trinquer avec Barrique.', bilan: 'Le plus vieux attend toujours. Il n\'est pas pressé, et Barrique non plus.',
          d: { genre: 'choix', options: { fut_rouge: '« Quand je suis né, le bleu n\'était encore qu\'une grappe. »', fut_vert: '« Je suis le petit dernier. »', fut_bleu: '« Le jaune a un an de plus que moi. »', fut_jaune: '« Le rouge m\'a vu naître. »' }, titres: { fut_rouge: 'Le tonneau rouge', fut_vert: 'Le tonneau vert', fut_bleu: 'Le tonneau bleu', fut_jaune: 'Le tonneau jaune' }, vrais: ['fut_jaune'], geste: 'Ouvrir celui-ci', faux: 'Barrique te rattrape le bras, juste à temps. « Pas celui-là ! Écoute-le, il n\'est pas d\'accord. »', bravo: 'Le bouchon soupire. Une odeur de soleil couchant descend l\'escalier, et remonte avec deux verres.', consigne: 'Les quatre étiquettes disent vrai. Ouvre le tonneau qui vient juste après le plus vieux.', indices: ['Range-les du plus vieux au plus jeune. Commence par ce que tu sais du rouge.', 'Le vert est le dernier. Le rouge est plus vieux que le bleu, et plus vieux que le jaune.', 'Le rouge est donc le plus vieux. Entre le bleu et le jaune, lequel a un an de plus ?'] },
        },
      },
      famille: {
        nom: 'Vingt-trois à table', sous: 'Il reste une chaise. Il reste toujours une chaise', enseigne: 'pain', fond: 0, hote: ['Mamita, qui compte les assiettes', 'v_couvee', 7, 3], meubles: 'table_diner 1 4 5 2|table_diner 9 4 5 2|tabouret 2 6|tabouret 4 6|tabouret 10 6|tabouret 12 6',
        scene: {
          dit: ['Vingt-trois ! Je l\'avais dit ! Une assiette de plus, et qu\'elle déborde ! Assieds-toi, mon poussin, tu as une mine affreuse.', 'Ici, on ne demande pas ton nom. On te demande si tu as encore faim.'],
          choix: [['Encore, s\'il vous plaît', ['Tu finis la paella. Puis la soupe. Puis le gâteau de l\'oncle, qui voulait le garder. Toute la table chante ton nom, et se trompe de nom.', 'Mamita te pince la joue. « On te garde. » Elle dit ça à tout le monde. Elle le pense à chaque fois.']], ['Aider à la vaisselle', ['Vingt-trois assiettes. Un cousin lave, une tante essuie, et un tout petit te raconte toute l\'histoire de la famille. Elle est longue.', 'À la fin, il manque une fourchette. Elle est dans la poche du grand-père. C\'est un jeu.']]], apres: 'Vingt-trois ! Ta chaise est là. On n\'y a pas touché. Enfin, le chien, un peu.',
        },
      },
      coiffeur: {
        nom: 'Le salon sans crête', sous: 'Tout, sauf les crêtes', enseigne: 'etoile', fond: 2, hote: ['Frisette, coiffeur', 'v_bouture', 8, 4], meubles: 'miroir_dore 4 2|miroir_dore 7 2|miroir_dore 10 2|fauteuil 4 4|fauteuil 10 4|commode 1 4 2',
        scene: {
          dit: ['Coupe, barbe, ondulations, tout ce que tu veux. Mais PAS de crête. Plus jamais. Un client... Un client très poli, avec des dents...', 'Il a pleuré de joie quand je lui ai coupé une mèche « comme son idole ». Il a tout inondé. Alors, qu\'est-ce que je te fais ?'],
          choix: [['Juste les pointes', ['Trois coups de ciseaux. Il recule, il plisse les yeux. « Voilà. Ça ne se voit pas du tout. C\'est du grand art. »', 'Il garde les mèches dans une boîte. « On ne sait jamais. Il y a des amateurs. »']], ['Une crête', ['Il blêmit. Il regarde la porte. Il regarde les ciseaux. Dehors, très loin, quelqu\'un crie : « UNE CRÊTE ?! »', 'Il ferme les volets. « Je te donne ce que tu veux, mais retire ce que tu as dit. »']], ['Ce que tu sens, toi', ['Il pose ses ciseaux, il te regarde longtemps. Puis il te décoiffe d\'une seule main. « Ne touche plus à rien. C\'était ça. »', 'Il pleure un peu. Ce sont les vapeurs, dit-il.']]], apres: 'Tu es très bien comme ça. Et personne n\'a parlé de crête. N\'est-ce pas ? Personne.',
        },
      },
    },

    miroirs: {
      chorale: {
        nom: 'La salle de la chorale', sous: 'Le silence y est très bien chanté', enseigne: 'oreille', fond: 3, hote: ['Mélusine, cheffe de chœur', 'v_mer_cantatrice', 3, 2], meubles: 'corail 1 4|corail 13 4|algue 1 6|algue 13 6|pupitre 5 2',
        jeu: {
          nom: 'Du plus grave au plus aigu', choses: ligne([['conque_mere', 'conque_chant', 'Souffler dans la conque rouge', { teinte: 0 }], ['conque_dauphin', 'conque_chant', 'Souffler dans la conque orange', { teinte: 1 }], ['conque_baleine', 'conque_chant', 'Souffler dans la conque jaune', { teinte: 2 }], ['conque_enfant', 'conque_chant', 'Souffler dans la quatrième conque', { teinte: 3 }], ['conque_marin', 'conque_chant', 'Souffler dans la cinquième conque', { teinte: 4 }]], 5, 3),
          dit: ['On chante dans une heure, et quelqu\'un a mélangé les conques ! Sans la gamme, mes basses montent, et mes aiguës se noient.', 'Cinq conques, cinq voix. Souffle dans chacune pour l\'entendre, puis joue-les dans l\'ordre. De la plus grave à la plus aiguë.'],
          rappel: 'De la plus grave à la plus aiguë. Écoute d\'abord, joue ensuite. C\'est vrai pour tout, d\'ailleurs.', merci: ['La gamme ! Oh, tu les as toutes fait pleurer. C\'est très bon signe, chez nous.', 'Reste pour le concert. Enfin, si tu n\'as pas de royaume à sauver.'], apres: 'Le concert était si beau que les poissons ont applaudi. Ils n\'ont pas de mains. C\'est dire.',
          faire: 'Joue les cinq conques, de la plus grave à la plus aiguë, à la chorale des sirènes.', retour: 'La gamme est retrouvée. Dis-le à Mélusine.', bilan: 'Cinq conques, une gamme, et toute une chorale en larmes.',
          d: { genre: 'ordre', suite: ['conque_baleine', 'conque_marin', 'conque_mere', 'conque_enfant', 'conque_dauphin'], dits: { conque_baleine: 'Un ronflement de baleine. Le sol tremble un peu.', conque_marin: 'La voix d\'un vieux marin qui cherche ses clés.', conque_mere: 'Une mère qui chante pour endormir quelqu\'un.', conque_enfant: 'Un enfant qui appelle son chien.', conque_dauphin: 'Un sifflet de dauphin. Un verre se fend, au loin.' }, rate: 'Aïe. Ce n\'est pas l\'ordre : on reprend au plus grave.', bravo: 'Cinq notes montent l\'une sur l\'autre, comme un escalier. Derrière le rideau, vingt voix prennent la suite, toutes seules.', consigne: 'Écoute les cinq conques, puis joue-les de la plus grave à la plus aiguë.', indices: ['Souffle une fois dans chacune, sans t\'inquiéter de l\'ordre : elles te diront leur voix.', 'Rien n\'est plus grave qu\'une baleine. Rien n\'est plus aigu qu\'un dauphin.', 'De gauche à droite : la troisième, la cinquième, la première, la quatrième, la deuxième.'] },
        },
      },
      ecole: {
        nom: 'L\'école des petits poissons', sous: 'Vingt élèves, et une qui bâille', enseigne: 'plume', fond: 2, hote: ['Nacrine, maîtresse d\'école', 'v_mer_institutrice', 2, 2], meubles: 'tableau_noir 11 2 2|tabouret 1 4|tabouret 1 6|tabouret 13 4|tabouret 13 6',
        jeu: {
          nom: 'La grande marelle', choses: [],
          dit: ['La récréation ! Ils ont dessiné une marelle. La règle est simple, et aucun adulte n\'y est encore arrivé.', 'Passe une fois sur chaque case, et une seule. Sans sauter, sans sortir. Ils te regardent. Tous. Celle qui bâille aussi.'],
          rappel: 'Une fois sur chaque case. Une seule. Ils ont parié leurs goûters, alors pas de pression.', merci: ['Oh non. Maintenant, ils veulent TOUS le faire. Nous n\'aurons pas fini avant demain.', 'La petite, au fond, a arrêté de bâiller. Ça fait trois ans que j\'essaie. Merci.'], apres: 'Ils ont agrandi la marelle. Elle fait le tour de l\'école, maintenant. Ne regarde pas dehors.',
          faire: 'Passe une seule fois sur chaque case de la marelle, à l\'école des sirènes.', retour: 'La marelle est finie. Va voir Nacrine, si les enfants te laissent passer.', bilan: 'Une marelle, vingt petits juges, et pas une case oubliée.',
          d: { genre: 'trace', damier: { x: 5, y: 2, cases: ['.. ..', '.....', ' ...', '.. ..', '.....'] }, mot: '« Déjà marché ! » crient vingt petites voix. Tu recommences, à partir d\'ici.', sorti: '« Dehors ! Dehors ! » Il faut tout refaire.', bravo: 'Dernière case ! Vingt petites mains applaudissent. La vingt et unième demande si tu peux le refaire à l\'envers.', consigne: 'Marche une fois sur chaque case de la marelle, et une seule, sans en sortir.', indices: ['Tous les départs ne se valent pas.', 'Une case qui n\'a qu\'une ou deux voisines se visite au début, à la fin, ou en coin.', 'Pars de la rangée du haut, par une case qui touche le trou.'] },
        },
      },
      cartomancienne: {
        nom: 'Chez la voyante', sous: 'Sa voisine, c\'est elle aussi', fond: 1, hote: ['Bathilde, voyante', 'v_mer_voyante', 7, 3], meubles: 'table_shyarly 6 4 3|coquillage 2 4|coquillage 12 4|anemone 1 6|anemone 13 6',
        scene: {
          dit: ['Tu vas frapper chez la voisine... Ah. Te voilà ici. Alors c\'était moi, la voisine.', 'La boule est un peu trouble, aujourd\'hui. Pose-lui une question. Une seule. Elle fatigue.'],
          choix: [['Où est le trésor ?', ['La boule s\'éclaircit. On y voit... un jambon. Un très beau jambon. Bathilde la tape sur le côté. Le jambon reste.', '« Elle répond à ce que tu penses. Pas à ce que tu dis. »']], ['Est-ce que mes amis vont bien ?', ['La boule s\'allume d\'un coup, très fort. On y voit des gens qui rient, autour d\'une table. Il y a une place vide, et une assiette pleine.', 'Bathilde ne fait pas payer. « Elle ne s\'allume jamais comme ça. »']]], apres: 'Je savais que tu reviendrais. C\'était dans la boule. Enfin, j\'ai vu le jambon.',
        },
      },
      mere: {
        nom: 'La maison aux dix-sept lits', sous: 'Seize dorment. Il en reste un', enseigne: 'lettre', fond: 0, hote: ['Câline, mère de dix-sept enfants', 'v_mer_mere', 7, 4], meubles: 'lit 1 2 2 2|lit 1 5 2 2|lit 11 2 2 2|lit 11 5 2 2|peluche 5 6|peluche 9 6',
        scene: {
          dit: ['Chut ! Seize dorment. Le dix-septième t\'a entendu frapper. Maintenant, il veut une histoire. Une VRAIE. De la surface.', 'Moi, je ne connais que la mer. Tu veux bien ? Une courte. S\'il te plaît.'],
          choix: [['Le soleil, et l\'ombre des arbres', ['Tu racontes les feuilles, la lumière qui bouge, l\'herbe chaude sous le dos. Le petit ferme un œil. Puis l\'autre.', 'Câline, elle, ne dort pas. « C\'est vrai, tout ça ? » Tu dis oui. Elle regarde vers le haut, longtemps.']], ['Un géant qui avait peur des abeilles', ['Le petit rit. Un deuxième se réveille, puis cinq, puis seize. Ils veulent TOUS savoir ce qu\'a fait l\'abeille.', 'Câline s\'assied par terre avec eux. « Bon. Et alors, l\'abeille ? »']]], apres: 'Ils dorment. Tous. Ne respire pas trop fort, ça ne dure jamais.',
        },
      },
    },

    fonderie: {
      chaise: {
        nom: 'La maison des meubles bavards', sous: 'Ils ont une âme, et un avis', enseigne: 'tasse', fond: 1, hote: ['Dame Meringue, propriétaire', 'v_cake_meringue', 3, 2], meubles: 'bol_bonbons 2 5|bol_bonbons 12 5|table 11 2 2',
        jeu: {
          nom: 'Qui a mangé le gâteau ?', choses: [['temoin_fauteuil', 'fauteuil', 5, 5, 'Interroger le fauteuil'], ['temoin_malle', 'malle', 7, 5, 'Interroger la malle'], ['temoin_horloge', 'horloge', 9, 5, 'Interroger l\'horloge']],
          dit: ['Un gâteau entier ! Disparu ! Et les fenêtres étaient fermées. C\'est donc un de mes meubles. Oh, ne fais pas cette tête, ils ont une bouche.', 'Interroge-les, tous les trois. Je les connais bien : deux disent la vérité, et un seul ment. Trouve qui a mangé mon gâteau.'],
          rappel: 'Trois meubles, un seul menteur, et un seul gourmand. Regarde-les bien dans les tiroirs.', merci: ['La malle ! J\'aurais dû m\'en douter. Elle avait pris du poids.', 'Elle s\'excuse. Elle a gardé une part, tout au fond. Elle est pour toi.'], apres: 'La malle est au régime. Elle dort avec le fauteuil devant la serrure.',
          faire: 'Interroge les trois meubles et trouve le gourmand, à Chocolat Town.', retour: 'Le gourmand est trouvé. Dis-le à Dame Meringue.', bilan: 'Un gâteau mangé, une malle qui rougit, et une part de sauvée.',
          d: { genre: 'choix', options: { temoin_fauteuil: '« C\'est la malle, madame ! Je l\'ai vue ! Enfin, je l\'ai entendue mâcher. »', temoin_malle: '« C\'est l\'horloge. Elle a toujours l\'air d\'attendre le goûter. »', temoin_horloge: '« Ce n\'est pas moi. Tic. Je suis au régime. Tac. »' }, titres: { temoin_fauteuil: 'Le fauteuil', temoin_malle: 'La malle', temoin_horloge: 'L\'horloge' }, vrais: ['temoin_malle'], geste: 'C\'est toi, le gourmand', faux: 'Un silence vexé. Dame Meringue vérifie : pas une miette. « Il faut s\'excuser, maintenant. » Tu t\'excuses auprès d\'un meuble.', bravo: 'La malle s\'ouvre un tout petit peu. Il y a de la crème sur la serrure. « ... Il était très bon », dit-elle.', consigne: 'Deux meubles disent la vérité, un seul ment. Qui a mangé le gâteau ?', indices: ['Suppose que l\'un d\'eux est coupable, puis compte les menteurs.', 'Si c\'est l\'horloge, elle ment, et le fauteuil ment aussi. C\'est un de trop.', 'Si c\'est le fauteuil, la malle ment, et lui aussi. Il ne reste qu\'un meuble.'] },
        },
      },
      macon: {
        nom: 'Le chantier en nougat', sous: 'Ne pas lécher les murs porteurs', enseigne: 'marteau', fond: 2, hote: ['Nougatine, maçonne', 'v_cake_nougat', 2, 2], meubles: 'bol_bonbons 9 5|bol_bonbons 5 4|bol_bonbons 7 3|caisses 1 5|caisses 13 6',
        jeu: {
          nom: 'Trois briques de nougat', choses: [[7, 5], [5, 5], [9, 4]].map(([x, y], i) => ['nougat_' + (i + 1), 'jeu_caisse', x, y, 'Pousser le nougat', { jeu: 'caisse' }]).concat([['levier_nougat', 'jeu_levier', 12, 3, 'Tout remettre en place']]),
          dit: ['Attention où tu mets les pieds, ça colle. Il a plu, et j\'ai perdu le mur de la cuisine. Je le refais en nougat dur. Il me reste trois briques à poser.', 'Pousse-les sur les trois marques. On pousse, on ne tire pas : si tu tires, tes mains y restent. J\'ai un apprenti qui habite encore sur une brique.'],
          rappel: 'Trois briques, trois marques. Si tu en coinces une, tire le levier : mes apprentis remettront tout en place. Après leur goûter.', merci: ['Un mur droit ! En nougat ! Ça n\'arrive jamais !', 'Ne t\'appuie pas dessus. Ne le lèche pas non plus. Si, si, je connais ce regard.'], apres: 'Le mur tient toujours. Il manque un coin. On mène l\'enquête.',
          faire: 'Pousse les trois briques de nougat sur les marques, à Chocolat Town.', retour: 'Le mur tient. Montre-le à Nougatine.', bilan: 'Un mur en nougat, bien droit. Jusqu\'à la prochaine pluie.',
          d: { genre: 'caisses', cibles: [[5, 2], [7, 2], [9, 2]], limite: [4, 2, 7, 5], remise: 'levier_nougat', bravo: 'La troisième brique s\'enfonce avec un petit bruit de bonbon. Nougatine pose son niveau dessus. La bulle s\'arrête pile au milieu.', consigne: 'Pousse les trois briques de nougat sur les trois marques. On pousse, on ne tire pas.', indices: ['Mets-toi du côté opposé à celui où la brique doit aller, et avance.', 'Une brique collée au bord ne s\'en décolle plus. Regarde bien avant de pousser.', 'Celle du milieu monte par la droite, celle de gauche longe le bord. Garde celle de droite pour la fin.'] },
        },
      },
      gourmand: {
        nom: 'La maison sans poignée', sous: 'Il manque aussi un pied à la table', enseigne: 'citron', fond: 3, hote: ['Croquet, qui a encore faim', 'v_cake_croquet', 7, 4], meubles: 'bol_bonbons 2 4|bol_bonbons 12 4|table 10 3 2|tabouret 3 6',
        scene: {
          dit: ['Mmf. Pardon. Entre. J\'ai mangé la poignée. Et la sonnette. C\'était du caramel, aussi, il ne fallait pas.', 'Je me suis promis d\'arrêter. Mais regarde cette étagère. REGARDE-LA. C\'est de la nougatine. Aide-moi à tenir.'],
          choix: [['Lui tenir la main', ['Vous restez là, main dans la main, à regarder une étagère. Il transpire. Une minute passe. Puis deux.', '« J\'ai réussi... J\'AI RÉUSSI ! » Il est si content qu\'il mange la table.']], ['Manger l\'étagère avant lui', ['Il te regarde faire. D\'abord horrifié. Puis admiratif. « Même les vis ? » Même les vis.', '« Maintenant, je n\'ai plus envie. Tu m\'as guéri. » Il regarde la fenêtre.']]], apres: 'Je n\'ai rien mangé depuis ta visite ! ... De la maison. Rien de la maison. Presque.',
        },
      },
      long_bras: {
        nom: 'La maison du long couloir', sous: 'Il te serre la main depuis le fond', enseigne: 'cloche', fond: 0, hote: ['Coudée, aux longs bras', 'v_cake_bras', 11, 3], meubles: 'fauteuil 12 4|table 2 5 2|etagere2 3 2 2',
        scene: {
          dit: ['Entre, entre ! Ne te dérange pas, je ferme la porte d\'ici. Voilà. Tu veux du thé ? Je te le sers d\'ici aussi.', 'On dit que les gens d\'ailleurs ont les bras courts. Comment faites-vous, pour serrer quelqu\'un de loin ?'],
          choix: [['On s\'approche', ['Il réfléchit longtemps. Puis il se lève. Il n\'a pas l\'air d\'en avoir l\'habitude. Il traverse toute la pièce, et il te serre contre lui.', '« Oh. C\'est beaucoup mieux, en effet. »']], ['On crie très fort', ['« COMME ÇA ? » « PLUS FORT ! » « COMME ÇA ? » Tout le quartier ouvre ses fenêtres. Quelqu\'un répond, de l\'autre bout de la ville.', 'Il est enchanté. C\'était sa cousine.']]], apres: 'Ne bouge pas ! C\'est moi qui viens. Je m\'entraîne.',
        },
      },
    },

    quilles: {
      theatre: {
        nom: 'Le petit théâtre', sous: 'Il meurt depuis une demi-heure', enseigne: 'etoile', fond: 3, hote: ['Kabu, régisseur', 'v_wano_regisseur', 3, 3], autres: [['acteur', 'Un grand acteur', 'v_wano_acteur', 9, 3, 'Aaah... je meurs... Je... meurs... Non. Pas comme ça. On ne voit pas mon visage.', 'Tu as vu ma mort ? Laquelle as-tu préférée ?']], meubles: 'paravent 12 2 2|tambour 13 6|tabouret 1 7|tabouret 12 7',
        jeu: {
          nom: 'De la lumière pour mourir', choses: [...[[6, 5], [9, 6], [4, 6], [6, 6], [6, 1]].map(([x, y], i) => ['m' + (i + 1), 'jeu_miroir', x, y, 'Tourner le miroir', { jeu: 'miroir' }]), ['lanterne_scene', 'lanterne_rue', 2, 5, 'Regarder la lanterne']],
          dit: ['Tu entends ? « Aaah... je meurs... » Ça fait une demi-heure. Il refuse de mourir dans le noir. C\'est un grand acteur.', 'La lumière part de la lanterne, et elle va tout droit. J\'ai cinq miroirs sur la scène. Tourne-les pour qu\'elle arrive sur lui. Vite. On ferme à minuit.'],
          rappel: 'La lumière va tout droit, et chaque miroir la renvoie d\'équerre. Il ne faut pas tous les miroirs. « Aaah... je meurs... » OUI, ON SAIT !', merci: ['Il est mort ! Enfin ! Magnifique ! Tout le monde pleure !', '... Il se relève. Il salue. Il demande s\'il peut le refaire. Cours.'], apres: 'Il meurt deux fois par soir, maintenant. Le dimanche, trois. On a vendu toutes les places.',
          faire: 'Mène la lumière jusqu\'à l\'acteur, au petit théâtre de Wano.', retour: 'L\'acteur est mort, et il est ravi. Dis-le à Kabu.', bilan: 'Une belle mort, bien éclairée. Et trois rappels.',
          d: { genre: 'miroirs', source: [2, 5, 1, 0], but: 'acteur', depart: { m1: 0, m2: 1, m3: 1, m4: 0, m5: 0 }, bravo: 'La lumière tombe sur lui. Il lève une main, il cherche un mot, il ne le trouve pas. Et il tombe, enfin. La salle entière retient son souffle.', consigne: 'Tourne les miroirs pour que la lumière de la lanterne touche l\'acteur.', indices: ['Occupe-toi d\'un miroir à la fois, dans l\'ordre où la lumière les rencontre.', 'Trois miroirs suffisent. Les deux autres sont là pour le décor.', 'Fais d\'abord descendre la lumière, puis envoie-la vers la droite. Elle remontera jusqu\'à lui.'] },
        },
      },
      bains: {
        nom: 'Les bains publics', sous: 'Les invisibles sont priés de sortir', enseigne: 'goutte', fond: 2, hote: ['Buée, gardienne des bains', 'v_wano_baigneuse', 3, 2], meubles: 'paravent 10 2 3|sac_riz 1 6|jarre 13 6',
        jeu: {
          nom: 'Six vannes, un bain chaud', choses: [1, 2, 3, 4, 5, 6].map((n) => ['vanne' + n, 'jeu_vanne', 5 + ((n - 1) % 3) * 2, n < 4 ? 4 : 6, 'Tourner la vanne']),
          dit: ['On gèle à gauche, on cuit à droite, et un monsieur est resté collé au fond. Quelqu\'un a joué avec les vannes.', 'Il faut les six ouvertes pour que l\'eau soit bonne. Mais quand on en tourne une, ses voisines tournent aussi. C\'est la tuyauterie de mon grand-père. Il buvait.'],
          rappel: 'Les six vannes ouvertes, en même temps. Et si tu vois une trace de pas sans personne dessus, tu me le dis.', merci: ['Aaah... Écoute ça. Plus personne ne crie. C\'est le bruit d\'un bain à la bonne température.', 'Le tien est offert. Et tiens, pour la peine. Mon grand-père aurait payé à boire.'], apres: 'L\'eau est parfaite. Quelqu\'un a laissé un merci dans la buée. Il n\'y avait personne.',
          faire: 'Ouvre les six vannes des bains publics, à Wano.', retour: 'L\'eau est bonne. Dis-le à Buée.', bilan: 'Six vannes ouvertes, et une eau juste comme il faut.',
          d: { genre: 'lampes', depart: ['vanne2', 'vanne4', 'vanne5', 'vanne6'], liens: voisines('vanne', [[1, 2, 4], [1, 2, 3, 5], [2, 3, 6], [1, 4, 5], [2, 4, 5, 6], [3, 5, 6]]), bravo: 'Les tuyaux grondent, hésitent, puis ronronnent. Une vapeur bien blanche passe sous la porte. De l\'autre côté, trente personnes soupirent en même temps.', consigne: 'Tourner une vanne change aussi ses voisines. Ouvre les six en même temps.', indices: ['Tourner deux fois la même vanne ne sert à rien. L\'ordre ne compte pas.', 'Trois vannes suffisent.', 'Celle du milieu en haut, celle en haut à droite, et celle juste en dessous.'] },
        },
      },
      samourai: {
        nom: 'La maison au plancher ouvert', sous: 'Vingt ans de silence, sous une planche', enseigne: 'flamme', fond: 1, hote: ['Jinemon, vieux samouraï', 'v_wano_ancien', 7, 4], meubles: 'ratelier_sabres 10 2 2|paravent 2 2 3|tas_planches 3 6 2|plante 12 6',
        scene: {
          dit: ['Vingt ans, là-dessous. Toutes les nuits, je posais la main sur cette planche. Pour qu\'il sache que je ne l\'avais pas oublié.', 'Il est ressorti un soir de fête. Maintenant, il faut choisir. Je suis vieux. Qu\'est-ce qu\'on fait d\'un sabre, quand c\'est la paix ?'],
          choix: [['L\'accrocher au mur', ['Il le pose bien droit, à la place du soleil. Il recule. Il s\'incline. Le sabre a l\'air plus jeune.', '« On me demandera ce que c\'est. Et je raconterai. C\'est peut-être à ça qu\'il sert, maintenant. »']], ['L\'apprendre à un enfant', ['Dehors, un gamin se bat contre un seau, avec un bâton. Le vieil homme l\'écoute un moment. « Son pied gauche est mauvais. »', 'Il sort. Par la fenêtre, tu entends : « Pas comme ça. Recommence. » Et un rire.']], ['Refermer le plancher', ['Il remet la planche, tout doucement. Puis il pose la main dessus, comme avant.', '« Il dormait bien, là. Et moi, je dormirai mieux à côté de lui. »']]], apres: 'Assieds-toi. Ici, on n\'est plus obligé de parler bas.',
        },
      },
      tatami: {
        nom: 'La maison très propre', sous: 'Chaussures dehors. Chaussettes, on verra', enseigne: 'botte', fond: 0, hote: ['Dame Osoji, sur ses tatamis', 'v_wano_menagere', 7, 4], meubles: 'paravent 10 2 3|nattes_oni 2 4 3|nattes_oni 10 5 3|plante 1 6',
        scene: {
          dit: ['Tes chaussures. Merci. Tes chaussettes... Il y a un trou. Un grand trou. Il a presque un prénom, ce trou.', 'Bon. J\'ai du fil, et j\'ai une paire de mon mari. Ou alors tu marches sur les mains. Je ne plaisante jamais avec le tatami.'],
          choix: [['Recoudre le trou', ['Elle te montre. Le point est petit, et elle est patiente. Dehors, il commence à pleuvoir. Ça fait du bien, une aiguille.', 'À la fin, il y a une fleur brodée sur le gros orteil. Personne ne le saura.']], ['Marcher sur les mains', ['Tu fais le tour de la pièce, les pieds en l\'air. Elle te suit avec un chiffon. Puis elle s\'arrête, et elle rit. Elle rit beaucoup.', '« Mon mari faisait ça. Pour la même raison. »']]], apres: 'Montre tes chaussettes. ... Bien. Tu peux entrer.',
        },
      },
    },

    col: {
      oubli: {
        nom: 'La maison de la question', sous: 'Cent ans de bataille, et un trou de mémoire', enseigne: 'livre', fond: 2, hote: ['Hrolf, qui a oublié', 'v_elb_oublieux', 3, 2], meubles: 'tonneau 1 5|tonneau 1 6|caisses 13 5|caisses 13 6|livre_elb 11 2 2',
        jeu: {
          nom: 'La question oubliée', choses: ligne([['pierre_forts', 'jeu_stele', 'Lire la première pierre'], ['pierre_grosse', 'jeu_stele', 'Lire la deuxième pierre'], ['pierre_gagnee', 'jeu_stele', 'Lire la troisième pierre'], ['pierre_colline', 'jeu_stele', 'Lire la quatrième pierre']], 5),
          dit: ['Cent ans que je me bats contre mon meilleur ami, à cause d\'une question. Et je l\'ai oubliée. Lui aussi, je crois. Aucun n\'ose le dire.', 'J\'ai gravé quatre questions dans la pierre, pour m\'aider. Je me souviens d\'une chose : on revenait de la chasse, on avait chacun la nôtre, et personne n\'avait perdu.'],
          rappel: 'On revenait de la chasse. On avait chacun la nôtre. Et personne n\'avait perdu. C\'est tout ce qu\'il me reste. Et la colère, mais elle est vieille aussi.', merci: ['« Laquelle est la plus grosse ? » ... C\'est tout ? Cent ans, pour ÇA ? GABABABA !', 'Je vais aller le lui dire. Et puis on recommencera. On n\'a jamais trouvé la réponse.'], apres: 'C\'était la mienne, la plus grosse. ÉVIDEMMENT que c\'était la mienne.',
          faire: 'Retrouve la question oubliée du vieux guerrier, à Elbaf.', retour: 'La question est retrouvée. Lis-la à Hrolf.', bilan: 'Une question retrouvée. La réponse attendra bien cent ans de plus.',
          d: { genre: 'choix', options: { pierre_forts: '« Lequel de nous deux est le plus fort ? »', pierre_grosse: '« Laquelle des deux bêtes est la plus grosse ? »', pierre_gagnee: '« Laquelle des deux bêtes a mangé l\'autre ? »', pierre_colline: '« Laquelle des deux collines est la plus haute ? »' }, titres: { pierre_forts: 'La première pierre', pierre_grosse: 'La deuxième pierre', pierre_gagnee: 'La troisième pierre', pierre_colline: 'La quatrième pierre' }, vrais: ['pierre_grosse'], geste: 'C\'est cette question', faux: 'Hrolf la dit à voix haute. Il attend. « Non. Celle-là ne me met pas en colère. »', bravo: 'Hrolf la dit à voix haute. Ses yeux s\'arrondissent. Ses poings se ferment tout seuls. « C\'EST ELLE ! »', consigne: 'Ils revenaient de la chasse, chacun avait la sienne, et personne n\'avait perdu. Quelle était la question ?', indices: ['De la chasse, on rapporte une bête.', '« On avait chacun la nôtre » : il y avait donc deux bêtes, et elles étaient entières.', 'Une seule pierre parle de deux bêtes entières.'] },
        },
      },
      forgeronne: {
        nom: 'La forge de la géante', sous: 'Attention à la tête. La tienne, pas la sienne', enseigne: 'marteau', fond: 1, hote: ['Gunnhild, forgeronne', 'v_elb_forgeronne', 3, 2], meubles: 'fourneau 11 2 2|caisses 1 5|tonneau 1 6|armes_oni 11 7 2',
        jeu: {
          nom: 'Le juste poids', choses: ligne([['lingot_sept', 'jeu_enclume', 'Poser un lingot de sept'], ['lingot_onze', 'jeu_enclume', 'Poser un lingot de onze'], ['lingot_quinze', 'jeu_enclume', 'Poser un lingot de quinze']], 5, 5),
          dit: ['Qui a parlé ? ... Ah, en bas ! Parfait. J\'ai de trop gros doigts pour ces petits lingots. Je forge une aiguille à coudre. Oui, pour moi, c\'est petit.', 'Il me faut quarante et un de fer sur la balance. Pas un de plus. J\'ai des lingots de sept, de onze et de quinze. Autant que tu veux.'],
          rappel: 'Quarante et un de fer, tout juste. Des lingots de sept, de onze ou de quinze. Et recule quand je frappe.', merci: ['Quarante et un ! Regarde cette aiguille ! Elle est minuscule ! Elle fait la taille d\'un mât !', 'Prends ça. C\'est ce qui est tombé de ma bourse. Je ne le retrouve jamais, c\'est trop petit.'], apres: 'J\'ai perdu l\'aiguille. Si tu marches dessus, crie.',
          faire: 'Pose quarante et un de fer sur la balance, à la forge d\'Elbaf.', retour: 'Le poids est juste. Dis-le à Gunnhild. Fort.', bilan: 'Une aiguille de géante, au gramme près. Enfin, à la tonne près.',
          d: { genre: 'somme', cibles: { lingot_sept: 7, lingot_onze: 11, lingot_quinze: 15 }, total: 41, coup: 'lingot', trop: '{n} ! La balance bascule, et les lingots roulent jusqu\'à la porte. On recommence.', bravo: 'La balance tremble, puis s\'arrête, bien droite. Gunnhild prend le tout entre deux doigts et le jette au feu : « En arrière ! »', consigne: 'Pose exactement quarante et un de fer, avec des lingots de sept, de onze ou de quinze.', indices: ['Un des trois lingots ne sert à rien.', 'Il faut trois lingots en tout.', 'Deux fois le plus gros, et une fois celui du milieu.'] },
        },
      },
      dent: {
        nom: 'La maison de la dent', sous: 'On l\'a mise dans l\'entrée. Elle prend toute la place', enseigne: 'etoile', fond: 3, hote: ['Bjorn, à qui il manque une dent', 'v_elb_edente', 7, 4], meubles: 'os_geants 2 4 2 2|peluche 11 5|lit 11 2 2 2|tonneau 1 7',
        scene: {
          dit: ['Regarde ! Ma dent ! Elle est tombée toute seule ! Enfin, avec une porte, et papa de l\'autre côté.', 'On la met sous l\'oreiller, et la nuit, quelqu\'un vient. Mais elle est trop grosse ! Ça fait une bosse ! Comment on fait ?'],
          choix: [['Mettre l\'oreiller sous la dent', ['Il te regarde comme si tu venais d\'inventer le feu. « PAPA ! LES PETITS GENS SONT TRÈS INTELLIGENTS ! »', 'Toute la maison tremble. C\'est le père, qui arrive pour te féliciter.']], ['Y sculpter un bateau', ['Un mât, une voile, une petite figure de proue. Ça prend l\'après-midi. Il ne respire presque pas.', '« Je ne la donne plus à personne », dit-il. Et il dort avec, du bon côté de la bosse.']]], apres: 'Il y en a une autre qui bouge ! Tu veux voir ? Tu veux tirer ?',
        },
      },
      tricoteuse: {
        nom: 'La maison de l\'écharpe', sous: 'Marche dessus, elle est propre', enseigne: 'fil', fond: 0, hote: ['Mormor, qui tricote', 'v_elb_tricoteuse', 8, 4], meubles: 'fauteuil 9 3|sacs 2 4|sacs 3 4|sacs 2 6|table 11 5 2|plante 13 7',
        scene: {
          dit: ['Viens, viens, tiens-moi la laine. Les deux mains écartées. Plus. Encore. Ah, tes bras s\'arrêtent là ? Quel dommage.', 'C\'est pour un petit. Il est parti en mer il y a soixante ans, sans se couvrir. Il avait ton âge. Il manque le bout. Je le finis comment ?'],
          choix: [['Avec des franges', ['Elle en fait vingt, une par une. « Il tirait toujours dessus. Il va toutes les arracher. » Elle a l\'air très contente.', 'Elle te coupe un petit bout de laine, et le noue à ton poignet. « Toi, tu te couvres. »']], ['Ne la finis pas encore', ['Ses aiguilles s\'arrêtent. Le feu craque. Puis elle sourit, et elle reprend une pelote.', '« Tu as raison. Tant qu\'elle n\'est pas finie, c\'est qu\'il est encore en route. »']]], apres: 'Ah, te voilà. Tiens la laine. Et raconte-moi la mer, pendant que tu es là.',
        },
      },
    },
  };
})();
if (typeof module !== 'undefined') module.exports = FOYERS_VILLES;
