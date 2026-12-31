// Personnages, prix et iles. Les attaques sont dans techniques.js, les bonus et malus dans bonus.js.
var DONNEES = (function (ARSENAL, ARCHIPEL, GENS) {
  'use strict';

  // Poigne > Lame > Ruse > Poigne
  const STYLES = {
    poigne: { nom: 'Poigne', bat: 'lame', couleur: '#e2553a' },
    lame: { nom: 'Lame', bat: 'ruse', couleur: '#4aa3c7' },
    ruse: { nom: 'Ruse', bat: 'poigne', couleur: '#d9a531' },
  };

  // rang 1 : recrue, 2 : veteran, 3 : legende
  // [nom, rang, style, pv, atk, def, vit, mouvement, portee, force, faiblesse, couleur des effets]
  const BRUT = {
    marine_recrue: ['Recrue de la Marine', 1, 'poigne', 105, 25, 15, 11, 3, 1, 'formation', 'encaisse', '#f4e3b2'],
    marine_sabreur: ['Sabreur de la Marine', 1, 'lame', 100, 28, 14, 12, 3, 1, 'formation', 'craintFoudre', '#dfeaf0'],
    pirate_recrue: ['Recrue pirate', 1, 'poigne', 110, 26, 13, 11, 3, 1, 'assaut', 'teteBrulee', '#f0c66b'],
    pirate_tireur: ['Pirate tireur', 1, 'ruse', 82, 27, 10, 13, 3, 3, 'lynx', 'craintLame', '#ffd28a'],
    hache: ['Chef d\'assaut', 1, 'poigne', 120, 30, 13, 9, 3, 1, 'rage', 'decouvert', '#d8dde0'],
    arbalete: ['Maître assassin', 1, 'ruse', 84, 28, 11, 14, 3, 3, 'opportuniste', 'craintFeu', '#ffb36b'],
    revolutionnaire: ['Urouge', 2, 'poigne', 165, 32, 21, 8, 2, 1, 'karma', 'encaisse', '#ffb068'],
    revo_tireur: ['Karasu', 2, 'ruse', 112, 33, 14, 14, 3, 3, 'fumee', 'craintSouffle', '#b9b4d6'],
    luffy: ['Luffy', 2, 'poigne', 145, 34, 16, 14, 4, 1, 'caoutchouc', 'craintLame', '#ffcf5c'],
    zoro: ['Zoro', 2, 'lame', 148, 36, 17, 12, 3, 1, 'volonte', 'angleMort', '#8fe3b0'],
    nami: ['Nami', 2, 'ruse', 104, 31, 12, 16, 4, 2, 'opportuniste', 'craintChoc', '#9fe0ff'],
    prince: ['Sanji', 2, 'poigne', 132, 34, 15, 16, 4, 1, 'assaut', 'galant', '#ff9a5c'],
    bellamy: ['Bellamy', 2, 'poigne', 138, 33, 15, 15, 5, 1, 'assaut', 'orgueil', '#ffd7e2'],
    smoker: ['Smoker', 2, 'ruse', 150, 32, 19, 11, 3, 2, 'fumee', 'craintSouffle', '#eef3f5'],
    crocodile: ['Crocodile', 2, 'ruse', 150, 35, 17, 12, 3, 2, 'fumee', 'orgueil', '#e6c27a'],
    sabo: ['Sabo', 2, 'poigne', 142, 35, 16, 14, 4, 1, 'flammes', 'craintSouffle', '#7cc9ff'],
    ace: ['Ace', 2, 'ruse', 136, 37, 14, 15, 4, 2, 'flammes', 'teteBrulee', '#ff8a3c'],
    law: ['Law', 2, 'lame', 134, 35, 15, 15, 3, 1, 'opportuniste', 'craintChoc', '#c79bff'],
    marco: ['Marco', 2, 'ruse', 158, 32, 18, 14, 5, 1, 'phenix', 'craintFoudre', '#7fe9ff'],
    katakuri: ['Katakuri', 3, 'poigne', 178, 41, 21, 15, 3, 2, 'vigilant', 'teteBrulee', '#ff7a94'],
    ivankov: ['Ivankov', 2, 'ruse', 148, 33, 16, 12, 3, 1, 'dosage', 'decouvert', '#c08bff'],
    kuma: ['Kuma', 3, 'poigne', 205, 38, 26, 8, 2, 1, 'colosse', 'craintFoudre', '#dfe7ea'],
    dragon: ['Dragon', 3, 'ruse', 172, 41, 19, 15, 3, 2, 'meneur', 'decouvert', '#a6f0c6'],
    mihawk: ['Mihawk', 3, 'lame', 168, 45, 18, 15, 3, 1, 'vigilant', 'orgueil', '#7df0c0'],
    shanks: ['Shanks', 3, 'lame', 174, 43, 19, 16, 4, 1, 'meneur', 'angleMort', '#ff6b5c'],
    rayleigh: ['Rayleigh', 3, 'lame', 170, 41, 20, 15, 4, 1, 'vigilant', 'souffleCourt', '#e9f4ff'],
    garp: ['Garp', 3, 'poigne', 210, 46, 23, 13, 3, 1, 'volonte', 'souffleCourt', '#ffb14a'],
    sengoku: ['Sengoku', 3, 'poigne', 190, 40, 24, 11, 3, 1, 'meneur', 'encaisse', '#ffe06b'],
    akainu: ['Akainu', 3, 'poigne', 190, 45, 21, 11, 3, 1, 'flammes', 'craintSouffle', '#ff5a2a'],
    barbe_blanche: ['Barbe Blanche', 3, 'lame', 220, 45, 23, 9, 2, 1, 'colosse', 'souffleCourt', '#f3f6ff'],
    big_mom: ['Big Mom', 3, 'ruse', 255, 42, 28, 8, 2, 1, 'colosse', 'encaisse', '#ff9ac2'],
    roger: ['Roger', 3, 'lame', 200, 47, 21, 15, 3, 1, 'meneur', 'souffleCourt', '#ff5d5d'],
    kaido: ['Kaido', 3, 'poigne', 240, 47, 26, 9, 3, 1, 'rage', 'orgueil', '#a58cff'],
    loki: ['Loki', 3, 'lame', 233, 46, 27, 10, 3, 1, 'rage', 'craintFeu', '#c58bff'],
    ...GENS.brut, // ceux de js/gens
  };

  // Ceux qui ont mange un fruit du demon : l'eau leur coute bien plus cher. Le cas de Dragon n'est pas connu, il n'y est donc pas.
  const FRUITS = new Set(['revolutionnaire', 'revo_tireur', 'luffy', 'bellamy', 'smoker', 'crocodile', 'sabo', 'ace', 'law', 'marco', 'katakuri', 'ivankov', 'kuma', 'sengoku', 'akainu', 'barbe_blanche', 'big_mom', 'kaido', 'loki', ...GENS.fruits]);

  // La rarete a la taverne. Au combat, une Elite a le rang d'un Veteran et un Souverain celui d'une Legende ; la place de chacun est dans puissance.js.
  const RARES = { elite: ['luffy', 'zoro', 'prince', 'crocodile', 'sabo', 'ace', 'law', 'marco', 'ivankov', 'revo_tireur'], souverain: ['roger', 'barbe_blanche', 'shanks', 'big_mom', 'kaido', 'garp'] };
  const rareteDe = (id, rang) => GENS.rarete[id] || Object.keys(RARES).find((r) => RARES[r].includes(id)) || ['recrue', 'veteran', 'legende'][rang - 1];

  const PERSOS = Object.fromEntries(Object.entries(BRUT).map(([id, b]) => [id, {
    id, nom: b[0], rang: b[1], rarete: rareteDe(id, b[1]), style: b[2], pv: b[3], atk: b[4], def: b[5], vit: b[6],
    mouvement: b[7], portee: b[8], force: b[9], faiblesse: b[10], couleur: b[11], fruit: FRUITS.has(id), techniques: ARSENAL.clesDe(id),
  }]));

  // Les betes se battent, mais personne ne les recrute : voir monstres.js. JOUABLES : tous les autres.
  const BETES = ['momoo', 'seigneur_cote', 'laboon', 'calmar', 'chat_mer', 'kraken', 'nola', 'dragonfeu'], SEULS = new Set(BETES);
  /** jouable : tous sauf les betes. */
  const jouable = (id) => !SEULS.has(id), JOUABLES = Object.freeze(Object.keys(PERSOS).filter(jouable));

  // L'echelle des raretes, de bas en haut. Une promotion en monte une marche, voir REGLES.rareteAu.
  const RANGS = { recrue: 'Recrue', veteran: 'Vétéran', elite: 'Élite', legende: 'Légende', souverain: 'Souverain' };

  /** Multiplicateurs des ennemis. « houle » est le jeu de base. meute : a quel point ils s'acharnent ensemble sur le meme (voir ia.js). */
  const DIFFICULTES = {
    brise: { nom: 'Brise', pv: 0.85, atk: 0.85, meute: 0, texte: 'ennemis plus faibles' },
    houle: { nom: 'Houle', pv: 1, atk: 1, meute: 1, texte: 'réglage normal' },
    tempete: { nom: 'Tempête', pv: 1.3, atk: 1.45, meute: 1.5, texte: 'ennemis plus solides et plus forts' },
  };

  const CAPITAINES = ['luffy', 'zoro', 'nami', 'prince'];
  const EQUIPIERS_DEPART = ['pirate_recrue', 'pirate_tireur'];

  // suite : iles ouvertes par la victoire. Les detours et la seconde mer sont dans archipel.js, avec la place de chaque ile sur les cartes (PLACES).
  const PREMIERES = [
    { id: 'ancres', nom: 'Shells Town', biome: 'plage', niveau: 1, prime: 70, ennemis: ['morgan', 'marine_recrue', 'marine_recrue'], but: 'chef', marques: ['c_grand'], defis: ['intact', 'rapide:3'], suite: ['tonneaux'], texte: 'Une ville tient sous la botte de sa propre base de la Marine.' },
    { id: 'carillon', nom: 'Village de Sirop', biome: 'jungle', niveau: 3, prime: 120, ennemis: ['kuro', 'django', 'pirate_recrue'], but: 'garde:3', enjeu: 'le village', marques: ['c_vif'], defis: ['choc', 'trio'], suite: ['baratie'], texte: 'Un village tranquille, un menteur, et une vérité que personne ne veut croire.' },
    { id: 'lanterne', nom: 'Loguetown', biome: 'port', niveau: 6, prime: 220, ennemis: ['smoker', 'tashigi', 'marine_sabreur'], but: 'tenir:4', marques: ['c_grand'], defis: ['intact', 'lien'], suite: ['cratere'], texte: 'La ville où le Roi des pirates est né, et où il est mort en souriant.' },
    { id: 'salines', nom: 'Royaume de Drum', surnoms: ['Wapol', 'Garde de Drum', 'Archer de Drum'], biome: 'neige', niveau: 8, prime: 255, ennemis: ['wapol', 'hache', 'arbalete'], but: 'chef', defis: ['rapide:5', 'intact'], suite: ['sablier'], texte: 'Une île d\'hiver, des pics droits comme des tambours, et une seule médecin pour tout un pays.' },
    { id: 'ambrelune', nom: 'Archipel Sabaody', surnoms: ['Amiral Kizaru', 'Sentomaru', 'PX-1'], biome: 'plage', niveau: 16, prime: 620, ennemis: ['kizaru', 'sentomaru', 'kuma'], but: 'tenir:5', formes: { kizaru: 'amiral', sentomaru: 'apogee', kuma: 'corsaire' }, defis: ['trio', 'intact'], suite: ['treille'], texte: 'Soixante-dix-neuf arbres géants, et des bulles qui montent. La moitié du chemin s\'arrête ici.' },
    { id: 'sablier', nom: 'Royaume d\'Alabasta', surnoms: ['Sir Crocodile', 'Billion au sabre', 'Billion à l\'arbalète'], biome: 'desert', niveau: 9, prime: 280, ennemis: ['crocodile', 'hache', 'arbalete'], but: 'chrono:8', enjeu: 'Une fois sec, tu ne peux plus le toucher.', defis: ['choc', 'lien'], suite: ['coques'], texte: 'Un royaume de sable où il n\'a pas plu depuis trois ans. Et un héros que tout le monde remercie.' },
    { id: 'voliere', nom: 'Skypiea', surnoms: ['Eneru', 'Soldat divin', 'Archer divin'], biome: 'neige', niveau: 11, prime: 330, ennemis: ['eneru', 'hache', 'arbalete'], but: 'chef', defis: ['retour', 'intact'], suite: ['serre'], texte: 'Un pays posé sur les nuages. On y vit bien, on y parle bas, et quelqu\'un écoute.' },
    { id: 'forge', nom: 'Onigashima', surnoms: ['Kaido', 'Garde aux Cent Bêtes', 'Tireur aux Cent Bêtes'], biome: 'volcan', niveau: 27, prime: 2300, ennemis: ['kaido', 'hache', 'pirate_tireur'], but: 'chef', formes: { hache: 'cent_betes', pirate_recrue: 'cent_betes', pirate_tireur: 'cent_betes' }, defis: ['rapide:6', 'choc'], suite: ['balise'], texte: 'Un crâne à deux cornes, posé sur la mer. Trente mille pirates y font la fête. Cette nuit seulement.' },
    { id: 'bastion', nom: 'Marineford', surnoms: ['Amiral Akainu', 'Amiral Aokiji', 'Amiral Kizaru'], biome: 'port', niveau: 19, prime: 900, ennemis: ['akainu', 'aokiji', 'kizaru'], formes: { akainu: 'amiral', aokiji: 'glace', kizaru: 'amiral' }, marques: ['c_trois'], seul: true, but: 'chef', defis: ['trio', 'retour'], suite: ['miroirs', 'duel'], texte: 'Le quartier général de la Marine. Un échafaud, cent mille soldats, et une heure écrite dans le journal.' },
    { id: 'brumes', nom: 'Thriller Bark', surnoms: ['Gecko Moria', 'Oars, numéro 900', 'Général zombie', 'Archer zombie'], biome: 'jungle', niveau: 15, prime: 540, ennemis: ['moria', 'oars', 'hache', 'arbalete'], escorte: true, vagues: [['moria:c_trois']], but: 'chrono:14', enjeu: 'Au lever du soleil, qui a perdu son ombre part en fumée.', formes: { moria: 'ombre', oars: 'demon', hache: 'zombie', arbalete: 'zombie' }, defis: ['intact', 'retour'], suite: ['ambrelune'], texte: 'Une île sur un bateau, dans un brouillard qui ne se lève pas. Ceux qui en sortent n\'ont plus d\'ombre.' },
    { id: 'duel', nom: 'Falaise du Duel', biome: 'plage', niveau: 20, prime: 1000, ennemis: ['mihawk', 'shanks', 'rayleigh'], defis: ['retour', 'rapide:5'], suite: ['oeil'], texte: 'Trois lames plantées au sommet. Leurs propriétaires attendent.' },
    { id: 'golfe', nom: 'Punk Hazard', surnoms: ['Caesar Clown', 'Homme en jaune', 'Tireur masqué'], biome: 'volcan', niveau: 21, prime: 1100, ennemis: ['caesar', 'hache', 'pirate_tireur'], but: 'chef', formes: { hache: 'gaz', pirate_tireur: 'gaz' }, barils: 3, defis: ['poudre', 'trio'], suite: ['marche'], texte: 'Une moitié d\'île qui brûle, une moitié qui gèle. Au milieu, un laboratoire interdit, et des rires d\'enfants.' },
    { id: 'cratere', nom: 'Little Garden', surnoms: ['Mr. 3', 'Statue de cire', 'Statue de cire'], biome: 'jungle', niveau: 7, prime: 230, ennemis: ['mr3', 'mr3', 'mr3'], defis: ['rapide:5', 'lien'], suite: ['salines'], texte: 'Une jungle d\'avant les hommes. Pour ceux qui y vivent, c\'est un tout petit jardin.' },
    { id: 'oeil', nom: 'L\'Œil de la Tempête', biome: 'tempete', niveau: 21, prime: 1100, ennemis: ['kaido', 'loki', 'roger'], defis: ['intact', 'lien'], suite: [], texte: 'Au centre du cyclone, l\'air est parfaitement calme.' },
  ];

  const ILES = [...PREMIERES.map((i) => ({ ...i, mer: 1, ...ARCHIPEL.RETOUCHES[i.id] })), ...ARCHIPEL.NOUVELLES].map((i) => { const [x, y] = ARCHIPEL.PLACES[i.id]; return { ...i, x, y }; });
  const BIOMES = ['plage', 'jungle', 'port', 'neige', 'ruines', 'desert', 'volcan', 'tempete'];

  return { STYLES, NATURES: ARSENAL.NATURES, ATTAQUES: ARSENAL.ATTAQUES, TECHNIQUES: ARSENAL.TECHNIQUES, PERSOS, BETES, JOUABLES, jouable, RANGS, DIFFICULTES, CAPITAINES, EQUIPIERS_DEPART, ILES, MERS: ARCHIPEL.MERS, AMIRAUX: ARCHIPEL.AMIRAUX, BIOMES };
})(typeof ARSENAL !== 'undefined' ? ARSENAL : require('./techniques.js'), typeof ARCHIPEL !== 'undefined' ? ARCHIPEL : require('./archipel.js'), typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = DONNEES;
