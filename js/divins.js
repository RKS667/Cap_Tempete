// Les divins : une classe a part parmi les Souverains, comme il y a des soigneurs. Leur rang ne change pas ; ils portent un soleil d'or.
// Trois choses les separent des autres : l'elan qu'ils donnent (TRAITS.divin, dans bonus.js), un seul par equipe (equipePermise, dans regles.js), et leur rarete (taverne.js et coffres.js).
var DIVINS = (function () {
  'use strict';

  const IDS = ['imu', 'joyboy'], MAX = 1, RARETE = 3; // RARETE : combien de fois ils sont plus rares qu'un autre Souverain
  const CLASSE = { nom: 'Divin', texte: 'Le sommet des Souverains : trois fois plus rare que les autres, et un seul par équipe.' };
  const est = (id) => IDS.includes(id);
  /** Son poids dans un tirage au sort, a cote d'un Souverain ordinaire qui pese 1. */
  const poids = (id) => (est(id) ? 1 / RARETE : 1);
  /** Le divin de cette equipe qui empeche `id` d'y entrer, ou undefined. */
  const rival = (ids, id) => (est(id) ? ids.find((x) => est(x) && x !== id) : undefined);

  /** La meme liste, avec un seul divin : le premier. */
  const unSeul = (ids) => ids.filter((id, k) => !rival(ids.slice(0, k), id));

  return { IDS, MAX, RARETE, CLASSE, est, poids, rival, unSeul };
})();
if (typeof module !== 'undefined') module.exports = DIVINS;
