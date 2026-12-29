// Terrains dessines a la main : un par ile, et les ponts des navires. Huit colonnes, quatre lignes ; ton camp est a gauche.
// . sol   # obstacle   ^ hauteur   n abri   x braises   o baril   ~ mer   * glace   C canon   B borne   = passerelle
var ARENES = (function (R) {
  'use strict';

  const LETTRES = { '#': 'bloc', '^': 'hauteur', n: 'abri', x: 'piege', o: 'baril', '~': 'mer', '*': 'glace', C: 'canon', B: 'borne', '=': 'passerelle' };
  const PLANS = {
    // la Ronde
    ancres: ['...n...#', '...^....', '....n...', '..#.....'],
    tonneaux: ['..o..n..', '....o...', '..n..o..', '..#o....'],
    carillon: ['...#.n..', '..n...#.', '....#...', '.^...n..'],
    lanterne: ['..n..n..', '....#...', '..^..^..', '.~~~~~~.'],
    salines: ['..***...', '.n.**.#.', '..***...', '..#..n..'],
    semaphore: ['..n~....', '...^.~..', '..~.n...', '....~n..'],
    baratie: ['..n~~...', '...==n..', '..n==...', '...~~.n.'],
    ambrelune: ['...#..n.', '.n....#.', '..#...n.', '...n.#..'],
    sablier: ['..^..n..', '...^..#.', '..#..^..', '...n....'],
    voliere: ['..n.....', '...n.#..', '..#.n...', '....n...'],
    coques: ['.n...#..', '...n....', '..#..n..', '.....n..'],
    forge: ['..x.o...', '...#..^.', '..^..x..', '...o....'],
    marmites: ['..o.xo..', '...B.on.', '..x.B...', '..no.o..'],
    bastion: ['^.*..*..', '...n.C..', '..C.n...', '..*..*.^'],
    brumes: ['..#.#n..', '...n....', '..#..#..', '..n..#..'],
    serre: ['..n..#..', '......n.', '.n.#....', '..#..n..'],
    duel: ['...^....', '...n.^..', '..^.n...', '.~~..~~.'],
    golfe: ['..x#o...', '...x..n.', '..n.*..o', '..o#**..'],
    cratere: ['...^.n..', '..n.....', '....#^..', '..^...n.'],
    veilleurs: ['..n.#...', '...^..n.', '.n...^..', '...#.n..'],
    oeil: ['..~..~..', '...^n...', '...n^...', '..~..~..'],
    // la Mer Haute
    passe: ['..o~....', '...=..o.', '..n~....', '...=.o..'],
    miroirs: ['..#..n..', '...n.#..', '..#.n...', '..n..#..'],
    treille: ['..#.#n..', '.n....#.', '..#..n..', '...#.#..'],
    fonderie: ['..n..^..', '.^..#.n.', '.n.#..^.', '..^..n..'],
    col: ['..#..^..', '...n~...', '..~.n...', '..^..#..'],
    marche: ['...^.n..', '..n..^..', '..^..n..', '..n.^...'],
    quilles: ['..#..n..', '..^.#...', '...#.^..', '..n..#..'],
    plateau: ['..~.^...', '......n.', '.n......', '...^.~..'],
    craie: ['..o*.n..', '...**o..', '..o**...', '..n.*o..'],
    citadelle: ['..#..#..', '.n....n.', '...#....', '..n..n..'],
    gueule: ['..x.#...', '.n....x.', '..#..n..', '..x..#..'],
    balise: ['..#..n..', '...=~...', '..~=...^', '..n..#..'],
  };
  const DEPARTS = ['1,0', '1,2', '0,1', '0,3', '6,0', '6,2', '7,1', '7,3'], GENANTS = ['bloc', 'baril', 'canon', 'affut', 'mer', 'piege', 'eau'];
  /** Ce que la nature du lieu ajoute aux terrains tires au hasard : cases de mer ou de verglas. */
  const NATURES = { plage: { mares: 1 }, port: { mares: 2 }, tempete: { mares: 2 }, neige: { verglas: 4 } };

  const lire = (plan) => Object.fromEntries(plan.flatMap((ligne, y) => [...ligne].map((l, x) => [x + ',' + y, LETTRES[l]])).filter(([, type]) => type));
  /** Vrai si tout le monde peut se rejoindre a pied depuis sa place de depart, sans rien casser. */
  function relie(t) {
    const e = R.creerCombat({ joueurs: [{ id: 'zoro', niveau: 1 }], ennemis: [{ id: 'zoro', niveau: 1 }], terrain: t }), seul = { ...e, unites: [{ ...e.unites[0], mouvement: R.COLS * R.LIGNES }] }, vues = R.deplacements(seul, seul.unites[0]); return DEPARTS.every((c) => vues[c]);
  }
  /** Vrai si le terrain se joue : places de depart libres et sans danger, toutes reliees. */
  const jouable = (t) => DEPARTS.every((c) => !GENANTS.includes(t[c])) && relie(t);
  const envers = (l) => [...l].reverse().join('');
  /** Le meme lieu vu d'ailleurs : de haut en bas, d'un demi-tour, ou de l'autre camp. Les bornes ne gardent leur place qu'avec un demi-tour. */
  const vues = (plan) => { const demiTour = [...plan].reverse().map(envers); return plan.join('').includes('B') ? [demiTour] : [[...plan].reverse(), demiTour, plan.map(envers)]; };

  /** Terrain de l'ile. passages : nombre de retours, une fois sur deux le terrain est vu d'ailleurs, s'il reste jouable. */
  function pour(idIle, passages = 0) {
    const plan = PLANS[idIle]; if (!plan) return undefined;
    return (passages % 2 && vues(plan).map(lire).find(jouable)) || lire(plan);
  }
  const nature = (biome) => NATURES[biome] || {};

  // --- ponts de navires ---------------------------------------------------------------
  // Deux coques bord a bord. 1 2 : places de tes canons. 3 4 : ceux d'en face.
  const PONTS = [['..1~~3..', '...==...', '...==...', '..2~~4..'], ['...==...', '..1~~3..', '..2~~4..', '...==...'], ['...==...', '..1~~3..', '...==...', '..2~~4..'], ['..1~~3..', '...==...', '..2~~4..', '...==...']];
  const RECOINS = [[1, 1], [0, 0], [0, 2], [1, 3]], CHARGES = ['abri', 'baril', 'hauteur', 'abri'];

  /** Pont tire au hasard. canons : [les tiens, les leurs], deux au plus. barils : nombre de barils sur chaque pont. */
  function pont({ graine, canons, barils = 0 }) {
    let g = graine; const de = (n) => { const t = R.tirage(g); g = t.graine; return Math.floor(t.valeur * n); };
    const plan = PONTS[de(PONTS.length)], places = (a, b) => (de(2) ? [a, b] : [b, a]), miens = places('1', '2').slice(0, canons[0]), leurs = places('3', '4').slice(0, canons[1]);
    const base = lire(plan.map((l) => l.replace(/[1-4]/g, (c) => (miens.includes(c) || leurs.includes(c) ? 'C' : '.')))), coins = [...RECOINS], charges = [...Array(barils).fill('baril'), CHARGES[de(CHARGES.length)]];
    return charges.reduce((t, type) => { const [[x, y]] = coins.splice(de(coins.length), 1), plus = { ...t, [x + ',' + y]: type, [(R.COLS - 1 - x) + ',' + y]: type }; return jouable(plus) ? plus : t; }, base);
  }

  return { PLANS, lire, jouable, pour, nature, pont };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = ARENES;
