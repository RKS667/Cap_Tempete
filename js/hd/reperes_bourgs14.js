// Reperes de Drum (modeles originaux, d'apres les lieux du manga) : un pays sans nom sous la neige, un chateau sur un pic, et un drapeau qui ne tombe pas.
var REPERES_BOURGS14 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, fer, boyau } = B, { surface } = LOGIS, { tourner, en } = A, { tableau } = MOBILIER, { oeuf, amas } = DECOUPE3D;
  const tube = (cle, points, r, m, cotes = 7) => maille(`tubedrum${cle}`, () => boyau(points, r, cotes), m), repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const neige = () => surface('neige', ['#c3d3e2', '#dae5ee', '#eef4f8', '#ffffff'], 161), roche = () => surface('moellon', ['#5c6474', '#767f90', '#949dac', '#b4bcc8'], 162), pierre = () => surface('blocs', ['#6a7080', '#868c9a', '#a4a9b4', '#c4c8d0'], 163);
  const tuile = () => surface('planche', ['#2c3a58', '#3c4e72', '#50648c', '#6c82a8'], 164), noir = () => couleur('#23242c'), blanc = () => couleur('#f6f3ea');
  const jour = () => lueur('#ffcf7a', 1.6);

  // --- le drapeau de Hiriluk -----------------------------------------------------------------
  /** Un crane sur deux os, et des petales de cerisier : le drapeau d'un homme qui croyait que tout se soigne. */
  const embleme = (c, l, h) => {
    c.fillStyle = '#1f2027'; c.fillRect(0, 0, l, h); const x = l / 2, y = h / 2 - 1; c.fillStyle = '#f4f0e4';
    for (let i = -9; i <= 9; i++) { c.fillRect(x + i - 1, y + 3 + i * 0.5, 2, 2); c.fillRect(x + i - 1, y + 3 - i * 0.5, 2, 2); }
    c.fillRect(x - 5, y - 6, 10, 8); c.fillRect(x - 6, y - 5, 12, 6); c.fillRect(x - 3, y + 2, 6, 3); c.fillStyle = '#1f2027'; c.fillRect(x - 4, y - 3, 3, 3); c.fillRect(x + 1, y - 3, 3, 3); c.fillRect(x - 1, y + 1, 2, 1); c.fillRect(x - 1, y + 3, 1, 2); c.fillRect(x + 1, y + 3, 1, 2);
    c.fillStyle = '#f4a6c4'; [[4, 4], [l - 7, 5], [6, h - 7], [l - 9, h - 6], [x - 1, 2], [3, y + 1], [l - 5, y + 2]].forEach(([a, b]) => { c.fillRect(a, b, 3, 1); c.fillRect(a + 1, b - 1, 1, 3); });
  };
  /** Le drapeau sur son mat. teinte 1 : troue par un boulet, et toujours debout. */
  function drapeau_hiriluk({ teinte = 0 }) {
    const toile = DRAPEAUX3D.peint('hiriluk' + teinte, 44, 30, (c) => { embleme(c, 44, 30); if (teinte) { c.fillStyle = '#7a4a34'; c.fillRect(30, 4, 9, 8); c.fillStyle = '#c3d3e2'; c.fillRect(31, 5, 7, 6); c.fillRect(36, 20, 8, 3); c.fillRect(39, 23, 5, 7); } });
    return groupe(rond(0.05, 0.07, 3.6, teinte ? fer() : boisSombre(), 0, 0, 0, 8), boule(0.1, couleur('#d9b04a'), 0, 3.62, 0), poser(toile, 0.05, 2.5, 0), rond(0.34, 0.42, 0.16, neige(), 0, 0, 0, 10));
  }

  // --- le chateau et la montagne -------------------------------------------------------------
  const tourelle = (x, z, r, h, t = 1) => groupe(rond(r, r * 1.08, h, pierre(), x, 0, z, 12), rond(r * 1.2, r * 1.1, 0.26, pierre(), x, h, z, 12), rond(0.02, r * 1.26, r * 2.1 * t, tuile(), x, h + 0.26, z, 12), rond(0.03, r * 0.62, r * 0.9 * t, neige(), x, h + 0.32 + r * 1.26 * t, z, 12), A.croisee(0.24, 0.5, x, h * 0.62, z + r * 1.02, { forme: 'ogive', allumee: true, appui: false }));
  /** Le chateau de Drum : dix cases de facade, trois tours, et de la lumiere a une seule fenetre. teinte 1 : la porte est ouverte, la neige est entree. */
  function chateau_drum({ teinte = 0 }) {
    const p = pierre(), n = neige(), creneaux = repeter(9, (i) => bloc(0.5, 0.34, 0.4, i % 2 ? n : p, -3.6 + i * 0.9, 3.4, 1.16));
    const porte = teinte ? [bloc(1.5, 1.9, 0.12, noir(), 0, 0, 1.4), tourner(bloc(0.72, 1.86, 0.1, boisSombre(), -1.02, 0, 1.72), 0, -0.9, 0), tourner(bloc(0.72, 1.86, 0.1, boisSombre(), 1.02, 0, 1.72), 0, 0.9, 0), oeuf(0.7, n, [1.2, 0.36, 0.9], 0, 0.06, 1.62)] : [bloc(1.5, 1.9, 0.14, boisSombre(), 0, 0, 1.4), bloc(0.05, 1.9, 0.04, noir(), 0, 0, 1.49), ...[-0.14, 0.14].map((x) => boule(0.06, couleur('#d9b04a'), x, 0.9, 1.52))];
    return groupe(bloc(8.4, 3.4, 2.6, p, 0, 0, 0), bloc(8.6, 0.22, 2.8, n, 0, 3.36, 0), ...creneaux, bloc(4.2, 1.9, 1.8, p, 0, 3.5, -0.3), bloc(4.4, 0.2, 2, n, 0, 5.4, -0.3), tourelle(0, -0.5, 0.92, 7, 1), tourelle(-4.1, 0.5, 0.86, 4.5), tourelle(4.1, 0.5, 0.86, 4.5), tourelle(-2.3, -0.5, 0.5, 6, 1.1), tourelle(2.3, -0.5, 0.5, 6, 1.1),
      bloc(2.1, 2.3, 0.3, p, 0, 0, 1.24), bloc(2.3, 0.18, 0.44, n, 0, 2.3, 1.26), ...porte, ...[-3, -1.9, 1.9, 3].map((x) => A.croisee(0.46, 0.8, x, 1.56, 1.3, { forme: 'ogive', allumee: x === 3 })), ...[-1.3, 1.3].map((x) => A.croisee(0.4, 0.68, x, 4.08, 0.6, { forme: 'ogive', allumee: false })), ...[-3.4, -2.4, 2.4, 3.4].map((x, i) => oeuf(0.5, n, [1.3, 0.4, 0.7], x, 0.06, 1.5 + (i % 2) * 0.16)));
  }
  /** Un pic de Drum : un cylindre de roche, vertical, coiffe de neige. teinte : trois tailles. Trois cases. */
  function pic_drum({ teinte = 0 }) {
    const [r, h] = [[1.3, 6.4], [1.05, 4.8], [1.5, 8]][teinte % 3], m = roche(), n = neige();
    return groupe(rond(r * 0.9, r * 1.12, h, m, 0, 0, 0, 13), rond(r * 0.84, r * 1, 0.5, n, 0, h - 0.12, 0, 13), oeuf(r * 0.84, n, [1, 0.34, 1], 0, h + 0.36, 0), ...repeter(7, (i) => { const a = i / 7 * Math.PI * 2 + teinte, y = 0.7 + (i * 1.7) % (h - 1.6), R = r * (1.12 - 0.22 * y / h); return oeuf(0.32, n, [1.3, 0.3, 0.6], Math.sin(a) * R, y, Math.cos(a) * R); }), ...repeter(6, (i) => { const a = i / 6 * Math.PI * 2; return oeuf(0.6, n, [1.2, 0.4, 0.8], Math.sin(a) * r * 1.1, 0.04, Math.cos(a) * r * 1.1); }));
  }

  // --- la neige ------------------------------------------------------------------------------
  /** Un tas laisse par l'avalanche. teinte 0 : rien ; 1 : une manche noire depasse ; 2 : deux longues oreilles ; 3 : on a creuse. */
  function congere_drum({ teinte = 0 }) {
    const n = neige(), t = teinte % 4; if (t === 3) return groupe(oeuf(0.5, n, [1.2, 0.36, 0.9], -0.24, 0.05, -0.1), oeuf(0.36, n, [1.2, 0.44, 0.9], 0.34, 0.04, 0.16), oeuf(0.3, couleur('#8fa6be'), [1.2, 0.12, 0.8], 0, 0.03, 0.1));
    const tas = amas('congere' + t, [[0.62, 0, 0.12, 0, 1.2, 0.78, 0.9], [0.4, 0.44, 0.08, 0.12, 1.1, 0.7, 0.9], [0.34, -0.46, 0.08, 0.16, 1.1, 0.66, 0.9]], n); if (!t) return groupe(tas);
    if (t === 1) return groupe(tas, tourner(rond(0.09, 0.1, 0.42, noir(), 0.16, 0.42, 0.2, 8), 0.2, 0, -0.5), oeuf(0.11, couleur('#e8b48c'), [1, 1.3, 0.8], 0.38, 0.8, 0.27));
    return groupe(tas, ...[-0.18, 0.14].map((x, i) => groupe(tourner(oeuf(0.13, blanc(), [0.8, 3.2, 0.7], x, 0.86, 0.1), 0, 0, i ? -0.2 : 0.24), tourner(oeuf(0.08, couleur('#e8a8b4'), [0.7, 3.4, 0.5], x, 0.86, 0.18), 0, 0, i ? -0.2 : 0.24))));
  }
  /** La sculpture du concours. teinte 0 : trois boules ; 1 : finie, avec un chapeau, une carotte et un long nez. */
  function sculpture_neige({ teinte = 0 }) {
    const n = neige(), corps = [oeuf(0.6, n, [1.1, 0.86, 1], 0, 0.42, 0), oeuf(0.42, n, [1, 0.92, 1], 0, 1.12, 0)]; if (!teinte) return groupe(...corps);
    return groupe(...corps, oeuf(0.3, n, [1, 1, 1], 0, 1.64, 0), ...[-0.1, 0.1].map((x) => boule(0.04, noir(), x, 1.7, 0.27)), tourner(rond(0.02, 0.06, 0.62, couleur('#e88a3c'), 0, 1.62, 0.26, 7), 1.5, 0, 0), rond(0.36, 0.36, 0.05, couleur('#c8483a'), 0, 1.86, 0, 12), rond(0.22, 0.24, 0.32, couleur('#c8483a'), 0, 1.9, 0, 12), rond(0.4, 0.42, 0.14, couleur('#4a7ab0'), 0, 1.34, 0, 10), ...[-1, 1].map((s) => tourner(rond(0.03, 0.04, 0.8, boisSombre(), s * 0.36, 1.2, 0, 6), 0, 0, -s * 1.1)));
  }
  /** Le lac gele de Gyasta, ou l'on patine : un poteau, une bouee, deux patins pendus. */
  const poteau_patins = () => groupe(rond(0.06, 0.08, 1.5, boisSombre(), 0, 0, 0, 7), bloc(0.7, 0.3, 0.06, bois(), 0, 1.16, 0.04), ...[-0.18, 0.18].map((x) => groupe(bloc(0.14, 0.2, 0.1, couleur('#8a4a34'), x, 0.72, 0.1), bloc(0.24, 0.03, 0.03, couleur('#cfd8e0'), x + 0.03, 0.66, 0.1))), oeuf(0.34, neige(), [1.2, 0.3, 1], 0, 0.03, 0));

  // --- le telepherique et le traineau --------------------------------------------------------
  /** Le traineau de Kureha. teinte 1 : charge pour le depart. Deux cases sur une. */
  function traineau({ teinte = 0 }) {
    const b = surface('planche', ['#6a2f2c', '#8c423a', '#ac5a4a', '#c87a60'], 165), patin = (z) => tube('patin' + z, [[-1, 0.08, z], [0.7, 0.08, z], [1.02, 0.2, z], [1.1, 0.46, z]], [0.04, 0.04, 0.04, 0.03], couleur('#cfd8e0'), 6);
    return groupe(patin(-0.32), patin(0.32), bloc(1.7, 0.1, 0.74, b, -0.1, 0.24), bloc(1.7, 0.34, 0.07, b, -0.1, 0.32, -0.35), bloc(1.5, 0.2, 0.07, b, -0.16, 0.32, 0.35), bloc(0.08, 0.62, 0.74, b, -0.94, 0.3), ...(teinte ? [oeuf(0.3, couleur('#c8a878'), [1.1, 0.8, 0.9], -0.5, 0.56, 0), bloc(0.36, 0.3, 0.4, couleur('#4a6a9a'), 0.1, 0.34), bloc(0.1, 0.03, 0.26, blanc(), 0.1, 0.65), bloc(0.26, 0.03, 0.1, blanc(), 0.1, 0.65)] : []));
  }
  /** Le poteau du telepherique : une corde blanche monte vers le chateau. teinte 1 : la gare du bas, avec sa roue. Deux cases. */
  function telepherique({ teinte = 0 }) {
    const b = boisSombre(), g = groupe(bloc(0.24, 3.6, 0.24, b, -0.5), bloc(0.24, 3.6, 0.24, b, 0.5), bloc(1.7, 0.2, 0.26, b, 0, 3.4), bloc(1.8, 0.1, 0.4, neige(), 0, 3.6), tourner(bloc(0.14, 1.5, 0.12, b, 0, 1.6), 0, 0, 0.7), tube('corde', [[-2.6, 2.7, 0.1], [0, 3.26, 0.1], [2.6, 4.3, 0.1]], 0.035, blanc(), 6), tourner(rond(0.3, 0.3, 0.1, fer(), 0, 3.1, 0.1, 12), 1.57, 0, 0));
    if (teinte) g.add(tourner(rond(0.62, 0.62, 0.14, bois(), 0, 1.1, 0.3, 14), 1.57, 0, 0), tourner(rond(0.12, 0.12, 0.2, fer(), 0, 1.1, 0.32, 8), 1.57, 0, 0), bloc(0.08, 0.5, 0.08, fer(), 0.44, 1.1, 0.42)); return g;
  }
  /** Un canon du chateau, le nez en l'air. teinte 1 : charge de la poudre rose de Hiriluk. Deux cases. */
  function canon_cerisier({ teinte = 0 }) {
    const f = couleur('#3c424c'), arme = groupe(tourner(rond(0.24, 0.32, 1.6, f, 0, 0, 0, 12), 0, 0, 0), rond(0.3, 0.3, 0.14, f, 0, 1.5, 0, 12), rond(0.34, 0.34, 0.1, couleur('#b98a3a'), 0, 0.3, 0, 12), rond(0.18, 0.18, 0.04, teinte ? lueur('#ff9cc4', 1.4) : noir(), 0, 1.64, 0, 12));
    const g = groupe(bloc(1.1, 0.24, 0.7, boisSombre(), 0, 0.2), ...[-0.36, 0.36].flatMap((x) => [-0.38, 0.38].map((z) => en(A.roue(0.24, bois(), { e: 0.09, n: 6 }), x, 0.24, z))), tourner(en(arme, -0.26, 0.42, 0), 0, 0, -0.62), oeuf(0.5, neige(), [1.2, 0.24, 0.8], 0.2, 0.04, 0.5));
    if (teinte) g.add(groupe(rond(0.26, 0.3, 0.52, bois(), -1, 0, 0.3, 10), rond(0.24, 0.24, 0.04, lueur('#ff9cc4', 1.1), -1, 0.52, 0.3, 10))); return g;
  }

  // --- la medecine ---------------------------------------------------------------------------
  /** La cabane de Hiriluk, dans un arbre creux : trois fioles, une cheminee tordue. Quatre cases sur trois. */
  function cabane_hiriluk() {
    const e = surface('douves', ['#4a3a30', '#645040', '#806a54', '#a08a6c'], 166), n = neige();
    return groupe(rond(1.3, 1.7, 2.7, e, 0, 0, -0.1, 13), ...[[-1.5, 0.5], [1.5, 0.4], [-0.9, 1.1], [1, 1.1]].map(([x, z], i) => tube('racine' + i, [[x * 0.6, 0.7, z * 0.6], [x, 0.3, z], [x * 1.36, 0.06, z * 1.3]], [0.34, 0.24, 0.08], e)), rond(0.5, 1.5, 0.9, e, 0, 2.6, -0.1, 11), oeuf(1.5, n, [1.05, 0.36, 1], 0, 2.98, -0.1), ...[[-1, 3.2, -1.3], [1.1, 3.5, 1.2]].map(([x, y, a], i) => tourner(rond(0.1, 0.22, 1.5, e, x * 0.6, y - 0.3, -0.2, 7), 0, 0, -a * 0.6)),
      bloc(0.86, 1.4, 0.14, boisSombre(), 0, 0, 1.42), tourner(bloc(0.98, 0.14, 0.4, n, 0, 1.44, 1.5), 0.2, 0, 0), bloc(0.42, 0.42, 0.1, jour(), -0.9, 1.1, 1.16), rond(0.13, 0.15, 1.1, fer(), 0.8, 2.6, 0.2, 8), tourner(rond(0.14, 0.13, 0.4, fer(), 0.8, 3.66, 0.2, 8), 0, 0, 0.7), poser(tableau('medecin', 18, 14, (c) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, 18, 14); c.fillStyle = '#c8483a'; c.fillRect(7, 2, 4, 10); c.fillRect(4, 5, 10, 4); }), 0.74, 1.2, 1.52));
  }
  /** L'Amiudake : le chapeau porte un crane, et ce n'est pas une bonne nouvelle. */
  const amiudake = () => groupe(rond(0.1, 0.15, 0.5, couleur('#e8dcc4'), 0, 0, 0, 9), oeuf(0.4, couleur('#7a4a9a'), [1, 0.62, 1], 0, 0.56, 0), ...[[-0.13, 0.62], [0.13, 0.62]].map(([x, y]) => oeuf(0.075, noir(), [1, 1.1, 0.4], x, y, 0.36)), bloc(0.2, 0.06, 0.04, blanc(), 0, 0.44, 0.38), ...[[-0.3, 0.74, 0.12], [0.28, 0.76, 0.08], [0, 0.82, -0.05]].map(([x, y, z]) => boule(0.06, couleur('#e8c4f0'), x, y, z)));
  /** Le chaudron ou bouillent trente ans de recherches. teinte 1 : la vapeur est rose. */
  function alambic({ teinte = 0 }) {
    const c = couleur(teinte ? '#ff9cc4' : '#8fc4a8'), g = groupe(rond(0.4, 0.3, 0.5, fer(), 0, 0.24, 0, 12), rond(0.36, 0.36, 0.04, teinte ? lueur('#ff9cc4', 1.3) : c, 0, 0.72, 0, 12), ...[0, 2.1, 4.2].map((a) => bloc(0.07, 0.28, 0.07, fer(), Math.sin(a) * 0.26, 0, Math.cos(a) * 0.26)), poser(FEUX3D.flamme(0.4), 0, 0, 0.12), tube('serpentin', [[0.3, 0.8, 0], [0.5, 1.3, 0], [0.8, 1.2, 0], [0.9, 0.7, 0]], 0.045, couleur('#c08a3a'), 7), oeuf(0.18, c, [1, 1.1, 1], 0.92, 0.5, 0), bloc(0.4, 0.34, 0.34, bois(), 0.92, 0, 0)); g.userData.fumee = [0, 0.9, 0]; return g;
  }

  // --- les cerisiers -------------------------------------------------------------------------
  /** Un arbre charge de neige rose : pour quelques minutes, c'est un cerisier. teinte 1 : la neige est encore blanche. Deux cases. */
  const cerisier_neige = ({ teinte = 0 } = {}) => groupe(ARBRES3D.cerisier(teinte ? 3 : 0));

  return { drapeau_hiriluk, chateau_drum, pic_drum, congere_drum, sculpture_neige, poteau_patins, traineau, telepherique, canon_cerisier, cabane_hiriluk, amiudake, alambic, cerisier_neige };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
