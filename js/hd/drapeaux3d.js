// Les drapeaux : une toile qui ondule au vent, plus fort loin du mat, et dont les plis prennent la lumiere. Le mouvement se calcule dans l'image : un drapeau fondu dans le decor ondule quand meme. Globale DRAPEAUX3D.
var DRAPEAUX3D = (function (T, X, K, B, PAVILLONS) {
  'use strict';

  const PX = 32, PLIS = 14, REPOS = 0.4, MAT = { l: 1.24, h: 0.8, y: 2.18 }; // PX : pixels par case ; PLIS : decoupe de la toile ; REPOS : l'instant montre quand rien ne doit bouger ; MAT : le drapeau de l'ile
  const USE = ['#4c3c48', '#6a5560', '#836c76'], VENT = { value: REPOS }; // USE : la toile de l'occupant, sombre, ton et clair ; VENT : l'heure, en secondes, partagee par toutes les toiles
  const { bloc, groupe, couleur } = K;

  /** Donne l'heure au vent ; 0 l'arrete, toiles gonflees. */
  const souffler = (t) => { VENT.value = t || REPOS; };
  /** Comment une toile est tenue. part : 0 au bord tenu, 1 au bord libre ; force : de combien elle bouge, en cases ; allure : sa vitesse. */
  const TENUES = { cote: { part: 'uv.x', force: 0.13, allure: 1, chute: 'transformed.y += u * (.03 * sin(b) - .1 * u);' }, haut: { part: '1. - uv.y', force: 0.05, allure: 1, chute: '' }, bas: { part: 'uv.y', force: 0.2, allure: 0.34, chute: '' }, pied: { part: 'uv.y', force: 0.09, allure: 0.4, chute: '', sens: 'vec3(1., 0., .45)' } };
  /** Fait onduler une matiere. tenue : 'cote' pour un drapeau, 'haut' pour une banniere pendue, 'bas' pour une algue, 'pied' pour des brins ronds, qui se penchent tous du meme cote. */
  function onduler(m, tenue = 'cote') {
    const { part, force, allure, chute, sens = 'objectNormal' } = TENUES[tenue]; m.flatShading = !TENUES[tenue].sens; m.side = T.DoubleSide;
    m.onBeforeCompile = (s) => { s.uniforms.ventDrapeau = VENT; s.vertexShader = 'uniform float ventDrapeau;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n { float u = ${part}; vec3 q = (modelMatrix * vec4(position, 1.)).xyz; float w = ventDrapeau * ${allure.toFixed(2)}, a = u * 6.4 - w * 4.2 + dot(q, vec3(.7, .5, 1.3)), b = u * 3.1 - w * 2.6 + q.z * 1.7 + q.x * .4; transformed += ${sens} * u * ${force.toFixed(2)} * (sin(a) + .5 * sin(b)); ${chute} }`); };
    m.customProgramCacheKey = () => 'drapeau' + tenue; return m;
  }
  /** La toile de l cases sur h. L'origine est au bord tenu : en bas a gauche pour un drapeau, au milieu du bord pour les autres. */
  const toile = (l, h, tenue = 'cote') => K.geo(['drap', l, h, tenue].join('_'), () => { const cote = tenue === 'cote', g = new T.PlaneGeometry(l, h, cote ? PLIS : 2, cote ? 2 : PLIS); g.translate(cote ? l / 2 : 0, tenue === 'haut' ? -h / 2 : h / 2, 0); return g; });
  function tendre(m, l, h, tenue) { const q = new T.Mesh(toile(l, h, tenue), m); q.castShadow = true; return q; }
  /** Une toile peinte : dessin(c) sur l x h pixels. k : ses cases par 32 pixels. */
  const peint = (cle, l, h, dessin, { k = 1, tenue = 'cote' } = {}) => tendre(K.materiau('drapeint' + cle + tenue, () => onduler(new T.MeshLambertMaterial({ map: X.texture('drapeint' + cle, () => X.sprite(l, h, dessin), { repete: false }), alphaTest: 0.5 }), tenue)), l / PX * k, h / PX * k, tenue);

  const nuance = (hex, k) => '#' + new T.Color(hex).multiplyScalar(k).getHexString();
  /** Le tissu : son fil, ses coutures, et, pour une vieille toile, ses trous et son bord qui s'effiloche. */
  function tisser(c, L, H, [sombre, ton, clair], use) {
    const d = X.des(L * 7 + H); c.fillStyle = ton; c.fillRect(0, 0, L, H); for (let k = 0; k < L * H / 12; k++) { c.fillStyle = k % 2 ? clair : sombre; c.globalAlpha = 0.4; c.fillRect(Math.floor(d() * L), Math.floor(d() * H), 1 + Math.floor(d() * 4), 1); } c.globalAlpha = 1;
    c.fillStyle = sombre; c.fillRect(0, 0, L > 24 ? 3 : 2, H); c.fillRect(0, 0, L, 1); c.fillRect(0, H - 1, L, 1); c.fillStyle = clair; c.fillRect(3, 1, L - 3, 1); if (!use) { c.fillStyle = sombre; c.fillRect(L - 1, 0, 1, H); return; }
    for (let y = 0; y < H; y++) { const n = Math.floor(d() * 4) + (y % 9 < 3 ? 3 : 0); c.clearRect(L - n, y, n, 1); } [[0.4, 0.3, 4, 3], [0.66, 0.62, 5, 4], [0.2, 0.74, 3, 2]].forEach(([x, y, l, h]) => { c.fillStyle = sombre; c.fillRect(Math.round(x * L) - 1, Math.round(y * H) - 1, l + 2, h + 2); c.clearRect(Math.round(x * L), Math.round(y * H), l, h); });
  }
  // --- la Marine : une mouette bleue sur du blanc, et son nom dessous ---
  const LETTRES = { M: '10001 11011 10101 10001 10001', A: '01110 10001 11111 10001 10001', R: '11110 10001 11110 10010 10001', I: '111 010 010 010 111', N: '10001 11001 10101 10011 10001', E: '11111 10000 11110 10000 11111' };
  /** L'aile droite, du corps a la pointe, en parts de la toile : son bord du haut, puis son bord du bas. */
  const AILE = { haut: [[0, 0.4], [0.05, 0.3], [0.13, 0.2], [0.22, 0.17], [0.31, 0.22], [0.39, 0.33], [0.44, 0.43]], bas: [[0.44, 0.43], [0.36, 0.4], [0.27, 0.36], [0.18, 0.38], [0.1, 0.48], [0.04, 0.6], [0, 0.66]] };
  const entre = (l, u) => { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], [g, d] = a[0] < b[0] ? [a, b] : [b, a]; if (u >= g[0] && u <= d[0]) { const t = (u - g[0]) / (d[0] - g[0] || 1), s = t * t * (3 - 2 * t); return g[1] + (d[1] - g[1]) * s; } } return null; };
  function mouette(c, L, H) {
    c.fillStyle = '#e6e8e4'; c.fillRect(0, 0, L, H); const d = X.des(L + H); for (let k = 0; k < L * H / 14; k++) { c.fillStyle = k % 2 ? '#f8f8f2' : '#ccd2d4'; c.fillRect(Math.floor(d() * L), Math.floor(d() * H), 1 + Math.floor(d() * 3), 1); }
    for (let x = 0; x < L; x++) { const u = Math.abs((x + 0.5) / L - 0.5); const h = entre(AILE.haut, u), b = entre(AILE.bas, u); if (h === null || b === null) continue; const y0 = Math.round(h * H), y1 = Math.round(b * H); for (let y = y0; y < y1; y++) { c.fillStyle = y === y0 || y === y1 - 1 ? '#17345c' : y < y0 + Math.max(1, (y1 - y0) * 0.3) ? '#4c80b8' : '#2c5890'; c.fillRect(x, y, 1, 1); } }
    const m = L / 2, t = Math.max(1, Math.round(H / 26)); c.fillStyle = '#17345c'; c.fillRect(Math.round(m - t * 1.5), Math.round(H * 0.34), t * 3, t * 3); c.fillStyle = '#e8b040'; c.fillRect(Math.round(m - t / 2), Math.round(H * 0.34) + t * 2, t, t * 2);
    const mot = [...'MARINE'].map((q) => LETTRES[q].split(' ')), pas = Math.max(1, Math.floor(Math.min(L * 0.62 / 33, H * 0.2 / 5))), large = mot.reduce((n, q) => n + q[0].length + 1, -1) * pas; let x = Math.round(m - large / 2); const y = Math.round(H * 0.74); c.fillStyle = '#2c5890'; mot.forEach((q) => { q.forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') c.fillRect(x + i * pas, y + j * pas, pas, pas); })); x += (q[0].length + 1) * pas; });
    c.fillStyle = '#2c5890'; c.fillRect(0, 0, L, Math.max(1, t)); c.fillRect(0, H - Math.max(1, t), L, Math.max(1, t));
  }
  /** L'embleme de la Marine, sur une toile de l cases sur h. */
  const marine = (l, h, tenue = 'cote') => { const L = Math.round(l * PX), H = Math.round(h * PX); return peint('marine' + L + '_' + H, L, H, (c) => mouette(c, L, H), { tenue }); };

  const tonsDe = (hex) => [nuance(hex, 0.5), hex, nuance(hex, 1.5)];
  /** Une toile unie, de l cases sur h. bande : une bande claire en travers. */
  const uni = (hex, l, h, { bande = null, tenue = 'cote' } = {}) => { const L = Math.round(l * PX), H = Math.round(h * PX); return peint(['uni', hex, bande, L, H].join('_'), L, H, (c) => { tisser(c, L, H, tonsDe(hex)); if (bande) { c.fillStyle = bande; c.fillRect(0, Math.round(H * 0.36), L, Math.max(2, Math.round(H * 0.26))); } }, { tenue }); };

  /** La matiere d'un drapeau d'equipage : son embleme, sur sa couleur. Sans rien : la toile usee de l'occupant. */
  function equipage(livree) {
    const L = Math.round(MAT.l * PX), H = Math.round(MAT.h * PX), cle = livree ? `drap_${livree.teinte}_${livree.embleme}` : 'drap_occupant';
    return K.materiau(cle, () => { const m = onduler(new T.MeshLambertMaterial({ map: X.texture(cle, () => X.sprite(L, H, (c) => { tisser(c, L, H, livree ? tonsDe(livree.teinte) : USE, !livree); if (livree) PAVILLONS.signer(c, livree.embleme, Math.round(L * 0.52), Math.round(H * 0.5), Math.round(H * 0.72), PAVILLONS.BLANC); }), { repete: false }), alphaTest: 0.5 })); if (livree) { m.emissive.set('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.16; } return m; });
  }
  /** Le mat de l'ile. Il porte la toile de l'occupant, puis le pavillon de l'equipage quand l'ile est gagnee. */
  function pavillon() {
    const drap = tendre(equipage(null), MAT.l, MAT.h), fer = couleur('#3a3640'), q = groupe(bloc(0.62, 0.14, 0.62, B.pierre()), bloc(0.44, 0.12, 0.44, B.pierre(), 0, 0.14), B.rond(0.045, 0.07, 2.9, K.bois(), 0, 0.2, 0, 8), B.rond(0.085, 0.085, 0.06, fer, 0, 0.72, 0, 8), B.boule(0.085, B.laiton(), 0, 3.14, 0), B.rond(0.012, 0.012, 2.3, B.corde(), 0.09, 0.66, 0.03, 4), drap); drap.position.set(0.05, MAT.y, 0); drap.name = 'drapeau';
    q.userData = { allumer: (oui) => { drap.material = equipage(oui && oui.teinte ? oui : null); } }; return q;
  }
  return { souffler, onduler, toile, peint, uni, marine, mouette, pavillon, MAT };
})(THREE, TEXTURES, KIT, BATI, PAVILLONS);
