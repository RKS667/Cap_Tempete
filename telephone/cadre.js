// Le cadre sur un telephone. Le jeu est dessine pour 1280 x 720, et js/ecrans.js le reduit pour qu'il tienne en entier : trop petit pour des doigts.
// Ici, la scene prend toute la largeur de l'ecran (quitte a perdre un peu de ciel), et l'on mesure de combien grossir ce qui se lit.
var CADRE_MOBILE = (function () {
  'use strict';
  const L = 1280, H = 720, PETIT = 0.75, LISIBLE = 0.7, GROSSIR_MAX = 1.5, PLEIN_MAX = 1.5; // PETIT : sous cette echelle c'est un telephone, au-dessus une tablette ; LISIBLE : l'echelle ou un texte de 16 px se lit sans effort (11 px) ; PLEIN_MAX : au-dela, on garde des bandes
  const SOL = 616, BARRE = 62; // le devant de la grille d'un combat, en px du jeu ; la hauteur de la barre des attaques, en px de l'ecran
  const borner = (v, max) => Math.max(-max, Math.min(max, v));

  /**
   * l, h : la place sur l'ecran, en px. Renvoie, en px du jeu :
   * k : l'echelle du cadre ; bx, by : la bande libre de chaque cote ; z : de combien grossir une page a lire ; plein : de combien agrandir une image de 1280 x 720 pour qu'elle remplisse cette page ;
   * fond : de combien agrandir le decor derriere une page. Un nombre tout fait : avant iOS 26, un iPhone ne sait pas diviser des px par des px dans un style, et le decor restait petit ;
   * e : l'echelle de la scene (e / k = c, ce qu'il faut ajouter) ; x0, y0 : ce que l'ecran coupe de la scene, ou lui ajoute si c'est negatif ;
   * m : de combien un combat remonte pour que la grille se pose sur la barre des attaques.
   */
  function mesurer(l, h) {
    const k = Math.min(l / L, h / H), petit = k < PETIT, e = petit ? Math.min(l / L, k * PLEIN_MAX) : k, y0 = H / 2 - h / e / 2, bx = Math.max(0, (l / k - L) / 2), by = Math.max(0, (h / k - H) / 2);
    const z = Math.min(GROSSIR_MAX, Math.max(1, LISIBLE / k)); return { k, petit, bx, by, z, plein: Math.max(1, l / k / z / L, h / k / z / H), fond: 1 + Math.max(2 * bx / L, 2 * by / H), e, c: e / k, x0: L / 2 - l / e / 2, y0, m: petit ? borner(SOL + BARRE / e - (H - y0), Math.max(0, y0)) : 0, debout: h > l };
  }

  /** La place du jeu dans la fenetre f, en px de l'ecran. choix : la taille voulue par le joueur (telephone/resolution.js), ou null. Plus petite que la fenetre, elle se met au milieu ; plus grande, elle part du coin en haut a gauche, comme l'ecran. */
  const placer = (f, choix) => { const { l, h } = choix || f; return { l, h, x: Math.max(0, (f.l - l) / 2), y: Math.max(0, (f.h - h) / 2) }; };

  // --- d'ou l'on regarde un combat ---------------------------------------------------------------
  // Un telephone couche est plus large que haut : la scene y perd son ciel, et la tete de ceux du fond passe sous les boutons. La camera recule donc, juste assez pour qu'une tete ordinaire du fond se voie.
  const REGARD = { d: 13.2, y: 0.62, z: -1.15 }, PENTE = 27 * Math.PI / 180, FOYER = H / 2 / Math.tan(14.5 * Math.PI / 180), RECUL_MAX = 16.5; // la camera de js/hd/vuehd.js au repos ; RECUL_MAX : au-dela, on ne distingue plus les corps
  const BOUTONS = 79, DESSOUS = 74, TETE = 1.7 / Math.cos(PENTE), DEVANT = 2, FOND = -1.5; // en px de l'ecran : ou finissent les boutons du haut, la place de ceux du bas ; en cases : une tete ordinaire, le devant de la grille, sa rangee du fond
  /** La hauteur a l'ecran, en px du jeu, d'un point haut de h cases, pose en z. */
  const hauteurDe = ({ y, z, d }, h, ou) => { const a = h - y, b = ou - z; return H / 2 - FOYER * (a * Math.cos(PENTE) - b * Math.sin(PENTE)) / (d - a * Math.sin(PENTE) - b * Math.cos(PENTE)); };
  /** Le point a viser pour que le devant de la grille tombe a la hauteur s, vu de d. */
  const viserSol = (d, s) => { const t = (H / 2 - s) / FOYER, b = DEVANT - REGARD.z, si = Math.sin(PENTE), co = Math.cos(PENTE); return -(t * (d - b * co) + b * si) / (co + t * si); };
  /** m : ce que rend `mesurer` ; h : la hauteur de l'ecran. Renvoie { d, y } : la camera au repos, et haut : la ou une barre de vie s'arrete de monter, en px du jeu. */
  function regarder(m, h) {
    if (!m.petit) return { d: REGARD.d, y: REGARD.y, haut: 106 }; const jeu = (px) => m.y0 + m.m + px / m.e, sol = Math.min(SOL + 4, jeu(h - DESSOUS));
    let d = REGARD.d, y = viserSol(d, sol); while (d < RECUL_MAX && hauteurDe({ y, z: REGARD.z, d }, TETE, FOND) < jeu(BOUTONS + 14)) { d += 0.1; y = viserSol(d, sol); }
    return { d, y, haut: Math.max(106, jeu(BOUTONS + 5)) };
  }

  let vue = { d: REGARD.d, y: REGARD.y, haut: 106 };
  /** La place de la camera, telle que le jeu la demande, corrigee pour cet ecran. */
  const regard = (pos) => ({ ...pos, d: pos.d * vue.d / REGARD.d, y: pos.y + vue.y - REGARD.y });

  let choisir = () => null, sonde = null, posee = '', bords = { x: 0, y: 0 }; // bords : la bande libre autour du cadre, en px du jeu
  /** Ce qui mesure la fenetre : un element invisible, grand comme elle. */
  function temoin() { if (!sonde) { sonde = document.createElement('i'); sonde.className = 'sonde'; document.body.append(sonde); } return sonde; }
  /** La fenetre telle que la page est mise en forme. innerHeight peut dater : un iPhone qu'on couche annonce d'abord un ecran trop court, puis se corrige sans prevenir. */
  function fenetre() { const { width, height } = temoin().getBoundingClientRect(); return width && height ? { l: width, h: height } : { l: window.innerWidth, h: window.innerHeight }; }
  function lire() { const f = fenetre(), choix = f.h > f.l ? null : choisir(f); return { f, choix, cle: [f.l, f.h, choix ? `${choix.l} x ${choix.h}` : 'libre'].join(' ') }; }

  /** Donne sa taille au jeu. Tout part d'une seule mesure, y compris l'echelle que js/ecrans.js vient de poser : deux mesures prises a deux moments faisaient des bandes noires. */
  function poser() {
    const { f, choix, cle } = lire(), p = placer(f, choix), m = mesurer(p.l, p.h), { style, classList } = document.documentElement, px = (n) => n.toFixed(1) + 'px', part = (n) => (100 * n).toFixed(3) + '%';
    Object.entries({
      '--k': m.k, '--bx': px(m.bx), '--by': px(m.by), '--z': m.z.toFixed(4), '--plein': m.plein.toFixed(4), '--fond': m.fond.toFixed(4), '--c': m.c.toFixed(4), '--e': m.e.toFixed(5), '--x0': px(m.x0), '--y0': px(m.y0), '--m': px(m.m), '--monte': px(-m.m * m.c),
      '--ecran-l': px(p.l), '--ecran-h': px(p.h), '--ecran-x': px(p.x), '--ecran-y': px(p.y), '--ecran-d': px(Math.max(0, f.l - p.x - p.l)), '--ecran-b': px(Math.max(0, f.h - p.y - p.h)),
      '--part-l': part(p.l / f.l), '--part-h': part(p.h / f.h), '--bord-g': part(p.x / f.l), '--bord-h': part(p.y / f.h), '--bord-d': part(1 - (p.x + p.l) / f.l), '--bord-b': part(1 - (p.y + p.h) / f.h),
    }).forEach(([nom, v]) => style.setProperty(nom, v));
    document.getElementById('cadre').style.transform = `translate(-50%, -50%) scale(${m.k})`;
    classList.toggle('petit', m.petit); classList.toggle('debout', m.debout); classList.toggle('sur-mesure', Boolean(choix)); classList.toggle('deborde', p.l > f.l + 1 || p.h > f.h + 1); posee = cle; bords = { x: m.bx, y: m.by }; vue = regarder(m, p.h); return m;
  }

  return { mesurer, regarder, regard, vue: () => vue, placer, temoin, fenetre, poser, bords: () => bords, aChange: () => lire().cle !== posee, choisirAvec: (f) => { choisir = f; } };
})();
if (typeof module !== 'undefined') module.exports = CADRE_MOBILE;
