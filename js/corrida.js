// Le tournoi du Colisee Corrida, a Dressrosa : six combats a la suite contre des gens tires au sort. D'abord le bloc, ou tout le monde se bat a la fois ; puis un tableau a trente-deux, des seiziemes a la finale. Une defaite, et l'on est elimine.
// p.series.corrida : { essais, reussies, record, coffres, cours }. La premiere victoire donne le fruit d'Ace, comme dans l'histoire ; les trois suivantes, un coffre ; apres, des berrys. cours a en plus { place, tableau } : la case du joueur, et les trente-deux chefs. Fonctions pures. Ecran : tableau_corrida.js ; lieu : arene_corrida.js. Mesures : recherche/80-colisee-corrida.md.
var CORRIDA = (function (D, P, SERIES, FRUITIER, COFFRES, TAVERNE, ARENES) {
  'use strict';

  const ILE = 'marche', CASES = 32, COFFRES_MAX = 3, VOISINS = ['imu']; // VOISINS : ceux qui ne s'inscriraient jamais ; personne ne doit voir son visage
  /** rangs : ceux d'en face, le chef d'abord, de 0, une recrue, a 4, un Souverain ; suite : la seconde vague du bloc. vise : le danger voulu ; part : les berrys, en navires ; xp : la part d'experience. */
  const TOURS = [
    { nom: 'Le bloc', court: 'Bloc', rangs: [1, 1, 0, 0], suite: [1, 1, 0], vise: 0.45, part: 0.3, xp: 0.5, plan: ['..n.....', '....n...', '...n....', '.....n..'], texte: 'Tout le monde se bat en même temps. Seuls les derniers debout entrent dans le tableau.' },
    { nom: 'Seizième de finale', court: '16e', rangs: [2, 1, 1], vise: 0.67, part: 0.4, xp: 0.55, plan: ['...n....', '.....#..', '..#.....', '....n...'], texte: 'Le sable est encore chaud du bloc d\'avant. Les poissons de combat tournent dans l\'eau.' },
    { nom: 'Huitième de finale', court: '8e', rangs: [2, 2, 1, 1], vise: 0.73, part: 0.6, xp: 0.65, plan: ['..n..#..', '...^....', '....^...', '..#..n..'], texte: 'Les paris montent. Quelqu\'un a mis sa maison sur toi, et il ne l\'a pas dit à sa femme.' },
    { nom: 'Quart de finale', court: 'Quart', rangs: [3, 2, 1, 1], vise: 0.71, part: 0.9, xp: 0.8, plan: ['.n..#...', '...n..#.', '.#..n...', '...#..n.'], texte: 'Huit équipes. Le public tape des pieds, et la poussière tombe du plafond.' },
    { nom: 'Demi-finale', court: 'Demie', rangs: [3, 3, 2, 1], vise: 0.73, part: 1.4, xp: 1, plan: ['..^..n..', '.n...^..', '..^...n.', '..n..^..'], texte: 'On a vidé la moitié des vestiaires. Dans l\'autre moitié, on entend respirer.' },
    { nom: 'Finale', court: 'Finale', rangs: [4, 3, 2, 2], vise: 0.8, part: 3, xp: 1.6, plan: ['...n....', '.#....#.', '.#....#.', '....n...'], texte: 'Toute l\'île est là. Sur son socle, dans le petit coffre de verre, quelque chose brûle sans se consumer.' },
  ];
  const TOTAL = TOURS.length, CHANCES = { souverain: 0.1, legende: 0.2, elite: 0.7 }, BOURSE = 9, DOUBLE = { elite: 3, legende: 5, souverain: 9 }; // en navires. BOURSE : la victoire quand il n'y a plus de coffre. DOUBLE : quelqu'un du coffre deja a bord ; aucun donjon ne donne de pieces d'evolution

  const S = SERIES.creer({ cle: 'corrida', ile: ILE, total: TOTAL, divin: 1.1, plus: (s) => ({ coffres: SERIES.entier(s.coffres, COFFRES_MAX) ? s.coffres : 0 }), valide: (p, c) => SERIES.entier(c.place, CASES - 1) && SERIES.gensValides(c.suite) && Array.isArray(c.tableau) && c.tableau.length === CASES && c.tableau.every((id, i) => (i === c.place ? id === null : Object.hasOwn(D.PERSOS, id))) });
  const { lire, garder, ouvert } = S;

  // --- le tableau ------------------------------------------------------------------------------
  /** La moitie d'en face, au tour r : [la premiere case, combien]. r : 0 pour les seiziemes. */
  const enFace = (place, r) => [((place >> r) ^ 1) << r, 1 << r];
  /** Les trente-deux chefs. L'adversaire de chaque tour sort de sa moitie du tableau ; les autres y sont moins forts que lui. */
  function dessiner(d, place, chefs, autres) {
    const t = Array(CASES).fill(null); let reste = autres;
    chefs.forEach((id, r) => { const [de, n] = enFace(place, r), l = d.melanger([id, ...reste.slice(0, n - 1)]); reste = reste.slice(n - 1); l.forEach((x, i) => { t[de + i] = x; }); }); return t;
  }
  function batir(p, d, niveau) {
    const place = Math.floor(d.tirer() * CASES), sauf = [...p.equipe, ...VOISINS], chefs = TOURS.slice(1).reduce((l, t) => [...l, SERIES.reunir(d, [t.rangs[0]], [...sauf, ...l])[0]], []), autres = SERIES.reunir(d, [...Array(10).fill(1), ...Array(11).fill(2), ...Array(5).fill(3)], [...sauf, ...chefs]).sort((a, b) => SERIES.cran(a) - SERIES.cran(b));
    const pris = [...sauf, ...chefs, ...autres], dresse = (ids, t) => S.dresser(p, SERIES.monter(ids, niveau), t.vise), groupe = (t, k) => { const ids = k ? [chefs[k - 1], ...SERIES.reunir(d, t.rangs.slice(1), pris)] : SERIES.reunir(d, t.rangs, pris); return dresse(ids, t); };
    const gens = TOURS.map(groupe), suite = dresse(SERIES.reunir(d, TOURS[0].suite, [...pris, ...gens[0].map((m) => m.id)]), TOURS[0]); return { place, tableau: dessiner(d, place, chefs, autres), gens, suite };
  }
  const entrer = (p) => S.entrer(p, batir);
  /** Qui passe, entre deux cases du tableau : le joueur tant qu'il est la, son adversaire du jour, ou le plus fort, avec un peu de hasard. */
  function vainqueur(c, a, b) { const promis = c.gens.slice(1).map((l) => l[0].id), poids = (i) => (i === c.place ? 1e6 : promis.includes(c.tableau[i]) ? 1e4 : SERIES.cran(c.tableau[i]) * 10 + FRUITIER.melanger(`${c.graine}|${i}`) % 14); return poids(a) >= poids(b) ? a : b; }
  /** Les tours du tableau : six listes de cases, de trente-deux a une. null : on ne sait pas encore. Le bloc gagne, on est dans le tableau ; chaque tour gagne en revele un de plus. */
  function tours(c) {
    const l = [Array.from({ length: CASES }, (_, i) => i)]; for (let r = 1; r < TOTAL; r++) { const avant = l[r - 1]; l.push(Array.from({ length: avant.length / 2 }, (_, i) => (r < c.fait && avant[2 * i] !== null ? vainqueur(c, avant[2 * i], avant[2 * i + 1]) : null))); } return l;
  }

  // --- les combats --------------------------------------------------------------------------------
  const combat = (p) => { const { cours } = lire(p), k = cours.fait; return S.combat(p, { vagues: k ? [] : [cours.suite.map(SERIES.relire)], boss: k + 1 === TOTAL, terrain: ARENES.lire(TOURS[k].plan) }); };
  /** Ce que donnera la prochaine victoire : { genre: 'fruit' | 'coffre' | 'ecus', cle, n }. Le fruit d'Ace est unique : si un coffre d'ile l'a deja donne, c'en est un autre. */
  function lot(p) {
    const { reussies, coffres } = lire(p); if (!reussies) { const libres = FRUITIER.CLES.filter((c) => !FRUITIER.trouves(p).includes(c)), cle = libres.includes('mera') ? 'mera' : libres.sort((a, b) => S.graineDe(p, a) - S.graineDe(p, b))[0]; if (cle) return { genre: 'fruit', cle }; }
    return coffres < COFFRES_MAX ? { genre: 'coffre', n: coffres + 1 } : { genre: 'ecus' };
  }
  /** Ouvre le coffre n : toujours le meme pour une partie, meme recopiee. Renvoie { p, tirage }. */
  function ouvrirCoffre(p, n) {
    const u = (S.graineDe(p, `coffre${n}`) % 1e6) / 1e6, rarete = u < CHANCES.souverain ? 'souverain' : u < CHANCES.souverain + CHANCES.legende ? 'legende' : 'elite', id = COFFRES.quelquun(p, rarete, { graine: S.graineDe(p, 'qui'), n, rang: 0 }), r = P.accueillir(p, id, TAVERNE.niveauDe(p)), { forme, niveau } = P.membre(r.p, id), commun = { id, rarete, forme, niveau, neuf: r.neuf, eveil: r.eveil, pieces: 0, chance: CHANCES[rarete] }; if (r.neuf) return { p: r.p, tirage: commun };
    const v = P.trouver({ ...r.p, pieces: p.pieces }, { ecus: SERIES.enNavires(P.niveauMoyen(p), DOUBLE[rarete]), planches: 0 }).partie; return { p: v, tirage: { ...commun, ecus: v.ecus - p.ecus } };
  }
  /** Un combat gagne. Au sixieme, le lot. Renvoie ce que dit SERIES, plus { lot, tirage }. */
  function gagner(p0, r) {
    const k = lire(p0).cours.fait, prix = k + 1 === TOTAL ? lot(p0) : null, x = S.gagner(p0, r, { ...TOURS[k], part: prix && prix.genre === 'ecus' ? BOURSE : TOURS[k].part }); if (!prix) return { ...x, lot: null, tirage: null };
    if (prix.genre === 'fruit') return { ...x, p: FRUITIER.trouver(x.p, prix.cle), lot: prix, tirage: null }; if (prix.genre === 'ecus') return { ...x, lot: prix, tirage: null };
    const c = ouvrirCoffre(garder(x.p, { coffres: prix.n }), prix.n); return { ...x, p: c.p, lot: prix, tirage: c.tirage };
  }

  return { CLE: S.CLE, ILE, CASES, TOURS, TOTAL, COFFRES_MAX, CHANCES, lire, garder, ouvert, entrer, enFace, tours, vainqueur, ennemis: S.ennemis, combat, engager: S.engager, reprendre: S.reprendre, perdre: S.perdre, lot, ouvrirCoffre, gagner };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof SERIES !== 'undefined' ? SERIES : require('./series.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof COFFRES !== 'undefined' ? COFFRES : require('./coffres.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'));
if (typeof module !== 'undefined') module.exports = CORRIDA;
