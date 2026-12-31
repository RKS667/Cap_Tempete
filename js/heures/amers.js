// Ce qu'on reconnait au loin, lieu par lieu : [amer, { x: 0 a 1 dans le tableau, E: echelle, y: pixels au-dessus de l'horizon, voile: ce que l'air en cache, avant: devant la terre lointaine }].
// L'oeil ne voit que le milieu du tableau, de 0,26 a 0,74 : l'amer se place de l'autre cote du soleil. tout : pour toute l'ile, sauf la zone qui a les siens. Globale HEURES_AMERS.
var HEURES_AMERS = {
  // East Blue
  ancres: { tout: [['navire_marine', { x: 0.52, E: 1.25, voile: 0.12, avant: true }]], vigie: [['escadre', { x: 0.42, E: 1.3, voile: 0.14, avant: true }]] },
  tonneaux: { tout: [['navire_clown', { x: 0.5, E: 1.4, avant: true }]], toit: [['navire_clown', { x: 0.6, E: 1.6, avant: true }]] },
  carillon: { tout: [['manoir', { x: 0.36, y: 22, E: 1.25, voile: 0.22 }]], jardin: [['moulin', { x: 0.62, y: 10 }]], pente: [['navire_noir', { x: 0.38, E: 1.3 }]] },
  baratie: { tout: [['galion', { x: 0.64, E: 0.8, voile: 0.4 }]], ailerons: [['galion', { x: 0.66, E: 1.2 }]] },
  semaphore: { tout: [['arlong_park', { x: 0.6, E: 1.25 }]], gosa: [['arlong_park', { x: 0.62, E: 1, voile: 0.42 }]], parc: [['moulin', { x: 0.64 }]] },
  lanterne: { tout: [['echafaud', { x: 0.62, E: 1.1, avant: true }]], place: [['phare', { x: 0.64, E: 1.1 }]], digue: [['red_line', { x: 0.42, E: 0.9, voile: 0.62 }], ['phare', { x: 0.36, E: 0.9 }]] },
  // la route de tous les perils
  cratere: { tout: [['volcan', { x: 0.66, E: 1.1, voile: 0.36 }], ['long_cou', { x: 0.5, E: 1.05, y: 8, avant: true }]], camps: [['volcan', { x: 0.68, E: 1.2 }], ['long_cou', { x: 0.44, E: 1.2, y: 6, avant: true }]], gateau: [['volcan', { x: 0.36, E: 1 }], ['long_cou', { x: 0.52, E: 0.8, y: 8, avant: true }]] },
  salines: { tout: [['chateau_drum', { x: 0.4, avant: true }]], bighorn: [['chateau_drum', { x: 0.62, E: 1.05, avant: true, voile: 0.2 }]], pente: [['chateau_drum', { x: 0.4, E: 1.15, avant: true }]], paroi: [['chateau_drum', { x: 0.4, E: 1.3 }]], chateau: [] },
  sablier: { tout: [['alubarna', { x: 0.62 }]], erumalu: [['ruines', { x: 0.38, E: 1.3 }]], yuba: [['pyramide', { x: 0.6, y: 14, E: 1.15 }]], rainbase: [['alubarna', { x: 0.38 }]], alubarna: [['pyramide', { x: 0.62, y: 12, E: 1.05 }]] },
  coques: { tout: [['navire_noir', { x: 0.44, E: 1 }]], cote: [['ombres_geantes', { x: 0.42, E: 1.35, voile: 0.56 }]], foret: [] },
  voliere: { tout: [['haricot', { x: 0.38, E: 0.7, voile: 0.45 }]], foret_ciel: [['haricot', { x: 0.4, E: 1.2, voile: 0.2 }]], shandora: [['haricot', { x: 0.64, E: 1.2 }]], sommet: [] },
  serre: { tout: [['train_mer', { x: 0.42, E: 1.3 }]], dock: [['water_seven', { x: 0.38, E: 1.1 }]], ferraille: [['water_seven', { x: 0.63, E: 1.1 }]], gare: [['train_mer', { x: 0.58, E: 1.4 }]] },
  citadelle: { tout: [['porte_justice', { x: 0.37, E: 1.05, voile: 0.62 }], ['tour_justice', { x: 0.37, E: 0.85, voile: 0.24 }]], toit: [['porte_justice', { x: 0.42, E: 1.2, voile: 0.44 }]], pont: [['porte_justice', { x: 0.6, E: 1.15 }]], greve: [['escadre', { x: 0.42, E: 1.3, voile: 0.14 }]] },
  brumes: { tout: [['mat_thriller', { x: 0.62, E: 0.92, voile: 0.42 }]], cimetiere: [['mat_thriller', { x: 0.38, E: 0.92, voile: 0.42 }]], manoir: [['mat_thriller', { x: 0.4, E: 1, voile: 0.4 }]], jardin: [['mat_thriller', { x: 0.62, voile: 0.4 }]], aube: [['navire_noir', { x: 0.4, E: 1.1 }]] },
  ambrelune: { tout: [['mangroves', { x: 0.58, y: -50, E: 1.15, avant: true }]], parc: [['mangroves', { x: 0.56, E: 0.8, voile: 0.5 }], ['grande_roue', { x: 0.38, E: 1.1 }]], parvis: [['mangroves', { x: 0.42, y: -50, E: 1.15, avant: true }]], racines: [['mangroves', { x: 0.5, y: -50, E: 1.35, avant: true }]] },
  treille: { tout: [['mont_kuja', { x: 0.38 }]], village: [['mont_kuja', { x: 0.62, E: 1.05 }]], arene: [['mont_kuja', { x: 0.6 }]], cour: [['mont_kuja', { x: 0.38, E: 1.1 }]] },
  gueule: { tout: [['porte_justice', { x: 0.62, voile: 0.42 }], ['escadre', { x: 0.44, E: 1.1, voile: 0.2 }]] },
  bastion: { tout: [['marineford', { x: 0.6 }]], remparts: [['vague_gelee', { x: 0.42, E: 1.1 }]], place: [['vague_gelee', { x: 0.6, E: 1.1 }]] },
  miroirs: { tout: [['ryugu', { x: 0.62, E: 1, voile: 0.36 }]], palais: [['noe', { x: 0.4, y: 56, voile: 0.55 }]], foret: [['noe', { x: 0.6, E: 1.1, voile: 0.42 }]], place: [['ryugu', { x: 0.4, voile: 0.36 }]] },
  // le Nouveau Monde
  golfe: { tout: [['brasier', { x: 0.62, y: -50, E: 1.35, voile: 0.16, avant: true }]], lac: [['brasier', { x: 0.34, y: -48, E: 1.2, voile: 0.34, avant: true }]], cour: [['brasier', { x: 0.64, y: -48, E: 1.2, voile: 0.36, avant: true }]] },
  marche: { tout: [['dressrosa', { x: 0.4, E: 1.05 }]], acacia: [['dressrosa', { x: 0.62, E: 1.1 }]], corrida: [['dressrosa', { x: 0.38, E: 1 }]], plateau: [['colisee', { x: 0.62, E: 0.8 }]] },
  plateau: { tout: [['arbre_baleine', { x: 0.4 }]], mokomo: [['arbre_baleine', { x: 0.6, E: 1.2 }]], baleine: [], tete: [] },
  fonderie: { tout: [['chateau_gateau', { x: 0.62 }]], foret: [['chateau_gateau', { x: 0.4, E: 1.05 }]], boulevards: [['chateau_gateau', { x: 0.36 }]], toit: [] },
  quilles: { tout: [['capitale', { x: 0.42, E: 0.8, voile: 0.36 }]], okobore: [['capitale', { x: 0.62 }]], oden: [['capitale', { x: 0.62, E: 0.85, voile: 0.4 }]], udon: [['usines', { x: 0.4, E: 1.3, y: -46, avant: true }]], fleurs: [['capitale', { x: 0.54, E: 1.15 }]], tokage: [['crane_onigashima', { x: 0.4, E: 0.85, voile: 0.42 }]] },
  forge: { tout: [['crane_onigashima', { x: 0.4, E: 1.15, avant: true }]], toit: [] },
  balise: { tout: [['oeuf_labo', { x: 0.4 }]], ville: [['robot', { x: 0.62 }]], ferraille: [['oeuf_labo', { x: 0.42, E: 0.9 }]], labo: [['robot', { x: 0.4, y: -14, voile: 0.4 }]] },
  col: { tout: [['arbre_adam', { x: 0.4, voile: 0.42 }]], briques: [['arbre_adam', { x: 0.62, E: 0.95, voile: 0.42 }]], racine: [['arbre_adam', { x: 0.6, E: 1.05, voile: 0.32 }]], village: [['chateau_sombre', { x: 0.4, y: -6, E: 1.1 }]], aurust: [['arbre_adam', { x: 0.4, voile: 0.42 }]] },
  // les escales
  duel: { tout: [['epees', { x: 0.62, E: 1.1 }]] }, passe: { tout: [['baleine', { x: 0.42, E: 1.1 }]] }, veilleurs: { tout: [['phare', { x: 0.42 }]] }, marmites: { tout: [['volcan', { x: 0.42, E: 0.8, voile: 0.46 }], ['volcan', { x: 0.6, E: 1.1 }]], bord: [] },
};
if (typeof module !== 'undefined') module.exports = HEURES_AMERS;
