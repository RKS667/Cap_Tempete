// Les petits riens du sol : galets, coquillages, fleurs, feuilles, feles, flaques. Peints a plat sur l'image du sol, toujours aux memes places. Globale DETAILS_SOL.
var DETAILS_SOL = (function (X) {
  'use strict';

  const N = X.N, OMBRE = 'rgba(24,18,38,0.32)', PART = { dehors: 0.2, dedans: 0.05 }, LOIN = 7; // PART : part des cases qui en portent un ; LOIN : en cases, jusqu'ou l'on sent la mer

  // --- dessiner ------------------------------------------------------------------------------------------
  /** Un petit dessin fait de lettres, avec son ombre. couleurs : une par lettre ; le point est vide. */
  function tampon(c, x, y, lignes, couleurs, ombre = true) {
    if (ombre) { c.fillStyle = OMBRE; lignes.forEach((l, j) => [...l].forEach((s, i) => { if (s !== '.') c.fillRect(x + i + 1, y + j + 1, 1, 1); })); }
    lignes.forEach((l, j) => [...l].forEach((s, i) => { if (s === '.') return; c.fillStyle = couleurs[s]; c.fillRect(x + i, y + j, 1, 1); }));
  }
  const tirer = (d, l) => l[Math.floor(d() * l.length)], entre = (d, a, b) => a + Math.floor(d() * (b - a + 1));
  function galet(c, x, y, l, r) {
    const h = l > 4 ? 3 : 2, n = r.length - 1; c.fillStyle = OMBRE; c.fillRect(x + 1, y + h, l, 1); c.fillRect(x + l, y + 1, 1, h - 1); c.fillStyle = r[0]; c.fillRect(x, y + 1, l, h - 1); c.fillStyle = r[Math.min(n, 2)]; c.fillRect(x, y + 1, l - 1, Math.max(1, h - 2)); c.fillRect(x + 1, y, l - 2, 1); c.fillStyle = r[n]; c.fillRect(x + 1, y, Math.max(1, l - 3), 1);
  }
  /** Une tache ronde aux bords casses. rx, ry : ses rayons ; teinte : une couleur, ou une fonction de la distance au bord. */
  function flaquer(c, x, y, rx, ry, d, teinte) { const phase = d() * 6; for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const a = Math.atan2(j, i), r = Math.hypot(i / rx, j / ry) + Math.sin(a * 3 + phase) * 0.12 + Math.sin(a * 5 + phase * 2) * 0.07; if (r > 0.95) continue; c.fillStyle = typeof teinte === 'function' ? teinte(r, i, j) : teinte; c.fillRect(x + i, y + j, 1, 1); } }

  // --- les details --------------------------------------------------------------------------------------------
  // f(c, x, y, d, k) : c la toile, x, y le milieu de la case, d le hasard, k les couleurs du lieu { sol, pierre, herbe }
  const PETALES = [['#ffffff', '#ffd84a'], ['#ffe066', '#e8952a'], ['#ff9cc0', '#ffe066'], ['#a9c8ff', '#ffe066'], ['#ffffff', '#f0a830']], FEUILLES = [['#c8823a', '#8c5228'], ['#b85a34', '#7c3824'], ['#d8a848', '#987028']];
  const DETAILS = {
    galets(c, x, y, d, { pierre }) { for (let i = entre(d, 2, 4); i > 0; i--) galet(c, x + entre(d, -10, 7), y + entre(d, -8, 7), entre(d, 3, 6), pierre); },
    coquille(c, x, y, d) { const [a, b] = tirer(d, [['#f8e8d4', '#d89c84'], ['#ffe0d8', '#e08c98'], ['#fff4e0', '#c8a878']]); tampon(c, x + entre(d, -8, 3), y + entre(d, -8, 4), ['.abb.', 'ababb', 'abaab', '.bbb.', '..b..'], { a, b }); if (d() < 0.5) tampon(c, x + entre(d, -10, 8), y + entre(d, 2, 9), ['.a.', 'aba', '.b.'], { a, b }); },
    etoile(c, x, y, d) { const [o, p] = tirer(d, [['#dc6c40', '#f8b07c'], ['#d85870', '#f8a8a8'], ['#d89030', '#f8d070']]); tampon(c, x - 4 + entre(d, -5, 5), y - 4 + entre(d, -5, 5), ['....o....', '....o....', '...opo...', 'ooopppooo', '.oopopoo.', '..ooooo..', '..oo.oo..', '.oo...oo.', '.o.....o.'], { o, p }); },
    algue(c, x, y, d) { const [a, b] = tirer(d, [['#2c5c40', '#4c8c50'], ['#5c4a2c', '#8c7040']]); for (let k = 0; k < 3; k++) { const X0 = x + entre(d, -9, 1), Y0 = y - 5 + k * 5, p = d() * 6; for (let i = 0; i < 9; i++) { const j = Math.round(Math.sin(i * 0.8 + p) * 1.6); c.fillStyle = a; c.fillRect(X0 + i, Y0 + j + 1, 1, 1); c.fillStyle = b; c.fillRect(X0 + i, Y0 + j, 1, 1); } } },
    brindille(c, x, y, d) { const t = tirer(d, [['b......b.', '.bb.bb...', '...bb.bbb', '..b......'], ['.......bb', 'bb..bbb..', '..bbb....', '....b....', '.....b...']]); tampon(c, x + entre(d, -10, 1), y + entre(d, -8, 6), t, { b: '#6c4a30' }); },
    rides(c, x, y, d, { sol }) { const n = sol.length - 1; for (let k = 0; k < 3; k++) { const X0 = x - 11 + entre(d, -2, 4), l = entre(d, 12, 20), Y0 = y - 7 + k * 6, p = d() * 6; for (let i = 0; i < l; i++) { const j = Math.round(Math.sin(i * 0.33 + p) * 1.4); c.fillStyle = sol[Math.max(0, n - 3)]; c.fillRect(X0 + i, Y0 + j + 1, 1, 1); c.fillStyle = sol[n]; c.fillRect(X0 + i, Y0 + j, 1, 1); } } },
    pas(c, x, y, d) { const long = d() < 0.5, sens = d() < 0.5 ? 1 : -1; c.fillStyle = 'rgba(40,26,30,0.26)'; for (let i = 0; i < 4; i++) { const a = -12 + i * 7, b = (i % 2 ? 2 : -2); if (long) c.fillRect(x + a * sens, y + b, 3, 2); else c.fillRect(x + b, y + a * sens, 2, 3); } },
    os(c, x, y, d) { tampon(c, x + entre(d, -8, 0), y + entre(d, -8, 5), ['ww.....ww', 'wwwwwwwww', '.vvvvvvv.', 'wv.....wv'], { w: '#f4ecd8', v: '#c8b898' }); },
    fleurs(c, x, y, d) { const [p, m] = tirer(d, PETALES); for (let i = entre(d, 3, 6); i > 0; i--) tampon(c, x + entre(d, -13, 10), y + entre(d, -12, 10), ['.p.', 'pmp', '.p.'], { p, m }); },
    touffe(c, x, y, d, { herbe }) { const n = herbe.length - 1, l = herbe[n], m = herbe[Math.max(0, n - 2)], s = herbe[0]; for (let i = entre(d, 1, 2); i > 0; i--) tampon(c, x + entre(d, -11, 4), y + entre(d, -10, 6), ['..l...l', 'l.l.l.l', '.mm.mm.', '.smmsm.', '..sss..'], { l, m, s }); },
    champignons(c, x, y, d) { const [r, w] = tirer(d, [['#c8402c', '#fff0d8'], ['#b07840', '#f0d8a8']]); for (let i = entre(d, 1, 3); i > 0; i--) tampon(c, x + entre(d, -10, 6), y + entre(d, -9, 6), ['.rrr.', 'rwrrw', 'rrrrr', '..v..', '..v..'], { r, w, v: '#f4e4c8' }); },
    feuille(c, x, y, d) { const [a, b] = tirer(d, FEUILLES); for (let i = entre(d, 1, 3); i > 0; i--) tampon(c, x + entre(d, -12, 8), y + entre(d, -11, 9), tirer(d, [['..ab', '.aab', 'aab.', 'b...'], ['ab..', 'aab.', '.aab', '...b'], ['.aa.', 'aabb', '.b..']]), { a, b }); },
    petales(c, x, y, d) { for (let i = entre(d, 5, 10); i > 0; i--) { const X0 = x + entre(d, -15, 14), Y0 = y + entre(d, -15, 14); c.fillStyle = OMBRE; c.fillRect(X0 + 1, Y0 + 1, 2, 1); c.fillStyle = tirer(d, ['#ffc8dc', '#ffb0cc', '#fff0f4']); c.fillRect(X0, Y0, 2, 1); if (d() < 0.5) c.fillRect(X0 + (d() < 0.5 ? 0 : 1), Y0 + 1, 1, 1); } },
    /** Une fele : un trait casse, sa levre eclairee. */
    fissure(c, x, y, d, { sol }) { let X0 = x + entre(d, -10, -4), Y0 = y + entre(d, -8, 8); const sens = Y0 > y ? -1 : 1, trait = []; for (let i = entre(d, 12, 20); i > 0; i--) { trait.push([X0, Y0]); X0 += d() < 0.82 ? 1 : 0; Y0 += d() < 0.42 ? sens : 0; } c.fillStyle = sol[sol.length - 1]; trait.forEach(([a, b]) => c.fillRect(a, b + 1, 1, 1)); c.fillStyle = sol[0]; trait.forEach(([a, b], i) => { c.fillRect(a, b, 1, 1); if (i % 6 === 3) c.fillRect(a, b - sens, 1, 1); }); },
    fele(c, x, y, d) { for (let k = 0; k < 3; k++) { let X0 = x, Y0 = y; const a = d() * 6.28; for (let i = 0; i < entre(d, 7, 13); i++) { X0 += Math.cos(a) + (d() - 0.5) * 1.4; Y0 += Math.sin(a) + (d() - 0.5) * 1.4; c.fillStyle = i < 5 ? '#ffffff' : 'rgba(255,255,255,0.6)'; c.fillRect(Math.round(X0), Math.round(Y0), 1, 1); } } },
    gravats(c, x, y, d, { pierre }) { for (let i = entre(d, 3, 6); i > 0; i--) { const X0 = x + entre(d, -10, 8), Y0 = y + entre(d, -8, 8), l = entre(d, 2, 5), h = entre(d, 2, 3); c.fillStyle = OMBRE; c.fillRect(X0 + 1, Y0 + 1, l, h); c.fillStyle = pierre[1]; c.fillRect(X0, Y0, l, h); c.fillStyle = pierre[pierre.length - 1]; c.fillRect(X0, Y0, l, 1); } },
    /** Une flaque : le ciel dedans, un reflet en travers. */
    flaque(c, x, y, d) { const rx = entre(d, 9, 13), ry = entre(d, 5, 7); flaquer(c, x, y, rx, ry, d, (r, i, j) => (r > 0.8 ? '#4c6078' : (i + j * 2 + 40) % 11 < 2 && r < 0.6 ? '#d4e8f0' : j < 0 ? '#7898b0' : '#6484a0')); },
    tache(c, x, y, d) { flaquer(c, x + entre(d, -4, 4), y + entre(d, -4, 4), entre(d, 6, 11), entre(d, 4, 7), d, 'rgba(24,14,16,0.2)'); },
    rafistolage(c, x, y, d, { sol }) { const n = sol.length - 1, X0 = x + entre(d, -9, 2), Y0 = y - 11 + entre(d, -2, 4), h = entre(d, 15, 21); c.fillStyle = OMBRE; c.fillRect(X0 + 1, Y0 + 1, 8, h); c.fillStyle = sol[0]; c.fillRect(X0, Y0, 8, h); c.fillStyle = sol[Math.max(1, n - 1)]; c.fillRect(X0 + 1, Y0 + 1, 6, h - 2); c.fillStyle = sol[n]; c.fillRect(X0 + 1, Y0 + 1, 1, h - 2); c.fillStyle = sol[1]; c.fillRect(X0 + 4, Y0 + 5, 1, h - 11); c.fillStyle = '#2a2024'; [[2, 2], [5, 2], [2, h - 3], [5, h - 3]].forEach(([a, b]) => c.fillRect(X0 + a, Y0 + b, 1, 1)); },
    paille(c, x, y, d) { for (let i = entre(d, 6, 11); i > 0; i--) { const X0 = x + entre(d, -11, 6), Y0 = y + entre(d, -9, 8), l = entre(d, 3, 6), p = tirer(d, [0, 0.5, -0.5, 1]); c.fillStyle = tirer(d, ['#e8c860', '#c89c40', '#f4e090']); for (let k = 0; k < l; k++) c.fillRect(X0 + k, Math.round(Y0 + k * p), 1, 1); } },
    grille(c, x, y) { const X0 = x - 9, Y0 = y - 6; c.fillStyle = '#17141c'; c.fillRect(X0, Y0, 18, 12); c.fillStyle = '#5c5a68'; c.fillRect(X0, Y0, 18, 1); c.fillRect(X0, Y0, 1, 12); for (let i = 2; i < 17; i += 3) { c.fillStyle = '#6c6a78'; c.fillRect(X0 + i, Y0 + 2, 1, 8); c.fillStyle = '#34323e'; c.fillRect(X0 + i + 1, Y0 + 2, 1, 8); } },
    monticule(c, x, y, d, { sol }) { const n = sol.length - 1, rx = entre(d, 6, 10), ry = entre(d, 3, 5); flaquer(c, x, y + 1, rx, ry, d, sol[Math.max(0, n - 3)]); flaquer(c, x - 1, y - 1, rx - 1, ry - 1, d, sol[n]); },
    oiseau(c, x, y, d) { const a = d() * 6.28; c.fillStyle = 'rgba(70,96,130,0.5)'; for (let i = 0; i < 5; i++) { const X0 = Math.round(x + Math.cos(a) * (i - 2) * 6), Y0 = Math.round(y + Math.sin(a) * (i - 2) * 6 + (i % 2 ? 2 : 0)); [[0, 0], [-1, -1], [1, -1], [0, 1]].forEach(([p, q]) => c.fillRect(X0 + p, Y0 + q, 1, 1)); } },
    braises(c, x, y, d) { for (let i = entre(d, 4, 8); i > 0; i--) { const X0 = x + entre(d, -10, 10), Y0 = y + entre(d, -9, 9); c.fillStyle = '#1c1014'; c.fillRect(X0 - 1, Y0, 4, 2); c.fillStyle = tirer(d, ['#ff7a2c', '#ffb04a', '#d8481c']); c.fillRect(X0, Y0, 2, 1); } },
  };

  // --- ou les mettre --------------------------------------------------------------------------------------------
  const herbeux = (k) => k.herbeux, marin = (k) => k.mer <= LOIN, rive = (k) => k.mer <= 2, mouille = (k) => k.humide || rive(k);
  /** Par motif du sol : le detail, son poids, et sa condition. */
  const CHOIX = {
    sable: [['galets', 5], ['rides', 5], ['brindille', 2], ['pas', 2], ['coquille', 4, marin], ['etoile', 2, marin], ['algue', 4, rive], ['os', 1, (k) => !marin(k)], ['touffe', 1, herbeux]],
    terre: [['galets', 6], ['pas', 2], ['brindille', 2], ['touffe', 5, herbeux], ['feuille', 2, herbeux], ['fissure', 1]],
    herbe: [['fleurs', 7], ['touffe', 3], ['galets', 2], ['champignons', 1], ['feuille', 1]],
    dalle: [['fissure', 5], ['touffe', 3, herbeux], ['feuille', 2, herbeux], ['gravats', 1], ['tache', 1], ['flaque', 3, mouille]],
    roche: [['galets', 5], ['fissure', 4], ['gravats', 3], ['flaque', 1, mouille]],
    planche: [['tache', 3], ['rafistolage', 3], ['paille', 1, (k) => !k.dedans]],
    neige: [['monticule', 6], ['oiseau', 3], ['brindille', 1]], glace: [['fele', 1]], carreau: [], tole: [['tache', 3], ['grille', 2]],
  };
  /** Ce que certains climats ajoutent. */
  const EN_PLUS = { volcan: { roche: [['braises', 5]], terre: [['braises', 4]] } };

  /**
   * Peint les details d'un lieu. cases : [{ x, y, motif, rampe, mer }] ; x, y : le coin de la case dans l'image ; mer : cases jusqu'a l'eau.
   * a : l'ambiance ; a.details === false : rien ici ; un objet { motif: [...] } remplace les choix du motif.
   */
  function peindre(c, cases, a) {
    if (a.details === false) return; const perso = a.details || {}, plus = EN_PLUS[a.volcan ? 'volcan' : ''] || {}, vert = a.sols.herbe && a.sols.herbe[0] === 'herbe', pierre = ['dalle', 'roche', 'carreau'].includes((a.sols.dalle || [])[0]) ? a.sols.dalle[1] : a.cote, part = a.dedans ? PART.dedans : PART.dehors, humide = Boolean(a.air && a.air[1] === 'pluie');
    cases.forEach(({ x, y, motif, rampe, mer, cle }) => {
      const d = X.des(cle * 7919 + 17); d(); if (d() > part) return; const k = { sol: rampe, pierre, herbe: vert ? a.sols.herbe[1] : ['#4a4a2c', '#6c6838', '#948c48', '#c0b464'], herbeux: vert, mer, humide, dedans: Boolean(a.dedans) };
      const l = [...(perso[motif] || CHOIX[motif] || []), ...(plus[motif] || [])].filter(([, , si]) => !si || si(k)), total = l.reduce((n, [, p]) => n + p, 0); if (!total) return;
      let r = d() * total; const [nom] = l.find(([, p]) => (r -= p) < 0) || l[0]; DETAILS[nom](c, x + N / 2 + entre(d, -4, 4), y + N / 2 + entre(d, -4, 4), d, k);
    });
  }
  return { peindre, NOMS: Object.keys(DETAILS), CHOIX, LOIN };
})(TEXTURES);
if (typeof module !== 'undefined') module.exports = DETAILS_SOL;
