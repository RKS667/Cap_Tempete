// Zou : une ile qui marche. La patte de Zunesha, dans le brouillard. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE9 = (function () {
  'use strict';
  const repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });

  // --- mille ans de mousse, accroches a une patte grande comme une tour ----------------------------------------------------------
  const plateau = {
    id: 'plateau', nom: 'Zou', sous: 'Une île sur le dos d\'un éléphant. Il marche depuis mille ans', biome: 'jungle', semis: 'zou', taille: [46, 34], graine: 91, texte: 'Une île qu\'aucune boussole ne trouve. Elle bouge.',
    teintes: {
      sols: { nu: ['terre', ['#6c6458', '#887e6c', '#a49a84', '#c8c0a8']], herbe: ['herbe', ['#345c38', '#4c7c44', '#6ca054', '#98c46c', '#d0e8a0']], terre: ['terre', ['#74644c', '#907c5e', '#ac9874', '#ccbc98']], dalle: ['dalle', ['#6c6874', '#848090', '#a09ca8', '#c8c4cc']], crete: ['roche', ['#5c5864', '#767284', '#92909c', '#b8b4c0']] },
      soleil: ['#f4ecd8', 2.5, [-4, 9, 3]], ciel: ['#c4d8dc', '#5c6860', 1.7], voute: ['#8cb0c0', '#b4ccd4', '#d8e4e4', '#f8f8f0'], loin: '#b4c4c8', brume: ['#c8d4d4', 14, 34], brouillard: ['#d4dcdc', 0.7], eau: ['#2c5c70', '#4c8494', '#8cb8c0', '#f0f8f8'], bord: '#f4faf8', air: ['#ffffff', 'poussiere', 50],
    },
    traits: [
      ['terre', 23, 13.6, 18.4, 10.6, 0.14], ['terre', 9, 23, 5, 4.4, 0.1], ['terre', 17, 26, 4.4, 4, 0.1], ['terre', 30, 26, 4.4, 4, 0.1], ['terre', 37.6, 23, 5, 4.4, 0.1], ['quai', 22, 25, 3, 5], ['boite', 17, 4, 12, 6, '_'], ['sentier', 23, 25, 23, 9], ['sentier', 23, 18, 11, 18], ['sentier', 23, 18, 35, 18, 37, 22],
      ['fleurs', 30, 11, 5, 3], ['pre', 14, 20, 5, 2.4], ['pre', 33, 14, 4, 2.4], ['enclos', 7, 9, 6, 5, 10], ['bois', 13, 6, 3, 1.8, 0.2], ['bois', 34, 7, 3.4, 1.8, 0.2], ['bois', 36, 24, 2, 1.6, 0.16],
    ],
    poses: { D: [23, 29], F: [27, 20], C: [[9, 11], [38, 25]], R: [10, 13], X: [8, 24], J: [31, 9], a: [30, 16] },
    choses: [
      { cle: 'patte_ext', genre: 'chose', fige: true, decor: true, modele: 'patte_zou', x: 20, y: 5, l: 6, p: 3, invite: '' }, repere('banniere_zou', 'banniere_betes', 35, 20, 2, 1, 'Regarder la bannière', { fige: false }), repere('epave_zou', 'caisses', 13, 16, 1, 1, 'Fouiller les caisses'),
      jeu('bouee1', 'cloche_zou', 15, 13, 'Écouter la cloche', { teinte: 0 }), jeu('bouee2', 'cloche_zou', 36, 12, 'Écouter la cloche', { teinte: 1 }), jeu('bouee3', 'cloche_zou', 31, 26, 'Écouter la cloche', { teinte: 2 }),
      { cle: 'bouee_x', genre: 'chose', modele: 'cloche_zou', scene: 'bouee_vide', x: 28, y: 12, teinte: 3, invite: 'Écouter la cloche' }, { cle: 'bouee_y', genre: 'chose', modele: 'cloche_zou', scene: 'bouee_vide', x: 17, y: 26, teinte: 3, invite: 'Écouter la cloche' },
    ],
    meubles: [{ meuble: 'lampions_zou', x: 29, y: 22, l: 4, p: 1 }],
    gens: { grisou: { nom: 'Grisou, un vieux mink', id: 'v_zou_vieux', ou: [19, 21], sens: 1 } },
    epreuve: { genre: 'brume', nom: 'Les cloches du brouillard', cloches: ['bouee1', 'bouee2', 'bouee3'], ouie: 15, mots: ['Diling. La cloche est toute froide. Tu défais l\'algue qui la bâillonnait, et elle chante deux fois plus fort.', 'Diling, diling. Un crabe habitait dedans. Il sort, il te regarde, et il va habiter ailleurs.'], bravo: 'Trois cloches, trois notes. De là-haut, dans les nuages, quelqu\'un pourrait enfin savoir où est le bas.', puis: [{ gain: { ecus: 260, xp: 240 } }] },
    hote: {
      cle: 'grisou',
      salut: ['Qui va là ? Tu ne sens pas le poil. ... (Il renifle. Ses yeux restent fermés.) Moi, je suis né là-haut, sur le dos. Je vis en bas. Quarante ans que je n\'ose pas remonter. J\'ai le vertige.', { si: ['!ile:plateau'], texte: 'Je tiens les cloches. Quand quelqu\'un descend par la corde, il les entend, et il ne tombe pas dans la mer. Mais depuis deux semaines, elles se taisent. Et là-haut aussi, tout se tait. Ça, je n\'aime pas.' }, { si: ['ile:plateau'], texte: 'Je tiens les cloches. Quand quelqu\'un descend par la corde, il les entend, et il ne tombe pas dans la mer. Avec cette bataille, elles se sont encore étouffées. Moi, je ne vois rien. J\'entends, c\'est tout.' }, 'Il y en a trois vraies, dans le brouillard. Les autres sont des casseroles : c\'est pour les mouettes. Va leur rendre la voix, tu veux ?'],
      rappel: ['Ferme les yeux et écoute. Plus ça tinte fort, plus tu es près. Et si ça fait « bong », c\'est ma casserole à soupe. Rapporte-la, tiens.'],
      merci: ['(Il lève le nez. Les trois cloches se répondent.) La, si, ré. ... C\'est la berceuse de ma mère. Je les ai accordées dessus. Je ne te l\'avais pas dit, parce que je ne pleure pas devant les inconnus.', 'Prends celle-ci. C\'est la quatrième. Je la gardais pour le jour où j\'aurais le courage de remonter. Pends-la à ton mât : elle sonne juste avant le bon moment.'],
      apres: ['Il fait un pas toutes les huit secondes. Zunesha. Je le sens dans mes genoux. Mille ans qu\'il marche, et personne ne lui a jamais demandé où il allait.'],
      fete: ['Hier, je suis monté dans la nacelle. (Il tremble encore.) J\'ai gardé les yeux fermés. Oui, je sais : ils sont toujours fermés. Là-haut, ma sœur m\'a reconnu à l\'odeur. J\'ai DEUX petits-neveux.'],
    },
    quete: { nom: 'Les cloches du brouillard', faire: 'Dans le brouillard, retrouve à l\'oreille les trois vraies cloches de Grisou.', retour: 'Reparle à Grisou, près du ponton.', bilan: 'Trois cloches, et une berceuse de l\'autre côté des nuages.' },
    scenes: {
      bouee_vide: [{ dit: ['Bong. C\'est une casserole. Il reste un peu de soupe au fond. Elle date.'] }],
      banniere_zou: [{ dit: [{ si: ['!ile:plateau'], texte: 'Un crâne à cornes, sur un drap noir. L\'équipage aux Cent Bêtes. Quelqu\'un l\'a planté là comme on plante un écriteau : « À nous ».' }, { si: ['ile:plateau'], texte: 'Un crâne à cornes, sur un drap noir. Quelqu\'un a dessiné dessus, à la craie, deux longues oreilles et un sourire. C\'est un travail d\'enfant. C\'est très bien fait.' }] }],
      epave_zou: [{ dit: ['Des caisses vides, marquées d\'une tête de mort et de trois lettres : GAZ. Tu connais cette écriture. Tu l\'as vue sur une île moitié glace, moitié feu.'] }],
    },
    arrivee: ['Du brouillard, et une tour grise qui monte, qui monte, et qui ne finit pas. La tour a des ongles. Sous tes pieds, tout doucement, l\'île fait un pas.'],
    titre: 'Le peuple qui n\'avait rien dit', but: 'Tiens les deux drapeaux du front, et fais plier Jack.', fin: 'Le silence revient. Sous tes pieds, quelque chose d\'immense attend. Il attend qu\'on lui dise.', mot: 'J\'ai demandé mon chemin à l\'île. Elle a tourné la tête. J\'ai eu si peur que j\'ai dit merci. Elle sentait la pluie. A.',
  };

  return [plateau];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE9;
