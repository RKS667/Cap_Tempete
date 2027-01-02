// Ce que l'attaque de depart de certains a en propre. Les attaques des gens de js/gens sortent de patrons communs : 53 persos, en 22 groupes, avaient les deux memes techniques en chiffres, sous d'autres noms.
// Meme ecriture que js/evolutions/plus.js. En plus : puissance, etat, pousse et portee remplacent ceux du patron. Un effet de plus se paie souvent d'un peu de puissance : l'histoire ne doit pas durcir.
// Le premier de chaque groupe garde l'attaque du patron. Jamais un effet qu'un de ses talents lui donne deja. Lecture : techniques.js ; test : tests/jumeaux.test.js.
var PROPRES = {
  // --- charge, puis coup appuye
  coby_2: { si: ['grand', 1.3], dit: '+30 % de dégâts contre une Légende ou un Souverain : il ne recule plus devant personne.' },
  doll_1: { etat: 'ralenti', dit: 'Le débarquement ralentit la cible.' },
  doll_2: { pousse: 2, texte: 'Un coup appuyé, au contact, qui repousse de 2 cases.' },
  jozu_2: { portee: 3, puissance: 1.7, texte: 'Un iceberg entier, lancé à 3 cases. Repousse d\'une case.' },
  machvise_2: { pousse: 0, perce: 0.35, texte: 'Dix tonnes tombent sur la cible. Ignore 35 % de la défense.' },
  pekoms_2: { pousse: 0, etat: 'ralenti', texte: 'Une décharge au contact, qui engourdit : ralentit la cible.' },
  ichiji_1: { siens: ['esquive'], dit: 'L\'éclair rouge aveugle : le prochain coup reçu lui fait moitié moins mal.' },
  lucky_roux_1: { pousse: 2, texte: 'Roule en ligne droite et envoie la cible à 2 cases.' },
  lucky_roux_2: { pousse: 0, etat: 'saigne', texte: 'Une balle à bout portant, qui fait saigner.' },
  ulti_2: { siens: ['elan'], dit: 'Elle en redemande : la voilà galvanisée.' },
  // --- coup qui repousse, puis ligne
  blue_gilly_2: { portee: 2, texte: 'Ses longues jambes frappent jusqu\'à 2 cases et repoussent d\'une case.' },
  hack_2: { perce: 0.3, dit: 'L\'onde passe par l\'eau du corps : ignore 30 % de la défense.' },
  // --- coup appuye, puis bond
  miss_valentine_2: { pousse: 0, etat: 'ralenti', texte: 'Dix mille kilos sur la tête. Ralentit la cible.' },
  vergo_1: { etat: 'brise', dit: 'Son bambou durci brise la défense.' },
  dellinger_2: { si: ['cibleMalade', 1.3], dit: 'L\'odeur du sang l\'excite : +30 % de dégâts sur une cible qui a un malus.' },
  // --- charge, puis grande ligne
  ryuma_2: { etat: 'saigne', dit: 'La blessure ne s\'ouvre que trois pas plus loin : fait saigner.' },
  gaban_1: { efface: true, dit: 'Ses haches font tomber les gardes : efface les bonus.' },
  // --- les autres paires
  bepo_2: { etat: 'affaibli', dit: 'La décharge affaiblit la cible.' },
  gaimon_2: { etat: 'ralenti', dit: 'Les bêtes barrent la route : ralentit.' },
  gin_1: { etat: 'brise', puissance: 1.05, dit: 'Les boules de fer brisent la défense.' },
  hajrudin_1: { pousse: 1, dit: 'Repousse d\'une case tous ceux qu\'il touche.' },
  helmeppo_2: { siens: ['rapide'], dit: 'Puis il file, plus rapide.' },
  page_one_2: { pousse: 2, texte: 'Traverse le terrain et envoie la cible à 2 cases.' },
  mr1_2: { perce: 0.25, dit: 'Ses bras tournent comme des forets : ignore 25 % de la défense.' },
  killer_1: { siens: ['rapide'], dit: 'Il frappe et repart, plus rapide.' },
  koza_2: { portee: 3, texte: 'Galvanise les alliés à 3 cases.' },
  calgara_2: { etat: 'brule', dit: 'La lance enflammée fait brûler.' },
  oars_2: { pousse: 1, puissance: 1.5, dit: 'Repousse aussi d\'une case.' },
  bullet_2: { aussi: ['brise'], dit: 'Et brise la défense.' },
  zephyr_1: { aussi: ['brule'], dit: 'L\'explosion fait aussi brûler.' },
  chinjao_1: { pousse: 1, dit: 'L\'onde repousse d\'une case.' },
  ain_1: { aussi: ['ralenti'], dit: 'Rajeunie de douze ans, la cible est aussi ralentie.' },
  marguerite_2: { etat: 'saigne', puissance: 1.2, dit: 'Le serpent mord au passage : fait saigner.' },
  curiel_1: { pousse: 1, dit: 'Le souffle repousse d\'une case.' },
  jack_2: { aussi: ['ralenti'], puissance: 1.45, dit: 'Le sol se fend : ralentit aussi.' },
  burgess_1: { pousse: 3, texte: 'Fonce en ligne droite. L\'onde de son coude envoie la cible à 3 cases.' },
  fisher_tiger_1: { etat: 'brise', dit: 'Ses mains ont creusé la pierre : brise la défense.' },
  stussy_1: { vol: 0.25, dit: 'Elle boit au passage : 25 % des dégâts lui reviennent en PV.' },
  tesoro_1: { siens: ['bouclier'], dit: 'L\'or fondu le recouvre ensuite et le protège.' },
};
if (typeof module !== 'undefined') module.exports = PROPRES;
