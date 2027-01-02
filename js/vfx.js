// Les animations des attaques : de la matiere en mouvement (feu, foudre, lames d'air, eau, tenebres...), calculee en direct par la carte graphique. Aucune image, aucun symbole.
// Ici : le socle commun aux programmes, les teintes et leur matiere, et la place que prend chaque forme. Le rendu HD (hd/vfx3d.js) et l'atelier du rendu classique (vfx_atelier.js) s'en servent tous les deux.
var VFX = (function (FORMES) {
  'use strict';

  const MATIERES = ['feu', 'lave', 'nuee', 'eau', 'lueur', 'foudre', 'noir', 'haki', 'cristal'];
  const SOCLE = `precision highp float;
uniform float p, s, g, asp, m, boucle, fondu; uniform vec3 c, c2, c3; uniform vec2 pix; varying vec2 vU;
#define FEU (m < .5)
#define LAVE (abs(m-1.) < .5)
#define NUEE (abs(m-2.) < .5)
#define EAU (abs(m-3.) < .5)
#define EPAIS (m < 3.5)
#define NOIR (abs(m-6.) < .5)
#define HAKI (abs(m-7.) < .5)
#define CRISTAL (m > 7.5)
float grille;
float cl(float x){ return clamp(x, 0., 1.); }
float palier(float x, float nb){ return floor(x*nb+.5+(grille-.5)*.62)/nb; }
float sort(float x){ x = 1.-cl(x); return 1.-x*x*x; }
float h(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float n(vec2 q){ vec2 i = floor(q), b = fract(q); b = b*b*(3.-2.*b); return mix(mix(h(i), h(i+vec2(1., 0.)), b.x), mix(h(i+vec2(0., 1.)), h(i+vec2(1., 1.)), b.x), b.y); }
float f(vec2 q){ float v = n(q)*.54; q = q*2.03+17.3; v += n(q)*.28; q = q*2.01+9.1; return v+n(q)*.15; }
float zig(float x, float t){ float i = floor(x), b = fract(x); return mix(h(vec2(i, t)), h(vec2(i+1., t)), b)*2.-1.; }
vec3 ramp(float x){ x = palier(x, 6.5); vec3 a = mix(c3, c, smoothstep(0., .34, x)); a = mix(a, c2, smoothstep(.42, .78, x)); return mix(a, vec3(1.12), smoothstep(.88, 1.18, x)); }
vec4 mat(float d, float k, float e){
  if (d < -.3) return vec4(0.); float al = step(.02+(grille-.5)*.05, d), ha = palier(smoothstep(-.3, 0., d), 3.)*(1.-al), tr = 1.-step(.085, d); e = palier(e, 4.);
  if (FEU){ float x = d*.95+(k-.48)*.55+.1; return vec4(mix(ramp(x), c3*.75, tr)*al+c*ha*ha*.32, al*.99+ha*.04); }
  if (LAVE){ float cr = step(.5, k+(d-.4)*.18); vec3 t = mix(ramp(.42+d*.5+(.5-k)*1.5), c3*(.35+.9*e), cr); t = mix(t, c2, step(d, .13)*(1.-tr)*.8); t = mix(t, c3*.5, tr); return vec4(t*al+c*ha*ha*.4, al*.97+ha*.05); }
  if (NUEE){ vec3 t = mix(c3, c, palier(smoothstep(-.15, .5, e), 2.)); t = mix(t, c2, palier(smoothstep(.45, .95, e), 2.)); t = mix(t, c3*.62, tr); return vec4(t, 1.)*al*.99; }
  if (EAU){ float ec = max(step(d, .2), step(.64, k)); vec3 t = mix(c3, c, cl(.25+e*.9)); t = mix(t, mix(c2, vec3(1.08), .45), ec*.95); t = mix(t, c3*.7, tr); return vec4(t, 1.)*al*.99; }
  if (NOIR){ float bo = palier(smoothstep(.34, 0., d), 3.); vec3 t = mix(c3*.5, c, bo*.95); t = mix(t, c2, step(.67, k)*(.25+bo*.6)); return vec4(t*al+c*ha*ha*.3, al*.97+ha*.2); }
  if (HAKI){ float bo = step(d, .17); vec3 t = mix(vec3(.025, .01, .03), ramp(.85), bo); t = mix(t, c, step(.68, k)*.7); return vec4(t*al+c*ha*.4, al*.97+ha*.1); }
  if (CRISTAL){ float fa = floor(k*9.)/9.; vec3 t = mix(c3, c, cl(.2+e)); t = mix(t, c2, step(.5, fa)*.75); t = mix(t, vec3(1.1), step(d, .2)*.7+step(.66, fa)*.6); t = mix(t, c3*.6, tr); return vec4(t, 1.)*al*.99; }
  float cr = palier(.35+.65*smoothstep(.3, .52, k+d*.35), 3.); al *= cr; return vec4(ramp(.14+d*.62+(k-.48)*1.1)*al+c*ha*ha*.4, al*(m > 4.5 ? .34 : .5)+ha*.04); }
vec4 arc(float d, float e){ float co = smoothstep(e, e*.45, d), ga = smoothstep(e*2.6, e, d), ha = pow(e*1.7/(d+e*1.7), 1.9);
  if (HAKI){ float bo = smoothstep(e*2., e*1.25, d); return vec4(mix(mix(c, c2, .25)*1.15*bo+c*ha*.55, vec3(.02, 0., .025), co), max(bo*.9, co)+ha*.08); }
  if (NOIR) return vec4(mix(c*ga+c*ha*.4, c3*.4, co), max(ga*.7, co)+ha*.1);
  return vec4(vec3(1.15)*co+mix(c, c2, .45)*ga*(1.-co)*.95+c*ha*.6, co*.9+ga*.35+ha*.05); }
`;
  /** La patte du jeu : une grille de pixels, des paliers de couleur et une trame entre deux, comme les decors. Rien ne s'efface en flou. */
  const TRAME = `
float moitie(vec2 a){ a = floor(a); return fract(a.x*.5+a.y*a.y*.75); }
void tramer(vec2 o){ grille = moitie(o*.5)*.25+moitie(o)+.03125; }
void rendre(vec4 o){ float v = max(o.r, max(o.g, o.b)), q = o.a > .86 ? v : palier(v, 6.); if (v > .001) o.rgb *= q/v; o.a = cl(palier(o.a, 5.)); if (max(q, o.a) < .01) discard; gl_FragColor = vec4(min(o.rgb, vec3(1.25)), o.a); }`;
  const FIN = `${TRAME}
void main(){ vec2 o = floor(vU*pix), u = (o+.5)/pix; tramer(o); rendre(fx(u, u*2.-1.)*fondu); }`;
  /** Le programme d'une forme, pret pour la carte graphique. */
  /** Ce qui pose ses pieds par terre deborde un peu sous la ligne du sol, en ovale : vu d'en haut, un cercle n'a pas le bas plat. */
  const finPosee = (pied) => `${TRAME}\nvoid main(){ vec2 o = floor(vU*pix), u = (o+.5)/pix; tramer(o); float y = (u.y-${pied.toFixed(3)})/${(1 - pied).toFixed(3)}, b = min(0., y)*${((1 - pied) / pied).toFixed(3)}; u.y = abs(y); vec2 q = vec2(u.x*2.-1., u.y*2.-1.); rendre(fx(u, q)*fondu*smoothstep(1., .5, b*b+(b < 0. ? q.x*q.x : 0.))); }`;
  /** Une forme qui s'arrete en route ecrit dans une sortie deja remplie : sans ca, Windows se plaint d'une valeur oubliee. */
  const sortir = (texte) => { const i = texte.indexOf('vec4 fx(vec2 u, vec2 q){'); return `${texte.slice(0, i)}${texte.slice(i).replace('vec4 fx(vec2 u, vec2 q){', 'void fx0(vec2 u, vec2 q, out vec4 issue){ issue = vec4(0.);').replace(/return ([^;]+);/g, '{ issue = $1; return; }')}\nvec4 fx(vec2 u, vec2 q){ vec4 issue; fx0(u, q, issue); return issue; }`; };
  const source = (nom) => `${SOCLE}${sortir(FORMES[nom])}${PLANS[nom].pied ? finPosee(PLANS[nom].pied) : FIN}`;

  // --- teintes : [matiere, couleur, coeur, ombre] ----------------------------------------------------------
  const T = (matiere, c, c2, c3) => ({ m: MATIERES.indexOf(matiere), c, c2, c3 });
  const TONS = {
    feu: T('feu', '#ff5a12', '#ffd85a', '#7a1606'), braise: T('feu', '#e02814', '#ff9a3c', '#4a0808'), phenix: T('feu', '#1f9fff', '#ffe27a', '#0b2f8a'), azurin: T('feu', '#2b6bff', '#c6f4ff', '#101a66'), ifrit: T('feu', '#38b6ff', '#fff2b0', '#8a2a10'), rosefeu: T('feu', '#ff3fa0', '#ffd9a0', '#5a0c4a'), vertfeu: T('feu', '#35c84a', '#f2ffa0', '#0b4a24'), violetfeu: T('feu', '#9a3cff', '#ffc4f4', '#2a0a5a'), feunoir: T('feu', '#8a1420', '#ff6a3c', '#0c0408'), soleil: T('feu', '#ff8a1a', '#fff3b0', '#a82a08'),
    lave: T('lave', '#ff4a10', '#ffcf4a', '#2a0f0c'), fonte: T('lave', '#ff7a2a', '#ffe9a0', '#3a2a26'),
    fumee: T('nuee', '#b4bcc4', '#f6f8fa', '#5c6470'), suie: T('nuee', '#4a444c', '#8d8288', '#17141a'), poussiere: T('nuee', '#b0906a', '#ecd9b4', '#5a4230'), sable: T('nuee', '#d9a04a', '#ffe9ac', '#7a4a1c'), neige: T('nuee', '#c6e2f4', '#ffffff', '#6a92b8'), lait: T('nuee', '#f0e2e6', '#ffffff', '#b08a9c'), encre: T('nuee', '#2c2a44', '#6a6490', '#0a0914'), gaz: T('nuee', '#8ac03c', '#e6ff9a', '#2f5a1c'), miasme: T('nuee', '#8a4ac0', '#dca8ff', '#33124e'), bois: T('nuee', '#8a5a34', '#d9a96a', '#3c2414'), coton: T('nuee', '#ffb0d4', '#fff2f8', '#b0608c'), choco: T('nuee', '#6a3a22', '#c98a58', '#2c140a'), miel: T('nuee', '#e8a020', '#fff0a0', '#7a4408'), nuage: T('nuee', '#dfe8f4', '#ffffff', '#8c9cb8'), orage: T('nuee', '#56607c', '#a8b4d4', '#1c2034'), rouille: T('nuee', '#a8481c', '#f0a05a', '#40160a'), ronce: T('nuee', '#3c7a34', '#a8d468', '#12300f'), papier: T('nuee', '#e6dcc0', '#ffffff', '#9a8a64'),
    eau: T('eau', '#2f8fd8', '#bdf0ff', '#0f3f86'), abysse: T('eau', '#1b5a9c', '#7fe0ff', '#08204e'), poison: T('eau', '#8a2fc8', '#eaa0ff', '#320a58'), venin: T('eau', '#5fae22', '#eaff8a', '#1c4a10'), sang: T('eau', '#b0142c', '#ff8a8a', '#3c0410'), sirop: T('eau', '#e86a9c', '#ffe0ee', '#8a2452'), acide: T('eau', '#a8d81c', '#fbffc0', '#3c5c08'), metal: T('eau', '#8c9cb0', '#ffffff', '#38404e'), jus: T('eau', '#ff9a1c', '#fff0a8', '#9a3a08'), colle: T('eau', '#c8d4c0', '#ffffff', '#6c7a64'),
    or: T('lueur', '#ffb41e', '#fff4b8', '#8a4a06'), jaune: T('lueur', '#ffe21e', '#fffde0', '#8a6a06'), blanc: T('lueur', '#c4d4e6', '#ffffff', '#5c6c84'), azur: T('lueur', '#2f8cff', '#d0f0ff', '#0c2c80'), cyan: T('lueur', '#1ed2f4', '#e0fdff', '#084c6c'), rose: T('lueur', '#ff62ac', '#ffe6f2', '#8a1450'), magenta: T('lueur', '#ea2cd2', '#ffd6fa', '#5a0858'), lilas: T('lueur', '#ac7cff', '#f4eaff', '#3c1c80'), nuit: T('lueur', '#6440e0', '#d8ccff', '#180c4c'), indigo: T('lueur', '#3a4cff', '#ccd6ff', '#0c1266'), rubis: T('lueur', '#ff2448', '#ffd4dc', '#660418'), pourpre: T('lueur', '#c42350', '#ffb0b8', '#440418'), jade: T('lueur', '#1cc47c', '#d8ffea', '#06482c'), vert: T('lueur', '#50c83c', '#e8ffc8', '#14500c'), menthe: T('lueur', '#62ecb0', '#f4fffa', '#14684c'), vent: T('lueur', '#7ce4cc', '#f6fffc', '#2a6a68'), acier: T('lueur', '#86a0ba', '#ffffff', '#2c3a50'), argent: T('lueur', '#bccce0', '#ffffff', '#4c5a74'), peche: T('lueur', '#ff8a5c', '#fff0e2', '#8a2c10'), cuivre: T('lueur', '#d0702c', '#ffdcae', '#4e2008'), aube: T('lueur', '#ffc06a', '#ffffff', '#a04c3c'), ciel: T('lueur', '#9ad4ff', '#ffffff', '#3c70a8'),
    foudre: T('foudre', '#4a9cff', '#e2f6ff', '#102a80'), eclair: T('foudre', '#ffd21c', '#fffce0', '#7a5004'), electro: T('foudre', '#4a68ff', '#dce4ff', '#140c6c'), orageux: T('foudre', '#9a5cff', '#f2e4ff', '#28086c'), vertfoudre: T('foudre', '#2fdc7c', '#e6fff0', '#04482a'), rougefoudre: T('foudre', '#ff3a3a', '#ffe0d4', '#5c0410'), rosefoudre: T('foudre', '#ff5cc8', '#ffe8f8', '#5c0848'),
    tenebres: T('noir', '#5a2a9a', '#b48aff', '#07030f'), ombre: T('noir', '#4c3c84', '#a294dc', '#0a0818'), neant: T('noir', '#8a1c3c', '#ff6a7c', '#0a0206'), abime: T('noir', '#1f4a7c', '#7cc4ec', '#02060f'), fiel: T('noir', '#2f6a3c', '#a0e88c', '#030c06'), spectre: T('noir', '#7c8cac', '#eef4ff', '#1c2436'),
    nika: T('foudre', '#ffae2c', '#fffbe6', '#d8346c'),
    sceau: T('lueur', '#c81eff', '#fff6ff', '#3a0660'), demon: T('noir', '#b424f0', '#f6b8ff', '#0b0214'),
    roi: T('haki', '#ff1f3a', '#ffc4b8', '#3c0008'), mauve: T('haki', '#c02cff', '#f4c8ff', '#22003c'), dore: T('haki', '#ffb01c', '#fff2b8', '#3c2000'), emeraude: T('haki', '#1ce47c', '#d4ffe4', '#00341c'), bleui: T('haki', '#2c8cff', '#d4ecff', '#001a44'), brun: T('haki', '#8c94a8', '#ffffff', '#0c0e16'),
    givre: T('cristal', '#5cb4f4', '#e2f8ff', '#1c4c9c'), diamant: T('cristal', '#9cdcec', '#ffffff', '#3c7c9c'), verre: T('cristal', '#a8d4c4', '#ffffff', '#3c6c64'), sucre: T('cristal', '#ff90bc', '#fff0f6', '#a02c64'), roche: T('cristal', '#8c6c4c', '#d8b88c', '#38261a'), pierre: T('cristal', '#8a8e98', '#d8dce4', '#30343e'), os: T('cristal', '#d4c8a4', '#ffffff', '#6c5c3c'), ambre: T('cristal', '#f0a02c', '#fff0b4', '#7c3c08'), amethyste: T('cristal', '#9c5cdc', '#f0dcff', '#34106c'), jadeite: T('cristal', '#3cac78', '#d4ffe4', '#0c4428'), obsidienne: T('cristal', '#3c3450', '#a498cc', '#0a0814'), corail: T('cristal', '#f0685c', '#ffdcd0', '#7c1c24'), fer: T('cristal', '#7c8898', '#f4f8ff', '#20262f'),
  };

  // --- la place de chaque forme ----------------------------------------------------------------------------
  // face : face au joueur, centree. debout : plantee au sol. sol : a plat. long : etiree du depart a l'arrivee. vole : va de l'un a l'autre. rampe : du depart a l'arrivee, plantee au sol. deferle : va de l'un a l'autre, plantee au sol. rase : etiree, a plat.
  // kx, ky : largeur et hauteur, en rayons doubles ; dy : de combien le centre monte, en rayons ; pied : la part de l'image qui deborde sous la ligne du sol.
  const P = (mode, kx = 1, ky = 1, plus = {}) => ({ mode, kx, ky, ...plus });
  const PLANS = {
    impact: P('face', 1.15, 1.15), nova: P('face', 1.2, 1.2), expl: P('face', 1.15, 1.15, { dy: 0.3 }), choc: P('face'), astre: P('face', 1.5, 1.5, { dy: 0.3 }), arcs: P('face', 1.15, 1.15), fils: P('face'), brise: P('face', 1.1, 1.1, { dy: 0.2 }), fumee: P('face', 1.1, 1.1, { dy: 0.25 }), rocs: P('face', 1.1, 1.1, { base: 0.72 }), coupes: P('face'), revers: P('face', 1.1, 0.8), taille: P('face', 1.25, 0.5, { tourne: true }),
    feu: P('debout', 1.15, 1.5), tornade: P('debout', 1.15, 1.6, { pied: 0.07 }), foudre: P('debout', 1.5, 1, { ciel: 620, pied: 0.05 }), aura: P('debout', 1.3, 1.5, { pied: 0.13 }), rubans: P('debout', 1, 1.2, { pied: 0.08 }), lueur: P('debout', 1.1, 1.4, { pied: 0.12 }), cage: P('debout', 1, 0.9), glace: P('debout', 1.25, 1), dome: P('debout', 1, 0.5, { pied: 0.22 }), grav: P('debout', 1, 1.6, { pied: 0.06 }),
    noir: P('debout', 1.15, 0.8, { pied: 0.24 }), geyser: P('debout', 1, 2, { pied: 0.09 }), poing: P('long', 1, 1), jet: P('long', 1, 1.1), laser: P('long', 1, 1.3), tir: P('long', 1, 1), eclairs: P('long', 1, 1.2), sillon: P('rase', 1, 1), crete: P('rampe', 1, 1, { pied: 0.1 }),
    bolide: P('vole', 2.6, 1), lame: P('vole', 0.62, 1), vague: P('deferle', 1.15, 0.85, { pied: 0.08 }),
    poigne: P('debout', 1.5, 1, { ciel: 620, pied: 0.03 }), fouet: P('long', 1, 1.35), rebond: P('debout', 1.5, 1, { ciel: 560, pied: 0.05 }), tambour: P('sol'),
    ferraille: P('debout', 2, 1, { ciel: 430, pied: 0.05 }), hydre: P('rampe', 1, 1.7, { pied: 0.04 }), griffes: P('face', 1.25, 1.25), songe: P('debout', 1.25, 0.85, { pied: 0.12 }), ronces: P('face', 1.5, 1.5, { dy: 0.1 }),
    fissure: P('sol'), onde: P('sol'), trace: P('sol'), pentacle: P('sol'),
    braises: P('face'), petales: P('face'), plumes: P('face'), cristaux: P('face'), gouttes: P('face'), bulles: P('face'), pieces: P('face'), feuilles: P('face'),
  };
  const NOMS = Object.keys(FORMES), RASE = new Set(['sol', 'rase']), PLANTE = new Set(['sol', 'rase', 'debout', 'rampe', 'deferle']), ROUTE = new Set(['long', 'vole', 'rampe', 'deferle', 'rase']);
  /** A plat par terre : se dessine sous les personnages. */
  const auSol = (nom) => RASE.has(PLANS[nom].mode);
  /** Ses pieds sont au sol, et non a hauteur de corps. */
  const plante = (nom) => PLANTE.has(PLANS[nom].mode);
  const enRoute = (nom) => ROUTE.has(PLANS[nom].mode);

  /** Le cadre d'un effet, en pixels de la scene : centre (x, y), sol, largeur l, hauteur h, angle (trigonometrique), miroir (-1 ou 1), et le rapport asp largeur / hauteur. f : voir GESTES.composer. */
  function cadrer(f) {
    const { mode, kx, ky, dy = 0, base, tourne, ciel, pied = 0 } = PLANS[f.fx], d = f.r * 2, dx = f.x2 - f.x, haut = f.y2 - f.y, long = Math.hypot(dx, haut), entre = (a, b) => a + (b - a) * f.p, sol = f.sol, fin = (o) => ({ angle: 0, miroir: 1, sol, ...o, asp: o.l / o.h });
    if (mode === 'face') { const y = base ? sol - f.r * ky * base : f.y - f.r * dy; return fin({ x: f.x, y, l: d * kx, h: d * ky, angle: tourne ? -f.angle * f.sens : 0, miroir: f.sens }); }
    if (mode === 'debout') { const h = ciel ? Math.max(ciel * Math.min(1, f.r / 110 + 0.35), d) : f.h || d * ky; const entier = h / (1 - pied); return fin({ x: f.x, y: sol + entier * (pied - 0.5), l: d * kx, h: entier, miroir: f.sens }); }
    if (mode === 'sol') return fin({ x: f.x, y: sol, l: d, h: d });
    const sens = dx < 0 ? -1 : 1, pente = Math.atan2(-haut, Math.abs(dx)) * sens; // l'image regarde a droite ; vers la gauche, on la retourne
    if (mode === 'long' || mode === 'rase') { const l = Math.max(long, d * 1.1); return fin({ x: (f.x + f.x2) / 2, y: (f.y + f.y2) / 2, sol: (f.sol + f.sol2) / 2, l, h: d * ky, angle: long > 2 ? pente : -f.angle * f.sens, miroir: long > 2 ? sens : f.sens }); }
    if (mode === 'rampe') { const h = d * ky / (1 - pied); return fin({ x: (f.x + f.x2) / 2, y: (sol + f.sol2) / 2 + h * (pied - 0.5), sol: (sol + f.sol2) / 2, l: Math.max(long, d), h, miroir: sens }); }
    if (mode === 'deferle') { const h = d * ky / (1 - pied), bas = entre(sol, f.sol2); return fin({ x: entre(f.x, f.x2), y: bas + h * (pied - 0.5), sol: bas, l: d * kx, h, miroir: sens }); }
    return fin({ x: entre(f.x, f.x2), y: entre(f.y, f.y2), sol: entre(sol, f.sol2), l: d * kx, h: d * ky, angle: pente + (f.angle || 0) * 0.3, miroir: sens });
  }
  const melanger = (h, vers, k) => `#${[1, 3, 5].map((i) => { const a = parseInt(h.slice(i, i + 2), 16), b = parseInt(vers.slice(i, i + 2), 16); return Math.round(a + (b - a) * k).toString(16).padStart(2, '0'); }).join('')}`;
  /** Une teinte tiree d'une seule couleur, celle d'un personnage par exemple. */
  const teinter = (c, matiere = 'lueur') => ({ m: MATIERES.indexOf(matiere), c, c2: melanger(c, '#ffffff', 0.78), c3: melanger(c, '#08040c', 0.72) });
  /** Un effet lance a la main, sans phrase : on lui donne ce qui manque. ton : une des TONS, sinon sa couleur fait la teinte. */
  function completer(fx, { ton, couleur = '#ffffff', ...f }) {
    const { m, c, c2, c3 } = ton ? TONS[ton] : teinter(couleur); return { fx, m, couleur: c, couleur2: c2, couleur3: c3, graine: 7, angle: 0, h: 0, sens: 1, x2: f.x, y2: f.y, sol2: f.sol, ...f };
  }
  /** L'horloge d'un effet, en secondes : la sienne, ou celle de la scene pour ce qui tourne en boucle. */
  const horloge = (f, t) => (f.boucle ? t : f.p * f.duree / 1000);

  return { FORMES, NOMS, MATIERES, TONS, PLANS, source, teinter, completer, auSol, plante, enRoute, cadrer, horloge };
})({ ...(typeof VFX_ENERGIES !== 'undefined' ? VFX_ENERGIES : require('./vfx_energies.js')), ...(typeof VFX_CORPS !== 'undefined' ? VFX_CORPS : require('./vfx_corps.js')), ...(typeof VFX_ARMES !== 'undefined' ? VFX_ARMES : require('./vfx_armes.js')) });
if (typeof module !== 'undefined') module.exports = VFX;
