// Met en route la version telephone, par-dessus le jeu : le cadre, les gestes, la manette, les mots, et ce qu'un telephone demande de plus qu'un ordinateur.
(function () {
  'use strict';

  const DEVANT = { capture: true }, VEILLE = 240000, ASTUCE = 'cap-tempete.astuce', PATIENCE = 2500, RELIRE = [120, 400, 1000, 2500], REVEIL = 700, CLAVIER = 80, { userAgent } = navigator; // en ms. VEILLE : sans toucher l'ecran pendant ce temps, on le laisse s'eteindre ; PATIENCE : le temps laisse a Android pour proposer d'installer ; RELIRE, REVEIL : apres un changement d'ecran ; CLAVIER : le temps que le clavier commence a descendre
  const ASTUCES = {
    pomme: 'Avant de commencer\u00a0: Partager, puis «\u00a0Sur l\'écran d\'accueil\u00a0». Tout l\'écran est au jeu, et ta partie est mieux gardée.',
    suivre: 'Pour tout l\'écran\u00a0: Partager, puis «\u00a0Sur l\'écran d\'accueil\u00a0». Ta partie te suit avec le code de «\u00a0Mes parties\u00a0», «\u00a0Relier\u00a0».',
    android: 'Pour l\'avoir sous la main\u00a0: menu du navigateur, puis «\u00a0Ajouter à l\'écran d\'accueil\u00a0».', installer: 'Le jeu peut se poser sur ton écran d\'accueil.',
  };
  const android = /Android/.test(userAgent), pomme = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && navigator.maxTouchPoints > 1), installee = () => navigator.standalone === true || window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  const creer = (nom, classe, ...dedans) => { const n = document.createElement(nom); if (classe) n.className = classe; n.append(...dedans); return n; };

  /** L'ecran tourne, ou le jeu revient au premier plan : un iPhone donne parfois sa vraie taille un peu apres, et sans prevenir. On la relit donc, et on ne refait tout que si elle a change. */
  function suivreEcran() {
    let minuteries = [], frais = true; // frais : on vient d'arriver sur cet ecran, le reveil n'a pas encore ete tente
    const relire = () => { if (!SAISIE.couvre() && CADRE_MOBILE.aChange()) window.dispatchEvent(new Event('resize')); }; // tout ce qui suit la taille du jeu attend cet evenement
    /** Une appli ouverte telephone couche : l'iPhone lui retire encore la place de l'heure, qui n'est plus la. On lui fait relire la consigne de la page, pour qu'il refasse ses comptes. Une seule fois : chaque essai change la taille de la page. Pas verifie sur un vrai telephone ; au pire rien ne change, et telephone/resolution.js previent. */
    const reveiller = () => {
      if (!frais || document.hidden || !RESOLUTION.ilManque()) return; frais = false; const vue = document.querySelector('meta[name="viewport"]'), consigne = vue.content;
      vue.content = consigne.replace('viewport-fit=cover', 'viewport-fit=auto'); setTimeout(() => { vue.content = consigne; }, 80);
    };
    const encore = () => { relire(); minuteries.forEach(clearTimeout); minuteries = [...RELIRE.map((ms) => setTimeout(relire, ms)), setTimeout(reveiller, REVEIL)]; }, revenir = () => { frais = true; encore(); };
    document.addEventListener('focusout', () => setTimeout(() => { if (SAISIE.enCours()) return; window.scrollTo(0, 0); encore(); }, CLAVIER)); // le clavier s'en va : la page revient en haut, et l'on relit la taille qu'on avait ignoree
    window.addEventListener('resize', (ev) => { CADRE_MOBILE.poser(); if (ev.isTrusted) encore(); }); ['orientationchange', 'pageshow'].forEach((n) => window.addEventListener(n, revenir)); document.addEventListener('visibilitychange', () => { if (!document.hidden) revenir(); });
    CADRE_MOBILE.poser(); new ResizeObserver(relire).observe(CADRE_MOBILE.temoin()); encore();
  }

  /** Le jeu se joue couche. Debout, on le dit ; en plein ecran, Android peut coucher l'ecran tout seul. */
  function coucher() {
    const mot = creer('div', 'a-coucher', creer('i'), creer('p', '', 'Tourne ton téléphone')); mot.setAttribute('role', 'status'); document.body.append(mot);
    document.addEventListener('fullscreenchange', () => { const o = window.screen.orientation; if (document.fullscreenElement && o && o.lock) o.lock('landscape').catch((err) => console.info('Écran non couché :', err.message)); });
  }

  /** Un telephone n'ouvre le son que lorsque le doigt se leve ; le jeu, lui, l'attend quand il se pose. Un appel ou un verrouillage le coupent aussi. */
  function ouvrirSon() {
    let essais = 0; const ouvrir = () => { if (!SONS.volumeFilm() || SONS.etat().ouvert) return; SONS.regler({}); essais += 1; if (essais > 1) document.dispatchEvent(new Event('visibilitychange')); };
    ['touchend', 'click'].forEach((n) => window.addEventListener(n, ouvrir, DEVANT));
  }

  /** L'ecran reste allume tant qu'on joue. */
  function garderAllume() {
    if (!navigator.wakeLock) return; let verrou = null, fin = 0, demande = false;
    const lacher = () => { if (verrou) verrou.release().catch((err) => console.info('Veille :', err.message)); };
    const demander = () => {
      clearTimeout(fin); fin = setTimeout(lacher, VEILLE); if (document.hidden || verrou || demande) return; demande = true;
      navigator.wakeLock.request('screen').then((v) => { verrou = v; v.addEventListener('release', () => { verrou = null; }); }).catch((err) => console.info('Veille :', err.message)).finally(() => { demande = false; });
    };
    window.addEventListener('click', demander, DEVANT);
  }

  /** Le bouton retour d'Android annule ou revient en jeu, comme Echap sur un ordinateur, au lieu de quitter la page. Une fenetre ouverte se ferme deja toute seule. */
  function tenirRetour() {
    if (!android) return; const poser = () => window.history.pushState({ jeu: true }, '');
    window.addEventListener('click', poser, { capture: true, once: true }); window.addEventListener('popstate', () => { poser(); if (!document.querySelector('dialog[open]')) DOIGT.taper('keydown', 'Escape'); });
  }

  /** Sur l'ecran-titre, une fois : comment poser le jeu sur l'ecran d'accueil. La, il a tout l'ecran. Sur iPhone c'est aussi le seul endroit ou Safari n'efface jamais une partie, et il a sa propre sauvegarde : autant le dire avant de commencer. */
  function proposerAppli(scene) {
    if (installee() || localStorage.getItem(ASTUCE)) return; const mot = creer('p', 'poser-appli'), auTitre = () => Boolean(scene.querySelector('.titre')); mot.hidden = true; let pret = false;
    const montrer = () => { mot.hidden = !pret || !auTitre(); }, ranger = () => { localStorage.setItem(ASTUCE, '1'); mot.remove(); }, non = creer('button', 'petit', 'Plus tard'); non.addEventListener('click', ranger);
    const dire = (texte, ...boutons) => { mot.replaceChildren(creer('span', '', texte), ...boutons, non); pret = true; montrer(); };
    if (pomme) dire(PARTIE.charger() ? ASTUCES.suivre : ASTUCES.pomme); else setTimeout(() => { if (!pret) dire(ASTUCES.android); }, PATIENCE);
    window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); const oui = creer('button', 'principal', 'Installer'); oui.addEventListener('click', () => { ev.prompt(); ranger(); }); dire(ASTUCES.installer, oui); });
    window.addEventListener('appinstalled', ranger); document.getElementById('cadre').append(mot); new MutationObserver(montrer).observe(scene, { childList: true });
  }

  /** « Exporter » ouvre le partage du telephone : Fichiers, messages, courriel. S'il n'accepte pas ce fichier, il se telecharge comme sur un ordinateur. */
  function partagerFichiers() {
    const { telecharger } = BLOC; if (!navigator.canShare) return;
    BLOC.telecharger = (f) => {
      const files = [new File([f.contenu], f.nom, { type: 'application/json' })]; if (!navigator.canShare({ files })) { telecharger(f); return; }
      navigator.share({ files, title: 'Cap Tempête' }).catch((err) => { if (err.name !== 'AbortError') telecharger(f); });
    };
  }

  /** L'entree dans la Zone est peinte pour un ecran de 1280 x 720 : ici, elle va jusqu'aux bords. */
  function elargirZone() { const { monter } = TRANSE_SCENE; TRANSE_SCENE.monter = (o) => monter({ ...o, bords: CADRE_MOBILE.bords() }); }

  const scene = document.getElementById('scene'); RENDU.degager(() => CADRE_MOBILE.vue().haut); RESOLUTION.installer(scene); ACTUALISER.installer(scene); suivreEcran(); coucher(); MOTS_MOBILE.veiller(document.body); MOTS_MOBILE.peindre(CanvasRenderingContext2D.prototype); DOIGT.suivre(); MANETTE.veiller(scene); ouvrirSon(); garderAllume(); tenirRetour(); partagerFichiers(); elargirZone(); proposerAppli(scene);
  if (navigator.storage && navigator.storage.persist && !/Firefox/.test(userAgent)) navigator.storage.persist().catch((err) => console.info('Parties :', err.message)); // le navigateur efface moins vite les parties
})();
