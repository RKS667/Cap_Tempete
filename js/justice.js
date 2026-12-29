// Le tribunal d'Enies Lobby : dix combats a la suite contre ceux qui ont servi le Gouvernement mondial, dix chefs differents a chaque essai, de plus en plus forts. Apres chaque victoire, une amelioration au choix, pour qui l'on veut.
// p.series.justice : { essais, reussies, record, cours }. cours a en plus { arts: [[cle, id]], choix: [cles proposees] } ; tant qu'il y a un choix, on ne se bat pas. Fonctions pures. Ameliorations : rokushiki.js. Mesures : recherche/81-enies-lobby.md.
var JUSTICE = (function (D, P, SERIES, ROKUSHIKI, FRUITIER, ARENES, LIEUX) {
  'use strict';

  const ILE = 'citadelle', PROPOSEES = 3;
  /** Ceux qui l'ont servi un jour. garde : ceux qui suivent un chef. */
  const AGENTS = ['smoker', 'hina', 'kaku', 'kalifa', 'blueno', 'sentomaru', 'stussy', 'ain', 'buggy', 'lucci', 'crocodile', 'moria', 'hancock', 'jinbe', 'law', 'drake', 'vergo', 'magellan', 'sommers', 'killingham', 'kuma', 'mihawk', 'doflamingo', 'sengoku', 'akainu', 'aokiji', 'kizaru', 'fujitora', 'zephyr', 'saturn', 'warcury', 'nusjuro', 'ju_peter', 'garling', 'shamrock', 'gunko', 'garp'].filter((id) => D.jouable(id));
  const DERNIERS = ['garp', 'akainu', 'sengoku', 'kizaru', 'fujitora', 'zephyr', 'saturn', 'garling'], GARDE = ['marine_sabreur', 'marine_recrue', 'tashigi', 'coby', 'helmeppo', 'spandam', 'hannyabal', 'sadie', 'domino'].filter((id) => D.jouable(id));
  /** rangs : le chef d'abord, puis ceux qui le suivent. vise, part, xp : comme au Colisee (corrida.js). ou : la zone d'Enies Lobby, et la case du chef. */
  const TOURS = [
    { nom: 'La grande porte', rangs: [1, 0, 0], vise: 0.5, part: 0.2, xp: 0.35, ou: ['ile', 22, 20], plan: ['...n....', '....n...', '........', '..n..n..'] },
    { nom: 'La place', rangs: [1, 1, 0], vise: 0.56, part: 0.25, xp: 0.4, ou: ['place', 21, 15], plan: ['........', '..#..n..', '...n.#..', '........'] },
    { nom: 'Les marches', rangs: [1, 1, 0], vise: 0.62, part: 0.3, xp: 0.45, ou: ['place', 21, 15], plan: ['...^....', '..^..#..', '.....^..', '..#.....'] },
    { nom: 'Le tribunal', rangs: [2, 1, 0], vise: 0.68, part: 0.35, xp: 0.5, ou: ['place', 28, 12], plan: ['..#..#..', '........', '...nn...', '........'] },
    { nom: 'Le toit', rangs: [2, 1, 0], vise: 0.73, part: 0.4, xp: 0.55, ou: ['toit', 20, 13], plan: ['..n.....', '....#...', '...#....', '.....n..'] },
    { nom: 'Le bord du toit', rangs: [2, 1, 1], vise: 0.78, part: 0.5, xp: 0.6, ou: ['toit', 20, 13], plan: ['..^..n..', '....x...', '...x....', '..n..^..'] },
    { nom: 'Le drapeau', rangs: [3, 1, 1], vise: 0.81, part: 0.6, xp: 0.65, ou: ['toit', 24, 15], plan: ['...#....', '..n..^..', '..^..n..', '....#...'] },
    { nom: 'Le pont', rangs: [3, 2, 1], vise: 0.86, part: 0.75, xp: 0.75, ou: ['pont', 20, 12], plan: ['..n..#..', '........', '........', '..#..n..'] },
    { nom: 'Le Buster Call', rangs: [3, 2, 1, 0], vise: 0.92, part: 1, xp: 0.9, ou: ['pont', 28, 12], plan: ['..x..n..', '...#....', '....#...', '..n..x..'] },
    { nom: 'Le bout du pont', rangs: [3, 3, 2, 1], vise: 1.04, part: 2, xp: 1.4, ou: ['pont', 34, 12], plan: ['...n....', '.^....^.', '.^....^.', '....n...'] },
  ];
  const TOTAL = TOURS.length, PREMIER = { pieces: 60, offertes: 4 }, ENSUITE = { pieces: 0, offertes: 1 }; // ce que donne le dixieme, en plus des berrys : la premiere fois, puis les autres

  const artValide = (p, c) => (a) => Array.isArray(a) && ROKUSHIKI.lire(a[0]) && c.equipe.includes(a[1]);
  const S = SERIES.creer({ cle: 'justice', ile: ILE, total: TOTAL, valide: (p, c) => Array.isArray(c.arts) && c.arts.length <= TOTAL && c.arts.every(artValide(p, c)) && Array.isArray(c.choix) && c.choix.length <= PROPOSEES && c.choix.every((k) => ROKUSHIKI.lire(k)) });
  const { lire, suivre } = S;

  function batir(p, d, niveau) {
    const sauf = [...p.equipe], dernier = d.parmi(DERNIERS.filter((id) => !sauf.includes(id))), chefs = [...TOURS.slice(0, -1).reduce((l, t) => [...l, SERIES.reunir(d, [t.rangs[0]], [...sauf, dernier, ...l], AGENTS)[0]], []), dernier];
    const gens = TOURS.map((t, k) => { const suite = t.rangs.slice(1).reduce((l, r) => [...l, SERIES.reunir(d, [r], [...sauf, ...chefs, ...l], r ? AGENTS : GARDE)[0]], []); return S.dresser(p, SERIES.monter([chefs[k], ...suite], niveau), t.vise); }); return { gens, arts: [], choix: [] };
  }
  const entrer = (p) => S.entrer(p, batir);
  /** Ce qu'il a deja appris : ses ameliorations. */
  const artsDe = (c, id) => c.arts.filter((a) => a[1] === id).map((a) => a[0]);
  function combat(p) { const { cours: c } = lire(p), x = S.combat(p, { boss: c.fait + 1 === TOTAL, terrain: ARENES.lire(TOURS[c.fait].plan) }); return { ...x, joueurs: x.joueurs.map((m) => ({ ...m, dons: [...m.dons, ...artsDe(c, m.id).map(ROKUSHIKI.don)] })) }; }
  /** Trois ameliorations, tirees d'avance : recommencer le meme combat propose les memes. */
  function proposer(c) { const libres = ROKUSHIKI.CLES.filter((k) => c.equipe.some((id) => !artsDe(c, id).includes(k))); return SERIES.des(FRUITIER.melanger(`${c.graine}|art${c.fait}`) % 1e9).melanger(ROKUSHIKI.CLES).filter((k) => libres.includes(k)).slice(0, PROPOSEES); }
  /** Un combat gagne. Renvoie ce que dit SERIES, plus { pieces, offertes, premiere } au dernier. */
  function gagner(p0, r) {
    const { cours: c, reussies } = lire(p0), t = TOURS[c.fait], x = S.gagner(p0, r, t); if (!x.fini) return { ...x, p: suivre(x.p, { choix: proposer(lire(x.p).cours) }) };
    const prix = reussies ? ENSUITE : PREMIER; return { ...x, p: P.gagnerPieces(P.offrir(x.p, prix.offertes), prix.pieces), ...prix, premiere: !reussies };
  }
  /** Donne l'amelioration k a celui-la. La meme partie si ce n'est pas possible. */
  function prendre(p, cle, id) { const { cours: c } = lire(p); if (!c || !c.choix.includes(cle) || !c.equipe.includes(id) || artsDe(c, id).includes(cle)) return p; return suivre(p, { arts: [...c.arts, [cle, id]], choix: [] }); }
  /** Le lieu du combat k, pret pour ARENE3D. */
  const lieu = (k) => LIEUX.meubler(ILE, ...TOURS[k].ou);

  return { CLE: S.CLE, ILE, TOURS, TOTAL, PREMIER, ENSUITE, AGENTS, lire, garder: S.garder, suivre, ouvert: S.ouvert, entrer, artsDe, proposer, ennemis: S.ennemis, combat, engager: S.engager, reprendre: S.reprendre, perdre: S.perdre, gagner, prendre, lieu };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof SERIES !== 'undefined' ? SERIES : require('./series.js'), typeof ROKUSHIKI !== 'undefined' ? ROKUSHIKI : require('./rokushiki.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'));
if (typeof module !== 'undefined') module.exports = JUSTICE;
