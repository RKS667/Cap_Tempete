// Le classe du PVP : les rangs, les points, et de quoi lancer un duel, contre un joueur ou contre l'ordinateur. Fonctions pures ; la rencontre est dans rencontre.js, l'ecran dans colisee.js.
// p.classe : { id, nom, pts, haut, gagnes, perdus, serie, record, tirage, enCours, duels, bande, stats }. haut : le plus de points jamais eus ; enCours : le duel commence, s'il n'a pas fini ; duels : les derniers ; bande : les joueurs deja croises ; stats : le detail des duels, pour la page Statistiques (palmares.js).
// L'equipe est celle de l'onglet PVP (p.arene.equipe) : les vrais personnages de la partie, tous ramenes au niveau 40. Leurs evolutions, leur rang, leurs talents choisis, leur maitrise et leur fruit du demon comptent ; le navire, jamais.
var CLASSE = (function (D, R, P, B, DONS, EVOLUTIONS, POUVOIRS, FRUITIER, X, RENCONTRE, MONDIAL) {
  'use strict';

  const NIVEAU = 40; // celui de tout le monde, joueurs et ordinateur : on se bat avec ses choix, pas avec ses heures de jeu
  const OUVERTURE = 'sablier'; // il ouvre une fois Alabasta finie (son choix du 27/12/2026) : trois talents sur cinq, et un equipage deja forme
  const PALIER = 100, ECHELONS = ['III', 'II', 'I'], TOUR = PALIER * ECHELONS.length;
  /**
   * gagne, perd : ce que vaut un duel a points egaux. Plus on monte, moins une victoire rapporte et plus une defaite coute : il faut gagner 1 duel sur 5 chez les Mousses, 2 sur 3 au sommet. A partir de Capitaine Corsaire, il faut gagner plus d'un duel sur deux : deux joueurs de meme force ne montent pas plus haut en se battant entre eux.
   * bot : ce qui multiplie les PV et l'attaque de l'equipage de l'ordinateur ; a forces egales, il perd presque toujours (recherche/41-entrainement.md). Mesures : recherche/43-classe.md.
   */
  const RANGS = [
    { cle: 'mousse', nom: 'Mousse', gagne: 30, perd: 8, bot: 1 },
    { cle: 'pirate', nom: 'Pirate', gagne: 28, perd: 12, bot: 1.3 },
    { cle: 'supernova', nom: 'Supernova', gagne: 25, perd: 18, bot: 1.6 },
    { cle: 'corsaire', nom: 'Capitaine Corsaire', gagne: 22, perd: 24, bot: 1.85 },
    { cle: 'commandant', nom: 'Commandant d\'Empereur', gagne: 20, perd: 26, bot: 2.1 },
    { cle: 'empereur', nom: 'Empereur', gagne: 18, perd: 28, bot: 2.35 },
    { cle: 'roi', nom: 'Roi des pirates', gagne: 16, perd: 32, bot: 2.7 },
  ];
  const ACQUIS = 2; // jusqu'a ce rang compris, on ne redescend pas dans celui d'en dessous
  /** Ce que donne un rang la premiere fois qu'on l'atteint, et jamais plus : ce n'est pas un endroit ou farmer. */
  const PRIX = [null, { ecus: 300, planches: 10, pieces: 20, offertes: 2 }, { ecus: 600, planches: 15, pieces: 30, offertes: 3 }, { ecus: 1000, planches: 20, pieces: 45, offertes: 4 }, { ecus: 1500, planches: 25, pieces: 60, offertes: 5 }, { ecus: 2200, planches: 30, pieces: 80, offertes: 6 }, { ecus: 4000, planches: 50, pieces: 150, offertes: 10 }];
  const DUELS_GARDES = 8, BANDE_MAX = 30, ISSUES = ['victoire', 'defaite', 'nul'];
  const LARGEUR = 800, BORNES = [0.6, 1.6]; // des points d'ecart, ce qui change le gain : battre plus haut que soi rapporte plus, perdre contre lui coute moins
  const VARIETE = 14; // parmi combien d'equipages de l'ordinateur, les plus proches de notre force, on tire celui du jour

  // --- les rangs ------------------------------------------------------------------------------------
  const borner = (v, a, b) => Math.max(a, Math.min(b, v)), indexDe = (pts) => Math.min(RANGS.length - 1, Math.floor(pts / TOUR));
  /** Ou l'on en est : { rang (l'indice), cle, nom, echelon, titre, dans, sur }. dans, sur : l'avancee dans l'echelon ; sur est nul au sommet. */
  function situer(pts) {
    const rang = indexDe(pts), r = RANGS[rang], reste = pts - rang * TOUR, sommet = rang === RANGS.length - 1, echelon = sommet ? '' : ECHELONS[Math.floor(reste / PALIER)];
    return { rang, cle: r.cle, nom: r.nom, echelon, titre: sommet ? r.nom : `${r.nom} ${echelon}`, dans: sommet ? reste : reste % PALIER, sur: sommet ? null : PALIER };
  }
  const plancher = (pts) => Math.min(indexDe(pts), ACQUIS) * TOUR;
  /** Ce qu'un duel ferait gagner et perdre. eux : les points d'en face ; un equipage de l'ordinateur vaut toujours les notres. */
  function enJeu(pts, eux = pts) {
    const r = RANGS[indexDe(pts)], ecart = (eux - pts) / LARGEUR, part = (s) => borner(1 + s * ecart, ...BORNES), gagne = Math.round(r.gagne * part(1)), perd = Math.min(pts - plancher(pts), Math.round(r.perd * part(-1))); return { gagne, perd };
  }

  // --- ce que la partie retient ---------------------------------------------------------------------
  const compte = (n, max = 1e6) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0), estNumero = (t) => typeof t === 'string' && /^[0-9a-f]{16}$/.test(t), liste = (l) => (Array.isArray(l) ? l : []);
  const lireDuel = (d) => (d && ISSUES.includes(d.issue) && typeof d.nom === 'string' ? { nom: d.nom.slice(0, 60), issue: d.issue, pts: Number.isInteger(d.pts) ? d.pts : 0, bot: d.bot === true } : null);
  const lireAmi = (a) => (a && estNumero(a.id) && a.id !== MONDIAL.ROBOT && RENCONTRE.nommer(a.nom) ? { id: a.id, nom: RENCONTRE.nommer(a.nom), pts: compte(a.pts), gagnes: compte(a.gagnes), perdus: compte(a.perdus) } : null);
  const PAIRES = ['joueurs', 'bots'], TOTAUX = ['ko', 'pertes', 'manches', 'finis', 'parfaits', 'rapide'];
  const lirePaire = (l) => [compte(liste(l)[0]), compte(liste(l)[1])];
  /** Le detail des duels. joueurs, bots : [gagnes, perdus] contre chacun ; ko, pertes : mis au tapis, et perdus ; manches, finis : pour la duree moyenne ; parfaits : gagnes sans perdre personne ; rapide : la victoire la plus courte, en manches ; persos : { id: [gagnes, perdus] }. */
  function lireStats(s) {
    const t = s && typeof s === 'object' ? s : {}, persos = t.persos && typeof t.persos === 'object' ? t.persos : {};
    return { ...Object.fromEntries(PAIRES.map((k) => [k, lirePaire(t[k])])), ...Object.fromEntries(TOTAUX.map((k) => [k, compte(t[k])])), persos: Object.fromEntries(Object.entries(persos).filter(([id]) => Object.hasOwn(D.PERSOS, id)).map(([id, l]) => [id, lirePaire(l)])) };
  }
  /** Ce qu'un duel fini ajoute au detail. bilan : { ko, pertes, manches }, ou rien si le combat n'a pas eu lieu jusqu'au bout. */
  function compter(s, issue, { bot, equipe: ids, bilan }) {
    const g = issue === 'victoire' ? 1 : 0, ajouter = ([a, b]) => [a + g, b + 1 - g], k = bot ? 'bots' : 'joueurs', b = bilan || { ko: 0, pertes: 0, manches: 0 }, long = b.manches > 0;
    return { ...s, [k]: ajouter(s[k]), ko: s.ko + b.ko, pertes: s.pertes + b.pertes, manches: s.manches + b.manches, finis: s.finis + (long ? 1 : 0), parfaits: s.parfaits + (g && long && !b.pertes ? 1 : 0), rapide: g && long ? Math.min(s.rapide || Infinity, b.manches) : s.rapide, persos: { ...s.persos, ...Object.fromEntries(ids.map((id) => [id, ajouter(s.persos[id] || [0, 0])])) } };
  }
  function lire(p) {
    const c = p.classe || {}, pts = compte(c.pts), e = c.enCours;
    return { id: estNumero(c.id) ? c.id : null, nom: RENCONTRE.nommer(c.nom), pts, haut: Math.max(pts, compte(c.haut)), gagnes: compte(c.gagnes), perdus: compte(c.perdus), serie: compte(c.serie), record: compte(c.record), tirage: compte(c.tirage), enCours: e && typeof e.nom === 'string' ? { nom: e.nom.slice(0, 60), pts: compte(e.pts), bot: e.bot === true, ami: estNumero(e.ami) ? e.ami : null } : null, duels: liste(c.duels).map(lireDuel).filter(Boolean).slice(0, DUELS_GARDES), bande: liste(c.bande).map(lireAmi).filter(Boolean).slice(0, BANDE_MAX), stats: lireStats(c.stats) };
  }
  const ranger = (p, plus) => ({ ...p, classe: { ...lire(p), ...plus } });
  /** Vrai si le classe est ouvert pour cette partie. Qui s'y est deja battu garde sa place. */
  const ouvert = (p) => { const c = lire(p); return p.gagnees.includes(OUVERTURE) || c.gagnes + c.perdus > 0 || Boolean(c.enCours); };
  /** Prend un nom, et un numero au hasard la premiere fois. */
  const signer = (p, nom, numero) => { const n = RENCONTRE.nommer(nom); return n ? ranger(p, { nom: n, id: lire(p).id || numero }) : p; };
  /** Retient ceux qu'on vient de voir au salon, avec leurs points du jour. */
  function croiser(p, gens) {
    const { bande, id: moi } = lire(p), neufs = gens.filter((g) => estNumero(g.id) && g.id !== moi && g.id !== MONDIAL.ROBOT), avant = (g) => bande.find((a) => a.id === g.id) || { gagnes: 0, perdus: 0 }; if (!neufs.length) return p;
    const l = [...neufs.map((g) => ({ ...avant(g), id: g.id, nom: g.nom, pts: g.pts })), ...bande.filter((a) => !neufs.some((g) => g.id === a.id))].slice(0, BANDE_MAX), change = JSON.stringify(l.map(lireAmi)) !== JSON.stringify(bande); return change ? ranger(p, { bande: l }) : p;
  }

  /** Un duel commence : tant qu'il n'est pas fini, il est note. Fermer la page, c'est abandonner. */
  const engager = (p, { nom, pts, bot = false, ami = null }) => ranger(p, { enCours: { nom, pts, bot, ami }, tirage: lire(p).tirage + 1 });
  /** Le duel est fini. issue : 'victoire', 'defaite' ou 'nul'. bilan : voir compter. Rend { p, delta, avant, apres, monte, prix } ; prix : ce que paie un rang atteint pour la premiere fois. */
  function conclure(p, issue, bilan = null) {
    const c = lire(p), e = c.enCours; if (!e || !ISSUES.includes(issue)) return { p, delta: 0, avant: situer(c.pts), apres: situer(c.pts), monte: false, prix: null };
    const { gagne, perd } = enJeu(c.pts, e.bot ? c.pts : e.pts), delta = issue === 'victoire' ? gagne : issue === 'defaite' ? 0 - perd : 0, pts = c.pts + delta, g = issue === 'victoire' ? 1 : 0, d = issue === 'defaite' ? 1 : 0, serie = g ? c.serie + 1 : d ? 0 : c.serie;
    const bande = c.bande.map((a) => (a.id === e.ami ? { ...a, gagnes: a.gagnes + g, perdus: a.perdus + d } : a)), haut = Math.max(c.haut, pts), neuf = indexDe(haut) > indexDe(c.haut), prix = neuf ? PRIX[indexDe(haut)] : null;
    let q = ranger(p, { pts, haut, gagnes: c.gagnes + g, perdus: c.perdus + d, serie, record: Math.max(c.record, serie), enCours: null, bande, stats: issue === 'nul' ? c.stats : compter(c.stats, issue, { bot: e.bot, equipe: X.lire(p).equipe, bilan }), duels: [{ nom: e.nom, issue, pts: delta, bot: e.bot }, ...c.duels].slice(0, DUELS_GARDES) });
    if (prix) q = P.gagnerPieces(P.offrir(P.trouver(q, { ecus: prix.ecus, planches: prix.planches }).partie, prix.offertes), prix.pieces); return { p: q, delta, avant: situer(c.pts), apres: situer(pts), monte: indexDe(pts) > indexDe(c.pts), prix };
  }

  /**
   * Tout le monde, du plus haut au plus bas : [{ id, nom, pts, moi, bilan, contre }]. monde : les lignes de MONDIAL.
   * bilan : ses duels, [gagnes, perdus], ou null si on ne sait pas ; contre : les notres face a lui. Qui n'est pas dans le monde a les points du jour ou on l'a croise.
   */
  function classement(p, monde = []) {
    const c = lire(p), contre = (id) => { const a = c.bande.find((x) => x.id === id); return a && a.gagnes + a.perdus ? [a.gagnes, a.perdus] : null; }, moi = c.nom ? [{ id: c.id, nom: c.nom, pts: c.pts, moi: true, bilan: [c.gagnes, c.perdus], contre: null }] : [];
    const autres = monde.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, nom: x.nom, pts: x.pts, moi: false, bilan: [x.gagnes, x.perdus], contre: contre(x.id) })), croises = c.bande.filter((a) => !autres.some((x) => x.id === a.id)).map((a) => ({ id: a.id, nom: a.nom, pts: a.pts, moi: false, bilan: null, contre: contre(a.id) }));
    return [...moi, ...autres, ...croises].sort((a, b) => b.pts - a.pts || Number(b.moi) - Number(a.moi));
  }
  /** Ceux qu'on engage le plus : [{ id, duels, gagnes, part }]. part : ses victoires, de 0 a 1. */
  const favoris = (p) => Object.entries(lire(p).stats.persos).map(([id, [g, d]]) => ({ id, duels: g + d, gagnes: g, part: g / (g + d) })).filter((x) => x.duels).sort((a, b) => b.duels - a.duels || b.part - a.part);

  // --- l'equipe qui voyage --------------------------------------------------------------------------
  const CHAMPS = ['id', 'stade', 'forme', 'gardees', 'grade', 'choix', 'eveil', 'fruit', 'maitrise'];
  /** Ce qu'on envoie de son equipe : le strict necessaire pour la refaire chez l'autre. Ni niveau, ni navire. */
  function emballer(p) {
    const { equipe } = X.lire(p), places = p.formation ? P.placesDe({ ...p, equipe }) : {};
    return equipe.map((id) => { const m = P.membre(p, id); return { ...Object.fromEntries(CHAMPS.filter((k) => m[k] !== undefined && m[k] !== null).map((k) => [k, m[k]])), ...(places[id] ? { place: places[id] } : {}) }; });
  }
  /** Un membre recu, refait a partir des donnees du jeu : ses talents et ses chiffres sont recalcules, jamais crus. null si quoi que ce soit cloche. */
  function relire(recu) {
    if (!recu || typeof recu !== 'object' || typeof recu.id !== 'string' || !Object.hasOwn(D.PERSOS, recu.id) || !D.jouable(recu.id)) return null; const { maitrise } = recu, m = { ...Object.fromEntries(CHAMPS.filter((k) => recu[k] !== undefined).map((k) => [k, recu[k]])), niveau: NIVEAU, xp: 0 };
    if (!P.membreValide(m) || (maitrise && Object.keys(maitrise).length > 12)) return null; if (m.fruit !== undefined && (typeof m.fruit !== 'string' || !FRUITIER.lire(m.fruit) || !FRUITIER.libre(m.id))) return null;
    return { ...m, dons: DONS.actifs(m), ...(P.placeValide(recu.place) ? { place: recu.place } : {}) };
  }
  /** Toute l'equipe recue, ou null : une a quatre personnes, chacune une fois, deux Souverains au plus. */
  function deballer(recue) {
    if (!Array.isArray(recue) || !recue.length || recue.length > R.TAILLE_EQUIPE) return null; const l = recue.map(relire); if (l.some((m) => !m)) return null; const ids = l.map((m) => m.id), fruits = l.map((m) => m.fruit).filter(Boolean);
    if (new Set(ids).size < ids.length || new Set(fruits).size < fruits.length || !R.equipePermise(ids, (id) => l.find((m) => m.id === id).grade || 0)) return null; const places = l.map((m) => m.place && m.place.join());
    return places.every(Boolean) && new Set(places).size === l.length ? l : l.map(({ place, ...m }) => m);
  }

  // --- le duel ----------------------------------------------------------------------------------------
  /** Son equipe telle qu'elle se battra ici : au niveau 40, passee par le meme chemin que celle qu'on recoit. */
  const equipe = (p) => deballer(JSON.parse(JSON.stringify(emballer(p))));
  const MAREE = 6; // la manche ou l'eau du bassin commence a gagner le sable : on finit par se battre au milieu, et aucun duel ne s'eternise
  const COMMUN = { vagues: [], but: null, barils: 0, maree: MAREE, ordre: null, faveurs: {}, annonces: false, sansAuto: true };
  /** Le combat, le meme chez les deux : `a` est a gauche, `b` a droite. graine : tiree du numero du duel. */
  function combat(a, b, graine) {
    const miroir = b.map(({ place, ...m }) => (place ? { ...m, case: [R.COLS - 1 - place[0], place[1]] } : m));
    return { ...COMMUN, joueurs: a, ennemis: miroir, graine, terrain: X.TERRAINS[graine % X.TERRAINS.length], vigueur: { ...D.DIFFICULTES.houle } };
  }
  /** Lit le numero du duel : { graine, premier }. premier : le cote (0 ou 1) qui commence a gauche ; a vitesse egale, c'est lui qui joue d'abord. */
  const lireNumero = (duel) => ({ graine: parseInt(duel.slice(0, 7), 16), premier: parseInt(duel[7], 16) % 2 });
  /** Personne en vue : un equipage du manga au niveau 40, ramene a la force du notre, puis renforce selon le rang. { nom, combat }. */
  function bot(p) {
    const { pts, tirage } = lire(p), nous = equipe(p), graine = FRUITIER.melanger(`${p.graine}|classe|${tirage}`) % 1e9, l = X.bandesAu(nous, NIVEAU, graine).slice(0, VARIETE), { nom, gens, rapport } = l[graine % l.length], plus = rapport * RANGS[indexDe(pts)].bot;
    return { nom, combat: { ...COMMUN, joueurs: nous, ennemis: gens, graine, terrain: X.TERRAINS[graine % X.TERRAINS.length], vigueur: { ...D.DIFFICULTES.houle, pv: plus, atk: plus } } };
  }

  // --- les memes regles des deux cotes ------------------------------------------------------------------
  const resumer = (texte) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < texte.length; i++) { const c = texte.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  let version = null;
  /** L'empreinte des personnages et des regles de ce jeu. Deux joueurs ne se battent que s'ils ont la meme : sinon, leurs deux combats ne seraient pas le meme. */
  function regles() { if (!version) version = resumer(JSON.stringify([D.PERSOS, D.TECHNIQUES, D.ATTAQUES, D.NATURES, D.STYLES, B, DONS, EVOLUTIONS, POUVOIRS, R, NIVEAU, MAREE, RANGS, X.TERRAINS], (_, v) => (typeof v === 'function' ? String(v) : v))).padStart(4, '0'); return version; }

  return { NIVEAU, OUVERTURE, MAREE, PALIER, TOUR, RANGS, PRIX, ACQUIS, situer, enJeu, lire, ouvert, signer, croiser, engager, conclure, classement, favoris, emballer, relire, deballer, equipe, combat, lireNumero, bot, resumer, regles };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof POUVOIRS !== 'undefined' ? POUVOIRS : require('./pouvoirs.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'), typeof MONDIAL !== 'undefined' ? MONDIAL : require('./mondial.js'));
if (typeof module !== 'undefined') module.exports = CLASSE;
