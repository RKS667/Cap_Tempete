// Quelqu'un en entier dans une case de menu, mais vivant : il respire et bouge comme sur le terrain. Meme place et meme taille que sa vignette, qui reste affichee tant que son image n'est pas chargee.
var VIVANT = (function (CADRER, PANTIN) {
  'use strict';

  const FINESSE = 2, CADENCE = 40, DECALAGE = 430; // toile deux fois plus fine que la case ; une image toutes les CADENCE ms ; DECALAGE : pour que quatre voisins ne bougent pas ensemble
  /**
   * Ou poser une pose dans une case de l sur h. cadre : ce que rend CADRER.corps pour la pose de repos ; axe : l'axe de cette pose de repos ; [.., pl, , ax] : la pose a montrer.
   * { x : l'axe du corps, dans la case ; coupe : [elle deborde a gauche, a droite] }
   */
  function place({ f, de, sl }, axe, [, , pl, , ax], l) { const x = l / 2 - (de + sl / 2 - axe) * f; return { x, coupe: [x - ax * f < -1, x + (pl - ax) * f > l + 1] }; }

  /** @param {{ el: Function, vignette: Function, planche: Function, calme: boolean }} outils ceux du rendu en service */
  function creer(id, l, h, rang, { el, vignette, planche, calme }) {
    const fixe = vignette(id, l, h), p = calme ? null : planche(id); if (!p || p.anims.attente.length < 2) return fixe;
    const [, , pl, ph, ax] = p.anims.attente[0], cadre = CADRER.corps(id, { pl, ph, ax }, typeof PIXELS !== 'undefined' && PIXELS[id] ? PIXELS[id].anims.attente[0][3] : ph, l, h);
    const toile = el('canvas', { 'aria-hidden': 'true', style: `width:${l}px;height:${h}px` }), c = toile.getContext('2d'), boite = CADRER.marquer(el('span', { classe: 'vignette vivant' + CADRER.classe(id), style: `width:${l}px;height:${h}px` }, fixe), cadre.axe); toile.width = l * FINESSE; toile.height = h * FINESSE;
    const source = fixe.matches('canvas') ? fixe : fixe.querySelector('canvas'); toile.className = source ? source.className : ''; if (source) toile.style.setProperty('--sacre', source.style.getPropertyValue('--sacre'));
    let vu = false, dernier = -CADENCE;
    const image = (ms) => {
      if (vu && !boite.isConnected) return; vu = vu || boite.isConnected; requestAnimationFrame(image); if (!vu || ms - dernier < CADENCE || !PANTIN.prete(p)) return;
      dernier = ms; if (!toile.isConnected) boite.replaceChildren(toile); const t = ms + rang * DECALAGE, { x, coupe } = place(cadre, ax, PANTIN.pose(p.anims, t), l);
      c.setTransform(FINESSE, 0, 0, FINESSE, 0, 0); c.clearRect(0, 0, l, h); PANTIN.dessiner(c, p, { x, y: h, haut: ph * cadre.f, large: Infinity, ms: t }); CADRER.estomper(c, l, h, coupe);
    };
    requestAnimationFrame(image); return boite;
  }

  return { place, creer };
})(typeof CADRER !== 'undefined' ? CADRER : require('./cadrer.js'), typeof PANTIN !== 'undefined' ? PANTIN : require('./pantin.js'));
if (typeof module !== 'undefined') module.exports = VIVANT;
