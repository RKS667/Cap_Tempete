// Les ombres de Thriller Bark : on entre seul, et apres chaque combat on garde l'ombre d'un vaincu, qui se bat pour nous jusqu'au bout. Trois ombres au plus ; une ombre qui tombe s'efface.
// p.series.ombres : { essais, reussies, record, finis: [ceux qui sont alles au bout], cours }. cours.equipe : lui seul ; en plus { ombres: [gens], choix: vrai quand on doit en choisir une }. Fonctions pures. Mesures : recherche/82-ombres.md.
var OMBRES = (function (D, R, P, N, SERIES, DANGER, SOIGNEURS, ARENES, LIEUX, CAUCHEMAR) {
  'use strict';

  const ILE = 'brumes', PLACES = 3, TEINTE = '#9a6cff', FORCE = 0.72; // FORCE : ce que vaut une ombre, en PV et en coups, a cote de celui a qui on l'a prise
  /** rangs, vise, part, xp, ou : comme au tribunal (justice.js). */
  const TOURS = [
    { nom: 'Le cimetière', rangs: [1], vise: 0.39, part: 0.25, xp: 0.4, ou: ['cimetiere', 22, 14], plan: ['..n..#..', '........', '...#....', '.....n..'] },
    { nom: 'Les tombes ouvertes', rangs: [2, 1], vise: 0.42, part: 0.35, xp: 0.45, ou: ['cimetiere', 26, 12], plan: ['...#....', '..n..#..', '....n...', '..#.....'] },
    { nom: 'La cour du manoir', rangs: [2, 1], vise: 0.45, part: 0.45, xp: 0.5, ou: ['manoir', 23, 14], plan: ['..^.....', '....n...', '...n....', '.....^..'] },
    { nom: 'Le jardin des merveilles', rangs: [2, 2, 1], vise: 0.48, part: 0.6, xp: 0.6, ou: ['jardin', 20, 13], plan: ['..n..n..', '...#....', '....#...', '..n..n..'] },
    { nom: 'Le grand escalier', rangs: [3, 2, 1], vise: 0.53, part: 0.8, xp: 0.75, ou: ['manoir', 28, 14], plan: ['...^....', '..#..n..', '..n..#..', '....^...'] },
    { nom: 'Le pont en ruine', rangs: [3, 2, 2, 1], vise: 0.54, part: 1, xp: 0.9, ou: ['aube', 25, 10], plan: ['..#..n..', '....x...', '...x....', '..n..#..'] },
    { nom: 'Le voleur d\'ombres', eux: ['moria', 'oars', 'ryuma', 'perona'], vise: 0.48, part: 2.4, xp: 1.4, ou: ['aube', 30, 10], plan: ['..n..#..', '.^......', '......^.', '..#..n..'] },
  ];
  const TOTAL = TOURS.length;

  const S = SERIES.creer({ cle: 'ombres', ile: ILE, total: TOTAL, jeune: 0.65, divin: 1.12, plus: (s) => ({ finis: Array.isArray(s.finis) ? [...new Set(s.finis)].filter((id) => Object.hasOwn(D.PERSOS, id)) : [] }), valide: (p, c) => c.equipe.length === 1 && Array.isArray(c.ombres) && c.ombres.length <= PLACES && (!c.ombres.length || SERIES.gensValides(c.ombres)) && typeof c.choix === 'boolean' });
  const { lire, garder, suivre } = S;

  /** L'ombre d'un vaincu : lui, a moitie efface. */
  const ombreDe = ({ id, niveau, stade, forme, grade, choix }) => ({ id, niveau, stade, forme, grade, choix, coriace: FORCE, hargne: FORCE });
  const enCombat = (o) => ({ ...SERIES.relire(o), ombre: true, halo: TEINTE, surnom: `Ombre de ${D.PERSOS[o.id].nom}` });
  /** Celui qui entre, seul : l'equipe du joueur, le temps d'un calcul. */
  const seul = (p, id) => ({ ...p, equipe: [id] });
  const peserContre = (p, gens, nous) => DANGER.peser(gens, DANGER.force(nous, N.faveurs(p)), nous.reduce((s, m) => s + m.niveau, 0) / nous.length);
  /** Le danger du prochain combat, avec les ombres qu'il a vraiment : comme DANGER.mesurer. */
  function danger(p) { const { cours: c } = lire(p), mesure = peserContre(p, S.ennemis(p), [P.combattant(p, c.equipe[0]), ...c.ombres.map(enCombat)]), rang = DANGER.SEUILS.filter((s) => mesure >= s).length; return { mesure, cran: rang + 1, nom: DANGER.NOMS[rang] }; }
  /** Regle ces gens sur lui et sur `n` ombres comme celles qu'il aura pu prendre. Bien les choisir rend tout plus facile. */
  function dresser(p, gens, vise, ombres) {
    const q = S.etalon(p), mesure = peserContre(p, gens, [P.combattant(q, q.equipe[0]), ...ombres.map(enCombat)]), t = Math.min(9, Math.max(0.12, vise * S.carrure(p) * (SOIGNEURS.de(p.equipe[0]) ? 1.1 : 1) / mesure));
    return gens.map((m) => SERIES.alleger({ ...m, coriace: (m.coriace || 1) * t ** 1.15, hargne: (m.hargne || 1) * t ** 0.85 }));
  }
  function batir(p, d, niveau) {
    const lui = p.equipe[0]; let pris = [lui, 'moria', 'oars', 'ryuma', 'perona'], ombres = []; const gens = [];
    TOURS.forEach((t) => { const ids = t.eux ? t.eux.map((id) => (id === lui ? SERIES.reunir(d, [2], pris)[0] : id)) : SERIES.reunir(d, t.rangs, pris); pris = [...pris, ...ids]; const l = dresser(p, SERIES.monter(ids, niveau), t.vise, ombres); gens.push(l); ombres = [...ombres, ombreDe(l[l.length > 1 ? 1 : 0])].slice(-PLACES); }); return { gens, ombres: [], choix: false };
  }
  /** On entre avec un seul des siens. */
  function entrer(p, id = p.equipe[0]) { if (lire(p).cours || !P.possede(p, id) || !S.ouvert(p)) return p; return { ...S.entrer(seul(p, id), batir), equipe: p.equipe }; }
  function combat(p) { const { cours: c } = lire(p), x = S.combat(p, { boss: c.fait + 1 === TOTAL, terrain: ARENES.lire(TOURS[c.fait].plan) }); return { ...x, joueurs: [...x.joueurs, ...c.ombres.map(enCombat)] }; }
  /** Un combat gagne : les ombres tombees s'effacent, et l'on en choisit une neuve. Au dernier : la couleur Ombre, et le cauchemar de la semaine pour vingt-quatre heures (cauchemar.js). ms : l'heure qu'il est. */
  function gagner(p0, r, ms = Date.now()) {
    const { cours: c, reussies, finis } = lire(p0), t = TOURS[c.fait], lui = c.equipe[0], siens = { ...r, etat: { ...r.etat, unites: r.etat.unites.filter((u) => u.camp !== 'joueur' || !u.ombre) } }, x = S.gagner(p0, siens, t);
    if (!x.fini) { const debout = c.ombres.filter((o) => r.etat.unites.some((u) => u.camp === 'joueur' && u.ombre && u.id === o.id && u.pv > 0)); return { ...x, tombees: c.ombres.filter((o) => !debout.includes(o)).map((o) => o.id), p: suivre(x.p, { ombres: debout, choix: true }) }; }
    return { ...x, tombees: [], premiere: !reussies, lui, teint: !finis.includes(lui), cauchemar: CAUCHEMAR.duMoment(ms), p: garder({ ...x.p, equipage: x.p.equipage.map((m) => (m.id === lui ? CAUCHEMAR.hanter(m, ms) : m)) }, { finis: [...new Set([...finis, lui])] }) };
  }
  /** Ceux dont on peut prendre l'ombre : les vaincus du dernier combat. */
  const vaincus = (c) => (c.choix ? c.gens[c.fait - 1] : []);
  /** Peut-on se battre avec ces ombres-la ? Les memes regles que pour une equipe : deux Souverains au plus. */
  const permis = (p, c, ombres) => { const l = [P.membre(p, c.equipe[0]), ...ombres], de = new Map(l.map((m) => [m.id, m])); return de.size === l.length && R.equipePermise(l.map((m) => m.id), (id) => de.get(id).grade || 0, (id) => de.get(id).forme); };
  /** Prend l'ombre de celui-la, a la place d'une autre s'il n'y a plus de place. La meme partie si ce n'est pas possible. id null : on n'en prend pas. */
  function prendre(p, id, aLaPlace = null) {
    const { cours: c } = lire(p); if (!c || !c.choix) return p; if (id === null) return suivre(p, { choix: false }); const m = vaincus(c).find((x) => x.id === id), reste = c.ombres.filter((o) => o.id !== aLaPlace && o.id !== id); if (!m || reste.length >= PLACES) return p;
    const ombres = [...reste, ombreDe(m)]; return permis(p, c, ombres) ? suivre(p, { ombres, choix: false }) : p;
  }
  const lieu = (k) => LIEUX.meubler(ILE, ...TOURS[k].ou);

  return { CLE: S.CLE, ILE, TOURS, TOTAL, PLACES, TEINTE, lire, garder, suivre, ouvert: S.ouvert, entrer, ennemis: S.ennemis, combat, engager: S.engager, reprendre: S.reprendre, perdre: S.perdre, gagner, vaincus, permis, prendre, danger, lieu };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof SERIES !== 'undefined' ? SERIES : require('./series.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof CAUCHEMAR !== 'undefined' ? CAUCHEMAR : require('./cauchemar.js'));
if (typeof module !== 'undefined') module.exports = OMBRES;
