// La carte de la Grande Traversee : les etapes passees, la suivante, les grands chefs qui attendent, et le bateau entre deux iles. Globale SILLAGE.
var SILLAGE = (function () {
  'use strict';

  const L = 348, H = 80, VUES = 7, AVANT = 3, MARGE = 26, DEBUT = 46, GRAND = 2; // L x H : la carte, en gros pixels de GRAND ; VUES : les etapes montrees, dont AVANT deja passees
  const ENCRE = '#6b4426', PALE = '#b89468', ROUGE = '#b03020', TONS = [['#c89c5c', '#e4c080', '#8ca04c', '#a8bc60'], ['#a8885c', '#c8aa78', '#9c8c74', '#bcae94'], ['#b88c54', '#dcb878', '#6c9058', '#8cb070']];
  const pave = (c, t, x, y, l = 1, h = 1) => { c.fillStyle = t; c.fillRect(Math.round(x), Math.round(y), l, h); };
  /** Un tirage qui ne change pas d'une visite a l'autre. */
  const hasard = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  /** Les etapes montrees : [{ n, x, y, chef, passee, ici }], de gauche a droite. */
  function etapes(etape, pas) { const de = Math.max(1, etape - AVANT); return Array.from({ length: VUES }, (_, i) => { const n = de + i; return { n, x: DEBUT + i * (L - MARGE - DEBUT) / (VUES - 1), y: 40 + Math.round(Math.sin(n * 2.3) * 11), chef: n % pas === 0, passee: n < etape, ici: n === etape }; }); }

  // --- l'encre ----------------------------------------------------------------------------------------------------------------
  const vague = (c, x, y, t) => { pave(c, t, x, y); pave(c, t, x + 1, y - 1, 3); pave(c, t, x + 4, y); pave(c, t, x + 5, y + 1, 2); pave(c, t, x + 7, y); };
  /** Une ile : son sable, son herbe ou sa pierre, cernes d'encre, et des hachures dans la mer. */
  function ile(c, { n, x, y, chef }) {
    const r = chef ? 13 : 9, [a, b, d, e] = TONS[n % 3], bord = (u) => r * (0.8 + 0.34 * hasard(n, Math.floor(((u + Math.PI) / (Math.PI * 2)) * 9) % 9));
    for (let j = -r - 3; j <= r + 3; j++) for (let i = -r * 2; i <= r * 2; i++) {
      const u = Math.atan2(j * 1.7, i * 0.9), q = Math.hypot(i * 0.9, j * 1.7) / bord(u); if (q > 1.34) continue; if (q > 1) { if (q < 1.14) pave(c, ENCRE, x + i, y + j); else if ((i + j * 2) % 3 === 0) pave(c, PALE, x + i, y + j); continue; }
      pave(c, q > 0.74 ? (hasard(i + n, j) < 0.5 ? a : b) : hasard(i, j + n) < 0.4 ? d : e, x + i, y + j);
    }
    if (chef) crane(c, x, y - 8); else [palmier, pic, tour][n % 3](c, x, y - 1);
  }
  const palmier = (c, x, y) => { for (let k = 0; k < 8; k++) pave(c, ENCRE, x + (k > 4 ? 1 : 0), y - k); [[-5, -7], [-4, -8], [-3, -9], [-2, -9], [-1, -9], [2, -9], [3, -9], [4, -9], [5, -8], [6, -7], [-3, -6], [-2, -7], [4, -7], [5, -6], [1, -10], [2, -11]].forEach(([i, j]) => pave(c, '#5c7c34', x + i, y + j, 1, 2)); };
  const pic = (c, x, y) => { for (let k = 0; k < 11; k++) { const l = Math.round(k * 0.75); pave(c, '#8c7c68', x - l, y - 10 + k, l, 1); pave(c, '#c4b8a0', x, y - 10 + k, l + 1, 1); pave(c, ENCRE, x - l - 1, y - 10 + k); pave(c, ENCRE, x + l + 1, y - 10 + k); } pave(c, '#f8f4ec', x - 1, y - 9, 3, 2); pave(c, ENCRE, x, y - 11); };
  const tour = (c, x, y) => { pave(c, ENCRE, x - 3, y - 9, 7, 10); pave(c, '#e8dcc0', x - 2, y - 8, 5, 8); pave(c, '#c8b890', x + 1, y - 8, 2, 8); pave(c, ENCRE, x, y - 3, 1, 3); pave(c, ENCRE, x, y - 7, 1, 2); pave(c, ROUGE, x - 4, y - 11, 9, 2); pave(c, ROUGE, x - 2, y - 13, 5, 2); pave(c, ENCRE, x, y - 15, 1, 2); };
  /** Un crane sur deux os : quelqu'un de tres fort attend la. */
  function crane(c, x, y) { for (let k = -8; k <= 8; k++) [-1, 1].forEach((s) => { pave(c, ENCRE, x + k, y + 6 + s * Math.round(k * 0.6), 2, 3); pave(c, '#fbf4e2', x + k, y + 7 + s * Math.round(k * 0.6), 2, 1); }); [[-4, 9], [-6, 13], [-6, 13], [-6, 13], [-6, 13], [-6, 13], [-5, 11], [-4, 9], [-4, 9], [-4, 9]].forEach(([i, l], j) => { pave(c, ENCRE, x + i, y - 5 + j, l); if (j && j < 9) pave(c, '#fbf4e2', x + i + 1, y - 5 + j, l - 2); }); pave(c, ENCRE, x - 3, y - 2, 3, 3); pave(c, ENCRE, x + 2, y - 2, 3, 3); pave(c, ENCRE, x, y + 1); [-2, 0, 2].forEach((i) => pave(c, ENCRE, x + i, y + 3)); }
  const drapeau = (c, x, y) => { pave(c, ENCRE, x, y - 10, 1, 11); pave(c, ROUGE, x + 1, y - 10, 6, 4); pave(c, '#e06850', x + 1, y - 10, 6, 1); };
  const boussole = (c, x, y) => { [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([i, j], q) => { for (let k = 1; k < 10; k++) { const l = Math.max(0, Math.round(2.4 - k * 0.27)); for (let w = -l; w <= l; w++) pave(c, w < 0 ? ENCRE : q ? PALE : ROUGE, x + i * k + (j ? w : 0), y + j * k + (i ? w : 0)); } }); for (let a = 0; a < 40; a++) pave(c, PALE, x + Math.cos(a / 40 * 6.283) * 12, y + Math.sin(a / 40 * 6.283) * 12); };
  /** Un serpent de mer qui sort de l'eau : les vieilles cartes en mettent un la ou l'on ne sait plus. */
  function serpent(c, x, y) {
    const boucle = (cx, r) => { for (let j = -r; j <= 0; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j * 1.1); if (d > r + 0.4 || d < r - 5.4) continue; pave(c, d > r - 0.7 || d < r - 4.6 ? ENCRE : d > r - 2.6 ? '#8ca880' : '#d8d8a8', x + cx + i, y + j); } if (r > 7) for (let a = 1; a < 6; a++) pave(c, ROUGE, x + cx - Math.cos(a / 6 * Math.PI) * (r + 1), y - Math.sin(a / 6 * Math.PI) * (r + 1), 2, 2); };
    boucle(13, 9); boucle(28, 7); boucle(40, 5); for (let k = 0; k < 13; k++) { const u = Math.round(Math.sin(k / 12 * 2.6) * 2.4); pave(c, ENCRE, x - 3 + u, y - 12 + k, 6); pave(c, '#8ca880', x - 2 + u, y - 12 + k, 2); pave(c, '#d8d8a8', x + u, y - 12 + k, 2); }
    pave(c, ENCRE, x - 11, y - 18, 13, 8); pave(c, '#8ca880', x - 10, y - 17, 11, 4); pave(c, '#d8d8a8', x - 10, y - 12, 9, 1); pave(c, ENCRE, x - 10, y - 13, 8, 1); pave(c, '#fbf4e2', x - 5, y - 17, 3, 3); pave(c, ENCRE, x - 5, y - 16, 2, 2); pave(c, ROUGE, x - 14, y - 13, 4, 1); pave(c, ROUGE, x - 15, y - 14); pave(c, ROUGE, x - 15, y - 12); pave(c, ENCRE, x + 1, y - 21, 2, 4); pave(c, ENCRE, x - 3, y - 20, 2, 2);
    [-14, 4, 21, 34, 46].forEach((i) => vague(c, x + i, y + 1, ENCRE));
  }

  /** Le coin de mer le plus vide, loin des iles, de la rose des vents et du bateau. */
  function abri(l) { const ici = l.find((q) => q.ici), genes = [...l.flatMap((q) => [[q.x, q.y], [q.x, q.y + (q.chef ? 24 : 16)]]), [L - 14, 14], [ici.x - 25, ici.y + 4]]; return Array.from({ length: 60 }, (_, k) => [24 + (k % 20) * 14, [26, 56, 74][Math.floor(k / 20)]]).filter(([x]) => x < L - 60).map((p) => [Math.min(...genes.map(([x, y]) => Math.hypot(Math.max(0, Math.abs(x - p[0] - 14) - 24), (y - p[1] + 8) * 1.5))), p]).sort((a, b) => b[0] - a[0])[0][1]; }

  function peindre(l) {
    const toile = document.createElement('canvas'); toile.width = L; toile.height = H; toile.className = 'pixel'; toile.setAttribute('aria-hidden', 'true'); const c = toile.getContext('2d');
    for (let k = 0; k < 34; k++) { const x = 6 + hasard(k, 1) * (L - 20), y = 6 + hasard(k, 2) * (H - 14); if (l.every((q) => Math.hypot(q.x - x, (q.y - y) * 1.6) > 26)) vague(c, x, y, PALE); }
    l.slice(1).forEach((q, i) => { const p = l[i], n = Math.round((q.x - p.x) / 5); for (let k = 4; k < n - 3; k++) { const u = k / n; pave(c, q.passee || q.ici ? ROUGE : PALE, p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u - Math.sin(u * Math.PI) * 4, 2, 2); } });
    l.forEach((q) => { c.globalAlpha = q.passee || q.ici || q.chef ? 1 : 0.62; ile(c, q); c.globalAlpha = 1; if (q.passee) drapeau(c, q.x + 9, q.y - 1); }); boussole(c, L - 14, 14); const [sx, sy] = abri(l); serpent(c, sx, sy); return toile;
  }

  /** La carte : { el, etape, pas, bateau }. bateau : l'image du navire, posee devant la prochaine ile. */
  function creer({ el, etape, pas, bateau }) {
    const l = etapes(etape, pas), ici = l.find((q) => q.ici), a = (x, y) => `left:${(x * GRAND).toFixed(0)}px;top:${(y * GRAND).toFixed(0)}px`; bateau.style.cssText += `;${a(ici.x - 25, ici.y + 13)}`; bateau.classList.add('sillage-bateau'); bateau.setAttribute('aria-hidden', 'true');
    return el('div', { classe: 'sillage' }, el('div', {}, peindre(l), el('ol', { 'aria-label': 'La route' }, ...l.map((q) => el('li', { classe: q.ici ? 'ici' : q.passee ? 'passee' : '', style: a(q.x, q.y + (q.chef ? 12 : 9)), ...(q.ici ? { 'aria-current': 'step' } : {}) }, q.chef ? `${q.n} : chef` : String(q.n)))), bateau));
  }

  return { creer, etapes, VUES };
})();
if (typeof module !== 'undefined') module.exports = SILLAGE;
