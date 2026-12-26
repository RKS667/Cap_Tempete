// Les iles de Grand Line ecrites d'apres le manga, premiere partie : Little Garden. Les paroles sont de nous ; les faits et leurs sources sont dans recherche/11-little-garden.md.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE1 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- une riviere, une jungle d'avant les hommes, et trois dormeurs plus longs que le navire ---------------------------
  const DORMEURS = [[4, 9, 0], [12, 5, 1], [4, 4, 2]], BRINDILLES = [[10, 9], [11, 8], [10, 7], [11, 10], [8, 7], [12, 9], [10, 5]];
  const cratere = {
    id: 'cratere', nom: 'La rivière', sous: 'Un tout petit jardin, vu d\'assez haut', biome: 'jungle', semis: 'prehistoire', taille: [40, 27], graine: 23, texte: 'Une jungle d\'avant les hommes. Pour ceux qui y vivent, c\'est un tout petit jardin.',
    teintes: { sols: { herbe: ['herbe', ['#2f5a30', '#47783a', '#6a9a46', '#98bf5e']], terre: ['terre', ['#5a4230', '#785a40', '#987654', '#b89a72']] }, soleil: ['#ffeaa0', 2.8, [-4, 8, 3]], ciel: ['#c4e4c8', '#5a6a3c', 1.6], voute: ['#4a9ab0', '#8cc4b8', '#cfe4b8', '#fdf0c0'], brume: ['#a4cca4', 17, 40], loin: '#5a8a6c', eau: ['#1d5a5c', '#2f827a', '#8ccab0', '#eefbe8'], bord: '#f2ffc4', air: ['#e8f0a0', 'poussiere', 60] },
    traits: [
      ['terre', 19, 12, 17.6, 9.8, 0.3], ['terre', 33, 15, 5, 5, 0.3], ['eau', 26, 24, 9, 4.4, 0.2], ['boite', 24, 17, 5, 7, '~'], ['eau', 27, 15.5, 2.6, 2], ['mont', 21, 1, 15, 1.5, 0.4], ['mont', 37, 10, 1.6, 4, 0.3], ['boite', 3, 4, 14, 8], ['pre', 9, 7.5, 6, 3.4], ['pre', 21, 10, 5, 2.6], ['pre', 32, 14, 3, 2.4], ['fleurs', 22, 9, 2, 1.2], ['fleurs', 33, 13, 1.6, 1.2],
      ['boite', 19, 18, 5, 3], ['sentier', 21, 19, 21, 13], ['sentier', 15, 13, 34, 13], ['sentier', 34, 13, 34, 8], ['sentier', 16, 13, 13, 13, 13, 8, 10, 8], ['enclos', 4, 13, 5, 5, 6], ['bois', 20, 12, 17, 9, 0.24], ['rocaille', 19, 12, 16, 9, 0.05],
    ],
    poses: { D: [21, 20], F: [18, 15], C: [[6, 15], [30, 17]], V: [6, 17], X: [35, 17], J: [25, 11], a: [29, 11] },
    choses: [
      jeu('tonnelet', 'jeu_fut', 9, 6, 'Prendre le tonnelet'), ...DORMEURS.map(([x, y, teinte], i) => ({ cle: 'long' + i, genre: 'chose', modele: 'long_cou', x, y, l: 5, p: 2, jeu: 'dormeur', invite: 'Regarder le dormeur', teinte })), ...BRINDILLES.map(([x, y], i) => ({ cle: 'brin' + i, genre: 'chose', modele: 'jeu_brindilles', x, y, jeu: 'brindille', plat: true, invite: 'Regarder', teinte: i % 3 })),
      { cle: 'merry', genre: 'chose', modele: 'merry', x: 24, y: 19, l: 6, p: 2, plat: true, invite: 'Regarder le Merry', acces: { dx: -1, dy: 0 } }, repere('rapport', 'cairn', 24, 15, 1, 1, 'Fouiller le tas de pierres'),
    ],
    gens: { karoo: { nom: 'Karoo', id: 'b_karoo', ou: [18, 13], sens: 1 } },
    epreuve: { genre: 'sommeil', nom: 'Le tonnelet de Karoo', dormeurs: DORMEURS.map(([x, y]) => [x + 2, y + 1]), rayon: 3.6, abri: [15, 13], but: 'tonnelet', son: 'pas', chute: 'seisme', mot: 'Un œil s\'ouvre, grand comme une assiette. Une queue te repose à l\'entrée de la clairière, avec beaucoup de douceur.', consigne: 'Ne cours pas près des dormeurs, et contourne les brindilles.', bravo: 'Tu soulèves le tonnelet. Il fait « glou ». Trois montagnes respirent, l\'une après l\'autre, et aucune ne se réveille.', puis: [{ gain: { ecus: 95, xp: 70 } }] },
    hote: {
      cle: 'karoo', salut: ['COUAC !! ... Couac. Couac couac, couac.', 'Le canard montre son cou. La courroie est là, le tonnelet n\'y est plus. Il montre la clairière, à l\'ouest. Il mime quelque chose de très grand. Il mime quelque chose qui dort. Puis il se cache derrière toi.'],
      rappel: ['Couac. (Il marche sur la pointe des palmes, une plume devant le bec. Le message est clair : dans la clairière de l\'ouest, on ne COURT pas.)'],
      merci: ['COUAAAC ! (Il boit la moitié du tonnelet d\'un trait. Il t\'offre l\'autre moitié. Puis il réfléchit, et il la reprend.)', 'En échange, il fouille sous son aile et pose à tes pieds une pierre tiède, toute lisse. Elle vient du volcan. Dans la cale, elle tiendra les canons au sec.'],
      apres: ['Couac ! (Il se met au garde-à-vous, une aile sur le front. Visiblement, tu as maintenant un grade.)'], fete: ['COUAC, COUAC, COUAC ! (Il raconte tout, avec les gestes. Dans sa version, c\'est lui qui a gagné.)'],
    },
    quete: { nom: 'Le tonnelet de Karoo', faire: 'Reprends le tonnelet au milieu des dormeurs, sans courir.', ou: 'tonnelet', retour: 'Rapporte son tonnelet à Karoo, près de la rivière.', bilan: 'Karoo a retrouvé son tonnelet. Il ne partage toujours pas.' },
    scenes: {
      ...Object.fromEntries(DORMEURS.map((_, i) => ['long' + i, [{ dit: [['Un cou, un dos, un cou. Ah non : ça, c\'est la queue. Il y a un nid entre ses épaules, et les oisillons dorment aussi.', 'Il ronfle par le nez. À chaque ronflement, une fougère se couche, puis se relève.', 'Des fleurs ont poussé sur son dos. Il dort peut-être depuis le printemps. Lequel, on ne sait pas.'][i]] }]])), ...Object.fromEntries(BRINDILLES.map((_, i) => ['brin' + i, [{ dit: ['Du bois sec. Un seul pas là-dessus, et toute la jungle le saura.'] }]])),
    },
    arrivee: ['La rivière entre dans la jungle comme dans une bouche. Des fougères hautes comme des mâts. Un tigre sort des buissons, te regarde, et s\'effondre : quelque chose de bien plus gros l\'a mordu.', { qui: 'vivi', texte: 'Little Garden... « Petit jardin ». Je ne vois rien de petit, ici.' }],
    titre: 'Les statues de cire', but: 'Trouve Mr. 3 parmi ses statues, dans la clairière du gâteau de cire.', fin: 'Le gâteau a fondu. Deux géants rient si fort que les oiseaux ont renoncé à se poser.', mot: 'Pour les habitants de cette île, elle n\'est guère plus grande qu\'un petit jardin. L. A., explorateur.',
  };

  return [cratere];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE1;
