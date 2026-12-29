// Les epreuves de Skypiea : les quatre salles des pretres, dans l'ordre qu'on veut, puis Ener. Chaque salle change une regle du combat. Les pretres sont partis ; Ener a rempli leurs salles de gens qui leur ressemblent : l'homme-marais au marais, l'homme aux fils parmi les cordes.
// p.series.ordalies : { essais, reussies, record, vues: [salles deja reussies un jour], cours }. cours a en plus { ordre: [salles prises], porte: celle ou l'on va, ou null }. Fonctions pures. Mesures : recherche/83-ordalies.md.
var ORDALIES = (function (D, P, SERIES, ARENES, LIEUX) {
  'use strict';

  const ILE = 'voliere', DIEU = 4; // DIEU : la derniere salle, celle d'Ener
  /** Les salles. regle : ce qu'elle change, en une phrase ; combat : la meme chose, pour regles.js ; pas : cases de deplacement en moins ; chefs : qui la tient, l'un d'eux tire au sort ; les soldats divins le suivent ; juste : ce qui remet la salle au meme danger que les autres, sa regle comprise. */
  const SALLES = [
    { cle: 'boules', juste: 1.35, nom: 'L\'épreuve des boules', de: 'Satori', regle: 'Des boules explosives partout. Un coup dessus, et tout saute.', chefs: ['buggy', 'mr5', 'foxy', 'bege'], ou: ['foret_ciel', 22, 14], plan: ['..o..o..', '...o..o.', '.o..o...', '..o..o..'], combat: {} },
    { cle: 'marais', juste: 0.9, nom: 'L\'épreuve du marais', de: 'Gedatsu', regle: 'Le marais aspire ton équipe : dès la manche 3, elle perd des PV à chaque tour.', chefs: ['caribou', 'caesar', 'crocodile'], ou: ['foret_ciel', 26, 16], plan: ['..~..n..', '....~...', '...~....', '..n..~..'], combat: { orage: { des: 3, part: 0.025, camp: 'joueur', cause: 'Marais', dit: 'Le marais aspire ton équipe' } } },
    { cle: 'cordes', juste: 1.08, nom: 'L\'épreuve des cordes', de: 'Shura', regle: 'Des cordes invisibles : une case de déplacement en moins pour ton équipe.', chefs: ['doflamingo', 'black_maria'], ou: ['foret_ciel', 18, 12], plan: ['..x..#..', '....x...', '...x....', '..#..x..'], combat: {}, pas: 1 },
    { cle: 'fer', juste: 0.86, nom: 'L\'épreuve du fer', de: 'Ohm', regle: 'Des barbelés partout : s\'arrêter dessus blesse.', chefs: ['mr1', 'kid', 'john'], ou: ['shandora', 21, 11], plan: ['..x.x...', '...x.x..', '..x.x...', '...x.x..'], combat: {} },
    { cle: 'dieu', juste: 0.9, nom: 'L\'épreuve de Dieu', de: 'Ener', regle: 'La foudre cherche ton équipe dès la manche 2. Ne traîne pas.', chefs: ['eneru'], suite: 3, ou: ['sommet', 17, 12], plan: ['...^....', '..n..#..', '..#..n..', '....^...'], combat: { orage: { des: 2, part: 0.02, camp: 'joueur', cause: 'Foudre', dit: 'La foudre cherche ton équipe' } } },
  ];
  const SOLDATS = [['hache', 'Soldat divin'], ['arbalete', 'Archer divin'], ['hache', 'Soldat divin']], SUITE = 2, CORPS = { coriace: 1.9, hargne: 1.1 }; // CORPS : ce que le chef a de plus que ses soldats ; surtout des PV, sinon il met K.O. quelqu'un a chaque tour
  const TOTAL = SALLES.length, TOURS = [{ vise: 0.6, part: 0.5, xp: 0.6 }, { vise: 0.64, part: 0.7, xp: 0.7 }, { vise: 0.68, part: 0.9, xp: 0.8 }, { vise: 0.72, part: 1.2, xp: 0.95 }, { vise: 0.78, part: 2.6, xp: 1.4 }]; // selon l'ordre ou on les prend : la quatrieme est toujours plus dure que la premiere
  const PREMIER = { pieces: 50, offertes: 3 }, ENSUITE = { pieces: 0, offertes: 0 }, SALLE_NEUVE = 1; // SALLE_NEUVE : les tournees que donne une salle, la premiere fois

  const salle = (c) => (c.fait === DIEU ? DIEU : c.porte), numero = (n) => SERIES.entier(n, DIEU - 1);
  const S = SERIES.creer({ cle: 'ordalies', ile: ILE, total: TOTAL, plus: (s) => ({ vues: Array.isArray(s.vues) ? [...new Set(s.vues)].filter((n) => SERIES.entier(n, DIEU)) : [] }), valide: (p, c) => Array.isArray(c.ordre) && [0, 1].includes(Math.min(c.fait, DIEU) - c.ordre.length) && c.ordre.every(numero) && new Set(c.ordre).size === c.ordre.length && (c.porte === null || (numero(c.porte) && !c.ordre.includes(c.porte))), lequel: (c) => { const n = salle(c); return n === null ? 0 : n; } });
  const { lire, garder, suivre } = S;

  function batir(p, d, niveau) {
    const gens = SALLES.map((s, k) => {
      const libres = s.chefs.filter((id) => !p.equipe.includes(id)), chef = libres.length ? d.parmi(libres) : SERIES.reunir(d, [2], p.equipe)[0], suite = SOLDATS.slice(0, s.suite || SUITE);
      const l = SERIES.monter([chef, ...suite.map((x) => x[0])], niveau).map((m, n) => (n ? { ...m, surnom: suite[n - 1][1] } : { ...m, ...CORPS })); return S.dresser(p, l, TOURS[k === DIEU ? DIEU : 0].vise * s.juste);
    });
    return { gens, ordre: [], porte: null };
  }
  const entrer = (p) => S.entrer(p, batir);
  /** Pousse une porte. La meme partie si elle est deja faite. null : on revient devant les portes. */
  function pousser(p, n) { const { cours: c } = lire(p); return !c || c.fait >= DIEU || (n !== null && (!numero(n) || c.ordre.includes(n))) ? p : suivre(p, { porte: n }); }
  /** Ceux de cette salle, au danger de la place ou on la prend. */
  function ennemis(p, n = salle(lire(p).cours)) { const { cours: c } = lire(p), t = n === DIEU ? 1 : TOURS[Math.min(c.fait, DIEU - 1)].vise / TOURS[0].vise; return c.gens[n].map(SERIES.relire).map((m) => ({ ...m, coriace: m.coriace * t ** 1.15, hargne: m.hargne * t ** 0.85 })); }
  function combat(p) { const { cours: c } = lire(p), n = salle(c), s = SALLES[n], x = S.combat(p, { boss: n === DIEU, terrain: ARENES.lire(s.plan), ...s.combat }); return { ...x, ennemis: ennemis(p), ...(s.pas ? { faveurs: { ...x.faveurs, mouvement: x.faveurs.mouvement - s.pas } } : {}) }; }
  /** Une salle gagnee : une tournee la premiere fois qu'on la reussit ; au bout, le lot. */
  function gagner(p0, r) {
    const { cours: c, reussies, vues } = lire(p0), n = salle(c), neuve = !vues.includes(n), x = S.gagner(p0, r, TOURS[c.fait]), fin = !x.fini ? { pieces: 0, offertes: 0 } : reussies ? ENSUITE : PREMIER, offertes = fin.offertes + (neuve ? SALLE_NEUVE : 0);
    const p = garder(P.gagnerPieces(P.offrir(x.p, offertes), fin.pieces), { vues: [...new Set([...vues, n])] }); return { ...x, n, pieces: fin.pieces, offertes, premiere: x.fini && !reussies, p: x.fini ? p : suivre(p, { ordre: n === DIEU ? c.ordre : [...c.ordre, n], porte: null }) };
  }
  const lieu = (n) => LIEUX.meubler(ILE, ...SALLES[n].ou);

  return { CLE: S.CLE, ILE, SALLES, DIEU, TOURS, TOTAL, PREMIER, ENSUITE, lire, garder, ouvert: S.ouvert, entrer, salle, pousser, ennemis, combat, engager: S.engager, reprendre: S.reprendre, perdre: S.perdre, gagner, lieu };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof SERIES !== 'undefined' ? SERIES : require('./series.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'));
if (typeof module !== 'undefined') module.exports = ORDALIES;
