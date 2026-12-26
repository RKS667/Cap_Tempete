// La prime de l'equipage : la Marine la fixe a la fin d'un arc de l'histoire, et elle ne redescend jamais. Fonctions pures. p.prime : son montant, en berrys.
var PRIME = (function () {
  'use strict';

  /** Les montants du manga, arc par arc. */
  const MONTANTS = { konomi: 30000000, enies: 300000000, cake: 1500000000, onigashima: 3000000000 };
  const de = (p) => p.prime || 0;
  const relever = (p, montant) => (montant > de(p) ? { ...p, prime: montant } : p);
  /** « 30 000 000 », avec des espaces qui ne se coupent pas. */
  const ecrire = (montant) => String(montant).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  /** Pour la barre du haut : « 30 M ». */
  const court = (montant) => (montant >= 1e9 ? `${String(Math.round(montant / 1e7) / 100).replace('.', ',')}\u00a0Md` : `${Math.round(montant / 1e6)}\u00a0M`);
  const valide = (x) => x === undefined || (Number.isInteger(x) && x >= 0);

  return { MONTANTS, de, relever, ecrire, court, valide };
})();
if (typeof module !== 'undefined') module.exports = PRIME;
