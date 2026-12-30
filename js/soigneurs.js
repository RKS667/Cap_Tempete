// Les soigneurs : ceux dont une technique ou l'attaque simple, des le depart, rend des PV aux leurs. Une categorie en plus du style, qui dit toujours qui bat qui.
// Rien a tenir a la main : la liste se lit dans les techniques. Un grand soigneur ne frappe qu'avec son attaque simple, tout le reste soigne.
var SOIGNEURS = (function (D, DIVINS) {
  'use strict';

  const SORTES = {
    simple: { nom: 'Soigneur', texte: 'Il rend des PV aux siens, et sait aussi se battre.' },
    grand: { nom: 'Grand soigneur', texte: 'Il ne frappe qu\'avec son attaque simple. Toutes ses techniques soignent, dont une en zone.' },
  };
  const CONSEIL = 'Garde-le derrière, mais à portée des siens : il les remet debout.';
  const soins = (id) => D.PERSOS[id].techniques.filter((cle) => D.TECHNIQUES[cle].forme === 'soin').length;
  const sorteDe = (id) => { const n = soins(id); return !n ? (D.ATTAQUES[id].secours || D.ATTAQUES[id].forme === 'soin' ? 'simple' : null) : n === D.PERSOS[id].techniques.length ? 'grand' : 'simple'; };
  const TOUS = Object.fromEntries(Object.keys(D.PERSOS).filter((id) => D.jouable(id) && sorteDe(id)).map((id) => [id, { cle: sorteDe(id), ...SORTES[sorteDe(id)] }]));

  /** { cle, nom, texte } s'il soigne, sinon null. */
  const de = (id) => TOUS[id] || null;
  /** Ce qui se voit sur sa tuile et a cote de son nom : { classe, nom, texte }, ou null. La trousse d'un soigneur, le soleil d'or d'un divin. */
  const insigne = (id) => (TOUS[id] ? { classe: 'croix-soin', ...TOUS[id] } : DIVINS.est(id) ? { classe: 'soleil-divin', ...DIVINS.CLASSE } : null);
  /** « Ruse », « Ruse, Soigneur » ou « Ruse, Divin ». */
  const metier = (id) => [D.STYLES[D.PERSOS[id].style].nom, (insigne(id) || {}).nom].filter(Boolean).join(', ');

  return { IDS: Object.keys(TOUS), CONSEIL, de, insigne, metier };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'));
if (typeof module !== 'undefined') module.exports = SOIGNEURS;
