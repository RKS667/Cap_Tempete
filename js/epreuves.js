// Ce qui se fait d'un geste sur les iles : prendre le panier, sonner la cloche, attraper la fee. Regles pures ; js/arbitre.js les suit pendant la marche.
// Jusqu'au 30 decembre 2026, c'etaient des mini-jeux (viser, glisser, pousser, courir contre la montre). Le joueur les a fait enlever : « c'est chiant a mourir ». On touche la chose, l'histoire avance, rien ne se rate.
// d : la description, dans les donnees de l'ile. Son `genre` dit ce qu'elle montre avant et apres. faite : vrai une fois le geste fait.
var EPREUVES = (function () {
  'use strict';

  const but = (d) => [d.but], depart = (d) => [d.depart];
  /** Les choses a toucher, par genre : une seule suffit. */
  const GESTES = {
    recit: () => [], gibier: () => [], // le dialogue s'en charge ; une bete s'attrape en allant a elle
    ordre: (d) => d.suite, brume: (d) => d.cloches, lampes: (d) => d.lampes, fouilles: (d) => [d.vrai], miroirs: (d) => [d.but, ...Object.keys(d.depart)],
    glace: but, ponts: but, souffles: but, guet: but, sommeil: but, frappe: depart, course: depart, sauvetage: depart,
    caisses: (d, lue) => lue.objets.filter((o) => o.jeu === 'caisse').map((o) => o.cle),
  };
  function gestes(d, lue) { if (!Object.hasOwn(GESTES, d.genre)) throw new Error('Epreuve inconnue : ' + d.genre); return GESTES[d.genre](d, lue); }
  /** Toucher cet objet suffit-il ? */
  const geste = (d, o, lue) => gestes(d, lue).includes(o.cle);
  /** La bete attend sur son perchoir : { x, y }, ou null si ce n'est pas une bete qu'on cherche. */
  const bete = (d) => (d.genre === 'gibier' ? { x: d.perchoirs[0][0], y: d.perchoirs[0][1] } : null);
  /** Ou aller : la bete, ou la premiere chose a toucher ; null pour un recit. */
  const cible = (d, lue) => bete(d) || lue.objets.find((o) => o.cle === gestes(d, lue)[0]) || null;
  /** Ceux qui sont la tant que ce n'est pas fait : la bete, ou les gens a prevenir. */
  const presents = (d) => (d.genre === 'gibier' ? [{ cle: 'bete', id: d.bete, ...bete(d) }] : d.genre === 'sauvetage' ? d.gens.map(({ cle, id, x, y }) => ({ cle, id, x, y })) : []);
  /** Un tas qui ne cache rien : on ne le montre pas. */
  const leurre = (d, o) => d.genre === 'fouilles' && o.cle !== d.vrai && d.tas.includes(o.cle);

  const allumer = (d, faite, o) => ({ allume: faite && gestes(d).includes(o.cle) }), emporter = (cle) => (d, faite, o) => ({ ouvert: faite && o.cle === d[cle] });
  const ASPECTS = {
    ordre: allumer, brume: allumer, lampes: (d, faite, o) => ({ allume: faite ? !d.eteindre && d.lampes.includes(o.cle) : d.depart.includes(o.cle) }),
    miroirs: (d, faite, o) => (o.jeu === 'miroir' ? { angle: d.depart[o.cle] } : { allume: faite && o.cle === d.but }), ponts: (d, faite, o) => (o.jeu === 'travee' ? { allume: true, ouvert: true } : {}),
    fouilles: emporter('vrai'), frappe: emporter('depart'), glace: emporter('but'), souffles: emporter('but'), guet: emporter('but'), sommeil: emporter('but'),
  };
  /** Ce qu'elle montre d'un objet : { allume, ouvert, angle }. */
  const aspect = (d, faite, o) => (ASPECTS[d.genre] ? ASPECTS[d.genre](d, faite, o) : {});

  /** Le plan tel qu'elle le change : les ponts sont ouverts, et les caisses vont a leur place une fois le geste fait. Le meme plan si rien ne bouge. */
  function deplacer(d, faite, lue) {
    if (d.genre === 'ponts') return { ...lue, objets: lue.objets.map((o) => (o.jeu === 'travee' ? { ...o, plat: true, pont: true } : o)) };
    if (d.genre !== 'caisses' || !faite) return lue;
    const rang = gestes(d, lue); return { ...lue, objets: lue.objets.map((o) => { const place = d.cibles[rang.indexOf(o.cle)]; return place ? { ...o, x: place[0], y: place[1] } : o; }) };
  }

  return { GENRES: Object.keys(GESTES), geste, bete, cible, presents, leurre, aspect, deplacer };
})();
if (typeof module !== 'undefined') module.exports = EPREUVES;
