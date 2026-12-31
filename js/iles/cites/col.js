// Elbaf, le bourg des guerriers : la grande salle, le chene qui porte un chateau, une riviere qui tombe du ciel, et des toits a cornes.
var CITE_COL = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces } = CADASTRE, { chose } = PLUME;
  const S = 'elbe_ville', TONS = 4;
  const PORTES = {
    broche: { dans: 'broche', type: 'chope' }, fourrure: { dans: 'fourrure', type: 'fil' }, rune: { dans: 'rune', type: 'livre' },
    forgeronne: { ferme: 'Une forge. Le marteau est plus grand que toi. L\'enclume aussi. La forgeronne te cherche du regard, vers le bas.' }, ronfleur: { ferme: 'Un ronflement secoue la porte. Tu frappes. Le ronflement répond « Entrez », puis reprend.' }, tricoteuse: { ferme: 'Une dame tricote une écharpe. Elle fait déjà le tour de la maison. « C\'est pour un petit », dit-elle.' },
    skald: { ferme: 'Un chanteur de légendes. Il en est au couplet trois cent douze. Son public dort, sauf un chien.' }, soigneur: { ferme: 'Un guérisseur. « Tu saignes ? Non ? Alors reviens quand ce sera intéressant. »' }, oubli: { ferme: 'Un vieux guerrier. Il est parti se battre il y a cent ans, à cause d\'une question. Il ne se rappelle plus la question.' },
    boulanger: { ferme: 'Un four à pain. Une miche te dépasse d\'une tête. On t\'en propose « une petite tranche ». Il faut deux bras pour la soulever.' }, chasseur: { ferme: 'Un chasseur. Au mur, un crochet vide, immense. « Celui-là, je le garde pour le jour où je le croiserai. »' }, dent: { ferme: 'Un petit géant a perdu une dent de lait. Toute la famille la porte dehors, à quatre.' },
  };
  const TEINTES = {
    cote: ['#4c3828', '#74583c', '#a08058', '#d4b888'], dalle: ['#7c8484', '#a0a8a0', '#c4c8b8', '#ecead4'],
    sols: { nu: ['herbe', ['#3c8444', '#58a450', '#84c464', '#bce484']], terre: ['dalle', ['#a08c6c', '#bca888', '#d8c8a4', '#f8ecc8']], dalle: ['planche', ['#94683c', '#b88c54', '#dcb478', '#f8dcac']], herbe: ['herbe', ['#2c7440', '#489450', '#74b85c', '#a8dc7c', '#dcf4a4']], crete: ['roche', ['#4c3828', '#6c5440', '#94785c', '#c4a888']] },
    soleil: ['#fff2d0', 3.6, [5, 7.8, 4.5]], ciel: ['#c4e4fc', '#849c64', 1.7], voute: ['#1870c8', '#58b0ec', '#b4e4f0', '#fffcd0'], loin: '#8cc4dc', brume: ['#d4ecf8', 32, 82], eau: ['#1c74b0', '#40a4d4', '#8cd8ec', '#ffffff'], bord: '#ffffff', etoiles: false, nuages: ['#ffffff', '#e8f4fc', '#c4dcf0'], astre: ['#fffbd8', 0.7, 0.3, 4], air: ['#fff4c0', 'poussiere', 50],
  };

  const ville = {
    nom: 'Le bourg des guerriers', sous: 'Des toits à cornes, une rivière qui tombe du ciel, et un feu qui ne s\'éteint jamais', biome: 'jungle', taille: [72, 50], graine: 239, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 2, 1, 1, 51, 12], ['palier', 1, 26, 13, 9, 1], ['marches', '/', 26, 13, 9], ['marches', '/', 26, 14, 9], ['palier', 2, 56, 1, 15, 48],
      ['boite', 52, 7, 4, 42, '~'], ['boite', 52, 10, 4, 3, '_'], ['palier', 2, 52, 10, 4, 3], ['boite', 52, 22, 4, 3, '_'], ['palier', 2, 52, 22, 4, 3], ['boite', 52, 36, 4, 3, '_'], ['palier', 2, 52, 36, 4, 3],
      ['palier', 1, 51, 22, 1, 3], ['marches', '>', 50, 22, 3], ['marches', '>', 51, 22, 3], ['boite', 51, 20, 1, 2, '^'], ['palier', 1, 51, 36, 1, 3], ['marches', '>', 50, 36, 3], ['marches', '>', 51, 36, 3], ['boite', 51, 34, 1, 2, '^'],
      ['pre', 12, 24, 6, 2], ['pre', 44, 24, 5, 3], ['pre', 8, 46, 6, 2], ['pre', 45, 46, 5, 2], ['pre', 65, 27, 4, 1], ['pre', 65, 40, 4, 1], ['fleurs', 12, 24, 4, 1], ['fleurs', 45, 24, 3, 2], ['fleurs', 9, 46, 4, 1], ['fleurs', 65, 27, 3, 1],
      ['forme', '_', 25, 17, 35, 17, 39, 21, 35, 27, 25, 27, 21, 21],
      ['sentier', 35, 48, 35, 31, 31, 27], ['sentier', 36, 48, 36, 31, 32, 27], ['sentier', 3, 11, 51, 11], ['sentier', 30, 10, 30, 17], ['sentier', 31, 10, 31, 17], ['sentier', 3, 21, 22, 21], ['sentier', 38, 23, 49, 23], ['sentier', 3, 33, 50, 33], ['sentier', 3, 43, 50, 43], ['sentier', 49, 33, 49, 37], ['sentier', 56, 11, 69, 11], ['sentier', 59, 23, 69, 23], ['sentier', 59, 11, 59, 45], ['sentier', 59, 37, 69, 37], ['sentier', 59, 45, 69, 45],
    ],
    batiments: [
      ...rangee('nord_o', '6.2@skald _1 5.1@boulanger _1 6.2@chasseur', { sorte: S, x: 2, y: 8, tons: TONS, portes: PORTES }), ...rangee('nord_e', '5.2@tricoteuse _1 4.1', { sorte: S, x: 36, y: 8, tons: TONS, decale: 1, portes: PORTES }),
      ...rangee('mi_o', '5.1 _1 6.2:chope@broche _1 4.1@dent', { sorte: S, x: 3, y: 17, tons: TONS, decale: 2, portes: PORTES }), ...rangee('mi_e', '6.2:fil@fourrure _1 4.1', { sorte: S, x: 40, y: 17, tons: TONS, decale: 3, portes: PORTES }),
      ...rangee('bas_o', '6.2@forgeronne _1 5.1@ronfleur _1 5.2@soigneur', { sorte: S, x: 3, y: 29, tons: TONS, decale: 1, portes: PORTES }), ...rangee('bas_e', '5.2 _1 5.2', { sorte: S, x: 39, y: 29, tons: TONS, portes: PORTES }),
      ...rangee('sud_o', '5.1 _1 5.2 _1 6.2', { sorte: S, x: 4, y: 39, tons: TONS, decale: 3 }), ...rangee('sud_e', '6.2 _1 4.2', { sorte: S, x: 39, y: 39, tons: TONS, decale: 1 }),
      ...rangee('est_a', '5.1:livre@rune', { sorte: S, x: 61, y: 19, tons: TONS, decale: 1, portes: PORTES }), ...rangee('est_b', '5.2@oubli', { sorte: S, x: 64, y: 33, tons: TONS, portes: PORTES }), ...rangee('est_c', '5.1', { sorte: S, x: 62, y: 42, tons: TONS, decale: 2 }), ...rangee('loin_e', '5.2', { sorte: S, x: 60, y: 7, tons: TONS, loin: true, decale: 3 }),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 46, 'Lire le plan de la ville'), chose('grande_salle', 'grande_salle', 26, 2, 'Regarder la grande salle', { l: 9, p: 7, fige: true, acces: { dx: 4, dy: 7 } }), chose('chene', 'chene_chateau', 47, 1, 'Regarder le chêne au château', { l: 14, p: 6, fige: true, acces: { dx: 7, dy: 9 } }), chose('bucher', 'bucher_elb', 29, 20, 'Regarder le feu', { l: 3, p: 3, fige: true, acces: { dx: 1, dy: 3 } })],
    meubles: [...[[22, 'ew'], [36, 'ew'], [10, 'ew']].map(([y, sens]) => ({ meuble: 'parapets', x: 52, y, l: 4, p: 3, sens, taille: 1, sorte: 'geant', creux: true })), { meuble: 'tour_guet', x: 22, y: 3, l: 3, p: 3 }, { meuble: 'tour_guet', x: 67, y: 3, l: 3, p: 3 }, { meuble: 'tour_guet', x: 67, y: 25, l: 3, p: 3 },
      ...garnir(undefined, 'table_elb 22 24 7 2 0|table_elb 32 24 7 2 1|table_elb 60 28 7 2 0|statue_elb 23 18 2 2 0|statue_elb 36 18 2 2 0|linge_elb 14 24 4 1 0|linge_elb 44 27 4 1 0|puits_elb 12 35 2 1 0|puits_elb 45 35 2 1 0|puits_elb 64 13 2 1 0|tente_elb 9 24 3 2 0|tente_elb 63 25 3 2 0|cloche_elb 36 12 2 1 0',
        'sapin_elb 1 3 1 1 0|sapin_elb 8 5 1 1 1|sapin_elb 15 5 1 1 2|sapin_elb 20 5 1 1 3|sapin_elb 25 2 1 1 1|sapin_elb 36 3 1 1 2|sapin_elb 41 5 1 1 0|sapin_elb 61 3 1 1 3|sapin_elb 64 4 1 1 1|sapin_elb 70 8 1 1 2|sapin_elb 1 14 1 1 1|sapin_elb 8 14 1 1 3|sapin_elb 21 14 1 1 0|sapin_elb 38 14 1 1 2|sapin_elb 50 14 1 1 1|sapin_elb 57 15 1 1 3|sapin_elb 69 15 1 1 0|sapin_elb 4 13 1 1 2|sapin_elb 6 24 1 1 0|sapin_elb 19 25 1 1 3|sapin_elb 41 26 1 1 1|sapin_elb 49 26 1 1 2|sapin_elb 57 28 1 1 0|sapin_elb 70 30 1 1 1',
        'sapin_elb 1 35 1 1 3|sapin_elb 21 36 1 1 1|sapin_elb 24 30 1 1 2|sapin_elb 27 36 1 1 0|sapin_elb 47 36 1 1 3|sapin_elb 57 34 1 1 2|sapin_elb 61 34 1 1 0|sapin_elb 70 40 1 1 3|sapin_elb 57 42 1 1 1|sapin_elb 2 46 1 1 2|sapin_elb 6 47 1 1 0|sapin_elb 14 47 1 1 1|sapin_elb 22 47 1 1 3|sapin_elb 28 46 1 1 0|sapin_elb 43 46 1 1 2|sapin_elb 50 46 1 1 1|sapin_elb 57 47 1 1 3|sapin_elb 68 47 1 1 0', 'champignon_geant 31 36|champignon_geant 40 36|champignon_geant 3 25|champignon_geant 48 25|champignon_geant 26 46|champignon_geant 60 40|pousse_elb 22 35|pousse_elb 41 45|pousse_elb 60 14|pousse_elb 69 32'),
      ...garnir('geant', 'stand 5 12 3 2 0|stand 18 12 3 2 1|terrasse 12 12 3 2 0|stand 41 12 3 2 5|terrasse 46 12 3 2 1|stand 4 24 3 2 3|stand 42 20 3 2 6|terrasse 47 20 3 2 0|stand 6 34 3 2 1|terrasse 15 34 3 2 2|stand 18 34 3 2 0|stand 41 34 3 2 8|stand 64 21 3 2 7|terrasse 67 21 3 2 0', 'stand 8 44 3 2 4|terrasse 17 44 3 2 1|stand 24 44 3 2 0|stand 45 44 3 2 5|terrasse 65 39 3 2 3|parterre 32 45 1 3 0|parterre 39 45 1 3 1|parterre 32 38 1 3 1|parterre 39 38 1 1 0|guirlande 26 16 9 1 0|guirlande 31 41 10 1 1|guirlande 31 30 10 1 2'),
      ...garnir(undefined, 'lampe_ile 25 12 1 1 0 torche|lampe_ile 35 12 1 1 0 torche|lampe_ile 25 15 1 1 0 torche|lampe_ile 35 15 1 1 0 torche|lampe_ile 21 23 1 1 0 torche|lampe_ile 39 25 1 1 0 torche|lampe_ile 51 21 1 1 0 torche|lampe_ile 51 35 1 1 0 torche|lampe_ile 34 34 1 1 0 torche|lampe_ile 38 34 1 1 0 torche|lampe_ile 34 42 1 1 0 torche|lampe_ile 38 42 1 1 0 torche|lampe_ile 60 24 1 1 0 torche|lampe_ile 60 38 1 1 0 torche|lampe_ile 58 12 1 1 0 torche',
        'badauds 27 18 2 1 0 elbaf|badauds 33 19 2 1 1 elbaf|badauds 26 22 2 1 2 elbaf|badauds 33 22 2 1 0 elbaf|badauds 28 9 2 1 1 elbaf|badauds 15 10 2 1 2 elbaf|badauds 42 10 2 1 0 elbaf|badauds 12 20 2 1 1 elbaf|badauds 40 22 2 1 2 elbaf|badauds 24 32 2 1 0 elbaf|badauds 50 32 2 1 1 elbaf|badauds 33 44 2 1 2 elbaf|badauds 23 42 2 1 0 elbaf|badauds 61 24 2 1 1 elbaf|badauds 63 38 2 1 2 elbaf')],
  };

  const MURS = { haut: '#c49c6c', clair: '#e4c490', bas: ['#5c3824', '#7c5234', '#a07048', '#c89868'] }, SOL = ['#6c4428', '#8c5c38', '#b08050', '#d8ac78'];
  const boutiques = commerces('col', [
    { genre: 'table', cle: 'broche', nom: 'La Broche du Géant', sous: 'Un bœuf par personne, deux si c\'est la fête', biome: 'jungle', sorte: 'geant', garni: 5, tons: { plancher: SOL, tapis: ['#7c2c20', '#a84834', '#d07850', '#f4b484'], murs: MURS }, marchand: { nom: 'Grimbold, rôtisseur', id: 'v_elb_rotisseur' },
      accueil: ['Une portion pour toi ? Attends. Je cherche le petit couteau. Voilà : il mesure deux mètres.', 'Ici, on mange avant la bataille, après la bataille, et souvent à la place de la bataille.'], encore: 'Tu as fini ? Déjà ? ... Ah. Tu étais caché derrière l\'os.', vend: 'Un rôti pour frapper, ou un hydromel pour durer ?' },
    { genre: 'atelier', cle: 'fourrure', nom: 'Le Col de Fourrure', sous: 'Peaux, laines et runes de bataille', biome: 'jungle', sorte: 'geant', garni: 6, tons: { plancher: SOL, tapis: ['#2c4c5c', '#48707c', '#7ca0a4', '#bcd4c8'], murs: MURS }, marchand: { nom: 'Sigrun, pelletière', id: 'v_elb_pelletiere' },
      accueil: ['Je couds à ta taille, mais il me faut une loupe. Lève les bras. ... Tu les as levés ? D\'accord.', 'Un bon col arrête le froid, les flèches, et les conseils des anciens.'], encore: 'Il te va encore ? Ne grandis pas, surtout. Enfin, si. Fais comme tu peux.', vend: 'Une rune pour la fureur, ou un col pour tenir debout ?' },
    { genre: 'parure', cle: 'rune', nom: 'La Pierre qui Parle', sous: 'On y grave des runes sur l\'air', biome: 'jungle', sorte: 'geant', garni: 9, tons: { plancher: SOL, tapis: ['#4c3c7c', '#6c5ca4', '#9c8ccc', '#d4c8f0'], murs: MURS }, marchand: { nom: 'Ylva, graveuse de runes', id: 'v_elb_graveuse' },
      accueil: ['Je grave dans la pierre. Mais les plus belles, je les grave dans l\'air, et elles suivent celui qui les mérite.', 'Que disent-elles ? Elles disent ton nom. Ou « attention à la marche ». Je suis un peu rouillée.'], encore: 'Elles brillent plus fort qu\'avant. Tu as dû faire quelque chose de bien.', vend: 'Les runes autour de toi, ou dans le sillage de ton navire ?' },
  ]);
  const gens = {
    eclaireuse: { nom: 'Runa, éclaireuse', id: 'v_elb_eclaireuse', zone: 'ville', ou: [38, 47], sens: -1 }, ancien: { nom: 'Le vieux Skarde', id: 'v_elb_ancien', zone: 'ville', ou: [26, 19], sens: 1 }, orm: { nom: 'Orm, six ans et trois mètres', id: 'v_elb_gamin_roux', zone: 'ville', ou: [34, 26], sens: -1 },
  };
  const scenes = {
    eclaireuse: [{ si: ['!eclaireuse_vu'], signe: '!', dit: ['Je t\'ai vu arriver de loin. Enfin, j\'ai vu bouger l\'herbe, et j\'ai deviné.', 'La Broche, à gauche du grand feu. Le Col de Fourrure, à droite. La Pierre qui Parle, de l\'autre côté de la rivière.'], puis: [{ fait: 'eclaireuse_vu' }] }, { dit: ['Le feu au milieu. La Broche à gauche, le Col à droite, la Pierre après le pont. Et on regarde où je marche.'] }],
    ancien: [{ dit: ['Ce feu, on l\'a allumé pour un retour. Puis pour un autre. On n\'a jamais trouvé le bon moment pour l\'éteindre.', 'Il y a toujours quelqu\'un en mer. Il faut bien qu\'il voie la maison.'] }],
    orm: [{ dit: ['Moi, plus tard, je serai un guerrier de la mer ! Comme Dorry et Broggy ! Ils se sont battus cent ans !', 'Pourquoi ? Ben... pour savoir. C\'est quoi, la question, déjà ?'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Elbaf', x: 23, y: 9, modele: 'porte_elb', teinte: 4, invite: 'Aller au bourg des guerriers' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    portes: {
      briques: { nom: 'Château de jouet', vue: 'jouets', bord: ['ouest', 42, 0], ferme: 'Une porte en briques de jouet. Elle couine. Des pas de géant viennent de la plage : il vaudrait mieux commencer par le trou dans la neige.' },
      racine: { nom: 'Sous la racine', vue: 'grotte', bord: ['est', 36, 2], ferme: 'Une arche de racines, toute noire dedans. Quelqu\'un respire, là-dessous. Quelqu\'un de très grand. Mais les pas de cette nuit vont vers la porte en briques.' },
      village: { nom: 'Le village', vue: 'arc_en_ciel', bord: ['ouest', 20, 0], ferme: 'Un arc-en-ciel, tout pâle. Ton pied passe au travers. Il ne tient debout que quand le soleil touche la racine. Il ne l\'a pas encore touchée.' },
      aurust: { nom: 'Château d\'Aurust', vue: 'neige', bord: ['est', 10, 2], ferme: 'Deux pierres levées, couvertes de signes. Un garde pose un doigt devant toi. Un seul. « Aurust, c\'est fermé. Il faut une bonne raison. »' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'CETTE RUE, à gauche : le château de jouet. RUE DU FEU, à gauche : l\'arc-en-ciel. APRÈS LA RIVIÈRE, à droite : la racine. TOUT EN HAUT, à droite : Aurust. Écrit tout petit, pour les géants.', grande_salle: 'La grande salle. Sur les poutres, on a gravé un trait par bataille gagnée. On a dû ajouter des poutres.', chene: 'Un château bâti dans un chêne, ou un chêne poussé sous un château. Les géants se disputent encore là-dessus. Avec plaisir.', bucher: 'Un feu grand comme une maison. On y chauffe les mains, les plats, et les histoires.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_COL;
