// Avant le jeu : ce que le telephone sait faire de moins, et ce qui doit etre en place des la premiere image.
(function () {
  'use strict';
  if (typeof screen !== 'undefined' && !screen.orientation) try { Object.defineProperty(screen, 'orientation', { value: { type: innerWidth > innerHeight ? 'landscape-primary' : 'portrait-primary', angle: 0 }, configurable: true }); } catch (err) { console.info('orientation', err.message); }

  /** Les fenetres du jeu sont mises a l'echelle par « zoom ». Un Safari un peu ancien donne alors la place de ce qu'elles contiennent dans leurs px a elles, et non dans ceux de l'ecran : le portrait qu'on fait glisser restait loin du doigt. On la remet en px de l'ecran. */
  function redresserPlaces() {
    const { getBoundingClientRect: mesurer } = Element.prototype, essai = document.createElement('b'); essai.style.cssText = 'position:fixed;left:0;top:0;width:100px;height:1px;zoom:.5;visibility:hidden';
    document.documentElement.append(essai); const juste = mesurer.call(essai).width < 75; essai.remove(); if (juste) return;
    const echelle = (n) => { let z = 1; for (let q = n; q; q = q.parentElement) z *= parseFloat(getComputedStyle(q).zoom) || 1; return z; };
    Element.prototype.getBoundingClientRect = function () { const r = mesurer.call(this), z = echelle(this); return z === 1 ? r : new DOMRect(r.x * z, r.y * z, r.width * z, r.height * z); };
  }
  redresserPlaces();

  /** Un bouton colle au bas d'une zone qui defile : dans une page reduite par « scale », Safari compte la reduction deux fois, et le bouton remonte sur le texte. On le mesure une fois ; la classe dit au style de rattraper (voir le chantier dans telephone/pages.css). */
  function mesurerColle() {
    const zone = document.createElement('div'), avant = document.createElement('div'), bas = document.createElement('b'); zone.style.cssText = 'position:fixed;left:0;top:0;width:9px;height:100px;overflow:auto;visibility:hidden;transform:scale(.5);transform-origin:0 0'; avant.style.height = '200px'; bas.style.cssText = 'display:block;position:sticky;bottom:0;height:10px';
    zone.append(avant, bas); document.documentElement.append(zone); document.documentElement.classList.toggle('colle-mal', bas.getBoundingClientRect().bottom < 40); zone.remove(); // juste : 50 ; compte deux fois : 25
  }
  mesurerColle();
})();
