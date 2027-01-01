// Water Seven, la ville qui roule : la forme de chaque partie est dans js/iles/vie.js. Globale VIE_SERRE.
var VIE_SERRE = {
  zone: 'ville',
  tableau: [26, 22],
  caches: [[30, 5, 1, 'Vu tout en haut, sur la terrasse de gauche.'], [45, 5, -1, 'Vu tout en haut, sur la terrasse de droite.'], [7, 14, 1, 'Vu dans les hauteurs, tout à gauche.'], [66, 18, -1, 'Vu à mi-pente, tout à droite.'], [18, 25, 1, 'Vu au marché, près du canal de gauche.'], [53, 23, -1, 'Vu au marché, près du canal de droite.'], [10, 31, 1, 'Vu sous la terrasse des loueuses, à gauche.'], [60, 48, -1, 'Vu sur le grand quai, tout en bas.']],
  primes: [
    ['Rame Cassée', 'v_gabelou', 'Loue des bateaux qui coulent. Loue aussi la bouée.', 'Il coule LENTEMENT ! On a le temps de voir la ville ! C\'est écrit sur l\'affiche !'],
    ['Dame Marée', 'v_hune', 'Annonce de fausses grandes marées, puis vide les maisons vides.', 'L\'eau monte ! Non ? Pas encore ? Alors pourquoi tu me regardes comme ça ?'],
    ['Clou Tordu', 'v_escarbille', 'Retire un clou par bateau. Il en a dix mille. Douze bateaux ont coulé.', 'Un seul clou ! Personne ne remarque un clou ! Sauf les gens qui nagent.'],
    ['Le Masque de Trop', 'v_masque_or', 'Entre aux bals sans invitation. En sort avec l\'argenterie.', 'Ces cuillères ? C\'est mon costume. Je suis déguisé en tiroir.'],
    ['Ficelle et Fil', 'v_sigisbert', 'Vend la même corde aux deux bouts.', 'Tu as acheté ce bout-là. L\'autre bout est à quelqu\'un d\'autre. Tirez, vous verrez bien.'],
    ['Petite Écluse', 'v_ardoise', 'Ouvre les vannes la nuit. Pour faire joli, dit-elle.', 'C\'était beau, la lune dans ta cave. Avoue.'],
    ['Le Roi du Rabot', 'v_roulis', 'Rabote les portes des voisins. Elles ne ferment plus. Lui, il entre.', 'Je rends service ! Ta porte grinçait. Maintenant, elle ne grince plus. Elle ne fait plus rien, d\'ailleurs.'],
  ],
  bande: ['hache', 'pirate_recrue', 'pirate_tireur'],
  services: [
    { nom: 'Le plus petit marteau', hote: ['Copeau, apprenti du Dock Un', 'v_oignon', 55, 37], dit: 'J\'ai perdu le marteau du maître ! Le tout petit, pour les finitions. Je travaillais sur les terrasses. Il va me raboter.', chose: ['cric', 45, 11, 'Ramasser l\'outil', 'Sur le manche, treize noms gravés. Le dernier, c\'est Copeau. Il l\'a écrit tout petit.'], texte: 'Retrouve le petit marteau, là-haut, à droite de la fontaine.', merci: 'Mon nom ? Tu l\'as vu ? Je l\'ai gravé trop tôt. Le maître a dit « laisse-le ». Alors je reste.' },
    { nom: 'Le gâteau de l\'eau', hote: ['Praline, pâtissière du canal', 'v_louche', 61, 23], dit: 'Mes gâteaux à l\'eau attendent leur moule. Le Yagara l\'a pris pour un chapeau. Il l\'a laissé près du quai du bas.', chose: ['couvercle', 24, 46, 'Ramasser le moule', 'Une trace de museau, une trace de crème. Le Yagara a essayé de cuisiner.'], texte: 'Retrouve le moule à gâteau, sur le grand quai, à gauche.', merci: 'Il a goûté la pâte, ce gourmand ! Tant mieux. Quand il recrache, c\'est trop salé.' },
    { nom: 'Le journal d\'avant', hote: ['Encre, archiviste de la mairie', 'v_matinal', 14, 15], dit: 'Il me manque un journal. Celui du jour où le train de mer a roulé pour la première fois. Quelqu\'un lisait ça au marché.', chose: ['tas_journaux', 32, 24, 'Prendre le journal', 'En première page, un grand homme-poisson tape sur l\'épaule de tout le monde. Il rit, le pouce en l\'air.'], texte: 'Retrouve le journal du premier train, au marché.', merci: 'Regarde-le, ce rire. Il a donné une route à la mer, et la ville l\'a compris trop tard. Je le range tout devant.' },
    { nom: 'La voix de la sirène', hote: ['Gargouille, réparateur de gouttières', 'v_bastingue', 44, 32], dit: 'Une gouttière chante, tout là-haut. Une belle voix. Elle me réveille. Va voir ce qui est coincé dedans, veux-tu ?', chose: ['coquillage', 28, 9, 'Dégager le coquillage', 'Le vent passe dedans, et il chante. Trois notes, toujours les mêmes. On dirait un au revoir.'], texte: 'Trouve ce qui chante, tout en haut, à gauche.', merci: 'Un coquillage... Je vais mal dormir, maintenant. C\'est trop calme. Remets-le, tu veux bien ? Non, laisse. J\'irai.' },
    { nom: 'Trois planches de trop', hote: ['Charnière, qui déménage', 'v_tenaille', 8, 39], dit: 'J\'ai monté l\'armoire, et il me reste une pièce. Il n\'en reste JAMAIS. Le plan s\'est envolé vers le marché de droite.', chose: ['carte_dechiree', 57, 31, 'Ramasser le plan', 'Le plan est à l\'envers. Il y a une flèche, et le mot « haut » en bas.'], texte: 'Retrouve le plan de l\'armoire, côté droit, sous le marché.', merci: 'À l\'envers ? Ah. Donc ce n\'est pas une armoire. C\'est un lit. Très haut. Bon, je vais l\'aimer comme ça.' },
  ],
  passants: [
    { id: 'foxy', toujours: true, nom: 'Foxy, de passage', ou: [57, 26, -1], dit: 'Feh feh feh ! On joue ? Trois manches, et le perdant donne son bateau ! Non ? Son chapeau ? Son goûter ?', apres: 'J\'ai glissé ! Ça ne compte pas ! ... Tu aurais quand même pu dire que j\'ai une tête de vainqueur.' },
    { id: 'paulie', nom: 'Paulie, du Dock Un', ou: [13, 29, 1], dit: ['Chut ! Deux messieurs me cherchent. Je leur dois de l\'argent. Trois fois rien. Enfin, trois fois.', 'Ils croiront que je travaille si on se bat. Allez, mes cordes s\'ennuient.'], apres: 'Ils sont partis ? Parfait. Tu n\'aurais pas cent berrys, jusqu\'à lundi ?' },
    { id: 'v_kokoro', nom: 'Kokoro', ou: [29, 36, 1], duel: false, dit: 'Nga ga ga ! Je suis descendue de ma gare pour faire le plein. Pas le train. Moi.', apres: 'La mer est belle, aujourd\'hui. Elle l\'est toujours, d\'en dessous. Crois-moi.' },
    { id: 'aokiji', nom: 'Un grand homme allongé', ou: [5, 46, 1], duel: false, dit: 'Je faisais du vélo. Sur l\'eau. C\'est long. Ne dis à personne que tu m\'as vu, ça me forcerait à me lever.', apres: 'Zzz... Le monde tourne bien tout seul. Enfin, mal. Mais tout seul.' },
    { id: 'v_zambai', nom: 'Zambai, de la Franky Family', ou: [52, 40, -1], duel: ['hache', 'hache'], dit: 'Le grand frère dit qu\'un homme se reconnaît à sa pose. J\'ai appris la pose. Il me reste à apprendre à gagner.', apres: 'J\'ai perdu, mais t\'as vu la pose ? T\'as vu, hein ?' },
  ],
  place: {
    ou: [43, 14],
    decors: { marche: [['etal', 1, 0], ['caisses', 2, 0], ['tonneau', 6, 0], ['caisses', 7, 0]], musique: [['tambour', 1, 1]], lutte: [['tonneau', 1, 0], ['tonneau', 7, 0]], conte: [['lanterne_rue', 7, 0]], soupe: [['chaudron', 3, 0], ['tabouret', 6, 1], ['tabouret', 7, 0]] },
    marche: ['Cale, marchand flottant', 'v_vannier', 'Ma boutique est un bateau. Mon bateau est une boutique. Dépêche-toi, elle dérive.'],
    musique: [['Gondole, chanteuse', 'v_trait', 'Chaque canal a sa note. Le grand chante faux. On l\'aime quand même.'], ['Écho, accordéoniste', 'v_brouillon', 'La pluie fait le rythme. Ici, il y a toujours du rythme.'], ['Sifflotin, qui suit', 'v_carotte', 'Moi, je siffle. C\'est gratuit, et on peut le faire en courant.']],
    lutte: ['Mât-de-Fer, scieur', 'v_brique', 'Au Dock, on règle ça en portant des poutres. Mais j\'ai fini les poutres. Alors on va se pousser.', 'Tu m\'as fait reculer de trois planches. TROIS. Personne ne m\'avait jamais fait reculer d\'une.', ['hache']],
    conte: ['Marée Basse, ancienne éclusière', 'v_couvee', [
      'Chaque année, l\'eau monte un peu plus. Alors on construit au-dessus. Sous tes pieds, il y a une ville. Et sous la ville, une autre.',
      'Un jour, un homme a dit : « On ira sur la mer en train. » Tout le monde a ri. Il a ri aussi, et il l\'a fait.',
      'Cinq charpentiers sur un même bateau. L\'un tenait un pigeon. On n\'a jamais su lequel des deux commandait.'], ['Flaque, qui écoute', 'v_contrebasse', 'Moi, un jour, je ferai un train qui va SOUS la mer. J\'ai déjà le sifflet.']],
    soupe: ['Bouillon, patronne de barque', 'v_goupille', 'Bouillon de poisson à nageoire double ! Ça tient au corps, même quand ça tangue. Un bol pour tout l\'équipage ?', 'Un bol par équipage. Ma barque est petite, et vous êtes lourds.'],
  },
  bavards: ['guide', 'apprenti'],
  rumeurs: ['Un charpentier parle à son pigeon. Le pigeon répond. Le charpentier, lui, ne dit rien.', 'Les égouts seraient pleins de trésors. Ils sont surtout pleins d\'égouts.', 'On a vu un homme en slip poser sur un toit. Il a attendu qu\'on applaudisse. On a applaudi.', 'Une gare, en pleine mer, et une petite fille avec un lapin qui n\'est pas un lapin. Elle fait payer les devinettes.', 'Le maire cache une petite bête dans sa poche. Il dit que c\'est un conseiller. Il l\'écoute plus que les autres.', 'Trois bateaux ont été réparés hier. Un seul était cassé.', 'Le train de mer roule même la nuit de la grande marée. Une seule fois, il l\'a fait. On en parle encore.'],
  secrets: {
    panda: [69, 45],
    fixes: [{ chose: ['wagon_jouet', 6, 37, 'Pousser le petit train'], titre: 'Un jouet sur le rebord', dit: ['Un train taillé au couteau, avec ses rails. Dessous, trois prénoms, et « Atelier de Tom ».', 'Il roule encore. Il va jusqu\'au bord, et il s\'arrête pile.'] }],
    volages: [
      { qui: ['Un oiseau très bien élevé', 'b_mouette', 68, 40, -1], dit: 'Il te regarde de travers. Il porte une toute petite cravate. Il n\'a pas d\'homme sur l\'épaule, et ça a l\'air de lui manquer.' },
      { chose: ['masque_blanc', 45, 10, 'Ramasser le masque'], titre: 'Un masque abandonné', dit: 'Un masque de bal, tout blanc. À l\'intérieur, une odeur de maquillage, et quatre petits trous, comme pour des cornes. Quelqu\'un est parti vite.' },
      { chose: ['barque', 66, 30, 'Écouter la barque'], titre: 'Une petite barque', dit: ['Une vieille barque, bien réparée. En posant la main dessus, tu as l\'impression qu\'on te dit « merci ».', 'Il n\'y a personne. Un charpentier passe et dit : « Ça arrive, quand on les aime. »'] },
    ],
  },
  affaire: {
    nom: 'Les plans du navire',
    pas: [
      { gens: ['Maîtresse Étrave, constructrice', 'v_douelle', 39, 24, -1], texte: 'Écoute Maîtresse Étrave, au marché du centre.', dit: ['On m\'a volé les plans de ma vie ! Un navire qui glisse sous la pluie. Dix ans de dessins, un trou dans la vitre, et plus rien.', 'Sud passe devant chez moi chaque matin. Les factrices voient tout. Demande-lui.'], apres: 'La coque est commencée. Viens la voir l\'an prochain. Ou écoute : elle chante déjà.' },
      { qui: 'facteur', texte: 'Demande à Sud, la factrice, ce qu\'elle a vu.', dit: ['Un type avec un rouleau sous le bras, oui ! Il portait un masque, mais pas le bon : le carnaval, c\'est le mois prochain.', 'Un masque tout neuf. C\'est Grimace qui les fait. Elle se souvient de toutes les têtes.'] },
      { qui: 'foyer_masques', texte: 'Demande à Grimace, la faiseuse de masques, à qui elle l\'a vendu.', dit: ['Le nez long, vernis bleu ? Un client sans goût. Il a payé en jetons de chantier, et il a laissé ce reçu.', '« Dock abandonné, caisse numéro sept. » Et il a demandé si ça flottait, un masque. Si ça FLOTTAIT !'] },
      { chose: ['tas_planches', 62, 45, 'Soulever les planches', 'La caisse numéro sept', { l: 2 }], texte: 'Cherche la caisse numéro sept, en bas, sur le grand quai, à droite.', dit: ['Sous les planches, des plans. Dix, vingt, cinquante plans volés. Et des copies, très mal faites.', 'Sur la dernière : « Vendre à l\'acheteur ce soir, près du canal. Ne pas dire qu\'il manque le mât. »'] },
    ],
    chef: { nom: 'Le Copieur', id: 'v_reporter', ou: [30, 45], sens: 1, troupe: ['arbalete', 'hache', 'hache'], noms: ['Le Copieur', 'Son calque', 'Son buvard'], texte: 'Attends le voleur au bord du canal, en bas de la grande rue.', dit: ['Voler ? J\'améliore ! Sur ma copie, il y a DEUX ancres, et pas de porte. C\'est plus solide, sans porte.', 'Tu ne comprends rien à l\'art. Mon calque et mon buvard vont t\'expliquer.'] },
    fin: { texte: 'Les plans sont sauvés. Rapporte-les à Maîtresse Étrave, au marché.', dit: ['Ils sont tous là. Même mes gribouillis. Même celui avec le chat.', 'Un bateau, ça commence par quelqu\'un qui y croit. Tu es la deuxième personne. Tiens, c\'est la prime du chantier.'] },
    bilan: 'Cinquante plans rendus, et un navire qui attend la pluie.',
    retour: { ou: [19, 18], dit: 'J\'ai changé ! Maintenant, je copie des copies. Techniquement, personne n\'est volé.' },
  },
  souvenir: {
    qui: ['Un adjoint d\'Iceburg', 'v_soufflet', 41, 15], affiches: [[24, 14], [42, 18], [34, 36]],
    dit: ['Monsieur le maire a tout noté. Les chats, les lettres, les plans, le marteau. Il dit que la ville te doit un mât.', 'Un mât, c\'est encombrant. Il t\'envoie plutôt de quoi en acheter un. Et ceci : « Reviens quand tu veux, ton quai est réservé. »'],
    apres: 'On a donné ton nom à un petit pont. Il fuit un peu. Il paraît que ça te va bien.',
  },
};
if (typeof module !== 'undefined') module.exports = VIE_SERRE;
