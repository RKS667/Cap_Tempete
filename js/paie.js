// Ce que rapporte chaque duel classe, gagne ou perdu : des berrys, des planches, des pieces d'evolution, et de l'experience pour ceux qui se sont battus. Lue par classe.js. Fonctions pures.
// La base est celle d'un navire ordinaire au palier ou l'on en est dans l'histoire (PALIERS, partie.js) : avancer dans l'aventure fait donc monter la paie, et le classe ne laisse personne sauter des iles.
var PAIE = (function (P) {
  'use strict';

  const BASE = { ecus: (n) => 36 + 11 * n, planches: 4, pieces: 4, xp: 0.85 };
  // victoire : un duel dure plus longtemps qu'un abordage ; defaite : un tiers ; rang : de plus a chaque rang ; joueur : contre quelqu'un de vrai, plus dur a trouver et a battre.
  const PARTS = { victoire: 1.5, defaite: 0.5, nul: 0.5, rang: 0.1, joueur: 1.5 };
  const COMPLET = 4; // en manches apres la premiere : ce qu'il faut se battre pour toucher toute la paie d'une defaite ou d'un duel que l'autre a quitte. Sans cela, enchainer les abandons paierait mieux que se battre

  /** Ce que vaut ce duel : la part de la base, de 0 a 3,6. bilan : { manches, forfait }, ou rien si l'on n'a pas joue. Qui part avant la fin ne touche rien. */
  function part({ issue, bot, rang, bilan }) {
    if (!bilan || !PARTS[issue] || (issue === 'defaite' && bilan.forfait)) return 0; const entier = issue === 'victoire' && !bilan.forfait ? 1 : Math.min(1, Math.max(0, bilan.manches - 1) / COMPLET);
    return PARTS[issue] * (1 + PARTS.rang * rang) * (bot ? 1 : PARTS.joueur) * entier;
  }
  /** Des sommes, a ce palier : { ecus, planches, pieces, xp, niveau }, ou rien. niveau : celui dont vient l'experience ; au-dessus, elle fond, comme partout. */
  function sommes(niveau, x) {
    if (x <= 0) return null; const rond = (n) => Math.max(1, Math.round(n)); return { ecus: Math.max(5, Math.round(BASE.ecus(niveau) * x / 5) * 5), planches: rond(BASE.planches * x), pieces: rond(BASE.pieces * x), xp: rond((30 + niveau * 22) * BASE.xp * x), niveau };
  }
  const de = (p, duel) => sommes(P.palierAuLarge(p), part(duel));
  /** Ce qu'on toucherait, a annoncer avant le duel : { victoire, defaite, joueur }. joueur : la victoire contre quelqu'un de vrai. */
  function promettre(p, rang) { const bilan = { manches: 1 + COMPLET }, dire = (issue, bot) => de(p, { issue, bot, rang, bilan }); return { victoire: dire('victoire', true), defaite: dire('defaite', true), joueur: dire('victoire', false) }; }
  /** Verse la paie. gens : ceux qui se sont battus ; ils prennent l'experience d'un combat, les autres celle de la reserve. L'equipe de l'aventure ne change pas. Rend { p, montees }. */
  function verser(p, paie, gens) {
    if (!paie) return { p, montees: [] }; const { pieces, ...reste } = paie, equipe = gens.filter((id) => P.possede(p, id)), r = P.trouver({ ...p, equipe: equipe.length ? equipe : p.equipe }, reste);
    return { p: P.gagnerPieces({ ...r.partie, equipe: p.equipe }, pieces), montees: r.montees };
  }

  return { BASE, PARTS, COMPLET, part, sommes, de, promettre, verser };
})(typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'));
if (typeof module !== 'undefined') module.exports = PAIE;
