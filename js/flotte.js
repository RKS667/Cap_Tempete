// La flotte : les navires de One Piece que l'on peut mener, ou l'on en trouve les plans, ce qu'ils coutent et ce qu'ils apportent. Fonctions pures.
// p.flotte : { choisi, acquis }. Absent d'une partie plus ancienne : la barque, puis le Vogue Merry des que le village de Sirop est sauve.
var FLOTTE = (function (D, BORD, SAGA) {
  'use strict';

  // pont : ses couleurs pendant un abordage, le mat puis les quatre tons de la toile.
  // de : a qui il est. plans : l'ile dont le gardien laisse les plans. des : pour un cadeau, le fait de l'histoire de cette ile qui le donne ; sans lui, l'ile prise suffit. adieu : ce qu'on en dit une fois que le Sunny l'a remplace. effet : ce qu'il apporte (voir BORD.EFFETS), en plus des salles et des pieces.
  const NAVIRES = {
    barque: { nom: 'La barque', de: 'Ton premier bateau', fait: 'Une coque, une voile rapiécée, et de la place pour tout le monde en se serrant.', effet: {} },
    miss_love_duck: { nom: 'Miss Love Duck', de: 'Alvida', plans: 'ancres', vue: 'alvida_vaincue', fait: 'Un canard à la proue et des cœurs sur les flancs. À bord, personne n\'a jamais osé donner son avis.', prix: { ecus: 90, planches: 5 }, salles: { proue: 1, cale: 1 }, effet: { ecus: 0.1 }, pont: { mat: '#9a5a68', toile: ['#c98ca0', '#f0c4d0', '#f8d8e0', '#fdeaef'] } },
    merry: { nom: 'Vogue Merry', de: 'Kaya et Merry', plans: 'carillon', offert: 'Kaya', fait: 'Dessiné par Merry, offert par Kaya à ceux qui ont sauvé le village de Sirop.', adieu: 'Franky l\'a refait, planche par planche, d\'après les plans de Merry. Il le dit lui-même : ce n\'est pas lui. C\'est pour s\'en souvenir.', salles: { coque: 1, canons: 1, cuisine: 1 }, effet: { vit: 1, xp: 0.05 } },
    big_top: { nom: 'Big Top', de: 'Buggy le Clown', plans: 'tonneaux', fait: 'Un cirque qui flotte. L\'éléphant de proue a un canon au bout de la trompe.', prix: { ecus: 180, planches: 10 }, salles: { canons: 2, proue: 1 }, effet: { bordee: 0.025, choc: 0.3 } },
    dreadnaught: { nom: 'Dreadnaught Sabre', de: 'Don Krieg', plans: 'baratie', fait: 'Le galion amiral de Don Krieg, le seul de ses cinquante navires à être revenu de Grand Line.', prix: { ecus: 360, planches: 18 }, salles: { coque: 2, canons: 2 }, effet: { pv: 0.06 } },
    cuirasse: { nom: 'Cuirassé de Garp', de: 'Monkey D. Garp', plans: 'lanterne', fait: 'Le navire du héros de la Marine. Le chien de proue ne lâche jamais son os.', prix: { ecus: 520, planches: 24 }, salles: { coque: 3, canons: 2 }, effet: { def: 0.07 }, pont: { mat: '#8d949c', toile: ['#b4bcc4', '#e4e8ea', '#f3f5f5', '#ffffff'] } },
    polar_tang: { nom: 'Polar Tang', de: 'Trafalgar Law', plans: 'ambrelune', fait: 'Un sous-marin jaune avec une infirmerie complète. Quand ça chauffe en haut, il descend.', prix: { ecus: 700, planches: 28 }, salles: { coque: 2, infirmerie: 3, cartes: 2, hamacs: 2 }, effet: { regen: 0.01, abri: 0.5 } },
    moby_dick: { nom: 'Moby Dick', de: 'Barbe Blanche', plans: 'bastion', fait: 'La baleine blanche de Barbe Blanche. Assez grande pour que tout un équipage s\'y sente en famille.', prix: { ecus: 900, planches: 34 }, salles: { coque: 3, hamacs: 3, infirmerie: 2, cale: 2 }, effet: { pv: 0.07, regen: 0.006 } },
    sunny: { nom: 'Thousand Sunny', de: 'Franky', plans: 'citadelle', des: 'sunny_vu', offert: 'Franky', fait: 'Le rêve de Franky, taillé dans le bois d\'un arbre Adam. Il y a même une pelouse sur le pont.', salles: { coque: 2, canons: 2, cuisine: 2, vigie: 1, infirmerie: 2, forge: 2, cartes: 2, cale: 2, hamacs: 2, proue: 1 }, effet: { elan: 1, atk: 0.04 } },
    red_force: { nom: 'Red Force', de: 'Shanks le Roux', plans: 'col', fait: 'Un dragon rouge à la proue, des palmiers à la poupe, et toujours un tonneau d\'avance.', prix: { ecus: 1700, planches: 55 }, salles: { coque: 3, canons: 4, cuisine: 2, proue: 3, vigie: 2 }, effet: { entrave: 1, atk: 0.04 } },
    victoria_punk: { nom: 'Victoria Punk', de: 'Eustass Kid', plans: 'quilles', fait: 'Un crâne géant, des pointes et beaucoup de ferraille. Son capitaine l\'attire à lui sans amarres.', prix: { ecus: 1700, planches: 55 }, salles: { coque: 3, canons: 3, forge: 4 }, effet: { choc: 0.8, def: 0.05 }, pont: { mat: '#3f3846', toile: ['#1c1822', '#312b39', '#3c3546', '#4a4256'] } },
    oro_jackson: { nom: 'Oro Jackson', de: 'Gol D. Roger', plans: 'balise', fait: 'Construit par Tom, en bois d\'Adam, pour le seul équipage qui soit allé jusqu\'au bout de Grand Line.', prix: { ecus: 3000, planches: 80 }, salles: { coque: 4, canons: 3, cuisine: 2, vigie: 2, forge: 3, cartes: 3 }, effet: { atk: 0.06, vit: 2, xp: 0.1 }, pont: { mat: '#5e2a18', toile: ['#6e1418', '#a82428', '#ba3230', '#cc4640'] } },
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
  // --- a chaque navire son reglage ---------------------------------------------------------
  // p.navire, p.bord et p.livree sont ceux du navire que l'on mene. p.amarres garde les autres : { ici: le navire a qui ils sont, autres: { navire: reglage } }.
  // Les pieces trouvees et les couleurs payees restent a l'equipage ; les salles, les postes, les pieces montees et la peinture restent a bord.
  const ORIGINE = ['coque', 'canons', 'cuisine', 'proue', 'cale', 'hamacs'];
  /** Un navire tel qu'il sort du chantier : ses salles de depart, et personne a son poste. */
  function neuf(cle) {
    const salles = Object.entries(NAVIRES[cle].salles || {}), part = (dOrigine) => Object.fromEntries(salles.filter(([k]) => ORIGINE.includes(k) === dOrigine));
    return { navire: { ...Object.fromEntries(ORIGINE.map((k) => [k, 0])), ...part(true) }, salles: part(false), postes: {}, montees: [], couleur: 'lagon', embleme: 'aucun' };
  }
  function relever(p) { const { salles, postes, montees } = BORD.de(p), { couleur = 'lagon', embleme = 'aucun' } = p.livree || {}; return { navire: p.navire || neuf(PREMIER).navire, salles, postes, montees, couleur, embleme }; }
  const amarre = (p) => (p.amarres ? p.amarres.ici : choisi(p));
  const reglage = (p, cle) => (cle === amarre(p) ? relever(p) : (p.amarres && p.amarres.autres[cle]) || neuf(cle));
  /** La partie, vue du pont de ce navire : ses salles, ses postes, ses pieces montees et sa peinture. */
  function aBord(p, cle) {
    const { navire, salles, postes, montees, couleur, embleme } = reglage(p, cle);
    return { ...p, navire, bord: { ...BORD.de(p), salles, postes, montees }, livree: { prises: [], ...p.livree, couleur, embleme } };
  }
  /** Quand l'equipage a change de navire : l'ancien garde son reglage, le nouveau retrouve le sien, ou part neuf. */
  function accorder(p) {
    const la = choisi(p); if (!p.amarres) return { ...p, amarres: { ici: la, autres: {} } }; const { ici } = p.amarres; if (la === ici) return p;
    const { [la]: _, ...autres } = p.amarres.autres; return { ...aBord(p, la), amarres: { ici: la, autres: { ...autres, [ici]: relever(p) } } };
  }
  const mener = (p, plus) => accorder(avec(accorder(p), plus));
  /** Fait construire le navire, et le prend tout de suite. */
  function construire(p, cle) { const o = offre(p, cle); return !o || o.bloque ? p : mener({ ...p, ecus: p.ecus - o.ecus, planches: (p.planches || 0) - o.planches }, { choisi: cle, acquis: [...acquis(p), cle] }); }
  const prendre = (p, cle) => (possede(p, cle) && choisi(p) !== cle ? mener(p, { choisi: cle }) : p);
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

  /** bord et couleurs : les verifications de NAVIRE, pour les salles et pour la peinture. */
  const amarresValides = (a, bord, couleurs) => a === undefined || (!!a && typeof a === 'object' && Object.hasOwn(NAVIRES, a.ici) && !!a.autres && typeof a.autres === 'object' && !Array.isArray(a.autres)
    && Object.entries(a.autres).every(([cle, r]) => Object.hasOwn(NAVIRES, cle) && !!r && typeof r === 'object' && bord(r.navire, { salles: r.salles, postes: r.postes, montees: r.montees }) && couleurs({ couleur: r.couleur, embleme: r.embleme, prises: [] })));

  return { NAVIRES, CLES, PREMIER, plansTrouves, possede, choisi, offre, construire, prendre, neuf, aBord, accorder, recit, possibles, disponible, joindre, somme, texte, pont, ileDes, valide, amarresValides };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof BORD !== 'undefined' ? BORD : require('./bord.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'));
if (typeof module !== 'undefined') module.exports = FLOTTE;
