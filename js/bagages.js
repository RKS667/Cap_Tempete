// Emporter une partie d'un navigateur a l'autre : un fichier que le joueur garde, et relit ou il veut. Rien ne passe par Internet.
// Le fichier contient la partie telle qu'elle est enregistree, et la Grande Traversee, qui vit a cote. Relu, il ne remplace jamais une partie : il prend une place libre.
var BAGAGES = (function (PLACES, TRAVERSEE, CLASSE) {
  'use strict';

  const JEU = 'cap-tempete-partie', FORMAT = 1, POIDS_MAX = 4e6; // POIDS_MAX : en caracteres. Un navigateur garde environ 5 millions de caracteres en tout.
  const REFUS = {
    autre: 'Ce fichier n\'est pas une partie de Cap Tempête.',
    abime: 'Ce fichier est abîmé ou a été modifié. Exporte ta partie à nouveau, puis réessaie.',
    recent: 'Ce fichier vient d\'une version plus récente du jeu. Recharge la page, puis réessaie.',
    pris: 'Toutes les places sont prises. Efface une partie pour en importer une autre.',
    plein: 'Ton navigateur n\'a pas pu enregistrer cette partie. Efface une partie, ou sors de la navigation privée.',
  };
  /** Une partie abimee ou retouchee a la main ne donne plus la meme somme. */
  const somme = (partie, traversee) => CLASSE.resumer(partie + JSON.stringify(traversee));

  /** Le fichier de la partie de la place n : { nom, contenu }, ou null s'il n'y a rien a emporter. */
  function fichier(n, maintenant = new Date()) {
    const x = PLACES.toutes().find((y) => y.n === n); if (!x || x.etat !== 'prise') return null;
    const partie = PLACES.texteDe(n), traversee = TRAVERSEE.charger(), deux = (k) => String(k).padStart(2, '0'), jour = [maintenant.getFullYear(), deux(maintenant.getMonth() + 1), deux(maintenant.getDate())].join('-');
    return { nom: `cap-tempete-${PLACES.resume(x.partie).nom.normalize('NFD').replace(/[^a-z0-9]+/gi, '').toLowerCase()}-${jour}.json`, contenu: JSON.stringify({ jeu: JEU, format: FORMAT, somme: somme(partie, traversee), partie, traversee }) };
  }

  /** Relit un fichier : { texte, traversee, nom }, ou { refus } avec la raison a dire au joueur. */
  function lire(contenu) {
    if (typeof contenu !== 'string' || contenu.length > POIDS_MAX) return { refus: REFUS.autre }; let f; try { f = JSON.parse(contenu); } catch (err) { console.warn('Fichier illisible', err); return { refus: REFUS.autre }; }
    if (!f || f.jeu !== JEU) return { refus: REFUS.autre }; if (f.format > FORMAT) return { refus: REFUS.recent };
    if (typeof f.partie !== 'string' || !f.traversee || typeof f.traversee !== 'object' || f.somme !== somme(f.partie, f.traversee)) return { refus: REFUS.abime };
    try { const p = PLACES.comprendre(f.partie); return p ? { texte: f.partie, traversee: f.traversee, nom: PLACES.resume(p).nom } : { refus: REFUS.recent }; } catch (err) { console.warn('Partie illisible', err); return { refus: REFUS.abime }; }
  }

  /** Range la partie d'un fichier a la place n, ou dans la premiere libre. { n, nom } ou { refus }. */
  function recevoir(contenu, n = PLACES.libre()) {
    const lu = lire(contenu); if (lu.refus) return lu; const place = n && PLACES.estLibre(n) ? n : PLACES.libre(); if (!place) return { refus: REFUS.pris };
    if (!PLACES.deposer(place, lu.texte)) return { refus: REFUS.plein }; if (PLACES.estLibre(PLACES.active())) PLACES.choisir(place); // « Continuer », a l'ecran titre, la reprend
    TRAVERSEE.sauver(TRAVERSEE.reunir(TRAVERSEE.charger(), lu.traversee)); return { n: place, nom: lu.nom };
  }

  return { FORMAT, POIDS_MAX, REFUS, fichier, lire, recevoir };
})(typeof PLACES !== 'undefined' ? PLACES : require('./places.js'), typeof TRAVERSEE !== 'undefined' ? TRAVERSEE : require('./traversee.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'));
if (typeof module !== 'undefined') module.exports = BAGAGES;
