// Les oiseaux des grandes villes, en rendu classique : les memes dessins qu'en HD. Ce qu'ils font est dans js/nuees.js. Globale NUEES2D.
var NUEES2D = (function (X, NUEES) {
  'use strict';

  const TAILLE = 1.9, images = new Map(); // TAILLE : pixels d'ecran par pixel du dessin
  function image({ sorte, ton, pose }) { const cle = `${sorte}${ton}_${pose}`; if (!images.has(cle)) images.set(cle, X.sprite(NUEES.LARGE, NUEES.HAUT, (c) => NUEES.peindre(c, sorte, ton, pose))); return images.get(cle); }
  /** x, y : ses pieds a l'ecran, au sol ; haut : de combien il vole, en pixels. */
  function dessiner(c, b, x, y, haut) {
    const l = NUEES.LARGE * TAILLE, h = NUEES.HAUT * TAILLE; c.fillStyle = `rgba(12,14,34,${0.24 * b.taille * Math.max(0.2, 1 - haut / 260)})`; c.beginPath(); c.ellipse(x, y, 9 * b.taille, 3.4 * b.taille, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y - haut); c.scale(b.sens * b.taille, b.taille); if (b.penche) c.rotate(b.penche); c.drawImage(image(b), -l / 2, -h, l, h); c.restore();
  }
  return { dessiner };
})(TEXTURES, NUEES);
