// Shells Town : habitants, objets, dialogues et quetes. Morgan, Helmeppo, Rika, Coby et le prisonnier viennent du manga ; les paroles, et les autres habitants, sont de nous. Moteur : js/recit.js ; plans : ancres_zones.js.
// Une scene est une liste de variantes : la premiere dont les conditions `si` sont vraies est jouee. dit : pages ; puis : effets ; choix : reponses.
var ANCRES = (function (ZONES) {
  'use strict';

  // Le prisonnier est Zoro. S'il est deja du voyage, c'est Johnny, son ancien compagnon de chasse, qu'on a pris a sa place. zoro_croix : c'etait bien lui, meme une fois a bord.
  const ZORO_DEJA_LA = ['avec:zoro', '!zoro_croix'], ZORO_AU_POTEAU = [['!avec:zoro', 'zoro_croix']], PRET = ['ririka_vue', 'rika_vue', 'boulette', 'helmeppo_frappe', 'sabres_pris', 'sac:sabres'], AVANT = '!ile:ancres';
  const gens = {
    orsine: { nom: 'Orsine, maîtresse du port', id: 'v_orsine' }, mahaut: { nom: 'Mahaut', id: 'v_mahaut' }, bastingue: { nom: 'Bastingue', id: 'v_bastingue' }, varlope: { nom: 'Varlope, charpentier', id: 'v_varlope' }, ririka: { nom: 'Ririka, patronne du Food Foo', id: 'v_ririka' }, rika: { nom: 'Rika', id: 'v_rika' }, coby: { nom: 'Coby', id: 'coby' }, coby_quai: { nom: 'Coby', id: 'coby' }, coby_cour: { nom: 'Coby', id: 'coby' }, helmeppo: { nom: 'Helmeppo', id: 'helmeppo' }, escorte: { nom: 'Un soldat mal à l\'aise', id: 'marine_recrue' }, sentinelle: { nom: 'La sentinelle', id: 'marine_sabreur' }, captif: { nom: 'Le prisonnier', id: 'v_captif', masque: { si: ZORO_DEJA_LA, nom: 'Johnny, chasseur de primes', id: 'v_johnny' } }, perle: { nom: 'Perle', id: 'v_perle' },
    zoe: { nom: 'Zoé', id: 'v_zoe' }, lou: { nom: 'Lou', id: 'v_lou' }, milo: { nom: 'Milo', id: 'v_milo' }, pepin: { nom: 'Pépin', id: 'v_pepin' }, armand: { nom: 'Armand', id: 'v_armand' }, caboche: { nom: 'Père Caboche', id: 'v_caboche' }, tanguy: { nom: 'Tanguy', id: 'v_tanguy' }, gros_louis: { nom: 'Gros-Louis', id: 'v_docker' }, habitue: { nom: 'Un docker', id: 'v_docker' }, nine: { nom: 'Nine', id: 'v_lavandiere' },
    perrin: { nom: 'Perrin, recrue de la Marine', id: 'marine_recrue' }, perrin_attable: { nom: 'Perrin, goûteur de soupe', id: 'marine_recrue' }, planton: { nom: 'Un planton', id: 'marine_recrue' }, garde_vigie: { nom: 'Un garde', id: 'marine_recrue' }, G1: { nom: 'Capitaine Morgan', id: 'morgan' }, embauche: { nom: 'Des bras à louer', id: 'hache' },
  };
  const objets = {
    pierre: { nom: 'Pierre-cap', texte: 'Elle tire doucement vers le large, comme un chien sur sa laisse.' },
    veillecap: { nom: 'Veille-cap', texte: 'Une ardoise bleue et une plume de cuivre. Elle montre ce qui se cache, pas le nord.', garde: true },
    boulette_riz: { nom: 'Boulette de riz de Rika', texte: 'Un peu ronde, très tassée, et sucrée. Elle a mis tout son cœur à la rater.' },
    sabres: { nom: 'Les sabres du prisonnier', texte: 'Confisqués par Helmeppo. Le fourreau blanc est entretenu avec beaucoup plus de soin que les autres.' },
    soupe: { nom: 'Soupe du Food Foo', texte: 'Poisson, poireau, et quelque chose qui croustille.' },
    ancre: { nom: 'Ancre des Bastingue', texte: 'Petite, lourde, et gravée de six prénoms.' },
    plume: { nom: 'Plume accordée', texte: 'Une plume de cuivre qui pointe toujours le même endroit du large.', garde: true },
  };

  const oui = (nom, plus) => ({ nom, ...plus });
  // La Corniche se traverse une fois a pied ; ensuite, l'histoire coupe d'un lieu a l'autre, comme un film. Rien n'oblige a la suivre.
  const AU_PORT = { zone: 'village', x: 25, y: 16 }, A_LA_BASE = { zone: 'vigie', x: 4, y: 11 }, AU_PONTON = { zone: 'village', x: 21, y: 17 };
  const donner = (faits) => [['La lui donner, puis suivre Helmeppo jusqu\'au port', [{ aller: AU_PORT }]], ['La lui donner, et rester dans la cour', []]].map(([nom, suite]) => oui(nom, { puis: [{ rend: 'boulette_riz' }, { fait: faits }, { gain: { xp: 40 } }, { scene: 'shells_boulette' }, ...suite] }));
  const scenes = {
    // --- l'arrivee : se joue toute seule en posant le pied sur le ponton --------------
    arrivee: [
      { si: ['!arrive'], dit: ['Coby saute sur le quai et manque de tomber à l\'eau. Derrière lui, les gens passent vite, les yeux baissés.', { qui: 'coby', texte: 'Je vais attendre un peu avant d\'aller me présenter. Juste un peu. Le temps que mes genoux s\'arrêtent.' }, { choeur: 'shells_tours' }], puis: [{ fait: 'arrive' }] },
    ],
    // --- le port ------------------------------------------------------------------
    orsine: [
      { si: ['ile:ancres', '!orsine_fin'], signe: '?', dit: ['Plus de taxe de quai, plus de taxe de vent, plus de taxe de sourire. Je ne sais plus quoi écrire dans mon registre.', 'Le port se cotise pour te remercier. Ce n\'est pas lourd, mais c\'est de bon cœur.'], puis: [{ fait: 'orsine_fin' }, { gain: { ecus: 60, planches: 3 } }] },
      { si: ['orsine_fin'], dit: ['Reviens quand tu veux, {capitaine}. Il y aura toujours un anneau libre au ponton.'] },
      { si: ['!orsine_vue'], signe: '!', dit: ['Bienvenue à Shells Town. Taxe de quai, taxe de vent, taxe de sourire : le tout va au capitaine Mor... à la base.', 'Un conseil gratuit, il n\'en reste pas beaucoup : baisse la tête, et ne dis aucun nom à voix haute.', 'Si tu cherches des nouvelles, va manger au Food Foo. Ririka en sait plus long qu\'elle n\'en dit. Sa petite, elle, en dit plus long qu\'elle ne devrait.'], puis: [{ fait: 'orsine_vue' }] },
      { si: ['boulette', '!helmeppo_frappe'], dit: ['Il est là. Le fils. Regarde tes chaussures et prie pour qu\'il s\'ennuie.'] },
      { si: ['helmeppo_frappe'], dit: ['Tu l\'as frappé. Lui. En plein jour. Je n\'ai rien vu, et j\'ai adoré ne rien voir.'] },
      { dit: ['La base, c\'est tout au bout de la Corniche, à l\'est. On n\'y va pas. On y est emmené.'] },
    ],
    bastingue: [
      { si: ['sac:ancre'], signe: '?', dit: ['Sacrebleu de bouillabaisse. C\'est elle !', 'Six générations de Bastingue ont jeté cette ancre. Moi, je l\'ai jetée sans la corde.', { si: ['!feux'], texte: 'Écoute, je te dois bien ça : mon grand-père disait que dans la Gorge, deux feux ouvrent la pierre. Il disait aussi que les crevettes parlent, alors je ne promets rien.' }, { si: ['feux'], texte: 'Et la pierre aux deux feux, c\'est toi qui l\'as ouverte ? Mon grand-père en parlait. Il disait aussi que les crevettes parlent. Je leur dois des excuses.' }], puis: [{ rend: 'ancre' }, { fait: 'ancre_rendue' }, { gain: { ecus: 45, planches: 2 } }] },
      { si: ['ancre_rendue', '!septieme'], signe: '?', dit: ['Approche. Je l\'ai regardée toute la nuit, cette ancre. Elle s\'ennuie déjà. C\'est fait pour voir du pays, pas pour caler ma porte.', 'Il restait la place d\'un septième prénom. J\'ai gravé le tien. Il y a une faute, je n\'avais pas mes lunettes.', 'Emporte-la à ton bord, {capitaine}. Et cette fois, attache-la.'], puis: [{ fait: 'septieme' }, { piece: 'ancres' }] },
      { si: ['!bastingue_vu'], signe: '!', dit: ['Chut. Ça mord.', '... Non. Ça ne mord jamais. C\'est l\'heure où je pense à l\'ancre de famille, que j\'ai jetée à l\'eau sans l\'attacher.', 'Si tu la vois échouée quelque part, rapporte-la moi. Et ne le raconte pas à la taverne. Ils le savent déjà.'], puis: [{ fait: 'bastingue_vu' }] },
      { si: ['!ancre_rendue'], dit: ['Une petite ancre gravée. Le courant porte vers la plage, sous la Corniche. Moi, j\'ai le dos en compote.'] },
      { si: ['feux'], dit: ['La pierre s\'est ouverte ? Alors pour les crevettes aussi, il disait vrai. Ça me gâche un peu l\'apéritif.'] },
      { dit: ['Deux feux, dans la Gorge, de chaque côté d\'une porte. Il faudrait quelqu\'un qui sache faire partir une flamme là où il n\'y en a plus.'] },
    ],
    varlope: [
      { si: ['!varlope_vu'], signe: '!', dit: ['Belle coque. Un peu petite. Un peu percée. Un peu... tu as vraiment traversé la tempête là-dessus ?', 'Rapporte-moi du bois et je la renforce. Tiens, trois planches pour commencer. La première dose est gratuite.'], puis: [{ fait: 'varlope_vu' }, { gain: { planches: 3 } }], choix: [oui('Voir le chantier', { puis: [{ ecran: 'chantier' }] })] },
      { dit: ['Le bois ne ment jamais. Les marins, si. Qu\'est-ce qu\'on lui fait, à ta coque ?'], choix: [oui('Voir le chantier', { puis: [{ ecran: 'chantier' }] })] },
    ],
    perle: [
      { si: ['!perle_vu'], signe: '!', dit: ['Oranges, piments, et une pomme que je garde pour la décoration. Goûte, c\'est pour la maison !', { qui: 'luffy', texte: 'Il y avait une pomme ?' }, 'Un conseil gratuit avec ça : les patrouilles de la Corniche ne regardent jamais derrière elles. Celui qui arrive dans leur dos commence avec l\'avantage.'], puis: [{ fait: 'perle_vu' }, { gain: { xp: 25 } }] },
      { si: ['ile:ancres'], dit: ['Depuis que Morgan est aux fers, les gens rachètent des fruits. J\'ai commandé une deuxième pomme.'] },
      { dit: ['Le fils du capitaine se sert à l\'étal et paie en grimaces. J\'en ai un plein tiroir.'] },
    ],
    nine: [
      { si: ['cachecache', '!cachecache_fini'], dit: ['Si tu cherches des enfants, moi je n\'ai rien vu. Et surtout pas quelqu\'un derrière une maison.'] },
      { dit: ['Le vent tourne en rond depuis des mois. Pour le linge, c\'est parfait. Pour le moral, moins.'] },
    ],
    gros_louis: [
      { si: ['ile:ancres'], dit: ['La planche ? Je la porte depuis ce matin. Personne ne m\'a dit où la poser, et maintenant on s\'est attachés.'] },
      { dit: ['On m\'a pris pour hisser la statue. Le capitaine Morgan, en pierre, grandeur nature et demie. Celui qui la penche est fusillé. Alors je porte cette planche, très droit.'] },
    ],
    planton: [
      { dit: ['Circulez, y a rien à voir ! Enfin si, il y a une ancre. Elle est même très grosse. Mais circulez.', 'Moi, je voulais protéger les gens. On m\'a donné un carnet pour noter ceux qui ne saluent pas assez bas.'] },
    ],
    lianes: [
      { si: ['secret_lianes'], titre: 'Derrière les lianes', dit: ['Un boyau s\'enfonce dans la falaise. Au bout, une lueur bleue.'], choix: [oui('Se glisser dedans', { puis: [{ aller: { zone: 'gorge', x: 1, y: 12 } }] })] },
      { si: ['don:flair'], titre: 'Un rideau de lianes', dit: ['Les feuilles bougent. Il n\'y a pourtant pas de vent. Quelqu\'un à bord l\'a remarqué tout de suite.'], choix: [oui('Écarter les lianes', { puis: [{ fait: 'secret_lianes' }, { aller: { zone: 'gorge', x: 1, y: 12 } }] })] },
      { titre: 'Un rideau de lianes', dit: ['Épais, vert, plein de fourmis. Rien d\'intéressant. Vraiment rien.'] },
    ],
    ancre_place: [{ titre: 'L\'ancre du port', dit: ['Elle fait quatre fois ta taille. Une plaque toute neuve : « Don du capitaine Morgan ». Dessous, on devine l\'ancienne : elle était déjà là il y a cent ans.'] }],
    panneau_village: [{ titre: 'Panneau', dit: ['Est : la Corniche, la Gorge aux Ancres, la base. Dessous : « Il est interdit de lire ce panneau sans saluer. Ordre du capitaine Morgan. »'] }],

    // --- la terrasse ------------------------------------------------------------------
    zoe: [
      { si: ['lou', 'milo', 'pepin', '!cachecache_fini'], signe: '?', dit: ['Tous les trois ? Même Pépin ? D\'habitude, il reste des heures sous son seau.', 'Bon. Une promesse, c\'est une promesse. Tu vois les lianes, sur la petite plage, à l\'ouest ? Il y a un trou derrière. Ça va jusque dans la Gorge.', 'Papa dit que c\'est dangereux. C\'est pour ça que c\'est bien.'], puis: [{ fait: ['cachecache_fini', 'secret_lianes'] }, { gain: { xp: 40, ecus: 20 } }] },
      { si: ['cachecache_fini'], dit: ['On rejoue ? Non ? Les adultes, ça tient jamais longtemps.'] },
      { si: ['cachecache'], dit: ['Trois à trouver : Lou, Milo et Pépin. Un derrière la taverne, un derrière chez nous, et un sous un seau. Oh. J\'ai peut-être trop aidé.'] },
      { signe: '!', dit: ['Quatre-vingt-dix-huit, quatre-vingt-dix-neuf, cent ! J\'arrive !', '... Ils sont trois et je suis toute seule. Tu les trouves avec moi ? Si tu gagnes, je te dis un secret. Un vrai.'], choix: [oui('Jouer', { dit: ['Interdit de regarder les ombres. C\'est tricher. Enfin, un peu.'], puis: [{ fait: 'cachecache' }] })] },
    ],
    lou: [{ dit: ['Oh non. C\'est à cause de mes cheveux, hein ? Ils dépassent toujours.', 'Ririka me laisse finir les fonds de tarte quand je me cache ici. Ne le dis pas à Zoé. Bon, je rentre.'], puis: [{ fait: 'lou' }, { son: 'recrue' }] }],
    milo: [{ dit: ['Trouvé ! Tu marches fort. Je t\'ai entendu depuis l\'escalier.', { si: ['!ile:ancres'], texte: 'D\'ici, on voit la cour de la base. Il y a un monsieur attaché. Il ne bouge jamais, mais il n\'a pas l\'air mort.' }, { si: ['ile:ancres'], texte: 'D\'ici, on voit la cour de la base. Les soldats jouent au ballon autour du poteau. Avant, ils n\'avaient pas le droit de courir.' }], puis: [{ fait: 'milo' }, { son: 'recrue' }] }],
    pepin: [{ dit: ['Je suis un seau.', { qui: 'nami', texte: 'Un seau avec des chaussures.' }, 'Un seau avec des chaussures. C\'est très courant. ... D\'accord, j\'ai perdu.'], puis: [{ fait: 'pepin' }, { son: 'recrue' }] }],
    enfants: [{ dit: ['On sait que tu as triché, mais on ne sait pas comment.'] }],

    // --- chez les gens --------------------------------------------------------------------
    mahaut: [
      { si: ['!mahaut_vue'], signe: '!', dit: ['Essuie tes pieds. ... Ah, un capitaine. Ça ne dispense pas d\'essuyer ses pieds.', 'Tu veux aller loin ? Alors écoute : passé un certain point, les boussoles tournent en rond. Moi, j\'ai traversé quarante fois. Avec ça.', 'Un veille-cap. Une ardoise, une plume de cuivre. Il ne montre pas le nord : il montre ce qu\'une île cache. Tu la fouilles, il s\'accorde, et il te mène au reste.', { qui: 'nami', texte: 'Il me faut cet objet. Pour le navire, je veux dire.' }, 'Sauf que sa pierre est morte. Il m\'en faut une neuve, de la Gorge aux Ancres. Suis la Corniche, à l\'est. L\'entrée est derrière un éboulis.', 'Rapporte-la et il est à toi. Mes genoux ne me portent même plus jusqu\'à la taverne.'], puis: [{ fait: ['mahaut_vue', 'mahaut_saluee'] }] },
      { si: ['sac:pierre'], signe: '?', dit: [{ si: ['!mahaut_saluee'], texte: 'Essuie tes pieds. ... Attends. Ce que tu as dans la poche, là. Ça tire, hein ? C\'est une pierre-cap. J\'en cherche une depuis trois hivers.' }, { si: ['!mahaut_saluee'], texte: 'C\'est pour ceci : un veille-cap. Il ne montre pas le nord, il montre ce qu\'une île cache. Le mien dort, sa pierre est morte.' }, 'Donne. ... Oh, celle-là est vivante. Elle tire vers la terre, tu sens ?', 'Un tour, deux tours. Voilà. La plume frémit : elle a déjà choisi.', 'Il est à toi, {capitaine}. Souviens-toi : plus tu connais une île, mieux il voit ce qui te manque. Le monde se montre à ceux qui le regardent.'], puis: [{ rend: 'pierre' }, { sac: 'veillecap' }, { fait: 'veillecap' }, { gain: { xp: 60 } }] },
      { si: ['sac:plume', '!plume_dite'], signe: '?', dit: ['Fais voir cette plume... Où l\'as-tu trouvée ?', 'C\'est la mienne. Une plume accordée pointe un seul endroit, toute sa vie. J\'y ai laissé un phare, un ami et ma meilleure casserole.', 'Garde-la. Mais regarde ta carte : il y a une île de plus, maintenant.'], puis: [{ fait: 'plume_dite' }, { ouvre: 'veilleurs' }, { gain: { xp: 60 } }] },
      { si: ['plume_dite', 'ile:veilleurs', '!casserole'], signe: '?', dit: ['Tu sens la fumée de phare. Tu y es allé ! Et tu as... oh.', 'Ma casserole. Ils ne l\'ont même pas récurée, ces pillards. Aucune éducation.', 'On était deux à veiller, là-bas. Ysaure à la flamme, moi à la carte. Si tu la croises un jour, dis-lui que c\'est moi qui avais raison, pour la soupe.'], puis: [{ fait: 'casserole' }, { gain: { ecus: 150, planches: 4, xp: 80 } }] },
      { si: ['casserole'], dit: ['La soupe a enfin le bon goût. Un goût de cuivre, de sel et de mauvaise foi.'] },
      { si: ['plume_dite'], dit: ['Si tu passes sur l\'îlot, regarde sous l\'évier du phare. Une casserole en cuivre. Elle me manque plus que le phare.'] },
      { si: ['veillecap', '!ile:ancres'], dit: ['Ce Morgan, je l\'ai connu simple soldat. Il disait toujours « un jour ». Méfie-toi des gens qui disent « un jour ».'] },
      { si: ['veillecap'], dit: ['Quarante traversées, et je n\'ai jamais vu deux fois la même mer. Toi non plus, tu verras.'] },
      { dit: ['Une pierre de la Gorge, grosse comme le poing. Tu la reconnaîtras : c\'est elle qui t\'attrapera.'] },
    ],
    instruments: [{ titre: 'Instruments de navigation', dit: ['Des cadrans, des sabliers, une longue-vue sans lentille. Tout est usé au même endroit : là où l\'on pose le pouce.'] }],
    tanguy: [
      { si: ['cachecache_fini'], dit: ['Ils t\'ont parlé des lianes, pas vrai ? Je fais semblant de ne pas savoir. C\'est plus simple pour tout le monde.'] },
      { dit: ['Quatre enfants, un lit de libre en moins et une soupe en plus chaque soir. Si tu les croises, dis-leur que c\'est prêt. Ils ne t\'écouteront pas.', 'Leur mère est au large depuis la grande tempête. Elle reviendra. Elle a oublié ses bottes.'] },
    ],

    // --- la taverne ---------------------------------------------------------------------------
    ririka: [
      { si: ['ile:ancres', '!ririka_fin'], signe: '?', dit: ['Aujourd\'hui, personne ne paie. Les soldats non plus. Ils se sont excusés un par un, il y a la queue jusqu\'au quai.', 'Mange, {capitaine}. Mange pour les neuf jours où quelqu\'un ne mangeait pas.', { qui: 'rika', texte: 'Et c\'est moi qui ai fait le dessert ! Des boulettes de riz ! Au SUCRE !' }], puis: [{ fait: 'ririka_fin' }, { paie: 2 }], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['!ririka_vue'], signe: '!', dit: ['Assieds-toi. Et parle bas, les murs ont des galons.', 'Le capitaine Morgan prend la moitié de ce qu\'on gagne, puis la moitié de ce qui reste. Celui qui se plaint finit au poteau. Celui qui demande pourquoi aussi.', 'Il y a un prisonnier, là-haut, dans la cour. Le chien du fils Morgan allait mordre ma Rika. Cet homme s\'est mis devant elle. Il l\'a payé de sa liberté.', 'Et Rika... Rika ? Où est-elle ? Mon riz ! Elle a pris le riz ! Elle est partie lui porter à manger à la BASE ! Rattrape-la, je t\'en prie. Par la Corniche, à l\'est !'], puis: [{ fait: 'ririka_vue' }] },
      { si: ['perrin_vu', '!soupe_donnee', '!sac:soupe', '!passage_libre'], signe: '!', dit: ['Le petit du barrage ? Trois jours qu\'il n\'a rien avalé. Là-haut, on mange selon son grade. Lui, il n\'en a pas.', 'Tiens, une soupe. Porte-la-lui avant qu\'elle refroidisse. Et rapporte le bol !'], puis: [{ sac: 'soupe' }] },
      { si: ['sac:soupe'], dit: ['Elle refroidit, elle refroidit !'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['!rika_vue', AVANT], dit: ['Rika est partie vers la base, avec mon riz et son courage. Le riz, je m\'en remettrai. Ramène-la-moi.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['helmeppo_frappe', AVANT], dit: ['Toute la ville parle de ton poing. À voix basse, mais toute la ville. Dépêche-toi : là-haut, ils préparent les fusils.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { dit: ['Qu\'est-ce que je te sers ? Il y a de la soupe. Ou alors, de la soupe. Les bras à louer sont au fond, les contrats au mur.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
    ],
    embauche: [{ dit: ['On ne demande pas grand-chose : un hamac, un repas, et un capitaine qui sait où il va.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] }],
    contrats: [{ titre: 'Le tableau des contrats', dit: ['Des petits papiers cloués les uns sur les autres. Certains ont l\'air sérieux.'], choix: [oui('Lire les contrats', { puis: [{ ecran: 'taverne' }] })] }],
    affiches: [{ titre: 'Avis placardés', dit: ['« Perdu : une boussole. Trouvée : elle tourne. » « Cours de chant, à n\'importe quelle heure, Armand. » « Cherche voisins sourds. »'] }],
    caboche: [
      { si: ['bastingue_vu', '!ancre_prise'], dit: ['Bastingue t\'a parlé de son ancre ? Il l\'a jetée sans corde devant tout le port. On a applaudi.', 'Elle a dû finir sur la plage, sous la Corniche. Là où il y a des ronces, il y a aussi un vieux coffre. Mais je n\'ai rien dit.'] },
      { si: ['ile:ancres'], dit: ['Un tyran de moins, une histoire de plus. Dans dix ans, je dirai que c\'était moi.'] },
      { dit: ['De mon temps, la mer était plus mouillée. ... Quoi ? C\'est vrai.', 'La Gorge ? On y a jeté des ancres pendant cent ans, et la roche les a gardées. Tout ce qui est en fer finit là-bas. Surveille tes boucles de ceinture.'] },
    ],
    habitue: [{ dit: ['Caboche raconte la même histoire tous les soirs. Je viens pour les variantes.'] }],
    armand: [
      { si: ['!armand_vu'], dit: ['Une valse pour ceux qui arrivent. Une valse pour ceux qui partent. En ce moment, je joue surtout la première.', { qui: 'prince', texte: 'Un peu de musique, une bonne cuisine... Il ne manque que des dames.' }], puis: [{ fait: 'armand_vu' }, { gain: { xp: 15 } }] },
      { si: ['ile:ancres'], dit: ['Enfin ! Je vais pouvoir jouer celle qui était interdite. Elle est très gaie. C\'est pour ça qu\'elle était interdite.'] },
      { dit: ['Chut. Le pont arrive. ... Non, l\'autre pont. Celui de la chanson.'] },
    ],

    perrin_attable: [{ dit: ['Celle d\'hier manquait de sel. Celle d\'aujourd\'hui manque de poireau. J\'ai rendez-vous avec celle de demain.', 'C\'est un métier, capitaine. Un vrai.'] }],

    // --- la corniche ------------------------------------------------------------------------------
    perrin: [
      { si: ['sac:soupe', '!passage_libre'], signe: '?', dit: ['Halte ! Personne ne... C\'est de la soupe ?', 'Avec du poireau ? C\'est... c\'est sûrement une ruse. Une ruse très chaude.', '... Voilà ce qu\'on va faire. Je vais regarder la mer pendant une minute. Une longue minute. La barrière, elle s\'ouvre toute seule, parfois.'], puis: [{ rend: 'soupe' }, { fait: ['soupe_donnee', 'passage_libre', 'perrin_vu'] }, { gain: { xp: 40 } }] },
      { si: ['ile:ancres', '!passage_libre'], signe: '!', dit: ['Halte ! La Corniche est...', 'Ah non. Le capitaine Morgan est en cellule. Personne n\'a pensé à me prévenir. On m\'oublie souvent.', 'Bon. Alors passez. Mais essuyez vos bottes, je viens de balayer.'], puis: [{ fait: ['perrin_vu', 'passage_libre'] }] },
      { si: ['!passage_libre'], signe: '!', dit: ['Halte ! La Corniche est fermée. Ordre du capitaine Morgan.', '*grrrmmbl*', 'Ce n\'était pas moi. C\'était... la falaise.'], puis: [{ fait: 'perrin_vu' }], choix: [
        oui('Baratiner', { si: ['don:ruse'], dit: ['Une inspection surprise ? Du quartier général ? Pourquoi personne ne me dit jamais rien !', 'Passez, passez. Vous direz au quartier général que je garde très bien.'], puis: [{ fait: ['passage_libre', 'bluff'] }, { gain: { xp: 25 } }] }),
        oui('Passer en force', { puis: [{ combat: 'barrage' }] }),
        oui('Revenir plus tard', {}),
      ] },
      { si: ['sac:soupe'], signe: '?', dit: [{ si: ['force'], texte: 'Tu m\'as mis par terre, et maintenant tu m\'apportes de la soupe ?' }, { si: ['!force', 'bluff'], texte: 'De la soupe ? Pendant une inspection ? ... Vous n\'êtes pas du quartier général, hein ?' }, { si: ['!force', '!bluff'], texte: 'C\'est pour moi ? Tout le bol ?' }, 'Avec du poireau. ... Merci. Je ne le mettrai pas dans mon rapport.'], puis: [{ rend: 'soupe' }, { fait: ['soupe_donnee', 'perrin_vu'] }, { gain: { xp: 40 } }] },
      { si: ['ile:ancres', 'avec:marine_recrue'], signe: '?', dit: ['Dis, {capitaine}... Tu as déjà quelqu\'un de la Marine à bord. Je l\'ai vu manger. Trois fois.', 'Moi aussi, j\'ai trouvé. Ririka cherche quelqu\'un pour goûter la soupe. Tous les jours !'], choix: [oui('Lui souhaiter bon appétit', { dit: ['Tiens, c\'est ma solde. Là où je vais, le dessert est compris.'], puis: [{ fait: ['perrin_parti', 'perrin_goute'] }, { gain: { ecus: 45, planches: 2 } }] })] },
      { si: ['ile:ancres', 'soupe_donnee'], signe: '?', dit: ['Tout le monde fête ça, là-haut. À moi, on a dit : « Garde la barrière. » Il n\'y a même plus de barrière.', 'Dis, {capitaine}... Sur ton bateau, on mange tous les jours ?'], choix: [oui('Tous les jours. Monte à bord.', { dit: ['Tous les jours ! Je prends mon sac. Enfin, je n\'ai pas de sac. Je prends ma casquette !'], puis: [{ fait: 'perrin_parti' }, { recrue: 'marine_recrue', niveau: 4 }] })] },
      { si: ['ile:ancres'], dit: ['Le capitaine est aux fers. Moi, je garde. Je ne sais plus quoi, mais je garde.'], choix: [oui('Lui payer un repas', { dit: ['Sans rancune ? Vraiment ? Alors je viens avec vous. De toute façon, j\'ai oublié ce que je gardais.'], puis: [{ fait: 'perrin_parti' }, { recrue: 'marine_recrue', niveau: 3 }] })] },
      { si: ['soupe_donnee'], dit: ['Je ne t\'ai pas vu passer. Je n\'ai vu personne. J\'ai vu une mouette, à la rigueur.'] },
      { si: ['force'], dit: ['Aïe. ... Au rapport, j\'écrirai que vous étiez douze.'] },
      { dit: ['Alors, cette inspection ? Je garde bien, hein ?'] },
    ],
    panneau_corniche: [{ titre: 'Panneau', dit: ['Nord : la Gorge aux Ancres. Est : la base de la 153e. En bas : la plage. Une main d\'enfant a ajouté : « Ouest : MA maison. »'] }],
    ancre_famille: [{ titre: 'Une petite ancre', dit: ['À moitié ensablée. On lit six prénoms gravés dans le fer, et la place pour un septième.'], choix: [oui('L\'arracher au sable', { puis: [{ sac: 'ancre' }, { fait: 'ancre_prise' }] })] }],

    // --- la gorge ------------------------------------------------------------------------------------
    pierre_cap: [
      { si: ['pierre_trouvee'], titre: 'La roche aimantée', dit: ['Des dizaines d\'ancres y sont collées, de toutes les tailles. L\'une d\'elles vibre encore.'] },
      { titre: 'La roche aimantée', signe: '!', dit: ['Des ancres partout, collées à la roche comme des moules. Ta boucle de ceinture tire toute seule.', { qui: 'zoro', texte: 'Mes sabres. Lâche mes sabres.' }, 'Un éclat gros comme le poing se détache presque. Il est tiède, et il bat doucement.'], choix: [oui('Prendre l\'éclat', { puis: [{ sac: 'pierre' }, { fait: ['pierre_trouvee', 'mahaut_vue'] }] })] },
    ],
    journal: [{ titre: 'Journal de bord de Mahaut', dit: ['« Trentième traversée. Laissé la plume accordée derrière la porte aux deux feux. Que celui qui la trouve ait bon pied et mauvaise tête. »', '« Posé une torche sèche de chaque côté. Il suffira d\'une étincelle. Moi, je n\'en ai plus. »'] }],
    brasero_ouest: [
      { si: ['feu_ouest'], titre: 'Brasero', dit: ['Il brûle clair. La roche alentour a tiédi.'] },
      { si: ['don:feu', 'feu_est'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { dit: ['Le second feu prend. Au fond, quelque chose de très lourd se met à glisser.'], puis: [{ fait: ['feu_ouest', 'feux'] }, { son: 'seisme' }] })] },
      { si: ['don:feu'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { puis: [{ fait: 'feu_ouest' }, { son: 'feu' }] })] },
      { titre: 'Brasero éteint', dit: ['La mèche est sèche, mais ni briquet ni braise. Il faudrait quelqu\'un qui porte le feu en lui.'] },
    ],
    brasero_est: [
      { si: ['feu_est'], titre: 'Brasero', dit: ['Il brûle clair. La roche alentour a tiédi.'] },
      { si: ['don:feu', 'feu_ouest'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { dit: ['Le second feu prend. Au fond, quelque chose de très lourd se met à glisser.'], puis: [{ fait: ['feu_est', 'feux'] }, { son: 'seisme' }] })] },
      { si: ['don:feu'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { puis: [{ fait: 'feu_est' }, { son: 'feu' }] })] },
      { titre: 'Brasero éteint', dit: ['La mèche est sèche, mais ni briquet ni braise. Il faudrait quelqu\'un qui porte le feu en lui.'] },
    ],
    porte_pierre: [{ titre: 'Une porte sans poignée', dit: ['Deux flammes sont gravées dans la roche, une de chaque côté. Entre elles, une plume.'] }],
    autel: [
      { si: ['!plume_prise'], titre: 'Une niche dans la roche', signe: '!', dit: ['Une plume de cuivre, posée sur un mouchoir brodé d\'un M. Elle se tourne vers toi, hésite, puis pointe le large.'], choix: [oui('Prendre la plume', { puis: [{ sac: 'plume' }, { fait: 'plume_prise' }, { gain: { xp: 50, ecus: 40 } }] })] },
      { titre: 'Une niche dans la roche', dit: ['Il ne reste que le mouchoir, et un peu de lumière.'] },
    ],

    // --- le port attend ---------------------------------------------------------------------------------------
    coby: [
      { si: ['sabres_rendus'], dit: ['Il y a eu des coups de feu, là-haut ! Dis-moi que tu as un plan. Non, ne dis rien. Tu n\'as pas de plan.'] },
      { si: ['helmeppo_frappe'], dit: ['Tu as frappé un officier ! Enfin, un fils d\'officier ! Et tout le monde avait l\'air tellement... soulagé.', 'Je veux toujours entrer dans la Marine. Mais pas dans CELLE-LÀ. Est-ce qu\'on peut la réparer de l\'intérieur ?'] },
      { si: ['boulette'], signe: '!', dit: ['Il fait mettre les gens à genoux, au milieu de la rue. Le fils du capitaine. Et les soldats regardent ailleurs.'] },
      { dit: ['Va voir en ville, je t\'attends ici. Je répète mon discours. « Bonjour, je m\'appelle Coby et je n\'ai presque pas peur. »'] },
    ],
    helmeppo: [
      { signe: '!', dit: ['La moitié du port est à genoux. Au milieu, un jeune homme en violet se recoiffe dans le reflet d\'une vitre.', 'Plus bas, les fronts ! PLUS BAS ! Mon père est le capitaine Morgan ! Mon PÈRE !', 'Le type du poteau ? Je lui ai promis de le libérer au bout d\'un mois. Et cet idiot y croit ! Il sera fusillé tout à l\'heure. Hé hé hé ! Tu aurais vu ta tête !'], choix: [
        oui('Lui mettre ton poing dans la figure', { dit: ['Tu ne te souviens pas d\'avoir décidé. Ton bras, lui, savait déjà.', { qui: 'helmeppo', texte: 'Tu m\'as... TU M\'AS FRAPPÉ ! Même mon père ne m\'a jamais frappé ! Tu vas mourir ! PAPAAA !' }, { choeur: 'shells_poing' }, 'Il détale vers la base en hurlant. Tu remontes la Corniche derrière lui.'], puis: [{ fait: 'helmeppo_frappe' }, { son: 'coup' }, { paie: 1 }, { aller: A_LA_BASE }] }),
        oui('Compter jusqu\'à trois, pour te calmer', { dit: ['Un. Il rit. Deux. Il parle de la petite fille du restaurant, et de la prochaine leçon qu\'il lui donnera.', 'Il n\'y a pas eu de trois.', { qui: 'helmeppo', texte: 'Tu m\'as FRAPPÉ ! Mon père te fera couper en deux ! PAPAAA !' }, { choeur: 'shells_poing' }, 'Il détale vers la base en hurlant. Tu remontes la Corniche derrière lui.'], puis: [{ fait: 'helmeppo_frappe' }, { son: 'coup' }, { paie: 1 }, { aller: A_LA_BASE }] }),
      ] },
    ],
    escorte: [{ dit: ['Je suis désolé. Je n\'ai pas le droit de dire que je suis désolé. Je n\'ai rien dit.'] }],
    coby_cour: [{ signe: '!', dit: ['Tu l\'as fait... Tu as battu le capitaine Morgan ! Regarde-les : ils jettent leurs casquettes !', 'Viens, on redescend au port. J\'ai quelque chose à te dire, et j\'aimerais mieux le dire face à la mer.'], choix: [oui('Redescendre avec Coby', { puis: [{ aller: AU_PONTON }] }), oui('Rester encore un peu ici', {})] }],
    coby_quai: [
      { signe: '?', dit: ['Morgan est en cellule. Tu te rends compte ? Les soldats ont jeté leur casquette en l\'air. Ils riaient. Ils pleuraient, aussi.', 'J\'ai demandé à m\'engager. Ils veulent réfléchir. Et ils veulent te parler. Je crois que... je crois que c\'est maintenant qu\'on se dit au revoir.'], choix: [oui('Aller au bout du quai', { puis: [{ fait: 'coby_adieu' }, { paie: 3 }, { scene: 'shells_salut' }] })] },
    ],
    rika_soir: [{ dit: ['Maman a dit que je pouvais mettre du sucre. Tout le temps ! Pour toujours !', 'Quand tu reverras le monsieur du poteau, dis-lui qu\'il y aura toujours une boulette pour lui.'] }],

    // --- la base ---------------------------------------------------------------------------------------
    rika: [
      { si: ['sac:boulette_riz'], dit: ['Il est juste là, au poteau. Va vite ! Les soldats finissent leur sieste.'] },
      { si: ['boulette'], signe: '?', dit: ['Il a tout mangé ? Même avec la terre ? Il a dit qu\'elle était bonne ?', 'Je le savais ! Je savais qu\'il était gentil !', 'Le fils du capitaine est parti vers le port, avec des soldats. Il avait sa tête des mauvais jours. Il n\'a que des mauvais jours.'], puis: [{ fait: 'rika_saluee' }] },
      { si: ['!rika_vue'], signe: '!', dit: ['Chut ! Baisse-toi ! On va nous voir !', 'Le monsieur, là-bas, il m\'a sauvée d\'un gros loup. C\'était le chien du fils du capitaine. Maintenant c\'est lui qui est puni, et il a FAIM.', 'J\'ai fait des boulettes toute seule. J\'ai mis du sucre, parce que c\'est meilleur. Mais je suis trop petite, ils me jettent par-dessus le mur.', 'Toi, tu as de grandes jambes. Tu veux bien lui porter ?'], puis: [{ fait: ['rika_vue', 'ririka_vue'] }, { sac: 'boulette_riz' }] },
      { dit: ['Moi, quand je serai grande, je ferai un restaurant où les prisonniers mangent gratuit.'] },
    ],
    captif: [
      { si: ['sac:boulette_riz', ...ZORO_AU_POTEAU], signe: '?', dit: ['Encore un curieux. Qu\'est-ce que tu tiens, là ?'], choix: donner(['boulette', 'zoro_croix']) },
      { si: ['sac:boulette_riz'], signe: '?', dit: ['Eh ! Mais je te reconnais, toi, derrière ! Grand frère Zoro ! Ne me regarde pas comme ça, c\'est provisoire !', { qui: 'zoro', texte: 'Johnny. Qu\'est-ce que tu as encore fait ?' }, 'J\'ai coupé un chien. Enfin, un loup. Il allait manger une petite. Dis... ça sent le riz ?'], choix: donner('boulette') },
      { si: ['!boulette', ...ZORO_AU_POTEAU], dit: ['Tu bouches le soleil. Si tu es venu voir la bête, c\'est fait. Va-t\'en avant qu\'ils te trouvent.', { choeur: 'shells_tours' }] },
      { si: ['!boulette'], dit: ['Grand frère Zoro ! Ne dis rien. Je maîtrise la situation. Je la maîtrise debout, et attaché, mais je la maîtrise.'] },
      { si: ['sac:sabres', '!helmeppo_frappe'], dit: ['Tu as trouvé mes lames ? Garde-les encore. Le fils à papa est descendu au port, et il a parlé de la petite. Va d\'abord voir ce qu\'il fait.'] },
      { si: [...PRET, ...ZORO_AU_POTEAU], signe: '?', dit: ['Le fourreau blanc. Tu l\'as. ... C\'est la seule chose au monde que je n\'aurais pas pu remplacer.', 'Tu sais ce que ça veut dire, de me détacher ? Devant eux, je deviens un hors-la-loi. Et toi, tu en es déjà un.', 'Entre mourir sur ce poteau et devenir pirate... Coupe. Vite. Ils arrivent.'], choix: [oui('Trancher les cordes', { puis: [{ rend: 'sabres' }, { fait: 'sabres_rendus' }, { paie: 2 }, { scene: 'shells_trois_sabres' }, { recrue: 'zoro', niveau: 3 }, { combat: 'G1' }] })] },
      { si: PRET, signe: '?', dit: ['Mon sabre ! Oh, merci ! Je croyais que je finirais en épouvantail.', { qui: 'zoro', texte: 'Tiens-toi droit, Johnny. On a de la visite.' }, 'Combien ? ... Ah. Tant que ça.'], choix: [oui('Trancher les cordes', { puis: [{ rend: 'sabres' }, { fait: 'sabres_rendus' }, { paie: 2 }, { scene: 'shells_trois_sabres' }, { recrue: 'zoro' }, { combat: 'G1' }] })] },
      { si: ['helmeppo_frappe'], signe: '!', dit: ['On m\'a dit que tu lui avais mis ton poing dans la figure. J\'aurais payé cher pour voir ça.', 'Alors il n\'a jamais compté tenir parole. Ils me fusillent tout à l\'heure. Mes sabres sont dans sa chambre, derrière la grande porte. Rapporte-les-moi, et je sors d\'ici debout.', 'La sentinelle est bête, mais têtue. Si tu ne veux pas de bruit, il y a une vieille échelle, sous la falaise, dans la Gorge.'] },
      { dit: ['Neuf jours. Il en reste vingt et un. J\'ai donné ma parole, alors je tiens. Et lui a donné la sienne.', 'Le fils à papa est descendu au port avec ses soldats. Il riait. Je n\'aime pas quand il rit.'] },
    ],
    croix: [{ titre: 'Le poteau de la cour', dit: ['Du bois neuf, des cordes neuves. À la base, quelqu\'un compte les jours à la craie : neuf traits. Le dixième est déjà commencé.'] }],
    croix_vide: [{ titre: 'Le poteau de la cour', dit: ['Il ne reste que des bouts de corde, tranchés net. Un soldat a accroché un seau de fleurs à la traverse.'] }],
    statue: [{ titre: 'Le capitaine Morgan, par le capitaine Morgan', dit: ['Hache au bras, mâchoire d\'acier, menton au ciel. Les cordes tirent encore dessus. Sur le socle : « Ma grandeur ».', { si: ['helmeppo_frappe'], texte: 'Un tout petit coup d\'épaule, au bon endroit... Non. Plus tard. Mais tu notes l\'endroit.' }] }],
    statue_brisee: [{ titre: 'Des morceaux du capitaine Morgan', dit: ['La tête a roulé jusqu\'aux pieds. Les soldats s\'en servent pour caler la porte du réfectoire.'] }],
    sentinelle: [
      { si: ['!boulette'], dit: ['Halte. Ici, c\'est la chambre de monsieur Helmeppo. Il répète son rire. Ne le dérange pas.'] },
      { signe: '!', dit: ['Halte. Personne n\'entre chez monsieur Helmeppo. Même la femme de ménage passe par la fenêtre.'], choix: [
        oui('Livrer un miroir plus grand', { si: ['don:ruse'], dit: ['Encore un ? Il en a déjà quatre. ... Plus grand, tu dis ? Alors entre, entre vite, sinon il va encore me crier dessus !'], puis: [{ fait: ['bureau_ouvert', 'miroir_livre'] }, { gain: { xp: 25 } }] }),
        oui('Passer en force', { puis: [{ combat: 'sentinelle' }] }),
        oui('Chercher un autre chemin', { dit: ['La base est bâtie sur la falaise. Et sous la falaise, il y a la Gorge. Il doit bien y avoir une échelle quelque part.'] }),
      ] },
    ],
    ratelier: [
      { si: ['boulette', ...ZORO_AU_POTEAU], titre: 'Le râtelier d\'Helmeppo', signe: '!', dit: ['Trois sabres, et une étiquette : « Confisqués. À moi. » L\'un d\'eux a un fourreau blanc, sans une rayure. Quelqu\'un en a pris soin pendant des années.'], choix: [oui('Prendre les trois sabres', { puis: [{ sac: 'sabres' }, { fait: 'sabres_pris' }] })] },
      { si: ['boulette'], titre: 'Le râtelier d\'Helmeppo', signe: '!', dit: ['Un sabre, une étiquette : « Confisqué. À moi. » Sur la garde, un nom gravé au couteau : Johnny. Avec une faute.'], choix: [oui('Prendre le sabre', { puis: [{ sac: 'sabres' }, { fait: 'sabres_pris' }] })] },
      { titre: 'Le râtelier d\'Helmeppo', dit: ['Des sabres confisqués. Il ne doit pas savoir par quel bout ça se tient.'] },
    ],
    ratelier_vide: [{ titre: 'Le râtelier d\'Helmeppo', dit: ['Vide. Il ne reste que l\'étiquette. « À moi », dit-elle. Plus maintenant.'] }],
    portrait: [{ titre: 'Un portrait', dit: ['Helmeppo, par Helmeppo. Il s\'est ajouté trois médailles et une mâchoire.'] }],
    miroir: [{ titre: 'Un très grand miroir', dit: ['Il est usé au milieu, à force d\'être regardé. Sur le bord, un petit mot : « Tu es formidable. Signé : toi. »'] }],
    garde_vigie: [
      { si: ['sabres_rendus'], dit: ['On nous a dit de tirer. J\'ai fermé les yeux. Je crois que j\'ai touché un seau.'] },
      { dit: ['À midi, le capitaine mange, et nous, on fait semblant de dormir. C\'est le seul moment où l\'on ne salue personne.', 'Je ne t\'ai pas vu. Le règlement dit de crier. Mais j\'ai mal à la gorge.'] },
    ],
    G1: [
      { si: [AVANT], signe: '!', dit: ['Je me suis hissé jusqu\'ici tout seul. Avec cette hache. Alors tout ce qui est en dessous de moi m\'APPARTIENT.', 'Vingt-huit ans de service ! Et un va-nu-pieds, sans même un grade, croit pouvoir toucher à mon fils et à mes prisonniers ?', { si: ['equipe:zoro'], qui: 'zoro', texte: 'Il parle beaucoup. Je prends la hache, tu prends le reste ?' }], choix: [oui('Combattre', { puis: [{ combat: 'G1' }] })] },
    ],
    longue_vue: [
      { si: ['ile:ancres'], titre: 'Longue-vue', dit: ['Au sud, une ville aux toits orange. De la fumée en monte, et ce n\'est pas celle des cheminées.'] },
      { titre: 'Longue-vue', dit: ['Elle est vissée au sol, et tournée vers la ville. On voit très bien l\'intérieur des maisons.'] },
    ],
  };

  const quetes = [
    { cle: 'histoire', nom: 'Le prisonnier de la 153e', genre: 'principale', si: [], bilan: 'Morgan est tombé, la ville respire, et Coby porte enfin l\'uniforme dont il rêvait. Cap au sud : Orange Town.', etapes: [
      { fin: ['ririka_vue'], texte: 'Ici, un seul nom fait taire toute la rue. Va prendre des nouvelles au Food Foo.', ou: 'ririka' },
      { fin: ['rika_vue'], texte: 'La petite Rika est partie vers la base. Rattrape-la, par la Corniche.', ou: 'rika' },
      { fin: ['boulette'], texte: 'Porte la boulette de riz au prisonnier, dans la cour de la base.', ou: 'captif' },
      { fin: ['helmeppo_frappe'], texte: 'Helmeppo est descendu au port avec ses soldats. Retourne en ville.', ou: 'helmeppo' },
      { fin: ['sabres_pris'], texte: 'Reprends les sabres du prisonnier dans la chambre d\'Helmeppo : par la porte de la base, ou par l\'échelle de la Gorge.', ou: [[['bureau_ouvert', 'par_dessous'], 'sentinelle'], ['sabres_pris', 'ratelier']] },
      { fin: ['sabres_rendus'], texte: 'Rends ses sabres au prisonnier, avant l\'exécution.', ou: 'captif' },
      { fin: ['ile:ancres'], texte: 'Fais tomber le capitaine Morgan, dans la cour de la base.', ou: 'G1' },
      { fin: ['coby_adieu'], texte: 'Coby t\'attend sur le ponton.', ou: 'coby_quai' },
    ] },
    { cle: 'veillecap', nom: 'La pierre qui montre le cap', genre: 'secondaire', si: ['mahaut_vue'], bilan: 'Le veille-cap a choisi. Fouille une île, et il te mènera à ce qu\'elle cache encore.', etapes: [
      { fin: ['pierre_trouvee'], texte: 'Trouve une pierre-cap dans la Gorge aux Ancres, par la Corniche.', ou: 'pierre_cap' }, { fin: ['veillecap'], texte: 'Rapporte la pierre-cap à Mahaut.', ou: 'mahaut' },
    ] },
    { cle: 'cachecache', nom: 'Un, deux, trois, cachés', genre: 'secondaire', si: ['cachecache'], bilan: 'Derrière les lianes de la petite plage, un passage mène à la Gorge.', etapes: [
      { fin: ['lou'], texte: 'Trouve Lou, quelque part dans le village.' }, { fin: ['milo'], texte: 'Trouve Milo, quelque part dans le village.' }, { fin: ['pepin'], texte: 'Trouve Pépin, quelque part dans le village.' }, { fin: ['cachecache_fini'], texte: 'Retourne voir Zoé.', ou: 'zoe' },
    ] },
    { cle: 'soupe', nom: 'Le barrage qui gargouille', genre: 'secondaire', si: ['perrin_vu'], bilan: 'Perrin mange enfin à sa faim.', etapes: [
      { fin: ['passage_libre'], texte: 'Perrin garde la Corniche le ventre vide. Au Food Foo, Ririka a peut-être une idée.', ou: 'ririka' }, { fin: ['ile:ancres'], texte: 'Débarrasse Perrin de son capitaine.', ou: 'G1' }, { fin: ['perrin_parti'], texte: 'Retourne voir Perrin au barrage.', ou: 'perrin' },
    ] },
    { cle: 'plume', nom: 'Six générations de Bastingue', genre: 'secondaire', si: ['bastingue_vu'], bilan: 'La plume accordée montre une île que personne ne connaît : l\'Îlot des Veilleurs.', etapes: [
      { fin: ['ancre_prise'], texte: 'Cherche l\'ancre de Bastingue sur la plage, sous la Corniche.', ou: 'ancre_famille' }, { fin: ['ancre_rendue'], texte: 'Rends son ancre à Bastingue, au bout du ponton.', ou: 'bastingue' }, { fin: ['septieme'], texte: 'Bastingue a encore quelque chose à te dire, au bout du ponton.', ou: 'bastingue' }, { fin: ['feux'], texte: 'Allume les deux braseros de la Gorge. Il faut quelqu\'un qui porte la flamme.', ou: 'brasero_est' }, { fin: ['plume_prise'], texte: 'Va voir ce que cachait la porte de pierre.', ou: 'autel' }, { fin: ['plume_dite'], texte: 'Montre la plume accordée à Mahaut.', ou: 'mahaut' },
    ] },
    { cle: 'casserole', nom: 'La casserole de Mahaut', genre: 'secondaire', si: ['plume_dite'], bilan: 'La casserole est rentrée. La soupe aussi a changé.', etapes: [
      { fin: ['ile:veilleurs'], texte: 'Chasse les pillards de l\'Îlot des Veilleurs, sur la carte.' }, { fin: ['casserole'], texte: 'Rapporte la casserole à Mahaut.', ou: 'mahaut' },
    ] },
  ];

  /** Morgan battu sans passer par la cour : ce que l'histoire suppose fait. */
  const ACQUIS = ['ririka_vue', 'rika_vue', 'boulette', 'helmeppo_frappe', 'sabres_pris', 'sabres_rendus'];
  return { debut: 'village', zones: ZONES, gens, objets, scenes, quetes, acquis: ACQUIS,
    attente: 'Un civil, dans MA cour ? Je n\'ai même pas besoin de te regarder pour te mépriser. Dehors.' };
})(typeof ANCRES_ZONES !== 'undefined' ? ANCRES_ZONES : require('./ancres_zones.js'));
if (typeof module !== 'undefined') module.exports = ANCRES;
