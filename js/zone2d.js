// Zone ecrite a la main, rendu classique : terrasses, falaises, mer, pieces et lumieres, dessinees rangee par rangee, du fond vers l'avant. Meme interface que ILE2D.
var ZONE2D = (function (RENDU, PLANS, X, SOLS, RELIEF3D, AMBIANCES, ZONE3D, BATI2D, CAMERA, SEMIS, MARQUES2D, CACHETTES, STATURES, MURS3D, TISSAGE, AURA_OMBRE, NUEES2D) {
  'use strict';

  const L = 1280, H = 720, FINESSE = 1.5, { CL, CH, UN } = BATI2D, N = X.N, MARCHE = RELIEF3D.MARCHE, HORIZON = 0.54, TAILLE = 0.62, PIED = 6; // TAILLE : des personnages, a l'echelle des maisons ; PIED : pixels sous le centre de la case
  const HAUT_MUR = 2.9, DEBORD = 5, CRANS = 4, AVANCE = 0.28, SUITE_CAMERA = 160, BIAIS = 120, NAPPE = 4.6; // NAPPE : cases entre deux nappes de brume ; DEBORD : cases montrees au-dela du plan ; BIAIS : ce qu'on peint en plus tout autour, pour qu'une image penchee n'ait pas de coins vides ; CRANS : marches par escalier ; AVANCE : au-dela, le personnage passe devant la rangee suivante
  const DESCENTE = 0.05, FOND = -0.6; // DESCENTE : pas de la recherche du sol sous le pointeur, en hauteur ; FOND : plus bas que l'eau
  const ESCALIERS = '/<>', sansCorps = (o) => ['porte', 'repere'].includes(o.genre) && !o.modele, DECOR = { arbre: 6, palmier: 3, buisson: 3, rocher: 3 };

  // --- preparation : tout ce qui ne bouge pas ------------------------------------------
  /** Rangees du sol : suites de cases de meme hauteur, faces visibles et escaliers. */
  function releverSol(R) {
    const l = [];
    for (let y = R.y0; y < R.y1; y++) {
      const suites = [], faces = [], ombres = [], marches = [];
      for (let x = R.x0; x < R.x1; x++) {
        const h = R.haut(x, y); if (h === null) continue; const c = R.signe(x, y); if (ESCALIERS.includes(c)) { marches.push({ x, c }); continue; } const s = suites[suites.length - 1]; if (s && s.x1 === x && s.h === h) s.x1 = x + 1; else suites.push({ x0: x, x1: x + 1, h });
        const bas = R.haut(x, y + 1), eau = bas === null, fond = eau ? (R.sable(x, y) ? h : -0.5) : ESCALIERS.includes(R.signe(x, y + 1)) ? Math.min(h, bas) : bas; if (h > fond) faces.push({ x, h, bas: fond, eau, genre: '_#/<>'.includes(c) ? 'mur' : 'roc', frange: !'_#:'.includes(c) });
        const ouest = R.haut(x - 1, y); if (ouest !== null && ouest > h) ombres.push({ x, h, l: Math.min(0.8, (ouest - h) * 0.45) });
      }
      l.push({ y, suites, faces, ombres, marches });
    }
    return l;
  }
  /** Cases d'eau, avec leurs rives : [nord, sud, ouest, est], et le sable qui affleure. */
  function releverEau(R) { const l = [], terre = (x, y) => R.haut(x, y) !== null && R.signe(x, y) !== '='; for (let y = R.y0; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) if (R.haut(x, y) === null) l.push({ x, y, rives: [terre(x, y - 1), terre(x, y + 1), terre(x - 1, y), terre(x + 1, y)], sable: [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([dx, dy]) => R.sable(x + dx, y + dy)) }); return l; }
  /** Une nappe d'eau de quatre cases sur quatre, sans couture. */
  function nappe(teintes) { const a = X.bruit(71, 5), b = X.bruit(72, 9); return X.peindre(N * 4, N * 4, [teintes[0], teintes[0], teintes[1], teintes[1], teintes[2]], (u, v) => 0.4 + (a(u, v) - 0.5) * 1.1 + (b(u, v) - 0.5) * 0.6, 0.2); }
  /** Meubles, maisons, pontons et arbres : { x, y, h, cle, rang, grand }. rang : la rangee devant laquelle ils se tiennent. */
  function releverDecor(R, a, amb, graine, semis) {
    const { lue } = R, alea = X.des(graine), l = [], sol = (x, y) => R.haut(x, y) || 0, poser = (o, plus) => { const p = o.p || 1; l.push({ x: o.x + ((o.l || 1) - 1) / 2, y: o.y + (p - 1) / 2, rang: o.y + p - 1, h: o.meuble === 'barque' ? -0.44 : sol(o.x, o.y + p - 1), cle: BATI2D.cleDe(amb, o), flotte: o.meuble === 'barque', plat: o.plat === true, ...plus }); };
    lue.meubles.filter((m) => m.meuble !== 'arbre').forEach((m) => poser(m, m.voile ? { grand: { x0: m.x - 0.7, x1: m.x + m.l - 0.3, haut: m.y - 2.4 } } : {})); lue.batiments.forEach((b) => poser(b, { grand: { x0: b.x - 0.7, x1: b.x + b.l - 0.3, haut: b.y - 3 } }));
    lue.plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (R.signe(x, y) === '=') l.push({ x, y, rang: y - 1, h: 0, cle: `${amb}.ponton.${R.signe(x - 1, y) === '=' || R.signe(x + 1, y) === '=' ? 0 : 1}`, plat: true }); }));
    if (semis) { // les decors propres a l'ile, aux memes places qu'en HD
      const semer = (genre, x, y) => l.push({ x, y, rang: y, h: sol(x, y), cle: `${amb}.${semis}.${genre}.${ZONE3D.varianteEn(x, y)}`, grand: genre === 'grand' ? { x0: x - 1.1, x1: x + 1.1, haut: y - 2.4 } : null });
      lue.plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (c === 'T') semer('grand', x, y); else if (c === 'm') semer('moyen', x, y); })); if (SEMIS[semis].foret || R.rive) ZONE3D.parcourirCollines(R, alea, SEMIS[semis].foret, new Set(), (x, y, grand) => semer(grand ? 'grand' : 'moyen', x, y)); return l;
    }
    if (a.dedans) return l; const herbe = a.sols.crete[0] === 'herbe', planter = (x, y, genre) => l.push({ x, y, rang: y, h: sol(x, y), cle: `${amb}.${genre}.${Math.floor(alea() * DECOR[genre])}`, grand: genre === 'buisson' ? null : { x0: x - 1.2, x1: x + 1.2, haut: y - 2.6 } });
    lue.meubles.filter((m) => m.meuble === 'arbre').forEach((m) => planter(m.x, m.y, 'arbre')); lue.plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (c === 'T') planter(x, y, herbe ? 'palmier' : 'rocher'); })); if (!herbe) return l;
    const pris = new Set(), cache = CACHETTES.masque(lue.objets); // la foret autour de la zone
    for (let y = R.y0 + 1; y < R.y1; y++) for (let x = R.x0; x < R.x1; x++) { const c = R.signe(x, y), dans = x >= 0 && y >= 0 && x < lue.l && y < lue.h; if ((dans && c !== '^') || !'^";'.includes(c) || y >= lue.h - 1 || [-1, 0, 1].some((i) => pris.has(x + i + ',' + y) || pris.has(x + i + ',' + (y - 1)))) continue; if (alea() < (c === '^' ? 0.3 : 0.2)) { pris.add(x + ',' + y); if (!cache(x, y)) planter(x, y, alea() < 0.75 ? 'arbre' : 'buisson'); } }
    return l;
  }
  const halos = new Map();
  /** Tache de lumiere ronde, une par teinte. */
  function halo(teinte) { if (!halos.has(teinte)) { const t = X.creerToile(128, 128), c = t.getContext('2d'), g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, teinte); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); halos.set(teinte, t); } return halos.get(teinte); }

  /** Sous terre, la couleur de la penombre : pres du capitaine, puis au loin. Un lieu peut avoir la sienne. */
  const PENOMBRE = ['#cdd6ff', '#3a4478'];
  /** Le sol d'un lieu ou le soir tombe : la HD le doit a son soleil, ici on le teinte une fois pour toutes. */
  function assombrir(toile, teinte) { if (!teinte) return toile; const t = X.creerToile(toile.width, toile.height), c = t.getContext('2d'); c.drawImage(toile, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = teinte; c.fillRect(0, 0, t.width, t.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(toile, 0, 0); return t; }

  /** Tout ce que la vue garde d'une image a l'autre. */
  function preparer(ile, objets, graine) {
    const lue = PLANS.lire(ile), amb = ile.planche || ile.interieur || ile.biome, { a } = ZONE3D.teindre(ile), dedans = Boolean(a.dedans), R = RELIEF3D.relever(lue, graine, dedans, !RELIEF3D.sauvage(a)); BATI2D.charger(amb);
    const decor = releverDecor(R, a, amb, graine, ile.semis).concat((ile.tapis || []).map((t) => ({ tapis: t, rang: -99 }))), toile = document.createElement('canvas'); toile.width = L * FINESSE; toile.height = H * FINESSE; toile.className = 'toile';
    return { ile, objets, lue, amb, a, dedans, R, toile, c: toile.getContext('2d'), sol: assombrir(SOLS.peindre(lue, a, { greve: true }), a.soir), parois: RELIEF3D.images(a), mur: dedans ? MURS3D.peindreMur(lue, a) : null, rangees: releverSol(R), eau: dedans ? [] : releverEau(R), nappe: dedans ? null : nappe(a.eau), decor, sombre: dedans || a.ferme === true, etages: [...new Set((lue.relief || ['0']).flatMap((l) => [...l].map(Number)))].sort((u, v) => v - u).map((n) => n * MARCHE), vue: { x: 0, y: 0, pret: false }, glisses: new Map(), viser: CAMERA.devancer(SUITE_CAMERA / 1000 + 0.1), penche: 0 };
  }

  // --- dessin du sol ---------------------------------------------------------------------
  const versX = (V, x) => (x - V.vue.x) * CL + L / 2, versY = (V, y, h = 0) => (y - V.vue.y) * CH + H * HORIZON - h * UN;
  const cache = (V, x0, x1) => versX(V, x1) < -CL || versX(V, x0) > L + CL;
  function peindreEau(V, t) {
    const { c, R } = V, { x: mx, haut } = SOLS.MARGE, pas = 4, glisse = Math.sin(t / 2600) * 0.5, x0 = Math.floor((V.vue.x - 9) / pas) * pas, y0 = Math.floor((V.vue.y - 8) / pas) * pas; c.fillStyle = V.a.eau[1]; c.fillRect(-BIAIS, -BIAIS, L + BIAIS * 2, H + BIAIS * 2);
    for (let y = y0; y < V.vue.y + 8; y += pas) for (let x = x0; x < V.vue.x + 11; x += pas) c.drawImage(V.nappe, versX(V, x + glisse), versY(V, y, -0.5), CL * pas + 1, CH * pas + 1);
    V.eau.forEach(({ x, y, sable }) => { if (!sable || cache(V, x - 0.5, x + 0.5)) return; c.globalAlpha = 0.5; c.drawImage(V.sol, (x + mx) * N, (y + haut) * N, N, N, versX(V, x - 0.5), versY(V, y - 0.5), CL + 1, CH + 1); c.globalAlpha = 1; });
    c.fillStyle = 'rgba(247,255,248,.78)'; // l'ecume, en petits traits irreguliers
    V.eau.forEach(({ x, y, rives }) => { if (cache(V, x - 0.5, x + 0.5)) return; const px = versX(V, x - 0.5), py = versY(V, y - 0.5), quai = R.haut(x, y - 1) !== null && !R.sable(x, y - 1), bas = quai ? 0.5 * UN : 0; for (let k = 0; k < 4; k++) { const v = Math.sin(t / 700 + x * 2.1 + y * 1.3 + k * 1.9), e = 3 + v * 2, d = CL / 4; if (rives[0]) c.fillRect(px + k * d, py + bas + 3 + v * 2, d * 0.86, e); if (rives[1]) c.fillRect(px + k * d, py + CH - 5 + v * 2, d * 0.86, e); if (rives[2]) c.fillRect(px + 2 + v * 2, py + k * CH / 4, e, CH / 4 * 0.86); if (rives[3]) c.fillRect(px + CL - 6 + v * 2, py + k * CH / 4, e, CH / 4 * 0.86); } });
  }
  /** Morceau de sol peint : cases x0 a x1 de la rangee y, de v0 a v1 (parts de case), a la hauteur h. */
  function poserSol(V, x0, x1, y, h, v0 = 0, v1 = 1) { const { x: mx, haut } = SOLS.MARGE; V.c.drawImage(V.sol, (x0 + mx) * N, (y + haut + v0) * N, (x1 - x0) * N, (v1 - v0) * N, versX(V, x0 - 0.5), versY(V, y - 0.5 + v0, h), (x1 - x0) * CL + 0.8, (v1 - v0) * CH + 0.8); }
  function peindreFace(V, { x, h, bas, genre, frange }, bord) {
    const { c } = V, im = V.parois[genre], px = versX(V, x - 0.5), py = versY(V, bord, h), haut = (h - bas) * UN, hs = Math.min(im.height, Math.round((h - bas) * N)), tour = (l) => ((x * N) % l + l) % l, src = tour(im.width); c.drawImage(im, src, 0, N, hs, px, py, CL + 0.8, haut + 0.8); c.fillStyle = 'rgba(12,16,40,.2)'; c.fillRect(px, py, CL + 0.8, haut + 0.8);
    if (frange && V.parois.frange) c.drawImage(V.parois.frange, tour(V.parois.frange.width), 0, N, 12, px, py - 2, CL + 0.8, 12 / N * CH);
  }
  function peindreEscalier(V, y, { x, c: sens }) {
    const haut = (dx, dy) => PLANS.hauteurEn(V.lue, x + dx, y + dy) * MARCHE, { c } = V, mur = V.parois.mur;
    for (let k = 0; k < CRANS; k++) {
      const m = (k + 0.5) / CRANS - 0.5;
      if (sens === '/') { const h = haut(0, m), pas = Math.max(0, h - (k + 1 < CRANS ? haut(0, m + 1 / CRANS) : R0(V, x, y + 1, h))); poserSol(V, x, x + 1, y, h, k / CRANS, (k + 1) / CRANS); if (pas > 0.01) { const py = versY(V, y - 0.5 + (k + 1) / CRANS, h); c.drawImage(mur, 0, 0, N, Math.max(2, Math.round(pas * N)), versX(V, x - 0.5), py, CL + 0.8, pas * UN + 0.8); c.fillStyle = 'rgba(12,16,40,.32)'; c.fillRect(versX(V, x - 0.5), py, CL + 0.8, pas * UN + 0.8); } continue; }
      const h = haut(m, 0), l = CL / CRANS, px = versX(V, x - 0.5) + k * l, { x: mx, haut: mh } = SOLS.MARGE; c.drawImage(V.sol, (x + mx + k / CRANS) * N, (y + mh) * N, N / CRANS, N, px, versY(V, y - 0.5, h), l + 0.8, CH + 0.8); const bas = R0(V, x, y + 1, h); if (h > bas) { const py = versY(V, y + 0.5, h); c.drawImage(mur, 0, 0, N / CRANS, Math.round((h - bas) * N), px, py, l + 0.8, (h - bas) * UN + 0.8); c.fillStyle = 'rgba(12,16,40,.2)'; c.fillRect(px, py, l + 0.8, (h - bas) * UN + 0.8); }
    }
  }
  /** Hauteur de la case devant, ou `defaut` si l'on ne voit pas de marche. */
  const R0 = (V, x, y, defaut) => { const h = V.R.haut(x, y); return h === null ? -0.5 : Math.min(h, defaut); };
  function peindreRangee(V, { y, suites, faces, ombres, marches }) {
    const { c } = V; suites.forEach((s) => { if (!cache(V, s.x0 - 0.5, s.x1 - 0.5)) poserSol(V, s.x0, s.x1, y, s.h); }); marches.forEach((m) => { if (!cache(V, m.x - 0.5, m.x + 0.5)) peindreEscalier(V, y, m); });
    c.fillStyle = 'rgba(12,16,40,.2)'; ombres.forEach((o) => { if (!cache(V, o.x - 0.5, o.x + 0.5)) c.fillRect(versX(V, o.x - 0.5), versY(V, y - 0.5, o.h), o.l * CL, CH + 0.8); }); faces.forEach((f) => { if (!cache(V, f.x - 0.5, f.x + 0.5)) peindreFace(V, f, y + 0.5); });
  }

  // --- dessin des choses et des gens ---------------------------------------------------------
  /** Une maison ou un arbre s'efface quand le capitaine passe derriere. */
  /** Un grand decor devant le capitaine s'efface. Perche plus haut que lui, il le cache de plus loin : heros.h est la hauteur de son sol. */
  const masque = (o, heros) => o.grand && heros.x > o.grand.x0 && heros.x < o.grand.x1 && heros.y < o.rang - 0.2 && heros.y > o.grand.haut - Math.max(0, (o.h || 0) - heros.h) * UN / CH;
  function peindreDecor(V, o, t, heros) {
    if (o.tapis) return; const x = versX(V, o.x), y = versY(V, o.y, o.h) + (o.flotte ? Math.sin(t / 800 + o.x) * 2.5 : 0); if (x < -500 || x > L + 500) return; if (masque(o, heros)) V.c.globalAlpha = 0.42; BATI2D.dessiner(V.c, o.cle, x, y); V.c.globalAlpha = 1;
  }
  const hauteurDe = (V, o) => (o.modele === 'chaine' || (o.genre === 'bateau' && V.R.haut(o.x, o.y) === null) ? -0.44 : V.R.sousPieds(o.x, o.y));
  /** Place d'un objet : celle du plan, ou celle ou l'epreuve l'a pousse, en douceur. */
  function placeDe(V, o, e, calme) { if (e.x === undefined) return o; const p = V.glisses.get(o.cle) || { x: e.x, y: e.y }, part = calme ? 1 : 0.22; p.x += (e.x - p.x) * part; p.y += (e.y - p.y) * part; V.glisses.set(o.cle, p); return { ...o, x: p.x, y: p.y }; }
  const cleObjet = (V, o, e) => { const etat = e.ouvert ? 'ouvert' : e.allume ? 'allume' : e.angle ? 'tourne' : '', cle = BATI2D.cleDe(V.amb, o, etat); return etat && !BATI2D.vue(cle) ? BATI2D.cleDe(V.amb, o) : cle; };
  function peindreActeur(V, a, t, calme) {
    const h = V.R.sousPieds(a.x, a.y), x = versX(V, a.x), y = versY(V, a.y, h) + PIED, { c } = V, stature = STATURES.de(a.id), taille = a.echelle || stature; if (!a.sansOmbre) { c.fillStyle = 'rgba(12,14,34,.3)'; c.beginPath(); c.ellipse(x - (a.couche ? a.sens * 30 * taille : 0), y, 21 * taille, 7 * taille, 0, 0, 7); c.fill(); }
    const saut = (a.anim === 'course' && a.pas !== undefined && !calme ? -Math.abs(Math.sin(a.pas * Math.PI)) * 3 : 0) - ((a.leve || 0) + (a.couche ? 0.16 * taille : 0)) * UN; c.save(); c.translate(x, y); if (V.penche) c.rotate(-V.penche); const z = TAILLE * taille / stature, flamme = a.aura ? { x: 0, y: saut, haut: RENDU.hauteur(a.id) * z, un: RENDU.hauteur('luffy') * z, n: AURA_OMBRE.image(t, a.decalage, calme), teinte: a.aura } : null; if (flamme) { AURA_OMBRE.dessiner(c, { ...flamme, y: 0, rang: 2 }); AURA_OMBRE.dessiner(c, { ...flamme, rang: 0 }); }
    RENDU.dessinerPerso(c, a.id, { x: 0, y: 0, dy: saut, sens: a.sens, anim: a.anim, prog: 0, alpha: 1, flash: 0, decalage: a.decalage, couche: a.couche }, t, z); if (flamme) AURA_OMBRE.dessiner(c, { ...flamme, rang: 1 }); c.restore();
  }
  /** Range tout ce qui se dresse sur le sol dans la rangee ou il se tient. */
  function ranger(V, s, t) {
    const l = new Map(), mettre = (rang, y, f) => { const r = Math.max(V.R.y0, Math.min(V.R.y1 - 1, rang)); if (!l.has(r)) l.set(r, []); l.get(r).push([y, f]); };
    const heros = { ...s.heros, h: V.R.sousPieds(s.heros.x, s.heros.y) }; V.decor.forEach((o) => mettre(o.rang, o.plat ? o.rang - 0.6 : o.rang, () => peindreDecor(V, o, t, heros)));
    V.objets.forEach((o) => { const e = s.etats[o.cle]; if (!e || !e.visible || sansCorps(o)) return; const aPlat = o.plat || ['passage', 'cachette'].includes(o.genre), q = placeDe(V, o, e, s.calme), fond = o.y + ((o.p || 1) - 1); mettre(e.x === undefined ? fond : Math.round(q.y + AVANCE), aPlat ? fond - 0.6 : e.x === undefined ? fond : q.y, () => { const x = versX(V, q.x + ((o.l || 1) - 1) / 2), y = versY(V, q.y + ((o.p || 1) - 1) / 2, hauteurDe(V, o)); BATI2D.dessiner(V.c, cleObjet(V, o, e), x, y); if (o.genre === 'coffre' && !o.modele && !e.ouvert) BATI2D.etinceler(V.c, x, y, t, o.x + o.y); if (o.genre === 'pavillon') BATI2D.drapeau(V.c, x, y, e.allume, t); }); });
    if (s.but) mettre(Math.round(s.but.y), s.but.y - 0.5, () => { const { c } = V; c.strokeStyle = 'rgba(255,236,170,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(versX(V, s.but.x), versY(V, s.but.y, V.R.sousPieds(s.but.x, s.but.y)), 26, 15, 0, 0, 7); c.stroke(); });
    const pose = { x: (x) => versX(V, x), y: (x, y) => versY(V, y, V.R.sousPieds(x, y)), CL, CH, UN }; (s.sols || []).forEach((m) => mettre(Math.round(m.y), m.y - (m.ton === 'ecume' ? 0.1 : 0.7), () => MARQUES2D.marquer(V.c, pose, m, t))); (s.jets || []).forEach((q) => mettre(q.y, q.y + 0.02, () => MARQUES2D.jaillir(V.c, pose, q, t)));
    s.acteurs.forEach((a) => mettre(Math.round(a.y + AVANCE + (a.couche ? 1 : 0)), a.y + 0.05, () => peindreActeur(V, a, t, s.calme))); (s.nuees || []).forEach((b) => mettre(Math.round(b.y + AVANCE), b.y + 0.05, () => { const x = versX(V, b.x); if (x > -60 && x < L + 60) NUEES2D.dessiner(V.c, b, x, versY(V, b.y, V.R.sousPieds(b.pied.x, b.pied.y)) + PIED, b.h * UN); })); l.forEach((q) => q.sort((u, v) => u[0] - v[0])); return l;
  }
  const voiler = (teinte, force) => `rgba(${[1, 3, 5].map((i) => parseInt(teinte.slice(i, i + 2), 16)).join(',')},${force})`;
  /** La brume : claire autour du capitaine, epaisse au loin et surtout devant lui, avec des nappes qui derivent. a.brouillard : [couleur, force]. En HD, c'est a.brume qui s'en charge. */
  function embrumer(V, s, t) {
    if (!V.a.brouillard) return; const { c } = V, [teinte, force] = V.a.brouillard, x = versX(V, s.heros.x), y = versY(V, s.heros.y, V.R.sousPieds(s.heros.x, s.heros.y)) - 30, plein = [-BIAIS, -BIAIS, L + BIAIS * 2, H + BIAIS * 2], nappe = halo(teinte), x0 = Math.floor((V.vue.x - 14) / NAPPE), y0 = Math.floor((V.vue.y - 9) / NAPPE);
    c.globalAlpha = force * 0.3; for (let j = y0; j * NAPPE < V.vue.y + 9; j++) for (let i = x0; i * NAPPE < V.vue.x + 14; i++) { const k = Math.sin(i * 12.9 + j * 78.2), px = (i + k * 0.4) * NAPPE + Math.sin(t / 5200 + k * 9) * 1.6, py = (j + k * 0.3) * NAPPE; c.drawImage(nappe, versX(V, px) - 330, versY(V, py) - 110, 660, 220); }
    c.globalAlpha = 1; const loin = c.createRadialGradient(x, y, 90, x, y, 600); loin.addColorStop(0, voiler(teinte, 0)); loin.addColorStop(0.45, voiler(teinte, force * 0.5)); loin.addColorStop(1, voiler(teinte, force)); c.fillStyle = loin; c.fillRect(...plein);
    const haut = c.createLinearGradient(0, 0, 0, H * 0.5); haut.addColorStop(0, voiler(teinte, force * 0.55)); haut.addColorStop(1, voiler(teinte, 0)); c.fillStyle = haut; c.fillRect(...plein);
  }
  function eclairer(V, s, t) {
    const { c } = V; if (V.a.ferme) { const [clair, noir] = V.a.penombre || PENOMBRE; const x = versX(V, s.heros.x), y = versY(V, s.heros.y, V.R.sousPieds(s.heros.x, s.heros.y)) - 40, g = c.createRadialGradient(x, y, 60, x, y, 620); g.addColorStop(0, clair); g.addColorStop(1, noir); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(-BIAIS, -BIAIS, L + BIAIS * 2, H + BIAIS * 2); }
    c.globalCompositeOperation = 'lighter'; const luire = (cle, o, h) => BATI2D.lampes(cle).forEach(([dx, dy, teinte, force], i) => { const x = versX(V, o.x), y = versY(V, o.y, h), r = (V.sombre ? 24 : 9) * force * (1 + Math.sin(t / 190 + o.x * 2.3 + o.y + i) * 0.03); // le rythme de chaque lampe tient a sa place, pas a la camera
      if (x + dx < -r || x + dx > L + r) return; c.globalAlpha = V.sombre ? 0.34 : 0.3; c.drawImage(halo(teinte), x + dx - r, y + dy - r * 0.8, r * 2, r * 1.6); });
    V.decor.forEach((o) => { if (!o.tapis) luire(o.cle, o, o.h); }); V.objets.forEach((o) => { const e = s.etats[o.cle]; if (e && e.visible && !sansCorps(o) && !((o.allume || o.jeu) && !e.allume)) luire(cleObjet(V, o, e), o, hauteurDe(V, o)); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  // --- piece --------------------------------------------------------------------------------------

  function peindrePiece(V) {
    const { c, lue, a } = V, x0 = versX(V, -0.5), y0 = versY(V, -0.5), l = lue.l * CL, h = lue.h * CH; c.fillStyle = '#0c0a10'; c.fillRect(-BIAIS, -BIAIS, L + BIAIS * 2, H + BIAIS * 2); c.fillStyle = a.murs.bas[0]; c.fillRect(x0 - 16, y0 - HAUT_MUR * UN - 10, l + 32, h + HAUT_MUR * UN + 22); c.drawImage(V.mur, x0, y0 - HAUT_MUR * UN, l, HAUT_MUR * UN); V.rangees.forEach((r) => peindreRangee(V, r)); c.fillStyle = 'rgba(12,10,20,.24)'; c.fillRect(x0, y0, l, 9);
    V.decor.filter((o) => o.tapis).forEach(({ tapis: t }) => c.drawImage(TISSAGE.image(t), versX(V, t.x - 0.5), versY(V, t.y - 0.5), t.l * CL, t.p * CH));
  }

  // --- vue -----------------------------------------------------------------------------------------
  const ATTENTE = 8000; // en ms : au-dela, on entre quand meme, et le decor arrivera
  const borner = (v, bas, haut) => (bas > haut ? (bas + haut) / 2 : Math.max(bas, Math.min(haut, v)));
  /** vise : ce qu'on regarde, d'ordinaire le capitaine. */
  function cadrer(V, heros, vise, dt, calme) {
    const { l, h } = V.lue, q = calme ? vise : V.viser(vise.x, vise.y, dt), but = V.dedans ? { x: borner(q.x, 7.9, l - 8.9), y: borner(q.y, 4.4, h - 5.6) } : { x: borner(q.x, 8.4 - DEBORD, l - 9.4 + DEBORD), y: borner(q.y - V.R.sousPieds(heros.x, heros.y) * UN / CH, 2.5, h - 4.5) }, suivi = V.vue.pret && !calme ? 1 - Math.exp(-dt / SUITE_CAMERA) : 1; V.vue.x += (but.x - V.vue.x) * suivi; V.vue.y += (but.y - V.vue.y) * suivi; V.vue.pret = true;
  }
  function creer(ile, objets, graine) {
    const V = preparer(ile, objets, graine), { c, toile } = V, limite = performance.now() + ATTENTE;
    function dessiner(t, dt, s) {
      const tt = s.calme ? 0 : t; V.penche = CAMERA.pencher(V.penche, s.penche || 0, dt, s.calme || !V.vue.pret); cadrer(V, s.heros, s.vise || s.heros, dt, s.calme); c.setTransform(FINESSE, 0, 0, FINESSE, 0, 0); if (V.penche) { c.translate(L / 2, H / 2); c.rotate(V.penche); c.translate(-L / 2, -H / 2); } c.imageSmoothingEnabled = false; const choses = ranger(V, s, tt);
      if (V.dedans) { peindrePiece(V); [...choses.keys()].sort((u, v) => u - v).forEach((y) => { c.imageSmoothingEnabled = true; choses.get(y).forEach(([, f]) => f()); }); }
      else { peindreEau(V, tt); V.rangees.forEach((r) => { const y = versY(V, r.y); if (y > -CH * 4 && y < H + CH * 9) { c.imageSmoothingEnabled = false; peindreRangee(V, r); } c.imageSmoothingEnabled = true; (choses.get(r.y) || []).forEach(([, f]) => f()); }); }
      embrumer(V, s, tt); eclairer(V, s, tt); c.setTransform(FINESSE, 0, 0, FINESSE, 0, 0); s.marques.forEach((m) => { const p = ecranDe(m.x, m.y, m.haut || 1.75); RENDU.texte(c, m.texte, p.x, p.y, m.taille, m.couleur); });
    }
    const ecranDe = (x, y, haut) => { const p = CAMERA.tourner(versX(V, x), versY(V, y, V.R.sousPieds(x, y)) + PIED, V.penche, L / 2, H / 2); return { x: p.x, y: p.y - haut * UN }; }; // au-dessus des pieds, et non de travers
    /** La case sous le pointeur : on descend du sol le plus haut au plus bas jusqu'a toucher le terrain. Juste aussi sur les escaliers et les plages. */
    function caseSous(qx, qy) { const { x: px, y: py } = CAMERA.tourner(qx, qy, -V.penche, L / 2, H / 2), x = Math.round((px - L / 2) / CL + V.vue.x), gx = (px - L / 2) / CL + V.vue.x; for (let h = V.etages[0]; h > FOND; h -= DESCENTE) { const y = (py + h * UN - H * HORIZON) / CH + V.vue.y; if (V.R.surface(gx, y) >= h - DESCENTE / 2) return { x, y: Math.round(y) }; } return null; }
    const prete = () => BATI2D.finie(V.amb) || performance.now() > limite; // le voile s'ouvre quand le decor est la : il ne vient qu'en entrant
    return { noeuds: [toile], toile, dessiner, caseSous, ecranDe, prete, liberer: () => {} };
  }
  return { creer };
})(RENDU, PLANS, TEXTURES, SOLS, RELIEF3D, AMBIANCES, ZONE3D, BATI2D, CAMERA, SEMIS, MARQUES2D, CACHETTES, STATURES, MURS3D, TISSAGE, AURA_OMBRE, NUEES2D);
