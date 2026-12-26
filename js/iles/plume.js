// Raccourcis d'ecriture pour les bourgs (js/iles/bourgs/) : une reponse, une chose a examiner, un coffre, un passage ferme, des objets a retrouver.
var PLUME = (function () {
  'use strict';

  const oui = (nom, plus = {}) => ({ nom, ...plus });
  const chose = (cle, modele, x, y, invite, plus = {}) => ({ cle, genre: 'chose', modele, x, y, invite, ...plus });
  const coffre = (cle, x, y, plus = {}) => ({ cle, genre: 'coffre', x, y, ...plus });
  /** type : rocher, ronces, grille, gouffre ou mur. Le don qui l'ouvre est dans js/aptitudes.js. */
  const barre = (cle, type, x, y, plus = {}) => ({ cle, genre: 'obstacle', type, x, y, ...plus });
  /** Quelqu'un contre qui l'on se bat si on le provoque : { cle, x, y, troupe, gagne }. Il s'en va une fois battu. */
  const adversaire = (cle, x, y, { troupe, gagne, si = [], ...plus }) => ({ cle, genre: 'pnj', x, y, troupe, gagne, ...plus, si: [...new Set([...si, '!' + gagne[0]])] });

  /**
   * Des choses semblables a retrouver un peu partout.
   * places : [{ zone, x, y, dit, si, autres }]. autres : d'autres facons de le dire, chacune avec sa condition : [{ si, dit }]. Renvoie { dans(zone) : les choses de ce lieu, scenes, faits : un par chose, dans l'ordre }.
   */
  function semer(cle, { modele, invite, titre, son = 'cristal', ...plus }, places) {
    const nom = (i) => `${cle}_${i + 1}`, tout = places.map((l, i) => ({ ...l, cle: nom(i) }));
    return {
      faits: tout.map((l) => l.cle + '_pris'),
      dans: (zone) => tout.filter((l) => l.zone === zone).map(({ x, y, cle: c, si = [], plus: p = {} }) => ({ cle: c, genre: 'chose', modele, x, y, invite, ...plus, ...p, si: ['!' + c + '_pris', ...si] })),
      scenes: Object.fromEntries(tout.map(({ cle: c, dit, autres = [] }) => [c, [...autres, { dit }].map(({ si, dit: d }) => ({ ...(si ? { si } : {}), titre, dit: [].concat(d), puis: [{ fait: c + '_pris' }, { son }] }))])),
    };
  }

  /** Une condition : au moins n de ces faits. Ecrite en listes « l'un d'eux » : dans chaque groupe assez grand pour en manquer trop, il y en a un. */
  function auMoins(n, faits) {
    const groupes = (l, k) => (k === 0 ? [[]] : l.flatMap((x, i) => groupes(l.slice(i + 1), k - 1).map((g) => [x, ...g])));
    return groupes(faits, faits.length - n + 1);
  }

  return { oui, chose, coffre, barre, adversaire, semer, auMoins };
})();
if (typeof module !== 'undefined') module.exports = PLUME;
