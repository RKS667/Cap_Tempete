// La grande salle : devant le feu, trois de ceux qui pourraient se lever ce soir. Ils changent tout seuls, du plus rare au moins rare, ou quand on choisit une rarete.
// De l'affichage seulement : qui peut se lever, et avec quelle chance, vient de taverne.js.
var VITRINE = (function (T, PANTIN, LUEURS, STATURES, CORPS) {
  'use strict';

  const DEFILE = ['souverain', 'legende', 'elite'], DUREE = 6200, ENTREE = 620, SORTIE = 260, FEU = { x: 640, y: 318 }, SOL = 486; // en ms, et en pixels de l'ecran
  // corps : la hauteur d'un corps ordinaire ; haut et large : ce que le dessin entier ne depasse jamais.
  const PLACES = [{ x: 640, y: SOL, corps: 207, haut: 330, large: 380, sens: 1, lumiere: 1, retard: 160 }, { x: 446, y: SOL - 24, corps: 159, haut: 254, large: 290, sens: 1, lumiere: 0.72, retard: 60 }, { x: 834, y: SOL - 24, corps: 159, haut: 254, large: 290, sens: -1, lumiere: 0.72, retard: 0 }];
  const ORDINAIRE = 95, ECART = 0.28, GEANT = 1.2; // la hauteur d'un corps ordinaire au combat ; combien la salle garde des ecarts de taille ; un geant, au plus

  /** De combien il depasse les autres dans la salle : 1 pour tout le monde, un peu plus pour un geant. */
  const grandeur = (id) => (CORPS[id] ? Math.max(1, Math.min(GEANT, (CORPS[id] * STATURES.de(id) / ORDINAIRE) ** ECART)) : 1);
  /** La hauteur a donner au dessin entier pour que son corps, sans cornes, fumee ni arme levee, ait celle de la place. pose : la hauteur de la pose que CORPS mesure. */
  const hauteur = (id, pose, { corps, haut }) => Math.min(haut, corps * grandeur(id) / (CORPS[id] ? Math.min(1, CORPS[id] / pose) : 1));

  /** Les trois a montrer au tour `tour` : ceux qu'on n'a pas encore d'abord. Celui du milieu en premier. qui : [{ id, nouveau, ... }] */
  function trio(qui, tour) {
    const neufs = qui.filter((q) => q.nouveau), l = neufs.length >= PLACES.length ? neufs : [...neufs, ...qui.filter((q) => !q.nouveau)], n = Math.min(PLACES.length, l.length);
    return Array.from({ length: n }, (_, i) => l[(tour * n + i) % l.length]);
  }
  const borne = (v) => Math.max(0, Math.min(1, v)), rebond = (p) => 1 - (1 - borne(p)) ** 3;

  /**
   * @param {object[]} taux ce que rend TAVERNE.taux
   * @param {{ el: Function, planche: Function, calme: boolean, tour: number, surChange: (r: object, lui: object) => void }} outils
   * @returns {{ toile: HTMLCanvasElement, choisir: (cle: string) => void, tourner: (pas: number) => void }}
   */
  function creer(taux, { el, planche, calme, tour, surChange }) {
    let etape = 0, passes = tour, montre = null, depuis = -9999, choisie = null, heure = 0; const de = (cle) => taux.find((r) => r.cle === cle);
    function presenter(cle, pas = 0) { passes = Math.max(0, passes + pas); const r = de(cle), l = trio(r.qui, passes); montre = { r, clair: LUEURS.eclaircir(r.couleur, 0.55), l: l.map((q) => ({ q, planche: planche(q.id), vu: null })) }; depuis = heure; surChange(r, l[0]); }
    const suivre = () => { etape += 1; if (etape % DEFILE.length === 0) passes += 1; presenter(DEFILE[etape % DEFILE.length]); };

    function personne(c, p, place, ms, age, sort) {
      const t = age - place.retard; if (!PANTIN.prete(p.planche) || t < 0) return; if (p.vu === null) p.vu = ms; const a = calme ? 9999 : Math.min(t, ms - p.vu), k = rebond(a / ENTREE), alpha = sort, milieu = place.lumiere === 1;
      const { x, y, large, sens, lumiere } = place, pose = typeof PIXELS !== 'undefined' && PIXELS[p.q.id] ? PIXELS[p.q.id].anims.attente[0][3] : p.planche.anims.attente[0][3], haut = hauteur(p.q.id, pose, place), o = { x: x + (milieu ? 0 : (1 - k) * (x < 640 ? -90 : 90)), y: y + (milieu ? (1 - k) * 26 : 0), haut, large, ms: ms + x, sens, alpha: alpha * Math.min(1, a / 160) };
      c.save(); c.globalAlpha = 0.42 * o.alpha; c.fillStyle = '#1a0503'; c.beginPath(); c.ellipse(o.x, y + 2, place.corps * 0.37, place.corps * 0.072, 0, 0, 7); c.fill(); c.restore();
      const geste = milieu && a > ENTREE + 260 && !calme ? a - ENTREE - 260 : null, ombre = 1 - borne((a - ENTREE * 0.55) / 240); PANTIN.dessiner(c, p.planche, { ...o, lumiere, geste, contour: milieu ? montre.clair : null, bord: 2 }); if (ombre > 0) PANTIN.dessiner(c, p.planche, { ...o, ton: '#1c0906', alpha: o.alpha * ombre });
    }
    const scene = LUEURS.animer(el, 'taverne-scene', (c, ms) => {
      heure = ms; if (!montre) presenter(choisie || DEFILE[0]); const age = ms - depuis, sort = calme || choisie ? 1 : borne((DUREE - age) / SORTIE), vacille = calme ? 1 : 0.86 + 0.09 * Math.sin(ms / 90) + 0.05 * Math.sin(ms / 37), pousse = calme ? 1 : rebond(age / 700);
      LUEURS.halo(c, FEU.x, FEU.y, 330, '#ff8a30', 0.3 * vacille); LUEURS.peindre(c, { x: 640, y: 372, ton: montre.r.couleur, clair: montre.clair, ms, rayons: 0.4 * pousse * sort, portee: 460, calme });
      LUEURS.halo(c, 640, SOL - 8, 260, montre.r.couleur, 0.34 * pousse * sort); [2, 1, 0].filter((i) => montre.l[i]).forEach((i) => personne(c, montre.l[i], PLACES[i], ms, age, sort));
      if (!calme) LUEURS.braises(c, { x: 640, y: 470, large: 620, haut: 340, n: 26, tons: ['#ffd36b', '#ff9a3c', montre.clair] }, ms); if (!calme && !choisie && age > DUREE) suivre();
    });
    presenter(DEFILE[0]); return { toile: scene.toile, choisir: (cle) => { choisie = cle; presenter(cle); }, tourner: (pas) => { choisie = montre.r.cle; presenter(choisie, pas); } };
  }

  return { DEFILE, PLACES, trio, grandeur, hauteur, creer };
})(typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof PANTIN !== 'undefined' ? PANTIN : require('./pantin.js'), typeof LUEURS !== 'undefined' ? LUEURS : require('./lueurs.js'),
  typeof STATURES !== 'undefined' ? STATURES : require('./statures.js'), typeof CORPS !== 'undefined' ? CORPS : require('../assets/corps.js'));
if (typeof module !== 'undefined') module.exports = VITRINE;
