// Les navires, modelises : une coque de planches courbes, un greement, une figure de proue. Un seul modele sert a la carte, et aux photos du chantier et des scenes (assets/navires).
// x va de la poupe a la proue, y monte, l'eau passe a s.eau. La recette de chaque navire est dans flotte_recettes.js.
var FLOTTE3D = (function (T, X, K, B, PAVILLONS, fondre) {
  'use strict';

  const { bloc, couleur, lueur, geo, materiau } = K, groupe = (...l) => (l.length ? K.groupe(...l) : new T.Group()), { maille } = B, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, borne = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, p) => a + (b - a) * p;
  const BOIS = [['#6e3f22', '#94592f', '#a96a39', '#b87a45'], ['#653a20', '#8a512b', '#9c6034', '#ad703f'], ['#5c341d', '#7d4927', '#90582f', '#a06538']], CLAIR = ['#a87440', '#d09a58', '#e0b070', '#ecc588'];

  // --- matieres ------------------------------------------------------------------------------
  const peinte = (cle, l, h, dessin, plus = {}) => materiau('fl' + cle, () => new T.MeshLambertMaterial({ map: X.texture('fl' + cle, () => X.sprite(l, h, dessin)), side: T.DoubleSide, ...plus }));
  /** Du bois en long : des fils, et trois joints. */
  const planche = (tons, l = 150, h = 9) => peinte(`planche${tons.join('')}${l},${h}`, l, h, (c) => {
    const d = X.des(l + h + parseInt(tons[1].slice(1), 16) % 997); c.fillStyle = tons[1]; c.fillRect(0, 0, l, h); for (let k = 0; k < l * h / 19; k++) { c.fillStyle = tons[Math.floor(d() * tons.length)]; c.fillRect(Math.floor(d() * l), Math.floor(d() * h), 4 + Math.floor(d() * 22), 1); }
    c.fillStyle = tons[0]; [0.27, 0.61, 0.86].forEach((x) => c.fillRect(Math.floor((x + d() * 0.06) * l), 0, 1, h));
  });
  /** Un mur de planches debout, avec ses fenetres : [[place, largeur], ...] de 0 a 1. */
  const mur = (tons, l, h, vitres = [], cadre = '#6e4a2a') => peinte(`mur${tons.join('')}${l},${h}${vitres}${cadre}`, l, h, (c) => {
    const d = X.des(l * 3 + h); for (let x = 0; x < l; x++) for (let y = 0; y < h; y++) { c.fillStyle = tons[x % 7 === 0 ? 0 : y < 2 ? 3 : d() < 0.12 ? 1 : 2]; c.fillRect(x, y, 1, 1); }
    vitres.forEach(([u, e]) => { const vx = Math.round(u * l - e / 2), vy = Math.round(h * 0.26), vh = Math.round(h * 0.42); c.fillStyle = cadre; c.fillRect(vx - 1, vy - 1, e + 2, vh + 2); c.fillStyle = '#ffd98a'; c.fillRect(vx, vy, e, vh); c.fillStyle = '#fff2c4'; c.fillRect(vx, vy, e, Math.ceil(vh / 3)); c.fillStyle = cadre; c.fillRect(vx + (e >> 1), vy, 1, vh); c.fillRect(vx, vy + (vh >> 1), e, 1); });
  });
  /** Une toile a voile. s : { tons: [couture, ombre, toile, clair], raies, signe }. L'ourlet est a la couleur de l'equipage. */
  function toileDe(l, h, { tons = ['#b59f74', '#e6d8b6', '#efe3c6', '#f6edd6'], raies = null, signe = null, haut = 0.5, noir, blanc }, livree) {
    return peinte(`toile${l},${h}${tons.join('')}${raies || ''}${signe || ''}${haut}${signe ? livree.teinte + livree.embleme : ''}${noir || ''}`, l, h, (c) => {
      const d = X.des(l + h * 3); c.fillStyle = tons[2]; c.fillRect(0, 0, l, h); if (raies) for (let x = 0; x < l; x += 22) { c.fillStyle = raies; c.fillRect(x, 0, 11, h); }
      for (let k = 0; k < l * h / 34; k++) { c.fillStyle = [tons[1], tons[3]][k % 2]; c.globalAlpha = raies ? 0.35 : 1; c.fillRect(Math.floor(d() * l), Math.floor(d() * h), 2 + Math.floor(d() * 7), 1); } c.globalAlpha = 1;
      for (let x = 0; x <= l; x += 22) { c.fillStyle = tons[0]; c.globalAlpha = 0.55; c.fillRect(x, 0, 1, h); } c.globalAlpha = 1; c.fillStyle = tons[0]; c.fillRect(0, 0, l, 3); c.fillRect(0, 0, 2, h); c.fillRect(l - 2, 0, 2, h);
      if (typeof signe === 'function') signe(c, l, h); else if (signe) PAVILLONS.signer(c, livree.embleme, l / 2, h * haut, h * 0.56, livree.teinte, noir, blanc);
    });
  }
  const deLivree = (teinte) => { const m = materiau('fl-livree' + teinte, () => new T.MeshLambertMaterial({ color: teinte, side: T.DoubleSide })); m.userData.livree = true; return m; };

  // --- formes --------------------------------------------------------------------------------
  /** Une peau tendue sur f(u, v), u et v de 0 a 1. */
  const nappe = (cle, n, m, f, matiere) => maille('fl' + cle, () => {
    const p = [], uv = [], id = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const q = f(i / n, k / m); p.push(q.x, q.y, q.z); uv.push(i / n, k / m); } for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + m + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
  }, matiere);
  /** Un tube autour de la courbe c(u) ; r : son rayon, ou une fonction de u. */
  const pente = (c, u) => c(Math.min(1, u + 0.01)).clone().sub(c(Math.max(0, u - 0.01))).normalize(), REPERES = [V(0, 1, 0), V(1, 0, 0), V(0, 0, 1)];
  /** L'axe que la ligne ne longe jamais : un seul repere d'un bout a l'autre, sinon le tube se pince la ou il devient vertical. */
  const travers = (c) => { const l = [0, 0.12, 0.25, 0.37, 0.5, 0.63, 0.75, 0.88, 1].map((u) => pente(c, u)), pire = (h) => Math.max(...l.map((d) => Math.abs(d.dot(h)))); return REPERES.reduce((a, b) => (pire(b) < pire(a) - 0.05 ? b : a)); };
  const tube = (cle, c, r, m, n = 40) => { let axe = null; return nappe('tube' + cle, n, 7, (u, v) => { const d = pente(c, u), h = axe || (axe = travers(c)), n1 = V(0, 0, 0).crossVectors(d, h).normalize(), n2 = V(0, 0, 0).crossVectors(d, n1), w = v * PI * 2, e = typeof r === 'function' ? r(u) : r; return c(u).clone().addScaledVector(n1, Math.cos(w) * e).addScaledVector(n2, Math.sin(w) * e); }, m); };
  const tendre = (cle, a, b, m = couleur('#8c7650'), r = 0.013) => tube(`c${cle}${a.map((v) => v.toFixed(2))}${b.map((v) => v.toFixed(2))}`, (u) => V(mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)), r, m, 2);
  /** Suit une ligne brisee, arrondie (Catmull-Rom). */
  const suivre = (pts) => { const l = pts.map((p) => V(...p)), n = l.length - 1; return (u) => { const x = borne(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, [a, b, c, d] = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(n, i + 2)]], f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return V(f('x'), f('y'), f('z')); }; };
  const debout = (o, x, y, z, [rx, ry, rz] = [0, 0, 0]) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };

  // --- la coque ------------------------------------------------------------------------------
  /** Les courbes de la coque. s : { l, w, h, avant, arriere, poupe, nez, rentre, elan, quille }. u : 0 a la poupe, 1 a la proue ; v : 0 a la quille, 1 a la lisse. */
  function galbe(s) {
    const { l, w, h, avant = 0.5, arriere = 0.2, poupe = 0.66, nez = 0.6, rentre = 0.1, elan = 0.34, quille = 0.5 } = s;
    const large = (u) => w * (u < 0.42 ? poupe + (1 - poupe) * Math.sin(PI / 2 * u / 0.42) : Math.pow(Math.max(0, Math.cos(PI / 2 * (u - 0.42) / 0.58)), nez)), lisse = (u) => h + (u < 0.42 ? arriere * Math.pow(1 - u / 0.42, 2) : avant * Math.pow((u - 0.42) / 0.58, 2.1)), fond = (u) => 0.02 + quille * Math.pow(Math.max(0, (u - 0.72) / 0.28), 2.4);
    const flanc = (u, v) => large(u) * (v < 0.6 ? Math.pow(Math.max(v, 0.001) / 0.6, 0.4) : 1 - rentre * Math.pow((v - 0.6) / 0.4, 2));
    const point = (u, v, cote, dehors = 0) => V(-l / 2 + l * u + (u > 0.6 ? elan * v * (u - 0.6) / 0.4 : -0.12 * v * (0.6 - u) / 0.6), fond(u) + (lisse(u) - fond(u)) * v, cote * (flanc(u, v) + dehors)); return { large, lisse, point };
  }
  function coque(cle, s, g) {
    const q = groupe(), N = s.virures || 8, tons = s.bois || BOIS, bandes = s.bandes || {}, clair = planche(s.lisse || CLAIR, 80, 8), pont = s.pont || 0.84;
    [-1, 1].forEach((cote) => { for (let i = 0; i < N; i++) q.add(nappe(`${cle}v${cote}${i}`, 34, 1, (u, v) => g.point(u, (i + v) / N, cote, 0.045 * (1 - v)), planche(bandes[i] || tons[(i + (cote > 0 ? 0 : 1)) % tons.length]))); const bord = (u) => { const p = g.point(u, 1, cote, 0.02); p.y += 0.02; return p; }; q.add(tube(`${cle}lisse${cote}`, bord, 0.05, clair, 50)); if (s.ceinture) q.add(tube(`${cle}ceinture${cote}`, (u) => g.point(u, s.ceinture[0], cote, 0.05), 0.045, planche(s.ceinture[1], 80, 8), 50)); });
    q.add(nappe(cle + 'pont', 24, 2, (u, v) => { const p = g.point(0.01 + u * 0.97, pont, 1); return V(p.x, p.y, p.z * (v * 2 - 1)); }, planche(s.plancher || BOIS[1], 90, 14)), nappe(cle + 'tableau', 1, 6, (u, v) => { const p = g.point(0, v, 1); return V(p.x, p.y, p.z * (u * 2 - 1)); }, planche(tons[0], 40, 30)));
    q.add(tube(cle + 'etrave', (u) => { const p = g.point(1, Math.min(1, u * 1.1), 1); return V(p.x + 0.03, p.y + Math.max(0, u * 1.1 - 1), 0); }, 0.07, clair, 20)); return q;
  }
  /** Des mantelets de sabord et leurs canons, le long des deux flancs. */
  function sabords(g, places, v, { cadre, tube: tubeC = '#2c2a34', volet = null, r = 0.075 }) {
    const q = groupe(); [-1, 1].forEach((cote) => places.forEach((u) => { const p = g.point(u, v, cote, 0.05), t = debout(maille(`canonfl${r}`, () => { const c = new T.CylinderGeometry(r * 0.72, r, 0.34, 9); c.rotateX(PI / 2); return c; }, couleur(tubeC)), p.x, p.y, p.z + cote * 0.1), bouche = debout(maille(`bouchefl${r}`, () => { const c = new T.CylinderGeometry(r * 0.95, r * 0.95, 0.06, 9); c.rotateX(PI / 2); return c; }, couleur('#4a4854')), p.x, p.y, p.z + cote * 0.26); q.add(bloc(r * 4.2, r * 4, 0.05, couleur(cadre), p.x, p.y - r * 2, p.z), bloc(r * 3.2, r * 3, 0.06, couleur('#17121a'), p.x, p.y - r * 1.5, p.z + cote * 0.01), t, bouche); if (volet) q.add(debout(bloc(r * 4.2, 0.03, r * 3.2, couleur(volet)), p.x, p.y + r * 2.1, p.z + cote * r * 1.6, [cote * 0.35, 0, 0])); })); return q;
  }
  /** Un chateau pose sur le pont, qui suit la coque de u = de a u = a. { de, a, base, h, tons, vitres, toit, garde, retrait } */
  function chateau(cle, s, g, { de, a, base = 0.9, h, tons, vitres = [], toit, garde = null, retrait = 0.06, cadre }) {
    const y0 = Math.min(g.point(de, base, 1).y, g.point(a, base, 1).y), y1 = y0 + h, bord = (u, cote, plus = 0) => { const k = mix(de, a, u), p = g.point(k, 1, cote); return V(p.x, 0, cote * Math.max(0.05, Math.abs(p.z) - retrait + plus)); }, l = Math.round((a - de) * s.l * 40), H = Math.round(h * 40), q = groupe(), m = mur(tons, l, H, vitres, cadre), nu = mur(tons, 40, H, [[0.5, 9]], cadre);
    [-1, 1].forEach((cote) => q.add(nappe(`${cle}mur${cote}`, 10, 1, (u, v) => { const p = bord(u, cote); p.y = mix(y0 - 0.12, y1, v); return p; }, m)));
    [0, 1].forEach((u) => q.add(nappe(`${cle}face${u}`, 1, 1, (z, v) => { const p = bord(u, 1); return V(p.x, mix(y0 - 0.12, y1, v), p.z * (z * 2 - 1)); }, nu)));
    q.add(nappe(cle + 'toit', 10, 2, (u, v) => { const p = bord(mix(-0.02, 1.03, u), 1, 0.07); return V(p.x, y1 + 0.03, p.z * (v * 2 - 1)); }, planche(toit, 70, 12)));
    [-1, 1].forEach((cote) => q.add(tube(`${cle}corniche${cote}`, (u) => { const p = bord(u, cote, 0.07); p.y = y1 + 0.02; return p; }, 0.045, planche(toit, 60, 8), 14)));
    if (garde) { const haut = y1 + 0.32; [-1, 1].forEach((cote) => { q.add(tube(`${cle}garde${cote}`, (u) => { const p = bord(u, cote, 0.05); p.y = haut; return p; }, 0.03, couleur(garde), 14)); for (let k = 0; k <= 6; k++) { const p = bord(k / 6, cote, 0.05); q.add(bloc(0.045, 0.3, 0.045, couleur(garde), p.x, y1 + 0.03, p.z)); } }); const p = bord(1, 1, 0.05); q.add(bloc(0.05, 0.05, p.z * 2, couleur(garde), p.x, haut - 0.03, 0)); }
    q.userData.haut = y1; return q;
  }

  // --- le greement ---------------------------------------------------------------------------
  /** Une voile gonflee. bas et haut : [demi-largeur, hauteur]. */
  function voile(cle, x, z, [lb, yb], [lh, yh], matiere, ourlet, ventre = 0.4) {
    const f = (u, v) => { const l = mix(lb, lh, v), b = Math.pow(Math.sin(PI * u), 0.8) * Math.pow(Math.sin(PI * Math.min(1, v * 0.92 + 0.03)), 0.8); return V(x + (u * 2 - 1) * l + b * 0.06, mix(yb, yh, v), z + b * ventre); };
    return groupe(nappe(cle + 'toile', 18, 12, (u, v) => f(u, mix(0.075, 1, v)), matiere), nappe(cle + 'ourlet', 18, 1, (u, v) => f(u, v * 0.08), ourlet));
  }
  /** Un mat, ses vergues et ses voiles. m : { x, z, y, h, r, voiles: [{ y, h, l, l2, ...toile }], nid, ton } */
  function mat(cle, m, livree, tour) {
    const { x, z = -0.1, y, h, r = 0.075, voiles = [], nid = null, ton = BOIS[0], ventre = 0.42 } = m, bois = planche(ton, 12, 60), q = groupe(), v = groupe(); q.add(debout(maille(`mat${r}`, () => { const c = new T.CylinderGeometry(r * 0.62, r, 1, 10); c.translate(0, 0.5, 0); return c; }, bois), x, y, z)); q.children[0].scale.y = h;
    voiles.forEach((s, k) => {
      const lb = s.l / 2, lh = (s.l2 || s.l * 0.86) / 2, PIX = 38, toile = toileDe(Math.round(s.l * PIX), Math.round(s.h * PIX), s, livree), vergue = (l, yv) => debout(maille(`vergue${l.toFixed(2)}`, () => { const c = new T.CylinderGeometry(0.036, 0.036, l * 2 + 0.24, 8); c.rotateZ(PI / 2); return c; }, bois), x, yv, z + 0.1);
      v.add(voile(`${cle}${k}`, x, z + 0.14, [lb, y + s.y], [lh, y + s.y + s.h], toile, deLivree(livree.teinte), s.ventre || ventre * Math.min(1, s.h / 1.5)), vergue(lh, y + s.y + s.h + 0.02)); if (!k) v.add(vergue(lb, y + s.y - 0.01));
    });
    if (nid) q.add(debout(maille(`nid${nid}`, () => { const c = new T.CylinderGeometry(nid, nid * 0.74, nid * 1.1, 11); c.translate(0, nid * 0.55, 0); return c; }, planche(BOIS[0], 40, 14)), x, y + h * 0.9, z), debout(maille(`nidb${nid}`, () => new T.CylinderGeometry(nid * 1.08, nid * 1.08, 0.05, 11), planche(CLAIR, 40, 6)), x, y + h * 0.9 + nid * 1.1, z));
    tour.push(v); return q;
  }
  /** Les cordages : du haut du mat aux deux bords, en echelle. */
  function haubans(cle, g, x, haut, z, us, m = couleur('#3f3028')) { const q = groupe(); [-1, 1].forEach((cote) => { const pieds = us.map((u) => { const p = g.point(u, 1, cote, 0.04); return [p.x, p.y + 0.03, p.z]; }); pieds.forEach((p, i) => q.add(tendre(cle + cote + i, [x, haut, z], p, m))); for (let k = 1; k <= 5; k++) { const e = k / 6, a = pieds[0].map((v, i) => mix([x, haut, z][i], v, e)), b = pieds[pieds.length - 1].map((v, i) => mix([x, haut, z][i], v, e)); q.add(tendre(`${cle}e${cote}${k}`, a, b, m, 0.009)); } }); return q; }
  /** Le pavillon, a la couleur de l'equipage, au bout du mat. */
  function flamme(x, y, z, teinte, l = 0.74, h = 0.44) { const q = groupe(), f = nappe(`pavillon${l},${h}`, 12, 2, (u, v) => V(u * l, (v - 0.5) * h - 0.09 * u + 0.05 * Math.sin(u * 5.5), 0.1 * Math.sin(u * 5.6)), deLivree(teinte)); q.add(f); q.position.set(x, y, z); return q; }
  const lanterne = (x, y, z, k = 1, cage = '#3a2a26') => debout(groupe(bloc(0.05 * k, 0.3 * k, 0.05 * k, couleur(cage)), bloc(0.2 * k, 0.04 * k, 0.2 * k, couleur(cage), 0, 0.28 * k), bloc(0.14 * k, 0.2 * k, 0.14 * k, lueur('#ffd878', 1.25), 0, 0.32 * k), bloc(0.2 * k, 0.05 * k, 0.2 * k, couleur(cage), 0, 0.52 * k)), x, y, z);

  // --- le navire entier ----------------------------------------------------------------------
  const RECETTES = {}, NEUTRE = { teinte: '#1d1a24', embleme: 'aucun' };
  /** Ajoute un navire : faire({ livree, tour, outils }) rend un groupe ; tour recoit les voiles, qui restent tournees vers nous. */
  const ajouter = (cle, s) => { RECETTES[cle] = s; };
  /** Le navire, en pieces detachees : { corps, voiles: [groupes], pavillon, s }. */
  function monter(cle, livree = NEUTRE) {
    const s = RECETTES[cle]; if (!s) throw new Error('Navire sans modele : ' + cle);
    const tour = [], g = s.coque ? galbe(s.coque) : null, corps = groupe(...(s.coque ? [coque(cle, s.coque, g)] : [])); (s.mats || []).forEach((m, i) => { corps.add(mat(`${cle}m${i}`, m, livree, tour)); if (g && m.haubans) corps.add(haubans(`${cle}h${i}`, g, m.x, m.y + m.h * 0.86, m.z || -0.1, m.haubans)); });
    if (s.garnir) s.garnir({ g, corps, cle, livree, tour }); const [px, py, pz = -0.1] = s.pavillon, pavillon = flamme(px, py, pz, livree.teinte, ...(s.drapeau || [])); return { corps, voiles: tour, pavillon, s };
  }

  /** Le navire en miniature, pour la carte : une figure par matiere. Les formes sont gardees d'une fois sur l'autre, rien n'est a rendre. */
  const cousus = new Map();
  function coudre(cle, faire) { if (!cousus.has(cle)) cousus.set(cle, fondre(faire()).children.map((m) => [m.geometry, m.material])); return groupe(...cousus.get(cle).map(([ge, ma]) => { const m = new T.Mesh(ge, ma); m.castShadow = m.receiveShadow = true; return m; })); }
  function miniature(cle, livree) {
    const signe = cle + livree.teinte + livree.embleme, s = RECETTES[cle]; let pieces = null; const lire = () => (pieces = pieces || monter(cle, livree)); const corps = groupe(coudre(signe, () => { const { corps: c } = lire(); return c; }));
    const vergues = (s.pivots || (s.mats || []).filter((m) => (m.voiles || []).length).map((m) => [m.x, m.z || -0.1])).map(([x, z], i) => { const v = groupe(coudre(`${signe}v${i}`, () => { const q = groupe(lire().voiles[i]); q.children[0].position.set(-x, 0, -z); return q; })); v.position.set(x, 0, z); return v; });
    const pavillon = flamme(...s.pavillon.concat(-0.1).slice(0, 3), livree.teinte, ...(s.drapeau || [])); corps.add(...vergues, pavillon); corps.position.y = -(s.coque ? s.coque.eau : s.eau); return { corps, vergues, flamme: pavillon, l: s.long };
  }

  return { V, BOIS, CLAIR, RECETTES, NEUTRE, ajouter, monter, miniature, galbe, chateau, sabords, haubans, lanterne, planche, mur, peinte, nappe, tube, tendre, suivre, debout, deLivree, mix, borne };
})(THREE, TEXTURES, KIT, BATI, PAVILLONS, ZONE3D.fondre);
