// Les auras vendues dans les grandes villes (boutiques.js) : ce qui tourne autour de celui qui la porte. Neuf dessins faits ici, point par point ; chacun a sa signature (un tourbillon, une fontaine, une bulle geante, un tournesol...), ce qui vole, et son sol.
// Memes mesures que l'aura d'Ombre (aura_ombre.js), qui les range en planches et les montre dans les deux rendus. Tout boucle : l'image 0 suit la derniere. Rien ici ne change un combat.
var AURAS_VILLES = (function () {
  'use strict';

  const TOUR = Math.PI * 2, VIES = 3, MILIEU = 50, TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // VIES : ce qui vole traverse la planche en autant de boucles ; MILIEU : la hauteur du ventre
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hasard = (k, g) => { const s = Math.sin(k * 127.1 + g * 311.7) * 43758.5453; return s - Math.floor(s); };
  const tramer = (x, y, part) => part * 16 > TRAME[(y & 3) * 4 + (x & 3)];
  // Des petits dessins : un signe par point, le rang de sa couleur dans `tons` ; « . » : rien.
  const PETALE = ['..11.', '.1222', '12223', '.233.'], PETIT_PETALE = ['.12', '123', '.3.'], GRAIN = ['12', '23'], FEUILLE = ['....44', '..4454', '.4544.', '4544..', '44....'], GOUTTE = ['..1..', '..2..', '.122.', '12223', '12233', '.233.'], PERLE = ['.12.', '1223', '2233', '.33.'];
  const BULLE = ['..2222..', '.2....2.', '2.11...2', '2.1....2', '2......2', '2.....32', '.2...32.', '..2222..'], PETITE = ['.22.', '21.2', '2..2', '.22.'], POISSON = ['...333.....', '3..222222..', '33222222252', '32222122222', '33221222222', '3..222222..', '....33.....'], TETARD = ['3.222.', '332252', '3.222.'];
  const FLEUR = ['...1.1...', '..12121..', '.1223221.', '..23332..', '.1233321.', '..23332..', '.1223221.', '..12121..', '...1.1...'], BONBON = ['33.......33', '.33.222.33.', '..3211123..', '.322111223.', '..3211123..', '.33.222.33.', '33.......33'], SUCETTE = ['..2222..', '.211112.', '21222212', '21211212', '21221212', '21111212', '.222212.', '..2222..', '...44...', '...44...', '...44...'];
  const PETITE_FLEUR = ['.1.', '131', '.2.'], CERISE = ['.11.11.', '1221221', '1223221', '.23332.', '1223221', '1221221', '.11.11.'], RUNES = [['11...11', '111..11', '11.1.11', '11..111', '11...11', '11...11'], ['11...11', '.11.11.', '..111..', '..111..', '.11.11.', '11...11'], ['...1...', '.11111.', '11.1.11', '...1...', '...1...', '...1...'], ['11111..', '11..11.', '11111..', '11.11..', '11..11.', '11...11'], ['11.....', '11.11..', '1111...', '111....', '11.11..', '11..11.']];

  // --- peindre ------------------------------------------------------------------------------------------------------------
  /** La toile d'une image : poser un point, un petit dessin, ou couvrir un rectangle d'apres une fonction. o : { L, H, CX, PIEDS }. */
  function toile(px, o, tons) {
    const t = tons.map(rvb), point = (x, y, c, alpha = 255) => { const X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= o.L || Y >= o.H || !c) return; const [r, v, b] = t[c - 1], k = (Y * o.L + X) * 4; px[k] = r; px[k + 1] = v; px[k + 2] = b; px[k + 3] = alpha; };
    const tampon = (g, x, y, alpha) => { const x0 = Math.round(x - g[0].length / 2), y0 = Math.round(y - g.length / 2); g.forEach((l, j) => [...l].forEach((s, i) => { if (s !== '.') point(x0 + i, y0 + j, +s, alpha); })); };
    /** f(dx, dy) : [couleur, opacite] ou rien ; dx et dy partent du ventre. */
    const disque = (r, f, cy = o.PIEDS - MILIEU) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const q = f(dx, dy, Math.hypot(dx, dy), Math.atan2(dy, dx)); if (q) point(o.CX + dx, cy + dy, q[0], q[1]); } };
    return { ...o, point, tampon, disque };
  }
  /** Des rubans qui tournent, epais en tete, fins en queue. l : [hauteur, rayon, depart, sens, monte]. */
  function rubans(q, l, phase, devant, epais = 5) {
    l.forEach(([haut, rayon, depart, sens = 1, monte = 9]) => { for (let k = 130; k >= 0; k--) { const s = k / 130, t = TOUR * (phase + depart) * sens - s * 4.4 * sens; if ((Math.sin(t) > 0) !== devant) continue; const e = Math.max(1, Math.round(epais * (1 - s) ** 0.8 * Math.min(1, s * 14 + 0.3))), x = q.CX + Math.cos(t) * rayon, y = q.PIEDS - haut + Math.sin(t) * rayon * 0.25 - s * monte; for (let j = 0; j < e; j++) if (s < 0.7 || tramer(Math.round(x), j, (1 - s) * 3)) q.point(x, y + j - e / 2, j === 0 ? 1 : j < e - 1 ? 2 : 3); } });
  }
  /** Ce qui vole : une helice qui se referme en une boucle. a : { grilles, n, chute, orbite, droit, rayon }. */
  function voler(q, a, phase, devant) {
    const groupes = Math.max(1, Math.round(a.n / VIES));
    for (let k = 0; k < groupes; k++) for (let v = 0; v < VIES; v++) {
      const age = ((v + phase) / VIES + hasard(k, 4)) % 1, t = TOUR * (age + hasard(k, 1)), h = a.orbite ? 18 + 74 * (k + 0.5) / groupes + Math.sin(TOUR * age * 2 + k) * 5 : (a.chute ? 1 - age : age) * 106, rayon = (a.rayon || 30) + 14 * hasard(k, 2);
      if ((Math.sin(t) > 0) !== devant) continue; const bout = a.orbite ? 1 : Math.min(1, age * 9, (1 - age) * 9); if (bout < 0.3) continue;
      const g = a.grilles[k % a.grilles.length], face = !a.droit && Math.sin(t) > 0 ? g.map((l) => [...l].reverse().join('')) : g; q.tampon(bout < 0.7 ? ['11', '11'] : face, q.CX + Math.cos(t) * rayon + (a.droit || a.orbite ? 0 : Math.sin(TOUR * (age * 3 + hasard(k, 3))) * 4), q.PIEDS - 4 - h + Math.sin(t) * 6);
    }
  }

  // --- les signatures : (q, phase, devant) ------------------------------------------------------------------------------------
  const spirale = (d, t, phase, bras, pas) => ((t / TOUR * bras + d / pas - phase) % 1 + 1) % 1;
  const TROMBE = [[4, 22, 0], [34, 31, 0.5], [84, 38, 0.2]];
  /** Un tourbillon de sable, bas, plus large en haut. Devant lui, seulement a ses pieds. */
  function colonne(q, phase, devant) {
    for (let h = 0; h < (devant ? 16 : 54); h++) { const r = 24 + h * 0.2; for (let dx = -r; dx <= r; dx++) { const a = Math.asin(dx / r), n = 0.5 + 0.5 * Math.sin(5 * a * (devant ? -1 : 1) + TOUR * phase + h * 0.17), part = (devant ? 0.26 : 0.46) * n * (1 - h / (devant ? 17 : 56)) + (Math.abs(dx) > r - 3 ? 0.14 : 0), x = Math.round(q.CX + dx), y = q.PIEDS - h; if (tramer(x, y, part)) q.point(x, y, n > 0.86 ? 1 : n > 0.5 ? 2 : 3, 235); } }
  }
  /** Des jets d'eau en couronne, a mi-corps, qui retombent. */
  function fontaine(q, phase, devant) {
    for (let k = 0; k < 7; k++) { const t = TOUR * (k + 0.5) / 7; if ((Math.sin(t) > 0) !== devant) continue; const haut = devant ? 20 : 48 + 8 * Math.sin(k * 2.4); for (let i = 0; i <= 70; i++) { const s = i / 70, plein = (s * 3 - phase * 2 + k * 0.37 + 8) % 1; if (plein > 0.72) continue; const x = q.CX + Math.cos(t) * (15 + 34 * s), y = q.PIEDS - 4 * haut * s * (1 - s) * (1.1 - s * 0.3) + Math.sin(t) * 9, e = 2; for (let j = 0; j < e; j++) q.point(x + j, y, j === 0 ? 1 : plein > 0.5 ? 3 : 2, 215); } }
  }
  /** Une bulle geante, qui respire. Derriere : sa buee ; devant : son bord et ses reflets. */
  function grandeBulle(q, phase, devant) {
    const onde = Math.sin(TOUR * phase), rx = 41 + onde, ry = 50 - onde; for (let dy = -57; dy <= 57; dy++) for (let dx = -49; dx <= 49; dx++) { const d = Math.hypot(dx / rx, dy / ry), t = Math.atan2(dy, dx), x = q.CX + dx, y = q.PIEDS - 46 + dy; if (d > 1) continue; if (!devant) { if (tramer(x, y, 0.3 * d ** 8)) q.point(x, y, 2, 110); continue; } if (d > 0.965) q.point(x, y, Math.sin(3 * t + TOUR * phase) > 0.3 ? 3 : 1, 150); else if (d > 0.86 && d < 0.92 && (Math.abs(t + 2.3) < 0.42 || Math.abs(t + 1.62) < 0.08 || Math.abs(t - 0.75) < 0.22)) q.point(x, y, 1, 200); }
  }
  /** De l'eau qui tourne, basse, ou nagent les poissons. */
  function remous(q, phase, devant) { rubans(q, [[8, 44, 0, 1, 3], [15, 40, 0.5, 1, 3]], phase, devant, 2); }
  /** Une couronne de petales de tournesol, qui tourne derriere lui : le coeur reste vide. */
  function tournesol(q, phase, devant) { if (!devant) q.disque(51, (dx, dy, d, t) => { const p = Math.abs(((t / TOUR * 16 + phase) % 1 + 1) % 1 - 0.5) * 2, r = 46 - 8 * p ** 2; return d < 38 || d > r ? null : [d > r - 2 || p > 0.86 ? 3 : d > 42 ? 1 : 2, 165]; }); }
  /** Un ruban de sucre d'orge qui fait le tour derriere lui, et un peu de barbe a papa a ses pieds. */
  function confiserie(q, phase, devant) {
    if (!devant) q.disque(44, (dx, dy, d, t) => { if (d > 44 || d < 40.8) return null; const s = spirale(d, t, phase, 12, 26); return [s < 0.34 ? 1 : s < 0.67 ? 2 : 5, 165]; });
    for (let k = 0; k < 6; k++) { const t = TOUR * k / 6 + 0.2; if ((Math.sin(t) > 0) !== devant) continue; const r = 3.5 + 1.5 * hasard(k, 8) + Math.sin(TOUR * phase + k) * 0.6, cx = q.CX + Math.cos(t) * 34, cy = q.PIEDS - 4 + Math.sin(t) * 8; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y * 1.15); if (d <= r) q.point(cx + x, cy + y, d > r - 1.4 ? 2 : y < -r * 0.25 && x < r * 0.3 ? 4 : 1, 215); } }
  }
  const BRANCHE = Array.from({ length: 60 }, (_, k) => { const s = k / 59, t = 2.75 + s * 2.25; return [Math.cos(t) * 45, Math.sin(t) * 50 + 4 * Math.sin(s * 9), Math.max(2, Math.round(4 * (1 - s)))]; });
  /** Une branche en fleurs, fine, qui fait le tour derriere lui et se balance. Discrete : en combat, on doit voir ses voisins et les cases. */
  function branche(q, phase, devant) {
    if (devant) return; const vent = Math.sin(TOUR * phase), place = ([dx, dy], k) => [q.CX + dx + vent * 2.4 * k / 59, q.PIEDS - MILIEU + dy + vent * 1.4 * k / 59];
    BRANCHE.forEach((b, k) => { const [x, y] = place(b, k); for (let i = 0; i < b[2]; i++) for (let j = 0; j < 2; j++) q.point(x + i, y + j, i === 0 ? 5 : 4); }); BRANCHE.forEach((b, k) => { if (k < 14 || k % 5) return; const [x, y] = place(b, k); q.tampon(CERISE, x, y - 3); if (k % 2) q.tampon(CERISE, x + 4, y + 3); else q.tampon(PETITE_FLEUR, x - 5, y + 4); });
  }
  /** Un fin cercle de lettres, derriere lui. */
  function cercle(q, phase, devant) {
    if (devant) return; q.disque(47, (dx, dy, d) => (Math.abs(d - 45.5) < 0.9 ? [2, 150] : null));
    for (let k = 0; k < 6; k++) { const t = TOUR * (k + phase * 2) / 6; q.tampon(RUNES[k % RUNES.length], q.CX + Math.cos(t) * 38, q.PIEDS - MILIEU + Math.sin(t) * 38); }
  }

  // --- les sols, vus de dessus : un trait fin, et la case se voit au travers. (d, t, phase) : [couleur, opacite] ou rien --------------------------------------------------------
  const TRAIT = 190, VOILE = 46, bord = (d, r, e, c, f) => (d > r ? null : d > r - e ? [c, TRAIT] : f());
  const SOLS = {
    vent: (d, t, phase) => { const s = spirale(d, t, phase, 4, 60); return d > 45 || s > 0.2 + d / 200 ? null : s < 0.07 ? [1, TRAIT] : [2, VOILE]; },
    sable: (d, t, phase) => bord(d + 2 * Math.sin(5 * t), 45, 2, 3, () => (((d / 9 - phase + Math.sin(3 * t) * 0.4) % 1 + 1) % 1 < 0.16 ? [1, 120] : [2, VOILE])),
    embruns: (d, t, phase) => { const o = (d / 15 - phase + 9) % 1; return d > 46 ? null : o < 0.12 ? [1, 170] : [o < 0.34 ? 2 : 3, VOILE]; },
    bulles: (d, t, phase) => bord(d, 44, 1.6, 2, () => (Math.abs(d - 10 - 32 * phase) < 1 ? [1, 150] : [2, d > 28 && Math.cos(9 * t) > 0.8 ? 90 : 30])),
    poissons: (d, t, phase) => bord(d + Math.sin(6 * t + TOUR * phase), 46, 2, 1, () => ((d / 15 + 0.3 * Math.sin(4 * t) - phase + 9) % 1 < 0.1 ? [1, 140] : [4, VOILE])),
    tournesols: (d, t, phase) => { const p = Math.abs((((t / TOUR * 12 - phase) % 1) + 1) % 1 - 0.5) * 2, r = 46 - 14 * p ** 2; return d > r ? null : d > r - 2.2 ? [3, TRAIT] : d < 13 ? [4, d > 11.4 ? 170 : VOILE] : [2, VOILE]; },
    bonbons: (d, t, phase) => bord(d, 45, 2.4, spirale(d, t, phase, 10, 400) < 0.5 ? 2 : 1, () => [spirale(d, t, phase, 6, 90) < 0.5 ? 2 : 1, VOILE]),
    cerisiers: (d, t, phase) => { const p = Math.abs((((t / TOUR * 5 + 0.05 * Math.sin(TOUR * phase)) % 1) + 1) % 1 - 0.5) * 2, r = 42 - 13 * p ** 3 - (p < 0.12 ? 5 : 0); return d > r ? null : [2, d > r - 2.2 ? TRAIT : VOILE]; }, // le trait d'une fleur, et la case se voit au travers
    runes: (d, t, phase) => (Math.abs(d - 45) < 1 || Math.abs(d - 31) < 0.8 ? [2, TRAIT] : d > 33 && d < 43 && Math.cos(10 * t - TOUR * phase) > 0.35 && Math.sin(d * 1.3 + 4 * Math.cos(10 * t)) > 0 ? [1, 130] : d < 45 ? [3, 34] : null),
  };

  /** tons : les couleurs, dans l'ordre des dessins ; signe : la signature ; vol : ce qui vole ; bat : entre quelles couleurs bat son contour, en 3D. */
  const LISTE = {
    '#5fe0b4': { cle: 'vent', tons: ['#f4fff8', '#a0f4d4', '#40b894', '#2c8450', '#74c868'], signe: (q, p, d) => rubans(q, TROMBE, p, d, 3), vol: { grilles: [FEUILLE, PETITE, FEUILLE], n: 9, rayon: 28 }, bat: ['#4cc49c', '#c8fce8'] },
    '#f0c060': { cle: 'sable', tons: ['#fff4cc', '#f0c868', '#b8843c'], signe: (q, p, d) => { colonne(q, p, d); rubans(q, [[10, 42, 0]], p, d, 3); }, vol: { grilles: [PERLE, GRAIN, GRAIN], n: 12, rayon: 28 }, bat: ['#c08c38', '#f8dc90'] },
    '#58b8f0': { cle: 'embruns', tons: ['#ffffff', '#98dcfc', '#3c90dc'], signe: fontaine, vol: { grilles: [GOUTTE, PERLE], n: 6, chute: true, rayon: 28 }, bat: ['#3c94dc', '#c4ecff'] },
    '#c4f0e8': { cle: 'bulles', tons: ['#ffffff', '#b4f0f0', '#f4b8e4'], signe: grandeBulle, vol: { grilles: [BULLE, PETITE, PETITE], n: 9, droit: true, rayon: 28 }, bat: ['#8cc8f0', '#e4fffc'] },
    '#ff9880': { cle: 'poissons', tons: ['#fffaf0', '#ff8458', '#ffc45c', '#3c98cc', '#3c2030'], sol: ['#d8f8ff', '#8cdcf4', '#54b4e0', '#3c98cc'], eau: ['#f0ffff', '#8cdcf4', '#4ca8dc'], signe: remous, vol: { grilles: [POISSON, TETARD, POISSON], n: 9, orbite: true, rayon: 28 }, bat: ['#54a8d8', '#ffb8a0'] },
    '#ffd034': { cle: 'tournesols', tons: ['#fff08c', '#ffc81c', '#e08c14', '#6c3c1c', '#94582c'], signe: tournesol, vol: { grilles: [PETALE, FLEUR, PETALE], n: 6, chute: true, rayon: 28 }, bat: ['#e89c14', '#fff0a0'] },
    '#ff78b0': { cle: 'bonbons', tons: ['#fff4fa', '#ff80b4', '#d8407c', '#ffffff', '#8cd8f8'], vols: ['#fff4fa', '#ff5c98', '#ffd050', '#f4e4c8'], signe: confiserie, vol: { grilles: [BONBON, SUCETTE], n: 6, chute: true, rayon: 28 }, bat: ['#ff8cbc', '#fff4f8'] },
    '#ffb4d4': { cle: 'cerisiers', tons: ['#fff8fc', '#ffbcd8', '#ec7ca4', '#5c3428', '#8c5840'], signe: branche, vol: { grilles: [PETIT_PETALE, PETALE, PETIT_PETALE], n: 9, chute: true, rayon: 30 }, bat: ['#e8749c', '#ffe4ee'] },
    '#ffb040': { cle: 'runes', tons: ['#fff4c0', '#ffb040', '#e0641c'], signe: cercle, vol: { grilles: [...RUNES, GRAIN], n: 6, droit: true, rayon: 28 }, bat: ['#e06c1c', '#ffe08c'] },
  };

  /** Peint une image de la planche. rang : 0 derriere lui, 1 devant, 2 au sol. o : les mesures de l'aura d'Ombre. */
  function peindre(px, teinte, rang, phase, o) {
    const a = LISTE[teinte];
    if (rang === 2) { const q = toile(px, o, a.sol || a.tons); for (let y = 0; y < o.L; y++) for (let x = 0; x < o.L; x++) { const dx = x - o.CX + 0.5, dy = y - o.CX + 0.5, c = SOLS[a.cle](Math.hypot(dx, dy), Math.atan2(dy, dx), phase); if (c) q.point(x, y, c[0], c[1]); } return; }
    a.signe(toile(px, o, a.eau || a.tons), phase, rang === 1); voler(toile(px, o, a.vols || a.tons), a.vol, phase, rang === 1);
  }

  return { LISTE, TEINTES: Object.keys(LISTE), a: (teinte) => Object.hasOwn(LISTE, teinte || ''), peindre };
})();
if (typeof module !== 'undefined') module.exports = AURAS_VILLES;
