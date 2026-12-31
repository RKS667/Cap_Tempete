// L'ile des hommes-poissons, la ville haute de la colline de Corail : un amphitheatre autour d'un bassin, la tour-conque, et la fabrique de bonbons.
var CITE_MIROIRS = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces, rosace } = CADASTRE, { chose } = PLUME;
  const S = 'miroirs_ville', TONS = 4;
  const PORTES = {
    algue: { dans: 'algue', type: 'chope' }, dojo: { dans: 'dojo', type: 'marteau' }, perle: { dans: 'perle', type: 'goutte' },
    bulleur: { ferme: '« Bulles de marche, pour ceux qui n\'ont pas de jambes. » La boutique est vide. La boutique flotte un peu, aussi.' }, ecole: { ferme: 'Une école. On récite : « Un poisson qui a peur nage tout droit. » Vingt petites voix, et une qui bâille.' }, chorale: { ferme: 'Une chorale de sirènes. Tu écoutes derrière la porte. Tu écoutes dix minutes. Quelqu\'un doit te tirer par la manche.' },
    tailleur: { ferme: 'Un tailleur. « Je couds pour deux jambes, pour une queue, ou pour huit bras. Les huit bras, c\'est plus cher. »' }, cartomancienne: { ferme: 'Une voyante lit l\'avenir dans sa boule. Elle dit que tu vas frapper chez la voisine.' }, pecheur: { ferme: 'Un pêcheur d\'algues. Ici, pêcher du poisson, c\'est de la mauvaise éducation.' },
    mere: { ferme: 'Une mère t\'ouvre, avec dix-sept enfants derrière elle. Elle referme sans bruit. Trop tard, il y en a un réveillé.' }, archiviste: { ferme: 'Un archiviste. Sur sa table, un portrait de la reine Otohime. Il l\'époussette, puis il te salue.' }, dormeur: { ferme: 'Quelqu\'un dort dans un coquillage géant. Il s\'est refermé tout seul quand tu as frappé.' },
  };
  const TEINTES = {
    cote: ['#8c5c78', '#b07c90', '#d4a4ac', '#f4d4cc'], dalle: ['#a89c98', '#c4b8b0', '#dcd4c8', '#f8f4e8'],
    sols: { nu: ['sable', ['#dcb890', '#ecd0a8', '#f8e4c4', '#fff8e4']], terre: ['dalle', ['#d08c94', '#e4acac', '#f4ccc4', '#fff0e8']], dalle: ['dalle', ['#a8a8ac', '#c4c4c0', '#dcdcd4', '#f8f8f0']], herbe: ['herbe', ['#2c8078', '#48a08c', '#78c4a4', '#b8e8c4']], crete: ['roche', ['#7c4c70', '#a06c88', '#c894a4', '#f0c8c4']] },
    soleil: ['#fff4dc', 3.4, [-3.4, 8.6, 4.5]], ciel: ['#a0ecec', '#5c8ca0', 1.75], voute: ['#c8f8e4', '#4cc4cc', '#1c80a8', '#0c4c80'], loin: '#58b0bc', brume: ['#64c8cc', 26, 72], eau: ['#0c5c8c', '#2090b4', '#7cdcd8', '#f4fff8'], bord: '#f0fff0', etoiles: false, nuages: ['#a0e8e4', '#70ccd0', '#48a8b8'], astre: ['#f4fff0', 0.5, 0.2, 4], air: ['#e8fffc', 'poussiere', 110],
  };

  const ville = {
    nom: 'La ville haute de la Colline de Corail', sous: 'Dix mille mètres sous la mer, et il fait beau', biome: 'plage', taille: [72, 50], graine: 199, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 2, 1, 1, 70, 48], ['haut', 0, 36, 35, 25, 14, 0], ['palier', 0, 0, 38, 72, 12], ['palier', 4, 1, 1, 70, 12],
      ['palier', 3, 31, 13, 10, 1], ['marches', '/', 31, 13, 10], ['marches', '/', 31, 14, 10], ['palier', 1, 32, 21, 8, 1], ['palier', 2, 32, 15, 8, 6], ['palier', 0, 32, 22, 8, 3], ['marches', '/', 32, 21, 8], ['marches', '/', 32, 22, 8],
      ['palier', 0, 12, 34, 4, 4], ['palier', 1, 11, 34, 1, 4], ['marches', '<', 11, 34, 4], ['marches', '<', 12, 34, 4], ['palier', 0, 57, 34, 4, 4], ['palier', 1, 60, 34, 1, 4], ['marches', '>', 59, 34, 4], ['marches', '>', 60, 34, 4],
      ['forme', '_', 23, 27, 50, 27, 56, 34, 50, 41, 23, 41, 17, 34], ['pre', 15, 28, 4, 3], ['pre', 58, 28, 4, 3], ['pre', 20, 45, 6, 2], ['pre', 52, 45, 6, 2], ['eau', 36, 33, 9, 4.4, 0], ['boite', 34, 28, 4, 11, '_'],
      ['pre', 9, 44, 7, 4], ['pre', 63, 44, 7, 4], ['fleurs', 10, 45, 4, 2], ['fleurs', 62, 45, 4, 2], ['pre', 20, 3, 8, 2], ['pre', 52, 3, 8, 2],
      ['palier', 2, 60, 31, 3, 3], ['palier', 2, 9, 31, 3, 3], ['sentier', 35, 48, 35, 5], ['sentier', 36, 48, 36, 5], ['sentier', 3, 11, 68, 11], ['sentier', 4, 19, 30, 19], ['sentier', 41, 19, 67, 19], ['sentier', 8, 20, 8, 36, 24, 36, 28, 42, 44, 42, 48, 36, 63, 36, 63, 20], ['boite', 30, 40, 12, 5, '_'], ['boite', 31, 9, 10, 4, '_'],
      rosace(36, 25, 2.6), rosace(36, 10, 2.2),
    ],
    batiments: [
      ...rangee('haut_o', '5.1 4.2:goutte@perle 4.2 5.2@chorale', { sorte: S, x: 12, y: 8, tons: TONS, portes: PORTES }), ...rangee('haut_e', '5.2:livre@archiviste 4.2 5.2@tailleur 4.1@dormeur', { sorte: S, x: 42, y: 8, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('mi_o', '4.1@ecole 4.2 5.1:chope@algue 4.2', { sorte: S, x: 12, y: 16, tons: TONS, decale: 1, portes: PORTES }), ...rangee('mi_e', '4.2 5.1:marteau@dojo 4.2 4.1@bulleur', { sorte: S, x: 43, y: 16, tons: TONS, decale: 3, portes: PORTES }),
      ...rangee('ouest', '5.1@mere', { sorte: S, x: 2, y: 25, tons: TONS, portes: PORTES }), ...rangee('ouest_b', '5.1@pecheur', { sorte: S, x: 2, y: 32, tons: TONS, decale: 2, portes: PORTES }), ...rangee('est', '5.1:oeil@cartomancienne', { sorte: S, x: 65, y: 25, tons: TONS, decale: 1, portes: PORTES }), ...rangee('est_b', '5.1', { sorte: S, x: 65, y: 32, tons: TONS, decale: 3 }),
      ...rangee('fond_o', '4.2 5.3 4.2', { sorte: S, x: 16, y: 4, tons: TONS, loin: true, decale: 2 }), ...rangee('fond_e', '4.2 5.3 4.2 4.3', { sorte: S, x: 43, y: 4, tons: TONS, loin: true }),
      ...[5, 14].flatMap((y, i) => [...rangee('bord_o' + i, '4.2', { sorte: S, x: 1, y, tons: TONS, loin: true, decale: i }), ...rangee('bord_e' + i, '4.2', { sorte: S, x: 67, y, tons: TONS, loin: true, decale: i + 1 })]),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 44, 'Lire le plan de la ville'), chose('tour_conque', 'tour_conque', 31, 2, 'Regarder la tour-conque', { l: 10, p: 6, fige: true, acces: { dx: 5, dy: 6 } }), chose('fabrique', 'fabrique_bonbons', 3, 5, 'Regarder la fabrique', { l: 9, p: 4, fige: true, acces: { dx: 4, dy: 4 } })],
    meubles: [{ meuble: 'arche_corail', x: 31, y: 24, l: 10, p: 2, teinte: 0, creux: true }, { meuble: 'arche_corail', x: 31, y: 46, l: 10, p: 2, teinte: 2, creux: true }, { meuble: 'parapets', x: 34, y: 28, l: 4, p: 10, sens: 'ns', taille: 1, sorte: 'corail', creux: true },
      { meuble: 'poisson_taxi', x: 28, y: 31, l: 3, teinte: 0 }, { meuble: 'poisson_taxi', x: 40, y: 34, l: 3, teinte: 1 }, { meuble: 'poisson_taxi', x: 14, y: 23, l: 3, teinte: 2 }, { meuble: 'racine_eve', x: 60, y: 3, l: 4, p: 2, teinte: 1 },
      ...garnir(undefined, 'corail_ville 29 14 2 2 0|corail_ville 41 14 2 2 1|corail_ville 31 20 2 2 2|corail_ville 39 20 2 2 3|corail_ville 23 25 2 2 0|corail_ville 47 25 2 2 1|corail_ville 14 30 2 2 3|corail_ville 57 30 2 2 0|corail_ville 16 26 2 2 1|corail_ville 55 25 2 2 2|corail_ville 24 42 2 2 1|corail_ville 46 42 2 2 2|corail_ville 11 24 2 2 1|corail_ville 59 24 2 2 2|corail_ville 9 13 2 2 0|corail_ville 61 13 2 2 3',
        'corail_geant 3 42 4 2 0|corail_geant 13 45 4 2 1|corail_geant 55 45 4 2 0|corail_geant 65 42 4 2 1|coquillage 27 28 1 1 0|coquillage 44 38 1 1 1|anemone 27 37 1 1 0|anemone 44 29 1 1 1|anemone 19 42 1 1 2|anemone 52 42 1 1 0|algue 9 39 1 1 0|algue 62 39 1 1 1|algue 5 38 1 1 1|algue 66 38 1 1 0|conque_chant 33 44 1 1 0|coquillage 38 44 1 1 2'),
      ...garnir('corail', 'garde_corps 12 12 5 1|garde_corps 17 12 5 1|garde_corps 22 12 5 1|garde_corps 43 12 5 1|garde_corps 48 12 5 1|garde_corps 53 12 5 1|garde_corps 25 21 3 1|garde_corps 44 21 3 1',
        'stand 13 20 3 2 1|terrasse 17 20 3 2 0|stand 21 20 3 2 8|terrasse 48 20 3 2 2|stand 52 20 3 2 9|terrasse 56 20 3 2 1|stand 20 26 3 2 6|terrasse 26 24 3 2 0|terrasse 43 24 3 2 3|stand 49 27 3 2 2',
        'kiosque 19 30 4 3 1|kiosque 49 30 4 3 2|parterre 25 38 3 1 1|parterre 45 38 3 1 0|parterre 23 28 3 1 2|stand 18 38 3 2 0|terrasse 21 38 3 2 1|terrasse 48 38 3 2 2|stand 51 38 3 2 5|terrasse 14 38 3 2 3|terrasse 55 38 3 2 0|parterre 29 45 1 3 0|parterre 42 45 1 3 1|guirlande 31 39 10 1 0|guirlande 31 12 10 1 2|guirlande 31 20 10 1 1'),
      ...garnir(undefined, 'lampadaire 30 12|lampadaire 41 12|lampadaire 31 17|lampadaire 40 17|lampadaire 31 23|lampadaire 40 23|lampadaire 32 39|lampadaire 39 39|lampadaire 14 34|lampadaire 57 34|lampadaire 9 28|lampadaire 62 28|lampadaire 20 11|lampadaire 52 11|lampadaire 30 43|lampadaire 41 43', 'banc 32 16 1 2 0|banc 39 16 1 2 1|banc 26 40 1 2 0|banc 45 40 1 2 1|jarre 24 19 1 1 0|jarre 47 19 1 1 1|jarre 11 19 1 1 1|jarre 60 19 1 1 0',
        'badauds 24 10 2 1 0 recif|badauds 45 10 2 1 1 recif|badauds 16 19 2 1 2 recif|badauds 54 18 2 1 0 recif|badauds 29 26 2 1 1 recif|badauds 42 27 2 1 2 recif|badauds 20 35 2 1 0 recif|badauds 51 35 2 1 1 recif|badauds 28 41 2 1 2 recif|badauds 43 41 2 1 0 recif|badauds 6 29 2 1 2 recif')],
  };

  const MURS = { haut: '#b8c8d0', clair: '#dce8e4', bas: ['#4c5c84', '#6c80a4', '#94a8c4', '#c0d0dc'] }, SOL = ['#8c7468', '#ac9080', '#ccb09c', '#ecd4bc'];
  const boutiques = commerces('miroirs', [
    { genre: 'table', cle: 'algue', nom: 'Le Goûter des Sirènes', sous: 'Gâteaux aux algues et bonbons de la fabrique', biome: 'plage', sorte: 'corail', garni: 9, tons: { plancher: SOL, tapis: ['#a83c58', '#d05c74', '#ec8c98', '#fcc8c8'], murs: MURS }, marchand: { nom: 'Corallo, confiseur', id: 'v_mer_confiseur' },
      accueil: ['Bienvenue ! Les bonbons sortent de la fabrique, là-haut. Une bonne partie est réservée à une dame qui a très bon appétit.', 'Toi, mange ce qu\'elle ne voit pas. Vite.'], encore: 'Tu as encore du sucre sur le nez. Ça te va bien.', vend: 'Un gâteau aux algues, ou une poignée de bonbons ?' },
    { genre: 'atelier', cle: 'dojo', nom: 'L\'Atelier du Dojo', sous: 'Karaté des hommes-poissons, matériel et bosses', biome: 'plage', sorte: 'corail', garni: 6, tons: { plancher: SOL, tapis: ['#1c4c6c', '#2c7098', '#5ca0c0', '#a8d8e4'], murs: MURS }, marchand: { nom: 'Maître Murex', id: 'v_mer_maitre' },
      accueil: ['Notre karaté ne frappe pas l\'homme. Il frappe l\'eau qui est dans l\'homme. Il y en a beaucoup.', 'Ces bandes ont serré les poings d\'un grand capitaine. Il pardonnait tout. Moi, j\'y travaille.'], encore: 'Redresse ton dos. Voilà. Maintenant, on parle.', vend: 'Des bandes pour frapper, une écaille pour encaisser ?' },
    { genre: 'parure', cle: 'perle', nom: 'La Nacre et le Banc', sous: 'Des poissons bien élevés, qui te suivent', biome: 'plage', sorte: 'corail', garni: 9, tons: { plancher: SOL, tapis: ['#5c3c84', '#8058ac', '#ac88d0', '#dcc8f0'], murs: MURS }, marchand: { nom: 'Coralie, dresseuse de poissons', id: 'v_mer_corailleuse' },
      accueil: ['Je leur parle, ils t\'adoptent, et ils nagent autour de toi. Même hors de l\'eau. Ne me demande pas comment.', 'Ils sont neuf. Si un jour tu en comptes dix, c\'est qu\'il y a eu un mariage.'], encore: 'Ils ont grandi ! Tu leur racontes des histoires, au moins ?', vend: 'Un banc de poissons autour de toi, ou derrière ton navire ?' },
  ]);
  const gens = {
    guide: { nom: 'Ondine, guide', id: 'v_mer_guide', zone: 'ville', ou: [38, 43], sens: -1 }, ancien: { nom: 'Le vieux Bernard', id: 'v_mer_ancien', zone: 'ville', ou: [31, 27], sens: 1 }, petite: { nom: 'Bulotte, six ans', id: 'v_mer_petite', zone: 'ville', ou: [47, 20], sens: -1 },
    gamin: { nom: 'Fretin, neuf ans', id: 'v_mer_gamin', zone: 'ville', ou: [25, 36], sens: 1 }, garde: { nom: 'Garde de la fabrique', id: 'v_mer_garde', zone: 'ville', ou: [12, 10], sens: -1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Un humain ! Pardon. Ça fait drôle, encore. Bienvenue dans la ville haute de la Colline.', 'Le Goûter des Sirènes, à gauche au premier étage de la ville. Le Dojo, en face. La Nacre, tout en haut, avant la fabrique.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['Le Goûter à gauche, Le Dojo à droite. La Nacre, un étage plus haut. Et ne marche pas sur les queues.'] }],
    ancien: [{ dit: ['La lumière ? Elle descend par les racines d\'un arbre. Ses branches sont à la surface, à dix mille mètres au-dessus de toi.', 'Nous, on a la racine. Eux, ils ont le soleil. Une reine disait qu\'on pouvait partager.'] }], petite: [{ dit: ['Moi, à trente ans, ma queue se partagera en deux, et je pourrai marcher !', 'J\'ai déjà choisi mes chaussures. Il me reste vingt-quatre ans pour les user.'] }],
    gamin: [{ dit: ['C\'est vrai qu\'en haut, les poissons, vous les mettez dans des assiettes ?', '... Non, ne réponds pas. J\'ai école.'] }], garde: [{ dit: ['La fabrique livre dix tonnes de bonbons par mois à une impératrice de la mer. En échange, son drapeau nous protège.', 'Dix tonnes. Si un jour il en manque une... Personne n\'a jamais fini cette phrase.'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Colline de Corail', invite: 'Monter à la ville haute' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } }, premier: 'corail',
    portes: {
      corail: { nom: 'Café des sirènes', vue: 'coraux', bord: ['ouest', 18, 2] },
      palais: { nom: 'Palais Ryugu', vue: 'ryugu', bord: ['est', 10, 4], ferme: 'Le chemin du palais Ryugu. Deux gardes, deux tridents. « Sur convocation seulement. » Camie parlait d\'un café, sur la Colline de Corail.' },
      foret: { nom: 'Forêt sous-marine', vue: 'abysses', bord: ['ouest', 10, 4], ferme: 'La Forêt sous-marine. Il y fait sombre. On n\'y va que pour voir quelqu\'un. Toi, tu n\'as encore personne à y accompagner.' },
      place: { nom: 'Place Gyoncorde', vue: 'gyoncorde', bord: ['est', 18, 2], ferme: 'La descente vers la place Gyoncorde. Elle est vide, aujourd\'hui. « Il ne se passe jamais rien, là-bas », dit un passant. « Pourvu que ça dure. »' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DE LA RUE DU MILIEU : à gauche le Café des sirènes, à droite la place Gyoncorde. AU BOUT DE LA RUE DU HAUT : à gauche la Forêt sous-marine, à droite le palais Ryugu. Nagez à droite.', tour_conque: 'Un coquillage aussi haut qu\'un palais. Colle ton oreille : ailleurs, on y entend la mer. Ici, on entend des gens qui font la vaisselle.', fabrique: 'La fabrique de bonbons. Le tapis roulant ne s\'arrête jamais. Un tableau compte les tonnes du mois. Quelqu\'un le regarde souvent, en se rongeant les nageoires.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_MIROIRS;
