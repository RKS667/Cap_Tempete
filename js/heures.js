// L'heure, la lumiere et le ciel de chaque lieu. Aucune ile n'a l'air d'une autre, et la journee avance avec son histoire. Ne change rien aux regles : seulement ce qu'on voit.
// Les tables sont dans js/heures/, une par mer. Par ile : `tout`, puis ce que chaque zone change. Champs d'une heure :
//   soleil [couleur, force, d'ou il vient : droite, haut, devant] ; ciel [lumiere du haut, du bas, force] ; brume [couleur, debut, fin, en cases] ; bord : le lisere des personnages ; air [couleur, genre, combien] ; eau [creux, corps, crete, ecume]
//   voute [4 couleurs, du haut du ciel a l'horizon] ; horizon : le tableau du fond (js/hd/horizons3d.js), null si l'on ne voit pas le ciel ; image : { ombre, clair, couleur, lueur, rais }, le tirage final (js/hd/image.js)
var HEURES = (function (EST, ROUTE, NOUVEAU, ESCALES, APRES, AMERS) {
  'use strict';

  const TABLE = { ...EST, ...ROUTE, ...NOUVEAU, ...ESCALES };
  // La lumiere qui bouge au sol. feuilles : des taches de soleil entre les feuilles ; ondes : la lumiere qui danse, sous la mer ou au bord des canaux ; nuages : la force de leur ombre, 0 quand le ciel est bouche.
  const SOLEIL_AU_SOL = {
    ancres: { tout: { feuilles: 0.3 }, corniche: { feuilles: 0.8 } }, carillon: { tout: { feuilles: 0.4 }, pente: { feuilles: 0.3 } }, semaphore: { tout: { feuilles: 0.4 }, parc: { feuilles: 0 } }, lanterne: { digue: { nuages: 0 } }, cratere: { tout: { feuilles: 0.85 } }, coques: { foret: { feuilles: 0.6 } },
    salines: { bighorn: { feuilles: 0.3 }, pente: { nuages: 0.1 } }, voliere: { foret_ciel: { feuilles: 0.85 }, shandora: { nuages: 0.12 }, sommet: { nuages: 0 } }, serre: { tout: { ondes: 0.16 }, gare: { ondes: 0, nuages: 0 } }, citadelle: { pont: { nuages: 0.1 } }, brumes: { cimetiere: { feuilles: 0.4 }, jardin: { feuilles: 0.35 } },
    ambrelune: { tout: { feuilles: 0.6 }, sans_loi: { feuilles: 0.4 }, parc: { feuilles: 0.35 }, parvis: { feuilles: 0.2 } }, treille: { tout: { feuilles: 0.8 }, village: { feuilles: 0.45 }, arene: { feuilles: 0 }, cour: { feuilles: 0.2 } }, gueule: { tout: { nuages: 0 } }, bastion: { remparts: { nuages: 0 } },
    miroirs: { tout: { ondes: 0.85 }, palais: { ondes: 0.7 }, foret: { ondes: 0.75, feuilles: 0.4 } }, golfe: { tout: { nuages: 0 } }, marche: { acacia: { feuilles: 0.25 }, plateau: { nuages: 0.12 } }, plateau: { tout: { feuilles: 0.4 }, baleine: { feuilles: 0.95 }, tete: { feuilles: 0 } }, fonderie: { foret: { feuilles: 0.85 } },
    quilles: { tout: { feuilles: 0.3 }, okobore: { feuilles: 0, nuages: 0.1 }, oden: { feuilles: 0 }, udon: { feuilles: 0 }, fleurs: { feuilles: 0.45 }, tokage: { feuilles: 0, nuages: 0 } }, forge: { toit: { nuages: 0 } }, col: { village: { feuilles: 0.7 }, racine: { feuilles: 0.4 } }, veilleurs: { tout: { nuages: 0.1 } },
  };
  // Combien on ouvre l'oeil dans un lieu : 1, comme partout. Mesure sur des photos du milieu de chaque lieu : la nuit doit rester la nuit, et midi eblouir.
  const POSES = {
    ancres: { village: 1.75, corniche: 1.74, vigie: 1.35 }, carillon: { ile: 1.64, village: 1.54, pente: 1.75, jardin: 1.3 }, lanterne: { ile: 1.48, place: 1.22, digue: 1.18 }, tonneaux: { ville: 1.61, ile: 1.38, toit: 1.39 }, semaphore: { bourg: 1.59, ile: 1.33, parc: 1.19, gosa: 0.94 }, cratere: { ile: 1.52, camps: 1.56, gateau: 0.89 }, coques: { ile: 1.46, cote: 0.87, foret: 1.75 }, treille: { ile: 1.3, cour: 1.27, arene: 1.1, village: 1.12 }, voliere: { foret_ciel: 1.65, shandora: 1.29, sommet: 0.91 }, bastion: { ile: 0.84, place: 1.1 }, miroirs: { ile: 0.74, corail: 0.79, foret: 0.77, palais: 0.78, place: 0.86 }, marche: { ile: 1.08, acacia: 1.42, corrida: 0.84, plateau: 1.19, port: 1.42 }, golfe: { ile: 1.34, couloirs: 1.75, cour: 0.76, lac: 0.79, prod: 1.09 }, baratie: { ile: 1.41, ailerons: 1.67 }, veilleurs: { ile: 1.15, bourg: 1.4 }, marmites: { bourg: 1.48 }, duel: { ile: 1.44 }, forge: { ile: 1.38, etage: 1.75, fete: 1.59, toit: 1.75 }, gueule: { cramoisi: 1.41, brasier: 1.35, glace: 0.74, ile: 0.87 }, ambrelune: { parc: 0.81 }, balise: { ferraille: 1.75, labo: 0.79, ville: 0.85 }, brumes: { aube: 1.22, cimetiere: 1.37, ile: 1.14, jardin: 1.2, manoir: 1.59 }, citadelle: { place: 0.84, toit: 0.82, pont: 0.91 }, col: { aurust: 1.75, racine: 0.62 }, fonderie: { foret: 1.33, miroir: 0.67, toit: 0.91, ville: 0.92 }, plateau: { baleine: 0.85, mokomo: 1.14, tete: 1.42 }, quilles: { fleurs: 0.94, oden: 1.75, tokage: 0.85, udon: 1.55 }, sablier: { alubarna: 1.55, erumalu: 0.82, tombeau: 1.43 }, salines: { bighorn: 0.85, chateau: 0.88, ile: 0.93, pente: 0.66, paroi: 1.47 }, serre: { cap: 0.94, dock: 0.87, ferraille: 1.54, gare: 0.74 },
  };
  /** La meme mesure, une fois que l'histoire du lieu a tourne. */
  /** La meme mesure, une fois que l'histoire du lieu a tourne. */
  /** La meme mesure, une fois que l'histoire du lieu a tourne. */
  const POSES_APRES = {
    ambrelune: { parc: 0.61, racines: 0.75 }, balise: { ferraille: 1.27, labo: 0.69, ville: 0.63 }, bastion: { place: 1.22 }, brumes: { aube: 1.71, cimetiere: 1.75, ile: 1.75, jardin: 1.59, manoir: 1.72 }, citadelle: { place: 0.64, toit: 0.87 }, col: { aurust: 1.75, racine: 0.83, village: 1.28 }, coques: { foret: 1.75 }, cratere: { gateau: 0.82 }, fonderie: { foret: 1.25, miroir: 0.65, toit: 0.94, ville: 0.74 }, forge: { etage: 1.63, fete: 1.75, toit: 1.24 }, golfe: { couloirs: 1.27, cour: 0.86, lac: 0.8, prod: 0.8 }, marche: { acacia: 1.1, corrida: 0.67, plateau: 1.07, port: 0.93 }, miroirs: { corail: 1.46, foret: 0.64, palais: 1.5, place: 0.88 }, plateau: { mokomo: 1.32, tete: 1.37 }, quilles: { fleurs: 1.43, oden: 1.25, okobore: 1.08, tokage: 0.5, udon: 1.46 }, sablier: { erumalu: 0.79, ile: 0.9, rainbase: 1.09, tombeau: 0.94, yuba: 0.79 }, salines: { bighorn: 1.09, chateau: 1.13, ile: 0.94, paroi: 1.75, pente: 0.82 }, serre: { dock: 0.71, ferraille: 0.85, gare: 1.06 }, treille: { village: 1.09 }, voliere: { shandora: 1.16, sommet: 0.66 },
  };
  const meler = (a, b) => (a && b ? { ...a, ...b } : b || a);
  /** L'horizon d'une zone : celui de l'ile, retouche. null : la zone n'en a pas. */
  const horizonDe = (tout, ici, amers) => (ici === null ? null : { ...tout, ...ici, ...(ici && tout ? { astre: meler(tout.astre, ici.astre) } : {}), ...(amers && amers.length ? { amers } : {}) });
  const amersDe = (ile, zone) => { const t = AMERS[ile] || {}; return t[zone] || t.tout; };
  /** Combien de rangees de terre on garde au nord d'un lieu : moins, et l'horizon se decouvre. Sinon, toute la marge (js/hd/sols.js). */
  const NORD = { ancres: { village: 5, corniche: 5 }, salines: { bighorn: 4, pente: 4, paroi: 4 }, sablier: { erumalu: 2, yuba: 2, rainbase: 2, alubarna: 2 } };
  /** Les eaux ou nul voilier ne passe : la mer blanche, le Triangle de Florian, la Calm Belt, le tour d'Enies Lobby, les pieds de Zunesha, Wano et son enceinte. */
  const DESERTES = new Set(['voliere', 'brumes', 'treille', 'gueule', 'citadelle', 'plateau', 'quilles', 'forge', 'veilleurs', 'marmites', 'miroirs']), auLarge = (ile, h) => (h && DESERTES.has(ile) ? { ...h, desert: true } : h);
  /** L'heure d'une zone, ou null : elle garde alors la lumiere de son climat. */
  function de(ile, zone) {
    const t = TABLE[ile], sol = SOLEIL_AU_SOL[ile] || {}; if (!t) return null; const ici = t[zone] || {};
    return { ...t.tout, ...ici, ...((NORD[ile] || {})[zone] ? { nord: NORD[ile][zone] } : {}), horizon: auLarge(ile, horizonDe(t.tout.horizon, ici.horizon, amersDe(ile, zone))), image: { ...t.tout.image, ...sol.tout, ...ici.image, ...sol[zone], expose: (POSES[ile] || {})[zone] || 1 } };
  }
  const MATIERES = ['ciel', 'brume', 'bord', 'eau', 'voute', 'air'], RENFORT = { de: 2.35, plus: 0.8 }; // RENFORT : les anciennes lumieres, plus faibles, ramenees a la force de celles d'ici
  /** Un horizon sans ses brumes a lui : elles suivront la voute neuve. */
  const sansBrume = ({ brume, vers, ...reste }) => reste;
  /** Le soleil d'apres reste du cote de celui d'avant : l'autre est a ce qu'on voit au loin. */
  const tourner = (ciel, h) => { const a = ciel.horizon.astre; if (!a || !h || !h.astre || h.astre.x === undefined) return ciel; const x = h.astre.x < 0.5 ? Math.min(a.x, 1 - a.x) : Math.max(a.x, 1 - a.x); return { ...ciel, horizon: { ...ciel.horizon, astre: { ...a, x: Math.round(x * 100) / 100 } } }; };
  /** L'heure d'un lieu dont l'histoire a tourne : celle d'avant, avec les couleurs de son eclaircie et le ciel de js/heures/apres.js. */
  function apres(ile, zone, z) {
    const avant = de(ile, zone), [nom, plus] = [].concat((APRES.LIEUX[ile] || {})[zone] || []); if (!nom) return avant; const ciel = tourner(APRES.CIELS[nom], avant.horizon), a = z.teintes || {}, b = z.eclaircie.lieu.teintes || {}, neuf = Object.fromEntries(MATIERES.filter((k) => b[k] && JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => [k, b[k]]));
    const change = JSON.stringify(a.soleil) !== JSON.stringify(b.soleil) && b.soleil, [, , vers] = avant.soleil, cote = ciel.horizon.astre ? Math.sign(ciel.horizon.astre.x - 0.5) : Math.sign(vers[0]), soleil = change ? [b.soleil[0], Math.min(3.8, RENFORT.de + (b.soleil[1] - 1.5) * RENFORT.plus), [Math.abs(vers[0]) * cote, vers[1], vers[2]]] : avant.soleil;
    const sol = SOLEIL_AU_SOL[ile] || {}, { feuilles, ondes } = avant.image, h = avant.horizon && { ...(neuf.voute ? { ...sansBrume(avant.horizon), lueur: neuf.voute[3] } : avant.horizon), ...ciel.horizon };
    return { ...avant, ...neuf, ...plus, soleil, horizon: h, image: { ...(ciel.image ? { ...ciel.image, ...(feuilles || (sol.tout || {}).feuilles ? { feuilles: feuilles || sol.tout.feuilles } : {}), ...(ondes ? { ondes } : {}) } : avant.image), expose: (POSES_APRES[ile] || {})[zone] || 1 } };
  }
  /** Donne son heure a chaque lieu en plein air, avant et apres son histoire. Les pieces et les grottes gardent la leur. */
  const donner = (ile, zones) => (TABLE[ile] ? Object.fromEntries(Object.entries(zones).map(([k, z]) => [k, z.interieur ? z : { ...z, heure: de(ile, k), ...(z.eclaircie ? { eclaircie: { ...z.eclaircie, lieu: { ...z.eclaircie.lieu, heure: apres(ile, k, z) } } } : {}) }])) : zones);
  return { TABLE, SOLEIL_AU_SOL, POSES, POSES_APRES, APRES, de, donner };
})(typeof HEURES_EAST_BLUE !== 'undefined' ? HEURES_EAST_BLUE : require('./heures/east_blue.js'), typeof HEURES_GRAND_LINE !== 'undefined' ? HEURES_GRAND_LINE : require('./heures/grand_line.js'),
  typeof HEURES_NOUVEAU_MONDE !== 'undefined' ? HEURES_NOUVEAU_MONDE : require('./heures/nouveau_monde.js'), typeof HEURES_ESCALES !== 'undefined' ? HEURES_ESCALES : require('./heures/escales.js'), typeof HEURES_APRES !== 'undefined' ? HEURES_APRES : require('./heures/apres.js'), typeof HEURES_AMERS !== 'undefined' ? HEURES_AMERS : require('./heures/amers.js'));
if (typeof module !== 'undefined') module.exports = HEURES;
