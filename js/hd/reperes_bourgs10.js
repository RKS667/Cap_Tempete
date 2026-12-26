// Reperes des villes d'East Blue, deuxieme serie (modeles originaux, d'apres les lieux du manga) : Orange Town et le village de Sirop.
var REPERES_BOURGS10 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, laiton, fer, corde, pierre, toile } = B, { surface } = LOGIS, { tourner, en, tube } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, noir = () => couleur('#23242c'), charbon = () => couleur('#2c2628');
  const plane = (cle, l, h, m) => maille(cle, () => new T.PlaneGeometry(l, h), m);

  // --- Orange Town --------------------------------------------------------------------------
  const mur = () => surface('crepi', ['#d8b888', '#e8cfa4', '#f4e4c4', '#fff6e0'], 51), tuiles = () => surface('tuiles', ['#a8481c', '#d06a28', '#ec8f42', '#ffba74'], 53);
  const vitre = () => couleur('#9ad0dc'), os = () => couleur('#fbf4e2');
  /** La boutique du vieux Hocker : a manger pour les animaux, sous une grande enseigne en os. teinte 0 : intacte ; 1 : brulee. Quatre cases sur deux. */
  function animalerie({ teinte = 0 }) {
    if (teinte) {
      const c = charbon(), g = groupe(bloc(3.8, 0.3, 1.7, c), bloc(0.24, 1.7, 0.24, c, -1.76, 0, -0.72), bloc(0.24, 1.2, 0.24, c, 1.76, 0, -0.72), bloc(0.22, 0.8, 0.22, c, -1.76, 0, 0.7), penche(bloc(3.2, 0.16, 0.18, c, 0.1, 1.05, -0.7), 0, -0.14), penche(bloc(2.1, 0.14, 0.16, c, 0.5, 0.34, 0.5), 0.1, 0.2), penche(bloc(1.5, 0.14, 0.16, c, -0.9, 0.5, 0.1), 0.4, -0.35), ...[[-1.1, 0.5], [0.3, -0.3], [1.2, 0.3], [-0.4, 0.55], [0.9, -0.5]].map(([x, z], i) => bloc(0.36 + (i % 3) * 0.12, 0.16 + (i % 2) * 0.1, 0.3, i % 2 ? couleur('#4a3e3a') : c, x, 0.3, z)), ...[[-0.9, 0.2], [0.7, 0.1], [1.3, -0.3]].map(([x, z]) => boule(0.07, lueur('#ff7a30', 1.6), x, 0.44, z)), penche(groupe(bloc(0.9, 0.12, 0.1, c), ...[-0.45, 0.45].flatMap((x) => [-0.09, 0.09].map((y) => boule(0.1, c, x, y + 0.06, 0)))).translateX(1).translateY(0.5).translateZ(0.95), 0, 0.5));
      g.userData.fumee = [0, 1.1, 0]; return g;
    }
    const t = tuiles(), rayures = Array.from({ length: 8 }, (_, i) => penche(bloc(0.46, 0.05, 0.72, couleur(i % 2 ? '#fdf6e4' : '#3f8f5c'), -1.61 + i * 0.46, 1.28, 1.08), 0.32)), enseigne = groupe(bloc(1.9, 0.26, 0.12, os()), ...[-0.98, 0.98].flatMap((x) => [-0.12, 0.12].map((y) => boule(0.2, os(), x, 0.13 + y, 0))));
    const pan = (s) => { const p = bloc(4.1, 0.14, 1.36, t, 0, 0, 0); p.rotation.x = s * 0.62; return poser(groupe(p), 0, 2.25, s * 0.5); };
    return groupe(bloc(3.8, 1.95, 1.7, mur()), bloc(3.9, 0.24, 1.8, pierre()), pan(1), pan(-1), bloc(0.62, 1.2, 0.08, couleur('#2f6a4a'), -1.1, 0.2, 0.86), bloc(0.3, 0.34, 0.04, vitre(), -1.1, 0.9, 0.91), bloc(1.9, 0.86, 0.06, boisSombre(), 0.62, 0.38, 0.86), bloc(1.74, 0.7, 0.05, vitre(), 0.62, 0.46, 0.89), ...[0.05, 0.42, 0.8, 1.2].map((x, i) => rond(0.13, 0.13, 0.26, couleur(['#c8483a', '#e8b23c', '#3a6aa8', '#c8483a'][i]), x, 0.46, 0.93, 8)), ...rayures, poser(enseigne, 0.1, 1.62, 1.02), rond(0.2, 0.15, 0.12, couleur('#c8483a'), -0.35, 0, 1.12, 10));
  }
  /** Une maison coupee en deux par un boulet de Buggy : des murs bas, des tuiles partout. Quatre cases sur deux. */
  function maison_rasee({ teinte = 0 }) {
    const m = mur(), t = couleur('#d06a28'), b = boisSombre(), h = teinte ? [0.5, 1.15, 0.35] : [1.3, 0.45, 0.7];
    return groupe(bloc(3.8, 0.16, 1.8, pierre()), bloc(0.2, h[0], 1.6, m, -1.76, 0.1), bloc(1.1, h[0] * 0.8, 0.2, m, -1.2, 0.1, -0.76), bloc(0.9, h[1], 0.2, m, 0.5, 0.1, -0.76), bloc(0.2, h[2], 1.2, m, 1.76, 0.1, -0.2), bloc(0.6, h[2] * 0.7, 0.2, m, 1.4, 0.1, 0.76), penche(bloc(2.3, 0.13, 0.15, b, -0.3, 0.5, 0.05), 0.2, 0.3), penche(bloc(1.6, 0.12, 0.14, b, 0.9, 0.42, 0.3), -0.5, -0.42), ...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, r = 0.3 + (i * 0.37 % 1) * 1.35; return penche(bloc(0.3, 0.06, 0.24, i % 4 ? t : m, Math.cos(a) * r, 0.16 + (i % 3) * 0.07, Math.sin(a) * r * 0.5 + 0.1), 0.3 * Math.sin(i), 0.4 * Math.cos(i * 1.7)); }), poser(bloc(0.3, 0.34, 0.05, couleur('#6a4a34')), -0.5, 0.2, 0.85, 0.5));
  }
  const RAYE = ['#c8362c', '#f6efe0'];
  /** Le canon de Buggy, raye rouge et blanc, qui avale les Buggy Balls. Deux cases de large. */
  const canon_buggy = () => { const fut = groupe(...Array.from({ length: 6 }, (_, i) => rond(0.42 - i * 0.012, 0.44 - i * 0.012, 0.32, couleur(RAYE[i % 2]), 0, i * 0.32, 0, 12)), rond(0.5, 0.5, 0.16, laiton(), 0, 1.9, 0, 12), rond(0.34, 0.34, 0.02, noir(), 0, 2.07, 0, 12), boule(0.46, couleur('#c8362c'), 0, 0, 0)); return groupe(bloc(1.7, 0.3, 0.8, boisSombre(), 0, 0.22), ...[-0.55, 0.55].flatMap((x) => [-0.46, 0.46].map((z) => en(A.roue(0.36, surface('planche', ['#a8701c', '#d49c30', '#f0c050', '#ffe494'], 588), { e: 0.11, cercle: couleur('#c8362c'), axe: laiton() }), x, 0.36, z))), en(tourner(fut, 0, 0, -1.16), -0.7, 0.86, 0), tube('mechebuggy', [[-0.95, 1.15, 0], [-1.15, 1.45, 0.05], [-1.35, 1.4, 0.1]], 0.03, corde(), 5)); };
  /** La cage. teinte 0 : fermee ; 1 : ouverte. */
  const cage_buggy = ({ teinte = 0 }) => { const f = fer(), R = 0.62, barres = Array.from({ length: 12 }, (_, i) => i * Math.PI / 6).filter((a) => !teinte || Math.abs(a - Math.PI / 2) > 0.6).map((a) => rond(0.03, 0.03, 1.5, f, Math.cos(a) * R, 0.12, Math.sin(a) * R, 6)); return groupe(rond(R + 0.08, R + 0.1, 0.12, f, 0, 0, 0, 14), ...barres, rond(R + 0.04, R + 0.04, 0.08, f, 0, 1.6, 0, 14), rond(0.08, R, 0.34, f, 0, 1.68, 0, 14), rond(0.1, 0.1, 0.1, laiton(), 0, 2.02, 0, 8), teinte ? poser(groupe(...[0, 0.18, 0.36].map((x) => bloc(0.04, 1.4, 0.04, f, x, 0.14)), bloc(0.42, 0.05, 0.05, f, 0.18, 0.8)), 0.36, 0, 0.56, -0.9) : bloc(0.2, 0.24, 0.08, laiton(), 0, 0.72, R + 0.03)); };
  /** Le drapeau de l'equipage de Buggy, au nez rouge. */
  const drapeau_buggy = () => groupe(bloc(0.4, 0.2, 0.4, boisSombre()), bloc(0.1, 3.1, 0.1, bois()), boule(0.1, laiton(), 0, 3.14, 0), poser(DRAPEAUX3D.peint('buggypavillon', 56, 40, (c) => { c.fillStyle = '#1c1a22'; c.fillRect(0, 0, 56, 40); c.strokeStyle = '#f4f0e6'; c.lineWidth = 4; c.beginPath(); c.moveTo(10, 8); c.lineTo(46, 34); c.moveTo(46, 8); c.lineTo(10, 34); c.stroke(); c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(28, 18, 11, 0, 7); c.fill(); c.fillRect(22, 26, 12, 7); c.fillStyle = '#1c1a22'; c.fillRect(22, 14, 4, 5); c.fillRect(30, 14, 4, 5); c.fillRect(25, 28, 1, 5); c.fillRect(30, 28, 1, 5); c.fillStyle = '#e0322c'; c.beginPath(); c.arc(28, 22, 3.6, 0, 7); c.fill(); c.fillStyle = '#3a8ad0'; c.fillRect(21, 9, 3, 4); c.fillRect(32, 9, 3, 4); }), 0.05, 1.8, 0));
  /** Une tente de fortune, taillee dans une voile. Deux cases sur une. */
  function tente_refuge({ teinte = 0 }) {
    const c = couleur(['#d8c9a0', '#c98a5a', '#8fb0a8'][teinte % 3]), s = couleur(['#b8a67c', '#a86c42', '#6f9088'][teinte % 3]), pan = (z) => { const p = plane('pantente', 1.9, 1.34, z > 0 ? c : s); p.material.side = T.DoubleSide; p.rotation.x = z > 0 ? -0.62 : 0.62; p.position.set(0, 0.56, z * 0.39); p.castShadow = true; return p; };
    return groupe(pan(1), pan(-1), ...[-0.96, 0.96].map((x) => bloc(0.07, 1.24, 0.07, bois(), x)), bloc(2.05, 0.07, 0.07, bois(), 0, 1.1), bloc(0.5, 0.14, 0.4, couleur('#a8503a'), 0.3, 0, 0.98), poser(K.groupe(K.tonneau()), -0.72, 0, 0.98));
  }
  /** Une boite de patee, avec un os sur l'etiquette. Elle a chaud. */
  const boite_patee = () => groupe(rond(0.26, 0.26, 0.42, couleur('#c8483a'), 0, 0, 0, 14), rond(0.27, 0.27, 0.16, os(), 0, 0.13, 0, 14), rond(0.24, 0.24, 0.03, couleur('#c4ccd0'), 0, 0.42, 0, 14), bloc(0.24, 0.05, 0.02, couleur('#c8483a'), 0, 0.19, 0.265), ...[[0.5, 0.3], [-0.45, 0.35], [0.3, 0.55]].map(([x, z]) => bloc(0.2, 0.05, 0.16, charbon(), x, 0, z)));
  /** Un tas de sacs et de pieces : le butin d'une voleuse qui a bon gout. */
  const butin_nami = () => { const s = couleur('#a88a5c'), sac = (x, z, k) => groupe(poser(rond(0.16 * k, 0.3 * k, 0.42 * k, s, 0, 0, 0, 9), x, 0, z), rond(0.1 * k, 0.07 * k, 0.12 * k, couleur('#8a6a40'), x, 0.42 * k, z, 8)); return groupe(sac(-0.28, 0, 1.2), sac(0.28, 0.06, 1), sac(0, -0.24, 1.35), ...Array.from({ length: 12 }, (_, i) => { const p = rond(0.07, 0.07, 0.025, lueur('#e8b23c', 0.25), 0, 0, 0, 9); p.position.set(-0.5 + (i * 0.37 % 1), 0.01 + (i % 3) * 0.025, 0.28 + (i * 0.23 % 1) * 0.24); return p; })); };

  // --- le village de Sirop --------------------------------------------------------------------
  /** Une carene de bois, la quille en bas. l, p, h : longueur, largeur, hauteur. */
  const carene = (l, p, h, m) => { const c = tourner(B.coque(l, p, h, 0).children[0], Math.PI); c.material = m; c.position.y = h; return groupe(c); };
  const planches = (cle, r) => surface('planche', r, cle), VOILE_CLAIRE = ['#8f8262', '#a89a78', '#bbae8c', '#cabd9c'], VOILE_NOIRE = ['#14131a', '#1e1c26', '#2a2834', '#383544'];
  /** Une voile carree, gonflee, avec une tete de mort. signe(c) peint l'embleme sur une toile de 64 x 48. */
  const voilure = (cle, l, h, tons, signe) => tableau(cle, 64, 48, (c) => { for (let x = 0; x < 64; x++) { c.fillStyle = tons[x < 6 ? 1 : x < 40 ? 3 : 2]; c.fillRect(x, 0, 1, 48); if (x % 13 === 0) { c.fillStyle = tons[0]; c.fillRect(x, 0, 1, 48); } } c.fillStyle = tons[0]; c.fillRect(0, 0, 64, 2); c.fillRect(0, 45, 64, 3); signe(c); }, l, h);
  const crane = (c, os2, noir2, x = 32, y = 21) => { c.strokeStyle = os2; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y - 9); c.lineTo(x + 14, y + 15); c.moveTo(x + 14, y - 9); c.lineTo(x - 14, y + 15); c.stroke(); c.fillStyle = os2; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillRect(x - 5, y + 6, 10, 6); c.fillStyle = noir2; c.fillRect(x - 5, y - 3, 4, 4); c.fillRect(x + 1, y - 3, 4, 4); };
  /** Le Vogue Merry, a quai : une caravelle a tete de mouton. Six cases de long. */
  /** Le Vogue Merry, a l'ancre. */
  const merry = () => RADE3D.mouiller('merry');
  /** Le Bezan Black, le navire de l'equipage du Chat Noir. Sept cases de long. */
  const navire_chat = () => RADE3D.mouiller('navire_chat', { phase: 1 });
  /** Une tombe au bord du vent. teinte 0 : nue ; 1 : fleurie ; 2 : un moulinet tourne a cote. */
  function tombe({ teinte = 0 }) {
    const p = pierre(), g = groupe(bloc(0.9, 0.12, 0.7, p), bloc(0.56, 0.72, 0.16, p, 0, 0.1, -0.14), rond(0.28, 0.28, 0.16, p, 0, 0, 0, 14)); const arrondi = g.children[2]; arrondi.rotation.x = Math.PI / 2; arrondi.position.set(0, 0.82, -0.22); g.add(bloc(0.3, 0.04, 0.02, couleur('#5a544c'), 0, 0.6, -0.05), bloc(0.22, 0.04, 0.02, couleur('#5a544c'), 0, 0.48, -0.05));
    if (teinte) g.add(...[[-0.3, 0.2], [-0.16, 0.28], [0, 0.22], [0.15, 0.3], [0.3, 0.2]].flatMap(([x, z], i) => [bloc(0.03, 0.2, 0.03, couleur('#4f7a3c'), x, 0.1, z), boule(0.075, couleur(['#f4c04a', '#ffffff', '#e88ab0', '#ffffff', '#f4c04a'][i]), x, 0.33, z)]));
    if (teinte === 2) { const ailes = groupe(...[0, 1, 2, 3].map((k) => { const a = bloc(0.24, 0.13, 0.03, couleur(k % 2 ? '#f08a34' : '#e8503c'), 0.13, 0); return tourner(groupe(a), 0, 0, k * Math.PI / 2); }), boule(0.04, laiton(), 0, 0, 0.03)); ailes.position.set(0.56, 0.92, 0.12); g.add(bloc(0.04, 0.92, 0.04, bois(), 0.56, 0, 0.1), ailes); g.userData = { tourner: (t) => { ailes.rotation.z = t * 2.6; } }; }
    return groupe(g);
  }
  /** Trois bouteilles sur une barriere, a viser a la fronde. Trois cases de large. */
  const cible_bouteilles = () => groupe(...[-1.2, 0, 1.2].map((x) => bloc(0.12, 0.76, 0.12, boisSombre(), x)), bloc(2.8, 0.1, 0.16, bois(), 0, 0.7), bloc(2.7, 0.08, 0.08, bois(), 0, 0.36), ...[-0.9, -0.1, 0.7].map((x, i) => { const m = couleur(['#4a8a6a', '#a8643c', '#5a7aa8'][i]); return groupe(rond(0.12, 0.12, 0.3, m, x, 0.8, 0, 10), rond(0.045, 0.1, 0.12, m, x, 1.1, 0, 8), rond(0.045, 0.045, 0.1, m, x, 1.2, 0, 8)); }));
  /** La fronde du grand capitaine, posee sur une souche avec ses billes. */
  const fronde = () => groupe(rond(0.32, 0.38, 0.4, boisSombre(), 0, 0, 0, 11), rond(0.3, 0.3, 0.03, couleur('#d8b078'), 0, 0.4, 0, 11), bloc(0.07, 0.34, 0.07, bois(), -0.02, 0.43), penche(bloc(0.06, 0.28, 0.06, bois(), 0.06, 0.74), 0, -0.45), penche(bloc(0.06, 0.28, 0.06, bois(), -0.1, 0.74), 0, 0.45), tube('elastique', [[-0.2, 0.98, 0], [0, 0.78, 0.2], [0.17, 0.98, 0]], 0.02, couleur('#c8483a'), 5), boule(0.05, fer(), 0.2, 0.46, 0.12), boule(0.05, fer(), 0.14, 0.46, 0.2), boule(0.05, fer(), 0.24, 0.46, 0.2));
  /** Une boite a cadeau ouverte, son ruban, et des lunettes sur lesquelles on a marche. */
  const lunettes_cassees = () => { const verre = couleur('#cfe4ea'), cercle = (x, r) => tourner(tube('lunette' + x, B.arc(0, 0, 0.11, 0, 360, 14), 0.018, noir(), 5).translateX(x).translateZ(0.34).translateY(0.03), Math.PI / 2, 0, r); return groupe(bloc(0.46, 0.2, 0.34, couleur('#e8d8c0'), 0, 0, -0.08), bloc(0.4, 0.02, 0.28, couleur('#6a4a3a'), 0, 0.2, -0.08), bloc(0.07, 0.205, 0.35, couleur('#c8483a'), 0, 0, -0.08), penche(bloc(0.48, 0.05, 0.36, couleur('#e8d8c0'), 0.4, 0.02, -0.12), 0, 0.5), cercle(-0.14, 0.2), cercle(0.15, -0.5), bloc(0.1, 0.02, 0.03, noir(), 0, 0.03, 0.34), ...[[-0.2, 0.42], [-0.08, 0.5], [0.06, 0.46], [0.22, 0.52], [0.3, 0.4]].map(([x, z], i) => tourner(bloc(0.07, 0.015, 0.05, verre, x, 0.015, z), 0, i * 1.3, 0))); };
  /** Un tonneau d'huile de friture, avec sa goutte jaune. */
  const huile = () => groupe(K.tonneau(), rond(0.27, 0.27, 0.03, couleur('#e0b23c'), 0, 0.66, 0, 12), bloc(0.16, 0.2, 0.03, couleur('#f0cc58'), 0, 0.24, 0.32));
  /** Un bouton en tete de chat, perdu par quelqu'un qui n'avait rien a faire la. */
  const bouton_chat = () => { const n = noir(); return groupe(rond(0.17, 0.17, 0.05, n, 0, 0.01, 0, 12), rond(0.01, 0.07, 0.05, n, -0.11, 0.01, -0.15, 4), rond(0.01, 0.07, 0.05, n, 0.11, 0.01, -0.15, 4), boule(0.03, lueur('#f0d048', 1), -0.06, 0.06, -0.02), boule(0.03, lueur('#f0d048', 1), 0.06, 0.06, -0.02)); };
  /** Un grand arbre sous la fenetre, avec une branche faite pour s'asseoir. Deux cases de large. */
  const arbre_fenetre = () => { const f = boisSombre(), g = groupe(rond(0.2, 0.34, 2.2, f, 0, 0, 0, 9), penche(rond(0.08, 0.12, 1.3, f, 0.1, 1.5, 0.1, 7), 0, -1.35)); [[0, 3, -0.1, 0], [-0.7, 2.6, 0.05, 1], [0.8, 2.9, 0, 2]].forEach(([x, y, z, k]) => g.add(poser(A.couronne(k + 2, A.FEUILLES), x, y - 1, z))); return g; };
  /** La haie bien taillee du manoir. */
  const haie_taillee = ({ teinte = 0 } = {}) => groupe(AMAS3D.haie(1.03, 0.92, 0.66, teinte > 2 ? ['#241a34', '#3a2c50', '#54426e', '#745e90', '#a48cc0'] : VEGETAL3D.VERTS, 1 + teinte % 3));
  /** Le portail du manoir, ouvert, et ses deux boules de pierre. Deux cases de large. */
  const portail_manoir = () => groupe(...[-0.92, 0.92].flatMap((x) => [bloc(0.36, 1.7, 0.36, pierre(), x), bloc(0.46, 0.12, 0.46, pierre(), x, 1.7), boule(0.19, pierre(), x, 1.98)]), ...[-1, 1].map((s) => poser(groupe(...[0.1, 0.3, 0.5].map((z) => bloc(0.05, 1.3, 0.05, fer(), 0, 0.05, z)), bloc(0.05, 0.06, 0.6, fer(), 0, 0.3, 0.3), bloc(0.05, 0.06, 0.6, fer(), 0, 1.2, 0.3)), s * 0.72, 0, 0.1)));

  return { merry, navire_chat, tombe, cible_bouteilles, fronde, huile, lunettes_cassees, bouton_chat, arbre_fenetre, haie_taillee, portail_manoir, animalerie, maison_rasee, canon_buggy, cage_buggy, drapeau_buggy, tente_refuge, boite_patee, butin_nami };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
