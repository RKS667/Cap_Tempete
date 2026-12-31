// Le theatre : joue une scene animee par-dessus le jeu. Un decor qui glisse, des acteurs pris dans leurs planches, du temps qu'il fait, et la boite de dialogue.
// Les scenes viennent de scenes.js, deja pretes pour la partie. Toutes les places sont en parts du decor : x 0 a gauche, 1 a droite ; y 0 en haut, 1 en bas (les pieds).
var THEATRE = (function (PAROLE, SONS, PRIME, FILM, MARINE, BATEAUX, BOUFFEES, STATURES, TEMOIN, RUMEURS, MAINTIEN, DOULEUR) {
  'use strict';

  const EN_SCENE = 1.3, A_BORD_MAX = 1.15; // un geant reste dans le cadre, et ses voisins de banc aussi
  const L = 1280, H = 720, TAILLE = 2.55, POINT = 2.3, FONDU = 420, TENUE = 2600, PATIENCE = 2500, CADENCE = { attente: 230, course: 105, attaque: 125, parle: 170, touche: 200, ko: 400 }; // TAILLE : pixels de l'ecran pour un pixel d'une planche, en gros plan 1
  const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (p) => { const q = borne(p); return q * q * (3 - 2 * q); }, entre = (a, b, p) => a + (b - a) * p;
  /** Toujours le meme hasard : la pluie d'une scene ne change pas d'une fois a l'autre. */
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const { CIELS } = MARINE; // les decors sans photo : une mer et son ciel, animes (marine.js)

  // --- images ------------------------------------------------------------------------------
  const photos = new Map();
  /** La photo d'un lieu, prise dans le jeu. Tant qu'elle n'est pas la, ou si elle manque, le fond reste sombre et la scene continue. */
  function photo(nom) {
    if (!photos.has(nom)) { const im = new Image(), e = { im, pret: new Promise((ok) => { im.onload = () => ok(true); im.onerror = () => { console.warn('Decor de scene introuvable : ' + nom); ok(false); }; }) }; im.src = `assets/scenes/${nom.includes('.') ? nom : nom + '.jpg'}`; photos.set(nom, e); }
    return photos.get(nom);
  }

  // --- camera --------------------------------------------------------------------------------
  /** vue : [x, y, zoom] ou [x, y, zoom, x2, y2, zoom2] : le point du decor au milieu de l'ecran, et ou il va. Le cadre ne sort jamais du decor. */
  function cadrer(vue = [0.5, 0.5, 1], p = 0) {
    const [x, y, z, x2 = x, y2 = y, z2 = z] = vue, q = doux(p), zoom = Math.max(1, entre(z, z2, q)), marge = 0.5 / zoom; return { x: borne(entre(x, x2, q), marge, 1 - marge), y: borne(entre(y, y2, q), marge, 1 - marge), zoom };
  }
  const versEcran = (cam, x, y) => ({ x: L / 2 + (x - cam.x) * L * cam.zoom, y: H / 2 + (y - cam.y) * H * cam.zoom });

  // --- acteurs -------------------------------------------------------------------------------
  /** Ou en est un acteur a l'instant t du plan : { x, y, t, pose, depuis, sens, alpha }. */
  function placer(a, t) {
    const va = a.va, p = va ? borne((t - (va.de || 0)) / (va.ms || 1000)) : 0, bouge = Boolean(va) && p > 0 && p < 1, q = va && va.lineaire ? p : doux(p);
    const suite = (a.poses || []).filter(([de]) => de <= t).pop(), pose = bouge ? va.pose || 'course' : suite ? suite[1] : va && p >= 1 && va.puis ? va.puis : a.pose || 'attente', depuis = bouge ? t : t - (suite ? suite[0] : 0);
    const nait = a.apparait === undefined ? 1 : borne((t - a.apparait) / 350), part = a.disparait === undefined ? 1 : 1 - borne((t - a.disparait) / 350), vol = va && va.arc && bouge ? Math.sin(p * Math.PI) * va.arc : 0, saut = a.saute && t > a.saute ? Math.max(0, Math.sin((t - a.saute) / 260 * Math.PI) * ((t - a.saute) < 520 ? 1 : 0)) * 0.05 : 0;
    return { x: va ? entre(a.x, va.x === undefined ? a.x : va.x, q) : a.x, y: (va ? entre(a.y, va.y === undefined ? a.y : va.y, q) : a.y) - saut - vol, sol: va ? entre(a.y, va.y === undefined ? a.y : va.y, q) : a.y, t: va && va.t ? entre(a.t || 1, va.t, q) : a.t || 1, pose, depuis, sens: bouge && va.sens ? va.sens : a.sens || 1, alpha: Math.min(nait, part) };
  }
  /** L'image a montrer : une attaque se joue une fois puis revient a l'attente, tout le reste tourne en boucle. */
  function image(anims, pose, ms) {
    const l = pose === 'course' && anims.marche ? anims.marche : anims[pose] && anims[pose].length ? anims[pose] : pose === 'parle' || pose === 'course' ? anims[pose === 'parle' ? 'attente' : 'attaque'] : anims.attente, k = Math.floor(ms / (CADENCE[pose] || 200));
    if (pose === 'attaque') return k < l.length ? l[k] : anims.attente[Math.floor(ms / CADENCE.attente) % anims.attente.length];
    if (pose === 'ko') return l[Math.min(k, l.length - 1)]; const n = l.length, r = n > 2 && pose === 'attente' ? k % (2 * n - 2) : k % n; return l[r < n ? r : 2 * n - 2 - r];
  }
  function dessinerActeur(c, moteur, cam, a, t, parleur) {
    const e = placer(a, t); if (e.alpha <= 0) return; const pl = moteur.planche(a.image), im = pl.image, pose = e.pose === 'attente' && parleur ? 'parle' : e.pose, f = image(pl.anims, pose, e.depuis), at = pl.anims.attente[0]; if (!im || !im.naturalWidth) return;
    const haut = (PIXELS[a.image.replace(/(_apogee)?(_sacre)?$/, '')] || { haut: 84 }).haut, k = haut * Math.min(a.nu ? A_BORD_MAX : EN_SCENE, STATURES.de(a.image)) / at[5] * TAILLE * e.t * cam.zoom, q = versEcran(cam, e.x, e.y), sol = versEcran(cam, e.x, e.sol), [x, y, l, h, ax, ay] = f, vole = a.vole ? Math.sin(t / 420) * 7 * cam.zoom - 26 * cam.zoom : 0, tremble = a.tremble ? Math.sin(t * 0.09) * 2.4 : 0;
    c.save(); c.globalAlpha = e.alpha; if (!a.nu && !a.sansOmbre) { c.fillStyle = 'rgba(10,8,16,.34)'; c.beginPath(); c.ellipse(sol.x, sol.y, l * k * 0.34, l * k * 0.085, 0, 0, 7); c.fill(); }
    c.translate(q.x + tremble, q.y + vole); c.scale(e.sens < 0 ? -1 : 1, 1); if (a.penche) c.rotate(a.penche); c.imageSmoothingEnabled = !pl.pixel; if (a.ombre) c.filter = 'brightness(0)'; c.drawImage(im, x, y, l, h, -ax * k, -ay * k, l * k, h * k); c.restore();
  }

  // --- les bateaux ----------------------------------------------------------------------------
  // La barque : une planche de pixels (barque_photo.cjs, barque_pixels.py). Colonnes 0 a 7 : la voile qui se gonfle ; 8 : le bordage, devant les jambes. Rangee 0 : la tete de mort ; 1 : la voile nue. Les places sont en pixels de la planche.
  const SANS_COULEUR = { teinte: '#2fae9f', embleme: 'aucun' };
  const BARQUE = { photo: 'navire_barque.png', l: 372, h: 360, pied: [176, 299.5], rang: [[92, 283], [226, 291]], proue: [276, 251], lampe: [45, 196], eau: [[41, 294], [100, 303], [161, 307], [292, 307]], bordage: 8, echelle: 0.8, souffle: 150 };
  // Le cercueil de Mihawk, photographie de cote sur fond transparent (navire_photo.cjs). gauche, droite, bas, haut : le cadre de la photo, en cases ; pont : la hauteur ou l'on marche ; lisse : ce qui passe devant les jambes ; place : d'ou a ou l'on se range ; eau : la ligne d'eau. Les autres navires : bateaux.js.
  const NAVIRES = { cercueil: { photo: 'navire_cercueil.png', gauche: -1.8, droite: 1.9, bas: -0.1, haut: 3.3, pont: 0.62, lisse: 0.42, place: [-0.3, -0.1], eau: [-1.5, 1.5] } }, CASE = 34, A_BORD = 0.5, FLOTTANT = 0.66; // FLOTTANT : la taille d'un pixel des navires de la flotte, pour un pixel de personnage

  /** Dessine le bateau et ceux qu'il porte dans une image a part, qui tangue d'un bloc, puis la pose sur l'eau avec sa lumiere, son reflet et son ecume. */
  const RUPTURE = 2600;
  /** La part de la ligne d'eau qui reste a une moitie : [[x, y]...], de l'avant a l'arriere ou l'inverse. */
  function partager(ligne, x, cote) { const l = [...ligne].sort((a, b) => a[0] - b[0]), i = l.findIndex(([px]) => px > x); if (i <= 0) return ligne; const [a, b] = [l[i - 1], l[i]], milieu = [x, entre(a[1], b[1], (x - a[0]) / (b[0] - a[0]))]; return cote < 0 ? [...l.slice(0, i), milieu] : [milieu, ...l.slice(i)]; }
  /** casse : l'instant ou la coque se brise. Chaque moitie bascule alors vers la cassure, et s'enfonce un peu. */
  function dessinerBateau(c, moteur, cam, nom, b, t, ms, parleur) { (b.casse !== undefined && t > b.casse ? [-1, 1] : [0]).forEach((cote) => dessinerCoque(c, moteur, cam, nom, b, t, ms, parleur, cote, cote ? doux(borne((t - b.casse) / RUPTURE)) : 0)); }
  /** Une dechirure dans le bois, du haut en bas de l'image : la moitie de ce cote-la reste seule visible. */
  function dechirer(d, q, k, cote) { d.beginPath(); d.moveTo(q.x + cote * L * 2, -H); for (let i = 0; i <= 14; i++) d.lineTo(q.x + (i % 2 ? 1 : -1) * (4 + 9 * hasard(i + 3)) * k, -H + i * H * 0.22); d.lineTo(q.x + cote * L * 2, H * 2.2); d.closePath(); d.clip(); }
  /** cote : 0, le bateau entier ; -1 ou 1, une de ses moities. rupture : de 0 a 1. */
  function dessinerCoque(c, moteur, cam, nom, b, t, ms, parleur, cote, rupture) {
    const n = b.navire ? NAVIRES[b.navire] : BARQUE, im = n && photo(n.photo).im; if (n && !im.naturalWidth) return; const e = placer(b, t), q = versEcran(cam, e.x, e.y), k = TAILLE * e.t * cam.zoom, sens = b.sens || 1, houle = (Math.sin(ms / 760) * 2.4 + rupture * 15) * k, tangage = Math.sin(ms / 980 + 1) * (b.navire ? 0.014 : 0.026) + (b.grimpe || 0) * sens - cote * rupture * 0.2, d = MARINE.vider();
    d.save(); d.translate(q.x + cote * rupture * 9 * k, q.y + houle); d.rotate(tangage); d.translate(-q.x, -q.y); if (cote) dechirer(d, q, k, cote); const vu = (!b.navire ? monterBarque : n ? monterNavire : monterFlotte)(d, moteur, cam, b, { n, im, e, q, k, sens, t, ms, parleur }); d.restore(); if (!vu) return; const cos = Math.cos(tangage), sin = Math.sin(tangage), tourner = ([x, y]) => [q.x + (x - q.x) * cos - (y - q.y) * sin, q.y + houle + (x - q.x) * sin + (y - q.y) * cos];
    MARINE.poser(c, nom, { x: q.x, y: q.y + houle, ...vu, ligne: (cote ? partager(vu.ligne, q.x, cote) : vu.ligne).map(tourner), lampe: vu.lampe && tourner(vu.lampe), sens, monte: Boolean(b.grimpe) }, ms);
  }
  /** Le mat, la voile et le fond de la barque, ceux qui sont a bord, puis le bordage devant leurs jambes. Le dernier de la liste se tient a la proue ; quelqu'un de seul reste au milieu. */
  function monterBarque(d, moteur, cam, b, { n, im, e, q, k, sens, t, ms, parleur }) {
    const u = k * n.echelle, monte = b.monte || [], ecran = ([x, y]) => [q.x + sens * (x - n.pied[0]) * u, q.y + (y - n.pied[1]) * u], image = (col, rangee) => { d.save(); d.translate(q.x, q.y); d.scale(sens, 1); d.imageSmoothingEnabled = false; d.drawImage(im, col * n.l, rangee * n.h, n.l, n.h, -n.pied[0] * u, -n.pied[1] * u, n.l * u, n.h * u); d.restore(); };
    image(Math.floor(ms / n.souffle) % n.bordage, b.voile === 'nue' ? 1 : 0); const assis = monte.length > 1 ? monte.slice(0, -1) : monte, place = (i) => { const p = monte.length === 1 ? 0.62 : (i + 0.5) / assis.length; return [entre(n.rang[0][0], n.rang[1][0], p), entre(n.rang[0][1], n.rang[1][1], p)]; };
    monte.forEach((id, i) => { const [x, y] = ecran(monte.length > 1 && i === monte.length - 1 ? n.proue : place(i)); dessinerActeur(d, moteur, cam, { image: id, x: (x - L / 2) / (L * cam.zoom) + cam.x, y: (y - H / 2) / (H * cam.zoom) + cam.y, t: e.t * 0.86, sens, nu: true }, t, parleur === id); });
    image(n.bordage, 0); return { large: n.l * u * 0.55, haut: 118 * u, ligne: n.eau.map(ecran), lampe: ecran(n.lampe), p: u };
  }
  /** Un vrai navire : l'image, l'equipage sur le pont, puis le bordage devant ses jambes. */
  function monterNavire(d, moteur, cam, b, { n, im, e, q, k, sens, t, parleur }) {
    const u = CASE * k, l = (n.droite - n.gauche) * u, h = (n.haut - n.bas) * u, coupe = (n.haut - n.lisse) / (n.haut - n.bas), tourne = (faire) => { d.save(); d.translate(q.x, q.y); d.scale(sens, 1); d.imageSmoothingEnabled = false; faire(); d.restore(); };
    tourne(() => d.drawImage(im, n.gauche * u, -h, l, h)); const monte = b.monte || [], [de, a] = n.place;
    monte.forEach((id, i) => { const x = entre(de, a, (i + 0.5) / monte.length); dessinerActeur(d, moteur, cam, { image: id, x: e.x + sens * x * u / (L * cam.zoom), y: e.y - (n.pont - n.bas) * u / (H * cam.zoom), t: e.t * A_BORD, sens, nu: true }, t, parleur === id); });
    tourne(() => d.drawImage(im, 0, im.naturalHeight * coupe, im.naturalWidth, im.naturalHeight * (1 - coupe), n.gauche * u, -h * (1 - coupe), l, h * (1 - coupe))); return { large: l * 0.55, haut: h * 0.42, ligne: n.eau.map((x) => [q.x + sens * x * u, q.y - 2 * k]), p: k };
  }

  /** Un navire de la flotte (bateaux.js), aux couleurs de celui qui le mene. */
  function monterFlotte(d, moteur, cam, b, { e, q, k, sens, t, ms, parleur }) {
    const monte = b.monte || []; return BATEAUX.dessiner(d, b.navire, b.livree || SANS_COULEUR, { x: q.x, y: q.y, k: k * FLOTTANT, sens, ms, n: monte.length, porter: (c, places) => places.forEach(({ x, y }, i) => dessinerActeur(c, moteur, cam, { image: monte[i], x: (x - L / 2) / (L * cam.zoom) + cam.x, y: (y - H / 2) / (H * cam.zoom) + cam.y, t: e.t * A_BORD, sens, nu: true }, t, parleur === monte[i])) });
  }

  // --- ambiances et effets --------------------------------------------------------------------
  const AMBIANCES = {
    pluie: (c, t) => { c.strokeStyle = 'rgba(190,215,235,.5)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 170; k++) { const v = 0.9 + hasard(k) * 0.5, y = (hasard(k + 7) * H + t * v) % (H + 60) - 30, x = (hasard(k + 3) * (L + 200) - y * 0.22 + L) % (L + 200) - 60; c.moveTo(x, y); c.lineTo(x - 5, y + 24); } c.stroke(); },
    braises: (c, t) => { for (let k = 0; k < 70; k++) { const y = H - (hasard(k) * H + t * (0.05 + hasard(k + 1) * 0.08)) % (H + 20), x = hasard(k + 2) * L + Math.sin(t / 500 + k) * 18; c.globalAlpha = 0.3 + 0.6 * hasard(k + 5); c.fillStyle = k % 3 ? '#ff9a3c' : '#ffe08a'; c.fillRect(x, y, 4, 4); } c.globalAlpha = 1; },
    petales: (c, t) => { for (let k = 0; k < 46; k++) { const y = (hasard(k) * H + t * 0.06 * (0.6 + hasard(k + 1))) % (H + 20) - 10, x = (hasard(k + 2) * L + t * 0.04 + Math.sin(t / 600 + k) * 30) % L; c.fillStyle = k % 2 ? '#ffd0dc' : '#f6e6c4'; c.fillRect(x, y, 6, 4); } },
    neige: (c, t) => { c.fillStyle = '#ffffff'; for (let k = 0; k < 120; k++) { const y = (hasard(k) * H + t * 0.07 * (0.5 + hasard(k + 1))) % H, x = (hasard(k + 2) * L + Math.sin(t / 900 + k) * 40 + L) % L, r = 2 + hasard(k + 4) * 3; c.fillRect(x, y, r, r); } },
    confettis: (c, t) => { const T = ['#ff6a5a', '#ffd257', '#7fd3ff', '#b6f08a']; for (let k = 0; k < 90; k++) { const y = (hasard(k) * H + t * 0.14 * (0.6 + hasard(k + 1))) % (H + 20) - 10, x = (hasard(k + 2) * L + Math.sin(t / 300 + k) * 16 + L) % L; c.fillStyle = T[k % 4]; c.fillRect(x, y, 7, 3 + 4 * Math.abs(Math.sin(t / 160 + k))); } },
    etoiles: (c, t) => { c.fillStyle = '#ffffff'; for (let k = 0; k < 80; k++) { c.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t / 900 + k)); c.fillRect(hasard(k) * L, hasard(k + 9) * H * 0.5, 2.5, 2.5); } c.globalAlpha = 1; },
    brume: (c, t) => { for (let k = 0; k < 7; k++) { const x = (hasard(k) * L * 1.6 + t * (0.014 + k * 0.004)) % (L * 1.6) - L * 0.3, y = H * (0.35 + k * 0.09), g = c.createRadialGradient(x, y, 0, x, y, 330); g.addColorStop(0, 'rgba(225,232,236,.3)'); g.addColorStop(1, 'rgba(225,232,236,0)'); c.fillStyle = g; c.fillRect(0, 0, L, H); } },
    bulles: (c, t) => { for (let k = 0; k < 40; k++) { const r = 4 + Math.round(hasard(k + 4) * hasard(k + 6) * 5) * 3, y = H - (hasard(k) * H + t * (0.03 + hasard(k + 1) * 0.05)) % (H + 40) + 20, x = hasard(k + 2) * L + Math.sin(t / 700 + k) * 14; c.globalAlpha = 0.75; c.fillStyle = '#d8f6ff'; [[1, 0, r - 2, 1], [1, r - 1, r - 2, 1], [0, 1, 1, r - 2], [r - 1, 1, 1, r - 2]].forEach(([a, b, l, h]) => c.fillRect(x + a * 2, y + b * 2, l * 2, h * 2)); if (r > 5) c.fillRect(x + 4, y + 4, 4, 2); } c.globalAlpha = 1; },
    souvenir: (c) => { const g = c.createRadialGradient(L / 2, H / 2, H * 0.36, L / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(70,46,20,.10)'); g.addColorStop(1, 'rgba(38,22,8,.86)'); c.fillStyle = g; c.fillRect(0, 0, L, H); },
  };
  /** Un eclair : une ligne brisee qui tombe, et le ciel qui blanchit. */
  function eclair(c, x, bas, p, n) { if (p > 1) return; c.globalAlpha = (1 - p) * 0.6; c.fillStyle = '#eef4ff'; c.fillRect(0, 0, L, H); c.globalAlpha = 1 - p * p; c.strokeStyle = '#ffffff'; c.lineWidth = 9 * (1 - p) + 3; c.shadowColor = '#8fc0ff'; c.shadowBlur = 36; c.beginPath(); c.moveTo(x + (hasard(n) - 0.5) * 220, -10); for (let k = 1; k <= 7; k++) c.lineTo(k === 7 ? x : x + (hasard(n + k) - 0.5) * 130 * (1 - k / 9), bas * k / 7); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1; }
  const EFFETS = { // p : de 0 a 1, l'avancement. q : ou, a l'ecran.
    foudre: (c, q, p, n) => eclair(c, q.x, q.y, p, n),
    flash: (c, q, p) => { c.globalAlpha = 1 - p; c.fillStyle = '#ffffff'; c.fillRect(0, 0, L, H); c.globalAlpha = 1; },
    taillade: (c, q, p, n, z) => { const l = 520 * z, d = doux(p * 1.8), f = 1 - borne((p - 0.45) / 0.55); c.save(); c.translate(q.x, q.y); c.rotate(-0.5); c.globalAlpha = f; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(-l / 2 + l * d / 2, -22 * z * f, -l / 2 + l * d, 0); c.quadraticCurveTo(-l / 2 + l * d / 2, 10 * z * f, -l / 2, 0); c.fill(); c.restore(); },
    impact: (c, q, p, n, z) => { c.save(); c.translate(q.x, q.y); c.globalAlpha = 1 - p; c.fillStyle = '#fff3b0'; c.beginPath(); for (let k = 0; k < 16; k++) { const r = (k % 2 ? 34 : 92 + 40 * hasard(n + k)) * z * (0.5 + p), a = k / 16 * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); },
    explosion: (c, q, p, n, z, cam) => BOUFFEES.explosion(c, q, p, n, z, POINT * cam.zoom),
    fumee: (c, q, p, n, z, cam, e) => BOUFFEES.fumee(c, q, p, n, z, POINT * cam.zoom, e.ton), // ton : poussiere (si rien n'est dit), neige, petales, poison ; lueur : coeur
    brasier: (c, q, p, n, z, cam, e) => BOUFFEES.brasier(c, q, p * (e.ms || 600), n, z, POINT * cam.zoom, e.large), // un feu qui dure : ms, aussi long que le plan ; large
    boulet: (c, q, p, n, z, cam, e) => { const b = versEcran(cam, entre(e.x, e.x2, p), entre(e.y, e.y2, p) - Math.sin(p * Math.PI) * (e.arc || 0)); c.fillStyle = '#17131c'; c.beginPath(); c.arc(b.x, b.y, (e.r || 13) * z, 0, 7); c.fill(); c.fillStyle = '#6a6478'; c.beginPath(); c.arc(b.x - 4 * z, b.y - 4 * z, (e.r || 13) * 0.3 * z, 0, 7); c.fill(); },
    /** Des barreaux devant quelqu'un. q : le milieu du bas de la cage. x2, y2, arc : elle s'envole, comme un boulet. */
    cage: (c, ici, p, n, z, cam, e = {}) => { const q = e.x2 === undefined ? ici : versEcran(cam, entre(e.x, e.x2, p), entre(e.y, e.y2, p) - Math.sin(p * Math.PI) * (e.arc || 0)), l = 92 * z, h = 236 * z; c.lineWidth = 7 * z; c.strokeStyle = '#2b2d38'; for (let k = -3; k <= 3; k++) { const x = q.x + Math.sin(k / 3 * 1.35) * l; c.beginPath(); c.moveTo(x, q.y + Math.cos(k / 3 * 1.35) * 14 * z); c.lineTo(x, q.y - h); c.stroke(); } c.fillStyle = '#3a3d4a'; [[0, 1.06, 16], [-h, 1.04, 13]].forEach(([y, k, e]) => { c.beginPath(); c.ellipse(q.x, q.y + y + 6 * z, l * k, e * z, 0, 0, Math.PI); c.ellipse(q.x, q.y + y - 5 * z, l * k, e * z, 0, Math.PI, 0, true); c.fill(); }); c.beginPath(); c.moveTo(q.x - l, q.y - h); c.quadraticCurveTo(q.x, q.y - h - 74 * z, q.x + l, q.y - h); c.fill(); c.fillStyle = '#e0b050'; c.fillRect(q.x - 11 * z, q.y - h * 0.5, 22 * z, 26 * z); },
    /** Un balcon devant quelqu'un, a l'etage. q : ses pieds. */
    balcon: (c, q, p, n, z) => { const l = 84 * z, h = 74 * z; c.fillStyle = '#8b9290'; c.fillRect(q.x - l - 6 * z, q.y - 4 * z, l * 2 + 12 * z, 15 * z); c.fillStyle = '#d6dad4'; c.fillRect(q.x - l - 6 * z, q.y - 7 * z, l * 2 + 12 * z, 7 * z); for (let k = 0; k <= 8; k++) { const x = q.x - l + k * l / 4; c.fillStyle = '#c3c9c4'; c.fillRect(x - 5 * z, q.y - h, 10 * z, h - 6 * z); c.fillStyle = '#e8ebe5'; c.fillRect(x - 5 * z, q.y - h, 4 * z, h - 6 * z); } c.fillStyle = '#e4e7e0'; c.fillRect(q.x - l - 9 * z, q.y - h - 8 * z, l * 2 + 18 * z, 11 * z); c.fillStyle = '#9ea5a2'; c.fillRect(q.x - l - 9 * z, q.y - h + 3 * z, l * 2 + 18 * z, 3 * z); },
    /** Un anneau d'hypnotiseur au bout de son fil : il se balance. q : la main qui le tient. */
    anneau: (c, q, p, n, z, cam, e) => { const a = Math.sin(p * (e.ms || 600) / 420) * 0.75, x = q.x + Math.sin(a) * 74 * z, y = q.y + Math.cos(a) * 74 * z; c.strokeStyle = '#e8dcc0'; c.lineWidth = 2 * z; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#dfe6ec'; c.lineWidth = 6 * z; c.beginPath(); c.arc(x, y + 16 * z, 15 * z, 0, 7); c.stroke(); c.strokeStyle = '#8894a0'; c.lineWidth = 2 * z; c.beginPath(); c.arc(x, y + 16 * z, 19 * z, 0, 7); c.stroke(); },
    /** Un sabre qui tourne dans l'air, de (x, y) a (x2, y2). tours : combien de fois. */
    sabre: (c, q, p, n, z, cam, e) => { const b = versEcran(cam, entre(e.x, e.x2, p), entre(e.y, e.y2, p) - Math.sin(p * Math.PI) * (e.arc || 0)), k = 1.5 * z; c.save(); c.translate(b.x, b.y); c.rotate(Math.PI + p * (e.tours || 2) * 2 * Math.PI); c.fillStyle = '#e8f0f6'; c.fillRect(-3 * k, -46 * k, 6 * k, 62 * k); c.fillStyle = '#b8a0d8'; c.fillRect(-3 * k, -46 * k, 2 * k, 62 * k); c.fillStyle = '#d9a441'; c.fillRect(-10 * k, 14 * k, 20 * k, 5 * k); c.fillStyle = '#7a2430'; c.fillRect(-3.5 * k, 19 * k, 7 * k, 24 * k); c.restore(); },
    /** La douleur que Kuma sort des corps (douleur.js). Une bulle qui va de (x, y) a (x2, y2) et de r a r2 ; des perles, de (x, y) vers (x2, y2) ; ce que sent qui la touche ; et la flaque qu'elle laisse. */
    bulle: (c, q, p, n, z, cam, e) => { const d = DOULEUR.doux(p / (e.arrive || 1)), b = versEcran(cam, entre(e.x, e.x2 === undefined ? e.x : e.x2, d), entre(e.y, e.y2 === undefined ? e.y : e.y2, d)); DOULEUR.bulle(c, { x: b.x, y: b.y + Math.sin(p * (e.ms || 600) / 640) * 5 * z, rayon: entre(e.r, e.r2 === undefined ? e.r : e.r2, d) * cam.zoom, pixel: POINT * cam.zoom, ms: p * (e.ms || 600) }); },
    perles: (c, q, p, n, z, cam, e) => { const b = versEcran(cam, e.x2, e.y2); DOULEUR.filet(c, { x: q.x, y: q.y, x2: b.x, y2: b.y, ms: p * (e.ms || 600), pixel: POINT * cam.zoom, graine: n, rayon: 9 * z, force: borne(p * 8) * borne((1 - p) * 8) }); },
    supplice: (c, q, p, n, z, cam, e) => DOULEUR.supplice(c, { x: q.x, y: q.y, p, ms: p * (e.ms || 600), z, l: L, h: H }),
    flaque: (c, q, p, n, z, cam) => DOULEUR.flaque(c, { x: q.x, y: q.y, p, z, pixel: POINT * cam.zoom }),
    lueur: (c, q, p, n, z, cam, e) => { const r = 360 * z, g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, e.ton === 'coeur' ? 'rgba(255,170,205,.8)' : 'rgba(255,236,170,.75)'); g.addColorStop(1, e.ton === 'coeur' ? 'rgba(255,130,180,0)' : 'rgba(255,220,130,0)'); c.globalAlpha = Math.sin(p * Math.PI); c.fillStyle = g; c.fillRect(0, 0, L, H); c.globalAlpha = 1; },
  };
  /** Une rangee de tetes, de dos, au bas de l'image. n : combien. */
  function dessinerFoule(c, n, t) { for (let r = 0; r < 2; r++) for (let k = 0; k < n; k++) { const x = (k + 0.5 + r * 0.5) / n * L * 1.06 - 30, y = H - 6 + r * 44 - 86 + Math.sin(t / 380 + k * 2.1 + r) * 4 + hasard(k + r * 31) * 22, s = 26 + hasard(k + 60) * 9; c.fillStyle = r ? '#0c0a12' : '#1c1826'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + s * 2.3, s * 1.9, s * 1.7, 0, 0, 7); c.fill(); } }

  // --- l'avis de recherche ------------------------------------------------------------------------
  function dessinerAvis(c, moteur, avis, t, haut) {
    const p = borne(t / 900), q = 1 - (1 - p) ** 3, l = 372, h = 520; c.save(); c.translate(L / 2, entre(-420, H / 2 - 12, q)); c.rotate(entre(-2.6, -0.035, q)); const z = entre(0.5, 1, q); c.scale(z, z); if (haut) { c.translate(0, -92); c.scale(0.72, 0.72); } // du texte dessous : l'affiche remonte, la prime reste lisible
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = '#e8d5a6'; c.fillRect(-l / 2, -h / 2, l, h); c.shadowColor = 'transparent'; c.strokeStyle = '#6a4a28'; c.lineWidth = 3; c.strokeRect(-l / 2 + 10, -h / 2 + 10, l - 20, h - 20);
    c.fillStyle = 'rgba(120,84,40,.16)'; for (let k = 0; k < 26; k++) c.fillRect(-l / 2 + hasard(k) * l, -h / 2 + hasard(k + 40) * h, 2 + hasard(k + 3) * 26, 2);
    c.fillStyle = '#3c2413'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '900 82px "Enseigne du Cap"'; c.fillText('WANTED', 0, -h / 2 + 88);
    const px = -l / 2 + 30, py = -h / 2 + 104, pl = l - 60, ph = 232; const g = c.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#9fc8d8'); g.addColorStop(1, '#dce8d8'); c.fillStyle = g; c.fillRect(px, py, pl, ph);
    const pn = moteur.planche(avis.qui), im = pn.image, [x, y, fl, fh, ax] = pn.anims.attente[0]; if (im && im.naturalWidth) { c.save(); c.beginPath(); c.rect(px, py, pl, ph); c.clip(); c.imageSmoothingEnabled = !pn.pixel; const k = ph * 1.42 / fh; c.drawImage(im, x, y, fl, fh, -ax * k, py + 14, fl * k, fh * k); c.restore(); }
    c.strokeRect(px, py, pl, ph); c.fillStyle = '#3c2413'; c.font = '900 30px "Enseigne du Cap"'; c.fillText('DEAD OR ALIVE', 0, py + ph + 36); const nom = avis.nom.toUpperCase(); let corps = 58; do { corps -= 2; c.font = `900 ${corps}px "Enseigne du Cap"`; } while (c.measureText(nom).width > l - 50 && corps > 22); c.fillText(nom, 0, py + ph + 88);
    c.font = '900 42px "Enseigne du Cap"'; c.fillText(`${PRIME.ecrire(Math.round(avis.montant * doux((t - 700) / 1500)))} B`, 0, h / 2 - 48); c.font = '400 18px "Enseigne du Cap"'; c.fillText('MARINE', l / 2 - 54, h / 2 - 22); c.restore();
  }

  // --- la representation ---------------------------------------------------------------------------
  /** Ce qu'il faut avoir charge avant de lever le rideau. Une image qui tarde n'arrete rien. */
  function attendre(moteur, plans) {
    new Set(plans.map((q) => q.fond).filter((f) => CIELS[f])).forEach((f) => MARINE.preparer(f)); // peints derriere le rideau, pas en pleine scene
    const fonds = plans.filter((q) => q.fond && !CIELS[q.fond] && q.fond !== 'noir').map((q) => photo(q.fond).pret).concat(plans.flatMap((q) => (q.barques || []).map((b) => (b.navire && !NAVIRES[b.navire] ? BATEAUX.charger(b.navire) : photo((b.navire ? NAVIRES[b.navire] : BARQUE).photo).pret)))), images = [...new Set(plans.flatMap((q) => [...q.acteurs.map((a) => a.image), ...(q.barques || []).flatMap((b) => b.monte || []), ...(q.avis ? [q.avis.qui] : [])]))];
    const la = () => images.every((id) => { const { image: im } = moteur.planche(id); return im && im.naturalWidth > 0; }), limite = Date.now() + PATIENCE, joueurs = new Promise((ok) => { const voir = () => (la() || Date.now() > limite ? ok() : setTimeout(voir, 40)); voir(); });
    return Promise.race([Promise.all([...fonds, joueurs]), new Promise((ok) => setTimeout(ok, PATIENCE))]);
  }

  /**
   * Joue une scene preparee par SCENES. La promesse est tenue quand le rideau tombe. La premiere fois, il faut tenir « Passer » trois secondes ; une scene deja vue se passe d'un clic.
   * @param {{ el: Function, moteur: Function, animees: Function }} ctx @param {{ cle: string, titre: string, plans: object[], connue: boolean, climat?: string }} scene climat : celui de l'ile ou l'on est, derriere les visages
   */
  function jouer(ctx, scene) {
    return new Promise((fini) => {
      const { el } = ctx, toile = el('canvas', { width: L, height: H, 'aria-hidden': 'true' }), hud = el('div', { classe: 'theatre-hud', 'data-climat': scene.climat || false }), carton = el('div', { classe: 'theatre-carton', hidden: true }), rideau = el('div', { classe: 'theatre-rideau', 'aria-hidden': 'true' });
      const tenir = scene.connue ? null : MAINTIEN.creer(el, { texte: 'Passer', classe: 'theatre-passer', faire: () => { const film = passerFilm; finir(); if (film) film(); } }); // tenu jusqu'au bout, il emporte la scene entiere, video comprise
      const passer = tenir ? tenir.noeud : el('button', { classe: 'theatre-passer', clic: () => (passerFilm || finir)() }, 'Passer la scène'), plateau = el('div', { classe: 'theatre-plateau' }, toile, el('i', { classe: 'bande haut' }), el('i', { classe: 'bande bas' }), hud, carton, rideau, passer), d = el('dialog', { classe: 'theatre', 'aria-label': scene.titre }, plateau);
      const ajuster = () => { plateau.style.transform = document.getElementById('cadre').style.transform; }; // un dialogue sort du cadre du jeu : le plateau en reprend la taille
      const dehors = SONS.rumeur(), c = toile.getContext('2d'), moteur = ctx.moteur(), boite = PAROLE.creer(ctx, hud); let rang = -1, plan = null, debut = 0, lue = false, faits = 0, termine = false, avant = 0, film = null, enFilm = false, passerFilm = null, air = null; // film : la video, tant qu'elle n'a pas ete vue. passerFilm : l'arrete, la scene continue

      /** L'air different qui viendra apres le plan k : il se prepare pendant que l'on regarde. */
      const apres = (k) => { const q = scene.plans.slice(k + 1).find((x) => x.musique && x.musique !== air); return q ? q.musique : null; };
      const taire = TEMOIN.suivre('scene', () => ({ cle: scene.cle, titre: scene.titre, plan: rang, fond: plan && plan.fond, temps: plan ? Math.round(performance.now() - debut) : 0, film: enFilm }));
      function finir() { if (termine) return; termine = true; taire(); SONS.rumeur(dehors); boite.fermer(); rideau.classList.add('ferme'); setTimeout(() => { window.removeEventListener('resize', ajuster); d.close(); d.remove(); fini(); }, ctx.animees() ? FONDU : 0); }
      function suivant() {
        rang += 1; if (rang >= scene.plans.length) { finir(); return; } if (film && scene.plans[rang].filme) { projeter(); return; } plan = scene.plans[rang]; debut = performance.now(); faits = 0; lue = !plan.pages.length; carton.hidden = !plan.carton; if (plan.carton) { carton.replaceChildren(...[el('b', {}, plan.carton[0]), plan.carton[1] && el('span', {}, plan.carton[1])].filter(Boolean)); carton.classList.remove('vu'); void carton.offsetWidth; carton.classList.add('vu'); }
        if (plan.musique) { air = plan.musique; SONS.musique(air, apres(rang)); } SONS.rumeur(RUMEURS.deScene(plan.fond, plan.ambiance)); if (plan.son) SONS.jouer(plan.son); if (rang && !plan.enchaine) { rideau.classList.remove('clin'); void rideau.offsetWidth; rideau.classList.add('clin'); }
        if (plan.pages.length) setTimeout(() => { if (!termine && plan === scene.plans[rang]) boite.ouvrir({ titre: scene.titre, pages: plan.pages, choix: [], neuve: !scene.connue }, { finir: () => { lue = true; } }); }, plan.attend || 0);
      }
      /** La vraie video, si elle est dans le dossier : elle tient la place des plans « filme » qui se suivent. Si elle ne se lit pas, ces plans se jouent. */
      async function projeter() {
        const video = film; film = null; enFilm = true; SONS.musique(null); SONS.rumeur([]); rideau.classList.add('ferme'); const vue = await FILM.jouer(video, plateau, scene.film.morceaux || [], (arreter) => { passerFilm = arreter; }); passerFilm = null; enFilm = false; if (termine) return;
        while (vue && scene.plans[rang] && scene.plans[rang].filme) { air = scene.plans[rang].musique || air; rang += 1; } if (air) SONS.musique(air); rang -= 1; suivant(); rideau.classList.remove('ferme'); d.focus();
      }
      /** Un plan est fini quand ses phrases sont lues et que sa duree est passee. */
      const mur = () => plan.duree || (plan.pages.length ? 0 : TENUE);
      function dessiner(t, ms) {
        const calme = !ctx.animees(), p = calme ? 1 : borne(t / (plan.glisse || Math.max(mur(), 7000))), secoue = !calme && plan.secousse && t < plan.secousse ? (1 - t / plan.secousse) * 13 : 0, cam = cadrer(plan.vue, p); c.save(); c.fillStyle = '#08060c'; c.fillRect(0, 0, L, H); if (secoue) c.translate((hasard(Math.floor(t / 30)) - 0.5) * secoue * 2, (hasard(Math.floor(t / 30) + 9) - 0.5) * secoue * 2);
        if (CIELS[plan.fond]) MARINE.peindre(c, plan.fond, cam, calme ? 0 : ms); else if (plan.fond && plan.fond !== 'noir') { const { im } = photo(plan.fond); if (im.naturalWidth) { const lz = L * cam.zoom, hz = H * cam.zoom, a = versEcran(cam, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(im, a.x, a.y, lz, hz); } }
        if (plan.teinte) { c.globalAlpha = plan.teinte[1]; c.fillStyle = plan.teinte[0]; c.fillRect(0, 0, L, H); c.globalAlpha = 1; }
        const jouerEffets = (dessous) => (plan.effets || []).forEach((e, k) => { if (Boolean(e.dessous) !== dessous) return; const q = (t - (e.de || 0)) / (e.ms || 600); if (q >= 0 && q <= 1) EFFETS[e.type](c, versEcran(cam, e.x === undefined ? 0.5 : e.x, e.y === undefined ? 0.5 : e.y), q, k * 17 + rang, cam.zoom * (e.t || 1), cam, e); }); jouerEffets(true); // dessous : au sol, sous les personnages
        const parle = boite.quiParle(); (plan.barques || []).forEach((b) => dessinerBateau(c, moteur, cam, plan.fond, b, t, calme ? 0 : ms, parle)); [...plan.acteurs].sort((a, b) => placer(a, t).sol - placer(b, t).sol).forEach((a) => dessinerActeur(c, moteur, cam, a, t, parle === a.image));
        jouerEffets(false);
        if (plan.foule) dessinerFoule(c, plan.foule, calme ? 0 : ms); (plan.ambiance || []).forEach((n) => AMBIANCES[n](c, calme ? 4000 : ms)); c.restore(); if (plan.avis) dessinerAvis(c, moteur, plan.avis, calme ? 9000 : t, plan.pages.length > 0);
      }
      function pas(ms) {
        if (termine && !d.isConnected) return; if (TEMOIN.fige()) { debut += ms - avant; avant = ms; requestAnimationFrame(pas); return; } const t = ms - debut, dt = Math.max(0, Math.min(50, ms - avant)); avant = ms; if (!plan) { requestAnimationFrame(pas); return; } /* une scene qui s'ouvre sur sa video : rien a dessiner encore */ boite.tic(dt); (plan.sons || []).forEach(([de, nom], k) => { if (k >= faits && t >= de) { faits = k + 1; SONS.jouer(nom); } });
        dessiner(Math.max(0, t), ms); if (!termine && !enFilm && lue && t >= mur()) suivant(); requestAnimationFrame(pas);
      }
      /** Un clic ou une touche avance le dialogue ; sur un plan muet, il passe au suivant une fois l'essentiel vu. */
      function avancer() { if (termine || enFilm || !plan) return; if (boite.ouverte()) boite.avancer(); else if (lue && performance.now() - debut > Math.min(900, mur())) { plan = { ...plan, duree: 1 }; } }
      d.addEventListener('cancel', (e) => { e.preventDefault(); if (scene.connue) (passerFilm || finir)(); }); d.addEventListener('close', () => { if (!termine && d.isConnected) d.showModal(); });
      d.addEventListener('keyup', (ev) => { if (tenir && ev.code === 'Escape') tenir.lacher(); });
      d.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (tenir && ev.code === 'Escape') { ev.preventDefault(); if (!ev.repeat) tenir.appuyer(); return; } if (ev.target === passer && ['Enter', 'Space'].includes(ev.code)) return; if (['KeyE', 'Enter', 'NumpadEnter', 'Space'].includes(ev.code)) { ev.preventDefault(); if (!ev.repeat) avancer(); } });
      d.addEventListener('click', (ev) => { if (!ev.target.closest('.parole, button')) avancer(); });
      rideau.classList.add('ferme'); document.getElementById('cadre').append(d); ajuster(); window.addEventListener('resize', ajuster); d.showModal(); d.tabIndex = -1; d.focus(); Promise.all([attendre(moteur, scene.plans), scene.film ? FILM.charger(scene.film.nom) : null]).then(([, video]) => { if (termine) return; film = video; avant = performance.now(); suivant(); rideau.classList.remove('ferme'); requestAnimationFrame(pas); });
    });
  }

  return { jouer, placer, cadrer, image, AMBIANCES: Object.keys(AMBIANCES), EFFETS: Object.keys(EFFETS), CIELS: Object.keys(CIELS), NAVIRES, BARQUE };
})(typeof PAROLE !== 'undefined' ? PAROLE : require('./parole.js'), typeof SONS !== 'undefined' ? SONS : null, typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof FILM !== 'undefined' ? FILM : null, typeof MARINE !== 'undefined' ? MARINE : require('./marine.js'), typeof BATEAUX !== 'undefined' ? BATEAUX : null, typeof BOUFFEES !== 'undefined' ? BOUFFEES : null, typeof STATURES !== 'undefined' ? STATURES : require('./statures.js'), typeof TEMOIN !== 'undefined' ? TEMOIN : require('./temoin.js'), typeof RUMEURS !== 'undefined' ? RUMEURS : require('./rumeurs.js'), typeof MAINTIEN !== 'undefined' ? MAINTIEN : require('./maintien.js'), typeof DOULEUR !== 'undefined' ? DOULEUR : require('./douleur.js'));
if (typeof module !== 'undefined') module.exports = THEATRE;
