// Qui revient se battre sur une ile gagnee (REVANCHES), et qui y rode en bande (LIEUX) : des gens du lieu, jamais tires au hasard dans tout le jeu. Fonctions pures.
// Chacun est chez lui : on n'y met que ceux que le manga montre a cet endroit, ou les hommes de ceux qui le tiennent.
// Un arc de plus : une cle dans LIEUX, une dans REVANCHES. Une ile qui n'y est pas encore prend les proches de ses propres gardiens, d'apres leur camp.
var RIVAUX = (function (D, DOSSIERS, RECRUES) {
  'use strict';

  // seuls : la foule du lieu se mene toute seule, meme s'il a des noms. Un troisieme mot dans la foule : son costume.
  // noms : ceux qu'on connait et qui peuvent mener une bande. foule : [qui, le nom qu'il porte ici], autant de fois qu'il faut.
  const LIEUX = {
    ancres: { noms: [], foule: [['marine_recrue', 'Soldat de la garnison'], ['marine_sabreur', 'Sabreur de la garnison']] },
    tonneaux: { noms: ['buggy', 'alvida'], foule: [['pirate_recrue', 'Pirate de Buggy'], ['pirate_tireur', 'Canonnier de Buggy'], ['hache', 'Costaud de Buggy']] },
    carillon: { noms: [], foule: [['pirate_recrue', 'Pirate du Chat noir'], ['pirate_tireur', 'Tireur du Chat noir'], ['hache', 'Brute du Chat noir'], ['arbalete', 'Guetteur du Chat noir']] },
    baratie: { noms: [], foule: [['pirate_recrue', 'Pirate de Krieg'], ['pirate_tireur', 'Tireur de Krieg'], ['hache', 'Colosse de Krieg']] },
    semaphore: { noms: [], foule: [['marine_recrue', 'Marine de Nezumi'], ['marine_sabreur', 'Sabreur de Nezumi']] },
    lanterne: { noms: [], foule: [['marine_recrue', 'Marine de Loguetown'], ['marine_sabreur', 'Sabreur de Loguetown']] },
    salines: { noms: [], foule: [['hache', 'Bûcheron de Wapol'], ['arbalete', 'Archer de Wapol'], ['pirate_tireur', 'Tireur de Wapol']] },
    sablier: { noms: ['mr5', 'miss_valentine'], foule: [['hache', 'Billion au sabre'], ['arbalete', 'Billion à l\'arbalète'], ['pirate_tireur', 'Million au fusil']] },
    cratere: { noms: ['mr2'], foule: [['pirate_tireur', 'Tireur de Baroque Works'], ['hache', 'Colosse de Baroque Works'], ['arbalete', 'Guetteur de Baroque Works']] },
    serre: { noms: [], foule: [['pirate_recrue', 'Mauvais payeur'], ['hache', 'Démonteur sans permis'], ['pirate_tireur', 'Agent resté en ville']] },
    citadelle: { noms: [], foule: [['marine_sabreur', 'Lieutenant de garde'], ['marine_recrue', 'Garde d\'Enies Lobby'], ['arbalete', 'Greffier armé']] },
    brumes: { noms: [], foule: [['hache', 'Zombie mal luné', 'zombie'], ['arbalete', 'Zombie qui vise mal', 'zombie'], ['pirate_recrue', 'Zombie tout frais', 'zombie']] },
    treille: { seuls: true, noms: [], foule: [['marguerite', 'Archère Kuja', 'brune'], ['marguerite', 'Chasseuse Kuja', 'rousse']] },
    gueule: { seuls: true, noms: [], foule: [['marine_sabreur', 'Gardien-chef', 'geolier'], ['marine_recrue', 'Gardien', 'geolier'], ['hache', 'Blugori', 'blugori']] },
    bastion: { noms: ['hina', 'helmeppo'], foule: [['marine_sabreur', 'Vice-amiral'], ['marine_recrue', 'Marine de Marineford']] },
    miroirs: { seuls: true, noms: [], foule: [['hache', 'Pirate de Hody', 'poisson'], ['arbalete', 'Harponneur de Hody', 'poisson'], ['pirate_recrue', 'Jeune pirate de Hody', 'poisson']] },
    golfe: { seuls: true, noms: [], foule: [['hache', 'Homme en jaune', 'gaz'], ['pirate_tireur', 'Tireur masqué', 'gaz']] },
    marche: { seuls: true, noms: [], foule: [['hache', 'Homme de la Famille', 'famille'], ['pirate_tireur', 'Tireur de la Famille', 'famille'], ['pirate_recrue', 'Coursier de la Famille', 'famille']] },
    col: { seuls: true, noms: [], foule: [['hache', 'Croque-mitaine', 'cauchemar'], ['pirate_recrue', 'Spectre du grenier', 'cauchemar'], ['pirate_tireur', 'Monstre sous le lit', 'cauchemar']] },
    balise: { seuls: true, noms: [], foule: [['arbalete', 'Arbalétrier sans ordre'], ['hache', 'Démolisseur enrhumé'], ['pirate_tireur', 'Tireur du Gouvernement']] },
    forge: { seuls: true, noms: [], foule: [['hache', 'Fêtard à cornes', 'cent_betes'], ['pirate_recrue', 'Serveur aux Cent Bêtes', 'cent_betes'], ['pirate_tireur', 'Tireur aux Cent Bêtes', 'cent_betes']] },
    quilles: { seuls: true, noms: [], foule: [['hache', 'Garde aux Cent Bêtes', 'cent_betes'], ['pirate_recrue', 'Petit pirate à cornes', 'cent_betes'], ['pirate_tireur', 'Tireur aux Cent Bêtes', 'cent_betes']] },
    fonderie: { seuls: true, noms: [], foule: [['hache', 'Soldat de biscuit', 'biscuit'], ['pirate_recrue', 'Petit biscuit', 'biscuit']] },
    plateau: { seuls: true, noms: [], foule: [['hache', 'Traînard de Jack', 'cent_betes'], ['pirate_tireur', 'Tireur de Jack', 'cent_betes'], ['pirate_recrue', 'Pillard de Jack', 'cent_betes']] },
    ambrelune: { noms: [], foule: [['hache', 'Chasseur de primes'], ['pirate_tireur', 'Ravisseur du parc'], ['marine_sabreur', 'Marine du bosquet 66']] },
    voliere: { noms: [], foule: [['hache', 'Soldat divin'], ['arbalete', 'Archer divin'], ['pirate_tireur', 'Béret blanc égaré']] },
    coques: { noms: [], foule: [['hache', 'Hyène au couteau'], ['pirate_tireur', 'Hyène au fusil'], ['pirate_recrue', 'Client du bar']] },
    veilleurs: { noms: [], foule: [['hache', 'Pillard au casque'], ['arbalete', 'Pillard aux aguets'], ['pirate_tireur', 'Pillard sans goût']] },
  };

  // Les revanches : une ile gagnee attend toujours un grand nom du lieu, avec les siens. La foule ne fait que completer. Plusieurs affiches passent l'une apres l'autre, le chef de l'ile en premier.
  // qui : le chef, puis ceux qui peuvent l'accompagner, « perso:tenue ». foule : celle de cette affiche, si ce n'est pas celle du lieu. mot : dit au debut du combat, sans nommer personne d'autre que le chef.
  const REVANCHES = {
    ancres: [{ qui: ['morgan', 'helmeppo'], mot: 'Morgan a repris la cour de la base. Toute la garnison s\'est remise au garde-à-vous, sans savoir pourquoi.' }],
    tonneaux: [{ qui: ['buggy', 'cabaji', 'mohji', 'alvida:lisse'], mot: 'Buggy est repassé seul par Orange Town, pour son chapiteau. Il a trouvé un public à la place.' }],
    carillon: [{ qui: ['kuro', 'django'], mot: 'Kuro a refait tous ses calculs. Il remonte la pente seul : ses hommes faussaient le résultat.' }],
    baratie: [{ qui: ['krieg', 'gin', 'pearl'], mot: 'Don Krieg a recollé son armure, plaque par plaque. Il veut toujours un restaurant, et il n\'a toujours pas réservé.' }],
    semaphore: [{ qui: ['arlong', 'kuroobi', 'hatchan'], mot: 'Arlong a posé une chaise au milieu des ruines. Il est revenu seul, et la scie est affûtée.' }],
    lanterne: [
      { qui: ['smoker', 'tashigi'], mot: 'Smoker n\'a jamais refermé ton dossier. Il a laissé la caserne derrière lui, et il fume sur le quai.' },
      { qui: ['buggy', 'alvida:lisse', 'cabaji', 'mohji'], mot: 'Buggy est remonté sur la place de l\'échafaud. Son discours est prêt, et il lui manque un public.' },
    ],
    cratere: [{ qui: ['mr3', 'mr5', 'miss_valentine'], mot: 'Mr. 3 a reconstruit son gâteau de cire. Baroque Works lui a envoyé de l\'aide, et beaucoup de critiques.' }],
    veilleurs: [{ qui: ['foxy'], mot: 'Foxy a gagné l\'îlot à un jeu dont il a inventé les règles. Ses pillards arbitrent.' }],
    salines: [{ qui: ['wapol'], mot: 'Wapol a mangé son navire en route. Il revient avec ses derniers fidèles, et il a encore faim.' }],
    sablier: [{ qui: ['crocodile', 'mr1', 'mr2', 'mr3', 'mr5', 'miss_valentine'], mot: 'Crocodile est sorti de sa cage sans se presser. Il n\'a appelé aucun agent, et le désert s\'est tu.' }],
    coques: [
      { qui: ['bellamy'], mot: 'Bellamy s\'est relevé, et ses hyènes avec lui. Cette fois, personne ne rit.' },
      { qui: ['teach', 'burgess', 'van_augur', 'doc_q', 'lafitte'], mot: 'Barbe Noire a fini sa tarte aux cerises. Il a relu ton avis de recherche, et il s\'est levé de table.' },
    ],
    voliere: [
      { qui: ['eneru'], mot: 'Eneru a repris son trône et ses tambours. Il écoute tes pas depuis ce matin.' },
      { qui: ['wyper'], foule: [['hache', 'Guerrier shandia'], ['arbalete', 'Guetteur shandia'], ['pirate_tireur', 'Canonnier shandia']], mot: 'Wyper veut voir de près qui a fait sonner la cloche. Ses guerriers ont apporté les canons.' },
    ],
    marmites: [
      { qui: ['ace', 'sabo', 'dadan'], mot: 'Ace a rallumé le feu sous la marmite. Il veut se battre avant la soupe, parce qu\'après, il s\'endort.' },
      { qui: ['sabo', 'revo_tireur', 'koala', 'hack'], mot: 'Sabo a accroché son chapeau à la marmite. La soupe attendra bien cinq minutes.' },
    ],
    serre: [{ qui: ['lucci', 'kaku', 'kalifa', 'blueno'], mot: 'Lucci est revenu à Water Seven, par les toits. Il n\'aime pas laisser un dossier ouvert.' }],
    duel: [
      { qui: ['mihawk', 'shanks', 'rayleigh', 'vista'], mot: 'Mihawk suit ta montée depuis une heure. Il a déjà planté sa lame dans l\'herbe.' },
      { qui: ['shanks', 'mihawk', 'rayleigh', 'vista'], mot: 'Shanks a posé sa coupe sur le rocher. Il dit que la vue est meilleure après un duel.' },
      { qui: ['rayleigh', 'mihawk', 'shanks', 'vista'], mot: 'Rayleigh a ôté ses lunettes et plié sa cape. C\'est rarement bon signe.' },
    ],
    citadelle: [{ qui: ['lucci', 'kaku:girafe', 'kalifa:apogee', 'blueno', 'spandam'], mot: 'Enies Lobby sonne encore l\'alerte, sans savoir pourquoi. Lucci, lui, attend au bout du pont.' }],
    brumes: [{ qui: ['moria', 'oars', 'perona', 'absalom:cimetiere', 'hogback', 'ryuma:general'], mot: 'Le brouillard est retombé, et Gecko Moria avec. Il lui manque une ombre pour sa collection : la tienne.' }],
    ambrelune: [
      { qui: ['kizaru', 'sentomaru', 'kuma'], mot: 'Kizaru est repassé par l\'archipel, à la vitesse de la lumière. Il dit que c\'est pour une sandale.' },
      { qui: ['kid', 'killer', 'law:supernova', 'hawkins', 'drake:rouge', 'apoo', 'bege', 'bonney', 'revolutionnaire'], mot: 'Kid n\'a pas quitté l\'archipel. Une seule place au sommet, et beaucoup trop de capitaines.' },
    ],
    oeil: [
      { qui: ['kaido', 'loki', 'roger'], mot: 'Kaido est descendu avec l\'orage. Il s\'ennuyait au-dessus des nuages.' },
      { qui: ['loki', 'kaido', 'roger'], mot: 'Loki a senti la foudre de loin. Il est venu voir qui osait s\'en servir.' },
      { qui: ['roger', 'kaido', 'loki'], mot: 'Roger rit au milieu du cyclone. Le vent s\'est arrêté pour l\'écouter.' },
    ],
    treille: [{ qui: ['hancock'], mot: 'Boa Hancock t\'accorde un second duel. C\'est une faveur, et toute l\'île est venue s\'asseoir pour la voir.' }],
    passe: [
      { qui: ['barbe_blanche', 'marco', 'jozu', 'vista', 'izo'], mot: 'Barbe Blanche a jeté l\'ancre dans la passe. Il a envoyé ses fils se coucher, et il ne dort que d\'un œil.' },
      { qui: ['law', 'bepo'], foule: [['pirate_recrue', 'Dormeur debout'], ['pirate_tireur', 'Vigie endormie'], ['hache', 'Ronfleur de pont']], mot: 'Law faisait la sieste entre deux plans. Quelqu\'un a éternué, et tout le port s\'est réveillé.' },
    ],
    gueule: [{ qui: ['magellan', 'hannyabal', 'sadie', 'domino'], mot: 'Magellan recompte ses détenus. Il en manque deux cent quarante et un. Tu feras l\'affaire.' }],
    bastion: [
      { qui: ['akainu', 'aokiji', 'kizaru'], mot: 'Akainu tient encore la place, et il a renvoyé tout le monde. Ici, personne n\'a oublié ton nom.' },
      { qui: ['sengoku:amiral', 'garp', 'hina', 'smoker'], mot: 'Sengoku a donné ses biscuits à sa chèvre. Il lui reste toute une matinée à occuper.' },
      { qui: ['teach:corsaire', 'shiryu', 'burgess', 'lafitte', 'van_augur', 'doc_q'], mot: 'Barbe Noire est revenu sur la place de la guerre. Il trouve que la fin manquait de bruit.' },
    ],
    miroirs: [{ qui: ['hody', 'hatchan'], mot: 'Hody a avalé une dernière pilule. Il a cent ans, et il veut encore cette place.' }],
    golfe: [{ qui: ['caesar', 'monet', 'vergo'], mot: 'Caesar a recollé ses cuves une par une. Il attend derrière le gaz, et personne n\'a aéré.' }],
    marche: [
      { qui: ['doflamingo', 'trebol', 'diamante', 'pica', 'sugar', 'gladius'], mot: 'Doflamingo a retendu ses fils au-dessus de Dressrosa. Il règle ses comptes lui-même, cette fois.' },
      { qui: ['fujitora'], foule: [['marine_sabreur', 'Sabreur de Fujitora'], ['marine_recrue', 'Marine de Fujitora']], mot: 'Fujitora a lancé les dés. Encore un un : il doit donc t\'arrêter, et il s\'en excuse.' },
    ],
    plateau: [{ qui: ['jack'], mot: 'Jack est ressorti de la mer. Il a laissé ses hommes au fond, et il a compté les tiens.' }],
    fonderie: [
      { qui: ['katakuri', 'smoothie', 'cracker', 'brulee', 'amande', 'pekoms', 'tamago'], mot: 'Katakuri a ajouté une assiette à table. Il sait déjà comment ça finit, et il sourit.' },
      { qui: ['big_mom', 'katakuri', 'smoothie', 'cracker'], mot: 'Big Mom a encore une fringale. Cette fois, le gâteau porte ton nom.' },
    ],
    quilles: [{ qui: ['king', 'queen', 'jack', 'hawkins:headliner', 'apoo'], mot: 'King a quitté sa cage sans un mot. Tout le port a vu passer les flammes.' }],
    craie: [
      { qui: ['big_mom', 'katakuri', 'smoothie', 'cracker'], mot: 'Big Mom a pris ces falaises pour du sucre. Elle vient d\'y goûter, et quelqu\'un doit payer.' },
      { qui: ['katakuri', 'smoothie', 'cracker', 'amande'], mot: 'Katakuri a déjà vu la fin de ce combat. Il s\'est assis quand même, pour vérifier.' },
    ],
    forge: [{ qui: ['kaido', 'king', 'queen', 'jack', 'ulti', 'page_one', 'whos_who', 'black_maria'], mot: 'Kaido a ramassé son kanabo sur le toit du crâne. Il a vidé la salle, et tu es au menu.' }],
    balise: [
      { qui: ['saturn', 'ju_peter', 'nusjuro', 'warcury'], mot: 'Saturn n\'avait pas fini son expérience. Il la reprend ici, seul, et tu es sur la table.' },
      { qui: ['kizaru:mission', 'sentomaru', 'doll'], mot: 'Kizaru est revenu sur l\'île de son vieil ami. Il bâille, et il s\'excuse d\'avance.' },
      { qui: ['lucci:eveil', 'kaku:eveil', 'stussy'], mot: 'Le CP0 cherche encore un dossier dans les décombres. Lucci est venu seul : le dossier, c\'est toi.' },
    ],
    col: [
      { qui: ['imu', 'sommers', 'killingham', 'gunko'], mot: 'Imu revient au pied de l\'arbre, sans un seul Chevalier. Cette fois encore, personne ne s\'agenouille.' },
      { qui: ['sommers', 'killingham', 'gunko'], mot: 'Sommers est revenu au pied de l\'arbre. Il n\'aime pas qu\'une île fasse de beaux rêves.' },
      { qui: ['shamrock:elbaf', 'gunko:elbaf', 'sommers', 'killingham'], mot: 'Shamrock descend sur la plage sans se presser. Cerbère, lui, n\'a rien mangé depuis hier.' },
    ],
  };
  const FAMILLES = [/^(Néo-)?Marine/, /Gouvernement|Cipher|Chevaliers divins/, /révolutionnaire/, /Chapeaux? de paille/, /Barbe Blanche/, /Big Mom/, /cent bêtes/, /Roux/, /Roger/, /Donquixote|Bellamy/, /Barbe Noire/, /Elbaf|[Gg]éants/, /Baroque|Cross Guild/, /Supernova/];
  const FOULE = ['marine_recrue', 'marine_sabreur', 'pirate_recrue', 'pirate_tireur', 'hache', 'arbalete'], MARINS = FOULE.slice(0, 2), PIRATES = FOULE.slice(2);
  const MORTS = ['roger', 'barbe_blanche', 'ace', 'thatch', 'corazon', 'ginny', 'zephyr']; // l'histoire les a perdus : ils ne rodent sur aucune ile
  const camp = (id) => (DOSSIERS.FICHES[id] || {}).camp || '', rang = (id) => D.PERSOS[id].rang, rangMax = (i) => Math.max(...i.ennemis.map(rang));

  /** Les proches des gardiens d'une ile sans arc : ceux de leurs camps, eux compris. */
  function proches(i) {
    const chefs = [...i.ennemis, ...(i.vagues || []).flat().map((x) => x.split(':')[0])].filter((id) => !FOULE.includes(id)), liens = FAMILLES.filter((f) => chefs.some((id) => f.test(camp(id))));
    return { noms: D.JOUABLES.filter((id) => !FOULE.includes(id) && !MORTS.includes(id) && (chefs.includes(id) || liens.some((f) => f.test(camp(id))))), foule: (i.ennemis.some((id) => MARINS.includes(id)) ? MARINS : PIRATES).map((id) => [id]) };
  }
  const notes = new Map();
  /** Les gens d'une ile, pour ses bandes : { noms, foule }. Personne n'y depasse le rang de ses gardiens, et ceux que l'on peut y recruter attendent ailleurs. */
  function de(i) {
    if (!notes.has(i.id)) { const l = LIEUX[i.id] || proches(i), max = rangMax(i), attendus = RECRUES.ids(i.id); notes.set(i.id, { ...l, noms: l.noms.filter((id) => rang(id) <= max && !attendus.includes(id)) }); }
    return notes.get(i.id);
  }
  const nommer = ([id, surnom, forme]) => ({ id, ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}) });

  const lire = (x) => { const [id, forme] = x.split(':'); return { id, ...(forme ? { forme } : {}) }; };
  /** L'affiche d'une revanche : la suivante a chaque retour (tour : 0, 1, 2...). libre(id) : il n'est pas dans notre equipe de combat. On saute celle dont le chef l'est, s'il y en a une autre. */
  function affiche(i, tour, libre) {
    const l = REVANCHES[i.id], k = tour % l.length, suite = [...l.slice(k), ...l.slice(0, k)], ids = (a) => a.qui.map((x) => lire(x).id);
    return suite.find((a) => libre(ids(a)[0])) || suite.find((a) => ids(a).some(libre)) || suite[0];
  }
  const SANS_CHEF = 'Leur chef se bat de ton côté, cette fois. Les siens veulent voir ce que ça change.', SANS_CHEF_SEUL = 'Leur chef se bat de ton côté, cette fois. Son bras droit a renvoyé tout le monde, et il t\'attend.';
  /** Ce qu'on dit au debut du combat. Le chef de l'affiche est dans notre equipe et un des siens le remplace : on ne parle plus de lui comme d'un adversaire. */
  const mot = (a, libre, seul = false) => { const [chef, ...autres] = a.qui.map((x) => lire(x).id); return libre(chef) || !autres.some(libre) ? a.mot : seul ? SANS_CHEF_SEUL : SANS_CHEF; };
  /** Celui qui mene cette affiche : son chef, ou le premier des siens quand il est dans notre equipe. { id, forme }. */
  const meneur = (a, libre) => { const tous = a.qui.map(lire); return tous.find((x) => libre(x.id)) || tous[0]; };
  /**
   * Les n adversaires d'une affiche : le chef devant, les siens derriere, tires au sort s'ils sont trop nombreux, puis la foule s'il en manque. tirer() : un nombre entre 0 et 1.
   * Le chef est dans notre equipe : un des siens prend sa place ; il n'en a pas, il vient quand meme. Renvoie [{ id, surnom, forme }].
   */
  function equipe(i, n, a, libre, tirer) {
    const tous = a.qui.map(lire), siens = tous.filter((x) => libre(x.id)), [chef, ...autres] = siens.length ? siens : tous.slice(0, 1), foule = a.foule || de(i).foule, suite = [];
    while (suite.length < n - 1 && autres.length) suite.push(autres.splice(Math.floor(tirer() * autres.length), 1)[0]);
    suite.sort((x, y) => rang(y.id) - rang(x.id)); return [chef, ...suite, ...Array.from({ length: n - 1 - suite.length }, () => nommer(foule[Math.floor(tirer() * foule.length)]))];
  }
  /** La foule d'un lieu ecrit, pour ses bandes, ou null : les autres iles gardent les bandes habituelles. */
  const bandes = (i) => (LIEUX[i.id] ? LIEUX[i.id].foule.map(nommer) : null);

  return { LIEUX, REVANCHES, SANS_CHEF, SANS_CHEF_SEUL, FOULE, de, affiche, mot, meneur, equipe, bandes };
})(typeof DONNEES === 'undefined' ? require('./donnees.js') : DONNEES, typeof DOSSIERS === 'undefined' ? require('./dossiers.js') : DOSSIERS, typeof RECRUES === 'undefined' ? require('./saga/recrues.js') : RECRUES);

if (typeof module !== 'undefined') module.exports = RIVAUX;
