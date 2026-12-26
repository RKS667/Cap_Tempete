// Wano : la plage de Kuri, au pied de la grande cascade. Une cote en eventail, un torii rouge, une foret de bambous, une forge. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE11 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus });

  // --- un eventail ouvert, le manche dans la mer ------------------------------------------------------------------------------------
  // Six lanternes de pierre, sur deux rangs. En toucher une change aussi ses voisines, devant, derriere et a cote.
  const LANTERNES = [[27, 20], [30, 20], [33, 20], [27, 23], [30, 23], [33, 23]], voisines = (i) => [i, ...[i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i < 3 ? i + 3 : i - 3].filter((k) => k >= 0)];
  const quilles = {
    id: 'quilles', nom: 'Wano', sous: 'Un pays fermé, qui attend l\'aube depuis vingt ans', biome: 'jungle', semis: 'wano', taille: [46, 36], graine: 23, texte: 'Un pays sans porte, en haut d\'une cascade. On y attend l\'aube depuis vingt ans.',
    teintes: {
      sols: { nu: ['sable', ['#c8a878', '#dcc094', '#ecd8b0', '#f8ecd0']], herbe: ['herbe', ['#3c6c4c', '#548c58', '#7cac68', '#acc884', '#dce8b0']], terre: ['terre', ['#7c5c44', '#9c7858', '#bc9870', '#dcbc94']], dalle: ['dalle', ['#6c6c78', '#8c8c94', '#acacb0', '#d4d4d0']], crete: ['roche', ['#4c4850', '#68646c', '#8c8888', '#b8b4ac']] },
      soleil: ['#ffe8c4', 2.8, [-5, 9, 3]], ciel: ['#d8e4ec', '#7c7060', 1.5], voute: ['#5c94bc', '#94bccc', '#d8dcd0', '#fce8cc'], loin: '#7ca4bc', brume: ['#d4dcd8', 28, 62], eau: ['#1c4c74', '#30749c', '#64a8bc', '#e8f4ec'], bord: '#f4f8ec', air: ['#f8b8c8', 'petale', 50],
    },
    traits: [['forme', '.', 20, 32, 3, 18, 4, 12, 8, 8, 13, 5, 18, 4, 23, 3, 28, 4, 33, 5, 38, 8, 42, 12, 43, 18, 26, 32], ['quai', 22, 31, 3, 3], ['boite', 13, 6, 6, 2, '^'], ['boite', 27, 6, 6, 2, '^'], ['pre', 12, 14, 5, 2.4], ['pre', 34, 14, 5, 2.4], ['pre', 18, 20, 3, 2], ['enclos', 36, 11, 5, 4, 38], ['sentier', 23, 31, 23, 18], ['sentier', 23, 18, 11, 15], ['sentier', 23, 18, 32, 17], ['bois', 7, 14, 3, 3.4, 0.9], ['bois', 14, 11, 5, 1.8, 0.8], ['bois', 31, 10, 4, 1.8, 0.8], ['bois', 39, 19, 3, 1.4, 0.7], ['bois', 13, 22, 3, 1.6, 0.4], ['fleurs', 17, 16, 3, 1.4], ['fleurs', 28, 27, 2, 1.4]],
    poses: { D: [23, 34], F: [19, 29], C: [[38, 12], [16, 9]], S: [38, 14], X: [7, 19], J: [40, 17], a: [26, 14] },
    choses: [
      decor('cascade', 'cascade_wano', 19, 4, 8, 3, { fige: false, decor: false, invite: 'Lever la tête' }), ...LANTERNES.map(([x, y], i) => jeu('lanterne' + (i + 1), 'lanterne_pierre', x, y, 'Tourner la mèche')),
      decor('jonque', 'jonque_brisee', 12, 24, 7, 3, { decor: false, invite: 'Regarder l\'épave' }), decor('tas_epees', 'ratelier_wano', 36, 17, 3, 1, { decor: false, invite: 'Regarder les sabres' }), decor('cerisier_a', 'cerisier_wano', 10, 18, 1, 1), decor('cerisier_b', 'cerisier_wano', 37, 21, 1, 1, { teinte: 1 }),
    ],
    meubles: [{ meuble: 'caisses', x: 26, y: 29 }],
    gens: { hitetsu: { nom: 'Hitetsu, le forgeron', id: 'v_wano_hitetsu', ou: [35, 21], sens: -1 } },
    epreuve: { genre: 'lampes', nom: 'Les lanternes de la petite', depart: ['lanterne1', 'lanterne2', 'lanterne3', 'lanterne5'], liens: Object.fromEntries(LANTERNES.map((_, i) => ['lanterne' + (i + 1), voisines(i).map((k) => 'lanterne' + (k + 1))])), son: 'cristal', consigne: 'Allume les six lanternes. Chacune entraîne ses voisines.', bravo: 'La sixième mèche prend. Six petites lunes jaunes, en rang, face à la mer. On doit les voir de très loin. C\'est fait pour.', puis: [{ gain: { ecus: 300, xp: 290 } }] },
    hote: {
      cle: 'hitetsu',
      salut: ['Pas un geste ! Je suis un TENGU ! (Un long nez rouge sort des bambous. Il tremble un peu.) ... Vous n\'avez pas peur. C\'est vexant. Hitetsu, forgeron. Le nez est faux. Les sabres sont vrais.', { si: ['!kimono'], texte: 'La petite qui court avec le chien, c\'est mon élève. Chaque soir, elle allume six lanternes face à la mer. Pour un bateau. Il ne vient pas. Elle allume quand même.' }, { si: ['festin'], texte: 'La petite est sur pied. Elle mange ! Chaque soir, elle allume six lanternes face à la mer. Pour un bateau. Il ne vient pas. Elle allume quand même.' }, { si: ['kimono', '!festin'], texte: 'La petite est malade, et ses lanternes font n\'importe quoi. Elle les allume chaque soir, face à la mer. Pour un bateau. Il ne vient pas. Elle allume quand même.' }, 'Moi, elles ne m\'écoutent pas : j\'en tourne une, les voisines changent d\'avis. Allumez les six, et je vous donne un nez. Un beau.'],
      rappel: ['Une mèche, ça parle à ses voisines : devant, derrière, à côté. Jamais en travers. Et quand on s\'est trompé, on retourne la même.'],
      merci: ['Les SIX. (Il les compte, deux fois.) Si un bateau passait maintenant, il saurait que quelqu\'un veille. ... Je crois que ce n\'est pas pour le bateau, qu\'elle fait ça. C\'est pour ne pas s\'arrêter.', 'Tenez. Un masque de tengu, bois de pin, trente couches de rouge. Clouez-le à la proue. Les tempêtes ont horreur qu\'on leur fasse les gros yeux.'],
      apres: ['Je fais des sabres le matin, et des poupées le soir. Les poupées, personne ne s\'est jamais battu avec.'],
      fete: ['On crie, au village. On crie de JOIE. J\'avais oublié le bruit que ça fait. (Il baisse le masque.) J\'ai été autre chose que forgeron, autrefois. J\'ai laissé entrer un serpent. Je vous raconterai. Un jour.'],
    },
    quete: { nom: 'Six lanternes face à la mer', faire: 'Allume les six lanternes de pierre, près de la forge.', ou: 'lanterne1', retour: 'Va voir Hitetsu, le forgeron au long nez.', bilan: 'Un masque rouge, à la proue. Les tempêtes n\'aiment pas ça.' },
    scenes: {
      cascade: [{ dit: ['L\'eau tombe d\'un nuage. Des carpes grosses comme des barques la remontent à la nage. Tu as fait pareil ce matin, en te tenant à la queue de la plus grosse. Ton estomac est resté en bas.'] }],
      jonque: [{ dit: ['Une vieille jonque, le mât cassé. On n\'entre pas à Wano, et on n\'en sort pas. Celle-là a essayé. Quelqu\'un s\'en sert de cabane : il y a un bol, une couverture, et un dessin de ninja.'] }],
      tas_epees: [{ dit: ['Des lames fines comme des cheveux. Une étiquette, sur chacune, d\'une grosse écriture : « PAS POUR LES ENFANTS. » En dessous, une petite écriture : « même les ninjas ? » Et la grosse : « SURTOUT les ninjas. »'] }],
    },
    arrivee: ['Tu as remonté une cascade, dans le mauvais sens, tiré par une carpe. Il y a du sable, des bambous, et un grand portail rouge. Au loin, un chien aboie. Un TRÈS gros chien.'],
    titre: 'Les deux fléaux', but: 'Bats King et Queen. Ils tiennent le port, et la flotte attend.', fin: 'King est tombé sans un mot. Queen a demandé un rappel. Personne n\'a applaudi.', mot: 'La vieille du thé m\'a servi sans me demander d\'où je venais. J\'ai voulu payer. Elle a dit : « Revenez. » C\'est tout ce qu\'elle dit à tout le monde. A.',
  };

  return [quilles];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE11;
