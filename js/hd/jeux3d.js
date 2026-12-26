// Les objets des epreuves : cloches, lampes, caisses, leviers, miroirs, fanions... Modeles originaux, pied en (0, 0, 0), face vers +z.
// Etats : userData.allumer(oui), userData.ouvrir(oui), userData.orienter(0 ou 1).
var JEUX3D = (function (T, X, K, BATI) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, poser, fer, laiton, pierre, corde } = BATI;
  const CLOCHES = ['#d9a441', '#c9793a', '#8fb0b8', '#b9584a', '#7f9a5c', '#a98ac0'];
  const metal = (c) => K.materiau('poli' + c, () => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.18, flatShading: true }));
  /** Change la matiere d'un morceau selon l'etat. */
  const basculer = (m, eteint, allume) => (oui) => { m.material = oui ? allume : eteint; };

  /** Cloche dans son portique. teinte : rang de la couleur ; taille : 1 par defaut. */
  function cloche({ teinte = 0, taille = 1 }) {
    const c = CLOCHES[teinte % CLOCHES.length], corps = K.groupe(rond(0.1, 0.29, 0.34, metal(c), 0, -0.44, 0, 10), rond(0.31, 0.31, 0.06, metal(c), 0, -0.48, 0, 10), boule(0.07, fer(), 0, -0.5)), q = groupe(bloc(0.1, 1.3, 0.1, bois(), -0.42), bloc(0.1, 1.3, 0.1, bois(), 0.42), bloc(1.08, 0.12, 0.14, boisSombre(), 0, 1.28), bloc(0.24, 0.08, 0.34, boisSombre(), -0.42), bloc(0.24, 0.08, 0.34, boisSombre(), 0.42), corps), halo = rond(0.34, 0.36, 0.05, lueur('#ffd76a', 1.8), 0, 0.02, 0, 12);
    corps.position.y = 1.2; halo.visible = false; q.add(halo); q.scale.setScalar(taille); let anime = false; q.userData = { allumer: (oui) => { anime = Boolean(oui); halo.visible = anime; }, tourner: (t) => { corps.rotation.z = anime ? Math.sin(t * 5) * 0.16 : 0; } }; return q;
  }
  /** Lampadaire : la flamme s'allume. */
  function lampe({ teinte = '#ffc46b' }) {
    const f = fer(), verre = bloc(0.26, 0.32, 0.26, lueur('#2b3040', 1), 0, 1.36), q = groupe(bloc(0.36, 0.12, 0.36, pierre()), bloc(0.1, 1.3, 0.1, f, 0, 0.1), bloc(0.34, 0.05, 0.34, f, 0, 1.32), verre, bloc(0.36, 0.06, 0.36, f, 0, 1.68), rond(0.02, 0.2, 0.16, f, 0, 1.74, 0, 4)); verre.castShadow = false;
    q.userData = { allumer: basculer(verre, lueur('#2b3040', 1), lueur(teinte, 3)), lampe: [0, 1.5, 0.3, teinte, 8], selon: true }; return q;
  }
  /** Caisse cerclee, juste assez lourde pour se laisser pousser. */
  function caisse({ teinte = '#c2352a' }) { const c = K.caisse(0.84), m = couleur(teinte); return groupe(c, bloc(0.88, 0.09, 0.88, fer(), 0, 0.12), bloc(0.88, 0.09, 0.88, fer(), 0, 0.62), bloc(0.36, 0.05, 0.36, m, 0, 0.83), bloc(0.3, 0.26, 0.02, m, 0, 0.3, 0.43)); }
  /** Tonneau debout que l'on fait rouler sur sa base. */
  function fut({ teinte = '#e0a02c' }) { const q = groupe(rond(0.34, 0.3, 0.42, bois(), 0, 0.4, 0, 12), rond(0.3, 0.34, 0.42, bois(), 0, 0, 0, 12)); [0.1, 0.4, 0.7].forEach((y) => q.add(rond(0.355, 0.355, 0.06, fer(), 0, y, 0, 12))); q.add(rond(0.22, 0.22, 0.03, couleur(teinte), 0, 0.81, 0, 12)); return q; }
  /** Levier de fonte sur son socle. */
  function levier({ teinte = '#c2352a' }) { const bras = groupe(bloc(0.08, 0.72, 0.08, fer()), boule(0.12, couleur(teinte), 0, 0.76)), q = groupe(bloc(0.62, 0.22, 0.42, pierre()), bloc(0.34, 0.12, 0.2, laiton(), 0, 0.22), bras); bras.position.y = 0.28; bras.rotation.z = 0.6; q.userData = { allumer: (oui) => { bras.rotation.z = oui ? -0.6 : 0.6; } }; return q; }
  /** Travee de pont : relevee, puis posee sur l'eau. sens : 'est' si l'on y marche de gauche a droite. */
  function travee({ sens }) {
    const pont = new T.Group(); for (let i = 0; i < 4; i++) pont.add(bloc(0.94, 0.07, 0.22, i % 2 ? bois() : boisSombre(), 0, 0, -0.36 + i * 0.245)); pont.add(bloc(0.07, 0.06, 1, boisSombre(), -0.36, -0.05), bloc(0.07, 0.06, 1, boisSombre(), 0.36, -0.05)); const pivot = groupe(pont), q = groupe(pivot, bloc(0.1, 0.9, 0.1, fer(), -0.46, -0.7, -0.46), bloc(0.1, 0.9, 0.1, fer(), 0.46, -0.7, -0.46));
    pont.position.z = 0.48; pivot.position.set(0, -0.04, -0.48); const cadre = groupe(q); cadre.rotation.y = sens === 'est' ? Math.PI / 2 : 0; cadre.userData = { ouvrir: (oui) => { pivot.rotation.x = oui ? 0 : -1.25; } }; cadre.userData.ouvrir(false); return cadre;
  }
  /** Miroir sur pied, qui renvoie la lumiere d'equerre. */
  function miroir({ teinte = '#e8f6fb' }) {
    const glace = bloc(0.92, 0.86, 0.05, K.materiau('tain' + teinte, () => new T.MeshLambertMaterial({ color: teinte, emissive: '#9fd8ee', emissiveIntensity: 0.55 })), 0, 0.36), dos = bloc(1.02, 0.96, 0.06, laiton(), 0, 0.31, -0.04), tete = groupe(glace, dos), q = groupe(rond(0.3, 0.36, 0.14, pierre(), 0, 0, 0, 10), rond(0.05, 0.05, 0.34, fer(), 0, 0.1, 0, 6), tete);
    let vise = 0; q.userData = { orienter: (n) => { vise = n ? -Math.PI / 4 : Math.PI / 4; if (tete.userData.pose === undefined) { tete.rotation.y = vise; tete.userData.pose = true; } }, tourner: () => { tete.rotation.y += (vise - tete.rotation.y) * 0.2; } }; q.userData.orienter(0); return q;
  }
  /** Lentille sur trepied : d'ou part le rayon. */
  function lentille() { const v = rond(0.3, 0.3, 0.12, lueur('#fff2b8', 2.6), 0, 0, 0, 12), q = groupe(v, rond(0.36, 0.36, 0.08, laiton(), 0, 0.02, 0, 12)); q.children.forEach((m) => { m.rotation.x = Math.PI / 2; m.position.y = 0.78; }); [-0.3, 0, 0.3].forEach((x, i) => { const p = bloc(0.06, 0.72, 0.06, bois(), x * 0.8, 0, i === 1 ? -0.22 : 0.12); p.rotation.z = -x * 0.5; q.add(p); }); q.userData.lampe = [0, 0.9, 0.3, '#fff0b0', 6]; return q; }
  /** Prisme a eveiller. */
  function prisme({ teinte = '#8fe0ff' }) {
    const eteint = K.materiau('prisme0', () => new T.MeshLambertMaterial({ color: '#5c6f82', flatShading: true })), m = new T.Mesh(K.geo('octa', () => new T.SphereGeometry(0.36, 4, 2)), eteint), q = groupe(rond(0.34, 0.42, 0.3, pierre(), 0, 0, 0, 8), rond(0.12, 0.2, 0.16, laiton(), 0, 0.3, 0, 8), m); m.scale.y = 1.5; m.position.y = 0.98; m.castShadow = true;
    q.userData = { allumer: basculer(m, eteint, lueur(teinte, 2.4)), tourner: (t) => { m.rotation.y = t * 0.9; m.position.y = 0.98 + Math.sin(t * 1.8) * 0.05; }, lampe: [0, 1, 0.2, teinte, 10], selon: true }; return q;
  }
  /** Fanion de course : il se dresse quand on l'a touche. */
  function fanion({ teinte = '#e0a02c' }) { const terne = DRAPEAUX3D.uni(teinte, 0.56, 0.36), or = DRAPEAUX3D.uni('#ffd76a', 0.56, 0.36), mat = groupe(bloc(0.06, 1.4, 0.06, bois()), terne, or), q = groupe(rond(0.24, 0.3, 0.12, pierre(), 0, 0, 0, 8), mat); [terne, or].forEach((d) => d.position.set(0.03, 1.02, 0)); q.userData = { allumer: (oui) => { or.visible = Boolean(oui); terne.visible = !oui; } }; q.userData.allumer(false); return q; }
  // De quoi est fait ce qu'on creuse : le sol, ses quatre tons, et les restes qui depassent.
  const MOTTES = {
    '#d8a860': { sol: 'sable', tons: ['#a87c44', '#cc9f5c', '#e4c27e', '#f6e0aa'] },
    '#5a4a4c': { sol: 'terre', tons: ['#2a2226', '#443a3e', '#62565c', '#8a7c82'] },
    '#7c8894': { sol: 'terre', tons: ['#3a3438', '#565056', '#78747c', '#a4a2aa'], restes: true },
  }, FOND = ['#120d0e', '#1c1516', '#281e1e', '#382a28'], TOLES = [['#5c3c2c', '#7c5440', '#a07458', '#c89c7c'], ['#4c5460', '#687480', '#8c98a4', '#b4c0c8']];
  const tole = (g) => LOGIS.surface('tole', TOLES[g % 2], 517 + g % 2), pencher = (q, x, y, z, rx, ry, rz) => { const g = groupe(q); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); return g; };
  /** Ce qui sort d'un tas de ferraille : une roue dentee, une tole pliee, un tuyau. */
  const restes = (g) => [
    pencher(ATELIER3D.rouage('tas', 0.24, tole(g + 1), { dents: 9, e: 0.09, rayons: 4 }), -0.14, 0.2, -0.06, -0.5, 0.4 + g % 5 * 0.3, 0.3), pencher(groupe(bloc(0.44, 0.04, 0.3, tole(g)), pencher(bloc(0.2, 0.04, 0.3, tole(g)), 0.29, 0.05, 0, 0, 0, 0.6)), 0.2, 0.16, 0.12, 0.3, g % 7 * 0.6, 0.4),
    pencher(BATI.maille('tuyautas', () => BATI.boyau([[0, 0, 0], [0, 0.26, 0], [0.08, 0.36, 0], [0.28, 0.38, 0]], [0.06, 0.06, 0.06, 0.06], 8), tole(g + 1)), 0.08, 0.1, -0.2, 0, 1.2 + g % 4, -0.3),
  ];
  /** Tas a creuser ; ouvert, c'est un trou et de la terre retournee. teinte : l'une des MOTTES. */
  function tas({ teinte = '#5a4a4c', x = 0, y = 0 }) {
    const { sol, tons, restes: metal } = MOTTES[teinte] || MOTTES['#5a4a4c'], g = 1 + (x * 7 + y * 13) % 80, amas = (axes, t, px, py, pz, n) => { const m = AMAS3D.tas(sol, t, axes, g + n); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; return m; };
    const plein = groupe(amas([0.48, 0.3, 0.38], tons, 0, 0, 0, 0), amas([0.24, 0.14, 0.2], tons, 0.32, 0, 0.2, 1), amas([0.18, 0.1, 0.16], tons, -0.36, 0, 0.18, 2), ...(metal ? restes(g) : [])), ouvert = groupe(amas([0.52, 0.17, 0.42], tons, 0, 0, 0, 3), amas([0.3, 0.05, 0.2], FOND, 0, 0.135, 0.05, 4), amas([0.22, 0.17, 0.18], tons, -0.44, 0, 0.2, 5), amas([0.2, 0.13, 0.16], tons, 0.42, 0, 0.24, 6));
    const q = groupe(plein, ouvert); q.userData = { ouvrir: (oui) => { plein.visible = !oui; ouvert.visible = Boolean(oui); } }; q.userData.ouvrir(false); return q;
  }
  /** Pierre gravee. */
  function stele({ teinte = '#8fdcff', lignes = 4 }) { const q = groupe(bloc(0.86, 0.14, 0.44, pierre()), bloc(0.7, 1.24, 0.24, pierre(), 0, 0.12), bloc(0.5, 0.16, 0.24, pierre(), 0, 1.34)), traits = []; for (let i = 0; i < lignes; i++) { const l = 0.44 - (i * 7 % 3) * 0.08, m = bloc(l, 0.05, 0.02, couleur('#5b5048'), 0, 1.12 - i * 0.2, 0.125); m.castShadow = false; traits.push(m); q.add(m); } q.userData = { allumer: (oui) => traits.forEach((m) => { m.material = oui ? lueur(teinte, 1.8) : couleur('#5b5048'); }) }; return q; }
  /** Grande corne ou l'on souffle. teinte : rang, du grave a l'aigu. */
  function corne({ teinte = 0 }) { const c = ['#e6d3a8', '#c9a877', '#a98058', '#7d5a44'][teinte % 4], r = 1.2 - teinte * 0.14, pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [(-0.55 + t * 0.95) * r, (0.55 + Math.sin(t * 1.9) * 0.62) * r, 0]; }), q = groupe(BATI.maille('corne' + teinte % 4, () => BATI.boyau(pts, pts.map((_, i) => 0.05 + (i / 8) ** 1.6 * 0.24 * r), 8), couleur(c)), bloc(0.14, 0.56 * r, 0.14, boisSombre(), -0.3 * r), bloc(0.14, 0.86 * r, 0.14, boisSombre(), 0.14 * r), bloc(0.9 * r, 0.1, 0.36, boisSombre())), halo = rond(0.4, 0.42, 0.05, lueur('#ffd76a', 1.8), 0, 0.02, 0, 12); halo.visible = false; q.add(halo); q.userData = { allumer: (oui) => { halo.visible = Boolean(oui); } }; return q; }
  /** Vanne a volant. */
  function vanne({ teinte = '#c2352a' }) { const roue = BATI.maille('volant', () => BATI.boyau(BATI.arc(0, 0, 0.26, 0, 360, 16), 0.05, 6), couleur(teinte)), q = groupe(rond(0.2, 0.24, 0.6, fer(), 0, 0, 0, 10), rond(0.28, 0.28, 0.08, laiton(), 0, 0.24, 0, 10), roue, bloc(0.48, 0.04, 0.04, couleur(teinte), 0, 0.7, 0.2), bloc(0.04, 0.48, 0.04, couleur(teinte), 0, 0.48, 0.2)); roue.position.set(0, 0.72, 0.2); roue.castShadow = true; q.userData = { allumer: (oui) => { roue.rotation.z = oui ? 0.8 : 0; roue.material = oui ? lueur('#7fe0a0', 1.4) : couleur(teinte); } }; return q; }
  function socle({ teinte = '#c98f3a' }) { const o = boule(0.16, couleur(teinte), 0, 0.92), q = groupe(rond(0.4, 0.46, 0.2, pierre(), 0, 0, 0, 10), rond(0.26, 0.32, 0.5, pierre(), 0, 0.2, 0, 10), rond(0.38, 0.34, 0.1, pierre(), 0, 0.7, 0, 10), o); q.userData = { ouvrir: (oui) => { o.visible = !oui; } }; return q; }

  /** Enclume sur son billot ; allumee, le fer pose dessus est rouge. */
  function enclume() {
    const f = couleur('#4a4650'), clair = couleur('#6e6a78'), tiede = couleur('#7a4a3a'), rouge = lueur('#ff7a2e', 2.4), barre = bloc(0.9, 0.09, 0.16, tiede, 0.1, 1.02), corne = rond(0.02, 0.16, 0.6, f, 0, 0, 0, 8), q = groupe(rond(0.46, 0.52, 0.46, bois(), 0, 0, 0, 10), rond(0.48, 0.48, 0.07, fer(), 0, 0.3, 0, 10), bloc(0.72, 0.12, 0.42, f, 0, 0.46), bloc(0.42, 0.2, 0.28, f, 0, 0.56), bloc(1.06, 0.24, 0.42, f, 0.04, 0.76), bloc(1.06, 0.03, 0.42, clair, 0.04, 1), corne, barre);
    corne.rotation.z = Math.PI / 2; corne.position.set(-0.48, 0.88, 0); const marteau = groupe(bloc(0.07, 0.7, 0.07, bois()), bloc(0.36, 0.2, 0.2, fer(), 0, 0.62)); marteau.position.set(0.86, 0, 0.1); marteau.rotation.z = -0.34; q.add(marteau); q.userData = { allumer: basculer(barre, tiede, rouge), lampe: [0, 1.4, 0.5, '#ff8a3a', 10], selon: true }; return q;
  }
  /** Fer a gaufres pendu a son poteau ; ouvert : on l'a pris. */
  function gaufrier() {
    const f = couleur('#4a4650'), clair = couleur('#77727f'), disque = rond(0.3, 0.3, 0.1, f, 0, 0, 0, 16), fer2 = groupe(disque); disque.rotation.x = Math.PI / 2; [-0.14, 0, 0.14].forEach((d) => fer2.add(bloc(0.03, 0.46, 0.03, clair, d, -0.23, 0.1), bloc(0.46, 0.03, 0.03, clair, 0, d - 0.015, 0.1))); fer2.add(bloc(0.07, 0.42, 0.06, f, -0.05, 0.26, 0.05), bloc(0.07, 0.42, 0.06, bois(), 0.05, 0.28, 0.05)); fer2.position.set(0.06, 0.86, 0.12);
    const q = groupe(bloc(0.5, 0.12, 0.4, pierre()), bloc(0.12, 1.86, 0.12, boisSombre(), 0, 0.12, -0.04), bloc(0.6, 0.1, 0.1, boisSombre(), 0.06, 1.76, 0), bloc(0.46, 0.3, 0.05, couleur('#c2352a'), 0, 0.24, 0.06), fer2); q.userData = { ouvrir: (oui) => { fer2.visible = !oui; } }; return q;
  }

  return { jeu_enclume: enclume, jeu_gaufrier: gaufrier, jeu_cloche: cloche, jeu_lampe: lampe, jeu_caisse: caisse, jeu_fut: fut, jeu_levier: levier, jeu_travee: travee, jeu_miroir: miroir, jeu_lentille: lentille, jeu_prisme: prisme, jeu_fanion: fanion, jeu_tas: tas, jeu_stele: stele, jeu_corne: corne, jeu_vanne: vanne, jeu_socle: socle };
})(THREE, TEXTURES, KIT, BATI);
