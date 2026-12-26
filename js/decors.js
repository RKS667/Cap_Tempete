// Decors originaux, peints par le code : un par type d'ile, plus les petits navires de la carte marine.
var DECORS = (function (R, N) {
  'use strict';

  const L = 1280, H = 720, HORIZON = 296;
  const PALETTES = {
    plage: { ciel: ['#2f8fa8', '#f6dfae'], astre: '#fff2c2', loin: '#6da695', mer: '#2b8791', sol: '#e6cb92', ombre: '#c9a566', grille: '#7a5a2c', props: 'palmier' },
    jungle: { ciel: ['#1f5c57', '#cfe0a0'], astre: '#f4f0bf', loin: '#3f7a5b', mer: '#2c6f68', sol: '#8fa35a', ombre: '#6a7f3f', grille: '#33421c', props: 'arbre', air: { couleur: '#d6e58a', vy: 0.5, vx: 0.6, n: 26 } },
    port: { ciel: ['#1d2f52', '#e79a6b'], astre: '#ffd9a0', loin: '#3f4668', mer: '#2a4a68', sol: '#a98a6b', ombre: '#80644b', grille: '#3b2a1d', props: 'lanterne' },
    neige: { ciel: ['#6f93ad', '#eef2ee'], astre: '#ffffff', loin: '#a9bfcb', mer: '#5f8aa0', sol: '#e9eeee', ombre: '#c2d0d6', grille: '#54707f', props: 'cristal', air: { couleur: '#ffffff', vy: 1.3, vx: -0.7, n: 60 } },
    ruines: { ciel: ['#4a4a78', '#f0c58f'], astre: '#fff0c9', loin: '#7b7693', mer: '#4a6584', sol: '#b9ab8d', ombre: '#94866a', grille: '#463d2c', props: 'colonne' },
    desert: { ciel: ['#d98a48', '#fbe3a8'], astre: '#fffbe0', loin: '#d9a261', mer: '#c98d4c', sol: '#ecc27a', ombre: '#cf9d54', grille: '#7d5420', props: 'cactus', air: { couleur: '#f7dca4', vy: 0.15, vx: 2.6, n: 34 } },
    volcan: { ciel: ['#2a1620', '#c2492b'], astre: '#ffb35c', loin: '#4a2430', mer: '#a8391f', sol: '#5d4a49', ombre: '#423334', grille: '#e8a077', props: 'roche', air: { couleur: '#ffb04d', vy: -1.1, vx: 0.4, n: 44 } },
    tempete: { ciel: ['#141a36', '#7f86a8'], astre: '#dfe7ff', loin: '#2b3357', mer: '#28406a', sol: '#6d7590', ombre: '#4f5672', grille: '#dfe4f5', props: 'mat', air: { couleur: '#cdd9ff', vy: 5, vx: -3, n: 70 } },
    mouillage: { ciel: ['#3a92b8', '#f4e3b8'], astre: '#fff2c2', loin: '#74b0a8', mer: '#2a93a8', sol: '#c9b58e', ombre: '#a08a64', grille: '#5a4a2c', props: 'arbre' },
    grotte: { ciel: ['#0c1022', '#2b3560'], astre: '#9fd8ff', loin: '#1e2648', mer: '#14406a', sol: '#5a6488', ombre: '#3c4566', grille: '#c3d0f5', props: 'cristal', air: { couleur: '#8fdcff', vy: -0.2, vx: 0.1, n: 22 } },
    // abordages : deux ponts bord a bord. fond : la mer au premier plan
    large: { ciel: ['#2f86b8', '#eef3d6'], astre: '#fff6d8', loin: '#8dbcc2', mer: '#2b87a0', fond: '#155a7a', sol: '#b18a59', ombre: '#8a6640', grille: '#4a2f1c', navire: true },
    largesoir: { ciel: ['#2b2458', '#f0a070'], astre: '#ffdca6', loin: '#6b4c78', mer: '#4a4682', fond: '#1f2454', sol: '#a4774c', ombre: '#744d36', grille: '#38201a', navire: true, air: { couleur: '#ffd9a0', vy: -0.25, vx: 0.7, n: 22 } },
  };

  // --- perspective du terrain : la meme pour les decors et pour le combat -----
  const zoom = (y) => 0.86 + 0.09 * y;
  /** Point de l'ecran ou tombe le centre de la case (x, y). */
  const sol = (x, y) => ({ x: 640 + (x - 3.5) * 126 * zoom(y), y: 374 + 56 * y + 4 * y * y });

  function hasard(graine) { let g = graine | 0; return () => { const t = R.tirage(g); g = t.graine; return t.valeur; }; }

  function forme(c, points, couleur) { c.fillStyle = couleur; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }
  function rond(c, x, y, rx, ry, couleur) { c.fillStyle = couleur; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }

  // --- elements : dessines autour de (0, 0), pied au sol ---------------------
  const PROPS = {
    palmier(c, des) {
      c.strokeStyle = '#7b5530'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -80, 34, -150); c.stroke();
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.02 + i * 0.16) + des() * 0.1, x = 34 + Math.cos(a) * 92, y = -150 + Math.sin(a) * 46 + 26;
        c.fillStyle = i % 2 ? '#3f7d4c' : '#2f6a43'; c.beginPath(); c.moveTo(34, -152);
        c.quadraticCurveTo(34 + Math.cos(a) * 60, -182 + Math.sin(a) * 40, x, y); c.quadraticCurveTo(34 + Math.cos(a) * 46, -150 + Math.sin(a) * 26, 34, -152); c.fill();
      }
    },
    arbre(c, des) {
      forme(c, [[-13, 0], [-7, -110], [9, -110], [15, 0]], '#4b3a26');
      [[-38, -120, 46], [30, -128, 50], [-4, -162, 56]].forEach(([x, y, r], i) => rond(c, x, y, r, r * 0.78, ['#2f5d3a', '#3a6d3f', '#4b8247'][i]));
      const y = -74 - des() * 14; c.strokeStyle = '#2b2116'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, -96); c.lineTo(-34, y); c.stroke();
      forme(c, [[-46, y + 24], [-40, y], [-28, y], [-22, y + 24]], '#b98b3a');
    },
    lanterne(c) {
      c.fillStyle = '#2c2430'; c.fillRect(-4, -150, 8, 150); c.fillRect(-4, -150, 40, 6);
      const g = c.createRadialGradient(34, -124, 2, 34, -124, 62); g.addColorStop(0, 'rgba(255,214,130,.9)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      c.fillStyle = g; c.fillRect(-30, -188, 128, 128); c.fillStyle = '#ffe3a0'; c.fillRect(26, -136, 16, 22); c.fillStyle = '#2c2430'; c.fillRect(23, -140, 22, 5); c.fillRect(23, -115, 22, 5);
    },
    cristal(c, des) {
      [[-30, 52, 15], [6, 104, 21], [38, 66, 16]].forEach(([x, h, l]) => {
        const p = (des() - 0.5) * 16; forme(c, [[x - l, 0], [x - l * 0.6 + p, -h * 0.75], [x + p, -h], [x + l, 0]], '#d5e4ea'); forme(c, [[x + p, -h], [x + l, 0], [x + l * 0.1, 0]], '#a9c4d1');
      });
    },
    colonne(c, des) {
      const h = 70 + des() * 80; c.fillStyle = '#d8ccae'; c.fillRect(-18, -h, 36, h); c.fillStyle = '#b3a584'; c.fillRect(6, -h, 12, h); c.fillRect(-26, -10, 52, 10);
      forme(c, [[-18, -h], [-6, -h - 12], [4, -h - 3], [18, -h - 14], [18, -h + 4], [-18, -h + 4]], '#d8ccae');
      c.strokeStyle = '#6f8f55'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -h); c.quadraticCurveTo(-26, -h * 0.6, -12, -h * 0.3); c.stroke();
    },
    cactus(c) {
      c.strokeStyle = '#5d8350'; c.lineCap = 'round'; c.lineWidth = 24; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -100); c.stroke();
      c.lineWidth = 15; c.beginPath(); c.moveTo(0, -44); c.lineTo(-32, -44); c.lineTo(-32, -76); c.moveTo(0, -30); c.lineTo(30, -30); c.lineTo(30, -58); c.stroke();
    },
    roche(c, des) {
      const h = 80 + des() * 60; forme(c, [[-50, 0], [-26, -h * 0.7], [-4, -h], [20, -h * 0.6], [52, 0]], '#33262a'); forme(c, [[-4, -h], [20, -h * 0.6], [52, 0], [8, 0]], '#241a1e');
      c.strokeStyle = '#ff7a35'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -h * 0.8); c.lineTo(-16, -h * 0.5); c.lineTo(-4, -h * 0.3); c.lineTo(-12, 0); c.stroke();
    },
    mat(c, des) {
      const p = (des() - 0.5) * 0.5; c.save(); c.rotate(p); c.fillStyle = '#3a3038'; c.fillRect(-7, -170, 14, 176); c.fillRect(-54, -138, 108, 8);
      forme(c, [[-50, -130], [46, -130], [30, -70], [10, -92], [-12, -58], [-40, -84]], '#8b90a8'); c.restore();
    },
  };

  function relief(c, des, y, hauteur, couleur) {
    const pts = [[0, y]]; let x = 0;
    while (x < L) { const l = 90 + des() * 150, h = hauteur * (0.35 + des() * 0.65); pts.push([x + l * 0.3, y - h * 0.8], [x + l * 0.5, y - h], [x + l * 0.75, y - h * 0.6]); x += l; }
    pts.push([L, y]); forme(c, pts, couleur);
  }

  function peindreCiel(c, p, des, biome) {
    const g = c.createLinearGradient(0, 0, 0, HORIZON + 30); g.addColorStop(0, p.ciel[0]); g.addColorStop(1, p.ciel[1]); c.fillStyle = g; c.fillRect(0, 0, L, HORIZON + 30);
    const ax = 240 + des() * 800, halo = c.createRadialGradient(ax, 170, 10, ax, 170, 230); halo.addColorStop(0, p.astre); halo.addColorStop(0.18, p.astre + '99'); halo.addColorStop(1, p.astre + '00');
    c.fillStyle = halo; c.fillRect(ax - 240, 0, 480, 420);
    if (biome === 'tempete') {
      for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(190,200,235,${0.07 + i * 0.012})`; c.lineWidth = 26 - i * 2; c.beginPath(); c.ellipse(640, 120, 640 - i * 66, 150 - i * 15, 0.04, i * 0.7, i * 0.7 + 4.9); c.stroke(); }
      return;
    }
    c.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) { const x = des() * L, y = 60 + des() * 130, s = 0.6 + des() * 0.8; [[-44, 6, 40, 13], [0, 0, 56, 20], [46, 7, 38, 12]].forEach(([dx, dy, rx, ry]) => rond(c, x + dx * s, y + dy * s, rx * s, ry * s, p.astre)); }
    c.globalAlpha = 1;
  }

  function peindreSol(c, p, des) {
    const g = c.createLinearGradient(0, HORIZON, 0, H); g.addColorStop(0, p.sol); g.addColorStop(1, p.ombre);
    const pts = [[0, H], [0, HORIZON + 52]]; for (let x = 0; x <= L; x += 64) pts.push([x, HORIZON + 40 + des() * 14]); pts.push([L, H]); forme(c, pts, g);
    c.globalAlpha = 0.35;
    for (let i = 0; i < 190; i++) { const y = HORIZON + 66 + des() ** 0.8 * 350, s = (y - HORIZON) / 300; rond(c, des() * L, y, (6 + des() * 22) * s, (1.5 + des() * 2.5) * s, des() < 0.5 ? p.ombre : p.sol); }
    c.globalAlpha = 1;
  }

  // --- deux navires bord a bord ----------------------------------------------
  const TOILE = ['#d9c79d', '#efe3c3', '#fbf4de'], NEUTRE = { teinte: '#8b6a45', embleme: 'aucun' }, HAUT_PONT = -0.5, BAS_PONT = 3.5;
  function peindreMer(c, p, des) {
    const g = c.createLinearGradient(0, HORIZON, 0, H); g.addColorStop(0, p.mer); g.addColorStop(1, p.fond); c.fillStyle = g; c.fillRect(0, HORIZON, L, H - HORIZON);
    c.strokeStyle = p.astre; c.lineCap = 'round'; for (let i = 0; i < 170; i++) { const y = HORIZON + 6 + des() ** 1.5 * 400, s = (y - HORIZON) / 260 + 0.2, x = des() * L; c.globalAlpha = 0.12 + des() * 0.3; c.lineWidth = 1 + s * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14 * s, y - 5 * s, x + 30 * s, y); c.stroke(); } c.globalAlpha = 1;
  }
  /** Une coque, du bord exterieur de l'ecran jusqu'au vide entre les deux navires. cote : -1 a gauche, 1 a droite. */
  function peindreCoque(c, p, cote, { teinte, embleme }) {
    const x = (v) => (cote < 0 ? v : 7 - v), bord = 2.5, pt = (v, y) => { const q = sol(x(v), y); return [q.x, q.y]; }, loin = cote < 0 ? -40 : L + 40, [hx, hy] = pt(bord, HAUT_PONT), [bx, by] = pt(bord, BAS_PONT), dans = -cote;
    // greement, derriere le pont
    const [mx, my] = pt(-0.9, HAUT_PONT + 0.2), gx = mx + cote * 26; c.fillStyle = p.grille; c.fillRect(mx - 7, -10, 14, my + 10); c.fillRect(gx - 150, 34, 300, 9);
    c.beginPath(); c.moveTo(mx + dans * 12, 6); c.lineTo(hx - dans * 14, hy - 30); c.quadraticCurveTo(mx + dans * 90, hy - 92, mx + dans * 14, hy - 74); c.closePath(); c.fillStyle = TOILE[0]; c.fill(); c.strokeStyle = p.grille; c.lineWidth = 2; c.stroke();
    const v = c.createLinearGradient(gx - 140, 0, gx + 140, 0); v.addColorStop(0, TOILE[1]); v.addColorStop(0.45, TOILE[2]); v.addColorStop(1, TOILE[0]); const voile = (creux) => { c.beginPath(); c.moveTo(gx - 138, 43); c.lineTo(gx + 138, 43); c.quadraticCurveTo(gx + 122, 130, gx + 142, 214 - creux); c.quadraticCurveTo(gx, 178 - creux, gx - 142, 214 - creux); c.quadraticCurveTo(gx - 122, 130, gx - 138, 43); c.closePath(); }; voile(0); c.fillStyle = teinte; c.fill(); c.stroke(); voile(18); c.fillStyle = v; c.fill();
    c.globalAlpha = 0.35; c.lineWidth = 1.5; [-70, 0, 70].forEach((d) => { c.beginPath(); c.moveTo(gx + d, 44); c.lineTo(gx + d * 1.03, 172); c.stroke(); }); c.globalAlpha = 1; signer(c, embleme, gx, 112, 9, teinte);
    // pont : planches dans la longueur, puis les flancs
    const g = c.createLinearGradient(0, hy, 0, by); g.addColorStop(0, p.ombre); g.addColorStop(1, p.sol); forme(c, [[loin, hy], [hx, hy], [bx, by], [loin, by]], g); c.strokeStyle = p.grille; for (let k = 1; k < 16; k++) { const y = HAUT_PONT + k / 4, [px, py] = pt(bord, y); c.globalAlpha = k % 4 === 0 ? 0.5 : 0.28; c.lineWidth = 1.5; c.beginPath(); c.moveTo(loin, py); c.lineTo(px, py); c.stroke(); } c.globalAlpha = 1;
    forme(c, [[hx, hy], [bx, by], [bx + dans * 20, by + 64], [hx + dans * 15, hy + 40]], p.grille); forme(c, [[loin, by], [bx, by], [bx + dans * 20, by + 64], [loin, by + 64]], p.ombre); c.fillStyle = teinte; c.fillRect(Math.min(loin, bx), by + 3, Math.abs(bx - loin), 8);
    // lisse du fond et bittes d'amarrage
    c.fillStyle = p.grille; for (let k = 0; k < 6; k++) { const [px, py] = pt(bord - 0.12 - k * 1.15, HAUT_PONT); c.fillRect(px - 4, py - 30, 8, 32); } c.fillStyle = p.sol; c.fillRect(Math.min(loin, hx), hy - 33, Math.abs(hx - loin), 7); [[hx, hy], [bx, by]].forEach(([px, py], k) => { const z = k ? 1.25 : 0.9; c.fillStyle = p.grille; c.fillRect(px + cote * 8 - 8 * z, py - 34 * z, 16 * z, 34 * z); c.fillStyle = teinte; c.fillRect(px + cote * 8 - 11 * z, py - 38 * z, 22 * z, 7 * z); });
  }
  /** Embleme d'un navire, `pas` pixels par case. */
  function signer(c, cle, x, y, pas, teinte) { const grille = N.EMBLEMES[cle]; if (!grille) return; c.fillStyle = teinte; grille.split(' ').forEach((ligne, j) => [...ligne].forEach((v, i) => { if (v === '1') c.fillRect(x + (i - 4.5) * pas, y + (j - 4.5) * pas, pas + 0.5, pas + 0.5); })); }

  /** Fond de combat complet, dans une image prete a afficher. livrees : couleurs des deux navires, pour un abordage. */
  function fond(biome, graine, livrees) {
    const p = PALETTES[biome] || PALETTES.plage, des = hasard(graine), toile = document.createElement('canvas'), f = 1.5;
    toile.width = L * f; toile.height = H * f; const c = toile.getContext('2d'); c.scale(f, f);
    peindreCiel(c, p, des, biome);
    c.globalAlpha = 0.55; relief(c, des, HORIZON + 4, 120, p.loin); c.globalAlpha = 1; relief(c, des, HORIZON + 6, 62, p.loin);
    c.fillStyle = p.mer; c.fillRect(0, HORIZON, L, 70);
    c.strokeStyle = p.astre + '66'; c.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = des() * L, y = HORIZON + 5 + des() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 + des() * 40, y); c.stroke(); }
    if (p.navire) { peindreMer(c, p, des); [-1, 1].forEach((cote, i) => peindreCoque(c, p, cote, (livrees && livrees[i]) || NEUTRE)); }
    else peindreSol(c, p, des);
    if (p.props) [40, 150, 300, 470, 810, 985, 1130, 1240].forEach((x) => { if (des() < 0.2) return; const s = 0.62 + des() * 0.35; c.save(); c.translate(x + des() * 40 - 20, HORIZON + 60 + des() * 10); c.scale(des() < 0.5 ? -s : s, s); PROPS[p.props](c, des); c.restore(); });
    const v = c.createRadialGradient(L / 2, H * 0.55, 330, L / 2, H * 0.55, 800); v.addColorStop(0, 'rgba(10,18,26,0)'); v.addColorStop(1, 'rgba(10,18,26,.55)'); c.fillStyle = v; c.fillRect(0, 0, L, H);
    return toile;
  }

  const palette = (biome) => PALETTES[biome] || PALETTES.plage;
  return { fond, zoom, sol, palette, prop: (nom) => PROPS[nom], hasard, L, H };
})(REGLES, NAVIRE);
