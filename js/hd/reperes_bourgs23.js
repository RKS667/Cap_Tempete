// Les reperes d'Impel Down : la porte et la tour plantees dans la mer, les puits, les arbres aux feuilles de lames, les cages, le pont des bruleurs, l'arbre creux et la scene des Newkama, les grilles du sixieme.
var REPERES_BOURGS23 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { maille, rond, boule, poser, boyau, arc } = B, { surface } = LOGIS, { tourner } = A, { tableau } = MOBILIER, { oeuf } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), tube = (cle, points, r, m, cotes = 8) => maille(`tubegeole${cle}`, () => boyau(points, r, cotes), m);
  const mur = () => surface('blocs', ['#3c3c4a', '#54545f', '#70707e', '#9898a6'], 331), sombre = () => surface('blocs', ['#24242e', '#34343f', '#4a4a56', '#6c6c78'], 332), fer = () => surface('poli', ['#2c2c36', '#444450', '#646472', '#9494a2'], 333), rouille = () => surface('poli', ['#4c3028', '#6c4434', '#906048', '#bc8c68'], 334), bois = () => surface('planche', ['#4c3428', '#6c4c38', '#8c684c', '#b48c68'], 335), or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 256), noir = () => couleur('#15141c'), givre = () => surface('poli', ['#8cb4cc', '#b4d4e4', '#d8ecf4', '#ffffff'], 336);
  const agrandi = (o, k) => { o.scale.setScalar(k); return o; };
  const barreaux = (l, h, n, x = 0, y = 0, z = 0, m = fer()) => groupe(...repeter(n, (i) => rond(0.035, 0.035, h, m, x - l / 2 + (i + 0.5) * l / n, y, z, 7)), bloc(l, 0.07, 0.08, m, x, y + 0.04, z), bloc(l, 0.07, 0.08, m, x, y + h - 0.08, z));
  /** Un maillon geant, dans un plan ou dans l'autre. */
  const maillon = (r, m, i) => tourner(maille('maillongeole', () => boyau(arc(0, 0, 0.3, 0, 360, 16), 0.085, 8), m), i % 2 ? 0 : Math.PI / 2, i % 2 ? Math.PI / 2 : 0, 0);
  const chaine = (n, x, y, z, m = fer(), pas = 0.44) => groupe(...repeter(n, (i) => poser(maillon(1, m, i), x, y - i * pas, z)));

  // --- le quai ---------------------------------------------------------------------------------------------------
  /** Le projecteur des gardes. La lumiere part vers le nord. */
  function projecteur() {
    const tete = groupe(poser(tourner(rond(0.3, 0.22, 0.5, fer(), 0, 0, 0, 14), -Math.PI / 2, 0, 0), 0, 0, 0.25), poser(tourner(rond(0.26, 0.26, 0.05, lueur('#fff0b8', 1.8), 0, 0, 0, 14), -Math.PI / 2, 0, 0), 0, 0, -0.24)); tete.position.y = 0.94;
    return groupe(rond(0.32, 0.4, 0.16, sombre(), 0, 0, 0, 10), rond(0.07, 0.09, 0.8, fer(), 0, 0.12, 0, 8), tete, ...[-0.32, 0.32].map((x) => bloc(0.05, 0.4, 0.08, or(), x, 0.7, 0)));
  }
  /** La grande lentille, qui regarde la mer. */
  function oeil_mer() {
    const verre = rond(0.52, 0.52, 0.1, lueur('#5c7c94', 0.8), 0, 0, 0, 20), eteint = verre.material, vif = lueur('#fff4c0', 2.4), g = groupe(bloc(1, 0.26, 0.6, mur(), 0, 0, 0), bloc(0.12, 1.1, 0.3, or(), -0.6, 0.2, 0), bloc(0.12, 1.1, 0.3, or(), 0.6, 0.2, 0), poser(tourner(verre, Math.PI / 2, 0, 0), 0, 0.92, 0), poser(maille('cerclelentille', () => boyau(arc(0, 0, 0.56, 0, 360, 22), 0.06, 7), or()), 0, 0.92, 0));
    g.userData = { allumer: (oui) => { verre.material = oui ? vif : eteint; } }; return g;
  }
  const chaines_geantes = ({ teinte = 0 } = {}) => { const m = teinte ? rouille() : fer(); return groupe(bloc(0.8, 0.3, 0.8, sombre(), 0, 0, 0), chaine(4, 0, 1.75, 0, m), bloc(0.5, 0.16, 0.5, m, 0, 1.95, 0), poser(maillon(1, m, 1), 0.34, 0.2, 0.36)); };
  /** Une lampe de couloir, sous une cage. */
  const lampe_prison = () => { const q = groupe(rond(0.16, 0.2, 0.12, sombre(), 0, 0, 0, 8), rond(0.045, 0.055, 1.35, fer(), 0, 0.1, 0, 7), bloc(0.3, 0.06, 0.3, fer(), 0, 1.4, 0), bloc(0.2, 0.3, 0.2, lueur('#ffc874', 1.3), 0, 1.46, 0), ...[[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]].map(([x, z]) => bloc(0.03, 0.32, 0.03, fer(), x, 1.46, z)), bloc(0.34, 0.07, 0.34, fer(), 0, 1.78, 0)); q.userData = { lampe: [0, 1.6, 0, '#ffc874', 6] }; return q; };
  /** La porte d'un etage : deux battants de fer, une gueule au-dessus. */
  const porte_impel = () => groupe(...[-1, 1].map((s) => groupe(bloc(0.44, 2.3, 0.6, mur(), s * 1, 0, 0), bloc(0.56, 0.24, 0.7, sombre(), s * 1, 2.3, 0), bloc(0.72, 1.94, 0.1, fer(), s * 0.38, 0, 0), ...repeter(3, (i) => bloc(0.62, 0.09, 0.05, rouille(), s * 0.38, 0.3 + i * 0.6, 0.07)))), bloc(1.7, 0.42, 0.62, sombre(), 0, 1.94, 0), poser(oeuf(0.3, fer(), [1.1, 0.9, 0.6], 0, 0, 0), 0, 2.2, 0.3), ...[-0.12, 0.12].map((x) => boule(0.055, lueur('#ff6a4c', 1.2), x, 2.26, 0.48)), ...repeter(4, (i) => tourner(rond(0.05, 0.005, 0.18, couleur('#e8e4d8'), -0.18 + i * 0.12, -2.08, -0.44, 5), Math.PI, 0, 0)));
  /** Un trou vers l'etage du dessous, et l'air chaud qui en remonte. */
  function puits_impel() {
    const air = repeter(5, (i) => oeuf(0.16, K.materiau('airgeole', () => new T.MeshLambertMaterial({ color: '#f0d8c0', transparent: true, opacity: 0.32, depthWrite: false })), [1, 0.8, 1], 0, 0, 0)), g = groupe(rond(1.06, 1.16, 0.2, sombre(), 0, 0, 0, 14), rond(0.82, 0.82, 0.06, noir(), 0, 0.16, 0, 18), ...repeter(10, (i) => { const a = i * 0.628; return poser(bloc(0.42, 0.26, 0.26, mur(), 0, 0, 0), Math.cos(a) * 1, 0.1 + i % 3 * 0.05, Math.sin(a) * 1, -a); }), ...air);
    g.userData = { tourner: (t) => air.forEach((o, i) => { const k = (t * 0.32 + i / 5) % 1; o.position.set(Math.sin(i * 2.4 + t) * 0.3, 0.2 + k * 1.8, Math.cos(i * 1.7) * 0.3); o.scale.setScalar(0.6 + k * 1.2); }) }; return g;
  }
  /** La prison, vue du large : une forteresse ronde, et des chaines jusqu'au fond. Onze cases sur trois. */
  const tour_impel = () => groupe(...repeter(12, (i) => { const a = i * 0.5236; return groupe(poser(bloc(1.7, 3.2, 0.8, mur(), 0, 0, 0), Math.cos(a) * 3, 0, Math.sin(a) * 1.4 - 0.4, Math.PI / 2 - a), poser(bloc(0.6, 0.5, 0.9, sombre(), 0, 0, 0), Math.cos(a) * 3, 3.2, Math.sin(a) * 1.4 - 0.4, Math.PI / 2 - a)); }), rond(1.5, 1.7, 4.8, mur(), 0, 0, -0.4, 14), rond(1.75, 1.6, 0.4, sombre(), 0, 4.8, -0.4, 14), rond(0.1, 1.5, 1.3, fer(), 0, 5.2, -0.4, 14), ...[-4.7, 4.7].map((x) => groupe(rond(0.6, 0.7, 4, mur(), x, 0, -0.3, 10), rond(0.05, 0.75, 1, fer(), x, 4, -0.3, 10), chaine(8, x * 1.09, 3.5, 0.6))), ...repeter(5, (i) => bloc(0.2, 0.34, 0.1, lueur('#ffb860', 1), -1 + i * 0.5, 3.3 + i % 2 * 0.6, 1.24)));

  // --- les etages --------------------------------------------------------------------------------------------------
  /** Un arbre cramoisi : ses feuilles coupent. */
  function arbre_lame({ teinte = 0 } = {}) {
    const f = [['#8c1c2c', '#c83c40'], ['#a42430', '#e05c4c'], ['#741828', '#b03040']][teinte % 3], tronc = surface('rondins', ['#3c2428', '#54343a', '#74484c', '#986868'], 337), feuille = (x, y, z, r, k) => poser(tourner(maille('lamegeole', () => new T.ConeGeometry(0.11, 0.62, 4), couleur(f[k % 2])), 0, 0, 0), x, y, z);
    return groupe(rond(0.11, 0.22, 1.7, tronc, 0, 0, 0, 7), ...[[-0.5, 1.5, 0.7], [0.46, 1.62, -0.6]].map(([x, y, a]) => poser(tourner(bloc(0.09, 0.8, 0.09, tronc, 0, 0, 0), 0, 0, a), x * 0.1, y - 0.3, 0)), ...repeter(26, (i) => { const a = i * 2.4, r = 0.3 + (i % 5) * 0.17, y = 1.5 + (i * 7 % 11) * 0.1 - r * 0.24, o = feuille(Math.cos(a) * r, y, Math.sin(a) * r * 0.9, 1, i); o.rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); return o; }));
  }
  /** L'herbe aux aiguilles. */
  const herbe_aiguille = ({ teinte = 0 } = {}) => groupe(...repeter(15, (i) => { const a = i * 2.4, r = 0.08 + (i % 4) * 0.11, h = 0.36 + (i * 5 % 7) * 0.05; return poser(tourner(rond(0.004, 0.035, h, couleur(['#c83c40', '#e8685c', '#a42c38'][(i + teinte) % 3]), 0, 0, 0, 4), Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3), Math.cos(a) * r, 0, Math.sin(a) * r); }));
  /** Une pique, contre ceux qui longent les murs. */
  const pique_geole = ({ teinte = 0 } = {}) => groupe(bloc(0.7, 0.18, 0.5, sombre(), 0, 0, 0), ...repeter(4, (i) => rond(0.01, 0.06, 0.8 + (i + teinte) % 3 * 0.24, teinte % 2 ? rouille() : fer(), -0.24 + i * 0.16, 0.14, (i % 2 - 0.5) * 0.2, 6)));
  /** Un pilier de prison, casse ou non. */
  const pilier_geole = ({ teinte = 0 } = {}) => { const h = [2.7, 1.5, 2.2][teinte % 3]; return groupe(bloc(0.86, 0.26, 0.86, sombre(), 0, 0, 0), bloc(0.6, h, 0.6, mur(), 0, 0.24, 0), bloc(0.72, 0.12, 0.72, fer(), 0, 0.24 + h * 0.6, 0), ...(teinte % 3 === 1 ? [poser(tourner(bloc(0.4, 0.4, 0.4, mur(), 0, 0, 0), 0.3, 0.5, 0.2), 0.62, 0.06, 0.34)] : [bloc(0.84, 0.24, 0.84, sombre(), 0, 0.24 + h, 0)]), poser(maillon(1, fer(), 1), 0.36, 0.24 + h * 0.58, 0.32)); };
  const pilier_gele = ({ teinte = 0 } = {}) => groupe(pilier_geole({ teinte }), ...repeter(5, (i) => tourner(rond(0.055, 0.004, 0.3 + i % 3 * 0.12, givre(), -0.32 + i * 0.16, -(0.24 + [2.7, 1.5, 2.2][teinte % 3] * 0.62), -0.38, 5), Math.PI, 0, 0)), oeuf(0.5, givre(), [1.1, 0.34, 1], 0, 0.02, 0.1));
  const pic_glace = ({ teinte = 0 } = {}) => groupe(...[[0, 0, 0.3, 1.5], [-0.34, 0.12, 0.2, 0.9], [0.32, 0.1, 0.17, 0.7], [0.1, 0.34, 0.13, 0.5]].map(([x, z, r, h], i) => rond(0.01, r, h * (1 + (teinte + i) % 3 * 0.16), givre(), x, 0, z, 6)));
  /** Le petit lion grave, et sa regle dessous. */
  const graffiti_lion = ({ teinte = 0 } = {}) => groupe(bloc(1, 1.35, 0.22, teinte === 3 ? givre() : mur(), 0, 0, 0), poser(agrandi(tableau('lion' + teinte, 36, 46, (c) => {
    c.fillStyle = '#d8d0c0'; const p = (x, y, l = 1, h = 1) => c.fillRect(x, y, l, h); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p(Math.round(17 + Math.cos(a) * 11), Math.round(14 + Math.sin(a) * 10), 3, 3); p(Math.round(17 + Math.cos(a + 0.2) * 8), Math.round(14 + Math.sin(a + 0.2) * 7), 2, 2); }
    p(13, 12, 2, 3); p(21, 12, 2, 3); p(17, 16, 3, 2); p(14, 19, 9, 1); p(13, 18); p(23, 18); for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) if ((x * 5 + y * 3 + teinte * 2) % 7) p(5 + x * 3, 30 + y * 4, 2, 2);
  }), 0.8), 0, 0.12, 0.12));
  /** Une rangee de cellules. Cinq cases sur deux. teinte 1 : la porte est ouverte. */
  const cage_prison = ({ teinte = 0 } = {}) => groupe(bloc(5, 2.5, 0.24, mur(), 0, 0, -0.8), ...[-2.4, 0, 2.4].map((x) => bloc(0.24, 2.5, 1.7, mur(), x, 0, 0)), bloc(5.1, 0.26, 1.9, sombre(), 0, 2.5, 0), bloc(4.6, 0.04, 1.4, noir(), 0, 0, 0), barreaux(2.2, 2.4, 9, -1.2, 0, 0.78), ...(teinte ? [barreaux(1, 2.4, 4, 0.66, 0, 0.78), poser(barreaux(1.1, 2.3, 4, 0.55, 0, 0), 1.2, 0, 0.8, -1.1)] : [barreaux(2.2, 2.4, 9, 1.2, 0, 0.78)]), poser(oeuf(0.3, couleur('#8c7c5c'), [1.5, 0.3, 0.9], 0, 0, 0), -1.5, 0.08, -0.1));
  /** Un bruleur du quatrieme etage : la vanne, et le feu. */
  function bruleur() {
    const feu = groupe(poser(FEUX3D.flamme(0.84, 3), -0.12, 0, -0.06), poser(FEUX3D.flamme(1.16, 0), 0.04, 0, 0), poser(FEUX3D.flamme(0.7, 5), 0.18, 0, 0.08)); feu.position.y = 0.66; feu.visible = false;
    const q = groupe(rond(0.36, 0.44, 0.24, sombre(), 0, 0, 0, 12), rond(0.3, 0.26, 0.42, rouille(), 0, 0.22, 0, 12), rond(0.34, 0.34, 0.06, fer(), 0, 0.62, 0, 12), poser(maille('vannegeole', () => boyau(arc(0, 0, 0.15, 0, 360, 14), 0.032, 6), couleur('#c8443c')), 0, 0.42, 0.36), feu);
    q.userData = { allumer: (oui) => { feu.visible = Boolean(oui); }, lampe: [0, 1.1, 0.2, '#ff9c4c', 8], selon: true }; return q;
  }
  /** L'arbre creux de l'etage cinq et demi. Cinq cases sur trois. */
  function tronc_creux() {
    const e = surface('rondins', ['#5c6474', '#7c8898', '#a0b0bc', '#d0dce4'], 338);
    return groupe(rond(1.1, 1.5, 2.6, e, 0, 0, -0.2, 11), rond(0.86, 1.1, 0.5, e, 0, 2.6, -0.2, 11), rond(0.8, 0.8, 0.04, noir(), 0, 3.08, -0.2, 11), ...[[-1.3, 0.5, 0.9], [1.4, 0.4, -0.9], [-0.9, 1, 0.6], [0.9, 1, -0.7]].map(([x, z, a]) => poser(tourner(rond(0.12, 0.34, 1.4, e, 0, 0, 0, 7), 0.3 * z, 0, a), x, 0, z * 0.6)), ...[[-1, 2.3, 1], [1, 2.1, -0.9], [0.4, 2.9, -0.4]].map(([x, y, a]) => poser(tourner(rond(0.05, 0.17, 1.5, e, 0, 0, 0, 7), 0, 0, a), x * 0.7, y, -0.2)), poser(oeuf(0.7, noir(), [0.8, 1.3, 0.3], 0, 0, 0), 0, 0.82, 1.2), poser(oeuf(0.5, lueur('#ff8cc8', 0.9), [0.8, 1.2, 0.2], 0, 0, 0), 0, 0.72, 1.32), ...repeter(7, (i) => oeuf(0.3, givre(), [1.4, 0.4, 0.9], -1.4 + i * 0.47, 0.04, 1.1 + i % 2 * 0.2)), oeuf(0.8, givre(), [1.2, 0.24, 1], 0, 3.1, -0.3));
  }
  /** La porte sans numero. Cinq cases sur deux. */
  const porte_six = () => groupe(...[-1.7, 1.7].map((x) => groupe(bloc(1.5, 2.7, 1.5, sombre(), x, 0, -0.1), bloc(1.6, 0.18, 1.6, givre(), x, 2.7, -0.1))), bloc(2, 0.7, 1.5, sombre(), 0, 2, -0.1), bloc(2.1, 0.16, 1.6, givre(), 0, 2.7, -0.1), bloc(1.9, 2, 0.12, fer(), 0, 0, 0.3), ...repeter(4, (i) => bloc(1.8, 0.08, 0.06, rouille(), 0, 0.24 + i * 0.5, 0.38)), poser(maillon(1, fer(), 1), 0, 1.06, 0.46), ...repeter(9, (i) => tourner(rond(0.05, 0.004, 0.24 + i % 3 * 0.14, givre(), -2 + i * 0.5, -2.7, -0.72, 5), Math.PI, 0, 0)));

  // --- les pieces ------------------------------------------------------------------------------------------------------
  /** La scene des Newkama : rideau, lampes, etoile. Neuf cases. */
  function scene_newkama() {
    const rideau = surface('tuiles', ['#8c1c50', '#b83070', '#dc5090', '#f890b8'], 339), lampes = repeter(9, (i) => boule(0.09, lueur(['#ffe07c', '#ff8cc8', '#7cd8f0'][i % 3], 1.4), -4 + i, 0.36, 0.54)), boule_or = boule(0.36, surface('carreaux', ['#8cb4d8', '#c0dcf0', '#ffffff', '#f8b8dc'], 340), 0, 2.6, 0.1);
    const g = groupe(bloc(9, 0.4, 1, bois(), 0, 0, 0), bloc(9.1, 0.07, 1.06, or(), 0, 0.38, 0), bloc(9, 2.7, 0.1, rideau, 0, 0.42, -0.46), ...[-4.1, 4.1].map((x) => groupe(bloc(0.9, 2.7, 0.3, rideau, x, 0.42, -0.2), rond(0.2, 0.2, 0.12, or(), x, 1.3, 0, 10))), bloc(9.2, 0.4, 0.4, rideau, 0, 2.9, -0.2), ...repeter(9, (i) => oeuf(0.3, rideau, [1.7, 0.7, 0.6], -4 + i, 2.9, -0.06)), ...lampes, boule_or);
    g.userData = { tourner: (t) => { boule_or.rotation.y = t * 0.8; lampes.forEach((o, i) => o.scale.setScalar(Math.sin(t * 5 + i * 2.1) > 0 ? 1.15 : 0.7)); } }; return g;
  }
  /** Une cellule du sixieme : des barreaux gros comme le bras. Quatre cases. */
  const grille_six = () => groupe(bloc(4, 0.2, 0.9, sombre(), 0, 0, 0), ...repeter(8, (i) => rond(0.085, 0.085, 2.7, fer(), -1.75 + i * 0.5, 0.1, 0.2, 9)), ...[0.5, 1.5, 2.5].map((y) => bloc(4, 0.13, 0.16, rouille(), 0, y, 0.2)), bloc(4, 0.3, 0.9, sombre(), 0, 2.75, 0), bloc(3.9, 2.6, 0.06, noir(), 0, 0.1, -0.36));
  /** Deux anneaux, au bout de deux chaines. Plus personne dedans. */
  const chaines_vides = () => groupe(bloc(1, 0.12, 0.6, sombre(), 0, 0, -0.1), ...[-0.32, 0.32].map((x) => groupe(chaine(3, x, 1.5, -0.2, rouille(), 0.42), poser(maille('anneauvide', () => boyau(arc(0, 0, 0.17, 0, 360, 14), 0.045, 7), couleur('#dce4ec')), x * 1.1, 0.24, 0.08))));
  /** Le fond d'un etage : un mur de prison, des arches grillagees, des chaines qui pendent. Pour les scenes. teinte 1 : gele ; 2 : rouge. */
  function fond_impel({ teinte = 0 } = {}) {
    const m = teinte === 2 ? surface('blocs', ['#2c1420', '#44202c', '#64303a', '#8c4c50'], 342) : teinte === 1 ? surface('blocs', ['#2c3c54', '#445874', '#647c98', '#98b0c4'], 343) : surface('blocs', ['#2c2024', '#443034', '#604648', '#886864'], 344), feu = lueur(teinte === 1 ? '#bfe4ff' : '#ff9c4c', 1.1);
    return groupe(...repeter(3, (i) => repeter(4, (k) => bloc(6, 4, 1.2, m, -6 + i * 6, k * 4, k % 2 * 0.12))).flat(), ...repeter(3, (i) => groupe(bloc(1.3, 16, 2, m, -9 + i * 6, 0, 0.5), bloc(1.7, 0.8, 2.4, sombre(), -9 + i * 6, 5.4, 0.5), chaine(9, -8 + i * 6, 15, 1.8, i % 3 ? fer() : rouille(), 0.44))), ...repeter(3, (i) => (i % 2 ? groupe(bloc(2.6, 3.4, 0.2, noir(), -6 + i * 6, 6.6, 0.62), barreaux(2.6, 3.4, 6, -6 + i * 6, 6.6, 0.8)) : groupe(bloc(0.5, 0.7, 0.3, feu, -6 + i * 6, 7.4, 0.8), bloc(0.7, 0.12, 0.5, fer(), -6 + i * 6, 7.2, 0.8)))), bloc(18, 1.6, 9, sombre(), 0, 13.4, 4));
  }
  /** La passerelle d'un navire de la Marine, pour la fuite. Les Portes de la Justice, juste devant. */
  function pont_vole() {
    const blanc = surface('planche', ['#a89c88', '#c4b8a0', '#dcd4c0', '#f4f0e4'], 341), porte = (s) => groupe(...repeter(6, (i) => repeter(2, (k) => bloc(5, 5, 1, mur(), s * (2.6 + k * 5), i * 5, -34 - (i + k) % 2 * 0.1))).flat(), ...repeter(9, (i) => bloc(10, 0.5, 0.4, rouille(), s * 5.1, 1.6 + i * 3.2, -33.4)), ...repeter(7, (i) => bloc(5, 5, 4, sombre(), s * 13, i * 5, -34)), ...repeter(6, (i) => bloc(1.4, 1.4, 0.5, lueur('#ffb860', 0.9), s * 13, 3 + i * 5, -31.8)));
    return groupe(...repeter(17, (i) => bloc(0.98, 0.3, 9, blanc, -8 + i, -0.3, 1)), bloc(17, 0.22, 0.26, couleur('#e8ecf0'), 0, 0.92, -3.3), ...repeter(18, (i) => bloc(0.1, 0.94, 0.1, couleur('#8ca0b4'), -8.4 + i, 0, -3.3)), poser(tourner(rond(0.36, 0.5, 3.4, fer(), 0, 0, 0, 14), -Math.PI / 2 + 0.1, 0, 0), 0, 0.7, -2.2), porte(-1), porte(1), poser(agrandi(tableau('justicegeole', 40, 40, (c) => { c.fillStyle = '#d8dce4'; for (const [x, y, l, h] of [[6, 6, 28, 4], [18, 6, 4, 28], [8, 30, 24, 4], [22, 18, 9, 4], [8, 18, 4, 14]]) c.fillRect(x, y, l, h); }), 9), 0, 5.4, -33));
  }

  return { projecteur, oeil_mer, chaines_geantes, lampe_prison, porte_impel, puits_impel, tour_impel, arbre_lame, herbe_aiguille, pique_geole, pilier_geole, pilier_gele, pic_glace, graffiti_lion, cage_prison, bruleur, tronc_creux, porte_six, scene_newkama, grille_six, chaines_vides, fond_impel, pont_vole };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
