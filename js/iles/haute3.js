// La Mer Haute, suite : la Necropole des Quilles, les Dents de Craie. Lieux, habitants et histoires originaux.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var HAUTE3 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- cinq dents blanches, et de la poudre dans les gencives ----------------------------------------------------------------
  const DENTS = [[2, 14, 9, 14, 8, 25, 5.5, 29, 3, 25], [12, 14, 18, 14, 17.5, 24, 15, 28, 12.5, 24], [21, 14, 27, 14, 27, 31, 21, 31], [30, 14, 36, 14, 35.5, 24, 33, 28, 30.5, 24], [39, 14, 46, 14, 45, 25, 42.5, 29, 40, 25]];
  const craie = {
    id: 'craie', nom: 'Dents de Craie', sous: 'Défense d\'éternuer', biome: 'neige', semis: 'craie', taille: [48, 34], graine: 41, texte: 'Des falaises blanches, creusées de galeries pleines de poudre à canon.',
    teintes: { sols: { nu: ['roche', ['#b8c4cc', '#d4dcde', '#e9ece8', '#f8f8f0']], herbe: ['herbe', ['#4f7a52', '#6b9a5e', '#94ba70', '#c4d890', '#eef2c0']], terre: ['terre', ['#a8a89c', '#c2c1b2', '#d9d7c8', '#eeecde']], dalle: ['planche', ['#5a4438', '#7d5f4a', '#a37f60', '#c9a27c']], crete: ['roche', ['#8a9aa8', '#aab6c0', '#cbd3d6', '#eceeea']] }, soleil: ['#fff6e0', 3, [-3, 9, 4]], ciel: ['#e2f0ff', '#98a0a8', 1.8], voute: ['#2a62b8', '#6aa0de', '#c0dcf2', '#fff2e0'], brume: ['#e0eaf2', 34, 70], eau: ['#123f86', '#2a72b8', '#8cc8e4', '#ffffff'], air: ['#ffffff', 'poussiere', 90] },
    traits: [['forme', '.', 2, 4, 8, 2, 40, 2, 46, 4, 47, 15, 1, 15], ...DENTS.map((d) => ['forme', '.', ...d]), ['palier', 1, 1, 1, 46, 13], ['marches', '/', 23, 14, 3], ['marches', '/', 5, 14, 2], ['marches', '/', 42, 14, 2], ['etage', 2, 14, 1, 34, 1, 33, 7, 15, 7], ['marches', '/', 23, 7, 3], ['pre', 9, 7, 5, 2.4], ['pre', 39, 7, 5, 2.4], ['pre', 24, 21, 2.2, 3], ['fleurs', 14, 18, 2, 2.4], ['fleurs', 33, 18, 2, 2.4], ['enclos', 3, 16, 5, 5, 5], ['enclos', 41, 16, 5, 5, 43], ['quai', 23, 31, 3, 2], ['sentier', 24, 31, 24, 15], ['sentier', 24, 13, 24, 8], ['sentier', 6, 11, 24, 11, 42, 11], ['rocaille', 24, 12, 22, 11, 0.05], ['bois', 24, 14, 22, 13, 0.05]],
    poses: { D: [24, 33], B: [21, 4], G: [24, 4], F: [22, 27], C: [[5, 18], [43, 18], [30, 4]], R: [5, 20], V: [43, 20], X: [33, 25], J: [15, 25], a: [6, 23], b: [36, 9], c: [12, 10] },
    choses: [
      jeu('bloc', 'jeu_bloc', 19, 11, 'Frapper le bloc'), repere('dents', 'dents_craie', 38, 3, 5, 2, 'Regarder les dents'), repere('wagonnet', 'wagonnet', 28, 9, 2, 1, 'Regarder le wagonnet'), repere('galerie', 'galerie_craie', 9, 3, 3, 2, 'Écouter la galerie'), repere('poudre', 'reserve_poudre', 32, 17, 2, 1, 'Compter les barils'),
    ],
    gens: { poussier: { nom: 'Poussier, carrier', id: 'v_poussier', ou: [22, 11], sens: -1 } },
    epreuve: { genre: 'frappe', nom: 'Le quatre cent unième bloc', depart: 'bloc', coups: 6, tour: 1900, cible: [0.22, 0.8, 0.5, 0.14, 0.68, 0.36], marge: 0.1, timbre: 'metal', signal: 'Chaque coup suit une autre veine. Vise la marque, elle bouge.', bravo: 'Le bloc s\'ouvre en deux, net comme une page. Dedans, la craie est si blanche qu\'elle fait un peu de lumière.', puis: [{ gain: { ecus: 165, planches: 6 } }] },
    hote: {
      cle: 'poussier', salut: ['Ne... ne... ne bouge... A... a... ... C\'est passé.', 'Il y a de la poudre plein les galeries, là-dessous. Un seul éternuement, et l\'île change d\'adresse. Et moi, je suis allergique. À la craie. Je sais.', 'Il me reste un bloc à fendre. Quatre cents, j\'en ai taillé, avec un ami. Celui-là, je n\'ose plus. Prends la massette, vise les veines. Elles ne sont jamais au même endroit.'],
      rappel: ['Six coups, six veines. Regarde bien la marque avant de frapper : elle change de place à chaque fois. Et si je lève le doigt, tout le monde se couche.'], merci: ['Quatre cent un ! Il est par... par... a... ... Il est parfait.', 'Garde cette dent de craie. Elle est tombée toute seule de la falaise, un matin où je n\'avais RIEN fait. Fixe-la à ta proue. Les dents, ça impressionne.'],
      apres: ['Mon ami éternuait plus que moi. On travaillait la tête dans un seau d\'eau, chacun son tour. Il construisait un phare. Il disait : « Les murs blancs, on les voit même quand la lampe est basse. »'], fete: ['J\'ai tout entendu d\'en bas. Des explosions partout. J\'ai cru que c\'était moi.'],
    },
    quete: { nom: 'Le quatre cent unième bloc', faire: 'Fends le dernier bloc de Poussier en six coups : la marque change de place à chaque fois.', ou: 'bloc', retour: 'Montre le bloc fendu à Poussier, juste à côté.', bilan: 'Le dernier bloc est taillé. Personne n\'a éternué.' },
    scenes: {
      dents: [{ dit: ['Cinq dents de craie plantées dans la falaise, hautes comme des maisons. La mer les brosse deux fois par jour.', { qui: 'luffy', texte: 'Ça mange quoi, une île ?' }] }], wagonnet: [{ dit: ['Un wagonnet plein de blocs. Quelqu\'un a écrit dessus, au doigt : « Silence. » Quelqu\'un d\'autre a ajouté : « Atchoum. »'] }],
      galerie: [{ dit: ['L\'entrée d\'une galerie. Au fond, des barils à perte de vue, et un écriteau : « Interdit de fumer, d\'éternuer, et d\'avoir une bonne idée. »', { qui: 'smoker', texte: 'Je reste dehors.' }] }], poudre: [{ dit: ['Douze barils de poudre, bien rangés. Le treizième est vide. Il y a un chat dedans.'] }],
    },
    arrivee: ['Des falaises blanches, si blanches qu\'on cligne des yeux. Le ponton est couvert d\'une fine poussière. La moitié est de la craie.', { qui: 'nami', texte: 'Et l\'autre moitié ?' }, { qui: 'ace', texte: 'Je vais garder mes mains dans mes poches.' }],
    titre: 'La gencive', but: 'Bats Big Mom, Katakuri et leur chef d\'assaut, tout en haut de la falaise.', fin: 'La falaise tient encore debout. Elle a juste perdu une dent de lait.', mot: 'Si tu sens que ça vient, pense à autre chose. Pas à la poudre.',
  };
  return [craie];
})();
if (typeof module !== 'undefined') module.exports = HAUTE3;
