// Les monuments des grandes villes d'East Blue et de Grand Line. Loguetown : la porte de fer, la mairie sous son dome, le campanile. Globale REPERES_VILLES1.
var REPERES_VILLES1 = (function (K, B, LOGIS, A, M) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { rond, boule, poser } = B, { surface, corpsDe, hauteurDe } = LOGIS, { tube, bague, tour, tourner } = A, { serie, ligne } = M;
  const pierre = () => surface('blocs', ['#8c8478', '#aaa294', '#c8c0b0', '#e8e2d2'], 611), blanche = () => surface('blocs', ['#a8a49c', '#c8c4ba', '#e2ded2', '#faf6ea'], 612), tuile = () => surface('tuiles', ['#7a3424', '#a4502c', '#c8704c', '#e8a47c'], 613), fer = () => couleur('#2c2a34'), laiton = () => couleur('#c8963c'), ardoise = () => surface('tuiles', ['#34465c', '#4c6480', '#6c88a4', '#a0b8cc'], 614);

  /** La porte de fer, a l'entree de la ville : deux piles a arcades, et une ferme de fonte a volutes qui porte le nom. Dix cases sur une. */
  function arche_logue() {
    const pile = (s) => groupe(bloc(1.5, 0.3, 1.1, pierre()), bloc(1.24, 3.3, 0.86, blanche(), 0, 0.3), bloc(1.5, 0.2, 1.1, pierre(), 0, 3.6), bloc(0.62, 1.5, 0.05, couleur('#4a4650'), 0, 0.6, 0.42), poser(LOGIS.arcature(0.9, 2.2, blanche(), { e: 0.14, plein: 0.13 }), 0, 0.3, 0.5), rond(0.1, 0.24, 0.3, pierre(), 0, 3.8, 0, 8), boule(0.26, laiton(), 0, 4.24, 0), bloc(0.06, 0.06, 0.4, fer(), s * 0.3, 2.9, 0.6), bloc(0.2, 0.26, 0.2, lueur('#ffc46b', 1.7), s * 0.3, 2.62, 0.78));
    const bas = [[-4.1, 3.5, 0], [0, 4.7, 0], [4.1, 3.5, 0]], haut = [[-4.3, 4.1, 0], [0, 5.5, 0], [4.3, 4.1, 0]], travee = (t) => { const x = t * 4.1, u = 1 - Math.abs(t); return [x, 3.8 + u * 1.28]; };
    return groupe(poser(pile(1), -4.4, 0, 0), poser(pile(-1), 4.4, 0, 0), ...[-0.16, 0.16].flatMap((z) => [tube('fermeb', bas.map(([x, y]) => [x, y, z]), 0.09, fer(), 6), tube('fermeh', haut.map(([x, y]) => [x, y, z]), 0.1, fer(), 6)]),
      ...[-0.86, -0.66, -0.46, -0.28, 0.28, 0.46, 0.66, 0.86].flatMap((t, i) => { const [x, y] = travee(t); return [poser(bague(0.2, 0.28, 0.1, i % 2 ? laiton() : fer(), 18), x, y, 0), poser(boule(0.08, laiton()), x, y, 0.02)]; }),
      poser(M.mot('LOGUETOWN', 3.3, 0.9), 0, 4.66, 0.42), bloc(3.44, 0.08, 0.3, laiton(), 0, 4.6, 0.34), bloc(3.44, 0.08, 0.3, laiton(), 0, 5.54, 0.34), rond(0.01, 0.12, 0.5, laiton(), 0, 5.5, 0, 6));
  }

  /** La porte de la ville, sur la premiere carte : deux piles de pierre, un passage voute sous le rempart, et l'arche de fer a boules de laiton qu'on retrouve en ville. */
  function porte_logue() {
    const pile = (s) => groupe(bloc(0.62, 0.22, 0.7, pierre()), bloc(0.5, 2, 0.56, blanche(), 0, 0.22), bloc(0.64, 0.14, 0.7, pierre(), 0, 2.22), boule(0.15, laiton(), 0, 2.5, 0), bloc(0.05, 0.05, 0.3, fer(), s * 0.14, 1.74, 0.38), bloc(0.14, 0.2, 0.14, lueur('#ffc46b', 1.7), s * 0.14, 1.52, 0.5));
    const arc = (r, y) => serie(9, (i) => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * r, y + Math.sin(a) * 0.62, 0]; });
    return groupe(poser(pile(1), -1.24, 0, 0), poser(pile(-1), 1.24, 0, 0), bloc(2, 2.3, 0.1, couleur('#3a3038'), 0, 0, -0.3), ...[0, 1, 2].map((i) => bloc(1.8, 0.14, 0.2, pierre(), 0, i * 0.14, -0.06 - i * 0.07)), tube('portelogueb', arc(1.2, 2.2), 0.05, fer(), 6), tube('portelogueh', arc(1.28, 2.44), 0.06, fer(), 6), ...[-0.72, -0.36, 0, 0.36, 0.72].map((x) => poser(boule(0.07, laiton()), x, 2.34 + Math.sqrt(1 - (x / 1.28) ** 2) * 0.62, 0.02)));
  }

  /** La mairie : trois etages d'arcades, un fronton, et un dome de tuiles aux huit aretes blanches sur son tambour. Quatorze cases sur quatre. */
  function mairie_logue() {
    const h = hauteurDe(3), aile = (s) => { const g = corpsDe({ sorte: 'logue_haut', l: 4.4, p: 2.6, taille: 3, ton: 1 }); return groupe(poser(g, s * 4.7, 0, -0.3), bloc(4.7, 0.16, 2.9, pierre(), s * 4.7, h, -0.3), poser(M.balustrade(4.6, blanche(), 0.36), s * 4.7, h + 0.16, 1.02), poser(M.arcades(4.4, 1.5, 4, pierre()), s * 4.7, 0, 1.26), bloc(4.5, 0.1, 0.6, pierre(), s * 4.7, 1.5, 1.2)); };
    const centre = corpsDe({ sorte: 'logue_haut', l: 5, p: 3.2, taille: 4, ton: 0, porte: 2 }), H = hauteurDe(4), tambour = H + 0.5;
    return groupe(aile(-1), aile(1), poser(centre, 0, 0, 0), bloc(5.4, 0.2, 3.6, pierre(), 0, H, 0), ...ligne(4, 4.2, (x) => groupe(rond(0.2, 0.24, 3.1, blanche(), x, 0.2, 1.95, 12), bloc(0.6, 0.2, 0.6, pierre(), x, 0, 1.95), bloc(0.56, 0.18, 0.56, pierre(), x, 3.3, 1.95))), bloc(5.1, 0.3, 0.9, pierre(), 0, 3.48, 1.8), poser(A.pignon(5.2, 0.9, 0.01, blanche()), 0, 3.78, 1.8),
      poser(M.DECOUPE3D.decoupe('frontonlogue', [[-2.6, 0], [2.6, 0], [0, 1.1]], 0.7, blanche()), 0, 3.78, 1.8), poser(M.cadran(0.34), 0, 4.2, 2.17), ...ligne(5, 6, (x, i) => bloc(6.4 - Math.abs(0) - i * 0.001, 0.09 * (5 - i), 0.24, pierre(), 0, 0, 2.2 + i * 0.22)).slice(0, 4),
      rond(2.3, 2.4, 0.5, pierre(), 0, H + 0.1, -0.1, 8), rond(2.05, 2.1, 1.3, blanche(), 0, tambour, -0.1, 8), ...serie(8, (i) => { const a = (i + 0.5) / 8 * Math.PI * 2, w = poser(tourner(rond(0.34, 0.34, 0.08, couleur('#3c4c60'), 0, 0, 0, 16), Math.PI / 2), 0, 0, 0), g = groupe(w, bague(0.34, 0.44, 0.1, pierre(), 18)); g.position.set(Math.sin(a) * 1.98, tambour + 0.66, -0.1 + Math.cos(a) * 1.98); g.rotation.y = a; return g; }),
      rond(2.26, 2.2, 0.16, pierre(), 0, tambour + 1.3, -0.1, 8), poser(M.coupole('logue', 2.16, 2.7, tuile(), { cotes: 8, arete: blanche(), pointe: 0.7, epi: 0, n: 8 }), 0, tambour + 1.42, -0.1), rond(0.36, 0.44, 0.7, blanche(), 0, tambour + 4, -0.1, 8), ...serie(4, (i) => bloc(0.12, 0.4, 0.05, lueur('#ffd890', 1), Math.sin(i * Math.PI / 2) * 0.4, tambour + 4.15, -0.1 + Math.cos(i * Math.PI / 2) * 0.4)), poser(M.coupole('lanternon', 0.42, 0.5, tuile(), { epi: 0.6, n: 10 }), 0, tambour + 4.7, -0.1));
  }

  /** Le campanile : un fut carre, un cadran sur chaque face, une galerie a creneaux, un clocher ouvert, une fleche. Trois cases sur trois. */
  function campanile_logue() {
    const fut = 7.2, face = (f) => serie(4, (i) => { const g = groupe(f()); g.rotation.y = i * Math.PI / 2; return g; });
    return groupe(bloc(2.6, 0.4, 2.6, pierre()), bloc(2.06, fut, 2.06, blanche(), 0, 0.4), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => bloc(0.3, fut, 0.3, pierre(), x * 0.94, 0.4, z * 0.94))), ...[2, 3.6].map((y) => bloc(2.2, 0.14, 2.2, pierre(), 0, y)), ...face(() => groupe(bloc(0.3, 0.9, 0.04, couleur('#3c4458'), 0, 2.5, 1.04), bloc(0.3, 0.7, 0.04, couleur('#3c4458'), 0, 1.1, 1.04), poser(M.cadran(0.72), 0, 5.6, 1.08), poser(bague(0.72, 0.84, 0.12, laiton(), 24), 0, 5.6, 1.06))),
      bloc(2.7, 0.3, 2.7, pierre(), 0, fut + 0.4), ...face(() => groupe(...ligne(5, 2.2, (x) => bloc(0.34, 0.4, 0.22, blanche(), x, fut + 0.7, 1.24)), ...ligne(6, 2.3, (x) => bloc(0.14, 0.3, 0.2, pierre(), x, fut + 0.1, 1.2)))), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => bloc(0.26, 1.7, 0.26, blanche(), x * 0.62, fut + 0.7, z * 0.62))), poser(LOGIS.clochette(0.34, laiton()), 0, fut + 2.2, 0),
      bloc(1.7, 0.18, 1.7, pierre(), 0, fut + 2.4), ...face(() => poser(LOGIS.arcature(1.5, 1.7, blanche(), { e: 0.1, plein: 0.26 }), 0, fut + 0.7, 0.7)), tour('flechelogue', [[1.02, 0], [0.5, 1.1], [0.16, 2.3], [0.02, 2.8]], ardoise(), 4).translateY(fut + 2.56).rotateY(Math.PI / 4), rond(0.02, 0.05, 0.7, laiton(), 0, fut + 5.2, 0, 6), boule(0.12, laiton(), 0, fut + 5.4, 0));
  }

  return { porte_logue, arche_logue, mairie_logue, campanile_logue };
})(KIT, BATI, LOGIS, ATELIER3D, MONUMENTS3D);
