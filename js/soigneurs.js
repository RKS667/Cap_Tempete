// Les soigneurs : ceux dont une technique ou l'attaque simple, des le depart, rend des PV aux leurs. Une categorie en plus du style, qui dit toujours qui bat qui.
// Rien a tenir a la main : la liste se lit dans les techniques. Un grand soigneur ne frappe qu'avec son attaque simple, tout le reste soigne.
var SOIGNEURS = (function (D) {
  'use strict';

  const SORTES = {
    simple: { nom: 'Soigneur', texte: 'Il rend des PV aux siens, et sait aussi se battre.' },
    grand: { nom: 'Grand soigneur', texte: 'Il ne frappe qu\'avec son attaque simple. Toutes ses techniques soignent, dont une en zone.' },
  };
  const CONSEIL = 'Garde-le derrière, mais à portée des siens : il les remet debout.';
  const soins = (id) => D.PERSOS[id].techniques.filter((cle) => D.TECHNIQUES[cle].forme === 'soin').length;
  const sorteDe = (id) => { const n = soins(id); return !n ? (D.ATTAQUES[id].secours ? 'simple' : null) : n === D.PERSOS[id].techniques.length ? 'grand' : 'simple'; };
  const TOUS = Object.fromEntries(Object.keys(D.PERSOS).filter((id) => D.jouable(id) && sorteDe(id)).map((id) => [id, { cle: sorteDe(id), ...SORTES[sorteDe(id)] }]));

  /** { cle, nom, texte } s'il soigne, sinon null. */
  const de = (id) => TOUS[id] || null;
  /** « Ruse », ou « Ruse, Soigneur ». */
  const metier = (id) => [D.STYLES[D.PERSOS[id].style].nom, TOUS[id] && TOUS[id].nom].filter(Boolean).join(', ');

  return { IDS: Object.keys(TOUS), CONSEIL, de, metier };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'));
if (typeof module !== 'undefined') module.exports = SOIGNEURS;
