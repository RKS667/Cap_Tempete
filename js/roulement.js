// Ce qui roule dans les grandes villes : a chaque tour, une partie du contenu sort et le reste attend. Rien ne revient avant que les autres soient passes. Fonctions pures. Globale ROULEMENT.
// Un tour dure trois heures de vrai temps, decale de vingt minutes d'une ville a l'autre : il y a toujours du neuf quelque part. p.escale.tour : le tour fige en arrivant en ville (js/escale.js), pour que rien ne change sous les yeux.
// Ce que l'on fait pendant un tour s'oublie au suivant : p.tours[ile] = { n, faits }, ecrit et lu par js/recit.js (« tour:xxx »).
var ROULEMENT = (function () {
  'use strict';

  const HEURE = 36e5, PERIODE = 3 * HEURE, VILLES = ['lanterne', 'sablier', 'serre', 'ambrelune', 'marche', 'miroirs', 'fonderie', 'quilles', 'col'];
  /** Chaque lot : [combien en tout, combien dehors a la fois]. Les deux n'ont pas de diviseur commun : ce ne sont jamais les memes ensemble. */
  const LOTS = { prime: [7, 3], cache: [2, 1], service: [5, 1], passant: [5, 2], place: [5, 1], rumeur: [7, 2], secret: [3, 1], retour: [3, 1], fete: [3, 1], conte: [3, 1], bonus: [3, 2], equipage: [2, 1], lecon: [2, 1], passif: [2, 1], aura: [4, 1] }; // les cinq derniers : les boutiques

  const rang = (ville) => Math.max(0, VILLES.indexOf(ville));
  /** Le numero du tour de cette ville, en ce moment. */
  const tour = (ville, ms = Date.now()) => Math.floor(ms / PERIODE + rang(ville) / VILLES.length);
  /** Le temps qu'il reste avant le prochain, en ms. */
  const reste = (ville, ms = Date.now()) => (tour(ville, ms) + 1 - rang(ville) / VILLES.length) * PERIODE - ms;
  /** Celui que vit cette partie : fige tant qu'on est sur l'ile. */
  const tourDe = (p, ile, ms) => (p && p.escale && p.escale.ile === ile && Number.isInteger(p.escale.tour) ? p.escale.tour : tour(ile, ms));
  /** Les rangs de ce qui est dehors. */
  const dehors = ([total, n], t) => Array.from({ length: Math.min(n, total) }, (_, j) => (((t * n + j) % total) + total) % total);
  const lotDe = (nom) => { if (!Object.hasOwn(LOTS, nom)) throw new Error('Lot inconnu : ' + nom); return LOTS[nom]; };
  /** Ceux de ce lot qui sont dehors, pour cette partie : [rangs]. */
  const sortis = (p, ile, lot) => dehors(lotDe(lot), tourDe(p, ile));
  /** « prime/3 » : est-il dehors ? */
  const sorti = (p, ile, quoi) => { const [lot, n] = quoi.split('/'); return sortis(p, ile, lot).includes(Number(n)); };
  /** Fige le tour en arrivant. */
  const figer = (escale) => (VILLES.includes(escale.ile) ? { ...escale, tour: tour(escale.ile) } : escale);
  /** « 2 h 10 », « 25 min » : avant que la ville change. */
  const dire = (ms) => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}` : `${m} min`; };

  // --- ce qu'on a fait pendant ce tour -----------------------------------------------------------------------------------
  const faits = (p, ile) => { const t = (p.tours || {})[ile]; return t && t.n === tourDe(p, ile) && Array.isArray(t.faits) ? t.faits : []; };
  const noter = (p, ile, l) => (l.length ? { ...p, tours: { ...p.tours, [ile]: { n: tourDe(p, ile), faits: [...new Set([...faits(p, ile), ...l])] } } } : p);

  return { HEURE, PERIODE, VILLES, LOTS, tour, reste, tourDe, dehors, sortis, sorti, figer, dire, faits, noter };
})();
if (typeof module !== 'undefined') module.exports = ROULEMENT;
