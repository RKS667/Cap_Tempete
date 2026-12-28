// La Ronde, suite : les Veilleurs. Lieux, habitants et histoires originaux.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var RONDE2 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- deux ilots, un gardien sur chacun, une table entre les deux ----------------------------------------------
  const veilleurs = {
    id: 'veilleurs', nom: 'Îlot des Veilleurs', sous: 'Une table mise pour deux, jamais en même temps', biome: 'ruines', semis: 'veille', taille: [46, 24], graine: 17, texte: 'Un phare sans lampe, une table mise pour deux, et des pillards qui ne savent pas cuisiner.',
    teintes: { sols: { herbe: ['herbe', ['#3c5a48', '#527357', '#728e64', '#9aab78', '#c6c98f']], nu: ['terre', ['#6a6a5e', '#858472', '#a09d87', '#bfb99e']], terre: ['terre', ['#84735c', '#9d8b70', '#b7a487', '#d0bfa0']], dalle: ['dalle', ['#5c6660', '#7b867c', '#9ea795', '#c6cab4']], crete: ['roche', ['#46524c', '#606d62', '#80897a', '#a6aa95']] }, soleil: ['#ffd0a0', 2.4, [-7, 5, 1.5]], ciel: ['#a8a6d8', '#76684e', 1.45], voute: ['#3c3f78', '#7a6a9a', '#d8958c', '#ffd9a0'], loin: '#7c7298', brume: ['#d2a89c', 20, 44], eau: ['#2c3c68', '#4c6590', '#e2ac98', '#fff0d4'], air: ['#ffe2a0', 'poussiere', 50] },
    traits: [['terre', 8.6, 11, 6.8, 7.8, 0.3], ['terre', 37.4, 11, 6.8, 7.8, 0.3], ['terre', 23, 10, 4.7, 6.4, 0.2], ['mont', 8.6, 4, 5, 1.4], ['mont', 37.4, 4, 5, 1.4], ['mont', 23, 3.8, 3.4, 0.9], ['pre', 9, 10, 5, 4], ['pre', 37, 10, 5, 4], ['fleurs', 37, 13, 3, 2], ['boite', 20, 10, 7, 4, '_'], ['quai', 22, 16, 3, 3], ['enclos', 3, 9, 5, 4, 5], ['enclos', 38, 6, 5, 4, 40], ['sentier', 23, 15, 23, 9], ['sentier', 20, 12, 7, 12, 6, 14, 5, 14, 5, 12], ['sentier', 26, 12, 40, 12, 40, 9], ['bois', 9, 11, 7, 7, 0.14], ['bois', 37, 11, 7, 7, 0.14], ['rocaille', 23, 11, 20, 8, 0.05]],
    poses: { D: [23, 19], B: [41, 14], G: [39, 14], F: [25, 14], C: [[5, 10], [40, 7], [9, 17]], S: [5, 12], V: [40, 9], X: [35, 17], J: [21, 9], a: [11, 12], b: [34, 12] },
    batiments: [{ cle: 'phare', modele: 'phare_eteint', x: 21, y: 6, l: 5, p: 2, porte: 2, dans: 'cuisine', si: ['registre_lu'], ferme: 'Fermé à clé. Les marches sont balayées de frais. Quelqu\'un a laissé un mot : « Clé : au bureau, à Nulle-Part. Prenez un numéro. »' }],
    choses: [repere('guetteur_soir', 'veilleur_pierre', 11, 7, 2, 1, 'Regarder le guetteur', { sens: -1 }), repere('guetteur_matin', 'veilleur_pierre', 33, 7, 2, 1, 'Regarder le guetteur', { sens: 1 }), { cle: 'table', genre: 'chose', fige: true, modele: 'table_deux', x: 21, y: 13, l: 2, p: 1, invite: 'Regarder la table' }],
    gens: { matinal: { nom: 'Matinal, gardien du jour', id: 'v_matinal', ou: [36, 10], sens: -1 }, vesperale: { nom: 'Vespérale, gardienne de nuit', id: 'v_vesperale', ou: [9, 10], sens: 1 } },
    epreuve: { genre: 'recit', nom: 'La table pour deux', bravo: 'Ils dînent ensemble, pour la première fois.', puis: [] },
    hote: {
      cle: 'matinal', salut: ['Bonjour ! Le jour, c\'est moi. La nuit, c\'est elle, là-bas, sur l\'autre îlot. On garde le phare à tour de rôle depuis que les deux premières sont parties.', 'On ne se croise jamais. On se laisse des mots sur la table. Hier, elle a écrit : « Ta soupe est trop salée. » TROP SALÉE.', 'Va lui dire que sa vaisselle à elle, elle la fait avec les pieds. Mot pour mot. J\'attends ici.'],
      rappel: ['Alors ? Tu lui as dit ? Elle est sur l\'îlot de l\'ouest. Avec les pieds, hein. Insiste sur les pieds.'], merci: ['On a mangé à l\'heure où il ne fait ni jour ni nuit. Elle a repris DEUX fois de la soupe. Trop salée, qu\'elle disait. Deux fois !', 'Tiens. C\'est l\'œil d\'un des guetteurs de pierre, il est tombé la semaine où on s\'est fâchés. Il voit encore très bien. Mets-le à la proue.'],
      apres: ['Ce soir, c\'est elle qui cuisine. J\'ai peur. J\'ai hâte.'], fete: ['Les pillards sont partis ! Ils ne savaient pas cuisiner. Ils mettaient le sel APRÈS.'],
    },
    quete: { nom: 'La table pour deux', faire: 'Porte la réponse de Matinal à Vespérale, sur l\'îlot de l\'ouest. Choisis bien tes mots.', ou: 'vesperale', retour: 'Va retrouver Matinal, sur l\'îlot de l\'est.', bilan: 'Sur la table, il n\'y a plus de mots. Il y a deux bols vides.' },
    scenes: {
      vesperale: [
        { si: ['epreuve'], dit: ['Il ronfle, tu sais. Trente ans de tours de garde, et personne ne m\'avait prévenue.', 'Sa soupe ? Trop salée. J\'en ai repris parce que j\'avais froid.'] },
        { si: ['mot_porte'], signe: '?', dit: ['Il a dit ça, lui ? Que je travaille bien ?', '... Dis-lui que sa soupe est trop salée. ET que je finis le bol. Tous les soirs.'], choix: [{ nom: 'Dire à Matinal : « Elle finit son bol. »', dit: ['Tu traverses les deux ponts. Matinal ouvre la bouche, la referme, et va chercher une deuxième chaise.', 'Ce soir-là, ils s\'assoient en même temps. Personne n\'écrit rien. Le phare n\'a pas de lampe, mais on jurerait qu\'il éclaire.'], puis: [{ fait: 'epreuve' }, { gain: { ecus: 60, xp: 45 } }, { son: 'soin' }] }, { nom: 'Dire à Matinal : « Trop salée. »', si: ['!faux_salee'], dit: ['Tu traverses, tu répètes. Matinal devient rouge. Tu retraverses. On n\'avance pas, et tu as mal aux pieds.'], puis: [{ fait: 'faux_salee' }] }] },
        { si: ['hote_vu'], signe: '!', dit: ['Parle bas, le jour me fatigue. C\'est lui qui t\'envoie ? Qu\'est-ce qu\'il a dit, cette fois ?'], choix: [{ nom: '« Tu laves tout avec les pieds. »', si: ['!faux_pieds'], dit: ['AVEC LES... Retourne lui dire que ses cheveux aussi. Je me comprends.', 'Elle te claque un volet au nez. Il n\'y a pas de fenêtre. Elle a apporté le volet exprès.'], puis: [{ fait: 'faux_pieds' }] }, { nom: '« Il regarde si tu as bien dormi. »', dit: ['... Il regarde si j\'ai dormi ?', 'Il déplace ma couverture, le matin. Je croyais que c\'était le vent.'], puis: [{ fait: 'mot_porte' }] }] },
        { dit: ['Chut. Je suis de nuit. Si tu cherches quelqu\'un qui parle fort, c\'est sur l\'autre îlot.'] },
      ],
      table: [{ si: ['epreuve'], dit: ['Deux bols vides, deux cuillères croisées. Le tas de petits mots a servi à allumer le feu.'] }, { dit: ['Une table, deux bols, et une pile de petits mots. « Trop salée. » « Trop froide. » « Trop bruyant. » « Bonne nuit quand même. »'] }],
      guetteur_soir: [{ dit: ['Un géant de pierre, assis, qui regarde vers l\'ouest. Il n\'a qu\'un œil, mais il s\'en sert.'] }], guetteur_matin: [{ si: ['merci'], dit: ['Il regardait vers l\'est. Maintenant, il fait confiance à l\'autre.'] }, { dit: ['Un géant de pierre, assis, qui regarde vers l\'est. Son œil unique est fendu, prêt à tomber.'] }],
    },
    arrivee: ['Cette île n\'était pas sur la carte hier. Un phare sans lampe, deux îlots, et une odeur de soupe brûlée.', { qui: 'prince', texte: 'Des pillards qui font cuire du riz dans un casque. Laissez-moi passer en premier. C\'est une question de principes.' }, { qui: 'smoker', texte: 'Ce feu fume mal. Et je m\'y connais.' }],
    titre: 'Les pillards sans goût', but: 'Chasse Foxy et ses pillards, qui campent au sud de l\'îlot de l\'est.', fin: 'Au fond d\'un sac de pillard : une vieille casserole, jamais récurée. Mahaut va en faire une histoire.', mot: 'À celle qui trouvera ceci : la soupe est au chaud, la carte est à sa place, et je ne m\'excuse pas pour le sel.',
  };

  return [veilleurs];
})();
if (typeof module !== 'undefined') module.exports = RONDE2;
