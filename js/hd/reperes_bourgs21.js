// Les reperes de Sabaody : les mangroves geantes et leurs bulles, le stand de Hachi, le bar de Shakky, la grande roue, la salle des ventes, et une bible.
var REPERES_BOURGS21 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, boisSombre } = K, { maille, rond, boule, poser, boyau } = B, { surface } = LOGIS, { tourner, pignon } = A, { tableau } = MOBILIER, { oeuf } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), tube = (cle, points, r, m, cotes = 7) => maille(`tubesaba${cle}`, () => boyau(points, r, cotes), m);
  const ecorce = () => surface('rondins', ['#7c5c48', '#a07c60', '#c4a07c', '#e8c8a0'], 271), feuillage = (g = 0) => surface('feuilles', [['#2c7048', '#44945c', '#70b870', '#acdc90'], ['#34784c', '#54a068', '#84c47c', '#bce49c'], ['#287058', '#409470', '#6cb888', '#a8dcac']][g % 3], 272 + g % 3), bois = () => surface('planche', ['#6c4830', '#8e6440', '#b08656', '#d2ac78'], 275), blanc = () => couleur('#fbf6ea'), rouge = () => couleur('#c8403c'), noir = () => couleur('#241e28'), or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 256), acier = () => couleur('#9ca8b0');
  const resine = () => K.materiau('bullesaba', () => new T.MeshLambertMaterial({ color: '#c8f0fc', emissive: '#4c8ca4', emissiveIntensity: 0.35, transparent: true, opacity: 0.34, depthWrite: false }));
  /** Une bulle de resine, avec son reflet. */
  const bulle = (r, x, y, z) => { const b = boule(r, resine(), x, y, z); b.castShadow = false; return groupe(b, oeuf(r * 0.16, couleur('#ffffff'), [1.5, 1, 0.5], x - r * 0.42, y + r * 0.5, z + r * 0.62)); };
  /** Des bulles qui montent et s'effacent en haut. */
  function volee(l, haut) {
    const bs = l.map(([x, z, r]) => { const q = bulle(r, 0, 0, 0); q.position.set(x, 0, z); return q; }), g = groupe(...bs), regler = (t) => bs.forEach((q, i) => { const p = (t * 0.09 + i * 0.37) % 1; q.position.y = 0.2 + p * haut; q.position.x = l[i][0] + Math.sin(t * 0.8 + i) * 0.08; q.scale.setScalar(p < 0.12 ? 0.15 + p / 0.12 * 0.85 : p > 0.93 ? Math.max(0.05, (1 - p) / 0.07) : 1); });
    regler(3.3); g.userData = { tourner: regler }; return g;
  }
  // Des chiffres de trois points sur cinq, pour les numeros des bosquets.
  const CHIFFRES = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
  const ecrire = (c, texte, x, y, k, teinte) => { c.fillStyle = teinte; [...String(texte)].forEach((d, n) => [...CHIFFRES[Number(d)]].forEach((p, i) => { if (p === '1') c.fillRect(x + (n * 4 + i % 3) * k, y + Math.floor(i / 3) * k, k, k); })); };
  const numero = (n, l, h, k, fond, encre) => tableau(`numero${n},${l},${h},${fond}`, l, h, (c) => { c.fillStyle = '#5c4030'; c.fillRect(0, 0, l, h); c.fillStyle = fond; c.fillRect(2, 2, l - 4, h - 4); const t = String(n); ecrire(c, t, Math.round((l - (t.length * 4 - 1) * k) / 2), Math.round((h - 5 * k) / 2), k, encre); });

  // --- les arbres ----------------------------------------------------------------------------------------------
  /** Une mangrove geante : des racines hautes comme des maisons, un tronc raye, et sa couronne tres haut. Cinq cases sur trois. */
  function mangrove_geante({ teinte = 0 } = {}) {
    const m = ecorce(), g = teinte % 3, raie = couleur('#d88c74'), racines = repeter(9, (i) => { const a = i / 9 * 6.283 + 0.2, c = Math.cos(a), s = Math.sin(a); return tube(`racine${i}`, [[c * 0.5, 3, s * 0.4], [c * 1.5, 2, s * 0.85], [c * 2.05, 0.9, s * 1.15], [c * 2.3, 0, s * 1.3]], [0.42, 0.34, 0.27, 0.2], m, 8); });
    const tronc = tube('tronc', [[0, 2.4, 0], [0.12, 4.2, 0], [-0.08, 6.2, 0], [0.05, 8.2, 0]], [1.05, 0.86, 0.8, 0.95], m, 13), raies = repeter(4, (i) => rond(0.93 - i * 0.02, 0.95 - i * 0.02, 0.2, raie, [0.08, 0.1, 0, -0.06][i], 3.4 + i * 1.1, 0, 14)), couronne = ARBRES3D.cimeGeante('mangrove' + g, ARBRES3D.MANGROVES[g], repeter(11, (i) => { const a = i * 2.4 + g, r = i ? 1.2 + i % 3 * 0.62 : 0; return [1.42 - i % 3 * 0.16, Math.cos(a) * r, 8.9 + (i * 5 % 4) * 0.42 + (i ? 0 : 0.8), Math.sin(a) * r * 0.62, 0.74]; }));
    return groupe(...racines, tronc, ...raies, couronne, volee([[-1.5, 1.2, 0.24], [1.2, 1.3, 0.3], [0.2, 1.5, 0.17], [2, 0.6, 0.2]], 6));
  }
  /** Une jeune mangrove, pour les bois. */
  const petite_mangrove = ({ teinte = 0 } = {}) => groupe(ARBRES3D.mangrove(teinte % 3));
  /** Des bulles qui naissent dans l'herbe. teinte : leur place. */
  function bulle_sol({ teinte = 0 } = {}) { const s = teinte % 2 ? -1 : 1; return groupe(oeuf(0.34, couleur('#a8d8c4'), [1.3, 0.16, 1], 0, 0.02, 0), volee([[0, 0, 0.3], [0.3 * s, 0.14, 0.18], [-0.26 * s, -0.1, 0.13]], 3 + teinte % 3 * 0.5)); }
  const pancarte_bosquet = ({ teinte = 1 } = {}) => { const n = numero(teinte, 30, 22, 3, '#f0e0b8', '#2c6c58'); n.position.set(0, 0.72, 0.07); return groupe(rond(0.05, 0.06, 1.2, bois(), 0, 0, 0, 7), n, bulle(0.13, 0.36, 1.42, 0)); };

  // --- le bosquet 41 --------------------------------------------------------------------------------------------
  /** Le stand de Hachi. Trois cases sur deux. */
  function stand_takoyaki() {
    const toit = repeter(8, (i) => tourner(poser(bloc(0.37, 0.07, 1.7, i % 2 ? blanc() : rouge(), 0, 0, 0), -1.3 + i * 0.371, 2, 0.1), 0.2)), enseigne = tableau('enseignetako', 52, 20, (c) => { c.fillStyle = '#8c2c2c'; c.fillRect(0, 0, 52, 20); c.fillStyle = '#fbf0d8'; c.fillRect(2, 2, 48, 16); [9, 26, 43].forEach((x) => { c.fillStyle = '#c87c3c'; c.beginPath(); c.arc(x, 10, 6, 0, 7); c.fill(); c.fillStyle = '#5c2c20'; c.fillRect(x - 4, 6, 8, 3); c.fillStyle = '#78a848'; c.fillRect(x - 2, 6, 2, 1); c.fillRect(x + 2, 7, 1, 1); }); }); enseigne.position.set(0, 2.16, 0.95);
    return groupe(bloc(2.8, 0.86, 0.9, bois(), 0, 0, 0.3), bloc(2.94, 0.08, 1.04, blanc(), 0, 0.86, 0.3), ...[-1.32, 1.32].flatMap((x) => [-0.6, 0.7].map((z) => bloc(0.09, 2.05, 0.09, bois(), x, 0, z))), ...toit, enseigne, bloc(1.1, 0.1, 0.6, noir(), -0.6, 0.94, 0.3), ...repeter(8, (i) => boule(0.085, couleur('#c87c3c'), -1 + i % 4 * 0.27, 1.06, 0.18 + Math.floor(i / 4) * 0.25)), rond(0.12, 0.12, 0.3, couleur('#4c2418'), 0.5, 0.94, 0.3, 10), ...repeter(3, (i) => bloc(0.3, 0.06, 0.18, couleur('#e8d0a0'), 1, 0.94 + i * 0.06, 0.32)), ...[-0.9, 0.9].map((x) => groupe(rond(0.13, 0.13, 0.3, K.papier('#ff9c5c', 0.9), x, 1.66, 0.94, 10), bloc(0.02, 0.12, 0.02, noir(), x, 1.96, 0.94))));
  }
  /** Ce qu'il faut pour une portion. teinte 0 : la pate ; 1 : le poulpe ; 2 : la plaque ; 3 : la sauce. */
  function tako_ustensile({ teinte = 0 } = {}) {
    const caisse = groupe(bloc(0.76, 0.42, 0.62, bois(), 0, 0, 0), bloc(0.84, 0.06, 0.7, boisSombre(), 0, 0.42, 0)), dessus = [
      () => groupe(oeuf(0.3, couleur('#6c9cc0'), [1, 0.7, 1], 0, 0.62, 0), rond(0.27, 0.27, 0.03, couleur('#f8ecc8'), 0, 0.72, 0, 14), tourner(poser(bloc(0.05, 0.5, 0.05, bois(), 0, 0, 0), 0.14, 0.7, 0), 0, 0, -0.4)),
      () => groupe(oeuf(0.24, couleur('#d8604c'), [1, 1.05, 0.95], 0, 0.78, 0), ...[-0.08, 0.08].map((x) => boule(0.035, noir(), x, 0.8, 0.22)), ...repeter(7, (i) => { const a = i / 7 * 6.283; return tube(`tentacule${i}`, [[Math.cos(a) * 0.1, 0.62, Math.sin(a) * 0.1], [Math.cos(a) * 0.3, 0.52, Math.sin(a) * 0.24], [Math.cos(a) * 0.4, 0.62, Math.sin(a) * 0.32]], [0.07, 0.05, 0.02], couleur('#c84c3c')); })),
      () => groupe(bloc(0.72, 0.1, 0.56, noir(), 0, 0.52, 0), ...repeter(6, (i) => boule(0.09, couleur('#d08a44'), -0.22 + i % 3 * 0.22, 0.64, -0.12 + Math.floor(i / 3) * 0.24)), bloc(0.6, 0.05, 0.44, lueur('#ff7c30', 1.6), 0, 0.47, 0)),
      () => groupe(rond(0.18, 0.2, 0.42, couleur('#3c1c14'), 0, 0.48, 0, 12), rond(0.1, 0.16, 0.12, couleur('#3c1c14'), 0, 0.9, 0, 12), rond(0.07, 0.07, 0.08, rouge(), 0, 1.02, 0, 10), rond(0.205, 0.205, 0.18, blanc(), 0, 0.58, 0, 12)),
    ][teinte % 4]();
    return groupe(caisse, dessus);
  }
  /** Deux racines qui se croisent, et un pont de planches dessous. */
  const portail_racines = () => groupe(...[-1, 1].map((s) => tube(`arche${s}`, [[s * 0.85, 0, 0], [s * 0.8, 1.1, 0.05], [s * 0.42, 1.95, 0], [-s * 0.3, 2.3, -0.06]], [0.2, 0.16, 0.13, 0.05], ecorce(), 9)), ...repeter(3, (i) => bloc(1.2, 0.05, 0.26, bois(), 0, 0.01, -0.32 + i * 0.32)), ...[-0.3, 0.1, 0.4].map((x, i) => oeuf(0.24, feuillage(i), [1.2, 0.6, 0.9], x, 2.28 + i % 2 * 0.1, 0)));
  /** La navette du parc : une bulle, deux sieges et une helice. */
  function navette_bulle() { const nacelle = groupe(bulle(0.86, 0, 1.02, 0), bloc(0.9, 0.12, 0.56, rouge(), 0, 0.42, 0), bloc(0.9, 0.44, 0.1, rouge(), 0, 0.5, -0.26), bloc(0.06, 0.4, 0.06, acier(), 0.34, 0.54, 0.16), rond(0.12, 0.12, 0.04, noir(), 0.34, 0.92, 0.16, 10)), g = groupe(nacelle); g.userData = { tourner: (t) => { nacelle.position.y = Math.sin(t * 1.3) * 0.07; } }; return groupe(rond(0.72, 0.8, 0.1, bois(), 0, 0, 0, 16), g); }
  const SUPERNOVAS = [{ image: 'kid', nom: 'Eustass Kid' }, { image: 'law', nom: 'Law' }, { image: 'bonney', nom: 'Bonney' }, { image: 'hawkins', nom: 'Hawkins' }, { image: 'apoo', nom: 'Apoo' }];
  /** Un avis de recherche, cloue sur un piquet. teinte : de qui. */
  function affiche_prime({ teinte = 0 } = {}) {
    const im = PORTRAITS3D.avis('saba', 52, 68, SUPERNOVAS[teinte % 5], { graine: teinte });
    im.position.set(0, 0.46, 0.07); return groupe(rond(0.05, 0.07, 1.5, bois(), 0, 0, 0, 7), bloc(0.9, 0.07, 0.07, bois(), 0, 1.4, 0), tourner(im, 0, 0, 0.05));
  }

  // --- le bar de Shakky ---------------------------------------------------------------------------------------------
  /** L'Arnaque : un bar rond, bati dans les racines. Neuf cases sur trois ; la porte au milieu. */
  function bar_shakky() {
    const mur = surface('crepi', ['#c08c64', '#d8a87c', '#ecc89c', '#fce8c4'], 281), toit = surface('tuiles', ['#7c3c34', '#a4544a', '#c87864', '#e8a888'], 282), enseigne = tableau('enseignearnaque', 70, 22, (c) => { c.fillStyle = '#3c2430'; c.fillRect(0, 0, 70, 22); c.fillStyle = '#7c3448'; c.fillRect(2, 2, 66, 18); c.fillStyle = '#ffd884'; const L = { L: '100100100100111', A: '010101111101101', R: '110101110101101', N: '101111111101101', Q: '111101101111001', U: '101101101101111', E: '111100110100111' }; [...'LARNAQUE'].forEach((l, n) => [...L[l]].forEach((p, i) => { if (p === '1') c.fillRect(4 + n * 8 + i % 3 * 2, 6 + Math.floor(i / 3) * 2, 2, 2); })); }); enseigne.position.set(0, 2.5, 1.66);
    return groupe(bloc(7, 2.7, 2.6, mur, 0, 0, 0), poser(tourner(pignon(3.1, 7.6, 1.7, toit), 0, Math.PI / 2, 0), 0, 2.7, 0), rond(0.9, 1, 3.5, mur, -3.5, 0, 0.2, 12), rond(0.02, 1.2, 1.3, toit, -3.5, 3.5, 0.2, 12), tube('racinebar', [[4.3, 0, 0.8], [4, 2, 0.4], [3, 4, -0.2], [0.6, 5, -0.6]], [0.5, 0.42, 0.34, 0.12], ecorce(), 9), tube('racinebar2', [[4.4, 0, -0.9], [4.1, 1.6, -0.7], [3.3, 3.2, -0.6]], [0.36, 0.3, 0.2], ecorce(), 8), ...repeter(4, (i) => oeuf(0.6, feuillage(i), [1.2, 0.7, 0.9], 2.9 - i * 0.7, 4.8 + i % 2 * 0.24, -0.5)),
      bloc(1.1, 1.9, 0.14, boisSombre(), 0, 0, 1.34), bloc(1.34, 0.14, 0.24, or(), 0, 1.9, 1.36), enseigne, ...[-2.1, 2.1].map((x) => groupe(bloc(1.3, 1.1, 0.1, bois(), x, 0.8, 1.3), A.croisee(1.1, 0.9, x, 0.9, 1.34, { cadre: 'bois', appui: false, graine: x > 0 ? 1 : 0 }), bloc(1.3, 0.3, 0.3, bois(), x, 0.5, 1.42), ...[-0.4, 0, 0.4].map((d, i) => boule(0.13, couleur(['#e87c8c', '#f4d070', '#e87c8c'][i]), x + d, 0.86, 1.46)))), rond(0.24, 0.24, 0.6, surface('douves', ['#6c4830', '#8e6440', '#b08656', '#d2ac78'], 283), 1, 0, 1.6, 12));
  }

  // --- le parc -------------------------------------------------------------------------------------------------
  /** La grande roue, qui tourne, une bulle a chaque bras. Neuf cases sur trois. */
  function grande_roue() {
    const R = 3.5, COULEURS = ['#e8605c', '#f0b448', '#64b46c', '#4c9cd0', '#b070c4', '#f08cac'], roue = new T.Group(), n = 12;
    repeter(n, (i) => { const a = i / n * 6.283, b = (i + 1) / n * 6.283, dx = (Math.cos(b) - Math.cos(a)) * R, dy = (Math.sin(b) - Math.sin(a)) * R, l = Math.hypot(dx, dy), barre = (z) => { const q = bloc(l, 0.1, 0.1, blanc(), 0, -0.05, 0), g = groupe(q); g.position.set((Math.cos(a) + Math.cos(b)) / 2 * R, (Math.sin(a) + Math.sin(b)) / 2 * R, z); g.rotation.z = Math.atan2(dy, dx); return g; }; roue.add(barre(-0.3), barre(0.3)); if (i % 2 === 0) { const q = groupe(bloc(R * 2, 0.07, 0.07, blanc(), 0, -0.035, 0)); q.rotation.z = a / 2; roue.add(q); } });
    const nacelles = repeter(n, (i) => { const c = couleur(COULEURS[i % 6]); return groupe(bulle(0.42, 0, -0.34, 0), bloc(0.44, 0.14, 0.34, c, 0, -0.62, 0), bloc(0.44, 0.2, 0.06, c, 0, -0.52, -0.14)); }), axe = groupe(roue, rond(0.3, 0.3, 0.1, or(), 0, -0.05, 0, 14)), tout = groupe(axe, ...nacelles);
    const regler = (t) => { const p = t * 0.16; roue.rotation.z = p; nacelles.forEach((q, i) => { const a = i / n * 6.283 + p; q.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); }); }; regler(0.4); tout.position.y = 4.4; tout.userData = { tourner: regler };
    return groupe(tout, ...[-0.62, 0.62].flatMap((z) => [-1, 1].map((s) => tube(`pied${z}${s}`, [[0, 4.4, z], [s * 1.9, 0, z * 1.5]], [0.13, 0.17], acier(), 7))), bloc(4.6, 0.24, 2.6, bois(), 0, 0, 0), bloc(1.4, 0.5, 0.7, rouge(), 0, 0.24, 1), bloc(1.6, 0.1, 0.9, blanc(), 0, 0.74, 1));
  }
  /** Le manege de tasses. Cinq cases sur trois. */
  function manege_tasses() {
    const tasse = (a, c) => { const q = groupe(rond(0.42, 0.28, 0.5, couleur(c), 0, 0.1, 0, 14), rond(0.44, 0.44, 0.06, blanc(), 0, 0.6, 0, 14), rond(0.36, 0.36, 0.02, couleur('#8c5c3c'), 0, 0.58, 0, 14), rond(0.5, 0.36, 0.07, blanc(), 0, 0.03, 0, 14), bloc(0.1, 0.3, 0.16, couleur(c), 0.48, 0.22, 0)); q.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 0.86); return q; }, tasses = ['#e8707c', '#70b4d8', '#f0c45c', '#84c484', '#c088d0', '#f09c64'].map((c, i) => tasse(i / 6 * 6.283, c)), plateau = groupe(...tasses), regler = (t) => tasses.forEach((q, i) => { const a = i / 6 * 6.283 + t * 0.5; q.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 0.86); q.rotation.y = t * 1.4 + i; }); plateau.position.y = 0.26; plateau.userData = { tourner: regler }; regler(0.5);
    return groupe(oeuf(2.3, couleur('#ecdcc0'), [1, 0.08, 0.6], 0, 0.12, 0), plateau, rond(0.46, 0.62, 1, couleur('#f4ead4'), 0, 0.24, 0, 16), rond(0.18, 0.46, 0.3, couleur('#e8707c'), 0, 1.24, 0, 16), boule(0.14, or(), 0, 1.6, 0), tube('bec', [[0.5, 0.6, 0.1], [0.84, 0.8, 0.14], [0.96, 1.1, 0.16]], [0.13, 0.1, 0.07], couleur('#f4ead4')), ...repeter(5, (i) => rond(0.05, 0.05, 1.9, blanc(), Math.cos(i * 1.257 + 0.3) * 2.2, 0, Math.sin(i * 1.257 + 0.3) * 1.3, 7)), ...repeter(10, (i) => boule(0.08, lueur(i % 2 ? '#ffd884' : '#ff9cb4', 1.6), Math.cos(i * 0.628) * 2.2, 1.94, Math.sin(i * 0.628) * 1.3)));
  }
  const guichet_parc = () => groupe(bloc(0.94, 1.5, 0.7, couleur('#5cb0b8'), 0, 0, 0), bloc(0.7, 0.5, 0.1, noir(), 0, 0.82, 0.32), bloc(0.94, 0.08, 0.26, blanc(), 0, 0.74, 0.42), ...repeter(5, (i) => bloc(0.24, 0.08, 0.94, i % 2 ? blanc() : rouge(), -0.48 + i * 0.24, 1.5, 0.06)), bloc(0.3, 0.02, 0.16, couleur('#f4d070'), 0.2, 0.82, 0.44), bulle(0.2, 0, 1.86, 0));
  /** Un anneau de bulles a traverser. */
  function anneau_bulle() { const n = 9, bs = repeter(n, (i) => { const a = i / n * Math.PI; return bulle(0.17, Math.cos(a) * 0.72, 0.16 + Math.sin(a) * 1.5, 0); }), g = groupe(...bs); g.userData = { tourner: (t) => bs.forEach((q, i) => { q.position.y = Math.sin(t * 2 + i * 0.7) * 0.04; }) }; return groupe(g, ...[-0.72, 0.72].map((x) => rond(0.1, 0.14, 0.12, couleur('#f0b448'), x, 0, 0, 9))); }
  /** Le banc, deux glaces par terre et une couverture. Deux cases. */
  const banc_glaces = () => groupe(bloc(1.6, 0.09, 0.42, bois(), 0, 0.42, 0), bloc(1.6, 0.4, 0.07, bois(), 0, 0.56, -0.2), ...[-0.66, 0.66].map((x) => bloc(0.1, 0.42, 0.38, noir(), x, 0, 0)), oeuf(0.4, couleur('#d89cb4'), [1.3, 0.16, 0.7], -0.4, 0.05, 0.46), oeuf(0.22, couleur('#c884a0'), [1.2, 0.4, 0.8], -0.52, 0.12, 0.44), ...[[0.36, '#f8e8c4'], [0.68, '#f4b0c0']].map(([x, c]) => groupe(oeuf(0.13, couleur(c), [1.6, 0.18, 1], x, 0.02, 0.5), tourner(poser(rond(0.02, 0.07, 0.22, couleur('#d8a05c'), 0, 0, 0, 8), x + 0.05, 0.08, 0.46), 0, 0, 1.3))));

  // --- la salle des ventes -------------------------------------------------------------------------------------
  /** La facade du bosquet 1 : des colonnes, un dome, et pas une fenetre. Neuf cases sur trois ; la porte au milieu. */
  function maison_ventes() {
    const mur = surface('blocs', ['#a89484', '#c4b0a0', '#dccaba', '#f4e6d8'], 291), toit = surface('tuiles', ['#6c2430', '#943844', '#b85c60', '#dc9488'], 292), n = numero(1, 24, 24, 3, '#f4e6d8', '#8c2c34'); n.position.set(0, 4.05, 1.5);
    return groupe(bloc(9, 0.34, 3, mur, 0, 0, 0), bloc(8.4, 3.3, 2.3, mur, 0, 0.34, -0.1), bloc(8.8, 0.34, 2.8, mur, 0, 3.6, 0), poser(tourner(pignon(2.7, 3.6, 1.1, mur), 0, Math.PI / 2, 0), 0, 3.94, 0), oeuf(1.9, toit, [1.3, 0.9, 0.7], 0, 4.4, -0.4), rond(0.16, 0.2, 0.5, or(), 0, 5.9, -0.4, 10), boule(0.18, or(), 0, 6.5, -0.4), ...[-3.9, -2.7, -1.5, 1.5, 2.7, 3.9].map((x) => groupe(rond(0.2, 0.24, 3.2, couleur('#f4e6d8'), x, 0.34, 1.22, 12), bloc(0.6, 0.16, 0.56, mur, x, 3.44, 1.22), bloc(0.6, 0.12, 0.56, mur, x, 0.34, 1.22))), n,
      bloc(1.7, 2.5, 0.12, boisSombre(), 0, 0.34, 1.1), bloc(2, 0.2, 0.3, or(), 0, 2.84, 1.12), ...[-0.24, 0.24].map((x) => boule(0.07, or(), x, 1.5, 1.2)), bloc(2.2, 0.16, 0.7, mur, 0, 0.1, 1.55), ...[-2.1, 2.1, -3.3, 3.3].map((x) => groupe(bloc(0.74, 2.3, 0.05, couleur('#8c2430'), x, 0.96, 1.1), bloc(0.74, 0.1, 0.07, or(), x, 1, 1.1))));
  }
  /** L'estrade et son rideau ferme. Sept cases. */
  const estrade_vente = () => groupe(bloc(6.8, 0.34, 0.96, surface('planche', ['#4c2c30', '#6c4040', '#8c5c54', '#b08474'], 293), 0, 0, 0), bloc(6.8, 0.07, 0.06, or(), 0, 0.3, 0.48), ...repeter(17, (i) => rond(0.2, 0.22, 2.3, couleur(i % 2 ? '#8c2430' : '#a4343c'), -3.2 + i * 0.4, 0.34, -0.28, 8)), bloc(7, 0.3, 0.5, couleur('#74202c'), 0, 2.56, -0.2), ...repeter(9, (i) => oeuf(0.4, couleur('#8c2430'), [1, 0.6, 0.4], -3.1 + i * 0.78, 2.54, 0.02)), bloc(6.8, 0.06, 0.06, or(), 0, 2.86, 0.06));
  const registre_encan = () => groupe(bloc(0.62, 0.9, 0.46, boisSombre(), 0, 0, 0), tourner(poser(bloc(0.66, 0.06, 0.5, boisSombre(), 0, 0, 0), 0, 0.94, 0.04), 0.24), tourner(poser(groupe(bloc(0.26, 0.05, 0.36, blanc(), -0.14, 0, 0), bloc(0.26, 0.05, 0.36, blanc(), 0.14, 0, 0), bloc(0.02, 0.06, 0.37, couleur('#8c2430'), 0, 0, 0)), 0, 1, 0.05), 0.24), tourner(poser(bloc(0.1, 0.09, 0.26, bois(), 0, 0, 0), 0.44, 0.02, 0.2), 0, 0.8));

  // --- les racines ------------------------------------------------------------------------------------------------
  /** Une bible epaisse comme une brique, tombee dans l'herbe. */
  const bible_kuma = () => groupe(tourner(groupe(bloc(0.62, 0.2, 0.84, couleur('#3c2430'), 0, 0, 0), bloc(0.56, 0.14, 0.8, blanc(), 0.05, 0.03, 0), bloc(0.1, 0.02, 0.5, or(), -0.02, 0.2, 0), bloc(0.34, 0.02, 0.1, or(), -0.02, 0.2, 0.08)), 0, 0.5), oeuf(0.17, couleur('#c8b49c'), [1.4, 0.4, 1], 0.52, 0.05, 0.24));
  /** Les empreintes a coussinets, dans l'herbe. Deux cases. */
  const traces_coussin = () => { const m = couleur('#6c8c4c'), une = (x, z, k) => groupe(oeuf(0.36 * k, m, [1.1, 0.05, 0.9], x, 0.02, z + 0.1), ...[-0.34, -0.12, 0.12, 0.34].map((d, i) => oeuf(0.13 * k, m, [0.9, 0.12, 1], x + d * k, 0.02, z - (i % 3 ? 0.34 : 0.22) * k))); return groupe(une(-0.5, 0.05, 0.9), une(0.46, -0.05, 0.9)); };

  /** Red Line, vu de la mer : une falaise rouge, ravinee, qui monte plus haut que les nuages, et la mer qui se casse a son pied. Pour les fonds de scene. */
  const ROUGES = ['#4a1a1a', '#742a22', '#9c4030', '#c4603f', '#e48c62', '#f8c096'];
  function falaise_rouge() {
    const L = 66, H = 42, PAS = 1, nx = Math.round(L / PAS), ny = Math.round(H / PAS), gros = X.bruit(311, 6), moyen = X.bruit(312, 15), fin = X.bruit(313, 34), arete = (v) => 1 - Math.abs(2 * v - 1), doux = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const point = (i, j) => { const u = i / nx, v = j / ny, assise = v * 7.4 + gros(u, 0.37) * 1.7 + moyen(u, v * 0.4) * 0.5, rang = Math.floor(assise), marche = rang + doux(0.66, 0.98, assise - rang); return [(u - 0.5) * L + (fin(u, v) - 0.5) * 0.7, v * H - 0.6 + (fin(v, u) - 0.5) * 0.6, arete(gros(u, 0.2 + v * 0.14)) ** 1.5 * 5.4 + arete(moyen(u, 0.5 + v * 0.3)) ** 2 * 1.9 + (fin(u, v * 1.4) - 0.5) * 1.1 - marche * 0.78]; };
    const paroi = K.geo('falaiserouge', () => { const g = [], pos = []; for (let j = 0; j <= ny; j++) g.push(repeter(nx + 1, (i) => point(i, j))); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [a, b, c, e] = [g[j][i], g[j][i + 1], g[j + 1][i], g[j + 1][i + 1]]; ((i + j) % 2 ? [a, b, c, b, e, c] : [a, b, e, a, e, c]).forEach((q) => pos.push(...q)); }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); q.computeVertexNormals(); PIERRES3D.habiller(q, 1, 3, (k) => { const y = pos[k * 3 + 1]; return Math.min(1, 0.36 + doux(-1, 2.4, y) * 0.3 + doux(-6, 5, pos[k * 3 + 2]) * 0.44); }); return q; });
    const m = new T.Mesh(paroi, PIERRES3D.matiere(ROUGES, null)); m.castShadow = m.receiveShadow = true; return m;
  }
  function mur_rouge() {
    const eboulis = repeter(26, (i) => { const k = 0.9 + (i * 7 % 5) * 0.42, b = PIERRES3D.bloc(ROUGES, i, [k * 1.5, k, k * 1.2]); b.position.set(-31 + i * 2.5 + (i % 3) * 0.6, 0.1, 4.6 + (i * 5 % 4) * 0.7); b.rotation.y = i * 1.7; return b; }), ecume = repeter(5, (n) => poser(AMAS3D.nuage(repeter(13, (i) => [0.4 + (i * 5 % 4) * 0.13, i * 1.02, (i * 3 % 3) * 0.12 + ((i + n) % 6 === 2 ? 0.5 : 0), Math.sin(i * 1.7 + n) * 0.5, 0.5]), ['#7cb0c8', '#acd4e2', '#d8eef4', '#f6fcfe', '#ffffff']), -32 + n * 13, 0, 6.4 + n % 2 * 0.5));
    return groupe(falaise_rouge(), ...eboulis, ...ecume);
  }

  return { mur_rouge, mangrove_geante, petite_mangrove, bulle_sol, pancarte_bosquet, stand_takoyaki, tako_ustensile, portail_racines, navette_bulle, affiche_prime, bar_shakky, grande_roue, manege_tasses, guichet_parc, anneau_bulle, banc_glaces, maison_ventes, estrade_vente, registre_encan, bible_kuma, traces_coussin };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
