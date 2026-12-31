// La hierarchie du manga : ce que valent les PV et l'attaque de chacun, a cote de ce que donne sa fiche.
// Chaque ligne est un cran de sa rarete. Les facteurs sortent de mesures (recherche/outils/puissance) : l'ordinateur fait jouer chacun jusqu'a ce qu'un cran de plus se sente en combat.
// Pour changer quelqu'un de place : recherche/27-audit-gameplay.md. Aucune regle n'est ecrite ici.
var PUISSANCE = (function () {
  'use strict';

  return {
    // recrues, du plus faible au plus fort selon le manga
    marine_recrue: 0.81, pirate_recrue: 0.81, gaimon: 0.85, genzo: 0.77, bellmere: 0.75, helmeppo: 0.75, hiriluk: 0.75, spandam: 0.98, indigo: 0.85, hogback: 0.75, pudding: 0.75,
    coby: 1.11, alvida: 0.81, pirate_tireur: 0.84, marine_sabreur: 0.89, arbalete: 0.86, momoo: 1.28, mohji: 0.8, cabaji: 0.79, pearl: 0.86, django: 0.88, miss_valentine: 1.26, iceburg: 0.8, olvia: 0.75, dadan: 0.79, koza: 0.84, ginny: 0.75, domino: 0.76, marguerite: 0.85, lulu: 0.86, blue_gilly: 0.93, rebecca: 1.03,
    hache: 0.83, kuroobi: 1, hatchan: 0.75, tashigi: 0.89, mr5: 1.13, chat_mer: 1.16, calmar: 1.11, foxy: 0.86, absalom: 0.78, bepo: 1.15, adio: 0.87, curiel: 1.01, caribou: 0.75, baccarat: 0.83, sadie: 0.88, brulee: 0.78, wanda: 1, hack: 0.97, buffalo: 1.01,
    morgan: 1.05, mr3: 0.75, wapol: 1.01, paulie: 0.89, seigneur_cote: 1.33, whitey_bay: 0.76, baby5: 1.23, lao_g: 0.82, hannyabal: 0.76,
    machvise: 1.2, dellinger: 1.26,
    // veterans, du plus faible au plus fort selon le manga
    shirahoshi: 0.83, sugar: 0.78, stussy: 0.85, nami: 0.75, usopp: 0.79, vivi: 1.04, kureha: 0.79, koala: 1, doll: 1, squard: 0.75, belo_betty: 0.99, violet: 1.15, chopper: 0.76,
    bellamy: 1.11, kuro: 1.16, gin: 0.75, krieg: 1.12, buggy: 1.02, hina: 0.75, mr2: 1.18, wyper: 1.13, nola: 1.26, kalifa: 0.89, inazuma: 1.19, lafitte: 0.95, van_augur: 1.07, doc_q: 0.93, hody: 0.94, monet: 0.75, amande: 1.09, tamago: 0.89, senor_pink: 0.83, gladius: 1.15, ripley: 1.13, saga: 0.84, perona: 0.89, ain: 1.17, rakuyo: 1.11, pekoms: 1.02, hongo: 0.92, gab_snake: 1.08, bonk_monster: 0.98, caesar: 0.84, laboon: 1.19,
    robin: 0.98, franky: 1.23, brook: 0.79, arlong: 1.14, zeff: 0.93, mr1: 1.02, pell: 1.41, calgara: 1.01, blueno: 1.11, bege: 1.11, apoo: 0.88, thatch: 1.24, oars_jr: 0.88, corazon: 1.08, bartolomeo: 1.04, hajrudin: 1.29, carrot: 1.45, pedro: 0.92, reiju: 1.39, niji: 1.45, yonji: 1.05, kinemon: 1.24, black_maria: 0.82, page_one: 1.2, kraken: 0.89, morley: 1.19, trebol: 1, diamante: 0.98,
    smoker: 0.94, revolutionnaire: 0.95, momonosuke: 1.06, killer: 1.45, sentomaru: 1.04, izo: 1.16, kaku: 1.31, ichiji: 1.34, ulti: 1.2, whos_who: 1.45,
    // elites, du plus faible au plus fort selon le manga
    hawkins: 0.85, bonney: 1.24, uta: 0.79, vergo: 1.02, dragonfeu: 1, tesoro: 0.75, fisher_tiger: 1.09, pica: 1.23, chinjao: 1.09, judge: 1.01, saul: 1.03, cavendish: 1.18,
    crocodile: 1.07, lucci: 1.05, drake: 1.08, magellan: 1.38, moria: 1.45, oars: 1.03, kyros: 1.14, cracker: 1.19, smoothie: 0.95, burgess: 1.06, devon: 0.96, lucky_roux: 1.01, yasopp: 1.1, jozu: 1.31, vista: 1.11, killingham: 1.03, sommers: 1.03,
    prince: 1.45, jinbe: 1.18, sabo: 1, eneru: 1.42, kid: 1.25, law: 1.26, ryuma: 1.3, shiryu: 1.45, shakuyaku: 1.2, crocus: 1.1, ivankov: 1.06, revo_tireur: 1.29, hancock: 0.79, queen: 1.14, jack: 1.15, dorry: 1.19, broggy: 1.45,
    zoro: 1.1, ace: 1.27, marco: 0.82,
    luffy: 1.13,
    // legendes, du plus faible au plus fort selon le manga
    doflamingo: 0.95, vegapunk: 0.9, kuma: 1.02, zephyr: 1.25, katakuri: 0.97, beckman: 1.04,
    king: 1.21, fujitora: 0.92, kizaru: 1.31, aokiji: 1.1, yamato: 1.2, shamrock: 0.92, gunko: 0.76, gaban: 1.3, bullet: 1.1, nusjuro: 1.38, warcury: 1.3, ju_peter: 1.08, saturn: 1.13,
    akainu: 1.45, sengoku: 1.3, garling: 1.26, shiki: 1.1, john: 0.9, mihawk: 1.26,
    rayleigh: 1.09, dragon: 0.99, loki: 1,
    // souverains, du plus faible au plus fort selon le manga
    big_mom: 0.89,
    shanks: 1.33, garp: 1.2, kaido: 1.1, oden: 1.19, teach: 0.96, harald: 1.07,
    barbe_blanche: 1.08, xebec: 1.03,
    roger: 1.24, imu: 1.18, joyboy: 1.208,
  };
})();
if (typeof module !== 'undefined') module.exports = PUISSANCE;
