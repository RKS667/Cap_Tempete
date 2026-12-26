// Egghead : la cote d'une ile en forme d'oeuf. Moitie sable chaud, moitie neige, et un dome qui bourdonne. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE13 = (function () {
  'use strict';
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });
  const TAS = [[9, 21], [13, 27], [18, 23], [28, 24], [33, 28], [37, 22], [12, 16]];

  // --- un oeuf pose sur la mer, la pointe au nord -------------------------------------------------------------------------------------
  const balise = {
    id: 'balise', nom: 'Egghead', sous: 'Il fait chaud à gauche, et il neige à droite', biome: 'plage', semis: 'egg', taille: [46, 36], graine: 47, texte: 'L\'île du futur. Une moitié brûle, l\'autre gèle, et le plus grand savant du monde n\'a jamais réussi à régler le bouton.',
    teintes: {
      sols: { nu: ['sable', ['#c8a874', '#e0c490', '#f0dcb0', '#fff0d0']], herbe: ['neige', ['#98b0c8', '#c0d4e4', '#e0ecf4', '#ffffff']], terre: ['dalle', ['#8494a4', '#a8b8c4', '#ccd8e0', '#f4f8fa']], dalle: ['dalle', ['#8c9cac', '#acbcc8', '#ccd8e0', '#f0f6f8']], crete: ['roche', ['#6c7484', '#8c96a4', '#b0b8c4', '#dce2e8']] },
      soleil: ['#fff4dc', 2.9, [-5, 9, 3]], ciel: ['#e0f0fc', '#7c94a0', 1.6], voute: ['#3c94d8', '#74bce8', '#b8e0f0', '#f4fafc'], loin: '#a8c8dc', brume: ['#cce4f0', 32, 72], eau: ['#1c78ac', '#349cc8', '#74ccdc', '#ffffff'], bord: '#ffffff', air: ['#ffffff', 'neige', 26],
    },
    traits: [
      ['forme', '.', 19, 31, 14, 29, 11, 26, 4, 25, 2, 22, 6, 20, 9, 17, 5, 13, 8, 9, 15, 6, 23, 4, 31, 6, 38, 5, 43, 8, 42, 13, 40, 17, 44, 21, 41, 26, 34, 28, 27, 31], ['quai', 22, 30, 3, 4], ['pre', 34, 14, 5, 4], ['pre', 36, 21, 4, 5], ['pre', 31, 25, 4, 3.4], ['terre', 11, 14, 4, 4, 0.2], ['terre', 10, 22, 4, 4, 0.2],
      ['boite', 14, 7, 18, 4, '^'], ['boite', 16, 11, 6, 1, '^'], ['boite', 25, 11, 6, 1, '^'], ['boite', 18, 12, 10, 5, '_'], ['enclos', 34, 15, 5, 4, 36], ['sentier', 23, 30, 23, 17], ['sentier', 23, 21, 12, 20], ['sentier', 23, 21, 33, 22],
      ['bois', 8, 17, 2.4, 2.4, 0.4], ['bois', 14, 24, 2.4, 1.6, 0.4], ['bois', 38, 12, 2, 1.6, 0.4], ['bois', 34, 25, 2, 1.4, 0.36],
    ],
    poses: { D: [23, 33], F: [19, 27], C: [[36, 16], [10, 11]], S: [36, 18], X: [35, 10], J: [31, 20], a: [27, 28] },
    choses: [
      decor('dome', 'dome_egg', 17, 7, 12, 4, { decor: false, invite: 'Lever la tête', fige: false }), decor('lampe_a', 'lampe_egg', 20, 18, 1, 1, { fige: false }), decor('lampe_b', 'lampe_egg', 26, 18, 1, 1, { fige: false, teinte: 1 }), decor('lampe_c', 'lampe_egg', 20, 25, 1, 1, { fige: false, teinte: 2 }),
      ...TAS.map(([x, y], i) => ({ cle: 'tas' + i, genre: 'chose', modele: 'jeu_tas', x, y, jeu: true, invite: 'Fouiller la ferraille', teinte: '#7c8894' })), decor('bouton', 'console_egg', 24, 14, 2, 1, { decor: false, invite: 'Regarder le gros bouton', fige: false }),
    ],
    meubles: [{ meuble: 'caisses', x: 26, y: 29 }],
    gens: { dormeur: { nom: 'Un savant qui dort debout', id: 'v_egg_dormeur', ou: [17, 20], sens: 1 } },
    epreuve: { genre: 'fouilles', nom: 'Le réveil absolu', tas: TAS.map((_, i) => 'tas' + i), vrai: 'tas5', son: 'pas', bravo: 'Tu soulèves une plaque de neige. Dessous, un petit réveil rouge, avec des bras. Il ouvre un œil. « IL EST TARD », dit-il. Tu as très envie de le remettre dans la neige.', puis: [{ gain: { ecus: 360, xp: 340 } }] },
    hote: {
      cle: 'dormeur',
      salut: ['Zzz... Hm ? Je travaille. (Il n\'a pas ouvert les yeux.) J\'ai inventé le réveil absolu. Il réveille n\'importe qui, n\'importe où, sans se tromper. Il m\'a réveillé. Je l\'ai jeté par la fenêtre.', 'C\'était il y a trois ans. Depuis, je n\'ose plus me coucher. Il est QUELQUE PART, dans la ferraille de la plage. Il attend. Si vous le trouvez... dites-lui que je m\'excuse.'],
      rappel: ['Fouillez les tas. Quand on approche, il fait plus chaud. Même du côté de la neige. Surtout du côté de la neige. Zzz.'],
      merci: ['(Il ouvre un œil. Le réveil aussi. Ils se regardent longtemps.) ... Bonjour, toi. « BONJOUR », dit le réveil. « TU ES EN RETARD DE TROIS ANS. »', 'Prenez ma pile de poche, en échange. Elle devait l\'alimenter pendant mille ans. Je vais plutôt le remonter à la main. Ça nous fera parler.'],
      apres: ['Il me réveille à midi, maintenant. On a négocié.'],
      fete: ['Un géant s\'est levé, une île a brûlé, et le ciel a parlé. (Il bâille.) Il paraît que j\'ai tout raté. Le réveil était débranché. Il boude.'],
    },
    quete: { nom: 'Le réveil absolu', faire: 'Fouille les tas de ferraille, sur le rivage. Plus tu approches, plus il fait chaud.', ou: 'dormeur', retour: 'Rapporte le réveil au savant qui dort debout.', bilan: 'Un réveil et un savant se parlent de nouveau. À midi.' },
    scenes: {
      dome: [{ si: ['ile:balise'], dit: ['La coquille est fendue du haut jusqu\'en bas. On voit le ciel au travers. Un œuf cassé, ce n\'est pas toujours triste. Ça dépend de ce qui en est sorti.'] }, { dit: ['Un œuf plus haut qu\'une montagne. Il bourdonne. Sur la coquille, une petite plaque : « EGGHEAD. Ne pas secouer. »'] }],
      bouton: [{ dit: ['Un gros bouton, avec deux dessins : un soleil, un flocon. Il est coincé au milieu. Quelqu\'un a tapé dessus. Souvent. On voit la forme du poing.'] }],
    },
    arrivee: ['À bâbord, on transpire dans son manteau. À tribord, on en cherche un deuxième. Devant, sur la plage, une boîte en fer avec des yeux te fait signe d\'accoster. Elle a une casquette dessinée au feutre.'],
    titre: 'Un des cinq', but: 'Bats Saturn, l\'un des cinq Doyens. Le monde entier est en train d\'écouter.', fin: 'Il se relève. Il se relèvera toujours. Mais il a reculé. Huit cents ans que cette chaise ne recule devant personne.', mot: 'On m\'a offert un café qui se boit tout seul. Le vieux docteur m\'a demandé ce que je cherchais. J\'ai dit : la fin. Il a dit : « Alors, commencez par le début. » J\'aurais dû rester plus longtemps. A.',
  };

  return [balise];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE13;
