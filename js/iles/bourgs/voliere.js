// Skypiea : la plage des anges, la terre sacree et ses epreuves, la cite d'or, la gueule d'un serpent de quatre cents ans, et le sommet de la Tige geante.
// Conis, Pagaya, Gan Fall, Aisa, Wyper, McKinley, Satori, Eneru et Nola viennent du manga ; les paroles et les deux petites quetes sont de nous.
var BOURG_VOLIERE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Eneru et Wyper peuvent tenir la barre : l'histoire se raconte alors de leur cote.
  const AVANT = '!ile:voliere', APRES = 'ile:voliere', DIEU_BARRE = 'chef:eneru', WYPER_BARRE = 'chef:wyper';

  const DIALS = semer('coquille', { modele: 'dial', invite: 'Ramasser le dial', titre: 'Un dial', son: 'cristal' }, [
    { zone: 'ile', x: 35, y: 9, si: ['dials_vus'], plus: { teinte: 0 }, dit: 'Un coquillage qui garde les sons. Tu l\'approches de ton oreille : une petite fille rit. C\'est tout. Quelqu\'un doit le chercher partout.' },
    { zone: 'foret_ciel', x: 9, y: 8, si: ['dials_vus'], plus: { teinte: 1 }, dit: 'Un coquillage qui garde les odeurs. Tu appuies. Ça sent la mer. La vraie, celle d\'en bas, avec le sel et le poisson.' },
    { zone: 'shandora', x: 34, y: 20, si: ['dials_vus'], plus: { teinte: 2 }, dit: 'Un coquillage qui garde la lumière. Il a pris le soleil pendant quatre cents ans. Tu appuies : toute la ruelle devient dorée.' },
  ]);
  const TERRE = semer('terre', { modele: 'sac_terre', invite: 'Remplir le sac', titre: 'De la vraie terre', son: 'pas' }, [
    { zone: 'foret_ciel', x: 7, y: 21, si: ['terre_vue'], dit: 'De la terre noire, entre deux racines. Elle colle aux doigts. Un ver de terre te regarde partir avec sa maison.' },
    { zone: 'foret_ciel', x: 24, y: 22, si: ['terre_vue'], dit: 'De la terre rousse, pleine de feuilles. Elle sent la pluie. Pourtant, ici, il ne pleut jamais.' },
    { zone: 'shandora', x: 9, y: 20, si: ['terre_vue'], dit: 'De la terre dorée, au pied d\'un mur. Il y a vraiment un peu d\'or dedans.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'voliere', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const MER = { eau: ['#a8c8ea', '#d0e2f4', '#ffffff', '#ffffff'], bord: '#ffffff', loin: '#d4e6f8' };
  const foret_ciel = {
    nom: 'Upper Yard', sous: 'La terre sacrée. Interdite. Donc intéressante', biome: 'jungle', semis: 'futaie', taille: [43, 28], graine: 73,
    teintes: { ...MER, sols: { nu: ['terre', ['#6a5236', '#846a46', '#a0855a', '#bca274']], herbe: ['herbe', ['#255a34', '#387440', '#58924c', '#88b85c', '#bcdc80']], terre: ['terre', ['#7a5c3c', '#967450', '#b08e64', '#ccac80']] }, soleil: ['#fff4d0', 2.7, [-4, 9, 3]], ciel: ['#c4e8f4', '#5c7c58', 1.4], voute: ['#1668cc', '#3c96e6', '#8cccf6', '#e8f6ff'], brume: ['#c4dcd4', 22, 50], air: ['#f4ffd8', 'poussiere', 60] },
    traits: [
      ['terre', 21, 14.4, 20, 11.8, 0.3], ['mont', 21, 1.6, 17, 1.8], ['boite', 4, 5, 9, 4, '~'], ['boite', 14, 4, 9, 7], ['boite', 26, 7, 14, 3, '^'], ['boite', 27, 10, 13, 3, ':'], ['boite', 28, 13, 15, 2, '~'], ['boite', 23, 9, 5, 5], ['boite', 0, 15, 4, 3, ':'],
      ['sentier', 2, 16, 12, 16, 18, 12], ['sentier', 18, 12, 27, 11], ['sentier', 12, 16, 22, 21], ['boite', 39, 10, 4, 3, ':'], ['enclos', 32, 17, 6, 5, 35], ['pre', 12, 20, 3, 2], ['pre', 24, 18, 3, 2], ['bois', 18, 20, 16, 7, 0.3], ['bois', 8, 11, 7, 4, 0.24], ['bois', 24, 6, 10, 4, 0.3], ['rocaille', 20, 18, 15, 6, 0.03]],
    epreuve: { fait: 'foudre_passee', si: ['camp', AVANT], genre: 'souffles', nom: 'Le doigt de Dieu', but: 'mur_cite', bravo: 'Le dernier éclair tombe derrière toi. Sous ta main, il y a un mur. Un mur TAILLÉ. Quelqu\'un a vécu ici, il y a très, très longtemps.', puis: [{ paie: 1 }, { gain: { ecus: 120, xp: 110 } }] },
    choses: [
      { cle: 'mur_cite', genre: 'chose', modele: 'colonne', x: 38, y: 10, jeu: true, invite: 'Toucher le mur' }, chose('corbeau', 'barque_corbeau', 4, 18, 'Regarder la barque', { l: 2, plat: true }), chose('autel', 'autel_ciel', 15, 4, 'Regarder l\'autel', { l: 4, p: 3, fige: true }),
      { cle: 'merry_autel', genre: 'chose', modele: 'merry', x: 5, y: 6, l: 6, p: 2, plat: true, invite: 'Monter voir le Merry', acces: { dx: 0, dy: 3 }, si: ['jugement', AVANT] },
      adversaire('satori', 12, 14, { troupe: ['hache', 'arbalete', 'hache'], noms: ['Soldat divin', 'Archer divin', 'Soldat divin'], gagne: ['garde_battue'], sens: -1, si: ['!garde_battue', AVANT] }),
      chose('feu_camp', 'feu_ciel', 20, 9, 'Allumer le feu', { si: ['garde_battue'] }), { cle: 'loup', genre: 'pnj', x: 22, y: 9, sens: -1, si: ['camp'], gens: 'loup' },
      chose('arbre_1', 'arbre_ciel', 11, 10, 'Regarder l\'arbre', { l: 2, fige: true, si: [] }), ...DIALS.dans('foret_ciel'), ...TERRE.dans('foret_ciel'), coffre('coffre_foret', 34, 19), barre('ronces_foret', 'ronces', 35, 21)],
    meubles: [{ meuble: 'massif', x: 8, y: 19 }, { meuble: 'massif', x: 29, y: 20 }, { meuble: 'lianes', x: 13, y: 9 }],
  };
  const ORAGE = { soleil: ['#a8b8e0', 1.9, [-4, 9, 2]], ciel: ['#7c8cb4', '#3c4458', 1.25], voute: ['#1c2038', '#343c5c', '#566488', '#8494ac'], brume: ['#5c6884', 22, 50], air: ['#c8e4ff', 'pluie', 40] };
  const shandora = {
    nom: 'Shandora', sous: 'La cité d\'or. Il manque l\'or. Presque tout', biome: 'ruines', semis: 'shandora', taille: [43, 30], graine: 89, fete: { si: ['depart'], genre: 'lampions' },
    teintes: { ...MER, ...ORAGE, sols: { nu: ['terre', ['#6c5c40', '#887650', '#a49066', '#c0ac80']], herbe: ['herbe', ['#2f6038', '#447a44', '#689850', '#98bc60', '#c8dc88']], terre: ['dalle', ['#7c7860', '#989478', '#b4b090', '#d0ccac']], dalle: ['dalle', ['#8c8468', '#a8a080', '#c4bc98', '#e0d8b4']], crete: ['roche', ['#5c5c50', '#7a7a68', '#9c9c86', '#c0c0a8']] } },
    eclaircie: { si: [APRES], teintes: { soleil: ['#ffe4a4', 3, [-6, 6, 3]], ciel: ['#ffe8c0', '#8c8460', 1.45], voute: ['#2c78c4', '#64acdc', '#f0d4a4', '#ffecc0'], brume: ['#f0dcb4', 24, 56], air: ['#ffe8a0', 'poussiere', 90] } },
    traits: [
      ['terre', 21, 15, 20, 12.6, 0.3], ['mont', 21, 1.6, 18, 1.8], ['boite', 13, 7, 16, 11, '_'], ['boite', 0, 13, 5, 3, ':'], ['sentier', 2, 14, 13, 14], ['sentier', 21, 17, 21, 24, 32, 24, 32, 13], ['sentier', 29, 12, 32, 12], ['boite', 30, 8, 7, 5], ['boite', 5, 6, 8, 7], ['enclos', 13, 21, 6, 5, 16],
      ['pre', 8, 20, 3, 3], ['pre', 36, 18, 3, 3], ['bois', 21, 21, 18, 6, 0.24], ['bois', 37, 12, 4, 7, 0.24], ['bois', 8, 5, 8, 3, 0.2], ['rocaille', 21, 20, 16, 6, 0.04]],
    batiments: [{ cle: 'gueule', modele: 'gueule_nola', x: 5, y: 7, l: 5, p: 3, porte: 2, dans: 'ventre', si: ['nola_calmee', '!eneru_vu', AVANT], invite: 'Entrer dans la gueule' }],
    choses: [
      { cle: 'corps_nola', genre: 'chose', modele: 'corps_nola', x: 5, y: 5, l: 7, p: 2, invite: '', decor: true, fige: true, si: ['nola_calmee', '!eneru_vu', AVANT] },
      chose('temple', 'temple_or', 17, 3, 'Regarder le temple', { l: 7, p: 3, fige: true }), chose('poneglyphe', 'poneglyphe', 25, 7, 'Lire la pierre', { l: 3 }), chose('tige', 'tige_geante', 31, 8, 'Lever la tête', { l: 3, p: 2, fige: true }),
      adversaire('wyper_combat', 17, 13, { troupe: ['wyper', 'arbalete', 'hache'], noms: ['Wyper', 'Guerrier shandia', 'Guerrier shandia'], gagne: ['wyper_battu'], sens: -1, si: ['!wyper_battu', AVANT, '!' + WYPER_BARRE] }),
      adversaire('kamakiri', 17, 13, { troupe: ['arbalete', 'hache', 'arbalete'], noms: ['Kamakiri', 'Guerrier shandia', 'Guerrier shandia'], gagne: ['wyper_battu'], sens: -1, si: ['!wyper_battu', AVANT, WYPER_BARRE] }),
      adversaire('nola', 20, 11, { troupe: ['nola'], noms: ['Nola'], but: 'tenir:3', gagne: ['nola_calmee'], sens: -1, si: ['wyper_battu', '!nola_calmee', AVANT] }),
      { cle: 'ganfall_cite', genre: 'pnj', x: 27, y: 10, sens: -1, si: ['nola_calmee', '!eneru_vu', AVANT], gens: 'ganfall' }, { cle: 'raki', genre: 'pnj', x: 15, y: 16, sens: 1, si: ['wyper_battu'], gens: 'raki' }, { cle: 'aisa_cite', genre: 'pnj', x: 16, y: 16, sens: 1, si: [['aisa_sauvee', APRES]], gens: 'aisa' },
      ...DIALS.dans('shandora'), ...TERRE.dans('shandora'), coffre('coffre_cite', 15, 23), barre('rocher_cite', 'rocher', 16, 25)],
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
      { si: ['depart'], dit: ['On ne remonte pas deux fois au ciel, je crois. Alors, le soir, je regarderai en bas, et je vous ferai signe. Heso !'] },
      { si: [APRES], signe: '!', dit: ['Vous partez déjà ? Les Shandia vous cherchent partout. Ils traînent une colonne en or, grande comme un navire. C\'est pour vous dire merci.', '... Vous avez vu l\'énorme chose dorée, et vous vous êtes mis à COURIR ? Bon. La sortie est au bout du nuage. Ça descend un peu. Tenez-vous bien.', { choeur: 'ciel_depart', combien: 2 }], choix: [oui('Dire au revoir au ciel', { puis: [{ fait: 'depart' }, { paie: 1 }, { scene: 'ciel_descente' }] })] },
      { si: [DIEU_BARRE], signe: '!', dit: ['He... Heso. Pardon. Vous lui ressemblez TELLEMENT. À lui. À... on ne dit pas son nom.', 'Mais vous, vous souriez gentiment. Alors ce n\'est pas lui. L\'île verte, à l\'est, c\'est chez lui. Personne n\'y va. Personne n\'en revient.', { choeur: 'ciel_dials', combien: 1 }], choix: [oui('Demander ce qu\'il y a, sur l\'île verte', { puis: [{ fait: 'conis_vue' }] })] },
      { signe: '!', dit: ['Heso ! Ça veut dire bonjour. Bienvenue à Skypiea ! Je suis Conis. Ici, on vit avec des coquillages, les dials. Celui-là garde les sons, celui-là le vent, et celui-là, le parfum de ma mère.', 'L\'île verte, à l\'est ? C\'est la terre sacrée. Dieu habite là-bas. On n\'y va pas. Et ne la montrez pas du doigt, s\'il vous plaît. Il voit tout.', { choeur: 'ciel_dials', combien: 1 }], choix: [oui('Montrer du doigt, évidemment', { puis: [{ fait: 'conis_vue' }] })] }],
    conis_quai: [
      { signe: '!', dit: ['Une crevette géante a emporté votre navire sur la terre sacrée. Montez dans cette barque à tête de corbeau. Elle y va toute seule.', 'Pourquoi vous ne me demandez rien ? Une fille vous envoie sur une île interdite, et vous lui dites MERCI ?', 'C\'est un piège ! Dieu nous ordonne d\'envoyer les étrangers là-bas. Si on refuse, il nous tue. Alors on sourit, et on obéit. Fuyez ! Je vous en supplie, FUYEZ !'],
        choix: [oui('« Idiot de Dieu. Il t\'entend, là ? »', { puis: [{ fait: 'jugement' }, { scene: 'ciel_jugement' }] })] }],
    conis_maison: [{ dit: ['J\'ai désobéi. Tout haut. Et je suis encore là. ... J\'ai très peur, et j\'ai très envie de recommencer.'] }],
    berets: [{ signe: '!', dit: ['Heso ! Nous sommes les Bérets blancs, la police du ciel ! Vous êtes entrés sans payer ! Amende : dix milliards d\'extols par personne !', 'Vous refusez ? Alors vous êtes des criminels ! On va vous livrer à Dieu !', { choeur: 'ciel_berets', combien: 1 }], choix: [oui('Régler l\'amende à la main', { puis: [{ combat: 'berets' }] })] }],
    satori: [{ signe: '!', dit: ['Ho ho hooo ! Je suis Satori, un prêtre de Dieu ! Voici l\'épreuve des billes ! Certaines sont pleines de fleurs, d\'autres sont pleines de serpents ! Dix chances sur cent de survivre !', 'Tu vas frapper à gauche. ... Tu vois ? Je le sais AVANT toi ! C\'est le mantra : j\'entends ce que tu vas faire ! Gardes, avec moi !', { choeur: 'ciel_satori', combien: 1 }], choix: [oui('Frapper à gauche quand même, plus vite', { puis: [{ combat: 'satori' }] })] }],
    feu_camp: [
      { si: ['camp'], titre: 'Le feu', dit: ['Les braises sont encore chaudes. Il reste une marmite vide, trois os, et les traces d\'un loup qui a dansé.'] },
      { titre: 'Le feu', signe: '!', dit: ['Le Merry est là, près du vieil autel, et tout le monde est en vie. Cette forêt cache peut-être la cité d\'or de Noland. Vous la chercherez demain. Ce soir, il y a de la soupe.', 'Quelqu\'un dit qu\'on ne fait pas de feu chez l\'ennemi. Quelqu\'un d\'autre a déjà empilé trois mètres de bûches.'], choix: [oui('Allumer. En GRAND', { puis: [{ fait: 'camp' }, { paie: 1 }, { son: 'feu' }, { scene: 'ciel_camp' }] })] }],
    loup: [{ dit: [{ recit: 'Le loup a mangé de la soupe, et il a dansé. Maintenant, il pense que tu es une sorte de loup. Pas très réussie, mais gentille.' }] }],
    merry_autel: [
      { si: ['camp'], titre: 'Le Merry', dit: ['La coque est réparée. De travers, avec beaucoup de clous. Et les ailes de poule ont disparu : le Merry a retrouvé sa forme d\'AVANT. Personne à bord ne sait faire ça. Alors qui est venu, cette nuit ?'] },
      { titre: 'Le Merry', dit: ['Il est bien là, un peu griffé par la crevette. Le mât est abîmé. Il te regarde avec ses gros yeux de mouton.'] }],
    autel: [{ titre: 'L\'autel', dit: ['Des marches, une table, des taches. C\'est là qu\'on livrait les condamnés à Dieu. Ton équipage y a étendu son linge. C\'est bien.'] }],
    corbeau: [{ titre: 'La barque', dit: ['Une barque à tête de corbeau. Elle remonte la rivière de nuages toute seule. Elle a l\'air de savoir où elle va.'] }],
    arbre_1: [{ titre: 'Un arbre', dit: ['Cet arbre a poussé autour d\'une maison. Enfin, d\'une MOITIÉ de maison. Et l\'autre moitié... tu l\'as déjà vue. C\'est celle de Cricket !'] }],
    mur_cite: [{ titre: 'Le mur', dit: ['Un mur de vieilles pierres, en pleine forêt, en plein ciel. Le chemin s\'arrête net devant, exactement comme sur la côte de Cricket.'] }],
    wyper_combat: [{ signe: '!', dit: ['Je suis Wyper, guerrier des Shandia. Et toi, tu marches sur la terre de mes ancêtres.', 'Quand cette île est montée au ciel, les gens d\'ici nous l\'ont PRISE. Depuis quatre cents ans, on meurt pour la reprendre. Toi, les prêtres, les Bérets blancs : pour moi, c\'est pareil. Je tire.', { si: ['chef:calgara'], texte: '... Ce visage. Il y a une statue, au village, avec ce visage-là. Calgara, notre ancêtre. ... Tu peux lui ressembler. Je tire quand même.' }, { choeur: 'ciel_wyper', combien: 1 }], choix: [oui('Ne pas reculer', { puis: [{ combat: 'wyper_combat' }] })] }],
    kamakiri: [{ signe: '!', dit: ['Wyper. WYPER ! Toi, avec des gens d\'en bas ? Tu nous as fait jurer de tirer sur tous les étrangers. Tu nous as fait JURER !', 'Alors on tire. C\'est toi qui nous as appris à ne pas trembler. Retire ton masque, au moins. Que je voie ton visage.', { choeur: 'ciel_kamakiri', combien: 1 }], choix: [oui('Retirer son masque', { puis: [{ combat: 'kamakiri' }] })] }],
    nola: [{ signe: '!', dit: [{ recit: 'Le sol se soulève. Ce n\'est pas le sol. C\'est un serpent bleu, long comme une rue. Il ouvre la bouche.' }, { recit: 'Il n\'attaque pas. Il se cogne partout, il regarde les ruines, et il CRIE. De grosses larmes roulent sur ses écailles. Qu\'est-ce qu\'il cherche ?' }, { choeur: 'ciel_nola', combien: 1 }], choix: [oui('Tenir bon jusqu\'à ce qu\'il se calme', { puis: [{ combat: 'nola' }] })] }],
    raki: [{ si: ['aisa_sauvee'], dit: ['Tu l\'as ramenée ! ... Aisa ! Ne me refais JAMAIS ça ! Tu m\'entends ? JAMAIS !'] }, { si: ['nola_calmee'], dit: ['Aisa était là, à côté de moi ! Le serpent a tout avalé : l\'arbre, le mur, ELLE ! Il s\'est endormi, la bouche ouverte. S\'il te plaît. C\'est une enfant.'] }, { si: [WYPER_BARRE], dit: ['Tu es parti tout seul, et tu reviens avec des gens d\'en bas. Tu as changé, Wyper. En mieux, je crois. ... Attends. Où est Aisa ?'] }, { dit: ['Tu as battu Wyper ? Et il... il SOURIT ? Tu es qui, au juste ? ... Attends. Où est Aisa ?'] }],
    aisa: [{ si: [WYPER_BARRE], signe: '!', dit: ['WYPER ! Je n\'ai pas pleuré ! ... D\'accord, un peu. J\'étais venue chercher de la terre, pour le village.', 'Il n\'est pas méchant, le serpent. J\'entends sa voix. Elle dit toujours la même chose : « Où sont-ils ? » Il cherche nos ancêtres. Et il attend qu\'une cloche sonne.', { recit: 'Dans ta poche, la petite cloche de Cricket fait « ting ». Tout autour de vous, le serpent s\'arrête de trembler. Il écoute.' }], choix: [oui('Lui tendre la main', { puis: [{ fait: 'aisa_sauvee' }, { paie: 1 }] })] }, { signe: '!', dit: ['N\'approche pas ! Je sais me battre ! ... C\'est MOI que tu viens chercher ? Dans le ventre d\'un SERPENT ? Mais tu ne me connais même pas !', 'Il n\'est pas méchant. Moi, j\'entends les voix. La sienne dit toujours la même chose : « Où sont-ils ? » Il cherche ses amis. Et il attend qu\'une cloche sonne, depuis très longtemps.', { recit: 'Dans ta poche, la petite cloche de Cricket fait « ting ». Tout autour de vous, le serpent s\'arrête de trembler. Il écoute.' }], choix: [oui('Lui tendre la main', { puis: [{ fait: 'aisa_sauvee' }, { paie: 1 }] })] }],
    aisa_cite: [{ si: [APRES], dit: ['Avant, j\'avais un tout petit sac de terre. C\'était mon trésor. Maintenant, on a une ÎLE entière. Je ne sais pas du tout où la ranger.'] }, { dit: ['J\'entends une voix, là-haut. Très forte. Elle rit toute seule. ... Je n\'aime pas quand elle s\'arrête.'] }],
    ganfall_cite: [
      { si: ['aisa_sauvee'], dit: ['Il ne reste presque plus personne debout, dans cette forêt. Eneru compte les survivants. La pierre noire, au nord, parle de la cloche d\'or. Allez la voir, vite.'] },
      { dit: ['Une enfant dans ce serpent ! Va ! Je garde la place. ... Avant Eneru, leur Dieu, c\'était moi. Un tout petit Dieu, avec un potager. C\'était mieux.'] }],
    poneglyphe: [
      { si: [APRES], titre: 'La pierre', dit: ['« Nous gardons la vérité, et la cloche veille sur elle. » Dessous, un enfant a dessiné un serpent, et deux hommes qui rient ensemble : Noland et Calgara.'] },
      { si: ['eneru_vu'], titre: 'La pierre', dit: ['La foudre l\'a frappée trois fois, et elle n\'a pas une égratignure. Eneru est en haut de la plante géante, à l\'est. Vite !'] },
      { si: ['aisa_sauvee'], signe: '!', titre: 'La pierre', dit: ['Une pierre noire, couverte de signes. Comme sous le palais d\'Alabasta ! Et un dessin : une cloche immense. Elle n\'est pas ici. Quand l\'île est montée au ciel, la cloche est montée ENCORE PLUS HAUT.', { si: ['equipe:robin'], qui: 'robin', texte: 'C\'est un ponéglyphe. Il dit : « Nous gardons la vérité. » Des gens sont morts pour que cette phrase ne disparaisse pas. Quelle vérité ? Ce n\'est pas écrit. Il faudra trouver les autres pierres.' }, 'Derrière toi, quelqu\'un applaudit, tout doucement. L\'air sent l\'orage.'], choix: [oui('Se retourner', { puis: [{ fait: 'eneru_vu' }, { paie: 1 }, { scene: 'ciel_dieu' }] })] },
      { titre: 'La pierre', dit: ['Une pierre noire, couverte de signes, comme sous le palais d\'Alabasta. Mais d\'abord, il y a une petite fille dans le ventre du serpent.'] }],
    temple: [{ titre: 'Le temple', dit: ['On a gratté l\'or des marches. Eneru a tout pris. Qu\'est-ce qu\'il construit, avec autant d\'or ?'] }],
    tige: [{ si: [APRES], titre: 'La Tige géante', dit: ['Elle penche beaucoup, maintenant. Mais elle tient encore.'] }, { titre: 'La Tige géante', dit: ['Une plante large comme une tour. Elle traverse les nuages. Tu renverses la tête, et tu n\'en vois pas le bout.'] }],
    arche: [{ titre: 'L\'arche Maxim', dit: ['Tout l\'or de la cité est là. Eneru en a fait un navire volant. Il avance grâce à la foudre, et il crache des nuages noirs.'] }],
    cloche_or: [{ titre: 'La cloche d\'or', dit: ['La cloche vibre encore sous ta main. À côté, sur la pierre, une ligne est signée : Gol D. Roger. Il est venu jusqu\'ici. Et il savait écrire la langue des ponéglyphes.'] }],
    boule_or: [{ titre: 'La boule d\'or', dit: ['L\'empreinte d\'un bras, au milieu. Le tien. Tu essaies de la soulever. Impossible. Comment as-tu fait ?'] }],
    etagere: [
      { si: [...DIALS.faits, '!dials_ranges'], signe: '?', titre: 'L\'étagère', dit: ['Tu poses les trois coquillages : le rire, la mer, le soleil. Pagaya entre, et s\'arrête net. « Ce rire... C\'est Conis, à quatre ans. On l\'avait PERDU. »'], puis: [{ fait: 'dials_ranges' }, { paie: 2 }, { gain: { ecus: 170, xp: 100 } }] },
      { si: ['dials_ranges'], titre: 'L\'étagère', dit: ['Trois coquillages, bien rangés. Le premier est un peu plus usé que les autres. On l\'écoute tous les soirs.'] },
      { titre: 'L\'étagère', dit: ['Des dizaines de coquillages, avec des étiquettes. Trois places sont vides : « son », « odeur », « lumière ». Sous la première, il est écrit : « Perdu. Pardon. »'], puis: [{ fait: 'dials_vus' }] }],
    ganfall_potager: [
      { si: [...TERRE.faits, '!terre_rendue'], signe: '?', dit: ['De la TERRE ! De la vraie ! Trois sacs ! Tu sais, sur un nuage, presque rien ne pousse.', 'Voilà pourquoi nos deux peuples se sont battus quatre cents ans. Pour un peu de terre. ... Elle est magnifique. Tiens, prends une citrouille. PRENDS.'], puis: [{ fait: 'terre_rendue' }, { paie: 2 }, { gain: { planches: 8, xp: 90 } }] },
      { si: ['terre_rendue'], dit: ['Elles ont poussé dans la nuit. Celle de droite s\'appelle Pierre, comme mon oiseau. Il est très vexé.'] }, { si: ['terre_vue'], dit: ['Il y a deux sacs dans la forêt de l\'île sacrée, et un dans la cité. De la noire, de la rousse, de la dorée. Une citrouille, c\'est difficile. C\'est noble.'] },
      { signe: '?', dit: ['Gan Fall, chevalier du ciel. Mon épée est à louer, cinq millions d\'extols le coup de sifflet. Le premier est gratuit. Tu l\'as déjà utilisé, je crois.', 'Ce que je fais ? Des citrouilles. Sur un nuage, elles restent grosses comme des noix. Il me faudrait trois sacs de vraie terre. Mais il n\'y en a que sur l\'île sacrée.'], puis: [{ fait: 'terre_vue' }] }],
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
      { de: 'shandora', a: 'sommet', porte: { x: 32, y: 11, modele: 'portique', invite: 'Grimper à la Tige', serrure: [['eneru_vu', APRES]], ferme: 'La Tige monte à travers les nuages. Rien ne presse. Rien ne presse encore.' }, sortie: { x: 14, y: 22, sens: 'sud', l: 5 } }],
    choses: [
      { cle: 'conis', genre: 'pnj', x: 22, y: 12, sens: -1, si: [['!conis_vue', APRES]], gens: 'conis' }, { cle: 'conis_quai', genre: 'pnj', x: 37, y: 11, sens: -1, si: ['berets_battus', '!jugement', AVANT], gens: 'conis' },
      adversaire('berets', 26, 13, { troupe: ['arbalete', 'hache', 'arbalete'], noms: ['McKinley', 'Béret blanc', 'Béret blanc'], gagne: ['berets_battus'], sens: -1, si: ['conis_vue', '!berets_battus', AVANT] }),
      { cle: 'ganfall_potager', genre: 'pnj', x: 28, y: 17, sens: -1, si: ['jugement', ['!nola_calmee', APRES]], gens: 'ganfall' }, chose('potager', 'potager', 26, 17, 'Regarder le potager', { l: 2 }), ...DIALS.dans('ile')],
    histoire: {
      nom: 'La cloche du ciel', bilan: 'Eneru est tombé, la guerre est finie, et toute la mer a entendu la cloche d\'or. Noland n\'avait pas menti. Et Roger était venu avant vous.', etapes: [
        { fin: ['conis_vue'], texte: 'Te voilà sur l\'île du ciel ! Une fille joue de la harpe, sur la place. Va lui parler.', ou: 'conis' }, { fin: ['berets_battus'], texte: 'Des hommes en béret blanc rampent vers toi. Va voir ce qu\'ils veulent.', ou: 'berets' }, { fin: ['jugement'], texte: 'Conis t\'attend au bout du ponton, à l\'est.', ou: 'conis_quai' },
        { fin: ['garde_battue'], texte: 'Prends la barque à tête de corbeau. Ton navire est sur l\'île sacrée.', ou: 'satori' }, { fin: ['camp'], texte: 'Tout le monde est vivant. Allume le feu, près de l\'autel.', ou: 'feu_camp' }, { fin: ['foudre_passee'], texte: 'Traverse le ravin, à l\'est, jusqu\'au vieux mur.', ou: 'mur_cite' },
        { fin: ['wyper_battu'], texte: 'La cité d\'or est là ! Quelqu\'un la garde.', ou: [[WYPER_BARRE, 'wyper_combat'], ['wyper_battu', 'kamakiri']] }, { fin: ['nola_calmee'], texte: 'Le sol bouge. Ce n\'est pas le sol.', ou: 'nola' }, { fin: ['aisa_sauvee'], texte: 'Aisa est dans le ventre du serpent. Il dort, la bouche ouverte. Va la chercher.', ou: 'aisa' },
        { fin: ['eneru_vu'], texte: 'Il y a une pierre noire au nord de la place. Va la voir.', ou: 'poneglyphe' }, { fin: [APRES], texte: 'Eneru va détruire l\'île. Grimpe en haut de la plante géante.', ou: 'G1' }, { fin: ['depart'], texte: 'La cloche a sonné. Va dire au revoir à Conis, à Angel Island.', ou: 'conis' }],
    },
    quetes: [
      { cle: 'dials', nom: 'Le rire dans le coquillage', si: ['dials_vus'], etapes: [{ fin: DIALS.faits, texte: 'Trois dials perdus : à Angel Island, à Upper Yard, à Shandora. {n} sur 3.', ou: DIALS.faits.map((f, i) => [f, 'coquille_' + (i + 1)]) }, { fin: ['dials_ranges'], texte: 'Range les dials sur l\'étagère, chez Pagaya.', ou: 'etagere' }], bilan: 'Le rire est revenu à la maison. Il avait gardé le même âge.' },
      { cle: 'vearth', nom: 'De la terre pour les citrouilles', si: ['terre_vue'], etapes: [{ fin: TERRE.faits, texte: 'Trois sacs de terre : deux à Upper Yard, un à Shandora. {n} sur 3.', ou: TERRE.faits.map((f, i) => [f, 'terre_' + (i + 1)]) }, { fin: ['terre_rendue'], texte: 'Donne la terre à Gan Fall, près de son potager.', ou: 'ganfall_potager' }], bilan: 'Trois sacs de terre, et un vieux dieu qui rit comme un enfant.' }],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_VOLIERE;
