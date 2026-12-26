// Petite vie d'une zone : fumee des cheminees, oiseaux de mer, papillons. Rien de tout cela ne gene la marche.
var VIE3D = (function (T, X, K) {
  'use strict';

  const BOUFFEES = 7, DUREE_FUMEE = 7.5, OPAQUE = 0.66, NUAGES = 3, OISEAUX = 4, PAPILLONS = 5; // DUREE_FUMEE : en secondes ; OPAQUE : la fumee laisse toujours voir derriere ; NUAGES : formes differentes

  const TOILE = { l: 34, h: 30 }, VOLUTES = ['#8f8a96', '#b4aeb6', '#d6d0d2', '#f2eee8'];
  /** Une bouffee : plusieurs volutes, le jour en haut a gauche, et un bord qui s'effiloche en pointilles. */
  function volute(k) {
    const d = X.des(k * 29 + 3), boules = Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + d() * 0.5, e = i ? 0.45 + d() * 0.55 : 0; return { x: 17 + Math.cos(a) * e * 9, y: 15 + Math.sin(a) * e * 7, r: i ? 4 + d() * 3.6 : 8 }; }), tons = VOLUTES.map(X.rvb), t = X.creerToile(TOILE.l, TOILE.h), c = t.getContext('2d'), im = c.createImageData(TOILE.l, TOILE.h);
    for (let y = 0; y < TOILE.h; y++) for (let x = 0; x < TOILE.l; x++) {
      let plein = 0, jour = 0; boules.forEach((b) => { const u = (x - b.x) / b.r, v = (y - b.y) / b.r, q = 1 - u * u - v * v; if (q > plein) { plein = q; jour = -u * 0.5 - v * 0.8; } }); const trame = X.BAYER[(y % 4) * 4 + x % 4]; if (plein + trame * 0.42 < 0.2) continue;
      const ton = tons[Math.max(0, Math.min(3, Math.round(1.8 + jour * 1.5 + trame * 0.8)))], i = (y * TOILE.l + x) * 4; [0, 1, 2].forEach((n) => { im.data[i + n] = ton[n]; }); im.data[i + 3] = plein > 0.42 ? 255 : 170;
    }
    c.putImageData(im, 0, 0); return t;
  }
  function bouffee(k) {
    const m = new T.Mesh(K.geo('bouffee', () => new T.PlaneGeometry(TOILE.l / K.DENSITE, TOILE.h / K.DENSITE)), new T.MeshLambertMaterial({ map: X.texture('volute' + k, () => volute(k), { repete: false }), transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 2; return m; // chacune sa matiere : elles ne s'effacent pas ensemble
  }
  /** points : sorties de cheminee, dans le monde. */
  function fumer(scene, points) {
    const l = points.flatMap((p, i) => Array.from({ length: BOUFFEES }, (_, k) => { const m = bouffee((i + k) % NUAGES); scene.add(m); return { m, p, retard: (k / BOUFFEES + i * 0.13) % 1, penche: (k * 2.4 + i) % 6.28 }; }));
    const animer = (t) => l.forEach(({ m, p, retard, penche }) => { const v = (t / DUREE_FUMEE + retard) % 1; m.scale.setScalar(0.34 + Math.sqrt(v) * 1.15); m.material.opacity = OPAQUE * Math.min(1, v * 7) * (1 - v) ** 1.3; m.rotation.z = Math.sin(penche + v * 1.4) * 0.35; m.position.set(p[0] + v * v * 1.5 + Math.sin(v * 6 + penche) * 0.08, p[1] + 0.06 + v * 2.3, p[2] + (penche - 3) * 0.02); });
    return { animer, liberer: () => l.forEach(({ m }) => m.material.dispose()) };
  }

  const oiseau = (pose) => K.panneau('oiseau' + pose, 30, 16, (c) => { const ailes = pose ? [[2, 11], [6, 9], [10, 8], [15, 9], [20, 8], [24, 9], [28, 11]] : [[2, 3], [6, 4], [10, 7], [15, 9], [20, 7], [24, 4], [28, 3]]; c.strokeStyle = '#4a5468'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); ailes.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.strokeStyle = '#fbfbf4'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fbfbf4'; c.fillRect(12, 8, 6, 4); c.fillStyle = '#eba53c'; c.fillRect(18, 9, 2, 1); });
  /** Mouettes qui tournent au-dessus de l'eau, et d'autres au loin, dans le ciel. nord : le bout de la terre, ou undefined sans horizon. */
  function voler(scene, { x, z, nord }) {
    const l = Array.from({ length: OISEAUX }, (_, i) => { const poses = [oiseau(0), oiseau(1)]; poses.forEach((m) => { m.castShadow = false; scene.add(m); }); return { poses, i }; });
    return (t) => l.forEach(({ poses, i }) => { const a = t * (0.16 + i * 0.03) + i * 1.9, r = 4.5 + i * 1.7, plane = Math.sin(t * 0.7 + i) > 0.2, k = plane ? 1 : Math.floor(t * 5 + i) % 2; poses.forEach((m, n) => { m.visible = n === k; const loin = nord !== undefined && i; m.position.set((loin ? (i - 2) * 6 : x) + Math.cos(a) * r * 1.6, (loin ? 4.2 : 4.6) + Math.sin(t * 0.5 + i) * 0.4 + i * 0.45, (loin ? nord + 3 : z) + Math.sin(a) * r * (loin ? 0.2 : 0.55)); m.scale.set(Math.sin(a) > 0 ? -0.8 : 0.8, 0.8, 1); }); });
  }

  const AILES = ['#f4c84a', '#ff9a7a', '#b9d8ff'];
  /** lieux : massifs et prairies ou ils volettent. */
  function voleter(scene, lieux) {
    const l = lieux.slice(0, PAPILLONS).map((p, i) => { const m = K.panneau('papillon' + i % 3, 9, 7, (c) => { c.fillStyle = AILES[i % 3]; c.fillRect(0, 1, 4, 5); c.fillRect(5, 1, 4, 5); c.fillStyle = '#5a3a2a'; c.fillRect(4, 1, 1, 6); }); m.castShadow = false; scene.add(m); return { m, p, i }; });
    return (t) => l.forEach(({ m, p, i }) => { m.position.set(p[0] + Math.sin(t * 0.6 + i * 2) * 0.9 + Math.sin(t * 2.3 + i) * 0.16, p[1] + 0.55 + Math.sin(t * 1.9 + i * 3) * 0.22, p[2] + Math.cos(t * 0.5 + i) * 0.5); m.scale.set(Math.abs(Math.sin(t * 11 + i)) * 0.9 + 0.12, 1, 1); });
  }

  /** o : { cheminees, large: { x, z } ou null, fleurs }. Renvoie { animer(secondes), liberer }. */
  function peupler(scene, { cheminees, large, fleurs }) { const fumees = fumer(scene, cheminees), l = [fumees.animer, large ? voler(scene, large) : null, voleter(scene, fleurs)].filter(Boolean); return { animer: (t) => l.forEach((f) => f(t)), liberer: fumees.liberer }; }
  return { peupler };
})(THREE, TEXTURES, KIT);
