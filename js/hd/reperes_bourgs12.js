// Reperes des villes d'East Blue, quatrieme serie (modeles originaux, d'apres les lieux du manga) : Arlong Park, le verger de Bell-mere, Gosa, et Loguetown.
var REPERES_BOURGS12 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, laiton, fer, corde, pierre, boyau } = B, { surface } = LOGIS, { tourner, en, tube } = A, { tableau } = MOBILIER, { oeuf, amas } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), noir = () => couleur('#23242c'), ivoire = () => couleur('#f6eedc'), feuille = () => couleur('#3f7a3a'), orange = () => couleur('#f08a24'), planches = (cle, r) => surface('planche', r, cle);

  const VERGER = ['#23502f', '#33693a', '#4d8a42', '#78b050', '#a9d268'];
  // --- le verger ------------------------------------------------------------------------------
  /** Un mandarinier. teinte 0 : charge de fruits ; 1 : deja cueilli. */
  function mandarinier({ teinte = 0 }) {
    const fruits = Array.from({ length: teinte ? 2 : 10 }, (_, i) => { const a = i * 2.4, h = 0.74 + (i % 5) * 0.14, r = 0.55 - Math.abs(h - 1) * 0.36; return [0.085, Math.sin(a) * r, h, Math.abs(Math.cos(a)) * r + 0.08]; });
    return groupe(rond(0.09, 0.14, 0.62, bois(), 0, 0, 0, 8), VEGETAL3D.cime('mandarinier', VERGER, [[0.44, 0, 0.98, 0], [0.34, -0.26, 1.2, 0], [0.32, 0.28, 1.16, 0.02], [0.27, 0.02, 1.4, -0.04]]), amas('mandarines' + teinte, fruits, orange()));
  }
  /** Un panier de mandarines. */
  const panier_mandarines = () => groupe(rond(0.34, 0.26, 0.34, corde(), 0, 0, 0, 12), rond(0.37, 0.37, 0.06, bois(), 0, 0.3, 0, 12), ...[[0, 0], [0.18, 0.06], [-0.17, 0.08], [0.05, -0.17], [-0.1, -0.13], [0.03, 0.18]].map(([x, z], i) => boule(0.11, orange(), x, i ? 0.4 : 0.5, z)), oeuf(0.07, feuille(), [1.5, 0.3, 0.8], 0.06, 0.62, 0));
  /** La cachette sous les mandariniers. teinte 0 : de la terre remuee ; 1 : un trou, une caisse vide, et des pelles. Deux cases. */
  function tresor_verger({ teinte = 0 }) {
    const t = couleur('#80624a'); if (!teinte) return groupe(oeuf(0.62, t, [1.3, 0.28, 0.8], 0, 0.02, 0), boule(0.09, orange(), 0.5, 0.12, 0.3));
    return groupe(oeuf(0.5, t, [1, 0.5, 0.7], -0.68, 0.06, -0.1), oeuf(0.42, t, [1, 0.5, 0.7], 0.72, 0.05, 0.1), bloc(1, 0.05, 0.66, noir(), 0, 0.01), bloc(0.9, 0.34, 0.08, boisSombre(), 0, 0.02, -0.28), bloc(0.9, 0.22, 0.08, boisSombre(), 0, 0.02, 0.28), tourner(bloc(0.92, 0.07, 0.6, boisSombre(), 0.1, 0.42, -0.46), -1, 0, 0), tourner(groupe(rond(0.03, 0.03, 0.9, bois(), 0, 0.1, 0, 6), bloc(0.22, 0.26, 0.04, fer(), 0, -0.12)), 0, 0, 0.5));
  }
  /** Un morceau de carte de marine, dessine a la main. */
  const carte_dechiree = ({ teinte = 0 }) => { const q = tableau('cartedechiree' + teinte, 26, 20, (c) => { c.fillStyle = '#ecd9a8'; c.fillRect(0, 0, 26, 20); c.fillStyle = '#c9b07a'; c.fillRect(0, 17, 26, 3); c.fillStyle = '#3f7a8c'; [[3, 4, 9, 2], [11, 6, 7, 2], [17, 9, 5, 2]].forEach(([x, y, l, h]) => c.fillRect(x, (y + teinte * 3) % 16, l, h)); c.fillStyle = '#b0402c'; c.fillRect(6 + teinte * 4, 12, 3, 3); }, 0.7, 0.54); q.rotation.x = -1.25; q.position.y = 0.14; return groupe(q); };

  /** La photo de Bell-mere et de ses deux filles, au mur. */
  const cadre_photo = () => groupe(poser(PHOTOS3D.bellmere(), 0, 1.2, 0.06));

  // --- Gosa -----------------------------------------------------------------------------------
  /** Une maison retournee comme une boite, d'une seule main. teinte : 0 ou 1. Quatre cases sur deux. */
  function maison_renversee({ teinte = 0 }) {
    const m = surface('crepi', teinte ? ['#c8b898', '#dccdb0', '#ece0c6', '#faf2de'] : ['#b8c0b4', '#ced4c6', '#e2e6d8', '#f4f6ec'], 122 + teinte), t = surface('tuiles', teinte ? ['#7a3a24', '#a4502e', '#c86c40', '#e49a68'] : ['#2f5a6a', '#44788a', '#6298a8', '#92c0c8'], 124 + teinte), f = boisSombre();
    const pan = (s) => { const q = bloc(3.5, 0.14, 1.35, t); q.rotation.x = s * 0.72; return poser(groupe(q), 0, 0.46, s * 0.5); }, g = groupe(pan(-1), pan(1), bloc(3, 1.5, 1.7, m, 0, 0.8), bloc(3.2, 0.16, 1.9, f, 0, 2.3), ...[-1.2, 0, 1.2].map((x) => bloc(0.18, 0.5, 1.7, f, x, 2.44)), bloc(0.6, 0.95, 0.06, couleur('#6a4028'), 0.2, 1.34, 0.87), bloc(0.5, 0.5, 0.06, noir(), -0.9, 1.3, 0.87), bloc(0.5, 0.5, 0.06, noir(), 1.1, 1.3, 0.87), tourner(bloc(0.3, 0.62, 0.05, couleur('#4f86a0'), -1.3, 1.1, 0.92), 0, 0, 0.5));
    g.rotation.z = teinte ? 0.12 : -0.15; g.position.y = 0.08; return groupe(g, tourner(bloc(1, 0.1, 0.26, bois(), 1.7, 0.04, 1), 0, 0.5, 0), tourner(bloc(0.8, 0.1, 0.2, bois(), -1.7, 0.04, 0.9), 0, -0.7, 0));
  }
  /** La marmite ou voyage un poulpe aimable : un visage peint, et de la vapeur. */
  function pot_poulpe() { const p = couleur('#a8643c'), g = groupe(rond(0.5, 0.36, 0.72, p, 0, 0.04, 0, 14), rond(0.56, 0.56, 0.1, couleur('#c88050'), 0, 0.74, 0, 14), rond(0.44, 0.44, 0.03, couleur('#5a3420'), 0, 0.83, 0, 14), ...[-0.16, 0.16].map((x) => boule(0.06, noir(), x, 0.52, 0.42)), bloc(0.2, 0.05, 0.05, noir(), 0, 0.34, 0.42), ...[-0.16, 0, 0.16].map((x, i) => boule(0.11, couleur('#d89a4a'), x, 0.88, i % 2 ? 0.12 : -0.08))); g.userData.fumee = [0, 1, 0]; return g; }

  // --- Arlong Park ----------------------------------------------------------------------------
  const MUR = ['#c8a0a8', '#dcbcc0', '#eed8d8', '#fbf0ec'], TOIT = ['#1f4a6e', '#2f6a94', '#4a90b8', '#82bcd4'], murPark = () => surface('crepi', MUR, 126), toitPark = () => surface('tuiles', TOIT, 127);
  /** Un etage de la tour : quatre murs, des fenetres, et un toit releve aux coins. */
  function etage(l, h, y, p) {
    const m = murPark(), t = toitPark(), g = groupe(bloc(l, h, p, m, 0, y), ...Array.from({ length: Math.max(2, Math.floor(l)) }, (_, i, n = Math.max(2, Math.floor(l))) => A.croisee(0.36, h * 0.46, (i - (n - 1) / 2) * (l / n), y + h * 0.32, p / 2, { cadre: 'laque', graine: i })), bloc(l + 0.08, 0.1, p + 0.08, couleur('#c8483a'), 0, y));
    const avant = tourner(bloc(l + 0.9, 0.12, 0.7, t), 0.42, 0, 0), arriere = tourner(bloc(l + 0.9, 0.12, 0.7, t), -0.42, 0, 0); g.add(en(groupe(avant), 0, y + h + 0.06, p / 2 + 0.16), en(groupe(arriere), 0, y + h + 0.06, -p / 2 - 0.16), bloc(l + 0.7, 0.14, p + 0.2, t, 0, y + h + 0.08), ...[-1, 1].map((s) => tourner(rond(0.01, 0.12, 0.5, couleur('#e0b050'), s * (l / 2 + 0.48), y + h, p / 2 + 0.36, 5), 0, 0, -s * 0.7))); return g;
  }
  /** La lame de l'espadon-scie, plantee au sommet comme un drapeau. */
  const scie = (h) => groupe(bloc(0.3, h, 0.14, couleur('#dfe6ea'), 0, 0), ...Array.from({ length: Math.round(h / 0.32) }, (_, i) => [-1, 1].map((s) => tourner(rond(0.01, 0.11, 0.26, ivoire(), s * 0.14, 0.24 + i * 0.32, 0, 4), 0, 0, -s * 1.57))).flat());
  const enseigne = (cle, l, h) => tableau(cle, 128, 26, (c) => { c.fillStyle = '#1f2a40'; c.fillRect(0, 0, 128, 26); c.fillStyle = '#a8803a'; c.fillRect(0, 0, 128, 2); c.fillRect(0, 24, 128, 2); c.fillStyle = '#cfa860'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARLONG PARK', 64, 14); }, l, h);
  /** La tour d'Arlong Park : cinq etages, un nez de scie, et son nom en grand. Sept cases sur quatre. */
  function tour_arlong() { const g = groupe(bloc(6.9, 0.3, 3.8, pierre()), etage(6.2, 1.7, 0.3, 3.2), etage(4.8, 1.5, 2.3, 2.7), etage(3.7, 1.4, 4.1, 2.2), etage(2.7, 1.3, 5.8, 1.8), etage(1.7, 1.1, 7.4, 1.3), poser(scie(2.1), 0, 8.7, 0), poser(enseigne('enseignepark', 4.4, 0.9), 0, 2.12, 2.16)), d = tableau('drapeaupark', 34, 24, (c) => { c.fillStyle = '#23242c'; c.fillRect(0, 0, 34, 24); c.fillStyle = '#e8503c'; c.beginPath(); c.arc(17, 12, 8, 0, 7); c.fill(); c.fillStyle = '#23242c'; c.fillRect(15, 3, 4, 18); [6, 10, 14, 18].forEach((y) => c.fillRect(12, y - 1, 10, 2)); }, 1.2, 0.8); d.position.set(0.76, 10.4, 0.06); g.add(d); g.userData = { tourner: (t) => { d.rotation.y = Math.sin(t * 1.8) * 0.22; } }; return groupe(g); }
  /** Ce qu'il en reste : le rez-de-chaussee, des etages en morceaux, et la scie plantee de travers. */
  function ruine_arlong() {
    const m = murPark(), t = toitPark(), tas = [[-2.4, 1.9, 1, 1.4, 0.5, 0.4], [-1.1, 2, 0.4, 1.7, 0.8, -0.5], [0.4, 2.1, 0.9, 1.5, 0.6, 0.3], [1.7, 1.9, 0.2, 1.8, 0.7, -0.35], [2.6, 1.6, 1, 1, 0.6, 0.7], [-0.4, 2.7, 0, 1.4, 0.6, 0.9], [1, 2.8, -0.2, 1.2, 0.5, -0.7]];
    return groupe(bloc(6.9, 0.3, 3.8, pierre()), etage(6.2, 1.7, 0.3, 3.2), ...tas.map(([x, y, z, l, h, r], i) => tourner(bloc(l, h, 1.1, i % 2 ? t : m, x, y, z), r * 0.4, r, r)), tourner(en(scie(2.4), 1.7, 2.5, 0.4), 0.2, 0, -0.55), tourner(en(enseigne('enseignepark', 3.4, 0.7), -1.2, 2.7, 1.9), -0.4, 0, 0.3), ...[[-3.3, 1.7, 0.5], [3.3, 1.9, 0.4], [2.2, 2.2, 0.3], [-2, 2.3, 0.34]].map(([x, z, s]) => tourner(bloc(s * 1.6, s, s, m, x, 0, z), 0, x, 0)));
  }
  /** L'entree de la tour : une machoire de requin. */
  const porte_requin = () => groupe(bloc(1, 1.5, 0.16, couleur('#2a2030'), 0, 0), ...[-1, 1].map((s) => bloc(0.18, 1.7, 0.3, couleur('#c8483a'), s * 0.52, 0)), bloc(1.24, 0.24, 0.34, couleur('#c8483a'), 0, 1.6), ...[-0.36, -0.12, 0.12, 0.36].flatMap((x) => [tourner(rond(0.01, 0.1, 0.3, ivoire(), x, 1.62, 0.12, 4), Math.PI, 0, 0), rond(0.01, 0.09, 0.2, ivoire(), x, 0, 0.12, 4)]));
  /** Le grand portail du parc, ouvert de force. Cinq cases de large ; on passe au milieu. */
  function portail_parc({ teinte = 0 }) {
    const m = murPark(), pilier = (x) => groupe(bloc(0.8, 2.6, 0.7, m, x), bloc(1, 0.2, 0.9, couleur('#c8483a'), x, 2.6), rond(0.02, 0.5, 0.6, toitPark(), x, 2.8, 0, 4)), g = groupe(pilier(-2), pilier(2), poser(enseigne('enseignepark', 3.4, 0.7), 0, 3.05, 0.1), bloc(4.6, 0.16, 0.24, boisSombre(), 0, 2.7));
    if (teinte) g.add(tourner(bloc(1.5, 0.14, 1.9, planches(128, ['#5a3a2c', '#7a5240', '#9a6e56', '#bc9076']), -1, 0.02, 1.2), 0, 0.4, 0.05), tourner(bloc(1.5, 0.14, 1.9, planches(128, ['#5a3a2c', '#7a5240', '#9a6e56', '#bc9076']), 1.2, 0.06, 1.5), 0.06, -0.5, 0)); return g;
  }
  // --- la salle des cartes --------------------------------------------------------------------
  /** La table a dessin : une carte commencee, une plume, une lampe. Trois cases. */
  const bureau_cartes = () => { const f = planches(129, ['#4a3020', '#6a4830', '#8c6444', '#ae8460']), c = tableau('cartebureau', 80, 40, (d) => { d.fillStyle = '#a8946a'; d.fillRect(0, 0, 80, 40); d.strokeStyle = '#7c663e'; d.lineWidth = 1; for (let i = 8; i < 80; i += 12) { d.beginPath(); d.moveTo(i, 0); d.lineTo(i, 40); d.stroke(); } d.fillStyle = '#56703e'; [[10, 10, 18, 12], [34, 20, 14, 12], [58, 6, 14, 16]].forEach(([x, y, l, h]) => d.fillRect(x, y, l, h)); d.fillStyle = '#b0402c'; d.fillRect(24, 24, 3, 3); d.fillRect(50, 14, 3, 3); }, 2, 1); c.rotation.x = -Math.PI / 2; c.position.set(-0.1, 0.93, 0.02); return groupe(bloc(2.8, 0.12, 1, f, 0, 0.78), ...[-1.25, 1.25].flatMap((x) => [-0.36, 0.36].map((z) => bloc(0.14, 0.78, 0.14, f, x, 0, z))), bloc(1, 0.4, 0.8, f, 0.85, 0.36), c, rond(0.07, 0.09, 0.12, noir(), 1.14, 0.9, 0.2, 8), tourner(rond(0.012, 0.02, 0.42, ivoire(), 1.16, 0.98, 0.2, 5), 0, 0, -0.5), rond(0.1, 0.13, 0.1, laiton(), 1.16, 0.9, -0.26, 8), boule(0.11, lueur('#ffd27a', 1.8), 1.16, 1.1, -0.26)); };
  /** Huit ans de cartes roulees, empilees jusqu'au plafond. */
  function pile_cartes({ teinte = 0 }) { const g = groupe(bloc(0.92, 0.12, 0.7, boisSombre())); for (let r = 0; r < 5; r++) for (let i = 0; i < 4 - (r % 2); i++) g.add(tourner(rond(0.1, 0.1, 0.72, couleur((r + i + teinte) % 3 ? '#efdcae' : '#dcc288'), (i - (3 - (r % 2)) / 2) * 0.22, 0.24 + r * 0.19, -0.36, 9), Math.PI / 2, 0, 0)); if (teinte) g.add(bloc(0.08, 0.05, 0.74, couleur('#c8402f'), 0, 0.9)); return g; }

  // --- Loguetown ------------------------------------------------------------------------------
  /** L'echafaud. teinte 0 : debout ; 1 : fendu par la foudre. Cinq cases sur trois. */
  function echafaud({ teinte = 0 }) {
    const m = planches(130, ['#4a3a30', '#6a5546', '#8c735e', '#ae957c']), f = boisSombre(), h = 4.6, pied = (x, z) => bloc(0.26, h, 0.26, f, x, 0, z), croix = (z) => [tourner(bloc(4.9, 0.14, 0.1, f, 0, 2.2, z), 0, 0, 0.72), tourner(bloc(4.9, 0.14, 0.1, f, 0, 2.2, z), 0, 0, -0.72)];
    const haut = groupe(bloc(4, 0.2, 2.4, m, 0, h), ...[-1.5, -0.5, 0.5, 1.5].map((x) => bloc(0.1, 0.24, 2.46, f, x, h - 0.02)), bloc(0.16, 1.5, 0.16, f, -0.7, h + 0.2, -0.4), bloc(0.16, 1.5, 0.16, f, 0.7, h + 0.2, -0.4), bloc(1.7, 0.16, 0.16, f, 0, h + 1.6, -0.4)), marches = Array.from({ length: 11 }, (_, i) => bloc(0.9, 0.08, 0.34, m, 2.36, i * 0.42, 1.2 - i * 0.2));
    if (!teinte) return groupe(pied(-1.7, -1), pied(1.7, -1), pied(-1.7, 1), pied(1.7, 1), ...croix(1), ...croix(-1), haut, ...marches, ...[1.94, 2.78].map((x) => tourner(bloc(0.08, 5.1, 0.2, f, x, 0, 1.36), -0.42, 0, 0)));
    const g = groupe(...[[-1.6, 0.9, 1.6, -0.3], [1.5, 0.9, 2, 0.22], [-1.5, -0.9, 1.2, 0.2], [1.6, -0.9, 2.6, -0.14]].map(([x, z, l, r]) => tourner(bloc(0.26, l, 0.26, noir(), x, 0, z), 0, 0, r)), tourner(bloc(2, 0.18, 2.2, m, -1, 0.7, 0), 0.1, 0.2, 0.5), tourner(bloc(1.9, 0.18, 2.1, m, 1.1, 0.8, 0.2), 0, -0.3, -0.55), tourner(bloc(3.6, 0.14, 0.14, noir(), 0.2, 0.3, 1.2), 0, 0.4, 0.1), ...[[-0.8, 0.5], [0.9, 1], [0, 0.2]].map(([x, z]) => boule(0.09, lueur('#ff8a3a', 1.6), x, 0.24, z))); g.userData.fumee = [0, 1.2, 0]; return g;
  }
  const lameDe = (m, g) => groupe(bloc(0.07, 1.05, 0.03, m, 0, 0.32), rond(0.11, 0.11, 0.04, laiton(), 0, 0.3, 0, 10), bloc(0.06, 0.32, 0.05, g, 0, 0));
  /** Un ratelier de sabres. Trois cases. */
  const ratelier_sabres = () => groupe(bloc(2.8, 0.14, 0.5, boisSombre()), ...[-1.3, 1.3].map((x) => bloc(0.12, 1.5, 0.12, boisSombre(), x, 0, -0.1)), bloc(2.7, 0.1, 0.1, boisSombre(), 0, 1.3, -0.1), bloc(2.7, 0.1, 0.1, boisSombre(), 0, 0.5, -0.1), ...[-1, -0.6, -0.2, 0.2, 0.6, 1].map((x, i) => tourner(en(lameDe(couleur(['#dfe6ea', '#b8c4cc', '#e8eef0', '#c8b0c0', '#dfe6ea', '#a8b8c8'][i]), couleur(['#7a2c28', '#2f4a64', '#2a2a30', '#5a2a5a', '#2c5a40', '#8a6a3c'][i])), x, 0.16, 0.06), -0.12, 0, 0)));
  /** Le tonneau aux sabres soldes : un seul porte malheur. teinte 1 : il n'y est plus. */
  const tonneau_sabres = ({ teinte = 0 }) => groupe(K.tonneau(), ...[[-0.16, 0.1, 0.2], [0.12, 0.14, -0.16], [0, -0.14, 0.06], ...(teinte ? [] : [[0.02, 0.02, -0.05]])].map(([x, z, r], i) => tourner(en(lameDe(couleur(i === 3 ? '#b8a0d8' : '#b0b8bc'), couleur(i === 3 ? '#8a1f2c' : '#4a4038')), x, 0.5, z), 0, i, r)), poser(tableau('solde', 30, 14, (c) => { c.fillStyle = '#f6eedc'; c.fillRect(0, 0, 30, 14); c.fillStyle = '#b0402c'; c.font = 'bold 8px Georgia, serif'; c.textAlign = 'center'; c.fillText('SOLDE', 15, 11); }, 0.62, 0.28), 0, 0.42, 0.4));
  /** Le tonneau sur lequel on pose le pied, avant Grand Line. */
  /** Un bouquet couche sur les paves. teinte 0 : des fleurs blanches ; 1 : des rouges. */
  const gerbe = ({ teinte = 0 }) => groupe(tourner(rond(0.05, 0.13, 0.42, couleur('#e8dcc0'), -0.16, 0.09, 0.04, 8), 0, 0, 1.5), ...[[0.12, 0.16, 0.02], [0.2, 0.12, 0.16], [0.22, 0.14, -0.12], [0.3, 0.2, 0.04], [0.06, 0.18, 0.14], [0.08, 0.17, -0.12]].map(([x, y, z], i) => boule(0.085, couleur((teinte ? ['#c8303c', '#e05048'] : ['#ffffff', '#f0ece0'])[i % 2]), x, y, z)), ...[[0, 0.1, 0.12], [0.02, 0.1, -0.12]].map(([x, y, z]) => boule(0.07, couleur('#5a8a48'), x, y, z)));
  const tonneau_promesses = () => groupe(K.tonneau(), rond(0.25, 0.25, 0.04, laiton(), 0, 0.6, 0, 14));
  /** L'engin du capitaine Smoker : trois roues, et il marche a la fumee. Deux cases. */
  function engin_smoker() {
    const f = fer(), bleu = surface('poli', ['#2a4452', '#426272', '#66899a', '#a6c4d0'], 589), chrome = surface('poli', ['#565e6a', '#868e98', '#b6bcc4', '#f0f2f2'], 590), selle = surface('cuir', ['#38201a', '#583426', '#7a4c36', '#a06c4c'], 591), gomme = couleur('#1e1e26'), roueA = (r, g, x, z) => en(A.pneu(r, g, gomme, chrome), x, r, z), pot = (s) => groupe(tube('pot' + s, [[0.24, 0.46, s * 0.26], [-0.1, 0.36, s * 0.5], [-0.8, 0.4, s * 0.62], [-1.1, 0.52, s * 0.62]], [0.07, 0.085, 0.1, 0.14], laiton(), 10), en(tourner(rond(0.15, 0.17, 0.08, laiton(), 0, 0, 0, 14), 0, 0, 1.2), -1.1, 0.53, s * 0.62));
    const aile = (s) => { const a = maille('ailesmoker', () => boyau(BATI.arc(0, 0, 0.55, 12, 168, 16), 0.05, 7), bleu); a.scale.z = 2.6; a.position.set(-0.6, 0.46, s * 0.36); return a; }, fourche = [-1, 1].map((s) => tube('fourche' + s, [[0.92, 0.42, s * 0.13], [0.62, 0.9, s * 0.13], [0.46, 1.16, s * 0.1]], 0.035, chrome, 7));
    const chaudiere = en(tourner(groupe(rond(0.21, 0.21, 0.7, bleu, 0, 0, 0, 16), ...[0.04, 0.33, 0.62].map((y) => rond(0.225, 0.225, 0.05, laiton(), 0, y, 0, 16)), oeuf(0.21, chrome, [1, 0.4, 1], 0, 0.7, 0)), 0, 0, Math.PI / 2), -0.3, 0.82, 0), phare = en(tourner(groupe(rond(0.13, 0.08, 0.16, chrome, 0, 0, 0, 14), rond(0.11, 0.11, 0.03, lueur('#fff0b0', 1.6), 0, 0.15, 0, 14)), 0, 0, -Math.PI / 2), 0.6, 1.04, 0);
    const g = groupe(roueA(0.42, 0.1, 0.92, 0), roueA(0.46, 0.13, -0.6, 0.36), roueA(0.46, 0.13, -0.6, -0.36), aile(1), aile(-1), pot(1), pot(-1), ...fourche, chaudiere, phare, tube('cadresmoker', [[0.46, 1.1, 0], [0.34, 0.72, 0], [0.06, 0.42, 0], [-0.6, 0.46, 0]], 0.06, f, 8), bloc(0.42, 0.34, 0.32, f, 0.14, 0.34, 0), ...repeter(4, (i) => bloc(0.36, 0.03, 0.38, chrome, 0.14, 0.4 + i * 0.075, 0)), oeuf(0.3, bleu, [1.1, 0.66, 0.74], 0.2, 0.92, 0), boule(0.05, laiton(), 0.24, 1.12, 0), oeuf(0.28, selle, [1.25, 0.42, 0.9], -0.24, 1.06, 0), oeuf(0.2, selle, [0.5, 1, 1.2], -0.56, 1.16, 0), tube('guidonsmoker', [[0.3, 1.24, -0.38], [0.44, 1.22, -0.2], [0.48, 1.18, 0], [0.44, 1.22, 0.2], [0.3, 1.24, 0.38]], 0.03, chrome, 7), ...[-1, 1].map((s) => tube('poignee' + s, [[0.36, 1.235, s * 0.3], [0.24, 1.25, s * 0.46]], 0.045, gomme, 7)));
    g.userData.fumee = [-1.2, 0.6, 0]; return g;
  }
  /** Le mur des avis de recherche. Deux cases. */
  const mur_avis = () => groupe(...[-0.9, 0.9].map((x) => bloc(0.12, 1.7, 0.12, boisSombre(), x)), bloc(1.9, 1.2, 0.08, planches(131, ['#5a4636', '#7a614c', '#9a7e66', '#bca088']), 0, 0.42), bloc(2.1, 0.1, 0.14, boisSombre(), 0, 1.72), ...[-0.6, 0, 0.6].map((x, i) => { const { avis, capitaine } = PORTRAITS3D, toi = capitaine(), q = i === 1 && toi ? avis('log', 38, 52, { ...toi, prix: toi.prime ? String(toi.prime) : '' }, { graine: 1, moustachu: true }) : avis('log' + i, 38, 52, [{ image: 'arlong', nom: 'Arlong' }, { image: 'buggy', nom: 'Buggy' }, { image: 'pirate_tireur', nom: 'Pirate' }][i], { graine: i, barre: true }); q.rotation.z = (i - 1) * -0.05; q.position.set(x, 0.74 + (i % 2) * 0.09, 0.06); return q; }));

  return { gerbe, cadre_photo, mandarinier, panier_mandarines, tresor_verger, carte_dechiree, maison_renversee, pot_poulpe, tour_arlong, ruine_arlong, porte_requin, portail_parc, bureau_cartes, pile_cartes, echafaud, ratelier_sabres, tonneau_sabres, tonneau_promesses, engin_smoker, mur_avis };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
