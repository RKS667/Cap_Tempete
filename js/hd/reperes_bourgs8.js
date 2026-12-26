// Reperes des villages, huitieme serie (modeles originaux) : la Serre Engloutie.
var REPERES_BOURGS8 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, poser, laiton, fer, corde, pierre } = B, { enLigne, surface } = LOGIS, { couche } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; };
  const feuille = (i = 0) => couleur(['#2f7a46', '#4f9e50', '#7cc46a'][i % 3]), citron = (i = 0) => couleur(['#ffd84a', '#f4e07a', '#f0c030'][i % 3]), planches = () => surface('douves', ['#6a4a2c', '#8c6640', '#ae865a', '#d0aa7c'], 17), terre = () => couleur('#4a3426');
  const TOUFFES = [[0, 1.18, 0, 0.42], [-0.24, 1.4, 0.06, 0.28], [0.26, 1.34, -0.04, 0.27], [0.02, 1.62, -0.02, 0.25]], FRUITS = [[-0.3, 1.04, 0.28], [0.16, 1.1, 0.38], [0.38, 1.24, 0.16], [-0.1, 1.46, 0.28], [-0.44, 1.34, 0.14], [0.14, 1.72, 0.18]];

  /** Une caisse a claire-voie. pleine : des citrons depassent ; mot : l'etiquette collee devant. */
  function cageot({ pleine = false, mot = true, l = 0.8, h = 0.5, p = 0.56 }) {
    const m = planches(), g = groupe(bloc(l, 0.05, p, m), ...[0.06, 0.24, 0.42].filter((y) => y < h).flatMap((y) => [bloc(l, 0.13, 0.04, m, 0, y, p / 2), bloc(l, 0.13, 0.04, m, 0, y, -p / 2), bloc(0.04, 0.13, p, m, l / 2, y), bloc(0.04, 0.13, p, m, -l / 2, y)]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => bloc(0.07, h + 0.03, 0.07, boisSombre(), x * (l / 2 - 0.03), 0, z * (p / 2 - 0.03))), bloc(l - 0.08, 0.03, p - 0.08, terre(), 0, h - 0.14));
    if (pleine) enLigne(4, l * 0.72, (x, i) => { [-0.14, 0.04, 0.18].forEach((z, k) => g.add(boule(0.095, citron(i + k), x + (k % 2) * 0.05, h - 0.03 + ((i + k) % 2) * 0.04, z))); return g; });
    if (mot) g.add(bloc(0.4, 0.2, 0.02, couleur('#f6efd8'), 0.04, 0.17, p / 2 + 0.025), ...[0.29, 0.24, 0.19].map((y, i) => bloc(0.3 - i * 0.06, 0.02, 0.025, couleur('#5a4a3a'), 0.04 - i * 0.02, y, p / 2 + 0.028)));
    return g;
  }
  /** La caisse de l'annee. teinte 0 : fermee, prete a partir ; 1 : ouverte, pleine de citrons. */
  const caisse_citrons = ({ teinte = 0 }) => (teinte ? cageot({ pleine: true }) : groupe(cageot({}), ...[-0.18, 0, 0.18].map((z) => bloc(0.84, 0.05, 0.16, planches(), 0, 0.5, z)), bloc(0.05, 0.03, 0.6, corde(), -0.26, 0.55), bloc(0.05, 0.03, 0.6, corde(), 0.26, 0.55)));
  /** Un citronnier qui a creve le couvercle de sa caisse. */
  function pousse(k) { const g = groupe(cageot({ mot: k % 2 === 0 }), penche(rond(0.05, 0.075, 0.72, bois(), 0, 0.4, 0, 7), 0, (k % 3 - 1) * 0.08), VEGETAL3D.cime('citronnier', ['#1f5a35', '#2f7a46', '#4f9e50', '#7cc46a', '#b2e07f'], TOUFFES.map(([x, y, z, r]) => [r * 0.88, x, y, z])), ...FRUITS.map(([x, y, z], i) => boule(0.08, citron(i), x, y, z)), penche(bloc(0.34, 0.04, 0.14, planches(), 0.36, 0.5, 0.2), 0, 0.5)); g.scale.setScalar(0.94 + (k % 3) * 0.05); return g; }
  /** Trois citronniers sortis de leurs caisses. teinte 1 : il en manque un, il ne reste que son rond de terre. Trois cases de large. */
  const rang_citronniers = ({ teinte = 0, x: graine = 0 }) => groupe(...[-1, 0, 1].map((x, i) => (teinte && i === 1 ? poser(groupe(rond(0.42, 0.46, 0.05, terre(), 0, 0, 0, 14), bloc(0.7, 0.04, 0.05, planches(), 0, 0.05, 0.3)), 0, 0, 0) : poser(pousse(i + graine), x, 0, 0))));
  /** Un citronnier seul dans sa caisse, avec son etiquette. */
  const citronnier_caisse = () => pousse(0);
  /** Un citronnier ne d'un pepin tombe : pas de caisse, et des citrons qui luisent. */
  const jeune_citronnier = () => groupe(rond(0.2, 0.26, 0.05, terre(), 0, 0, 0, 10), penche(groupe(rond(0.025, 0.04, 0.62, bois(), 0, 0, 0, 6), boule(0.2, feuille(1), 0, 0.72, 0), boule(0.14, feuille(2), 0.14, 0.88, 0.02), ...[[-0.12, 0.66, 0.15], [0.12, 0.76, 0.16], [0.2, 0.96, 0.08]].map(([x, y, z]) => boule(0.06, lueur('#ffe27a', 1.6), x, y, z))), 0, 0.16));
  /** La porte de mer, tout au fond. teinte 0 : fermee, des caisses jusqu'en haut ; 1 : ouverte sur le jour. Quatre cases de large. */
  function porte_mer({ teinte = 0 }) {
    const m = surface('moellon', ['#3f5f5a', '#587c74', '#789c92', '#a4c4b6'], 31), arche = [bloc(0.5, 2.3, 0.7, m, -1.72), bloc(0.5, 2.3, 0.7, m, 1.72), bloc(3.96, 0.5, 0.74, m, 0, 2.3), bloc(0.6, 0.62, 0.8, m, 0, 2.26)], battant = (s) => groupe(bloc(1.44, 2.26, 0.12, surface('planche', ['#2a4a44', '#3a6258', '#4f8074', '#74a596'], 37), s * 0.72, 0, 0), ...[0.4, 1.7].map((y) => bloc(1.44, 0.12, 0.16, fer(), s * 0.72, y, 0)));
    if (teinte) return groupe(...arche, bloc(2.94, 2.3, 0.03, lueur('#d8f4ee', 1.25), 0, 0, -0.24), bloc(2.94, 0.5, 0.04, lueur('#6cc4bc', 1.05), 0, 0, -0.21), bloc(1.7, 0.05, 0.05, lueur('#ffffff', 1.5), -0.3, 0.42, -0.18), poser(battant(1), -1.46, 0, -0.1, -1.25), poser(battant(-1), 1.46, 0, -0.1, 1.25), bloc(0.05, 1.5, 0.05, fer(), 1.72, 0.8, 0.4));
    return groupe(...arche, poser(battant(1), -1.46, 0, -0.16), poser(battant(-1), 1.46, 0, -0.16), ...[[-0.95, 0, 0.3], [0, 0, 0.36], [0.95, 0, 0.3], [-0.5, 0.52, 0.26], [0.46, 0.52, 0.3], [-0.02, 1.04, 0.26]].map(([x, y, z], i) => poser(cageot({ mot: i % 2 === 0 }), x, y, z, (i % 3 - 1) * 0.09)), bloc(0.05, 1.5, 0.05, fer(), 1.72, 0.8, 0.4), couche(rond(0.14, 0.14, 0.05, laiton(), 0, 0, 0, 12), 1.72, 0.78, 0.42));
  }
  /** Les trois roues des vannes. teinte 0 : fermees ; 1 : la derniere est tournee. Trois cases de large, contre le mur. */
  function trois_vannes({ teinte = 0 }) {
    const cuivre = surface('tole', ['#2f5f58', '#4a867c', '#74b0a2', '#a8d4c4'], 41), roue = (x, i) => { const tours = [0.2, 0.5, teinte ? 1.1 : 0][i], cercle = groupe(...Array.from({ length: 12 }, (_, k) => { const a = k / 12 * Math.PI * 2; return penche(bloc(0.2, 0.07, 0.07, couleur(['#c8553d', '#dca04a', '#4f9aa8'][i]), Math.cos(a) * 0.34, Math.sin(a) * 0.34 - 0.035, 0), 0, a + Math.PI / 2); }), ...[0, 1, 2].map((k) => penche(bloc(0.05, 0.68, 0.05, fer(), 0, -0.34, 0), 0, k * Math.PI / 3)), couche(rond(0.09, 0.09, 0.12, laiton(), 0, 0, 0, 10), 0, 0, 0.02)); cercle.rotation.z = tours; return poser(cercle, x, 1.24, 0.24); };
    const g = groupe(bloc(2.96, 0.24, 0.24, cuivre, 0, 0.3, 0), bloc(2.96, 0.18, 0.2, cuivre, 0, 2.02, -0.02), ...enLigne(3, 1.9, (x, i) => groupe(bloc(0.24, 1.72, 0.2, cuivre, x, 0.36, 0), bloc(0.34, 0.09, 0.28, laiton(), x, 0.7, 0), bloc(0.34, 0.09, 0.28, laiton(), x, 1.7, 0), roue(x, i), bloc(0.4, 0.17, 0.03, couleur('#d8d0b0'), x, 0.42, 0.14), bloc(0.24, 0.03, 0.035, couleur('#9a9478'), x - 0.03, 0.49, 0.145))));
    g.add(boule(0.05, lueur('#9fe8e0', 1.3), -0.95, 0.3, 0.2), rond(0.24, 0.26, 0.02, couleur('#6cb8b4'), -0.95, 0, 0.3, 12)); return g;
  }
  /** La barque de Passerose. teinte 0 : elle flotte ; 1 : elle est couchee au fond du canal. Deux cases de large. */
  function barque_canal({ teinte = 0 }) {
    const m = surface('planche', ['#8a3f34', '#b05a48', '#d07c62', '#eaa888'], 43), coque = groupe(bloc(1.5, 0.08, 0.6, boisSombre()), bloc(1.62, 0.32, 0.07, m, 0, 0.05, 0.32), bloc(1.62, 0.32, 0.07, m, 0, 0.05, -0.32), penche(bloc(0.08, 0.4, 0.62, m, 0.84, 0.05), 0, -0.3), penche(bloc(0.08, 0.4, 0.62, m, -0.84, 0.05), 0, 0.3), bloc(0.24, 0.05, 0.6, bois(), -0.34, 0.26), bloc(0.24, 0.05, 0.6, bois(), 0.36, 0.26), rond(0.13, 0.1, 0.2, couleur('#c57a52'), 0.02, 0.08, 0, 10), boule(0.13, feuille(1), 0.02, 0.36, 0), boule(0.05, couleur('#e86a8a'), 0.08, 0.46, 0.06), boule(0.05, couleur('#f4a0b4'), -0.06, 0.44, 0.08)), rame = penche(bloc(1.5, 0.05, 0.05, bois(), 0, 0.42, 0.12), 0, 0.12);
    if (teinte) return groupe(poser(penche(groupe(coque), 0.62, 0), 0, 0.16, 0), poser(bloc(1.3, 0.05, 0.05, bois()), 0.1, 0.02, 0.62, 0.3));
    const g = poser(groupe(coque, rame), 0, -0.14, 0), q = groupe(g); q.userData.tourner = (t) => { g.position.y = -0.14 + Math.sin(t * 1.3) * 0.025; g.rotation.z = Math.sin(t * 0.9) * 0.02; }; return q;
  }
  /** Des nenuphars, poses sur l'eau. */
  function nenuphars() {
    const g = groupe(...[[-0.26, 0.1, 0.27, 0], [0.22, -0.12, 0.23, 1], [0.12, 0.3, 0.16, 2], [-0.12, -0.32, 0.17, 1]].map(([x, z, r, i]) => rond(r, r, 0.025, feuille(i), x, -0.13, z, 14)), ...Array.from({ length: 6 }, (_, k) => penche(boule(0.055, couleur(k % 2 ? '#f6b8c8' : '#fbe4ea'), -0.26 + Math.cos(k) * 0.08, -0.06, 0.1 + Math.sin(k) * 0.08), 0.2, 0)), boule(0.045, citron(0), -0.26, -0.03, 0.1)); g.userData.tourner = (t) => { g.position.y = Math.sin(t * 1.1) * 0.012; }; return g;
  }
  /** Un poisson echoue dans sa flaque : il attend, l'air vexe. */
  function poisson_flaque() {
    const poisson = groupe(couche(rond(0.13, 0.13, 0.1, couleur('#e8703a'), 0, 0, 0, 12), 0, 0.12, 0), boule(0.13, couleur('#f08a4a'), 0, 0.13, 0), boule(0.1, couleur('#f6b070'), 0.13, 0.12, 0), penche(bloc(0.14, 0.2, 0.04, couleur('#c8553d'), -0.22, 0.04, 0), 0, 0.3), boule(0.03, couleur('#ffffff'), 0.17, 0.16, 0.08), boule(0.016, couleur('#1c1c24'), 0.18, 0.16, 0.105)), g = groupe(rond(0.42, 0.45, 0.02, couleur('#5fb0a8'), 0, 0, 0, 16), rond(0.27, 0.29, 0.012, couleur('#a4dcd0'), 0.05, 0.02, 0.02, 14), poisson);
    g.userData.tourner = (t) => { const saut = Math.max(0, Math.sin(t * 2.6)) ** 6; poisson.position.y = saut * 0.16; poisson.rotation.z = saut * 0.4; }; return g;
  }
  /** Geranium, le poisson qui habite un pot de geraniums. */
  function pot_geranium() {
    const g = groupe(rond(0.34, 0.25, 0.42, couleur('#c57a52'), 0, 0, 0, 14), rond(0.39, 0.39, 0.09, couleur('#dd9a70'), 0, 0.38, 0, 14), rond(0.31, 0.31, 0.02, lueur('#7ad0c8', 0.95), 0, 0.465, 0, 14), ...[[-0.2, 0.62, -0.12], [0.2, 0.68, -0.14], [0, 0.78, -0.2]].map(([x, y, z], i) => groupe(bloc(0.03, y - 0.44, 0.03, feuille(0), x, 0.44, z), boule(0.13, feuille(i), x, y - 0.06, z), boule(0.085, couleur(['#e0425a', '#f07a8a', '#c8304a'][i]), x, y + 0.08, z + 0.04)))), tete = poser(groupe(boule(0.12, couleur('#f08a4a'), 0, 0, 0), boule(0.03, couleur('#ffffff'), -0.05, 0.05, 0.1), boule(0.03, couleur('#ffffff'), 0.05, 0.05, 0.1), boule(0.016, couleur('#1c1c24'), -0.05, 0.05, 0.128), boule(0.016, couleur('#1c1c24'), 0.05, 0.05, 0.128), bloc(0.06, 0.02, 0.03, couleur('#a8432a'), 0, -0.05, 0.11)), 0, 0.5, 0.12);
    const q = groupe(g, tete); q.userData.tourner = (t) => { tete.position.y = 0.5 + Math.sin(t * 1.5) * 0.03; }; return q;
  }
  /** La greffe de Bouture. teinte 0 : les citrons eclairent ; 1 : ils sont carres ; 2 : ils chantent ; 3 : rien qu'un tuteur. */
  function greffe({ teinte = 3 }) {
    const bac = groupe(bloc(0.84, 0.4, 0.62, planches()), bloc(0.9, 0.06, 0.68, boisSombre(), 0, 0.36), bloc(0.74, 0.03, 0.52, terre(), 0, 0.4), bloc(0.05, 1.3, 0.05, bois(), 0.2, 0.4, -0.12)); if (teinte === 3) return groupe(bac, bloc(0.2, 0.14, 0.02, couleur('#f6efd8'), 0.2, 1.4, -0.08));
    const g = groupe(bac, rond(0.05, 0.07, 0.6, bois(), 0, 0.4, 0, 7), rond(0.085, 0.085, 0.1, couleur('#e9e2cc'), 0, 0.62, 0, 8), ...TOUFFES.map(([x, y, z, r], i) => boule(r, teinte === 2 ? couleur(['#3a8a6a', '#58a884', '#86c8a4'][i % 3]) : feuille(i), x, y + 0.04, z)));
    FRUITS.forEach(([x, y, z], i) => g.add(...[[boule(0.1, lueur('#ffe27a', 2.1), x, y + 0.04, z + 0.03)], [bloc(0.17, 0.17, 0.17, citron(i), x, y - 0.04, z + 0.03)], [boule(0.1, citron(i), x, y + 0.04, z + 0.02), boule(0.035, couleur('#7a2f2a'), x, y + 0.02, z + 0.11)]][teinte])); return g;
  }

  return { caisse_citrons, citronnier_caisse, jeune_citronnier, rang_citronniers, porte_mer, trois_vannes, barque_canal, nenuphars, poisson_flaque, pot_geranium, greffe };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
