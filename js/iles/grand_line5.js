// Grand Line, fin de la premiere moitie : Thriller Bark, l'ile qui est un navire, et l'archipel Sabaody. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE5 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus });

  // --- un navire grand comme une ile, dans un brouillard qui ne se leve jamais ---------------------------------------------
  const brumes = {
    id: 'brumes', nom: 'Thriller Bark', sous: 'Le plus grand navire du monde. Il ferme la bouche derrière toi', biome: 'jungle', semis: 'macabre', taille: [42, 32], graine: 17, texte: 'Une île sur un bateau, dans un brouillard qui ne se lève pas. Ceux qui en sortent n\'ont plus d\'ombre.',
    teintes: {
      sols: { nu: ['terre', ['#4c4656', '#665e6e', '#827888', '#a498a6']], herbe: ['herbe', ['#2c3c40', '#3e5450', '#567064', '#789080', '#a4b49c']], terre: ['terre', ['#564a50', '#706068', '#8c7a80', '#ac989a']], dalle: ['dalle', ['#50505e', '#6a6a78', '#888894', '#acaab0']], crete: ['roche', ['#2e2c3c', '#444254', '#605c70', '#827c90']] },
      soleil: ['#c8d0f0', 1.9, [-4, 8, 3]], ciel: ['#8c94b4', '#3c3848', 1.6], voute: ['#2c2c48', '#4c4c6c', '#787890', '#a8a4b0'], loin: '#787c94', brume: ['#8c90a8', 12, 30], brouillard: ['#9ca0b4', 0.74], eau: ['#1c2c48', '#304868', '#5c7890', '#b0c0c8'], bord: '#c0c8d0', air: ['#d8dcf0', 'poussiere', 70],
    },
    traits: [
      ['terre', 21, 14.6, 18.6, 12, 0.3], ['mont', 21, 2.4, 17, 2.4], ['boite', 18, 5, 7, 4, '_'], ['pre', 21, 16, 16, 8], ['quai', 20, 25, 3, 5], ['sentier', 21, 25, 21, 8], ['sentier', 21, 18, 9, 18, 9, 14], ['sentier', 21, 18, 33, 18, 33, 14], ['sentier', 21, 22, 30, 22],
      ['enclos', 5, 8, 6, 5, 8], ['bois', 12, 12, 7, 6, 0.24], ['bois', 30, 11, 7, 5, 0.24], ['bois', 11, 21, 6, 3, 0.2], ['bois', 33, 21, 5, 3, 0.18], ['rocaille', 21, 15, 17, 10, 0.03],
    ],
    poses: { D: [21, 30], F: [25, 24], C: [[7, 10], [36, 17]], R: [8, 12], X: [13, 21], J: [27, 8], a: [28, 19] },
    choses: [
      jeu('tombe1', 'tombe_ronfle', 9, 17, 'Coller l\'oreille à la tombe', { teinte: 0 }), jeu('tombe2', 'tombe_ronfle', 32, 13, 'Coller l\'oreille à la tombe', { teinte: 1 }), jeu('tombe3', 'tombe_ronfle', 14, 9, 'Coller l\'oreille à la tombe', { teinte: 2 }),
      { cle: 'tombe_vide1', genre: 'chose', modele: 'tombe_ronfle', scene: 'tombe_vide', x: 17, y: 14, teinte: 1, invite: 'Coller l\'oreille à la tombe' }, { cle: 'tombe_vide2', genre: 'chose', modele: 'tombe_ronfle', scene: 'tombe_vide', x: 27, y: 15, teinte: 0, invite: 'Coller l\'oreille à la tombe' }, { cle: 'tombe_vide3', genre: 'chose', modele: 'tombe_ronfle', scene: 'tombe_vide', x: 35, y: 20, teinte: 2, invite: 'Coller l\'oreille à la tombe' },
      { cle: 'crocs_a', genre: 'chose', modele: 'crocs', x: 8, y: 28, l: 9, p: 2, plat: true, decor: true, invite: '' }, { cle: 'crocs_b', genre: 'chose', modele: 'crocs', x: 26, y: 28, l: 9, p: 2, plat: true, decor: true, teinte: 1, invite: '' },
    ],
    gens: { spoil: { nom: 'Spoil, un vieux sans ombre', id: 'v_spoil', ou: [17, 23], sens: 1 }, chien: { nom: 'Le chien de garde', id: 'b_cerbere' }, brook: { nom: 'Brook', id: 'brook' }, lola: { nom: 'Lola, capitaine pirate', id: 'v_lola' } },
    epreuve: { genre: 'brume', nom: 'Trois ronfleurs', cloches: ['tombe1', 'tombe2', 'tombe3'], ouie: 15, mots: ['« Rrr... pff... Hein ? C\'est l\'heure ? » Une main sort de terre, te fait signe, et rentre se coucher.', '« Rrr... pff... Encore cinq minutes, capitaine Lola... » Celui-là ronfle en souriant.'], bravo: 'Le troisième ronfle si fort que sa pierre tremble. Trois ronfleurs, trois vivants. Tu les bordes, et tu les marques d\'une croix.', puis: [{ gain: { ecus: 160, xp: 140 } }] },
    hote: {
      cle: 'spoil', salut: [{ si: ['!ile:brumes'], texte: 'N\'approche pas la lampe ! ... Pardon. La lumière, ça me brûle. Regarde par terre. Tu vois ? Je n\'ai plus d\'ombre. On me l\'a prise il y a trois ans.' }, { si: ['ile:brumes'], texte: 'N\'approche pas la lampe ! ... Ah, non. C\'est vrai. Je l\'ai retrouvée ce matin. Regarde : elle bouge quand je bouge. Mais les copains, dans les tombes, ne le savent PAS encore.' }, 'Le jour, on dort dans les tombes, à l\'abri. Trois de mes camarades sont là-dedans, quelque part. Mais les zombies y dorment AUSSI. Et je ne retrouve plus les bonnes.', 'Les zombies ne ronflent pas. Mes camarades, si. Colle ton oreille aux pierres, tu veux ? Et si une main sort... salue-la. On ne sait jamais.'],
      rappel: ['Écoute avant de marcher. Plus ça ronfle fort, plus tu es près. Si ça ne ronfle pas du tout, ne réveille personne. Surtout pas celui-là.'],
      merci: ['Tous les trois ! Et ils RONFLENT ! C\'est le plus beau bruit du monde, quand on a peur que quelqu\'un se soit arrêté.', 'Prends ma lanterne. Je ne peux plus l\'allumer, moi. Elle éclaire à travers n\'importe quel brouillard. Emmène-la voir le soleil.'],
      apres: ['Je voudrais marcher en plein jour. Une seule fois. Même si je dois y rester. Tu ne sais pas ce que c\'est, le soleil sur la figure. Tu le sais tellement que tu l\'as oublié.'],
      fete: ['(Il est debout, au bord du quai, les bras ouverts. Il pleure en riant. À ses pieds, il y a une ombre. La sienne.) Regarde ! Elle est toujours là ! Elle a grossi !'],
    },
    quete: { nom: 'Trois ronfleurs', faire: 'Dans le brouillard, retrouve à l\'oreille les trois camarades de Spoil, endormis dans des tombes.', retour: 'Dis à Spoil que ses camarades ronflent toujours.', bilan: 'Ils ronflaient. C\'était la meilleure des nouvelles.' },
    scenes: {
      tombe_vide: [{ si: ['ile:brumes'], titre: 'Une tombe', dit: ['Vide. La terre est retournée. Celui qui dormait là est rentré chez lui.'] }, { titre: 'Une tombe', dit: ['Aucun ronflement. Juste un petit grattement, dessous, très patient. Tu recules sur la pointe des pieds.'] }],
      chien: [
        { si: ['ile:brumes'], dit: ['(Il a trois têtes, et trois langues. Les trois sont dehors. La troisième tête est bien celle d\'un renard. Il voit que tu l\'as vu. Il est gêné.)'] },
        { si: ['chien_assis'], dit: ['(Il est assis. Il tremble de fierté. Personne ne lui avait jamais demandé.)'] },
        { signe: '!', dit: ['Grrr... GRRR... Grr ? (Trois gueules. Trois colliers. Deux chiens et un renard, cousus ensemble. Ils grognent chacun leur tour, bien rangés.)', { choeur: 'bark_chien', combien: 1 }], choix: [
          { nom: '« Assis. »', dit: ['(Les trois têtes se regardent. Les trois derrières... non. Le seul derrière se pose. La queue tape par terre. Il attendait ça depuis des années.)'], puis: [{ fait: 'chien_assis' }] },
          { nom: '« C\'est un renard, celui-là ? »', dit: ['(Il a l\'air si vexé qu\'il s\'assoit, se tourne contre le mur, et te laisse passer sans te regarder.)'], puis: [{ fait: 'chien_assis' }] }] },
      ],
    },
    arrivee: ['La bouche s\'est refermée derrière toi. Il n\'y a plus de mer : rien que du brouillard, des arbres morts, et quelque part, un chien qui aboie en trois voix.'],
    titre: 'Le numéro 900', but: 'Bats Gecko Moria et ses zombies avant le lever du soleil.', fin: 'L\'aube se lève sur Thriller Bark. Cent ombres rentrent chez elles.', mot: 'J\'ai oublié ma lampe une minute sur ce quai. Quand je suis revenu, il y avait une ombre assise à côté. Elle attendait quelqu\'un. Je la lui ai laissée. A.',
  };

  // --- soixante-dix-neuf arbres, pas de terre, et des bulles qui montent --------------------------------------------------
  const ambrelune = {
    id: 'ambrelune', nom: 'Archipel Sabaody', sous: 'Des arbres géants, et des bulles qui montent', biome: 'plage', semis: 'mangrove', taille: [42, 32], graine: 41, texte: 'Soixante-dix-neuf arbres géants, et des bulles qui montent. La moitié du chemin s\'arrête ici.',
    teintes: {
      sols: { nu: ['herbe', ['#5c9c4c', '#78b858', '#9ccc6c', '#c4e08c', '#e8f4b8']], herbe: ['herbe', ['#4c9450', '#68b058', '#90c86c', '#bce08c', '#e4f4b4']], terre: ['terre', ['#a88c64', '#c4a878', '#dcc490', '#f0e0b4']], dalle: ['dalle', ['#b4a890', '#ccc0a4', '#e0d6bc', '#f4eed8']], crete: ['roche', ['#7c6448', '#9c8058', '#bc9c70', '#dcc094']] },
      soleil: ['#fff4d8', 3.1, [-4, 9, 3]], ciel: ['#d8f0ff', '#94a878', 1.6], voute: ['#2c90d8', '#68b8ec', '#b4e0f8', '#f4fcff'], loin: '#a4d8ec', brume: ['#d4f0f4', 30, 66], eau: ['#1480a8', '#2ca8c4', '#78d4dc', '#f0ffff'], bord: '#e8fcfc', air: ['#f0fcff', 'poussiere', 90],
    },
    traits: [
      ['terre', 21, 14.6, 18.4, 11.4, 0.3], ['eau', 15.5, 3.6, 3, 3.4, 0.2], ['eau', 26.4, 3, 2.6, 2.6, 0.2], ['eau', 34, 24, 4.6, 3.4, 0.2], ['eau', 5, 22, 4.4, 3, 0.2], ['eau', 38.5, 9.6, 3, 2.4, 0.2], // les chenaux entre les bosquets
      ['quai', 20, 25, 4, 5], ['sentier', 21, 25, 21, 5], ['sentier', 21, 14, 35, 14], ['sentier', 21, 19, 12, 19], ['sentier', 21, 19, 29, 20], ['boite', 24, 16, 6, 4, '_'], ['pre', 12, 12, 4, 3], ['pre', 31, 19, 4, 2.4],
      ['enclos', 5, 13, 6, 5, 8], ['bois', 14, 9, 4, 2.4, 0.2], ['bois', 33, 21, 4, 2, 0.2], ['bois', 13, 23, 4, 1.6, 0.18],
    ],
    poses: { D: [21, 29], F: [25, 23], C: [[7, 15], [36, 17]], R: [8, 17], X: [11, 22], J: [24, 9], a: [16, 16] },
    choses: [
      jeu('tako_pate', 'tako_ustensile', 18, 12, 'Prendre le bol de pâte', { teinte: 0 }), jeu('tako_poulpe', 'tako_ustensile', 13, 20, 'Prendre le poulpe', { teinte: 1 }), jeu('tako_plaque', 'tako_ustensile', 31, 17, 'Retourner les boulettes', { teinte: 2 }), jeu('tako_sauce', 'tako_ustensile', 28, 11, 'Prendre la sauce', { teinte: 3 }),
      { cle: 'mangrove_a', genre: 'chose', modele: 'mangrove_geante', scene: 'mangrove', x: 7, y: 7, l: 5, p: 3, invite: 'Regarder l\'arbre' }, { cle: 'mangrove_b', genre: 'chose', modele: 'mangrove_geante', scene: 'mangrove', x: 28, y: 6, l: 5, p: 3, teinte: 1, invite: 'Regarder l\'arbre' }, { cle: 'stand', genre: 'chose', modele: 'stand_takoyaki', x: 26, y: 16, l: 3, p: 2, invite: 'Lire le menu' },
    ],
    meubles: [{ meuble: 'bulle_sol', x: 17, y: 8 }, { meuble: 'bulle_sol', x: 33, y: 12, teinte: 1 }, { meuble: 'bulle_sol', x: 10, y: 19, teinte: 2 }, { meuble: 'pancarte_bosquet', x: 23, y: 23, teinte: 41 }],
    gens: { pappag: { nom: 'Pappag, étoile de mer', id: 'b_pappag', ou: [25, 19], sens: -1 }, petit_curieux: { nom: 'Un gamin curieux', id: 'v_petit_curieux', ou: [17, 21], sens: 1 } },
    epreuve: { genre: 'ordre', nom: 'Huit bras, une recette', suite: ['tako_pate', 'tako_poulpe', 'tako_plaque', 'tako_sauce'], notes: { tako_pate: 0, tako_poulpe: 2, tako_plaque: 4, tako_sauce: 7 }, timbre: 'cloche', consigne: 'Suis la recette : ce qui coule, ce qui a des ventouses, ce qui tourne, ce qui brille.', bravo: 'Huit boulettes parfaites. Rondes, dorées, avec la sauce qui fait des fils. Une file se forme derrière toi. Elle fait le tour de l\'arbre.', puis: [{ gain: { ecus: 170, xp: 150 } }] },
    hote: {
      cle: 'pappag', salut: ['Halte-là ! Tu regardes Pappag, créateur de MODE ! ... Et aussi vendeur de takoyaki. Le matin. La mode, ça va, ça vient.', 'On a quarante clients. Quarante ! Huit bras n\'y suffisent plus. Il manque quelqu\'un pour UNE portion. Une seule. Les ingrédients sont éparpillés dans tout le bosquet.', 'Écoute bien la recette. D\'abord, ce qui COULE. Puis, ce qui a des VENTOUSES. Puis, ça TOURNE, sur le feu. Et à la fin, noir et BRILLANT. Si tu te trompes, on recommence, et on pleure.'],
      rappel: ['Ce qui coule. Ce qui a des ventouses. Ce qui tourne. Ce qui brille. ... Et ne me regarde pas comme ça. Je suis une ÉTOILE de mer. Je n\'ai pas de ventouses. Enfin, si. Mais non.'],
      merci: ['C\'est BON ! C\'est même DÉLICIEUX ! Je te signerais bien ton t-shirt, mais tu n\'as pas les moyens.', 'Prends ça à la place : une bulle de résine, une grosse. Tu l\'attaches au mât. Ça brille, ça flotte, et les recruteurs adorent. Tout le monde voudra monter chez toi.'],
      apres: ['Tu sais ce qui est dur, pour une étoile de mer ? Le marketing. Personne ne se méfie d\'une étoile. Mais personne ne lui achète de pantalon non plus.'], fete: ['Les bulles sont revenues à leur place, la musique aussi. C\'est ça, Sabaody : le lendemain, on fait comme si.'],
    },
    quete: { nom: 'Huit bras, une recette', faire: 'Suis la recette de Pappag, dans l\'ordre, avec les quatre ustensiles du bosquet.', ou: 'tako_pate', retour: 'Rapporte la portion à Pappag, près du stand.', bilan: 'Huit boulettes, une file d\'attente, et une étoile de mer très fière.' },
    scenes: {},
    arrivee: ['Des arbres hauts comme des montagnes, les pieds dans la mer. Du sol, des bulles montent sans arrêt, grosses comme des barriques. Quelqu\'un passe au-dessus de toi, assis dans l\'une d\'elles. Il lit le journal.'],
    titre: 'La lumière', but: 'Tiens tête à l\'amiral Kizaru, le temps que quelqu\'un arrive.', fin: 'Tu es encore debout. C\'est déjà beaucoup, contre la lumière.', mot: 'La lampe du bosquet 27 s\'est éteinte trois jours durant. Je n\'ai trouvé personne à qui le dire. Il n\'y avait plus personne. A.',
  };

  return [brumes, ambrelune];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE5;
