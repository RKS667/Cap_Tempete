// Le Haki eveille : un bonus pour toujours, qu'on donne a quelqu'un de l'equipage au bout du tribunal d'Enies Lobby (l'Armement) ou des epreuves de Skypiea (l'Observation, le « mantra » de l'ile). Il compte dans tous les modes, au Classe aussi.
// Un membre porte `haki` : les Hakis eveilles chez lui ; et `eclair` : les eclairs qu'il montre, s'il a choisi (page Maitrise, compagnons.js). Le dessin : foudres.js. Fonctions pures. Mesures : recherche/84-haki-eveille.md.
var HAKI_EVEILLE = (function () {
  'use strict';

  const LISTE = {
    armement: { nom: 'Éveil du Haki de l\'Armement', court: 'l\'Armement', effet: { atk: 1.12 }, lieu: 'Enies Lobby' },
    observation: { nom: 'Éveil du Haki de l\'Observation', court: 'l\'Observation', effet: { def: 1.2 }, lieu: 'Skypiea' },
  };
  /** Les eclairs qu'on peut montrer. il : les Hakis qu'il faut avoir eveilles ; rois : il faut le Haki des Rois, voir rire.js. */
  const ECLAIRS = {
    armement: { nom: 'Noirs', il: ['armement'] }, observation: { nom: 'Jaunes', il: ['observation'] }, deux: { nom: 'Noirs et jaunes', il: ['armement', 'observation'] }, rois: { nom: 'Rouges, les Rois', il: [], rois: true }, aucun: { nom: 'Aucun', il: [] },
  };
  const CLES = Object.keys(LISTE), lire = (cle) => (Object.hasOwn(LISTE, cle || '') ? LISTE[cle] : null), don = (cle) => `haki@${cle}`;
  const de = (m) => (Array.isArray(m && m.haki) ? m.haki : []), a = (m, cle) => de(m).includes(cle);
  const valide = (m) => m.haki === undefined || (Array.isArray(m.haki) && m.haki.every((c) => CLES.includes(c)) && new Set(m.haki).size === m.haki.length);
  /** Lui, avec ce Haki de plus. Ses eclairs montrent tout de suite le nouveau. */
  function eveiller({ eclair, ...m }, cle) { return a(m, cle) || !lire(cle) ? { ...m, ...(eclair ? { eclair } : {}) } : { ...m, haki: CLES.filter((c) => c === cle || a(m, c)) }; }
  /** A-t-il de quoi montrer ces eclairs-la ? rayonne : l'equipage a le Haki des Rois. */
  const peut = (m, eclair, rayonne = false) => { const x = Object.hasOwn(ECLAIRS, eclair || '') ? ECLAIRS[eclair] : null; return Boolean(x && x.il.every((c) => a(m, c)) && (!x.rois || rayonne)); };
  /** Ceux qu'il montre : ceux qu'il a choisis, sinon les siens, sinon ceux des Rois. */
  const montre = (m, rayonne = false) => (peut(m, m.eclair, rayonne) ? m.eclair : de(m).length > 1 ? 'deux' : de(m)[0] || (rayonne ? 'rois' : 'aucun'));
  /** De quoi les dessiner en combat : { eclairs }, { rois } ou rien. */
  const porter = (m, rayonne = false) => { const x = montre(m, rayonne); return x === 'aucun' ? {} : x === 'rois' ? { rois: true } : { eclairs: x }; };
  /** Change les eclairs de quelqu'un. La meme partie s'il ne peut pas les montrer. */
  const choisir = (p, id, eclair, rayonne = false) => { const m = p.equipage.find((x) => x.id === id); return m && peut(m, eclair, rayonne) ? { ...p, equipage: p.equipage.map((x) => (x.id === id ? { ...x, eclair } : x)) } : p; };

  return { LISTE, CLES, ECLAIRS, lire, don, de, a, valide, eveiller, peut, montre, porter, choisir };
})();
if (typeof module !== 'undefined') module.exports = HAKI_EVEILLE;
