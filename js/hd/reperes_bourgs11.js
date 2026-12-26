// Reperes des villes d'East Blue, troisieme serie (modeles originaux, d'apres les lieux du manga) : le Baratie.
var REPERES_BOURGS11 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, laiton, fer, corde } = B, { surface } = LOGIS, { tourner, en, tube } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, noir = () => couleur('#23242c'), ivoire = () => couleur('#f6eedc'), nappe = () => couleur('#f4f0e4');
  const { oeuf, decoupe } = DECOUPE3D;
  const planches = (cle, r) => surface('planche', r, cle);

  // --- le Baratie -----------------------------------------------------------------------------
  const ECAILLE = ['#1f5f6a', '#2f808a', '#48a2a4', '#7cc6bc'], ecaille = () => surface('tuiles', ECAILLE, 91), ventre = () => couleur('#f2dfb0'), nageoire = () => couleur('#e07a34');
  /** La tete du poisson : le restaurant regarde l'est, la gueule ouverte. Cinq cases sur quatre. */
  function tete_poisson() {
    const p = ecaille(), v = ventre(), rouge = couleur('#a83a34'), dents = (y, s) => Array.from({ length: 6 }, (_, i) => { const a = -1 + i * 0.4; return penche(rond(s > 0 ? 0.02 : 0.12, s > 0 ? 0.12 : 0.02, 0.32, ivoire(), 1.55 + Math.cos(a) * 0.62, y, Math.sin(a) * 1.2, 6), 0, 0); });
    const g = groupe(oeuf(1.6, p, [1.2, 1.05, 1.1], -0.5, 1.15, 0), penche(oeuf(1.3, p, [1.3, 0.62, 1.05], 0.95, 1.86, 0), 0, 0.2), penche(oeuf(1.25, v, [1.3, 0.5, 1.04], 0.85, 0.42, 0), 0, -0.14), oeuf(1, rouge, [1.05, 0.62, 1.05], 0.9, 1.14, 0), ...dents(1.34, -1), ...dents(0.74, 1),
      ...[-1, 1].flatMap((z) => [boule(0.44, ivoire(), 0.35, 2.52, z * 0.82), boule(0.22, noir(), 0.62, 2.62, z * 1), boule(0.07, ivoire(), 0.72, 2.76, z * 1.08), poser(decoupe('ouie', [[0, 0], [-1, 0.5], [-1.15, 0], [-0.9, -0.55]], 0.14, nageoire()), -0.55, 1.1, z * 1.72, z * 0.3)]),
      poser(decoupe('crete', [[-1.5, 0], [-1.2, 0.85], [-0.75, 0.6], [-0.4, 1.05], [0.05, 0.62], [0.5, 0.75], [0.7, 0]], 0.16, nageoire()), -0.4, 2.7, 0));
    g.userData = { tourner: (t) => { g.position.y = Math.sin(t * 0.7) * 0.03; } }; return groupe(g);
  }
  /** Sa queue, a l'autre bout. Trois cases sur deux. */
  const queue_poisson = () => { const n = nageoire(), q = groupe(poser(decoupe('queue', [[0.5, 0], [-0.5, 0.35], [-1.5, 1.7], [-1.1, 0.5], [-1.35, -0.2], [-0.4, -0.3]], 0.2, n), 0, 1.3, 0)); const g = groupe(oeuf(1, ecaille(), [1.6, 0.8, 0.9], 0.6, 0.9, 0), q); g.userData = { tourner: (t) => { q.rotation.y = Math.sin(t * 0.9) * 0.16; } }; return g; };
  const hublot = (x, y, z, r = 0.24) => groupe(en(tourner(rond(r + 0.07, r + 0.07, 0.08, laiton(), 0, 0, 0, 14), Math.PI / 2), x, y, z - 0.02), en(tourner(rond(r, r, 0.1, lueur('#ffd792', 1.2), 0, 0, 0, 14), Math.PI / 2), x, y, z));
  const store = (l, x, y, z) => groupe(...Array.from({ length: Math.round(l / 0.4) }, (_, i) => penche(bloc(0.4, 0.05, 0.86, couleur(i % 2 ? '#fdf6e4' : '#c8402f'), x - l / 2 + 0.2 + i * 0.4, y, z), 0.36)));
  /** Le restaurant, sur le dos du poisson : deux etages, des stores, une enseigne, et un toit repare avec trois planches. */
  function baratie({ l, p, porte }) {
    const mur = planches(92, ['#a87444', '#c4905a', '#dcae78', '#f0cc9a']), haut = planches(93, ['#e4d4b0', '#efe2c4', '#f8f0da', '#fffaea']), toit = surface('tuiles', ['#7e2f26', '#a8463a', '#cc6852', '#ea9a7e'], 94), L = l - 0.3, P = p - 0.3, z = P / 2, x = porte - l / 2 + 0.5, f = boisSombre();
    const fenetres = Array.from({ length: l }, (_, i) => i - l / 2 + 0.5).filter((a) => Math.abs(a - x) > 1.1), g = groupe(bloc(L, 0.26, P + 0.1, f), bloc(L, 2, P, mur, 0, 0.2), bloc(L + 0.3, 0.16, P + 0.4, f, 0, 2.16), ...fenetres.map((a) => hublot(a, 1.12, z + 0.02)), bloc(L * 0.72, 1.5, P * 0.78, haut, 0, 2.3), bloc(L * 0.72 + 0.4, 0.14, P * 0.78 + 0.4, f, 0, 3.78), ...[-0.3, -0.18, 0.18, 0.3].map((a) => hublot(a * L, 3, P * 0.39 + 0.02, 0.2)), store(L * 0.34, -L * 0.3, 1.98, z + 0.36), store(L * 0.34, L * 0.3, 1.98, z + 0.36));
    const pan = (s) => { const q = bloc(L * 0.72 + 0.5, 0.14, P * 0.56, toit); q.rotation.x = s * 0.5; return poser(groupe(q), 0, 4.18, s * P * 0.21); };
    g.add(pan(1), pan(-1), ...[-0.3, 0, 0.3].map((a, i) => { const q = penche(bloc(1.5, 0.08, 0.24, bois(), 0, 0, 0), 0.5, (i - 1) * 0.4); return poser(groupe(q), L * 0.2 + a * 0.4, 4.22 - i * 0.05, P * 0.24 + a * 0.3); }), bloc(0.5, 1.1, 0.5, surface('brique', ['#6e3a30', '#8c4c3e', '#aa6450', '#c8826a'], 95), -L * 0.28, 3.9, -0.2), bloc(0.62, 0.14, 0.62, f, -L * 0.28, 5, -0.2));
    g.add(bloc(1.3, 1.6, 0.1, f, x, 0.2, z), ...[-0.29, 0.29].flatMap((a) => [bloc(0.54, 1.46, 0.08, couleur('#2f6a74'), x + a, 0.22, z + 0.05), en(tourner(rond(0.15, 0.15, 0.06, lueur('#ffd792', 1.1), 0, 0, 0, 12), Math.PI / 2), x + a, 1.26, z + 0.09)]), poser(tableau('enseignebaratie', 96, 24, (c) => { c.fillStyle = '#5a2a20'; c.fillRect(0, 0, 96, 24); c.fillStyle = '#8c4632'; c.fillRect(2, 2, 92, 20); c.fillStyle = '#ffe6a8'; c.font = 'bold 17px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BARATIE', 48, 13); }, 3.1, 0.78), x, 2.28, z + 0.32));
    g.userData.fumee = [-L * 0.28, 5.2, -0.2]; return g;
  }
  /** Une table de la terrasse, nappe blanche. teinte 0 : huitres ; 1 : soupe ; 2 : thon ; 3 : gateau ; 4 : vide. */
  function table_dressee({ teinte = 0 }) {
    const n = nappe(), plat = [
      () => [rond(0.3, 0.26, 0.05, couleur('#a8c8d8'), 0, 0.74, 0, 14), ...[0, 1, 2, 3, 4].map((i) => oeuf(0.09, couleur(i % 2 ? '#8a8478' : '#b0a898'), [1.2, 0.5, 0.9], Math.cos(i * 1.26) * 0.17, 0.81, Math.sin(i * 1.26) * 0.17)), boule(0.06, couleur('#f0d048'), 0, 0.83, 0)],
      () => [rond(0.28, 0.18, 0.2, ivoire(), 0, 0.72, 0, 14), rond(0.25, 0.25, 0.03, couleur('#e09a3c'), 0, 0.9, 0, 14), boule(0.05, couleur('#5f9a3a'), 0.08, 0.93, 0.05), boule(0.05, couleur('#c8483a'), -0.08, 0.93, -0.04)],
      () => [oeuf(0.4, ivoire(), [1, 0.1, 0.62], 0, 0.75, 0), oeuf(0.26, couleur('#4a6a98'), [1.15, 0.5, 0.6], 0, 0.84, 0), poser(decoupe('queuethon', [[0, 0], [-0.2, 0.15], [-0.2, -0.15]], 0.06, couleur('#38527c')), -0.28, 0.86, 0), boule(0.03, noir(), 0.2, 0.92, 0.1)],
      () => [rond(0.28, 0.28, 0.2, couleur('#f0b0b8'), 0, 0.74, 0, 14), rond(0.19, 0.19, 0.18, ivoire(), 0, 0.94, 0, 14), rond(0.11, 0.11, 0.14, couleur('#f0b0b8'), 0, 1.12, 0, 12), boule(0.07, couleur('#d0303c'), 0, 1.3, 0)], () => [],
    ][teinte % 5]();
    const g = groupe(rond(0.12, 0.2, 0.6, boisSombre(), 0, 0, 0, 9), rond(0.5, 0.54, 0.3, n, 0, 0.42, 0, 16), rond(0.52, 0.52, 0.04, n, 0, 0.7, 0, 16), ...plat); if (teinte === 1) g.userData.fumee = [0, 1, 0]; return g;
  }
  /** Le passe-plat de la cuisine, avec sa sonnette. Trois cases de large. */
  const passe_plat = () => groupe(bloc(2.8, 0.82, 0.7, planches(96, ['#6a4a34', '#8a6446', '#aa8260', '#c8a27e'])), bloc(2.94, 0.1, 0.84, couleur('#c4ccd0'), 0, 0.82), ...[-0.9, 0, 0.9].flatMap((x) => [rond(0.32, 0.28, 0.04, ivoire(), x, 0.92, 0.02, 14), oeuf(0.27, couleur('#d4dce0'), [1, 0.8, 1], x, 0.96, 0.02), boule(0.05, laiton(), x, 1.2, 0.02)]), rond(0.09, 0.11, 0.07, laiton(), 1.28, 0.92, 0.22, 10));
  /** Un citron tout rond, tombe d'une caisse. */
  const citron = () => groupe(oeuf(0.19, couleur('#f4d23c'), [1.25, 1, 1], 0, 0.18, 0), boule(0.05, couleur('#e0b428'), 0.24, 0.18, 0), poser(oeuf(0.1, couleur('#5f9a3a'), [1.4, 0.3, 0.7]), -0.24, 0.3, 0, 0.4));
  const POISSONS = ['#3a7ad0', '#e8503c', '#f0b43c', '#8a5ac0'], petitPoisson = (k, r = 1) => { const c = couleur(POISSONS[k % 4]); return groupe(oeuf(0.12 * r, c, [1.3, 0.85, 0.6]), poser(decoupe('nageoirepetite', [[0, 0], [-0.14, 0.11], [-0.14, -0.11]], 0.04, c), -0.12 * r, 0, 0), boule(0.022 * r, noir(), 0.09 * r, 0.03 * r, 0.06 * r)); };
  const eau = () => K.materiau('eaubocal', () => new T.MeshLambertMaterial({ color: '#8fd0e0', transparent: true, opacity: 0.42, depthWrite: false }));
  /** Un poisson dans un bocal, un par mer du monde. */
  function bocal_poisson({ teinte = 0 }) { const q = petitPoisson(teinte, 1.15); q.position.set(0, 0.3, 0); const g = groupe(rond(0.17, 0.17, 0.05, laiton(), 0, 0.58, 0, 14), q, rond(0.27, 0.24, 0.54, eau(), 0, 0.02, 0, 16)); g.userData = { tourner: (t) => { q.rotation.y = t * 0.8 + teinte; q.position.y = 0.3 + Math.sin(t * 2 + teinte) * 0.04; } }; return g; }
  /** Le grand vivier de la salle. teinte 0 : vide ; 1 : quatre poissons des quatre mers. Trois cases de large. */
  function vivier({ teinte = 0 }) {
    const f = boisSombre(), g = groupe(bloc(2.9, 0.4, 0.86, f), bloc(2.9, 0.1, 0.86, f, 0, 1.36), ...[-1.4, 1.4].flatMap((x) => [-0.38, 0.38].map((z) => bloc(0.1, 1, 0.1, laiton(), x, 0.4, z))), bloc(2.7, 0.08, 0.7, couleur('#e4cc94'), 0, 0.4), ...[[-1, 0.3], [-0.2, 0.5], [0.9, 0.36]].map(([x, h]) => bloc(0.08, h, 0.08, couleur('#4f9a6a'), x, 0.46, -0.16)), boule(0.12, couleur('#c86a6a'), 0.4, 0.5, 0.1)), nageurs = teinte ? [0, 1, 2, 3].map((k) => petitPoisson(k, 1.3)) : [];
    nageurs.forEach((q) => g.add(q)); g.add(bloc(2.72, 0.9, 0.72, eau(), 0, 0.44)); const placer = (t) => nageurs.forEach((q, k) => { const a = t * (0.5 + k * 0.08) + k * 1.57; q.position.set(Math.cos(a) * 1.05, 0.72 + k * 0.13, Math.sin(a) * 0.2); q.rotation.y = Math.sin(a) > 0 ? Math.PI : 0; }); placer(0); g.userData = { tourner: placer }; return g;
  }

  /** La porte de la cuisine : deux battants, deux hublots, et la trace d'un pied sur celui de droite. */
  const porte_battante = () => { const f = boisSombre(), v = () => couleur('#c8483a'); return groupe(bloc(0.12, 1.9, 0.16, f, -0.56), bloc(0.12, 1.9, 0.16, f, 0.56), bloc(1.24, 0.16, 0.2, f, 0, 1.86), ...[-0.25, 0.25].flatMap((x) => [bloc(0.48, 1.5, 0.08, v(), x, 0.16), en(tourner(rond(0.15, 0.15, 0.1, laiton(), 0, 0, 0, 12), Math.PI / 2), x, 1.18, 0), en(tourner(rond(0.11, 0.11, 0.12, lueur('#ffe0a0', 1.3), 0, 0, 0, 12), Math.PI / 2), x, 1.18, 0)]), bloc(0.13, 0.2, 0.02, noir(), 0.27, 0.42, 0.05)); };
  /** Deux bottes rouges, dont une ne sert plus. */
  const bottes_rouges = () => { const c = couleur('#a8302a'), s = noir(), botte = (x, r) => tourner(groupe(rond(0.13, 0.11, 0.46, c, 0, 0.08, 0, 10), rond(0.15, 0.15, 0.08, couleur('#c8483a'), 0, 0.5, 0, 10), bloc(0.22, 0.16, 0.4, c, 0, 0.03, 0.1), bloc(0.24, 0.05, 0.44, s, 0, 0, 0.1)).translateX(x), 0, r, 0); return groupe(bloc(1, 0.12, 0.6, boisSombre()), poser(groupe(botte(-0.22, 0.1), botte(0.24, -0.15)), 0, 0.12, 0)); };

  // --- la flotte de Krieg ---------------------------------------------------------------------
  const pontKrieg = () => planches(98, ['#5a4636', '#7a624c', '#9a8066', '#bca286']), KRIEG = { teinte: '#4c4a36', embleme: 'aucun' }, GROS = 1.36, TRANCHE = -0.55;
  /** Le galion de Don Krieg, le meme que celui du chantier naval. teinte 0 : entier, mais dans quel etat ; 1 : coupe en deux d'un seul coup de sabre. Dix cases de long. */
  function galion_krieg({ teinte = 0 }) {
    if (!teinte) {
      const { corps } = EPAVES3D.ruine('dreadnaught', KRIEG, { trous: [[-0.7, 0.95, 0.36, 0.24], [1.2, 1.2, 0.42, 0.2], [2.2, 0.8, 0.22, 0.24]], casse: [1.95, 3.1] }), g = groupe(corps); corps.scale.setScalar(GROS); corps.position.y = -0.55;
      g.userData = { tourner: (t) => { g.rotation.x = Math.sin(t * 0.5) * 0.02; g.rotation.z = -0.03 + Math.sin(t * 0.37) * 0.012; } }; return groupe(g);
    }
    const { arriere, avant } = EPAVES3D.ruine('dreadnaught', KRIEG, { coupe: TRANCHE, trous: [[1.4, 1.1, 0.3, 0.2]] }), centrer = (q, x) => { q.position.x = -x * GROS; q.scale.setScalar(GROS); return groupe(q); }, a = centrer(arriere, -1.8), b = centrer(avant, 1.3); a.position.set(-3.75, -0.9, 0); b.position.set(3, -0.95, 0);
    const g = groupe(a, b); g.userData = { tourner: (t) => { a.rotation.z = -0.3 + Math.sin(t * 0.6) * 0.014; b.rotation.z = 0.27 + Math.sin(t * 0.6 + 1) * 0.014; } }; g.userData.tourner(0); return g;
  }
  /** Des morceaux de galion qui flottent. */
  const epave = ({ teinte = 0 }) => { const d = pontKrieg(), g = groupe(...[[0, 0, 1.6, 0.2], [-0.3, 0.44, 1.2, -0.3], [0.4, -0.4, 1.3, 0.5]].map(([x, z, l, r]) => tourner(bloc(l, 0.1, 0.3, d, x, 0.02, z), 0, r, 0)), teinte ? poser(groupe(K.tonneau()), 0.5, -0.2, 0.3) : tourner(rond(0.1, 0.12, 1.5, boisSombre(), 0, 0, 0, 8), 0, 0.4, 1.35)); g.userData = { tourner: (t) => { g.position.y = Math.sin(t * 1.2 + teinte) * 0.05; g.rotation.z = Math.sin(t * 0.9) * 0.03; } }; return groupe(g); };
  /** La barque d'un seul homme : un cercueil, une croix pour mat, deux cierges verts. */
  const barque_cercueil = () => { const n = noir(), g = groupe(en(tourner(decoupe('cercueil', [[-1.5, -0.34], [-0.7, -0.62], [1.5, -0.3], [1.5, 0.3], [-0.7, 0.62], [-1.5, 0.34]], 0.42, n), -Math.PI / 2), 0, 0.21, 0), bloc(2.7, 0.04, 0.06, laiton(), 0, 0.42, 0.42), bloc(0.7, 0.95, 0.6, couleur('#5a2434'), -0.5, 0.42), bloc(0.86, 0.3, 0.7, couleur('#742e40'), -0.4, 0.42), bloc(0.14, 2.7, 0.14, n, -1.1, 0.4), bloc(0.14, 0.14, 1.3, n, -1.1, 2.2), bloc(1.1, 0.14, 0.14, n, -1.1, 2.2), ...[-0.4, 0.4].flatMap((z) => [rond(0.07, 0.07, 0.36, ivoire(), 1.1, 0.42, z * 0.5, 8), boule(0.09, lueur('#7af0a0', 2.4), 1.1, 0.86, z * 0.5)])); g.userData = { tourner: (t) => { g.position.y = Math.sin(t) * 0.03; } }; return groupe(g); };

  return { porte_battante, bottes_rouges, tete_poisson, queue_poisson, baratie, table_dressee, passe_plat, citron, bocal_poisson, vivier, galion_krieg, epave, barque_cercueil };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
