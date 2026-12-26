// Le capitaine seul : Amazon Lily, l'ile des guerrieres, Impel Down, la prison sous la mer, et Marineford, la guerre. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE6 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- une jungle, une patte d'ours creusee dedans, et une montagne qui a des yeux ---------------------------------------------
  const treille = {
    id: 'treille', nom: 'Amazon Lily', sous: 'Une jungle, une montagne creuse, et pas un seul bateau', biome: 'jungle', semis: 'kuja', taille: [44, 34], graine: 23, texte: 'L\'île des Kuja, au milieu d\'une mer sans vent. On y naît guerrière. Personne du dehors n\'y vit longtemps.',
    teintes: {
      sols: { nu: ['terre', ['#7c6440', '#9c8050', '#bca068', '#dcc48c']], herbe: ['herbe', ['#2c6c34', '#40883c', '#60a848', '#90c85c', '#c4e484']], terre: ['terre', ['#8c6440', '#ac8050', '#cca068', '#e8c48c']], dalle: ['dalle', ['#8c7058', '#a88c70', '#c4a88c', '#e0c8a8']], crete: ['roche', ['#5c5444', '#7c7058', '#a09070', '#c8b890']] },
      soleil: ['#fff0c8', 3, [-4, 9, 3]], ciel: ['#d0ecf4', '#5c7844', 1.6], voute: ['#2888c8', '#5cb0e0', '#a8dcf0', '#f0fcf8'], loin: '#8cc4c0', brume: ['#c0e4d8', 30, 66], eau: ['#107090', '#2498b0', '#68ccd0', '#e8fff8'], bord: '#e0fcf0', air: ['#f8fce0', 'poussiere', 80],
    },
    traits: [
      ['terre', 22, 15.6, 19, 12.4, 0.28], ['mont', 22, 3, 15, 2.8], ['boite', 17, 6, 11, 3, '_'], ['pre', 22, 17, 16, 9], ['quai', 21, 27, 3, 5], ['sentier', 22, 27, 22, 8], ['sentier', 22, 18, 12, 17], ['sentier', 22, 20, 30, 21], ['boite', 8, 15, 7, 5, '.'],
      ['enclos', 33, 11, 6, 5, 36], ['bois', 11, 10, 6, 3.4, 0.26], ['bois', 30, 10, 4, 3, 0.24], ['bois', 11, 24, 6, 2.4, 0.24], ['bois', 35, 23, 5, 3, 0.24], ['rocaille', 22, 15, 17, 10, 0.02],
    ],
    poses: { D: [22, 31], F: [26, 25], C: [[35, 13], [6, 18]], R: [36, 15], X: [15, 22], J: [28, 8], a: [28, 14] },
    choses: [
      jeu('arc_serpent', 'arc_serpent', 30, 20, 'Tendre l\'arc'), { cle: 'cible_kuja', genre: 'chose', modele: 'cible_kuja', x: 35, y: 20, decor: true, invite: '' }, { cle: 'patte', genre: 'chose', modele: 'cratere_patte', scene: 'patte', x: 9, y: 15, l: 5, p: 4, plat: true, invite: 'Regarder la patte' },
    ],
    meubles: [{ meuble: 'champignon_geant', x: 16, y: 13 }, { meuble: 'champignon_geant', x: 6, y: 14, teinte: 1 }, { meuble: 'champignon_geant', x: 27, y: 23, teinte: 2 }],
    gens: { petite_archere: { nom: 'Une toute petite Kuja', id: 'v_kuja_petite', ou: [29, 18], sens: -1 } },
    epreuve: { genre: 'frappe', nom: 'Le serpent qui éternue', depart: 'arc_serpent', coups: 5, tour: 1800, cible: [0.3, 0.74, 0.46, 0.16, 0.62], marge: 0.115, timbre: 'metal', signal: 'Le serpent se tend. Il plisse le nez. Lâche la corde quand l\'aiguille passe dans l\'or, juste avant qu\'il éternue.', bravo: 'La cinquième flèche se plante dans la quatrième. Le serpent regarde la cible, regarde la corde, et se décide enfin : « ATCHOUM. » La cible tombe.', puis: [{ gain: { ecus: 190, xp: 170 } }] },
    hote: {
      cle: 'petite_archere', salut: ['Pas un geste ! Je suis une guerrière KUJA ! J\'ai six ans ! ... Tu viens du dehors ? Du VRAI dehors ? Celui après la mer ?', 'Ici, chacune a son serpent. Il fait l\'arc, l\'épée, la ceinture. Le mien s\'appelle Pipo. Il est enrhumé. Dès que je tends la corde, il éternue, et la flèche part dans l\'eau.', 'Dans trois jours, c\'est mon premier tournoi. Montre-moi comment on fait. Cinq flèches dans la cible. Il faut lâcher AVANT l\'éternuement. Je regarde, et je ne dirai à personne que tu es là.'],
      rappel: ['Il plisse le nez quand ça vient. Ne le regarde pas dans les yeux, ça le fait rire, et c\'est encore pire.'],
      merci: ['CINQ ! Et la dernière dans l\'AUTRE ! Pipo, tu as vu ? Tu n\'es pas enrhumé, tu es impatient !', 'Tiens. C\'est une écaille de sa première mue. Grand-mère Nyon dit que personne n\'ose tricher sur les prix devant ça. Accroche-la à ton bateau. Enfin... quand tu en auras un.'],
      apres: ['Le dehors, c\'est vrai qu\'il y a de l\'eau qui tombe toute blanche ? Et des gens qui ne savent pas se battre ? Et ils font comment, pour être beaux ?'],
      fete: ['Je suis arrivée deuxième au tournoi ! La première avait neuf ans et un python ! L\'Impératrice m\'a regardée. Elle m\'a REGARDÉE ! Pipo s\'est évanoui !'],
    },
    quete: { nom: 'Le serpent qui éternue', faire: 'Tends l\'arc de la petite Kuja, et lâche avant l\'éternuement. Cinq flèches.', ou: 'arc_serpent', retour: 'Montre la cible à la petite Kuja.', bilan: 'Cinq flèches, un éternuement, et une petite championne.' },
    scenes: {
      patte: [{ titre: 'Une patte d\'ours', dit: ['Une empreinte, grande comme une maison, creusée d\'un coup dans la jungle. Cinq coussinets. Tu étais au milieu. La mousse n\'a même pas été froissée. On t\'a posé là. On ne t\'a pas jeté.'] }],
    },
    arrivee: ['Pas de vent. Pas de voile. Rien que des feuilles grandes comme des portes, et un millier d\'yeux dedans. Au nord, une montagne a la forme d\'un crâne, et quelqu\'un y a allumé des lampes.'],
    titre: 'L\'Impératrice', but: 'Reste debout devant Boa Hancock.', fin: 'Elle baisse le bras. Personne, sur cette île, ne l\'avait jamais vue baisser le bras.', mot: 'Je n\'ai pas pu accoster. Une flèche par clou, sur toute la longueur de ma barque. Elles visent très bien. J\'ai laissé la lampe flotter. Le lendemain, elle brillait dans la montagne. A.',
  };

  // --- une tour plantee dans la mer, la tete en bas ---------------------------------------------------------------------------
  const MIROIRS = [[27, 15], [32, 15], [32, 19], [36, 19], [36, 11], [30, 11]];
  const gueule = {
    id: 'gueule', nom: 'Impel Down', sous: 'Six étages. Tous vers le bas', biome: 'volcan', semis: 'geole', taille: [46, 32], graine: 29, texte: 'La grande prison sous la mer. On y entre enchaîné. On n\'en est ressorti qu\'une fois, en vingt ans.',
    teintes: {
      sols: { nu: ['roche', ['#4c4c58', '#646470', '#80808c', '#a4a4b0']], herbe: ['herbe', ['#3c4c48', '#50645c', '#6c8074', '#90a494', '#b8c8b8']], terre: ['terre', ['#54505c', '#6c6874', '#888490', '#aca8b4']], dalle: ['dalle', ['#4c4c5c', '#646474', '#808090', '#a8a8b8']], crete: ['roche', ['#34343e', '#4a4a56', '#666672', '#8c8c98']] },
      soleil: ['#e8e4f0', 2.3, [-4, 8, 3]], ciel: ['#b0b8cc', '#48485c', 1.6], voute: ['#4c5c7c', '#7c8ca4', '#acb8c4', '#dce0e0'], loin: '#8c98ac', brume: ['#a8b0c0', 22, 56], eau: ['#14304c', '#244c70', '#4c7c9c', '#c0d8e4'], bord: '#c8d8e4', air: ['#e0e8f4', 'poussiere', 50],
    },
    traits: [['terre', 22, 14.4, 20, 11.4, 0.05], ['boite', 6, 5, 33, 17], ['boite', 8, 7, 31, 14, '_'], ['quai', 20, 24, 4, 5], ['boite', 20, 20, 4, 5, '_'], ['enclos', 8, 13, 6, 5, 11], ['rocaille', 22, 23, 14, 1.6, 0.05]],
    poses: { D: [21, 29], F: [25, 22], C: [[10, 15], [37, 22]], R: [11, 17], X: [6, 11], J: [15, 11], a: [16, 23], G: [22, 13], B: [34, 9] }, plus: { G1: { si: ['teach_vu'] } },
    choses: [
      jeu('projecteur', 'projecteur', 27, 20, 'Allumer le projecteur'), ...MIROIRS.map(([x, y], i) => jeu('m' + (i + 1), 'jeu_miroir', x, y, 'Tourner le miroir', { jeu: 'miroir' })), { cle: 'oeil_mer', genre: 'chose', modele: 'oeil_mer', x: 30, y: 7, jeu: true, invite: 'Regarder la lentille' },
    ],
    meubles: [{ meuble: 'canon', x: 9, y: 9 }, { meuble: 'canon', x: 13, y: 9 }, { meuble: 'chaines_geantes', x: 15, y: 19 }, { meuble: 'chaines_geantes', x: 28, y: 22, teinte: 1 }, { meuble: 'lampe_prison', x: 18, y: 19 }, { meuble: 'lampe_prison', x: 25, y: 19 }],
    gens: { laveur: { nom: 'Un vieux détenu, avec un balai', id: 'v_detenu', ou: [24, 17], sens: 1 } },
    epreuve: { genre: 'miroirs', nom: 'Un signal pour la mer', source: [27, 19, 0, -1], but: 'oeil_mer', depart: { m1: 1, m2: 0, m3: 0, m4: 0, m5: 0, m6: 0 }, son: 'cristal', consigne: 'Mène la lumière du projecteur jusqu\'à la grande lentille, au nord.', bravo: 'Le rayon traverse la lentille et file sur la mer, très loin, par-dessus les dos des monstres. Il ne se passe rien. Puis, au bout du monde, une toute petite lampe s\'allume. Et s\'éteint. Et se rallume. Trois fois.', puis: [{ gain: { ecus: 210, xp: 190 } }] },
    hote: {
      cle: 'laveur', salut: ['Ne criez pas. Je n\'ai rien vu. Je lave. Trente et un ans que je lave ce quai. C\'est une place de choix, vous savez : ici, au moins, il y a du ciel.', 'Une fois par mois, un bateau de pêche passe, tout là-bas, derrière les rois des mers. C\'est ma fille. Elle ne peut pas approcher. Elle allume une lampe, et elle attend. Elle ne sait même pas si je suis vivant.', 'C\'est ce soir. Le projecteur des gardes éclaire toujours vers le bas. Mais avec les miroirs du quai, on pourrait l\'envoyer dans la grande lentille, au nord. Moi, mes chaînes s\'arrêtent ici. Les vôtres, non.'],
      rappel: ['Un miroir, ça se tourne dans deux sens. Comme les gens. La lumière part du projecteur, et elle va tout droit tant que rien ne l\'arrête.'],
      merci: ['Trois fois. Elle a répondu trois fois. C\'est ce qu\'on faisait, quand elle avait peur du noir. Une pour « tu dors ? », deux pour « non », trois pour « moi non plus ».', 'Prenez ce clou. Il vient de la première porte de la prison. Trente et un ans que je le dévisse. Accroché à une proue, il passe à travers tout. Moi, je n\'en ai plus besoin.'],
      apres: ['On ne me croirait pas, si je le racontais. Alors je ne le raconte pas. Je lave. Mais je chante, maintenant.'],
      fete: ['Deux cents évadés en une nuit, et personne n\'a pensé à m\'emmener ! ... Non, je plaisante. On me l\'a proposé. Mais elle repasse le mois prochain.'],
    },
    quete: { nom: 'Un signal pour la mer', faire: 'Tourne les miroirs du quai, pour mener la lumière jusqu\'à la grande lentille.', ou: 'm1', retour: 'Va dire au vieux détenu ce que tu as vu, au large.', bilan: 'Trois éclats de lampe, au bout du monde. « Moi non plus. »' },
    scenes: {},
    arrivee: ['Il n\'y a pas d\'île. Il y a un quai, une porte, et des chaînes grosses comme des arbres qui descendent dans l\'eau noire. La prison est dessous. Autour, des dos immenses tournent, sans se presser.'],
    titre: 'Le directeur', but: 'Tiens le quai face au poison de Magellan, le temps que le navire parte.', fin: 'Le poison s\'arrête au bord du quai. Il ne sait pas nager. Lui non plus.', mot: 'J\'ai demandé à visiter. On m\'a dit que les visites étaient très longues. J\'ai laissé ma lampe au vieux qui lave le quai. Il m\'a demandé de quelle couleur était la mer, vue de loin. A.',
  };

  // --- une baie gelee d'un coup, et cent mille personnes dessus ----------------------------------------------------------------
  const BLOCS = [[21, 20], [25, 21], [19, 16], [25, 16], [24, 21], [22, 22], [21, 21], [19, 19], [29, 20], [22, 17], [27, 18], [18, 18]];
  const bastion = {
    id: 'bastion', nom: 'Marineford', sous: 'Trois heures avant l\'heure dite', biome: 'neige', semis: 'guerre', taille: [48, 34], graine: 61, texte: 'Le quartier général de la Marine. Cent mille soldats, un échafaud, et une flotte qui sort de la mer.',
    teintes: {
      sols: { glace: ['glace', ['#7cb4d0', '#a0d0e4', '#c8e8f4', '#ecfaff', '#ffffff']], nu: ['neige', ['#98b0c4', '#bcd0dc', '#dce8ee', '#f8fcff']], herbe: ['neige', ['#8ca8bc', '#b0c8d8', '#d4e4ec', '#f4fafc']], terre: ['terre', ['#8c98a4', '#a8b4be', '#c4ced6', '#e4eaee']], dalle: ['dalle', ['#7c8894', '#98a4ae', '#b8c2ca', '#dce2e6']], crete: ['roche', ['#545e6c', '#707c8a', '#909ca8', '#bcc6ce']] },
      soleil: ['#fff0dc', 2.7, [-5, 8, 3]], ciel: ['#c4dcf0', '#8898a8', 1.5], voute: ['#4c84b0', '#84b0cc', '#bcd8e4', '#f4ecdc'], loin: '#90acc0', brume: ['#c4d8e4', 24, 58], eau: ['#18486c', '#30749c', '#90ccdc', '#ffffff'], bord: '#f4fbff', air: ['#ffffff', 'neige', 60],
    },
    traits: [['terre', 24, 17.6, 22, 12.6, 0.2], ['boite', 3, 3, 42, 4, '^'], ['boite', 21, 6, 5, 3], ['glace', 18, 15, 12, 8], ['quai', 21, 28, 4, 5], ['enclos', 6, 18, 5, 5, 8], ['rocaille', 24, 18, 20, 11, 0.03]],
    poses: { D: [22, 32], F: [26, 29], C: [[8, 20], [41, 14]], S: [8, 22], X: [39, 11], J: [8, 12], a: [27, 28] },
    choses: [
      jeu('trousse', 'jeu_bottes', 25, 18, 'Attraper la trousse'), ...BLOCS.map(([x, y], i) => ({ cle: 'bloc' + i, genre: 'chose', fige: true, decor: true, modele: i % 3 ? 'epee_plantee' : 'bloc_glace', teinte: i, x, y })),
      { cle: 'mur_a', genre: 'chose', fige: true, decor: true, modele: 'mur_siege', x: 4, y: 6, l: 8, p: 1, invite: '' }, { cle: 'mur_b', genre: 'chose', fige: true, decor: true, modele: 'mur_siege', teinte: 1, x: 12, y: 6, l: 8, p: 1, invite: '' }, { cle: 'mur_c', genre: 'chose', fige: true, decor: true, modele: 'mur_siege', teinte: 1, x: 27, y: 6, l: 8, p: 1, invite: '' }, { cle: 'mur_d', genre: 'chose', fige: true, decor: true, modele: 'mur_siege', x: 35, y: 6, l: 8, p: 1, invite: '' },
      { cle: 'vague_o', genre: 'chose', fige: true, decor: true, modele: 'vague_gelee', x: 1, y: 12, l: 6, p: 3, invite: '' }, { cle: 'navire_a', genre: 'chose', fige: true, decor: true, modele: 'navire_pris', x: 11, y: 11, l: 6, p: 2, invite: '' }, { cle: 'navire_b', genre: 'chose', fige: true, decor: true, modele: 'navire_pris', teinte: 1, x: 33, y: 10, l: 6, p: 2, invite: '' },
      repere('moby', 'baleine_blanche', 32, 22, 8, 4, 'Regarder le Moby Dick'),
    ],
    meubles: [{ meuble: 'canon', x: 31, y: 13 }, { meuble: 'epave_mat', x: 9, y: 14 }, { meuble: 'caisses', x: 30, y: 28 }],
    gens: { infirmiere: { nom: 'Une infirmière du Moby Dick', id: 'v_infirmiere', ou: [29, 26], sens: -1 } },
    epreuve: { genre: 'glace', nom: 'La trousse sur la glace', consigne: 'Attrape la trousse', but: 'trousse', son: 'parfait', bravo: 'Tu l\'attrapes au passage, à plat ventre. Un boulet tombe là où elle était. Dedans, tout est intact : le fil, les pinces, et une photo de trois mille personnes autour d\'un gâteau.', puis: [{ gain: { ecus: 220, xp: 200 } }] },
    hote: {
      cle: 'infirmiere', salut: ['Baisse la TÊTE ! ... Rien de cassé ? Alors tu peux m\'aider. Je suis infirmière, sur le Moby Dick.', { si: ['!chef:barbe_blanche'], texte: 'On est douze, et on a un seul malade. Il a débranché ses tuyaux ce matin. Il a dit : « Pas aujourd\'hui. »' }, { si: ['chef:barbe_blanche'], texte: '... Père ? Où sont vos TUYAUX ? Vous les avez DÉBRANCHÉS ? ... « Pas aujourd\'hui », oui, je sais. Vous dites ça tous les jours.' }, 'Ma trousse est partie sur la glace. Là, au milieu. Il y a des blessés des deux côtés, et je n\'ai plus une seule bande. Moi, si j\'y vais, je tombe. Toi, tu as l\'air de quelqu\'un qui tombe très bien.'],
      rappel: ['Sur cette glace-là, on ne s\'arrête pas quand on veut. On s\'arrête quand on cogne. Vise les épées. Et les tas de neige.'],
      merci: ['Tout y est. (Elle a déjà enfilé une aiguille. Elle recoud un pirate. Puis un marin. Le même fil.) Quoi ? Ils saignent pareil.', 'Prends ça. C\'est l\'ancre de poche du Moby Dick. On en donne une à chaque nouveau, pour qu\'il se rappelle qu\'il a un port. Tu m\'as l\'air de quelqu\'un qui en cherche un.'],
      apres: ['J\'ai arrêté de compter. Je recouds. Quand j\'aurai fini, je pleurerai. Pas avant.'],
      fete: [{ si: ['!chef:barbe_blanche'], texte: 'Il ne m\'a jamais laissée finir une piqûre. Il disait : « Une fille ne pique pas son père. » ... On les a emmenés tous les deux dans un endroit avec des fleurs. Il y a du vent. Il aurait râlé. Il aurait adoré.' }, { si: ['chef:barbe_blanche'], texte: 'Je sais que c\'est vous. Je vous ai recousu trente ans, je connais cette démarche. Je ne dirai rien. Mais ASSEYEZ-VOUS, que je finisse cette piqûre.' }],
    },
    quete: { nom: 'La trousse sur la glace', faire: 'Glisse jusqu\'à la trousse de l\'infirmière, au milieu de la baie.', ou: 'trousse', retour: 'Rapporte la trousse à l\'infirmière, près du Moby Dick.', bilan: 'Le même fil, des deux côtés.' },
    scenes: { moby: [{ si: ['depart'], titre: 'La baie', dit: ['Le navire est toujours là, pris dans la glace. Plus personne à bord. La baleine sourit quand même. Quelqu\'un y a laissé une bouteille de saké, et deux coupes.'] }, { titre: 'Le Moby Dick', dit: ['Une baleine blanche, qui sourit. Elle est sortie de la mer d\'un coup, au milieu de la baie, à l\'intérieur des lignes. Personne ne l\'attendait là. Sauf ceux qui la connaissaient.'] }] },
    arrivee: ['La mer s\'est arrêtée. Deux vagues hautes comme des immeubles, gelées net, de chaque côté de la baie. Entre les deux, cent mille personnes. Et tout au bout, sur un échafaud, une tache orange.'],
    titre: 'Les trois amiraux', but: 'Tiens tête aux trois amiraux, le temps que tout le monde recule.', fin: 'La glace, la lumière et le magma s\'arrêtent. Tu n\'as pas gagné. Tu es encore debout, c\'est tout.', mot: 'Je suis passé ici il y a longtemps, avec une caisse d\'oranges. On m\'a demandé mes papiers onze fois. J\'ai demandé au onzième s\'il voulait une orange. Il a regardé derrière lui, et il a dit oui. A.',
  };

  return [treille, gueule, bastion];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE6;
