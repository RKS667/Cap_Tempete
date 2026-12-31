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
  const donner = (faits) => [['La lui donner, puis suivre Helmeppo', [{ aller: AU_PORT }]], ['La lui donner, et rester dans la cour', []]].map(([nom, suite]) => oui(nom, { puis: [{ rend: 'boulette_riz' }, { fait: faits }, { gain: { xp: 40 } }, { scene: 'shells_boulette' }, ...suite] }));
  const scenes = {
    // --- l'arrivee : se joue toute seule en posant le pied sur le ponton --------------
    arrivee: [
      { si: ['!arrive'], dit: [{ recit: 'Coby s\'assoit au bord du quai. Les gens passent vite, les yeux baissés.' }, { qui: 'coby', texte: 'Va te renseigner en ville, toi. Au restaurant, les gens finissent toujours par parler. Moi, j\'attends que mes genoux arrêtent de trembler.' }], puis: [{ fait: 'arrive' }] }],
    // --- le port ------------------------------------------------------------------
    orsine: [
      { si: ['ile:ancres', '!orsine_fin'], signe: '?', dit: ['Plus de taxes ! Morgan est en prison, et je ne sais plus quoi écrire dans mon registre.', 'Le port s\'est cotisé pour te remercier. Ce n\'est pas grand-chose, mais c\'est de bon cœur.'], puis: [{ fait: 'orsine_fin' }, { gain: { ecus: 60, planches: 3 } }] },
      { si: ['orsine_fin'], dit: ['Reviens quand tu veux, {capitaine}. Il y aura toujours un anneau libre au ponton.'] },
      { si: ['!orsine_vue'], signe: '!', dit: ['Bienvenue à Shells Town. Avant, accoster était gratuit. Maintenant, il y a une taxe pour tout. C\'est le capitaine Morgan qui les invente.', 'Ne dis pas son nom dans la rue. Ses soldats arrêtent les gens pour moins que ça.', 'Si tu veux comprendre, va au Food Foo, le restaurant. Demande Ririka. Sa petite fille a eu des ennuis à cause de lui.'], puis: [{ fait: 'orsine_vue' }] },
      { si: ['boulette', '!helmeppo_frappe'], dit: ['C\'est Helmeppo, le fils de Morgan. Baisse les yeux. Il fait arrêter ceux qui le regardent.'] },
      { si: ['helmeppo_frappe'], dit: ['Tu as frappé le fils de Morgan en pleine rue. Personne n\'avait jamais osé. Maintenant, fais vite.'] },
      { dit: ['La base de la Marine ? Au bout de la Corniche, le chemin de la falaise, à l\'est.'] }],
    bastingue: [
      { si: ['sac:ancre'], signe: '?', dit: ['Sacrebleu de bouillabaisse. C\'est elle !', 'Six générations de Bastingue ont jeté cette ancre. Moi, je l\'ai jetée sans la corde.', { si: ['!feux'], texte: 'Écoute, je te dois bien ça : mon grand-père disait que dans la Gorge, deux feux ouvrent la pierre. Il disait aussi que les crevettes parlent, alors je ne promets rien.' }, { si: ['feux'], texte: 'Et la pierre aux deux feux, c\'est toi qui l\'as ouverte ? Mon grand-père en parlait. Il disait aussi que les crevettes parlent. Je leur dois des excuses.' }], puis: [{ rend: 'ancre' }, { fait: 'ancre_rendue' }, { gain: { ecus: 45, planches: 2 } }] },
      { si: ['ancre_rendue', '!septieme'], signe: '?', dit: ['Approche. Je l\'ai regardée toute la nuit, cette ancre. Elle s\'ennuie déjà. C\'est fait pour voir du pays, pas pour caler ma porte.', 'Il restait la place d\'un septième prénom. J\'ai gravé le tien. Il y a une faute, je n\'avais pas mes lunettes.', 'Emporte-la à ton bord, {capitaine}. Et cette fois, attache-la.'], puis: [{ fait: 'septieme' }, { piece: 'ancres' }] },
      { si: ['!bastingue_vu'], signe: '!', dit: ['Chut. Ça mord.', '... Non. Ça ne mord jamais. C\'est l\'heure où je pense à l\'ancre de famille, que j\'ai jetée à l\'eau sans l\'attacher.', 'Si tu la vois échouée quelque part, rapporte-la moi. Et ne le raconte pas à la taverne. Ils le savent déjà.'], puis: [{ fait: 'bastingue_vu' }] },
      { si: ['!ancre_rendue'], dit: ['Une petite ancre gravée. Le courant porte vers la plage, sous la Corniche. Moi, j\'ai le dos en compote.'] },
      { si: ['feux'], dit: ['La pierre s\'est ouverte ? Alors pour les crevettes aussi, il disait vrai. Ça me gâche un peu l\'apéritif.'] },
      { dit: ['Deux feux, dans la Gorge, de chaque côté d\'une porte. Il faudrait quelqu\'un qui sache faire partir une flamme là où il n\'y en a plus.'] }],
    varlope: [
      { si: ['!varlope_vu'], signe: '!', dit: ['Belle coque. Un peu petite. Un peu percée. Un peu... tu as vraiment traversé la tempête là-dessus ?', 'Rapporte-moi du bois et je la renforce. Tiens, trois planches pour commencer. La première dose est gratuite.'], puis: [{ fait: 'varlope_vu' }, { gain: { planches: 3 } }], choix: [oui('Voir le chantier', { puis: [{ ecran: 'chantier' }] })] },
      { dit: ['Le bois ne ment jamais. Les marins, si. Qu\'est-ce qu\'on lui fait, à ta coque ?'], choix: [oui('Voir le chantier', { puis: [{ ecran: 'chantier' }] })] }],
    perle: [
      { si: ['!perle_vu'], signe: '!', dit: ['Oranges, piments, et une pomme que je garde pour la décoration. Goûte, c\'est pour la maison !', { qui: 'luffy', texte: 'Il y avait une pomme ?' }, 'Un conseil gratuit avec ça : les patrouilles de la Corniche ne regardent jamais derrière elles. Celui qui arrive dans leur dos commence avec l\'avantage.'], puis: [{ fait: 'perle_vu' }, { gain: { xp: 25 } }] },
      { si: ['ile:ancres'], dit: ['Depuis que Morgan est aux fers, les gens rachètent des fruits. J\'ai commandé une deuxième pomme.'] },
      { dit: ['Le fils du capitaine se sert à l\'étal et paie en grimaces. J\'en ai un plein tiroir.'] }],
    nine: [
      { si: ['cachecache', '!cachecache_fini'], dit: ['Si tu cherches des enfants, moi je n\'ai rien vu. Et surtout pas quelqu\'un derrière une maison.'] },
      { dit: ['Le vent tourne en rond depuis des mois. Pour le linge, c\'est parfait. Pour le moral, moins.'] }],
    gros_louis: [
      { si: ['ile:ancres'], dit: ['La planche ? Je la porte depuis ce matin. Personne ne m\'a dit où la poser, et maintenant on s\'est attachés.'] },
      { dit: ['Morgan se fait construire une statue de lui-même, et c\'est nous qui la portons. Celui qui la penche est fusillé. Alors je marche très droit.'] }],
    planton: [
      { dit: ['Circulez, il n\'y a rien à voir !', '... Je voulais protéger les gens, moi. On m\'a donné un carnet pour noter ceux qui ne saluent pas assez bas.'] }],
    lianes: [
      { si: ['secret_lianes'], titre: 'Derrière les lianes', dit: ['Un boyau s\'enfonce dans la falaise. Au bout, une lueur bleue.'], choix: [oui('Se glisser dedans', { puis: [{ aller: { zone: 'gorge', x: 1, y: 12 } }] })] },
      { si: ['don:flair'], titre: 'Un rideau de lianes', dit: ['Les feuilles bougent. Il n\'y a pourtant pas de vent. Quelqu\'un à bord l\'a remarqué tout de suite.'], choix: [oui('Écarter les lianes', { puis: [{ fait: 'secret_lianes' }, { aller: { zone: 'gorge', x: 1, y: 12 } }] })] },
      { titre: 'Un rideau de lianes', dit: ['Épais, vert, plein de fourmis. Rien d\'intéressant. Vraiment rien.'] }],
    ancre_place: [{ titre: 'L\'ancre du port', dit: ['Elle fait quatre fois ta taille. Une plaque toute neuve : « Don du capitaine Morgan ». Dessous, on devine l\'ancienne : elle était déjà là il y a cent ans.'] }],
    panneau_village: [{ titre: 'Panneau', dit: ['Est : la Corniche, la Gorge aux Ancres, la base. Dessous : « Il est interdit de lire ce panneau sans saluer. Ordre du capitaine Morgan. »'] }],

    // --- la terrasse ------------------------------------------------------------------
    zoe: [
      { si: ['lou', 'milo', 'pepin', '!cachecache_fini'], signe: '?', dit: ['Tous les trois ? Même Pépin ? D\'habitude, il reste des heures sous son seau.', 'Bon. Une promesse, c\'est une promesse. Tu vois les lianes, sur la petite plage, à l\'ouest ? Il y a un trou derrière. Ça va jusque dans la Gorge.', 'Papa dit que c\'est dangereux. C\'est pour ça que c\'est bien.'], puis: [{ fait: ['cachecache_fini', 'secret_lianes'] }, { gain: { xp: 40, ecus: 20 } }] },
      { si: ['cachecache_fini'], dit: ['On rejoue ? Non ? Les adultes, ça tient jamais longtemps.'] },
      { si: ['cachecache'], dit: ['Trois à trouver : Lou, Milo et Pépin. Un derrière la taverne, un derrière chez nous, et un sous un seau. Oh. J\'ai peut-être trop aidé.'] },
      { signe: '!', dit: ['Quatre-vingt-dix-huit, quatre-vingt-dix-neuf, cent ! J\'arrive !', '... Ils sont trois et je suis toute seule. Tu les trouves avec moi ? Si tu gagnes, je te dis un secret. Un vrai.'], choix: [oui('Jouer', { dit: ['Interdit de regarder les ombres. C\'est tricher. Enfin, un peu.'], puis: [{ fait: 'cachecache' }] })] }],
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
      { si: ['veillecap', '!ile:ancres'], dit: ['Ce Morgan, je l\'ai connu simple soldat. Il est passé capitaine en arrêtant Kuro, un pirate que personne n\'arrivait à attraper. Je me suis toujours demandé comment il avait fait.'] },
      { si: ['veillecap'], dit: ['Quarante traversées, et je n\'ai jamais vu deux fois la même mer. Toi non plus, tu verras.'] },
      { dit: ['Une pierre de la Gorge, grosse comme le poing. Tu la reconnaîtras : c\'est elle qui t\'attrapera.'] }],
    instruments: [{ titre: 'Instruments de navigation', dit: ['Des cadrans, des sabliers, une longue-vue sans lentille. Tout est usé au même endroit : là où l\'on pose le pouce.'] }],
    tanguy: [
      { si: ['cachecache_fini'], dit: ['Ils t\'ont parlé des lianes, pas vrai ? Je fais semblant de ne pas savoir. C\'est plus simple pour tout le monde.'] },
      { dit: ['Quatre enfants, un lit de libre en moins et une soupe en plus chaque soir. Si tu les croises, dis-leur que c\'est prêt. Ils ne t\'écouteront pas.', 'Leur mère est au large depuis la grande tempête. Elle reviendra. Elle a oublié ses bottes.'] }],

    // --- la taverne ---------------------------------------------------------------------------
    ririka: [
      { si: ['ile:ancres', '!ririka_fin'], signe: '?', dit: ['Aujourd\'hui, personne ne paie ! Les soldats sont tous venus s\'excuser, un par un.', 'Mange, {capitaine}. C\'est grâce à toi que cette ville respire.', { qui: 'rika', texte: 'Et c\'est moi qui ai fait le dessert ! Des boulettes de riz ! Au SUCRE !' }], puis: [{ fait: 'ririka_fin' }, { paie: 2 }], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['!ririka_vue'], signe: '!', dit: ['Assieds-toi, et parle bas. Ici, n\'importe qui peut te dénoncer.', 'Morgan commande la base. Il y a trois ans, il a arrêté Kuro, le pirate le plus rusé de la région. On l\'a fêté comme un héros. Depuis, il nous prend tout ce qu\'on gagne.', 'Ceux qui protestent finissent attachés à un poteau, dans sa cour. Il y a quelqu\'un en ce moment. Il a tué le loup du fils Morgan, qui attaquait ma petite Rika. Il n\'a rien mangé depuis neuf jours.', 'Rika ? ... Rika ! Mon riz a disparu ! Elle est partie lui porter à manger, à la BASE ! Rattrape-la, je t\'en prie ! Par la Corniche, à l\'est !'], puis: [{ fait: 'ririka_vue' }] },
      { si: ['perrin_vu', '!soupe_donnee', '!sac:soupe', '!passage_libre'], signe: '!', dit: ['Le petit soldat du barrage ? Trois jours qu\'il n\'a rien avalé. Morgan ne nourrit que ses officiers.', 'Tiens, une soupe. Porte-la-lui tant qu\'elle est chaude : il te laissera peut-être passer.'], puis: [{ sac: 'soupe' }] },
      { si: ['sac:soupe'], dit: ['Elle refroidit, elle refroidit !'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['!rika_vue', AVANT], dit: ['Rika est partie vers la base, par la Corniche, à l\'est. Ramène-la-moi avant que les soldats la voient.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { si: ['helmeppo_frappe', AVANT], dit: ['Toute la ville sait que tu as frappé Helmeppo. Son père va fusiller le prisonnier pour se venger. Dépêche-toi !'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] },
      { dit: ['Qu\'est-ce que je te sers ? De la soupe, ou de la soupe. Ceux qui cherchent un équipage sont au fond, les contrats au mur.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] }],
    embauche: [{ dit: ['On ne demande pas grand-chose : un hamac, un repas, et un capitaine qui sait où il va.'], choix: [oui('Voir les candidats', { puis: [{ ecran: 'taverne' }] })] }],
    contrats: [{ titre: 'Le tableau des contrats', dit: ['Des petits papiers cloués les uns sur les autres. Certains ont l\'air sérieux.'], choix: [oui('Lire les contrats', { puis: [{ ecran: 'taverne' }] })] }],
    affiches: [{ titre: 'Avis placardés', dit: ['« Perdu : une boussole. Trouvée : elle tourne. » « Cours de chant, à n\'importe quelle heure, Armand. » « Cherche voisins sourds. »'] }],
    caboche: [
      { si: ['bastingue_vu', '!ancre_prise'], dit: ['Bastingue t\'a parlé de son ancre ? Il l\'a jetée sans corde devant tout le port. On a applaudi.', 'Elle a dû finir sur la plage, sous la Corniche. Là où il y a des ronces, il y a aussi un vieux coffre. Mais je n\'ai rien dit.'] },
      { si: ['ile:ancres'], dit: ['Un tyran de moins, une histoire de plus. Dans dix ans, je dirai que c\'était moi.'] },
      { dit: ['De mon temps, la mer était plus mouillée. ... Quoi ? C\'est vrai.', 'La Gorge ? On y a jeté des ancres pendant cent ans, et la roche les a gardées. Tout ce qui est en fer finit là-bas. Surveille tes boucles de ceinture.'] }],
    habitue: [{ dit: ['Caboche raconte la même histoire tous les soirs. Je viens pour les variantes.'] }],
    armand: [
      { si: ['!armand_vu'], dit: ['Une valse pour ceux qui arrivent. Une valse pour ceux qui partent. En ce moment, je joue surtout la première.', { qui: 'prince', texte: 'Un peu de musique, une bonne cuisine... Il ne manque que des dames.' }], puis: [{ fait: 'armand_vu' }, { gain: { xp: 15 } }] },
      { si: ['ile:ancres'], dit: ['Enfin ! Je vais pouvoir jouer celle qui était interdite. Elle est très gaie. C\'est pour ça qu\'elle était interdite.'] },
      { dit: ['Chut. Le pont arrive. ... Non, l\'autre pont. Celui de la chanson.'] }],

    perrin_attable: [{ dit: ['Celle d\'hier manquait de sel. Celle d\'aujourd\'hui manque de poireau. J\'ai rendez-vous avec celle de demain.', 'C\'est un métier, capitaine. Un vrai.'] }],

    // --- la corniche ------------------------------------------------------------------------------
    perrin: [
      { si: ['sac:soupe', '!passage_libre'], signe: '?', dit: ['Halte ! Personne ne... C\'est de la soupe ?', 'Avec du poireau ? C\'est... c\'est sûrement une ruse. Une ruse très chaude.', '... Voilà ce qu\'on va faire. Je vais regarder la mer pendant une minute. Une longue minute. La barrière, elle s\'ouvre toute seule, parfois.'], puis: [{ rend: 'soupe' }, { fait: ['soupe_donnee', 'passage_libre', 'perrin_vu'] }, { gain: { xp: 40 } }] },
      { si: ['ile:ancres', '!passage_libre'], signe: '!', dit: ['Halte ! La Corniche est...', 'Ah non. Le capitaine Morgan est en cellule. Personne n\'a pensé à me prévenir. On m\'oublie souvent.', 'Bon. Alors passez. Mais essuyez vos bottes, je viens de balayer.'], puis: [{ fait: ['perrin_vu', 'passage_libre'] }] },
      { si: ['!passage_libre'], signe: '!', dit: ['Halte ! La Corniche est fermée. Ordre du capitaine Morgan.', '*grrrmmbl*', 'Ce n\'était pas moi. C\'était... la falaise.'], puis: [{ fait: 'perrin_vu' }], choix: [
        oui('Baratiner', { si: ['don:ruse'], dit: ['Une inspection surprise ? Du quartier général ? Pourquoi personne ne me dit jamais rien !', 'Passez, passez. Vous direz au quartier général que je garde très bien.'], puis: [{ fait: ['passage_libre', 'bluff'] }, { gain: { xp: 25 } }] }),
        oui('Passer en force', { puis: [{ combat: 'barrage' }] }),
        oui('Revenir plus tard', {})] },
      { si: ['sac:soupe'], signe: '?', dit: [{ si: ['force'], texte: 'Tu m\'as mis par terre, et maintenant tu m\'apportes de la soupe ?' }, { si: ['!force', 'bluff'], texte: 'De la soupe ? Pendant une inspection ? ... Vous n\'êtes pas du quartier général, hein ?' }, { si: ['!force', '!bluff'], texte: 'C\'est pour moi ? Tout le bol ?' }, 'Avec du poireau. ... Merci. Je ne le mettrai pas dans mon rapport.'], puis: [{ rend: 'soupe' }, { fait: ['soupe_donnee', 'perrin_vu'] }, { gain: { xp: 40 } }] },
      { si: ['ile:ancres', 'avec:marine_recrue'], signe: '?', dit: ['Dis, {capitaine}... Tu as déjà quelqu\'un de la Marine à bord. Je l\'ai vu manger. Trois fois.', 'Moi aussi, j\'ai trouvé. Ririka cherche quelqu\'un pour goûter la soupe. Tous les jours !'], choix: [oui('Lui souhaiter bon appétit', { dit: ['Tiens, c\'est ma solde. Là où je vais, le dessert est compris.'], puis: [{ fait: ['perrin_parti', 'perrin_goute'] }, { gain: { ecus: 45, planches: 2 } }] })] },
      { si: ['ile:ancres', 'soupe_donnee'], signe: '?', dit: ['Tout le monde fête ça, là-haut. À moi, on a dit : « Garde la barrière. » Il n\'y a même plus de barrière.', 'Dis, {capitaine}... Sur ton bateau, on mange tous les jours ?'], choix: [oui('Tous les jours. Monte à bord.', { dit: ['Tous les jours ! Je prends mon sac. Enfin, je n\'ai pas de sac. Je prends ma casquette !'], puis: [{ fait: 'perrin_parti' }, { recrue: 'marine_recrue', niveau: 4 }] })] },
      { si: ['ile:ancres'], dit: ['Le capitaine est aux fers. Moi, je garde. Je ne sais plus quoi, mais je garde.'], choix: [oui('Lui payer un repas', { dit: ['Sans rancune ? Vraiment ? Alors je viens avec vous. De toute façon, j\'ai oublié ce que je gardais.'], puis: [{ fait: 'perrin_parti' }, { recrue: 'marine_recrue', niveau: 3 }] })] },
      { si: ['soupe_donnee'], dit: ['Je ne t\'ai pas vu passer. Je n\'ai vu personne. J\'ai vu une mouette, à la rigueur.'] },
      { si: ['force'], dit: ['Aïe. ... Au rapport, j\'écrirai que vous étiez douze.'] },
      { dit: ['Alors, cette inspection ? Je garde bien, hein ?'] }],
    panneau_corniche: [{ titre: 'Panneau', dit: ['Nord : la Gorge aux Ancres. Est : la base de la 153e. En bas : la plage. Une main d\'enfant a ajouté : « Ouest : MA maison. »'] }],
    ancre_famille: [{ titre: 'Une petite ancre', dit: ['À moitié ensablée. On lit six prénoms gravés dans le fer, et la place pour un septième.'], choix: [oui('L\'arracher au sable', { puis: [{ sac: 'ancre' }, { fait: 'ancre_prise' }] })] }],

    // --- la gorge ------------------------------------------------------------------------------------
    pierre_cap: [
      { si: ['pierre_trouvee'], titre: 'La roche aimantée', dit: ['Des dizaines d\'ancres y sont collées, de toutes les tailles. L\'une d\'elles vibre encore.'] },
      { titre: 'La roche aimantée', signe: '!', dit: ['Des ancres partout, collées à la roche comme des moules. Ta boucle de ceinture tire toute seule.', { qui: 'zoro', texte: 'Mes sabres. Lâche mes sabres.' }, 'Un éclat gros comme le poing se détache presque. Il est tiède, et il bat doucement.'], choix: [oui('Prendre l\'éclat', { puis: [{ sac: 'pierre' }, { fait: ['pierre_trouvee', 'mahaut_vue'] }] })] }],
    journal: [{ titre: 'Journal de bord de Mahaut', dit: ['« Trentième traversée. Laissé la plume accordée derrière la porte aux deux feux. Que celui qui la trouve ait bon pied et mauvaise tête. »', '« Posé une torche sèche de chaque côté. Il suffira d\'une étincelle. Moi, je n\'en ai plus. »'] }],
    brasero_ouest: [
      { si: ['feu_ouest'], titre: 'Brasero', dit: ['Il brûle clair. La roche alentour a tiédi.'] },
      { si: ['don:feu', 'feu_est'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { dit: ['Le second feu prend. Au fond, quelque chose de très lourd se met à glisser.'], puis: [{ fait: ['feu_ouest', 'feux'] }, { son: 'seisme' }] })] },
      { si: ['don:feu'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { puis: [{ fait: 'feu_ouest' }, { son: 'feu' }] })] },
      { titre: 'Brasero éteint', dit: ['La mèche est sèche, mais ni briquet ni braise. Il faudrait quelqu\'un qui porte le feu en lui.'] }],
    brasero_est: [
      { si: ['feu_est'], titre: 'Brasero', dit: ['Il brûle clair. La roche alentour a tiédi.'] },
      { si: ['don:feu', 'feu_ouest'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { dit: ['Le second feu prend. Au fond, quelque chose de très lourd se met à glisser.'], puis: [{ fait: ['feu_est', 'feux'] }, { son: 'seisme' }] })] },
      { si: ['don:feu'], titre: 'Brasero', dit: ['La mèche est sèche. Il ne manque que l\'étincelle.'], choix: [oui('L\'allumer', { puis: [{ fait: 'feu_est' }, { son: 'feu' }] })] },
      { titre: 'Brasero éteint', dit: ['La mèche est sèche, mais ni briquet ni braise. Il faudrait quelqu\'un qui porte le feu en lui.'] }],
    porte_pierre: [{ titre: 'Une porte sans poignée', dit: ['Deux flammes sont gravées dans la roche, une de chaque côté. Entre elles, une plume.'] }],
    autel: [
      { si: ['!plume_prise'], titre: 'Une niche dans la roche', signe: '!', dit: ['Une plume de cuivre, posée sur un mouchoir brodé d\'un M. Elle se tourne vers toi, hésite, puis pointe le large.'], choix: [oui('Prendre la plume', { puis: [{ sac: 'plume' }, { fait: 'plume_prise' }, { gain: { xp: 50, ecus: 40 } }] })] },
      { titre: 'Une niche dans la roche', dit: ['Il ne reste que le mouchoir, et un peu de lumière.'] }],

    // --- le port attend ---------------------------------------------------------------------------------------
    coby: [
      { si: ['sabres_rendus'], dit: ['Il y a eu des coups de feu, là-haut ! Dis-moi que tu as un plan. ... Tu n\'as pas de plan.'] },
      { si: ['helmeppo_frappe'], dit: ['Tu as frappé le fils du capitaine ! Et tout le monde avait l\'air tellement... soulagé.', 'Je veux toujours entrer dans la Marine. Mais pas dans celle de Morgan. Est-ce qu\'on peut la réparer de l\'intérieur ?'] },
      { si: ['boulette'], signe: '!', dit: ['Le fils du capitaine fait mettre les gens à genoux en pleine rue. Et les soldats regardent ailleurs. C\'est ça, la Marine ?'] },
      { dit: ['Va voir en ville, je t\'attends ici. Je répète mon discours : « Bonjour, je m\'appelle Coby et je n\'ai presque pas peur. »'] }],
    helmeppo: [
      { signe: '!', dit: [{ recit: 'Helmeppo traverse le port avec ses soldats. Tout le monde doit se mettre à genoux devant lui.' }, 'Plus bas ! PLUS BAS ! Mon père est le capitaine Morgan ! Il peut vous faire fusiller quand il veut !', 'Le prisonnier ? Hé hé hé ! Je lui ai promis de le libérer au bout d\'un mois, et il m\'a cru ! On le fusille AUJOURD\'HUI !'], choix: [
        oui('Lui mettre ton poing dans la figure', { dit: [{ recit: 'Ton poing part tout seul.' }, { qui: 'helmeppo', texte: 'Tu m\'as... TU M\'AS FRAPPÉ ! Même mon père ne m\'a jamais frappé ! Il va tous vous faire exécuter ! PAPAAA !' }, { choeur: 'shells_poing' }, { recit: 'Il s\'enfuit vers la base en hurlant. Il faut libérer le prisonnier avant l\'exécution.' }], puis: [{ fait: 'helmeppo_frappe' }, { son: 'coup' }, { paie: 1 }, { aller: A_LA_BASE }] }),
        oui('Compter jusqu\'à trois, pour te calmer', { dit: [{ recit: 'Un. Il rit. Deux. Il promet de punir aussi la petite Rika.' }, { recit: 'Il n\'y a pas eu de trois.' }, { qui: 'helmeppo', texte: 'Tu m\'as FRAPPÉ ! Mon père va te faire exécuter ! PAPAAA !' }, { choeur: 'shells_poing' }, { recit: 'Il s\'enfuit vers la base en hurlant. Il faut libérer le prisonnier avant l\'exécution.' }], puis: [{ fait: 'helmeppo_frappe' }, { son: 'coup' }, { paie: 1 }, { aller: A_LA_BASE }] })] }],
    escorte: [{ dit: ['Je suis désolé. Je n\'ai pas le droit de dire que je suis désolé. Je n\'ai rien dit.'] }],
    coby_cour: [{ signe: '!', dit: ['Tu as battu Morgan ! Regarde les soldats : ils jettent leurs casquettes en l\'air ! Eux aussi, ils avaient peur de lui !', 'Viens, on redescend au port. J\'ai quelque chose à te dire.'], choix: [oui('Redescendre avec Coby', { puis: [{ aller: AU_PONTON }] }), oui('Rester encore un peu ici', {})] }],
    coby_quai: [
      { signe: '?', dit: ['Morgan est en prison. Cette base va enfin protéger les gens. C\'est cette Marine-là que je veux rejoindre.', 'J\'ai demandé à m\'engager. Mais les soldats m\'ont vu arriver avec toi. S\'ils pensent que je suis un pirate, c\'est fini pour moi...'], choix: [oui('Aller au bout du quai', { puis: [{ fait: 'coby_adieu' }, { paie: 3 }, { scene: 'shells_salut' }] })] }],
    rika_soir: [{ dit: ['Maman a dit que je pouvais mettre du sucre. Tout le temps ! Pour toujours !', 'Quand tu reverras le monsieur du poteau, dis-lui qu\'il y aura toujours une boulette pour lui.'] }],

    // --- la base ---------------------------------------------------------------------------------------
    rika: [
      { si: ['sac:boulette_riz'], dit: ['Il est là, attaché au poteau. Va vite, les soldats font la sieste !'] },
      { si: ['boulette'], signe: '?', dit: ['Il a tout mangé ? Même avec la terre ? Il a dit que c\'était bon ?', 'Je le savais ! Je savais qu\'il était gentil !', 'Helmeppo est parti vers le port, avec des soldats. Il rigolait tout seul. Quand il rigole, il y a toujours quelqu\'un qui pleure après.'], puis: [{ fait: 'rika_saluee' }] },
      { si: ['!rika_vue'], signe: '!', dit: ['Chut ! Baisse-toi ! Les soldats vont nous voir !', 'Le monsieur attaché m\'a sauvée d\'un loup. C\'était le loup d\'Helmeppo, le fils du capitaine. Alors c\'est le monsieur qu\'on a puni. Et il a FAIM.', 'J\'ai fait une boulette de riz toute seule. Au sucre, c\'est meilleur ! Mais les soldats me jettent dehors à chaque fois.', 'Toi, tu peux passer le mur. Tu veux bien la lui porter ?'], puis: [{ fait: ['rika_vue', 'ririka_vue'] }, { sac: 'boulette_riz' }] },
      { dit: ['Moi, quand je serai grande, je ferai un restaurant où les prisonniers mangent gratuit.'] }],
    captif: [
      { si: ['sac:boulette_riz', ...ZORO_AU_POTEAU], signe: '?', dit: ['Encore un curieux. Va-t\'en, ou ils t\'attacheront aussi. ... Qu\'est-ce que tu tiens, là ?'], choix: donner(['boulette', 'zoro_croix']) },
      { si: ['sac:boulette_riz'], signe: '?', dit: ['Grand frère Zoro ! C\'est moi, Johnny ! Ne me regarde pas comme ça, c\'est provisoire !', { qui: 'zoro', texte: 'Johnny. Qu\'est-ce que tu as encore fait ?' }, 'J\'ai tué un loup qui attaquait une petite fille. C\'était celui du fils du capitaine. Dis... c\'est du riz, ça ?'], choix: donner('boulette') },
      { si: ['!boulette', ...ZORO_AU_POTEAU], dit: ['Encore un curieux. Je suis attaché à un poteau, il n\'y a rien d\'autre à voir. Va-t\'en avant qu\'ils te trouvent.', { choeur: 'shells_tours' }] },
      { si: ['!boulette'], dit: ['Grand frère Zoro ! Ne dis rien. Je maîtrise la situation. Je suis attaché, mais je la maîtrise.'] },
      { si: ['sac:sabres', '!helmeppo_frappe'], dit: ['Mes lames ! Garde-les encore un peu. Helmeppo est descendu au port, et il parlait de punir la petite. Va d\'abord l\'arrêter.'] },
      { si: [...PRET, ...ZORO_AU_POTEAU], signe: '?', dit: ['Mon sabre blanc... Il était à une amie. Elle est morte. C\'est à elle que j\'ai fait ma promesse.', 'Réfléchis bien. Si tu me détaches, la Marine nous poursuivra tous les deux.', 'Entre mourir sur ce poteau et devenir pirate, mon choix est fait. Coupe ces cordes. Ils arrivent !'], choix: [oui('Trancher les cordes', { puis: [{ rend: 'sabres' }, { fait: 'sabres_rendus' }, { paie: 2 }, { scene: 'shells_trois_sabres' }, { recrue: 'zoro', niveau: 3 }, { combat: 'G1' }] })] },
      { si: PRET, signe: '?', dit: ['Mon sabre ! Oh, merci ! Coupe vite, ils viennent me fusiller !', { qui: 'zoro', texte: 'Tiens-toi droit, Johnny. On a de la visite.' }, 'Combien ? ... Ah. Tant que ça.'], choix: [oui('Trancher les cordes', { puis: [{ rend: 'sabres' }, { fait: 'sabres_rendus' }, { paie: 2 }, { scene: 'shells_trois_sabres' }, { recrue: 'zoro' }, { combat: 'G1' }] })] },
      { si: ['helmeppo_frappe'], signe: '!', dit: ['Toute la base en parle : tu as frappé Helmeppo. J\'aurais payé cher pour voir ça.', 'Alors il n\'a jamais voulu me libérer. Ils me fusillent aujourd\'hui. Mes sabres sont dans sa chambre. Rapporte-les-moi, et je sors d\'ici.', 'Un garde surveille sa porte. Si tu veux passer sans bruit, il y a une vieille échelle sous la falaise, dans la Gorge.'] },
      { dit: ['J\'ai passé un marché avec Helmeppo : un mois ici, et je suis libre. J\'ai tenu neuf jours. Je tiendrai le reste.', 'Il est descendu au port avec ses soldats. Il riait. Je n\'aime pas quand il rit.'] }],
    croix: [{ titre: 'Le poteau de la cour', dit: ['Au pied du poteau, quelqu\'un a compté les jours à la craie. Neuf traits.'] }],
    croix_vide: [{ titre: 'Le poteau de la cour', dit: ['Il ne reste que des bouts de corde, tranchés net. Un soldat a accroché un seau de fleurs à la traverse.'] }],
    statue: [{ titre: 'Le capitaine Morgan, par le capitaine Morgan', dit: ['Une statue géante de Morgan. Sur le socle : « Ma grandeur ». Les cordes tirent encore dessus.', { si: ['helmeppo_frappe'], texte: 'Un tout petit coup d\'épaule, au bon endroit... Non. Plus tard. Mais tu notes l\'endroit.' }] }],
    statue_brisee: [{ titre: 'Des morceaux du capitaine Morgan', dit: ['La tête a roulé jusqu\'aux pieds. Les soldats s\'en servent pour caler la porte du réfectoire.'] }],
    sentinelle: [
      { si: ['!boulette'], dit: ['Halte. C\'est la chambre de monsieur Helmeppo. Il s\'entraîne à rire devant sa glace. Ne le dérange pas.'] },
      { signe: '!', dit: ['Halte. Personne n\'entre chez monsieur Helmeppo. Même la femme de ménage passe par la fenêtre.'], choix: [
        oui('Livrer un miroir plus grand', { si: ['don:ruse'], dit: ['Encore un ? Il en a déjà quatre. ... Plus grand, tu dis ? Alors entre, entre vite, sinon il va encore me crier dessus !'], puis: [{ fait: ['bureau_ouvert', 'miroir_livre'] }, { gain: { xp: 25 } }] }),
        oui('Passer en force', { puis: [{ combat: 'sentinelle' }] }),
        oui('Chercher un autre chemin', { dit: ['La base est bâtie sur la falaise. Et sous la falaise, il y a la Gorge. Il doit bien y avoir une échelle quelque part.'] })] }],
    ratelier: [
      { si: ['boulette', ...ZORO_AU_POTEAU], titre: 'Le râtelier d\'Helmeppo', signe: '!', dit: ['Trois sabres. L\'un d\'eux a un fourreau blanc, sans une rayure. Quelqu\'un en a pris soin pendant des années.'], choix: [oui('Prendre les trois sabres', { puis: [{ sac: 'sabres' }, { fait: 'sabres_pris' }] })] },
      { si: ['boulette'], titre: 'Le râtelier d\'Helmeppo', signe: '!', dit: ['Un sabre, une étiquette : « Confisqué. À moi. » Sur la garde, un nom gravé au couteau : Johnny. Avec une faute.'], choix: [oui('Prendre le sabre', { puis: [{ sac: 'sabres' }, { fait: 'sabres_pris' }] })] },
      { titre: 'Le râtelier d\'Helmeppo', dit: ['Des sabres confisqués. Il ne doit pas savoir par quel bout ça se tient.'] }],
    ratelier_vide: [{ titre: 'Le râtelier d\'Helmeppo', dit: ['Vide. Il ne reste que l\'étiquette. « À moi », dit-elle. Plus maintenant.'] }],
    portrait: [{ titre: 'Un portrait', dit: ['Helmeppo, par Helmeppo. Il s\'est ajouté trois médailles et une mâchoire.'] }],
    miroir: [{ titre: 'Un très grand miroir', dit: ['Il est usé au milieu, à force d\'être regardé. Sur le bord, un petit mot : « Tu es formidable. Signé : toi. »'] }],
    garde_vigie: [
      { si: ['sabres_rendus'], dit: ['On nous a dit de tirer. J\'ai fermé les yeux. Je crois que j\'ai touché un seau.'] },
      { dit: ['À midi, le capitaine mange, et nous, on fait semblant de dormir. C\'est le seul moment où l\'on ne salue personne.', 'Je ne t\'ai pas vu. Le règlement dit de crier. Mais j\'ai mal à la gorge.'] }],
    G1: [
      { si: [AVANT], signe: '!', dit: ['C\'est MOI qui ai arrêté Kuro, le pirate aux mille plans ! C\'est pour ça que je commande ici ! Cette base, cette ville, ces gens : tout m\'APPARTIENT !', 'Tu as frappé mon fils et libéré mon prisonnier devant tout le monde. Tu comprends que je vais devoir faire un exemple ?', { si: ['equipe:zoro'], qui: 'zoro', texte: 'Il parle beaucoup. Je prends la hache, tu prends le reste ?' }], choix: [oui('Combattre', { puis: [{ combat: 'G1' }] })] }],
    longue_vue: [
      { si: ['ile:ancres'], titre: 'Longue-vue', dit: ['Au sud, une ville aux toits orange. Boum. Une maison vient de disparaître. Quelqu\'un tire au canon.'] },
      { titre: 'Longue-vue', dit: ['Elle est vissée au sol, et tournée vers la ville. On voit très bien l\'intérieur des maisons.'] }],
  };

  const quetes = [
    { cle: 'histoire', nom: 'Le prisonnier de la 153e', genre: 'principale', si: [], bilan: 'Morgan est tombé, et Coby est entré dans la Marine. Reste à trouver une carte de Grand Line. Un pirate en aurait une, plus au sud.', etapes: [
      { fin: ['ririka_vue'], texte: 'Pourquoi toute la ville a-t-elle peur du capitaine Morgan ? Renseigne-toi au Food Foo, le restaurant.', ou: 'ririka' },
      { fin: ['rika_vue'], texte: 'La petite Rika est partie nourrir le prisonnier. Rattrape-la sur la Corniche.', ou: 'rika' },
      { fin: ['boulette'], texte: 'Porte la boulette de riz au prisonnier, dans la cour de la base.', ou: 'captif' },
      { fin: ['helmeppo_frappe'], texte: 'Helmeppo est parti vers le port en riant. Retourne en ville voir ce qu\'il prépare.', ou: 'helmeppo' },
      { fin: ['sabres_pris'], texte: 'Le prisonnier sera fusillé aujourd\'hui ! Prends ses sabres dans la chambre d\'Helmeppo, par la base ou par la Gorge.', ou: [[['bureau_ouvert', 'par_dessous'], 'sentinelle'], ['sabres_pris', 'ratelier']] },
      { fin: ['sabres_rendus'], texte: 'Rends ses sabres au prisonnier, avant l\'exécution.', ou: 'captif' },
      { fin: ['ile:ancres'], texte: 'Bats le capitaine Morgan, dans la cour de la base.', ou: 'G1' },
      { fin: ['coby_adieu'], texte: 'Coby t\'attend sur le ponton.', ou: 'coby_quai' }] },
    { cle: 'veillecap', nom: 'La pierre qui montre le cap', genre: 'secondaire', si: ['mahaut_vue'], bilan: 'Le veille-cap a choisi. Fouille une île, et il te mènera à ce qu\'elle cache encore.', etapes: [
      { fin: ['pierre_trouvee'], texte: 'Trouve une pierre-cap dans la Gorge aux Ancres, par la Corniche.', ou: 'pierre_cap' }, { fin: ['veillecap'], texte: 'Rapporte la pierre-cap à Mahaut.', ou: 'mahaut' }] },
    { cle: 'cachecache', nom: 'Un, deux, trois, cachés', genre: 'secondaire', si: ['cachecache'], bilan: 'Derrière les lianes de la petite plage, un passage mène à la Gorge.', etapes: [
      { fin: ['lou'], texte: 'Trouve Lou, quelque part dans le village.' }, { fin: ['milo'], texte: 'Trouve Milo, quelque part dans le village.' }, { fin: ['pepin'], texte: 'Trouve Pépin, quelque part dans le village.' }, { fin: ['cachecache_fini'], texte: 'Retourne voir Zoé.', ou: 'zoe' }] },
    { cle: 'soupe', nom: 'Le barrage qui gargouille', genre: 'secondaire', si: ['perrin_vu'], bilan: 'Perrin mange enfin à sa faim.', etapes: [
      { fin: ['passage_libre'], texte: 'Perrin garde la Corniche le ventre vide. Au Food Foo, Ririka a peut-être une idée.', ou: 'ririka' }, { fin: ['ile:ancres'], texte: 'Débarrasse Perrin de son capitaine.', ou: 'G1' }, { fin: ['perrin_parti'], texte: 'Retourne voir Perrin au barrage.', ou: 'perrin' }] },
    { cle: 'plume', nom: 'Six générations de Bastingue', genre: 'secondaire', si: ['bastingue_vu'], bilan: 'La plume accordée montre une île que personne ne connaît : l\'Îlot des Veilleurs.', etapes: [
      { fin: ['ancre_prise'], texte: 'Cherche l\'ancre de Bastingue sur la plage, sous la Corniche.', ou: 'ancre_famille' }, { fin: ['ancre_rendue'], texte: 'Rends son ancre à Bastingue, au bout du ponton.', ou: 'bastingue' }, { fin: ['septieme'], texte: 'Bastingue a encore quelque chose à te dire, au bout du ponton.', ou: 'bastingue' }, { fin: ['feux'], texte: 'Allume les deux braseros de la Gorge. Il faut quelqu\'un qui porte la flamme.', ou: 'brasero_est' }, { fin: ['plume_prise'], texte: 'Va voir ce que cachait la porte de pierre.', ou: 'autel' }, { fin: ['plume_dite'], texte: 'Montre la plume accordée à Mahaut.', ou: 'mahaut' }] },
    { cle: 'casserole', nom: 'La casserole de Mahaut', genre: 'secondaire', si: ['plume_dite'], bilan: 'La casserole est rentrée. La soupe aussi a changé.', etapes: [
      { fin: ['ile:veilleurs'], texte: 'Chasse les pillards de l\'Îlot des Veilleurs, sur la carte.' }, { fin: ['casserole'], texte: 'Rapporte la casserole à Mahaut.', ou: 'mahaut' }] },
  ];

  /** Morgan battu sans passer par la cour : ce que l'histoire suppose fait. */
  const ACQUIS = ['ririka_vue', 'rika_vue', 'boulette', 'helmeppo_frappe', 'sabres_pris', 'sabres_rendus'];
  return { debut: 'village', zones: ZONES, gens, objets, scenes, quetes, acquis: ACQUIS,
    attente: 'Un civil, dans MA cour ? Je n\'ai même pas besoin de te regarder pour te mépriser. Dehors.' };
})(typeof ANCRES_ZONES !== 'undefined' ? ANCRES_ZONES : require('./ancres_zones.js'));
if (typeof module !== 'undefined') module.exports = ANCRES;
