// Water Seven : le cap ou repose le Merry, le chantier n°1, la maison des Franky, la gare du train des mers, le bar de Blueno et la chambre du maire.
// Iceburg, Kokoro, Chimney, Zambai, Tilestone, Kiwi, Mozu et le CP9 viennent du manga ; les paroles et les deux petites quetes sont de nous.
var BOURG_SERRE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Usopp, Robin, Franky ou un charpentier peuvent tenir la barre : l'histoire se raconte alors de leur cote.
  const AVANT = '!ile:serre', APRES = 'ile:serre', USOPP = 'chef:usopp', ROBIN = 'chef:robin', FRANKY = 'chef:franky', KAKU = 'chef:kaku', PAULIE = 'chef:paulie', ICE = 'chef:iceburg', FINI = 'ile:citadelle', AU_SEC = ['!verite', 'vague_passee'], PAS_AU_TRAIN = ['!depart', FINI]; // entre les deux iles, ils sont montes dans le Rocketman

  const WAGONS = semer('wagon', { modele: 'wagon_jouet', invite: 'Ramasser le wagon', titre: 'Un petit wagon', son: 'cristal' }, [
    { zone: 'ile', x: 33, y: 9, si: ['wagons_vus'], plus: { teinte: 0 }, dit: 'Un wagon bleu, en bois, long comme ta main. Les roues tournent encore. Dessous, une marque au fer : un T, dans un rond.' },
    { zone: 'dock', x: 16, y: 22, si: ['wagons_vus'], plus: { teinte: 1 }, dit: 'Un wagon rouge, coincé sous une planche. Quelqu\'un l\'a sculpté avec un couteau de charpentier, un soir où il n\'arrivait pas à dormir.' },
    { zone: 'ferraille', x: 24, y: 15, si: ['wagons_vus'], plus: { teinte: 2 }, dit: 'Un wagon jaune, au milieu de la ferraille. Il est propre. Quelqu\'un ici le nettoie tous les jours, et ne s\'en est jamais vanté.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'serre', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const MER = { eau: ['#0c4c8c', '#2478c0', '#74bce8', '#f0fcff'], bord: '#dcecf4', loin: '#a8d4ec' };
  const NUIT = { soleil: ['#a4bcec', 1.5, [-4, 9, 3]], ciel: ['#5c74ac', '#282c48', 1.1], voute: ['#060a20', '#101a40', '#24386c', '#48649c'], brume: ['#1c2c54', 22, 52], loin: '#101c40', eau: ['#06122c', '#0e2450', '#28508c', '#90b4e4'], bord: '#8ca4d0' };
  const TEMPETE = { soleil: ['#b4c0d4', 1.8, [-5, 8, 2]], ciel: ['#6c7c98', '#343c4c', 1.2], voute: ['#141a2c', '#28324c', '#48566c', '#78869c'], brume: ['#48566e', 20, 48], loin: '#2c384e', eau: ['#0c1c34', '#1c3858', '#4c7494', '#dcecf4'], bord: '#a4b8cc', air: ['#c8dcf4', 'pluie', 90] };
  const SOLS = { nu: ['dalle', ['#b89c84', '#d0b69c', '#e6d0b6', '#f8e8d0']], herbe: ['herbe', ['#3c7c54', '#549c60', '#7cbc70', '#acd88c', '#dcf0b4']], terre: ['dalle', ['#a4907c', '#bca894', '#d4c2ac', '#ecdcc6']], dalle: ['dalle', ['#a8b4bc', '#c0cad0', '#d8e0e2', '#f0f4f2']], crete: ['roche', ['#94a0a8', '#b0bcc2', '#ccd6d8', '#ecf0ee']] };
  const JOUR = { ...MER, soleil: ['#fff2d4', 3, [-4, 9, 3]], ciel: ['#d4ecff', '#8c94a0', 1.6], voute: ['#1c6cc4', '#4ca0e0', '#a0d4f4', '#f0f8ff'], brume: ['#d0e8f4', 30, 66], air: ['#ffffff', 'poussiere', 40] };
  const cap = {
    nom: 'Le cap des rochers', sous: 'C\'est là qu\'on laisse les navires dont on a honte', biome: 'plage', semis: 'lagune', taille: [38, 25], graine: 44,
    teintes: { ...JOUR, sols: { ...SOLS, nu: ['sable', ['#c8ac84', '#dcc29c', '#ecd8b6', '#faeed4']], crete: ['roche', ['#7c8088', '#989ca2', '#b8bcbe', '#dcdedc']] } },
    eclaircie: { si: ['famille_battue', '!matin', AVANT], teintes: { ...NUIT, air: ['#e4ecff', 'poussiere', 30] } },
    traits: [['terre', 20, 11, 17, 9.4, 0.4], ['mont', 14, 2, 12, 2.4], ['boite', 8, 16, 14, 6, '~'], ['boite', 8, 8, 26, 7], ['boite', 34, 9, 4, 4], ['sentier', 36, 10, 20, 11, 12, 13], ['pre', 26, 15, 4, 2.4], ['bois', 27, 6, 7, 3, 0.2], ['bois', 28, 17, 5, 3, 0.2], ['rocaille', 20, 11, 14, 7, 0.04], ['enclos', 28, 4, 5, 4, 30]],
    choses: [
      { cle: 'merry_cap', genre: 'chose', modele: 'merry', x: 11, y: 16, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: 2, dy: -1 }, si: ['!' + FINI] },
      adversaire('usopp_cap', 14, 12, { troupe: ['usopp'], noms: ['Usopp'], gagne: ['duel_merry'], sens: 1, si: ['famille_battue', AVANT, '!' + USOPP] }),
      adversaire('demonteurs', 14, 12, { troupe: ['pirate_recrue', 'hache', 'pirate_tireur', 'pirate_recrue'], noms: ['Kiwi', 'Démonteur', 'Démonteur', 'Mozu'], gagne: ['duel_merry'], sens: 1, si: ['famille_battue', AVANT, USOPP] }),
      coffre('coffre_cap', 30, 5), barre('rocher_cap', 'rocher', 30, 7),
    ],
    meubles: [{ meuble: 'epave_mat', x: 24, y: 16 }, { meuble: 'caisses', x: 20, y: 8 }, { meuble: 'tonneau', x: 21, y: 8 }],
  };
  const dock = {
    nom: 'Le chantier n°1', sous: 'Galley-La. Fournisseur du gouvernement, et des pirates polis', biome: 'plage', semis: 'lagune', taille: [44, 28], graine: 52, poses: { G: [22, 17], B: [27, 9] }, plus: { G1: { si: [['masques_tombes', APRES]] } },
    teintes: { ...JOUR, sols: { ...SOLS, nu: ['terre', ['#947c64', '#ac947a', '#c4ac92', '#dcc8ae']] } },
    eclaircie: { si: ['robin_vue', '!depart'], teintes: { ...NUIT, soleil: ['#ffb474', 1.7, [5, 7, 3]], ciel: ['#6c6484', '#34283c', 1.15], brume: ['#3c2c44', 22, 52], air: ['#ffa860', 'braise', 40] } },
    traits: [['terre', 22, 14, 20.6, 11.6, 0.2], ['mont', 22, 1.6, 17, 1.8], ['boite', 4, 9, 36, 16, '_'], ['boite', 0, 13, 5, 3, '_'], ['boite', 30, 17, 11, 7, '~'], ['boite', 6, 6, 32, 3, '_'], ['enclos', 4, 18, 6, 5, 7], ['pre', 40, 11, 1.6, 2]],
    batiments: [maison('siege', 19, 6, 7, 1, { type: 'marteau', dans: 'galley' }), maison('remise_1', 10, 6, 5, 0, { type: 'scie', ferme: 'La remise du chantier n°2. À travers la porte, on entend scier, chanter, et quelqu\'un crier que ce n\'est PAS droit.' }), maison('remise_2', 31, 6, 5, 2, { type: 'ancre', ferme: 'L\'atelier des mâts. Une pancarte : « Interdit aux filles en jupe courte. Signé : Paulie. » Dessous, une autre écriture : « Va travailler, Paulie. »' })],
    choses: [
      chose('porte_un', 'porte_chantier', 6, 10, 'Regarder la grande porte', { l: 3, fige: true }), chose('grue', 'grue_dock', 27, 14, 'Regarder la grue', { l: 2, p: 2, fige: true }), chose('coque', 'coque_chantier', 31, 18, 'Regarder le galion', { l: 8, p: 3, plat: true, acces: { dx: -2, dy: 0 } }),
      { cle: 'kaku', genre: 'pnj', x: 16, y: 13, sens: -1, si: ['maire_vu', '!verdict', AVANT, '!' + KAKU], gens: 'kaku' }, { cle: 'lulu_verdict', genre: 'pnj', x: 16, y: 13, sens: -1, si: ['maire_vu', '!verdict', AVANT, KAKU], gens: 'lulu' },
      { cle: 'lucci_dock', genre: 'pnj', x: 20, y: 12, sens: 1, si: ['!verdict', AVANT, '!chef:lucci'], gens: 'lucci' }, { cle: 'paulie', genre: 'pnj', x: 13, y: 18, sens: 1, si: ['!matin', AVANT, '!' + PAULIE], gens: 'paulie' }, { cle: 'tilestone', genre: 'pnj', x: 25, y: 13, sens: 1, si: [['!robin_vue', APRES], PAS_AU_TRAIN], gens: 'tilestone' },
      adversaire('franky_colere', 17, 15, { troupe: ['franky', 'pirate_recrue', 'pirate_recrue'], noms: ['Franky', 'Kiwi', 'Mozu'], but: 'tenir:3', gagne: ['franky_battu'], sens: -1, si: ['matin', AVANT, '!' + FRANKY] }), adversaire('agents', 17, 15, { troupe: ['pirate_tireur', 'hache', 'pirate_tireur'], noms: ['Corgi', 'Homme en noir', 'Homme en noir'], gagne: ['franky_battu'], sens: -1, si: ['matin', AVANT, FRANKY] }),
      adversaire('charpentiers', 21, 13, { troupe: ['paulie', 'lulu', 'hache'], noms: ['Paulie', 'Lulu', 'Tilestone'], gagne: ['charpentiers_battus'], sens: -1, si: ['robin_vue', AVANT, '!' + PAULIE] }), adversaire('collegues', 21, 13, { troupe: ['lulu', 'hache', 'hache'], noms: ['Lulu', 'Tilestone', 'Charpentier'], gagne: ['charpentiers_battus'], sens: -1, si: ['robin_vue', AVANT, PAULIE] }),
      { cle: 'iceburg_sol', genre: 'pnj', x: 23, y: 11, sens: -1, si: [APRES, '!depart', '!' + ICE], gens: 'iceburg' }, { cle: 'lulu_sol', genre: 'pnj', x: 23, y: 11, sens: -1, si: [APRES, '!depart', ICE], gens: 'lulu' }, { cle: 'paulie_corde', genre: 'pnj', x: 26, y: 12, sens: -1, si: [APRES, '!depart', '!' + PAULIE], gens: 'paulie' },
      ...WAGONS.dans('dock'), coffre('coffre_dock', 6, 19), barre('ronces_dock', 'ronces', 7, 22),
    ],
    meubles: [{ meuble: 'tas_planches', x: 12, y: 10, l: 2 }, { meuble: 'tas_planches', x: 17, y: 20, l: 2, teinte: 1 }, { meuble: 'tas_planches', x: 34, y: 11, l: 2 }, { meuble: 'etabli', x: 37, y: 13, l: 2 }, { meuble: 'caisses', x: 14, y: 21 }, { meuble: 'tonneau', x: 27, y: 21 }, { meuble: 'lampadaire', x: 17, y: 9 }, { meuble: 'lampadaire', x: 28, y: 9 }],
  };
  const ferraille = {
    nom: 'La Franky House', sous: 'On démonte. On ne demande pas à qui c\'était', biome: 'plage', semis: 'lagune', taille: [38, 25], graine: 63,
    teintes: { ...JOUR, sols: { ...SOLS, nu: ['terre', ['#8c6c54', '#a68468', '#c09e80', '#d8ba9c']], terre: ['terre', ['#745844', '#8e6e56', '#a8866c', '#c4a488']] } },
    eclaircie: { si: ['famille_battue'], teintes: { ...MER, soleil: ['#ffcc94', 2.7, [-7, 5, 3]], ciel: ['#ffe0c0', '#8c7c80', 1.45], brume: ['#f0ccac', 26, 58], air: ['#e8c8a0', 'poussiere', 90] } },
    traits: [['terre', 19, 13, 17.4, 10.4, 0.35], ['mont', 19, 1.6, 14, 1.6], ['boite', 6, 7, 26, 13], ['boite', 0, 12, 7, 3], ['sentier', 1, 13, 18, 13, 18, 11], ['pre', 8, 19, 3, 1.6], ['enclos', 26, 13, 6, 6, 29], ['rocaille', 19, 14, 13, 7, 0.05]],
    choses: [
      chose('franky_house', 'franky_house', 14, 5, 'Regarder la maison', { l: 9, p: 3, fige: true, si: ['!famille_battue'] }), chose('franky_rasee', 'franky_rasee', 14, 5, 'Regarder ce qui reste', { l: 9, p: 3, fige: true, si: ['famille_battue'] }),
      adversaire('famille', 18, 12, { troupe: ['hache', 'pirate_recrue', 'pirate_tireur', 'pirate_recrue'], noms: ['Zambai', 'Franky Family', 'Franky Family', 'Franky Family'], gagne: ['famille_battue'], sens: -1, si: ['verdict', AVANT] }),
      { cle: 'zambai', genre: 'pnj', x: 12, y: 11, sens: 1, si: ['famille_battue', PAS_AU_TRAIN], gens: 'zambai' }, ...WAGONS.dans('ferraille'), coffre('coffre_ferraille', 27, 14), barre('grille_ferraille', 'grille', 29, 18),
    ],
    meubles: [{ meuble: 'tas_ferraille', x: 9, y: 9, l: 2 }, { meuble: 'tas_ferraille', x: 25, y: 10, l: 2, teinte: 1 }, { meuble: 'tas_ferraille', x: 21, y: 17, l: 2, teinte: 2 }, { meuble: 'tas_planches', x: 11, y: 16, l: 2 }],
  };
  const gare = {
    nom: 'Blue Station', sous: 'Le train des mers part d\'ici. S\'il n\'y a pas de vague', biome: 'plage', semis: 'lagune', taille: [44, 26], graine: 71,
    teintes: { ...JOUR, sols: SOLS },
    eclaircie: { si: ['verite', '!depart'], teintes: TEMPETE },
    traits: [['terre', 22, 11, 20.4, 9, 0.2], ['mont', 22, 1.2, 16, 1.4], ['boite', 4, 7, 36, 11, '_'], ['boite', 38, 9, 6, 3, '_'], ['boite', 1, 18, 42, 7, '~'], ['boite', 12, 17, 20, 2, '_'], ['boite', 24, 7, 1, 5, '^'], ['boite', 12, 10, 1, 6, '^'], ['boite', 32, 12, 1, 5, '^'], ['pre', 5, 9, 1.6, 2]],
    batiments: [maison('gare_maison', 14, 7, 7, 2, { type: 'horloge', ferme: 'Le guichet. « Prochain départ : quand la mer voudra. » Une chaise, une bouteille vide, et une empreinte de grenouille sur la vitre.' })],
    epreuve: {
      fait: 'vague_passee', si: ['verite'], genre: 'sauvetage', nom: 'L\'Aqua Laguna', consigne: 'Sonne la cloche, puis préviens tout le monde.', depart: 'cloche_alerte', zone: [3, 7, 37, 12], abri: [8, 15], refuge: [17, 9], eau: { bas: 18, haut: 10, pas: 2800 }, jet: 'eau', notes: { cloche_alerte: 0, gonbe_bas: 2, chimney_bas: 3, loueur_bas: 4, mousse_bas: 5, mozu_bas: 6, veilleur_bas: 7 }, timbre: 'cloche',
      gens: [
        { cle: 'gonbe_bas', id: 'b_gonbe', x: 10, y: 17, ou: 'Gonbe, au bord de l\'eau', dit: 'Miaou ! (Le lapin file vers la gare. Il a très bien compris.)' }, { cle: 'chimney_bas', id: 'v_chimney', x: 20, y: 17, ou: 'Chimney, devant les rails', dit: 'Gonbe ! GONBE ! ... Il est déjà parti ? Oh ! ATTENDS-MOI !' },
        { cle: 'loueur_bas', id: 'v_loueur', x: 29, y: 16, ou: 'Le loueur, plus à droite', dit: 'Mes Yagara savent nager. Moi, non ! J\'y vais !' }, { cle: 'mousse_bas', id: 'v_mousse_quai', x: 38, y: 16, ou: 'Le mousse, au bout du quai', dit: 'La cloche ? J\'ai cru que c\'était le repas ! Merci !' },
        { cle: 'mozu_bas', id: 'v_mozu', x: 36, y: 12, ou: 'Mozu, en haut à droite', dit: 'Je cherchais Kiwi ! Elle est à l\'abri ? Alors moi aussi !' }, { cle: 'veilleur_bas', id: 'v_varlope', x: 27, y: 11, ou: 'Le veilleur, derrière le muret', dit: 'Je gardais les wagons. Ils se garderont tout seuls !' },
      ],
      signal: 'La mer se RETIRE. Puis une ligne blanche se lève, tout au fond. Six personnes sont encore en bas. Cours les prévenir !', fin: 'Tout le monde monte. À la gare, toi aussi !', rate: 'L\'eau arrive la première. On te repêche. Ceux que tu as prévenus sont à l\'abri. Sonne encore !',
      bravo: 'La porte claque. La vague s\'abat sur le quai, et la gare tremble jusqu\'au toit. Puis plus rien. Dans le noir, une vieille dame compte à voix haute. Six. Et toi. « Ngagaga ! Le compte est bon. »', puis: [{ paie: 1 }, { gain: { ecus: 150, xp: 130 } }],
    },
    choses: [
      { cle: 'cloche_alerte', genre: 'chose', modele: 'cloche_ville', x: 7, y: 14, jeu: true, invite: 'Sonner l\'alerte' },
      chose('train', 'train_mer', 13, 19, 'Regarder le train', { l: 9, p: 2, plat: true, acces: { dx: 3, dy: -1 }, si: [['!verite', FINI]] }), chose('rocketman', 'rocketman', 22, 19, 'Regarder le Rocketman', { l: 9, p: 2, plat: true, acces: { dx: 3, dy: -1 }, si: ['verite', '!depart'] }),
      { cle: 'kokoro', genre: 'pnj', x: 30, y: 15, sens: -1, si: [PAS_AU_TRAIN, AU_SEC], gens: 'kokoro' }, { cle: 'kokoro_porte', scene: 'kokoro', genre: 'pnj', x: 19, y: 9, sens: -1, si: ['verite', '!vague_passee'], gens: 'kokoro' }, { cle: 'chimney', genre: 'pnj', x: 26, y: 16, sens: 1, si: [PAS_AU_TRAIN, AU_SEC], gens: 'chimney' }, { cle: 'gonbe', genre: 'pnj', x: 25, y: 16, sens: 1, si: [PAS_AU_TRAIN, AU_SEC], gens: 'gonbe' }, { cle: 'yokozuna', genre: 'pnj', x: 16, y: 15, sens: 1, si: ['!verite'], gens: 'yokozuna' },
      chose('petite_loco', 'wagon_jouet', 28, 15, 'Regarder la petite locomotive', { teinte: 1, si: ['depart', '!' + FINI] }), coffre('coffre_gare', 37, 15),
    ],
    meubles: [{ meuble: 'lampadaire', x: 13, y: 16 }, { meuble: 'lampadaire', x: 31, y: 16 }, { meuble: 'caisses', x: 35, y: 15 }, { meuble: 'tonneau', x: 36, y: 14 }, { meuble: 'banc', x: 19, y: 11, l: 2 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const galley = {
    nom: 'La chambre du maire', sous: 'Trois verrous, et une souris en liberté', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 4, l: 5, p: 3, teinte: 0 }],
    tons: { plancher: ['#7a4c34', '#986444', '#b88058', '#d8a478'], tapis: ['#24507c', '#3c70a0', '#6498c4', '#a0c8e4'], murs: { haut: '#c8b8d0', clair: '#e0d4e6', bas: ['#5c3a2c', '#7c5440', '#9c7056', '#bc9070'] } },
    plan: ['.E..W...W..e.', '.............', '..l..........', '.............', '..........b..', '.............', '.............', 'p...........1', '.............'], legende: { b: ['bureau', 2, 1, {}], 1: { genre: 'coffre', cle: 'coffre_galley' } },
    choses: [{ cle: 'iceburg_lit', genre: 'pnj', x: 5, y: 4, sens: -1, si: ['charpentiers_battus', '!masques_tombes', AVANT, '!' + ICE], gens: 'iceburg' }, { cle: 'veilleur_lit', genre: 'pnj', x: 5, y: 4, sens: -1, si: ['charpentiers_battus', '!masques_tombes', AVANT, ICE], gens: 'veilleur' }, chose('portrait_tom', 'portrait_tom', 7, 1, 'Regarder le portrait')],
  };
  const bar_blueno = {
    nom: 'Le bar de Blueno', sous: 'La porte grince. Toutes les portes grincent, chez lui', biome: 'plage', interieur: 'maison', tapis: [{ x: 5, y: 4, l: 3, p: 2, teinte: 0 }],
    tons: { plancher: ['#5a4030', '#785842', '#987458', '#b89474'], tapis: ['#3c5c4c', '#5a7c68', '#84a48c', '#b8ccb4'], murs: { haut: '#a8b48c', clair: '#c8d0ac', bas: ['#483428', '#644a38', '#82644c', '#a08064'] } },
    plan: ['.E..W..F..W..', '..k..........', '.............', '..t.......t..', '.o........o..', '......t......', '.....o.......', 'p...........1', '.............'], legende: { k: ['comptoir', 3, 1, {}], 1: { genre: 'coffre', cle: 'coffre_bar7' } },
    choses: [{ cle: 'blueno', genre: 'pnj', x: 6, y: 2, sens: -1, si: ['!masques_tombes', AVANT, '!chef:blueno'], gens: 'blueno' }, { cle: 'masque_bleu', genre: 'pnj', x: 9, y: 6, sens: -1, si: ['!masques_otes'], gens: 'masque_bleu' }],
  };

  const gens = {
    iceburg: { nom: 'Iceburg, maire de Water Seven', id: 'iceburg' }, veilleur: { nom: 'Le veilleur du chantier', id: 'v_varlope' }, kalifa: { nom: 'Kalifa, secrétaire', id: 'kalifa' }, kaku: { nom: 'Kaku, charpentier', id: 'kaku' }, lulu: { nom: 'Lulu, charpentier', id: 'lulu' }, lucci: { nom: 'Lucci, charpentier', id: 'lucci' }, paulie: { nom: 'Paulie, charpentier', id: 'paulie' }, blueno: { nom: 'Blueno, barman', id: 'blueno' }, usopp_cap: { nom: 'Usopp', id: 'usopp' },
    tilestone: { nom: 'Tilestone, charpentier', id: 'v_tilestone' }, famille: { nom: 'Zambai, de la Franky Family', id: 'v_zambai' }, zambai: { nom: 'Zambai', id: 'v_zambai' }, demonteurs: { nom: 'Kiwi, sœur au carré', id: 'v_kiwi' }, franky_colere: { nom: 'Franky', id: 'franky' }, agents: { nom: 'Corgi, agent du gouvernement', id: 'v_corgi' }, charpentiers: { nom: 'Paulie, charpentier', id: 'paulie' }, collegues: { nom: 'Lulu, charpentier', id: 'lulu' },
    kokoro: { nom: 'Kokoro, chef de gare', id: 'v_kokoro' }, chimney: { nom: 'Chimney', id: 'v_chimney' }, gonbe: { nom: 'Gonbe', id: 'b_gonbe' }, yokozuna: { nom: 'Yokozuna', id: 'b_yokozuna' }, masque_or: { nom: 'Le masque d\'or', id: 'v_masque_or' }, masque_bleu: { nom: 'Le masque bleu', id: 'v_masque_bleu' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const VERDICT = [{ fait: 'verdict' }, { paie: 1 }, { scene: 'eau_verdict' }];
  const histoire = {
    iceburg_quai: [
      { si: ['maire_vu'], dit: ['N\'ma ! Le chantier n°1, à l\'est. Suis les coups de marteau. S\'ils s\'arrêtent, c\'est qu\'il est midi.'] },
      { signe: '!', dit: ['N\'ma. Belle figure de proue. Un mouton. On ne fait plus de moutons. (Un homme très bien habillé parle à ton navire. Une souris dort dans sa poche.)', 'Iceburg. Je suis le maire, et le patron du chantier. Ma secrétaire m\'attend pour douze rendez-vous. Je viens de tous les annuler. J\'ai le droit : je suis le maire.', 'Il est fatigué, ton bateau. Va au chantier n°1, à l\'est. Demande un charpentier. Ils te diront la vérité. C\'est leur défaut.', { choeur: 'eau_ville', combien: 1 }], choix: [oui('Confier le Merry aux meilleurs', { puis: [{ fait: 'maire_vu' }] })] },
    ],
    kalifa_maire: [
      { si: ['maire_vu'], dit: ['Le chantier n°1, monsieur Iceburg. À l\'est. Vous l\'avez construit. Je vous rappelle tout de même le chemin : c\'est mon métier.'] },
      { signe: '!', dit: ['Monsieur Iceburg. Vous rentrez avec un navire en morceaux, un équipage de pirates et onze rendez-vous de retard. Je les ai annulés. Vous alliez me le demander.', 'Vous regardez encore ce mouton. Vous avez votre tête de quand vous connaissez déjà la réponse. (Elle remonte ses lunettes.) Faites-le quand même examiner. Au chantier n°1, à l\'est.', { choeur: 'eau_ville', combien: 1 }], choix: [oui('Confier le Merry aux meilleurs', { puis: [{ fait: 'maire_vu' }] })] },
    ],
    kalifa: [{ si: ['maire_vu'], dit: ['Vous me regardez, là. C\'est du harcèlement. ... Vous ne me regardez pas ? C\'est vexant. C\'est aussi du harcèlement.'] }, { dit: ['Douze rendez-vous, monsieur Iceburg. Annulés ? Bien, monsieur Iceburg. C\'était prévu : j\'avais préparé vos excuses.'] }],
    kaku: [{ signe: '!', dit: ['Un navire à examiner ? Attends-moi là. (Il a un long nez carré et une casquette. Il court vers le bord du chantier, et il SAUTE. De trente mètres.)', '(Dix minutes. On te sert du thé. Il revient par le toit. Il ne sourit plus. Il retire sa casquette, et il cherche ses mots.)', { choeur: 'eau_quille', combien: 1 }], choix: [oui('« Alors ? Combien de jours ? »', { puis: VERDICT })] }],
    lulu_verdict: [{ signe: '!', dit: ['Kaku ! Tu es rentré ! ... Attends. C\'est toi, là ? Ou c\'est l\'autre Kaku, celui qui est sur le mât ? (Il se tape la tête. Une mèche se dresse ailleurs.)', 'C\'est pour un navire ? Laisse, j\'y vais. (Il revient une heure plus tard. Il a les cheveux tout aplatis. C\'est mauvais signe, chez lui.)', { choeur: 'eau_quille', combien: 1 }], choix: [oui('« Alors ? Combien de jours ? »', { puis: VERDICT })] }],
    lucci_dock: [{ dit: ['(Un homme en haut-de-forme te regarde. Il ne dit rien. Sur son épaule, un pigeon en cravate parle à sa place.) « Je m\'appelle Hattori ! Lui, c\'est Lucci ! Pouroupou ! »', '(Le pigeon salue. L\'homme, non. Ses yeux n\'ont pas cligné une fois.)'] }],
    paulie: [
      { si: ['verdict'], dit: ['La Franky Family ? Des démonteurs. Ils tapent d\'abord, ils revendent après. Leur tanière est au sud-est de la ville. Si tu leur casses la figure, personne ici ne pleurera.'] },
      { dit: ['Chut ! Tu ne m\'as pas vu ! Il y a trois messieurs, dehors, qui veulent leur argent. Une histoire de courses de Yagara. Le mien a fait demi-tour pour manger une fleur.', 'Et DIS à ta navigatrice, si tu en as une, de mettre un pantalon ! C\'est un CHANTIER, ici ! C\'est INDÉCENT !'] },
    ],
    tilestone: [{ si: [FINI], dit: ['ON A CONSTRUIT TON NAVIRE EN CINQ JOURS ! JE PARLE MOINS FORT, LÀ, NON ? NON ?'] }, { si: [APRES], dit: ['KAKU ! LUCCI ! CINQ ANS À LA MÊME TABLE ! (Il pleure. On l\'entend de l\'autre côté de la ville.)'] }, { si: ['matin', ICE], dit: ['PATRON ! VOUS ÊTES VIVANT ! ILS ONT TIRÉ SUR LE VEILLEUR ! IL PORTAIT VOTRE MANTEAU ! (Il chuchote. Les vitres tremblent.) Il a vu une femme. Il a dit un NOM. JE NE TE LE DIRAI PAS !'] }, { si: ['matin'], dit: ['ON A TIRÉ SUR LE PATRON ! (Il chuchote. Les vitres tremblent.) Il a vu une femme. Il a dit un NOM. Je ne te le dirai pas. JE NE TE LE DIRAI PAS !'] }, { dit: ['BONJOUR ! JE SUIS TILESTONE ! JE PARLE TOUJOURS COMME ÇA ! C\'EST À CAUSE DES MARTEAUX !'] }],
    famille: [{ signe: '!', dit: [{ si: ['!' + USOPP], texte: 'Tiens, tiens. De la visite. Le petit au long nez ? Il voulait récupérer ses deux valises. Il est revenu trois fois. TROIS. À la fin, on ne savait plus où taper.' }, { si: [USOPP], texte: 'Tiens, tiens. De la visite. Le loueur de Yagara ? Il voulait récupérer tes deux valises. Il est revenu trois fois. TROIS. À la fin, on ne savait plus où taper.' }, { si: [FRANKY], texte: '(Il plisse les yeux.) Drôle de déguisement. On dirait le grand frère. Le vrai est parti faire des courses, avec TES deux cents millions. On va te l\'enlever, ce masque.' }, { si: ['!' + FRANKY], texte: 'L\'or ? Deux cents millions ? Le grand frère est parti faire des courses avec. Il a un rêve, le grand frère. Un rêve cher.' }, { choeur: 'eau_famille', combien: 1, si: ['!' + USOPP] }], choix: [oui('Entrer. Par le mur', { puis: [{ combat: 'famille' }] })] }],
    zambai: [
      { si: [FINI], dit: ['Le grand frère est parti avec toi. On a pleuré deux jours. Prends soin de lui. Il lui faut trois colas par jour, et il ment sur le nombre.'] },
      { si: ['verite', FRANKY], dit: ['Tu y vas, grand frère ? Alors on y va aussi. Soixante, on est, et on ne sait pas nager. Ne dis pas non : on est déjà en train de pleurer.'] }, { si: ['verite'], dit: ['Ils ont pris le grand frère. Soixante, on est, et on ne sait pas nager. On vient quand même. On sera à la gare. Ne pars pas sans nous.'] }, { dit: ['Aïe. D\'accord. On a compris. L\'or n\'est PLUS là. Et la maison non plus, maintenant. Quand le grand frère va voir ça... Je ne voudrais pas être toi.'] },
    ],
    usopp_cap: [
      { si: ['dispute'], signe: '!', dit: ['(Il a planté sa fronde devant lui. Ses genoux tremblent. Il ne recule pas.) J\'ai huit mille hommes dans ces rochers ! ... Non. J\'ai moi. Et ça suffira.'], choix: [oui('Accepter le duel', { puis: [{ combat: 'usopp_cap' }] })] },
      { signe: '!', dit: ['(Usopp est assis contre la coque, couvert de bandages. Il a refusé le médecin. Il répare une planche. Il ne lève pas la tête.)', 'Alors ? Ils commencent quand, les travaux ? Demain ? ... Pourquoi tu ne dis rien ? Pourquoi PERSONNE ne dit rien ?'], choix: [oui('Lui dire', { puis: [{ fait: 'dispute' }, { scene: 'eau_dispute' }] })] },
    ],
    demonteurs: [
      { si: ['dispute'], signe: '!', dit: ['Une coque morte, c\'est du bois. Et le bois, c\'est à nous. Écarte-toi, long nez. On te laissera la tête de mouton.'], choix: [oui('Ne pas s\'écarter', { puis: [{ combat: 'demonteurs' }] })] },
      { signe: '!', dit: ['(Le Merry craque, dans le noir. Tu lui as promis des travaux. Tu n\'as pas encore osé lui dire. Tes seconds sont sur la plage. Ils attendent que tu parles.)', '(Et plus haut, dans les rochers, des lanternes descendent. Avec des scies.)'], choix: [oui('Prendre ta fronde', { puis: [{ fait: 'dispute' }, { scene: 'eau_dispute' }] })] },
    ],
    merry_cap: [
      { si: ['duel_merry', '!matin'], signe: '!', titre: 'Le Merry', dit: [{ si: ['!' + USOPP], texte: 'La mer s\'est calmée. Usopp est couché sur le dos, dans le sable. Il regarde les étoiles. Il a gagné une chose, ce soir : tu n\'oseras plus jamais dire que c\'est « juste un bateau ».' }, { si: [USOPP], texte: 'Les démonteurs ont filé. Tu poses ton front contre la coque. Elle est tiède. Tu lui dis, tout bas. Il craque, une fois. On dirait qu\'il le savait.' }], choix: [oui('Poser la main sur la coque', { puis: [{ fait: 'matin' }, { paie: 1 }, { scene: 'eau_matin' }] })] },
      { si: ['matin', AVANT], titre: 'Le Merry', dit: ['Il est toujours là, contre son rocher. Quelqu\'un a suspendu une lanterne à la proue. Quelqu\'un d\'autre, ou le même, a cloué trois planches de plus.'] }, { si: [APRES], titre: 'Le Merry', dit: ['La vague est passée. Le rocher est vide. Pas une planche, pas un clou. Une corde coupée net, comme si on l\'avait DÉNOUÉE.'] },
      { titre: 'Le Merry', dit: ['Il penche un peu. Il sourit toujours. Personne n\'a jamais su lui apprendre une autre tête.'] },
    ],
    franky_colere: [{ signe: '!', dit: ['QUI ? QUI a rasé ma MAISON ? Quarante pièces ! Un sauna ! Mes CALEÇONS de collection ! (Cheveux bleus, chemise ouverte, des bras énormes. Il pleure et il hurle.)', 'C\'est toi ? Tu as fait pleurer mes petits frères ? Alors ce n\'est pas ma semaine. Mais je te promets que ce n\'est pas la TIENNE non plus ! SUPER en colère !', { choeur: 'eau_franky', combien: 1 }], choix: [oui('Lui parler des deux cents millions', { puis: [{ combat: 'franky_colere' }] })] }],
    agents: [{ signe: '!', dit: ['(Trois hommes en noir. Ils ne regardent pas ton navire. Ils te regardent, TOI.) Cutty Flam. Vous étiez mort, il y a huit ans. Vous êtes très bien conservé.', 'Un vieux charpentier vous a laissé des plans. Un dessin, pas plus grand qu\'une nappe. Le gouvernement voudrait le voir. Le gouvernement ne demande jamais deux fois.', { choeur: 'eau_agents', combien: 1 }], choix: [oui('« SUPER non ! »', { puis: [{ combat: 'agents' }] })] }],
    masque_sol: [{ signe: '!', titre: 'Un masque', dit: ['Un masque blanc, posé sur le parapet. Pas perdu : POSÉ. Face à toi. Et sur l\'autre rive du canal, quelqu\'un te regarde.'], choix: [oui('Lever les yeux', { puis: [{ fait: 'robin_vue' }, { paie: 1 }, { scene: 'eau_robin' }] })] }],
    charpentiers: [{ signe: '!', dit: [{ si: ['!' + ICE], texte: 'Pas un pas de plus. Iceburg nous a donné un toit, un marteau et un nom. Cette nuit, quelqu\'un lui a mis cinq balles dans le corps. Il a parlé de VOUS.' }, { si: [ICE], texte: 'Pas un pas de plus, patron. Quelqu\'un a tiré sur le veilleur en croyant tirer sur VOUS. Et il a vu un membre de votre équipage. Vous n\'approcherez pas de ces gens-là. Même si je dois vous attacher.' }, 'Ne dis rien. Je ne veux rien entendre. J\'ai quarante mètres de corde, et je n\'ai pas dormi.', { choeur: 'eau_charpentiers', combien: 1 }], choix: [oui('« Laisse-moi lui parler »', { puis: [{ combat: 'charpentiers' }] })] }],
    collegues: [{ signe: '!', dit: ['Paulie. Toi ? Avec EUX ? Le patron t\'a payé tes dettes. Trois fois. Et cette nuit, on lui a mis cinq balles dans le corps. Regarde-nous. Regarde-nous en face.', { choeur: 'eau_charpentiers', combien: 1 }], choix: [oui('« Laissez-moi monter le voir »', { puis: [{ combat: 'collegues' }] })] }],
    iceburg_lit: [
      { signe: '!', dit: ['N\'ma... Te voilà. Par-dessus mes trois meilleurs hommes. Tu ne les as pas tués. Donc ce n\'est pas toi. (Il respire mal.)', { si: ['!' + ROBIN], texte: 'C\'est bien Nico Robin que j\'ai vue. Mais elle n\'a pas tiré. Derrière elle, il y avait un masque. Il est venu pour un dessin que je n\'ai plus. Il va revenir. Cette nuit.' }, { si: [ROBIN], texte: 'C\'est ton visage que j\'ai vu. Mais il était faux : il ne CLIGNAIT pas. Un masque. Ils voulaient que toute la ville te haïsse. Ils vont revenir. Cette nuit.' }, 'Barricade la porte. ... Tu entends ? Plus un marteau, plus un pas. Mes gardes ne répondent plus.'], choix: [oui('Se mettre entre lui et la porte', { puis: [{ fait: 'masques_tombes' }, { paie: 1 }, { scene: 'eau_masques' }] })] },
    ],
    veilleur_lit: [
      { signe: '!', dit: ['Patron... J\'avais froid. J\'ai mis votre manteau, et je me suis endormi dans votre fauteuil. (Il a cinq pansements, et il s\'excuse.) Je crois qu\'ils m\'ont pris pour vous.', 'La femme aux cheveux noirs, je l\'ai bien vue. Mais elle n\'a pas tiré. Derrière elle, il y avait un masque. Il a dit : « Ce n\'est pas lui. » Alors il va revenir. Cette nuit.', 'Barricadez la porte. ... Vous entendez ? Plus un marteau, plus un pas. Les gardes ne répondent plus.'], choix: [oui('Se mettre entre lui et la porte', { puis: [{ fait: 'masques_tombes' }, { paie: 1 }, { scene: 'eau_masques' }] })] },
    ],
    lulu_sol: [
      { si: ['verite'], dit: ['Le vieux requin de la cave, patron ? On l\'a mis sur les rails, à la gare. Kokoro a ri pendant dix minutes. (Il se tape la tête.) Ramenez-les tous.'] },
      { signe: '!', dit: ['Patron. On ne comprend rien. (Une mèche se dresse. Il l\'aplatit. Une autre se lève ailleurs.) Si elle n\'a rien fait, pourquoi est-ce qu\'elle les suit ?', 'Alors tu le dis, devant tout le chantier. Le Buster Call : dix navires, une île effacée. Elle les suit pour que l\'ordre ne tombe pas sur ton équipage. Elle ne vous a pas trahis. Elle vous a ACHETÉS.', 'Et ils ont pris Franky. Ton frère. Huit ans que tu fais semblant de ne pas le connaître, pour qu\'ils ne le trouvent pas. Ils l\'emmènent à Enies Lobby, comme Tom. Personne n\'en revient.', 'Leur train est parti il y a dix minutes. Il n\'y en a pas d\'autre. Et l\'Aqua Laguna arrive.', { choeur: 'eau_verite', combien: 2 }], choix: [oui('« Il n\'y en a pas d\'autre ? »', { puis: [{ fait: 'verite' }, { paie: 1 }] })] },
    ],
    iceburg_sol: [
      { si: ['verite'], dit: ['La gare, à l\'ouest. Demande Kokoro. Dis-lui que j\'ai réparé le vieux requin, à la cave. Elle comprendra. ... N\'ma. Ramène-les tous.'] },
      { signe: '!', dit: [{ si: ['!' + ROBIN], texte: 'Tu dois savoir. Elle ne vous a pas trahis. Elle vous a ACHETÉS. Le CP9 a un ordre, le Buster Call : dix navires, une île effacée. Elle les suit, et l\'ordre ne tombe pas sur vous.' }, { si: [ROBIN], texte: 'Ils te voulaient, toi. Le Buster Call sur ton équipage, ou toi avec eux. Tes amis ont dit non AVANT que tu ouvres la bouche. Alors ils sont partis avec un autre.' }, { si: ['!' + ROBIN], texte: 'Depuis vingt ans, elle court toute seule. Et la première fois qu\'elle s\'arrête, c\'est pour mourir à la place de quelqu\'un. N\'ma. J\'ai mis un pistolet sur sa tempe, moi. J\'ai honte.' }, { si: ['!' + FRANKY], texte: 'Et ils ont pris Franky. Mon frère. Le même maître, Tom, nous a tout appris. Il a construit le navire du Roi des pirates. On l\'a jugé pour ça, à Enies Lobby. Personne n\'en revient.' }, { si: [FRANKY], texte: 'Et toi, l\'idiot, tu es VIVANT. Huit ans que je te croyais mort. Ils croient que tu as les plans de Tom. Ils ont pris le long nez, qui t\'a défendu. À Enies Lobby. Personne n\'en revient.' }, 'Leur train est parti il y a dix minutes. Il n\'y en a pas d\'autre. Et l\'Aqua Laguna arrive.', { choeur: 'eau_verite', combien: 2, si: ['!' + ROBIN] }, { choeur: 'eau_verite_barre', combien: 2, si: [ROBIN] }], choix: [oui('« Il n\'y en a pas d\'autre ? »', { puis: [{ fait: 'verite' }, { paie: 1 }] })] },
    ],
    paulie_corde: [{ si: ['verite'], dit: ['Je viens. On vient tous. J\'ai une corde pour chacun de ces cinq-là. Je les ai tressées moi-même. On mangeait à la même TABLE.'] }, { si: ['chef:lucci'], dit: ['Il avait ton chapeau, ton pigeon et ta voix. Il m\'a dit : « je ne t\'ai jamais considéré comme un ami ». Cinq ans que je répondais à un PIGEON. ... Dis quelque chose, toi. Pour que je sache que ce n\'est pas toi.'] }, { dit: ['Lucci m\'a dit : « je ne t\'ai jamais considéré comme un ami ». Avec sa vraie voix. Cinq ans que je lui parlais, moi. Cinq ans que je répondais à un PIGEON.'] }],
    portrait_tom: [{ titre: 'Un portrait', dit: ['Un homme-poisson énorme, qui rit la bouche ouverte. Dessous : « Un homme doit être fier de ce qu\'il construit. » À côté de lui, deux gamins se tirent la langue. L\'un a les cheveux bleus.'] }],
    porte_un: [{ titre: 'La porte n°1', dit: ['Une porte haute comme trois maisons, avec un grand « 1 » peint dessus. Elle est ouverte. Des enfants essaient de voir. Des charpentiers font semblant de les chasser.'] }],
    grue: [{ titre: 'La grue', dit: ['Elle soulève un mât comme une paille. En haut, sur la flèche, une casquette est restée accrochée. Personne n\'ose demander comment.'] }],
    fontaine: [{ si: ['vague_passee'], titre: 'La grande fontaine', dit: ['L\'eau de la vague est montée jusqu\'au troisième étage. La ville se secoue, essore ses rideaux, et compte ses voisins. Tout le monde est là. Tout le monde râle. C\'est bon signe.'] }, { titre: 'La grande fontaine', dit: ['L\'eau monte au sommet, puis retombe d\'étage en étage, de rue en rue. En bas, sous le premier canal, on voit des toits. Des toits de maisons. La ville s\'enfonce, alors on construit au-dessus.'] }],
    coque: [{ si: ['franky_battu', '!' + FRANKY], titre: 'Le galion', dit: ['C\'était un galion. Franky a tiré dedans avec un canon d\'AIR, pour rire. Maintenant, c\'est un très grand jeu de construction.'] }, { titre: 'Le galion', dit: ['Un galion tout neuf, encore sans nom. Dix hommes marchent sur la quille. Aucun ne regarde ses pieds.'] }],
    franky_house: [{ titre: 'La Franky House', dit: ['Une maison faite avec des morceaux d\'autres choses. Un mât, un four, une moitié de bateau, et un énorme FRANKY en ampoules. De la musique. Des rires.'] }],
    franky_rasee: [{ si: [FINI], titre: 'Le terrain', dit: ['On a tout déblayé. Il y a un piquet, une ficelle, et une pancarte : « Ici, bientôt, la même. Avec DEUX saunas. »'] }, { titre: 'Ce qui reste', dit: ['Quarante pièces, un sauna. Il reste un mur, et encore : une moitié. Le F de FRANKY clignote une dernière fois.'] }],
    train: [{ titre: 'Puffing Tom', dit: ['Le train des mers. Il roule sur l\'eau, sur des rails qui flottent. Une plaque : « Construit par Tom, en dix ans, pour que cinq îles ne soient plus jamais seules. »'] }],
    rocketman: [{ titre: 'Rocketman', dit: ['Un train avec une tête de requin. C\'était le premier essai de Tom. Il va trop vite. Il ne sait pas ralentir. C\'est pour ça qu\'on l\'a caché.'] }],
    kokoro: [
      { si: [FINI], dit: ['Ngagaga ! Une île entière, en miettes ! Tom aurait tellement ri. Assieds-toi. Bois. Il est mort en étant fier, tu sais. Ce n\'est pas donné à tout le monde.'] },
      { si: ['vague_passee', APRES], signe: '!', dit: ['Ngagaga ! Tu cours bien, pour quelqu\'un qui a l\'air aussi bête. Il y a un AUTRE train. Le premier que Tom ait construit. Il n\'a pas de frein. Je ne l\'ai jamais dit à personne : on me l\'aurait pris.', 'Monte. Et eux, là, derrière toi ? La Franky Family, et tout le chantier de Galley-La ? Ils veulent venir aussi ? Ngagaga. Il va falloir se serrer.', { choeur: 'eau_depart', combien: 2, si: ['!' + ROBIN] }, { choeur: 'eau_depart_barre', combien: 2, si: [ROBIN] }], choix: [oui('Monter dans le train sans frein', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'eau_depart' }] })] },
      { si: ['verite'], dit: ['La mer se retire. C\'est l\'Aqua Laguna. Et j\'en ai SIX qui traînent encore en bas, dont ma petite-fille. Sonne la cloche, à l\'ouest. Préviens-les tous, et ramène-toi ICI. Les plus près de l\'eau d\'abord !'] },
      { dit: ['Ngagaga ! Un train qui roule sur la mer, ça t\'étonne ? Le gars qui l\'a construit était encore plus étonnant. Un homme-poisson, grand comme ça, qui riait tout le temps.', 'Il a construit un autre bateau, avant. Pour un certain Roger. On ne le lui a jamais pardonné. ... Allez, bois quelque chose. Je n\'aime pas boire seule. Enfin, si.'] },
    ],
    petite_loco: [ // Chimney est montee dans le Rocketman : ses wagons l'attendent ici
      { si: [...WAGONS.faits, '!train_monte'], titre: 'Une petite locomotive', dit: ['Elle attend toute seule, au milieu du quai. Un billet est posé dessus, en très grosses lettres : « ON REVIENT VITE. NE PAS TOUCHER. SIGNÉ : CHIMNEY. ET GONBE. »', 'Tu touches quand même. Bleu, rouge, jaune. Clic, clic, clic. Sous la locomotive, la même marque : un T, dans un rond. Tom en avait fait trois. Un par enfant.'], puis: [{ fait: 'train_monte' }, { paie: 2 }, { gain: { ecus: 180, xp: 110 } }] },
      { si: ['train_monte'], titre: 'Un petit train', dit: ['Une locomotive, trois wagons, et pas un seul rail. Il est prêt à partir.'] }, { titre: 'Une petite locomotive', dit: ['Une locomotive de bois, au milieu du quai. Un billet est posé dessus : « ELLE A PERDU SES TROIS WAGONS. UN EN VILLE, UN AU CHANTIER, UN CHEZ LES FRANKY. SIGNÉ : CHIMNEY. »'], puis: [{ fait: 'wagons_vus' }] },
    ],
    chimney: [
      { si: [...WAGONS.faits, '!train_monte'], signe: '?', dit: ['Un bleu ! Un rouge ! Un JAUNE ! (Elle les accroche. Clic, clic, clic.) Ça roule ! Gonbe, ça ROULE ! Mamie, regarde !', '(La vieille Kokoro ne rit plus. Elle prend la petite locomotive, très doucement, et elle passe le pouce sur la marque : un T, dans un rond.) « ... Il en avait fait trois. Un par enfant. »'], puis: [{ fait: 'train_monte' }, { paie: 2 }, { gain: { ecus: 180, xp: 110 } }] },
      { si: ['train_monte'], dit: ['Tchou tchou ! Gonbe est le contrôleur ! Il mange les billets ! C\'est normal, il est petit !'] }, { si: ['wagons_vus'], dit: ['Un wagon en ville, un au chantier, un chez les Franky ! Gonbe les a sentis ! Il a un très bon nez, pour un chat !'] },
      { signe: '?', dit: ['Salut ! Moi, c\'est Chimney ! Lui, c\'est Gonbe, mon chat ! (C\'est un lapin.) Mamie a une petite locomotive en bois. Mais il manque les wagons ! TROIS !', 'Mamie dit qu\'ils se sont perdus « quand Tom est parti ». Tu les cherches ? Moi, je ne peux pas : je surveille Mamie. Elle boit.'], puis: [{ fait: 'wagons_vus' }] },
    ],
    gonbe: [{ dit: ['Miaou. (C\'est un lapin. Il a de grandes oreilles, un petit nez rose, et aucun doute sur la question.)'] }],
    yokozuna: [{ dit: ['(Une grenouille haute comme une porte. Elle fait des pompes. Chaque matin, elle essaie d\'arrêter le train à mains nues. Chaque matin, le train passe.)', '(Elle a perdu un ami, un jour, dans ce train. Depuis, elle s\'entraîne. Elle te salue. Elle y retourne.)'] }],
    blueno: [{ si: ['matin', ICE], dit: ['Une sale histoire, votre veilleur. Vous avez eu de la chance. (Il essuie un verre. Il l\'essuyait déjà hier. C\'est le même verre.) On n\'en a pas toujours deux fois.'] }, { si: ['matin'], dit: ['Une sale histoire. Le maire. Je n\'aime pas les histoires. (Il essuie un verre. Il l\'essuyait déjà hier. C\'est le même verre.)'] }, { dit: ['Bienvenue. Qu\'est-ce que ce sera ? (Il est entré par le mur du fond. Il n\'y a pas de porte, dans le mur du fond. Tu as dû mal regarder.)'] }],
    masque_or: [
      { si: ['masques_otes'], dit: ['Quinze ans qu\'on se dispute, d\'un balcon à l\'autre, pour une corde à linge. Et tous les ans, au carnaval, on dansait ensemble. On garde la corde à linge. On a ajouté une chaise.'] },
      { si: ['bleu_vu', '!masques_otes'], signe: '?', dit: ['Il a dit ça ? Au premier coup de cloche ? Sans masque ? Alors... à trois. Un. Deux. (Elle retire le sien. En face, sur le pas du bar, un homme retire le sien.)', '« MADAME PINSON ? » « MONSIEUR LEROUX ? VOUS ? Le BRUIT du dimanche matin ? » (Un long silence.) « ... Vous dansez très bien, monsieur Leroux. »'], puis: [{ fait: 'masques_otes' }, { paie: 2 }, { gain: { ecus: 160, xp: 100 } }] },
      { si: ['or_vu'], dit: ['Un masque bleu, avec une grande collerette. Il boit toujours chez Blueno, au nord de la ville. Dis-lui... dis-lui que je veux bien. Il saura quoi.'] },
      { signe: '?', dit: ['Le carnaval de San Faldo ! Tout le monde porte un masque, une semaine entière. Moi, tous les ans, je danse avec le MÊME. Quinze ans ! Je n\'ai jamais vu sa figure.', 'Il m\'a proposé de nous montrer. J\'ai dit non. J\'ai peur d\'être déçue. J\'ai surtout peur qu\'il le soit. Tu irais lui parler, toi ?'], puis: [{ fait: 'or_vu' }] },
    ],
    masque_bleu: [
      { si: ['or_vu', '!bleu_vu'], signe: '?', dit: ['Elle veut bien ? ELLE VEUT BIEN ? (Il renverse son verre.) Dis-lui : au premier coup de cloche, sans masque. J\'ai peur. J\'ai une tête ordinaire. Très ordinaire.'], puis: [{ fait: 'bleu_vu' }] },
      { si: ['bleu_vu'], dit: ['Je me suis recoiffé quatre fois. Sous un masque. Va lui dire, s\'il te plaît, avant la cinquième.'] }, { dit: ['Quinze carnavals avec la même cavalière. Je connais ses pieds par cœur. Sa figure, jamais. C\'est la vie que je préfère, et elle dure une semaine par an.'] },
    ],
  };

  return {
    lieux: { cap, dock, ferraille, gare, galley, bar_blueno }, gens, scenes: { ...WAGONS.scenes, ...histoire },
    acquis: ['maire_vu', 'verdict', 'famille_battue', 'dispute', 'duel_merry', 'matin', 'franky_battu', 'robin_vue', 'charpentiers_battus', 'masques_tombes', 'vague_passee'],
    fete: [{ si: [FINI], genre: 'confettis' }, { si: ['depart', '!' + FINI], genre: 'lampions' }],
    embleme: { genre: 'chose', modele: 'fontaine_ville', x: 17, y: 1, l: 9, p: 3 },
    batiments: [maison('bar', 27, 6, 5, 1, { type: 'chope', dans: 'bar_blueno' }), maison('maison_a', 10, 6, 4, 0, { type: 'poisson', ferme: 'Une maison étroite, avec une porte sur la rue et une autre sur le canal. Un Yagara attend devant la deuxième, avec un cartable dans la gueule.' }), maison('maison_b', 32, 6, 4, 2, { type: 'botte', ferme: [{ si: ['verite', '!depart'], texte: 'Fermé. Planches clouées, sacs de sable. Sur la porte, à la craie : « On est montés chez mémé. »' }, 'Un marchand de bottes. En vitrine, une seule paire, et cette note : « Le reste a flotté. »'] })],
    chemins: [
      { de: 'ile', a: 'cap', porte: { x: 5, y: 13, modele: 'portique', invite: 'Aller au cap' }, sortie: { x: 37, y: 9, sens: 'est', h: 4 } },
      { de: 'ile', a: 'dock', porte: { x: 38, y: 13, modele: 'portique', invite: 'Aller au chantier n°1' }, sortie: { x: 0, y: 13, sens: 'ouest', l: 3 } },
      { de: 'ile', a: 'ferraille', porte: { x: 36, y: 24, modele: 'portique', invite: 'Descendre chez les Franky', serrure: [['verdict', APRES]], ferme: 'Une ruelle qui sent la rouille. Un écriteau : « FRANKY. On démonte TOUT. » Tu n\'as rien à démonter. Pas encore.' }, sortie: { x: 0, y: 12, sens: 'ouest', l: 3 } },
      { de: 'ile', a: 'gare', porte: { x: 5, y: 20, modele: 'portique', invite: 'Aller à Blue Station' }, sortie: { x: 43, y: 9, sens: 'est', l: 3 } },
    ],
    choses: [
      { cle: 'iceburg_quai', genre: 'pnj', x: 24, y: 26, sens: -1, si: ['!verdict', AVANT, '!' + ICE], gens: 'iceburg' }, { cle: 'kalifa_maire', genre: 'pnj', x: 24, y: 26, sens: -1, si: ['!verdict', AVANT, ICE], gens: 'kalifa' }, { cle: 'kalifa', genre: 'pnj', x: 26, y: 26, sens: -1, si: ['!verdict', AVANT, '!chef:kalifa', '!' + ICE], gens: 'kalifa' }, { cle: 'masque_or', genre: 'pnj', x: 17, y: 9, sens: 1, gens: 'masque_or' },
      chose('masque_sol', 'masque_blanc', 23, 23, 'Ramasser le masque', { si: ['franky_battu', '!robin_vue', AVANT] }), chose('fontaine', 'fontaine_ville', 17, 1, 'Regarder la fontaine', { l: 9, p: 3, acces: { dx: 4, dy: 3 } }), ...WAGONS.dans('ile'),
    ],
    histoire: {
      nom: 'La nuit des masques', bilan: 'Un navire perdu, deux amis partis, une ville entière dans un train sans frein. Tu sais où tu vas.', etapes: [
        { fin: ['maire_vu'], texte: 'Sur le quai, quelqu\'un de bien habillé regarde ton navire. Va lui parler.', ou: [['!' + ICE, 'kalifa_maire'], ['maire_vu', 'iceburg_quai']] }, { fin: ['verdict'], texte: 'Fais examiner le Merry au chantier n°1, à l\'est.', ou: [[KAKU, 'kaku'], ['verdict', 'lulu_verdict']] }, { fin: ['famille_battue'], texte: 'L\'or a été volé. Va chez les Franky, au sud-est.', ou: 'famille' },
        { fin: ['duel_merry'], texte: 'La nuit tombe. Retourne au Merry, au cap.', ou: [[USOPP, 'usopp_cap'], ['duel_merry', 'demonteurs']] }, { fin: ['matin'], texte: 'C\'est fini. Va poser la main sur le Merry.', ou: 'merry_cap' }, { fin: ['franky_battu'], texte: 'Quelqu\'un hurle ton nom au chantier n°1.', ou: [[FRANKY, 'franky_colere'], ['franky_battu', 'agents']] },
        { fin: ['robin_vue'], texte: 'Un masque blanc, au bord du canal, en ville.', ou: 'masque_sol' }, { fin: ['charpentiers_battus'], texte: 'Va voir le blessé, au chantier n°1. On te barrera la route.', ou: [[PAULIE, 'charpentiers'], ['charpentiers_battus', 'collegues']] }, { fin: ['masques_tombes'], texte: 'Monte dans la chambre du maire.', ou: [['!' + ICE, 'veilleur_lit'], ['masques_tombes', 'iceburg_lit']] },
        { fin: [APRES], texte: 'Le CP9 est dans la cour du chantier. Tiens-lui tête.', ou: 'G1' }, { fin: ['verite'], texte: 'Sur le chantier, quelqu\'un veut comprendre. Va lui parler.', ou: [['!' + ICE, 'lulu_sol'], ['verite', 'iceburg_sol']] }, { fin: ['vague_passee'], texte: 'À la gare. Sonne l\'alerte, et préviens tout le monde avant la mer.', ou: 'cloche_alerte' }, { fin: ['depart'], texte: 'Kokoro cache un autre train. Va la voir.', ou: 'kokoro' },
      ],
    },
    quetes: [
      { cle: 'wagons', nom: 'Trois petits wagons', si: ['wagons_vus'], etapes: [{ fin: WAGONS.faits, texte: 'Trois wagons : en ville, au chantier, chez les Franky. {n} sur 3.', ou: WAGONS.faits.map((f, i) => [f, 'wagon_' + (i + 1)]) }, { fin: ['train_monte'], texte: 'Rapporte les wagons à la gare.', ou: [[PAS_AU_TRAIN, 'petite_loco'], ['train_monte', 'chimney']] }], bilan: 'Un petit train de bois roule de nouveau. Il ne va nulle part, et c\'est parfait.' },
      { cle: 'carnaval', nom: 'Quinze ans de carnaval', si: ['or_vu'], etapes: [{ fin: ['bleu_vu'], texte: 'Trouve le masque bleu, au bar de Blueno.', ou: 'masque_bleu' }, { fin: ['masques_otes'], texte: 'Retourne voir le masque d\'or, dans la rue du nord.', ou: 'masque_or' }], bilan: 'Deux voisins fâchés dansaient ensemble depuis quinze ans.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_SERRE;
