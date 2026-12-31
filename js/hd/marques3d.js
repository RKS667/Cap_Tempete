// Marques au sol et jets des epreuves, rendu HD. Memes teintes que js/marques2d.js. Les figures sont gardees d'une image a l'autre.
var MARQUES3D = (function (T, X, K, MARQUES2D) {
  'use strict';

  const { TONS, JETS, branches, elan, estFigure, figurer } = MARQUES2D, ECLAT = 1.5;
  const RAYON = [{ haut: 0.045, large: 1.15, force: 0.5 }, { haut: 0.6, large: 0.44, force: 0.55 }, { haut: 0.6, large: 0.14, force: 1.7 }]; // un rayon : sa lueur au sol, son halo et son trait, a hauteur des miroirs ; en cases
  const hex = (rgb) => { const [r, g, b] = rgb.split(',').map(Number); return new T.Color(r / 255, g / 255, b / 255).convertSRGBToLinear(); };
  const DESSINS = {
    pave: (c, n) => { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, 0, n, n); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, n - 3, n - 3); }, bouche: (c, n) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(n / 2, n / 2, n * 0.36, 0, 7); c.fill(); },
    anneau: (c, n) => { c.strokeStyle = '#fff'; c.lineWidth = 4; [0.42, 0.26].forEach((r) => { c.beginPath(); c.arc(n / 2, n / 2, n * r, 0, 7); c.stroke(); }); }, trait: (c, n) => { const g = c.createLinearGradient(0, 0, 0, n); [[0, 0], [0.2, 0.14], [0.36, 0.52], [0.5, 1], [0.64, 0.52], [0.8, 0.14], [1, 0]].forEach(([k, v]) => g.addColorStop(k, `rgba(255,255,255,${v})`)); c.fillStyle = g; c.fillRect(0, 0, n, n); },
  };
  DESSINS.nappe = (c, n) => { const d = X.des(43); c.fillStyle = 'rgba(255,255,255,.82)'; c.fillRect(0, 0, n, n); for (let k = 0; k < 16; k++) { c.fillStyle = `rgba(255,255,255,${0.5 + d() * 0.5})`; c.fillRect(d() * n, Math.floor(d() * n), 3 + d() * 9, 1); } }; // de l'eau, sans bord : des reflets couches
  DESSINS.frange = (c, n) => { c.fillStyle = '#fff'; for (let x = 0; x < n; x += 2) { const a = x / n * Math.PI * 2, haut = n * (0.3 + 0.14 * Math.sin(a * 2) + 0.1 * Math.sin(a * 5 + 1)), bas = n * (0.7 + 0.12 * Math.sin(a * 3 + 2) + 0.08 * Math.sin(a * 7)); c.fillRect(x, haut, 2, bas - haut); if (x % 6 === 0) c.fillRect(x, bas + 3 + (x * 7) % 6, 2, 2); } }; // le bord d'ecume : une dentelle qui se raccorde d'une case a l'autre
  const dessin = (forme) => X.texture('marque' + forme, () => { const t = X.creerToile(48, 48); const c = t.getContext('2d'); if (estFigure(forme)) { c.fillStyle = '#fff'; figurer(c, forme, 48); } else DESSINS[forme](c, 48); return t; }, { repete: false });
  const plat = () => K.geo('dessusCase', () => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; }), debout = () => K.geo('jet', () => { const p = new T.PlaneGeometry(1, 1); p.translate(0, 0.5, 0); return p; });
  function colonne(brise) {
    const t = X.creerToile(48, 96), c = t.getContext('2d'), d = X.des(brise ? 31 : 17); if (brise) { [[9, 'rgba(255,255,255,.4)'], [4, '#fff']].forEach(([l, s]) => { const q = X.des(31); c.strokeStyle = s; c.lineWidth = l; c.beginPath(); c.moveTo(24, 96); for (let y = 82; y >= 0; y -= 14) c.lineTo(y < 10 ? 24 : 8 + q() * 32, y); c.stroke(); }); return t; }
    for (let y = 0; y < 96; y++) { const v = y / 96, l = 7 + (1 - v) * 15 + Math.sin(y * 0.5) * 2; for (let x = 0; x < 48; x += 2) { const e = Math.abs(x - 24) / l; if (e > 1 || d() < 0.18 * (1 - v)) continue; c.fillStyle = `rgba(255,255,255,${(1 - e * e) * (0.25 + v * 0.75)})`; c.fillRect(x, y, 2, 1); } } return t;
  }
  /** Le rayon de lumiere, d'un seul tenant d'un miroir a l'autre. Sa forme n'est refaite que s'il change de route. */
  function rayonner(scene, point) {
    const teinte = hex(TONS.rayon.teinte), m = new T.MeshBasicMaterial({ map: dessin('trait'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexColors: true }), q = new T.Mesh(new T.BufferGeometry(), m); let route = ''; q.frustumCulled = false; q.renderOrder = 3; q.visible = false; scene.add(q);
    function tracer(cases) {
      const pos = [], uv = [], ton = [], idx = [];
      cases.forEach((k) => branches(k).forEach(([dx, dy]) => RAYON.forEach(({ haut, large, force }) => {
        const a = point(k.x, k.y, haut), n = pos.length / 3, wx = dy * large / 2, wz = dx * large / 2; [[0, -1], [0, 1], [0.5, -1], [0.5, 1]].forEach(([u, s]) => { pos.push(a.x + dx * u + wx * s, a.y, a.z + dy * u + wz * s); uv.push(u, (s + 1) / 2); ton.push(teinte.r * force, teinte.g * force, teinte.b * force); }); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      })));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(ton, 3)); g.setIndex(idx); return g;
    }
    const maj = (cases, t, calme) => { const cle = cases.map((k) => k.x + ',' + k.y).join(' '); q.visible = cases.length > 0; if (cle !== route) { route = cle; q.geometry.dispose(); q.geometry = tracer(cases); } m.opacity = calme ? 0.92 : 0.9 + Math.sin(t * 5) * 0.08; };
    return { maj, liberer: () => { scene.remove(q); q.geometry.dispose(); m.dispose(); } };
  }
  /** point(x, y, haut) : place d'un point du plan dans la scene. */
  function creer(scene, point) {
    const mats = new Map(), sols = [], jets = [], rayon = rayonner(scene, point);
    const matiere = (cle, map, teinte, plus) => { if (!mats.has(cle)) mats.set(cle, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: hex(teinte).multiplyScalar(ECLAT), ...plus })); return mats.get(cle); };
    const prendre = (l, i, geo) => { if (!l[i]) { l[i] = new T.Mesh(geo(), undefined); l[i].renderOrder = 3; scene.add(l[i]); } l[i].visible = true; return l[i]; }, cacher = (l, n) => { for (let i = n; i < l.length; i++) l[i].visible = false; };
    function maj(toutes, colonnes, t, calme) {
      const marques = toutes.filter((m) => m.ton !== 'rayon'); rayon.maj(toutes.filter((m) => m.ton === 'rayon'), t, calme);
      marques.forEach((m, i) => { const q = TONS[m.ton], o = prendre(sols, i, plat); o.material = matiere('s' + m.ton, dessin(q.forme), q.teinte, { opacity: q.part }); o.position.copy(point(m.x, m.y, q.haut || 0.035)); o.scale.set(m.l || 1, 1, (m.p || 1) * (q.forme === 'frange' && !calme ? 1 + 0.22 * Math.sin(t * 1.7 + m.x * 1.9) : 1)); }); cacher(sols, marques.length);
      Object.entries(TONS).forEach(([ton, q]) => { const m = mats.get('s' + ton); if (m) m.opacity = q.part * (calme || q.fixe || ton === 'calme' || q.forme === 'nappe' || q.forme === 'frange' ? 1 : 0.84 + Math.sin(t * 6) * 0.16); });
      colonnes.forEach((j, i) => { const q = JETS[j.genre] || JETS.vapeur, o = prendre(jets, i, debout), e = elan(j.part); o.material = matiere('j' + j.genre, X.texture('jet' + (q.brise ? 'brise' : ''), () => colonne(q.brise), { repete: false }), q.brise ? q.coeur : q.bord, { side: T.DoubleSide, opacity: 0.92 }); o.position.copy(point(j.x, j.y, 0)); o.scale.set(q.brise ? (!calme && Math.floor(t * 18) % 2 ? 1.1 : -1.1) : 1.25, Math.max(0.01, q.haut * (q.brise ? 1 : e)), 1); }); cacher(jets, colonnes.length);
    }
    const liberer = () => { rayon.liberer(); [...sols, ...jets].forEach((o) => scene.remove(o)); mats.forEach((m) => m.dispose()); };
    return { maj, liberer };
  }
  return { creer };
})(THREE, TEXTURES, KIT, MARQUES2D);
