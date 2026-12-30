// Le nuage : garde une partie sur le serveur du jeu, pour la retrouver sur un autre appareil. Ici, le code, le chiffrement et les envois ; quand envoyer et quoi garder : jumelage.js.
// Le code du joueur ne quitte jamais ses appareils. On en tire trois choses, impossibles a remonter : l'adresse de la partie, le jeton qui y donne droit, et la cle qui la chiffre. Le serveur (serveur/src/index.mjs) ne voit que les deux premieres.
var NUAGE = (function (TELEGRAPHE) {
  'use strict';

  const SIGNES = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', LONG = 12, GROUPE = 4; // sans I, L, O ni U : on ne les confond pas en recopiant. 12 signes : 60 bits
  const SEL = 'cap-tempete/nuage/1', TOURS = 310000, IV = 12, PATIENCE = 9000, DEPLIE = 4 * 1024 * 1024; // TOURS : ce que coute chaque essai a qui voudrait deviner un code ; PATIENCE : en ms
  const plume = new TextEncoder(), loupe = new TextDecoder(), hasard = (n) => crypto.getRandomValues(new Uint8Array(n));
  const enHexa = (o) => Array.from(new Uint8Array(o), (x) => x.toString(16).padStart(2, '0')).join('');
  const enTexte = (o) => { let s = ''; for (let k = 0; k < o.length; k += 8192) s += String.fromCharCode(...o.subarray(k, k + 8192)); return btoa(s); }, enOctets = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

  // --- le code ----------------------------------------------------------------------------------
  const nouveauCode = () => Array.from(hasard(LONG), (x) => SIGNES[x % SIGNES.length]).join('');
  /** Ce que le joueur a tape, ou null si ce n'est pas un code. Les espaces, les tirets et la casse ne comptent pas. */
  function lireCode(saisie) { const c = String(saisie || '').toUpperCase().replace(/[\s\-_.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return c.length === LONG && [...c].every((x) => SIGNES.includes(x)) ? c : null; }
  const direCode = (code) => code.match(new RegExp(`.{${GROUPE}}`, 'g')).join('-');

  /** Les cles d'un code : { id, jeton, cle }. Volontairement lent (un tiers de seconde sur un telephone) : on les garde pour la seance. */
  async function forger(code) {
    const mot = await crypto.subtle.importKey('raw', plume.encode(code), 'PBKDF2', false, ['deriveBits']), graine = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: plume.encode(SEL), iterations: TOURS }, mot, 256);
    const base = await crypto.subtle.importKey('raw', graine, 'HKDF', false, ['deriveBits', 'deriveKey']), part = (nom) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: plume.encode(nom) });
    const [id, jeton, cle] = await Promise.all([crypto.subtle.deriveBits(part('adresse'), base, 128), crypto.subtle.deriveBits(part('acces'), base, 256), crypto.subtle.deriveKey(part('chiffre'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])]);
    return { id: enHexa(id), jeton: enHexa(jeton), cle };
  }

  // --- le pli -----------------------------------------------------------------------------------
  const scelle = (cles, iv, revision) => ({ name: 'AES-GCM', iv, additionalData: plume.encode(`${cles.id}|${revision}`) }); // la revision fait partie du sceau : le serveur ne peut pas rendre une vieille partie pour une neuve
  async function fermer(cles, contenu, revision) { const iv = hasard(IV), corps = await TELEGRAPHE.passer(plume.encode(contenu), new CompressionStream('gzip')); return enTexte(TELEGRAPHE.coller(iv, new Uint8Array(await crypto.subtle.encrypt(scelle(cles, iv, revision), cles.cle, corps)))); }
  async function ouvrir(cles, pli, revision) { const o = enOctets(pli), iv = o.slice(0, IV); return loupe.decode(await TELEGRAPHE.passer(new Uint8Array(await crypto.subtle.decrypt(scelle(cles, iv, revision), cles.cle, o.slice(IV))), new DecompressionStream('gzip'), DEPLIE)); }

  // --- le serveur ---------------------------------------------------------------------------------
  /** Une panne : raison vaut « reseau », « doucement » (trop d'envois), « panne » ou « abime ». */
  class Panne extends Error { constructor(raison) { super(`Nuage : ${raison}`); this.raison = raison; } }
  async function demander(cles, methode, { suite = '', corps, presse = false } = {}) {
    const arret = new AbortController(), limite = setTimeout(() => arret.abort(), PATIENCE);
    try {
      const r = await fetch(`${NUAGE.ADRESSE}/v1/partie/${cles.id}${suite}`, { method: methode, headers: { Authorization: `Bearer ${cles.jeton}`, ...(corps ? { 'Content-Type': 'application/json' } : {}) }, ...(corps ? { body: JSON.stringify(corps) } : {}), keepalive: presse, signal: arret.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (r.status === 429) throw new Panne('doucement'); if (r.status >= 500 || [400, 401, 403, 405, 413].includes(r.status)) throw new Panne('panne'); return { statut: r.status, m: r.status === 204 ? null : await r.json() };
    } catch (err) { throw err instanceof Panne ? err : new Panne('reseau'); } finally { clearTimeout(limite); }
  }
  /** Ce que garde le serveur. depuis : la revision qu'on a deja. { etat: 'pareil' | 'absent' | 'coupe' } ou { etat: 'neuf', revision, quand, contenu }. */
  async function lire(cles, depuis = null) {
    const { statut, m } = await demander(cles, 'GET', { suite: depuis === null ? '' : `?depuis=${depuis}` });
    if (statut === 204) return { etat: 'pareil' }; if (statut === 404) return { etat: 'absent' }; if (statut === 410) return { etat: 'coupe' };
    try { return { etat: 'neuf', revision: m.revision, quand: m.quand, contenu: await ouvrir(cles, m.corps, m.revision) }; } catch (err) { console.warn('Partie du nuage illisible', err); throw new Panne('abime'); }
  }
  /** Envoie la partie par-dessus la revision qu'on connait (0 : la premiere fois). presse : la page se ferme. { etat: 'fait', revision, quand } ou { etat: 'depassee' | 'absent' | 'coupe' }. */
  async function envoyer(cles, contenu, revision, { presse = false } = {}) {
    const { statut, m } = await demander(cles, 'PUT', { corps: { revision, corps: await fermer(cles, contenu, revision + 1) }, presse });
    return statut === 409 ? { etat: 'depassee' } : statut === 404 ? { etat: 'absent' } : statut === 410 ? { etat: 'coupe' } : { etat: 'fait', revision: m.revision, quand: m.quand };
  }
  /** Efface la partie du serveur. L'autre appareil l'apprend, et garde la sienne. */
  async function couper(cles) { await demander(cles, 'DELETE'); }

  /** Faux tant que le serveur n'est pas en place, ou si ce navigateur est trop vieux : le jeu n'en parle pas. */
  const possible = () => Boolean(NUAGE.ADRESSE && typeof fetch === 'function' && typeof CompressionStream === 'function' && typeof crypto !== 'undefined' && crypto.subtle);

  return { ADRESSE: 'https://cap-tempete.rouks.workers.dev', LONG, Panne, nouveauCode, lireCode, direCode, forger, fermer, ouvrir, lire, envoyer, couper, possible };
})(typeof TELEGRAPHE !== 'undefined' ? TELEGRAPHE : require('./telegraphe.js'));
if (typeof module !== 'undefined') module.exports = NUAGE;
