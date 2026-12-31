// Maisons propres a chaque ile (modeles originaux) : murs, toit, fenetres et decorations se combinent. Les styles eux-memes sont dans js/hd/styles_logis.js.
// Batiment du plan : { modele: 'logis', sorte, l, p, porte, teinte, taille, type }. sorte : le style de l'ile ; teinte : la variante de couleur ; taille : 2 avec un etage ; type : le dessin de l'enseigne.
var LOGIS = (function (T, X, K, B, STYLES, NEIGE3D, PAREMENTS) {
  'use strict';

  const { bloc, groupe, couleur, lueur, bois, boisSombre } = K, { maille, poser, rond, boule, boyau, enveloppe, pierre, fer, laiton, corde } = B, PX = 32, ETAGE = 1.36, HAUT = 1.72;

  // --- matieres : des images de 32 x 32 qui se raccordent ----------------------------------------
  const bruite = (g, n) => { const b = X.bruit(g, n); return (u, v) => b(u, v) - 0.5; };
  const MATIERES = {
    planche: (r, g) => X.MOTIFS.planche(r, g), moellon: (r, g) => X.MOTIFS.roche(r, g), pave: (r, g) => X.MOTIFS.pave(r, g), feuilles: (r, g) => X.MOTIFS.herbe(r, g), sable: (r, g) => X.MOTIFS.sable(r, g), poli: (r, g) => X.MOTIFS.glace(r, g), tuiles: (r, g) => X.tuiles(r, g), brique: (r, g) => X.flanc(r, g, null, true), neige: (r, g) => X.MOTIFS.neige(r, g), cuir: (r, g) => X.MOTIFS.roche(r, g), ecailles: (r, g) => X.MOTIFS.pave(r, g), poil: (r, g) => X.MOTIFS.herbe(r, g), fibres: (r, g) => X.MOTIFS.planche(r, g),
    crepi(r, g) { const a = bruite(g, 4), b = bruite(g + 1, 11); return X.peindre(PX, PX, r, (u, v) => 0.56 + a(u, v) * 0.5 + b(u, v) * 0.22); },
    rondins(r, g) { const b = bruite(g, 12); return X.peindre(PX, PX, r, (u, v, x, y) => { const k = y % 8; return k === 7 ? 0.02 : 0.16 + Math.sin((k + 0.6) / 8 * Math.PI) * 0.62 + b(u * 0.3, v) * 0.36; }); },
    /** Planches debout, comme les douves d'un tonneau. */
    douves(r, g) { const b = bruite(g, 14), d = X.des(g), tons = Array.from({ length: 5 }, d); return X.peindre(PX, PX, r, (u, v, x) => { const k = Math.floor(x / 6.4), j = x - Math.floor(k * 6.4); return j === 0 ? 0.03 : 0.34 + tons[k % 5] * 0.34 + b(u, v * 0.22) * 0.44 + (j === 1 ? 0.2 : 0); }); },
    roseaux(r, g) { const b = bruite(g, 15); return X.peindre(PX, PX, r, (u, v, x, y) => { const k = x % 4; return y % 16 === 3 || y % 16 === 4 ? 0.04 : [0.1, 0.62, 0.86, 0.5][k] + b(u, v * 0.3) * 0.4; }); },
    chaume(r, g) { const b = bruite(g, 16), a = bruite(g + 2, 5); return X.peindre(PX, PX, r, (u, v, x, y) => (y % 11 === 10 ? 0.06 : 0.5 + b(u, v * 0.16) * 1.1 + a(u, v) * 0.3 - (y % 11) * 0.02)); },
    /** Gros blocs tailles. */
    blocs(r, g) { const b = bruite(g, 9), d = X.des(g), tons = Array.from({ length: 8 }, d); return X.peindre(PX, PX, r, (u, v, x, y) => { const rang = Math.floor(y / 11) % 3, px = (x + rang * 8) % 32, col = Math.floor(px / 16), jx = px % 16, jy = y % 11; return jx === 15 || jy === 10 ? 0.08 : 0.44 + tons[(rang * 2 + col) % 8] * 0.26 + b(u, v) * 0.3 + (jx === 0 || jy === 0 ? 0.24 : 0); }); },
    /** Plastique, laque, porcelaine : une couleur, un seul reflet. */
    lisse(r, g) { const a = bruite(g, 3); return X.peindre(PX, PX, r, (u, v, x, y) => (y === 5 && x > 6 && x < 15 ? 0.98 : 0.64 + a(u, v) * 0.2), 0.5); },
    /** Plaques de metal, un rivet a chaque coin. */
    tole: (r, g) => X.MOTIFS.tole(r, g),
    /** Petits carreaux de verre, tenus par des fers clairs. */
    carreaux(r, g) { const b = bruite(g, 6); return X.peindre(PX, PX, r, (u, v, x, y) => { const i = x % 8, j = y % 11; return i === 7 || j === 10 ? 0.98 : 0.16 + ((i + j) % 9 < 3 ? 0.34 : 0) + b(u, v) * 0.3; }); },
    toile(r, g) { const b = bruite(g, 6); return X.peindre(PX, PX, r, (u, v, x) => 0.5 + Math.sin(x / PX * Math.PI * 4) * 0.3 + b(u, v) * 0.16); },
    /** Deux couleurs en larges bandes : la moitie basse des tons, puis la moitie haute. */
    rayures(r, g) { const b = bruite(g, 8), n = r.length / 2; return X.peindre(PX, PX, r, (u, v, x) => (Math.floor(x / 8) % 2 ? 0.5 + (1 + b(u, v)) / n / 2.4 : 0.08 + (0.6 + b(u, v)) / n / 2), 0.3); },
  };
  /** Matiere d'une surface, dans les tons donnes. plus : reglages de la matiere. */
  const surface = (nom, tons, g = 31, plus = {}) => { if (!MATIERES[nom]) throw new Error('Matiere de maison inconnue : ' + nom); return K.matiere(['logis', nom, tons[0], tons[tons.length - 1], g].join('_'), () => MATIERES[nom](tons, g), { ...K.parer(nom, tons), ...plus }); };

  // --- facade -----------------------------------------------------------------------------------------
  // Chaque forme dit si un pixel en fait partie ; m : la marge du cadre.
  const VITRES = {
    ronde: (x, y, m) => Math.hypot(x, y) <= 8 + m, carree: (x, y, m) => Math.abs(x) <= 7 + m && Math.abs(y) <= 7 + m, haute: (x, y, m) => Math.abs(x) <= 6 + m && Math.abs(y) <= 10 + m, fente: (x, y, m) => Math.abs(x) <= 2 + m && Math.abs(y) <= 9 + m,
    arche: (x, y, m) => Math.abs(x) <= 6 + m && y <= 9 + m && (y >= -3 || Math.hypot(x, y + 3) <= 6 + m), losange: (x, y, m) => Math.abs(x) + Math.abs(y) <= 10 + m, large: (x, y, m) => Math.abs(x) <= 11 + m && Math.abs(y) <= 6 + m,
  };
  const PORTES = {
    arche: (x, y, m) => Math.abs(x) <= 10 + m && y <= 0 && (y >= -32 || Math.hypot(x, y + 32) <= 10 + m), droite: (x, y, m) => Math.abs(x) <= 10 + m && y <= 0 && y >= -40 - m, ronde: (x, y, m) => y <= 0 && Math.hypot(x, y + 19) <= 20 + m, pointue: (x, y, m) => y <= 0 && Math.abs(x) <= 10 + m && y >= -48 - m + Math.abs(x) * 1.5,
  };
  /** Remplit les pixels de `forme` autour de (cx, cy) : le cadre, puis l'interieur. */
  function decouper(c, forme, cx, cy, portee, cadre, dedans) {
    for (let y = -portee; y <= portee; y++) for (let x = -24; x <= 24; x++) { const t = forme(x, y, 0) ? dedans(x, y) : cadre && forme(x, y, 2) ? cadre : null; if (t) { c.fillStyle = t; c.fillRect(cx + x, cy + y, 1, 1); } }
  }
  const eclaire = (forme) => { const [verre, reflet, barreau] = B.vitre(); return (x, y) => (x === 0 || y === 0 ? (forme === 'fente' ? verre : barreau) : x < -2 && y < -2 ? reflet : verre); }, noire = () => (x, y) => (x === 0 || y === 0 ? '#2a2234' : x < -2 && y < -2 ? '#5a6c9c' : '#2c3860'); // noire : la vitre d'une maison eteinte
  const battant = ([sombre, ton, clair], jour = B.vitre()[0]) => (x, y) => ((x + 20) % 5 === 0 ? sombre : Math.abs(x) < 4 && y > -36 && y < -29 ? jour : x === 6 && y > -21 && y < -17 ? '#e0b050' : (x + 20) % 5 === 1 ? clair : ton);
  /** Facade entiere : le mur, un soubassement, une rangee de fenetres par etage et la porte. seulLueur : ce qui brille la nuit. */
  function peindreFacade(s, { L, H, l, taille, porte, ton, eteint }, seulLueur) {
    const t = X.creerToile(L, H), c = t.getContext('2d'); if (seulLueur) { c.fillStyle = '#000'; c.fillRect(0, 0, L, H); } else habiller(c, s, L, H, ton);
    const px = porte === undefined ? -99 : Math.round((porte + 0.5) * PX - 2.2), forme = VITRES[s.fenetre], pas = Math.round(ETAGE * PX);
    for (let e = 0; e < taille; e++) for (let i = 0; i < Math.round(l); i++) { const x = Math.round((i + 0.5) * PX - 2.2), y = H - Math.round(HAUT * PX * 0.54) - e * pas; if ((e === 0 && Math.abs(x - px) < 24) || x < 14 || x > L - 14) continue; if (seulLueur) { if (!eteint) decouper(c, forme, x, y, 16, null, () => '#ffc766'); } else { if (s.volets) volets(c, x, y, s.volets[ton % s.volets.length]); decouper(c, forme, x, y, 16, s.cadre, (eteint ? noire : eclaire)(s.fenetre)); } }
    if (porte !== undefined && !seulLueur) decouper(c, PORTES[s.porte], px, H, 56, s.cadre, battant(s.portes[ton % s.portes.length])); return t;
  }
  function habiller(c, s, L, H, ton) {
    const mur = PAREMENTS.toile(s.mur, s.murs[ton % s.murs.length]), bas = MATIERES.moellon(s.pied || ['#4d4640', '#6f675f', '#958a7b', '#b8ab95'], 27); for (let y = H - mur.height; y > -mur.height; y -= mur.height) for (let x = 0; x < L; x += mur.width) c.drawImage(mur, x, y);
    if (s.poutres) { c.fillStyle = s.poutres; [[0, 0, L, 4], [0, 0, 4, H], [L - 4, 0, 4, H]].forEach((q) => c.fillRect(...q)); for (let y = H - Math.round(HAUT * PX); y > 6; y -= Math.round(ETAGE * PX)) c.fillRect(0, y, L, 4); }
    for (let x = 0; x < L; x += PX) c.drawImage(bas, 0, 0, PX, 8, x, H - 8, PX, 8); c.fillStyle = 'rgba(20,10,24,.32)'; c.fillRect(0, 0, L, 3);
  }
  function volets(c, x, y, [sombre, ton]) { [-15, 9].forEach((d) => { c.fillStyle = sombre; c.fillRect(x + d, y - 8, 7, 17); c.fillStyle = ton; c.fillRect(x + d + 1, y - 7, 5, 15); c.fillStyle = sombre; for (let k = -5; k < 8; k += 3) c.fillRect(x + d + 1, y + k, 5, 1); }); }
  function corps(s, o) {
    const cle = ['logisface', o.sorte, o.l, o.taille, o.porte, o.ton, ...(o.eteint ? ['nuit'] : [])].join('_'), dim = { ...o, L: Math.round(o.L * PX), H: Math.round(o.h * PX) };
    const f = maille(`logisplan${o.L},${o.h}`, () => { const q = new T.PlaneGeometry(o.L, o.h); q.translate(0, o.h / 2, 0); return q; }, B.matiereFacade(cle, (lueurSeule) => peindreFacade(s, dim, lueurSeule))); f.position.z = o.P / 2 + 0.006; f.castShadow = false; return groupe(bloc(o.L, o.h, o.P, surface(s.mur, s.murs[o.ton % s.murs.length])), f, ...(s.flancs ? flancs(s, o) : []));
  }
  /** Les fenetres des deux cotes d'une haute maison : on les voit en remontant une avenue. */
  function flancs(s, o) {
    const l = Math.max(2, Math.round(o.P)), dim = { ...o, l, porte: undefined, L: Math.round(o.P * PX), H: Math.round(o.h * PX) }, m = B.matiereFacade(['logisflanc', o.sorte, o.p, o.taille, o.ton, ...(o.eteint ? ['nuit'] : [])].join('_'), (lueurSeule) => peindreFacade(s, dim, lueurSeule));
    return [-1, 1].map((k) => { const f = maille(`logisplan${o.P},${o.h}`, () => { const q = new T.PlaneGeometry(o.P, o.h); q.translate(0, o.h / 2, 0); return q; }, m); f.position.x = k * (o.L / 2 + 0.006); f.rotation.y = k * Math.PI / 2; f.castShadow = false; return f; });
  }

  // --- toits -----------------------------------------------------------------------------------------------
  const TOUR = 48;
  /** Toit fait d'anneaux empiles : [part de la largeur, part de la profondeur, hauteur]. carre : 2 pour un ovale, 14 pour des angles. */
  function anneaux(l, p, liste, carre) {
    const pos = [], uv = [], idx = []; let v = 0;
    liste.forEach(([rx, rz, y], i) => { if (i) v += Math.hypot(y - liste[i - 1][2], (rz - liste[i - 1][1]) * p / 2); for (let k = 0; k <= TOUR; k++) { const a = k / TOUR * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** carre + Math.abs(s) ** carre) ** (-1 / carre); pos.push(c * q * rx * l / 2, y, s * q * rz * p / 2); uv.push(k / TOUR * Math.round(l + p) * 2, -v); } });
    for (let i = 0; i < liste.length - 1; i++) for (let k = 0; k < TOUR; k++) { const a = i * (TOUR + 1) + k, b = a + TOUR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } return enveloppe(pos, null, uv, idx);
  }
  /** Toit tire en longueur : profil [part de la profondeur, hauteur], de l'avant vers l'arriere. Les aretes restent vives. */
  function longueur(l, p, profil) {
    const pos = [], uv = [], idx = []; let v = 0; profil.slice(1).forEach(([z1, y1], i) => { const [z0, y0] = profil[i], d = Math.hypot(y1 - y0, (z1 - z0) * p / 2), n = pos.length / 3; [[-1, z0, y0, v], [1, z0, y0, v], [-1, z1, y1, v + d], [1, z1, y1, v + d]].forEach(([x, z, y, w]) => { pos.push(x * l / 2, y, z * p / 2); uv.push(x * l / 2, w); }); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); v += d; }); return enveloppe(pos, null, uv, idx);
  }
  /** Les deux bouts d'un toit tire en longueur. */
  function pignons(l, p, profil) { const pos = [], uv = [], idx = []; [-1, 1].forEach((s) => { const n = pos.length / 3; profil.forEach(([z, y]) => { pos.push(s * l / 2, y, z * p / 2); uv.push(z * p / 2, y); }); for (let i = 1; i < profil.length - 1; i++) idx.push(...(s > 0 ? [n, n + i, n + i + 1] : [n, n + i + 1, n + i])); }); return enveloppe(pos, null, uv, idx); }
  const cintre = (h, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a), Math.sin(a) * h]; });
  const TOITS = { // chacun recoit la largeur et la profondeur hors tout, et la hauteur voulue
    cloche: (l, p, h) => ({ anneaux: [[1.16, 1.18, -0.02], [1.13, 1.15, 0.1], [0.96, 0.96, 0.24 * h], [0.84, 0.82, 0.5 * h], [0.72, 0.68, 0.74 * h], [0.5, 0.46, 0.93 * h], [0.02, 0.02, h]], carre: 2.6 }),
    dome: (l, p, h) => ({ anneaux: [[1.08, 1.1, 0], ...[0.22, 0.44, 0.66, 0.86, 0.97].map((t) => { const r = Math.sqrt(1 - t * t); return [1.06 * r, 1.08 * r, t * h]; }), [0.02, 0.02, h]], carre: 2.3 }),
    pans: (l, p, h) => ({ anneaux: [[1.12, 1.24, -0.08], [Math.max(0.03, (l - p) / l), 0.02, h]], carre: 14 }), fleche: (l, p, h) => ({ anneaux: [[1.12, 1.2, -0.08], [0.72, 0.66, 0.34 * h], [Math.max(0.02, (l - p) / l * 0.6), 0.02, h]], carre: 14 }),
    tente: (l, p, h) => ({ anneaux: [[1.2, 1.26, -0.06], [0.74, 0.72, 0.3 * h], [0.36, 0.32, 0.62 * h], [0.05, 0.05, h]], carre: 4 }), meule: (l, p, h) => ({ anneaux: [[1.02, 1.02, -0.2], [1.24, 1.32, -0.02], [1.16, 1.2, 0.26 * h], [0.7, 0.66, 0.74 * h], [0.3, 0.2, 0.97 * h], [0.02, 0.02, h]], carre: 3 }),
    pignon: (l, p, h) => ({ profil: [[1.26, -0.12], [0, h], [-1.26, -0.12]] }), releve: (l, p, h) => ({ profil: [[1.42, 0.14], [1.1, 0.02], [0.6, 0.36 * h], [0, h], [-0.6, 0.36 * h], [-1.1, 0.02], [-1.42, 0.14]] }), fut: (l, p, h) => ({ profil: cintre(h).map(([z, y]) => [z * 1.14, y - 0.04]) }), penche: (l, p, h) => ({ profil: [[1.3, 0], [-1.2, h]] }),
    couvercle: (l, p, h) => ({ anneaux: [[1.1, 1.12, -0.1], [1.2, 1.26, -0.04], [1.18, 1.24, 0.08], [0.98, 0.98, 0.32 * h], [0.66, 0.62, 0.68 * h], [0.28, 0.24, 0.93 * h], [0.02, 0.02, h]], carre: 2.6 }),
  };
  function toit(s, o) {
    const m = surface(s.couverture, s.toits[o.ton % s.toits.length], 57, { side: T.DoubleSide }), h = s.pente || 1.2; if (s.toit === 'coque') return poser(B.coque(o.l + 0.7, o.p + 0.75, 1.42, o.ton % 4), 0, o.h - 0.16, 0); if (s.toit === 'terrasse') return terrasse(s, o, m); if (s.toit === 'faitiere') return faitiere(s, o, m, h);
    const f = TOITS[s.toit](o.l, o.p, h), cle = ['logistoit', s.toit, o.l, o.p, h].join('_'), g = groupe(maille(cle, () => (f.anneaux ? anneaux(o.L, o.P, f.anneaux, f.carre) : longueur(o.L + 0.5, o.P, f.profil)), m)); if (f.profil) g.add(maille(cle + 'b', () => pignons(o.L - 0.02, o.P, f.profil), surface(s.mur, s.murs[o.ton % s.murs.length], 31, { side: T.DoubleSide }))); if (s.neige && f.profil) { const [[z, bas]] = f.profil; g.add(NEIGE3D.manteau({ long: o.L + 0.56, demi: z * o.P / 2, haut: h - bas, bas, graine: Math.round(o.l * 3 + o.ton) })); }
    if (s.faite) g.add(...s.faite.map((nom) => ORNES[nom]({ ...o, s, sommet: h, h: 0 }))); g.position.y = o.h; return g;
  }
  /** Un toit a deux pentes dont le pignon regarde la rue. */
  function faitiere(s, o, m, h) {
    const profil = TOITS.releve(0, 0, h).profil, cle = ['faitiere', o.l, o.p, h].join('_'), g = groupe(maille(cle, () => longueur(o.P + 0.7, o.L, profil), m), poser(maille(cle + 'b', () => pignons(o.P - 0.02, o.L, profil.slice(1, -1)), surface(s.mur, s.murs[o.ton % s.murs.length], 31, { side: T.DoubleSide })), 0, -0.05, 0)); g.rotation.y = Math.PI / 2;
    return poser(groupe(g, ...(s.faite || []).map((nom) => ORNES[nom]({ ...o, s, sommet: h, h: 0 }))), 0, o.h, 0);
  }
  function terrasse(s, o, m) { const e = 0.16, r = 0.26; return poser(groupe(bloc(o.L + 0.16, 0.1, o.P + 0.16, m), bloc(o.L + 0.2, r, e, m, 0, 0.08, o.P / 2), bloc(o.L + 0.2, r, e, m, 0, 0.08, -o.P / 2), bloc(e, r, o.P, m, -o.L / 2, 0.08), bloc(e, r, o.P, m, o.L / 2, 0.08), ...(s.faite || []).map((nom) => ORNES[nom]({ ...o, s, sommet: 0.12, h: 0 }))), 0, o.h, 0); }

  // --- decorations -----------------------------------------------------------------------------------------------
  // Chacune recoit { s, l, p, L, P, h, x, z, cote, ton, type } : x, z : le pas de la porte ; cote : le cote de la facade ou il y a de la place. Celles d'un toit recoivent sommet, et partent du haut des murs.
  const clochette = (r, m) => groupe(rond(r * 0.45, r, r * 1.5, m, 0, -r * 1.5, 0, 8), boule(r * 0.32, fer(), 0, -r * 1.62), rond(0.02, 0.02, r, fer(), 0, 0, 0, 5));
  const enLigne = (n, large, f) => Array.from({ length: n }, (_, i) => f((n === 1 ? 0 : i / (n - 1) - 0.5) * large, i));
  const TONS_FANIONS = ['#d9603c', '#e8c35a', '#4f9aa8', '#e9e2cc', '#8a5a9a'];
  const fanion = (t) => maille('fanionlogis', () => enveloppe([-0.11, 0, 0, 0.11, 0, 0, 0, -0.24, 0], null, [0, 0, 1, 0, 0.5, 1], [0, 2, 1]), K.materiau('fanion' + t, () => new T.MeshLambertMaterial({ color: t, side: T.DoubleSide })));
  const DESSINS = { // enseignes : un petit dessin de 18 x 18, plein
    rien: [], oreille: [[6, 3, 6, 2], [4, 5, 3, 6], [11, 5, 3, 4], [9, 8, 3, 2], [7, 9, 3, 2], [5, 11, 3, 2], [7, 13, 3, 2]],
    botte: [[6, 2, 5, 9], [6, 11, 9, 4], [5, 15, 11, 1]], scie: [[2, 6, 10, 3], [3, 9, 1, 1], [5, 9, 1, 1], [7, 9, 1, 1], [9, 9, 1, 1], [12, 5, 4, 6], [13, 7, 2, 2]], horloge: [[6, 2, 6, 1], [4, 3, 2, 2], [12, 3, 2, 2], [3, 5, 1, 7], [14, 5, 1, 7], [4, 12, 2, 2], [12, 12, 2, 2], [6, 14, 6, 1], [8, 5, 2, 4], [10, 8, 3, 1]],
    goutte: [[8, 2, 2, 3], [7, 5, 4, 2], [6, 7, 6, 2], [5, 9, 8, 4], [6, 13, 6, 2]], citron: [[6, 4, 6, 2], [4, 6, 10, 6], [6, 12, 6, 2], [2, 8, 2, 2], [14, 8, 2, 2], [9, 2, 4, 1]], feuille: [[11, 2, 4, 2], [8, 4, 7, 3], [6, 7, 8, 3], [5, 10, 6, 2], [4, 12, 2, 3]],
    etoile: [[8, 2, 2, 3], [7, 5, 4, 2], [2, 7, 14, 2], [4, 9, 10, 2], [4, 11, 4, 2], [10, 11, 4, 2], [3, 13, 3, 2], [12, 13, 3, 2]], boulet: [[6, 5, 6, 10], [4, 7, 10, 6], [5, 6, 8, 8], [10, 3, 1, 3], [11, 2, 3, 1]],
    cloche: [[7, 2, 4, 2], [5, 4, 8, 6], [4, 10, 10, 3], [8, 13, 2, 3]], chope: [[4, 4, 8, 11], [12, 6, 3, 2], [14, 7, 1, 5], [12, 11, 3, 2]], marteau: [[3, 3, 11, 5], [8, 8, 2, 8]], tasse: [[3, 7, 9, 7], [12, 8, 3, 1], [14, 9, 1, 3], [12, 12, 2, 1], [5, 3, 1, 3], [9, 2, 1, 4]], poisson: [[4, 6, 9, 6], [3, 8, 1, 2], [13, 7, 1, 4], [14, 5, 2, 8]], livre: [[2, 4, 6, 10], [10, 4, 6, 10], [8, 5, 2, 10]], oeil: [[3, 8, 12, 3], [5, 6, 8, 7], [7, 7, 4, 5]], pain: [[3, 7, 12, 6], [5, 5, 8, 2]], ancre: [[8, 2, 2, 12], [5, 5, 8, 2], [3, 11, 2, 3], [13, 11, 2, 3], [5, 13, 8, 2]], feuille: [[8, 2, 3, 13], [5, 5, 9, 6], [4, 7, 11, 2]], flamme: [[7, 2, 3, 4], [5, 6, 8, 5], [4, 9, 10, 5]], cle: [[3, 4, 6, 6], [9, 6, 7, 2], [13, 8, 2, 3]], fil: [[5, 3, 8, 2], [6, 5, 6, 8], [5, 13, 8, 2]], roue: [[7, 2, 4, 14], [2, 7, 14, 4], [4, 4, 10, 10]], plume: [[11, 2, 4, 4], [8, 4, 6, 5], [6, 7, 6, 5], [4, 10, 5, 4], [2, 14, 3, 2]], lettre: [[2, 4, 14, 1], [2, 13, 14, 1], [2, 4, 1, 10], [15, 4, 1, 10], [4, 6, 2, 2], [6, 8, 2, 2], [8, 9, 2, 2], [10, 8, 2, 2], [12, 6, 2, 2]], graine: [[8, 2, 3, 4], [5, 6, 3, 4], [11, 6, 3, 4], [5, 11, 3, 3], [11, 11, 3, 3], [9, 6, 1, 10]],
  };
  const courge = (r, k, x, z) => { const q = groupe(...[0, 1, 2, 3, 4].map((i) => boule(r * 0.72, couleur(['#d8742c', '#e8a03c', '#b8542c'][k % 3]), Math.cos(i * 1.257) * r * 0.42, r * 0.66, Math.sin(i * 1.257) * r * 0.42)), rond(0.02, 0.04, r * 0.5, couleur('#5a6a34'), 0, r * 1.2, 0, 6)); q.position.set(x, 0, z); return q; };
  const jarre = (r, h, teinte, x, z) => { const m = couleur(teinte), q = groupe(rond(r, r * 0.6, h * 0.5, m, 0, 0, 0, 11), rond(r * 0.5, r, h * 0.34, m, 0, h * 0.5, 0, 11), rond(r * 0.62, r * 0.5, h * 0.12, m, 0, h * 0.84, 0, 11), rond(r * 0.44, r * 0.44, 0.02, couleur('#3a2018'), 0, h * 0.95, 0, 11)); q.position.set(x, 0, z); return q; };
  /** Un petit oiseau pose, tourne vers +x. k : sa couleur. */
  const oiselet = (k) => { const m = couleur(['#8d99a8', '#d8dce0', '#6d7e94', '#c89a5a'][k % 4]), aile = couleur(['#6a7484', '#b0b8c0', '#4e5c70', '#9a7038'][k % 4]), queue = bloc(0.17, 0.04, 0.08, aile, -0.15, 0.08); queue.rotation.z = 0.3; return groupe(boule(0.11, m, 0, 0.12, 0), boule(0.075, m, 0.09, 0.24, 0), queue, bloc(0.07, 0.025, 0.03, couleur('#e0a040'), 0.18, 0.22, 0), bloc(0.13, 0.06, 0.02, aile, -0.02, 0.1, 0.1), bloc(0.018, 0.018, 0.02, couleur('#1c1820'), 0.12, 0.25, 0.066)); };
  const BOUTONS = [[['#e8604c', '#ffc0a8'], ['#f8f0e4', '#f0c04c']], [['#f4c04a', '#fff4c0'], ['#e8743c', '#ffd098']], [['#e06c9c', '#ffd4e4'], ['#f8f4f0', '#f0c850']], [['#8c78dc', '#dcd0ff'], ['#f0a8c8', '#fff0f4']]], VERDURE = ['#24503a', '#38743f', '#589a4c', '#8cc05e'];
  /** Un rang de fleurs, en dessin : du feuillage, des boutons de deux couleurs, quelques tiges qui retombent. k : les couleurs, plus 4 pour le rang du fond. */
  const jardiniere = (k) => K.panneau('jardiniere' + k, 30, 20, (c) => {
    const d = X.des(k * 13 + 4), fond = k > 3; for (let x = 1; x < 29; x++) { const h = (fond ? 9 : 6) + Math.round(Math.sin(x * 0.9 + k) * 1.4 + d() * 3), y0 = 15 - h; for (let y = y0; y < 15; y++) { c.fillStyle = VERDURE[Math.max(0, Math.min(3, (y - y0 < 2 ? 3 : y - y0 < 4 ? 2 : 1) - (fond ? 1 : 0) + (d() < 0.25 ? -1 : 0)))]; c.fillRect(x, y, 1, 1); } if (!fond && x % 5 === 2) for (let y = 15; y < 16 + d() * 4; y++) { c.fillStyle = VERDURE[1 + (y % 2)]; c.fillRect(x + (y > 17 ? 1 : 0), y, 1, 1); } }
    for (let i = 0; i < (fond ? 6 : 8); i++) { const [t, coeur] = BOUTONS[k % 4][d() < 0.62 ? 0 : 1], x = 2 + Math.round(i * (fond ? 4.6 : 3.4) + d() * 2), y = (fond ? 4 : 8) + Math.round(d() * 4); c.fillStyle = t; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.fillStyle = coeur; c.fillRect(x, y, 1, 1); }
  });
  /** Un pan de mur perce d'une arche, le pied au milieu. */
  function arcature(l, h, m, { e = 0.16, plein = 0.15 } = {}) { const r = l / 2 - plein, y = h - r - 0.16, arc = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * r, y + Math.sin(a) * r]; }); return DECOUPE3D.decoupe(`arcature${l},${h},${plein},${e}`, [[-l / 2, 0], [-l / 2, h], [l / 2, h], [l / 2, 0], [r, 0], ...arc, [-r, 0]], e, m); }
  const ORNES = {
    marche: ({ x, z }) => bloc(0.92, 0.09, 0.34, pierre(), x, 0, z + 0.14),
    auvent({ s, x, z, ton }) { const a = bloc(1.06, 0.07, 0.56, surface(s.couverture, s.toits[ton % s.toits.length], 57), x, 1.66, z + 0.22); a.rotation.x = 0.32; return a; },
    /** Une galerie d'arcades au pied de la maison, sous une terrasse a balustres. */
    arcade: ({ s, l, L, z, ton }) => { const m = surface('blocs', s.pierre || s.murs[ton % s.murs.length], 41), n = Math.round(l), w = L / n, H = 1.52; return groupe(...enLigne(n, L - w, (x) => poser(arcature(w, H, m), x, 0, z + 0.34)), bloc(L + 0.1, 0.1, 0.5, m, 0, H, z + 0.24), bloc(L + 0.1, 0.05, 0.07, m, 0, H + 0.34, z + 0.44), ...enLigne(n * 3, L - 0.1, (x) => bloc(0.06, 0.26, 0.06, m, x, H + 0.09, z + 0.44))); },
    /** Une corniche saillante, sous le toit. */
    corniche: ({ s, L, P, h, ton }) => { const m = surface('blocs', s.pierre || s.murs[ton % s.murs.length], 41); return groupe(bloc(L + 0.22, 0.12, P + 0.22, m, 0, h - 0.14), ...enLigne(Math.round(L * 2.4), L - 0.1, (x) => bloc(0.1, 0.14, 0.12, m, x, h - 0.28, P / 2 + 0.05))); },
    /** Des creneaux tout autour d'une terrasse. */
    creneaux: ({ s, L, P, h, ton, sommet }) => { const m = surface(s.mur, s.murs[ton % s.murs.length]); return groupe(...enLigne(Math.round(L * 1.4), L - 0.14, (x) => bloc(0.36, 0.34, 0.2, m, x, sommet + h + 0.2, P / 2)), ...[-1, 1].flatMap((k) => enLigne(Math.max(2, Math.round(P * 1.4)), P - 0.3, (q) => bloc(0.2, 0.34, 0.36, m, k * L / 2, sommet + h + 0.2, q)))); },
    /** Le glacage d'un toit de gateau : une creme epaisse posee sur le haut, qui coule par vagues. */
    glacage({ s, l, p, L, P, ton }) {
      const rangs = 7, { anneaux: liste } = TOITS[s.toit](l, p, s.pente || 1.2), carre = TOITS[s.toit](l, p, 1).carre, bas = (k) => 0.36 + Math.sin(k * 1.05 + ton * 2) * 0.13 + Math.sin(k * 2.6 + ton) * 0.07;
      const place = (t) => { const f = Math.min(liste.length - 1.001, t * (liste.length - 1)), i = Math.floor(f), u = f - i, [a, b] = [liste[i], liste[i + 1]]; return [0, 1, 2].map((n) => a[n] + (b[n] - a[n]) * u); };
      return maille(['glacage', s.toit, l, p, ton % 4].join('_'), () => {
        const pos = [], uv = [], idx = []; for (let j = 0; j <= rangs; j++) for (let k = 0; k <= TOUR; k++) { const n = k % TOUR, t = bas(n) + (1 - bas(n)) * Math.max(0, j - 1) / (rangs - 1), [rx, rz, y] = place(t), gonfle = j === 0 ? 0 : j === 1 ? 0.1 : 0.075, a = k / TOUR * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), q = (Math.abs(c) ** carre + Math.abs(d) ** carre) ** (-1 / carre); pos.push(c * q * (rx * L / 2 + gonfle), y + (j === 0 ? -0.03 : gonfle), d * q * (rz * P / 2 + gonfle)); uv.push(k / TOUR * 6, j / rangs * 2); }
        for (let i = 0; i < rangs; i++) for (let k = 0; k < TOUR; k++) { const a = i * (TOUR + 1) + k, b = a + TOUR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } return enveloppe(pos, null, uv, idx);
      }, surface('neige', [['#e8d4dc', '#f8e8ec', '#fffaf6', '#ffffff'], ['#a8d4e4', '#c8e8f0', '#ecfafc', '#ffffff'], ['#f0c4d0', '#fcdce4', '#fff4f4', '#ffffff']][ton % 3], 61, { side: T.DoubleSide }));
    },
    /** Deux poutres sculptees qui suivent le pignon et se croisent au faite, avec un bouclier ou un ecu. */
    cornes({ L, P, sommet, ton }) {
      const m = surface('planche', ['#7c5030', '#a87444', '#d0a068', '#f4d49c'], 63), z = P / 2 + 0.38, k = Math.max(0.6, sommet * 0.28), r = 0.08 + sommet * 0.018, n = `${L.toFixed(1)}_${sommet}`;
      const poutres = (d) => [-1, 1].map((s) => { const q = ATELIER3D.tube(`cornes${n}_${s}`, [[s * L * 0.56, 0.06, 0], [s * L * 0.3, sommet * 0.38, 0], [0, sommet + 0.04, 0], [-s * k * 0.42, sommet + k * 0.8, 0], [-s * k * 0.46, sommet + k * 1.3, 0]], [r, r, r * 1.1, r * 1.2, r * 0.5], m, 6); q.position.z = d + s * 0.05; return q; });
      const ecu = rond(0.3, 0.3, 0.08, couleur(['#b43c34', '#3c6c9c', '#d8a83c', '#4c8c54'][ton % 4]), 0, 0, 0, 18); ecu.rotation.x = Math.PI / 2;
      return groupe(...poutres(z), ...poutres(-P / 2 - 0.3), poser(groupe(ecu, boule(0.09, couleur('#f4ecd8'), 0, 0, 0.1)), 0, sommet - 0.02, z + 0.14));
    },
    /** Une cerise au sommet. */
    cerise: ({ sommet }) => groupe(boule(0.24, couleur('#e02c44'), 0, sommet + 0.2), bloc(0.03, 0.3, 0.03, couleur('#5c8c3c'), 0.05, sommet + 0.4)),
    /** Une coupole sur son tambour, au milieu d'un toit plat. */
    coupole: ({ s, L, P, ton, sommet }) => { const r = Math.min(L * 0.36, P * 0.47), t = s.coupoles[ton % s.coupoles.length], mur = surface(s.mur, s.murs[ton % s.murs.length]); return groupe(rond(r * 0.98, r * 1.04, 0.42, mur, 0, sommet, 0, 18), rond(r * 1.1, r * 1.1, 0.08, surface('blocs', s.pierre || s.murs[ton % s.murs.length], 41), 0, sommet + 0.4, 0, 18), ...[-0.5, 0, 0.5].map((a) => bloc(0.13, 0.2, 0.04, couleur('#3c4470'), Math.sin(a) * r, sommet + 0.12, Math.cos(a) * r + 0.02)), poser(MONUMENTS3D.coupole('toit' + r.toFixed(2), r, r * (s.bulbe ? 1.5 : 1.12), surface(s.dome || 'tuiles', t, 58), { bulbe: s.bulbe || 0.16, pointe: 0.25, epi: 0.34, n: 20 }), 0, sommet + 0.48, 0)); },
    /** Un balcon ferme, au premier etage : du bois ajoure sur ses consoles. */
    balcon: ({ s, L, z, taille, ton }) => { if (taille < 2) return new T.Group(); const [bas, haut] = s.balcon || ['#6a4428', '#a87848'], m = couleur(bas), c = couleur(haut), x = (ton % 2 ? 1 : -1) * L * 0.2, y = HAUT + 0.12; return groupe(bloc(1.1, 0.1, 0.4, c, x, y, z + 0.16), bloc(0.98, 0.74, 0.3, m, x, y + 0.1, z + 0.14), ...enLigne(5, 0.8, (k) => bloc(0.05, 0.6, 0.03, c, x + k, y + 0.17, z + 0.3)), bloc(0.98, 0.05, 0.03, c, x, y + 0.44, z + 0.3), bloc(1.16, 0.08, 0.44, c, x, y + 0.84, z + 0.16), ...[-0.36, 0.36].map((k) => bloc(0.09, 0.2, 0.24, c, x + k, y - 0.18, z + 0.1))); },
    lampe: ({ x, z, cote, eteint }) => groupe(bloc(0.05, 0.05, 0.28, fer(), x - cote * 0.58, 1.5, z + 0.12), bloc(0.15, 0.2, 0.15, eteint ? couleur('#4a5678') : lueur('#ffc46b', 1.6), x - cote * 0.58, 1.28, z + 0.24)),
    /** Une jardiniere sous la fenetre, deux rangs de fleurs. */
    bac: ({ x, z, cote, ton }) => groupe(bloc(0.66, 0.15, 0.2, bois(), x + cote * 1.08, 0.42, z + 0.1), bloc(0.7, 0.035, 0.24, boisSombre(), x + cote * 1.08, 0.555, z + 0.1), poser(jardiniere(ton % 4 + 4), x + cote * 1.08, 0.5, z + 0.07), poser(jardiniere(ton % 4), x + cote * 1.08, 0.4, z + 0.225)),
    cheminee({ s, l, h, x }) { const c = x > 0 ? -1 : 1, k = c * l * 0.27, m = surface('brique', s.conduit || ['#3c2a2c', '#5e3f3d', '#7d5750', '#9d7468'], 4), fumee = new T.Group(); fumee.userData.fumee = [k, h + 1.9, -0.3]; return groupe(bloc(0.36, 1.5, 0.36, m, k, h + 0.24, -0.3), bloc(0.46, 0.1, 0.46, couleur('#4a3436'), k, h + 1.7, -0.3), fumee, ...(s.neige ? [NEIGE3D.chapeau(0.42, k, h + 1.79, -0.3)] : [])); },
    cloches: ({ L, h, z }) => groupe(...enLigne(Math.round(L * 1.4), L * 0.9, (x, i) => poser(clochette(0.1 + (i % 3) * 0.03, i % 2 ? laiton() : couleur('#5f9a86')), x, h - 0.04 - (i % 2) * 0.05, z + 0.34))),
    barils: ({ x, z, cote }) => groupe(poser(K.tonneau(), x + cote * 1.02, 0, z + 0.34), poser(K.tonneau(), x + cote * 1.55, 0, z + 0.3)),
    lanternes: ({ L, h, z, ton, eteint }) => groupe(maille('fillanternes' + L, () => boyau(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [u * L / 2, -0.22 * (1 - u * u), 0]; }), 0.018, 4), fer()), ...enLigne(4, L * 0.72, (x, i) => { const u = x / (L / 2); return bloc(0.17, 0.22, 0.17, eteint ? couleur('#4a5678') : lueur(['#ffc46b', '#ff9a5a', '#ffe0a0', '#ffb04a'][(i + ton) % 4], 1.7), x, -0.46 * (1 - u * u) - 0.02, 0); })),
    sel: ({ x, z, cote }) => groupe(rond(0.02, 0.42, 0.5, K.matiere('tasdesel', () => X.MOTIFS.neige(['#cfc6d2', '#e2dbe0', '#f3eeee', '#ffffff'], 7)), x + cote * 1.16, 0, z + 0.34, 9), rond(0.02, 0.28, 0.32, couleur('#f3eeee'), x + cote * 1.62, 0, z + 0.44, 9)),
    fanions: ({ L, h, z }) => groupe(bloc(L * 1.02, 0.025, 0.025, couleur('#b79a63'), 0, h - 0.12, z + 0.3), ...enLigne(Math.round(L * 2.2), L * 0.92, (x, i) => poser(fanion(TONS_FANIONS[i % 5]), x, h - 0.12, z + 0.31))),
    enseigne({ x, z, cote, type }) { if (!type) return new T.Group(); if (!DESSINS[type]) throw new Error('Enseigne inconnue : ' + type); const e = K.panneau('enseigne' + type, 18, 18, (c) => { c.fillStyle = '#5a3a26'; c.fillRect(0, 0, 18, 18); c.fillStyle = '#e6cd96'; c.fillRect(1, 1, 16, 16); c.fillStyle = '#7a3326'; DESSINS[type].forEach((q) => c.fillRect(...q)); }, 1.2); return groupe(bloc(0.06, 0.06, 0.42, fer(), x - cote * 1.02, 1.72, z + 0.18), poser(e, x - cote * 1.02, 1.04, z + 0.36)); },
    courges: ({ x, z, cote }) => groupe(courge(0.24, 0, x + cote * 1.0, z + 0.3), courge(0.17, 1, x + cote * 1.4, z + 0.42), courge(0.13, 2, x + cote * 1.16, z + 0.62)),
    jarres: ({ x, z, cote }) => groupe(jarre(0.24, 0.62, '#c0603c', x + cote * 1.04, z + 0.28), jarre(0.18, 0.44, '#e0a868', x + cote * 1.46, z + 0.4)),
    perchoirs: ({ L, h, z }) => groupe(...enLigne(2, L * 0.62, (x, i) => groupe(bloc(0.05, 0.05, 0.4, bois(), x, h - 1.02, z + 0.16), poser(oiselet(i), x, h - 0.95, z + 0.3, i ? -0.5 : 0.5)))),
    corde: ({ L, h, z }) => groupe(maille('cordelogis' + L, () => boyau(Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return [u * L / 2, -0.2 * (1 - u * u), 0]; }), 0.022, 4), couleur('#b79a63')), ...enLigne(5, L * 0.74, (x, i) => { const u = x / (L / 2); return bloc(0.22, 0.26 + (i % 2) * 0.1, 0.02, couleur(['#e9e2cc', '#c8553d', '#418aa6', '#e0b45a', '#97a64d'][i]), x, -0.2 * (1 - u * u) - 0.3 - (i % 2) * 0.1, 0); })).translateY(h - 0.1).translateZ(z + 0.3),
    aureole: ({ sommet }) => { const m = maille('aureole', () => boyau(B.arc(0, 0, 0.42, 0, 360, 20), Array.from({ length: 21 }, () => 0.055), 6), lueur('#ffe08a', 1.25)); m.rotation.x = Math.PI / 2 - 0.18; return poser(m, 0, sommet + 0.34, 0); },
    anneau: ({ sommet }) => poser(maille('anneaufendu', () => boyau(B.arc(0, 0, 0.32, 116, 404, 16), Array.from({ length: 17 }, (_, i) => 0.03 + Math.sin(i / 16 * Math.PI) * 0.06), 6), lueur('#f0a03c', 1.15)), 0, sommet + 0.3, 0),
    verre: ({ sommet }) => groupe(rond(0.05, 0.05, 0.3, bois(), 0, sommet - 0.08, 0, 6), rond(0.17, 0.17, 0.05, laiton(), 0, sommet + 0.2, 0, 10), rond(0.02, 0.13, 0.2, lueur('#ffe0a0', 1.1), 0, sommet + 0.25, 0, 10), rond(0.13, 0.02, 0.2, lueur('#ffe0a0', 1.1), 0, sommet + 0.45, 0, 10), rond(0.17, 0.17, 0.05, laiton(), 0, sommet + 0.65, 0, 10)),
    oiseau: ({ L, sommet }) => groupe(poser(oiselet(2), L * 0.08, sommet - 0.06, 0.1, 0.4), bloc(0.4, 0.05, 0.3, couleur('#8a7444'), L * 0.08, sommet - 0.08, 0.08)),
    girouette: ({ L, sommet }) => groupe(bloc(0.05, 0.8, 0.05, fer(), -L * 0.18, sommet - 0.3), bloc(0.5, 0.05, 0.05, laiton(), -L * 0.18 + 0.05, sommet + 0.32), bloc(0.16, 0.14, 0.03, laiton(), -L * 0.18 - 0.2, sommet + 0.28)),
    pomme: ({ sommet }) => groupe(rond(0.03, 0.05, 0.4, fer(), 0, sommet - 0.06, 0, 6), boule(0.1, laiton(), 0, sommet + 0.34)),
    cerclage: ({ L, P, sommet }) => groupe(...enLigne(3, L * 0.8, (x) => { const q = maille('cercle' + P + sommet, () => boyau(cintre(sommet, 14).map(([z, y]) => [z * P / 2 * 1.16, y - 0.02, 0]), 0.045, 5), fer()); q.rotation.y = Math.PI / 2; q.position.x = x; return q; })),
    /** Une rangee de gros boulons sous le toit : ici, tout est visse. */
    boulons: ({ L, h, z }) => groupe(bloc(L * 0.98, 0.16, 0.05, fer(), 0, h - 0.3, z + 0.01), ...enLigne(Math.round(L * 1.6), L * 0.88, (x, i) => { const b = rond(0.075, 0.075, 0.07, i % 3 ? laiton() : couleur('#8a94a0'), 0, 0, 0, 6); b.rotation.x = Math.PI / 2; return poser(groupe(b), x, h - 0.22, z + 0.03); })),
    /** Le bouton d'un couvercle. */
    poignee: ({ sommet }) => groupe(rond(0.07, 0.09, 0.16, laiton(), 0, sommet - 0.04, 0, 8), boule(0.17, boisSombre(), 0, sommet + 0.24)),
    drapeau: ({ L, sommet, ton }) => groupe(bloc(0.045, 1, 0.045, fer(), L * 0.3, sommet - 0.4), poser(DRAPEAUX3D.uni(['#33588a', '#c8553d', '#e0b050'][ton % 3], 0.56, 0.34, { bande: '#f6f1e2' }), L * 0.3 + 0.02, sommet + 0.24, 0)),
    /** Ce qui pousse a travers une verriere. */
    lianes: ({ L, P, sommet }) => groupe(...enLigne(5, L * 0.84, (x, i) => groupe(boule(0.2, couleur(['#2f7a48', '#4f9e58', '#7cc46a'][i % 3]), x, sommet - 0.02, 0.06), boule(0.13, couleur('#7cc46a'), x + 0.14, sommet + 0.1, 0.16), ...(i % 2 ? [bloc(0.05, 0.6 + (i % 3) * 0.14, 0.05, couleur('#3f9e58'), x, sommet - 0.74, P / 2 * 0.86), boule(0.07, couleur('#ffd84a'), x, sommet - 0.72, P / 2 * 0.92)] : [])))),
    /** Des galets pendus a une ficelle : on reconnait sa porte au bruit. */
    galets: ({ x, z, cote }) => groupe(...[0, 1, 2].map((i) => groupe(bloc(0.02, 0.5 + i * 0.14, 0.02, corde(), x - cote * (0.86 + i * 0.16), 1.04 - i * 0.14, z + 0.2), boule(0.07, couleur(['#9aa69c', '#c4ccba', '#7f8d84'][i]), x - cote * (0.86 + i * 0.16), 1.0 - i * 0.14, z + 0.2)))),
    linge: ({ L, sommet }) => groupe(bloc(0.05, 0.9, 0.05, bois(), -L * 0.36, sommet), bloc(0.05, 0.9, 0.05, bois(), L * 0.36, sommet), bloc(L * 0.72, 0.02, 0.02, couleur('#d8ccb0'), 0, sommet + 0.84), ...enLigne(4, L * 0.5, (x, i) => bloc(0.3, 0.36 + (i % 2) * 0.1, 0.02, couleur(['#e9e2cc', '#4f9aa8', '#d9603c', '#e8c35a'][i]), x, sommet + 0.46 - (i % 2) * 0.1))),
  };

  /** Une maison. o : voir en tete du fichier. Le pied du modele est au centre de sa place, la facade vers +z. */
  function logis({ sorte, l, p, porte, teinte = 0, taille = 1, type, eteint = false }) {
    const s = STYLES[sorte]; if (!s) throw new Error('Style de maison inconnu : ' + sorte);
    const h = HAUT + (taille - 1) * ETAGE, L = l - 0.14, P = p - 0.3, x = (porte === undefined ? 0 : porte - l / 2 + 0.5), o = { s, sorte, l, p, L, P, h, x, z: P / 2, cote: x > 0 ? -1 : 1, ton: teinte, taille, porte, type, eteint };
    return groupe(corps(s, o), toit(s, o), ...['marche', 'enseigne', ...(s.orne || [])].map((nom) => ORNES[nom](o)));
  }
  /** Le corps d'un grand batiment dans le style d'une ville : ses murs, ses fenetres, sa porte. o : { sorte, l, p, taille, ton, porte } ; il a la largeur et la profondeur exactes qu'on lui donne. */
  const corpsDe = ({ sorte, l, p, taille = 1, ton = 0, porte }) => { const s = STYLES[sorte]; return corps(s, { s, sorte, l, p, L: l, P: p, h: HAUT + (taille - 1) * ETAGE, ton, taille, porte }); }, hauteurDe = (taille) => HAUT + (taille - 1) * ETAGE;
  /** Un etage et son toit, a poser sur un panneau de sortie (js/hd/sorties3d.js). DEMI : un seul rang de fenetres, et ses propres images. */
  const DEMI = 0.5, dessusDe = ({ sorte, l, p, ton, h }) => { const s = STYLES[sorte], o = { s, sorte, l, p, L: l - 0.14, P: p - 0.3, h, x: 0, z: (p - 0.3) / 2, cote: 1, ton, taille: DEMI }; return groupe(corps(s, o), toit(s, o)); };
  const styleDe = (sorte) => { if (!STYLES[sorte]) throw new Error('Style de maison inconnu : ' + sorte); return STYLES[sorte]; };
  return { logis, corpsDe, hauteurDe, dessusDe, styleDe, arcature, surface, MATIERES, ORNES, DESSINS, anneaux, longueur, clochette, enLigne, fanion, courge, jarre, oiselet, MODELES: { logis } };
})(THREE, TEXTURES, KIT, BATI, STYLES_LOGIS, NEIGE3D, PAREMENTS);
