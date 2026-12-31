// Ou l'on se bat sans histoire : duel libre, Traversee, et les fonds des menus. De vrais lieux du jeu : trois par climat pour se battre, et des points de vue pour les menus. Fonctions pures.
var LIEUX_LIBRES = (function () {
  'use strict';

  const escale = () => (typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js')); // elle n'est prete qu'une fois la page chargee
  const donnees = () => (typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'));
  const place = (nom, ile, zone, x, y) => ({ nom, ile, zone, x, y }); // x, y : la case de l'adversaire, l'arene se degage autour
  const LIEUX = {
    plage: [place('Orange Town', 'tonneaux', 'ile', 19, 13), place('Archipel Sabaody', 'ambrelune', 'bosquet13', 21, 10), place('Côte de Cocoyashi', 'semaphore', 'ile', 23, 11)],
    jungle: [place('Little Garden', 'cratere', 'ile', 23, 12), place('Village de Sirop', 'carillon', 'village', 17, 8), place('Amazon Lily', 'treille', 'ile', 19, 12)],
    port: [place('Loguetown', 'lanterne', 'place', 19, 8), place('Shells Town', 'ancres', 'village', 23, 14), place('Dressrosa', 'marche', 'acacia', 25, 12)],
    neige: [place('Bighorn', 'salines', 'bighorn', 20, 7), place('Plaine de Drum', 'salines', 'pente', 19, 14), place('Punk Hazard, côté glace', 'golfe', 'cour', 21, 11)],
    ruines: [place('Shandora', 'voliere', 'shandora', 21, 11), place('Enies Lobby', 'citadelle', 'place', 21, 15), place('Thriller Bark', 'brumes', 'aube', 25, 10)],
    desert: [place('Erumalu', 'sablier', 'erumalu', 22, 8), place('Yuba', 'sablier', 'yuba', 17, 16), place('Alubarna', 'sablier', 'alubarna', 22, 12)],
    volcan: [place('Punk Hazard, côté feu', 'golfe', 'ile', 25, 12), place('Toit d\'Onigashima', 'forge', 'toit', 25, 15), place('Les Trois Marmites', 'marmites', 'bourg', 17, 10)],
    tempete: [place('L\'Œil de la Tempête', 'oeil', 'ile', 25, 19), place('Phare de la Tempête', 'oeil', 'ile', 32, 27), place('Grève de la Tempête', 'oeil', 'ile', 25, 32)],
  };
  // Ou se jouent les combats de l'onglet PVP : une ile, puis l'un de ses lieux. [zone, x, y] : la case autour de laquelle l'arene se degage.
  const DUELS = {
    marche: [['corrida', 22, 14], ['plateau', 22, 9]], ancres: [['village', 23, 14], ['vigie', 13, 6]], tonneaux: [['ile', 19, 13], ['toit', 14, 7]], carillon: [['village', 17, 8], ['pente', 28, 8]], baratie: [['ailerons', 30, 10]],
    semaphore: [['parc', 20, 10], ['ile', 23, 11]], lanterne: [['place', 19, 8]], cratere: [['ile', 23, 12], ['gateau', 32, 11]], salines: [['bighorn', 20, 7], ['chateau', 19, 12]], sablier: [['alubarna', 22, 12], ['yuba', 17, 16], ['erumalu', 22, 8]],
    coques: [['ile', 27, 10]], voliere: [['shandora', 21, 11], ['sommet', 16, 11]], serre: [['dock', 22, 17]], citadelle: [['place', 21, 15], ['pont', 35, 11]], brumes: [['aube', 36, 11]], ambrelune: [['bosquet13', 21, 10]],
    treille: [['ile', 19, 12]], gueule: [['ile', 22, 13]], bastion: [['place', 23, 12]], miroirs: [['place', 23, 10]], golfe: [['cour', 21, 11], ['ile', 25, 12]], plateau: [['tete', 22, 9]], fonderie: [['miroir', 22, 9]],
    quilles: [['tokage', 24, 10]], forge: [['toit', 25, 15]], balise: [['labo', 23, 19]], col: [['aurust', 23, 13]],
  };
  const PAS = 10; // premier avec le nombre d'iles : d'un combat au suivant on saute loin, et on les voit toutes avant d'en revoir une
  const SECRETS = ['bande', 'gardien', 'rencontre', 'pnj', 'repere', 'passage', 'coffre', 'cachette', 'carnet', 'obstacle']; // ni les vivants, ni ce qui se decouvre en jouant

  // Ce qu'on regarde derriere un menu : [ile, zone, x, y], l'oeil au-dessus de la case, tourne vers l'horizon. route : une vue par etape de la Traversee, l'une apres l'autre.
  const VUES = {
    duel: ['duel', 'ile', 18, 5], depart: ['lanterne', 'digue', 20, 5], capitaine: ['lanterne', 'ile', 19, 6], parties: ['carillon', 'pente', 26, 4], perdu: ['oeil', 'ile', 25, 8],
    route: [['passe', 'ile', 27, 5], ['quilles', 'ile', 22, 5], ['ambrelune', 'ile', 21, 5], ['forge', 'ile', 6, 6], ['balise', 'ile', 22, 5], ['fonderie', 'ile', 23, 4], ['citadelle', 'greve', 21, 6], ['marmites', 'ile', 16, 6]],
  };
  const noms = (climat) => LIEUX[climat].map((l) => l.nom);
  /** Le lieu d'un combat ou d'un fond, pret pour ARENE3D. quel : son nom, ou un nombre qui en choisit un. Renvoie null pour un climat sans lieu (le pont d'un navire). */
  function theatre(climat, quel = 0) {
    const l = LIEUX[climat]; if (!l) return null; const { ile, zone, x, y } = l.find((q) => q.nom === quel) || l[Math.abs(Math.trunc(Number(quel)) || 0) % l.length];
    return meubler(ile, zone, x, y);
  }
  /** Un lieu avec ce qu'on y voit toujours : ni les vivants, ni ce qui se decouvre. */
  function meubler(ile, zone, x, y) {
    const E = escale(), objets = E.lire(ile, zone).objets.filter((o) => !o.si && !SECRETS.includes(o.genre)), etats = Object.fromEntries(objets.map((o) => [o.cle, { visible: true, ouvert: false, allume: o.genre !== 'pavillon' && Boolean(o.allume), angle: 0 }]));
    return { ile: E.lieu(ile, zone), objets, etats, x, y };
  }
  const contient = (a, b) => a.toLowerCase().includes(b.toLowerCase());
  /** Le lieu d'un combat PVP. n : un entier, le numero du duel ; le meme chez les deux joueurs. { ile, zone, nom, biome, theatre }. biome : celui du lieu, ou celui de son ile quand il n'a pas de ciel a lui. */
  function duel(n) {
    const iles = Object.keys(DUELS), k = Math.abs(Math.trunc(n)), ile = iles[(k % iles.length) * PAS % iles.length], places = DUELS[ile], [zone, x, y] = places[Math.floor(k / iles.length) % places.length], theatre = meubler(ile, zone, x, y), D = donnees(), i = D.ILES.find((q) => q.id === ile), ici = theatre.ile.nom;
    return { ile, zone, nom: contient(i.nom, ici) || contient(ici, i.nom) ? ici : `${ici}, ${i.nom}`, biome: D.BIOMES.includes(theatre.ile.biome) ? theatre.ile.biome : i.biome, theatre };
  }
  /** Le point de vue d'un menu. rang : lequel, quand il y en a plusieurs. cle : le meme tant qu'on regarde la meme chose. */
  function vue(nom, rang = 0) {
    const l = VUES[nom], v = Array.isArray(l[0]) ? l[Math.abs(Math.trunc(rang)) % l.length] : l; return { ...meubler(...v), cle: `vue ${v.join(' ')}` };
  }
  return { LIEUX, VUES, DUELS, noms, theatre, meubler, duel, vue };
})();
if (typeof module !== 'undefined') module.exports = LIEUX_LIBRES;
