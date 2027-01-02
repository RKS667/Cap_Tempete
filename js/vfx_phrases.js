// Le vocabulaire des attaques : un mot, une matiere en mouvement. signatures_allies.js et signatures_monde.js s'en servent, gestes.js aussi pour les canons, les chutes et les ordres.
// Un mot : matiere, puis ou, combien, taille, /teinte. « ..tir|7^/or » : sept tirs d'or, grands, qui tombent du ciel, un peu apres le reste.
//   ou : rien, sur la cible (ou vers elle, si ca voyage) ; ! chaque case ; @ autour du lanceur ; + chacun de ceux qu'on touche ; | du ciel ; < de chaque case vers le lanceur ; > jusqu'au bout de la ligne ; = dans le dos du lanceur, des l'elan
//   taille : ^ en grand, _ en petit. Chaque point devant le mot le retarde un peu.
var VFX_PHRASES = (function (VFX) {
  'use strict';

  const MOT = /^(\.*)([a-z]+)([>!@+|<=]?)(\d?)([\^_]?)(?:\/([a-z]+))?$/;
  function lire(mot, defaut, ou) {
    const m = MOT.exec(mot), ton = m && (m[6] || defaut); if (!m || !VFX.PLANS[m[2]] || !VFX.TONS[ton]) throw new Error(`Attaque illisible : ${ou}, « ${mot} »`);
    return { retard: m[1].length, nom: m[2], lieu: m[3], n: Number(m[4]) || 1, taille: m[5], ton };
  }

  // Chaque forme, selon la force du coup (leger, technique, grosse attaque) : duree en ms, rayon et parfois hauteur en pixels de la scene.
  // avant : de combien elle devance les degats ; arrive : a quelle part de sa vie elle touche ; des : elle part avec le geste ; moitie : elle part a mi-chemin.
  const F = (duree, r, plus) => ({ duree, r, ...plus });
  const FORMES = {
    impact: F([360, 440, 560], [58, 86, 150], { avant: 15 }), nova: F([520, 640, 900], [70, 104, 190], { avant: 20 }), expl: F([640, 800, 1050], [70, 100, 185], { avant: 15 }), choc: F([420, 520, 700], [84, 130, 240], { avant: 10 }), brise: F([560, 700, 950], [80, 126, 230], { avant: 15 }),
    poing: F([300, 340, 420], [32, 44, 74], { arrive: 0.476 }), jet: F([620, 760, 1000], [40, 56, 98], { arrive: 0.29 }), laser: F([420, 520, 760], [16, 24, 50], { arrive: 0.11 }), tir: F([260, 260, 280], [14, 18, 28], { arrive: 0.42 }), eclairs: F([380, 460, 640], [32, 44, 80], { arrive: 0.1 }), bolide: F([210, 240, 300], [22, 32, 60], { arrive: 1 }), lame: F([240, 280, 340], [50, 76, 140], { arrive: 1 }), crete: F([480, 600, 800], [40, 58, 105], { arrive: 0.45 }), vague: F([560, 700, 900], [64, 94, 170], { arrive: 0.7 }), sillon: F([800, 1000, 1400], [14, 20, 34], { avant: 30 }),
    feu: F([620, 760, 1000], [44, 60, 104], { avant: 20, h: [120, 175, 320] }), tornade: F([760, 900, 1200], [52, 72, 116], { avant: 120, h: [170, 240, 390] }), glace: F([720, 920, 1300], [50, 74, 130], { avant: 70, h: [100, 145, 250] }), grav: F([640, 780, 1050], [64, 94, 175], { avant: 70, h: [210, 300, 520] }), rubans: F([600, 720, 950], [46, 62, 104], { avant: 80, h: [150, 190, 300] }), lueur: F([800, 900, 1100], [40, 48, 66], { moitie: true, h: [125, 150, 210] }), aura: F([560, 700, 900], [44, 56, 92], { des: true, h: [130, 165, 270] }),
    poigne: F([700, 800, 1000], [60, 90, 125], { des: true }), fouet: F([560, 700, 950], [40, 56, 96], { arrive: 0.33 }), rebond: F([480, 600, 820], [60, 90, 150], { avant: 15, pas: 75, max: 5 }), tambour: F([900, 1000, 1150], [100, 140, 230], { avant: 20 }),
    ferraille: F([980, 1120, 1300], [90, 120, 190], { avant: 340 }), hydre: F([760, 900, 1150], [44, 60, 96], { arrive: 0.43 }), griffes: F([560, 680, 900], [70, 104, 180], { avant: 90 }), songe: F([900, 1100, 1400], [90, 130, 215], { avant: 260 }), ronces: F([520, 640, 860], [76, 112, 200], { avant: 230 }),
    pentacle: F([1100, 1250, 1500], [52, 62, 78], { avant: 330 }), geyser: F([620, 760, 1000], [40, 50, 66], { avant: 40, h: [190, 250, 350] }),
    foudre: F([420, 520, 720], [60, 90, 150], { avant: 30 }), arcs: F([420, 560, 800], [60, 88, 165], { avant: 20 }), astre: F([600, 760, 1050], [44, 64, 118], { avant: 120 }), noir: F([760, 950, 1250], [70, 108, 205], { avant: 160 }), dome: F([820, 980, 1300], [100, 140, 245], { avant: 120 }), cage: F([820, 980, 1350], [100, 140, 250], { avant: 220 }), fils: F([560, 700, 950], [70, 104, 190], { avant: 90 }), fumee: F([760, 950, 1300], [62, 92, 170], { avant: 10 }),
    taille: F([300, 360, 460], [84, 122, 220], { avant: 25 }), revers: F([400, 460, 600], [76, 108, 190], { arrive: 0.3 }), coupes: F([480, 620, 860], [70, 104, 190], { avant: 60 }), rocs: F([560, 700, 950], [62, 94, 175], { avant: 10 }), fissure: F([800, 1000, 1400], [86, 130, 240], { avant: 10 }), onde: F([480, 600, 850], [100, 150, 300], { avant: 10 }), trace: F([1300, 1700, 2200], [56, 80, 150], { avant: 0 }),
    ...Object.fromEntries(['braises', 'petales', 'plumes', 'cristaux', 'gouttes', 'bulles', 'pieces', 'feuilles'].map((nom) => [nom, F([820, 980, 1280], [84, 124, 210], { avant: 20 })])),
  };
  const GRAND = [1.5, 1.4, 1.3], PETIT = 0.68, AMPLEUR = [1.3, 1.15, 1], PAR_CASE = 0.8, POINT = 150, FIN = 1690, FIN_TRACE = 2880; // POINT : ce que retarde un point ; FIN : plus rien ne bouge apres, sauf la marque au sol
  const LIEUX = { '!': { ecart: 34, max: 9 }, '+': { ecart: 60, max: 9 }, '<': { ecart: 40, max: 6 }, '>': {}, '@': {}, '=': {}, '|': {}, '': {} }, REPETE = 75, AU_DESSUS = 235; // AU_DESSUS : un nuage se tient a cette hauteur
  // AMPLEUR : meme un petit coup doit se voir de loin
  const ANGLES = [-0.6, 0.35, -0.95, 0.75, -0.25, 1.1]; // l'inclinaison des coupes, pour que deux attaques ne tranchent pas pareil
  const voyage = (nom) => VFX.enRoute(nom);

  /** Ou va ce mot, dans le langage de GESTES. tour : l'attaque part de son auteur ; ligne : elle va jusqu'au bout. */
  function situer({ nom, lieu, n }, { tour, ligne }) {
    if (lieu === '!') return voyage(nom) ? 'eventail' : 'cases'; if (lieu === '+') return 'touches'; if (lieu === '@' || lieu === '=') return 'lanceur'; if (lieu === '<') return 'retour'; if (lieu === '>') return 'ligne';
    if (lieu === '|' && voyage(nom)) return n > 1 ? 'pluie' : 'chute'; if (voyage(nom)) return tour ? 'eventail' : ligne ? 'ligne' : 'vers'; return tour ? 'lanceur' : 'cible';
  }

  /**
   * Un mot, mis en temps au format de GESTES : [matiere, lieu, debut, duree, reglages].
   * x : { i : quand tombent les degats, w : la force du coup, tour, ligne, seme : ce qui distingue cette attaque }
   */
  function dire(mot, x, rang = 0) {
    const { nom, lieu, n, taille, ton } = mot, { i, w, seme = 0 } = x, o = FORMES[nom], { m, c, c2, c3 } = VFX.TONS[ton], ou = situer(mot, x), { ecart: large = REPETE, max: tant } = LIEUX[lieu], max = tant && Math.min(tant, o.max || tant), ecart = lieu === '!' && o.pas ? o.pas : large, groupe = ['cases', 'eventail', 'retour'].includes(ou), un = ou === 'eventail' ? Math.ceil(6 / n) : max;
    const k = (taille === '^' ? GRAND[w] : taille === '_' ? PETIT : 1) * AMPLEUR[w] * (groupe ? PAR_CASE : 1) * (n > 1 ? Math.max(0.6, 0.95 - n * 0.05) : 1), plein = o.duree[w], dos = lieu === '='; // ce qui l'entoure part avec son geste, sauf si son attaque part de lui
    const touche = o.des || dos || (lieu === '@' && !x.tour) ? 0 : o.moitie ? i / 2 : o.arrive !== undefined ? i - plein * o.arrive : i - o.avant, tot = lieu === '|' && !voyage(nom) ? 260 : 0, debut = Math.max(0, Math.round(touche - tot + mot.retard * POINT + (o.arrive || o.des || dos ? 0 : Math.min(rang, 4) * 18)));
    const suite = (n * (ou === 'pluie' ? 1 : un ? Math.min(un, x.cases || un) : 1) - 1) * ecart, limite = nom === 'trace' ? FIN_TRACE : FIN, duree = Math.round(Math.max(180, Math.min(dos ? i + [440, 540, 720][w] : plein, limite - debut - Math.min(suite, 520))));
    return [nom, ou, debut, duree, { r: Math.round(o.r[w] * k), ...(o.h ? { h: Math.round(o.h[w] * k) } : {}), m, c, c2, c3, ...(n > 1 ? { n, saut: 26 + n * 4 } : {}), ...(n > 1 || un ? { ecart } : {}), ...(un ? { max: un } : {}), ...(tot ? { haut: AU_DESSUS } : {}), ...(nom === 'taille' || nom === 'lame' || nom === 'revers' ? { a: ANGLES[(seme + rang) % ANGLES.length] } : {}), ...(dos ? { derriere: true } : {}), ...(dos || (o.des && ou === 'lanceur') ? { elan: true } : {}), seme: seme + rang * 7 }];
  }
  /** Une suite de mots, pour ce qui n'est pas une attaque. */
  const phrase = (texte, x, ou) => texte.split(/\s+/).map((mot, rang) => dire(lire(mot, 'blanc', ou), x, rang));

  return { FORMES, lire, dire, phrase, voyage };
})(typeof VFX !== 'undefined' ? VFX : require('./vfx.js'));
if (typeof module !== 'undefined') module.exports = VFX_PHRASES;
