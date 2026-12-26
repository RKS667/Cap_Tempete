// Les reperes d'Enies Lobby : la grande porte, le tribunal, la tour et la porte de la Justice, les navires du Buster Call, et le Thousand Sunny a quai.
var REPERES_BOURGS19 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, boisSombre } = K, { maille, rond, boule, poser, boyau, coque } = B, { surface } = LOGIS, { tourner, pignon } = A, { tableau } = MOBILIER, { oeuf } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), tube = (cle, points, r, m, cotes = 7) => maille(`tubeenies${cle}`, () => boyau(points, r, cotes), m);
  const marbre = () => surface('blocs', ['#a8a498', '#c4c0b2', '#dedaca', '#f8f4e6'], 241), pierre = () => surface('blocs', ['#84848c', '#a0a0a6', '#bebec2', '#e0e0e0'], 242), fer = () => surface('tole', ['#343c48', '#4c5866', '#6c7a8a', '#98a8b6'], 243), granit = () => surface('blocs', ['#4c5c64', '#647880', '#84989e', '#b0c2c4'], 244);
  const bleu = () => surface('tuiles', ['#1c3c6c', '#2c5890', '#4878b4', '#84acd8'], 245), planches = () => surface('planche', ['#6c4c30', '#8c6844', '#ac885c', '#ccac80'], 246), sombre = () => couleur('#22222c'), blanc = () => couleur('#f8f6ee'), or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 247);
  const fenetre = (x, y, z, l = 0.18, h = 0.4) => A.croisee(l + 0.06, h + 0.06, x, y, z, { forme: h > 0.6 ? 'arche' : 'droite', cadre: 'marbre', graine: Math.round(x * 5 + 40) }), creneaux = (n, l, y, z, m) => repeter(n, (i) => bloc(l / n * 0.55, 0.28, 0.3, m, -l / 2 + (i + 0.5) * l / n, y, z));

  /** L'embleme du Gouvernement mondial : quatre ronds autour d'un cinquieme, relies par une croix. c : la toile ; x, y : son centre ; k : sa taille. */
  function embleme(c, x, y, k, encre) {
    const disque = (cx, cy, r) => { for (let dy = -r; dy <= r; dy++) { const l = Math.floor(Math.sqrt(r * r - dy * dy + 0.5)); c.fillRect(cx - l, cy + dy, l * 2 + 1, 1); } };
    c.fillStyle = encre; c.fillRect(x - 7 * k, y - Math.ceil(k * 0.6), 14 * k + 1, k + 1); c.fillRect(x - Math.ceil(k * 0.6), y - 7 * k, k + 1, 14 * k + 1); disque(x, y, 2 * k); [[-7, 0], [7, 0], [0, -7], [0, 7]].forEach(([a, b]) => disque(x + a * k, y + b * k, 2 * k));
  }
  const ecusson = (cle, taille, fond, encre) => tableau('enies' + cle, 48, 48, (c) => { if (fond) { c.fillStyle = fond; c.fillRect(0, 0, 48, 48); } embleme(c, 24, 24, 2, encre); }, taille);

  // --- l'avant-poste --------------------------------------------------------------------------------------
  /** La grande porte de fer entre ses deux tours. Neuf cases sur deux. */
  function porte_enies() {
    const tour = (s) => groupe(bloc(1.5, 5.6, 1.7, pierre(), s * 3.7, 0, 0), bloc(1.8, 0.26, 2, marbre(), s * 3.7, 5.5, 0), ...creneaux(3, 1.8, 5.76, 0.84, marbre()).map((q) => { q.position.x += s * 3.7; return q; }), ...[1.3, 2.7, 4.1].map((y) => fenetre(s * 3.7, y, 0.86, 0.26, 0.6)), bloc(1.7, 0.5, 1.9, granit(), s * 3.7, 0, 0));
    const battant = (s) => groupe(bloc(2.84, 4.7, 0.34, fer(), s * 1.45, 0, 0.1), ...repeter(4, (i) => bloc(2.7, 0.14, 0.1, granit(), s * 1.45, 0.5 + i * 1.2, 0.3)), ...repeter(10, (i) => boule(0.07, or(), s * (0.34 + (i % 5) * 0.55), 0.57 + Math.floor(i / 5) * 3.6, 0.36)), bloc(0.1, 0.9, 0.16, or(), s * 0.24, 1.7, 0.34)), signe = ecusson('porte', 1.7, null, '#e8e4d4'); signe.position.set(0, 2.5, 0.42);
    return groupe(tour(-1), tour(1), battant(-1), battant(1), bloc(6, 0.7, 1.2, pierre(), 0, 4.7, 0), bloc(6.3, 0.2, 1.4, marbre(), 0, 5.36, 0), ...creneaux(7, 6, 5.56, 0.5, marbre()), signe);
  }
  // --- le tribunal -----------------------------------------------------------------------------------------
  /** Le tribunal : des marches, six colonnes, un fronton. Neuf cases sur trois ; la porte au milieu. */
  function tribunal() {
    const signe = ecusson('fronton', 1, null, '#2c5890'); signe.position.set(0, 4.02, 1.46); const colonne = (x) => groupe(rond(0.2, 0.24, 2.5, marbre(), x, 0.42, 1.2, 12), bloc(0.62, 0.16, 0.62, marbre(), x, 0.32, 1.2), bloc(0.62, 0.18, 0.62, marbre(), x, 2.86, 1.2));
    return groupe(bloc(9, 0.16, 3.1, pierre(), 0, 0, 0), bloc(8.6, 0.18, 2.9, marbre(), 0, 0.16, 0), bloc(8.2, 2.9, 1.9, marbre(), 0, 0.3, -0.36), ...[-3.6, -2.3, -1.05, 1.05, 2.3, 3.6].map(colonne), bloc(8.7, 0.36, 2.9, marbre(), 0, 3.02, 0), poser(pignon(8.7, 2.9, 1.3, marbre()), 0, 3.38, 0), poser(tourner(pignon(3, 0.3, 1.2, bleu()), 0, 0, 0), 0, 3.4, 1.36), signe, bloc(1.1, 1.9, 0.1, boisSombre(), 0, 0.32, 0.6), bloc(0.08, 0.3, 0.12, or(), 0.12, 1.1, 0.66), ...[-3, -1.7, 1.7, 3].map((x) => fenetre(x, 1.3, 0.6, 0.4, 0.9)));
  }
  /** Une balance plus haute qu'un homme, et qui penche. */
  const balance_juge = () => groupe(rond(0.34, 0.42, 0.2, marbre(), 0, 0, 0, 14), rond(0.05, 0.08, 1.9, or(), 0, 0.2, 0, 9), boule(0.12, or(), 0, 2.16, 0), poser(tourner(bloc(1.5, 0.07, 0.07, or(), 0, 0, 0), 0, 0, -0.2), 0, 2, 0), ...[[-0.72, 1.14, 2.14], [0.72, 0.8, 1.84]].flatMap(([x, y, haut]) => [rond(0.3, 0.16, 0.09, or(), x, y, 0, 12), ...[-0.24, 0.24].map((d) => tube(`fil${x}${d}`, [[x, haut, 0], [x + d, y + 0.08, 0]], 0.014, or(), 4))]), bloc(0.2, 0.2, 0.2, granit(), 0.72, 0.88, 0));
  const encrier = () => groupe(bloc(0.62, 0.7, 0.44, planches(), 0, 0, 0), bloc(0.72, 0.07, 0.54, boisSombre(), 0, 0.7, 0), rond(0.1, 0.12, 0.16, sombre(), -0.14, 0.77, 0.04, 10), rond(0.1, 0.12, 0.16, couleur('#b8342c'), 0.16, 0.77, 0.04, 10), poser(tourner(rond(0.012, 0.04, 0.44, blanc(), 0, 0, 0, 5), 0.1, 0, 0.4), -0.12, 0.86, 0.04));
  /** Une page sauvee d'un incendie, posee contre une pierre. teinte : laquelle. */
  function page_ohara({ teinte = 0 } = {}) {
    const feuille = tableau('page7' + teinte, 24, 30, (c) => { c.fillStyle = '#e8d8ac'; c.fillRect(1, 2, 21, 26); c.fillStyle = '#8a6a3c'; [[1, 24, 3, 4], [4, 26, 4, 2], [18, 1, 4, 4], [20, 5, 2, 3], [15, 26, 7, 2]].forEach((q) => c.fillRect(...q)); c.fillStyle = '#3c2c1c'; [[1, 27, 5, 1], [20, 1, 2, 3]].forEach((q) => c.fillRect(...q)); c.fillStyle = '#5a4a6a'; if (teinte === 1) { c.fillRect(10, 12, 3, 12); c.fillRect(6, 6, 11, 7); } else for (let i = 0; i < 6; i++) c.fillRect(4, 7 + i * 3, teinte === 2 && i !== 2 ? 5 : 14 - i % 3 * 3, 1); }, 0.5);
    feuille.rotation.x = -0.5; feuille.position.set(0, 0.24, 0.1); return groupe(oeuf(0.2, granit(), [1.2, 0.8, 0.8], 0, 0.1, -0.1), feuille);
  }

  // --- la tour, et ce qu'on voit du toit ---------------------------------------------------------------------
  /** La tour de la Justice : une base large, un fut, un dome bleu. Neuf cases sur trois ; la porte au milieu. */
  function tour_justice() {
    const signe = ecusson('tour', 1.5, null, '#2c5890'); signe.position.set(0, 3.1, 1.5);
    return groupe(bloc(8.8, 2.3, 2.7, marbre(), 0, 0, 0), bloc(9, 0.24, 2.9, pierre(), 0, 2.3, 0), ...creneaux(9, 8.8, 2.54, 1.3, marbre()), bloc(5, 2.2, 2.5, marbre(), 0, 2.4, 0), bloc(5.3, 0.22, 2.7, pierre(), 0, 4.5, 0), rond(1.15, 1.25, 3.6, marbre(), 0, 4.7, 0, 20), rond(1.42, 1.3, 0.28, pierre(), 0, 8.2, 0, 20), rond(0.12, 1.2, 1.5, bleu(), 0, 8.46, 0, 18), rond(0.04, 0.06, 0.9, or(), 0, 9.9, 0, 6), bloc(2.4, 0.16, 0.8, pierre(), 0, 4.72, 1.5), ...repeter(5, (i) => bloc(0.08, 0.4, 0.08, marbre(), -1 + i * 0.5, 4.88, 1.84)), bloc(2.2, 0.08, 0.1, marbre(), 0, 5.26, 1.84),
      ...[-3.8, -3, -2.2, 2.2, 3, 3.8].map((x) => fenetre(x, 0.9, 1.36, 0.3, 0.8)), ...[-1.9, 1.9].map((x) => fenetre(x, 3, 1.26, 0.3, 0.8)), ...[5.9, 7.1].flatMap((y) => [-0.6, 0, 0.6].map((x) => fenetre(x, y, Math.sqrt(1.4 - x * x) + 0.02, 0.2, 0.5))), bloc(1.3, 1.8, 0.1, boisSombre(), 0, 0, 1.36), bloc(1.6, 0.16, 0.24, or(), 0, 1.8, 1.38), signe);
  }
  /** Le drapeau du monde. teinte 1 : ce qu'il en reste. */
  function drapeau_mondial({ teinte = 0 } = {}) {
    const mat = groupe(rond(0.05, 0.08, 4.6, teinte ? sombre() : blanc(), 0, 0, 0, 8), bloc(0.5, 0.2, 0.5, pierre(), 0, 0, 0), boule(0.11, teinte ? sombre() : or(), 0, 4.66, 0));
    if (teinte) return groupe(mat, poser(tourner(bloc(0.34, 0.3, 0.03, sombre(), 0, 0, 0), 0, 0, -0.3), 0.2, 4.1, 0), boule(0.06, lueur('#ff8a3c', 1.4), 0.32, 4.1, 0.02));
    const toile = DRAPEAUX3D.peint('drapeaumonde', 96, 64, (c) => { c.fillStyle = '#c4c0b6'; c.fillRect(0, 0, 96, 64); c.fillStyle = '#aca89e'; for (let x = 0; x < 96; x += 16) c.fillRect(x, 0, 3, 64); embleme(c, 48, 32, 3, '#2c5890'); }, { k: 0.8 }); toile.position.set(0.05, 2.8, 0);
    return groupe(mat, toile);
  }
  /** Le pont-levis, dresse. Trois cases. */
  const pont_leve = () => groupe(tourner(groupe(bloc(2.8, 3.2, 0.2, planches(), 0, 0, 0), ...[0.5, 1.6, 2.7].map((y) => bloc(2.9, 0.16, 0.28, fer(), 0, y, 0))), -0.12), ...[-1.3, 1.3].map((x) => A.chaine(A.pendre([x, 3, -0.3], [x, 3.7, -2.2], 0.2), fer(), 0.13)));
  /** Une longue-vue sur trois pieds, au bord du toit. */
  const garde_toit = () => groupe(...repeter(3, (i) => { const a = i / 3 * Math.PI * 2; return tube('pied' + i, [[0, 0.9, 0], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]], 0.03, boisSombre(), 5); }), poser(tourner(groupe(rond(0.09, 0.12, 0.6, or(), 0, -0.3, 0, 10), rond(0.12, 0.13, 0.12, fer(), 0, -0.36, 0, 10)), Math.PI / 2 + 0.2), 0, 1, 0));

  // --- le pont ----------------------------------------------------------------------------------------------
  /** Une chaine et des menottes en granit marin. */
  const chaine_granit = () => groupe(...repeter(7, (i) => poser(tourner(maille('maillon', () => boyau(B.arc(0, 0, 0.09, 0, 360, 10), 0.03, 6), granit()), i % 2 ? Math.PI / 2 : 0.3, 0, 0), -0.4 + i * 0.13, 0.08, 0)), ...[0.56, 0.78].map((x, i) => poser(tourner(maille('menotte', () => boyau(B.arc(0, 0, 0.15, 0, 360, 14), 0.05, 7), granit()), Math.PI / 2 - 0.3, 0, 0), x, 0.14 + i * 0.03, 0)));
  /** La porte de la Justice : deux battants plus hauts que les nuages. Huit cases sur deux. */
  function porte_justice() {
    const battant = (s) => groupe(bloc(3.8, 8.4, 0.7, fer(), s * 1.95, 0, 0), ...repeter(6, (i) => bloc(3.7, 0.2, 0.16, granit(), s * 1.95, 0.7 + i * 1.4, 0.4)), ...repeter(3, (i) => bloc(0.2, 8.2, 0.14, granit(), s * (0.6 + i * 1.35), 0.1, 0.38))), signe = ecusson('justice', 3.4, null, '#d8d4c4'); signe.position.set(0, 4.3, 0.6);
    const nuage = (x, y, k) => poser(AMAS3D.nuage([[-0.9, -0.04, 0.3], [-0.52, 0.02, 0.42], [0, 0.12, 0.54], [0.54, 0, 0.42], [0.94, -0.06, 0.28]].map(([a, b, r]) => [r * k, a * k, b * k, 0, 0.78])), x, y, 0.95);
    return groupe(battant(-1), battant(1), ...[-1, 1].map((s) => bloc(0.7, 9, 1.3, pierre(), s * 4.1, 0, 0)), signe, nuage(-2.8, 6.6, 1.2), nuage(2.4, 7.5, 1.4), nuage(3.2, 5.7, 0.9));
  }
  /** Un navire de guerre du Buster Call. Six cases sur deux. */
  const navire_buster = () => RADE3D.mouiller('navire_buster', { phase: 2 });

  // --- la greve ----------------------------------------------------------------------------------------------
  const LIVREE = { teinte: '#1d1a24', embleme: 'crane' };
  /** Le Thousand Sunny a quai, le meme que sur la mer. Huit cases sur trois. */
  function sunny_quai() {
    const { corps } = FLOTTE3D.miniature('sunny', LIVREE), g = groupe(corps); corps.position.y -= 0.02; g.scale.setScalar(1.22); const dehors = groupe(g); dehors.userData = { tourner: (t) => { g.rotation.x = Math.sin(t * 0.8) * 0.02; g.position.y = Math.sin(t * 1.1) * 0.05; } }; return groupe(dehors);
  }
  /** Le meme, sous une bache qui ne cache pas grand-chose. */
  function sunny_bache() {
    const toile = surface('toile', ['#8c8468', '#a89e80', '#c4ba9c', '#e0d8bc'], 249), pli = (x, h, r) => oeuf(r, toile, [1, h, 0.8], x, 0.5, 0);
    return groupe(oeuf(2.3, toile, [1.7, 0.72, 0.62], 0, 0.7, 0), oeuf(1.1, toile, [0.9, 1.1, 0.9], 3.3, 1.2, 0), pli(-2.6, 1.5, 1.3), rond(0.12, 1.5, 3.4, toile, 0.3, 1.2, 0, 12), ...repeter(5, (i) => tube('corde7' + i, [[-3 + i * 1.6, 0.1, 1.6], [-3 + i * 1.6, 1.7, 1.15], [-3 + i * 1.6, 2.2, 0]], 0.04, planches(), 5)), ...repeter(5, (i) => rond(0.06, 0.08, 0.3, boisSombre(), -3 + i * 1.6, 0, 1.64, 6)));
  }

  return { porte_enies, tribunal, balance_juge, encrier, page_ohara, tour_justice, drapeau_mondial, pont_leve, garde_toit, chaine_granit, porte_justice, navire_buster, sunny_quai, sunny_bache };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
