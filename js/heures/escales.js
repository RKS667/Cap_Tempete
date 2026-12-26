// L'heure des escales facultatives. Voir js/heures.js pour les champs. Globale HEURES_ESCALES.
var HEURES_ESCALES = (function (N) {
  'use strict';
  return {
    // La Falaise du Duel : un soleil enorme, rouge, au ras de l'eau. Deux ombres face a face.
    duel: { tout: { soleil: ['#ff8448', 3.7, [-7.6, 3.6, -3.4]], ciel: ['#b884c4', '#7c4454', 1.75], brume: ['#ec8464', 22, 62], bord: '#ffb070', eau: ['#3c1c54', '#8c3c68', '#ff8c60', '#ffe8b8'], voute: ['#241448', '#84285c', '#ec5844', '#ffb858'],
      horizon: { lueur: '#ffb048', graine: 541, astre: { x: 0.34, y: 24, r: 50, tons: ['#fff0b0', '#ff7440'], rais: 0.36, halo: 1.1, long: 340 }, loin: [['strie', ['#54205c', '#9c3460', '#e05450', '#ff9054', '#ffd080'], { haut: 150 }]], pres: [] }, image: { ombre: [1.02, 0.91, 1.08], clair: [1.12, 0.98, 0.84], couleur: 1.16, lueur: 0.62, rais: 0.44 } } },
    // L'Oeil de la Tempete : un puits de ciel clair, et tout autour un mur de nuages haut comme une montagne.
    oeil: { tout: { soleil: ['#fff4d8', 3.6, [2.6, 9.6, -3.4]], ciel: ['#b0c8fc', '#5c6c98', 1.8], brume: ['#8ca4d0', 24, 64], bord: '#ffffff', eau: ['#142c6c', '#2c60b0', '#90c4f8', '#ffffff'], voute: ['#58b0f8', '#5c98dc', '#5c80b8', '#7c94c0'],
      horizon: { lueur: '#d0dcf0', graine: 547, foudre: true, astre: { x: 0.56, y: 250, r: 0, feu: true, rais: 0, halo: 0.9, route: '#f4f8ff', reflet: 0.8 }, vers: [0.2, -0.9, 0.3], loin: [['mur', ['#2c3c6c', '#405488', '#5c74a4', '#8c9cc0', '#c4cce0', '#fcfcf8']]], pres: [] }, image: { ombre: [0.92, 0.97, 1.16], clair: [1.03, 1.02, 0.98], couleur: 1.08, lueur: 0.56, rais: 0.36 } } },
    // La Passe des Dormeurs : un port sous la lune, ou l'on marche sur la pointe des pieds.
    passe: { tout: { soleil: ['#c4d8ff', 2.8, [5.6, 7, -3.6]], ciel: ['#94ace8', '#445068', 1.95], brume: ['#3c5484', 20, 56], bord: '#ecf4ff', eau: ['#0c1c48', '#1c4078', '#7ca4dc', '#f4faff'], voute: ['#060c28', '#142c60', '#34609c', '#90b0cc'],
      horizon: { lueur: '#b0ccdc', graine: 557, etoiles: 320, astre: { x: 0.7, y: 64, r: 26, tons: ['#fcfcf4', '#d4dce8'], lune: true, rais: 0, halo: 0.6, route: '#e4f0ff', reflet: 1.2 }, loin: [['filets', ['#1c3c74', '#345c94'], { part: 0.34 }], ['basses', N.NUIT]], terre: [['iles', ['#0c1c40', '#142c54', '#24446c', '#44688c'], { h: 60, voile: 0.24 }]], pres: [] }, image: { ombre: [0.92, 0.97, 1.18], clair: [1, 1.01, 1.05], couleur: 1.1, lueur: 0.68, rais: 0.1 } } },
    // Les Dents de Craie : le blanc des falaises, le bleu dur de midi. Rien ne fait d'ombre.
    craie: { tout: { soleil: ['#fffaec', 4, [-3.6, 9.4, -3.4]], ciel: ['#b8d8ff', '#c4c8cc', 1.7], brume: ['#e4f0f8', 28, 78], bord: '#ffffff', eau: ['#0c3c94', '#1c74c8', '#70ccec', '#ffffff'], voute: ['#0c44b0', '#2c84e0', '#80c4f4', '#ecf8fc'],
      horizon: { lueur: '#ffffff', graine: 563, astre: { x: 0.38, y: 170, r: 16, tons: ['#ffffff', '#fffff0'], rais: 0.2, halo: 0.7, route: '#ffffff' }, loin: [['basses', N.ETE]], terre: [['aiguilles', ['#8cacd0', '#b4cce0', '#dce8ec', '#ffffff'], { h: 78, voile: 0.32 }]], pres: [] }, image: { ombre: [0.9, 0.98, 1.14], clair: [1.03, 1.02, 0.98], couleur: 1.1, lueur: 0.5, rais: 0.2 } } },
    // L'Ilot des Veilleurs : l'heure ou l'on allume le phare.
    veilleurs: { tout: { soleil: ['#ffac88', 3.3, [7, 4.4, -3.4]], ciel: ['#a89ce4', '#74606c', 1.8], brume: ['#b088b0', 18, 52], bord: '#ffd4b4', eau: ['#241c5c', '#4c3c8c', '#d884a0', '#fff0e0'], voute: ['#14144c', '#4c3488', '#b0649c', '#ffb48c'],
      horizon: { lueur: '#ffbc8c', graine: 569, etoiles: 140, astre: { x: 0.74, y: 8, r: 20, tons: ['#ffecc8', '#ffa07c'], rais: 0.34, halo: 0.95 }, loin: [['strie', ['#48307c', '#80488c', '#c06090', '#f48c84', '#ffc894'], { haut: 140 }], ['basses', N.VIOLETS]], terre: [['iles', ['#2c2060', '#443070', '#6c4884', '#a87494'], { h: 40, voile: 0.24 }]], pres: [] }, image: { ombre: [0.96, 0.94, 1.16], clair: [1.07, 0.99, 0.95], couleur: 1.12, lueur: 0.64, rais: 0.3 } } },
    // Les Trois Marmites : la vapeur, le laiton et la lave. Un ciel de cuivre qui sent le soufre.
    marmites: {
      tout: { soleil: ['#ffbc58', 3.5, [-6.4, 5.6, -3.2]], ciel: ['#d8b088', '#8c4c2c', 1.65], brume: ['#e0a050', 18, 50], bord: '#ffe08c', voute: ['#4c2c34', '#945034', '#e09844', '#ffdc78'],
        horizon: { mer: false, lueur: '#ffdc70', graine: 571, astre: { x: 0.28, y: 42, r: 24, tons: ['#fffcd4', '#ffd464'], rais: 0.4, halo: 1 }, loin: [['tours', ['#5c3838', '#8c5440', '#bc7c48', '#e4a858', '#fcd078', '#fff0b4']]], terre: [['aiguilles', ['#3c2428', '#64382c', '#985830', '#dc9040'], { h: 80, pied: 58, voile: 0.32 }]], pres: [] }, image: { ombre: [1.03, 0.93, 0.95], clair: [1.1, 1, 0.82], couleur: 1.12, lueur: 0.62, rais: 0.4 } },
      bord: { ciel: ['#e0c0a4', '#946050', 1.65], voute: ['#5c6494', '#a88890', '#ecb078', '#ffe49c'], brume: ['#ecc48c', 18, 50], horizon: { mer: false, graine: 577, loin: [['mer_nues', N.CUIVRE]], terre: [] } },
    },
  };
})(typeof NUES !== 'undefined' ? NUES : require('./nues.js'));
if (typeof module !== 'undefined') module.exports = HEURES_ESCALES;
