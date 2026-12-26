// Thriller Bark : le cimetiere, le manoir et sa salle a manger, le jardin des peluches, le laboratoire, et un pont en ruine ou le jour se leve.
// Spoil, Cindry, Lola, Kumashi, Hogback et les zombies viennent du manga ; les paroles et les petites quetes sont de nous.
var BOURG_BRUMES = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Brook monte a bord a la fin, sauf s'il tient deja la barre : il revient alors chercher sa propre ombre. Les gens du manoir aussi peuvent la tenir : quelqu'un d'autre est alors a leur place.
  const AVANT = '!ile:brumes', APRES = 'ile:brumes', BROOK = 'chef:brook';

  const SEL = semer('sel', { modele: 'sac_sel', invite: 'Prendre le sel', titre: 'Un sac de gros sel', son: 'cristal' }, [
    { zone: 'cimetiere', x: 33, y: 19, si: ['sel_su'], dit: 'Un sac de sel, posé sur une tombe. Quelqu\'un en a tracé un cercle, tout autour. Celui-là dormait tranquille.' },
    { zone: 'manoir', x: 38, y: 19, si: ['sel_su'], dit: 'Un sac de sel, contre le mur, avec une étiquette : « DÉFENSE DE GOÛTER ». Elle est soulignée quatre fois. Un zombie a dû essayer.' },
    { zone: 'salon', x: 3, y: 7, si: ['sel_su'], dit: 'Au fond du buffet, derrière les bougies. La salière du docteur. Elle est neuve. Personne n\'a jamais osé la mettre sur la table.' },
  ]);
  const BOCAUX = semer('bocal', { modele: 'bocal_ombre', invite: 'Prendre le bocal', titre: 'Une ombre en bocal', son: 'cristal' }, [
    { zone: 'salon', x: 14, y: 7, si: ['lola_vue'], plus: { teinte: 0 }, dit: 'L\'ombre fait les cent pas au fond du bocal. L\'étiquette dit : « Barbu. Mauvais caractère. À garder pour un ours. »' },
    { zone: 'jardin', x: 31, y: 17, si: ['lola_vue'], plus: { teinte: 1 }, dit: 'Posé entre deux peluches. L\'ombre te voit. Elle colle ses deux mains à la vitre.' },
    { zone: 'labo', x: 3, y: 7, si: ['lola_vue'], plus: { teinte: 2 }, dit: 'Sur l\'étagère du docteur, entre « Pieds gauches » et « Divers ». L\'ombre dort, roulée en boule.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'brumes', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const SOLS = { nu: ['terre', ['#4c4656', '#665e6e', '#827888', '#a498a6']], herbe: ['herbe', ['#2c3c40', '#3e5450', '#567064', '#789080', '#a4b49c']], terre: ['terre', ['#564a50', '#706068', '#8c7a80', '#ac989a']], dalle: ['dalle', ['#50505e', '#6a6a78', '#888894', '#acaab0']], crete: ['roche', ['#2e2c3c', '#444254', '#605c70', '#827c90']] };
  const NUIT = { soleil: ['#c8d0f0', 1.9, [-4, 8, 3]], ciel: ['#8c94b4', '#3c3848', 1.6], voute: ['#2c2c48', '#4c4c6c', '#787890', '#a8a4b0'], brume: ['#7c809c', 15, 38], air: ['#d8dcf0', 'poussiere', 60] }, EAU = { eau: ['#1c2c48', '#304868', '#5c7890', '#b0c0c8'], bord: '#c0c8d0', loin: '#787c94' };
  const MATIN = { soleil: ['#ffd8a0', 2.9, [-6, 6, 3]], ciel: ['#f4d8c8', '#8c7c88', 1.6], voute: ['#6c8cc0', '#a8b4d0', '#f0c8a8', '#ffe8b8'], brume: ['#e8d0c0', 24, 58], air: ['#ffe8b0', 'poussiere', 60], loin: '#d0b8b0' };
  const cimetiere = {
    nom: 'Le cimetière', sous: 'On y dort mal', biome: 'jungle', semis: 'macabre', taille: [44, 28], graine: 23, teintes: { ...EAU, ...NUIT, brouillard: ['#80849c', 0.4], sols: SOLS },
    eclaircie: { si: [APRES], teintes: MATIN },
    traits: [
      ['terre', 22, 14, 20.6, 12.6, 0.2], ['mont', 22, 2, 18, 2], ['boite', 18, 5, 8, 4], ['sentier', 21, 27, 21, 6], ['sentier', 21, 16, 9, 15], ['sentier', 21, 16, 34, 14], ['boite', 20, 24, 4, 4], ['pre', 9, 15, 5, 4], ['pre', 33, 14, 6, 5],
      ['enclos', 34, 6, 6, 5, 37], ['bois', 13, 7, 6, 3, 0.24], ['bois', 11, 22, 6, 3, 0.2], ['bois', 33, 22, 6, 3, 0.2], ['rocaille', 22, 15, 16, 8, 0.03],
    ],
    batiments: [maison('crypte', 8, 6, 5, 0, { type: 'rien', ferme: [{ si: [APRES], texte: 'Une crypte, bien fermée. De l\'intérieur, plus personne ne pousse.' }, 'Une crypte. La porte est fermée à clef, de l\'INTÉRIEUR. Tu frappes. Quelqu\'un répond : « Occupé. »'] })],
    choses: [
      adversaire('zombies', 21, 13, { troupe: ['hache:zombie', 'pirate_recrue:zombie', 'arbalete:zombie'], noms: ['Zombie mal luné', 'Zombie tout frais', 'Zombie qui vise mal'], gagne: ['zombies_battus'], sens: -1, si: ['!zombies_battus', AVANT] }),
      ...[[28, 11, 0], [31, 13, 1], [28, 16, 2], [36, 17, 0], [15, 11, 1], [15, 19, 2], [27, 21, 1]].map(([x, y, teinte], i) => chose('stele' + (i + 1), 'tombe_ronfle', x, y, 'Lire la pierre', { teinte, scene: 'stele' })),
      chose('camp', 'tente_lola', 6, 11, 'Regarder le camp', { l: 3, p: 2 }), { cle: 'lola', genre: 'pnj', x: 10, y: 14, sens: 1, si: [['!matin_passe', APRES]], gens: 'lola' }, { cle: 'barbu', genre: 'pnj', x: 6, y: 16, sens: 1, gens: 'barbu' }, { cle: 'bandana', genre: 'pnj', x: 12, y: 17, sens: -1, gens: 'bandana' },
      ...SEL.dans('cimetiere'), coffre('coffre_cimetiere', 36, 8), barre('grille_cimetiere', 'grille', 37, 10),
    ],
    meubles: [{ meuble: 'arbre_sec', x: 17, y: 9 }, { meuble: 'arbre_sec', x: 26, y: 8, teinte: 1 }, { meuble: 'lanterne_crane', x: 19, y: 20 }, { meuble: 'lanterne_crane', x: 24, y: 9 }, { meuble: 'tonneau', x: 4, y: 14 }],
  };
  const manoir = {
    nom: 'La cour du manoir', sous: 'Toutes les fenêtres te regardent', biome: 'jungle', semis: 'macabre', taille: [46, 28], graine: 34, teintes: { ...EAU, ...NUIT, sols: SOLS },
    eclaircie: { si: [APRES], teintes: MATIN },
    traits: [['terre', 23, 14, 21, 12.4, 0.2], ['mont', 23, 1.6, 20, 1.6], ['boite', 5, 5, 36, 6], ['boite', 8, 9, 30, 9, '_'], ['boite', 20, 5, 6, 5, '_'], ['boite', 21, 17, 4, 11, '_'], ['pre', 9, 20, 5, 3], ['pre', 37, 20, 5, 3], ['terre', 8, 21.4, 4.6, 3.6, 0.1], ['enclos', 4, 18, 6, 5, 7], ['bois', 14, 22, 5, 3, 0.2], ['bois', 32, 23, 5, 2.4, 0.2]],
    batiments: [
      { cle: 'manoir_hogback', modele: 'manoir_macabre', x: 7, y: 5, l: 9, p: 3, porte: 4, dans: 'salon', si: ['assiettes_finies'], ferme: 'La porte du manoir. Une assiette se casse à un doigt de ton oreille. La domestique en a encore une pile.' },
      { cle: 'grand_mat', modele: 'grand_mat', x: 29, y: 5, l: 9, p: 3, porte: 4, dans: 'labo', si: ['perona_battue'], ferme: [{ si: ['sel_su'], texte: 'La porte du laboratoire. Fermée. « La clef est au jardin, avec la princesse », dit une gargouille. Tu ne savais pas qu\'elles parlaient.' }, 'Un mât grand comme une cathédrale. En bas, une porte. Derrière, quelqu\'un aiguise un sabre, et fredonne un air très gai.'] },
    ],
    choses: [
      { cle: 'cindry', genre: 'pnj', x: 14, y: 12, sens: 1, si: [AVANT], gens: 'cindry' }, chose('tombe_cindry', 'tombe_ronfle', 14, 12, 'Se recueillir', { teinte: 2, si: [APRES] }), { cle: 'mariee', genre: 'pnj', x: 31, y: 14, sens: -1, si: [AVANT], gens: 'mariee' }, { cle: 'pingouin', genre: 'pnj', x: 19, y: 20, sens: 1, si: [AVANT], gens: 'pingouin' },
      ...SEL.dans('manoir'), coffre('coffre_manoir', 6, 20), barre('ronces_manoir', 'ronces', 7, 22),
    ],
    meubles: [{ meuble: 'puits', x: 23, y: 13 }, { meuble: 'tas_assiettes', x: 16, y: 11 }, { meuble: 'lanterne_crane', x: 19, y: 10 }, { meuble: 'lanterne_crane', x: 27, y: 10 }, { meuble: 'arbre_sec', x: 11, y: 17 }, { meuble: 'arbre_sec', x: 35, y: 17, teinte: 1 }],
  };
  const jardin = {
    nom: 'Le jardin de Perona', sous: 'Tout y est mignon. C\'est bien ce qui inquiète', biome: 'jungle', semis: 'macabre', taille: [40, 26], graine: 45,
    teintes: { ...EAU, soleil: ['#e8c8f0', 2, [-4, 8, 3]], ciel: ['#b494c4', '#44344c', 1.6], voute: ['#342848', '#5c4470', '#947498', '#d4a8b8'], brume: ['#9c7ca8', 15, 38], air: ['#ffc8e8', 'poussiere', 80], sols: { ...SOLS, herbe: ['herbe', ['#3c3450', '#544868', '#706488', '#9488a8', '#c4b4c8']], dalle: ['dalle', ['#6c4c64', '#8c6880', '#b08ca0', '#d8b8c4']] } },
    eclaircie: { si: [APRES], teintes: MATIN },
    traits: [['terre', 20, 13, 19, 12, 0.15], ['mont', 20, 1.6, 17, 1.6], ['boite', 5, 5, 30, 17], ['boite', 13, 8, 14, 9, '_'], ['boite', 18, 16, 4, 10, '_'], ['fleurs', 9, 9, 3, 2], ['fleurs', 31, 9, 3, 2], ['fleurs', 10, 18, 4, 2], ['enclos', 5, 11, 5, 5, 7], ['pre', 31, 18, 3, 2]],
    choses: [
      adversaire('perona_jardin', 20, 11, { troupe: ['perona', 'pirate_recrue:zombie', 'hache:zombie'], noms: ['Perona, princesse fantôme', 'Lapin recousu', 'Panda recousu'], gagne: ['perona_battue'], sens: -1, si: ['!perona_battue', AVANT, '!chef:perona'] }), adversaire('kumashi_colere', 20, 11, { troupe: ['hache:zombie', 'pirate_recrue:zombie', 'arbalete:zombie'], noms: ['Panda recousu', 'Lapin recousu', 'Hibou recousu'], gagne: ['perona_battue'], sens: -1, si: ['!perona_battue', AVANT, 'chef:perona'] }),
      { cle: 'kumashi', genre: 'pnj', x: 25, y: 10, sens: -1, si: [['!chef:perona', 'perona_battue', APRES]], gens: 'kumashi' }, chose('trone', 'trone_peluches', 19, 7, 'Regarder le trône', { l: 3 }),
      ...BOCAUX.dans('jardin'), coffre('coffre_jardin7', 6, 13), barre('ronces_jardin7', 'ronces', 7, 15),
    ],
    meubles: [{ meuble: 'peluche', x: 14, y: 9 }, { meuble: 'peluche', x: 26, y: 15, teinte: 1 }, { meuble: 'peluche', x: 15, y: 15, teinte: 2 }, { meuble: 'peluche', x: 29, y: 16, teinte: 1 }, { meuble: 'haie_taillee', teinte: 3, x: 12, y: 12 }, { meuble: 'haie_taillee', teinte: 3, x: 28, y: 12 }, { meuble: 'lanterne_crane', x: 17, y: 17 }],
  };
  const aube = {
    nom: 'Le pont en ruine', sous: 'Il fait encore nuit. Plus pour longtemps', biome: 'ruines', semis: 'macabre', taille: [48, 24], graine: 56, poses: { G: [36, 11], B: [40, 9] }, plus: { G1: { si: [['cent_ombres', APRES]] } }, fete: { si: ['depart'], genre: 'notes' },
    teintes: { ...EAU, soleil: ['#d8b8c8', 2.1, [-6, 5, 3]], ciel: ['#b4a0bc', '#4c4450', 1.6], voute: ['#30345c', '#64587c', '#b07c84', '#f0b48c'], brume: ['#a08c9c', 20, 48], air: ['#ffe0b0', 'poussiere', 50], sols: { ...SOLS, dalle: ['planche', ['#4c3c40', '#6c565a', '#8c7476', '#b09a96']] } },
    eclaircie: { si: [APRES], teintes: MATIN },
    traits: [['boite', 1, 9, 45, 5, '_'], ['boite', 30, 7, 13, 9, '_'], ['boite', 3, 7, 7, 9, '_'], ['boite', 21, 14, 3, 3, '_']],
    epreuve: { fait: 'matin_passe', si: ['ryuma_battu', AVANT], genre: 'souffles', nom: 'Les premiers rayons', but: 'voile_tombee', abri: [8, 11], jet: 'lumiere', periode: 3300, gronde: 900, jaillit: 1500, bouches: [[12, 9, 3, 5, 300], [18, 9, 3, 5, 1500], [24, 9, 3, 5, 2700]], chute: 'cristal', son: 'parfait', mot: 'Un rayon te touche. Ta main fume. Elle devient... claire. On voit le pont au travers. Tu rentres dans le noir en courant.', consigne: 'Quand la lumière descend, recule', bravo: 'Tu plonges sous la voile. Il y fait noir, et ça sent le vieux tissu. Tu comptes tes doigts. Ils sont tous là. Une voix dit : « Beau garçon ou belle fille ? Peu importe : épouse-moi. »', puis: [{ paie: 1 }, { gain: { ecus: 190, xp: 170 } }] },
    choses: [
      { cle: 'voile_tombee', genre: 'chose', modele: 'voile_tombee', x: 30, y: 11, jeu: true, invite: 'Se glisser sous la voile' }, { cle: 'lola_aube', scene: 'lola', genre: 'pnj', x: 32, y: 9, sens: -1, si: ['matin_passe', AVANT], gens: 'lola' },
      { cle: 'brook_piano', scene: 'brook', genre: 'pnj', x: 14, y: 11, sens: 1, si: [APRES, '!depart', '!' + BROOK], gens: 'brook' }, chose('piano', 'piano_queue', 16, 10, 'S\'asseoir au piano', { l: 2, si: [APRES] }), chose('main_geante', 'main_geante', 40, 12, 'Regarder la main', { l: 3, p: 2, si: [APRES, '!depart'] }), coffre('coffre_aube7', 4, 14),
    ],
    meubles: [{ meuble: 'caisses', x: 9, y: 8 }, { meuble: 'cordages', x: 28, y: 13 }, { meuble: 'tas_planches', x: 34, y: 14, l: 2 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const MURS = { haut: '#6c5c74', clair: '#8c7c90', bas: ['#30242c', '#48343c', '#644850', '#86666c'] };
  const salon = {
    nom: 'La salle à manger', sous: 'Le docteur reçoit. On ne sait pas toujours qui repart', biome: 'ruines', interieur: 'maison', tapis: [{ x: 6, y: 3, l: 5, p: 5, teinte: 0 }],
    tons: { plancher: ['#3c2c34', '#543e46', '#70565c', '#94787a'], tapis: ['#4c1c34', '#702c48', '#984c64', '#c48490'], murs: MURS },
    plan: ['E..W...W...W..E..', '.................', '.................', '......b..........', '.................', '.................', '.................', '.................', '.................', 'p...............1', '.................'], legende: { b: ['table_diner', 5, 2, {}], 1: { genre: 'coffre', cle: 'coffre_salon7' } },
    choses: [
      { cle: 'hogback', genre: 'pnj', x: 11, y: 2, sens: -1, si: [AVANT, '!ombre_volee', '!chef:hogback'], gens: 'hogback' }, { cle: 'valet', genre: 'pnj', x: 11, y: 2, sens: -1, si: [AVANT, '!ombre_volee', 'chef:hogback'], gens: 'valet' },
      adversaire('absalom_salon', 4, 3, { troupe: ['absalom', 'pirate_recrue:zombie'], noms: ['Absalom, l\'invisible', 'Portrait recousu'], gagne: ['absalom_battu'], sens: 1, si: ['diner', '!absalom_battu', AVANT, '!chef:absalom'] }), adversaire('tableaux', 4, 3, { troupe: ['pirate_recrue:zombie', 'hache:zombie'], noms: ['Portrait recousu', 'Armure recousue'], gagne: ['absalom_battu'], sens: 1, si: ['diner', '!absalom_battu', AVANT, 'chef:absalom'] }),
      ...SEL.dans('salon'), ...BOCAUX.dans('salon'),
    ],
  };
  const labo = {
    nom: 'Le laboratoire', sous: 'Au pied du grand mât. Il y fait un froid de glacière', biome: 'ruines', interieur: 'maison', tapis: [],
    tons: { plancher: ['#4c5868', '#64748a', '#8494a4', '#acb8c0'], tapis: ['#34485c', '#4c647c', '#70889c', '#a0b4c0'], murs: { haut: '#7c8c98', clair: '#a0b0b8', bas: ['#2c343c', '#404a54', '#5a6670', '#7e8a92'] } },
    plan: ['E..W....W...e.', '..............', '..............', '..............', '...t......n...', '..............', '..............', '..............', '..............', 'p............1', '..............'], legende: { t: ['table_operation', 2, 1, {}], n: ['table_operation', 2, 1, { teinte: 1 }], 1: { genre: 'coffre', cle: 'coffre_labo7' } },
    choses: [
      adversaire('ryuma_labo', 8, 5, { troupe: ['ryuma:general'], noms: ['Ryuma, le samouraï'], gagne: ['ryuma_battu'], sens: -1, si: ['!ryuma_battu', AVANT, '!chef:ryuma'] }), adversaire('samourai', 8, 5, { troupe: ['hache:zombie', 'hache:zombie', 'arbalete:zombie'], noms: ['Samouraï recousu', 'Second samouraï', 'Archer recousu'], gagne: ['ryuma_battu'], sens: -1, si: ['!ryuma_battu', AVANT, 'chef:ryuma'] }),
      { cle: 'brook_labo', scene: 'brook', genre: 'pnj', x: 5, y: 7, sens: 1, si: [AVANT, 'sel_su', '!' + BROOK], gens: 'brook' }, chose('affiche', 'affiche_theatre', 11, 0, 'Regarder l\'affiche', { si: ['!affiche_prise'] }), ...BOCAUX.dans('labo'),
    ],
  };

  const gens = {
    zombies: { nom: 'Zombie mal luné', id: 'hache_zombie' }, barbu: { nom: 'Un pirate sans ombre', id: 'v_rolling_barbu' }, bandana: { nom: 'Un pirate sans ombre', id: 'v_rolling_bandana' }, conseil: { nom: 'Un pirate sans ombre', id: 'v_rolling_lunettes' }, cindry: { nom: 'Cindry, domestique', id: 'v_cindry' }, mariee: { nom: 'Une mariée', id: 'v_zombie_mariee' }, pingouin: { nom: 'Un pingouin à tête de chien', id: 'b_pingouin' },
    perona_jardin: { nom: 'Perona', id: 'perona' }, kumashi_colere: { nom: 'Kumashi', id: 'b_kumashi' }, kumashi: { nom: 'Kumashi', id: 'b_kumashi' }, hogback: { nom: 'Docteur Hogback', id: 'hogback' }, valet: { nom: 'Un valet', id: 'v_zombie_valet' }, absalom_salon: { nom: 'Quelqu\'un, sur la chaise vide', id: 'absalom' }, tableaux: { nom: 'Un portrait', id: 'v_zombie_valet' },
    ryuma_labo: { nom: 'Ryuma', id: 'ryuma_general' }, samourai: { nom: 'Un samouraï recousu', id: 'hache_zombie' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    zombies: [{ signe: '!', dit: ['La terre bouge. Une main. Une autre. Une troisième, plus petite, qui cherche ses lunettes. « Bouuuh », dit quelqu\'un. « Pas comme ça », dit un autre. « Avec les bras. »', { choeur: 'bark_zombies', combien: 1 }], choix: [oui('Leur montrer comment on fait peur', { puis: [{ combat: 'zombies' }] })] }],
    cindry: [
      { si: ['cindry_souvenir'], dit: ['(Elle tient l\'affiche contre elle. Elle n\'a plus rien cassé depuis. Elle a même essuyé une assiette. Elle l\'a regardée longtemps, et elle l\'a reposée.)'] },
      { si: ['affiche_prise'], signe: '?', dit: ['(Tu déplies l\'affiche. Un théâtre. Une femme en robe de scène, qui salue. Cindry la regarde. Elle regarde ses mains, et les coutures, sur ses mains.)', '... Ils se levaient. À la fin. Tout le monde se levait. (Sa voix a changé. Elle n\'est plus en colère.) Je ne sais pas qui c\'est. Mais j\'aurais aimé la connaître.'], choix: [oui('Lui donner l\'affiche', { puis: [{ fait: 'cindry_souvenir' }, { paie: 3 }] })] },
      { si: ['cindry_vue'], dit: ['Il y avait du bruit. Un bruit comme la pluie. Et des lumières, en bas, tout au bord. (Elle casse une assiette, mais sans conviction.)', { si: ['!chef:hogback'], texte: 'Le docteur garde un papier. Il ne veut pas que je le voie.' }, { si: ['chef:hogback'], texte: 'Vous gardiez un papier, docteur. Vous l\'avez caché vous-même. Vous ne vouliez pas que je le voie.' }] },
      { si: ['assiettes_finies'], signe: '?', dit: ['Vous êtes encore vivants. Quel dommage. (Elle prend une assiette. Elle s\'arrête.) Vous faites du bruit avec vos mains, vous, quand vous êtes contents. Moi aussi, avant, on me faisait ce bruit-là. ... Je crois.'], choix: [oui('Chercher d\'où vient ce bruit', { puis: [{ fait: 'cindry_vue' }] })] },
      { signe: '!', dit: [{ si: ['chef:hogback'], texte: 'Ah. Vous êtes rentré, docteur. (Elle te lance une assiette. Tu te baisses. Tu avais oublié. Tu l\'as pourtant recousue toi-même.) Un autre a pris votre chaise. Il est encore plus bête.' }, { si: ['!chef:hogback'], texte: 'Ne bougez plus. (CRAC. Une assiette, à droite de ta tête.) Dix. J\'en avais dix. (CRAC. À gauche.) Je DÉTESTE les assiettes. Et je déteste ceux qui mangent dedans.' }, 'Le dîner est servi. On ne rentre pas si on utilise une assiette. C\'est la seule règle. (Elle en a encore une dans chaque main.)'], choix: [
        oui('« Je mange avec les doigts. »', { dit: ['... Avec les doigts. (Elle réfléchit. C\'est long.) Même la soupe ? ... Même la SOUPE. (Elle pose la pile par terre. Elle ouvre la porte.) Vous êtes la première personne propre que je rencontre.'], puis: [{ fait: 'assiettes_finies' }, { paie: 1 }] }),
        oui('Casser une assiette, toi aussi', { dit: ['CRAC. Elle te regarde. Tu la regardes. CRAC. CRAC. Vous cassez toute la pile, sans un mot, chacun son tour. C\'est très reposant. Puis elle ouvre la porte.'], puis: [{ fait: 'assiettes_finies' }, { paie: 1 }] })] },
    ],
    hogback: [
      { si: ['absalom_battu'], signe: '!', dit: ['Fos fos fos ! Bravo ! BRAVO ! Vous êtes très forts. C\'est PARFAIT. Il nous fallait justement quelqu\'un de très fort. J\'ai un corps, voyez-vous, que je garde au froid depuis des années...', 'Asseyez-vous donc. Vous êtes à l\'ombre, ici. ... Vous ne sentez rien ? Derrière vous ? Non ? C\'est normal. On ne sent jamais les ciseaux.'], choix: [oui('Se retourner', { puis: [{ fait: 'ombre_volee' }, { scene: 'bark_ombre' }, { aller: { zone: 'ile', x: 21, y: 24 } }] })] },
      { si: ['diner'], dit: ['Une chaise vide ? Mais non, elle n\'est pas vide. Il est très timide, c\'est tout. Fos fos fos !'] },
      { signe: '!', dit: ['Fos fos fos ! Des visiteurs ! VIVANTS ! Je suis le docteur Hogback, le plus grand chirurgien du monde ! ... J\'ÉTAIS, disent les journaux. Je préfère mes nouveaux patients. Ils ne se plaignent jamais.', { choeur: 'bark_salon', combien: 1 }, 'Mangez, mangez. (Autour de la table, il y a sept chaises. Sur la sixième, il n\'y a personne. Pourtant, le pain de la sixième assiette vient de disparaître.)'], choix: [oui('Lancer la salière sur la chaise vide', { puis: [{ fait: 'diner' }] })] },
    ],
    valet: [
      { si: ['absalom_battu'], signe: '!', dit: ['Bravo, docteur. Magnifique. Vous êtes venu avec quelqu\'un de très fort : VOUS. (Il lève sa bougie. Il regarde derrière toi, et il sourit.) Le maître va être content.', 'Vous vous souvenez de la règle, docteur ? C\'est vous qui l\'avez écrite. On ne sent jamais les ciseaux.'], choix: [oui('Se retourner', { puis: [{ fait: 'ombre_volee' }, { scene: 'bark_ombre' }, { aller: { zone: 'ile', x: 21, y: 24 } }] })] },
      { si: ['diner'], dit: ['La chaise ? Voyons, docteur. Vous savez très bien qu\'elle n\'est pas vide.'] },
      { signe: '!', dit: ['Docteur ! Vous êtes rentré ! On ne vous attendait plus ! J\'ai gardé votre couvert, votre scalpel, et trois patients au frais. Asseyez-vous. Le maître sera RAVI.', '(Sept chaises, autour de la table. Sur la sixième, il n\'y a personne. Pourtant, le pain de la sixième assiette vient de disparaître.)'], choix: [oui('Lancer la salière sur la chaise vide', { puis: [{ fait: 'diner' }] })] },
    ],
    absalom_salon: [{ signe: '!', dit: ['La salière s\'arrête en l\'air. Puis elle saigne du nez. Une mâchoire de lion apparaît, petit à petit, autour d\'un juron. « Gararara... On ne m\'avait jamais trouvé AVANT le dessert. »', 'On m\'appelle l\'homme invisible. Le fantôme du manoir. Et au village, le PERVERS, mais ça, c\'est une rumeur. Je cherche une épouse.'], choix: [oui('Lui apporter l\'addition', { puis: [{ combat: 'absalom_salon' }] })] }],
    tableaux: [{ signe: '!', dit: ['La salière traverse la chaise, et casse le nez d\'un portrait. Le portrait crie. « ABSALOM ? C\'est toi ? Tu nous attaques ? TOI ? Tu nous as accrochés toi-même ! De TRAVERS ! »'], choix: [oui('Les décrocher', { puis: [{ combat: 'tableaux' }] })] }],
    brook: [
      { si: ['ile:brumes'], signe: '!', dit: ['Yohohoho ! Elle est revenue. Regardez. (Il lève un pied, puis l\'autre. Son ombre fait pareil. Il recommence.) Cinq ans ! Je lui ai raconté tout ce qu\'elle avait manqué. C\'est-à-dire rien.', 'Il y a un piano, dans cette épave. Un vrai. Voulez-vous bien rester, le temps d\'une chanson ? Je ne l\'ai jouée à personne depuis cinquante ans. ... Et ensuite, j\'aurai une question à vous poser.'], choix: [oui('S\'asseoir, et l\'écouter', { puis: [{ fait: 'depart' }, { scene: 'bark_piano' }, { recrue: 'brook', niveau: 15 }, { paie: 1 }] })] },
      { si: ['ryuma_battu'], dit: ['(Il est assis par terre. Il caresse le sol, du bout des os. À côté de lui, une ombre maigre, avec un chapeau et une énorme coiffure, caresse le sol aussi.)', 'Allez-y. Je vous rejoins. Laissez-moi juste... Yoho. Laissez-moi juste la regarder encore un peu.'] },
      { si: ['sel_su'], dit: ['Vous arrivez à temps ! Il m\'a découpé, un peu. Rien de grave : je n\'ai plus rien à découper. Yohohoho... aïe.', 'C\'est mon ombre, là, dans ce samouraï. Il a mes gestes. Il a mes chansons. Il a même volé mon rire. C\'est très humiliant, de perdre contre soi-même. Deux fois.'] },
      { signe: '!', dit: ['Vous voilà réveillés ! Regardez par terre. ... Oui. Il n\'y a plus rien.', { si: ['!chef:moria'], texte: 'Il s\'appelle Gecko Moria. Il coupe les ombres, et il les coud dans des morts. La mienne aussi, il y a cinq ans.' }, { si: ['chef:moria'], texte: 'Il a votre visage, votre rire et vos ciseaux. Mais ce n\'est pas vous : VOUS, vous m\'avez dit bonjour. Il coupe les ombres, et il les coud dans des morts. La mienne aussi, il y a cinq ans.' }, 'Si vous sortez au soleil, vous partez en fumée. Mais il y a un remède ! Du SEL ! Une poignée de sel dans la bouche d\'un zombie, et l\'ombre rentre chez elle. Il y en a trois sacs, sur l\'île. Ils les ont cachés, et ils ont eu bien raison.'], choix: [oui('Lui demander pourquoi il tient bon', { puis: [{ fait: 'sel_su' }, { scene: 'bark_laboon' }] })] },
    ],
    conseil: [{ signe: '!', dit: ['Vous êtes réveillé ! Chut. Regardez par terre. ... Rien, hein ? Moi non plus. Moria nous les a prises. La vôtre, il l\'avait DÉJÀ, depuis cinq ans. Vous êtes le squelette qui chante ! On vous croyait mort. Pardon. Vous m\'avez compris.', 'On a trouvé un remède ! Du SEL ! Une poignée dans la bouche d\'un zombie, et l\'ombre rentre chez elle. Il y en a trois sacs, sur l\'île. La vôtre est dans un samouraï, au laboratoire. Il chante, lui aussi. Mais faux.'], choix: [oui('Penser à quelqu\'un qui attend', { puis: [{ fait: 'sel_su' }, { scene: 'bark_laboon' }] })] }],
    perona_jardin: [
      { signe: '!', dit: ['Horohorohoro ! Vous êtes dans MON jardin ! Regardez comme ils sont MIGNONS ! Vous, vous n\'êtes pas mignons du tout. (Un fantôme blanc te traverse le ventre.)', '« Pardon d\'exister. Je voudrais être un caillou. » ... C\'est toi qui viens de dire ça ? Tu es à genoux. Tu ne te souviens pas pourquoi.', { choeur: 'bark_perona', combien: 1 }], choix: [oui('Se relever, pour la clef du laboratoire', { puis: [{ combat: 'perona_jardin' }] })] },
    ],
    kumashi_colere: [{ signe: '!', dit: ['(Un ours en peluche, haut comme une porte. Il te voit. Il lâche son balai. Sa lèvre tremble.) Pe... Perona-sama ! Vous êtes PARTIE ! Sans rien DIRE ! Et vous nous aviez INTERDIT de parler, alors on n\'a même pas pu vous le REPROCHER !', '(Derrière lui, un lapin, un panda et un hibou retroussent leurs manches. Ils pleurent aussi. Ils vont te frapper en pleurant.)'], choix: [oui('« Bon. Vous l\'avez bien mérité. »', { puis: [{ combat: 'kumashi_colere' }] })] }],
    ryuma_labo: [{ signe: '!', dit: ['Yohohoho ! Entrez, entrez. Je suis Ryuma. On dit que j\'ai coupé un dragon en deux, dans le ciel d\'un pays fermé. C\'était il y a longtemps, et c\'était mon CORPS.', { si: ['!' + BROOK], texte: 'L\'ombre, elle, vient d\'un musicien. Un vaurien. Il promet, il promet...' }, { si: [BROOK], texte: 'L\'ombre, elle, je crois que vous la connaissez. Yohoho ! Vous tenez votre canne beaucoup trop bas. Vous l\'avez TOUJOURS tenue trop bas.' }, '(Il salue très bas. Son sabre est noir. Il a déjà frappé ; tu ne le sais pas encore.) Trois pas, en fredonnant. Et voilà. Vous avez été coupé.', { choeur: 'bark_ryuma', combien: 1 }], choix: [oui('Lui faire avaler son sel', { si: SEL.faits, puis: [{ combat: 'ryuma_labo' }] }), oui('Reculer : il manque du sel', { si: [SEL.faits.map((f) => '!' + f)] })] }],
    samourai: [{ signe: '!', dit: ['(Un samouraï en morceaux, recousu à la hâte. Il te voit. Il lâche son sabre. Il le ramasse.) Vous... vous êtes le VRAI ? Le Dieu du sabre ? On m\'a dit de faire SEMBLANT d\'être vous ! J\'ai mis votre chapeau !', 'J\'ai l\'ombre d\'un musicien, dedans. Je voudrais m\'arrêter, mais elle CHANTE. Tout le temps. S\'il vous plaît. Faites vite.'], choix: [oui('Lui faire avaler son sel', { si: SEL.faits, puis: [{ combat: 'samourai' }] }), oui('Reculer : il manque du sel', { si: [SEL.faits.map((f) => '!' + f)] })] }],
    piano: [
      { si: ['depart'], titre: 'Le piano', dit: ['Il lui manque onze touches et un pied. Sur le pupitre, une partition, écrite à la main, avec des taches rondes. L\'encre a coulé à la dernière mesure.'] },
      { si: [BROOK], signe: '!', titre: 'Le piano', dit: ['Il lui manque onze touches et un pied. Tu poses tes os dessus. Ils savent encore où aller. À tes pieds, ton ombre s\'assoit au piano, elle aussi.'], choix: [oui('Jouer la chanson. Pour eux', { puis: [{ fait: 'depart' }, { scene: 'bark_piano' }, { paie: 1 }] })] },
      { titre: 'Le piano', dit: ['Il lui manque onze touches et un pied. Quelqu\'un l\'a essuyé avec sa manche. Quelqu\'un de très poli, qui n\'a pas de peau.'] },
    ],
  };
  const detours = {
    lola: [
      { si: BOCAUX.faits.concat('!ombres_rendues'), signe: '?', dit: ['Les TROIS ! Oh, vous les avez ! (Elle dévisse les couvercles. Les ombres jaillissent, se cognent, s\'excusent, et filent chacune vers une paire de bottes.) Regardez-les ! Regardez-moi ces IMBÉCILES qui dansent !', 'Bon. Épousez-moi. ... Non ? Et de quatre mille quatre cent quarante-cinq. Alors prenez au moins ÇA. Un bout de papier de ma maman. Il montre toujours où elle est. Elle est TRÈS puissante. Ne le perdez pas.'], choix: [oui('Ranger le papier. Il bouge tout seul', { puis: [{ fait: 'ombres_rendues' }, { sac: 'carte_lola' }, { paie: 3 }] })] },
      { si: ['matin_passe', '!cent_ombres'], signe: '!', dit: [{ si: ['!lola_vue'], texte: 'Je suis Lola ! Capitaine Lola, des Rolling Pirates ! Je vous demanderais bien en mariage, mais on n\'a que dix minutes.' }, { si: ['!' + BROOK], texte: 'Il est là-bas, le numéro 900. C\'est VOTRE ombre, dans un géant mort de froid. Il a vos bras, vos idées, et votre appétit.' }, { si: [BROOK], texte: 'Il est là-bas, le numéro 900. Une ombre de capitaine, dans un géant mort de froid. Vous, vous avez retrouvé la vôtre. Nous, on attend encore.' }, 'Et l\'homme aux ciseaux est assis dans son ventre, avec toutes les autres. Personne ne le battra à main nue.', 'Alors on a voté. Cent ombres. On les a attrapées une par une, au filet. Des boxeurs, des sabreurs, un soldat. On va vous les prêter. TOUTES. Pour dix minutes. Ça va faire bizarre.'], choix: [oui('Prendre les cent ombres', { puis: [{ fait: 'cent_ombres' }, { paie: 1 }, { scene: 'bark_cent' }] })] },
      { si: ['cent_ombres', AVANT], dit: ['Votre peau est toute BLEUE. Et vous dépassez du mât. Ça vous va bien. Vite ! Dix minutes ! Neuf et demie ! Le soleil n\'attend personne !'] },
      { si: ['ombres_rendues', APRES], dit: ['On ne lève pas l\'ancre. Pas tout de suite. On s\'assoit sur le pont, en plein jour, à MIDI, et on cuit comme des lézards. (Elle rit.) Ma dernière offre : épousez-moi. Non ? Tant pis pour vous.'] },
      { si: ['ombres_rendues'], dit: ['Le papier de maman, gardez-le au sec. Un jour, il vous sauvera la mise. Ou il vous attirera de très gros ennuis. Avec maman, c\'est souvent les deux.'] },
      { si: ['lola_vue'], dit: ['Trois bocaux. Un dans la salle à manger du docteur, un dans le jardin de la princesse, un au laboratoire. Et si vous changez d\'avis pour le mariage, je suis libre lundi.'] },
      { signe: '?', dit: [{ si: ['!cent_ombres'], texte: 'Une personne VIVANTE ! Avec de bonnes dents ! Épousez-moi ! ... Non ? Bon. Je suis Lola, capitaine des Rolling Pirates. On m\'a dit non quatre mille quatre cent quarante-quatre fois. Je ne me décourage pas.' }, { si: ['cent_ombres'], texte: 'Vous revoilà ! Et au SOLEIL ! Je vous l\'avais promis, on a le temps, maintenant : épousez-moi ! ... Non ? Bon. Quatre mille quatre cent quarante-cinq.' },
        { si: [AVANT], texte: 'On est tous sans ombre, ici. Trois des miens ont même la leur en BOCAL, chez le docteur. Il attend un corps à leur taille. Rapportez-les-moi, et je vous donnerai ce que j\'ai de plus précieux.' }, { si: [APRES], texte: 'Moria est tombé, et les ombres sont rentrées chez elles. Sauf TROIS. Elles étaient en bocal, avec un couvercle qui visse. Rapportez-les-moi, et je vous donnerai ce que j\'ai de plus précieux.' }], choix: [oui('Promettre les bocaux', { puis: [{ fait: 'lola_vue' }] }), oui('Non au mariage, oui aux bocaux', { puis: [{ fait: 'lola_vue' }] })] },
    ],
    camp: [{ si: [APRES], titre: 'Le camp de Lola', dit: ['La tente est grande ouverte. Ils ont tout sorti pour l\'aérer : les couvertures, les chaussettes, et eux-mêmes.'] }, { titre: 'Le camp de Lola', dit: ['Une tente cousue dans une voile noire. Pas une fente, pas un trou : ils ont bouché même le trou de la serrure. Dehors, une pancarte : « SOLEIL INTERDIT ».'] }],
    barbu: [{ si: [APRES], dit: ['J\'ai pris un coup de soleil. Regarde ! LÀ ! Sur le nez ! Ça fait mal ! C\'est FORMIDABLE !'] }, { dit: ['Trois ans que je n\'ai pas vu mes chaussures en plein jour. Elles sont de quelle couleur, à ton avis ?'] }],
    bandana: [{ si: [APRES], dit: ['La capitaine a demandé le soleil en mariage. Il n\'a pas dit non. C\'est la première fois.'] }, { dit: ['Quand quelqu\'un bat un gros zombie, on fait la fête. On a fait la fête deux fois, en trois ans. La deuxième, c\'était une erreur.'] }],
    stele: [{ si: [APRES], titre: 'Une tombe', dit: ['La terre est lisse. Quelqu\'un y a posé une fleur. Cette fois, on dort vraiment.'] }, { titre: 'Une tombe', dit: ['« Ici repose. » Rien d\'autre. Dessous, au couteau : « Pas tous les jours. »'] }],
    mariee: [{ si: ['chef:absalom'], dit: ['(Elle te voit. Elle lâche son bouquet.) Seigneur Absalom ! C\'est OUI ! ... Vous me regardez ? Vous me REGARDEZ ! ... Ah. Non. Vous regardez la porte.'] }, { dit: ['Le seigneur Absalom cherche une épouse. J\'ai dit oui. Il ne m\'a pas entendue. Il regardait ailleurs. Je l\'ai redit en criant. Il a disparu. ... Enfin, il est devenu invisible. Je le vois à ses traces de pas.'] }],
    pingouin: [{ dit: ['Wouf. ... Coin. (Il a l\'air de chercher lequel des deux est le bon. Il n\'est pas pressé.)'] }],
    kumashi: [
      { si: ['chef:perona'], dit: ['(Il t\'a gardé tes trois coussins, ta théière, et ton parapluie de rechange. Il ne dit rien. Tu lui fais signe qu\'il peut.) ... VOUS M\'AVEZ TELLEMENT MANQUÉ.'] },
      { si: [APRES], dit: ['(C\'est un ours en peluche. Il est assis contre le trône. Il ne parle plus. On lui a laissé son balai, dans les bras, comme un doudou.)'] },
      { si: ['perona_battue'], dit: ['Je peux PARLER ? Je peux vraiment parler ? Alors voilà : j\'adore les jonquilles, j\'ai peur des orages, et la princesse n\'est pas méchante, elle est SEULE, et... (Il parle encore. Il avait des années d\'avance.)'] },
      { dit: ['Je m\'appelle Kum... « TAIS-TOI, Kumashi ! Tu n\'es pas mignon quand tu parles ! » (Il baisse les oreilles. Il se tait.)'] },
    ],
    trone: [{ titre: 'Le trône', dit: ['Un trône fait de peluches. Elles sont toutes tournées vers l\'intérieur, comme si elles écoutaient quelqu\'un raconter une histoire.'] }],
    affiche: [{ si: ['cindry_vue'], titre: 'Une vieille affiche', dit: ['Derrière la vitrine du docteur, une affiche de théâtre. « VICTORIA CINDRY. Dernière représentation. » Elle sourit. Elle n\'a aucune couture. Dans le coin, une main qui tremblait a écrit : « Reviens. »'], choix: [oui('Prendre l\'affiche', { puis: [{ fait: 'affiche_prise' }, { son: 'cristal' }] })] }, { titre: 'Une vieille affiche', dit: ['Une affiche de théâtre, jaunie. La comédienne ressemble à quelqu\'un que tu as déjà vu. Mais où ? Elle, elle sourit.'] }],
    tombe_cindry: [
      { si: ['cindry_souvenir'], titre: 'Victoria Cindry', dit: ['Une pierre toute neuve, près du puits. Quelqu\'un y a posé une assiette. Entière.'] },
      { si: ['affiche_prise'], signe: '?', titre: 'Une pierre toute neuve', dit: ['Elle est tombée là, à l\'aube, sans un bruit, quand l\'ombre est repartie. On l\'a couchée près du puits. Il n\'y a pas de nom sur la pierre.'], choix: [oui('Accrocher l\'affiche', { dit: ['« VICTORIA CINDRY. » Voilà. Il y a un nom, maintenant. Tu te lèves. Tu fais un bruit avec tes mains, comme la pluie. Derrière toi, quelqu\'un fait pareil.'], puis: [{ fait: 'cindry_souvenir' }, { paie: 3 }] })] },
      { si: ['cindry_vue'], titre: 'Une pierre toute neuve', dit: ['Il n\'y a pas de nom dessus. Le docteur devait le savoir, lui. Il gardait un papier, dans son laboratoire.'] },
      { signe: '?', titre: 'Une pierre toute neuve', dit: ['Elle est tombée là, à l\'aube, sans un bruit, quand l\'ombre est repartie. La domestique aux assiettes. On l\'a couchée près du puits. Personne ne connaît son nom.'], choix: [oui('Chercher qui elle était', { puis: [{ fait: 'cindry_vue' }] })] },
    ],
    main_geante: [{ titre: 'Une main', dit: ['Une main rouge, longue comme une barque. C\'est tout ce qui dépasse. Le géant dort dessous, et personne n\'a envie de le réveiller. Quelqu\'un lui a mis une couverture sur un doigt.'] }],
  };

  return {
    lieux: { cimetiere, manoir, jardin, aube, salon, labo }, gens, scenes: { ...SEL.scenes, ...BOCAUX.scenes, ...histoire, ...detours },
    objets: { carte_lola: { nom: 'Papier de la mère de Lola', texte: 'Un bout de carte de vie. Posé à plat, il avance tout seul, très lentement, vers quelqu\'un.', garde: true } },
    acquis: ['chien_assis', 'zombies_battus', 'assiettes_finies', 'diner', 'absalom_battu', 'ombre_volee', 'sel_su', ...SEL.faits, 'perona_battue', 'ryuma_battu', 'matin_passe', 'cent_ombres'],
    sansOmbre: [['ombre_volee', AVANT], [BROOK, AVANT]], fete: { si: [APRES], genre: 'faisceau' }, eclaircie: { si: [APRES], teintes: { ...MATIN, brouillard: undefined } }, embleme: { genre: 'chose', modele: 'grand_mat', x: 17, y: 2, l: 9, p: 3 },
    chemins: [
      { de: 'ile', a: 'cimetiere', porte: { x: 21, y: 5, modele: 'portail_manoir', invite: 'Pousser la grille', serrure: [['chien_assis', APRES]], ferme: 'Une grille, et devant, un chien. Trois chiens. Un chien et demi, et un renard. Il montre toutes ses dents. Tu ne finis pas de compter.' }, sortie: { x: 20, y: 27, sens: 'sud', l: 4 } },
      { de: 'cimetiere', a: 'manoir', porte: { x: 21, y: 5, modele: 'portail_manoir', invite: 'Monter au manoir', serrure: [['zombies_battus', APRES]], ferme: 'La grille du manoir. Une main sort de terre et te tapote la cheville. Il faudrait d\'abord régler ça.' }, sortie: { x: 21, y: 27, sens: 'sud', l: 4 } },
      { de: 'manoir', a: 'jardin', porte: { x: 22, y: 5, modele: 'portail_manoir', invite: 'Entrer dans le jardin', serrure: [['sel_su', APRES]], ferme: 'Un fantôme blanc sort de la grille, te traverse, et s\'en va. Tu n\'as plus envie d\'entrer. Tu n\'as plus envie de rien. Ça passera.' }, sortie: { x: 18, y: 25, sens: 'sud', l: 4 } },
      { de: 'labo', a: 'aube', porte: { x: 6, y: 1, modele: 'trappe', invite: 'Monter sur le pont', si: [['ryuma_battu', APRES]] }, sortie: { x: 1, y: 10, sens: 'ouest', l: 3 } },
    ],
    choses: [
      { cle: 'chien', genre: 'pnj', x: 19, y: 8, sens: 1, gens: 'chien' }, { cle: 'brook_quai', scene: 'brook', genre: 'pnj', x: 23, y: 21, sens: -1, si: ['ombre_volee', '!sel_su', AVANT, '!' + BROOK], gens: 'brook' }, { cle: 'conseil', genre: 'pnj', x: 23, y: 21, sens: -1, si: ['ombre_volee', '!sel_su', AVANT, BROOK], gens: 'conseil' },
    ],
    histoire: {
      nom: 'Le voleur d\'ombres', bilan: 'Tu as perdu ton ombre, tu l\'as reprise, et tu repars avec une chanson.', etapes: [
        { fin: ['chien_assis'], texte: 'Un chien à trois têtes garde la grille, au nord.', ou: 'chien' }, { fin: ['zombies_battus'], texte: 'Le cimetière bouge. Occupe-t\'en.', ou: 'zombies' }, { fin: ['assiettes_finies'], texte: 'Devant le manoir, quelqu\'un casse des assiettes.', ou: 'cindry' },
        { fin: ['diner'], texte: 'Le dîner est servi, au manoir.', ou: [['chef:hogback', 'hogback'], ['diner', 'valet']] }, { fin: ['absalom_battu'], texte: 'La chaise vide n\'est pas vide.', ou: [['chef:absalom', 'absalom_salon'], ['absalom_battu', 'tableaux']] }, { fin: ['ombre_volee'], texte: 'Au bout de la table, quelqu\'un rit. Un peu trop.', ou: [['chef:hogback', 'hogback'], ['ombre_volee', 'valet']] },
        { fin: ['sel_su'], texte: 'Tu te réveilles à ton navire. Il te manque quelque chose. Par terre.', ou: [[BROOK, 'brook_quai'], ['sel_su', 'conseil']] }, { fin: SEL.faits, texte: 'Trouve les sacs de sel : cimetière, cour, salle à manger. {n} sur 3.', ou: SEL.faits.map((f, i) => [f, 'sel_' + (i + 1)]) },
        { fin: ['perona_battue'], texte: 'La clef du laboratoire est au jardin, avec une princesse.', ou: [['chef:perona', 'perona_jardin'], ['perona_battue', 'kumashi_colere']] }, { fin: ['ryuma_battu'], texte: 'Au pied du grand mât, rends une ombre à son musicien.', ou: [['chef:ryuma', 'ryuma_labo'], ['ryuma_battu', 'samourai']] },
        { fin: ['matin_passe'], texte: 'Le jour se lève. Traverse le pont sans toucher la lumière.', ou: 'voile_tombee' }, { fin: ['cent_ombres'], texte: 'Lola a une idée. Cent idées.', ou: 'lola_aube' }, { fin: [APRES], texte: 'Le numéro 900 t\'attend. Reprends ton ombre avant le soleil.', ou: 'G1' },
        { fin: ['depart'], texte: 'Dans l\'épave, il y a un piano.', ou: [[BROOK, 'brook_piano'], ['depart', 'piano']] },
      ],
    },
    quetes: [
      { cle: 'bocaux', nom: 'Trois ombres en bocal', si: ['lola_vue'], etapes: [{ fin: BOCAUX.faits, texte: 'Trois bocaux : salle à manger, jardin, laboratoire. {n} sur 3.', ou: BOCAUX.faits.map((f, i) => [f, 'bocal_' + (i + 1)]) }, { fin: ['ombres_rendues'], texte: 'Rapporte les trois ombres à Lola.', ou: [[['!matin_passe', APRES], 'lola_aube'], ['ombres_rendues', 'lola']] }], bilan: 'Trois ombres dehors, et un bout de papier qui avance tout seul.' },
      { cle: 'affiche', nom: 'Un bruit comme la pluie', si: ['cindry_vue'], etapes: [{ fin: ['affiche_prise'], texte: 'Le docteur garde un papier, dans son laboratoire.', ou: 'affiche' }, { fin: ['cindry_souvenir'], texte: 'Rapporte l\'affiche à Cindry, dans la cour.', ou: [[AVANT, 'tombe_cindry'], ['cindry_souvenir', 'cindry']] }], bilan: 'Elle s\'appelait Victoria. Tout le monde se levait.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_BRUMES;
