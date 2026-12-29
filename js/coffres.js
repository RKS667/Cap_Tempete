// Les coffres de fin de saison du classe. Le Colisee de Dressrosa met un fruit du demon dans le sien : ici aussi, tout en haut. Fonctions pures.
// Un coffre s'ouvre une fois par saison, au rang ou l'on finit. Ses chances sont celles que l'utilisateur a fixees le 27/12/2026 ; elles sont affichees dans le jeu, telles quelles.
var COFFRES = (function (D, R, P, TAVERNE, FRUITIER, NAVIRE, DIVINS) {
  'use strict';

  /**
   * Un par rang, dans l'ordre de CLASSE.RANGS. souverain, fruit, legende : les chances du gros lot ; sinon, des berrys ou des pieces d'evolution, a pile ou face.
   * offertes, planches : toujours dedans, quel que soit le lot.
   */
  const LISTE = [
    { cle: 'mousse', legende: 0.03, ecus: 2000, pieces: 50, offertes: 1, planches: 15 },
    { cle: 'pirate', legende: 0.07, ecus: 4500, pieces: 90, offertes: 2, planches: 25 },
    { cle: 'supernova', legende: 0.12, ecus: 8000, pieces: 150, offertes: 3, planches: 35 },
    { cle: 'corsaire', legende: 0.2, ecus: 14000, pieces: 240, offertes: 4, planches: 50 },
    { cle: 'commandant', souverain: 0.05, legende: 0.25, ecus: 22000, pieces: 360, offertes: 6, planches: 70 },
    { cle: 'empereur', souverain: 0.1, legende: 0.3, ecus: 35000, pieces: 550, offertes: 8, planches: 100 },
    { cle: 'roi', souverain: 1 / 6, fruit: 1 / 6, ecus: 60000, pieces: 900, offertes: 12, planches: 150 },
  ];
  const LOTS = ['souverain', 'fruit', 'legende'], NOMS = { souverain: 'un Souverain', fruit: 'un fruit du démon', legende: 'un Légendaire' };
  /** Les chances d'un coffre, pour les montrer : [{ cle, nom, part }]. Le Roi des pirates a une seule ligne : un Souverain ou un fruit, une chance sur trois. */
  function chances(rang) {
    const c = LISTE[rang]; if (c.fruit) return [{ cle: 'fruit', nom: 'un Souverain ou un fruit du démon', part: c.souverain + c.fruit }];
    return LOTS.filter((l) => c[l]).map((l) => ({ cle: l, nom: NOMS[l], part: c[l] }));
  }
  /** Ce que ce rang ajoute aux couleurs du navire : [[genre, cle]]. */
  const livrees = (rang) => Object.entries(NAVIRE.LIVREES).flatMap(([genre, table]) => Object.entries(table).filter(([, o]) => o.rang === LISTE[rang].cle).map(([cle]) => [genre, cle]));

  /** Un nombre de 0 a 1, toujours le meme pour ce coffre : rouvrir la page ne le retire pas au sort. */
  const hasard = (coffre, quoi) => FRUITIER.melanger(`${coffre.graine}|coffre|${coffre.n}|${coffre.rang}|${quoi}`) / 4294967296;
  /** Le premier d'une liste, dans un ordre propre a ce coffre : ajouter ou retirer quelqu'un d'autre ne change pas qui sort. poids : a 1/3, on sort trois fois moins souvent. */
  const parmi = (coffre, l, poids = () => 1) => l.map((cle) => [-Math.log(1 - hasard(coffre, cle)) / poids(cle), cle]).sort((a, b) => a[0] - b[0])[0][1];
  /** Quelqu'un de cette rarete, d'abord parmi ceux qu'on n'a pas. */
  function quelquun(p, rarete, coffre) { const tous = D.JOUABLES.filter((id) => D.PERSOS[id].rarete === rarete), neufs = tous.filter((id) => !P.possede(p, id)); return parmi(coffre, neufs.length ? neufs : tous, DIVINS.poids); }

  /** Le gros lot : { genre: 'perso' | 'fruit' | 'ecus' | 'pieces', ... } et la partie qui le recoit. */
  function lot(p, coffre) {
    const c = LISTE[coffre.rang], u = hasard(coffre, 'lot'), v = hasard(coffre, 'qui'); let reste = u, sorte = null; for (const l of LOTS) { if (!sorte && c[l]) { reste -= c[l]; if (reste < 0) sorte = l; } }
    const fruits = FRUITIER.CLES.filter((cle) => !FRUITIER.trouves(p).includes(cle)); if (sorte === 'fruit' && !fruits.length) sorte = 'souverain'; // les dix fruits sont deja trouves : il n'y en a qu'un de chaque
    if (sorte === 'fruit') { const cle = parmi(coffre, fruits); return { p: FRUITIER.trouver(p, cle), lot: { genre: 'fruit', cle } }; }
    if (sorte) { const id = quelquun(p, sorte, coffre), niveau = TAVERNE.niveauDe(p), r = P.accueillir(p, id, niveau); return { p: r.p, lot: { genre: 'perso', id, rarete: sorte, niveau: P.membre(r.p, id).niveau, neuf: r.neuf, eveil: r.eveil, pieces: r.pieces } }; }
    return v < 0.5 ? { p: P.trouver(p, { ecus: c.ecus }).partie, lot: { genre: 'ecus', n: c.ecus } } : { p: P.gagnerPieces(p, c.pieces), lot: { genre: 'pieces', n: c.pieces } };
  }
  /** Ouvre un coffre. coffre : { n, rang, graine }. Rend { p, lot, plus: { offertes, planches }, livrees }. */
  function ouvrir(p, coffre) {
    const c = LISTE[coffre.rang], r = lot(p, coffre), q = P.offrir(P.trouver(r.p, { planches: c.planches }).partie, c.offertes);
    return { p: q, lot: r.lot, plus: { offertes: c.offertes, planches: c.planches }, livrees: livrees(coffre.rang) };
  }

  return { LISTE, chances, livrees, ouvrir, quelquun };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'));
if (typeof module !== 'undefined') module.exports = COFFRES;
