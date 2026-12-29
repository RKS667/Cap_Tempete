// Un chef en trois phases qui passe a la suivante (phases.js) : il tombe, sa bande revient avec sa nouvelle allure (bandeau.js), il mue dans la lumiere, et il se releve plus fort. Imu, lui, s'enfonce dans son ombre, un peu plus chaque fois ; battu, il y disparait en trois coups.
// Rien ici ne touche aux regles ni a l'etat du combat : seulement a ce qu'on voit de lui, `v`, voir apparence dans combat.js.
var PHASE_SCENE = (function () {
  'use strict';

  // En ms. chute : il reste a terre ; leve : il se redresse ; coup : chacun des trois coups qui effacent une ombre ; repos : entre deux.
  const TEMPS = { chute: 620, leve: 460, coup: 430, repos: 190 }, COUPS = 3, PLONGE = 0.3; // PLONGE : de quelle part de sa taille une ombre s'enfonce, par phase
  const MUE = [190, 160, 130, 105, 85, 70, 60, 50, 50]; // ms : son ancienne allure et la nouvelle se relaient, de plus en plus vite ; un nombre impair, pour finir sur la nouvelle
  const NOIR = '#1a0812', doux = (p) => 1 - (1 - p) ** 3;

  /**
   * Il vient de perdre un tiers de ses PV.
   * o : { v, haut, couleur, ombre, rang, calme, animer, eclats, effet, son, secouer }. haut : sa taille a l'ecran ; rang : la phase ou il entre, 2 ou 3.
   */
  async function flechir({ v, haut, couleur, ombre, rang, calme, animer, eclats, effet, son, secouer }) {
    v.flash = 1; secouer(22); son('seisme'); eclats(v.x, v.y, couleur, 40); effet('onde', { x: v.x, sol: v.y, y: v.y, r: 170, couleur, couleur2: '#ffffff', duree: 520 });
    if (!ombre) { v.anim = 'ko'; await animer(TEMPS.chute, () => {}); return; }
    v.anim = 'touche'; eclats(v.x, v.y, NOIR, 34); const fond = haut * PLONGE * (rang - 1); await animer(TEMPS.chute, (p) => { v.vol = -fond * doux(p); v.alpha = calme ? 1 : 1 - 0.5 * Math.abs(Math.sin(p * Math.PI * 3)) * (1 - p); });
  }
  /** Il change d'allure : une silhouette de lumiere ou l'ancienne et la nouvelle se relaient. habiller(neuf) lui met l'une ou l'autre ; quoi qu'il arrive, il finit avec la nouvelle. */
  async function muer({ v, couleur, calme, habiller, animer, eclats, effet, son }) {
    if (calme) { habiller(true); return; } v.anim = 'attente'; son('cristal'); effet('onde', { x: v.x, sol: v.y, y: v.y, r: 120, couleur: '#ffffff', couleur2: couleur, duree: 700 });
    for (const [k, ms] of MUE.entries()) { habiller(k % 2 === 0); if (k % 3 === 0) eclats(v.x, v.y, couleur, 10); await animer(ms, () => { v.flash = 1; }); } habiller(true);
  }
  /** Il se releve, plus fort. */
  async function dresser({ v, couleur, ombre, rang, animer, eclats, effet, son, secouer }) {
    v.flash = 1; v.anim = 'attente'; secouer(12 + 6 * rang); son('colere'); const creux = v.vol; for (let k = 0; k < rang; k++) effet('onde', { x: v.x, sol: v.y, y: v.y, r: 170 + 70 * k, couleur, couleur2: '#ffffff', duree: 620, p: -0.22 * k });
    eclats(v.x, v.y, couleur, 30 * rang); await animer(TEMPS.leve, (p) => { v.alpha = 1; if (ombre) v.vol = creux * (1 - doux(p)); }); v.vol = 0; v.alpha = 1;
  }
  /** Une ombre battue : trois coups, et a chacun elle s'enfonce d'un tiers. Personne ne l'a vue mourir. */
  async function effacer({ v, haut, couleur, animer, eclats, effet, son, secouer }) {
    v.anim = 'touche';
    for (let k = 0; k < COUPS; k++) {
      v.flash = 1; secouer(14 + 6 * k); son(k < COUPS - 1 ? 'coupFort' : 'seisme'); eclats(v.x, v.y, k % 2 ? NOIR : couleur, 30 + 14 * k); effet('onde', { x: v.x, sol: v.y, y: v.y, r: 120 + 60 * k, couleur, couleur2: NOIR, duree: 560 });
      await animer(TEMPS.coup, (p) => { const la = (k + doux(p)) / COUPS; v.vol = -haut * 0.9 * la; v.alpha = 1 - la * la; }); if (k < COUPS - 1) await animer(TEMPS.repos, () => {});
    }
    v.alpha = 0;
  }
  return { TEMPS, MUE, COUPS, flechir, muer, dresser, effacer };
})();
if (typeof module !== 'undefined') module.exports = PHASE_SCENE;
