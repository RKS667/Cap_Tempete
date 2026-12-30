// Les iles ajoutees a la campagne : cinq detours dans la premiere mer, puis une seconde mer. Lieux et textes originaux.
// barils : barils de poudre. maree : manche ou l'eau monte. vagues : equipes suivantes. marques : champions, dans l'ordre de `ennemis`.
// Dans `vagues`, « perso:marque » designe un champion.
var ARCHIPEL = (function () {
  'use strict';

  /** noms : ce qui est ecrit sur l'eau, [texte, x, y]. murs : la Terre Rouge, qui coupe la mer de haut en bas ; passe : la hauteur du passage, s'il y en a un. */
  const MERS = {
    1: { nom: 'Première mer', texte: 'East Blue, la plus paisible des quatre mers, à ce qu\'on dit. Puis Grand Line, et tout ce qui vient après.', fermee: '', noms: [['EAST BLUE', 68, 56], ['GRAND LINE', 220, 56], ['GRAND LINE', 342, 57]], murs: [{ x: 142, passe: 56 }, { x: 490 }] },
    2: { nom: 'Nouveau Monde', texte: 'La seconde moitié de Grand Line. Des empereurs s\'y partagent la mer, et personne n\'en revient pareil.', fermee: 'Après Marineford', noms: [['NOUVEAU MONDE', 118, 55]], murs: [{ x: 3 }] },
  };

  const DETOURS = [
    { id: 'tonneaux', nom: 'Orange Town', biome: 'plage', mer: 1, niveau: 2, prime: 95, ennemis: ['buggy', 'pirate_recrue', 'pirate_tireur'], but: 'chef', marques: ['c_grand'], barils: 4, defis: ['poudre', 'rapide:4'], suite: ['carillon'], texte: 'Des rues vides, des maisons éventrées, et une musique de cirque au loin.' },
    { id: 'semaphore', nom: 'Arlong Park', biome: 'port', mer: 1, niveau: 5, prime: 190, ennemis: ['arlong', 'kuroobi', 'hatchan'], but: 'chef', marques: ['c_trois'], seul: true, defis: ['intact', 'trio'], suite: ['lanterne'], texte: 'Vingt villages paient pour avoir le droit de vivre. Une tour les surveille.' },
    { id: 'coques', nom: 'Jaya, Mock Town', surnoms: ['Bellamy', 'Hyène au couteau', 'Hyène au fusil'], biome: 'plage', mer: 1, niveau: 10, prime: 300, ennemis: ['bellamy', 'hache', 'pirate_tireur'], but: 'chef', marques: ['c_vif'], defis: ['rapide:5', 'choc'], suite: ['voliere'], texte: 'Une ville où l\'on se moque des rêves. Et, au large, une mer qui se met debout cinq fois par mois.' },
    { id: 'marmites', nom: 'Les Trois Marmites', biome: 'volcan', mer: 1, niveau: 11, prime: 340, ennemis: ['ace', 'sabo', 'dadan'], marques: ['c_cuirasse'], barils: 5, but: 'prise:4', defis: ['poudre', 'lien'], suite: [], texte: 'Trois cratères qui bouillonnent, des drapeaux plantés entre eux, et quelqu\'un y a rangé sa poudre.' },
    { id: 'serre', nom: 'Water Seven', surnoms: ['Rob Lucci', 'Kaku', 'Kalifa'], biome: 'plage', mer: 1, niveau: 13, prime: 400, ennemis: ['lucci', 'kaku', 'kalifa'], but: 'tenir:5', formes: { lucci: 'cp9', kaku: 'cp9', kalifa: 'apogee' }, marques: ['c_vif'], defis: ['intact', 'retour'], suite: ['citadelle'], texte: 'Une fontaine grande comme une montagne, avec une ville dessus. Les meilleurs charpentiers du monde y vivent.' },
    { id: 'citadelle', nom: 'Enies Lobby', surnoms: ['Spandam', 'Garde de Spandam', 'Garde de Spandam'], biome: 'ruines', mer: 1, niveau: 14, prime: 480, ennemis: ['spandam', 'marine_sabreur', 'marine_sabreur'], vagues: [['lucci:c_trois']], formes: { lucci: 'leopard' }, defis: ['trio', 'intact'], suite: ['brumes'], texte: 'Une île au-dessus d\'un trou où la mer tombe. Dix mille gardes, une porte de fer, et deux de tes amis.' },
  ];

  const MER_HAUTE = [
    { id: 'passe', nom: 'Passe des Dormeurs', biome: 'port', mer: 2, niveau: 22, prime: 1250, ennemis: ['law', 'marco', 'barbe_blanche'], barils: 3, defis: ['poudre', 'intact'], suite: ['craie'], texte: 'Des navires à l\'ancre, voiles roulées, équipages endormis debout. Le bruit les réveille.' },
    { id: 'miroirs', nom: 'Île des hommes-poissons', surnoms: ['Hody Jones', 'Hyouzou', 'Pirate de Hody', 'Harponneur de Hody'], biome: 'plage', mer: 2, niveau: 20, prime: 1050, ennemis: ['hody', 'hatchan', 'hache', 'arbalete'], escorte: true, but: 'chef', formes: { hatchan: 'hyouzou', hache: 'poisson', arbalete: 'poisson', pirate_recrue: 'poisson' }, vagues: [['hody:c_trois']], defis: ['intact', 'lien'], suite: ['golfe'], texte: 'Dix mille mètres sous la mer, une île où il fait jour. On y attend le soleil depuis des siècles, et on n\'est pas d\'accord sur la façon de l\'avoir.' },
    { id: 'treille', nom: 'Amazon Lily', surnoms: ['Boa Hancock', 'Archère Kuja', 'Archère Kuja'], biome: 'jungle', mer: 1, niveau: 17, prime: 700, ennemis: ['hancock', 'marguerite', 'marguerite'], but: 'tenir:5', formes: { marguerite: 'brune' }, defis: ['trio', 'intact'], suite: ['gueule'], texte: 'Une île que nul étranger ne quitte. Un peuple de guerrières, une impératrice, et un secret sur trois dos.' },
    { id: 'fonderie', nom: 'Whole Cake', surnoms: ['Katakuri', 'Soldat de biscuit', 'Petit biscuit'], biome: 'plage', mer: 2, niveau: 24, prime: 1800, ennemis: ['katakuri', 'hache', 'pirate_recrue'], formes: { katakuri: 'mochi', hache: 'biscuit', pirate_recrue: 'biscuit' }, marques: ['c_trois'], seul: true, but: 'chef', maree: 3, defis: ['choc', 'trio'], suite: ['quilles'], texte: 'Le pays de Big Mom. La mer y est sucrée, et les murs écoutent.' },
    { id: 'col', nom: 'Elbaf', biome: 'neige', mer: 2, niveau: 31, prime: 3100, ennemis: ['imu'], marques: ['c_trois'], seul: true, but: 'chef', orage: { des: 10, part: 0.08, camp: 'joueur', cause: 'Ombre', dit: 'Son ombre ronge ton équipe' }, formes: { hache: 'cauchemar', pirate_recrue: 'cauchemar', pirate_tireur: 'cauchemar', gunko: 'possedee' }, defis: ['intact', 'trio'], suite: [], texte: 'Un arbre qui tient un pays. Des géants qui mangent, qui chantent et qui crient. Et sous la racine, un prince dont on ne doit surtout pas te parler.' },
    { id: 'marche', nom: 'Dressrosa', surnoms: ['Doflamingo', 'Trebol', 'Tireur de la Famille'], biome: 'port', mer: 2, niveau: 22, prime: 1250, ennemis: ['doflamingo', 'trebol', 'pirate_tireur'], formes: { pirate_tireur: 'famille', hache: 'famille' }, marques: ['c_trois'], seul: true, but: 'chrono:9', enjeu: 'Après, la cage écrase la ville.', defis: ['trio', 'intact'], suite: ['plateau'], texte: 'Le pays de l\'amour, de la passion et des jouets. Les jouets marchent dans la rue, et ils ont l\'air de vouloir dire quelque chose.' },
    { id: 'quilles', nom: 'Wano', surnoms: ['King', 'Queen', 'Garde aux Cent Bêtes'], biome: 'jungle', mer: 2, niveau: 25, prime: 1900, ennemis: ['king', 'queen', 'hache'], formes: { hache: 'cent_betes', pirate_recrue: 'cent_betes', pirate_tireur: 'cent_betes' }, escorte: true, vagues: [['king:c_trois']], but: 'chef', defis: ['choc', 'intact'], suite: ['forge'], texte: 'Un pays sans porte, en haut d\'une cascade. On y attend l\'aube depuis vingt ans.' },
    { id: 'plateau', nom: 'Zou', surnoms: ['Jack', 'Traînard de Jack', 'Tireur de Jack'], biome: 'jungle', mer: 2, niveau: 23, prime: 1600, ennemis: ['jack', 'hache', 'pirate_tireur'], formes: { hache: 'cent_betes', pirate_tireur: 'cent_betes', pirate_recrue: 'cent_betes' }, marques: ['c_trois'], seul: true, but: 'chef', defis: ['retour', 'intact'], suite: ['fonderie'], texte: 'Une île qu\'aucune boussole ne trouve. C\'est normal : elle marche.' },
    { id: 'craie', nom: 'Dents de Craie', biome: 'neige', mer: 2, niveau: 25, prime: 1600, ennemis: ['big_mom', 'katakuri', 'smoothie'], formes: { katakuri: 'mochi' }, marques: ['c_vorace'], barils: 4, defis: ['poudre', 'lien'], suite: [], texte: 'Des falaises blanches, creusées de galeries pleines de poudre à canon.' },
    { id: 'gueule', nom: 'Impel Down', surnoms: ['Directeur Magellan', 'Gardien-chef', 'Gardien', 'Blugori'], biome: 'volcan', mer: 1, niveau: 18, prime: 780, ennemis: ['magellan', 'marine_sabreur', 'marine_recrue', 'hache'], but: 'sortie:4', enjeu: 'le quai', marques: ['c_epineux'], formes: { marine_sabreur: 'geolier', marine_recrue: 'geolier', hache: 'blugori' }, defis: ['retour', 'lien'], suite: ['bastion'], texte: 'Une prison sous la mer, six étages d\'enfer. Personne n\'y est jamais entré exprès.' },
    { id: 'balise', nom: 'Egghead', surnoms: ['Saint Saturn', 'Recrue de la Marine', 'Sabreur de la Marine'], biome: 'plage', mer: 2, niveau: 29, prime: 2700, ennemis: ['saturn', 'marine_recrue', 'marine_sabreur'], marques: ['c_trois'], seul: true, vagues: [['ju_peter:c_grand', 'nusjuro']], defis: ['intact', 'lien'], suite: ['col'], texte: 'L\'île du futur. Une moitié brûle, l\'autre gèle, et le plus grand savant du monde n\'a jamais réussi à régler le bouton.' },
  ];

  // Iles cachees : absentes de la carte et des totaux tant qu'un habitant n'en a pas parle. Toujours en dernier : la place d'une ile dans la liste decide de son plan.
  const SECRETES = [
    { id: 'veilleurs', nom: 'Îlot des Veilleurs', biome: 'ruines', mer: 1, secrete: true, niveau: 7, prime: 260, ennemis: ['foxy', 'hache', 'arbalete'], surnoms: ['Foxy', 'Pillard au casque', 'Pillard aux aguets'], marques: ['c_vif'], defis: ['intact', 'rapide:4'], suite: [], texte: 'Un phare sans lampe, une table mise pour deux, et des pillards qui ne savent pas cuisiner.' },
  ];

  // Les lieux du manga qui n'ont pas pris la place d'une ancienne ile. Apres toutes les autres, pour la meme raison.
  const LIEUX = [
    { id: 'baratie', nom: 'Baratie', biome: 'port', mer: 1, niveau: 4, prime: 150, ennemis: ['pearl', 'pirate_recrue', 'pirate_tireur'], vagues: [['krieg:c_grand', 'pirate_tireur']], maree: 3, defis: ['rapide:6', 'choc'], suite: ['semaphore'], texte: 'Un restaurant à tête de poisson, posé sur la mer. On y sert tout le monde, même les pirates.' },
  ];

  // Navires amiraux : trois par mer, a battre dans l'ordre. apres : iles gagnees dans cette mer. pont : le terrain, voir arenes.js. ordre : voir ordres.js.
  const AMIRAUX = [
    { id: 'ricaneur', mer: 1, nom: 'Le Ricaneur', niveau: 4, apres: 3, prime: 160, ennemis: ['bellamy', 'hache', 'pirate_tireur'], marque: 'c_vif', livree: ['#d98a2b', 'chope'], ordre: 'tournee', pont: ['..C~~...', '...==.n.', '...==...', '.n.~~C..'], texte: 'On y rit fort, on y boit davantage. Le tonneau de bienvenue est percé.' },
    { id: 'tortue', mer: 1, nom: 'La Tortue Boiteuse', niveau: 8, apres: 7, prime: 300, ennemis: ['law', 'arbalete', 'pirate_recrue'], marque: 'c_cuirasse', livree: ['#4f8a56', 'tortue'], ordre: 'filet', pont: ['...==...', '.nC~~Cn.', '...==...', '..o~~o..'], texte: 'Lente, basse sur l\'eau, couverte de filets. Personne ne lui a jamais échappé.' },
    { id: 'intraitable', mer: 1, nom: 'L\'Intraitable', niveau: 13, apres: 12, prime: 520, ennemis: ['sengoku', 'smoker', 'marine_sabreur'], marque: 'c_grand', livree: ['#3a5fa0', 'tour'], ordre: 'deferlante', pont: ['..C~~C..', '...==C..', '...==...', '..C~~C..'], texte: 'Un navire de guerre qui n\'a jamais viré de bord le premier.' },
    { id: 'rideau', mer: 2, nom: 'Le Rideau Rouge', niveau: 20, apres: 2, prime: 1100, ennemis: ['ivankov', 'sabo', 'revo_tireur'], marque: 'c_grand', livree: ['#b32e48', 'masque'], ordre: 'fumee', pont: ['...==...', '.nC~~Cn.', '..^~~^..', '...==...'], texte: 'Un théâtre flottant. La première est ce soir, et tu es dans la distribution.' },
    { id: 'plume', mer: 2, nom: 'La Plume Bleue', niveau: 24, apres: 5, prime: 1500, ennemis: ['marco', 'ace', 'hache'], marque: 'c_vif', livree: ['#3f9bd1', 'plume'], ordre: 'infirmerie', pont: ['..*==*..', '..C~~C..', '.**==**.', '..*~~*..'], texte: 'Le givre n\'a jamais quitté son pont. Son capitaine non plus.' },
    { id: 'rire', mer: 2, nom: 'Le Dernier Rire', niveau: 31, apres: 9, prime: 2300, ennemis: ['roger', 'rayleigh', 'shanks'], marque: 'c_grand', livree: ['#e8c24a', 'rire'], ordre: 'doublon', pont: ['..C~~C..', '.^.==.^.', '...==...', '.oC~~Co.'], texte: 'On l\'entend avant de le voir. Quelqu\'un, là-bas, s\'amuse beaucoup.' },
  ];

  /** Ce que les detours changent aux premieres iles. */
  const RETOUCHES = {
    sablier: { marques: ['c_trois'], seul: true, suite: ['coques', 'marmites'] }, voliere: { marques: ['c_trois'], seul: true }, forge: { mer: 2, barils: 2, marques: ['c_trois'], seul: true }, duel: { marques: ['c_grand'] }, golfe: { mer: 2, marques: ['c_trois'], seul: true }, oeil: { marques: ['c_grand'], suite: ['passe'] },
  };

  /** Ou chaque ile est posee, dans l'ordre du voyage : [x, y], en % d'ecran. Une mer fait plusieurs ecrans de long (js/hublot.js) ; y va de 28 a 80. La route monte et descend : deux iles de suite ne sont jamais sur la meme ligne. */
  const PLACES = {
    // East Blue
    ancres: [15, 42], tonneaux: [36, 74], carillon: [57, 40], baratie: [79, 73], semaphore: [101, 38], lanterne: [123, 68],
    // Grand Line, de Reverse Mountain a la Terre Rouge
    cratere: [161, 44], veilleurs: [178, 80], salines: [185, 40], sablier: [208, 72], marmites: [231, 38], coques: [240, 76], voliere: [264, 40], serre: [286, 74], citadelle: [308, 40], brumes: [331, 73], ambrelune: [354, 41], treille: [377, 75], gueule: [400, 40], bastion: [424, 70],
    duel: [448, 38], oeil: [471, 72],
    // le Nouveau Monde
    miroirs: [22, 40], passe: [24, 79], golfe: [48, 66], marche: [71, 38], craie: [75, 80], plateau: [95, 62], fonderie: [118, 38], quilles: [141, 70], forge: [164, 39], balise: [187, 72], col: [210, 42],
  };

  return { MERS, AMIRAUX, NOUVELLES: [...DETOURS, ...MER_HAUTE, ...SECRETES, ...LIEUX], RETOUCHES, PLACES };
})();
if (typeof module !== 'undefined') module.exports = ARCHIPEL;
