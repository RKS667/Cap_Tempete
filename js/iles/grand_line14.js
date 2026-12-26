// Elbaf : le monde d'en bas, au pied d'un arbre plus haut que les nuages. De la neige, des os de betes, des pas de geants. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE14 = (function () {
  'use strict';
  const decor = (cle, modele, x, y, l, p, plus) => ({ cle, genre: 'chose', fige: true, decor: true, modele, x, y, l, p, invite: '', ...plus }), vif = { fige: false };
  const PAS = [[28, 24], [31, 21], [34, 19]];

  // --- une cote toute en racines, et l'arbre au milieu ---------------------------------------------------------------------------------
  const col = {
    id: 'col', nom: 'Elbaf', sous: 'Tout est trop grand, sauf toi', biome: 'neige', semis: 'givre_elb', taille: [46, 36], graine: 48, texte: 'Le pays des géants. Un arbre plus haut que les nuages, trois mondes l\'un sur l\'autre, et personne pour baisser la voix.',
    teintes: {
      sols: { nu: ['neige', ['#a4bcd4', '#c8dcec', '#e4f0f8', '#ffffff']], herbe: ['herbe', ['#3c5c44', '#547c54', '#7ca06c', '#acc88c', '#d8e8b8']], terre: ['terre', ['#4c3c34', '#6c5848', '#907860', '#b8a088']], dalle: ['dalle', ['#5c6470', '#7c8490', '#a0a8b0', '#ccd4d8']], crete: ['roche', ['#4c505c', '#6c727e', '#949aa4', '#c4ccd4']] },
      soleil: ['#ffe8c4', 2.8, [-5, 8, 4]], ciel: ['#d4e4f4', '#6c7c94', 1.6], voute: ['#3c78b8', '#7cb0d8', '#c4dcec', '#fff4e0'], loin: '#a4bcd0', brume: ['#ccdcec', 32, 74], eau: ['#1c5078', '#2c7ca4', '#6cb4cc', '#ffffff'], bord: '#ffffff', air: ['#ffffff', 'neige', 46],
    },
    traits: [
      ['forme', '.', 21, 31, 18, 28.5, 14, 32, 8, 31, 12, 27.6, 5, 26.6, 1, 22, 3, 17, 7, 14, 2, 11, 6, 4, 11, 9, 15, 6, 17, 2, 29, 2, 31, 6, 34, 9, 38, 3, 44, 7, 40, 13, 45, 18, 41, 22, 44, 29, 37, 26, 33, 32, 27, 31], ['quai', 22, 30, 3, 4], ['terre', 23, 9, 11, 3, 0.2], ['pre', 12, 18, 3, 2.4], ['pre', 33, 23, 4, 2.4], ['pre', 20, 15, 3, 2],
      ['boite', 15, 3, 16, 1, '^'], ['boite', 13, 4, 3, 3, '^'], ['boite', 30, 4, 3, 2, '^'], ['enclos', 36, 6, 5, 4, 38], ['sentier', 23, 30, 23, 10], ['sentier', 23, 17, 9, 14], ['sentier', 23, 23, 38, 16], ['sentier', 23, 12, 32, 11], ['rocaille', 6, 26, 2, 1.4], ['rocaille', 41, 24, 2, 1.4],
      ['bois', 8, 9, 2.6, 2, 0.4], ['bois', 14, 23, 2, 1.4, 0.36], ['bois', 36, 11, 1.6, 1.2, 0.36], ['bois', 28, 27, 2, 1.2, 0.34], ['bois', 5, 20, 1.6, 1.4, 0.36],
    ],
    poses: { D: [23, 33], F: [20, 27], C: [[38, 7], [6, 10]], S: [38, 9], X: [41, 20], J: [27, 16], a: [18, 24] },
    choses: [
      decor('arbre', 'arbre_elb', 16, 4, 14, 4, { decor: false, invite: 'Lever la tête' }), decor('drakkar', 'navire_elb', 8, 24, 8, 3, { decor: false, invite: 'Regarder le navire' }), { cle: 'empreinte', genre: 'chose', modele: 'empreinte_elb', x: 25, y: 26, l: 2, plat: true, fige: true, invite: 'Regarder le trou dans la neige' },
      ...PAS.map(([x, y], i) => decor('pas_' + i, 'empreinte_elb', x, y, 2, 1, { plat: true })), decor('brique_a', 'brique_elb', 30, 25, 2, 1, { teinte: 0 }), decor('brique_b', 'brique_elb', 34, 16, 2, 1, { teinte: 1 }), decor('os', 'os_elb', 13, 11, 4, 1, { decor: false, invite: 'Regarder les os' }), decor('borne_a', 'borne_elb', 21, 20, 1, 1, vif), decor('borne_b', 'borne_elb', 25, 13, 1, 1, { teinte: 1, ...vif }),
      decor('force_rouge', 'force_rouge', 36, 29, 8, 3, { si: ['recit:col/depart'], ...vif }),
    ],
    gens: { chasseuse: { nom: 'Une chasseuse, haute comme un mât', id: 'v_elb_chasseuse', ou: [17, 20], sens: 1 } },
    epreuve: { genre: 'gibier', nom: 'Flocon', bete: 'b_mouton_elb', vole: false, allure: 9, prises: 3, peur: 4.6, perchoirs: [[11, 21], [35, 25], [12, 14], [29, 14], [40, 17], [20, 13]], consigne: 'Approche de Flocon en marchant', fuite: 'Tu as couru. Trois navires de laine se sont enfuis en faisant trembler le pays. Approche en marchant.', son: 'recrue', bravo: 'Tu poses la main sur sa laine. Ton bras disparaît jusqu\'à l\'épaule. Flocon tremble, puis il souffle, puis il s\'assoit. Sur ton ombre, heureusement.', puis: [{ gain: { ecus: 380, xp: 360 } }] },
    hote: {
      cle: 'chasseuse',
      salut: ['BOUGE PAS. (Un doigt gros comme ta jambe se plante dans la neige, juste devant toi.) ... Ah. Pardon. Je t\'avais pris pour un lièvre. Tu as failli devenir un bonnet.', 'Je cherche Flocon. Mon mouton. Il pèse comme trois navires, et il a peur de TOUT. Du vent. De la neige. De moi. Toi, tu es minuscule. Approche en marchant : il ne te verra même pas avoir l\'air gentil, il le sentira.'],
      rappel: ['Il se cache derrière un sapin. Enfin, il CROIT qu\'il est derrière le sapin. Marche doucement. Il entend tomber la neige, et ça lui fait déjà peur.'],
      merci: ['FLOCON ! (Elle le serre contre elle. Tous les arbres perdent leur neige.) Il t\'a laissé approcher ? TOI ? Moi, la première fois, il s\'est évanoui. Sur la maison.', 'Tiens. Un peu de sa laine. « Un peu », pour nous. Avec ça, tu fais une voile, ou un village. Et si quelqu\'un te marche dessus, par ici, dis-le-moi. Ce sera sûrement moi.'],
      apres: ['Il dort contre mon sac. Ne crie pas. ... Je SAIS que c\'est moi qui crie.'],
      fete: ['J\'ai grimpé tout l\'arbre en courant, cette nuit. Mon petit frère tombait. Et un dragon a ouvert ses ailes DESSOUS. (Elle se mouche. Une congère s\'écroule.) Flocon n\'a pas eu peur du dragon. Il a eu peur que je pleure.'],
    },
    quete: { nom: 'Flocon a peur de tout', faire: 'Approche trois fois de Flocon, le mouton géant. En marchant.', ou: 'chasseuse', retour: 'Va dire à la chasseuse que Flocon est rassuré.', bilan: 'Flocon a dormi dehors toute une nuit. Une seule, mais entière.' },
    scenes: {
      arbre: [{ si: ['ile:col'], dit: ['Tu lèves la tête. Tu sais, maintenant, ce qu\'il y a derrière les petites lumières : une école, une cloche, trop de soupe. D\'en bas, on dirait toujours des étoiles.'] }, { dit: ['Tu lèves la tête. Encore. Encore un peu. Il y a des fenêtres allumées, dans le tronc. Si haut que tu les prenais pour des étoiles.'] }],
      drakkar: [
        { si: ['chef:dorry'], dit: ['Le navire que tu partages avec Broggy, tiré sur la neige comme une barque de pêche. Il est monté sans t\'attendre : il avait soif. Dans la soute, il y a cent ans de miettes. La moitié sont à toi.'] },
        { si: ['chef:broggy'], dit: ['Le navire que tu partages avec Dorry, tiré sur la neige comme une barque de pêche. Il est monté sans t\'attendre : il avait soif. Dans la soute, il y a cent ans de miettes. La moitié sont à toi.'] },
        { dit: ['Le navire de Dorry et Broggy, tiré sur la neige comme une barque de pêche. Ils sont montés sans t\'attendre : ils avaient soif. Dans la soute, il y a cent ans de miettes.'] },
      ],
      os: [{ dit: ['Les os d\'un lapin. C\'est écrit sur une petite pancarte. Tu relis la pancarte. Tu regardes les cornes. Tu regardes les bois, autour.'] }],
    },
    arrivee: ['Deux jours de mer derrière deux géants qui chantent. Ce que tu prenais pour une montagne a des feuilles. Ce que tu prenais pour des nuages est accroché aux branches.'],
    titre: 'La voix dans sa bouche', but: 'Bats Gunko. Quelqu\'un d\'autre se bat avec ses mains, depuis très loin.', fin: 'Ses deux yeux redeviennent les siens. Elle demande où elle est, et qui chantait. La voix, elle, est repartie. Elle n\'a pas dit adieu. Elle a dit : bientôt.', mot: 'Un géant m\'a soulevé pour que je voie plus loin. J\'ai vu la suite. Il n\'y avait encore personne dessus. Alors j\'ai posé ma lampe ici, allumée, et je suis rentré. C\'est pour le suivant. C\'est pour toi. A.',
  };

  return [col];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE14;
