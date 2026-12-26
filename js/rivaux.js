// Qui revient se battre sur une ile gagnee, et qui y rode en bande : des gens du lieu, jamais tires au hasard dans tout le jeu. Fonctions pures.
// Chacun est chez lui : on n'y met que ceux que le manga montre a cet endroit, ou les hommes de ceux qui le tiennent.
// Un arc de plus : une cle dans LIEUX. Une ile qui n'y est pas encore prend les proches de ses propres gardiens, d'apres leur camp.
var RIVAUX = (function (D, DOSSIERS, RECRUES) {
  'use strict';

  // seuls : la foule du lieu se mene toute seule, meme s'il a des noms. Un troisieme mot dans la foule : son costume.
  // mot : pourquoi ils sont la, dit au debut du combat. noms : ceux qu'on connait. foule : [qui, le nom qu'il porte ici], autant de fois qu'il faut.
  const LIEUX = {
    ancres: { mot: 'La garnison de Shells Town veut laver son honneur.', noms: [], foule: [['marine_recrue', 'Soldat de la garnison'], ['marine_sabreur', 'Sabreur de la garnison']] },
    tonneaux: { mot: 'La troupe de Buggy repasse par Orange Town : elle avait oublié son chapiteau.', noms: ['buggy', 'alvida'], foule: [['pirate_recrue', 'Pirate de Buggy'], ['pirate_tireur', 'Canonnier de Buggy'], ['hache', 'Costaud de Buggy']] },
    carillon: { mot: 'Ce qui reste du Chat noir remonte la pente.', noms: [], foule: [['pirate_recrue', 'Pirate du Chat noir'], ['pirate_tireur', 'Tireur du Chat noir'], ['hache', 'Brute du Chat noir'], ['arbalete', 'Guetteur du Chat noir']] },
    baratie: { mot: 'Les restes de l\'armada de Krieg ont encore faim. Ils ont senti la soupe.', noms: [], foule: [['pirate_recrue', 'Pirate de Krieg'], ['pirate_tireur', 'Tireur de Krieg'], ['hache', 'Colosse de Krieg']] },
    semaphore: { mot: 'Arlong est tombé. Les hommes de Nezumi, eux, réclament encore leur part.', noms: [], foule: [['marine_recrue', 'Marine de Nezumi'], ['marine_sabreur', 'Sabreur de Nezumi']] },
    lanterne: { mot: 'La Marine de Loguetown n\'a pas oublié ton visage.', noms: ['hina'], foule: [['marine_recrue', 'Marine de Loguetown'], ['marine_sabreur', 'Sabreur de Loguetown']] },
    salines: { mot: 'Il reste des fidèles de Wapol dans la montagne. Personne ne leur a dit que c\'était fini.', noms: [], foule: [['hache', 'Bûcheron de Wapol'], ['arbalete', 'Archer de Wapol'], ['pirate_tireur', 'Tireur de Wapol']] },
    sablier: { mot: 'Baroque Works n\'a plus de patron. Il lui reste des agents, et des salaires en retard.', noms: ['mr5', 'miss_valentine'], foule: [['hache', 'Billion au sabre'], ['arbalete', 'Billion à l\'arbalète'], ['pirate_tireur', 'Million au fusil']] },
    cratere: { mot: 'Baroque Works envoie toujours quelqu\'un vérifier le travail de Mr. 3.', noms: ['mr2'], foule: [['pirate_tireur', 'Tireur de Baroque Works'], ['hache', 'Colosse de Baroque Works'], ['arbalete', 'Guetteur de Baroque Works']] },
    serre: { mot: 'Des pirates sont venus faire réparer leur navire. Ils n\'ont pas l\'intention de payer.', noms: [], foule: [['pirate_recrue', 'Mauvais payeur'], ['hache', 'Démonteur sans permis'], ['pirate_tireur', 'Agent resté en ville']] },
    citadelle: { mot: 'Il reste des juges à Enies Lobby. Ils ont repris l\'audience exactement là où elle s\'était arrêtée.', noms: [], foule: [['marine_sabreur', 'Lieutenant de garde'], ['marine_recrue', 'Garde d\'Enies Lobby'], ['arbalete', 'Greffier armé']] },
    brumes: { mot: 'Le brouillard s\'est levé. Une dizaine de zombies n\'ont pas été prévenus.', noms: [], foule: [['hache', 'Zombie mal luné', 'zombie'], ['arbalete', 'Zombie qui vise mal', 'zombie'], ['pirate_recrue', 'Zombie tout frais', 'zombie']] },
    treille: { mot: 'Une chasseuse Kuja t\'a vu passer. Elle a appelé ses sœurs, pour voir de plus près.', seuls: true, noms: [], foule: [['marguerite', 'Archère Kuja', 'brune'], ['marguerite', 'Chasseuse Kuja', 'rousse']] },
    gueule: { mot: 'La prison recompte ses détenus. Il en manque deux cent quarante et un. Tu feras l\'affaire.', seuls: true, noms: [], foule: [['marine_sabreur', 'Gardien-chef', 'geolier'], ['marine_recrue', 'Gardien', 'geolier'], ['hache', 'Blugori', 'blugori']] },
    bastion: { mot: 'Marineford est presque vide. Ceux qui y montent encore la garde n\'ont rien oublié.', noms: ['hina', 'helmeppo'], foule: [['marine_sabreur', 'Vice-amiral'], ['marine_recrue', 'Marine de Marineford']] },
    miroirs: { mot: 'Il reste des pilules, et des gens pour les avaler. Ils ont cent ans, et ils tapent encore.', seuls: true, noms: [], foule: [['hache', 'Pirate de Hody', 'poisson'], ['arbalete', 'Harponneur de Hody', 'poisson'], ['pirate_recrue', 'Jeune pirate de Hody', 'poisson']] },
    golfe: { mot: 'Le laboratoire est fermé. Des hommes en jaune y retournent quand même. Ils ont oublié leurs gants, disent-ils.', seuls: true, noms: [], foule: [['hache', 'Homme en jaune', 'gaz'], ['pirate_tireur', 'Tireur masqué', 'gaz']] },
    marche: { mot: 'La Famille n\'a plus de chef. Il lui reste des costumes, des lunettes, et des comptes à régler.', seuls: true, noms: [], foule: [['hache', 'Homme de la Famille', 'famille'], ['pirate_tireur', 'Tireur de la Famille', 'famille'], ['pirate_recrue', 'Coursier de la Famille', 'famille']] },
    col: { mot: 'Des choses sorties d\'un rêve d\'enfant rôdent encore au pied de l\'arbre. Elles ne savent pas très bien quoi faire de leur journée.', seuls: true, noms: [], foule: [['hache', 'Croque-mitaine', 'cauchemar'], ['pirate_recrue', 'Spectre du grenier', 'cauchemar'], ['pirate_tireur', 'Monstre sous le lit', 'cauchemar']] },
    balise: { mot: 'Des soldats de la Marine attendent un ordre. Il n\'arrive pas. Certains commencent à construire des châteaux de sable.', seuls: true, noms: [], foule: [['arbalete', 'Arbalétrier sans ordre'], ['hache', 'Démolisseur enrhumé'], ['pirate_tireur', 'Tireur du Gouvernement']] },
    forge: { mot: 'Des fêtards aux Cent Bêtes cherchent encore la sortie. Personne ne leur a dit que la fête était finie.', seuls: true, noms: [], foule: [['hache', 'Fêtard à cornes', 'cent_betes'], ['pirate_recrue', 'Serveur aux Cent Bêtes', 'cent_betes'], ['pirate_tireur', 'Tireur aux Cent Bêtes', 'cent_betes']] },
    quilles: { mot: 'Une patrouille aux Cent Bêtes cherche encore son chef. Son chef est au fond du port.', seuls: true, noms: [], foule: [['hache', 'Garde aux Cent Bêtes', 'cent_betes'], ['pirate_recrue', 'Petit pirate à cornes', 'cent_betes'], ['pirate_tireur', 'Tireur aux Cent Bêtes', 'cent_betes']] },
    fonderie: { mot: 'Des soldats de biscuit se sont perdus après la noce. Ils sont un peu mous. Ils frappent quand même.', seuls: true, noms: [], foule: [['hache', 'Soldat de biscuit', 'biscuit'], ['pirate_recrue', 'Petit biscuit', 'biscuit']] },
    plateau: { mot: 'La mer a rendu quelques hommes de Jack. Ils sont mouillés, ils ont faim, et ils ont peur des éléphants.', seuls: true, noms: [], foule: [['hache', 'Traînard de Jack', 'cent_betes'], ['pirate_tireur', 'Tireur de Jack', 'cent_betes'], ['pirate_recrue', 'Pillard de Jack', 'cent_betes']] },
    ambrelune: { mot: 'Sur l\'archipel, une tête à trois cents millions se promène rarement seule bien longtemps.', noms: [], foule: [['hache', 'Chasseur de primes'], ['pirate_tireur', 'Ravisseur du parc'], ['marine_sabreur', 'Marine du bosquet 66']] },
    voliere: { mot: 'Les soldats du dieu n\'ont plus de dieu. Ils ont gardé les épées, et la mauvaise humeur.', noms: [], foule: [['hache', 'Soldat divin'], ['arbalete', 'Archer divin'], ['pirate_tireur', 'Béret blanc égaré']] },
    coques: { mot: 'Mock Town a retrouvé des hyènes. Celles-là rient moins fort.', noms: [], foule: [['hache', 'Hyène au couteau'], ['pirate_tireur', 'Hyène au fusil'], ['pirate_recrue', 'Client du bar']] },
  };
  const FAMILLES = [/^(Néo-)?Marine/, /Gouvernement|Cipher|Chevaliers divins/, /révolutionnaire/, /Chapeaux? de paille/, /Barbe Blanche/, /Big Mom/, /cent bêtes/, /Roux/, /Roger/, /Donquixote|Bellamy/, /Barbe Noire/, /Elbaf|[Gg]éants/, /Baroque|Cross Guild/, /Supernova/];
  const FOULE = ['marine_recrue', 'marine_sabreur', 'pirate_recrue', 'pirate_tireur', 'hache', 'arbalete'], MARINS = FOULE.slice(0, 2), PIRATES = FOULE.slice(2);
  const MORTS = ['roger', 'barbe_blanche', 'ace', 'thatch', 'corazon', 'ginny', 'zephyr']; // l'histoire les a perdus : ils ne rodent sur aucune ile
  const camp = (id) => (DOSSIERS.FICHES[id] || {}).camp || '', rang = (id) => D.PERSOS[id].rang, rangMax = (i) => Math.max(...i.ennemis.map(rang));

  /** Les proches des gardiens d'une ile sans arc : ceux de leurs camps, eux compris. */
  function proches(i) {
    const chefs = [...i.ennemis, ...(i.vagues || []).flat().map((x) => x.split(':')[0])].filter((id) => !FOULE.includes(id)), liens = FAMILLES.filter((f) => chefs.some((id) => f.test(camp(id))));
    return { mot: null, noms: D.JOUABLES.filter((id) => !FOULE.includes(id) && !MORTS.includes(id) && (chefs.includes(id) || liens.some((f) => f.test(camp(id))))), foule: (i.ennemis.some((id) => MARINS.includes(id)) ? MARINS : PIRATES).map((id) => [id]) };
  }
  const notes = new Map();
  /** Les gens d'une ile : { mot, noms, foule }. Personne n'y depasse le rang de ses gardiens, et ceux que l'on peut y recruter attendent ailleurs. */
  function de(i) {
    if (!notes.has(i.id)) { const l = LIEUX[i.id] || proches(i), max = rangMax(i), attendus = RECRUES.ids(i.id); notes.set(i.id, { ...l, noms: l.noms.filter((id) => rang(id) <= max && !attendus.includes(id)) }); }
    return notes.get(i.id);
  }
  const nommer = ([id, surnom, forme]) => ({ id, ...(surnom ? { surnom } : {}), ...(forme ? { forme } : {}) });

  /**
   * Une equipe de n adversaires pour un retour. libre(id) : peut-il venir ? Personne ne se bat contre quelqu'un de son bord. tirer() : un nombre entre 0 et 1.
   * Un a n - 1 noms connus, le plus fort devant, puis la foule du lieu. Renvoie [{ id, surnom, forme }].
   */
  function equipe(i, n, libre, tirer) {
    const { noms, foule } = de(i), l = noms.filter(libre), voulus = Math.min(l.length, 1 + Math.floor(tirer() * (n - 1))), choisis = [];
    while (choisis.length < voulus) choisis.push(l.splice(Math.floor(tirer() * l.length), 1)[0]);
    choisis.sort((a, b) => rang(b) - rang(a)); return [...choisis.map((id) => ({ id })), ...Array.from({ length: n - choisis.length }, () => nommer(foule[Math.floor(tirer() * foule.length)]))];
  }
  /** La foule d'un lieu ecrit, pour ses bandes, ou null : les autres iles gardent les bandes habituelles. */
  const bandes = (i) => (LIEUX[i.id] ? LIEUX[i.id].foule.map(nommer) : null);
  const mot = (i) => de(i).mot;

  return { LIEUX, FOULE, de, equipe, bandes, mot };
})(typeof DONNEES === 'undefined' ? require('./donnees.js') : DONNEES, typeof DOSSIERS === 'undefined' ? require('./dossiers.js') : DOSSIERS, typeof RECRUES === 'undefined' ? require('./saga/recrues.js') : RECRUES);

if (typeof module !== 'undefined') module.exports = RIVAUX;
