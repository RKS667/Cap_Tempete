// Les sorties des grandes villes, au bord de la carte : la rue s'en va, et un grand panneau dit ou. Globale SORTIES3D.
// sortie_ville : { sorte, sens, l: 3, p: 1, teinte, ecriteau, vue } (js/iles/cadastre.js), au nord de la rue, face au joueur. vue : une image du lieu (js/hd/vues3d.js). borne_ville : la borne d'en face. barriere_ville : une case de la barriere, tant que la route est fermee.
var SORTIES3D = (function (K, B, LOGIS, MOBILIER, DECOUPE3D, MONUMENTS3D, VUES3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { poser, boule } = B, { surface } = LOGIS;
  const PIERRE = ['#6c6458', '#94897a', '#b8ac9a', '#dcd2c0'], BOIS = ['#4a2c1c', '#6c4428', '#8c5c38', '#b07c50'], PLANCHE = { fond: '#fbf0d4', encre: '#3a2018', bord: '#b8862c', force: 0.9 };
  const PILIER = 1.24, HAUT = 2.86, IMAGE = 0.7, SOCLE = 0.46, AVANT = 0.5; // en cases : du milieu au pilier, hauteur sous le toit, taille de l'image, hauteur du muret, et l'avancee du nom, que le toit cacherait vu de haut
  const pierreDe = (sorte) => surface('blocs', LOGIS.styleDe(sorte).pierre || PIERRE, 41), bois = () => surface('planche', BOIS, 641);
  const lanterne = (x, y, z) => groupe(bloc(0.2, 0.05, 0.2, couleur('#2c2a30'), x, y, z), bloc(0.15, 0.24, 0.15, lueur('#ffc46b', 1.7), x, y + 0.05, z), bloc(0.22, 0.05, 0.22, couleur('#2c2a30'), x, y + 0.29, z));

  /** La fleche de bois, clouee au pilier du dehors : elle depasse, et pointe hors de la carte. */
  function pointer(cote) {
    const f = DECOUPE3D.decoupe('flechesortie', [[-0.62, -0.2], [0.3, -0.2], [0.3, -0.36], [0.74, 0], [0.3, 0.36], [0.3, 0.2], [-0.62, 0.2]], 0.1, couleur('#f0c04c')), b = DECOUPE3D.decoupe('flechesortiefond', [[-0.7, -0.28], [0.22, -0.28], [0.22, -0.5], [0.88, 0], [0.22, 0.5], [0.22, 0.28], [-0.7, 0.28]], 0.08, bois());
    const g = groupe(poser(f, 0, 0, 0.07), b); g.rotation.z = cote < 0 ? Math.PI : 0; return g;
  }
  function sortie_ville({ sorte, sens, teinte = 0, ecriteau, vue }) {
    const pierre = pierreDe(sorte), cote = sens === 'ouest' ? -1 : 1, image = MOBILIER.tableau('vue' + vue, VUES3D.L, VUES3D.H, (c) => VUES3D.peindre(c, vue), 1); image.scale.setScalar(IMAGE);
    const l = VUES3D.L / 32 * IMAGE, h = VUES3D.H / 32 * IMAGE, large = Math.min(2.9, Math.max(1.9, ecriteau.length * 0.2 + 0.5));
    return groupe(
      bloc(2.94, SOCLE, 0.6, pierre), bloc(3, 0.08, 0.7, pierre, 0, SOCLE), ...[-1, 1].flatMap((k) => [bloc(0.36, HAUT, 0.42, pierre, k * PILIER, 0, -0.04), bloc(0.46, 0.1, 0.52, pierre, k * PILIER, HAUT - 0.1, -0.04)]),
      bloc(l + 0.2, h + 0.16, 0.12, bois(), 0, SOCLE + 0.06, -0.04), poser(image, 0, SOCLE + 0.14, 0.05),
      ...[-0.8, 0.8].map((x) => bloc(0.12, 0.12, 0.44, bois(), x, HAUT - 0.2, 0.2)), bloc(large + 0.14, 0.62, 0.12, bois(), 0, HAUT - 0.66, AVANT), poser(MONUMENTS3D.mot(ecriteau, large, 0.5, PLANCHE), 0, HAUT - 0.6, AVANT + 0.08),
      poser(pointer(cote), cote * 1.5, 1.32, 0.26), lanterne(-cote * PILIER, SOCLE + 0.08, 0.26),
      poser(LOGIS.dessusDe({ sorte, l: 3.1, p: 0.9, ton: teinte, h: 0.12 }), 0, HAUT, -0.2));
  }
  /** La borne d'en face, basse : elle ne cache pas ceux qui passent. */
  function borne_ville({ sorte }) { const pierre = pierreDe(sorte); return groupe(bloc(0.62, 0.14, 0.62, pierre), bloc(0.44, 0.62, 0.44, pierre, 0, 0.14), bloc(0.56, 0.1, 0.56, pierre, 0, 0.76), lanterne(0, 0.86, 0)); }
  /** Une case de barriere, en travers de la rue : elle va du fond vers nous. milieu : celle qui porte la pancarte. */
  function barriere_ville({ teinte = 0 } = {}) {
    const rouge = couleur('#c83c34'), blanc = couleur('#f8f0e0'), barre = (y) => Array.from({ length: 4 }, (_, i) => bloc(0.1, 0.18, 0.25, i % 2 ? blanc : rouge, 0, y, -0.375 + i * 0.25)), pied = (z) => bloc(0.12, 0.92, 0.12, bois(), 0, 0, z);
    return groupe(...barre(0.3), ...barre(0.66), pied(-0.36), pied(0.36), ...(teinte ? [bloc(0.78, 0.5, 0.08, bois(), 0, 0.84, 0.06), bloc(0.66, 0.38, 0.03, blanc, 0, 0.9, 0.11), bloc(0.44, 0.12, 0.03, rouge, 0, 1.03, 0.13)] : [boule(0.1, lueur('#ff7c4c', 1.4), 0, 0.98, 0.36)]));
  }
  return { MODELES: { sortie_ville, borne_ville, barriere_ville } };
})(KIT, BATI, LOGIS, MOBILIER, DECOUPE3D, MONUMENTS3D, VUES3D);
