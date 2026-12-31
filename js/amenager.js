// Ce qui finit un lieu : ses parois quand il est ferme (grande salle, prison, arene), et ses garnitures (js/garnitures.js), decor propre a son ile. Applique une fois, avant sa tenue et son heure. Fonctions pures. Globale AMENAGER.
var AMENAGER = (function (GARNITURES, OBSTACLES) {
  'use strict';

  const VOISINES = [[1, 0], [-1, 0], [0, 1], [0, -1]], VIDE = '~', PAROI = '^';
  /** Les lieux fermes. jusque : derniere rangee ou l'on batit, quand la mer entre par le bas ; sinon, tout autour. */
  const FERMES = {
    'gueule/ile': { jusque: 21 }, 'gueule/cramoisi': {}, 'gueule/betes': {}, 'gueule/brasier': {}, 'gueule/glace': {}, 'treille/arene': {}, 'marche/corrida': {}, 'marche/port': {}, 'miroirs/place': {}, 'miroirs/palais': {},
    'forge/fete': {}, 'forge/etage': {}, 'golfe/couloirs': {}, 'golfe/prod': {}, 'fonderie/miroir': {}, 'balise/labo': { jusque: 22 },
  };

  /** Le vide qui touche le bord du plan devient de la paroi ; un bassin au milieu reste de l'eau. pris : les cases 'x,y' ou quelque chose est pose. */
  function fermer(plan, pris = new Set(), jusque = Infinity) {
    const h = plan.length, l = plan[0].length, vues = new Set(), file = [], voir = (x, y) => { const k = x + ',' + y; if (x < 0 || y < 0 || x >= l || y >= h || vues.has(k) || plan[y][x] !== VIDE) return; vues.add(k); file.push([x, y]); };
    for (let x = 0; x < l; x++) { voir(x, 0); voir(x, h - 1); } for (let y = 0; y < h; y++) { voir(0, y); voir(l - 1, y); }
    while (file.length) { const [x, y] = file.pop(); VOISINES.forEach(([i, j]) => voir(x + i, y + j)); }
    return plan.map((ligne, y) => (y > jusque ? ligne : [...ligne].map((c, x) => (vues.has(x + ',' + y) && !pris.has(x + ',' + y) ? PAROI : c)).join('')));
  }
  const PAR_SORTE = ['amas', 'bordure', 'lampe_ile']; // ceux dont le dernier mot dit la matiere de l'ile
  /** 'modele x y l p teinte style' -> un meuble. Ce qui manque a la fin prend sa valeur ordinaire. */
  function meubler(texte) {
    const [meuble, x, y, l = 1, p = 1, teinte = 0, style] = texte.split(' '), plus = !style ? {} : PAR_SORTE.includes(meuble) ? { sorte: style } : /^-?1$/.test(style) ? { sens: Number(style) } : style.includes('/') ? { style: style.split('/')[0], sens: Number(style.split('/')[1]) } : { style };
    return { meuble, x: Number(x), y: Number(y), l: Number(l), p: Number(p), teinte: Number(teinte), garni: true, ...plus };
  }
  const garnitures = (cle) => (GARNITURES[cle] || []).map(meubler);
  const casesDe = ({ x, y, l = 1, p = 1 }) => Array.from({ length: l * p }, (_, i) => `${x + i % l},${y + Math.floor(i / l)}`);

  /** Un lieu fini. cle : 'ile/lieu'. */
  function finir(cle, z) {
    const ferme = FERMES[cle], net = (z.net || []).map(([x, y, l, p]) => ({ x, y, l, p })).flatMap(casesDe), plus = garnitures(cle).filter((m) => !casesDe(m).some((c) => net.includes(c))), [ile, zone] = cle.split('/'), barrage = OBSTACLES.de(ile, zone, z.interieur); // barrage : de quoi sont faits les obstacles quand on s'y bat
    const batir = (lieu) => { const pris = new Set([...(lieu.choses || []), ...(lieu.meubles || []), ...(lieu.batiments || [])].flatMap(casesDe)); return { ...lieu, barrage, plan: ferme ? fermer(lieu.plan, pris, ferme.jusque) : lieu.plan, meubles: [...(lieu.meubles || []), ...plus] }; };
    return { ...batir(z), ...(z.eclaircie ? { eclaircie: { ...z.eclaircie, lieu: batir(z.eclaircie.lieu) } } : {}) };
  }
  /** Toutes les zones d'une ile. */
  const poser = (ile, zones) => Object.fromEntries(Object.entries(zones).map(([zone, z]) => [zone, finir(`${ile}/${zone}`, z)]));

  return { FERMES, fermer, meubler, garnitures, poser };
})(typeof GARNITURES !== 'undefined' ? GARNITURES : require('./garnitures.js'), typeof OBSTACLES !== 'undefined' ? OBSTACLES : require('./obstacles.js'));
if (typeof module !== 'undefined') module.exports = AMENAGER;
