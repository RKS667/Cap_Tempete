// Les trois etoiles d'une revanche. L'histoire finie, chaque ile gagnee se reprend trois fois, de plus en plus dure et de mieux en mieux payee ; ensuite on la refait autant qu'on veut, au niveau de la troisieme, pour moins. Nombres et calculs purs, lus par partie.js et escale.js.
var ETOILES = (function () {
  'use strict';

  const TOTAL = 3;
  // Un par etoile. hausse : niveaux de plus que l'equipe ; plafond : jamais au-dessus. danger : ce qui multiplie celui d'une revanche ordinaire, voir REVANCHES, escale.js. ecus : la part de ce que vaut une ile de ce niveau. Jamais de pieces d'evolution : le joueur les veut hors des revanches. Mesures : recherche/74-revanches-etoiles.md.
  const RANGS = [
    { hausse: 0, plafond: 64, danger: 1, ecus: 0.6, offertes: 0 },
    { hausse: 3, plafond: 67, danger: 1.1, ecus: 0.85, offertes: 0 },
    { hausse: 6, plafond: 70, danger: 1.22, ecus: 1.2, offertes: 1 },
  ];
  const REFAITE = { ecus: 0.35, offertes: 0 }; // les trois etoiles prises : toujours moins qu'en montant, meme que la premiere
  // A ce niveau, un combat dure une dizaine de manches : les objectifs qui les comptent s'allongent, sinon Thriller Bark serait impossible et Loguetown donne. Un nombre de manches en plus, par etoile.
  const MANCHES = { chrono: [6, 6, 6], tenir: [5, 6, 7] };
  // Le danger que mesure danger.js ignore l'objectif, les soins et le nombre : a danger egal, Thriller Bark (quatre, dont Hogback qui soigne) ne se gagnait jamais, et Arlong Park toujours. Ce qui ramene chaque ile a deux victoires sur trois a la premiere etoile, mesure avec quatre equipes de fin de jeu.
  const JUSTE = { ancres: 1.28, carillon: 0.83, lanterne: 2.2, salines: 1.21, ambrelune: 1.54, sablier: 1.89, voliere: 1.42, forge: 1.01, bastion: 1.53, brumes: 0.54, duel: 0.99, golfe: 1.71, cratere: 1.56, oeil: 1.24, tonneaux: 1.63, semaphore: 2, coques: 1.31, marmites: 1.75, serre: 1.99, citadelle: 1.23, passe: 0.94, miroirs: 1.53, treille: 1.74, fonderie: 1.07, col: 1.05, marche: 1.21, quilles: 1.4, plateau: 1.3, craie: 1.19, gueule: 1.52, balise: 1.36, veilleurs: 1.4, baratie: 2.07 };
  const USURE = { part: 0.08, max: 5 }; // ce que l'adversaire perd chaque fois qu'il faiblit, voir PATIENCE, partie.js

  /** Combien d'etoiles deja prises sur cette ile, de 0 a TOTAL. */
  const prises = (p, idIle) => Math.min(TOTAL, (p.etoiles || {})[idIle] || 0);
  const juste = (idIle) => JUSTE[idIle] || 1;
  const niveau = (moyen, rang) => Math.min(RANGS[rang].plafond, moyen + RANGS[rang].hausse);
  /** Celle qui se joue maintenant : { prises, rang, refaite, danger, ecus, offertes }. */
  function enJeu(p, idIle) { const n = prises(p, idIle), rang = Math.min(n, TOTAL - 1), refaite = n >= TOTAL; return { ...RANGS[rang], ...(refaite ? REFAITE : {}), danger: RANGS[rang].danger * juste(idIle), prises: n, rang, refaite }; }
  /** L'objectif de l'ile, « tenir:5 », a la mesure de cette etoile. */
  function but(b, rang) { const [genre, n] = (b || '').split(':'), plus = MANCHES[genre]; return plus ? `${genre}:${Number(n) + plus[rang]}` : b; }
  /** La partie, une etoile de plus sur cette ile. */
  const prendre = (p, idIle) => ({ ...p.etoiles, [idIle]: Math.min(TOTAL, prises(p, idIle) + 1) });
  /** Toutes celles d'une partie. */
  const compter = (p) => Object.keys(p.etoiles || {}).reduce((s, id) => s + prises(p, id), 0);
  /** Ce qu'il lui reste de forces, apres avoir faibli `crans` fois. */
  const usure = (crans) => 1 - USURE.part * Math.min(USURE.max, crans);
  const valide = (n) => Number.isInteger(n) && n >= 0 && n <= TOTAL;
  /** « 1re étoile », « 2e étoile ». */
  const nom = (rang) => `${rang ? `${rang + 1}e` : '1re'} étoile`;

  return { TOTAL, RANGS, MANCHES, JUSTE, REFAITE, USURE, juste, but, prises, niveau, enJeu, prendre, compter, usure, valide, nom };
})();
if (typeof module !== 'undefined') module.exports = ETOILES;
