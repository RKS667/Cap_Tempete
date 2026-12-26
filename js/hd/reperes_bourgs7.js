// Reperes des villages, septieme serie (modeles originaux) : le Jardin des Brumes.
var REPERES_BOURGS7 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, poser, laiton, fer, corde, pierre } = B, { enLigne, surface } = LOGIS, { couche } = A, { tableau } = MOBILIER;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; }, tourne = (o, y) => { o.rotation.y = y; return o; };
  const GALETS = ['#7f8d84', '#9aa69c', '#b4bdaf', '#c4ccba'], galet = (r, i, x, y, z) => { const b = boule(r, couleur(GALETS[((i % 4) + 4) % 4]), x, y, z); b.scale.y = 0.68; return b; };
  const ivoire = () => couleur('#e9e6d2'), nuit = () => couleur('#1c2622');

  /** Le grand cornet de l'appel, qui porte la voix jusqu'au bout du village. Deux cases de large. */
  function cornet_appel() {
    const pavillon = penche(groupe(rond(0.78, 0.4, 0.42, laiton(), 0, 1.0, 0, 20), rond(0.4, 0.17, 0.62, laiton(), 0, 0.4, 0, 18), rond(0.17, 0.09, 0.5, laiton(), 0, -0.08, 0, 14), rond(0.82, 0.82, 0.06, couleur('#f0c968'), 0, 1.4, 0, 20), ...[[0.72, '#a8762c'], [0.56, '#805620'], [0.4, '#573a18'], [0.24, '#2e1f10']].map(([a, t], i) => rond(a, a, 0.012, couleur(t), 0, 1.452 + i * 0.008, 0, 20))), 0.98);
    pavillon.position.set(0, 1.14, -0.42); const pied = groupe(bloc(1.5, 0.14, 0.9, boisSombre()), ...[-0.46, 0.46].map((x) => penche(bloc(0.12, 1.2, 0.12, bois(), x, 0.1, 0), 0, x * 0.5)), bloc(0.86, 0.1, 0.16, bois(), 0, 0.94, 0));
    return groupe(pied, pavillon, poser(groupe(rond(0.06, 0.11, 0.2, ivoire(), 0, 0, 0, 10), rond(0.12, 0.12, 0.03, laiton(), 0, 0.2, 0, 12)), 0.62, 0.14, 0.24), bloc(0.42, 0.05, 0.3, couleur('#7a3f38'), -0.56, 0.14, 0.24), bloc(0.38, 0.02, 0.27, couleur('#f3ecd6'), -0.56, 0.19, 0.24));
  }
  /** Les tuyaux des voix : une etiquette par habitant. teinte 0 : le dernier n'en a pas ; 1 : on lui a noue un ruban. Trois cases de large, contre le mur. */
  function tuyaux_voix({ teinte = 0 }) {
    const g = groupe(bloc(2.96, 0.16, 0.26, boisSombre(), 0, 0.66, 0), bloc(2.96, 0.1, 0.2, bois(), 0, 2.36, -0.04));
    enLigne(8, 2.6, (x, i) => { const m = i === 7 && !teinte ? couleur('#6c5a42') : laiton(); g.add(rond(0.075, 0.075, 1.66, m, x, 0.78, -0.04, 10), poser(penche(groupe(rond(0.14, 0.06, 0.18, m, 0, 0, 0, 12), rond(0.115, 0.115, 0.012, nuit(), 0, 0.178, 0, 12)), 1.05), x, 1.08, 0.02)); return g; });
    enLigne(8, 2.6, (x, i) => { if (i === 7 && !teinte) return g; const e = bloc(0.24, 0.2, 0.03, i === 7 ? couleur('#f6e2a0') : ivoire(), x, 1.62, 0.06); g.add(e, bloc(0.15, 0.025, 0.035, couleur('#5a5648'), x, 1.74, 0.062), bloc(0.11, 0.025, 0.035, couleur('#5a5648'), x, 1.68, 0.062)); if (i === 7) g.add(bloc(0.05, 0.3, 0.03, couleur('#c8553d'), x - 0.05, 1.34, 0.08), bloc(0.05, 0.24, 0.03, couleur('#c8553d'), x + 0.05, 1.4, 0.08)); return g; });
    return g;
  }
  /** La lanterne aux galets : elle tinte quand on passe. teinte 0 : eteinte ; 1 : allumee. */
  function lanterne_galets({ teinte = 0 }) {
    const verre = teinte ? lueur('#ffd98a', 1.9) : couleur('#7d8f88'), pendus = groupe(...[-0.3, -0.42, 0.3].map((x, i) => groupe(bloc(0.015, 0.36 + i * 0.1, 0.015, corde(), x, 1.2 - i * 0.1, 0.02), galet(0.075, i, x, 1.18 - i * 0.1, 0.02))));
    const g = groupe(rond(0.24, 0.3, 0.16, pierre(), 0, 0, 0, 9), galet(0.13, 2, 0.24, 0.06, 0.18), galet(0.1, 0, -0.22, 0.05, 0.2), bloc(0.12, 1.5, 0.12, boisSombre(), 0, 0.12), bloc(0.98, 0.08, 0.1, bois(), 0, 1.58), bloc(0.3, 0.38, 0.3, verre, 0, 1.68), ...[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, z]) => bloc(0.05, 0.42, 0.05, boisSombre(), x, 1.66, z)), rond(0.05, 0.34, 0.22, couleur('#38593f'), 0, 2.08, 0, 4), pendus);
    g.userData.tourner = (t) => { pendus.rotation.z = Math.sin(t * 1.4) * 0.05; }; return g;
  }
  /** Une haie taillee en oreille : la brume s'y pose pour ecouter. teinte 0 : elle boude ; 1 : elle a fleuri. Deux cases de large. */
  function haie_oreille({ teinte = 0 }) {
    const F = ['#23402f', '#35593f', '#4f7a54', '#7ba372', '#a6c68e'], S = ['#122019', '#182c21', '#1f3a2a', '#2c4e38', '#42694c'], g = groupe(AMAS3D.haie(1.8, 0.72, 0.72, F, 5));
    g.add(AMAS3D.fondre('oreille', F, [[-0.34, 0.86, 0.24], [-0.48, 1.2, 0.27], [-0.44, 1.58, 0.29], [-0.18, 1.9, 0.3], [0.2, 1.94, 0.3], [0.48, 1.68, 0.28], [0.5, 1.32, 0.25], [0.3, 1.04, 0.22], [0.06, 0.82, 0.24]].map(([x, y, r]) => [r * 1.04, x, y, 0, 0.95, 1, 0.85]), { serre: 60 }), AMAS3D.fondre('conque', S, [[0.3, 0, 1.5, -0.08, 1, 1, 0.6], [0.26, -0.06, 1.18, -0.06, 1, 1, 0.6], [0.24, 0.12, 1.66, -0.04, 1, 1, 0.6]], { serre: 40 }), AMAS3D.fondre('tragus', F, [[0.13, 0.2, 1.5, 0.2], [0.11, 0.15, 1.3, 0.2], [0.1, 0.02, 1.18, 0.2]], { serre: 60 }));
    if (teinte) [[-0.5, 1.3, 0.28], [-0.24, 1.98, 0.28], [0.34, 1.92, 0.28], [0.56, 1.44, 0.24], [-0.6, 0.6, 0.34], [0.2, 0.64, 0.36], [0.7, 0.58, 0.34]].forEach(([x, y, z], i) => g.add(boule(0.085, couleur(['#f6f0dc', '#f2b8c6', '#cdb6e6'][i % 3]), x, y, z), boule(0.035, couleur('#f0c050'), x, y + 0.02, z + 0.07)));
    return g;
  }
  /** La fausse brume : une marmite d'eau, un soufflet et un drap. teinte 0 : elle fume ; 1 : renversee. Deux cases de large. */
  function machine_brume({ teinte = 0 }) {
    const cuve = groupe(rond(0.5, 0.36, 0.6, fer(), 0, 0, 0, 14), rond(0.54, 0.54, 0.08, couleur('#565266'), 0, 0.56, 0, 14)), soufflet = groupe(bloc(0.5, 0.06, 0.42, bois(), 0, 0.12), penche(bloc(0.5, 0.06, 0.42, bois(), 0, 0.36), 0, 0.22), bloc(0.4, 0.22, 0.34, couleur('#8a4a3a'), 0, 0.16), penche(rond(0.03, 0.07, 0.3, laiton(), 0, 0, 0, 8), 0, 1.57).translateY(0.3).translateX(0.2));
    const drap = tableau('pancartebrume', 40, 22, (c) => { c.fillStyle = '#e4e8dc'; c.fillRect(0, 0, 40, 22); c.fillStyle = '#7b8a80'; c.fillRect(0, 0, 40, 2); c.fillRect(0, 20, 40, 2); c.fillStyle = '#3d4a42'; [[5, 6, 4, 10], [12, 6, 4, 10], [19, 6, 4, 10], [26, 6, 9, 2], [26, 10, 6, 2], [26, 14, 9, 2]].forEach((q) => c.fillRect(...q)); });
    if (teinte) return groupe(poser(penche(cuve, 0, 1.4), -0.1, 0.44, 0), rond(0.7, 0.6, 0.02, couleur('#a9c4c0'), -0.72, 0, 0.1, 14), poser(soufflet, 0.72, 0, 0.1), tourne(bloc(0.5, 0.02, 0.36, couleur('#e4e8dc'), 0.3, 0, 0.44), 0.4));
    drap.position.set(0.66, 0.98, -0.1); const g = groupe(...[-0.3, 0, 0.3].map((x, i) => penche(bloc(0.5, 0.12, 0.12, boisSombre(), -0.42 + x * 0.5, 0.02, 0.1 - i * 0.1), 0, 0.1)), rond(0.24, 0.3, 0.1, lueur('#ff8a3a', 1.7), -0.42, 0.06, 0, 10), poser(cuve, -0.42, 0.2, 0), rond(0.47, 0.47, 0.02, lueur('#e4efe6', 1), -0.42, 0.845, 0, 14), poser(soufflet, 0.44, 0, 0.34), bloc(0.06, 1.7, 0.06, bois(), 0.66, 0, -0.16), drap); g.userData.fumee = [-0.42, 1, 0]; return g;
  }
  /** Le lavoir : un toit de mousse, un bassin, et des draps pour se cacher derriere. Trois cases de large, deux de profondeur. */
  function lavoir() {
    const toit = [-1, 1].map((s) => penche(bloc(3.1, 0.09, 1.12, surface('feuilles', ['#23402f', '#38593f', '#577a53', '#85a472'], 57), 0, 2.36, s * 0.44), s * 0.5)), drap = (x, l, h, t) => bloc(l, h, 0.035, couleur(t), x, 1.62 - h, 0.72);
    return groupe(bloc(2.7, 0.5, 1.2, pierre(), 0, 0, -0.14), poser(EAUX3D.bassin(1.18, 0.43, { ton: 'lait', forme: 'droite' }), 0, 0.515, -0.14), ...[[-1.36, -0.72], [1.36, -0.72], [-1.36, 0.7], [1.36, 0.7]].map(([x, z]) => bloc(0.12, 2.2, 0.12, boisSombre(), x, 0, z)), bloc(2.9, 0.1, 0.12, bois(), 0, 2.14, 0.7), ...toit, bloc(3.1, 0.08, 0.12, boisSombre(), 0, 2.62, 0), bloc(2.7, 0.02, 0.02, corde(), 0, 1.62, 0.72), drap(-0.86, 0.76, 1.0, '#f1efe2'), drap(-0.06, 0.6, 0.78, '#cfd9cc'), drap(0.8, 0.8, 1.06, '#e9dcc0'), penche(bloc(0.4, 0.05, 0.6, bois(), 1, 0.5, 0.34), 0.4));
  }
  /** Une table de la taverne, ou l'on mange les yeux fermes. teinte 0 : la bougie eteinte ; 1 : allumee, pour deux. Deux cases de large. */
  function table_tatons({ teinte = 0 }) {
    const nappe = couleur('#3f5f58'), chaise = (x, s) => groupe(bloc(0.4, 0.07, 0.4, bois(), x, 0.44), bloc(0.06, 0.62, 0.4, bois(), x + s * 0.18, 0.48), ...[[-0.15, -0.15], [0.15, 0.15], [-0.15, 0.15], [0.15, -0.15]].map(([a, b]) => bloc(0.05, 0.44, 0.05, boisSombre(), x + a, 0, b))), bol = (x) => poser(groupe(rond(0.15, 0.08, 0.09, ivoire(), 0, 0, 0, 12), rond(0.13, 0.13, 0.02, couleur('#c8783c'), 0, 0.08, 0, 12)), x, 0.8, 0.08);
    return groupe(chaise(-0.78, -1), chaise(0.78, 1), rond(0.56, 0.62, 0.72, nappe, 0, 0.04, 0, 18), rond(0.58, 0.58, 0.05, couleur('#557a70'), 0, 0.75, 0, 18), rond(0.05, 0.06, 0.2, ivoire(), 0, 0.8, -0.1, 8), ...(teinte ? [boule(0.055, lueur('#ffc46b', 2), 0, 1.05, -0.1), bol(-0.28), bol(0.28)] : [boule(0.02, nuit(), 0, 1.02, -0.1)]));
  }
  /** Neuf balais, un par an, de plus en plus courts. Deux cases de large. */
  const rang_balais = () => groupe(bloc(1.86, 0.1, 0.1, bois(), 0, 1.24, -0.12), ...enLigne(9, 1.56, (x, i) => { const h = 1.5 - i * 0.03, usure = 0.34 - i * 0.03; return penche(groupe(bloc(0.045, h - usure, 0.045, bois(), x, usure, 0), rond(0.05, 0.085, usure, couleur(['#c8a45a', '#b8924a'][i % 2]), x, 0, 0, 8), rond(0.055, 0.055, 0.04, couleur('#8a4a3a'), x, usure - 0.02, 0, 8)), -0.1); }));

  return { cornet_appel, tuyaux_voix, lanterne_galets, haie_oreille, machine_brume, lavoir, table_tatons, rang_balais };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
