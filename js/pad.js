// Jouer a la manette : PS5, PS4, Xbox, ou toute manette que le navigateur connait. Rien ici ne decide d'une regle : un bouton devient la touche ou le clic que le jeu connait deja.
// Le joueur choisit clavier ou manette dans les reglages. Au clavier, ce fichier ne fait rien. A la manette, la souris et le clavier marchent encore : personne ne reste bloque.
var PAD = (function () {
  'use strict';

  const NOMS = ['croix', 'rond', 'carre', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'haut', 'bas', 'gauche', 'droite', 'ps', 'pave']; // l'ordre « standard » des navigateurs
  const BRUTS = ['carre', 'croix', 'rond', 'triangle', 'l1', 'r1', 'l2', 'r2', 'create', 'options', 'l3', 'r3', 'ps', 'pave']; // une manette PlayStation que le navigateur n'a pas remise dans l'ordre (Firefox avant la version 153)
  const MORTE = 0.28, POUSSE = 0.55, COURSE = 0.86, APPUYE = 0.4; // part de la course d'un stick : en dessous, rien ; de quoi changer de bouton ; de quoi courir. APPUYE : une gachette
  const REPRISE = 300, CADENCE = 105, REDITE = 110, PROTEGE = 260, DEROULE = 17, CHERCHE = 160; // en ms : avant qu'une direction tenue se repete, puis entre deux ; pour redire une touche tenue ; debut de tour ou l'on ne valide pas ; DEROULE : pixels par image ; CHERCHE : entre deux verifications de la selection
  const SENS = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] }, FLECHES = { haut: 'ArrowUp', bas: 'ArrowDown', gauche: 'ArrowLeft', droite: 'ArrowRight' };
  const SIGNES = { ps: { croix: '✕', rond: '○', carre: '□', triangle: '△', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2', l3: 'L3', r3: 'R3', options: 'Options' }, xbox: { croix: 'A', rond: 'B', carre: 'X', triangle: 'Y', l1: 'LB', r1: 'RB', l2: 'LT', r2: 'RT', l3: 'LS', r3: 'RS', options: 'Menu' } };

  // --- lire la manette ------------------------------------------------------------------------------
  const sony = (id) => /054c|dualsense|dualshock|playstation|wireless controller/i.test(id) && !/xbox/i.test(id), famille = (id) => (sony(id) ? 'ps' : 'xbox');
  const enfonce = (b) => Boolean(b) && (b.pressed || b.value > APPUYE), franc = (v) => (Number.isFinite(v) ? v : 0);
  /** L'etat d'une manette, toujours sous la meme forme : { b: { croix: true... }, g: { x, y }, d: { x, y } }. */
  function lire(m) {
    const a = m.axes || [], l = m.buttons || [], standard = m.mapping === 'standard' || !sony(m.id || ''), b = {};
    (standard ? NOMS : BRUTS).forEach((n, i) => { b[n] = enfonce(l[i]); });
    if (!standard && l.length >= BRUTS.length + 4) ['haut', 'bas', 'gauche', 'droite'].forEach((n, i) => { b[n] = enfonce(l[l.length - 4 + i]); });
    return { b, g: { x: franc(a[0]), y: franc(a[1]) }, d: standard ? { x: franc(a[2]), y: franc(a[3]) } : { x: franc(a[2]), y: franc(a[5]) } };
  }
  /** La direction montree par la croix, sinon par le stick : une seule, la plus franche. */
  function direction({ b, g }) {
    const croix = Object.keys(SENS).find((n) => b[n]); if (croix) return croix; if (Math.max(Math.abs(g.x), Math.abs(g.y)) < POUSSE) return null;
    return Math.abs(g.x) > Math.abs(g.y) ? (g.x > 0 ? 'droite' : 'gauche') : (g.y > 0 ? 'bas' : 'haut');
  }
  /** Les touches a tenir pour marcher : huit directions egales au stick, la croix sinon, et Majuscule pour courir. */
  function pas({ b, g }) {
    const r = Math.hypot(g.x, g.y), deLaCroix = Object.keys(SENS).filter((n) => b[n]); let vers = deLaCroix;
    if (!deLaCroix.length && r >= MORTE) { const t = Math.round(Math.atan2(g.y, g.x) / (Math.PI / 4)) * Math.PI / 4, x = Math.round(Math.cos(t)), y = Math.round(Math.sin(t)); vers = Object.keys(SENS).filter((n) => (SENS[n][0] && SENS[n][0] === x) || (SENS[n][1] && SENS[n][1] === y)); }
    return vers.length ? [...vers.map((n) => FLECHES[n]), ...(b.r2 || r >= COURSE ? ['Shift'] : [])] : [];
  }

  // --- choisir un bouton du bout du stick -------------------------------------------------------------
  const milieu = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  /**
   * Le meilleur voisin dans une direction. Ce qui est en face passe avant ce qui est de travers, puis le plus pres gagne.
   * @param {{ left: number, top: number, width: number, height: number }} de @param {object[]} rects @param {string} sens @returns {number} son rang, ou -1
   */
  function voisin(de, rects, sens) {
    const [dx, dy] = SENS[sens], o = milieu(de); let choisi = -1, mieux = Infinity;
    rects.forEach((r, i) => {
      const m = milieu(r), loin = dx ? (m.x - o.x) * dx : (m.y - o.y) * dy; if (loin < 3) return;
      const bord = Math.max(0, dx ? (dx > 0 ? r.left - (de.left + de.width) : de.left - (r.left + r.width)) : (dy > 0 ? r.top - (de.top + de.height) : de.top - (r.top + r.height)));
      const cote = dx ? Math.max(0, r.top - (de.top + de.height), de.top - (r.top + r.height)) : Math.max(0, r.left - (de.left + de.width), de.left - (r.left + r.width)), travers = dx ? Math.abs(m.y - o.y) : Math.abs(m.x - o.x);
      const prix = bord + loin * 0.15 + cote * 3.2 + travers * (cote ? 0.5 : 0.22); if (prix < mieux) { mieux = prix; choisi = i; }
    });
    return choisi;
  }

  // --- les mots ---------------------------------------------------------------------------------------
  /** Les consignes du jeu parlent de souris et de clavier : [ce qui est ecrit, ce qu'on lit une manette en main]. {croix} devient le signe de cette manette. tests/pad.test.js verifie que chaque phrase existe encore. */
  const PHRASES = [
    ['Clique ou appuie sur Espace quand le cercle entre', 'Appuie sur {croix} quand le cercle entre'], ['clique ou appuie sur Espace : le coup', 'appuie sur {croix} : le coup'], ['Clique quand le cercle', 'Appuie sur {croix} quand le cercle'],
    ['Clique une case bleue pour bouger, puis un ennemi pour le frapper.', 'Choisis une case bleue pour bouger, puis un ennemi pour le frapper, avec {croix}.'], ['Maintiens Espace pour accélérer.', 'Maintiens {r2} pour accélérer.'],
    ['Touche Z : la Zone, sans finir ton tour.', 'Touche {l3} : la Zone, sans finir ton tour.'], ['Marche avec ZQSD, les flèches ou un clic. Majuscule pour courir, E pour agir.', 'Marche avec le stick gauche. Pousse-le à fond pour courir. {croix} pour agir.'],
    ['Tes techniques, touches 2 et 3, coûtent', 'Tes techniques, touches {l1} et {r1}, coûtent'], ['« Bousculer », touche 5, le pousse', '« Bousculer », touche {triangle}, le pousse'], ['avec la touche 6.', 'avec la touche {r3}.'], ['Un ordre par combat, touche 6, sans', 'Un ordre par combat, touche {r3}, sans'],
    ['clique encore, pile quand', 'appuie sur {croix}, pile quand'], ['Clique au bon moment', 'Appuie sur {croix} au bon moment'], ['Clique pour continuer', 'Appuie sur {croix} pour continuer'], ['clique là où elle pointe', 'va là où elle pointe'], ['Clique ici', '{croix} ici'],
    ['Clique cette action, ou appuie sur 5.', 'Appuie sur {triangle}.'], ['Clique cette action, ou appuie sur 2.', 'Choisis-la avec {l1} ou {r1}.'], ['Clique cette action, ou appuie sur 3.', 'Choisis-la avec {l1} ou {r1}.'], ['C\'est la touche 4.', 'C\'est la touche {carre}.'],
    ['clique sur ', 'choisis '], ['Clique ', 'Choisis '], ['clique ', 'choisis '], // le reste : la manette choisit, elle ne clique pas
  ];
  /** La ligne « Clavier : ... » de l'aide, pour qui tient une manette. */
  const MANUEL = 'Manette : stick gauche pour viser, {croix} pour agir, {rond} pour annuler, {l1} et {r1} pour changer d\'attaque, {carre} Garde, {triangle} Bousculer, {l2} pour voir à travers les persos, {l3} pour entrer dans la Zone, {r3} pour l\'ordre de bord. Le stick droit saute d\'une cible à l\'autre. Maintiens {r2} pendant le tour adverse pour accélérer : l\'anneau s\'arrête quand même, appuie sur {croix} pour parer.';
  const signer = (texte, marque) => texte.replace(/\{(\w+)\}/g, (_, n) => SIGNES[marque][n]), souple = (t) => new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s\\u00a0\\u202f]')), REGLES = PHRASES.map(([de, vers]) => [souple(de), vers]), DOUTE = /cliqu|Espace|touches? [Z0-9]|ZQSD/i;
  const dire = (texte, marque = 'ps') => (texte.startsWith('Clavier : flèches') ? signer(MANUEL, marque) : DOUTE.test(texte) ? REGLES.reduce((t, [de, vers]) => t.replace(de, signer(vers, marque)), texte) : texte);

  /** Ce navigateur sait lire une manette, sur un ordinateur : un ecran sans souris a ses propres gestes. */
  const possible = () => typeof navigator !== 'undefined' && Boolean(navigator.getGamepads) && !window.matchMedia('(hover: none)').matches;
  const branchee = () => possible() && [...navigator.getGamepads()].some(Boolean);

  // --- jouer ------------------------------------------------------------------------------------------
  /** @param {{ scene: HTMLElement, cadre: HTMLElement, combat: () => object|null, avertir: (texte: string) => void, voulue: () => boolean, vibre: () => boolean }} jeu combat : la scene de combat en cours. voulue, vibre : les reglages du joueur. @returns {() => void} a appeler quand il change de reglage */
  function veiller({ scene, cadre, combat, avertir, voulue, vibre }) {
    if (!possible()) return () => {};
    const html = document.documentElement, legende = document.createElement('div'); legende.className = 'pad-legende'; legende.setAttribute('aria-hidden', 'true');
    let tourne = false, active = false, marque = 'ps', avant = lire({}), quand = {}, vers = null, tenues = [], redite = 0, choix = null, vu = 0, barre = false, debutTour = 0, aMoi = false, choc = 0, dite = '', maintenu = null, salue = false, deroule = [], souris = false; // souris : elle vient de bouger, la selection ne se remet plus toute seule

    // --- parler au jeu : la meme chose qu'un vrai clavier -------------------------------------------
    const envoyer = (type, sur, code, key = code, repeat = false) => sur.dispatchEvent(new KeyboardEvent(type, { code, key, repeat, bubbles: true, cancelable: true }));
    const taper = (code, key = code, sur = document.body) => { const libre = envoyer('keydown', sur, code, key); envoyer('keyup', sur, code, key); return libre; };
    /** Entree sur ce qui est choisi. Un vrai clavier ferait le clic lui-meme si personne ne retient la touche. */
    function valider(sur) { const coche = sur.matches('input[type="checkbox"]'), libre = coche ? envoyer('keydown', sur, 'Space', ' ') : envoyer('keydown', sur, 'Enter'); if (libre && sur.isConnected && sur.matches('button, a[href], input[type="checkbox"], summary')) sur.click(); envoyer('keyup', sur.isConnected ? sur : document.body, coche ? 'Space' : 'Enter', coche ? ' ' : 'Enter'); }
    const presser = (selecteur) => { const b = scene.querySelector(selecteur); if (b && !b.disabled) { b.click(); return true; } return false; };

    // --- ou en est le jeu ---------------------------------------------------------------------------
    function lieu() {
      const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) return { genre: d.matches('.theatre') ? 'scene' : 'menu', ou: d }; const une = cadre.querySelector('.une:not(.sort)'); if (une) return { genre: 'menu', ou: une };
      const s = combat(); if (s && s.hud && s.hud.racine.isConnected) return { genre: 'combat', ou: s.hud.racine, s }; const ile = scene.querySelector(':scope > .ile-hud'), parole = ile && ile.querySelector('.parole');
      return ile ? { genre: parole ? 'parole' : 'ile', ou: parole || ile } : { genre: 'menu', ou: scene };
    }

    // --- la selection -------------------------------------------------------------------------------
    const PRENABLES = 'button:not(:disabled), input:not(:disabled), a[href], summary, [tabindex="0"]:not(canvas)';
    const visible = (n) => { const r = n.getBoundingClientRect(); return r.width > 3 && r.height > 3 && !n.closest('[inert], [hidden]') && (n.checkVisibility ? n.checkVisibility({ visibilityProperty: true }) : getComputedStyle(n).visibility !== 'hidden'); };
    const prenables = (ou) => [...ou.querySelectorAll(PRENABLES)].filter(visible), signature = (n) => [n.dataset.membre, n.dataset.ico, n.dataset.geste, n.dataset.champ, n.getAttribute('aria-label') || n.textContent.trim().slice(0, 40)].filter(Boolean).join('|');
    /** De quoi reconnaitre un ecran redessine, et ne pas le confondre avec le suivant. */
    const nommer = (ou) => [ou.className, ...(ou === scene ? [...scene.children].map((n) => n.className) : []), (ou.querySelector('h1, h2') || {}).textContent].join('|');
    function choisir(n) { if (!n) return; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); choix = { dit: signature(n), rect: n.getBoundingClientRect(), ou: nommer(lieu().ou) }; }
    /** Apres un ecran redessine : le meme bouton s'il y est encore, sinon le plus proche de l'ancien, sinon le principal. */
    function retrouver(ou) {
      const l = prenables(ou); if (!l.length) return; const ici = choix && choix.ou === nommer(ou), meme = choix && l.find((n) => (ici || n.closest('.barre nav')) && signature(n) === choix.dit); if (meme) { choisir(meme); return; }
      const defaut = l.find((n) => n.matches('.principal')) || l.find((n) => !n.closest('.barre')) || l[0]; if (!ici) { choisir(defaut); return; }
      const o = milieu(choix.rect); choisir([...l].sort((a, b) => { const [p, q] = [a, b].map((n) => { const m = milieu(n.getBoundingClientRect()); return Math.hypot(m.x - o.x, m.y - o.y); }); return p - q; })[0]);
    }
    const choisi = (ou) => { const n = document.activeElement; return n && n !== document.body && ou.contains(n) && n.matches(PRENABLES) && visible(n) ? n : null; };
    function aller(ou, sens) {
      const n = choisi(ou); if (!n) { retrouver(ou); return; }
      if (n.matches('input[type="range"]') && (sens === 'gauche' || sens === 'droite')) { n[sens === 'droite' ? 'stepUp' : 'stepDown'](); ['input', 'change'].forEach((t) => n.dispatchEvent(new Event(t, { bubbles: true }))); return; }
      const l = prenables(ou).filter((x) => x !== n), k = voisin(n.getBoundingClientRect(), l.map((x) => x.getBoundingClientRect()), sens); if (k >= 0) choisir(l[k]);
    }
    /** Les onglets d'un ecran : L1 et R1 passent de l'un a l'autre. */
    const ONGLETS = '.barre nav, .volets, .aide-themes', onglets = (ou) => { const n = ou.querySelector(ONGLETS), l = n ? [...n.querySelectorAll('button:not(:disabled)')].filter(visible) : []; return l.length > 1 ? l : []; };
    function tourner(ou, de) { const l = onglets(ou); if (!l.length) return; const k = l.findIndex((b) => b.getAttribute('aria-current') || b.getAttribute('aria-pressed') === 'true'), b = l[(k + de + l.length) % l.length]; choisir(b); b.click(); }
    /** Revenir : Echap d'abord. Si personne ne l'a pris, la fenetre se ferme, ou le bouton « Retour » est presse. */
    const RETOURS = /^(Retour|Fermer|Annuler|Non|Plus tard|Rester|Pas maintenant)\b/;
    function revenir(ou) {
      const sur = choisi(ou) || ou; if (!envoyer('keydown', sur, 'Escape')) { envoyer('keyup', document.body, 'Escape'); return; } envoyer('keyup', document.body, 'Escape'); if (!ou.isConnected) return;
      if (ou.matches('dialog')) { if (ou.dispatchEvent(new Event('cancel', { cancelable: true })) && ou.open) ou.close(); return; } const b = prenables(ou).find((n) => RETOURS.test(n.textContent.trim())); if (b) b.click();
    }
    /** Le stick droit fait defiler la page, et tire la mer de la carte. */
    function derouler(ou, { d }) {
      if (ou.querySelector('.hublot, .mer-relief, .carte-mer, .reglette')) { const v = Math.abs(d.x) > MORTE ? [d.x > 0 ? 'ArrowRight' : 'ArrowLeft'] : []; deroule.filter((k) => !v.includes(k)).forEach((k) => envoyer('keyup', document.body, k)); v.filter((k) => !deroule.includes(k)).forEach((k) => envoyer('keydown', document.body, k)); deroule = v; }
      if (Math.abs(d.y) <= MORTE) return; const defile = (n) => n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY); let n = choisi(ou); while (n && n !== ou.parentElement && !defile(n)) n = n.parentElement;
      if (!n || !defile(n)) n = [ou, ...ou.querySelectorAll('*')].find(defile); if (n) n.scrollTop += d.y * DEROULE;
    }

    // --- le combat ----------------------------------------------------------------------------------
    const monTour = (s) => Boolean(s.tour || s.marche), attendue = (s) => (s.tour && s.guide ? s.guide.veut() : null); // attendue : ce que montre le tutoriel
    /** L'attaque suivante, ou celle d'avant, parmi celles qu'on peut payer. */
    function armer({ ou, s }, de) {
      const lecon = attendue(s); if (lecon && lecon.type === 'cle') { presser(`.action[data-action="${lecon.cle}"]`); return; }
      const l = [...ou.querySelectorAll('.action[data-action]:not(:disabled)')].filter((b) => !['garde', 'bousculer'].includes(b.dataset.action)); if (!l.length) return; const k = l.findIndex((b) => b.classList.contains('choisi')), b = l[k < 0 ? (de > 0 ? 0 : l.length - 1) : (k + de + l.length) % l.length], t = b.getAttribute('aria-keyshortcuts'); if (!b.classList.contains('choisi')) taper(`Digit${t}`, t);
    }
    /** Le stick droit saute de cible en cible, dans la direction montree. */
    function sauter({ s }, sens) {
      if (!s.tour || !s.viser) return; const lecon = attendue(s); if (lecon && lecon.type === 'case') { s.viser({ x: lecon.x, y: lecon.y }); return; } const cases = s.aViser(); if (!cases.length) return;
      const carre = (c) => ({ left: c.x * 40, top: c.y * 40, width: 40, height: 40 }), de = s.survol || s.e.unites.find((u) => u.uid === s.e.actif), k = voisin(carre(de), cases.map(carre), sens); if (k >= 0) s.viser(cases[k]);
    }

    // --- chaque bouton, selon l'ecran ---------------------------------------------------------------
    function bouton(n, L, t) {
      const { genre, ou, s } = L;
      if (genre === 'combat' && !barre) {
        if (n === 'croix') { const mot = s.tour && scene.querySelector('.hud-conseil button'); if (mot) mot.click(); else if (!page() && (attendue(s) || {}).type === 'cle') armer(L, 1); else if (!(s.tour && t - debutTour < PROTEGE)) taper('Enter'); } else if (n === 'rond') taper('Escape'); else if (n === 'carre') taper('Digit4', '4'); else if (n === 'triangle') taper('Digit5', '5'); else if (n === 'l1') armer(L, -1); else if (n === 'r1') armer(L, 1);
        else if (n === 'l2') { envoyer('keydown', document.body, 'KeyA', 'a'); maintenu = { n, lacher: () => envoyer('keyup', document.body, 'KeyA', 'a') }; } else if (n === 'l3') taper('KeyZ', 'z'); else if (n === 'r3') taper('Digit6', '6'); else if (n === 'options') { barre = true; choix = null; retrouver(ou.querySelector('.hud-reglages') || ou); }
        return;
      }
      if (genre === 'ile' && !barre) { if (n === 'croix') taper('KeyE', 'e'); else if (n === 'rond') taper('Escape'); else if (n === 'carre') presser('.ile-menu [data-ico="equipage"]'); else if (n === 'triangle') presser('.ile-menu [data-ico="quetes"]'); else if (n === 'l1' || n === 'r1') presser(`.enigme:not([hidden]) button:${n === 'l1' ? 'first' : 'last'}-child`); else if (n === 'options') { barre = true; choix = null; retrouver(ou.querySelector('.ile-menu')); } return; }
      if (genre === 'parole') { const b = choisi(ou); if (n === 'croix') taper('KeyE', 'e', b || ou); else if (n === 'rond') taper('Escape', 'Escape', ou); return; }
      if (genre === 'scene') { if (n === 'croix') taper('KeyE', 'e', ou); else if (n === 'rond') { if (!envoyer('keydown', ou, 'Escape')) maintenu = { n, lacher: () => envoyer('keyup', ou.isConnected ? ou : document.body, 'Escape') }; else ou.dispatchEvent(new Event('cancel', { cancelable: true })); } return; }
      if (barre) { if (n === 'rond' || n === 'options') { quitterBarre(); return; } if (n === 'croix') { const b = choisi(ou); if (b) b.click(); } return; }
      if (n === 'croix') { const b = choisi(ou); if (b) valider(b); else if (envoyer('keydown', ou.matches('dialog, .une') ? ou : document.activeElement || document.body, 'Enter')) retrouver(ou); } else if (n === 'rond') revenir(ou); else if (n === 'l1') tourner(ou, -1); else if (n === 'r1') tourner(ou, 1); else if (n === 'triangle') presser('[data-ico="quetes"]');
    }
    function quitterBarre() { barre = false; if (document.activeElement) document.activeElement.blur(); choix = null; }
    /** La page du tutoriel qu'on lit : elle attend qu'on choisisse un de ses boutons. */
    const page = () => { const b = scene.querySelector('.tuto .principal'); return b && b.closest('.tuto'); };
    function diriger(sens, L) { if (L.genre === 'combat' && !barre) { if (page()) aller(page(), sens); else if (monTour(L.s)) taper(FLECHES[sens]); } else if (L.genre === 'parole' || L.genre === 'menu') aller(L.ou, sens); else if (barre) aller(L.genre === 'ile' ? L.ou.querySelector('.ile-menu') || L.ou : L.ou, sens); }

    // --- ce qui est tenu ----------------------------------------------------------------------------
    /** Le jeu oublie les fleches a chaque dialogue : on les redit tant que le stick est pousse. */
    function marcher(voulues, t) { const neuves = voulues.some((k) => !tenues.includes(k)); tenues.filter((k) => !voulues.includes(k)).forEach((k) => envoyer('keyup', document.body, k)); if (voulues.length && (neuves || t - redite > REDITE)) { redite = t; voulues.forEach((k) => envoyer('keydown', document.body, k, k, tenues.includes(k))); } tenues = voulues; }
    function presserLeTemps(oui, t) { if (oui) { if (t - redite > REDITE) { redite = t; envoyer('keydown', document.body, 'Space', ' ', true); } if (!maintenu) maintenu = { n: 'r2', lacher: () => envoyer('keyup', document.body, 'Space', ' ') }; } }
    function toutLacher() { marcher([], 0); deroule.forEach((k) => envoyer('keyup', document.body, k)); deroule = []; if (maintenu) maintenu.lacher(); maintenu = null; }

    // --- ce qu'on sent dans les mains -----------------------------------------------------------------
    function vibrer(m, s) { const force = s ? s.secousse || 0 : 0; if (force > choc + 2 && vibre() && m.vibrationActuator && m.vibrationActuator.playEffect) { const f = Math.min(1, force / 24); m.vibrationActuator.playEffect('dual-rumble', { duration: 70 + f * 190, strongMagnitude: f * 0.9, weakMagnitude: f * 0.6 }).catch(() => {}); /* une manette sans moteur : tant pis */ } choc = force; }

    // --- la legende, en bas ---------------------------------------------------------------------------
    const COMBIEN = { l1: 'l1 r1' }; // au bord et en combat, pas de legende : chaque signe est pose sur son bouton (css/pad.css)
    function legender({ genre, ou }) {
      const revient = genre === 'menu' && (ou.matches('dialog') || [...ou.querySelectorAll('button')].some((b) => RETOURS.test(b.textContent.trim())));
      const l = genre === 'menu' && ou.querySelector('.barre nav') ? [] : genre === 'menu' ? [['croix', 'Choisir'], ...(revient ? [['rond', 'Retour']] : []), ...(onglets(ou).length ? [['l1', 'Onglets']] : [])] : genre === 'ile' && !barre ? [['options', 'Menu']] : barre ? [['croix', 'Choisir'], ['rond', 'Reprendre']] : genre === 'scene' ? [['croix', 'Suite'], ['rond', 'Passer']] : [], dit = genre + JSON.stringify(l) + marque;
      const hote = ou.matches('dialog, .une') ? ou : cadre; if (dit !== dite) { dite = dit; legende.className = `pad-legende en-${genre}`; legende.replaceChildren(...l.map(([n, mot]) => { const p = document.createElement('span'); p.append(...(COMBIEN[n] || n).split(' ').map((c) => { const k = document.createElement('kbd'); k.className = `pad-${c}`; k.textContent = SIGNES[marque][c]; return k; }), mot); return p; })); } if (legende.parentNode !== hote) hote.append(legende);
    }

    // --- une manette en main, ou non --------------------------------------------------------------------
    const relire = (n) => { const neuf = dire(n.data, marque); if (neuf !== n.data) n.data = neuf; }, parcourir = (n) => { if (n.nodeType === Node.TEXT_NODE) { relire(n); return; } if (n.nodeType !== Node.ELEMENT_NODE) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) relire(w.currentNode); };
    const oeil = new MutationObserver((l) => l.forEach((m) => { if (m.type === 'characterData') relire(m.target); else m.addedNodes.forEach(parcourir); }));
    function prendre() { if (active) return; active = true; html.classList.add('au-pad'); html.dataset.pad = marque; oeil.observe(cadre, { childList: true, characterData: true, subtree: true }); parcourir(cadre); }
    function rendre() { if (!active) return; active = false; barre = false; toutLacher(); html.classList.remove('au-pad', 'pad-souris'); legende.remove(); dite = ''; oeil.disconnect(); }
    const voirSouris = (oui) => { if (souris === oui) return; souris = oui; html.classList.toggle('pad-souris', oui); };
    window.addEventListener('pointermove', (ev) => { if (active && ev.isTrusted && Math.hypot(ev.movementX, ev.movementY) > 2) voirSouris(true); }, { capture: true }); window.addEventListener('blur', toutLacher);

    // --- image par image --------------------------------------------------------------------------------
    const manette = () => { const l = [...navigator.getGamepads()].filter((m) => m && m.connected !== false && (m.buttons || []).length >= 10); return l.find((m) => m.index === veille) || l[0] || null; }; let veille = -1;
    const actives = () => [...navigator.getGamepads()].filter((m) => m && (m.buttons || []).length >= 10 && (m.buttons.some(enfonce) || Math.hypot(franc(m.axes[0]), franc(m.axes[1])) > POUSSE)); // deux manettes branchees : celle dont on se sert
    function image(t) {
      const autre = actives().find((m) => m.index !== veille); if (autre && !(active && Object.values(avant.b).some(Boolean))) veille = autre.index; const m = manette(); if (!m || !voulue()) { tourne = false; rendre(); return; } requestAnimationFrame(image); if (!document.hasFocus()) { avant = lire(m); return; }
      const e = lire(m), neufs = Object.keys(e.b).filter((n) => e.b[n] && !avant.b[n]), lache = Object.keys(avant.b).filter((n) => avant.b[n] && !e.b[n]), sens = direction(e), sensDroit = direction({ b: {}, g: e.d }), avantDroit = direction({ b: {}, g: avant.d }), bouge = neufs.length || sens || sensDroit || Math.hypot(e.g.x, e.g.y) > POUSSE; avant = e;
      if (marque !== famille(m.id)) { marque = famille(m.id); html.dataset.pad = marque; } prendre(); if (bouge) voirSouris(false); if (maintenu && lache.includes(maintenu.n)) { maintenu.lacher(); maintenu = null; }
      const L = lieu(); if (barre && L.genre !== 'combat' && L.genre !== 'ile') barre = false; const s = L.genre === 'combat' ? L.s : null, tour = Boolean(s && s.tour); if (tour && !aMoi) { debutTour = t; if (!s.survol && s.viser) { const u = s.e.unites.find((x) => x.uid === s.e.actif); if (u) s.viser({ x: u.x, y: u.y }); } } aMoi = tour;
      neufs.filter((n) => !SENS[n]).forEach((n) => { if (document.hasFocus()) bouton(n, lieu(), t); });
      const enMarche = L.genre === 'ile' && !barre; marcher(enMarche ? pas(e) : [], t); if (s && !barre && e.b.r2) presserLeTemps(true, t); if (s && !barre && sensDroit && sensDroit !== avantDroit) sauter(L, sensDroit); if (L.genre === 'menu') derouler(L.ou, e); else if (deroule.length) derouler(L.ou, { d: { x: 0, y: 0 } });
      if (!enMarche && sens) { if (sens !== vers) { vers = sens; quand = { t, n: 0 }; diriger(sens, L); } else if (t - quand.t > (quand.n ? CADENCE : REPRISE)) { quand = { t, n: 1 }; diriger(sens, L); } } else vers = enMarche ? null : sens;
      vibrer(m, s); if (t - vu > CHERCHE) { vu = t; const ou = lieu(); if (!souris && (ou.genre === 'menu' || (ou.genre === 'parole' && ou.ou.querySelector('button'))) && !choisi(ou.ou)) retrouver(ou.ou); legender(ou); }
    }
    /** Une manette est la, ou le reglage vient de changer. La premiere fois, on dit ou la choisir. */
    function demarrer() { if (tourne || !manette()) return; if (!voulue()) { if (!salue) { salue = true; avertir('Manette détectée. Pour jouer avec, choisis « Manette » dans les réglages.'); } return; } tourne = true; avant = lire(manette()); requestAnimationFrame(image); }
    window.addEventListener('gamepadconnected', demarrer); demarrer(); return demarrer;
  }

  return { NOMS, SIGNES, PHRASES, possible, branchee, lire, direction, pas, voisin, famille, dire, veiller };
})();
if (typeof module !== 'undefined') module.exports = PAD;
