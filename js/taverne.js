// La taverne : on paie une tournee, quelqu'un se leve pour embarquer. Tirage au sort, taux affiches, trois garanties. Fonctions pures.
// Seuls les ecus gagnes en jouant y servent : rien ne s'achete avec de l'argent reel.
// Qui se leve ne depend que de la partie (sa graine) et du numero de la tournee : ni l'equipe, ni les recrues, ni le navire n'y changent rien. Copier sa partie montre la suite, sans jamais permettre de la choisir (sa demande du 27/12/2026, tests/tirage_fixe.test.js).
var TAVERNE = (function (D, R, N, P, FRUITIER, DIVINS, NOUVEAUTES) {
  'use strict';

  const RARETES = {
    recrue: { nom: D.RANGS.recrue, etoiles: 1, part: 0.537, couleur: '#c98b5e' },
    veteran: { nom: D.RANGS.veteran, etoiles: 2, part: 0.34, couleur: '#a9c3d6' },
    elite: { nom: D.RANGS.elite, etoiles: 3, part: 0.1, couleur: '#a98bff' },
    legende: { nom: D.RANGS.legende, etoiles: 4, part: 0.02, couleur: '#f3bd3c' },
    souverain: { nom: D.RANGS.souverain, etoiles: 5, part: 0.003, couleur: '#ff5f78' },
  };
  // Une partie complete donne environ 150 tournees offertes : a ces taux, garanties comprises, une vingtaine d'Elites, cinq Legendes et un Souverain, sans payer.
  const ORDRE = Object.keys(RARETES), DIX = 10, GARANTIES = { elite: 10, legende: 50, souverain: 150 }; // au pire, a cette tournee
  const DEPUIS = { elite: 'sansElite', legende: 'sansLegende', souverain: 'sansSouverain' }; // le compteur de chaque garantie, au comptoir
  const PRIX = P.TOURNEE, RANG_REMISE_DIX = 2, RANG_REMISE = 4, RANG_RABAIS = 6, REMISE = 0.75, RABAIS = 2 / 3; // REMISE, RABAIS : ce qu'on paie encore, a partir de ces rangs de renom
  // Qui se leve, a rarete egale : plus souvent ceux que la taverne n'a jamais donnes (comptoir.sortis). Pas « ceux qu'on n'a pas » : il suffirait d'engager quelqu'un pour changer la suite.
  const POIDS = { jamais: 2 };

  const rareteDe = (id) => D.PERSOS[id].rarete, comptoirDe = (p) => ({ ...P.COMPTOIR, sortis: [], ...p.comptoir });

  /** Un taux, a la francaise, assez precis pour qu'une petite chance ne se lise jamais zero : 0.34 donne « 34 % », 0.0004 donne « 0,04 % ». */
  function pourcent(part) { const v = part * 100, n = v >= 1 ? 1 : v >= 0.01 ? 2 : 3; return `${String(Number(v.toFixed(n))).replace('.', ',')}\u00a0%`; }

  /** Poids d'un personnage parmi ceux de sa rarete : { poids, sorti, nouveau }. nouveau : pas encore a bord, pour l'affichage seulement. */
  function poidsDe(p, id) { const sorti = comptoirDe(p).sortis.includes(id); return { sorti, nouveau: !P.possede(p, id), poids: (sorti ? 1 : POIDS.jamais) * DIVINS.poids(id) * NOUVEAUTES.poids(id) }; }

  /** Part de chaque rarete a la prochaine tournee. minimum : rarete la plus basse encore possible. */
  function parts(minimum = 'recrue') {
    const ouvertes = ORDRE.slice(ORDRE.indexOf(minimum)), total = ouvertes.reduce((s, r) => s + RARETES[r].part, 0);
    return Object.fromEntries(ORDRE.map((r) => [r, ouvertes.includes(r) ? RARETES[r].part / total : 0]));
  }
  /** Rarete assuree a la prochaine tournee : « recrue » quand rien ne l'est. */
  function plancher(p) {
    const c = comptoirDe(p); return [...ORDRE].reverse().find((r) => GARANTIES[r] && c[DEPUIS[r]] >= GARANTIES[r] - 1) || 'recrue';
  }
  /** Tournees qu'il reste avant chaque garantie, celle qui la donne comprise. */
  const avantGarantie = (p) => { const c = comptoirDe(p); return Object.fromEntries(Object.entries(GARANTIES).map(([r, n]) => [r, Math.max(1, n - c[DEPUIS[r]])])); };

  /** Tous les taux de la prochaine tournee, tels qu'ils seront appliques : [{ cle, nom, part, qui: [{ id, part, sorti, nouveau }] }]. */
  const taux = (p) => { const l = parts(plancher(p)); return ORDRE.map((cle) => ({ cle, ...RARETES[cle], part: l[cle], qui: quiDe(p, cle, l[cle]) })); };
  /** Ceux d'une rarete, avec la chance de chacun ; part : celle de la rarete. */
  function quiDe(p, cle, part) {
    const qui = D.JOUABLES.filter((id) => rareteDe(id) === cle).map((id) => ({ id, ...poidsDe(p, id) })), total = qui.reduce((s, x) => s + x.poids, 0);
    return qui.map(({ poids, ...x }) => ({ ...x, part: part * poids / total })).sort((a, b) => b.part - a.part);
  }

  // --- prix ---------------------------------------------------------------------------
  const remiseDe = (rang) => (rang >= RANG_RABAIS ? RABAIS : rang >= RANG_REMISE ? REMISE : 1);
  /** Le prix suit le niveau de l'equipe. */
  const tournee = (p) => Math.round((PRIX.base + PRIX.niveau * P.niveauMoyen(p)) * remiseDe(N.rang(p)) * (1 - N.remise(p)) / 5) * 5;
  /** Ce que coutent n tournees : { ecus, offertes, possible }. Les tournees offertes passent d'abord ; a partir d'un certain rang, la dixieme est gratuite. */
  function devis(p, n) {
    const offertes = Math.min(n, comptoirDe(p).offertes), payees = n - offertes, ecus = tournee(p) * (payees === DIX && N.rang(p) >= RANG_REMISE_DIX ? DIX - 1 : payees);
    return { ecus, offertes, possible: p.ecus >= ecus };
  }

  // --- tirage ----------------------------------------------------------------------------
  /** Choisit dans une liste de { part } selon un tirage de 0 a 1. */
  function parmi(liste, valeur) { const total = liste.reduce((s, x) => s + x.part, 0); let reste = valeur * total; for (const x of liste) { reste -= x.part; if (reste < 0) return x; } return liste[liste.length - 1]; }

  function uneTournee(p) {
    const assuree = plancher(p) !== 'recrue', a = R.tirage(p.graine), b = R.tirage(a.graine), l = parts(plancher(p)), sorte = parmi(ORDRE.filter((cle) => l[cle] > 0).map((cle) => ({ cle, ...RARETES[cle], part: l[cle] })), a.valeur), qui = quiDe(p, sorte.cle, sorte.part), { id } = parmi(qui, b.valeur), c = comptoirDe(p);
    const rang = ORDRE.indexOf(sorte.cle), comptoir = { ...c, sortis: c.sortis.includes(id) ? c.sortis : [...c.sortis, id], tournees: c.tournees + 1, ...Object.fromEntries(Object.entries(DEPUIS).map(([r, k]) => [k, rang >= ORDRE.indexOf(r) ? 0 : c[k] + 1])) };
    const un = lever({ ...p, graine: b.graine, comptoir }, id, { assuree, chance: qui.find((x) => x.id === id).part }), plus = enPlus(p); if (!plus) return { p: un.p, tirages: [un.tirage] };
    const deux = lever(un.p, plus.id, { assuree: false, chance: plus.part, enPlus: true }); return { p: deux.p, tirages: [un.tirage, deux.tirage] };
  }
  /** Il monte a bord : la partie, et ce qu'on en dira. */
  function lever(p, id, mots) { const { p: apres, neuf, eveil, pieces } = P.accueillir(p, id, niveauDe(p)), { forme, niveau } = P.membre(apres, id); return { p: apres, tirage: { id, rarete: rareteDe(id), forme, niveau, neuf, eveil, pieces, ...mots } }; }
  /** La Legende que le navire attire en plus a cette tournee, ou null. Elle s'ajoute, sans rien changer aux autres ni aux garanties : un meilleur navire en attire d'autres et n'en perd aucune. */
  function enPlus(p) {
    const des = (quoi) => FRUITIER.melanger(`${p.graine}|proue|${quoi}`) / 4294967296, part = N.attrait(p); if (des('vient') >= part) return null;
    const { id, part: sienne } = parmi(quiDe(p, 'legende', 1), des('qui')); return { id, part: part * sienne };
  }
  /** Celui qu'on tire arrive au niveau du moins avance de la reserve ; sans reserve, au plus bas de l'equipage (sa demande du 27/12/2026). */
  function niveauDe(p) { const reserve = p.equipage.filter((m) => !p.equipe.includes(m.id)); return Math.min(...(reserve.length ? reserve : p.equipage).map((m) => m.niveau)); }

  /** Paie n tournees et tire autant de fois. Renvoie { p, tirages: [{ id, rarete, forme, niveau, neuf, eveil, pieces, assuree, chance, enPlus }], payes }. chance : celle qu'il avait de se lever a cette tournee. enPlus : attire par le navire, il peut donc y en avoir plus de n. Rien ne change si l'on n'a pas de quoi. */
  function tirer(p0, n) {
    const du = devis(p0, n); if (!du.possible) return { p: p0, tirages: [], payes: [] };
    const c = comptoirDe(p0), depart = { ...p0, ecus: p0.ecus - du.ecus, comptoir: { ...c, offertes: c.offertes - du.offertes } };
    const fin = Array.from({ length: n }).reduce(({ p, tirages }) => { const r = uneTournee(p); return { p: r.p, tirages: [...tirages, ...r.tirages] }; }, { p: depart, tirages: [] });
    const { partie, payes } = P.suivreContrats(fin.p, { gagne: false, tournees: n }); return { p: partie, tirages: fin.tirages, payes };
  }

  return { RARETES, ORDRE, GARANTIES, pourcent, POIDS, DIX, PRIX, niveauDe, rareteDe, poidsDe, parts, plancher, avantGarantie, taux, tournee, devis, tirer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof NOUVEAUTES !== 'undefined' ? NOUVEAUTES : require('./nouveautes.js'));
if (typeof module !== 'undefined') module.exports = TAVERNE;
