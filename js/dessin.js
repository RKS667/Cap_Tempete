// Dessine le plan d'une ile en quelques traits : masses de terre, sentiers, terrasses, bois. Fonctions pures : les memes traits donnent toujours le meme plan.
// ile : { taille: [largeur, hauteur], graine, traits: [[genre, ...nombres]], poses: { lettre: [x, y] ou [[x, y], ...] } }. Les signes du plan sont ceux de js/plans.js.
var DESSIN = (function (R) {
  'use strict';

  const PAS = [[1, 0], [-1, 0], [0, 1], [0, -1]], AUTOUR = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
  const OBJETS = { // les objets communs a toutes les iles ; les cles sont celles des iles d'avant, pour que les anciennes parties gardent leurs trouvailles
    D: { genre: 'bateau' }, B: { genre: 'pavillon' }, F: { genre: 'feu' }, C: { genre: 'coffre' }, X: { genre: 'cachette' }, J: { genre: 'carnet' }, G: { genre: 'gardien' }, a: { genre: 'bande' }, b: { genre: 'bande' }, c: { genre: 'bande' }, 1: { genre: 'rencontre' },
    R: { genre: 'obstacle', type: 'rocher' }, V: { genre: 'obstacle', type: 'ronces' }, S: { genre: 'obstacle', type: 'grille' }, U: { genre: 'obstacle', type: 'gouffre' }, M: { genre: 'obstacle', type: 'mur' },
  };
  const places = (p) => (p.length === 0 || Array.isArray(p[0]) ? p : [p]);

  function hasard(graine) { let g = graine; return () => { const t = R.tirage(g); g = t.graine; return t.valeur; }; }
  /** Test d'appartenance a une masse aux bords irreguliers. rude : 0 pour une ellipse parfaite. */
  function masse(cx, cy, rx, ry, des, rude = 1) {
    const f = [des() * 6.3, des() * 6.3, des() * 6.3], bord = (a) => 1 + (Math.sin(a * 3 + f[0]) * 0.07 + Math.sin(a * 5 + f[1]) * 0.06 + Math.sin(a * 9 + f[2]) * 0.035) * rude;
    return (x, y) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return Math.hypot(dx, dy) < bord(Math.atan2(dy, dx)); };
  }

  /** Test d'appartenance a un polygone, donne par ses sommets x0, y0, x1, y1... */
  function polygone(points) {
    const s = Array.from({ length: points.length / 2 }, (_, i) => [points[2 * i], points[2 * i + 1]]);
    return (x, y) => s.reduce((dans, [ax, ay], i) => { const [bx, by] = s[(i + 1) % s.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !dans : dans; }, false);
  }

  // --- traits ------------------------------------------------------------------------
  // Chacun recoit la feuille { g, r, l, h, des, garde } et ses nombres. g : signes ; r : relief ; garde(x, y) : place a laisser degagee ; vue : cases ou un arbre cacherait un objet ou une entree.
  const DEGAGE = 2; // rangees laissees nues devant l'entree d'un enclos
  const partout = (F, f) => { for (let y = 1; y < F.h - 1; y++) for (let x = 1; x < F.l - 1; x++) f(x, y); };
  const rectangle = (F, x0, y0, l, h, f) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) if (x > 0 && y > 0 && x < F.l - 1 && y < F.h - 1) f(x, y); };
  const repeindre = (sur, c) => (F, cx, cy, rx, ry, rude) => { const dans = masse(cx, cy, rx, ry, F.des, rude); partout(F, (x, y) => { if (sur.includes(F.g[y][x]) && dans(x, y)) F.g[y][x] = c; }); };
  const semer = (c) => (F, cx, cy, rx, ry, part = 0.2) => {
    const dans = masse(cx, cy, rx, ry, F.des); partout(F, (x, y) => { const tire = F.des() < part; if (tire && '.",'.includes(F.g[y][x]) && dans(x, y) && !F.garde(x, y) && !F.vue.has(`${x},${y}`) && AUTOUR.every(([i, j]) => !'Tm:_=/<>*'.includes(F.g[y + j][x + i]) || F.g[y + j][x + i] === '_') && PAS.every(([i, j]) => F.g[y + j][x + i] !== '~')) F.g[y][x] = c; });
  };
  const MARCHES = { '/': (x, y, i) => [x + i, y], '<': (x, y, i) => [x, y + i], '>': (x, y, i) => [x, y + i] };
  const TRAITS = {
    clairiere: repeindre('^', '.'),
    terre: repeindre('~', '.'), pre: repeindre('.', '"'), fleurs: repeindre('."', ';'), brins: repeindre('.', ','), mont: repeindre('.",;', '^'),
    eau(F, cx, cy, rx, ry, rude) { const dans = masse(cx, cy, rx, ry, F.des, rude); partout(F, (x, y) => { if (dans(x, y)) { F.g[y][x] = '~'; F.r[y][x] = 0; F.creuse.add(`${x},${y}`); } }); },
    boite(F, x, y, l, h, c = '.') { rectangle(F, x, y, l, h, (i, j) => { F.g[j][i] = c; if (c === '~') { F.r[j][i] = 0; F.creuse.add(`${i},${j}`); } }); },
    quai(F, x, y, l, h) { rectangle(F, x, y, l, h, (i, j) => { F.g[j][i] = '_'; }); },
    glace(F, x, y, l, h) { rectangle(F, x, y, l, h, (i, j) => { if (F.g[j][i] !== '~') F.g[j][i] = '*'; }); },
    haut(F, n, cx, cy, rx, ry, rude) { const dans = masse(cx, cy, rx, ry, F.des, rude); partout(F, (x, y) => { if (F.g[y][x] !== '~' && dans(x, y)) F.r[y][x] = n; }); },
    palier(F, n, x, y, l, h) { rectangle(F, x, y, l, h, (i, j) => { if (F.g[j][i] !== '~') F.r[j][i] = n; }); },
    /** Forme a angles : la case (x, y) en fait partie si son centre est dedans. Les points se suivent, en cases. */
    forme(F, c, ...points) { const dans = polygone(points); partout(F, (x, y) => { if (!dans(x, y)) return; F.g[y][x] = c; if (c === '~') { F.r[y][x] = 0; F.creuse.add(`${x},${y}`); } }); },
    etage(F, n, ...points) { const dans = polygone(points); partout(F, (x, y) => { if (F.g[y][x] !== '~' && dans(x, y)) F.r[y][x] = n; }); },
    /** Escalier vers le nord, l'ouest ou l'est. La case garde sa hauteur, celle du bas. */
    marches(F, sens, x, y, l = 1) { for (let i = 0; i < l; i++) { const [a, b] = MARCHES[sens](x, y, i); F.g[b][a] = sens; } },
    /** Ligne brisee ; elle enjambe la mer sur un ponton. */
    sentier(F, ...points) {
      const poser = (x, y) => { const c = F.g[y][x]; if (c === '~') F.g[y][x] = '='; else if ('.",;'.includes(c)) F.g[y][x] = ':'; }; let [x, y] = points; poser(x, y);
      for (let i = 2; i < points.length; i += 2) { const [u, v] = [points[i], points[i + 1]], n = Math.abs(u - x) + Math.abs(v - y), part = Math.abs(u - x) / (n || 1); let dette = 0; while (x !== u || y !== v) { dette += part; if ((dette >= 0.5 && x !== u) || y === v) { x += Math.sign(u - x); dette -= 1; } else y += Math.sign(v - y); poser(x, y); } }
    },
    /** Cour fermee par des murs batis (js/cachettes.js), avec une seule ouverture, au sud, a la colonne px. Tout est de plain-pied avec l'entree. Rien ne pousse devant : l'entree et le coffre restent en vue. */
    enclos(F, x, y, l, h, px) { const niveau = F.r[y + h - 1][px]; rectangle(F, x, y, l, h, (i, j) => { const bord = i === x || j === y || i === x + l - 1 || j === y + h - 1; F.g[j][i] = !bord || (i === px && j === y + h - 1) ? '.' : '%'; F.r[j][i] = niveau; }); rectangle(F, x - 1, y + h, l + 2, DEGAGE, (i, j) => { F.vue.add(`${i},${j}`); }); },
    bois: semer('T'), rocaille: semer('m'),
  };

  const CHENAL = 2; // un bras de mer plus etroit que ca se refermerait a l'ecran : on le comble
  /** Derniere main sur la cote : plus de chenal etroit (sauf ceux que l'on a creuses expres), et du sable partout au bord de l'eau. */
  function adoucir(F) {
    const signe = (x, y) => (F.g[y] || [])[x] || '~', terre = (x, y) => !'~='.includes(signe(x, y)), entre = (x, y, dx, dy) => { let n = 1; for (const s of [-1, 1]) { let k = 1; while (k <= CHENAL && !terre(x + dx * s * k, y + dy * s * k)) k += 1; if (k > CHENAL) return false; n += k - 1; } return n <= CHENAL; };
    const touche = (x, y, c) => AUTOUR.some(([i, j]) => signe(x + i, y + j) === c), combler = []; partout(F, (x, y) => { if (signe(x, y) === '~' && !F.creuse.has(`${x},${y}`) && !F.garde(x, y) && !touche(x, y, '=') && (entre(x, y, 1, 0) || entre(x, y, 0, 1))) combler.push([x, y]); }); combler.forEach(([x, y]) => { F.g[y][x] = '.'; });
    partout(F, (x, y) => { if (signe(x, y) === '~' && !F.creuse.has(`${x},${y}`) && !F.pris(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => signe(x + i, y + j) !== '~')) F.g[y][x] = '.'; }); // une flaque d'une case, oubliee entre deux terres
    const sabler = []; partout(F, (x, y) => { if ('",;:Tm'.includes(signe(x, y)) && !F.r[y][x] && touche(x, y, '~') && !touche(x, y, '=')) sabler.push([x, y]); }); sabler.forEach(([x, y]) => { F.g[y][x] = '.'; });
  }
  /** Une ville continue au-dela du plan : le bord prend le sol et la hauteur de la case d'a cote. */
  function deborder(F) { const copier = (x, y, u, v) => { F.g[y][x] = '/<>'.includes(F.g[v][u]) ? '_' : F.g[v][u]; F.r[y][x] = F.r[v][u]; }; for (let y = 1; y < F.h - 1; y++) { copier(0, y, 1, y); copier(F.l - 1, y, F.l - 2, y); } for (let x = 0; x < F.l; x++) { copier(x, 0, x, 1); copier(x, F.h - 1, x, F.h - 2); } }
  /** { plan, relief } de l'ile : des lignes de meme longueur. fond : ce qui entoure le lieu, la mer ou la falaise (^) ; on y taille alors une clairiere. */
  function tracer({ taille: [l, h], graine = 1, traits, poses = {}, choses = [], meubles = [], fond = '~' }) {
    const occupes = [...Object.entries(poses).flatMap(([c, p]) => places(p).map(([x, y]) => ({ c, x, y }))), ...[...choses, ...meubles].flatMap((o) => Array.from({ length: (o.l || 1) * (o.p || 1) }, (_, i) => ({ c: o.cle || o.meuble, x: o.x + i % (o.l || 1), y: o.y + Math.floor(i / (o.l || 1)) })))], prises = new Set(occupes.flatMap(({ x, y }) => AUTOUR.map(([i, j]) => `${x + i},${y + j}`)));
    const hors = occupes.find(({ x, y }) => !(x >= 0 && y >= 0 && x < l && y < h)); if (hors) throw new Error(`Objet hors du plan : ${hors.c} en ${hors.x},${hors.y}`);
    const vues = [...objets(poses), ...choses];
    const F = { g: Array.from({ length: h }, () => Array(l).fill(fond)), r: Array.from({ length: h }, () => Array(l).fill(0)), l, h, creuse: new Set(), des: hasard(graine), garde: (x, y) => prises.has(`${x},${y}`), pris: (x, y) => occupes.some((o) => o.x === x && o.y === y), vue: new Set(vues.flatMap(({ x, y }) => [-1, 0, 1].flatMap((i) => [1, 2, 3].map((j) => `${x + i},${y + j}`)))) };
    traits.forEach(([genre, ...n]) => { if (!Object.hasOwn(TRAITS, genre)) throw new Error('Trait inconnu : ' + genre); TRAITS[genre](F, ...n); }); adoucir(F); if (!'~^'.includes(fond)) deborder(F); return { plan: F.g.map((q) => q.join('')), relief: F.r.map((q) => q.join('')) };
  }
  /** Les objets communs, dans l'ordre des lettres : [{ cle, genre, x, y }]. */
  const objets = (poses = {}) => Object.entries(poses).flatMap(([c, p]) => places(p).map(([x, y], i) => ({ lettre: c, ...OBJETS[c], cle: c + (i + 1), x, y })));

  return { tracer, objets, OBJETS };
})(typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = DESSIN;
