// Loguetown, la grande ville : la porte de fer, la rue des voiliers, la grande place aux deux fontaines, et l'avenue qui monte a la mairie.
var CITE_LANTERNE = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces, rosace } = CADASTRE, { chose } = PLUME;
  const S = 'logue', H = 'logue_haut';
  // Les portes de la ville : celles qui s'ouvrent, et celles ou l'on frappe.
  const PORTES = {
    rotisserie: { dans: 'rotisserie', type: 'chope' }, bottier: { dans: 'bottier', type: 'botte' }, vestiaire: { dans: 'vestiaire', type: 'fil' },
    poissonnier: { ferme: 'Fermé. Une ardoise : « Parti pêcher. Si le poisson gagne, voir ma sœur. »' }, dortoir: { ferme: 'Un dortoir de marins. Ça ronfle à trois voix, et ça tombe presque juste.' }, cordier: { ferme: '« Cordes, câbles, nœuds sur mesure. » Quelqu\'un crie : « Une minute, je suis coincé ! »' },
    boulanger: { ferme: 'La boulangerie a tout vendu. Il reste l\'odeur, et elle est gratuite.' }, horloger: { ferme: 'Vingt pendules, vingt heures. L\'horloger dit que c\'est la tour qui se trompe.' }, libraire: { ferme: '« La Vie de Roger », tome un. Le libraire attend le tome deux depuis vingt-deux ans.' },
    greffier: { ferme: 'Un notaire. Avant de partir pour Grand Line, on lui laisse un papier. Il en a une pleine cave.' }, pension: { ferme: '« Chambres avec vue sur l\'échafaud. » C\'est barré. En dessous : « avec vue sur la place ».' }, logeuse: { ferme: 'Une voix de femme : « Si c\'est pour le loyer, je suis morte ! »' }, veuve: { ferme: 'Sur le paillasson : « Pas de pirates. » Un pirate s\'est essuyé les pieds dessus, très poliment.' },
  };

  const TEINTES = { dalle: ['#8c8478', '#aca496', '#ccc4b4', '#ece6d8'], sols: { nu: ['dalle', ['#847c70', '#a49c8c', '#c4bcac', '#e2dccc']], herbe: ['herbe', ['#4a6638', '#688848', '#8cac5c', '#b4cc84']], terre: ['dalle', ['#94745c', '#b4947c', '#d2b49c', '#ecd8c0']], dalle: ['dalle', ['#8c8478', '#aca496', '#ccc4b4', '#ece6d8']], crete: ['roche', ['#6a645c', '#8c8478', '#aca496', '#ccc4b4']] }, soleil: ['#fff0d0', 2.9, [-5, 9, 5]], ciel: ['#dfe6f0', '#8a7868', 1.6], voute: ['#3a6a9c', '#7ca4c0', '#bccdd0', '#f0dcc0'], loin: '#8a9cb0', brume: ['#c4d0d8', 24, 54], eau: ['#1c4a70', '#33749c', '#a0ccd8', '#f6ffff'], bord: '#f4ead0', etoiles: false, nuages: ['#e4e2e0', '#c0c0c8', '#8c90a0'], astre: ['#fff0d0', 0.3, 0.6, 5] };

  const ville = {
    nom: 'Loguetown, la grande place', sous: 'La ville du début et de la fin', taille: [72, 50], graine: 71, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 0, 1, 40, 70, 9], ['palier', 2, 1, 32, 70, 8], ['palier', 4, 1, 13, 70, 19], ['palier', 5, 1, 10, 70, 6], ['palier', 6, 1, 5, 70, 5], ['palier', 7, 1, 1, 70, 4],
      ['palier', 5, 1, 40, 5, 9], ['palier', 7, 1, 32, 5, 8], ['palier', 7, 1, 1, 5, 31], ['palier', 5, 66, 40, 5, 9], ['palier', 7, 66, 32, 5, 8], ['palier', 7, 66, 1, 5, 31],
      ['palier', 1, 33, 40, 6, 1], ['marches', '/', 33, 40, 6], ['marches', '/', 33, 41, 6], ['palier', 3, 33, 32, 6, 1], ['marches', '/', 33, 32, 6], ['marches', '/', 33, 33, 6],
      ['palier', 3, 12, 32, 3, 1], ['marches', '/', 12, 32, 3], ['marches', '/', 12, 33, 3], ['palier', 3, 57, 32, 3, 1], ['marches', '/', 57, 32, 3], ['marches', '/', 57, 33, 3],
      ['marches', '/', 32, 16, 8], ['marches', '/', 33, 10, 6],
      ['sentier', 35, 48, 35, 17], ['sentier', 36, 48, 36, 17], ['sentier', 7, 45, 64, 45], ['sentier', 7, 37, 64, 37],
      rosace(36, 24, 3.2), rosace(36, 46, 2.4),
    ],
    batiments: [
      ...rangee('quai_o', '4.2 5.1:poisson@poissonnier 3.2 4.1 5.2:lettre@dortoir 4.2', { sorte: S, x: 7, y: 40, portes: PORTES }), ...rangee('quai_e', '4.2 5.2:ancre@cordier 3.1 4.2 5.1:scie 4.2', { sorte: S, x: 40, y: 40, decale: 1, portes: PORTES }),
      ...rangee('voiliers_o', '5.2 _3 4.1:pain@boulanger 5.2 4.1:botte@bottier 4.2', { sorte: S, x: 7, y: 32, decale: 2, portes: PORTES }), ...rangee('voiliers_e', '4.2:livre@libraire 5.1 4.2 5.1:horloge@horloger _3 5.2@veuve', { sorte: S, x: 39, y: 32, portes: PORTES }),
      ...rangee('place_o', '6.3@pension 5.4 6.3:chope@rotisserie 7.4', { sorte: H, x: 7, y: 13, p: 3, portes: PORTES }), ...rangee('place_e', '7.4 6.3:fil@vestiaire 5.4 6.3@logeuse', { sorte: H, x: 41, y: 13, p: 3, decale: 1, portes: PORTES }),
      ...rangee('av_o', '5.3:plume@greffier 6.4', { sorte: H, x: 21, y: 8, p: 2, decale: 1, portes: PORTES }), ...rangee('av_e', '6.4 5.3', { sorte: H, x: 40, y: 8, p: 2 }),
      ...rangee('fond_o', '5.3 4.2 5.3 4.2 5.3', { sorte: S, x: 4, y: 2, loin: true }), ...rangee('fond_e', '5.3 4.2 5.3 4.2', { sorte: S, x: 49, y: 2, loin: true, decale: 1 }),
      ...[7, 13, 19, 25].flatMap((y, i) => [...rangee('bord_o' + i, i % 2 ? '4.3' : '5.2', { sorte: i % 2 ? H : S, x: 1, y, loin: true, decale: i }), ...rangee('bord_e' + i, i % 2 ? '5.2' : '4.3', { sorte: i % 2 ? S : H, x: 66, y, loin: true, decale: i + 1 })]),
      ...[33, 37, 43].flatMap((y, i) => [...rangee('bas_o' + i, '4.2', { sorte: S, x: 1, y, loin: true, decale: i }), ...rangee('bas_e' + i, '4.2', { sorte: S, x: 66, y, loin: true, decale: i + 2 })]),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 47, 'Lire le plan de la ville'), chose('mairie', 'mairie_logue', 29, 2, 'Regarder la mairie', { l: 14, p: 4, fige: true, acces: { dx: 7, dy: 4 } })],
    meubles: [{ meuble: 'arche_logue', x: 31, y: 38, l: 10, p: 1, creux: true }, { meuble: 'campanile_logue', x: 45, y: 2, l: 3, p: 3 }, { meuble: 'grande_fontaine', x: 22, y: 22, l: 3, p: 3, teinte: 0 }, { meuble: 'grande_fontaine', x: 47, y: 22, l: 3, p: 3, teinte: 0 },
      ...garnir('logue', 'stand 8 18 3 2 0|stand 12 18 3 2 1|stand 16 18 3 2 5|stand 8 25 3 2 2|stand 12 25 3 2 4|stand 16 25 3 2 7',
        'terrasse 53 18 3 2 0|terrasse 57 18 3 2 1|terrasse 61 18 3 2 2|kiosque 57 23 4 3 1|parterre 53 24 2 1 1|parterre 63 24 2 1 2|terrasse 53 28 3 2 3|terrasse 62 28 3 2 0',
        'arbre_bac 31 19 1 1 0|arbre_bac 40 19 1 1 1|arbre_bac 31 23 1 1 2|arbre_bac 40 23 1 1 0|arbre_bac 31 27 1 1 1|arbre_bac 40 27 1 1 2|guirlande 31 21 10 1 0|guirlande 31 29 10 1 2',
        'parterre 21 19 5 1 0|parterre 46 19 5 1 2|parterre 21 28 5 1 1|parterre 46 28 5 1 0|banc 27 23 1 2 0|banc 44 23 1 2 1|banc 20 23 2 1 1|banc 51 23 2 1 1',
        'garde_corps 7 31 5 1|garde_corps 15 31 6 1|garde_corps 21 31 6 1|garde_corps 27 31 6 1|garde_corps 39 31 6 1|garde_corps 45 31 6 1|garde_corps 51 31 6 1|garde_corps 60 31 5 1',
        'garde_corps 7 39 6 1|garde_corps 13 39 6 1|garde_corps 19 39 6 1|garde_corps 25 39 6 1|garde_corps 41 39 6 1|garde_corps 47 39 6 1|garde_corps 53 39 6 1|garde_corps 59 39 6 1',
        'arbre_bac 31 38 1 1 0|arbre_bac 40 38 1 1 1|stand 18 34 3 2 3|terrasse 48 34 3 2 1|terrasse 8 34 3 2 2|stand 63 34 3 2 9|guirlande 20 36 10 1 1|guirlande 43 36 10 1 3',
        'arbre_bac 32 13 1 1 1|arbre_bac 39 13 1 1 2|parterre 22 11 5 1 1|parterre 45 11 5 1 2|arbre_bac 28 7 1 1 0|arbre_bac 43 7 1 1 2|parterre 22 7 4 1 0|parterre 46 7 4 1 1|kiosque 13 6 4 3 2|kiosque 55 6 4 3 0'),
      ...garnir(undefined, 'lampadaire 30 17|lampadaire 41 17|lampadaire 27 26|lampadaire 44 26|lampadaire 20 17|lampadaire 51 17|lampadaire 15 38|lampadaire 27 38|lampadaire 44 38|lampadaire 56 38|lampadaire 30 44|lampadaire 41 44|lampadaire 16 44|lampadaire 55 44|lampadaire 31 10|lampadaire 40 10|lampadaire 27 7|lampadaire 44 7',
        'tonneau 8 42 1 1 1|tonneau 9 42 1 1 0|cordages 10 43|caisses 13 47|tonneau 14 47 1 1 1|cordages 22 47|caisses 24 43|caisses 58 42|tonneau 59 42 1 1 1|cordages 62 47|caisses 47 47|tonneau 49 47 1 1 0|petite_ancre 18 43|petite_ancre 52 43',
        'badauds 10 21 2 1 0 port|badauds 14 23 2 1 1 port|badauds 55 21 2 1 2 port|badauds 59 27 2 1 0 port|badauds 27 20 2 1 1 port|badauds 42 26 2 1 2 port|badauds 22 35 2 1 0 port|badauds 53 35 2 1 1 port|badauds 20 43 2 1 2 port|badauds 46 43 2 1 0 port')],
  };

  const MURS = { haut: '#c4a67c', clair: '#dcc198', bas: ['#4a2e22', '#6a4532', '#8c6046', '#b0825e'] }, SOL = ['#5a3c2a', '#7c563c', '#a07650', '#c49c74'];
  const boutiques = commerces('lanterne', [
    { genre: 'table', cle: 'rotisserie', nom: 'La Broche d\'Or', sous: 'Ça grille depuis avant la grande ère', biome: 'port', sorte: S, garni: 0, tons: { plancher: SOL, tapis: ['#6a241c', '#94382a', '#bc5a40', '#e09070'], murs: MURS }, marchand: { nom: 'Fagotin, rôtisseur', id: 'v_vannier' },
      accueil: ['Bienvenue à La Broche d\'Or ! Ici, on mange debout, et on repart plus fort.', 'Ma cuisine tient au corps cinq bons combats. Après, il faut revenir. C\'est ça, le commerce.'], encore: 'Encore toi ? Bon signe. Pour toi ou pour moi ?', vend: 'Grillé, ou en bouteille ? Dis-moi qui a faim.' },
    { genre: 'atelier', cle: 'bottier', nom: 'Chez Trépointe', sous: 'Semelles, huiles et bons conseils', biome: 'port', sorte: S, garni: 3, tons: { plancher: SOL, tapis: ['#24384a', '#3a566c', '#5c7c94', '#90acbc'], murs: MURS }, marchand: { nom: 'Trépointe, bottière', id: 'v_ricochet' },
      accueil: ['Toi, tu pars pour Grand Line. Ça se voit à tes chaussures : elles ont peur.', 'Je vends du solide. Ça ne dure pas toujours : cinq victoires, et la mer a tout mangé.'], encore: 'Montre-moi l\'état de ces semelles... Oui. Assieds-toi.', vend: 'De quoi mieux cogner, ou mieux tenir debout. Pour qui ?' },
    { genre: 'parure', cle: 'vestiaire', nom: 'Le Vestiaire des Vents', sous: 'On y entre discret, on en sort remarqué', biome: 'port', sorte: S, garni: 2, tons: { plancher: SOL, tapis: ['#1c5a48', '#2c8068', '#54ac90', '#9cdcc4'], murs: { haut: '#a8b8a0', clair: '#c8d4bc', bas: ['#2c4038', '#44604e', '#648468', '#8cac8c'] } }, marchand: { nom: 'Madame Zéphirine', id: 'v_vendange' },
      accueil: ['Le jour de l\'orage, un grand vent vert a traversé la ville. J\'en ai attrapé un bout avec un parapluie.', 'Il ne rend pas plus fort. Mais il se voit de loin, et c\'est déjà beaucoup.'], encore: 'Ne ferme pas la porte trop vite, il s\'échappe.', vend: 'Un vent à porter sur soi, un autre à laisser derrière son navire.' },
  ]);
  const gens = {
    guide: { nom: 'Bourrasque, guide de la ville', id: 'v_bourrasque', zone: 'ville', ou: [32, 38], sens: 1 }, peintre: { nom: 'Vernis, peintre de rue', id: 'v_vernis', zone: 'ville', ou: [25, 26], sens: -1 }, garde_place: { nom: 'Un soldat de la Marine', id: 'v_bleu_marine', zone: 'ville', ou: [38, 11], sens: -1 },
    jumelle: { nom: 'Jumelle, qui attend son mari', id: 'v_jumelle', zone: 'ville', ou: [57, 46], sens: -1 }, gamin: { nom: 'Huppe, sept ans', id: 'v_huppe', zone: 'ville', ou: [46, 25], sens: 1 }, maraichere: { nom: 'Mirabelle, marchande de fruits', id: 'v_mirabelle', zone: 'ville', ou: [11, 20], sens: 1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Première fois dans la grande ville ? À gauche, l\'échafaud. Tout en haut, la mairie.', 'Trois boutiques valent le détour : La Broche d\'Or et Le Vestiaire des Vents sur la place, Chez Trépointe dans la rue des voiliers, juste au-dessus.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['La Broche d\'Or pour manger, Chez Trépointe pour s\'équiper, Le Vestiaire des Vents pour se faire remarquer.'] }],
    peintre: [{ dit: ['Je peins la foule du jour où Roger est mort. Dix mille visages, tous différents.', 'J\'en suis au quatre-centième. Bouge pas... Quatre cent un.'] }], garde_place: [{ dit: ['Circulez. Enfin, non : visitez. On nous a demandé d\'être aimables avec les touristes.', 'Vous n\'êtes pas pirate, au moins ? Non ? Parfait. Je n\'ai rien demandé, vous n\'avez rien dit.'] }],
    jumelle: [{ dit: ['Mon mari est parti chercher le One Piece. Il avait dit : « Je reviens pour le dîner. »', 'Ça fait six ans. Je garde son assiette au chaud. Surtout pour le plaisir de la lui jeter.'] }], gamin: [{ dit: ['Dans la fontaine, il y a des pièces. On jette une pièce, on fait un vœu.', 'Moi, j\'ai fait le vœu de trouver des pièces. Ça marche à tous les coups.'] }],
    maraichere: [{ dit: ['Des oranges du village de Kokoyashi ! Les meilleures d\'East Blue !', 'On raconte que là-bas, les pirates sont partis. Depuis, elles sont encore plus sucrées.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Loguetown', x: 30, y: 4, modele: 'portique', sorte: 'fanions', invite: 'Entrer dans la grande ville' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    rivage: 'Le port', portes: {
      place: { nom: 'L\'Échafaud', vue: 'echafaud', bord: ['ouest', 44, 0, { creuse: 2 }] },
      digue: { nom: 'Vieux quai', vue: 'mer', bord: ['est', 44, 0, { creuse: 2 }], ferme: 'La route du vieux quai, là où le Merry est caché. Pas encore. Il te reste quelque chose à voir à l\'échafaud, et tu le sais.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DE CETTE RUE : à gauche la place de l\'échafaud, à droite le vieux quai. TOUT DROIT : la mairie. Quelqu\'un a écrit dessous : « Et la mer, elle est où ? » Un autre a répondu : « Partout. »', mairie: 'La mairie de Loguetown. Le maire a fait graver, au-dessus de la porte : « Ici, tout a commencé. » Quelqu\'un a ajouté à la craie : « Et ici, on paie ses amendes. »' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_LANTERNE;
