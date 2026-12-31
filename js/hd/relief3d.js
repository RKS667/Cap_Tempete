// Relief d'une zone ecrite a la main : terrasses, falaises qui ne cachent jamais le joueur, plage en pente, escaliers. Le sol peint (js/hd/sols.js) est pose dessus.
var RELIEF3D = (function (T, X, K, DECOR3D, SOLS, PLANS, TERRAINS, PIERRES3D, FALAISES3D) {
  'use strict';

  const { MARCHE } = DECOR3D, { MARGE } = SOLS, EAU = -0.5, GREVE = -0.32, FOND = -1.15; // hauteurs : surface de l'eau, sable au bord de l'eau, sable noye
  const FALAISE = 3, TOUR = 16, VUE = 9, REBORD = 0.7, LEVRE = 0.02, PEND = 0.12, ECART_COTE = 0.42, ECART_BRAS = 0.22, ARRONDI = 0.28, BOUTS = [0.14, 0.46, 0.8], FIN = 3, PLI = 0.6; // BOUTS : une falaise qui finit dans la mer descend vers elle : ce qui reste de sa hauteur a une, deux et trois cases du bout ; FIN : en combien de bandes se decoupe une case de plage en pente ; PLI : deux facettes moins pliees que ca partagent leur lumiere (cosinus) ; FALAISE : hauteur d'une falaise, en marches ; TOUR : cases relevees autour du plan ; VUE : rangees devant le joueur ou la falaise reste sous le regard de la camera, une marche par rangee ; REBORD : marche basse au pied du joueur, pour qu'on voie qu'on ne passe pas ; ECART_COTE, LEVRE, PEND : de combien l'herbe d'une falaise deborde, en haut et en bas ; ECART_BRAS : la meme chose dans un bras de mer d'une case ; ARRONDI : de combien, en cases, le hasard et l'arrondi des angles deplacent le trait de cote
  const FOND_TERRES = 4, COLLINE = 2.6; // au milieu des terres, les rangees gardees au nord du plan : le tableau se dresse tout pres ; COLLINE : la hauteur des collines d'en face, en marches
  const BORDS = [[0, 0], [1, 0], [0, 1], [1, 1]], AUTOUR = [[-1, -1], [0, -1], [-1, 0], [0, 0]]; // coins d'une case : haut gauche, haut droite, bas gauche, bas droite ; AUTOUR : les cases autour d'un coin
  const borner = (v, n) => Math.max(0, Math.min(n - 1, v));

  // --- hauteurs ----------------------------------------------------------------------
  const SAUVAGES = ['herbe', 'roche', 'terre', 'sable', 'neige', 'glace'];
  /** Les falaises d'un lieu sont-elles de vraies falaises ? Une cloison (teintes.cloison), un mur de pave ou de fonte, eux, restent droits. */
  const sauvage = (a) => !a.fonte && !a.cloison && SAUVAGES.includes((a.sols.crete || a.sols.nu)[0]);
  /** Lit les hauteurs d'une zone, marges comprises. haut(x, y) : sol de la case, en unites ; null : de l'eau. dedans : une piece, sans rien autour ; bati : ses falaises sont des murs ; nord : les rangees de terre a garder au fond. */
  function relever(lue, graine, dedans, bati = false, gardees = MARGE.haut) {
    const g = SOLS.signes(lue), rive = dedans ? null : g.rive, nord = rive && rive.terres ? Math.min(gardees, FOND_TERRES) : gardees, bruit = X.bruit(graine + 3, 5), cote = X.bruit(graine + 8, 23), notes = new Map(), dansPlan = (x, y) => x >= 0 && y >= 0 && x < lue.l && y < lue.h;
    /** Le signe de chaque case, marges comprises : releve une fois, relu des dizaines de milliers de fois. */
    const lire = (x, y) => (dedans && !dansPlan(x, y) ? '~' : SOLS.signeEn(g, x, y)), LARGE = lue.l + TOUR * 2, grille = Array.from({ length: LARGE * (lue.h + TOUR * 2) }, (_, i) => lire(i % LARGE - TOUR, Math.floor(i / LARGE) - TOUR));
    const signe = (x, y) => (x >= -TOUR && y >= -TOUR && x < lue.l + TOUR && y < lue.h + TOUR ? grille[(y + TOUR) * LARGE + x + TOUR] : lire(x, y)), base = (x, y) => (lue.relief ? Number(lue.relief[borner(y, lue.h)][borner(x, lue.l)]) : 0);
    const foulee = (x, y) => dansPlan(x, y) && !'^~#'.includes(signe(x, y)), prises = bati || dedans ? null : FALAISES3D.occupees(lue);
    /** Ce qui reste de la hauteur d'une falaise pres du bout qui plonge dans la mer. Sous un batiment ou une porte, rien ne descend. */
    function descente(x, y) {
      if (!prises || [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => prises.has((x + i) + ',' + (y + j))))) return 1; let pres = 0;
      for (const s of [-1, 1]) for (let d = 1; d <= BOUTS.length; d++) { const c = signe(x + s * d, y); if (c === '~') { pres = pres ? Math.min(pres, d) : d; break; } if (c !== '^') break; }
      return pres ? BOUTS[pres - 1] + (FALAISES3D.hasard(x, y, 11) - 0.5) * 0.26 : 1;
    }
    /** Les hauteurs d'en face : basses, pour ne pas cacher ce qui est peint au loin, et rondes. Devant nous, a peine une marche. */
    const colline = (x, y) => { const u = ((x + 64) % 32) / 32, v = ((y + 64) % 32) / 32; return rive.nord(x, y) ? REBORD + bruit(u, v) * COLLINE : REBORD + bruit(u, v) * 0.5; };
    /** Une falaise monte vers le fond ; juste devant un passage, elle reste basse pour ne pas cacher le joueur. */
    function falaise(x, y) {
      if (rive && rive.signe(x, y)) return base(x, y) + colline(x, y);
      let rang = 1; while (rang < 9 && signe(x, y + rang) === '^') rang += 1; const u = ((x + 64) % 16) / 16, v = ((y + 64) % 16) / 16, libre = bati ? base(x, y) + FALAISE + 1 : base(x, y) + REBORD + (FALAISE - REBORD + Math.round((rang - 1) * 0.75 + bruit(u, v) * 1.8)) * descente(x, y); let plafond = Infinity;
      for (let d = 1; d <= VUE; d++) for (let dx = -1; dx <= 1; dx++) if (foulee(x + dx, y - d)) plafond = Math.min(plafond, base(x + dx, y - d) + (d > 1 ? d : REBORD));
      return Math.max(base(x, y) + REBORD, Math.min(libre, plafond));
    }
    /** Lue des dizaines de milliers de fois par lieu : gardee sous une cle en nombre, bien plus rapide qu'un texte. */
    function haut(x, y) { const cle = (y + 512) * 1024 + x + 512; let h = notes.get(cle); if (h === undefined) { const c = signe(x, y); h = c === '~' || c === '=' ? null : (c === '^' ? falaise(x, y) : base(x, y) + (c === '#' ? 1 : 0)) * MARCHE; notes.set(cle, h); } return h; }
    const sable = (x, y) => haut(x, y) === 0 && !SOLS.MATIERES[signe(x, y)];
    /** Le coin en haut a gauche de la case (i, j) descend-il vers l'eau ? Pas s'il touche un ponton, de l'herbe, un pave ou un mur : eux ne bougent pas, et un trou s'ouvrirait. */
    const penche = (i, j) => { const l = AUTOUR.map(([u, v]) => [i + u, j + v]); return !dedans && l.some(([x, y]) => signe(x, y) === '~') && l.every(([x, y]) => signe(x, y) === '~' || sable(x, y)); };
    const bord = (i, j) => (penche(i, j) ? GREVE : 0), coins = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => bord(x + a, y + b)); // bord : hauteur du sable en ce coin, la meme vue de la plage et vue de l'eau
    /** Un bras de mer d'une case, entre deux rives : son trait de cote bouge moins, pour ne pas se refermer. */
    const bras = (x, y) => signe(x, y) === '~' && ((signe(x, y - 1) !== '~' && signe(x, y + 1) !== '~') || (signe(x - 1, y) !== '~' && signe(x + 1, y) !== '~'));
    /** Un angle du trait de cote s'arrondit : une pointe de terre recule vers sa seule case de terre, un creux avance vers sa seule case d'eau. */
    const arrondi = (i, j) => { const eau = AUTOUR.filter(([u, v]) => signe(i + u, j + v) === '~'), seule = eau.length === 1 ? eau[0] : eau.length === 3 ? AUTOUR.find((c) => !eau.includes(c)) : null; return seule ? seule.map((u) => (u + 0.5) * 2 * ARRONDI) : [0, 0]; };
    /** Ecart du trait de cote : le bord de l'eau n'est pas une ligne droite. */
    const ecart = (i, j) => { if (!penche(i, j)) return [0, 0]; const large = AUTOUR.some(([u, v]) => bras(i + u, j + v)) ? ECART_BRAS : ECART_COTE, u = ((i + 64) % 32) / 32, v = ((j + 64) % 32) / 32, [ax, ay] = arrondi(i, j); return [(cote(u, v) - 0.5) * large + ax, (cote(v, u) - 0.5) * large + ay]; };
    /** Hauteur sous les pieds, en un point quelconque. */
    function sousPieds(x, y) {
      const cx = Math.round(x), cy = Math.round(y); if (!sable(cx, cy)) return signe(cx, cy) === '=' ? 0 : PLANS.hauteurEn(lue, x, y) * MARCHE;
      const [a, b, c, d] = coins(cx, cy), u = x - cx + 0.5, v = y - cy + 0.5; return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
    }
    /** Hauteur de ce que l'on voit en un point : le sol, ou l'eau. */
    const surface = (x, y) => (signe(Math.round(x), Math.round(y)) === '~' && !dedans ? EAU : sousPieds(x, y));
    const x0 = dedans ? 0 : -MARGE.x, y0 = dedans ? 0 : -nord, x1 = lue.l + (dedans ? 0 : MARGE.x), y1 = lue.h + (dedans ? 0 : MARGE.bas);
    const releve = { lue, rive, signe, haut, sable, bord, coins, ecart, sousPieds, surface, dedans, bati: bati || dedans, x0, x1, y0, y1, versX: (x) => x - lue.l / 2 + 0.5, versZ: (y) => y - lue.h / 2 + 0.5 }, falaises = FALAISES3D.sculpter(releve);
    return { ...releve, falaises, cime: falaises.cime };
  }

  // --- maillage -------------------------------------------------------------------------
  /** Deux facettes voisines a peine pliees partagent leur lumiere : un talus de sable n'a pas d'aretes. */
  function adoucir(g) {
    const p = g.attributes.position, n = g.attributes.normal, avant = n.array.slice(), lots = new Map(), cle = (v) => Math.round(v * 256);
    for (let i = 0; i < p.count; i++) { const k = `${cle(p.getX(i))},${cle(p.getY(i))},${cle(p.getZ(i))}`, l = lots.get(k); if (l) l.push(i); else lots.set(k, [i]); }
    lots.forEach((l) => { if (l.length < 2) return; l.forEach((i) => {
      let x = 0, y = 0, z = 0; const [a, b, c] = [avant[i * 3], avant[i * 3 + 1], avant[i * 3 + 2]]; l.forEach((j) => { const [u, v, w] = [avant[j * 3], avant[j * 3 + 1], avant[j * 3 + 2]]; if (a * u + b * v + c * w > PLI) { x += u; y += v; z += w; } }); const r = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / r, y / r, z / r);
    }); });
  }
  /** Un quadrilatere en pente, decoupe en bandes : la lumiere y glisse au lieu de se casser en deux triangles. */
  function mailler(lot, pts, uvs, tons) {
    const melanger = (l, u, v) => l[0].map((_, k) => (l[0][k] * (1 - u) + l[1][k] * u) * (1 - v) + (l[2][k] * (1 - u) + l[3][k] * u) * v), T1 = tons.map((t) => [t]);
    for (let j = 0; j < FIN; j++) for (let i = 0; i < FIN; i++) { const c = BORDS.map(([a, b]) => [(i + a) / FIN, (j + b) / FIN]); lot.quad(c.map(([u, v]) => melanger(pts, u, v)), c.map(([u, v]) => melanger(uvs, u, v)), c.map(([u, v]) => melanger(T1, u, v)[0])); }
  }
  /** Accumule des quadrilateres (coins : haut gauche, haut droite, bas gauche, bas droite), avec un ton par coin. */
  function toileur() {
    const pos = [], uv = [], ton = [], idx = [];
    return {
      quad(points, uvs, tons) { const n = pos.length / 3; points.forEach((p, i) => { pos.push(...p); uv.push(...uvs[i]); ton.push(tons[i], tons[i], tons[i]); }); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); },
      /** Un triangle a lui tout seul : sa facette reste nette. */
      tri(points, uvs, tons) { const n = pos.length / 3; points.forEach((p, i) => { pos.push(...p); uv.push(...uvs[i]); ton.push(tons[i], tons[i], tons[i]); }); idx.push(n, n + 1, n + 2); },
      vide: () => !idx.length,
      /** Le trait ou ce maillage passe sous `niveau` : [x1, z1, x2, z2], un par triangle coupe. */
      traits(niveau) {
        const l = []; for (let t = 0; t < idx.length; t += 3) {
          const p = [0, 1, 2].map((k) => idx[t + k] * 3), coupes = p.flatMap((a, k) => { const b = p[(k + 1) % 3], ha = pos[a + 1] - niveau, hb = pos[b + 1] - niveau; if ((ha > 0) === (hb > 0)) return []; const u = ha / (ha - hb); return [pos[a] + (pos[b] - pos[a]) * u, pos[a + 2] + (pos[b + 2] - pos[a + 2]) * u]; });
          if (coupes.length === 4) l.push(coupes);
        }
        return l;
      },
      figure(matiere, doux = false) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(ton, 3)); g.setIndex(idx); g.computeVertexNormals(); if (doux) adoucir(g); const m = new T.Mesh(g, matiere); m.receiveShadow = true; m.frustumCulled = false; return m; },
    };
  }

  // --- matieres ----------------------------------------------------------------------------
  const dure = (map, plus = {}) => new T.MeshLambertMaterial({ map, vertexColors: true, shadowSide: T.DoubleSide, ...plus });
  const FRANGE = { l: 256, h: 12 }; // en pixels : huit cases de long avant de se repeter
  /** Paroi de roche, sans couture. */
  const paroi = (r) => TERRAINS.toile('falaise', PIERRES3D.etaler(r));
  /** Herbe ou neige qui deborde du haut d'une falaise. */
  function frange(r) {
    const d = X.des(83), l = FRANGE.l, vague = X.bruit(84, 34), fin = X.bruit(85, 96), n = r.length - 1;
    return X.sprite(l, FRANGE.h, (c) => { for (let x = 0; x < l; x++) { const long = d() < 0.13 ? 3 : 0, h = Math.min(FRANGE.h, Math.round(3.4 + vague(x / l, 0.3) * 5 + long)), ton = (fin(x / l, 0.7) - 0.5) * 2.4; for (let y = 0; y < h; y++) { const k = y === h - 1 && h > 3 ? (long ? n - 1 : 0) : Math.round(n - 0.6 - y * 0.42 + ton + (d() - 0.5) * 0.9); c.fillStyle = r[Math.max(0, Math.min(n, k))]; c.fillRect(x, y, 1, 1); } } });
  }
  /** Un bourrelet de neige, et des glacons dessous. */
  function corniche(r) {
    const d = X.des(87), l = FRANGE.l, vague = X.bruit(88, 26), n = r.length - 1, h = Array.from({ length: l }, (_, x) => 3 + Math.round(vague(x / l, 0.4) * 5));
    return X.sprite(l, FRANGE.h, (c) => {
      h.forEach((q, x) => { for (let y = 0; y < q; y++) { c.fillStyle = r[y >= q - 1 ? Math.max(0, n - 3) : y >= q - 2 ? Math.max(0, n - 2) : y >= q - 4 ? Math.max(0, n - 1) : n]; c.fillRect(x, y, 1, 1); } });
      for (let x = 3; x < l - 2; x += 4 + Math.floor(d() * 17)) { const long = 2 + Math.floor(d() * 5); for (let y = 0; y < long; y++) { c.fillStyle = y < long - 2 ? '#dcecf6' : '#a9cbe4'; c.fillRect(x, h[x] + y, y < long / 2 ? 2 : 1, 1); } }
    });
  }
  const GEL = ['#6fb0d2', '#97cbe3', '#bfe4f1', '#e2f6fb', '#ffffff']; // la glace d'un climat qui n'en a pas prevu
  /** La grande paroi d'un lieu : de la roche, une cloison peinte (teintes.cloison : les couleurs et la peau d'un mur de piece), ou des plaques de fonte s'il est bati dans du metal (teintes.fonte). */
  const grande = (a) => (a.cloison ? MURS3D.cloison(a.cloison) : a.fonte ? TERRAINS.toile('tole', a.cote) : paroi(a.cote));
  const DEBORDE = { herbe: (a) => frange(a.sols.herbe[1]), neige: (a) => corniche(a.sols.crete[1]) }, bordure = (a) => DEBORDE[a.sols.crete[0]];
  function* matieres(a, biome) {
    const muret = a.bois ? () => X.MOTIFS.planche(a.cote, 5) : () => X.flanc(a.dalle, 8, null, true);
    const roc = dure(X.texture('paroi' + biome, () => grande(a))); yield; const mur = dure(X.texture('muret' + biome, muret)); yield;
    const gel = dure(X.texture('gel' + biome, () => { const [motif, tons] = a.sols.glace || ['glace', GEL]; return TERRAINS.toile(motif, tons); })); yield; const frange = bordure(a) ? dure(X.texture('frange' + biome, () => bordure(a)(a)), { alphaTest: 0.5 }) : null; yield; return { roc, mur, gel, frange };
  }

  // --- construction ----------------------------------------------------------------------------
  const COTES = [{ dx: 0, dy: 1, a: [0, 1], b: [1, 1] }, { dx: 1, dy: 0, a: [1, 1], b: [1, 0] }, { dx: -1, dy: 0, a: [0, 0], b: [0, 1] }]; // sud, est, ouest : les flancs que la camera peut voir
  const RIVES = [[0, 1, 0, -1], [2, 3, 0, 1], [0, 2, -1, 0], [1, 3, 1, 0]]; // cotes d'une case, nord, sud, ouest, est : ses deux coins, et la case voisine
  const PRES = 0.56; // un bord de plage plus pres que ca du milieu d'une case d'eau la ferait paraitre a sec
  /** Case d'eau entre deux plages, dans un coin de plage, ou mangee par la vague du trait de cote : son milieu plonge. Sinon, le sable se verrait au-dessus de l'eau. Renvoie faux si la case n'en a pas besoin. */
  function creuser(R, T1, x, y, hs, place, uvEn) {
    const P = BORDS.map(place), coeur = [R.versX(x), FOND, R.versZ(y)], resserre = ([a, b, dx, dy]) => R.haut(x + dx, y + dy) === null && hs[a] !== FOND && hs[b] !== FOND, mangee = P.some(([px, py, pz]) => py !== FOND && Math.hypot(px - coeur[0], pz - coeur[2]) < PRES) || [[0, 3], [1, 2]].some(([a, b]) => hs[a] !== FOND && hs[b] !== FOND);
    if (!mangee && !RIVES.some(resserre) && hs.filter((v) => v !== FOND).length < 3) return false; const milieu = (l) => [0, 1, 2].map((k) => l.reduce((n, p) => n + p[k], 0) / l.length), profond = ([px, , pz]) => [px, FOND, pz];
    const [n, s, o, e] = RIVES.map((r) => { const m = milieu([P[r[0]], P[r[1]]]); return resserre(r) ? profond(m) : m; }), M = [[P[0], n, P[1]], [o, coeur, e], [P[2], s, P[3]]];
    BORDS.forEach(([i, j]) => { const ordre = i === j ? [1, 3, 0, 2] : [0, 1, 2, 3], pts = [M[j][i], M[j][i + 1], M[j + 1][i], M[j + 1][i + 1]], uvs = BORDS.map(([u, v]) => uvEn([(i + u) / 2, (j + v) / 2])); T1.quad(ordre.map((k) => pts[k]), ordre.map((k) => uvs[k]), [1, 1, 1, 1]); }); return true; // un quart tourne sur deux : chaque triangle touche le milieu
  }
  /** Dessus des cases, et bande de sable noye tout autour de la plage. */
  function dessusEn(R, T1, x, y) {
    const { haut, signe, sable } = R, h = haut(x, y), l = R.lue.l + MARGE.x * 2, p = R.lue.h + MARGE.haut + MARGE.bas, X0 = R.versX(x) - 0.5, Z0 = R.versZ(y) - 0.5; let hs;
    if (h === null) { if (R.dedans || ![-1, 0, 1].some((i) => [-1, 0, 1].some((j) => sable(x + i, y + j)))) return; hs = BORDS.map(([i, j]) => (AUTOUR.some(([u, v]) => sable(x + i + u, y + j + v)) ? R.bord(x + i, y + j) : FOND)); }
    else if ('/<>'.includes(signe(x, y))) return; else hs = sable(x, y) ? R.coins(x, y) : BORDS.map(([i, j]) => R.falaises.hautEn(x, y, i, j));
    const ombre = ([i, j], k) => 1 - Math.min(3, R.falaises.angle(x + i, y + j).hauts.filter((q) => q !== null && h !== null && q > hs[k] + 0.1).length) * 0.12;
    const place = ([i, j], k) => { const u = R.falaises.angle(x + i, y + j), [dx, dz] = hs[k] === GREVE ? R.ecart(x + i, y + j) : [u.dx, u.dz]; return [X0 + i + dx, hs[k], Z0 + j + dz]; };
    const uvEn = ([i, j]) => [(x + i + MARGE.x) / l, 1 - (y + j + MARGE.haut) / p]; if (h === null && creuser(R, T1, x, y, hs, place, uvEn)) return;
    if (h !== null && sable(x, y) && hs.some((v) => v !== hs[0])) mailler(T1, BORDS.map(place), BORDS.map(uvEn), BORDS.map(ombre)); else T1.quad(BORDS.map(place), BORDS.map(uvEn), BORDS.map(ombre));
  }
  /** Flancs d'une case, jusqu'au sol de la case voisine. */
  function flancsEn(R, lots, x, y) {
    const { haut, signe } = R, h = haut(x, y); if (h === null || R.sable(x, y) || '/<>'.includes(signe(x, y))) return; const X0 = R.versX(x) - 0.5, Z0 = R.versZ(y) - 0.5, matiere = SOLS.MATIERES[signe(x, y)], pierre = matiere === 'dalle' || R.dedans, coiffee = matiere === 'herbe' || matiere === 'crete';
    COTES.forEach((cote) => {
      const { dx, dy, a, b } = cote, vx = x + dx, vy = y + dy, q = haut(vx, vy), bas = q === null ? (R.dedans ? -0.7 : FOND) : R.sable(vx, vy) ? Math.min(0, ...R.coins(vx, vy)) : q, unie = signe(vx, vy) !== '^'; if (unie && bas > h - 0.01) return;
      const pa = [X0 + a[0], Z0 + a[1]], pb = [X0 + b[0], Z0 + b[1]], long = (p) => (dx ? p[1] : p[0]);
      if (pierre) { if (bas > h - 0.01) return; lots.mur.quad([[pa[0], h, pa[1]], [pb[0], h, pb[1]], [pa[0], bas, pa[1]], [pb[0], bas, pb[1]]], [[long(pa), h * 2], [long(pb), h * 2], [long(pa), bas * 2], [long(pb), bas * 2]], [1, 1, 0.74, 0.74]); return; }
      const bouts = FALAISES3D.tailler(R, R.falaises, matiere === 'glace' ? lots.gel : lots.roc, x, y, cote, unie ? [bas, bas] : [a, b].map(([i, j]) => R.falaises.hautEn(vx, vy, i - dx, j - dy))); if (!bouts || !coiffee || !lots.frange) return;
      const f = ([X1, Y1, Z1], tombe) => [X1 + dx * (tombe ? PEND : LEVRE), Y1 + (tombe ? -0.37 : 0.005), Z1 + dy * (tombe ? PEND : LEVRE)], [g, d] = bouts, u = (p) => long([p[0], p[2]]) / 8; lots.frange.quad([f(g), f(d), f(g, true), f(d, true)], [[u(g), 1], [u(d), 1], [u(g), 0], [u(d), 0]], [1, 1, 1, 1]);
    });
  }

  const GRADINS = 4;
  /** Escaliers : des blocs de pierre, du plus bas au plus haut. */
  function escaliers(R, a, biome) {
    const g = new T.Group(), m = K.matiere('gradin' + a.dalle.join(''), () => X.MOTIFS.roche(a.dalle, 45)), PENTES = { '/': [0, -1], '<': [-1, 0], '>': [1, 0] };
    for (let y = 0; y < R.lue.h; y++) for (let x = 0; x < R.lue.l; x++) {
      const sens = PENTES[R.signe(x, y)]; if (!sens) continue; const pied = R.haut(x, y);
      for (let k = 0; k < GRADINS; k++) { const h = MARCHE * (k + 1) / GRADINS, d = (k + 0.5) / GRADINS - 0.5, b = K.bloc(sens[0] ? 1 / GRADINS : 1, h + 0.5, sens[0] ? 1 : 1 / GRADINS, m, R.versX(x) + sens[0] * d, pied - 0.5, R.versZ(y) + sens[1] * d); g.add(b); }
    }
    return g;
  }

  /** Le sol complet, bati par morceaux : { groupe, gradins, rive, liberer }. `gradins` : a fondre avec le reste du decor ; `rive` : le trait de cote, pour l'ecume. */
  function* dresser(R, a, biome) {
    const M = yield* matieres(a, biome), T1 = toileur(), lots = { roc: toileur(), gel: toileur(), mur: toileur(), frange: M.frange && toileur() }, groupe = new T.Group(), peinture = new T.CanvasTexture(yield* SOLS.peindreParRangs(R.lue, a, { greve: !R.dedans }));
    peinture.colorSpace = T.SRGBColorSpace; peinture.magFilter = T.NearestFilter; peinture.minFilter = T.LinearMipmapLinearFilter; peinture.anisotropy = 4;
    for (let y = R.y0 - 1; y <= R.y1; y++) { yield; for (let x = R.x0 - 1; x <= R.x1; x++) { if (x >= R.x0 && y >= R.y0 && x < R.x1 && y < R.y1) flancsEn(R, lots, x, y); dessusEn(R, T1, x, y); } }
    yield; const sol = T1.figure(DECOR3D.tacher(dure(peinture)), true); sol.castShadow = true; groupe.add(sol);
    for (const [k, t] of Object.entries(lots)) { if (!t || t.vide()) continue; yield; const f = t.figure(M[k]); f.castShadow = k !== 'frange'; groupe.add(f); }
    yield;
    const liberer = () => { groupe.children.forEach((m) => m.geometry.dispose()); peinture.dispose(); [sol.material, ...Object.values(M)].forEach((m) => m && m.dispose()); };
    return { groupe, gradins: escaliers(R, a, biome), rive: R.dedans ? [] : T1.traits(EAU), liberer };
  }
  const construire = (...x) => X.finir(dresser(...x));

  const LOIN = 1.5, PAS = 4, BORDURE = 2; // LOIN : au-dela, en cases, plus d'ecume ; PAS : points releves par case ; BORDURE : cases relevees autour de la zone
  /** Les cotes d'une case qui tombe a pic dans l'eau, un quai ou une falaise, le tour des blocs tombes a son pied et celui des barques. */
  const PIEDS = [[0, 0, 1, 0, 0, -1], [0, 1, 1, 1, 0, 1], [0, 0, 0, 1, -1, 0], [1, 0, 1, 1, 1, 0]];
  function aPic(R) {
    const l = []; for (let y = R.y0 - 1; y <= R.y1; y++) for (let x = R.x0 - 1; x <= R.x1; x++) { if (R.haut(x, y) === null || R.sable(x, y)) continue; const X0 = R.versX(x) - 0.5, Z0 = R.versZ(y) - 0.5; PIEDS.forEach(([a, b, c, d, dx, dy]) => { if (R.haut(x + dx, y + dy) !== null) return; const p = R.falaises.angle(x + a, y + b), q = R.falaises.angle(x + c, y + d); l.push([X0 + a + p.dx, Z0 + b + p.dz, X0 + c + q.dx, Z0 + d + q.dz]); }); }
    [...R.lue.objets, ...R.lue.meubles].filter((o) => BARQUES3D.embarcation(o) && R.haut(o.x, o.y) === null).forEach((o) => BARQUES3D.flottaison(R, o).forEach(([x1, y1, x2, y2]) => l.push([R.versX(x1), R.versZ(y1), R.versX(x2), R.versZ(y2)]))); R.lue.objets.filter((o) => RADE3D.aFlot(R, o)).forEach((o) => RADE3D.flottaison(o).forEach(([x1, y1, x2, y2]) => l.push([R.versX(x1), R.versZ(y1), R.versX(x2), R.versZ(y2)])));
    R.falaises.eboulis().forEach(({ x, y, taille }) => { const r = taille * 0.42, p = Array.from({ length: 7 }, (_, k) => [R.versX(x) + Math.cos(k * Math.PI / 3) * r, R.versZ(y) + Math.sin(k * Math.PI / 3) * r]); for (let k = 0; k < 6; k++) l.push([...p[k], ...p[k + 1]]); });
    return l;
  }
  /** Distance d'un point du monde au trait de cote tel qu'on le voit (`rive`, de construire), pour l'ecume. Relevee d'avance tous les quarts de case, comme l'image du rivage : chaque trait marque les points qui l'entourent. */
  function distance(R, rive) {
    const X0 = R.versX(R.x0) - BORDURE, Z0 = R.versZ(R.y0) - BORDURE, l = (R.x1 - R.x0 + BORDURE * 2) * PAS, p = (R.y1 - R.y0 + BORDURE * 2) * PAS, carte = new Float32Array(l * p).fill(LOIN * LOIN);
    [...rive, ...aPic(R)].forEach((t) => {
      const [x1, z1, x2, z2] = t, dx = x2 - x1, dz = z2 - z1, n = dx * dx + dz * dz || 1, i0 = Math.max(0, Math.ceil((Math.min(x1, x2) - LOIN - X0) * PAS)), i1 = Math.min(l - 1, (Math.max(x1, x2) + LOIN - X0) * PAS), j0 = Math.max(0, Math.ceil((Math.min(z1, z2) - LOIN - Z0) * PAS)), j1 = Math.min(p - 1, (Math.max(z1, z2) + LOIN - Z0) * PAS);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { // le point du trait le plus proche, au carre : la racine se prend une seule fois, a la fin
        const x = X0 + i / PAS - x1, z = Z0 + j / PAS - z1, u = Math.max(0, Math.min(1, (x * dx + z * dz) / n)), a = x - dx * u, b = z - dz * u, d = a * a + b * b; if (d < carte[j * l + i]) carte[j * l + i] = d;
      }
    });
    return (x, z) => { const i = Math.round((x - X0) * PAS), j = Math.round((z - Z0) * PAS); return i < 0 || j < 0 || i >= l || j >= p ? LOIN : Math.sqrt(carte[j * l + i]); };
  }

  /** Images des parois, pour le rendu classique : roche, muret, herbe qui deborde (ou null). */
  const images = (a) => ({ roc: grande(a), mur: a.bois ? X.MOTIFS.planche(a.cote, 5) : X.flanc(a.dalle, 8, null, true), frange: bordure(a) ? bordure(a)(a) : null });
  return { images, relever, sauvage, construire, dresser, distance, EAU, MARCHE, LOIN, BORDURE };
})(THREE, TEXTURES, KIT, DECOR3D, SOLS, PLANS, TERRAINS, PIERRES3D, FALAISES3D);
