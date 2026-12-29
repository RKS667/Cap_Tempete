// Marche libre sur un plan de cases : glisser le long des murs, couper les virages, suivre le chef. Calculs purs.
// La case (x, y) va de x - 0,5 a x + 0,5. passe(a, b) : peut-on aller de la case a a sa voisine b ?
var MARCHE = (function () {
  'use strict';

  const RAYON = 0.3, PAS_MAX = 0.2, VUE = 7; // en cases : demi-largeur du corps, plus long trajet calcule d'un coup, points du chemin regardes d'avance
  const ECART_TRACE = 0.08, ECART_DROIT = 0.03;
  const caseDe = ({ x, y }) => ({ x: Math.round(x), y: Math.round(y) });

  /** Avance de d sur un axe (k : 'x' ou 'y'), sans entrer dans une case fermee. Au coin d'un mur, se recentre pour passer. */
  function avancer(pos, d, k, passe) {
    const sens = Math.sign(d); if (!sens) return pos; const l = k === 'x' ? 'y' : 'x', c = caseDe(pos), bord = c[k] + sens * (0.5 - RAYON), but = pos[k] + d;
    if ((but - bord) * sens <= 0) return { ...pos, [k]: but };
    const devant = { ...c, [k]: c[k] + sens }, auBord = (pos[k] - bord) * sens > 0 ? pos[k] : bord; if (!passe(c, devant)) return { ...pos, [k]: auBord };
    const ecart = pos[l] - c[l], cote = Math.sign(ecart), deborde = Math.abs(ecart) + RAYON - 0.5; if (deborde <= 1e-9 || passe(devant, { ...devant, [l]: c[l] + cote })) return { ...pos, [k]: but };
    return { [k]: auBord, [l]: pos[l] - cote * Math.min(Math.abs(d), deborde) };
  }

  /** Deplace pos de (dx, dy) en glissant le long des obstacles. */
  function glisser(pos, dx, dy, passe) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / PAS_MAX)); let p = pos;
    for (let i = 0; i < n; i++) p = avancer(avancer(p, dx / n, 'x', passe), dy / n, 'y', passe); return p;
  }

  /** Vrai si le corps passe tout droit de a a b. */
  function droite(a, b, passe) {
    const long = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(long / PAS_MAX); let p = a;
    for (let i = 1; i <= n; i++) { const q = { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }; p = glisser(p, q.x - p.x, q.y - p.y, passe); if (Math.hypot(p.x - q.x, p.y - q.y) > ECART_DROIT) return false; }
    return true;
  }

  /** Suit les points de file sur une distance donnee, en allant droit vers le plus lointain qu'on peut rejoindre. Renvoie { pos, file }. */
  function cheminer(pos, file, trajet, passe) {
    let p = pos, reste = file, d = trajet;
    while (reste.length && d > 1e-9) {
      let k = 0; while (k + 1 < Math.min(reste.length, VUE) && droite(p, reste[k + 1], passe)) k += 1;
      const but = reste[k], loin = Math.hypot(but.x - p.x, but.y - p.y); if (loin <= d) { p = { x: but.x, y: but.y }; reste = reste.slice(k + 1); d -= loin; continue; }
      p = { x: p.x + (but.x - p.x) / loin * d, y: p.y + (but.y - p.y) / loin * d }; reste = reste.slice(k); d = 0;
    }
    return { pos: p, file: reste };
  }

  // --- a la file ------------------------------------------------------------------
  /** Ajoute pos a la trace, du plus recent au plus ancien. long : distance a garder. */
  function marquer(trace, pos, long) {
    const [dernier] = trace; if (dernier && Math.hypot(pos.x - dernier.x, pos.y - dernier.y) < ECART_TRACE) return trace;
    return [{ x: pos.x, y: pos.y }, ...trace.slice(0, Math.ceil(long / ECART_TRACE))];
  }
  /** Point de la trace situe a `recul` derriere sa tete, avec le sens de la marche (dx). */
  function derriere(trace, recul) {
    let d = recul;
    for (let i = 0; i + 1 < trace.length; i++) { const a = trace[i], b = trace[i + 1], long = Math.hypot(a.x - b.x, a.y - b.y); if (long >= d) { const t = long ? d / long : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: a.x - b.x }; } d -= long; }
    const fin = trace[trace.length - 1]; return { x: fin.x, y: fin.y, dx: 0 };
  }

  // Jusqu'ou, de cote, on peut pousser une porte : celle d'une maison, un peu plus que son battant ; une arche ou un portail (modele), toute son ouverture, piliers compris. seuil : il faut s'etre avance d'autant dans la case d'en bas ; dessous : deja sous l'arche, a cote du battant.
  const PORTES = { maison: 0.65, arche: 1.1, seuil: 0.12, dessous: 0.1 };
  /** La porte que l'on pousse en montant depuis `ici`, la plus proche de cote, ou null. passe(a, b) : va-t-on d'une case a sa voisine ? */
  function porteDevant(portes, ici, passe) {
    const c = caseDe(ici), devant = portes.filter((o) => {
      const ecart = Math.abs(ici.x - o.x), arche = Boolean(o.modele), bas = o.y + 1; if (ecart > (arche ? PORTES.arche : PORTES.maison)) return false;
      const pousse = c.y === bas ? ici.y < bas - PORTES.seuil : arche && c.y === o.y && c.x !== o.x && ici.y > o.y - PORTES.dessous;
      return pousse && (c.x === o.x || passe({ x: c.x, y: bas }, { x: o.x, y: bas }));
    });
    return devant.reduce((a, o) => (a && Math.abs(ici.x - a.x) <= Math.abs(ici.x - o.x) ? a : o), null);
  }

  return { RAYON, PORTES, caseDe, glisser, droite, cheminer, marquer, derriere, porteDevant };
})();
if (typeof module !== 'undefined') module.exports = MARCHE;
