// Fond-de-Marmite, le village des Trois Marmites : bati au fond d'une marmite oubliee, ou il fait un peu plus chaud chaque matin. Lieux, habitants et histoire originaux.
var BOURG_MARMITES = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire } = PLUME;

  const FRAIS = ['feu_eteint'], CHAUD = ['!feu_eteint'], PREUVES = ['oeuf_pris', 'chiffres_grattes', 'serviette_prise'], HABITS = ['habit_navarin', 'habit_ciboulette', 'habit_croute'];
  const TABLIER = 'Le tablier sans une brûlure', PANTALON = 'Le pantalon aux genoux doublés', MANTEAU = 'Le manteau en grosse laine';
  /** Une chose en deux etats, sur la meme case : avant, puis apres le fait `fait`. */
  const avantApres = (cle, modele, x, y, invite, fait, plus = {}) => [chose(cle, modele, x, y, invite, { ...plus, teinte: 0, si: ['!' + fait] }), chose(cle + '_apres', modele, x, y, invite, { ...plus, teinte: 1, si: [fait], scene: cle })];

  // --- le village, au fond de la marmite ----------------------------------------------------------
  const FONTE = ['#24232c', '#3a3844', '#54525f', '#7a7786'], CUIVRE = ['#7a4028', '#9c5836', '#c07848', '#e0a06a'], TERREAU = ['#6e4a2c', '#8c6238', '#ab7d4a', '#cb9e64'];
  const maison = (cle, x, y, l, plus) => ({ cle, modele: 'logis', sorte: 'marmites', x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const legume = (sorte, x, y) => ({ meuble: 'legume', sorte, x, y });
  const bourg = {
    nom: 'Fond-de-Marmite', sous: 'Ici, on mijote', taille: [36, 24], graine: 52, fond: '^', fete: { si: FRAIS, genre: 'bulles' },
    teintes: {
      fonte: true, lave: false, eau: ['#1c1b22', '#24232c', '#2a2830', '#33313c'], sols: { nu: ['terre', TERREAU], terre: ['terre', TERREAU], herbe: ['herbe', ['#3f5a24', '#5a7a2e', '#7fa03c', '#abc656', '#d8e488']], dalle: ['tole', CUIVRE], crete: ['tole', FONTE] }, cote: ['#2a2830', '#423f4b', '#5e5a68', '#837e8e'], dessus: FONTE,
      soleil: ['#ffdca0', 2.4, [-4, 8, 3]], ciel: ['#f0b878', '#6a3a2c', 1.45], brume: ['#c89468', 22, 50], voute: ['#3a2430', '#7a4436', '#cc7a3a', '#ffcf72'], loin: '#3a2c34', air: ['#fff0d8', 'poussiere', 70], bord: '#ffd8a0',
    },
    traits: [
      ['clairiere', 17.5, 13, 15.8, 8.8, 0.25], ['boite', 12, 9, 12, 8, '_'], ['boite', 16, 17, 4, 7, '_'], ['pre', 7, 17, 4.4, 3], ['fleurs', 5, 18, 1.4, 1], ['pre', 28, 18, 3, 1.8],
      ['sentier', 12, 11, 7, 11, 7, 10], ['sentier', 23, 11, 29, 11, 29, 10], ['sentier', 17, 9, 17, 7], ['sentier', 23, 13, 31, 13], ['sentier', 12, 15, 10, 15], ['rocaille', 17.5, 13, 15, 8, 0.03],
    ],
    batiments: [
      maison('mairie', 15, 5, 5, { dans: 'mairie', type: 'feuille', teinte: 2, taille: 2 }), maison('taverne', 5, 8, 5, { dans: 'taverne', type: 'chope', teinte: 0 }), maison('degre', 27, 8, 4, { dans: 'chez_degre', type: 'oeil', teinte: 1 }),
      maison('mirliton', 25, 15, 4, { type: 'fil', teinte: 0, ferme: [{ si: FRAIS, texte: 'Une pancarte : « Je couds dehors, à la lumière. Et parce que c\'est agréable, dehors, maintenant. »' }, 'Une pancarte : « Fermé. Mes aiguilles ont ramolli. »'] }),
    ],
    choses: [
      ...avantApres('bain', 'bain_public', 15, 11, 'Regarder le bain', 'feu_eteint', { l: 5, p: 3, fige: true }), chose('serviette_posee', 'serviette', 14, 12, 'Regarder la serviette', { plat: true, si: ['vapeur_sorti'] }),
      chose('thermometre', 'thermometre', 21, 8, 'Regarder le thermomètre', { teinte: 0, si: ['!chiffres_grattes'] }), chose('thermometre_gratte', 'thermometre', 21, 8, 'Lire le thermomètre', { teinte: 1, si: ['chiffres_grattes', '!feu_eteint'], scene: 'thermometre' }), chose('thermometre_frais', 'thermometre', 21, 8, 'Lire le thermomètre', { teinte: 2, si: ['chiffres_grattes', 'feu_eteint'], scene: 'thermometre' }),
      ...avantApres('carotte', 'carotte_geante', 5, 16, 'Regarder la carotte', 'carotte_sortie', { l: 3, p: 2, fige: true }), coffre('coffre_carotte', 5, 19, { si: ['carotte_sortie'] }),
      chose('tringle', 'portant', 21, 17, 'Regarder les habits', { l: 3, teinte: 1, si: CHAUD }), chose('manteaux', 'portant', 21, 17, 'Regarder les habits', { l: 3, teinte: 0, si: FRAIS, scene: 'tringle' }),
      chose('couvercle', 'couvercle_geant', 22, 5, 'Regarder le couvercle', { l: 5, fige: true }), chose('pancarte', 'ecriteau_penche', 15, 20, 'Lire l\'écriteau'),
    ],
    meubles: [
      { meuble: 'anse_geante', x: 11, y: 5, l: 3 }, legume(1, 4, 14), legume(2, 9, 19), legume(3, 11, 18), legume(5, 3, 17), legume(4, 30, 18), legume(3, 28, 19), legume(0, 31, 16), legume(2, 11, 9),
      { meuble: 'banc', x: 13, y: 15 }, { meuble: 'lampadaire', x: 13, y: 10 }, { meuble: 'lampadaire', x: 21, y: 15 }, { meuble: 'tonneau', x: 10, y: 9 }, { meuble: 'etendoir', x: 25, y: 19, l: 2 }, { meuble: 'puits', x: 25, y: 12 },
    ],
  };

  // --- les pieces ------------------------------------------------------------------------------
  const TONS = (haut, clair, tapis) => ({ plancher: ['#5a3c2c', '#7a543c', '#9c7050', '#c09470'], tapis, murs: { haut, clair, bas: ['#3a2c30', '#544246', '#725c5e', '#98807e'] } }), BRIQUE = ['#6a2a1c', '#94402a', '#c0603c', '#e48c5c'], LAURIER = ['#2e4a2a', '#446a38', '#64904a', '#94ba6c'], BLEU = ['#2a4a5e', '#3e6a84', '#5c90a8', '#90bccc'];
  const mairie = {
    nom: 'La mairie', sous: 'Il y fait DOUX', biome: 'volcan', interieur: 'maison', tons: TONS('#7e8e52', '#a2b070', LAURIER), tapis: [{ x: 5, y: 4, l: 4, p: 3, teinte: 2 }],
    plan: ['E.W......W..E.', '..............', '..............', '..............', '..............', '..............', 'p............p', 'a............q', '..............'],
    legende: { E: ['etagere2', 2] }, choses: [chose('calendrier', 'tableau_noir', 5, 0, 'Lire le calendrier', { l: 2 }), chose('discours', 'pupitre', 9, 3, 'Lire le discours')], meubles: [{ meuble: 'fauteuil', x: 2, y: 4, teinte: 2 }],
  };
  const taverne = {
    nom: 'Le Plat du Jour', sous: 'Attention, les chaises sont chaudes', biome: 'volcan', interieur: 'taverne', tons: TONS('#a8603c', '#cc8656', BRIQUE), tapis: [{ x: 5, y: 5, l: 4, p: 2, teinte: 0 }],
    plan: ['p..W......E...', '..............', '..K...........', '..............', '..............', '.t.........t..', '.o.........o..', 'a............p', '..............'],
    legende: { K: ['comptoir', 5] }, choses: [chose('poele', 'poele', 11, 3, 'Regarder le poêle')],
  };
  const chez_degre = {
    nom: 'Chez Degré', sous: 'Ne rien toucher, tout est noté', biome: 'volcan', interieur: 'maison', tons: TONS('#5e8ca0', '#86b0be', BLEU), tapis: [{ x: 4, y: 4, l: 4, p: 2, teinte: 1 }],
    plan: ['l..W....R...', '............', '............', '............', '............', '............', 'a..........p', '............'],
    legende: { R: ['rayon', 3, 1, { sorte: 'bocaux' }] }, choses: [chose('carnet', 'bureau', 4, 1, 'Lire le carnet', { l: 2 }), chose('glacon', 'jarre', 9, 3, 'Regarder le bocal')],
  };

  // --- au-dessus, et en dessous ----------------------------------------------------------------------
  const bord = {
    nom: 'Le bord', sous: 'D\'ici, on voit que ça fume', taille: [30, 18], graine: 33,
    teintes: { fonte: true, lave: false, sols: { nu: ['tole', FONTE], terre: ['tole', FONTE], herbe: ['tole', ['#4a3a34', '#665048', '#866c60', '#aa9082']], dalle: ['tole', CUIVRE], crete: ['tole', FONTE] }, cote: ['#1c1b22', '#2e2c36', '#454350', '#64616f'], dessus: FONTE, eau: ['#a87850', '#cc9c70', '#ecc898', '#fff0d0'], soleil: ['#ffe4b8', 2.6, [-5, 7, 3]], ciel: ['#ffd8a0', '#8a5a48', 1.45], brume: ['#e8c090', 18, 42], voute: ['#5a6a90', '#a08a90', '#e0a878', '#ffdc9c'], loin: '#b08a78', air: ['#fff4e0', 'poussiere', 90], bord: '#fff0d0' },
    traits: [['boite', 3, 3, 24, 12], ['boite', 8, 6, 10, 5, '~'], ['boite', 3, 3, 2, 2, '~'], ['boite', 25, 3, 2, 2, '~'], ['boite', 3, 13, 2, 2, '~'], ['boite', 25, 13, 2, 2, '~'], ['boite', 13, 14, 2, 4, '_'], ['enclos', 20, 7, 5, 4, 22]],
    choses: [chose('nid', 'nid', 9, 4, 'Regarder le nid', { l: 2 }), { cle: 'cocotte_nid', genre: 'pnj', x: 11, y: 4, sens: -1, si: ['cocotte_posee'], gens: 'cocotte' }, { cle: 'poussin', genre: 'pnj', x: 8, y: 5, sens: 1, si: ['couvee_finie'] }, barre('rocher_bord', 'rocher', 22, 10), coffre('coffre_bord', 22, 8)],
    meubles: [{ meuble: 'anse_geante', x: 14, y: 4, l: 3 }, { meuble: 'tonneau', x: 5, y: 6 }, { meuble: 'fauteuil', x: 5, y: 8, teinte: 1 }],
  };
  const dessous = {
    nom: 'Le dessous', sous: 'Quelqu\'un a allumé quelque chose', biome: 'volcan', interieur: 'grotte', accueil: 'arrivee_dessous',
    teintes: { penombre: ['#ffd0a0', '#7a4038'], sols: { nu: ['terre', ['#4a2e2a', '#68423a', '#885a4a', '#aa7a60']], terre: ['terre', ['#4a2e2a', '#68423a', '#885a4a', '#aa7a60']], herbe: ['terre', ['#4a2e2a', '#68423a', '#885a4a', '#aa7a60']], dalle: ['tole', FONTE], crete: ['roche', ['#2a181a', '#422629', '#5e383a', '#80504e']] }, cote: ['#281618', '#402427', '#5c3638', '#7c4e4c'], dessus: ['#2a181a', '#422629', '#5e383a', '#80504e'], soleil: ['#ffb880', 1.6, [-3, 9, 4]], ciel: ['#e08a58', '#3a1c20', 1.4], brume: ['#2a1214', 20, 48], voute: ['#12080a', '#1e0e10', '#30181a', '#4a2826'], loin: '#1e0e10', air: ['#ffc070', 'poussiere', 60], bord: '#ffa860' },
    plan: ['^^^^^^^^^^^^^^^^^^^^^^', '^^^...........^^^^^^^^', '^^.............^^...^^', '^^.............^^...^^', '^^..................^^', '^^.............^^...^^', '^^^...........^^^^^^^^', '^^^^.........^^^^^^^^^', '^^^^^^.....^^^^^^^^^^^', '^^^^^^^....^^^^^^^^^^^', '^^^^^^^....^^^^^^^^^^^', '^^^^^^^^..^^^^^^^^^^^^'],
    choses: [
      ...avantApres('feu', 'grand_feu', 6, 2, 'Regarder le feu', 'feu_eteint', { l: 3, p: 2, fige: true }), chose('gouttes', 'marmite_fuite', 11, 2, 'Regarder la marmite', { l: 2 }),
      adversaire('graillon', 9, 5, { troupe: ['pirate_recrue', 'hache', 'pirate_tireur'], gagne: ['graillon_battu'], sens: -1 }), { cle: 'graillon_assis', genre: 'pnj', x: 11, y: 4, sens: -1, si: ['graillon_battu'], gens: 'graillon' }, barre('grille_dessous', 'grille', 15, 4), coffre('coffre_dessous', 18, 3),
    ],
    meubles: [{ meuble: 'sacs', x: 3, y: 2 }, { meuble: 'caisses', x: 13, y: 5 }, { meuble: 'tonneau', x: 2, y: 5 }, { meuble: 'lampe_mine', x: 5, y: 7 }, { meuble: 'lampe_mine', x: 11, y: 7 }],
  };

  const gens = {
    laurier: { nom: 'Maître Laurier, maire', id: 'v_laurier', zone: 'mairie', ou: [7, 2], sens: 1, si: CHAUD },
    degre: { nom: 'Degré, qui sait lire un thermomètre', id: 'v_degre', zone: 'bourg', ou: [22, 9], sens: -1 },
    vapeur: { nom: 'Vapeur, presque à point', id: 'v_vapeur', zone: 'bourg', ou: [14, 12], sens: 1, si: ['!vapeur_sorti'] },
    ciboulette: { nom: 'Ciboulette, jardinière', id: 'v_ciboulette', zone: 'bourg', ou: [9, 16], sens: -1 },
    mirliton: { nom: 'Mirliton, tailleur', id: 'v_mirliton', zone: 'bourg', ou: [20, 18], sens: 1 },
    navarin: { nom: 'Navarin, aubergiste', id: 'v_navarin', zone: 'taverne', ou: [5, 1], sens: 1 },
    cocotte: { nom: 'Cocotte', id: 'b_poule', zone: 'taverne', ou: [8, 3], sens: -1, si: ['!cocotte_prise'] },
    croute: { nom: 'Croûte, ermite du bord', id: 'v_croute', zone: 'bord', ou: [6, 8], sens: 1 },
    graillon: { nom: 'Graillon, cuisinier de bandits', id: 'v_graillon' }, poussin: { nom: 'Le poussin', id: 'b_poussin' },
  };
  const objets = {
    oeuf_dur: { nom: 'Œuf dur', texte: 'Pondu ce matin. Pondu dur.' }, serviette: { nom: 'Serviette de Vapeur', texte: 'Elle fume. Elle n\'a pourtant rien fait.' },
    cocotte: { nom: 'Cocotte, sous le bras', texte: 'Elle a fait sa valise : trois brins de paille.' }, habits: { nom: 'Trois habits sans étiquette', texte: 'Un tablier sans une brûlure, un pantalon aux genoux doublés, un manteau en grosse laine.' },
  };

  // --- l'histoire : on mijote --------------------------------------------------------------------------
  const THERMO = 'Le thermomètre';
  const histoire = {
    arrivee_bourg: [{ si: ['!fond_vu'], dit: ['Un portique en légumes, une longue échelle, et te voilà au fond. Tout autour, des parois de métal, hautes comme des falaises. Avec des rivets. Et une poignée.', { qui: 'nami', texte: 'Dites. On est dans une marmite, là.' }, { qui: 'zoro', texte: 'Il fait bon.' }, { qui: 'nami', texte: 'Justement.', si: ['equipe:zoro'] }], puis: [{ fait: 'fond_vu' }] }],
    laurier: [
      { si: [...PREUVES, '!laurier_admet'], signe: '!', dit: ['Voyons ces preuves. Un œuf dur, pondu dur. Cette poule a du caractère. Ensuite ?', 'Des chiffres sous la peinture. C\'est moi qui ai peint. Les gens s\'inquiétaient, et depuis qu\'il fait DOUX, ils vont mieux. Ensuite ?', 'Une serviette qui fume. Elle est jeune, ça lui passera.', '(Il s\'évente avec son discours. Il s\'arrête. Il renifle l\'œuf. Il renifle la serviette. Puis, très lentement, il lève les yeux vers sa propre couronne.)', 'Ça sent le bouillon. ... Ça vient de moi.', 'Du laurier. Dans une marmite. Je ne suis pas le maire. Je suis l\'ASSAISONNEMENT.', 'La trappe, sur la place, à droite du bain. Je l\'ai fermée à clé le jour où il en est sorti de la fumée. Pour la tranquillité. Voilà la clé. Courez. Et reprenez cette serviette, elle me fait peur.'], puis: [{ rend: 'oeuf_dur' }, { fait: 'laurier_admet' }, { gain: { xp: 40 } }, { son: 'porte' }] },
      { si: ['laurier_admet'], dit: ['On m\'a élu pour ma couronne, vous savez. Personne ne m\'avait dit que c\'était une RECETTE.'] },
      { si: ['degre_vue'], dit: ['Des preuves ? J\'en ai réfuté quarante et une depuis lundi. Apportez-m\'en trois d\'un coup, je gagnerai du temps.', 'Et fermez la porte, vous allez faire entrer la fraîcheur. ... Non ? Rien ? Dommage.'] },
      { si: ['!laurier_vu'], signe: '!', dit: ['Bienvenue à Fond-de-Marmite ! Vous transpirez ? C\'est l\'émotion. Ici, il fait DOUX. C\'est la saison.', 'Laquelle ? La nôtre. Regardez le calendrier : nous sommes le soixante-douze juillet. C\'est un très bon juillet.', 'Si vous croisez la petite Degré, sur la place, ne lui en voulez pas. Elle a un thermomètre. Cela rend les enfants pessimistes.'], puis: [{ fait: 'laurier_vu' }] },
      { dit: ['Il fait DOUX. C\'est écrit sur le thermomètre. C\'est même écrit PARTOUT sur le thermomètre.'] },
    ],
    degre: [
      { si: FRAIS, dit: ['Dix-neuf degrés ! Cette nuit, j\'ai eu FROID ! C\'était merveilleux ! J\'ai demandé une couverture, et Mirliton a pleuré de joie.'] },
      { si: ['laurier_admet'], dit: ['Il l\'a DIT ? Il a dit « ça vient de moi » ? ... Je vais le noter dans mon carnet. À côté de la température.'] },
      { si: ['laurier_vu', '!degre_vue'], signe: '!', dit: ['Toi, tu viens d\'arriver. Donc tu ne mijotes pas encore. Écoute-moi vite.', 'Il fait un tout petit peu plus chaud chaque matin. Si petit que personne ne le remarque. Lundi, ils enlèvent le gilet. Mardi, ils disent que c\'est la saison.', 'Je m\'appelle Degré. Mes parents trouvaient ça joli. Je crois surtout que c\'était un avertissement.', 'Il me faut trois preuves : l\'œuf de Cocotte, à la taverne. La serviette de Vapeur, au bain. Et ce qu\'il y a SOUS la peinture de ce thermomètre. Moi, le maire me surveille. Toi, pas encore.'], puis: [{ fait: 'degre_vue' }, { gain: { xp: 20 } }] },
      { si: ['degre_vue'], dit: ['L\'œuf, la serviette, les chiffres. Dépêche-toi, mais lentement : quand on court, on cuit plus vite.'] },
      { dit: ['Chut, je compte. ... Trente-neuf. Va d\'abord voir le maire, dans la grande maison. Comme ça, tu sauras ce qu\'il répond aux gens.'] },
    ],
    thermometre: [
      { si: ['chiffres_grattes', 'feu_eteint'], titre: THERMO, dit: ['Dix-neuf. Le rouge est devenu bleu, tout en bas. Il a l\'air de se reposer.'] },
      { si: ['chiffres_grattes'], titre: THERMO, dit: ['Trente-neuf. Et au-dessus de quarante, d\'une écriture d\'enfant : « BOUILLON ».'] },
      { si: ['degre_vue'], signe: '!', titre: THERMO, dit: ['Un grand thermomètre de bois. À la place des chiffres, quelqu\'un a peint : DOUX, DOUX, DOUX. Et tout en haut : TRÈS DOUX.'], choix: [oui('Gratter la peinture', { dit: ['Ça part en copeaux verts. Dessous, il y a des chiffres. Trente. Trente-cinq. Le rouge est à trente-neuf.', 'Et au-dessus de quarante, là où la planche s\'arrête, quelqu\'un avait écrit, d\'une écriture d\'enfant : « BOUILLON ».'], puis: [{ fait: 'chiffres_grattes' }, { gain: { xp: 15 } }, { son: 'clic' }] })] },
      { titre: THERMO, dit: ['Un grand thermomètre de bois. À la place des chiffres, quelqu\'un a peint : DOUX, DOUX, DOUX. Et tout en haut : TRÈS DOUX. Le vert colle encore aux doigts.'] },
    ],
    vapeur: [
      { si: ['graillon_sait'], signe: '!', dit: ['Sortir ? MOI ? Je suis dans ce bain depuis le mariage de ma fille. Elle a des petits-enfants. Le dimanche, ils viennent voir si je suis à point.', 'Un doigt dans l\'eau, ça compte : c\'est ma place. Si je l\'enlève, quelqu\'un la prend. C\'est comme ça que je l\'ai eue, moi.'], choix: [
        oui('« Il y a un feu sous le bain. »', { si: ['!faux_feu'], dit: ['Bien sûr qu\'il y a un feu sous le bain. Sinon, je l\'aurais pris ailleurs, mon bain.'], puis: [{ fait: 'faux_feu' }] }),
        oui('« Tu es tout fripé. »', { si: ['!faux_fripe'], dit: ['Ça ? C\'est la peau de dessus. J\'en garde une neuve en dessous, pour les grandes occasions.'], puis: [{ fait: 'faux_fripe' }] }),
        oui('« Je te garde ta place. »', { dit: ['(Tu poses sa serviette sur le rebord, bien à plat. Vapeur la regarde. Il regarde l\'eau. Il regarde son doigt.)', 'Une serviette posée... Ça, c\'est sacré. Une serviette posée, même un bandit n\'y touche pas.', '(Il enlève son doigt. Ploc. Autour du bain, tout le monde se tait. Personne ne savait qu\'il marchait.)'], puis: [{ rend: 'serviette' }, { fait: 'vapeur_sorti' }, { gain: { xp: 30 } }, { son: 'plouf' }] }),
      ] },
      { si: ['degre_vue', '!serviette_prise'], signe: '!', dit: ['Ma serviette ? Prends-la, elle ne sèche plus rien. Elle est plus chaude que l\'eau. Regarde : elle fume.', 'Mais tu me la rapportes, hein ? C\'est elle qui garde ma place. Sans elle, je ne peux plus bouger d\'ici. Je ne bougeais pas, note bien. Mais je POUVAIS.', '(Tu soulèves la serviette. Elle soupire.)'], puis: [{ sac: 'serviette' }, { fait: 'serviette_prise' }, { gain: { xp: 15 } }] },
      { si: ['serviette_prise'], dit: ['Tu as ma serviette, j\'ai mon bain. Ne traîne pas trop : j\'ai le nez qui gratte, et il est loin du bord.'] },
      { dit: ['Viens, elle est bonne ! Elle est meilleure chaque jour ! La semaine dernière, Navarin y a mis du thym. Ça parfume.', 'Moi, je n\'en sors plus. Un doigt dans l\'eau, ça compte. C\'est dans le règlement. C\'est moi qui l\'ai écrit, avec l\'autre main.'] },
    ],
    vapeur_sec: [{ si: FRAIS, dit: ['On me remplit le bain demain. À l\'eau FROIDE. Il paraît que ça conserve.'] }, { dit: ['Je marche ! Regarde : une jambe, puis l\'autre. Ça ne s\'oublie pas. ... Si, un peu. Laquelle, déjà ?'] }],
    bain: [
      { si: FRAIS, titre: 'Le bain', dit: ['Vide. Au fond, il y a un trou, une chaîne, trois savons, et un dentier que personne ne réclame. Tout le monde le regarde, pourtant.'] },
      { si: ['vapeur_sorti'], signe: '!', titre: 'Le bain', dit: ['L\'eau fume. Au fond, sous la mousse, on devine une chaîne. Et au bout de la chaîne, un bouchon.'], choix: [oui('Tirer la chaîne', { dit: ['Ça résiste. Ça résiste encore. Et puis... PLOP.', 'L\'eau tourne, de plus en plus vite, et s\'en va par le fond avec la mousse, le thym, et tout ce que Vapeur y avait laissé.', 'Une seconde. Deux. Sous tes pieds, un immense PSSSCHHHHH. La marmite entière soupire.', 'Un courant d\'air traverse la place. Un vrai. Quelqu\'un frissonne. On lui demande ce qu\'il a. « Je ne sais pas, dit-il. C\'est NOUVEAU. »'], puis: [{ fait: 'feu_eteint' }, { gain: { xp: 40 } }, { son: 'plouf' }] })] },
      { titre: 'Le bain', dit: ['Le bain du village : de la mousse, de la vapeur, et beaucoup de bulles. Les bulles viennent du fond. Personne ne se demande pourquoi.'] },
    ],
    arrivee_dessous: [{ si: ['!dessous_vu'], dit: ['En bas, il fait une chaleur de four. Un feu grand comme une chaloupe, et au-dessus, un plafond tout rond, tout noir, en fonte.', { qui: 'zoro', texte: 'Drôle de plafond.' }, { qui: 'nami', texte: 'Ce n\'est pas un plafond. C\'est le FOND.' }], puis: [{ fait: 'dessous_vu' }] }],
    graillon: [{ dit: ['Halte ! Vous venez de LÀ-HAUT ? Alors c\'est vous !', 'Soixante-douze jours que je chauffe cette soupe ! La plus grande marmite du monde ! Chaque soir, je goûte ce qui en goutte. Et chaque soir, ça a un goût de VIEUX MONSIEUR !', 'Quelqu\'un se LAVE dans ma soupe. Avouez.'], choix: [oui('« Il s\'appelle Vapeur. Il est au thym. »', { dit: ['Au THYM ? Mais le thym, c\'est à la FIN qu\'on le met ! À LA FIN ! ... En garde, saboteurs !'], puis: [{ combat: 'graillon' }] })] }],
    graillon_assis: [
      { si: ['!graillon_sait'], signe: '!', dit: ['Aïe. D\'accord. Je ne juge plus le thym.', '(Tu montres le plafond. Tu racontes : la place, la mairie, la poule, le monsieur dans le bain.)', 'Il y a des GENS, là-haut ? Dans MA marmite ? ... Ils sont cuits ?', '(Tu fais « presque » avec la main.)', 'Il faut éteindre ça ! TOUT DE SUITE ! Non, ne souffle pas dessus : il y a soixante-douze jours de bois, là-dedans. Il faudrait un lac. Juste au-dessus. Avec un bouchon.', '(Il lève les yeux. Toi aussi. Une goutte tombe entre vous deux. Elle sent le thym.)'], puis: [{ fait: 'graillon_sait' }, { gain: { xp: 30 } }] },
      { si: ['carotte_dite', '!carotte_poussee'], signe: '?', dit: ['La racine orange, au plafond ? On tire dessus tous les soirs, avec les gars. C\'est notre gymnastique. Elle ne vient jamais.', '... Il y a une DAME, à l\'autre bout ? Soixante-douze soirs que je perds contre une dame ?', 'Dis-lui bravo. Et dis-lui que ce soir, on POUSSE.'], puis: [{ fait: 'carotte_poussee' }, { gain: { xp: 15 } }] },
      { si: ['marmite_merci'], dit: ['Ils m\'ont invité à souper. MOI. Dans une marmite. J\'ai repris deux fois du potage. C\'est meilleur sans le monsieur.'] },
      { si: FRAIS, dit: ['Mon feu est noyé, mon camp est un lac, et tout sent le savon. ... Tu sais quoi ? C\'est la première fois que mes hommes sont propres.'] },
      { dit: ['Un lac. Juste au-dessus. Avec un bouchon. ... Je dis ça, moi, je ne connais pas les lieux.'] },
    ],
    laurier_place: [
      { si: ['!marmite_merci'], signe: '!', dit: ['(Il a enlevé sa couronne. Il la tient devant lui, à deux mains, comme un plat.)', 'Je le savais. Depuis le trois juillet, je le savais. J\'ai peint DOUX parce que j\'avais peur, et qu\'un pot de peinture, c\'est plus facile à ouvrir qu\'une trappe.', 'Ce soir, tout le village soupe sur la place, et le cuisinier d\'en dessous est invité. Navarin mettra une feuille de ma couronne dans chaque assiette. Elle aura enfin servi. Merci.'], puis: [{ fait: 'marmite_merci' }, { paie: 4 }, { gain: { xp: 40 } }, { son: 'parfait' }] },
      { dit: ['Il fait dix-neuf. Je l\'ai annoncé moi-même, sur la place, à voix haute, et sans adjectif. On m\'a applaudi.'] },
    ],
  };

  // --- les trois habits, l'oeuf mou, la carotte de trois ans ---------------------------------------------------
  const detours = {
    navarin: [
      { si: ['degre_vue', '!oeuf_pris'], signe: '!', dit: ['Une preuve ? De quoi ? Tiens, prends donc un œuf. Cocotte l\'a pondu ce matin. ... Oui, il est dur. Ils sont tous durs. Elle les pond comme ça.', '(Derrière lui, la poule te fixe. Elle a l\'air de trouver qu\'il était temps que quelqu\'un en parle.)', 'Je ne me plains pas ! Je n\'ai pas allumé mon four de tout l\'été. Je pose la casserole par terre, et j\'attends.'], puis: [{ sac: 'oeuf_dur' }, { fait: 'oeuf_pris' }, { gain: { xp: 15 } }] },
      { si: ['cocotte_posee', '!couvee_finie'], signe: '!', dit: ['Elle a pondu ? Un VRAI ? Avec du mou dedans ?', '(Il s\'assoit. Il se relève aussitôt : l\'habitude.)', 'Tout l\'été, je lui ai dit que ses œufs durs étaient formidables. Ils l\'étaient. Mais ce n\'était pas ce qu\'elle voulait, hein ? J\'aurais dû lui demander.'], puis: [{ fait: 'couvee_finie' }, { paie: 3 }, { gain: { xp: 30 } }, { son: 'soin' }] },
      { si: ['oeuf_pris', '!poule_dite', 'feu_eteint'], signe: '?', dit: ['Dis. C\'est Cocotte. Il fait frais, et elle pond toujours dur. L\'habitude, je crois. Ou la rancune.', 'Elle voudrait couver. Il lui faudrait un coin à elle, avec du vent. Là-haut, sur le bord, il y a un vieux, Croûte. Il dit toujours non, mais il le dit gentiment.'], puis: [{ fait: 'poule_dite' }] },
      { si: ['oeuf_pris', '!poule_dite'], signe: '?', dit: ['Dis. C\'est Cocotte. Elle ne mange plus. Elle voudrait couver, et elle ne pond que des œufs durs. Il fait trop chaud, ici, même pour un œuf.', 'Il lui faudrait un coin au frais. Là-haut, sur le bord, il y a du vent. Et un vieux, Croûte. Il dit toujours non, mais il le dit gentiment.'], puis: [{ fait: 'poule_dite' }] },
      { si: ['habits_dits', '!habit_navarin'], signe: '?', dit: ['Mirliton a fini mon habit ? Il était temps. C\'est lequel ?'], choix: [
        oui(MANTEAU, { si: ['!navarin_laine'], dit: ['De la LAINE ? Pour moi ? Tu veux me servir en daube ?'], puis: [{ fait: 'navarin_laine' }] }), oui(PANTALON, { si: ['!navarin_genoux'], dit: ['Je ne me mets jamais à genoux. Sauf une fois, devant un poireau. Il était exceptionnel.'], puis: [{ fait: 'navarin_genoux' }] }),
        oui(TABLIER, { dit: ['Un tablier sans une seule brûlure ! Évidemment ! Quel cuisinier n\'a pas allumé son feu de tout l\'été ? C\'est moi ! Il me va comme un couvercle.'], puis: [{ fait: 'habit_navarin' }, { gain: { xp: 10 } }] }),
      ] },
      { si: FRAIS, dit: ['J\'ai rallumé mon four, et je me suis brûlé tout de suite. C\'était comme retrouver un vieux copain.'] },
      { dit: ['Bienvenue au Plat du Jour ! Assieds-toi ! Pas là, c\'est chaud. Là non plus. ... Tu peux aussi rester debout, beaucoup de gens restent debout.'] },
    ],
    cocotte: [{ si: ['nid_dit'], signe: '!', titre: 'Cocotte', dit: ['Tu tends les bras. Elle te regarde. Elle regarde la porte. Elle saute. Sa valise était déjà prête : trois brins de paille.'], puis: [{ sac: 'cocotte' }, { fait: 'cocotte_prise' }, { son: 'pas' }] }, { titre: 'Cocotte', dit: ['Elle se lève. Elle regarde l\'œuf. Elle le cogne sur le plancher : toc. Elle soupire, comme quelqu\'un qui avait un peu espéré.'] }],
    cocotte_nid: [{ si: ['couvee_finie'], titre: 'Cocotte', dit: ['Elle a un poussin, une vue sur la mer, et un vieux monsieur qui se tait. Elle ne redescendra pas.'] }, { titre: 'Cocotte', dit: ['Elle ne dit rien. Un peu plus loin, Croûte l\'écoute.'] }],
    poussin: [{ titre: 'Le poussin', dit: ['Il a un jour. Il a regardé la mer, puis le ciel, puis Croûte. Il a décidé que c\'était son père.'] }],
    nid: [
      { si: ['couvee_finie'], titre: 'Le nid', dit: ['Une coquille en deux morceaux, bien rangés l\'un dans l\'autre. Cocotte est quelqu\'un de soigneux.'] },
      { si: ['cocotte_posee'], titre: 'Le nid', dit: ['Dedans, un œuf. Un vrai : quand on le penche, il fait « floc ». À côté, Cocotte monte la garde. Elle n\'aime pas qu\'on le penche.'] },
      { si: ['cocotte_prise'], signe: '!', titre: 'Le nid', dit: ['Tu poses Cocotte. Elle tourne trois fois, s\'assoit, se relève, déplace un brin de paille, se rassoit. Le vent lui ébouriffe la tête. Elle pond.', 'Elle se penche. Elle cogne l\'œuf, tout doucement, par habitude. Ça ne fait pas « toc ». Elle te regarde comme si tu avais inventé le vent.'], puis: [{ rend: 'cocotte' }, { fait: 'cocotte_posee' }, { gain: { xp: 20 } }, { son: 'soin' }] },
      { titre: 'Un vieux nid', dit: ['Un nid, posé sur le rebord de la marmite. Il y fait frais. Personne dedans, à part le vent.'] },
    ],
    croute: [
      { si: ['poule_dite', '!nid_dit'], signe: '!', dit: ['Une poule ? Ici ? Non.', '... Elle parle beaucoup ?', '(Tu fais signe que non.)', 'Elle ne dit jamais « c\'est la saison » ?', '(Tu refais signe que non.)', 'Bon. Le nid, là-bas, n\'est à personne. Dis-lui que je ne fais pas la conversation. Mais que si elle a quelque chose sur le cœur, j\'ai des oreilles.'], puis: [{ fait: 'nid_dit' }, { gain: { xp: 10 } }] },
      { si: ['habits_dits', '!habit_croute'], signe: '?', dit: ['Un paquet de Mirliton ? Pour moi ? Montre toujours.'], choix: [
        oui(TABLIER, { si: ['!croute_tablier'], dit: ['Je mange froid. Par principe. Depuis que j\'ai vu d\'où ça vient, le chaud.'], puis: [{ fait: 'croute_tablier' }] }), oui(PANTALON, { si: ['!croute_genoux'], dit: ['Mes genoux vont très bien. Ils ne parlent à personne non plus.'], puis: [{ fait: 'croute_genoux' }] }),
        oui(MANTEAU, { dit: ['De la grosse laine. ... Il se souvient. Chaque année il m\'en coud un, et chaque année on lui dit qu\'il s\'est trompé de saison.', 'Il fait un froid de loup, sur ce bord. Personne n\'est jamais monté vérifier.'], puis: [{ fait: 'habit_croute' }, { gain: { xp: 10 } }] }),
      ] },
      { si: FRAIS, dit: ['Ça ne fume plus. Pour la première fois, je vois le fond. C\'est petit, chez eux. C\'est mignon. ... Je descendrai dimanche. Un dimanche.'] },
      { dit: ['D\'ici, on voit toute la marmite. Elle FUME. Je le leur crie chaque matin. Ils me font coucou.', 'J\'habitais en bas. Un jour, j\'ai vu le maire repeindre le thermomètre. J\'ai pris l\'échelle.'] },
    ],
    mirliton: [
      { si: [...HABITS, '!habits_finis'], signe: '!', dit: ['Les trois ? Chacun chez soi ? Et sans étiquette ?', 'Vous regardez les gens. C\'est rare. D\'habitude, on me donne une taille, et on croit m\'avoir dit quelque chose.'], puis: [{ rend: 'habits' }, { fait: 'habits_finis' }, { paie: 3 }, { gain: { xp: 30 } }, { son: 'parfait' }] },
      { si: ['!habits_dits', 'feu_eteint'], signe: '?', dit: ['DES MANCHES ! On me commande des MANCHES ! Longues ! ... Pardon. Vous tombez bien, j\'ai trois commandes d\'avant l\'été, et j\'ai perdu les étiquettes.', 'Un tablier sans une seule brûlure. Un pantalon aux genoux doublés. Un manteau en grosse laine. À qui sont-ils ? Regardez bien les gens avant de répondre.'], puis: [{ sac: 'habits' }, { fait: 'habits_dits' }] },
      { si: ['!habits_dits'], signe: '?', dit: ['Admirez la nouvelle collection. (C\'est une tringle, avec des cintres.) En juin, je cousais des gilets. Puis des gilets sans dos. Puis juste le dos. Cette semaine, je vends le cintre.', 'Il me reste trois commandes, du temps où l\'on s\'habillait. J\'ai perdu les étiquettes.', 'Un tablier sans une seule brûlure. Un pantalon aux genoux doublés. Un manteau en grosse laine. À qui sont-ils ? Regardez bien les gens avant de répondre.'], puis: [{ sac: 'habits' }, { fait: 'habits_dits' }] },
      { si: ['!habits_finis'], dit: ['Un tablier sans brûlure, des genoux doublés, de la grosse laine. Quelqu\'un qui a cuisiné tout l\'été sans feu, quelqu\'un qui vit à genoux, quelqu\'un qui a froid. Il y en a forcément un.'] },
      { si: FRAIS, dit: ['Trois manteaux, onze écharpes, et une moufle. Une seule : c\'est pour le doigt de Vapeur.'] },
      { dit: ['Ce cintre vous irait à ravir. Il est très léger. On le sent à peine. D\'ailleurs, il est là-bas.'] },
    ],
    ciboulette: [
      { si: ['carotte_poussee', '!carotte_sortie'], signe: '!', dit: ['Il va POUSSER ? Alors à trois ! Un... deux...', '(Personne n\'attend trois. La carotte jaillit comme un bouchon, fait un tour complet en l\'air, et se couche dans les plates-bandes.)', 'Trois ans que je l\'arrose ! Elle est MAGNIFIQUE ! ... La manger ? Mais ça ne va pas ? Je l\'ai connue graine !', '(Au bord du trou, quelque chose brille dans la terre.)'], puis: [{ fait: 'carotte_sortie' }, { paie: 3 }, { gain: { xp: 30 } }, { son: 'seisme' }] },
      { si: ['graillon_battu', '!carotte_dite'], signe: '?', dit: ['Tu remontes de là-dessous ? Alors dis-moi. Ma carotte a trois ans, elle est mûre, et je n\'arrive pas à la sortir. Quand je tire, elle vient un peu. Et puis elle REDESCEND.', 'Depuis juillet. Comme si quelqu\'un tirait de l\'autre côté. J\'en ai parlé aux voisins, ils m\'ont dit de porter un chapeau. J\'ai déjà un chapeau.'], puis: [{ fait: 'carotte_dite' }] },
      { si: ['habits_dits', '!habit_ciboulette'], signe: '?', dit: ['Un habit pour moi ? Attends, je m\'essuie. ... Voilà. C\'est pire. Lequel ?'], choix: [
        oui(TABLIER, { si: ['!cibou_tablier'], dit: ['Un tablier ? Je ne cuisine pas mes légumes. Je leur parle.'], puis: [{ fait: 'cibou_tablier' }] }), oui(MANTEAU, { si: ['!cibou_laine'], dit: ['Je le mettrais aux navets, ils sont frileux. Mais ils n\'ont pas de bras.'], puis: [{ fait: 'cibou_laine' }] }),
        oui(PANTALON, { dit: ['Des genoux doublés ! Je passe ma vie à genoux ! Il faut bien : les radis ne se lèvent pas pour me parler.'], puis: [{ fait: 'habit_ciboulette' }, { gain: { xp: 10 } }] }),
      ] },
      { si: ['carotte_sortie'], dit: ['Elle dort dans les plates-bandes. Je l\'arrose encore, par politesse. Je crois qu\'elle est contente d\'avoir vu le ciel.'] },
      { si: ['carotte_dite'], dit: ['Quelqu\'un tire de l\'autre côté, j\'en suis sûre. Demande donc au cuisinier, là-dessous.'] },
      { si: FRAIS, dit: ['Les navets ont eu frais, cette nuit. Ils sont ravis. Un navet, ça ne se voit pas, mais moi, je les connais.'] },
      { dit: ['Ça pousse, ça pousse ! Cette chaleur, cette vapeur, on se croirait dans une... dans une...', '(Elle cherche le mot. Elle regarde les murs ronds. Elle regarde ses poireaux. Elle change de sujet.)', '... Il fait doux, hein ?'] },
    ],
    carotte: [{ si: ['carotte_sortie'], titre: 'La carotte de trois ans', dit: ['Couchée, elle est plus longue que toi. Tout au bout, il y a des traces de doigts. Beaucoup de doigts.'] }, { titre: 'La carotte de trois ans', dit: ['Le dessus est large comme une table. Le reste est dessous. Personne ne sait jusqu\'où.'] }],
    tringle: [{ si: FRAIS, titre: 'La collection d\'automne', dit: ['Des manteaux. Avec des manches, des cols, et même des doublures. Mirliton passe toutes les dix minutes vérifier qu\'ils sont toujours là.'] }, { titre: 'La collection d\'été', dit: ['Une tringle, cinq cintres. Une pancarte : « Taille unique ».'] }],
    couvercle: [{ titre: 'Le couvercle', dit: ['Le couvercle du village. On a voulu le remettre, un jour de pluie. Tout le monde a poussé. Depuis, tout le monde dit qu\'il aime la pluie.'] }],
    serviette_posee: [{ si: FRAIS, titre: 'Une serviette posée', dit: ['La place est prise. Le bain est vide, mais la place est prise.'] }, { titre: 'Une serviette posée', dit: ['Bien à plat, sur le rebord. La place est prise.'] }],
    pancarte: [{ si: FRAIS, titre: 'Un écriteau', dit: ['« FOND-DE-MARMITE. Ici, on mijote. » On a barré la fin, et ajouté dessous, d\'une écriture d\'enfant : « Ici, il fait 19. »'] }, { titre: 'Un écriteau', dit: ['« FOND-DE-MARMITE. Ici, on mijote. » C\'est écrit avec beaucoup de fierté.'] }],
    calendrier: [{ si: FRAIS, titre: 'Le calendrier', dit: ['Quelqu\'un a arraché juillet, d\'un seul coup. Dessous, on est en septembre. Trois personnes ont découvert que c\'était leur anniversaire.'] }, { titre: 'Le calendrier', dit: ['Juillet. Jusqu\'au 31, c\'est imprimé. Du 32 au 72, c\'est à la plume. Vers le 60, l\'écriture commence à trembler.'] }],
    discours: [{ titre: 'Le discours du maire', dit: ['« Mes chers concitoyens. Il fait doux. » La suite est illisible : quelqu\'un a transpiré dessus.'] }],
    poele: [{ si: FRAIS, titre: 'Le poêle', dit: ['Il y a enfin du bois dedans. Il a l\'air surpris.'] }, { titre: 'Le poêle', dit: ['Il ronfle. Tu ouvres la petite porte : pas de bois, pas de braise. Rien. Il est chaud tout seul.'] }],
    carnet: [{ titre: 'Le carnet de Degré', dit: ['« 1er juillet : 19. 2 juillet : 19. 3 juillet : 20. J\'ai prévenu le maire. Il m\'a donné un bonbon. »', '« 4 juillet : le bonbon a fondu. J\'ai prévenu le maire. »'] }],
    glacon: [{ titre: 'Un bocal', dit: ['Il est vide. Sur l\'étiquette : « GLAÇON. Né le 3 juillet. Mort le 3 juillet. Il aura vécu. »'] }],
    feu: [{ si: FRAIS, titre: 'Le feu', dit: ['Il fume, il crachote, il boude. Il flotte un savon au milieu.'] }, { titre: 'Le feu', dit: ['Soixante-douze jours de bois. Tu souffles dessus, pour voir. Il double. Tu ne souffles plus.'] }],
    gouttes: [{ si: FRAIS, titre: 'La marmite du camp', dit: ['Elle a débordé. C\'est surtout de la mousse.'] }, { titre: 'La marmite du camp', dit: ['Une goutte tombe du plafond, puis une autre. Ça sent le thym, le savon, et un peu le monsieur.'] }],
  };

  return {
    lieux: { bourg: { ...bourg, choses: [...bourg.choses, { cle: 'laurier_place', genre: 'pnj', x: 19, y: 8, sens: -1, si: FRAIS, gens: 'laurier' }, { cle: 'vapeur_sec', genre: 'pnj', x: 14, y: 16, sens: 1, si: ['vapeur_sorti'], gens: 'vapeur' }] }, mairie, taverne, chez_degre, bord, dessous }, gens, objets, scenes: { ...histoire, ...detours },
    hote: [{ si: ['hote_vu', 'marmite_merci', '!lecon_dite'], signe: '!', dit: ['Une QUATRIÈME marmite ? Avec une poignée de chaque côté ? Mais c\'est la MIENNE ! Je l\'avais posée cinq minutes ! ... Il y a longtemps.', 'Des gens dedans ? Ils ont mangé, au moins ?', 'Bon. Alors retiens ça, c\'est la seule chose que je sache vraiment. Une soupe qui s\'emballe, on n\'ajoute rien, on ne souffle pas dessus, on ne touille pas. On ENLÈVE LE FEU.', 'Je l\'ai dit un jour à une dame pressée, avec une lampe. Elle regardait la tempête comme on regarde une casserole. Elle a hoché la tête, et elle est partie sans goûter.', 'Personne ne part sans goûter. Il fallait que ce soit très important.'], puis: [{ fait: 'lecon_dite' }, { gain: { xp: 40 } }] }],
    chemins: [
      { de: 'ile', a: 'bourg', porte: { x: 29, y: 18, modele: 'portique', sorte: 'legumes', invite: 'Descendre dans la marmite' }, sortie: { x: 17, y: 23, sens: 'sud', l: 2 } },
      { de: 'bourg', a: 'bord', porte: { x: 31, y: 12, modele: 'echelle_corde', invite: 'Grimper sur le bord' }, sortie: { x: 13, y: 17, sens: 'sud', l: 2 } },
      { de: 'bourg', a: 'dessous', porte: { x: 22, y: 12, modele: 'trappe', invite: 'Descendre sous la marmite', serrure: ['laurier_admet'], ferme: 'Une trappe, fermée à clé. Un mot du maire : « Il n\'y a rien là-dessous. Surtout pas de fumée. »' }, sortie: { x: 8, y: 11, sens: 'sud', l: 2 } },
    ],
    histoire: {
      nom: 'On mijote', bilan: 'Une tempête, c\'est peut-être une soupe : on ne souffle pas dessus, on enlève le feu.', etapes: [
        { fin: ['fond_vu'], texte: 'Passe le portique aux légumes, à droite du ponton, et descends voir ce qu\'il y a au fond.', ou: 'entree_bourg' }, { fin: ['laurier_vu'], texte: 'Il fait très chaud, ici. Demande au maire ce qu\'il en pense, dans la grande maison.', ou: 'laurier' }, { fin: ['degre_vue'], texte: 'Une enfant surveille le thermomètre, sur la place. Écoute-la.', ou: 'degre' },
        { fin: PREUVES, texte: 'Trois preuves : l\'œuf de la taverne, les chiffres sous la peinture, la serviette du bain. {n} sur 3.', ou: [['oeuf_pris', 'navarin'], ['chiffres_grattes', 'thermometre'], ['serviette_prise', 'vapeur']] }, { fin: ['laurier_admet'], texte: 'Montre les trois preuves au maire. Il a réponse à tout.', ou: 'laurier' },
        { fin: ['dessous_vu'], texte: 'Le maire a donné la clé de la trappe, à droite du bain. Descends.', ou: 'entree_dessous' }, { fin: ['graillon_battu'], texte: 'Quelqu\'un a allumé un feu sous le village. Va lui demander pourquoi.', ou: 'graillon' }, { fin: ['graillon_sait'], texte: 'Explique au cuisinier ce qu\'il y a dans sa marmite.', ou: 'graillon_assis' },
        { fin: ['vapeur_sorti'], texte: 'Il faut vider le bain sur le feu. Fais d\'abord sortir Vapeur : il a peur qu\'on lui prenne sa place.', ou: 'vapeur' }, { fin: ['feu_eteint'], texte: 'Tire le bouchon du bain.', ou: 'bain' }, { fin: ['marmite_merci'], texte: 'Maître Laurier est sorti sur la place. Il a quelque chose à dire.', ou: 'laurier_place' },
        { fin: ['lecon_dite'], texte: 'Une marmite oubliée, sur cette île ? Parles-en à Tante Louche.', ou: 'louche' },
      ],
    },
    quetes: [
      { cle: 'poule', nom: 'Un œuf mou', si: ['poule_dite'], etapes: [{ fin: ['nid_dit'], texte: 'Grimpe sur le bord de la marmite, et demande un coin frais à Croûte.', ou: 'croute' }, { fin: ['cocotte_prise'], texte: 'Va chercher Cocotte, à la taverne.', ou: 'cocotte' }, { fin: ['cocotte_posee'], texte: 'Installe Cocotte dans le vieux nid, sur le bord.', ou: 'nid' }, { fin: ['couvee_finie'], texte: 'Annonce la nouvelle à Navarin.', ou: 'navarin' }], bilan: 'Il fait « floc ». C\'est tout ce qu\'elle demandait.' },
      { cle: 'habits', nom: 'Trois habits sans étiquette', si: ['habits_dits'], etapes: [{ fin: HABITS, texte: 'Trouve à qui sont le tablier sans brûlure, les genoux doublés et la grosse laine. {n} sur 3.', ou: [['habit_navarin', 'navarin'], ['habit_ciboulette', 'ciboulette'], ['habit_croute', 'croute']] }, { fin: ['habits_finis'], texte: 'Retourne voir Mirliton.', ou: 'mirliton' }], bilan: 'Une taille, ça ne dit rien. Il faut regarder les gens.' },
      { cle: 'carotte', nom: 'La carotte de trois ans', si: ['carotte_dite'], etapes: [{ fin: ['carotte_poussee'], texte: 'Quelqu\'un tire la carotte par l\'autre bout. Demande à Graillon, sous la marmite.', ou: 'graillon_assis' }, { fin: ['carotte_sortie'], texte: 'Dis à Ciboulette qu\'en bas, cette fois, on pousse.', ou: 'ciboulette' }], bilan: 'On ne mange pas quelqu\'un qu\'on a connu graine.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_MARMITES;
