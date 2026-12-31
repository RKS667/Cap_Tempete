// Le village des naufrages (modeles originaux) : maisons coiffees de coques retournees, hublots, grandes ancres, ponton et marche.
// Chaque modele a son pied en (0, 0, 0), au centre de la place qu'il occupe, et regarde vers +z.
var BATI = (function (T, X, K) {
  'use strict';

  const { bloc, groupe, couleur, lueur, panneau, bois, boisSombre } = K, PX = 32; // PX : pixels de facade par case

  // --- briques -----------------------------------------------------------------------
  const maille = (cle, faire, m) => { const q = new T.Mesh(K.geo(cle, faire), m); q.castShadow = q.receiveShadow = true; return q; };
  /** Met une piece a sa place. ry : son tour, si on le donne ; sinon elle garde celui qu'elle a. */
  const poser = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; return o; };
  /** Combien de facettes pour un rond de rayon r : plus il est grand, plus on les verrait. */
  const facettes = (r) => (r > 3 ? 48 : r > 1.6 ? 34 : r > 0.8 ? 22 : r > 0.3 ? 14 : 9);
  const rond = (r1, r2, h, m, x = 0, y = 0, z = 0, n = Math.max(10, facettes(Math.max(r1, r2)))) => poser(maille(`cy${r1},${r2},${h},${n}`, () => { const c = new T.CylinderGeometry(r1, r2, h, n); c.translate(0, h / 2, 0); return c; }, m), x, y, z);
  const RONDE = 0.09; // en cases : une lumiere plus petite n'est qu'un point
  const boule = (r, m, x = 0, y = 0, z = 0) => poser(maille('bo' + r, () => new T.SphereGeometry(r, facettes(r), Math.round(facettes(r) * 0.72)), r >= RONDE && m && m.userData.lueur ? K.globe(...m.userData.lueur) : m), x, y, z);
  /** Tube le long de points [x, y, z] ; r : rayon, ou un rayon par point. La courbe ne doit pas filer droit vers z. */
  function boyau(points, r, cotes = 6) {
    const pos = [], nor = [], uv = [], idx = [], n = points.length, z = new T.Vector3(0, 0, 1);
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], t = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = z.clone().cross(t).normalize(), w = t.clone().cross(u), ray = Array.isArray(r) ? r[i] : r;
      for (let k = 0; k <= cotes; k++) { const q = k / cotes * 2 * Math.PI, d = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w, Math.sin(q)); pos.push(p[0] + d.x * ray, p[1] + d.y * ray, p[2] + d.z * ray); nor.push(d.x, d.y, d.z); uv.push(i * 0.3, k / cotes); }
    });
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < cotes; k++) { const a = i * (cotes + 1) + k, b = a + cotes + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    return enveloppe(pos, nor, uv, idx);
  }
  function enveloppe(pos, nor, uv, idx) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); if (!nor) g.computeVertexNormals(); return g; }
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]; });

  // --- matieres ------------------------------------------------------------------------
  const CLAIRE = ['#6f675f', '#958a7b', '#b8ab95', '#d6c9ae'], pierre = () => K.matiere('pierreclaire', () => X.MOTIFS.roche(CLAIRE, 27), K.parer('moellon', CLAIRE)), fer = () => couleur('#3a3640'), laiton = () => couleur('#c98f3a'), corde = () => couleur('#b79a63');
  const rouille = () => K.matiere('rouille', () => X.MOTIFS.roche(['#46281f', '#6b3c2a', '#8e5538', '#b57a4e'], 9)), toile = (c) => couleur(c);
  const COQUES = [['#6e2a26', '#96392d', '#c8553d', '#e58460'], ['#1f3f58', '#2c5f7c', '#418aa6', '#72b6c8'], ['#4b5a2b', '#6c7c37', '#97a64d', '#c0cb74'], ['#451c30', '#69283f', '#96404f', '#c06a64']], LISTONS = ['#8a7350', '#b99c6c', '#e2cb98', '#f6e9c4'];
  const CREPIS = [['#b08a63', '#cda97c', '#e6c99b', '#f5e3bd'], ['#93a2a6', '#b1bfbf', '#cfd9d4', '#e9efe6'], ['#b59a72', '#d0b88c', '#e8d5ab', '#f6eacb'], ['#a5806a', '#c39d80', '#dfbe9c', '#f1dabb']];

  // --- toit : une coque retournee ---------------------------------------------------------
  const RANGS_COQUE = 10;
  function toileCoque(k) { const t = X.creerToile(PX, 16 * RANGS_COQUE), c = t.getContext('2d'); for (let i = 0; i < RANGS_COQUE; i++) c.drawImage(X.bordage(i === 1 || i === RANGS_COQUE - 2 ? LISTONS : COQUES[k], 11 + i), 0, i * 16); return t; }
  /** Demi-coque posee sur les murs : l, p : place au sol ; h : hauteur de la quille. Les deux bouts s'affinent en proue. */
  function formeCoque(l, p, h) {
    const nu = 18, nv = 12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu * 2 - 1, q = j / nv * Math.PI, w = p / 2 * (1 - 0.5 * Math.abs(u) ** 3.4), haut = h * (1 - 0.62 * Math.abs(u) ** 5); pos.push(u * l / 2, Math.sin(q) ** 0.8 * haut, Math.cos(q) * w); uv.push(u * l / 2, j / nv); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return enveloppe(pos, null, uv, idx);
  }
  function coque(l, p, h, k) {
    const q = maille(`coque${l},${p},${h}`, () => formeCoque(l, p, h), K.materiau('coque' + k, () => new T.MeshLambertMaterial({ map: X.texture('coque' + k, () => toileCoque(k)), side: T.DoubleSide }))), quille = bloc(l * 0.84, 0.13, 0.13, boisSombre(), 0, h - 0.05), safran = bloc(0.42, 0.34, 0.07, boisSombre(), l * 0.36, h - 0.04);
    return groupe(q, quille, safran);
  }

  // --- le jour et la nuit : une vitre allumee, ou le ciel dedans -------------------------------------------
  const GRAND_JOUR = 0.38, PLEIN_SOLEIL = { force: 3.2, haut: 28 }; // clarte du haut du ciel a partir de laquelle on eteint ; et, quand on connait l'heure du lieu, la force du soleil et sa hauteur au-dessus de l'horizon
  /** Fait-il grand jour dans ce lieu ? a : son ambiance. */
  const grandJour = (a) => { const astre = a.horizon && a.horizon.astre, [r, v, b] = X.rvb(a.voute[0]); if (a.dedans || a.ferme) return false; if (astre) return !astre.lune && a.soleil[1] >= PLEIN_SOLEIL.force && astre.y >= PLEIN_SOLEIL.haut; return (0.2126 * r + 0.7152 * v + 0.0722 * b) / 255 > GRAND_JOUR; };
  const VITRES = { allumee: ['#ffcf7c', '#fff0c4', '#7a5028'], eteinte: ['#86b0c0', '#dff0f4', '#5c4636'] }; // le verre, son reflet, ses barreaux
  let allumees = true;
  /** A dire avant de batir des maisons : leurs fenetres sont-elles allumees ? */
  const eclairer = (oui) => { allumees = oui; };
  const vitre = () => (allumees ? VITRES.allumee : VITRES.eteinte);
  /** La matiere d'une facade : la nuit, ses fenetres brillent. image(lueur) : la peinture, ou seulement ce qui brille. */
  const matiereFacade = (cle, image) => { const nom = cle + (allumees ? '' : 'jour'); return K.materiau(nom, () => new T.MeshLambertMaterial({ map: X.texture(nom, () => image(false)), ...(allumees ? { emissiveMap: X.texture(nom + 'L', () => image(true)), emissive: '#ffb35a', emissiveIntensity: 0.9 } : {}) })); };

  // --- murs -------------------------------------------------------------------------------
  function hublot(c, x, y, r, lueurSeule) { const disque = (rr, t) => { c.fillStyle = t; for (let yy = -rr; yy <= rr; yy++) { const w = Math.round(Math.sqrt(rr * rr - yy * yy)); c.fillRect(x - w, y + yy, w * 2, 1); } }; if (!lueurSeule) { disque(r + 3, '#6b4a22'); disque(r + 2, '#c98f3a'); } disque(r, lueurSeule ? '#ffc766' : vitre()[0]); if (!lueurSeule) { c.fillStyle = vitre()[1]; c.fillRect(x - r + 3, y - r + 3, 3, 4); c.fillStyle = '#8a5f2a'; c.fillRect(x - 1, y - r, 2, r * 2); c.fillRect(x - r, y - 1, r * 2, 2); } }
  function porteEn(c, x, bas, clair) { c.fillStyle = '#3a2620'; c.beginPath(); c.arc(x, bas - 32, 13, Math.PI, 0); c.lineTo(x + 13, bas); c.lineTo(x - 13, bas); c.fill(); c.fillStyle = clair; c.beginPath(); c.arc(x, bas - 32, 10, Math.PI, 0); c.lineTo(x + 10, bas); c.lineTo(x - 10, bas); c.fill(); c.fillStyle = 'rgba(40,20,18,.45)'; [-5, 0, 5].forEach((d) => c.fillRect(x + d, bas - 41, 1, 41)); c.fillStyle = '#e0b050'; c.fillRect(x + 5, bas - 20, 3, 3); c.fillStyle = vitre()[0]; c.fillRect(x - 4, bas - 36, 8, 6); }
  /** Facade peinte : crepi, soubassement de pierre, poutres, hublots de part et d'autre de la porte. seulLueur : ce qui brille la nuit. */
  function facade({ l, h, k, porte, teintePorte = '#8a5a34' }, seulLueur) {
    const L = Math.round(l * PX), H = Math.round(h * PX), b = X.bruit(k + 60, 7), t = X.peindre(L, H, CREPIS[k], (u, v) => 0.62 + (b(u * l / 3 % 1, v) - 0.5) * 0.55 - v * 0.24), c = t.getContext('2d'); if (seulLueur) { c.fillStyle = '#000'; c.fillRect(0, 0, L, H); }
    const poutre = (x, y, w, hh) => { if (seulLueur) return; c.fillStyle = '#3f2a24'; c.fillRect(x, y, w, hh); c.fillStyle = '#6d4c3a'; c.fillRect(x, y, w > hh ? w : 1, w > hh ? 1 : hh); }; poutre(0, 0, L, 5); poutre(0, 0, 4, H); poutre(L - 4, 0, 4, H);
    if (!seulLueur) { c.drawImage(X.MOTIFS.roche(['#4d4640', '#6f675f', '#958a7b', '#b8ab95'], 27), 0, 0, 32, 9, 0, H - 9, 32, 9); for (let x = 32; x < L; x += 32) c.drawImage(t, 0, H - 9, 32, 9, x, H - 9, 32, 9); }
    const px = porte === undefined ? -99 : Math.round((porte + 0.5) * PX - 1.6), n = Math.round(l); for (let i = 0; i < n; i++) { const x = Math.round((i + 0.5) * PX - 1.6); if (Math.abs(x - px) < 20 || x < 14 || x > L - 14) continue; hublot(c, x, Math.round(H * 0.46), 8, seulLueur); }
    if (porte !== undefined && !seulLueur) { porteEn(c, px, H, teintePorte); } return t;
  }
  function murs(o) {
    const cle = [o.l, o.h, o.k, o.porte, o.teintePorte].join('_'), front = matiereFacade('facade' + cle, (lueurSeule) => facade(o, lueurSeule)), cote = K.matiere('crepi' + o.k, () => { const b = X.bruit(o.k + 60, 7); return X.peindre(PX, PX, CREPIS[o.k], (u, v) => 0.5 + (b(u, v) - 0.5) * 0.5); });
    const f = maille(`face${o.l},${o.h}`, () => { const q = new T.PlaneGeometry(o.l, o.h); q.translate(0, o.h / 2, 0); return q; }, front); f.position.z = o.p / 2 + 0.006; f.castShadow = false; return groupe(bloc(o.l, o.h, o.p, cote), f);
  }
  function cheminee(x, y, z) { const conduit = new T.Group(); conduit.userData.fumee = [x, y + 1.25, z]; const b = K.matiere('brique', () => X.flanc(['#3c2a2c', '#5e3f3d', '#7d5750', '#9d7468'], 4, null, true)); return groupe(bloc(0.36, 1.15, 0.36, b, x, y, z), bloc(0.46, 0.1, 0.46, couleur('#5e3f3d'), x, y + 1.1, z), conduit); }
  /** Seuil de pierre, auvent et petite lanterne au-dessus d'une porte. */
  function seuil(x, z, k) { const a = bloc(1.02, 0.07, 0.52, K.matiere('auvent' + k, () => X.bordage(COQUES[k], 5)), x, 1.62, z + 0.2); a.rotation.x = 0.32; return groupe(bloc(0.92, 0.09, 0.34, pierre(), x, 0, z + 0.14), a, bloc(0.06, 0.05, 0.3, fer(), x + 0.62, 1.5, z + 0.12), bloc(0.15, 0.2, 0.15, lueur('#ffc46b', 1.6), x + 0.62, 1.28, z + 0.24)); }
  const bacFleuri = (x, z) => groupe(bloc(0.62, 0.15, 0.2, bois(), x, 0.42, z + 0.1), ...[-0.2, 0, 0.2].map((d, i) => boule(0.09, couleur(['#e8604c', '#f4c04a', '#e88ab0'][i]), x + d, 0.64, z + 0.12)));

  // --- batiments ----------------------------------------------------------------------------
  /** o : { l, p, porte, teinte }. Le pied du modele est au centre de sa place. */
  function maison({ l, p, porte, teinte = 0 }) {
    const L = l - 0.14, P = p - 0.3, h = 1.72, z = P / 2, x = porte - l / 2 + 0.5, toit = coque(l + 0.7, p + 0.75, 1.42, teinte); toit.position.y = h - 0.16; const cote = x > 0 ? -1 : 1;
    const g = groupe(murs({ l: L, h, p: P, k: teinte % 3, porte, teintePorte: ['#4f8a8a', '#d08a3c', '#a8503c'][teinte % 3] }), toit, seuil(x, z, teinte), cheminee(cote * l * 0.24, h + 0.55, -0.35), bacFleuri(x + cote * 1.05, z)); if (teinte === 1) g.add(girouette(-l * 0.26, h + 1.15)); return g;
  }
  const girouette = (x, y) => groupe(bloc(0.05, 0.95, 0.05, fer(), x, y), bloc(0.5, 0.05, 0.05, laiton(), x + 0.05, y + 0.72), rond(0, 0.09, 0.16, laiton(), x, y + 0.95, 0, 5), bloc(0.16, 0.14, 0.03, laiton(), x - 0.2, y + 0.68));
  function taverne({ l, p, porte }) {
    const L = l - 0.1, P = p - 0.3, h = 1.95, z = P / 2, x = porte - l / 2 + 0.5, toit = coque(l + 0.9, p + 0.8, 1.7, 3); toit.position.y = h - 0.18;
    const lucarne = groupe(bloc(0.92, 0.72, 0.6, K.matiere('crepi0', () => X.peindre(PX, PX, CREPIS[0], () => 0.5))), rond(0.24, 0.24, 0.05, laiton(), 0, 0, 0)); const oeil = lucarne.children[1]; oeil.rotation.x = Math.PI / 2; oeil.position.set(0, 0.36, 0.3); const vitre = rond(0.18, 0.18, 0.05, lueur('#ffc766', 1.3)); vitre.rotation.x = Math.PI / 2; vitre.position.set(0, 0.36, 0.33); const casquette = bloc(1.1, 0.08, 0.85, boisSombre(), 0, 0.72, 0.06); lucarne.add(vitre, casquette); lucarne.position.set(-1.05, h + 0.42, 0.95);
    const enseigne = groupe(bloc(0.08, 0.08, 0.7, boisSombre(), 0, 0.72, 0), bloc(0.06, 0.62, 0.62, bois(), 0, 0.06, 0.04)), petite = ancre(0.24, laiton()); petite.rotation.y = Math.PI / 2; petite.position.set(0.05, 0.1, 0.04); enseigne.add(petite); enseigne.position.set(x + 0.95, 1.25, z + 0.38);
    return groupe(murs({ l: L, h, p: P, k: 3, porte, teintePorte: '#a8503c' }), toit, lucarne, seuil(x, z, 3), cheminee(1.45, h + 0.7, -0.4), enseigne, poser(K.tonneau(), -1.75, 0, z + 0.36), bacFleuri(1.65, z));
  }
  /** Hangar du charpentier : une grande coque sur quatre poteaux, une membrure en chantier dessous. */
  function atelier({ l, p }) {
    const toit = coque(l + 0.6, p + 0.5, 1.2, 1), b = bois(), s = boisSombre(), c = [-1, 1]; toit.position.y = 1.9;
    const cotes = [-0.9, -0.45, 0, 0.45, 0.9].map((x) => { const q = maille('membrure', () => boyau(arc(0, 0.62, 0.52, 185, 355, 9).map(([a, y]) => [a, y, 0]), 0.055, 5), b); q.rotation.y = Math.PI / 2; q.position.x = x; return q; });
    return groupe(toit, ...c.flatMap((x) => c.map((z) => bloc(0.18, 1.95, 0.18, s, x * (l / 2 - 0.25), 0, z * (p / 2 - 0.25)))), bloc(l - 0.4, 1.6, 0.1, b, 0, 0, -p / 2 + 0.2), poser(groupe(bloc(2.2, 0.09, 0.12, s, 0, 0.1), ...cotes), -0.35, 0.05, -0.15), bloc(0.95, 0.1, 0.5, b, 1.35, 0.68, 0.75), bloc(0.1, 0.68, 0.4, s, 0.98, 0, 0.75), bloc(0.1, 0.68, 0.4, s, 1.72, 0, 0.75), bloc(0.3, 0.07, 0.1, couleur('#7f8a96'), 1.3, 0.78, 0.72), bloc(1.1, 0.1, 0.24, b, -1.3, 0, 1), bloc(1, 0.1, 0.24, b, -1.25, 0.1, 1.02));
  }
  /** Poste de garde : pierre, creneaux, tourelle et banniere a chevrons. */
  function poste({ l, p }) {
    const gris = ['#4c5260', '#697081', '#8a92a1', '#b0b6bf'], m = K.matiere('fortin', () => X.flanc(gris, 8, null, true), K.parer('blocs', gris)), g = groupe(bloc(l - 0.1, 1.9, p - 0.1, m)), n = Math.round(l * 1.6); for (let i = 0; i < n; i++) g.add(bloc(0.34, 0.3, 0.3, m, -l / 2 + 0.3 + i * (l - 0.6) / (n - 1), 1.9, p / 2 - 0.22));
    [-1.35, 1.35].forEach((x) => g.add(banniere(x, 1.7, p / 2 - 0.02))); g.add(bloc(0.8, 1.25, 0.08, boisSombre(), 0, 0, p / 2 - 0.04), bloc(0.94, 0.12, 0.14, pierre(), 0, 1.25, p / 2 - 0.02), bloc(1.3, 1.2, 1.2, m, l / 2 - 0.85, 1.9, -0.1), bloc(0.5, 0.4, 0.06, lueur('#ffc766', 1.2), l / 2 - 0.85, 2.35, 0.52)); const toit = rond(0, 1.02, 0.75, K.matiere('auvent1', () => X.bordage(COQUES[1], 5)), l / 2 - 0.85, 3.1, -0.1, 4); toit.rotation.y = Math.PI / 4; g.add(toit); return g;
  }
  function banniere(x, y, z) { const b = DRAPEAUX3D.peint('banniere', 22, 44, (c) => { c.fillStyle = '#2b4a86'; c.fillRect(1, 0, 20, 34); c.beginPath(); c.moveTo(1, 34); c.lineTo(11, 43); c.lineTo(21, 34); c.fill(); c.strokeStyle = '#e8ecf4'; c.lineWidth = 3; [10, 18].forEach((q) => { c.beginPath(); c.moveTo(5, q); c.lineTo(11, q + 6); c.lineTo(17, q); c.stroke(); }); c.fillStyle = '#c9a24a'; c.fillRect(0, 0, 22, 2); }, { tenue: 'haut' }); b.position.set(x, y + 0.27, z + 0.1); return b; }

  // --- ancres et cordages ----------------------------------------------------------------------
  /** Ancre debout, pied au sol. k : taille (1 : une case de large). */
  function ancre(k, m) {
    const q = groupe(maille('ancrebras', () => boyau(arc(0, 0.72, 0.62, 188, 352, 14), Array.from({ length: 15 }, (_, i) => 0.075 + 0.035 * Math.sin(i / 14 * Math.PI)), 7), m), bloc(0.15, 1.55, 0.15, m, 0, 0.12), bloc(0.86, 0.12, 0.14, m, 0, 1.32), maille('ancreanneau', () => boyau(arc(0, 1.82, 0.16, 0, 360, 12), 0.04, 5), m));
    [-1, 1].forEach((s) => { const f = maille('ancrepatte', () => new T.ConeGeometry(0.2, 0.42, 4), m); f.position.set(s * 0.62, 0.74, 0); f.rotation.z = s * -0.24; f.scale.z = 0.5; q.add(f); }); q.scale.setScalar(k); return q;
  }
  function ancreGeante() { const a = ancre(1.75, rouille()); a.rotation.z = 0.16; a.position.y = -0.1; return groupe(rond(0.62, 0.74, 0.3, pierre(), 0, 0, 0, 12), rond(0.5, 0.56, 0.14, pierre(), 0, 0.3, 0, 12), poser(a, 0.1, 0.18, 0), bloc(0.5, 0.28, 0.05, laiton(), 0, 0.08, 0.66)); }
  const ancreRouillee = (o) => { const a = ancre(0.72, rouille()); a.rotation.z = o.x % 2 ? 0.55 : -0.42; a.rotation.y = (o.y % 3 - 1) * 0.4; a.position.set(0, -0.12, 0); return groupe(a); };
  function petiteAncre() { const a = ancre(0.46, laiton()); a.rotation.z = 0.7; a.position.set(0.12, -0.06, 0); return groupe(a, K.rocher(['#b98a52', '#d2a566', '#e4c080', '#f1d69b'], 1, 0.34)); }
  /** Chaine tendue en travers de la crique, portee par des tonneaux. l : longueur en cases. */
  function chaine() {
    const l = 34, n = 170, pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(u - 0.5) * l, 0.34 - Math.abs(Math.sin(u * 5 * Math.PI)) * 0.3, 0]; }), g = groupe(ATELIER3D.chaine(pts, rouille(), 0.3));
    for (let i = 0; i <= 5; i++) { const t = K.tonneau(); t.scale.setScalar(1.35); t.position.set((i / 5 - 0.5) * l, -0.22, 0); g.add(t); } return g;
  }
  function treuil() { const b = bois(), s = boisSombre(), t = rond(0.28, 0.28, 0.72, s); t.rotation.z = Math.PI / 2; t.position.set(0.36, 0.55, 0); const c = rond(0.33, 0.33, 0.42, rouille()); c.rotation.z = Math.PI / 2; c.position.set(0.21, 0.55, 0); return groupe(bloc(1, 0.12, 0.66, b), bloc(0.14, 0.8, 0.5, b, -0.42), bloc(0.14, 0.8, 0.5, b, 0.42), t, c, bloc(0.05, 0.62, 0.07, fer(), 0.56, 0.26), bloc(0.2, 0.06, 0.06, fer(), 0.66, 0.82)); }

  // --- rue ----------------------------------------------------------------------------------------
  function panneauBois() { const b = bois(), s = boisSombre(), f1 = bloc(0.78, 0.22, 0.06, b, 0.12, 0.86, 0.06), f2 = bloc(0.7, 0.2, 0.06, b, -0.1, 0.58, 0.06); f1.rotation.y = -0.1; f2.rotation.y = 0.16; return groupe(bloc(0.1, 1.24, 0.1, s), f1, f2, bloc(0.2, 0.04, 0.02, s, 0.14, 0.95, 0.1), bloc(0.3, 0.04, 0.02, s, -0.08, 0.66, 0.1)); }
  function lampadaire() { return K.lanterne(1.62); }
  /** Barriere, le long de x, ou de z si `debout`. */
  function barriere({ debout }) { const b = bois(), g = groupe(bloc(0.1, 0.62, 0.1, b, -0.5), bloc(0.1, 0.62, 0.1, b, 0), bloc(1.04, 0.07, 0.06, b, 0, 0.42, 0), bloc(1.04, 0.07, 0.06, b, 0, 0.2, 0)); if (debout) g.rotation.y = Math.PI / 2; return g; }
  function etendoir() { const drap = DRAPEAUX3D.peint('draps', 78, 34, (c) => { [['#e8604c', 2, 18, 26], ['#f3ead2', 23, 24, 31], ['#4f9aa8', 50, 14, 22], ['#f4c04a', 67, 10, 17]].forEach(([t, x, l, h]) => { c.fillStyle = t; c.fillRect(x, 1, l, h); c.fillStyle = 'rgba(40,20,40,.28)'; for (let k = 3; k < l; k += 6) c.fillRect(x + k, 4, 2, h - 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, 1, l, 2); }); }, { k: 0.76, tenue: 'haut' }); drap.position.y = 1.36; return groupe(bloc(0.09, 1.42, 0.09, boisSombre(), -0.98), bloc(0.09, 1.42, 0.09, boisSombre(), 0.98), bloc(1.96, 0.03, 0.03, corde(), 0, 1.34), drap); }
  function filets() { const f = panneau('filet', 38, 34, (c) => { c.strokeStyle = '#c9b27a'; c.lineWidth = 1.4; for (let k = -34; k < 40; k += 6) { c.beginPath(); c.moveTo(k, 1); c.lineTo(k + 34, 33); c.moveTo(k + 34, 1); c.lineTo(k, 33); c.stroke(); } c.fillStyle = '#e8604c'; [4, 16, 28].forEach((x) => c.fillRect(x, 0, 5, 4)); }); f.position.set(0, 0.24, 0.07); return groupe(bloc(0.08, 1.12, 0.08, bois(), -0.44), bloc(0.08, 1.12, 0.08, bois(), 0.44), bloc(1, 0.07, 0.07, bois(), 0, 1.04), f); }
  /** Un banc, dossier au nord. Plus profond que large (p > l), il borde une place : on y regarde l'est, ou l'ouest avec la teinte 1. */
  function banc({ l = 1, p = 1, teinte = 0 } = {}) {
    const cote = p > l, long = cote ? 1.5 : 0.94, pied = long / 2 - 0.09, g = groupe(bloc(long, 0.08, 0.32, bois(), 0, 0.3), bloc(long, 0.2, 0.06, bois(), 0, 0.48, -0.14), bloc(0.08, 0.5, 0.3, boisSombre(), -pied), bloc(0.08, 0.5, 0.3, boisSombre(), pied));
    if (!cote) return g; g.rotation.y = teinte ? -Math.PI / 2 : Math.PI / 2; return groupe(g);
  }
  const puits = () => { const t = rond(0, 0.62, 0.42, K.matiere('auvent0', () => X.bordage(COQUES[0], 5)), 0, 1.28, 0, 4); t.rotation.y = Math.PI / 4; return groupe(rond(0.42, 0.46, 0.5, pierre(), 0, 0, 0, 12), rond(0.32, 0.32, 0.02, couleur('#17323f'), 0, 0.5, 0, 12), bloc(0.09, 0.9, 0.09, bois(), -0.38, 0.45), bloc(0.09, 0.9, 0.09, bois(), 0.38, 0.45), t, bloc(0.78, 0.07, 0.07, boisSombre(), 0, 1.1), rond(0.11, 0.09, 0.18, bois(), 0, 0.62, 0, 8)); };
  function massif(o) { const d = X.des(o.x * 7 + o.y), g = groupe(bloc(0.9, 0.16, 0.7, pierre()), bloc(0.78, 0.18, 0.58, couleur('#5b3f2c'))); for (let i = 0; i < 3; i++) { const f = panneau('fleurs' + (o.x + i) % 3, 30, 22, (c) => bouquet(c, (o.x + i) % 3)); f.position.set((i - 1) * 0.24, 0.16, (d() - 0.5) * 0.3); g.add(f); } return g; }
  const FLEURS = [['#e8604c', '#ffb09a'], ['#f4c04a', '#fff0b0'], ['#c98ae0', '#f0d0ff']];
  function bouquet(c, k) { const d = X.des(k * 9 + 4); for (let i = 0; i < 12; i++) { const x = 3 + d() * 24, h = 6 + d() * 11; c.fillStyle = i % 2 ? '#3f7440' : '#649a4a'; c.fillRect(x, 22 - h, 1, h); if (i % 2) { c.fillStyle = FLEURS[k][0]; c.fillRect(x - 1, 20 - h, 3, 3); c.fillStyle = FLEURS[k][1]; c.fillRect(x, 20 - h, 1, 1); } } }
  function casiers() { const cage = (cle) => panneau(cle, 30, 20, (c) => { c.fillStyle = '#6f4722'; c.fillRect(0, 0, 30, 20); c.clearRect(3, 3, 24, 14); c.strokeStyle = '#b98a4c'; c.lineWidth = 1.5; for (let k = 3; k < 28; k += 5) { c.beginPath(); c.moveTo(k, 2); c.lineTo(k, 18); c.stroke(); } c.beginPath(); c.moveTo(2, 10); c.lineTo(28, 10); c.stroke(); }); const b = (x, y, z, r) => { const f = cage('casier'), q = groupe(poser(f, 0, 0, 0.21), bloc(0.72, 0.05, 0.42, bois(), 0, 0.44), bloc(0.72, 0.04, 0.42, boisSombre())); return poser(q, x, y, z, r); }; return groupe(b(-0.08, 0, 0, 0.1), b(0.06, 0.49, 0, -0.14)); }
  /** Etal du marche : auvent raye, fruits en tas. */
  function etal() {
    const b = bois(), t = panneau('auventraye', 88, 26, (c) => { for (let x = 0; x < 88; x++) { c.fillStyle = Math.floor(x / 11) % 2 ? '#f3ead2' : '#e8604c'; c.fillRect(x, 0, 1, 20 + Math.round(Math.abs(Math.sin(x / 11 * Math.PI)) * 5)); } c.fillStyle = 'rgba(60,20,30,.3)'; c.fillRect(0, 0, 88, 2); }); t.rotation.x = -0.95; t.position.set(0, 1.5, 0.62);
    const fruits = [['#f08a2e', -0.62], ['#e8c23c', -0.18], ['#c8402e', 0.26], ['#7fae44', 0.68]].flatMap(([c, x]) => [[-0.1, 0], [0.1, 0], [0, 0.12], [0, -0.1]].map(([dx, dz], i) => boule(0.085, couleur(c), x + dx, 0.72 + (i === 3 ? 0.1 : 0), 0.12 + dz)));
    return groupe(bloc(1.9, 0.62, 0.62, b, 0, 0, 0.05), bloc(1.98, 0.06, 0.72, boisSombre(), 0, 0.6, 0.05), bloc(0.08, 1.55, 0.08, boisSombre(), -0.92, 0, -0.2), bloc(0.08, 1.55, 0.08, boisSombre(), 0.92, 0, -0.2), t, ...fruits);
  }
  const galets = (o) => groupe(...[[-0.2, 0.05, 0.3], [0.16, -0.12, 0.22], [0.08, 0.2, 0.16]].map(([x, z, k], i) => { const r = K.rocher(['#8d8478', '#aba190', '#c9bfa9', '#e6dcc4'], o.x + i, k); r.position.set(x, 0, z); return r; }));
  function tableCartes() { const c = bloc(0.8, 0.02, 0.5, couleur('#f1e5c9'), 0, 0.62); c.rotation.y = 0.1; return groupe(bloc(0.96, 0.07, 0.64, bois(), 0, 0.55), ...[[-0.4, -0.24], [0.4, -0.24], [-0.4, 0.24], [0.4, 0.24]].map(([x, z]) => bloc(0.08, 0.55, 0.08, boisSombre(), x, 0, z)), c, bloc(0.08, 0.1, 0.08, laiton(), 0.24, 0.64, 0.1), bloc(0.3, 0.02, 0.02, couleur('#c8483a'), -0.1, 0.642, 0)); }

  // --- choses a examiner -----------------------------------------------------------------------------
  const lianes = () => { const f = panneau('lianes', 46, 48, (c) => { const d = X.des(29); for (let k = 0; k < 13; k++) { let x = 3 + d() * 40; const long = 30 + d() * 17; for (let y = 0; y < long; y++) { x += Math.sin(y * 0.3 + k) * 0.3; c.fillStyle = ['#1f4a33', '#2f6338', '#4a8443'][k % 3]; c.fillRect(x, y, 2, 1); if ((y + k * 3) % 5 === 0) { c.fillStyle = ['#4a8443', '#649a4a', '#94bf5c'][(y + k) % 3]; c.fillRect(x + (y % 2 ? -3 : 1), y, 4, 3); } } } }, 1.06); f.position.set(0, -0.06, 0.08); return groupe(f); };
  function barrage() { const g = groupe(bloc(0.2, 0.96, 0.16, couleur('#e8ecf4'), 0, 0, -0.42), bloc(0.2, 0.96, 0.16, couleur('#e8ecf4'), 0, 0, 0.42)); [0, 1, 2, 3, 4].forEach((i) => g.add(bloc(0.1, 0.16, 0.2, couleur(i % 2 ? '#e8ecf4' : '#2b4a86'), 0, 0.56, -0.4 + i * 0.2), bloc(0.08, 0.1, 0.2, couleur(i % 2 ? '#2b4a86' : '#e8ecf4'), 0, 0.26, -0.4 + i * 0.2))); return g; }
  const DEVANT = 0.46; // de la case de falaise jusqu'a sa paroi
  /** Entree de grotte, collee a la paroi d'une falaise : arche de pierres, fond noir, une lampe. */
  function grotte() { const r = ['#5b5048', '#7a6d60', '#9a8b79', '#bcae98'], fond = maille('fondgrotte', () => { const s = new T.CircleGeometry(0.5, 14, 0, Math.PI); s.translate(0, 0.72, 0); return s; }, lueur('#0b0a12', 1)); fond.castShadow = false; fond.position.z = 0.05; const bas = bloc(1, 0.74, 0.02, lueur('#0b0a12', 1), 0, 0, 0.04); bas.castShadow = false; const pierres = [[-0.66, 0, 0.5], [-0.64, 0.45, 0.42], [-0.48, 0.9, 0.42], [-0.16, 1.14, 0.44], [0.2, 1.14, 0.42], [0.5, 0.88, 0.44], [0.66, 0.42, 0.42], [0.68, 0, 0.5]].map(([x, y, k], i) => { const q = K.rocher(r, i, k * 1.25); q.position.set(x, y - 0.04, 0.1); return q; }); const g = groupe(fond, bas, ...pierres, poser(K.lanterne(1.15), 1.02, 0, 0.3)); g.position.z = DEVANT; return groupe(g); }
  function rocheAimant() { const s = ['#1d2238', '#2c3554', '#41507a', '#6478a6'], roc = K.rocher(s, 2, 2.1), veine = lueur('#7fd8ff', 1.7), g = groupe(roc); roc.position.y = 0.1; [[-0.62, 0.5, 0.55, 0.5], [0.66, 0.62, 0.45, -0.7], [0.12, 1.2, 0.5, 2.6], [-0.36, 0.2, 0.86, 1.2], [0.46, 0.12, 0.8, -1.9]].forEach(([x, y, z, r], i) => { const a = ancre(i === 2 ? 0.5 : 0.4, rouille()); a.position.set(x, y, z); a.rotation.set(0.2, 0, r); g.add(a); }); [[-0.2, 0.8, 0.78], [0.3, 0.62, 0.84], [0.02, 0.36, 0.96], [-0.5, 1.02, 0.5]].forEach(([x, y, z], i) => { const q = bloc(0.07, 0.26 - i * 0.03, 0.05, veine, x, y, z); q.rotation.z = i % 2 ? 0.6 : -0.5; q.castShadow = false; g.add(q); }); g.userData.lampe = [0, 1, 1, '#7fd8ff', 7]; return g; }
  const flamme = (k, depart) => FEUX3D.flamme(k, depart);
  function brasero() { const f = flamme(1.15), g = groupe(...[0, 2.1, 4.2].map((a) => { const p = bloc(0.07, 0.72, 0.07, fer(), Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2); return p; }), rond(0.34, 0.18, 0.24, fer(), 0, 0.62, 0, 8), rond(0.29, 0.29, 0.04, couleur('#2a1a16'), 0, 0.84, 0, 8), f); f.position.y = 0.82; f.visible = false; g.userData = { flamme: f, allumer: (oui) => { f.visible = Boolean(oui); }, lampe: [0, 1.1, 0.3, '#ff9a40', 9], selon: true }; return g; }
  function portePierre() { const m = K.matiere('dallegravee', () => { const t = X.MOTIFS.roche(['#3a4058', '#555d78', '#767f98', '#9aa2b6'], 33), c = t.getContext('2d'); c.fillStyle = '#ffd98a'; [[7, 0], [25, 0]].forEach(([x]) => { [[0, 6, 1], [-1, 5, 3], [-2, 3, 5], [-1, 1, 3], [0, -1, 1]].forEach(([dx, dy, w]) => c.fillRect(x + dx, 20 - dy - 6, w, 2)); }); c.fillStyle = '#e0a060'; for (let i = 0; i < 14; i++) c.fillRect(16 + Math.round(Math.sin(i / 14 * 2) * 2), 24 - i, i > 4 ? 3 : 1, 1); return t; }); return groupe(bloc(1.02, 1.34, 0.42, m), bloc(1.1, 0.16, 0.5, pierre(), 0, 1.3)); }
  function autel() { const p = panneau('plumecuivre', 18, 26, (c) => { for (let i = 0; i < 22; i++) { const l = Math.sin(i / 22 * Math.PI) * 5 + 1, x = 9 + Math.sin(i / 22 * 2) * 2; c.fillStyle = i % 4 === 3 ? '#a85f2c' : '#e08a44'; c.fillRect(x - l, 24 - i, l, 1); c.fillStyle = i % 4 === 3 ? '#c97a3a' : '#ffbe78'; c.fillRect(x, 24 - i, l * 0.8, 1); } c.fillStyle = '#7a4422'; c.fillRect(8, 2, 1, 24); }); p.material = K.materiau('plumelum', () => new T.MeshBasicMaterial({ map: p.material.map, alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(1.35) })); p.position.set(0, 0.78, 0.05); const g = groupe(bloc(0.9, 0.5, 0.6, pierre()), bloc(0.7, 0.2, 0.46, pierre(), 0, 0.5), bloc(0.5, 0.03, 0.34, couleur('#e9d9ea'), 0, 0.7, 0.04), p); g.userData = { flotteur: p, allumer: (oui) => { p.visible = Boolean(oui); }, lampe: [0, 1.2, 0.5, '#ffce8a', 8], selon: true }; return g; }
  function longueVue() { const t = rond(0.07, 0.1, 0.72, laiton()); t.rotation.z = -1.32; t.position.set(-0.3, 0.86, 0); return groupe(...[0, 2.1, 4.2].map((a) => { const p = bloc(0.05, 0.86, 0.05, bois(), Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); p.rotation.z = Math.cos(a) * -0.16; p.rotation.x = Math.sin(a) * 0.16; return p; }), t); }
  function gouffre({ sens } = {}) { const b = bois(), s = boisSombre(), poteaux = [[-0.4, -0.52], [0.4, -0.52], [-0.4, 0.52], [0.4, 0.52]].map(([x, z]) => bloc(0.1, 0.62, 0.1, s, x, -0.05, z)), lattes = groupe(...[-0.42, -0.21, 0, 0.21, 0.42].map((z) => bloc(0.84, 0.06, 0.18, b, 0, -0.04, z)), bloc(0.03, 0.03, 1.04, corde(), -0.4, 0.46), bloc(0.03, 0.03, 1.04, corde(), 0.4, 0.46)), pend = groupe(bloc(0.03, 0.5, 0.03, corde(), -0.4, -0.05, -0.5), bloc(0.3, 0.05, 0.16, b, -0.24, -0.3, -0.42)); lattes.visible = false; const g = groupe(...poteaux, lattes, pend); g.userData = { ouvrir: (oui) => { lattes.visible = Boolean(oui); pend.visible = !oui; } }; if (sens === 'est') g.children.forEach((q) => { const { x, z } = q.position; q.position.set(z, q.position.y, -x); q.rotation.y += Math.PI / 2; }); return g; }

  // --- sous terre ---------------------------------------------------------------------------------------
  const cristaux = (o) => { const g = K.cristal(o.x + o.y); g.userData.lampe = [0, 0.7, 0.3, '#8fdcff', 3.4]; return g; };
  const lampeMine = () => { const g = K.lanterne(1.3); return g; };
  const rochers = (o) => groupe(poser(K.rocher(['#262b40', '#39405c', '#525b7c', '#7681a3'], o.x, 0.95), -0.1, 0, 0), poser(K.rocher(['#262b40', '#39405c', '#525b7c', '#7681a3'], o.x + 1, 0.5), 0.38, 0, 0.22));

  const MODELES = {
    maison, taverne, atelier, poste, tonneau: () => K.tonneau(), caisses: (o) => K.pileCaisses(o.x), lampadaire, ancre_rouillee: ancreRouillee, barriere, etendoir, filets, banc, puits, massif, casiers, barque: (o) => K.barque(o.x * 3 + o.y), etal, galets, canon: () => { const c = K.canon(); c.rotation.y = -Math.PI / 2; c.scale.setScalar(1.25); return groupe(c); }, table_cartes: tableCartes, cristaux, lampe_mine: lampeMine, rochers,
    ancre_geante: ancreGeante, petite_ancre: petiteAncre, chaine, panneau: panneauBois, lianes, barrage, grotte, roche_aimant: rocheAimant, brasero, porte_pierre: portePierre, autel, treuil, longue_vue: longueVue, gouffre,
  };
  return { MODELES, coque, maille, poser, rond, boule, boyau, arc, ancre, flamme, pierre, fer, laiton, rouille, corde, toile, bouquet, COQUES, CREPIS, enveloppe, grandJour, eclairer, allumees: () => allumees, vitre, matiereFacade };
})(THREE, TEXTURES, KIT);
