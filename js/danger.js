// Le danger d'un combat en mer, et ce qu'il rapporte : plus il est dur, plus il paie. Fonctions pures, lues par abordage.js et monstres.js.
// Le danger compare les adversaires, tels qu'ils seront en Houle, a l'equipe du joueur telle qu'elle est : 1, c'est une chance sur deux. Cale sur 1 350 situations simulees, voir recherche/32-danger-et-evolutions.md.
var DANGER = (function (R, P, N, DONS) {
  'use strict';

  const NOMS = ['Facile', 'Correct', 'Corsé', 'Dangereux', 'Terrible'], SEUILS = [0.6, 0.8, 1, 1.25]; // de quel danger on passe au suivant
  const MOYEN = 0.9, PENTE = 1.3, BORNES = [0.4, 2.5]; // un danger MOYEN paie le tarif normal ; PENTE : a quel point le danger se paie
  const GRADINS = 5; // un debutant dans l'equipe ne fait pas monter les prix : on ne compte personne a plus de GRADINS niveaux sous le meilleur
  const EGALITE = 1.65, METIER = 0.0178, BETE = 1.15; // EGALITE : l'ecart de chiffres qu'une equipe bien menee rattrape ; METIER : ce que les talents et les pouvoirs y ajoutent a chaque niveau ; BETE : elle ne se repousse pas, et elle est chez elle dans l'eau

  /** Un Haki eveille et un cauchemar ne comptent pas ici : ceux d'en face monteraient avec, et l'on n'y gagnerait rien. */
  const nus = (dons) => (dons || []).filter((c) => !DONS.estBienfait(c));
  /** Force d'un camp : tous ses PV fois tous ses degats, sous la racine. fois : ce qui les multiplie, { pv, atk }. enFace : des adversaires de l'aventure, sans le coup de pouce de leur rarete (renforts.js). */
  const force = (l, fois, enFace = false) => { const s = l.map((m) => ({ ...R.statsAuNiveau(m.id, m.niveau, nus(m.dons), m.grade || 0, enFace), coriace: m.coriace || 1, hargne: m.hargne || 1 })); return Math.sqrt(s.reduce((t, x) => t + x.pvMax * x.coriace, 0) * fois.pv * s.reduce((t, x) => t + x.atk * x.hargne, 0) * fois.atk); };
  /** L'equipe du joueur, evolutions, talents et rangs compris. */
  function equipeDe(p) { const l = p.equipe.map((id) => P.combattant(p, id)), plancher = Math.max(...l.map((m) => m.niveau)) - GRADINS; return l.map((m) => ({ ...m, niveau: Math.max(plancher, m.niveau) })); }

  /** Le danger de ces adversaires, face a un camp de cette force et de ce niveau. */
  const peser = (ennemis, forceNous, niveau, bete = false) => force(ennemis, P.vigueurDe('houle', ennemis[0].niveau), true) / forceNous * Math.exp(-METIER * niveau) / EGALITE * (bete ? BETE : 1);
  /** Le danger de ces adversaires pour ce joueur : { mesure, cran, nom, prix }. cran : de 1 a 5. prix : ce qui multiplie la recompense. */
  function mesurer(p, ennemis, { bete = false } = {}) {
    const nous = equipeDe(p), niveau = nous.reduce((t, m) => t + m.niveau, 0) / nous.length;
    const mesure = peser(ennemis, force(nous, N.faveurs(p)), niveau, bete), rang = SEUILS.filter((s) => mesure >= s).length;
    return { mesure, cran: rang + 1, nom: NOMS[rang], prix: Math.min(BORNES[1], Math.max(BORNES[0], (mesure / MOYEN / P.rudesse('houle', ennemis[0].niveau)) ** PENTE)) }; // la rudesse de l'aventure se voit sur la jauge, mais ne fait pas monter les prix : sinon tous les navires paieraient le maximum
  }
  /** Met ces adversaires au danger voulu pour cette equipe-la : leurs PV et leurs coups bougent ensemble, les PV un peu plus. */
  const BRIDE = [0.25, 9], CORPS = 1.15;
  function dresser(p, ennemis, vise) { const t = Math.min(BRIDE[1], Math.max(BRIDE[0], vise / mesurer(p, ennemis).mesure)); return ennemis.map((m) => ({ ...m, coriace: (m.coriace || 1) * t ** CORPS, hargne: (m.hargne || 1) * t ** (2 - CORPS) })); }
  /** Rend un boss et les siens t fois plus dangereux. Leurs coups montent plus que leurs PV : le combat ne traine pas. */
  const COUPS = 1.25, durcir = (ennemis, t) => ennemis.map((m) => ({ ...m, coriace: (m.coriace || 1) * t ** (2 - COUPS), hargne: (m.hargne || 1) * t ** COUPS }));
  // Le repit : des le niveau 37, les bandes et les navires de passage pesent moins, et les chefs rien. Un bon joueur les perdait six fois sur dix apres Sabaody, alors qu'ils ne sont que le chemin. Ce qu'ils paient ne bouge pas. Mesures : recherche/149-raretes-jumeaux-serveur.md.
  const REPIT = [[37, 1], [43, 0.8], [50, 0.7], [60, 0.67]], repit = (niveau) => P.lireLigne(REPIT, niveau), plusHaut = (l) => Math.max(...l.map((m) => m.niveau)), alleger = (ennemis) => { const t = ennemis.length ? repit(plusHaut(ennemis)) : 1; return t === 1 ? ennemis : durcir(ennemis, t); };
  /** Le danger de ces adversaires sans leur repit : ce qui appelle la chasse, au large, reste aussi dur qu'avant. */
  const sansRepit = (p, ennemis) => mesurer(p, ennemis).mesure / repit(plusHaut(ennemis));
  /** Les monte jusqu'a ce danger, contre cette equipe ramenee a `niveau` : qui s'est entraine les trouve plus faciles. Ne les baisse jamais. */
  function relever(p, ennemis, vise, niveau, quoi) { const t = Math.min(BRIDE[1], vise / mesurer(P.auPalier(p, niveau), ennemis, quoi).mesure); return t > 1 ? durcir(ennemis, t) : ennemis; }
  /** Une recompense, au prix de ce danger. Jamais moins de 1. */
  const payer = (base, danger) => Math.max(1, Math.round(base * danger.prix));
  /** L'experience suit aussi, mais deux fois moins vite. */
  const partDe = (base, danger) => base * Math.sqrt(danger.prix);

  /** La jauge d'un panneau : cinq crans et un mot. */
  const jauge = (el, d) => el('p', { classe: `danger cran${d.cran}` }, el('b', {}, 'Danger'), el('span', { 'aria-hidden': 'true' }, ...NOMS.map((_, k) => el('i', { classe: k < d.cran ? 'plein' : '' }))), el('em', {}, d.nom));

  return { NOMS, SEUILS, force, peser, mesurer, dresser, durcir, REPIT, alleger, sansRepit, relever, payer, partDe, jauge };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'));
if (typeof module !== 'undefined') module.exports = DANGER;
