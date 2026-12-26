// Grand Line, suite : Jaya, puis l'ile du ciel. D'apres les lieux du manga ; paroles et petites quetes de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE3 = (function () {
  'use strict';

  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });

  // --- une ville de pirates ou il fait toujours beau, et ou il manque toujours une chaise ------------------------------
  const coques = {
    id: 'coques', nom: 'Mock Town', sous: 'Jaya. Une bagarre offerte pour une chambre louée', biome: 'plage', semis: 'palmeraie', taille: [42, 26], graine: 29, texte: 'Une ville où les pirates viennent dépenser, se battre et se moquer. Surtout des rêves des autres.',
    teintes: { sols: { nu: ['sable', ['#c8a870', '#dcc088', '#ecd8a4', '#f8eac4', '#fff6dc']], herbe: ['herbe', ['#2f6a44', '#458a4c', '#68a854', '#98c864', '#cce488']], terre: ['terre', ['#a87c50', '#c09464', '#d6ae7c', '#e8c89c']], dalle: ['planche', ['#7a5638', '#96704a', '#b48c60', '#d0ac7c']] }, soleil: ['#fff0cc', 3.1, [-5, 8, 3]], ciel: ['#c4ecff', '#c8b888', 1.5], voute: ['#2c94d8', '#5cb8e4', '#a8e0ec', '#f8f0d0'], brume: ['#d8f0f0', 26, 58], air: ['#ffffff', 'poussiere', 40], eau: ['#1a86a8', '#48b8c8', '#c0f0e8', '#ffffff'] },
    traits: [
      ['terre', 20, 11.6, 18.4, 9.8, 0.35], ['terre', 34, 6.4, 4.6, 4, 0.1], ['mont', 20, 1.2, 15, 1.4], ['boite', 9, 8, 22, 8, '_'], ['boite', 14, 17, 17, 3, '_'], ['boite', 14, 20, 17, 6, '~'], ['boite', 18, 20, 4, 3, '_'],
      ['boite', 37, 11, 5, 3, ':'], ['sentier', 19, 12, 41, 12], ['enclos', 3, 5, 6, 5, 6], ['enclos', 30, 3, 8, 7, 34], ['sentier', 9, 12, 6, 14], ['sentier', 6, 13, 6, 10], ['pre', 5, 16, 4, 2], ['bois', 34, 16, 6, 4, 0.1], ['bois', 6, 14, 5, 6, 0.08],
    ],
    poses: { D: [19, 22], G: [27, 10], B: [29, 8], F: [10, 18], C: [[36, 17], [5, 7]], R: [6, 9], X: [35, 7], J: [28, 5], a: [12, 14] }, plus: { G1: { si: [['hyenes_battues', 'ile:coques']] } },
    choses: [
      { cle: 'plat', genre: 'chose', modele: 'plat_tarte', x: 33, y: 4, jeu: true, invite: 'Reprendre le plat' }, { cle: 'merry', genre: 'chose', modele: 'merry', x: 22, y: 20, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: -1, dy: 0 }, si: ['!noland_su'] },
      { cle: 'affiche', genre: 'chose', modele: 'panneau', x: 29, y: 14, invite: 'Lire l\'affiche' },
    ],
    meubles: [{ meuble: 'grand_palmier', x: 10, y: 16 }, { meuble: 'grand_palmier', x: 32, y: 16 }, { meuble: 'tonneau', x: 17, y: 10 }, { meuble: 'tonneau', x: 9, y: 11 }, { meuble: 'caisses', x: 28, y: 18 }, { meuble: 'caisses', x: 15, y: 18 }, { meuble: 'parasol', x: 21, y: 14 }, { meuble: 'lampadaire', x: 14, y: 16 }, { meuble: 'lampadaire', x: 26, y: 16 }],
    gens: { griotte: { nom: 'Griotte, pâtissière', id: 'v_tarte', ou: [23, 9], sens: 1 }, docq: { nom: 'Doc Q', id: 'doc_q', ou: [15, 13], sens: 1, masque: { si: ['chef:doc_q'], nom: 'Un client pressé', id: 'v_mouette_tireur' } } },
    epreuve: { genre: 'guet', nom: 'Le plat à tarte', but: 'plat', portee: 5, abri: [33, 12], gardes: [{ id: 'pirate_recrue', x: 35, y: 8, regards: 'ooso', tenue: 1700, decale: 400 }, { id: 'pirate_tireur', x: 32, y: 6, regards: 'sos', tenue: 1900, decale: 900 }], consigne: 'Reprends le plat sans être vu', mot: '« Hé ! C\'est à NOUS, ça ! » On te raccompagne au bout de la rue, avec de la crème dans les cheveux.', son: 'parfait', bravo: 'Le plat est vide. Il est même LÉCHÉ. Mais il n\'est pas cassé, et personne ne t\'a vu passer. Sauf une mouette. Elle ne dira rien.', puis: [{ gain: { ecus: 120, xp: 95 } }] },
    hote: {
      cle: 'griotte', salut: ['Tarte aux cerises ! La meilleure de Jaya ! La seule, d\'ailleurs. Les autres pâtissiers ont tenu une semaine.', 'Les Hyènes sont passées. Elles ont pris la tarte. Ça, d\'accord, elle est faite pour ça. Mais elles ont pris le PLAT. Il était à ma grand-mère.', 'Il est chez eux, à l\'est de la place. Deux types le gardent. Un plat ! Avec deux gardes ! Passe quand ils regardent ailleurs.'],
      rappel: ['À l\'est de la place. Regarde où ils regardent, et marche là où ils ne regardent pas. C\'est tout le secret. Pour la tarte aussi, il y a un secret. Celui-là, je le garde.'],
      merci: ['Le plat de Mémé ! Et propre ! C\'est la première fois qu\'une hyène fait la vaisselle.', 'Tiens. Un bout de l\'épave d\'galion tombé du ciel, ce matin. Il a volé jusqu\'à mon étal. Le bois est vieux de deux cents ans et il est TOUT sec. Fixe ça sur ta coque.'],
      apres: ['On m\'en a commandé cinquante, à emporter, pour un radeau. Un RADEAU ! Ils ont payé, eux.'], fete: ['Le chef des Hyènes est par terre, et la ville est toute calme. J\'ai vendu quarante parts. Les gens parlent moins fort quand ils mâchent.'],
    },
    quete: { nom: 'Le plat à tarte', faire: 'Les Hyènes ont pris le plat de Griotte. Traverse leur cour, à l\'est de la place, sans te faire voir.', ou: 'plat', retour: 'Rends son plat à Griotte, sur la place de Mock Town.', bilan: 'Le plat de Mémé est rentré. La tarte aussi, mais dans l\'autre sens.' },
    scenes: {
      docq: [
        { si: ['pomme_mangee'], dit: ['(Il tousse.) Tu as de la chance. C\'est une maladie comme une autre. (Il tousse encore. Son cheval tousse aussi.)'] },
        { signe: '!', dit: ['(Un homme très pâle, sur un cheval très pâle. Ils ont tous les deux l\'air d\'avoir mal dormi. Il te tend un panier de pommes.)', 'Une pomme ? Si tu as de la chance, tu vivras. Si tu n\'en as pas... (Il hausse les épaules. Ça le fait tousser.)'], choix: [{ nom: 'Prendre la plus rouge', dit: ['Elle est très bonne. Derrière toi, quelqu\'un croque dans la sienne. La rue fait BOUM. Doc Q te regarde longtemps. « Tu en as. »'], puis: [{ fait: 'pomme_mangee' }, { son: 'canon' }, { gain: { ecus: 40 } }] }, { nom: 'Dire non merci, poliment', dit: ['« C\'est aussi une réponse. » Il repart au pas. Une maison plus loin, la rue fait BOUM. Tu gardes un petit goût de pomme dans la bouche.'], puis: [{ fait: 'pomme_mangee' }] }] },
      ],
      affiche: [{ si: ['ile:coques'], titre: 'Une affiche', dit: ['« AUBERGE. On loue des chaises. » Dessous, quelqu\'un a ajouté à la main : « et on répare les plafonds. Demander aux Hyènes. »'] }, { titre: 'Une affiche', dit: ['« BIENVENUE À MOCK TOWN. Aujourd\'hui : 1 meurtre, 4 bagarres, 0 livre lu. » Le zéro est repeint tous les matins.'] }],
      merry: [{ dit: ['Le Merry a perdu un bout de bastingage et gagné un morceau de galion. Un marteau, vite, avant que le reste suive.'] }],
    },
    arrivee: ['Des palmiers, des façades peintes, un orchestre. On dirait des vacances. Puis quelqu\'un traverse une fenêtre, et l\'orchestre ne s\'arrête même pas.'],
    titre: 'Ceux qui rient des rêves', but: 'Bats Bellamy la Hyène, sur la place de Mock Town.', fin: 'Plus personne ne rit à Mock Town. On regarde tous le ciel.', mot: 'Il y a, dans cette ville, soixante-deux médecins. Aucun n\'est là pour soigner. Je dors sur le navire. H.',
  };

  // --- une plage de nuages, dix mille metres au-dessus de la mer, ou l'on dit bonjour en disant « Heso » -----------------
  const DURS = [[7, 12], [4, 8], [11, 11], [13, 12], [8, 9], [12, 9], [5, 10]]; // cinq glissades au mieux, aucun piege (cherche au solveur)
  const voliere = {
    id: 'voliere', nom: 'Angel Island', sous: 'Skypiea. Dix mille mètres au-dessus de la mer', biome: 'neige', semis: 'celeste', taille: [43, 27], graine: 31, texte: 'Un pays posé sur les nuages. On y vit bien, on y parle bas, et on ne prononce pas le nom de Dieu.',
    teintes: { sols: { nu: ['neige', ['#d4dcec', '#e4eaf6', '#f2f5fb', '#fbfcff', '#ffffff']], herbe: ['herbe', ['#8cc48c', '#a8d8a0', '#c4e8b4', '#dcf4cc', '#f0fce4']], terre: ['sable', ['#e0d0b0', '#ecdec4', '#f6ecd8', '#fdf8ea']], dalle: ['dalle', ['#d8ccb4', '#e6dcc8', '#f2eadc', '#fcf8f0']], glace: ['glace', ['#6ca8dc', '#8cc0ec', '#a8d4f6', '#c8e6fc', '#ecf8ff']], crete: ['roche', ['#c4d0e4', '#d8e2f0', '#ecf2fa', '#ffffff']] }, soleil: ['#fff6e0', 3, [-4, 9, 3]], ciel: ['#d0eaff', '#c8d4e8', 1.55], voute: ['#1668cc', '#3c96e6', '#8cccf6', '#e8f6ff'], brume: ['#e4f0fc', 26, 60], loin: '#d4e6f8', air: ['#ffffff', 'poussiere', 50], eau: ['#a8c8ea', '#d0e2f4', '#ffffff', '#ffffff'], bord: '#ffffff' },
    traits: [
      ['terre', 21, 11.6, 19.6, 9.8, 0.35], ['mont', 21, 1.2, 15, 1.4], ['boite', 1, 5, 13, 14, '~'], ['boite', 4, 8, 10, 8], ['glace', 4, 8, 10, 8], ['boite', 18, 8, 15, 9, '_'], ['boite', 18, 19, 17, 6, '~'], ['boite', 19, 17, 4, 5, '_'],
      ['sentier', 33, 12, 41, 12], ['sentier', 14, 12, 18, 12], ['pre', 34, 8, 3, 2], ['pre', 16, 16, 2, 1.5], ['enclos', 32, 13, 6, 5, 34], ['bois', 34, 8, 5, 4, 0.12], ['bois', 16, 6, 4, 3, 0.12],
    ],
    poses: { D: [21, 21], F: [30, 14], C: [[35, 15], [37, 7]], R: [34, 17], X: [16, 6], J: [32, 7], a: [16, 14] },
    choses: [
      jeu('coquillage', 'dial', 9, 11, 'Attraper le dial', { teinte: 1 }), ...DURS.map(([x, y], i) => ({ cle: 'nuage' + i, genre: 'chose', fige: true, decor: true, modele: 'nuage', x, y, teinte: i % 3 })),
      { cle: 'merry', genre: 'chose', modele: 'merry', x: 23, y: 19, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: -1, dy: 0 }, si: [['!berets_battus', 'ile:voliere']] }, { cle: 'waver', genre: 'chose', fige: true, modele: 'waver', x: 14, y: 14, invite: 'Regarder le waver' },
    ],
    meubles: [{ meuble: 'volute', x: 18, y: 7, teinte: 1 }, { meuble: 'volute', x: 31, y: 17 }, { meuble: 'nuage', x: 17, y: 17 }, { meuble: 'nuage', x: 24, y: 17, teinte: 2 }, { meuble: 'lampadaire', x: 19, y: 15 }, { meuble: 'lampadaire', x: 31, y: 15 }, { meuble: 'parasol', x: 28, y: 15 }],
    gens: { pagaya: { nom: 'Pagaya', id: 'v_pagaya', ou: [15, 11], sens: -1 }, su: { nom: 'Su', id: 'b_su', ou: [25, 14], sens: -1 }, ange: { nom: 'Un habitant', id: 'v_ange', ou: [29, 11], sens: -1 } },
    epreuve: { genre: 'glace', nom: 'Le waver ne freine pas', consigne: 'Attrape le dial', but: 'coquillage', son: 'parfait', bravo: 'Tu attrapes le dial au passage. Il est tiède. Il souffle encore un peu, tout seul, comme quelqu\'un qui dort.', puis: [{ gain: { ecus: 125, xp: 100 } }] },
    hote: {
      cle: 'pagaya', salut: ['Heso ! Oh, pardon. « Bonjour ». Je suis Pagaya. Je répare des wavers. Excusez-moi de vous déranger alors que c\'est vous qui venez d\'arriver.', 'Un waver glisse tout seul, sur un dial à souffle. Dix ans d\'entraînement pour savoir tourner ! Sans entraînement, on file tout droit, jusqu\'à cogner un nuage dur.', 'Le mien est resté au milieu, avec son dial. Si vous visez bien les nuages... Je suis vraiment désolé de demander.'],
      rappel: ['Vous partez tout droit, et vous vous arrêtez contre un nuage dur. Il suffit de choisir le bon. Je suis désolé qu\'il y en ait autant.'],
      merci: ['Vous l\'avez ! En une matinée ! Ma fille a mis deux ans, et moi, je triche encore. Je suis désolé d\'être aussi content.', 'Gardez ce dial à souffle. Fixé sous une coque, il vaut dix rameurs. On n\'en trouve plus : les derniers ont des centaines d\'années.'],
      apres: ['On l\'appuie, il souffle. Il rend ce qu\'on lui a donné, ni plus, ni moins. J\'aime bien l\'idée. Excusez-moi.'], fete: ['Vous entendez ? On l\'entend encore, je crois. Quatre cents ans qu\'on l\'attendait, et on ne savait même pas qu\'on l\'attendait. Excusez-moi. J\'ai un nuage dans l\'œil.'],
    },
    quete: { nom: 'Le waver ne freine pas', faire: 'Glisse sur la piste de nuages et attrape le dial de Pagaya. Les nuages durs t\'arrêtent.', ou: 'coquillage', retour: 'Rapporte son dial à Pagaya, au bord de la piste.', bilan: 'Le waver a retrouvé son souffle. Et ton navire aussi.' },
    scenes: {
      su: [{ si: ['ile:voliere'], dit: ['Su ! (Elle a mis une fleur derrière son oreille. C\'est un jour de fête, même pour les renards.)'] }, { dit: ['Su. (Un renard blanc comme un nuage. Ou un nuage en forme de renard. Il éternue. C\'est un renard.)'] }],
      ange: [
        { si: ['ile:voliere'], dit: ['Notre maison n\'est plus là. Elle a fondu dans un éclair. Ma femme dit qu\'on en fera une plus grande. Avec une fenêtre du côté de la cloche.'] },
        { si: ['jugement'], dit: ['(Il ferme ses volets.) Je ne vous ai pas vus. Je ne vous ai jamais vus. Pardonnez-moi. LUI, il entend tout.'] },
        { dit: ['Heso ! Vous êtes de la mer Bleue ? C\'est comment, d\'en bas ? On ne voit que le dessus des nuages, ici. Vous, vous voyez le dessous. C\'est joli, le dessous ?'] },
      ],
      merry: [{ si: ['ile:voliere'], dit: ['Le Merry est revenu à quai. Quelqu\'un l\'a réparé, une nuit, dans le brouillard. Mal, mais avec soin. Les clous sont plantés de travers, et pas un ne manque.'] }, { dit: ['Le Merry flotte sur un nuage. Il a perdu une aile en montant. Il a l\'air assez content de lui.'] }],
      waver: [{ dit: ['Une barque avec un siège, un guidon et un coquillage. Pas de rames, pas de voile. Pas de frein non plus. Quelqu\'un a gravé « PARDON » sur la proue.'] }],
    },
    arrivee: ['Sous tes pieds, ça s\'enfonce, puis ça te repousse. Tu marches sur un nuage. Il est tiède. Quelqu\'un, au loin, joue de la harpe.'],
    titre: 'Celui qui se prend pour Dieu', but: 'Bats Eneru, au sommet de la Tige géante.', fin: 'La cloche a sonné. Tout le ciel l\'a entendue, et la mer aussi.', mot: 'Trois jours que je monte la garde devant une porte du ciel. Personne ne paie. Tout le monde tombe quand même. A.',
  };

  return [coques, voliere];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE3;
