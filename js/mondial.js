// Le classement mondial du classe. Il n'y a pas de serveur : chacun laisse sa ligne chez les relais publics (nom, points, duels), et la page la lit a l'ouverture.
// Tout ce qui arrive est relu champ par champ. Quelqu'un de decide peut quand meme laisser une fausse ligne : sans serveur, on ne peut pas l'empecher.
var MONDIAL = (function (MESSAGER, RENCONTRE) {
  'use strict';

  const ETAGE = `${RENCONTRE.BASE}/r/`, POIDS = 1024, LIGNES = 300, OUBLI = 90; // OUBLI : en jours sans duel, on sort du classement
  const PAR_DUEL = 48, ROBOT = 'a'.repeat(16); // PAR_DUEL : le plus qu'une victoire puisse rapporter, voir CLASSE.enJeu ; ROBOT : le joueur des essais, qui n'a rien a faire ici
  const aujourdhui = () => Math.floor(Date.now() / 864e5), entier = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

  /** Une ligne recue : { id, nom, pts, gagnes, perdus, jour, saison, carte }, ou null si elle ne tient pas debout. */
  function relire(octets, sujet) {
    if (octets.length > POIDS || !sujet.startsWith(ETAGE)) return null; const m = RENCONTRE.lire(octets), id = sujet.slice(ETAGE.length); if (!m || m.id !== id || !RENCONTRE.estNumero(id) || id === ROBOT) return null;
    const nom = RENCONTRE.nommer(m.nom), jour = aujourdhui(); if (!nom || !entier(m.gagnes, 1e5) || !entier(m.perdus, 1e5) || !(m.gagnes + m.perdus || (m.carte && m.carte.assaut)) || !entier(m.pts, m.gagnes * PAR_DUEL) || !entier(m.jour, jour + 1) || jour - m.jour > OUBLI) return null;
    return { id, nom, pts: m.pts, gagnes: m.gagnes, perdus: m.perdus, jour: m.jour, saison: entier(m.saison, 1e4) && m.saison ? m.saison : 1, carte: RENCONTRE.lireCarte(m.carte) };
  }
  /** Laisse sa ligne, ou la met a jour. c : CLASSE.lire(partie) ; carte : son avis de recherche, CLASSE.carte. Sans nom ni duel, rien ne part. */
  function annoncer(courrier, { id, nom, pts, gagnes, perdus, saison }, carte = null) { if (!id || !nom || id === ROBOT || !(gagnes + perdus || (carte && carte.assaut))) return false; courrier.garder(ETAGE + id, RENCONTRE.ecrire({ id, nom, pts, gagnes, perdus, jour: aujourdhui(), saison: saison ? saison.n : 1, carte })); return true; }
  /** Ecoute tout le classement. surListe(lignes) a chaque nouvelle. Rend de quoi arreter. Deux relais peuvent ne pas en etre au meme duel : la ligne qui en compte le plus gagne. */
  function suivre(courrier, surListe) {
    const l = new Map(), duels = (x) => x.gagnes + x.perdus, coups = (x) => { const a = x.carte && x.carte.assaut; return a ? a.n * 1e9 + a.d : 0; }; // au meme duel, celle qui a fait le plus de degats au boss de la semaine
    return courrier.ecouter(`${ETAGE}+`, (octets, sujet) => { const x = relire(octets, sujet), avant = x && l.get(x.id); if (!x || (avant ? duels(avant) > duels(x) || (duels(avant) === duels(x) && coups(avant) > coups(x)) : l.size >= LIGNES)) return; l.set(x.id, x); surListe([...l.values()]); });
  }

  return { ETAGE, OUBLI, ROBOT, relire, annoncer, suivre };
})(typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'), typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'));
if (typeof module !== 'undefined') module.exports = MONDIAL;
