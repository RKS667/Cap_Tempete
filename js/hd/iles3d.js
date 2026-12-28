// Les iles de la grande carte, vues du large : une cote rongee par la mer, une plage qui descend dans l'eau, des monts de roche, et le sol de la vraie ile peint en miniature. La Terre Rouge aussi. Globale ILES3D.
var ILES3D = (function (T, X, K, PLANS, SOLS, SILHOUETTES, TERRAINS, PIERRES3D, FALAISES3D) {
  'use strict';

  const { PAS } = SILHOUETTES, { hasard } = FALAISES3D, CASE = 0.152 / PAS, REPERE = 0.17; // CASE : cote d'une case du plan ; REPERE : taille des grands decors poses dessus, dans les unites de la carte
  const PLAGE = 0.1, ETAGE = 0.17, FALAISE = 0.17, MONT = 0.075, DOME = 0.07, FOND = -0.3, TILLAC = 0.085; // hauteurs au-dessus de l'eau : le sable, un etage du plan, une falaise, chaque case de plus vers son milieu, le renflement de l'ile, le fond, un ponton
  const MARGE = 9, FLOU = 1.9, SEUIL = 0.42, PENTE = 0.36, RAIDE = 1.15, BOUGE = 0.5, PX = 3, ENJAMBE = 4, G = TERRAINS.G; // MARGE : cases de mer autour du plan ; FLOU : jusqu'ou une case arrondit la cote ; RAIDE : au-dela, c'est de la roche ; BOUGE : de combien les angles quittent le quadrillage ; PX : pixels par case ; ENJAMBE : on ne lit qu'un pixel du motif sur quatre
  const BOIS = ['#6a4a30', '#8a6340', '#ab7f53', '#c79d6c'], FLEURS = ['#ffffff', '#ffe066', '#ff9cc0'].map((c) => pixel(X.rvb(c)));
  function pixel([r, v, b]) { return 0xff000000 | (b << 16) | (v << 8) | r; }
  const ombrer = (p, f) => 0xff000000 | (Math.min(255, ((p >> 16) & 255) * f) << 16) | (Math.min(255, ((p >> 8) & 255) * f) << 8) | Math.min(255, (p & 255) * f), doux = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  // --- lire le plan ------------------------------------------------------------------------------------
  /** Distance de chaque point a ceux ou `la` est vrai, en cases : deux passages, comme une onde. */
  function eloigner(l, h, la, max = 99) {
    const L = l + 2, d = new Float32Array(L * (h + 2)).fill(max), sortie = new Float32Array(l * h); for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < l; i++, k++) if (la(k)) d[(j + 1) * L + i + 1] = 0; // un rang de plus tout autour : plus de bord a surveiller
    const passer = (k, s) => { const m = Math.min(d[k - s], d[k - s * L]) + 1, q = Math.min(d[k - s * L - s], d[k - s * L + s]) + 1.41; if (m < d[k]) d[k] = m; if (q < d[k]) d[k] = q; };
    for (let j = 1; j <= h; j++) for (let i = 1; i <= l; i++) passer(j * L + i, 1); for (let j = h; j >= 1; j--) for (let i = l; i >= 1; i--) passer(j * L + i, -1);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < l; i++, k++) sortie[k] = d[(j + 1) * L + i + 1]; return sortie;
  }
  /** Ce qu'un grand decor occupe sur la carte, en cases du plan : il y est bien plus gros que dans l'ile. */
  const emprise = (r) => { const f = REPERE / CASE / 2; return { x: r.x * PAS, y: r.y * PAS, l: (r.objet.l || 1) * f + 1, p: (r.objet.p || 1) * f + 1 }; };
  /** Le plan de l'ile et de la mer autour. Par case : terre, bois (un ponton), son signe et son etage ; dans l'eau, ceux de la terre la plus proche. tillac : le lieu est un pont de navire, pas une ile. */
  function etendre(s) {
    const lue = PLANS.lire(s.zone), g = SOLS.signes(lue), l = lue.l + MARGE * 2, h = lue.h + MARGE * 2, n = l * h, signe = new Array(n).fill(null), etage = new Float32Array(n), terre = new Uint8Array(n), bois = new Uint8Array(n), tillac = !g.some((r) => r.some((c) => '.,";:^*'.includes(c))), file = [];
    g.forEach((r, y) => r.forEach((c, x) => { const k = (y + MARGE) * l + x + MARGE; if (c === '=' || (tillac && c !== '~')) { bois[k] = 1; return; } if (c === '~') return; terre[k] = 1; signe[k] = c; etage[k] = lue.relief ? Number(lue.relief[y][x]) || 0 : 0; file.push(k); }));
    for (let q = 0; q < file.length; q++) { const k = file[q], i = k % l; [[i > 0, k - 1], [i < l - 1, k + 1], [k >= l, k - l], [k < n - l, k + l]].forEach(([oui, v]) => { if (!oui || signe[v]) return; signe[v] = signe[k]; etage[v] = etage[k]; file.push(v); }); }
    const poses = s.reperes.map(emprise).map((e) => ({ ...e, flotte: '~='.includes((g[Math.min(lue.h - 1, Math.floor(e.y))] || [])[Math.min(lue.l - 1, Math.floor(e.x))] || '~') || tillac }));
    poses.filter((e) => !e.flotte).forEach((e) => { for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (Math.abs((i + 0.5 - MARGE - e.x) / e.l) ** 3 + Math.abs((j + 0.5 - MARGE - e.y) / e.p) ** 3 < 1) terre[j * l + i] = 1; }); // rien ne deborde sur l'eau : l'ile s'agrandit sous ses grands decors
    return { l, h, signe, etage, terre, bois, tillac, poses, zone: s.zone };
  }

  // --- le relief -------------------------------------------------------------------------------------------
  function hauteurs(E, graine) {
    const { l, h, signe, etage, terre, poses } = E, n = l * h, haut = new Float32Array(n), roc = eloigner(l, h, (k) => !(terre[k] && signe[k] === '^')), mer = eloigner(l, h, (k) => !terre[k]), v = X.bruit(graine + 400, 12);
    for (let k = 0; k < n; k++) { const c = signe[k]; haut[k] = PLAGE + etage[k] * ETAGE + (c === '^' ? FALAISE + Math.min(5, Math.max(0, roc[k] - 1)) * MONT * (0.5 + v((k % l) / 48, Math.floor(k / l) / 48)) : c === '#' ? 0.06 : 0) + (terre[k] ? DOME * Math.min(1, mer[k] / 7) : 0); }
    poses.filter((e) => !e.flotte).forEach((e) => { const place = haut[Math.min(h - 1, Math.floor(e.y + MARGE)) * l + Math.min(l - 1, Math.floor(e.x + MARGE))]; e.haut = place; for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (Math.abs(i + 0.5 - MARGE - e.x) < e.l && Math.abs(j + 0.5 - MARGE - e.y) < e.p) haut[j * l + i] = place; });
    return haut;
  }
  const VOISINES = (() => { const q = [], r = Math.ceil(FLOU); for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) { const w = 1 - Math.hypot(i + 0.5, j + 0.5) / (FLOU + 0.6); if (w > 0) q.push([i, j, w]); } return q; })();
  /** Aux angles des cases : a quelle distance de la cote (en cases, negative dans l'eau), et a quelle hauteur. */
  function modeler(E, graine) {
    const { l, h, terre } = E, L = l + 1, H = h + 1, hc = hauteurs(E, graine), tot = VOISINES.reduce((s, q) => s + q[2], 0), dent = X.bruit(graine + 410, 11), fin = X.bruit(graine + 411, 29), F = new Float32Array(L * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) { let q = 0; for (const [di, dj, w] of VOISINES) { const x = i + di, y = j + dj; if (x >= 0 && y >= 0 && x < l && y < h && terre[y * l + x]) q += w; } F[j * L + i] = q / tot + (dent(i / 48, j / 48) - 0.5) * 0.3 + (fin(i / 48, j / 48) - 0.5) * 0.12; }
    const dehors = eloigner(L, H, (k) => F[k] < SEUIL), dedans = eloigner(L, H, (k) => F[k] >= SEUIL), D = new Float32Array(L * H); for (let k = 0; k < L * H; k++) { const pres = (F[k] - SEUIL) / PENTE; D[k] = Math.abs(pres) < 0.7 ? pres : F[k] >= SEUIL ? Math.max(0.7, dehors[k] - 0.4) : -Math.max(0.7, dedans[k] - 0.4); }
    const Y = new Float32Array(L * H); for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) {
      let s = 0, w = 0; for (const [di, dj] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= l || y >= h) continue; const p = terre[y * l + x] ? 3 : 1; s += hc[y * l + x] * p; w += p; }
      const k = j * L + i, but = s / w, d = D[k]; Y[k] = d < 0 ? Math.max(FOND, d * 0.06) : Math.min(but, d * (0.024 + Math.max(0, but - PLAGE - DOME) * 1.5));
    }
    return { L, H, D, Y };
  }

  // --- le sol, peint en miniature ----------------------------------------------------------------------------
  const BANDE = 12; // rangs de pixels, ou de cases, dans un morceau
  function* peindre(E, M, a, graine) {
    const { l, h, signe, bois, tillac } = E, tx = X.bruit(graine + 420, 15), ty = X.bruit(graine + 421, 15), W = l * PX, H = h * PX, toile = X.creerToile(W, H), c = toile.getContext('2d'), im = c.createImageData(W, H), px = new Uint32Array(im.data.buffer), prises = {}, trame = (x, y) => X.BAYER[(y & 3) * 4 + (x & 3)];
    const de = ([motif, tons]) => TERRAINS.puiser(motif, tons), encre = (nom) => prises[nom] || (prises[nom] = de(a.sols[nom] || a.sols.nu)), planches = de(tillac || a.sols.dalle[0] === 'planche' ? a.sols.dalle : ['planche', BOIS]);
    for (const s of new Set(signe)) if (s) { yield; encre(SOLS.MATIERES[s] || 'nu'); } // le motif d'une matiere est long a tracer
    const rang = (y) => { for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / PX, v = (y + 0.5) / PX, k = Math.floor(v) * l + Math.floor(u), motif = ((y * ENJAMBE) & (G - 1)) * G + ((x * ENJAMBE) & (G - 1)); if (bois[k]) { px[y * W + x] = planches(motif, x, y); continue; } const large = M.D[Math.round(v) * M.L + Math.round(u)]; if (large < -3) continue;
      const i = Math.max(0, Math.min(l - 1, Math.floor(u + (tx(u / 48, v / 48) - 0.5) * 2.4))), j = Math.max(0, Math.min(h - 1, Math.floor(v + (ty(u / 48, v / 48) - 0.5) * 2.4))), s = signe[j * l + i], d = large + trame(x, y) * 0.6; let nom = SOLS.MATIERES[s] || 'nu'; if (nom === 'herbe' && d < 2.6) nom = 'nu';
      let p = encre(nom)(motif, x, y); if (d < 0.8) p = ombrer(p, 0.76); else if (d < 1.4) p = ombrer(p, 0.9); if (s === ';' && nom === 'herbe' && hasard(x, y + 7) < 0.1) p = FLEURS[(x + y * 3) % 3]; px[y * W + x] = p;
    } };
    for (let y = 0; y < H; y++) { if (y % BANDE === 0) yield; rang(y); }
    c.putImageData(im, 0, 0); const t = new T.CanvasTexture(toile); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
  }

  // --- les figures --------------------------------------------------------------------------------------------
  const GRAIN = 2.4; // ce que couvre l'image de la roche, dans les unites de la carte
  const roche = (cote) => K.materiau('roche-carte' + cote.join(''), () => new T.MeshLambertMaterial({ vertexColors: true, map: X.texture('roche-carte' + cote.join(''), () => TERRAINS.toile('falaise', PIERRES3D.etaler(cote))) }));
  /** Un tas de faces de pierre, chacune a plat dans sa lumiere. */
  function carriere() {
    const p = [], u = [], t = [], v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], n = new T.Vector3(), m = new T.Vector3();
    /** ton(y) : la lumiere a cette hauteur. */
    function tri(a, b, c, ton) {
      v[0].set(...a); v[1].set(...b); v[2].set(...c); n.subVectors(v[1], v[0]).cross(m.subVectors(v[2], v[0])).normalize(); const [x, y, z] = [n.x, n.y, n.z].map(Math.abs), f = 0.94 + hasard(a[0] * 9 + c[2] * 5, b[1] * 11 + a[2] * 7) * 0.14;
      v.forEach((q) => { p.push(q.x, q.y, q.z); u.push(...(y > x && y > z ? [q.x, q.z] : x > z ? [q.z, q.y] : [q.x, q.y]).map((k) => k / GRAIN)); const c2 = ton(q.y) * f; t.push(c2, c2, c2); });
    }
    const figure = (m2) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); const q = new T.Mesh(g, m2); q.castShadow = q.receiveShadow = true; return q; };
    return { tri, figure, vide: () => !p.length };
  }
  const mouillee = (y) => 0.62 + 0.38 * doux(-0.02, 0.24, y);
  /** L'ile d'une silhouette (js/silhouettes.js), un morceau a la fois : { groupe, haut(x, y) : hauteur du sol, en cases de silhouette, poses, cotes : les points ou bat la mer, tillac }. a : son climat et ses couleurs. */
  function* sculpter(s, a, graine) {
    const E = etendre(s); yield; const M = modeler(E, graine), { l, h, bois } = E, { L, H, D, Y } = M, x0 = -(MARGE + s.l * PAS / 2) * CASE, z0 = -(MARGE + s.h * PAS / 2) * CASE, en = (i, j) => { const k = j * L + i, f = D[k] > -3 ? BOUGE : 0; return [x0 + (i + (hasard(i, j, graine) - 0.5) * f) * CASE, Y[k], z0 + (j + (hasard(j, i, graine + 3) - 0.5) * f) * CASE]; };
    const p = [], n = [], u = [], t = [], ix = [], rang = new Int32Array(L * H).fill(-1), roc = carriere(), cotes = [], lire = (i, j) => Y[Math.max(0, Math.min(H - 1, j)) * L + Math.max(0, Math.min(L - 1, i))], borne = (v) => Math.max(-0.7, Math.min(0.7, v));
    const point = (i, j) => { const k = j * L + i; if (rang[k] >= 0) return rang[k]; rang[k] = p.length / 3; p.push(...en(i, j)); const gx = borne((lire(i - 1, j) - lire(i + 1, j)) / CASE / 2), gz = borne((lire(i, j - 1) - lire(i, j + 1)) / CASE / 2), g = Math.hypot(gx, 1, gz), plus = Math.max(lire(i - 1, j), lire(i + 1, j), lire(i, j - 1), lire(i, j + 1)) - Y[k], c = 1 - 0.3 * doux(0.05, 0.2, plus); n.push(gx / g, 1 / g, gz / g); u.push(i / l, 1 - j / h); t.push(c, c, c); return rang[k]; };
    const mailler = (j) => { for (let i = 0; i < l; i++) {
      const ks = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]], hs = ks.map(([x, y]) => Y[y * L + x]), ds = ks.map(([x, y]) => D[y * L + x]), max = Math.max(...hs), min = Math.min(...hs);
      if (Math.max(...ds) >= 0 && Math.min(...ds) < 0 && (i + j) % 2 === 0) cotes.push({ x: x0 + (i + 0.5) * CASE, z: z0 + (j + 0.5) * CASE }); if (max < -0.1) continue;
      if ((max - min) / CASE > RAIDE) { const [A, B, C, Q] = ks.map(([x, y]) => en(x, y)); if ((i + j) % 2) { roc.tri(A, C, B, mouillee); roc.tri(B, C, Q, mouillee); } else { roc.tri(A, C, Q, mouillee); roc.tri(A, Q, B, mouillee); } continue; }
      const [A, B, C, Q] = ks.map(([x, y]) => point(x, y)); if ((i + j) % 2) ix.push(A, C, B, B, C, Q); else ix.push(A, C, Q, A, Q, B);
    } };
    for (let j = 0; j < h; j++) { if (j % BANDE === 0) yield; mailler(j); }
    // les pontons : une planche par case, juste au-dessus de l'eau
    const face = (pts, nor, i, j, ton) => { const k = p.length / 3; pts.forEach(([x, y, z, a1, b1]) => { p.push(x0 + (i + x) * CASE, y, z0 + (j + z) * CASE); n.push(...nor); u.push((i + a1) / l, 1 - (j + b1) / h); t.push(ton, ton, ton); }); ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }, bas = -0.06, W = TILLAC;
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) { if (!bois[j * l + i]) continue; cotes.push({ x: x0 + (i + 0.5) * CASE, z: z0 + (j + 0.5) * CASE }); face([[0, W, 0, 0, 0], [1, W, 0, 1, 0], [0, W, 1, 0, 1], [1, W, 1, 1, 1]], [0, 1, 0], i, j, 1); if (!bois[(j + 1) * l + i]) face([[0, W, 1, 0, 0.7], [1, W, 1, 1, 0.7], [0, bas, 1, 0, 1], [1, bas, 1, 1, 1]], [0, 0, 1], i, j, 0.7); if (!bois[j * l + i + 1]) face([[1, W, 1, 0, 0.7], [1, W, 0, 1, 0.7], [1, bas, 1, 0, 1], [1, bas, 0, 1, 1]], [1, 0, 0], i, j, 0.6); if (!bois[j * l + i - 1]) face([[0, W, 0, 0, 0.7], [0, W, 1, 1, 0.7], [0, bas, 0, 0, 1], [0, bas, 1, 1, 1]], [-1, 0, 0], i, j, 0.8); }
    const image = yield* peindre(E, M, a, graine), g = new T.BufferGeometry(); [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', t, 3]].forEach(([nom, q, k]) => g.setAttribute(nom, new T.Float32BufferAttribute(q, k))); g.setIndex(ix); const sol = new T.Mesh(g, new T.MeshLambertMaterial({ map: image, vertexColors: true })), groupe = new T.Group(); sol.castShadow = sol.receiveShadow = true; groupe.add(sol); if (!roc.vide()) groupe.add(roc.figure(roche(a.cote)));
    const haut = (x, y) => { const i = x * PAS + MARGE, j = y * PAS + MARGE, k = Math.floor(j) * l + Math.floor(i); if (bois[k]) return TILLAC; const a1 = Math.floor(i), b1 = Math.floor(j), f = i - a1, q = j - b1; return Math.max(0, lire(a1, b1) * (1 - f) * (1 - q) + lire(a1 + 1, b1) * f * (1 - q) + lire(a1, b1 + 1) * (1 - f) * q + lire(a1 + 1, b1 + 1) * f * q); };
    return { groupe, haut, cotes, poses: E.poses, tillac: E.tillac };
  }

  /** Ou planter les arbres (T) et les buissons (m) du plan : espaces, et jamais dans un grand decor. En cases de silhouette. */
  function pousses(s, poses) {
    const lue = PLANS.lire(s.zone), tous = lue.plan.flatMap((r, y) => [...r].map((c, x) => ({ c, x: x + 0.5, y: y + 0.5, v: (x * 7 + y * 13) % 6, sort: hasard(x, y, 5) }))).filter((q) => 'Tm'.includes(q.c) && poses.every((e) => Math.abs(q.x - e.x) > e.l * 0.86 || Math.abs(q.y - e.y) > e.p * 0.86)).sort((a, b) => a.sort - b.sort), l = [];
    [['T', 'grand', 12, 4.2], ['m', 'moyen', 8, 3.4]].forEach(([c, genre, max, ecart]) => { let n = 0; tous.forEach((q) => { if (q.c !== c || n >= max || l.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < ecart)) return; n += 1; l.push({ ...q, genre, taille: 0.86 + q.sort * 0.3 }); }); });
    return l.map((q) => ({ ...q, x: q.x / PAS, y: q.y / PAS }));
  }

  // --- la Terre Rouge : des falaises d'un bord a l'autre de la mer, une crete dechiquetee au-dessus, et son passage ------------------
  const ROUGE = ['#4a1c19', '#6e2c24', '#93402f', '#b3573d', '#cb7550', '#e49c72'], MUR = { de: -13.5, a: 9.3, pas: 0.16 }, COUPE = [1, 0.96, 0.87, 0.78, 0.66, 0.52, 0.37, 0.19], GORGE = 0.85, MONTE = 2.8, RAMPE = 0.5; // MUR : du fond au devant de l'image ; COUPE : les points d'un cote, du bord de l'eau vers l'axe ; GORGE : demi-largeur du passage ; MONTE : jusqu'ou la montagne s'eleve derriere lui ; RAMPE : devant, le mur s'abaisse vers l'eau, sinon il cacherait le passage
  const TRAVERS = [...COUPE.map((b) => -b), 0, ...COUPE.slice().reverse()], C = TRAVERS.length, JOUR = [-0.543, 0.784, 0.3];
  /** Une pierre sans joints : des taches, un grain et de rares fissures. Un pixel y a la taille de ceux du sol des iles. */
  const pierreRouge = () => K.materiau('terrerouge', () => new T.MeshLambertMaterial({ vertexColors: true, map: X.texture('terrerouge', () => { const n1 = X.bruit(151, 7), n2 = X.bruit(152, 24), n3 = X.bruit(153, 5); return X.peindre(112, 112, ROUGE, (u, v) => 0.56 + (n1(u, v) - 0.5) * 0.6 + (n2(u, v) - 0.5) * 0.5 - (Math.abs(n3(u, v) + (n2(u, v) - 0.5) * 0.12 - 0.5) < 0.012 ? 0.34 : 0)); }) }));
  /** { groupe, cotes, nuees } : cotes, les points au bord de l'eau, pour l'ecume ; nuees, ou accrocher des nuages. p : ou il se dresse ; passe : ou il s'ouvre, ou rien ; mer : la hauteur de l'eau. */
  function muraille(p, passe, graine, mer) {
    const n = Math.round((MUR.a - MUR.de) / MUR.pas), large = X.bruit(graine, 7), crete = X.bruit(graine + 1, 19), rude = X.bruit(graine + 2, 47), pic = X.bruit(graine + 3, 31), roc = carriere(), cotes = [], lignes = [], nuees = [];
    const arete = (f, u, v) => (1 - Math.abs(2 * f(u, v) - 1)) ** 2;
    for (let j = 0; j <= n; j++) {
      const z = MUR.de + j * MUR.pas, v = (z + 20) / 30, loin = passe === null ? 99 : Math.abs(z - passe), devant = passe !== null && z > passe, mont = devant ? 0 : doux(0, 1, 1 - loin / MONTE), plafond = devant ? 0.16 + Math.max(0, loin - GORGE) * RAMPE : 9, ouvre = doux(GORGE - 0.15, GORGE + 0.22, loin), demi = 0.86 + large(v, 0.31) * 0.44 + mont * 0.5, axe = (large(v, 0.77) - 0.5) * 0.7;
      lignes.push(TRAVERS.map((t, i) => {
        const b = Math.abs(t), cote = t < 0 ? 0.2 : 0.7, dent = (rude(v, cote) - 0.5) * 0.34 + (crete(v, cote) - 0.5) * 0.3, q = [t * demi + axe + Math.sign(t) * dent * b + (hasard(i, j, graine) - 0.5) * 0.09, z + (hasard(j, i, graine + 1) - 0.5) * 0.1];
        const plateau = 0.72 + crete(v, 0.2 + t * 0.12) * 0.5, sommet = Math.max(0, 1 - b / 0.8) ** 0.8 * ((0.16 + crete(v, 0.6) * 1.05) * arete(pic, v, 0.4 + t * 0.09) + mont * 1.7) + (b < 0.8 ? arete(rude, v, 0.5 + t * 0.24) * 0.26 : 0), h = -0.3 + doux(0, 0.2, 1 - b) * plateau + sommet;
        return [p.x + q[0], mer - 0.4 + (Math.min(h, plafond) + 0.4) * ouvre, q[1]];
      }));
      if (loin > GORGE - 0.05) [1, -1].forEach((s) => { const bout = s > 0 ? 0 : C - 1, l = lignes[j]; let i = bout; while (l[i + s][1] < mer && i + s !== C - 1 - bout) i += s; const A = l[i], B = l[i + s], k = Math.max(0, Math.min(1, (mer - A[1]) / (B[1] - A[1] || 1))); cotes.push({ x: A[0] + (B[0] - A[0]) * k - p.x, z: A[2] + (B[2] - A[2]) * k }); }); // la ou l'eau touche la pierre else if (loin > GORGE - 0.2) for (let i = 1; i < C - 1; i++) cotes.push({ x: lignes[j][i][0] - p.x, z: lignes[j][i][2] });
      if (j % 13 === 6 && loin > 2.2 && !devant) { const cote = j % 26 === 6 ? 1 : -1; nuees.push({ x: p.x + axe + cote * demi * 0.86, y: mer + 0.62 + hasard(j, 3) * 0.5, z: z + 0.3, taille: 0.3 + hasard(j, 9) * 0.16 }); }
    }
    const eclairer = (A, B, D) => { const [a, b, c] = [0, 1, 2].map((k) => B[k] - A[k]), [d, e, f] = [0, 1, 2].map((k) => D[k] - A[k]), x = b * f - c * e, y = c * d - a * f, w = a * e - b * d, l = Math.hypot(x, y, w) || 1; return 0.6 + 0.56 * Math.max(0, (x * JOUR[0] + y * JOUR[1] + w * JOUR[2]) / l); }, face = (A, B, D) => { const jour = eclairer(A, B, D); roc.tri(A, B, D, (y) => jour * (0.62 + 0.42 * doux(mer - 0.05, mer + 0.9, y))); };
    for (let j = 0; j < n; j++) for (let i = 0; i < C - 1; i++) { const A = lignes[j][i], B = lignes[j][i + 1], D = lignes[j + 1][i], Q = lignes[j + 1][i + 1]; if (Math.max(A[1], B[1], D[1], Q[1]) < mer - 0.1) continue; if ((i + j) % 2) { face(A, D, B); face(B, D, Q); } else { face(A, D, Q); face(A, Q, B); } }
    const groupe = roc.figure(pierreRouge()); groupe.frustumCulled = false; return { groupe, cotes, nuees };
  }
  return { sculpter, pousses, muraille };
})(THREE, TEXTURES, KIT, PLANS, SOLS, SILHOUETTES, TERRAINS, PIERRES3D, FALAISES3D);
