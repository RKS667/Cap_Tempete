// Sol peint des zones ecrites a la main : une seule image, ou l'herbe, le sable et les chemins se rejoignent par des bords irreguliers. Sert aux deux rendus.
var SOLS = (function (X, TERRAINS, DETAILS_SOL, MOSAIQUES, RIVES) {
  'use strict';

  const N = X.N, MARGE = { x: 9, haut: 10, bas: 5 }, FLOU = 7, MASQUE = 127; // MARGE : cases peintes au-dela du plan ; FLOU : ampleur des bords irreguliers, en pixels
  const SIGNES = '~.,":;_=^#/<>*', MATIERES = { '*': 'glace', '"': 'herbe', ';': 'herbe', ':': 'terre', _: 'dalle', '/': 'dalle', '<': 'dalle', '>': 'dalle', '=': 'eau', '~': 'eau', '^': 'crete', '#': 'dalle' };
  const NOMS = ['eau', 'nu', 'herbe', 'terre', 'dalle', 'crete', 'glace'], rang = Object.fromEntries(NOMS.map((n, i) => [n, i])), DROITS = Uint8Array.from(NOMS, (n) => (['eau', 'dalle', 'crete'].includes(n) ? 1 : 0)); // DROITS : matieres aux bords nets, sauf un dallage de glacage ou de roche brute
  const VOISINES = [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]];

  // --- ce qu'il y a sous chaque case -------------------------------------------------
  const COTES = [[1, 0], [-1, 0], [0, 1], [0, -1]], BARQUES = (o) => o.genre === 'bateau' || o.meuble === 'barque';
  /** Une barque flotte si l'eau la touche ; sinon elle est tiree au sec, et le sol passe dessous. */
  const aFlot = (plan, o) => COTES.some(([dx, dy]) => (plan[o.y + dy] || '')[dx > 0 ? o.x + (o.l || 1) - 1 + dx : o.x + dx] === '~');
  /** Pose sur l'eau, sans banc de sable dessous. */
  const flotte = (o, plan) => o.flotte === true || (BARQUES(o) && aFlot(plan, o)) || o.modele === 'chaine' || o.type === 'gouffre';
  const connues = new WeakMap();
  const PERCHES = 'Tm', BATI = '%', JAMAIS_DESSOUS = '#='; // PERCHES : ce qui pousse volontiers sur une falaise ; BATI : un mur de cachette, pose a meme le sol, jamais sur un muret ni sur un ponton
  /** Un signe de sol par case : sous un objet ou un batiment, celui qui domine autour. Jamais la falaise, qui avalerait l'objet, sauf pour une porte taillee dedans ou un arbre. Un objet `noye` laisse l'eau telle quelle : il attend la maree basse. */
  function signes(lue) {
    if (connues.has(lue)) return connues.get(lue);
    const { plan, l, h, objets, meubles } = lue, dessus = new Map([...objets.filter((o) => o.lettre !== 'passage' && o.lettre !== 'porte'), ...meubles].map((o) => [o.x + ',' + o.y, o])), sol = (x, y) => { const c = (plan[y] || '')[x]; return c && SIGNES.includes(c) && !dessus.has(x + ',' + y) ? c : null; };
    const portes = new Set(objets.filter((o) => o.genre === 'porte').map((o) => o.x + ',' + o.y)), enRoche = (x, y) => portes.has(x + ',' + y) || PERCHES.includes((plan[y] || '')[x] || ' ');
    const vote = (x, y, o) => {
      if (o && (flotte(o, plan) || (o.noye && (plan[y] || '')[x] === '~'))) return '~'; const voix = {}, roche = enRoche(x, y), bati = (plan[y] || '')[x] === BATI;
      VOISINES.forEach(([dx, dy, poids]) => { const c = sol(x + dx, y + dy); if (c && c !== '~' && (c !== '^' || roche) && !(bati && JAMAIS_DESSOUS.includes(c))) { const k = '/<>'.includes(c) ? '_' : c === ',' ? '.' : c === ';' ? '"' : c; voix[k] = (voix[k] || 0) + poids; } }); const [mieux] = Object.entries(voix).sort((a, b) => b[1] - a[1]); return mieux ? mieux[0] : '.';
    };
    const g = Array.from({ length: h }, (_, y) => Array.from({ length: l }, (_, x) => sol(x, y) || vote(x, y, dessus.get(x + ',' + y)))); g.rive = lue.origine ? RIVES.tracer({ ...lue.origine, graine: l * 3 + h }) : null; connues.set(lue, g); return g; // g.rive : la terre d'en face, hors du plan des pieds
  }
  const borner = (v, n) => Math.max(0, Math.min(n - 1, v));
  /** Le signe d'une case, meme au-dela du plan : le bord se prolonge. */
  const signeEn = (g, x, y) => { const loin = g.rive && g.rive.signe(x, y); if (loin) return loin; const c = g[borner(y, g.length)][borner(x, g[0].length)]; return (x < 0 || y < 0 || x >= g[0].length || y >= g.length) && c === '=' ? '~' : c; };

  // --- matieres ------------------------------------------------------------------------
  const { G, ecart } = TERRAINS, TUILE = G / N, REPLI = G - 1; // TUILE : cases d'un motif ; REPLI : le motif recommence
  const BOIS = new Set(['planche', 'parquet']);
  const NATURELS = new Set(['sable', 'terre', 'herbe', 'neige', 'roche']); // les matieres que le pied et le vent melangent
  /** a.sols : { nu: [motif, couleurs], herbe, terre, dalle, crete, glace }. Une matiere oubliee prend celle du sol nu. Renvoie, par matiere, son motif, ses couleurs et ses pixels. Une a la fois : un motif est long a tracer. */
  function* tuilesDe(a) { const l = []; for (const nom of NOMS) { yield; const s = a.sols[nom] || (nom === 'eau' ? null : a.sols.nu); l.push(s ? { motif: s[0], rampe: s[1], px: TERRAINS.motif(s[0], s[1]) } : null); } return l; }

  const teinter = (p, f) => 0xff000000 | (Math.min(255, ((p >> 16) & 255) * f) << 16) | (Math.min(255, ((p >> 8) & 255) * f) << 8) | Math.min(255, (p & 255) * f);
  /** Decalages lisses qui tordent les bords : deux tables de 128 x 128. */
  const torsion = (() => { const f = [X.bruit(501, 14), X.bruit(502, 14), X.bruit(503, 34)], t = [new Int8Array(16384), new Int8Array(16384)]; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = x / 128, v = y / 128, fin = (f[2](u, v) - 0.5) * 5; t[0][y * 128 + x] = Math.round((f[0](u, v) - 0.5) * 2 * FLOU + fin); t[1][y * 128 + x] = Math.round((f[1](u, v) - 0.5) * 2 * FLOU + fin); } return t; })();
  /** Un hasard entre 0 et 1, toujours le meme au meme endroit. */
  const hasard = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };

  const MOUILLE = 0.74;
  /** Image du sol de toute la zone, marges comprises, une rangee de cases a la fois. greve : peindre aussi le sable noye, tout autour de la plage. */
  function* peindreParRangs(lue, a, { greve = false } = {}) {
    const g = signes(lue), cl = lue.l + MARGE.x * 2, ch = lue.h + MARGE.haut + MARGE.bas, L = cl * N, H = ch * N, toile = X.creerToile(L, H), c = toile.getContext('2d'), im = c.createImageData(L, H), sortie = new Uint32Array(im.data.buffer), tuiles = yield* tuilesDe(a), nu = tuiles[rang.nu];
    const mats = new Uint8Array(cl * ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cl; x++) mats[y * cl + x] = rang[MATIERES[signeEn(g, x - MARGE.x, y - MARGE.haut)] || 'nu'];
    const matEn = (cx, cy) => mats[borner(cy, ch) * cl + borner(cx, cl)], pure = (cx, cy) => { const m = matEn(cx, cy); return VOISINES.every(([dx, dy]) => matEn(cx + dx, cy + dy) === m); }, V = { sortie, L, tuiles, matEn, pavees: PAVES.creer(tuiles, matEn), roche: a.cote && !a.dedans && !a.fonte ? enPixel(X.rvb(a.cote[Math.max(0, a.cote.length - 2)])) : 0 };
    for (let cy = 0; cy < ch; cy++) { yield; for (let cx = 0; cx < cl; cx++) {
      const m = matEn(cx, cy), x0 = cx * N, y0 = cy * N, tuile = tuiles[m], ox = (cx % TUILE) * N, oy = (cy % TUILE) * N;
      if (m === rang.eau) { if (greve && VOISINES.some(([dx, dy]) => matEn(cx + dx, cy + dy) === rang.nu)) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) sortie[(y0 + y) * L + x0 + x] = teinter(nu.px[(oy + y) * G + ox + x], MOUILLE); continue; }
      if (!tuile) continue;
      if (pure(cx, cy)) { for (let y = 0; y < N; y++) sortie.set(tuile.px.subarray((oy + y) * G + ox, (oy + y) * G + ox + N), (y0 + y) * L + x0); continue; }
      peindreBord(V, cx, cy);
    } }
    if (!a.dedans && a.mousse !== false && a.sols.herbe && a.sols.herbe[0] === 'herbe') yield* moussir(V, a.sols.herbe[1], cl, ch, semence(lue));
    (a.mosaiques || []).forEach((q) => MOSAIQUES.poser({ bois: BOIS.has((tuiles[matEn(q.x + MARGE.x, q.y + MARGE.haut)] || nu).motif), sortie, L, H, N, dx: MARGE.x, dy: MARGE.haut, rvb: X.rvb, ouvert: (cx, cy) => { const m = matEn(cx, cy); return m === rang.dalle || (m === rang.nu && !NATURELS.has(nu.motif)); } }, q));
    yield; c.putImageData(im, 0, 0); yield; const libres = relever(lue, tuiles, matEn, pure, cl); yield; DETAILS_SOL.peindre(c, libres, a); return toile;
  }
  /** Le meme, d'un trait. */
  const peindre = (...x) => X.finir(peindreParRangs(...x));
  /** Les cases ou poser un detail : d'une seule matiere, et sur le plan ou tout pres. */
  function relever(lue, tuiles, matEn, pure, cl) {
    const l = [], loin = DETAILS_SOL.LOIN + 1, mer = (cx, cy) => { for (let r = 1; r < loin; r++) for (let i = -r; i <= r; i++) if ([[i, -r], [i, r], [-r, i], [r, i]].some(([dx, dy]) => matEn(cx + dx, cy + dy) === rang.eau)) return r; return loin; };
    for (let cy = MARGE.haut - 3; cy < MARGE.haut + lue.h + 2; cy++) for (let cx = MARGE.x - 4; cx < MARGE.x + lue.l + 4; cx++) { const m = matEn(cx, cy); if (m === rang.eau || !tuiles[m] || !pure(cx, cy)) continue; l.push({ x: cx * N, y: cy * N, motif: tuiles[m].motif, rampe: tuiles[m].rampe, cle: cy * cl + cx, get mer() { return mer(cx, cy); } }); } return l;
  }

  // --- les paves : poses un a un --------------------------------------------------------------------------------------
  /** Un pave appartient en entier a une matiere. Au bord d'un sol naturel, il en manque, et d'autres ont roule plus loin. */
  const PAVES = {
    creer(tuiles, matEn) {
      const droits = tuiles.map((t, k) => Boolean(DROITS[k]) && !(k === rang.dalle && t && NATURELS.has(t.motif))), pave = tuiles.map((t) => Boolean(t && t.motif === 'dalle')), latte = tuiles.map((t) => Boolean(t && t.motif === 'planche')), naturel = tuiles.map((t) => Boolean(t && NATURELS.has(t.motif))), P = TERRAINS.paves(), connus = new Map(), D = N;
      /** A quelle distance du point (x, y), en pixels, commence la premiere case qui remplit `si` ? */
      const loinDe = (x, y, si) => { const cx = Math.floor(x / D), cy = Math.floor(y / D); let mieux = 99; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!si(matEn(cx + i, cy + j))) continue; const dx = Math.max((cx + i) * D - x, 0, x - (cx + i + 1) * D), dy = Math.max((cy + j) * D - y, 0, y - (cy + j + 1) * D); mieux = Math.min(mieux, Math.hypot(dx, dy)); } return mieux; };
      /** La matiere du pave dont le milieu est en (x, y), ou -1 s'il n'y a pas de pave la. */
      function decider(x, y) {
        const m = matEn(Math.floor(x / D), Math.floor(y / D)), sort = hasard(Math.round(x), Math.round(y)); if (droits[m] && !pave[m]) return -1;
        if (!pave[m]) { const pres = loinDe(x, y, (q) => pave[q]); return pres < 9 && sort < (pres < 5 ? 0.4 : 0.14) ? matEnPave(x, y) : -1; }
        const loin = loinDe(x, y, (q) => naturel[q] && !droits[q]); if (loin < 15 && sort < (loin < 5 ? 0.6 : loin < 10 ? 0.26 : 0.07)) return -1;
        const i = ((Math.floor(y) & MASQUE) << 7) | (Math.floor(x) & MASQUE), q = matEn(Math.floor((x + torsion[0][i]) / D), Math.floor((y + torsion[1][i]) / D)); return pave[q] && !droits[m] ? q : m; // deux pavages qui se touchent s'engrenent
      }
      function matEnPave(x, y) { const cx = Math.floor(x / D), cy = Math.floor(y / D), v = VOISINES.find(([dx, dy]) => pave[matEn(cx + dx, cy + dy)]); return v ? matEn(cx + v[0], cy + v[1]) : -1; }
      return {
        pave, naturel, latte, droits,
        /** La matiere du pave qui couvre le pixel (x, y) de l'image, ou -1. */
        en(x, y) { const u = x & REPLI, v = y & REPLI, p = P.liste[P.id[v * G + u]], px = x - ecart(u, p.x), py = y - ecart(v, p.y), cle = Math.round(px) * 16384 + Math.round(py); let m = connus.get(cle); if (m === undefined) { m = decider(px, py); connus.set(cle, m); } return m; },
      };
    },
  };

  const LATTE = 8, BOUT = 5, MANQUE = { long: 44, part: 0.16 }; // LATTE : hauteur d'une planche, en pixels ; BOUT : ce que l'une depasse, ou manque, au bord d'un ponton ; MANQUE : au premier rang, une planche a pu partir
  /** Au bord d'un sol naturel, les planches ont des bouts inegaux : la matiere qu'on voit au pixel (x, y), ou -1 si rien ne change. */
  function bouter({ matEn, pavees: { latte, naturel } }, x, y) {
    const cy = Math.floor(y / N), ex = Math.round(x / N), rang = Math.floor(y / LATTE), g = matEn(ex - 1, cy), d = matEn(ex, cy); if (latte[g] !== latte[d] && (latte[g] ? naturel[d] : naturel[g])) { const bord = ex * N + Math.round((hasard(rang, ex) - 0.5) * 2 * BOUT); if (Math.abs(x - ex * N) <= BOUT) return x < bord ? g : d; }
    const m = matEn(Math.floor(x / N), cy); if (!latte[m]) return -1; const voisin = y % N < LATTE ? matEn(Math.floor(x / N), cy - 1) : y % N >= N - LATTE ? matEn(Math.floor(x / N), cy + 1) : m;
    return naturel[voisin] && hasard(Math.floor((x + rang * 17) / MANQUE.long), rang) < MANQUE.part ? voisin : -1;
  }

  const T2 = N + 6, GEL = 1.6; // T2 : une case, et trois pixels de plus tout autour ; GEL : une plaque de glace a des bords plus tordus que l'herbe
  /** Le coin d'une plaque de glace est rond. (x, y) : le pixel, compte dans l'image, qui tombe sur une case gelee ; renvoie ce qu'on y voit. */
  function geler(matEn, droits, x, y) {
    const cx = Math.floor(x / N), cy = Math.floor(y / N), g = rang.glace, u = x - cx * N + 0.5, v = y - cy * N + 0.5;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const a = matEn(cx + sx, cy), b = matEn(cx, cy + sy); if (a === g || b === g || droits[a] || droits[b]) continue; if (Math.hypot(sx > 0 ? u : N - u, sy > 0 ? v : N - v) > N) return a; } return g;
  }
  /** Matiere de chaque pixel d'une case et de ses abords : celle de sa case, ou de la voisine si le bord tordu passe par la. */
  function matieresAutour(V, cx, cy) {
    const { matEn, pavees } = V;
    const neuf = new Uint8Array(9), local = new Uint8Array(T2 * T2); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) neuf[j * 3 + i] = matEn(cx + i - 1, cy + j - 1);
    const { pave, naturel, latte, droits } = pavees, avec = neuf.some((m) => pave[m]), boise = neuf.some((m) => latte[m]), dessous = neuf.find((m) => naturel[m] && !droits[m]), tord = neuf.includes(rang.glace) ? GEL : 1; // dessous : ce qui se voit la ou un pave manque
    for (let y = 0; y < T2; y++) for (let x = 0; x < T2; x++) {
      const px = x - 3 + N, py = y - 3 + N, m = neuf[Math.floor(py / N) * 3 + Math.floor(px / N)], X0 = cx * N + x - 3, Y0 = cy * N + y - 3, bout = boise ? bouter(V, X0, Y0) : -1; if (bout >= 0) { local[y * T2 + x] = bout; continue; } if (droits[m] && !pave[m]) { local[y * T2 + x] = m; continue; } // px, py : comptes depuis la case du coin
      const i = ((Y0 & MASQUE) << 7) | (X0 & MASQUE), tx = Math.round(torsion[0][i] * tord), ty = Math.round(torsion[1][i] * tord); let q = neuf[Math.floor((py + ty) / N) * 3 + Math.floor((px + tx) / N)]; if (q === rang.glace) q = geler(matEn, droits, X0 + tx, Y0 + ty);
      if (avec) { const k = pavees.en(X0, Y0); if (k >= 0) { local[y * T2 + x] = k; continue; } }
      const naturelle = droits[q] || pave[q] ? m : q; local[y * T2 + x] = pave[naturelle] && dessous !== undefined ? dessous : naturelle;
    }
    return local;
  }
  /** Case ou plusieurs matieres se touchent : l'herbe deborde et fait de l'ombre, les paves ont une epaisseur, le sable est mouille pres de l'eau. */
  function peindreBord(V, cx, cy) {
    const { sortie, L, tuiles, matEn, pavees: { pave, latte, droits } } = V, coulee = droits[rang.dalle] ? -1 : rang.dalle, local = matieresAutour(V, cx, cy), x0 = cx * N, y0 = cy * N, ox = (cx % TUILE) * N, oy = (cy % TUILE) * N, nu = tuiles[rang.nu];
    const T = tuiles[rang.dalle], taillee = matEn(cx, cy) === rang.dalle && T && TAILLES.has(T.motif), voisins = taillee ? VOISINES.filter(([dx, dy]) => matEn(cx + dx, cy + dy) !== rang.dalle) : null, rebord = taillee ? enPixel(X.rvb(T.rampe[Math.max(0, T.rampe.length - 2)])) : 0;
    const C = tuiles[rang.crete], rocheuse = V.roche && matEn(cx, cy) === rang.crete && C && NUES.has(C.motif), vides = rocheuse ? VOISINES.filter(([dx, dy]) => matEn(cx + dx, cy + dy) !== rang.crete) : null;
    const en = (x, y) => local[(y + 3) * T2 + x + 3], eau = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => matEn(cx + dx, cy + dy) === rang.eau);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const m = en(x, y); let p = (tuiles[m] || nu).px[(oy + y) * G + ox + x];
      if (m === rang.herbe) { if (en(x, y + 1) !== m) p = teinter(p, 0.5); else if (en(x, y + 3) !== m || en(x - 1, y) !== m || en(x + 1, y) !== m) p = teinter(p, (x * 5 + y) % 3 ? 0.78 : 1.22); }
      else if (m === coulee) { if (en(x, y + 1) !== m) p = teinter(p, 0.7); else if (en(x, y + 3) !== m || en(x + 1, y) !== m) p = teinter(p, 0.86); else if (en(x, y - 1) !== m || en(x - 1, y) !== m) p = teinter(p, 1.1); }
      else if (coulee > 0 && (en(x, y - 1) === coulee || en(x, y - 2) === coulee || en(x - 1, y - 2) === coulee)) p = teinter(p, 0.58);
      else if (m !== rang.crete && (en(x, y - 1) === rang.herbe || en(x, y - 3) === rang.herbe)) p = teinter(p, 0.74);
      else if (pave[m]) { if (!pave[en(x, y + 1)]) p = teinter(p, 0.5); else if (!pave[en(x + 1, y)]) p = teinter(p, 0.66); else if (!pave[en(x, y - 1)] || !pave[en(x - 1, y)]) p = teinter(p, 1.16); }
      else if (pave[en(x, y - 1)] || pave[en(x - 1, y)] || pave[en(x - 1, y - 2)]) p = teinter(p, 0.76);
      else if (m === rang.glace) { if (en(x, y - 1) !== m) p = teinter(p, 0.62); else if (en(x, y - 3) !== m || en(x - 1, y) !== m) p = teinter(p, 0.8); else if (en(x, y + 1) !== m || en(x + 1, y) !== m) p = teinter(p, 1.16); }
      else if (en(x, y + 1) === rang.glace || en(x - 1, y) === rang.glace) p = teinter(p, 0.86); else if (en(x, y - 1) === rang.glace) p = teinter(p, 1.12);
      else if (latte[m]) { if (!latte[en(x, y + 1)] || !latte[en(x + 1, y)] || !latte[en(x - 1, y)]) p = teinter(p, 0.5); else if (!latte[en(x, y - 1)]) p = teinter(p, 1.2); }
      else if (latte[en(x, y - 1)] || latte[en(x, y - 2)] || latte[en(x - 1, y - 1)] || latte[en(x, y - 3)]) p = teinter(p, 0.62);
      else if (m === rang.dalle && (en(x, y + 1) !== m || en(x, y - 1) !== m || en(x + 1, y) !== m || en(x - 1, y) !== m)) p = teinter(p, 0.55);
      else if (m === rang.dalle && (en(x, y + 3) !== m || en(x, y - 3) !== m || en(x + 3, y) !== m || en(x - 3, y) !== m)) p = teinter(p, 1.14);
      if (taillee && m === rang.dalle) { const k = border(voisins, x, y, cx, cy); if (k) p = k === 1 ? teinter(rebord, 0.42) : teinter(rebord, k); }
      if (rocheuse && m === rang.crete) { const k = affleurer(vides, x, y, x0 + x, y0 + y); if (k) p = k === 1 ? teinter(p, 0.62) : teinter(V.roche, k); }
      if (m === rang.nu && eau.some(Boolean)) { const d = Math.min(eau[0] ? N - 1 - x : 99, eau[1] ? x : 99, eau[2] ? N - 1 - y : 99, eau[3] ? y : 99) + torsion[0][(((y0 + y) & MASQUE) << 7) | ((x0 + x) & MASQUE)] * 0.5; if (d < 10) p = teinter(p, d < 4 ? 0.72 : 0.86); }
      sortie[(y0 + y) * L + x0 + x] = p;
    }
  }

  // --- la levre d'une falaise ------------------------------------------------------------------------------------------------
  const LEVRE = { large: 5, vague: 0.45 }, NUES = new Set(['sable', 'terre', 'roche']); // en pixels : au bord du vide, la terre s'arrete et la roche affleure ; vague : ce que la largeur suit des bords tordus ; NUES : ce qui ne deborde pas de la falaise, a la difference de l'herbe et de la neige
  /** Le pixel (x, y) est-il sur la levre ? 0 : non ; 1 : l'ombre au pied de la terre ; sinon, la clarte de la roche. voisins : ou la falaise s'arrete. */
  function affleurer(voisins, x, y, X0, Y0) {
    let d = 99; voisins.forEach(([dx, dy]) => { const a = dx > 0 ? N - 1 - x : dx < 0 ? x : -1, b = dy > 0 ? N - 1 - y : dy < 0 ? y : -1; d = Math.min(d, Math.max(a, b)); }); const large = LEVRE.large + torsion[1][((Y0 & MASQUE) << 7) | (X0 & MASQUE)] * LEVRE.vague;
    if (d > large) return 0; if (d > large - 1) return 1; return (d < 1 ? 1.22 : 1) * (0.86 + hasard(Math.floor(X0 / 5), Math.floor(Y0 / 4)) * 0.26) * (hasard(X0, Y0) < 0.14 ? 0.86 : 1);
  }

  // --- la bordure d'une place ----------------------------------------------------------------------------------------------
  const TAILLES = new Set(['appareil', 'eventail', 'brique', 'damier', 'ecaille', 'gaufre', 'hexagone', 'zellige', 'plots', 'carreau']), BORDURE = { large: 7, long: 18 }; // une rangee de longues pierres, tout autour : large et long, en pixels
  const enPixel = ([r, v, b]) => 0xff000000 | (b << 16) | (v << 8) | r;
  /** Le pixel (x, y) de la case est-il dans la bordure ? 0 : non ; 1 : un joint ; sinon, la clarte de la pierre. */
  function border(voisins, x, y, cx, cy) {
    let d = 99, le = 0; voisins.forEach(([dx, dy]) => { const a = dx > 0 ? N - 1 - x : dx < 0 ? x : -1, b = dy > 0 ? N - 1 - y : dy < 0 ? y : -1, e = Math.max(a, b); if (e < d) { d = e; le = b > a ? cx * N + x : cy * N + y; } }); if (d >= BORDURE.large) return 0;
    if (d === 0 || d === BORDURE.large - 1 || le % BORDURE.long === 0) return 1; return (d === 1 ? 1.16 : 1) * (0.9 + hasard(Math.floor(le / BORDURE.long), cx * 7 + cy) * 0.16) * (hasard(x + cx * N, y + cy * N) < 0.12 ? 0.92 : 1);
  }

  // --- la mousse entre les paves ---------------------------------------------------------------------------------------------
  const MOUSSE = { joint: 0.1, seuil: 0.72, large: 3.1, fin: 0.72, terne: ['#46443c', 0.55] }; // joint : jusqu'ou elle deborde du joint ; seuil : plus haut, elle est plus rare ; large, fin : cases d'une nappe, et de ce qui la dechiquete ; terne : la couleur qui l'eteint, et sa part
  const nappes = X.bruit(601, 16), un = (v) => ((v % 1) + 1) % 1, nappe = (x, y) => nappes(un(x / N / MOUSSE.large / 16), un(y / N / MOUSSE.large / 16)) * 0.62 + nappes(un(x / N / MOUSSE.fin / 16 + 0.37), un(y / N / MOUSSE.fin / 16 + 0.71)) * 0.38;
  /** Chaque lieu a ses nappes a lui : un decalage, en pixels, tire de son plan. */
  const semence = (lue) => { let h = lue.l * 31 + lue.h; for (const ligne of lue.plan) for (let i = 0; i < ligne.length; i += 3) h = (h * 33 + ligne.charCodeAt(i)) % 65521; return h; };
  function* moussir({ sortie, L, tuiles, matEn, pavees }, herbe, cl, ch, graine) {
    const DX = graine % 997, DY = graine % 613;
    if (!pavees.pave.some(Boolean)) return; const P = TERRAINS.paves(), sourd = X.rvb(MOUSSE.terne[0]), verts = [herbe[0], herbe[1], herbe[Math.min(2, herbe.length - 1)]].map((h) => { const [r, v, b] = X.rvb(h).map((n, i) => Math.round(n * (1 - MOUSSE.terne[1]) + sourd[i] * MOUSSE.terne[1])); return 0xff000000 | (b << 16) | (v << 8) | r; });
    const garnir = (cx, cy) => {
      if (!pavees.pave[matEn(cx, cy)] || !tuiles[matEn(cx, cy)]) return; const x0 = cx * N, y0 = cy * N; if (nappe(x0 + N / 2 + DX, y0 + N / 2 + DY) < MOUSSE.seuil - 0.26) return;
      for (let y = y0; y < y0 + N; y++) for (let x = x0; x < x0 + N; x++) { const k = (y & REPLI) * G + (x & REPLI), b = P.bord[k]; if (b > MOUSSE.joint) continue; const f = nappe(x + DX, y + DY) + (hasard(x, y) - 0.5) * 0.2; if (f > MOUSSE.seuil + b * 0.5 && pavees.en(x, y) >= 0) sortie[y * L + x] = verts[b < 0.05 ? 0 : hasard(y, x) < 0.75 ? 1 : 2]; }
    };
    for (let cy = 0; cy < ch; cy++) { yield; for (let cx = 0; cx < cl; cx++) garnir(cx, cy); }
  }

  return { MARGE, MATIERES, signes, signeEn, peindre, peindreParRangs };
})(TEXTURES, TERRAINS, DETAILS_SOL, MOSAIQUES, RIVES);
