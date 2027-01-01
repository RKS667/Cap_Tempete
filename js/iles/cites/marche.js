// Dressrosa, le quartier de la Corrida : deux avenues en V qui montent vers le Colisee, l'aqueduc, le plateau du roi, et les collines de tournesols.
var CITE_MARCHE = (function (CADASTRE, PLUME) {
  'use strict';
  const { rangee, garnir, commerces, rosace } = CADASTRE, { chose } = PLUME;
  const S = 'marche_ville', TONS = 5;
  const PORTES = {
    paella: { dans: 'paella', type: 'chope' }, armurier: { dans: 'armurier', type: 'boulet' }, corolle: { dans: 'corolle', type: 'graine' },
    guitare: { ferme: 'Un luthier. « Fermé. Je suis amoureux. » Le mot date d\'hier. Dessous : « Rouvert. C\'est fini. »' }, flamenco: { ferme: 'Une école de danse. Tu frappes. On te répond du talon, en rythme.' }, vigneron: { ferme: 'Un vigneron. Il écoute vieillir son vin. Il te fait signe de parler moins fort.' },
    couturiere: { ferme: '« Capes de gladiateur, reprises et ourlets. » Une pile de capes. Toutes déchirées dans le dos.' }, poete: { ferme: 'Un poète t\'ouvre, lit trois vers, pleure, et referme.' }, eventails: { ferme: 'Une marchande d\'éventails. Elle te regarde par-dessus le plus grand. Tu ne sais pas si elle sourit.' },
    jardinier: { ferme: '« Parti parler aux tournesols. » Il paraît qu\'ils répondent, le soir.' }, coiffeur: { ferme: 'Un coiffeur. Il refuse les crêtes, à cause d\'un client. Il refuse d\'en dire plus.' }, famille: { ferme: 'Une famille à table. Vingt-deux personnes. On te compte. « Vingt-trois ! Une assiette ! » Tu recules poliment.' },
  };
  const TEINTES = {
    cote: ['#94603c', '#b47c50', '#d4a070', '#f0c898'], dalle: ['#a87850', '#c89868', '#e4bc8c', '#fce4bc'],
    sols: { nu: ['dalle', ['#c89c70', '#dcb488', '#f0d0a4', '#fff0d0']], terre: ['dalle', ['#a85c3c', '#c47850', '#dc9c70', '#f4c89c']], dalle: ['dalle', ['#b89070', '#d4ac88', '#ecccaa', '#fff0d8']], herbe: ['herbe', ['#5c7c30', '#7c9c3c', '#a8c054', '#dce488']], crete: ['roche', ['#84604c', '#a47c60', '#c49c7c', '#e4c4a0']] },
    soleil: ['#ffd884', 3.6, [6, 7.6, 4.5]], ciel: ['#acc8f0', '#c0945c', 1.6], voute: ['#1464bc', '#4ca8e4', '#b4e0e0', '#ffe8a4'], loin: '#d8c49c', brume: ['#fce8b8', 28, 76], eau: ['#0c6cac', '#209cd0', '#90e0e4', '#fffcec'], bord: '#fff0a8', etoiles: false, nuages: ['#ffffff', '#fff0d0', '#e4d0ac'], astre: ['#fffff0', 0.7, 0.6, 5], air: ['#ffe060', 'poussiere', 60],
  };

  const ville = {
    nom: 'Dressrosa, le quartier de la Corrida', sous: 'L\'amour, la passion, et des jouets partout', biome: 'port', taille: [72, 50], graine: 173, fond: '.', teintes: TEINTES,
    traits: [
      ['palier', 2, 1, 1, 70, 25], ['palier', 4, 1, 1, 22, 10], ['palier', 4, 49, 1, 22, 10], ['palier', 6, 1, 1, 22, 3], ['palier', 6, 49, 1, 22, 3], ['pre', 60, 5.5, 14, 8], ['pre', 11, 3, 13, 4],
      ['palier', 1, 17, 26, 8, 1], ['marches', '/', 17, 26, 8], ['marches', '/', 17, 27, 8], ['palier', 1, 47, 26, 8, 1], ['marches', '/', 47, 26, 8], ['marches', '/', 47, 27, 8],
      ['sentier', 35, 48, 35, 45], ['sentier', 36, 48, 36, 45], ...[0, 1, 2].flatMap((i) => [['sentier', 33 + i, 45, 24 + i, 37, 20 + i, 31, 20 + i, 18], ['sentier', 38 - i, 45, 47 - i, 37, 51 - i, 31, 51 - i, 18]]),
      ['sentier', 3, 18, 68, 18], ['sentier', 3, 19, 68, 19], ['sentier', 3, 31, 68, 31], ['sentier', 3, 40, 68, 40], ['boite', 28, 13, 16, 10, '_'], ['boite', 30, 40, 12, 6, '_'],
      rosace(36, 44, 2.6),
    ],
    batiments: [
      ...rangee('haut_o', '5.1 4.1@jardinier 5.1:graine@corolle 4.2', { sorte: S, x: 3, y: 15, tons: TONS, portes: PORTES }), ...rangee('haut_e', '4.2 5.1:plume@poete 4.1 5.1@vigneron', { sorte: S, x: 51, y: 15, tons: TONS, decale: 2, portes: PORTES }),
      ...rangee('mi_o', '5.2:fil@couturiere 5.1 5.2@coiffeur', { sorte: S, x: 2, y: 28, tons: TONS, decale: 1, portes: PORTES }), ...rangee('coin', '5.2:chope@paella 5.1@eventails 5.1 5.2:boulet@armurier', { sorte: S, x: 26, y: 28, tons: TONS, decale: 3, portes: PORTES }), ...rangee('mi_e', '5.2@famille 5.1 5.2:cloche@guitare', { sorte: S, x: 55, y: 28, tons: TONS, portes: PORTES }),
      ...rangee('bas_o', '5.1 5.1 5.1 5.2', { sorte: S, x: 2, y: 37, tons: TONS, decale: 2, portes: PORTES }), ...rangee('pointe', '5.1:botte@flamenco 5.1', { sorte: S, x: 31, y: 37, tons: TONS, decale: 4, portes: PORTES }), ...rangee('bas_e', '5.2 5.1 5.1 5.1', { sorte: S, x: 50, y: 37, tons: TONS, decale: 3, portes: PORTES }),
      ...rangee('colline_o', '4.2 5.1 4.2', { sorte: S, x: 2, y: 1, tons: TONS, loin: true }), ...rangee('colline_e', '4.1 5.2 4.1', { sorte: S, x: 55, y: 1, tons: TONS, loin: true, decale: 2 }),
      ...[20, 24, 33, 43].flatMap((y, i) => [...rangee('bord_o' + i, '3.2', { sorte: S, x: 0, y, tons: TONS, loin: true, decale: i }), ...rangee('bord_e' + i, '3.2', { sorte: S, x: 69, y, tons: TONS, loin: true, decale: i + 1 })]),
    ],
    choses: [chose('plan_ville', 'panneau', 32, 46, 'Lire le plan de la ville'), chose('colisee', 'colisee_ville', 26, 3, 'Regarder le Colisée', { l: 20, p: 9, fige: true, decor: true }), chose('plaque_colisee', 'panneau', 32, 12, 'Lire la plaque du Colisée'), chose('fontaine_soleil', 'fontaine_dress', 34, 41, 'Regarder la fontaine', { l: 3, p: 2, fige: true, acces: { dx: 1, dy: 2 } })],
    meubles: [{ meuble: 'plateau_roi', x: 4, y: 4, l: 14, p: 7 }, { meuble: 'aqueduc', x: 1, y: 12, l: 24, p: 2 }, { meuble: 'aqueduc', x: 47, y: 12, l: 24, p: 2 }, { meuble: 'moulin_dress', x: 64, y: 5, l: 3, p: 2 },
      ...garnir(undefined, 'champ_tournesols 50 4 7 3 0|champ_tournesols 58 4 5 3 1|champ_tournesols 50 8 9 2 2|champ_tournesols 60 8 9 2 3|champ_tournesols 18 4 4 4 1', 'oranger 28 13|oranger 43 13|oranger 28 22|oranger 43 22|oranger 25 17|oranger 46 17|oranger 30 40|oranger 41 40|oranger 30 45|oranger 41 45|oranger 12 41|oranger 59 41|oranger 18 24|oranger 53 24',
        'pot_dress 27 25 1 1 0|pot_dress 31 25 1 1 1|pot_dress 40 25 1 1 2|pot_dress 44 25 1 1 3|pot_dress 5 17 1 1 1|pot_dress 16 17 1 1 0|pot_dress 55 17 1 1 2|pot_dress 68 17 1 1 3|pot_dress 31 30 1 1 3|pot_dress 41 30 1 1 1|pot_dress 6 39 1 1 0|pot_dress 65 39 1 1 2', 'carriole_fleurs 22 42 2 1 0|carriole_fleurs 47 43 2 1 0|carriole_fleurs 33 15 2 1 0'),
      ...garnir('soleil', 'garde_corps 2 25 5 1|garde_corps 7 25 5 1|garde_corps 12 25 5 1|garde_corps 32 25 4 1|garde_corps 36 25 4 1|garde_corps 55 25 5 1|garde_corps 60 25 5 1|garde_corps 65 25 4 1',
        'parterre 4 22 3 1 0|terrasse 8 21 3 2 0|stand 12 21 3 2 7|kiosque 24 20 4 3 1|kiosque 44 20 4 3 0|terrasse 56 21 3 2 2|stand 60 21 3 2 5|terrasse 64 21 3 2 1|parterre 30 22 5 1 0|parterre 37 22 5 1 1',
        'stand 4 33 3 2 1|terrasse 8 33 3 2 1|stand 12 33 3 2 6|terrasse 27 33 3 2 0|stand 31 33 3 2 7|stand 38 33 3 2 0|terrasse 42 33 3 2 3|stand 56 33 3 2 9|terrasse 60 33 3 2 0|stand 64 33 3 2 2',
        'parterre 4 44 3 1 2|terrasse 8 42 3 2 2|stand 14 42 3 2 0|terrasse 18 44 3 2 0|terrasse 51 44 3 2 1|stand 55 42 3 2 7|terrasse 61 42 3 2 3|parterre 65 44 3 1 0|parterre 5 47 5 1 1|parterre 12 47 5 1 0|parterre 55 47 5 1 2|parterre 62 47 5 1 1|guirlande 31 39 10 1 0|guirlande 30 13 12 1 2|guirlande 17 24 8 1 1|guirlande 47 24 8 1 0'),
      ...garnir(undefined, 'lampadaire 27 18|lampadaire 44 18|lampadaire 8 17|lampadaire 61 17|lampadaire 17 24|lampadaire 24 24|lampadaire 46 25|lampadaire 55 24|lampadaire 9 30|lampadaire 35 30|lampadaire 62 30|lampadaire 29 42|lampadaire 42 42|lampadaire 12 39|lampadaire 59 39|lampadaire 32 47|lampadaire 39 47', 'banc 31 16 2 1 0|banc 39 16 2 1 0|banc 30 42 1 2 0|banc 41 42 1 2 1|tonneau 15 30 1 1 1|caisses 58 30|tonneau 26 30 1 1 0|caisses 45 30',
        'badauds 24 16 2 1 0 dressrosa|badauds 39 14 2 1 8 dressrosa|badauds 10 19 2 1 7 dressrosa|badauds 58 19 2 1 5 dressrosa|badauds 34 20 2 1 11 dressrosa|badauds 8 31 2 1 6 dressrosa|badauds 33 31 2 1 9 dressrosa|badauds 63 31 2 1 4 dressrosa|badauds 27 40 2 1 3 dressrosa|badauds 44 40 2 1 2 dressrosa|badauds 9 45 2 1 10 dressrosa|badauds 60 45 2 1 1 dressrosa')],
  };

  const MURS = { haut: '#e4b888', clair: '#f8dcb4', bas: ['#7c2c24', '#a44432', '#c86c4c', '#eca880'] }, SOL = ['#6c4028', '#90603c', '#b88454', '#dcb080'];
  const boutiques = commerces('marche', [
    { genre: 'table', cle: 'paella', nom: 'La Paella de l\'Acacia', sous: 'Trois heures de feu, dix minutes d\'assiette', biome: 'port', sorte: 'soleil', garni: 0, tons: { plancher: SOL, tapis: ['#8c2424', '#b83c34', '#dc6c54', '#f8b494'], murs: MURS }, marchand: { nom: 'Millet, roi de la paella', id: 'v_millet' },
      accueil: ['Sens-moi ça ! Riz, safran, crevettes, et un ingrédient secret. C\'est du poivre. Ne le dis pas.', 'Les gladiateurs mangeaient ici avant la Corrida. Ceux qui gagnaient, en tout cas.'], encore: 'Ton assiette t\'attendait. Elle s\'ennuyait.', vend: 'Une paella pour tenir, ou un jus de raisin pour foncer ?' },
    { genre: 'atelier', cle: 'armurier', nom: 'L\'Armurerie du Colisée', sous: 'Fournisseur des perdants depuis cent ans', biome: 'port', sorte: 'soleil', garni: 3, tons: { plancher: SOL, tapis: ['#5c3a1c', '#84582c', '#b08444', '#dcb878'], murs: MURS }, marchand: { nom: 'Aldo, ancien gladiateur', id: 'v_mael' },
      accueil: ['J\'ai fait trois mille combats dans l\'arène. J\'en ai gagné un. Mais quel combat.', 'Prends une rose. Entre les dents, on frappe plus fort. C\'est prouvé. Par moi.'], encore: 'Tu respires encore ? Je suis fier de mon travail.', vend: 'La rose, ou le petit écu ? La rose fait moins mal à porter.' },
    { genre: 'parure', cle: 'corolle', nom: 'La Corolle d\'Or', sous: 'Des tournesols cousus au soleil', biome: 'port', sorte: 'soleil', garni: 7, tons: { plancher: SOL, tapis: ['#8c6414', '#b88c24', '#e0b844', '#fce898'], murs: MURS }, marchand: { nom: 'Passerose, fleuriste', id: 'v_passerose' },
      accueil: ['Mes tournesols ne se tournent pas vers le soleil. Ils se tournent vers toi. Tu vas t\'y faire.', 'Une reine en portait, autrefois. Avant les jouets, avant tout ça.'], encore: 'Ils t\'aiment bien, regarde. Ils ne perdent aucun pétale.', vend: 'Des pétales autour de toi, ou derrière ton navire ?' },
  ]);
  const gens = {
    guide: { nom: 'Ombeline, guide', id: 'v_ombeline', zone: 'ville', ou: [38, 45], sens: -1 }, huitres: { nom: 'Hameçonne, marchande', id: 'v_hameconne', zone: 'ville', ou: [30, 32], sens: 1 }, cavaliere: { nom: 'Cire, danseuse', id: 'v_cire', zone: 'ville', ou: [37, 18], sens: -1 },
    amoureuse: { nom: 'Midinette, amoureuse', id: 'v_midinette_jeune', zone: 'ville', ou: [22, 24], sens: 1 }, petit: { nom: 'Zénith, huit ans', id: 'v_zenith_petit', zone: 'ville', ou: [59, 32], sens: -1 }, parieur: { nom: 'Quitus, parieur', id: 'v_quitus', zone: 'ville', ou: [31, 14], sens: 1 },
  };
  const scenes = {
    guide: [{ si: ['!guide_vu'], signe: '!', dit: ['Bienvenue dans le quartier de la Corrida ! Deux avenues, et les deux mènent au Colisée.', 'La Paella et L\'Armurerie, dans la rue du milieu. La Corolle d\'Or, en haut à gauche, sous l\'aqueduc.'], puis: [{ fait: 'guide_vu' }] }, { dit: ['La Paella et L\'Armurerie au milieu. La Corolle d\'Or, en haut à gauche. Et suis la musique, elle connaît le chemin.'] }],
    huitres: [{ dit: ['Le roi habite là-haut, sur son plateau. On voit tout le pays, de là-haut.', 'Et de tout le pays, on voit le palais. On ne sait plus très bien qui surveille qui.'] }], cavaliere: [{ dit: ['On danse le jour, on danse la nuit. Si tu t\'arrêtes, tu commences à réfléchir.', 'Et si tu réfléchis, tu te demandes pourquoi certains lits sont faits pour quelqu\'un que personne ne connaît.'] }],
    amoureuse: [{ dit: ['Un gladiateur m\'a souri, hier. Aujourd\'hui, il a souri à ma sœur.', 'Demain, je lui offre un vase. De haut.'] }], petit: [{ dit: ['Mon jouet marche tout seul, et il me tient la main pour traverser.', 'Il est gentil. Parfois il pleure. Tu savais, toi, que les jouets pouvaient pleurer ?'] }],
    parieur: [{ dit: ['Encore toi ? Non, on ne s\'est jamais vus. Je dis ça à tout le monde, au cas où je devrais de l\'argent.', 'J\'ai parié sur le plus gros gladiateur. On m\'avait dit : « ici, il ne faut pas se fier à la taille. »'] }],
  };

  return {
    lieux: { ville, ...boutiques.lieux }, echoppes: boutiques.echoppes,
    arrivee: { cle: 'grande_ville', de: 'ile', a: 'ville', porte: { ecriteau: 'Dressrosa', invite: 'Entrer dans Dressrosa' }, sortie: { x: 33, y: 49, sens: 'sud', l: 6 } }, premier: 'acacia',
    rivage: 'Les quais', portes: {
      acacia: { nom: 'Acacia', vue: 'ville', bord: ['ouest', 40, 0] },
      corrida: { nom: 'Corrida', porte: { x: 36, y: 11 }, invite: 'Entrer dans le Colisée', ferme: 'La porte des gladiateurs. « SEULEMENT CEUX QUI SONT INSCRITS. » L\'homme au micro qui inscrit les gens crie à Acacia. On l\'entend d\'ici.' },
      port: { nom: 'Port souterrain', vue: 'port', bord: ['est', 40, 0], ferme: 'Une grille, et un escalier qui descend. Elle vibre. Tout en bas, des grues et des chaînes. Fermée de l\'intérieur : il faudrait quelqu\'un de tout petit.' },
      plateau: { nom: 'Palais du roi', vue: 'palais', bord: ['ouest', 18, 2], ferme: 'La montée du palais. Deux gardes, deux lances. « Le roi ne reçoit pas. » Leurs mains sont en bois. Ils n\'ont pas l\'air de le savoir.' },
    },
    gens: { ...gens, ...boutiques.gens }, scenes: { ...scenes, ...boutiques.scenes },
    pancartes: { plan_ville: 'AU BOUT DE CETTE RUE : à gauche Acacia, à droite le port. RUE DU HAUT : à gauche le palais du roi. TOUT DROIT : le Colisée. En bas du panneau, un cœur, et un autre, barré.', plaque_colisee: 'Le Colisée de la Corrida. Autour, des gladiateurs de bronze. Tous ont un nom, sauf un : le plus grand. Personne ne sait qui c\'est, et ça met tout le monde mal à l\'aise.', fontaine_soleil: 'L\'eau vient de l\'aqueduc, et l\'aqueduc vient du plateau du roi. Au fond, des pièces, et un petit bouton en forme de cœur.' },
  };
})(typeof CADASTRE !== 'undefined' ? CADASTRE : require('../cadastre.js'), typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = CITE_MARCHE;
