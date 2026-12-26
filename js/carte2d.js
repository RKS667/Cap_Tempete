// Carte marine du rendu classique : un parchemin, des routes a l'encre, et chaque ile avec sa vraie forme et ses reperes.
var CARTE2D = (function (DECORS, SILHOUETTES, PLANS, BATI2D) {
  'use strict';

  const H = 656, FIN = 1.5, CASE = 8 / 3, RANG = 2, ETAGE = 10 / 3, FALAISE = 10 / 3, PIED = 4; // FIN : points de toile par point d'ecran ; une case de plan fait 4 x 3 points de toile
  const AGRANDI = 0.153, PARCHEMIN = '#e8dab6', ENCRE = '#3d2c1c', DORMANTE = '#bfb394', plans = new Map();
  const forme = (c, points, couleur) => { c.fillStyle = couleur; c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  /** La couleur assombrie : k = 1 la laisse telle quelle. */
  const foncer = (hexa, k) => { const n = parseInt(hexa.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(',')})`; };

  function rose(c, x, y, r) {
    c.save(); c.translate(x, y); c.strokeStyle = '#7d6a45'; c.lineWidth = 1.5; [r, r * 0.8].forEach((k) => { c.beginPath(); c.arc(0, 0, k, 0, 7); c.stroke(); });
    for (let i = 0; i < 8; i++) { const k = i % 2 ? r * 0.62 : r * 1.12; c.save(); c.rotate(i * Math.PI / 4); forme(c, [[0, -k], [r * 0.12, 0], [0, 0]], '#1f3a40'); forme(c, [[0, -k], [-r * 0.12, 0], [0, 0]], '#c9b98f'); c.restore(); }
    c.restore();
  }
  function parchemin(c, des, oeil, L) {
    c.fillStyle = PARCHEMIN; c.fillRect(0, 0, L, H); c.strokeStyle = 'rgba(47,111,115,.28)'; c.lineWidth = 1.4;
    for (let i = 0; i < 260 * L / 950; i++) { const x = des() * L, y = des() * H; c.beginPath(); c.arc(x, y, 7, Math.PI * 1.1, Math.PI * 1.9); c.arc(x + 13, y, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.strokeStyle = 'rgba(125,106,69,.25)'; c.lineWidth = 1; for (let x = 80; x < L; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 70; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(L, y); c.stroke(); }
    rose(c, 74, 560, 40); if (oeil) for (let i = 0; i < 7; i++) { c.strokeStyle = `rgba(52,68,104,${0.5 - i * 0.06})`; c.lineWidth = 5; c.beginPath(); c.ellipse(...oeil, 52 + i * 15, 38 + i * 12, 0.3, i * 0.9, i * 0.9 + 4.4); c.stroke(); }
  }
  function route(c, [x1, y1], [x2, y2], faite) {
    c.strokeStyle = faite ? '#b5371f' : 'rgba(90,76,48,.45)'; c.lineWidth = faite ? 4 : 2.5; c.setLineDash(faite ? [12, 9] : [3, 9]); c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 34, x2, y2); c.stroke(); c.setLineDash([]);
  }
  /** La Terre Rouge, a l'encre rouge : une crete hachuree, et son passage. */
  function muraille(c, x, passe, des) {
    for (let y = -10; y < H + 10; y += 13) { if (passe !== undefined && Math.abs(y - passe / 100 * H) < 46) continue; const d = Math.sin(y * 0.05) * 7 + (des() - 0.5) * 8; forme(c, [[x + d - 34, y + 13], [x + d - 8 + des() * 6, y - 15], [x + d + 34, y + 13]], '#b0604a'); forme(c, [[x + d - 8, y - 13], [x + d + 34, y + 13], [x + d + 4, y + 13]], '#8a4434'); }
  }
  /** Le nom d'une mer, etale sur l'eau. */
  function inscription(c, mot, x, y) { c.save(); c.font = '900 46px "Enseigne du Cap", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(61,44,28,.24)'; const pas = 50; [...mot].forEach((l, k) => c.fillText(l, x + (k - (mot.length - 1) / 2) * pas, y)); c.restore(); }
  function fanion(c, x, y, teinte) { c.fillStyle = '#4a2f1f'; c.fillRect(x - 2, y - 44, 3, 44); c.fillStyle = teinte; c.beginPath(); c.moveTo(x + 1, y - 44); c.lineTo(x + 24, y - 37); c.lineTo(x + 1, y - 29); c.fill(); }

  // --- iles qui ont un plan : leur vraie forme, case par case -----------------------------------------------------
  /** L'ile, une case de silhouette par case de plan, avec de quoi trouver une voisine. */
  function planDe(id) {
    if (plans.has(id)) return plans.get(id); const s = SILHOUETTES.de(id), fin = s && SILHOUETTES.reduire(PLANS.lire(s.zone), 1), par = fin && new Map(fin.cases.map((k) => [k.x + ',' + k.y, k]));
    plans.set(id, s ? { s, fin, en: (x, y) => par.get(x + ',' + y) || null } : null); return plans.get(id);
  }
  const hautDe = (k) => (k ? k.niveau * ETAGE + (k.sol === 'crete' ? FALAISE : 0) : -PIED);
  function peindreIle(c, { s, fin, en }, x0, y0, ouverte) {
    const teinte = (k) => (ouverte ? s.couleurs[k.sol] : DORMANTE), ou = (k) => [x0 + (k.x - fin.l / 2) * CASE, y0 + (k.y - fin.h / 2) * RANG - hautDe(k)];
    c.fillStyle = 'rgba(47,111,115,.045)'; fin.cases.filter((k) => !en(k.x - 1, k.y) || !en(k.x + 1, k.y) || !en(k.x, k.y - 1) || !en(k.x, k.y + 1)).forEach((k) => { const [x, y] = ou(k); c.beginPath(); c.ellipse(x + 1, y + 2, 11, 8, 0, 0, 7); c.fill(); });
    c.fillStyle = ENCRE; fin.cases.forEach((k) => { const [x, y] = ou(k); c.fillRect(x - 1, y - 1, CASE + 2, RANG + 2 + (en(k.x, k.y + 1) ? 0 : PIED)); });
    fin.cases.forEach((k) => {
      const [x, y] = ou(k), chute = hautDe(k) - hautDe(en(k.x, k.y + 1)), bord = en(k.x, k.y - 1) && hautDe(en(k.x, k.y - 1)) < hautDe(k), t = teinte(k); c.fillStyle = foncer(t, bord ? 1.06 : 0.97 + ((k.x * 7 + k.y * 13) % 5) * 0.012); c.fillRect(x, y, CASE, RANG);
      if (chute > 0) { c.fillStyle = foncer(t, 0.6); c.fillRect(x, y + RANG, CASE, chute); }
    });
  }
  /** Les photos des reperes et des arbres de l'ile, reduites. */
  function peindreDecors(c, { s, fin }, x0, y0) {
    const { zone } = s, amb = zone.planche || zone.interieur || zone.biome, pas = SILHOUETTES.PAS, poser = (cle, q) => {
      const x = q.x * pas, y = q.y * pas, sol = fin.cases.find((k) => k.x === Math.floor(x) && k.y === Math.floor(y)); c.save(); c.translate(x0 + (x - fin.l / 2) * CASE, y0 + (y - fin.h / 2) * RANG - (sol ? hautDe(sol) : 0)); c.scale(AGRANDI, AGRANDI); BATI2D.dessiner(c, cle, 0, 0); c.restore();
    };
    c.imageSmoothingQuality = 'high'; const l = [...s.arbres.map((q) => ({ q, cle: zone.semis ? `${amb}.${zone.semis}.grand.${q.v}` : `${amb}.arbre.${q.v}` })), ...s.reperes.map((q) => ({ q, cle: BATI2D.cleDe(amb, q.objet) }))]; l.sort((a, b) => a.q.y - b.q.y).forEach(({ q, cle }) => poser(cle, q));
  }

  // --- iles sans plan ecrit ------------------------------------------------------------------------------------------
  function peindreTache(c, i, x, y, ouverte, des) {
    const p = DECORS.palette(i.biome), pts = Array.from({ length: 14 }, (_, a) => { const k = 27 + des() * 11; return [x + Math.cos(a / 14 * 6.283) * k * 1.35, y + Math.sin(a / 14 * 6.283) * k * 0.8]; });
    forme(c, pts.map(([px, py]) => [x + (px - x) * 1.22, y + (py - y) * 1.28]), 'rgba(47,111,115,.22)'); forme(c, pts.map(([px, py]) => [px, py + 6]), '#6d5a38'); forme(c, pts, ouverte ? p.sol : DORMANTE); if (!ouverte) return;
    [[-20, 2, 0.28, 0.28], [24, 8, -0.22, 0.22]].forEach(([dx, dy, kx, ky]) => { c.save(); c.translate(x + dx, y + dy); c.scale(kx, ky); DECORS.prop(p.props)(c, des); c.restore(); });
  }

  /** Peint la carte des `iles` sur `toile`, longue comme la mer. etat : { ouvertes, gagnees, teinte, large, murs, noms }. Se repeint seule quand une planche de photos finit de charger. */
  function dessiner(toile, iles, etat) {
    const des = DECORS.hasard(4242), c = toile.getContext('2d'), pos = (i) => [i.x / 100 * 950, i.y / 100 * H], L = Math.round((etat.large || 100) * 9.5), oeil = iles.find((k) => k.id === 'oeil'); toile.width = Math.round(L * FIN); toile.height = Math.round(H * FIN); toile.style.width = L + 'px'; c.scale(FIN, FIN); parchemin(c, des, oeil && pos(oeil), L);
    (etat.noms || []).forEach(([mot, x, y]) => inscription(c, mot, ...pos({ x, y }))); (etat.murs || []).forEach(({ x, passe }) => muraille(c, pos({ x, y: 0 })[0], passe, des));
    iles.forEach((i) => i.suite.forEach((s) => { const vers = iles.find((k) => k.id === s); if (vers) route(c, pos(i), pos(vers), etat.gagnees.includes(i.id)); }));
    const attendues = new Set();
    [...iles].sort((a, b) => a.y - b.y).forEach((i) => {
      const [x, y] = pos(i), ouverte = etat.ouvertes.includes(i.id), plan = planDe(i.id), gagnee = etat.teinte && etat.gagnees.includes(i.id);
      if (!plan) { peindreTache(c, i, x, y, ouverte, des); if (gagnee) fanion(c, x, y, etat.teinte); return; }
      const { s, fin } = plan, amb = s.zone.planche || s.zone.interieur || s.zone.biome; peindreIle(c, plan, x, y, ouverte); if (!ouverte) return; if (BATI2D.prete(amb)) peindreDecors(c, plan, x, y); else attendues.add(amb);
      if (gagnee) fanion(c, x + (s.pavillon.x * SILHOUETTES.PAS - fin.l / 2) * CASE, y + (s.pavillon.y * SILHOUETTES.PAS - fin.h / 2) * RANG, etat.teinte);
    });
    if (attendues.size) Promise.all([...attendues].map((a) => BATI2D.charger(a))).then((l) => { if (l.every(Boolean)) dessiner(toile, iles, etat); });
  }

  return { dessiner };
})(DECORS, SILHOUETTES, PLANS, BATI2D);
