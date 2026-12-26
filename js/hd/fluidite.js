// Surveille la cadence des images et dit quand alleger le rendu. Calculs purs, sans acces a l'ecran.
var FLUIDITE = (function () {
  'use strict';

  const FENETRE = 45, PATIENCE = 2; // on juge sur la mediane de 45 images, deux fois de suite
  const RALENTI = 1.6, LENT = 45, CONFORT = 18; // en ms : sous 18 (plus de 55 images par seconde), on ne touche a rien ; au-dela de 45, c'est lent sur tous les ecrans

  const mediane = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];

  /** Duree d'une image quand l'ecran n'attend personne : le premier quart ecarte les images ralenties par le chargement. */
  const cadenceEcran = (durees) => (durees.length < 8 ? 1000 / 60 : [...durees].sort((a, b) => a - b)[Math.floor(durees.length / 4)]);

  /** `ecran` : duree normale d'une image, en ms. `plancher` : lenteur toujours toleree. `mesurer(dt)` renvoie true quand il faut alleger d'un cran. */
  function creer(ecran, plancher = CONFORT) {
    const seuil = Math.min(LENT, Math.max(plancher, ecran * RALENTI)); let durees = [], lentes = 0;
    function mesurer(dt) {
      durees = [...durees, dt]; if (durees.length < FENETRE) return false;
      lentes = mediane(durees) > seuil ? lentes + 1 : 0; durees = [];
      if (lentes < PATIENCE) return false; lentes = 0; return true;
    }
    return { mesurer };
  }
  return { creer, cadenceEcran, FENETRE, PATIENCE };
})();
if (typeof module !== 'undefined') module.exports = FLUIDITE;
