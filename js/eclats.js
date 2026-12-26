// Les effets dessines sur la planche d'un personnage : ses flammes, ses coups de sabre, ses explosions. Calculs purs, communs aux deux rendus.
// Une planche peut porter deux series d'images : `eclat`, ce qui eclate sur la cible, et `trait`, ce qui part du lanceur.
var ECLATS = (function () {
  'use strict';

  // Par force du coup : simple, technique, grosse attaque. r : rayon en pixels de la scene ; duree en ms.
  const ECLAT = [{ r: 52, duree: 380 }, { r: 78, duree: 520 }, { r: 122, duree: 720 }], JET = [{ r: 34 }, { r: 48 }, { r: 70 }];
  const VOL_MIN = 170, AVANCE = 50, TORSE = 30, FONTE = 0.7, ELAN = 0.82; // AVANCE : il eclate juste avant que les degats tombent ; TORSE : a cette hauteur ; FONTE : a partir de quand il s'efface

  /** Les temps a ajouter a une mise en scene, au format de GESTES. force : 0, 1 ou 2 ; impact : quand les degats tombent, en ms ; loin : la cible n'est pas au contact. */
  function temps(anims, { force, impact, loin, touches }) {
    const jet = Boolean(anims.trait) && loin, serie = anims.eclat ? 'eclat' : anims.trait && !loin ? 'trait' : null, l = [];
    if (jet) l.push(['jet', 'vers', Math.max(0, impact - VOL_MIN), Math.max(VOL_MIN, impact - Math.max(0, impact - VOL_MIN)), { ...JET[force], haut: TORSE, serie: 'trait' }]);
    if (serie) l.push(['eclat', touches ? 'touches' : 'cible', Math.max(0, impact - AVANCE), ECLAT[force].duree, { r: ECLAT[force].r, haut: TORSE, serie }]);
    return l;
  }

  const cote = (serie) => Math.max(...serie.map(([, , l, h]) => Math.max(l, h)));
  /** L'image a montrer a l'instant p (0 a 1). Renvoie { pose, echelle, alpha } ; echelle met la plus grande image de la serie a 2 r. */
  function image(serie, p, r) {
    const pose = serie[Math.min(serie.length - 1, Math.floor(p * serie.length))];
    return { pose, echelle: r * 2 / cote(serie) * (ELAN + (1 - ELAN) * 2 * p), alpha: p > FONTE ? Math.max(0, (1 - p) / (1 - FONTE)) : 1 };
  }

  return { temps, image };
})();
if (typeof module !== 'undefined') module.exports = ECLATS;
