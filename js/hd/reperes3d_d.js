// Les reperes du bout de la Mer Haute, de la Necropole des Quilles a la Derniere Balise. Modeles originaux, pied en (0, 0, 0), face vers +z.
var REPERES_BOUT = (function (T, X, K, BATI, A) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, maille, fer, laiton, pierre, corde } = BATI, { tourner, en, tube, tour, pignon, roche, lampeA, couche } = A, TOUR = Math.PI * 2;
  const etire = (q, x, y, z) => { q.scale.set(x, y, z); return q; }, taille = (q, s) => { q.scale.setScalar(s); return q; };
  const teint = (cle, c, plus = {}) => K.materiau('bt' + cle, () => new T.MeshLambertMaterial({ color: c, flatShading: true, ...plus }));
  const gris = () => K.matiere('boisgris', () => X.bordage(['#6a6258', '#8a8174', '#aaa091', '#c8bfae'], 5));
  const craie = () => K.matiere('blanccraie', () => X.MOTIFS.roche(['#b4bdc0', '#d3d8d5', '#ecede6', '#fcfcf6'], 71), { flatShading: true }), basalte = () => roche('basalte', ['#1c1519', '#2f252a', '#463940', '#64545a'], 43);
  /** Cone a facettes, creux dessous. */
  const pic = (r, h, m, n = 6) => maille(`pic${r},${h},${n}`, () => new T.ConeGeometry(r, h, n).translate(0, h / 2, 0), m);

  // --- Necropole des Quilles ----------------------------------------------------------------------------------------------
  const PEINTURES = ['#8f5348', '#4a7280', '#b18f45', '#64804f', '#7f6288'];
  /** Une quille plantee debout, avec ce qui reste de ses cotes et une petite offrande au pied. */
  function quilleDressee({ sorte = 0 }) {
    const k = sorte % 5, g = gris(), s = boisSombre(), h = 2.5 + (k * 2 % 5) * 0.16, c = couleur(PEINTURES[k]), d = X.des(k * 13 + 7), q = groupe(tube('quilledebout' + k, [[0, -0.1, 0], [0.02, h * 0.3, 0.02], [0.04, h * 0.62, 0], [-0.1, h * 0.88, 0], [-0.42, h, 0]], [0.15, 0.14, 0.12, 0.1, 0.07], s, 7));
    for (let i = 0; i < 6; i++) { const y = 0.5 + i * (h - 1) / 6, e = 0.62 * Math.sin((i + 1.6) / 7.6 * Math.PI); [-1, 1].forEach((c2) => { if (c2 > 0 && (i + k) % 4 === 3) return; q.add(tube(`membrure${k},${i},${c2}`, [[0.03, y, 0], [c2 * e * 0.62, y + 0.05, 0.05], [c2 * e, y + 0.12, 0.3]], [0.055, 0.05, 0.035], g, 5)); }); }
    for (let i = 0; i < 3; i++) q.add(tourner(bloc(0.05, 0.9 + d() * 0.5, 0.17, i === 1 ? c : g, -0.42 + i * 0.05, 0.6 + i * 0.12, 0.12 + i * 0.09), 0, 0.5, 0.06));
    q.add(tourner(bloc(0.52, 0.2, 0.05, couleur('#efe4c8'), 0.02, 0.86, 0.17), 0, 0, 0.04), bloc(0.32, 0.035, 0.02, c, 0, 0.98, 0.2), bloc(0.24, 0.035, 0.02, c, -0.03, 0.91, 0.2), bloc(0.03, 0.42, 0.03, s, -0.42, h - 0.04), bloc(0.3, 0.18, 0.02, c, -0.58, h + 0.18)); for (let i = 0; i < 6; i++) { const a = i / 6 * TOUR; q.add(etire(boule(0.13, pierre(), Math.cos(a) * 0.32, 0.03, Math.sin(a) * 0.3), 1, 0.7, 1)); }
    if (k % 2) q.add(rond(0.05, 0.05, 0.13, couleur('#f4ecd6'), 0.28, 0.03, 0.38, 7), boule(0.035, lueur('#ffc45c', 2.4), 0.28, 0.21, 0.38)); else [[-0.24, '#f0ead8'], [-0.12, '#d98a9a'], [-0.32, '#e8c45a']].forEach(([x, t], i) => q.add(bloc(0.02, 0.16, 0.02, couleur('#5a7a4a'), x, 0.02, 0.4), boule(0.05, couleur(t), x, 0.2 + i * 0.01, 0.4))); return q;
  }
  /** Coque retournee sur ses murs : on y entre comme dans une chapelle. */
  function grandeQuille() {
    const g = gris(), s = boisSombre(), toit = BATI.coque(4.3, 2.2, 1.6, 3), or = lueur('#ffcf7c', 1.7), q = groupe(bloc(3.3, 0.86, 1.36, g), bloc(3.5, 0.14, 1.5, pierre()), toit); toit.position.y = 0.72; [-1.6, -0.62, 0.62, 1.6].forEach((x) => q.add(bloc(0.15, 0.92, 0.15, s, x, 0, 0.72))); q.add(bloc(0.92, 0.98, 0.09, s, 0, 0.02, 0.7), bloc(0.7, 0.86, 0.1, or, 0, 0.02, 0.72), bloc(0.05, 0.86, 0.12, s, 0, 0.02, 0.73), couche(rond(0.35, 0.35, 0.1, or, 0, 0, 0, 14), 0, 0.88, 0.67));
    [-1.12, 1.12].forEach((x) => q.add(couche(rond(0.2, 0.2, 0.06, laiton(), 0, 0, 0, 14), x, 0.5, 0.69), couche(rond(0.14, 0.14, 0.08, or, 0, 0, 0, 14), x, 0.5, 0.69))); const bouee = groupe(couche(tube('bouee', BATI.arc(0, 0, 0.24, 0, 360, 16), 0.075, couleur('#e9e2d2'), 7), 0, 0, 0)); bouee.children[0].rotation.x = 0; [45, 135, 225, 315].forEach((a) => { const r = a / 180 * Math.PI; bouee.add(boule(0.092, couleur('#b0564a'), Math.cos(r) * 0.24, Math.sin(r) * 0.24, 0)); }); q.add(en(bouee, 0, 1.52, 0.98));
    [[-0.78, 0.13], [-0.68, 0.2], [0.72, 0.16], [0.84, 0.1]].forEach(([x, h]) => q.add(rond(0.05, 0.05, h, couleur('#f4ecd6'), x, 0, 1, 7), boule(0.035, lueur('#ffc45c', 2.4), x, h + 0.05, 1))); q.add(bloc(0.9, 0.06, 0.24, g, 1.5, 0.24, 1), bloc(0.07, 0.24, 0.2, s, 1.16, 0, 1), bloc(0.07, 0.24, 0.2, s, 1.84, 0, 1), lampeA(0, 0.8, 1.2, '#ffc46a', 9)); return q;
  }

  /** Planche de poupe plantee en stele. lignes : un baton blanc par traversee ; 0 : le nom a ete gratte. */
  function plancheNom({ lignes = 0, teinte = '#ffd98a' }) {
    const s = boisSombre(), fond = teint('poupe', '#2f4a52'), blanc = couleur('#fbf4e0'), or = lueur(teinte, 1.9), l = 1.16, traits = Array.from({ length: lignes }, (_, i) => bloc(0.085, 0.42, 0.03, blanc, (i - (lignes - 1) / 2) * 0.18, 0.66, 0.1)), q = groupe(bloc(0.12, 0.6, 0.12, s, -0.44), bloc(0.12, 0.6, 0.12, s, 0.44), bloc(l, 0.68, 0.14, fond, 0, 0.5), etire(couche(rond(0.5, 0.5, 0.14, fond, 0, 0, 0, 18), 0, 1.18, -0.07), 1.16, 1, 0.5), bloc(l + 0.08, 0.07, 0.18, laiton(), 0, 0.47), bloc(l + 0.08, 0.06, 0.18, laiton(), 0, 1.16), ...traits);
    if (!lignes) [[-0.2, 0.3], [0.02, -0.4], [0.2, 0.2], [0.1, 0.5]].forEach(([x, a], i) => q.add(tourner(bloc(0.3, 0.028, 0.02, couleur('#8fa0a0'), x, 0.72 + i * 0.07, 0.08), 0, 0, a))); [[-0.36, 0.2], [0.4, 0.22]].forEach(([x, z]) => q.add(etire(boule(0.13, pierre(), x, 0.03, z), 1, 0.7, 1)));
    traits.forEach((t) => { t.castShadow = false; }); q.userData = { allumer: (oui) => traits.forEach((t) => { t.material = oui ? or : blanc; }) }; return q;
  }

  // --- Plateau du Grand Vent ------------------------------------------------------------------------------------------------
  const AILES = ['#c2593f', '#3f7fae', '#dca53a'];
  /** Moulin penche. Le deuxieme tourne a l'envers. */
  function moulin({ teinte = 0 }) {
    const k = teinte % 3, s = boisSombre(), t = couleur(AILES[k]), corps = groupe(tour('fut', [[0.8, 0], [0.74, 0.5], [0.6, 1.5], [0.52, 2.2]], roche('crepimoulin', ['#c9b48e', '#dfcda8', '#f0e3c4', '#fbf4e0'], 33), 14), tour('soubassement', [[0.86, -0.05], [0.88, 0.2], [0.8, 0.34]], pierre(), 14), tour('chapeau', [[0.64, 0], [0.62, 0.1], [0.4, 0.52], [0.001, 0.74]], t, 14), bloc(0.42, 0.8, 0.12, s, 0, 0, 0.72), bloc(0.34, 0.72, 0.14, bois(), 0, 0, 0.73), couche(rond(0.13, 0.13, 0.08, lueur('#ffd891', 1.3), 0, 0, 0, 12), 0, 1.28, 0.58), couche(rond(0.09, 0.09, 0.5, s, 0, 0, 0, 8), 0, 2.18, 0.42));
    corps.children[2].position.y = 2.16; const ailes = groupe(couche(rond(0.13, 0.13, 0.12, laiton(), 0, 0, 0, 10), 0, 0, -0.04)); for (let i = 0; i < 4; i++) { const bras = groupe(bloc(0.07, 1.6, 0.05, s, 0, 0.06), bloc(0.035, 1.24, 0.035, bois(), 0.36, 0.38)); for (let j = 0; j < 6; j++) bras.add(bloc(0.36, 0.03, 0.03, bois(), 0.18, 0.4 + j * 0.23)); bras.add(bloc(0.31, i % 2 ? 0.72 : 1.16, 0.015, i % 2 ? couleur('#f6ecd2') : t, 0.18, 0.42, 0.02)); bras.rotation.z = i / 4 * TOUR; ailes.add(bras); }
    en(ailes, 0, 2.18, 0.94); corps.add(ailes); corps.rotation.z = -0.13; const q = groupe(corps, etire(boule(0.24, couleur('#c8c25c'), 0.86, 0.02, 0.4), 1.7, 0.5, 0.8), etire(boule(0.2, couleur('#aaa648'), -0.84, 0.02, 0.5), 1.7, 0.5, 0.8)); q.userData = { tourner: (ms) => { ailes.rotation.z = ms * (k === 1 ? 1.1 : -1.4 - k * 0.2); } }; return q;
  }
  /** Poisson de cuivre sur un piquet : il suit le vent, avec un temps de retard. */
  function girouette() {
    const c = teint('cuivre', '#c9793f'), v = teint('vertdegris', '#6fae96'), poisson = groupe(etire(boule(0.2, c), 1.9, 0.86, 0.36), etire(boule(0.1, c, 0.2, 0.17, 0), 1.7, 0.9, 0.22), boule(0.035, couleur('#2a1f1c'), -0.24, 0.05, 0.065), boule(0.035, couleur('#2a1f1c'), -0.24, 0.05, -0.065), tourner(bloc(0.22, 0.22, 0.03, v, 0.42, 0), 0, 0, 0.78), tourner(bloc(0.13, 0.13, 0.05, v, 0.02, -0.18), 0, 0, 0.78)); poisson.position.y = 1.86;
    const q = groupe(rond(0.2, 0.27, 0.18, pierre(), 0, 0, 0, 8), bloc(0.07, 1.7, 0.07, bois(), 0, 0.1), rond(0.09, 0.09, 0.06, laiton(), 0, 1.6, 0, 8), bloc(0.7, 0.035, 0.035, fer(), 0, 1.42), bloc(0.035, 0.035, 0.7, fer(), 0, 1.42), poisson); [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].forEach(([x, z], i) => q.add(boule(0.055, i ? laiton() : couleur('#c2352a'), x, 1.44, z))); q.userData = { tourner: (t) => { poisson.rotation.y = 0.25 + Math.sin(t * 0.9) * 0.28 + Math.sin(t * 3.7) * 0.06; } }; return q;
  }

  // --- Dents de Craie ---------------------------------------------------------------------------------------------------------
  const silex = () => couleur('#5f6872');
  /** Cinq dents blanches rayees de silex, plantees dans une gencive de mousse. */
  function dentsCraie() {
    const m = craie(), q = groupe(etire(boule(1, teint('gencive', '#7f9f62'), 0, 0, 0), 2.5, 0.26, 0.86), etire(boule(0.7, teint('gencive2', '#9cba70'), 0.9, 0.05, 0.2), 1.9, 0.26, 0.8));
    [[-1.95, 1.35, 0.5, 0.1], [-1.05, 2.15, 0.62, 0.05], [0, 2.75, 0.74, -0.03], [1.05, 2, 0.62, -0.08], [1.95, 1.25, 0.48, -0.14]].forEach(([x, h, r, a], i) => {
      const d = groupe(tour('dent' + i, [[r * 0.86, -0.1], [r, h * 0.16], [r * 0.96, h * 0.42], [r * 0.76, h * 0.7], [r * 0.4, h * 0.93], [0.001, h]], m, 9)); [[0.2, 1.01], [0.5, 0.93]].forEach(([y, k]) => { const s = rond(r * k, r * k, 0.035, silex(), 0, h * y, 0, 9); d.add(s); }); d.scale.z = 0.62; d.rotation.z = a; d.position.x = x; q.add(d);
    });
    [[-1.5, 0.5], [0.55, 0.62], [1.55, 0.52]].forEach(([x, z], i) => q.add(etire(tourner(boule(0.22, m, x, 0.12, z), 0, i, 0.4), 1.2, 0.8, 1), boule(0.05, couleur('#e4574a'), x + 0.3, 0.2, z + 0.1))); return q;
  }
  /** Bloc a fendre sur son traineau. Allume : les veines brillent. Ouvert : il est en deux. */
  function blocCraie() {
    const m = craie(), s = boisSombre(), v = couleur('#8fa0ac'), or = lueur('#ffd76a', 1.8), coeur = bloc(0.05, 0.62, 0.6, lueur('#fff4cf', 1.5), 0, 0.2), moitie = (c) => groupe(bloc(0.5, 0.78, 0.74, m, 0, 0), bloc(0.36, 0.14, 0.6, m, c * 0.04, 0.78)), g = moitie(-1), d = moitie(1), veines = [[-0.3, 0.2, 0.5], [-0.12, 0.42, -0.4], [0.1, 0.16, 0.3], [0.28, 0.4, -0.6]].map(([x, y, a]) => tourner(bloc(0.035, 0.42, 0.02, v, x, y, 0.385), 0, 0, a));
    const fendre = (oui) => { [[g, -1], [d, 1]].forEach(([q, c]) => { q.position.set(c * (oui ? 0.36 : 0.25), 0.2, 0); q.rotation.z = oui ? -c * 0.16 : 0; }); coeur.visible = oui; veines.forEach((x) => { x.visible = !oui; }); }; const q = groupe(bloc(1.3, 0.1, 0.16, s, 0, 0.1, 0.26), bloc(1.3, 0.1, 0.16, s, 0, 0.1, -0.26), bloc(0.14, 0.1, 0.8, bois(), -0.42, 0.02), bloc(0.14, 0.1, 0.8, bois(), 0.42, 0.02), g, d, coeur, ...veines, tourner(groupe(bloc(0.06, 0.8, 0.06, bois()), bloc(0.34, 0.2, 0.2, fer(), 0, 0.72)), 0, 0, -0.3)); en(q.children[q.children.length - 1], 0.78, 0, 0.2);
    fendre(false); q.userData = { allumer: (oui) => veines.forEach((x) => { x.material = oui ? or : v; }), ouvrir: (oui) => fendre(Boolean(oui)) }; return q;
  }
  function wagonnet() {
    const s = boisSombre(), f = fer(), m = craie(), r = BATI.rouille(), q = groupe(bloc(2, 0.06, 0.07, f, 0, 0.05, 0.3), bloc(2, 0.06, 0.07, f, 0, 0.05, -0.3)); for (let i = 0; i < 6; i++) q.add(bloc(0.15, 0.06, 0.86, s, -0.85 + i * 0.34)); q.add(bloc(1.24, 0.1, 0.62, r, 0, 0.28), tourner(bloc(1.3, 0.46, 0.06, r, 0, 0.36, 0.33), 0.16), tourner(bloc(1.3, 0.46, 0.06, r, 0, 0.36, -0.33), -0.16), tourner(bloc(0.06, 0.46, 0.66, r, -0.64, 0.36), 0, 0, 0.16), tourner(bloc(0.06, 0.46, 0.66, r, 0.64, 0.36), 0, 0, -0.16));
    [-0.4, 0.4].forEach((x) => [-0.3, 0.3].forEach((z) => q.add(couche(rond(0.16, 0.16, 0.07, f, 0, 0, 0, 12), x, 0.2, z - 0.03)))); [[-0.36, 0.02, 0.2], [0.1, -0.05, -0.3], [0.42, 0.06, 0.5], [-0.08, 0.08, 0.9]].forEach(([x, z, a], i) => q.add(tourner(bloc(0.42, 0.3, 0.36, m, x, i === 3 ? 0.86 : 0.6, z), 0, a, 0.05))); [[-0.36, 0.3], [-0.16, 0.18], [0.08, 0.26], [0.3, 0.14]].forEach(([x, l]) => q.add(tourner(bloc(l, 0.03, 0.02, couleur('#f3efe2'), x, 0.58, 0.41), 0.16))); return q;
  }
  /** Entree de galerie : boisage, lanterne, et des barils jusqu'au fond. */
  function galerieCraie() {
    const m = craie(), s = boisSombre(), b = bois(), noir = couleur('#17131a'), panneau = A.plaque('nez', (c, L, H) => { c.fillStyle = '#d98a78'; c.beginPath(); c.arc(L / 2 - 1, H / 2 + 1, 5, 0, 7); c.arc(L / 2 + 4, H / 2 + 3, 3, 0, 7); c.fill(); c.fillStyle = '#8ab6d0'; [[L / 2 + 10, 8], [L / 2 + 12, 12], [L / 2 + 9, 14]].forEach(([x, y]) => c.fillRect(x, y, 2, 2)); c.strokeStyle = '#b0261d'; c.lineWidth = 2; c.beginPath(); c.arc(L / 2 + 1, H / 2, 8, 0, 7); c.moveTo(L / 2 - 5, H / 2 - 6); c.lineTo(L / 2 + 7, H / 2 + 6); c.stroke(); }, 0.8, 0.62);
    const q = groupe(...[[-1.12, 0, 1, 1.9, 1.3, 0.06], [1.08, 0, 1, 1.6, 1.3, -0.08], [-0.9, 1.5, 0.9, 0.8, 1.1, 0.16], [0.1, 1.5, 1.5, 0.66, 1.16, -0.03], [0.98, 1.4, 0.76, 0.5, 1, 0.2], [-1.62, 0, 0.6, 0.9, 1, -0.12], [1.6, 0, 0.5, 0.7, 0.9, 0.2], [-0.3, 2.06, 0.9, 0.4, 0.8, 0.1]].map(([x, y, l, h, p, a], i) => tourner(bloc(l, h, p, m, x, y, -0.36), 0, a * 1.6, a * 0.5)), etire(boule(0.5, teint('gencive', '#7f9f62'), 0.2, 2.14, -0.3), 1.5, 0.24, 0.9), etire(boule(0.4, teint('gencive2', '#9cba70'), -1.2, 1.9, -0.3), 1.2, 0.24, 0.9), bloc(1.12, 1.42, 0.5, noir, 0, 0, 0.1), bloc(0.17, 1.5, 0.17, s, -0.62, 0, 0.42), bloc(0.17, 1.5, 0.17, s, 0.62, 0, 0.42), tourner(bloc(1.66, 0.2, 0.22, b, 0, 1.46, 0.42), 0, 0, 0.03), tourner(bloc(0.1, 0.5, 0.1, s, -0.42, 1.12, 0.42), 0, 0, -0.75), tourner(bloc(0.1, 0.5, 0.1, s, 0.42, 1.12, 0.42), 0, 0, 0.75));
    [[-0.34, 0.24], [0.32, 0.2], [0.02, 0.14]].forEach(([x, z], i) => q.add(rond(0.17, 0.17, 0.46, b, x, 0, z + 0.12, 9), rond(0.18, 0.18, 0.05, couleur('#a03a2c'), x, 0.2 + i * 0.02, z + 0.12, 9))); q.add(bloc(0.02, 0.2, 0.02, fer(), 0.28, 1.28, 0.56), bloc(0.13, 0.17, 0.13, lueur('#ffd08a', 2.2), 0.28, 1.12, 0.56), lampeA(0.28, 1.1, 0.9, '#ffc46a', 8), en(tourner(panneau, 0, 0, -0.05), 1.22, 0.66, 0.62), bloc(0.06, 0.8, 0.06, s, 1.22, 0, 0.56)); [[-1.5, 0.4], [1.62, 0.36], [-1.1, 0.62]].forEach(([x, z], i) => q.add(etire(tourner(boule(0.24, m, x, 0.1, z), 0, i, 0), 1.2, 0.8, 1))); return q;
  }
  /** Barils de poudre sous leur bache. Le dernier est loue a un chat. */
  function reservePoudre() {
    const b = bois(), rouge = couleur('#a03a2c'), f = fer(), roux = couleur('#d98a44'), baril = (x, y, z) => groupe(en(rond(0.24, 0.24, 0.56, b, 0, 0, 0, 10), x, y, z), en(rond(0.255, 0.255, 0.05, f, 0, 0, 0, 10), x, y + 0.08, z), en(rond(0.255, 0.255, 0.05, f, 0, 0, 0, 10), x, y + 0.44, z), en(rond(0.258, 0.258, 0.12, rouge, 0, 0, 0, 10), x, y + 0.22, z)), q = groupe(baril(-0.72, 0, -0.1), baril(-0.18, 0, -0.14), baril(0.34, 0, -0.1), baril(-0.44, 0.56, -0.12), baril(0.08, 0.56, -0.12));
    const couchee = groupe(couche(rond(0.27, 0.27, 0.56, b, 0, 0, 0, 12), 0, 0.27, -0.2), couche(rond(0.22, 0.22, 0.02, couleur('#1c1416'), 0, 0, 0, 12), 0, 0.27, 0.36), couche(tube('cerclebaril', BATI.arc(0, 0, 0.265, 0, 360, 14), 0.025, f, 5), 0, 0.27, 0.36), etire(boule(0.13, roux, 0, 0.2, 0.33), 1.1, 0.9, 0.7), etire(pic(0.05, 0.1, roux, 4), 1, 1, 0.6), etire(pic(0.05, 0.1, roux, 4), 1, 1, 0.6), boule(0.02, lueur('#d8f07a', 1.8), -0.045, 0.22, 0.42), boule(0.02, lueur('#d8f07a', 1.8), 0.045, 0.22, 0.42), tube('queue', [[0.12, 0.08, 0.36], [0.22, 0.05, 0.46], [0.16, 0.05, 0.56]], [0.035, 0.03, 0.02], roux, 5)); couchee.children[2].rotation.x = 0; en(couchee.children[4], -0.075, 0.28, 0.34); en(couchee.children[5], 0.075, 0.28, 0.34); en(couchee, 0.84, 0, 0.12); couchee.rotation.y = 0.2; q.add(couchee); return q;
  }

  // --- Citadelle Renversee -------------------------------------------------------------------------------------------------------
  const FORT = () => roche('fort', ['#6a5a6a', '#8b7886', '#ae9aa0', '#d3c2bd'], 53);
  /** Une tour la tete en bas : les creneaux par terre, la porte au plafond, et du linge qui seche quand meme. */
  function tourRenversee() {
    const m = FORT(), s = boisSombre(), or = lueur('#ffcf7c', 1.5), corps = groupe(tour('tourfort', [[1.02, 0.3], [1, 0.62], [0.82, 0.7], [0.8, 2.5], [0.92, 3]], m, 14), tour('assise', [[0.92, 2.98], [0.6, 3.12], [0.2, 3.02], [0.001, 3.1]], roche('terrearrachee', ['#4a3a34', '#665048', '#84695c', '#a88c7a'], 61), 14)); for (let i = 0; i < 8; i++) { const a = i / 8 * TOUR, c = bloc(0.34, 0.34, 0.2, m, Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92); c.rotation.y = -a + Math.PI / 2; corps.add(c); }
    corps.add(bloc(0.5, 0.78, 0.12, s, -0.1, 1.96, 0.78), couche(rond(0.25, 0.25, 0.12, s, 0, 0, 0, 12), -0.1, 1.97, 0.72), bloc(0.38, 0.68, 0.14, bois(), -0.1, 2.04, 0.79), boule(0.04, laiton(), -0.22, 2.4, 0.88), bloc(0.24, 0.42, 0.1, or, 0.42, 1.1, 0.68), bloc(0.24, 0.42, 0.1, or, -0.44, 1.02, 0.66)); [[0.3, 3.1, 0.1], [-0.4, 3.04, 0.3], [0, 3.08, -0.3]].forEach(([x, y, z], i) => corps.add(tube('racine' + i, [[x, y, z], [x * 1.3, y + 0.24, z], [x * 1.9, y + 0.36, z + 0.12]], [0.05, 0.035, 0.015], couleur('#6a4a34'), 5))); tourner(corps, 0, 0, 0.09);
    const q = groupe(corps, tube('fil', [[0.72, 1.72, 0.5], [1.1, 1.52, 0.6], [1.5, 1.6, 0.62]], 0.014, corde(), 4), bloc(0.07, 1.64, 0.07, s, 1.5, 0, 0.62), bloc(0.24, 0.32, 0.02, couleur('#e9e2d2'), 0.94, 1.27, 0.57), bloc(0.13, 0.4, 0.02, couleur('#4a6f9a'), 1.16, 1.13, 0.6), bloc(0.13, 0.4, 0.02, couleur('#4a6f9a'), 1.31, 1.14, 0.61), lampeA(0.4, 1.2, 1.1, '#ffc46a', 7)); for (let i = 0; i < 8; i++) q.add(tourner(bloc(0.4, 0.04, 0.04, bois(), -0.24 - i * 0.02, 0.16 + i * 0.24, 1.2 - i * 0.045), 0, 0, 0)); [-0.44, -0.04].forEach((x) => q.add(tourner(bloc(0.05, 2.02, 0.05, s, x, 0, 1.24), -0.19)));
    [[-1.2, 0.6], [1.1, 0.2], [-1, -0.4]].forEach(([x, z], i) => q.add(tourner(bloc(0.42, 0.3, 0.34, m, x, 0, z), 0, i, 0.1))); return q;
  }
  /** Le canon qui a retourne le fort. Des oiseaux ont fait leur nid dans la bouche. */
  function canonGeant() {
    const b = teint('bronzecanon', '#7a6a48'), v = teint('oxyde', '#5f9484'), s = boisSombre(), fut = groupe(tour('canongeant', [[0.001, -0.22], [0.2, -0.16], [0.12, -0.06], [0.52, 0], [0.56, 0.24], [0.5, 0.3], [0.44, 1.3], [0.5, 1.36], [0.5, 1.46], [0.4, 1.5], [0.34, 2.3], [0.44, 2.4], [0.46, 2.56], [0.3, 2.6], [0.28, 2.2], [0.001, 2.1]], b, 16), tour('cerclecanon', [[0.5, 0.86], [0.53, 0.9], [0.52, 1], [0.47, 1.02]], v, 16)); en(tourner(fut, 0.5, 0, -0.62), -0.62, 0.5, -0.1);
    const q = groupe(fut, tourner(bloc(1.5, 0.24, 0.3, s, -0.1, 0.02, 0.34), 0, 0.12, 0.05), tourner(bloc(1.3, 0.24, 0.3, s, 0, 0.02, -0.38), 0, -0.1, -0.04), couche(rond(0.4, 0.4, 0.14, s, 0, 0, 0, 14), -0.7, 0.36, 0.5), couche(rond(0.14, 0.14, 0.2, fer(), 0, 0, 0, 10), -0.7, 0.36, 0.48), tourner(rond(0.4, 0.4, 0.14, s, 0.72, 0.02, 0.66, 14), 0.1), rond(0.14, 0.14, 0.18, fer(), 0.72, 0.04, 0.66, 10)); [[-0.96, 0.7], [-0.7, 0.86], [1.02, -0.2]].forEach(([x, z]) => q.add(boule(0.15, fer(), x, 0.14, z)));
    q.updateMatrixWorld(true); const bouche = fut.localToWorld(new T.Vector3(0, 2.58, 0)), nid = groupe(tour('nid', [[0.12, -0.06], [0.28, 0], [0.32, 0.1], [0.22, 0.1], [0.001, 0.04]], couleur('#a98452'), 12), etire(boule(0.09, couleur('#f2efe6'), -0.06, 0.14, 0.02), 1.3, 1, 1), boule(0.06, couleur('#f2efe6'), -0.15, 0.24, 0.02), etire(boule(0.03, couleur('#e8a03a'), -0.22, 0.23, 0.02), 1.6, 0.7, 0.7), boule(0.055, couleur('#dcd8c8'), 0.12, 0.13, 0.05)); nid.position.copy(bouche); q.add(nid); return q;
  }
  /** Boulet a rouler. teinte : la bande peinte par la garnison. */
  function boulet({ teinte = 0 }) { const f = teint('fonte', '#3d3a46'), c = couleur(['#c2593f', '#3f7fae', '#dca53a'][teinte % 3]), q = groupe(boule(0.36, f, 0, 0.36, 0), couche(tube('bandeboulet', BATI.arc(0, 0, 0.345, 0, 360, 18), 0.045, c, 5), 0, 0.36, 0), etire(boule(0.08, couleur('#8d8a9a'), -0.13, 0.62, 0.2), 1.5, 0.6, 0.8)); q.children[1].rotation.set(0, 0.5, 0); return q; }

  // --- Gueule de Braise -------------------------------------------------------------------------------------------------------------
  const braise = (f = 2) => lueur('#ff6a24', f);
  /** Croc de basalte courbe, fendu de braise. sorte : 0 grand, 1 moyen, 2 petit. sens 'est' : tourne de l'autre cote. */
  function crocGeant({ sorte = 0, sens }) {
    const k = sorte % 3, h = [3, 2.2, 1.5][k], c = sens === 'est' ? -1 : 1, b = basalte(), pts = [[0, -0.1, 0], [-0.05 * c, h * 0.35, 0.02], [0.12 * c, h * 0.7, 0.05], [0.5 * c, h, 0.08]], q = groupe(tube(`croc${k},${c}`, pts, [0.46 - k * 0.07, 0.4 - k * 0.07, 0.24 - k * 0.05, 0.02], b, 8), etire(boule(0.5, b, 0, 0.02, 0), 1.2, 0.5, 1));
    q.add(tube(`fente${k},${c}`, [[-0.04 * c, 0.1, 0.42 - k * 0.07], [-0.08 * c, h * 0.3, 0.4 - k * 0.07], [0.04 * c, h * 0.55, 0.32 - k * 0.06]], [0.05, 0.04, 0.012], braise(2.2), 5)); if (k < 2) q.add(boule(0.07, braise(1.7), 0.36 * c, 0.12, 0.36), boule(0.05, braise(1.7), -0.4 * c, 0.1, 0.3), lampeA(0, 0.7, 0.8, '#ff7a3a', 6)); return q;
  }
  /** Le but des souffles : un croc encore chaud, sur sa pierre. */
  function croc() {
    const c = tube('petitcroc', [[-0.1, 0, 0], [-0.12, 0.26, 0], [0.02, 0.5, 0], [0.24, 0.66, 0]], [0.16, 0.14, 0.09, 0.01], teint('crocbraise', '#ff9a4a', { emissive: '#ff5a1c', emissiveIntensity: 1.1 }), 8), porte = groupe(c); porte.position.y = 0.62; const q = groupe(rond(0.36, 0.48, 0.3, basalte(), 0, 0, 0, 7), rond(0.28, 0.34, 0.24, basalte(), 0, 0.3, 0, 7), rond(0.2, 0.2, 0.03, braise(1.6), 0, 0.54, 0, 7), porte); q.userData = { ouvrir: (oui) => { porte.visible = !oui; }, tourner: (t) => { porte.position.y = 0.66 + Math.sin(t * 1.7) * 0.05; porte.rotation.y = t * 0.6; }, lampe: [0, 1.1, 0.5, '#ff8a3a', 9] }; return q;
  }

  // --- La Derniere Balise --------------------------------------------------------------------------------------------------------------
  /** Le phare de Mael : quatre cents blocs de craie, une lentille gagnee au troc, et une barque en guise de toit. Allume : la flamme penche vers la tempete. */
  function derniereBalise() {
    const m = craie(), s = boisSombre(), b = bois(), joint = couleur('#a9b4bc'), verre = K.materiau('btlentille', () => new T.MeshLambertMaterial({ color: '#cfeefc', emissive: '#7fb8d8', emissiveIntensity: 0.4, transparent: true, opacity: 0.42, side: T.DoubleSide })), q = groupe(bloc(2.5, 0.3, 1.66, m), bloc(2.1, 0.62, 1.4, m, 0, 0.3), bloc(1.5, 1.1, 1.2, m, 0, 0.92)), d = X.des(29);
    for (let i = 0; i < 4; i++) { const l = i < 1 ? 2.12 : 1.52, z = i < 1 ? 0.705 : 0.605, y = [0.6, 1.2, 1.5, 1.78][i]; q.add(bloc(l, 0.025, 0.01, joint, 0, y, z)); for (let k = 0; k < 4; k++) q.add(bloc(0.025, 0.26, 0.01, joint, (k - 1.5) * l / 4.4 + (i % 2) * 0.14, y - 0.27, z)); } [[-1.05, 0.3], [1.02, 0.42], [-0.86, 0.92]].forEach(([x, y], i) => q.add(tourner(bloc(0.36, 0.26, 0.34, m, x, y, 0.66 - i * 0.1), 0, d() - 0.5, 0)));
    const flamme = groupe(FEUX3D.flamme(0.62, 1)), lampe = lampeA(0, 2.6, 0.7, '#ffc874', 16); flamme.position.set(0, 2.16, 0); q.add(bloc(1.24, 0.1, 1.04, s, 0, 2, 0), rond(0.2, 0.26, 0.1, laiton(), 0, 2.08, 0, 10), flamme, etire(maille('lentille', () => new T.SphereGeometry(0.44, 16, 10), verre), 1, 1, 0.42)); en(q.children[q.children.length - 1], 0, 2.42, 0.42); [[-0.54, 0.44], [0.54, 0.44], [-0.54, -0.44], [0.54, -0.44]].forEach(([x, z]) => q.add(bloc(0.09, 0.92, 0.09, s, x, 2.08, z)));
    const toit = BATI.coque(1.9, 1.36, 0.62, 1); toit.position.y = 2.96; q.add(toit, bloc(0.56, 0.9, 0.08, s, -0.34, 0.3, 0.72), bloc(0.46, 0.82, 0.1, b, -0.34, 0.3, 0.73), boule(0.04, laiton(), -0.18, 0.7, 0.8), bloc(0.34, 0.32, 0.06, lueur('#ffcf7c', 1.4), 0.44, 0.56, 0.7), bloc(0.03, 0.32, 0.08, s, 0.44, 0.56, 0.71), lampe); for (let i = 0; i < 7; i++) { const y = 0.12 + i * 0.3, z = 0.62 - i * 0.18; q.add(bloc(0.62, 0.08, 0.26, b, 1.06, y, z), bloc(0.07, y, 0.07, s, 1.32, 0, z)); } q.add(tourner(bloc(0.05, 2.4, 0.05, s, 1.34, 0.86, 0.72), -0.54)); // l'escalier de meunier qui mene a la lampe
    q.add(rond(0.05, 0.04, 0.24, bois(), -0.98, 0.3, 0.86, 6), rond(0.17, 0.13, 0.2, fer(), -1.16, 0, 0.94, 10)); // le seau ou l'on eternue
    q.userData = { allumer: (oui) => { const v = oui !== false; flamme.scale.setScalar(v ? 1 : 0.34); lampe.visible = v; }, tourner: (t) => { flamme.rotation.z = 0.24 + Math.sin(t * 2.3) * 0.07; flamme.rotation.x = Math.sin(t * 3.1) * 0.05; }, lampe: [0, 2.5, 0.9, '#ffc874', 16], selon: true }; return q;
  }
  /** Veilleuse : trois blocs de craie, une cloche de verre, une flamme. */
  function veilleuse({ teinte = '#ffc46b' }) {
    const m = craie(), flamme = en(FEUX3D.flamme(0.4, 2, 'foyer', teinte === '#ffc46b' ? 'feu' : 'glace'), 0, 0.88, 0.02), meche = boule(0.05, couleur('#4a3a3a'), 0, 0.88, 0), verre = K.materiau('btcloche', () => new T.MeshLambertMaterial({ color: '#d8f2ff', emissive: '#6a9ab8', emissiveIntensity: 0.3, transparent: true, opacity: 0.34, side: T.DoubleSide })), q = groupe(tourner(bloc(0.6, 0.3, 0.56, m), 0, 0.2), tourner(bloc(0.5, 0.28, 0.46, m, 0, 0.3), 0, -0.24), tourner(bloc(0.42, 0.22, 0.4, m, 0, 0.58), 0, 0.1), rond(0.25, 0.25, 0.05, laiton(), 0, 0.8, 0, 12), tour('clocheverre', [[0.24, 0.84], [0.25, 1.06], [0.17, 1.24], [0.001, 1.3]], verre, 12), boule(0.045, laiton(), 0, 1.33, 0), flamme, meche);
    q.userData = { allumer: (oui) => { flamme.visible = Boolean(oui); }, lampe: [0, 1.2, 0.5, teinte, 8], selon: true, tourner: (t) => { flamme.rotation.z = Math.sin(t * 2.6) * 0.12; } }; return q;
  }
  /** La barque qui a traverse la tempete. Elle sert de potager. */
  function barqueMael() {
    const coque = tourner(BATI.coque(1.9, 0.9, 0.62, 2).children[0], Math.PI); coque.position.y = 0.6; const s = boisSombre(), q = groupe(coque, bloc(1.5, 0.06, 0.62, couleur('#6a4a34'), 0, 0.46), bloc(1.66, 0.05, 0.06, s, 0, 0.58, 0.4), bloc(1.66, 0.05, 0.06, s, 0, 0.58, -0.4), tourner(bloc(1.5, 0.05, 0.1, bois(), 0.9, 0.1, 0.52), 0, 0.4, 0.5)); [-0.55, -0.2, 0.16, 0.5].forEach((x, i) => { q.add(etire(boule(0.17, couleur(i % 2 ? '#5f9a56' : '#86b85e'), x, 0.6, 0.02), 1, 0.9, 1)); if (i % 2) q.add(boule(0.06, couleur('#e8703a'), x + 0.06, 0.72, 0.12)); }); q.rotation.z = 0.05; return groupe(q, etire(boule(0.2, pierre(), 0.66, 0.05, 0.3), 1.2, 0.7, 1));
  }

  return {
    quille_dressee: quilleDressee, jeu_nom: plancheNom, grande_quille: grandeQuille, moulin, girouette, dents_craie: dentsCraie, jeu_bloc: blocCraie, wagonnet, galerie_craie: galerieCraie, reserve_poudre: reservePoudre,
    tour_renversee: tourRenversee, canon_geant: canonGeant, jeu_boulet: boulet, croc_geant: crocGeant, jeu_croc: croc, derniere_balise: derniereBalise, jeu_veilleuse: veilleuse, barque_mael: barqueMael,
  };
})(THREE, TEXTURES, KIT, BATI, ATELIER3D);
var REPERES = { ...REPERES_RONDE, ...REPERES_FIN_RONDE, ...REPERES_HAUTE, ...REPERES_BOUT };
