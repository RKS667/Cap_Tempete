// Les navires de la flotte, en pixels : l'image, la couleur de l'equipage sur ce qui se teint, son signe sur la voile, le pavillon qui bat, et ceux qui sont sur le pont.
// Planches : assets/navires/<navire>.png, l'image a gauche et le masque de ce qui se teint a droite (flotte_photo.cjs, flotte_pixels.py).
var BATEAUX = (function (REPERES, PAVILLONS) {
  'use strict';

  const DOSSIER = 'assets/navires/', photos = new Map(), faits = new Map(), CASE = 56; // pixels de la planche par case
  const PASSANTS = ['cotre', 'brick', 'trois_mats', 'vaisseau'];
  /** Le navire de quelqu'un que l'on croise, selon son rang. */
  const passant = (rang, noir) => PASSANTS[Math.max(0, Math.min(PASSANTS.length - 1, rang))] + (noir ? '_noir' : '');
  const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };
  const prete = (im) => im.complete && im.naturalWidth > 0; // la largeur est connue avant que l'image ne puisse se dessiner
  /** Previent quand la planche est chargee : quand(). */
  function photo(cle, quand) { if (!photos.has(cle)) { const im = new Image(); im.src = `${DOSSIER}${cle}.png`; photos.set(cle, im); } const im = photos.get(cle); if (quand && !prete(im)) im.addEventListener('load', quand, { once: true }); return im; }

  /** Tient sa promesse quand la planche est la, ou qu'elle manque. */
  const charger = (cle) => new Promise((ok) => { const im = photo(cle, () => ok(true)); if (prete(im)) ok(true); else im.addEventListener('error', () => { console.warn('Navire introuvable : ' + cle); ok(false); }, { once: true }); });

  /** La planche mise aux couleurs de l'equipage : { image, drapeau }, ou null tant qu'elle n'est pas chargee. Gardee d'une fois sur l'autre. */
  function peindre(cle, { teinte, embleme }) {
    const nom = `${cle}|${teinte}|${embleme}`; if (faits.has(nom)) return faits.get(nom); const im = photo(cle); if (!prete(im)) return null;
    const r = REPERES[cle], [l, h] = r.taille, image = toile(l, h), c = image.getContext('2d'), teint = toile(l, h), t = teint.getContext('2d'), [px, py] = r.pavillon.map(Math.round), [dl, dh] = r.drapeau;
    t.drawImage(im, l, 0, l, h, 0, 0, l, h); t.globalCompositeOperation = 'multiply'; t.fillStyle = teinte; t.fillRect(0, 0, l, h); t.globalCompositeOperation = 'destination-in'; t.drawImage(im, l, 0, l, h, 0, 0, l, h);
    c.drawImage(im, 0, 0, l, h, 0, 0, l, h); c.drawImage(teint, 0, 0); const drapeau = toile(dl + 4, dh + 16); drapeau.getContext('2d').drawImage(image, px, py - dh / 2 - 6, dl + 4, dh + 16, 0, 0, dl + 4, dh + 16);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fillRect(px + 1, py - dh / 2 - 6, dl + 3, dh + 16); c.restore(); signer(c, r, embleme, teinte);
    const fait = { image, drapeau, px, py: py - dh / 2 - 6 }; faits.set(nom, fait); return fait;
  }
  /** Le signe suit la pente de la vergue, colonne par colonne. */
  function signer(c, r, embleme, teinte) {
    const [x, y, h, pente] = r.signe, l = Math.ceil(h * 1.7), q = toile(l, h * 2), grille = embleme && embleme !== 'aucun'; PAVILLONS.signer(q.getContext('2d'), embleme, l / 2, h, Math.round(h * (grille ? 0.82 : 0.92)), teinte, r.noir || undefined, r.blanc || undefined);
    for (let i = 0; i < l; i++) c.drawImage(q, i, 0, 1, h * 2, Math.round(x - l / 2) + i, Math.round(y - h + (i - l / 2) * pente), 1, h * 2);
  }

  /**
   * Dessine le navire, sa ligne d'eau en (x, y). k : la taille d'un pixel de la planche ; sens : -1 pour aller a gauche.
   * porter(c, places) : dessine ceux qui sont a bord, places[i] = { x, y } a l'ecran ; le bordage passe ensuite devant leurs jambes. n : combien ils sont.
   */
  function dessiner(c, cle, livree, { x, y, k, sens = 1, ms = 0, n = 0, porter = null }) {
    const p = peindre(cle, livree); if (!p) return null; const r = REPERES[cle], [l, h] = r.taille, [ox, oy] = r.pied, ecran = ([a, b]) => [x + sens * (a - ox) * k, y + (b - oy) * k];
    const poser = (faire) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(sens, 1); c.imageSmoothingEnabled = false; faire(); c.restore(); };
    poser(() => { c.drawImage(p.image, 0, 0, l, h, -ox * k, -oy * k, l * k, h * k); const d = p.drapeau; for (let i = 0; i < d.width; i += 2) { const o = Math.round(Math.sin(ms / 170 - i * 0.26) * Math.min(2.2, i * 0.12)); c.drawImage(d, i, 0, 2, d.height, (p.px + i - ox) * k, (p.py + o - oy) * k, 2 * k, d.height * k); } });
    const places = Array.from({ length: n }, (_, i) => { const u = n === 1 ? 0.62 : 0.06 + 0.9 * i / (n - 1), [a, b] = r.pont, [px, py] = ecran([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); return { x: px, y: py }; });
    if (porter && n) { porter(c, places); const [a, b] = r.pont, haut = Math.round(Math.min(a[1], b[1]) - (r.pied[1] - a[1]) * 0.06); poser(() => { c.beginPath(); c.moveTo(-ox * k, (a[1] - 4 - oy) * k); c.lineTo((a[0] - ox) * k, (a[1] - 4 - oy) * k); c.lineTo((b[0] - ox) * k, (b[1] - 4 - oy) * k); c.lineTo((l - ox) * k, (haut - 30 - oy) * k); c.lineTo((l - ox) * k, (h - oy) * k); c.lineTo(-ox * k, (h - oy) * k); c.closePath(); c.clip(); c.drawImage(p.image, 0, 0, l, h, -ox * k, -oy * k, l * k, h * k); }); }
    return { ligne: r.eau.map(ecran), haut: (oy - r.pavillon[1]) * k, large: l * k * 0.5, p: k };
  }

  /** Une image fixe du navire, pour un bouton ou la carte : un canvas qui se remplit des que la planche est la. */
  function vignette(cle, livree, haut, classe = '') {
    const r = REPERES[cle], [l, h] = r.taille, f = toile(l, h); f.className = `pixel ${classe}`.trim(); f.style.height = `${haut}px`; f.style.width = `${Math.round(haut * l / h)}px`;
    const faire = () => { const c = f.getContext('2d'); c.clearRect(0, 0, l, h); dessiner(c, cle, livree, { x: r.pied[0], y: r.pied[1], k: 1 }); }; if (prete(photo(cle, faire))) faire(); return f;
  }

  return { CASE, passant, charger, peindre, dessiner, vignette };
})(REPERES_NAVIRES, PAVILLONS);
