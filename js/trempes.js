// Ceux qui se battent seuls contre toute l'equipe : le danger a leur donner pour qu'un joueur ordinaire les batte six fois sur dix. Lu par escale.js.
// Mesure personne par personne, sur des milliers de combats simules : leurs attaques comptent bien plus que leurs chiffres. A refaire avec recherche/outils/puissance/trempes.py.
var TREMPES = (function () {
  'use strict';
  const DEFAUT = 0.42; // qui n'a pas ete mesure
  const VISE = {
    absalom: 0.49, ace: 0.35, akainu: 0.32, amande: 0.91, aokiji: 0.22, apoo: 0.38, arlong: 0.42, bege: 0.41, bellamy: 0.87, big_mom: 0.19,
    black_maria: 0.63, blue_gilly: 0.86, blueno: 0.62, bonney: 0.42, broggy: 0.33, buffalo: 0.47, buggy: 0.22, burgess: 0.53, cabaji: 0.67, caesar: 0.38,
    caribou: 0.71, cavendish: 0.98, chinjao: 0.72, cracker: 1.18, crocodile: 0.46, curiel: 0.37, dellinger: 0.91, devon: 0.85, diamante: 0.55, doflamingo: 0.78, doll: 0.77,
    domino: 0.48, dorry: 0.33, dragon: 0.11, dragonfeu: 0.17, drake: 0.52, eneru: 0.29, fujitora: 0.56, gab_snake: 0.52, gaban: 3.20, garling: 0.77, garp: 0.18,
    gin: 0.36, gladius: 0.43, gunko: 3.11, hache: 0.44, hack: 0.44, hajrudin: 0.21, hancock: 0.33, hannyabal: 0.39, harald: 0.26, hawkins: 0.27,
    hina: 0.44, hody: 0.54, hongo: 0.15, ichiji: 0.68, imu: 1.29, ivankov: 0.15, jack: 0.42, jozu: 0.44, ju_peter: 0.21, judge: 0.61,
    kaido: 0.61, kaku: 0.54, kalifa: 0.47, katakuri: 1.38, kid: 0.55, killer: 0.78, killingham: 0.74, king: 0.92, kizaru: 0.41, krieg: 0.32,
    kuma: 0.25, kuro: 0.51, kuroobi: 0.51, lao_g: 0.46, law: 0.94, lucci: 0.22, lucky_roux: 0.51, machvise: 0.84, magellan: 0.30, marco: 0.34,
    marine_sabreur: 1.41, mihawk: 0.23, miss_valentine: 0.44, monet: 0.61, morgan: 0.33, moria: 0.40, mr1: 0.40, mr2: 0.38, mr5: 0.34, niji: 1.48,
    nola: 3.20, nusjuro: 3.20, oars: 0.21, oars_jr: 0.35, page_one: 0.83, pearl: 0.40, perona: 0.40, pica: 0.30, queen: 0.22, rakuyo: 0.67,
    rayleigh: 0.48, revolutionnaire: 0.25, ripley: 2.65, ryuma: 0.54, sadie: 0.50, saturn: 0.26, sengoku: 0.50, senor_pink: 0.75, sentomaru: 1.10, shakuyaku: 0.45, shamrock: 3.00,
    shanks: 1.45, smoker: 0.31, smoothie: 0.52, sommers: 2.21, spandam: 0.65, sugar: 0.57, tashigi: 0.56, teach: 0.11, trebol: 0.19, ulti: 0.76,
    usopp: 0.40, van_augur: 0.37, vergo: 0.83, vista: 0.57, wapol: 0.91, warcury: 0.28, whos_who: 0.84, wyper: 0.52, yasopp: 0.36,
  };
  return { DEFAUT, VISE, de: (id) => VISE[id] || DEFAUT };
})();
if (typeof module !== 'undefined') module.exports = TREMPES;
