// Reperes des villages, sixieme serie (modeles originaux) : le Bastion Blanc.
var REPERES_BOURGS6 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, maille, poser, laiton, fer, corde } = B, { enLigne, surface } = LOGIS, { couche } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, tourne = (o, y) => { o.rotation.y = y; return o; };

  // --- Le Bastion Blanc -------------------------------------------------------------------------------
  const MARINE = '#2c4a72', ROUGE = '#b8433a', PAPIERS = ['#f6efdc', '#ece0c4', '#e2d3b0'], blanc = () => surface('blocs', ['#b4bcc2', '#ced4d6', '#e6e8e4', '#fbfaf2'], 41), acier = () => couleur('#4a4754');
  /** Une pile de feuilles pas tout a fait d'aplomb, haute de n paquets. */
  const pile = (n, x, z, graine = 1) => { const d = X.des(graine * 31 + n); return groupe(...Array.from({ length: n }, (_, i) => tourne(bloc(0.42, 0.13, 0.54, couleur(PAPIERS[(i + graine) % 3]), x + (d() - 0.5) * 0.1, i * 0.13, z + (d() - 0.5) * 0.08), (d() - 0.5) * 0.34)), bloc(0.44, 0.02, 0.05, couleur(ROUGE), x, n * 0.13, z)); };
  /** Des lignes d'ecriture : trop petites pour etre lues, assez pour qu'on y croie. */
  const lignes = (c, x, y, l, n, ton = '#6a6258') => { c.fillStyle = ton; for (let i = 0; i < n; i++) c.fillRect(x, y + i * 3, l - ((i * 7) % 5) * 2, 1); };

  /** Le guichet. teinte 0 : ouvert, avec sa petite cloche ; 1 : le volet baisse, « revenez hier ». Trois cases de large. */
  function guichet({ teinte = 0 }) {
    const cadre = groupe(bloc(2.9, 0.76, 0.62, boisSombre()), bloc(3, 0.1, 0.78, bois(), 0, 0.76, 0.04), ...[-1.4, 1.4].map((x) => bloc(0.16, 1.48, 0.2, bois(), x, 0.86, -0.16)), bloc(3, 0.36, 0.26, couleur(MARINE), 0, 2.2, -0.16), bloc(2.9, 0.05, 0.3, laiton(), 0, 2.18, -0.15), ...enLigne(3, 1.9, (x) => bloc(0.7, 0.44, 0.03, couleur('#5a4034'), x, 0.16, 0.32)));
    const enseigne = tableau('enseigneguichet' + teinte, 64, 9, (c) => { c.fillStyle = MARINE; c.fillRect(0, 0, 64, 9); c.fillStyle = teinte ? '#e08a6a' : '#f3e6b8'; [[12, 5], [19, 3], [24, 6], [32, 4], [38, 5], [45, 7]].forEach(([x, l]) => { c.fillRect(x, 3, l, 1); c.fillRect(x, 5, l - 1, 1); }); }); enseigne.position.set(0, 2.24, -0.02);
    if (teinte) return groupe(cadre, enseigne, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => bloc(2.66, 0.14, 0.05, couleur(i % 2 ? '#8d99a4' : '#a6b1ba'), 0, 0.88 + i * 0.16, -0.14)));
    return groupe(cadre, enseigne, ...[-1.16, -0.86, 0.86, 1.16].map((x) => rond(0.03, 0.03, 1.32, laiton(), x, 0.86, -0.16, 6)), pile(3, -1.06, 0.1, 3).translateY(0.86), poser(rond(0.13, 0.15, 0.08, laiton(), 0, 0, 0, 12), 0.62, 0.86, 0.2), boule(0.045, fer(), 0.62, 0.97, 0.2), poser(groupe(rond(0.09, 0.1, 0.07, couleur(ROUGE), 0, 0, 0, 10), rond(0.035, 0.05, 0.16, bois(), 0, 0.07, 0, 8)), 1.06, 0.86, 0.14), bloc(0.4, 0.02, 0.3, couleur(PAPIERS[0]), 0.1, 0.86, 0.2));
  }
  /** Dix ans de formulaires. teinte 0 : des piles plus hautes qu'un homme ; 1 : ce qu'il en reste. Deux cases de large. */
  function paperasse({ teinte = 0 }) {
    if (teinte) return groupe(pile(2, -0.4, 0, 5), pile(1, 0.4, 0.1, 7), ...[[-0.8, 0.4], [0, 0.5], [0.8, -0.1]].map(([x, z], i) => tourne(bloc(0.3, 0.02, 0.4, couleur(PAPIERS[i])), i * 0.8).translateX(x).translateZ(z)));
    return groupe(pile(15, -0.56, -0.1, 1), pile(11, 0.06, -0.16, 2), pile(13, 0.62, -0.04, 4), pile(6, -0.26, 0.42, 5), pile(4, 0.44, 0.44, 6), tourne(bloc(0.3, 0.02, 0.4, couleur(PAPIERS[0]), 0.92, 0, 0.44), 0.5));
  }
  /** Le grand tampon de la porte : pour les decisions importantes. teinte 1 : retourne, on lit ce qu'il a imprime pendant dix ans. Deux cases de large. */
  function tampon_geant({ teinte = 0 }) {
    const manche = () => groupe(rond(0.2, 0.34, 0.6, bois(), 0, 0.5, 0, 14), rond(0.16, 0.2, 0.5, bois(), 0, 1.1, 0, 14), boule(0.34, bois(), 0, 1.78, 0), rond(0.26, 0.26, 0.1, laiton(), 0, 1.02, 0, 14)), socle = () => groupe(bloc(1.5, 0.36, 1, boisSombre(), 0, 0.14), bloc(1.4, 0.14, 0.9, couleur(ROUGE)));
    if (!teinte) return groupe(socle(), manche(), bloc(1.8, 0.02, 1.2, couleur('#8a2f2a')));
    const face = tableau('facetampon', 44, 28, (c) => { c.fillStyle = '#b8433a'; c.fillRect(0, 0, 44, 28); c.fillStyle = '#e8a898'; c.strokeStyle = '#e8a898'; c.fillRect(3, 3, 38, 1); c.fillRect(3, 24, 38, 1); c.fillRect(3, 3, 1, 22); c.fillRect(40, 3, 1, 22); [[8, 5], [15, 4], [21, 5], [28, 4], [34, 3]].forEach(([x, l]) => { c.fillRect(x, 10, l, 2); c.fillRect(x, 13, 1, 3); c.fillRect(x + l - 1, 13, 1, 3); c.fillRect(x, 17, l, 2); }); }); face.position.set(0, 0.12, 0.62);
    return groupe(poser(penche(groupe(socle(), manche()), -Math.PI / 2, 0), 0, 0.56, 0.6), penche(face, 0, 0));
  }
  /** Le tableau des grades : onze echelons, et une petite plaque qu'on deplace. teinte : l'echelon atteint, de 0 a 5. Trois cases de large, contre un mur. */
  function tableau_grades({ teinte = 0 }) {
    const t = tableau('grades' + teinte, 88, 40, (c) => {
      c.fillStyle = '#35588a'; c.fillRect(0, 0, 88, 40); c.fillStyle = '#4c78b0'; c.fillRect(2, 2, 84, 36); c.fillStyle = '#d6b45c'; c.fillRect(2, 2, 84, 1); c.fillRect(2, 37, 84, 1);
      for (let i = 0; i < 6; i++) { const x = 6 + i * 13, y = 29 - i * 4, atteint = i <= teinte; c.fillStyle = atteint ? '#f1e5c9' : '#7f9cc4'; c.fillRect(x, y, 11, 2); for (let k = 0; k <= i; k++) { c.fillStyle = atteint ? '#e8c35a' : '#6a88b4'; c.fillRect(x + 1 + (k % 3) * 3, y - 3 - Math.floor(k / 3) * 3, 2, 2); } if (i === teinte) { c.fillStyle = '#d9553f'; c.fillRect(x + 4, y + 4, 3, 3); c.fillRect(x + 3, y + 5, 5, 1); } }
    });
    t.position.set(0, 0.76, -0.38); return groupe(t, bloc(2.92, 0.07, 0.1, bois(), 0, 0.68, -0.42), bloc(2.92, 0.07, 0.1, bois(), 0, 2.02, -0.42), ...[-1.42, 1.42].map((x) => bloc(0.07, 1.36, 0.1, bois(), x, 0.7, -0.42)));
  }
  /** Un lit de caserne. teinte 0 : au carre, on y ferait rebondir une piece ; 1 : defait, avec quelqu'un dedans ; 2 : fait au carre, avec quelqu'un dedans. Une case de large, deux de profondeur. */
  function lit_carre({ teinte = 0 }) {
    const drap = couleur('#eef0ec'), laine = couleur('#6d7f94'), g = groupe(...[-0.4, 0.4].flatMap((x) => [-0.84, 0.84].map((z) => bloc(0.07, z < 0 ? 0.86 : 0.6, 0.07, acier(), x, 0, z))), bloc(0.86, 0.06, 0.06, acier(), 0, 0.8, -0.84), bloc(0.86, 0.06, 0.06, acier(), 0, 0.54, 0.84), bloc(0.84, 0.2, 1.66, drap, 0, 0.26), bloc(0.6, 0.12, 0.3, couleur('#fbfaf4'), 0, 0.46, -0.6));
    const dormeur = () => [...[[0.26, -0.02, 0.5], [0.24, 0.36, 0.48], [0.18, 0.68, 0.48]].map(([r, z, y]) => { const q = boule(r, laine, 0, y, z); q.scale.set(1.2, 0.74, 1.3); return q; }), boule(0.17, couleur('#d9a06c'), 0, 0.64, -0.56), penche(rond(0.02, 0.17, 0.34, couleur('#4f7a9a'), 0, 0.72, -0.64, 10), -1, 0.3), boule(0.05, couleur('#f3ead2'), -0.1, 0.88, -0.88)];
    if (teinte === 1) { g.add(...dormeur(), penche(bloc(0.9, 0.09, 0.7, laine, 0.14, 0.42, 0.4), 0.1, -0.2), penche(bloc(0.5, 0.1, 0.5, laine, -0.3, 0.44, 0.56), -0.1, 0.3), bloc(0.5, 0.06, 0.4, laine, 0.6, 0.02, 0.5)); return g; }
    g.add(bloc(0.88, 0.07, 1.16, laine, 0, 0.44, 0.24), bloc(0.88, 0.075, 0.18, drap, 0, 0.445, -0.3)); if (!teinte) return g;
    g.add(...dormeur());
    return g;
  }
  /** Les bidons du laitier. teinte 0 : trois, pleins ; 1 : un seul, et le verre pose dessus. */
  function bidon_lait({ teinte = 0 }) {
    const m = couleur('#b8c4cc'), clair = couleur('#dde6ea'), bidon = (x, z, k = 1) => poser(groupe(rond(0.21, 0.23, 0.5, m, 0, 0, 0, 14), rond(0.12, 0.21, 0.14, clair, 0, 0.5, 0, 14), rond(0.14, 0.12, 0.08, m, 0, 0.64, 0, 14), rond(0.15, 0.15, 0.05, clair, 0, 0.72, 0, 14), rond(0.24, 0.24, 0.04, clair, 0, 0.12, 0, 14), ...[-0.24, 0.24].map((a) => bloc(0.04, 0.16, 0.08, fer(), a, 0.4))), x, 0, z, k);
    if (!teinte) return groupe(bidon(-0.28, -0.1), bidon(0.28, -0.14, 0.4), bidon(0.02, 0.28, 0.9)); return groupe(bidon(0, 0), poser(groupe(rond(0.07, 0.055, 0.17, couleur('#dcecf0'), 0, 0, 0, 10), rond(0.062, 0.05, 0.12, lueur('#ffffff', 1), 0, 0.03, 0, 10)), 0, 0.77, 0));
  }
  /** La statue du general. Le sculpteur a attendu dix ans qu'on lui decrive le visage. teinte 1 : on a trouve : elle porte deux bidons. Deux cases de large. */
  function statue_vide({ teinte = 0 }) {
    const p = surface('blocs', ['#a4a49c', '#bebdb2', '#d6d4c6', '#ecead8'], 43), lisse = couleur('#d9d6c8'), g = groupe(bloc(1.7, 0.24, 1.3, blanc()), bloc(1.3, 0.8, 0.96, blanc(), 0, 0.24), bloc(1.44, 0.12, 1.1, blanc(), 0, 1.04), bloc(0.7, 0.22, 0.03, laiton(), 0, 0.56, 0.49));
    g.add(...[-0.16, 0.16].map((x) => bloc(0.24, 0.62, 0.3, p, x, 1.16)), bloc(0.68, 0.16, 0.4, lisse, 0, 1.72), rond(0.3, 0.38, 0.74, p, 0, 1.78, 0, 12), bloc(0.98, 0.16, 0.42, lisse, 0, 2.42), ...[-0.44, 0.44].map((x) => rond(0.16, 0.06, 0.1, laiton(), x, 2.56, 0, 10)), boule(0.25, lisse, 0, 2.78, 0), bloc(0.62, 0.07, 0.44, p, 0, 2.94), bloc(0.4, 0.18, 0.32, p, 0, 2.98));
    if (teinte) { g.add(...[-0.62, 0.62].map((x) => groupe(bloc(0.16, 0.7, 0.2, p, x * 0.86, 1.8), rond(0.17, 0.19, 0.4, couleur('#b8c4cc'), x, 1.3, 0.06, 12), rond(0.1, 0.17, 0.1, couleur('#dde6ea'), x, 1.7, 0.06, 12))), ...[-0.08, 0.08].map((x) => boule(0.028, fer(), x, 2.8, 0.23)), bloc(0.16, 0.03, 0.03, fer(), 0, 2.68, 0.23)); return g; }
    g.add(penche(bloc(0.15, 0.66, 0.18, p, -0.5, 1.82), 0, -0.1), penche(bloc(0.15, 0.7, 0.18, p, 0.62, 2.38), 0, -0.7)); return g;
  }
  const RUBANS = ['#c8553d', '#418aa6', '#e0b45a', '#7a9a4d', '#a05a86', '#f1e5c9'];
  /** Un boulet qui a un nom : un ruban, et une petite plaque. teinte : la couleur du ruban, de 0 a 5. */
  const boulet_nomme = ({ teinte = 0 }) => { const r = couleur(RUBANS[teinte % 6]); return groupe(rond(0.24, 0.28, 0.06, bois(), 0, 0, 0, 12), boule(0.27, couleur('#33303c'), 0, 0.3, 0), boule(0.08, couleur('#85808e'), 0.1, 0.44, 0.16), couche(rond(0.283, 0.283, 0.05, r, 0, 0, -0.025, 16), 0, 0.3, 0), penche(bloc(0.16, 0.08, 0.05, r, -0.1, 0.56, 0.02), 0, 0.5), penche(bloc(0.16, 0.08, 0.05, r, 0.1, 0.56, 0.02), 0, -0.5), bloc(0.2, 0.09, 0.03, laiton(), 0, 0.2, 0.27)); };
  /** Des boulets en pyramide dans leur cadre. teinte 0 : quatorze, bien ranges ; 1 : il en reste trois ; 2 : en vrac, tombes la depuis dix ans (trois cases). */
  function boulets({ teinte = 0 }) {
    const m = couleur('#3a3644'), r = 0.2, b = (x, y, z) => boule(r, m, x, y, z), cadre = groupe(...[-0.62, 0.62].map((x) => bloc(0.08, 0.1, 1.24, bois(), x)), ...[-0.62, 0.62].map((z) => bloc(1.32, 0.1, 0.08, bois(), 0, 0, z)));
    if (teinte === 2) { const d = X.des(77), rang = (n, large, y, prof) => Array.from({ length: n }, (_, i) => b(((i + 0.5) / n - 0.5) * large + (d() - 0.5) * 0.1, y, ((i % 3) - 1) * prof - 0.06)); return groupe(...rang(18, 2.8, 0.18, 0.36), ...rang(10, 1.8, 0.46, 0.26), ...rang(4, 0.8, 0.74, 0.12)); }
    if (teinte) return groupe(cadre, b(-0.4, 0.2, 0.3), b(0.1, 0.2, -0.3), b(0.42, 0.2, 0.36));
    return groupe(cadre, ...[3, 2, 1].flatMap((n, e) => Array.from({ length: n * n }, (_, i) => b(((i % n) - (n - 1) / 2) * 0.41, 0.2 + e * 0.29, (Math.floor(i / n) - (n - 1) / 2) * 0.41))));
  }
  /** Le mannequin d'exercice. teinte 0 : de paille, tout nu ; 1 : en uniforme, au garde-a-vous, la relève parfaite. */
  function mannequin({ teinte = 0 }) {
    const paille = surface('chaume', ['#a07a34', '#c49a48', '#e0bc68', '#f6dc98'], 45), tenue = teinte ? couleur('#f1f1ea') : paille, g = groupe(rond(0.05, 0.05, 1.5, bois(), 0, 0, 0, 7), bloc(0.6, 0.07, 0.4, boisSombre()), rond(0.2, 0.16, 0.62, tenue, 0, 0.62, 0, 10), penche(rond(0.07, 0.08, 0.5, tenue, -0.24, 0.72, 0, 7), 0, -0.18), penche(rond(0.07, 0.08, 0.5, tenue, 0.24, 0.72, 0, 7), 0, 0.18), boule(0.18, paille, 0, 1.44, 0), ...[-0.06, 0.06].map((x) => boule(0.022, fer(), x, 1.47, 0.17)));
    if (teinte) return groupe(g, bloc(0.42, 0.1, 0.36, couleur(MARINE), 0, 0.96), bloc(0.42, 0.07, 0.42, couleur(MARINE), 0, 1.56, 0.03), rond(0.21, 0.19, 0.12, couleur('#f1f1ea'), 0, 1.62, 0, 12), bloc(0.09, 0.09, 0.02, laiton(), 0, 1.6, 0.25), penche(rond(0.025, 0.025, 1.7, boisSombre(), 0.42, 0, 0.1, 6), 0, 0.02));
    return groupe(g, ...[-0.3, 0.3].flatMap((x) => [0, 1].map((i) => penche(bloc(0.02, 0.2, 0.02, couleur('#f6dc98'), x * 1.1, 0.62 - i * 0.04, i * 0.06), 0, x))), ...[-0.1, 0, 0.1].map((x) => penche(bloc(0.02, 0.16, 0.02, couleur('#f6dc98'), x, 1.58), 0, -x * 4)));
  }
  /** La guerite de la sentinelle, rayee de bleu et de blanc. Deux cases de large. */
  function guerite() {
    const raies = (x, z, ry) => poser(groupe(...[0, 1, 2, 3, 4, 5].map((i) => bloc(0.86, 0.3, 0.07, couleur(i % 2 ? '#f1f1ea' : MARINE), 0, 0.1 + i * 0.3))), x, 0, z, ry), noir = bloc(0.76, 1.7, 0.03, lueur('#14121a', 1), 0, 0.1, -0.34); noir.castShadow = false;
    const toit = maille('toitguerite', () => { const c = new T.ConeGeometry(0.86, 0.6, 4); c.rotateY(Math.PI / 4); c.translate(0, 0.3, 0); return c; }, couleur(MARINE));
    return groupe(bloc(1.12, 0.1, 1, blanc()), raies(-0.46, 0, Math.PI / 2), raies(0.46, 0, Math.PI / 2), noir, bloc(0.98, 0.1, 0.9, bois(), 0, 1.9), poser(toit, 0, 2, 0), boule(0.09, laiton(), 0, 2.64, 0), bloc(0.96, 0.24, 0.06, bois(), 0, 1.68, 0.44));
  }
  /** Les archives : un mur de tiroirs. teinte 0 : tous fermes ; 1 : l'un d'eux, tout en bas, est ouvert. Trois cases de large. */
  function classeurs({ teinte = 0 }) {
    const tiroirs = Array.from({ length: 24 }, (_, i) => { const x = -1.2 + (i % 6) * 0.48, y = 0.14 + Math.floor(i / 6) * 0.56, sorti = teinte && i === 4; return groupe(bloc(0.42, 0.48, 0.05, couleur(i % 5 === 2 ? '#8a6a46' : '#7a5a3a'), x, y, sorti ? 0.42 : 0.02), bloc(0.2, 0.1, 0.02, couleur('#f1e5c9'), x, y + 0.27, sorti ? 0.455 : 0.055), bloc(0.14, 0.04, 0.04, laiton(), x, y + 0.13, sorti ? 0.46 : 0.06), ...(sorti ? [bloc(0.38, 0.4, 0.4, couleur('#5a4028'), x, y, 0.2), bloc(0.3, 0.05, 0.34, couleur(PAPIERS[0]), x, y + 0.4, 0.2)] : [])); });
    return groupe(bloc(3, 2.44, 0.4, boisSombre(), 0, 0, -0.2), bloc(3.1, 0.12, 0.5, bois(), 0, 2.44, -0.18), ...tiroirs, pile(3, -0.9, -0.16, 8).translateY(2.56), pile(2, 0.7, -0.16, 9).translateY(2.56));
  }
  /** Le bureau du general : un doigt de poussiere partout, sauf un rond tout propre. teinte 0 : le verre de lait est frais ; 1 : l'ordre est signe. Trois cases de large. */
  function bureau_general({ teinte = 0 }) {
    const g = groupe(bloc(2.8, 0.12, 1, couleur('#5a3226'), 0, 0.84), ...[-1.08, 1.08].map((x) => bloc(0.56, 0.84, 0.86, couleur('#6e3e2e'), x)), ...[-1.08, 1.08].flatMap((x) => [0.12, 0.36, 0.6].map((y) => groupe(bloc(0.46, 0.18, 0.03, couleur('#82503c'), x, y, 0.44), bloc(0.1, 0.03, 0.03, laiton(), x, y + 0.08, 0.47)))), bloc(1.6, 0.5, 0.05, couleur('#5a3226'), 0, 0.34, -0.36), bloc(1, 0.016, 0.62, couleur('#33584a'), 0, 0.96), bloc(2.6, 0.012, 0.9, couleur('#8d857c'), 0, 0.955));
    g.add(poser(groupe(rond(0.05, 0.12, 0.06, laiton(), 0, 0, 0, 10), rond(0.02, 0.02, 0.34, laiton(), 0, 0.06, 0, 6), rond(0.1, 0.18, 0.16, couleur('#3f6a54'), 0, 0.38, 0, 12)), -1.02, 0.96, -0.1), bloc(0.5, 0.05, 0.36, couleur('#4a3a34'), 0.98, 0.96, -0.16));
    if (teinte) { g.add(bloc(0.5, 0.02, 0.38, couleur('#fbf6e6'), 0, 0.975, 0.08), couche(rond(0.07, 0.07, 0.01, couleur(ROUGE), 0, 0, 0, 12), 0, 0, 0).translateX(0)); g.children.at(-1).rotation.x = 0; g.children.at(-1).position.set(0.14, 0.997, 0.16); return g; }
    g.add(rond(0.16, 0.16, 0.012, couleur('#5a3226'), 0.36, 0.965, 0.1, 14), poser(groupe(rond(0.075, 0.06, 0.2, couleur('#dcecf0'), 0, 0, 0, 10), rond(0.066, 0.055, 0.14, lueur('#ffffff', 1), 0, 0.03, 0, 10)), 0.36, 0.97, 0.1)); return g;
  }
  /** Le mat du fort. teinte 0 : le pavillon a l'enclume blanche ; 1 : la nappe de la cantine, qui fait un tres bon drapeau blanc. */
  function mat_couleurs({ teinte = 0 }) {
    const drap = DRAPEAUX3D.peint('drapbastion' + teinte, 44, 28, (c) => { c.fillStyle = teinte ? '#fbfaf2' : MARINE; c.fillRect(0, 0, 44, 28); if (teinte) { c.fillStyle = '#d98a7a'; for (let x = 2; x < 44; x += 8) c.fillRect(x, 0, 2, 28); for (let y = 2; y < 28; y += 8) c.fillRect(0, y, 44, 2); c.fillStyle = '#c88a4a'; c.fillRect(27, 15, 6, 4); return; } c.fillStyle = '#f1f1ea'; c.fillRect(0, 0, 44, 3); c.fillRect(0, 25, 44, 3); c.fillRect(13, 9, 18, 4); c.fillRect(18, 13, 8, 4); c.fillRect(15, 17, 14, 3); });
    drap.position.set(0.06, 2.95, 0); return groupe(rond(0.42, 0.5, 0.3, blanc(), 0, 0, 0, 14), rond(0.05, 0.07, 3.6, couleur('#e6e2d4'), 0, 0.3, 0, 9), boule(0.1, laiton(), 0, 3.96, 0), bloc(0.015, 3, 0.015, corde(), 0.09, 0.7, 0.03), drap);
  }
  /** Les bottes cirees du general : le lait seche fait de tres jolies taches. */
  function bottes_general() { const b = (x, r) => poser(groupe(rond(0.12, 0.1, 0.46, couleur('#2a2630'), 0, 0.06, 0, 10), bloc(0.2, 0.13, 0.4, couleur('#2a2630'), 0, 0, 0.1), bloc(0.21, 0.04, 0.42, couleur('#5a4638'), 0, 0, 0.1), rond(0.125, 0.125, 0.05, laiton(), 0, 0.48, 0, 10), ...[[0.04, 0.12, 0.27], [-0.05, 0.1, 0.24], [0.02, 0.2, 0.12]].map(([a, y, z]) => boule(0.026, couleur('#fbfaf2'), a, y, z))), x, 0, 0, r); return groupe(b(-0.16, 0.1), b(0.17, -0.14)); }
  /** Une longue rangee de cibles, sans un seul trou. Deux cases de large. */
  const cibles = () => groupe(...enLigne(2, 0.96, (x) => groupe(bloc(0.07, 0.9, 0.07, bois(), x - 0.24, 0, -0.06), bloc(0.07, 0.9, 0.07, bois(), x + 0.24, 0, -0.06), ...[[0.42, '#f1ebdc'], [0.31, '#c8553d'], [0.2, '#f1ebdc'], [0.09, '#c8553d']].map(([r, t], i) => couche(rond(r, r, 0.05, couleur(t), 0, 0, 0, 18), x, 0.96, i * 0.012)))));

  return { guichet, paperasse, tampon_geant, tableau_grades, lit_carre, bidon_lait, statue_vide, boulet_nomme, boulets, mannequin, guerite, classeurs, bureau_general, mat_couleurs, bottes_general, cibles };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
