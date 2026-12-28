// Beaucoup de telephones rafraichissent leur ecran 120 fois par seconde. Rien de plus ne s'y voit, mais tout y chauffe deux fois plus : le jeu n'en recoit alors qu'une image sur deux.
// Se charge avant le jeu, qui demande toutes ses images par requestAnimationFrame.
var CADENCE = (function () {
  'use strict';

  const LONGUE = 17, MESURES = 21, TROU = 100; // en ms. LONGUE : une image du jeu ne dure pas plus ; MESURES : le nombre d'ecarts que l'on compare ; TROU : plus long, le jeu etait arrete

  /** Combien d'images de l'ecran pour une image du jeu, si l'ecran en montre une toutes les `ecart` ms. Un ecran a 90 garde les siennes : 45 se verraient. */
  const saut = (ecart) => Math.max(1, Math.floor(LONGUE / ecart));

  /** Les memes promesses que le navigateur : tous ceux qui attendent une image la recoivent ensemble, avec la meme heure, et l'on peut annuler jusqu'au dernier moment. demander : le requestAnimationFrame du navigateur. */
  function creer(demander) {
    let numero = 0, attentes = new Map(), enCours = null, prevue = false, avant = null, joue = -Infinity, ecarts = [], periode = LONGUE;
    const prevoir = () => { if (prevue) return; prevue = true; demander(tour); };
    /** Le rythme de l'ecran, d'apres les ecarts les plus courts : une image lourde n'y change rien. */
    function mesurer(t) { const e = avant === null ? 0 : t - avant; avant = t; if (e <= 0 || e > TROU) return; ecarts = [...ecarts, e].slice(-MESURES); if (ecarts.length === MESURES) periode = [...ecarts].sort((a, b) => a - b)[MESURES >> 2]; }
    function tour(t) {
      prevue = false; mesurer(t); if (t - joue < (saut(periode) - 0.5) * periode) { prevoir(); return; } joue = t;
      enCours = attentes; attentes = new Map(); enCours.forEach((f, n) => { enCours.delete(n); try { f(t); } catch (err) { setTimeout(() => { throw err; }); } }); enCours = null; // l'erreur de l'un n'arrete pas les autres
    }
    return { demander: (f) => { numero += 1; attentes.set(numero, f); prevoir(); return numero; }, annuler: (n) => { attentes.delete(n); if (enCours) enCours.delete(n); } };
  }

  if (typeof window !== 'undefined' && window.requestAnimationFrame) { const c = creer(window.requestAnimationFrame.bind(window)); window.requestAnimationFrame = c.demander; window.cancelAnimationFrame = c.annuler; }

  return { saut, creer };
})();
if (typeof module !== 'undefined') module.exports = CADENCE;
