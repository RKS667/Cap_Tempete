// Reperes des villages, quatrieme serie (modeles originaux) : le Sablier, la Voliere, les Veilleurs et le Cimetiere des Coques.
var REPERES_BOURGS4 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, boyau, maille, poser, laiton, fer, pierre, corde } = B, { surface, enLigne, oiselet } = LOGIS;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, debout = (r, e, m, x, y, z, n = 14) => poser(penche(rond(r, r, e, m, 0, 0, 0, n), Math.PI / 2), x, y, z);

  // --- Dunes du Sablier -------------------------------------------------------------------------
  /** Un tres vieux palmier, et une balancoire a sa branche. */
  function grand_palmier() {
    const tronc = K.matiere('troncpalmier', () => X.MOTIFS.planche(['#5a3a24', '#7d5636', '#a0744a', '#c49664'], 21)), fut = maille('futpalmier', () => boyau([[0, 0, 0], [0.12, 0.8, 0], [0.18, 1.6, 0], [0.12, 2.4, 0], [-0.04, 3.1, 0]], [0.26, 0.21, 0.18, 0.16, 0.14], 8), tronc), g = groupe(fut);
    const tete = VEGETAL3D.palmes(); tete.position.set(-0.04, 3.08, 0); tete.scale.setScalar(1.3); g.add(tete);
    [[0.1, 2.96, 0.12], [-0.18, 2.94, 0.08], [-0.02, 2.9, -0.14]].forEach(([x, y, z]) => g.add(boule(0.11, couleur('#7a4a24'), x, y, z))); const siege = groupe(bloc(0.5, 0.05, 0.22, bois(), 0, -1.72), bloc(0.02, 1.72, 0.02, corde(), -0.22, -1.72), bloc(0.02, 1.72, 0.02, corde(), 0.22, -1.72)); siege.position.set(0.86, 2.24, 0.12);
    g.add(maille('branchepalmier', () => boyau([[0.14, 2, 0.02], [0.5, 2.2, 0.08], [1.16, 2.26, 0.12]], 0.05, 5), tronc), siege); g.userData.tourner = (t) => { siege.rotation.x = Math.sin(t * 1.43) * 0.14; }; return g;
  }
  /** Une graine tout juste plantee : trois jours de courage. */
  const pousse = () => groupe(rond(0.12, 0.3, 0.12, couleur('#8a5a38'), 0, 0, 0, 10), bloc(0.035, 0.26, 0.035, couleur('#5f8a3a'), 0, 0.1), penche(bloc(0.2, 0.03, 0.09, couleur('#8fb85c'), 0.1, 0.32), 0, 0.5), penche(bloc(0.18, 0.03, 0.09, couleur('#6fa048'), -0.09, 0.28), 0, -0.5));
  /** Le puits, bouche jusqu'a la margelle par trente ans de cailloux. */
  const puits_comble = () => groupe(B.MODELES.puits(), ...[[0, 0], [0.18, 0.08], [-0.18, 0.06], [0.06, -0.18], [-0.1, -0.14], [0.14, 0.2], [-0.08, 0.22]].map(([x, z], i) => { const q = boule(0.12 + (i % 3) * 0.02, couleur(['#a08c78', '#c4ae92', '#7e6c5e'][i % 3]), x, 0.54 + (i === 0) * 0.08, z); q.scale.y = 0.7; return q; }));
  const PLATS = ['#c8553d', '#e8c04a', '#6fa048', '#b06a3a', '#f0dcae', '#8a4a6a'];
  /** La table de midi. teinte 0 : les assiettes attendent depuis trente ans ; 1 : on est servi. Six cases de long. */
  function table_longue({ teinte = 0 }) {
    const nappe = couleur(teinte ? '#fbf4e2' : '#d8c8a4'), g = groupe(bloc(5.8, 0.08, 0.9, bois(), 0, 0.6), bloc(5.86, 0.03, 0.72, nappe, 0, 0.68), bloc(5.86, 0.22, 0.02, nappe, 0, 0.48, 0.44), ...[-2.6, -0.9, 0.9, 2.6].map((x) => bloc(0.12, 0.6, 0.7, boisSombre(), x, 0)));
    enLigne(7, 5.1, (x, i) => { g.add(rond(0.15, 0.11, 0.035, couleur('#f6f2e6'), x, 0.71, 0.14, 12), bloc(0.02, 0.02, 0.2, laiton(), x + 0.2, 0.71, 0.14)); if (teinte) g.add(rond(0.05, 0.12, 0.07, couleur(PLATS[i % 6]), x, 0.74, 0.14, 9), rond(0.05, 0.04, 0.13, couleur('#8a4a3a'), x - 0.19, 0.71, -0.06, 8)); else if (i % 2) g.add(rond(0.02, 0.1, 0.05, couleur('#e4b878'), x, 0.74, 0.14, 8)); return null; });
    if (teinte) g.add(rond(0.3, 0.22, 0.16, laiton(), -1.3, 0.71, -0.16, 14), boule(0.2, couleur('#b8683a'), -1.3, 0.92, -0.16), rond(0.28, 0.3, 0.05, bois(), 1.3, 0.71, -0.16, 14), rond(0.18, 0.24, 0.18, couleur('#f0dcae'), 1.3, 0.76, -0.16, 12)); return g;
  }
  /** L'horloge de la place, sur son pied. teinte 0 : midi moins dix ; 1 : midi. Deux cases de large. */
  function horloge_place({ teinte = 0 }) {
    const face = MOBILIER.tableau('horlogeplace' + teinte, 40, 40, (c) => { for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) { const r = Math.hypot(x, y); if (r > 19.4) continue; c.fillStyle = r > 17 ? '#8a5a24' : r > 15.4 ? '#e8b85a' : '#fbf0d0'; c.fillRect(20 + x, 20 + y, 1, 1); } for (let h = 0; h < 12; h++) { const a = h / 12 * 6.283; c.fillStyle = h % 3 ? '#8a6a44' : '#5a2a1c'; c.fillRect(Math.round(20 + Math.sin(a) * 13) - 1, Math.round(20 - Math.cos(a) * 13) - 1, h % 3 ? 2 : 3, h % 3 ? 2 : 3); } const aiguille = (a, l, e) => { for (let i = -2; i < l; i++) c.fillRect(Math.round(20 + Math.sin(a) * i - e / 2), Math.round(20 - Math.cos(a) * i - e / 2), e, e); }; c.fillStyle = '#3a2018'; aiguille(teinte ? 0 : -0.087, 8, 3); aiguille(teinte ? 0 : -1.047, 12, 2); }, 1.05);
    face.position.set(0, 2, 0.32); const b = K.matiere('horlogebois', () => X.MOTIFS.planche(['#5a2f22', '#7d452e', '#a3623f', '#c98a57'], 45));
    return groupe(rond(0.72, 0.86, 0.24, pierre(), 0, 0, 0, 12), bloc(0.72, 1.7, 0.5, b, 0, 0.2), bloc(0.86, 0.12, 0.62, b, 0, 1.86), debout(0.7, 0.44, b, 0, 2.62, -0.16, 20), face, bloc(0.4, 0.86, 0.04, boisSombre(), 0, 0.44, 0.26), rond(0.09, 0.09, 0.03, laiton(), 0, 0.6, 0.3, 10), bloc(0.02, 0.5, 0.02, laiton(), 0, 0.66, 0.29), rond(0.02, 0.22, 0.34, laiton(), 0, 3.3, 0, 8), boule(0.08, laiton(), 0, 3.7), ...[-1, 1].map((s) => maille('volutehorloge' + s, () => boyau(B.arc(s * 0.62, 0.42, 0.24, s > 0 ? 90 : -90, s > 0 ? 330 : 150, 9), 0.05, 5), laiton())));
  }
  /** La grande manivelle qui retourne le temps. */
  function manivelle() {
    const roue = groupe(debout(0.62, 0.1, bois(), 0, 0, -0.05, 18), debout(0.46, 0.12, boisSombre(), 0, 0, -0.06, 18), ...[0, 1, 2, 3, 4, 5].map((i) => { const q = bloc(0.09, 1.5, 0.08, laiton(), 0, -0.75); q.position.z = 0.02; const h = groupe(q); h.rotation.z = i / 6 * Math.PI; return h; }), debout(0.13, 0.2, laiton(), 0, 0, -0.04)); roue.position.set(0, 1.12, 0.12);
    const g = groupe(bloc(0.9, 0.16, 0.6, pierre()), bloc(0.24, 1.1, 0.24, boisSombre(), 0, 0.1, -0.14), roue); g.userData.tourner = (t) => { roue.rotation.z = Math.sin(t / 1900) * 0.5; }; return g;
  }
  /** Une porte toute seule, debout dans le sable, sans mur autour. Derriere, il fait un autre jour. */
  const porte_seule = () => { const battant = groupe(bloc(0.74, 1.66, 0.07, couleur('#2f7484'), 0.37), bloc(0.5, 0.5, 0.09, couleur('#1f5a68'), 0.37, 0.96), bloc(0.5, 0.5, 0.09, couleur('#1f5a68'), 0.37, 0.24), boule(0.05, laiton(), 0.64, 0.84, 0.06)); battant.position.set(-0.4, 0.04, 0.1); battant.rotation.y = -1.05; const jour = bloc(0.8, 1.7, 0.03, lueur('#fff0b8', 1.25), 0, 0.04, -0.06); jour.castShadow = false; return groupe(bloc(0.16, 1.9, 0.26, boisSombre(), -0.5), bloc(0.16, 1.9, 0.26, boisSombre(), 0.5), bloc(1.3, 0.18, 0.32, boisSombre(), 0, 1.76), bloc(1.1, 0.06, 0.5, pierre()), jour, battant, A.lampeA(0, 1, 0.7, '#ffe6a0', 9)); };
  /** Le sable a mange la moitie de quelque chose. sorte : une brouette, une cloture, une cheminee. Deux cases de large. */
  function congere({ sorte = 0 }) {
    const s = K.matiere('sableville', () => X.MOTIFS.sable(['#c47a3e', '#d9954f', '#e9b168', '#f4ca88', '#fbe2b0'], 8)), tas = groupe(rond(0.16, 0.78, 0.46, s, -0.2, 0, 0, 14), rond(0.1, 0.56, 0.32, s, 0.44, 0, 0.12, 12)); tas.scale.z = 0.62; const g = groupe(tas);
    g.add(...[[penche(bloc(0.06, 0.9, 0.06, bois(), 0.3, 0.1, 0.02), 0, -0.9), debout(0.22, 0.06, fer(), -0.24, 0.44, 0.16)], [bloc(0.1, 0.72, 0.08, bois(), -0.5, 0.1), penche(bloc(0.1, 0.66, 0.08, bois(), 0.1, 0.16), 0, 0.24), bloc(0.9, 0.08, 0.05, bois(), -0.2, 0.5, 0.05)], [bloc(0.32, 0.72, 0.32, surface('brique', ['#5a3428', '#80503a', '#a8705a', '#c89478'], 4), -0.2, 0.16, -0.06), bloc(0.4, 0.09, 0.4, couleur('#4a3436'), -0.2, 0.86, -0.06)]][sorte % 3]); return g;
  }

  // --- Voliere Grise ----------------------------------------------------------------------------
  /** Un pigeonnier sur pied : des trous ronds, des perchoirs, un chapeau de paille. */
  function pigeonnier({ teinte = 0 }) {
    const m = surface('planche', [['#5f6670', '#7c848c', '#9ea4a6', '#c4c6c0'], ['#6a5038', '#8c6c4c', '#b08c64', '#d2b288']][teinte % 2]), noir = couleur('#2a2430'), g = groupe(rond(0.4, 0.5, 0.2, pierre(), 0, 0, 0, 9), rond(0.13, 0.17, 1, boisSombre(), 0, 0.1, 0, 8), rond(0.7, 0.62, 0.1, bois(), 0, 1.04, 0, 12), rond(0.58, 0.58, 1.3, m, 0, 1.12, 0, 12), rond(0.04, 0.86, 0.72, surface('chaume', ['#6a5a34', '#948048', '#bca866', '#dccc92']), 0, 2.38, 0, 12));
    [[-0.26, 1.5], [0.26, 1.5], [0, 1.92], [-0.3, 2.06], [0.3, 2.06]].forEach(([x, y], i) => { const z = Math.sqrt(0.34 - x * x) + 0.005; g.add(debout(0.12, 0.04, noir, x, y, z - 0.02, 12), bloc(0.04, 0.04, 0.2, bois(), x, y - 0.18, z + 0.06)); if (i % 2 === 0) g.add(poser(oiselet(i + teinte), x, y - 0.14, z + 0.14, i ? 0.6 : -0.4)); }); return g;
  }
  /** Un nid ou l'on dormirait a trois. sorte 1 : il y a un oeuf dedans. Trois cases de large. */
  function nid_geant({ sorte = 0 }) {
    const p = surface('chaume', ['#4a3424', '#6a4e34', '#8f6e48', '#b8945e'], 23), g = groupe(rond(1.34, 0.96, 0.5, p, 0, 0, 0, 18), rond(1.06, 1.06, 0.03, couleur('#c8a870'), 0, 0.5, 0, 18)); g.scale.z = 0.72;
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + (i % 3) * 0.1, q = bloc(0.7 + (i % 4) * 0.12, 0.05, 0.05, couleur(['#6a4e34', '#8f6e48', '#b8945e', '#4a3424'][i % 4]), 0, 0); const h = groupe(q); h.position.set(Math.cos(a) * 1.2, 0.4 + (i % 5) * 0.05, Math.sin(a) * 1.2); h.rotation.set(0, -a + 1.4 + (i % 3) * 0.2, (i % 2 ? 1 : -1) * 0.16); g.add(h); }
    [['#e0b050', -0.7, 0.4], ['#dfe6ec', 0.8, 0.3], ['#c8553d', 0.4, 0.62], ['#8ad0d8', -0.3, 0.6]].forEach(([t, x, z]) => g.add(bloc(0.12, 0.12, 0.05, couleur(t), x, 0.54, z))); [[-0.5, -0.3], [0.5, -0.2], [0, 0.4]].forEach(([x, z], i) => g.add(penche(bloc(0.36, 0.02, 0.1, couleur(['#ffffff', '#d8e0e8', '#f0e8d8'][i]), x, 0.53, z), 0, 0.12))); if (sorte) { const o = oeuf({}); o.position.y = 0.42; o.scale.setScalar(1.3); g.add(o); } return g;
  }
  const COQUILLE = ['#e8e0cc', '#cfe0e4', '#f0d8b8'];
  /** Un oeuf bien trop gros. Il remue un peu. */
  function oeuf({ teinte = 0 }) {
    const m = K.matiere('coquille' + teinte % 3, () => { const d = X.des(17 + teinte), t = X.creerToile(32, 32), c = t.getContext('2d'); c.fillStyle = COQUILLE[teinte % 3]; c.fillRect(0, 0, 32, 32); for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#a88c6a' : '#8a7458'; c.fillRect(Math.floor(d() * 31), Math.floor(d() * 31), 1 + (i % 3 === 0), 1 + (i % 4 === 0)); } return t; }), o = maille('formeoeuf', () => { const g = new T.SphereGeometry(0.3, 14, 12), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = y > 0 ? 1.42 : 1; q.setY(i, y * k); } g.computeVertexNormals(); return g; }, m); o.position.y = 0.3;
    const g = groupe(o, rond(0.42, 0.34, 0.12, surface('chaume', ['#6a4e34', '#8f6e48', '#b8945e', '#dcbc84'], 23), 0, 0, 0, 12)); g.userData.tourner = (t) => { const u = (t / 1000) % 3.2; o.rotation.z = u < 0.5 ? Math.sin(u * 25) * 0.09 * (1 - u * 2) : 0; }; return g;
  }
  /** Le tri du courrier : quarante cases, et une lettre dans presque chacune. Trois cases de large. */
  function trieuse() {
    const f = MOBILIER.tableau('trieuse', 90, 58, (c) => { const d = X.des(41); c.fillStyle = '#4a3428'; c.fillRect(0, 0, 90, 58); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const px = 3 + x * 9.6, py = 3 + y * 11; c.fillStyle = '#1e1618'; c.fillRect(px, py, 8, 9); if (d() < 0.74) for (let k = 0; k < 1 + d() * 3; k++) { c.fillStyle = ['#f6ead0', '#e4d2a8', '#dfe6ec', '#f0c8b0'][Math.floor(d() * 4)]; c.fillRect(px + 1 + k * 2, py + 2 + Math.floor(d() * 2), 2, 7); } } c.fillStyle = '#8a6240'; for (let y = 0; y < 6; y++) c.fillRect(0, y * 11, 90, 2); }); f.position.set(0, 0.3, 0.2);
    return groupe(bloc(2.9, 2.16, 0.36, boisSombre()), f, bloc(3, 0.1, 0.5, bois(), 0, 2.16), bloc(2.9, 0.08, 0.56, bois(), 0, 0.22, 0.1), poser(oiselet(1), -1, 2.26, 0.04, 0.4), poser(oiselet(0), 0.9, 2.26, 0.02, -2.6));
  }
  /** Une boite aux lettres qui ouvre grand le bec. */
  const boite_bec = ({ teinte = 0 }) => { const m = couleur(['#c8452e', '#3a7a9c', '#d8a030'][teinte % 3]); return groupe(rond(0.06, 0.08, 0.7, fer(), 0, 0, 0, 7), rond(0.3, 0.26, 0.5, m, 0, 0.66, 0, 12), boule(0.3, m, 0, 1.16, 0), poser(groupe(penche(rond(0.03, 0.17, 0.4, couleur('#f0b84a'), 0, 0, 0, 4), Math.PI / 2 - 0.35)), 0, 1.14, 0.2), poser(groupe(penche(rond(0.03, 0.14, 0.3, couleur('#d8902c'), 0, 0, 0, 4), Math.PI / 2 + 0.3)), 0, 1, 0.2), bloc(0.16, 0.2, 0.02, couleur('#f6ead0'), 0, 0.98, 0.44), ...[-0.13, 0.13].flatMap((x) => [boule(0.07, couleur('#fbf4e2'), x, 1.28, 0.22), boule(0.035, couleur('#1c1820'), x, 1.28, 0.285)]), bloc(0.06, 0.2, 0.06, m, 0, 1.4, -0.04)); };
  /** Un poteau a oiseaux : deux barres, trois pensionnaires. */
  const perchoirs_rue = ({ teinte = 0 }) => groupe(rond(0.24, 0.3, 0.14, pierre(), 0, 0, 0, 9), bloc(0.1, 2, 0.1, boisSombre(), 0, 0.1), bloc(1.1, 0.07, 0.07, bois(), 0, 1.5), bloc(0.76, 0.07, 0.07, bois(), 0, 1.98), poser(oiselet(teinte), -0.36, 1.57, 0, 0.3), poser(oiselet(teinte + 1), 0.34, 1.57, 0, 2.7), poser(oiselet(teinte + 2), 0.16, 2.05, 0, 0.2));
  const plumes_tas = () => groupe(rond(0.12, 0.42, 0.22, couleur('#dfe4e8'), 0, 0, 0, 11), ...Array.from({ length: 12 }, (_, i) => { const a = i * 0.9, q = penche(bloc(0.24, 0.02, 0.08, couleur(['#ffffff', '#b8c4d0', '#8d99a8', '#f0e8d8'][i % 4]), 0, 0), 0.3 * (i % 3 - 1), 0.4 * ((i % 2) * 2 - 1)), h = groupe(q); h.position.set(Math.cos(a) * (0.12 + (i % 4) * 0.09), 0.1 + (i % 5) * 0.035, Math.sin(a) * (0.12 + (i % 4) * 0.09)); h.rotation.y = a; return h; }));

  /** Un mur de nids : des trous ronds, de la paille, et presque toujours quelqu'un dedans. Trois cases de large. */
  function casier_nids() {
    const f = MOBILIER.tableau('casiernids', 92, 66, (c) => { const d = X.des(53); c.fillStyle = '#6b4e36'; c.fillRect(0, 0, 92, 66); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#5a402c' : '#7d5d42'; c.fillRect(Math.floor(d() * 92), Math.floor(d() * 66), 6, 1); }
      for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const u = 10 + x * 18, v = 11 + y * 22; c.fillStyle = '#231a1a'; c.beginPath(); c.arc(u, v, 7.6, 0, 7); c.fill(); c.fillStyle = '#c8a860'; c.fillRect(u - 6, v + 4, 12, 3); c.fillStyle = '#e4cc88'; for (let k = 0; k < 4; k++) c.fillRect(u - 6 + k * 3, v + 3 + (k % 2), 3, 1); const q = Math.floor(d() * 4); if (q === 0) { c.fillStyle = '#f4ecd8'; c.fillRect(u - 3, v, 3, 4); c.fillRect(u + 1, v + 1, 3, 3); } else if (q < 3) { c.fillStyle = q === 1 ? '#9aa6b4' : '#dfe4e8'; c.fillRect(u - 4, v - 1, 8, 5); c.fillRect(u + 1, v - 4, 4, 4); c.fillStyle = '#e8a840'; c.fillRect(u + 5, v - 2, 2, 1); c.fillStyle = '#1c1820'; c.fillRect(u + 3, v - 3, 1, 1); } } }); f.position.set(0, 0.16, 0.23);
    return groupe(bloc(2.94, 2.3, 0.42, boisSombre()), f, bloc(3.02, 0.1, 0.56, bois(), 0, 2.3), ...[0.1, 0.78, 1.47].map((y) => bloc(2.94, 0.05, 0.26, bois(), 0, y, 0.3)), poser(oiselet(2), -0.7, 0.83, 0.34, -0.5), poser(oiselet(1), 0.9, 1.52, 0.34, 2.4));
  }
  const paille = () => { const m = surface('chaume', ['#8a6c34', '#b8944c', '#dcbc6c', '#f4dc98'], 31); return groupe(rond(0.2, 0.56, 0.4, m, 0, 0, 0, 11), rond(0.16, 0.36, 0.26, m, 0.34, 0, 0.16, 9), ...Array.from({ length: 9 }, (_, i) => { const h = groupe(penche(bloc(0.34, 0.025, 0.025, couleur(['#f4dc98', '#dcbc6c', '#b8944c'][i % 3]), 0.1), 0, 0.5 - (i % 3) * 0.3)); h.position.set(Math.cos(i * 0.72) * 0.3, 0.16 + (i % 4) * 0.06, Math.sin(i * 0.72) * 0.3); h.rotation.y = -i * 0.72; return h; })); };
  /** Des flaques a la suite, chacune en forme de patte. */
  const flaques = () => { const m = K.materiau('flaque', () => new T.MeshLambertMaterial({ color: '#7cc4d8', transparent: true, opacity: 0.85 })), patte = (x, z, k) => groupe(poser(rond(0.13 * k, 0.13 * k, 0.012, m, 0, 0, 0, 10), x, 0.012, z), ...[-0.5, 0, 0.5].map((a) => { const b = bloc(0.2 * k, 0.012, 0.05 * k, m, 0.17 * k); const h = groupe(b); h.position.set(x, 0.012, z); h.rotation.y = a; return h; })); return groupe(patte(-0.36, 0.2, 0.8), patte(0, -0.06, 1.1), patte(0.36, 0.22, 0.8)); };
  /** Le bain des oiseaux : deux vasques de pierre, et la queue pour y entrer. Deux cases de large. */
  function bain_oiseaux() {
    const p = surface('blocs', ['#646c74', '#868e94', '#a8aeb0', '#ccd0ca']), g = groupe(rond(0.94, 0.8, 0.42, p, 0, 0, 0, 16), poser(EAUX3D.bassin(0.83), 0, 0.43, 0), rond(0.12, 0.18, 0.72, p, 0, 0.42, 0, 9), rond(0.46, 0.2, 0.18, p, 0, 1.1, 0, 14), poser(EAUX3D.bassin(0.41), 0, 1.29, 0), ...EAUX3D.gerbe(4, [0, 1.29, 0], 0.43, 0.6, { monte: 0.12, gros: 0.03 }));
    [[-0.86, 0.42, 0.2, 0.3, 0], [0.8, 0.42, 0.34, 2.8, 1], [0.34, 0.42, 0.78, 2, 2], [0.12, 1.28, 0.1, 0.4, 3], [-0.42, 0.42, 0.72, 1, 1]].forEach(([x, y, z, r, k]) => g.add(poser(oiselet(k), x, y, z, r))); return g;
  }
  /** Un panier de laine, et l'ouvrage en cours : trop petit pour quelqu'un qui n'a pas d'ailes. */
  const pelotes = () => groupe(rond(0.4, 0.32, 0.34, surface('chaume', ['#5a4028', '#7e5c3a', '#a47c50', '#c8a070'], 13), 0, 0, 0, 13), ...[[-0.16, 0.36, 0.04, '#c8553d'], [0.14, 0.38, -0.08, '#4a7a9c'], [0.02, 0.4, 0.16, '#e0b050'], [0, 0.54, 0, '#8a5a9a']].map(([x, y, z, t]) => boule(0.15, couleur(t), x, y, z)), poser(penche(bloc(0.03, 0.62, 0.03, couleur('#e8dcc0')), 0.2, 0.4), 0.1, 0.44, 0), poser(penche(bloc(0.03, 0.62, 0.03, couleur('#e8dcc0')), 0.2, -0.4), -0.06, 0.44, 0));

  // --- Ilot des Veilleurs -----------------------------------------------------------------------
  /** La casserole. teinte 0 : trente ans de suie ; 1 : on s'y voit. */
  function casserole({ teinte = 0 }) {
    const m = teinte ? K.materiau('casserolevive', () => new T.MeshLambertMaterial({ color: '#f4d28a', emissive: '#c88a2e', emissiveIntensity: 0.5 })) : couleur('#33302f'), g = groupe(rond(0.34, 0.3, 0.26, m, 0, 0.02, 0, 16), rond(0.36, 0.36, 0.04, m, 0, 0.27, 0, 16), rond(0.29, 0.29, 0.02, couleur(teinte ? '#fff4d0' : '#1c1a1c'), 0, 0.29, 0, 16), penche(bloc(0.56, 0.06, 0.1, m, 0.58, 0.22), 0, 0.08), debout(0.05, 0.03, m, 0.88, 0.3, -0.02, 10)); if (teinte) g.add(boule(0.05, lueur('#ffffff', 1.4), -0.18, 0.3, 0.16)); return g;
  }
  /** La lanterne du premier phare. teinte 0 : une cage vide et un clou ; 1 : la flamme, et la casserole derriere. Deux cases sur deux. */
  function lampe_phare({ teinte = 0 }) {
    const f = fer(), verre = K.materiau('verrephare' + teinte, () => new T.MeshLambertMaterial({ color: '#cfeaf0', emissive: teinte ? '#ffc060' : '#5a7a8a', emissiveIntensity: 0.25, transparent: true, opacity: 0.24, depthWrite: false })), g = groupe(rond(0.92, 1.02, 0.34, pierre(), 0, 0, 0, 16), rond(0.8, 0.8, 0.08, laiton(), 0, 0.34, 0, 16), rond(0.86, 0.8, 0.1, laiton(), 0, 2.2, 0, 16), rond(0.06, 0.84, 0.5, couleur('#8a4a42'), 0, 2.3, 0, 12), boule(0.1, laiton(), 0, 2.86));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39; g.add(bloc(0.05, 1.8, 0.05, f, Math.cos(a) * 0.74, 0.4, Math.sin(a) * 0.74)); } const v = rond(0.72, 0.72, 1.78, verre, 0, 0.42, 0, 16); v.castShadow = false; g.add(v);
    if (!teinte) { g.add(bloc(0.3, 0.05, 0.05, f, 0, 1.9), bloc(0.05, 0.3, 0.05, f, 0.12, 1.62)); return g; } const c = casserole({ teinte: 1 }); c.rotation.x = Math.PI / 2; c.position.set(0, 1.16, -0.3); const feu = B.flamme(1.1); feu.position.set(0, 0.92, 0.08); g.add(c, rond(0.16, 0.2, 0.3, laiton(), 0, 0.42, 0.08, 12), feu); g.userData.lampe = [0, 1.4, 1, '#ffd27a', 22]; return g;
  }
  /** Un escalier qui tourne autour de son pilier, et qui monte plus haut qu'on ne voit. Deux cases de large. */
  function escalier_tour() {
    const p = pierre(), g = groupe(rond(0.16, 0.2, 2.7, p, 0, 0, 0, 10)); for (let i = 0; i < 13; i++) { const a = -0.5 + i * 0.44, m = bloc(0.82, 0.12, 0.34, i % 2 ? bois() : boisSombre(), 0.5, 0), h = groupe(m); h.position.y = i * 0.2; h.rotation.y = -a; g.add(h); } g.add(rond(0.96, 0.96, 0.05, couleur('#4a4438'), 0, 0, 0, 18)); return g;
  }

  /** Trente ans de vaisselle, et un evier dessous. teinte 1 : la moitie est faite, c'est un debut. Deux cases de large. */
  function vaisselle({ teinte = 0 }) {
    const p = pierre(), TONS = ['#f0ead8', '#cfe0e4', '#e8c8a8', '#d8d4c8'], pile = (x, z, n, r, k) => groupe(...Array.from({ length: n }, (_, i) => rond(r - 0.02, r * 0.72, 0.035, couleur(TONS[(i * 7 + k) % 4]), x + Math.sin(i * 1.7 + k) * 0.022, 0.72 + i * 0.045, z, 14)));
    const g = groupe(bloc(1.9, 0.62, 0.72, p), bloc(1.98, 0.08, 0.8, surface('blocs', ['#646c74', '#868e94', '#a8aeb0', '#ccd0ca']), 0, 0.62), bloc(0.62, 0.03, 0.44, couleur('#3f6a7a'), 0.1, 0.7, 0.06), bloc(0.06, 0.36, 0.06, laiton(), 0.1, 0.7, -0.28), bloc(0.06, 0.05, 0.2, laiton(), 0.1, 1.04, -0.2));
    (teinte ? [[-0.68, 0, 6, 0.2, 1], [0.74, 0.02, 9, 0.19, 2]] : [[-0.72, 0.1, 22, 0.21, 0], [-0.44, -0.18, 30, 0.19, 1], [0.56, -0.16, 26, 0.2, 2], [0.8, 0.12, 17, 0.18, 3], [-0.24, 0.18, 9, 0.15, 2]]).forEach((q) => g.add(pile(...q))); g.add(poser(penche(rond(0.12, 0.09, 0.14, couleur('#c8553d'), 0, 0, 0, 10), 0, 0.3), 0.24, 0.76, 0.16)); return g;
  }
  /** La lumiere du phare, vue d'en bas. Se pose a plat, a droite de la porte de la tour ; elle brille au sommet, dans la cage. */
  function feu_du_phare() {
    const h = B.flamme(1.1), g = groupe(poser(h, -1, 3.8, -1.36), poser(boule(0.26, lueur('#ffe2a0', 1.7), 0, 0, 0), -1, 4.12, -1.5), poser(penche(rond(0.38, 0.38, 0.05, lueur('#ffcf7a', 1.2), 0, 0, 0, 16), Math.PI / 2), -1, 4.16, -1.8)); g.children.forEach((o) => { o.castShadow = false; }); g.userData.lampe = [-1, 4.3, -0.4, '#ffd27a', 26]; return g;
  }
  const PERDUS = ['#c8553d', '#4a7ab8', '#e8b83c', '#5a9a5c', '#8a5a9c'];
  const soulier = (m, k = 1) => { const g = groupe(bloc(0.14, 0.26, 0.15, m, 0, 0.04), bloc(0.3, 0.12, 0.16, m, 0.08, 0.04), bloc(0.32, 0.04, 0.17, boisSombre(), 0.08, 0)); g.scale.setScalar(k); return g; }, chapeau = (m, ruban) => groupe(rond(0.27, 0.27, 0.03, m, 0, 0, 0, 14), rond(0.14, 0.16, 0.16, m, 0, 0.03, 0, 12), rond(0.165, 0.17, 0.04, ruban, 0, 0.04, 0, 12));
  /** Une chaussette. Gauche, evidemment. teinte : la laine. */
  function chaussette({ teinte = 0 }) {
    const m = couleur(PERDUS[teinte % 5]), blanc = couleur('#f4ecd8'), g = groupe(maille('chaussette', () => boyau([[0, 0.5, 0], [0, 0.22, 0], [0.06, 0.12, 0.02], [0.28, 0.1, 0.04]], [0.12, 0.11, 0.12, 0.07], 9), m), rond(0.125, 0.12, 0.1, blanc, 0, 0.45, 0, 10), rond(0.122, 0.12, 0.05, blanc, 0, 0.3, 0, 10)); g.rotation.set(0, 0.5, -0.12); return g;
  }
  /** Ce que la mer a rapporte ce matin, balaye en tas. Deux cases de large. */
  function tas_perdus() {
    const sable = surface('sable', ['#a08c68', '#bca880', '#d6c49a', '#eadcb4'], 47), g = groupe(rond(0.5, 0.96, 0.3, sable, 0, 0, 0, 13), poser(soulier(couleur('#7a4a2c')), -0.5, 0.2, 0.3, 0.6), poser(penche(soulier(couleur('#3a4a5a')), 0, 1.4), 0.42, 0.34, 0.34), poser(penche(chapeau(couleur('#d8b86a'), couleur(PERDUS[0])), 0.3, -0.24), 0.14, 0.34, -0.1), poser(penche(chapeau(couleur('#33343f'), couleur(PERDUS[4])), -0.2, 0.5), -0.36, 0.3, -0.16));
    g.add(poser(penche(groupe(rond(0.02, 0.02, 1.1, bois()), rond(0.02, 0.34, 0.46, couleur(PERDUS[1]), 0, 0.62, 0, 8)), 0.3, -0.7), 0.3, 0.24, -0.2), poser(penche(debout(0.12, 0.04, laiton(), 0, 0, 0), 0, 0), -0.1, 0.4, 0.42), poser(bloc(0.42, 0.26, 0.28, bois()), 0.72, 0, 0.36, -0.3), poser(chaussette({ teinte: 3 }), -0.82, 0, 0.44, 0.4), boule(0.09, couleur('#6fae9c'), 0.02, 0.36, 0.3)); return g;
  }
  /** Le mur du bureau : des cases, des etiquettes, et dans chaque case ce que quelqu'un cherche encore. Trois cases de large. */
  function cases_perdus({ teinte = 0 }) {
    const f = MOBILIER.tableau('casesperdus' + teinte, 92, 70, (c) => { const d = X.des(71 + teinte * 13); c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, 92, 70); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#684a2e' : '#8e6c48'; c.fillRect(Math.floor(d() * 92), Math.floor(d() * 70), 7, 1); }
      const BIBELOTS = [(x, y, t) => { c.fillRect(x + 3, y + 3, 4, 5); c.fillRect(x + 3, y + 6, 8, 3); }, (x, y) => { c.fillRect(x + 1, y + 8, 12, 1); c.fillRect(x + 4, y + 4, 6, 4); }, (x, y) => { c.fillRect(x + 6, y + 1, 2, 8); c.fillRect(x + 2, y + 1, 10, 3); }, (x, y) => { c.fillRect(x + 3, y + 3, 4, 4); c.fillRect(x + 7, y + 4, 5, 1); c.fillRect(x + 11, y + 5, 1, 2); }, (x, y) => { c.fillRect(x + 5, y + 1, 3, 2); c.fillRect(x + 4, y + 3, 5, 6); }, (x, y) => { c.fillRect(x + 2, y + 5, 10, 4); c.fillRect(x + 4, y + 3, 6, 2); }];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const u = 2 + x * 15, v = 2 + y * 14; c.fillStyle = '#2a1f1c'; c.fillRect(u, v, 13, 10); c.fillStyle = PERDUS[Math.floor(d() * 5)]; const q = Math.floor(d() * 7); if (q < 6) BIBELOTS[q](u - 0.5 | 0, v); c.fillStyle = '#f0e6c8'; c.fillRect(u + 3, v + 10, 7, 3); c.fillStyle = '#5a4634'; c.fillRect(u + 4, v + 11, 4, 1); } });
    f.position.set(0, 0.14, 0.23); return groupe(bloc(2.94, 2.42, 0.42, boisSombre()), f, bloc(3.02, 0.1, 0.56, bois(), 0, 2.42), poser(chapeau(couleur('#d8b86a'), couleur(PERDUS[teinte])), teinte ? 0.8 : -0.9, 2.52, 0), poser(soulier(couleur('#6a3a2a'), 1.1), teinte ? -0.6 : 0.5, 2.52, 0.06, 0.4));
  }
  /** Prenez un numero. */
  const tickets = () => groupe(rond(0.24, 0.3, 0.08, fer(), 0, 0, 0, 12), rond(0.05, 0.06, 0.9, fer(), 0, 0.08), bloc(0.36, 0.4, 0.26, couleur('#b8443a'), 0, 0.96), bloc(0.4, 0.06, 0.3, laiton(), 0, 1.36), bloc(0.2, 0.05, 0.03, couleur('#2a1f1c'), 0, 1.06, 0.13), poser(penche(bloc(0.14, 0.3, 0.012, couleur('#f7f0dc'), 0, -0.3), -0.3), 0, 1.08, 0.15), bloc(0.24, 0.1, 0.02, couleur('#f7f0dc'), 0, 1.22, 0.135));
  // Le fil rouge, par troncons de trois cases : couche, debout, en boucle, ou un simple bout.
  const FILS = [[[-1.5, 0], [-1, 0.14], [-0.5, -0.1], [0, 0.12], [0.5, -0.12], [1, 0.08], [1.5, 0]], [[0, -1.5], [0.14, -1], [-0.1, -0.5], [0.12, 0], [-0.12, 0.5], [0.08, 1], [0, 1.5]], [[-0.5, 0], [0, 0.2], [0.34, 0], [0.1, -0.3], [-0.28, -0.1], [-0.1, 0.26], [0.5, 0]], [[-0.5, 0], [-0.2, 0.1], [0, 0], [0.1, 0.2], [0, 0.5]]];
  const fil_rouge = ({ teinte = 0 }) => { const m = maille('filrouge' + teinte, () => boyau(FILS[teinte].map(([x, z], i) => [x, 0.045 + (i % 2) * 0.012, z]), 0.036, 5), couleur('#d8382c')); m.castShadow = false; return groupe(m); };
  /** Ce qu'il reste d'un pull : une pelote, et une manche. */
  const pelote_fil = () => groupe(boule(0.3, surface('rayures', ['#8a1f1c', '#b82c26', '#d8382c', '#f06a50'], 33), 0, 0.28, 0), poser(penche(rond(0.09, 0.11, 0.5, couleur('#c8322a'), 0, 0, 0, 9), 0, 1.3), 0.6, 0.12, 0.14), maille('boutdefil', () => boyau([[0.2, 0.12, 0.2], [0.3, 0.05, 0.36], [0.06, 0.04, 0.46], [-0.3, 0.05, 0.36]], 0.03, 5), couleur('#d8382c')));
  /** Un rocher qui attire tout ce qui est en fer. teinte 0 : le nord y est colle ; 1 : on l'a repris. Deux cases de large. */
  function aimant_charge({ teinte = 0 }) {
    const p = surface('moellon', ['#2e2a3c', '#443e56', '#5e5672', '#80789a'], 91), f = fer(), l = laiton(), g = groupe(rond(0.62, 0.94, 0.8, p, 0, 0, 0, 9), rond(0.4, 0.66, 0.62, p, -0.08, 0.8, 0, 8), rond(0.12, 0.4, 0.3, p, -0.12, 1.42, 0, 7)), colle = (o, a, y, r, i = 0) => { const h = groupe(penche(o, 0, i)); h.position.set(Math.sin(a) * r, y, Math.cos(a) * r); h.rotation.y = a; g.add(h); };
    const cuillere = () => groupe(rond(0.022, 0.022, 0.36, f), boule(0.07, f, 0, 0.4, 0.01)), casque = () => groupe(rond(0.02, 0.2, 0.2, f, 0, 0, 0, 10), rond(0.25, 0.25, 0.03, f, 0, 0, 0, 12)), cle = () => groupe(bloc(0.04, 0.3, 0.03, l), debout(0.08, 0.03, l, 0, 0.34, 0), bloc(0.12, 0.05, 0.03, l, 0.05, 0.03));
    [[cuillere, -0.7, 0.3, 0.84, 0.5], [cuillere, 0.2, 0.12, 0.92, -0.9], [cle, 0.62, 0.5, 0.78, 0.3], [cle, -0.3, 0.86, 0.64, 1.2], [casque, -1.15, 0.6, 0.8, 0.4], [casque, 1.1, 0.24, 0.92, -0.3], [cuillere, 1, 0.8, 0.66, 0.2], [cle, 0.4, 1.26, 0.42, -0.6]].forEach(([o, a, y, r, i]) => colle(o(), a, y, r, i));
    if (!teinte) { const a = penche(groupe(bloc(0.1, 0.62, 0.04, lueur('#e0503a', 1.25), 0, 0), bloc(0.1, 0.62, 0.04, couleur('#f0ead8'), 0, -0.62), debout(0.09, 0.07, l, 0, 0, 0)), 0, 0.5); a.position.set(0.08, 1.02, 0.66); g.add(a); g.userData.lampe = [0.1, 1.2, 1.2, '#ff8a6a', 5]; } return g;
  }

  // --- Cimetiere des Coques ---------------------------------------------------------------------
  const ETAGES = [[0.86, 7.4], [2.1, 7.9], [3.3, 6.9]], RIDEAUX = ['#d8705a', '#e8c35a', '#4f9aa8', '#97a64d', '#c88ab0'];
  const GITES = [-0.1, 0, -0.03, -0.058]; // la pente de la Residence, selon ce que l'assemblee a vote
  /** La Residence du Naufrage : un navire entier couche sur le flanc, trois rangees de hublots, et chacun son pot de fleurs. Neuf cases de large, trois de profondeur. porte : la case de l'entree ; teinte : sa pente. */
  function residence({ porte = 4, teinte = 0 }) {
    const L = 8.8, H = 4.3, nu = 26, nv = 12, m = K.materiau('coqueresidence', () => new T.MeshLambertMaterial({ map: X.texture('coqueresidence', () => X.MOTIFS.planche(['#4a3632', '#70524a', '#987260', '#c09a7c'], 13)), side: T.DoubleSide }));
    const nef = maille('formeresidence', () => { const pos = [], uv = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu * 2 - 1, q = j / nv, bout = 1 - 0.34 * Math.abs(u) ** 4, haut = H * (1 - 0.3 * Math.max(0, u) ** 3 - 0.12 * Math.max(0, -u) ** 2), y = q * haut, z = 1.32 * bout * (1 - 0.5 * q * q); pos.push(u * L / 2 * (1 - 0.05 * q), y, z); uv.push(u * L / 2, y); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } return B.enveloppe(pos, null, uv, idx); }, m), g = groupe(nef, bloc(L * 0.94, 3.4, 1.6, surface('planche', ['#2c2426', '#443436', '#5c4844', '#786056']), 0, 0, -0.4));
    const devant = (x, y) => { const u = x / (L / 2), haut = H * (1 - 0.3 * Math.max(0, u) ** 3 - 0.12 * Math.max(0, -u) ** 2), q = y / haut; return 1.32 * (1 - 0.34 * Math.abs(u) ** 4) * (1 - 0.5 * q * q); }, px = porte - 4;
    ETAGES.forEach(([y, large], k) => { const z0 = devant(0, y - 0.42) + 0.1; g.add(bloc(large * 0.96, 0.1, 0.34, bois(), 0, y - 0.6, z0)); for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * (large - 1), z = devant(x, y) + 0.03; if (k === 0 && Math.abs(x - px) < 0.8) continue; const allume = (i * 3 + k * 2) % 4 !== 0; g.add(debout(0.3, 0.08, laiton(), x, y, z, 16), debout(0.22, 0.1, allume ? lueur('#ffcf7c', 1.5) : couleur('#2c3860'), x, y, z + 0.01, 16), bloc(0.13, 0.34, 0.02, couleur(RIDEAUX[(i + k * 2) % 5]), x - 0.13, y - 0.16, z + 0.075)); if ((i + k) % 2) g.add(bloc(0.4, 0.12, 0.18, couleur('#a85a3a'), x, y - 0.52, z + 0.14), boule(0.1, couleur(RIDEAUX[(i + k) % 5]), x - 0.1, y - 0.34, z + 0.14), boule(0.09, couleur('#6fa048'), x + 0.08, y - 0.35, z + 0.14)); } });
    const z = devant(px, 0.6) + 0.04; g.add(bloc(1.06, 1.5, 0.12, boisSombre(), px, 0, z), bloc(0.84, 1.36, 0.12, couleur('#2f7470'), px, 0, z + 0.03), boule(0.05, laiton(), px + 0.28, 0.66, z + 0.1), bloc(1.5, 0.1, 0.5, bois(), px, 0, z + 0.2), penche(bloc(1.4, 0.07, 0.6, couleur('#c8553d'), px, 1.62, z + 0.2), 0.32));
    g.add(penche(bloc(0.2, 2.9, 0.2, boisSombre(), -3.3, 3.2, -0.4), 0, 0.3), penche(bloc(1.7, 0.1, 0.1, bois(), -3.9, 5.1, -0.4), 0, 0.3), rond(0.16, 0.16, 1.7, fer(), 1.9, 3.2, -0.3, 8), rond(0.24, 0.18, 0.1, fer(), 1.9, 4.9, -0.3, 8), rond(0.13, 0.13, 1.4, fer(), 0.7, 3.2, -0.3, 8), bloc(3.6, 0.02, 0.02, corde(), 1.6, 3.96, 1.3), ...enLigne(6, 3, (x, i) => bloc(0.32, 0.38 + (i % 2) * 0.12, 0.02, couleur(RIDEAUX[i % 5]), 1.6 + x, 3.56 - (i % 2) * 0.12, 1.3)), rond(4, 4.6, 0.14, couleur('#4b4350'), 0, 0, -0.5, 20)); g.children[g.children.length - 1].scale.z = 0.4;
    g.userData.fumee = [1.9, 5.2, -0.3]; const pente = groupe(g); pente.rotation.z = GITES[teinte]; return pente;
  }
  /** Ce qui pend reste d'aplomb quand la piece penche : la vue redresse `aplomb` autour de son crochet. */
  const pendre = (haut, ...morceaux) => { const p = groupe(...morceaux), g = groupe(p); p.position.y = haut; g.userData.aplomb = p; return g; };
  function lampe_aplomb() {
    const g = pendre(2.5, bloc(0.02, 0.8, 0.02, corde(), 0, -0.8), rond(0.06, 0.2, 0.12, laiton(), 0, -0.92, 0, 8), rond(0.15, 0.15, 0.28, lueur('#ffcf7c', 1.6), 0, -1.2, 0, 8), rond(0.2, 0.16, 0.06, laiton(), 0, -1.26, 0, 8)); g.add(bloc(0.5, 0.08, 0.08, boisSombre(), 0, 2.5)); g.userData.lampe = [0, 2.35, 0.5, '#ffc878', 10]; return g; // la lumiere part de plus haut que le verre : on marche juste dessous
  }
  /** Le grand rapporteur de Plomb : un cadran cloue au mur, et une aiguille lestee qui dit la verite. teinte : la pente de la Residence, comme pour elle. */
  function rapporteur({ teinte = 0 }) {
    const cadran = MOBILIER.tableau('rapporteur', 44, 28, (c) => { c.fillStyle = '#4a3428'; c.fillRect(0, 0, 44, 28); c.fillStyle = '#f0e4c4'; c.beginPath(); c.arc(22, 3, 21, 0, Math.PI); c.fill(); c.fillStyle = '#7a5a3a'; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI, r = i % 3 ? 18 : 15; c.fillRect(Math.round(22 + Math.cos(a) * r), Math.round(3 + Math.sin(a) * r), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } c.fillStyle = '#c8342a'; c.fillRect(22, 18, 1, 5); }), g = pendre(2.02, bloc(0.018, 0.62, 0.018, corde(), 0, -0.62, 0.36), rond(0.07, 0.02, 0.16, fer(), 0, -0.8, 0.36, 8), boule(0.05, laiton(), 0, 0, 0.36)); cadran.position.set(0, 1.24, 0.26); g.userData.aplomb.rotation.z = -GITES[teinte]; // la vue HD la redresse ; dans l'autre, c'est sa pose qui dit la pente
    g.add(cadran, bloc(1.5, 0.98, 0.1, boisSombre(), 0, 1.18, 0.18)); return g;
  }
  /** Une marmite dont la soupe, elle, reste a plat. */
  function marmite_aplomb() { const s = groupe(rond(0.37, 0.37, 0.03, couleur('#d08a3a'), 0, 0, 0, 16), boule(0.05, couleur('#e8c35a'), 0.14, 0.03, 0.1), boule(0.05, couleur('#6fa048'), -0.12, 0.03, -0.08)), g = groupe(rond(0.42, 0.3, 0.5, fer(), 0, 0.12, 0, 16), ...[0, 2.1, 4.2].map((a) => bloc(0.07, 0.16, 0.07, fer(), Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24)), s); s.position.y = 0.66; g.userData.aplomb = s; return g; }
  /** La table ou les bols se servent tout seuls : deux rebords, et trois clients possibles. Cinq cases de large. */
  function table_glissante() { const g = groupe(bloc(4.7, 0.1, 0.72, bois(), 0, 0.62), bloc(4.7, 0.1, 0.06, boisSombre(), 0, 0.72, 0.35), bloc(4.7, 0.1, 0.06, boisSombre(), 0, 0.72, -0.35), bloc(0.06, 0.22, 0.72, laiton(), 2.34, 0.72)); [-2, 0, 2].forEach((x) => g.add(bloc(0.12, 0.62, 0.5, boisSombre(), x))); [[1.5, '#e8d9b8'], [1.86, '#cfe0e4'], [-1.9, '#e8c8a8']].forEach(([x, m]) => g.add(rond(0.17, 0.1, 0.12, couleur(m), x, 0.72, 0, 12), rond(0.14, 0.14, 0.02, couleur('#d08a3a'), x, 0.82, 0, 12))); return g; }
  /** Le mat de la Residence, couche comme elle, et son nid-de-pie au ras du sol. Cinq cases de large. */
  function mat_couche() {
    const g = groupe(penche(rond(0.16, 0.22, 4.4, bois(), 0, -2.2, 0, 10), 0, Math.PI / 2)); g.children[0].position.set(-0.2, 0.24, 0); const c = penche(rond(0.62, 0.5, 0.7, bois(), 0, 0, 0, 12), 0, -Math.PI / 2 + 0.16); c.position.set(1.7, 0.6, 0); const f = penche(rond(0.5, 0.42, 0.6, couleur('#2a2024'), 0, 0.14, 0, 12), 0, -Math.PI / 2 + 0.16); f.position.set(1.72, 0.61, 0);
    g.add(c, f, penche(bloc(0.1, 0.1, 1.9, boisSombre(), -0.9, 0.42), 0.1), maille('voilecouchee', () => boyau([[-0.9, 0.5, -0.9], [-0.7, 0.3, -0.3], [-0.95, 0.34, 0.3], [-0.8, 0.12, 1]], [0.12, 0.2, 0.18, 0.08], 7), couleur('#d8ccb0')), bloc(0.5, 0.02, 0.3, couleur('#c8553d'), -2.5, 0.3, 0.2), rond(1.6, 1.9, 0.08, couleur('#4b4350'), 0.2, -0.02, 0, 14)); g.children[g.children.length - 1].scale.z = 0.3; return g;
  }
  const paillasson = () => { const t = MOBILIER.tableau('paillasson', 30, 18, (c) => { c.fillStyle = '#8a6438'; c.fillRect(0, 0, 30, 18); c.fillStyle = '#a87c48'; for (let i = 0; i < 30; i += 2) c.fillRect(i, 0, 1, 18); c.fillStyle = '#3f2c1c'; c.fillRect(1, 1, 28, 1); c.fillRect(1, 16, 28, 1); [[5, 5], [5, 9], [9, 5], [9, 9], [14, 5], [14, 9], [19, 5], [19, 9], [23, 5], [23, 9]].forEach(([x, y]) => c.fillRect(x, y, 3, 2)); }); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.05, 0.28); return groupe(bloc(0.96, 0.04, 0.58, couleur('#6a4a2a')), t); };
  /** La fuite : un trou entre deux planches, et des bulles qui montent sans se presser. */
  function fuite() { const v = K.materiau('bulle', () => new T.MeshLambertMaterial({ color: '#d8f4ff', emissive: '#6ab4d0', emissiveIntensity: 0.5, transparent: true, opacity: 0.62 })), b = [0, 1, 2, 3].map((i) => boule(0.07 + (i % 3) * 0.03, v, 0, 0, 0)), g = groupe(rond(0.46, 0.52, 0.03, couleur('#3f7a94'), 0, 0, 0, 14), rond(0.16, 0.16, 0.02, couleur('#16202c'), 0, 0.03, 0, 9), ...b), a = (t) => b.forEach((o, i) => { const k = (t * 0.34 + i * 0.25) % 1; o.position.set(Math.sin(k * 7 + i * 2) * 0.12, 0.08 + k * 1.2, 0.05); o.scale.setScalar(0.5 + k * 0.7); }); a(0); g.userData.tourner = a; return g; }
  /** Une planche dans la vase. teinte 0 : elle penche ; 1 : une cale, et la voila plate. Deux cases de large. */
  function planche_plate({ teinte = 0 }) { const p = groupe(bloc(1.7, 0.09, 0.8, bois()), bloc(1.7, 0.02, 0.05, boisSombre(), 0, 0.09, 0.1)); p.position.y = teinte ? 0.2 : 0.16; p.rotation.z = teinte ? 0 : -0.16; const g = groupe(p, bloc(0.3, 0.2, 0.6, boisSombre(), -0.62)); if (teinte) g.add(penche(bloc(0.34, 0.12, 0.3, couleur('#e8b83c'), 0.6, 0.1), 0, 0.16)); return g; }

  /** L'urne des assemblees. teinte 1 : elle deborde. */
  const urne = ({ teinte = 0 }) => groupe(bloc(0.72, 0.5, 0.5, bois()), bloc(0.8, 0.08, 0.58, boisSombre(), 0, 0.5), bloc(0.34, 0.03, 0.06, couleur('#1c1418'), 0, 0.57, 0), bloc(0.12, 0.16, 0.05, laiton(), 0, 0.28, 0.26), ...(teinte ? [[-0.12, 0.3], [0.06, -0.2], [0.16, 0.5]].map(([x, r]) => penche(bloc(0.18, 0.2, 0.015, couleur('#f6ead0'), x, 0.58, 0), 0, r)) : [penche(bloc(0.18, 0.2, 0.015, couleur('#f6ead0'), 0.02, 0.56, 0), 0, 0.2)]));
  /** Le service a the de Meme : une boussole, une anse, un bec. */
  const boussole_the = () => groupe(rond(0.34, 0.26, 0.2, laiton(), 0, 0.02, 0, 18), rond(0.36, 0.36, 0.05, laiton(), 0, 0.2, 0, 18), rond(0.3, 0.3, 0.02, couleur('#fbf4e2'), 0, 0.24, 0, 18), penche(bloc(0.4, 0.02, 0.06, couleur('#c8342a'), 0, 0.27), 0, 0), penche(rond(0.03, 0.06, 0.26, laiton(), 0.36, 0.12, 0, 7), 0, -0.9), maille('ansethe', () => boyau(B.arc(-0.42, 0.16, 0.13, 60, 300, 8), 0.028, 5), laiton()));

  return { grand_palmier, pousse, puits_comble, table_longue, horloge_place, manivelle, porte_seule, congere, pigeonnier, nid_geant, oeuf, trieuse, boite_bec, perchoirs_rue, plumes_tas, casier_nids, paille, flaques, bain_oiseaux, pelotes, casserole, lampe_phare, escalier_tour, vaisselle, feu_du_phare, chaussette, tas_perdus, cases_perdus, tickets, fil_rouge, pelote_fil, aimant_charge, residence, lampe_aplomb, rapporteur, marmite_aplomb, table_glissante, mat_couche, paillasson, fuite, planche_plate, urne, boussole_the };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
