// Loguetown : la place de l'echafaud, l'armurerie d'Ipponmatsu, la Derniere Goutte, et le vieux quai sous l'orage.
// Roger, Smoker, Tashigi, Buggy, Alvida et Ipponmatsu viennent du manga ; les paroles, et les autres habitants, sont de nous.
var BOURG_LANTERNE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, adversaire } = PLUME;
  const AVANT = '!ile:lanterne', APRES = 'ile:lanterne';

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'logue', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const place = {
    nom: 'La place de l\'échafaud', sous: 'Personne ne marche au milieu', taille: [36, 23], graine: 41, fete: { si: ['echafaud_vu'], genre: 'pluie_douce' },
    traits: [['boite', 3, 3, 30, 16], ['boite', 3, 3, 30, 1, '^'], ['boite', 14, 19, 8, 4], ['boite', 32, 10, 4, 4], ['pre', 6, 16, 2.4, 1.6], ['pre', 28, 16.5, 2.4, 1.4], ['sentier', 17, 22, 17, 13], ['sentier', 5, 8, 31, 8], ['sentier', 6, 14, 30, 14], ['sentier', 8, 8, 8, 14], ['sentier', 27, 8, 27, 14], ['sentier', 27, 11, 35, 11]],
    batiments: [
      maison('hotel', 5, 5, 5, 0, { taille: 2, type: 'etoile', ferme: 'Hôtel du Dernier Matin. « Chambres avec vue sur l\'échafaud. Supplément. » Il n\'y a plus une chambre de libre depuis vingt-deux ans.' }), maison('souvenirs', 12, 5, 3, 1, { type: 'boulet', ferme: 'Des petits échafauds en bois, des petits Roger en plâtre. Ils ont tous l\'air très tristes. Quelqu\'un s\'est trompé quelque part.' }),
      maison('caserne', 20, 5, 6, 2, { taille: 2, type: 'ancre', ferme: 'La caserne. À travers la porte : « Le capitaine a dit PAS UN. Pas UN pirate. Jamais. Alors tu recomptes. » Une pause. « Zéro, chef. » « Voilà. »' }), maison('notaire', 28, 5, 4, 0, { type: 'plume', ferme: '« Testaments, tous les jours, sans rendez-vous. Remise pour les marins en partance pour Grand Line. »' }),
      maison('berceau', 4, 16, 4, 1, { ferme: 'Une plaque : « Dans une de ces maisons est né Gold Roger. » Dessous, à la main : « Pas la mienne. Arrêtez de sonner. »' }), maison('coin', 26, 16, 4, 2, { ferme: 'Une dame très vieille regarde par la fenêtre. Elle regarde l\'échafaud. Elle le regardait déjà avant toi.' }),
    ],
    choses: [
      chose('echafaud', 'echafaud', 15, 9, 'Regarder l\'échafaud', { l: 5, p: 3, fige: true, si: ['!echafaud_vu'], acces: { dx: 2, dy: 3 } }), chose('echafaud_brise', 'echafaud', 15, 9, 'Regarder les planches', { l: 5, p: 3, teinte: 1, fige: true, si: ['echafaud_vu'], acces: { dx: 2, dy: 3 } }),
      chose('engin', 'engin_smoker', 22, 8, 'Regarder l\'engin', { l: 2, si: [AVANT] }), chose('gerbe', 'gerbe', 13, 12, 'Regarder les fleurs', { plat: true }), coffre('coffre_place', 31, 17),
      adversaire('cirque', 20, 13, { troupe: ['buggy', 'alvida:lisse', 'pirate_recrue'], gagne: ['cirque_battu'], sens: -1, si: ['echafaud_vu', '!cirque_battu', AVANT] }), { cle: 'alvida_place', genre: 'pnj', x: 22, y: 13, sens: -1, si: ['echafaud_vu', '!cirque_battu', AVANT], scene: 'cirque', gens: 'alvida' },
    ],
    meubles: [[4, 9], [11, 9], [24, 9], [31, 9], [11, 15], [23, 15]].map(([x, y]) => ({ meuble: 'lampadaire', x, y })).concat([{ meuble: 'banc', x: 9, y: 12 }, { meuble: 'banc', x: 25, y: 12 }, { meuble: 'massif', x: 17, y: 5 }, { meuble: 'massif', x: 18, y: 5 }, { meuble: 'etal', x: 6, y: 10, l: 2 }]),
  };
  // Le vieux quai : l'orage y arrive en premier.
  const ORAGE = { soleil: ['#c4d0ec', 2.8, [-4, 8, 1]], ciel: ['#8494c0', '#40405a', 1.9], voute: ['#0c101e', '#1c2436', '#364254', '#5a6670'], loin: '#2a3242', nuages: ['#4a5264', '#333a4a', '#202634'], astre: ['#aab4cc', 0.3, 0.6, 3], brume: ['#3c4860', 18, 44], eau: ['#101c30', '#22364e', '#7890a4', '#dce8f0'], air: ['#c4d4ec', 'pluie', 260], bord: '#8a9ab4', etoiles: false };
  const digue = {
    nom: 'Le vieux quai', sous: 'L\'orage est arrivé avant toi', taille: [40, 21], graine: 17, teintes: ORAGE,
    traits: [['terre', 17, 9.5, 17, 6.6, 0.2], ['mont', 15, 1, 12, 1.4, 0.4], ['boite', 0, 9, 4, 3], ['sentier', 0, 10, 33, 10], ['eau', 20, 18.5, 22, 3], ['quai', 22, 13, 9, 3], ['sentier', 26, 10, 26, 13], ['enclos', 6, 3, 5, 5, 8], ['rocaille', 14, 13, 5, 2, 0.2]],
    poses: { G: [22, 10], B: [29, 8], R: [8, 7] }, plus: { G1: { si: [['tashigi_battue', APRES]] } },
    choses: [
      adversaire('tashigi_quai', 13, 10, { troupe: ['tashigi', 'marine_recrue', 'marine_sabreur'], gagne: ['tashigi_battue'], sens: -1, si: ['cirque_battu', '!tashigi_battue', AVANT] }), chose('merry', 'merry', 24, 15, 'Regarder le Merry', { l: 6, p: 2, plat: true, acces: { dx: -1, dy: 0 }, si: ['!depart'] }), coffre('coffre_digue', 8, 5, { sorte: 'quai' }),
      chose('borne_quai', 'panneau', 5, 8, 'Lire le panneau'),
    ],
    meubles: [{ meuble: 'caisses', x: 11, y: 7 }, { meuble: 'tonneau', x: 18, y: 7 }, { meuble: 'tonneau', x: 19, y: 7 }, { meuble: 'lampadaire', x: 15, y: 8 }, { meuble: 'lampadaire', x: 27, y: 8 }, { meuble: 'caisses', x: 32, y: 8 }],
  };
  const armurerie = {
    nom: 'L\'armurerie d\'Ipponmatsu', sous: 'Lames neuves, lames d\'occasion, lames à éviter', biome: 'port', interieur: 'maison', tapis: [{ x: 5, y: 4, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#4a3428', '#6a4c3a', '#8c6a50', '#b08e70'], tapis: ['#5a1f28', '#80303a', '#a84a50', '#d07a78'], murs: { haut: '#c8b898', clair: '#e0d2b4', bas: ['#3a2620', '#583c30', '#7a5644', '#a0785e'] } },
    plan: ['R..R..W..R..E..', '...............', '.K.............', '...............', '...............', '............u..', '...............', 'c.............p', '...............'],
    legende: { R: ['ratelier_sabres', 3], K: ['comptoir', 5], E: ['etagere', 3], u: { genre: 'chose', cle: 'rebut', modele: 'tonneau_sabres', invite: 'Fouiller le tonneau' }, c: ['caisses'] },
  };
  const pub = {
    nom: 'La Dernière Goutte', sous: 'Le dernier verre avant Grand Line', biome: 'port', interieur: 'maison', tapis: [{ x: 7, y: 5, l: 4, p: 2, teinte: 1 }],
    tons: { plancher: ['#5a3a28', '#7c543a', '#a07450', '#c49a74'], tapis: ['#24405a', '#3a6080', '#5c88a8', '#94b8cc'], murs: { haut: '#a88c68', clair: '#c4a880', bas: ['#4a2a20', '#6a4030', '#8c5a44', '#b07e62'] } },
    plan: ['B..B..W..N.....', '...............', '.K.............', '...............', '......t...t....', '.....o..o.o....', '...............', 'a..............', '...............'],
    legende: { B: ['bouteilles', 3], K: ['comptoir', 5], N: { genre: 'chose', cle: 'planche_thon', modele: 'carte_murale', l: 3, plat: true, invite: 'Regarder la grande planche', acces: { dx: 1, dy: 1 } } },
    choses: [chose('tabouret_roi', 'tabouret', 12, 2, 'Regarder le tabouret')],
  };

  const gens = {
    gazette: { nom: 'Gazette, crieuse de journaux', id: 'v_suie', ou: [26, 12], sens: -1 }, bastaing: { nom: 'Bastaing, vieux charpentier', id: 'v_paupiere', ou: [30, 12], sens: -1 }, grondin: { nom: 'Grondin, poissonnier', id: 'v_lumignon', ou: [20, 10], sens: -1 }, praline: { nom: 'Praline, glacière', id: 'v_cierge', ou: [8, 14], sens: 1 },
    ipponmatsu: { nom: 'Ipponmatsu, armurier', id: 'v_ipponmatsu', zone: 'armurerie', ou: [8, 2], sens: 1 }, tashigi: { nom: 'Une jeune femme à lunettes', id: 'tashigi', zone: 'armurerie', ou: [10, 4], sens: -1, si: ['!echafaud_vu', AVANT] }, gousset: { nom: 'Gousset, cabaretier', id: 'v_pleinjour', zone: 'pub', ou: [8, 2], sens: 1 },
    lili: { nom: 'Lili, six ans', id: 'v_noctule', zone: 'place', ou: [11, 13], sens: 1 }, scabieuse: { nom: 'Dame Scabieuse, fleuriste', id: 'v_ombrelle', zone: 'place', ou: [8, 10], sens: 1 }, crachin: { nom: 'Brigadier Crachin', id: 'v_sombreval', zone: 'place', ou: [21, 11], sens: -1, si: [['!echafaud_vu', 'cirque_battu']] },
    smoker: { nom: 'Capitaine Smoker', id: 'smoker', zone: 'place', ou: [24, 10], sens: -1, si: ['place_vue', '!echafaud_vu', AVANT] }, cirque: { nom: 'Buggy le Clown', id: 'buggy' }, alvida: { nom: 'Alvida', id: 'alvida_lisse' }, tashigi_quai: { nom: 'Tashigi, sergente-chef', id: 'tashigi' },
  };
  const objets = { cinq_boules: { nom: 'Une glace à cinq boules', texte: 'Fraise, vanille, menthe, orange, et une bleue que personne n\'explique. Ne pas courir.' } };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    crachin: [
      { si: ['scabieuse_vue', '!t_garde'], signe: '?', dit: ['Son visage, à ce moment-là ? J\'étais au premier rang, le dos tourné. C\'était mon poste : surveiller la foule.', 'Mais je peux vous dire ce que j\'ai vu, moi. J\'ai vu dix mille personnes. Et à la dernière seconde, elles ont toutes ouvert la bouche en même temps. Comme quand on voit quelque chose de beau.'], puis: [{ fait: 't_garde' }] },
      { si: ['cirque_battu'], dit: ['Vingt-deux ans que je le garde, ce tas de planches. Et le ciel me le casse un jour où j\'étais aux toilettes.'] },
      { si: ['place_vue'], dit: ['Interdit de monter ! C\'est écrit ! C\'est écrit où ? ... C\'était écrit. Un pirate a volé le panneau.'] },
      { signe: '!', dit: ['Halte ! On regarde, on ne touche pas ! Interdiction de grimper sur l\'échafaud, ordre du capitaine Smoker !', 'C\'est ici qu\'ils l\'ont tué, oui. Le Roi. Tous les gamins du monde en rêvent. Il y en a un qui essaie de grimper là-haut, en moyenne, tous les mois. On retrouve leurs chaussures.'] },
    ],
    echafaud: [
      { si: ['!place_vue'], signe: '!', titre: 'L\'échafaud', dit: ['C\'est donc là. Quatre poteaux, une échelle, un plancher. C\'est plus petit que dans les histoires. C\'est plus haut, aussi.', 'Un homme est monté ici en ayant tout. Il est redescendu en ayant mis le monde entier en route. Même toi, d\'une certaine façon.', { choeur: 'logue_place', combien: 2 }, 'Tu veux voir ce qu\'il a vu, de là-haut. Mais le brigadier te regarde. Et d\'abord, il y a les courses : on ne va pas sur Grand Line les mains vides.'], puis: [{ fait: 'place_vue' }, { paie: 1 }] },
      { si: ['smoker_vu'], signe: '!', titre: 'L\'échafaud', dit: ['Le brigadier se mouche. Le capitaine Smoker regarde ailleurs. L\'échelle est là, à trois pas. Le ciel est devenu violet, d\'un seul coup.', 'Juste une minute. Juste pour voir la mer, de là où il l\'a vue.'], choix: [oui('Grimper tout en haut', { puis: [{ fait: 'echafaud_vu' }, { scene: 'logue_echafaud' }] })] },
      { si: ['sabre_essaye'], titre: 'L\'échafaud', dit: ['Le brigadier Crachin ne te quitte pas des yeux. Et quelqu\'un d\'autre non plus : un grand type, avec deux cigares allumés en même temps, à droite, près de son drôle d\'engin.'] },
      { titre: 'L\'échafaud', dit: ['Quatre poteaux, une échelle, un plancher. Le brigadier Crachin a les yeux sur toi. Reviens quand il pensera à autre chose. En attendant, l\'armurerie est au port, en haut des marches.'] },
    ],
    echafaud_brise: [{ si: [APRES], titre: 'Ce qui reste de l\'échafaud', dit: ['Des planches noires, une odeur de soufre. Quelqu\'un a posé une fleur au milieu. Quelqu\'un d\'autre a gravé, à la pointe du couteau : « ICI, DEUX FOIS. »'] }, { titre: 'Ce qui reste de l\'échafaud', dit: ['La foudre l\'a fendu de haut en bas. Le bois fume encore sous la pluie. Pas une planche ne t\'est tombée dessus. Pas une.'] }],
    ipponmatsu: [
      { si: ['scabieuse_vue', '!t_ippon'], signe: '?', dit: ['Le jour du Roi ? J\'avais une boutique toute neuve. J\'ai vendu quatre cents sabres dans la semaine. QUATRE CENTS. À des boulangers. À des professeurs.', 'Je leur demandais : pourquoi ? Ils me répondaient tous pareil : « Vous avez vu sa tête, quand il l\'a dit ? » Moi, j\'étais à la caisse. Je n\'ai rien vu du tout.'], puis: [{ fait: 't_ippon' }] },
      { si: ['sabre_essaye', '!echafaud_vu'], dit: ['Ne me la rendez pas. Une lame pareille choisit. Moi, je ne suis que le monsieur qui tient la caisse. ... Et bouche cousue, pour mon escroquerie.'] },
      { si: ['sabre_essaye'], dit: ['Vous êtes encore en vie ? Avec Kitetsu à bord ? ... Pardon. C\'est un compliment. Je crois.'] },
      { si: ['place_vue'], signe: '!', dit: ['Bienvenue, bienvenue ! Ipponmatsu, armurier de père en fils ! Un sabre ? Pour un si grand voyage, il vous faut du neuf, du brillant, du CHER !', { qui: 'zoro', texte: 'J\'ai cent mille berrys. Il m\'en faut deux.' }, 'Cent mille ? Pour DEUX ? Alors c\'est le tonneau, au fond. Cinquante mille pièce. C\'est de la ferraille, je ne garantis rien, je ne reprends rien.', 'Son sourire tombe. Dans le tonneau, au milieu des lames rouillées, il y en a une qui n\'est pas rouillée. Et elle a l\'air de te regarder.'], choix: [oui('Prendre la lame du tonneau', { puis: [{ fait: 'sabre_essaye' }, { paie: 1 }, { scene: 'logue_kitetsu' }] })] },
      { dit: ['Bienvenue ! Prenez votre temps. Les pirates commencent tous par aller voir l\'échafaud, là-haut. Ensuite, ils viennent ici. Ensuite, le capitaine Smoker les arrête. C\'est réglé comme du papier à musique.'] },
    ],
    tashigi: [
      { si: ['sabre_essaye'], dit: ['Une lame maudite, et elle a tourné AUTOUR ! ... Je note. Je note tout. Un jour, je rassemblerai tous les grands sabres du monde, ceux que des crapules tiennent dans leurs mains sales.', 'Vous, vous avez l\'air de quelqu\'un de bien. Ça se voit tout de suite. Je me trompe rarement.'] },
      { signe: '?', dit: ['Oh ! Pardon ! Je parlais à ce portemanteau. ... Ah, non, c\'est VOUS. Attendez, mes lunettes. Elles sont sur ma tête. Voilà.', 'Vous venez pour un sabre ? Regardez bien la garde. Regardez le fil. Un sabre, ça se lit. Moi, j\'en ai lu trois cent quarante. Je dors avec le catalogue.'] },
    ],
    smoker: [
      { si: ['smoker_vu'], dit: ['Encore là ? Belle journée pour repartir. Avant l\'averse.'] },
      { si: ['sabre_essaye'], signe: '!', dit: ['Grand, large, deux cigares allumés, une dizaine d\'autres attachés au blouson. Autour de lui, la place est vide sur dix pas. Même les pigeons font le tour.', 'Une petite fille arrive en courant, le nez levé, une glace à la main. Elle ne regarde pas devant elle. Tout le monde voit ce qui va se passer. Personne n\'a le temps de crier.'], choix: [oui('Regarder', { puis: [{ fait: 'smoker_vu' }, { paie: 1 }, { scene: 'logue_smoker' }] })] },
      { dit: ['Tu regardes l\'échafaud. Ils le regardent tous. ... Fais tes courses, et repars par où tu es venu.'] },
    ],
    cirque: [{ si: [AVANT], signe: '!', dit: ['Koff... koff... Qui a mis de la foudre dans mon SPECTACLE ? C\'ÉTAIT MON NUMÉRO ! Mon plus beau numéro ! Il y avait une ENTRÉE EN MUSIQUE !', { qui: 'alvida', texte: 'Il souriait. Tu as vu, Buggy ? Au moment où la lame tombait, il souriait. ... C\'est encore plus beau que ma peau. Je suis presque vexée.' }, 'La place entière recule. Le clown rassemble ses morceaux, un par un. Il lui en manque un. Il le retrouve.'], choix: [oui('Finir le numéro', { puis: [{ combat: 'cirque' }] })] }],
    tashigi_quai: [{ dit: ['Arrêtez-vous ! ... C\'est vous. C\'est VOUS. Le sabre maudit, la boutique. J\'ai dit que vous aviez l\'air de quelqu\'un de bien. Je l\'ai dit À VOIX HAUTE.', { qui: 'zoro', texte: 'Je ne t\'ai jamais dit que je n\'étais pas pirate. Tu ne m\'as pas demandé.' }, { qui: 'nami', texte: 'Pas le temps ! Le Merry tire sur ses amarres, et le vent tourne !' }, 'Elle ne sort pas ses lunettes. Elle pleure un peu, sous la pluie. Sa lame, elle, ne tremble pas du tout : « Je suis la sergente-chef Tashigi. Rendez-moi Kitetsu. Vous ne passerez pas. »'], choix: [oui('Passer quand même', { puis: [{ combat: 'tashigi_quai' }] })] }],
    G1: [{ si: [AVANT], signe: '!', dit: ['La pluie fait un trou, au milieu du quai. Dans le trou, il y a lui. Il ne se presse pas. Il n\'a jamais eu besoin de se presser.', 'Pas un pirate n\'est ressorti de cette ville depuis que j\'y suis. Pas UN. Ce n\'est pas une fierté. C\'est un métier.', 'Tout à l\'heure, là-haut, tu as souri. J\'ai connu un homme qui a souri au même endroit. Alors tu comprends que je ne peux pas te laisser prendre la mer.', { qui: 'usopp', texte: 'J\'ai tiré ! Je l\'ai TOUCHÉ ! C\'est passé À TRAVERS ! C\'est de la fumée ! ON NE TAPE PAS SUR DE LA FUMÉE !' }, 'Ses bras se défont en nuages blancs. On ne le battra pas. On peut seulement tenir debout, jusqu\'à ce que le vent se lève.'], choix: [oui('Tenir', { puis: [{ combat: 'G1' }] })] }],
    merry: [
      { si: [APRES], signe: '!', titre: 'Le Vogue Merry', dit: ['Il se cabre au bout de sa corde comme un vrai mouton. La voile claque. Le vent souffle droit vers une lumière minuscule, tout au bout de la nuit : un phare.', { qui: 'nami', texte: 'On l\'appelle le phare guide. Il montre l\'entrée de Grand Line. C\'est MAINTENANT, ou c\'est jamais !' }], choix: [oui('Sauter à bord', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'logue_promesses' }] })] },
      { titre: 'Le Vogue Merry', dit: ['Il tire sur ses amarres. Quelqu\'un a essayé d\'y mettre le feu, mais il pleut trop. Entre lui et toi, il y a le quai. Et sur le quai, il y a de la fumée blanche.'] },
    ],
  };
  const detours = {
    scabieuse: [
      { si: ['temoins_dits'], dit: ['Il souriait. ... Je vais changer de fleurs, je crois. Vingt-deux ans que j\'apporte des blanches. Il aurait préféré des rouges.'] },
      { si: ['t_charpentier', 't_poisson', 't_ippon', 't_garde'], signe: '?', dit: ['Le vieux charpentier l\'a entendu rire dans l\'échelle. Le poissonnier a vu le bourreau reculer. L\'armurier a vendu quatre cents sabres. Et la foule a ouvert la bouche, comme devant quelque chose de beau.', 'Alors il n\'avait pas peur. Il... il SOURIAIT. C\'est ça ? Il est mort en souriant ?', 'Quand j\'étais petite, je croyais que j\'apportais des fleurs à quelqu\'un de triste. ... Merci. Tenez. C\'est vingt-deux ans de pourboires. Je n\'en ai plus besoin, je les gardais pour avoir la réponse.'], puis: [{ fait: 'temoins_dits' }, { paie: 2 }] },
      { si: ['scabieuse_vue'], dit: ['Bastaing a construit l\'échafaud. Grondin vendait déjà son poisson au premier rang. Ipponmatsu et le brigadier Crachin étaient là aussi. Moi, j\'avais neuf ans, et un chapeau devant les yeux.'] },
      { signe: '!', dit: ['Une fleur ? Elles ne sont pas à vendre, celles-là. Je les pose ici tous les ans, à la même date. J\'avais neuf ans, le jour où ils l\'ont tué.', 'J\'étais là. Mais il y avait un grand monsieur avec un grand chapeau, juste devant moi. J\'ai tout entendu, et je n\'ai rien vu. Vingt-deux ans que je me demande quelle tête il faisait.', 'Vous qui parlez à tout le monde... Demandez-leur, voulez-vous ? À moi, ils disent toujours : « Allons, c\'est du passé. »'], puis: [{ fait: 'scabieuse_vue' }] },
    ],
    bastaing: [
      { si: ['scabieuse_vue', '!t_charpentier'], signe: '?', dit: ['L\'échafaud, c\'est moi. Quatre poteaux de chêne. On m\'avait dit : « Solide. Il ne faut pas qu\'il s\'échappe. » S\'échapper ! Il s\'était rendu tout seul !', 'J\'étais dessous, pour tenir l\'échelle. Il est passé à un pas de moi, avec ses chaînes. Il a regardé mon travail, et il a ri. « Belle charpente », il a dit. Et il est monté comme on rentre chez soi.'], puis: [{ fait: 't_charpentier' }] },
      { si: ['echafaud_vu'], dit: ['Fendu en deux. Du chêne de cent ans ! Je suis vexé, et je suis soulagé. Je n\'ai jamais aimé que ce soit ça, mon œuvre la plus connue.'] },
      { dit: ['Je fais des chaises, maintenant. Personne n\'est jamais mort sur une de mes chaises. Enfin. Un cousin. Mais il était très vieux.'] },
    ],
    grondin: [
      { si: ['thon_vu', 'planche_lue', '!thon_gagne'], signe: '?', dit: ['Alors, capitaine ? Regarde ces oreilles ! Regarde cette trompe ! De quelle mer il vient, mon thon-éléphant ? Une seule réponse par client. Bon. Trois.'], choix: [
        oui('De North Blue', { si: ['!faux_nord'], dit: ['Dans la neige ? Avec des oreilles pareilles ? Elles gèleraient, malheureux !'], puis: [{ fait: 'faux_nord' }] }), oui('D\'East Blue', { si: ['!faux_est'], dit: ['D\'ICI ? Si on avait ça ici, je ne vendrais pas des sardines depuis trente ans !'], puis: [{ fait: 'faux_est' }] }),
        oui('De South Blue', { dit: ['SOUTH BLUE ! Exactement ! Il a traversé la moitié du monde, et il est venu se jeter dans MON filet !', { qui: 'prince', texte: 'Un poisson du sud, à l\'est... Alors les mers se touchent, quelque part. ... Donnez-moi ce thon. Je le porte. Personne d\'autre ne le touche.' }, 'Il est à toi, tête, queue et trompe. Dis à ton cuisinier de garder les joues pour lui. C\'est la règle, avec les bêtes nobles.'], puis: [{ fait: 'thon_gagne' }, { paie: 2 }] }),
      ] },
      { si: ['scabieuse_vue', '!t_poisson'], signe: '?', dit: ['Le Roi ? J\'étais au premier rang, avec mon étal. Bonne place, mauvaises ventes.', 'Je vais te dire ce que personne ne raconte. Quand il a parlé du trésor, les deux bourreaux ont reculé d\'un pas. DEUX soldats, avec des lances ! Devant un homme à genoux, enchaîné. Lui, il n\'a pas bougé. C\'était eux, les prisonniers.'], puis: [{ fait: 't_poisson' }] },
      { si: ['thon_gagne'], dit: ['Plus de thon ! Il me reste des sardines. Elles ont de toutes petites oreilles. Il faut les imaginer.'] },
      { si: ['thon_vu'], dit: ['Tu ne sais pas ? Va réfléchir devant un verre. À la Dernière Goutte, en haut des marches, il y a une grande planche de poissons au mur. Je dis ça, je ne dis rien.'] },
      { signe: '!', dit: ['Approchez ! Un thon-ÉLÉPHANT ! Trois mètres, deux oreilles, une trompe ! Je n\'en ai jamais vu de ma vie, et j\'en ai vu, des trucs !', 'Je ne le VENDS pas. Je le donne à celui qui saura me dire de quelle mer il vient. Une bête comme ça, ça mérite quelqu\'un qui s\'y connaît.'], puis: [{ fait: 'thon_vu' }] },
    ],
    planche_thon: [
      { si: ['thon_vu', '!planche_lue'], signe: '!', titre: '« Poissons des quatre mers »', dit: ['Une vieille planche peinte, pleine de taches de bière. North Blue : le hareng à moufles. West Blue : la sole à lunettes. East Blue : la sardine. Juste la sardine.', 'Et en bas, à South Blue, avec des oreilles comme des nageoires : le thon-éléphant. Quelqu\'un a ajouté au crayon : « Il existe un endroit où ils se croisent TOUS. » Et quelqu\'un d\'autre : « Va te coucher. »'], puis: [{ fait: 'planche_lue' }] },
      { titre: '« Poissons des quatre mers »', dit: ['North, South, East, West. Quatre mers, quatre coins de la planche. Au milieu, là où les coins se touchent, le peintre n\'a rien mis. Ou bien ça s\'est effacé.'] },
    ],
    gousset: [
      { si: [APRES], dit: ['La foudre, le vent, et tu es passé. Je te garde un tabouret. À côté du sien.'] },
      { si: ['smoker_vu'], dit: ['Tu as croisé Smoker ? Et tu MARCHES encore ? Alors il ne sait pas qui tu es. Bois vite. Et ne grimpe sur rien.'] },
      { dit: ['Un verre ? C\'est le dernier avant Grand Line. Pour beaucoup, c\'est le dernier tout court. Je ne le dis jamais avant qu\'ils aient payé.', 'Ça se vide, tu sais. Avant, c\'était plein tous les soirs, des pirates, des rêveurs, des menteurs. Et puis on nous a envoyé un capitaine qui fume. Plus un seul n\'est ressorti de la ville.'] },
    ],
    lili: [
      { si: ['glace_rendue'], dit: ['Il en reste TROIS. J\'en ai mangé deux. J\'ai froid aux yeux.'] },
      { si: ['sac:cinq_boules'], signe: '?', dit: ['CINQ ! Il y en a CINQ ! Elle est plus haute que ma tête !', 'Le monsieur qui fume, il a dit qu\'il était désolé pour son pantalon. C\'est la première fois qu\'un grand me demande pardon. Il est gentil. Il fait juste semblant d\'être un nuage.', 'Tiens. C\'est ma plus belle bille. Elle est tombée d\'un pirate. Il a dit qu\'elle avait vu le bout du monde.'], puis: [{ rend: 'cinq_boules' }, { fait: 'glace_rendue' }, { paie: 2 }] },
      { si: ['smoker_vu'], signe: '!', dit: ['Il m\'a donné des sous pour une glace à cinq boules. CINQ. Mais la glacière est au port, et maman ne veut pas que je descende. Il y a des pirates.', 'Tu veux bien y aller, toi ? Tu n\'as pas l\'air d\'un pirate. Tu as l\'air de quelqu\'un qui a perdu ses parents.'], puis: [{ fait: 'lili_vue' }] },
      { dit: ['J\'ai une glace ! Elle a DEUX boules ! Je vais faire le tour de la place sans la faire tomber. En courant.'] },
    ],
    praline: [
      { si: ['lili_vue', '!glace_prise'], signe: '!', dit: ['Cinq boules ? Sur UN cornet ? C\'est contre toutes les lois de... C\'est pour qui ? Pour la petite ? C\'est le capitaine Smoker qui PAIE ?', 'La dernière fois, il a payé un cerf-volant. La fois d\'avant, un chaton. Il croit que personne ne remarque. Tenez, cinq. Marchez comme si vous portiez une bombe.'], puis: [{ sac: 'cinq_boules' }, { fait: 'glace_prise' }] },
      { dit: ['Fraise, vanille, menthe, orange ! Et la bleue ! Ne me demandez pas à quoi est la bleue. Elle était là quand j\'ai repris la boutique.'] },
    ],
    gazette: [
      { si: [APRES], dit: ['ÉDITION SPÉCIALE ! Un pirate est SORTI de Loguetown ! Le capitaine Smoker le poursuit EN PERSONNE ! ... C\'est toi ? C\'est TOI ! Signe là !'] },
      { dit: ['Demandez le journal ! Une nouvelle prime à East Blue, trente millions, la plus grosse de la région ! La photo est ridicule, il SOURIT !', 'Elle regarde le journal. Elle te regarde. Elle regarde le journal. « ... Vous avez un cousin ? »'] },
    ],
    avis: [{ titre: 'Le mur des avis', dit: ['Des dizaines d\'affiches, toutes barrées d\'une croix, toutes signées d\'une brûlure de cigare. Une seule est neuve. Trente millions. Quelqu\'un a dessiné une moustache dessus. Elle te va plutôt bien.'] }],
    rebut: [{ si: ['sabre_essaye'], titre: 'Le tonneau du fond', dit: ['Que de la rouille. Et une place vide, bien nette, comme si personne n\'avait jamais osé poser une autre lame contre celle-là.'] }, { titre: 'Le tonneau du fond', dit: ['« 50 000 berrys pièce. Ni repris, ni échangés, ni enterrés avec vous. » Il fait plus froid, au-dessus de ce tonneau.'] }],
    tabouret_roi: [{ titre: 'Un tabouret vide', dit: ['Une étiquette : « Réservé. » Gousset hausse les épaules : « Il a bu là, la veille. Un inconnu, un grand rieur, avec une moustache. Il a payé une tournée à toute la salle. On ne savait pas qui c\'était. On l\'a su le lendemain. »'] }],
    engin: [{ titre: 'L\'engin du capitaine', dit: ['Trois roues, pas de chaudière, pas de charbon. Une plaque : « NE PAS TOUCHER. ÇA MARCHE À LA FUMÉE. LA MIENNE. »'] }],
    gerbe: [{ si: ['temoins_dits'], titre: 'Des fleurs', dit: ['Rouges, cette fois. Et un petit mot : « Merci. J\'ai enfin vu votre tête. »'] }, { titre: 'Des fleurs', dit: ['Blanches, fraîches de ce matin. Pas de nom, pas de mot. Il y en a vingt-deux.'] }],
    borne_quai: [{ titre: 'Un vieux panneau', dit: ['« VIEUX QUAI. Départs pour Grand Line. » En dessous, quelqu\'un tenait le compte des bateaux partis. Une autre main tenait le compte des bateaux revenus. La deuxième colonne est très propre.'] }],
  };

  return {
    lieux: { place, digue, armurerie, pub }, gens, objets, scenes: { ...histoire, ...detours }, acquis: ['place_vue', 'sabre_essaye', 'smoker_vu', 'echafaud_vu', 'cirque_battu', 'tashigi_battue'],
    fete: { si: [APRES], genre: 'pluie_douce' }, embleme: { genre: 'chose', modele: 'echafaud', x: 17, y: 5, l: 5, p: 3 },
    chemins: [
      { de: 'ile', a: 'place', porte: { x: 7, y: 4, modele: 'portique', sorte: 'fanions', invite: 'Monter à la place' }, sortie: { x: 16, y: 22, sens: 'sud', l: 3 } },
      { de: 'place', a: 'digue', porte: { x: 33, y: 11, modele: 'portique', sorte: 'lanternes', invite: 'Courir au vieux quai', serrure: ['cirque_battu'], ferme: 'La route du vieux quai, là où le Merry est caché. Pas encore. Il te reste quelque chose à voir ici, et tu le sais.' }, sortie: { x: 0, y: 9, sens: 'ouest', l: 3 } },
    ],
    choses: [chose('avis', 'mur_avis', 22, 11, 'Lire les avis', { l: 2 })],
    histoire: {
      nom: 'La ville du début et de la fin', bilan: 'La foudre, la fumée, le vent, et cinq promesses sur un tonneau. Grand Line est droit devant.', etapes: [
        { fin: ['place_vue'], texte: 'Monte voir l\'échafaud du Roi des pirates, par le portique du nord-ouest.', ou: 'echafaud' }, { fin: ['sabre_essaye'], texte: 'Fais les courses : l\'armurerie d\'Ipponmatsu est au port, en haut des marches.', ou: 'ipponmatsu' }, { fin: ['smoker_vu'], texte: 'Remonte sur la place. Un grand type fume deux cigares à la fois.', ou: 'smoker' },
        { fin: ['echafaud_vu'], texte: 'Le brigadier regarde ailleurs. L\'échafaud est à trois pas.', ou: 'echafaud' }, { fin: ['cirque_battu'], texte: 'Buggy et Alvida barrent la place. Débarrasse-toi d\'eux.', ou: 'cirque' }, { fin: ['tashigi_battue'], texte: 'Cours au vieux quai, à l\'est de la place. Le Merry t\'attend.', ou: 'tashigi_quai' },
        { fin: [APRES], texte: 'Smoker ferme le quai. On ne frappe pas la fumée : tiens bon.', ou: 'G1' }, { fin: ['depart'], texte: 'Saute à bord du Merry, au bout du quai !', ou: 'merry' },
      ],
    },
    quetes: [
      { cle: 'temoins', nom: 'La tête qu\'il faisait', si: ['scabieuse_vue'], etapes: [{ fin: ['t_charpentier', 't_poisson', 't_ippon', 't_garde'], texte: 'Interroge ceux qui étaient là : {n} sur 4. Bastaing, Grondin, Ipponmatsu, Crachin.', ou: [['t_charpentier', 'bastaing'], ['t_poisson', 'grondin'], ['t_ippon', 'ipponmatsu'], ['t_garde', 'crachin']] }, { fin: ['temoins_dits'], texte: 'Raconte à Dame Scabieuse ce qu\'ils ont vu.', ou: 'scabieuse' }], bilan: 'Il est mort en souriant. Une fleuriste le sait enfin.' },
      { cle: 'glace', nom: 'Cinq boules', si: ['lili_vue'], etapes: [{ fin: ['glace_prise'], texte: 'Va chercher la glace de Lili chez Praline, au port.', ou: 'praline' }, { fin: ['glace_rendue'], texte: 'Rapporte la glace à Lili, sur la place. Sans courir.', ou: 'lili' }], bilan: 'Cinq boules, zéro sur un pantalon.' },
      { cle: 'thon', nom: 'Un thon avec des oreilles', si: ['thon_vu'], etapes: [{ fin: ['planche_lue'], texte: 'De quelle mer vient ce thon ? Il y a une planche de poissons à la Dernière Goutte.', ou: 'planche_thon' }, { fin: ['thon_gagne'], texte: 'Donne la réponse à Grondin, le poissonnier, au port.', ou: 'grondin' }], bilan: 'Un poisson du sud, pêché à l\'est. Les mers se touchent quelque part.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_LANTERNE;
