// Mouvements de camera sans a-coup. Calculs purs. Un etat vaut { pos, vit }, avec les memes axes que la position visee.
var CAMERA = (function () {
  'use strict';

  const SOUPLESSE = 420; // en ms : temps pour rejoindre l'essentiel du trajet
  const SECOUSSE_MAX = 0.028, SEUIL = 14, FORCE = 20, BATTEMENT = 150, AMORTI = 110; // hauteur en cases, durees en ms

  const poser = (pos) => ({ pos: { ...pos }, vit: Object.fromEntries(Object.keys(pos).map((k) => [k, 0])) });

  /** Ressort amorti : demarre et s'arrete doucement, ne depasse jamais, et donne le meme trajet quelle que soit la cadence de l'ecran. */
  function suivre({ pos, vit }, but, dt) {
    const w = 2000 / SOUPLESSE, s = dt / 1000, f = Math.exp(-w * s);
    const axes = Object.keys(pos).map((k) => { const ecart = pos[k] - but[k], elan = (vit[k] + w * ecart) * s; return [k, but[k] + (ecart + elan) * f, (vit[k] - w * elan) * f]; });
    return { pos: Object.fromEntries(axes.map(([k, p]) => [k, p])), vit: Object.fromEntries(axes.map(([k, , v]) => [k, v])) };
  }

  const LISSAGE = 170, AVANCE = SOUPLESSE / 1000 + 0.1; // LISSAGE : en ms, une hesitation du joueur ne fait pas sauter l'image. AVANCE : en secondes, de quoi rattraper le ressort et montrer un peu la suite
  /** Vise plus loin dans le sens de la marche, de `avance` secondes de trajet. Renvoie une fonction (x, y, dt) => point a viser. */
  function devancer(avance) {
    let avant = null, vx = 0, vy = 0;
    return (x, y, dt) => { if (avant && dt > 0) { const f = 1 - Math.exp(-dt / LISSAGE); vx += ((x - avant.x) / dt * 1000 - vx) * f; vy += ((y - avant.y) / dt * 1000 - vy) * f; } avant = { x, y }; return { x: x + vx * avance, y: y + vy * avance }; };
  }

  /** Decalage vertical `ms` apres un choc : une oscillation courte et reguliere, seulement pour les gros coups. */
  const secouer = (force, ms) => (force < SEUIL ? 0 : SECOUSSE_MAX * Math.min(1, force / FORCE) * Math.sin(ms / BATTEMENT * 2 * Math.PI) * Math.exp(-ms / AMORTI));

  const BASCULE = 260; // en ms : temps pour que l'image prenne l'essentiel de sa nouvelle pente
  /** Pente de l'image `dt` ms plus tard, en radians. net : d'un coup, sans mouvement. */
  const pencher = (avant, but, dt, net) => (net || Math.abs(but - avant) < 1e-4 ? but : avant + (but - avant) * (1 - Math.exp(-dt / BASCULE)));
  /** Un point de l'ecran, tourne de `angle` autour du centre (cx, cy). */
  const tourner = (x, y, angle, cx, cy) => { const c = Math.cos(angle), s = Math.sin(angle), u = x - cx, v = y - cy; return { x: cx + u * c - v * s, y: cy + u * s + v * c }; };

  /** Angle a donner, dans le monde, a ce qui doit rester droit sur l'image : la vue plonge de `plongee`, ce qui accentue les devers. */
  const redresser = (penche, plongee) => Math.atan(Math.tan(penche) * Math.cos(plongee));

  return { poser, suivre, devancer, secouer, pencher, tourner, redresser, AVANCE, SECOUSSE_MAX, SEUIL };
})();
if (typeof module !== 'undefined') module.exports = CAMERA;
