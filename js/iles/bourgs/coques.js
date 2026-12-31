// Jaya : le bar de Mock Town, la cote de Montblanc Cricket, sa maison derriere un chateau peint, et la foret de l'oiseau du Sud, la nuit.
// Cricket, Masira, Shoujou, Bellamy, Sarquiss, Barbe Noire et les siens viennent du manga ; les paroles, Griotte et le tenancier sont de nous.
var BOURG_COQUES = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Bellamy et Barbe Noire peuvent tenir la barre : l'histoire se raconte alors de leur cote.
  const AVANT = '!ile:coques', APRES = 'ile:coques', TEACH_BARRE = 'chef:teach', HYENE_BARRE = 'chef:bellamy';

  const PAGES = semer('page', { modele: 'page_noland', invite: 'Ramasser la page', titre: 'Une page du journal', son: 'affiche' }, [
    { zone: 'cote', x: 6, y: 13, si: ['noland_su'], dit: '« 21 mai 1122. Une forêt étrange. Des oiseaux au cri étrange. Et une énorme cloche en or, dont le son nous a guidés jusqu\'ici. » C\'est l\'écriture de Noland.' },
    { zone: 'foret', x: 30, y: 7, si: ['noland_su'], dit: '« Ici, les gens meurent d\'une fièvre que je sais soigner. Nous avons commencé par les enfants. » C\'est un drôle de menteur, celui qui soigne les gens.' },
    { zone: 'ile', x: 11, y: 17, si: ['noland_su'], dit: 'Cette page servait à caler une table. « Je reviendrai. Je l\'ai promis à un ami. Il sonnera la cloche d\'or, pour que je retrouve la route. »' },
  ]);
  const AILES = semer('voilure', { modele: 'plume_sud', invite: 'Ramasser la plume', titre: 'Une grande plume', son: 'voile' }, [
    { zone: 'foret', x: 6, y: 8, si: ['ailes_vues'], dit: 'Une plume longue comme ton bras. Elle pointe vers le sud. Tu la retournes : elle se remet vers le sud.' },
    { zone: 'foret', x: 27, y: 19, si: ['ailes_vues'], dit: 'Une grande plume, plantée dans un tronc. Tu tires dessus. Un scarabée de trente centimètres te regarde de travers.' },
    { zone: 'cote', x: 31, y: 12, si: ['ailes_vues'], dit: 'Une plume dans les ronces. Quelqu\'un en a déjà fait un plumeau, puis il a changé d\'avis.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const DEBOUT = ['shoujou_battu', ['!oiseau_pris', 'or_vole', APRES]]; // Masira et Shoujou : ni pendant le malentendu, ni pendant que les Hyenes sont passees
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'coques', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const cote = {
    nom: 'La côte de Cricket', sous: 'Un château vu de face, un mur vu de côté', biome: 'plage', semis: 'palmeraie', taille: [38, 26], graine: 47, fete: { si: ['depart'], genre: 'arc_en_ciel' },
    traits: [
      ['terre', 19, 10, 17.6, 8.6, 0.35], ['mont', 19, 1, 14, 1.4], ['boite', 0, 11, 5, 3, ':'], ['boite', 0, 20, 38, 6, '~'], ['boite', 17, 18, 4, 5, '_'], ['boite', 12, 9, 13, 5, '.'], ['sentier', 1, 12, 34, 12], ['sentier', 18, 13, 18, 19], ['boite', 16, 0, 5, 4, ':'], ['sentier', 18, 2, 28, 5, 28, 12],
      ['enclos', 32, 8, 5, 4, 34], ['bois', 8, 7, 7, 4, 0.12], ['bois', 31, 7, 6, 4, 0.12], ['rocaille', 19, 14, 15, 4, 0.05]],
    batiments: [{ cle: 'chateau', modele: 'facade_chateau', x: 11, y: 5, l: 8, p: 2, porte: 4, dans: 'chez_cricket' }],
    choses: [
      chose('decor_chateau', 'panneau', 9, 8, 'Regarder derrière le château'), { cle: 'merry_cote', genre: 'chose', modele: 'merry', x: 21, y: 20, l: 6, p: 2, plat: true, invite: 'Monter sur le Merry', acces: { dx: -1, dy: 0 }, si: ['noland_su'] },
      adversaire('shoujou_combat', 21, 12, { troupe: ['hache', 'hache', 'pirate_tireur'], noms: ['Shoujou', 'Plongeur de Saruyama', 'Sondeur de Saruyama'], gagne: ['shoujou_battu'], sens: -1, si: ['!shoujou_battu', AVANT] }),
      { cle: 'masira', genre: 'pnj', x: 24, y: 16, sens: -1, si: DEBOUT, gens: 'masira' }, { cle: 'shoujou', genre: 'pnj', x: 15, y: 16, sens: 1, si: DEBOUT, gens: 'shoujou' },
      { cle: 'cricket_dehors', genre: 'pnj', x: 20, y: 9, sens: 1, si: ['!depart', APRES], gens: 'cricket' },
      adversaire('radeau', 18, 18, { troupe: ['burgess', 'van_augur', 'lafitte'], but: 'tenir:3', ensuite: 'jaya_radeau', gagne: ['radeau_tenu'], sens: -1, si: [APRES, 'or_rendu', '!radeau_tenu'] }), chose('radeau_teach', 'radeau_teach', 12, 20, 'Regarder le radeau', { l: 5, p: 2, plat: true, si: ['or_rendu', '!radeau_tenu'], acces: { dx: 5, dy: 0 } }),
      ...PAGES.dans('cote'), ...AILES.dans('cote'), coffre('coffre_cote', 35, 9), barre('ronces_cote', 'ronces', 34, 11)],
    meubles: [{ meuble: 'grand_palmier', x: 5, y: 14 }, { meuble: 'grand_palmier', x: 29, y: 15 }, { meuble: 'casiers', x: 14, y: 18 }, { meuble: 'filets', x: 24, y: 18 }, { meuble: 'tonneau', x: 22, y: 9 }, { meuble: 'caisses', x: 26, y: 9 }, { meuble: 'petite_ancre', x: 12, y: 16 }],
  };
  const NUIT = { sols: { herbe: ['herbe', ['#1c3a40', '#28524c', '#3a7058', '#5a9468', '#8cbc7c']], nu: ['terre', ['#2e3a40', '#40504e', '#586a5c', '#76866c']], terre: ['terre', ['#3c4040', '#54564c', '#70705a', '#90906e']], crete: ['roche', ['#22303c', '#324450', '#486068', '#6a8480']] }, soleil: ['#a8c4ff', 1.9, [-4, 8, 2]], ciel: ['#6c88c8', '#24343c', 1.25], voute: ['#0c1430', '#1c2c54', '#345078', '#5c7c94'], brume: ['#2c4458', 18, 42], loin: '#24384c', air: ['#d8f8a0', 'poussiere', 90], eau: ['#142c44', '#28506c', '#7ca8b8', '#e0f4ff'] };
  const foret = {
    nom: 'La forêt du Sud', sous: 'La nuit. Tout bourdonne, et rien n\'est petit', biome: 'jungle', semis: 'futaie', taille: [36, 26], graine: 61, teintes: NUIT,
    eclaircie: { si: ['depart'], teintes: { soleil: ['#fff0cc', 3, [-5, 8, 3]], ciel: ['#c4ecff', '#6c8c58', 1.45], voute: ['#2c94d8', '#5cb8e4', '#a8e0ec', '#f8f0d0'], brume: ['#c8e8d8', 22, 50], air: ['#ffffff', 'poussiere', 40] } },
    traits: [['terre', 18, 13, 17, 10.6, 0.3], ['boite', 16, 22, 5, 4, ':'], ['sentier', 18, 24, 18, 13], ['sentier', 18, 14, 7, 12, 7, 7], ['sentier', 18, 14, 29, 13, 29, 7], ['eau', 18, 7, 3.4, 1.8, 0.2], ['pre', 9, 17, 3, 2], ['pre', 27, 18, 3, 2], ['enclos', 21, 4, 5, 4, 23], ['bois', 18, 13, 15, 10, 0.1], ['rocaille', 18, 13, 14, 9, 0.04]],
    epreuve: { fait: 'oiseau_pris', si: ['noland_su', AVANT], genre: 'gibier', nom: 'L\'oiseau du Sud', bete: 'b_oiseau_sud', perchoirs: [[18, 11]], bravo: 'Tu le tiens ! Il est très en colère, et il regarde ailleurs. Vers le sud. Tu le tournes. Sa tête revient toute seule. VERS LE SUD.', puis: [{ paie: 1 }, { gain: { ecus: 90, xp: 80 } }] },
    choses: [chose('filet_masira', 'filets', 20, 20, 'Regarder le filet', { si: ['noland_su'] }), chose('souche_geante', 'souche_geante', 13, 16, 'Regarder la souche', { fige: true }), ...PAGES.dans('foret'), ...AILES.dans('foret'), coffre('coffre_foret', 24, 5), barre('rocher_foret', 'rocher', 23, 7)],
    meubles: [{ meuble: 'massif', x: 11, y: 9 }, { meuble: 'massif', x: 25, y: 9 }, { meuble: 'lianes', x: 15, y: 4 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const bar = {
    nom: 'Le bar de Mock Town', sous: 'Ici, on rit fort. Surtout des autres', biome: 'plage', interieur: 'maison', tapis: [{ x: 5, y: 4, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#6a4630', '#885c3e', '#a87850', '#c89a6c'], tapis: ['#7a2434', '#a03a48', '#c05c60', '#dc9088'], murs: { haut: '#d8a860', clair: '#ecc888', bas: ['#5a3a28', '#7a5238', '#9a6c4a', '#ba8c62'] } },
    plan: ['.E..W..F..W..', '.............', '.............', '..t.......t..', '.o........o..', '......t......', '.....o.......', 'p...........1', '.............'], legende: { 1: { genre: 'coffre', cle: 'coffre_bar' } },
    choses: [{ cle: 'teach_table', genre: 'pnj', x: 7, y: 6, sens: -1, si: ['!promesse', AVANT], gens: 'gros_client' }, { cle: 'bellamy_table', genre: 'pnj', x: 9, y: 7, sens: -1, si: ['tarte_vue', '!promesse', AVANT], gens: 'bellamy' }, { cle: 'sarquiss_table', genre: 'pnj', x: 11, y: 6, sens: -1, si: ['tarte_vue', '!promesse', AVANT], gens: 'sarquiss' }],
  };
  const chez_cricket = {
    nom: 'Chez Cricket', sous: 'Une moitié de maison, une montagne de cartes', biome: 'plage', interieur: 'maison', tapis: [{ x: 5, y: 4, l: 3, p: 3, teinte: 0 }],
    tons: { plancher: ['#5a4632', '#786044', '#987c58', '#b89c74'], tapis: ['#24485c', '#386c80', '#5c94a4', '#94c0c4'], murs: { haut: '#b8b090', clair: '#d4ccac', bas: ['#4c4030', '#685a44', '#88785c', '#a8987a'] } },
    plan: ['E..W...W..E..', '.............', '.............', '..t.......t..', '.o........o..', '.............', '.............', 'p...........1', '.............'], legende: { E: ['rayon', 3, 1, {}], 1: { genre: 'coffre', cle: 'coffre_cricket' } },
    choses: [
      { cle: 'cricket', genre: 'pnj', x: 6, y: 4, sens: 1, si: ['shoujou_battu', '!oiseau_pris', AVANT], gens: 'cricket' }, { cle: 'cricket_sol', genre: 'pnj', x: 6, y: 5, sens: 1, si: ['oiseau_pris', AVANT], gens: 'cricket', pose: 'ko' }, chose('lingots', 'lingots_noland', 9, 2, 'Regarder l\'or', { si: [['!oiseau_pris', 'or_rendu']] }), chose('livre_noland', 'pupitre', 4, 2, 'Lire le livre d\'images')],
  };

  const gens = {
    tenancier: { nom: 'Le tenancier', id: 'v_tenancier', zone: 'bar', ou: [4, 2], sens: 1 }, gros_client: { nom: 'Un gros client', id: 'teach', masque: { si: [TEACH_BARRE], nom: 'Burgess', id: 'burgess' } }, bellamy: { nom: 'Bellamy la Hyène', id: 'bellamy', masque: { si: [HYENE_BARRE], nom: 'Une Hyène', id: 'pirate_recrue' } }, sarquiss: { nom: 'Sarquiss', id: 'v_sarquiss' },
    cricket: { nom: 'Montblanc Cricket', id: 'v_cricket' }, masira: { nom: 'Masira, roi du renflouage', id: 'v_masira' }, shoujou: { nom: 'Shoujou, roi du sondage', id: 'v_shoujou' }, shoujou_combat: { nom: 'Shoujou', id: 'v_shoujou' }, hyenes: { nom: 'Sarquiss', id: 'v_sarquiss' }, radeau: { nom: 'Jesus Burgess', id: 'burgess' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    teach_table: [
      { si: ['tarte_vue'], dit: [{ recit: 'Il mange. Il rit la bouche pleine. Il commande cinquante tartes à emporter. Il a l\'air de passer une excellente journée.' }] },
      { si: [TEACH_BARRE], signe: '!', dit: ['Cette tarte est immonde, capitaine ! Quoi ? Vous la trouvez BONNE ? Vous avez perdu le goût ! Et l\'île du ciel, vous y croyez aussi, je parie ?'], choix: [oui('« Elle est EXCELLENTE ! »', { dit: [{ recit: 'Vous vous disputez. Le jus, maintenant : lui l\'adore, toi non. Le tenancier pose un sabre sur le comptoir. Tout le monde se rassoit.' }], puis: [{ fait: 'tarte_vue' }] })] },
      { signe: '!', dit: ['Cette tarte aux cerises est une TUERIE ! Je pourrais en mourir ! Zéhahaha ! Et toi, tu cherches quoi, ici ? L\'île du ciel ? Goûte d\'abord la tarte !'], choix: [
        oui('« Elle est IMMONDE. »', { dit: [{ recit: 'Il goûte le jus : immonde. Toi, tu le trouves délicieux. Vous vous disputez, nez contre nez. Puis il se rassoit, il commande cinquante tartes, et il éclate de rire.' }], puis: [{ fait: 'tarte_vue' }, { fait: 'tarte_immonde' }] }),
        oui('« Elle est à tomber. »', { dit: ['Enfin quelqu\'un qui a du goût ! Tiens, je t\'en offre une ! L\'île du ciel, tu dis ? Moi, je te crois. Tout peut arriver, sur cette mer. Zéhahaha !'], puis: [{ fait: 'tarte_vue' }, { fait: 'tarte_bonne' }] })] }],
    bellamy_table: [
      { signe: '!', dit: ['Je suis Bellamy. C\'est ma ville, ici. On me dit que tu cherches la route de... comment, déjà ? L\'ÎLE DU CIEL ?', { recit: 'Un silence. Puis toute la salle éclate de rire. Les clients, le tenancier, tout le monde.' }, { choeur: 'jaya_moquerie', combien: 1 }], choix: [oui('Rester debout, sans rendre les coups', { puis: [{ fait: 'promesse' }, { paie: 1 }, { scene: 'jaya_promesse' }] })] }],
    sarquiss_table: [{ dit: ['Les rêves, c\'est pour les gosses. Laisse-moi ta table.'] }],
    tenancier: [
      { si: [APRES], dit: ['Vous avez cassé MON plafond, avec SA tête. Je vous fais la facture à tous les deux. La sienne est plus longue.'] }, { si: ['promesse'], dit: ['Un vieux fou croit à ces histoires, lui aussi. Cricket. Il vit sur la côte, à l\'est. On l\'a chassé de la ville : il parlait d\'or toute la journée, et il ne payait pas.'] },
      { dit: ['Asseyez-vous à côté du gros monsieur, là-bas. Il en est à sa troisième tarte. Il connaît beaucoup d\'histoires.'] }],
    shoujou_combat: [{ signe: '!', dit: ['UKIKI ! Qui va là ? Ici, c\'est chez Cricket ! On ne touche pas à Cricket ! Hier encore, des types de la ville sont venus lui jeter des bouteilles !', { choeur: 'jaya_shoujou', combien: 1 }], choix: [oui('Expliquer. À coups de poing, donc', { puis: [{ combat: 'shoujou_combat' }] })] }],
    shoujou: [
      { si: ['depart'], dit: ['Vous êtes partis, et le ciel est tout vide. ... Ukiki. Je l\'aimais bien, votre navire.'] }, { si: [APRES], dit: ['Tu as mis Bellamy par terre d\'UN SEUL coup de poing ! Toute l\'île en parle !'] }, { si: ['noland_su'], dit: ['La forêt, c\'est au nord. L\'oiseau du Sud, tu le reconnaîtras : il regarde toujours du même côté, et il a l\'air vexé.'] },
      { dit: ['Tu tapes fort, et tu t\'excuses après. Ça me va. Cricket est dans la maison, derrière le château. Le château est en carton.'] }],
    masira: [
      { si: [...AILES.faits, '!ailes_posees', 'depart'], signe: '?', dit: ['TROIS plumes ! Elles sont superbes ! Regarde : une crête, une queue, des ailes ! C\'est mon navire, ça ! Il va monter au ciel, lui aussi ! ... On dirait une poule ?', '... Les poules volent, non ? Shoujou ? Elles volent ? Bon. On ne le dira pas à Cricket.'], puis: [{ fait: 'ailes_posees' }, { paie: 2 }, { gain: { planches: 8 } }] },
      { si: [...AILES.faits, '!ailes_posees'], signe: '?', dit: ['TROIS ! Elles sont superbes ! Regarde le Merry, maintenant : une crête, une queue, des ailes ! Ce n\'est plus un mouton. C\'est une POULE. Une poule qui VOLE !', '... Les poules volent, non ? Shoujou ? Elles volent ? Bon. On ne le dira à personne.'], puis: [{ fait: 'ailes_posees' }, { paie: 2 }, { gain: { planches: 8 } }] },
      { si: ['ailes_posees'], dit: ['Une poule. La plus belle poule de toutes les mers. J\'en ai la larme à l\'œil. Ukiki.'] }, { si: ['ailes_vues'], dit: ['Trois plumes de l\'oiseau du Sud : deux dans la forêt, une ici, dans les ronces, à l\'est. Longues comme mon bras.'] },
      { si: ['noland_su', '!depart'], signe: '?', dit: ['On répare ton navire ! Et on l\'AMÉLIORE. Pour monter au ciel, il lui faut des ailes, non ? Je suis Masira, le roi du renflouage. Je connais les bateaux.', 'Trouve-moi trois grandes plumes. Deux dans la forêt, une dans le coin. Le reste, c\'est du bois, de la colle et du génie.'], puis: [{ fait: 'ailes_vues' }] },
      { si: ['depart'], signe: '?', dit: ['Vous êtes MONTÉS ! Je l\'ai vu ! Alors j\'en construis un aussi ! Un navire qui VOLE ! Il me faut juste des ailes.', 'Trois grandes plumes de l\'oiseau du Sud : deux dans la forêt, une ici, dans les ronces. Le reste, c\'est du bois, de la colle et du génie.'], puis: [{ fait: 'ailes_vues' }] },
      { dit: ['Je suis Masira, le roi du renflouage ! Tout navire qui coule est à moi ! Le tien ne coule pas encore. ... Tu veux que j\'attende ?'] }],
    decor_chateau: [{ titre: 'Le château', dit: ['De face, c\'est un château, avec trois tours. De côté, c\'est une planche peinte. Derrière, il y a une moitié de maison, et de la lumière.'] }],
    livre_noland: [
      { si: [...PAGES.faits, '!pages_rendues', APRES], signe: '?', titre: 'Noland le Menteur', dit: ['Tu glisses les trois pages dans le conte. Elles ne racontent pas du tout la même histoire. Elles parlent d\'un ami, d\'une fièvre et d\'une promesse.', 'Tu laisses le livre ouvert, à la bonne page, avec un galet dessus. Le vieux le verra en rentrant de plonger.'], puis: [{ fait: 'pages_rendues' }, { paie: 2 }, { gain: { ecus: 160, xp: 90 } }] },
      { si: [...PAGES.faits, '!pages_rendues'], signe: '?', titre: 'Noland le Menteur', dit: ['Tu glisses les trois pages dans le conte. Elles ne racontent pas du tout la même histoire. Elles parlent d\'un ami, d\'une fièvre et d\'une promesse.', 'Cricket lit par-dessus ton épaule. Il ne dit rien. Il rallume sa cigarette trois fois. Elle était déjà allumée.'], puis: [{ fait: 'pages_rendues' }, { paie: 2 }, { gain: { ecus: 160, xp: 90 } }] },
      { si: ['pages_rendues'], titre: 'Noland le Menteur', dit: ['Sur la couverture, « le Menteur » est barré. Au crayon, tout petit. Mais barré.'] },
      { titre: 'Noland le Menteur', dit: ['Un conte pour enfants. « Il était une fois Noland, qui mentait toujours. Il dit au roi : j\'ai vu une cité d\'or ! Le roi traversa la mer. Il n\'y avait que la jungle. »', '« Alors on tua Noland. Et jusqu\'au bout, il mentit : l\'or, dit-il, a coulé au fond de la mer. » Derrière le conte, il y a un vieux journal de bord. Il manque des pages.'], puis: [{ fait: 'conte_lu' }] }],
    cricket: [
      { si: ['noland_su'], dit: ['La forêt est au nord. Rapporte cet oiseau avant le matin. Sans lui, tu te perdras en mer. Et moi, j\'aurai cuisiné pour rien.'] },
      { signe: '!', dit: ['Qu\'est-ce que vous voulez ? Mon or ? ... Pardon. J\'ai plongé trop profond, aujourd\'hui. Je vais me recoucher.', '... L\'île du ciel ? Et vous me demandez ça sérieusement ? ... Alors je ne vais pas rire. Asseyez-vous.', { choeur: 'jaya_cricket', combien: 1 }], choix: [oui('S\'asseoir, et écouter', { puis: [{ fait: 'noland_su' }, { paie: 1 }, { scene: 'jaya_noland' }] })] }],
    filet_masira: [{ si: [['or_vole', APRES]], titre: 'Le filet', dit: ['Un filet à papillons, vide. Il y a une grande plume prise dans les mailles.'] }, { si: ['oiseau_pris'], titre: 'Le filet', dit: ['Le filet est resté vide. L\'oiseau est sous ton bras. Il te mord toutes les dix minutes, par principe.'] }, { titre: 'Le filet', dit: ['Un filet à papillons, pour un oiseau d\'un mètre cinquante. Un cri vient des arbres : « Diôôô ! » Il se sauve dès qu\'il entend courir. Approche-toi trois fois, en MARCHANT.'] }],
    souche_geante: [{ titre: 'Une souche', dit: ['Un mille-pattes géant passe devant toi. Il met très longtemps à finir de passer.'] }],
    cricket_sol: [
      { si: ['or_vole'], dit: ['Laisse. Quatre cents ans que les gens se moquent de nous. Je peux... attendre... un jour de plus. Le courant part à MIDI. N\'y va pas...', { recit: 'Mais tu es déjà dehors.' }] },
      { signe: '!', dit: [{ recit: 'La porte est arrachée. Cricket est par terre, la bouche en sang, la main tendue vers une étagère. L\'étagère est vide.' }, 'C\'est Bellamy. Il a pris mon or. Dix ans de plongée, pour trois petites cloches et un oiseau. ... Il a ri. Il a dit que l\'or n\'est pas fait pour les rêveurs.', { choeur: 'jaya_or', combien: 2 }], choix: [oui('Demander par où ils sont partis', { puis: [{ fait: 'or_vole' }, { scene: 'jaya_or' }] })] }],
    hyenes: [{ signe: '!', dit: [{ recit: 'Des ombres te suivent depuis la côte. Ce sont les hommes de Bellamy.' }, 'Tiens, l\'île du ciel ! Tu reviens te faire frapper ? Hier, tu n\'as même pas levé le petit doigt. J\'ai parié que tu ne savais pas te battre.', { choeur: 'jaya_hyenes', combien: 1 }], choix: [oui('Lever le petit doigt', { puis: [{ combat: 'hyenes' }] })] }],
    lingots: [{ si: ['or_rendu'], titre: 'L\'or de Cricket', dit: ['Trois cloches et un oiseau, à leur place. Il en manque une : Cricket te l\'a donnée. « Si tu trouves la grande cloche, là-haut, fais-la SONNER. Je l\'entendrai. »'] }, { titre: 'L\'or de Cricket', dit: ['Trois petites cloches et un oiseau en or, remontés du fond de la mer un par un. Dix ans de plongée. L\'oiseau a l\'air vexé.'] }],
    cricket_dehors: [
      { si: ['or_rendu'], dit: ['Midi, au large, plein sud. Suis le bec de l\'oiseau. Et si quelqu\'un t\'embête en route... tu as le droit de te battre, maintenant ?'] },
      { signe: '!', dit: ['Mon or ? Tu es allé le CHERCHER ? Le courant part dans trois heures, et tu vas te battre pour un vieux fou ? ... Merci.', 'Tiens, garde la plus petite cloche. Noland parlait d\'une cloche immense, tout en or. Si jamais elle est là-haut... fais-la SONNER. Je saurai qu\'il disait vrai.', { choeur: 'jaya_cloche', combien: 1 }], choix: [oui('Prendre la petite cloche', { puis: [{ fait: 'or_rendu' }, { son: 'cloche' }] })] }],
    radeau: [{ signe: '!', dit: ['WIIIIHAHAHA ! Te voilà ! Cent millions de prime, depuis Alabasta, tu le savais ? Le capitaine te veut ! On se bat un peu, avant ton grand voyage ?', { choeur: 'jaya_radeau', combien: 1 }], choix: [oui('Tenir, le temps que le Merry soit prêt', { puis: [{ combat: 'radeau' }] })] }],
    radeau_teach: [{ si: [TEACH_BARRE], titre: 'Un radeau', dit: ['Un radeau, une cabane, un drapeau avec trois crânes. TON drapeau. Ta place, en haut du mât, est encore libre.'] }, { titre: 'Un radeau', dit: ['Un radeau, une cabane, un drapeau avec trois crânes. En haut du mât, un gros homme rit en regardant le ciel. C\'est celui de la tarte aux cerises.'] }],
    merry_cote: [
      { si: ['depart'], dit: ['La côte est calme. Au large, il y a encore un trou dans les nuages.'] },
      { si: ['radeau_tenu'], signe: '!', titre: 'Le Merry', dit: ['Une crête, une queue, deux ailes en planches. On dirait une poule géante. C\'est magnifique. L\'oiseau du Sud est attaché à l\'avant. Il montre le sud, et il est furieux.', { choeur: 'jaya_depart', combien: 2 }], choix: [oui('Larguer les amarres. Vers le HAUT', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'jaya_courant' }] })] },
      { titre: 'Le Merry', dit: ['Masira cloue. Shoujou décloue ce que Masira a cloué de travers. Ça avance.'] }],
  };

  return {
    lieux: { bar, cote, chez_cricket, foret }, gens, scenes: { ...PAGES.scenes, ...AILES.scenes, ...histoire },
    acquis: ['tarte_vue', 'promesse', 'shoujou_battu', 'noland_su', 'oiseau_pris', 'or_vole', 'hyenes_battues'],
    fete: { si: ['depart'], genre: 'arc_en_ciel' },
    embleme: { genre: 'chose', modele: 'facade_chateau', x: 16, y: 1, l: 8, p: 2 },
    batiments: [maison('bar_mock', 11, 6, 6, 0, { type: 'chope', dans: 'bar' }), maison('hotel', 18, 6, 4, 1, { type: 'etoile', ferme: 'L\'Hôtel Tropical. Tout l\'étage est loué par les Hyènes. Les autres clients dorment sur la terrasse, et ils disent merci.' }), maison('repaire', 25, 6, 5, 2, { ferme: [{ si: [APRES], texte: 'Le repaire des Hyènes. Il n\'y a plus personne. Il reste un trou en forme de hyène dans le trottoir.' }, 'Le repaire des Hyènes. On rit là-dedans. Pas parce que c\'est drôle : parce que c\'est l\'habitude.'] })],
    chemins: [
      { de: 'ile', a: 'cote', porte: { x: 37, y: 11, modele: 'portique', invite: 'Suivre la côte vers l\'est', serrure: [['promesse', APRES]], ferme: 'Le chemin de la côte. Il longe la mer vers l\'est. Personne ne le prend : on n\'est pas venu à Mock Town pour marcher. Le bar est ouvert, lui.' }, sortie: { x: 0, y: 11, sens: 'ouest', l: 3 } },
      { de: 'cote', a: 'foret', porte: { x: 18, y: 2, modele: 'portique', invite: 'Entrer dans la forêt', serrure: [['noland_su', APRES]], ferme: 'Une forêt noire, qui bourdonne. Tu n\'as rien à y chercher. Pour l\'instant.' }, sortie: { x: 16, y: 25, sens: 'sud', l: 5 } }],
    choses: [adversaire('hyenes', 24, 12, { troupe: ['hache', 'arbalete', 'pirate_tireur'], noms: ['Sarquiss', 'Hyène au couteau', 'Hyène au fusil'], gagne: ['hyenes_battues'], sens: -1, si: ['or_vole', '!hyenes_battues', AVANT] }), ...PAGES.dans('ile')],
    histoire: {
      nom: 'La ville qui se moque', bilan: 'Le navire est monté jusqu\'au ciel, porté par la mer. Là-haut, il faut trouver la cloche d\'or et la faire sonner, pour Cricket.', etapes: [
        { fin: ['tarte_vue'], texte: 'Un navire est tombé du ciel. Il y a donc une île, là-haut ? Demande au bar de Mock Town.', ou: 'teach_table' }, { fin: ['promesse'], texte: 'La salle s\'est tue. Un homme pose ses pieds sur ta table.', ou: 'bellamy_table' }, { fin: ['shoujou_battu'], texte: 'Un vieil homme croit à l\'île du ciel. Il vit sur la côte, à l\'est. Quelqu\'un garde le chemin.', ou: 'shoujou_combat' },
        { fin: ['noland_su'], texte: 'Entre chez Cricket, derrière le château peint.', ou: 'cricket' }, { fin: ['oiseau_pris'], texte: 'Attrape l\'oiseau du Sud, dans la forêt, au nord.', ou: 'filet_masira' }, { fin: ['or_vole'], texte: 'Rapporte l\'oiseau à Cricket.', ou: 'cricket_sol' },
        { fin: ['hyenes_battues'], texte: 'Bellamy a volé l\'or de Cricket. Retourne à Mock Town.', ou: 'hyenes' }, { fin: [APRES], texte: 'Bellamy rit encore, sur la place. Plus pour longtemps.', ou: 'G1' }, { fin: ['or_rendu'], texte: 'Rapporte son or à Cricket, sur la côte.', ou: 'cricket_dehors' },
        { fin: ['radeau_tenu'], texte: 'Un radeau barre le quai. Tiens trois manches.', ou: 'radeau' }, { fin: ['depart'], texte: 'Le courant part à midi. Monte sur le Merry, sur la côte de Cricket.', ou: 'merry_cote' }],
    },
    quetes: [
      { cle: 'pages', nom: 'Les pages du menteur', si: ['noland_su'], etapes: [{ fin: PAGES.faits, texte: 'Trois pages du journal de Noland : sur la côte, dans la forêt, à Mock Town. {n} sur 3.', ou: PAGES.faits.map((f, i) => [f, 'page_' + (i + 1)]) }, { fin: ['pages_rendues'], texte: 'Remets les pages dans le livre, chez Cricket.', ou: 'livre_noland' }], bilan: 'Il n\'a pas menti. Il a juste été très en avance.' },
      { cle: 'ailes', nom: 'Une poule qui vole', si: ['ailes_vues'], etapes: [{ fin: AILES.faits, texte: 'Trois plumes de l\'oiseau du Sud : deux dans la forêt, une dans les ronces. {n} sur 3.', ou: AILES.faits.map((f, i) => [f, 'voilure_' + (i + 1)]) }, { fin: ['ailes_posees'], texte: 'Donne les plumes à Masira, sur la côte.', ou: 'masira' }], bilan: 'Une crête, une queue, deux ailes. Personne n\'a osé dire à Masira ce que c\'était.' }],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_COQUES;
