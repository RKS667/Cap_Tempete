// Les nouveaux personnages : chacun a sa semaine. Il est le boss de la semaine (colosse.js), et il sort plus souvent a la taverne, a rarete egale (taverne.js). La date fait tout : pas de serveur.
// Pour un nouveau venu : une ligne ici, et la sienne dans COLOSSE.LISTE s'il doit etre le boss.
var NOUVEAUTES = (function (SAISON) {
  'use strict';

  /** semaine : comme SAISON.semaine, 0 pour celle du lundi 28 decembre 2026. Joy Boy : du 4 au 10 janvier 2027. */
  const LISTE = [{ id: 'joyboy', semaine: 1 }], FOIS = 3; // FOIS : combien de fois il sort plus souvent cette semaine-la. Un divin est trois fois plus rare : pendant sa semaine, il sort comme un autre Souverain
  /** Celui de cette semaine, ou null. */
  const duMoment = (ms) => { const n = SAISON.semaine(ms), x = LISTE.find((q) => q.semaine === n); return x ? x.id : null; };
  /** Ce qui multiplie son poids dans un tirage. */
  const poids = (id, ms) => (duMoment(ms) === id ? FOIS : 1);
  return { LISTE, FOIS, duMoment, poids };
})(typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'));
if (typeof module !== 'undefined') module.exports = NOUVEAUTES;
