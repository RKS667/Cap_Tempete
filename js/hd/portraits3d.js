// De vrais visages sur les avis de recherche, les portraits et les ecrans : ils sont decoupes dans les planches des personnages. Globale PORTRAITS3D.
var PORTRAITS3D = (function (T, X, K, IMAGES) {
  'use strict';

  const DENSITE = 64, NET = 0.12; // DENSITE : pixels par case d'un avis, deux fois plus fins que les murs ; NET : a cette difference pres, un visage garde ses vrais pixels
  const encours = new Set(), planche = (id) => PIXELS[id] || PIXELS[IMAGES.source(id)]; // a l'apogee, on garde la planche d'origine
  let chef = null;
  /** Le capitaine, tel qu'il est aujourd'hui : { image, nom, prime }. Sa tete finit sur les murs des tavernes des que la Marine lui a donne un prix. */
  const suivre = (qui) => { chef = qui; };

  // --- les lettres : trois pixels sur cinq --------------------------------------------------------------------------------
  const LETTRES = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '-': '000000111000000' };
  const PAS = 4, HAUT = 5, pave = (c, t, x, y, l, h) => { c.fillStyle = t; c.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(h)); };
  /** Ecrit un mot, centre sur x. k : la taille d'un point. Un mot trop long pour `large` devient deux traits d'encre. */
  function ecrire(c, mot, x, y, k, teinte, large = Infinity) {
    const net = mot.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), l = (net.length * PAS - 1) * k; if (l > large) { pave(c, teinte, x - large / 2, y + k, large, k); pave(c, teinte, x - large * 0.36, y + k * 3, large * 0.72, k); return; }
    [...net].forEach((q, n) => [...(LETTRES[q] || '')].forEach((p, i) => { if (p === '1') pave(c, teinte, x - l / 2 + (n * PAS + i % 3) * k, y + Math.floor(i / 3) * k, k, k); }));
  }

  // --- les visages ----------------------------------------------------------------------------------------------------------
  /** Une planche dont chaque pixel plein change de couleur : mue(r, v, b) => [r, v, b]. Pour une silhouette vide, une vieille photo, un habit de nonne. */
  function muer(im, [x, y, l, h], mue) {
    const toile = X.creerToile(l, h), c = toile.getContext('2d'); c.drawImage(im, x, y, l, h, 0, 0, l, h); const d = c.getImageData(0, 0, l, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const [rouge, vert, bleu] = mue(p[i], p[i + 1], p[i + 2]); p[i] = rouge; p[i + 1] = vert; p[i + 2] = bleu; } c.putImageData(d, 0, 0); return toile;
  }
  /** Dessine quelqu'un dans une boite [x, y, l, h] : le haut de son corps (part), ou tout entier (part 1). pose : [mouvement, image]. envers : il regarde a gauche. mue : change ses couleurs. */
  function dessiner(c, im, { id, boite: [x, y, l, h], part = 0.5, pose = ['attente', 0], envers = false, voile = null, mue = null }) {
    const { anims } = planche(id), [px, py, pl, ph, ax] = (anims[pose[0]] || anims.attente)[pose[1]] || anims.attente[0], brut = h / (ph * part), k = Math.abs(brut - 1) < NET ? 1 : brut, sl = l / k, sh = h / k, sx = ax - sl / 2, g = Math.max(0, sx), d = Math.min(pl, sx + sl), bas = Math.min(ph, sh);
    c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip(); c.imageSmoothingEnabled = k < 1; c.imageSmoothingQuality = 'high'; if (envers) { c.translate(x * 2 + l, 0); c.scale(-1, 1); }
    const [de, dx, dy] = mue ? [muer(im, [px, py, pl, ph], mue), 0, 0] : [im, px, py];
    c.drawImage(de, dx + g, dy, d - g, bas, Math.round(x + (g - sx) * k), y, Math.round((d - g) * k), Math.round(bas * k)); if (voile) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = voile; c.fillRect(x, y, l, h); } c.restore();
  }
  const adresse = (id) => (planche(id).src ? Promise.resolve(planche(id).src) : IMAGES.parScript(IMAGES.source(id)));
  const lire = async (id) => { const src = await adresse(id), im = new Image(); await new Promise((ok, echec) => { im.onload = ok; im.onerror = () => echec(new Error('Image illisible')); im.src = src; }); return im; };
  /** Des que toutes les planches sont lues, dessine chacun a sa place, puis appelle suite(). Une planche qui manque laisse son cadre vide. */
  function placer(c, gens, suite) {
    if (typeof Image === 'undefined' || !gens.length) return; const ids = [...new Set(gens.map((g) => g.id))];
    const p = Promise.all(ids.map((id) => lire(id).catch((err) => { console.warn('Portrait sans image : ' + id, err); return null; }))).then((ims) => { gens.forEach((g) => { const im = ims[ids.indexOf(g.id)]; if (im) dessiner(c, im, g); }); suite(); });
    encours.add(p); p.then(() => encours.delete(p));
  }
  /** Attend que tous les portraits demandes soient peints : l'atelier des photos en a besoin avant de tirer. */
  const preparer = async () => { while (encours.size) await Promise.all([...encours]); };

  /**
   * Une image debout, le pied en (0, 0, 0) : l x h pixels, n par case. fond(c) la peint, les gens s'y posent des que leurs planches sont lues, puis dessus(c) finit :
   * un cadre, une croix, une moustache. force : 0, la piece l'eclaire ; sinon elle brille d'elle-meme. Une image a fond vide garde ses trous.
   */
  function image(cle, l, h, { n = DENSITE, fond, gens = [], dessus = () => {}, force = 0 }) {
    const nom = 'portrait' + cle, map = X.texture(nom, () => { const toile = X.creerToile(l, h), c = toile.getContext('2d'); fond(c); dessus(c); placer(c, gens, () => { dessus(c); X.texture(nom).needsUpdate = true; }); return toile; }, { repete: false });
    const m = new T.Mesh(K.geo(`portrait${l},${h},${n}`, () => { const g = new T.PlaneGeometry(l / n, h / n); g.translate(0, h / n / 2, 0); return g; }), K.materiau(nom, () => (force ? new T.MeshBasicMaterial({ map, alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(force) }) : new T.MeshLambertMaterial({ map, alphaTest: 0.5 })))); m.receiveShadow = !force; return m;
  }

  // --- les avis de recherche -----------------------------------------------------------------------------------------------
  const PAPIER = ['#8a6a40', '#c8a868', '#e8d09c', '#f4e4b8'], ENCRE = '#4a2e20', CIELS = ['#8cb0b8', '#b8a070', '#a4b488', '#c09c84', '#9ca4c0'];
  const CELEBRES = ['shanks', 'barbe_blanche', 'buggy', 'kaido', 'ace', 'big_mom', 'arlong', 'kid', 'krieg', 'law', 'alvida', 'crocodile'];
  /** Ou se met la photo d'un avis de l x h pixels, pose en (x, y). */
  const photo = (x, y, l, h) => { const t = l >= 46 ? 2 : 1, haut = 3 + HAUT * t + 2, bas = l >= 38 ? 17 : 8; return [x + 3, y + haut, l - 6, h - haut - bas]; };
  /** Un avis, sans le visage : le papier jauni, le titre, le nom et le prix. */
  function papier(c, x, y, l, h, { nom = '', prix = '', graine = 0 } = {}) {
    const d = X.des(graine * 31 + 5), t = l >= 46 ? 2 : 1, m = x + l / 2, [, py, pl, ph] = photo(x, y, l, h), bas = py + ph;
    pave(c, PAPIER[0], x, y, l, h); pave(c, PAPIER[2], x, y, l - 1, h - 1); pave(c, PAPIER[3], x + 1, y + 1, l - 4, h - 4); for (let i = 0; i < l * h / 40; i++) pave(c, PAPIER[d() < 0.7 ? 2 : 1], x + 1 + Math.floor(d() * (l - 3)), y + 1 + Math.floor(d() * (h - 3)), 1 + Math.floor(d() * 2), 1);
    pave(c, PAPIER[1], x + l - 4, y + h - 3, 3, 2); ecrire(c, 'WANTED', m, y + 3, t, ENCRE); pave(c, ENCRE, x + 2, py - 1, l - 4, ph + 2); pave(c, CIELS[graine % CIELS.length], x + 3, py, pl, ph); pave(c, 'rgba(255,255,255,.18)', x + 3, py, pl, Math.round(ph * 0.4));
    if (l < 38) { pave(c, ENCRE, m - l * 0.3, bas + 3, l * 0.6, 1); pave(c, '#8a5c3c', m - l * 0.36, bas + 5, l * 0.72, 1); return; }
    ecrire(c, nom, m, bas + 3, 1, ENCRE, l - 8); if (prix) ecrire(c, prix, m, bas + 10, 1, ENCRE, l - 6); else { pave(c, '#8a5c3c', m - l * 0.34, bas + 10, l * 0.68, 1); pave(c, '#8a5c3c', m - l * 0.24, bas + 12, l * 0.48, 1); }
  }
  const clou = (c, x, y) => { pave(c, '#7c2018', x - 1, y, 3, 3); pave(c, '#e05c44', x - 1, y, 2, 2); pave(c, '#ffc8a8', x - 1, y, 1, 1); };
  /** Une grande croix de peinture rouge, et une brulure de cigare. */
  function rayer(c, x, y, l, h) { for (let i = 0; i <= h; i++) { const u = Math.round(i / h * (l - 4)); pave(c, '#a8281c', x + u, y + i, 4, 1); pave(c, '#a8281c', x + l - 4 - u, y + i, 4, 1); } pave(c, '#2c1a14', x + l - 11, y + h - 9, 5, 5); pave(c, '#8a5430', x + l - 12, y + h - 8, 1, 3); pave(c, '#8a5430', x + l - 6, y + h - 8, 1, 3); }
  /** Une moustache en guidon, au feutre. */
  function moustache(c, x, y) { const t = '#1c1620'; [[0, 0, 4], [-4, 0, 4], [4, 0, 4], [-7, -1, 4], [7, -1, 4], [-9, -3, 2], [10, -3, 2], [-8, -4, 2], [8, -4, 2]].forEach(([i, j, l]) => pave(c, t, x + i - 1, y + j, l, 2)); }
  /** Un avis seul, de l x h pixels. qui : { image, nom, prix }. */
  function avis(cle, l, h, qui, { graine = 0, barre = false, moustachu = false } = {}) {
    const boite = photo(0, 0, l, h); return image(`avis${cle}${qui.image}`, l, h, { fond: (c) => papier(c, 0, 0, l, h, { ...qui, graine }), gens: [{ id: qui.image, boite, part: qui.part || 0.46 }], dessus: (c) => { if (moustachu) moustache(c, boite[0] + boite[2] / 2 + 3, boite[1] + boite[3] * 0.72); if (barre) rayer(c, 3, 3, l - 6, h - 6); clou(c, l / 2, 1); } });
  }

  // --- ceux des murs : cinq avis punaises ------------------------------------------------------------------------------------
  const MUR = { l: 100, h: 76, avis: [[0, 4], [34, 0], [68, 8], [16, 41], [52, 38]], taille: [28, 35] };
  /** Qui est sur ce mur : les plus recherches du monde, et le capitaine en premier des qu'il a un prix. */
  function cherches(graine) { const n = CELEBRES.length, autres = Array.from({ length: MUR.avis.length + 1 }, (_, i) => CELEBRES[(graine * 5 + i * 7) % n]).filter((id) => !chef || !chef.image.startsWith(id)); return [...(chef && chef.prime ? [chef.image] : []), ...autres].slice(0, MUR.avis.length); }
  /** Les cinq avis d'un mur : leur image, a poser dessus. La cle dit qui on y voit : elle change avec le capitaine. */
  function placarder(graine) {
    const gens = cherches(graine), ordre = [1, 0, 2, 4, 3], [l, h] = MUR.taille, lieux = gens.map((id, i) => ({ id, i, lieu: MUR.avis[ordre[i]] }));
    return image('mur' + gens.join(), MUR.l, MUR.h, { fond: (c) => lieux.forEach(({ lieu: [x, y], i }) => papier(c, x, y, l, h, { graine: graine + i })), gens: lieux.map(({ id, lieu: [x, y] }) => ({ id, boite: photo(x, y, l, h), part: 0.46 })), dessus: (c) => lieux.forEach(({ lieu: [x, y] }) => clou(c, x + l / 2, y + 1)) });
  }

  return { suivre, capitaine: () => chef, ecrire, pave, image, avis, placarder, preparer, LETTRES, CELEBRES };
})(THREE, TEXTURES, KIT, IMAGES);
