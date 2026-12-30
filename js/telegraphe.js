// Le telegraphe : porte le releve des combats (releve.js) jusqu'a l'auteur du jeu, tout seul. Il n'y a pas de serveur : le pli reste chez les relais publics, et META.html le lit quand il veut.
// Le pli est ferme pour une seule personne (ECDH P-256, puis AES-GCM) : la page n'a que la cle qui ferme. Celle qui ouvre n'est ni dans le jeu ni en ligne, voir recherche/33-statistiques.md.
// Un pli par joueur, sous un numero au hasard ; le nouveau remplace l'ancien.
var TELEGRAPHE = (function (MESSAGER, RENCONTRE) {
  'use strict';

  const CLE = 'BFb25lN1UGn2+aOgwjiirok8ygJzxy5pkqmxCbhms8wuFnwNb69Fn6t4NMHeTgt9yLs0uKGcYHuF7zv799bx26E='; // la cle publique de l'auteur, faite par recherche/outils/cle_meta.cjs
  const ETAGE = `${RENCONTRE.BASE}/m/`, POIDS = 20 * 1024, DEPLIE = 4 * 1024 * 1024; // POIDS : d'un pli, en octets, ce que les relais gardent sans broncher ; DEPLIE : on ne lit rien de plus gros
  const PATIENCE = 12000, SUITE = 1500, CLE_LONG = 65, IV = 12; // en ms. PATIENCE : pour joindre un relais ; SUITE : apres le premier, pour laisser le second repondre
  const { coller, hasard } = MESSAGER, enTexte = (o) => btoa(String.fromCharCode(...o)), sel = (carnet) => `meta ${carnet}`;

  /** Fait passer des octets dans un flux. max : au-dela, on refuse. */
  async function passer(octets, flux, max = Infinity) {
    const lecteur = new Blob([octets]).stream().pipeThrough(flux).getReader(), l = []; let poids = 0;
    for (;;) { const { done, value } = await lecteur.read(); if (done) return coller(...l); poids += value.length; if (poids > max) { await lecteur.cancel(); throw new Error('pli trop gros'); } l.push(value); }
  }
  const serrer = (m) => passer(RENCONTRE.ecrire(m), new CompressionStream('gzip'));

  /** Ferme un paquet { format, carnet, combats }. S'il est trop lourd, les combats les plus vieux restent la. */
  async function fermer(paquet, cle = CLE) {
    let { combats } = paquet, corps = await serrer(paquet); while (corps.length > POIDS - 200 && combats.length > 1) { combats = combats.slice(Math.ceil(combats.length * 0.2)); corps = await serrer({ ...paquet, combats }); }
    const { prive, cle: publique } = await RENCONTRE.trousseau(), secret = await RENCONTRE.secret(prive, cle, sel(paquet.carnet)), iv = hasard(IV);
    return coller(Uint8Array.from(atob(publique), (c) => c.charCodeAt(0)), iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, secret, corps)));
  }
  /** Ouvre un pli recu : le paquet, ou null s'il n'est pas pour nous, abime, ou range sous un autre numero. */
  async function ouvrir(octets, carnet, prive) {
    if (octets.length <= CLE_LONG + IV) return null;
    try { const secret = await RENCONTRE.secret(prive, enTexte(octets.slice(0, CLE_LONG)), sel(carnet)), corps = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: octets.slice(CLE_LONG, CLE_LONG + IV) }, secret, octets.slice(CLE_LONG + IV))), m = RENCONTRE.lire(await passer(corps, new DecompressionStream('gzip'), DEPLIE)); return m && m.carnet === carnet ? m : null; } catch { return null; }
  }

  const memes = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);
  /** Ouvre une ligne, y depose un mot, attend de le voir revenir, et raccroche. Vrai si un relais l'a bien recu. */
  function deposer(sujet, mot, { courrier = () => MESSAGER.ouvrir({ adresses: MESSAGER.MEMOIRE }) } = {}) {
    return new Promise((ok) => {
      const c = courrier(); let vu = false; const finir = () => { clearTimeout(limite); c.fermer(); ok(vu); }, limite = setTimeout(finir, PATIENCE);
      c.ecouter(sujet, (o) => { if (!vu && memes(o, mot)) { vu = true; setTimeout(finir, SUITE); } }); c.garder(sujet, mot);
    });
  }
  /** Envoie le releve. Vrai s'il est arrive. */
  async function poster(paquet, options) { return deposer(ETAGE + paquet.carnet, await fermer(paquet), options); }
  /** Retire le pli de ce joueur de chez les relais. */
  function effacer(carnet, { courrier = () => MESSAGER.ouvrir({ adresses: MESSAGER.MEMOIRE }) } = {}) { return new Promise((ok) => { const c = courrier(); c.effacer(ETAGE + carnet); setTimeout(() => { const joints = c.ouverts(); c.fermer(); ok(joints > 0); }, PATIENCE / 2); }); }

  return { CLE, ETAGE, POIDS, coller, passer, fermer, ouvrir, poster, effacer };
})(typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'), typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'));
if (typeof module !== 'undefined') module.exports = TELEGRAPHE;
