// Se trouver, puis se parler : deux joueurs sans serveur a eux. Rien ici ne connait les regles du combat, ni l'affichage.
// Le salon : chacun s'y annonce (nom, points, version des regles) tant qu'il est sur la page du classe. Celui qui cherche y trouve l'autre ; le plus petit numero des deux propose, l'autre accepte.
// Le canal : un fil a deux, chiffre (ECDH P-256, puis AES-GCM), ou chaque message arrive une fois, et dans l'ordre. Les relais ne voient passer que du bruit.
// Tout ce qui vient d'ailleurs est relu champ par champ : n'importe qui peut ecrire sur un relais public.
var RENCONTRE = (function (MESSAGER) {
  'use strict';

  const BASE = 'cap-tempete/v1', NOM_MAX = 14, POINTS_MAX = 99999, PRESENTS_MAX = 60, CARTE_MAX = 400; // CARTE_MAX : en signes
  // en ms. balise : entre deux annonces ; oubli : sans nouvelles, il est parti ; defi : le temps de repondre ; accord : le temps de s'echanger les equipes ; relance : avant de renvoyer ; coeur : un signe de vie ; silence : il a disparu ; vidange : pour finir de livrer
  const TEMPS = { pas: 400, balise: 2500, oubli: 12000, defi: 4000, accord: 9000, boude: 6000, relance: 900, coeur: 2500, silence: 25000, vidange: 6000 };
  const ECART = { depart: 250, parSeconde: 60 }; // les points d'ecart admis, et ce qu'on y ajoute a chaque seconde d'attente : a 15 s, tout le monde convient

  const { coller, hasard, enHexa } = MESSAGER, plume = new TextEncoder(), loupe = new TextDecoder('utf-8', { fatal: true });
  const enTexte = (o) => btoa(String.fromCharCode(...o)), enOctets = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const ecrire = (m) => plume.encode(JSON.stringify(m)); function lire(o) { try { const m = JSON.parse(loupe.decode(o)); return m && typeof m === 'object' && !Array.isArray(m) ? m : null; } catch { return null; } }

  // --- relire ce qui arrive -----------------------------------------------------------------------
  const estNumero = (t) => typeof t === 'string' && /^[0-9a-f]{16}$/.test(t), estDuel = (t) => typeof t === 'string' && /^[0-9a-f]{32}$/.test(t), estCle = (t) => typeof t === 'string' && /^[A-Za-z0-9+/]{87}=$/.test(t);
  /** Un nom montrable : lettres, chiffres, espaces et quelques signes, 14 au plus. Vide s'il n'en reste rien. */
  const nommer = (t) => (typeof t === 'string' ? t : '').normalize('NFC').replace(/[^\p{L}\p{N} '._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NOM_MAX).trim();
  /** Son avis de recherche, tel quel : RENOMMEE le relit. Trop lourd, il est laisse de cote. */
  const lireCarte = (c) => (c && typeof c === 'object' && !Array.isArray(c) && JSON.stringify(c).length <= CARTE_MAX ? c : null);
  /** Ce qu'un joueur dit de lui, ou null si ca ne tient pas debout. */
  function lireBalise(m) {
    if (!m || !estNumero(m.id) || !estCle(m.cle) || typeof m.regles !== 'string' || !/^[0-9a-z]{4,16}$/.test(m.regles)) return null; const nom = nommer(m.nom); if (!nom || !Number.isInteger(m.pts) || m.pts < 0 || m.pts > POINTS_MAX) return null;
    return { id: m.id, nom, pts: m.pts, regles: m.regles, cle: m.cle, cherche: m.cherche === true, depuis: Number.isFinite(m.depuis) ? Math.max(0, Math.min(600, m.depuis)) : 0, carte: lireCarte(m.carte) };
  }
  /** Vrai si leurs points sont assez proches, vu le temps que l'un des deux attend deja. */
  const convient = (a, b) => Math.abs(a.pts - b.pts) <= ECART.depart + ECART.parSeconde * Math.max(a.depuis, b.depuis);

  // --- le secret ------------------------------------------------------------------------------------
  const COURBE = { name: 'ECDH', namedCurve: 'P-256' };
  async function trousseau() { const { privateKey, publicKey } = await crypto.subtle.generateKey(COURBE, false, ['deriveBits']); return { prive: privateKey, cle: enTexte(new Uint8Array(await crypto.subtle.exportKey('raw', publicKey))) }; }
  /** La cle que seuls ces deux-la peuvent calculer, pour ce duel-la. */
  async function secret(prive, cle, duel) {
    const autre = await crypto.subtle.importKey('raw', enOctets(cle), COURBE, false, []), brut = await crypto.subtle.deriveBits({ name: 'ECDH', public: autre }, prive, 256), base = await crypto.subtle.importKey('raw', brut, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: plume.encode(duel), info: plume.encode(BASE) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  // --- le canal -------------------------------------------------------------------------------------
  const IV = 12;
  /**
   * Un fil a deux. cote : 0 ou 1, chacun le sien. Rend { envoyer(m), brancher(surMessage, surFin), finir(), fermer() }.
   * brancher(null, null) : plus personne n'ecoute, et ce qui arrive attend le prochain. Sans cela, ce qu'envoie un joueur en avance se perdrait.
   * surFin(cause) : 'silence', l'autre ne donne plus signe de vie ; 'coupure', c'est nous qui ne joignons plus aucun relais. finir : livre ce qui reste, puis ferme.
   */
  function ouvrirCanal({ messager, duel, cle, cote, temps = TEMPS }) {
    const sujet = `${BASE}/d/${duel}`, attente = new Map(), avance = new Map(), garde = []; let prochain = 1, attendu = 1, vu = Date.now(), parle = 0, lecteur = null, surFin = null, ferme = false, limite = 0;
    async function emettre(n, m) {
      parle = Date.now(); const iv = hasard(IV), clair = ecrire({ n, a: attendu - 1, ...(n ? { m } : {}) });
      const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new Uint8Array([cote]) }, cle, clair)); if (!ferme) messager.publier(sujet, coller([cote], iv, chiffre));
    }
    const livrer = (m) => { if (lecteur) lecteur(m); else garde.push(m); };
    async function recevoir(o) {
      if (o.length <= IV + 1 || o[0] !== 1 - cote) return; let m; // les notres nous reviennent aussi : on les laisse
      try { m = lire(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(1, IV + 1), additionalData: new Uint8Array([1 - cote]) }, cle, o.slice(IV + 1)))); } catch { return; } // pas de lui, ou abime
      if (ferme || !m || !Number.isInteger(m.n) || !Number.isInteger(m.a) || m.n < 0) return; vu = Date.now(); [...attente.keys()].filter((n) => n <= m.a).forEach((n) => attente.delete(n));
      if (!m.n) return; if (m.n >= attendu && m.n < attendu + 64) avance.set(m.n, m.m);
      while (avance.has(attendu)) { const suite = avance.get(attendu); avance.delete(attendu); attendu += 1; livrer(suite); } emettre(0);
    }
    const taire = messager.ecouter(sujet, recevoir);
    const pouls = setInterval(() => {
      const t = Date.now(); if (limite && (t > limite || (!attente.size && t > limite - temps.vidange / 2))) { fermer(); return; }
      [...attente].filter(([, x]) => t - x.parti > temps.relance).slice(0, 8).forEach(([n, x]) => { x.parti = t; emettre(n, x.m); }); if (t - parle > temps.coeur) emettre(0);
      if (!limite && surFin && t - vu > temps.silence) { const dire = surFin; surFin = null; dire(messager.ouverts() ? 'silence' : 'coupure'); }
    }, Math.min(temps.pas, temps.relance / 2));
    function fermer() { if (ferme) return; ferme = true; clearInterval(pouls); taire(); }
    return {
      envoyer(m) { if (ferme) return; const n = prochain; prochain += 1; attente.set(n, { m, parti: Date.now() }); emettre(n, m); },
      brancher(surMessage, fin) { lecteur = surMessage; surFin = fin; vu = Date.now(); garde.splice(0).forEach(livrer); },
      finir() { if (!limite) limite = Date.now() + temps.vidange; surFin = null; }, fermer,
    };
  }

  // --- le salon -------------------------------------------------------------------------------------
  /**
   * Entre au salon. moi() : { id, nom, pts, regles, carte, equipe }, relu a chaque annonce ; equipe part a l'adversaire une fois le duel conclu.
   * surPresents(liste) : ceux qui sont la, quand ca change. surDuel({ canal, eux, cote, duel }) : on a trouve quelqu'un, son equipe est arrivee (eux.equipe, pas encore relue).
   */
  function entrer({ messager, moi, surPresents = () => {}, surDuel, temps = TEMPS }) {
    const presents = new Map(), boudes = new Map(), stops = []; let cles = null, phase = 'la', depuis = 0, annonce = 0, affaire = null, montres = '', sorti = false;
    const ecoule = () => (phase === 'la' ? 0 : (Date.now() - depuis) / 1000), chez = (id) => `${BASE}/a/${id}`, dire = (sujet, m) => messager.publier(sujet, ecrire(m));
    const fiche = () => { const { id, nom, pts, regles, carte = null } = moi(); return { id, nom, pts, regles, carte, cle: cles.cle, cherche: phase === 'cherche', depuis: Math.round(ecoule()) }; };
    function annoncer() { annonce = Date.now(); dire(`${BASE}/salon`, { t: 'la', ...fiche() }); }
    function montrer() { const l = [...presents.values()].map(({ vu, cle, depuis: d, ...x }) => x).sort((a, b) => b.pts - a.pts), dit = JSON.stringify(l); if (dit !== montres) { montres = dit; surPresents(l); } }
    function rompre() { if (affaire && affaire.canal) affaire.canal.fermer(); if (affaire) boudes.set(affaire.eux.id, Date.now() + temps.boude); affaire = null; if (phase !== 'la') phase = 'cherche'; }

    function ouirSalon(o) {
      const m = lire(o); if (!m || sorti) return; if (m.t === 'parti' && estNumero(m.id)) { presents.delete(m.id); montrer(); return; }
      const b = m.t === 'la' && lireBalise(m); if (!b || b.id === moi().id || (!presents.has(b.id) && presents.size >= PRESENTS_MAX)) return; const nouveau = !presents.has(b.id); presents.set(b.id, { ...b, vu: Date.now() }); montrer(); if (nouveau) annonce = 0; // un arrivant : on se montre tout de suite
    }
    function proposer(eux) { const duel = enHexa(hasard(16)); affaire = { eux, duel, cote: 0, limite: Date.now() + temps.defi, canal: null }; phase = 'propose'; dire(chez(eux.id), { t: 'defi', duel, ...fiche(), cherche: true }); }
    /** Les deux sont d'accord : on ouvre le fil, et chacun envoie son equipe. Tant que celle d'en face n'est pas la, rien n'est fait. */
    async function conclure(a) {
      phase = 'accord'; a.limite = Date.now() + temps.accord; let cle; try { cle = await secret(cles.prive, a.eux.cle, a.duel); } catch (err) { console.info('Clé refusée', err.message); if (affaire === a) rompre(); return; }
      if (affaire !== a || sorti) return; const canal = ouvrirCanal({ messager, duel: a.duel, cle, cote: a.cote, temps }), { equipe } = moi(); a.canal = canal; canal.envoyer({ t: 'equipe', equipe });
      canal.brancher((m) => { if (affaire !== a || !m || m.t !== 'equipe') return; affaire = null; phase = 'duel'; const { vu, cle: _, cherche, depuis: d, ...eux } = a.eux; canal.brancher(null, null); surDuel({ canal, eux: { ...eux, equipe: m.equipe }, cote: a.cote, duel: a.duel }); }, null);
    }
    function ouirMoi(o) {
      const m = lire(o); if (!m || sorti || !estDuel(m.duel)) return;
      if (m.t === 'defi') {
        const eux = lireBalise(m); if (!eux || eux.id === moi().id) return; if (phase !== 'cherche' || eux.regles !== moi().regles) { dire(chez(eux.id), { t: 'non', duel: m.duel }); return; }
        affaire = { eux, duel: m.duel, cote: 1, limite: 0, canal: null }; dire(chez(eux.id), { t: 'oui', duel: m.duel }); conclure(affaire); return;
      }
      if (phase !== 'propose' || !affaire || affaire.duel !== m.duel) return; if (m.t === 'oui') conclure(affaire); else if (m.t === 'non') rompre();
    }
    function battre() {
      if (!cles || sorti || phase === 'duel') return; const t = Date.now(); presents.forEach((x, id) => { if (t - x.vu > temps.oubli) presents.delete(id); }); montrer();
      if (affaire && affaire.limite && t > affaire.limite) rompre(); if (t - annonce > temps.balise) annoncer(); if (phase !== 'cherche') return;
      const ici = fiche(), l = [...presents.values()].filter((x) => x.cherche && x.regles === ici.regles && ici.id < x.id && !(boudes.get(x.id) > t) && convient(ici, x)).sort((a, b) => Math.abs(a.pts - ici.pts) - Math.abs(b.pts - ici.pts)); if (l.length) proposer(l[0]);
    }
    const horloge = setInterval(battre, temps.pas);
    trousseau().then((c) => { if (sorti) return; cles = c; stops.push(messager.ecouter(`${BASE}/salon`, ouirSalon), messager.ecouter(chez(moi().id), ouirMoi)); battre(); }).catch((err) => console.warn('Pas de clé : le salon reste fermé', err));
    return {
      chercher() { if (phase !== 'la') return; phase = 'cherche'; depuis = Date.now(); annonce = 0; battre(); },
      /** Ne cherche plus. Rend faux s'il est trop tard : un duel est conclu. */
      cesser() { if (phase === 'duel') return false; rompre(); boudes.clear(); phase = 'la'; annonce = 0; battre(); return true; },
      depuis: ecoule, enAffaire: () => phase === 'accord' || phase === 'duel',
      sortir() { if (sorti) return; sorti = true; clearInterval(horloge); if (affaire && affaire.canal) affaire.canal.fermer(); if (cles) dire(`${BASE}/salon`, { t: 'parti', id: moi().id }); stops.forEach((f) => f()); },
    };
  }

  return { BASE, NOM_MAX, TEMPS, ECART, ecrire, lire, estNumero, nommer, lireCarte, lireBalise, convient, trousseau, secret, ouvrirCanal, entrer };
})(typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'));
if (typeof module !== 'undefined') module.exports = RENCONTRE;
