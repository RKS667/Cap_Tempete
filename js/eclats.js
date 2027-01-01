// Les effets dessines sur la planche d'un personnage : ses flammes, ses coups de sabre, ses explosions. Calculs purs, communs aux deux rendus.
// Une planche peut porter deux series d'images : `eclat`, ce qui eclate sur la cible, et `trait`, ce qui part du lanceur.
var ECLATS = (function () {
  'use strict';

  // Par force du coup : simple, technique, grosse attaque. r : rayon en pixels de la scene ; duree en ms.
  const ECLAT = [{ r: 52, duree: 380 }, { r: 78, duree: 520 }, { r: 122, duree: 720 }], JET = [{ r: 34 }, { r: 48 }, { r: 70 }];
  const VOL_MIN = 170, AVANCE = 50, TORSE = 30, FONTE = 0.7, ELAN = 0.82; // AVANCE : il eclate juste avant que les degats tombent ; TORSE : a cette hauteur ; FONTE : a partir de quand il s'efface

  // Les memes images, montrees autrement d'une attaque a l'autre. Chaque reglage ajoute un passage : { apres (ms), t (taille), a (angle), miroir, pale, n, ecart, saut, lieu, max }
  const VARIANTES = [
    [{}],
    [{}, { apres: 90, t: 0.86, miroir: true }], // l'aller, puis le retour
    [{ t: 0.72, n: 3, ecart: 75, saut: 34 }], // trois coups qui s'eparpillent
    [{ a: 0.75, t: 0.94 }, { a: -0.75, t: 0.94, apres: 60, miroir: true }], // en croix
    [{ apres: 70, t: 1.34, pale: true }, {}], // un grand reflet derriere
    [{}, { lieu: 'cases', t: 0.52, apres: 80, ecart: 40, max: 6 }], // il gagne toute la zone
  ];
  const compter = (texte) => [...texte].reduce((n, l) => (n * 31 + l.charCodeAt(0)) % 9973, 7);
  /** La variante d'une attaque : deux attaques d'un meme personnage n'ont pas la meme. L'attaque simple garde l'image nue. */
  function variante(cle) {
    const i = cle.lastIndexOf('_'); if (i < 0) return 0; const suite = cle.slice(i + 1);
    return (compter(cle.slice(0, i)) + (/^\d$/.test(suite) ? Number(suite) : 3 + compter(suite) % 4)) % VARIANTES.length;
  }

  /** Les temps a ajouter a une mise en scene, au format de GESTES. force : 0, 1 ou 2 ; impact : quand les degats tombent, en ms ; loin : la cible n'est pas au contact ; maniere : voir VARIANTES. */
  function temps(anims, { force, impact, loin, touches, maniere = 0 }) {
    const jet = Boolean(anims.trait) && loin, serie = anims.eclat ? 'eclat' : anims.trait && !loin ? 'trait' : null, l = [];
    if (jet) l.push(['jet', 'vers', Math.max(0, impact - VOL_MIN), Math.max(VOL_MIN, impact - Math.max(0, impact - VOL_MIN)), { ...JET[force], haut: TORSE, serie: 'trait' }]);
    if (serie) VARIANTES[maniere].forEach(({ lieu, apres = 0, t = 1, ...reste }) => l.push(['eclat', lieu || (touches ? 'touches' : 'cible'), Math.max(0, impact - AVANCE) + apres, ECLAT[force].duree, { r: ECLAT[force].r * t, haut: TORSE, serie, ...reste }]));
    return l;
  }

  const cote = (serie) => Math.max(...serie.map(([, , l, h]) => Math.max(l, h)));
  /** L'image a montrer a l'instant p (0 a 1). Renvoie { pose, echelle, alpha } ; echelle met la plus grande image de la serie a 2 r. */
  function image(serie, p, r) {
    const pose = serie[Math.min(serie.length - 1, Math.floor(p * serie.length))];
    return { pose, echelle: r * 2 / cote(serie) * (ELAN + (1 - ELAN) * 2 * p), alpha: p > FONTE ? Math.max(0, (1 - p) / (1 - FONTE)) : 1 };
  }

  return { VARIANTES, variante, temps, image };
})();
if (typeof module !== 'undefined') module.exports = ECLATS;
