// Cocoyashi et Arlong Park, archipel Konomi : le village, la maison de Bell-mere, Gosa la ville retournee, le parc, et la salle des cartes.
// Nami, Nojiko, Bell-mere, Genzo, Nako, Chabo, Nezumi, Arlong, Kuroobi et Hatchan viennent du manga ; les paroles, et les autres habitants, sont de nous.
var BOURG_SEMAPHORE = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Nami est d'ici : si elle est deja du voyage, elle est partie devant. Si elle est le capitaine, c'est a elle que tout le monde parle.
  const ELLE = 'chef:nami', PAS_ELLE = '!chef:nami', A_BORD = 'avec:nami', AVANT = '!ile:semaphore';

  const CARTE = semer('carte', { modele: 'carte_dechiree', invite: 'Ramasser le papier', titre: 'Un bout de carte', son: 'cristal', plat: true }, [
    { zone: 'ile', x: 14, y: 17, plus: { teinte: 0 }, dit: 'Le vent l\'a poussé jusqu\'au quai. Une crique, trois arbres, et une écriture d\'enfant : « ICI ON PEUT NAGER. »' },
    { zone: 'bourg', x: 9, y: 18, plus: { teinte: 1 }, dit: 'Coincé sous un pot de fleurs. On y voit le village, maison par maison. Une petite croix : « ICI GENZO CRIE. »' },
    { zone: 'gosa', x: 24, y: 5, plus: { teinte: 2 }, dit: 'Sous une poutre. Gosa, avec tous ses toits à l\'endroit. « ICI LE PAIN EST BON. » Il n\'y a plus de boulangerie. Il n\'y a plus d\'endroit.' },
    { zone: 'maison', x: 10, y: 6, plus: { teinte: 1 }, dit: 'Glissé derrière un coffre à linge. Un verger, une maison, et trois bonshommes qui se donnent la main. « ICI C\'EST NOUS. »' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const maison = (cle, x, y, l, teinte, plus) => ({ cle, modele: 'logis', sorte: 'konomi', teinte, x, y, l, p: 2, porte: Math.floor(l / 2), ...plus });
  const bourg = {
    nom: 'Cocoyashi', sous: 'On paie, on se tait, on arrose les fleurs', fete: { si: ['ile:semaphore'], genre: 'petales' }, taille: [34, 22], graine: 12,
    traits: [['terre', 17, 11, 16, 10, 0.3], ['pre', 17, 11, 14, 9], ['mont', 17, 1, 13, 1.5, 0.4], ['fleurs', 8, 16, 2.6, 1.4], ['fleurs', 26, 17, 2.4, 1.2], ['fleurs', 19, 6, 1.6, 1], ['sentier', 0, 12, 33, 12], ['sentier', 6, 12, 6, 9], ['sentier', 27, 12, 27, 9], ['sentier', 13, 12, 13, 8], ['sentier', 8, 12, 8, 17], ['sentier', 25, 12, 25, 17], ['boite', 14, 10, 6, 5, '_'], ['boite', 0, 11, 3, 3, ':'], ['boite', 31, 11, 3, 3, ':'], ['bois', 17, 12, 15, 9, 0.08]],
    batiments: [
      maison('gendarmerie', 4, 6, 4, 0, { type: 'etoile', ferme: 'La gendarmerie. Un bureau, une cellule vide, et un ballon crevé posé sur l\'étagère des pièces à conviction. Étiquette : « Nami, 5 ans. »' }), maison('cabinet', 11, 5, 4, 2, { type: 'feuille', ferme: '« Le docteur est au verger. En cas d\'urgence : criez. En cas d\'homme-poisson : ne criez pas. »' }),
      maison('epicerie', 25, 6, 5, 1, { type: 'chope', ferme: 'Les étagères sont vides. Au milieu, un bocal, et dans le bocal, des pièces. « Impôt de Rondin. Impôt des petits. Impôt de moi, s\'il en reste. »' }),
      maison('volets', 6, 15, 4, 1, { ferme: 'Une voix d\'enfant, derrière les volets : « On n\'est pas là. » Une voix de grand-mère : « On est DEUX à ne pas être là. »' }), maison('famille', 23, 15, 4, 0, { ferme: 'Une table mise pour cinq. Cinq assiettes, une seule pomme de terre, coupée en cinq avec beaucoup de soin.' }),
    ],
    choses: [
      { cle: 'genzo_place', genre: 'pnj', x: 18, y: 11, sens: -1, si: ['marines_battus', '!aide', AVANT], gens: 'genzo' }, { cle: 'foule_a', genre: 'pnj', x: 20, y: 10, sens: -1, si: ['marines_battus', AVANT], scene: 'foule', gens: 'rondin' }, { cle: 'foule_b', genre: 'pnj', x: 21, y: 12, sens: -1, si: ['marines_battus', AVANT], scene: 'foule', gens: 'amandine' },
      chose('ardoise', 'panneau', 15, 9, 'Lire l\'ardoise'), coffre('coffre_bourg', 30, 16), ...CARTE.dans('bourg'),
    ],
    meubles: [{ meuble: 'puits', x: 16, y: 13 }, { meuble: 'lampadaire', x: 12, y: 11 }, { meuble: 'lampadaire', x: 22, y: 9 }, { meuble: 'banc', x: 19, y: 14 }, { meuble: 'massif', x: 9, y: 8 }, { meuble: 'massif', x: 24, y: 8 }, { meuble: 'etendoir', x: 11, y: 16, l: 2 }, { meuble: 'mandarinier', x: 20, y: 6 }, { meuble: 'mandarinier', x: 16, y: 5 }, { meuble: 'mandarinier', x: 13, y: 18 }, { meuble: 'mandarinier', x: 28, y: 15 }, { meuble: 'tonneau', x: 30, y: 8 }],
  };
  // Gosa : la ville entiere a ete retournee, une maison apres l'autre, pour un impot en retard.
  const gosa = {
    nom: 'Gosa', sous: 'Un village, posé à l\'envers', taille: [36, 20], graine: 27,
    traits: [['terre', 17, 9.5, 16.5, 8.6, 0.3], ['terre', 6, 9, 4, 6, 0.3], ['eau', 27, 17, 6, 3.4], ['mont', 17, 1, 13, 1.3, 0.4], ['pre', 6, 14, 3, 2], ['pre', 17, 5, 5, 1.6], ['sentier', 0, 10, 35, 10], ['sentier', 13, 10, 13, 15], ['quai', 24, 13, 5, 2], ['enclos', 29, 2, 5, 5, 31], ['rocaille', 17, 10, 15, 8, 0.1]],
    poses: { R: [31, 6] },
    choses: [
      chose('maison_chabo', 'maison_renversee', 5, 5, 'Fouiller la maison', { l: 4, p: 2 }), chose('boulangerie', 'maison_renversee', 15, 6, 'Regarder la maison', { l: 4, p: 2, teinte: 1 }), chose('ecole_gosa', 'maison_renversee', 5, 13, 'Regarder la maison', { l: 4, p: 2, teinte: 1 }), chose('mairie', 'maison_renversee', 15, 13, 'Regarder la maison', { l: 4, p: 2 }),
      chose('pot', 'pot_poulpe', 27, 13, 'Sentir la marmite'), coffre('coffre_gosa', 31, 4), ...CARTE.dans('gosa'),
    ],
    meubles: [{ meuble: 'caisses', x: 11, y: 7 }, { meuble: 'tonneau', x: 21, y: 8 }],
  };
  const parc = {
    nom: 'Arlong Park', sous: 'Interdit aux humains. Sauf pour payer', taille: [40, 24], graine: 9, sansFumee: true, fete: { si: ['ile:semaphore'], genre: 'confettis' },
    traits: [['terre', 20, 11, 18.5, 10, 0.2], ['boite', 3, 5, 33, 14, '_'], ['mont', 20, 1, 15, 1.4, 0.3], ['boite', 13, 13, 14, 7, '~'], ['boite', 0, 9, 4, 3, ':'], ['fleurs', 5, 5, 1.6, 1], ['fleurs', 34, 5, 1.6, 1]],
    poses: { G: [20, 10], B: [25, 9] }, plus: { G1: { si: [['cartes_vues', 'ile:semaphore']] } },
    choses: [
      adversaire('kuroobi', 9, 10, { troupe: ['kuroobi'], gagne: ['kuroobi_battu'], sens: -1, si: ['aide', '!kuroobi_battu', AVANT] }), { cle: 'guetteur', genre: 'pnj', x: 10, y: 8, sens: -1, si: ['aide', '!kuroobi_battu', AVANT], gens: 'poisson' }, { cle: 'arlong_trone', genre: 'pnj', x: 24, y: 10, sens: -1, si: ['aide', '!cartes_vues', AVANT], gens: 'arlong' },
      chose('tour', 'tour_arlong', 17, 3, 'Regarder la tour', { l: 7, p: 4, fige: true, si: [AVANT], acces: { dx: 1, dy: 4 } }), chose('ruine', 'ruine_arlong', 17, 3, 'Regarder la tour', { l: 7, p: 4, fige: true, si: ['ile:semaphore'], acces: { dx: 1, dy: 4 } }), chose('trone', 'fauteuil', 28, 9, 'Regarder le trône'), coffre('coffre_parc', 34, 8, { sorte: 'quai' }),
    ],
    meubles: [{ meuble: 'mandarinier', x: 13, y: 6 }, { meuble: 'mandarinier', x: 27, y: 6 }, { meuble: 'lampadaire', x: 12, y: 11 }, { meuble: 'lampadaire', x: 28, y: 12 }, { meuble: 'tonneau', x: 31, y: 7 }, { meuble: 'caisses', x: 7, y: 7 }],
  };
  const salleCartes = {
    nom: 'La salle des cartes', sous: 'Huit ans, une plume, une fenêtre fermée', biome: 'plage', interieur: 'maison', tapis: [],
    tons: { plancher: ['#4a3428', '#6a4c3a', '#8c6a50', '#b08e70'], murs: { haut: '#d8c0c0', clair: '#ecdada', bas: ['#1f3a54', '#2f5474', '#4a7494', '#80a8c0'] } },
    plan: ['P.E..W..E..Q.', '.............', '.............', 'Q...........P', '.............', 'P...........Q', '.............', '.P.........q.', '.............'],
    legende: { P: ['pile_cartes'], Q: ['pile_cartes', 1, 1, { teinte: 1 }] },
    choses: [chose('bureau', 'bureau_cartes', 5, 3, 'Regarder le bureau', { l: 3 })],
  };
  const maisonBell = {
    nom: 'La maison de Bell-mère', sous: 'Trois lits, trois tasses, deux qui servent', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 4, l: 4, p: 3, teinte: 0 }],
    tons: { plancher: ['#6a4a30', '#8c6644', '#ae845c', '#d0a87e'], tapis: ['#8a4a1c', '#b8682c', '#e08c3c', '#f4b872'], murs: { haut: '#efe2c0', clair: '#fbf2d8', bas: ['#3a5a3a', '#52784e', '#74996a', '#a6c49a'] } },
    plan: ['l.l..W..F.E..', '.............', '.............', '.............', '.....t.......', '....o..o.....', 'C............', 'p...........p', '.............'],
    choses: [chose('photo', 'cadre_photo', 4, 0, 'Regarder la photo', { plat: true, acces: { dx: 0, dy: 1 } }), chose('cadre', 'chevalet', 11, 3, 'Regarder le chevalet'), chose('paniers', 'panier_mandarines', 2, 6, 'Regarder le panier'), ...CARTE.dans('maison')],
  };

  const gens = {
    nojiko: { nom: 'Nojiko', id: 'v_nojiko', ou: [22, 10], sens: 1, si: ['!gosa_vue'] }, nojiko_tombe: { nom: 'Nojiko', id: 'v_nojiko', ou: [4, 15], sens: -1, si: ['gosa_vue', '!bell_sue', AVANT] }, nojiko_maison: { nom: 'Nojiko', id: 'v_nojiko', ou: [23, 10], sens: -1, si: [['bell_sue', 'ile:semaphore'], ['marines_battus', 'ile:semaphore']] },
    genzo: { nom: 'Genzo, gendarme', id: 'genzo', zone: 'bourg', ou: [17, 11], sens: -1, si: ['!marines_battus', AVANT] }, genzo_quai: { nom: 'Genzo, gendarme', id: 'genzo', ou: [21, 18], sens: -1, si: ['ile:semaphore'] },
    amandine: { nom: 'Amandine, épicière', id: 'v_trait', zone: 'bourg', ou: [26, 9], sens: -1 }, rondin: { nom: 'Rondin, pêcheur', id: 'v_sigisbert', zone: 'bourg', ou: [11, 13], sens: 1 }, chabo: { nom: 'Chabo, dix ans', id: 'v_point', zone: 'gosa', ou: [9, 9], sens: -1 },
    hatchan: { nom: 'Hatchan, poulpe', id: 'hatchan', zone: 'gosa', ou: [25, 12], sens: -1 }, marines: { nom: 'Capitaine Nezumi', id: 'v_nezumi' }, nezumi_homme: { nom: 'Un soldat de Nezumi', id: 'marine_recrue' }, poisson: { nom: 'Un homme-poisson', id: 'v_chew' }, arlong: { nom: 'Arlong la Scie', id: 'arlong' }, kuroobi: { nom: 'Kuroobi, officier d\'Arlong', id: 'kuroobi' },
  };
  const objets = {
    metre: { nom: 'Mètre de charpentier', texte: 'Un vieux mètre pliant, avec un nom gravé : « Papa de Chabo ». Il a mesuré toutes les maisons de Gosa.' }, sauce: { nom: 'Bocal de sauce', texte: 'Brune, épaisse, un peu sucrée. L\'étiquette dit : « Pour quelqu\'un qui a de bons yeux. »' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    merry: [
      { si: ['ile:semaphore'], titre: 'Le Vogue Merry', dit: ['Quelqu\'un a ciré la rambarde, plié les voiles, et posé trois caisses de mandarines devant la cuisine. Le mouton a l\'air d\'avoir pris des vacances.'] },
      { si: ['!merry_vu'], signe: '!', titre: 'Le Vogue Merry', dit: ['Il est là ! Entier, propre, amarré sous des branches coupées. Quelqu\'un l\'a caché avec beaucoup de soin.', 'Les nœuds sont parfaits. On ne noue pas comme ça un bateau qu\'on veut vendre. On noue comme ça un bateau qu\'on veut RENDRE.', { qui: 'usopp', texte: 'MERRY ! Mon petit mouton ! Est-ce qu\'ils t\'ont fait du mal ? Il a une feuille sur le nez ! ILS LUI ONT MIS UNE FEUILLE SUR LE NEZ !' }], puis: [{ fait: 'merry_vu' }] },
      { titre: 'Le Vogue Merry', dit: ['Il flotte, il t\'attend. Mais il manque quelqu\'un à la barre. Et tu ne pars jamais sans tout le monde.'] },
    ],
    nojiko: [
      { si: ['nojiko_vue'], dit: ['Tu es encore là ? Va parler à Genzo, au village, à l\'est. Il a un moulinet sur la tête et une cicatrice partout ailleurs. S\'il te dit de partir, écoute-le, lui.'] },
      { si: [ELLE, 'merry_vu'], signe: '!', dit: ['NAMI ! Tu as ramené des GENS ? Ici ? ... Tu as l\'air fatiguée. Et tu as l\'air heureuse. Je ne sais pas ce qui m\'inquiète le plus.', 'Il manque encore sept millions, c\'est ça ? Sur cent. Huit ans, petite sœur. Ne fais pas de bêtise si près du but. Montre-toi au village, puis file.'], puis: [{ fait: 'nojiko_vue' }] },
      { si: ['merry_vu'], signe: '!', dit: ['Pas un pas de plus ! C\'est un verger, ici, et j\'ai un bâton ! ... Vous êtes l\'équipage du mouton. Ceux dont elle parlait en dormant.', 'Je suis Nojiko. Nami est ma sœur. Et Nami travaille pour Arlong. Elle a son tatouage, elle a son bureau dans la tour. C\'est comme ça depuis huit ans.', 'Vous avez retrouvé votre bateau ? Alors partez. Prenez une mandarine, et partez. ... Vous ne partirez pas, hein ? Elle avait dit que vous étiez têtus.'], puis: [{ fait: 'nojiko_vue' }] },
      { dit: ['Belle journée, hein ? Il y a un bateau à tête de mouton, sous les branches, à l\'est du quai. Je ne sais pas du tout à qui il est. Je dis ça au hasard.'] },
    ],
    genzo: [
      { si: ['taxe_vue'], dit: ['Je t\'ai déjà dit de partir. Si tu tiens à comprendre, continue vers l\'est, jusqu\'à Gosa. Regarde bien. C\'est ce qui arrive quand il manque une pièce.'] },
      { si: ['nojiko_vue'], signe: '!', dit: ['Halte. Je suis Genzo, gendarme. Trente ans de service. Ne ris pas du moulinet, il a une raison d\'être là.', 'C\'est jour d\'impôt. Cent mille par adulte, cinquante mille par enfant. Tous les mois. C\'est le prix pour continuer à respirer chez soi.', 'Il arrive. Ne le regarde pas dans les yeux. Ne dis rien, ne fais rien. S\'il te plaît. Ils sont vingt villages à compter sur mon silence.'], choix: [oui('Rester à côté de lui', { puis: [{ fait: 'taxe_vue' }, { paie: 1 }, { scene: 'arlong_taxe' }] })] },
      { dit: ['Des étrangers. Repartez par où vous êtes venus. Et si vous passez par le verger, soyez polis avec la jeune fille au bâton : elle vise bien.'] },
    ],
    chabo: [
      { si: ['chabo_bati'], dit: ['J\'ai mesuré la maison. Il faut quarante planches, douze poutres, et la retourner. Pour la retourner, je n\'ai pas encore calculé.'] },
      { si: ['sac:metre'], signe: '?', dit: ['C\'est... c\'est son mètre. Il le mettait dans sa poche arrière. Il s\'asseyait dessus, et il criait. Tous les jours. Ma mère riait tous les jours.', 'Il a construit toutes ces maisons. TOUTES. Et moi, je voulais aller mourir là-bas avec un sabre qui n\'est même pas à moi. ... Tiens. Le sabre. Moi, je garde le mètre.'], puis: [{ rend: 'metre' }, { fait: 'chabo_bati' }, { paie: 2 }] },
      { si: ['ile:semaphore', 'gosa_vue', '!metre_pris'], dit: ['Il est tombé ? Pour de vrai ? ... Papa aurait voulu voir ça. Sa ceinture à outils est quelque part là-dedans, sous la maison. Moi, j\'ai peur de regarder.'] },
      { si: ['gosa_vue'], dit: ['J\'ai un sabre. Je sais où il dort. Ne me dis pas que je suis trop petit ! C\'était ma maison, celle de gauche, celle qui a la porte en l\'air. L\'atelier de papa est encore dedans.'] },
      { si: ['!taxe_vue'], dit: ['N\'avance pas ! J\'ai un sabre ! ... Je ne parle pas aux gens que Genzo n\'a pas vus. Il est sur la place, à Cocoyashi. C\'est lui, avec le moulinet.'] },
      { signe: '!', dit: ['N\'avance pas ! J\'ai un sabre ! ... Vous n\'êtes pas des poissons. Pardon.', 'Ici, c\'est Gosa. Il manquait l\'argent d\'une famille. UNE. Alors il a pris les maisons, une par une, et il les a retournées. Avec ses mains. En riant.', { qui: 'zoro', texte: 'Combien de personnes, dedans ?' }, 'Tout le monde a eu le temps de sortir. Sauf ceux qui sont restés pour l\'empêcher. Mon papa était devant.', 'Nojiko est au bout du verger, sur le cap, à l\'ouest. Elle y va quand elle est triste. Demandez-lui pour sa mère. Elle, elle a eu la même histoire.'], puis: [{ fait: 'gosa_vue' }, { paie: 1 }] },
    ],
    nojiko_tombe: [
      { si: [ELLE], signe: '!', dit: ['Je savais que tu monterais ici. ... Ils sont restés, tes amis. Ils ont vu l\'impôt, ils ont vu Gosa, et ils sont encore là.', 'Tu ne leur as rien dit, évidemment. Alors c\'est moi qui vais leur raconter. Assieds-toi. Et tais-toi, pour une fois.'], choix: [oui('S\'asseoir à côté d\'elle', { puis: [{ fait: 'bell_sue' }, { paie: 1 }, { scene: 'arlong_bellmere' }] })] },
      { signe: '!', dit: ['Tu as vu Gosa. Et tu es quand même monté jusqu\'ici. Bon.', 'Elle s\'appelait Bell-mère. Elle jurait, elle fumait, elle n\'avait jamais un sou. C\'était la meilleure maman du monde, et elle n\'était la mère de personne.', 'Je vais te raconter pourquoi ma sœur vole les pirates. Après, tu décideras si tu veux toujours lui en vouloir.'], choix: [oui('S\'asseoir et écouter', { puis: [{ fait: 'bell_sue' }, { paie: 1 }, { scene: 'arlong_bellmere' }] })] },
    ],
    marines: [{ dit: ['Capitaine Nezumi, Marine, seizième antenne ! On m\'a signalé quatre-vingt-treize millions, volés par une certaine Nami. De l\'argent de pirate ! Je CONFISQUE, tchi tchi tchi !', 'Qui m\'a renseigné ? Un ami. Un ami avec un très long nez. Creusez, vous autres ! Sous tous les arbres !'], choix: [oui('Protéger le verger', { puis: [{ scene: 'arlong_nezumi' }, { combat: 'marines' }] })] }],
    nojiko_maison: [
      { si: ['depart'], dit: ['Elle a pris trois arbres. TROIS. Et mon peigne. Et quatre cents berrys. Je ne me suis jamais sentie aussi bien volée.'] },
      { si: ['ile:semaphore'], dit: ['Tu as entendu ? Ils chantent. Le village chante faux, et fort, et depuis deux jours. J\'avais oublié qu\'ils savaient faire.', 'Elle prépare son sac. Elle croit que je ne l\'ai pas vue. Va donc voir Genzo, sur le quai. Il fait semblant de regarder la mer.'] },
      { dit: ['C\'est là qu\'elle cachait tout. Billet par billet. Avec de la terre dans les cheveux et des bleus plein les bras. Et maintenant, il y a un trou.', 'Elle est partie en courant. Pas vers la tour. Vers le village. Va, s\'il te plaît. Moi, elle ne m\'écoute plus.'] },
    ],
    genzo_place: [
      { si: [ELLE], signe: '!', dit: ['Il a tout pris. L\'argent, la promesse, tout. Et il a RI. ... Regarde derrière toi, Nami. Le village entier a sorti ses fourches.', 'On savait. Nojiko nous l\'avait dit, il y a huit ans. On a fait semblant de te détester pour que tu puisses partir le jour où tu voudrais. Tu n\'es jamais partie.', 'Range ce sourire. On le connaît, celui-là. C\'est celui que tu fais pour ne pas pleurer.'], choix: [oui('Regarder son équipage', { puis: [{ fait: 'aide' }, { scene: 'arlong_aide' }] })] },
      { signe: '!', dit: ['La Marine a pris l\'argent. C\'est Arlong qui l\'a envoyée. Huit ans de vols, huit ans de coups, et il lui a ri au nez.', 'On savait tout, tu comprends ? Depuis le début. On faisait semblant de la détester, pour qu\'elle puisse s\'enfuir sans regret. Ce soir, on ne fait plus semblant. On y va. On va mourir, mais on y va.', 'Elle a essayé de nous arrêter. Elle est là-bas, assise par terre, au bout de la place. Je... je ne sais pas quoi lui dire. Va.'], choix: [oui('Aller la voir', { puis: [{ fait: 'aide' }, { scene: 'arlong_aide' }] })] },
    ],
    foule: [{ si: ['aide'], dit: ['On vous attend devant sa porte. On a des fourches, des casseroles et une peur bleue. Mais on ne bougera pas de là.'] }, { dit: ['Huit ans que j\'ai cette fourche sous mon lit. Je n\'ai jamais eu l\'usage d\'une fourche. Je suis dans le poisson.'] }],
    guetteur: [{ dit: ['Vous avez cassé la PORTE ! Elle s\'ouvrait vers l\'extérieur ! Il y avait une poignée ! Vous êtes des ANIMAUX, vous, les humains !'] }],
    arlong_trone: [
      { si: ['kuroobi_battu'], dit: ['Tu as couché mon frère. Tu vas payer ça très lentement. Mais je suis curieux : que veux-tu à cette fille ? Elle dessine. C\'est tout ce qu\'elle vaut. Et elle est à MOI.', 'Son bureau est là-haut. Va voir. Elle l\'adore. Huit ans qu\'elle n\'en sort presque pas. Un vrai petit poisson dans son bocal.'] },
      { dit: ['Des singes sans nageoires qui cassent ma porte pour une voleuse. Shahaha ! Kuroobi, balaie-moi ça. Après, tu me serviras à boire.'] },
    ],
    kuroobi: [{ dit: ['Quarante briques d\'un seul coup de poing. C\'est ce que je casse à l\'échauffement. Toi, tu en fais combien ? Une demie ?', 'Un homme-poisson naît dix fois plus fort que toi. C\'est de la nature, pas de la méchanceté. La méchanceté, c\'est ce qui vient ensuite.'], choix: [oui('Lui rentrer dedans', { puis: [{ combat: 'kuroobi' }] })] }],
    bureau: [
      { si: ['ile:semaphore'], titre: 'La salle des cartes', dit: ['Le plafond n\'est plus là. Un rectangle de ciel est posé sur le plancher. Une mouette dort dans le tiroir du haut. C\'est la première fois que cette pièce sent la mer.'] }, { si: ['cartes_vues'], titre: 'La salle des cartes', dit: ['Il ne reste pas grand-chose de debout. En bas, quelqu\'un hurle le nom de ses cartes, une par une. Il t\'attend devant la tour.'] },
      { si: [ELLE], signe: '!', titre: 'La salle des cartes', dit: ['Ta chaise. Ta lampe. La fenêtre qu\'on n\'ouvre pas, et la chaîne qu\'on n\'a enlevée que la troisième année. Des cartes jusqu\'au plafond. TES cartes.', 'La plume est encore là. Le manche est devenu brun, à l\'endroit des doigts. Derrière toi, ton équipage est entré. Personne ne dit rien.'], choix: [oui('Balancer le bureau par la fenêtre', { puis: [{ fait: 'cartes_vues' }, { scene: 'arlong_cartes' }] })] },
      { signe: '!', titre: 'La salle des cartes', dit: ['Une chaise d\'enfant, trop petite depuis longtemps. Une lampe. Une fenêtre qui ne s\'ouvre pas. Et des cartes, jusqu\'au plafond. Des milliers.', 'Sur le bureau, une plume. Le manche est devenu brun, à l\'endroit des doigts. Ce n\'est pas de l\'encre.', 'Tu comprends d\'un coup ce que c\'est, huit ans. Et tu comprends que cette pièce ne doit plus exister.'], choix: [oui('Balancer le bureau par la fenêtre', { puis: [{ fait: 'cartes_vues' }, { scene: 'arlong_cartes' }] })] },
    ],
    G1: [{ si: [AVANT], signe: '!', dit: ['Mes cartes... HUIT ANS DE CARTES ! Le monde entier, crique par crique ! Avec elles, j\'aurais pris toutes les mers ! TU SAIS CE QUE TU VIENS DE FAIRE ?', { qui: 'hatchan', texte: 'Nyuu... Il est très fâché. Moi, je voulais juste faire des boulettes. Mais c\'est le patron. Pardon d\'avance.' }, 'Il arrache une scie grande comme une barque, plantée dans le mur. Ses yeux sont devenus tout petits. Derrière le portail, tout un village retient son souffle.'], choix: [oui('En finir avec Arlong Park', { puis: [{ combat: 'G1' }] })] }],
    genzo_quai: [
      { si: ['depart'], dit: ['Mon moulinet ? Je l\'ai laissé là-haut, sur le cap. Je le portais pour la faire rire, quand elle était petite. Elle n\'en a plus besoin. Elle rit toute seule.'] },
      { si: [ELLE], signe: '?', dit: ['Ne me regarde pas. Je regarde la mer. Il y a beaucoup de vent, c\'est pour ça que mes yeux coulent.', 'Tu pars avec eux. C\'est bien. Le docteur t\'a refait l\'épaule ? Un moulinet et une mandarine. ... Elle serait fière. Elle jurerait beaucoup, et elle serait fière.', 'Toi, l\'équipage ! Si elle perd son sourire une seule fois, UNE SEULE, je prends une barque et je viens vous chercher !'], choix: [oui('Lever l\'ancre', { puis: [{ fait: 'depart' }, { paie: 2 }, { prime: 30000000 }, { scene: 'arlong_depart' }, { recrue: 'nami', niveau: 9 }] })] },
      { signe: '?', dit: ['Ne me regarde pas. Je regarde la mer. Il y a beaucoup de vent, c\'est pour ça que mes yeux coulent.', 'Elle veut partir avec vous. Elle ne me l\'a pas dit, elle a fait son sac. Écoute-moi bien, pirate. Si elle perd son sourire une seule fois, UNE SEULE, je prends une barque et je viens te chercher.', 'Préparez-vous à lever l\'ancre. Elle a dit qu\'elle arriverait en courant, et qu\'il faudrait partir tout de suite. Je n\'aime pas du tout quand elle dit ça.'], choix: [oui('Lever l\'ancre', { puis: [{ fait: 'depart' }, { paie: 2 }, { prime: 30000000 }, { scene: 'arlong_depart' }, { recrue: 'nami', niveau: 9 }] })] },
    ],
    tour: [{ titre: 'Arlong Park', dit: ['Cinq étages, un toit bleu, et le nez d\'un espadon planté au sommet. Il a donné son nom à la tour en lettres d\'un pas de large. Il devait avoir peur qu\'on l\'oublie.'] }],
    ruine: [{ titre: 'Ce qui était Arlong Park', dit: ['Quatre étages en moins, et la scie plantée de travers. Des enfants glissent déjà sur le toit. Quelqu\'un a écrit à la craie, sur la porte : « OUVERT. »'] }],
    trone: [{ si: ['ile:semaphore'], titre: 'Le trône d\'Arlong', dit: ['Une vieille dame du village s\'y est assise. Elle dit qu\'il est très inconfortable, et qu\'elle ne se lèvera plus jamais.'] }, { titre: 'Le trône d\'Arlong', dit: ['Un fauteuil taillé pour un géant. Les accoudoirs sont usés. On sent qu\'il y a passé huit ans à regarder les autres travailler.'] }],
    tombe_moulinet: [{ titre: 'Bell-mère', dit: ['Un moulinet tourne à côté de la pierre. Il fait un tout petit bruit. On dirait quelqu\'un qui rit en essayant de ne pas réveiller les enfants.'] }],
    tombe: [{ si: ['bell_sue'], titre: 'Bell-mère', dit: ['Une pierre, des fleurs fraîches, une mandarine. Quelqu\'un vient tous les jours. Et quelqu\'un d\'autre vient la nuit, quand personne ne regarde.'] }, { titre: 'Une tombe', dit: ['Une pierre toute simple, au bord du cap. Pas de nom. Juste une mandarine, posée dans l\'herbe. Elle est de ce matin.'] }],
    trou: [{ titre: 'Un trou dans le verger', dit: ['Un trou, une caisse vide, des pelles abandonnées. Au fond, un billet qu\'ils ont oublié. Un seul. Il y a la trace d\'un petit pouce plein de terre.'] }],
    tresor: [{ titre: 'De la terre retournée', dit: ['La terre est plus sombre, ici, sous le mandarinier. Quelqu\'un creuse souvent. Quelqu\'un rebouche toujours.', { qui: 'nami', texte: 'Il n\'y a RIEN, là. Des taupes. De très grosses taupes. On s\'en va.' }] }],
    ardoise: [{ si: ['ile:semaphore'], titre: 'L\'ardoise de la place', dit: ['« IMPÔT DU MOIS : RIEN. IMPÔT DU MOIS PROCHAIN : RIEN. FÊTE : CE SOIR. DEMAIN AUSSI. »'] }, { titre: 'L\'ardoise de la place', dit: ['« ADULTES : 100 000. ENFANTS : 50 000. » Dessous, à la craie, quelqu\'un a compté les habitants. Le chiffre a été corrigé plusieurs fois. Toujours vers le bas.'] }],
    amandine: [
      { si: ['boulettes'], dit: ['Un POULPE ? J\'ai donné ma sauce à un poulpe ? ... Il a dit quoi ? « La meilleure du monde » ? Bon. C\'est un poulpe qui a du goût.'] }, { si: ['sauce_prise'], dit: ['Porte-lui, avant qu\'elle tourne. Et dis-lui de remuer dans le sens des aiguilles d\'une montre. TOUJOURS.'] },
      { si: ['hatchan_vu'], signe: '!', dit: ['Une sauce pour des boulettes ? Il m\'en reste un bocal. Le dernier. C\'est pour qui ? ... Quelqu\'un qui a de bons yeux et beaucoup de bras. Hum. Il est poli, au moins ?', 'Alors prends. De toute façon, ici, plus personne n\'a de quoi mettre sous la sauce.'], puis: [{ fait: 'sauce_prise' }, { sac: 'sauce' }] },
      { si: ['ile:semaphore'], dit: ['Tout est GRATUIT ! Il n\'y a rien, mais c\'est gratuit !'] }, { dit: ['Je ne vends plus rien depuis mardi. Je compte. Il manque onze mille berrys à la famille d\'en bas. Je vais encore vendre l\'enseigne.'] },
    ],
    rondin: [{ si: ['ile:semaphore'], dit: ['J\'ai pêché un thon grand comme ça ! Je l\'ai regardé. Il m\'a regardé. Je l\'ai relâché. Je crois que j\'ai besoin d\'un peu de temps.'] }, { si: ['taxe_vue'], dit: ['Tu ne lui en veux pas, à la petite ? Quand elle passe, on baisse la tête et on dit du mal d\'elle, tout bas. On a répété, tu sais. On n\'est pas très bons comédiens.'] }, { dit: ['Je n\'ai rien vu, rien entendu, et j\'ai un rhume. Si tu cherches quelqu\'un qui parle, ce n\'est pas ici. Et ce n\'est pas moi. Et ce n\'est pas aujourd\'hui.'] }],
  };

  const detours = {
    // --- la premiere carte de Nami
    cadre: [
      { si: [...CARTE.faits, '!carte_rendue'], signe: '!', titre: 'Le chevalet', dit: ['Quatre morceaux. Les bords se touchent, la côte se referme. C\'est toute l\'île, vue par quelqu\'un qui avait huit ans et qui l\'aimait beaucoup.'], choix: [oui('Recoller la carte', { dit: ['Au dos, d\'une écriture de grande personne : « Dessiné de mémoire par ma fille. Il ne manque RIEN. Un jour, elle dessinera le monde. B. »', { qui: 'nami', texte: '... Je croyais qu\'elle avait brûlé. Je croyais que tout avait brûlé.' }], puis: [{ fait: 'cadre_vu' }, { fait: 'carte_rendue' }, { paie: 2 }] })] },
      { si: ['carte_rendue'], titre: 'La première carte', dit: ['Elle est un peu de travers, un peu froissée, et très juste. Sous la croix « ICI C\'EST NOUS », quelqu\'un a ajouté, au crayon : « ENCORE. »'] },
      { titre: 'Un chevalet vide', dit: ['Quatre punaises, et quatre coins de papier restés dessous. Il y avait une carte, ici. On l\'a arrachée d\'un seul coup. Le vent a dû faire le reste.'], puis: [{ fait: 'cadre_vu' }] },
    ],
    photo: [{ titre: 'Une photo dans un cadre', dit: ['Une femme à crête rose, une cigarette, un sourire immense. Une petite fille sous chaque bras. Elles tirent toutes les trois la langue.'] }],
    paniers: [{ titre: 'Un panier de mandarines', dit: ['Sur l\'anse, un papier : « Pour quand tu rentres. » Le papier a jauni. Les mandarines, elles, sont changées tous les jours.'] }],
    // --- le metre de Chabo
    maison_chabo: [
      { si: ['gosa_vue', '!metre_pris'], signe: '!', titre: 'L\'atelier de Gosa', dit: ['Tout est tombé au plafond, qui est maintenant le plancher. Des rabots, des clous, une ceinture à outils. Et un mètre pliant, avec un nom gravé.'], choix: [oui('Le prendre pour Chabo', { puis: [{ fait: 'metre_pris' }, { sac: 'metre' }] })] },
      { titre: 'Une maison à l\'envers', dit: ['La porte est en haut, la cheminée est dans la terre. Par la fenêtre, on voit une lampe pendue vers le ciel.'] },
    ],
    boulangerie: [{ titre: 'La boulangerie', dit: ['L\'enseigne a la tête en bas. « NIAP. » Sous le toit, une fournée est restée dans le four. Elle a huit mois. Elle a l\'air d\'attendre des excuses.'] }], ecole_gosa: [{ titre: 'L\'école', dit: ['Les dessins sont encore punaisés aux murs. Il faut se pencher pour les voir à l\'endroit : des maisons, des soleils, et un poisson barré d\'une grande croix.'] }], mairie: [{ titre: 'La mairie', dit: ['Un registre ouvert : « Impôt : réglé. Réglé. Réglé. Réglé. En retard d\'un jour. » La page suivante est vide.'] }],
    // --- les boulettes du poulpe
    hatchan: [
      { si: ['sac:sauce'], signe: '?', dit: ['NYUU ! De la VRAIE sauce ! ... Elle est exactement comme dans mon rêve. Tiens, goûte. Six bras, six boulettes, une seule sauce !', 'C\'est la première fois qu\'un humain me donne quelque chose. D\'habitude, ils crient. Garde ça, c\'est ma pièce porte-bonheur. Si on se bat un jour, je taperai avec cinq bras seulement.'], puis: [{ rend: 'sauce' }, { fait: 'boulettes' }, { paie: 2 }] },
      { si: ['ile:semaphore', 'boulettes'], dit: ['J\'ai mal partout, et j\'ai six bras, alors ça fait beaucoup de partout. Mais j\'ai réfléchi, nyuu. Je vais l\'ouvrir, mon stand. Avec une pancarte. Tu viendras ?'] }, { si: ['boulettes'], dit: ['Huit à la minute ! Neuf quand je suis content ! ... Dis, si Arlong m\'appelle, il faudra que j\'y aille. C\'est mon ami d\'enfance. On reste copains quand même, nous deux ?'] },
      { si: ['hatchan_vu'], dit: ['Une sauce brune, un peu sucrée. Il paraît qu\'une dame du village sait la faire. Moi, quand j\'entre dans le village, tout le monde ferme les volets. Nyuu.'] },
      { signe: '!', dit: ['Nyuu ! Bonjour ! Tu viens voir Arlong ? Non ? Alors tu viens voir ma marmite ! Je suis Hatchan. Je suis un poulpe. Je fais des boulettes AU poulpe. Enfin, sans. C\'est compliqué.', 'Mon rêve, c\'est un stand au bord de l\'eau, avec une lanterne. J\'ai la pâte, j\'ai les six bras. Mais il me manque la SAUCE. Sans sauce, c\'est juste des balles.'], puis: [{ fait: 'hatchan_vu' }] },
    ],
    pot: [{ titre: 'Une marmite qui sourit', dit: ['Quelqu\'un a peint deux yeux et une bouche dessus. À l\'intérieur, six boulettes dorées, un peu carrées. Ça sent très bon. C\'est contrariant.'] }],
  };

  return {
    lieux: { bourg, gosa, parc, cartes: salleCartes, maison: maisonBell }, gens, objets, scenes: { ...histoire, ...detours, ...CARTE.scenes }, acquis: ['merry_vu', 'nojiko_vue', 'taxe_vue', 'gosa_vue', 'bell_sue', 'marines_battus', 'aide', 'kuroobi_battu', 'cartes_vues'],
    fete: { si: ['ile:semaphore'], genre: 'petales' }, embleme: { genre: 'chose', modele: 'tour_arlong', x: 14, y: 3, l: 7, p: 4 },
    batiments: [{ cle: 'maison_bell', modele: 'logis', sorte: 'konomi', teinte: 0, x: 22, y: 6, l: 5, p: 2, porte: 2, dans: 'maison' }],
    chemins: [
      { de: 'ile', a: 'bourg', porte: { x: 34, y: 13, modele: 'portique', sorte: 'fanions', invite: 'Aller à Cocoyashi' }, sortie: { x: 0, y: 11, sens: 'ouest', l: 3 } }, { de: 'bourg', a: 'gosa', porte: { x: 31, y: 11, modele: 'portique', sorte: 'fanions', invite: 'Aller à Gosa' }, sortie: { x: 0, y: 9, sens: 'ouest', l: 3 } },
      { de: 'gosa', a: 'parc', porte: { x: 33, y: 9, modele: 'portique', sorte: 'fanions', invite: 'Marcher sur Arlong Park', serrure: ['aide'], ferme: 'La route d\'Arlong Park. Deux hommes-poissons la gardent, dix fois la force d\'un homme chacun. On n\'y va pas pour regarder. On y va quand on a une raison.' }, sortie: { x: 0, y: 9, sens: 'ouest', l: 3 } },
      { de: 'parc', a: 'cartes', porte: { x: 20, y: 7, modele: 'porte_requin', invite: 'Entrer dans la tour', serrure: ['kuroobi_battu'], ferme: 'Une porte en forme de mâchoire. Kuroobi est debout entre elle et toi. Il fait craquer ses doigts, un par un. Il en a dix.' }, sortie: { x: 6, y: 8, sens: 'sud' } },
    ],
    choses: [
      chose('merry', 'merry', 24, 20, 'Regarder le Merry', { l: 6, p: 2, plat: true, acces: { dx: -1, dy: 0 }, si: ['!depart'] }), chose('tombe', 'tombe', 3, 15, 'Se recueillir', { teinte: 1, si: ['!depart'] }), chose('tombe_moulinet', 'tombe', 3, 15, 'Se recueillir', { teinte: 2, si: ['depart'] }),
      chose('tresor', 'tresor_verger', 20, 9, 'Regarder la terre', { l: 2, si: ['!marines_battus'] }), chose('trou', 'tresor_verger', 20, 9, 'Regarder le trou', { l: 2, teinte: 1, si: ['marines_battus'] }),
      adversaire('marines', 21, 11, { troupe: ['marine_recrue', 'marine_recrue', 'marine_sabreur'], gagne: ['marines_battus'], sens: -1, si: ['bell_sue', '!marines_battus', AVANT] }), { cle: 'marine_b', genre: 'pnj', x: 19, y: 11, sens: 1, si: ['bell_sue', '!marines_battus', AVANT], scene: 'marines', gens: 'nezumi_homme' }, ...CARTE.dans('ile'),
    ],
    histoire: {
      nom: 'Cent millions', bilan: 'Arlong Park est tombé. Nami rit, et vingt villages avec elle.', etapes: [
        { fin: ['merry_vu'], texte: 'Une tête de mouton dépasse des branches, à l\'est du quai. Va voir.', ou: 'merry' }, { fin: ['nojiko_vue'], texte: 'Une jeune fille avec un bâton garde la maison, sur la butte.', ou: 'nojiko' }, { fin: ['taxe_vue'], texte: 'Trouve Genzo, le gendarme, à Cocoyashi. À l\'est du verger.', ou: 'genzo' },
        { fin: ['gosa_vue'], texte: 'Continue vers l\'est, jusqu\'à Gosa. Regarde ce qu\'Arlong en a fait.', ou: 'chabo' }, { fin: ['bell_sue'], texte: 'Nojiko est sur le cap, tout à l\'ouest du verger. Demande-lui pour sa mère.', ou: 'nojiko_tombe' }, { fin: ['marines_battus'], texte: 'Des soldats creusent sous les mandariniers, devant la maison !', ou: 'marines' },
        { fin: ['aide'], texte: 'Nami a couru vers Cocoyashi. Le village entier est sur la place.', ou: 'genzo_place' }, { fin: ['kuroobi_battu'], texte: 'La route est ouverte, à l\'est de Gosa. Marche sur Arlong Park.', ou: 'kuroobi' }, { fin: ['cartes_vues'], texte: 'Entre dans la tour. Va voir le bureau de Nami.', ou: 'bureau' },
        { fin: ['ile:semaphore'], texte: 'Arlong est devant sa tour, avec sa scie. C\'est maintenant.', ou: 'G1' }, { fin: ['depart'], texte: 'Genzo regarde la mer, sur le quai. Va lui dire au revoir.', ou: 'genzo_quai' },
      ],
    },
    quetes: [
      { cle: 'carte', nom: 'Dessinée de mémoire', si: ['cadre_vu'], etapes: [{ fin: CARTE.faits, texte: 'Retrouve les morceaux de la carte : {n} sur 4. Quai, Cocoyashi, Gosa, maison.', ou: 'cadre' }, { fin: ['carte_rendue'], texte: 'Recolle la carte sur le chevalet, chez Bell-mère.', ou: 'cadre' }], bilan: 'La première carte de Nami est revenue à sa place. Il ne manque rien.' },
      { cle: 'chabo', nom: 'Le mètre du charpentier', si: ['gosa_vue'], etapes: [{ fin: ['metre_pris'], texte: 'Chabo veut se battre seul. Fouille la maison de son père, à Gosa.', ou: 'maison_chabo' }, { fin: ['chabo_bati'], texte: 'Rends le mètre de son père à Chabo.', ou: 'chabo' }], bilan: 'Chabo a rendu le sabre. Il a gardé le mètre. Gosa sera rebâtie à l\'endroit.' },
      { cle: 'boulettes', nom: 'Il ne manque que la sauce', si: ['hatchan_vu'], etapes: [{ fin: ['sauce_prise'], texte: 'Quelqu\'un, à Cocoyashi, sait faire une sauce brune un peu sucrée.', ou: 'amandine' }, { fin: ['boulettes'], texte: 'Rapporte la sauce à Hatchan, au bord de l\'eau, à Gosa.', ou: 'hatchan' }], bilan: 'Six bras, six boulettes, une sauce. Un poulpe a retrouvé son rêve.' },
    ],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_SEMAPHORE;
