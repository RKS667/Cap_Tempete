// Le calendrier du classe : les saisons de quinze jours, et les semaines. Le meme pour tous les joueurs, tire de la date : il n'y a pas de serveur pour le dire. Fonctions pures.
// Dans l'histoire, c'est la gazette qui porte les nouvelles primes ; ici elle passe tous les quinze jours, et le Colisee ouvre ses coffres ce jour-la.
var SAISON = (function () {
  'use strict';

  const HEURE = 36e5, JOUR = 24 * HEURE, DEPART = Date.UTC(2026, 11, 28), DUREE = 15, DUELS = 5; // DEPART : lundi 28 decembre 2026 ; DUREE : en jours ; DUELS : ce qu'il faut jouer dans une saison pour avoir droit au coffre
  /** Le numero de la saison, a partir de 1. */
  const numero = (ms = Date.now()) => Math.max(1, Math.floor((ms - DEPART) / (DUREE * JOUR)) + 1);
  const fin = (n) => DEPART + n * DUREE * JOUR;
  /** Le numero de la semaine, a partir de 0. Elle commence le lundi. */
  const semaine = (ms = Date.now()) => Math.max(0, Math.floor((ms - DEPART) / (7 * JOUR)));
  const finSemaine = (ms = Date.now()) => DEPART + (semaine(ms) + 1) * 7 * JOUR;
  /** Le temps qu'il reste, en un mot : « 12 jours », « 5 heures », « 20 minutes ». */
  function duree(ms) {
    const dire = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`; if (ms >= 2 * JOUR) return dire(Math.floor(ms / JOUR), 'jour'); if (ms >= HEURE) return dire(Math.floor(ms / HEURE), 'heure'); return dire(Math.max(1, Math.floor(ms / 6e4)), 'minute');
  }
  const reste = (ms = Date.now()) => duree(fin(numero(ms)) - ms), resteSemaine = (ms = Date.now()) => duree(finSemaine(ms) - ms);

  return { JOUR, DEPART, DUREE, DUELS, numero, fin, semaine, duree, reste, resteSemaine };
})();
if (typeof module !== 'undefined') module.exports = SAISON;
