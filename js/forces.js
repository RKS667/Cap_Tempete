// Ce que vaut un combattant en ce moment, tous ses bonus et malus comptes : etats, liens, fruits, pouvoir, terrain, garde. Ce qui depend de sa cible (le dos, l'avantage de style, un fruit en face) n'y est pas. Fonctions pures. Globale FORCES.
var FORCES = (function (R) {
  'use strict';

  const SOCLE = 70; // la formule des degats : 70 / (70 + defense), voir regles.js
  const ECART = { x: 1.5, y: 0.6 }; // a deux cases environ, ni au contact ni de loin, et jamais pile a cote d'un des siens
  const CAMP = 'mannequin', COUP = { forme: 'cible', nature: 'aucune', puissance: 1, cout: 0, portee: 9 }, COUPS = { attaque: COUP, [CAMP]: COUP };
  /** Un adversaire sans rien de particulier, a deux cases, qui le regarde. */
  const mannequin = (u) => ({ uid: CAMP, id: u.id, camp: CAMP, style: u.style, x: u.x + ECART.x * u.sens, y: u.y + ECART.y, sens: -u.sens, pv: 0.9, pvMax: 1, atk: 1, def: 0, rang: 0, grand: false, fruit: false, traits: [], regles: [], etats: {}, arts: COUPS, faites: {}, maitrises: {}, memo: {}, dons: { dos: 0, garde: 1 }, marques: [], talents: [], techniques: [], garde: false });
  /** Le combat, avec pour seul terrain la case ou il se tient. */
  const chezLui = (e, u) => { const cle = `${u.x},${u.y}`, sol = e.terrain[cle]; return { ...e, terrain: sol ? { [cle]: sol } : {} }; };
  const produit = (notes) => notes.reduce((v, n) => v * n.facteur, 1);

  /** Ce qui multiplie les coups de a sur c, quel que soit le coup : ce qui ne vaut que pour l'attaque simple, ou que pour les techniques, n'est pas compte. */
  const toujours = (e, a, c) => ['attaque', CAMP].map((cle) => produit(R.estimer(e, a, c, cle).notes)).reduce((m, n) => (Math.abs(m - 1) <= Math.abs(n - 1) ? m : n));
  /** Ce que valent ses coups. vus : le premier echange de Mihawk depend de qui est en face. */
  const attaqueSentie = (e, u) => Math.round(u.atk * toujours(e, { ...u, arts: COUPS, maitrises: {}, memo: { ...u.memo, vus: [...(u.memo.vus || []), CAMP] } }, mannequin(u)));
  /** Sa defense telle que les coups la sentent : la garde, un abri ou un lien la font monter, une defense brisee la fait descendre. */
  const defenseSentie = (e, u) => Math.max(0, Math.round((SOCLE + u.def) / toujours(e, mannequin(u), u) - SOCLE));

  const stat = (vaut, base) => ({ vaut, base, ecart: vaut - base });
  /** { atk, def, vit, mouvement, portee }, chacune { vaut, base, ecart }. */
  function lire(e0, u) {
    const e = chezLui(e0, u);
    return { atk: stat(attaqueSentie(e, u), u.atk), def: stat(defenseSentie(e, u), u.def), vit: stat(R.vitesseDe(u), u.vit), mouvement: stat(R.mouvementDe(u), u.mouvement), portee: stat(R.porteeDe(u, 'attaque'), u.portee) };
  }
  return { lire };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = FORCES;
