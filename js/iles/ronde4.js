// La Ronde, suite : la Falaise du Duel. Lieux, habitants et histoires originaux.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var RONDE4 = (function () {
  'use strict';
  const repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- une falaise en marches, taillee en pointe de lame ------------------------------------------------------------
  const LECON = ['lame_fleuret', 'lame_estoc', '!epreuve'], plusTard = { nom: 'Plus tard' };
  const duel = {
    id: 'duel', nom: 'Falaise du Duel', sous: 'Trois leçons, dont une assise', biome: 'plage', semis: 'lames', taille: [36, 35], graine: 31, texte: 'Trois lames plantées au sommet. Leurs propriétaires attendent.',
    teintes: { sols: { nu: ['terre', ['#8a6a4a', '#a98659', '#c6a26d', '#e2c48c']], herbe: ['herbe', ['#7a6a2c', '#a08c38', '#c8b04c', '#e6d06c', '#f8ecaa']], terre: ['terre', ['#7c5a44', '#987258', '#b48d6e', '#d0ab8a']], dalle: ['dalle', ['#5a5560', '#77717c', '#968f98', '#b8b1b4']], crete: ['roche', ['#4a4552', '#645e6c', '#827a88', '#a49ba4']] }, soleil: ['#ffb070', 3, [-7, 5, 2]], ciel: ['#ffd0a0', '#6a5a80', 1.5], voute: ['#4a3a6a', '#b0607a', '#f09a6a', '#ffd890'], brume: ['#f0b088', 26, 56], eau: ['#3a4a80', '#6a6aa0', '#f0a890', '#fff0d8'], air: ['#ffe0a0', 'poussiere', 70] },
    traits: [['terre', 18, 25, 14.4, 6.2, 0.4], ['terre', 18, 17, 10.6, 7, 0.25], ['terre', 18, 9, 6.6, 6.4, 0.2], ['palier', 1, 1, 1, 34, 19], ['palier', 2, 1, 1, 34, 10], ['marches', '/', 17, 20, 3], ['marches', '/', 17, 11, 3], ['boite', 14, 4, 9, 5, '_'], ['pre', 18, 26, 12, 4], ['pre', 12, 16, 3, 3], ['pre', 24, 16, 3, 3], ['enclos', 5, 22, 5, 4, 7], ['enclos', 26, 22, 5, 4, 28], ['quai', 17, 29, 3, 4], ['sentier', 18, 29, 18, 21], ['sentier', 18, 19, 18, 12], ['sentier', 18, 27, 7, 27, 7, 26], ['sentier', 18, 27, 28, 27, 28, 26], ['sentier', 18, 16, 12, 16], ['sentier', 18, 16, 24, 16], ['bois', 18, 24, 14, 8, 0.07], ['bois', 18, 16, 10, 6, 0.05], ['rocaille', 18, 20, 14, 12, 0.03]],
    poses: { D: [18, 33], B: [21, 9], G: [18, 7], F: [22, 25], C: [[7, 23], [28, 23], [26, 18]], S: [7, 25], V: [28, 25], X: [11, 18], J: [21, 13], a: [14, 28], b: [21, 18], c: [15, 13], 1: [25, 28] },
    choses: [
      repere('lame1', 'lame_plantee', 15, 5, 1, 1, 'Lire la pierre', { sorte: 0 }), repere('lame2', 'lame_plantee', 18, 4, 1, 1, 'Lire la pierre', { sorte: 1 }), repere('lame3', 'lame_plantee', 21, 5, 1, 1, 'Lire la pierre', { sorte: 2 }),
      repere('ratelier', 'ratelier', 10, 14, 2, 1, 'Regarder les sabres', { troupe: ['marine_sabreur', 'pirate_recrue', 'marine_sabreur'], gagne: ['lame_fleuret'] }), repere('tambour', 'tambour', 26, 15, 1, 1, 'Regarder le tambour', { troupe: ['hache'], gagne: ['lame_estoc'] }), { cle: 'sieste', genre: 'chose', fige: true, modele: 'banc', x: 12, y: 24, l: 2, p: 1, invite: 'Regarder le banc' },
    ],
    gens: { taillade: { nom: 'Vieux Taillade', id: 'v_taillade', ou: [14, 25], sens: 1 }, fleuret: { nom: 'Maître Fleuret', id: 'v_fleuret', ou: [12, 15], sens: 1 }, estoc: { nom: 'Dame Estoc', id: 'v_estoc', ou: [24, 15], sens: -1 } },
    epreuve: { genre: 'recit', nom: 'Trois leçons', bravo: 'Trois leçons, trois saluts. Le tambour bat un coup, sans personne derrière.' },
    hote: {
      cle: 'taillade', salut: ['Tu montes voir les lames ? Tout le monde monte voir les lames. Redescendre, c\'est plus rare, à cause des marches.', 'Nous sommes trois à garder l\'escalier. Fleuret aime la vitesse. Estoc aime la force. Moi, j\'aime qu\'on me laisse finir ma sieste.', 'Prends leur leçon à chacun, puis reviens prendre la mienne. Elle est courte.'],
      etapes: [{
        si: ['lame_fleuret', 'lame_estoc'], signe: '!', dit: ['Bon. La troisième leçon. Voilà mon sabre, sur mes genoux. Voilà le tien, à ton côté. Il n\'y a que nous. Qu\'est-ce que tu fais ?'],
        choix: [
          { nom: 'Dégainer', dit: ['Tu n\'as pas fini ton geste que son fourreau est posé sur ton épaule. « Perdu », dit-il gentiment. « Recommence quand tu voudras. »'] }, { nom: 'Attendre qu\'il dégaine', dit: ['Vous attendez. Le vent passe. Un oiseau se pose sur lui, puis sur toi. « Presque », dit-il. « Mais tu attends encore pour gagner. »'] },
          { nom: 'Poser ton arme et t\'asseoir', dit: ['Il te fait une place au soleil. « Voilà. Le plus dur, dans un duel, c\'est de trouver une raison de ne pas le faire. »'], puis: [{ fait: 'epreuve' }, { gain: { ecus: 110, xp: 80 } }] },
        ],
      }],
      rappel: ['Fleuret est sur la terrasse, à gauche. Estoc, à droite. Ne les confonds pas. Ils ne se parlent plus depuis qu\'on les a confondus.'], merci: ['Tu es encore là ? Bien. Les deux autres m\'ont dit du bien de toi. Séparément, bien sûr.', 'Prends ces trois lames croisées. Elles ne coupent plus. Accrochées à ta proue, elles rappellent aux gens qu\'elles pourraient.'],
      apres: ['Un soir, on a demandé notre chemin, tous les trois, à une dame avec une lanterne. Fleuret cherchait un adversaire. Estoc, une raison. Moi, un lit. On a marché du même pas, et on est restés.'], fete: ['J\'ai suivi ton combat d\'un œil. L\'autre dormait. C\'est le plus beau compliment que je sache faire.'],
    },
    quete: { nom: 'Trois leçons', faire: 'Prends les leçons de Fleuret et d\'Estoc sur la première terrasse, puis celle du Vieux Taillade, en bas.', retour: 'Reparle au Vieux Taillade, près de son banc.', bilan: 'Trois leçons, dont une sans dégainer.' },
    scenes: {
      fleuret: [
        { si: ['lame_fleuret'], dit: ['Tu as vu leurs pieds ? Non ? Eux non plus. C\'est le sujet de la leçon de demain.'] }, { si: ['!hote_vu'], dit: ['Pas maintenant. Je compte mes pas. Dix-sept. Dix-huit. Va voir le vieux, en bas. Dix-neuf.'] },
        { signe: '!', dit: ['La vitesse, jeune pousse ! Mes trois élèves vont te montrer. Moi, je regarde : j\'ai un tour de rein.'], choix: [{ nom: 'Prendre la leçon', puis: [{ combat: 'ratelier' }] }, plusTard] },
      ],
      estoc: [
        { si: ['lame_estoc'], dit: ['Tu tiens debout. C\'est la moitié du travail. L\'autre moitié, c\'est de recommencer demain.'] }, { si: ['!hote_vu'], dit: ['Non. D\'abord, tu salues le vieux, en bas. Il fait semblant de dormir, mais il compte les impolis.'] },
        { signe: '!', dit: ['Un seul adversaire. Le mien ne court pas. Il n\'en a jamais eu besoin.'], choix: [{ nom: 'Prendre la leçon', puis: [{ combat: 'tambour' }] }, plusTard] },
      ],
      ratelier: [{ dit: ['Des sabres en bois, tous usés au même endroit. Un seul est neuf. Il porte une étiquette : « Celui qui gagne. »'] }], tambour: [{ dit: ['Un tambour pour marquer le début des duels. Il n\'y en a pas pour la fin. On la remarque toute seule.'] }], sieste: [{ dit: ['Un banc creusé par vingt ans de siestes. Il a la forme exacte du Vieux Taillade.'] }],
      lame1: [{ dit: ['La première lame est droite. Dans la pierre, on a gravé : « Pour une promesse. »'] }], lame2: [{ dit: ['La deuxième est courbe. Dessous : « Pour voir jusqu\'où. »'] }], lame3: [{ dit: ['La troisième est cassée net. Dessous : « Pour rien, finalement. C\'était bien quand même. »', { qui: 'zoro', texte: 'Celle-là, je l\'aime bien.' }] }],
    },
    arrivee: ['Une falaise en marches, comme un escalier pour géant. Tout en haut, trois lames plantées dans la pierre attrapent le soleil du soir.', { qui: 'zoro', texte: 'Ah. Enfin des vacances.' }, { qui: 'luffy', texte: 'On fait la course jusqu\'en haut ?' }],
    titre: 'Les trois lames', but: 'Bats Mihawk, Shanks et Rayleigh, au sommet.', fin: 'Les trois lames n\'ont pas bougé. Toi, un peu.', mot: 'Celui qui monte ici pour gagner redescend avec des bleus. Celui qui monte pour apprendre aussi, mais il sait pourquoi.',
  };

  return [duel];
})();
if (typeof module !== 'undefined') module.exports = RONDE4;
