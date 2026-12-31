// Les oiseaux des grandes villes, en HD : un petit dessin debout par bete, avec ses trois poses. Ce qu'ils font est dans js/nuees.js. Globale NUEES3D.
var NUEES3D = (function (T, K, NUEES) {
  'use strict';

  const TAILLE = 1.15, POSES = [0, 1, 2]; // TAILLE : un pigeon fait un peu moins d'une demi-case
  function bete({ sorte, ton }) { return K.groupe(...POSES.map((pose) => K.panneau(`nuee_${sorte}${ton}_${pose}`, NUEES.LARGE, NUEES.HAUT, (c) => NUEES.peindre(c, sorte, ton, pose), TAILLE))); }
  /** monde : ce que rend ZONE3D (versX, versZ, hauteur). maj(l, droit, etire) : l, les betes a montrer ; droit, etire : comme pour les gens, pour rester debout face a l'oeil. */
  function creer(scene, monde) {
    const la = new Map();
    function maj(l, droit, etire) {
      const vues = new Set(l.map((b) => b.cle)); la.forEach((g, cle) => { if (!vues.has(cle)) g.visible = false; });
      l.forEach((b) => {
        if (!la.has(b.cle)) { const g = bete(b); la.set(b.cle, g); scene.add(g); } const g = la.get(b.cle); g.visible = true; g.children.forEach((p, i) => { p.visible = i === b.pose; });
        g.position.set(monde.versX(b.x), monde.hauteur(b.pied.x, b.pied.y) + 0.012 + b.h, monde.versZ(b.y) + 0.06); g.rotation.z = droit - b.penche * b.sens; g.scale.set(b.sens * b.taille, b.taille * etire, 1);
      });
    }
    return { maj };
  }
  return { creer };
})(THREE, KIT, NUEES);
