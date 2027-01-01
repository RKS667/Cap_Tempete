// Wano, la capitale des fleurs vue de ses quais : le chateau sous son pin geant, ses ponts rouges, les canaux et les rues marchandes.
var CITE_QUILLES = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces } = CADASTRE, { chose } = PLUME;
  const S = 'wa_ville', TONS = 5;
  const PORTES = {
    marmite: { dans: 'marmite', type: 'flamme' }, meule: { dans: 'meule', type: 'marteau' }, petale: { dans: 'petale', type: 'fil' },
    bains: { ferme: 'Les bains publics. Une dame garde la porte. « Les hommes à gauche, les femmes à droite, les invisibles dehors. »' }, soba: { ferme: 'Un marchand de nouilles de sarrasin. « Fermé, le cuisinier est parti courir après une anguille. »' }, estampes: { ferme: 'Un graveur d\'estampes. Il dessine la même vague depuis dix ans. « Elle a encore bougé. »' },
    geta: { ferme: 'Un fabricant de socques en bois. Toc, toc. Il te répond avec une socque. Toc, toc.' }, barbier: { ferme: 'Un coiffeur de chignons. Il regarde ta tête, longtemps. Il a de la peine pour toi.' }, theatre: { ferme: 'Un petit théâtre. On répète. Quelqu\'un meurt depuis une demi-heure, avec beaucoup de talent.' },
    samourai: { ferme: 'Un vieux samouraï. Pendant vingt ans, il a caché son sabre sous le plancher. Aujourd\'hui, le plancher est encore ouvert.' }, tatami: { ferme: 'On te demande d\'enlever tes chaussures. Puis on regarde tes chaussettes. Puis on te demande de les remettre.' }, carpes: { ferme: 'Un éleveur de carpes. « Elles veulent toutes remonter la cascade. Je leur dis : mange d\'abord. »' },
  };
  const TEINTES = {
    cote: ['#5c5864', '#7c7884', '#a4a0a4', '#d4d0c8'], dalle: ['#8c8890', '#a8a4a8', '#c4c0bc', '#e8e4d8'],
    sols: { nu: ['dalle', ['#988c84', '#b0a498', '#ccc0b0', '#ece4d0']], terre: ['dalle', ['#a08070', '#bc9c88', '#d8bca4', '#f4e0c8']], dalle: ['dalle', ['#7c7c88', '#9898a0', '#b8b8b8', '#dcdcd4']], herbe: ['herbe', ['#4c7c48', '#6c9c58', '#98bc70', '#ccdc98']], crete: ['roche', ['#4c4850', '#68646c', '#8c8888', '#b8b4ac']] },
    soleil: ['#fff0dc', 3.5, [5, 7.6, 4.5]], ciel: ['#c8dcf8', '#a08890', 1.7], voute: ['#2c74cc', '#74b0ec', '#c4dcf4', '#ffe4e8'], loin: '#88b0d0', brume: ['#f4dce4', 28, 78], eau: ['#1c5c88', '#3088b0', '#70c0d0', '#f0fcf8'], bord: '#fff4f4', etoiles: false, nuages: ['#ffffff', '#fce8ec', '#d8d4ec'], astre: ['#fffbe8', 0.6, 0.3, 4], air: ['#ffb8cc', 'petale', 130],
  };

  const ville = {
    nom: 'La capitale des fleurs, les grands quais', sous: 'Au pied du château, le printemps ne s\'arrête jamais', biome: 'port', taille: [72, 50], graine: 223, fond: '.', teintes: TEINTES,
    traits: [
      ['boite', 15, 1, 13, 10, '~'], ['boite', 44, 1, 13, 10, '~'], ['boite', 28, 9, 16, 2, '~'], ['boite', 34, 9, 4, 2, '_'],
      ['palier', 2, 1, 1, 14, 21], ['palier', 2, 15, 11, 8, 6], ['palier', 2, 15, 17, 7, 5], ['palier', 2, 57, 1, 14, 21], ['palier', 2, 49, 11, 8, 6], ['palier', 2, 50, 17, 7, 5], ['palier', 1, 22, 17, 1, 4], ['marches', '<', 22, 17, 4], ['marches', '<', 23, 17, 4], ['palier', 1, 49, 17, 1, 4], ['marches', '>', 48, 17, 4], ['marches', '>', 49, 17, 4],
      ['boite', 1, 25, 70, 4, '~'], ['boite', 33, 25, 6, 4, '_'], ['boite', 12, 25, 3, 4, '_'], ['boite', 57, 25, 3, 4, '_'],
      ['pre', 7, 6, 5, 4], ['pre', 64, 6, 5, 4], ['pre', 26, 15, 3, 2], ['pre', 45, 15, 3, 2], ['pre', 6, 47, 5, 2], ['pre', 65, 47, 5, 2], ['fleurs', 7, 7, 4, 2], ['fleurs', 64, 7, 4, 2],
      
      ['sentier', 3, 12, 21, 12], ['sentier', 50, 12, 68, 12], ['sentier', 35, 48, 35, 12], ['sentier', 36, 48, 36, 12], ['sentier', 3, 19, 35, 19], ['sentier', 36, 19, 68, 19], ['sentier', 3, 23, 68, 23], ['sentier', 3, 30, 68, 30], ['sentier', 13, 23, 13, 30], ['sentier', 58, 23, 58, 30], ['sentier', 3, 37, 68, 37], ['sentier', 3, 45, 68, 45], ['boite', 30, 31, 12, 8, '_'],
    ],
    batiments: [
      ...rangee('haut_o', '5.2@samourai 4.1:fil@petale 5.2 4.2@tatami', { sorte: S, x: 2, y: 16, tons: TONS, portes: PORTES }), ...rangee('haut_e', '4.2@estampes 4.2 4.1@barbier 5.2@theatre', { sorte: S, x: 51, y: 16, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('mi_o', '4.1@soba 5.2 5.1:flamme@marmite 4.2 4.1@geta', { sorte: S, x: 4, y: 34, tons: TONS, decale: 1, portes: PORTES }), ...rangee('mi_e', '4.2 4.2@bains 5.1:marteau@meule 5.2 4.1@carpes', { sorte: S, x: 45, y: 34, tons: TONS, decale: 3, portes: PORTES }),
      ...rangee('sud_o', '5.2 4.1 5.1 4.2', { sorte: S, x: 4, y: 42, tons: TONS, decale: 4 }), ...rangee('sud_e', '4.2 5.1 4.1 5.2', { sorte: S, x: 49, y: 42, tons: TONS }),
      ...rangee('loin_o', '4.2', { sorte: S, x: 1, y: 2, tons: TONS, loin: true }), ...rangee('loin_e', '4.2', { sorte: S, x: 66, y: 2, tons: TONS, loin: true, decale: 2 }),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 46, 'Lire le plan de la ville'), chose('chateau_fleurs', 'chateau_fleurs', 29, 1, 'Lever les yeux vers le château', { l: 14, p: 8, fige: true, decor: true, ecriteau: 'Ville du Shogun' }), chose('plaque_chateau', 'panneau', 32, 11, 'Lire la plaque du château'), chose('pagode', 'pagode', 9, 4, 'Regarder la pagode', { l: 4, p: 4, fige: true, acces: { dx: 2, dy: 5 } })],
    meubles: [{ meuble: 'pont_wa', x: 14, y: 5, l: 15, p: 3, creux: true }, { meuble: 'pont_wa', x: 43, y: 5, l: 15, p: 3, creux: true }, { meuble: 'cascade_wano', x: 58, y: 4, l: 8, p: 3 }, { meuble: 'parapets', x: 33, y: 25, l: 6, p: 4, sens: 'ns', taille: 1, sorte: 'wa', creux: true }, { meuble: 'parapets', x: 12, y: 25, l: 3, p: 4, sens: 'ns', taille: 1, sorte: 'wa', creux: true }, { meuble: 'parapets', x: 57, y: 25, l: 3, p: 4, sens: 'ns', taille: 1, sorte: 'wa', creux: true },
      ...garnir(undefined, 'cerisier_wano 6 9 1 1 0|cerisier_wano 13 10 1 1 1|cerisier_wano 58 10 1 1 0|cerisier_wano 65 9 1 1 1|cerisier_wano 25 15 1 1 0|cerisier_wano 29 15 1 1 1|cerisier_wano 42 15 1 1 0|cerisier_wano 46 15 1 1 1|cerisier_wano 27 21 1 1 0|cerisier_wano 53 21 1 1 1|cerisier_wano 4 24 1 1 0|cerisier_wano 20 24 1 1 1|cerisier_wano 51 24 1 1 0|cerisier_wano 67 24 1 1 1|cerisier_wano 29 32 1 1 0|cerisier_wano 42 32 1 1 1|cerisier_wano 29 40 1 1 1|cerisier_wano 42 40 1 1 0|cerisier_wano 26 47 1 1 0|cerisier_wano 45 47 1 1 1|cerisier_wano 5 47 1 1 0|cerisier_wano 66 47 1 1 1',
        'pin_wano 2 9 1 1 0|pin_wano 69 9 1 1 0|pin_wano 11 47 1 1 0|pin_wano 60 47 1 1 0|lanterne_rue 31 14|lanterne_rue 40 14|lanterne_rue 32 21|lanterne_rue 39 21|lanterne_rue 32 24|lanterne_rue 39 24|lanterne_rue 32 29|lanterne_rue 39 29|lanterne_rue 10 24|lanterne_rue 16 24|lanterne_rue 55 24|lanterne_rue 61 24|lanterne_rue 30 38|lanterne_rue 41 38|lanterne_rue 31 43|lanterne_rue 40 43|lanterne_rue 17 36|lanterne_rue 54 36',
        'carpe_vent 24 14 1 1 0|carpe_vent 47 14 1 1 1|carpe_vent 28 43 1 1 1|carpe_vent 43 43 1 1 0|ombrelle_wano 26 18 2 1 0|ombrelle_wano 44 18 2 1 1|ombrelle_wano 31 36 2 1 1|ombrelle_wano 39 36 2 1 0|statue_samourai 30 33 2 2 0|statue_samourai 40 33 2 2 0|puits_wano 27 40 2 2 0|charrette_wano 43 39 3 2 0', 'lanterne_pierre 33 11 1 1|lanterne_pierre 38 11 1 1|tonneaux_sake 24 38 2 1 0|tonneaux_sake 46 38 2 1 0|sac_riz 23 36 1 1 0|sac_riz 49 36 1 1 0|jarre 28 36 1 1 0|jarre 43 36 1 1 1'),
      ...garnir('wa', 'stand 6 20 3 2 0|terrasse 11 20 3 2 0|stand 16 20 3 2 4|stand 53 20 3 2 6|terrasse 58 20 3 2 1|stand 63 20 3 2 1|stand 6 38 3 2 1|terrasse 11 38 3 2 2|stand 16 38 3 2 7|stand 53 38 3 2 9|terrasse 58 38 3 2 3|stand 63 38 3 2 2', 'terrasse 25 32 3 2 1|terrasse 21 46 3 2 0|terrasse 48 46 3 2 2|stand 15 46 3 2 5|stand 54 46 3 2 0|parterre 30 40 1 3 0|parterre 41 40 1 3 1', 'garde_corps 3 24 1 1|garde_corps 22 24 5 1|garde_corps 45 24 5 1|garde_corps 5 29 5 1|garde_corps 18 29 6 1|garde_corps 48 29 6 1|garde_corps 62 29 5 1|guirlande 31 15 10 1 0|guirlande 31 40 10 1 1|guirlande 31 47 10 1 2'),
      ...garnir(undefined, 'badauds 27 13 2 1 13 wano|badauds 41 13 2 1 0 wano|badauds 12 18 2 1 4 wano|badauds 58 18 2 1 1 wano|badauds 25 22 2 1 3 wano|badauds 45 22 2 1 10 wano|badauds 20 31 2 1 6 wano|badauds 50 31 2 1 11 wano|badauds 33 38 2 1 5 wano|badauds 38 32 2 1 12 wano|badauds 9 36 2 1 8 wano|badauds 53 36 2 1 9 wano|badauds 26 44 2 1 7 wano|badauds 44 46 2 1 2 wano')],
  };

  const MURS = { haut: '#ece0c8', clair: '#fffaf0', bas: ['#5c4030', '#7c5a44', '#a07c60', '#c8a484'] }, SOL = ['#8c7848', '#a89460', '#c8b480', '#e8d8a8'];
  const boutiques = commerces('quilles', [
    { genre: 'table', cle: 'marmite', nom: 'La Marmite de Kuri', sous: 'Un oden qui mijote depuis un mois', biome: 'port', sorte: 'wa', garni: 3, tons: { plancher: SOL, tapis: ['#8c2c34', '#b44c4c', '#d87c70', '#f4bca4'], murs: MURS }, marchand: { nom: 'Genji, gargotier', id: 'v_wano_gargotier' },
      accueil: ['Le premier oden du pays a été cuit sur un bûcher, par un gars qui n\'attendait même pas que ce soit chaud.', 'Le mien, tu attends. Tu souffles. Et tu ne parles pas la bouche pleine de radis.'], encore: 'Même marmite, même bouillon. Il a juste un mois de plus. Meilleur.', vend: 'Un oden bouillant, ou un saké sous les fleurs ?' },
    { genre: 'atelier', cle: 'meule', nom: 'La Pierre à Lames', sous: 'Polissage. On ne demande pas à qui est le sabre', biome: 'port', sorte: 'wa', garni: 5, tons: { plancher: SOL, tapis: ['#2c3c6c', '#48608c', '#7c94b8', '#b8c8dc'], murs: MURS }, marchand: { nom: 'Tetsuo, polisseur', id: 'v_wano_polisseur' },
      accueil: ['Une lame raconte la main qui la tient. La tienne parle beaucoup. Pose-la.', 'Et prends ce charme de renard. Ici, un grand renard garde les tombes d\'un village. On ne se moque pas des renards.'], encore: 'Montre ton tranchant. Hm. Tu as coupé des choses que je préfère ne pas savoir.', vend: 'La poudre pour frapper, le charme pour esquiver ?' },
    { genre: 'parure', cle: 'petale', nom: 'Le Kimono de Pétales', sous: 'On y coud le printemps, au fil de soie', biome: 'port', sorte: 'wa', garni: 9, tons: { plancher: SOL, tapis: ['#a8486c', '#cc7090', '#e8a0b4', '#fcd4dc'], murs: MURS }, marchand: { nom: 'O-Hana, marchande de kimonos', id: 'v_wano_marieuse' },
      accueil: ['Tu marches, et des pétales te suivent. On te verra venir de loin. C\'est mauvais pour un ninja, et parfait pour le reste.', 'Quand ils tombent, ne te retourne pas. C\'est là que c\'est le plus beau.'], encore: 'Encore plus de fleurs ? Tu as raison. On n\'a jamais assez de printemps.', vend: 'Les pétales sur toi, ou derrière ton navire ?' },
  ]);
  const gens = {
    batelier: { nom: 'Kawa, batelier', id: 'v_wano_batelier', zone: 'ville', ou: [38, 44], sens: -1 }, serveuse: { nom: 'O-Cha', id: 'v_wano_theiere', zone: 'ville', ou: [24, 31], sens: 1 }, conteur: { nom: 'Le conteur du pont', id: 'v_wano_conteur', zone: 'ville', ou: [31, 22], sens: 1 },
  };
  const scenes = {
    batelier: [{ si: ['!batelier_vu'], signe: '!', dit: ['Première fois aux grands quais ? Suis l\'avenue, et ferme la bouche, on dirait une carpe.', 'La Marmite, à gauche avant le canal. La Pierre à Lames, à droite. Le Kimono, de l\'autre côté de l\'eau, en haut des marches à gauche.'], puis: [{ fait: 'batelier_vu' }] }, { dit: ['Marmite à gauche, Pierre à Lames à droite. Le Kimono après le canal, en haut à gauche.'] }],
    serveuse: [{ dit: ['Le pays est resté fermé des siècles. Personne n\'entrait, personne ne sortait.', 'Alors les étrangers, on les regarde. Ne le prends pas mal. Vous avez de drôles de chaussures.'] }],
    conteur: [{ dit: ['Sur ce rocher, il y a un pin. Il était là avant le château. Il était là avant le pays. On dit qu\'il attend quelqu\'un.', 'Qui ? Si je le dis tout de suite, tu ne reviendras pas demain.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Capitale des Fleurs', x: 22, y: 8, modele: 'porte_wano', teinte: 1, invite: 'Remonter le fleuve vers les grands quais' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } },
    portes: {
      okobore: { nom: 'Okobore', vue: 'bambous', bord: ['ouest', 44, 0], ferme: 'Le chemin d\'Okobore, dans les bambous. Quelque chose te retient. Tout à l\'heure, sur la plage, quelqu\'un criait.' },
      fleurs: { nom: 'Ville du Shogun', porte: { x: 36, y: 8 }, invite: 'Entrer dans la ville du Shogun', ferme: 'La ville du Shogun. Des gardes fouillent chaque charrette. « On rouvre pour la fête du feu ! » Les quais, eux, sont à tout le monde.' },
      oden: { nom: 'Ruines d\'Oden', vue: 'chateau_mort', bord: ['ouest', 36, 0, { long: 5 }], ferme: 'Le chemin des ruines du château d\'Oden. Un garde le barre. « Personne ne monte pendant la récolte ! » Il vient d\'Okobore, avec le convoi.' },
      udon: { nom: 'Udon', vue: 'carriere', bord: ['est', 36, 0, { long: 5 }], ferme: 'La route des carrières d\'Udon. Des coups de pioche, très loin. « On y entre avec des chaînes », dit l\'écriteau. Rien ne presse.' },
      tokage: { nom: 'Port de Tokage', vue: 'orage', bord: ['est', 18, 2, { long: 5 }], ferme: 'Le chemin du port de Tokage. Le ciel est noir, par là-bas. Tu as encore quelqu\'un à voir en ville, avant de partir en guerre.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DE CETTE RUE, à gauche : Okobore. RUE D\'APRÈS : à gauche les ruines d\'Oden, à droite Udon. APRÈS LE PONT, à droite : Tokage. TOUT DROIT : la ville du Shogun.', plaque_chateau: 'Le château de la capitale des fleurs, posé sur un rocher d\'où tombent quatre cascades. Un pin géant s\'enroule au-dessus, comme un bras autour d\'une épaule.', pagode: 'Cinq toits, et une flèche dorée. Elle tremble à chaque séisme, et elle ne tombe jamais. On dit qu\'elle a pris l\'habitude.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_QUILLES;
