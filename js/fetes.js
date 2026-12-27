// Les celebrations du classe : ce qui tombe du ciel quand on gagne un duel. Une par rang atteint. Celle du vainqueur se joue aussi chez le vaincu.
// Dessinees en gros pixels, sur une petite toile agrandie : 320 x 180. Chaque point suit une courbe calculee a partir de son numero, rien n'est garde d'une image a l'autre.
var FETES = (function () {
  'use strict';

  const L = 320, H = 180, DUREE = 6500, TAU = Math.PI * 2; // DUREE : en ms
  const LISTE = [
    { cle: 'confettis', nom: 'Confettis', rang: 0 }, { cle: 'berrys', nom: 'Pluie de berrys', rang: 1 }, { cle: 'etoiles', nom: 'Étoiles filantes', rang: 2 }, { cle: 'petales', nom: 'Pétales de cerisier', rang: 3 }, { cle: 'lanternes', nom: 'Lanternes', rang: 4 }, { cle: 'feux', nom: 'Feux d\'artifice', rang: 5 }, { cle: 'tresor', nom: 'Trésor du Roi', rang: 6 },
  ];
  const lire = (cle) => LISTE.find((f) => f.cle === cle) || null, permises = (rang) => LISTE.filter((f) => f.rang <= rang);
  /** Celle qu'on joue : celle qu'on a choisie si on y a droit, sinon la premiere. */
  const choisie = (cle, rang) => { const f = lire(cle); return f && f.rang <= rang ? f.cle : LISTE[0].cle; };

  const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // un nombre de 0 a 1, toujours le meme pour ce numero
  const T_CONFETTIS = ['#ff6a5a', '#ffd257', '#7fd3ff', '#b6f08a', '#ffffff', '#c98bff'], T_FEUX = [['#fff6c8', '#ffd257', '#ff8a3a'], ['#eaffff', '#7fd3ff', '#4a7bff'], ['#ffe6f2', '#ff8ac0', '#d94a8a'], ['#f2ffd8', '#a6f06a', '#4fae4a']];
  const point = (c, x, y, l, k, t) => { c.fillStyle = t; c.fillRect(Math.round(x), Math.round(y), l, k); };
  function piece(c, x, y, tour) { const l = Math.max(1, Math.round(Math.abs(Math.cos(tour)) * 7)); point(c, x - l / 2, y - 3, l, 7, '#b4711a'); point(c, x - l / 2, y - 3, l, 6, '#ffcf3e'); if (l > 3) { point(c, x - l / 2 + 1, y - 2, 1, 3, '#fff3b0'); point(c, x, y - 1, 1, 3, '#d9962a'); } }

  /** Un dessin par celebration. t : en s depuis le debut ; fin : de 1 a 0 dans la derniere seconde. */
  const DESSINS = {
    confettis(c, t) { for (let k = 0; k < 150; k++) { const cote = k % 2, u = t - h(k) * 0.5; if (u < 0) continue; const vx = (cote ? -1 : 1) * (40 + h(k + 9) * 130), vy = -(110 + h(k + 5) * 120), frein = 1 - Math.exp(-u * 1.5), x = (cote ? L + 4 : -4) + vx * frein * 0.9 + Math.sin(u * 3 + k) * 4, y = H * 0.86 + vy * frein * 0.95 + 26 * u * u * 0.55; if (y < H) point(c, x, y, Math.abs(Math.sin(u * 7 + k)) > 0.5 ? 3 : 2, Math.abs(Math.cos(u * 6 + k)) > 0.4 ? 2 : 1, T_CONFETTIS[k % 6]); } },
    berrys(c, t) { for (let k = 0; k < 70; k++) { const u = t - h(k) * 4.2; if (u < 0) continue; const sol = H - 6 - h(k + 3) * 14, chute = Math.sqrt((sol + 12) / 95); let y = -12 + 95 * u * u; if (u > chute) { const r = u - chute, v = 62; y = sol - Math.max(0, v * r - 95 * r * r); } if (u < chute + 2.2) piece(c, h(k + 7) * L, y, u > chute + 0.65 ? 0.2 : u * 8 + k); } },
    etoiles(c, t) {
      for (let k = 0; k < 46; k++) if (Math.sin(t * 3 + k * 2.1) > 0.1) { const x = h(k) * L, y = h(k + 1) * H * 0.7; point(c, x, y, 1, 1, '#fff6d0'); if (k % 7 === 0) { point(c, x - 1, y, 3, 1, '#ffe9a0'); point(c, x, y - 1, 1, 3, '#ffe9a0'); } }
      for (let k = 0; k < 20; k++) { const u = (t - h(k + 20) * 5) / 0.95; if (u < 0 || u > 1) continue; const x0 = h(k + 40) * L * 1.2, y0 = h(k + 60) * H * 0.4 - 10, x = x0 - u * 150, y = y0 + u * 78; for (let j = 0; j < 26; j++) point(c, x + j * 1.9, y - j, j < 3 ? 3 : j < 12 ? 2 : 1, j < 3 ? 3 : 1, j < 4 ? '#ffffff' : j < 13 ? '#ffe27a' : '#8fb4ff'); }
    },
    petales(c, t) { for (let k = 0; k < 90; k++) { const u = t - h(k) * 2.6; if (u < 0) continue; const v = 22 + h(k + 2) * 26, x = ((h(k + 4) * (L + 80) + u * 26 + Math.sin(u * 1.7 + k) * 12) % (L + 40)) - 20, y = -6 + v * u, a = Math.sin(u * 2.6 + k); if (y > H) continue; const grand = k % 3 === 0; point(c, x, y, grand ? 4 : 3, a > 0 ? 2 : 1, ['#ffd9e6', '#ffb3cc', '#ff8fb4'][k % 3]); point(c, x + 1, y - 1, grand ? 2 : 1, 1, '#fff2f6'); } },
    lanternes(c, t) {
      for (let k = 0; k < 24; k++) { const u = t - h(k) * 2.4; if (u < 0) continue; const p = 0.6 + h(k + 3) * 0.7, l = Math.round(8 * p), g = Math.round(11 * p), x = h(k + 8) * L + Math.sin(u * 0.9 + k) * 7, y = H + 16 - u * (26 + 18 * p); if (y < -20) continue; c.globalAlpha = 0.16; point(c, x - l, y - g * 0.6, l * 2, g * 1.8, '#ffb04a'); c.globalAlpha = 1; point(c, x - l / 2, y, l, g, '#c8432a'); point(c, x - l / 2 + 1, y + 1, l - 2, g - 2, '#ff8a3a'); point(c, x - l / 4, y + g * 0.45, l / 2, g * 0.42, Math.sin(t * 9 + k) > 0 ? '#ffe9a0' : '#ffd257'); point(c, x - l / 2 + 1, y - 1, l - 2, 1, '#5a1c14'); point(c, x - 1, y + g, 2, 2, '#5a1c14'); }
    },
    feux(c, t) {
      for (let k = 0; k < 11; k++) { const u = t - k * 0.46; if (u < 0) continue; const x = L * (0.12 + h(k * 3) * 0.76), y = H * (0.16 + h(k * 3 + 1) * 0.34), monte = 0.55, [clair, plein, sombre] = T_FEUX[k % 4]; if (u < monte) { const q = u / monte, yy = H - (H - y) * (1 - (1 - q) ** 2); for (let j = 0; j < 7; j++) point(c, x + (j % 2), yy + j * 2, 1, 2, j < 2 ? '#ffffff' : '#ffb35a'); continue; }
        const v = u - monte; if (v > 1.7) continue; const r = 46 * (1 - Math.exp(-v * 3.2)); if (v < 0.08) { c.globalAlpha = 0.5; point(c, 0, 0, L, H, clair); c.globalAlpha = 1; } for (let j = 0; j < 44; j++) { const a = TAU * j / 22, rr = r * (j < 22 ? 1 : 0.58), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr + 20 * v * v; if (v > 1 && h(j + k * 50 + Math.floor(t * 14)) > 1.9 - v) continue; point(c, px, py, v < 0.7 ? 2 : 1, v < 0.7 ? 2 : 1, v < 0.35 ? clair : v < 0.95 ? plein : sombre); point(c, x + Math.cos(a) * rr * 0.84, y + Math.sin(a) * rr * 0.84 + 17 * v * v, 1, 1, sombre); } }
    },
    tresor(c, t, fin) {
      const cx = L / 2, cy = H + 20; c.globalAlpha = 0.17 * fin; for (let k = 0; k < 14; k++) { const a = TAU * k / 14 + t * 0.16; c.fillStyle = k % 2 ? '#ffe27a' : '#fff6c8'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 420, cy + Math.sin(a) * 420); c.lineTo(cx + Math.cos(a + 0.16) * 420, cy + Math.sin(a + 0.16) * 420); c.fill(); } c.globalAlpha = 1;
      for (let k = 0; k < 130; k++) { const u = t - h(k) * 3.6; if (u < 0 || u > 2.6) continue; const x = cx + (h(k + 1) - 0.5) * 210 * u, y = H + 6 - (170 + h(k + 2) * 75) * u + 105 * u * u; if (y > H + 8) continue; if (k % 6) { piece(c, x, y, u * 9 + k); continue; } const g = ['#ff4a5c', '#4fe0ff', '#7de06a', '#c79bff'][k % 4]; point(c, x - 2, y - 1, 5, 3, g); point(c, x - 1, y - 2, 3, 5, g); point(c, x - 1, y - 1, 1, 1, '#ffffff'); }
    },
  };

  const APERCU = [0, -0.45, 0.4, -0.8, 0.85];
  /** Une image de la celebration, sur une toile de L x H. Sert aussi aux apercus. */
  function dessiner(c, cle, t, fin = 1) { c.clearRect(0, 0, L, H); c.globalAlpha = 1; DESSINS[cle](c, t, fin); c.globalAlpha = 1; }
  /** Une vignette : le milieu de l'image, quatre fois plus gros. La toile fait le quart de L et de H. */
  function apercu(c, cle) {
    const t = { confettis: 1.1, berrys: 2.6, etoiles: 2.45, petales: 3.6, lanternes: 3.3, feux: 1.95, tresor: 1.7 }[cle]; c.setTransform(1, 0, 0, 1, -Math.round(L * 0.375), -Math.round(H * 0.4));
    APERCU.forEach((plus) => { DESSINS[cle](c, t + plus, 1); c.globalAlpha = 1; }); c.setTransform(1, 0, 0, 1, 0, 0); // plusieurs instants l'un sur l'autre : un seul laisserait la vignette presque vide
  }
  /** Joue une celebration par-dessus `cadre`, une fois. Rien si les animations sont calmes. Rend de quoi l'arreter. */
  function jouer(cadre, cle, duree = DUREE) {
    if (!lire(cle) || document.documentElement.dataset.animations === 'calmes') return () => {};
    const toile = document.createElement('canvas'), debut = performance.now(); toile.width = L; toile.height = H; toile.className = 'fete-toile'; toile.setAttribute('aria-hidden', 'true'); cadre.append(toile); const c = toile.getContext('2d'); let fini = false;
    const arreter = () => { fini = true; toile.remove(); }, pas = () => { const ms = performance.now() - debut; if (fini || !toile.isConnected) return; if (ms > duree) { arreter(); return; } const fin = Math.min(1, (duree - ms) / 900); toile.style.opacity = String(fin); dessiner(c, cle, ms / 1000, fin); requestAnimationFrame(pas); }; pas(); return arreter;
  }

  return { L, H, DUREE, LISTE, lire, permises, choisie, dessiner, apercu, jouer };
})();
if (typeof module !== 'undefined') module.exports = FETES;
