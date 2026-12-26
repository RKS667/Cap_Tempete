// Les tons des nuages, du creux a l'arete qui prend le soleil. Une famille par ciel : aucune mer n'a les nuages d'une autre. Globale NUES.
var NUES = (function () {
  'use strict';
  return {
    BLANCS: ['#7c98c4', '#9cb6d8', '#bccfe6', '#dce8f2', '#f6f8f4', '#fffdf0', '#ffffff'], ETE: ['#5c8cc8', '#7ca8dc', '#a0c6ea', '#c8e0f4', '#e8f4fa', '#ffffff', '#ffffff'],
    ORANGES: ['#8c6c94', '#b07c8c', '#d89478', '#f8b470', '#ffd088', '#ffecb8'], ROSES: ['#a090c4', '#c0a4c8', '#e0b8c4', '#f8d0c0', '#ffe8d0', '#fff6e4'], MIEL: ['#7c94c0', '#a0a8c4', '#d0c4b8', '#f4dcac', '#ffecb8', '#fff8dc'],
    CORAIL: ['#7c5c94', '#a86c94', '#d8807c', '#f8a074', '#ffc890', '#ffe8bc'], CUIVRE: ['#5c4458', '#8c5c54', '#b87c58', '#dca468', '#f4cc8c', '#ffeabc'], BRAISE: ['#2c1420', '#4c1c28', '#782c2c', '#a84430', '#d8703c', '#fcb060'],
    ACIER: ['#4c5c74', '#687c94', '#8c9cb0', '#b0bcc8', '#d0d8dc', '#ecf0ee'], PLOMB: ['#182034', '#243048', '#38445c', '#545c70', '#887c7c', '#d0a074', '#ffcc80'], PLUIE: ['#141c30', '#1e2a42', '#2c3a54', '#404e68', '#5c6880', '#8890a0'],
    NUIT: ['#141c3c', '#202c54', '#34446c', '#4c6088', '#7488ac', '#a8bcd4'], VIOLETS: ['#2c2048', '#443060', '#64487c', '#886498', '#b48cb4', '#dcbcd0'], SPECTRE: ['#1c2834', '#2c4044', '#446058', '#64846c', '#90ac84', '#c8d8a4'],
    LAIT: ['#a0b0b8', '#b8c6c8', '#d0dad4', '#e4eae0', '#f2f4e8', '#fcfcf4'], AQUA: ['#6cacb8', '#8cc8c8', '#b0dcd4', '#d4eee0', '#f0faec', '#ffffff'], VAPEUR: ['#7c9c7c', '#a0b88c', '#c4d0a0', '#e4e4b8', '#f8f4d0', '#fffce8'],
    BONBON: ['#c878a8', '#e098bc', '#f4b8cc', '#fcd4d8', '#fff0e4', '#fffaf4'], SABLE: ['#a87c68', '#c89c78', '#e4bc8c', '#f4d8a4', '#fcecc4', '#fff8e4'], CENDRE: ['#3c3840', '#585058', '#787078', '#9c9498', '#c0b8b4', '#dcd4c8'],
    CIELS: ['#8cb4e0', '#acccec', '#cce0f4', '#e4f0fa', '#fafcfc', '#ffffff', '#fff8dc'], NEON: ['#5ca4cc', '#80c4dc', '#a8dce8', '#d0f0f0', '#f0fcfa', '#ffffff'], NEIGE: ['#6c80a4', '#8ca0bc', '#acbcd0', '#ccd8e2', '#e8eef0', '#ffffff'],
  };
})();
if (typeof module !== 'undefined') module.exports = NUES;
