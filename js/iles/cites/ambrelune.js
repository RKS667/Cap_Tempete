// Sabaody, les bosquets 30 a 39 : le quartier des boutiques. Quatre ilots, des ponts, la galerie du bosquet 30, la grande roue, et des bulles partout.
var CITE_AMBRELUNE = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces } = CADASTRE, { chose } = PLUME;
  const S = 'ambrelune_ville', TONS = 4;
  const PORTES = {
    trois_bulles: { dans: 'trois_bulles', type: 'chope' }, resine: { dans: 'resine', type: 'goutte' }, savon: { dans: 'savon', type: 'etoile' },
    chapelier: { ferme: 'Un chapelier. Ses chapeaux sont gonflés à la bulle. Il en manque trois, ils se sont envolés ce matin.' }, hotel: { ferme: '« Hôtel du 34. Complet. » Il a neuf capitaines pirates cette semaine. Personne ne dort au même étage.' }, velos: { ferme: '« Vélos-bulles à louer. Ne pas quitter l\'archipel : la bulle éclate. » C\'est écrit en rouge. Et souligné.' },
    photographe: { ferme: 'Un photographe. « Souriez, vous serez recherchés ! » La Marine lui achète ses invendus.' }, disquaire: { ferme: 'Une musique étouffée. Quelqu\'un danse, les lampes suivent.' }, botaniste: { ferme: 'Une botaniste étudie les racines des mangroves. Elle ne répond pas : elle compte.' },
    pension: { ferme: 'Une pension pour marins. « Le bateau est au revêtement, on attend. » On joue aux cartes depuis neuf jours.' }, confiseur: { ferme: 'Un confiseur. Il souffle son sucre comme on souffle une bulle. Il est tout rouge.' }, horloger: { ferme: 'Un horloger. Toutes ses pendules montrent la même heure : celle du départ.' }, couple: { ferme: '« Un instant ! » Deux voix. « Non, toi, ouvre ! » Personne n\'ouvre.' },
  };
  const TEINTES = {
    dalle: ['#a89c88', '#c4b8a0', '#dcd0b8', '#f8f0dc'],
    sols: { nu: ['herbe', ['#4c9450', '#68b058', '#90c86c', '#bce08c', '#e4f4b4']], herbe: ['herbe', ['#3c8448', '#58a454', '#80c068', '#b0dc88', '#dcf4b0']], terre: ['dalle', ['#c88c94', '#dcaca8', '#f0ccc0', '#ffeae0']], dalle: ['dalle', ['#b0a48c', '#c8bca0', '#e0d6bc', '#f8f0dc']], crete: ['roche', ['#7c6448', '#9c8058', '#bc9c70', '#dcc094']] },
    soleil: ['#fff4d8', 3.3, [-5, 8.4, 4.5]], ciel: ['#d8f0ff', '#94a878', 1.6], voute: ['#2c90d8', '#68b8ec', '#b4e0f8', '#f4fcff'], loin: '#a4d8ec', brume: ['#d4f0f4', 28, 74], eau: ['#1480a8', '#2ca8c4', '#78d4dc', '#f0ffff'], bord: '#e8fcfc', etoiles: false, nuages: ['#ffffff', '#e8f8f8', '#b8dce4'], astre: ['#fffff4', 0.35, 0.6, 5], air: ['#f0fcff', 'poussiere', 90],
  };
  const pont = (x, y, l, p, sens) => ({ meuble: 'parapets', x, y, l, p, sens, taille: 1, sorte: 'bulles', creux: true });

  const ville = {
    nom: 'Sabaody, les bosquets 30 à 39', sous: 'Le quartier des boutiques', biome: 'plage', taille: [72, 50], graine: 131, teintes: TEINTES,
    traits: [
      ['terre', 36, 12.5, 32, 12.4, 0.3], ['boite', 9, 6, 54, 18], ['terre', 36, 31.5, 10.4, 4.4, 0.2], ['terre', 12.5, 33.5, 11, 9.6, 0.3], ['boite', 4, 28, 17, 11], ['terre', 59.5, 33.5, 11, 9.6, 0.3], ['boite', 51, 28, 17, 11], ['terre', 36, 43.4, 14, 4.8, 0.3], ['boite', 26, 41, 20, 5],
      ['palier', 2, 1, 1, 70, 10], ['palier', 1, 31, 11, 10, 1], ['marches', '/', 31, 11, 10], ['marches', '/', 31, 12, 10],
      ['boite', 9, 8, 54, 2, '_'], ['boite', 28, 13, 16, 9, '_'], ['boite', 10, 21, 52, 2, '_'], ['boite', 30, 30, 12, 4, '_'], ['boite', 5, 31, 17, 2, '_'], ['boite', 50, 31, 17, 2, '_'], ['boite', 29, 41, 14, 4, '_'],
      ['boite', 33, 22, 6, 9, '_'], ['boite', 33, 33, 6, 9, '_'], ['boite', 21, 30, 9, 3, '_'], ['boite', 42, 30, 9, 3, '_'], ['boite', 33, 44, 6, 5, '_'],
      ['sentier', 35, 48, 35, 13], ['sentier', 36, 48, 36, 13], ['sentier', 10, 14, 61, 14], ['sentier', 12, 33, 12, 40], ['sentier', 59, 33, 59, 40], ['sentier', 5, 36, 21, 36], ['sentier', 50, 36, 66, 36],
      ['fleurs', 12, 40, 5, 2], ['fleurs', 60, 40, 5, 2], ['fleurs', 10, 4, 4, 2], ['fleurs', 61, 4, 4, 2], ['pre', 24, 44, 3, 2], ['pre', 48, 44, 3, 2],
    ],
    batiments: [
      ...rangee('galerie_o', '4.2 5.2:etoile@savon 4.2', { sorte: S, x: 14, y: 6, tons: TONS, portes: PORTES }), ...rangee('galerie_e', '4.3 5.2:lettre@photographe', { sorte: S, x: 45, y: 6, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('fond_o', '4.3 4.2 4.3', { sorte: S, x: 16, y: 3, tons: TONS, loin: true, decale: 1 }), ...rangee('fond_e', '4.3 4.2 4.3', { sorte: S, x: 44, y: 3, tons: TONS, loin: true, decale: 3 }),
      ...rangee('rue_o', '4.2@chapelier 5.3:cle@hotel 4.2 4.1@confiseur', { sorte: S, x: 10, y: 18, tons: TONS, decale: 1, portes: PORTES }), ...rangee('rue_e', '4.1@horloger 4.2 5.3@disquaire 4.2', { sorte: S, x: 45, y: 18, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('ouest', '4.2@botaniste 6.2:goutte@resine 4.1@velos', { sorte: S, x: 5, y: 28, tons: TONS, portes: PORTES }), ...rangee('est', '4.1@pension 6.2:chope@trois_bulles 4.2@couple', { sorte: S, x: 53, y: 28, tons: TONS, decale: 3, portes: PORTES }),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 43, 'Lire le plan de la ville'), chose('galerie_30', 'galerie_sabaody', 28, 4, 'Regarder la galerie', { l: 16, p: 4, fige: true, acces: { dx: 8, dy: 4 } }), chose('roue_ville', 'grande_roue', 55, 39, 'Regarder la grande roue', { l: 9, p: 3, fige: true, acces: { dx: 4, dy: 3 } })],
    meubles: [
      ...[[8, 1, 33], [57, 1, 31], [1, 2, 34], [64, 2, 35], [1, 23, 36], [64, 23, 38]].map(([x, y, teinte]) => ({ meuble: 'yarukiman', x, y, l: 7, p: 4, teinte })),
      pont(33, 25, 6, 4, 'ns'), pont(33, 36, 6, 3, 'ns'), pont(33, 46, 6, 3, 'ns'), pont(23, 30, 5, 3, 'eo'), pont(45, 30, 5, 3, 'eo'),
      ...garnir('bulles', 'stand 13 11 3 2 4|terrasse 17 11 3 2 0|stand 21 11 3 2 9|terrasse 25 11 3 2 1|terrasse 44 11 3 2 2|stand 48 11 3 2 7|terrasse 52 11 3 2 3|stand 56 11 3 2 0',
        'stand 12 15 3 2 2|terrasse 16 15 3 2 1|stand 20 15 3 2 8|kiosque 25 15 4 3 0|kiosque 43 15 4 3 2|stand 49 15 3 2 5|terrasse 53 15 3 2 0|stand 57 15 3 2 6',
        'arbre_bac 30 13 1 1 0|arbre_bac 41 13 1 1 1|arbre_bac 30 19 1 1 2|arbre_bac 41 19 1 1 0|parterre 31 10 3 1 0|parterre 38 10 3 1 1|garde_corps 10 10 5 1|garde_corps 15 10 5 1|garde_corps 20 10 5 1|garde_corps 25 10 5 1|garde_corps 42 10 5 1|garde_corps 47 10 5 1|garde_corps 52 10 5 1|garde_corps 57 10 5 1',
        'parterre 11 23 5 1 1|parterre 18 23 5 1 2|parterre 25 23 5 1 0|parterre 42 23 5 1 1|parterre 49 23 5 1 2|parterre 56 23 5 1 0|terrasse 28 33 3 2 0|terrasse 41 33 3 2 2|arbre_bac 31 28 1 1 1|arbre_bac 40 28 1 1 0|parterre 28 29 3 1 2|parterre 41 29 3 1 1',
        'stand 6 34 3 2 6|stand 14 34 3 2 3|terrasse 18 34 3 2 1|terrasse 6 38 3 2 2|terrasse 15 38 3 2 0|stand 51 34 3 2 0|terrasse 55 34 3 2 3|stand 61 34 3 2 5|terrasse 64 34 3 2 1|terrasse 51 38 3 2 0',
        'stand 28 40 3 2 2|stand 41 40 3 2 8|terrasse 27 44 3 2 1|terrasse 42 44 3 2 0|parterre 30 46 3 1 0|parterre 39 46 3 1 1|guirlande 30 18 12 1 1|guirlande 31 40 10 1 2|guirlande 31 29 10 1 0'),
      ...[[24, 13, 0], [47, 13, 1], [9, 16, 2], [62, 13, 0], [22, 25, 1], [49, 25, 2], [27, 31, 0], [44, 34, 1], [4, 36, 2], [22, 36, 0], [67, 37, 1], [13, 37, 2], [25, 42, 0], [46, 42, 1], [32, 20, 1], [39, 20, 2]].map(([x, y, teinte]) => ({ meuble: 'bulles_ville', x, y, teinte, plat: true })),
      ...garnir(undefined, 'lampadaire 32 15|lampadaire 39 15|lampadaire 17 13|lampadaire 54 13|lampadaire 24 20|lampadaire 53 20|lampadaire 31 34|lampadaire 40 34|lampadaire 10 33|lampadaire 61 33|lampadaire 32 45|lampadaire 39 45|lampadaire 10 11|lampadaire 61 11', 'banc 29 17 1 2 0|banc 42 17 1 2 1|banc 8 40 2 1 0|banc 52 41 2 1 0|banc_glaces 16 40 2 1 0|navette_bulle 65 36 2 1 0',
        'badauds 26 14 2 1 0 archipel|badauds 45 14 2 1 1 archipel|badauds 14 22 2 1 2 archipel|badauds 55 22 2 1 0 archipel|badauds 29 31 2 1 1 archipel|badauds 41 31 2 1 2 archipel|badauds 9 32 2 1 0 archipel|badauds 62 32 2 1 1 archipel|badauds 30 43 2 1 2 archipel|badauds 40 43 2 1 0 archipel|badauds 20 9 2 1 1 archipel|badauds 50 9 2 1 2 archipel')],
  };

  const MURS = { haut: '#c8b8b0', clair: '#e8dcd0', bas: ['#5c3850', '#84546c', '#ac7c90', '#d8acb8'] }, SOL = ['#6c5040', '#90705a', '#b49478', '#d8bc9c'];
  const boutiques = commerces('ambrelune', [
    { genre: 'table', cle: 'trois_bulles', nom: 'Les Trois Bulles', sous: 'Beignets du parc et glaces', biome: 'plage', sorte: 'bulles', garni: 5, tons: { plancher: SOL, tapis: ['#8c2c54', '#b84c78', '#dc80a4', '#fcc0d4'], murs: MURS }, marchand: { nom: 'Flûte, glacier', id: 'v_flute' },
      accueil: ['Bienvenue aux Trois Bulles ! La glace flotte au-dessus du cornet. Il faut la manger vite, sinon elle part.', 'Les beignets, eux, restent au fond. Au fond du ventre. Pendant cinq victoires.'], encore: 'Ta glace s\'est envolée ? Classique. Je t\'en refais une.', vend: 'Glace ou beignet ? Personne n\'a jamais répondu « glace » seulement.' },
    { genre: 'atelier', cle: 'resine', nom: 'L\'Atelier de la Résine', sous: 'Bulles et vernis de revêtement', biome: 'plage', sorte: 'bulles', garni: 8, tons: { plancher: SOL, tapis: ['#1c5c5c', '#2c8480', '#5cb4a8', '#a8e4d4'], murs: MURS }, marchand: { nom: 'Fiole, revêtisseur', id: 'v_fiole' },
      accueil: ['La résine des mangroves fait les bulles. Sur une coque, elle retient dix mille mètres d\'océan.', 'Sur toi, elle retiendra bien un coup de sabre. Enfin, je crois. Tu me raconteras.'], encore: 'Toujours entier ? Alors le vernis tient.', vend: 'Une bulle dans la poche, ou une couche de vernis ?' },
    { genre: 'parure', cle: 'savon', nom: 'La Maison du Savon', sous: 'Des bulles à ta mesure', biome: 'plage', sorte: 'bulles', garni: 9, tons: { plancher: SOL, tapis: ['#4c3c84', '#7058ac', '#a088d0', '#d8c8f4'], murs: MURS }, marchand: { nom: 'Voltine, souffleuse de bulles', id: 'v_voltine' },
      accueil: ['Attends, ne bouge pas... Voilà. Celle-ci te suivra partout, même quand tu perds.', 'Elles éclatent en silence. C\'est ce que les gens élégants préfèrent.'], encore: 'Tes bulles vont bien ? Il faut leur parler, un peu.', vend: 'Des bulles autour de toi, ou derrière ton navire ?' },
  ]);
  const gens = {
    guide: { nom: 'Souci, guide des bosquets', id: 'v_souci', zone: 'ville', ou: [38, 42], sens: -1 }, cliente: { nom: 'Gemme, cliente', id: 'v_gemme', zone: 'ville', ou: [31, 16], sens: 1 }, petite: { nom: 'Zeste, sept ans', id: 'v_zeste', zone: 'ville', ou: [58, 37], sens: -1 },
    mecano: { nom: 'Roulis, réparateur de bulles', id: 'v_roulis', zone: 'ville', ou: [20, 32], sens: -1 }, joueur: { nom: 'Quitus, joueur ruiné', id: 'v_quitus', zone: 'ville', ou: [31, 32], sens: 1 }, matelot: { nom: 'Maël, matelot', id: 'v_mael_jeune', zone: 'ville', ou: [25, 21], sens: 1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Les bosquets 30 à 39 : les boutiques, les hôtels, la belle vie ! Chaque arbre porte son numéro.', 'L\'Atelier de la Résine, sur l\'îlot de gauche. Les Trois Bulles, à droite. La Maison du Savon, tout en haut, près de la galerie.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['La Résine à gauche, Les Trois Bulles à droite, Le Savon en haut. Et baisse les yeux si un Dragon Céleste passe.'] }],
    cliente: [{ dit: ['Ici, on achète des chapeaux. Au bosquet 1, on achète des gens. Vingt minutes de marche entre les deux.', 'Tout le monde le sait. Tout le monde regarde les chapeaux.'] }], petite: [{ dit: ['En haut de la grande roue, on voit toute la mer !', 'Mon grand-frère dit qu\'on voit même la Terre Sainte. Il dit aussi de ne pas la montrer du doigt.'] }],
    mecano: [{ dit: ['Une bulle, ça n\'éclate pas toute seule. Il y a toujours un pirate dessous.', 'En ce moment, il y a neuf primes à plus de cent millions en ville. J\'ai doublé mes prix.'] }], joueur: [{ dit: ['Le bosquet des casinos, c\'est par là. N\'y va pas. J\'y suis allé avec un navire.', 'Je suis rentré à pied. Sur un archipel, il faut le faire.'] }],
    matelot: [{ dit: ['On attend le revêtement du bateau. Trois jours, et on descend à dix mille mètres sous la mer.', 'Moi, je ne sais pas nager. Mais à cette profondeur, il paraît que ça ne change rien.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Sabaody', x: 25, y: 7, modele: 'portique', sorte: 'fanions', invite: 'Aller au quartier des boutiques' }, sortie: { x: 33, y: 48, sens: 'sud', l: 6 } },
    portes: {
      bosquet13: { nom: 'Bosquet 13', vue: 'mangrove', bord: ['ouest', 30, 0, { pont: true }] },
      parc: { nom: 'Sabaody Park', vue: 'roue', bord: ['est', 30, 0, { pont: true }], ferme: 'L\'arrêt de la navette du parc. « Prochain départ : bientôt. » Fais d\'abord un tour au bosquet 13, au bar de Shakky.' },
      sans_loi: { nom: 'Zone sans loi', vue: 'sans_loi', bord: ['ouest', 8, 2, { long: 9, pont: true }], ferme: 'Un pont de racines vers la zone sans loi. Le numéro du bosquet a été gratté. Avant d\'y aller, il te faudrait les conseils de quelqu\'un du coin.' },
      racines: { nom: 'Bosquet 27', vue: 'racines', bord: ['est', 8, 2, { long: 9, pont: true }], ferme: 'Des racines à perte de vue, vers le bosquet 27. Sans carte, on s\'y perdrait trois jours.' },
      parvis: { nom: 'Bosquet 1', porte: { x: 55, y: 5, modele: 'portail_racines', ecriteau: 'Bosquet 1' }, invite: 'Aller au bosquet 1', ferme: 'Le chemin du bosquet 1. Des gardes en costume. « Sur invitation. » Derrière eux, on entend des enchères.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DES ÎLOTS : à gauche le bosquet 13, à droite le parc. AU BOUT DE LA RUE DU HAUT : à gauche la zone sans loi, à droite le bosquet 27. Derrière la galerie : le bosquet 1.', galerie_30: 'La galerie du bosquet 30. Les vitrines brillent du matin au soir. À l\'entrée, un panneau : « Toutes les primes sont bienvenues. Les chèques, non. »', roue_ville: 'La roue tourne lentement. Tout en haut, un couple regarde la mer. Tout en bas, un marin regarde leur portefeuille.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_AMBRELUNE;
