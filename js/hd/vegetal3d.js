// Les arbres en volume : un tronc, des masses rondes de feuilles, et des touffes en pixels posees dessus pour garder un contour dentele.
// Chaque plante tient en une seule figure et une seule image : elle ne coute pas plus cher a afficher qu'un dessin plat. Modeles originaux.
var VEGETAL3D = (function (T, X) {
  'use strict';

  const PX = 40; // pixels par unite de monde, comme les autres dessins du decor
  const TUILE = 32, PETITE = 20; // cote d'une grande touffe et d'une petite, en pixels
  const SOLEIL = new T.Vector3(-0.42, 0.78, 0.46).normalize(), REGARD = new T.Vector3(0, 0.5, 0.86); // d'ou vient la lumiere peinte ; d'ou regarde la camera, qui ne tourne jamais
  const vec = (x, y, z) => new T.Vector3(x, y, z), borner = (v, a, b) => Math.max(a, Math.min(b, v)), geos = new Map(), mats = new Map();
  const garder = (cache, cle, faire) => { if (!cache.has(cle)) cache.set(cle, faire()); return cache.get(cle); };

  // --- une figure en construction -----------------------------------------------------------
  /** l, h : taille de l'image. Les reperes d'image se donnent en pixels, depuis le haut a gauche. */
  function figure(l, h) {
    const pos = [], nor = [], uv = [], idx = [];
    const point = (p, n, u, v) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u / l, 1 - v / h); return pos.length / 3 - 1; };
    const tri = (a, b, c) => idx.push(a, b, c), carre = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    const finir = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
    return { point, tri, carre, finir };
  }

  /** Un tronc ou une branche. points : [x, y, z] ; rayons : un par point ; tuile : { x, y, l, h } de l'ecorce. */
  function tige(f, points, rayons, tuile, cotes = 7) {
    const ps = points.map((p) => vec(...p)); let long = 0;
    const anneau = (i, v) => {
      const axe = ps[Math.min(i + 1, ps.length - 1)].clone().sub(ps[Math.max(i - 1, 0)]).normalize(), a = vec(0, 0, 1).cross(axe); if (a.lengthSq() < 0.01) a.set(1, 0, 0); a.normalize(); const b = axe.clone().cross(a);
      return Array.from({ length: cotes + 1 }, (_, k) => { const t = k / cotes * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); return f.point(ps[i].clone().addScaledVector(n, rayons[i]), n.clone().add(vec(0, 0.35, 0.25)).normalize(), tuile.x + 0.5 + k / cotes * (tuile.l - 1), tuile.y + v); });
    };
    for (let i = 0; i < ps.length - 1; i++) { const pas = Math.min(tuile.h - 1, ps[i].distanceTo(ps[i + 1]) * PX), v = long % Math.max(1, tuile.h - pas); long += pas; const bas = anneau(i, v), haut = anneau(i + 1, v + pas); for (let k = 0; k < cotes; k++) f.carre(bas[k], bas[k + 1], haut[k + 1], haut[k]); }
  }

  // --- feuillage --------------------------------------------------------------------------------
  const ECORCE = ['#33241f', '#4a342a', '#5f4636', '#7d5f48'], FRUIT = ['#3c1f52', '#5b3273', '#7f4a9c'], FEUILLES = { l: 128, h: 100 }, BOIS = { x: 88, y: 70, l: 18, h: 28 }, GRAPPE = { x: 117, y: 77 }; // deux pixels vides separent les dessins : de loin, l'image se floute et l'un bave sur l'autre
  /** Une touche de feuillage en (x, y), de taille t : une feuille ronde, un eventail d'aiguilles, ou une meche de sucre file. */
  const PINCEAUX = {
    feuille(c, d, x, y, t) { c.beginPath(); c.ellipse(x, y, t, t * 0.72, (d() - 0.5) * 1.4, 0, 7); c.fill(); },
    aiguille(c, d, x, y, t) { for (let i = -2; i <= 2; i++) { const a = -1.57 + i * 0.52 + (d() - 0.5) * 0.3; for (let k = 0; k < t * 2.1; k++) c.fillRect(Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k), 1, 1); } },
    /** Un flocon de nuage : un petit rond, sa lumiere en haut. */
    bouffee(c, d, x, y, t) { const l = Math.max(1, Math.round(t * 1.15)); for (let j = -l; j <= l; j++) { const e = Math.floor(Math.sqrt(l * l - j * j) + 0.35); c.fillRect(Math.round(x) - e, Math.round(y) + j, e * 2 + 1, 1); } },
    /** La meme chose en gaz : un pixel sur deux, on voit a travers. */
    vapeur(c, d, x, y, t) { const l = Math.max(1, Math.round(t * 1.2)), x0 = Math.round(x), y0 = Math.round(y); for (let j = -l; j <= l; j++) { const e = Math.floor(Math.sqrt(l * l - j * j) + 0.35); for (let i = -e; i <= e; i++) if ((x0 + i + y0 + j) % 2 === 0) c.fillRect(x0 + i, y0 + j, 1, 1); } },
    meche(c, d, x, y, t) { const a0 = d() * 6.283; for (let k = 0; k < 16; k++) { const a = a0 + k * 0.17; c.fillRect(Math.round(x + Math.cos(a) * t * 1.5), Math.round(y + Math.sin(a) * t), 2, 1); } },
  };
  /** L'image d'un feuillage : quatre tons, du plus sombre au plus clair ; en haut le plein, dessous les grandes touffes, puis les petites, l'ecorce et le raisin. */
  function peindreFeuillage(r, ecorce = ECORCE, pinceau = 'feuille', fruit = FRUIT) {
    return (c) => {
      const d = X.des(77), ton = (k) => r[borner(k, 0, r.length - 1)], tache = (x, y, t, teinte) => { c.fillStyle = teinte; PINCEAUX[pinceau](c, d, x, y, t); };
      const touffe = (cx, cy, ray, k) => [k - 1, k, k, k + 1].forEach((n, e) => { for (let i = 0; i < 11 - e; i++) { const a = d() * 6.283, l = Math.sqrt(d()) * ray * (0.86 - e * 0.13); tache(cx + Math.cos(a) * l - e * 0.7, cy + Math.sin(a) * l * 0.9 - e * 1.1, Math.max(1.3, ray * (0.25 - e * 0.045)), ton(n)); } });
      for (let k = 0; k < 4; k++) {
        c.save(); c.beginPath(); c.rect(k * TUILE, 0, TUILE, TUILE); c.clip(); c.fillStyle = ton(k); if (pinceau !== 'vapeur') c.fillRect(k * TUILE, 0, TUILE, TUILE); for (let i = 0; i < 70; i++) tache(k * TUILE + d() * TUILE, d() * TUILE, 1.4 + d() * 1.8, ton(k + (i % 5 === 0 ? 1 : i % 2 ? 0 : -1))); c.restore();
        touffe(k * TUILE + 16, 50, 14, k); touffe(k * PETITE + 10, 78, 8.6, k);
      }
      for (let y = 0; y < 32; y++) for (let x = 0; x < 22; x++) { const n = Math.sin((x + Math.sin(y * 0.4) * 1.3) * 1.7) + (d() - 0.5) * 1.1; c.fillStyle = ecorce[n < -0.6 ? 0 : n < 0.15 ? 1 : n < 0.85 ? 2 : 3]; c.fillRect(86 + x, 68 + y, 1, 1); }
      for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) { c.fillStyle = fruit[x + y < 9 ? 2 : x + y < 19 ? 1 : 0]; c.fillRect(110 + x, 70 + y, 1, 1); }
    };
  }
  /** Ton d'une feuille selon son orientation et sa hauteur dans l'arbre, avec un peu de hasard. */
  const tonDe = (n, haut, d) => borner(Math.round((n.dot(SOLEIL) * 0.5 + 0.5) * 2.5 + (haut - 0.5) * 1.3 + (d() - 0.5) * 0.9), 0, 3);

  /** Une touffe plate, tournee vers nous mais jamais tout a fait pareil. */
  function touffe(f, centre, n, ton, d, petite) {
    const cote = petite ? PETITE : TUILE, face = REGARD.clone().addScaledVector(n, 0.5).add(vec((d() - 0.5) * 0.5, (d() - 0.5) * 0.4, 0)).normalize(), droite = vec(0, 1, 0).cross(face).normalize(), haut = face.clone().cross(droite), a = (d() - 0.5) * 0.5, t = cote / PX / 2 * (0.9 + d() * 0.2), miroir = d() < 0.5;
    const u = droite.clone().multiplyScalar(Math.cos(a)).addScaledVector(haut, Math.sin(a)).multiplyScalar(t), v = haut.clone().multiplyScalar(Math.cos(a)).addScaledVector(droite, -Math.sin(a)).multiplyScalar(t), lu = n.clone().multiplyScalar(0.7).add(vec(0, 0.62, 0.45)).normalize(), x0 = ton * cote, y0 = petite ? 68 : 34;
    f.carre(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => f.point(centre.clone().addScaledVector(u, i).addScaledVector(v, j), lu, x0 + ((miroir ? -i : i) > 0 ? cote - 0.5 : 0.5), y0 + (j > 0 ? 0.5 : cote - 0.5))));
  }
  /** Une masse de feuilles. boule : [rayon, x, y, z, aplati, elargi, creuse] ; les deux derniers l'etirent en largeur et en profondeur ; haut : sa place dans l'arbre, de 0 a 1 ; n : combien de touffes la couvrent. */
  function masse(f, [r, x, y, z, plat = 0.88, ex = 1, ez = 1], haut, n, d, petite) {
    const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, c = vec(x, y, z), bosse = [d() * 6, d() * 6, d() * 6], sommet = (q) => { const k = r * (0.84 + 0.09 * Math.sin(q.x * 4 + bosse[0]) + 0.09 * Math.sin(q.y * 5 + bosse[1]) * Math.cos(q.z * 4 + bosse[2])); return c.clone().add(vec(q.x * k * ex, q.y * k * plat, q.z * k * ez)); };
    for (let i = 0; i < p.count; i += 3) {
      const s = [0, 1, 2].map((k) => vec().fromBufferAttribute(p, i + k)), milieu = s[0].clone().add(s[1]).add(s[2]).normalize(), ton = Math.max(0, tonDe(milieu, haut + milieu.y * 0.3, d) - 1), t = Math.min(TUILE - 3, r * 0.62 * PX), u = ton * TUILE + 1 + d() * (TUILE - 2 - t), v = 1 + d() * (TUILE - 2 - t);
      f.tri(...s.map((q, k) => f.point(sommet(q), q.clone().add(vec(0, 0.3, 0.2)).normalize(), u + [0, t, t / 2][k], v + [t, t, 0][k])));
    }
    g.dispose();
    for (let i = 0; i < n; i++) { const a = (i + d() * 0.8) * 2.4, h = 1 - (i + 0.5) / n * 1.62, l = Math.sqrt(Math.max(0, 1 - h * h)), q = vec(Math.cos(a) * l, h, Math.sin(a) * l); if (q.z < -0.55) q.z *= -1; touffe(f, sommet(q), q, tonDe(q, haut + h * 0.3, d), d, petite); }
  }
  /** Des masses, du fond vers l'avant, avec leur ton selon la hauteur. */
  function couvrir(f, boules, n, d, petite) { const ys = boules.map((b) => b[2]), bas = Math.min(...ys), ecart = Math.max(0.01, Math.max(...ys) - bas); boules.forEach((b) => masse(f, b, (b[2] - bas) / ecart, n, d, petite)); }

  const dresser = (cle, geometrie, image, taille, peinture, eclat = 0) => { const m = new T.Mesh(garder(geos, cle, geometrie), garder(mats, image + (eclat || ''), () => { const o = { map: X.texture('vegetal-' + image, () => X.sprite(taille.l, taille.h, peinture()), { repete: false }), alphaTest: 0.5, side: T.DoubleSide }; return eclat ? new T.MeshBasicMaterial({ ...o, color: new T.Color('#ffffff').multiplyScalar(eclat) }) : new T.MeshLambertMaterial(o); })); m.castShadow = true; return m; };
  /** Une plante a feuilles : batir(f, d) la construit une seule fois ; r : ses cinq couleurs ; ecorce : les quatre de son bois ; pinceau : la forme de ses feuilles ; fruit : les trois tons de ses fruits ; eclat : il brille tout seul. */
  const feuillu = (cle, r, graine, batir, { ecorce = ECORCE, pinceau = 'feuille', fruit = FRUIT, eclat = 0 } = {}) => dresser(cle, () => { const f = figure(FEUILLES.l, FEUILLES.h); batir(f, X.des(graine)); return f.finir(); }, 'feuilles' + r.join('') + (ecorce === ECORCE ? '' : ecorce.join('')) + (pinceau === 'feuille' ? '' : pinceau) + (fruit === FRUIT ? '' : fruit.join('')), FEUILLES, () => peindreFeuillage(r, ecorce, pinceau, fruit), eclat);

  const VERTS = ['#1d3a2b', '#2a5534', '#3f7440', '#649a4a', '#94bf5c'];
  const secouer = (d, boules, part = 0.16) => boules.map(([r, x, y, z, plat]) => [r * (0.92 + d() * 0.16), x + (d() - 0.5) * part, y + (d() - 0.5) * part, z + (d() - 0.5) * part, plat]);
  function arbre(g, r = VERTS) {
    return feuillu('arbre' + g, r, g * 31 + 5, (f, d) => {
      const p = (d() - 0.5) * 0.18; tige(f, [[0, -0.05, 0], [p * 0.3, 0.12, 0], [p, 0.7, 0], [p * 0.6, 1.35, -0.05], [0, 2, -0.1]], [0.27, 0.17, 0.13, 0.11, 0.05], BOIS);
      tige(f, [[p, 0.85, 0], [-0.34, 1.32, 0.12], [-0.6, 1.62, 0.1]], [0.08, 0.06, 0.03], BOIS, 5); tige(f, [[p, 0.95, 0], [0.32, 1.35, -0.04], [0.6, 1.66, 0.05]], [0.08, 0.06, 0.03], BOIS, 5);
      couvrir(f, secouer(d, [[0.5, 0, 1.72, -0.42], [0.52, -0.6, 1.62, 0.02], [0.53, 0.6, 1.64, -0.04], [0.42, 0.04, 1.5, 0.34], [0.5, -0.3, 2.14, -0.06], [0.48, 0.34, 2.18, -0.1], [0.38, 0.02, 2.5, -0.08]]), 13, d);
    });
  }
  function buisson(g, r = VERTS) { return feuillu('buisson' + g, r, g * 17 + 3, (f, d) => couvrir(f, secouer(d, [[0.32, -0.34, 0.26, 0], [0.33, 0.34, 0.27, -0.03], [0.32, 0, 0.42, -0.1], [0.24, 0.02, 0.22, 0.2]], 0.1), 12, d, true)); }
  /** Une couronne seule, a poser sur un tronc modele. */
  function couronne(g, r) { return feuillu('couronne' + g, r, g * 19 + 3, (f, d) => couvrir(f, secouer(d, [[0.55, -0.85, 0.95, -0.1], [0.55, 0.86, 0.98, -0.08], [0.56, 0, 0.86, 0.12], [0.5, -0.42, 0.72, 0.18], [0.5, 0.46, 0.7, 0.16], [0.56, -0.4, 1.36, -0.12], [0.56, 0.42, 1.38, -0.14], [0.46, 0, 1.55, -0.1]]), 13, d)); }
  /** Un petit feuillage a poser sur un arbre modele : ses masses, [rayon, x, y, z, aplati]. */
  const cime = (cle, r, boules) => feuillu('cime' + cle, r, 41, (f, d) => couvrir(f, boules, 12, d, true));
  /** Cypres : un fuseau serre. */
  function cypres(g, r) {
    return feuillu('cypres' + g, r, g * 9 + 4, (f, d) => { tige(f, [[0, -0.05, 0], [0, 0.45, 0]], [0.1, 0.07], BOIS, 6); const profil = (t) => 0.4 * Math.sin(Math.min(1, t + 0.06) * 2.7) ** 0.75 + 0.03; for (let i = 0; i < 7; i++) { const t = i / 6; masse(f, [profil(1 - t) * 1.02 + 0.04, 0, 0.5 + t * 2.45, 0, 1.25], t, 12, d, true); } });
  }
  /** Arbre couche par le vent, toutes les feuilles du meme cote. */
  function penche(g, r) {
    return feuillu('penche' + g, r, g * 11 + 6, (f, d) => { const axe = (t) => [-0.98 + t * t * 1.3, t * 1.42, 0]; tige(f, [0, 0.2, 0.45, 0.7, 1].map(axe), [0.17, 0.13, 0.1, 0.08, 0.04], BOIS); tige(f, [axe(0.7), [0.2, 1.36, 0.1], [0.8, 1.6, 0.14]], [0.06, 0.05, 0.02], BOIS, 5); couvrir(f, secouer(d, [[0.4, 0.02, 1.46, -0.08, 0.62], [0.42, 0.42, 1.68, -0.14, 0.6], [0.4, 0.5, 1.44, 0.16, 0.6], [0.36, 0.92, 1.64, 0, 0.56], [0.26, 1.32, 1.72, -0.02, 0.5]], 0.12), 13, d, true); });
  }
  /** Pied de vigne geant : un tronc tordu, une treille de feuilles et des grappes. */
  function vigne(g, r) {
    return feuillu('vigne' + g, r, g * 7 + 21, (f, d) => {
      tige(f, Array.from({ length: 8 }, (_, i) => [Math.sin(i * 1.15 + g) * 0.2 - 0.05, i * 0.3, Math.cos(i * 1.3) * 0.08]), [0.21, 0.17, 0.15, 0.14, 0.12, 0.1, 0.08, 0.05], BOIS);
      couvrir(f, secouer(d, [[0.46, -0.78, 1.98, -0.05, 0.78], [0.46, 0.76, 2, -0.08, 0.78], [0.48, 0, 1.86, 0.05, 0.75], [0.46, -0.36, 2.3, -0.12, 0.8], [0.45, 0.4, 2.32, -0.1, 0.8]]), 13, d);
      [[-0.62, 1.56, 0.36], [0.02, 1.4, 0.48], [0.62, 1.6, 0.36]].forEach(([x, y, z]) => { for (let n = 0; n < 4; n++) for (let k = 0; k < 4 - n; k++) bille(f, vec(x + (k - (3 - n) / 2) * 0.13, y - n * 0.12, z + (k % 2) * 0.05), 0.085, GRAPPE); });
    });
  }
  /** Une petite boule : un grain de raisin, une noix. centre : le milieu de son dessin dans l'image. */
  function bille(f, c, r, centre) { const g = new T.IcosahedronGeometry(r, 0), p = g.attributes.position; for (let i = 0; i < p.count; i += 3) f.tri(...[0, 1, 2].map((k) => { const q = vec().fromBufferAttribute(p, i + k), n = q.clone().normalize(); return f.point(c.clone().add(q), n.clone().add(vec(0, 0.3, 0.3)).normalize(), centre.x + n.x * 5, centre.y - n.y * 5); })); g.dispose(); }

  // --- palmier ---------------------------------------------------------------------------------------
  const PALME = { l: 96, h: 84 }, TRONC = { x: 60, y: 2, l: 18, h: 30 }, COCO = { x: 89, y: 7 }, LP = 54, HP = 26;
  function peindrePalme(c) {
    const d = X.des(12), T3 = [['#1c3d29', '#23492f', '#2f6338'], ['#23492f', '#2f6338', '#4a8443'], ['#2f6338', '#4a8443', '#7aac50']];
    T3.forEach((r, k) => { const y0 = k * 28 + 13; for (let i = 0; i < LP; i++) { const t = i / LP, l = (HP / 2) * Math.sin(Math.min(1, t * 1.05 + 0.12) * 3) ** 0.7; for (let e = -Math.ceil(l); e <= l; e++) { const rang = Math.floor((i - Math.abs(e) * 0.8 + 40) / 2); if (rang % 3 === 0 && Math.abs(e) > 2 + d() * 2) continue; c.fillStyle = r[rang % 3 === 1 ? 2 : e < 0 ? 1 : 0]; c.fillRect(i, y0 + e, 1, 1); } c.fillStyle = k ? '#a5cf6a' : '#5d8f49'; c.fillRect(i, y0, 1, 1); } });
    for (let y = 0; y < 34; y++) for (let x = 0; x < 22; x++) { const n = (y + (x % 9 < 4 ? 1 : 0)) % 7; c.fillStyle = n < 1 ? '#4d3220' : n < 2 ? '#6b4a2e' : n < 5 ? (d() < 0.25 ? '#7b5533' : '#8a6239') : '#b98a52'; c.fillRect(58 + x, y, 1, 1); }
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { c.fillStyle = x + y < 9 ? '#8a5c38' : x + y < 17 ? '#5b3a22' : '#3d2616'; c.fillRect(82 + x, y, 1, 1); }
  }
  /** Une palme : une lame pliee sur sa nervure, qui monte puis retombe. a : vers ou elle part. */
  function palme(f, pied, a, long, leve, k) {
    const dir = vec(Math.cos(a), 0, Math.sin(a)), cote = vec(-dir.z, 0, dir.x), n = 6, y0 = k * 28 + 13, rangs = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, c = pied.clone().addScaledVector(dir, long * t * (1 - t * 0.12)).add(vec(0, leve * Math.sin(t * 2.1) - t * t * 0.85, 0)), l = HP / 2 / PX * (0.7 + 0.5 * Math.sin(t * 3)), nor = vec(0, 0.9, 0.35).addScaledVector(dir, 0.25).normalize();
      return [-1, 0, 1].map((e) => f.point(c.clone().addScaledVector(cote, e * l * 0.9).add(vec(0, -Math.abs(e) * l * 0.5, 0)), nor.clone().addScaledVector(cote, e * 0.3).normalize(), Math.min(LP - 0.5, t * LP), y0 + 0.5 + e * (HP / 2)));
    });
    for (let i = 0; i < n; i++) [0, 1].forEach((e) => f.carre(rangs[i][e], rangs[i][e + 1], rangs[i + 1][e + 1], rangs[i + 1][e]));
  }
  /** Toutes les palmes d'un arbre, les basses puis les hautes ; k : leur longueur. */
  function bouquet(f, haut, d, k = 1) { for (let i = 0; i < 7; i++) palme(f, haut, i / 7 * 6.283 + d() * 0.4, (1.2 + d() * 0.18) * k, 0.22 + d() * 0.14, i % 2); for (let i = 0; i < 5; i++) palme(f, haut.clone().add(vec(0, 0.04, 0)), i / 5 * 6.283 + 0.4 + d() * 0.4, (0.95 + d() * 0.15) * k, 0.62 + d() * 0.16, 2); }
  /** Une tete de palmier seule, a poser sur un tronc modele. */
  const palmes = () => dresser('palmes', () => { const f = figure(PALME.l, PALME.h); bouquet(f, vec(), X.des(5)); return f.finir(); }, 'palme', PALME, () => peindrePalme);
  function palmier(g) {
    return dresser('palmier' + g, () => {
      const f = figure(PALME.l, PALME.h), d = X.des(g * 13 + 1), p = (d() - 0.5) * 0.85, axe = (t) => [p * t * t - Math.sin(t * 3.14) * p * 0.25, t * 2.16 - 0.03, 0]; tige(f, [0, 0.08, 0.3, 0.52, 0.76, 1].map(axe), [0.19, 0.13, 0.11, 0.1, 0.085, 0.09], TRONC);
      const haut = vec(...axe(1)); [0, 1, 2, 3].forEach((i) => { const a = i * 1.57 + 0.6, q = haut.clone().add(vec(Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12)); bille(f, q, 0.1, COCO); });
      bouquet(f, haut, d); return f.finir();
    }, 'palme', PALME, () => peindrePalme);
  }

  // --- sapin -------------------------------------------------------------------------------------------
  const SAPIN = { l: 100, h: 60 }, PAN = 28, FUT = { x: 87, y: 2, l: 11, h: 30 };
  /** Trois pans d'aiguilles, du cote sombre au cote clair, la neige en haut ; le bas est dentele. */
  const AIGUILLES = [['#122b33', '#17333b', '#224a4e', '#b4cbd8'], ['#17333b', '#224a4e', '#2f5f5c', '#d6e6ee'], ['#1d4044', '#2a5653', '#3b716a', '#f4fafc']];
  const peindreSapin = (T3) => (c) => {
    const d = X.des(9);
    T3.forEach((r, k) => { for (let x = 0; x < PAN; x++) { const neige = 13 + k * 4 + Math.sin(x * 0.9 + k) * 2.4 + d() * 3, bas = 27 - (x % 5 === 0 ? 5 : x % 5 === 1 || x % 5 === 4 ? 2.5 : 0) - d() * 1.5; for (let y = 0; y < bas; y++) { c.fillStyle = y < neige ? (d() < 0.12 ? r[2] : r[3]) : y > bas - 5 ? r[0] : r[(x + Math.floor(y / 2)) % 4 === 0 ? 2 : 1]; c.fillRect(k * PAN + x, y, 1, 1); } } });
    for (let y = 0; y < 34; y++) for (let x = 0; x < 15; x++) { c.fillStyle = ['#2c1f1e', '#3a2a26', '#523c33'][Math.floor((Math.sin(x * 2.1) + 1 + d() * 0.6) * 1.1)] || '#523c33'; c.fillRect(85 + x, y, 1, 1); }
  };
  /** etages : combien de jupes d'aiguilles ; ample : leur largeur ; tons : trois pans de quatre couleurs, la quatrieme est la neige. */
  function sapin(g, { etages = 6, ample = 1, tons = AIGUILLES } = {}) {
    const cle = etages === 6 && ample === 1 ? '' : `-${etages}-${ample}-`, image = 'sapin' + (tons === AIGUILLES ? '' : tons.flat().join(''));
    return dresser('sapin' + cle + g, () => {
      const f = figure(SAPIN.l, SAPIN.h), d = X.des(g * 7 + 9), N = 12; tige(f, [[0, -0.05, 0], [0, 0.5, 0], [0, 1.1, 0]], [0.13, 0.1, 0.06], FUT, 6);
      for (let e = etages - 1; e >= 0; e--) {
        const y = (16 + 15 * (etages - e)) / PX, h = 0.66, r = (10 + 5.2 * e) * ample / PX, tour = d() * 6, pointe = vec((d() - 0.5) * 0.04, y, 0), bord = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * 6.283 + tour, l = r * (i % 2 ? 0.8 : 1.04); return vec(Math.cos(a) * l, y - h + (i % 2 ? 0.07 : 0), Math.sin(a) * l); });
        for (let i = 0; i < N; i++) { const m = bord[i].clone().add(bord[i + 1]).multiplyScalar(0.5).setY(0).normalize(), k = borner(Math.round((m.dot(SOLEIL) + 0.75) * 1.4), 0, 2), nor = m.clone().multiplyScalar(0.55).add(vec(0, 0.8, 0.3)).normalize(), x0 = k * PAN + 1, l = Math.min(PAN - 2, bord[i].distanceTo(bord[i + 1]) * PX), u = x0 + (PAN - 2 - l) * d(); f.tri(f.point(pointe, nor, u + l / 2, 0.5), f.point(bord[i + 1], nor, u + l, 27.5), f.point(bord[i], nor, u, 27.5)); }
      }
      return f.finir();
    }, image, SAPIN, () => peindreSapin(tons));
  }

  // --- cactus --------------------------------------------------------------------------------------------
  const CACTUS = { l: 48, h: 48 }, COTE = { x: 1, y: 1, l: 30, h: 44 }, FLEUR = { x: 35, y: 2 };
  function peindreCactus(c) { for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++) { const n = x % 6; c.fillStyle = n === 0 ? '#244c38' : n < 3 ? '#3a6e49' : n < 5 ? '#4d8553' : '#83b466'; c.fillRect(x, y, 1, 1); if (n === 5 && y % 5 === 2) { c.fillStyle = '#e9efc4'; c.fillRect(x, y, 1, 1); } } for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { c.fillStyle = x + y < 10 ? '#f7b3bd' : '#e07a90'; c.fillRect(34 + x, y, 1, 1); } }
  function cactus(g) {
    return dresser('cactus' + g % 4, () => {
      const f = figure(CACTUS.l, CACTUS.h), d = X.des(g * 5 + 2), s = d() < 0.5 ? 1 : -1, h = 1.5 + d() * 0.25, y1 = 0.6 + d() * 0.2, y2 = 0.78 + d() * 0.2; tige(f, [[0, -0.05, 0], [0, h * 0.5, 0], [0, h - 0.1, 0], [0, h - 0.02, 0], [0, h + 0.03, 0]], [0.16, 0.17, 0.15, 0.1, 0.01], COTE, 9);
      [[-s, y1, 0.58, 0.05], [s, y2, 0.5, -0.04]].forEach(([c, y, l, z]) => tige(f, [[c * 0.08, y, z], [c * 0.3, y + 0.02, z], [c * 0.4, y + 0.13, z], [c * 0.42, y + l - 0.08, z], [c * 0.42, y + l, z]], [0.09, 0.1, 0.1, 0.09, 0.01], COTE, 7));
      [[0, h + 0.05, 0.02], [s * 0.42, y2 + 0.53, -0.04]].forEach(([x, y, z]) => { for (let k = 0; k < 5; k++) { const a = k * 1.257, b = a + 1.1, n = vec(0, 0.9, 0.4); f.tri(f.point(vec(x, y - 0.03, z), n, FLEUR.x + 5, FLEUR.y + 9), f.point(vec(x + Math.cos(b) * 0.1, y + 0.05, z + Math.sin(b) * 0.1), n, FLEUR.x + 8, FLEUR.y), f.point(vec(x + Math.cos(a) * 0.1, y + 0.05, z + Math.sin(a) * 0.1), n, FLEUR.x, FLEUR.y)); } });
      return f.finir();
    }, 'cactus', CACTUS, () => peindreCactus);
  }

  /** De quoi batir d'autres especes : js/hd/arbres3d.js. */
  const ATELIER = { PX, vec, feuillu, dresser, figure, tige, touffe, masse, couvrir, secouer, palme, bouquet, bille, GRAPPE, BOIS, PALME, TRONC, COCO, LP, HP, TUILE };
  return { VERTS, ATELIER, arbre, buisson, couronne, cime, palmes, cypres, penche, vigne, palmier, sapin, cactus };
})(THREE, TEXTURES);
