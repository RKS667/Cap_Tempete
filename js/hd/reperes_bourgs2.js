// Reperes des villages, suite (modeles originaux) : plantes a cueillir, et ce que chaque ile a de plus voyant.
var REPERES_BOURGS2 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, poser, laiton, fer, pierre, corde } = B, { clochette } = LOGIS;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; };

  // --- a cueillir ---------------------------------------------------------------------------
  const PLANTES = [['#3f7a3a', '#d8362a'], ['#5a8a4a', '#f0ead8'], ['#2f5a48', '#3f7a62'], ['#5a8a3a', '#f0c83c'], ['#4a7a78', '#6fb0f0'], ['#4a5a34', '#b06ad0'], ['#6a5a34', '#e08a3c']];
  /** Une petite plante et ce qu'elle porte. teinte : piment, racine, algue, fleur jaune, bleue, violette, rousse. */
  function touffe({ teinte = 0 }) {
    const [feuille, fruit] = PLANTES[teinte], f = couleur(feuille), g = groupe(rond(0.3, 0.34, 0.05, couleur('#5a4632'), 0, 0, 0, 9));
    [[0, 0, 0.62], [-0.16, 0.06, 0.44], [0.17, 0.02, 0.5], [0.02, -0.14, 0.4], [-0.08, 0.17, 0.32]].forEach(([x, z, h], i) => { g.add(penche(bloc(0.05, h, 0.05, f, x, 0.04, z), z * 0.9, -x * 1.3), penche(bloc(0.22, 0.05, 0.1, f, x * 1.7, h * 0.7, z * 1.4), 0, i % 2 ? 0.5 : -0.5)); });
    [[-0.2, 0.34, 0.16], [0.24, 0.4, 0.1], [0.04, 0.6, 0.08], [0.1, 0.24, 0.24]].forEach(([x, y, z], i) => g.add(teinte === 0 ? penche(rond(0.05, 0.015, 0.2, couleur(fruit), x, y - 0.1, z, 6), 0.3, i % 2 ? 0.4 : -0.4) : boule(0.075, couleur(fruit), x, y, z))); return g;
  }

  // --- Anse aux Tonneaux ----------------------------------------------------------------------
  /** Quatre mortiers de couleur, prets a tirer. */
  const mortiers = () => groupe(bloc(1.7, 0.12, 0.6, boisSombre()), bloc(1.7, 0.1, 0.08, bois(), 0, 0.42, 0.26), ...['#d9603c', '#e8c35a', '#3f8aa8', '#7a5aa8'].flatMap((t, i) => { const x = -0.63 + i * 0.42; return [rond(0.15, 0.17, 0.78 + (i % 2) * 0.16, couleur(t), x, 0.1, 0, 10), rond(0.165, 0.165, 0.07, laiton(), x, 0.36, 0, 10), rond(0.11, 0.11, 0.03, lueur('#2a1a14', 1), x, 0.87 + (i % 2) * 0.16, 0, 10)]; }));

  // --- Port-Lanterne --------------------------------------------------------------------------
  const PELAGES = [['#e08a3c', '#fff0d8'], ['#4a4656', '#cfcad8'], ['#f0e8da', '#c89a6a'], ['#8a6a4a', '#e8d0a8'], ['#2e2a38', '#6a6478']];
  /** Un chat roule en boule. Il respire. */
  function chat({ teinte = 0 }) {
    const [poil, clair] = PELAGES[teinte].map((t) => couleur(t)), corps = groupe(boule(0.26, poil, 0, 0.16, 0)); corps.scale.set(1.25, 0.72, 0.95);
    const tete = groupe(boule(0.14, poil), penche(bloc(0.06, 0.1, 0.05, poil, -0.08, 0.08), 0, 0.3), penche(bloc(0.06, 0.1, 0.05, poil, 0.08, 0.08), 0, -0.3), boule(0.055, clair, 0, -0.04, 0.11), bloc(0.05, 0.012, 0.01, couleur('#2a1a18'), -0.06, 0.02, 0.135), bloc(0.05, 0.012, 0.01, couleur('#2a1a18'), 0.06, 0.02, 0.135)); tete.position.set(0.26, 0.17, 0.14); tete.rotation.y = 0.5;
    const queue = groupe(...[0.6, 0.95, 1.3, 1.65, 2, 2.35].map((a, i) => boule(0.06, i > 4 ? clair : poil, Math.cos(a) * 0.36 - 0.02, 0.07, Math.sin(a) * 0.27))), g = groupe(corps, tete, queue); g.userData.tourner = (t) => { corps.scale.y = 0.72 + Math.sin(t * 1.61 + teinte) * 0.035; }; return g;
  }
  /** Le mouton no 37, en bois, sur roulettes. */
  const mouton = () => groupe(...[[-0.16, 0.36, 0], [0.02, 0.4, 0.06], [0.16, 0.36, 0], [-0.04, 0.38, -0.08], [0.1, 0.44, -0.04], [-0.12, 0.46, 0.02]].map(([x, y, z]) => boule(0.14, couleur('#d98a4a'), x, y, z)), boule(0.1, couleur('#3a2a22'), 0.32, 0.44, 0.02), ...[[-0.16, 0.1], [0.16, 0.1], [-0.16, -0.1], [0.16, -0.1]].flatMap(([x, z]) => [bloc(0.05, 0.2, 0.05, boisSombre(), x, 0.1, z), poser(penche(rond(0.08, 0.08, 0.05, couleur('#c8453a'), 0, 0, 0, 10), Math.PI / 2), x, 0.08, z + 0.02)]), bloc(0.62, 0.05, 0.3, bois(), 0, 0.1));
  /** Le coeur de la grande lanterne : un bruleur sous verre, ses cuves, ses cadrans. Quatre cases de large. */
  function coeur_lampe() {
    const flammes = groupe(...[[0, 1.1, 0], [-0.2, 0.8, 3], [0.2, 0.86, 6]].map(([x, k, n], i) => poser(FEUX3D.flamme(k, n), x, 0, i ? 0.08 : 0))), verre = rond(0.62, 0.7, 1.5, K.materiau('verrelampe', () => new T.MeshLambertMaterial({ color: '#cfeaf0', transparent: true, opacity: 0.26, depthWrite: false })), 0, 0.62, 0, 14); flammes.position.set(0, 0.72, 0); verre.castShadow = false;
    const cadran = (x) => groupe(poser(penche(rond(0.19, 0.19, 0.08, laiton(), 0, 0, 0, 12), Math.PI / 2), x, 1.5, 0.34), poser(penche(rond(0.15, 0.15, 0.09, couleur('#f6efdc'), 0, 0, 0, 12), Math.PI / 2), x, 1.5, 0.35), poser(penche(bloc(0.02, 0.13, 0.02, couleur('#c8362c')), 0, x < 0 ? 0.9 : -0.9), x, 1.5, 0.45));
    const cuve = (x) => groupe(rond(0.46, 0.5, 1.7, couleur('#b0683a'), x, 0.08, -0.06, 14), rond(0.52, 0.52, 0.08, laiton(), x, 0.3, -0.06, 14), rond(0.52, 0.52, 0.08, laiton(), x, 1.34, -0.06, 14), rond(0.3, 0.46, 0.2, couleur('#c87a44'), x, 1.78, -0.06, 14));
    const g = groupe(rond(0.86, 0.95, 0.3, fer(), 0, 0, 0, 14), rond(0.8, 0.8, 0.32, laiton(), 0, 0.3, 0, 14), verre, flammes, rond(0.72, 0.72, 0.1, laiton(), 0, 2.1, 0, 14), rond(0.3, 0.6, 0.34, fer(), 0, 2.2, 0, 14), cuve(-1.5), cuve(1.5), cadran(-1.5), cadran(1.5), ...[-1, 1].flatMap((s) => [bloc(0.62, 0.1, 0.1, laiton(), s * 0.98, 0.5, 0), bloc(0.62, 0.08, 0.08, B.rouille(), s * 0.98, 1.1, 0)]));
    g.userData.lampe = [0, 1.3, 0.9, '#ffd070', 15]; g.userData.tourner = (t) => { flammes.scale.set(1 + Math.sin(t * 5.88) * 0.06, 1 + Math.sin(t * 8.33) * 0.12, 1); }; return g;
  }
  /** Trois grands leviers : le quai, la ville, le phare. Trois cases de large. */
  const leviers = () => groupe(bloc(2.6, 0.5, 0.5, B.fer()), bloc(2.7, 0.08, 0.6, laiton(), 0, 0.5), ...[['#3f8aa8', 0.7], ['#e0b050', 0.95], ['#c8453a', 1.25]].flatMap(([t, h], i) => { const m = penche(groupe(bloc(0.09, h, 0.09, laiton()), boule(0.12, couleur(t), 0, h + 0.06)), -0.3); m.position.set((i - 1) * 0.86, 0.5, 0.05); return [m, bloc(0.34, 0.16, 0.02, couleur('#f3ead2'), (i - 1) * 0.86, 0.2, 0.26)]; }));
  /** Un pan de mur blanc, et ce qu'on y a ecrit a la craie noire. Deux cases de large. */
  function mur_ecrit() {
    const t = MOBILIER.tableau('murecrit', 62, 46, (c) => {
      c.fillStyle = '#e8dcc6'; c.fillRect(0, 0, 62, 46); c.fillStyle = '#d4c4aa'; for (let k = 0; k < 26; k++) c.fillRect((k * 23) % 60, (k * 17) % 44, 3 + k % 4, 1); c.fillStyle = '#b8a488'; [[4, 3, 9, 4], [40, 5, 12, 4], [20, 1, 8, 3]].forEach((q) => c.fillRect(...q)); c.fillStyle = '#2a2430';
      const G = { L: ['100', '100', '100', '100', '111'], A: ['010', '101', '111', '101', '101'], N: ['101', '111', '111', '111', '101'], U: ['101', '101', '101', '101', '111'], I: ['1', '1', '1', '1', '1'], T: ['111', '010', '010', '010', '010'] }; let x = 6; [...'LA NUIT'].forEach((l, i) => { if (l === ' ') { x += 3; return; } G[l].forEach((r, y) => [...r].forEach((b, k) => { if (b === '1') c.fillRect(x + k * 2, 27 + y * 2 + (i % 3 === 1 ? 1 : 0), 2, 2); })); x += G[l][0].length * 2 + 2; });
      [[53, 12, 2, 8], [50, 15, 8, 2], [51, 13, 2, 2], [55, 13, 2, 2], [51, 17, 2, 2], [55, 17, 2, 2], [51, 20, 1, 4], [56, 20, 1, 4]].forEach((q) => c.fillRect(...q));
    }); t.position.set(0, 0.02, 0.21); return groupe(bloc(1.96, 1.5, 0.4, pierre()), bloc(2.06, 0.12, 0.5, couleur('#9a4a34'), 0, 1.5), t);
  }
  /** Le fanal du guetteur : une grosse lampe a lentille, tournee vers le large. */
  function fanal_signal() { const t = groupe(penche(rond(0.4, 0.4, 0.7, laiton(), 0, 0, 0, 14), Math.PI / 2), poser(penche(rond(0.34, 0.34, 0.06, lueur('#fff0b8', 1.7), 0, 0, 0, 14), Math.PI / 2), 0, 0, 0.7), ...[-0.18, 0, 0.18].map((y) => bloc(0.66, 0.03, 0.03, fer(), 0, y, 0.78)), rond(0.1, 0.16, 0.24, fer(), 0, 0.36, 0.3, 9)); t.position.set(0, 1.12, -0.32); t.rotation.y = -0.45; const g = groupe(rond(0.42, 0.55, 0.16, pierre(), 0, 0, 0, 10), bloc(0.14, 0.8, 0.14, fer(), 0, 0.14), bloc(0.9, 0.08, 0.14, fer(), 0, 0.74), t); g.userData.lampe = [0.3, 1.1, 0.8, '#ffe9a8', 7]; return g; }
  /** La cloche de l'extinction, sous son petit toit. */
  function cloche_ville() { const c = clochette(0.34, laiton()); c.position.set(0, 1.62, 0); const g = groupe(bloc(1.1, 0.16, 0.8, pierre()), bloc(0.12, 1.8, 0.12, boisSombre(), -0.42, 0.14), bloc(0.12, 1.8, 0.12, boisSombre(), 0.42, 0.14), bloc(1.02, 0.12, 0.14, bois(), 0, 1.74), penche(bloc(0.76, 0.07, 0.72, couleur('#a8472f'), -0.28, 1.98), 0, 0.5), penche(bloc(0.76, 0.07, 0.72, couleur('#a8472f'), 0.28, 1.98), 0, -0.5), c, bloc(0.03, 0.7, 0.03, corde(), 0, 0.5)); g.userData.tourner = (t) => { c.rotation.z = Math.sin(t * 1.11) * 0.07; }; return g; }
  /** Un reverbere eteint : la nuit, on ne voit que son ombre. */
  const lampadaire_eteint = () => { const m = couleur('#2a2430'), h = 1.62; return groupe(bloc(0.1, h, 0.1, m), bloc(0.24, 0.08, 0.24, m), bloc(0.42, 0.06, 0.06, m, 0.16, h - 0.08), bloc(0.2, 0.24, 0.2, couleur('#4a5678'), 0.32, h - 0.38), bloc(0.26, 0.05, 0.26, m, 0.32, h - 0.14)); };

  // --- Salines Blanches -----------------------------------------------------------------------
  const sel = () => LOGIS.surface('lisse', ['#c8bcc8', '#ded4da', '#f0eaec', '#ffffff'], 7);
  /** Une fleur de cristaux, posee a meme le sol. */
  const fleur_sel = () => groupe(...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2, q = penche(rond(0.012, 0.07, 0.36, lueur(i % 2 ? '#ffd8e4' : '#f4fbff', 1.12), 0, 0, 0, 5), Math.sin(a) * 0.95, -Math.cos(a) * 0.95); q.position.set(Math.cos(a) * 0.06, 0.05, Math.sin(a) * 0.06); return q; }), rond(0.012, 0.08, 0.42, lueur('#ffffff', 1.2), 0, 0.04, 0, 5), rond(0.24, 0.28, 0.05, sel(), 0, 0, 0, 9));
  /** La fontaine du bourg. teinte 0 : a sec ; 1 : l'eau y coule. Deux cases de large. */
  function fontaine_sel({ teinte = 0 }) {
    const m = sel(), g = groupe(rond(0.92, 0.98, 0.42, m, 0, 0, 0, 14), rond(0.76, 0.76, 0.04, couleur('#b8a8a0'), 0, 0.4, 0, 14), rond(0.15, 0.22, 0.9, m, 0, 0.4, 0, 9), rond(0.44, 0.2, 0.18, m, 0, 1.2, 0, 11), boule(0.14, m, 0, 1.5, 0)); if (!teinte) return g;
    g.add(poser(EAUX3D.bassin(0.78), 0, 0.46, 0), poser(EAUX3D.bassin(0.36), 0, 1.4, 0), ...EAUX3D.gerbe(6, [0, 1.62, 0], 0.46, 0.6, { monte: 0.14, gros: 0.035 })); return g;
  }
  /** La grande voile, tendue entre deux mats par-dessus la place. Huit cases de large. */
  function voile_tendue() {
    const toile = K.materiau('voiletendue', () => new T.MeshLambertMaterial({ map: X.texture('voiletendue', () => X.sprite(64, 32, (c) => { for (let x = 0; x < 64; x++) { c.fillStyle = Math.floor(x / 8) % 2 ? '#e8b83c' : '#f6ecd4'; c.fillRect(x, 0, 1, 32); } c.fillStyle = 'rgba(90,50,40,.35)'; for (let x = 0; x < 64; x += 8) c.fillRect(x, 0, 1, 32); c.fillRect(0, 0, 64, 1); c.fillRect(0, 31, 64, 1); }), { repete: false }), side: T.DoubleSide }));
    const nappe = B.maille('nappevoile', () => { const q = new T.PlaneGeometry(7.6, 2.6, 16, 6); q.rotateX(-Math.PI / 2 + 0.42); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 3.8; p.setY(i, p.getY(i) - 0.55 * (1 - u * u) + Math.sin(u * 7) * 0.05); } q.computeVertexNormals(); return q; }, toile); nappe.position.set(0, 3.5, 0.1);
    const mat = (x) => groupe(rond(0.1, 0.14, 4.1, boisSombre(), x, 0, -0.2, 8), rond(0.13, 0.13, 0.1, laiton(), x, 3.9, -0.2, 8), penche(bloc(0.04, 1.5, 0.04, corde(), x, 0, 0.5), -0.5, x < 0 ? 0.3 : -0.3)); const g = groupe(nappe, mat(-3.85), mat(3.85)); g.userData.tourner = (t) => { nappe.position.y = 3.5 + Math.sin(t * 1.11) * 0.04; }; return g;
  }
  /** Une file de fourmis, avec leurs cristaux de sucre. A plat. */
  const fourmis = () => groupe(...Array.from({ length: 7 }, (_, i) => { const x = -0.42 + i * 0.14, z = Math.sin(i * 1.3) * 0.07, n = couleur('#2a1a18'); return groupe(boule(0.035, n, x, 0.04, z), boule(0.028, n, x + 0.055, 0.045, z), bloc(0.05, 0.05, 0.05, couleur(i % 2 ? '#ffffff' : '#ffd0dc'), x + 0.01, 0.075, z)); }));
  const jarre = () => groupe(rond(0.22, 0.16, 0.22, couleur('#b05a3c'), 0, 0, 0, 11), rond(0.24, 0.24, 0.16, couleur('#c86a48'), 0, 0.2, 0, 11), rond(0.15, 0.22, 0.12, couleur('#b05a3c'), 0, 0.36, 0, 11), rond(0.19, 0.17, 0.07, bois(), 0, 0.47, 0, 11), bloc(0.2, 0.12, 0.02, couleur('#f3ead2'), 0, 0.2, 0.235));
  /** Un bloc de sel rose, a peine lumineux. */
  const sel_rose = () => groupe(...[[0, 0, 0.62, 0.17], [-0.22, 0.06, 0.4, 0.13], [0.22, 0.04, 0.46, 0.13], [0.04, 0.2, 0.3, 0.12], [-0.12, -0.16, 0.34, 0.11]].map(([x, z, h, r], i) => penche(rond(r * 0.3, r, h, lueur(['#ff9ab0', '#ffb8c4', '#f58aa8'][i % 3], 0.95), x, 0, z, 6), z * 0.9, -x * 0.9)));

  return { fleur_sel, fontaine_sel, voile_tendue, fourmis, jarre, sel_rose, touffe, mortiers, chat, mouton, coeur_lampe, leviers, mur_ecrit, fanal_signal, cloche_ville, lampadaire_eteint };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
