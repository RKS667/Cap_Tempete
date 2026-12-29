// Les reperes de Laugh Tale : une falaise taillee en visage qui rit aux larmes, l'Oro Jackson au mouillage, la pierre rouge. L'ile n'a jamais ete montree dans l'histoire : ce decor est invente, et il ne dit rien du tresor.
var REPERES_RIRE = (function (T, X, K, B, LOGIS, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { maille, rond, boule, boyau } = B, { surface } = LOGIS, { oeuf } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), tube = (cle, points, r, m, cotes = 8) => maille(`tuberire${cle}`, () => boyau(points, r, cotes), m), vivre = (g, f) => { g.userData = { ...g.userData, tourner: f }; return g; };
  const ROCHE = ['#5a4a44', '#86705f', '#b39a7c', '#dcc8a0'], pierre = () => surface('moellon', ROCHE, 610), usee = () => surface('crepi', ['#8c7560', '#b0977a', '#d2bc98', '#efe0bc'], 611), creux = () => couleur('#241a1e'), dent = () => surface('crepi', ['#c8b48c', '#e4d4ac', '#f6ead0', '#fffaf0'], 612), rouge = () => surface('moellon', ['#5c1418', '#8c2024', '#b83430', '#e0604c'], 613), HERBE = ['#24502c', '#3c7638', '#62a044', '#a4d068'], paille = () => surface('roseaux', ['#94702c', '#bc9440', '#dcb860', '#f8e098'], 614);
  /** Un pan de falaise. n : lequel des tailles ; tour : son tour. */
  const pan = (x, y, z, l, h, p, n, tour = 0) => { const q = PIERRES3D.bloc(ROCHE, n, [l, h, p]); q.position.set(x, y, z); q.rotation.y = tour; return q; };
  const touffe = (x, y, z, k) => { const q = AMAS3D.touffu(HERBE, [k, k * 0.5, k * 0.7]); q.position.set(x, y, z); return q; };
  const courbe = (n, f) => repeter(n + 1, (i) => f(i / n));

  /** Le visage : un front sous un chapeau d'herbe, deux yeux plisses, une bouche grande ouverte ou il fait chaud, et les larmes qui tombent jusqu'a la mare. Douze cases sur quatre. */
  function visage_rire() {
    const COEUR = 4.6, TAILLE = 0.43, flancs = [-1, 1].flatMap((s) => [pan(s * 4.3, 1.5, -0.9, 3.8, 5.4, 2.8, s > 0 ? 1 : 4, s * 0.25), pan(s * 6.8, 0.9, -0.3, 3.2, 3.6, 2.8, s > 0 ? 3 : 0, s * -0.3), pan(s * 4.6, 0.4, 0.8, 1.9, 1.7, 1.5, s > 0 ? 5 : 2, 0.7), touffe(s * 4.3, 4.1, -0.1, 1.2), touffe(s * 6.7, 2.6, 0.4, 1), touffe(s * 4.6, 1.2, 1.1, 0.6)]);
    // la tete : lisse au milieu, pour que le rire se lise de loin
    const tete = [oeuf(4.4, usee(), [1, 1.14, 0.5], 0, COEUR, -0.9), oeuf(1.25, usee(), [1.1, 0.8, 0.7], -2.7, 3.7, 1), oeuf(1.25, usee(), [1.1, 0.8, 0.7], 2.7, 3.7, 1), oeuf(0.72, usee(), [0.95, 1, 1], 0, 4.55, 1.35), oeuf(1.5, usee(), [1.5, 0.5, 0.6], 0, 0.75, 1)];
    const yeux = [-1, 1].flatMap((s) => [tube(`oeil${s}`, courbe(10, (t) => { const a = Math.PI * t; return [s * 1.85 + Math.cos(a) * 1.02, 5.35 + Math.sin(a) * 0.72, 1.12 - Math.abs(Math.cos(a)) * 0.2]; }), [0.06, 0.13, 0.18, 0.2, 0.21, 0.21, 0.21, 0.2, 0.18, 0.13, 0.06], creux(), 8), tube(`sourcil${s}`, courbe(8, (t) => [s * (0.85 + t * 2.1), 6.55 + Math.sin(t * Math.PI) * 0.42 - t * 0.16, 1.18 - t * 0.3]), [0.16, 0.26, 0.31, 0.33, 0.33, 0.31, 0.26, 0.18, 0.09], pierre(), 8), tube(`ride${s}`, courbe(6, (t) => [s * (3.05 + t * 0.62), 5.2 - t * 0.5 + (t - 0.5) ** 2, 0.72 - t * 0.3]), 0.07, creux(), 6)]);
    // la bouche : un croissant plein de noir, deux rangees de dents, et la lueur du feu qu'on a laisse la
    const levre = (t, k) => [(-1 + 2 * t) * 2.55 * k, 3.45 + ((-1 + 2 * t) ** 2) * 0.55, 1.36], bas = (t, k) => [(-1 + 2 * t) * 2.55 * k, 3.45 + ((-1 + 2 * t) ** 2) * 0.55 - Math.sqrt(Math.max(0, 1 - (-1 + 2 * t) ** 2)) * 2.15 * k, 1.36];
    const gouffre = maille('gouffrerire', () => { const N = 18, p = [], u = [], i = []; for (let n = 0; n <= N; n++) { const t = n / N, a = levre(t, 1), b = bas(t, 1); p.push(...a, ...b); u.push(t, 1, t, 0); if (n) i.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n, 2 * n - 1, 2 * n + 1); } return B.enveloppe(p, null, u, i); }, creux());
    const dents = repeter(7, (i) => { const t = (i + 1.5) / 9.5 + 0.02, [x, y] = levre(t, 1); return bloc(0.46, 0.5, 0.22, dent(), x, y - 0.52, 1.34); }), dentsBas = repeter(4, (i) => { const x = -0.72 + i * 0.48; return bloc(0.4, 0.34, 0.2, dent(), x, 1.42 + Math.abs(i - 1.5) * 0.07, 1.36); });
    const bord = [tube('levre', courbe(14, (t) => levre(t, 1.04)), 0.17, pierre(), 8), tube('menton', courbe(16, (t) => bas(t, 1.05)), 0.2, pierre(), 8)], langue = oeuf(1.15, surface('crepi', ['#7c2430', '#a83c44', '#d0605c', '#f09080'], 617), [1.15, 0.52, 0.2], 0, 1.86, 1.3), halo = K.halo(1.5, '#ff9c40', 0.42); halo.position.set(0, 2.7, 1.66);
    // le chapeau : un bord d'herbe jaunie, une calotte, et son ruban rouge en fleurs
    const chapeau = [oeuf(5.7, paille(), [1, 0.11, 0.56], 0, 7.9, -0.7), oeuf(3.3, paille(), [1, 0.62, 0.62], 0, 8.3, -1), tube('ruban', courbe(16, (t) => { const a = Math.PI * t; return [Math.cos(a) * 3.32, 8.42, -1 + Math.sin(a) * 2.06]; }), 0.3, surface('feuilles', ['#7c1820', '#b02c30', '#dc5044', '#ff9c80'], 615), 8), ...repeter(7, (i) => touffe(-4.6 + i * 1.53, 7.95, 1.2 - Math.abs(i - 3) * 0.42, 0.5 + (i % 2) * 0.14))];
    const larmes = [-1, 1].flatMap((s) => { const eau = EAUX3D.chute(0.8, 5.15, { graine: 4 + s, levre: 0.95 }); eau.position.set(s * 2.55, 0.05, 1.95); return [eau, EAUX3D.remous(0.5, s * 2.55, 0.06, 2.7), AMAS3D.nuage(repeter(4, (i) => [0.3 + (i % 2) * 0.08, s * 2.55 - 0.5 + i * 0.34, 0.06, 2.5, 0.66, 1]))]; }), mare = EAUX3D.bassin(2.7, 0.8, { forme: 'flaque' }); mare.position.set(0, 0.05, 1.6);
    const visage = groupe(...tete, ...yeux, gouffre, ...dents, ...dentsBas, ...bord, langue, halo, ...chapeau, ...larmes); visage.scale.setScalar(TAILLE); visage.position.set(0, 0, 0.5); // l'oeil du combat ne voit pas plus haut que cinq cases
    const g = groupe(pan(0, 1.4, -2, 9, 6.4, 2.4, 7), ...flancs, visage, mare);
    return vivre(g, (t) => { halo.scale.setScalar(1.5 + Math.sin(t * 2.3) * 0.12 + Math.sin(t * 5.1) * 0.05); });
  }
  /** La pierre rouge : un cube plus haut qu'un homme, couvert d'une ecriture qui luit. Deux cases sur deux. */
  function pierre_rire({ teinte = 0 } = {}) {
    const signe = lueur('#ffd0a0', 1), cotes = [[0, 1.02], [1.02, 0]], d = X.des(77 + teinte), traits = cotes.flatMap(([x, z]) => repeter(20, (i) => { const u = -0.72 + (i % 5) * 0.36, y = 0.35 + Math.floor(i / 5) * 0.42, haut = d() > 0.5, l = haut ? 0.06 : 0.2, h = haut ? 0.26 : 0.06; return z ? bloc(l, h, 0.03, signe, u, y, z) : bloc(0.03, h, l, signe, x, y, u); }));
    return groupe(bloc(2, 2.05, 2, rouge(), 0, 0, 0), ...traits, touffe(-0.9, 0.05, 1.1, 0.4), touffe(1, 0.05, 0.9, 0.34));
  }
  /** Le navire de Roger, au mouillage pour toujours. Huit cases sur trois. */
  const oro_rire = () => RADE3D.mouiller('oro_rire', { houle: 0.7, phase: 1 });
  /** Ce qu'il reste d'une fete : des tonneaux perces, une chope, une table basse. Deux cases sur une. */
  const fete_rire = ({ teinte = 0 } = {}) => { const bois = surface('douves', ['#5a3820', '#80542f', '#a87a48', '#d0a870'], 616), fer = couleur('#4a4a54'), fut = (x, z, r = 0.34) => groupe(rond(r * 0.86, r * 0.86, 0.12, bois, x, 0, z), rond(r, r * 0.88, 0.32, bois, x, 0.1, z), rond(r * 0.86, r, 0.32, bois, x, 0.42, z), rond(r * 1.02, r * 1.02, 0.06, fer, x, 0.38, z)); return groupe(fut(-0.5, 0), fut(0.28, -0.2, 0.3), ...repeter(3, (i) => groupe(rond(0.09, 0.08, 0.2, bois, 0.7 + (i % 2) * 0.24, 0, 0.1 + i * 0.16), boule(0.08, couleur('#fff6dc'), 0.7 + (i % 2) * 0.24, 0.22, 0.1 + i * 0.16))), teinte % 2 ? touffe(-0.9, 0.04, 0.3, 0.3) : fut(-0.1, 0.42, 0.26)); };

  return { visage_rire, pierre_rire, oro_rire, fete_rire };
})(THREE, TEXTURES, KIT, BATI, LOGIS, DECOUPE3D);
