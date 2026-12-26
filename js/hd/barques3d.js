// Les petites embarcations : une coque de planches qui se chevauchent, des bancs, des rames, et parfois un mat et sa voile. Globale BARQUES3D.
var BARQUES3D = (function (T, K) {
  'use strict';

  // Tout est construit a la demande, avec les outils des grands navires (js/hd/flotte3d.js), qui se chargent plus tard.
  const COQUE = { l: 1.8, w: 0.36, h: 0.36, avant: 0.22, arriere: 0.1, poupe: 0.62, nez: 0.56, rentre: 0.02, elan: 0.14, quille: 0.16 }, VIRURES = 5, CALE = 0.1, PLACE_MAT = 0.2; // en cases ; CALE : ce que la coque enfonce sous son point de pose ; PLACE_MAT : du milieu vers la proue
  const BOIS = ['#573622', '#7a4f2e', '#946238', '#ab7644'], SOMBRE = ['#3d281c', '#573a26', '#6c4a30', '#80593a'], CLAIR = ['#9a6c3c', '#c08d52', '#d3a466', '#e4bd80'];
  const PEINTURES = [['#6b1f1c', '#963129', '#b0423a', '#c85b4a'], ['#1f3d63', '#2c5a8a', '#3b74a8', '#5a93c4'], ['#1f4d3c', '#2f6f52', '#428a66', '#62a67f'], ['#8a6420', '#b98a30', '#d2a544', '#e6c268']], CREME = ['#a8946a', '#d8c69a', '#e8dab4', '#f4ebcf'];
  const VOILE = { l: 40, h: 44, raie: 9, rouge: 3 }; // en pixels : une raie rouge toutes les neuf lignes

  const cousus = new Map();
  /** Une embarcation deja montee se reprend telle quelle : une figure par matiere, et rien a rendre en partant. */
  function coudre(cle, faire) {
    if (!cousus.has(cle)) cousus.set(cle, ZONE3D.fondre(faire()).children.map((m) => [m.geometry, m.material])); const q = new T.Group();
    cousus.get(cle).forEach(([g, m]) => { const f = new T.Mesh(g, m); f.castShadow = f.receiveShadow = true; q.add(f); }); return q;
  }

  // --- la coque et ce qu'elle contient --------------------------------------------------------------
  /** La coque ouverte : le bordage, la peau du dedans, ses cotes, ses bancs, la lisse et l'etrave. */
  function coque(sorte) {
    const { galbe, nappe, tube, planche, V } = FLOTTE3D, g = galbe(COQUE), q = new T.Group(), peint = PEINTURES[sorte], cle = 'chaloupecoque', dedans = (u, v, cote) => { const p = g.point(u, v, cote, -0.026); p.z = cote * Math.max(0, cote * p.z); return p; };
    [-1, 1].forEach((cote) => {
      for (let i = 0; i < VIRURES; i++) q.add(nappe(`${cle}v${cote}${i}`, 20, 1, (u, v) => g.point(u, (i + v) / VIRURES, cote, 0.02 * (1 - v)), planche(i === VIRURES - 1 ? peint : i === VIRURES - 2 ? CREME : i % 2 ? BOIS : SOMBRE, 60, 4)));
      q.add(tube(`${cle}lisse${cote}`, (u) => { const p = g.point(u, 1, cote, -0.004); p.y += 0.012; return p; }, 0.03, planche(CLAIR, 60, 5), 24));
      const { x, y, z } = g.point(0.44, 1, cote); q.add(K.bloc(0.09, 0.05, 0.05, K.couleur('#4a3022'), x, y + 0.02, z), K.bloc(0.02, 0.09, 0.02, K.couleur('#3a3f48'), x, y + 0.05, z)); // la dame de nage
    });
    q.add(nappe(cle + 'peau', 18, 8, (u, w) => { const p = dedans(0.03 + u * 0.93, Math.max(0.06, Math.abs(w - 0.5) * 1.96), w < 0.5 ? -1 : 1); p.y += 0.018; return p; }, planche(SOMBRE, 60, 26)));
    q.add(nappe(cle + 'fond', 12, 2, (u, w) => { const k = 0.1 + u * 0.74, p = dedans(k, 0.34, 1); return V(p.x, 0.115, p.z * (w * 2 - 1)); }, planche(BOIS, 46, 14)));
    [0.14, 0.27, 0.4, 0.53, 0.66, 0.78].forEach((u, i) => q.add(tube(`${cle}cote${i}`, (t) => { const w = t * 2 - 1, p = dedans(u, Math.max(0.1, Math.abs(w) * 0.95), w < 0 ? -1 : 1); if (Math.abs(w) < 0.1) p.z *= Math.abs(w) / 0.1; p.y += 0.02; return p; }, 0.014, planche(BOIS, 30, 4), 14)));
    [0.05, 0.3, 0.52, 0.75].forEach((u, i) => { const p = dedans(u, 0.72, 1); q.add(K.bloc(i ? 0.15 : 0.2, 0.034, Math.round(p.z * 196) / 100, planche(CLAIR, 8, 24), p.x + (i ? 0 : 0.06), p.y, 0)); });
    const fin = g.point(0, 1, 1); q.add(nappe(cle + 'tableau', 1, 5, (u, v) => { const p = g.point(0, v, 1); return V(p.x - 0.004, p.y, p.z * (u * 2 - 1)); }, planche(peint, 24, 12)), K.bloc(0.05, 0.05, Math.round(fin.z * 200) / 100, planche(CLAIR, 8, 24), fin.x, fin.y - 0.02, 0));
    q.add(tube(cle + 'etrave', (u) => { const k = Math.min(1, u * 1.12), p = g.point(1, k, 1); return V(p.x + 0.014, p.y + Math.max(0, u * 1.12 - 1) * 0.5, 0); }, 0.034, planche(CLAIR, 24, 5), 10)); return q;
  }
  /** Une rame, couchee dans la barque : le manche vers la poupe, la pelle vers la proue. */
  function rame(z, biais) {
    const { tendre, planche } = FLOTTE3D, m = planche(CLAIR, 40, 4), q = new T.Group(); q.add(tendre('rame', [-0.62, 0.3, 0], [0.5, 0.33, 0], m, 0.017), K.bloc(0.3, 0.018, 0.095, m, 0.62, 0.325, 0)); q.position.z = z; q.rotation.y = biais; return q;
  }
  function cordage(x, y, z) { const { tube, planche, V } = FLOTTE3D, m = planche(CREME, 30, 4), q = new T.Group(); q.add(tube('glene', (u) => { const a = u * Math.PI * 6, r = 0.1 - Math.floor(u * 3) * 0.018; return V(Math.cos(a) * r, 0.02 + u * 0.06, Math.sin(a) * r); }, 0.016, m, 30)); q.position.set(x, y, z); return q; }
  function seau(x, y, z) { const fer = K.couleur('#4a4f58'), corps = new T.Mesh(K.geo('seaubarque', () => { const c = new T.CylinderGeometry(0.075, 0.056, 0.13, 10); c.translate(0, 0.065, 0); return c; }), FLOTTE3D.planche(BOIS, 20, 6)), q = K.groupe(corps, K.bloc(0.155, 0.018, 0.155, fer, 0, 0.1)); q.position.set(x, y, z); return q; }
  /** Un filet en tas, et ses flotteurs de liege. */
  function filet(x, y, z) {
    const { nappe, peinte, V } = FLOTTE3D, m = peinte('filetbarque', 26, 14, (c) => { for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) { c.fillStyle = (i + j) % 4 === 0 || (i - j + 28) % 4 === 0 ? '#c9b68a' : '#5b4a34'; c.fillRect(i, j, 1, 1); } }), q = new T.Group();
    q.add(nappe('tasfilet', 12, 4, (u, v) => { const a = u * Math.PI * 2, r = 0.19 * Math.cos(v * Math.PI / 2) * (1 + Math.sin(a * 3) * 0.16); return V(Math.cos(a) * r * 1.2, Math.sin(v * Math.PI / 2) * 0.14 * (1 + Math.sin(a * 2 + 1) * 0.2), Math.sin(a) * r); }, m)); [[0.16, 0.05, 0.1], [-0.14, 0.07, 0.11], [0.04, 0.13, 0.05], [-0.05, 0.1, -0.12]].forEach(([i, j, k]) => q.add(K.bloc(0.055, 0.055, 0.055, K.couleur('#d9743a'), i, j, k))); q.position.set(x, y, z); return q;
  }
  const CHARGES = [() => [rame(0.1, 0.05), rame(-0.1, -0.03), cordage(0.6, 0.18, 0)], () => [rame(0.13, 0.02), filet(0.12, 0.11, -0.04), seau(-0.36, 0.11, 0.08)], () => [rame(-0.12, 0.04), seau(0.12, 0.11, 0.06), cordage(-0.36, 0.11, -0.02)], () => [filet(-0.34, 0.11, 0), filet(0.12, 0.11, 0.02), cordage(0.6, 0.18, 0)]];
  const poser = (q) => { q.position.y = -CALE; return K.groupe(q); }, reste = (g, n) => ((Math.round(g) % n) + n) % n;
  /** Une barque a rames. g : ce qui la distingue des autres. */
  const barque = (g = 0) => { const sorte = reste(g, PEINTURES.length), charge = reste(g * 3 + 1, CHARGES.length); return poser(coudre(`barque${sorte}${charge}`, () => K.groupe(coque(sorte), ...CHARGES[charge]()))); };

  // --- le voilier : celui qui attend l'equipage --------------------------------------------------------
  const toile = () => FLOTTE3D.peinte('voilebarque', VOILE.l, VOILE.h, (c) => {
    const { l, h } = VOILE;
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const rouge = y % VOILE.raie < VOILE.rouge, couture = x % 13 === 0, n = (x * 7 + y * 13 + (x * y) % 11) % 17; c.fillStyle = rouge ? (couture ? '#8f2b1b' : n < 3 ? '#b23a24' : n > 14 ? '#dc5a3c' : '#c94429') : couture ? '#cdb98d' : n < 3 ? '#e2d2aa' : n > 14 ? '#fbf3dc' : '#f1e5c9'; c.fillRect(x, y, 1, 1); }
    c.fillStyle = '#dcc794'; c.fillRect(24, 28, 7, 7); c.fillStyle = '#a58b58'; [[24, 28], [26, 28], [28, 28], [30, 28], [24, 34], [26, 34], [28, 34], [30, 34], [24, 31], [30, 31]].forEach(([x, y]) => c.fillRect(x, y, 1, 1)); // une piece recousue
    c.fillStyle = '#8a7447'; for (let x = 4; x < l; x += 6) c.fillRect(x, h - 11, 1, 4); c.fillStyle = '#b59f74'; c.fillRect(0, 0, l, 1); c.fillRect(0, h - 1, l, 1); c.fillRect(0, 0, 1, h); c.fillRect(l - 1, 0, 1, h);
  });
  /** La voile et ses deux perches, autour du mat : elle tourne sans la coque. */
  function greement() {
    const { nappe, tendre, planche, V } = FLOTTE3D, bois = planche(BOIS, 34, 4), [amure, ecoute, gorge, pic] = [[-0.03, 0.5], [-0.96, 0.46], [-0.03, 1.3], [-0.74, 1.8]], m = (a, b, k) => a + (b - a) * k;
    const f = (u, v) => V(m(m(ecoute[0], amure[0], u), m(pic[0], gorge[0], u), v), m(m(ecoute[1], amure[1], u), m(pic[1], gorge[1], u), v), Math.sin(Math.PI * u) * Math.sin(Math.PI * (v * 0.86 + 0.1)) * 0.17);
    return K.groupe(nappe('toilebarque', 12, 10, f, toile()), tendre('gui', [0.02, 0.48, 0], [-1.02, 0.43, 0], bois, 0.024), tendre('corne', [0.02, 1.3, 0], [-0.8, 1.86, 0], bois, 0.021));
  }
  function mature() {
    const { nappe, tendre, planche, debout, V } = FLOTTE3D, corde = K.couleur('#5a4632'), haut = 1.98, x = PLACE_MAT, mat = new T.Mesh(K.geo('matbarque', () => { const c = new T.CylinderGeometry(0.022, 0.038, haut - 0.1, 8); c.translate(0, haut / 2 + 0.05, 0); return c; }), planche(BOIS, 6, 60));
    const foc = nappe('focbarque', 6, 8, (u, v) => { const bas = [0.05 + u * 0.68, 0.46 + u * 0.06], pointe = [0.04, 1.62]; return V(bas[0] + (pointe[0] - bas[0]) * v, bas[1] + (pointe[1] - bas[1]) * v, Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 0.09); }, toile());
    const fanion = nappe('fanionbarque', 8, 2, (u, v) => V(-u * 0.42, (v - 0.5) * 0.2 * (1 - u) - 0.03 * u, Math.sin(u * 6) * 0.045), K.materiau('fanionbarque', () => new T.MeshLambertMaterial({ color: '#c94429', side: T.DoubleSide })));
    return K.groupe(debout(mat, x, 0, 0), debout(foc, x, 0, 0), debout(fanion, x, haut + 0.02, 0), tendre('etai', [x, 1.72, 0], [1, 0.6, 0], corde, 0.008), tendre('pataras', [x, 1.9, 0], [-0.9, 0.46, 0], corde, 0.008), ...[-1, 1].map((c) => tendre('hauban' + c, [x, 1.6, 0], [x - 0.12, 0.4, c * 0.33], corde, 0.008)));
  }
  /** Une chaloupe a voile. `userData.voile` : la voile, a tourner vers nous. */
  function voilier(g = 0) {
    const q = K.groupe(coudre('chaloupe' + reste(g, PEINTURES.length), () => K.groupe(coque(reste(g, PEINTURES.length)), rame(0.13, 0.03), cordage(0.6, 0.18, 0), seau(-0.36, 0.11, 0.08), mature()))), voile = K.groupe(coudre('voilechaloupe', greement)); voile.position.x = PLACE_MAT; voile.rotation.y = -0.3; q.add(voile); const p = poser(q); p.userData.voile = voile; return p;
  }

  // --- a quai ---------------------------------------------------------------------------------------------
  const OUVERTE = 0.42, BIAIS = 0.09, GITE = 0.17, FLOTTENT = { bateau: true, barque: true }; // OUVERTE : ce que la barque avance vers la mer quand la terre la serre ; BIAIS : au large, elle n'est jamais tout a fait droite ; GITE : tiree au sec, elle penche sur un flanc
  const embarcation = (o) => FLOTTENT[o.genre] || FLOTTENT[o.meuble] || FLOTTENT[o.modele] || false;
  /** Comment se range la barque o : la proue vers la mer si des quais la serrent. { tour, dx, dz }, en radians et en cases. */
  function amarrer(R, o) {
    const l = o.l || 1, eau = (dx, dy) => R.haut(o.x + (dx > 0 ? l - 1 + dx : dx), o.y + dy) === null, [ouest, est, nord, sud] = [eau(-1, 0), eau(1, 0), eau(0, -1), eau(0, 1)], biais = (((o.x * 7 + o.y * 13) % 5) - 2) * BIAIS / 2;
    if (R.haut(o.x, o.y) !== null) return { tour: biais * 2, dx: 0, dz: 0, gite: GITE }; if (ouest && est) return { tour: biais, dx: 0, dz: 0 }; if (sud && !ouest && !est) return { tour: -Math.PI / 2 + biais, dx: 0, dz: OUVERTE }; if (nord && !ouest && !est) return { tour: Math.PI / 2 + biais, dx: 0, dz: -OUVERTE };
    if (est) return { tour: biais, dx: OUVERTE, dz: 0 }; if (ouest) return { tour: Math.PI + biais, dx: -OUVERTE, dz: 0 }; return { tour: biais, dx: 0, dz: 0 };
  }
  /** Tourne le modele q comme `amarrer` le dit ; la voile, elle, reste tournee vers nous. */
  function ranger(R, o, q) { const { tour, dx, dz, gite = 0 } = amarrer(R, o), { voile } = q.userData; q.rotation.set(gite, tour, 0); q.position.x += dx; q.position.z += dz; if (voile) voile.rotation.y = -tour - 0.3; return q; }
  /** Le tour de la coque sur l'eau, pour l'ecume : [x1, z1, x2, z2], en cases du plan. */
  function flottaison(R, o) {
    const { tour, dx, dz } = amarrer(R, o), n = 10, x = o.x + ((o.l || 1) - 1) / 2 + dx, y = o.y + dz, p = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI * 2, u = Math.cos(a) * COQUE.l * 0.42, v = Math.sin(a) * COQUE.w * 0.7; return [x + u * Math.cos(tour) + v * Math.sin(tour), y - u * Math.sin(tour) + v * Math.cos(tour)]; }); return Array.from({ length: n }, (_, k) => [...p[k], ...p[k + 1]]);
  }

  return { CALE, barque, voilier, embarcation, amarrer, ranger, flottaison };
})(THREE, KIT);
