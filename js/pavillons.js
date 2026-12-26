// Le pavillon de l'equipage, en pixels : la tete de mort des voiles, et les emblemes que le joueur choisit au chantier. Dessine sur n'importe quelle toile, dans les deux rendus.
var PAVILLONS = (function (N) {
  'use strict';

  const NOIR = '#1d1a24', BLANC = '#f6f0e2';
  function disque(c, x, y, a, b, ton) { c.fillStyle = ton; for (let dy = -b; dy <= b; dy++) { const l = Math.floor(a * Math.sqrt(Math.max(0, 1 - dy * dy / (b * b + 0.6)))); c.fillRect(x - l, y + dy, 2 * l + 1, 1); } }
  function trait(c, x1, y1, x2, y2, e, ton) { c.fillStyle = ton; for (let k = 0; k <= 90; k++) c.fillRect(Math.round(x1 + (x2 - x1) * k / 90) - e, Math.round(y1 + (y2 - y1) * k / 90) - e, 2 * e + 1, 2 * e + 1); }

  /** Une tete de mort sur deux os croises, centree en (x, y). z : 1 pour 68 pixels de large. */
  function crane(c, x, y, z, noir = NOIR, blanc = BLANC) {
    const e = (v) => Math.round(v * z), passes = [[Math.max(1, e(2)), noir], [0, blanc]];
    passes.forEach(([f, ton]) => [-1, 1].forEach((s) => {
      trait(c, x - s * e(27), y - e(15), x + s * e(27), y + e(19), e(2.4) + f, ton);
      [[-1, -15], [1, 19]].forEach(([q, h]) => { disque(c, x + q * s * e(28), y + e(h) - e(3), e(4) + f, e(4) + f, ton); disque(c, x + q * s * e(31), y + e(h) + e(3) * q, e(4) + f, e(4) + f, ton); });
    }));
    passes.forEach(([f, ton]) => { disque(c, x, y - e(3), e(17) + f, e(15) + f, ton); c.fillStyle = ton; c.fillRect(x - e(10) - f, y + e(6), 2 * (e(10) + f) + 1, e(13) + f); });
    [-7, 7].forEach((d) => disque(c, x + e(d), y - e(1), e(5), e(5.5), noir)); c.fillStyle = noir; c.fillRect(x - e(1), y + e(6), 2 * e(1) + 1, e(3));
    if (z > 0.6) for (let k = -2; k <= 2; k++) c.fillRect(x + k * e(4), y + e(12), 1, e(7)); c.fillRect(x - e(10), y + e(12), 2 * e(10) + 1, 1);
  }

  /** Le signe d'une voile, centre en (x, y), haut de h pixels : l'embleme choisi, cerne de sombre, ou la tete de mort. */
  function signer(c, cle, x, y, h, teinte, noir = NOIR, blanc = BLANC) {
    const grille = N.EMBLEMES[cle]; if (!grille) { crane(c, Math.round(x), Math.round(y), h / 46, noir, blanc); return; }
    const pas = Math.max(1, Math.round(h / 9)), x0 = Math.round(x - pas * 4.5), y0 = Math.round(y - pas * 4.5), cases = grille.split(' ').flatMap((l, j) => [...l].flatMap((v, i) => (v === '1' ? [[x0 + i * pas, y0 + j * pas]] : []))), bord = Math.max(1, Math.round(pas / 3));
    c.fillStyle = noir; cases.forEach(([a, b]) => c.fillRect(a - bord, b - bord, pas + 2 * bord, pas + 2 * bord)); c.fillStyle = teinte; cases.forEach(([a, b]) => c.fillRect(a, b, pas, pas));
  }

  return { NOIR, BLANC, disque, trait, crane, signer };
})(typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'));
if (typeof module !== 'undefined') module.exports = PAVILLONS;
