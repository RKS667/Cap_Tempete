// Le cauchemar : ce que les ombres de Thriller Bark pretent a qui va au bout, seul (ombres.js). Un passif de plus, pour vingt-quatre heures ; il change chaque lundi, le meme pour tous les joueurs. Refaire le donjon le rend. Comme dans l'histoire : cent ombres dans un seul corps, cela ne tient pas longtemps.
// Un membre porte `cauchemar` : { cle, fin }, fin en millisecondes. Il compte dans tous les modes, au Classe aussi. Fonctions pures.
var CAUCHEMAR = (function () {
  'use strict';

  const HEURE = 36e5, DUREE = 24 * HEURE;
  const LISTE = {
    cent: { nom: 'La force de cent ombres', effet: { atk: 1.2 } }, ryuma: { nom: 'Le sabre de Ryuma', effet: { vit: 3, enchaine: true } }, oars: { nom: 'La carrure d\'Oars', effet: { pv: 1.25 } }, absalom: { nom: 'L\'invisibilité d\'Absalom', effet: { depart: ['esquive'], retour: ['esquive'] } },
    brook: { nom: 'Les os de Brook', effet: { sursaut: 0.35 } }, perona: { nom: 'Les fantômes de Perona', effet: { atk: 1.08, pose: ['affaibli'] } }, moria: { nom: 'La faim de Moria', effet: { vol: 0.18 } }, zombies: { nom: 'La marche des zombies', effet: { def: 1.1, regen: 0.06 } },
  };
  const CLES = Object.keys(LISTE), lire = (cle) => (Object.hasOwn(LISTE, cle || '') ? LISTE[cle] : null), don = (cle) => `cauchemar@${cle}`;
  const calendrier = () => (typeof SAISON !== 'undefined' ? SAISON : require('./saison.js')); // charge apres ce fichier dans la page
  /** Celui de cette semaine. */
  const duMoment = (ms = Date.now()) => CLES[calendrier().semaine(ms) % CLES.length];
  /** Celui qu'il a encore, ou null. Une horloge reculee ne le fait pas durer. */
  function actif(m, ms = Date.now()) { const { cle, fin } = (m && m.cauchemar) || {}; return lire(cle) && fin > ms && fin - ms <= DUREE ? cle : null; }
  const dons = (m, ms) => { const cle = actif(m, ms); return cle ? [don(cle)] : []; };
  /** Lui, avec le cauchemar de la semaine, pour vingt-quatre heures. */
  const hanter = (m, ms = Date.now()) => ({ ...m, cauchemar: { cle: duMoment(ms), fin: ms + DUREE } });
  /** Le temps qu'il lui reste : « 23 h », « 40 min ». */
  function reste(m, ms = Date.now()) { if (!actif(m, ms)) return ''; const n = m.cauchemar.fin - ms; return n >= HEURE ? `${Math.floor(n / HEURE)} h` : `${Math.max(1, Math.floor(n / 6e4))} min`; }

  return { DUREE, LISTE, CLES, lire, don, duMoment, actif, dons, hanter, reste };
})();
if (typeof module !== 'undefined') module.exports = CAUCHEMAR;
