// Les iles de Grand Line ecrites d'apres le manga, deuxieme partie : Drum et Alabasta. Les paroles sont de nous ; les faits et leurs sources sont dans recherche/13-drum-alabasta.md.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE2 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });

  // --- une cote gelee, un lac ou l'on patine, et des fusils qui attendent --------------------------------------------
  const CONGERES = [[20, 12], [19, 7], [15, 14], [19, 11], [17, 14], [13, 10], [15, 9], [13, 8], [23, 10], [14, 12]];
  const salines = {
    id: 'salines', nom: 'La côte de Drum', sous: 'Un pays sans nom, sous la neige', biome: 'neige', semis: 'cornes', taille: [40, 27], graine: 14, texte: 'Une île d\'hiver, des pics droits comme des tambours, et une seule médecin pour tout un pays.',
    teintes: { sols: { glace: ['glace', ['#9cc4d8', '#bcdcea', '#d8eef6', '#f0fafe', '#ffffff']], terre: ['terre', ['#a8b4c4', '#c0cad6', '#d6dee6', '#eaf0f4']] }, soleil: ['#eef2ff', 2.1, [-4, 8, 4]], ciel: ['#c8d8ea', '#8494ac', 1.5], voute: ['#7c94b4', '#a8bcd2', '#d2deea', '#f2f6fa'], brume: ['#d4e0ec', 20, 44], loin: '#9cb0c8', air: ['#ffffff', 'neige', 90], eau: ['#1f4a6a', '#3a7090', '#a8d0e0', '#ffffff'], bord: '#f4fbff' },
    traits: [
      ['terre', 20, 11.5, 18, 9.8, 0.5], ['terre', 31, 16, 6, 5, 0.3], ['mont', 19, 1.4, 14, 1.7], ['mont', 37, 7, 1.6, 4, 0.3], ['boite', 11, 6, 14, 10], ['glace', 12, 7, 12, 8], ['eau', 27, 24, 9, 4.2, 0.2], ['boite', 24, 18, 5, 7, '~'], ['boite', 18, 18, 6, 3],
      ['sentier', 21, 20, 21, 17], ['sentier', 6, 17, 27, 17], ['sentier', 6, 17, 6, 5, 10, 5], ['sentier', 27, 17, 27, 6], ['enclos', 29, 13, 5, 5, 31], ['bois', 19, 12, 17, 9, 0.16], ['rocaille', 19, 12, 17, 9, 0.05],
    ],
    poses: { D: [20, 21], F: [15, 18], C: [[4, 10], [31, 15]], R: [31, 17], X: [35, 15], J: [9, 4], a: [10, 17] },
    choses: [
      jeu('bottes', 'jeu_bottes', 19, 10, 'Attraper les bottes'), ...CONGERES.map(([x, y], i) => ({ cle: 'bloc' + i, genre: 'chose', fige: true, decor: true, modele: 'congere_drum', x, y })),
      { cle: 'merry', genre: 'chose', modele: 'merry', x: 24, y: 21, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: -1, dy: -2 } }, { cle: 'poteau', genre: 'chose', fige: true, modele: 'poteau_patins', x: 10, y: 13, invite: 'Lire le poteau' },
    ],
    gens: { moufle: { nom: 'Mitaine', id: 'v_moufle', ou: [9, 15], sens: 1 }, karoo: { nom: 'Karoo', id: 'b_karoo', ou: [18, 19], sens: -1 } },
    epreuve: { genre: 'glace', nom: 'Le lac de Gyasta', consigne: 'Attrape les bottes', but: 'bottes', son: 'parfait', bravo: 'Les bottes sont prises dans le givre, toutes droites, comme si quelqu\'un était encore dedans. Tu tires. Elles font « pop ».', puis: [{ gain: { ecus: 105, xp: 80 } }] },
    hote: {
      cle: 'moufle', salut: ['Chut ! Je négocie avec le lac. Je patinais, j\'ai freiné. Moi, je me suis arrêté. Mes bottes, non.', 'Le lac de Gyasta est lisse comme un œuf : tu poses un pied, et tu files tout droit jusqu\'à cogner un tas de neige. Vise les tas ! C\'est comme ça qu\'on tourne.', 'Mes bottes sont au milieu. Je suis en chaussettes. Ma mère va me tuer, et ici il n\'y a qu\'UNE docteure.'],
      rappel: ['Un pas, et ça glisse jusqu\'au prochain tas de neige. Fais le tour du lac et cherche par quel bord entrer. Si tu te perds, laisse-toi filer : on finit toujours par ressortir.'],
      merci: ['MES BOTTES ! Elles sont toutes froides ! C\'est merveilleux !', 'Tiens, prends ça. C\'est la docteure qui l\'a laissé à la maison, le jour où elle a soigné mon petit frère. Elle a pris la moitié des meubles, et elle a oublié sa gourde. Une gorgée, et on tient debout toute la nuit.'],
      apres: ['Maintenant, je freine AVANT. C\'est toute une technique.'], fete: ['Il neige ROSE ! J\'ai tiré la langue pour goûter. Ça a le goût de la neige. Mais en rose !'],
    },
    quete: { nom: 'Des bottes très froides', faire: 'Glisse sur le lac gelé et attrape les bottes de Mitaine. Les tas de neige t\'arrêtent.', ou: 'bottes', retour: 'Rends ses bottes à Mitaine, au bord du lac.', bilan: 'Mitaine a de nouveau les pieds au sec. Sa mère ne saura rien.' },
    scenes: {
      poteau: [{ dit: ['« LAC DE GYASTA. Patinage autorisé. Freinage à vos frais. » En dessous, d\'une petite écriture : « La docteure prend cher pour les poignets. »'] }],
      karoo: [{ si: ['depart'], dit: ['Couac ! (Il a de la neige rose sur le bec. Il refuse absolument qu\'on l\'essuie.)'] }, { dit: ['C-c-couac. (Il a voulu nager dans la rivière, pour s\'entraîner. Il a des glaçons sous les ailes. Il garde le navire, maintenant. De très près. Contre le poêle.)'] }],
    },
    arrivee: ['Le froid entre dans la bouche comme une cuillère. Derrière la rive, des montagnes : pas des pointes, des tambours, tout droits, tout blancs. Et sur la rive, des hommes. Et devant les hommes, des fusils.'],
    titre: 'Le roi qui revient', but: 'Bats Wapol, dans la cour du château, au sommet.', fin: 'Le roi est parti plus vite qu\'il n\'était revenu. La neige a changé de couleur.', mot: 'Vingt-deux patients aujourd\'hui. Vingt et un se sont enfuis. Le dernier était attaché. H., médecin.',
  };

  // --- un port au bord du desert, une ville qui sent la fleur, et un oiseau voleur ------------------------------------
  const BOSSES = [[5, 6], [8, 5], [11, 7], [4, 10], [8, 10], [11, 13], [10, 15], [13, 10], [7, 13]];
  const sablier = {
    id: 'sablier', nom: 'Nanohana', sous: 'Le port des parfums, au bord du sable', biome: 'desert', semis: 'dunes', taille: [40, 27], graine: 18, texte: 'Un royaume de sable où il n\'a pas plu depuis trois ans. Et un héros que tout le monde remercie.',
    teintes: { sols: { nu: ['sable', ['#d09a58', '#e2b26c', '#efca88', '#f8dda6', '#fdedc6']], terre: ['terre', ['#b07848', '#c89058', '#dca870', '#ecc490']], crete: ['roche', ['#9c6a40', '#bc8650', '#d8a468', '#ecc48c']], dalle: ['dalle', ['#a88460', '#c4a078', '#dcbc94', '#f0d8b4']] }, soleil: ['#ffeec8', 3.1, [-5, 8, 3]], ciel: ['#cfeaff', '#e0bc84', 1.5], voute: ['#2f8cc4', '#66b8dc', '#b0e0e6', '#fdeec4'], brume: ['#f6dcae', 24, 52], loin: '#d8b884', air: ['#ffe8b8', 'sable', 60], eau: ['#1f7a9c', '#46a8bc', '#bce6e0', '#ffffff'] },
    traits: [
      ['terre', 19, 11.5, 17.4, 9.6, 0.35], ['mont', 19, 1.4, 14, 1.4], ['boite', 17, 8, 14, 7, '_'], ['eau', 36, 9, 2.6, 8, 0.2], ['boite', 31, 9, 3, 3, '_'], ['boite', 14, 17, 18, 3, '_'], ['boite', 14, 20, 18, 7, '~'], ['boite', 18, 20, 4, 3, '_'],
      ['sentier', 5, 12, 16, 12], ['boite', 3, 19, 11, 1, '.'], ['boite', 0, 10, 5, 3, ':'], ['enclos', 3, 14, 5, 5, 5], ['bois', 10, 9, 9, 7, 0.06], ['rocaille', 9, 9, 9, 8, 0.04],
    ],
    poses: { D: [19, 22], F: [14, 15], C: [[29, 6], [5, 16]], R: [5, 18], X: [13, 4], J: [22, 6], a: [14, 12] },
    choses: [
      ...BOSSES.map(([x, y], i) => jeu('bosse' + i, 'jeu_tas', x, y, 'Creuser ici', { teinte: '#d8a860' })), { cle: 'etal_parfum', genre: 'chose', modele: 'etal_parfum', x: 18, y: 9, l: 2, p: 1, invite: 'Sentir les flacons' },
      { cle: 'merry', genre: 'chose', modele: 'merry', x: 22, y: 20, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: -1, dy: 0 } }, { cle: 'affiche', genre: 'chose', modele: 'panneau', x: 28, y: 12, invite: 'Lire l\'affiche' },
    ],
    meubles: [{ meuble: 'grand_palmier', x: 16, y: 7 }, { meuble: 'grand_palmier', x: 30, y: 14 }, { meuble: 'parasol', x: 22, y: 10 }, { meuble: 'jarre', x: 21, y: 9 }, { meuble: 'caisses', x: 29, y: 17 }, { meuble: 'tonneau', x: 15, y: 18 }],
    gens: { safran: { nom: 'Safran, parfumeuse', id: 'v_safran', ou: [17, 10], sens: -1 }, datte: { nom: 'Datte', id: 'v_datte', ou: [26, 13], sens: -1 } },
    epreuve: { genre: 'fouilles', nom: 'Le sac du warusagi', tas: BOSSES.map((_, i) => 'bosse' + i), vrai: 'bosse6', son: 'pas', bravo: 'Le sable est brûlant, et il sent la fleur d\'oranger. Tu tires une bretelle. Le sac de Safran sort d\'un coup, avec une plume blanche dedans. Il a signé, le voleur.', puis: [{ gain: { ecus: 115, xp: 90 } }] },
    hote: {
      cle: 'safran', salut: ['Parfums de Nanohana ! Les meilleurs du royaume ! Enfin, il m\'en RESTAIT. Un grand oiseau blanc est tombé devant moi, tout blessé. Je me suis penchée.', 'C\'était un warusagi. Il n\'était pas blessé du tout. Il est parti avec mon sac, et il l\'a enterré dans les dunes, à l\'ouest. Ils font ça.', 'Il y a mon flacon de « Midi en été », dedans. Il chauffe tout ce qui le touche. Creuse : plus le sable est brûlant, plus tu es près.'],
      rappel: ['Les bosses, à l\'ouest de la ville. Sable brûlant, tu approches. Sable froid, tu t\'éloignes. Et si un oiseau boite devant toi, ne le REGARDE même pas.'],
      merci: ['Mon sac ! Et « Midi en été » n\'a même pas fui ! Tu as sauvé la saison.', 'Prends ça. C\'est un sablier de caravanier. On le retourne, et ceux d\'en face se sentent tout à coup très fatigués. Dans le désert, c\'est mieux qu\'un sabre.'],
      apres: ['Je n\'aide plus les oiseaux. J\'ai mis une pancarte. Ils ne savent pas lire, mais ça me soulage.'], fete: ['Tu sens ? C\'est la pluie sur le sable. Quarante ans que je cherche ce parfum-là. Et il est GRATUIT !'],
    },
    quete: { nom: 'Le sac du warusagi', faire: 'Un oiseau voleur a enterré le sac de Safran dans les dunes, à l\'ouest. Suis la chaleur du sable.', ou: 'bosse6', retour: 'Rends son sac à Safran, devant son étal, à Nanohana.', bilan: 'Le sac est rendu. Le warusagi, lui, a déjà un autre sac.' },
    scenes: {
      etal_parfum: [{ titre: 'Un étal de parfums', dit: ['« Rose de Nanohana. » « Cannelle de caravane. » Et tout au bout, sans étiquette, un flacon bouché à la cire. Même bouché, il pique les yeux.'] }],
      affiche: [{ si: ['ile:sablier'], titre: 'Une affiche', dit: ['« MERCI, SIR CROCODILE ». Quelqu\'un a barré le nom. Quelqu\'un d\'autre a arraché la moitié. Dessous, à la craie : « Il pleut. »'] }, { titre: 'Une affiche', dit: ['« MERCI, SIR CROCODILE, héros du désert ! » Un homme avec un crochet en or et un cigare. Il protège les villes des pirates. Il sourit d\'un seul côté.'] }],
    },
    arrivee: ['La chaleur a un poids. Elle te tombe sur les épaules avant même le quai. Ça sent la fleur, l\'épice, et la poussière. Quelque part au bout de tout ce sable, il y a une capitale qui va brûler.'],
    titre: 'Le héros du désert', but: 'Bats Crocodile, dans le tombeau des rois, sous Alubarna.', fin: 'Le héros est tombé. Il pleut sur Alabasta.', mot: 'J\'ai demandé de l\'eau. On m\'a donné un dé à coudre et l\'adresse du puits. Le puits avait déménagé.',
  };

  return [salines, sablier];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE2;
