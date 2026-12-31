// Whole Cake, les boulevards de Chocolat Town, sur l'ile du Cacao, avant la foret : une ville batie comme un gateau a etages, la sucette geante, la tour aux boules et le gateau raye tout en haut.
var CITE_FONDERIE = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces, rosace } = CADASTRE, { chose } = PLUME;
  const A = 'cake_ville', B = 'cake_brioche', TONS = 5;
  const PORTES = {
    theiere: { dans: 'theiere', type: 'tasse' }, orge: { dans: 'orge', type: 'marteau' }, dragee: { dans: 'dragee', type: 'etoile' },
    porte: { ferme: 'La porte te dit bonjour. Elle te demande ton nom, puis ton parfum préféré. Elle réfléchit. C\'est non.' }, gourmand: { ferme: 'Quelqu\'un a mangé la poignée. Il s\'excuse, à travers la porte, la bouche pleine.' }, macon: { ferme: 'Un maçon. « Je refais un mur en nougat. La dernière fois, il a plu, et on a perdu la cuisine. »' },
    dentiste: { ferme: 'Un dentiste. La file fait le tour de la maison. C\'est l\'homme le plus riche du quartier.' }, chaise: { ferme: 'Une chaise t\'ouvre. Elle dit que son propriétaire est assis. Elle a l\'air de savoir de quoi elle parle.' }, long_bras: { ferme: 'Un homme aux longs bras te serre la main, depuis le fond du couloir. Il n\'a pas eu à se lever.' },
    cousine: { ferme: 'Une dame très grande, un monsieur très petit, et neuf enfants entre les deux. Ici, tous les peuples dînent à la même table.' }, horloger: { ferme: 'Un horloger. « Un mois de ta vie, deux fois par an. C\'est le loyer. Je compte pour tout le monde. »' }, chat: { ferme: 'Un chat de sucre dort derrière la vitre. On ne sait pas si c\'est un chat ou un gâteau. Lui non plus.' },
  };
  const TEINTES = {
    cote: ['#7c4830', '#a86c48', '#d49c70', '#fce0b8'], dalle: ['#d0a0ac', '#e4bcc0', '#f4d8d4', '#fff4ec'],
    sols: { nu: ['dalle', ['#cc9878', '#e0b494', '#f4d0b0', '#fff0d8']], terre: ['dalle', ['#c87c90', '#e09cac', '#f4c0c8', '#ffe8e8']], dalle: ['dalle', ['#b8a0c4', '#d0bcd8', '#e8d8ec', '#fffaff']], herbe: ['herbe', ['#5cac74', '#80c888', '#acdca0', '#dcf8c8']], crete: ['roche', ['#7c4830', '#9c6440', '#c08858', '#e4b484']] },
    soleil: ['#fff0d8', 3.5, [5, 7.6, 4.5]], ciel: ['#d8dcfc', '#c89ca0', 1.7], voute: ['#4c80dc', '#94b4f4', '#dcc8f4', '#ffe8ec'], loin: '#b8c8f0', brume: ['#f4dcec', 28, 76], eau: ['#6c94d4', '#94bcec', '#c8e4fc', '#ffffff'], bord: '#ffffff', etoiles: false, nuages: ['#ffffff', '#ffe8f0', '#e4d4f0'], astre: ['#fffbe0', 0.7, 0.3, 4], air: ['#ffe8f4', 'poussiere', 60],
  };

  const boulevards = {
    nom: 'Chocolat Town, les boulevards', sous: 'Trois étages, comme un gâteau. Les toits se mangent, les portes répondent', biome: 'port', taille: [72, 50], graine: 211, fond: '.', teintes: TEINTES,
    traits: [
      ['haut', 2, 36, 12, 33, 16, 0], ['palier', 2, 0, 5, 10, 9], ['palier', 2, 62, 5, 10, 9], ['haut', 4, 36, 4, 29, 9, 0], ['palier', 4, 0, 0, 72, 5],
      ['palier', 3, 31, 13, 10, 1], ['palier', 2, 31, 15, 10, 13], ['marches', '/', 31, 13, 10], ['marches', '/', 31, 14, 10], ['palier', 1, 31, 28, 10, 1], ['palier', 0, 31, 29, 10, 3], ['marches', '/', 31, 28, 10], ['marches', '/', 31, 29, 10],
      ['pre', 20, 3, 3, 3], ['pre', 40, 2, 3, 2], ['pre', 57, 4, 4, 3], ['pre', 30, 3, 2, 3], ['pre', 8, 24, 5, 2], ['pre', 63, 24, 5, 2], ['pre', 28, 47, 4, 2], ['pre', 43, 47, 4, 2], ['pre', 7, 46, 6, 3], ['pre', 64, 46, 6, 3], ['fleurs', 8, 46, 4, 2], ['fleurs', 63, 46, 4, 2], ['pre', 3, 24, 2, 3], ['pre', 68, 24, 2, 3], ['pre', 26, 24, 3, 2], ['pre', 45, 24, 3, 2],
      ['forme', '_', 29, 34, 42, 34, 46, 38, 42, 43, 29, 43, 25, 38], ['boite', 31, 9, 10, 4, '_'],
      ['sentier', 35, 48, 35, 43], ['sentier', 36, 48, 36, 43], ['sentier', 35, 34, 35, 9], ['sentier', 36, 34, 36, 9], ['sentier', 15, 9, 57, 9], ['sentier', 20, 9, 20, 2], ['sentier', 48, 9, 48, 2], ['sentier', 9, 19, 63, 19], ['sentier', 3, 36, 26, 36], ['sentier', 45, 36, 68, 36], ['sentier', 4, 44, 30, 44], ['sentier', 41, 44, 67, 44], ['sentier', 30, 44, 41, 44],
      rosace(36, 10, 2.2),
    ],
    batiments: [
      ...rangee('mi_o', '4.2@chaise 5.1:tasse@theiere 4.2 5.2@cousine', { sorte: A, x: 11, y: 16, tons: TONS, portes: PORTES }), ...rangee('mi_e', '5.2@horloger 4.2 5.1:marteau@orge 4.2@chat', { sorte: B, x: 43, y: 16, tons: 3, decale: 1, portes: PORTES }),
      ...rangee('bas_o', '4.1@gourmand 5.2@dentiste 4.1:etoile@dragee 4.2', { sorte: B, x: 3, y: 33, tons: 3, portes: PORTES }), ...rangee('bas_e', '4.2 4.1@long_bras 5.2@macon 4.1', { sorte: A, x: 52, y: 33, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('sud_o', '4.1 5.1@porte 4.2', { sorte: A, x: 5, y: 41, tons: TONS, decale: 1, portes: PORTES }), ...rangee('sud_e', '4.2 5.1 4.1', { sorte: B, x: 54, y: 41, tons: 3, decale: 2 }),
      ...rangee('loin_o', '4.2', { sorte: B, x: 1, y: 5, tons: 3, loin: true }), ...rangee('loin_e', '4.2', { sorte: A, x: 67, y: 5, tons: TONS, loin: true, decale: 3 }), ...rangee('loin_o2', '4.2', { sorte: A, x: 1, y: 14, tons: TONS, loin: true, decale: 3 }), ...rangee('loin_e2', '4.2', { sorte: B, x: 67, y: 14, tons: 3, loin: true }),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 46, 'Lire le plan de la ville'), chose('sucette_geante', 'sucette_geante', 11, 3, 'Regarder la sucette géante', { l: 8, p: 4, fige: true, acces: { dx: 4, dy: 4 } }), chose('tour_boules', 'tour_boules', 42, 3, 'Regarder la tour aux boules', { l: 5, p: 4, fige: true, acces: { dx: 2, dy: 5 } }), chose('gateau_raye', 'gateau_raye', 32, 2, 'Regarder le gâteau rayé', { l: 7, p: 6, fige: true, acces: { dx: 3, dy: 6 } })],
    meubles: [{ meuble: 'pont_gaufre', x: 30, y: 31, l: 12, p: 2, creux: true }, { meuble: 'gateau_fruits', x: 22, y: 3, l: 6, p: 4 }, { meuble: 'maison_chapeau', x: 50, y: 4, l: 5, p: 3 },
      ...garnir(undefined, 'piece_montee 33 36 6 3 0|cornet_volant 16 1 1 1 1|cornet_volant 29 1 1 1 2|cornet_volant 41 1 1 1 3|cornet_volant 52 1 1 1 0|cornet_volant 57 4 1 1 2|cornet_volant 8 12 1 1 3|cornet_volant 63 12 1 1 1|cornet_volant 24 31 1 1 0|cornet_volant 47 31 1 1 2|cornet_volant 2 31 1 1 1|cornet_volant 69 31 1 1 3',
        'arbre_glace 29 11 1 1 0|arbre_glace 42 11 1 1 1|arbre_glace 30 21 1 1 2|arbre_glace 41 21 1 1 3|arbre_glace 30 25 1 1 1|arbre_glace 41 25 1 1 0|arbre_glace 14 22 1 1 3|arbre_glace 57 22 1 1 2|arbre_glace 22 23 1 1 0|arbre_glace 49 23 1 1 1|arbre_glace 4 27 1 1 2|arbre_glace 67 27 1 1 3|arbre_glace 10 47 1 1 1|arbre_glace 61 47 1 1 0|arbre_glace 21 47 1 1 2|arbre_glace 50 47 1 1 3|arbre_glace 9 24 1 1 0|arbre_glace 62 24 1 1 2|arbre_glace 16 8 1 1 3|arbre_glace 57 7 1 1 1|arbre_glace 40 7 1 1 0|arbre_glace 30 7 1 1 1|barbapapa 60 5 1 1 0|barbapapa 9 8 1 1 1|arbre_glace 26 42 1 1 0|arbre_glace 45 42 1 1 2',
        'sucette 29 18 1 1 0|sucette 42 18 1 1 1|sucette 28 34 1 1 2|sucette 43 34 1 1 3|barbapapa 25 25 1 1 0|barbapapa 46 25 1 1 1|sucre_orge 32 33 1 1 0|sucre_orge 39 33 1 1 1|sucre_orge 32 45 1 1 1|sucre_orge 39 45 1 1 0|robinet_cake 27 41 1 1 0|robinet_cake 44 41 1 1 0'),
      ...garnir('sucre', 'stand 13 20 3 2 7|terrasse 18 20 3 2 0|stand 23 20 3 2 5|stand 45 20 3 2 8|terrasse 50 20 3 2 1|stand 55 20 3 2 0|terrasse 17 25 3 2 2|terrasse 52 25 3 2 3', 'kiosque 10 28 4 3 0|kiosque 58 28 4 3 1|stand 17 29 3 2 8|stand 52 29 3 2 5|terrasse 22 28 3 2 1|terrasse 47 28 3 2 0|parterre 25 26 5 1 0|parterre 42 26 5 1 1',
        'stand 8 38 3 2 5|terrasse 13 38 3 2 0|stand 18 38 3 2 8|stand 51 38 3 2 7|terrasse 56 38 3 2 2|stand 61 38 3 2 0|terrasse 24 46 3 2 3|terrasse 45 46 3 2 1|parterre 29 46 1 3 0|parterre 42 46 1 3 1|parterre 13 47 4 1 1|parterre 55 47 4 1 0', 'garde_corps 24 12 6 1|garde_corps 42 12 6 1|garde_corps 25 27 6 1|garde_corps 41 27 6 1|guirlande 31 12 10 1 0|guirlande 31 27 10 1 1|guirlande 31 45 10 1 2'),
      ...garnir(undefined, 'lampe_ile 31 16 1 1 0 sucre|lampe_ile 40 16 1 1 0 sucre|lampe_ile 31 23 1 1 0 sucre|lampe_ile 40 23 1 1 0 sucre|lampe_ile 21 10 1 1 0 sucre|lampe_ile 49 10 1 1 0 sucre|lampe_ile 29 40 1 1 0 sucre|lampe_ile 42 40 1 1 0 sucre|lampe_ile 7 35 1 1 0 sucre|lampe_ile 64 35 1 1 0 sucre|lampe_ile 22 35 1 1 0 sucre|lampe_ile 49 35 1 1 0 sucre', 'banc_glaces 26 17 2 1 0|banc_glaces 30 33 2 1 0|banc_glaces 40 33 2 1 0|table_cake 24 23 4 2 0|table_cake 44 23 4 2 0',
        'badauds 18 10 2 1 0 cake|badauds 46 10 2 1 1 cake|badauds 27 20 2 1 2 cake|badauds 43 20 2 1 0 cake|badauds 32 25 2 1 1 cake|badauds 27 37 2 1 0 cake|badauds 42 37 2 1 1 cake|badauds 31 41 2 1 2 cake|badauds 39 41 2 1 0 cake|badauds 11 37 2 1 1 cake|badauds 59 37 2 1 2 cake')],
  };

  const MURS = { haut: '#f8d8e0', clair: '#fff4f0', bas: ['#b87890', '#d498a8', '#ecbcc4', '#fce4e4'] }, SOL = ['#9c6444', '#bc845c', '#dcac80', '#f8d8b0'];
  const boutiques = commerces('fonderie', [
    { genre: 'table', cle: 'theiere', nom: 'L\'Heure du Thé', sous: 'Trois services par jour, et une théière qui bavarde', biome: 'port', sorte: 'sucre', garni: 8, tons: { plancher: SOL, tapis: ['#a83c64', '#cc6088', '#e890ac', '#fcc8d4'], murs: MURS }, marchand: { nom: 'Madeleine, à la théière', id: 'v_cake_theiere' },
      accueil: ['Une part, une tasse ? Mange pendant que c\'est chaud. Mon comptoir aussi est en pâte sablée, alors ne t\'appuie pas.', 'La théière te demande si tu prends du sucre. Réponds-lui. Elle est susceptible.'], encore: 'La théière se souvient de toi. Elle dit : « Encore ! »', vend: 'La pièce montée, pour taper plus fort ? Ou un thé, pour tenir ?' },
    { genre: 'atelier', cle: 'orge', nom: 'La Forge au Sucre', sous: 'Lames et plastrons, à consommer après usage', biome: 'port', sorte: 'sucre', garni: 7, tons: { plancher: SOL, tapis: ['#4c6cac', '#7090cc', '#a4bce8', '#d8e4fc'], murs: MURS }, marchand: { nom: 'Praliné, maître du sucre cuit', id: 'v_cake_maitre' },
      accueil: ['À cent soixante degrés, le sucre devient dur comme l\'acier. À cent soixante-dix, il devient noir, et moi aussi.', 'Mes plastrons sont en biscuit. Un grand biscuit, bien cuit, arrête un boulet. J\'ai connu un homme qui en faisait des soldats.'], encore: 'Alors, il a tenu ? Tu l\'as mangé après ? C\'est fait pour.', vend: 'Une lame de sucre d\'orge, ou un plastron ? Évite la pluie.' },
    { genre: 'parure', cle: 'dragee', nom: 'La Dragée Folle', sous: 'Des bonbons qui te tournent autour', biome: 'port', sorte: 'sucre', garni: 8, tons: { plancher: SOL, tapis: ['#7c4ca8', '#a070cc', '#c8a0e8', '#ecd8fc'], murs: MURS }, marchand: { nom: 'Vanille, glacière', id: 'v_cake_glaciere' },
      accueil: ['On leur a donné un tout petit morceau d\'âme. Alors ils volent, et ils te trouvent sympathique.', 'Ne les mange pas. Ils crient. Tout le monde essaie une fois.'], encore: 'Il en manque un. Je t\'avais prévenu, ça crie, hein ?', vend: 'Des bonbons autour de toi, ou dans le sillage de ton navire ?' },
  ]);
  const gens = {
    pion: { nom: 'Pion à la menthe', id: 'v_cake_garde_menthe', zone: 'boulevards', ou: [38, 47], sens: -1 }, petit: { nom: 'Caramel, huit ans', id: 'v_cake_sucre_petit', zone: 'boulevards', ou: [31, 38], sens: 1 }, ombeline: { nom: 'Mirabelle', id: 'v_ombeline_jeune', zone: 'boulevards', ou: [22, 19], sens: 1 },
    citronnelle: { nom: 'Citronnelle', id: 'v_citronnelle', zone: 'boulevards', ou: [54, 19], sens: -1 }, grondine: { nom: 'Pistache, sept ans', id: 'v_grondine', zone: 'boulevards', ou: [29, 9], sens: 1 },
  };
  const scenes = {
    pion: [{ si: ['!pion_vu'], signe: '!', dit: ['Halte ! ... C\'est bon, entre. On m\'a dit de dire « Halte », on ne m\'a pas dit ce qu\'il fallait dire après.', 'La Dragée Folle, au bout de cette rue, à gauche. L\'Heure du Thé et la Forge au Sucre, à l\'étage du dessus.'], puis: [{ fait: 'pion_vu' }] }, { dit: ['La Dragée en bas à gauche. Le Thé et la Forge à l\'étage. Et on ne lèche pas les façades.'] }],
    petit: [{ dit: ['La pièce montée de la place, on a le droit d\'en manger le jour de son anniversaire.', 'Moi, mon anniversaire, c\'est demain. Hier aussi, c\'était demain. Personne ne vérifie.'] }], ombeline: [{ dit: ['Ici, tous les peuples du monde vivent côte à côte. Des géants, des longs bras, des hommes-poissons... C\'est beau, non ?', 'Pour rester, on donne un mois de sa vie, deux fois par an. On n\'en parle pas à table.'] }],
    citronnelle: [{ dit: ['Quand une faim terrible prend la grande dame du château, elle réclame UN gâteau. Toujours le même. Et elle avance.', 'Alors on a appris à cuisiner très vite. Et à courir encore plus vite.'] }], grondine: [{ dit: ['Tout en haut de la sucette, on voit la mer. Moi, j\'y monterai un jour.', 'Maman dit que ça colle. C\'est justement pour ça qu\'on ne tombe pas !'] }],
  };

  return {
    lieux: { boulevards, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'boulevards', porte: { ecriteau: 'Chocolat Town', x: 22, y: 2, modele: 'porte_cake', teinte: 3, invite: 'Entrer dans Chocolat Town' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    portes: {
      foret: { nom: 'La forêt', vue: 'bonbons', bord: ['ouest', 43, 0], ferme: 'Une arche de sucre d\'orge. Derrière, des arbres roses qui chuchotent. Sans carte, on n\'en sortirait pas. Quelqu\'un, devant le café de la côte, a l\'air de connaître.' },
      ville: { nom: 'Sweet City', vue: 'gateau', bord: ['est', 43, 0], ferme: 'La route de Sweet City et du château. Une porte à visage la garde. « Mot de passe ? » Un carrosse, lui, passerait sans rien dire.' },
      toit: { nom: 'Toit du château', porte: { x: 48, y: 1, modele: 'porte_cake', ecriteau: 'Toit du château' }, ferme: 'Un ballon de sucre livre les desserts sur le toit du château. « Vous n\'êtes pas un gâteau », dit l\'arche. Elle a raison.', invite: 'Monter au toit du château' },
      miroir: { nom: 'Monde des miroirs', porte: { x: 20, y: 1, modele: 'porte_cake', teinte: 2, ecriteau: 'Monde des miroirs' }, invite: 'Passer dans le miroir', ferme: 'Un grand miroir, au bout de l\'allée. Tu t\'y vois. Derrière toi, dans la glace, il y a quelqu\'un. Tu te retournes : personne.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DE CETTE RUE : à gauche la forêt, à droite Sweet City. TOUT EN HAUT : à gauche le grand miroir, à droite l\'arche du toit du château. Ne pas manger ce plan.', sucette_geante: 'Une sucette de sept mètres, qui tourne sans bruit. Elle a été commencée il y a vingt ans, et personne n\'en est venu à bout.', tour_boules: 'Fraise, violette, fraise, et un visage qui te sourit. La troisième boule te demande de ne pas la fixer comme ça.', gateau_raye: 'Un gâteau de cinq étages au citron et au miel. Une pancarte : « Habité. Ne mangez pas les murs porteurs. »' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_FONDERIE;
