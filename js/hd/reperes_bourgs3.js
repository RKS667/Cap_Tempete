// Reperes des villages, troisieme serie (modeles originaux) : l'Ilot du Semaphore et les iles qui le suivent.
var REPERES_BOURGS3 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, boyau, maille, poser, laiton, fer, pierre, corde } = B;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; };
  /** Un dessin pose a plat sur le sol. l, p : sa taille en cases ; peindre(c, L, H) le dessine, 16 pixels par case. */
  function auSol(cle, l, p, peindre) {
    const m = K.materiau('ausol' + cle, () => new T.MeshLambertMaterial({ map: X.texture('ausol' + cle, () => X.sprite(l * 16, p * 16, (c) => peindre(c, l * 16, p * 16)), { repete: false }), transparent: true, alphaTest: 0.2 }));
    const q = B.maille('ausol' + cle, () => { const g = new T.PlaneGeometry(l, p); g.rotateX(-Math.PI / 2); return g; }, m); q.position.y = 0.035; q.castShadow = false; return groupe(q);
  }

  // --- Ilot du Semaphore ------------------------------------------------------------------------
  const VENTS = [['#c2352a', '#e8705a', 0, -1], ['#d99a2c', '#f4cc6a', 1, 0], ['#4f8a3a', '#86b85a', 0, 1], ['#2f6f98', '#62a4c4', -1, 0]];
  /** Une rose des vents peinte sur les planches : quatre pointes, quatre couleurs. */
  const rose_vents = () => auSol('rosevents', 6, 5, (c, L, H) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
      const u = (x + 0.5 - L / 2) / (L / 2), v = (y + 0.5 - H / 2) / (H / 2), r = Math.hypot(u, v); let t = (r > 0.9 && r < 0.97) || (r > 0.46 && r < 0.49) ? '#f0e2c0' : null;
      [[0.7071, -0.7071], [0.7071, 0.7071], [-0.7071, 0.7071], [-0.7071, -0.7071]].forEach(([dx, dy]) => { const long = u * dx + v * dy, cote = u * dy - v * dx; if (long > 0 && Math.abs(cote) < 0.12 * (1 - long / 0.62)) t = cote > 0 ? '#f6ecd2' : '#c8b48c'; });
      VENTS.forEach(([sombre, clair, dx, dy]) => { const long = u * dx + v * dy, cote = u * dy - v * dx; if (long > 0 && Math.abs(cote) < 0.19 * (1 - long / 0.88)) t = cote > 0 ? clair : sombre; }); if (r < 0.07) t = '#f0e2c0';
      if (t) { c.fillStyle = t; c.fillRect(x, y, 1, 1); }
    }
  });
  const pavillon = (teinte, x, y, l = 0.62) => { const f = DRAPEAUX3D.uni(teinte, l, 0.44); f.position.set(x, y, 0); return f; };
  /** Le grand mat des Quatre-Vents. teinte 1 : le vert et le rouge sont hisses. */
  function grand_mat({ teinte = 0 }) {
    const g = groupe(rond(0.42, 0.5, 0.26, pierre(), 0, 0, 0, 10), rond(0.09, 0.14, 4.3, bois(), 0, 0.2, 0, 8), rond(0.13, 0.13, 0.08, laiton(), 0, 1.5, 0, 8), rond(0.13, 0.13, 0.08, laiton(), 0, 3.1, 0, 8), bloc(1.9, 0.09, 0.09, boisSombre(), 0, 3.6), boule(0.13, laiton(), 0, 4.56, 0));
    [[-0.9, -0.5], [0.9, 0.5]].forEach(([x, z]) => g.add(penche(bloc(0.022, 3.5, 0.022, corde(), x * 0.98, 0.1, z * 0.1), 0, 0))); if (!teinte) return g;
    const toiles = [pavillon('#4f9a3a', 0.12, 3.2, 0.78), pavillon('#d0402e', 0.12, 2.6, 0.78)]; g.add(...toiles); return g;
  }
  const CARREAUX = 8, PIONS = [[1, 6, 0], [3, 6, 0], [6, 5, 0], [4, 7, 0], [2, 1, 1], [5, 2, 1], [6, 1, 1], [3, 4, 2]];
  /** Une partie de dames en plein milieu. teinte 0 : onze ans de poussiere ; 1 : la partie a repris. Deux cases de large. */
  function damier({ teinte = 0 }) {
    const plateau = MOBILIER.tableau('damier' + teinte, 30, 30, (c) => { for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) { const i = Math.floor((x - 1) / 3.5), j = Math.floor((y - 1) / 3.5); c.fillStyle = x < 1 || y < 1 || x > 28 || y > 28 ? '#5a3a24' : (i + j) % 2 ? (teinte ? '#4a2c20' : '#8a7a6c') : (teinte ? '#f0dcb0' : '#d8ccb4'); c.fillRect(x, y, 1, 1); } }); plateau.rotation.x = -Math.PI / 2; plateau.position.set(0, 0.75, 0.49);
    const pion = ([x, y, k]) => { const q = rond(0.045, 0.05, k === 2 ? 0.07 : 0.035, couleur(k ? '#2a2026' : '#f6ecd4'), -0.41 + x * 0.117, 0.74, -0.39 + y * 0.117, 9); return q; };
    return groupe(bloc(1.74, 0.09, 1.02, bois(), 0, 0.64), ...[[-0.76, -0.4], [0.76, -0.4], [-0.76, 0.4], [0.76, 0.4]].map(([x, z]) => bloc(0.1, 0.64, 0.1, boisSombre(), x, 0, z)), plateau, ...PIONS.map(pion), rond(0.05, 0.04, 0.15, couleur('#d8705a'), 0.68, 0.73, -0.2, 8), ...(teinte ? [rond(0.05, 0.04, 0.15, couleur('#7ab0c8'), -0.68, 0.73, 0.22, 8)] : []));
  }
  /** Une boite de conserve et son bout de ficelle : la moitie d'un telephone. */
  const boite_fil = () => groupe(penche(rond(0.13, 0.13, 0.3, laiton(), 0.02, 0, 0, 11), 0, Math.PI / 2 - 0.1).translateY(-0.12), poser(penche(rond(0.1, 0.1, 0.02, couleur('#3a2c24'), 0, 0, 0, 11), 0, Math.PI / 2), -0.17, 0.15, 0, 0), maille('ficelle', () => boyau([[0.14, 0.14, 0], [0.26, 0.04, 0.06], [0.36, 0.03, 0.16], [0.28, 0.03, 0.26], [0.12, 0.03, 0.24], [0.02, 0.03, 0.3]], 0.02, 5), corde()));
  /** Ce qu'il y avait derriere la quarante-septieme porte. */
  const balai_seau = () => groupe(penche(bloc(0.05, 1.3, 0.05, bois(), -0.16, 0.2, -0.1), -0.14, 0.12), poser(rond(0.07, 0.19, 0.32, couleur('#d9b45a'), 0, 0, 0, 8), -0.16, 0, -0.02, 0), bloc(0.2, 0.05, 0.14, couleur('#b0503d'), -0.16, 0.28, -0.04), rond(0.2, 0.15, 0.3, fer(), 0.24, 0, 0.12, 12), rond(0.17, 0.17, 0.02, couleur('#6fa4b8'), 0.24, 0.26, 0.12, 12));
  /** La corde a linge qui parle : chaussette rouge, drap blanc, deux culottes vertes. teinte 1 : sans les vertes. Trois cases de large. */
  function linge_code({ teinte = 0 }) {
    const rouge = couleur('#d0402e'), vert = couleur('#4f9a3a'), pieces = [groupe(bloc(0.18, 0.46, 0.03, rouge, -1.04, 1.02), bloc(0.32, 0.16, 0.03, rouge, -0.97, 0.92)), bloc(0.86, 0.72, 0.02, couleur('#f6f2e6'), -0.32, 0.78), ...(teinte ? [] : [0.5, 1.02].map((x) => groupe(bloc(0.4, 0.2, 0.03, vert, x, 1.28), bloc(0.16, 0.14, 0.03, vert, x - 0.12, 1.14), bloc(0.16, 0.14, 0.03, vert, x + 0.12, 1.14))))];
    const g = groupe(...[-1.34, 1.34].map((x) => bloc(0.09, 1.7, 0.09, boisSombre(), x, 0)), bloc(2.68, 0.025, 0.025, corde(), 0, 1.5), ...pieces); g.userData.tourner = (t) => pieces.forEach((q, i) => { q.rotation.x = Math.sin(t * 2.38 + i * 1.1) * 0.09; }); return g;
  }

  // --- Ruines d'Ambrelune -----------------------------------------------------------------------
  const ambre = () => K.materiau('ambrebourg', () => new T.MeshLambertMaterial({ color: '#e8922e', emissive: '#b4560e', emissiveIntensity: 0.55 })), ambreVif = () => lueur('#ffb648', 1.45), PHASES = [0.26, 0.5, 0.76, 1];
  const ETEINTE = ['#2f2a38', '#6b6270', '#5a5260', '#4a4250'], ALLUMEE = ['#4a3348', '#ffcf6a', '#f0a83c', '#c98f3a'];
  /** Une lune de rayon R, eclairee sur une part f. tons : la nuit, le jour, les taches, le bord. */
  function peindreLune(c, R, f, [nuit, jour, tache, bord]) {
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const r = Math.hypot(x, y); if (r > R + 0.3) continue; const demi = Math.sqrt(Math.max(0, R * R - y * y)), vif = f === 1 || x > Math.cos(Math.PI * f) * demi; c.fillStyle = r > R - 1.6 ? bord : !vif ? nuit : (x * 3 + y * 5 + 99) % 11 < 2 && r < R * 0.7 ? tache : jour; c.fillRect(x + R + 1, y + R + 1, 1, 1); }
  }
  /** Une lampe de place en forme de lune. teinte : la phase, du croissant a la pleine lune ; sorte 1 : elle est allumee. */
  function lune_phase({ teinte = 0, sorte = 0 }) {
    const d = MOBILIER.tableau('phase' + teinte + sorte, 26, 26, (c) => peindreLune(c, 12, PHASES[teinte % 4], sorte ? ALLUMEE : ETEINTE), sorte ? 1.55 : 0); d.position.set(0, 1.5, 0.09);
    const g = groupe(rond(0.3, 0.4, 0.22, pierre(), 0, 0, 0, 10), rond(0.07, 0.09, 1.3, fer(), 0, 0.2, 0, 8), poser(penche(rond(0.5, 0.5, 0.12, fer(), 0, 0, 0, 20), Math.PI / 2), 0, 1.91, -0.05), d, boule(0.07, laiton(), 0, 2.46, 0)); if (sorte) g.userData.lampe = [0, 1.9, 0.7, '#ffb648', 9]; return g;
  }
  const RAYONS = 8;
  /** Un parapluie ouvert, pose sur la tranche. */
  function parapluie({ teinte = 0 }) {
    const t = ['#c8342a', '#3a6a9c'][teinte % 2], toile = maille('parapluie', () => { const pos = [], idx = [], bord = Array.from({ length: RAYONS }, (_, i) => { const a = i / RAYONS * 2 * Math.PI; return [Math.cos(a) * 0.62, i % 2 ? 0.02 : -0.02, Math.sin(a) * 0.62]; }); bord.forEach((p, i) => { const q = bord[(i + 1) % RAYONS], n = pos.length / 3; pos.push(0, 0.34, 0, ...p, ...q); idx.push(n, n + 2, n + 1); }); return B.enveloppe(pos, null, Array.from({ length: pos.length / 3 }, () => [0, 0]).flat(), idx); }, K.materiau('toileparapluie' + t, () => new T.MeshLambertMaterial({ color: t, side: T.DoubleSide, flatShading: true })));
    const q = groupe(toile, bloc(0.035, 0.98, 0.035, boisSombre(), 0, -0.6), maille('crosse', () => boyau(B.arc(0.09, -0.6, 0.09, 180, 360, 7), 0.026, 5), bois()), rond(0.02, 0.03, 0.12, laiton(), 0, 0.33, 0, 6)); q.position.set(0, 0.62, 0); q.rotation.set(0.5, 0.3, -0.75); return groupe(q);
  }
  /** Un cerf-volant en plein ciel, tenu par un fil. Une lune qui rit y est peinte. */
  function cerf_volant() {
    const losange = MOBILIER.tableau('cerfvolant', 34, 44, (c) => { for (let y = 0; y < 44; y++) { const w = y < 15 ? y / 15 * 16 : (44 - y) / 29 * 16; for (let x = -Math.floor(w); x <= w; x++) { const q = (x < 0) !== (y < 15), bord = Math.abs(x) > w - 1.6; c.fillStyle = bord ? '#fff0c4' : q ? '#d8472e' : '#f0b03c'; c.fillRect(17 + x, y, 1, 1); } } c.fillStyle = '#5a2418'; [[12, 13, 3, 2], [19, 13, 3, 2], [12, 20, 2, 2], [14, 22, 6, 2], [20, 20, 2, 2]].forEach((q) => c.fillRect(...q)); }, 1.02);
    const queue = [0, 1, 2, 3, 4].map((i) => bloc(0.2 - i * 0.02, 0.07, 0.02, couleur(i % 2 ? '#3f9ab0' : '#d8472e'), 0, -0.22 - i * 0.2)), vol = groupe(losange, ...queue); vol.position.set(0.7, 2.5, -0.2);
    const fil = maille('filcerf', () => boyau([[0, 0.5, 0], [0.22, 1.1, -0.04], [0.46, 1.9, -0.1], [0.7, 2.9, -0.18]], 0.012, 4), corde()), g = groupe(fil, vol, bloc(0.16, 0.5, 0.16, boisSombre())); g.userData.tourner = (t) => { vol.position.x = 0.7 + Math.sin(t * 1.61) * 0.12; vol.position.y = 2.5 + Math.sin(t * 2.33) * 0.1; vol.rotation.z = Math.sin(t * 1.61) * 0.16; queue.forEach((q, i) => { q.position.x = Math.sin(t * 3.85 + i * 0.9) * 0.05 * (i + 1); }); }; return g;
  }
  /** La bouilloire. De temps en temps, elle sautille. */
  function bouilloire() {
    const m = couleur('#7f9aa0'), corps = groupe(boule(0.24, m, 0, 0.26, 0), rond(0.19, 0.22, 0.08, m, 0, 0.02, 0, 12), rond(0.13, 0.13, 0.05, laiton(), 0, 0.46, 0, 10), boule(0.045, laiton(), 0, 0.54, 0), maille('anse', () => boyau(B.arc(0, 0.38, 0.23, 20, 160, 9), 0.024, 5), fer()), penche(rond(0.035, 0.06, 0.26, m, 0.22, 0.26, 0, 7), 0, -0.85)), g = groupe(corps); g.userData.tourner = (t) => { const u = (t / 1000) % 2.4; corps.position.y = u < 0.36 ? Math.sin(u / 0.36 * Math.PI) * 0.16 : 0; corps.rotation.z = u < 0.36 ? Math.sin(u / 0.18 * Math.PI) * 0.12 : 0; }; return g;
  }
  /** Tout ce qui est revenu, en tas, avec une etiquette a chaque chose. Deux cases de large. */
  function pile_retours() {
    const etiquette = (x, y, z) => penche(bloc(0.13, 0.09, 0.012, couleur('#f6ead0'), x, y, z), 0, 0.2), q = groupe(bloc(0.86, 0.5, 0.62, bois(), -0.42, 0, -0.06), bloc(0.7, 0.42, 0.56, boisSombre(), 0.44, 0, -0.04), bloc(0.56, 0.34, 0.44, bois(), -0.3, 0.5, -0.08));
    q.add(bloc(0.16, 0.34, 0.18, couleur('#5a3424'), 0.28, 0.42, 0.02), bloc(0.3, 0.12, 0.18, couleur('#5a3424'), 0.34, 0.42, 0.04), rond(0.2, 0.2, 0.05, couleur('#d8b86a'), -0.36, 0.84, 0, 12), rond(0.11, 0.12, 0.13, couleur('#d8b86a'), -0.36, 0.87, 0, 10), boule(0.13, couleur('#6fa4b8'), 0.62, 0.53, 0.02), rond(0.05, 0.07, 0.14, laiton(), 0.62, 0.64, 0.02, 8), penche(bloc(0.05, 0.92, 0.05, couleur('#3a6a9c'), -0.92, 0, 0.12), 0, -0.14), poser(penche(rond(0.16, 0.16, 0.06, laiton(), 0, 0, 0, 14), Math.PI / 2), 0.02, 0.66, 0.16));
    q.add(etiquette(-0.5, 0.26, 0.262), etiquette(0.5, 0.2, 0.25), etiquette(-0.22, 0.64, 0.15), etiquette(0.42, 0.62, 0.12)); return q;
  }
  const PRISES = ['#3a2018', '#6a4a9c', '#4f7a3a', '#dff2ff'];
  /** Une larme d'ambre, avec quelque chose dedans. teinte : une fourmi, une plume, une graine, une goutte de pluie. */
  function larme_ambre({ teinte = 0 }) {
    const m = K.materiau('larme', () => new T.MeshLambertMaterial({ color: '#f0a040', emissive: '#c8640e', emissiveIntensity: 0.5, transparent: true, opacity: 0.78 })), d = couleur(PRISES[teinte % 4]), dedans = [groupe(boule(0.035, d, -0.05), boule(0.03, d, 0), boule(0.036, d, 0.05)), penche(bloc(0.03, 0.17, 0.02, d, 0, -0.08), 0, 0.5), boule(0.055, d), boule(0.04, d)][teinte % 4]; dedans.position.set(0, 0.22, 0.13);
    return groupe(boule(0.2, m, 0, 0.21, 0), rond(0.01, 0.15, 0.24, m, 0, 0.32, 0, 10), dedans, rond(0.26, 0.3, 0.04, couleur('#5a4632'), 0, 0, 0, 10));
  }
  /** Un rocher ou l'ambre affleure. */
  const veine_ambre = () => { const r = K.matiere('veinebourg', () => X.MOTIFS.roche(['#2c2030', '#463446', '#64505c', '#8a7274'], 19)); return groupe(boule(0.5, r, -0.06, 0.24, 0), boule(0.36, r, 0.36, 0.18, 0.1), boule(0.32, r, -0.4, 0.2, 0.12), ...[[[-0.34, 0.5, 0.34], [-0.1, 0.62, 0.38], [0.1, 0.5, 0.44], [0.3, 0.42, 0.42]], [[-0.1, 0.62, 0.38], [-0.02, 0.38, 0.5], [0.12, 0.2, 0.5]]].map((l, i) => maille('filon' + i, () => boyau(l, 0.045, 5), ambreVif())), ...[[-0.02, 0.76, 0], [0.42, 0.52, 0.12]].map(([x, y, z], i) => penche(rond(0.01, 0.09, 0.32, ambre(), x, y - 0.06, z, 5), 0.2, i ? -0.4 : 0.3)), A.lampeA(0, 0.7, 0.6, '#ff9a3c', 5)); };
  /** La porte aux quatre disques. teinte 1 : elle est ouverte. Deux cases de large. */
  function porte_phases({ teinte = 0 }) {
    const p = K.matiere('portelune', () => X.MOTIFS.roche(['#3a2c3c', '#5a4656', '#7e6870', '#a88e8c'], 23)), disques = [-0.72, -0.24, 0.24, 0.72].map((x, i) => { const d = MOBILIER.tableau('disque' + i + teinte, 14, 14, (c) => peindreLune(c, 6, [0.001, ...PHASES.slice(0, 2), 1][i], teinte ? ALLUMEE : ETEINTE), teinte ? 1.5 : 0); d.position.set(x, 1.86, 0.31); return d; });
    return groupe(bloc(0.36, 1.8, 0.56, p, -0.86), bloc(0.36, 1.8, 0.56, p, 0.86), bloc(2.2, 0.62, 0.6, p, 0, 1.74), bloc(1.5, 0.2, 0.44, p, 0, 2.36), teinte ? bloc(1.36, 1.74, 0.06, lueur('#ff9a38', 0.95), 0, 0, -0.2) : groupe(bloc(1.36, 1.74, 0.2, p, 0, 0, 0.04), bloc(0.03, 1.66, 0.02, couleur('#241828'), 0, 0.04, 0.15), ...[-0.34, 0.34].map((x) => poser(penche(rond(0.16, 0.16, 0.05, laiton(), 0, 0, 0, 14), Math.PI / 2), x, 0.86, 0.14))), ...disques, ...(teinte ? [A.lampeA(0, 1, 0.6, '#ffa040', 9)] : []));
  }
  /** La botte. Elle attend son tour, et tape du talon. */
  function botte() {
    const m = couleur('#7a4428'), c = groupe(bloc(0.2, 0.36, 0.2, m, -0.06, 0.06), bloc(0.36, 0.15, 0.19, m, 0.04, 0.04), bloc(0.24, 0.06, 0.23, couleur('#a86a3c'), -0.06, 0.38), bloc(0.38, 0.04, 0.2, couleur('#2a1c1c'), 0.04), bloc(0.02, 0.2, 0.12, couleur('#f0dcae'), 0.05, 0.16)), g = groupe(c); g.userData.tourner = (t) => { const u = (t / 1000) % 1.9; c.position.y = u < 0.22 ? Math.sin(u / 0.22 * Math.PI) * 0.07 : u > 0.3 && u < 0.52 ? Math.sin((u - 0.3) / 0.22 * Math.PI) * 0.07 : 0; }; return g;
  }
  /** Une dalle gravee, presque toute mangee par la mousse. Deux cases de large. */
  function dalle_mousse() {
    const p = K.matiere('dallemousse', () => X.MOTIFS.roche(['#5a4656', '#7e6870', '#a88e8c', '#ccb4a8'], 29)), mousse = couleur('#8a9a3c'), clair = couleur('#b8c458'), grave = MOBILIER.tableau('gravure', 52, 24, (c) => { const d = X.des(77); c.fillStyle = '#4a3444'; for (let y = 3; y < 20; y += 6) for (let x = 4; x < 46; x += 2 + Math.floor(d() * 3)) c.fillRect(x, y + Math.floor(d() * 2), 1 + Math.floor(d() * 2), 3); c.fillStyle = '#ffc060'; c.fillRect(20, 19, 2, 4); c.fillRect(19, 18, 1, 2); c.fillRect(22, 18, 1, 2); c.fillRect(28, 18, 1, 5); c.fillRect(32, 18, 1, 5); c.fillRect(29, 19, 1, 1); c.fillRect(31, 19, 1, 1); c.fillRect(30, 20, 1, 1); }); grave.position.set(0, 0.36, 0.2);
    return groupe(bloc(1.8, 1.24, 0.34, p), bloc(1.96, 0.16, 0.6, p), grave, ...[[-0.8, 1.22, 0.3], [-0.5, 1.28, 0.24], [0.74, 1.24, 0.28], [-0.86, 0.2, 0.26], [0.86, 0.18, 0.3], [0.5, 1.3, 0.18]].map(([x, y, r], i) => { const q = boule(r, i % 2 ? clair : mousse, x, y, 0.08); q.scale.y = 0.45; return q; }), A.lampeA(0, 1, 0.7, '#ffb050', 5));
  }
  const courges = () => groupe(LOGIS.courge(0.34, 0, -0.16, 0), LOGIS.courge(0.25, 1, 0.3, 0.12), LOGIS.courge(0.2, 2, 0.06, 0.32), LOGIS.courge(0.17, 1, -0.38, 0.3));

  return { rose_vents, grand_mat, damier, boite_fil, balai_seau, linge_code, lune_phase, parapluie, cerf_volant, bouilloire, pile_retours, larme_ambre, veine_ambre, porte_phases, botte, dalle_mousse, courges };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
