// La flotte : les navires de One Piece que l'on peut mener, ou l'on en trouve les plans, ce qu'ils coutent et ce qu'ils apportent. Fonctions pures.
// p.flotte : { choisi, acquis }. Absent d'une partie plus ancienne : la barque, puis le Vogue Merry des que le village de Sirop est sauve.
var FLOTTE = (function (D, BORD, SAGA) {
  'use strict';

  // pont : ses couleurs pendant un abordage, le mat puis les quatre tons de la toile.
  // de : a qui il est. plans : l'ile dont le gardien laisse les plans. des : pour un cadeau, le fait de l'histoire de cette ile qui le donne ; sans lui, l'ile prise suffit. adieu : ce qu'on en dit une fois que le Sunny l'a remplace. effet : ce qu'il apporte (voir BORD.EFFETS), en plus des salles et des pieces.
  const NAVIRES = {
    barque: { nom: 'La barque', de: 'Ton premier bateau', fait: 'Une coque, une voile rapiécée, et de la place pour tout le monde en se serrant.', effet: {} },
    miss_love_duck: { nom: 'Miss Love Duck', de: 'Alvida', plans: 'ancres', vue: 'alvida_vaincue', fait: 'Un canard à la proue et des cœurs sur les flancs. À bord, personne n\'a jamais osé donner son avis.', prix: { ecus: 90, planches: 5 }, effet: { ecus: 0.1 }, pont: { mat: '#9a5a68', toile: ['#c98ca0', '#f0c4d0', '#f8d8e0', '#fdeaef'] } },
    merry: { nom: 'Vogue Merry', de: 'Kaya et Merry', plans: 'carillon', offert: 'Kaya', fait: 'Dessiné par Merry, offert par Kaya à ceux qui ont sauvé le village de Sirop.', adieu: 'Franky l\'a refait, planche par planche, d\'après les plans de Merry. Il le dit lui-même : ce n\'est pas lui. C\'est pour s\'en souvenir.', effet: { vit: 1, xp: 0.05 } },
    big_top: { nom: 'Big Top', de: 'Buggy le Clown', plans: 'tonneaux', fait: 'Un cirque qui flotte. L\'éléphant de proue a un canon au bout de la trompe.', prix: { ecus: 180, planches: 10 }, effet: { bordee: 0.025, choc: 0.3 } },
    dreadnaught: { nom: 'Dreadnaught Sabre', de: 'Don Krieg', plans: 'baratie', fait: 'Le galion amiral de Don Krieg, le seul de ses cinquante navires à être revenu de Grand Line.', prix: { ecus: 360, planches: 18 }, effet: { pv: 0.06 } },
    cuirasse: { nom: 'Cuirassé de Garp', de: 'Monkey D. Garp', plans: 'lanterne', fait: 'Le navire du héros de la Marine. Le chien de proue ne lâche jamais son os.', prix: { ecus: 520, planches: 24 }, effet: { def: 0.07 }, pont: { mat: '#8d949c', toile: ['#b4bcc4', '#e4e8ea', '#f3f5f5', '#ffffff'] } },
    polar_tang: { nom: 'Polar Tang', de: 'Trafalgar Law', plans: 'ambrelune', fait: 'Un sous-marin jaune avec une infirmerie complète. Quand ça chauffe en haut, il descend.', prix: { ecus: 700, planches: 28 }, effet: { regen: 0.01, abri: 0.5 } },
    moby_dick: { nom: 'Moby Dick', de: 'Barbe Blanche', plans: 'bastion', fait: 'La baleine blanche de Barbe Blanche. Assez grande pour que tout un équipage s\'y sente en famille.', prix: { ecus: 900, planches: 34 }, effet: { pv: 0.07, regen: 0.006 } },
    sunny: { nom: 'Thousand Sunny', de: 'Franky', plans: 'citadelle', des: 'sunny_vu', offert: 'Franky', fait: 'Le rêve de Franky, taillé dans le bois d\'un arbre Adam. Il y a même une pelouse sur le pont.', effet: { elan: 1, atk: 0.04 } },
    red_force: { nom: 'Red Force', de: 'Shanks le Roux', plans: 'col', fait: 'Un dragon rouge à la proue, des palmiers à la poupe, et toujours un tonneau d\'avance.', prix: { ecus: 1700, planches: 55 }, effet: { entrave: 1, atk: 0.04 } },
    victoria_punk: { nom: 'Victoria Punk', de: 'Eustass Kid', plans: 'quilles', fait: 'Un crâne géant, des pointes et beaucoup de ferraille. Son capitaine l\'attire à lui sans amarres.', prix: { ecus: 1700, planches: 55 }, effet: { choc: 0.8, def: 0.05 }, pont: { mat: '#3f3846', toile: ['#1c1822', '#312b39', '#3c3546', '#4a4256'] } },
    oro_jackson: { nom: 'Oro Jackson', de: 'Gol D. Roger', plans: 'balise', fait: 'Construit par Tom, en bois d\'Adam, pour le seul équipage qui soit allé jusqu\'au bout de Grand Line.', prix: { ecus: 3000, planches: 80 }, effet: { atk: 0.06, vit: 2, xp: 0.1 }, pont: { mat: '#5e2a18', toile: ['#6e1418', '#a82428', '#ba3230', '#cc4640'] } },
  };
  const CLES = Object.keys(NAVIRES), PREMIER = 'barque', OFFERTS = ['sunny', 'merry'];

  /** Vrai si l'equipage a trouve les plans de ce navire. */
  const plansTrouves = (p, cle) => { const { plans, vue, des } = NAVIRES[cle]; if (des) return ((p.recits || {})[plans] || []).includes(des); return !plans || SAGA.prises(p).includes(plans) || Boolean(vue && (p.vues || []).includes(vue)); };
  const acquis = (p) => (p.flotte ? p.flotte.acquis : []);
  /** A lui : le premier, ceux qu'il a fait construire, et ceux qu'on lui a offerts. */
  const possede = (p, cle) => cle === PREMIER || acquis(p).includes(cle) || Boolean(NAVIRES[cle].offert && plansTrouves(p, cle));
  /** Le navire que l'equipage mene. Sans choix de sa part, le plus beau de ceux qu'on lui a donnes. */
  const choisi = (p) => (p.flotte && possede(p, p.flotte.choisi) ? p.flotte.choisi : OFFERTS.find((cle) => possede(p, cle)) || PREMIER);
  /** Ce qu'il faut pour l'avoir : { ecus, planches, bloque, plans } ou null s'il est deja a lui. plans : l'ile ou les trouver, tant qu'on ne les a pas. */
  function offre(p, cle) {
    if (possede(p, cle)) return null; const { prix = { ecus: 0, planches: 0 }, plans } = NAVIRES[cle], ferme = !plansTrouves(p, cle);
    return { ...prix, plans: ferme ? plans : null, bloque: ferme ? 'Plans à trouver' : p.ecus < prix.ecus ? 'Pas assez d\'écus' : (p.planches || 0) < prix.planches ? 'Pas assez de planches' : null };
  }
  const avec = (p, plus) => ({ ...p, flotte: { choisi: choisi(p), acquis: acquis(p), ...plus } });
  /** Fait construire le navire, et le prend tout de suite. */
  function construire(p, cle) { const o = offre(p, cle); return !o || o.bloque ? p : avec({ ...p, ecus: p.ecus - o.ecus, planches: (p.planches || 0) - o.planches }, { choisi: cle, acquis: [...acquis(p), cle] }); }
  const prendre = (p, cle) => (possede(p, cle) && choisi(p) !== cle ? avec(p, { choisi: cle }) : p);
  /** Ce qu'on raconte de lui, a ce moment de la partie. */
  const recit = (p, cle) => (NAVIRES[cle].adieu && possede(p, 'sunny') ? NAVIRES[cle].adieu : NAVIRES[cle].fait);
  /** Vrai s'il y en a un a construire tout de suite. */
  const possibles = (p) => CLES.filter((cle) => { const o = offre(p, cle); return o && !o.bloque; }), disponible = (p) => possibles(p).length > 0;

  // --- ce qu'il apporte ---------------------------------------------------------------
  const effets = (p) => Object.entries(NAVIRES[choisi(p)].effet), majuscule = (t) => t[0].toUpperCase() + t.slice(1);
  const joindre = (p, faveurs) => effets(p).reduce((f, [e, v]) => (BORD.EFFETS[e].joindre ? BORD.EFFETS[e].joindre(f, v) : f), faveurs);
  const somme = (p, effet) => effets(p).reduce((s, [e, v]) => s + (e === effet ? v : 0), 0);
  const texte = (cle) => { const l = Object.entries(NAVIRES[cle].effet); return l.length ? majuscule(l.map(([e, v]) => BORD.EFFETS[e].texte(v)).join(', ')) + '.' : 'Rien de plus. Mais c\'est le tien.'; };

  const pont = (p) => NAVIRES[choisi(p)].pont || {};
  const ileDes = (cle) => D.ILES.find((i) => i.id === NAVIRES[cle].plans);
  const valide = (f) => f === undefined || (!!f && typeof f === 'object' && Object.hasOwn(NAVIRES, f.choisi) && Array.isArray(f.acquis) && f.acquis.every((c) => typeof c === 'string' && Object.hasOwn(NAVIRES, c)));

  return { NAVIRES, CLES, PREMIER, plansTrouves, possede, choisi, offre, construire, prendre, recit, possibles, disponible, joindre, somme, texte, pont, ileDes, valide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof BORD !== 'undefined' ? BORD : require('./bord.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'));
if (typeof module !== 'undefined') module.exports = FLOTTE;
