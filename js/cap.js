// Navigation sur la carte : mouillages, routes qui contournent les iles, position du navire a chaque instant. Fonctions pures, en % d'ecran : une mer fait plusieurs ecrans de long (hublot.js).
var CAP = (function () {
  'use strict';

  const PX = 9.5, PY = 6.56, APRES = 15; // un pour cent d'ecran, en pixels ; APRES : l'eau libre apres la derniere ile
  const COTE = { x: 72, y: 56 }, LARGE = 1.36, PAS = 2.5, RANGS = 41, TERRE = 40, COTIER = 3; // COTE : place prise par une ile et son nom, en pixels
  const VITESSE = 0.36, DUREE_MIN = 450, DUREE_MAX = 2600, ABORD = 78;

  const dist = ([ax, ay], [bx, by]) => Math.hypot((ax - bx) * PX, (ay - by) * PY);
  /** Distance d'un point au centre d'une ile : 1 sur la cote, plus au large. */
  const ecart = (ile, [x, y]) => Math.hypot((x - ile.x) * PX / COTE.x, (y - ile.y - 1.5) * PY / COTE.y);
  /** Longueur de la mer ou sont ces iles. */
  const largeur = (iles) => Math.max(100, ...iles.filter((i) => !i.mur).map((i) => i.x + APRES));
  const dedans = ([x, y], iles) => x > 5 && x < largeur(iles) - 5 && y > 7 && y < 88; // plus bas, il y a le ratelier
  const RECIF = 9, PASSE = 14; // tous les combien de % un mur barre la route, et la demi-ouverture de son passage
  /** Un mur en travers de la mer, vu comme une file d'iles a contourner. murs : [{ x, passe }]. */
  const recifs = (murs) => murs.flatMap(({ x, passe }) => Array.from({ length: 13 }, (_, k) => k * RECIF - 4).filter((y) => passe === undefined || Math.abs(y - passe) >= PASSE).map((y) => ({ id: `mur${x}_${y}`, nom: '', x, y, mur: true })));
  /** L'ecart a l'ile la plus proche, sauf une. Demande pour chaque case de la mer : pas de liste intermediaire. */
  function plusPres(iles, q, sauf) { let pres = 9; for (const i of iles) { if (i === sauf) continue; const e = ecart(i, q); if (e < pres) pres = e; } return pres; }

  const GENE = 92;
  /** Place du navire au large d'une ile : du cote le plus degage, a droite de preference, jamais sous son nom. voiles : navires deja la. */
  function mouillage(ile, iles, voiles = []) {
    const gene = (q) => (voiles.some((v) => dist(q, [v.x, v.y]) < GENE) ? 3 : 0);
    const places = [0, 180, 330, 210, 305, 235, 25, 155].map((deg, k) => { const a = deg * Math.PI / 180, q = [ile.x + Math.cos(a) * COTE.x * LARGE / PX, ile.y + 1.5 + Math.sin(a) * COTE.y * LARGE / PY]; return { q, note: (dedans(q, iles) ? 0 : -9) + Math.min(1.5, plusPres(iles, q, iles.find((i) => i.id === ile.id))) - k * 0.04 - gene(q) }; });
    return places.reduce((a, b) => (b.note > a.note ? b : a)).q;
  }
  /** Place du navire le long d'une voile a aborder. */
  function bordAbord(v, iles) {
    const places = [[-1, 0], [1, 0], [-0.8, 0.8], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]].map(([dx, dy], k) => { const q = [v.x + dx * ABORD / PX, v.y + dy * ABORD / PY]; return { q, note: (dedans(q, iles) ? 0 : -9) + Math.min(1.4, plusPres(iles, q)) - k * 0.05 }; });
    return places.reduce((a, b) => (b.note > a.note ? b : a)).q;
  }

  // --- places libres ---------------------------------------------------------------
  // Tout est en pixels : [gauche, droite, haut, bas] autour d'un point. Le bas de la carte est pris par le ratelier et la reglette.
  const LETTRE = 7.9, MARGE = 22, ILE = [94, 94, 128, 26], NAVIRE = [34, 40, 44, 12], BAS = 596, HAUT = 14, ETIQUETTE = { voile: 46, amiral: 66 }, PRES = 300, ENTRE = 104;
  const cadre = (x, y, [g, d, h, b]) => [x - g, x + d, y - h, y + b], croise = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];
  /** Ce que prend une ile sur la carte : elle, et son nom dessous. Une ile fermee n'affiche qu'un « ? ». */
  function emprise(i, ouverte) { const x = i.x * PX, y = i.y * PY, l = ouverte ? i.nom.length * LETTRE + MARGE : MARGE + 6, g = l / 2; return [cadre(x, y, ILE), ...(i.mur ? [] : [cadre(x, y, [g, g, -34, 60])])]; }
  const trouvees = new Map();
  /** Places ou un navire et son etiquette (de demi-largeur `demi`) ne cachent rien, des plus proches des iles `ports` aux plus lointaines. */
  function libres(iles, ouvertes, demi, ports = ouvertes) {
    const cle = [iles.map((i) => i.id), ouvertes, demi, ports].join('|'); if (trouvees.has(cle)) return trouvees.get(cle);
    const pris = iles.flatMap((i) => emprise(i, ouvertes.includes(i.id))), connus = iles.filter((i) => ports.includes(i.id)), pres = connus.length ? connus : iles.filter((i) => !i.mur), bons = [], fin = largeur(iles) - 6;
    for (let x = Math.max(6, Math.floor(Math.min(...pres.map((i) => i.x)) - PRES / PX)); x <= Math.min(fin, Math.max(...pres.map((i) => i.x)) + PRES / PX); x++) for (let y = 9; y <= 93; y++) {
      const loin = Math.min(...pres.map((i) => dist([x, y], [i.x, i.y]))); if (loin >= PRES) continue;
      const boites = [cadre(x * PX, y * PY, NAVIRE), cadre(x * PX, y * PY, [demi, demi, -12, 34])]; if (boites.every((b) => b[2] >= HAUT && b[3] <= BAS && !pris.some((o) => croise(b, o)))) bons.push({ q: [x, y], loin });
    }
    const l = bons.sort((a, b) => a.loin - b.loin).reduce((r, { q }) => (r.every((k) => dist(k, q) > ENTRE) ? [...r, q] : r), []); trouvees.set(cle, l); return l;
  }

  // --- routes --------------------------------------------------------------------
  const colonnes = (iles) => Math.ceil(largeur(iles) / PAS) + 1, DETOUR = 24; // DETOUR : jusqu'ou, en cases, on cherche derriere le depart et apres l'arrivee
  const centre = (k, n) => [(k % n) * PAS, Math.floor(k / n) * PAS], caseDe = ([x, y], n) => Math.max(0, Math.min(RANGS - 1, Math.round(y / PAS))) * n + Math.max(0, Math.min(n - 1, Math.round(x / PAS)));
  /** Prix d'un passage : la terre se paie tres cher, raser une cote un peu. */
  const peage = (iles, q) => { const e = plusPres(iles, q); return e < 1 ? TERRE : e < 1.25 ? COTIER : 1; };

  const tables = new Map(); // une table de prix par carte
  function prixDe(iles) { const cle = iles.map((i) => i.id).join(); if (!tables.has(cle)) { const n = colonnes(iles); tables.set(cle, Array.from({ length: RANGS * n }, (_, k) => peage(iles, centre(k, n)))); } return tables.get(cle); }
  /** Range [prix, case] dans la file, du plus cher au moins cher. */
  function ranger(file, bon) { let a = 0, b = file.length; while (a < b) { const m = (a + b) >> 1; if (file[m][0] > bon[0]) a = m + 1; else b = m; } file.splice(a, 0, bon); }
  /** Chemin le moins cher d'une case a l'autre, de proche en proche. */
  function chemin(de, vers, iles) {
    const n = colonnes(iles), prix = prixDe(iles), cout = prix.map(() => Infinity), venu = [], fait = prix.map(() => false), but = caseDe(vers, n), file = [[0, caseDe(de, n)]], bouts = [file[0][1] % n, but % n], x0 = Math.max(0, Math.min(...bouts) - DETOUR), x1 = Math.min(n - 1, Math.max(...bouts) + DETOUR); cout[file[0][1]] = 0;
    while (file.length) {
      const [, k] = file.pop(); if (k === but) break; if (fait[k]) continue; fait[k] = true;
      const cx = k % n, cy = Math.floor(k / n);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx, y = cy + dy, v = y * n + x; if ((!dx && !dy) || x < x0 || y < 0 || x > x1 || y >= RANGS || fait[v]) continue;
        const c = cout[k] + Math.hypot(dx * PX, dy * PY) * (prix[k] + prix[v]) / 2; if (c < cout[v]) { cout[v] = c; venu[v] = k; ranger(file, [c, v]); }
      }
    }
    const l = []; for (let k = but; k !== undefined; k = venu[k]) l.unshift(centre(k, n)); return l;
  }
  /** Vrai si la ligne droite passe au large de toutes les iles. */
  function degage(a, b, iles) { const n = Math.ceil(dist(a, b) / 14); return Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]).every((q) => plusPres(iles, q) >= 1); }
  /** Garde seulement les virages utiles. */
  function tendre(l, iles) { const r = [l[0]]; let i = 0; while (i < l.length - 1) { let j = l.length - 1; while (j > i + 1 && !degage(l[i], l[j], iles)) j -= 1; r.push(l[j]); i = j; } return r; }
  const VIRAGE = 46; // en pixels : au-dela, un virage coupe trop court et rase la terre
  /** Arrondit les virages, sans toucher aux bouts. */
  const arrondir = (l) => (l.length < 3 ? l : [l[0], ...l.slice(0, -1).flatMap((a, k) => { const b = l[k + 1], t = Math.min(0.25, VIRAGE / (dist(a, b) || 1)), entre = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; return [...(k ? [entre(t)] : []), ...(k < l.length - 2 ? [entre(1 - t)] : [])]; }), l[l.length - 1]]);

  /** Route de `de` a `vers`, points en % d'ecran. */
  function route(de, vers, iles) {
    if (degage(de, vers, iles)) return [de, vers];
    const l = [de, ...chemin(de, vers, iles).slice(1, -1), vers]; return arrondir(arrondir(tendre(l, iles)));
  }
  const longueur = (r) => r.slice(1).reduce((s, q, k) => s + dist(r[k], q), 0);
  /** Point de la route a la part `t` du trajet : { x, y, dx, dy }, (dx, dy) etant le cap en pixels. */
  function point(r, t) {
    if (r.length < 2) return { x: r[0][0], y: r[0][1], dx: 1, dy: 0 };
    let reste = Math.max(0, Math.min(1, t)) * longueur(r), k = 0; while (k < r.length - 2 && reste > dist(r[k], r[k + 1])) { reste -= dist(r[k], r[k + 1]); k += 1; }
    const a = r[k], b = r[k + 1], d = dist(a, b) || 1, p = Math.min(1, reste / d); return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, dx: (b[0] - a[0]) * PX / d, dy: (b[1] - a[1]) * PY / d };
  }

  // --- le navire ---------------------------------------------------------------------
  /** vogue : { route, debut, duree }. Un navire amarre n'a qu'un point. */
  const amarrer = (lieu) => ({ route: [lieu], debut: 0, duree: 0 });
  const but = (v) => v.route[v.route.length - 1];
  /** Met le cap sur `vers`, en partant de la ou est le navire a l'instant `ms`. */
  function partir(v, vers, iles, ms) {
    const ici = ou(v, ms), de = [ici.x, ici.y]; if (dist(but(v), vers) < 1) return v; if (dist(de, vers) < 1) return amarrer(vers);
    const r = route(de, vers, iles); return { route: r, debut: ms, duree: Math.max(DUREE_MIN, Math.min(DUREE_MAX, longueur(r) / VITESSE)) };
  }
  /** Ou est le navire a l'instant `ms` : { x, y, dx, dy, vogue }. Il part et arrive en douceur. */
  function ou(v, ms) {
    const t = v.duree ? Math.max(0, Math.min(1, (ms - v.debut) / v.duree)) : 1, doux = t * t * (3 - 2 * t); return { ...point(v.route, doux), vogue: t < 1 };
  }

  return { PX, PY, DUREE_MAX, ETIQUETTE, largeur, recifs, ecart, mouillage, bordAbord, libres, route, longueur, point, amarrer, partir, ou };
})();
if (typeof module !== 'undefined') module.exports = CAP;
