// De quoi sont faits les obstacles d'un combat (le bloc plein et l'abri bas) : du corail sous la mer, de la pierre et des chaines en prison, des gateaux chez Big Mom. Les regles ne changent pas. Modeles : js/hd/obstacles3d.js. Fonctions pures. Globale OBSTACLES.
var OBSTACLES = (function () {
  'use strict';

  const ORDINAIRE = 'caisses';
  /** Par ile. */
  const ILES = {
    ancres: 'caisses', tonneaux: 'caisses', lanterne: 'caisses', semaphore: 'caisses', baratie: 'caisses', coques: 'caisses', passe: 'caisses', carillon: 'rondins', cratere: 'jungle', treille: 'jungle', plateau: 'jungle', ambrelune: 'mangrove',
    salines: 'glace', craie: 'glace', sablier: 'gres', voliere: 'nuage', citadelle: 'marine', bastion: 'marine', veilleurs: 'ruine', brumes: 'tombes', gueule: 'prison', marmites: 'lave', forge: 'oni', golfe: 'labo', balise: 'futur',
    fonderie: 'gateau', quilles: 'wano', col: 'geant', marche: 'jouets', miroirs: 'corail', oeil: 'epave', serre: 'charpente', duel: 'roche',
  };
  /** Les lieux qui ne ressemblent pas au reste de leur ile. */
  const LIEUX = {
    'coques/foret': 'jungle', 'voliere/shandora': 'ruine', 'voliere/foret_ciel': 'jungle', 'voliere/ventre': 'ruine', 'golfe/lac': 'glace', 'golfe/cour': 'glace', 'gueule/glace': 'glace', 'gueule/brasier': 'lave', 'gueule/cramoisi': 'jungle',
    'marche/corrida': 'gres', 'miroirs/foret': 'jungle', 'fonderie/foret': 'rondins', 'balise/ferraille': 'labo', 'quilles/udon': 'charpente',
  };
  /** Sans lieu connu (le pont d'un navire, un duel libre en vue classique) : le climat. */
  const CLIMATS = { jungle: 'jungle', neige: 'glace', desert: 'gres', ruines: 'ruine', volcan: 'lave', tempete: 'epave', grotte: 'roche' };

  const de = (ile, zone, interieur) => LIEUX[`${ile}/${zone}`] || (interieur === 'grotte' ? 'roche' : ILES[ile]) || ORDINAIRE;
  /** lieu : la zone ou l'on se bat, si on la connait. */
  const famille = (lieu, climat) => (lieu && lieu.barrage) || CLIMATS[climat] || ORDINAIRE;
  const FAMILLES = [...new Set([ORDINAIRE, ...Object.values(ILES), ...Object.values(LIEUX), ...Object.values(CLIMATS)])];

  return { FAMILLES, de, famille };
})();
if (typeof module !== 'undefined') module.exports = OBSTACLES;
