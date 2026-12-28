// La manette des iles : un rond en bas a gauche, sous le pouce. Elle tient les fleches du clavier a la place du joueur ; poussee a fond, elle fait courir.
var MANETTE = (function (DOIGT) {
  'use strict';

  const MORTE = 0.24, COURSE = 0.84, REDITE = 110; // MORTE, COURSE : part du rayon ou l'on ne bouge pas encore, et ou l'on court ; REDITE : en ms, le jeu oublie les fleches a chaque dialogue, on les lui redit
  const FLECHES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  /** Les fleches a tenir pour aller vers (x, y), le rayon valant 1 : huit directions egales, et rien pres du centre. */
  function fleches(x, y) {
    if (Math.hypot(x, y) < MORTE) return []; const angle = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4, vers = [Math.round(Math.cos(angle)), Math.round(Math.sin(angle))];
    return Object.keys(FLECHES).filter((k) => FLECHES[k].some((pas, axe) => pas && pas === vers[axe]));
  }
  const court = (x, y) => Math.hypot(x, y) >= COURSE;

  function creer() {
    const noeud = document.createElement('div'), bouton = document.createElement('i'); noeud.className = 'manette'; noeud.setAttribute('aria-hidden', 'true'); noeud.append(bouton); let tenue = null;
    const tenir = (voulues) => { tenue.touches.filter((k) => !voulues.includes(k)).forEach((k) => DOIGT.taper('keyup', k)); voulues.forEach((k) => DOIGT.taper('keydown', k, k, tenue.touches.includes(k))); tenue.touches = voulues; };
    const lacher = () => { if (!tenue) return; tenir([]); clearInterval(tenue.redite); tenue.fin.abort(); tenue = null; noeud.classList.remove('tenue', 'course'); bouton.style.translate = ''; };
    const pousser = (ev) => {
      const r = noeud.getBoundingClientRect(), rayon = r.width / 2, x = (ev.clientX - r.left) / rayon - 1, y = (ev.clientY - r.top) / rayon - 1, l = Math.max(1, Math.hypot(x, y)), vite = court(x, y);
      bouton.style.translate = `${x / l * 62}% ${y / l * 62}%`; noeud.classList.toggle('course', vite); tenir([...fleches(x, y), ...(vite ? ['Shift'] : [])]);
    };
    noeud.addEventListener('pointerdown', (ev) => {
      if (tenue) return; ev.preventDefault(); ev.stopPropagation(); const fin = new AbortController(), suite = { signal: fin.signal, capture: true }, { pointerId } = ev, mien = (f) => (e) => { if (e.pointerId === pointerId) f(e); };
      tenue = { touches: [], fin, redite: setInterval(() => { if (noeud.isConnected) tenir(tenue.touches); else lacher(); }, REDITE) }; noeud.classList.add('tenue'); pousser(ev);
      window.addEventListener('pointermove', mien(pousser), suite); ['pointerup', 'pointercancel'].forEach((n) => window.addEventListener(n, mien(lacher), suite)); window.addEventListener('blur', lacher, suite);
    });
    return noeud;
  }

  /** Pose une manette sur chaque ile ou l'on debarque. Elle part avec l'ecran de l'ile. */
  function veiller(scene) {
    const poser = () => { const hud = scene.querySelector(':scope > .ile-hud'); if (hud && !hud.querySelector('.manette')) hud.append(creer()); };
    new MutationObserver(poser).observe(scene, { childList: true }); poser();
  }
  return { fleches, court, veiller };
})(typeof DOIGT !== 'undefined' ? DOIGT : require('./gestes.js'));
if (typeof module !== 'undefined') module.exports = MANETTE;
