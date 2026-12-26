// La hierarchie du manga : ce que valent les PV et l'attaque de chacun, a cote de ce que donne sa fiche.
// Chaque ligne est un cran de sa rarete. Les facteurs sortent de mesures (recherche/outils/puissance) : l'ordinateur fait jouer chacun jusqu'a ce qu'un cran de plus se sente en combat.
// Pour changer quelqu'un de place : recherche/27-audit-gameplay.md. Aucune regle n'est ecrite ici.
var PUISSANCE = (function () {
  'use strict';

  return {
    // recrues, du plus faible au plus fort selon le manga
    marine_recrue: 0.85, pirate_recrue: 0.85, gaimon: 0.85, genzo: 0.85, bellmere: 0.85, helmeppo: 0.85, hiriluk: 0.85, spandam: 0.95, indigo: 0.85, hogback: 0.85, pudding: 0.85,
    coby: 0.97, alvida: 0.9, pirate_tireur: 0.89, marine_sabreur: 0.98, arbalete: 0.85, momoo: 0.85, mohji: 0.85, cabaji: 1.07, pearl: 0.85, django: 0.93, miss_valentine: 0.96, iceburg: 0.85, olvia: 0.85, dadan: 0.85, koza: 0.93, ginny: 0.85, domino: 0.85, marguerite: 0.86, lulu: 0.85, blue_gilly: 0.85, rebecca: 0.85,
    hache: 0.85, kuroobi: 1.01, hatchan: 0.85, tashigi: 0.99, mr5: 0.93, chat_mer: 0.96, calmar: 0.88, foxy: 0.98, absalom: 0.93, bepo: 0.85, adio: 0.85, curiel: 0.91, caribou: 0.85, baccarat: 0.85, sadie: 0.85, brulee: 0.85, wanda: 0.87, hack: 1.1, buffalo: 0.98,
    morgan: 1.03, mr3: 0.85, wapol: 1.04, paulie: 0.92, seigneur_cote: 0.85, whitey_bay: 0.85, baby5: 1.14, lao_g: 0.97, hannyabal: 1.02,
    machvise: 1, dellinger: 1.16,
    // veterans, du plus faible au plus fort selon le manga
    shirahoshi: 0.87, sugar: 0.94, stussy: 0.92, nami: 0.85, usopp: 0.85, vivi: 0.99, kureha: 0.89, koala: 0.94, doll: 0.9, squard: 0.85, belo_betty: 0.85, violet: 0.89, chopper: 0.85,
    bellamy: 0.86, kuro: 1.35, gin: 0.91, krieg: 1.02, buggy: 0.93, hina: 0.85, mr2: 1.34, wyper: 1.13, nola: 0.88, kalifa: 0.85, inazuma: 1.35, lafitte: 0.92, van_augur: 0.9, doc_q: 1, hody: 0.9, monet: 0.85, amande: 1.2, tamago: 1.35, senor_pink: 0.86, gladius: 0.95, ripley: 1.02, saga: 0.85, perona: 0.85, ain: 1.35, rakuyo: 0.96, pekoms: 0.96, hongo: 1.07, gab_snake: 0.88, bonk_monster: 0.89, caesar: 0.9, laboon: 0.9,
    robin: 1, franky: 1.1, brook: 0.87, arlong: 1.17, zeff: 1.02, mr1: 0.98, pell: 1.35, calgara: 1.06, blueno: 0.85, bege: 1.05, apoo: 0.85, hawkins: 0.9, thatch: 1.15, oars_jr: 1.05, corazon: 1.04, bartolomeo: 1, hajrudin: 1.13, carrot: 1.35, pedro: 1.09, reiju: 1.14, niji: 1.35, yonji: 0.93, kinemon: 1.13, black_maria: 0.85, page_one: 1, kraken: 0.9, morley: 1.09, trebol: 0.9, diamante: 0.87,
    smoker: 0.85, ivankov: 0.87, revolutionnaire: 1.03, revo_tireur: 1.07, killer: 1.35, sentomaru: 0.94, izo: 0.98, kaku: 1.35, ichiji: 1.18, ulti: 1.08, whos_who: 1.35,
    // elites, du plus faible au plus fort selon le manga
    bonney: 1.1, uta: 0.88, vergo: 1.01, tesoro: 0.85, fisher_tiger: 0.98, pica: 1.04, chinjao: 1.14, judge: 0.91, vegapunk: 1.06, saul: 1.1, cavendish: 1.12,
    crocodile: 0.95, lucci: 0.85, drake: 1.05, magellan: 1.18, moria: 1.35, oars: 1.03, kyros: 1.19, cracker: 1.03, smoothie: 0.95, burgess: 1.02, lucky_roux: 1.08, yasopp: 1.24, jozu: 1.12, vista: 1.04, killingham: 0.98, sommers: 0.89,
    prince: 1.35, jinbe: 1.12, sabo: 0.98, eneru: 1.3, kid: 1.1, law: 1.2, ryuma: 1.11, shiryu: 1.35, hancock: 0.88, queen: 1.26, jack: 1.17, dorry: 1.25, broggy: 1.35, gunko: 1.23,
    zoro: 1.28, ace: 1.35, marco: 0.89, yamato: 1.25,
    luffy: 1.11,
    // legendes, du plus faible au plus fort selon le manga
    doflamingo: 0.98, kuma: 1.35, zephyr: 1.18, katakuri: 1, beckman: 1.14,
    king: 0.99, fujitora: 0.85, kizaru: 1.35, aokiji: 1.09, shamrock: 1.04, gaban: 1.05, bullet: 1.09, nusjuro: 1.01, warcury: 1.15, ju_peter: 1.26, saturn: 1.14,
    akainu: 1.35, sengoku: 1.14, garling: 1.15, shiki: 0.85, mihawk: 1.16,
    garp: 1.32, rayleigh: 1.19, dragon: 0.97, loki: 0.85,
    // souverains, du plus faible au plus fort selon le manga
    big_mom: 1.33,
    shanks: 1.09, kaido: 1.17, teach: 0.97, harald: 1.15,
    barbe_blanche: 1.23, xebec: 1.12,
    roger: 1.29, imu: 1.33,
  };
})();
if (typeof module !== 'undefined') module.exports = PUISSANCE;
