// Nanohana, le grand port d'Alabasta : les quais et leurs boutres, le bazar sous ses velums, et l'esplanade du palais des parfums.
var CITE_SABLIER = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces } = CADASTRE, { chose } = PLUME;
  const S = 'nanohana', D = 'nanohana_dome', TONS = 6;
  const PORTES = {
    datterie: { dans: 'datterie', type: 'feuille' }, parfumerie: { dans: 'parfumerie', type: 'goutte' }, dunes: { dans: 'dunes', type: 'fil' },
    capitainerie: { ferme: '« Capitainerie du port. Toute arrivée doit être déclarée. » Le registre s\'arrête au jour des canards.' }, tapissier: { ferme: 'Un tapissier. Il jure qu\'un de ses tapis vole. Il est au plafond, coincé.' }, barbier: { ferme: 'Le barbier du port. « Moustaches royales, sur modèle. » Le modèle, c\'est Igaram.' },
    cafetier: { ferme: 'On joue aux dés, là-dedans. Une voix : « Encore perdu ! Reprenez mon chameau ! »' }, epicier: { ferme: 'Tu éternues avant même d\'avoir frappé. C\'est l\'épicier.' }, potier: { ferme: 'Le potier fait la sieste. Une pancarte : « Qui casse paie. Qui chuchote a une remise. »' },
    luthier: { ferme: 'Quelqu\'un accorde un luth. Depuis le temps, il aurait pu en fabriquer un autre.' }, veilleur: { ferme: 'La maison du veilleur de nuit. Il dort. C\'est normal, il fait jour.' }, astrologue: { ferme: '« Je savais que tu frapperais. » Puis rien. Il ne savait pas quoi dire après.' }, ecrivaine: { ferme: 'Une écrivaine publique. Elle a deux cents lettres pour la princesse, et toutes disent merci.' },
  };
  const TEINTES = {
    cote: ['#8c6444', '#b08458', '#d0a474', '#ecc89c'], dalle: ['#a88454', '#c8a470', '#e4c490', '#f8e4b8'], sols: { nu: ['dalle', ['#b08c5c', '#ccaa78', '#e4c898', '#f8e4bc']], terre: ['dalle', ['#a86c4c', '#c48a64', '#dcac84', '#f0cca8']], dalle: ['dalle', ['#a89474', '#c4b090', '#dcccac', '#f4e8cc']], herbe: ['herbe', ['#4a7038', '#6c9448', '#94b85c', '#c0dc84']], crete: ['roche', ['#a07048', '#bc8c5c', '#d8ac78', '#f0cc9c']] },
    soleil: ['#ffe8b8', 3.6, [-6, 7.5, 4.5]], ciel: ['#b8d8f4', '#c8a070', 1.6], voute: ['#1c84cc', '#5cbce0', '#b8e8e0', '#fff0c0'], loin: '#d8b888', brume: ['#fce4b4', 28, 76], eau: ['#107c98', '#2cb0b4', '#a4ecd4', '#fffce8'], bord: '#fff4d0', etoiles: false, nuages: ['#fff8e8', '#f4e4c4', '#e0c8a0'], astre: ['#fffff0', 0.3, 0.6, 5],
  };

  const ville = {
    nom: 'Nanohana, le grand bazar', sous: 'Le port des parfums', taille: [72, 50], graine: 83, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 2, 1, 20, 70, 14], ['palier', 4, 1, 1, 70, 19], ['palier', 5, 1, 1, 70, 4], ['palier', 3, 1, 34, 4, 4], ['palier', 3, 67, 34, 4, 4], ['palier', 4, 1, 20, 4, 14], ['palier', 4, 67, 20, 4, 14], ['palier', 6, 1, 1, 4, 19], ['palier', 6, 67, 1, 4, 19],
      ['palier', 1, 33, 34, 6, 1], ['marches', '/', 33, 34, 6], ['marches', '/', 33, 35, 6], ['palier', 1, 14, 34, 3, 1], ['marches', '/', 14, 34, 3], ['marches', '/', 14, 35, 3], ['palier', 1, 55, 34, 3, 1], ['marches', '/', 55, 34, 3], ['marches', '/', 55, 35, 3],
      ['palier', 3, 31, 20, 10, 1], ['marches', '/', 31, 20, 10], ['marches', '/', 31, 21, 10],
      ['boite', 5, 36, 62, 6, '_'], ['sentier', 35, 48, 35, 36], ['sentier', 36, 48, 36, 36], ['sentier', 6, 38, 65, 38], ['sentier', 7, 27, 31, 27], ['sentier', 40, 27, 64, 27], ['sentier', 35, 33, 35, 30], ['sentier', 36, 33, 36, 30], ['sentier', 35, 24, 35, 22], ['sentier', 36, 24, 36, 22], ['boite', 32, 9, 8, 11, '_'], ['sentier', 6, 16, 65, 16],
      ['boite', 1, 42, 70, 7, '~'], ['boite', 32, 42, 8, 7, '_'], ['sentier', 35, 48, 35, 42], ['sentier', 36, 48, 36, 42], ['boite', 13, 42, 2, 5, '='], ['boite', 23, 42, 2, 4, '='], ['boite', 47, 42, 2, 4, '='], ['boite', 57, 42, 2, 5, '='],
    ],
    batiments: [
      ...rangee('quai_o', '4.2@capitainerie 4.1:poisson', { sorte: S, x: 6, y: 34, tons: TONS, portes: PORTES }), ...rangee('quai_o2', '5.2:chope@cafetier 5.1 6.2:goutte@parfumerie', { sorte: S, x: 17, y: 34, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('quai_e', '6.2:feuille@datterie 5.1 5.2:roue@tapissier', { sorte: S, x: 39, y: 34, tons: TONS, decale: 5, portes: PORTES }), ...rangee('quai_e2', '4.1:ancre 4.2@barbier', { sorte: S, x: 58, y: 34, tons: TONS, decale: 1, portes: PORTES }),
      ...rangee('bazar_o', '5.2* 4.3 5.2*:graine@epicier 4.2 5.2*:fil@dunes', { sorte: S, autre: D, x: 5, y: 20, tons: TONS, decale: 3, portes: PORTES }), ...rangee('bazar_e', '5.2*:cle@luthier 4.2 5.2*@potier 4.3@veilleur 5.2*', { sorte: S, autre: D, x: 44, y: 20, tons: TONS, portes: PORTES }),
      ...rangee('haut_o', '4.3 5.2*:oeil@astrologue 4.3 5.2', { sorte: S, autre: D, x: 5, y: 12, tons: TONS, decale: 1, portes: PORTES }), ...rangee('haut_e', '5.2 4.3 5.2*:plume@ecrivaine 4.3', { sorte: S, autre: D, x: 49, y: 12, tons: TONS, decale: 4, portes: PORTES }),
      ...rangee('fond_o', '5.3 4.2* 5.3 4.2*', { sorte: S, autre: D, x: 5, y: 2, tons: TONS, loin: true }), ...rangee('fond_e', '4.2* 5.3 4.2* 5.3', { sorte: S, autre: D, x: 49, y: 2, tons: TONS, loin: true, decale: 3 }),
      ...[6, 11, 16, 21, 26, 31].flatMap((y, i) => [...rangee('bord_o' + i, i % 2 ? '4.3' : '4.2*', { sorte: S, autre: D, x: 1, y, tons: TONS, loin: true, decale: i }), ...rangee('bord_e' + i, i % 2 ? '4.2*' : '4.3', { sorte: S, autre: D, x: 67, y, tons: TONS, loin: true, decale: i + 3 })]),
      ...rangee('port_o', '4.2*', { sorte: S, autre: D, x: 1, y: 36, tons: TONS, loin: true, decale: 2 }), ...rangee('port_e', '4.2*', { sorte: S, autre: D, x: 67, y: 36, tons: TONS, loin: true, decale: 4 }),
    ],
    choses: [chose('plan_ville', 'panneau', 31, 41, 'Lire le plan de la ville'), chose('palais_parfums', 'palais_nanohana', 27, 4, 'Regarder le palais des parfums', { l: 18, p: 4, fige: true, acces: { dx: 9, dy: 4 } })],
    meubles: [{ meuble: 'minaret_nanohana', x: 23, y: 5, l: 2, p: 2, teinte: 0 }, { meuble: 'minaret_nanohana', x: 47, y: 5, l: 2, p: 2, teinte: 1 }, { meuble: 'boutre', x: 7, y: 43, l: 5, p: 2, teinte: 1 }, { meuble: 'boutre', x: 16, y: 44, l: 5, p: 2, teinte: 0 }, { meuble: 'boutre', x: 26, y: 43, l: 5, p: 2, teinte: 2 }, { meuble: 'boutre', x: 41, y: 43, l: 5, p: 2, teinte: 0 }, { meuble: 'boutre', x: 40, y: 47, l: 5, p: 2, teinte: 1 }, { meuble: 'boutre', x: 50, y: 43, l: 5, p: 2, teinte: 1 }, { meuble: 'boutre', x: 60, y: 44, l: 5, p: 2, teinte: 2 },
      ...garnir('sable', 'bassin_rue 33 25 6 4 0|velum 8 23 7 3 0|guirlande 17 23 8 1 1|guirlande 47 23 8 1 0|velum 57 23 7 3 3|velum 8 29 7 3 2|velum 18 29 7 3 3|velum 47 29 7 3 0|velum 57 29 7 3 1',
        'stand 8 24 3 2 4|stand 12 24 3 2 2|stand 18 24 3 2 0|stand 22 24 3 2 6|stand 47 24 3 2 9|stand 51 24 3 2 7|stand 57 24 3 2 4|stand 61 24 3 2 3',
        'stand 8 30 3 2 5|stand 12 30 3 2 0|stand 18 30 3 2 2|stand 22 30 3 2 4|stand 47 30 3 2 6|stand 51 30 3 2 0|stand 57 30 3 2 8|stand 61 30 3 2 2',
        'garde_corps 6 33 4 1|garde_corps 10 33 4 1|garde_corps 17 33 5 1|garde_corps 22 33 5 1|garde_corps 27 33 6 1|garde_corps 39 33 5 1|garde_corps 44 33 5 1|garde_corps 49 33 6 1|garde_corps 58 33 4 1|garde_corps 62 33 4 1',
        'garde_corps 5 19 6 1|garde_corps 11 19 6 1|garde_corps 17 19 6 1|garde_corps 23 19 7 1|garde_corps 42 19 7 1|garde_corps 49 19 6 1|garde_corps 55 19 6 1|garde_corps 61 19 6 1',
        'palmier_bac 27 9 1 1 0|palmier_bac 44 9 1 1 1|palmier_bac 27 16 1 1 2|palmier_bac 44 16 1 1 3|palmier_bac 31 23 1 1 4|palmier_bac 40 23 1 1 5|palmier_bac 16 32 1 1 0|palmier_bac 55 32 1 1 1|palmier_bac 30 40 1 1 2|palmier_bac 41 40 1 1 3',
        'palmier_bac 28 22 1 1 0|palmier_bac 43 22 1 1 1|palmier_bac 30 31 1 1 2|palmier_bac 41 31 1 1 0|parterre 26 11 4 1 1|parterre 42 11 4 1 0|parterre 26 14 4 1 2|parterre 42 14 4 1 1|palmier_bac 30 9 1 1 1|palmier_bac 41 9 1 1 2|palmier_bac 30 17 1 1 0|palmier_bac 41 17 1 1 1',
        'terrasse 19 37 3 2 0|terrasse 25 40 3 2 1|terrasse 44 40 3 2 2|stand 6 40 3 2 1|stand 62 40 3 2 1|guirlande 30 36 12 1 0|parterre 7 17 4 1 0|parterre 60 17 4 1 1|terrasse 14 17 3 2 3|terrasse 53 17 3 2 0'),
      ...garnir(undefined, 'grand_palmier 11 40|grand_palmier 60 40',
        'jarre 17 33|jarre 6 23|jarre 6 31|jarre 65 31|jarre 65 23|caisses 16 40|tonneau 17 40 1 1 1|cordages 21 41|caisses 54 40|tonneau 55 40 1 1 0|cordages 50 41|caisses 34 45|tonneau 38 46 1 1 1|cordages 33 47|sacs 9 41|sacs 48 41',
        'lampadaire 31 41|lampadaire 40 41|lampadaire 32 33|lampadaire 39 33|lampadaire 31 19|lampadaire 40 19|lampadaire 32 46|lampadaire 39 43', 'badauds 9 27 2 1 7 desert|badauds 20 26 2 1 6 desert|badauds 49 27 2 1 2 desert|badauds 60 28 2 1 1 desert|badauds 29 29 2 1 4 desert|badauds 23 38 2 1 8 desert|badauds 51 37 2 1 0 desert|badauds 13 15 2 1 5 desert|badauds 57 15 2 1 3 desert')],
  };

  const MURS = { haut: '#e0bc88', clair: '#f4dcb0', bas: ['#7a4a30', '#9c6844', '#c08c60', '#e0b48c'] }, SOL = ['#a87c54', '#c49a6c', '#dcb88c', '#f0d8b0'];
  const boutiques = commerces('sablier', [
    { genre: 'table', cle: 'datterie', nom: 'La Datterie du Port', sous: 'Du miel, des épices, et de l\'eau à volonté', biome: 'desert', sorte: 'sable', garni: 0, tons: { plancher: SOL, tapis: ['#7c2c24', '#a84c34', '#d08450', '#f0c488'], murs: MURS }, marchand: { nom: 'Timbale, cuisinière', id: 'v_timbale' },
      accueil: ['Entre, entre ! Ici, le verre d\'eau est offert. Pendant trois ans, on n\'a pas pu.', 'Mange avant de reprendre la route. Mes plats tiennent cinq victoires, et le ventre s\'en souvient.'], encore: 'Tu as mangé, aujourd\'hui ? Non. Ça se voit.', vend: 'Du sucré pour durer, du piquant pour frapper. Pour qui ?' },
    { genre: 'atelier', cle: 'parfumerie', nom: 'La Goutte d\'Ambre', sous: 'Parfums de Nanohana et voiles de route', biome: 'desert', sorte: 'sable', garni: 8, tons: { plancher: SOL, tapis: ['#4c2c68', '#744c94', '#a07cc0', '#d8bce8'], murs: MURS }, marchand: { nom: 'Pavane, parfumeuse', id: 'v_pavois' },
      accueil: ['Attention à la marche, et à ton nez. Un homme-chien s\'est évanoui là, hier.', 'Un parfum bien choisi vaut un bouclier. L\'ennemi pleure, et toi, tu bouges.'], encore: 'Ne débouche rien sans moi. Surtout pas le rouge.', vend: 'Une goutte suffit. Deux, c\'est une déclaration de guerre.' },
    { genre: 'parure', cle: 'dunes', nom: 'Les Voiles de la Dune', sous: 'Le désert, en plus élégant', biome: 'desert', sorte: 'sable', garni: 2, tons: { plancher: SOL, tapis: ['#8c5c1c', '#b88434', '#dcb060', '#f8dc9c'], murs: MURS }, marchand: { nom: 'Mestre Soufflet, tailleur', id: 'v_soufflet' },
      accueil: ['Le Crocodile commandait au sable. Il est parti, le sable est resté. Il s\'ennuyait.', 'Alors je lui apprends à tourner autour des gens. Ça ne frappe pas plus fort, mais quelle allure !'], encore: 'Secoue tes bottes avant d\'entrer. Non, attends, ça peut se vendre.', vend: 'Du sable autour de toi, ou des dunes derrière ton navire ?' },
  ]);
  const gens = {
    guide: { nom: 'Troc, guide du bazar', id: 'v_troc', zone: 'ville', ou: [38, 40], sens: -1 }, marin: { nom: 'Creuset, patron de boutre', id: 'v_creuset', zone: 'ville', ou: [16, 41], sens: 1 }, conteur: { nom: 'Le vieux Sieste, conteur', id: 'v_sieste', zone: 'ville', ou: [30, 28], sens: 1 },
    gamine: { nom: 'Clepsydre, six ans', id: 'v_clepsine_petite', zone: 'ville', ou: [39, 30], sens: -1 }, epiciere: { nom: 'Resine, marchande d\'épices', id: 'v_resine', zone: 'ville', ou: [16, 25], sens: -1 }, sentinelle: { nom: 'Un garde royal', id: 'v_garde_royal', zone: 'ville', ou: [32, 10], sens: 1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Bienvenue au grand bazar de Nanohana ! On trouve tout, sauf la sortie.', 'Trois boutiques à ne pas rater. Sur le quai, La Goutte d\'Ambre et La Datterie. En haut des marches, à gauche, Les Voiles de la Dune.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['Le quai pour manger et pour les parfums. En haut, à gauche du bassin, pour les voiles.'] }],
    marin: [{ dit: ['Mon boutre a traversé le fleuve Sandora avec trente rebelles et un canard à bord.', 'Le canard tenait la barre. C\'est le seul voyage où l\'on n\'a pas eu de retard.'] }], conteur: [{ dit: ['Un jour, une princesse a crié d\'arrêter la guerre, et personne n\'entendait.', 'Alors la pluie est tombée, et tout le monde s\'est tu. Je raconte ça chaque soir. Je pleure toujours au même endroit.'] }],
    gamine: [{ dit: ['Regarde, de l\'eau ! Elle monte toute seule, et elle retombe !', 'Maman dit qu\'avant, on n\'avait pas le droit de jouer avec. Avant, c\'était nul.'] }], epiciere: [{ dit: ['Safran, cumin, poivre long ! Respire... Non, pas si fort !', 'Voilà. Ça passera d\'ici demain.'] }], sentinelle: [{ dit: ['Le palais des parfums est fermé : le roi Cobra y essaie sa nouvelle eau de toilette.', 'On attend que ça se dissipe. On a déjà perdu deux palmiers.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Nanohana', x: 33, y: 10, modele: 'passeur', cap: 'est', par: 'En bateau', invite: 'Prendre le bateau pour la ville' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    rivage: 'Le port', portes: {
      erumalu: { nom: 'Erumalu', vue: 'ruines', bord: ['ouest', 26, 2, { long: 5, creuse: 9 }], ferme: 'Les caravanes d\'Erumalu. « On ne part pas le ventre vide, ni avec la Marine derrière soi. » Le chamelier ne discute pas.' },
      yuba: { nom: 'Yuba', vue: 'dunes', bord: ['est', 26, 2, { long: 5, creuse: 9 }], ferme: 'La piste de Yuba. Une journée de désert. « Va d\'abord voir ce qui est arrivé à Erumalu, dit le chamelier. Tu comprendras pourquoi on a soif. »' },
      rainbase: { nom: 'Rainbase', vue: 'casino', bord: ['ouest', 15, 4, { long: 5, creuse: 2 }], ferme: 'La piste de Rainbase, la ville du casino. Le chamelier secoue la tête. « Par ici, personne n\'y va sans passer par Yuba. »' },
      route_royale: { nom: 'Alubarna', vue: 'desert', bord: ['est', 15, 4, { long: 5, creuse: 2 }], ferme: 'La route royale, vers Alubarna. Elle est vide. Quand une route est vide à ce point, c\'est que quelqu\'un attend au milieu.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'SUR LE QUAI : à manger et des parfums. AU BOUT DE LA RUE DU BAZAR : à gauche Erumalu, à droite Yuba. AU BOUT DE LA RUE DU HAUT : à gauche Rainbase, à droite Alubarna, la capitale.', palais_parfums: 'Le palais des parfums. Trois coupoles d\'or, et l\'odeur de mille fleurs. On dit que le premier parfumeur l\'a construit pour retrouver celle qu\'il avait perdue.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_SABLIER;
