// Le Baratie, d'apres le navire du manga : une coque ovale de brique, des etages vert d'eau, des rambardes en croisillons, deux mats a voiles rayees, une tete de poisson blanche aux grosses levres. Globale BARATIE3D.
var BARATIE3D = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D, DRAPEAUX3D) {
  'use strict';

  const { bloc, groupe, couleur, materiau } = K, { maille, rond, boule, poser, enveloppe, corde } = B, { surface } = LOGIS, { tourner, en, tube, croisee, pendre } = A, { oeuf, decoupe } = DECOUPE3D, { tableau } = MOBILIER;

  // --- couleurs -----------------------------------------------------------------------------------
  const menthe = () => surface('planche', ['#5f9f80', '#84c2a0', '#a2dabb', '#c8f2da'], 101), brique = () => surface('brique', ['#7a3424', '#a04a34', '#c06448', '#da8a6a'], 102), tuile = () => surface('tuiles', ['#86382a', '#ac4e38', '#c8684a', '#e29272'], 103);
  const PONT = ['#8a7048', '#b0966a', '#cfb888', '#e6d6aa'], pont = () => surface('planche', PONT, 104), flanc = () => surface('douves', PONT, 105), terre = () => couleur('#c25c3e'), brun = () => couleur('#4c3224'), blanc = () => couleur('#f4f0e6'), ocre = () => couleur('#dba236'), rouge = () => couleur('#b8342a'), nuit = () => couleur('#1c1a20');

  // --- des formes ovales ---------------------------------------------------------------------------
  const TOURS = 96;
  /** Un point du bord d'un ovale de demi-axes rx et rz. n : 2 pour une ellipse, plus pour un ovale aux flancs droits. a : 0 a 1, en partant de l'est vers nous. */
  function bord(a, rx, rz, n) { const c = Math.cos(a * Math.PI * 2), s = Math.sin(a * Math.PI * 2), k = 2 / n; return [Math.sign(c) * Math.abs(c) ** k * rx, Math.sign(s) * Math.abs(s) ** k * rz]; }
  /** Un mur qui suit l'ovale, de y0 a y1. trou : [x0, x1], ouvert devant nous. bas : ce que le pied garde de la largeur. */
  const mur = (cle, [rx, rz, n], y0, y1, m, { trou = null, bas = 1 } = {}) => maille(['ovale', cle, rx, rz, n, y0, y1, bas].join('_'), () => {
    const pos = [], uv = [], idx = []; let long = 0, avant = null;
    for (let i = 0; i <= TOURS; i++) { const [x, z] = bord(i / TOURS, rx, rz, n); if (avant) long += Math.hypot(x - avant[0], z - avant[1]); avant = [x, z]; pos.push(x * bas, y0, z * bas, x, y1, z); uv.push(long, y0, long, y1); }
    for (let i = 0; i < TOURS; i++) { const k = i * 2, x = (pos[k * 3 + 3] + pos[k * 3 + 9]) / 2; if (trou && pos[k * 3 + 5] > 0 && x > trou[0] && x < trou[1]) continue; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } return enveloppe(pos, null, uv, idx);
  }, m);
  /** Un plancher ovale, ou une couronne si `dedans` dit ou elle s'arrete. */
  const plancher = (cle, [rx, rz, n], y, m, dedans = 0) => maille(['plancher', cle, rx, rz, n, y, dedans].join('_'), () => {
    const pos = [], uv = [], idx = []; for (let i = 0; i <= TOURS; i++) { const [x, z] = bord(i / TOURS, rx, rz, n), kx = dedans ? (rx - dedans) / rx : 0, kz = dedans ? (rz - dedans) / rz : 0; pos.push(x, y, z, x * kx, y, z * kz); uv.push(x, z, x * kx, z * kz); }
    for (let i = 0; i < TOURS; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } return enveloppe(pos, null, uv, idx);
  }, m);
  /** Une dalle : son tour et son dessus. */
  const dalle = (cle, forme, y0, y1, m, dessus = m, plus) => [mur(cle, forme, y0, y1, m, plus), plancher(cle, forme, y1, dessus)];
  /** Une rambarde de bois sombre, en croisillons. */
  const HAUT_RAMBARDE = 0.44, grille = () => materiau('croisillons', () => new T.MeshLambertMaterial({ side: T.DoubleSide, alphaTest: 0.5, map: X.texture('croisillons', () => X.sprite(32, 32, (c) => {
    c.fillStyle = '#3a261c'; for (let i = 0; i < 32; i++) { const y = 5 + i * 0.7; c.fillRect(i, Math.round(y), 1, 4); c.fillRect(31 - i, Math.round(y), 1, 4); } c.fillStyle = '#54382a'; c.fillRect(0, 0, 32, 6); c.fillRect(0, 27, 32, 5); c.fillRect(0, 0, 4, 32); c.fillStyle = '#74503a'; c.fillRect(0, 0, 32, 2); c.fillRect(0, 27, 32, 1);
  })) }));
  function rambarde([rx, rz, n], y, trou = null) {
    return maille(['rambarde', rx, rz, n, y].join('_'), () => {
      const pos = [], uv = [], idx = []; let long = 0, avant = null; for (let i = 0; i <= TOURS; i++) { const [x, z] = bord(i / TOURS, rx, rz, n); if (avant) long += Math.hypot(x - avant[0], z - avant[1]); avant = [x, z]; pos.push(x, y, z, x, y + HAUT_RAMBARDE, z); uv.push(long * 1.9, 0, long * 1.9, 1); }
      for (let i = 0; i < TOURS; i++) { const k = i * 2, x = (pos[k * 3] + pos[k * 3 + 6]) / 2; if (trou && pos[k * 3 + 2] > 0 && x > trou[0] && x < trou[1]) continue; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } return enveloppe(pos, null, uv, idx);
    }, grille());
  }
  /** Pose q contre un mur ovale, devant nous, a l'abscisse x : il en suit la courbe. */
  function contre([rx, rz, n], x, y, q) { const f = (u) => rz * Math.max(0, 1 - Math.min(1, Math.abs(u) / rx) ** n) ** (1 / n), pente = (f(x + 0.05) - f(x - 0.05)) / 0.1, g = groupe(q); g.position.set(x, y, f(x) + 0.03); g.rotation.y = -Math.atan(pente); return g; }
  const vitrail = (l, h, graine = 0) => croisee(l, h, 0, 0, 0, { forme: 'ogive', cadre: 'or', sorte: 'losanges', graine, rideau: false }), hublot = () => croisee(0.3, 0.3, 0, 0, 0, { forme: 'ronde', cadre: 'or', appui: false });
  /** Des mots peints, bien nets : deux fois plus de pixels que les murs. */
  const mots = (cle, l, h, dessin) => { const q = tableau(cle, l * 64, h * 64, dessin); q.scale.setScalar(0.5); return q; };

  // --- le navire -------------------------------------------------------------------------------------
  const RDC = [5.55, 1.72, 2.6], BALCON = [5.9, 1.96, 2.6], ETAGE = [3.85, 1.3, 5], TERRASSE = [4.1, 1.46, 5], RECUL = -0.22; // RECUL : l'etage est un peu en arriere
  const SOCLE = 0.42, TOIT1 = 2.02, TOIT2 = 3.72;

  /** La grande porte : une arche ocre, deux battants, deux montants, une marche. */
  function entree() {
    const arc = (l, h) => [[-l, 0], [l, 0], [l, h - l], ...Array.from({ length: 9 }, (_, i) => { const a = i / 10 * Math.PI + 0.157; return [Math.cos(a) * l, h - l + Math.sin(a) * l]; }), [-l, h - l]], bois = surface('douves', ['#6e3a22', '#8e5030', '#ae6c44', '#c98e62'], 106);
    return groupe(poser(decoupe('baratiearche', arc(0.8, 1.82), 0.3, ocre()), 0, 0, 0.1), poser(decoupe('baratiebattants', arc(0.6, 1.58), 0.06, bois), 0, 0, 0.25), bloc(0.04, 1.5, 0.03, brun(), 0, 0, 0.28), ...[-1, 1].flatMap((s) => [bloc(0.2, 1.22, 0.24, ocre(), s * 0.98, 0, 0.16), rond(0.15, 0.15, 0.07, terre(), s * 0.98, 1.22, 0.16, 10), croisee(0.2, 0.36, s * 0.28, 0.86, 0.26, { forme: 'arche', cadre: 'or', sorte: 'losanges', appui: false }), boule(0.045, ocre(), s * 0.09, 0.66, 0.31)]), bloc(1.7, 0.07, 0.36, terre(), 0, 0, 0.42));
  }
  /** La maisonnette du haut : un pignon vert d'eau, RESTAURANT ecrit dessous le feston, un toit de tuiles, blanc dessus, et trois planches neuves la ou un boulet est passe. */
  function maisonnette() {
    const P = 1.9, z = P / 2, PENTE = Math.atan2(0.62, 1.16), t = tuile(), planche = (x, k, a) => poser(groupe(tourner(bloc(1.15, 0.05, 0.2, couleur('#c89a5c')), 0, a, 0)), x, 1.79 + k * 0.03, k * 0.26 - 0.1);
    const corps = decoupe('baratiepignon', [[-1.5, 0], [1.5, 0], [1.5, 0.42], [0.9, 1.6], [-0.9, 1.6], [-1.5, 0.42]], P, menthe()), feston = Array.from({ length: 8 }, (_, i) => rond(0.115, 0.115, 0.05, i % 2 ? blanc() : ocre(), -0.8 + i * 0.229, 0, 0, 12)).map((q) => tourner(groupe(q), Math.PI / 2)).map((q) => poser(q, 0, 1.47, z));
    return groupe(corps, ...[-1, 1].map((s) => poser(groupe(tourner(bloc(0.13, 1.5, P + 0.3, t, 0, -0.75), 0, 0, s * PENTE)), s * 1.27, 1.02, 0)), bloc(2.02, 0.13, P + 0.36, blanc(), 0, 1.6), bloc(1.86, 0.1, 0.07, blanc(), 0, 1.5, z + 0.02), ...feston, planche(-0.42, 0, 0.3), planche(-0.3, 1, -0.22), planche(-0.46, 2, 0.12),
      poser(mots('baratierestaurant', 1.75, 0.28, (c, L, H) => { c.fillStyle = '#7fc09c'; c.fillRect(0, 0, 112, 18); c.fillStyle = '#2a2420'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RESTAURANT', 56, 10, 108); }), 0, 1.06, z + 0.02),
      poser(decoupe('baratiepetite', [[-0.2, 0], [0.2, 0], [0.2, 0.5], [0.1, 0.66], [-0.1, 0.66], [-0.2, 0.5]], 0.06, rouge()), 0, 0.06, z + 0.02), bloc(0.52, 0.05, 0.1, ocre(), 0, 0.72, z + 0.03), ...[-0.78, 0.78].map((x, i) => croisee(0.3, 0.46, x, 0.4, z + 0.01, { forme: 'ogive', cadre: 'or', sorte: 'losanges', graine: i, rideau: false })),
      bloc(0.44, 0.62, 0.44, brique(), 0.52, 1.7, -0.42), bloc(0.56, 0.1, 0.56, terre(), 0.52, 2.32, -0.42), bloc(0.3, 0.06, 0.3, nuit(), 0.52, 2.4, -0.42));
  }

  // --- le greement -----------------------------------------------------------------------------------
  const rayures = () => X.texture('voilebaratie', () => X.sprite(32, 32, (c) => { const d = X.des(7); c.fillStyle = '#eba93c'; c.fillRect(0, 0, 16, 32); c.fillStyle = '#fbf0d2'; c.fillRect(16, 0, 16, 32); for (let k = 0; k < 60; k++) { const x = Math.floor(d() * 32); c.fillStyle = x < 16 ? ['#d8922c', '#f6c060'][k % 2] : ['#ecdcb4', '#fffaea'][k % 2]; c.fillRect(x, Math.floor(d() * 32), 1, 2 + Math.floor(d() * 5)); } c.fillStyle = '#b87820'; c.fillRect(0, 0, 1, 32); c.fillRect(16, 0, 1, 32); }));
  /** La toile laisse passer un peu de jour : meme a l'ombre, ses raies restent vives. */
  const rayee = () => materiau('voilebaratie', () => new T.MeshLambertMaterial({ side: T.DoubleSide, map: rayures(), emissive: '#ffffff', emissiveMap: rayures(), emissiveIntensity: 0.3 }));
  /** Une voile carree, gonflee vers nous. bas et haut : [demi-largeur, hauteur]. */
  const voile = ([lb, yb], [lh, yh], ventre) => maille(['voilebaratie', lb, yb, lh, yh, ventre].join('_'), () => {
    const NU = 20, NV = 12, pos = [], uv = [], idx = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, l = lb + (lh - lb) * v, creux = Math.sin(Math.PI * u) ** 0.7 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) ** 0.7; pos.push((u * 2 - 1) * l, yb + (yh - yb) * v + (1 - v) * 0.22 * Math.sin(Math.PI * u), creux * ventre); uv.push(u * 5, v * (yh - yb)); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } return enveloppe(pos, null, uv, idx);
  }, rayee());
  const vergue = (l, y) => poser(tourner(groupe(rond(0.055, 0.055, l * 2 + 0.3, brun(), 0, -l - 0.15, 0, 8)), 0, 0, Math.PI / 2), 0, y, 0.04), hune = (r, y) => groupe(rond(r, r * 0.8, 0.12, rouge(), 0, y, 0, 14), rond(r * 1.04, r * 1.04, 0.06, blanc(), 0, y + 0.12, 0, 14), rond(r, r, 0.08, rouge(), 0, y + 0.18, 0, 14));
  const CAP = 0.62; // les voiles regardent la proue, un peu vers nous
  function mat(x, h) {
    const fut = groupe(rond(0.17, 0.22, 1.1, couleur('#8a4a34')), rond(0.24, 0.24, 0.1, blanc(), 0, 1.1), rond(0.1, 0.16, h - 1.1, couleur('#93c4a6'), 0, 1.1), hune(0.3, h * 0.6), hune(0.24, h * 0.93), boule(0.09, ocre(), 0, h + 0.02, 0));
    const drap = DRAPEAUX3D.peint('baratiebt', 26, 18, (c) => { c.fillStyle = '#c23a2c'; c.fillRect(0, 0, 26, 18); c.fillStyle = '#e0604c'; c.fillRect(0, 0, 26, 2); c.fillStyle = '#fbf2dc'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BT', 13, 10); }); drap.position.set(0.05, h * 0.93 + 0.3, 0);
    const toiles = groupe(voile([1.72, 0.95], [1.56, h * 0.56], 0.62), vergue(1.62, h * 0.56 + 0.03), voile([1.44, h * 0.66], [1.18, h * 0.9], 0.5), vergue(1.24, h * 0.9 + 0.03)); toiles.position.z = 0.14;
    const q = groupe(fut, poser(groupe(toiles), 0, 0, 0, CAP), drap); q.position.set(x, TOIT1, -0.5); return q;
  }
  /** Un cordage et ses fanions rouges et blancs, du mat a la poupe. */
  function fanions(a, b) { const l = pendre(a, b, 0.1, 10); return groupe(tube('baratiefanions', l, 0.018, corde(), 4), ...l.slice(1, -1).map((p, i) => { const q = decoupe('fanionbaratie', [[-0.11, 0], [0.11, 0], [0, -0.26]], 0.02, i % 2 ? rouge() : blanc()); return poser(q, p[0], p[1], p[2]); })); }

  /** Le restaurant, vu de son flanc : la proue est a l'est. l, p : sa place au sol ; porte : la case de sa porte. */
  function baratie({ l = 12, porte = 6 } = {}) {
    const x = porte - l / 2 + 0.5, trou = [x - 0.98, x + 0.98], g = groupe(
      mur('coque', [5.85, 1.92, 2.6], -0.9, SOCLE, brique(), { trou, bas: 0.96 }), mur('entree', [5.55, 1.72, 2.6], -0.9, SOCLE, brique()), ...dalle('balcon', BALCON, SOCLE, SOCLE + 0.08, terre(), pont(), { trou }), rambarde([BALCON[0] - 0.04, BALCON[1] - 0.04, 2.6], SOCLE + 0.08, trou),
      mur('rdc', RDC, SOCLE, TOIT1 - 0.12, menthe()), mur('rdcblanc', [RDC[0] + 0.03, RDC[1] + 0.03, 2.6], TOIT1 - 0.24, TOIT1 - 0.1, blanc()), ...dalle('toit1', BALCON, TOIT1 - 0.1, TOIT1, brun(), pont()), rambarde([BALCON[0] - 0.06, BALCON[1] - 0.06, 2.6], TOIT1),
      ...[-4.7, -3.6, -2.5, -1.5, 2.6, 3.7, 4.75].map((a, i) => contre(RDC, a, 0.98, vitrail(0.4, 0.62, i))), contre(RDC, 1.75, 1.2, hublot()), contre(RDC, x, 0, entree()));
    const haut = groupe(mur('etage', ETAGE, TOIT1, TOIT2 - 0.1, menthe()), mur('bandeau', [ETAGE[0] + 0.04, ETAGE[1] + 0.04, 5], TOIT2 - 0.62, TOIT2 - 0.1, blanc()), ...dalle('toit2', TERRASSE, TOIT2 - 0.1, TOIT2, brun(), pont()), rambarde([TERRASSE[0] - 0.05, TERRASSE[1] - 0.05, 5], TOIT2),
      ...[-2.9, -1.75, -0.6, 0.6, 1.75, 2.9].map((a, i) => contre(ETAGE, a, TOIT1 + 0.52, vitrail(0.34, 0.5, i))),
      poser(mots('baratiebandeau', 3.5, 0.5, (c) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, 224, 32); c.fillStyle = '#1c1a20'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BARATIE', 112, 17, 150); [16, 208].forEach((u) => { c.beginPath(); c.arc(u, 16, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(u, 16, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#1c1a20'; c.fillRect(u - 1, 8, 3, 16); c.fillRect(u - 7, 13, 14, 3); c.beginPath(); c.arc(u, 13, 4, 0, Math.PI * 2); c.fill(); }); }), 0, TOIT2 - 0.61, ETAGE[1] + 0.06), poser(maisonnette(), 0, TOIT2, -0.18)); haut.position.z = RECUL;
    g.add(haut, mat(-4.35, 4.9), mat(4.35, 4.6), fanions([-4.35, TOIT1 + 4.2, -0.5], [-5.7, TOIT1 + 0.5, 0.3])); g.userData.fumee = [0.52, TOIT2 + 2.5, RECUL - 0.6]; return g;
  }

  // --- la proue et la poupe ------------------------------------------------------------------------------
  /** L'oeil rond, plat sur la joue : un cercle noir, le blanc, la pupille. */
  const oeil = () => groupe(...[[0.36, nuit(), 0], [0.31, blanc(), 0.03], [0.17, nuit(), 0.06], [0.05, blanc(), 0.09]].map(([r, m, z], i) => { const q = tourner(rond(r, r, 0.05, m, 0, 0, 0, 22), Math.PI / 2); return groupe(en(q, i === 3 ? -0.06 : 0, i === 3 ? 0.07 : 0, z)); }));
  const CRANE = { r: 1.62, o: [0, 0.34, -0.1] };
  /** Sur la joue, a plat : u dit de combien vers l'avant, v de combien vers le haut. */
  function jouer(cote, u, v, q) { const n = new T.Vector3(cote, v, u).normalize(), g = groupe(q); g.position.set(...n.clone().multiplyScalar(CRANE.r - 0.03).toArray().map((k, i) => k + CRANE.o[i])); g.rotation.order = 'YXZ'; g.rotation.set(-Math.asin(n.y), Math.atan2(n.x, n.z), 0); return g; }
  /** La tete : ronde et blanche, la gueule grande ouverte entre deux grosses levres orange, trois canons au fond. Cinq cases sur quatre. */
  function tete_poisson() {
    const orange = couleur('#e2692a'), clair = couleur('#f08a48'), LEVRE = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * Math.PI * 2 + 0.02, s = Math.sin(a), haut = s > 0; return [Math.cos(a) * 1.34, 0.1 + s * (haut ? 1.12 : 1), 0.98 + Math.abs(s) ** 0.8 * (haut ? 0.44 : 0.62)]; }), GROS = LEVRE.map((_, i) => 0.24 + Math.abs(Math.sin(i / 48 * Math.PI * 2)) * 0.1);
    const canon = (x, y) => poser(tourner(groupe(rond(0.19, 0.19, 0.5, couleur('#6a6870'), 0, 0, 0, 14), rond(0.23, 0.23, 0.08, couleur('#83808a'), 0, 0.44, 0, 14), rond(0.12, 0.12, 0.02, nuit(), 0, 0.52, 0, 12)), Math.PI / 2), x, y, 1.3);
    const tete = groupe(oeuf(CRANE.r, blanc(), [1, 1, 1], ...CRANE.o), oeuf(1.2, couleur('#a8a4a2'), [1.04, 0.92, 0.56], 0, 0.1, 1.06), oeuf(1.1, nuit(), [1.06, 0.92, 0.74], 0, 0.1, 1.06), canon(-0.46, -0.14), canon(0.46, -0.14), canon(0, 0.36),
      tube('levrebaratie', LEVRE, GROS, orange, 14), tube('refletbaratie', LEVRE.slice(5, 20).map(([a, b, c]) => [a * 1.04, b + 0.2, c + 0.16]), 0.06, clair, 8), jouer(1, 0.42, 0.5, oeil()), jouer(-1, 0.42, 0.5, oeil()), tourner(groupe(rond(1.56, 1.56, 0.22, ocre(), 0, -0.86, -0.34, 40)), Math.PI / 2), tourner(groupe(rond(1.44, 1.44, 0.9, brique(), 0, -1.72, -0.34, 40)), Math.PI / 2));
    const cou = groupe(tete); tete.rotation.y = Math.PI / 2 - 0.86; tete.position.set(0.42, 0.98, 0.3); cou.userData = { tourner: (t) => { cou.position.y = Math.sin(t * 0.7) * 0.03; cou.rotation.z = Math.sin(t * 0.5) * 0.012; } };
    const COL = [1.1, 1.62, 3], col = groupe(mur('col', COL, -0.9, 1.5, brique()), plancher('col', COL, 1.5, pont()), rambarde([COL[0] - 0.04, COL[1] - 0.04, 3], 1.5)); col.position.set(-1.35, 0, -0.35); return groupe(cou, col);
  }
  /** La poupe : un bloc de brique, et le grand gouvernail de bois entre ses montants jaunes. Trois cases sur deux. */
  function poupe_baratie() {
    const bois = surface('douves', ['#5c3222', '#7a4630', '#9a6044', '#b88060'], 107), g = groupe(mur('poupe', [1.05, 0.95, 3], -0.9, 1.05, brique()), plancher('poupe', [1.05, 0.95, 3], 1.05, pont()), rambarde([1.01, 0.91, 3], 1.05)); g.position.x = 0.7;
    const barre = groupe(...[-0.2, -1.5].map((x) => bloc(0.18, 2.3, 0.3, ocre(), x, -0.8, 0)), bloc(1.14, 1.9, 0.2, bois, -0.85, -0.7, 0), ...[-0.1, 0.8].flatMap((y) => [bloc(1.3, 0.12, 0.26, nuit(), -0.85, y, 0), ...[-1.3, -0.4].map((x) => boule(0.05, ocre(), x, y + 0.06, 0.14))]), bloc(1.6, 0.16, 0.36, terre(), -0.85, 1.42, 0)); barre.userData = { tourner: (t) => { barre.rotation.y = Math.sin(t * 0.6) * 0.1; } };
    return groupe(g, poser(groupe(barre), -0.05, 0, 0.1, -0.35));
  }

  // --- les ailerons ----------------------------------------------------------------------------------------
  // Des planches claires, un bord de terre cuite, un flanc de douves. dx, dz : ou est le milieu de l'ovale, depuis le pied du modele, pose sur sa premiere rangee.
  const AILERONS = [{ forme: [11.6, 6.95, 3], dx: 0, dz: 6.1 }, { forme: [8.75, 4.35, 3], dx: 0, dz: 3 }, { forme: [5.15, 3.65, 3], dx: 0, dz: 2.5 }], LISERE = 0.34;
  /** Le tour du pont. Ses planches restent un cheveu SOUS les cases du sol : au-dessus, elles cacheraient les cases en feu et les marques des combats. teinte : 0 autour du restaurant, 1 l'aileron de l'ouest, 2 celui du milieu. */
  function ailerons_baratie({ teinte = 0 } = {}) {
    const { forme: [rx, rz, n], dx, dz } = AILERONS[teinte % AILERONS.length], dehors = [rx + LISERE, rz + LISERE, n], nom = 'aileron' + teinte;
    const g = groupe(plancher(nom, [rx, rz, n], -0.006, pont()), plancher(nom + 'bord', dehors, 0.07, terre(), LISERE), mur(nom + 'dedans', [rx, rz, n], 0, 0.07, terre()), mur(nom + 'haut', dehors, -0.12, 0.07, terre()), mur(nom + 'flanc', [rx + LISERE - 0.05, rz + LISERE - 0.05, n], -0.95, -0.12, flanc())); g.position.set(dx, 0, dz); return groupe(g);
  }
  return { baratie, tete_poisson, poupe_baratie, ailerons_baratie };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D, DRAPEAUX3D);
