// Maitrise des attaques : une attaque souvent reussie devient plus forte. Fonctions pures.
var MAITRISE = (function () {
  'use strict';

  const SEUILS = [15, 45, 120], BONUS = [1, 1.06, 1.12, 1.2], NOMS = ['', 'Maîtrise I', 'Maîtrise II', 'Maîtrise III'], SIGNES = ['', '◆', '◆◆', '◆◆◆'];

  const rang = (n) => SEUILS.filter((s) => (n || 0) >= s).length;
  /** Rang de chaque attaque connue : { cle: 1, 2 ou 3 }. compte : { cle: nombre de reussites }. */
  const rangs = (compte) => Object.fromEntries(Object.entries(compte || {}).map(([cle, n]) => [cle, rang(n)]).filter(([, r]) => r > 0));
  /** Avancement d'une attaque : { rang, fait, but, suivant }. but vaut null quand tout est acquis. */
  function etape(n = 0) { const r = rang(n); return { rang: r, fait: n, but: SEUILS[r] ?? null, suivant: r < SEUILS.length ? BONUS[r + 1] : null }; }
  /** Ajoute les attaques reussies pendant un combat. Le compte s'arrete au dernier seuil. Renvoie { compte, gagnes: [{ cle, rang }] }. */
  function ajouter(compte = {}, usages = {}) {
    const max = SEUILS[SEUILS.length - 1], neuf = { ...compte, ...Object.fromEntries(Object.entries(usages).map(([cle, n]) => [cle, Math.min(max, (compte[cle] || 0) + n)])) };
    return { compte: neuf, gagnes: Object.keys(usages).filter((cle) => rang(neuf[cle]) > rang(compte[cle])).map((cle) => ({ cle, rang: rang(neuf[cle]) })) };
  }
  const valide = (compte) => compte === undefined || (!!compte && typeof compte === 'object' && Object.values(compte).every((n) => Number.isInteger(n) && n >= 0));

  return { SEUILS, BONUS, NOMS, SIGNES, rang, rangs, etape, ajouter, valide };
})();
if (typeof module !== 'undefined') module.exports = MAITRISE;
