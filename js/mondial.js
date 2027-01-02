// Le classement mondial du classe. Le serveur du jeu le tient (serveur/src/classement.mjs) : chacun n'ecrit que sa ligne, et elle ne monte qu'au rythme ou l'on joue.
// Le jeton qui donne droit a sa ligne se tire du sceau de la partie (CLASSE.sceller) : un autre appareil relie a la meme partie a le meme. Tout ce qui arrive est relu champ par champ.
var MONDIAL = (function (RENCONTRE) {
  'use strict';

  const OUBLI = 90, PAR_DUEL = 48, LIGNES = 300, PATIENCE = 9000, RELIRE = 30000, PAUSE = 2500; // OUBLI : en jours sans duel, on sort du classement ; PAR_DUEL : le plus qu'une victoire puisse rapporter, voir CLASSE.enJeu ; en ms : PATIENCE pour joindre le serveur, RELIRE entre deux lectures, PAUSE entre deux envois
  const ROBOT = 'a'.repeat(16); // le joueur des essais, qui n'a rien a faire ici
  const aujourdhui = () => Math.floor(Date.now() / 864e5), entier = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

  /** Quelqu'un a montrer meme sans duel : il s'est mesure au boss, au voyage de la semaine, ou il a atteint Laugh Tale. */
  const vaut = (carte) => Boolean(carte && (carte.assaut || carte.voyage || carte.rire));
  /** Une ligne recue : { id, nom, pts, gagnes, perdus, jour, saison, carte }, ou null si elle ne tient pas debout. */
  function relire(m) {
    if (!m || typeof m !== 'object' || !RENCONTRE.estNumero(m.id) || m.id === ROBOT) return null;
    const nom = RENCONTRE.nommer(m.nom), jour = aujourdhui(); if (!nom || !entier(m.gagnes, 1e5) || !entier(m.perdus, 1e5) || !(m.gagnes + m.perdus || vaut(m.carte)) || !entier(m.pts, m.gagnes * PAR_DUEL) || !entier(m.jour, jour + 1) || jour - m.jour > OUBLI) return null;
    return { id: m.id, nom, pts: m.pts, gagnes: m.gagnes, perdus: m.perdus, jour: m.jour, saison: entier(m.saison, 1e4) && m.saison ? m.saison : 1, carte: RENCONTRE.lireCarte(m.carte) };
  }
  /** Le jeton de ce joueur. sceau : la cle gardee dans sa partie, qui n'en sort jamais. */
  async function forger(id, sceau) { const o = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`cap-tempete/classement/1|${id}|${sceau}`))); return Array.from(o, (x) => x.toString(16).padStart(2, '0')).join(''); }

  async function demander(chemin, options = {}) {
    const arret = new AbortController(), limite = setTimeout(() => arret.abort(), PATIENCE);
    try { const r = await fetch(`${MONDIAL.ADRESSE}/v1/classement${chemin}`, { ...options, signal: arret.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }); return { statut: r.status, m: await r.json() }; } finally { clearTimeout(limite); }
  }
  /** Faux hors d'un navigateur, ou s'il est trop vieux. */
  const possible = () => Boolean(MONDIAL.ADRESSE && typeof fetch === 'function' && typeof document !== 'undefined' && typeof crypto !== 'undefined' && crypto.subtle);

  let dernier = -Infinity, attente = 0, aEnvoyer = null, retenus = null; // retenus : ce que le serveur a garde de notre ligne, { id, pts }
  async function partir() {
    attente = 0; const l = aEnvoyer; aEnvoyer = null; dernier = Date.now(); if (!l) return;
    try {
      const { id, sceau, ...corps } = l, { statut, m } = await demander(`/${id}`, { method: 'PUT', headers: { Authorization: `Bearer ${await forger(id, sceau)}`, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
      if (statut === 200) retenus = { id, pts: m.pts }; else console.warn('Ligne du classement refusee', statut, m && m.erreur);
    } catch (err) { console.warn('Classement injoignable', err); }
  }
  /** Laisse sa ligne, ou la met a jour. c : CLASSE.lire(partie) ; carte : son avis de recherche, CLASSE.carte. Sans nom, sans sceau ou sans rien a montrer, rien ne part. Plusieurs d'affilee : seule la derniere part. */
  function annoncer({ id, sceau, nom, pts, gagnes, perdus, saison }, carte) {
    if (!id || !nom || id === ROBOT || !(gagnes + perdus || vaut(carte)) || !sceau) return false;
    aEnvoyer = { id, sceau, nom, pts, gagnes, perdus, saison: saison ? saison.n : 1, carte: carte || null }; if (possible() && !attente) attente = setTimeout(partir, Math.max(0, dernier + PAUSE - Date.now())); return true;
  }
  /** Ecoute tout le classement. surListe(lignes) a chaque lecture. Rend { fermer(), joint() } ; joint : la derniere lecture a marche. */
  function suivre(surListe) {
    let ferme = false, joint = false, reveil = 0;
    async function tour() {
      try { const { statut, m } = await demander(''); joint = statut === 200; if (joint && !ferme) surListe((Array.isArray(m.lignes) ? m.lignes : []).slice(0, LIGNES).map(relire).filter(Boolean)); } catch (err) { joint = false; console.warn('Classement injoignable', err); }
      if (!ferme) reveil = setTimeout(tour, RELIRE);
    }
    if (possible()) tour(); return { fermer() { ferme = true; clearTimeout(reveil); }, joint: () => joint };
  }
  /** Vrai si le serveur compte encore moins de points que nous : des duels joues sans reseau, qu'il rattrape au fil des jours. */
  const enRetard = ({ id, pts }) => Boolean(retenus && retenus.id === id && retenus.pts < pts);

  return { ADRESSE: 'https://cap-tempete.rouks.workers.dev', OUBLI, ROBOT, PAUSE, relire, forger, annoncer, suivre, enRetard };
})(typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'));
if (typeof module !== 'undefined') module.exports = MONDIAL;
