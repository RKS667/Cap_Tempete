// Ile a explorer, rendu classique : cases peintes vues de trois quarts. Meme interface que la vue HD.
var ILE2D = (function (RENDU, DECORS, ZONE2D, STATURES) {
  'use strict';

  const L = 1280, H = 720, CL = 76, CH = 56, FINESSE = 1.5; // CL, CH : taille d'une case a l'ecran

  /** Les zones ecrites a la main ont leur propre vue. */
  const creer = (ile, objets, graine) => (ile.legende || ile.interieur ? ZONE2D.creer : creerGeneree)(ile, objets, graine);
  function creerGeneree(ile, objets, graine) {
    const toile = document.createElement('canvas'), c = toile.getContext('2d'), teintes = DECORS.palette(ile.biome), p = ile.biome === 'desert' ? { ...teintes, mer: '#3f9c9c' } : teintes, des = DECORS.hasard(graine), vue = { x: 0, y: 0, pret: false };
    toile.width = L * FINESSE; toile.height = H * FINESSE; toile.className = 'toile'; const tons = ile.plan.map((l) => [...l].map(() => des())), grands = ile.plan.map((l) => [...l].map(() => Math.floor(des() * 1e6)));
    const versX = (x) => (x - vue.x) * CL + L / 2, versY = (y) => (y - vue.y) * CH + H * 0.54;

    const rond = (x, y, rx, ry, couleur) => { c.fillStyle = couleur; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    const boite = (x, y, l, h, couleur) => { c.fillStyle = couleur; c.fillRect(x - l / 2, y - h, l, h); };
    function dessinerCase(k, x, y, t) {
      const px = versX(x) - CL / 2, py = versY(y) - CH / 2; if (px < -CL || px > L || py < -CH || py > H + CH) return;
      if (k === '~' || k === 'D' || k === '=') { c.fillStyle = p.mer; c.fillRect(px, py, CL + 1, CH + 1); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; c.beginPath(); const g = Math.sin(t / 900 + x * 2 + y) * 7; c.moveTo(px + 18 + g, py + 28); c.lineTo(px + 46 + g, py + 28); c.stroke(); if (k === '=') { c.fillStyle = '#8a6239'; c.fillRect(px, py + 4, CL + 1, CH - 6); c.fillStyle = '#5d4029'; [0.33, 0.66].forEach((q) => c.fillRect(px + CL * q, py + 4, 3, CH - 6)); } return; }
      c.fillStyle = k === '_' ? p.ombre : p.sol; c.fillRect(px, py, CL + 1, CH + 1); c.fillStyle = `rgba(0,0,0,${tons[y][x] * 0.07})`; c.fillRect(px, py, CL + 1, CH + 1); if (k === '_') { c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; c.strokeRect(px + 3, py + 3, CL - 6, CH - 6); }
      if (k === ',') { c.strokeStyle = p.grille; c.lineWidth = 2.5; [-8, 0, 8].forEach((d) => { c.beginPath(); c.moveTo(px + CL / 2 + d, py + 40); c.lineTo(px + CL / 2 + d * 1.6, py + 27); c.stroke(); }); }
      const dessous = (ile.plan[y + 1] || '')[x]; if (!dessous || '~=D'.includes(dessous)) { c.fillStyle = p.ombre; c.fillRect(px, py + CH, CL + 1, 13); }
    }
    function falaise(k, x, y) { const h = k === '^' ? 72 : 30, px = versX(x) - CL / 2, py = versY(y) - CH / 2; c.fillStyle = p.ombre; c.fillRect(px, py + CH - h, CL + 1, h); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(px, py + CH - h, CL + 1, h); c.fillStyle = p.sol; c.fillRect(px, py - h, CL + 1, CH); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px, py - h, CL + 1, 4); }
    function decor(k, x, y) { const s = k === 'T' ? 0.8 : 0.5, d = DECORS.hasard(grands[y][x] || 1); c.save(); c.translate(versX(x), versY(y) + 16); rond(0, 0, 30 * s, 9 * s, 'rgba(0,0,0,.25)'); c.scale(d() < 0.5 ? -s : s, s); DECORS.prop(p.props)(c, d); c.restore(); }

    const OBJETS = {
      bateau(x, y) { c.fillStyle = '#5d4029'; c.beginPath(); c.moveTo(x - 40, y - 8); c.lineTo(x + 40, y - 8); c.lineTo(x + 26, y + 16); c.lineTo(x - 26, y + 16); c.fill(); boite(x, y - 6, 5, 76, '#3f2a20'); c.fillStyle = '#f1e5c9'; c.beginPath(); c.moveTo(x + 4, y - 80); c.lineTo(x + 40, y - 20); c.lineTo(x + 4, y - 20); c.fill(); },
      phare(x, y, e, t) { rond(x, y + 10, 42, 12, 'rgba(0,0,0,.3)'); if (e.allume) { const a = t / 1400, g = c.createRadialGradient(x, y - 178, 4, x, y - 178, 260); g.addColorStop(0, 'rgba(255,236,170,.85)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 178); c.arc(x, y - 178, 260, a, a + 0.45); c.fill(); c.beginPath(); c.arc(x, y - 178, 46, 0, 7); c.fill(); } boite(x, y + 14, 76, 34, '#b3a897'); boite(x, y - 18, 56, 130, '#efe6d2'); boite(x, y - 80, 56, 30, '#2f6f73'); boite(x, y - 148, 68, 10, '#2a2430'); boite(x, y - 158, 34, 36, e.allume ? '#ffe9a8' : '#25303a'); c.fillStyle = '#2f6f73'; c.beginPath(); c.moveTo(x - 26, y - 194); c.lineTo(x + 26, y - 194); c.lineTo(x, y - 222); c.fill(); boite(x, y + 14, 22, 30, '#2a2430'); },
      pavillon(x, y, e, t) { rond(x, y + 10, 24, 8, 'rgba(0,0,0,.28)'); boite(x, y + 12, 34, 12, '#8b9197'); boite(x, y + 2, 7, 150, '#5d4029'); c.fillStyle = e.allume || '#6a5560'; const g = Math.sin(t / 300) * 4; c.beginPath(); c.moveTo(x + 4, y - 146); c.quadraticCurveTo(x + 34, y - 152 + g, x + 64, y - 142 + g); c.lineTo(x + 64, y - 106 + g); c.quadraticCurveTo(x + 34, y - 116 + g, x + 4, y - 108); c.fill(); },
      coffre(x, y, e) { rond(x, y + 8, 28, 8, 'rgba(0,0,0,.25)'); boite(x, y + 8, 46, 22, '#7d5836'); if (e.ouvert) boite(x, y - 14, 46, 20, '#4a3323'); else boite(x, y - 14, 50, 14, '#a07747'); boite(x, y - 2, 9, 12, '#d9a531'); },
      feu(x, y, e, t) { const k = 1 + Math.sin(t / 90) * 0.12; c.fillStyle = 'rgba(255,170,70,.2)'; c.beginPath(); c.arc(x, y - 6, 62, 0, 7); c.fill(); boite(x, y + 10, 50, 9, '#5d4029'); [['#ff7a2e', 16, 42], ['#ffb347', 10, 28], ['#fff0a8', 5, 16]].forEach(([q, l, h]) => { c.fillStyle = q; c.beginPath(); c.moveTo(x - l, y + 4); c.quadraticCurveTo(x - l, y - h * 0.5, x, y - h * k); c.quadraticCurveTo(x + l, y - h * 0.5, x + l, y + 4); c.fill(); }); },
      carnet(x, y) { boite(x, y + 12, 9, 40, '#5d4029'); c.save(); c.translate(x, y - 30); c.rotate(-0.12); c.fillStyle = '#f1e5c9'; c.fillRect(-20, -12, 40, 24); c.strokeStyle = '#5a4c34'; c.lineWidth = 2; [-5, 1, 7].forEach((d) => { c.beginPath(); c.moveTo(-14, d); c.lineTo(14, d); c.stroke(); }); c.restore(); },
      huile(x, y) { rond(x, y + 10, 22, 7, 'rgba(0,0,0,.25)'); boite(x, y + 12, 36, 46, '#7d5533'); boite(x, y + 2, 38, 5, '#2a2430'); boite(x, y - 20, 38, 5, '#2a2430'); boite(x, y - 6, 12, 12, '#ff9a40'); },
      cachette(x, y) { c.strokeStyle = '#a8321c'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 17, y - 10); c.lineTo(x + 17, y + 12); c.moveTo(x + 17, y - 10); c.lineTo(x - 17, y + 12); c.stroke(); },
    };
    const OBSTACLES = {
      R(x, y) { rond(x, y + 12, 38, 10, 'rgba(0,0,0,.28)'); rond(x, y - 10, 36, 30, '#7a6d60'); rond(x - 9, y - 20, 18, 12, '#9a8b79'); },
      V(x, y) { c.lineWidth = 5; ['#3a2140', '#5b2f56', '#7d4470'].forEach((q, i) => { c.strokeStyle = q; c.beginPath(); c.moveTo(x - 34 + i * 8, y + 16); c.bezierCurveTo(x - 50 + i * 30, y - 50, x + 50 - i * 20, y - 34 + i * 8, x + 32 - i * 10, y + 16); c.stroke(); }); },
      S(x, y) { boite(x, y - 34, 74, 7, '#3a3640'); boite(x, y + 6, 74, 7, '#3a3640'); [-32, -16, 0, 16, 32].forEach((d) => boite(x + d, y + 16, 7, 66, '#3a3640')); boite(x + 8, y - 8, 15, 17, '#d9a531'); },
    };

    function dessiner(t, dt, s) {
      const suivi = vue.pret && !s.calme ? 1 - Math.exp(-dt / 160) : 1; vue.x += (Math.max(7.5, Math.min(21.5, s.heros.x)) - vue.x) * suivi; vue.y += (Math.max(5, Math.min(12.5, s.heros.y)) - vue.y) * suivi; vue.pret = true; const tt = s.calme ? 0 : t;
      c.setTransform(FINESSE, 0, 0, FINESSE, 0, 0); c.fillStyle = p.mer; c.fillRect(0, 0, L, H); ile.plan.forEach((l, y) => [...l].forEach((k, x) => dessinerCase(k, x, y, tt)));
      if (s.but) { c.strokeStyle = 'rgba(255,236,170,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(versX(s.but.x), versY(s.but.y), 26, 15, 0, 0, 7); c.stroke(); }
      const file = []; ile.plan.forEach((l, y) => [...l].forEach((k, x) => { if ('#^'.includes(k)) file.push([y + 0.3, () => falaise(k, x, y)]); else if (k === 'T' || k === 'm') file.push([y, () => { c.globalAlpha = Math.abs(x - s.heros.x) < 1.1 && y > s.heros.y && y - s.heros.y < 2.6 ? 0.4 : 1; decor(k, x, y); c.globalAlpha = 1; }]); }));
      objets.forEach((o) => { const e = s.etats[o.cle]; if (!e || !e.visible) return; file.push([o.y - (o.genre === 'cachette' ? 0.6 : 0), () => (OBSTACLES[o.lettre] || OBJETS[o.genre])(versX(o.x), versY(o.y), e, tt)]); });
      s.acteurs.forEach((a) => file.push([a.y + 0.05, () => { const x = versX(a.x), y = versY(a.y) + 14, stature = STATURES.de(a.id), taille = a.echelle || stature; rond(x, y, 24 * taille, 7 * taille, 'rgba(0,0,0,.3)'); RENDU.dessinerPerso(c, a.id, { x, y, dy: 0, sens: a.sens, anim: a.anim, prog: 0, alpha: 1, flash: 0, decalage: a.decalage, couche: a.couche }, tt, 0.72 * taille / stature); }]));
      file.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f()); s.marques.forEach((m) => RENDU.texte(c, m.texte, versX(m.x), versY(m.y) - (m.haut ? m.haut * 56 : 92), m.taille, m.couleur));
    }
    const caseSous = (px, py) => ({ x: Math.round((px - L / 2) / CL + vue.x), y: Math.round((py - H * 0.54) / CH + vue.y) });
    const ecranDe = (x, y, haut) => ({ x: versX(x), y: versY(y) + 14 - haut * 62 });
    return { noeuds: [toile], toile, dessiner, caseSous, ecranDe, liberer: () => {} };
  }
  return { creer };
})(RENDU, DECORS, ZONE2D, STATURES);
