// « Mes parties » : les places de sauvegarde, cote a cote. Reprendre, doubler, emporter ou effacer une partie. Les regles sont dans places.js.
var PARTIES = (function (PLACES) {
  'use strict';

  const TETE = 54, JOUR = 86400000;
  /** « aujourd'hui », « hier », ou la date. */
  function quand(date, maintenant = Date.now()) {
    if (!date) return ''; const minuit = new Date(maintenant).setHours(0, 0, 0, 0); return date >= minuit ? 'Jouée aujourd\'hui' : date >= minuit - JOUR ? 'Jouée hier' : `Jouée le ${new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
  }

  /**
   * L'ecran. ctx : { el, vignette }. o : { relier(n) et rejoindre() ou null si le jeu ne sait pas relier, reliee(n), demande: place dont on confirme l'effacement, ou null, avis: texte, reprendre(n), commencer(n), doubler(n), exporter(n), importer(n | undefined), demander(n | null), effacer(n), retour() }.
   */
  function creer({ el, vignette }, o) {
    const active = PLACES.active(), place = PLACES.libre();
    const effacer = (x) => (o.demande === x.n
      ? el('div', { classe: 'rangee confirmer', role: 'group', 'aria-label': `Effacer la partie ${x.n} ?` }, el('b', {}, 'Effacer pour toujours ?'), el('button', { classe: 'danger', 'data-geste': `sur-${x.n}`, clic: () => o.effacer(x.n) }, 'Oui, effacer'), el('button', { 'data-geste': `non-${x.n}`, clic: () => o.demander(null) }, 'Garder'))
      : null);
    const prise = (x) => {
      const r = PLACES.resume(x.partie);
      return [el('header', {}, el('h3', {}, r.nom), el('small', {}, x.n === active ? 'Partie en cours' : quand(x.date))), el('div', { classe: 'partie-equipe', 'aria-hidden': 'true' }, ...r.equipe.map((id) => vignette(id, TETE, TETE, 'tete')), el('b', {}, r.rang)), el('p', { classe: 'partie-fil' }, r.fil), el('p', { classe: 'partie-chiffres' }, r.chiffres),
        effacer(x) || el('div', { classe: 'rangee' }, el('button', { classe: 'principal', 'data-geste': `jouer-${x.n}`, clic: () => o.reprendre(x.n) }, 'Jouer'), el('button', { 'data-geste': `doubler-${x.n}`, disabled: !place, title: place ? `Garde une copie à la place ${place}` : 'Il faut une place libre', clic: () => o.doubler(x.n) }, 'Copier'), el('button', { 'data-geste': `exporter-${x.n}`, title: 'Fait un fichier, à ouvrir dans un autre navigateur ou sur un autre appareil', clic: () => o.exporter(x.n) }, 'Exporter'), o.relier && el('button', { classe: o.reliee(x.n) ? 'reliee' : '', 'data-geste': `relier-${x.n}`, title: o.reliee(x.n) ? 'Cette partie suit tes appareils : revoir le code, ou couper le lien' : 'Continue cette partie sur ton téléphone ou un autre ordinateur', clic: () => o.relier(x.n) }, o.reliee(x.n) ? 'Reliée' : 'Relier'), el('button', { 'data-geste': `effacer-${x.n}`, clic: () => o.demander(x.n) }, 'Effacer'))];
    };
    const illisible = (x) => [el('header', {}, el('h3', {}, `Place ${x.n}`)), el('p', { classe: 'partie-fil' }, 'Cette version du jeu ne sait pas lire cette partie. Elle vient peut-être d\'une version plus récente : elle n\'est pas perdue.'), effacer(x) || el('div', { classe: 'rangee' }, el('button', { 'data-geste': `effacer-${x.n}`, clic: () => o.demander(x.n) }, 'Effacer'))];
    const libre = (x) => [el('header', {}, el('h3', {}, `Place ${x.n}`), el('small', {}, 'Libre')), el('div', { classe: 'rangee' }, el('button', { 'data-geste': `neuve-${x.n}`, clic: () => o.commencer(x.n) }, 'Nouvelle partie'), el('button', { 'data-geste': `importer-${x.n}`, title: 'Ouvre un fichier fait avec « Exporter »', clic: () => o.importer(x.n) }, 'Importer un fichier'))];
    const dessins = { prise, illisible, libre };
    return el('section', { classe: 'panneau large mes-parties' }, el('header', {}, el('h2', {}, 'Mes parties'), el('div', { classe: 'rangee' }, o.rejoindre && el('button', { 'data-geste': 'entrer-code', disabled: !place, title: place ? 'Fait venir ici la partie d\'un autre appareil' : 'Il faut une place libre', clic: o.rejoindre }, 'Entrer un code'), el('button', { 'data-geste': 'retour', clic: o.retour }, 'Retour'))), el('p', { role: 'status' }, o.avis || ('Le jeu enregistre tout seul, à chaque pas. ' + (o.relier ? 'Pour continuer sur ton téléphone ou un autre ordinateur : «\u00a0Relier\u00a0».' : 'Pour changer de navigateur ou d\'appareil : « Exporter » fait un fichier, « Importer un fichier » le relit là-bas.') + (place ? '' : ` Pour en ${o.relier ? 'faire venir une' : 'importer un'} ici, efface d'abord une partie.`))),
      el('div', { classe: 'parties-grille' }, ...PLACES.toutes().map((x) => el('article', { classe: `une-partie ${x.etat}${x.n === active && x.etat === 'prise' ? ' active' : ''}` }, ...dessins[x.etat](x)))));
  }

  return { quand, creer };
})(typeof PLACES !== 'undefined' ? PLACES : require('./places.js'));
if (typeof module !== 'undefined') module.exports = PARTIES;
