// La place d'un combat dans un lieu ou l'on marche : ou poser les huit colonnes et quatre lignes de l'arene, et ce qu'il faut degager autour. Fonctions pures.
var PLACETTES = (function () {
  'use strict';

  const L = 8, H = 4, RAYON = 9, DEVANT = 5, RAS = 3; // RAYON : jusqu'ou chercher autour de l'adversaire ; DEVANT, RAS : rangees, devant l'arene, ou rien de haut, puis rien du tout, ne cache le combat
  const SOLS = '.,":;_*', EAU = '~', MONTE = '/<>', PERCHES = 'Tm%', LARGEUR = 3; // LARGEUR : de combien le devant deborde de chaque cote
  const SA_PLACE = { x: 5.5, y: 1.5 }; // ou se tient l'adversaire dans l'arene
  const PRIX = { bati: 9, eau: 5, dur: 3, marche: 3, meuble: 1.4, objet: 1.6, cache: 1.2, loin: 0.45 };

  const signe = (lue, x, y) => (lue.plan[y] || '')[x] || EAU, niveau = (lue, x, y) => (lue.relief ? Number((lue.relief[y] || '')[x] || 0) : 0);
  const cases = ({ x, y, l = 1, p = 1 }) => Array.from({ length: l * p }, (_, i) => ({ x: x + i % l, y: y + Math.floor(i / l) }));
  const dans = (r, x, y) => x >= r.x && x < r.x + r.l && y >= r.y && y < r.y + r.p;
  const touche = (r, o) => cases(o).some((c) => dans(r, c.x, c.y));
  const rect = ({ x, y }) => ({ x, y, l: L, p: H }), front = ({ x, y }, p) => ({ x: x - LARGEUR, y: y + H, l: L + LARGEUR * 2, p });
  /** Ce qui revient le plus souvent dans une liste, ou le repli si elle est vide. */
  function courant(liste, repli) { const n = new Map(); liste.forEach((v) => n.set(v, (n.get(v) || 0) + 1)); return n.size ? [...n].sort((a, b) => b[1] - a[1])[0][0] : repli; }

  /** Ce que coute une place : moins on casse le decor, mieux c'est, et l'adversaire reste pres de chez lui. */
  function cout(lue, place, but) {
    const r = rect(place), l = cases(r), h = courant(l.filter((c) => signe(lue, c.x, c.y) !== EAU).map((c) => niveau(lue, c.x, c.y)), 0); let n = 0;
    l.forEach(({ x, y }) => { const c = signe(lue, x, y); n += c === EAU ? PRIX.eau : SOLS.includes(c) ? 0 : /[A-Za-z0-9]/.test(c) && !PERCHES.includes(c) ? 0 : MONTE.includes(c) ? PRIX.marche : PRIX.dur; if (c !== EAU && niveau(lue, x, y) !== h) n += PRIX.marche; });
    lue.batiments.forEach((b) => { if (touche(r, b)) n += PRIX.bati * 2; if (touche(front(place, DEVANT), b)) n += PRIX.bati; });
    lue.meubles.forEach((m) => { if (touche(r, m)) n += PRIX.meuble; }); lue.objets.forEach((o) => { if (!['gardien', 'pnj', 'repere', 'bande', 'rencontre', 'passage'].includes(o.genre) && touche(r, o)) n += PRIX.objet; });
    cases(front(place, DEVANT)).forEach(({ x, y }) => { if (PERCHES.includes(signe(lue, x, y))) n += PRIX.cache; if (niveau(lue, x, y) > h) n += PRIX.cache; });
    return n + PRIX.loin * Math.hypot(place.x + SA_PLACE.x - but.x, place.y + SA_PLACE.y - but.y);
  }
  /** La meilleure place autour de `but` : { x, y }, sa case en haut a gauche. null si le lieu est trop petit pour un combat. */
  function choisir(lue, but) {
    let mieux = null, prix = Infinity;
    for (let y = Math.max(0, but.y - RAYON); y <= Math.min(lue.h - H, but.y + RAYON); y++) for (let x = Math.max(0, but.x - RAYON - 3); x <= Math.min(lue.l - L, but.x + RAYON); x++) { const n = cout(lue, { x, y }, but); if (n < prix) { prix = n; mieux = { x, y }; } }
    return mieux;
  }

  /**
   * Le lieu, une fois la place degagee : son sol est plat, sans decor, et rien ne se dresse devant. trous : ['x,y'], les cases de l'arene ou il y a de l'eau.
   * Renvoie { lue, garde(o) } : le plan retouche, et si un objet du lieu reste en vue.
   */
  function degager(lue, place, trous = []) {
    const r = rect(place), l = cases(r), sols = l.map((c) => signe(lue, c.x, c.y)).filter((c) => SOLS.includes(c)).map((c) => (c === ',' ? '.' : c === ';' ? '"' : c)), sol = courant(sols, '_'), hauteur = courant(l.filter((c) => signe(lue, c.x, c.y) !== EAU).map((c) => niveau(lue, c.x, c.y)), 0);
    const vides = new Set(trous.map((c) => { const [x, y] = c.split(',').map(Number); return `${x + place.x},${y + place.y}`; })), devant = front(place, DEVANT), ras = front(place, RAS);
    const base = lue.plan.map((ligne, y) => [...ligne].map((c, x) => (dans(r, x, y) ? (vides.has(`${x},${y}`) ? EAU : SOLS.includes(c) && c !== '*' ? c : sol) : dans(devant, x, y) && PERCHES.includes(c) ? sol : c)));
    const mouillee = (x, y) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => ((base[y + j] || [])[x + i] || EAU) === EAU)); // du sable au bord de l'eau descend en pente : dans l'arene, on le tasse pour garder les pieds au sol
    const plan = base.map((ligne, y) => ligne.map((c, x) => (dans(r, x, y) && '.,'.includes(c) && mouillee(x, y) ? ':' : c)).join(''));
    const relief = lue.relief ? lue.relief.map((ligne, y) => [...ligne].map((c, x) => (dans(r, x, y) ? String(hauteur) : c)).join('')) : null;
    const garde = (o) => !touche(r, o) && !touche(ras, o) && !(o.modele && (o.p || 1) > 1 && touche(devant, o));
    const meubles = lue.meubles.filter((m) => garde(m) && !(m.meuble === 'arbre' && touche(devant, m))), batiments = lue.batiments.filter((b) => !touche(r, b) && !touche(devant, b)), objets = lue.objets.filter(garde);
    return { lue: { ...lue, plan, relief, meubles, batiments, objets }, garde };
  }

  return { L, H, choisir, degager, signe };
})();
if (typeof module !== 'undefined') module.exports = PLACETTES;
