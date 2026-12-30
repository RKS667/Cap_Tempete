// Le jumelage : la meme partie sur deux appareils, sans fichier a porter. Une place reliee envoie sa partie au nuage (nuage.js) a chaque progres, et reprend celle de l'autre appareil quand il a joue.
// localgameop.liens.v1 : { [place]: { code, revision, quand, partie, traversee, vol } }. partie et traversee : l'empreinte de ce qui est parti ou arrive en dernier ; si la partie d'ici n'est plus la meme, on a joue depuis. vol : les empreintes des envois dont on n'a pas eu de nouvelles ; si le nuage garde l'une d'elles, c'est la notre.
// Deux appareils qui ont joue chacun de leur cote : le jeu ne choisit jamais seul, et celle qu'on ne garde pas va dans une place libre.
var JUMELAGE = (function (NUAGE, PLACES, BAGAGES, TRAVERSEE, CLASSE) {
  'use strict';

  const CLE = 'localgameop.liens.v1', CALME = 4000, ECART = 20000, REPLI = 5; // en ms. CALME : apres un progres, on attend que ca se pose ; ECART : au moins ca entre deux envois, deux fois plus a chaque echec, REPLI fois au plus : un serveur en panne n'est pas harcele
  const REFUS = {
    code: `Ce n'est pas un code : il a ${NUAGE.LONG} lettres et chiffres.`, inconnu: 'Aucune partie ne répond à ce code. Vérifie-le sur ton autre appareil.', coupe: 'Ce code ne sert plus : le lien a été coupé. Crée-en un autre depuis ton autre appareil.',
    reseau: 'Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.', doucement: 'Trop d\'essais d\'un coup. Attends une minute, puis réessaie.', panne: 'Le serveur a un souci. Ta partie est bien sur cet appareil : réessaie plus tard.', abime: 'La partie reçue est abîmée. Réessaie depuis ton autre appareil.', vide: 'Il n\'y a pas de partie à relier ici.',
    recent: 'Ton autre appareil a une version plus récente du jeu. Recharge la page, puis réessaie.',
  };
  const direPanne = (err) => { if (!(err instanceof NUAGE.Panne)) console.error('Jumelage', err); return REFUS[err.raison] || REFUS.panne; };

  const direRefus = (raison) => (raison === BAGAGES.REFUS.recent ? REFUS.recent : raison === BAGAGES.REFUS.pris || raison === BAGAGES.REFUS.plein ? raison : REFUS.abime); // les mots de bagages.js parlent d'un fichier

  // --- les liens ----------------------------------------------------------------------------------
  function liens() { try { const l = JSON.parse(localStorage.getItem(CLE)); return l && typeof l === 'object' ? Object.fromEntries(Object.entries(l).filter(([n, x]) => Number(n) >= 1 && Number(n) <= PLACES.NOMBRE && x && NUAGE.lireCode(x.code) === x.code && Number.isInteger(x.revision))) : {}; } catch (err) { console.warn('Liens illisibles', err); return {}; } }
  function ranger(l) { try { localStorage.setItem(CLE, JSON.stringify(l)); return true; } catch (err) { console.warn('Liens non enregistrés', err); return false; } }
  const lien = (n) => liens()[n] || null, noter = (n, x) => ranger({ ...liens(), [n]: { ...lien(n), ...x } });
  /** Cette place n'est plus reliee, ici seulement. */
  function oublier(n) { const { [n]: _, ...reste } = liens(); ranger(reste); }

  const forges = new Map(), cles = (code) => { if (!forges.has(code)) forges.set(code, NUAGE.forger(code)); return forges.get(code); };
  /** Ce qu'il y a dans cette place, en empreintes. */
  const ici = (n) => { const texte = PLACES.texteDe(n); return { texte, partie: texte ? CLASSE.resumer(texte) : '', traversee: CLASSE.resumer(JSON.stringify(TRAVERSEE.charger())) }; };

  const VOLS = 8, enVol = (l, elle) => Boolean(elle) && (l.vol || []).includes(elle);

  // --- une chose a la fois --------------------------------------------------------------------------
  let file = Promise.resolve(); const aSonTour = (fn) => { const r = file.then(fn); file = r.catch(() => {}); return r; };

  async function pousser(n, { presse = false, reprise = false } = {}) {
    const l = lien(n), f = l && BAGAGES.fichier(n), la = ici(n); if (!f) return 'rien'; noter(n, { vol: [...new Set([...(l.vol || []), la.partie])].slice(-VOLS) });
    const r = await NUAGE.envoyer(await cles(l.code), f.contenu, l.revision, { presse }); if (!lien(n)) return 'rien'; // efface entre-temps
    if (r.etat === 'fait') { noter(n, { revision: r.revision, quand: r.quand, partie: la.partie, traversee: la.traversee, vol: [] }); return 'envoye'; }
    if (r.etat === 'coupe') { oublier(n); return 'coupe'; }
    if (r.etat === 'absent' && l.revision && !reprise) { noter(n, { revision: 0 }); return pousser(n, { presse, reprise: true }); } // le serveur l'a oubliee : on la lui rend
    if (r.etat === 'depassee' && !reprise) { // peut-etre un envoi d'ici, arrive sans que sa reponse nous revienne
      const x = await NUAGE.lire(await cles(l.code), l.revision), lu = x.etat === 'neuf' ? BAGAGES.lire(x.contenu) : null, elle = lu && !lu.refus ? CLASSE.resumer(lu.texte) : '';
      if (lien(n) && enVol(l, elle)) { noter(n, { revision: x.revision, quand: x.quand, partie: elle }); return pousser(n, { presse, reprise: true }); }
    }
    return 'depassee';
  }
  function recevoir(n, lu, r) {
    if (!PLACES.remplacer(n, lu.texte)) return { etat: 'refus', raison: BAGAGES.REFUS.plein }; TRAVERSEE.sauver(TRAVERSEE.reunir(TRAVERSEE.charger(), lu.traversee));
    noter(n, { revision: r.revision, quand: r.quand, partie: CLASSE.resumer(lu.texte), traversee: CLASSE.resumer(JSON.stringify(lu.traversee)), vol: [] }); return { etat: 'recu', nom: lu.nom };
  }

  /**
   * Met la place n d'accord avec le nuage. avant() : appele juste avant de remplacer la partie d'ici ; s'il rend faux, elle reste.
   * { etat } : 'seul' (pas reliee), 'pareil', 'envoye', 'recu', 'retenu' (avant a dit non), 'coupe', 'refus' (avec raison), ou 'conflit' : les deux appareils ont joue, voir trancher.
   */
  async function accorderVraiment(n, avant, encore = true) {
    const l = lien(n); if (!l) return { etat: 'seul' }; const r = await NUAGE.lire(await cles(l.code), l.revision); let la = ici(n); const joue = Boolean(la.texte) && la.partie !== l.partie; if (!lien(n)) return { etat: 'seul' };
    if (r.etat === 'coupe') { oublier(n); return { etat: 'coupe' }; }
    if (r.etat === 'neuf') {
      const lu = BAGAGES.lire(r.contenu); if (lu.refus) return { etat: 'refus', raison: direRefus(lu.refus) }; const elle = CLASSE.resumer(lu.texte);
      if (elle === la.partie || (joue && (elle === l.partie || enVol(l, elle)))) { // la meme partie, celle d'ou l'on est parti, ou un envoi d'ici arrive sans que sa reponse nous revienne
        TRAVERSEE.sauver(TRAVERSEE.reunir(TRAVERSEE.charger(), lu.traversee)); la = ici(n); noter(n, { revision: r.revision, quand: r.quand, partie: elle, traversee: CLASSE.resumer(JSON.stringify(lu.traversee)), vol: [] });
      }
      else if (!joue && (r.revision > l.revision || !la.texte)) { if (avant && avant() === false) return { etat: 'retenu' }; return recevoir(n, lu, r); }
      else return { etat: 'conflit', ici: PLACES.lire(n).partie, la: PLACES.comprendre(lu.texte), lu, contenu: r.contenu, revision: r.revision, quand: r.quand };
    }
    if (r.etat === 'absent') noter(n, { revision: 0, partie: '' }); const x = lien(n); if (r.etat !== 'absent' && la.partie === x.partie && la.traversee === x.traversee) return { etat: 'pareil' };
    const etat = await pousser(n); return etat === 'depassee' && encore ? accorderVraiment(n, avant, false) : { etat: etat === 'depassee' ? 'pareil' : etat };
  }
  const accorder = (n, { avant = null } = {}) => aSonTour(async () => { const r = await accorderVraiment(n, avant); if (ecartee === n && !['conflit', 'retenu', 'refus'].includes(r.etat)) ecartee = 0; return r; });

  /** Le joueur a choisi : 'ici' ou 'la'. L'autre partie va dans une place libre. { etat, rangee: la place ou elle est, ou null, perdue: ce qu'il faut proposer en fichier s'il n'y a plus de place } */
  const trancher = (n, choix, c) => aSonTour(async () => {
    ecartee = 0; const libre = PLACES.libre(), enTrop = choix === 'la' ? PLACES.texteDe(n) : c.lu.texte, perdue = libre ? null : choix === 'la' ? BAGAGES.fichier(n) : { ...BAGAGES.fichier(n), contenu: c.contenu }, rangee = libre && PLACES.deposer(libre, enTrop) ? libre : null;
    if (choix === 'la') return { ...recevoir(n, c.lu, c), rangee, perdue };
    noter(n, { revision: c.revision, partie: '' }); return { etat: await pousser(n), rangee, perdue };
  });

  // --- relier, rejoindre, couper --------------------------------------------------------------------
  /** Relie la partie de la place n. { code } ou { refus }. */
  const relier = (n) => aSonTour(async () => {
    const deja = lien(n); if (deja) return { code: deja.code }; if (!BAGAGES.fichier(n)) return { refus: REFUS.vide }; const code = NUAGE.nouveauCode();
    try { const la = ici(n), r = await NUAGE.envoyer(await cles(code), BAGAGES.fichier(n).contenu, 0); if (r.etat !== 'fait') return { refus: REFUS.panne }; if (!noter(n, { code, revision: r.revision, quand: r.quand, partie: la.partie, traversee: la.traversee, vol: [] })) return { refus: BAGAGES.REFUS.plein }; return { code }; } catch (err) { return { refus: direPanne(err) }; }
  });
  /** Fait venir ici la partie d'un autre appareil. { n, nom, deja } ou { refus }. */
  const rejoindre = (saisie) => aSonTour(async () => {
    const code = NUAGE.lireCode(saisie); if (!code) return { refus: REFUS.code }; const deja = Object.entries(liens()).find(([, x]) => x.code === code); if (deja) { const n = Number(deja[0]), { partie } = PLACES.lire(n); return { n, nom: partie ? PLACES.resume(partie).nom : '', deja: true }; }
    try {
      const r = await NUAGE.lire(await cles(code)); if (r.etat === 'absent') return { refus: REFUS.inconnu }; if (r.etat === 'coupe') return { refus: REFUS.coupe };
      const lu = BAGAGES.lire(r.contenu), x = lu.refus ? lu : BAGAGES.recevoir(r.contenu); if (x.refus) return { refus: direRefus(x.refus) };
      noter(x.n, { code, revision: r.revision, quand: r.quand, partie: CLASSE.resumer(lu.texte), traversee: CLASSE.resumer(JSON.stringify(lu.traversee)), vol: [] }); return { n: x.n, nom: x.nom };
    } catch (err) { return { refus: direPanne(err) }; }
  });
  /** Coupe le lien pour tous les appareils : la partie est effacee du serveur, chacun garde la sienne. { fait } ou { refus }. */
  const couper = (n) => aSonTour(async () => { const l = lien(n); if (!l) return { fait: true }; try { await NUAGE.couper(await cles(l.code)); oublier(n); return { fait: true }; } catch (err) { return { refus: direPanne(err) }; } });

  // --- tout seul ------------------------------------------------------------------------------------
  let minuterie = 0, dernier = 0, rates = 0, ecartee = 0, surPousse = () => {}; // ecartee : la place que l'autre appareil a avancee aussi ; on n'envoie plus avant d'avoir tranche
  function envoi(presse) { clearTimeout(minuterie); minuterie = 0; dernier = Date.now(); return aSonTour(() => pousser(PLACES.active(), { presse })).then((etat) => { rates = 0; if (etat === 'depassee') ecartee = PLACES.active(); surPousse(etat); }, (err) => { rates = Math.min(rates + 1, REPLI); if (err instanceof NUAGE.Panne) signaler(); else direPanne(err); }); }
  /** La partie en cours vient d'etre enregistree : elle partira bientot. */
  function signaler() { if (!NUAGE.possible() || minuterie || !lien(PLACES.active()) || ecartee === PLACES.active()) return; minuterie = setTimeout(() => envoi(false), Math.max(CALME, dernier + ECART * 2 ** rates - Date.now())); }
  /** La page se cache ou se ferme : ce qui attendait part tout de suite. */
  function presser() { if (minuterie) envoi(true); }
  /** fn(etat) : le sort de chaque envoi fait tout seul. */
  const suivre = (fn) => { surPousse = fn; };

  return { CLE, REFUS, lien, liens, oublier, accorder, trancher, relier, rejoindre, couper, signaler, presser, suivre, direPanne };
})(typeof NUAGE !== 'undefined' ? NUAGE : require('./nuage.js'), typeof PLACES !== 'undefined' ? PLACES : require('./places.js'), typeof BAGAGES !== 'undefined' ? BAGAGES : require('./bagages.js'), typeof TRAVERSEE !== 'undefined' ? TRAVERSEE : require('./traversee.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'));
if (typeof module !== 'undefined') module.exports = JUMELAGE;
