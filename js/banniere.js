// La banniere d'une porte : quand on s'en approche, une toile se deroule au-dessus d'elle, avec le nom du lieu ou elle mene, son image et une fleche. Elle reste entiere a l'ecran, meme au bord de la carte. Globale BANNIERE.
// porte : { cle, nom, vue, mot, ferme, x, y, sens, haut } (ESCALE.annonces).
var BANNIERE = (function (VUES3D) {
  'use strict';

  const PRES = 7.5, QUITTE = 9, AVANCE = 1.2; // en cases : ou elle parait, ou elle s'en va, et de combien une autre porte doit etre plus proche pour prendre sa place
  const ECRAN = { l: 1280, h: 720 }, BORDS = { x: 14, haut: 84, bas: 128 }, ENTETE = { l: 456, h: 124 }, PENDUE = 16, AIR = 8; // en pixels : ce qu'elle laisse libre, en haut pour le menu, en bas pour ce que l'on lit ; le cadre de l'en-tete, en haut a gauche ; sa distance a la porte, et a ce qui la gene
  const PLACE = { x0: BORDS.x, x1: ECRAN.l - BORDS.x, hauts: [{ x0: 0, x1: ENTETE.l, y1: ENTETE.h }, { x0: ENTETE.l, x1: ECRAN.l, y1: BORDS.haut }] }; // ou elle a le droit d'etre : d'un bord a l'autre, et sous ce qui occupe le haut de l'ecran
  const borner = (v, min, max) => Math.max(min, Math.min(max, v));

  /** La porte a annoncer : la plus proche, mais on ne change pas d'avis pour un pas. avant : la cle de celle que l'on montre. */
  function choisir(portes, ici, avant = null) {
    const l = portes.map((o) => ({ o, d: Math.hypot(o.x - ici.x, o.y - ici.y) })).sort((a, b) => a.d - b.d), tenue = l.find((q) => q.o.cle === avant && q.d < QUITTE), pres = l[0] && l[0].d < PRES ? l[0] : null;
    return (tenue && !(pres && pres.d + AVANCE < tenue.d) ? tenue : pres || { o: null }).o;
  }
  /** Le coin haut gauche de la toile. q : la porte a l'ecran ; l, h : la taille de la toile. Une sortie vers le bas s'annonce dessous, pour ne pas cacher qui arrive. */
  function placer({ sens }, q, l, h, { x0, x1, hauts } = PLACE) { const x = borner(q.x - l / 2, x0, x1 - l), y = sens === 'sud' ? q.y + PENDUE : q.y - h - PENDUE, haut = Math.max(0, ...hauts.filter((o) => o.x0 < x + l && o.x1 > x).map((o) => o.y1)); return { x, y: borner(y, haut, ECRAN.h - BORDS.bas - h) }; }
  /** La place qu'il reste sur cet ecran : un telephone range le menu et l'equipage autrement, et l'encoche mange un bord. */
  function mesurer(hud) {
    const r = hud.getBoundingClientRect(), k = r.width / ECRAN.l; if (!k) return PLACE;
    const [tete, menu, equipe] = ['.ile-tete', '.ile-menu', '.ile-bord'].map((q) => { const n = hud.querySelector(q), b = n && n.getBoundingClientRect(); return b && b.width ? { x0: (b.left - r.left) / k, x1: (b.right - r.left) / k, y0: (b.top - r.top) / k, y1: (b.bottom - r.top) / k + AIR } : null; }); if (!tete || !menu) return PLACE;
    return { x0: tete.x0, x1: menu.x1, hauts: [tete, menu, ...(equipe && equipe.y0 < ECRAN.h / 2 ? [equipe] : [])] };
  }

  function creer(el) {
    const noeud = el('div', { classe: 'banniere', hidden: true, role: 'status' }); let cle = null, signature = '', libre = PLACE;
    function remplir(o) {
      const image = o.vue ? el('canvas', { width: VUES3D.L, height: VUES3D.H, 'aria-hidden': 'true' }) : null; if (image) VUES3D.peindre(image.getContext('2d'), o.vue);
      noeud.dataset.sens = o.sens; noeud.classList.toggle('fermee', o.ferme); noeud.replaceChildren(...[image, el('div', {}, el('b', {}, o.nom), o.ferme ? el('small', {}, 'Route fermée') : o.mot ? el('small', {}, o.mot) : null), el('i', { 'aria-hidden': 'true' })].filter(Boolean));
      noeud.style.animation = 'none'; void noeud.offsetWidth; noeud.style.animation = ''; // elle se deroule a nouveau
    }
    /** o : la porte, ou rien. ou : elle a l'ecran, { x, y }. */
    function montrer(o, ou) {
      cle = o ? o.cle : null; if (!o) { noeud.hidden = true; signature = ''; return; }
      const neuve = [o.cle, o.nom, o.ferme].join('|'); if (noeud.hidden || neuve !== signature) { noeud.hidden = false; signature = neuve; remplir(o); libre = mesurer(noeud.parentElement); }
      const { x, y } = placer(o, ou, noeud.offsetWidth, noeud.offsetHeight, libre); noeud.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    return { noeud, montrer, cle: () => cle };
  }
  return { choisir, placer, creer, PRES, QUITTE, ECRAN, BORDS };
})(typeof VUES3D !== 'undefined' ? VUES3D : null);
if (typeof module !== 'undefined') module.exports = BANNIERE;
