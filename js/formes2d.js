// Formes d'effets du rendu classique, dessinees au trait. Chaque fonction recoit (c, f, p) :
// f = { x, y, sol, x2, y2, r, h, couleur, couleur2, sens, angle, graine }, p = avancement de 0 a 1.
var FORMES2D = (function (EMBLEMES) {
  'use strict';

  const TOUR = Math.PI * 2;
  const borne = (v) => Math.max(0, Math.min(1, v));
  /** Hasard fixe : la meme graine redonne le meme dessin d'une image a l'autre. */
  const alea = (n, g) => { const v = Math.sin(n * 127.1 + g * 311.7) * 43758.5453; return v - Math.floor(v); };
  const fondu = (p, debut = 0.6) => 1 - borne((p - debut) / (1 - debut));
  const entre = (a, b, p) => a + (b - a) * p;
  const repeter = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };

  function polygone(c, points, couleur) {
    c.fillStyle = couleur; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  }
  function trait(c, points, couleur, largeur) {
    c.strokeStyle = couleur; c.lineWidth = largeur; c.lineCap = c.lineJoin = 'round'; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  function ovale(c, x, y, rx, ry, couleur, largeur) {
    c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TOUR);
    if (largeur) { c.strokeStyle = couleur; c.lineWidth = largeur; c.stroke(); } else { c.fillStyle = couleur; c.fill(); }
  }

  /** Un embleme, place et tourne comme dans le rendu HD (emblemes.js) ; une marque se couche sur le sol. */
  function embleme(c, f, p) {
    const q = EMBLEMES.pose({ ...f, p }), route = EMBLEMES.EN_ROUTE.has(f.mouv), sol = EMBLEMES.DU_SOL.has(f.mouv), sens = route && Math.abs(f.x2 - f.x) > 1 ? Math.sign(f.x2 - f.x) : f.sens, alpha = q.alpha * (1 - q.fonte); if (alpha < 0.02) return;
    const x = (route ? entre(f.x, f.x2, q.part) : f.x) + q.x * f.r * sens, y = (sol ? f.sol : route ? entre(f.y, f.y2, q.part) : f.y) - q.y * f.r, chemin = route ? Math.atan2(f.y2 - f.y, Math.abs(f.x2 - f.x)) : 0, cote = f.r * 2 * q.t * EMBLEMES.COTE / (EMBLEMES.COTE - 2 * EMBLEMES.MARGE);
    c.globalAlpha = alpha; c.translate(x, y); if (f.mouv === 'marque') c.scale(1, 0.42); c.rotate((chemin + q.a) * sens); c.scale(sens, q.ty);
    c.drawImage(EMBLEMES.teinter(f.embleme, f.couleur, f.couleur2), -cote / 2, -cote / 2, cote, cote); if (q.vif > 0.05) { c.globalAlpha = alpha * q.vif; c.drawImage(EMBLEMES.teinter(f.embleme, '#ffffff', '#ffffff'), -cote / 2, -cote / 2, cote, cote); }
  }

  return {
    embleme,
    croissant(c, f, p) {
      const a = Math.atan2(f.y2 - f.y, f.x2 - f.x); c.translate(entre(f.x, f.x2, p), entre(f.y, f.y2, p)); c.rotate(a); c.rotate(f.angle * 0.35); c.globalAlpha = fondu(p, 0.7);
      [[1, f.couleur], [0.72, f.couleur2]].forEach(([k, couleur]) => { const r = f.r * k; c.fillStyle = couleur; c.beginPath(); c.arc(0, 0, r, -1.35, 1.35); c.quadraticCurveTo(r * 0.75, 0, r * Math.cos(1.35), -r * Math.sin(1.35)); c.fill(); });
      c.globalAlpha *= 0.4; repeter(4, (i) => trait(c, [[-f.r * (0.5 + alea(i, f.graine)), (i - 1.5) * f.r * 0.4], [f.r * 0.2, (i - 1.5) * f.r * 0.36]], f.couleur, 4));
    },
    tornade(c, f, p) {
      const monte = borne(p * 4); c.globalAlpha = fondu(p, 0.7);
      repeter(9, (i) => { const k = i / 8; if (k > monte) return; const l = f.r * (0.28 + 0.72 * k), x = f.x + Math.sin(k * 7 - p * 18) * f.r * 0.12, y = f.sol - f.h * k; ovale(c, x, y, l, l * 0.26, i % 2 ? f.couleur : f.couleur2, 9 - k * 3); });
    },
    colonne(c, f, p) {
      const h = f.h * borne(p * 3.5), l = f.r * (1 - p * 0.55); c.globalAlpha = fondu(p, 0.55);
      [[1, f.couleur], [0.5, f.couleur2]].forEach(([k, couleur], j) => { const bords = [-1, 1].map((s) => Array.from({ length: 9 }, (_, i) => { const y = i / 8, o = 0.62 + 0.38 * Math.sin(y * 9 - p * 22 + s + j); return [f.x + s * l * k * o * (1 - y * 0.45), f.sol - h * y * (0.8 + 0.2 * k)]; })); polygone(c, [...bords[0], ...bords[1].reverse()], couleur); });
      ovale(c, f.x, f.sol, l * 1.2, l * 0.35, f.couleur, 5);
    },
    faille(c, f, p) {
      const long = f.r * borne(p * 2.6); c.globalAlpha = fondu(p);
      repeter(7, (i) => {
        const a = i / 7 * TOUR + alea(i, f.graine) * 0.5, points = Array.from({ length: 6 }, (_, k) => { const d = long * k / 5, e = (alea(i * 9 + k, f.graine) - 0.5) * 0.55 * (k ? 1 : 0); return [f.x + Math.cos(a + e) * d, f.sol + Math.sin(a + e) * d * 0.42]; });
        trait(c, points, f.couleur, 9 * (1 - p * 0.5)); trait(c, points, f.couleur2, 3);
      });
    },
    etoile(c, f, p) {
      const branches = 11, R = f.r * (0.35 + 0.75 * Math.sqrt(p)); c.globalAlpha = 1 - p;
      [[1, f.couleur], [0.55, f.couleur2]].forEach(([k, couleur]) => polygone(c, Array.from({ length: branches * 2 }, (_, i) => { const a = i / (branches * 2) * TOUR + f.graine, r = R * k * (i % 2 ? 0.42 : 0.75 + 0.45 * alea(i, f.graine)); return [f.x + Math.cos(a) * r, f.y + Math.sin(a) * r]; }), couleur));
    },
    taillade(c, f, p) {
      c.translate(f.x, f.y); c.scale(f.sens, 1); c.rotate(f.angle); c.globalAlpha = fondu(p, 0.45); const fin = f.r * (borne(p * 4) * 2 - 1), e = f.r * 0.17 * (1 - p);
      [[1, f.couleur], [0.42, f.couleur2]].forEach(([k, couleur]) => { c.fillStyle = couleur; c.beginPath(); c.moveTo(-f.r, 0); c.quadraticCurveTo((fin - f.r) / 2, -e * k * 2, fin, 0); c.quadraticCurveTo((fin - f.r) / 2, e * k * 2, -f.r, 0); c.fill(); });
    },
    fumee(c, f, p) {
      const etale = 0.35 + 0.65 * Math.sqrt(p);
      repeter(9, (i) => { const a = alea(i, f.graine) * TOUR, d = f.r * 0.62 * etale * Math.sqrt(alea(i + 40, f.graine)); c.globalAlpha = 0.62 * (1 - p); ovale(c, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.7 - p * 26, f.r * 0.42 * etale, f.r * 0.36 * etale, i % 3 ? f.couleur : f.couleur2); });
    },
    pointes(c, f, p) {
      c.globalAlpha = fondu(p, 0.75);
      repeter(6, (i) => { const k = (i - 2.5) / 2.5, h = f.h * (0.5 + 0.5 * alea(i, f.graine)) * (1 - Math.abs(k) * 0.35) * borne(p * 6 - alea(i + 9, f.graine) * 0.8), x = f.x + k * f.r * 0.8, l = f.r * 0.24, bout = x + k * h * 0.22; polygone(c, [[x - l, f.sol + 4], [bout, f.sol - h], [x + l, f.sol + 4]], f.couleur); polygone(c, [[x, f.sol + 4], [bout, f.sol - h], [x + l, f.sol + 4]], f.couleur2); });
    },
    rayon(c, f, p) {
      const q = borne(p * 5), bout = [entre(f.x, f.x2, q), entre(f.y, f.y2, q)], e = f.r * (p < 0.15 ? p / 0.15 : fondu(p, 0.55)) * (0.88 + 0.12 * Math.sin(p * 60)); if (e < 0.5) return;
      trait(c, [[f.x, f.y], bout], f.couleur, e * 2); trait(c, [[f.x, f.y], bout], f.couleur2, e * 0.95); ovale(c, bout[0], bout[1], e * 1.35, e * 1.35, f.couleur2);
    },
    dome(c, f, p) {
      const R = f.r * (0.25 + 0.75 * Math.sqrt(p)); c.beginPath(); c.arc(f.x, f.sol, R, Math.PI, TOUR); c.ellipse(f.x, f.sol, R, R * 0.3, 0, 0, Math.PI); c.closePath();
      c.globalAlpha = 0.28 * (1 - p); c.fillStyle = f.couleur; c.fill(); c.globalAlpha = 1 - p; c.strokeStyle = f.couleur2; c.lineWidth = 7 * (1 - p) + 1; c.stroke();
    },
    anneaux(c, f, p) {
      const x = entre(f.x, f.x2, p), y = entre(f.y, f.y2, p); c.globalAlpha = fondu(p, 0.5);
      repeter(3, (i) => { const r = f.r * (0.4 + 0.6 * p) * (1 - i * 0.24); ovale(c, x - i * 20 * f.sens, y, r * 0.42, r, i % 2 ? f.couleur2 : f.couleur, 8 - i * 2); });
    },
    comete(c, f, p) {
      const x = entre(f.x, f.x2, p), y = entre(f.y, f.y2, p), a = Math.atan2(f.y2 - f.y, f.x2 - f.x); c.translate(x, y); c.rotate(a);
      [[1, f.couleur, 0.55], [0.62, f.couleur2, 0.9]].forEach(([k, couleur, alpha]) => { c.globalAlpha = alpha; const r = f.r * k, q = r * (3.1 + Math.sin(p * 40) * 0.4); c.fillStyle = couleur; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-q * 0.4, r * 0.7, -q, 0); c.quadraticCurveTo(-q * 0.4, -r * 0.7, 0, -r); c.fill(); });
    },
    spirale(c, f, p) {
      c.globalAlpha = 1 - p; const R = f.r * (0.3 + 0.7 * borne(p * 1.6));
      repeter(3, (b) => trait(c, Array.from({ length: 14 }, (_, i) => { const k = i / 13, a = b / 3 * TOUR + k * 3.6 + p * 9 * f.sens; return [f.x + Math.cos(a) * R * k, f.sol + Math.sin(a) * R * k * 0.42]; }), b % 2 ? f.couleur2 : f.couleur, 8 * (1 - p * 0.6)));
    },
    aura(c, f, p) {
      const force = Math.sin(Math.PI * p), l = f.r * 0.82, lueur = c.createLinearGradient(0, f.sol, 0, f.sol - f.h); lueur.addColorStop(0, f.couleur + 'c0'); lueur.addColorStop(1, f.couleur + '00');
      c.globalAlpha = force * 0.7; c.fillStyle = lueur; c.fillRect(f.x - l, f.sol - f.h, l * 2, f.h); c.globalAlpha = force; ovale(c, f.x, f.sol, l, l * 0.32, f.couleur2, 3);
      repeter(8, (i) => { const v = (alea(i, f.graine) + p * 1.7) % 1, x = f.x + (alea(i + 9, f.graine) * 2 - 1) * l * 0.9; c.globalAlpha = force * (1 - v); trait(c, [[x, f.sol - f.h * v * 0.8], [x, f.sol - f.h * (v * 0.8 + 0.18)]], i % 2 ? f.couleur : f.couleur2, 3.5); });
    },
    appel(c, f, p) {
      repeter(16, (i) => { const a = (i + alea(i, f.graine) * 0.6) / 16 * TOUR, d = 1 - (p * 1.6 + alea(i + 20, f.graine)) % 1, x = Math.cos(a), y = Math.sin(a); c.globalAlpha = 0.9 * (1 - d * 0.6); trait(c, [[f.x + x * f.r * d, f.y + y * f.r * d], [f.x + x * f.r * Math.min(1, d + 0.2), f.y + y * f.r * Math.min(1, d + 0.2)]], i % 3 ? f.couleur : f.couleur2, 4); });
      c.globalAlpha = p; ovale(c, f.x, f.y, f.r * (1 - p * 0.85), f.r * (1 - p * 0.85), f.couleur2, 5); c.globalAlpha = p * 0.75; ovale(c, f.x, f.y, f.r * 0.24 * p, f.r * 0.24 * p, f.couleur2);
    },
    trace(c, f, p) {
      const bord = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TOUR, r = f.r * (0.62 + 0.34 * alea(i, f.graine)); return [f.x + Math.cos(a) * r, f.sol + Math.sin(a) * r * 0.42]; }), parti = fondu(p);
      c.globalAlpha = 0.6 * parti; polygone(c, bord, f.couleur); const chaud = borne(1 - p / 0.45);
      repeter(12, (i) => { const a = alea(i + 30, f.graine) * TOUR, d = f.r * 0.62 * Math.sqrt(alea(i + 50, f.graine)), x = f.x + Math.cos(a) * d, y = f.sol + Math.sin(a) * d * 0.42; c.globalAlpha = parti * (0.25 + 0.75 * chaud); trait(c, [[x - 5, y], [x + 4 + 6 * chaud, y + 2]], f.couleur2, 3); });
    },
    debris(c, f, p) {
      const t = 0.18 + 0.82 * Math.sqrt(p); c.globalAlpha = fondu(p, 0.7);
      repeter(14, (i) => { const a = alea(i, f.graine) * TOUR, v = f.r * (0.3 + 0.7 * alea(i + 12, f.graine)) * t, x = f.x + Math.cos(a) * v, y = f.y - (Math.sin(a) * 0.7 + 0.35) * v + f.r * 0.75 * p * p, g = (7 + 11 * alea(i + 24, f.graine)) * Math.min(1, f.r / 90) * (1 - p * 0.35), w = p * 9 * (alea(i + 36, f.graine) - 0.5) + i; polygone(c, [0, 2.1, 4.2].map((k) => [x + Math.cos(w + k) * g, y + Math.sin(w + k) * g]), i % 2 ? f.couleur : f.couleur2); });
    },
    nuee(c, f, p) {
      const x = entre(f.x, f.x2, p), y = entre(f.y, f.y2, p); c.globalAlpha = borne(p * 6) * fondu(p, 0.72);
      repeter(14, (i) => { const g = f.r * (0.12 + 0.1 * alea(i, f.graine)), cx = x + (alea(i + 15, f.graine) - 0.5) * f.r * 1.7 + Math.sin(p * 9 + i) * f.r * 0.1, cy = y + (alea(i + 30, f.graine) - 0.5) * f.r * 1.3 + Math.cos(p * 11 + i) * f.r * 0.1, bat = Math.sin(p * 34 + i * 1.9) * g * 0.6; trait(c, [[cx - g, cy - bat], [cx, cy], [cx + g, cy - bat]], i % 4 ? f.couleur : f.couleur2, 5); });
    },
    vortex(c, f, p) {
      const R = f.r * borne(p * 3 + 0.25); c.globalAlpha = fondu(p, 0.55) * 0.9;
      repeter(4, (b) => trait(c, Array.from({ length: 16 }, (_, i) => { const k = i / 15, a = b / 4 * TOUR - Math.log(k + 0.08) * 2.6 - p * 13; return [f.x + Math.cos(a) * R * k, f.y + Math.sin(a) * R * k]; }), b % 2 ? f.couleur2 : f.couleur, 9 * (1 - p * 0.4)));
      ovale(c, f.x, f.y, R * 0.18, R * 0.18, f.couleur2);
    },
    vague(c, f, p) {
      const x = entre(f.x, f.x2, p), y = entre(f.sol, f.sol2, p), l = f.r * 1.3, h = f.r * 1.5 * borne(p * 7), s = f.x2 < f.x ? -1 : 1, q = (a, b) => [x + s * a * l, y + 6 - b * h]; c.globalAlpha = fondu(p, 0.7) * 0.92;
      [[1, f.couleur], [0.72, f.couleur2]].forEach(([k, couleur], j) => { c.fillStyle = couleur; c.beginPath(); c.moveTo(...q(-1, 0)); c.quadraticCurveTo(...q(-0.2, 0.12 * k), ...q(0.12, 0.85 * k)); c.quadraticCurveTo(...q(0.45, 1.12 * k), ...q(0.86, 0.6 * k)); c.quadraticCurveTo(...q(0.42, 0.62 * k), ...q(0.62 - j * 0.2, 0)); c.closePath(); c.fill(); });
    },
    balafre(c, f, p) {
      const long = Math.hypot(f.x2 - f.x, f.y2 - f.y); if (long > 1) { c.translate((f.x + f.x2) / 2, (f.y + f.y2) / 2); c.rotate(Math.atan2(f.y2 - f.y, f.x2 - f.x)); } else { c.translate(f.x, f.y); c.scale(f.sens, 1); c.rotate(f.angle); }
      const L = long > 1 ? long / 2 : f.r, tete = L * (borne(p * 6) * 2 - 1), o = borne((p - 0.1) / 0.24) * fondu(p, 0.5), e = (long > 1 ? f.r : f.r * 0.3) * (0.08 + 0.5 * o), levres = [[-L, 0], [-L * 0.4, -e], [tete * 0.4, -e * 0.8], [tete, 0], [tete * 0.4, e * 0.8], [-L * 0.4, e], [-L, 0]];
      c.globalAlpha = 0.4 * fondu(p, 0.5); polygone(c, levres, f.couleur); c.globalAlpha = fondu(p, 0.5); trait(c, levres, f.couleur, 7); trait(c, levres, f.couleur2, 3);
    },
    bulles(c, f, p) {
      const h = f.h || f.r * 2;
      repeter(8, (i) => { const v = (alea(i, f.graine) + p * (0.6 + 0.5 * alea(i + 9, f.graine))) % 1, g = f.r * (0.12 + 0.12 * alea(i + 18, f.graine)), x = f.x + (alea(i + 27, f.graine) * 2 - 1) * f.r * 0.8 + Math.sin(p * 6 + i) * f.r * 0.08, y = f.sol - h * v; c.globalAlpha = Math.sin(v * Math.PI) * borne(p * 6) * fondu(p, 0.7); ovale(c, x, y, g, g, f.couleur + '55'); ovale(c, x, y, g, g, f.couleur, 3); ovale(c, x - g * 0.35, y - g * 0.35, g * 0.25, g * 0.25, f.couleur2); });
    },
    vitesse(c, f, p) {
      c.globalAlpha = 0.8 * fondu(p, 0.3);
      repeter(34, (i) => { const a = (i + alea(i, f.graine)) / 34 * TOUR, d = f.r * (0.42 + 0.36 * alea(i + 40, f.graine) - 0.1 * p), l = 0.011 + 0.02 * alea(i + 80, f.graine); polygone(c, [[f.x + Math.cos(a) * d, f.y + Math.sin(a) * d], [f.x + Math.cos(a - l) * f.r, f.y + Math.sin(a - l) * f.r], [f.x + Math.cos(a + l) * f.r, f.y + Math.sin(a + l) * f.r]], i % 3 ? f.couleur : f.couleur2); });
    },
    flash(c, f, p) {
      const k = 1 - p; c.globalAlpha = 0.9 * k; ovale(c, f.x, f.y, f.r * 0.32 * k, f.r * 0.32 * k, f.couleur2); [[1, 0.05], [0.05, 0.7]].forEach(([a, b]) => polygone(c, [[f.x - f.r * a, f.y], [f.x, f.y - f.r * b * k], [f.x + f.r * a, f.y], [f.x, f.y + f.r * b * k]], '#ffffff'));
    },
    cisaille(c, f, p) {
      repeter(9, (i) => { const t = (p - i * 0.062) / 0.44; if (t < 0 || t > 1) return; const a = alea(i, f.graine) * Math.PI + i * 0.7, x = f.x + (alea(i + 9, f.graine) - 0.5) * f.r * 0.62, y = f.y + (alea(i + 18, f.graine) - 0.5) * f.r * 0.62, l = f.r * (0.66 + 0.3 * alea(i + 27, f.graine)), b = l * (borne(t * 3) * 2 - 1), e = f.r * 0.085 * (1 - t), cos = Math.cos(a), sin = Math.sin(a), q = (u, v) => [x + u * cos - v * sin, y + u * sin + v * cos]; c.globalAlpha = fondu(t, 0.5); [[1, f.couleur], [0.45, f.couleur2]].forEach(([k, couleur]) => polygone(c, [q(-l, 0), q((b - l) / 2, -e * k), q(b, 0), q((b - l) / 2, e * k)], couleur)); });
    },
    braises(c, f, p) {
      c.globalAlpha = borne(p * 12) * fondu(p);
      repeter(20, (i) => { const v = alea(i, f.graine), t = borne(p * 1.25 - v * 0.2), g = f.r * (0.03 + 0.05 * alea(i + 20, f.graine)) * (1 - t * 0.55), x = f.x + ((alea(i + 40, f.graine) * 2 - 1) * (0.3 + 0.55 * t) + Math.sin(t * 7 + i) * 0.09) * f.r, y = f.y + (0.72 - (0.7 + 0.9 * v) * (1 - (1 - t) ** 2)) * f.r; trait(c, [[x, y], [x, y + g * 4]], f.couleur, g * 0.8); polygone(c, [[x - g, y], [x, y - g], [x + g, y], [x, y + g]], f.couleur2); });
    },
    rubans(c, f, p) {
      c.globalAlpha = fondu(p, 0.7);
      repeter(4, (i) => { const tete = borne((p * 3.4 - i * 0.22) / 2.2) * 2 - 1, queue = Math.max(-1, tete - 1.3); if (tete <= -0.98) return; const points = Array.from({ length: 12 }, (_, k) => { const x = entre(queue, tete, k / 11); return [f.x + x * f.r * f.sens, f.y + ((i - 1.5) * 0.36 + Math.sin(x * 3.4 + i * 2.1 - p * 5) * 0.2) * f.r]; }); trait(c, points, f.couleur, f.r * 0.1); trait(c, points.slice(4), f.couleur2, f.r * 0.045); });
    },
    brisure(c, f, p) {
      const R = f.r * (0.3 + 0.7 * Math.sqrt(p)); c.globalAlpha = fondu(p, 0.5);
      repeter(15, (i) => { const a = (i + 0.5) / 15 * TOUR + f.graine, d = 0.1 + 0.45 * alea(i, f.graine) + 0.2 * p, l = d + 0.22 + 0.42 * alea(i + 15, f.graine), m = d + (l - d) * 0.3, e = (l - d) * 0.24, cos = Math.cos(a), sin = Math.sin(a), q = (u, v) => [f.x + (u * cos - v * sin) * R, f.y + (u * sin + v * cos) * R]; polygone(c, [q(d, 0), q(m, -e), q(l, 0), q(m, e)], f.couleur); polygone(c, [q(d, 0), q(m, -e), q(l, 0)], f.couleur2); });
    },
    salve(c, f, p) {
      repeter(7, (i) => { const t = (p - i * 0.085) / 0.46; if (t < 0 || t > 1) return; const x = f.x + (alea(i, f.graine) - 0.5) * 1.15 * f.r, y = f.y + (alea(i + 7, f.graine) - 0.5) * 1.15 * f.r, r = f.r * (0.3 + 0.18 * alea(i + 14, f.graine)) * (0.45 + 0.6 * Math.sqrt(t)); c.globalAlpha = 1 - t * t; [[1, f.couleur], [0.56, f.couleur2]].forEach(([k, couleur]) => polygone(c, Array.from({ length: 14 }, (_, n) => { const a = n / 14 * TOUR + i, d = r * k * (n % 2 ? 0.5 : 1); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), couleur)); });
    },
    gouttes(c, f, p) {
      c.globalAlpha = 1 - p; ovale(c, f.x, f.y + f.r * 0.62, f.r * (0.2 + 0.75 * p), f.r * (0.07 + 0.27 * p), f.couleur2, 5 * (1 - p) + 1); c.globalAlpha = fondu(p, 0.72);
      repeter(16, (i) => { const w = Math.PI * (0.14 + 0.72 * alea(i, f.graine)), v = 0.75 + 0.85 * alea(i + 16, f.graine), g = f.r * (0.045 + 0.06 * alea(i + 32, f.graine)) * (1 - p * 0.4), x = f.x + Math.cos(w) * v * p * 1.1 * f.r, y = f.y + (0.6 - Math.sin(w) * v * p * 1.9 + 2.1 * p * p) * f.r; ovale(c, x, y, g, g * 1.35, f.couleur); ovale(c, x - g * 0.3, y - g * 0.4, g * 0.4, g * 0.5, f.couleur2); });
    },
    decharge(c, f, p) {
      const image = Math.floor(p * 9); c.globalAlpha = fondu(p, 0.5);
      repeter(5, (i) => { const a = i / 5 * TOUR + alea(image, f.graine) * 2, points = Array.from({ length: 5 }, (_, k) => { const d = f.r * k / 4, e = (alea(i * 7 + k + image * 31, f.graine) - 0.5) * 1.1; return [f.x + Math.cos(a + e) * d, f.y + Math.sin(a + e) * d]; }); trait(c, points, f.couleur, 7); trait(c, points, f.couleur2, 2.5); });
    },
  };
})(typeof EMBLEMES !== 'undefined' ? EMBLEMES : null);
