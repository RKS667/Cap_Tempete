// Ce qu'on trouve dans les maisons de la Crique des Ancres (modeles originaux) : meubles, foyer, cartes, instruments.
// Memes conventions que js/hd/bati.js : pied en (0, 0, 0), au centre de la place occupee, face tournee vers +z. MUR : le mur du fond, vu de la premiere rangee.
var MOBILIER = (function (T, X, K, BATI, MURS3D, TISSAGE) {
  'use strict';

  const { bloc, groupe, couleur, lueur, panneau, bois, boisSombre } = K, { rond, boule, boyau, arc, maille, poser, laiton, pierre, corde, flamme } = BATI, MUR = -0.46;

  // --- briques ----------------------------------------------------------------------
  /** Image collee au mur : dessin de l x h pixels, 32 pixels par case. force : 0 pour une image eclairee par la piece. */
  function tableau(cle, l, h, dessin, force = 0) {
    const m = force ? K.materiau('tl' + cle, () => new T.MeshBasicMaterial({ map: X.texture('t' + cle, () => X.sprite(l, h, dessin), { repete: false }), alphaTest: 0.5, color: new T.Color('#ffffff').multiplyScalar(force) })) : K.materiau('tm' + cle, () => new T.MeshLambertMaterial({ map: X.texture('t' + cle, () => X.sprite(l, h, dessin), { repete: false }) }));
    const q = maille(`tab${l},${h}`, () => { const g = new T.PlaneGeometry(l / 32, h / 32); g.translate(0, h / 64, 0); return g; }, m); q.castShadow = false; return q;
  }
  const accrocher = (o, y, x = 0) => { o.position.set(x, y, MUR + 0.05); return o; };
  const bougie = (x, y, z) => groupe(bloc(0.07, 0.14, 0.07, couleur('#f3ead2'), x, y, z), bloc(0.05, 0.07, 0.05, lueur('#ffcf7c', 2.4), x, y + 0.14, z), bloc(0.16, 0.03, 0.16, laiton(), x, y, z));
  const chope = (x, y, z) => groupe(rond(0.07, 0.07, 0.15, bois(), x, y, z, 8), rond(0.075, 0.075, 0.03, couleur('#f3ead2'), x, y + 0.14, z, 8));
  const pieds = (l, p, h) => [-1, 1].flatMap((a) => [-1, 1].map((b) => bloc(0.1, h, 0.1, boisSombre(), a * (l / 2 - 0.1), 0, b * (p / 2 - 0.1))));

  // --- meubles ------------------------------------------------------------------------
  /** sorte : 'froid' pour les villages ou l'on n'allume rien. */
  const table = ({ sorte } = {}) => groupe(bloc(1.74, 0.09, 0.86, bois(), 0, 0.58), ...pieds(1.7, 0.84, 0.58), chope(-0.45, 0.67, 0.12), chope(0.5, 0.67, -0.1), sorte === 'froid' ? chope(0.02, 0.67, 0) : bougie(0.02, 0.67, 0));
  const tabouret = () => groupe(rond(0.23, 0.21, 0.07, bois(), 0, 0.36, 0, 10), ...[0.4, 2.5, 4.6].map((a) => bloc(0.06, 0.36, 0.06, boisSombre(), Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14)));
  function plante() { const f = panneau('fougere', 36, 40, (c) => { const d = X.des(17); for (let k = 0; k < 11; k++) { const a = -2.7 + k * 0.23, long = 20 + d() * 12; for (let i = 0; i < long; i++) { const x = 18 + Math.cos(a) * i * 0.62, y = 38 + Math.sin(a) * i * 1.15 + (i / long) ** 2 * 7; c.fillStyle = ['#2c5a3a', '#3f7a48', '#68a457'][(k + i) % 3]; c.fillRect(x - 1, y, 4, 2); } } }); f.position.set(0, 0.3, 0.04); return groupe(rond(0.23, 0.16, 0.34, couleur('#b5643f'), 0, 0, 0, 9), rond(0.25, 0.25, 0.06, couleur('#cf7f55'), 0, 0.3, 0, 9), f); }
  /** Foyer de galets, manteau de bois, feu qui danse. */
  function cheminee() {
    const p = pierre(), noir = bloc(1, 0.86, 0.04, lueur('#1a0d0c', 1), 0, 0.06, -0.02), f = flamme(1.25); noir.castShadow = false; f.position.set(0, 0.14, 0.12);
    const g = groupe(bloc(0.44, 1.15, 0.7, p, -0.72, 0, -0.1), bloc(0.44, 1.15, 0.7, p, 0.72, 0, -0.1), bloc(1.9, 0.3, 0.72, p, 0, 1, -0.1), bloc(2.04, 0.12, 0.84, boisSombre(), 0, 1.3, -0.08), bloc(1.3, 1.3, 0.5, p, 0, 1.42, -0.2), noir, bloc(1.9, 0.08, 1, p, 0, 0, 0.06), ...[0.12, -0.12].map((r, i) => { const b = bloc(0.7, 0.11, 0.11, boisSombre(), 0, 0.08 + i * 0.09, 0.08); b.rotation.y = r * 2.4; return b; }), f, bougie(-0.75, 1.42, 0.12), poser(groupe(rond(0.11, 0.13, 0.2, laiton(), 0, 0, 0, 9)), 0.66, 1.42, 0.1));
    g.userData = { flamme: f, lampe: [0, 0.75, 0.75, '#ff9a4a', 11] }; return g;
  }
  const RELIURES = ['#8c3b32', '#2f6f73', '#c08a3a', '#4c5f8c', '#6f8a45', '#7a4a6e'];
  function casier(cle, l, garnir) {
    const L = l * 32 - 6, img = tableau(cle, L, 66, (c) => { c.fillStyle = '#3a2620'; c.fillRect(0, 0, L, 66); [0, 1, 2].forEach((k) => { c.fillStyle = '#241612'; c.fillRect(3, 3 + k * 21, L - 6, 18); garnir(c, X.des(l * 31 + k), 20 + k * 21, L - 4, k); c.fillStyle = '#8a6240'; c.fillRect(0, 21 + k * 21, L, 3); }); c.fillStyle = '#6d4a30'; c.fillRect(0, 0, 3, 66); c.fillRect(L - 3, 0, 3, 66); });
    img.position.set(0, 0.05, 0); return groupe(bloc(L / 32, 2.12, 0.42, boisSombre(), 0, 0, MUR + 0.24), img);
  }
  const etagere = ({ l = 3 } = {}) => casier('livres' + l, l, (c, d, bas, fin) => { for (let x = 5; x < fin - 4;) { const l = 3 + Math.floor(d() * 4), h = 9 + Math.floor(d() * 7); if (d() < 0.14) { x += 5; continue; } c.fillStyle = RELIURES[Math.floor(d() * 6)]; c.fillRect(x, bas - h, l, h); c.fillStyle = 'rgba(255,240,200,.5)'; c.fillRect(x, bas - h + 3, l, 1); x += l + 1; } });
  const bouteilles = () => casier('flacons', 5, (c, d, bas, fin) => { for (let x = 6; x < fin - 6; x += 7 + Math.floor(d() * 3)) { const t = ['#5f8f4a', '#a8562e', '#c79a3c', '#4a7f94', '#8a3f52'][Math.floor(d() * 5)], h = 8 + Math.floor(d() * 4); c.fillStyle = t; c.fillRect(x, bas - h, 5, h); c.fillRect(x + 1, bas - h - 4, 2, 4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 1, bas - h + 2, 1, h - 4); } });
  function comptoir({ sorte } = {}) { const b = K.matiere('lambris', () => X.MOTIFS.planche(['#4a2c22', '#6a4030', '#8a5a40', '#a87552'], 19)), fut = K.tonneau(); fut.scale.setScalar(0.72); fut.rotation.z = Math.PI / 2; fut.position.set(-1.75, 1.2, -0.05); return groupe(bloc(4.86, 0.82, 0.62, b), bloc(5, 0.1, 0.8, bois(), 0, 0.82, 0.02), bloc(4.9, 0.08, 0.1, laiton(), 0, 0.18, 0.36), fut, bloc(0.08, 0.1, 0.12, laiton(), -1.75, 1.02, 0.3), chope(-0.6, 0.92, 0.1), chope(-0.36, 0.92, -0.05), chope(1.5, 0.92, 0.08), sorte === 'froid' ? chope(0.7, 0.92, -0.1) : bougie(0.7, 0.92, -0.1)); }
  /** Grande carte marine : des iles et des routes inventees pour Cap Tempete. */
  function carteMurale() { const f = tableau('cartemur', 88, 54, (c) => { const d = X.des(53); c.fillStyle = '#6d4a30'; c.fillRect(0, 0, 88, 54); c.fillStyle = '#ead9ae'; c.fillRect(3, 3, 82, 48); c.fillStyle = '#d3bd8b'; for (let i = 0; i < 60; i++) c.fillRect(3 + d() * 80, 3 + d() * 46, 2, 1); const pts = [[14, 38], [27, 26], [40, 33], [52, 18], [66, 25], [76, 12]]; c.strokeStyle = '#b1473a'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); pts.forEach(([x, y], i) => { c.fillStyle = i % 2 ? '#6f8a45' : '#4c7f7a'; c.fillRect(x - 4, y - 2, 8, 5); c.fillRect(x - 2, y - 4, 5, 8); }); c.fillStyle = '#7a5a3a'; c.fillRect(12, 9, 14, 1); c.fillRect(18, 5, 1, 9); }); return groupe(accrocher(f, 0.85)); }
  const commode = () => groupe(bloc(1.7, 0.86, 0.56, bois(), 0, 0, -0.14), ...[0.12, 0.48].flatMap((y) => [-0.42, 0.42].map((x) => bloc(0.74, 0.28, 0.03, boisSombre(), x, y, 0.15))), ...[0.24, 0.6].flatMap((y) => [-0.42, 0.42].map((x) => bloc(0.14, 0.05, 0.04, laiton(), x, y, 0.18))), bougie(-0.5, 0.86, -0.1), poser(BATI.ancre(0.26, laiton()), 0.4, 0.84, -0.1, 0.3));
  function lit() { const c = tableau('courtepointe', 52, 44, (q) => { const t = ['#c8553d', '#e9d9ae', '#418aa6', '#dba24a']; for (let y = 0; y < 44; y += 11) for (let x = 0; x < 52; x += 13) { q.fillStyle = t[(x / 13 + y / 11 * 3) % 4]; q.fillRect(x, y, 13, 11); q.fillStyle = 'rgba(60,20,30,.25)'; q.fillRect(x, y + 10, 13, 1); q.fillRect(x + 12, y, 1, 11); } }); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.475, 0.82); return groupe(bloc(1.76, 0.3, 1.86, bois(), 0, 0.06), bloc(1.68, 0.14, 1.78, couleur('#e9dfc8'), 0, 0.33), c, bloc(1.8, 1, 0.12, boisSombre(), 0, 0, -0.9), bloc(1.8, 0.55, 0.1, boisSombre(), 0, 0, 0.92), bloc(1.1, 0.16, 0.36, couleur('#fbf6e6'), 0, 0.46, -0.64)); }
  function globe() { const b = boule(0.26, K.matiere('globe', () => { const n = X.bruit(71, 5); return X.peindre(32, 32, ['#2f7f93', '#4aa0ae', '#7fb36a', '#b9c878'], (u, v) => (n(u, v) > 0.55 ? 0.85 : 0.2)); }), 0, 0.82), anneau = maille('merid', () => boyau(arc(0, 0.82, 0.32, 0, 360, 16), 0.022, 5), laiton()); return groupe(b, anneau, bloc(0.06, 0.5, 0.06, boisSombre()), bloc(0.42, 0.06, 0.42, boisSombre())); }
  const cordages = () => groupe(...[0, 1, 2, 3].map((k) => { const t = maille('rouleau' + (k % 2), () => { const g = boyau(arc(0, 0, 0.3 - (k % 2) * 0.03, 0, 360, 16), 0.06, 6); g.rotateX(Math.PI / 2); return g; }, corde()); t.position.y = 0.06 + k * 0.11; return t; }), bloc(0.07, 0.07, 0.4, corde(), 0.26, 0, 0.3));
  function jouets(o) { const v = panneau('voilejouet', 12, 12, (c) => { c.fillStyle = '#f3ead2'; for (let y = 0; y < 12; y++) c.fillRect(2, y, 1 + y * 0.8, 1); }); v.position.set(-0.13, 0.12, 0); return groupe(bloc(0.42, 0.1, 0.16, couleur('#c8553d'), -0.1, 0), v, bloc(0.15, 0.15, 0.15, couleur('#4aa0ae'), 0.26, 0, 0.12), bloc(0.13, 0.13, 0.13, couleur('#dba24a'), 0.2, 0, (o.x % 2) * 0.2 - 0.28)); }

  // --- a bord du navire ---------------------------------------------------------------
  const TOILES = [['#d8c39a', '#efe0bb'], ['#b9543f', '#d97a5a'], ['#3f7f94', '#66a9b8'], ['#7d8a4a', '#a5b06a']];
  /** Toile tendue entre deux poteaux, l = 3 cases. Une couverture depasse. */
  function hamac(o) {
    const [creux, clair] = TOILES[(o.x + o.y) % TOILES.length], toile = maille('hamac' + creux, () => { const g = new T.PlaneGeometry(2.1, 0.72, 14, 4), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.05, v = p.getZ(i) / 0.36; p.setY(i, 1.32 - 0.56 * Math.cos(u * Math.PI / 2) + v * v * 0.17 * Math.cos(u * Math.PI / 2)); p.setZ(i, p.getZ(i) * (1 - 0.72 * u * u)); } g.computeVertexNormals(); return g; }, K.materiau('hamac' + creux, () => new T.MeshLambertMaterial({ color: creux, side: T.DoubleSide })));
    const poteau = (x) => bloc(0.16, 2.5, 0.16, boisSombre(), x), corde1 = (s) => { const c = bloc(0.36, 0.045, 0.045, corde(), s * 1.2, 1.34); c.rotation.z = s * 0.3; return c; };
    return groupe(poteau(-1.42), poteau(1.42), toile, corde1(-1), corde1(1), bloc(0.62, 0.12, 0.4, couleur(clair), -0.3, 0.9), bloc(0.3, 0.12, 0.34, couleur('#f3ead2'), 0.52, 0.98));
  }
  /** Un hublot rond, cercle de laiton, ou l'on voit la mer. */
  function hublot() { const vue = tableau('hublot', 40, 40, (c) => { [[19, '#5a3a1a'], [18, '#d9a24a'], [15, '#8a5f24'], [13.5, '#8fd0e4']].forEach(([r, t]) => { c.fillStyle = t; c.beginPath(); c.arc(20, 20, r, 0, 7); c.fill(); }); c.save(); c.beginPath(); c.arc(20, 20, 13.5, 0, 7); c.clip(); c.fillStyle = '#3f9bb8'; c.fillRect(0, 22, 40, 20); c.fillStyle = '#2c7f9f'; c.fillRect(0, 27, 40, 14); c.fillStyle = '#f7fbf2'; c.fillRect(9, 13, 9, 3); c.fillRect(12, 11, 6, 2); c.fillRect(11, 24, 6, 1); c.fillRect(22, 26, 7, 1); c.restore(); c.fillStyle = '#fff0b8'; [[20, 3], [20, 36], [3, 20], [36, 20]].forEach(([x, y]) => c.fillRect(x - 1, y - 1, 2, 2)); }, 1.2); accrocher(vue, 1.02); const g = groupe(vue); g.userData.lampe = [0, 1.5, 0.8, '#cfe9f2', 5]; return g; }
  /** Lanterne pendue au barrot. */
  function lanterne_pendue() { const g = groupe(bloc(0.03, 0.7, 0.03, corde(), 0, 2.05), bloc(0.3, 0.06, 0.3, laiton(), 0, 2), bloc(0.22, 0.28, 0.22, lueur('#ffcf7c', 2.2), 0, 1.72), bloc(0.28, 0.05, 0.28, laiton(), 0, 1.68)); g.userData.lampe = [0, 1.85, 0.2, '#ffb45e', 9]; return g; }
  const malle = () => groupe(bloc(0.92, 0.42, 0.56, bois()), bloc(0.96, 0.16, 0.6, boisSombre(), 0, 0.42), ...[-0.3, 0.3].map((x) => bloc(0.07, 0.6, 0.62, laiton(), x)), bloc(0.14, 0.16, 0.05, laiton(), 0, 0.34, 0.3));

  // --- choses a examiner --------------------------------------------------------------------
  /** Feuilles epinglees : des avis de l'archipel, sans portrait reconnaissable. */
  function feuilles(cle, fond, liste) { return tableau(cle, 42, 40, (c) => { c.fillStyle = '#5a3c2a'; c.fillRect(0, 0, 42, 40); c.fillStyle = fond; c.fillRect(2, 2, 38, 36); liste.forEach(([x, y, l, h, t]) => { c.fillStyle = 'rgba(30,14,10,.4)'; c.fillRect(x + 1, y + 1, l, h); c.fillStyle = t; c.fillRect(x, y, l, h); c.fillStyle = 'rgba(70,40,30,.65)'; for (let k = 3; k < h - 1; k += 3) c.fillRect(x + 2, y + k, l - 4 - (k % 2) * 2, 1); c.fillStyle = '#c8402e'; c.fillRect(x + Math.floor(l / 2), y, 2, 2); }); }); }
  const affiches = () => groupe(accrocher(feuilles('avis', '#8a6240', [[4, 4, 11, 14, '#f1e5c9'], [17, 6, 10, 12, '#e6d2a0'], [29, 4, 9, 15, '#f1e5c9'], [6, 21, 13, 14, '#e6d2a0'], [22, 21, 14, 13, '#f1e5c9']]), 0.85));
  function contrats() { const f = feuilles('contrats', '#b98d5e', [[4, 5, 10, 10, '#f1e5c9'], [16, 5, 10, 10, '#cfe3dc'], [28, 5, 10, 10, '#f1e5c9'], [4, 19, 10, 10, '#f3d3b8'], [16, 19, 10, 10, '#f1e5c9'], [28, 19, 10, 10, '#cfe3dc']]); f.position.set(0, 0.52, 0.06); return groupe(bloc(0.1, 1.7, 0.1, boisSombre(), -0.58), bloc(0.1, 1.7, 0.1, boisSombre(), 0.58), bloc(1.32, 1.26, 0.06, boisSombre(), 0, 0.5), f); }
  /** Le veille-cap : dalle d'ardoise a huit pans et aiguille en forme de plume. */
  function veilleCap(k = 1) { const d = rond(0.2, 0.22, 0.07, couleur('#4a5468'), 0, 0, 0, 8), a = bloc(0.05, 0.025, 0.3, lueur('#e08a44', 1.3), 0, 0.08), b = bloc(0.09, 0.02, 0.12, lueur('#ffbe78', 1.3), 0, 0.085, 0.05); a.rotation.y = b.rotation.y = 0.7; const g = groupe(d, a, b); g.scale.setScalar(k); return g; }
  const instruments = () => groupe(bloc(0.96, 0.08, 0.6, bois(), 0, 0.58), ...pieds(0.94, 0.58, 0.58), poser(veilleCap(1.1), -0.22, 0.66, 0.05), maille('secteur', () => boyau(arc(0.24, 0.72, 0.17, 10, 170, 9), 0.022, 5), laiton()), bloc(0.36, 0.03, 0.04, laiton(), 0.24, 0.68), rond(0.05, 0.05, 0.16, laiton(), 0.4, 0.66, -0.14, 7));

  const MODELES = { table, tabouret, plante, cheminee, etagere: () => etagere(), etagere2: () => etagere({ l: 2 }), bouteilles, comptoir, fenetre: MURS3D.fenetre, carte_murale: carteMurale, commode, lit, globe, cordages, jouets, affiches, tableau: contrats, hamac, hublot, lanterne_pendue, malle, instruments, pupitre: () => instruments() };
  /** Un tapis de l cases sur p, a plat : son motif vient de js/hd/tissage.js. */
  function tapis(t) {
    const m = new T.Mesh(K.geo(`tapis${t.l},${t.p}`, () => new T.PlaneGeometry(t.l, t.p)), K.materiau(TISSAGE.cleDe(t), () => new T.MeshLambertMaterial({ map: TISSAGE.texture(t), alphaTest: 0.5 }))); m.receiveShadow = true; m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return groupe(m);
  }

  return { MODELES, tableau, veilleCap, tapis };
})(THREE, TEXTURES, KIT, BATI, MURS3D, TISSAGE);
