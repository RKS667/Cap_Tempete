// Une ile vue du large : son plan reduit a une petite grille, ses reperes, ses arbres et ses couleurs. Fonctions pures, pour les deux cartes marines.
var SILHOUETTES = (function (CONTREES, PLANS) {
  'use strict';

  const PAS = 3, PART_DE_TERRE = 0.45, MAX_REPERES = 4, MAX_ARBRES = 6, DE_PASSAGE = ['merry', 'galion_krieg'], ECART_REPERES = 3.4, ECART_ARBRES = 2.6; // PAS : cases du plan par case de silhouette ; les ecarts se comptent en cases de silhouette
  const SOLS = { '.': 'nu', ',': 'herbe', '"': 'herbe', ';': 'herbe', ':': 'terre', '/': 'terre', '<': 'terre', '>': 'terre', _: 'dalle', '=': 'pont', '*': 'glace', '#': 'crete', '^': 'crete', '%': 'crete' };
  const PLANCHE = '#a9743f', CLIMAT = { nu: '#ecc98a', herbe: '#8fbb50', terre: '#d9b074', dalle: '#c9b99f', crete: '#8a7a6c', glace: '#d8f0fa', pont: PLANCHE }, faites = new Map();
  const loin = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /** Le sol le plus frequent d'un carre. Les arbres et les objets ne votent pas. */
  function solDe(signes) { const voix = {}; signes.forEach((c) => { const s = SOLS[c]; if (s) voix[s] = (voix[s] || 0) + 1; }); const [gagnant] = Object.entries(voix).sort((a, b) => b[1] - a[1]); return gagnant ? gagnant[0] : 'nu'; }
  /** Reduit un plan lu par PLANS.lire : une case pour pas x pas. Une case surtout dans l'eau reste a l'eau, sauf si un pont y passe. { l, h, cases: [{ x, y, niveau, sol }] } */
  function reduire({ plan, relief, l, h }, pas = PAS) {
    const cases = [], L = Math.ceil(l / pas), H = Math.ceil(h / pas);
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
      const carre = [], autour = (i, j) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => (plan[j + dy] || '')[i + dx])).filter((c) => SOLS[c] && c !== '='); for (let j = y * pas; j < Math.min(h, (y + 1) * pas); j++) for (let i = x * pas; i < Math.min(l, (x + 1) * pas); i++) carre.push({ c: plan[j][i], i, j, n: relief ? Number(relief[j][i]) : 0 });
      const terre = carre.filter((q) => q.c !== '~' && q.c !== '=' && q.c !== 'D'), pont = carre.some((q) => q.c === '='); if (terre.length / carre.length < PART_DE_TERRE && !pont) continue;
      if (terre.length === 1 && !SOLS[terre[0].c]) { const { i, j } = terre[0]; terre.push(...autour(i, j).map((c) => ({ c, n: terre[0].n }))); } // un arbre seul prend le sol de ses voisins
      cases.push(terre.length / carre.length < PART_DE_TERRE ? { x, y, niveau: 0, sol: 'pont' } : { x, y, niveau: Math.round(terre.reduce((n, q) => n + q.n, 0) / terre.length), sol: solDe(terre.map((q) => q.c)) });
    }
    return { l: L, h: H, cases };
  }

  /** Garde des elements espaces d'au moins `ecart`, dans l'ordre donne. */
  const espacer = (liste, ecart, max, deja = []) => liste.reduce((l, o) => (l.length < max && [...deja, ...l].every((q) => loin(o, q) >= ecart) ? [...l, o] : l), []);
  const milieu = (o) => ({ x: (o.x + (o.l || 1) / 2) / PAS, y: (o.y + (o.p || 1) / 2) / PAS });
  /** Les plus grands decors de l'ile : ce qu'on reconnait de loin. objet : de quoi en faire le modele. zone.embleme : ce qui passe avant tout, meme s'il est dans un autre lieu de l'ile. */
  function reperesDe(zone) {
    const { embleme } = zone, l = [...(embleme ? [embleme] : []), ...(zone.batiments || []), ...(zone.choses || []).filter((c) => c.modele && !c.jeu && !DE_PASSAGE.includes(c.modele))].map((o) => ({ ...milieu(o), modele: o.modele, taille: o === embleme ? Infinity : (o.l || 1) * (o.p || 1), objet: o }));
    return espacer(l.sort((a, b) => b.taille - a.taille), ECART_REPERES, MAX_REPERES);
  }
  function arbresDe({ plan }, reperes) { const l = plan.flatMap((ligne, y) => [...ligne].map((c, x) => ({ c, x: (x + 0.5) / PAS, y: (y + 0.5) / PAS, v: (x * 7 + y * 13) % 6 }))).filter((q) => q.c === 'T').sort((a, b) => (a.v - b.v) || (a.x - b.x)); return espacer(l, ECART_ARBRES, MAX_ARBRES, reperes); }
  const couleursDe = ({ teintes }) => ({ ...CLIMAT, ...Object.fromEntries(Object.entries((teintes || {}).sols || {}).map(([sol, [, tons]]) => [sol, tons[Math.min(2, tons.length - 1)]])) });

  function creer(zone) {
    const lue = PLANS.lire(zone), petite = reduire(lue), reperes = reperesDe(zone), hampe = lue.objets.find((o) => o.genre === 'pavillon') || lue.depart || { x: lue.l / 2, y: lue.h / 2 };
    return { ...petite, zone, reperes, arbres: arbresDe(lue, reperes), pavillon: { x: hampe.x / PAS, y: hampe.y / PAS }, couleurs: couleursDe(zone) };
  }
  /** Le lieu que l'on voit en arrivant : la seule carte de l'ile, ou celle ou l'on debarque. */
  const zoneDe = (contree) => contree.zones.ile || contree.zones[contree.debut];
  /** { l, h, cases, reperes, arbres, pavillon, couleurs, zone } de l'ile, ou null si elle n'a pas de plan ecrit. Calculee une seule fois. */
  function de(idIle) { if (!faites.has(idIle)) { const contree = CONTREES.lire(idIle); faites.set(idIle, contree ? creer(zoneDe(contree)) : null); } return faites.get(idIle); }

  return { PAS, MAX_REPERES, reduire, de, solDe, couleursDe };
})(typeof CONTREES !== 'undefined' ? CONTREES : require('./contrees.js'), typeof PLANS !== 'undefined' ? PLANS : require('./plans.js'));
if (typeof module !== 'undefined') module.exports = SILHOUETTES;
