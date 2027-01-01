// De quoi batir les monuments des grandes villes : coupoles, campaniles, arcades, balustrades, cadrans, bassins. Tout part du sol, au milieu. Globale MONUMENTS3D.
var MONUMENTS3D = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur } = K, { rond, boule, poser, boyau, maille } = B, { surface } = LOGIS, { tour, tube, bague } = A;
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)), ligne = (n, large, f) => serie(n, (i) => f((n === 1 ? 0 : i / (n - 1) - 0.5) * large, i));
  const or = () => surface('poli', ['#a87420', '#d09c34', '#f0c454', '#fff0a8'], 601);
  /** Le profil d'une coupole, du bord au sommet. bulbe : elle s'evase avant de se refermer. pointe : elle finit en ogive. */
  function profilDe(r, h, { bulbe = 0, pointe = 0, n = 12 } = {}) { return serie(n + 1, (i) => { const u = i / n, rayon = Math.cos(u * Math.PI / 2) ** (1 - pointe * 0.35) * (1 + bulbe * Math.sin(u * Math.PI) * (1 - u)); return [Math.max(0.01, r * rayon), h * Math.sin(u * Math.PI / 2) ** (1 + pointe * 0.5)]; }); }
  /** Une coupole. cotes : ses aretes de pierre, ou 0 ; epi : ce qui la termine, en or. */
  function coupole(cle, r, h, m, { bulbe = 0, pointe = 0, cotes = 0, arete = null, epi = 0.5, n = 28 } = {}) {
    const p = profilDe(r, h, { bulbe, pointe }), g = groupe(tour(['coupole', cle, r, h, bulbe, pointe].join('_'), p, m, n));
    if (cotes) serie(cotes, (i) => { const a = (i + 0.5) / cotes * Math.PI * 2; g.add(tube(`arete${cle}${i}`, p.map(([x, y]) => [Math.cos(a) * (x + 0.02), y, Math.sin(a) * (x + 0.02)]), Math.max(0.05, r * 0.035), arete, 5)); });
    if (epi) g.add(rond(epi * 0.06, epi * 0.12, epi * 0.7, or(), 0, h - 0.06, 0, 8), boule(epi * 0.2, or(), 0, h + epi * 0.7, 0), rond(0.01, epi * 0.07, epi * 0.6, or(), 0, h + epi * 0.8, 0, 6)); return g;
  }
  /** Une file d'arches, sur toute la largeur. n : combien ; h : leur hauteur. */
  const arcades = (l, h, n, m, plus) => groupe(...ligne(n, l - l / n, (x) => poser(LOGIS.arcature(l / n, h, m, plus), x, 0, 0)));
  /** Un garde-corps a balustres, le long de x. */
  const balustrade = (l, m, h = 0.42) => groupe(bloc(l, 0.07, 0.16, m), bloc(l, 0.08, 0.18, m, 0, h - 0.08), ...ligne(Math.max(2, Math.round(l * 2.6)), l - 0.14, (x, i) => (i % 6 === 0 ? bloc(0.15, h, 0.17, m, x) : rond(0.035, 0.055, h - 0.14, m, x, 0.06, 0, 6))));
  /** Un cadran d'horloge, face a nous. */
  const cadran = (r, fond = '#f8f0d8', encre = '#3a2c28') => { const d = K.panneau(`cadran${fond}${encre}`, 40, 40, (c) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const q = Math.hypot(x - 19.5, y - 19.5); if (q > 19.6) continue; c.fillStyle = q > 17 ? '#b8862c' : q > 16 ? encre : fond; c.fillRect(x, y, 1, 1); } c.fillStyle = encre; serie(12, (i) => { const a = i / 12 * Math.PI * 2; c.fillRect(Math.round(19 + Math.cos(a) * 13), Math.round(19 + Math.sin(a) * 13), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }); c.fillRect(19, 9, 2, 11); c.fillRect(20, 19, 8, 2); }, r * 2); return poser(groupe(poser(d, 0, -r, 0)), 0, 0, 0); };
  /** De l'eau qui retombe d'une vasque : des filets courbes. r0, y0 : le bord d'ou elle part ; r1, y1 : ou elle arrive. */
  const jets = (cle, n, [r0, y0], [r1, y1], m, e = 0.05) => serie(n, (i) => { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return tube(`jet${cle}${i}`, serie(7, (k) => { const t = k / 6, r = r0 + (r1 - r0) * t; return [c * r, y0 + (y1 - y0) * t * t + Math.sin(t * Math.PI) * 0.12, s * r]; }), e, m, 5); });
  const eau = () => surface('lisse', ['#4c9cc8', '#7cc4e4', '#b0e4f4', '#f4ffff'], 602, { emissive: '#1c4c68', emissiveIntensity: 0.35 });
  /** Un ecriteau peint, face a nous. dessin(c, L, H) ; l, h : en cases. */
  const ecriteau = (cle, l, h, dessin, force = 0) => MOBILIER.tableau(cle, Math.round(l * 40), Math.round(h * 40), dessin, force);
  /** Un mot, en grosses lettres. force : sa lumiere a lui, pour se lire a l'ombre. */
  const mot = (texte, l, h, { fond = '#f4ecd8', encre = '#3a2420', bord = '#a87430', force = 0 } = {}) => ecriteau('mot' + texte, l, h, (c) => { const L = Math.round(l * 40), H = Math.round(h * 40); c.fillStyle = bord; c.fillRect(0, 0, L, H); c.fillStyle = fond; c.fillRect(2, 2, L - 4, H - 4); c.fillStyle = encre; c.font = `bold ${Math.round(H * 0.72)}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte, L / 2, H / 2 + 1, L - 8); }, force);
  /** Ou s'accroche le nom d'une ville sur sa porte : largeur, hauteur, a quelle hauteur et de combien en avant, en cases. */
  const PLAQUES = { portique: [2.5, 0.56, 2.06, 0.16], passeur: [2.1, 0.52, 1.6, -1.2], porte_logue: [2.1, 0.52, 2.36, 0.36], porte_eaux: [2.3, 0.56, 2.5, 0.2], porte_bulles: [2.1, 0.54, 1.96, 0.3], porte_dress: [2.3, 0.56, 2.4, 0.46], porte_cake: [3.1, 0.62, 2.3, 0.34], porte_elb: [2.2, 0.66, 3.2, 0.46], portail_ryugu: [3.1, 0.6, 2.06, 0.36], porte_wano: [3.3, 0.66, 2.74, 0.98], portail_racines: [2.3, 0.54, 2.2, 0.3], chateau_fleurs: [3.3, 0.56, 1.5, 4.9] };
  /** Cloue sur la porte d'une ville une planche a son nom (o.ecriteau). Les autres portes restent comme elles sont. */
  function nommer(g, o) {
    if (!o.ecriteau) return g; const place = PLAQUES[o.modele]; if (!place) throw new Error('Porte sans place pour un nom : ' + o.modele);
    const [l, h, y, z] = place; g.add(K.bloc(l + 0.16, h + 0.14, 0.08, surface('planche', ['#4a2c1c', '#6c4428', '#8c5c38', '#b07c50'], 641), 0, y - 0.07, z), poser(mot(o.ecriteau, l, h, { force: 0.88 }), 0, y, z + 0.06)); return g;
  }
  /** Ce modele bouge : f(t) a chaque image. */
  const vivre = (g, f) => { g.userData = { ...g.userData, tourner: f }; return g; };
  return { serie, ligne, or, profilDe, coupole, arcades, balustrade, cadran, jets, eau, ecriteau, mot, nommer, PLAQUES, vivre, bague, boyau, maille, couleur, lueur, T, X, DECOUPE3D };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
