// La Mer Haute, debut : la Passe des Dormeurs, le Banc des Miroirs. Lieux, habitants et histoires originaux.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var HAUTE1 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- deux rives face a face, et un chenal ou tout dort ----------------------------------------------------------
  const GEANTS = [[29, 10], [34, 12], [29, 15], [34, 17], [29, 20], [33, 22]], BRINDILLES = [[34, 9], [33, 10], [31, 11], [32, 11], [31, 13], [29, 16], [33, 16], [32, 17], [30, 18], [31, 18], [33, 19], [34, 19], [32, 20], [31, 21]];
  const passe = {
    id: 'passe', nom: 'Passe des Dormeurs', sous: 'Marche. Ne cours pas.', biome: 'port', semis: 'dormeurs', taille: [44, 31], graine: 14, texte: 'Des navires à l\'ancre, voiles roulées, équipages endormis debout. Le bruit les réveille.',
    teintes: { sols: { nu: ['dalle', ['#3c4560', '#525d7c', '#6d7997', '#8f9bb5']], herbe: ['herbe', ['#24414f', '#335a66', '#4b7a80', '#719c9a', '#a6c6bc']], terre: ['terre', ['#3f4256', '#565a70', '#72768c', '#9498aa']], dalle: ['planche', ['#3a3140', '#55475a', '#736277', '#968397']], crete: ['roche', ['#2a3048', '#3f4763', '#5a6381', '#8089a4']] }, soleil: ['#c4d2ff', 2.3, [4, 8, 3]], ciel: ['#a8bcec', '#2c3450', 1.7], voute: ['#0f1734', '#22305e', '#4a5f98', '#96a8d4'], etoiles: true, brume: ['#4d5f92', 24, 52], eau: ['#16264e', '#28447c', '#6f92cc', '#e4ecff'], air: ['#e4ecff', 'poussiere', 40] },
    traits: [['forme', '.', 4, 9, 9, 3, 16, 3, 16, 27, 10, 28, 4, 22], ['forme', '.', 27, 3, 34, 3, 40, 9, 40, 26, 36, 29, 27, 28.5, 27, 24.5, 28.6, 23.5, 28.6, 8, 27, 7], ['boite', 15, 4, 13, 3, '_'], ['quai', 15, 19, 5, 3], ['pre', 8, 13, 3, 7], ['pre', 37, 14, 2.4, 6], ['enclos', 5, 7, 5, 4, 7], ['enclos', 35, 21, 5, 4, 37], ['boite', 36, 8, 1, 13, '#'], ['sentier', 15, 20, 12, 20, 12, 5, 14, 5], ['sentier', 28, 5, 30, 5, 30, 7], ['sentier', 12, 20, 12, 25], ['bois', 9, 16, 4, 9, 0.08], ['rocaille', 10, 16, 5, 10, 0.03]],
    poses: { D: [20, 20], B: [14, 25], G: [12, 26], F: [14, 17], C: [[7, 8], [37, 22], [38, 19]], S: [7, 10], V: [37, 24], X: [6, 20], J: [28, 25], a: [12, 11], b: [21, 5], c: [38, 13] },
    choses: [
      ...GEANTS.map(([x, y], i) => ({ cle: 'geant' + i, genre: 'chose', modele: 'jeu_dormeur', x, y, l: 2, p: 1, jeu: 'dormeur', invite: 'Regarder le géant', teinte: i })), ...BRINDILLES.map(([x, y], i) => ({ cle: 'brin' + i, genre: 'chose', modele: 'jeu_brindilles', x, y, jeu: 'brindille', plat: true, invite: 'Regarder', teinte: i % 3 })),
      jeu('oreiller', 'jeu_oreiller', 31, 26, 'Prendre l\'oreiller'), repere('nef1', 'nef_endormie', 21, 7, 4, 2, 'Regarder le navire', { teinte: 0, acces: { dx: 1, dy: -1 } }), repere('nef2', 'nef_endormie', 16, 23, 4, 2, 'Regarder le navire', { teinte: 1, acces: { dx: -1, dy: 1 } }), repere('berceau', 'chaise_berceuse', 13, 21, 1, 1, 'Regarder la chaise', { fige: false }),
    ],
    gens: { berceline: { nom: 'Berceline, veilleuse', id: 'v_berceline', ou: [14, 21], sens: 1 } },
    epreuve: { genre: 'sommeil', nom: 'L\'oreiller du géant', dormeurs: GEANTS.map(([x, y]) => [x + 0.5, y]), rayon: 4, abri: [30, 7], but: 'oreiller', son: 'pas', chute: 'seisme', mot: 'Un géant ouvre un œil. Tu te retrouves à l\'entrée, bordé jusqu\'au menton.', consigne: 'Marche, et contourne les brindilles.', bravo: 'Tu soulèves l\'oreiller. Il pèse le poids d\'un petit âne. Derrière toi, six géants respirent ensemble, comme une seule marée.', puis: [{ gain: { ecus: 120, xp: 95 } }] },
    hote: {
      cle: 'berceline', salut: ['Chhht. Moins fort. Encore moins. Voilà. Là, c\'est parfait, je ne t\'entends plus du tout.', 'Je chante pour les géants de pierre. Cent ans qu\'ils dorment, et les équipages des navires avec eux. Mais depuis lundi, il y en a un qui ronfle faux : il a perdu son oreiller.', 'Il est tout au bout de l\'autre rive. Passe par la digue. Marche, ne cours pas, et contourne les brindilles. S\'ils se réveillent, ils ne sont pas méchants. Juste très lourds.'],
      rappel: ['Sur la pointe des pieds. Et si l\'un d\'eux remue, ne bouge plus, et pense à du coton.'], merci: ['Son oreiller ! Oui, c\'est du granit. Ils ne supportent pas le mou.', 'J\'en ai taillé un petit pour ton équipage. On y dort comme une pierre. Au matin, vérifie quand même que tout le monde respire.'],
      apres: ['Il ronfle juste, maintenant. Écoute : il fait la basse. Ça me change la vie, j\'étais fatiguée de faire les deux voix.'], fete: ['Tu t\'es battu sans réveiller personne. Enfin si, un pouce. Il s\'est rendormi.'],
    },
    quete: { nom: 'L\'oreiller du géant', faire: 'Traverse la rive des géants endormis sans courir et sans marcher sur les brindilles, et prends l\'oreiller.', ou: 'oreiller', retour: 'Rapporte l\'oreiller à Berceline, près du ponton.', bilan: 'Le géant ronfle de nouveau juste.' },
    scenes: {
      ...Object.fromEntries(GEANTS.map((_, i) => ['geant' + i, [{ dit: [['Un géant de granit, couché sur le côté. Un nid est installé dans son oreille.', 'Un géant de granit. Il suce son pouce. Personne n\'en parlera.', 'Un géant de granit. Il sourit. Il rêve sûrement d\'une montagne.', 'Un géant de granit, roulé en boule. On dirait une colline qui a froid.', 'Un géant de granit. Il a gardé ses bottes.', 'Un géant de granit. Il ronfle, mais faux. C\'est lui.'][i]] }]])),
      nef1: [{ dit: ['Un navire à l\'ancre, voiles roulées. À la barre, un marin dort debout, la main levée, au milieu d\'une phrase.', { qui: 'luffy', texte: 'On finit sa phrase pour lui ?' }] }], nef2: [{ dit: ['Sur ce navire-là, tout l\'équipage dort en file, du plus grand au plus petit. Le dernier est un chat.'] }], berceau: [{ dit: ['Une chaise à bascule. Elle se balance toute seule, très lentement, au rythme de l\'eau.'] }],
    },
    arrivee: ['La nuit, sans vent. Des navires à l\'ancre, voiles roulées. Quelqu\'un chante, très bas, de l\'autre côté de l\'eau.', { qui: 'luffy', texte: 'Ohé ! Y a quelqu\'u... mmpf.' }, { qui: 'nami', texte: 'Un mot de plus, et tu dors dans le canot.' }],
    titre: 'La garde de nuit', but: 'Bats Law, Marco et Barbe Blanche, au sud de la rive ouest.', fin: 'Le port ronfle toujours. Tu as gagné sans élever la voix.', mot: 'Berceuse pour géant. Commencer bas, finir plus bas. S\'il bâille, continuer. S\'il chante, partir.',
  };

  return [passe];
})();
if (typeof module !== 'undefined') module.exports = HAUTE1;
