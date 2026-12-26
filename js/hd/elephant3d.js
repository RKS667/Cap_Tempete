// L'elephant qui porte Zou : une peau qui plisse, des pattes plantees dans la mer, une foret et une ville sur le dos. Globale ELEPHANT3D.
var ELEPHANT3D = (function (T, X, K, B, LOGIS, DECOUPE3D) {
  'use strict';

  const { groupe, bloc, couleur } = K, { maille, poser, rond, boyau } = B, { surface } = LOGIS, { oeuf } = DECOUPE3D, TOUR = Math.PI * 2, repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), suivre = (pts) => FLOTTE3D.suivre(pts);
  const peau = (g = 0) => surface('cuir', [['#6c6874', '#848090', '#a09ca8', '#c4c0c8'], ['#5c5864', '#747080', '#8c8898', '#b0acb8']][g % 2], 400 + g % 2), ivoire = () => surface('lisse', ['#bca884', '#dccaa8', '#f4e8cc', '#fffaea'], 625), corde = () => couleur('#d8c08c'), bois = () => surface('planche', ['#6c4a30', '#8c6440', '#b08858', '#d8b484'], 402);
  const MOUSSE = [['#24502c', '#3c7638', '#62a044', '#a4d068'], ['#34602a', '#548836', '#80b04a', '#c0dc78']], ECUME = ['#6ca8c4', '#a0d0e2', '#d0ecf4', '#f4fcfe', '#ffffff'];
  /** Une suite de valeurs, lue en douceur : courbe([1, 3, 2])(0.5) vaut 3. */
  const courbe = (l) => { const f = suivre(l.map((v) => [v, 0, 0])); return (u) => f(u).x; };

  /** Un membre : la peau tendue sur une ligne, avec des plis qui ondulent tout autour, jamais deux fois pareils. ligne(u) : un point ; rayon(u) : un nombre, ou [en hauteur, en largeur] ; long : sa longueur ; plis : combien. */
  function membre(cle, ligne, rayon, long, { plis = long, creux = 0.06, cotes = 22, m = peau() } = {}) {
    return maille('membrezou' + cle, () => {
      const n = Math.max(10, Math.round(plis * 5)), graine = [...cle].reduce((k, c) => (k * 31 + c.charCodeAt(0)) % 997, 7), b = X.bruit(graine, 6), Z = new T.Vector3(0, 0, 1), pos = [], uv = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = ligne(u), a = ligne(Math.min(1, u + 0.01)).sub(ligne(Math.max(0, u - 0.01))).normalize(), x = Z.clone().cross(a).normalize(), z = a.clone().cross(x).normalize(), q = rayon(u), [rx, rz] = Array.isArray(q) ? q : [q, q];
        for (let k = 0; k <= cotes; k++) {
          const v = k / cotes, t = v * TOUR - Math.PI / 2, onde = u * plis * Math.PI + Math.sin(t * 2 + u * 5) * 0.45 + (b(v, u) - 0.5) * 3.4, pli = Math.abs(Math.sin(onde)) ** 0.5, r = 1 - creux + creux * pli + (b(u, v) - 0.5) * 0.06;
          pos.push(p.x + (x.x * Math.cos(t) * rx + z.x * Math.sin(t) * rz) * r, p.y + (x.y * Math.cos(t) * rx + z.y * Math.sin(t) * rz) * r, p.z + (x.z * Math.cos(t) * rx + z.z * Math.sin(t) * rz) * r); uv.push(v * Math.PI * (rx + rz) * 0.3, u * long * 0.3);
        }
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < cotes; k++) { const a = i * (cotes + 1) + k, c = a + cotes + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    }, m);
  }
  /** Le bout de la trompe : une levre, deux narines. */
  function narines(ligne, r) {
    const bout = ligne(1), sens = bout.clone().sub(ligne(0.97)).normalize(), cote = new T.Vector3(0, 0, 1), trou = (s) => { const o = oeuf(r * 0.3, couleur('#2c2834'), [1, 1.3, 0.5], 0, 0, 0); o.position.copy(bout).addScaledVector(sens, r * 0.62).addScaledVector(cote, s * r * 0.36); o.quaternion.setFromUnitVectors(cote, sens); return o; };
    return groupe(oeuf(r * 0.98, peau(1), [0.86, 0.86, 1], bout.x, bout.y, bout.z), trou(-1), trou(1));
  }
  /** L'ecume autour de ce qui sort de l'eau. */
  const ecume = (x, z, r, n = 10) => groupe(poser(AMAS3D.nuage(repeter(n, (i) => { const a = i / n * TOUR; return [r * (0.26 + (i * 7 % 4) * 0.05), Math.cos(a) * r * 1.12, (i * 3 % 3) * 0.05, Math.sin(a) * r * 1.12, 0.62]; }), ECUME), x, 0, z), ...repeter(4, (i) => EAUX3D.remous(0.34, x + Math.cos(i * 1.7) * r * 1.8, 0.02, z + 0.4 + Math.sin(i * 1.7) * r * 1.5)));

  // --- l'oreille ------------------------------------------------------------------------------------------------------
  const FINE = () => { const m = surface('cuir', ['#5c5864', '#747080', '#8c8898', '#b0acb8'], 626); m.side = T.DoubleSide; return m; };
  /** Une oreille : une voile de peau entre la tete et son bord. attache, bord : des lignes ; bombe : son ventre ; s : de quel cote. */
  function voile(cle, attache, bord, bombe, s) {
    const A = suivre(attache), C = suivre(bord), en = (u, v) => { const a = A(u), c = C(u), q = a.lerp(c, v); q.z += (Math.sin(Math.PI * Math.min(1, v * 1.05)) * bombe + Math.sin(v * 7 + u * 11) * bombe * 0.16 * v) ; q.z *= s; return q; };
    const nervure = (i) => { const u = 0.14 + i * 0.18, l = repeter(9, (k) => { const q = en(u + Math.sin(k * 0.7 + i) * 0.02, 0.06 + k * 0.1); return [q.x, q.y, q.z + s * 0.03]; }); return maille(`nervurezou${cle}${s}${i}`, () => boyau(l, l.map((_, k) => bombe * (0.13 - k * 0.012)), 5), peau()); };
    return groupe(FLOTTE3D.nappe(`oreillezou${cle}${s}`, 26, 14, en, FINE()), ...repeter(5, nervure));
  }
  /** Une oreille geante, comme une falaise. Huit cases sur trois. teinte 1 : tournee de l'autre cote. */
  function oreille_zou({ teinte = 0 } = {}) {
    const s = teinte % 2 ? -1 : 1, X1 = (l) => l.map(([x, y, z]) => [x * s, y, z]), o = groupe(voile('falaise' + s, X1([[3.5, 5.1, 0], [3.7, 2.6, 0.1], [3.4, 0.2, 0]]), X1([[3, 5.4, 0.1], [1, 6.1, 0.3], [-1.7, 5.7, 0.4], [-3.5, 4.3, 0.5], [-3.8, 2.5, 0.5], [-2.8, 1, 0.5], [-0.9, 0.16, 0.4], [1.4, 0.06, 0.3], [3, 0.16, 0.1]]), 0.75, 1)), g = groupe(o, ...repeter(4, (i) => { const q = AMAS3D.touffu(MOUSSE[i % 2], [0.5 + i % 2 * 0.2, 0.26, 0.34]); q.position.set(s * (-2.6 + i * 1.7), 0.14, 0.7); return q; }));
    g.userData = { tourner: (t) => { o.rotation.y = Math.sin(t * 0.4) * 0.07 * s; } }; return g;
  }

  // --- la patte, vue du pied ------------------------------------------------------------------------------------------
  /** Une patte, haute comme une falaise : des ongles, de la mousse, une echelle de corde. Six cases sur trois. teinte 2 : plus haute, pour les scenes. */
  function patte_zou({ teinte = 0 } = {}) {
    const h = teinte > 1 ? 26 : 14, r = courbe(teinte > 1 ? [3.05, 2.6, 2.42, 2.36, 2.3, 2.3, 2.36, 2.5] : [3.05, 2.66, 2.42, 2.36, 2.34, 2.36, 2.42]), devant = (y) => r(y / h) * 0.985 + 0.06, ligne = suivre([[0, -0.3, 0], [0.12, h * 0.3, 0.05], [-0.1, h * 0.65, 0], [0.1, h, -0.1]]), touffe = (i) => { const a = 0.3 + (i * 2.4) % 2.5, y = 1.2 + i * (h - 2.4) / (teinte > 1 ? 20 : 11), k = 0.42 + (i * 5 % 4) * 0.12, q = AMAS3D.touffu(MOUSSE[(i + teinte) % 2], [k, k * 0.52, k * 0.6]); q.position.set(Math.cos(a) * devant(y) * 0.98, y, Math.sin(a) * devant(y) * 0.94); return q; };
    const barreaux = Math.floor((h - 1.4) / 0.62), montant = (x) => maille(`cordezou${h}${x}`, () => boyau(repeter(18, (i) => { const y = 0.3 + i / 17 * (h - 1.2); return [x + Math.sin(i * 1.3) * 0.03, y, devant(y) + 0.05]; }), 0.045, 6), corde()), ongles = repeter(5, (i) => { const a = Math.PI / 2 + (i - 2) * 0.42; return oeuf(0.62, ivoire(), [1, 0.92, 0.56], Math.cos(a) * 2.92, 0.3, Math.sin(a) * 2.86); }); ongles.forEach((o, i) => { o.rotation.y = -(i - 2) * -0.42; });
    const nuees = () => AMAS3D.nuage(repeter(11, (i) => { const a = i / 11 * TOUR; return [0.8 + i % 3 * 0.24, Math.cos(a) * 2.7, h - 0.7 + i % 2 * 0.4, Math.sin(a) * 1.9 + 0.2, 0.6, 1.3]; }));
    return groupe(membre('patte' + h, ligne, r, h, { plis: h * 0.62, creux: 0.075, cotes: 34 }), ...ongles, ...repeter(teinte > 1 ? 20 : 11, touffe), ...repeter(barreaux, (i) => { const y = 0.6 + i * 0.62, q = bloc(0.86, 0.07, 0.09, bois(), 1.2, y, devant(y) + 0.02); q.rotation.z = Math.sin(i * 2.3) * 0.03; return q; }), montant(0.8), montant(1.6), ...(teinte > 1 ? [] : [nuees()]));
  }

  // --- l'elephant -----------------------------------------------------------------------------------------------------
  /** Une patte entiere, de la hanche au fond de l'eau. */
  function jambe(cle, hanche, genou, pied) {
    const ligne = suivre([hanche, [(hanche[0] + genou[0]) / 2, (hanche[1] + genou[1]) / 2, (hanche[2] + genou[2]) / 2 + 0.05], genou, [(genou[0] * 0.5 + pied[0] * 0.5), 1.7, (genou[2] + pied[2]) / 2], pied]), r = courbe([1.55, 1.4, 1.14, 0.92, 0.88, 0.76, 0.74, 0.82, 1.02, 1.08]);
    return groupe(membre('jambe' + cle, ligne, r, 10, { plis: 11, creux: 0.07 }), ...repeter(4, (i) => oeuf(0.27, ivoire(), [1, 0.9, 0.6], pied[0] - 0.5 + i * 0.36, 0.08, pied[2] + 0.88 - Math.abs(i - 1.4) * 0.12)), ecume(pied[0], pied[2], 1.05));
  }
  /** La foret et la ville, sur le dos. */
  function dos() {
    const touffe = (g, axes, x, y, z) => { const q = AMAS3D.touffu(MOUSSE[g % 2], axes); q.position.set(x, y, z); return q; }, paille = surface('tuiles', ['#a87c34', '#c89c48', '#e4c068', '#f8e4a0'], 408), crepi = surface('crepi', ['#d8c8a4', '#ece0c0', '#faf2dc', '#ffffff'], 628), porte = couleur('#5c3c28');
    const maison = (x, y, z, k) => { const g = groupe(bloc(0.62, 0.56, 0.5, crepi, 0, 0, 0), rond(0.04, 0.56, 0.5, paille, 0, 0.54, 0, 9), bloc(0.16, 0.32, 0.04, porte, 0, 0, 0.25)); g.position.set(x, y, z); g.scale.setScalar(k); return g; }, arbre = (x, y, z, k, g) => groupe(rond(0.07 * k, 0.11 * k, 0.8 * k, bois(), x, y, z, 7), touffe(g, [0.62 * k, 0.5 * k, 0.58 * k], x, y + 1.05 * k, z));
    const lianes = repeter(16, (i) => { const a = 0.12 + i / 15 * 2.9, k = 0.5 + (i * 5 % 4) * 0.12; return touffe(i, [k * 1.25, k * (0.7 + (i * 3 % 3) * 0.26), k * 0.7], -0.9 + Math.cos(a) * 3.7, 10.75 - (i * 7 % 3) * 0.16, Math.sin(a) * 2.1); }), chute = (x, z, h) => poser(EAUX3D.chute(0.5, h, { graine: Math.round(x + 9), levre: 0.7 }), x, 11.2 - h, z);
    const geant = REPERES_BOURGS28.arbre_baleine({}); geant.scale.setScalar(0.4); geant.position.set(-2.7, 12, -0.1);
    return groupe(touffe(0, [3.9, 0.9, 2.3], -0.9, 11.3, 0), touffe(1, [1.7, 0.8, 1.3], 2, 11.6, -0.1), touffe(1, [1.5, 0.8, 1.2], -4.2, 11.3, -0.2), ...lianes, geant, ...repeter(8, (i) => maison(-4.1 + i * 0.86 + (i % 2) * 0.16, 11.94 + (i * 3 % 3) * 0.08, 1.35 - (i % 3) * 0.42, 0.86 + (i % 3) * 0.1)), ...repeter(9, (i) => arbre(-4.6 + i * 0.92, 11.9, -0.9 + (i % 3) * 0.5, 0.9 + (i % 3) * 0.24, i)), chute(1.35, 2.6, 4.4), chute(-3.5, 2.5, 3.6));
  }
  /** L'eau que la trompe souleve en la balayant, de x0 a x1. */
  function gerbes(x0, x1, z) {
    const large = x1 - x0, vague = AMAS3D.nuage(repeter(15, (i) => [0.42 + (i * 7 % 5) * 0.11, x0 + i / 14 * large, 0.04 + (i * 3 % 4) * 0.12 + Math.sin(i / 14 * Math.PI) * 0.36, z + Math.sin(i * 1.9) * 0.6, 0.62]), ECUME);
    const embruns = AMAS3D.nuage(repeter(26, (i) => { const u = (i * 0.618) % 1, k = (i * 0.37) % 1; return [0.42 - k * 0.3, x0 + u * large + (u - 0.4) * k * 2.4, 0.5 + k * 2.9 * (0.4 + Math.sin(u * Math.PI) * 0.8), z + Math.sin(i * 2.7) * 0.7, 0.9]; }), ECUME);
    return groupe(vague, embruns, ...repeter(8, (i) => { const x = x0 + 0.5 + ((i * 0.618) % 1) * (large - 1), s = i % 3 ? 1 : -0.6; return EAUX3D.filet([x, 0.2, z], [x + s * (0.9 + i % 3 * 0.8), -0.1, z + 0.7 + i % 4 * 0.5], 1.3 + (i * 5 % 7) * 0.5, 0.06); }), ...repeter(6, (i) => EAUX3D.remous(0.34, x0 + i / 5 * large, 0.02, z + 1.5 + (i % 2) * 0.6)));
  }
  /** Zunesha, de la mer aux nuages. L'eau est a la hauteur 0. teinte 1 : la trompe levee ; 2 : la trompe qui balaie la mer. Seize cases sur six. */
  function zunesha({ teinte = 0 } = {}) {
    const pose = teinte % 3, corps = [[-6.1, 8.7, 0.06, 0.06], [-5.85, 8.75, 0.95, 0.85], [-5.1, 8.9, 1.85, 1.6], [-3.8, 8.95, 2.5, 2.15], [-2, 8.75, 2.78, 2.52], [0.2, 8.55, 2.88, 2.66], [2.2, 8.85, 2.66, 2.4], [3.9, 9.4, 2.25, 1.95], [5.1, 9.9, 1.75, 1.5], [6, 10.2, 1.4, 1.3]], tailles = suivre(corps.map(([, , a, b]) => [a, b, 0]));
    const ligne = suivre([[[6.6, 10.3, 0], [7.9, 10, 0], [8.95, 8.6, 0.1], [9.35, 6.5, 0.2], [9.25, 4.3, 0.3], [9.15, 2.5, 0.4], [9.75, 1.2, 0.5], [10.8, 1.1, 0.6], [11.4, 1.9, 0.6]], [[6.6, 10.2, 0], [8, 10.2, 0], [9.5, 9.9, 0.1], [10.8, 10.7, 0.2], [11.2, 12.3, 0.2], [10.9, 13.8, 0.2], [11.6, 15, 0.2]], [[6.6, 10.3, 0], [8, 9.9, 0.5], [9.3, 8, 1.6], [10.5, 5.2, 2.8], [12, 2.6, 3.6], [14.2, 1, 4], [16.8, 0.7, 3.8], [18.8, 1.5, 3.4], [20, 3.1, 3]]][pose]), r = (u) => 0.3 + 1.12 * (1 - u) ** 1.5;
    const defense = (s) => { const f = suivre([[7.3, 8.5, s * 0.8], [8.3, 7.5, s * 1.25], [9.6, 7.1, s * 1.5], [10.8, 7.7, s * 1.45], [11.4, 8.8, s * 1.25]]); return maille('defensezou' + s, () => boyau(repeter(17, (i) => f(i / 16).toArray()), repeter(17, (i) => 0.3 * (1 - i / 16) ** 0.7 + 0.015), 9), ivoire()); }, oeil = (s) => groupe(oeuf(0.24, couleur('#1c1a24'), [1.1, 0.8, 0.4], 7.55, 10.75, s * 1.4), oeuf(0.06, couleur('#ffffff'), [1, 1, 0.5], 7.64, 10.83, s * 1.5), oeuf(0.36, peau(1), [1.3, 0.34, 0.5], 7.5, 11.02, s * 1.34), oeuf(0.36, peau(1), [1.2, 0.26, 0.5], 7.52, 10.5, s * 1.32));
    const oreille = (s) => voile('tete', [[6, 12.1, 1.15], [5.7, 10.6, 1.4], [5.8, 9, 1.35]], [[5.7, 12.6, 1.3], [4.5, 13, 2.1], [3.1, 12.4, 2.8], [2.4, 11, 3.1], [2.6, 9.4, 3], [3.4, 7.9, 2.7], [4.4, 7, 2.3], [5.2, 7.5, 1.9], [5.7, 8.6, 1.5]], 0.45, s);
    const tete = groupe(oeuf(1.9, peau(), [1.02, 1.1, 0.88], 6.4, 10.5, 0), ...[-1, 1].flatMap((s) => [oeuf(1.05, peau(), [1.05, 0.9, 0.8], 6.45, 11.95, s * 0.55), oeuf(1.15, peau(), [1.05, 1.05, 0.7], 6.8, 9.4, s * 0.72), oreille(s), defense(s), oeil(s)]), oeuf(0.86, peau(1), [1.35, 0.6, 0.8], 7, 8.3, 0), membre('nez' + pose, ligne, r, pose > 1 ? 20 : 15, { plis: [27, 24, 36][pose], creux: 0.09, cotes: 20 }), narines(ligne, r(1)));
    const queue = suivre([[-5.9, 9.3, 0], [-6.7, 8, 0.1], [-6.9, 6.2, 0.2], [-6.6, 4.6, 0.3]]), nuee = (x, y, z, k) => poser(AMAS3D.nuage(repeter(7, (i) => [k * (0.62 - Math.abs(i - 3) * 0.11), (i - 3) * k * 0.62, (i * 3 % 3) * k * 0.12, (i % 2 - 0.5) * k * 0.4, 0.56, 1.3])), x, y, z);
    const g = groupe(membre('corps', suivre(corps.map(([x, y]) => [x, y, 0])), (u) => { const q = tailles(u); return [q.x, q.y]; }, 13, { plis: 9, creux: 0.028, cotes: 34 }), jambe('a', [3.3, 8.3, 1.3], [3.75, 4.3, 1.75], [3.3, -1.7, 1.8]), jambe('b', [-3.8, 8.2, 1.35], [-4.35, 4.4, 1.75], [-3.8, -1.7, 1.85]), jambe('c', [2.9, 8.3, -1.3], [2.3, 4.3, -1.7], [1.5, -1.7, -1.8]), jambe('d', [-3.2, 8.2, -1.35], [-2.6, 4.4, -1.7], [-1.9, -1.7, -1.8]), membre('queue', queue, (u) => 0.34 * (1 - u) + 0.1, 5, { plis: 7, cotes: 9 }), poser(AMAS3D.touffu(['#2c2834', '#443e4c', '#5c5664', '#7c7684'], [0.26, 0.6, 0.26]), -6.55, 4.3, 0.3), tete, dos(), nuee(-7.6, 6.6, -1.8, 1.25), nuee(7.4, 5.1, -2.4, 1.1), nuee(0.2, 5.4, -3.2, 1.4), ...(pose > 1 ? [gerbes(12, 18.4, 4)] : []));
    g.userData = { tourner: (t) => { tete.rotation.z = Math.sin(t * 0.35) * 0.02; tete.position.y = Math.sin(t * 0.35) * 0.08; } }; return g;
  }

  return { zunesha, patte_zou, oreille_zou };
})(THREE, TEXTURES, KIT, BATI, LOGIS, DECOUPE3D);
