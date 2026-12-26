// Qui sait ou en est le joueur : l'exploration, un combat, une scene, la partie. Chaque ecran le dit ici, et le bloc-notes le lit. Rien du jeu n'en depend.
var TEMOIN = (function () {
  'use strict';

  const lecteurs = new Map(); let arret = false;

  /** lire(marques) : ce que l'ecran sait, ou null s'il n'est pas la. marques : les points [x, y] entoures par le joueur, sur 1280 x 720. Rend de quoi ne plus suivre. */
  function suivre(cle, lire) { lecteurs.set(cle, lire); return () => { if (lecteurs.get(cle) === lire) lecteurs.delete(cle); }; }
  /** Tout ce que les ecrans savent, par cle. Un ecran qui se trompe n'empeche pas les autres de parler. */
  function relever(marques = []) {
    return Object.fromEntries([...lecteurs].map(([cle, lire]) => { try { return [cle, lire(marques)]; } catch (err) { return [cle, { illisible: err.message }]; } }).filter(([, v]) => v));
  }
  /** Le temps s'arrete pendant qu'une note s'ecrit : combat, scenes et films attendent. */
  const figer = (oui) => { arret = Boolean(oui); }, fige = () => arret;

  return { suivre, relever, figer, fige };
})();
if (typeof module !== 'undefined') module.exports = TEMOIN;
