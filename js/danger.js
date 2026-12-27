// Le danger d'un combat en mer, et ce qu'il rapporte : plus il est dur, plus il paie. Fonctions pures, lues par abordage.js et monstres.js.
// Le danger compare les adversaires, tels qu'ils seront en Houle, a l'equipe du joueur telle qu'elle est : 1, c'est une chance sur deux. Cale sur 1 350 situations simulees, voir recherche/32-danger-et-evolutions.md.
var DANGER = (function (R, P, N) {
  'use strict';

  const NOMS = ['Facile', 'Correct', 'Corsé', 'Dangereux', 'Terrible'], SEUILS = [0.6, 0.8, 1, 1.25]; // de quel danger on passe au suivant
  const MOYEN = 0.9, PENTE = 1.3, BORNES = [0.4, 2.5]; // un danger MOYEN paie le tarif normal ; PENTE : a quel point le danger se paie
  const GRADINS = 5; // un debutant dans l'equipe ne fait pas monter les prix : on ne compte personne a plus de GRADINS niveaux sous le meilleur
  const EGALITE = 1.65, METIER = 0.0178, BETE = 1.15; // EGALITE : l'ecart de chiffres qu'une equipe bien menee rattrape ; METIER : ce que les talents et les pouvoirs y ajoutent a chaque niveau ; BETE : elle ne se repousse pas, et elle est chez elle dans l'eau

  /** Force d'un camp : tous ses PV fois tous ses degats, sous la racine. fois : ce qui les multiplie, { pv, atk }. */
  const force = (l, fois) => { const s = l.map((m) => ({ ...R.statsAuNiveau(m.id, m.niveau, m.dons, m.grade || 0), coriace: m.coriace || 1, hargne: m.hargne || 1 })); return Math.sqrt(s.reduce((t, x) => t + x.pvMax * x.coriace, 0) * fois.pv * s.reduce((t, x) => t + x.atk * x.hargne, 0) * fois.atk); };
  /** L'equipe du joueur, evolutions, talents et rangs compris. */
  function equipeDe(p) { const l = p.equipe.map((id) => P.combattant(p, id)), plancher = Math.max(...l.map((m) => m.niveau)) - GRADINS; return l.map((m) => ({ ...m, niveau: Math.max(plancher, m.niveau) })); }

  /** Le danger de ces adversaires pour ce joueur : { mesure, cran, nom, prix }. cran : de 1 a 5. prix : ce qui multiplie la recompense. */
  function mesurer(p, ennemis, { bete = false } = {}) {
    const nous = equipeDe(p), niveau = nous.reduce((t, m) => t + m.niveau, 0) / nous.length, ecart = force(ennemis, P.vigueurDe('houle', ennemis[0].niveau)) / force(nous, N.faveurs(p));
    const mesure = ecart * Math.exp(-METIER * niveau) / EGALITE * (bete ? BETE : 1), rang = SEUILS.filter((s) => mesure >= s).length;
    return { mesure, cran: rang + 1, nom: NOMS[rang], prix: Math.min(BORNES[1], Math.max(BORNES[0], (mesure / MOYEN) ** PENTE)) };
  }
  /** Une recompense, au prix de ce danger. Jamais moins de 1. */
  const payer = (base, danger) => Math.max(1, Math.round(base * danger.prix));
  /** L'experience suit aussi, mais deux fois moins vite. */
  const partDe = (base, danger) => base * Math.sqrt(danger.prix);

  /** La jauge d'un panneau : cinq crans et un mot. */
  const jauge = (el, d) => el('p', { classe: `danger cran${d.cran}` }, el('b', {}, 'Danger'), el('span', { 'aria-hidden': 'true' }, ...NOMS.map((_, k) => el('i', { classe: k < d.cran ? 'plein' : '' }))), el('em', {}, d.nom));

  return { NOMS, SEUILS, force, mesurer, payer, partDe, jauge };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'));
if (typeof module !== 'undefined') module.exports = DANGER;
