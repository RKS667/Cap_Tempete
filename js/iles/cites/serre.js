// Water Seven, la ville haute : la grande fontaine, ses deux chutes, les canaux ou passent les Yagara, et le marche aux masques.
var CITE_SERRE = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces, rosace } = CADASTRE, { chose } = PLUME;
  const S = 'serre_ville', TONS = 4;
  const PORTES = {
    marmite: { dans: 'marmite', type: 'chope' }, compagnon: { dans: 'compagnon', type: 'marteau' }, embruns: { dans: 'embruns', type: 'goutte' },
    loueuse: { ferme: '« Yagara à louer. » Un mot dessous : « Tous sortis. Ils avaient envie d\'une promenade. »' }, masques: { ferme: 'L\'atelier des masques. Un visage te regarde par la fenêtre. Puis un autre. Puis douze.' }, eclusier: { ferme: 'L\'éclusier. Il surveille le niveau de l\'eau. Depuis son lit, au deuxième étage, au cas où.' },
    voilier: { ferme: 'Un maître voilier. « Rentré du chantier dans une heure. » Le mot a l\'air vieux.' }, architecte: { ferme: 'Une architecte. Elle dessine une ville qui flotte. Ici, ce n\'est pas un rêve, c\'est un projet.' }, pianiste: { ferme: 'Quelqu\'un joue du piano. La marée haute fait les pédales.' },
    tonnelier: { ferme: 'Tu frappes. On te répond en frappant aussi, mais sur un tonneau.' }, retraite: { ferme: 'Un vieux conducteur de train de mer. Il s\'arrête à chaque porte, et il annonce la pièce.' }, dentiste: { ferme: '« Dentiste pour Yagara. » On entend hennir, puis un grand plouf.' }, chanteuse: { ferme: 'Une chanteuse s\'entraîne. Un verre casse. « Encore un ! » dit-elle, ravie.' },
  };
  const TEINTES = {
    cote: ['#5c7088', '#8094a8', '#a4b8c8', '#d0e0e8'], dalle: ['#8494a8', '#a4b4c4', '#c4d2da', '#e8f2f4'],
    sols: { nu: ['dalle', ['#8c98a4', '#a8b4bc', '#c8d2d4', '#ecf2f0']], terre: ['dalle', ['#a47c68', '#c09a84', '#dcbca4', '#f4dcc8']], dalle: ['dalle', ['#7c90a4', '#9cb0c0', '#c0d0d8', '#e8f4f4']], herbe: ['herbe', ['#3c6c50', '#5c9468', '#88b880', '#bce0ac']], crete: ['roche', ['#6c8094', '#8ca0b0', '#b0c0cc', '#d8e6ec']] },
    soleil: ['#fff0dc', 3.4, [6, 7.8, 4.5]], ciel: ['#b8dcf8', '#a8a0a8', 1.6], voute: ['#2078bc', '#60b4dc', '#b4dcec', '#f4f0e4'], loin: '#a8c4d4', brume: ['#d8ecf4', 28, 76], eau: ['#0c6484', '#1ca0ac', '#90e4dc', '#fcfff8'], bord: '#fff4e4', etoiles: false, nuages: ['#ffffff', '#e4f0f4', '#b8ccd8'], astre: ['#fffff4', 0.7, 0.6, 5],
  };
  const canal = (x) => [['boite', x, 20, 4, 21, '~'], ['boite', x, 26, 4, 3, '_'], ['palier', 2, x, 26, 4, 3], ['boite', x, 37, 4, 3, '_']];

  const ville = {
    nom: 'Water Seven, la ville haute', sous: 'Sous la grande fontaine', taille: [72, 50], graine: 97, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 2, 1, 20, 70, 14], ['palier', 4, 1, 1, 70, 19], ['palier', 5, 1, 9, 25, 2], ['palier', 5, 46, 9, 25, 2], ['palier', 6, 1, 6, 25, 3], ['palier', 6, 46, 6, 25, 3], ['palier', 7, 1, 3, 25, 3], ['palier', 7, 46, 3, 25, 3], ['palier', 7, 1, 1, 25, 2], ['palier', 7, 46, 1, 25, 2],
      ['palier', 3, 1, 34, 4, 3], ['palier', 3, 67, 34, 4, 3], ['palier', 4, 1, 20, 4, 14], ['palier', 4, 67, 20, 4, 14], ['palier', 6, 1, 9, 4, 11], ['palier', 6, 67, 9, 4, 11],
      ['palier', 5, 26, 1, 20, 10], ['marches', '/', 31, 11, 10],
      ['palier', 1, 33, 34, 6, 1], ['marches', '/', 33, 34, 6], ['marches', '/', 33, 35, 6], ['palier', 3, 31, 20, 10, 1], ['marches', '/', 31, 20, 10], ['marches', '/', 31, 21, 10],
      ['boite', 1, 41, 70, 4, '~'], ...canal(20), ...canal(48), ['boite', 33, 41, 6, 4, '_'], ['boite', 12, 41, 3, 4, '_'], ['boite', 57, 41, 3, 4, '_'],
      ['sentier', 35, 48, 35, 22], ['sentier', 36, 48, 36, 22], ['sentier', 35, 19, 35, 12], ['sentier', 36, 19, 36, 12], ['sentier', 5, 38, 66, 38], ['sentier', 5, 27, 66, 27], ['sentier', 5, 16, 66, 16], ['sentier', 5, 47, 66, 47], ['sentier', 13, 46, 13, 39], ['sentier', 58, 46, 58, 39],
      rosace(36, 28, 3.2), rosace(36, 16, 2.6),
    ],
    batiments: [
      ...rangee('quai_o', '5.2:poisson@loueuse 4.2 6.2:chope@marmite', { sorte: S, x: 5, y: 34, tons: TONS, portes: PORTES }), ...rangee('quai_m', '4.2@eclusier 5.1:oeil@masques', { sorte: S, x: 24, y: 34, tons: TONS, decale: 3, portes: PORTES }), ...rangee('quai_n', '5.1:roue@tonnelier 4.2', { sorte: S, x: 39, y: 34, tons: TONS, decale: 2, portes: PORTES }), ...rangee('quai_e', '6.2:marteau@compagnon 4.2 5.2:fil@voilier', { sorte: S, x: 52, y: 34, tons: TONS, decale: 1, portes: PORTES }),
      ...rangee('mi_o', '5.3 4.2@dentiste 6.2', { sorte: S, x: 5, y: 20, tons: TONS, decale: 2, portes: PORTES }), ...rangee('mi_m', '3.2 4.3@chanteuse', { sorte: S, x: 24, y: 20, tons: TONS, portes: PORTES }), ...rangee('mi_n', '4.3@pianiste 3.2', { sorte: S, x: 41, y: 20, tons: TONS, decale: 3, portes: PORTES }), ...rangee('mi_e', '6.3:goutte@embruns 4.2 5.3', { sorte: S, x: 52, y: 20, tons: TONS, decale: 1, portes: PORTES }),
      ...rangee('haut_o', '4.3 5.2:plume@architecte 4.3', { sorte: S, x: 13, y: 12, tons: TONS, portes: PORTES }), ...rangee('haut_e', '4.3 5.2@retraite 4.3', { sorte: S, x: 46, y: 12, tons: TONS, decale: 2, portes: PORTES }),
      ...[[9, '4.2 4.3 5.2 4.2 4.3'], [6, '5.2 4.2 4.3 4.2 4.2'], [3, '4.2 5.2 4.2 4.3 4.2'], [1, '5.2 4.1 4.2 4.1 4.2']].flatMap(([y, texte], i) => [...rangee('gradin_o' + i, texte, { sorte: S, x: 5, y, tons: TONS, loin: true, decale: i }), ...rangee('gradin_e' + i, texte, { sorte: S, x: 46, y, tons: TONS, loin: true, decale: i + 2 })]),
      ...[1, 5, 9, 13, 17, 21, 26, 31].flatMap((y, i) => [...rangee('bord_o' + i, '4.2', { sorte: S, x: 1, y, tons: TONS, loin: true, decale: i }), ...rangee('bord_e' + i, '4.2', { sorte: S, x: 67, y, tons: TONS, loin: true, decale: i + 1 })]),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 46, 'Lire le plan de la ville'), chose('grande_fontaine', 'fontaine_geante', 31, 2, 'Regarder la grande fontaine', { l: 10, p: 8, fige: true, acces: { dx: 5, dy: 8 } })],
    meubles: [{ meuble: 'chute_serre', x: 20, y: 20, l: 4, p: 2, taille: 4 }, { meuble: 'chute_serre', x: 48, y: 20, l: 4, p: 2, taille: 4 }, { meuble: 'porte_quai', x: 5, y: 12, l: 8, p: 2, teinte: 1 }, { meuble: 'porte_quai', x: 59, y: 12, l: 8, p: 2, teinte: 2 },
      ...[[33, 41, 6, 4, 'ns', 1], [12, 41, 3, 4, 'ns', 1], [57, 41, 3, 4, 'ns', 1], [20, 37, 4, 3, 'eo', 1], [48, 37, 4, 3, 'eo', 1], [20, 26, 4, 3, 'eo', 3], [48, 26, 4, 3, 'eo', 3]].map(([x, y, l, p, sens, taille]) => ({ meuble: 'parapets', x, y, l, p, sens, taille, sorte: 'eaux', creux: true })),
      ...[[5, 42, 1], [16, 43, 0], [26, 42, 2], [41, 43, 3], [52, 42, 0], [63, 43, 1], [20, 31, 3], [48, 32, 2], [20, 24, 1], [48, 24, 0]].map(([x, y, teinte]) => ({ meuble: 'yagara', x, y, l: 3, teinte })),
      ...garnir('eaux', 'stand 25 24 3 2 2|stand 29 24 3 2 1|stand 40 24 3 2 9|stand 44 24 3 2 7|kiosque 25 29 4 3 1|kiosque 43 29 4 3 0|terrasse 30 30 3 2 0|terrasse 39 30 3 2 2',
        'stand 6 24 3 2 1|stand 10 24 3 2 0|terrasse 15 24 3 2 1|parterre 6 30 3 1 1|stand 11 30 3 2 6|terrasse 15 30 3 2 0|terrasse 53 24 3 2 2|stand 58 24 3 2 3|stand 62 24 3 2 8|stand 53 30 3 2 5|terrasse 58 30 3 2 1|terrasse 62 30 3 2 3',
        'garde_corps 5 33 5 1|garde_corps 10 33 5 1|garde_corps 15 33 5 1|garde_corps 24 33 4 1|garde_corps 28 33 5 1|garde_corps 39 33 5 1|garde_corps 44 33 4 1|garde_corps 52 33 5 1|garde_corps 57 33 5 1|garde_corps 62 33 5 1',
        'garde_corps 5 19 5 1|garde_corps 10 19 5 1|garde_corps 15 19 5 1|garde_corps 24 19 7 1|garde_corps 41 19 7 1|garde_corps 52 19 5 1|garde_corps 57 19 5 1|garde_corps 62 19 5 1',
        'arbre_bac 32 23 1 1 0|arbre_bac 39 23 1 1 1|arbre_bac 32 33 1 1 2|arbre_bac 39 33 1 1 0|arbre_bac 30 13 1 1 1|arbre_bac 41 13 1 1 2|arbre_bac 30 18 1 1 0|arbre_bac 41 18 1 1 1|parterre 27 11 3 1 0|parterre 42 11 3 1 1|parterre 14 18 5 1 2|parterre 53 18 5 1 0|terrasse 24 17 3 2 1|terrasse 45 17 3 2 2',
        'terrasse 27 3 3 2 0|terrasse 42 3 3 2 1|parterre 26 1 5 1 0|parterre 41 1 5 1 2|arbre_bac 26 6 1 1 0|arbre_bac 45 6 1 1 1|parterre 27 8 3 1 1|parterre 42 8 3 1 0|arbre_bac 29 6 1 1 2|arbre_bac 42 6 1 1 0|parterre 6 18 4 1 0|parterre 62 18 4 1 1|arbre_bac 13 18 1 1 1|arbre_bac 58 18 1 1 2',
        'arbre_bac 31 40 1 1 0|arbre_bac 40 40 1 1 2|parterre 6 40 4 1 1|parterre 62 40 4 1 2|parterre 25 40 4 1 0|parterre 43 40 4 1 1|arbre_bac 31 45 1 1 1|arbre_bac 40 45 1 1 0|parterre 17 45 5 1 2|parterre 50 45 5 1 0|guirlande 31 36 10 1 0|guirlande 30 28 12 1 2'),
      ...garnir(undefined, 'lampadaire 32 39|lampadaire 39 39|lampadaire 10 39|lampadaire 16 39|lampadaire 55 39|lampadaire 61 39|lampadaire 30 26|lampadaire 41 26|lampadaire 19 25|lampadaire 52 25|lampadaire 19 30|lampadaire 52 30|lampadaire 32 18|lampadaire 39 18|lampadaire 20 17|lampadaire 51 17|lampadaire 10 45|lampadaire 24 45|lampadaire 47 45|lampadaire 61 45',
        'caisses 6 14|cordages 11 14|caisses 64 14|tonneau 60 14 1 1 1|banc 27 9 1 2 0|banc 44 9 1 2 1|banc 28 14 1 2 0|banc 43 14 1 2 1|caisses 8 36|tonneau 9 36 1 1 1|cordages 25 36|caisses 53 36|tonneau 57 36 1 1 0|cordages 63 36|caisses 7 45|cordages 28 45|tonneau 44 45 1 1 1|caisses 64 45',
        'badauds 27 27 2 1 0 eau|badauds 42 28 2 1 1 eau|badauds 9 27 2 1 2 eau|badauds 60 28 2 1 0 eau|badauds 26 38 2 1 1 eau|badauds 40 37 2 1 2 eau|badauds 17 16 2 1 0 eau|badauds 54 15 2 1 1 eau|badauds 20 47 2 1 2 eau|badauds 51 48 2 1 0 eau|badauds 37 13 2 1 1 eau')],
  };

  const MURS = { haut: '#a8bccc', clair: '#c8dae2', bas: ['#2c4860', '#44688a', '#6890ac', '#98bccc'] }, SOL = ['#5c4838', '#7c6450', '#a0846c', '#c8ac90'];
  const boutiques = commerces('serre', [
    { genre: 'table', cle: 'marmite', nom: 'La Marmite de l\'Écluse', sous: 'Viande à l\'eau et cola frais', biome: 'port', sorte: 'eaux', garni: 1, tons: { plancher: SOL, tapis: ['#1c4c6c', '#2f6c94', '#5c9cbc', '#a4d4e4'], murs: MURS }, marchand: { nom: 'Petitlait, patron', id: 'v_petitlait' },
      accueil: ['Assieds-toi ! La spécialité, c\'est la viande attendrie dans l\'eau de la ville. Tu n\'as même pas besoin de dents.', 'Un repas, cinq victoires. C\'est la règle de la maison, et la maison ne perd jamais.'], encore: 'La marmite est encore chaude. Elle n\'a jamais refroidi, en fait.', vend: 'De la viande, ou du cola ? Les deux, c\'est au moins un cyborg.' },
    { genre: 'atelier', cle: 'compagnon', nom: 'L\'Atelier du Compagnon', sous: 'Fournisseur des chantiers Galley-La', biome: 'port', sorte: 'eaux', garni: 6, tons: { plancher: SOL, tapis: ['#4c3420', '#745030', '#a07848', '#d0a878'], murs: MURS }, marchand: { nom: 'Casimir, compagnon charpentier', id: 'v_casimir' },
      accueil: ['Mes gants ont porté un mât de quarante mètres. Le mât se porte bien, le gars aussi.', 'Et si tu veux passer inaperçu, j\'ai des masques. Ici, c\'est carnaval toute l\'année.'], encore: 'Montre tes mains. Hm. Des mains de pirate. Ça se soigne.', vend: 'Des gants pour cogner, un masque pour surprendre. Pour qui ?' },
    { genre: 'parure', cle: 'embruns', nom: 'La Maison des Embruns', sous: 'L\'eau de la fontaine, sur mesure', biome: 'port', sorte: 'eaux', garni: 9, tons: { plancher: SOL, tapis: ['#1c5c84', '#2c84b0', '#5cb4d4', '#b0e8f4'], murs: MURS }, marchand: { nom: 'Colchique, fontainière', id: 'v_colchique' },
      accueil: ['Toute l\'eau de la ville passe par la grande fontaine. J\'en détourne un peu. Ne le dis pas au maire.', 'Elle tourne autour de toi, elle retombe, et tu restes au sec. J\'ai mis neuf ans à trouver.'], encore: 'Tu es sec ? Alors ça marche toujours.', vend: 'Un jet d\'eau pour toi, ou un canal derrière ton navire ?' },
  ]);
  const gens = {
    guide: { nom: 'Carène, batelière', id: 'v_carene', zone: 'ville', ou: [38, 46], sens: -1 }, gondolier: { nom: 'Zéphyrin, loueur de Yagara', id: 'v_zephyrin', zone: 'ville', ou: [17, 40], sens: 1 }, lavandiere: { nom: 'Ciseline, lavandière', id: 'v_ciseline', zone: 'ville', ou: [24, 30], sens: -1 },
    apprenti: { nom: 'Rivet, huit ans', id: 'v_rivet', zone: 'ville', ou: [38, 25], sens: -1 }, ancien: { nom: 'Le vieux Goutte', id: 'v_goutte', zone: 'ville', ou: [33, 13], sens: 1 }, facteur: { nom: 'Sud, factrice', id: 'v_sud', zone: 'ville', ou: [47, 27], sens: -1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Te voilà dans la ville haute ! Tout en haut, la grande fontaine. Toute l\'eau part de là.', 'Trois boutiques : La Marmite et L\'Atelier du Compagnon sur le quai, La Maison des Embruns à l\'étage, après le pont de droite.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['La Marmite à gauche sur le quai, L\'Atelier à droite. Les Embruns, au-dessus de L\'Atelier.'] }],
    gondolier: [{ dit: ['Un Yagara, ça ne se conduit pas. Ça se vexe, ça se console, et ça avance quand ça veut.', 'Le tien t\'aimait bien, non ? Celui-là, il t\'a mordillé. C\'est pareil.'] }], lavandiere: [{ dit: ['Chaque année, la grande marée monte un peu plus. Un jour, elle prendra les rues d\'en bas.', 'Le maire dit qu\'il fera flotter toute la ville. En attendant, moi, j\'étends mon linge plus haut.'] }],
    apprenti: [{ dit: ['Plus tard, je serai chef de chantier ! J\'ai déjà un marteau.', 'Et j\'ai déjà cassé une fenêtre. Paulie dit que je suis en avance.'] }], ancien: [{ dit: ['Un homme-poisson a construit un train qui roule sur la mer. Personne n\'y croyait.', 'On l\'a remercié trop tard. Alors maintenant, je dis merci à tout le monde. Merci, toi.'] }],
    facteur: [{ dit: ['Ici, le courrier arrive toujours. Mouillé, mais il arrive.', 'J\'ai une lettre pour « le géant du quai ». Je cherche encore le quai.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Water Seven', x: 22, y: 5, modele: 'portique', sorte: 'fanions', invite: 'Monter à la ville haute' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    rivage: 'Le port', portes: {
      cap: { nom: 'Le cap', vue: 'mer', bord: ['ouest', 26, 2, { long: 5, creuse: 8 }] },
      dock: { nom: 'Chantier n°1', vue: 'grues', bord: ['est', 37, 0, { long: 5, creuse: 2 }] },
      ferraille: { nom: 'Chez Franky', vue: 'rouille', bord: ['est', 46, 0, { long: 5 }], ferme: 'Une ruelle qui sent la rouille. « FRANKY. On démonte TOUT. » Tu n\'as rien à démonter. Pas encore.' },
      gare: { nom: 'Blue Station', vue: 'rails', bord: ['ouest', 37, 0, { long: 5, creuse: 2 }] },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'SUR CE QUAI, à droite : les Franky. SUR LE QUAI D\'EN FACE : à gauche la gare, à droite le chantier n°1. À L\'ÉTAGE, à gauche : le cap. TOUT EN HAUT : la grande fontaine. L\'eau monte à minuit.', grande_fontaine: 'La grande fontaine de Water Seven. L\'eau monte de la mer, on ne sait pas comment, et redescend par toutes les rues. Sur le bord, des mots gravés : « Rien ne coule, ici. Tout circule. »' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_SERRE;
