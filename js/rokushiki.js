// Les ameliorations d'Enies Lobby (justice.js) : les Six Pouvoirs du CP9, et ce que l'equipage a appris la-bas. Chacune est un don, « rokushiki@soru », que dons.js sait lire. Elles ne valent que le temps d'un essai. Donnees pures.
var ROKUSHIKI = (function () {
  'use strict';

  const LISTE = {
    soru: { nom: 'Soru', effet: { mouvement: 1, vit: 4 } }, tekkai: { nom: 'Tekkai', effet: { def: 1.4 } }, shigan: { nom: 'Shigan', effet: { atk: 1.12, pose: ['saigne'] } }, rankyaku: { nom: 'Rankyaku', effet: { portee: 1, eclat: 0.35 } },
    geppo: { nom: 'Geppo', effet: { mouvement: 1, vole: true } }, kamie: { nom: 'Kami-e', effet: { depart: ['esquive'], retour: ['esquive'] } }, retour: { nom: 'Retour à la vie', effet: { regen: 0.07 } }, rokuogan: { nom: 'Rokuogan', effet: { inflige: { si: 'technique', facteur: 1.3 } } },
    viande: { nom: 'Viande de gala', effet: { pv: 1.35 } }, colere: { nom: 'Poing levé', effet: { atk: 1.25 } }, croc: { nom: 'Croc du léopard', effet: { vol: 0.18 } }, epines: { nom: 'Armure cloutée', effet: { epines: 0.25 } },
    droite: { nom: 'Droite de fer', effet: { poussee: 1, choc: 1.6 } }, cola: { nom: 'Plein de cola', effet: { elan: 3, elanKo: 1 } }, vivre: { nom: '« Je veux vivre ! »', effet: { sursaut: 0.4 } }, drapeau: { nom: 'Le drapeau brûlé', effet: { aura: 1.15 } }, volonte: { nom: 'Tête dure', effet: { immunise: ['sonne', 'ralenti', 'affaibli'] } },
  };
  const CLES = Object.keys(LISTE), don = (cle) => `rokushiki@${cle}`, lire = (cle) => LISTE[cle] || null;
  return { LISTE, CLES, don, lire };
})();
if (typeof module !== 'undefined') module.exports = ROKUSHIKI;
