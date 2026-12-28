// Jouer au doigt. Rien ici ne decide d'une regle : un geste devient ce que la souris ou le clavier auraient envoye au jeu.
// En combat : toucher agit ; garder le doigt pose, ou le faire glisser, montre les degats sans frapper ; pendant le tour adverse, le garder pose accelere.
var DOIGT = (function () {
  'use strict';

  const TENU = 350, PRESSE = 280, AVALE = 700, LEVEE = 230, BOUGE = 12, BORD = 56, DEROULE = 9; // en ms : TENU, au-dela le doigt regarde sans agir ; PRESSE, doigt pose avant d'accelerer ; AVALE, temps ou le clic d'un doigt qui regardait est perdu ; LEVEE, pour soulever quelqu'un. En px : BOUGE, ce qu'un doigt peut trembler ; BORD, ou la page se deroule sous quelqu'un qu'on porte ; DEROULE, de combien par image
  const PRISES = '.page:is(.equipage, .entrainer) :is(.postes, .reserve) [data-membre]', DEVANT = { capture: true };
  const auDoigt = (ev) => ev.pointerType !== 'mouse', sur = (ev, choix) => (ev.target instanceof Element ? ev.target.closest(choix) : null), vibrer = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };
  const taper = (type, code, key = code, repeat = false) => document.body.dispatchEvent(new KeyboardEvent(type, { code, key, repeat, bubbles: true, cancelable: true }));

  // --- le combat ------------------------------------------------------------------------------------
  const combat = () => (typeof COMBAT !== 'undefined' && document.querySelector('.hud') ? COMBAT.lire() : null), aMoi = (s) => Boolean(s && (s.tour || s.marche));
  /** Dit a la scene que la souris est la, ou qu'elle est partie : le jeu montre l'apercu de la case, ou le retire. */
  const survoler = (toile, ev) => toile.dispatchEvent(ev ? new PointerEvent('pointermove', { clientX: ev.clientX, clientY: ev.clientY, pointerType: 'mouse' }) : new PointerEvent('pointerleave', { pointerType: 'mouse' }));

  function suivreCombat() {
    let pose = null, perdu = 0; // pose : le doigt sur la scene, ou sur l'ordre du navire ; perdu : jusqu'a quand son clic ne compte pas
    const lacher = () => { if (!pose) return; clearTimeout(pose.minuterie); if (pose.presse) taper('keyup', 'Space', ' '); pose = null; };
    window.addEventListener('pointerdown', (ev) => {
      if (!auDoigt(ev) || !ev.isPrimary) return; perdu = 0; const s = combat(), ou = s && sur(ev, '.toile, .hud-ordre'); lacher(); if (!ou) return;
      const scene = ou.matches('.toile'), mien = aMoi(s), moi = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, mien, regarde: false, presse: false }; pose = moi; if (scene) survoler(ou, mien ? ev : null);
      moi.minuterie = mien ? setTimeout(() => { moi.regarde = true; vibrer(8); }, TENU) : setTimeout(() => { if (aMoi(combat())) return; moi.presse = true; taper('keydown', 'Space', ' ', true); }, PRESSE);
    }, DEVANT);
    window.addEventListener('pointermove', (ev) => { if (pose && pose.mien && ev.pointerId === pose.id && Math.hypot(ev.clientX - pose.x, ev.clientY - pose.y) > BOUGE) pose.regarde = true; }, DEVANT);
    window.addEventListener('pointerup', (ev) => { if (!pose || ev.pointerId !== pose.id) return; if (pose.regarde) perdu = performance.now() + AVALE; lacher(); }, DEVANT);
    ['pointercancel', 'blur'].forEach((n) => window.addEventListener(n, lacher, DEVANT));
    // le doigt leve, l'apercu reste : on lit les chiffres que la main cachait
    window.addEventListener('pointerleave', (ev) => { if (auDoigt(ev) && ev.target instanceof Element && ev.target.matches('.hud ~ .toile, .toile:has(~ .hud)')) ev.stopPropagation(); }, DEVANT);
    window.addEventListener('click', (ev) => {
      const toile = combat() && sur(ev, '.toile'); if (performance.now() < perdu && (toile || sur(ev, '.hud-ordre'))) { perdu = 0; ev.stopPropagation(); ev.preventDefault(); return; }
      const s = combat(), avant = s && s.tour; if (toile) setTimeout(() => { if (toile.isConnected && avant !== s.tour) survoler(toile, null); }); // l'ordre est parti : plus rien a montrer
    }, DEVANT);
  }

  // --- les iles -------------------------------------------------------------------------------------
  function suivreIles() {
    // un pouce tient la manette : le navigateur ne fait un clic que du premier doigt, l'autre agit donc des qu'il se pose
    window.addEventListener('pointerdown', (ev) => { const b = auDoigt(ev) && !ev.isPrimary && sur(ev, '.invite'); if (b) { ev.preventDefault(); b.click(); } }, DEVANT);
    window.addEventListener('click', (ev) => { const parole = sur(ev, '.toile') && document.querySelector('.ile-hud > .parole'); if (parole) parole.click(); }, DEVANT); // toucher la scene tourne aussi la page
  }

  // --- soulever quelqu'un de son equipe -------------------------------------------------------------
  /** js/glisser.js prend quelqu'un des que la souris bouge. Au doigt, bouger deroule la page : il faut donc d'abord rester pose. */
  function suivreEquipe() {
    let prise = null; const lacher = () => { if (!prise) return; clearTimeout(prise.minuterie); prise.face.classList.remove('soulevee'); prise = null; };
    const derouler = () => { if (!prise || !prise.pas) return; prise.page.scrollTop += prise.pas; requestAnimationFrame(derouler); };
    window.addEventListener('pointerdown', (ev) => {
      if (!auDoigt(ev) || !ev.isPrimary) return; lacher(); const face = sur(ev, PRISES); if (!face) return;
      const moi = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, face, page: face.closest('.page'), libre: false, pas: 0 }; prise = moi; moi.minuterie = setTimeout(() => { moi.libre = true; face.classList.add('soulevee'); vibrer(10); }, LEVEE);
    }, DEVANT);
    window.addEventListener('pointermove', (ev) => {
      if (!prise || ev.pointerId !== prise.id) return; if (!prise.libre) { if (Math.hypot(ev.clientX - prise.x, ev.clientY - prise.y) > BOUGE) clearTimeout(prise.minuterie); ev.stopPropagation(); return; }
      const avant = prise.pas; prise.pas = ev.clientY < BORD ? -DEROULE : ev.clientY > window.innerHeight - BORD ? DEROULE : 0; if (prise.pas && !avant) requestAnimationFrame(derouler);
    }, DEVANT);
    document.addEventListener('touchmove', (ev) => { if (prise && prise.libre && ev.cancelable) ev.preventDefault(); }, { passive: false }); // la page ne bouge plus sous quelqu'un qu'on porte
    ['pointerup', 'pointercancel', 'blur'].forEach((n) => window.addEventListener(n, lacher, DEVANT));
  }

  // --- ce qu'une souris laisse derriere elle --------------------------------------------------------
  const DEPLIE = '.hud-defis'; // la liste des defis s'ouvre en entier quand on la touche : elle garde son effet
  /** Une liste de selecteurs, sans ceux qui attendent un survol. */
  function sansSurvol(selecteur) {
    let profond = 0; const l = ['']; for (const c of selecteur) { profond += c === '(' ? 1 : c === ')' ? -1 : 0; if (c === ',' && !profond) l.push(''); else l[l.length - 1] += c; }
    return l.map((s) => s.trim()).filter((s) => !s.includes(':hover') || s.includes(DEPLIE)).join(', ');
  }
  /** Au doigt, un survol ne finit pas : le bouton qu'on vient de toucher resterait allume ou souleve. On retire ces effets ; l'appui, lui, se voit toujours. */
  function oublierSurvol() {
    const trier = (boite) => { for (let i = boite.cssRules.length - 1; i >= 0; i--) { const r = boite.cssRules[i]; if (!r.selectorText) { if (r.cssRules) trier(r); continue; } if (!r.selectorText.includes(':hover')) continue; const garde = sansSurvol(r.selectorText); if (garde) r.selectorText = garde; else boite.deleteRule(i); } };
    [...document.styleSheets].forEach((f) => { try { trier(f); } catch (err) { console.info('Survol :', err.message); } });
  }

  function suivre() {
    suivreCombat(); suivreIles(); suivreEquipe(); if (window.matchMedia('(hover: none)').matches) oublierSurvol();
    document.addEventListener('touchstart', () => {}, { passive: true }); // Safari n'enfonce un bouton sous le doigt que si la page ecoute ce geste
    window.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && sur(ev, 'input[type="search"]')) ev.target.blur(); }, DEVANT); // la touche Entree range le clavier : la liste est deja triee
    window.addEventListener('contextmenu', (ev) => { if (!sur(ev, 'input, textarea')) ev.preventDefault(); }, DEVANT); // un doigt qui reste pose n'ouvre pas de menu
    ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (ev) => ev.preventDefault(), { passive: false })); // Safari : pas de zoom a deux doigts
  }
  return { TENU, taper, sansSurvol, suivre };
})();
if (typeof module !== 'undefined') module.exports = DOIGT;
