// Les falaises : des angles uses, des cretes en pente, des parois taillees a la serpe. js/hd/relief3d.js les assemble avec le reste du sol. Globale FALAISES3D.
var FALAISES3D = (function () {
  'use strict';

  const BATIES = '=#/<>_%', MER = -0.5; // BATIES : ce qui a ete bati droit : une paroi qui bouge y laisserait un jour ; MER : hauteur de l'eau
  const DOUCE = 1.1, USURE = 0.17, TERRASSE = 0.07, COIN = 0.25, LIMITE = 0.34, POINTE = 0.55, RUDE = 0.11, PAS = 0.5, IMAGE = 8, RONGE = { ecart: 0.3, limite: 0.42, crique: 0.14 }, BANQUISE = { ecart: 0.26, coin: 0.36 }, BLOCS = { part: 0.42, second: 0.55, loin: 1.6 }; // RONGE : au bord de la mer, la roche s'ecarte davantage, sauf dans un creux entre elle et le sable (crique) : la case d'eau doit rester de l'eau ; BANQUISE : une plaque de glace qui flotte a des bords irreguliers et des coins ronds ; BLOCS : part des parois qui ont un bloc tombe a leur pied, et un deuxieme a cote ; loin : cases laissees libres autour d'une barque ; DOUCE : deux cases de falaise plus proches que ca en hauteur se rejoignent en pente ; USURE, TERRASSE : ecart d'un angle, au hasard ; COIN : ce que perd une pointe : a un quart de case, un escalier de cases devient une ligne en biais ; POINTE : la, le hasard compte moins, sinon les dents reviennent ; RUDE : bosses de la paroi ; PAS : hauteur entre deux points d'une paroi ; IMAGE : cases couvertes par l'image de la roche
  const AUTOUR = [[-1, -1], [0, -1], [-1, 0], [0, 0]], VOISINES = [[0, 1], [0, 2], [1, 3], [2, 3]]; // les quatre cases autour d'un angle, et celles qui se touchent par un cote
  const hasard = (x, y, k = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); }, tenir = (v, m) => Math.max(-m, Math.min(m, v));

  /** Les cases couvertes par un objet, un meuble ou une maison : 'x,y'. */
  const occupees = (lue) => new Set([...lue.objets, ...lue.meubles, ...lue.batiments].flatMap((o) => Array.from({ length: (o.l || 1) * (o.p || 1) }, (_, k) => [o.x + k % (o.l || 1), o.y + Math.floor(k / (o.l || 1))])).map(([x, y]) => x + ',' + y));
  /** Lit le relief d'une zone. angle(i, j) : l'angle en haut a gauche de la case (i, j) ; cime(x, y) : hauteur du dessus d'une falaise, la ou on y plante un arbre. */
  function sculpter(R) {
    const notes = new Map(), prises = occupees(R.lue); // une porte taillee dans la roche, un drapeau plante dessus : la, rien ne bouge
    /** Les hauteurs des quatre cases autour d'un angle : les falaises voisines se rejoignent. */
    function rejoindre(cases) {
      const lots = [0, 1, 2, 3]; VOISINES.forEach(([a, b]) => { if (cases[a].c !== '^' || cases[b].c !== '^' || Math.abs(cases[a].h - cases[b].h) > DOUCE) return; const [p, q] = [lots[a], lots[b]]; lots.forEach((l, k) => { if (l === q) lots[k] = p; }); });
      return cases.map((q, k) => { if (q.c !== '^') return q.h; const l = cases.filter((_, n) => lots[n] === lots[k]); return l.reduce((n, m) => n + m.h, 0) / l.length; });
    }
    /** De combien l'angle s'ecarte du quadrillage : une pointe s'use, un creux se comble, et le hasard s'en mele. */
    function user(cases, i, j) {
      if (cases.some((q) => BATIES.includes(q.c))) return [0, 0]; const mer = cases.some((q) => q.h === null), hs = cases.map((q) => (q.h === null ? MER : q.h)), haute = Math.max(...hs), basse = Math.min(...hs), rocheuse = cases.some((q) => q.c === '^'); if (mer && cases.some((q) => q.c === '*') && cases.every((q) => q.h === null || q.c === '*')) return figer(cases, i, j); if (!rocheuse && (mer || haute - basse < 0.1)) return [0, 0];
      const dessus = AUTOUR.filter((_, k) => hs[k] > (haute + basse) / 2 + 0.01), seule = haute - basse < 0.1 ? null : dessus.length === 1 ? dessus[0] : dessus.length === 3 ? AUTOUR.find((c) => !dessus.includes(c)) : null, a = !rocheuse ? TERRASSE : mer ? RONGE.ecart : USURE, crique = mer && cases.filter((q) => q.h === null).length === 1 && cases.some((q) => q.h !== null && q.c !== '^'), limite = !rocheuse ? TERRASSE * 2 : crique ? RONGE.crique : mer ? RONGE.limite : LIMITE;
      return [0, 1].map((k) => tenir((seule ? (seule[k] + 0.5) * 2 * (rocheuse ? COIN : TERRASSE) : 0) + (hasard(i, j, k) - 0.5) * 2 * a * (seule ? POINTE : 1), limite));
    }
    /** Le bord d'une plaque de glace, au-dessus de l'eau. */
    function figer(cases, i, j) {
      const eau = AUTOUR.filter((_, k) => cases[k].h === null), seule = eau.length === 1 ? eau[0] : eau.length === 3 ? AUTOUR.find((c) => !eau.includes(c)) : null;
      return [0, 1].map((k) => (seule ? (seule[k] + 0.5) * 2 * BANQUISE.coin : 0) + (hasard(i, j, k) - 0.5) * 2 * BANQUISE.ecart * (seule ? POINTE : 1));
    }
    function angle(i, j) {
      const cle = (j + 512) * 1024 + i + 512, deja = notes.get(cle); if (deja) return deja;
      const cases = AUTOUR.map(([u, v]) => ({ c: R.signe(i + u, j + v), h: R.haut(i + u, j + v), prise: prises.has((i + u) + ',' + (j + v)) })), tenu = R.bati || cases.some((n) => n.prise && n.c === '^'), hauts = tenu ? cases.map((n) => n.h) : rejoindre(cases), [dx, dz] = tenu ? [0, 0] : user(cases, i, j), q = { hauts, dx, dz, rude: !tenu && !cases.some((n) => BATIES.includes(n.c)), arrets: [...new Set(hauts.filter((h) => h !== null))] };
      notes.set(cle, q); return q;
    }
    /** Hauteur du dessus de la case (x, y) a son angle (i, j), chacun 0 ou 1. */
    const hautEn = (x, y, i, j) => angle(x + i, y + j).hauts[(1 - j) * 2 + 1 - i];
    /** En un point quelconque : les deux triangles de la case, comme ils sont dessines. */
    function cime(x, y) {
      const cx = Math.round(x), cy = Math.round(y); if (R.signe(cx, cy) !== '^') return R.haut(cx, cy); const u = x - cx + 0.5, v = y - cy + 0.5, [a, b, c, d] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => hautEn(cx, cy, i, j));
      return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
    }
    let tombes = null;
    /** Les blocs tombes au pied des parois qui plongent dans la mer : { x, y, tour, taille }, en cases. */
    function eboulis() {
      if (tombes) return tombes; tombes = []; if (R.bati) return tombes; const libre = (x, y) => ![...R.lue.objets, ...R.lue.meubles].some((o) => Math.hypot(o.x - x, o.y - y) < BLOCS.loin);
      for (let y = R.y0; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) { if (R.signe(x, y) !== '^') continue; [[-1, 0], [1, 0], [0, 1]].forEach(([dx, dy], k) => {
        if (R.haut(x + dx, y + dy) !== null || hasard(x, y, 30 + k) > BLOCS.part) return; const long = (hasard(x, y, 40 + k) - 0.5) * 0.8, sort = 0.5 + hasard(x, y, 50 + k) * 0.4, bloc = { x: x + dx * sort + dy * long, y: y + dy * sort + dx * long, tour: Math.floor(hasard(x, y, 60 + k) * 40), taille: 0.6 + hasard(x, y, 70 + k) * 0.8 }; if (!libre(bloc.x, bloc.y)) return;
        tombes.push(bloc); if (hasard(x, y, 80 + k) < BLOCS.second) tombes.push({ x: bloc.x + dx * 0.45 + dy * 0.55, y: bloc.y + dy * 0.45 + dx * 0.55, tour: bloc.tour + 3, taille: 0.35 + hasard(x, y, 90 + k) * 0.3 });
      }); }
      return tombes;
    }
    return { angle, hautEn, cime, eboulis };
  }

  // --- les parois ------------------------------------------------------------------------------------------
  /** Un point d'une arete verticale : au plus loin des surfaces, la roche a des bosses. Deux parois voisines trouvent le meme point. */
  function surArete(R, S, i, j, y) {
    const q = S.angle(i, j), loin = Math.min(1, Math.min(...q.arrets.map((a) => Math.abs(a - y))) / 0.32), r = q.rude ? loin * RUDE : 0, k = Math.round(y * 16);
    return [R.versX(i) - 0.5 + q.dx + (hasard(i, j, k) - 0.5) * 2 * r, y, R.versZ(j) - 0.5 + q.dz + (hasard(j, i, k + 5) - 0.5) * 2 * r];
  }
  /** Les hauteurs ou une arete a un point, de haut en bas : tous les PAS, et a chaque surface qui la touche. */
  function crans(arrets, haut, bas) {
    const l = [haut, bas, ...arrets.filter((h) => h < haut - 0.01 && h > bas + 0.01)]; for (let y = Math.ceil(bas / PAS) * PAS; y < haut; y += PAS) if (l.every((h) => Math.abs(h - y) > 0.14)) l.push(y); return l.sort((a, b) => b - a);
  }
  /** Coud deux colonnes de points, la gauche et la droite, triangle par triangle. */
  function coudre(lot, G, D, uv, ton) {
    let i = 0, j = 0; const tri = (...p) => { const f = 0.95 + hasard(p[0][0] + p[1][0] + p[2][0], p[0][1] + p[1][1] + p[2][1], p[0][2]) * 0.1; lot.tri(p, p.map(uv), p.map((q) => ton(q[1]) * f)); };
    while (i < G.length - 1 || j < D.length - 1) { if (j === D.length - 1 || (i < G.length - 1 && G[i + 1][1] >= D[j + 1][1])) { tri(G[i], G[i + 1], D[j]); i += 1; } else { tri(G[i], D[j + 1], D[j]); j += 1; } }
  }
  /**
   * La paroi d'une case, d'un cote. cote : { dx, dy, a, b }, a et b : ses deux angles, de gauche a droite vus de dehors ; bas : [a, b], ou elle s'arrete.
   * Renvoie ses deux bouts du haut, pour y accrocher ce qui deborde, ou null s'il n'y a pas de paroi.
   */
  function tailler(R, S, lot, x, y, { dx, dy, a, b }, bas) {
    const hauts = [S.hautEn(x, y, ...a), S.hautEn(x, y, ...b)], bs = hauts.map((h, k) => Math.min(h, bas[k])); if (hauts.every((h, k) => h - bs[k] < 0.02)) return null;
    const bouts = [a, b].map(([i, j]) => [x + i, y + j]), colonnes = bouts.map(([i, j], k) => crans(S.angle(i, j).arrets, hauts[k], bs[k]).map((h) => surArete(R, S, i, j, h))), rude = bouts.every(([i, j]) => S.angle(i, j).rude);
    const [g, d] = colonnes, haut = (hauts[0] + hauts[1]) / 2, fond = (bs[0] + bs[1]) / 2, moitie = (p, q, h) => [(p[0] + q[0]) / 2, h, (p[2] + q[2]) / 2], pieds = [g, d].map((c) => c[c.length - 1]), n = [bouts[0][0] + bouts[1][0], bouts[0][1] + bouts[1][1]];
    const milieu = [moitie(g[0], d[0], haut)]; if (rude) for (let h = Math.floor((haut - 0.2) / PAS) * PAS - 0.25; h > fond + 0.2; h -= PAS) { if (h > haut - 0.2) continue; const k = Math.round(h * 16), sort = 0.02 + hasard(n[0], n[1], k) * 0.15, long = (hasard(n[1], n[0], k + 9) - 0.5) * 0.34, m = moitie(g[0], d[0], h); milieu.push([m[0] + dx * sort + (dy ? long : 0), h, m[2] + dy * sort + (dx ? long : 0)]); }
    milieu.push(moitie(pieds[0], pieds[1], fond)); const uv = (p) => [(dx ? p[2] : p[0]) / IMAGE, p[1] / IMAGE], ton = (h) => 0.7 + 0.3 * Math.min(1, Math.max(0, h - fond) / 1.1);
    coudre(lot, g, milieu, uv, ton); coudre(lot, milieu, d, uv, ton); return [g[0], d[0]];
  }

  return { sculpter, tailler, occupees, hasard, IMAGE };
})();
if (typeof module !== 'undefined') module.exports = FALAISES3D;
