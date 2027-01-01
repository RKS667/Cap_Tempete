// Les emblemes des attaques (un poing, un loup, une lune...), prets pour les deux rendus : une image en gris (rouge : intensite, vert : halo, transparence : la forme), ou deja teintee.
var EMBLEMES = (function (SOURCES) {
  'use strict';

  const PEINTRES = Object.assign({}, ...SOURCES), NOMS = Object.keys(PEINTRES);
  const COTE = 128, MARGE = 14, ECHELLE = (COTE - 2 * MARGE) / 100; // la marge laisse de la place au halo
  /** Ce qui se dresse, lame en haut, quand il ne vole pas : dessine couche, il regarde a droite. */
  const COUCHES = new Set(['epee', 'katana', 'katanas', 'dague', 'massue', 'lance', 'trident', 'fleche', 'fleches', 'kukri', 'obus', 'balle', 'fusee', 'vis', 'seringue', 'pistolet']);

  /** Les outils donnes aux peintres, sur un contexte deja mis a l'echelle 0 a 100. */
  function outils(c) {
    const gris = (ton) => { const v = Math.round(Math.max(0, Math.min(1, ton)) * 255); return `rgb(${v},${v},${v})`; };
    const f = (d, ton) => { c.fillStyle = gris(ton); c.fill(new Path2D(d)); }, l = (d, large, ton) => { c.strokeStyle = gris(ton); c.lineWidth = large; c.stroke(new Path2D(d)); };
    const o = (x, y, r, ton, ry = r) => { c.fillStyle = gris(ton); c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
    const v = (d) => { c.globalCompositeOperation = 'destination-out'; c.fill(new Path2D(d)); c.globalCompositeOperation = 'source-over'; };
    const t = (n, fn, de = 0) => { for (let i = 0; i < n; i++) { c.save(); c.translate(50, 50); c.rotate(de + i / n * Math.PI * 2); c.translate(-50, -50); fn(i); c.restore(); } };
    const m = (fn) => { fn(); c.save(); c.translate(100, 0); c.scale(-1, 1); fn(); c.restore(); };
    return { f, l, o, v, t, m };
  }

  const toile = (cote) => { const e = document.createElement('canvas'); e.width = e.height = cote; return e; };
  const images = new Map(), teintes = new Map();

  /** L'image en gris d'un embleme, peinte a la premiere demande. Le bord prend la lumiere, le haut est plus clair que le bas. */
  function grise(nom) {
    if (images.has(nom)) return images.get(nom);
    const e = toile(COTE), c = e.getContext('2d', { willReadFrequently: true }); c.lineCap = c.lineJoin = 'round'; c.setTransform(ECHELLE, 0, 0, ECHELLE, MARGE, MARGE); PEINTRES[nom](outils(c)); c.setTransform(1, 0, 0, 1, 0, 0);
    const flou = [32, 12].map((n) => { const p = toile(n), q = p.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(e, 0, 0, n, n); const g = toile(COTE), h = g.getContext('2d', { willReadFrequently: true }); h.imageSmoothingQuality = 'high'; h.drawImage(p, 0, 0, COTE, COTE); return h.getImageData(0, 0, COTE, COTE).data; });
    const d = c.getImageData(0, 0, COTE, COTE), s = d.data, plein = Uint8ClampedArray.from({ length: COTE * COTE }, (_, i) => s[i * 4 + 3]), en = (x, y) => (x < 0 || y < 0 || x >= COTE || y >= COTE ? 0 : plein[y * COTE + x]);
    for (let y = 0; y < COTE; y++) for (let x = 0; x < COTE; x++) {
      const i = (y * COTE + x) * 4, a = plein[y * COTE + x], dedans = Math.min(en(x - 2, y), en(x + 2, y), en(x, y - 2), en(x, y + 2)), haut = 255 - en(x - 1, y - 3), ton = a ? s[i] : 0, jour = 1.12 - 0.3 * y / COTE;
      s[i] = a ? Math.min(255, ton * jour + (255 - dedans) * 0.34 + haut * 0.16) : 0; s[i + 1] = Math.min(255, flou[0][i + 3] * 0.6 + flou[1][i + 3] * 0.62); s[i + 2] = a; s[i + 3] = 255;
    }
    c.putImageData(d, 0, 0); images.set(nom, e); return e;
  }

  const lire = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  /** Le meme, teinte de c a c2, halo compris, pour le rendu classique. */
  function teinter(nom, hex, hex2) {
    const cle = `${nom}|${hex}|${hex2}`; if (teintes.has(cle)) return teintes.get(cle);
    const e = toile(COTE), c = e.getContext('2d'), d = grise(nom).getContext('2d').getImageData(0, 0, COTE, COTE), s = d.data, a = lire(hex), b = lire(hex2);
    for (let i = 0; i < s.length; i += 4) {
      const ton = s[i] / 255, halo = s[i + 1] / 255, plein = s[i + 2] / 255, k = Math.max(0, Math.min(1, (ton - 0.5) / 0.42)), force = 0.45 + Math.min(1, ton * 1.5) * 0.62;
      [0, 1, 2].forEach((n) => { s[i + n] = (a[n] + (b[n] - a[n]) * k) * (plein ? Math.min(1.1, force) : 1); }); s[i + 3] = 255 * Math.min(1, plein * 0.97 + (1 - plein) * halo * 0.62);
    }
    c.putImageData(d, 0, 0); teintes.set(cle, e); return e;
  }

  // --- le mouvement, commun aux deux rendus ------------------------------------------------------------
  // pose(f) : ou se trouve l'embleme a l'instant f.p (0 a 1). x, y : ecart a son point, en rayons, y vers le haut ; t, ty : taille, et etirement en hauteur ; a : angle, dans le sens des aiguilles quand il regarde a droite ;
  // alpha ; fonte : de 0 a 1, ce qui s'est deja defait ; vif : l'eclair blanc du debut ; z : devant (plus) ou derriere (moins).
  const TOUR = Math.PI * 2, borne = (v) => Math.max(0, Math.min(1, v)), pente = (a, b, p) => { const q = borne((p - a) / (b - a)); return q * q * (3 - 2 * q); }, sort = (p) => 1 - (1 - borne(p)) ** 3;
  /** Depasse un peu, puis se pose. */
  const ressort = (p) => { const q = borne(p) - 1; return Math.max(0.05, 1 + 2.7 * q ** 3 + 1.7 * q ** 2); };
  /** Hasard fixe de cet embleme, de -1 a 1. */
  const sien = (f, k) => { const v = Math.sin((f.graine || 1) * 12.9898 + k * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  const DEBOUT = -Math.PI / 2, CHUTE = 0.34, COUP = 0.32; // CHUTE, COUP : a quel moment de son geste il touche
  const MOUVEMENTS = {
    frappe: (p, f) => ({ t: p < 0.14 ? 1.8 - 5.7 * p : 1 + 0.16 * (p - 0.14), a: sien(f, 1) * 0.16, vif: 1 - p / 0.2, fonte: pente(0.45, 1, p), alpha: borne(p / 0.04) }),
    surgit: (p) => { const ty = ressort(p / 0.28); return { y: ty * 0.94, ty, vif: 0.8 - p / 0.3, fonte: pente(0.58, 1, p) }; },
    tombe: (p, f) => { const q = borne(p / CHUTE), pose = Math.max(0, p - CHUTE), ty = pose ? 1 - 0.3 * Math.exp(-pose * 16) * Math.cos(pose * 46) : 1.08; return { y: (1 - q * q) * 3.6 + ty * 0.92, x: (1 - q) * -0.8, ty, a: (1 - q) * sien(f, 2) * 0.5, vif: pose ? 0.9 - pose / 0.14 : 0, fonte: pente(0.58, 1, p), alpha: borne(p / 0.06) }; },
    tourne: (p) => ({ t: ressort(p / 0.25) * (1 + 0.1 * p), a: 2.6 * sort(p) * Math.PI, vif: 0.7 - p / 0.3, fonte: pente(0.55, 1, p) }),
    balance: (p) => { const q = p < COUP ? (p / COUP) ** 2 : 1, a = -1.7 + 2.5 * q + 0.3 * pente(COUP, 1, p); return { x: -0.9 + Math.sin(a) * 1.05, y: -0.3 + Math.cos(a) * 1.05, a, vif: p < COUP ? 0 : 0.8 - (p - COUP) / 0.16, fonte: pente(0.55, 1, p), alpha: borne(p / 0.08) }; },
    flotte: (p, f) => ({ y: 0.5 + 0.9 * sort(p), x: Math.sin(p * 5 + sien(f, 3) * 3) * 0.14, t: ressort(p / 0.25), vif: 0.5 - p / 0.3, fonte: pente(0.62, 1, p) }),
    gerbe: (p, f) => { const a = Math.PI * (0.5 + sien(f, 4) * 0.46), v = (0.55 + 0.45 * Math.abs(sien(f, 5))) * f.h / f.r, d = sort(p * 1.1); return { x: Math.cos(a) * v * d, y: Math.sin(a) * v * d - v * 0.95 * p * p, a: sien(f, 6) * p * 9, t: 0.6 + 0.5 * ressort(p / 0.2) - 0.35 * p, vif: 0.5 - p / 0.3, fonte: pente(0.68, 1, p) }; },
    ronde: (p, f) => { const a = TOUR * ((f.rang || 0) / (f.nombre || 1) + 0.95 * sort(p)), R = f.h / f.r * (0.75 + 0.35 * sort(p / 0.5)); return { x: Math.cos(a) * R, y: Math.sin(a) * -0.3 * R + 0.2, z: Math.sin(a), t: ressort(p / 0.2) * (1 + 0.16 * Math.sin(a)), vif: 0.5 - p / 0.3, fonte: pente(0.66, 1, p) }; },
    marque: (p) => ({ t: ressort(p / 0.22), a: 0.7 * p, vif: 0.8 - p / 0.2, fonte: pente(0.6, 1, p), alpha: 0.92 }),
    // derriere le lanceur : pale, pour ne cacher personne ; pendant l'elan, il respire sans s'effacer
    dresse: (p, f) => (f.boucle ? { y: 1, t: 1 + 0.015 * Math.sin(p * TOUR), alpha: 0.56 + 0.08 * Math.sin(p * TOUR) } : { y: 1 + 0.16 * sort(p), t: 0.98 + 0.12 * p, alpha: 0.62, vif: 0.25 - p, fonte: pente(0.5, 1, p) }),
    file: (p, f) => ({ part: borne(p / 0.8) ** 1.5, t: (0.6 + 0.4 * borne(p / 0.3)) * (p > 0.8 ? 1 + (p - 0.8) * 1.5 : 1), a: f.echo ? 0 : Math.sin(p * 9) * 0.05, fonte: pente(0.8, 1, p), alpha: borne(p / 0.08) * (1 - 0.34 * (f.echo || 0)) }),
    traverse: (p, f) => ({ part: p, t: 0.7 + 0.42 * sort(p / 0.5), vif: 0.5 - p / 0.25, fonte: pente(0.72, 1, p), alpha: borne(p / 0.06) * (1 - 0.34 * (f.echo || 0)) }),
    revient: (p) => ({ part: sort(p), y: Math.sin(p * Math.PI) * 1.4, t: 1 - 0.5 * p, vif: 0.5 - p / 0.3, fonte: pente(0.82, 1, p) }),
  };
  const DU_SOL = new Set(['surgit', 'tombe', 'dresse', 'marque']), EN_ROUTE = new Set(['file', 'traverse', 'revient']);
  function pose(f) {
    const { x = 0, y = 0, z = 0, t = 1, ty = 1, a = 0, alpha = 1, fonte = 0, vif = 0, part = 0 } = MOUVEMENTS[f.mouv](f.p, f);
    const droit = !COUCHES.has(f.embleme) || EN_ROUTE.has(f.mouv) || f.mouv === 'marque' ? 0 : f.mouv === 'tombe' ? -DEBOUT : DEBOUT;
    return { x, y, z, t, ty: droit ? 1 : ty, a: a + droit, alpha: borne(alpha), fonte, vif: borne(vif), part };
  }

  // --- les peindre d'avance, un par image, pour qu'aucune attaque n'attende ---------------------------
  const PLEIN = 260; let file = [];
  /** liste : [[nom, c, c2], ...] ; enGris : pour le rendu HD, qui les teinte lui-meme. */
  function amorcer(liste, enGris) { if (teintes.size > PLEIN) teintes.clear(); file = liste.map(([nom, c, c2]) => () => (enGris ? grise(nom) : teinter(nom, c, c2))); }
  const avancer = () => { const suivant = file.shift(); if (suivant) suivant(); };

  return { NOMS, PEINTRES, COUCHES, COTE, MARGE, DU_SOL, EN_ROUTE, CHUTE, COUP, MOUVEMENTS, outils, grise, teinter, pose, amorcer, avancer };
})([typeof EMBLEMES_CORPS !== 'undefined' ? EMBLEMES_CORPS : require('./emblemes_corps.js'), typeof EMBLEMES_CHOSES !== 'undefined' ? EMBLEMES_CHOSES : require('./emblemes_choses.js'), typeof EMBLEMES_SIGNES !== 'undefined' ? EMBLEMES_SIGNES : require('./emblemes_signes.js')]);
if (typeof module !== 'undefined') module.exports = EMBLEMES;
