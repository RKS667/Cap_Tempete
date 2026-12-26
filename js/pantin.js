// Un personnage anime hors combat, dessine dans une toile : il respire, joue son attaque a la demande, et peut n'etre qu'une silhouette.
// planche : ce que rend planche(id) du rendu en service, { anims, image, pixel }.
var PANTIN = (function () {
  'use strict';

  const PAS = 190, GESTE = 720; // en ms : une image de repos, une attaque entiere
  const prete = (planche) => Boolean(planche.image && planche.image.naturalWidth);

  /** La pose a montrer. geste : temps ecoule depuis le debut de son attaque, ou null s'il attend. */
  function pose({ attente, attaque }, ms, geste = null) {
    if (geste !== null && geste >= 0 && geste < GESTE && attaque && attaque.length) return attaque[Math.min(attaque.length - 1, Math.floor(geste / GESTE * attaque.length))];
    const n = attente.length, i = n > 1 ? Math.floor(ms / PAS) % (2 * n - 2) : 0; return attente[i < n ? i : 2 * n - 2 - i];
  }
  /** L'echelle qui le fait tenir dans haut x large, d'apres sa pose de repos : elle ne change donc pas quand il frappe. */
  const echelle = ({ attente }, haut, large) => { const [, , l, h] = attente[0]; return Math.min(haut / h, large / l); };

  let calque = null;
  /** La meme image, d'une seule couleur. */
  function silhouette(image, [x, y, l, h], ton) {
    calque = calque || document.createElement('canvas'); if (calque.width < l || calque.height < h) { calque.width = Math.max(calque.width, l); calque.height = Math.max(calque.height, h); }
    const c = calque.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, calque.width, calque.height); c.drawImage(image, x, y, l, h, 0, 0, l, h); c.globalCompositeOperation = 'source-in'; c.fillStyle = ton; c.fillRect(0, 0, l, h); return calque;
  }

  /**
   * Le dessine, les pieds en x, y. ton : une couleur, pour n'en montrer que l'ombre ; contour : une couleur qui deborde tout autour, de `bord` pixels d'ecran.
   * @param {{ x: number, y: number, haut: number, large: number, ms: number, sens?: number, geste?: number, ton?: string, contour?: string, bord?: number, alpha?: number, lumiere?: number }} o
   */
  function dessiner(c, planche, { x, y, haut, large, ms, sens = 1, geste = null, ton = null, contour = null, bord = 3, alpha = 1, lumiere = 1 }) {
    if (!prete(planche) || alpha <= 0) return; const q = pose(planche.anims, ms, geste), [sx, sy, l, h, ax, ay] = q, f = echelle(planche.anims, haut, large), souffle = geste === null ? 1 + Math.sin(ms / 320) * 0.012 : 1;
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(f * sens, f * souffle); c.imageSmoothingEnabled = !planche.pixel; c.imageSmoothingQuality = 'high';
    if (contour) { const ombre = silhouette(planche.image, q, contour), b = bord / f; [[-b, 0], [b, 0], [0, -b], [0, b]].forEach(([dx, dy]) => c.drawImage(ombre, 0, 0, l, h, dx - ax, dy - ay, l, h)); }
    if (ton) c.drawImage(silhouette(planche.image, q, ton), 0, 0, l, h, -ax, -ay, l, h); else { if (lumiere !== 1) c.filter = `brightness(${lumiere})`; c.drawImage(planche.image, sx, sy, l, h, -ax, -ay, l, h); }
    c.restore();
  }

  return { PAS, GESTE, prete, pose, echelle, dessiner };
})();
if (typeof module !== 'undefined') module.exports = PANTIN;
