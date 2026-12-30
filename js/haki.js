// Ce que vaut un coup selon le moment ou l'on appuie, et le Haki du Nouveau Monde. Fonctions pures ; partie.js dit ou il souffle (hakiDe), combat.js s'en sert.
// Dans l'histoire, passe Red Line, tous ceux qui comptent maitrisent le Haki : un coup mal assene glisse sur l'Armement, et l'Observation trouve toute garde mal placee. Ici : plus il souffle, plus la precision compte, et plus un equipage laisse a lui-meme se fait balayer.
var HAKI = (function () {
  'use strict';

  /** Ce qui multiplie les degats donnes, puis recus. libre : le joueur a coupe l'anneau dans les reglages, il joue mais ne vise pas. */
  const PRECISION = { attaque: { parfait: 1.3, bon: 1.12, libre: 1, rate: 1 }, defense: { parfait: 0.5, bon: 0.78, libre: 1, rate: 1 } };
  const PLEIN = { attaque: { parfait: 1.3, bon: 1.08, libre: 1, rate: 0.65 }, defense: { parfait: 0.5, bon: 0.82, libre: 1, rate: 1.35 } }; // les memes, quand il souffle a plein
  /** Ce que l'Auto y perd en plus, a plein Haki : personne ne commande, ses coups valent a peine mieux que des coups rates. Par difficulte : en Brise les adversaires sont si faibles qu'il faut serrer davantage. */
  const SEULS = { brise: { attaque: 0.24, defense: 2.5 }, houle: { attaque: 0.65, defense: 1.35 }, tempete: { attaque: 0.69, defense: 1.28 } };
  /** Ce que vaut un geste en Auto, partout : l'equipage connait son metier. Mieux qu'un coup rate, moins bien qu'un coup bien vise. */
  const AUTO = { attaque: 1.08, defense: 0.91 };
  const PART = { brise: 0.5, houle: 1, tempete: 1 }; // ce qu'une difficulte en garde pour qui joue lui-meme
  const TIENT = 4, LACHE = 12; // en niveaux d'avance sur ceux qu'on attend sur l'ile : jusque-la il souffle a plein ; a partir de la, plus du tout

  /** Sa force, de 0 a 1. avance : niveau de l'equipage, moins celui auquel l'histoire arrive sur cette ile. */
  const force = (avance) => Math.max(0, Math.min(1, (LACHE - avance) / (LACHE - TIENT)));
  const meler = (a, b, h) => a + (b - a) * h, de = (table, difficulte) => table[difficulte] ?? table.houle;
  /** Ce que vaut un geste ('attaque' ou 'defense') : note de l'anneau, force du Haki, difficulte. */
  const justesse = (geste, note, h = 0, difficulte = 'houle') => meler(PRECISION[geste][note], PLEIN[geste][note], h * de(PART, difficulte));
  /** Le meme en Auto. ordres : ce que perd deja l'equipage face a un chef (SANS_ORDRES, regles.js), ou rien. */
  const enAuto = (geste, ordres, h = 0, difficulte = 'houle') => AUTO[geste] * (ordres ? ordres[geste] : 1) * meler(1, de(SEULS, difficulte)[geste], h);

  /** L'Auto n'y perd que face a un boss, a la troisieme etoile d'une revanche, qui vaut un boss, et dans un donjon. Contre une bande ou aux autres revanches, meme au Nouveau Monde, il se bat a plein. */
  const auto = (geste, { boss, troisieme, donjon, haki = 0 }, ordres, difficulte = 'houle') => { const dur = boss || troisieme || donjon; return enAuto(geste, dur ? ordres : null, dur ? haki : 0, difficulte); };

  /** Ce qu'on en dit sur la carte, ou rien la ou il ne souffle jamais. */
  const dire = (h) => (h >= 1 ? 'Ici, tout le monde maîtrise le Haki. Contre un boss, l\'Auto n\'y suffit pas.' : h > 0 ? 'Ton avance fait plier leur Haki, mais pas assez pour l\'Auto contre un boss.' : 'Ta grosse avance de niveau fait taire leur Haki.');

  return { dire, PRECISION, PLEIN, SEULS, AUTO, PART, TIENT, LACHE, force, justesse, enAuto, auto };
})();
if (typeof module !== 'undefined') module.exports = HAKI;
