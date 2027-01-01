// Images des personnages. Les premiers se chargent au lancement ; les renforts, les evolutions et les habitants viennent quand on les voit.
// Le jeu s'ouvre depuis le disque : une image lue comme un fichier ne peut pas servir a la carte graphique. En HD, elle arrive donc ecrite dans un petit script.
var IMAGES = (function () {
  'use strict';

  const MARGE = '150px'; // une vignette se charge un peu avant d'entrer dans la page
  const DE_FRONT = 6; // combien d'habitants on fait venir en meme temps
  const attentes = new Map(), venues = new Map(), faireAuPassage = new WeakMap(); let vigie = null;

  /** Un habitant, et pas un heros : son image ne vient que d'un petit script, quel que soit le rendu. */
  const habite = (id) => typeof VILLAGEOIS !== 'undefined' && Object.hasOwn(VILLAGEOIS, id);
  /** Appele par assets/pixels/<id>.js et assets/habitants/<id>.js : l'image de quelqu'un est arrivee. */
  function recevoir(id, src) { const suite = attentes.get(id); if (suite) { attentes.delete(id); suite(src); } }

  /** L'apogee de quelqu'un n'a pas d'image a elle : c'est la sienne, entouree d'or. Un sacre, pareil. Voir evolutions.js. */
  const source = (id) => id.replace(/(_apogee)?(_sacre)?$/, '');
  const parFichier = (id) => (habite(id) ? parScript(id) : Promise.resolve(`assets/persos/${id}.png`));
  /** Deux demandes en meme temps pour la meme image : un seul script, et la meme promesse. Un habitant deja venu reste la ; si son image a manque, on la redemandera. */
  const parScript = (id) => { if (!venues.has(id)) { const p = amener(id), oublier = () => venues.delete(id); venues.set(id, p); p.then(habite(id) ? () => {} : oublier, oublier); } return venues.get(id); };
  const amener = (id) => new Promise((ok, echec) => { const s = document.createElement('script'); attentes.set(id, ok); s.onerror = () => { attentes.delete(id); echec(new Error('Script absent')); }; s.onload = () => s.remove(); s.src = `assets/${habite(id) ? 'habitants' : 'pixels'}/${id}.js`; document.head.append(s); });
  /** Le navire approche : on fait venir ceux qui vivent sur l'ile, quelques-uns a la fois, pour qu'ils soient la quand on debarque. */
  function accueillir(ids) { if (typeof document === 'undefined') return; const l = ids.filter(habite), suivre = () => { const id = l.shift(); if (id) parScript(id).catch((err) => console.info('Habitant en retard :', id, err.message)).then(suivre); }; for (let k = 0; k < DE_FRONT; k++) suivre(); }

  /**
   * Une reserve d'images. adresse(id) promet la source d'une image. prendre(id) repond tout de suite { im, pret } : im reste vide, et se dessine sans rien montrer,
   * jusqu'a ce que pret soit tenue. pret vaut faux si l'image manque : on le signale une fois, une image vide prend sa place (dessiner une image cassee
   * arrete le combat), et le jeu continue.
   */
  function reserve(adresse) {
    const toutes = new Map();
    const charger = async (id, im) => { try { const src = await adresse(id); await new Promise((ok, echec) => { im.onload = ok; im.onerror = () => echec(new Error('Image illisible')); im.src = src; }); return true; } catch (err) { console.warn('Image introuvable : ' + id, err); return false; } };
    const prendre = (nom) => { const id = source(nom); if (!toutes.has(id)) { const e = { im: new Image(), pret: null }; e.pret = charger(id, e.im).then((la) => { if (!la) e.im = new Image(); return la; }); toutes.set(id, e); } return toutes.get(id); };
    return { prendre, prete: (nom) => toutes.has(source(nom)) && toutes.get(source(nom)).im.naturalWidth > 0 };
  }

  /** Appelle faire() une fois, quand le noeud arrive a l'ecran. Une longue liste ne charge ainsi que ce qu'on regarde. */
  function aLaVue(noeud, faire) {
    vigie = vigie || new IntersectionObserver((vus) => vus.filter((v) => v.isIntersecting).forEach(({ target }) => { vigie.unobserve(target); const f = faireAuPassage.get(target); faireAuPassage.delete(target); if (f) f(); }), { rootMargin: MARGE });
    faireAuPassage.set(noeud, faire); vigie.observe(noeud);
  }

  return { recevoir, source, parFichier, parScript, accueillir, reserve, aLaVue };
})();
if (typeof module !== 'undefined') module.exports = IMAGES;
