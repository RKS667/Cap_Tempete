// Le dragon numero 13, gardien de Punk Hazard, cree par Vegapunk : ecailles rouges, long cou, quatre pattes trapues, ailes et cornes en arriere (chapitre 655 du manga). Globale DRAGONFEU3D.
// monter(POSE) le construit dans n'importe quelle pose : le jeu en montre deux, et recherche/outils/dragonfeu.cjs photographie les autres pour ses images de combat.
var DRAGONFEU3D = (function (T, K, B, LOGIS, DECOUPE3D, BETES3D) {
  'use strict';

  const { groupe, couleur, lueur } = K, { surface } = LOGIS, { oeuf } = DECOUPE3D, { repeter, courbe, peau, pointe, lame, planter, crane, dents } = BETES3D.ATELIER;
  const suivre = (pts) => FLOTTE3D.suivre(pts), noir = () => couleur('#1c1420'), v3 = (p) => new T.Vector3(...p);
  const ROUGE = ['#5c1820', '#8c2828', '#bc4438', '#ec8c68'], VENTRE = ['#c89860', '#ecc488', '#fce4b4', '#fffae0'], PEAU = ['#6c1c28', '#a03430', '#d85c3c', '#ffa058'], CORNE = ['#b09c7c', '#dccca4', '#f8ecc8', '#ffffff'];
  const matieres = () => { const aile = surface('cuir', PEAU, 662); aile.side = T.DoubleSide; return { m: surface('ecailles', ROUGE, 660), v: surface('ecailles', VENTRE, 661), aile, corne: surface('fibres', CORNE, 663) }; };
  const HAUT = new T.Vector3(0, 1, 0), DROIT = new T.Vector3(-0.2, 1, 0).normalize(), GROSSEURS = [0.05, 0.2, 0.42, 0.86, 1.24, 1.3, 1.02, 0.66, 0.52, 0.46]; // du bout de la queue a la tete

  // --- le corps -----------------------------------------------------------------------------------------------------
  /** Une patte : ses os sont des points [x, y, z] de la hanche a la cheville, z du cote s ; elle finit par un pied et trois griffes. gros : sa grosseur en haut. */
  function patte(cle, s, os, gros, { m, corne }, tourne = 0) {
    const pts = os.map(([x, y, z]) => [x, y, z * s]), [cx, cy, cz] = pts[pts.length - 1], pied = groupe(oeuf(gros * 0.56, m, [1.5, 0.66, 1.1], gros * 0.34, gros * 0.04, 0), ...[-1, 0, 1].map((i) => pointe(`dfgriffe${cle}${s}${i}`, [[gros * 0.8, gros * 0.12, i * gros * 0.38], [gros * 1.24, gros * 0.2, i * gros * 0.46], [gros * 1.62, -gros * 0.2, i * gros * 0.5]], gros * 0.2, corne, { n: 8, force: 0.6 })));
    pied.position.set(cx, cy, cz); pied.rotation.y = tourne; const [[hx, hy, hz], [gx, gy, gz]] = pts, hanche = oeuf(gros, m, [1.24, 1.5, 0.6], hx * 0.86 + gx * 0.14, hy * 0.94 + gy * 0.06, hz * 0.8); return groupe(hanche, peau(`df${cle}${s}`, suivre(pts), courbe([gros * 1.04, gros * 0.96, gros * 0.62, gros * 0.42, gros * 0.46]), 2.4, m, { cotes: 14, dos: new T.Vector3(0.3, 0.2, 1).normalize() }), pied);
  }
  /**
   * Une aile de chauve-souris. os : [epaule, coude, poignet] ; bouts : le bout des quatre doigts, puis la ou la peau rejoint le flanc. z du cote s.
   * La peau est tendue d'un doigt a l'autre, et se creuse entre eux.
   */
  function aile(cle, s, { os, bouts, creux = 0.24 }, { m, aile: cuir, corne }) {
    const la = ([x, y, z]) => v3([x, y, z * s]), bras = os.map(la), poignet = bras[2], fins = bouts.map(la), vers = (i) => (i === 5 ? [...bras].reverse() : [poignet, poignet.clone().lerp(fins[i], 0.5).add(v3([0, i > 3 ? 0 : 0.3, 0.16 * s])), fins[i]]).map((p) => p.toArray()), rayons = repeter(6, (i) => suivre(vers(i)));
    const pans = repeter(5, (i) => FLOTTE3D.nappe(`dfaile${cle}${s}${i}`, 12, 10, (u, w) => { const c = Math.sin(u * Math.PI) * w; return rayons[i](w).lerp(rayons[i + 1](w), u).lerp(poignet, i < 4 ? c * creux : 0).add(v3([0, 0, -0.3 * s * c])); }, cuir));
    return groupe(...pans, FLOTTE3D.tube(`dfbras${cle}${s}`, suivre(os.map(([x, y, z]) => [x, y, z * s])), (u) => 0.34 - u * 0.16, m, 16), oeuf(0.24, m, [1, 1, 1], ...poignet.toArray()), ...repeter(4, (i) => pointe(`dfdoigt${cle}${s}${i}`, vers(i), 0.16, m, { n: 14, force: 0.42 })), pointe(`dfserre${cle}${s}`, [poignet.toArray(), poignet.clone().add(v3([0.3, 0.44, 0.1 * s])).toArray(), poignet.clone().add(v3([0.72, 0.5, 0.14 * s])).toArray()], 0.15, corne, { n: 8 }));
  }

  // --- la tete ------------------------------------------------------------------------------------------------------
  /** Tournee vers +x. ouvre : l'angle de sa machoire ; oeil : 1 ouvert, 0 ferme ; langue : ses points, si elle sort ; feu : une lueur au fond de la gorge. */
  function tete(cle, { ouvre = 0.2, oeil = 1, langue = null, feu = 0 }, { m, v, corne }) {
    const haut = [[-1, -0.42, 0.56, 0.6], [-0.45, -0.28, 0.82, 0.76], [0.1, -0.14, 0.76, 0.72], [0.7, 0, 0.5, 0.54], [1.3, 0.04, 0.42, 0.48], [1.85, 0.04, 0.46, 0.46], [2.2, 0.1, 0.32, 0.22]], bas = [[-0.3, -0.34, 0.06, 0.54], [0.3, -0.36, -0.02, 0.52], [0.9, -0.34, -0.06, 0.42], [1.45, -0.32, -0.08, 0.38], [1.86, -0.24, -0.08, 0.18]], chair = couleur('#8c2438');
    const yeux = [-1, 1].map((s) => { const g = oeil ? groupe(oeuf(0.17, lueur('#ffd23c', 1.25), [1.35, 0.8, 0.5], 0, 0, 0), oeuf(0.075, noir(), [0.5, 1.6, 0.5], 0.05, 0, s * 0.07), oeuf(0.28, m, [1.4, 0.42, 0.66], -0.04, 0.16, 0)) : groupe(oeuf(0.2, m, [1.4, 0.8, 0.5], 0, 0, 0), pointe(`dfpaupiere${s}`, [[-0.24, -0.03, s * 0.1], [0, -0.1, s * 0.13], [0.24, -0.02, s * 0.1]], 0.035, noir(), { n: 6, force: 0.3 })); g.position.set(0.44, 0.4, s * 0.56); g.rotation.set(s * 0.16, s * -0.22, -0.32); return g; });
    const machoire = groupe(crane('dfbas', bas, v), crane('dfgorge', bas.map(([x, , h, l]) => [x * 0.97, h - 0.05, h + 0.05, l * 0.84]), chair), ...dents('dfb', 8, 0.5, 1.72, (u) => 0.41 - u * 0.2, () => -0.05, 1, 0.26, 0.06), ...(langue ? [pointe('dflangue' + cle, langue, 0.2, couleur('#d85468'), { force: 0.34 })] : []), ...repeter(3, (i) => pointe('dfmenton' + i, [[0.9 + i * 0.3, -0.3, 0], [0.8 + i * 0.3, -0.56 + i * 0.04, 0]], 0.09, corne, { n: 5 }))); machoire.position.set(-0.2, -0.26, 0); machoire.rotation.z = -ouvre;
    return groupe(crane('dfhaut', haut, m), crane('dfpalais', haut.map(([x, b, , l]) => [x * 0.95, b - 0.05, b + 0.1, l * 0.84]), chair), machoire, ...yeux, ...(feu ? [oeuf(0.3, lueur('#ffb040', 2.2), [1.2, 0.8, 1], 0.5, -0.3, 0)] : []), ...dents('dfh', 9, 0.4, 2, (u) => 0.46 - u * 0.12, (u) => 0.03 + u * 0.04, -1, 0.32, 0.068),
      ...[-1, 1].flatMap((s) => [pointe('dfcorne' + s, [[-0.42, 0.64, s * 0.42], [-1.1, 1.1, s * 0.66], [-1.9, 1.34, s * 0.8], [-2.7, 1.2, s * 0.76]], 0.27, corne, { n: 22, force: 0.62 }), pointe('dfjoue' + s, [[-0.7, 0.02, s * 0.6], [-1.2, 0.02, s * 0.92], [-1.66, 0.16, s * 1.04]], 0.18, m, { n: 10, force: 0.62 }), pointe('dfjoueb' + s, [[-0.66, -0.3, s * 0.5], [-1.06, -0.46, s * 0.74], [-1.4, -0.46, s * 0.82]], 0.13, m, { n: 9, force: 0.62 }), oeuf(0.14, m, [1.2, 0.8, 0.9], 2, 0.42, s * 0.24), oeuf(0.055, noir(), [1.2, 0.8, 0.6], 2.12, 0.46, s * 0.28)]),
      ...repeter(4, (i) => pointe('dfnez' + i, [[0.24 + i * 0.4, 0.66 - i * 0.08, 0], [0.12 + i * 0.4, 0.98 - i * 0.12, 0]], 0.11, corne, { n: 5 })));
  }
  /** Les jambes de Kinemon, plantees la tete en bas : un hakama, deux mollets, deux sandales. */
  function jambes() {
    const tissu = couleur('#3c4868'), chair = couleur('#e8b48c'), paille = couleur('#c8a058'), une = (s) => { const g = groupe(FLOTTE3D.tube('dfkine' + s, suivre([[0, -0.1, s * 0.12], [0.06 * s, 0.3, s * 0.24], [0.12 * s, 0.62, s * 0.2]]), (u) => 0.2 + u * 0.05, tissu, 10), FLOTTE3D.tube('dfmollet' + s, suivre([[0.12 * s, 0.56, s * 0.2], [0.1 * s, 0.82, s * 0.2], [0.1 * s, 1.02, s * 0.2]]), (u) => 0.105 - u * 0.03, chair, 8), oeuf(0.13, chair, [1.6, 0.6, 0.8], 0.1 * s + 0.1, 1.08, s * 0.2), oeuf(0.16, paille, [1.6, 0.26, 0.86], 0.1 * s + 0.1, 1.17, s * 0.2)); return g; }, [g, d] = [une(-1), une(1)];
    const q = groupe(oeuf(0.26, couleur('#e8e0d0'), [1.1, 0.5, 1.1], 0, 0.02, 0), g, d); q.userData.battre = (t) => { g.rotation.z = Math.sin(t * 7) * 0.34; d.rotation.z = Math.sin(t * 7 + 2) * 0.34; }; return q;
  }

  // --- ses poses ----------------------------------------------------------------------------------------------------
  const DEBOUT = [[1.5, 2.6, 0.7], [1.75, 1.7, 1], [1.35, 0.9, 1.06], [1.65, 0.28, 1.08]], APPUI = [[-1.7, 2.2, 0.8], [-1.05, 1.3, 1.26], [-2.05, 0.8, 1.24], [-1.75, 0.3, 1.24]];
  const LEVEES = { os: [[0.7, 3.1, 0.6], [-0.1, 4.2, 1.1], [0.5, 5.4, 1.5]], bouts: [[-0.5, 7.1, 1.9], [-2.3, 6.9, 2.2], [-3.9, 5.8, 2.1], [-4.4, 4.3, 1.7], [-1.9, 3, 0.7]] };
  const GARDE = { cle: 'garde', ligne: [[-6.6, 0.2, 1.4], [-5.6, 0.26, 0.9], [-4.2, 0.62, 0.3], [-2.8, 1.5, 0], [-1.4, 2.2, 0], [0.2, 2.4, 0], [1.6, 2.66, 0], [2.6, 3.3, 0], [3.1, 4, 0], [3.9, 4.4, 0]], tete: [4.3, 4.45, 0, 0, -0.2], gueule: { ouvre: 0.42, langue: [[0.2, -0.02, 0], [0.9, 0.06, 0.05], [1.6, -0.02, 0], [2.1, 0.12, 0.05]] }, avant: DEBOUT, arriere: APPUI, ailes: [LEVEES, LEVEES] };
  /** Abattu : couche sur le ventre, le cou par terre, la langue qui pend, une aile etalee devant lui et l'autre affaissee sur son dos. */
  const ABATTU = { cle: 'abattu', ligne: [[-6.4, 0.14, 1.9], [-5.6, 0.24, 1.3], [-4.3, 0.46, 0.5], [-2.9, 0.92, 0.1], [-1.4, 1.2, 0], [0.2, 1.2, 0], [1.7, 0.94, -0.1], [2.8, 0.6, -0.36], [3.7, 0.5, -0.6], [4.4, 0.52, -0.6]], tete: [4.9, 0.7, -0.62, 0.12, -0.12, 0.2], gueule: { ouvre: 0.3, oeil: 0, langue: [[0.4, -0.04, 0], [1.2, 0.04, -0.2], [1.8, -0.02, -0.5], [2.3, -0.3, -0.8], [2.7, -0.4, -1.1]] },
    avant: [[1.3, 1, 0.8], [1.8, 0.7, 1.4], [2.5, 0.4, 1.6], [2.9, 0.22, 1.7]], arriere: [[-1.6, 1, 0.9], [-0.9, 0.7, 1.5], [-1.5, 0.4, 1.9], [-0.9, 0.24, 2.1]],
    ailes: [{ os: [[0.5, 1.9, 0.8], [0, 1.5, 1.7], [0.8, 0.5, 2.5]], bouts: [[-0.6, 0.16, 3.9], [-2.3, 0.14, 3.9], [-3.7, 0.16, 3.2], [-4, 0.24, 2.3], [-1.9, 1.3, 1]], creux: 0.16 }, { os: [[0.5, 1.9, 0.6], [-0.2, 2.7, 1], [0.3, 3.1, 1.6]], bouts: [[-1, 3.4, 2.6], [-2.6, 2.5, 3], [-3.7, 1.5, 2.8], [-3.6, 0.9, 2.2], [-1.9, 1.5, 0.8]], creux: 0.3 }] };

  const cotes = (os) => (Array.isArray(os[0][0]) ? os : [os, os]); // les deux pattes pareilles, ou une a une quand il marche
  /** Le dragon dans une pose. Renvoie { corps, tete } : la tete a part, pour qu'elle puisse bouger. Il regarde vers +x ; son cote -z est celui que l'on voit. ailes : celle d'en face, celle du fond. */
  function monter({ cle, ligne: pts, tete: [x, y, z, ry, rz, rx = 0], gueule, avant, arriere, ailes, gros = 1 }) {
    const M = matieres(), { m, v, corne } = M, ligne = suivre(pts), epais = courbe(GROSSEURS), r = (u) => epais(u) * gros, dos = cle === 'abattu' ? HAUT : DROIT, long = 14, l = [-1, 1];
    const crete = repeter(30, (i) => { const u = 0.04 + i * 0.031, k = r(u); return planter(lame('df' + i % 3, 0.24 + k * 0.42 * (0.8 + (i % 3) * 0.2), 0.36 + k * 0.36, corne), ligne, u, k * 0.93, dos); }), t = tete(cle, gueule, M); t.position.set(x, y, z); t.rotation.order = 'YXZ'; t.rotation.set(rx, ry, rz);
    const corps = groupe(peau('dfdos' + cle, ligne, r, long, m, { de: -0.34, a: 0.34, cotes: 24, dos }), peau('dfventre' + cle, ligne, r, long, v, { de: 0.335, a: 0.665, cotes: 10, plaques: 32, dos }), ...crete, ...l.map((s, i) => patte('avant' + cle, s, cotes(avant)[i], 0.5, M)), ...l.map((s, i) => patte('arriere' + cle, s, cotes(arriere)[i], 0.86, M)), ...l.map((s, i) => aile(cle, s, ailes[i], M)), pointe('dfdard' + cle, [pts[0], [pts[0][0] - 0.5, pts[0][1] + 0.16, pts[0][2] + 0.2], [pts[0][0] - 1, pts[0][1] + 0.1, pts[0][2] + 0.5]], 0.26, corne, { n: 10 }));
    return { corps, tete: t };
  }

  const TAILLE = 0.84, VERS_NOUS = Math.PI + 0.3; // il garde la barriere, a sa gauche : on le voit de trois quarts
  const poser = (q) => { q.rotation.y = VERS_NOUS; q.scale.setScalar(TAILLE); return groupe(q); };
  /** Le dragon. teinte 0 : il monte la garde, les jambes de Kinemon plantees sur la tete ; 1 : il est par terre ; 2 : il monte la garde, sans elles. Huit cases sur quatre. */
  function dragonfeu({ teinte = 0 } = {}) {
    if (teinte % 2) { const { corps, tete: t } = monter(ABATTU); return poser(groupe(corps, t)); }
    const { corps, tete: t } = monter(GARDE), [, , , , penche] = GARDE.tete, j = teinte === 2 ? null : jambes(); if (j) { j.position.set(-0.3, 0.78, 0); j.rotation.z = 0.2; t.add(j); } const g = groupe(corps, t);
    g.userData.tourner = (s) => { t.rotation.z = penche + Math.sin(s * 0.9) * 0.06; t.rotation.y = Math.sin(s * 0.5) * 0.16; if (j) j.userData.battre(s); }; return poser(g);
  }

  return { monter, dragonfeu, GARDE, ABATTU };
})(THREE, KIT, BATI, LOGIS, DECOUPE3D, BETES3D);
