// Le Nouveau Monde s'ouvre : l'ile des hommes-poissons, dix mille metres sous la mer, puis Punk Hazard, moitie feu, moitie glace. Les lieux, les gens et les evenements sont ceux du manga ; les paroles sont de nous.
// Le format des fiches est explique dans js/iles/ilot.js, celui des traits dans js/dessin.js, celui des epreuves dans js/epreuves.js.
var GRAND_LINE7 = (function () {
  'use strict';
  const jeu = (cle, modele, x, y, invite, plus) => ({ cle, genre: 'chose', modele, x, y, jeu: true, invite, ...plus }), repere = (cle, modele, x, y, l, p, invite, plus) => ({ cle, genre: 'chose', fige: true, modele, x, y, l, p, invite, ...plus });

  // --- une crique dans une bulle, et des sirenes qui chantent faux ----------------------------------------------------------------
  const CONQUES = [['rouge', 6, 16, 0], ['orange', 9, 15, 1], ['jaune', 13, 14, 2], ['verte', 17, 15, 3], ['mauve', 20, 17, 4]];
  const miroirs = {
    id: 'miroirs', nom: 'Île des hommes-poissons', sous: 'Dix mille mètres sous la mer, et il fait jour', biome: 'plage', semis: 'corail', taille: [46, 34], graine: 47, texte: 'Une île dans une bulle, au fond de la mer. Un arbre géant lui apporte le soleil, par les racines.',
    teintes: {
      sols: { nu: ['sable', ['#c8b490', '#dccba8', '#ecdec0', '#fcf4dc']], herbe: ['herbe', ['#2c8074', '#409c88', '#64b89c', '#98d4b4', '#d0f0d0']], terre: ['sable', ['#d8b8a0', '#e8ccb4', '#f4e0c8', '#fff4e4']], dalle: ['dalle', ['#7c94ac', '#98b0c4', '#b8ccd8', '#dcecf0']], crete: ['roche', ['#54708c', '#7090a8', '#94b4c4', '#c8dce4']] },
      soleil: ['#fff4d8', 2.7, [-4, 9, 3]], ciel: ['#a8e4f0', '#4c7c8c', 1.6], voute: ['#083c6c', '#146c9c', '#3ca8c4', '#a4e4e0'], loin: '#2c7c9c', brume: ['#7ccad4', 24, 58], eau: ['#0c5c8c', '#2090b4', '#68ccd4', '#f0fffc'], bord: '#e8fffc', air: ['#e8fcff', 'bulles', 70], ferme: true,
    },
    traits: [
      ['terre', 23, 17, 20, 12.6, 0.16], ['eau', 13, 21, 7, 4, 0.08], ['mont', 25, 3.6, 13, 2.2], ['boite', 18, 6, 9, 4, '_'], ['pre', 31, 19, 7, 6], ['quai', 21, 27, 3, 5], ['sentier', 22, 27, 22, 8], ['sentier', 22, 18, 9, 13],
      ['enclos', 34, 10, 6, 5, 37], ['bois', 11, 9, 5, 2, 0.24], ['bois', 30, 10, 3.4, 2.4, 0.24], ['bois', 34, 24, 5, 2.4, 0.26], ['bois', 10, 27, 5, 1.6, 0.24], ['rocaille', 23, 17, 18, 11, 0.012],
    ],
    poses: { D: [22, 31], F: [27, 26], C: [[36, 12], [9, 11]], R: [37, 14], X: [36, 21], J: [28, 14], a: [30, 21] },
    choses: [
      ...CONQUES.map(([c, x, y, teinte]) => jeu('conque_' + c, 'conque_chant', x, y, `Souffler dans la conque ${c}`, { teinte })), repere('taxi', 'poisson_taxi', 26, 20, 3, 1, 'Regarder le poisson-taxi'), { cle: 'jour_a', genre: 'chose', modele: 'rayon_eve', x: 31, y: 17, plat: true, sansOmbre: true, decor: true, invite: '' }, { cle: 'racine_a', genre: 'chose', fige: true, decor: true, modele: 'racine_eve', x: 4, y: 12, l: 4, p: 2, invite: '' }, { cle: 'racine_b', genre: 'chose', fige: true, decor: true, modele: 'racine_eve', teinte: 1, x: 38, y: 17, l: 4, p: 2, invite: '' },
    ],
    meubles: [{ meuble: 'corail', x: 18, y: 11, teinte: 0 }, { meuble: 'corail', x: 27, y: 11, teinte: 2 }, { meuble: 'coquillage', x: 24, y: 23, teinte: 1 }, { meuble: 'coquillage', x: 7, y: 26 }, { meuble: 'algue', x: 19, y: 24 }],
    gens: { petite_sirene: { nom: 'La plus petite sirène de la chorale', id: 'v_petite_sirene', ou: [15, 16], sens: -1 } },
    epreuve: { genre: 'ordre', nom: 'La chorale des sirènes', suite: ['conque_rouge', 'conque_verte', 'conque_jaune', 'conque_orange', 'conque_mauve'], notes: { conque_rouge: 0, conque_verte: 4, conque_jaune: 5, conque_orange: 7, conque_mauve: 12 }, timbre: 'cristal', consigne: 'La rouge se réveille, la verte s\'étire, la jaune rit, l\'orange chante, et la mauve applaudit.', bravo: 'Cinq notes, dans l\'ordre. Au bout de la crique, une voix reprend. Puis trois. Puis toutes. Même le poisson-taxi ferme les yeux.', puis: [{ gain: { ecus: 230, xp: 210 } }] },
    hote: {
      cle: 'petite_sirene', salut: [{ si: ['!chef:shirahoshi'], texte: 'Tu as des JAMBES ! Deux ! Je peux les compter ? Un, deux. ... C\'est tout ? Comment on fait, pour avancer, avec seulement deux ?' }, { si: ['chef:shirahoshi'], texte: 'Tu es GRANDE ! Tu es aussi grande que la princesse ! ... Elle ne sort jamais, la princesse. Je lui ai fait un dessin. Je ne sais pas si elle l\'a vu.' }, 'Moi, je suis dans la chorale. Je fais « ouh ». Une fois. Au début. Mais les cinq conques ont été mélangées, et sans elles, je ne sais plus QUAND je fais « ouh ».', 'Il y a une comptine. La rouge se réveille, la verte s\'étire, la jaune rit, l\'orange chante, et la mauve applaudit. Tu veux bien souffler dedans ? Moi, je n\'ai pas assez de souffle. J\'ai sept ans.'],
      rappel: ['La rouge se réveille. La verte s\'étire. La jaune rit. L\'orange chante. La mauve applaudit. Et moi, je fais « ouh » au tout début. Enfin, je crois.'],
      merci: ['OUH ! ... Tu as entendu ? J\'ai fait « ouh » ! JUSTE ! Et Camie a pleuré, et Pappag aussi, mais lui, il pleure dès qu\'on ne le regarde pas !', 'Tiens, c\'est ma conque à moi. Quand on souffle dedans, les gros poissons viennent voir. Accroche-la à ton bateau. Les gros poissons, c\'est mieux quand ils sont de ton côté.'],
      apres: ['Quand je serai grande, j\'aurai des jambes. À trente ans, la queue se coupe en deux, et hop. Shyarly dit que ça ne fait pas mal. J\'irai voir un arbre. Un VRAI. Avec des oiseaux dedans.'],
      fete: ['Tout le monde a crié ton nom sur la place ! Moi, j\'ai fait « ouh » ! Mais très fort ! Tu m\'as entendue ? Dis que tu m\'as entendue !'],
    },
    quete: { nom: 'La chorale des sirènes', faire: 'Souffle dans les cinq conques de la crique, dans l\'ordre de la comptine.', ou: 'conque_rouge', retour: 'Va voir la plus petite sirène, au bord de la crique.', bilan: 'Cinq conques, une comptine, et un « ouh » parfaitement juste.' },
    scenes: { taxi: [{ titre: 'Le poisson-taxi', dit: ['Il porte une selle, un dossier rouge, et un chapeau. Il attend un client. Une petite pancarte : « Crique, Colline, Palais. Les humains paient double. » Quelqu\'un a barré la dernière phrase.'] }] },
    arrivee: ['Le soleil passe par les racines d\'un arbre, tout là-haut, et tombe en rayons sur le sable. Il fait bon. Il y a des vagues, des fleurs, et des rires. Au-dessus de tout ça, dix mille mètres d\'eau noire.'],
    titre: 'La place Gyoncorde', but: 'Arrête Hody Jones, devant son propre peuple.', fin: 'Il tombe. Il a l\'air très vieux, d\'un coup. Les pilules rendent toujours la monnaie.', mot: 'Il m\'a fallu trois navires et un tonneau. On m\'a offert du thé, et demandé des nouvelles du soleil. J\'ai dit qu\'il allait bien. J\'ai promis de le lui dire, pour eux. A.',
  };

  // --- une ile coupee en deux : ici, elle brule -----------------------------------------------------------------------------------
  const TAS = [[6, 13], [9, 11], [12, 13], [15, 12], [7, 16], [10, 15], [14, 16], [8, 19], [12, 19]];
  const golfe = {
    id: 'golfe', nom: 'Punk Hazard', sous: 'Côté sud : ça brûle', biome: 'volcan', semis: 'scories', taille: [44, 32], graine: 26, texte: 'Deux amiraux s\'y sont battus dix jours. Depuis, une moitié de l\'île brûle, et l\'autre gèle.',
    teintes: {
      sols: { nu: ['roche', ['#4c3834', '#6c5048', '#8c6c5c', '#b4947c']], herbe: ['terre', ['#3c3030', '#544440', '#706058', '#94847c']], terre: ['terre', ['#5c4840', '#786054', '#98806c', '#bca48c']], dalle: ['dalle', ['#545058', '#706c74', '#908c90', '#b8b4b4']], crete: ['roche', ['#34282c', '#4c3c3c', '#6c5650', '#94786c']] },
      soleil: ['#ffc088', 2.5, [-4, 8, 2]], ciel: ['#f0a080', '#803c2c', 1.45], voute: ['#4c1c28', '#8c3828', '#d8743c', '#ffd08c'], loin: '#7c3c34', brume: ['#d88858', 24, 54], eau: ['#3c1c28', '#7c3430', '#d06838', '#ffd890'], bord: '#ffc070', air: ['#ffa850', 'braise', 70], ferme: true,
    },
    traits: [
      ['terre', 22, 14.5, 19, 11, 0.34], ['eau', 7, 6, 7, 3.6], ['eau', 41, 5, 7, 3.4], ['terre', 9, 23, 5, 3.6, 0.3], ['eau', 41, 24, 6, 3], ['mont', 23, 3, 13, 2.2], ['boite', 19, 5, 8, 5, '_'], ['quai', 20, 24, 3, 5], ['sentier', 21, 24, 22, 8], ['sentier', 21, 18, 9, 15], ['sentier', 22, 12, 33, 14],
      ['enclos', 32, 17, 6, 5, 34], ['bois', 33, 9, 5, 2.4, 0.2], ['bois', 13, 23, 4, 1.4, 0.2], ['rocaille', 24, 15, 16, 10, 0.02], ['boite', 26, 7, 10, 6, '.'],
    ],
    poses: { D: [21, 28], F: [27, 21], C: [[34, 19], [13, 8]], R: [34, 21], X: [37, 12], J: [31, 13], a: [31, 24] },
    choses: [
      ...TAS.map(([x, y], i) => jeu('tas' + i, 'jeu_tas', x, y, 'Fouiller la cendre', { teinte: '#5a4a4c' })), repere('panneau_ph', 'panneau_danger', 25, 23, 1, 1, 'Lire le panneau'), { cle: 'pic_feu', genre: 'chose', fige: true, decor: true, modele: 'pic_punk', x: 28, y: 1, l: 8, p: 2, invite: '' },
      ...[[17, 9], [30, 15], [38, 15], [5, 10]].map(([x, y], i) => ({ cle: 'flamme' + i, genre: 'chose', decor: true, modele: 'colonne_feu', teinte: i, x, y, invite: '' })), ...[[18, 20], [28, 17], [36, 10]].map(([x, y], i) => ({ cle: 'lave' + i, genre: 'chose', decor: true, plat: true, modele: 'flaque_lave', teinte: i, x, y, invite: '' })),
    ],
    meubles: [{ meuble: 'mur_labo', x: 14, y: 6, teinte: 1 }],
    gens: { matelot_g5: { nom: 'Un matelot du G-5', id: 'v_g5', ou: [17, 17], sens: -1 } },
    epreuve: { genre: 'fouilles', nom: 'La photo du G-5', tas: TAS.map((_, i) => 'tas' + i), vrai: 'tas3', son: 'pas', bravo: 'Un coin de papier, à peine roussi. Une jeune femme à lunettes, qui rate une marche. Elle a l\'air de s\'excuser auprès de la marche. Au dos : « NE PAS PLIER. NE PAS LUI DIRE. »', puis: [{ gain: { ecus: 240, xp: 220 } }] },
    hote: {
      cle: 'matelot_g5',
      salut: ['HALTE, pirate ! G-5 ! Les pires marines de toute la mer ! On ne respecte ni la loi, ni le règlement, ni les horaires ! ... T\'as pas vu une photo ? Petite, comme ça.', { si: ['!chef:tashigi'], texte: 'C\'est la photo de la petite colonelle Tashigi. On l\'a achetée à douze. On l\'a chacun un mois. C\'était MON mois. Et une bourrasque de braises l\'a emportée dans la cendre, à l\'ouest.' }, { si: ['chef:tashigi'], texte: 'C\'est la photo de... (Il te regarde. Il devient rouge. Il devient blanc.) ... de ma MÈRE. Oui. Une bourrasque de braises l\'a emportée dans la cendre, à l\'ouest. Ne la regardez SURTOUT pas, colonelle !' }, 'Le papier a chauffé en tombant. Plus la cendre est brûlante, plus on est près. Moi, je ne peux pas y aller. Si je vois un coin brûlé, je pleure.'],
      rappel: ['Les tas de cendre, à l\'ouest. Cendre brûlante, tu y es presque. Cendre froide, tu t\'éloignes. Et ne la plie pas. Personne ne l\'a jamais pliée.'],
      merci: ['ELLE EST LÀ ! LES GARS ! ELLE EST... (Il se retourne. Onze marins pleurent derrière un rocher. Ils font semblant d\'éternuer.) C\'est la fumée. C\'est à cause de la fumée.', 'Tiens. C\'est un masque à gaz. Tout le monde en a un ici, sans savoir pourquoi. On accroche ça sur le pont, et on respire mieux quand ça barde.'],
      apres: ['Je l\'ai mise dans une boîte en fer. Dans une boîte en bois. Dans mes chaussettes. Elle ne risque plus rien. Elle sent un peu.'],
      fete: ['On a fait la fête avec des PIRATES ! Le vice-amiral a dit qu\'il ne voyait rien. Il avait un bol de soupe dans chaque main, et il ne voyait rien.'],
    },
    quete: { nom: 'La photo du G-5', faire: 'Une photo est tombée dans la cendre, à l\'ouest. Suis la chaleur.', ou: 'tas3', retour: 'Rends la photo au matelot du G-5.', bilan: 'Une photo rendue, et douze marins qui ont de la fumée dans l\'œil.' },
    scenes: { panneau_ph: [{ titre: 'Un panneau du gouvernement', dit: ['« PUNK HAZARD. Interdit d\'entrer. Interdit de sortir. Interdit d\'en parler. » En dessous, à la craie, une petite main a écrit : « Interdit de pleurer. »'] }] },
    arrivee: ['Le sol craque sous les pieds, et il fume. Devant toi, une montagne en feu. Et derrière la montagne, tout là-bas, il neige.'],
    titre: 'Le Maître de Punk Hazard', but: 'Arrête Caesar Clown, au fond du laboratoire.', fin: 'Un gaz, ça ne se frappe pas. Tout le monde sait ça. Tout le monde sauf toi.', mot: 'J\'ai trouvé du feu et de la glace. Personne n\'a voulu me dire qui avait commencé. J\'ai entendu rire des enfants. J\'ai fait demi-tour. J\'ai eu tort. A.',
  };

  return [miroirs, golfe];
})();
if (typeof module !== 'undefined') module.exports = GRAND_LINE7;
