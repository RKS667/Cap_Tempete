// Modeles des cachettes (originaux) : les enclos batis rangee par rangee, dans neuf familles, et le petit decor pose autour de chaque coffre. Qui va ou : js/cachettes.js.
var CACHETTES3D = (function (T, X, K, BATI, ILE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, boyau, arc, maille, poser, fer, corde } = BATI;
  const pencher = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, etirer = (o, x, y, z) => { o.scale.set(x, y, z); return o; };

  // --- couleurs de chaque ile -----------------------------------------------------------------
  const PIERRE = ['#75665a', '#93806a', '#b09c7d', '#cdbb98'], GRISE = ['#4a4f58', '#666d76', '#8a9197', '#b3b8b8'], NUIT = ['#262c44', '#363e5a', '#4c5676', '#69749a'], ROUGE = ['#4a2620', '#6f382a', '#94503a', '#bb7350'], NOIRE = ['#1e171b', '#33272c', '#4b3b40', '#66555a'], SABLE = ['#7a3c28', '#9a5234', '#b86b42', '#cf8654'], VERDIE = ['#3f4f45', '#58695a', '#788a70', '#a0ae8a'], CRAIE = ['#a9b3b4', '#cdd3cf', '#e8eae2', '#fbfbf4'], SOUFRE = ['#4a3d28', '#6e5a32', '#9a803e', '#ccb45a'], BLEUE = ['#4d6278', '#6b8297', '#93aaba', '#dfeaf0'], ROSE = ['#6a5a6a', '#8b7886', '#ae9aa0', '#d3c2bd'], NACRE = ['#a88a78', '#c9ab97', '#e4ccb9', '#f8eadc'];
  const SOMBRES = ['#17302a', '#21473a', '#316149', '#4c8055', '#7ba564'], ROUSSES = ['#4a2220', '#7a3428', '#a94e30', '#d07a42', '#eda968'], MAUVES = ['#3a2a52', '#573f74', '#7a5d99', '#a184ba', '#cdb4d8'], VIVES = ['#1f4a3a', '#2f6e4a', '#4f9a58', '#8cc268', '#d3e07a'];
  const COULEURS = {
    signaux: [GRISE], automne: [PIERRE, ROUSSES], dunes: [SABLE], celeste: [CRAIE, VIVES], lagune: [CRAIE, VIVES], shandora: [VERDIE, VIVES], veille: [VERDIE, SOMBRES], epaves: [NUIT], scories: [ROUGE], soufre: [SOUFRE], rempart: [CRAIE], brumeux: [GRISE, MAUVES], verriere: [VERDIE, VIVES], lames: [PIERRE], grele: [BLEUE], fendu: [NOIRE], tourmente: [NUIT],
    dormeurs: [GRISE], miroitant: [NACRE], vignoble: [PIERRE, VIVES], usine: [ROUGE], cornes: [BLEUE], quilles: [GRISE, SOMBRES], couchee: [PIERRE], prehistoire: [VERDIE, VIVES], craie: [CRAIE], renverse: [ROSE], braise: [NOIRE], derniere: [NUIT], salins: [BLEUE], macabre: [GRISE, MAUVES], mangrove: [PIERRE, VIVES], corail: [NACRE, ROSE], tournesol: [PIERRE, VIVES], zou: [GRISE, VIVES], cake: [PIERRE, VIVES], wano: [PIERRE, VIVES], udon: [NOIRE], oni: [NOIRE], givre_elb: [GRISE], jouets: [CRAIE, VIVES], geante: [VERDIE, VIVES], egg: [CRAIE, VIVES], ferraille: [ROUGE], nuages: [CRAIE], banquet: [NOIRE], homie: [GRISE, VIVES], kuja: [PIERRE, VIVES], cramoisi: [ROUGE], geole: [NOIRE], geole_glacee: [BLEUE], guerre: [BLEUE],
  };
  const couleursDe = (semis) => { const [pierre = PIERRE, feuilles = SOMBRES] = COULEURS[semis] || []; return { pierre, feuilles }; };
  const taille = (r) => K.matiere('taille' + r[1], () => X.MOTIFS.roche(r, 27)), brique = (r) => K.matiere('assise' + r[1], () => X.flanc(r, 33, null, true));

  // --- roles ------------------------------------------------------------------------------------
  /** Ce que fait chaque case d'une rangee : coin et fond derriere, cote au milieu, angle, devant et montant (de part et d'autre de l'entree) devant. null : une case libre. */
  function roleDe(i, { l, lignes: j, taille: h, porte }) {
    const bord = i === 0 || i === l - 1; if (j === 0) return bord ? 'coin' : 'fond'; if (j < h - 1) return bord ? 'cote' : null;
    return i === porte ? null : Math.abs(i - porte) === 1 ? 'montant' : bord ? 'angle' : 'devant';
  }
  const HAUTEURS = { coin: 1.6, fond: 1.4, cote: 1, angle: 0.72, devant: 0.46, montant: 0.86 }; // le devant reste bas : on doit voir le coffre par-dessus
  /** Un point de lumiere, sans rien de visible. */
  function eclat(x, y, z, teinte = '#ff9a40', force = 6) { const q = new T.Group(); q.userData.lampe = [x, y, z, teinte, force]; return q; }

  // --- ruine : des assises de pierres, de moins en moins hautes vers l'entree -------------------
  /** Un pan de mur ecroule : assises en quinconce, la derniere incomplete. */
  function pan(h, m, d) {
    const g = new T.Group(), n = Math.max(1, Math.round(h / 0.3));
    for (let k = 0; k < n; k++) (k % 2 ? [[0, 0.98]] : [[-0.25, 0.48], [0.25, 0.48]]).forEach(([x, l]) => { if (k === n - 1 && n > 1 && d() < 0.35) return; const b = bloc(l, 0.29, 0.6, m, x + (d() - 0.5) * 0.04, k * 0.3, (d() - 0.5) * 0.08); b.rotation.y = (d() - 0.5) * 0.06; g.add(b); });
    return g;
  }
  const lierre = (r, g) => K.panneau('lierre' + r[2] + g % 3, 34, 40, (c) => { const d = X.des(g % 3 * 7 + 11); for (let k = 0; k < 5; k++) { let x = 4 + d() * 26, y = 0; const long = 14 + d() * 25; while (y < long) { x += (d() - 0.5) * 3; y += 1.4; c.fillStyle = r[1 + Math.floor(d() * 3.6)]; c.fillRect(Math.round(x - 2), Math.round(y), 4, 3); } } });
  function ruine(role, { d, pierre, feuilles, n }) {
    const m = taille(pierre); if (role === 'coin') return groupe(K.colonne(pierre, n + 1, 1.35 + d() * 0.4), poser(K.rocher(pierre, n, 0.5), 0.3, 0, 0.3));
    if (role === 'montant') return groupe(bloc(0.6, 0.2, 0.6, m), bloc(0.46, 0.62, 0.46, m, 0, 0.2), bloc(0.6, 0.12, 0.6, m, 0, 0.82), boule(0.15, m, 0, 1.06, 0));
    const h = HAUTEURS[role] * (role === 'fond' ? 0.75 + d() * 0.55 : 0.85 + d() * 0.3), g = groupe(pan(h, m, d));
    if (d() < 0.55 && h > 0.8) { const q = lierre(feuilles, n); q.position.set((d() - 0.5) * 0.3, h - 1.02, 0.36); g.add(q); } if (d() < 0.6) g.add(poser(K.rocher(pierre, n + 1, 0.3 + d() * 0.16), (d() - 0.5) * 0.7, 0, 0.4)); return g;
  }

  // --- rochers : un fer a cheval de gros blocs -----------------------------------------------------
  const ROCS = { coin: [1.4, 1.5], fond: [1.5, 1.75], cote: [1.3, 1.15], angle: [1.2, 0.85], devant: [1.15, 0.62], montant: [1.05, 1] }; // largeur et hauteur
  function rochers(role, { d, pierre, n }) {
    const [large, haut] = ROCS[role], gros = etirer(K.rocher(pierre, n, large), 1, haut * (0.85 + d() * 0.3) / large * 1.35, role === 'fond' ? 0.6 : 0.82), g = groupe(gros); gros.position.set((d() - 0.5) * 0.12, 0, -0.04);
    if (role !== 'devant') g.add(poser(K.rocher(pierre, n + 2, 0.42 + d() * 0.25), (d() < 0.5 ? -1 : 1) * 0.36, 0, role === 'fond' ? 0.1 : 0.36)); if (d() < 0.5) g.add(poser(K.herbes(n % 5, ['#3f4a34', '#5f6d44', '#8a9658', '#b4bd78']), (d() - 0.5) * 0.6, 0, 0.5)); return g;
  }

  // --- palissade : des pieux, une bache et un fanion ---------------------------------------------------
  const pieu = (h, x, z, m) => { const p = groupe(rond(0.14, 0.15, 1, m, 0, 0, 0, 7), rond(0.01, 0.14, 0.24, couleur('#c39a64'), 0, h, 0, 7)); p.children[0].scale.y = h; p.position.set(x, 0, z); return p; };
  const fanion = (x) => { const f = DRAPEAUX3D.uni('#b8432f', 0.66, 0.38); f.position.set(0, 1.68, -0.1); if (x < 0) f.rotation.y = Math.PI; return f; };
  function palissade(role, { d, n }) {
    const h = HAUTEURS[role], g = groupe(...[-0.33, 0, 0.33].map((x) => pencher(pieu(h * (0.88 + d() * 0.24), x, (d() - 0.5) * 0.08, d() < 0.4 ? boisSombre() : bois()), 0, (d() - 0.5) * 0.07)), bloc(1, 0.09, 0.07, boisSombre(), 0, h * 0.32, 0.17), ...(h > 0.8 ? [bloc(1, 0.09, 0.07, boisSombre(), 0, h * 0.72, 0.17)] : []));
    if (role === 'montant') g.add(rond(0.19, 0.19, 0.16, corde(), 0, h * 0.5, 0, 8)); if (role === 'coin') g.add(bloc(0.12, 2.1, 0.12, boisSombre(), 0, 0, -0.1), fanion(n % 2 ? -0.34 : 0.34)); return g;
  }
  /** La bache tendue contre le fond, a bandes, sur deux perches. Assez haute et assez courte pour qu'un coffre s'ouvre dessous sans la percer. */
  const bache = (l) => groupe(...Array.from({ length: (l - 2) * 2 }, (_, i) => pencher(bloc(0.5, 0.03, 0.8, couleur(i % 2 ? '#d9c79a' : '#a8503a'), (i - (l - 2) + 0.5) * 0.5, 1.12, 0.34), 0.3)), ...[-1, 1].map((s) => rond(0.05, 0.05, 1.02, boisSombre(), s * (l / 2 - 1.05), 0, 0.68, 6)));

  // --- carcasse : le ventre d'un bateau echoue ---------------------------------------------------------
  /** Une membrure courbe, qui s'ouvre vers l'exterieur. s : de quel cote. */
  const membrure = (h, s) => maille(`cachettemembrure${h},${s}`, () => boyau([0, 0.25, 0.5, 0.75, 1].map((t) => [s * 0.26 * Math.sin(t * 2.4), h * t, 0]), 0.085, 6), boisSombre());
  const RANGS = { devant: 1, coin: 4, fond: 5 }; // rangs de planches
  function carcasse(role, { d, s, n }) {
    const teinte = () => (d() < 0.4 ? boisSombre() : bois()), g = new T.Group();
    if (role === 'montant') return groupe(membrure(1.25, s), bloc(0.7, 0.24, 0.3, boisSombre(), s * 0.14));
    if (role === 'cote' || role === 'angle') { g.add(membrure(role === 'cote' ? 1.35 : 0.97, s)); for (let k = 0; k < (role === 'cote' ? 3 : 2); k++) { const b = bloc(0.09, 0.25, 1.02, teinte(), s * (0.08 + k * 0.09), k * 0.28, 0); b.rotation.z = -s * 0.2; g.add(b); } return g; }
    const rangs = RANGS[role]; for (let k = 0; k < rangs; k++) if (k < 2 || d() > 0.16) g.add(pencher(bloc(k > 2 ? 0.84 : 1.02, 0.25, 0.09, teinte(), (d() - 0.5) * 0.08, k * 0.28, 0), 0, (d() - 0.5) * 0.05));
    const poteau = rond(0.08, 0.1, 1, boisSombre(), (d() - 0.5) * 0.5, 0, -0.1, 6); poteau.scale.y = rangs * 0.28 + 0.3 + d() * 0.3; g.add(poteau);
    if (role === 'coin' && s < 0) { const e = K.epave(n % 5); e.scale.setScalar(0.72); e.position.z = -0.16; g.add(e); } if (role === 'devant') g.add(pencher(bloc(0.5, 0.06, 0.16, bois(), 0.1, 0.02, 0.36), 0, 0.06)); return g;
  }

  // --- fourre : buissons serres, arbres aux coins --------------------------------------------------------
  const TOUFFES = { coin: 1.5, fond: 1.62, cote: 1.18, angle: 1, devant: 0.72, montant: 0.95 };
  function fourre(role, { d, feuilles, n }) {
    const k = TOUFFES[role], buisson = (z, e, v) => { const b = K.buisson(v % 4, feuilles); b.scale.set(e * (v % 2 ? 1 : -1), e, e * 0.5); b.position.set((d() - 0.5) * 0.3, -0.04, z - 0.06); return b; }, g = groupe(poser(AMAS3D.haie(0.86, +(k * 0.4).toFixed(2), 0.4, feuilles, 2), 0, 0, -0.08), buisson(-0.18, k, n), buisson(0.24, k * 0.8, n + 1));
    if (role === 'coin') { const a = K.arbre(n % 5, feuilles); a.scale.setScalar(0.66); a.position.z = -0.24; g.add(a); }
    if (role === 'montant' || role === 'angle') g.add(poser(K.herbes(n % 5, feuilles.slice(1)), (d() - 0.5) * 0.5, 0, 0.46)); return g;
  }

  // --- cristaux : des aiguilles sur un talus blanc -------------------------------------------------------------
  const AIGUILLES = { coin: 1.45, fond: 1.3, cote: 0.92, angle: 0.75, devant: 0.42, montant: 0.72 };
  function cristaux(role, { d, n }) {
    const k = AIGUILLES[role], blanc = K.matiere('sel', () => X.MOTIFS.neige(['#b9cbd8', '#d8e4ea', '#edf4f6', '#ffffff', '#ffffff'], 17)), talus = etirer(boule(0.5, blanc), 1.3, 0.35 + k * 0.42, 1), a = K.cristal(n), b = K.cristal(n + 3);
    a.scale.setScalar(k); a.position.set((d() - 0.5) * 0.3, 0.04, -0.12); b.scale.setScalar(k * 0.62); b.position.set((d() < 0.5 ? -1 : 1) * 0.3, 0.02, 0.2); return groupe(talus, a, b);
  }

  // --- depot : caisses, tonneaux et lampadaires ------------------------------------------------------------------
  const sac = (x, y, z, e = 1) => etirer(boule(0.22, couleur('#c9b083'), x, y, z), 1.15 * e, 0.8 * e, 0.9 * e), futaille = (x, y, z, e) => { const q = K.tonneau(); q.scale.setScalar(e); q.position.set(x, y, z); return q; };
  function depot(role, { d, n }) {
    const caisse = (t, x, y, z) => { const c = K.caisse(t); c.position.x = x; c.position.y += y; c.position.z = z; c.rotation.y = (d() - 0.5) * 0.24; return c; };
    if (role === 'coin') return groupe(caisse(0.92, 0, 0, 0), caisse(0.7, 0.06, 0.92, -0.04)); if (role === 'montant') return groupe(K.lanterne(1.35), rond(0.24, 0.26, 0.12, corde(), 0, 0, 0.1, 10), caisse(0.36, 0.24, 0, -0.16));
    if (role === 'fond') return n % 2 ? groupe(caisse(0.86, 0, 0, -0.04), futaille(-0.18, 0.86, 0, 1.1)) : groupe(futaille(-0.26, 0, 0.02, 1.5), futaille(0.27, 0, -0.02, 1.5), caisse(0.62, 0, 0.84, 0));
    if (role === 'cote') return n % 2 ? groupe(futaille(0, 0, -0.24, 1.45), futaille(0.02, 0, 0.26, 1.45)) : groupe(caisse(0.84, 0, 0, 0)); return role === 'angle' ? groupe(caisse(0.66, 0, 0, 0), sac(0.1, 0.12, 0.42)) : groupe(caisse(0.44, -0.24, 0, 0), sac(0.24, 0.15, 0.04, 1.1));
  }

  // --- os : une bete echouee il y a longtemps --------------------------------------------------------------------------
  const os = () => couleur('#e8dcc2'), osSombre = () => couleur('#bfae8e');
  /** Un os couche, deux boules a chaque bout. */
  const osLong = (l, y, z, a) => { const q = groupe(pencher(rond(0.07, 0.07, 1, os(), l / 2, 0, 0, 7), 0, Math.PI / 2), ...[-1, 1].flatMap((s) => [-0.06, 0.06].map((e) => boule(0.095, os(), s * l / 2, 0, e)))); q.children[0].scale.y = l; q.position.set(0, y, z); q.rotation.y = a; return q; };
  function squelette(role, { d, pierre, n, s }) {
    const socle = (e, h) => etirer(K.rocher(pierre, n, 1), e, h, 0.8);
    if (role === 'montant') return groupe(socle(0.7, 0.4), maille(`cote_os${s}`, () => boyau([0, 0.25, 0.5, 0.75, 1].map((t) => [-s * 0.34 * t * t, 1.15 * t, 0]), [0.12, 0.11, 0.1, 0.08, 0.04], 7), os()));
    if (role === 'devant' || role === 'angle') return groupe(osLong(0.78, 0.09, 0.14, (d() - 0.5) * 0.6), osLong(0.7, 0.09, -0.14, (d() - 0.5) * 0.7), osLong(0.74, 0.25, 0, (d() - 0.5) * 1.2), ...(role === 'angle' ? [socle(0.6, 0.6)] : [])); return groupe(socle(1.1, role === 'cote' ? 0.75 : 1.05), poser(socle(0.6, 0.5), (d() - 0.5) * 0.4, 0, 0.34));
  }
  /** Le crane, au fond : deux orbites creuses et des dents. */
  function crane() {
    const noir = lueur('#1a1318', 1), creux = (o) => { o.castShadow = false; return o; };
    return groupe(etirer(boule(0.8, os(), 0, 0.72, -0.06), 1.15, 0.84, 0.62), bloc(1.05, 0.34, 0.5, os(), 0, 0.12, 0.2), ...[-1, 1].map((s) => creux(etirer(boule(0.22, noir, s * 0.38, 0.72, 0.36), 1, 1.1, 0.5))), ...[-0.4, -0.2, 0, 0.2, 0.4].map((x) => rond(0.055, 0.01, 0.2, osSombre(), x, 0, 0.45, 5)), creux(etirer(boule(0.09, noir, 0, 0.44, 0.44), 1, 1.5, 0.5)));
  }
  /** Une cote qui enjambe la cachette d'un bord a l'autre. */
  const arceau = (l) => maille('arceau' + l, () => { const r = l / 2 - 0.5, pts = arc(0, 0, 1, 0, 180, 18).map(([x, y]) => [x * r, y * 1.75, 0]); return boyau(pts, pts.map((_, i) => 0.06 + 0.06 * Math.abs(i - 9) / 9), 7); }, os());

  // --- fortin : murs a creneaux ----------------------------------------------------------------------------------------------
  function fortin(role, { pierre, n }) {
    const m = brique(pierre), coiffe = taille(pierre), rangs = Math.round(HAUTEURS[role] / 0.25), assises = (l, k) => Array.from({ length: k }, (_, i) => bloc(l, 0.25, 0.6, m, 0, i * 0.25));
    if (role === 'coin') return groupe(rond(0.5, 0.56, 1.5, m, 0, 0, 0, 10), rond(0.58, 0.58, 0.14, coiffe, 0, 1.5, 0, 10), rond(0.04, 0.54, 0.5, couleur(pierre[0]), 0, 1.64, 0, 10));
    if (role === 'montant') return groupe(...assises(0.6, 4), bloc(0.72, 0.12, 0.72, coiffe, 0, 1), rond(0.1, 0.06, 0.16, fer(), 0, 1.12, 0, 8), poser(BATI.flamme(0.62), 0, 1.24, 0), eclat(0, 1.5, 0.1));
    return groupe(...assises(1, rangs), bloc(1.02, 0.08, 0.7, coiffe, 0, rangs * 0.25), ...(role === 'devant' || n % 2 ? [] : [bloc(0.46, 0.26, 0.6, m, 0, rangs * 0.25 + 0.08)]));
  }

  const FAMILLES = { ruine, rochers, palissade, carcasse, fourre, cristaux, depot, os: squelette, fortin };
  /** Une rangee d'enclos. sorte : `famille_vegetation` ; lignes : son rang depuis le fond ; taille : le nombre de rangees ; porte : la colonne de l'ouverture. */
  function cachette(o) {
    const [famille, semis] = o.sorte.split('_'), { l, lignes: j, porte, teinte = 0 } = o, d = X.des(j * 37 + teinte * 101 + l * 7 + 3), g = new T.Group(), couleurs = couleursDe(semis);
    for (let i = 0; i < l; i++) { const role = roleDe(i, o); if (!role) continue; const q = groupe(FAMILLES[famille](role, { ...couleurs, d, n: i * 3 + j * 5 + teinte * 2, s: role === 'montant' ? Math.sign(i - porte) : i ? 1 : -1 })); q.position.x = i - (l - 1) / 2; g.add(q); }
    if (famille === 'palissade' && j === 0) g.add(bache(l)); if (famille === 'os' && j === 0) g.add(crane()); if (famille === 'os' && j > 0 && j < o.taille - 1) g.add(arceau(l)); return g;
  }

  // --- autour d'un coffre -------------------------------------------------------------------------------------------------------
  const butte = (a) => K.matiere('butte' + a.sols.nu[1][1], () => X.MOTIFS.sable(a.sols.nu[1], 100)), rocs = (a, l) => l.map(([x, z, t], i) => poser(K.rocher(a.cote, i + 1, t), x, 0, z)), herbes = (a, l) => l.map(([x, z], i) => poser(K.herbes(i, a.sols.herbe[1].slice(0, 4)), x, 0, z));
  const pelle = () => pencher(groupe(rond(0.03, 0.03, 0.72, bois(), 0, 0.16, 0, 6), bloc(0.2, 0.05, 0.05, bois(), 0, 0.88), bloc(0.2, 0.26, 0.04, couleur('#8a94a0'), 0, -0.06)), 0, -0.26), bougie = (x, z, h) => groupe(rond(0.05, 0.06, h, couleur('#f3ead2'), x, 0.08, z, 7), bloc(0.05, 0.09, 0.05, lueur('#ffcf7c', 2.6), x, 0.08 + h, z)), piece = ([x, z]) => rond(0.055, 0.055, 0.025, lueur('#e8b23c', 1.05), x, 0.005, z, 8);
  const souche = () => groupe(rond(0.25, 0.31, 0.4, couleur('#5a4030'), 0, 0, 0, 9), rond(0.23, 0.23, 0.02, couleur('#c9a26a'), 0, 0.4, 0, 9), rond(0.12, 0.12, 0.02, couleur('#a67c4c'), 0, 0.41, 0, 9)), champignon = () => groupe(rond(0.04, 0.05, 0.14, couleur('#e8dcc2')), rond(0.02, 0.13, 0.1, couleur('#b8432f'), 0, 0.13, 0, 8));
  const glene = () => maille('glene', () => { const t = boyau(arc(0, 0, 0.17, 0, 360, 14), 0.05, 6); t.rotateX(Math.PI / 2); return t; }, corde());
  const ECRINS = {
    sable: (a) => [etirer(boule(0.5, butte(a), 0, 0, -0.06), 1.35, 0.42, 0.95), etirer(boule(0.3, butte(a), 0.62, 0, 0.16), 1.1, 0.5, 0.9), poser(pelle(), 0.6, 0.06, -0.04)],
    souche: (a) => [poser(souche(), -0.74, 0, -0.26), poser(champignon(), -0.62, 0, 0.16), ...herbes(a, [[0.56, -0.2], [0.5, 0.16], [-0.2, -0.42], [0.18, -0.44]])],
    rocs: (a) => [...rocs(a, [[-0.74, -0.3, 0.64], [0.72, -0.34, 0.56], [0.04, -0.76, 0.8], [0.62, 0.14, 0.28]]), ...herbes(a, [[-0.56, 0.12]])],
    epave: () => [pencher(bloc(1.15, 0.2, 0.07, boisSombre(), 0, 0.26, -0.56), -0.25, 0.14), pencher(bloc(0.9, 0.18, 0.07, bois(), 0.1, 0.56, -0.62), -0.25, -0.1), bloc(0.1, 0.96, 0.1, boisSombre(), -0.5, 0, -0.6), poser(glene(), 0.6, 0.05, 0.04), pencher(bloc(0.7, 0.05, 0.15, bois(), -0.3, 0.01, 0.4), 0, 0.03)],
    cristal: () => [[-0.66, -0.26, 0.62, 1], [0.7, -0.32, 0.74, 4], [0.02, -0.7, 0.66, 7]].map(([x, z, e, g]) => { const c = K.cristal(g); c.scale.setScalar(e); c.position.set(x, 0, z); return c; }),
    quai: () => [0.26, 0.02, -0.22].map((z) => bloc(1.06, 0.05, 0.16, bois(), 0, 0, z)).concat(poser(K.tonneau(), -0.72, 0, -0.32), sac(0.68, 0.14, -0.26)),
    bougies: (a) => [bloc(1.1, 0.08, 0.86, K.matiere('socle' + a.dalle[1], () => X.MOTIFS.roche(a.dalle, 27))), bougie(-0.48, 0.26, 0.2), bougie(-0.5, 0.04, 0.32), bougie(0.48, 0.22, 0.26), bougie(0.5, -0.06, 0.14), eclat(0, 0.75, 0.5, '#ffb45e', 6)],
    tapis: () => [bloc(1.16, 0.02, 0.9, couleur('#d9a24a')), bloc(1.04, 0.03, 0.78, couleur('#8f3a2f'))],
    abri: () => [], // l'enclos suffit
  };
  const EN_HAUTEUR = { sable: 0.06, quai: 0.05, bougies: 0.08, tapis: 0.03 }, PIECES = [[-0.36, 0.42], [-0.2, 0.52], [0.3, 0.44], [0.42, 0.34], [0.08, 0.5]];
  /** Le coffre et ce qui l'entoure. a : couleurs du lieu ; sorte : son decor. Les pieces tombees autour s'en vont avec le reste. */
  function coffre(a, { sorte = 'rocs' }) {
    const c = ILE3D.OBJETS.coffre(a), pieces = new T.Group(), g = groupe(...ECRINS[sorte](a), pieces, c); c.position.y = EN_HAUTEUR[sorte] || 0; if (sorte === 'sable') pencher(c, 0.05, 0.07);
    if (sorte === 'abri') pieces.add(...PIECES.map(piece)); g.userData = { ouvrir: (oui) => { c.userData.ouvrir(oui); pieces.visible = !oui; }, tourner: c.userData.tourner }; return g;
  }

  return { MODELES: { cachette }, coffre, FAMILLES, ECRINS };
})(THREE, TEXTURES, KIT, BATI, ILE3D);
