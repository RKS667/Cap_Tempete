// La resolution, sur un telephone : la taille que le jeu prend a l'ecran. D'elle-meme, elle suit le telephone ; si l'image ne va pas jusqu'aux bords, ou les depasse, le joueur choisit la sienne.
// Le choix reste sur l'appareil, a part de la partie : une sauvegarde venue d'ailleurs ne le change pas.
var RESOLUTION = (function () {
  'use strict';

  const CLE = 'cap-tempete.resolution', PAS = 2, MOINS = 0.6, COURT = [8, 90], GARDER = 420, REPETER = 30, PATIENCE = 2000; // PAS : px gagnes ou perdus a chaque touche ; MOINS : la plus petite taille, en part de l'ecran ; COURT : de combien l'iPhone se trompe, en px ; GARDER, REPETER : un bouton garde enfonce se repete, en ms ; PATIENCE : avant de dire qu'il manque un bout d'ecran, en ms
  const MODES = { auto: 'Automatique', ecran: 'Tout l\'écran', origine: '16:9', main: 'À la main' }, AUTO = { mode: 'auto' };
  const TEXTES = { but: 'Le cadre doré doit toucher les quatre bords de ton écran.', bande: 'Ton téléphone laisse une bande vide en bas. Mets-le debout, puis recouche-le.' };

  // --- les tailles : f, la fenetre, et e, l'ecran { l, h, appli }, en px ; appli : le jeu est pose sur l'ecran d'accueil d'un iPhone ---
  const couche = ({ l, h }) => ({ l: Math.max(l, h), h: Math.min(l, h) }), dans = (v, [min, max]) => Math.min(max, Math.max(min, Math.round(v)));
  /** Ce qui manque en bas : une appli ouverte telephone couche recoit parfois un ecran trop court (bogue 336512 de WebKit). 0 : tout est la. */
  function manque(f, e) { const g = couche(e), n = g.h - f.h; return e.appli && f.l > f.h && Math.abs(g.l - f.l) < 2 && n >= COURT[0] && n <= COURT[1] ? n : 0; }
  /** Les tailles permises. Une appli peut aller jusqu'au bout de l'ecran ; dans un navigateur, il s'arrete a la fenetre : le reste est sous ses barres. */
  function bornes(f, e) { const s = e.appli ? couche(e) : f, g = { l: Math.max(f.l, s.l), h: Math.max(f.h, s.h) }; return { l: [Math.round(g.l * MOINS), Math.round(g.l)], h: [Math.round(g.h * MOINS), Math.round(g.h)] }; }
  /** La taille voulue sur cette fenetre ; null : toute la fenetre, comme sans reglage. */
  function taille(choix, f, e) {
    const b = bornes(f, e), plein = (t) => (Math.abs(t.l - f.l) < 1 && Math.abs(t.h - f.h) < 1 ? null : t);
    if (choix.mode === 'ecran') return manque(f, e) ? couche(e) : null;
    if (choix.mode === 'origine') { const k = Math.min(f.l / 16, f.h / 9); return plein({ l: Math.round(16 * k), h: Math.round(9 * k) }); }
    return choix.mode === 'main' ? plein({ l: dans(choix.l, b.l), h: dans(choix.h, b.h) }) : null;
  }
  /** Un choix relu : faux ou abime, il redevient automatique. Une taille donnee a la main ne vaut que pour l'ecran ou elle a ete choisie. */
  function valider(c, e) {
    if (!c || !Object.hasOwn(MODES, c.mode)) return AUTO; if (c.mode !== 'main') return { mode: c.mode };
    return [c.l, c.h].every(Number.isFinite) && c.pour === ecranDit(e) ? { mode: 'main', l: c.l, h: c.h, pour: c.pour } : AUTO;
  }
  const ecranDit = (e) => { const g = couche(e); return `${g.l} x ${g.h}`; };

  // --- ce telephone ---
  let choix = AUTO, remarquer = () => {};
  const ecran = () => ({ l: window.screen.width, h: window.screen.height, appli: navigator.standalone === true });
  function relire() { try { return valider(JSON.parse(localStorage.getItem(CLE)), ecran()); } catch (err) { console.warn('Résolution illisible', err); return AUTO; } }
  function garder() { try { if (choix.mode === 'auto') localStorage.removeItem(CLE); else localStorage.setItem(CLE, JSON.stringify(choix)); } catch (err) { console.warn('Résolution non gardée', err); } }
  const effective = () => { const f = CADRE_MOBILE.fenetre(), t = taille(choix, f, ecran()) || f; return { l: Math.round(t.l), h: Math.round(t.h) }; };
  const ilManque = () => manque(CADRE_MOBILE.fenetre(), ecran());
  function changer(neuf) { const e = ecran(), b = bornes(CADRE_MOBILE.fenetre(), e); choix = valider({ mode: neuf.mode, l: dans(neuf.l, b.l), h: dans(neuf.h, b.h), pour: ecranDit(e) }, e); garder(); window.dispatchEvent(new Event('resize')); remarquer(); }
  const dire = () => { const { l, h } = effective(); return `${MODES[choix.mode]}, ${l} sur ${h}.`; };

  // --- la fenetre ---
  const creer = (nom, classe, ...dedans) => { const n = document.createElement(nom); if (classe) n.className = classe; n.append(...dedans); return n; };
  function bouton(classe, mot, agir) { const b = creer('button', classe, mot); b.type = 'button'; b.addEventListener('click', () => { SONS.jouer('clic'); agir(); }); return b; }
  /** Un bouton qu'on peut garder enfonce. Au clavier ou par un lecteur d'ecran, il n'agit qu'une fois. */
  function tenir(signe, nom, agir) {
    const b = creer('button', 'mire-pas', signe); let minuterie = 0; b.type = 'button'; b.setAttribute('aria-label', nom); const lacher = () => clearTimeout(minuterie), encore = () => { agir(); minuterie = setTimeout(encore, REPETER); };
    b.addEventListener('pointerdown', (ev) => { if (ev.button) return; b.setPointerCapture(ev.pointerId); lacher(); SONS.jouer('clic'); agir(); minuterie = setTimeout(encore, GARDER); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => b.addEventListener(n, lacher)); b.addEventListener('click', (ev) => { if (!ev.detail) agir(); }); return b;
  }
  function regler(cote, nom) {
    const valeur = creer('output'), bouger = (n) => () => { const t = effective(); changer({ mode: 'main', ...t, [cote]: t[cote] + n }); }; valeur.dataset.cote = cote;
    const g = creer('div', 'mire-cote', creer('b', '', nom), tenir('-', `${nom} : moins`, bouger(-PAS)), valeur, tenir('+', `${nom} : plus`, bouger(PAS))); g.setAttribute('role', 'group'); g.setAttribute('aria-label', nom); return g;
  }

  /** Un cadre dore marque la taille du jeu, par-dessus l'ecran qui la suit. La carte garde la taille de la fenetre : ses boutons ne bougent pas sous le doigt. Promesse tenue a la fermeture. */
  function ouvrir() {
    const modes = Object.keys(MODES).filter((m) => m !== 'ecran' || choix.mode === 'ecran' || ilManque()).map((m) => { const b = bouton('option', MODES[m], () => changer({ mode: m, ...effective() })); b.dataset.mode = m; return b; });
    const titre = creer('h2', '', 'Résolution'), fermer = bouton('principal', 'Valider', () => d.close()), carte = creer('section', 'mire-carte', titre, creer('p', '', TEXTES.but), creer('div', 'mire-modes', ...modes), creer('div', 'mire-cotes', regler('l', 'Largeur'), regler('h', 'Hauteur')), fermer);
    const d = creer('dialog', 'mire', creer('i', 'mire-cadre'), carte); titre.id = 'mire-titre'; d.setAttribute('aria-labelledby', titre.id);
    const marquer = () => {
      const f = CADRE_MOBILE.fenetre(), m = CADRE_MOBILE.mesurer(f.l, f.h), t = effective(); d.style.setProperty('--mire', (m.k * m.z).toFixed(4));
      modes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === choix.mode))); d.querySelectorAll('output').forEach((o) => { o.textContent = t[o.dataset.cote]; });
    };
    remarquer = marquer; window.addEventListener('resize', marquer); document.getElementById('cadre').append(d); marquer(); d.showModal(); fermer.focus();
    return new Promise((ok) => { d.addEventListener('close', () => { window.removeEventListener('resize', marquer); remarquer = () => {}; d.remove(); ok(); }); });
  }

  /** Une ligne de plus dans les reglages du jeu, en tete de « Image ». */
  function ajouterReglage() {
    const { ouvrir: ouvrirReglages } = REGLAGES;
    REGLAGES.ouvrir = (...tout) => {
      const fini = ouvrirReglages(...tout), titre = [...document.querySelectorAll('dialog.reglages h3')].find((h) => h.textContent === 'Image'); if (!titre) { console.warn('Réglages : pas de thème « Image »'); return fini; }
      const texte = creer('small', '', dire()), b = bouton('option', 'Régler', () => ouvrir().then(() => { texte.textContent = dire(); b.focus(); })); b.setAttribute('aria-label', 'Régler la résolution'); titre.after(creer('div', 'reglage', creer('div', '', creer('b', '', 'Résolution'), texte), b)); return fini;
    };
  }

  /** L'iPhone a oublie le bas de l'ecran, et ne s'est pas corrige tout seul : dire, sur l'ecran-titre, comment le retrouver. La plaque s'en va des que l'ecran est entier. */
  function prevenir(scene) {
    let tard = false, minuterie = 0; const utile = () => !tard && choix.mode === 'auto' && ilManque() > 0 && Boolean(scene.querySelector('.titre'));
    const montrer = () => { clearTimeout(minuterie); if (!utile()) mot.hidden = true; else if (mot.hidden) minuterie = setTimeout(() => { mot.hidden = !utile(); }, PATIENCE); };
    const mot = creer('p', 'poser-appli bande', creer('span', '', TEXTES.bande), bouton('principal', 'Régler', ouvrir), bouton('petit', 'Plus tard', () => { tard = true; montrer(); })); mot.hidden = true;
    document.getElementById('cadre').append(mot); new MutationObserver(montrer).observe(scene, { childList: true }); window.addEventListener('resize', montrer);
  }

  function installer(scene) { choix = relire(); CADRE_MOBILE.choisirAvec((f) => taille(choix, f, ecran())); ajouterReglage(); prevenir(scene); }
  return { MODES, TEXTES, manque, bornes, taille, valider, ilManque: () => choix.mode === 'auto' && ilManque() > 0, ouvrir, installer };
})();
if (typeof module !== 'undefined') module.exports = RESOLUTION;
