// Dressrosa : le pays de l'amour, de la passion et des jouets. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE8 = (function () {
  'use strict';
  const repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- une cote de tournesols, et des fees qui volent tout -----------------------------------------------------------------------
  const marche = {
    id: 'marche', nom: 'Dressrosa', sous: 'Le pays de l\'amour, de la passion et des jouets', biome: 'port', semis: 'tournesol', taille: [46, 34], graine: 71, texte: 'On y danse, on y mange, on y tombe amoureux. Et les jouets marchent dans la rue, comme tout le monde.',
    teintes: {
      sols: { nu: ['terre', ['#b8844c', '#d0a060', '#e4bc7c', '#f8dca4']], herbe: ['herbe', ['#4c7a30', '#6c9a3c', '#94bc50', '#c4dc74', '#f0f0a8']], terre: ['terre', ['#c08c58', '#d8a870', '#ecc490', '#fce4b8']], dalle: ['dalle', ['#b89474', '#d0b08c', '#e4ccaa', '#f8ecd0']], crete: ['roche', ['#94684c', '#b4885f', '#d0a87c', '#ecd0a4']] },
      soleil: ['#ffe8b8', 3.1, [-4, 9, 3]], ciel: ['#a8d8f4', '#a4845c', 1.55], voute: ['#3c8cd0', '#70b8e8', '#b4e0f4', '#fff4d0'], loin: '#a8c4c0', brume: ['#e8dcb8', 30, 64], eau: ['#1c74a8', '#38a0c8', '#84d4e0', '#fffcec'], bord: '#fffaf0', air: ['#ffd848', 'poussiere', 40],
    },
    traits: [
      ['terre', 23, 16.5, 20, 12.4, 0.2], ['eau', 5, 24, 7, 4.6], ['eau', 42, 9, 5, 3.4], ['terre', 35, 26, 7, 3.4, 0.2], ['mont', 12, 4, 8, 2.4], ['mont', 34, 5, 6, 2], ['boite', 19, 5, 8, 5, '_'], ['quai', 21, 27, 3, 5], ['sentier', 22, 27, 22, 9], ['sentier', 22, 17, 9, 14], ['sentier', 22, 20, 35, 24],
      ['fleurs', 14, 18, 5, 3], ['fleurs', 30, 14, 5, 3], ['pre', 32, 19, 5, 3], ['enclos', 5, 13, 6, 5, 8], ['bois', 27, 10, 3, 1.8, 0.2], ['bois', 38, 25, 3, 2, 0.2],
    ],
    poses: { D: [22, 31], F: [27, 25], C: [[7, 15], [38, 27]], R: [8, 17], X: [37, 18], J: [16, 11], a: [30, 23] },
    choses: [
      repere('moulin_dress', 'moulin_dress', 34, 12, 3, 2, 'Regarder le moulin'), { cle: 'carriole', genre: 'chose', fige: true, decor: true, modele: 'carriole_fleurs', x: 18, y: 22, l: 2, p: 1, invite: '' }, repere('avis_royal', 'avis_royal', 25, 22, 1, 1, 'Lire l\'avis'),
    ],
    meubles: [{ meuble: 'pot_dress', x: 20, y: 11 }, { meuble: 'pot_dress', x: 25, y: 11, teinte: 1 }, { meuble: 'pot_dress', x: 20, y: 25, teinte: 2 }],
    gens: { fleuriste: { nom: 'Une marchande de tournesols', id: 'v_dress_fleuriste', ou: [19, 20], sens: 1 } },
    epreuve: { genre: 'gibier', nom: 'La fée voleuse', bete: 'v_dress_fee', vole: false, allure: 9, prises: 3, peur: 4.6, perchoirs: [[12, 12], [30, 17], [13, 21], [36, 21], [28, 22], [17, 13]], consigne: 'Approche de la fée en marchant', fuite: 'Un courant d\'air, un petit rire, et plus rien. Elle t\'a entendu courir. Approche en marchant.', son: 'recrue', bravo: 'Tu la tiens ! C\'est un tout petit monsieur, avec une queue touffue et un sac trois fois plus gros que lui. Il fond en larmes. « S\'il vous plaît, ne dites à PERSONNE que je n\'ai pas d\'ailes. »', puis: [{ gain: { ecus: 250, xp: 230 } }] },
    hote: {
      cle: 'fleuriste',
      salut: ['Bienvenue à Dressrosa ! Un tournesol ? Je vous l\'offre ! ... Ah. Non. Je vous l\'aurais offert. Il était dans ma main. (Sa main est vide.) C\'est une fée. Elles passent comme le vent, et elles prennent ce qui leur plaît.', 'On ne se plaint jamais des fées, ici. C\'est la tradition. Elles protègent le pays depuis neuf cents ans. Mais elles m\'ont pris la clef de la carriole. Et vous... (Elle regarde ta ceinture.) ... vous aviez une gourde, non ?'],
      rappel: ['Cherchez un sac qui court tout seul dans les tournesols. Et marchez ! Une fée entend courir à trente pas. Moi, je ne regarde pas. Je n\'ai rien vu. Je n\'ai jamais rien vu.'],
      merci: ['Ma CLEF ! Et votre gourde ! Et... c\'est à qui, cette fourchette ? Et ces onze chapeaux ? ... Vous l\'avez VUE ? Elle a des ailes ? Dites-moi qu\'elle a des ailes.', 'Tenez, elle a oublié son sac. Il est tout petit, et on y met une armoire. Pendez-le dans la cale : il se remplit tout seul, à chaque port. Ne demandez pas comment.'],
      apres: ['J\'ai laissé une tarte sur le muret, hier soir. Ce matin, il y avait l\'assiette, lavée. Et un tout petit mot : « Encore ».'],
      fete: ['Mon frère était un jouet. Un canard à roulettes. Il était dans MA cuisine depuis huit ans, et je lui disais « pousse-toi ». ... Il m\'a dit bonjour, ce matin. Avec sa voix.'],
    },
    quete: { nom: 'La fée voleuse', faire: 'Une fée a pris ta gourde. Attrape le sac qui court dans les tournesols, sans courir toi-même.', ou: 'fleuriste', retour: 'Rapporte la clef à la marchande de tournesols.', bilan: 'Une clef, une gourde, une fourchette, et onze chapeaux.' },
    scenes: {
      moulin_dress: [{ titre: 'Le moulin', dit: [{ si: ['!sugar_ko'], texte: 'Il moud du grain, il sent le pain chaud. Au pied du mur, un petit cheval de bois est attaché à un anneau. Il a l\'air triste, pour un cheval de bois. Il a l\'air de quelqu\'un.' }, { si: ['sugar_ko'], texte: 'Il moud du grain, il sent le pain chaud. Au pied du mur, un anneau vide, et une corde qui pend. Dedans, un grand gaillard mange une tartine. Il en est à la neuvième. Personne ne le presse.' }] }],
      avis_royal: [{ titre: 'Avis aux voyageurs', dit: ['« Un : à minuit, les humains rentrent chez les humains, et les jouets chez les jouets. Deux : un jouet n\'entre jamais chez un humain. » En dessous, quelqu\'un a gravé avec l\'ongle, tout petit : « papa ».'] }],
    },
    arrivee: ['Ça sent la fleur, l\'ail et la sauce tomate. Une guitare joue quelque part. Sur le chemin, un ours en peluche te croise, soulève son chapeau, et continue sa route.'],
    titre: 'Le roi des fils', but: 'Fais tomber Donquixote Doflamingo de son toit.', fin: 'Les fils lâchent, un par un. Au-dessus de la ville, il n\'y a plus que le ciel.', mot: 'Un ours en peluche m\'a demandé si je connaissais sa femme. J\'ai ri. Il a dit merci quand même. J\'aurais dû lui demander son nom. A.',
  };

  return [marche];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE8;
