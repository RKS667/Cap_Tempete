// Les sorties des grandes villes, au bord de la carte : une porte dressee en travers de la rue, que l'on voit de profil et sous laquelle on passe. Globale SORTIES3D.
// Quatre morceaux, poses par js/iles/cadastre.js : sortie_fond, le pilier du cote nord ; sortie_ville, celui du cote sud, qui porte la poutre et le toit jusqu'a l'autre ; sortie_mur, le muret entre la porte et le bord ; barriere_ville, une case de barriere tant que la route est fermee.
// Deux piliers separes : en rendu classique, qui marche dans la rue passe devant l'un et derriere l'autre. Le nom du lieu n'est pas ici : il vient avec la banniere (js/banniere.js).
var SORTIES3D = (function (K, B, LOGIS, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { poser, boule } = B, { surface } = LOGIS;
  const PIERRE = ['#6c6458', '#94897a', '#b8ac9a', '#dcd2c0'], BOIS = ['#4a2c1c', '#6c4428', '#8c5c38', '#b07c50'], TOILES = ['#b8342c', '#24589c', '#2c7c4c', '#8c3c84', '#c8641c'];
  const PORTEE = 4, HAUT = 2.7, PILIER = 0.46, TOIT = 1.2; // en cases : d'un pilier a l'autre, hauteur sous le toit, largeur d'un pilier, largeur du toit
  const pierreDe = (sorte) => surface('blocs', LOGIS.styleDe(sorte).pierre || PIERRE, 41), bois = () => surface('planche', BOIS, 641), or = () => couleur('#f0c04c');
  const lanterne = (x, y, z) => groupe(bloc(0.2, 0.05, 0.2, couleur('#2c2a30'), x, y, z), bloc(0.15, 0.24, 0.15, lueur('#ffc46b', 1.7), x, y + 0.05, z), bloc(0.22, 0.05, 0.22, couleur('#2c2a30'), x, y + 0.29, z));
  const pilier = (sorte) => { const p = pierreDe(sorte); return groupe(bloc(0.78, 0.34, 0.78, p), bloc(PILIER, HAUT, PILIER, p), bloc(0.64, 0.14, 0.64, p, 0, HAUT - 0.14)); };

  /** Une longue toile a deux pointes, pendue a la face du pilier ; une fleche y est cousue, vers le dehors. */
  function toile(cote, teinte) {
    const fleche = DECOUPE3D.decoupe('sortiefleche', [[-0.2, -0.06], [0.03, -0.06], [0.03, -0.17], [0.23, 0], [0.03, 0.17], [0.03, 0.06], [-0.2, 0.06]], 0.03, or()); if (cote < 0) fleche.rotation.z = Math.PI;
    return groupe(DECOUPE3D.decoupe('sortietoile', [[-0.29, 0], [0.29, 0], [0.29, -1.5], [0, -1.24], [-0.29, -1.5]], 0.04, couleur(TOILES[teinte % TOILES.length])), bloc(0.72, 0.08, 0.1, bois(), 0, -0.02, 0), bloc(0.58, 0.05, 0.05, or(), 0, -0.14, 0.02), poser(fleche, 0, -0.66, 0.05));
  }
  function sortie_fond({ sorte }) { return groupe(pilier(sorte), lanterne(0, 1.5, 0.33)); }
  function sortie_ville({ sorte, sens, teinte = 0 }) {
    const cote = sens === 'ouest' ? -1 : 1, toit = LOGIS.dessusDe({ sorte, l: PORTEE + 1.1, p: TOIT, ton: teinte, h: 0.12 }); toit.rotation.y = -cote * Math.PI / 2; // sa facade regarde la ville
    return groupe(pilier(sorte), bloc(0.3, 0.26, PORTEE, bois(), 0, HAUT - 0.32, -PORTEE / 2), poser(toit, 0, HAUT, -PORTEE / 2), poser(toile(cote, teinte), 0, HAUT - 0.3, PILIER / 2 + 0.07), ...[-1, -3].map((z) => lanterne(0, HAUT - 0.68, z)));
  }
  function sortie_mur({ sorte }) { const p = pierreDe(sorte); return groupe(bloc(1, 0.62, 0.5, p), bloc(1, 0.1, 0.62, p, 0, 0.62)); }
  /** Une case de barriere, en travers de la rue : elle va du fond vers nous. teinte 1 : celle qui porte la pancarte. */
  function barriere_ville({ teinte = 0 } = {}) {
    const rouge = couleur('#c83c34'), blanc = couleur('#f8f0e0'), barre = (y) => Array.from({ length: 4 }, (_, i) => bloc(0.1, 0.18, 0.25, i % 2 ? blanc : rouge, 0, y, -0.375 + i * 0.25)), pied = (z) => bloc(0.12, 0.92, 0.12, bois(), 0, 0, z);
    return groupe(...barre(0.3), ...barre(0.66), pied(-0.36), pied(0.36), ...(teinte ? [bloc(0.78, 0.5, 0.08, bois(), 0, 0.84, 0.06), bloc(0.66, 0.38, 0.03, blanc, 0, 0.9, 0.11), bloc(0.44, 0.12, 0.03, rouge, 0, 1.03, 0.13)] : [boule(0.1, lueur('#ff7c4c', 1.4), 0, 0.98, 0.36)]));
  }
  return { MODELES: { sortie_fond, sortie_ville, sortie_mur, barriere_ville } };
})(KIT, BATI, LOGIS, DECOUPE3D);
