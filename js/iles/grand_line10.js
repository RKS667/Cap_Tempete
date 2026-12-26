// Whole Cake : une cote en biscuit, crenelee comme un petit-beurre, autour d'un bassin de creme. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE10 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });

  // --- un biscuit grand comme une ile, avec un lac de creme au milieu ---------------------------------------------------------------
  const TRAVEES = { p: [[15, 18, 'est'], [16, 18, 'est']], q: [[30, 18, 'est'], [31, 18, 'est']], r: [[20, 18, 'est'], [21, 18, 'est']], s: [[25, 18, 'est'], [26, 18, 'est']], t: [[18, 15], [18, 16]], u: [[28, 15], [28, 16]], v: [[23, 11], [23, 12]] };
  const DENTS = [[20, 1, 26, 1, 26, 6, 20, 6], [20, 28, 26, 28, 26, 33, 20, 33], [5, 14, 10, 14, 10, 20, 5, 20], [36, 14, 41, 14, 41, 20, 36, 20], [12, 3, 16, 7, 12, 11, 8, 7], [34, 3, 38, 7, 34, 11, 30, 7], [12, 23, 16, 27, 12, 31, 8, 27], [34, 23, 38, 27, 34, 31, 30, 27]];
  const fonderie = {
    id: 'fonderie', nom: 'Whole Cake', sous: 'Ici, tout se mange. Même ce qui te regarde', biome: 'plage', semis: 'cake', taille: [46, 36], graine: 21, texte: 'Le pays de Big Mom. La mer y est sucrée, et les murs écoutent.',
    teintes: {
      sols: { nu: ['terre', ['#a87038', '#c89050', '#e4b070', '#f8d8a4']], herbe: ['herbe', ['#6cac84', '#8cc89c', '#b0e0b4', '#d4f4cc', '#f4fce8']], terre: ['terre', ['#6c3c28', '#8c5438', '#b07850', '#d8a47c']], dalle: ['dalle', ['#b87c44', '#d8a060', '#f0c484', '#fce4b0']], crete: ['roche', ['#7c4830', '#9c6440', '#c08858', '#e4b484']] },
      soleil: ['#ffe4c8', 2.9, [-4, 9, 3]], ciel: ['#fcd8e4', '#a87c6c', 1.55], voute: ['#e884b0', '#f4acc4', '#fcd4d4', '#fff4dc'], loin: '#f8c4cc', brume: ['#fce0dc', 30, 64], eau: ['#8c3c74', '#c0609c', '#ec9cbc', '#fff0f4'], bord: '#fff8f4', air: ['#ffffff', 'poussiere', 40],
    },
    traits: [['terre', 23, 17, 14, 13.4, 0], ...DENTS.map((d) => ['forme', '.', ...d]), ['boite', 13, 9, 21, 17, '_'], ['boite', 15, 11, 17, 13, '~'], ['boite', 17, 13, 13, 2, '_'], ['boite', 17, 17, 3, 3, '_'], ['boite', 27, 17, 3, 3, '_'], ['boite', 22, 17, 3, 4, '_'], ['quai', 22, 32, 3, 2], ['pre', 12, 26, 2.6, 2.4], ['pre', 34, 27, 2.6, 2.4], ['pre', 11, 18, 1.6, 2], ['enclos', 10, 5, 5, 4, 12], ['sentier', 23, 32, 23, 26], ['sentier', 23, 8, 23, 4], ['sentier', 34, 9, 34, 7], ['bois', 23, 17, 17, 15, 0.07], ['fleurs', 38, 18, 2, 1.4]],
    poses: { D: [23, 34], F: [19, 27], C: [[12, 6], [23, 20]], S: [12, 8], X: [6, 18], J: [39, 18], a: [14, 27] },
    choses: [
      jeu('vanne1', 'robinet_cake', 20, 25, 'Tourner le robinet', { teinte: '#d83c54' }), jeu('vanne2', 'robinet_cake', 26, 25, 'Tourner le robinet', { teinte: '#5c3c9c' }), jeu('vanne3', 'robinet_cake', 17, 19, 'Tourner le robinet', { teinte: '#ecac3c' }), jeu('vanne4', 'robinet_cake', 29, 19, 'Tourner le robinet', { teinte: '#58ac64' }), jeu('vanne5', 'robinet_cake', 25, 14, 'Tourner le robinet', { teinte: '#f0a8c0' }), jeu('coq', 'girouette_cake', 23, 17, 'Prendre le coq en sucre'),
      ...Object.entries(TRAVEES).flatMap(([groupe, l]) => l.map(([x, y, sens], i) => ({ cle: groupe + i, genre: 'chose', modele: 'travee_cake', x, y, jeu: 'travee', groupe, invite: 'Regarder la gaufrette', ...(sens ? { sens } : {}) }))),
      { cle: 'macaron', genre: 'chose', fige: true, modele: 'douceur', teinte: 1, x: 36, y: 28, invite: 'Regarder le macaron' }, { cle: 'canne', genre: 'chose', fige: true, modele: 'sucre_orge', x: 9, y: 28, invite: 'Regarder le sucre d\'orge' }, decor('sucette_a', 'sucette', 20, 3, 1, 1), decor('sucette_b', 'sucette', 26, 3, 1, 1, { teinte: 2 }),
    ],
    meubles: [{ meuble: 'caisses', x: 20, y: 30 }],
    gens: { biscotte: { nom: 'Biscotte, passeur de gaufrettes', id: 'v_cake_biscotte', ou: [25, 27], sens: -1 } },
    epreuve: { genre: 'ponts', nom: 'Le coq dans la crème', leviers: { vanne1: ['t', 'u'], vanne2: ['p', 'u'], vanne3: ['p', 'q'], vanne4: ['q', 'r', 't'], vanne5: ['s', 'v'] }, ouverts: ['s'], but: 'coq', son: 'parade', consigne: 'Ouvre les gaufrettes jusqu\'au rocher du milieu.', bravo: 'Le coq est là, planté dans la crème jusqu\'aux ergots. Tu souffles dessus. Il tourne, il hésite, et il montre le large.', puis: [{ gain: { ecus: 280, xp: 260 } }] },
    hote: {
      cle: 'biscotte',
      salut: ['Doucement, sur le ponton ! C\'est du nougat. Ça tient, mais il ne faut pas s\'arrêter au milieu. Moi, c\'est Biscotte. Je pose les gaufrettes sur le lac de crème.', { si: ['!chute'], texte: 'Tout le monde est nerveux, avec ce mariage. Et le coq de la girouette est tombé dans la crème. Sans lui, on ne sait plus d\'où vient le vent. Et ici, le vent, c\'est quand Mama a faim.' }, { si: ['chute'], texte: 'Avec ce qui s\'est passé, le coq de la girouette est tombé dans la crème. Sans lui, on ne sait plus d\'où vient le vent. Et ici, le vent, c\'est quand Mama a faim.' }, 'Il est au milieu, sur le petit rocher. Chaque robinet ouvre des gaufrettes, et en ferme d\'autres. Si tu le rapportes, il est à toi. Moi, il me fait peur : il me regarde.'],
      rappel: ['Un robinet, ça ouvre ET ça ferme. Regarde bien ce qui bouge avant de marcher. Et si tu tombes, garde la bouche ouverte, c\'est de la vanille.'],
      merci: ['Le voilà ! (Il lui essuie le bec.) Trente ans qu\'il nous dit quand ouvrir les volets. Une fois, il a tourné si vite que Mama est arrivée avant qu\'on ait fini de fermer. ... On ne parle pas de cette fois-là.', 'Garde-le. Mets-le en haut de ton mât. Il sent le vent avant le vent. Et il n\'aime pas Mama non plus : vous allez vous entendre.'],
      apres: ['On me demande si ça ne me gêne pas, d\'habiter dans un biscuit. Les premiers jours, on grignote. Après, on répare.'],
      fete: ['Cette nuit, elle a chanté. On l\'a entendue jusqu\'ici. Je ne l\'avais jamais entendue chanter SANS avoir peur. C\'était quoi, ce gâteau ? ... Il en reste ?'],
    },
    quete: { nom: 'Le coq dans la crème', faire: 'Tourne les robinets pour poser les gaufrettes, et rejoins le coq en sucre au milieu du lac.', ou: 'vanne1', retour: 'Montre le coq à Biscotte, près du ponton.', bilan: 'Un coq en sucre, qui sent le vent avant le vent.' },
    scenes: {
      macaron: [{ dit: ['Un macaron à la pistache, grand comme un tabouret. Quelqu\'un a déjà mordu dedans. La trace de dents fait la largeur de ta porte.'] }],
      canne: [{ dit: ['Un sucre d\'orge planté dans le sol. Il est gravé : « P. ». Il y a une langue dessinée à côté. Tu n\'as plus très envie de le lécher.'] }],
    },
    arrivee: ['Il neige, et la neige est de la barbe à papa. La mer colle un peu à la coque. Au loin, un gâteau haut comme une montagne ouvre un œil, et le referme.'],
    titre: 'L\'homme qui ne tombe jamais', but: 'Bats Katakuri dans le monde des miroirs. Il voit tes coups avant toi.', fin: 'Il est tombé en arrière. Personne n\'avait jamais vu ça. Pas même lui.', mot: 'Tout se mange, ici. J\'ai mangé une chaise. La table m\'a regardé de travers. Je n\'ai pas osé finir. A.',
  };

  return [fonderie];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE10;
