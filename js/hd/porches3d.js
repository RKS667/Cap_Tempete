// Les porches des grandes villes : un batiment dans le style de sa rue, perce d'un passage. Au fond, le lieu ou il mene ; au-dessus, son nom. Globale PORCHES3D.
// Batiment du plan : { modele: 'porche', sorte, l, p, porte, teinte, ecriteau, vue } (js/iles/cadastre.js). vue : ce qu'on apercoit au bout (js/hd/vues3d.js).
var PORCHES3D = (function (K, B, LOGIS, MOBILIER, DECOUPE3D, MONUMENTS3D, VUES3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { poser, boule } = B, { surface } = LOGIS;
  const R = 1.08, H = 2.5, ETAGE = 1.36, VOUTE = H - 0.2, NAISSANCE = VOUTE - R, CLAVEAUX = 11, RECUL = 0.62; // en cases : demi-largeur du passage, hauteur du bas, de l'etage, de la voute, ou l'arc commence ; RECUL : la vue, derriere la facade. Plus loin, l'arche la cacherait : on regarde d'en haut
  const PIERRE = ['#6c6458', '#94897a', '#b8ac9a', '#dcd2c0'], PLANCHE = { fond: '#fbf0d4', encre: '#3a2018', bord: '#b8862c', force: 0.9 };
  const arc = (n, r) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * Math.PI; return [Math.cos(a) * r, NAISSANCE + Math.sin(a) * r, a]; });

  /** Le mur de facade, avec son passage. */
  const facade = (L, m) => DECOUPE3D.decoupe(`porche${L.toFixed(2)}`, [[-L / 2, 0], [-L / 2, H], [L / 2, H], [L / 2, 0], [R, 0], ...arc(13, R).map(([x, y]) => [x, y]), [-R, 0]], 0.2, m);
  /** Les pierres taillees autour du passage : deux piliers, l'arc, et sa clef. */
  function encadrer(m, z) {
    const r = R + 0.13, pierres = arc(CLAVEAUX, r).map(([x, y, a], i) => { const c = groupe(bloc(i === (CLAVEAUX - 1) / 2 ? 0.4 : 0.3, i % 2 ? 0.3 : 0.36, i === (CLAVEAUX - 1) / 2 ? 0.26 : 0.18, m, 0, -0.16)); c.rotation.z = a; return poser(c, x, y, z); });
    return groupe(...pierres, ...[-1, 1].flatMap((k) => [bloc(0.32, NAISSANCE - 0.1, 0.18, m, k * r, 0.02, z), bloc(0.42, 0.12, 0.26, m, k * r, 0, z), bloc(0.4, 0.1, 0.24, m, k * r, NAISSANCE - 0.12, z)]));
  }
  /** Le nom du lieu, sur une planche posee au-dessus de l'arc. */
  function enseigner(nom, L, z) {
    const l = Math.min(L - 0.06, Math.max(2, nom.length * 0.21 + 0.5)), h = 0.56, bois = surface('planche', ['#4a2c1c', '#6c4428', '#8c5c38', '#b07c50'], 641);
    return groupe(bloc(l + 0.18, h + 0.16, 0.1, bois, 0, H - 0.02, z + 0.1), poser(MONUMENTS3D.mot(nom, l, h, PLANCHE), 0, H + 0.06, z + 0.17), ...[-1, 1].map((k) => boule(0.07, couleur('#e0b04c'), k * (l / 2 + 0.09), H + h + 0.2, z + 0.1)));
  }
  const lanterne = (x, z) => groupe(bloc(0.05, 0.05, 0.26, couleur('#2c2a30'), x, 1.86, z + 0.1), bloc(0.2, 0.04, 0.2, couleur('#2c2a30'), x, 1.78, z + 0.22), bloc(0.15, 0.24, 0.15, lueur('#ffc46b', 1.7), x, 1.54, z + 0.22), bloc(0.2, 0.04, 0.2, couleur('#2c2a30'), x, 1.5, z + 0.22));

  function porche({ sorte, l, p, teinte = 0, ecriteau, vue }) {
    const s = LOGIS.styleDe(sorte), L = l - 0.14, P = p - 0.3, mur = surface(s.mur, s.murs[teinte % s.murs.length]), pierre = surface('blocs', s.pierre || PIERRE, 41), z = P / 2, cote = L / 2 - R;
    const fond = MOBILIER.tableau('vue' + vue, VUES3D.L, VUES3D.H, (c) => VUES3D.peindre(c, vue), 1);
    return groupe(
      poser(facade(L, mur), 0, 0, z - 0.1), ...[-1, 1].map((k) => bloc(cote, H, P - 0.2, mur, k * (R + cote / 2), 0, -0.1)), bloc(L, H - VOUTE, P - 0.2, mur, 0, VOUTE, -0.1), bloc(R * 2, H, 0.08, mur, 0, 0, -z + 0.04), poser(fond, 0, 0.02, z - RECUL),
      bloc(R * 2, 0.03, P + 0.16, pierre, 0, 0, 0.08), encadrer(pierre, z + 0.05), bloc(L + 0.2, 0.12, P + 0.22, pierre, 0, H - 0.1), enseigner(ecriteau, L, z + 0.04), ...[-1, 1].map((k) => lanterne(k * Math.min(R + 0.48, L / 2 - 0.16), z)),
      poser(LOGIS.dessusDe({ sorte, l, p, ton: teinte, h: ETAGE }), 0, H, 0));
  }
  return { porche, MODELES: { porche } };
})(KIT, BATI, LOGIS, MOBILIER, DECOUPE3D, MONUMENTS3D, VUES3D);
