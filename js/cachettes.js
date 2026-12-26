// Les cachettes : ce qui entoure les coffres. Un enclos du plan (trait `enclos` de js/dessin.js) devient un lieu bati selon l'ile et selon ce qui en barre l'entree ;
// un coffre pose en plein air ou dans une piece recoit un petit decor a lui. Fonctions pures : les modeles sont dans js/hd/cachettes3d.js.
var CACHETTES = (function () {
  'use strict';

  /** Famille de chaque enclos : par vegetation de l'ile, puis par obstacle a l'entree. `sinon` : sans obstacle, ou pour les autres. */
  const FAMILLES = {
    futaie: { sinon: 'fourre' }, prehistoire: { sinon: 'rochers', ronces: 'fourre', grille: 'os' }, palmeraie: { sinon: 'palissade' }, ruelles: { sinon: 'depot' }, salins: { sinon: 'cristaux' }, signaux: { sinon: 'rochers' },
    automne: { sinon: 'ruine', ronces: 'fourre' }, dunes: { sinon: 'rochers', grille: 'os' }, celeste: { sinon: 'palissade', ronces: 'fourre' }, lagune: { sinon: 'palissade', ronces: 'fourre' }, shandora: { sinon: 'ruine', ronces: 'fourre' }, veille: { sinon: 'ruine', ronces: 'fourre' }, epaves: { sinon: 'carcasse' },
    scories: { sinon: 'rochers', grille: 'fortin' }, soufre: { sinon: 'rochers', grille: 'palissade' }, rempart: { sinon: 'ruine', grille: 'fortin' }, brumeux: { sinon: 'rochers', ronces: 'fourre' }, verriere: { sinon: 'ruine', ronces: 'fourre' },
    lames: { sinon: 'rochers', grille: 'palissade' }, grele: { sinon: 'cristaux', grille: 'carcasse' }, fendu: { sinon: 'rochers', ronces: 'os' }, tourmente: { sinon: 'rochers', grille: 'carcasse' },
    dormeurs: { sinon: 'depot', ronces: 'carcasse' }, miroitant: { sinon: 'cristaux', grille: 'os' }, vignoble: { sinon: 'ruine', ronces: 'fourre' }, usine: { sinon: 'fortin' }, cornes: { sinon: 'rochers', grille: 'ruine' }, suspendu: { sinon: 'depot' },
    quilles: { sinon: 'ruine', grille: 'carcasse' }, couchee: { sinon: 'rochers', grille: 'palissade' }, craie: { sinon: 'rochers', ronces: 'ruine' }, renverse: { sinon: 'ruine', grille: 'fortin' }, braise: { sinon: 'rochers', grille: 'os' }, derniere: { sinon: 'carcasse' },
    macabre: { sinon: 'ruine', ronces: 'fourre', grille: 'os' }, mangrove: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, corail: { sinon: 'carcasse', ronces: 'fourre', grille: 'depot' }, tournesol: { sinon: 'ruine', ronces: 'fourre', grille: 'depot' }, zou: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, cake: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, wano: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, udon: { sinon: 'ruine', ronces: 'fourre', grille: 'depot' }, oni: { sinon: 'ruine', ronces: 'fourre', grille: 'depot' }, givre_elb: { sinon: 'rochers', ronces: 'fourre', grille: 'os' }, jouets: { sinon: 'depot', ronces: 'fourre', grille: 'depot' }, geante: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, egg: { sinon: 'depot', ronces: 'fourre', grille: 'depot' }, ferraille: { sinon: 'depot', ronces: 'fourre', grille: 'depot' }, nuages: { sinon: 'depot', ronces: 'fourre', grille: 'depot' }, banquet: { sinon: 'ruine', ronces: 'fourre', grille: 'depot' }, homie: { sinon: 'palissade', ronces: 'fourre', grille: 'depot' }, kuja: { sinon: 'ruine', ronces: 'fourre', grille: 'depot' },
    cramoisi: { sinon: 'ruine', ronces: 'fourre', grille: 'os' }, geole: { sinon: 'ruine', grille: 'depot' }, geole_glacee: { sinon: 'cristaux', grille: 'carcasse' }, guerre: { sinon: 'cristaux', grille: 'carcasse' },
  };
  const REPLI = { sinon: 'rochers' };
  const familleDe = (semis, obstacle) => { const f = FAMILLES[semis] || REPLI; return f[obstacle] || f.sinon; };

  /** Les enclos d'une liste de traits : [{ x, y, l, h, porte }]. porte : colonne de l'ouverture, depuis la gauche. */
  const enclosDe = (traits = []) => traits.filter(([genre]) => genre === 'enclos').map(([, x, y, l, h, px]) => ({ x, y, l, h, porte: px - x }));
  const dans = ({ x, y, l, h }, o) => o.x > x && o.x < x + l - 1 && o.y > y && o.y < y + h - 1;
  /** Ce qui barre l'entree d'un enclos : 'rocher', 'ronces', 'grille', ou rien. */
  const barrage = (e, objets) => { const o = objets.find((q) => q.x === e.x + e.porte && q.y === e.y + e.h - 1); return o && o.type; };

  /** Le decor bati des enclos, une rangee par meuble : on passe devant le mur du fond et derriere celui de l'entree. creux : le milieu reste libre. voile : s'efface quand le joueur est derriere. */
  function batir(traits, semis, objets) {
    return enclosDe(traits).flatMap((e, n) => {
      const sorte = `${familleDe(semis, barrage(e, objets))}_${semis || 'commun'}`;
      return Array.from({ length: e.h }, (_, j) => ({ meuble: 'cachette', sorte, x: e.x, y: e.y + j, l: e.l, porte: e.porte, lignes: j, taille: e.h, teinte: n % 2, creux: true, ...(j ? {} : { voile: true }) }));
    });
  }

  /** Decor d'un coffre, selon la vegetation du lieu, ou selon la piece. */
  const ECRINS = {
    futaie: 'souche', prehistoire: 'souche', palmeraie: 'sable', ruelles: 'quai', salins: 'cristal', signaux: 'rocs', automne: 'souche', dunes: 'sable', celeste: 'sable', lagune: 'quai', shandora: 'souche', veille: 'rocs', epaves: 'epave', scories: 'rocs', soufre: 'rocs', rempart: 'quai', brumeux: 'souche', verriere: 'souche', lames: 'sable',
    grele: 'cristal', fendu: 'rocs', tourmente: 'epave', dormeurs: 'quai', miroitant: 'cristal', vignoble: 'souche', usine: 'quai', cornes: 'rocs', suspendu: 'quai', quilles: 'epave', couchee: 'souche', craie: 'rocs', renverse: 'rocs', braise: 'rocs', derniere: 'epave', macabre: 'rocs', mangrove: 'souche', corail: 'cristal', tournesol: 'souche', zou: 'souche', cake: 'souche', wano: 'souche', udon: 'rocs', oni: 'rocs', givre_elb: 'rocs', jouets: 'quai', geante: 'souche', egg: 'souche', ferraille: 'epave', nuages: 'cristal', banquet: 'rocs', homie: 'souche', kuja: 'souche', cramoisi: 'rocs', geole: 'rocs', geole_glacee: 'cristal', guerre: 'epave',
  };
  const ecrinDe = ({ semis, interieur }) => (interieur === 'grotte' ? 'bougies' : interieur ? 'tapis' : ECRINS[semis] || 'rocs');
  /** Les memes objets, chaque coffre avec son decor. Dans un enclos, le lieu suffit : quelques pieces d'or. Un coffre qui a deja sa `sorte` la garde. */
  function mettreEnScene(objets, lieu, traits) {
    const enclos = enclosDe(traits), commun = ecrinDe(lieu); return objets.map((o) => (o.genre !== 'coffre' || o.modele || o.sorte ? o : { ...o, sorte: enclos.some((e) => dans(e, o)) ? 'abri' : commun }));
  }

  const DEVANT = 5; // rangees sans arbre, sur la falaise, devant un coffre
  /** Dit si un arbre plante en (x, y) cacherait un des coffres. */
  function masque(objets) { const coffres = objets.filter((o) => o.genre === 'coffre'); return (x, y) => coffres.some((o) => Math.abs(o.x - x) <= 1 && y > o.y && y <= o.y + DEVANT); }

  return { FAMILLES, ECRINS, familleDe, enclosDe, batir, ecrinDe, mettreEnScene, masque };
})();
if (typeof module !== 'undefined') module.exports = CACHETTES;
