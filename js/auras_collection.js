// Les auras de la collection : vingt-sept de plus que les neuf premieres (auras_villes.js, qui les peint), trois par grande ville. Ici, rien que leurs dessins, leurs couleurs et le cercle de chacune. Globale AURAS_COLLECTION.
// Memes regles que les autres : de petites choses qui volent, un cercle fin qui tient dans sa case, jamais de grande forme derriere lui.
var AURAS_COLLECTION = (function () {
  'use strict';

  const TOUR = Math.PI * 2, TRAIT = 190, VOILE = 46, un = (x) => ((x % 1) + 1) % 1;
  // --- ce qui vole : un signe par point, le rang de sa couleur ; « . » : rien. { images, fois } : un dessin qui bouge, et combien de fois par boucle ------------
  const bouger = (images, fois = 2) => ({ images, fois }), tourner = (g) => [...g[0]].map((_, x) => g.map((l) => l[x]).reverse().join('')), teindre = (g, de, vers) => g.map((l) => l.split(de).join(vers));
  const tournoyer = (g, fois) => { const a = tourner(g), b = tourner(a); return bouger([g, a, b, tourner(b)], fois); };
  const POINT = ['12', '23'], PERLE = ['.12.', '1223', '2233', '.33.'], MINCE = Array(7).fill('11');
  const PIECE = ['.2222.', '211223', '212233', '212233', '222233', '.3333.'], BIAIS = ['.22.', '2123', '2123', '2123', '2223', '.33.'], TRANCHE = ['22', '13', '13', '13', '13', '33'];
  const AFFICHE = ['1111111', '1333331', '1222221', '1233321', '1233321', '1222221', '1344431', '1111111'], AFFICHE_PLI = ['.1111', '13331', '12221', '13321', '13321', '12221', '1441.', '1111.'];
  const NUAGE = ['...111..', '.111122.', '11111222', '.1122233', '..2333..'], VOLUTE = ['..11..', '.1112.', '111122', '.1223.', '..33..'], BOUFFEE = ['.11.', '1123', '.23.'];
  const SCARABEE = ['..4.4..', '..333..', '.32123.', '.32123.', '.32123.', '..333..'], SCARABEE_VOLE = ['1..4.4..1', '11.333.11', '.1132311.', '..32123..', '..32123..', '...333...'];
  const LUNE = ['..222.', '.221..', '221...', '221...', '.221..', '..222.'], ETOILE = ['..1..', '..1..', '11211', '..1..', '..1..'], ETINCELLE = ['.1.', '121', '.1.'];
  const PLUME = ['.....22', '...2212', '..22122', '.221223', '.21223.', '21333..', '4......'], DUVET = ['...222..', '.2221122', '22112233', '21223333', '4333....'];
  const ROUAGE = ['.2.22.2.', '21111122', '.21..23.', '221..232', '221..232', '.22..33.', '22222333', '.3.33.3.'], ECROU = ['.445.', '44.56', '4...6', '45.56', '.566.'];
  const BATEAU = ['.....1.....', '....113....', '...11133...', '1..11133..3', '11111133333', '.111222333.', '..1222233..'];
  const MASQUE = ['.11111.', '1111112', '1331332', '1111112', '1121112', '.14442.', '..222..'], LOUP = ['5.....5', '5555555', '5335335', '.55.55.'];
  const LUEUR = ['..2..', '.212.', '21112', '.212.', '..2..'], LUEUR_BASSE = ['.3.', '323', '.3.'];
  const CROCHE = ['...11.', '...1.1', '...1.1', '...1..', '...1..', '.111..', '1111..', '.11...'], DOUBLE = ['..22222', '..2...2', '..2...2', '..2...2', '.22..22', '222.222', '.2...2.'], NOIRE = ['...3', '...3', '...3', '...3', '.333', '3333', '.33.'];
  const BALLON = ['.222.', '21222', '22222', '22222', '.222.', '..2..', '..5..', '.5...', '..5..'];
  const MEDUSE = ['..222..', '.21122.', '2112223', '2222233', '.3.3.3.', '.3.3.3.', '3.3.3..'], MEDUSE_LARGE = ['.22222.', '2112223', '2222233', '.3.3.3.', '..3.3.3', '.3.3.3.'];
  const COQUILLE = ['..12121..', '.1212121.', '121212121', '121212121', '.1212121.', '..32123..', '...333...'], ETOILE_DE_MER = ['...4...', '...4...', '4444444', '.44544.', '..444..', '.44.44.', '44...44'];
  const HIPPOCAMPE = ['..222.', '.23222', '222.22', '2..222', '..1222', '..1122', '..222.', '...22.', '.2.22.', '..22..'];
  const ROSE = ['..222..', '.21332.', '2133232', '2323132', '2332312', '.22332.', '..4.4..'], PETALE = ['..11.', '.1222', '12223', '.233.'];
  const COEUR = ['1111111', '1221221', '1222221', '1222221', '1122211', '1112111', '1111111'], PIQUE = ['1111111', '1113111', '1133311', '1333331', '1333331', '1113111', '1111111'], DOS = ['4444444', '4544454', '4454544', '4445444', '4454544', '4544454', '4444444'];
  const MACARON = ['..222..', '.21222.', '2222222', '1111111', '2222222', '.22222.'];
  const ECLAT = ['...1...', '..112..', '.11122.', '1112223', '.122233', '..2233.', '...3...'], ECLAT_VIF = ECLAT.map((l) => l.replace(/2/g, '1')), POINTE = ['11...', '1122.', '.1223', '..23.', '...3.'], MIETTE = ['..1', '.12', '123', '12.'];
  const SOLEIL = ['2...2...2', '.2.222.2.', '..22222..', '.2232322.', '222222222', '.2244422.', '..22222..', '.2.222.2.', '2...2...2'], BRUME = ['...111...', '.1111111.', '113111311', '111141111', '.5555555.', '..5.5.5..'];
  const LAMPION = ['..3..', '.333.', '22122', '21112', '21112', '22122', '.333.', '..4..'];
  const GRUE = ['....1....', '...112...', '...1122..', '4..1122.2', '.1.11222.', '..11122..', '...12....'], GRUE_BASSE = ['4.......2', '.1.....2.', '..11122..', '...1122..', '...112...', '...12....', '....2....'];
  const FEU = ['...2...', '..22...', '..222..', '.22122.', '.21112.', '.21112.', '..222..'], FEU_PENCHE = ['..2....', '...22..', '..222..', '.22122.', '.21112.', '.21112.', '..222..'];
  const FLOCON = ['1..1..1', '.1.1.1.', '..121..', '1122211', '..121..', '.1.1.1.', '1..1..1'], PETIT_FLOCON = ['1.1.1', '.121.', '12221', '.121.', '1.1.1'];
  const HACHE = ['12.4.21', '1224221', '1224221', '12.4.21', '...4...', '...4...', '...4...', '...5...'], BRAISE = ['...2...', '..212..', '.21122.', '2111122', '.21123.', '..323..'];

  // --- les cercles, vus de dessus : (d, t, phase) donne [couleur, opacite] ou rien ; d va jusqu'a 46 ---------------------------------------
  const bord = (d, r, e, c, f) => (d > r ? null : d > r - e ? [c, TRAIT] : f()), cote = (n, d, t) => { const a = TOUR / n; return d * Math.cos(un(t / a) * a - a / 2) / Math.cos(a / 2); }; // cote : la distance au bord d'un polygone dont les pointes sont a d
  const pic = (x) => 1 - Math.abs(un(x) - 0.5) * 2, plan = (d, t) => [d * Math.cos(t), d * Math.sin(t)];

  /** nom, ville, teinte (elle sert de numero : chacune la sienne), texte ; tons : les couleurs des dessins ; sol : celles du cercle ; vol : voir auras_villes.js ; bat : entre quelles couleurs bat son contour, en 3D. */
  const LISTE = {
    tresor: { nom: 'Pièces d\'or', ville: 'lanterne', teinte: '#f8c020', texte: 'Un peu du trésor de Roger, dit le vendeur. À Loguetown, tout le monde dit ça.', tons: ['#fff8c8', '#ffcc30', '#b87810'], vol: { grilles: [bouger([PIECE, BIAIS, TRANCHE, BIAIS], 3)], n: 15, chute: true, droit: true, rayon: 33 }, bat: ['#d89410', '#fff0a0'],
      cercle: (d, t, phase) => bord(d, 45, 2.6, 2, () => (d > 37 && d < 41 && Math.cos(22 * t - TOUR * phase) > 0 ? [1, 150] : Math.abs(d - 30) < 1 ? [3, 150] : [2, VOILE])) },
    avis: { nom: 'Avis de recherche', ville: 'lanterne', teinte: '#e8d4a0', texte: 'Arrachés par le vent, un jour d\'orage. Aucun n\'est à jour.', tons: ['#fff4d4', '#e8cc94', '#5c3c20', '#c03428'], vol: { grilles: [bouger([AFFICHE, AFFICHE_PLI])], n: 12, chute: true, droit: true, rayon: 34 }, bat: ['#c8a468', '#fff4d4'],
      cercle: (d, t, phase) => { const q = cote(4, d, t - phase * TOUR / 4); return q > 45 ? null : q > 41.8 ? [3, TRAIT] : Math.abs(q - 33) < 1.2 ? [4, 150] : [2, VOILE + 16]; } },
    fumee: { nom: 'Fumée blanche', ville: 'lanterne', teinte: '#d8e0e8', texte: 'Deux cigares à la fois. Un officier de Loguetown la cherche encore.', tons: ['#ffffff', '#dce4ec', '#a4b0bc'], vol: { grilles: [NUAGE, VOLUTE, BOUFFEE], n: 15, rayon: 30, voile: 205 }, bat: ['#a0acb8', '#ffffff'],
      cercle: (d, t, phase) => { const r = d + 1.8 * Math.sin(5 * t + TOUR * phase), o = un(r / 23 - phase); return r > 45 ? null : r > 42.6 ? [2, TRAIT] : r > 14 && o < 0.1 ? [1, 140] : [2, VOILE]; } },

    scarabees: { nom: 'Scarabées d\'or', ville: 'sablier', teinte: '#30c0a8', texte: 'Ils portent bonheur, et ils te trouvent à leur goût.', tons: ['#fff0a8', '#40d0b4', '#14705c', '#e0a830'], sol: ['#fff0a8', '#e0a830', '#14705c'], vol: { grilles: [bouger([SCARABEE_VOLE, SCARABEE], 5)], n: 12, orbite: true, rayon: 32 }, bat: ['#1c9880', '#ffe890'],
      cercle: (d, t, phase) => bord(d, 45, 2.6, 2, () => (d > 16 && d < 40 && Math.cos(8 * t - TOUR * phase) > 0.94 ? [1, 150] : Math.abs(d - 13) < 1 ? [3, 160] : [2, VOILE])) },
    croissants: { nom: 'Nuit du désert', ville: 'sablier', teinte: '#8c9cf0', texte: 'Très froide, très calme, et avec beaucoup trop d\'étoiles.', tons: ['#ffffff', '#ffe48c', '#6474d8'], vol: { grilles: [LUNE, ETOILE, ETOILE], n: 18, droit: true, rayon: 34 }, bat: ['#5c6cd4', '#fff0b8'],
      cercle: (d, t, phase) => { const [x, y] = plan(d, t - TOUR * phase); return bord(d, 45, 2.2, 3, () => (Math.hypot(x - 15, y) > 33 ? [2, 105] : Math.abs(Math.hypot(x - 15, y) - 32) < 1.2 ? [1, 150] : [3, VOILE])); } },
    plumes: { nom: 'Plumes de faucon', ville: 'sablier', teinte: '#c89058', texte: 'Elles tombent du ciel, près du palais. Le faucon, lui, ne dit rien.', tons: ['#fff4e0', '#d09c60', '#84502c', '#f0e0c0'], vol: { grilles: [PLUME, DUVET], n: 12, chute: true, rayon: 32 }, bat: ['#a06c38', '#ffe8c4'],
      cercle: (d, t, phase) => { const s = un(t / TOUR * 3 + d / 90 - phase); return d > 45 ? null : s < 0.07 ? [1, TRAIT] : s < 0.3 ? [2, 84] : d > 43 ? [3, 120] : [2, 26]; } },

    rouages: { nom: 'Rouages', ville: 'serre', teinte: '#a8b4c0', texte: 'Boulons et rouages des chantiers. À la fin, il en reste toujours un.', tons: ['#f4fcff', '#b8c4d0', '#64748c', '#ffe08c', '#d8a040', '#8c5c20'], vol: { grilles: [ROUAGE, ECROU, ROUAGE, ECROU], n: 12, orbite: true, rayon: 33 }, bat: ['#74849c', '#ffe49c'],
      cercle: (d, t, phase) => { const r = un(t / TOUR * 12 - phase) < 0.5 ? 45.5 : 39; return d > r ? null : d > r - 2.8 ? [2, TRAIT] : Math.abs(d - 15) < 1.2 ? [5, 170] : [3, VOILE]; } },
    papier: { nom: 'Bateaux en papier', ville: 'serre', teinte: '#e4ecff', texte: 'Pliés par les enfants de Water Seven. Aucun n\'a jamais coulé.', tons: ['#ffffff', '#c8d8f4', '#90a8d8'], sol: ['#ffffff', '#74bcf0', '#3c84d0'], vol: { grilles: [BATEAU], n: 12, orbite: true, rayon: 32 }, bat: ['#7c9cdc', '#ffffff'],
      cercle: (d, t, phase) => { const [x, y] = plan(d, t); return bord(d, 45, 2.4, 2, () => (un(y / 15 + 0.14 * Math.sin(x / 5) - phase) < 0.13 ? [1, 150] : [2, VOILE])); } },
    masques: { nom: 'Masques de fête', ville: 'serre', teinte: '#b070e0', texte: 'Ceux du carnaval. Ils te regardent tous, mais c\'est amical.', tons: ['#ffffff', '#d8cce8', '#2c1840', '#d83c60', '#ffc848'], sol: ['#ffc848', '#b070e0', '#6c34a4'], vol: { grilles: [MASQUE, LOUP], n: 12, droit: true, rayon: 34 }, bat: ['#8844c4', '#ffdc8c'],
      cercle: (d, t) => { const [x, y] = plan(d, t); return bord(d, 45, 2.6, 2, () => ((Math.floor((x + y) / 15) + Math.floor((x - y) / 15)) & 1 ? [1, 70] : [3, 62])); } },

    lucioles: { nom: 'Lucioles', ville: 'ambrelune', teinte: '#c8f860', texte: 'Elles dorment dans les mangroves. Avec elles, on te voit de loin.', tons: ['#ffffe0', '#d8f858', '#78b028'], vol: { grilles: [bouger([LUEUR, LUEUR_BASSE, LUEUR_BASSE, LUEUR], 2), bouger([LUEUR_BASSE, LUEUR], 3)], n: 24, droit: true, rayon: 30 }, bat: ['#78b428', '#f4ffb0'],
      cercle: (d, t, phase) => bord(d, 45, 1.8, 3, () => { const n = Math.floor(t / TOUR * 12 + 6), c = un(t / TOUR * 12) - 0.5; return Math.hypot((d - 36) / 4, c * 4.6) < 1 && Math.sin(TOUR * (phase + n * 0.37)) > -0.2 ? [1, 180] : [2, 36]; }) },
    notes: { nom: 'Notes de musique', ville: 'ambrelune', teinte: '#f070c0', texte: 'Le dernier air d\'un concert, sur l\'archipel. Il ne te quitte plus.', tons: ['#fff0fa', '#ff78c4', '#70c8ff'], vol: { grilles: [CROCHE, DOUBLE, NOIRE], n: 15, droit: true, rayon: 34 }, bat: ['#d8489c', '#c4ecff'],
      cercle: (d, t, phase) => { const r = [45, 39.5, 34, 28.5, 23].findIndex((x) => Math.abs(d - x + 0.8) < 0.95), a = un(t / TOUR * 5 - phase); return d > 45 ? null : r >= 0 ? [2, r ? 120 : TRAIT] : d > 23 && Math.hypot((d - 31) / 3.4, (a - 0.5) * 7) < 1 ? [1, 190] : [3, 30]; } },
    ballons: { nom: 'Ballons', ville: 'ambrelune', teinte: '#ff5850', texte: 'Échappés du parc d\'attractions. Toi aussi, un peu.', tons: ['#ffffff', '#ff5850', '#ffd040', '#50b0ff', '#8c7c74'], vol: { grilles: [BALLON, teindre(BALLON, '2', '3'), teindre(BALLON, '2', '4')], n: 12, droit: true, rayon: 34 }, bat: ['#f04840', '#ffe890'],
      cercle: (d, t, phase) => { const c = 2 + Math.floor(un(t / TOUR * 2 - phase / 1) * 6) % 3; return bord(d, 45, 3, c, () => [c, 40]); } },

    meduses: { nom: 'Méduses', ville: 'miroirs', teinte: '#a890f8', texte: 'Elles brillent dans le noir. Et elles ne piquent presque pas.', tons: ['#ffffff', '#c4b0ff', '#8068e0'], vol: { grilles: [bouger([MEDUSE, MEDUSE_LARGE], 3)], n: 12, droit: true, rayon: 33, voile: 225 }, bat: ['#7c60e4', '#f0e8ff'],
      cercle: (d, t, phase) => { const r = 45 - (3 + 1.5 * Math.sin(TOUR * phase)) * Math.abs(Math.sin(5 * t)); return d > r ? null : d > r - 2.6 ? [2, TRAIT] : d > 18 && Math.cos(10 * t + d / 5) > 0.9 ? [1, 120] : [3, VOILE]; } },
    coquillages: { nom: 'Coquillages', ville: 'miroirs', teinte: '#ffc0a0', texte: 'Étoiles de mer et coquillages. Colle ton oreille : on entend l\'île.', tons: ['#fff8ec', '#ffb090', '#c86c5c', '#ff8c50', '#ffd8a0'], vol: { grilles: [COQUILLE, ETOILE_DE_MER, PERLE], n: 12, chute: true, rayon: 34 }, bat: ['#e88468', '#fff0dc'],
      cercle: (d, t, phase) => { const r = 45.5 - 6 * (1 - Math.abs(Math.cos(5 * t))) ** 2; return d > r ? null : d > r - 2.6 ? [3, TRAIT] : Math.abs(Math.sin(5 * t)) < 0.06 ? [1, 140] : Math.abs(d - 12 - 26 * phase) < 1 ? [1, 110] : [2, VOILE]; } },
    hippocampes: { nom: 'Hippocampes', ville: 'miroirs', teinte: '#48d8b8', texte: 'De tout petits hippocampes. Ils font la course, et tu es la piste.', tons: ['#fff4b0', '#50dcb8', '#187868'], vol: { grilles: [HIPPOCAMPE, teindre(HIPPOCAMPE, '2', '4'), POINT], n: 12, orbite: true, rayon: 33 }, vols: ['#fff4b0', '#50dcb8', '#187868', '#ffa468'], bat: ['#20a888', '#fff0b0'],
      cercle: (d, t, phase) => { const s = un(t / TOUR * 2 + d / 34 - phase); return d > 45 ? null : d > 43 ? [2, TRAIT] : s < 0.13 ? [1, 140] : [2, VOILE]; } },

    roses: { nom: 'Roses', ville: 'marche', teinte: '#e83850', texte: 'On les lance au vainqueur de la Corrida. Prends un peu d\'avance.', tons: ['#ffb0b8', '#f03c54', '#98142c', '#3c9048'], vol: { grilles: [ROSE, PETALE, PETALE], n: 15, chute: true, rayon: 33 }, bat: ['#c81c38', '#ffc4cc'],
      cercle: (d, t, phase) => { const r = d + 3.5 * Math.abs(Math.sin(2.5 * t)); return r > 46 ? null : r > 43.4 ? [2, TRAIT] : un(r / 13 + t / TOUR - phase) < 0.13 ? [3, 140] : [2, VOILE]; } },
    flamants: { nom: 'Plumes roses', ville: 'marche', teinte: '#ff90c8', texte: 'Leur ancien propriétaire ne les réclamera pas. Là où il est, il ne peut pas.', tons: ['#fff4fa', '#ff9ccc', '#e0589c', '#ffd0e4'], vol: { grilles: [DUVET, PLUME, DUVET], n: 15, chute: true, rayon: 34 }, bat: ['#e85ca0', '#fff0f8'],
      cercle: (d, t, phase) => { const p = Math.abs(Math.cos(3 * t - TOUR * phase / 2)), r = 27 + 18.5 * p ** 0.7; return d > r ? null : d > r - 2.8 ? [2, TRAIT] : p > 0.992 ? [3, 130] : [2, VOILE]; } },
    cartes: { nom: 'Jeu de cartes', ville: 'marche', teinte: '#3ca868', texte: 'Un jeu complet. Enfin, presque : quelqu\'un a gardé un as dans sa manche.', tons: ['#ffffff', '#e0303c', '#1c1c2c', '#2c7cc8', '#c4e4ff'], sol: ['#ffffff', '#48c47c', '#1c6c40', '#e0303c'], vol: { grilles: [bouger([COEUR, MINCE, DOS, MINCE]), bouger([PIQUE, MINCE, DOS, MINCE])], n: 12, orbite: true, rayon: 33 }, bat: ['#28904c', '#f4fff8'],
      cercle: (d, t) => { const [x, y] = plan(d, t), q = Math.abs(x) / 40 + Math.abs(y) / 46; return q > 1 ? null : q > 0.93 ? [2, TRAIT] : Math.abs(q - 0.74) < 0.022 ? [1, 150] : q < 0.26 ? [4, 130] : [3, VOILE + 14]; } },

    macarons: { nom: 'Macarons', ville: 'fonderie', teinte: '#b8e070', texte: 'Pas pour manger. Même si toute l\'équipe te regarde comme ça.', tons: ['#fff8ec', '#ff94b8', '#a8dc68', '#b088e8'], sol: ['#fff8ec', '#a8dc68', '#ff94b8'], vol: { grilles: [MACARON, teindre(MACARON, '2', '3'), teindre(MACARON, '2', '4')], n: 12, chute: true, rayon: 34 }, bat: ['#88bc48', '#ffd0e0'],
      cercle: (d, t) => { const r = 45.5 - 2.4 * Math.abs(Math.sin(12 * t)); return d > r ? null : d > r - 2.6 ? [2, TRAIT] : d > 33 && d < 36 ? [1, 160] : d <= 33 ? [3, VOILE] : [2, VOILE]; } },
    eclats: { nom: 'Éclats de miroir', ville: 'fonderie', teinte: '#b0d8f8', texte: 'Un miroir cassé. Dans chaque morceau, quelqu\'un te fait coucou.', tons: ['#ffffff', '#b8e0fc', '#6894c4'], vol: { grilles: [bouger([ECLAT, ECLAT, ECLAT_VIF, ECLAT], 1), POINTE, MIETTE], n: 15, rayon: 33 }, bat: ['#6c9cd0', '#ffffff'],
      cercle: (d, t, phase) => { const q = cote(7, d, t); return q > 45 ? null : q > 42.6 ? [2, TRAIT] : [0.3, 1.5, 2.3, 3.6, 4.4, 5.7].some((a, k) => Math.abs(Math.sin(t - a - 0.12 * Math.sin(d / 6 + k))) * d < 1 && Math.cos(t - a) > 0) ? [1, 150] : Math.abs(un(t / TOUR - phase) - 0.5) < 0.05 ? [1, 96] : [3, VOILE]; } },
    homies: { nom: 'Petits homies', ville: 'fonderie', teinte: '#ff9c30', texte: 'Un petit soleil, un petit nuage. Ils chantent faux, et ils t\'adorent.', tons: ['#ffffff', '#ffb030', '#4c2410', '#e8404c', '#bcd4ec'], vol: { grilles: [SOLEIL, BRUME], n: 9, orbite: true, droit: true, rayon: 34 }, bat: ['#f08420', '#fff4c0'],
      cercle: (d, t, phase) => { const p = pic(t / TOUR * 12 - phase), r = 32 + 13.5 * p; return d > r ? null : d < 28.5 ? [2, VOILE] : d < 31 ? [4, 150] : d > r - 4 ? [2, TRAIT] : [2, 70]; } },

    lampions: { nom: 'Lanternes du ciel', ville: 'quilles', teinte: '#ff7840', texte: 'On les lâche le soir de la fête du feu. Celles-ci ne veulent pas partir.', tons: ['#fff8c0', '#ff9440', '#7c2c1c', '#d83c2c'], vol: { grilles: [LAMPION, LAMPION, POINT], n: 15, droit: true, rayon: 34 }, bat: ['#e85c24', '#ffeca0'],
      cercle: (d, t, phase) => bord(d, 45, 2.6, 4, () => (un(d / 16 + phase) < 0.14 ? [1, 130] : d > 30 && Math.cos(6 * t) > 0.96 ? [4, 150] : [2, VOILE])) },
    grues: { nom: 'Grues en papier', ville: 'quilles', teinte: '#e8505c', texte: 'Mille grues en papier, et ton vœu se réalise. Il en manque un peu.', tons: ['#ffffff', '#f05c64', '#a82838', '#3c2c3c'], vol: { grilles: [bouger([GRUE, GRUE_BASSE], 4)], n: 12, rayon: 33 }, bat: ['#d03844', '#ffffff'],
      cercle: (d, t, phase) => { const a = t - phase * TOUR / 6, q = cote(6, d, a); return q > 45 ? null : q > 42.6 ? [2, TRAIT] : Math.abs(Math.sin(3 * a)) * d < 2 ? [1, 130] : Math.abs(cote(3, d, a) - 27) < 1 ? [1, 110] : [2, VOILE]; } },
    renards: { nom: 'Feux de renard', ville: 'quilles', teinte: '#48a0ff', texte: 'Des feux follets bleus. À Wano, on dit qu\'un renard les porte.', tons: ['#f0fcff', '#54b0ff', '#2454d0'], vol: { grilles: [bouger([FEU, FEU_PENCHE], 5), bouger([FEU_PENCHE, FEU], 4), POINT], n: 15, droit: true, rayon: 32 }, bat: ['#2c68e0', '#d0f0ff'],
      cercle: (d, t, phase) => { const p = pic(t / TOUR * 9 + d / 80 - phase), r = 31 + 14.5 * p ** 1.3; return d > r ? null : d > r - 3 ? [2, TRAIT] : d < 24 && d > 22 ? [1, 130] : [3, VOILE]; } },

    flocons: { nom: 'Flocons', ville: 'col', teinte: '#d0ecff', texte: 'La neige d\'Elbaf. Ce sont les petits flocons : les autres assomment.', tons: ['#ffffff', '#bce4ff', '#84b8e8'], vol: { grilles: [FLOCON, PETIT_FLOCON, ['.1.', '111', '.1.']], n: 18, chute: true, droit: true, rayon: 34 }, bat: ['#7cb4e8', '#ffffff'],
      cercle: (d, t) => { const a = TOUR / 6, w = un(t / a + 0.5) * a - a / 2, x = d * Math.cos(w), y = Math.abs(d * Math.sin(w)); return d > 45.5 ? null : y < 1.3 ? [1, TRAIT] : [20, 31].some((b) => x > b && Math.abs(y - (x - b) * 0.9) < 1.3 && x < b + 9) ? [1, TRAIT] : d > 43.6 ? [2, 110] : [2, 40]; } },
    haches: { nom: 'Petites haches', ville: 'col', teinte: '#98a8b8', texte: 'Des haches de géants, taille cure-dent. Elles tournent, et ne coupent rien.', tons: ['#f4fcff', '#a8b8c8', '#5c6c7c', '#a8703c', '#6c4020'], sol: ['#f0e0b8', '#c84838', '#7c5030', '#c8d4e0'], vol: { grilles: [tournoyer(HACHE, 2)], n: 12, orbite: true, droit: true, rayon: 33 }, bat: ['#70808c', '#fff0c8'],
      cercle: (d, t) => bord(d, 45, 3, 4, () => (d < 9 ? [4, 190] : Math.abs(Math.sin(2 * t)) * d < 1.6 ? [3, 150] : Math.sin(2 * t) > 0 ? [2, 84] : [1, 60])) },
    braises: { nom: 'Braises', ville: 'col', teinte: '#ff5020', texte: 'Les restes du grand feu d\'un banquet de géants. Ça sent encore la viande.', tons: ['#fff0a0', '#ff8828', '#d83810'], vol: { grilles: [BRAISE, ['.2.', '213', '.3.'], BRAISE, POINT], n: 24, rayon: 30 }, bat: ['#d83c10', '#ffd880'],
      cercle: (d, t, phase) => { const r = d + 2 * Math.sin(7 * t) + 1.5 * Math.sin(4 * t + 1); return r > 45 ? null : r > 42.4 ? [3, TRAIT] : Math.abs(Math.sin(2.5 * t + Math.sin(d / 6) * 0.9)) < 0.07 + 0.03 * Math.sin(TOUR * phase) ? [1, 150] : [3, VOILE]; } },
  };
  /** Ce que js/exploits.js en montre : { cle: { nom, teinte, ville, texte } }. */
  const COULEURS = Object.fromEntries(Object.entries(LISTE).map(([cle, { nom, teinte, ville, texte }]) => [cle, { nom, teinte, ville, texte }]));

  return { LISTE, COULEURS };
})();
if (typeof module !== 'undefined') module.exports = AURAS_COLLECTION;
