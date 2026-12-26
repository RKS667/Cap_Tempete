// Le Baratie : un restaurant a tete de poisson, pose sur la mer. La salle, la cuisine, la cabine du chef et les ailerons de combat.
// Zeff, Sanji, Patty, Carne, Gin, Johnny, Yosaku, Krieg et Pearl viennent du manga ; les paroles, et les autres clients, sont de nous.
var BOURG_BARATIE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Sanji est d'ici : s'il est deja du voyage, il est rentre donner un coup de main. S'il est le capitaine, on ne le croise pas : c'est lui qui nourrit Gin.
  const LUI = 'chef:prince', PAS_LUI = '!chef:prince', AVANT = '!ile:baratie', SERVIS = ['cliente_servie', 'marin_servi', 'tinte_servie'];

  const CITRONS = semer('citron', { modele: 'citron', invite: 'Ramasser', titre: 'Un citron', son: 'cristal', plat: true }, [
    { zone: 'ile', x: 25, y: 7, dit: 'Il a roulé derrière une caisse. Il est un peu cabossé, mais il sent le soleil.' },
    { zone: 'cuisine', x: 12, y: 6, dit: 'Tombé du panier de Carne. Il en manque toujours un à l\'inventaire. Maintenant, on sait lequel.' },
    { zone: 'cabine', x: 9, y: 5, dit: 'Posé sur le hublot du chef, à côté d\'un vieux compas. Il ne s\'en sépare jamais. Il a dit un jour : « Un citron, ça vaut un médecin. »' },
  ]);
  const MERS = semer('poisson', { modele: 'bocal_poisson', invite: 'Prendre le bocal', titre: 'Un poisson dans un bocal', son: 'plouf' }, [
    { zone: 'ile', x: 7, y: 9, plus: { teinte: 0 }, dit: 'Bleu, vif, pas compliqué. « East Blue », dit l\'étiquette. Il tourne dans le sens des aiguilles d\'une montre.' },
    { zone: 'salle', x: 1, y: 5, plus: { teinte: 1 }, dit: 'Rouge, avec un air de noble offensé. « North Blue. » Un client l\'a laissé en pourboire. Il tourne à l\'envers.' },
    { zone: 'cuisine', x: 1, y: 6, plus: { teinte: 2 }, dit: 'Jaune d\'or. « South Blue. » Il attendait à côté de la poêle. Il n\'avait pas l\'air au courant.' },
    { zone: 'cabine', x: 2, y: 5, plus: { teinte: 3 }, dit: 'Violet, tranquille, très vieux. « West Blue. » Le bocal est propre comme un verre neuf. Quelqu\'un change l\'eau tous les jours.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const salle = {
    nom: 'La salle du Baratie', sous: 'Tout le monde mange. Presque tout le monde paie', biome: 'plage', interieur: 'taverne', tapis: [{ x: 2, y: 4, l: 4, p: 2, teinte: 0 }, { x: 8, y: 4, l: 4, p: 2, teinte: 0 }, { x: 2, y: 6, l: 4, p: 2, teinte: 0 }, { x: 10, y: 6, l: 4, p: 2, teinte: 0 }],
    tons: { plancher: ['#5a3826', '#7c5236', '#a0704a', '#c49664'], tapis: ['#7a2420', '#a03a30', '#c45a44', '#e08a68'], murs: { haut: '#e6d2a4', clair: '#f4e6c4', bas: ['#1f4a54', '#2f6a74', '#48909a', '#78b8bc'] } },
    plan: ['R...W.....W...L.', '................', 'K...............', '................', '.ot.o...ot.o....', '................', '..ot.o....ot.o..', '................', 'p..............p', '................'],
    legende: { R: ['rayon', 3, 1, { sorte: 'bocaux' }], K: ['comptoir', 5], L: ['horloge'] },
    choses: [
      { cle: 'patty_salle', genre: 'pnj', x: 8, y: 3, sens: -1, si: ['rocher_su', '!krieg_vu', AVANT], gens: 'patty' }, { cle: 'sanji', genre: 'pnj', x: 8, y: 3, sens: 1, si: [PAS_LUI, '!rocher_su', AVANT] },
      chose('vivier', 'vivier', 11, 2, 'Regarder le vivier', { l: 3, si: ['!vivier_plein'] }), chose('vivier_vivant', 'vivier', 11, 2, 'Regarder le vivier', { l: 3, teinte: 1, si: ['vivier_plein'] }), ...MERS.dans('salle'),
    ],
  };
  const cuisine = {
    nom: 'La cuisine', sous: 'Ici, on ne jette rien', biome: 'plage', interieur: 'maison', tapis: [],
    tons: { sol: 'dalle', plancher: ['#8f8a80', '#aca79a', '#c8c3b4', '#e2ddd0'], murs: { haut: '#e8dcc0', clair: '#f6eed8', bas: ['#4a5a5e', '#647a7e', '#86a0a2', '#b0c4c2'] } },
    plan: ['H..f.f.f.R....', '..............', '..............', '..............', '.t............', '..............', '..............', 'a............q', '..............'],
    legende: { H: ['herbes_seches', 3, 1, { plat: true }], f: ['fourneau', 2], R: ['rayon', 3, 1, { sorte: 'bocaux' }] },
    choses: [chose('passe_plat', 'passe_plat', 9, 4, 'Regarder le passe-plat', { l: 3 }), chose('marmite', 'chaudron', 5, 4, 'Goûter la soupe'), ...CITRONS.dans('cuisine'), ...MERS.dans('cuisine')],
  };
  const cabine = {
    nom: 'La cabine du chef', sous: 'Frapper avant d\'entrer. Avec le poing, pas avec la tête', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#4a3426', '#6a4c38', '#8c6a4e', '#b08e6c'], tapis: ['#24485a', '#34687c', '#4f8ea0', '#86bcc4'], murs: { haut: '#c8b488', clair: '#dccca4', bas: ['#3a2a20', '#584232', '#785c46', '#9a7a5e'] } },
    plan: ['.E..W....l.', '...........', '.d.........', '...........', '...........', '...........', 'p.........1', '...........'],
    legende: { d: { genre: 'chose', cle: 'journal_zeff', modele: 'bureau', l: 2, invite: 'Lire le journal de bord' }, 1: { genre: 'coffre', cle: 'coffre_cabine' } },
    choses: [chose('bottes', 'bottes_rouges', 7, 2, 'Regarder les bottes'), ...CITRONS.dans('cabine'), ...MERS.dans('cabine')],
  };
  // Les ailerons se deplient, et le galion coupe en deux sert de champ de bataille.
  const ailerons = {
    nom: 'Les ailerons de combat', sous: 'Le chef a tout prévu, sauf la vaisselle', taille: [38, 19], graine: 17,
    traits: [['quai', 0, 8, 10, 5], ['quai', 2, 7, 6, 7], ['quai', 10, 10, 3, 2], ['quai', 13, 8, 9, 6], ['quai', 22, 10, 3, 2], ['quai', 25, 7, 10, 7], ['quai', 4, 14, 1, 2], ['quai', 2, 16, 5, 2], ['boite', 1, 14, 3, 2, '~'], ['boite', 5, 14, 4, 2, '~']],
    poses: { G: [30, 10], B: [33, 8] }, plus: { G1: { si: [['gin_battu', 'ile:baratie']] } },
    choses: [
      adversaire('hommes', 6, 10, { troupe: ['pirate_recrue', 'hache', 'pirate_tireur'], gagne: ['hommes_battus'], sens: -1, si: ['duel_vu', '!hommes_battus', AVANT] }), { cle: 'homme_b', genre: 'pnj', x: 7, y: 9, sens: -1, si: ['duel_vu', '!hommes_battus', AVANT], scene: 'hommes', gens: 'homme' }, { cle: 'homme_c', genre: 'pnj', x: 7, y: 11, sens: -1, si: ['duel_vu', '!hommes_battus', AVANT], scene: 'hommes', gens: 'homme' },
      adversaire('gin_duel', 18, 11, { troupe: ['gin'], gagne: ['gin_battu'], sens: -1, si: ['duel_vu', '!gin_battu', AVANT] }), { cle: 'patty_aileron', genre: 'pnj', x: 3, y: 8, sens: 1, si: ['duel_vu', AVANT], gens: 'patty' }, { cle: 'sanji_aileron', genre: 'pnj', x: 14, y: 9, sens: 1, si: [PAS_LUI, 'gin_battu', AVANT], gens: 'sanji' },
      chose('galion', 'galion_krieg', 13, 4, 'Regarder le galion', { l: 12, p: 2, plat: true, fige: true, teinte: 1, acces: { dx: 4, dy: 4 } }), barre('filet_krieg', 'grille', 4, 14), coffre('coffre_epave', 3, 16, { sorte: 'quai' }),
    ],
    meubles: [[11, 14, 0], [23, 14, 1], [27, 16, 0], [11, 7, 1]].map(([x, y, teinte]) => ({ meuble: 'epave', x, y, noye: true, ...(teinte ? { teinte } : {}) })),
  };

  const gens = {
    patty: { nom: 'Patty, cuisinier', id: 'v_patty', ou: [14, 9], sens: 1, si: [['!rocher_su', 'krieg_vu'], ['!duel_vu', 'ile:baratie']] }, zeff: { nom: 'Zeff aux pieds rouges, chef', id: 'zeff', zone: 'cuisine', ou: [7, 2], sens: 1, si: [['!duel_vu', 'depart']] }, zeff_pont: { nom: 'Zeff aux pieds rouges, chef', id: 'zeff', ou: [18, 9], sens: -1, si: ['ile:baratie', '!depart'] },
    johnny: { nom: 'Johnny, chasseur de primes', id: 'v_johnny', ou: [9, 12], sens: 1, si: [['!duel_vu', 'ile:baratie']] }, yosaku: { nom: 'Yosaku, chasseur de primes', id: 'v_yosaku', ou: [7, 13], sens: 1, si: [['!duel_vu', 'ile:baratie']] }, cliente: { nom: 'Gudule, cliente pressée', id: 'v_gudule', zone: 'salle', ou: [6, 4], sens: -1 }, marin: { nom: 'Battant, marin à terre', id: 'v_battant', zone: 'salle', ou: [12, 4], sens: -1 }, tinte: { nom: 'Tinte, six ans et demi', id: 'v_tinte', zone: 'salle', ou: [14, 3], sens: -1 },
    gin: { nom: 'Un homme à bout de forces', id: 'gin', ou: [21, 11], sens: -1, si: [...SERVIS, '!gin_nourri', AVANT] }, sanji: { nom: 'Sanji, second du Baratie', id: 'prince' }, gin_duel: { nom: 'Gin, second de Krieg', id: 'gin' }, hommes: { nom: 'Un pirate de Krieg', id: 'pirate_recrue' }, homme: { nom: 'Un pirate de Krieg', id: 'hache' },
  };
  const objets = {
    homard: { nom: 'Homard à la braise', texte: 'Rouge, brillant, vexé. Il regarde le client dans les yeux.' }, soupe: { nom: 'Soupe du marin', texte: 'Rien qui nage dedans. Rien qui se mâche non plus.' }, gateau: { nom: 'Gâteau à trois étages', texte: 'Une cerise dessus. Il est plus grand que la personne qui l\'a commandé.' }, tablier_blanc: { nom: 'Tablier de serveur', texte: 'Tout neuf. Il a attendu longtemps quelqu\'un à sa taille.' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    patty: [
      { si: ['depart'], dit: ['Reviens manger quand tu veux ! Tu paieras ! ... Enfin, on verra. Allez, file, j\'ai des oignons à éplucher. C\'est les oignons. C\'est TOUJOURS les oignons.'] }, { si: ['ile:baratie'], dit: ['La vaisselle est cassée, le pont est coupé en trois, il manque la moitié des chaises. Et on ouvre à midi ! C\'est ÇA, un restaurant !'] },
      { si: ['krieg_vu'], dit: ['J\'ai une fourchette géante, un tablier propre et une très grosse envie de pleurer. Dans cet ordre.'] },
      { si: ['gin_nourri'], dit: ['Je le jette dehors, et l\'autre lui apporte du riz ! Avec des fruits de mer ! Dans MES assiettes ! ... Il était bon, au moins, ce riz ?'] }, { si: SERVIS, dit: ['Pas d\'argent, pas de repas ! C\'est écrit nulle part, mais je le crie assez fort. Celui-là, je l\'ai mis dehors. Il est par terre, là, sur le pont.'] },
      { si: ['!patty_vu'], signe: '!', dit: ['BIENVENUE, très cher client ! Quelle table désire la... Attends. Je te reconnais. C\'est toi, le boulet. C\'est toi, LE TOIT !', 'Le patron veut te voir. En cuisine, au fond de la salle. Et essuie tes pieds ! C\'est un restaurant, ici, pas un port !'], puis: [{ fait: 'patty_vu' }] },
      { dit: ['Pas moi, le patron. Le grand monsieur avec la toque et la moustache tressée. Au fond de la salle, la porte à hublots. Bon courage. Je dis ça avec le sourire.'] },
    ],
    zeff: [
      { si: ['depart'], dit: ['Il a oublié son couteau à huîtres. Il reviendra le chercher. ... Dans dix ans, vingt ans. J\'ai le temps. J\'ai déjà attendu plus longtemps que ça, sur un caillou.'] },
      { si: ['gin_nourri', '!rocher_su'], signe: '!', dit: ['Il a encore nourri quelqu\'un qui n\'avait pas un sou. Sur mon pont. Avec mon riz. Je l\'ai vu par le hublot. Donc je n\'ai rien vu.', 'Tu veux savoir pourquoi personne, ici, ne jette une miette ? Tire un tabouret. C\'est une histoire de rocher.'], puis: [{ fait: 'rocher_su' }, { paie: 1 }, { scene: 'baratie_rocher' }] },
      { si: ['krieg_vu'], dit: ['Cent repas pour cent hommes qui crèvent de faim. Après, ils essaieront de me prendre mon navire. Chaque chose en son temps.', { qui: 'zeff', texte: 'Il a raison, ce vieux-là. Et il a belle allure.' }] }, { si: ['rocher_su'], dit: ['Va donc voir ce que Patty a à hurler comme ça. S\'il a encore mis du sucre dans la saumure, dis-lui que je le SAIS.'] },
      { si: ['tablier'], dit: ['Trois assiettes attendent au passe-plat. Une assiette qui attend, c\'est une assiette qui meurt. BOUGE.'] },
      { signe: '!', dit: ['Je suis Zeff. Ce toit avait neuf ans, et il n\'avait jamais rien fait à personne.', 'Tu as de quoi payer ? Non. Évidemment. Alors ce sera un an de corvée. Ou une jambe. J\'en ai déjà donné une, moi. Je sais ce que ça vaut.'], choix: [
        oui('Mettre le tablier', { puis: [{ fait: 'tablier' }, { son: 'voile' }] }), oui('Négocier', { dit: ['« Un an et DEMI. Tu veux continuer ? » ... Le tablier est à ta taille. C\'est inquiétant : on dirait qu\'il t\'attendait.'], puis: [{ fait: 'tablier' }, { son: 'voile' }] }),
      ] },
    ],
    passe_plat: [
      { si: ['tablier', '!plats_pris'], signe: '!', titre: 'Le passe-plat', dit: ['Trois cloches, une sonnette, et une ardoise : « Homard : la dame qui regarde l\'heure. Soupe : le marin sans dents. Gâteau : la petite, près du vivier. »'], choix: [oui('Prendre les trois assiettes d\'un coup', { dit: ['Une sur la main, une sur le bras, une sur la tête. Derrière toi, toute la cuisine s\'est arrêtée pour regarder. Quelqu\'un a parié contre toi.'], puis: [{ fait: 'plats_pris' }, { sac: 'homard' }, { sac: 'soupe' }, { sac: 'gateau' }] })] },
      { si: ['plats_pris'], titre: 'Le passe-plat', dit: ['« Repas du personnel : ce qui reste. Il ne reste JAMAIS rien. Félicitations à tous. Z. »'] }, { titre: 'Le passe-plat', dit: ['Trois assiettes attendent sous leur cloche. Une pancarte : « Interdit de toucher sans tablier. Interdit de goûter AVEC. »'] },
    ],
    cliente: [
      { si: ['sac:homard'], signe: '?', dit: ['Enfin ! Mon fiancé est lieutenant. Il a renvoyé une soupe parce qu\'il croyait y voir un insecte. Le serveur blond lui a fait manger la table.', 'Je dîne donc seule. C\'est mon meilleur rendez-vous depuis des années. ... Il me regarde, ce homard ?'], puis: [{ rend: 'homard' }, { fait: 'cliente_servie' }, { gain: { xp: 15 } }] },
      { si: ['cliente_servie'], dit: ['Ce homard valait quatre lieutenants. Vous le direz au cuisinier ? Pas à celui qui crie. À l\'autre.', { qui: 'prince', texte: 'Madame, le cuisinier l\'a entendu. Il ne s\'en remettra pas.' }] }, { dit: ['J\'ai commandé il y a une heure. Quelque chose de rouge, avec des pinces. Je ne veux pas savoir son nom, je vais le manger.'] },
    ],
    marin: [
      { si: ['sac:soupe'], signe: '?', dit: ['Ah. De la soupe. Sans poisson. Sans arêtes. Sans rien qui résiste. *slurp* ... Je pleure, ne faites pas attention. C\'est la vapeur.', 'Six mois en mer à sucer du cordage. J\'avais oublié que manger, ça pouvait être CHAUD.'], puis: [{ rend: 'soupe' }, { fait: 'marin_servi' }, { gain: { xp: 15 } }] },
      { si: ['sac:tablier_blanc'], signe: '?', dit: ['Pour moi ? Un tablier ? Ça veut dire que je dormirais dans un vrai lit, et qu\'il y aurait de la soupe TOUS les jours ?', 'Je prends ! Je sais porter douze seaux sans en renverser un. Une assiette, c\'est un seau plat. ... Il est à ma taille. Regardez. Il est à ma TAILLE.'], puis: [{ rend: 'tablier_blanc' }, { fait: 'serveur_trouve' }, { paie: 2 }] },
      { si: ['serveur_trouve'], dit: ['Bonjour-bienvenue-installez-vous ! J\'ai répété toute la nuit. Et j\'ai déjà un pourboire. C\'est un bouton, mais c\'est le mien.'] },
      { si: ['marin_servi', 'affiche_lue'], signe: '!', dit: ['Serveur ? Ici ? Sur un bateau qui ne va NULLE PART ? ... C\'est le rêve de ma vie. J\'ai le mal de mer depuis trente ans, je n\'ai jamais osé le dire.', 'Mais il faut un tablier. On n\'entre pas dans un métier en manches de chemise. Le chef en garde peut-être un, là-haut, dans sa cabine.'], puis: [{ fait: 'marin_partant' }] },
      { si: ['marin_servi'], dit: ['Je cherche du travail à terre. Ou presque à terre. Quelque chose qui flotte, mais qui ne bouge pas. Ça existe, vous croyez ?'] }, { dit: ['Rien qui nage. Rien qui se mâche. Mes dents sont restées dans un biscuit, au large, au mois de mars.'] },
    ],
    tinte: [
      { si: ['sac:gateau'], signe: '?', dit: ['Il est plus GRAND que moi ! ... C\'est moi qui l\'ai commandé. J\'ai six ans et demi. C\'est pour fêter le demi.'], puis: [{ rend: 'gateau' }, { fait: 'tinte_servie' }, { gain: { xp: 15 } }] },
      { si: ['vivier_plein'], dit: ['Le bleu et le rouge ont tourné ensemble ! Le vieux monsieur à la jambe de bois est venu les voir. Il est resté longtemps. Il a dit que quelqu\'un avait oublié d\'éplucher un oignon.'] },
      { si: ['tinte_servie', '!mers_dites'], signe: '!', dit: ['Le serveur aux sourcils qui tournent, il m\'a dit un secret. Il y a un endroit, dans le monde, où tous les poissons de toutes les mers nagent ensemble. Ça s\'appelle All Blue.', 'Personne ne l\'a jamais vu. Alors moi, je voudrais en faire un tout petit. Là, dans le vivier. Il est vide, il est triste.', 'Il me faut un poisson de chaque mer. Il y en a dans des bocaux, partout sur le bateau. Mais j\'ai pas le droit de monter chez le chef.'], puis: [{ fait: 'mers_dites' }] },
      { si: ['mers_dites'], dit: ['Un bleu, un rouge, un jaune, un violet ! Sur le pont, dans la salle, dans la cuisine et chez le chef ! Après, tu les mets dans le vivier. DOUCEMENT.'] }, { dit: ['J\'attends mon gâteau. Je suis sage. Ça fait longtemps que je suis sage. Je peux pas être sage beaucoup plus.'] },
    ],
    gin: [
      { si: [LUI], signe: '!', dit: ['Il est couché en travers du pont. Ses joues sont creuses, ses mains ne ferment plus. « Je ne demande pas la charité. Je n\'ai pas faim. » Son ventre dit le contraire, très fort.', 'Il reste du riz, en cuisine. Des crevettes, un peu de safran. Tu sais très bien ce que tu vas faire.'], choix: [oui('Lui faire à manger', { puis: [{ fait: 'gin_nourri' }, { paie: 1 }, { scene: 'baratie_gin' }] })] },
      { signe: '!', dit: ['Il est couché en travers du pont. Ses joues sont creuses, ses mains ne ferment plus. « Je ne demande pas la charité. Je n\'ai pas faim. » Son ventre dit le contraire, très fort.', 'Derrière toi, une porte s\'ouvre. Des pas tranquilles, une odeur de tabac et de safran.'], choix: [oui('Laisser passer le cuisinier', { puis: [{ fait: 'gin_nourri' }, { paie: 1 }, { scene: 'baratie_gin' }] })] },
    ],
    sanji: [
      { si: ['gin_nourri'], dit: ['Il a léché l\'assiette. On ne me fera jamais de plus beau compliment. ... Quoi ? Le vieux m\'a vu ? Qu\'est-ce qu\'il a dit ?'] },
      { si: ['tablier'], dit: ['C\'est toi, la corvée ? Un conseil : ne jette rien. Pas une épluchure, pas une queue de radis. Ici, on pardonne tout, sauf ça.'] },
      { si: ['avec:prince'], dit: ['Le vieux est débordé, alors j\'ai remis mon tablier. Deux jours, pas plus. Ne lui dis pas que ça m\'a manqué.'] },
      { dit: ['Bienvenue au Baratie. Je suis Sanji, le second. Si tu cherches la dame la plus élégante de la salle, je l\'ai déjà servie. Trois fois.', { qui: 'zoro', texte: 'Il a les sourcils à l\'envers.' }, { qui: 'nami', texte: 'Il m\'a offert le dessert, l\'entrée et le plat. Je l\'aime bien, ce restaurant.' }] },
    ],
    patty_salle: [{ signe: '!', dit: ['Ne regarde pas par la fenêtre. ... Tu as regardé. C\'est un GALION. Il prend toute la fenêtre. Il prend toutes les fenêtres.', 'Et quelqu\'un en descend. Il marche tout doucement, l\'autre type le tient par le bras. Ils viennent PAR ICI.'], puis: [{ fait: 'krieg_vu' }, { paie: 1 }, { scene: 'baratie_krieg' }] }],
    johnny: [
      { si: ['depart', 'yosaku_vu'], dit: ['Bon vent ! Nous, on reste un peu. Yosaku a découvert le concept de dessert.'] }, { si: ['ile:baratie', 'yosaku_vu'], dit: ['Elle a mis le cap à l\'est. Tout droit. Sans carte. Comme quelqu\'un qui rentre chez soi, et qui n\'en a pas envie.'] },
      ...[[['avec:nami'], ['duel_vu', 'nami_restee']], [['!avec:nami'], ['duel_vu']]].map(([si, fait]) => ({ si: ['krieg_vu', '!duel_vu', ...si], signe: '!', dit: ['PATRON ! C\'est affreux ! C\'est épouvantable ! Le Merry ! Il était là ! Il n\'est plus là !', 'Et le galion, là-bas... Il fait un drôle de bruit. Vous entendez ? On dirait du bois qui réfléchit.'], puis: [{ fait }, { paie: 1 }, { scene: 'baratie_mihawk' }] })),
      { si: ['yosaku_sauve'], dit: ['Il a repris des couleurs ! Il a repris du riz ! Il a repris MA part ! Je n\'ai jamais été aussi heureux d\'avoir faim.'] },
      { si: ['yosaku_vu'], dit: ['Trois citrons ! Il doit y en avoir, dans un restaurant ! Sur le pont, en cuisine, chez le chef ! Tiens bon, Yosaku ! Pense à des choses rondes et jaunes !'] },
      { signe: '!', dit: ['Mon associé se meurt ! Il était si fort ! Ses dents bougent, ses jambes sont bleues, et il voit des tartes voler. C\'est une malédiction !', { qui: 'nami', texte: 'C\'est le scorbut. Il n\'a pas mangé un fruit depuis des mois. Vous êtes des ANIMAUX ou quoi ?' }, { qui: 'chopper', texte: 'Du citron ! Vite ! Il lui faut du citron !' }, 'Un médecin nous a dit : « trois citrons ». On a cru qu\'il se moquait de nous.'], puis: [{ fait: 'yosaku_vu' }] },
    ],
    hommes: [{ dit: ['Vous nous avez nourris. C\'était... c\'était le meilleur riz de ma vie. Pardon. Le capitaine a dit de vous tuer.', { qui: 'homme', texte: 'On a tenu sept jours, sur Grand Line. SEPT. On ne retournera pas dire non au capitaine.' }], choix: [oui('Défendre le restaurant', { puis: [{ combat: 'hommes' }] })] }],
    gin_duel: [{ dit: ['Je t\'avais dit de partir. Je te l\'avais demandé. Tu étais à côté, quand il m\'a tendu cette assiette.', 'Don Krieg est l\'homme le plus fort d\'East Blue. Je le suis depuis toujours. Je ne sais rien faire d\'autre. ... Alors défends-toi. S\'il te plaît.'], choix: [oui('Lui barrer la route', { puis: [{ combat: 'gin_duel' }] })] }],
    G1: [{ si: [AVANT], signe: '!', dit: ['La pitié, c\'est une maladie de pauvre. J\'avais cinquante navires. J\'en veux un cinquante et unième. Celui-ci. Il sent le beurre, ça passera.', { qui: 'pearl', texte: 'Mur de fer ! Pas une égratignure en soixante et un combats ! Si je saigne, je brûle TOUT !' }, 'Gin est à genoux, entre vous deux. Il a lâché ses armes. Krieg le regarde comme on regarde une assiette sale.'], choix: [oui('Se mettre devant Gin', { puis: [{ scene: 'baratie_gaz' }, { combat: 'G1' }] })] }],
    zeff_pont: [
      { si: [LUI], signe: '?', dit: ['Tu as payé pour le toit. Et pour le pont. On est quittes, petit. ... Ne me regarde pas comme ça.', 'Il y a une soupe, là. C\'est la tienne, celle de ce matin. Je l\'ai goûtée. Elle est infecte. On ne peut pas garder un cuisinier pareil.'], choix: [oui('Goûter sa propre soupe', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'baratie_adieu' }, { recrue: 'prince', niveau: 8 }] })] },
      { signe: '?', dit: ['Le toit est payé. Le pont aussi. On est quittes. Tu peux me rendre mon tablier.', 'J\'ai encore une corvée, si tu en veux. Une seule. Une grosse. Il a dix-neuf ans, il fume, il jure, et il fait semblant de ne pas regarder l\'horizon.', 'Il ne partira jamais de lui-même. Il croit qu\'il me doit une jambe. Alors on va goûter sa soupe. Fais comme nous.'], choix: [oui('Goûter la soupe de Sanji', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'baratie_adieu' }, { recrue: 'prince', niveau: 8 }] })] },
    ],
    patty_aileron: [{ si: ['gin_battu'], dit: ['On tient ! On ne tient pas bien, mais on tient ! Carne a mordu quelqu\'un !'] }, { dit: ['Ces planches sortent du ventre du poisson quand le chef tire un levier. « Pour les clients difficiles », il a dit. Je croyais que c\'était une TERRASSE !'] }],
    sanji_aileron: [{ dit: ['Il a frappé à côté. Douze fois de suite. Un homme comme lui ne rate pas douze fois.', 'Il se souvient du goût du riz. Voilà ce qui se passe. ... Reste à lui expliquer que ce n\'est pas une faute.'] }],
    merry: [{ titre: 'Le Vogue Merry', dit: ['Il se balance, amarré au poisson. Le mouton et le poisson se regardent. Ils ont l\'air de bien s\'entendre.'] }],
    galion_entier: [{ titre: 'Le galion de Don Krieg', dit: ['Des voiles en lambeaux, des mâts cassés, et pas un bruit à bord. Ce n\'est pas une tempête qui a fait ça. Une tempête, ça ne vise pas.'] }],
    galion: [{ titre: 'Le galion de Don Krieg', dit: ['Coupé en deux. Pas cassé : COUPÉ. Le bois est lisse comme une page. Tu passes la main sur la tranche. Elle est encore tiède.'] }],
    marmite: [{ si: ['ile:baratie'], titre: 'La soupe de Sanji', dit: ['Elle est exceptionnelle. Tu regardes autour de toi. Personne. Tu en reprends. Quelqu\'un tousse. C\'est toute la cuisine, derrière la porte, qui attend son tour.'] }, { titre: 'La soupe de Sanji', dit: ['Une cuillère, juste pour voir. ... Tu fermes les yeux. C\'est la mer, un jour où elle est de bonne humeur.', { qui: 'luffy', texte: 'Y en a plus. ... Quoi ? Y en avait plus quand je suis arrivé ! Presque !' }] }],
    journal_zeff: [{ titre: 'Le journal de bord', dit: ['« Un an sur Grand Line. Revenu entier, sans une blessure. » Plus bas, une autre encre, une autre main : « Perdu une jambe. Trouvé un fils. Bon échange. »', 'Le mot « fils » a été rayé. Puis réécrit. Puis rayé. Puis réécrit.'], puis: [{ fait: 'journal_lu' }] }],
    bottes: [{ titre: 'Deux bottes rouges', dit: ['Elles ne sont pas rouges. Elles le sont devenues. Il se battait avec les pieds, pour ne pas abîmer ses mains de cuisinier. La gauche est usée. La droite n\'a plus servi depuis neuf ans.'] }],
  };

  const detours = {
    // --- le mal des marins
    yosaku: [
      { si: [...CITRONS.faits, 'yosaku_vu', '!yosaku_sauve'], signe: '?', dit: ['Il mord dans le premier citron avec la peau. Dans le deuxième avec les yeux fermés. Le troisième, il le berce un peu avant.', 'Je... je vois clair ! Les tartes ne volent plus ! Johnny ! JOHNNY ! Je suis guéri ! Tiens, prends. C\'est la prime d\'un type qu\'on a presque attrapé.'], puis: [{ fait: 'yosaku_sauve' }, { paie: 2 }] },
      { si: ['yosaku_sauve'], dit: ['Je mange un citron tous les matins, maintenant. Je fais cette tête-là. Mais je la fais DEBOUT.'] }, { dit: ['Johnny ? C\'est toi ? Pourquoi tu as une tête de brioche ? ... Dis à ma mère que j\'ai été courageux. Et qu\'il restait du jambon.'] },
    ],
    // --- un tout petit All Blue
    vivier: [
      { si: MERS.faits, signe: '!', titre: 'Le vivier', dit: ['Quatre bocaux, quatre mers. L\'eau est claire. Derrière toi, la petite ne respire plus.'], choix: [oui('Les verser, tout doucement', { dit: ['Le bleu s\'arrête. Le rouge s\'arrête. Le jaune fait semblant de rien. Et c\'est le vieux violet qui passe devant, tranquillement, et que tout le monde suit.', 'En haut de l\'escalier, une jambe de bois a cessé de marcher. Elle reste là un bon moment.'], puis: [{ fait: ['mers_dites', 'vivier_plein'] }, { paie: 2 }, { son: 'plouf' }] })] },
      { titre: 'Le vivier', dit: ['Vide. Du sable, trois algues, et un petit papier collé sur la vitre : « POUR ALL BLUE. NE PAS TOUCHER. TINTE. »'] },
    ],
    vivier_vivant: [{ titre: 'Un tout petit All Blue', dit: ['Ils tournent ensemble, maintenant. Quatre mers dans trois pas de large. Sur le bord, quelqu\'un a laissé une cigarette éteinte et un tabouret.'] }],
    // --- un metier d'avenir
    affiche: [
      { si: ['serveur_trouve'], titre: 'Une vieille affiche', dit: ['« CHERCHE SERVEURS. » Barré. Dessous : « TROUVÉ UN. IL SOURIT. ON LE GARDE. »'] },
      { titre: 'Une affiche', dit: ['« CHERCHE SERVEURS, URGENT. Les huit derniers sont partis en courant. Nourri, logé, crié dessus. Se présenter avec un tablier. »'], puis: [{ fait: 'affiche_lue' }] },
    ],
    armoire: [
      { si: ['marin_partant', '!tablier_pris'], signe: '!', titre: 'L\'armoire du chef', dit: ['Des toques, des nappes, et un tablier de serveur, tout neuf, plié en quatre. Une étiquette : « Pour le prochain qui restera. »'], choix: [oui('Le prendre pour Battant', { puis: [{ fait: 'tablier_pris' }, { sac: 'tablier_blanc' }] })] },
      { titre: 'L\'armoire du chef', dit: ['Des toques bien rangées, par taille. Tout en bas, une toute petite. Une toque d\'enfant. Elle a servi.'] },
    ],
  };
  cabine.legende = { ...cabine.legende, C: { genre: 'chose', cle: 'armoire', modele: 'commode', l: 2, invite: 'Ouvrir l\'armoire' } };
  cabine.plan = cabine.plan.map((l, y) => (y === 4 ? 'C..........' : l));

  return {
    lieux: { salle, cuisine, cabine, ailerons }, gens, objets, scenes: { ...histoire, ...detours, ...CITRONS.scenes, ...MERS.scenes }, acquis: ['patty_vu', 'tablier', 'plats_pris', ...SERVIS, 'gin_nourri', 'rocher_su', 'krieg_vu', 'duel_vu', 'hommes_battus', 'gin_battu'],
    fete: { si: ['ile:baratie'], genre: 'petales' },
    batiments: [{ cle: 'restaurant', modele: 'baratie', x: 11, y: 5, l: 10, p: 3, porte: 5, dans: 'salle' }],
    chemins: [
      { de: 'salle', a: 'cuisine', porte: { x: 8, y: 0, modele: 'porte_battante', invite: 'Entrer en cuisine' }, sortie: { x: 7, y: 8, sens: 'sud' } }, { de: 'salle', a: 'cabine', porte: { x: 15, y: 1, modele: 'escalier_tour', invite: 'Monter chez le chef' }, sortie: { x: 5, y: 7, sens: 'sud' } },
      { de: 'ile', a: 'ailerons', porte: { x: 27, y: 12, modele: 'portique', sorte: 'fanions', invite: 'Passer sur les ailerons', serrure: ['duel_vu'], ferme: 'Un levier, une rambarde, et de l\'eau derrière. Une pancarte : « Ailerons de combat. À déplier en cas de clients DIFFICILES. »' }, sortie: { x: 0, y: 9, sens: 'ouest', l: 3 } },
    ],
    choses: [
      ...CITRONS.dans('ile'), ...MERS.dans('ile'), chose('affiche', 'panneau', 12, 9, 'Lire l\'affiche'),
      chose('merry', 'merry', 10, 19, 'Regarder le Merry', { l: 6, p: 2, plat: true, acces: { dx: 6, dy: 0 }, si: ['!duel_vu', AVANT] }), chose('galion_entier', 'galion_krieg', 20, 19, 'Regarder le galion', { l: 11, p: 3, plat: true, acces: { dx: -2, dy: 0 }, si: ['krieg_vu', '!duel_vu', AVANT] }),
    ],
    histoire: {
      nom: 'Personne ne repart le ventre vide', bilan: 'Le Baratie flotte toujours. Et quelqu\'un, à bord, sait enfin cuisiner.', etapes: [
        { fin: ['patty_vu'], texte: 'Un cuisinier furieux agite les bras devant la porte du restaurant. C\'est pour toi.', ou: 'patty' }, { fin: ['tablier'], texte: 'Va voir le chef Zeff, en cuisine, au fond de la salle.', ou: 'zeff' }, { fin: ['plats_pris'], texte: 'Première corvée : prends les assiettes au passe-plat.', ou: 'passe_plat' },
        { fin: SERVIS, texte: 'Sers les trois clients de la salle : {n} sur 3.', ou: [['cliente_servie', 'cliente'], ['marin_servi', 'marin'], ['tinte_servie', 'tinte']] }, { fin: ['gin_nourri'], texte: 'Patty vient de jeter quelqu\'un dehors. Va voir sur le pont.', ou: 'gin' }, { fin: ['rocher_su'], texte: 'Le chef a tout vu par le hublot. Il t\'attend en cuisine.', ou: 'zeff' },
        { fin: ['krieg_vu'], texte: 'Patty crie dans la salle. Quelque chose bouche toutes les fenêtres.', ou: 'patty_salle' }, { fin: ['duel_vu'], texte: 'Johnny hurle sur le pont. Quelque chose est arrivé au navire.', ou: 'johnny' }, { fin: ['hommes_battus'], texte: 'Les ailerons sont dépliés. Repousse les hommes de Krieg, à l\'est du pont.', ou: 'hommes' },
        { fin: ['gin_battu'], texte: 'Gin garde le milieu du champ de bataille.', ou: 'gin_duel' }, { fin: ['ile:baratie'], texte: 'Don Krieg est sur son épave. Il veut le restaurant. Il ne l\'aura pas.', ou: 'G1' }, { fin: ['depart'], texte: 'Zeff t\'attend devant la porte, une louche à la main.', ou: 'zeff_pont' },
      ],
    },
    quetes: [
      { cle: 'citrons', nom: 'Le mal des marins', si: ['yosaku_vu'], etapes: [{ fin: CITRONS.faits, texte: 'Trouve trois citrons : {n} sur 3. Sur le pont, en cuisine, chez le chef.', ou: 'yosaku' }, { fin: ['yosaku_sauve'], texte: 'Donne les citrons à Yosaku, sur le pont.', ou: 'yosaku' }], bilan: 'Yosaku a retrouvé ses dents, ses jambes et son appétit.' },
      { cle: 'allblue', nom: 'Un tout petit All Blue', si: ['mers_dites'], etapes: [{ fin: MERS.faits, texte: 'Trouve un poisson de chaque mer : {n} sur 4. Pont, salle, cuisine, cabine du chef.', ou: 'tinte' }, { fin: ['vivier_plein'], texte: 'Verse les quatre poissons dans le vivier de la salle.', ou: 'vivier' }], bilan: 'Quatre mers dans un vivier. Zeff descend les voir tous les soirs.' },
      { cle: 'serveur', nom: 'Un métier d\'avenir', si: ['affiche_lue'], etapes: [{ fin: ['marin_partant'], texte: 'Quelqu\'un, dans la salle, cherche du travail. Il a faim, aussi.', ou: 'marin' }, { fin: ['tablier_pris'], texte: 'Trouve un tablier de serveur dans la cabine du chef.', ou: 'armoire' }, { fin: ['serveur_trouve'], texte: 'Porte le tablier à Battant, dans la salle.', ou: 'marin' }], bilan: 'Le Baratie a un serveur. Il sourit. On le garde.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_BARATIE;
