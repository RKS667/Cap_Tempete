// L'anneau du bon moment : quand un coup part, un cercle se referme sur la cible ; on appuie quand il entre dans la bande doree.
// Un seul endroit pour ce qui compte et pour ce qui se dessine : ce que le joueur voit est ce que le jeu juge. Rien ici ne touche a la page.
var ANNEAU = (function () {
  'use strict';

  // En ms. ideal : le cercle est au milieu de la bande ; parfait, bon : l'ecart permis, des deux cotes ; sourd : avant, un appui ne compte pas, c'est un double-clic ;
  // suite : le temps de voir la note avant que le coup parte ; tard : apres la fin, on repond encore a un appui ; fondu : l'anneau fini s'efface ; pouls : il tressaille quand un appui ne compte pas.
  const TEMPS = { ideal: 562, parfait: 62, bon: 135, sourd: 300, suite: 70, tard: 350, fondu: 260, pouls: 160 };
  const PAS_MAX = 120; // le cercle garde l'heure meme si une image traine : on appuie au rythme. Au-dela, le jeu etait arrete, et il ne saute pas
  const RETARD = { images: 1.5, depart: 25, min: 8, max: 60 }; // une image calculee arrive a l'ecran une fois et demie son ecart plus tard : on juge ce que le joueur voyait
  const VITESSE = 150 / 780; // celle du cercle, en pixels par ms
  const TAILLE = { part: 0.34, min: 40, max: 64 }, CENTRE = { part: 0.5, min: 52 }, MOT = 14; // rayon de la bande, puis hauteur de son centre, d'apres celle du corps a l'ecran ; MOT : du bord de l'anneau au mot ecrit dessus

  const borner = (n, min, max) => Math.max(min, Math.min(max, n));

  /**
   * Un anneau neuf. vises : les uid de ceux que le coup touche, celui qui porte l'anneau en premier ; defense : on pare, au lieu de frapper ; lenteur : combien de fois moins vite.
   * ms : ou en est le cercle ; t : l'heure de la derniere image ; reel, images : de quoi connaitre l'ecart entre deux images ; note, sens : ce qu'a donne l'appui ; depuis : le temps passe apres lui.
   */
  const creer = ({ vises, defense = false, lenteur = 1 }) => ({ vises, defense, lenteur, ms: 0, t: null, reel: 0, images: 0, note: null, sens: null, depuis: 0, pouls: 0 });

  /** L'anneau a l'image t. L'horloge part a la premiere image dessinee. gele : le combat est fige, pour une note. */
  function avancer(a, t, gele = false) {
    const pas = a.t === null || gele ? 0 : borner(t - a.t, 0, PAS_MAX);
    return { ...a, t, reel: a.reel + pas, images: a.images + (pas ? 1 : 0), ms: a.note ? a.ms : a.ms + pas / a.lenteur, depuis: a.note ? a.depuis + pas : 0, pouls: Math.max(0, a.pouls - pas / TEMPS.pouls) };
  }

  const retard = (a) => (a.images ? borner(a.reel / a.images * RETARD.images, RETARD.min, RETARD.max) : RETARD.depart) / a.lenteur;

  /** Ce que vaut un appui quand le cercle est a `ms` : { note, sens }, ou null s'il ne compte pas encore. */
  function juger(ms) {
    if (ms < TEMPS.sourd) return null; const ecart = ms - TEMPS.ideal, loin = Math.abs(ecart);
    return { note: loin <= TEMPS.parfait ? 'parfait' : loin <= TEMPS.bon ? 'bon' : 'rate', sens: ecart < 0 ? 'tot' : 'tard' };
  }

  /** L'anneau apres un appui. quand : l'heure vraie de l'appui, avant ou apres la derniere image. Le cercle se fige la ou le joueur le voyait. */
  function appuyer(a, quand) {
    if (a.note || a.t === null) return a;
    const ms = a.ms + borner(quand - a.t, -PAS_MAX, PAS_MAX) / a.lenteur - retard(a), resultat = juger(ms); return resultat ? { ...a, ...resultat, ms } : { ...a, pouls: 1 };
  }

  /** Vrai quand le coup peut partir : la note est lue, ou il est trop tard pour appuyer. */
  const fini = (a) => (a.note ? a.depuis >= TEMPS.suite : a.ms - retard(a) >= TEMPS.ideal + TEMPS.bon);

  /** De quoi le dessiner sur un corps haut de h pixels. centre, mot : ou les mettre, au-dessus des pieds ; r : le milieu de la bande ; cercle : celui qui se referme ; bande, marge : l'ecart de « Parfait » et de « Bien » autour de r ; dedans : c'est le moment. */
  function cercles(a, h) {
    const r = borner(h * TAILLE.part, TAILLE.min, TAILLE.max), ecart = TEMPS.ideal - a.ms, centre = Math.max(CENTRE.min, h * CENTRE.part), marge = TEMPS.bon * VITESSE;
    return { centre, mot: centre + r + marge + MOT, r, cercle: Math.max(4, r + ecart * VITESSE), bande: TEMPS.parfait * VITESSE, marge, dedans: Math.abs(ecart) <= TEMPS.parfait };
  }

  return { TEMPS, creer, avancer, appuyer, juger, fini, cercles };
})();
if (typeof module !== 'undefined') module.exports = ANNEAU;
