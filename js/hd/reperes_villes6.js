// Les monuments des grandes villes, fin. Elbaf : la grande salle des guerriers, le chene qui porte un chateau, les tours de guet en rondins, le bucher, les sapins. Globale REPERES_VILLES6.
var REPERES_VILLES6 = (function (T, K, B, LOGIS, A, M, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur } = K, { rond, boule, poser } = B, { surface } = LOGIS, { tube, tour, tourner } = A, { serie, ligne } = M, { oeuf } = DECOUPE3D;
  const rondins = () => surface('rondins', ['#4c2c20', '#744830', '#a07048', '#d0a070'], 761), poutre = () => surface('planche', ['#5c3824', '#885838', '#b48454', '#e0b880'], 762), pierre = () => surface('moellon', ['#5c6468', '#848c8c', '#b0b4ac', '#e4e4d4'], 763), claire = () => surface('blocs', ['#8c98ac', '#b0bcc8', '#d4dce0', '#fcfcf4'], 764), bardeau = () => surface('ecailles', ['#742820', '#a04030', '#cc6448', '#f09c74'], 765), ecorce = () => surface('fibres', ['#4c3424', '#74543c', '#a07c58', '#d0ac80'], 766), os = () => couleur('#f4ecd8'), fer = () => couleur('#4c5058');
  const VERTS = [['#1c5030', '#2c743c', '#58a04c', '#a0d874'], ['#24603c', '#388848', '#68b058', '#b4e484'], ['#184838', '#286848', '#4c9058', '#8cc474']], feuille = (k) => surface('feuilles', VERTS[k % 3], 767 + k % 3);

  /** Un crane a cornes, face a nous, de rayon r. */
  const crane = (r) => groupe(oeuf(r, os(), [0.8, 1, 0.5], 0, 0, 0), oeuf(r * 0.52, os(), [0.8, 1.1, 0.6], 0, -r * 0.92, 0.04), ...[-1, 1].flatMap((s) => [oeuf(r * 0.2, couleur('#2c1c1c'), [1, 1.2, 0.5], s * r * 0.34, -r * 0.06, r * 0.44), tube(`corne${r}_${s}`, [[s * r * 0.6, r * 0.3, 0], [s * r * 1.4, r * 0.4, 0.02], [s * r * 1.9, r * 0.9, 0.06], [s * r * 1.94, r * 1.6, 0.1]], [r * 0.26, r * 0.22, r * 0.14, r * 0.03], couleur('#d8c498'), 8)]));
  /** Un bouclier rond, peint en quartiers. */
  const bouclier = (r, c) => groupe(tourner(rond(r, r, 0.12, couleur(c), 0, 0, 0, 22), Math.PI / 2, 0, 0), ...serie(4, (i) => tourner(bloc(r * 0.2, r * 1.9, 0.04, os(), 0, -r * 0.95, 0.13), 0, 0, i * Math.PI / 4)), boule(r * 0.24, fer(), 0, 0, 0.14));

  /** La grande salle : un pignon enorme sur la rue, des poutres croisees, un crane, un perron de bois. Neuf cases sur sept. */
  function grande_salle() {
    return groupe(bloc(9, 0.5, 6.6, rondins()), poser(LOGIS.logis({ sorte: 'elbe_salle', l: 8, p: 6, porte: 3, taille: 2, teinte: 0 }), 0, 0.5, 0), poser(crane(0.62), 0, 6.6, 3.5), ...[-2.6, 2.6].map((x, i) => poser(bouclier(0.62, i ? '#3c6c9c' : '#b43c34'), x, 3.2, 3)), ...[-3.9, 3.9].map((x) => groupe(rond(0.3, 0.34, 3.4, rondins(), x, 0.5, 3.1, 12), poser(tourner(groupe(boule(0.34, poutre(), 0, 0, 0)), 0, 0, 0), x, 4.1, 3.1))), ...serie(3, (i) => bloc(3, 0.17, 0.34, poutre(), 0, 0.34 - i * 0.17, 3.44 + i * 0.3)), ...ligne(2, 5.2, (x, i) => poser(DRAPEAUX3D.uni(i ? '#b43c34' : '#3c6c9c', 0.7, 1.5, { bande: '#f4ecd8' }), x - 0.35, 1.5, 3.05)));
  }
  /** Le chene au chateau : un tronc fendu, des nuages de feuilles, des tours de pierre claire dans ses branches, deux cascades. Quatorze cases sur six. */
  function chene_chateau() {
    const tronc = tour('chene_elbaf', [[4.6, -0.1], [3.4, 0.5], [2.6, 1.5], [2.2, 3], [2.3, 4.4], [3, 5.4], [0.1, 5.6]], ecorce(), 26), racines = serie(8, (i) => { const u = i / 8 * Math.PI * 2 + 0.3; return tube('racine_elbaf' + i, [[Math.cos(u) * 2.2, 1.6, Math.sin(u) * 1.6], [Math.cos(u) * 4, 0.6, Math.sin(u) * 2.3], [Math.cos(u) * 5.8, 0.05, Math.sin(u) * 2.8]], [0.62, 0.42, 0.14], ecorce(), 8); });
    const feuillage = [[-4.6, 5.6, 0.2, 1.7], [-2.6, 6.2, 1, 1.8], [2.7, 6.1, 1, 1.8], [4.8, 5.5, 0.1, 1.7], [-5.6, 6.6, -1, 1.5], [5.7, 6.7, -1, 1.5], [0, 5.7, 1.7, 1.5], [-1.4, 5.6, 1.8, 1.2], [1.6, 5.6, 1.8, 1.2], [-3.6, 7.4, -1, 1.6], [3.7, 7.4, -1, 1.6]].map(([x, y, z, r], i) => oeuf(r, feuille(i), [1.24, 0.7, 1], x, y, z));
    const fleche = (x, z, r, h, y = 6) => groupe(rond(r, r * 1.08, h, claire(), x, y, z, 18), rond(r * 1.22, r * 1.1, 0.24, claire(), x, y + h, z, 18), ...serie(8, (i) => { const u = i / 8 * Math.PI * 2; return bloc(r * 0.36, 0.26, r * 0.36, claire(), x + Math.cos(u) * r * 1.08, y + h + 0.24, z + Math.sin(u) * r * 1.08); }), rond(0.02, r * 0.86, r * 1.7, bardeau(), x, y + h + 0.2, z, 16), ...serie(2, (i) => bloc(r * 0.3, r * 0.7, 0.05, couleur('#3c4c74'), x, y + h * (0.34 + i * 0.34), z + r * 1.03)));
    return groupe(tronc, ...racines, ...feuillage, bloc(4.4, 1.7, 1.8, claire(), 0, 6, 0), ...ligne(6, 4, (x) => bloc(0.4, 0.3, 0.3, claire(), x, 7.7, 0.8)), ...ligne(4, 3, (x) => bloc(0.26, 0.6, 0.05, couleur('#3c4c74'), x, 6.7, 0.92)), fleche(-2.3, 0.1, 0.62, 2.7), fleche(2.3, 0.1, 0.62, 2.7), fleche(0, -0.4, 0.86, 3.7), ...[-1, 1].map((s) => poser(EAUX3D.chute(1.2, 6.6, { graine: 31 + s, levre: 0.3 }), s * 1.1, -1.4, 3.3)));
  }
  /** Une tour de guet en rondins croises, sous son toit pointu. Trois cases sur trois. */
  function tour_guet() {
    const h = 5.2, r = 1.15;
    return groupe(bloc(3, 0.3, 3, pierre()), ...serie(13, (i) => { const y = 0.3 + i * 0.36, l = 2.7 - i * 0.03; return groupe(...[-1, 1].map((s) => (i % 2 ? bloc(0.3, 0.34, l, rondins(), s * r, y, 0) : bloc(l, 0.34, 0.3, rondins(), 0, y, s * r)))); }), bloc(3.1, 0.18, 3.1, poutre(), 0, h - 0.2, 0), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => bloc(0.17, 1.5, 0.17, poutre(), x * 1.3, h, z * 1.3))), ...[-1, 1].flatMap((s) => [bloc(2.7, 0.12, 0.1, poutre(), 0, h + 0.5, s * 1.3), bloc(0.1, 0.12, 2.7, poutre(), s * 1.3, h + 0.5, 0)]), rond(0.04, 2.5, 1.9, bardeau(), 0, h + 1.4, 0, 4).rotateY(Math.PI / 4), poser(LOGIS.clochette(0.3, couleur('#d8a83c')), 0, h + 1.5, 0), poser(crane(0.3), 0, h + 0.5, 1.4), bloc(0.7, 1.1, 0.1, couleur('#3c2418'), 0, 0.3, 1.34));
  }
  /** Le bucher des fetes, dans son cercle de pierres. Trois cases sur trois. */
  const bucher_elb = () => groupe(...serie(12, (i) => { const u = i / 12 * Math.PI * 2; return oeuf(0.3 + (i % 3) * 0.05, pierre(), [1, 0.7, 1], Math.cos(u) * 1.3, 0.14, Math.sin(u) * 1.3); }), ...serie(8, (i) => { const u = i / 8 * Math.PI * 2; return tube('buche_elb' + i, [[Math.cos(u) * 0.95, 0.05, Math.sin(u) * 0.95], [Math.cos(u) * 0.08, 1.7, Math.sin(u) * 0.08]], [0.16, 0.12], rondins(), 7); }), poser(FEUX3D.bucher(2), 0, 0.3, 0));
  /** Un grand sapin. teinte : sa taille et son vert. Une case. */
  function sapin_elb({ teinte = 0 } = {}) {
    const k = 0.9 + (teinte % 4) * 0.16; return groupe(rond(0.13, 0.2, 0.9 * k, ecorce(), 0, 0, 0, 9), ...serie(4, (i) => rond(0.05, (1.05 - i * 0.2) * k, (1.15 - i * 0.08) * k, feuille(teinte + i), 0, (0.6 + i * 0.66) * k, 0, 11)));
  }

  return { grande_salle, chene_chateau, tour_guet, bucher_elb, sapin_elb };
})(THREE, KIT, BATI, LOGIS, ATELIER3D, MONUMENTS3D, DECOUPE3D);
