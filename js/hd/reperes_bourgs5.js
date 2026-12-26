// Reperes des villages, cinquieme serie (modeles originaux) : la Residence du Naufrage, la Forge Rouge et les Trois Marmites.
var REPERES_BOURGS5 = (function (T, X, K, B, LOGIS, A, MOBILIER) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { rond, boule, boyau, arc, maille, poser, laiton, fer, corde, pierre, flamme } = B, { enLigne, surface } = LOGIS, { couche } = A;
  const penche = (o, x = 0, z = 0) => { o.rotation.x = x; o.rotation.z = z; return o; };

  // --- La Residence du Naufrage -------------------------------------------------------------------
  const NOMS = ['#c8553d', '#418aa6', '#97a64d', '#dba24a', '#8a6a9a', '#5f9a86', '#c98f3a', '#6a7a94'];
  /** Les boites aux lettres : huit portes de laiton. Celle du bas ne ferme plus, tant elle est pleine. Trois cases de large, contre un mur. */
  function boites_lettres() {
    const portes = NOMS.map((t, i) => { const x = -1.05 + (i % 4) * 0.7, y = 0.92 + Math.floor(i / 4) * 0.62; return groupe(bloc(0.62, 0.54, 0.06, laiton(), x, y, -0.18), bloc(0.4, 0.05, 0.03, couleur('#2a2024'), x, y + 0.36, -0.14), bloc(0.3, 0.12, 0.03, couleur(t), x, y + 0.12, -0.14), boule(0.03, couleur('#fff0c0'), x + 0.24, y + 0.26, -0.13)); });
    const lettres = [0, 1, 2, 3, 4].map((i) => penche(bloc(0.3, 0.02, 0.2, couleur(i % 2 ? '#f1e5c9' : '#e4d2a8'), 1.05 + (i % 3 - 1) * 0.12, 0.86 - i * 0.02, 0.02 + i * 0.05), 0.5 + i * 0.12, (i - 2) * 0.12));
    return groupe(bloc(2.9, 1.4, 0.3, boisSombre(), 0, 0.84, -0.34), bloc(3, 0.1, 0.42, bois(), 0, 2.24, -0.3), ...portes, ...lettres, bloc(0.3, 0.02, 0.22, couleur('#f1e5c9'), 0.92, 0, 0.16), bloc(0.3, 0.02, 0.22, couleur('#e4d2a8'), 1.2, 0, 0.3));
  }
  /** Un boulet, toutes les nuits. teinte 0 : il roule d'un bout a l'autre du couloir ; 1 : cale au fond, il ne bouge plus. Cinq cases de large. */
  function boulet_rouleur({ teinte = 0 }) {
    const b = boule(0.24, couleur('#34303c'), 0, 0.24, 0), m = boule(0.07, couleur('#8a8494'), 0.08, 0.38, 0.14), pris = groupe(b, m), g = groupe(pris, bloc(4.8, 0.02, 0.2, couleur('#4a3a2c'), 0, 0.005));
    if (teinte) { pris.position.x = 2.1; g.add(bloc(0.16, 0.3, 0.5, boisSombre(), 2.42)); return g; }
    const a = (t) => { const k = (t * 0.16) % 1, x = k < 0.62 ? -2.1 + 4.2 * (k / 0.62) ** 2 : 2.1 - 4.2 * Math.sin((k - 0.62) / 0.38 * Math.PI / 2); pris.position.x = x; b.rotation.z = -x / 0.24; }; a(0.6); g.userData.tourner = a; return g;
  }
  /** Le cric de la Residence. teinte 0 : le socle vide, sous une poutre trop basse ; 1 : la vis en place, la poutre levee ; 2 : le cric tout seul, par terre. Deux cases de large. */
  function cric({ teinte = 0 }) {
    const vis = () => groupe(rond(0.34, 0.42, 0.2, fer(), 0, 0, 0, 10), rond(0.13, 0.13, 0.86, couleur('#8a94a0'), 0, 0.2, 0, 10), ...[0, 1, 2, 3, 4, 5].map((i) => rond(0.17, 0.17, 0.05, couleur('#5a636e'), 0, 0.28 + i * 0.13, 0, 10)), rond(0.26, 0.26, 0.1, fer(), 0, 1.04, 0, 10), penche(rond(0.04, 0.04, 1.3, laiton(), -0.65, 0.62, 0, 7), 0, -Math.PI / 2), boule(0.09, couleur('#c8553d'), 0.66, 0.62, 0), boule(0.09, couleur('#c8553d'), -0.66, 0.62, 0));
    if (teinte === 2) return groupe(poser(penche(vis(), 0, 1.25), 0.55, 0.32, 0));
    const poutre = penche(bloc(2, 0.34, 0.5, boisSombre(), 0, teinte ? 1.16 : 0.9, -0.1), 0, teinte ? 0 : -0.16), g = groupe(poutre, bloc(1.5, 0.12, 0.8, couleur('#6a6470')), bloc(0.2, 1, 0.3, boisSombre(), -0.95, 0, -0.3)); if (teinte) g.add(poser(vis(), 0, 0.12, 0.02)); else g.add(rond(0.3, 0.3, 0.02, couleur('#2a2024'), 0, 0.12, 0.16, 10)); return g;
  }
  /** Le coin qui tenait tout. teinte 0 : coince sous la coque ; 1 : sorti, pose sur la tranche, et l'on voit le dos grave. Deux cases de large. */
  function coin({ teinte = 0 }) {
    if (!teinte) return groupe(penche(bloc(1.7, 0.3, 0.7, couleur('#7a5436'), 0, 0.06), 0, -0.14), bloc(2, 0.5, 0.5, boisSombre(), 0, 0.5, -0.2), rond(0.5, 0.56, 0.05, couleur('#4a4350'), -0.3, 0, 0.2, 12));
    const dos = MOBILIER.tableau('coingrave', 52, 20, (c) => { c.fillStyle = '#7a5436'; c.fillRect(0, 0, 52, 20); c.fillStyle = '#93693f'; for (let y = 2; y < 20; y += 5) c.fillRect(0, y, 52, 1); c.fillStyle = '#2f1f16'; [[5, 5, 7], [14, 5, 5], [22, 5, 8], [33, 5, 4], [39, 5, 7], [12, 12, 9], [24, 12, 6], [44, 13, 3]].forEach(([x, y, l]) => { c.fillRect(x, y, l, 1); c.fillRect(x, y + 3, l, 1); for (let i = 0; i < l; i += 2) c.fillRect(x + i, y, 1, 4); }); });
    dos.position.set(0, 0.1, 0.21); return groupe(bloc(1.7, 0.66, 0.4, couleur('#7a5436'), 0, 0.08), dos, penche(bloc(0.5, 0.5, 0.4, couleur('#6a4630'), 0.78, 0.08), 0, 0.3));
  }
  const couvercle = () => groupe(rond(0.34, 0.36, 0.05, couleur('#b8c4cc'), 0, 0.02, 0, 16), rond(0.26, 0.26, 0.03, couleur('#d8e2e8'), 0, 0.07, 0, 16), boule(0.06, boisSombre(), 0, 0.14, 0));
  /** Une poche d'air sous la coque : la table mise pour un, et la quille d'un tout petit bateau, qui soutient le grand. Quatre cases de large. */
  function quille_calee() {
    const cotes = enLigne(5, 2.8, (x) => maille('membre', () => boyau([[0, 0, -0.5], [0, 0.6, -0.42], [0, 1.1, -0.1], [0, 1.24, 0.3]], 0.07, 5), bois()).translateX(x));
    return groupe(...[].concat(cotes), penche(bloc(3.8, 0.3, 0.3, boisSombre(), 0, 0.02, -0.4), 0, 0), bloc(0.34, 1.5, 0.34, boisSombre(), 1.7, 0, -0.3), bloc(4, 0.3, 0.7, couleur('#4a3a34'), 0, 1.4, -0.1), bloc(0.6, 0.26, 0.04, couleur('#e4d2a8'), -1.2, 0.7, 0.1), rond(0.05, 0.05, 0.9, corde(), 0.4, 0.5, 0.2, 6), rond(0.12, 0.12, 0.2, lueur('#ffcf7c', 1.5), 0.4, 0.34, 0.2, 8));
  }

  // --- La Forge Rouge --------------------------------------------------------------------------------
  const fonte = () => surface('tole', ['#2a2932', '#403e4b', '#5c5968', '#898593'], 9), ROUGE = (force = 1.5) => lueur('#ff7a2c', force);
  /** Les coups du Grand Marteau : il tombe quand il en a envie. Duree de chacun, en secondes. */
  const COUPS = [3.4, 1.1, 5.2, 2.3, 0.9, 4.4, 1.7], CYCLE = COUPS.reduce((a, b) => a + b, 0), REBOND = 0.06, MONTEE = 0.6, CHUTE = 0.96;
  /** Hauteur de la tete a l'instant t : 0, posee ; 1, tout en haut. Elle rebondit, remonte, attend, et tombe d'un coup. */
  function levee(t) {
    let r = t % CYCLE; for (const d of COUPS) { if (r >= d) { r -= d; continue; } const k = r / d; if (k < REBOND) return Math.abs(Math.sin(k / REBOND * Math.PI)) * 0.08; if (k < CHUTE) return Math.min(1, (k - REBOND) / MONTEE) ** 0.8; return 1 - ((k - CHUTE) / (1 - CHUTE)) ** 2; } return 0;
  }
  /** Le Grand Marteau. teinte 0 : il monte et retombe quand il veut ; 1 : pose sur son enclume, il se repose. Cinq cases de large, trois de profondeur. */
  function grand_marteau({ teinte = 0 }) {
    const m = fonte(), bras = groupe(bloc(4.9, 0.42, 0.5, boisSombre(), 0.3, -0.21), bloc(1.5, 1.5, 1.3, m, -1.9, -1.32), bloc(1.66, 0.26, 1.46, couleur('#8a94a0'), -1.9, -1.5), bloc(0.9, 0.9, 0.9, m, 2.4, -0.5), ...[-1.2, -0.2, 0.9].map((x) => bloc(0.16, 0.5, 0.58, laiton(), x, -0.25)));
    bras.position.set(0.6, 2.5, -0.2); const eclat = bloc(1.8, 0.04, 1.6, ROUGE(), -1.3, 1, -0.2); eclat.castShadow = false; eclat.visible = false;
    const g = groupe(bloc(4.8, 0.3, 2.6, pierre()), bloc(1.9, 0.7, 1.7, m, -1.3, 0.3, -0.2), ...[-0.78, 0.38].map((z) => bloc(0.4, 2.9, 0.36, bois(), 0.6, 0.3, z)), bloc(0.6, 0.3, 1.7, boisSombre(), 0.6, 3.1, -0.2), couche(rond(0.2, 0.2, 1.5, laiton(), 0, 0, 0, 10), 0.6, 2.5, -0.2), eclat, bras);
    if (teinte) return g; const bouge = (t) => { const h = levee(t); bras.rotation.z = -0.46 * h; eclat.visible = h < 0.07; }; bouge(2.4); g.userData.tourner = bouge; return g;
  }
  /** La grande roue, sous le marteau. teinte 0 : une dent manque, elle avance par a-coups ; 1 : entiere, elle tourne rond. Trois cases de large. */
  function roue_dentee({ teinte = 0 }) {
    const N = 18, R = 1.12, VIDE = 4, m = fonte(), dents = Array.from({ length: N }, (_, i) => i).filter((i) => teinte || i !== VIDE).map((i) => { const a = i / N * Math.PI * 2, d = bloc(0.24, 0.24, 0.34, i === VIDE ? laiton() : couleur('#6a6676')); d.position.set(Math.cos(a) * (R + 0.1), Math.sin(a) * (R + 0.1), 0); d.rotation.z = a; return d; });
    const roue = groupe(couche(rond(R, R, 0.26, m, 0, 0, 0, 26), 0, 0, 0), ...dents, ...[0, 1, 2, 3, 4].map((i) => couche(rond(0.24, 0.24, 0.29, couleur('#17131c'), 0, 0, 0, 12), Math.cos(i * 1.257) * 0.68, Math.sin(i * 1.257) * 0.68, 0)), couche(rond(0.2, 0.2, 0.4, laiton(), 0, 0, 0, 12), 0, 0, 0)); roue.position.set(0, 1.44, 0.02);
    const g = groupe(bloc(2.9, 0.2, 0.9, pierre()), bloc(0.34, 1.6, 0.24, boisSombre(), 0, 0.2, -0.34), bloc(0.26, 2.7, 0.26, bois(), -1.42, 0.2, -0.2), bloc(0.26, 2.7, 0.26, bois(), 1.42, 0.2, -0.2), bloc(3.1, 0.24, 0.3, bois(), 0, 2.8, -0.2), roue), CRAN = Math.PI * 2 / N;
    const tourne = teinte ? (t) => { roue.rotation.z = -t * 0.22; } : (t) => { const n = Math.floor(t / 0.8), k = Math.min(1, (t / 0.8 - n) * 4); roue.rotation.z = -(n + k) * CRAN + (n % N === VIDE ? Math.sin(k * 9) * 0.05 : 0); }; tourne(0.4); g.userData.tourner = tourne; return g;
  }
  /** Un coffre sans serrure ni charniere. teinte 0 : ferme ; 1 : ferme, mais quelque chose y luit et souleve le couvercle ; 2 : ouvert et vide. */
  function coffre_muet({ teinte = 0 }) {
    const m = fonte(), dessus = groupe(bloc(1.26, 0.16, 0.86, m, 0, 0, 0.43), bloc(0.3, 0.05, 0.3, laiton(), 0, 0.16, 0.43)); dessus.position.set(0, 0.62, -0.43);
    const g = groupe(bloc(1.2, 0.62, 0.8, m), ...[-0.5, 0.5].map((x) => bloc(0.12, 0.64, 0.86, laiton(), x)), bloc(0.4, 0.2, 0.03, laiton(), 0, 0.24, 0.41), dessus); if (!teinte) return g;
    if (teinte === 2) { dessus.rotation.x = -1.9; g.add(bloc(1, 0.02, 0.62, couleur('#17131c'), 0, 0.62)); return g; }
    const souleve = (t) => { dessus.rotation.x = -0.07 - Math.abs(Math.sin(t * 2.2)) * 0.07; }; souleve(0.7); g.add(bloc(1.18, 0.06, 0.8, lueur('#ffcf7c', 1.6), 0, 0.6)); g.userData = { lampe: [0, 0.9, 0.8, '#ffcf7c', 6], tourner: souleve }; return g;
  }
  /** Quarante cuilleres au mur, toutes pareilles. Presque. teinte 1 : celle qui jaunit est partie, il reste son crochet. Trois cases de large. */
  function cuilleres_murales({ teinte = 0 }) {
    const t = MOBILIER.tableau('quarantecuilleres' + teinte, 90, 40, (c) => { c.fillStyle = '#4a2f26'; c.fillRect(0, 0, 90, 40); c.fillStyle = '#6b452f'; c.fillRect(2, 2, 86, 36); for (let i = 0; i < 40; i++) { const x = 5 + (i % 10) * 8.4, y = 4 + Math.floor(i / 10) * 8.8, or = i === 27; if (or && teinte) { c.fillStyle = '#33211c'; c.fillRect(Math.round(x) + 1, Math.round(y), 2, 3); continue; } c.fillStyle = '#33211c'; c.fillRect(Math.round(x) + 1, Math.round(y) + 1, 4, 7); c.fillStyle = or ? '#e8c868' : '#aab4bc'; c.fillRect(Math.round(x), Math.round(y), 4, 3); c.fillRect(Math.round(x) + 1, Math.round(y) + 3, 2, 4); c.fillStyle = or ? '#fff2b0' : '#e2e8ec'; c.fillRect(Math.round(x), Math.round(y), 2, 1); } });
    t.position.set(0, 0.7, -0.36); return groupe(t, bloc(2.96, 0.06, 0.1, boisSombre(), 0, 0.62, -0.38), bloc(2.96, 0.06, 0.1, boisSombre(), 0, 1.96, -0.38));
  }
  /** L'etagere a bougies. teinte 0 : toutes couchees par les secousses ; 1 : debout, et allumees. Deux cases de large. */
  function bougies({ teinte = 0 }) {
    const TONS = ['#f3ead2', '#e8c35a', '#d98a5a', '#c9d2a0'], g = groupe(...[0.5, 1.1].map((y) => bloc(1.9, 0.06, 0.4, bois(), 0, y)), ...[-0.95, 0.95].map((x) => bloc(0.08, 1.6, 0.4, boisSombre(), x)), ...[0.56, 1.16].flatMap((y, r) => enLigne(5, 1.5, (x, i) => { const h = 0.2 + ((i + r) % 3) * 0.07, b = rond(0.055, 0.055, h, couleur(TONS[(i + r) % 4]), 0, 0, 0, 8); return teinte ? poser(groupe(b, boule(0.04, lueur('#ffd27a', 1.8), 0, h + 0.06, 0)), x, y, 0.04) : poser(penche(groupe(b), 0, (i % 2 ? 1 : -1) * 1.52), x, y + 0.055, 0.04); })));
    if (teinte) g.userData.lampe = [0, 1.7, 0.6, '#ffd08a', 8]; return g;
  }
  /** Du fer qui ne sonne pas, dans sa roche. teinte 1 : on s'est servi. Deux cases de large. */
  function filon({ teinte = 0 }) {
    const r = A.roche('filon', ['#2c2228', '#46363c', '#625054', '#867274']), eclats = [[-0.5, 0.5, 0.44], [-0.2, 0.76, 0.36], [0.1, 0.44, 0.44], [0.44, 0.6, 0.38], [0.3, 0.2, 0.52], [-0.3, 0.2, 0.5]];
    return groupe(boule(0.7, r, -0.34, 0.34, -0.1), boule(0.56, r, 0.42, 0.3, -0.06), boule(0.4, r, 0, 0.82, -0.16), ...(teinte ? [boule(0.3, couleur('#120d14'), -0.02, 0.5, 0.36)] : eclats.map(([x, y, z], i) => penche(bloc(0.26, 0.17, 0.17, couleur(['#6a80b0', '#9ab0d8', '#50689a'][i % 3]), x, y, z), 0.3, i * 0.7))));
  }
  const bobine = () => groupe(rond(0.34, 0.34, 0.07, bois(), 0, 0, 0, 14), ...[0, 1, 2, 3].map((i) => rond(0.25, 0.25, 0.07, couleur(i % 2 ? '#aab4bc' : '#8a94a0'), 0, 0.07 + i * 0.07, 0, 14)), rond(0.34, 0.34, 0.07, bois(), 0, 0.35, 0, 14), bloc(0.4, 0.03, 0.03, couleur('#aab4bc'), 0.36, 0.02, 0.1));
  /** Une ligne lancee dans la lave. teinte 1 : du fil de fer, et ca tire. */
  function canne_lave({ teinte = 0 }) {
    const points = teinte ? [[-0.4, 0.3, 0], [0.2, 0.96, 0], [0.8, 1.16, 0], [1.2, 0.86, 0]] : [[-0.4, 0.3, 0], [0.3, 0.9, 0], [1.2, 1.5, 0]];
    return groupe(bloc(0.08, 0.56, 0.08, boisSombre(), -0.14), bloc(0.3, 0.06, 0.08, boisSombre(), -0.14, 0.5), maille('cannelave' + teinte, () => boyau(points, [0.05, 0.04, 0.03, 0.02].slice(0, points.length), 5), bois()), bloc(0.022, teinte ? 0.82 : 0.7, 0.022, couleur(teinte ? '#c8d0d8' : '#6a4a34'), 1.2, teinte ? 0.02 : 0.8), ...(teinte ? [boule(0.1, laiton(), 1.2, 0.02, 0)] : []));
  }
  /** Une baignoire de fonte, encore tiede. Deux cases de large. */
  function baignoire() {
    const g = groupe(bloc(1.5, 0.5, 0.72, fonte(), 0, 0.18), bloc(1.64, 0.1, 0.86, couleur('#f1ebe0'), 0, 0.66), poser(EAUX3D.bassin(0.68, 0.28, { ton: 'chaude', forme: 'droite' }), 0, 0.765, 0), ...[[-0.6, 0.26], [0.6, 0.26], [-0.6, -0.26], [0.6, -0.26]].map(([x, z]) => rond(0.08, 0.05, 0.2, laiton(), x, 0, z, 6)), ...[[-0.4, 0.1], [-0.2, -0.08], [0.3, 0.06], [0.46, -0.1]].map(([x, z], i) => boule(0.1 + (i % 2) * 0.03, couleur('#ffffff'), x, 0.8, z)), rond(0.05, 0.05, 0.3, laiton(), 0.8, 0.6, 0, 6)); g.userData.fumee = [0, 0.9, 0]; return g;
  }
  /** Un ecriteau qui ne tient plus que par une vis. */
  const ecriteau_penche = () => groupe(bloc(0.12, 1.4, 0.12, bois()), poser(penche(groupe(bloc(0.86, 0.36, 0.05, bois(), 0.32, -0.3), bloc(0.56, 0.05, 0.02, boisSombre(), 0.32, -0.12, 0.03), bloc(0.38, 0.05, 0.02, boisSombre(), 0.26, -0.22, 0.03)), 0, -0.52), 0, 1.24, 0.09), couche(rond(0.06, 0.06, 0.05, laiton(), 0, 0, 0, 6), 0.02, 1.2, 0.14));
  /** Le creuset : du metal fondu, pendu a son portique. Deux cases de large. */
  function creuset() { const g = groupe(...[-0.8, 0.8].map((x) => bloc(0.12, 1.7, 0.12, fer(), x)), bloc(1.8, 0.12, 0.14, fer(), 0, 1.66), rond(0.42, 0.28, 0.56, couleur('#54393a'), 0, 0.6, 0, 12), rond(0.35, 0.35, 0.03, ROUGE(1.7), 0, 1.14, 0, 12), ...[-0.36, 0.36].map((x) => bloc(0.04, 0.5, 0.04, fer(), x, 1.16)), ...[0, 1, 2, 3, 4, 5].map((i) => { const q = PIERRES3D.bloc(['#1c1214', '#33211f', '#4c3230', '#6c4840'], i, [0.32, 0.24, 0.3]); q.position.set(-0.45 + i * 0.18, 0.03, (i % 2) * 0.2 - 0.02); return q; }), ...[-0.24, 0.02, 0.26].map((x, i) => { const f = FEUX3D.flamme(0.5 + (i % 2) * 0.12, i * 3); f.position.set(x, 0.1, 0.12); return f; })); g.userData.lampe = [0, 1.7, 0.7, '#ff8a3c', 9]; return g; }
  /** Un soufflet plus grand que son souffleur. Deux cases de large. */
  function grand_soufflet() {
    const plis = groupe(...[0, 1, 2].map((i) => bloc(1.2 - (i % 2) * 0.1, 0.15, 0.7, couleur(i % 2 ? '#6a3426' : '#94503a'), 0, i * 0.15))), haut = groupe(bloc(1.36, 0.09, 0.82, bois()), bloc(0.34, 0.09, 0.14, boisSombre(), 0.82)), g = groupe(bloc(1.36, 0.12, 0.82, bois()), poser(plis, 0, 0.12), haut, penche(rond(0.06, 0.15, 0.5, fer(), -0.66, 0.14, 0, 8), 0, Math.PI / 2));
    const souffle = (t) => { const k = 0.68 + 0.32 * Math.sin(t * 1.5); plis.scale.y = k; haut.position.y = 0.12 + 0.45 * k; }; souffle(1); g.userData.tourner = souffle; return g;
  }

  // --- Les Trois Marmites : un village au fond d'une marmite ---------------------------------------------------
  const VERT = ['#2f6a34', '#4f9440', '#86bc52'], feuille = (h, a, x = 0, z = 0, k = 1) => poser(penche(rond(0.02, 0.09, h, couleur(VERT[k % 3]), 0, 0, 0, 5), 0, a), x, 0, z);
  /** Les legumes, qui poussent ici plus haut que les maisons. sorte 0 : carotte, 1 : poireaux, 2 : navet, 3 : chou, 4 : oignon, 5 : radis. */
  const pelure = (nom, tons) => A.tour('legume' + nom, { carotte: [[0.5, -0.04], [0.52, 0.16], [0.47, 0.32], [0.33, 0.43], [0.12, 0.47], [0, 0.46]], navet: [[0.42, -0.06], [0.6, 0.16], [0.64, 0.42], [0.55, 0.66], [0.34, 0.82], [0.1, 0.87], [0, 0.86]], oignon: [[0.36, -0.04], [0.54, 0.14], [0.6, 0.38], [0.5, 0.62], [0.28, 0.8], [0.12, 0.98], [0.06, 1.16], [0, 1.18]], radis: [[0.16, -0.04], [0.3, 0.1], [0.34, 0.28], [0.27, 0.46], [0.1, 0.55], [0, 0.55]] }[nom], tons, 20);
  const peau = (g, tons) => surface('rayures', tons, 593 + g), chair = (g, tons) => surface('crepi', tons, 597 + g), pomme = (r, sy, tons) => AMAS3D.touffu(tons, [r, r * sy, r]), CHOU = ['#3c6c34', '#5c8c3c', '#84b04c', '#aed068', '#d8ec9c'], COEUR = ['#6c9c44', '#94bc58', '#bcd87c', '#dcf0a4', '#f4fccc'];
  const LEGUMES = [
    () => groupe(pelure('carotte', chair(0, ['#b0541c', '#d87028', '#f09040', '#ffb870'])), ...[-0.7, -0.46, -0.22, 0, 0.22, 0.46, 0.7].map((a, i) => poser(feuille(1.6 - Math.abs(a) * 0.6, a, 0, 0, i), a * 0.12, 0.4, (i % 3 - 1) * 0.07))),
    () => groupe(...[-0.32, 0.04, 0.38].map((x, i) => groupe(rond(0.13, 0.15, 0.9 + (i % 2) * 0.3, peau(0, ['#a8c088', '#d0e0b0', '#eef4d8', '#fffff0']), x, 0, (i % 2) * 0.16, 12), ...[-0.5, 0, 0.5].map((a, k) => poser(penche(bloc(0.16, 1, 0.05, surface('feuilles', ['#2c5a30', '#44803c', '#6ca850', '#a0cc74'], 600)), 0, a), x, 0.8 + (i % 2) * 0.3, (i % 2) * 0.16))))),
    () => groupe(pelure('navet', K.materiau('peaunavet', () => new T.MeshLambertMaterial({ map: X.texture('peaunavet', () => X.sprite(96, 48, (c) => { const d = X.des(58), n = X.bruit(59, 12), bas = ['#d8c8c0', '#f0e4dc', '#fffaf4'], haut = ['#7c3c6c', '#a05c90', '#c484b0']; for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) { const g = X.BAYER[(y & 3) * 4 + (x & 3)], v = y / 48 + (n(x / 96, y / 48) - 0.5) * 0.24 + g * 0.16, l = v < 0.46 ? haut : bas, k = Math.max(0, Math.min(2, Math.round(1 + (n(x / 48 % 1, 0.3) - 0.5) * 2.4 + g))); c.fillStyle = l[k]; c.fillRect(x, y, 1, 1); } for (let k = 0; k < 9; k++) { c.fillStyle = '#c4aca4'; c.fillRect(Math.floor(d() * 90), 34 + Math.floor(d() * 12), 3 + Math.floor(d() * 5), 1); } }), { repete: false }) }))), ...[-0.6, -0.3, 0, 0.34, 0.62].map((a, i) => poser(feuille(1.1 - Math.abs(a) * 0.3, a, 0, 0, i), a * 0.1, 0.8, (i % 2) * 0.08 - 0.04))),
    () => groupe(...[0, 1, 2, 3, 4, 5].map((i) => poser(penche(pomme(0.42, 0.72, CHOU), Math.sin(i * 1.047) * 0.34, -Math.cos(i * 1.047) * 0.34), Math.cos(i * 1.047 + 0.3) * 0.44, 0.24, Math.sin(i * 1.047 + 0.3) * 0.42)), poser(pomme(0.52, 0.92, COEUR), 0, 0.48, 0)),
    () => groupe(pelure('oignon', peau(1, ['#8c5820', '#b87c30', '#dca44c', '#f4cc80'])), ...[-0.3, 0.1, 0.4].map((a, i) => poser(feuille(0.9, a, 0, 0, i + 1), 0, 1.08, 0))),
    () => groupe(...[-0.36, 0.3].map((x, i) => { const g = groupe(pelure('radis', chair(1, ['#94203c', '#c4344c', '#e85868', '#ff9ca0'])), rond(0.12, 0.04, 0.12, couleur('#fbeef0'), 0, -0.04, 0, 8), ...[-0.4, 0, 0.36].map((a, k) => poser(feuille(0.74, a, 0, 0, k + i), 0, 0.5, 0))); g.position.set(x, 0, i * 0.2); return g; })),
  ];
  const legume = ({ sorte = 0 }) => LEGUMES[sorte % LEGUMES.length]();
  /** La carotte de trois ans. teinte 0 : enfoncee jusqu'au cou ; 1 : sortie, couchee sur le flanc. Trois cases de large. */
  function carotte_geante({ teinte = 0 }) {
    const o = couleur('#e07a2c'), clair = couleur('#f29c4c'); if (!teinte) return groupe(rond(0.95, 1.1, 0.42, o, 0, -0.04, 0, 20), rond(0.7, 0.95, 0.16, clair, 0, 0.38, 0, 20), ...[-0.8, -0.5, -0.2, 0.15, 0.45, 0.8].map((a, i) => poser(feuille(2.2 - Math.abs(a) * 0.6, a, 0, 0, i), a * 0.3, 0.5, (i % 2) * 0.12 - 0.06)));
    return groupe(poser(penche(groupe(rond(0.8, 0.14, 2.3, o, 0, 0, 0, 18), rond(0.6, 0.8, 0.12, clair, 0, 2.3, 0, 18), ...[0.5, 1.1, 1.7].map((y, i) => rond(0.2 + y * 0.29, 0.2 + y * 0.29 - 0.02, 0.05, couleur('#b85a1c'), 0, y, 0, 16)), ...[-0.4, 0, 0.4].map((a, i) => poser(feuille(1, a, 0, 0, i), 0, 2.36, 0))), 0, Math.PI / 2 - 0.2), 1.1, 0.24, 0));
  }
  /** Le thermometre du village. teinte 0 : haut, et repeint partout « DOUX » ; 1 : gratte, on lit les chiffres ; 2 : tout en bas. Contre un mur ou debout. */
  function thermometre({ teinte = 0 }) {
    const H = [1.62, 1.62, 0.5][teinte], fond = MOBILIER.tableau('thermo' + (teinte ? 1 : 0), 26, 62, (c) => { c.fillStyle = '#5a3a26'; c.fillRect(0, 0, 26, 62); c.fillStyle = '#f6efd8'; c.fillRect(2, 2, 22, 58); for (let y = 6; y < 54; y += 6) { c.fillStyle = teinte ? '#4a3a34' : '#8fbf5c'; c.fillRect(3, y, teinte ? 4 : 6, teinte ? 1 : 3); c.fillRect(17, y, teinte ? 5 : 6, teinte ? 1 : 3); if (teinte) { c.fillRect(19, y + 2, 3, 2); c.fillStyle = '#c8402e'; if (y < 18) c.fillRect(18, y - 1, 5, 1); } } });
    fond.position.set(0, 0.16, 0.02); return groupe(bloc(0.94, 2.1, 0.08, boisSombre(), 0, 0.1, -0.05), fond, bloc(0.13, 1.72, 0.06, couleur('#e2dccc'), 0, 0.34, 0.06), bloc(0.08, H, 0.08, lueur(teinte === 2 ? '#5a9ac8' : '#e8452e', 1.15), 0, 0.34, 0.06), boule(0.17, lueur(teinte === 2 ? '#5a9ac8' : '#e8452e', 1.15), 0, 0.3, 0.08), bloc(0.5, 0.12, 0.2, boisSombre(), 0, 2.18, 0));
  }
  /** Le bain du village. teinte 0 : plein, et fumant ; 1 : vide, le trou du bouchon grand ouvert. Cinq cases de large, trois de profondeur. */
  function bain_public({ teinte = 0 }) {
    const m = surface('lisse', ['#b4683e', '#d48c58', '#eeb680', '#fbe0b8'], 23), bord = [[4.8, 0.3, 0, 1.28], [4.8, 0.3, 0, -1.28]].map(([l, p, x, z]) => bloc(l, 0.34, p, m, x, 0, z)).concat([-2.25, 2.25].map((x) => bloc(0.3, 0.34, 2.3, m, x))), bouchon = (x, y) => groupe(rond(0.3, 0.26, 0.14, couleur('#33303c'), x, y, 0, 14), maille('chainebain', () => boyau([[0, 0.16, 0], [0.6, 0.5, -0.4], [1.3, 0.36, -1]], 0.03, 5), laiton()).translateX(x).translateY(y));
    if (teinte) return groupe(...bord, bloc(4.4, 0.03, 2.3, couleur('#a85c38')), rond(0.32, 0.32, 0.02, couleur('#120d14'), 0, 0.03, 0, 16), poser(bouchon(0, 0), 0.9, 0.02, 0.4));
    const g = groupe(...bord, poser(EAUX3D.bassin(2.15, 1.15, { ton: 'chaude', forme: 'droite' }), 0, 0.28, 0), ...[[-1.4, 0.4], [-0.6, -0.5], [0.8, 0.3], [1.5, -0.4], [0.2, 0.7]].map(([x, z], i) => boule(0.07 + (i % 3) * 0.03, lueur('#dff6f0', 1), x, 0.29, z))); g.userData.fumee = [0.6, 0.5, 0]; return g;
  }
  /** Le feu qui chauffe tout. teinte 0 : il ronfle ; 1 : noye, il fume. Trois cases de large. */
  function grand_feu({ teinte = 0 }) {
    const buches = [[-0.7, 0.5], [0, -0.4], [0.7, 0.6], [-0.3, -0.9], [0.4, 1]].map(([x, a], i) => { const b = bloc(1.5, 0.3, 0.3, teinte ? couleur('#2a2226') : couleur('#6a3a26'), x * 0.6, 0.02 + (i % 2) * 0.24, 0); b.rotation.y = a; return b; }), g = groupe(rond(1.3, 1.36, 0.06, couleur('#2a2024'), 0, 0, 0, 18), ...buches);
    if (teinte) { g.add(poser(EAUX3D.bassin(1.05, 0.55, { ton: 'chaude', forme: 'flaque' }), 0, 0.075, 0.3)); g.userData.fumee = [0, 0.7, 0]; return g; }
    const l = [[-0.6, 1.9], [0, 2.7], [0.6, 2.1], [0.26, 1.5]].map(([x, k], i) => { const q = flamme(k); q.position.set(x, 0.34, 0.12 + (i % 2) * 0.16); q.userData.k = k; return q; }); g.add(...l); g.userData.lampe = [0, 1.6, 0.8, '#ff9a4a', 20]; g.userData.tourner = (t) => l.forEach((q, i) => { const s = 1 + Math.sin(t * 7 + i * 2.1) * 0.08; q.scale.set(q.userData.k / s, q.userData.k * s, 1); }); return g;
  }
  /** Une marmite de camp, sous une fuite : une goutte y tombe, puis une autre. Deux cases de large. */
  function marmite_fuite() {
    const goutte = boule(0.06, lueur('#9adcd8', 1.1), 0, 2, 0), g = groupe(rond(0.62, 0.48, 0.6, fer(), 0, 0.3, 0, 16), rond(0.54, 0.54, 0.03, couleur('#c88a3a'), 0, 0.88, 0, 16), ...[-0.5, 0.5].map((x) => bloc(0.08, 0.34, 0.08, fer(), x)), ...[-0.2, 0.1, 0.24].map((x, i) => boule(0.08, couleur(['#e07a2c', '#8fbf5c', '#f3ecee'][i]), x, 0.9, (i % 2) * 0.2 - 0.1)), penche(bloc(0.07, 1, 0.07, bois(), 0.44, 0.7, 0), 0, -0.4), goutte);
    const tombe = (t) => { const k = (t * 0.55) % 1; goutte.position.y = 2.9 - k * k * 2; }; tombe(1); g.userData = { tourner: tombe, lampe: [0, 0.3, 0.7, '#ff9a4a', 5] }; return g;
  }
  /** Un portant a habits. teinte 0 : trop de manteaux ; 1 : il ne reste que des cintres. Trois cases de large. */
  function portant({ teinte = 0 }) {
    const l = teinte ? [] : ['#7a4a6a', '#3f6a8a', '#8a5a34', '#5a7a4a', '#a8463a'].map((t, i) => { const x = -1.04 + i * 0.52; return groupe(bloc(0.42, 0.86, 0.16, couleur(t), x, 0.52), bloc(0.62, 0.24, 0.15, couleur(t), x, 1.12), bloc(0.06, 0.74, 0.17, couleur('#e9e2cc'), x, 0.54, 0.01)); });
    return groupe(...[-1.36, 1.36].map((x) => bloc(0.08, 1.6, 0.08, bois(), x)), ...[-1.36, 1.36].map((x) => bloc(0.1, 0.06, 0.6, boisSombre(), x)), bloc(2.8, 0.07, 0.07, bois(), 0, 1.54), ...enLigne(5, 2.08, (x) => penche(bloc(0.3, 0.025, 0.025, fer(), x, 1.4), 0, 0)), ...[].concat(l));
  }
  /** Une serviette posee : la place est prise. A plat. */
  const serviette = ({ teinte = 0 }) => groupe(bloc(0.94, 0.03, 0.56, couleur(['#e8604c', '#4f9aa8', '#e8c35a'][teinte % 3])), ...[-0.3, 0, 0.3].map((x) => bloc(0.1, 0.035, 0.56, couleur('#fbf4e0'), x)));
  /** Le couvercle du village, appuye contre la paroi : personne n'a jamais reussi a le remettre. Cinq cases de large. */
  function couvercle_geant() {
    const m = fonte(), d = groupe(rond(2.3, 2.3, 0.16, m, 0, 0, 0, 34), rond(1.5, 2.2, 0.3, m, 0, 0.16, 0, 34), rond(0.4, 1.5, 0.2, m, 0, 0.46, 0, 30), rond(0.2, 0.26, 0.3, laiton(), 0, 0.64, 0, 12), boule(0.36, boisSombre(), 0, 1.08, 0)); d.position.set(0, 2.16, -0.2); d.rotation.x = Math.PI / 2 - 0.22; return groupe(d);
  }
  /** Une poignee de la marmite : grande comme un portail. Trois cases de large, contre la paroi. */
  const anse_geante = () => groupe(maille('ansegeante', () => boyau(arc(0, 0.9, 1.12, 0, 180, 18), 0.2, 8), couleur('#4a4650')), ...[-1.12, 1.12].map((x) => bloc(0.6, 0.94, 0.4, fonte(), x, 0, -0.1)), ...[-1.12, 1.12].flatMap((x) => [0.24, 0.68].map((y) => couche(rond(0.09, 0.09, 0.08, laiton(), 0, 0, 0, 6), x, y, 0.14))));

  return { boites_lettres, boulet_rouleur, cric, coin, couvercle, quille_calee, grand_marteau, roue_dentee, coffre_muet, cuilleres_murales, bougies, filon, bobine, canne_lave, baignoire, ecriteau_penche, creuset, grand_soufflet, legume, carotte_geante, thermometre, bain_public, grand_feu, marmite_fuite, portant, serviette, couvercle_geant, anse_geante };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER);
