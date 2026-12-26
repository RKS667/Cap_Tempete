// Les coraux : des branches qui s'affinent, des eventails de dentelle, des tubes creux, des domes plisses et des tables. Chaque corail tient en une figure et une image. Modeles originaux. Globale CORAUX3D.
var CORAUX3D = (function (T, X, K, V, DRAPEAUX3D) {
  'use strict';

  const { vec, dresser, figure } = V.ATELIER, TOUR = Math.PI * 2, borner = (v, a, b) => Math.max(a, Math.min(b, v));
  /** Du creux sombre au bout clair des branches. */
  const TONS = [['#8c2c44', '#c04458', '#e8606c', '#f48c88', '#fcd4c4'], ['#9c4c24', '#cc7034', '#f0a04c', '#f8c070', '#fcecc4'], ['#5c2c80', '#7c4498', '#a868c8', '#c890dc', '#f0dcfa'], ['#1c5c68', '#2c8488', '#48b0b0', '#74ccc4', '#d4f6ec']];
  const IMAGE = { l: 184, h: 108 }, CHAIR = { x: 0, y: 0, l: 24, h: 64 }, BOUCHE = { x: 0, y: 66, l: 24, h: 10 }, PLIS = { x: 26, y: 1, r: 52 }, TABLE = { x: 133, y: 2, r: 23 }; // CHAIR : du pied, en bas, au bout, en haut ; BOUCHE : l'interieur d'un tube ; PLIS : le dome, vu d'en haut ; TABLE : un plateau, vu d'en haut
  const PLI = { tours: 7, pres: 5, loin: 18, frein: 0.56 }; // PLI : chaque point compte ses voisins, a deux pixels pres puis a quatre
  let serpents = null;

  // --- l'image ---------------------------------------------------------------------------------
  /** Des plis qui serpentent, comme une cervelle : un point entoure de pres se gonfle, un point entoure de loin se creuse. */
  function plisser(n) {
    if (serpents) return serpents; const d = X.des(91), cercle = [], g = Uint8Array.from({ length: n * n }, () => (d() < 0.5 ? 1 : 0));
    for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const r = a * a + b * b; if (r <= PLI.loin) cercle.push([a, b, r <= PLI.pres ? 1 : -PLI.frein]); }
    const L = n + 8, large = new Float64Array(L * L), pas = Int32Array.from(cercle, ([a, b]) => b * L + a), force = Float64Array.from(cercle, (q) => q[2]); // l'image, avec un bord de quatre pixels repris de l'autre cote
    for (let k = 0; k < PLI.tours; k++) {
      for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) large[y * L + x] = g[((y - 4 + n) % n) * n + (x - 4 + n) % n];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = (y + 4) * L + x + 4; let s = 0; for (let q = 0; q < pas.length; q++) s += force[q] * large[c + pas[q]]; g[y * n + x] = s > 0.5 ? 1 : s < -0.5 ? 0 : large[c]; }
    }
    serpents = g; return g;
  }
  function peindre(tons, graine) {
    return (c) => {
      const d = X.des(graine), b = X.bruit(graine + 1, 7), poser = (x, y, k) => { c.fillStyle = tons[borner(Math.round(k), 0, 4)]; c.fillRect(x, y, 1, 1); };
      for (let y = 0; y < CHAIR.h; y++) for (let x = 0; x < CHAIR.l; x++) { const u = 1 - y / (CHAIR.h - 1), polype = (x + (Math.floor(y / 5) % 2) * 3) % 6 === 2 && y % 5 === 2; poser(CHAIR.x + x, CHAIR.y + y, u ** 1.5 * 3.6 + 0.5 + (b(x / CHAIR.l, y / CHAIR.l) - 0.5) * 1.5 + (d() - 0.5) * 0.5 + (polype ? 1.3 : 0)); }
      for (let y = 0; y < BOUCHE.h; y++) for (let x = 0; x < BOUCHE.l; x++) { c.fillStyle = y < 4 ? tons[0] : '#' + new T.Color(tons[0]).multiplyScalar(0.45).getHexString(); c.fillRect(BOUCHE.x + x, BOUCHE.y + y, 1, 1); }
      const n = PLIS.r * 2, g = plisser(n), en = (x, y) => g[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) poser(PLIS.x + x, PLIS.y + y, en(x, y) ? (en(x, y - 1) ? (en(x, y + 1) ? 3 : 2) : 4) : en(x, y - 1) ? 0 : 1);
      const t = TABLE.r * 2; for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { const u = x - TABLE.r + 0.5, v = y - TABLE.r + 0.5, r = Math.hypot(u, v) / TABLE.r, a = Math.atan2(v, u); poser(TABLE.x + x, TABLE.y + y, r * 3.1 + 0.7 + (Math.sin(a * 22 + Math.sin(r * 9) * 1.4) > 0.35 ? 0.8 : -0.2) + (d() - 0.5) * 0.8); }
    };
  }

  // --- les formes ---------------------------------------------------------------------------------
  const lumiere = (n) => n.clone().add(vec(0, 0.35, 0.25)).normalize();
  /** Une branche : des anneaux du pied au bout, et une pointe ronde. de, a : sa place dans le degrade, de 0 (le pied) a 1 (le bout). */
  function branche(f, ps, rayons, de, a, cotes = 5) {
    const fin = ps.length - 1, axeEn = (i) => ps[Math.min(i + 1, fin)].clone().sub(ps[Math.max(i - 1, 0)]).normalize(), vEn = (t) => CHAIR.y + 0.5 + (1 - t) * (CHAIR.h - 1); let avant = null;
    ps.forEach((p, i) => {
      const axe = axeEn(i), u = vec(0, 0, 1).cross(axe); if (u.lengthSq() < 0.01) u.set(1, 0, 0); u.normalize(); const w = axe.clone().cross(u), v = vEn(de + (a - de) * i / fin);
      const rang = Array.from({ length: cotes + 1 }, (_, k) => { const q = k / cotes * TOUR, n = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w, Math.sin(q)); return f.point(p.clone().addScaledVector(n, rayons[i]), lumiere(n), CHAIR.x + 0.5 + k / cotes * (CHAIR.l - 1), v); });
      if (avant) for (let k = 0; k < cotes; k++) f.carre(avant[k], avant[k + 1], rang[k + 1], rang[k]); avant = rang;
    });
    const axe = axeEn(fin), pointe = f.point(ps[fin].clone().addScaledVector(axe, rayons[fin] * 1.2), lumiere(axe), CHAIR.x + CHAIR.l / 2, Math.max(0.5, vEn(a) - 1)); for (let k = 0; k < cotes; k++) f.tri(avant[k], avant[k + 1], pointe);
  }
  /** Le pied encroute, d'ou tout part. */
  const pied = (f, r) => branche(f, [vec(0, -0.08, 0), vec(0, 0.04, 0), vec(0, 0.12, 0)], [r, r * 0.86, r * 0.5], 0, 0.14, 8);
  /** Des bois de cerf : chaque branche se partage en deux ou trois, plus fines et plus claires. */
  function ramure(f, d) {
    const pousser = (p, dir, long, r, niveau, t) => {
      const plie = vec((d() - 0.5) * 0.24, 0.05, (d() - 0.5) * 0.2), milieu = p.clone().addScaledVector(dir, long * 0.5).addScaledVector(plie, long), fin = p.clone().addScaledVector(dir, long).addScaledVector(plie, long * 0.5), t1 = niveau ? t + (1 - t) * 0.46 : 1;
      branche(f, [p, milieu, fin], [r, r * 0.86, r * (niveau ? 0.76 : 0.6)], t, t1); if (!niveau) return; const n = niveau > 1 && d() < 0.4 ? 3 : 2, a0 = d() * TOUR;
      for (let i = 0; i < n; i++) { const q = a0 + i / n * TOUR + (d() - 0.5) * 0.5; pousser(fin, dir.clone().addScaledVector(vec(Math.cos(q), 0.1, Math.sin(q) * 0.75), 0.72).normalize(), long * (0.7 + d() * 0.22), r * 0.75, niveau - 1, t1); }
    };
    pied(f, 0.4); [[-0.14, 0.02, -0.5, 0.05], [0.12, 0.04, 0.42, 0.2], [0, -0.08, -0.05, -0.3], [0.05, 0.1, 0.1, 0.5]].forEach(([x, z, dx, dz], i) => pousser(vec(x, 0.02, z), vec(dx, 1, dz).normalize(), 0.62 - i * 0.05, 0.125 - i * 0.012, 2, 0.1));
  }
  /** Des tubes d'eponge, ouverts en haut. */
  function tuyaux(f, d) {
    pied(f, 0.44); [[0, -0.1, 1.42, 0.2], [-0.34, 0.02, 1.06, 0.17], [0.34, 0, 1.2, 0.18], [-0.12, 0.26, 0.74, 0.15], [0.22, 0.3, 0.52, 0.13], [-0.56, 0.2, 0.46, 0.12], [0.58, 0.22, 0.6, 0.13]].forEach(([x, z, h, r]) => {
      const n = 8, px = x * 0.34 + (d() - 0.5) * 0.1, lever = (y, k, uv) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n * TOUR, u = y / h, e = vec(Math.cos(q), 0, Math.sin(q)); return f.point(vec(x + px * u * u + e.x * k, y, z + e.z * k), lumiere(uv.dedans ? e.clone().negate() : e), uv.x + 0.5 + i / n * (uv.l - 1), uv.v); }), coudre = (a, b) => { for (let i = 0; i < n; i++) f.carre(a[i], b[i], b[i + 1], a[i + 1]); }, chair = (t) => ({ x: CHAIR.x, l: CHAIR.l, v: CHAIR.y + 0.5 + (1 - t) * (CHAIR.h - 1) });
      const rangs = [lever(0, r * 0.74, chair(0.05)), lever(h * 0.5, r * 0.84, chair(0.42)), lever(h * 0.9, r * 0.98, chair(0.78)), lever(h, r * 1.08, chair(0.98)), lever(h, r * 0.74, { ...chair(0.9), dedans: true }), lever(h - 0.14, r * 0.68, { x: BOUCHE.x, l: BOUCHE.l, v: BOUCHE.y + 6, dedans: true })]; for (let i = 1; i < rangs.length; i++) coudre(rangs[i - 1], rangs[i]);
      const fond = f.point(vec(x + px * 0.8, h - 0.14, z), vec(0, 1, 0), BOUCHE.x + BOUCHE.l / 2, BOUCHE.y + 8), dernier = rangs[5]; for (let i = 0; i < n; i++) f.tri(dernier[i], fond, dernier[i + 1]);
    });
  }
  /** Des domes plisses. L'image du dome est vue d'en haut : les plis courent sans couture jusqu'au sol. */
  function cervelles(f, d) {
    [[0.52, -0.12, 0.16, -0.04, 0.84], [0.32, 0.46, 0.06, 0.16, 0.8], [0.22, -0.56, 0.02, 0.3, 0.8], [0.18, 0.12, 0, 0.44, 0.76]].forEach(([r, x, y, z, plat]) => {
      const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, b = [d() * 6, d() * 6], k = PLIS.r / 1.5 * Math.min(1, r / 0.5 + 0.12);
      for (let i = 0; i < p.count; i += 3) { const s = [0, 1, 2].map((j) => vec().fromBufferAttribute(p, i + j)); if (s.some((q) => q.y < -0.36)) continue; f.tri(...s.map((q) => { const e = r * (1 + 0.06 * Math.sin(q.x * 3 + b[0]) + 0.05 * Math.sin(q.z * 4 + b[1])); return f.point(vec(x + q.x * e, y + q.y * e * plat, z + q.z * e), lumiere(q), PLIS.x + PLIS.r + q.x / (1 + q.y) * k, PLIS.y + PLIS.r + q.z / (1 + q.y) * k); })); }
      g.dispose();
    });
  }
  /** Des plateaux etages, comme des tables. */
  function tables(f, d) {
    pied(f, 0.36); branche(f, [vec(0, 0, 0), vec(0.04, 0.5, 0), vec(-0.02, 1.02, -0.04)], [0.18, 0.12, 0.1], 0.05, 0.4, 7);
    [[0.86, -0.08, 0.5, 0.06], [0.7, 0.16, 0.84, -0.06], [0.48, -0.1, 1.12, -0.04]].forEach(([r, x, y, z]) => {
      const n = 15, bord = Array.from({ length: n }, (_, i) => 0.86 + Math.sin(i * 1.9 + r * 9) * 0.08 + d() * 0.1), en = (k, h, e, u, v, sens) => { const q = (k % n) / n * TOUR, t = r * bord[k % n] * e; return f.point(vec(x + Math.cos(q) * t, y + h, z + Math.sin(q) * t * 0.8), sens(Math.cos(q), Math.sin(q)), u, v); }, haut = () => vec(0, 1, 0.2).normalize(), cote = (a, b) => lumiere(vec(a, 0, b)), dessous = (a, b) => vec(a * 0.4, -0.6, b * 0.4).normalize();
      const milieu = f.point(vec(x, y - 0.02, z), haut(), TABLE.x + TABLE.r, TABLE.y + TABLE.r), pilier = f.point(vec(x, y - 0.24, z), dessous(0, 1), CHAIR.x + 12, CHAIR.y + 52);
      for (let i = 0; i < n; i++) {
        const uv = (k) => { const q = k / n * TOUR; return [TABLE.x + TABLE.r + Math.cos(q) * (TABLE.r - 1), TABLE.y + TABLE.r + Math.sin(q) * (TABLE.r - 1)]; }, u0 = CHAIR.x + 0.5 + i / n * 23, u1 = CHAIR.x + 0.5 + (i + 1) / n * 23; f.tri(en(i, 0.05, 1, ...uv(i), haut), milieu, en(i + 1, 0.05, 1, ...uv(i + 1), haut));
        f.carre(en(i, 0.05, 1, u0, CHAIR.y + 2, cote), en(i + 1, 0.05, 1, u1, CHAIR.y + 2, cote), en(i + 1, -0.03, 0.96, u1, CHAIR.y + 14, cote), en(i, -0.03, 0.96, u0, CHAIR.y + 14, cote)); f.tri(en(i, -0.03, 0.96, u0, CHAIR.y + 36, dessous), en(i + 1, -0.03, 0.96, u1, CHAIR.y + 36, dessous), pilier);
      }
    });
  }

  // --- l'eventail de mer --------------------------------------------------------------------------------
  const VOILE = { l: 78, h: 66, ouvert: 2.7, rangs: [[0.3, 8, 1.3], [0.6, 16, 0.95], [1, 32, 0.62]] }; // rangs : jusqu'ou, combien de nervures, leur epaisseur
  /** Une dentelle : des nervures qui partent du pied et se partagent, tenues par de petites mailles. */
  function dentelle(tons, graine) {
    return (c) => {
      const { l, h, ouvert, rangs } = VOILE, b = X.bruit(graine, 6), fin = X.bruit(graine + 3, 19), R = h - 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
        const dx = x - l / 2 + 0.5, dy = h - y, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy); if (Math.abs(a) > ouvert / 2) continue; const bord = R * (0.8 + 0.22 * b(a / ouvert + 0.5, 0.31)) * (1 - 0.07 * a * a); if (r > bord) continue;
        const [, n, large] = rangs.find(([q]) => r / R <= q) || rangs[2], tord = a + (b(x / l, y / h) - 0.5) * 0.42 * r / R, q = (tord / ouvert + 0.5) * n, rang = Math.round(q), ecart = Math.abs(q - rang) * ouvert / n * r, maitre = rang % (n / 4) === 0, maille = (r + (Math.floor(q) % 2) * 2.4 + fin(x / l, y / h) * 3) % 4.6 < 1;
        if (r > 5 && ecart > (maitre ? large + 0.5 : large) && !maille) continue; const k = 0.7 + r / R * 2.7 + (maitre ? -0.6 : 0) + (maille && ecart > large ? -0.5 : 0) + (fin(y / h, x / l) - 0.5) * 1.6 + (r > bord - 2.5 ? 0.9 : 0); c.fillStyle = tons[borner(Math.round(k), 0, 4)]; c.fillRect(x, y, 1, 1);
      }
    };
  }
  function eventail(k, graine) {
    const voile = (n, x, y, z, tour, e) => { const q = DRAPEAUX3D.peint(`dentelle${k}${n}`, VOILE.l, VOILE.h, dentelle(TONS[k], 210 + n * 7 + k), { tenue: 'bas', k: 0.86 }); q.position.set(x, y, z); q.rotation.y = tour; q.scale.setScalar(e); return q; };
    return K.groupe(dresser('coraileventail', () => { const f = figure(IMAGE.l, IMAGE.h); pied(f, 0.3); return f.finir(); }, 'corail' + k, IMAGE, () => peindre(TONS[k], 60 + k)), voile(0, 0, 0.02, 0.02, graine % 2 ? 0.28 : -0.24, 1), voile(1, graine % 2 ? 0.4 : -0.4, 0, -0.22, graine % 2 ? -0.5 : 0.56, 0.72));
  }

  // --- les modeles -------------------------------------------------------------------------------------------
  const FORMES = { ramure, tuyaux, cervelles, tables }, SORTES = ['ramure', 'eventail', 'ramure', 'tuyaux', 'ramure', 'cervelles', 'eventail', 'tables'];
  /** Un corail, haut comme un homme. teinte : sa couleur et, si `sorte` ne le dit pas, sa forme. */
  function corail({ teinte = 0, taille = 1, sorte = SORTES[teinte % SORTES.length] } = {}) {
    const k = teinte % TONS.length, n = Math.floor(teinte / TONS.length) % 2, q = sorte === 'eventail' ? eventail(k, teinte) : K.groupe(dresser('corail' + sorte + n + k % 2, () => { const f = figure(IMAGE.l, IMAGE.h); FORMES[sorte](f, X.des(37 + n * 11 + (k % 2) * 5)); return f.finir(); }, 'corail' + k, IMAGE, () => peindre(TONS[k], 60 + k)));
    q.scale.setScalar(taille); q.rotation.y = (teinte * 0.7) % 1 - 0.5; return q;
  }

  const BRIN = { l: 12, h: 32, cotes: 5, n: 24 };
  /** Les tentacules d'une anemone : elles ondulent toutes ensemble, tenues par le pied. */
  function tentacules(k) {
    const tons = TONS[k], g = K.geo('tentacules', () => {
      const f = figure(BRIN.l, BRIN.h), d = X.des(5); for (let i = 0; i < BRIN.n; i++) {
        const a = i * 2.4, r = 0.3 * Math.sqrt((i + 0.5) / BRIN.n), leve = 0.44 + d() * 0.16, dir = vec(Math.cos(a), 0, Math.sin(a)); let avant = null;
        for (let j = 0; j <= 4; j++) { const t = j / 4, c = dir.clone().multiplyScalar(r + (0.1 + r * 0.7) * t * t).add(vec(0, 0.24 + leve * t, 0)), gros = (0.05 - 0.02 * t) * (j === 4 ? 1.4 : 1), rang = Array.from({ length: BRIN.cotes + 1 }, (_, q) => { const u = q / BRIN.cotes * TOUR, n = vec(Math.cos(u), 0, Math.sin(u)); return f.point(c.clone().addScaledVector(n, gros), lumiere(n), q / BRIN.cotes * (BRIN.l - 1) + 0.5, (1 - t) * (BRIN.h - 1) + 0.5); }); if (avant) for (let q = 0; q < BRIN.cotes; q++) f.carre(avant[q], rang[q], rang[q + 1], avant[q + 1]); avant = rang; }
        const bout = f.point(dir.clone().multiplyScalar(r + 0.1 + r * 0.7).add(vec(0, 0.29 + leve, 0)), vec(0, 1, 0.2).normalize(), 6, 0.5); for (let q = 0; q < BRIN.cotes; q++) f.tri(avant[q], bout, avant[q + 1]);
      }
      return f.finir();
    });
    const m = new T.Mesh(g, K.materiau('tentacules' + k, () => DRAPEAUX3D.onduler(new T.MeshLambertMaterial({ map: X.texture('tentacules' + k, () => X.sprite(BRIN.l, BRIN.h, (c) => { const d = X.des(8); for (let y = 0; y < BRIN.h; y++) for (let x = 0; x < BRIN.l; x++) { c.fillStyle = y < 5 ? tons[4] : y < 8 ? tons[0] : tons[borner(Math.round((1 - y / BRIN.h) * 3.4 + (d() - 0.5)), 0, 3)]; c.fillRect(x, y, 1, 1); } }), { repete: false }) }), 'pied'))); m.castShadow = true; return m;
  }

  // --- la coquille Saint-Jacques -----------------------------------------------------------------------------------
  const VALVE = { ouvert: 2.7, haut: 0.92, feston: 0.07, bombe: 0.32, rangs: 7, PX: 32, stries: [0.3, 0.47, 0.62, 0.75, 0.86] };
  const melange = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(), teinteDe = (m) => (m.userData.parement ? m.userData.parement.tons[2] : '#' + m.color.getHexString());
  /** Le dessin d'une valve de rayon r, vue de face : des cotes claires, des creux fonces, et ses stries de croissance. */
  function strier(clair, fonce, n, L, H) {
    const tons = [melange(fonce, '#30202c', 0.42), fonce, melange(fonce, clair, 0.55), clair, melange(clair, '#ffffff', 0.55)];
    return (c) => { const d = X.des(n * 7 + L); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
      const u = ((x + 0.5) / L - 0.5) * 2 * (1 + VALVE.feston), v = (1 - (y + 0.5) / H) * (1 + VALVE.feston), a = Math.atan2(u, v), cote = Math.abs(Math.sin((a / VALVE.ouvert + 0.5) * n * Math.PI)), t = Math.hypot(u, v) / (1 + VALVE.feston * cote), strie = VALVE.stries.some((q) => Math.abs(t - q) < 0.7 / H);
      c.fillStyle = tons[borner(Math.round(cote * 2.5 + t * 1.1 - 0.2 + (strie ? -1 : 0) + (t > 0.94 ? 0.9 : 0) + (d() - 0.5) * 0.7), 0, 4)]; c.fillRect(x, y, 1, 1);
    } };
  }
  /** Une valve debout, ouverte vers nous. clair, fonce : deux matieres, dont on prend la couleur ; r : son rayon ; n : ses cotes. */
  function valve(r, clair, fonce, n = 9) {
    const [k, q] = [clair, fonce].map(teinteDe), H = borner(Math.round(r * VALVE.PX), 12, 160), L = H * 2, cle = ['valve', k, q, n, H].join('_');
    const g = K.geo('valve' + n, () => {
      const f = figure(1, 1), l = n * 4, rangs = Array.from({ length: VALVE.rangs + 1 }, (_, j) => Array.from({ length: l + 1 }, (_, i) => { const u = i / l, a = (u - 0.5) * VALVE.ouvert, t = j / VALVE.rangs, cote = Math.abs(Math.sin(u * n * Math.PI)), e = t * (1 + VALVE.feston * cote), x = Math.sin(a) * e, y = Math.cos(a) * e; return f.point(vec(x, y * VALVE.haut, VALVE.bombe * Math.sin(t * 2) * Math.cos(a * 0.6) + cote * 0.07 * t), vec(0, 0, 1), x / 2 / (1 + VALVE.feston) + 0.5, 1 - y / (1 + VALVE.feston)); }));
      for (let j = 0; j < VALVE.rangs; j++) for (let i = 0; i < l; i++) f.carre(rangs[j][i], rangs[j][i + 1], rangs[j + 1][i + 1], rangs[j + 1][i]);
      const o = [[-0.3, 0], [0.3, 0], [0.2, 0.2], [-0.2, 0.2]].map(([x, y]) => f.point(vec(x, y, 0.05), vec(0, 0, 1), x / 2 + 0.5, 0.8)); f.carre(...o); const m = f.finir(); m.computeVertexNormals(); return m;
    });
    const m = new T.Mesh(g, K.materiau(cle, () => new T.MeshLambertMaterial({ map: X.texture(cle, () => X.sprite(L, H, strier(k, q, n, L, H)), { repete: false }), side: T.DoubleSide }))); m.scale.setScalar(r); m.castShadow = true; return K.groupe(m);
  }
  return { TONS, corail, tentacules, valve, pied: (k) => dresser('corailpied', () => { const f = figure(IMAGE.l, IMAGE.h); pied(f, 0.42); return f.finir(); }, 'corail' + k, IMAGE, () => peindre(TONS[k], 60 + k)) };
})(THREE, TEXTURES, KIT, VEGETAL3D, DRAPEAUX3D);
