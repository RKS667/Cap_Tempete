// Le clavier du telephone. Il s'ouvre sur un champ de texte, et certains telephones annoncent alors un ecran coupe en deux : le jeu deviendrait minuscule. Il garde donc sa taille.
// Se charge avant le jeu : sur la fenetre, les ecouteurs passent dans l'ordre ou ils se sont inscrits, et seul le premier peut taire un evenement aux autres.
var SAISIE = (function () {
  'use strict';

  const CHAMPS = 'input[type="search"], input[type="text"], textarea'; let l = window.innerWidth, h = window.innerHeight; // la derniere taille sans clavier
  const enCours = () => document.activeElement instanceof HTMLElement && document.activeElement.matches(CHAMPS);
  /** Le clavier cache une partie de l'ecran : on ecrit, et seule la hauteur a baisse. Un telephone qu'on tourne change aussi de largeur. */
  const couvre = () => enCours() && window.innerWidth === l && window.innerHeight < h;
  window.addEventListener('resize', (ev) => { if (ev.isTrusted && couvre()) { ev.stopImmediatePropagation(); return; } l = window.innerWidth; h = window.innerHeight; });

  return { enCours, couvre };
})();
