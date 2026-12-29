// La renommee au Colisee : l'avis de recherche de chaque joueur (prime, surnom, cadre), et son rival. Fonctions pures ; `c` est CLASSE.lire(partie).
// Une prime ne baisse jamais, comme dans l'histoire : perdre fait perdre des points, pas des berrys sur l'affiche. Elle n'achete rien et ne change aucun combat.
var RENOMMEE = (function (EXPLOITS) {
  'use strict';

  // ce que vaut la tete de quelqu'un de ce rang, en berrys : de Mousse a Roi des pirates
  const PAR_RANG = [2e6, 5e6, 10e6, 20e6, 35e6, 50e6, 80e6];
  const PLUS = { mieux: 0.5, serie: 0.1, serieMax: 0.5, revanche: 0.5 }, ORDINATEUR = 0.5; // mieux : il avait plus de points que nous ; serie : par victoire a la suite ; ORDINATEUR : ce qu'en vaut un equipage joue par le jeu
  const PLAFOND = PAR_RANG[PAR_RANG.length - 1] * (1 + PLUS.mieux + PLUS.serieMax + PLUS.revanche), ROND = 1e5; // PLAFOND : le plus qu'une victoire puisse ajouter
  /** Ce qu'une victoire ajoute a la prime : { total, parts: [[pourquoi, combien]] }. rang : celui d'en face ; serie : les victoires a la suite, celle-ci comprise. */
  function gain({ rang, mieux = false, serie = 1, revanche = false, bot = false }) {
    const base = PAR_RANG[rang] * (bot ? ORDINATEUR : 1), suite = Math.min(PLUS.serieMax, PLUS.serie * (serie - 1)), rond = (x) => Math.round(x / ROND) * ROND;
    const parts = [['Victoire', base], ['Mieux classé que toi', mieux ? base * PLUS.mieux : 0], ['Revanche', revanche ? base * PLUS.revanche : 0], [`${serie} à la suite`, base * suite]].map(([nom, x]) => [nom, rond(x)]).filter(([, x]) => x > 0); return { total: parts.reduce((s, [, x]) => s + x, 0), parts };
  }
  /** La prime de qui se battait deja avant les affiches : ses victoires, au tarif de la moitie du chemin. */
  const estimer = (gagnes, rangHaut) => gagnes * PAR_RANG[Math.floor(rangHaut / 2)];

  // --- les surnoms --------------------------------------------------------------------------------
  const persos = (c) => Object.values(c.stats.persos).map(([g, d]) => g + d);
  /** de(c) : ou l'on en est. but : ce qu'il faut. Un surnom gagne le reste. */
  const SURNOMS = [
    { cle: 'invaincu', nom: 'L\'Invaincu', texte: '10 victoires à la suite', but: 10, de: (c) => c.record },
    { cle: 'chasseur', nom: 'Le Chasseur de Souverains', texte: 'Battre 10 équipes où il y a un Souverain', but: 10, de: (c) => c.stats.souverains },
    { cle: 'casseur', nom: 'Le Casseur de Rangs', texte: 'Battre 10 joueurs mieux classés que toi', but: 10, de: (c) => c.stats.mieux },
    { cle: 'vengeance', nom: 'La Vengeance', texte: '5 revanches : battre qui t\'a battu', but: 5, de: (c) => c.stats.revanches },
    { cle: 'muraille', nom: 'La Muraille', texte: '15 victoires sans perdre personne', but: 15, de: (c) => c.stats.parfaits },
    { cle: 'foudre', nom: 'La Foudre', texte: '5 victoires en 4 manches ou moins', but: 5, de: (c) => c.stats.eclairs },
    { cle: 'maree', nom: 'La Marée Montante', texte: '10 victoires en 9 manches ou plus', but: 10, de: (c) => c.stats.longs },
    { cle: 'sans_couronne', nom: 'Sans Couronne', texte: '20 victoires sans Légende ni Souverain', but: 20, de: (c) => c.stats.sobres },
    { cle: 'visages', nom: 'Mille Visages', texte: 'Engager 25 personnages différents', but: 25, de: (c) => persos(c).length },
    { cle: 'fidele', nom: 'Cœur Fidèle', texte: '40 duels avec le même personnage', but: 40, de: (c) => Math.max(0, ...persos(c)) },
    { cle: 'terreur', nom: 'La Terreur des Mers', texte: '300 adversaires mis K.O.', but: 300, de: (c) => c.stats.ko },
    { cle: 'loup', nom: 'Vieux Loup de Mer', texte: '100 duels', but: 100, de: (c) => c.gagnes + c.perdus },
    { cle: 'milliard', nom: 'Tête à un Milliard', texte: 'Une prime d\'un milliard de berrys', but: 1e9, de: (c) => c.prime },
    { cle: 'empereur', nom: 'Empereur des Mers', texte: 'Finir une saison Empereur', but: 1, de: (c) => c.souvenirs.filter((s) => s.rang >= 5).length },
    { cle: 'roi', nom: 'Roi des Pirates', texte: 'Finir une saison au dernier rang', but: 1, de: (c) => c.souvenirs.filter((s) => s.rang >= 6).length },
    { cle: 'rire', nom: 'Le Dernier Rire', texte: 'Atteindre Laugh Tale', but: 1, de: (c) => (c.rire ? 1 : 0) },
    { cle: 'colisee', nom: 'L\'Idole du Colisée', texte: 'Gagner le tournoi du Colisée', but: 1, de: (c) => c.corrida || 0 },
    { cle: 'drapeau', nom: 'Le Drapeau Brûlé', texte: 'Faire tomber le tribunal d\'Enies Lobby', but: 1, de: (c) => c.justice || 0 },
    { cle: 'ombres', nom: 'Le Maître des Ombres', texte: 'Sortir de Thriller Bark au lever du jour', but: 1, de: (c) => c.ombres || 0 },
    { cle: 'tonnerre', nom: 'Le Tonnerre Muet', texte: 'Finir les épreuves de Skypiea', but: 1, de: (c) => c.ordalies || 0 },
    { cle: 'aiguille', nom: 'L\'Aiguille Folle', texte: 'Finir un Log Pose fou', but: 1, de: (c) => c.voyage || 0 },
    { cle: 'tempetes', nom: 'Le Dompteur de Tempêtes', texte: 'Gagner le palier 5 du Log Pose fou', but: 5, de: (c) => c.voyage || 0 },
    { cle: 'nouveau_monde', nom: 'Le Fléau du Nouveau Monde', texte: 'Gagner le palier 10 du Log Pose fou', but: 10, de: (c) => c.voyage || 0 },
    { cle: 'geants', nom: 'Le Tombeur de Géants', texte: 'Dernier palier du boss de la semaine', but: 5, de: (c) => c.colosse || 0 },
    { cle: 'primes', nom: 'La Main aux Primes', texte: '30 primes du jour', but: 30, de: (c) => c.chasses || 0 },
  ];
  /** Un surnom, ou le titre d'un personnage maitrise (exploits.js). */
  const surnom = (cle) => SURNOMS.find((s) => s.cle === cle) || EXPLOITS.lireTitre(cle), gagne = (s, c) => s.de(c) >= s.but, gagnes = (c) => SURNOMS.filter((s) => gagne(s, c));

  // --- le rival, et les souvenirs --------------------------------------------------------------------
  const RIVAL = 3; // a partir de combien de duels quelqu'un peut etre ton rival
  /** Le joueur qu'on a le plus affronte, ou null : a egalite, celui contre qui c'est le plus serre. */
  const rival = (c) => c.bande.filter((a) => a.gagnes + a.perdus >= RIVAL).sort((a, b) => b.gagnes + b.perdus - a.gagnes - a.perdus || Math.abs(a.gagnes - a.perdus) - Math.abs(b.gagnes - b.perdus))[0] || null;
  /** Vrai si le battre est une revanche : il a gagne notre dernier duel. */
  const enRevanche = (c, id) => c.bande.some((a) => a.id === id && a.dernier === 'defaite');
  /** Le meilleur rang tenu a la fin d'une saison : il donne son cadre a l'affiche. -1 : aucune saison finie. */
  const cadre = (c) => c.souvenirs.reduce((m, s) => Math.max(m, s.rang), -1);

  // --- ce qu'on montre aux autres --------------------------------------------------------------------
  const entier = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  /** Une affiche recue d'un autre joueur, relue champ par champ. victoires : celles qu'il annonce ; sa prime ne peut pas les depasser. Ce qui cloche est efface. */
  function relire(r, victoires = 1e5) {
    const x = r && typeof r === 'object' ? r : {};
    return { prime: entier(x.prime, Math.min(1e12, victoires * PLAFOND)) ? x.prime : 0, surnom: surnom(x.surnom) ? x.surnom : null, cadre: entier(x.cadre, PAR_RANG.length - 1) ? x.cadre : -1, fete: typeof x.fete === 'string' ? x.fete.slice(0, 20) : null, visage: x.visage && typeof x.visage === 'object' ? x.visage : null, assaut: x.assaut && entier(x.assaut.n, 1e5) && entier(x.assaut.d, 1e9) ? { n: x.assaut.n, d: x.assaut.d } : null, voyage: x.voyage && entier(x.voyage.n, 1e5) && entier(x.voyage.s, 1e6) ? { n: x.voyage.n, s: x.voyage.s } : null, rire: entier(x.rire, 1e6) ? x.rire : 0 };
  }

  return { PAR_RANG, PLUS, PLAFOND, SURNOMS, RIVAL, gain, estimer, surnom, gagne, gagnes, rival, enRevanche, cadre, relire };
})(typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'));
if (typeof module !== 'undefined') module.exports = RENOMMEE;
