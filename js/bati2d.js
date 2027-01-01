// Maisons, meubles, arbres et objets des zones ecrites a la main, pour le rendu classique.
// Ce sont des photos des modeles du jeu, vus de trois quarts, avec leur ombre : voir recherche/outils/photographier.cjs. Une planche par ambiance.
var BATI2D = (function (DECORS2D) {
  'use strict';

  const CL = 76, CH = 56, UN = Math.sqrt(CL * CL - CH * CH); // taille d'une case a l'ecran, et d'une unite de hauteur : la meme vue que les photos
  const FORME = ['meuble', 'modele', 'type', 'genre', 'sens', 'teinte', 'l', 'p', 'porte', 'debout', 'sorte', 'lignes', 'taille', 'ecriteau'], VARIES = { massif: 3, jouets: 2 };
  const OCCUPANT = '#6a5560', images = {}; // OCCUPANT : drapeau de ceux qui tiennent l'ile

  /** Nom de la photo d'un meuble, d'une maison ou d'un objet. etat : '', 'ouvert', 'allume' ou 'tourne'. */
  function cleDe(ambiance, o, etat = '') { const n = VARIES[o.meuble]; return [ambiance, ...FORME.filter((k) => o[k] !== undefined && o[k] !== false).map((k) => o[k]), ...(n ? ['v' + o.x % n] : []), ...(etat ? [etat] : [])].join('.'); }
  const tables = {}, ambianceDe = (cle) => cle.slice(0, cle.indexOf('.')); let table = DECORS2D; // table : la derniere lue ; tables : celle qui va avec chaque image deja en memoire
  const vue = (cle) => (tables[ambianceDe(cle)] || table).vues[cle] || null;

  const aJour = (ambiance, im) => { const t = table.tailles[ambiance]; return !t || (im.width === t[0] && im.height === t[1]); };
  /** Le jeu a ete mis a jour pendant que la page etait ouverte : la table en memoire decouperait de travers la nouvelle planche. On la relit. */
  function relireTable() {
    return new Promise((ok) => { const s = document.createElement('script'); s.onload = () => { table = globalThis.DECORS2D; ok(); }; s.onerror = () => { console.warn('Table des décors illisible : recharge la page.'); ok(); }; s.src = 'assets/decors2d.js?relue=' + Date.now(); document.head.append(s); });
  }
  /** Charge la planche d'une ambiance. Une image absente laisse la zone jouable, sans ses meubles. */
  function charger(ambiance) {
    if (images[ambiance]) return images[ambiance].promesse; const im = new Image(), e = { im, prete: false, ratee: false };
    e.promesse = new Promise((ok) => { im.onload = () => (aJour(ambiance, im) ? Promise.resolve() : relireTable()).then(() => { tables[ambiance] = table; e.prete = true; ok(true); }); im.onerror = () => { console.warn('Planche de décor introuvable : ' + ambiance); e.ratee = true; ok(false); }; }); images[ambiance] = e; im.src = `assets/decors/${ambiance}.png`; return e.promesse;
  }
  /** Dessine la photo `cle`, pied au point (x, y). Une photo vide : la chose n'est plus la. */
  function dessiner(c, cle, x, y) { const v = vue(cle); if (!v) return; const e = images[ambianceDe(cle)]; if (!e || !e.prete) return; const [sx, sy, l, h, ax, ay] = v.c; if (l) c.drawImage(e.im, sx, sy, l, h, x - ax, y - ay, l, h); }
  const TOILE = { l: 40, h: 26, large: 1.24, bas: 2.18, haut: 2.98 }, tissus = new Map(); // l et h : la toile, en pixels ; large, en cases ; bas et haut : ou elle tient au mat
  /** Le tissu d'un drapeau, peint une fois : la couleur et l'embleme de l'equipage, ou la toile usee de l'occupant. */
  function tissu(livree) {
    const cle = livree ? livree.teinte + livree.embleme : ''; if (tissus.has(cle)) return tissus.get(cle); const im = document.createElement('canvas'), { l, h } = TOILE; im.width = l; im.height = h; const c = im.getContext('2d'); c.fillStyle = livree ? livree.teinte : OCCUPANT; c.fillRect(0, 0, l, h);
    c.fillStyle = 'rgba(16,10,24,.42)'; c.fillRect(0, 0, 3, h); c.fillRect(0, h - 1, l, 1); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(3, 0, l - 3, 1); if (livree) PAVILLONS.signer(c, livree.embleme, Math.round(l * 0.52), h / 2, Math.round(h * 0.72), PAVILLONS.BLANC); else [[16, 7, 4, 3], [26, 16, 5, 4], [37, 0, 3, 8], [36, 15, 4, 6]].forEach((q) => c.clearRect(...q)); tissus.set(cle, im); return im;
  }
  /** Drapeau plante au mat dont le pied est en (x, y) : il ondule, aux couleurs de l'equipage (`livree`), ou de l'occupant. */
  function drapeau(c, x, y, livree, t) {
    const im = tissu(livree && livree.teinte ? livree : null), n = TOILE.l / 2, pas = TOILE.large * CL / n, haut = y - TOILE.haut * UN, h = (TOILE.haut - TOILE.bas) * UN;
    for (let i = 0; i < n; i++) { const u = i / n, a = u * 6.4 - t / 240; c.drawImage(im, i * 2, 0, 2, TOILE.h, x + 3 + i * pas, haut + Math.sin(a) * 6 * u + u * u * 6, pas + 0.6, h); const ombre = Math.cos(a) * u; c.fillStyle = ombre > 0 ? `rgba(10,6,20,${(ombre * 0.24).toFixed(2)})` : `rgba(255,255,255,${(-ombre * 0.12).toFixed(2)})`; if (livree && livree.teinte) c.fillRect(x + 3 + i * pas, haut + Math.sin(a) * 6 * u + u * u * 6, pas + 0.6, h); }
  }
  const REFLET = { duree: 2600, part: 0.24, dx: 17, dy: -38, taille: 11 }; // une fois par `duree` ms, pendant `part` du temps
  /** Le reflet d'un coffre encore ferme, pied en (x, y) : une petite etoile, de temps en temps. rang : pour que deux coffres ne brillent pas ensemble. t : 0 quand le joueur a demande du calme. */
  function etinceler(c, x, y, t, rang) { if (!t) return; const k = (t / REFLET.duree + rang * 0.37) % 1 / REFLET.part; if (k > 1) return; const r = REFLET.taille * Math.sin(k * Math.PI), X = x + REFLET.dx, Y = y + REFLET.dy; c.fillStyle = '#fff6cf'; c.fillRect(X - r, Y - 1, r * 2, 2); c.fillRect(X - 1, Y - r, 2, r * 2); c.fillRect(X - 2.5, Y - 2.5, 5, 5); }
  /** Points lumineux d'une photo : [dx, dy, teinte, force] depuis son pied. */
  const lampes = (cle) => { const v = vue(cle); return (v && v.k) || []; };

  return { CL, CH, UN, cleDe, vue, charger, dessiner, drapeau, etinceler, lampes, prete: (ambiance) => Boolean(images[ambiance] && images[ambiance].prete), finie: (ambiance) => Boolean(images[ambiance] && (images[ambiance].prete || images[ambiance].ratee)) };
})(typeof DECORS2D !== 'undefined' ? DECORS2D : require('../assets/decors2d.js'));
if (typeof module !== 'undefined') module.exports = BATI2D;
