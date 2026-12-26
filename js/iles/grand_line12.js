// Onigashima : la cote au pied du grand crane. Deux cornes de rocher, une gueule pour porte, des lampes partout. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE12 = (function () {
  'use strict';
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });

  // --- un crane vu d'en haut, les deux cornes au nord --------------------------------------------------------------------------------
  const forge = {
    id: 'forge', nom: 'Onigashima', sous: 'La fête dure depuis vingt ans', biome: 'volcan', semis: 'oni', taille: [46, 36], graine: 41, texte: 'Un crâne à deux cornes, posé sur la mer. Trente mille pirates y font la fête. Cette nuit seulement.',
    teintes: {
      sols: { nu: ['terre', ['#4c4454', '#645c6c', '#847c88', '#aca4ac']], herbe: ['herbe', ['#2c4c4c', '#40685c', '#649078', '#98b898', '#cce0c0']], terre: ['terre', ['#4c3c40', '#6c5454', '#8c7068', '#b49488']], dalle: ['planche', ['#4c3030', '#6c4840', '#906858', '#bc9478']], crete: ['roche', ['#2c2838', '#443e50', '#64606c', '#8c8890']] },
      soleil: ['#c4d0ff', 2.4, [-5, 9, 3]], ciel: ['#a0a8d8', '#4c4058', 1.65], voute: ['#141a40', '#2c3468', '#5c5488', '#b48494'], loin: '#3c4470', brume: ['#5c5880', 28, 62], eau: ['#101c40', '#203868', '#5474a4', '#d4e4f8'], bord: '#d4e4f8', air: ['#ffb878', 'braise', 40],
    },
    traits: [['forme', '.', 17, 31, 12, 25, 7, 22, 5, 16, 7, 12, 3, 8, 4, 3, 9, 6, 13, 9, 18, 7, 28, 7, 33, 9, 37, 6, 42, 3, 43, 8, 39, 12, 41, 16, 39, 22, 34, 25, 29, 31], ['quai', 22, 30, 3, 4], ['boite', 12, 8, 22, 3, '^'], ['boite', 13, 11, 5, 1, '^'], ['boite', 28, 11, 5, 1, '^'], ['boite', 18, 12, 10, 5, '_'], ['enclos', 34, 16, 5, 4, 36], ['sentier', 23, 30, 23, 17], ['sentier', 23, 21, 11, 17], ['sentier', 23, 21, 31, 20], ['pre', 11, 20, 3, 2], ['pre', 30, 23, 3, 1.6], ['bois', 9, 13, 2.4, 1.8, 0.45], ['bois', 15, 26, 2.4, 1.6, 0.45], ['bois', 37, 13, 2.4, 1.4, 0.4], ['rocaille', 7, 8, 2, 2], ['rocaille', 39, 8, 2, 2]],
    poses: { D: [23, 33], F: [19, 27], C: [[36, 17], [9, 9]], S: [36, 19], X: [40, 9], J: [32, 22], a: [27, 25] },
    choses: [
      decor('crane', 'crane_oni', 16, 7, 14, 4, { fige: true, decor: false, invite: 'Lever la tête' }), decor('banniere_a', 'banniere_oni', 17, 14, 1, 1), decor('banniere_b', 'banniere_oni', 28, 14, 1, 1), decor('lampe_a', 'poteau_lampe', 20, 18, 1, 1), decor('lampe_b', 'poteau_lampe', 26, 18, 1, 1, { teinte: 1 }), decor('lampe_c', 'poteau_lampe', 20, 25, 1, 1, { teinte: 2 }),
      decor('barils_sake', 'tonneaux_sake', 13, 16, 2, 1, { decor: false, invite: 'Regarder les tonneaux' }),
    ],
    meubles: [{ meuble: 'caisses', x: 26, y: 29 }],
    gens: { shigezo: { nom: 'Shigezo, qui garde les bateaux', id: 'v_wano_samourai', ou: [28, 27], sens: -1 } },
    epreuve: { genre: 'gibier', nom: 'Les yeux de papier', bete: 'v_oni_mary', vole: false, allure: 9, prises: 3, peur: 4.6, perchoirs: [[14, 19], [31, 19], [10, 16], [33, 23], [18, 22], [12, 23]], consigne: 'Approche du petit espion en marchant', fuite: 'Un froissement de papier, et plus rien. Il t\'a entendu courir. Approche en marchant.', son: 'recrue', bravo: 'Tu soulèves le papier. Dessous, il y a un tout petit lapin, qui cligne des yeux. Il n\'avait rien vu du tout. Le papier était à l\'envers.', puis: [{ gain: { ecus: 320, xp: 300 } }] },
    hote: {
      cle: 'shigezo',
      salut: [{ si: ['!ile:forge'], texte: 'Halte ! Le mot de passe ! ... Non, c\'est nous qui n\'en avons pas. (Il baisse sa lance.) Shigezo. Je garde les bateaux. Les autres sont montés se battre. Moi, j\'ai le genou qui a dit non.' }, { si: ['ile:forge'], texte: 'Halte ! Le mot de passe ! ... Ah, c\'est vrai, c\'est fini. (Il baisse sa lance.) Shigezo. Je garde les bateaux. J\'ai vu le dragon tomber, d\'ici. J\'ai enlevé mon casque. Je ne sais pas pourquoi.' }, { si: ['!cri'], texte: 'Et là, il y a un petit animal avec un œil dessiné sur un papier. C\'est un espion. Il regarde, et celle au micro, là-haut, voit tout. S\'il compte nos navires, la fête s\'arrête.' }, { si: ['ile:forge'], texte: 'Et là, il y a un petit animal avec un œil dessiné sur un papier. C\'est un espion. Personne ne lui a dit que la guerre était finie. Il continue. Ça me fend le cœur.' }, { si: ['cri', '!ile:forge'], texte: 'Et là, il y a un petit animal avec un œil dessiné sur un papier. C\'est un espion. Il regarde, et celle au micro, là-haut, voit tout. S\'il montre nos navires, on n\'a plus de quoi rentrer.' }, 'Il file dès qu\'on court. J\'ai essayé de courir. Enfin, d\'y penser. Attrapez-le, et je vous donne ce qui est tombé du crâne en arrivant.'],
      rappel: ['Doucement. Comme pour surprendre un chat qui a volé un poisson. Il change de cachette dès qu\'il entend des talons.'],
      merci: ['Un LAPIN ? C\'est ça, l\'espion de Kaido ? (Il le pose sur son casque. Le lapin s\'endort.) Bon. Il garde les bateaux avec moi.', 'Tenez. Un bout de corne, tombé du grand crâne. Clouez-le à la proue. Quand un démon vous rentre dedans, il faut pouvoir lui rendre la politesse.'],
      apres: ['Le lapin ronfle. Je ne savais pas que ça ronflait. Je n\'ose plus bouger la tête.'],
      fete: ['Quand l\'île est montée dans le ciel, je tenais une corde. Je l\'ai tenue jusqu\'au bout. Le bateau aussi est monté. Je ne le dirai pas au genou.'],
    },
    quete: { nom: 'Les yeux de papier', faire: 'Attrape trois fois le petit espion, près du rivage, en marchant.', ou: 'shigezo', retour: 'Va voir Shigezo, près des bateaux.', bilan: 'Un lapin dort sur un casque. Il ne racontera rien.' },
    scenes: {
      crane: [{ si: ['ile:forge'], dit: ['Le crâne est posé de travers, entre la plage et les champs de fleurs. Un merle a fait son nid dans l\'œil gauche. Il chante. C\'est la seule musique de la fête, maintenant.'] }, { dit: ['Un crâne grand comme une montagne, avec deux cornes. On a mis des lampes dans les yeux et une porte dans la bouche. Quelqu\'un a trouvé ça accueillant.'] }],
      barils_sake: [{ dit: ['Des tonneaux de saké, vides, empilés plus haut qu\'une maison. Une étiquette : « Lundi ».'] }],
    },
    arrivee: ['Les rames se posent sans un bruit. Devant toi, deux cornes noires cachent la moitié du ciel. La montagne chante, elle rit, et elle sent le saké. Personne ne garde la plage. Personne n\'a jamais osé venir.'],
    titre: 'La plus forte des créatures', but: 'Bats Kaido. Tout le pays regarde le ciel, et attend de savoir s\'il fera jour.', fin: 'Kaido est tombé. Il est tombé longtemps. En bas, le soleil s\'est levé, comme si on le lui avait demandé.', mot: 'J\'ai regardé la fête de loin, sans descendre. Un jour, quelqu\'un viendra éteindre la musique. J\'aimerais voir sa tête. J\'aimerais surtout voir la leur. A.',
  };

  return [forge];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE12;
