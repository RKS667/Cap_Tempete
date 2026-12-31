// La rive d'en face. Quand on peint une foret ou des montagnes au fond d'un lieu (js/hd/horizons3d.js), la vraie terre va jusqu'a elles : une cote boisee de l'autre cote de l'eau,
// ou des collines tout autour d'un lieu au milieu des terres. Rien ne change pour les pieds : on ne marche que sur le plan. Fonctions pures ; js/hd/sols.js les lit pour les deux rendus. Globale RIVES.
var RIVES = (function () {
  'use strict';

  const PEINTES = { foret: 'foret', aiguilles: 'roc', monts: 'roc', tables: 'roc', dunes: 'dune', collines: 'roc' }, PIED = 20; // PIED : en pixels ; une ligne de collines plus haute que ca flotte sur l'horizon, et n'a pas besoin de rive
  const COTE = { milieu: -7.4, houle: 2.6, plage: 1.2 }, TERRES = 0.35, BORD = 7; // COTE : ou finit l'eau, en rangees au nord du plan ; TERRES : pres d'un port, la part du lieu, au nord, ou les collines ferment les cotes ; BORD : cases plantees hors du plan
  const hasard = (x, k) => { const h = Math.sin(x * 127.1 + k * 311.7) * 43758.5453; return h - Math.floor(h); };
  /** Une houle lisse entre 0 et 1, le long de x. */
  const houle = (x, pas, k) => { const u = x / pas, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return hasard(i, k) * (1 - s) + hasard(i + 1, k) * s; };

  /** Ce qui est peint au pied de l'horizon : 'foret', 'roc', 'dune', ou null si la mer va jusqu'au ciel. */
  function genreDe(horizon) {
    const l = ((horizon && horizon.terre) || []).filter(([g, , o]) => PEINTES[g] && (['foret', 'aiguilles', 'monts', 'tables', 'dunes'].includes(g) || (o || {}).pied >= PIED)).map(([g]) => PEINTES[g]);
    return l.includes('foret') ? 'foret' : l[0] || null;
  }
  /** Pour chaque colonne du plan, sa premiere et sa derniere rangee de terre ; null si elle n'a que de l'eau. */
  const bouts = (plan) => Array.from({ length: plan[0].length }, (_, x) => { const l = plan.flatMap((r, y) => (r[x] === '~' ? [] : [y])); return l.length ? [l[0], l[l.length - 1]] : null; });

  /**
   * La rive d'un lieu, ou null. lieu : { plan, horizon, port : un bateau y accoste, pris : les cases 'x,y' ou quelque chose est pose, graine }.
   * Renvoie { genre, signe(x, y) : le signe de sol a mettre a la place de l'eau, ou null ; part(x, y) : combien de cette case se plante, de 0 a 1 ; nord(x, y) : est-elle derriere le lieu, loin du capitaine ? }.
   */
  function tracer({ plan, horizon, port, pris = new Set(), graine = 1 }) {
    const genre = genreDe(horizon), l = plan[0].length, h = plan.length; if (!genre || [...plan[0]].filter((c) => c !== '~').length > l / 2) return null; // la terre du lieu touche deja le tableau
    const terres = horizon.mer === false, cols = bouts(plan), dans = (x) => x >= 0 && x < l, flux = (x, y) => (dans(x) && y >= 0 && y < h ? plan[y][x] === '~' && !pris.has(x + ',' + y) : true);
    const cote = (x) => COTE.milieu + (houle(x, 6.5, graine) + houle(x, 2.7, graine + 3) * 0.5 - 0.75) * 2 * COTE.houle, ferme = (x) => h * TERRES + (houle(x, 4, graine + 5) - 0.5) * 5;
    /** De l'autre cote de l'eau : la plage, l'herbe, puis la hauteur. */
    const enFace = (x, y) => { const d = cote(x) - y; if (y >= 0 || d < 0) return null; if (genre === 'foret') return d < COTE.plage ? '.' : d < COTE.plage + 1.3 ? '"' : '^'; return genre === 'dune' ? '.' : '^'; };
    /** Au milieu des terres : tout ce qui entoure le lieu, sauf les etangs et les canaux qu'il a dedans. */
    function autour(x, y) {
      const q = dans(x) ? cols[x] : null; if (q) return y < q[0] || (!port && y > q[1]) ? '^' : null; return !port || y < ferme(x) ? '^' : null;
    }
    const lire = terres ? autour : enFace, signe = (x, y) => (flux(x, y) ? lire(x, y) : null), nord = (x, y) => !terres || y < (dans(x) && cols[x] ? cols[x][0] : h * 0.6);
    /** Les arbres du fond ne montrent que leur cime : la moitie suffit. */
    const derriere = (x, y) => y < (terres ? (dans(x) && cols[x] ? cols[x][0] : 0) : Math.floor(cote(x))) - 4;
    const part = (x, y) => { if (x < -BORD || x > l + BORD || y > h + 1) return 0; const bosquet = houle(x + y * 0.7, 3.4, graine + 9); if (!nord(x, y)) return 0.16; return genre === 'foret' ? (0.4 + bosquet * 0.45) * (derriere(x, y) ? 0.45 : 1) : genre === 'dune' ? 0.05 : 0.1 + bosquet * 0.22; };
    return { genre, terres, signe, part, nord };
  }

  return { tracer, genreDe };
})();
if (typeof module !== 'undefined') module.exports = RIVES;
