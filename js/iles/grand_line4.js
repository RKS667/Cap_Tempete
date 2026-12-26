// Grand Line, suite : Water Seven et ses canaux. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE4 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });
  const EAU7 = { eau: ['#0c4c8c', '#2478c0', '#74bce8', '#f0fcff'], bord: '#dcecf4' };

  // --- une ville-fontaine, des canaux en guise de rues, et des taureaux d'eau en guise de voitures -----------------------
  /** Les ponts-levis : a et b montent du quai sud, c et f relient les deux rives, d et e menent au quai du nord. */
  const PONTS = { a: [[13, 21], [13, 22]], b: [[29, 21], [29, 22]], c: [[21, 19, 'est'], [22, 19, 'est']], d: [[11, 16], [11, 17]], e: [[31, 16], [31, 17]], f: [[21, 14, 'est'], [22, 14, 'est']] };
  const serre = {
    id: 'serre', nom: 'Water Seven', sous: 'La ville de l\'eau. On y construit des navires, et on y enterre des secrets', biome: 'plage', semis: 'lagune', taille: [44, 32], graine: 27, texte: 'Une fontaine grande comme une montagne, avec une ville dessus. Les meilleurs charpentiers du monde y vivent.',
    teintes: { ...EAU7, sols: { nu: ['dalle', ['#b89c84', '#d0b69c', '#e6d0b6', '#f8e8d0']], herbe: ['herbe', ['#3c7c54', '#549c60', '#7cbc70', '#acd88c', '#dcf0b4']], terre: ['dalle', ['#a4907c', '#bca894', '#d4c2ac', '#ecdcc6']], dalle: ['dalle', ['#a8b4bc', '#c0cad0', '#d8e0e2', '#f0f4f2']], crete: ['roche', ['#94a0a8', '#b0bcc2', '#ccd6d8', '#ecf0ee']] }, soleil: ['#fff2d4', 3, [-4, 9, 3]], ciel: ['#d4ecff', '#8c94a0', 1.6], voute: ['#1c6cc4', '#4ca0e0', '#a0d4f4', '#f0f8ff'], brume: ['#d0e8f4', 30, 66], loin: '#a8d4ec', air: ['#ffffff', 'poussiere', 40] },
    traits: [
      ['terre', 22, 15, 20.4, 13, 0.2], ['boite', 14, 1, 15, 5], ['boite', 3, 8, 38, 4, '_'], ['boite', 8, 23, 27, 4, '_'], ['boite', 9, 12, 25, 11, '~'], ['boite', 10, 14, 11, 2, '_'], ['boite', 23, 14, 10, 2, '_'], ['boite', 10, 18, 11, 3, '_'], ['boite', 23, 18, 10, 3, '_'], ['boite', 4, 12, 4, 14, '_'], ['boite', 35, 12, 5, 14, '_'], ['quai', 20, 26, 4, 4],
      ['enclos', 36, 19, 5, 5, 38], ['pre', 6, 24, 1.6, 1.4],
    ],
    poses: { D: [21, 30], F: [31, 25], C: [[38, 21], [32, 14]], R: [38, 23], X: [5, 25], J: [26, 10], a: [16, 25] },
    choses: [
      jeu('vanne1', 'jeu_vanne', 17, 24, 'Tourner la vanne', { teinte: '#c2352a' }), jeu('vanne2', 'jeu_vanne', 15, 19, 'Tourner la vanne', { teinte: '#2f7fb0' }), jeu('vanne3', 'jeu_vanne', 26, 19, 'Tourner la vanne', { teinte: '#e0a02c' }), jeu('vanne4', 'jeu_vanne', 26, 14, 'Tourner la vanne', { teinte: '#5d9a4a' }), jeu('petit_yagara', 'yagara_coince', 14, 14, 'Détacher le petit Yagara'),
      ...Object.entries(PONTS).flatMap(([groupe, l]) => l.map(([x, y, sens], i) => ({ cle: 'pont_' + groupe + i, genre: 'chose', modele: 'jeu_travee', x, y, jeu: 'travee', groupe, invite: 'Regarder le pont', ...(sens ? { sens } : {}) }))),
    ],
    meubles: [{ meuble: 'lampadaire', x: 8, y: 23 }, { meuble: 'lampadaire', x: 34, y: 23 }, { meuble: 'lampadaire', x: 14, y: 11 }, { meuble: 'lampadaire', x: 30, y: 11 }, { meuble: 'plante', x: 10, y: 11 }, { meuble: 'plante', x: 34, y: 11 }, { meuble: 'barque', x: 24, y: 17, plat: true }, { meuble: 'barque', x: 17, y: 12, plat: true }],
    gens: { loueur: { nom: 'Loueur de Yagara', id: 'v_loueur', ou: [20, 24], sens: 1 }, yagara: { nom: 'Yagara', id: 'b_yagara', ou: [24, 24], sens: -1 }, mousse_quai: { nom: 'Un gamin du port', id: 'v_mousse_quai', ou: [27, 25], sens: -1 } },
    epreuve: { genre: 'ponts', nom: 'Le petit Yagara', leviers: { vanne1: ['b', 'f'], vanne2: ['c', 'e'], vanne3: ['b', 'e'], vanne4: ['a', 'd'] }, ouverts: ['d', 'f'], but: 'petit_yagara', son: 'parade', consigne: 'Ouvre les ponts jusqu\'au petit Yagara', bravo: 'La corde cède. Le petit Yagara te regarde, te lèche la figure de bas en haut, et file rejoindre sa mère en faisant trois tonneaux.', puis: [{ gain: { ecus: 130, planches: 5 } }] },
    hote: {
      cle: 'loueur', salut: ['Bienvenue à Water Seven ! Ici, on ne marche pas : on loue un Yagara. C\'est un taureau d\'eau. C\'est doux, c\'est rapide, et ça mange tes courses.', 'Mon petit dernier s\'est pris dans une corde, sur le quai du nord. Et les ponts-levis sont tous mélangés : une vanne en ouvre un, elle en ferme un autre.', 'Regarde sa mère. Elle ne prend plus un seul client. Si tu trouves le bon ordre, je te donne une chose que je garde depuis longtemps.'],
      rappel: ['Chaque vanne fait bouger deux ponts à la fois. Regarde bien lesquels avant de courir. Et si tu te retrouves de l\'autre côté, il y a des vannes là-bas aussi.'],
      merci: ['Tu l\'entends ? « Nii ! Nii ! » Ça veut dire « maman » et « j\'ai faim ». C\'est le même mot, chez eux.', 'Tiens. Une fontaine de pont. L\'eau y tourne toute seule, toujours fraîche. Un équipage qui boit frais guérit plus vite. C\'est l\'eau de la ville qui veut ça.'],
      apres: ['La ville s\'enfonce, tu sais. Un peu chaque année. Alors on bâtit au-dessus. Sous tes pieds, il y a la rue de mon grand-père. Et dessous, celle du sien.'], fete: ['La vague a pris trois rues, cette année. On les refera plus haut. Les Yagara, eux, ont trouvé ça très amusant.'],
    },
    quete: { nom: 'Le petit Yagara', faire: 'Tourne les vannes, baisse les bons ponts, et rejoins le petit Yagara au nord des canaux.', ou: 'vanne1', retour: 'Dis au loueur que le petit est libre.', bilan: 'Un petit Yagara de moins sur une corde, une mère de plus au travail.' },
    scenes: {
      yagara: [{ si: ['epreuve'], dit: ['Nii ! Nii ! (Elle pose sa grosse tête sur ton épaule. C\'est lourd, et c\'est mouillé. C\'est un merci.)'] }, { dit: ['Nii... (Elle regarde vers le nord des canaux. Elle ne mange plus. Même pas tes courses.)'] }],
      mousse_quai: [
        { si: ['ile:citadelle'], dit: ['C\'est TOI ? C\'est toi qui as fait la guerre au monde entier ? Signe-moi mon poisson ! Vite, avant qu\'il sente !'] }, { si: ['matin', '!ile:serre', 'chef:iceburg'], dit: ['Va-t\'en ! Monsieur Iceburg, il n\'a pas de pirates, lui ! Tu es un FAUX ! (Il te jette un poisson. Il vise très bien.)'] }, { si: ['matin', '!ile:serre'], dit: ['Va-t\'en ! Je sais qui tu es ! Tu as fait du mal à monsieur Iceburg ! (Il te jette un poisson. Il vise très bien.)'] },
        { si: ['depart'], dit: ['Ils sont partis dans la vague ! DANS la vague ! Alors tout le quartier allume des lampions sur les canaux. Pour qu\'ils retrouvent la ville en rentrant.'] },
        { dit: ['Quand je serai grand, je serai charpentier au chantier n°1. Ils ont battu des PIRATES à coups de marteau. Et le soir, ils construisent leurs bateaux. Aux mêmes pirates !'] },
      ],
    },
    arrivee: ['Une montagne d\'eau, avec une ville posée dessus. Des centaines de jets retombent de rue en rue. Partout, des coups de marteau. On dirait un cœur.'],
    titre: 'Les hommes en noir', but: 'Tiens tête au CP9, au chantier n°1.', fin: 'Ils sont partis avec ce qu\'ils voulaient. Tu sais maintenant où aller le reprendre.', mot: 'Un tiroir ne ferme plus depuis dimanche. Quelqu\'un l\'a fouillé, puis l\'a rangé mieux que moi. Ça, ce n\'est pas un voleur. A.',
  };

  // --- une ile du Gouvernement, au-dessus d'un trou ou la mer tombe. Il n'y fait jamais nuit ------------------------------
  const COUR = [28, 15], MURETS = [[2, 1], [4, 1], [1, 4], [5, 4], [0, 5], [6, 5]], BOULETS = [[4, 4], [3, 3], [4, 5]], GOULOTTES = [2, 3, 4]; // la cour fait 7 cases sur 7 ; tout est compte depuis son coin
  const dans = ([x, y]) => [COUR[0] + x, COUR[1] + y];
  const citadelle = {
    id: 'citadelle', nom: 'Enies Lobby', sous: 'L\'île où il ne fait jamais nuit. On y juge vite', biome: 'ruines', semis: 'rempart', taille: [44, 33], graine: 71, texte: 'Une île au-dessus d\'un trou où la mer tombe. Dix mille gardes, une porte de fer, et deux de tes amis.',
    teintes: { eau: ['#1c5890', '#2c7cb8', '#5cb0dc', '#e8f8ff'], bord: '#ffffff', loin: '#a8d0e8', sols: { nu: ['dalle', ['#b4b0a4', '#ccc8ba', '#e2ded0', '#f6f2e6']], herbe: ['herbe', ['#4c7c44', '#649850', '#8cb868', '#b8d488', '#e0f0ac']], terre: ['dalle', ['#9c9c9c', '#b6b6b4', '#cececa', '#e8e8e2']], dalle: ['dalle', ['#a8a8ac', '#c0c0c2', '#d8d8d8', '#f0f0ee']], crete: ['roche', ['#8c8c90', '#a8a8aa', '#c6c6c4', '#e6e6e0']] }, soleil: ['#fff6dc', 3.1, [-4, 9, 3]], ciel: ['#dcecfa', '#a09c94', 1.6], voute: ['#2c84d8', '#64b0ec', '#b4dcf6', '#f4faff'], brume: ['#dcecf4', 28, 62], air: ['#ffffff', 'poussiere', 40] },
    traits: [
      ['terre', 22, 17, 20, 11, 0.15], ['boite', 4, 9, 36, 18, '_'], ['boite', 3, 4, 38, 4, '^'], ['boite', 17, 4, 9, 5, '_'], ['boite', COUR[0] - 1, COUR[1] - 1, 9, 9, '#'], ['boite', ...COUR, 7, 7, '_'], ...[[3, 7], [-1, 4], [7, 4]].map((p) => ['boite', ...dans(p), 1, 1, '_']), ...MURETS.map((p) => ['boite', ...dans(p), 1, 1, '#']),
      ['quai', 20, 27, 4, 4], ['sentier', 21, 27, 21, 10], ['enclos', 4, 11, 6, 5, 7], ['pre', 12, 12, 2, 1.4], ['pre', 37, 11, 1.6, 1],
    ],
    poses: { D: [21, 31], F: [25, 24], C: [[6, 13], [37, 25]], R: [7, 15], X: [5, 25], J: [14, 14], a: [13, 18] },
    choses: [jeu('levier', 'jeu_levier', ...dans([6, -1]), 'Rappeler les boulets', { teinte: '#f5c04a' }), ...BOULETS.map((p, i) => jeu('boulet' + (i + 1), 'jeu_boulet', ...dans(p), 'Pousser le boulet', { jeu: 'caisse', teinte: i }))],
    meubles: [{ meuble: 'lampadaire', x: 18, y: 25 }, { meuble: 'lampadaire', x: 25, y: 26 }, { meuble: 'canon', x: 15, y: 10 }, { meuble: 'canon', x: 27, y: 10 }, { meuble: 'caisses', x: 11, y: 20 }],
    gens: { artilleur: { nom: 'Artilleur de la Franky Family', id: 'v_kiwi', ou: [25, 20], sens: 1 }, oimo: { nom: 'Oimo, géant', id: 'v_oimo' }, kashii: { nom: 'Kashii, géant', id: 'v_kashii' }, kokoro: { nom: 'Kokoro', id: 'v_kokoro' }, chimney: { nom: 'Chimney', id: 'v_chimney' }, gonbe: { nom: 'Gonbe', id: 'b_gonbe' } },
    epreuve: { genre: 'caisses', nom: 'Trois boulets pour la justice', cibles: GOULOTTES.map((x) => dans([x, 0])), limite: [...COUR, 7, 7], remise: 'levier', son: 'enclume', consigne: 'Roule les trois boulets dans les goulottes, au fond de la cour.', bravo: 'Le troisième boulet disparaît dans sa goulotte. On l\'entend rouler, rouler, rouler. Puis trois énormes BOUM, et un silence. « ... C\'était leur cantine », dit quelqu\'un.', puis: [{ gain: { ecus: 160, planches: 6 } }] },
    hote: {
      cle: 'artilleur', salut: ['Kiwi, artilleuse ! On a pris leur batterie ! Des canons ÉNORMES, qui se chargent tout seuls : on pousse les boulets dans les goulottes, au fond de la cour, et boum !', 'Seulement, les gardes ont tout mélangé avant de filer. Il y a des murets partout, et les boulets, ça se POUSSE, ça ne se tire pas. Ma sœur en a coincé trois.', 'Si tu les remets dans les goulottes, je te donne un morceau du Rocketman. Il en est tombé plein.'],
      rappel: ['Trois boulets, trois goulottes, au fond. Si tu en coinces un, tire le levier jaune : ils reviennent tous. Ne demande pas comment. C\'est la seule chose bien faite, ici.'],
      merci: ['TROIS COUPS AU BUT ! Tu as vu ça ? Ils courent dans tous les sens ! Ils courent même les uns dans les AUTRES !', 'Tiens. C\'est une plaque du Rocketman. Elle a traversé une vague de cent mètres, puis un mur. Je crois que plus rien ne lui fait peur.'],
      apres: ['Franky, c\'est notre grand frère. Il nous a ramassées dans la rue, Mozu et moi : « Vous avez faim ? Vous savez taper ? Venez. » On a su taper après. La soupe, c\'était tout de suite.'], fete: ['Le grand frère prend la mer, hein ? ... On fait semblant de ne pas savoir. Lui aussi. On est une famille très discrète.'],
    },
    quete: { nom: 'Trois boulets pour la justice', faire: 'Dans la cour, à l\'est, pousse les trois boulets jusqu\'aux goulottes du fond. Le levier jaune les remet en place.', ou: 'boulet2', retour: 'Reparle à Kiwi, devant la cour.', bilan: 'Trois coups au but. La cantine ne sert plus.' },
    scenes: {},
    arrivee: ['Il est minuit, et il fait grand jour. La mer tombe tout autour de l\'île, dans un trou sans fond. Derrière toi, le train fume, planté dans leur mur.'],
    titre: 'Le pont de l\'Hésitation', but: 'Bats Spandam et ses gardes, puis Rob Lucci.', fin: 'Il est tombé. Personne n\'ose le croire. Même pas lui.', mot: 'La lampe de la cour ne s\'éteint pas, puisqu\'il ne fait jamais nuit. Je l\'ai soufflée quand même. On m\'a condamné à la rallumer. A.',
  };

  return [serre, citadelle];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE4;
