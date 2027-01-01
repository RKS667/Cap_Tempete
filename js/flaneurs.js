// Les passants : deux ou trois habitants par ville qui vont et viennent sur les places et les chemins. Ils ne parlent pas, ne bloquent personne, et s'arretent pour laisser passer le capitaine. Fonctions pures. Globale FLANEURS.
var FLANEURS = (function () {
  'use strict';

  const PORT = ['docker', 'lavandiere', 'sonnaille', 'bleu_marine'], EAU = ['masque_bleu', 'masque_or', 'loueur', 'mousse_quai'], ARCHIPEL = ['promeneuse', 'petit_curieux', 'bulleur', 'loueur'], ZOMBIES = ['zombie_valet', 'zombie_mariee'], MER = ['poisson_passant', 'poisson_passante', 'garde_ryugu', 'poisson_petit', 'ishilly'], DRESS = ['dress_danseuse', 'dress_papa', 'dress_meme', 'dress_ours', 'dress_robot', 'dress_lina'], ZOU = ['zou_lion', 'zou_dame', 'zou_petit', 'zou_vieux', 'zou_gorille', 'zou_garde'], CAKE = ['cake_biscotte', 'cake_petitbeurre', 'cake_dame', 'cake_pion'], CAKE_PLUS = ['cake_chiffon', 'cake_glaciere', 'cake_theiere', 'cake_garde_menthe', 'cake_marmelade', 'promeneuse'], WANO = ['wano_villageois', 'wano_villageoise', 'wano_marchand', 'wano_samourai'], EGG = ['egg_bip', 'egg_savante', 'egg_chercheur', 'egg_petite'], ELBAF = ['elb_chasseuse', 'elb_cuisiniere', 'elb_forgeron', 'elb_gamin', 'elb_gamine'], ELBAF_PLUS = ['elb_rotisseur', 'elb_graveuse', 'elb_pelletiere', 'elb_ancien', 'elb_eclaireuse'], WANO_PLUS = ['wano_gargotier', 'wano_polisseur', 'wano_marieuse', 'wano_batelier', 'wano_theiere'];
  /** Qui passe, lieu par lieu. Pas de passants la ou la ville s'est videe, ou se bat. */
  const TROUPES = {
    'ancres/village': PORT, 'carillon/village': PORT, 'lanterne/ile': PORT, 'lanterne/place': PORT, 'lanterne/ville': ['docker', 'lavandiere', 'bleu_marine', 'clepsine', 'plumeau', 'promeneuse', 'loueur', 'ombrelle', 'goutte', 'barnabe'], 'semaphore/bourg': PORT, 'coques/ile': PORT, 'salines/bighorn': ['milicien', 'moufle', 'engelure', 'verglas'], 'sablier/ville': ['ecoutille', 'cabillot', 'plomb', 'regain', 'cambuse', 'tardif', 'scorbut', 'safran', 'cumin'], 'sablier/alubarna': ['safran', 'cumin', 'datte', 'garde_royal'], 'voliere/ile': ['ange', 'conis'],
    'serre/ile': EAU, 'serre/ville': [...EAU, 'cambuse', 'citronnelle', 'talon', 'barnabe', 'promeneuse'], 'serre/gare': EAU, 'ambrelune/ville': [...ARCHIPEL, 'talon', 'midinette_jeune', 'ombrelle', 'laurier', 'plumeau'], 'serre/cap': EAU, 'citadelle/ile': ['garde_enies', 'agent'], 'citadelle/place': ['garde_enies', 'agent'], 'brumes/manoir': ZOMBIES, 'brumes/jardin': ZOMBIES, 'brumes/cimetiere': ZOMBIES, 'ambrelune/parvis': ARCHIPEL, 'ambrelune/parc': ARCHIPEL, 'ambrelune/racines': ARCHIPEL, 'ambrelune/bosquet13': ARCHIPEL,
    'treille/village': ['kuja_garde', 'kuja_petite', 'kikyo', 'sweetpea'], 'treille/cour': ['kuja_garde', 'kikyo', 'aphelandra'], 'gueule/ile': ['geolier'], 'gueule/betes': ['geolier'], 'miroirs/corail': MER, 'miroirs/palais': MER, 'miroirs/place': MER, 'golfe/couloirs': ['homme_gaz'], 'golfe/prod': ['homme_gaz'],
    'fonderie/boulevards': [...CAKE, ...CAKE_PLUS], 'quilles/ville': [...WANO, ...WANO_PLUS], 'miroirs/ville': [...MER, 'mer_garde', 'poisson_vieux', 'mer_corailleuse', 'mer_confiseur'], 'marche/ile': DRESS, 'marche/acacia': DRESS, 'marche/ville': [...DRESS, 'talon', 'midinette_jeune', 'dress_fleuriste', 'dress_joueur'], 'plateau/mokomo': ZOU, 'plateau/baleine': ZOU, 'fonderie/ile': CAKE, 'fonderie/ville': CAKE, 'fonderie/toit': CAKE, 'quilles/okobore': WANO, 'quilles/fleurs': WANO, 'quilles/udon': ['wano_prisonnier', 'wano_gardien'], 'forge/fete': ['oni_fetard', 'oni_serveuse', 'oni_masque'], 'forge/etage': ['oni_fetard', 'oni_masque'],
    'balise/ile': EGG, 'balise/ville': EGG, 'balise/labo': EGG, 'col/village': ELBAF, 'col/ville': [...ELBAF, ...ELBAF_PLUS], 'col/briques': ELBAF, 'col/racine': ELBAF,
  };
  const NOMBRE = 3, EN_VILLE = 9, ESSAIS = 90, DROIT = 9, TOURNANT = 7, MINI = 5, ECART = 6, PAR_CASE = 1050, HALTE = [1600, 3600], PRES = 1.15, SENS = [[1, 0], [-1, 0], [0, 1], [0, -1]], SOL = '.,_":;*', GRANDE = 44, ROUTE = ':_', COURSE = 330, FILE = 1.15; // PAR_CASE, HALTE : en ms ; PRES : en cases ; COURSE : ms par case pour un enfant qui court ; FILE : cases entre deux enfants
  const cle = (x, y) => x + ',' + y;

  /** Un hasard qui redonne toujours les memes trajets dans un lieu. */
  function des(nom) { let g = [...nom].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); return (n) => { g = (Math.imul(g, 1103515245) + 12345) >>> 0; return (g >>> 8) % n; }; }

  /** Les cases ou un passant peut aller : du sol, rien de pose dessus ni devant quelqu'un, et pas la ligne d'une patrouille. */
  function libres({ plan, objets, pleins = new Set() }) {
    const pris = new Set(pleins); objets.forEach((o) => { const large = o.genre === 'bande' ? 3 : 1; for (let b = 0; b < (o.p || 1) + 1; b++) for (let a = -large; a < (o.l || 1) + large; a++) pris.add(cle(o.x + a, o.y + b)); });
    const l = []; plan.forEach((ligne, y) => [...ligne].forEach((c, x) => { if (SOL.includes(c) && !pris.has(cle(x, y))) l.push([x, y]); })); return l;
  }
  /** Tout droit depuis (x, y), au plus n cases, sans changer d'etage. etages : la hauteur de chaque case libre. */
  function filer(etages, x, y, [dx, dy], n) { let k = 0; while (k < n && etages.get(cle(x + dx * (k + 1), y + dy * (k + 1))) === etages.get(cle(x, y))) k++; return [x + dx * k, y + dy * k]; }
  const long = (points) => points.slice(1).reduce((n, [x, y], i) => n + Math.abs(x - points[i][0]) + Math.abs(y - points[i][1]), 0);

  /** Toutes les cases d'une ronde, coin apres coin. */
  const bords = (coins) => coins.flatMap(([x, y], i) => { const [a, b] = coins[(i + 1) % coins.length], n = Math.abs(a - x) + Math.abs(b - y); return Array.from({ length: n }, (_, k) => [x + Math.sign(a - x) * k, y + Math.sign(b - y) * k]); });
  /** Des enfants a la file, qui font toujours le meme tour. */
  function courir({ par, coins }, presents) { const points = [...coins, coins[0]], tour = long(points); return par.map((id) => 'v_' + id).filter((id) => !presents.includes(id)).map((id, i) => ({ cle: `enfant${i}`, id, points, long: tour, ronde: true, depart: (tour - i * FILE) * COURSE })); }

  /**
   * Les passants d'un lieu. presents : les images de ceux qui y sont deja, on ne croise pas deux fois la meme personne.
   * Renvoie [{ cle, id, points, long, halte, depart }] ; points : un trajet droit, avec un seul tournant.
   * vie : { ronde, nuees } (js/iles/virees.js) : les enfants courent en plus, et l'on passe au large des oiseaux.
   */
  function tracer(ile, zone, lue, presents = [], { ronde = null, nuees = null } = {}) {
    const enfants = ronde ? courir(ronde, presents) : [], nom = `${ile}/${zone}`, troupe = (TROUPES[nom] || []).filter((id) => !presents.includes('v_' + id) && !enfants.some((f) => f.id === 'v_' + id)); if (!troupe.length) return enfants;
    const evite = [...(ronde ? bords(ronde.coins) : []), ...(nuees ? nuees.lieux.flatMap(([x, y]) => [-1, 0, 1].flatMap((b) => [-2, -1, 0, 1, 2].map((a) => [x + a, y + b]))) : [])].map(([x, y]) => cle(x, y)), cases = libres({ ...lue, pleins: new Set([...(lue.pleins || []), ...evite]) }), etages = new Map(cases.map(([x, y]) => [cle(x, y), lue.relief ? (lue.relief[y] || '')[x] || '0' : '0'])), hasard = des(nom), l = []; if (!cases.length) return [];
    const route = ([x, y]) => (ROUTE.includes(lue.plan[y][x]) ? 2 : 0), debut = hasard(troupe.length);
    for (let i = 0; i < Math.min(lue.plan.length >= GRANDE ? EN_VILLE : NOMBRE, troupe.length); i++) {
      let mieux = null, note = 0;
      for (let k = 0; k < ESSAIS; k++) {
        const a = cases[hasard(cases.length)], s = SENS[hasard(4)], b = filer(etages, ...a, s, DROIT), t = SENS.filter(([x, y]) => x * s[0] + y * s[1] === 0)[hasard(2)], c = filer(etages, ...b, t, TOURNANT), points = [a, b, c].filter((q, n, tous) => !n || cle(...q) !== cle(...tous[n - 1])), n = long(points);
        if (n < MINI || l.some((f) => f.points.some((p) => points.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < ECART)))) continue; const v = n + points.reduce((m, q) => m + route(q), 0); if (v > note) { note = v; mieux = points; }
      }
      if (mieux) l.push({ cle: `passant${i}`, id: 'v_' + troupe[(debut + i) % troupe.length], points: mieux, long: long(mieux), halte: HALTE[0] + hasard(HALTE[1] - HALTE[0]), depart: hasard(20000) });
    }
    return [...l, ...enfants];
  }
  /** Le bout de trajet ou l'on est apres avoir fait tant de cases : [d'ou, vers ou, ce qu'on y a deja fait]. */
  function morceau(points, fait) { let reste = fait, i = 0; while (i < points.length - 2 && reste > long(points.slice(i, i + 2))) { reste -= long(points.slice(i, i + 2)); i++; } return [points[i], points[i + 1], reste]; }
  /** Ou est ce passant a l'instant ms de sa promenade : aller, halte, retour, halte. { x, y, sens, marche, pas } */
  function ou(f, ms) {
    if (f.ronde) { const fait = ((ms + f.depart) / COURSE) % f.long, [a, b, reste] = morceau(f.points, fait), l = long([a, b]), cap = b[0] - a[0]; return { x: a[0] + cap * reste / l, y: a[1] + (b[1] - a[1]) * reste / l, sens: cap ? Math.sign(cap) : null, marche: true, pas: fait }; }
    const trajet = f.long * PAR_CASE, p = (ms + f.depart) % (2 * (trajet + f.halte)), aller = p < trajet + f.halte, part = Math.min(1, (aller ? p : p - trajet - f.halte) / trajet), fait = (aller ? part : 1 - part) * f.long, [a, b, reste] = morceau(f.points, fait), k = Math.min(1, reste / long([a, b])), cap = (b[0] - a[0]) * (aller ? 1 : -1); return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, sens: cap ? Math.sign(cap) : null, marche: part < 1, pas: fait };
  }
  const croise = (f, t, ici) => { const q = ou(f, t); return Math.hypot(q.x - ici.x, q.y - ici.y) < PRES; };
  /** Les enfants s'arretent tous ensemble des qu'on croise l'un d'eux. */
  const enRonde = (l, horloges, ici) => l.some((f) => f.ronde && croise(f, horloges[f.cle] || 0, ici));
  /** Avance chacun de dt, sauf ceux que quelqu'un croise de pres : ils le laissent passer. horloges : { cle: ms }. */
  function avancer(l, horloges, dt, ici) { const de = (f) => horloges[f.cle] || 0, bande = enRonde(l, horloges, ici); return Object.fromEntries(l.map((f) => [f.cle, (f.ronde ? bande : croise(f, de(f), ici)) ? de(f) : de(f) + dt])); }
  /** Ce que la vue doit dessiner. fige : le temps est suspendu (un dialogue, des animations calmes), personne ne reste un pied en l'air. */
  const acteurs = (l, horloges, ici, fige = false) => { const bande = enRonde(l, horloges, ici); return l.map((f) => { const q = ou(f, horloges[f.cle] || 0), arret = fige || !q.marche || (f.ronde ? bande : Math.hypot(q.x - ici.x, q.y - ici.y) < PRES); return { cle: f.cle, id: f.id, suite: true, x: q.x, y: q.y, sens: arret && q.marche ? (ici.x < q.x ? -1 : 1) : q.sens || 1, anim: arret ? 'attente' : 'course', decalage: f.depart % 900, pas: q.pas }; }); };

  return { TROUPES, tracer, ou, avancer, acteurs, libres };
})();
if (typeof module !== 'undefined') module.exports = FLANEURS;
