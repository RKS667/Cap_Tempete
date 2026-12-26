// Un bouton a tenir : rien ne se passe tant qu'on ne reste pas appuye assez longtemps. Pour ce qu'un clic distrait ne doit pas faire, comme passer une scene.
var MAINTIEN = (function () {
  'use strict';

  const DUREE = 5000, TOUCHES = ['Enter', 'NumpadEnter', 'Space'], RAPPEL = 1600; // en ms. RAPPEL : le mot qui reste apres un clic trop court

  /**
   * @param {Function} el @param {{ texte: string, classe?: string, duree?: number, faire: () => void }} o faire : appele une fois, au bout de la duree
   * @returns {{ noeud: HTMLElement, appuyer: () => void, lacher: () => void }} appuyer et lacher : pour qu'une touche du clavier tienne le bouton a distance
   */
  function creer(el, { texte, classe = '', duree = DUREE, faire }) {
    const secondes = Math.round(duree / 1000), mot = el('span', {}, texte), aide = el('small', {}, `Reste appuyé ${secondes} s`), noeud = el('button', { classe: `maintien ${classe}`.trim(), 'aria-label': `${texte} : reste appuyé ${secondes} secondes` }, el('i', { 'aria-hidden': 'true' }), mot, aide);
    let depuis = null, fait = false, rappel = 0;
    const montrer = (part) => noeud.style.setProperty('--part', String(part));
    function suivre() {
      if (depuis === null || fait) return; const passe = performance.now() - depuis;
      if (passe >= duree) { fait = true; montrer(1); faire(); return; }
      montrer(passe / duree); aide.textContent = `Encore ${Math.ceil((duree - passe) / 1000)} s`; requestAnimationFrame(suivre);
    }
    function appuyer() { if (depuis !== null || fait) return; clearTimeout(rappel); depuis = performance.now(); noeud.classList.add('tenu'); suivre(); }
    /** Lache trop tot : tout repart de zero, et le bouton redit ce qu'il attend. */
    function lacher() { if (depuis === null || fait) return; depuis = null; montrer(0); aide.textContent = `Reste appuyé ${secondes} s`; rappel = setTimeout(() => noeud.classList.remove('tenu'), RAPPEL); }

    noeud.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); if (noeud.setPointerCapture) noeud.setPointerCapture(e.pointerId); appuyer(); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach((nom) => noeud.addEventListener(nom, lacher)); noeud.addEventListener('contextmenu', (e) => e.preventDefault()); // un doigt qui reste pose n'ouvre pas de menu
    noeud.addEventListener('keydown', (e) => { if (!TOUCHES.includes(e.code)) return; e.preventDefault(); if (!e.repeat) appuyer(); }); noeud.addEventListener('keyup', (e) => { if (TOUCHES.includes(e.code)) lacher(); });
    return { noeud, appuyer, lacher };
  }

  return { DUREE, creer };
})();
if (typeof module !== 'undefined') module.exports = MAINTIEN;
