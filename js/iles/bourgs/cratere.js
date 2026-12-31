// Little Garden : la riviere, le camp des deux geants, la clairiere du gateau de cire, la maison-crane et la maison de cire.
// Vivi, Karoo, Dorry, Broggy, Mr. 3, Mr. 5, Miss Valentine, Miss Goldenweek et Louis Arnote viennent du manga ; les paroles, et les petites betes, sont de nous.
var BOURG_CRATERE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Vivi est peut-etre le capitaine : alors Karoo lui montre le chemin, et la cire n'attrape que Broggy.
  const ELLE = 'chef:vivi', PAS_ELLE = '!chef:vivi', AVANT = '!ile:cratere', APRES = 'ile:cratere', GEANT = 2.5;

  const PAGES = semer('page', { modele: 'carte_dechiree', invite: 'Ramasser la page', titre: 'Une page du rapport', son: 'cristal', plat: true }, [
    { zone: 'ile', x: 31, y: 15, plus: { teinte: 0 }, dit: '« Premier jour. Mon guide a compté douze sortes de dents. Il a démissionné à la neuvième. »' },
    { zone: 'camps', x: 18, y: 9, plus: { teinte: 1 }, dit: '« Quatrième jour. Le volcan a grondé. Deux montagnes se sont levées, et elles se sont tapé dessus. Mon encre a sauté du pot. »' },
    { zone: 'crane', x: 9, y: 6, plus: { teinte: 2 }, dit: '« Cinquième jour. L\'une des montagnes m\'a ramassé entre deux doigts, comme un insecte rare. Elle m\'a demandé si j\'avais soif. »' },
    { zone: 'gateau', x: 6, y: 17, plus: { teinte: 1 }, dit: '« Sixième jour. J\'ai demandé à la montagne si elle n\'avait pas peur, au milieu de cette forêt immense. Elle a regardé autour d\'elle. "Quelle forêt ?" »' },
  ]);
  const NOEUDS = semer('noeud', { modele: 'corde_huile', invite: 'Attacher la corde', titre: 'Un tour, deux tours, un nœud', son: 'pas', l: 1 }, [
    { zone: 'gateau', x: 14, y: 10, si: ['corde_prise'], dit: 'La cire goutte sur ta manche. En trois secondes, elle est dure comme de la pierre. Fais vite.' },
    { zone: 'gateau', x: 24, y: 10, si: ['corde_prise'], dit: 'De ce côté, la cire tombe comme de la neige. Tu attaches la corde, et tu recules.' },
    { zone: 'gateau', x: 19, y: 3, si: ['corde_prise'], dit: 'Derrière le gâteau, personne ne surveille. Le nœud tient bien.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  // Le pays des geants : le crane de Dorry a l'ouest, la broche de Broggy a l'est, et le volcan qui les reveille au milieu.
  const camps = {
    nom: 'Le pays des géants', sous: 'Cent ans de duel, et pas un vainqueur', taille: [40, 25], graine: 31, sansFumee: true, fete: { si: ['ile:cratere'], genre: 'petales' },
    traits: [['terre', 20, 13, 18.5, 10.6, 0.2], ['boite', 15, 4, 10, 3], ['mont', 6, 2, 5, 1.6, 0.3], ['mont', 33, 2, 5, 1.6, 0.3], ['pre', 8, 13, 5, 3], ['pre', 31, 13, 5, 3], ['fleurs', 13, 18, 2, 1.2], ['fleurs', 27, 19, 2, 1.2], ['sentier', 20, 24, 20, 13], ['sentier', 7, 13, 37, 13], ['sentier', 7, 13, 7, 9], ['forme', ':', 12, 12, 15, 9.5, 25, 9.5, 28, 12, 28, 15, 25, 16.5, 15, 16.5, 12, 15], ['enclos', 4, 14, 5, 5, 6], ['bois', 13, 5, 5, 2, 0.42], ['bois', 28.5, 5, 6, 2, 0.42], ['bois', 34, 15, 4, 5, 0.3], ['bois', 13, 21.5, 5, 1.6, 0.3], ['bois', 26.5, 22, 4, 1.4, 0.3], ['rocaille', 20, 14, 17, 9, 0.05]],
    batiments: [{ cle: 'crane', modele: 'crane_geant', x: 5, y: 5, l: 5, p: 3, porte: 2, dans: 'crane' }],
    choses: [
      chose('volcan', 'volcan', 16, 1, 'Regarder le volcan', { l: 8, p: 4, fige: true, acces: { dx: 4, dy: 4 } }),
      { cle: 'dorry_blesse', genre: 'pnj', x: 10, y: 12, sens: 1, si: ['biere_bue', '!dorry_battu', AVANT], troupe: ['dorry'], gagne: ['dorry_battu'], echelle: GEANT, gens: 'dorry' },
      { cle: 'dorry_sol', genre: 'pnj', x: 15, y: 14, sens: 1, si: ['duel_truque', AVANT], echelle: GEANT, pose: 'ko', couche: true, gens: 'dorry' }, { cle: 'dorry_debout', genre: 'pnj', x: 13, y: 12, sens: 1, si: [APRES], echelle: GEANT, gens: 'dorry' }, { cle: 'broggy_debout', genre: 'pnj', x: 26, y: 12, sens: -1, si: [APRES], echelle: GEANT, gens: 'broggy' },
      chose('fut', 'fut_geant', 13, 8, 'Regarder le fût', { l: 2, p: 2, fige: true, si: ['dorry_vu', '!biere_prise'] }), chose('fut_creve', 'fut_geant', 13, 8, 'Regarder le fût', { l: 2, p: 2, teinte: 1, fige: true, si: ['biere_bue'] }),
      chose('epee', 'arme_geante', 12, 6, 'Regarder l\'épée', { l: 1, teinte: 1, fige: true, si: [['!duel_truque', APRES]] }), chose('hache', 'arme_geante', 27, 6, 'Regarder la hache', { l: 2, teinte: 0, fige: true, si: [['!duel_truque', APRES]] }), chose('broche', 'tete_rex', 32, 9, 'Regarder la broche', { l: 3, p: 1, teinte: 1, fige: true }),
      chose('cotes', 'os_geants', 25, 20, 'Regarder les os', { l: 3, fige: true }), chose('os_banc', 'os_geants', 10, 16, 'Regarder l\'os', { l: 2, teinte: 1, fige: true }), chose('marin_a', 'crane_marin', 9, 20, 'Mesurer le crâne', { l: 4, p: 2, fige: true }), chose('marin_b', 'crane_marin', 30, 18, 'Mesurer le crâne', { l: 4, p: 2, teinte: 1, fige: true }),
      chose('bete_a', 'cornu', 22, 17, 'Mesurer la bête', { l: 3, p: 1, teinte: 0, fige: true }), coffre('coffre_camps', 6, 16), barre('ronces_camps', 'ronces', 6, 18), ...PAGES.dans('camps')],
    meubles: [{ meuble: 'fougere_geante', x: 3, y: 10, teinte: 0 }, { meuble: 'fougere_geante', x: 36, y: 9, teinte: 1 }, { meuble: 'fougere_geante', x: 28, y: 16, teinte: 2 }, { meuble: 'fougere_geante', x: 17, y: 20, teinte: 1 }],
  };
  // Le sol, sous le gateau, est nappe de cire ; et la citrouille en souffle une neige qui ne fond pas.
  const CIRE = { brume: ['#ece6d2', 22, 54], air: ['#fff6e4', 'neige', 90], sols: { dalle: ['neige', ['#d9c4ac', '#ead9c2', '#f4e9d8', '#fbf5ea', '#ffffff']] } };
  // La clairiere du gateau : de la cire partout, des signes peints par terre, et une table de pique-nique.
  const gateau = {
    nom: 'La clairière de cire', sous: 'Il neige, et il fait trente-cinq degrés', teintes: CIRE, eclaircie: { si: ['meche_allumee'], teintes: { air: ['#ffe9b0', 'poussiere', 40], brume: ['#c4e2b8', 28, 64] } }, taille: [40, 23], graine: 37, sansFumee: true, fete: { si: ['ile:cratere'], genre: 'petales' },
    traits: [['terre', 20, 11.5, 18.6, 9.6, 0.2], ['mont', 11, 1, 6, 1.3, 0.3], ['mont', 26, 1, 3, 1.2, 0.3], ['pre', 7, 14, 4, 3], ['pre', 31, 15, 5, 3], ['fleurs', 7, 17, 1.8, 1], ['forme', '_', 12, 6, 15, 3, 24, 3, 27.5, 6, 27.5, 13, 24, 16, 15, 16, 12, 13], ['boite', 0, 10, 4, 5, ':'], ['sentier', 0, 12, 37, 12], ['sentier', 33, 12, 33, 7], ['bois', 8, 5, 4.5, 3, 0.45], ['bois', 28.5, 4, 2.4, 1.6, 0.5], ['bois', 35.5, 6.5, 2, 1.6, 0.4], ['bois', 9, 18.5, 5, 1.8, 0.3], ['bois', 29, 18.5, 5, 1.8, 0.3], ['rocaille', 20, 12, 18, 9, 0.05]],
    poses: { G: [32, 11], B: [35, 8] }, plus: { G1: { si: ['meche_allumee'] } },
    batiments: [{ cle: 'maison_cire', modele: 'maison_cire', x: 31, y: 4, l: 5, p: 2, porte: 2, dans: 'salon', si: [APRES], ferme: 'Une porte de cire, tiède et lisse. Elle n\'a pas de serrure : seul celui qui l\'a coulée peut l\'ouvrir. Ou alors, elle fondra avec le reste.' }],
    choses: [
      adversaire('agents', 9, 12, { troupe: ['mr5', 'miss_valentine'], gagne: ['agents_battus'], sens: -1, si: ['duel_truque', '!agents_battus', AVANT] }), { cle: 'valentine', genre: 'pnj', x: 10, y: 11, sens: -1, si: ['duel_truque', '!agents_battus', AVANT], scene: 'agents', gens: 'valentine' },
      chose('gateau', 'gateau_cire', 16, 5, 'Regarder le gâteau', { l: 7, p: 4, fige: true, si: ['!meche_allumee', AVANT], acces: { dx: 3, dy: 4 } }), chose('gateau_fondu', 'gateau_cire', 16, 5, 'Regarder la flaque', { l: 7, p: 4, teinte: 1, fige: true, si: [['meche_allumee', APRES]], acces: { dx: 3, dy: 4 } }),
      { cle: 'vivi_cire', genre: 'pnj', x: 17, y: 11, sens: 1, si: ['duel_truque', '!meche_allumee', PAS_ELLE, AVANT], gens: 'vivi' }, { cle: 'broggy_cire', genre: 'pnj', x: 22, y: 11, sens: -1, si: ['duel_truque', '!meche_allumee', AVANT], echelle: GEANT, pose: 'ko', couche: true, gens: 'broggy' },
      { cle: 'karoo_corde', genre: 'pnj', x: 12, y: 13, sens: 1, si: ['agents_battus', '!meche_allumee', AVANT], gens: 'karoo' }, chose('meche', 'corde_huile', 18, 13, 'Allumer la mèche', { l: 3, si: NOEUDS.faits.concat(['!meche_allumee', AVANT]) }),
      ...[[30, 9], [35, 10], [34, 14], [29, 14]].map(([x, y], i) => chose('statue' + i, 'statue_cire', x, y, 'Regarder la statue', { si: [AVANT], fige: true })), ...[[30, 9], [35, 10], [34, 14], [29, 14]].map(([x, y], i) => chose('fondue' + i, 'statue_cire', x, y, 'Regarder la cire', { teinte: 1, si: [APRES], fige: true })),
      chose('signe_noir', 'signe_couleur', 13, 12, 'Lire le signe', { teinte: 0, plat: true }), chose('signe_jaune', 'signe_couleur', 25, 14, 'Lire le signe', { teinte: 1, plat: true }), chose('signe_vert', 'signe_couleur', 27, 8, 'Lire le signe', { teinte: 3, plat: true }),
      chose('bete_b', 'cornu', 8, 18, 'Mesurer la bête', { l: 3, p: 1, teinte: 1, fige: true }), coffre('coffre_gateau', 36, 13), ...PAGES.dans('gateau'), ...NOEUDS.dans('gateau')],
    meubles: [{ meuble: 'parasol', x: 26, y: 6 }, { meuble: 'fougere_geante', x: 3, y: 16, teinte: 2 }, { meuble: 'fougere_geante', x: 37, y: 15, teinte: 0 }, { meuble: 'fougere_geante', x: 11, y: 16, teinte: 1 }],
  };
  const crane = {
    nom: 'La maison de Dorry', sous: 'Un seul lit, et il est en pierre', biome: 'jungle', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 5, p: 3, teinte: 0 }],
    tons: { plancher: ['#6a5a44', '#8a765a', '#a89272', '#c8b290'], tapis: ['#5a3a24', '#7e5636', '#a4764c', '#caa070'], murs: { haut: '#d8ccac', clair: '#efe4c6', bas: ['#8a7a5c', '#a89876', '#c6b692', '#e2d4b2'] } },
    plan: ['.............', '.............', '.............', '.............', 'a............', '.............', '............1', '.............', '.............'],
    legende: { 1: { genre: 'coffre', cle: 'coffre_crane' } },
    choses: [chose('mur_traits', 'mur_ecrit', 4, 0, 'Lire le mur', { l: 3, plat: true, acces: { dx: 1, dy: 1 } }), chose('couche', 'os_geants', 1, 2, 'Regarder l\'os', { l: 2, teinte: 1, fige: true }), ...PAGES.dans('crane')],
  };
  const salon = {
    nom: 'La maison de cire', sous: 'Ne rien poser de chaud', biome: 'jungle', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 5, p: 3, teinte: 1 }],
    tons: { plancher: ['#a89ac0', '#c0b4d4', '#d8d0e6', '#f0ecf6'], tapis: ['#8a4a6a', '#b06a8a', '#d08eaa', '#f0b8cc'], murs: { haut: '#e8dcc4', clair: '#fbf4e2', bas: ['#c8788a', '#dc98a4', '#eebcc2', '#fbe0e0'] } },
    plan: ['.E..W..F..W..', '.............', '.............', '.............', '......t......', '.....o..o....', 'p...........1', '.............', '.............'],
    legende: { 1: { genre: 'coffre', cle: 'coffre_salon' } },
    choses: [chose('escargophone', 'escargophone', 10, 3, 'Décrocher', { si: ['!mr0_repondu'] }), chose('escargophone_dort', 'escargophone', 10, 3, 'Regarder l\'escargophone', { teinte: 1, si: ['mr0_repondu'] }), chose('pose', 'eternal_pose', 2, 3, 'Prendre le Pose', { si: ['mr0_repondu', '!pose_prise'] }), chose('statue_salon', 'statue_cire', 11, 1, 'Regarder la statue')],
  };

  const gens = {
    vivi: { nom: 'Vivi', id: 'v_vivi', ou: [22, 13], sens: 1, si: ['!duel_truque', PAS_ELLE, AVANT] }, petit: { nom: 'Un petit cornu', id: 'b_tricorne', ou: [31, 12], sens: -1 }, zoro: { nom: 'Zoro', id: 'zoro', ou: [27, 14], sens: 1, si: ['!chef:zoro'] }, prince: { nom: 'Sanji', id: 'prince', ou: [29, 14], sens: -1, si: ['!chef:prince'] },
    dorry: { nom: 'Dorry, le géant bleu', id: 'dorry', zone: 'camps', ou: [10, 12], sens: 1, si: ['!biere_bue', AVANT], plus: { echelle: GEANT } }, broggy: { nom: 'Broggy, le géant rouge', id: 'broggy', zone: 'camps', ou: [29, 12], sens: -1, si: ['!duel_truque', AVANT], plus: { echelle: GEANT } },
    agents: { nom: 'Mr. 5', id: 'mr5' }, valentine: { nom: 'Miss Valentine', id: 'miss_valentine' }, goldenweek: { nom: 'Miss Goldenweek', id: 'v_goldenweek', zone: 'gateau', ou: [26, 8], sens: -1 },
    vivi_fin: { nom: 'Vivi', id: 'v_vivi', zone: 'gateau', ou: [28, 11], sens: 1, si: ['meche_allumee', PAS_ELLE, '!mr0_repondu'] },
  };
  const objets = { pose_alabasta: { nom: 'L\'Eternal Pose d\'Alabasta', texte: 'Une aiguille qui ne regarde qu\'un seul pays, et qui s\'en moque, du temps qu\'il fait.' } };

  // vivi_croisee : elle est vraiment montee a bord a Whisky Peak, elle n'etait pas deja du voyage.
  const UN_AN = ['Le Log Pose ne bouge plus. Il lui faut du temps, sur chaque île, avant de montrer la suivante. J\'ai lu combien, pour celle-ci. ... Un an.', 'Un an ! Dans un an, la guerre aura détruit mon pays. Et je suis la seule à savoir qui l\'a préparée.', { choeur: 'jardin_an', combien: 2 }, 'Regardez, au nord-est : de la fumée. Il y a donc quelqu\'un, sur cette île. Il connaît peut-être un autre moyen de partir.'];

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    vivi: [
      { si: ['biere_prise'], dit: ['Ils se battent depuis cent ans, et entre deux duels, ils boivent ensemble ? ... Je les envie. Chez moi, des amis vont se battre pour de vrai.'] },
      { si: ['cap_compris'], dit: ['Je reste près du navire, avec Karoo. Si vous croisez quelqu\'un qui a un numéro à la place du nom, méfiez-vous : c\'est un agent de Baroque Works. Plus le numéro est petit, plus il est fort.'] },
      { si: ['!avec:vivi'], signe: '!', dit: UN_AN, choix: [oui('Aller voir cette fumée', { puis: [{ fait: ['cap_compris', 'vivi_croisee'] }] })] },
      { signe: '!', dit: UN_AN, choix: [oui('Aller voir cette fumée', { puis: [{ fait: 'cap_compris' }] })] }],
    karoo_corde: [
      { si: ['corde_prise'], dit: [{ recit: 'Karoo court en rond. Il montre les trois grosses bougies : une à gauche, une à droite, une derrière le gâteau.' }] },
      { signe: '!', dit: [{ recit: 'Karoo arrive en courant, une corde autour du ventre et un baril d\'huile sous l\'aile. Il a fait tout le chemin depuis le navire.' }, { choeur: 'jardin_corde', combien: 1 }, { recit: 'La cire résiste aux lames et aux poings. Mais elle fond. Une corde trempée dans l\'huile, attachée aux trois grosses bougies : voilà ta mèche.' }], choix: [oui('Prendre la corde huilée', { puis: [{ fait: 'corde_prise' }] })] }],
    dorry: [
      { si: ['biere_portee'], signe: '!', dit: ['GEGYAGYAGYA ! Il a pris sa moitié sans râler ? Alors elle est bonne ! Cent ans sans une goutte de bière ! Viens, petit être, on trinque !', { recit: 'Dorry lève le fût comme toi une tasse. Dans les fougères, derrière lui, quelqu\'un étouffe un rire.' }], choix: [oui('Trinquer avec un géant', { puis: [{ fait: 'biere_bue' }, { scene: 'jardin_bombe' }] })] },
      { si: ['biere_prise'], dit: ['Broggy est là-bas, à l\'est ! La moitié pour lui, la moitié pour moi ! On se tape dessus, mais on partage !'] },
      { si: ['dorry_vu'], dit: ['Tu vois ce fût de bière, derrière moi ? Je l\'ai trouvé sur la rive ce matin. Un cadeau de la mer ! Porte-le à Broggy, qu\'il prenne sa moitié !'] },
      { signe: '!', dit: [{ recit: 'Le sol tremble. Ce que tu prenais pour une colline se retourne et te regarde. C\'est un géant.' }, 'GEGYAGYAGYA ! Des INVITÉS ! Ça fait vingt ans ! Je suis Dorry, guerrier d\'Elbaf, le pays des géants ! Vous avez faim ? J\'ai du dinosaure !', { choeur: 'jardin_geant', combien: 2 }], choix: [oui('S\'asseoir à sa table', { puis: [{ fait: ['dorry_vu', 'question_vue'] }, { paie: 1 }, { scene: 'jardin_dorry' }] })] }],
    fut: [{ signe: '!', titre: 'Un fût sur la rive', dit: ['Un fût haut comme une cabane, avec une étiquette toute neuve : « CADEAU ». Pas de nom. Il porte la marque d\'une corde, comme si on l\'avait descendu d\'un navire.', { choeur: 'jardin_fut', combien: 1 }, 'Il est lourd, mais il roule. Le camp de Broggy est droit à l\'est, après le champ de bataille.'], choix: [oui('Le faire rouler jusqu\'à Broggy', { puis: [{ fait: 'biere_prise' }] })] }],
    fut_creve: [{ titre: 'Ce qui reste du fût', dit: ['Le fût a éclaté de l\'intérieur. Au fond, il reste une petite boule noire qui sent la poudre. Beurk. On dirait une crotte de nez.'] }],
    broggy: [
      { si: ['dorry_battu'], signe: '!', dit: [{ recit: 'Le volcan gronde : c\'est l\'heure du duel. Dorry se lève en se tenant le ventre. Il ne dit pas à Broggy qu\'il est blessé.' }, 'C\'est l\'heure, petit être. Pousse-toi. ... Il marche de travers, Dorry, non ? Bah. Il a toujours marché de travers.'], choix: [oui('Regarder le duel', { puis: [{ fait: 'duel_truque' }, { paie: 1 }, { scene: 'jardin_truque' }] })] },
      { si: ['biere_portee'], dit: ['GABABABABA ! Elle est bonne ! Retourne chez Dorry avant qu\'il boive ta part ! C\'est mon pire ennemi, et mon meilleur ami !'] },
      { si: ['biere_prise'], signe: '!', dit: ['De la BIÈRE ! Et c\'est Dorry qui l\'envoie ? On se bat depuis cent ans, et il pense à ma soif ! Quel ennemi formidable !', { recit: 'Il boit sa moitié et s\'essuie les yeux. « C\'est la fumée. Rapporte-lui le reste. Et dis-lui que demain, je l\'aplatis. »' }], choix: [oui('Rapporter l\'autre moitié à Dorry', { puis: [{ fait: 'biere_portee' }, { paie: 1 }] })] },
      { dit: ['GABABABABA ! Regarde ma broche, petit être ! Ce tyrannosaure allait te manger ! De rien ! Tu préfères la joue, ou la langue ?'] }],
    dorry_blesse: [{ signe: '!', dit: [{ recit: 'Dorry se relève sur un genou. De la fumée et du sang lui sortent de la bouche. Il ne rit plus.' }, 'Une bombe, dans ma bière. Broggy est un guerrier, il ne ferait jamais ça. Alors il ne reste que VOUS.', { choeur: 'jardin_accuse', combien: 1 }, { recit: 'Il te croit coupable. Et dans son état, s\'il se bat trop longtemps, il mourra.' }], choix: [oui('L\'arrêter, sans le tuer', { puis: [{ combat: 'dorry_blesse' }] })] }],
    dorry_sol: [{ dit: [{ recit: 'Dorry respire à peine. Sous son pied brille encore une trace de cire blanche. Quelqu\'un l\'a mise là.' }, '« J\'ai glissé... En cent ans, je n\'ai jamais glissé... »'] }],
    agents: [{ signe: '!', dit: ['Je suis Mr. 5, de Baroque Works. Tout ce qui sort de mon corps explose. Même mes crottes de nez. On ne passe pas : Mr. 3 travaille.', { qui: 'miss_valentine', texte: 'Kyahahaha ! La bombe dans la bière, c\'était NOUS ! Moi, je pèse un kilo ou dix mille, comme je veux. Devine sur qui je vais tomber ?' }, { choeur: 'jardin_agents', combien: 1 }], choix: [oui('Leur faire payer la bière', { puis: [{ combat: 'agents' }] })] }],
    gateau: [
      { si: ['agents_battus'], titre: 'Le gâteau de cire', dit: ['Un gâteau de cire à trois étages. Il en tombe une neige blanche, et tout ce qu\'elle touche se change en statue. Tes coups ne lui font rien. Il faudrait du feu, partout à la fois.'] },
      { titre: 'Le gâteau de cire', dit: ['Un gâteau d\'anniversaire haut comme un phare, en pleine jungle. Et personne n\'a l\'air de faire la fête.'] }],
    vivi_cire: [{ signe: '!', dit: ['N\'approche pas ! Cette neige, c\'est de la cire. Si tu en respires trop, tu deviens une statue !', 'Je ne sens plus mes jambes. Si je meurs ici, personne ne préviendra mon pays... Et puis j\'ai entendu ton pas, et j\'ai eu un peu moins peur.'], choix: [oui('« On va plutôt te faire fondre. »', { dit: [{ recit: 'Elle rit. La cire craque au coin de sa bouche.' }] })] }],
    broggy_cire: [{ dit: [{ recit: 'Broggy est cloué au sol par des pieux de cire. Il ne se débat même pas. « Laisse-moi, petit être. J\'ai tué mon ami, et il avait glissé. »' }] }],
    meche: [{ signe: '!', titre: 'Le bout de la mèche', dit: ['La corde relie les trois bougies. L\'huile brille. Tout le monde s\'est mis à l\'abri.'], choix: [oui('Allumer !', { puis: [{ fait: 'meche_allumee' }, { paie: 1 }, { son: 'canon' }, { scene: 'jardin_cire' }] })] }],
    vivi_fin: [
      { si: [APRES], signe: '!', dit: ['Tu entends cette sonnerie, dans la maison de cire ? C\'est un escargophone, pour se parler de loin. Les agents s\'en servent pour faire leur rapport à une seule personne : Mr. 0.', 'Je connais son nom. Mais écoute d\'abord sa voix. Ensuite, tu comprendras pourquoi j\'ai peur.'] },
      { dit: ['Mr. 3 s\'est enfui par là, au milieu de ses statues ! Elles ont toutes sa tête. Cherche celle qui transpire !'] }],
    G1: [{ si: [AVANT], signe: '!', dit: ['Sept Mr. 3, immobiles. Six sont en cire. Le septième est le vrai.', 'Tu regardes le premier. Le deuxième. Sur la tempe du troisième, une goutte de sueur descend.', { qui: 'mr3', texte: 'Une goutte de SUEUR ? Sur MON œuvre ? Quelle honte ! Très bien ! Voici mon vrai chef-d\'œuvre : une armure de cire ! Avance, que je te change en statue !' }], choix: [oui('Souffler la bougie', { puis: [{ combat: 'G1' }] })] }],
    escargophone: [
      { signe: '!', titre: 'L\'escargophone', dit: ['Un escargot rouge, avec un combiné sur la coquille. Il sonne avec la bouche : « Pulupulupulu. » Il ouvre un œil, et il attend.', { choeur: 'jardin_telephone', combien: 1 }], choix: [oui('Décrocher', { puis: [{ fait: 'mr0_repondu' }, { paie: 1 }, { scene: 'jardin_mr0' }] })] }],
    escargophone_dort: [{ titre: 'L\'escargophone', dit: ['L\'escargot s\'est rendormi. Il garde au coin de la bouche un petit sourire froid qui n\'est pas à lui.'] }],
    pose: [{ signe: '!', titre: 'Un Eternal Pose', dit: ['Une aiguille dans une boule de verre, comme ton Log Pose. Mais celle-ci montre toujours la même île. Sur la plaque, un seul mot : « ALABASTA ».', 'Plus besoin d\'attendre un an. Il suffit de la suivre.', { choeur: 'jardin_pose', combien: 2 }], choix: [
      oui('Le prendre, et courir au Merry', { puis: [{ sac: 'pose_alabasta' }, { fait: 'pose_prise' }, { paie: 1 }, { aller: { zone: 'ile', x: 22, y: 19 } }] }), oui('Le prendre, et rester encore un peu', { puis: [{ sac: 'pose_alabasta' }, { fait: 'pose_prise' }, { paie: 1 }] })] }],
    merry: [
      { si: ['depart'], titre: 'Le Vogue Merry', dit: ['Le mouton a une nouvelle cicatrice sous le menton : une dent de poisson, longue comme le bras.'] },
      { si: ['pose_prise'], signe: '!', titre: 'Le Vogue Merry', dit: ['L\'ancre est levée. Les géants sont partis devant, avec leurs armes, vers la sortie de la rivière. « On vous accompagne ! »'], choix: [oui('Larguer les amarres', { puis: [{ rend: 'pose_alabasta' }, { fait: 'depart' }, { paie: 2 }, { scene: 'jardin_poisson' }, { recrue: 'vivi', niveau: 7 }] })] },
      { titre: 'Le Vogue Merry', dit: ['Il flotte entre les nénuphars. Un petit dinosaure lui a léché la figure de proue. Depuis, le mouton a l\'air vexé.'] }],
  };
  // Karoo est aussi l'hote de l'epreuve : ceci passe avant ses phrases d'hote.
  const hote = [
    { si: [ELLE, '!cap_compris'], signe: '!', dit: [{ recit: 'Karoo tape du bec sur ton Log Pose. L\'aiguille ne bouge plus. Sur cette île, elle met un an à trouver la suivante.' }, { recit: 'Dans un an, la guerre aura détruit Alabasta. Il faut un autre moyen de partir. Karoo pointe l\'aile vers le nord-est : de la fumée. Il y a donc quelqu\'un.' }, { choeur: 'jardin_an', combien: 2 }], choix: [oui('Aller voir cette fumée', { puis: [{ fait: 'cap_compris' }] })] },
  ];
  const FAITS_PAGES = PAGES.faits;
  const detours = {
    rapport: [
      { si: ['rapport_lu'], titre: 'Le tas de pierres', dit: ['Le rapport est à sa place, complet, dans sa boîte. Quelqu\'un viendra. Il aura peur. Ensuite, il lira, et il rira.'] },
      { si: FAITS_PAGES, signe: '?', titre: 'Le rapport de Louis Arnote', dit: ['Les quatre pages reprennent leur place. En les mettant bout à bout, on voit enfin la dernière ligne, celle qui courait en bas de chaque feuille.', '« Pour eux, cette jungle est un jardin. Un tout petit jardin. J\'ai eu peur six jours, parce que je regardais d\'en bas. L. Arnote. »', { choeur: 'jardin_arnote', combien: 1 }], puis: [{ fait: 'rapport_lu' }, { paie: 2 }] },
      { si: ['rapport_vu'], titre: 'Le tas de pierres', dit: ['Il manque encore des pages. Le vent d\'ici vient des ailes de très gros oiseaux : elles peuvent être loin.'] },
      { signe: '!', titre: 'Un tas de pierres', dit: ['Sous les pierres, une boîte en fer. Dans la boîte, une couverture de cuir : « Rapport de Louis Arnote, explorateur ». Et dans la couverture, plus rien. Quatre pages arrachées.'], puis: [{ fait: 'rapport_vu' }] }],
    ...Object.fromEntries(['zoro', 'prince'].map((moi, i) => [moi, [
      { si: ['chasse_jugee'], dit: [['Égalité, tu parles. La mienne avait des cornes plus longues. Je dis ça sans insister. ... BEAUCOUP plus longues.', 'Égalité ! Contre un sabreur de légumes ! Bon. La mienne sera meilleure en sauce. Ça, personne ne pourra le lui enlever.'][i]] },
      { si: ['mesure_a', 'mesure_b', 'mesure_c'], signe: '?', dit: ['Alors ? Le verdict ! Et pas de politesse !', 'Celle du camp fait douze pas. Celle de la clairière aussi. Et la troisième, celle de la rive... treize. Personne ne l\'a chassée, celle-là. Elle dormait.', { qui: ['zoro', 'prince'][i], texte: 'Donc on a perdu tous les deux... contre une bête qui faisait la SIESTE ?' }], puis: [{ fait: 'chasse_jugee' }, { paie: 1 }, { gain: { planches: 4 } }] },
      { si: ['chasse_vue'], dit: [['La mienne est au pays des géants. L\'autre, la petite, est quelque part dans la clairière de cire. Et tant que tu y es, mesure aussi celle-là, au bord de l\'eau.', 'La mienne est dans la clairière de cire, belle comme une cathédrale. L\'autre traîne au pays des géants. Mesure aussi celle de la rive, pour comparer.'][i]] },
      { signe: '!', dit: [['Un pari, entre sabreur et cuistot : la plus grosse bête. J\'ai gagné. Tout le monde n\'est pas d\'accord. Il faut mesurer.', 'Un pari tout simple, entre l\'algue et moi : la plus grosse prise. J\'ai gagné, évidemment. Il ne manque que les mesures.'][i], 'En pas. Du museau au bout de la queue. Et pas de triche : c\'est une question d\'honneur. Il y a deux assiettes de vaisselle en jeu.'], puis: [{ fait: 'chasse_vue' }] },
    ]])),
    bete_a: [{ si: ['chasse_vue', '!mesure_a'], signe: '?', titre: 'La bête de Zoro', dit: ['Trois entailles, bien parallèles. Un, deux, trois... douze pas, du museau à la queue. Tu recomptes. Douze.'], puis: [{ fait: 'mesure_a' }] }, { titre: 'Un grand cornu', dit: ['Il est couché sur le flanc, et il ronfle. Celui qui l\'a assommé a pris soin de ne pas abîmer la collerette.'] }],
    bete_b: [{ si: ['chasse_vue', '!mesure_b'], signe: '?', titre: 'La bête de Sanji', dit: ['Une trace de semelle sur le front, très nette. Un, deux, trois... douze pas. Exactement douze. Ça va mal se passer.'], puis: [{ fait: 'mesure_b' }] }, { titre: 'Un grand cornu', dit: ['Il voit des étoiles, et il a l\'air de les trouver jolies. Quelqu\'un a glissé un brin de persil derrière sa corne.'] }],
    bete_c: [{ si: ['chasse_vue', '!mesure_c'], signe: '?', titre: 'Une bête à personne', dit: ['Onze, douze... TREIZE pas. Elle ouvre un œil pendant que tu marches le long de son dos. Elle le referme. Ce n\'est pas toi qui vas la déranger.'], puis: [{ fait: 'mesure_c' }] }, { titre: 'Un grand cornu', dit: ['Celui-là, personne ne l\'a chassé. Il dort au bord de l\'eau, les pattes en l\'air, avec un sourire.'] }],
    petit: [{ si: [APRES], dit: [{ recit: 'Un bébé tricératops. Il a de la cire sur le nez, et il en est très fier.' }] }, { dit: [{ recit: 'Un bébé tricératops charge ton tibia. Il tombe. Il est ravi, et il recommence.' }] }],
    marin_a: [{ si: ['question_vue', '!marin_a_vu'], signe: '?', titre: 'Le crâne d\'un monstre marin', dit: ['Le crâne d\'un poisson géant, couvert de mousse. Quelqu\'un a gravé dans l\'os : « LE PLUS GROS. DORRY. »', 'Tu en fais le tour en comptant tes pas. Quarante et un.'], puis: [{ fait: 'marin_a_vu' }] }, { titre: 'Le crâne d\'un monstre marin', dit: ['« LE PLUS GROS. DORRY. » Quarante et un pas de tour. Une famille d\'oiseaux habite l\'œil gauche.'] }],
    marin_b: [{ si: ['question_vue', '!marin_b_vu'], signe: '?', titre: 'L\'autre crâne', dit: ['Un autre crâne de poisson, avec trois cornes. Il est aussi vieux que le premier. Dans l\'os : « LE PLUS GROS, C\'EST CELUI-LÀ. BROGGY. »', 'Tu en fais le tour en comptant tes pas. Quarante... et un.'], puis: [{ fait: 'marin_b_vu' }] }, { titre: 'L\'autre crâne', dit: ['« LE PLUS GROS, C\'EST CELUI-LÀ. BROGGY. » Quarante et un pas. Tu as vérifié deux fois.'] }],
    mur_traits: [{ si: ['question_vue', '!mur_lu'], signe: '?', titre: 'Le mur de Dorry', dit: ['Des milliers de traits, un par duel. Tout en bas, avant le premier trait, il y a une phrase presque effacée.', '« La petite Yuki a demandé lequel de nos deux poissons était le plus gros. On n\'était pas d\'accord. » C\'est donc pour ça qu\'ils se battent. Depuis cent ans.'], puis: [{ fait: 'mur_lu' }] }, { titre: 'Le mur de Dorry', dit: ['Un trait par match nul. Vers le milieu, il a dû manquer de place : il a continué sur le plafond.'] }],
    ...Object.fromEntries([['dorry_debout', 'GEGYAGYAGYA', 'Dorry'], ['broggy_debout', 'GABABABABA', 'Broggy']].map(([cle, rire, nom], i) => [cle, [
      { si: ['marin_a_vu', 'marin_b_vu', 'mur_lu', '!question_dite'], signe: '?', dit: ['Pourquoi on se bat ? ... Tiens. C\'est vrai, ça. Il y avait une raison. Une bonne ! Je l\'ai eue sur le bout de la langue pendant quatre-vingts ans.', 'Un POISSON ? La petite Yuki ? Les deux de la même taille, au pas près ? ... ' + rire + ' ! CENT ANS ! CENT ANS POUR UNE ÉGALITÉ !', { recit: 'Il rit si fort que des pierres tombent du volcan. Puis il s\'essuie les yeux. « Ne lui dis rien, à l\'autre. On a rendez-vous demain. J\'y tiens beaucoup. »' }], puis: [{ fait: 'question_dite' }, { paie: 1 }, { gain: { planches: 4 } }] },
      { si: ['question_dite'], dit: ['Demain, quand le volcan grondera. Et après-demain aussi. Il y a des choses qu\'on ne fait pas pour gagner, petit être.'] },
      { dit: [['Mon épée est la plus dure du monde ! C\'est elle qui a arrêté la hache de Broggy : elle était si vieille, sa hache, qu\'elle n\'a pas voulu me tuer ! GEGYAGYAGYA !', 'J\'ai pleuré comme une rivière, et ce gros malin RESPIRAIT ! Cent ans de duel, et ma hache a refusé ! C\'est la meilleure hache du monde ! GABABABABA !'][i]] },
    ]])),
    goldenweek: [
      { si: [APRES], dit: ['Mr. 3 a perdu, et mon thé a refroidi. Tu veux un gâteau de riz ? Il en reste deux. Le deuxième est pour moi. Le premier aussi.'] },
      { si: ['meche_allumee'], dit: ['C\'était joli, tout ce feu. J\'aurais dû prendre du rouge.'] },
      { si: ['duel_truque'], dit: ['Je ne me bats pas. Je pique-nique. C\'est Mr. 3 qui veut toujours travailler.', 'Attention où tu marches. Mes peintures changent l\'humeur des gens. Le noir fait trahir ses amis. Le jaune fait rire. Le vert repose. C\'est mon préféré.'] },
      { dit: [{ recit: 'Une petite fille peint un rond vert dans l\'herbe et s\'assoit dedans. « Je suis de Baroque Works. Ne me dis pas ton nom, sinon je serai obligée de te capturer. »' }] }],
    signe_noir: [{ titre: 'Un signe noir', dit: ['Tu poses le pied dessus. Pendant une seconde, tu trouves que Mr. 3 a raison sur tout. Tu retires ton pied. Quelle horreur.'] }], signe_jaune: [{ titre: 'Un signe jaune', dit: ['Tu poses le pied dessus. Tu ris. Tu ne sais pas pourquoi. C\'est très agréable, et ça dure un peu trop longtemps.'] }], signe_vert: [{ titre: 'Un signe vert', dit: ['Tu poses le pied dessus. On est bien, ici. Il y a du soleil. On pourrait prendre du thé. ... Quelqu\'un te tire par la manche.'] }],
    ...Object.fromEntries([0, 1, 2, 3].map((i) => ['statue' + i, [{ titre: 'Un Mr. 3 de cire', dit: [['Le menton haut, un doigt levé. Même en cire, on a envie de le faire taire.', 'Celui-ci a le nez un peu plus droit que le vrai. L\'artiste s\'est corrigé.', 'Une plaque : « L\'Auteur, songeant à son œuvre. » Les autres plaques disent la même chose.', 'Tu tapes dessus. Toc. Celui-là est bien en cire. Au suivant.'][i]] }]])), ...Object.fromEntries([0, 1, 2, 3].map((i) => ['fondue' + i, [{ titre: 'De la cire tiède', dit: ['Une flaque, une bosse, et au sommet, un petit 3 qui penche. Il a encore l\'air vexé.'] }]])),
    gateau_fondu: [{ titre: 'Ce qui reste du gâteau', dit: ['Une mare rose, blanche et bleue. La citrouille flotte au milieu, tête en bas. Les petits cornus viennent déjà s\'y rouler.'] }],
    volcan: [{ titre: 'Le volcan', dit: ['Il gronde plusieurs fois par jour. C\'est leur signal : dès qu\'il gronde, les deux géants se lèvent et se battent.'] }],
    epee: [{ titre: 'L\'épée de Dorry', dit: ['La lame est ébréchée d\'un bout à l\'autre. Un duel par jour, pendant cent ans.'] }], hache: [{ titre: 'La hache de Broggy', dit: ['Le manche a été changé onze fois, la lame jamais. Tu passes le doigt dessus : à force de servir, elle ne coupe presque plus.'] }],
    broche: [{ titre: 'La broche', dit: ['Une tête de tyrannosaure, dorée à point. Il te regarde avec un air de reproche. Ce matin, c\'était lui qui avait faim.'] }], cotes: [{ titre: 'Un déjeuner d\'autrefois', dit: ['On passe dessous sans se baisser. Quelqu\'un s\'en est servi pour faire sécher son linge. Une chaussette pend encore. On dirait une voile.'] }], os_banc: [{ titre: 'Un os', dit: ['Il est poli au milieu. On s\'y est beaucoup assis. En face, à trente pas, il y a la fumée de l\'autre.'] }],
    couche: [{ titre: 'Le lit de Dorry', dit: ['Un os en guise d\'oreiller. Il ne doit pas dormir beaucoup. Il doit écouter le volcan.'] }],
    statue_salon: [{ titre: 'Un autoportrait', dit: ['« L\'Auteur, chez lui. » Il s\'est fait plus grand. On sent qu\'il a hésité à se faire aussi un peu plus aimé.'] }],
  };

  return {
    lieux: { camps, gateau, crane, salon }, gens, objets, scenes: { ...PAGES.scenes, ...NOEUDS.scenes, ...histoire, ...detours }, hote, acquis: ['cap_compris', 'dorry_vu', 'question_vue', 'biere_prise', 'biere_portee', 'biere_bue', 'dorry_battu', 'duel_truque', 'agents_battus', 'corde_prise', 'meche_allumee'],
    fete: { si: [APRES], genre: 'petales' }, embleme: { genre: 'chose', modele: 'volcan', x: 16, y: 1, l: 8, p: 4 },
    chemins: [
      { de: 'ile', a: 'camps', porte: { x: 34, y: 7, modele: 'os_portique', invite: 'Suivre la fumée', serrure: ['cap_compris'], ferme: 'Une trace de pas dans la boue. Tu pourrais t\'y coucher. ... Peut-être en parler à quelqu\'un, d\'abord, près de la rivière.' }, sortie: { x: 19, y: 24, sens: 'sud', l: 3 } },
      { de: 'camps', a: 'gateau', porte: { x: 36, y: 12, modele: 'os_portique', invite: 'Suivre la trace de cire', serrure: ['duel_truque'], ferme: 'La jungle, épaisse et chaude. Une drôle d\'odeur en sort, une odeur d\'église. Rien à y faire pour l\'instant.' }, sortie: { x: 0, y: 11, sens: 'ouest', l: 3 } }],
    choses: [chose('bete_c', 'cornu', 12, 19, 'Mesurer la bête', { l: 3, p: 1, teinte: 2, fige: true }), ...PAGES.dans('ile')],
    histoire: {
      nom: 'Le duel de cent ans', bilan: 'Les deux géants sont sauvés. Et le chef de Baroque Works a enfin un nom : Crocodile, le héros d\'Alabasta.', etapes: [
        { fin: ['cap_compris'], texte: 'Le Log Pose ne bouge plus. Parles-en, au bord de la rivière.', ou: [['chef:vivi', 'vivi'], ['cap_compris', 'karoo']] }, { fin: ['dorry_vu'], texte: 'De la fumée monte au nord-est. Va voir qui habite ici.', ou: 'dorry' }, { fin: ['biere_prise'], texte: 'Un fût attend derrière la maison de Dorry. Il est pour Broggy.', ou: 'fut' }, { fin: ['biere_portee'], texte: 'Fais rouler le fût jusqu\'à Broggy, à l\'est du champ de bataille.', ou: 'broggy' },
        { fin: ['biere_bue'], texte: 'Rapporte l\'autre moitié à Dorry, et trinque avec lui.', ou: 'dorry' }, { fin: ['dorry_battu'], texte: 'Dorry te croit coupable. Arrête-le avant qu\'il se tue.', ou: 'dorry_blesse' }, { fin: ['duel_truque'], texte: 'Le volcan gronde : c\'est l\'heure du duel. Rejoins Broggy, à l\'est.', ou: 'broggy' },
        { fin: ['agents_battus'], texte: 'Quelqu\'un a mis de la cire sous le pied de Dorry. Suis la trace, à l\'est.', ou: 'agents' }, { fin: ['corde_prise'], texte: 'La cire résiste à tout. Karoo a peut-être une idée.', ou: 'karoo_corde' }, { fin: NOEUDS.faits, texte: 'Attache la corde huilée aux grosses bougies : {n} sur 3.', ou: NOEUDS.faits.map((f, i) => [f, 'noeud_' + (i + 1)]) },
        { fin: ['meche_allumee'], texte: 'Allume la mèche, devant le gâteau de cire !', ou: 'meche' }, { fin: [APRES], texte: 'Mr. 3 se cache parmi ses statues, à l\'est de la clairière.', ou: 'G1' }, { fin: ['mr0_repondu'], texte: 'Ça sonne, dans la maison de cire. Va décrocher.', ou: 'escargophone' }, { fin: ['pose_prise'], texte: 'Un objet brille, au fond de la maison de cire. Ramasse-le.', ou: 'pose' }, { fin: ['depart'], texte: 'Retourne au Merry, à la rivière. Cap sur Alabasta !', ou: 'merry' }],
    },
    quetes: [
      { cle: 'chasse', nom: 'La plus grosse des deux', si: ['chasse_vue'], etapes: [{ fin: ['mesure_a', 'mesure_b', 'mesure_c'], texte: 'Mesure les bêtes : {n} sur 3. Pays des géants, clairière de cire, et rive.', ou: [['mesure_a', 'bete_a'], ['mesure_b', 'bete_b'], ['mesure_c', 'bete_c']] }, { fin: ['chasse_jugee'], texte: 'Rends ton verdict, près de la rivière.', ou: [['chef:prince', 'prince'], ['chasse_jugee', 'zoro']] }], bilan: 'Douze pas partout. La gagnante faisait la sieste.' },
      { cle: 'rapport', nom: 'Le rapport d\'Arnote', si: ['rapport_vu'], etapes: [{ fin: FAITS_PAGES, texte: 'Retrouve les pages arrachées : {n} sur 4.', ou: FAITS_PAGES.map((f, i) => [f, 'page_' + (i + 1)]) }, { fin: ['rapport_lu'], texte: 'Remets les pages dans leur boîte, sous les pierres.', ou: 'rapport' }], bilan: 'Il suffisait de regarder d\'assez haut.' },
      { cle: 'question', nom: 'Au fait, pourquoi ?', si: ['question_vue'], etapes: [{ fin: ['marin_a_vu', 'marin_b_vu', 'mur_lu'], texte: 'Pourquoi se battent-ils ? Deux vieux crânes et un mur le savent : {n} sur 3.', ou: [['marin_a_vu', 'marin_a'], ['marin_b_vu', 'marin_b'], ['mur_lu', 'mur_traits']] }, { fin: ['question_dite'], texte: 'Quand Dorry sera sur pied, raconte-lui la raison.', ou: 'dorry_debout' }], bilan: 'Cent ans de duel pour deux poissons de la même taille.' }],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_CRATERE;
