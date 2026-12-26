// Reperes des villes d'East Blue, premiere serie (modeles originaux, d'apres les lieux du manga) : Shells Town.
var REPERES_BOURGS9 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, rond, boule, poser, laiton, fer, corde, pierre } = B, { enLigne, surface } = LOGIS, { tourner, en, tube, couche } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; };
  const mur = () => surface('blocs', ['#8f98a4', '#aab2ba', '#c6ccce', '#e4e6e0'], 41), bleu = () => surface('tuiles', ['#1f3f66', '#2f5a8c', '#4a7cb0', '#7ea8d0'], 43), acier = () => couleur('#8a94a2'), noir = () => couleur('#23242c');
  /** Un canon qui sort d'un mur, tourne de `a` radians autour de la verticale. */
  const gueule = (a, r, y, k = 1) => { const c = tourner(rond(0.1 * k, 0.13 * k, 0.72 * k, noir(), 0, 0, 0, 9), Math.PI / 2), g = groupe(en(c, 0, 0, 0), en(tourner(rond(0.13 * k, 0.13 * k, 0.08 * k, fer(), 0, 0, 0, 9), Math.PI / 2), 0, 0, 0.66 * k), bloc(0.4 * k, 0.4 * k, 0.06, boisSombre(), 0, -0.2 * k, 0.02)); return poser(g, Math.sin(a) * r, y, Math.cos(a) * r, a); };

  /** Une tour de la base : trois rangs de canons, un toit bleu, le drapeau de la Marine. Deux cases sur deux. */
  function tour_canons({ teinte = 0 }) {
    const g = groupe(rond(1.02, 1.16, 0.5, pierre(), 0, 0, 0, 16), rond(0.9, 0.98, 3.6, mur(), 0, 0.4, 0, 16), rond(1.12, 0.92, 0.3, mur(), 0, 4, 0, 16), rond(0.03, 1.2, 1.15, bleu(), 0, 4.5, 0, 16), rond(1.12, 1.12, 0.2, bleu(), 0, 4.3, 0, 16), bloc(0.05, 1.3, 0.05, fer(), 0, 5.5, 0));
    [[1.2, 0], [2.3, 0.5], [3.4, 0]].forEach(([y, d]) => [-0.95, -0.32, 0.32, 0.95].forEach((a) => g.add(gueule(a + d * 0.62, 0.86, y, 0.95))));
    g.add(poser(DRAPEAUX3D.marine(1.24, 0.8), 0.03, 5.96, 0), rond(0.99, 0.99, 0.08, couleur('#2f5a8c'), 0, 1.74, 0, 16), rond(0.96, 0.96, 0.08, couleur('#2f5a8c'), 0, 2.85, 0, 16)); if (teinte) g.scale.set(1, 0.82, 1); return g;
  }
  /** Le poteau de la cour. teinte 0 : dresse, avec ses cordes ; 1 : les cordes coupees pendent. Deux cases de large. */
  function croix_cour({ teinte = 0 }) {
    const b = bois(), s = boisSombre(), g = groupe(rond(0.42, 0.52, 0.16, pierre(), 0, 0, 0, 10), bloc(0.2, 1.85, 0.2, b, 0, 0.05), bloc(1.9, 0.18, 0.16, b, 0, 1.1), bloc(0.3, 0.3, 0.05, s, 0, 1.04, 0.1), ...[[-0.86, 1.1], [0.86, 1.1]].map(([x, y]) => bloc(0.06, 0.2, 0.2, s, x, y)));
    if (teinte) g.add(...[-0.62, 0.62].map((x) => groupe(tourner(bloc(0.05, 0.42, 0.05, corde(), 0, 0), 0, 0, x > 0 ? 0.12 : -0.16).translateX(x).translateY(0.72).translateZ(0.1), bloc(0.09, 0.22, 0.22, corde(), x, 1.08))), penche(bloc(0.6, 0.05, 0.05, corde(), 0.5, 0.02, 0.5), 0, 0));
    return groupe(poser(g, 0, 0, 0.72)); // le prisonnier se tient une case devant : le poteau vient jusque dans son dos
  }
  /** La statue du capitaine Morgan, hache au bras et machoire d'acier. teinte 0 : encore tenue par ses cordes ; 1 : en morceaux. Deux cases de large. */
  function statue_morgan({ teinte = 0 }) {
    const p = surface('blocs', ['#6f6a66', '#8d8780', '#aea79c', '#d0c9ba'], 47), clair = couleur('#c4bcae'), { tailler, PIERRE } = STATUES3D, HAUT = 2.7, TAILLE = 0.6; // TAILLE : la ou il s'est casse, entre la tete (0) et les pieds (1)
    const socle = groupe(bloc(1.9, 0.42, 1.2, p), bloc(1.7, 0.14, 1.04, clair, 0, 0.42), bloc(0.8, 0.2, 0.04, laiton(), 0, 0.12, 0.61)), morceau = (de, a) => tailler('morgan', PIERRE, { haut: HAUT, de, a, fissures: 9 }), gravats = [[-0.5, 0.9], [0.62, 1.05], [1.4, 0.3], [-1.4, 0.72], [-0.1, 1.2], [1.1, 0.86]];
    if (teinte) return groupe(socle, poser(morceau(TAILLE, 1), 0, 0.56, -0.16), en(tourner(groupe(morceau(0, TAILLE)), -0.8, 0, 0.2), 0.74, 0.02, 1.24), ...gravats.map(([x, z], i) => tourner(bloc(0.2 + (i % 2) * 0.12, 0.16, 0.18, i % 2 ? clair : p, x, 0, z), 0, i, 0)));
    const cordes = [[-1, 2.3], [1, 2.1], [-0.9, 1.3], [0.9, 1.2]].map(([s, y], i) => tube(`cordestatue${i}`, [[s * 0.34, y, 0.24], [s * 0.8, y * 0.6, 0.72], [s * 1.3, 0.05, 1.02]], 0.03, corde(), 5)); return groupe(socle, poser(morceau(0, 1), 0, 0.56, -0.16), ...cordes);
  }
  const katana = (fourreau, garde = laiton()) => groupe(bloc(0.07, 0.92, 0.06, couleur(fourreau)), bloc(0.16, 0.04, 0.14, garde, 0, 0.92), bloc(0.065, 0.32, 0.06, couleur('#f0ece0'), 0, 0.96), ...[1.02, 1.1, 1.18].map((y) => bloc(0.07, 0.03, 0.065, noir(), 0, y)));
  /** Le ratelier ou Helmeppo range ce qu'il confisque. teinte 0 : trois sabres ; 1 : vide ; 2 : un seul sabre. Deux cases de large. */
  function ratelier_sabres({ teinte = 0 }) {
    const s = boisSombre(), g = groupe(bloc(1.7, 0.12, 0.5, s), bloc(0.1, 1.1, 0.4, s, -0.8), bloc(0.1, 1.1, 0.4, s, 0.8), bloc(1.7, 0.1, 0.12, bois(), 0, 0.92, -0.1), bloc(1.7, 0.1, 0.12, bois(), 0, 0.4, -0.1), bloc(0.6, 0.18, 0.03, laiton(), 0, 0.14, 0.26));
    const l = teinte === 1 ? [] : teinte === 2 ? [['#3a5a8a', 0]] : [['#f2efe8', -0.42], ['#8e2f2a', 0], ['#23242c', 0.42]]; g.add(...l.map(([c, x]) => penche(poser(katana(c), x, 0.12, 0.04), -0.12, 0.06))); return g;
  }
  /** Le portrait d'Helmeppo par lui-meme, dans un cadre trop dore. */
  const portrait_helmeppo = () => groupe(bloc(1.5, 1.74, 0.08, laiton(), 0, 0.2, -0.42), bloc(1.36, 1.6, 0.03, couleur('#5a2f1c'), 0, 0.27, -0.375), PORTRAITS3D.image('helmeppo', 40, 48, { n: 32, gens: [{ id: 'helmeppo', boite: [0, 5, 40, 43], part: 0.5 }], fond: (c) => { const { pave } = PORTRAITS3D; pave(c, '#5c2038', 0, 0, 40, 48); pave(c, '#7a2f4a', 0, 0, 40, 30); [[4, 2], [30, 4], [2, 20], [34, 22]].forEach(([x, y]) => { pave(c, '#9c4460', x, y, 3, 3); pave(c, '#c8687c', x + 1, y, 1, 1); }); pave(c, '#c89a3c', 0, 0, 5, 48); pave(c, '#e8c468', 1, 0, 1, 48); pave(c, '#8a5c20', 4, 0, 1, 48); pave(c, '#e8c468', 6, 40, 34, 1); }, dessus: (c) => { const { pave } = PORTRAITS3D; [[18, '#4c8cc8'], [24, '#e05c44'], [30, '#58a860']].forEach(([x, t]) => { pave(c, t, x, 39, 3, 3); pave(c, '#8a5c20', x - 1, 42, 5, 5); pave(c, '#f0c850', x, 42, 3, 4); pave(c, '#fff4b0', x, 43, 1, 1); }); } }).translateY(0.32).translateZ(-0.355), ...[[-0.72, 0.24], [0.72, 0.24], [-0.72, 1.9], [0.72, 1.9]].map(([x, y]) => boule(0.09, laiton(), x, y, -0.36)), boule(0.13, laiton(), 0, 2, -0.38));
  /** Son miroir : en pied, dore, avec une couronne. */
  const miroir_dore = () => groupe(bloc(1.06, 0.12, 0.5, laiton()), penche(groupe(bloc(0.98, 1.66, 0.09, laiton(), 0, 0.1), bloc(0.8, 1.44, 0.03, couleur('#b8d8e4'), 0, 0.21, 0.045), penche(bloc(0.1, 1.2, 0.01, lueur('#ffffff', 0.35), -0.12, 0.3, 0.064), 0, -0.22), ...[-0.3, 0, 0.3].map((x) => bloc(0.16, x ? 0.16 : 0.26, 0.08, laiton(), x, 1.76)), boule(0.07, couleur('#c0304a'), 0, 2.06, 0.03)), -0.08));
  return { tour_canons, croix_cour, statue_morgan, ratelier_sabres, portrait_helmeppo, miroir_dore };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
