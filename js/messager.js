// Le messager : porte de petits messages d'un joueur a l'autre. Le site ne sait qu'afficher des fichiers ; des relais publics font donc passer le courrier (MQTT 3.1.1 sur WebSocket).
// Tout part par tous les relais a la fois, et n'est lu qu'une fois : si l'un tombe, les autres suffisent. Rien n'est garanti : c'est rencontre.js qui renvoie ce qui s'est perdu, et qui chiffre.
// Un message peut aussi rester chez le relais (garder) : qui ecoute ce sujet plus tard le recoit aussitot. Un seul par sujet, le dernier ; le relais peut l'oublier.
// Pour passer sur un relais a soi, il suffit de changer ADRESSES : recherche/outils/publier.py n'autorise la page a joindre que celles-la.
var MESSAGER = (function () {
  'use strict';

  const ADRESSES = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt',
  ];
  const MEMOIRE = ADRESSES.slice(1); // ceux qui gardent vraiment un message : emqx accepte, mais n'en fait rien (essaye le 27/12/2026)
  const VIE = 40, POIDS_MAX = 48 * 1024, MARQUE = 8, SOUVENIRS = 600; // VIE : en s, le relais nous oublie sans nouvelles ; POIDS_MAX : d'un message, en octets ; MARQUE : le numero au hasard qui evite de lire deux fois
  const REPRISES = [1000, 2000, 4000, 8000]; // en ms, avant de rappeler un relais qui a raccroche
  const OUVRIR = 0x10, OUVERT = 2, PORTER = 0x30, GARDER = 0x31, ECOUTER = 0x82, TAIRE = 0xa2, PING = 0xc0, PARTIR = 0xe0;

  // --- l'ecriture des paquets -------------------------------------------------------------------
  const plume = new TextEncoder(), loupe = new TextDecoder();
  const hasard = (n) => crypto.getRandomValues(new Uint8Array(n)), enHexa = (o) => Array.from(o, (x) => x.toString(16).padStart(2, '0')).join('');
  function coller(...l) { const o = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let ou = 0; l.forEach((x) => { o.set(x, ou); ou += x.length; }); return o; }
  const mot = (texte) => { const o = plume.encode(texte); return coller([o.length >> 8, o.length & 255], o); };
  /** La longueur d'un paquet, sur un a quatre octets de sept bits. */
  function longueur(n) { const l = []; do { const bas = n % 128; n = Math.floor(n / 128); l.push(n ? bas | 128 : bas); } while (n); return l; }
  const paquet = (type, ...corps) => { const o = coller(...corps); return coller([type], longueur(o.length), o); };

  /** Coupe ce qui est arrive en paquets entiers : { paquets: [{ type, garde, corps }], reste } ; garde : c'est un mot que le relais doit garder. Un paquet trop lourd rend `reste` null : ce relais n'est pas serieux. */
  function decouper(o) {
    const paquets = []; let ou = 0;
    for (;;) {
      let n = 0, poids = 1, k = ou + 1, octet = 128; while (octet & 128) { if (k >= o.length) return { paquets, reste: o.slice(ou) }; if (k > ou + 4) return { paquets, reste: null }; octet = o[k]; n += (octet & 127) * poids; poids *= 128; k += 1; }
      if (n > POIDS_MAX * 2) return { paquets, reste: null }; if (k + n > o.length) return { paquets, reste: o.slice(ou) };
      paquets.push({ type: o[ou] >> 4, garde: Boolean(o[ou] & 1), corps: o.slice(k, k + n) }); ou = k + n;
    }
  }
  /** Un message porte par le relais : { sujet, marque, contenu }, ou null. */
  function lirePorte(corps) { if (corps.length < 2) return null; const n = (corps[0] << 8) + corps[1], suite = corps.slice(2 + n); return suite.length < MARQUE ? null : { sujet: loupe.decode(corps.slice(2, 2 + n)), marque: enHexa(suite.slice(0, MARQUE)), contenu: suite.slice(MARQUE) }; }

  // --- un relais ----------------------------------------------------------------------------------
  /** Une ligne vers un relais ; elle rappelle toute seule. sujets : ce qu'il faut ecouter ; gardes : les mots a laisser. Les deux sont partages avec les autres lignes. */
  function tirer(adresse, Prise, sujets, gardes, recevoir) {
    let prise = null, pret = false, fini = false, essais = 0, tampon = new Uint8Array(0), pouls = 0, rappel = 0, numero = 0;
    const jeter = (o) => { try { prise.send(o); return true; } catch { return false; } }; // une prise qui se ferme : la reprise s'en charge
    const suivre = (type, sujet) => { numero = numero % 65535 + 1; jeter(paquet(type, [numero >> 8, numero & 255], mot(sujet), type === ECOUTER ? [0] : [])); };
    function raccrocher() { clearInterval(pouls); pret = false; if (fini) return; clearTimeout(rappel); rappel = setTimeout(appeler, REPRISES[Math.min(essais, REPRISES.length - 1)]); essais += 1; }
    function lire({ data }) {
      const l = decouper(coller(tampon, new Uint8Array(data))); if (!l.reste) { prise.close(); return; } tampon = l.reste;
      l.paquets.forEach(({ type, corps }) => {
        if (type === OUVERT) { if (corps[1]) { prise.close(); return; } pret = true; essais = 0; sujets.forEach((_, sujet) => suivre(ECOUTER, sujet)); gardes.forEach((o) => jeter(o)); }
        if (type === PORTER >> 4) { const m = lirePorte(corps); if (m) recevoir(m); }
      });
    }
    function appeler() {
      tampon = new Uint8Array(0); try { prise = new Prise(adresse, 'mqtt'); } catch (err) { console.info('Relais refusé', adresse, err.message); raccrocher(); return; }
      prise.binaryType = 'arraybuffer'; prise.onmessage = lire; prise.onclose = raccrocher; prise.onerror = () => {}; // la fermeture suit toujours une erreur
      prise.onopen = () => { jeter(paquet(OUVRIR, mot('MQTT'), [4, 2, 0, VIE], mot('ct' + enHexa(hasard(10))))); clearInterval(pouls); pouls = setInterval(() => jeter(new Uint8Array([PING, 0])), VIE * 500); };
    }
    appeler();
    return { pret: () => pret, porter: (o) => pret && jeter(o), ecouter: (s) => pret && suivre(ECOUTER, s), taire: (s) => pret && suivre(TAIRE, s), fermer: () => { fini = true; clearInterval(pouls); clearTimeout(rappel); if (pret) jeter(new Uint8Array([PARTIR, 0])); pret = false; prise.close(); } };
  }

  /**
   * Ouvre le courrier. Rend { ecouter(sujet, fn) => cesser, publier(sujet, octets), garder(sujet, octets), effacer(sujet), ouverts(), fermer() }.
   * ecouter : un sujet fini par « /+ » les prend tous a cet etage ; fn(contenu, sujet). garder : laisse un mot chez les relais, meme ceux qui repondront plus tard ; effacer : le retire.
   * Rien ne part, et personne n'est joint, tant que cette fonction n'est pas appelee.
   */
  function ouvrir({ adresses = ADRESSES, Prise = WebSocket } = {}) {
    const sujets = new Map(), gardes = new Map(), vus = new Set();
    const etage = (sujet) => sujet.slice(0, sujet.lastIndexOf('/') + 1) + '+', oreilles = (sujet) => [sujet, etage(sujet)].flatMap((s) => [...(sujets.get(s) || [])]);
    function recevoir({ sujet, marque, contenu }) {
      const qui = oreilles(sujet); if (vus.has(marque) || !qui.length || contenu.length > POIDS_MAX) return; vus.add(marque); if (vus.size > SOUVENIRS) vus.delete(vus.values().next().value);
      qui.forEach((fn) => { try { fn(contenu, sujet); } catch (err) { console.warn('Message mal lu', err); } });
    }
    const lignes = adresses.map((a) => tirer(a, Prise, sujets, gardes, recevoir));
    const laisser = (sujet, corps) => { const o = paquet(GARDER, mot(sujet), ...corps); gardes.set(sujet, o); return lignes.filter((l) => l.porter(o)).length; };
    return {
      ecouter(sujet, fn) {
        if (!sujets.has(sujet)) { sujets.set(sujet, new Set()); lignes.forEach((l) => l.ecouter(sujet)); } sujets.get(sujet).add(fn);
        return () => { const s = sujets.get(sujet); if (!s || !s.delete(fn) || s.size) return; sujets.delete(sujet); lignes.forEach((l) => l.taire(sujet)); };
      },
      publier(sujet, octets) { const o = paquet(PORTER, mot(sujet), hasard(MARQUE), octets); return lignes.filter((l) => l.porter(o)).length; },
      garder: (sujet, octets) => laisser(sujet, [hasard(MARQUE), octets]), effacer: (sujet) => laisser(sujet, []), // un mot vide : le relais oublie le sujet
      ouverts: () => lignes.filter((l) => l.pret()).length,
      fermer() { lignes.forEach((l) => l.fermer()); sujets.clear(); gardes.clear(); },
    };
  }

  return { ADRESSES, MEMOIRE, POIDS_MAX, decouper, paquet, mot, lirePorte, coller, hasard, enHexa, ouvrir };
})();
if (typeof module !== 'undefined') module.exports = MESSAGER;
