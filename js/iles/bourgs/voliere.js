// Skypiea : la plage des anges, la terre sacree et ses epreuves, la cite d'or, la gueule d'un serpent de quatre cents ans, et le sommet de la Tige geante.
// Conis, Pagaya, Gan Fall, Aisa, Wyper, McKinley, Satori, Eneru et Nola viennent du manga ; les paroles et les deux petites quetes sont de nous.
var BOURG_VOLIERE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Eneru et Wyper peuvent tenir la barre : l'histoire se raconte alors de leur cote.
  const AVANT = '!ile:voliere', APRES = 'ile:voliere', DIEU_BARRE = 'chef:eneru', WYPER_BARRE = 'chef:wyper';

  const DIALS = semer('coquille', { modele: 'dial', invite: 'Ramasser le dial', titre: 'Un dial', son: 'cristal' }, [
    { zone: 'ile', x: 35, y: 9, si: ['dials_vus'], plus: { teinte: 0 }, dit: 'Un dial à son. Tu l\'approches de ton oreille. Une petite fille y rit, une fois. C\'est tout ce qu\'il y a dedans. Quelqu\'un doit le chercher partout.' },
    { zone: 'foret_ciel', x: 9, y: 8, si: ['dials_vus'], plus: { teinte: 1 }, dit: 'Un dial à odeur. Tu appuies. Ça sent la mer. La vraie, celle d\'en bas, avec le sel et le poisson. Personne ici n\'a jamais dû savoir ce que c\'était.' },
    { zone: 'shandora', x: 34, y: 20, si: ['dials_vus'], plus: { teinte: 2 }, dit: 'Un dial à lumière, posé dans une niche. Il a bu du soleil pendant quatre cents ans. Tu appuies : la ruelle entière devient dorée.' },
  ]);
  const TERRE = semer('terre', { modele: 'sac_terre', invite: 'Remplir le sac', titre: 'De la vraie terre', son: 'pas' }, [
    { zone: 'foret_ciel', x: 7, y: 21, si: ['terre_vue'], dit: 'De la terre noire, entre deux racines. Elle colle aux doigts. Un ver de terre te regarde partir avec sa maison.' },
    { zone: 'foret_ciel', x: 24, y: 22, si: ['terre_vue'], dit: 'De la terre rousse, pleine de feuilles. Elle sent la pluie. Ici, il ne pleut jamais : elle s\'en souvient, c\'est tout.' },
    { zone: 'shandora', x: 9, y: 20, si: ['terre_vue'], dit: 'De la terre dorée, au pied d\'un mur. Il y a vraiment un peu d\'or dedans. Les citrouilles vont être insupportables.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'voliere', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const MER = { eau: ['#a8c8ea', '#d0e2f4', '#ffffff', '#ffffff'], bord: '#ffffff', loin: '#d4e6f8' };
  const foret_ciel = {
    nom: 'Upper Yard', sous: 'La terre sacrée. Interdite. Donc intéressante', biome: 'jungle', semis: 'futaie', taille: [43, 28], graine: 73,
    teintes: { ...MER, sols: { nu: ['terre', ['#6a5236', '#846a46', '#a0855a', '#bca274']], herbe: ['herbe', ['#255a34', '#387440', '#58924c', '#88b85c', '#bcdc80']], terre: ['terre', ['#7a5c3c', '#967450', '#b08e64', '#ccac80']] }, soleil: ['#fff4d0', 2.7, [-4, 9, 3]], ciel: ['#c4e8f4', '#5c7c58', 1.4], voute: ['#1668cc', '#3c96e6', '#8cccf6', '#e8f6ff'], brume: ['#c4dcd4', 22, 50], air: ['#f4ffd8', 'poussiere', 60] },
    traits: [
      ['terre', 21, 14.4, 20, 11.8, 0.3], ['mont', 21, 1.6, 17, 1.8], ['boite', 4, 5, 9, 4, '~'], ['boite', 14, 4, 9, 7], ['boite', 26, 7, 14, 3, '^'], ['boite', 27, 10, 13, 3, ':'], ['boite', 28, 13, 15, 2, '~'], ['boite', 23, 9, 5, 5], ['boite', 0, 15, 4, 3, ':'],
      ['sentier', 2, 16, 12, 16, 18, 12], ['sentier', 18, 12, 27, 11], ['sentier', 12, 16, 22, 21], ['boite', 39, 10, 4, 3, ':'], ['enclos', 32, 17, 6, 5, 35], ['pre', 12, 20, 3, 2], ['pre', 24, 18, 3, 2], ['bois', 18, 20, 16, 7, 0.3], ['bois', 8, 11, 7, 4, 0.24], ['bois', 24, 6, 10, 4, 0.3], ['rocaille', 20, 18, 15, 6, 0.03],
    ],
    epreuve: { fait: 'foudre_passee', si: ['camp', AVANT], genre: 'souffles', nom: 'Le doigt de Dieu', but: 'mur_cite', abri: [25, 11], jet: 'foudre', periode: 3300, gronde: 900, jaillit: 1500, bouches: [[28, 10, 2, 3, 300], [31, 10, 2, 3, 1500], [34, 10, 2, 3, 2700]], chute: 'seisme', son: 'orage', mot: 'Un éclair tombe exactement là où tu étais. Quelque part, très haut, quelqu\'un bâille.', consigne: 'Quand le sol grésille, recule', bravo: 'Le dernier éclair tombe derrière toi. Sous ta main, il y a un mur. Un mur TAILLÉ. Quelqu\'un a vécu ici, il y a très, très longtemps.', puis: [{ paie: 1 }, { gain: { ecus: 120, xp: 110 } }] },
    choses: [
      { cle: 'mur_cite', genre: 'chose', modele: 'colonne', x: 38, y: 10, jeu: true, invite: 'Toucher le mur' }, chose('corbeau', 'barque_corbeau', 4, 18, 'Regarder la barque', { l: 2, plat: true }), chose('autel', 'autel_ciel', 15, 4, 'Regarder l\'autel', { l: 4, p: 3, fige: true }),
      { cle: 'merry_autel', genre: 'chose', modele: 'merry', x: 5, y: 6, l: 6, p: 2, plat: true, invite: 'Monter voir le Merry', acces: { dx: 0, dy: 3 }, si: ['jugement', AVANT] },
      adversaire('satori', 12, 14, { troupe: ['hache', 'arbalete', 'hache'], noms: ['Soldat divin', 'Archer divin', 'Soldat divin'], gagne: ['garde_battue'], sens: -1, si: ['!garde_battue', AVANT] }),
      chose('feu_camp', 'feu_ciel', 20, 9, 'Allumer le feu', { si: ['garde_battue'] }), { cle: 'loup', genre: 'pnj', x: 22, y: 9, sens: -1, si: ['camp'], gens: 'loup' },
      chose('arbre_1', 'arbre_ciel', 11, 10, 'Regarder l\'arbre', { l: 2, fige: true, si: [] }), ...DIALS.dans('foret_ciel'), ...TERRE.dans('foret_ciel'), coffre('coffre_foret', 34, 19), barre('ronces_foret', 'ronces', 35, 21),
    ],
    meubles: [{ meuble: 'massif', x: 8, y: 19 }, { meuble: 'massif', x: 29, y: 20 }, { meuble: 'lianes', x: 13, y: 9 }],
  };
  const ORAGE = { soleil: ['#a8b8e0', 1.9, [-4, 9, 2]], ciel: ['#7c8cb4', '#3c4458', 1.25], voute: ['#1c2038', '#343c5c', '#566488', '#8494ac'], brume: ['#5c6884', 22, 50], air: ['#c8e4ff', 'pluie', 40] };
  const shandora = {
    nom: 'Shandora', sous: 'La cité d\'or. Il manque l\'or. Presque tout', biome: 'ruines', semis: 'shandora', taille: [43, 30], graine: 89, fete: { si: ['depart'], genre: 'lampions' },
    teintes: { ...MER, ...ORAGE, sols: { nu: ['terre', ['#6c5c40', '#887650', '#a49066', '#c0ac80']], herbe: ['herbe', ['#2f6038', '#447a44', '#689850', '#98bc60', '#c8dc88']], terre: ['dalle', ['#7c7860', '#989478', '#b4b090', '#d0ccac']], dalle: ['dalle', ['#8c8468', '#a8a080', '#c4bc98', '#e0d8b4']], crete: ['roche', ['#5c5c50', '#7a7a68', '#9c9c86', '#c0c0a8']] } },
    eclaircie: { si: [APRES], teintes: { soleil: ['#ffe4a4', 3, [-6, 6, 3]], ciel: ['#ffe8c0', '#8c8460', 1.45], voute: ['#2c78c4', '#64acdc', '#f0d4a4', '#ffecc0'], brume: ['#f0dcb4', 24, 56], air: ['#ffe8a0', 'poussiere', 90] } },
    traits: [
      ['terre', 21, 15, 20, 12.6, 0.3], ['mont', 21, 1.6, 18, 1.8], ['boite', 13, 7, 16, 11, '_'], ['boite', 0, 13, 5, 3, ':'], ['sentier', 2, 14, 13, 14], ['sentier', 21, 17, 21, 24, 32, 24, 32, 13], ['sentier', 29, 12, 32, 12], ['boite', 30, 8, 7, 5], ['boite', 5, 6, 8, 7], ['enclos', 13, 21, 6, 5, 16],
      ['pre', 8, 20, 3, 3], ['pre', 36, 18, 3, 3], ['bois', 21, 21, 18, 6, 0.24], ['bois', 37, 12, 4, 7, 0.24], ['bois', 8, 5, 8, 3, 0.2], ['rocaille', 21, 20, 16, 6, 0.04],
    ],
    batiments: [{ cle: 'gueule', modele: 'gueule_nola', x: 5, y: 7, l: 5, p: 3, porte: 2, dans: 'ventre', si: ['nola_calmee', '!eneru_vu', AVANT], invite: 'Entrer dans la gueule' }],
    choses: [
      { cle: 'corps_nola', genre: 'chose', modele: 'corps_nola', x: 5, y: 5, l: 7, p: 2, invite: '', decor: true, fige: true, si: ['nola_calmee', '!eneru_vu', AVANT] },
      chose('temple', 'temple_or', 17, 3, 'Regarder le temple', { l: 7, p: 3, fige: true }), chose('poneglyphe', 'poneglyphe', 25, 7, 'Lire la pierre', { l: 3 }), chose('tige', 'tige_geante', 31, 8, 'Lever la tête', { l: 3, p: 2, fige: true }),
      adversaire('wyper_combat', 17, 13, { troupe: ['wyper', 'arbalete', 'hache'], noms: ['Wyper', 'Guerrier shandia', 'Guerrier shandia'], gagne: ['wyper_battu'], sens: -1, si: ['!wyper_battu', AVANT, '!' + WYPER_BARRE] }),
      adversaire('kamakiri', 17, 13, { troupe: ['arbalete', 'hache', 'arbalete'], noms: ['Kamakiri', 'Guerrier shandia', 'Guerrier shandia'], gagne: ['wyper_battu'], sens: -1, si: ['!wyper_battu', AVANT, WYPER_BARRE] }),
      adversaire('nola', 20, 11, { troupe: ['nola'], noms: ['Nola'], but: 'tenir:3', gagne: ['nola_calmee'], sens: -1, si: ['wyper_battu', '!nola_calmee', AVANT] }),
      { cle: 'ganfall_cite', genre: 'pnj', x: 27, y: 10, sens: -1, si: ['nola_calmee', '!eneru_vu', AVANT], gens: 'ganfall' }, { cle: 'raki', genre: 'pnj', x: 15, y: 16, sens: 1, si: ['wyper_battu'], gens: 'raki' }, { cle: 'aisa_cite', genre: 'pnj', x: 16, y: 16, sens: 1, si: [['aisa_sauvee', APRES]], gens: 'aisa' },
      ...DIALS.dans('shandora'), ...TERRE.dans('shandora'), coffre('coffre_cite', 15, 23), barre('rocher_cite', 'rocher', 16, 25),
    ],
    meubles: [{ meuble: 'colonne', x: 13, y: 8 }, { meuble: 'colonne', x: 28, y: 16, teinte: 1 }, { meuble: 'colonne', x: 14, y: 17, teinte: 2 }, { meuble: 'ruine_avalee', x: 25, y: 19 }, { meuble: 'ruine_avalee', x: 36, y: 15 }],
  };
  const sommet = {
    nom: 'Le sommet de la Tige', sous: 'Plus haut que le ciel', biome: 'neige', semis: 'celeste', taille: [34, 23], graine: 97, fete: { si: [APRES], genre: 'plumes' }, poses: { G: [16, 11], B: [21, 10] }, plus: { G1: { si: [['eneru_vu', APRES]] } },
    teintes: { ...MER, sols: { nu: ['neige', ['#8c8ca4', '#a4a4bc', '#bcbcd0', '#d4d4e4', '#ececf4']], herbe: ['herbe', ['#5c8c5c', '#78a470', '#98bc88', '#bcd4a8', '#dcecc8']], terre: ['sable', ['#8c8c9c', '#a4a4b4', '#bcbccc', '#d4d4e0']] }, soleil: ['#dcdcf4', 2.1, [-3, 9, 2]], ciel: ['#8c90b0', '#484454', 1.25], voute: ['#0c0e20', '#20243c', '#3c4468', '#6c78a0'], brume: ['#40486a', 20, 48], loin: '#30385a', air: ['#d8ecff', 'pluie', 70], eau: ['#30385a', '#4c587c', '#8c9cc0', '#c8d4ec'], bord: '#a4acc6' },
    eclaircie: { si: [APRES], teintes: { ...MER, sols: { nu: ['neige', ['#e8c8a8', '#f4dcc0', '#fcecd8', '#fff8ec', '#ffffff']], terre: ['sable', ['#ecd4b0', '#f4e4c8', '#fcf2e0', '#fffaf0']] }, soleil: ['#ffd890', 3.1, [-7, 5, 3]], ciel: ['#ffe4c4', '#c8b0a8', 1.5], voute: ['#2c64b8', '#6c9cd8', '#f4c89c', '#ffe8bc'], brume: ['#f8e0c4', 26, 60], loin: '#f4d8bc', air: ['#fff0b8', 'poussiere', 80], eau: ['#e8b890', '#f8dcbc', '#fff8e8', '#ffffff'], bord: '#fff4e0' } },
    traits: [['terre', 17, 11, 15.4, 8.6, 0.35], ['boite', 9, 3, 16, 5], ['boite', 8, 8, 18, 8], ['boite', 14, 18, 5, 5, ':'], ['sentier', 16, 21, 16, 12], ['pre', 9, 11, 3, 2], ['pre', 25, 15, 2, 2], ['bois', 6, 12, 4, 6, 0.34], ['bois', 28, 12, 4, 6, 0.34], ['bois', 16, 4, 12, 1, 0.3]],
    choses: [chose('arche', 'arche_maxim', 11, 3, 'Regarder l\'arche', { l: 11, p: 3, fige: true, si: [AVANT] }), chose('cloche_or', 'cloche_or', 14, 4, 'Toucher la cloche', { l: 5, p: 2, si: [APRES] }), chose('boule_or', 'boule_or', 11, 13, 'Regarder la boule d\'or', { si: [APRES] })],
    meubles: [{ meuble: 'nuage', x: 9, y: 16, taille: 1.4 }, { meuble: 'nuage', x: 25, y: 16, teinte: 1, taille: 1.4 }, { meuble: 'tige_bout', x: 11, y: 18, l: 2, p: 2 }],
  };
  // --- les pieces ------------------------------------------------------------------------
  const chez_pagaya = {
    nom: 'Chez Pagaya', sous: 'On s\'essuie les pieds, on s\'excuse, on entre', biome: 'plage', interieur: 'maison', tapis: [{ x: 5, y: 4, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#c8b090', '#dcc8a8', '#ecdcc0', '#faf0dc'], tapis: ['#5c94c4', '#7cb0d8', '#a4ccec', '#d4e8fa'], murs: { haut: '#e8eef8', clair: '#fafcff', bas: ['#a8b8d0', '#c4d0e4', '#dce4f2', '#f4f8ff'] } },
    plan: ['.E..W..F..W..', '.............', '.............', '..t.......t..', '.o........o..', '......t......', '.....o.......', 'p...........1', '.............'], legende: { 1: { genre: 'coffre', cle: 'coffre_pagaya' } },
    choses: [chose('etagere', 'lingots_noland', 9, 2, 'Regarder l\'étagère à dials'), { cle: 'conis_maison', genre: 'pnj', x: 7, y: 4, sens: -1, si: ['berets_battus', AVANT, 'jugement', '!eneru_vu'], gens: 'conis' }],
  };
  const ventre = {
    nom: 'Le ventre du serpent', sous: 'Il a avalé la moitié d\'une ville. Elle est intacte', biome: 'ruines', interieur: 'maison', tapis: [],
    tons: { plancher: ['#5c2430', '#8c3e4a', '#b4606a', '#dc9494'], tapis: ['#8c8454', '#a89c64', '#c4b87c', '#e0d49c'], murs: { haut: '#8c4450', clair: '#b0646c', bas: ['#5c2834', '#743844', '#8c4c56', '#a8646c'] } },
    plan: ['.............', '.............', '.............', '..K.......K..', '.............', '.............', '.K.........K.', 'p...........1', '.............'], legende: { K: ['ruine_avalee', 1, 1, {}], 1: { genre: 'coffre', cle: 'coffre_ventre' } },
    choses: [{ cle: 'aisa', genre: 'pnj', x: 6, y: 5, sens: 1, si: ['!aisa_sauvee', AVANT], gens: 'aisa' }],
  };

  const gens = {
    conis: { nom: 'Conis', id: 'v_conis' }, ganfall: { nom: 'Gan Fall, chevalier du ciel', id: 'v_ganfall' }, aisa: { nom: 'Aisa', id: 'v_aisa' }, raki: { nom: 'Raki', id: 'v_raki' }, satori: { nom: 'Satori, prêtre des billes', id: 'v_satori' },
    kamakiri: { nom: 'Kamakiri', id: 'v_kamakiri' }, wyper_combat: { nom: 'Wyper', id: 'wyper' }, nola: { nom: 'Nola', id: 'nola' }, loup: { nom: 'Un loup du ciel', id: 'b_loup_ciel' }, berets: { nom: 'McKinley, Béret blanc', id: 'v_mckinley' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    conis: [
      { si: ['depart'], dit: ['Vous reviendrez ? ... Non. On ne remonte pas deux fois, je crois. Alors je regarderai en bas, le soir. Heso, là-dessous !'] },
      { si: [APRES], signe: '!', dit: ['Vous partez déjà ? Les Shandia vous cherchent partout. Ils traînent une colonne d\'or grande comme un navire. Ils ont dit : « c\'est un petit merci ».', '... Vous avez vu l\'énorme chose dorée, et vous vous êtes mis à COURIR ? Bon. La sortie est au bout du nuage. Ça descend un peu. Tenez-vous bien.', { choeur: 'ciel_depart', combien: 2 }], choix: [oui('Dire au revoir au ciel', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'ciel_descente' }] })] },
      { si: [DIEU_BARRE], signe: '!', dit: ['He... Heso. (Elle est devenue toute blanche. Son plateau tremble.) Pardon. Vous lui ressemblez TELLEMENT. À lui. À... on ne dit pas son nom.', 'Vous souriez, vous. Il ne sourit jamais comme ça. Alors ce n\'est pas vous. L\'île verte, à l\'est, c\'est chez lui. Personne n\'y va. Personne n\'en revient.', { choeur: 'ciel_dials', combien: 1 }], choix: [oui('Demander ce qu\'il y a, sur l\'île verte', { puis: [{ fait: 'conis_vue' }] })] },
      { signe: '!', dit: ['Heso ! Bienvenue à Skypiea. Je suis Conis. Ici, tout marche avec des coquillages. Celui-là garde le son, celui-là le vent, et celui-là, le parfum de ma mère.', 'L\'île verte, à l\'est ? C\'est Upper Yard. La terre sacrée. Dieu y habite. (Elle baisse la voix.) On n\'y va pas. On ne la montre pas du doigt non plus, s\'il vous plaît.', { choeur: 'ciel_dials', combien: 1 }], choix: [oui('Montrer du doigt, évidemment', { puis: [{ fait: 'conis_vue' }] })] },
    ],
    conis_quai: [
      { signe: '!', dit: ['La barque du corbeau est là. Elle va tout droit chez Dieu. Montez. Votre navire est déjà là-bas : une crevette géante l\'a emporté pendant que vous vous battiez.', '(Ses mains tremblent.) Pourquoi vous ne me demandez pas ? Une fille vous conduit au bord de l\'île interdite, et vous dites MERCI ?', 'C\'est un ordre. On amène les condamnés ici. Si on refuse, il frappe toute l\'île. Alors on sourit, et on vous amène. Fuyez ! FUYEZ ! Je vous en prie !'],
        choix: [oui('« Idiot de Dieu. Il t\'entend, là ? »', { puis: [{ fait: 'jugement' }, { scene: 'ciel_jugement' }] })] },
    ],
    conis_maison: [{ dit: ['Je lui ai désobéi. Tout haut. Et je suis encore là. (Elle regarde ses mains.) C\'est donc ça que ça fait. J\'ai très peur, et j\'ai très envie de recommencer.'] }],
    berets: [{ signe: '!', dit: ['Heso ! Section des Bérets blancs ! Vous êtes entrés sans payer. Septième article ! Amende : dix fois l\'entrée, soit dix milliards d\'extols par personne !', 'Vous refusez ? Alors c\'est un crime de deuxième catégorie. Le ciel ne plaisante pas avec la deuxième catégorie.', { choeur: 'ciel_berets', combien: 1 }], choix: [oui('Régler l\'amende à la main', { puis: [{ combat: 'berets' }] })] }],
    satori: [{ signe: '!', dit: ['Ho ho hooo ! L\'épreuve des billes ! Dix chances sur cent de survie ! Certaines sont pleines de fleurs, certaines sont pleines de serpents, et la grosse, c\'est MOI !', 'Tu vas frapper à gauche. ... Tu vois ? Je le sais AVANT toi ! C\'est le mantra ! Allez, dansez ! Gardes, avec moi !', { choeur: 'ciel_satori', combien: 1 }], choix: [oui('Frapper à gauche quand même, plus vite', { puis: [{ combat: 'satori' }] })] }],
    feu_camp: [
      { si: ['camp'], titre: 'Le feu', dit: ['Les braises sont encore chaudes. Il reste une marmite vide, trois os, et l\'empreinte d\'un loup qui a dansé.'] },
      { titre: 'Le feu', signe: '!', dit: ['Le Merry est là, sur sa mare, près de l\'autel. Tout le monde est là. Le soir tombe. Demain, on cherchera la cité d\'or. Ce soir, il y a de la soupe.', 'Quelqu\'un dit qu\'on ne fait pas de feu en territoire ennemi. Quelqu\'un d\'autre a déjà empilé trois mètres de bûches.'], choix: [oui('Allumer. En GRAND', { puis: [{ fait: 'camp' }, { paie: 1 }, { son: 'feu' }, { scene: 'ciel_camp' }] })] },
    ],
    loup: [{ dit: ['Ouaf. (Il a mangé de la soupe. Il a dansé. Il considère maintenant que tu es une sorte de loup. Pas très réussie, mais gentille.)'] }],
    merry_autel: [
      { si: ['camp'], titre: 'Le Merry', dit: ['La coque est réparée. De travers, avec beaucoup de clous. Et l\'aile de poule a disparu : on lui a rendu sa forme d\'AVANT. Personne à bord ne sait faire ça. Personne à bord ne l\'a fait.'] },
      { titre: 'Le Merry', dit: ['Il est bien là, un peu griffé par la crevette. Le mât a souffert. Il te regarde avec ses gros yeux ronds de mouton.'] },
    ],
    autel: [{ titre: 'L\'autel', dit: ['Des marches, une table, des taches. On y déposait les condamnés. À côté, quelqu\'un a étendu du linge. C\'est ton équipage. C\'est bien.'] }],
    corbeau: [{ titre: 'La barque', dit: ['Une barque à tête de corbeau. Elle remonte la rivière de lait toute seule. Elle a l\'air de savoir où elle va, et de ne pas trouver ça drôle.'] }],
    arbre_1: [{ titre: 'Un arbre', dit: ['Il faudrait quarante bras pour en faire le tour. Il y a une maison dans ses racines. Pas à côté : DEDANS. L\'arbre a grandi autour, sans la casser.'] }],
    mur_cite: [{ titre: 'Le mur', dit: ['Les pierres sont ajustées au cheveu près. Au milieu de la forêt, au milieu du ciel. Et le chemin s\'arrête net contre elles, comme sur la côte de Cricket.'] }],
    wyper_combat: [{ signe: '!', dit: ['(Un homme tatoué, un masque relevé sur le front, un canon plus grand que lui.) Tu marches sur la maison de mon grand-père.', 'Il y a quatre cents ans, on nous l\'a PRISE. Depuis, on meurt pour la revoir. Bérets, prêtres, gens de la mer Bleue : je ne fais pas de différence. Je tire.', { si: ['chef:calgara'], texte: '(Il a ajusté son canon. Puis il a vu ton visage. Il y a une statue, au village, avec ce visage-là. Il tire quand même. Mais il a tremblé.)' }, { choeur: 'ciel_wyper', combien: 1 }], choix: [oui('Ne pas reculer', { puis: [{ combat: 'wyper_combat' }] })] }],
    kamakiri: [{ signe: '!', dit: ['Wyper. WYPER. Toi, avec des gens de la mer Bleue ? Tu nous as fait jurer de tirer sur tout ce qui bouge ici. Tu nous as fait JURER.', 'Alors on tire. C\'est toi qui nous as appris à ne pas trembler. Retire ton masque, au moins. Qu\'on se voie.', { choeur: 'ciel_kamakiri', combien: 1 }], choix: [oui('Retirer son masque', { puis: [{ combat: 'kamakiri' }] })] }],
    nola: [{ signe: '!', dit: ['(Le sol se lève. Ce n\'est pas le sol. C\'est un serpent, bleu comme une nappe, long comme une rue. Il ouvre la bouche. Il y a une colonne, au fond.)', '(Il ne chasse pas. Il se cogne partout, il regarde les ruines, et il CRIE. De grosses larmes roulent sur ses écailles.)', { choeur: 'ciel_nola', combien: 1 }], choix: [oui('Tenir bon jusqu\'à ce qu\'il se calme', { puis: [{ combat: 'nola' }] })] }],
    raki: [{ si: ['aisa_sauvee'], dit: ['Tu l\'as ramenée. (Elle serre la petite contre elle. Très fort. Puis elle la gronde. Très fort aussi.)'] }, { si: ['nola_calmee'], dit: ['Aisa ! Elle était là, à côté de moi ! Le serpent a tout avalé, l\'arbre, le mur, ELLE ! Il dort, la gueule ouverte. S\'il te plaît. Elle est si petite.'] }, { si: [WYPER_BARRE], dit: ['Tu es parti seul, et tu reviens avec des gens de la mer Bleue. Tu as changé, Wyper. En mieux, je crois. ... Attends. Où est Aisa ?'] }, { dit: ['Wyper ne perd pas. Pas comme ça, pas en souriant. Tu es quoi, au juste ? ... Attends. Où est Aisa ?'] }],
    aisa: [{ si: [WYPER_BARRE], signe: '!', dit: ['WYPER ! Je n\'ai pas pleuré ! ... D\'accord, un peu. J\'ai pris de la terre, pour le village. Ne me gronde pas.', 'Il n\'est pas méchant, le serpent. Sa voix dit toujours la même chose : « où sont-ils ? » Il cherche NOS ancêtres. Et il attend une cloche.', 'Dans ta poche, la petite cloche de Cricket fait « ting ». Tout autour de vous, le ventre du serpent s\'arrête de gronder. Il écoute.'], choix: [oui('Lui tendre la main', { puis: [{ fait: 'aisa_sauvee' }, { paie: 1 }] })] }, { signe: '!', dit: ['N\'approche pas ! J\'ai un sac, et je sais m\'en servir ! ... C\'est MOI que tu cherches ? Ici ? Dans son VENTRE ? Mais tu es de la mer Bleue !', 'Il n\'est pas méchant. J\'entends les voix, moi. La sienne dit toujours la même chose : « où sont-ils ? » Il cherche des amis. Et il attend une cloche. Depuis très longtemps.', 'Dans ta poche, la petite cloche de Cricket fait « ting ». Tout autour de vous, le ventre du serpent s\'arrête de gronder. Il écoute.'], choix: [oui('Lui tendre la main', { puis: [{ fait: 'aisa_sauvee' }, { paie: 1 }] })] }],
    aisa_cite: [{ si: [APRES], dit: ['Avant, j\'avais un tout petit sac de terre. C\'était mon trésor. Maintenant, j\'ai une ÎLE. Je ne sais pas du tout où la ranger.'] }, { dit: ['Il y a une voix, là-haut. Très forte. Elle ne parle à personne. Elle rit. ... Je n\'aime pas quand elle s\'arrête.'] }],
    ganfall_cite: [
      { si: ['aisa_sauvee'], dit: ['Il ne reste presque plus de voix dans cette forêt. Il compte les vivants, comme on compte des pièces. Lis cette pierre, si l\'un de vous le peut. Vite.'] },
      { dit: ['Un enfant dans ce serpent ! Va ! Je garde la place. J\'ai été Dieu, moi aussi, avant lui. Un tout petit Dieu, avec un potager. C\'était mieux.'] },
    ],
    poneglyphe: [
      { si: [APRES], titre: 'La pierre', dit: ['« Nous gardons la vérité, au son de la grande cloche. » Dessous, une main d\'enfant a dessiné un serpent, un homme avec une châtaigne sur la tête, et un autre qui rit.'] },
      { si: ['eneru_vu'], titre: 'La pierre', dit: ['La foudre l\'a frappée trois fois. Elle n\'a pas une égratignure. Elle en a vu d\'autres. La Tige, à l\'est. Là-haut. Vite.'] },
      { si: ['aisa_sauvee'], signe: '!', titre: 'La pierre', dit: ['Un cube noir, plein de signes. « Nous gardons la vérité, au son de la grande cloche. » Et la cloche ? Elle n\'est pas ici. Le jour où l\'île est montée, elle est montée PLUS HAUT.', { si: ['equipe:robin'], qui: 'robin', texte: 'Ce n\'est pas une menace, ni une arme. C\'est une promesse. Des gens sont morts pour qu\'on puisse la lire aujourd\'hui.' }, 'Derrière toi, quelqu\'un applaudit. Tout doucement. L\'air se met à sentir le métal.'], choix: [oui('Se retourner', { puis: [{ fait: 'eneru_vu' }, { paie: 1 }, { scene: 'ciel_dieu' }] })] },
      { titre: 'La pierre', dit: ['Un cube noir, plus vieux que la ville. Personne n\'a le temps de le lire : quelque part, un serpent dort la bouche ouverte, avec une petite fille dedans.'] },
    ],
    temple: [{ titre: 'Le temple', dit: ['On a gratté l\'or des marches. Tout ce qui brillait est parti. Il n\'a laissé que le plus haut degré. Trop de fatigue, sans doute, même pour un dieu.'] }],
    tige: [{ si: [APRES], titre: 'La Tige géante', dit: ['Elle penche beaucoup, maintenant. Elle tient encore. Il y a une entaille dedans, de la largeur d\'une épaule cassée.'] }, { titre: 'La Tige géante', dit: ['Une plante. Large comme une tour, haute comme... tu ne sais pas. Elle traverse les nuages. Tu renverses la tête, et tes jambes lâchent avant que tu aies vu le bout.'] }],
    arche: [{ titre: 'L\'arche Maxim', dit: ['Tout l\'or de la cité est là-dedans. Une coque, des roues, un visage qui te regarde de haut. Elle ne vole pas : elle est portée par des éclairs. Et elle crache des nuages noirs.'] }],
    cloche_or: [{ titre: 'La cloche d\'or', dit: ['Tu poses la main dessus. Elle vibre encore. Tout en bas, sous dix mille mètres de nuages, il y a un vieux têtu, une demi-maison et un château en planches. Il a entendu. Tu le sais.'] }],
    boule_or: [{ titre: 'La boule d\'or', dit: ['L\'empreinte d\'un bras, au milieu. Le tien. Tu essaies de la soulever. Tu te demandes sérieusement comment tu as fait.'] }],
    etagere: [
      { si: [...DIALS.faits, '!dials_ranges'], signe: '?', titre: 'L\'étagère', dit: ['Tu poses les trois dials : le rire, la mer, le soleil. Quelqu\'un pousse la porte et s\'arrête net. C\'est Pagaya. « C\'est Conis, à quatre ans. On l\'avait PERDU. Oh. Excusez-moi. »'], puis: [{ fait: 'dials_ranges' }, { paie: 2 }, { gain: { ecus: 170, xp: 100 } }] },
      { si: ['dials_ranges'], titre: 'L\'étagère', dit: ['Trois coquillages, bien rangés. Le premier est un peu plus usé que les autres. On doit l\'écouter tous les soirs.'] },
      { titre: 'L\'étagère', dit: ['Des dials par dizaines, chacun avec son étiquette. Trois places sont vides : « son », « odeur », « lumière ». Sous la première, c\'est écrit : « perdu. Pardon. »'], puis: [{ fait: 'dials_vus' }] },
    ],
    ganfall_potager: [
      { si: [...TERRE.faits, '!terre_rendue'], signe: '?', dit: ['De la VEARTH ! Trois sacs ! (Il y plonge les mains. Il a soixante-dix ans, et il en a six.) Un nuage, ça ne fait rien pousser. Il a tout, le nuage, sauf la mémoire.', 'Voilà pourquoi on s\'est battus quatre cents ans. Pour ça. Regarde : de la poussière. Elle est magnifique. Tiens, prends une citrouille. PRENDS.'], puis: [{ fait: 'terre_rendue' }, { paie: 2 }, { gain: { planches: 8, xp: 90 } }] },
      { si: ['terre_rendue'], dit: ['Elles ont poussé dans la nuit. Celle de droite s\'appelle Pierre, comme mon oiseau. Il est très vexé.'] }, { si: ['terre_vue'], dit: ['Deux sacs dans la forêt d\'Upper Yard, un dans la cité. De la noire, de la rousse, de la dorée. Une citrouille, c\'est difficile. C\'est noble.'] },
      { signe: '?', dit: ['Gan Fall, chevalier du ciel. Mon épée est à louer, cinq millions d\'extols le coup de sifflet. Le premier est gratuit. Tu l\'as déjà utilisé, je crois.', 'Ce que je fais ? Des citrouilles. Dans un nuage. Elles sont grosses comme des noix. Il me faudrait de la vraie terre. Trois sacs. Mais elle ne se trouve que LÀ-BAS.'], puis: [{ fait: 'terre_vue' }] },
    ],
    potager: [{ si: ['terre_rendue'], titre: 'Le potager', dit: ['Elles sont énormes. Elles sont ORANGE. Un voisin est venu les regarder avec une chaise.'] }, { titre: 'Le potager', dit: ['Trois citrouilles minuscules, dans une poignée de terre. Chacune a un petit parapluie. Il ne pleut jamais ici.'] }],
  };

  return {
    lieux: { chez_pagaya, foret_ciel, shandora, ventre, sommet }, gens, scenes: { ...DIALS.scenes, ...TERRE.scenes, ...histoire },
    acquis: ['conis_vue', 'berets_battus', 'jugement', 'garde_battue', 'camp', 'foudre_passee', 'wyper_battu', 'nola_calmee', 'aisa_sauvee', 'eneru_vu'],
    meubles: [{ meuble: 'barque_corbeau', x: 40, y: 13, l: 2, plat: true }],
    fete: { si: [APRES], genre: 'guirlandes' },
    embleme: { genre: 'chose', modele: 'tige_geante', x: 37, y: 1, l: 3, p: 2 },
    batiments: [maison('pagaya_maison', 23, 6, 5, 0, { type: 'goutte', dans: 'chez_pagaya' }), maison('maison_ange', 28, 6, 4, 1, { type: 'feuille', ferme: 'Une maison ronde, blanche, un peu molle. On a posé un coquillage sur le seuil. Tu frappes, il répond : « nous sommes sortis ».' }), maison('cafe_ange', 19, 6, 4, 2, { type: 'tasse', ferme: [{ si: [APRES], texte: 'Le café des anges. On a mis toutes les tables dehors. Une pancarte dit : « ouvert, pour toujours ».' }, 'Le café des anges. Fermé. Sur la porte : « Pardon. Dieu a dit de ne pas rire après midi. »'] })],
    chemins: [
      { de: 'ile', a: 'foret_ciel', porte: { x: 39, y: 12, modele: 'portique', invite: 'Prendre la barque du corbeau', serrure: [['jugement', APRES]], ferme: 'Une barque noire, à tête de corbeau. Elle attend. Il n\'y a personne dedans, et personne ne la regarde. Parle aux gens d\'ici, d\'abord.' }, sortie: { x: 0, y: 15, sens: 'ouest', l: 3 } },
      { de: 'foret_ciel', a: 'shandora', porte: { x: 40, y: 11, modele: 'portique', invite: 'Entrer dans les ruines', serrure: [['foudre_passee', APRES]], ferme: 'Au bout du ravin, il y a des pierres taillées. Entre elles et toi, le sol est noir, et il fume.' }, sortie: { x: 0, y: 13, sens: 'ouest', l: 3 } },
      { de: 'shandora', a: 'sommet', porte: { x: 32, y: 11, modele: 'portique', invite: 'Grimper à la Tige', serrure: [['eneru_vu', APRES]], ferme: 'La Tige monte à travers les nuages. Rien ne presse. Rien ne presse encore.' }, sortie: { x: 14, y: 22, sens: 'sud', l: 5 } },
    ],
    choses: [
      { cle: 'conis', genre: 'pnj', x: 22, y: 12, sens: -1, si: [['!conis_vue', APRES]], gens: 'conis' }, { cle: 'conis_quai', genre: 'pnj', x: 37, y: 11, sens: -1, si: ['berets_battus', '!jugement', AVANT], gens: 'conis' },
      adversaire('berets', 26, 13, { troupe: ['arbalete', 'hache', 'arbalete'], noms: ['McKinley', 'Béret blanc', 'Béret blanc'], gagne: ['berets_battus'], sens: -1, si: ['conis_vue', '!berets_battus', AVANT] }),
      { cle: 'ganfall_potager', genre: 'pnj', x: 28, y: 17, sens: -1, si: ['jugement', ['!nola_calmee', APRES]], gens: 'ganfall' }, chose('potager', 'potager', 26, 17, 'Regarder le potager', { l: 2 }), ...DIALS.dans('ile'),
    ],
    histoire: {
      nom: 'La cloche du ciel', bilan: 'Un dieu tombé de son nuage, une guerre de quatre cents ans finie, et une note d\'or que toute la mer a entendue.', etapes: [
        { fin: ['conis_vue'], texte: 'Quelqu\'un joue de la harpe sur la place. Va lui parler.', ou: 'conis' }, { fin: ['berets_battus'], texte: 'Des hommes en béret rampent vers toi. Écoute-les. Ou non.', ou: 'berets' }, { fin: ['jugement'], texte: 'Conis t\'attend au bout du ponton, à l\'est.', ou: 'conis_quai' },
        { fin: ['garde_battue'], texte: 'Prends la barque du corbeau. Le Merry est à Upper Yard.', ou: 'satori' }, { fin: ['camp'], texte: 'Tout le monde est vivant. Allume le feu, près de l\'autel.', ou: 'feu_camp' }, { fin: ['foudre_passee'], texte: 'Traverse le ravin, à l\'est, entre deux éclairs.', ou: 'mur_cite' },
        { fin: ['wyper_battu'], texte: 'La cité d\'or est là. Quelqu\'un la garde.', ou: [[WYPER_BARRE, 'wyper_combat'], ['wyper_battu', 'kamakiri']] }, { fin: ['nola_calmee'], texte: 'Le sol bouge. Ce n\'est pas le sol.', ou: 'nola' }, { fin: ['aisa_sauvee'], texte: 'Le serpent dort, la gueule ouverte. Va chercher Aisa.', ou: 'aisa' },
        { fin: ['eneru_vu'], texte: 'Une pierre noire, au nord de la place. Va la lire.', ou: 'poneglyphe' }, { fin: [APRES], texte: 'Eneru va effacer l\'île. Grimpe à la Tige géante.', ou: 'G1' }, { fin: ['depart'], texte: 'La cloche a sonné. Va dire au revoir à Conis, à Angel Island.', ou: 'conis' },
      ],
    },
    quetes: [
      { cle: 'dials', nom: 'Le rire dans le coquillage', si: ['dials_vus'], etapes: [{ fin: DIALS.faits, texte: 'Trois dials perdus : à Angel Island, à Upper Yard, à Shandora. {n} sur 3.', ou: DIALS.faits.map((f, i) => [f, 'coquille_' + (i + 1)]) }, { fin: ['dials_ranges'], texte: 'Range les dials sur l\'étagère, chez Pagaya.', ou: 'etagere' }], bilan: 'Le rire est revenu à la maison. Il avait gardé le même âge.' },
      { cle: 'vearth', nom: 'De la terre pour les citrouilles', si: ['terre_vue'], etapes: [{ fin: TERRE.faits, texte: 'Trois sacs de terre : deux à Upper Yard, un à Shandora. {n} sur 3.', ou: TERRE.faits.map((f, i) => [f, 'terre_' + (i + 1)]) }, { fin: ['terre_rendue'], texte: 'Donne la terre à Gan Fall, près de son potager.', ou: 'ganfall_potager' }], bilan: 'Trois sacs de terre, et un vieux dieu qui rit comme un enfant.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_VOLIERE;
