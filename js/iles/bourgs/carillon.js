// Le village de Sirop : la rue, le Meshi, le manoir de Kaya sur sa colline, et la pente nord ou accoste le Chat Noir.
// Usopp, Kaya, Merry, Klahadore, Django et les trois gamins viennent du manga ; les paroles, et les autres habitants, sont de nous.
var BOURG_CARILLON = (function (PLUME) {
  'use strict';
  const { oui, chose, coffre, barre, adversaire, semer } = PLUME;

  // Usopp est d'ici : s'il est deja du voyage, il a couru chez lui des que l'ancre a touche le sable. S'il est le capitaine, Piment tient sa place.
  const LUI = ['chef:usopp'], AVANT = '!ile:carillon';

  const BOUTONS = semer('bouton', { modele: 'bouton_chat', invite: 'Ramasser', titre: 'Un bouton en tête de chat', son: 'cristal', plat: true }, [
    { zone: 'ile', x: 14, y: 20, dit: 'Un bouton noir, avec deux oreilles et deux yeux jaunes. Il est tombé d\'un manteau que personne ne porte par ici.' },
    { zone: 'village', x: 8, y: 18, dit: 'Encore un. Derrière le puits, juste à la bonne hauteur pour regarder dans la rue sans être vu.' },
    { zone: 'village', x: 29, y: 10, dit: 'Celui-ci était sous un rebord de fenêtre. Quelqu\'un s\'est assis là longtemps. Il a mangé des sardines.' },
    { zone: 'jardin', x: 4, y: 12, dit: 'Au pied de la haie du manoir. La haie a un trou. Le trou a la taille d\'un homme qui rampe.' },
    { zone: 'pente', x: 7, y: 11, dit: 'Celui-là est accroché à un bout de tissu noir. On dirait qu\'un chat s\'est battu avec une ronce, et qu\'il a perdu.' },
  ]);
  const HUILE = semer('huile', { modele: 'huile', invite: 'Prendre le tonneau', titre: 'Un tonneau d\'huile', son: 'pas', si: ['merry_trouve'] }, [
    { zone: 'meshi', x: 12, y: 6, si: ['merry_trouve'], dit: 'L\'huile de friture du Meshi. Elle a cuit trois mille beignets. Elle glisse rien qu\'en la regardant.' },
    { zone: 'village', x: 16, y: 8, si: ['merry_trouve'], dit: 'L\'huile des lampes du village. Ce soir, on se couchera tôt. Personne ne saura pourquoi.' },
    { zone: 'jardin', x: 8, y: 6, si: ['merry_trouve'], dit: 'L\'huile des gonds du manoir. Trois ans de portes qui ne grincent pas : il avait pensé à tout, ce majordome.' },
  ]);

  // --- lieux -----------------------------------------------------------------------------
  const village = {
    nom: 'Le village de Sirop', sous: 'Il ne s\'y passe jamais rien', fete: { si: ['ile:carillon'], genre: 'petales' }, taille: [34, 23], graine: 14,
    traits: [['terre', 17, 11.5, 16, 10.6, 0.3], ['pre', 17, 11, 15, 10], ['mont', 17, 1, 13, 1.6, 0.4], ['fleurs', 27, 17, 3, 1.6], ['fleurs', 6, 15, 2.4, 1.4], ['fleurs', 14, 14, 2, 1], ['sentier', 17, 21, 17, 3], ['sentier', 17, 12, 6, 12, 6, 9], ['sentier', 17, 12, 27, 12, 27, 9], ['sentier', 27, 12, 32, 12], ['sentier', 9, 12, 9, 15], ['sentier', 2, 12, 6, 12], ['boite', 15, 10, 5, 4, ':'], ['boite', 1, 11, 2, 2, ':'], ['boite', 31, 11, 3, 2, ':'], ['bois', 17, 12, 15, 10, 0.1]],
    batiments: [
      { cle: 'meshi', modele: 'logis', sorte: 'sirop', type: 'chope', teinte: 1, x: 4, y: 6, l: 5, p: 2, porte: 2, dans: 'meshi' },
      { cle: 'tisane', modele: 'logis', sorte: 'sirop', type: 'feuille', teinte: 2, x: 25, y: 6, l: 4, p: 2, porte: 2, dans: 'tisane' },
      { cle: 'boulanger', modele: 'logis', sorte: 'sirop', teinte: 0, x: 11, y: 5, l: 4, p: 2, porte: 2, ferme: 'Une voix, derrière la porte : « Si c\'est pour dire que les pirates arrivent, c\'est NON. »' },
      { cle: 'chez_usopp', modele: 'logis', sorte: 'sirop', type: 'etoile', teinte: 0, x: 20, y: 16, l: 4, p: 2, porte: 1, dans: 'chez_usopp' },
      { cle: 'ecole', modele: 'logis', sorte: 'sirop', type: 'livre', teinte: 1, x: 11, y: 16, l: 3, p: 2, porte: 1, ferme: 'L\'école. Trois chaises vides au premier rang, et un mot d\'excuse : « Nous sommes en mission. Signé : les pirates d\'Usopp. »' }],
    choses: [
      { cle: 'usopp_village', genre: 'pnj', x: 17, y: 11, sens: 1, si: ['guetteurs_battus', '!menteur', AVANT], gens: 'usopp' }, { cle: 'balai', genre: 'pnj', x: 19, y: 10, sens: -1, si: [['!complot', 'ile:carillon']], scene: 'lavandiere', gens: 'lavandiere' },
      chose('ardoise_mensonges', 'panneau', 20, 13, 'Lire l\'ardoise'), coffre('coffre_village', 30, 18), ...BOUTONS.dans('village'), ...HUILE.dans('village')],
    meubles: [{ meuble: 'puits', x: 8, y: 17 }, { meuble: 'banc', x: 24, y: 14 }, { meuble: 'massif', x: 10, y: 9 }, { meuble: 'massif', x: 23, y: 8 }, { meuble: 'etendoir', x: 15, y: 19, l: 2 }, { meuble: 'tonneau', x: 9, y: 7 }, { meuble: 'lampadaire', x: 14, y: 11 }, { meuble: 'lampadaire', x: 21, y: 11 }],
  };
  const BUISSON = [[3, 14], [4, 14], [5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [10, 14], [11, 14], [12, 14], [16, 14], [17, 14], [18, 14], [19, 14], [20, 14], [21, 14], [22, 14], [23, 14], [24, 14], [25, 14], [26, 14]];
  const jardin = {
    nom: 'Le manoir de Kaya', sous: 'Interdit aux menteurs', taille: [30, 20], graine: 5, fete: { si: ['ile:carillon'], genre: 'petales' },
    traits: [['terre', 14.5, 9.5, 14, 9, 0.2], ['pre', 14.5, 10, 13, 9], ['mont', 14, 1, 12, 1.6, 0.4], ['fleurs', 5, 9, 2.4, 2], ['fleurs', 25, 10, 2.2, 2], ['fleurs', 15, 11, 3, 1], ['sentier', 14, 18, 14, 8], ['boite', 9, 8, 12, 2, '_'], ['enclos', 22, 5, 5, 4, 24], ['bois', 14, 17, 13, 2, 0.16]],
    batiments: [{ cle: 'manoir', modele: 'logis', sorte: 'manoir', taille: 2, teinte: 0, x: 10, y: 4, l: 9, p: 3, porte: 4, dans: 'salon', si: [['menteur', 'ile:carillon']], ferme: 'Une porte très haute, très propre, très fermée. Deux gardes te regardent derrière la vitre. Une petite plaque : « Livraisons : de l\'autre côté. Menteurs : nulle part. »' }],
    choses: [
      { cle: 'usopp_jardin', genre: 'pnj', x: 20, y: 10, sens: 1, si: ['meshi_vu', '!kaya_vue', AVANT], gens: 'usopp' }, { cle: 'klahadore', genre: 'pnj', x: 16, y: 8, sens: -1, si: ['!complot', AVANT] }, chose('arbre_kaya', 'arbre_fenetre', 20, 7, 'Regarder l\'arbre', { l: 2, fige: true }), chose('rosiers', 'massif', 5, 9, 'Regarder les rosiers'), chose('ruche', 'ruche', 25, 11, 'Approcher la ruche'),
      { cle: 'kaya_jardin', genre: 'pnj', x: 15, y: 11, sens: 1, si: ['ile:carillon', 'depart'], gens: 'kaya' }, barre('grille_jardin', 'grille', 24, 8), coffre('coffre_jardin', 24, 6), ...BOUTONS.dans('jardin'), ...HUILE.dans('jardin')],
    meubles: [...BUISSON.map(([x, y]) => ({ meuble: 'haie_taillee', x, y })), { meuble: 'portail_manoir', x: 13, y: 14, l: 3, seuil: 1 }, { meuble: 'banc', x: 8, y: 10 }, { meuble: 'lampadaire', x: 11, y: 10 }, { meuble: 'lampadaire', x: 18, y: 10 }],
  };
  // La pente nord : trois paliers entre deux falaises, qui descendent vers la plage. C'est le seul chemin entre la mer et le village.
  const pente = {
    nom: 'La pente nord', sous: 'Le seul chemin entre la mer et le village', taille: [38, 17], graine: 21,
    traits: [['boite', 1, 3, 25, 10], ['terre', 27, 8, 7, 6, 0.4], ['boite', 1, 1, 25, 3, '^'], ['boite', 1, 13, 25, 3, '^'], ['palier', 3, 0, 1, 10, 15], ['palier', 2, 10, 1, 7, 15], ['palier', 1, 17, 1, 7, 15], ['marches', '<', 10, 6, 5], ['marches', '<', 17, 6, 5], ['marches', '<', 24, 6, 5], ['pre', 5, 8, 5, 5], ['fleurs', 5, 5, 2, 1], ['sentier', 1, 8, 28, 8]],
    poses: { G: [28, 8], B: [31, 11] }, plus: { G1: { si: [['nyaban_battus', 'ile:carillon']] } },
    choses: [
      { cle: 'usopp_pente', genre: 'pnj', x: 8, y: 7, sens: 1, si: ['kaya_vue', '!complot', AVANT], gens: 'usopp' }, { cle: 'usopp_nord', genre: 'pnj', x: 8, y: 9, sens: 1, si: ['pente_huilee', AVANT], gens: 'usopp' }, chose('tombe', 'tombe', 4, 5, 'Regarder la tombe', { teinte: 0, si: ['!fleurs_posees'] }), chose('tombe_fleurie', 'tombe', 4, 5, 'Regarder la tombe', { teinte: 1, si: ['fleurs_posees'] }),
      adversaire('guetteurs', 27, 8, { troupe: ['pirate_recrue', 'pirate_tireur'], noms: ['Guetteur du Chat Noir', 'Tireur du Chat Noir'], gagne: ['guetteurs_battus'], sens: 1, si: ['complot', '!menteur', AVANT] }), { cle: 'guetteur_b', genre: 'pnj', x: 27, y: 10, sens: 1, si: ['complot', '!guetteurs_battus', '!menteur', AVANT], scene: 'guetteurs', gens: 'chat' },
      adversaire('chats', 14, 8, { troupe: ['pirate_recrue', 'pirate_recrue', 'pirate_tireur'], gagne: ['chats_battus'], sens: -1, si: ['pente_huilee', '!chats_battus', AVANT] }), { cle: 'chat_b', genre: 'pnj', x: 15, y: 7, sens: -1, si: ['pente_huilee', '!chats_battus', AVANT], scene: 'chats', gens: 'chat' }, { cle: 'chat_c', genre: 'pnj', x: 15, y: 9, sens: -1, si: ['pente_huilee', '!chats_battus', AVANT], scene: 'chats', gens: 'chat' },
      adversaire('nyaban', 21, 8, { troupe: ['hache', 'arbalete'], gagne: ['nyaban_battus'], sens: -1, si: ['pente_huilee', '!nyaban_battus', AVANT] }), { cle: 'buchi', genre: 'pnj', x: 22, y: 9, sens: -1, si: ['pente_huilee', '!nyaban_battus', AVANT], scene: 'nyaban' },
      chose('bezan', 'navire_chat', 27, 3, 'Regarder le navire', { l: 7, p: 2, plat: true, fige: true, si: ['pente_huilee', AVANT] }), coffre('coffre_plage', 32, 7, { sorte: 'quai' }), ...BOUTONS.dans('pente')],
    meubles: [{ meuble: 'rochers', x: 25, y: 4 }, { meuble: 'rochers', x: 30, y: 12 }],
  };
  const meshi = {
    nom: 'Le Meshi', sous: 'Beignets, bavardages et mauvaise foi', biome: 'plage', interieur: 'taverne', tapis: [{ x: 1, y: 4, l: 5, p: 2, teinte: 0 }, { x: 8, y: 4, l: 4, p: 2, teinte: 0 }],
    plan: ['.E..R..L.q...H', '...M..........', 'K....r......f.', '..............', '.ot.o...ot.o..', '..............', 'a...ot.o......', 'aa............', '..............'],
    legende: { E: ['rayon', 3, 1, { sorte: 'bocaux' }], R: ['rayon', 3, 1, { sorte: 'barils' }], L: ['horloge'], H: ['herbes_seches', 1, 1, { plat: true }], K: ['comptoir', 5], M: 'galette', f: ['fourneau', 2], r: { genre: 'chose', cle: 'menu', modele: 'chevalet', invite: 'Lire le menu' } },
    choses: [{ cle: 'usopp_meshi', genre: 'pnj', x: 9, y: 3, sens: -1, si: ['usopp_vu', '!meshi_vu', AVANT], gens: 'usopp' }, ...HUILE.dans('meshi')],
  };
  const tisane = {
    nom: 'Chez Mémé Tisane', sous: 'Tout se soigne, sauf la mauvaise foi', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 4, p: 3, teinte: 2 }],
    tons: { plancher: ['#5a4a34', '#786446', '#97805a', '#b59d74'], tapis: ['#3a5a3a', '#4f7a48', '#6f9a58', '#98bd74'], murs: { haut: '#7f9a62', clair: '#96b078', bas: ['#3a3426', '#544a34', '#706446', '#8e805c'] } },
    plan: ['H...E..L..l.', '............', '.c..M.......', '......oo....', 'p.....t..o..', '...........q', 'A..........p', '............'],
    legende: { H: ['herbes_seches', 3, 1, { plat: true }], E: ['rayon', 3, 1, { sorte: 'bocaux' }], L: ['horloge'], c: ['chaudron'], M: 'tisane', A: ['fauteuil', 1, 1, { teinte: 2 }] },
  };
  const chez_usopp = {
    nom: 'Chez Usopp', sous: 'Quartier général d\'une flotte immense', biome: 'plage', interieur: 'maison', tapis: [{ x: 4, y: 3, l: 4, p: 3, teinte: 1 }],
    plan: ['.E..F..W..l.', '............', '.d..........', '.........o..', '....t.......', 'q..........1', 'a..........p', '............'],
    legende: { d: { genre: 'chose', cle: 'affiche_yasopp', modele: 'bureau', sorte: 'froid', l: 2, invite: 'Regarder le bureau' }, t: { genre: 'chose', cle: 'plans_usopp', modele: 'table_cartes', invite: 'Regarder les plans', l: 2 }, 1: { genre: 'coffre', cle: 'coffre_usopp' } },
  };
  const salon = {
    nom: 'Le salon du manoir', sous: 'Un si beau silence', biome: 'plage', interieur: 'maison', tapis: [{ x: 5, y: 3, l: 5, p: 3, teinte: 1 }],
    tons: { plancher: ['#4a3424', '#6a4c34', '#8c6848', '#b08a62'], tapis: ['#24405a', '#345c7c', '#4f82a4', '#84b0c8'], murs: { haut: '#dcd6c2', clair: '#efeadb', bas: ['#4a3a2c', '#6a5440', '#8a7056', '#aa9070'] } },
    plan: ['.E..F..W....L..', '...............', 'p......y......p', '...............', '..A........K.b.', '....g..........', 'C............1.', '...............'],
    legende: { L: ['horloge'], A: ['fauteuil', 1, 1, { teinte: 1 }], K: ['fauteuil', 1, 1, { teinte: 1 }], b: ['commode', 1], g: { genre: 'chose', cle: 'lunettes', modele: 'lunettes_cassees', invite: 'Ramasser les morceaux', si: ['menteur', AVANT] }, y: 'merry', 1: { genre: 'coffre', cle: 'coffre_salon' } },
    choses: [{ cle: 'kaya_salon', genre: 'pnj', x: 9, y: 3, sens: -1, si: [['!pente_huilee', 'ile:carillon'], ['menteur', 'ile:carillon'], '!depart'], gens: 'kaya' }],
  };

  const gens = {
    usopp: { nom: 'Usopp, grand capitaine', id: 'usopp', ou: [18, 15], sens: -1, si: ['!usopp_vu', AVANT], masque: { si: LUI, nom: 'Piment, premier lieutenant', id: 'v_piment' } }, usopp_sud: { nom: 'Usopp, grand capitaine', id: 'usopp', ou: [18, 13], sens: 1, si: ['merry_trouve', '!pente_huilee', AVANT], masque: { si: LUI, nom: 'Piment, premier lieutenant', id: 'v_piment' } },
    kaya: { nom: 'Kaya', id: 'v_kaya', ou: [19, 19], sens: -1, si: ['ile:carillon', '!depart'] }, carotte: { nom: 'Carotte, espion', id: 'v_carotte', zone: 'village', ou: [15, 16], sens: 1 }, galette: { nom: 'Galette, patronne du Meshi', id: 'v_margot' }, tisane: { nom: 'Mémé Tisane, herboriste', id: 'v_tisane' }, bemol: { nom: 'Bémol, compositeur', id: 'v_bemol', zone: 'village', ou: [7, 13], sens: 1 },
    prudent: { nom: 'Le vieux Prudent', id: 'v_prudent', zone: 'village', ou: [25, 15], sens: 1 }, lavandiere: { nom: 'Une voisine et son balai', id: 'v_sonnaille' }, merry: { nom: 'Merry, majordome', id: 'v_merry', si: [['menteur', 'ile:carillon']] }, klahadore: { nom: 'Klahadore, majordome', id: 'v_klahadore' },
    guetteurs: { nom: 'Un guetteur du Chat Noir', id: 'pirate_tireur' }, chats: { nom: 'Un pirate du Chat Noir', id: 'pirate_recrue' }, chat: { nom: 'Un pirate du Chat Noir', id: 'pirate_recrue' }, nyaban: { nom: 'Sham, frère Nyaban', id: 'arbalete' }, buchi: { nom: 'Buchi, frère Nyaban', id: 'hache' },
  };
  const objets = {
    miel: { nom: 'Rayon de miel sauvage', texte: 'Encore tiède. Il vibre très légèrement.' }, boules: { nom: 'Deux boules de cire', texte: 'À la bonne taille pour des oreilles de compositeur.' }, roses: { nom: 'Des roses blanches', texte: 'Coupées dans le jardin de Kaya. Avec sa permission, criée par la fenêtre.' },
  };

  // --- paroles ---------------------------------------------------------------------------
  const histoire = {
    arrivee_village: [{ si: ['!village_vu'], dit: ['Des toits de chaume, une odeur de beignet, un chat qui dort au milieu de la rue. Le genre d\'endroit où l\'on vient oublier la mer.'], puis: [{ fait: 'village_vu' }] }],
    usopp: [
      { si: LUI, signe: '!', dit: ['CAPITAINE USOPP ! Tu es rentré ! Avec un équipage ! Un VRAI ! Nous, on a crié tous les matins à ta place !', 'Tu cherches un navire ? Il n\'y a que mademoiselle Kaya qui en a un. Viens au Meshi, on t\'explique tout.'], puis: [{ fait: 'usopp_vu' }] },
      { si: ['avec:usopp'], signe: '!', dit: ['Alors ? Belle plage, hein ? J\'en ai chassé onze monstres marins. Bon. Un crabe. Mais il était de mauvaise humeur.', 'Tu veux un vrai navire ? Je sais qui en a un. Suis-moi au Meshi, le restaurant du village.'], puis: [{ fait: 'usopp_vu' }] },
      { signe: '!', dit: ['Moi, c\'est Usopp, le meilleur tireur de cette plage. Je monte la garde. Des pirates pourraient nous attaquer, un jour.', 'Vous ne venez pas nous attaquer ? Vous cherchez un NAVIRE ? Fallait le dire !', 'Il n\'y en a qu\'un, ici. Suivez-moi au Meshi, le restaurant du village. Je vous explique en mangeant.'], puis: [{ fait: 'usopp_vu' }, { fait: 'usopp_croise' }] }],
    usopp_meshi: [
      { si: LUI, signe: '!', dit: ['Mademoiselle Kaya habite le manoir, sur la colline, à l\'est. Elle est malade, et elle ne sort plus depuis la mort de ses parents. C\'est toi qui la faisais rire, tous les midis.', 'Mais Klahadore, son majordome, ne veut plus qu\'on l\'approche. Il est arrivé il y a trois ans, et personne ne sait d\'où. C\'est louche, non ?'], puis: [{ fait: 'meshi_vu' }, { gain: { xp: 40 } }] },
      { signe: '!', dit: ['Le navire est à Kaya, la fille du manoir, sur la colline, à l\'est. Mais elle est très malade, alors on ne l\'embête pas avec ça.', 'Ses parents sont morts l\'an dernier. Depuis, elle ne sort plus. Alors, tous les midis, je grimpe à sa fenêtre et je lui invente des aventures. Elle sait que c\'est faux. Mais elle rit.', 'C\'est l\'heure, venez. Et méfiez-vous de Klahadore, son majordome. Il est arrivé il y a trois ans, et personne ne sait d\'où.'], puis: [{ fait: 'meshi_vu' }, { gain: { xp: 40 } }] }],
    usopp_jardin: [
      { si: LUI, signe: '!', dit: ['Elle est à sa fenêtre ! Vas-y, grimpe ! Raconte-lui le coup du poisson rouge géant ! Moi, je guette le majordome.'], puis: [{ fait: 'kaya_vue' }, { paie: 1 }, { scene: 'sirop_manoir' }] },
      { signe: '!', dit: ['Chut. C\'est sa fenêtre. Hier, je lui ai raconté le poisson rouge géant. Aujourd\'hui, c\'est la taupe géante.', 'Et pas de bruit. Si Klahadore nous trouve, il nous chasse.'], puis: [{ fait: 'kaya_vue' }, { paie: 1 }, { scene: 'sirop_manoir' }] }],
    klahadore: [{ si: ['kaya_vue'], dit: ['Ce garçon ne remettra plus les pieds ici. Vous non plus. Je ne le dirai qu\'une fois.'] }, { dit: ['Mademoiselle Kaya ne reçoit personne. Elle a besoin de calme, et de moi.', { recit: 'Il remonte ses lunettes avec la paume de la main, bien à plat. Quel drôle de geste.' }] }],
    usopp_pente: [
      { si: LUI, signe: '!', dit: ['Capitaine ! En bas, sur la plage, il y a un type bizarre avec des lunettes en forme de cœur. Et le majordome est avec lui. Écoute !'], puis: [{ fait: 'complot' }, { scene: 'sirop_falaise' }, { aller: { zone: 'pente', x: 31, y: 9 } }] },
      { signe: '!', dit: ['Je ne regrette pas ce coup de poing. Mon père s\'appelle Yasopp. C\'est un pirate, il est parti quand j\'étais petit, et j\'en suis fier. Un jour, moi aussi, je prendrai la mer.', { qui: 'shanks', texte: 'Yasopp ? Le meilleur tireur que je connaisse. Il parle de toi tout le temps. TOUT le temps.' }, 'Attends. Baisse-toi. Il y a quelqu\'un en bas, sur la plage. ... C\'est Klahadore ! Avec qui il parle ?'], puis: [{ fait: 'complot' }, { scene: 'sirop_falaise' }, { aller: { zone: 'pente', x: 31, y: 9 } }] }],
    guetteurs: [{ signe: '!', dit: ['Dis donc... Les morts, ça se lève ?', { qui: 'chat', texte: 'Non. Le capitaine Kuro a dit : « Allez vérifier. Si ça respire encore, finissez le travail. »' }, 'Alors on a un problème. Ça respire.'], choix: [oui('Bâiller, et se battre', { puis: [{ combat: 'guetteurs' }] })] }],
    usopp_village: [
      { si: LUI, signe: '!', dit: ['Dis-leur, capitaine ! Toi, ils te croiront ! ... Ah non. Toi, justement, ils ne te croiront pas. On n\'avait pas pensé à ça.'], choix: [oui('Crier la vérité quand même', { puis: [{ fait: 'menteur' }, { scene: 'sirop_menteur' }] })] },
      { signe: '!', dit: ['TU ES EN VIE ? Après une chute PAREILLE ? ... Bon. Les pirates attaquent demain, à l\'aube. Ils veulent tuer Kaya. Il faut prévenir tout le monde !', 'LES PIRATES ARRIVENT ! C\'est VRAI, cette fois ! ... Pourquoi ils prennent leurs balais ?'], choix: [oui('Crier avec Usopp', { puis: [{ fait: 'menteur' }, { scene: 'sirop_menteur' }] })] }],
    lunettes: [{ titre: 'Des lunettes neuves', dit: ['C\'était un cadeau. Il reste le ruban, et une carte : « Pour tes trois ans parmi nous. Kaya. » On a marché dessus. Lentement.'], puis: [{ fait: 'lunettes_vues' }] }],
    merry: [
      { si: ['ile:carillon'], dit: ['Dix-sept points de suture. Je les ai comptés, je ne dormais pas. Mademoiselle Kaya les a faits elle-même. Elle veut devenir médecin.', { si: ['depart'], texte: 'Prenez soin de mon navire. Je l\'ai dessiné moi-même. La figure de proue, surtout. Il paraît qu\'elle ressemble à quelqu\'un.' }] },
      { si: ['!merry_trouve'], signe: '!', dit: [{ recit: 'Merry est assis par terre. Cinq griffures lui barrent la poitrine. « N\'approchez pas... Ah. Ce n\'est pas lui. »' }, 'C\'est Klahadore qui m\'a fait ça. C\'est un pirate, le capitaine Kuro. Trois ans qu\'il attend de voler la fortune de mademoiselle.', { qui: 'kaya', texte: 'Usopp avait couru jusqu\'ici pour me prévenir. Et moi, je l\'ai giflé.' }, { qui: 'kaya', texte: 'Allez l\'aider, je vous en prie. Moi, je soigne Merry. Après... après, j\'irai parler à Klahadore.' }], puis: [{ fait: 'merry_trouve' }, { paie: 1 }] },
      { dit: ['Je tiendrai. Un majordome tient toujours. C\'est écrit dans le contrat.'] }],
    kaya_salon: [{ si: ['ile:carillon'], dit: ['J\'ai marché jusqu\'à la porte, ce matin. Puis jusqu\'au portail. Demain, j\'irai jusqu\'au Meshi. J\'ai commandé un beignet.'] }, { si: ['merry_trouve'], dit: ['Dites à Usopp que je le crois. Et que je lui demande pardon.'] }, { dit: ['Merry ! Merry, ouvre les yeux ! ... S\'il vous plaît. Écoutez-le. Il veut dire quelque chose.'] }],
    kaya_jardin: [{ dit: ['Je le regarde partir tous les jours, d\'ici. Il n\'est plus là, mais je regarde quand même. Et tous les matins, à l\'aube, les trois petits crient à sa place.'] }],
    usopp_sud: [
      { si: [...LUI, ...HUILE.faits], signe: '?', dit: ['Les trois tonneaux y sont ! On verse, capitaine ? Les pirates monteront par ici, c\'est sûr. Presque sûr.'], choix: [oui('Verser l\'huile et attendre l\'aube', { puis: [{ fait: 'pente_huilee' }, { paie: 1 }, { scene: 'sirop_aube' }, { aller: { zone: 'pente', x: 4, y: 8 } }] })] },
      { si: HUILE.faits, signe: '?', dit: ['Trois tonneaux d\'huile ! On les verse sur la pente, les pirates glissent, et on leur tape dessus. C\'est un plan de grand capitaine.', 'J\'ai dit aux petits que j\'avais tout inventé. Demain matin, ils resteront au lit. C\'est mieux comme ça.', 'Toi, rien ne t\'oblige à rester. ... Mes jambes ? Elles tremblent de courage. Ça arrive.'], choix: [
        oui('Rester, bien sûr', { puis: [{ fait: 'pente_huilee' }, { paie: 1 }, { scene: 'sirop_aube' }, { aller: { zone: 'pente', x: 4, y: 8 } }] }), oui('Rester, parce qu\'il tremble et qu\'il reste', { puis: [{ fait: 'pente_huilee' }, { paie: 1 }, { scene: 'sirop_aube' }, { aller: { zone: 'pente', x: 4, y: 8 } }] })] },
      { dit: ['Les pirates arriveront par la plage. Il me faut trois tonneaux d\'huile pour la pente : un au Meshi, un devant chez le boulanger, un derrière le manoir.'] }],
    chats: [{ dit: ['À l\'attaque ! Miaou ! Le capitaine Django a dit : « On rase le village, et on est rentrés pour midi ! »', { qui: 'django', texte: 'Regardez bien l\'anneau. Quand je dirai « un, deux, Django », vous serez TRÈS forts. Un... deux...' }, { qui: 'chat', texte: 'GRAAAAH ! JE ME SENS TRÈS FORT !' }], choix: [oui('Leur barrer la pente', { puis: [{ combat: 'chats' }] })] }],
    nyaban: [{ dit: ['Oh non, Buchi. Des gens qui font peur. On n\'est que deux pauvres petits gardiens de bateau. Snif.', { qui: 'buchi', texte: 'Ne nous faites pas de mal ! On ne sait même pas se battre !' }, { recit: 'Il pleure très bien. Pendant ce temps, il sort ses griffes.' }], choix: [oui('Ne pas tomber dans le panneau', { puis: [{ combat: 'nyaban' }] })] }],
    usopp_nord: [{ si: LUI, dit: ['Capitaine, on t\'avait dit de rester au lit ! Ah non, c\'est toi qui nous l\'avais dit. On n\'a pas écouté.'] }, { si: ['nyaban_battus'], dit: ['C\'est lui, en bas. Kuro. Il ne crie pas, il ne court pas. C\'est ça qui fait le plus peur.', 'Vas-y. Moi, je tire d\'ici. Je ne raterai pas. Je mens sur tout, sauf sur ça.'] }, { dit: ['J\'ai mal partout, et je n\'ai pas reculé. Tu l\'as vu, hein ? Tu le raconteras ? Moi, on ne me croira pas.'] }],
    bezan: [{ titre: 'Le Bezan Black', dit: ['Un navire noir, à tête de chat. Il est arrivé sans un bruit, avec la nuit. Sur le pont, on entend ronfler, et parfois miauler.'] }],
    G1: [{ si: [AVANT], signe: '!', dit: ['Je vous avais donné cinq minutes pour raser ce village. Il est encore debout. Et ce sont mes hommes qui sont par terre.', { qui: 'django', texte: 'Capitaine Kuro, je peux tout expliquer. Un, deux...' }, 'Silence. J\'ai mis trois ans à faire croire que Kuro n\'existait plus. Personne ici ne pourra dire le contraire.'], choix: [oui('Rester entre lui et le village', { puis: [{ scene: 'sirop_kuro' }, { combat: 'G1' }] })] }],
    kaya: [
      { si: LUI, signe: '?', dit: ['Tu repars, Usopp. Je l\'ai su avant toi. Tu regardais la mer comme on regarde un gâteau.', 'Alors prends-le. Il est à toi. Merry l\'a dessiné, et moi, je l\'ai baptisé. Reviens me raconter. Des vraies histoires, cette fois. Je ferai semblant de ne pas les croire.'], choix: [oui('Monter à bord du Vogue Merry', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'sirop_merry' }, { recrue: 'usopp', niveau: 6 }] })] },
      { signe: '?', dit: ['Je suis venue à pied. Toute seule ! Merry me suit derrière un arbre. Il croit que je ne le vois pas.', 'Usopp nous a fait promettre de ne rien dire au village. Personne ne saura jamais que vous les avez sauvés.', 'Mais moi, je sais. Et je crois que vous cherchiez un navire.'], choix: [oui('Regarder derrière elle', { puis: [{ fait: 'depart' }, { paie: 2 }, { scene: 'sirop_merry' }, { recrue: 'usopp', niveau: 6 }] })] }],
    navire: [{ titre: 'Le Vogue Merry', dit: ['Une caravelle blanche et ronde, avec une tête de mouton qui sourit. Tu poses la main sur la coque. On dirait qu\'elle attendait.'] }],
  };

  const detours = {
    carotte: [
      { si: [...BOUTONS.faits, '!boutons_rendus'], signe: '?', dit: ['Cinq boutons ! Tous avec des moustaches ! Oignon, note : « Suspect numéro un : un chat. Suspect numéro deux : un GROS chat. »', 'Personne ne nous a crus. Et pourtant, on avait des PREUVES. Tiens, c\'est la caisse des pirates d\'Usopp. Il y a un caramel dedans. C\'était une grosse décision.'], puis: [{ fait: 'boutons_rendus' }, { paie: 2 }] },
      { si: ['boutons_rendus', 'ile:carillon'], dit: ['Oignon est tombé. Piment est tombé. Moi aussi. Mais on s\'est relevés ! Seulement, on a promis de ne pas le dire. Alors je n\'ai rien dit. Tu n\'as rien entendu.'] }, { si: ['boutons_rendus'], dit: ['L\'enquête avance. On sait que c\'est un chat, ou quelqu\'un qui perd ses boutons. Ou un chat qui perd ses boutons.'] },
      { si: ['carotte_vue'], dit: ['Un près du ponton, deux au village, un dans la haie du manoir, un en haut de la pente nord. On les a vus. On n\'a pas osé les prendre. On a trois paires de jambes, mais elles sont petites.'] },
      { signe: '!', dit: ['Agent Carotte, pirates d\'Usopp ! On mène une enquête. Quelqu\'un rôde autour du village, la nuit, et il perd ses boutons. Des boutons avec des OREILLES.', 'Il y en a cinq. On les a tous repérés. Mais les grands disent qu\'on ment, vu que c\'est notre métier. Ramène-les, toi. Toi, tu as l\'air vrai.'], puis: [{ fait: 'carotte_vue' }] }],
    galette: [
      { si: ['ile:carillon'], dit: ['Tu sais quoi ? Ce matin, à l\'aube, personne n\'a crié. J\'ai brûlé mes beignets. C\'est ce gamin qui me servait de réveil.'] },
      { si: ['menteur'], dit: ['Encore ses pirates ! Et maintenant, il accuse le majordome de mademoiselle Kaya ! Un homme si propre ! ... Quoi ? Pourquoi tu me regardes comme ça ?'] },
      { dit: ['Bienvenue au Meshi ! Ici, on frit tout. Usopp ? Il crie « les pirates arrivent » tous les matins depuis dix ans. On lui court après avec un balai, ça nous met en forme.', { qui: 'prince', texte: 'Madame, trois mille beignets dans la même huile, c\'est un crime ou un patrimoine. J\'hésite.' }] }],
    menu: [{ titre: 'Le menu du Meshi', dit: ['« Beignet de poisson. Beignet de pomme de terre. Beignet de beignet. » Et dessous, au crayon : « Kaya : un beignet, le jour où elle viendra. OFFERT. »'] }],
    ardoise_mensonges: [{ titre: 'L\'ardoise du village', dit: ['« Fausses alertes aux pirates : 3 652. Vraies : 0. » Quelqu\'un a dessiné un long nez à côté, et quelqu\'un d\'autre a dessiné un cœur dessus.'] }],
    lavandiere: [{ si: ['ile:carillon'], dit: ['Il est parti sur la mer, le petit ? ... Mon balai s\'ennuie. Ne le répète pas.'] }, { dit: ['Celui-là ? C\'est mon balai du matin. Pour courir après Usopp. Celui du soir, il est pour le ménage. On ne mélange pas.'] }],
    affiche_yasopp: [{ titre: 'Un vieil avis de recherche', dit: ['Un tireur, un bandeau, un sourire. « Yasopp. » Le papier est usé aux quatre coins : on l\'a décroché et raccroché mille fois. Même nez. Enfin, non. Le nez, c\'est sa mère.'], puis: [{ fait: 'yasopp_vu' }] }],
    plans_usopp: [{ titre: 'Le plan de la flotte', dit: ['« Navire amiral : 1 (à trouver). Hommes : 80 000 000 (dont 3 présents). Courage : illimité (à vérifier). »'] }],
    arbre_kaya: [{ titre: 'L\'arbre de la fenêtre', dit: ['Une branche passe juste devant une fenêtre du premier étage. Elle est toute lisse. Quelqu\'un s\'y est assis tous les jours, pendant un an.'] }],
    // --- le premier mensonge
    tombe: [
      { si: ['sac:roses'], signe: '?', titre: 'La tombe de Banchina', dit: ['Tu poses les roses au pied de la pierre. Le vent en prend un pétale, un seul, et l\'emporte vers la mer.'], choix: [
        oui('Lui dire que son fils tient bon', { dit: ['« Il ment très mal, madame. Mais il ne recule pas. » Le vent retombe d\'un coup. On dirait que quelqu\'un écoute.'], puis: [{ rend: 'roses' }, { fait: 'fleurs_posees' }, { paie: 2 }] }),
        oui('Lui dire que les pirates sont là', { dit: ['« Les pirates sont arrivés. Pour de vrai. » Et comme c\'est vrai, cette fois, tu enlèves ton chapeau, même si tu n\'en as pas.'], puis: [{ rend: 'roses' }, { fait: 'fleurs_posees' }, { paie: 2 }] })] },
      { si: ['mensonge_dit'], titre: 'La tombe de Banchina', dit: ['« Elle attendait un navire. » Il n\'y a pas une seule fleur. Il en pousse de très belles, pourtant, dans le jardin du manoir.'] },
      { titre: 'Une tombe face à la mer', dit: ['« Banchina. Elle attendait un navire. » La pierre est propre, l\'herbe est coupée. Quelqu\'un vient souvent. Quelqu\'un de petite taille, au début, à en juger par les vieux dessins.'], puis: [{ fait: 'tombe_vue' }] }],
    tombe_fleurie: [{ titre: 'La tombe de Banchina', dit: ['Les roses blanches tiennent bon dans le vent. À côté, quelqu\'un a posé une bille de plomb. Une seule, bien brillante.'] }],
    prudent: [
      { si: ['fleurs_posees'], dit: ['Tu lui as mis des roses. Banchina aurait dit : « C\'est trop. » Et elle les aurait regardées toute la journée.'] },
      { si: ['mensonge_dit'], dit: ['Les plus belles roses sont au manoir, à l\'ouest du jardin. Demande à la fenêtre du premier. Elle dira oui. Elle dit toujours oui, cette petite.'] },
      { si: ['tombe_vue'], signe: '!', dit: ['Tu es monté voir Banchina. C\'était la mère du petit. Son père, Yasopp, était parti en mer. Elle est tombée malade, et elle attendait. Elle n\'était même pas fâchée.', 'Un matin, le petit est entré en courant : « Maman ! Les pirates arrivent ! Papa est revenu ! » C\'était faux. Il voulait juste qu\'elle se lève.', 'C\'était son premier mensonge. Il l\'a répété tous les matins depuis. Les gens croient qu\'il se moque d\'eux. Personne ne lui a jamais demandé. ... Elle aimait les roses blanches.'], puis: [{ fait: 'mensonge_dit' }] },
      { dit: ['Je m\'assois ici tous les jours. Pour le voir passer en courant, le matin. Il ne court pas pour fuir, tu sais. Il court pour que ça ait l\'air vrai.'] }],
    rosiers: [
      { si: ['mensonge_dit', '!roses_prises'], signe: '!', titre: 'Les rosiers de Kaya', dit: ['Des roses blanches, par dizaines. Tu lèves la tête : à la fenêtre du premier, une main pâle te fait signe. « Prenez ! Prenez tout ! »'], choix: [oui('En couper trois, pas plus', { puis: [{ sac: 'roses' }, { fait: 'roses_prises' }] })] },
      { titre: 'Les rosiers de Kaya', dit: ['Taillés au millimètre. Le majordome s\'en occupe lui-même, dit-on. Avec quoi, on ne sait pas : personne n\'a jamais vu de sécateur.'] }],
    // --- un peu de silence
    tisane: [
      { si: ['sac:miel'], signe: '?', dit: ['Du miel de rosiers blancs ! Goûte : on sent le jardin, et un peu l\'ennui.', 'Chose promise : deux boules de cire, à la taille d\'un artiste. Dis-lui de les retirer pour dormir. Il ne le fera pas.'], puis: [{ rend: 'miel' }, { sac: 'boules' }, { fait: 'cire_prise' }] },
      { si: ['bemol_vu', '!miel_dit', '!valse'], signe: '!', dit: ['De la cire, pour ses oreilles ? J\'en ai. Contre un rayon de miel. La ruche est au manoir, à l\'est du jardin.', 'Elles sont charmantes. Elles piquent, mais poliment : une seule à la fois. Avec un peu de fumée, elles somnolent. Le tout, c\'est d\'avoir du feu sur soi.'], puis: [{ fait: 'miel_dit' }] },
      { si: ['ile:carillon', '!tisane_merci'], signe: '?', dit: ['Mademoiselle Kaya est descendue seule. Trois ans que je lui prépare des tisanes, et c\'est l\'air du dehors qui l\'a guérie. Je suis vexée. Je suis très heureuse et très vexée.', 'Tiens, un remontant. La recette est secrète : c\'est surtout du rhum.'], puis: [{ fait: 'tisane_merci' }, { gain: { xp: 40 } }] },
      { si: ['valse'], dit: ['Il compose jour et nuit, maintenant. Il ne m\'entend plus lui dire de manger. Je lui écris « SOUPE » sur ses partitions.'] },
      { dit: ['Assieds-toi. Camomille pour les nerfs, ortie pour le sang. Et celle-là, c\'est pour mademoiselle Kaya. Elle n\'a rien au cœur. Rien que je puisse soigner avec des feuilles, en tout cas.', { qui: 'chopper', texte: 'Elle a raison ! Il faut du soleil, des amis et de la soupe ! ... Qui a dit que j\'étais mignon ? Je suis MÉDECIN !' }] }],
    bemol: [
      { si: ['sac:boules'], signe: '?', dit: ['Donnez. ... Ah. Ah ! Quoi ? Vous dites quelque chose ? C\'est merveilleux.', 'Je l\'entends, maintenant. Ma valse. Elle était dessous depuis le début, avec un petit cri au troisième temps.', 'Prenez, c\'est l\'avance de mon éditeur. Je préfère ne plus l\'entendre, lui non plus.'], puis: [{ rend: 'boules' }, { fait: 'valse' }, { paie: 2 }] },
      { si: ['valse', 'ile:carillon'], dit: ['J\'AI AJOUTÉ UN CRI AU TROISIÈME TEMPS. « LES PIRATES ARRIVENT. » SANS LUI, LA VALSE BOITAIT.'] }, { si: ['valse'], dit: ['QUOI ? PARLEZ PLUS FORT, JE COMPOSE !'] },
      { si: ['bemol_vu'], dit: ['Deux boules de cire. La dame qui fait bouillir des herbes en a. Pressez-vous : demain matin, il va recommencer.'] },
      { signe: '!', dit: ['Moins fort. Je suis venu ici chercher le silence. On m\'avait écrit : « un village où il ne se passe rien ». On avait oublié de me parler d\'un garçon qui hurle tous les matins.', 'Il me faut de la cire. Deux petites boules pour mes oreilles, et je termine ma valse. Demandez à la vieille dame, dans la maison à l\'enseigne de feuille.'], puis: [{ fait: 'bemol_vu' }] }],
    ruche: [
      { si: ['miel_pris'], titre: 'La ruche', dit: ['Elles se sont remises au travail. L\'une d\'elles te suit du regard. Elle a l\'air de compter.'] },
      { si: ['miel_dit', 'don:feu'], signe: '!', titre: 'La ruche', dit: ['Ça bourdonne en mesure, à trois temps. Quelqu\'un, dans ton équipe, sait faire de la fumée sans tout brûler.'], choix: [oui('Les endormir à la fumée', { dit: ['Une bouffée bleue, un bâillement, puis un petit ronflement collectif. Le rayon se détache tout seul.'], puis: [{ fait: 'miel_pris' }, { sac: 'miel' }] })] },
      { si: ['miel_dit'], signe: '!', titre: 'La ruche', dit: ['Ça bourdonne en mesure, à trois temps. Sans fumée, ça promet d\'être vif.'], choix: [oui('Y aller à mains nues', { dit: ['Une piqûre. Puis une autre. Une seule à la fois, comme promis. À la onzième, tu tiens le rayon et ta main a doublé de volume.', { qui: 'luffy', texte: 'Ça gonfle ! Moi aussi, ça gonfle, regarde !' }], puis: [{ fait: 'miel_pris' }, { sac: 'miel' }] })] },
      { titre: 'La ruche', dit: ['Une ruche bien peinte, au bord des rosiers. Les abeilles font la queue pour rentrer. Personne ne pousse.'] }],
  };

  return {
    lieux: { village, jardin, pente, meshi, tisane, chez_usopp, salon }, gens, objets, scenes: { ...histoire, ...detours, ...BOUTONS.scenes, ...HUILE.scenes }, acquis: ['usopp_vu', 'meshi_vu', 'kaya_vue', 'complot', 'guetteurs_battus', 'menteur', 'merry_trouve', ...HUILE.faits, 'pente_huilee', 'chats_battus', 'nyaban_battus'],
    chemins: [
      { de: 'ile', a: 'village', porte: { x: 8, y: 7, modele: 'portique', sorte: 'fanions', invite: 'Monter au village de Sirop' }, sortie: { x: 17, y: 22, sens: 'sud' } },
      { de: 'village', a: 'jardin', porte: { x: 31, y: 10, modele: 'portique', sorte: 'fanions', invite: 'Aller au manoir', serrure: ['meshi_vu'], ferme: 'Le chemin du manoir. Deux gardes, un panneau, et pas la moindre envie de te laisser passer. Il faudrait venir avec quelqu\'un du coin.' }, sortie: { x: 14, y: 19, sens: 'sud' } },
      { de: 'village', a: 'pente', porte: { x: 3, y: 10, modele: 'portique', sorte: 'fanions', invite: 'Aller à la pente nord' }, sortie: { x: 0, y: 7, sens: 'ouest', l: 3 } }],
    traits: [['sentier', 8, 11, 8, 8]], choses: [...BOUTONS.dans('ile'), chose('navire', 'merry', 20, 22, 'Regarder le navire', { l: 6, p: 2, plat: true, acces: { dx: 1, dy: -1 }, si: ['ile:carillon'] })],
    histoire: {
      nom: 'Le menteur de Sirop', bilan: 'Kuro est battu, le village ne saura jamais rien, et le Vogue Merry est à nous. Il ne manque plus qu\'un cuisinier.', etapes: [
        { fin: ['usopp_vu'], texte: 'Quelqu\'un se cache dans les buissons, sur le chemin de la plage. Va voir.', ou: 'usopp' }, { fin: ['meshi_vu'], texte: 'Usopp sait qui possède un navire. Retrouve-le au Meshi, le restaurant du village.', ou: 'usopp_meshi' }, { fin: ['kaya_vue'], texte: 'Le navire est à Kaya. Rejoins Usopp sous sa fenêtre, au manoir, à l\'est du village.', ou: 'usopp_jardin' },
        { fin: ['complot'], texte: 'Usopp a frappé le majordome et il s\'est enfui. Retrouve-le sur la pente nord, à l\'ouest du village.', ou: 'usopp_pente' }, { fin: [['guetteurs_battus', 'menteur']], texte: 'Tu te réveilles sur la plage, et deux pirates sont venus vérifier que tu es bien mort. Détrompe-les.', ou: 'guetteurs' }, { fin: ['menteur'], texte: 'Les deux pirates ont filé, trop honteux pour en parler à Kuro. Retrouve Usopp dans la rue et préviens le village !', ou: 'usopp_village' }, { fin: ['merry_trouve'], texte: 'Personne ne croit Usopp. Au manoir, la porte est restée ouverte. Va voir.', ou: 'merry' },
        { fin: HUILE.faits, texte: 'Trouve trois tonneaux d\'huile pour piéger la pente : {n} sur 3. Meshi, boulanger, manoir.', ou: HUILE.faits.map((f, i) => [f, 'huile_' + (i + 1)]) }, { fin: ['pente_huilee'], texte: 'Porte l\'huile à Usopp, au-dessus de la plage du sud.', ou: 'usopp_sud' },
        { fin: ['chats_battus'], texte: 'Ils attaquent par le nord ! Arrête les pirates du Chat Noir sur la pente.', ou: 'chats' }, { fin: ['nyaban_battus'], texte: 'Bats les frères Nyaban, en bas de la pente.', ou: 'nyaban' }, { fin: ['ile:carillon'], texte: 'Kuro est là. Empêche-le d\'atteindre le village.', ou: 'G1' }, { fin: ['depart'], texte: 'Kaya t\'attend sur la plage, près du ponton.', ou: 'kaya' }],
    },
    quetes: [
      { cle: 'boutons', nom: 'L\'enquête de l\'agent Carotte', si: ['carotte_vue'], etapes: [{ fin: BOUTONS.faits, texte: 'Trouve les boutons de chat : {n} sur 5. Ponton, village, haie du manoir, pente nord.', ou: 'carotte' }, { fin: ['boutons_rendus'], texte: 'Rapporte les boutons à Carotte, au village.', ou: 'carotte' }], bilan: 'Affaire classée. C\'était bien un chat. Un gros.' },
      { cle: 'mensonge', nom: 'Le premier mensonge', si: ['tombe_vue'], etapes: [{ fin: ['mensonge_dit'], texte: 'Qui était Banchina ? Un vieil homme du village doit s\'en souvenir.', ou: 'prudent' }, { fin: ['roses_prises'], texte: 'Coupe des roses blanches dans le jardin du manoir.', ou: 'rosiers' }, { fin: ['fleurs_posees'], texte: 'Pose les roses sur la tombe, en haut de la pente nord.', ou: 'tombe' }], bilan: 'Banchina a des roses. Et tu sais pourquoi Usopp crie tous les matins.' },
      { cle: 'silence', nom: 'Un peu de silence', si: ['bemol_vu'], etapes: [{ fin: ['miel_dit'], texte: 'Demande de la cire à Mémé Tisane, à l\'est du village.', ou: 'tisane' }, { fin: ['miel_pris'], texte: 'Prends un rayon de miel dans la ruche, au jardin du manoir.', ou: 'ruche' }, { fin: ['cire_prise'], texte: 'Porte le miel à Mémé Tisane.', ou: 'tisane' }, { fin: ['valse'], texte: 'Donne la cire à Bémol, à l\'ouest du village.', ou: 'bemol' }], bilan: 'La valse est finie. Son auteur n\'entend plus personne.' }],
  };
})(typeof PLUME !== 'undefined' ? PLUME : require('../plume.js'));
if (typeof module !== 'undefined') module.exports = BOURG_CARILLON;
