// Les raretes ne se marchent plus dessus : ce que gagnent, chez nous, ceux qui valaient moins que la rarete d'en dessous. Multiplie leurs PV et leur attaque, apres puissance.js.
// Ceux d'en face n'en profitent jamais dans l'aventure : ses combats sont regles sans. Au Classe et a l'entrainement, les deux camps l'ont (egal, bande). Lecture : statsAuNiveau et creerCombat, regles.js ; danger.js.
// Mesures et paliers vises : recherche/149-raretes-jumeaux-serveur.md. Personne ne baisse.
var RENFORTS = {
  // veterans
  vivi: 1.04, kureha: 1.16, koala: 1.16, squard: 1.08, gin: 1.06, inazuma: 1.06, amande: 1.13, saga: 1.18, pekoms: 1.03, hongo: 1.08,
  bonk_monster: 1.13, franky: 1.07, zeff: 1.03, yonji: 1.09, kinemon: 1.06, page_one: 1.05, diamante: 1.13,
  // elites
  uta: 1.07, vergo: 1.24, fisher_tiger: 1.17, pica: 1.15, chinjao: 1.28, judge: 1.22, saul: 1.17, cavendish: 1.24, lucci: 1.08, drake: 1.19,
  killer: 1.13, oars: 1.1, kyros: 1.21, cracker: 1.12, smoothie: 1.14, burgess: 1.31, devon: 1.15, lucky_roux: 1.14, jozu: 1.14, vista: 1.24,
  jinbe: 1.09, kid: 1.09, law: 1.16, shiryu: 1.18, shakuyaku: 1.08, crocus: 1.3, ivankov: 1.02, queen: 1.17, jack: 1.11, dorry: 1.2,
  broggy: 1.11, zoro: 1.09, marco: 1.23,
  // legendes
  vegapunk: 1.08, beckman: 1.04, shamrock: 1.05, bullet: 1.04, warcury: 1.04, ju_peter: 1.06, john: 1.08,
};
if (typeof module !== 'undefined') module.exports = RENFORTS;
