// « Relier » : ce que le joueur voit du jumelage (jumelage.js). Le code et son carre a viser, l'entree d'un code, le choix quand les deux appareils ont joue, et quand le jeu se met d'accord tout seul.
var JUMELAGE_ECRAN = (function (JUMELAGE, NUAGE, PLACES, P) {
  'use strict';

  const JEU = 'https://rks667.github.io/Cap_Tempete/mobile', ANCRE = '#lien=', LIB = 'js/lib/qrcode.js', MARGE = 4, PATIENCE = 4000, FRAIS = 8000; // MARGE : le blanc autour du carre, en cases ; PATIENCE : le plus qu'on attende avant de reprendre la partie d'ici ; FRAIS : on ne redemande pas avant. En ms
  const MOTS = {
    recu: 'Te voilà où tu en étais sur ton autre appareil.', coupe: 'Le lien avec ton autre appareil est coupé. Ta partie reste ici.',
    deux: 'Ton autre appareil a joué aussi. À l\'écran titre, tu choisiras quelle partie garder.', attend: 'Ta partie a avancé sur ton autre appareil. Reviens à l\'écran titre pour la reprendre.',
  };
  const adresseDe = (code) => JEU + ANCRE + code;
  /** Le code porte par l'adresse de la page, retire aussitot de la barre et de l'historique ; null s'il n'y en a pas. */
  function codeArrive() {
    if (typeof location === 'undefined' || !location.hash.startsWith(ANCRE)) return null; const code = NUAGE.lireCode(decodeURIComponent(location.hash.slice(ANCRE.length)).slice(0, 40));
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (err) { console.info('Adresse non nettoyée :', err.message); } return code;
  }

  let venue = null; const charger = () => { if (!venue) venue = new Promise((ok, echec) => { const s = document.createElement('script'); s.onload = () => ok(window.qrcode); s.onerror = () => { venue = null; echec(new Error('Carré absent')); }; s.src = LIB; document.head.append(s); }); return venue; };
  /** Le carre que vise l'appareil photo : une case par point, agrandi par la feuille de style. */
  async function carre(texte) {
    const q = (await charger())(0, 'M'); q.addData(texte); q.make(); const n = q.getModuleCount(), toile = document.createElement('canvas'), c = toile.getContext('2d'); toile.width = toile.height = n + MARGE * 2; c.fillStyle = '#fff'; c.fillRect(0, 0, toile.width, toile.height); c.fillStyle = '#000';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect(x + MARGE, y + MARGE, 1, 1); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', 'Carré à viser avec l\'appareil photo du téléphone'); return toile;
  }

  /** ctx : { el, avertir, telecharger, auTitre(), occupe(), titre(), parties(o) }. auTitre : l'ecran titre est affiche ; occupe : on se bat ou le jeu charge. */
  function creer({ el, avertir, telecharger, auTitre, occupe, titre, parties }) {
    /** Une fenetre par-dessus le jeu. fin(resultat) la ferme ; Echap la ferme sans resultat. */
    function fenetre(classe, nom, remplir) {
      return new Promise((ok) => {
        const d = el('dialog', { classe: `aide jumelage ${classe}`, 'aria-label': nom }); let rendu = null; const fin = (r = null) => { rendu = r; d.close(); };
        d.append(...remplir(fin, d)); d.addEventListener('close', () => { d.remove(); ok(rendu); }); d.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); }); document.getElementById('cadre').append(d); d.showModal();
      });
    }

    // --- relier -----------------------------------------------------------------------------------
    /** Le code de la partie n, cree au besoin. */
    function relier(n) {
      return fenetre('relier', 'Relier un autre appareil', (fin) => {
        const corps = el('div', { classe: 'jumelage-corps', role: 'status' }, el('p', {}, 'Un instant…')), pied = el('div', { classe: 'rangee' }, el('button', { classe: 'principal', 'data-geste': 'fermer', autofocus: true, clic: () => fin() }, 'Fermer'));
        const refuser = (texte) => { corps.replaceChildren(el('p', {}, texte)); };
        const couper = () => { const oui = el('button', { classe: 'danger', 'data-geste': 'couper-oui', clic: async () => { oui.disabled = true; const r = await JUMELAGE.couper(n); if (r.refus) refuser(r.refus); else fin('coupe'); } }, 'Couper'), demande = el('div', { classe: 'rangee confirmer', role: 'group', 'aria-label': 'Couper le lien ?' }, el('b', {}, 'Chaque appareil garde sa partie.'), oui, el('button', { 'data-geste': 'couper-non', clic: () => demande.replaceWith(pied) }, 'Garder')); pied.replaceWith(demande); demande.lastChild.focus(); };
        (async () => {
          const r = await JUMELAGE.relier(n); if (r.refus) { refuser(r.refus); return; } const dit = NUAGE.direCode(r.code), copier = el('button', { 'data-geste': 'copier-code', clic: () => navigator.clipboard.writeText(dit).then(() => { copier.textContent = 'Copié'; }, () => { copier.textContent = 'Recopie-le'; }) }, 'Copier'), place = el('div', { classe: 'jumelage-carre' });
          corps.replaceChildren(place, el('div', { classe: 'jumelage-pas' }, el('p', {}, el('b', {}, 'Sur ton téléphone'), 'Vise ce carré avec l\'appareil photo.'), el('p', {}, el('b', {}, 'Sur un ordinateur, ou dans le jeu posé sur ton écran d\'accueil'), 'Ouvre « Mes parties », puis « Entrer un code ».'), el('div', { classe: 'jumelage-code' }, el('output', {}, dit), navigator.clipboard ? copier : null), el('small', {}, 'Ne le donne à personne : il ouvre ta partie. Elle part chiffrée, le serveur ne peut pas la lire.')));
          pied.append(el('button', { 'data-geste': 'couper', clic: couper }, 'Couper le lien')); try { place.append(await carre(adresseDe(r.code))); } catch (err) { console.warn(err); place.remove(); }
        })().catch((err) => { console.error('Relier', err); refuser(JUMELAGE.REFUS.panne); });
        return [el('h2', {}, 'Relier un autre appareil'), corps, pied];
      });
    }
    /** Le joueur tape le code de son autre appareil. saisie : deja la, s'il a vise le carre. Rend { n, nom, deja } ou null. */
    function entrer(saisie = '') {
      return fenetre('entrer', 'Entrer un code', (fin) => {
        const champ = el('input', { type: 'text', classe: 'chercher', value: saisie ? NUAGE.direCode(saisie) : '', maxlength: '20', placeholder: 'XXXX-XXXX-XXXX', 'aria-label': 'Le code de ton autre appareil', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' }), mot = el('p', { classe: 'jumelage-mot', role: 'alert' });
        const oui = el('button', { classe: 'principal', 'data-geste': 'rejoindre', clic: () => valider() }, 'Faire venir ma partie'); let enCours = false;
        async function valider() { if (enCours) return; enCours = true; oui.disabled = true; mot.textContent = 'Un instant…'; const r = await JUMELAGE.rejoindre(champ.value); enCours = false; oui.disabled = false; if (r.refus) { mot.textContent = r.refus; champ.focus(); } else fin(r); }
        champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(); }); if (!saisie) champ.setAttribute('autofocus', ''); else oui.setAttribute('autofocus', '');
        return [el('h2', {}, saisie ? 'Ta partie est là' : 'Entrer un code'), el('p', {}, saisie ? 'Fais-la venir sur cet appareil. Tes parties d\'ici ne bougent pas.' : 'Il est sur ton autre appareil : « Mes parties », puis « Relier ».'), champ, mot, el('div', { classe: 'rangee' }, oui, el('button', { 'data-geste': 'fermer', clic: () => fin() }, 'Annuler'))];
      });
    }
    /** Le code entre, on montre la partie arrivee. */
    async function rejoindre(saisie) { const r = await entrer(saisie); if (!r) return; vus.set(r.n, Date.now()); parties({ avis: r.deja ? `Cette partie est déjà ici, à la place ${r.n}.` : `La partie de ${r.nom} est à la place ${r.n}. Elle suivra tes deux appareils.`, repere: `jouer-${r.n}` }); }

    // --- les deux ont joue --------------------------------------------------------------------------
    let remis = false; // « Plus tard » : on n'insiste pas avant le prochain passage
    async function trancher(n, c) {
      const libre = PLACES.libre(), carte = (cle, nom, p, fin) => { const r = PLACES.resume(p); return el('article', { classe: 'une-partie' }, el('header', {}, el('h3', {}, nom)), el('p', { classe: 'partie-fil' }, r.fil), el('p', { classe: 'partie-chiffres' }, r.chiffres), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', 'data-geste': `garder-${cle}`, clic: () => fin(cle) }, 'Continuer celle-ci'))); };
      const choix = await fenetre('trancher', 'Quelle partie continuer ?', (fin) => [el('h2', {}, 'Tu as joué des deux côtés'), el('p', {}, libre ? `Laquelle continuer ? L'autre ira à la place ${libre}.` : 'Laquelle continuer ? L\'autre sera gardée dans un fichier, avec tes téléchargements.'), el('div', { classe: 'parties-grille' }, carte('ici', 'Sur cet appareil', c.ici, fin), carte('la', 'Sur l\'autre appareil', c.la, fin)), el('div', { classe: 'rangee' }, el('button', { 'data-geste': 'fermer', clic: () => fin() }, 'Plus tard'))]);
      if (!choix) { remis = true; return; }
      try { const r = await JUMELAGE.trancher(n, choix, c); if (r.perdue) telecharger(r.perdue); avertir(r.etat === 'refus' ? r.raison : r.rangee ? `C'est fait. L'autre partie est à la place ${r.rangee}.` : r.perdue ? 'C\'est fait. L\'autre partie est avec tes téléchargements.' : 'C\'est fait.'); } catch (err) { avertir(JUMELAGE.direPanne(err)); } if (auTitre()) titre();
    }

    // --- tout seul ----------------------------------------------------------------------------------
    const vus = new Map(); let enCours = null, averti = false; // vus : quand chaque place a ete verifiee
    const aVerifier = (n) => NUAGE.possible() && JUMELAGE.lien(n) && Date.now() - (vus.get(n) || 0) > FRAIS;
    /** Demande au nuage, une fois a la fois. permis() : juste avant de remplacer la partie d'ici ; faux l'empeche. */
    function verifier(n, permis) { if (!enCours) { enCours = JUMELAGE.accorder(n, { avant: permis }).then((r) => { vus.set(n, Date.now()); if (r.etat !== 'retenu') averti = false; return r; }, (err) => { JUMELAGE.direPanne(err); return { etat: 'panne' }; }).finally(() => { enCours = null; }); } return enCours; }

    /** L'ecran titre vient de s'afficher : si l'autre appareil a joue, la partie arrive. */
    async function saluer() {
      const n = PLACES.active(); if (!aVerifier(n)) return; const r = await verifier(n, auTitre); if (!auTitre() || PLACES.active() !== n) return;
      if (r.etat === 'recu') { titre(); avertir(MOTS.recu); } else if (r.etat === 'coupe') avertir(MOTS.coupe); else if (r.etat === 'refus') avertir(r.raison); else if (r.etat === 'conflit' && !remis) await trancher(n, r);
    }
    /** Avant de reprendre la partie en cours : la derniere version, si elle arrive vite. Faux : le joueur a d'abord un choix a faire. */
    async function avantDeJouer() {
      const n = PLACES.active(); if (!enCours && !aVerifier(n)) return true; const salue = Boolean(enCours); let passe = false; // salue : l'ecran titre attend deja cette reponse, c'est lui qui la dira
      const r = await Promise.race([verifier(n, () => !passe), new Promise((ok) => setTimeout(() => { passe = true; ok({ etat: 'lent' }); }, PATIENCE))]);
      if (r.etat === 'conflit' && !remis) { if (!salue) await trancher(n, r); return false; } if (r.etat === 'recu' && !salue) avertir(MOTS.recu); return true;
    }
    /** Le jeu revient au premier plan, en pleine partie : si l'autre appareil l'a avancee, on repart de la. */
    async function revenir() {
      remis = false; const n = PLACES.active(); if (!aVerifier(n)) return; if (auTitre()) { saluer(); return; } if (document.querySelector('.mes-parties')) return;
      const r = await verifier(n, () => { if (occupe() || auTitre()) return false; P.retenir(true); return true; });
      if (r.etat === 'recu') { location.reload(); return; } P.retenir(false); if (r.etat === 'coupe') avertir(MOTS.coupe); else if ((r.etat === 'conflit' || r.etat === 'retenu') && !averti && !auTitre()) { averti = true; avertir(r.etat === 'conflit' ? MOTS.deux : MOTS.attend); }
    }
    /** A brancher une fois, au lancement. */
    function veiller() {
      if (!NUAGE.possible()) return; P.surSauver(() => JUMELAGE.signaler()); JUMELAGE.suivre((etat) => { if (etat === 'coupe') avertir(MOTS.coupe); if (etat === 'depassee' && !averti) { averti = true; avertir(MOTS.deux); } });
      document.addEventListener('visibilitychange', () => { if (document.hidden) JUMELAGE.presser(); else revenir(); }); window.addEventListener('pagehide', () => JUMELAGE.presser());
    }
    return { relier, rejoindre, saluer, avantDeJouer, veiller };
  }

  return { adresseDe, codeArrive, carre, creer };
})(typeof JUMELAGE !== 'undefined' ? JUMELAGE : require('./jumelage.js'), typeof NUAGE !== 'undefined' ? NUAGE : require('./nuage.js'), typeof PLACES !== 'undefined' ? PLACES : require('./places.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'));
if (typeof module !== 'undefined') module.exports = JUMELAGE_ECRAN;
