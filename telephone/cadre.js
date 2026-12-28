// Le cadre sur un telephone. Le jeu est dessine pour 1280 x 720, et js/ecrans.js le reduit pour qu'il tienne en entier : trop petit pour des doigts.
// Ici, la scene prend toute la largeur de l'ecran (quitte a perdre un peu de ciel), et l'on mesure de combien grossir ce qui se lit.
var CADRE_MOBILE = (function () {
  'use strict';
  const L = 1280, H = 720, PETIT = 0.75, LISIBLE = 0.7, GROSSIR_MAX = 1.5, PLEIN_MAX = 1.5; // PETIT : sous cette echelle c'est un telephone, au-dessus une tablette ; LISIBLE : l'echelle ou un texte de 16 px se lit sans effort (11 px) ; PLEIN_MAX : au-dela, on garde des bandes
  const SOL = 616, BARRE = 62; // le devant de la grille d'un combat, en px du jeu ; la hauteur de la barre des attaques, en px de l'ecran
  const borner = (v, max) => Math.max(-max, Math.min(max, v));

  /**
   * l, h : la place sur l'ecran, en px. Renvoie, en px du jeu :
   * k : l'echelle posee par ecrans.js ; bx, by : la bande libre de chaque cote ; z : de combien grossir une page a lire ; plein : de combien agrandir une image de 1280 x 720 pour qu'elle remplisse cette page ;
   * e : l'echelle de la scene (e / k = c, ce qu'il faut ajouter) ; x0, y0 : ce que l'ecran coupe de la scene, ou lui ajoute si c'est negatif ;
   * m : de combien un combat remonte pour que la grille se pose sur la barre des attaques.
   */
  function mesurer(l, h) {
    const k = Math.min(l / L, h / H), petit = k < PETIT, e = petit ? Math.min(l / L, k * PLEIN_MAX) : k, y0 = H / 2 - h / e / 2;
    const z = Math.min(GROSSIR_MAX, Math.max(1, LISIBLE / k)); return { k, petit, bx: Math.max(0, (l / k - L) / 2), by: Math.max(0, (h / k - H) / 2), z, plein: Math.max(1, l / k / z / L, h / k / z / H), e, c: e / k, x0: L / 2 - l / e / 2, y0, m: petit ? borner(SOL + BARRE / e - (H - y0), Math.max(0, y0)) : 0, debout: h > l };
  }
  function poser() {
    const m = mesurer(window.innerWidth, window.innerHeight), { style, classList } = document.documentElement, px = (n) => n.toFixed(1) + 'px';
    Object.entries({ '--bx': px(m.bx), '--by': px(m.by), '--z': m.z.toFixed(4), '--plein': m.plein.toFixed(4), '--c': m.c.toFixed(4), '--e': m.e.toFixed(5), '--x0': px(m.x0), '--y0': px(m.y0), '--m': px(m.m), '--monte': px(-m.m * m.c) }).forEach(([nom, v]) => style.setProperty(nom, v));
    classList.toggle('petit', m.petit); classList.toggle('debout', m.debout); return m;
  }
  return { mesurer, poser };
})();
if (typeof module !== 'undefined') module.exports = CADRE_MOBILE;
