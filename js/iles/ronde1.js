// Les premieres escales : Bois-Carillon, Orange Town, Port-Lanterne, Salines Blanches, Ilot du Semaphore. Orange Town suit le manga, avec nos paroles ; les autres sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var RONDE1 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });

  const carillon = {
    id: 'carillon', nom: 'Le village de Sirop', sous: 'Fausses alertes aux pirates : 3 652', biome: 'jungle', semis: 'futaie', taille: [36, 25], graine: 21, texte: 'Un village où il ne se passe rien. Tous les matins, un garçon crie que les pirates arrivent.',
    teintes: { soleil: ['#ffeeb0', 2.9, [-4, 8, 3]], brume: ['#a9d3b4', 18, 40], bord: '#f6ffc0' },
    traits: [['terre', 18, 12, 15.5, 9.5], ['terre', 29, 18, 4.6, 3.6, 0.3], ['eau', 17, 23, 4, 4.4], ['mont', 18, 2, 9, 1.8], ['mont', 3, 11, 2, 4], ['mont', 33, 12, 2, 4], ['pre', 9, 8, 6, 4], ['pre', 27, 9, 6, 4], ['pre', 9, 17, 6, 3], ['pre', 26, 17, 7, 3], ['fleurs', 26, 18, 2, 1.4], ['fleurs', 9, 8, 2, 1.6], ['fleurs', 20, 8, 2, 1.2],
      ['sentier', 17, 20, 17, 12], ['sentier', 17, 15, 8, 15, 8, 11], ['sentier', 17, 14, 27, 14, 27, 10], ['enclos', 27, 15, 5, 5, 29], ['bois', 18, 12, 16, 10, 0.3], ['rocaille', 18, 12, 15, 9, 0.05]],
    poses: { D: [17, 21], F: [20, 17], C: [[6, 9], [29, 17]], V: [29, 19], X: [8, 19], J: [10, 12], a: [23, 14] },
    choses: [jeu('fronde', 'fronde', 27, 11, 'Prendre la fronde'), { cle: 'bouteilles', genre: 'chose', fige: true, modele: 'cible_bouteilles', x: 26, y: 7, l: 3, p: 1, invite: 'Regarder les bouteilles' }],
    gens: { copeau: { nom: 'Copeau, charpentière', id: 'v_airain', ou: [25, 11], sens: 1 }, oignon: { nom: 'Oignon, sentinelle', id: 'v_oignon', ou: [11, 16], sens: 1 } },
    epreuve: { genre: 'frappe', nom: 'Trois bouteilles', depart: 'fronde', bravo: 'La troisième bouteille saute de la barrière et retombe debout, sans une égratignure. Copeau applaudit. Oignon tombe assis dans l\'herbe.', puis: [{ gain: { ecus: 40, xp: 30 } }] },
    hote: {
      cle: 'copeau', salut: ['Attention à la sciure ! Je suis Copeau. C\'est moi qui ai monté le navire de mademoiselle Kaya. Monsieur Merry dessinait, et moi, je faisais tenir debout.', 'La fronde ? Elle est à Usopp. Trois bouteilles sur ma barrière, tous les jours, sans jamais en rater une. Il dit qu\'il en touche mille. Là, il ment. Mais trois, je les ai vues.', 'Essaie donc ! Si tu fais pareil, je te donne quelque chose que je garde depuis longtemps.'],
      rappel: ['La fronde est à côté de moi. Trois bouteilles, trois billes. Vise la barrière, pas mes fenêtres.'],
      merci: ['Trois sur trois ! ... Ne le dis pas à Usopp, il voudrait essayer à quatre.', 'Tiens. C\'est mon premier essai de tête de mouton, pour la proue. Monsieur Merry l\'a refusé : « Le sourire est de travers. » Moi, je trouve qu\'il a l\'air content.'], apres: ['Un navire, ça sent quand on l\'aime. Celui de mademoiselle Kaya n\'a jamais quitté la crique. Il s\'ennuie, ça se voit à la peinture.'],
      fete: ['Alors, il est parti ? Avec un vrai équipage ? ... Bon. J\'ai de la sciure dans l\'œil. Dans les deux yeux.'],
    },
    quete: { nom: 'Trois bouteilles', faire: 'Prends la fronde, à l\'est de la plage, et montre-leur.', ou: 'fronde', retour: 'Retourne voir Copeau, à côté de la fronde.', bilan: 'Trois tirs, trois bouteilles, et un mouton qui sourit de travers.' },
    scenes: {
      bouteilles: [{ titre: 'Trois bouteilles', dit: ['Un vieux trait à la craie marque l\'endroit d\'où il tire. Il est très loin. Il recule un peu chaque année.'] }],
      oignon: [
        { si: ['ile:carillon'], dit: ['Tous les matins, à l\'aube, on crie « Les pirates arrivent ! », tous les trois. Pour que le village ne s\'habitue pas au silence.'] }, { si: ['!oignon_vu'], signe: '!', dit: ['Halte ! ... Ne me faites pas de mal. Je suis Oignon. Je surveille la plage. Je me suis enfui deux fois ce matin, mais je suis revenu trois fois.', 'Il y a une page clouée à un piquet, à côté du sentier de gauche. Et un coffre derrière les ronces. Mais il faut une lame. Moi, j\'ai une spatule.'], puis: [{ fait: 'oignon_vu' }, { gain: { planches: 1 } }] },
        { dit: ['Carotte mène l\'enquête, au village. Piment cherche du renfort. Et moi, je surveille. C\'est le poste le plus dangereux : on est tout seul avec ses idées.'] },
      ],
    },
    arrivee: ['Du sable blanc, des buissons, et trois paires d\'yeux dans les buissons. Elles disparaissent une par une.', { qui: 'zoro', texte: 'On nous tire dessus. Avec des billes.' }, { qui: 'pirate_recrue', texte: 'Capitaine ? Les buissons viennent de dire « repliez-vous ».' }],
    titre: 'Le menteur de Sirop', but: 'Arrête l\'équipage du Chat Noir sur la pente nord, et fais tomber Kuro.', fin: 'Le Chat Noir est reparti. Le village n\'a rien vu.', mot: 'Sur la pente, le vent a effacé les traces. C\'est ce qu\'Usopp voulait.',
  };

  const tonneaux = {
    id: 'tonneaux', nom: 'Orange Town, le refuge', sous: 'Interdit de faire du feu : Buggy tire sur la fumée', biome: 'plage', semis: 'palmeraie', taille: [38, 24], graine: 8, sansFumee: true, plus: { F1: { modele: 'lampe_mine' } }, texte: 'Buggy le Clown tient la ville sous son canon. Ses habitants campent au bord de l\'eau.',
    traits: [['terre', 19, 9, 17, 7.6], ['terre', 6.5, 15.5, 5.6, 6.5, 0.4], ['terre', 31, 16, 6, 6], ['eau', 19, 21, 8, 5.4], ['haut', 1, 19, 4, 15, 3.6, 0.6], ['mont', 19, 1.6, 12, 1.4], ['marches', '/', 18, 8, 3], ['pre', 10, 5, 6, 2], ['pre', 29, 5, 6, 2], ['pre', 5, 15, 3, 3], ['fleurs', 30, 5, 2, 1], ['boite', 24, 10, 9, 6, '_'], ['sentier', 19, 17, 19, 9], ['sentier', 19, 12, 8, 12, 6, 17], ['sentier', 19, 5, 9, 5], ['sentier', 19, 5, 30, 5], ['quai', 18, 15, 3, 1], ['enclos', 3, 12, 5, 4, 5], ['bois', 19, 9, 17, 9, 0.12], ['bois', 6, 18, 5, 4, 0.2]],
    poses: { D: [19, 18], F: [22, 13], C: [[8, 19], [5, 14]], S: [5, 15], X: [33, 19], J: [11, 5], a: [14, 9] },
    batiments: [{ cle: 'auberge', modele: 'auberge_tonneau', x: 16, y: 2, l: 5, p: 2, porte: 2, dans: 'auberge' }],
    choses: [{ cle: 'k1', genre: 'chose', modele: 'jeu_fut', x: 26, y: 12, jeu: 'caisse', invite: 'Pousser la Buggy Ball', teinte: '#c2352a' }, { cle: 'k2', genre: 'chose', modele: 'jeu_fut', x: 28, y: 13, jeu: 'caisse', invite: 'Pousser la Buggy Ball', teinte: '#c2352a' }, { cle: 'k3', genre: 'chose', modele: 'jeu_fut', x: 30, y: 12, jeu: 'caisse', invite: 'Pousser la Buggy Ball', teinte: '#c2352a' }, jeu('sifflet', 'jeu_levier', 23, 11, 'Tout remettre en place', { teinte: '#2f7f8f' })],
    gens: { barnabe: { nom: 'Barnabé, patron du Drinker Pub', id: 'v_barnabe', ou: [21, 10], sens: 1 }, bonde: { nom: 'Bonde, apprentie', id: 'v_bonde', ou: [8, 10], sens: 1 } },
    epreuve: { genre: 'caisses', nom: 'Au frais !', cibles: [[27, 10], [29, 10], [31, 10]], bravo: 'La dernière Buggy Ball se cale à l\'ombre, contre les autres. Barnabé respire pour la première fois de la matinée. Tout le monde s\'éloigne sur la pointe des pieds.', puis: [{ gain: { ecus: 45, planches: 2 } }] },
    hote: {
      cle: 'barnabe', salut: ['Chuuut. Pas un mot plus haut que l\'autre. Je suis Barnabé, le patron du Drinker Pub. Enfin, je l\'étais. Un clown dort dans mon lit.', 'Hier, il a visé une cheminée et il a visé trop court. Trois Buggy Balls sont tombées dans le camp, dans leur caisse, sans éclater. Une seule peut raser une rue.', 'Et elles chauffent au soleil, là, sur les planches. Pousse-les à l\'ombre, au fond. Mes gars n\'osent pas. Moi non plus.'],
      rappel: ['Une petite poussée, et elles roulent à l\'ombre. Et surtout, surtout, n\'éternue pas.'], merci: ['Elles sont au frais. Moi aussi, du coup. J\'avais une de ces sueurs.', 'Et tu sais quoi ? La troisième ne pouvait pas éclater. Ces ânes l\'ont remplie de pièces d\'or au lieu de la poudre. Prends-la ! Moi, je ne veux plus rien voir de rond.'], apres: ['Mon pub a un étage, une cave et une terrasse. Trois raisons pour un clown de ne plus jamais partir. J\'aurais dû ouvrir une mercerie.'], fete: ['J\'ai retrouvé mon pub ! Il manque les bouteilles, les chaises et un mur. Mais le comptoir est là. Un pub, c\'est un comptoir avec des amis devant.'],
    },
    quete: { nom: 'Trois boulets au soleil', faire: 'Mets les Buggy Balls à l\'ombre, à l\'est de la cantine.', ou: 'k2', retour: 'Retourne voir Barnabé, devant la cantine.', bilan: 'Le refuge ne sautera pas aujourd\'hui.' },
    scenes: { bonde: [{ si: ['ile:tonneaux'], dit: ['On rentre ! Ma chambre n\'a plus de mur. Je dirai que c\'est un balcon.'] }, { si: ['!bonde_vu'], signe: '!', dit: ['Tu viens de la mer ? Tu n\'as pas de nez rouge ? Montre. Bon. Tu peux passer.', 'Les provisions sont dans l\'enclos, derrière la grille. Barnabé a mangé la clé un soir de disette. Il jure que c\'était une arête.'], puis: [{ fait: 'bonde_vu' }, { gain: { xp: 20 } }] }, { dit: ['Quand le canon tonne, on se couche. Quand il ne tonne pas, on se couche aussi, mais c\'est pour dormir.'] }] },
    arrivee: ['Des tentes, des draps tendus, et des enfants qui jouent sans faire de bruit. Une ville entière s\'est installée au bord de l\'eau.', { qui: 'ace', texte: 'Pas de feu ? Bon. Je vais m\'asseoir sur mes mains.' }, { qui: 'hache', texte: 'Un canon qui tire sur des maisons vides. Quel travail bâclé.' }],
    titre: 'La ville sans habitants', but: 'Traverse le Drinker Pub, monte sur la terrasse et fais tomber Buggy.', fin: 'Buggy s\'est envolé. Orange Town rouvre ses volets.', mot: 'Vieille règle du port : on ne parle jamais de nez devant un homme qui a un canon.',
  };

  // Loguetown : les six cordes a linge d'Honorine, en bas et en haut des marches.
  const CORDES = [[14, 18], [6, 12], [5, 7], [16, 6], [32, 7], [24, 18]];
  const lanterne = {
    id: 'lanterne', nom: 'Loguetown', sous: 'La ville du début, la ville de la fin', biome: 'port', semis: 'ruelles', taille: [38, 25], graine: 33, texte: 'Le dernier port avant Grand Line. Un roi y est né, un roi y est mort. Un seul homme y fait la loi, et il fume.',
    teintes: { sols: { nu: ['dalle', ['#7c7468', '#9a9284', '#bab2a2', '#dad2c2']], herbe: ['herbe', ['#4a6638', '#688848', '#8cac5c', '#b4cc84']], terre: ['dalle', ['#8a7260', '#a88e78', '#c6ac94', '#e2ccb4']], dalle: ['planche', ['#5f4432', '#866244', '#ae845e', '#d0a880']], crete: ['roche', ['#4c4a50', '#6a686c', '#8c8a8a', '#b0aea8']] }, soleil: ['#ffeccc', 2.7, [-4, 9, 4]], ciel: ['#dfe6f0', '#8a7868', 1.6], voute: ['#3a6a9c', '#7ca4c0', '#bccdd0', '#f0dcc0'], loin: '#8a9cb0', brume: ['#c4d0d8', 24, 54], eau: ['#1c4a70', '#33749c', '#a0ccd8', '#f6ffff'], bord: '#f4ead0', etoiles: false, nuages: ['#e4e2e0', '#c0c0c8', '#8c90a0'], astre: ['#fff0d0', 0.3, 0.6, 5] },
    traits: [['boite', 3, 3, 32, 17], ['boite', 15, 13, 8, 7, '~'], ['mont', 19, 1, 0.1, 0.1], ['boite', 3, 3, 32, 1, '^'], ['palier', 1, 3, 3, 32, 6], ['marches', '/', 9, 9, 2], ['marches', '/', 27, 9, 2], ['quai', 13, 11, 12, 2], ['quai', 13, 13, 2, 6], ['quai', 23, 13, 2, 6], ['sentier', 4, 12, 13, 12], ['sentier', 25, 12, 33, 12], ['sentier', 9, 8, 9, 6, 28, 6, 28, 8], ['sentier', 28, 6, 30, 6, 30, 5], ['sentier', 9, 10, 9, 12], ['sentier', 28, 10, 28, 12], ['quai', 18, 13, 1, 3], ['enclos', 29, 14, 5, 5, 31], ['rocaille', 26, 16, 2, 2, 0.3]],
    poses: { D: [18, 16], F: [11, 16], C: [[5, 5], [31, 16]], S: [31, 18], X: [4, 18], J: [21, 5], a: [15, 6], b: [6, 11], 1: [10, 18] },
    batiments: [
      { cle: 'boutique', modele: 'logis', sorte: 'logue', teinte: 1, taille: 2, type: 'marteau', x: 11, y: 4, l: 4, p: 2, porte: 1, dans: 'armurerie' }, { cle: 'taverne', modele: 'logis', sorte: 'logue', teinte: 2, taille: 2, type: 'chope', x: 23, y: 4, l: 4, p: 2, porte: 2, dans: 'pub' },
      { cle: 'poissonnerie', modele: 'logis', sorte: 'logue', teinte: 0, type: 'poisson', x: 17, y: 7, l: 4, p: 2, porte: 1, ferme: 'Volets baissés. Une ardoise : « Le thon ne rentrait plus par la porte. Vente dehors. »' }, { cle: 'glacier', modele: 'logis', sorte: 'logue', teinte: 1, type: 'goutte', x: 4, y: 15, l: 4, p: 2, porte: 1, ferme: '« Glacier. On sert dehors. À l\'intérieur, il fait trop chaud pour elles. »' },
    ],
    choses: [jeu('corde', 'jeu_fanion', 15, 11, 'Décrocher le premier drap', { teinte: '#f4f0e4' }), ...CORDES.map(([x, y], i) => ({ cle: 'drap' + (i + 1), genre: 'chose', modele: 'jeu_fanion', x, y, plat: true, jeu: 'borne', invite: 'Regarder la corde à linge', teinte: ['#e8e4d8', '#7ab0d0', '#e08a7a'][i % 3] }))],
    gens: { honorine: { nom: 'Honorine, lavandière', id: 'v_honorine', ou: [16, 12], sens: 1 } },
    epreuve: { genre: 'course', nom: 'Le linge avant l\'averse', depart: 'corde', bravo: 'Tu arrives avec un drap sur la tête, deux taies aux bras et une chaussette entre les dents. La première vraie goutte tombe juste derrière toi.', puis: [{ gain: { ecus: 90, xp: 60 } }] },
    hote: {
      cle: 'honorine', salut: ['Toi, tu as des jambes ! Moi, j\'ai eu des jambes, autrefois. Regarde ce ciel. Il est bleu, hein ? Eh bien, il ment.', 'Mon genou n\'a jamais tort. Il va tomber des seaux. Et j\'ai la moitié des draps de la ville qui sèchent, sur les quais et en haut des marches.', 'Rentre-les avant la première goutte ! Tout est attaché à la corde blanche, à côté de moi. Tire dessus, et tout vient.'],
      rappel: ['La corde blanche, à côté de moi. Un bon coup sec. Et ne marche pas DESSUS.'],
      merci: ['Secs ! Tous secs ! Même les caleçons du capitaine Smoker, et il en a beaucoup, à cause des cigares.', 'Tiens, prends mon vieux tonneau à lessive. Il a tenu quarante ans. On peut taper dessus, monter dessus, tout poser dessus. Même un pied. Même une promesse.'],
      apres: ['J\'avais vingt ans de moins, le jour où ils ont tué le Roi. Il faisait gris, comme là. J\'ai rentré mon linge. Et puis je me suis dit que quelque chose venait de commencer. Je ne savais pas quoi.'], fete: ['La foudre ! Sur l\'échafaud ! En plein sur la lame ! Et toi, tu RIAIS ! J\'en ai lâché mes pinces.'],
    },
    quete: { nom: 'Le linge avant l\'averse', faire: 'Rentre le linge avant la pluie : tout est attaché à la corde blanche.', ou: 'corde', retour: 'Reparle à Honorine, sur le quai.', bilan: 'Tout Loguetown dormira dans des draps secs. Même Smoker.' },
    scenes: {},
    arrivee: ['Une grande ville grise et claire, des toits serrés, des mâts partout. Et tout le monde regarde le même endroit, un peu, sans le dire : le haut de la ville.', { qui: 'nami', texte: 'La pression baisse. Ce soir, il y aura un orage énorme. Il nous poussera droit sur l\'entrée de Grand Line, ou droit au fond. On a une après-midi pour faire les courses.' }, { qui: 'zoro', texte: 'Il me faut des sabres.' }, { qui: 'prince', texte: 'Il me faut un poisson plus grand que mes problèmes.' }, { qui: 'usopp', texte: 'Il me faut du courage. Ça se vend au poids ?' }],
    titre: 'Là où tout a commencé', but: 'Tiens tête à Smoker, sur le vieux quai.', fin: 'Pour la première fois, un pirate est ressorti de Loguetown.', mot: 'J\'ai demandé au plus grand homme du monde si le trésor existait. Il a ri. J\'étais mousse. J\'ai pleuré comme un veau, ce jour-là, sur cette place. Je ne pleure plus. Je cherche. S.',
  };

  // Cocoyashi, archipel Konomi : le verger de Bell-mere, sa maison sur la butte, et une tombe qui regarde la mer. Tout au bout, Arlong Park.
  const verger = [[7, 4], [9, 4], [11, 4], [13, 4], [15, 4], [17, 4], [7, 6], [17, 6], [7, 8], [17, 8], [7, 10], [17, 10], [7, 12], [8, 12], [9, 12], [10, 12], [14, 12], [15, 12], [16, 12], [17, 12], [9, 8], [10, 8], [14, 8], [15, 8], [12, 6]];
  const semaphore = {
    id: 'semaphore', nom: 'Le verger de Bell-mère', sous: 'Ici, les mandarines poussent sans demander la permission', biome: 'plage', semis: 'palmeraie', taille: [38, 25], graine: 31, texte: 'Un archipel de vergers et de villages blancs. Les gens y baissent la voix, et regardent vers l\'est.',
    teintes: { sols: { herbe: ['herbe', ['#4a7a34', '#6a9a40', '#90b850', '#bcd878']], terre: ['terre', ['#8a6440', '#aa8054', '#c89e6c', '#e4c08c']], dalle: ['dalle', ['#8c8474', '#aaa290', '#c6beaa', '#e0d8c4']] }, soleil: ['#fff0c0', 3, [-4, 8, 3]], ciel: ['#cfe8ff', '#a08c60', 1.6], voute: ['#3a86cc', '#7cbce4', '#c0e2ee', '#fdf0cc'], loin: '#8fbcd0', brume: ['#cfe8ee', 22, 50], eau: ['#1a6ba4', '#2f9ac8', '#a4e4ec', '#ffffff'], bord: '#fff4c8', etoiles: false, nuages: ['#ffffff', '#e8f2f4', '#c4dce4'], astre: ['#fff6d0', 0.3, 0.7, 6] },
    traits: [['terre', 20, 11, 16, 8.6, 0.25], ['terre', 4.5, 15.5, 4.2, 3.6, 0.25], ['terre', 34, 13, 4, 3.4, 0.2], ['boite', 6, 3, 13, 12], ['mont', 25, 2, 9, 1.4], ['pre', 12, 8, 6, 5], ['pre', 25, 8, 6, 4], ['pre', 4, 15, 3, 2.4], ['fleurs', 3, 14, 2, 1.2], ['fleurs', 28, 6, 2, 1.2], ['boite', 8, 5, 9, 7, ','], ['quai', 18, 18, 6, 3], ['sentier', 19, 19, 19, 15], ['sentier', 12, 14, 34, 14], ['sentier', 24, 14, 24, 9], ['sentier', 12, 14, 12, 12], ['sentier', 12, 15, 4, 16], ['enclos', 29, 5, 5, 5, 31], ['bois', 28, 15, 7, 4, 0.16]],
    poses: { D: [19, 20], F: [22, 16], C: [[31, 7], [8, 16]], V: [31, 9], X: [27, 18], J: [16, 16], a: [29, 11] },
    choses: [jeu('panier', 'panier_mandarines', 12, 7, 'Prendre le panier')],
    meubles: [...verger.map(([x, y], i) => ({ meuble: 'mandarinier', x, y, l: 1, voile: true, ...(i % 7 === 3 ? { teinte: 1 } : {}) })), { meuble: 'mandarinier', x: 20, y: 8 }, { meuble: 'mandarinier', x: 28, y: 7 }, { meuble: 'puits', x: 21, y: 12 }, { meuble: 'etendoir', x: 26, y: 10, l: 2 }],
    gens: { nako: { nom: 'Docteur Nako', id: 'v_archibald', ou: [14, 15], sens: -1 } },
    epreuve: { genre: 'guet', nom: 'Le panier du docteur', but: 'panier', bravo: 'Tu ressors du verger avec douze mandarines et une feuille dans les cheveux. Derrière toi, un homme-poisson compte les arbres. Il n\'a pas compté le panier.', puis: [{ gain: { ecus: 75, xp: 50 } }] },
    hote: {
      cle: 'nako', salut: ['Chut ! Baisse la tête. Je suis Nako, le docteur. Tu vois ce panier, au milieu du verger ? Douze mandarines. C\'est pour mes malades de Gosa.', 'Seulement, les hommes d\'Arlong surveillent les arbres. Ils ne mangent même pas de fruits ! Ils les comptent. C\'est leur façon d\'être méchants.', 'À cette heure-ci, ils font la sieste. C\'est le moment.'],
      rappel: ['Le panier est au milieu du verger. Moi, j\'ai essayé trois fois. J\'ai soixante-douze ans et une lombalgie. À toi.'],
      merci: ['Douze ! Il y en a bien douze ! ... Tu sais, Bell-mère disait qu\'une mandarine, ça guérit un quart de tout. Le reste, c\'est le sommeil.', 'Tiens, trois jeunes plants, avec leur terre. Ils viennent de ses arbres. Mets-les sur ton pont, au soleil. Ils n\'ont jamais vu la mer de près.'],
      apres: ['Huit ans que je recouds des gens qui disent être tombés dans l\'escalier. Il n\'y a pas UN escalier, dans ce village.'], fete: ['Personne n\'est tombé dans l\'escalier, cette nuit. Personne. J\'ai dormi jusqu\'à midi.'],
    },
    quete: { nom: 'Le panier du docteur', faire: 'Reprends le panier, au milieu du verger.', ou: 'panier', retour: 'Rapporte les mandarines au docteur Nako, devant le verger.', bilan: 'Les malades de Gosa ont mangé douze mandarines. Ça guérit un quart de tout.' },
    scenes: {},
    arrivee: ['Une plage, des collines vertes, et une odeur de mandarine si forte qu\'on dirait qu\'elle a été repeinte ce matin. Pas un bruit. Même les mouettes chuchotent.', { qui: 'prince', texte: 'Des mandarines, de l\'air pur... et personne pour sourire. Il y a quelque chose de pourri, ici, et ce n\'est pas un fruit.' }, { qui: 'pirate_recrue', texte: 'Capitaine, il y a une TOUR, là-bas. Avec des dents. Les tours n\'ont pas de dents, d\'habitude.' }],
    titre: 'Cent millions', but: 'Va chercher Arlong dans sa tour, au bout de l\'île.', fin: 'Arlong Park n\'existe plus. Vingt villages ont rouvert leurs volets.', mot: 'Aujourd\'hui, la petite a dessiné notre île de mémoire. Il ne manque pas une crique. Je lui ai dit qu\'elle était géniale. Je ne lui ai pas dit que je n\'avais plus un sou. B.',
  };

  // Le restaurant flottant : un pont de planches sur la mer, un poisson en guise de proue, et rien d'autre a l'horizon.
  const baratie = {
    id: 'baratie', nom: 'Le Baratie', sous: 'Restaurant de la mer. On y nourrit tout le monde', biome: 'port', semis: 'ruelles', taille: [36, 24], graine: 44, plus: { F1: { modele: 'lampe_mine' } }, texte: 'Un restaurant à tête de poisson, posé sur la mer. On y sert tout le monde, même les pirates.',
    teintes: { sols: { nu: ['planche', ['#8a7048', '#b0966a', '#cfb888', '#e6d6aa']], herbe: ['planche', ['#8a7048', '#b0966a', '#cfb888', '#e6d6aa']], terre: ['planche', ['#8a7048', '#b0966a', '#cfb888', '#e6d6aa']], dalle: ['planche', ['#8a7048', '#b0966a', '#cfb888', '#e6d6aa']], crete: ['roche', ['#4b5058', '#6a7079', '#8b9297', '#adb3b1']] }, soleil: ['#fff2cc', 3, [-4, 9, 4]], ciel: ['#d4ecff', '#a08a70', 1.7], voute: ['#3a8ad0', '#7fc0e8', '#c4e6f2', '#fdf2d4'], loin: '#8fc4dc', brume: ['#cfeaf2', 24, 54], eau: ['#1a62a0', '#2f92c4', '#a4e0ec', '#ffffff'], air: ['#ffffff', 'poussiere', 14], bord: '#fff4d0', etoiles: false, nuages: ['#ffffff', '#e6f2f6', '#c2dce8'], astre: ['#fff6d8', 0.3, 0.75, 6] },
    traits: [['quai', 10, 4, 12, 1], ['quai', 9, 5, 16, 1], ['quai', 7, 6, 20, 2], ['quai', 6, 8, 22, 5], ['quai', 7, 13, 20, 2], ['quai', 8, 15, 18, 1], ['quai', 11, 16, 12, 1], ['quai', 16, 17, 3, 4]], // un ovale, comme les deux ailerons deplies autour du navire
    poses: { D: [17, 21], F: [23, 15], C: [[7, 7], [26, 9]], X: [9, 15], J: [22, 9], a: [24, 13] },
    choses: [
      jeu('t_huitres', 'table_dressee', 9, 10, 'Servir les huîtres', { teinte: 0 }), jeu('t_soupe', 'table_dressee', 13, 13, 'Servir la soupe', { teinte: 1 }), jeu('t_thon', 'table_dressee', 21, 14, 'Servir le thon', { teinte: 2 }), jeu('t_gateau', 'table_dressee', 24, 10, 'Servir le gâteau', { teinte: 3 }),
      { cle: 'tete', genre: 'chose', fige: true, plat: true, modele: 'tete_poisson', x: 28, y: 8, l: 5, p: 4, invite: 'Regarder le poisson', acces: { dx: -1, dy: 2 } },
    ],
    meubles: [{ meuble: 'ailerons_baratie', x: 11, y: 4, l: 12, plat: true }, { meuble: 'poupe_baratie', x: 3, y: 9, l: 3, p: 2, noye: true }, { meuble: 'lampadaire', x: 11, y: 11 }, { meuble: 'lampadaire', x: 21, y: 11 }, { meuble: 'tonneau', x: 6, y: 8 }, { meuble: 'caisses', x: 26, y: 7 }, { meuble: 'tonneau', x: 10, y: 8 }],
    gens: { carne: { nom: 'Carne, cuisinier', id: 'v_carne', ou: [19, 11], sens: -1 } },
    epreuve: { genre: 'ordre', nom: 'Le coup de feu', suite: ['t_huitres', 't_soupe', 't_thon', 't_gateau'], bravo: 'La terrasse entière repose sa fourchette en même temps. Un silence. Puis un rot, très long, très poli. Carne en a les larmes aux yeux.', puis: [{ gain: { ecus: 60, xp: 40 } }] },
    hote: {
      cle: 'carne', salut: ['Tu as deux bras ? Deux jambes ? PARFAIT, tu travailles ici. Moi, c\'est Carne. Les serveurs sont partis. Tous. La terrasse attend depuis midi.', 'C\'est pourtant simple. Des huîtres, de la soupe, du thon, et un gâteau à la FIN.', 'Si tu sers le gâteau en premier, je rends mon tablier. Je l\'ai déjà rendu quatre fois cette semaine.'],
      rappel: ['Les plats sont prêts. La terrasse a faim. Et toi, tu es encore devant moi.'],
      merci: ['Ils ont mangé dans l\'ordre ! Ils ont dit MERCI ! ... Excuse-moi. J\'ai une poussière. Une poussière de poivre.', 'Prends cette soupière, elle est ébréchée mais elle est généreuse. Pose-la dans ta cuisine : on se remet mieux d\'une bagarre avec quelque chose de chaud.'],
      apres: ['Patty dit que sa sauce est meilleure que la mienne. Patty dit aussi que le sel est une épice. Je te laisse juge.'], fete: ['Le chef a souri. Une demi-seconde, de profil. On l\'a noté sur le mur, avec la date.'],
    },
    quete: { nom: 'Le coup de feu', faire: 'Sers la terrasse : les plats t\'attendent.', ou: 't_huitres', retour: 'Retourne voir Carne, au milieu du pont.', bilan: 'La terrasse est servie. Et dans l\'ordre.' },
    scenes: { tete: [{ titre: 'Le poisson', dit: ['Une gueule grande ouverte, deux grosses lèvres orange et, au fond, trois canons. Les mouettes n\'osent pas s\'y poser. Les clients, si : c\'est la meilleure table.'] }] },
    arrivee: ['Un poisson grand comme une rue, avec trois étages, des voiles rayées et une odeur de beurre. Dans le toit, trois planches bouchent un trou. Elles sont neuves de ce matin.', { qui: 'luffy', texte: 'J\'ai FAIM. Je disais ça avant, mais là, c\'est vrai.' }, { qui: 'pirate_recrue', texte: 'Capitaine, ils ont des serviettes en TISSU. On sait s\'en servir ?' }],
    titre: 'Personne ne repart le ventre vide', but: 'Empêche Don Krieg de prendre le restaurant.', fin: 'Le Baratie flotte toujours. On ouvre à midi.', mot: 'On m\'a demandé si le client a toujours raison. J\'ai répondu : « Le client a toujours FAIM. C\'est différent. » Z.',
  };

  return [carillon, tonneaux, lanterne, semaphore, baratie];
})();
if (typeof module !== 'undefined') module.exports = RONDE1;
