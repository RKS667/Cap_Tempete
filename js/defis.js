// Defis facultatifs des iles. Un defi s'ecrit « cle » ou « cle:nombre ». Fonctions pures, lues sur l'etat final du combat.
var DEFIS = (function (B) {
  'use strict';

  const camp = (e, nom) => e.unites.filter((u) => u.camp === nom);
  const aUnLien = (ids) => ids.some((id) => B.liensDe(ids, id).some((l) => !l.rancune));
  const MODELES = {
    intact: { nom: 'Personne à terre', texte: () => 'Gagne sans qu\'aucun des tiens tombe K.O.', tenu: (e) => camp(e, 'joueur').every((u) => u.pv > 0) },
    trio: { nom: 'Équipage réduit', texte: () => 'Gagne avec 3 combattants au plus.', tenu: (e) => camp(e, 'joueur').length <= 3 },
    rapide: { nom: 'Vent arrière', texte: (n) => `Gagne en ${n} manches au plus.`, tenu: (e, n) => e.manche <= n },
    choc: { nom: 'Contre le mur', texte: () => 'Pousse un ennemi contre un obstacle, un bord ou quelqu\'un.', tenu: (e) => e.faits.chocs > 0, aFaire: true },
    retour: { nom: 'Retour à l\'envoyeur', texte: () => 'Fais tomber un coup annoncé sur le camp ennemi.', tenu: (e) => e.faits.retournes > 0, aFaire: true, annonces: true },
    poudre: { nom: 'Mise à feu', texte: () => 'Fais sauter un baril à côté d\'un ennemi.', tenu: (e) => e.faits.barils > 0, aFaire: true },
    lien: { nom: 'Esprit d\'équipe', texte: () => 'Gagne avec un lien actif : les deux membres debout.', tenu: (e) => aUnLien(camp(e, 'joueur').filter((u) => u.pv > 0).map((u) => u.id)) },
  };
  /** Nombre de defis de ces iles. */
  const total = (iles) => iles.reduce((n, i) => n + i.defis.length, 0);

  /** { cle, nom, texte, annonces } pour l'affichage. annonces : impossible si les coups annonces sont coupes. */
  function lire(defi) {
    const [cle, n] = defi.split(':'), m = MODELES[cle];
    return { cle: defi, nom: m.nom, texte: m.texte(Number(n)), annonces: Boolean(m.annonces) };
  }

  const tient = (defi, e) => { const [cle, n] = defi.split(':'); return MODELES[cle].tenu(e, Number(n)); };

  /** Parmi `defis`, ceux que l'etat final e remplit. */
  const reussis = (defis, e) => defis.filter((defi) => tient(defi, e));

  /** Ou en est chaque defi pendant le combat. statut : « tenu » pour l'instant, « afaire », ou « perdu ». */
  const suivre = (defis, e) => defis.map((defi) => ({ ...lire(defi), statut: tient(defi, e) ? 'tenu' : MODELES[defi.split(':')[0]].aFaire ? 'afaire' : 'perdu' }));

  return { total, lire, reussis, suivre };
})(typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'));
if (typeof module !== 'undefined') module.exports = DEFIS;
