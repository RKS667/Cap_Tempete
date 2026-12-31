// Plans des iles a parcourir : lecture, deplacements, rondes, et generateur pour les iles de la campagne. Fonctions pures.
// Plan : ~ mer, . sol, , sol et brins d'herbe, " pre, ; pre fleuri, : chemin, _ dalle, = ponton, # falaise, ^ falaise haute, T grand decor, m decor moyen,
// % mur bati (le decor pose dessus vient de js/cachettes.js), / escalier qui monte vers le nord, < vers l'ouest, > vers l'est. Les iles generees font 30 x 18 ; celles ecrites a la main ont la taille qu'on veut.
// Une ile ecrite a la main ajoute : relief (un chiffre par case, en marches), legende (lettre : objet ou meuble), batiments et passages.
// Elle peut aussi donner ses objets et ses meubles par leur place : choses et meubles, [{ x, y, ... }]. * : glace ou sel poli, ou l'on glisse.
var PLANS = (function (R) {
  'use strict';

  const LARGE = 30, HAUT = 18, DURS = '~#^Tm%', PAS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const GENRES = { D: 'bateau', P: 'phare', B: 'pavillon', H: 'huile', F: 'feu', C: 'coffre', X: 'cachette', J: 'carnet', G: 'gardien', a: 'bande', b: 'bande', c: 'bande', 1: 'rencontre', 2: 'rencontre', R: 'obstacle', V: 'obstacle', S: 'obstacle' };
  const STYLES = { R: 'poigne', V: 'lame', S: 'ruse' };
  const cle = (x, y) => x + ',' + y;

  // --- lecture ------------------------------------------------------------------
  const lues = new WeakMap(), TRAVERSABLES = ['cachette', 'bande', 'passage', 'repere'];
  /** Objet de la lettre c : celui de la legende, sinon le sens habituel de la lettre. null pour du decor. */
  function nommer(c, n, legende, rencontres) {
    if (legende[c]) return { lettre: c, ...legende[c], cle: n > 1 ? legende[c].cle + n : legende[c].cle }; if (!GENRES[c]) return null;
    const o = { cle: c + n, lettre: c, genre: GENRES[c] }; return STYLES[c] ? { ...o, style: STYLES[c] } : rencontres[c] ? { ...o, role: rencontres[c] } : o;
  }
  /** La porte d'un batiment. entree : le chemin qui passe sous un porche (js/iles/cadastre.js). */
  const porteDe = (b) => (b.entree ? { lettre: 'porte', ...b.entree } : { lettre: 'porte', genre: 'porte', cle: 'porte_' + b.cle, x: b.x + b.porte, y: b.y + b.p - 1, vers: b.vers || null, ...(b.serrure ? { serrure: b.serrure } : {}), ...(b.ferme ? { ferme: b.ferme, ...(b.vers ? {} : { invite: 'Frapper' }) } : {}) });
  const casesDe = ({ x, y, l = 1, h = 1 }) => Array.from({ length: l * h }, (_, i) => ({ x: x + i % l, y: y + Math.floor(i / l) }));
  const grand = (o) => (o.l || 1) > 1 || (o.p || 1) > 1;
  /** Premiere case a pied sec a cote du bateau, s'il y en a un. */
  function departDe(plan, objets) { const b = objets.find((o) => o.genre === 'bateau'); if (!b) return null; const [dx, dy] = PAS.find(([px, py]) => '.,_=":;*'.includes((plan[b.y + py] || '')[b.x + px] || '~')); return { x: b.x + dx, y: b.y + dy }; }
  /** { plan, l, h, relief, objets: [{ cle, genre, x, y, lettre, style?, role? }], meubles, batiments, pleins, depart } d'une ile { plan, rencontres, relief, legende, batiments, passages }. */
  function lire(ile) {
    if (lues.has(ile)) return lues.get(ile);
    const { plan, rencontres = {}, legende = {}, relief = null, batiments = [], passages = [], accueil = null, choses = [] } = ile, compte = {}, objets = [], meubles = [...(ile.meubles || [])];
    plan.forEach((ligne, y) => [...ligne].forEach((c, x) => {
      if (legende[c] && legende[c].meuble) { meubles.push({ ...legende[c], x, y }); return; } if (!legende[c] && !GENRES[c]) return;
      compte[c] = (compte[c] || 0) + 1; objets.push({ ...nommer(c, compte[c], legende, rencontres), x, y });
    }));
    objets.push(...choses); passages.forEach((q) => casesDe(q).forEach((c, i) => objets.push({ lettre: 'passage', genre: 'passage', cle: q.cle + (i ? i + 1 : ''), ...c, vers: q.vers, sens: q.sens || null, ...(q.chemin ? { chemin: q.chemin } : {}), ...(q.si ? { si: q.si } : {}), ...(q.note ? { note: q.note } : {}) }))); batiments.filter((b) => b.porte !== undefined && !b.muette).forEach((b) => objets.push(porteDe(b)));
    // seuil : la colonne d'un portail par ou l'on passe.
    const pleins = new Set([...meubles.filter((m) => !m.plat && !m.creux).flatMap((m) => casesDe({ ...m, l: m.l, h: m.p }).filter((c) => m.seuil === undefined || c.x !== m.x + m.seuil)), ...choses.filter((o) => grand(o) && !o.plat).flatMap((o) => casesDe({ ...o, h: o.p })), ...batiments.flatMap((b) => casesDe({ x: b.x, y: b.y, l: b.l, h: b.p }))].map((c) => cle(c.x, c.y)));
    const depart = departDe(plan, objets); if (accueil) objets.push({ lettre: 'repere', genre: 'repere', cle: accueil, ...depart }); // la scene qui se joue toute seule en arrivant
    const lue = { plan, l: plan[0].length, h: plan.length, relief, objets, meubles, batiments, pleins, depart, origine: { plan, horizon: (ile.heure && ile.heure.horizon) || null, port: objets.some((o) => o.genre === 'bateau'), pris: new Set([...objets, ...meubles, ...batiments].flatMap((o) => casesDe({ ...o, h: o.p })).map((c) => cle(c.x, c.y))) } }; // origine : le lieu tel qu'ecrit, meme quand on y degage une arene ; js/rives.js en tire la rive d'en face
    lues.set(ile, lue); return lue;
  }

  /** Donne d'avance la lecture d'un lieu : celle d'une place degagee pour un combat, par exemple. */
  const retenir = (ile, lue) => { lues.set(ile, lue); };

  /** Vrai si l'on peut marcher en (x, y). actif(o) : l'objet est-il encore la ? */
  function libre({ plan, objets, pleins }, actif, x, y) {
    const c = (plan[y] || '')[x], o = objets.find((q) => q.x === x && q.y === y); if (o && o.pont && actif(o)) return true; if (!c || DURS.includes(c) || pleins.has(cle(x, y))) return false;
    return !o || !actif(o) || TRAVERSABLES.includes(o.genre) || Boolean(o.plat);
  }

  // --- relief ---------------------------------------------------------------------
  const PENTES = { '/': [0, -1], '<': [-1, 0], '>': [1, 0] }; // vers ou l'escalier monte
  const marcheDe = ({ relief }, x, y) => (relief ? Number((relief[y] || '')[x] || 0) : 0);
  /** Hauteur du bord de la case (x, y) du cote (dx, dy), en marches. null : le flanc d'un escalier, on n'y passe pas. */
  function bordDe(lue, x, y, dx, dy) { const r = marcheDe(lue, x, y), q = PENTES[(lue.plan[y] || '')[x]]; if (!q) return r; const s = q[0] * dx + q[1] * dy; return s ? r + (s > 0 ? 1 : 0) : null; }
  /** Vrai si l'on passe de la case a a sa voisine b : elle est libre, et de plain-pied ou par un escalier. Deux escaliers cote a cote communiquent. */
  function passe(lue, actif, a, b) {
    if (!libre(lue, actif, b.x, b.y)) return false; if (!lue.relief) return true; const dx = b.x - a.x, dy = b.y - a.y, ha = bordDe(lue, a.x, a.y, dx, dy), hb = bordDe(lue, b.x, b.y, -dx, -dy);
    return ha === null || hb === null ? ha === hb && marcheDe(lue, a.x, a.y) === marcheDe(lue, b.x, b.y) : ha === hb;
  }
  /** Hauteur du sol sous un point quelconque, en marches. */
  function hauteurEn(lue, x, y) { const cx = Math.round(x), cy = Math.round(y), r = marcheDe(lue, cx, cy), q = PENTES[(lue.plan[cy] || '')[cx]]; return q ? r + 0.5 + (x - cx) * q[0] + (y - cy) * q[1] : r; }

  /** Plus court chemin, sans la case de depart. S'arrete a cote d'une case pleine. null si c'est impossible. va(a, b) : peut-on passer d'une case a sa voisine ? */
  function chemin(estLibre, de, vers, va = (a, b) => estLibre(b.x, b.y)) {
    const but = estLibre(vers.x, vers.y) ? (x, y) => x === vers.x && y === vers.y : (x, y) => Math.abs(x - vers.x) + Math.abs(y - vers.y) === 1;
    const venu = new Map([[cle(de.x, de.y), null]]), file = [de];
    while (file.length) {
      const c = file.shift(); if (but(c.x, c.y)) { const l = []; for (let p = c; venu.get(cle(p.x, p.y)); p = venu.get(cle(p.x, p.y))) l.unshift(p); return l; }
      PAS.forEach(([dx, dy]) => { const n = { x: c.x + dx, y: c.y + dy }, k = cle(n.x, n.y); if (!venu.has(k) && va(c, n)) { venu.set(k, c); file.push(n); } });
    }
    return null;
  }
  /** Case d'ou l'on touche un objet qui ne s'approche que d'un cote : devant une porte, de l'autre cote d'un comptoir. null : de n'importe quel cote. */
  const accesDe = (o) => (o.acces ? { x: o.x + o.acces.dx, y: o.y + o.acces.dy } : o.genre === 'porte' ? { x: o.x, y: o.y + 1 } : null);
  /** Case devant un objet large : on s'arrete en face, pas dans son mur. */
  const faceDe = (o) => (grand(o) ? { x: o.x + Math.floor((o.l || 1) / 2), y: o.y + (o.p || 1) } : null);
  const GLACE = '*';
  /** Chemin vers une case ou un objet, en tenant compte du relief. Parti de la terre, il contourne la glace tant que c'est possible : dessus, on glisse. */
  function cheminVers(lue, actif, de, vers) {
    const estLibre = (x, y) => libre(lue, actif, x, y), va = (a, b) => passe(lue, actif, a, b), acces = vers.genre ? accesDe(vers) || faceDe(vers) : null; if (acces && !estLibre(acces.x, acces.y)) return null;
    const but = acces || vers, sec = (a, b) => va(a, b) && lue.plan[b.y][b.x] !== GLACE, eviter = lue.plan[de.y][de.x] !== GLACE && lue.plan.some((l) => l.includes(GLACE)); return (eviter && chemin(estLibre, de, but, sec)) || chemin(estLibre, de, but, va);
  }

  // --- rondes ---------------------------------------------------------------------
  const RONDE = 2, PAS_RONDE = 900, HALTE = 1100;
  /** Place d'une bande a l'instant ms : aller et retour sur sa ligne, avec une halte a chaque bout. */
  function ronde({ plan, objets, pleins }, o, ms) {
    const ok = (x) => '.,_":;*'.includes(plan[o.y][x] || '~') && !objets.some((q) => q !== o && q.x === x && q.y === o.y) && !(pleins && pleins.has(cle(x, o.y))); let g = o.x, d = o.x;
    while (g > o.x - RONDE && ok(g - 1)) g -= 1; while (d < o.x + RONDE && ok(d + 1)) d += 1;
    const trajet = (d - g) * PAS_RONDE; if (!trajet) return { x: o.x, sens: -1 }; const p = ms % (2 * (trajet + HALTE)), aller = p < trajet + HALTE, q = Math.min(1, (aller ? p : p - trajet - HALTE) / trajet);
    return { x: aller ? g + (d - g) * q : d - (d - g) * q, sens: aller ? 1 : -1 };
  }
  /** Vrai si la bande tourne le dos a pos. */
  const surprise = ({ x, sens }, pos) => (pos.x - x) * sens < -0.4;

  // --- generateur -------------------------------------------------------------------
  function creerDes(graine) {
    let g = graine; const des = () => { const t = R.tirage(g); g = t.graine; return t.valeur; };
    return { des, entre: (a, b) => a + Math.floor(des() * (b - a + 1)), parmi: (l) => l[Math.floor(des() * l.length)] };
  }
  const interieur = (x, y) => x > 0 && y > 0 && x < LARGE - 1 && y < HAUT - 2;

  /** Silhouette : une a trois masses aux bords irreguliers. */
  function dessinerTerre({ des, entre }, forme) {
    const g = Array.from({ length: HAUT }, () => Array(LARGE).fill('~')), phases = [des() * 6, des() * 6, des() * 6];
    const masses = { ronde: [[15, 8, 12, 6.8]], longue: [[9, 9, 8, 5.4], [19, 7, 9, 5.6]], croissant: [[15, 8, 13, 7]], jumelle: [[8.5, 9, 7.5, 5.8], [21.5, 7, 7.5, 5.8]] }[forme];
    const baie = forme === 'croissant' ? [entre(11, 18), 13.5, 5.2, 4.4] : null, bord = (a) => 1 + Math.sin(a * 3 + phases[0]) * 0.07 + Math.sin(a * 5 + phases[1]) * 0.06 + Math.sin(a * 9 + phases[2]) * 0.03;
    const dans = (x, y, [cx, cy, rx, ry]) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return Math.hypot(dx, dy) < bord(Math.atan2(dy, dx)); };
    for (let y = 0; y < HAUT; y++) for (let x = 0; x < LARGE; x++) if (interieur(x, y) && masses.some((m) => dans(x, y, m)) && !(baie && dans(x, y, baie))) g[y][x] = '.';
    return g;
  }

  /** Trace un sentier de a vers b ; il enjambe la mer sur un ponton. */
  function tracer(g, { des }, a, b) {
    let { x, y } = a; const poser = () => { if (g[y][x] === '~') g[y][x] = '='; else if (g[y][x] === '.') g[y][x] = '_'; }; poser();
    while (x !== b.x || y !== b.y) { const dx = b.x - x, dy = b.y - y; if (dx && (!dy || des() < Math.abs(dx) / (Math.abs(dx) + Math.abs(dy)))) x += Math.sign(dx); else y += Math.sign(dy); poser(); }
  }

  const PAS8 = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
  const autourLibre = (g, x, y, permis = '.,_') => PAS8.every(([dx, dy]) => permis.includes((g[y + dy] || '')[x + dx] || '~'));
  const cases = (g, bon) => g.flatMap((l, y) => l.map((c, x) => ({ x, y, c }))).filter(bon);
  const loin = (a, l, d) => l.every((b) => Math.hypot(a.x - b.x, a.y - b.y) >= d);

  /** Une cour fermee par la falaise, avec une seule entree barree : R, V ou S. Un coffre dedans, parfois la croix. */
  function batirCour(g, de, lettre, croix) {
    for (let essai = 0; essai < 260; essai++) {
      const l = de.entre(4, 5), h = 4, x0 = de.entre(2, LARGE - l - 3), y0 = de.entre(1, HAUT - h - 5), ok = [];
      for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + l; x++) ok.push(g[y][x] === '.' || (g[y][x] === '~' && y < y0));
      if (!ok.every(Boolean)) continue;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) g[y][x] = y === y0 || x === x0 || y === y0 + h - 1 || x === x0 + l - 1 ? (y === y0 ? '^' : '#') : '.';
      const porte = x0 + de.entre(1, l - 2); g[y0 + h - 1][porte] = lettre; g[y0 + 1][x0 + (porte === x0 + 1 ? l - 2 : 1)] = 'C'; if (croix) g[y0 + 2][x0 + (porte === x0 + 1 ? l - 2 : 1)] = 'X'; return true;
    }
    return false;
  }

  /** Bosses de falaise loin du sentier, pour donner du relief. */
  function elever(g, de, n) {
    for (let k = 0, essai = 0; k < n && essai < 160; essai++) {
      const l = de.entre(2, 5), h = de.entre(2, 3), x0 = de.entre(2, LARGE - 8), y0 = de.entre(1, 9), zone = []; let bon = true;
      for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + l; x++) if (!'.~'.includes(g[y][x])) bon = false;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) if (g[y][x] === '.') zone.push([x, y]); if (!bon || zone.length < 4) continue;
      zone.forEach(([x, y]) => { g[y][x] = y < y0 + h - 1 ? '^' : '#'; }); k += 1;
    }
  }

  /** Cases que l'on atteint depuis le bateau. ouverts : les obstacles ne barrent plus. */
  function atteintes(g, depart, ouverts) {
    const vues = new Set([cle(depart.x, depart.y)]), file = [depart], barre = ouverts ? DURS : DURS + 'RVS';
    while (file.length) { const c = file.pop(); PAS.forEach(([dx, dy]) => { const x = c.x + dx, y = c.y + dy, k = cle(x, y), v = (g[y] || '')[x]; if (!v || vues.has(k) || v === 'D' || barre.includes(v)) return; vues.add(k); if (!'BGFCJ1'.includes(v)) file.push({ x, y }); }); }
    return vues;
  }
  /** Vrai si tous les objets se touchent depuis le bateau, et si ceux hors des cours se touchent sans rien ouvrir. */
  function praticable(g, depart, dehors) {
    const tout = atteintes(g, depart, true), avant = atteintes(g, depart, false), touche = (v, x, y) => v.has(cle(x, y));
    return cases(g, ({ c }) => GENRES[c] && c !== 'D').every(({ x, y }) => touche(tout, x, y)) && dehors.every(({ x, y }) => touche(avant, x, y));
  }

  const FORMES = ['ronde', 'croissant', 'longue', 'jumelle'];
  /** Un essai de plan. options : { bandes, cours: ['R', 'S'], rencontre, forme }. Renvoie des lignes, ou null si l'ile est ratee. */
  function essayer(graine, { bandes = 2, cours = ['R'], rencontre = false, forme }) {
    const de = creerDes(graine), { entre, parmi, des } = de, g = dessinerTerre(de, forme), bas = Array.from({ length: 12 }, (_, i) => 9 + i).map((x) => ({ x, y: g.findLastIndex((l) => l[x] === '.') })).filter((c) => c.y > 8 && c.y < HAUT - 2);
    if (!bas.length) return null; const quai = parmi(bas), haut = cases(g, ({ x, y, c }) => c === '.' && y >= 3 && y <= 6 && Math.abs(x - quai.x) > 5 && autourLibre(g, x, y, '.')); if (!haut.length) return null;
    const but = parmi(haut), drapeau = { x: but.x, y: but.y - 1 }, detour = parmi(cases(g, ({ x, y, c }) => c === '.' && y > 6 && y < 13 && Math.abs(x - quai.x) > 3)); if (!detour) return null;
    g[quai.y + 1][quai.x] = '='; g[quai.y + 2 < HAUT ? quai.y + 2 : quai.y + 1][quai.x] = 'D'; tracer(g, de, quai, detour); tracer(g, de, detour, { x: but.x, y: but.y + 1 }); g[but.y][but.x] = 'G'; g[drapeau.y][drapeau.x] = 'B';
    for (let i = 0; i < cours.length; i++) if (!batirCour(g, de, cours[i], i === 0)) return null;
    elever(g, de, entre(2, 4)); const poses = [quai, but], dehors = [{ ...but }, { ...drapeau }];
    const placer = (lettre, ecart, bon) => { const l = cases(g, (c) => bon(c) && loin(c, poses, ecart)); if (!l.length) return false; const c = parmi(l); g[c.y][c.x] = lettre; poses.push(c); dehors.push(c); return true; };
    const ligne = ({ x, y, c }) => '._'.includes(c) && [-2, -1, 1, 2].filter((d) => '._'.includes(g[y][x + d] || '~')).length >= 3, seul = ({ x, y, c }) => c === '.' && autourLibre(g, x, y);
    for (let i = 0; i < bandes; i++) if (!placer('abc'[i], 4.5, ligne)) return null;
    if (!placer('F', 3.5, seul) || !placer('C', 4, seul) || !placer('J', 3.5, seul)) return null; if (rencontre && !placer('1', 3.5, seul)) return null;
    planter(g, de, quai, dehors); return praticable(g, quai, dehors) ? g.map((l) => l.join('')) : null;
    /** Arbres, rochers et herbes ; un decor qui couperait un passage est retire. */
    function planter() {
      cases(g, ({ x, y, c }) => c === '.' && !PAS.some(([dx, dy]) => 'GBFCJ1RVS'.includes((g[y + dy] || '')[x + dx] || '~'))).forEach(({ x, y }) => {
        const t = des(); if (t > 0.34) return; if (t > 0.13) { g[y][x] = ','; return; } g[y][x] = t < 0.075 ? 'T' : 'm'; if (!praticable(g, quai, dehors)) g[y][x] = '.';
      });
    }
  }

  /** Plan d'une ile, toujours le meme pour la meme graine. */
  function generer(graine, options = {}) {
    for (let k = 0; k < 400; k++) { const plan = essayer(graine * 7919 + k * 104729, { ...options, forme: options.forme || FORMES[(graine + k) % FORMES.length] }); if (plan) return plan; }
    throw new Error('Aucun plan possible pour l\'ile ' + graine);
  }

  return { LARGE, HAUT, lire, retenir, libre, passe, hauteurEn, chemin, cheminVers, accesDe, ronde, surprise, generer };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = PLANS;
