// La Ronde, fin : l'Oeil de la Tempete. Lieux, habitants et histoires originaux.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var RONDE5 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus }), decor = (cle, modele, x, y, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, invite: 'Regarder', ...plus });

  // --- un cyclone de terre : un disque, deux bras, et au milieu l'air parfaitement calme ------------------------
  const oeil = {
    id: 'oeil', nom: 'L\'Œil de la Tempête', sous: 'Tout tourne, sauf ici', biome: 'tempete', semis: 'tourmente', taille: [46, 39], graine: 5, texte: 'Au centre du cyclone, l\'air est parfaitement calme.',
    teintes: { sols: { nu: ['sable', ['#8f9ab0', '#aab4c6', '#c5cedb', '#e0e7ee']], herbe: ['herbe', ['#3f7078', '#5a939a', '#83b7b8', '#b3d8d2', '#e8f6ec']], terre: ['terre', ['#6e7488', '#888fa3', '#a5abbd', '#c4c9d6']], dalle: ['dalle', ['#6a7aa0', '#8b9bbf', '#b2bfd9', '#dde5f0']], crete: ['roche', ['#3a4260', '#545d7e', '#767f9f', '#a3abc4']] }, soleil: ['#fff2d8', 2.8, [-3, 9, 3]], ciel: ['#d8e6ff', '#4a5478', 1.7], voute: ['#5a6a98', '#93a4cc', '#ccd6ea', '#fff4dc'], brume: ['#b4c0dc', 30, 66], eau: ['#1a2a58', '#34589a', '#a0c4f0', '#ffffff'], air: ['#ffffff', 'poussiere', 40] },
    traits: [
      ['terre', 23, 19, 9.6, 7.2, 0.12], ['terre', 13.2, 13.6, 3.7, 3.8, 0.2], ['terre', 16.5, 8.6, 4.6, 3.2, 0.2], ['terre', 23, 5.6, 6, 2.3, 0.2], ['terre', 30, 5.5, 5, 2.3, 0.2], ['terre', 36.4, 7, 4, 2.4, 0.2], ['terre', 40.6, 9.6, 2.4, 1.8, 0.2],
      ['terre', 32.8, 24.4, 3.7, 3.8, 0.2], ['terre', 29.5, 29.4, 4.6, 3.2, 0.2], ['terre', 23, 32.4, 6, 2.3, 0.2], ['terre', 16, 32.5, 5, 2.3, 0.2], ['terre', 9.6, 31, 4, 2.4, 0.2], ['terre', 5.4, 28.4, 2.4, 1.8, 0.2],
      ['boite', 19, 15, 9, 9, '_'], ['pre', 16, 24, 3, 1.6], ['pre', 30, 14, 3, 1.6], ['pre', 24, 32, 5, 1.4], ['pre', 22, 5, 5, 1.4], ['enclos', 13, 18, 5, 4, 15], ['enclos', 29, 16, 5, 4, 31], ['quai', 15, 34, 3, 2], ['sentier', 16, 34, 16, 32, 26, 32, 30, 28, 32, 24, 28, 23], ['sentier', 19, 17, 15, 14, 16, 8, 22, 5, 33, 5, 39, 9], ['rocaille', 23, 19, 21, 17, 0.05], ['bois', 23, 6, 14, 4, 0.06], ['bois', 23, 32, 14, 4, 0.06],
    ],
    poses: { D: [16, 36], B: [41, 9], G: [40, 9], F: [27, 30], C: [[15, 19], [31, 17], [6, 29]], S: [15, 21], V: [31, 19], X: [11, 14], J: [13, 31], a: [22, 33], b: [31, 26], c: [27, 6] },
    choses: [
      repere('phare', 'phare_ysaure', 22, 13, 3, 2, 'Regarder le phare', { fige: false }), jeu('prisme', 'jeu_prisme', 28, 21, 'Regarder le prisme'),
      ...[[19, 19], [19, 24], [24, 17], [23, 23], [23, 19], [28, 24]].map(([x, y], i) => jeu('m' + (i + 1), 'jeu_miroir', x, y, 'Tourner le miroir', { jeu: 'miroir' })),
    ],
    gens: { ysaure: { nom: 'Ysaure, gardienne', id: 'v_ysaure', ou: [21, 16], sens: 1 } },
    epreuve: { genre: 'miroirs', nom: 'Montrer le large', source: [23, 15, 0, 1], but: 'prisme', depart: { m1: 1, m2: 0, m3: 0, m4: 0, m5: 1, m6: 1 }, son: 'cristal', consigne: 'Mène la lumière jusqu\'au prisme.', bravo: 'Le rayon touche le prisme et s\'ouvre en éventail sur la mer. Le mur de nuages change de couleur, un instant. On dirait qu\'il respire.', puis: [{ gain: { ecus: 140, xp: 120 } }] },
    hote: {
      cle: 'ysaure', salut: ['Tu es monté jusqu\'ici. Avec du monde. Laisse-moi vous compter. ... Oui. C\'est bien plus que je n\'osais espérer.', 'Je suis Ysaure. C\'est ma lampe, et c\'est ma faute. J\'ai tant poussé la flamme que la mer entière est venue voir.', 'Pour la calmer, il faut lui montrer le large, sans la forcer. Tourne les vieux miroirs, et mène la lumière jusqu\'au prisme. Moi, je n\'ose plus y toucher.'],
      rappel: ['La lumière va tout droit, comme les gens têtus. Les miroirs, eux, la font réfléchir.'], merci: ['Elle s\'est posée. Tu vois ? Elle n\'appelle plus. Elle éclaire, c\'est tout.', 'Prends cette rose. C\'est une rose des vents, mais elle n\'a qu\'une direction : « calme ». Elle me servait à retrouver ma cuisine.'],
      apres: ['Mon frère disait toujours qu\'il rentrerait pour la soupe. Ça fait trente ans qu\'elle mijote. Elle doit être bonne, maintenant.'], fete: ['La ronde s\'est ouverte. Et derrière, tu as vu ? Une petite lumière. Elle cligne comme Maël clignait des yeux quand il mentait. Va voir, veux-tu ? Je garde la soupe.'],
    },
    quete: { nom: 'Montrer le large', faire: 'Tourne les miroirs autour du phare pour mener la lumière jusqu\'au prisme.', ou: 'm1', retour: 'Parle à Ysaure, au pied du phare.', bilan: 'La lampe éclaire. Elle n\'appelle plus.' },
    scenes: { phare: [{ dit: ['Un phare blanc, sans une fissure, au milieu d\'une tempête qui en a cassé mille. À la porte, deux paires de sabots. Une seule est usée.'] }] },
    arrivee: ['Plus un bruit. Plus un souffle. Le mur de nuages tourne tout autour, lentement, comme un manège que personne n\'a eu le cœur d\'arrêter.', { qui: 'nami', texte: 'Zéro vent. Pas un cheveu qui bouge. Je déteste ça.' }, { qui: 'luffy', texte: 'C\'est beau ! On se bat où ?' }],
    titre: 'Au cœur de la ronde', but: 'Bats Kaido, Loki et Roger, au bout du bras nord.', fin: 'La ronde ralentit. Au large, une lumière répond.', mot: 'Si tu lis ceci, lève la tête. Le ciel est rond. On ne le voit rond que d\'ici.',
  };

  return [oeil];
})();
if (typeof module !== 'undefined') module.exports = RONDE5;
