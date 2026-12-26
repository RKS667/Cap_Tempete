// Les mosaiques des places : une rosace de petites pierres, au milieu du pavage. Chaque motif dit de quelle couleur est un point du disque. Globale MOSAIQUES.
var MOSAIQUES = (() => {
  'use strict';

  const TOUR = Math.PI * 2, FOND = 0, CLAIR = 1, VIF = 2, SOMBRE = 3, OR = 4, borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const mod = (a, b) => ((a % b) + b) % b, hasard = (x, y, k = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); };
  /** Une pointe d'etoile : large a la base, nulle au bout. Une moitie claire, l'autre foncee. Rend null hors de la pointe. */
  const pointe = (a, r, n, long, large, decale = 0) => { const pas = TOUR / n, d = mod(a + decale + pas / 2, pas) - pas / 2, le = r * Math.cos(d), tr = r * Math.sin(d); return le > 0 && le < long && Math.abs(tr) < large * (1 - le / long) ? (tr > 0 ? 1 : -1) : null; };
  const disque = (u, v, x, y, r) => Math.hypot(u - x, v - y) < r;

  /** (u, v) : le point, entre -1 et 1, v vers le bas ; r : sa distance au centre ; a : son angle. Rend un rang de couleur, ou undefined pour le fond. */
  const MOTIFS = {
    rose(u, v, r, a) { if (r < 0.1) return OR; const g = pointe(a, r, 4, 0.8, 0.2); if (g) return g > 0 ? CLAIR : SOMBRE; const p = pointe(a, r, 4, 0.56, 0.17, Math.PI / 4); if (p) return p > 0 ? OR : VIF; return r > 0.62 && r < 0.68 ? CLAIR : undefined; },
    soleil(u, v, r, a) { if (r < 0.3) return r < 0.24 ? OR : SOMBRE; const p = pointe(a, r, 12, 0.8, 0.17); return p ? (p > 0 ? OR : VIF) : undefined; },
    fleur(u, v, r, a) { if (r < 0.16) return OR; const p = 0.46 + 0.28 * Math.cos(a * 6); if (r < p) return r < p - 0.09 ? VIF : CLAIR; const q = 0.62 + 0.14 * Math.cos(a * 6 + Math.PI); return r < q ? SOMBRE : undefined; },
    cerisier(u, v, r, a) { if (r < 0.12) return OR; const q = mod(a + Math.PI / 2, TOUR / 5) - Math.PI / 5, p = 0.74 - Math.abs(q) * 0.62 - (Math.abs(q) < 0.1 ? 0.12 - Math.abs(q) * 1.2 : 0); return r < p ? (r < 0.3 && Math.abs(q) < 0.12 ? SOMBRE : r < p - 0.1 ? VIF : CLAIR) : undefined; },
    serpent(u, v, r, a) { const tete = disque(u, v, 0, -0.06, 0.15); if (tete) return disque(u, v, -0.05, -0.1, 0.035) || disque(u, v, 0.05, -0.1, 0.035) ? SOMBRE : OR; const s = (r - 0.16) / 0.2 - a / TOUR, k = mod(s, 1); return r > 0.16 && r < 0.78 ? (k < 0.2 ? SOMBRE : k < 0.72 ? (Math.floor(a * 9 + r * 3) % 2 ? VIF : CLAIR) : undefined) : undefined; },
    ancre(u, v) { if (Math.hypot(u, v + 0.58) < 0.15) return Math.hypot(u, v + 0.58) > 0.07 ? OR : undefined; if (Math.abs(u) < 0.075 && v > -0.46 && v < 0.6) return CLAIR; if (Math.abs(v + 0.3) < 0.06 && Math.abs(u) < 0.32) return CLAIR; const r = Math.hypot(u, v - 0.04); if (v > 0.16 && Math.abs(r - 0.55) < 0.08) return CLAIR; return v > 0.02 && v < 0.24 && Math.abs(Math.abs(u) - 0.54) < 0.13 - (0.24 - v) * 0.1 && Math.abs(Math.abs(u) - 0.54) < (v - 0.02) * 0.9 ? CLAIR : undefined; },
    croix(u, v, r) { if (r < 0.2) return r < 0.1 ? CLAIR : VIF; if ([[0, -0.62], [0, 0.62], [-0.62, 0], [0.62, 0]].some(([x, y]) => disque(u, v, x, y, 0.17))) return VIF; return Math.min(Math.abs(u), Math.abs(v)) < 0.065 && r < 0.62 ? VIF : undefined; },
    mouette(u, v) { const x = Math.abs(u), t = x / 0.78, aile = -0.1 - 0.42 * Math.sin(Math.min(1, t) * 2.5), epais = 0.2 * Math.sqrt(Math.max(0, 1 - t)) + 0.02, tete = disque(u, v, 0, -0.16, 0.13); if (tete) return disque(u, v, -0.05, -0.18, 0.035) || disque(u, v, 0.05, -0.18, 0.035) ? SOMBRE : v > -0.12 && x < 0.05 ? OR : CLAIR; if (x < 0.2 && v > -0.14 && v < 0.34 && x < 0.2 - Math.abs(v - 0.06) * 0.36) return CLAIR; if (v >= 0.3 && v < 0.5 && x < 0.05 + (v - 0.3) * 0.7) return VIF; if (t < 1 && Math.abs(v - aile) < epais) return t > 0.72 || v > aile + epais * 0.55 ? VIF : CLAIR; return t < 1.02 && Math.abs(v - aile) < epais + 0.05 ? SOMBRE : undefined; },
    coquille(u, v) { const y = 0.6 - v, r = Math.hypot(u, y), a = Math.atan2(u, y); if (v > 0.6 || Math.abs(a) > 0.98) return v > 0.52 && v < 0.74 && Math.abs(u) < 0.22 ? OR : undefined; const bord = 1.16 + 0.05 * Math.cos(a * 18); return r < bord ? (r > bord - 0.09 ? CLAIR : mod(a * 9 / Math.PI * 2, 2) < 0.34 ? SOMBRE : r % 0.32 < 0.07 ? OR : VIF) : undefined; },
    crane(u, v) { if ([[-0.68, -0.52, 0.68, 0.6], [0.68, -0.52, -0.68, 0.6]].some(([x0, y0, x1, y1]) => { const t = borne(((u - x0) * (x1 - x0) + (v - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); return Math.hypot(u - x0 - (x1 - x0) * t, v - y0 - (y1 - y0) * t) < 0.085; }) && Math.hypot(u, v * 1.1) > 0.5) return CLAIR; if (disque(u, v, -0.17, -0.06, 0.12) || disque(u, v, 0.17, -0.06, 0.12)) return SOMBRE; if (Math.abs(u) < 0.05 && v > 0.08 && v < 0.2) return SOMBRE; if (v > 0.32 && v < 0.5 && Math.abs(u) < 0.22) return mod(u * 14, 2) < 0.5 ? SOMBRE : CLAIR; return Math.hypot(u, (v + 0.1) * 1.05) < 0.44 ? CLAIR : undefined; },
    etoile(u, v, r, a) { if (r < 0.14) return OR; const g = pointe(a, r, 8, 0.8, 0.26); return g ? (g > 0 ? CLAIR : VIF) : r < 0.5 ? SOMBRE : undefined; },
    vague(u, v, r, a) { const s = mod(r * 5.2 + Math.sin(a * 10) * 0.32, 2); return r < 0.8 ? (s < 0.5 ? CLAIR : s < 1.2 ? VIF : undefined) : undefined; },
    spirale(u, v, r, a) { const s = mod(a * 4 / TOUR * 2 + r * 4.4, 2); return r < 0.8 ? (s < 1 ? VIF : CLAIR) : undefined; },
    rouage(u, v, r, a) { const d = 0.6 + (mod(a * 10 / TOUR, 1) < 0.5 ? 0.14 : 0); if (r < 0.2) return r < 0.12 ? OR : SOMBRE; if (r > 0.36 && r < d) return r > d - 0.07 ? CLAIR : VIF; return mod(a * 5 / TOUR + 0.05, 1) < 0.18 && r < 0.4 ? VIF : undefined; },
    damas(u, v, r) { const x = Math.floor(u * 6 + 60), y = Math.floor(v * 6 + 60); return r < 0.8 ? ((x + y) % 2 ? CLAIR : VIF) : undefined; },
  };

  const PIERRE = 4, USURE = 0.05; // PIERRE : cote d'une pierre, en pixels ; USURE : part de pierres perdues
  /** Une couche de peinture sur un pixel de bois : le veinage reste visible dessous, et elle manque par endroits. */
  function peinture(sortie, k, c, force, alea) {
    const p = sortie[k], b = [p & 255, (p >> 8) & 255, (p >> 16) & 255], clair = (b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11) / 118, f = alea < 0.07 ? force * 0.35 : force, q = c.map((v, i) => Math.min(255, b[i] * (1 - f) + v * Math.min(1.25, clair) * f));
    sortie[k] = 0xff000000 | (q[2] << 16) | (q[1] << 8) | q[0];
  }
  /** Peint la mosaique { x, y, r (en cases), motif, tons : [fond, clair, vif, sombre, or] } sur l'image `sortie`. dx, dy : ou commence le plan ; ouvert(cx, cy) : cette case est-elle pavee ? bois : le meme dessin, mais passe a la peinture sur les planches, et use par les pas. */
  function poser({ sortie, L, H, N, dx, dy, ouvert, rvb, bois }, { x, y, r, motif, tons }) {
    const couleurs = tons.map(rvb), cx = (x + dx + 0.5) * N, cy = (y + dy + 0.5) * N, R = r * N, dessin = MOTIFS[motif]; if (!dessin) throw new Error('Mosaique inconnue : ' + motif);
    for (let py = Math.max(0, Math.floor(cy - R)); py < Math.min(H, cy + R); py++) for (let px = Math.max(0, Math.floor(cx - R)); px < Math.min(L, cx + R); px++) {
      const tx = Math.floor(px / PIERRE), ty = Math.floor(py / PIERRE), u = ((tx + 0.5) * PIERRE - cx) / R, v = ((ty + 0.5) * PIERRE - cy) / R, d = Math.hypot(u, v); if (d > 1 || !ouvert(Math.floor(px / N), Math.floor(py / N)) || (hasard(tx, ty, 5) < USURE && d < 0.82)) continue;
      const a = Math.atan2(v, u), rang = d > 0.93 ? SOMBRE : d > 0.86 ? CLAIR : d > 0.82 ? SOMBRE : dessin(u, v, d, a), c = couleurs[rang === undefined ? FOND : rang]; if (bois) { peinture(sortie, py * L + px, c, rang === undefined ? 0.3 : 0.78, hasard(px, py, 9)); continue; }
      const i = mod(px, PIERRE), j = mod(py, PIERRE), f = (0.88 + hasard(tx, ty) * 0.22) * (i === PIERRE - 1 || j === PIERRE - 1 ? 0.7 : i === 0 && j === 0 ? 1.12 : 1);
      sortie[py * L + px] = 0xff000000 | (Math.min(255, c[2] * f) << 16) | (Math.min(255, c[1] * f) << 8) | Math.min(255, c[0] * f);
    }
  }

  return { MOTIFS, poser };
})();
if (typeof module !== 'undefined') module.exports = MOSAIQUES;
