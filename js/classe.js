// Le classe du PVP : les rangs, les points, et de quoi lancer un duel, contre un joueur ou contre l'ordinateur. Fonctions pures ; la rencontre est dans rencontre.js, l'ecran dans colisee.js.
// p.classe : { id, nom, pts, haut, gagnes, perdus, serie, record, tirage, enCours, duels, bande, stats, prime, surnom, fetiche, fete, saison, souvenirs, coffres }. haut : le plus de points jamais eus ; enCours : le duel commence, s'il n'a pas fini ; duels : les derniers ; bande : les joueurs deja croises ; stats : le detail des duels, pour la page Statistiques (palmares.js).
// prime, surnom, fetiche, fete : son avis de recherche (renommee.js). saison : { n, duels }, celle en cours (saison.js) ; souvenirs : [{ n, rang, pts }], les saisons finies ; coffres : [{ n, rang }], ceux qui attendent d'etre ouverts (coffres.js).
// L'equipe est celle de l'onglet PVP (p.arene.equipe) : les vrais personnages de la partie, tous ramenes au niveau 40. Leurs evolutions, leur rang, leurs talents choisis, leur maitrise et leur fruit du demon comptent ; le navire, jamais.
var CLASSE = (function (D, R, P, B, DONS, EVOLUTIONS, POUVOIRS, FRUITIER, X, RENCONTRE, MONDIAL, SAISON, LOI, RENOMMEE, COFFRES, PAIE, EXPLOITS, TRANSE, HAKI_EVEILLE, CAUCHEMAR) {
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
  /** Ce que donne un rang la premiere fois qu'on l'atteint, et jamais plus. Ce que rapporte chaque duel : paie.js. */
  const PRIX = [null, { ecus: 300, planches: 10, pieces: 20, offertes: 2 }, { ecus: 600, planches: 15, pieces: 30, offertes: 3 }, { ecus: 1000, planches: 20, pieces: 45, offertes: 4 }, { ecus: 1500, planches: 25, pieces: 60, offertes: 5 }, { ecus: 2200, planches: 30, pieces: 80, offertes: 6 }, { ecus: 4000, planches: 50, pieces: 150, offertes: 10 }];
  const DUELS_GARDES = 8, BANDE_MAX = 30, SOUVENIRS_MAX = 60, ISSUES = ['victoire', 'defaite', 'nul'];
  const LARGEUR = 800, BORNES = [0.6, 1.6]; // des points d'ecart, ce qui change le gain : battre plus haut que soi rapporte plus, perdre contre lui coute moins
  const VARIETE = 14; // parmi combien d'equipages de l'ordinateur, les plus proches de notre force, on tire celui du jour

  // --- les rangs ------------------------------------------------------------------------------------
  const borner = (v, a, b) => Math.max(a, Math.min(b, v)), indexDe = (pts) => Math.min(RANGS.length - 1, Math.floor(pts / TOUR));
  /** Ou l'on en est : { rang (l'indice), cle, nom, echelon, titre, dans, sur }. dans, sur : l'avancee dans l'echelon ; sur est nul au sommet. */
  function situer(pts) {
    const rang = indexDe(pts), r = RANGS[rang], reste = pts - rang * TOUR, sommet = rang === RANGS.length - 1, echelon = sommet ? '' : ECHELONS[Math.floor(reste / PALIER)];
    return { rang, cle: r.cle, nom: r.nom, echelon, titre: sommet ? r.nom : `${r.nom} ${echelon}`, dans: sommet ? reste : reste % PALIER, sur: sommet ? null : PALIER };
  }
  /** Les points avec lesquels on commence la saison d'apres : tout le monde redescend d'un rang, sans repartir de zero. */
  function descendre(pts) { const rang = indexDe(pts); return rang ? (rang - 1) * TOUR + Math.min(pts - rang * TOUR, TOUR - 1) : pts; }
  const plancher = (pts) => Math.min(indexDe(pts), ACQUIS) * TOUR;
  /** Ce qu'un duel ferait gagner et perdre. eux : les points d'en face ; un equipage de l'ordinateur vaut toujours les notres. */
  function enJeu(pts, eux = pts) {
    const r = RANGS[indexDe(pts)], ecart = (eux - pts) / LARGEUR, part = (s) => borner(1 + s * ecart, ...BORNES), gagne = Math.round(r.gagne * part(1)), perd = Math.min(pts - plancher(pts), Math.round(r.perd * part(-1))); return { gagne, perd };
  }

  // --- ce que la partie retient ---------------------------------------------------------------------
  const compte = (n, max = 1e6) => (Number.isInteger(n) && n >= 0 && n <= max ? n : 0), estNumero = (t) => typeof t === 'string' && /^[0-9a-f]{16}$/.test(t), liste = (l) => (Array.isArray(l) ? l : []);
  const lireDuel = (d) => (d && ISSUES.includes(d.issue) && typeof d.nom === 'string' ? { nom: d.nom.slice(0, 60), issue: d.issue, pts: Number.isInteger(d.pts) ? d.pts : 0, bot: d.bot === true } : null);
  const lireAmi = (a) => (a && estNumero(a.id) && a.id !== MONDIAL.ROBOT && RENCONTRE.nommer(a.nom) ? { id: a.id, nom: RENCONTRE.nommer(a.nom), pts: compte(a.pts), gagnes: compte(a.gagnes), perdus: compte(a.perdus), ...(ISSUES.includes(a.dernier) ? { dernier: a.dernier } : {}) } : null); // dernier : comment a fini notre dernier duel
  const PAIRES = ['joueurs', 'bots'], TOTAUX = ['ko', 'pertes', 'manches', 'finis', 'parfaits', 'rapide', 'souverains', 'mieux', 'revanches', 'sobres', 'eclairs', 'longs'], ECLAIR = 4, LONG = 9; // ECLAIR, LONG : en manches
  const lirePaire = (l) => [compte(liste(l)[0]), compte(liste(l)[1])];
  /** Le detail des duels. joueurs, bots : [gagnes, perdus] contre chacun ; ko, pertes : mis au tapis, et perdus ; manches, finis : pour la duree moyenne ; parfaits : gagnes sans perdre personne ; rapide : la victoire la plus courte, en manches ; souverains, mieux, revanches, sobres, eclairs, longs : des victoires contre un Souverain, contre mieux classe, contre qui nous avait battus, sans Legende ni Souverain, en ECLAIR manches au plus, en LONG au moins ; persos : { id: [gagnes, perdus] }. */
  function lireStats(s) {
    const t = s && typeof s === 'object' ? s : {}, persos = t.persos && typeof t.persos === 'object' ? t.persos : {};
    return { ...Object.fromEntries(PAIRES.map((k) => [k, lirePaire(t[k])])), ...Object.fromEntries(TOTAUX.map((k) => [k, compte(t[k])])), persos: Object.fromEntries(Object.entries(persos).filter(([id]) => Object.hasOwn(D.PERSOS, id)).map(([id, l]) => [id, lirePaire(l)])) };
  }
  /** Ce qu'un duel fini ajoute au detail. bilan : { ko, pertes, manches, forfait }, ou rien si le combat n'a pas eu lieu ; forfait : quelqu'un est parti avant la fin, le combat ne compte ni pour la duree ni pour les exploits. faits : { souverains, mieux, revanches, sobres }, vrais ou faux. */
  function compter(s, issue, { bot, equipe: ids, bilan, faits }) {
    const g = issue === 'victoire' ? 1 : 0, ajouter = ([a, b]) => [a + g, b + 1 - g], k = bot ? 'bots' : 'joueurs', b = bilan || { ko: 0, pertes: 0, manches: 0 }, long = b.manches > 0 && !b.forfait;
    return { ...s, [k]: ajouter(s[k]), ko: s.ko + b.ko, pertes: s.pertes + b.pertes, manches: s.manches + (long ? b.manches : 0), finis: s.finis + (long ? 1 : 0), parfaits: s.parfaits + (g && long && !b.pertes ? 1 : 0), rapide: g && long ? Math.min(s.rapide || Infinity, b.manches) : s.rapide, eclairs: s.eclairs + (g && long && b.manches <= ECLAIR ? 1 : 0), longs: s.longs + (g && long && b.manches >= LONG ? 1 : 0), ...Object.fromEntries(Object.entries(faits).map(([k, oui]) => [k, s[k] + (g && oui ? 1 : 0)])), persos: { ...s.persos, ...Object.fromEntries(ids.map((id) => [id, ajouter(s.persos[id] || [0, 0])])) } };
  }
  const lireFin = (s) => (s && Number.isInteger(s.n) && s.n > 0 && Number.isInteger(s.rang) && s.rang >= 0 && s.rang < RANGS.length ? { n: s.n, rang: s.rang, ...(s.pts === undefined ? {} : { pts: compte(s.pts) }) } : null);
  function lire(p) {
    const c = p.classe || {}, pts = compte(c.pts), e = c.enCours, haut = Math.max(pts, compte(c.haut)), gagnes = compte(c.gagnes), s = c.saison;
    return { id: estNumero(c.id) ? c.id : null, sceau: typeof c.sceau === 'string' && SCEAU.test(c.sceau) ? c.sceau : null, nom: RENCONTRE.nommer(c.nom), pts, haut, gagnes, perdus: compte(c.perdus), serie: compte(c.serie), record: compte(c.record), tirage: compte(c.tirage), enCours: e && typeof e.nom === 'string' ? { nom: e.nom.slice(0, 60), pts: compte(e.pts), bot: e.bot === true, ami: estNumero(e.ami) ? e.ami : null, souverain: e.souverain === true } : null, duels: liste(c.duels).map(lireDuel).filter(Boolean).slice(0, DUELS_GARDES), bande: liste(c.bande).map(lireAmi).filter(Boolean).slice(0, BANDE_MAX), stats: lireStats(c.stats),
      prime: c.prime === undefined ? RENOMMEE.estimer(gagnes, indexDe(haut)) : compte(c.prime, 1e12), surnom: RENOMMEE.surnom(c.surnom) ? c.surnom : null, fetiche: typeof c.fetiche === 'string' && Object.hasOwn(D.PERSOS, c.fetiche) ? c.fetiche : null, fete: typeof c.fete === 'string' ? c.fete : null,
      titres: EXPLOITS.titres(p), voyage: compte((p.logpose || {}).gagnes, 998), colosse: compte((p.colosse || {}).sommet, 9), chasses: compte((p.chasses || {}).total), rire: compte((p.rire || {}).jour, 1e6), ...Object.fromEntries(['corrida', 'ombres'].map((cle) => [cle, compte(((p.series || {})[cle] || {}).reussies)])), // ce que les autres modes ont fait gagner : des titres pour l'affiche
      saison: s && Number.isInteger(s.n) && s.n > 0 ? { n: s.n, duels: compte(s.duels) } : null, souvenirs: liste(c.souvenirs).map(lireFin).filter(Boolean).slice(-SOUVENIRS_MAX), coffres: liste(c.coffres).map(lireFin).filter(Boolean).slice(0, 12) };
  }
  const ranger = (p, plus) => ({ ...p, classe: { ...lire(p), ...plus } });
  /** Vrai si le classe est ouvert pour cette partie. Qui s'y est deja battu garde sa place. */
  const ouvert = (p) => { const c = lire(p); return p.gagnees.includes(OUVERTURE) || c.gagnes + c.perdus > 0 || Boolean(c.enCours); };
  /** Prend un nom, et un numero au hasard la premiere fois. */
  /** La cle de sa ligne au classement mondial, tiree une seule fois et gardee dans la partie : voir mondial.js. Elle n'est montree a personne. */
  const SCEAU = /^[0-9a-f]{64}$/, auHasard = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) => x.toString(16).padStart(2, '0')).join('');
  /** garde : celle que cet appareil connait deja, pour qui recharge une vieille sauvegarde de la meme partie. */
  const sceller = (p, garde = null) => (!lire(p).id || lire(p).sceau ? p : ranger(p, { sceau: SCEAU.test(garde || '') ? garde : auHasard() }));
  const signer = (p, nom, numero) => { const n = RENCONTRE.nommer(nom); return n ? ranger(p, { nom: n, id: lire(p).id || numero }) : p; };
  /** Retient ceux qu'on vient de voir au salon, avec leurs points du jour. */
  function croiser(p, gens) {
    const { bande, id: moi } = lire(p), neufs = gens.filter((g) => estNumero(g.id) && g.id !== moi && g.id !== MONDIAL.ROBOT), avant = (g) => bande.find((a) => a.id === g.id) || { gagnes: 0, perdus: 0 }; if (!neufs.length) return p;
    const l = [...neufs.map((g) => ({ ...avant(g), id: g.id, nom: g.nom, pts: g.pts })), ...bande.filter((a) => !neufs.some((g) => g.id === a.id))].sort((a, b) => Number(b.gagnes + b.perdus > 0) - Number(a.gagnes + a.perdus > 0)).slice(0, BANDE_MAX), // trop de monde : ceux qu'on a affrontes restent
      change = JSON.stringify(l.map(lireAmi)) !== JSON.stringify(bande); return change ? ranger(p, { bande: l }) : p;
  }

  // --- les saisons ----------------------------------------------------------------------------------
  /** Passe a la saison d'aujourd'hui, si elle a change : un coffre et un souvenir pour qui a assez joue, et tout le monde redescend d'un rang. La meme partie si rien ne change. */
  function tourner(p, ms = Date.now()) {
    const c = lire(p), n = SAISON.numero(ms); if (!c.nom || (c.saison && c.saison.n >= n)) return p; if (!c.saison) return ranger(p, { saison: { n, duels: 0 } });
    const fin = { n: c.saison.n, rang: indexDe(c.pts) }, joue = c.saison.duels >= SAISON.DUELS;
    return ranger(p, { pts: descendre(c.pts), saison: { n, duels: 0 }, ...(joue ? { souvenirs: [...c.souvenirs, { ...fin, pts: c.pts }].slice(-SOUVENIRS_MAX), coffres: [...c.coffres, fin] } : {}) });
  }
  /** Ouvre le plus vieux coffre qui attend : { p, coffre, lot, plus, livrees }, ou null. */
  function ouvrirCoffre(p) { const c = lire(p), [coffre, ...reste] = c.coffres; if (!coffre) return null; const r = COFFRES.ouvrir(ranger(p, { coffres: reste }), { ...coffre, graine: c.id }); return { ...r, coffre }; }

  // --- l'avis de recherche ----------------------------------------------------------------------------
  /** Qui est sur son affiche : celui qu'on a choisi, sinon celui qu'on engage le plus. */
  const visage = (p) => { const l = [lire(p).fetiche, ...favoris(p).map((x) => x.id), ...X.lire(p).equipe]; return P.membre(p, l.find((id) => id && P.possede(p, id))); };
  const CHAMPS_VISAGE = ['id', 'stade', 'forme', 'gardees', 'grade'];
  const tenueDe = (p, id) => { const t = EXPLOITS.tenue(p, id); return { ...(t.couleur ? { couleur: t.couleur } : {}), ...(t.pose ? { pose: true } : {}) }; };
  /** Ce qu'on montre de soi aux autres joueurs. assaut : ses degats au boss de la semaine (colosse.js) ; voyage : son score au voyage de la semaine (logpose.js) ; rire : le jour ou il a atteint Laugh Tale (rire.js). Toujours les trois : la derniere fiche laissee au classement remplace la precedente. */
  const semainier = (x, quoi, cle) => (x && compte(x.n, 1e5) === x.n && compte(x[quoi], 1e9) ? { n: x.n, [cle]: x[quoi] } : null);
  function carte(p, assaut = semainier(p.colosse, 'record', 'd')) { const c = lire(p), m = visage(p), voyage = semainier((p.logpose || {}).hebdo, 'record', 's'), rire = compte((p.rire || {}).jour, 1e6); return { ...(assaut ? { assaut } : {}), ...(voyage ? { voyage } : {}), ...(rire ? { rire } : {}), prime: c.prime, surnom: c.surnom, cadre: RENOMMEE.cadre(c), fete: c.fete, visage: { ...Object.fromEntries(CHAMPS_VISAGE.filter((k) => m[k] !== undefined && m[k] !== null).map((k) => [k, m[k]])), ...tenueDe(p, m.id) } }; }
  /** Celle d'un autre, relue : { prime, surnom, cadre, fete, image }. image : son personnage, ou null. */
  function lireCarte(recue, victoires) { const { visage: v, ...reste } = RENOMMEE.relire(recue, victoires), m = v && relire(v); return { ...reste, image: m ? EVOLUTIONS.image(m) : null, teinte: m ? EXPLOITS.teinte(v.couleur) : null, pose: Boolean(m && v.pose === true) }; }
  /** Change son affiche : { surnom, fetiche, fete }. Un surnom doit etre gagne, un personnage a bord. */
  function signerAffiche(p, { surnom, fetiche, fete }) {
    const c = lire(p), s = surnom && RENOMMEE.surnom(surnom); return ranger(p, { ...(surnom === null || (s && RENOMMEE.gagne(s, c)) ? { surnom } : {}), ...(fetiche && P.possede(p, fetiche) ? { fetiche } : {}), ...(typeof fete === 'string' ? { fete } : {}) });
  }

  /** Un duel commence : tant qu'il n'est pas fini, il est note. Fermer la page, c'est abandonner. souverain : il y en a un en face. */
  const engager = (p, { nom, pts, bot = false, ami = null, souverain = false }) => ranger(p, { enCours: { nom, pts, bot, ami, souverain }, tirage: lire(p).tirage + 1 });
  /** Le duel est fini. issue : 'victoire', 'defaite' ou 'nul'. bilan : voir compter. Rend { p, delta, avant, apres, monte, prix, paie, montees, prime, surnoms } ; paie : ce que ce duel rapporte, ou rien ; montees : ceux que son experience fait monter ; prix : ce que paie un rang atteint pour la premiere fois ; prime : { avant, apres, parts } ; surnoms : ceux qu'on vient de gagner. */
  function conclure(p0, issue, bilan = null) {
    const p = tourner(p0), c = lire(p), e = c.enCours; if (!e || !ISSUES.includes(issue)) return { p, delta: 0, avant: situer(c.pts), apres: situer(c.pts), monte: false, prix: null, paie: null, montees: [], prime: { avant: c.prime, apres: c.prime, parts: [] }, surnoms: [] };
    const { gagne, perd } = enJeu(c.pts, e.bot ? c.pts : e.pts), delta = issue === 'victoire' ? gagne : issue === 'defaite' ? 0 - perd : 0, pts = c.pts + delta, g = issue === 'victoire' ? 1 : 0, d = issue === 'defaite' ? 1 : 0, serie = g ? c.serie + 1 : d ? 0 : c.serie;
    const mieux = !e.bot && e.pts > c.pts, revanche = !e.bot && RENOMMEE.enRevanche(c, e.ami), venus = engages(p), faits = { souverains: e.souverain, mieux, revanches: revanche, sobres: !venus.some(LOI.grand) }, hausse = g ? RENOMMEE.gain({ rang: indexDe(e.bot ? c.pts : e.pts), mieux, serie, revanche, bot: e.bot }) : { total: 0, parts: [] };
    const bande = c.bande.map((a) => (a.id === e.ami && g + d ? { ...a, gagnes: a.gagnes + g, perdus: a.perdus + d, dernier: issue } : a)), haut = Math.max(c.haut, pts), neuf = indexDe(haut) > indexDe(c.haut), prix = neuf ? PRIX[indexDe(haut)] : null;
    let q = ranger(p, { pts, haut, gagnes: c.gagnes + g, perdus: c.perdus + d, serie, record: Math.max(c.record, serie), enCours: null, bande, prime: c.prime + hausse.total, saison: { n: c.saison ? c.saison.n : SAISON.numero(), duels: (c.saison ? c.saison.duels : 0) + g + d }, stats: issue === 'nul' ? c.stats : compter(c.stats, issue, { bot: e.bot, equipe: venus.filter((m) => !m.prete).map((m) => m.id), bilan, faits }), duels: [{ nom: e.nom, issue, pts: delta, bot: e.bot }, ...c.duels].slice(0, DUELS_GARDES) });
    const paie = PAIE.de(p, { issue, bot: e.bot, rang: indexDe(c.pts), bilan }), verse = PAIE.verser(q, paie, venus.filter((m) => !m.prete).map((m) => m.id)); q = verse.p;
    if (prix) q = P.gagnerPieces(P.offrir(P.trouver(q, { ecus: prix.ecus, planches: prix.planches }).partie, prix.offertes), prix.pieces); const eus = RENOMMEE.gagnes(c); return { p: q, delta, avant: situer(c.pts), apres: situer(pts), monte: indexDe(pts) > indexDe(c.pts), prix, paie, montees: verse.montees, prime: { avant: c.prime, apres: c.prime + hausse.total, parts: hausse.parts }, surnoms: RENOMMEE.gagnes(lire(q)).filter((s) => !eus.includes(s)) };
  }

  /**
   * Tout le monde, du plus haut au plus bas : [{ id, nom, pts, moi, bilan, contre, carte }]. monde : les lignes de MONDIAL. Une ligne d'une saison passee a deja redescendu d'un rang.
   * bilan : ses duels, [gagnes, perdus], ou null si on ne sait pas ; contre : les notres face a lui. Qui n'est pas dans le monde a les points du jour ou on l'a croise.
   */
  function classement(p, monde = []) {
    const c = lire(p), contre = (id) => { const a = c.bande.find((x) => x.id === id); return a && a.gagnes + a.perdus ? [a.gagnes, a.perdus] : null; }, moi = c.nom ? [{ id: c.id, nom: c.nom, pts: c.pts, moi: true, bilan: [c.gagnes, c.perdus], contre: null, carte: lireCarte(carte(p)) }] : [], ici = SAISON.numero();
    const autres = monde.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, nom: x.nom, pts: x.saison < ici ? descendre(x.pts) : x.pts, moi: false, bilan: [x.gagnes, x.perdus], contre: contre(x.id), carte: lireCarte(x.carte, x.gagnes) })), croises = c.bande.filter((a) => !autres.some((x) => x.id === a.id)).map((a) => ({ id: a.id, nom: a.nom, pts: a.pts, moi: false, bilan: null, contre: contre(a.id), carte: null }));
    return [...moi, ...autres, ...croises].sort((a, b) => b.pts - a.pts || Number(b.moi) - Number(a.moi));
  }
  /** Ceux qu'on engage le plus : [{ id, duels, gagnes, part }]. part : ses victoires, de 0 a 1. */
  const favoris = (p) => Object.entries(lire(p).stats.persos).map(([id, [g, d]]) => ({ id, duels: g + d, gagnes: g, part: g / (g + d) })).filter((x) => x.duels).sort((a, b) => b.duels - a.duels || b.part - a.part);

  // --- l'equipe qui voyage --------------------------------------------------------------------------
  const CHAMPS = ['id', 'stade', 'forme', 'gardees', 'grade', 'choix', 'eveil', 'fruit', 'maitrise', 'haki'];
  const PART_PRET = 0.5; // ou en sont ceux que le Colisee prete, dans leurs evolutions
  /** Ceux qui se battront cette semaine : son equipe, sans ceux que la regle ecarte, et completee par ceux que le Colisee prete (`prete`). */
  function engages(p, loi = LOI.du()) { const l = X.lire(p).equipe.map((id) => P.membre(p, id)).filter((m) => LOI.permis(loi, m)); return [...l, ...LOI.prets(loi, l).map((id, k) => ({ ...X.monter(id, NIVEAU, PART_PRET, k), prete: true }))]; }
  /** Pourquoi son equipe ne peut pas se battre cette semaine, ou null. */
  const refus = (p, loi = LOI.du()) => LOI.refus(loi, loi.prete ? engages(p, loi) : X.lire(p).equipe.map((id) => P.membre(p, id)));
  const PAR_STYLE = 5, RARETES = Object.keys(D.RANGS), valoir = (m) => RARETES.indexOf(R.rareteAu(m.id, m.grade || 0)) * 10 + (EVOLUTIONS.max(m.id) ? 6 * (m.stade || 0) / EVOLUTIONS.max(m.id) : 3) + (m.eveil || 0) / 2 + (m.fruit ? 2 : 0) + HAKI_EVEILLE.de(m).length;
  /** La meilleure equipe de son bord qui respecte la regle : la meme partie s'il n'y en a pas. */
  function composer(p, loi = LOI.du()) {
    const l = Object.keys(D.STYLES).flatMap((s) => p.equipage.filter((m) => D.PERSOS[m.id].style === s && LOI.permis(loi, m)).sort((a, b) => valoir(b) - valoir(a)).slice(0, PAR_STYLE)), n = Math.min(R.TAILLE_EQUIPE, l.length); let mieux = null, note = 0;
    const essayer = (pris, de) => { if (pris.length === n) { const v = pris.reduce((s, m) => s + valoir(m), 0); if (v > note && !LOI.refus(loi, pris) && R.equipePermise(pris.map((m) => m.id), (id) => pris.find((m) => m.id === id).grade || 0, (id) => pris.find((m) => m.id === id).forme)) { mieux = pris; note = v; } return; } for (let k = de; k < l.length; k++) essayer([...pris, l[k]], k + 1); };
    if (n) essayer([], 0); return mieux ? { ...p, arene: { ...X.lire(p), equipe: mieux.map((m) => m.id) } } : p;
  }
  /** La couleur qu'il a gagnee et mise (exploits.js), pour que l'autre la voie aussi. Ceux que le Colisee prete n'en ont pas. */
  const couleurDe = (p, m) => { const { couleur } = m.prete ? {} : EXPLOITS.tenue(p, m.id); return couleur ? { couleur } : {}; }, halo = (couleur) => { const teinte = typeof couleur === 'string' && EXPLOITS.teinte(couleur); return teinte ? { halo: teinte } : {}; };
  /** Ce qu'on envoie de son equipe : le strict necessaire pour la refaire chez l'autre. Ni niveau, ni navire. */
  function emballer(p, loi = LOI.du()) {
    const { equipe } = X.lire(p), places = p.formation ? P.placesDe({ ...p, equipe }) : {};
    return engages(p, loi).map((m) => { const { id } = m; return { ...Object.fromEntries(CHAMPS.filter((k) => m[k] !== undefined && m[k] !== null).map((k) => [k, m[k]])), ...(places[id] ? { place: places[id] } : {}), ...HAKI_EVEILLE.porter(m, P.rayonne(p)), ...couleurDe(p, m), ...(CAUCHEMAR.actif(m) ? { cauchemar: CAUCHEMAR.actif(m) } : {}) }; }); // le cauchemar part sans son heure de fin : les deux horloges ne sont jamais d'accord
  }
  /** Un membre recu, refait a partir des donnees du jeu : ses talents et ses chiffres sont recalcules, jamais crus. null si quoi que ce soit cloche. */
  function relire(recu) {
    if (!recu || typeof recu !== 'object' || typeof recu.id !== 'string' || !Object.hasOwn(D.PERSOS, recu.id) || !D.jouable(recu.id)) return null; const { maitrise } = recu, m = { ...Object.fromEntries(CHAMPS.filter((k) => recu[k] !== undefined).map((k) => [k, recu[k]])), niveau: NIVEAU, xp: 0 };
    if (!P.membreValide(m) || (maitrise && Object.keys(maitrise).length > 12)) return null; if (m.fruit !== undefined && (typeof m.fruit !== 'string' || !FRUITIER.lire(m.fruit) || !FRUITIER.libre(m.id))) return null;
    return { ...m, dons: [...DONS.actifs(m), ...(typeof recu.cauchemar === 'string' && CAUCHEMAR.lire(recu.cauchemar) ? [CAUCHEMAR.don(recu.cauchemar)] : [])], ...(P.placeValide(recu.place) ? { place: recu.place } : {}), ...halo(recu.couleur), ...(recu.rois === true ? { rois: true } : typeof recu.eclairs === 'string' && recu.eclairs !== 'rois' && recu.eclairs !== 'aucun' && HAKI_EVEILLE.peut(m, recu.eclairs) ? { eclairs: recu.eclairs } : {}) };
  }
  /** Toute l'equipe recue, ou null : une a quatre personnes, chacune une fois, deux Souverains au plus. loi : la regle qu'elle doit suivre, si on en veut une. */
  function deballer(recue, loi = null) {
    if (!Array.isArray(recue) || !recue.length || recue.length > R.TAILLE_EQUIPE) return null; const l = recue.map(relire); if (l.some((m) => !m) || LOI.refus(loi, l)) return null; const ids = l.map((m) => m.id), fruits = l.map((m) => m.fruit).filter(Boolean);
    if (new Set(ids).size < ids.length || new Set(fruits).size < fruits.length || !R.equipePermise(ids, (id) => l.find((m) => m.id === id).grade || 0, (id) => l.find((m) => m.id === id).forme)) return null; const places = l.map((m) => m.place && m.place.join());
    return places.every(Boolean) && new Set(places).size === l.length ? l : l.map(({ place, ...m }) => m);
  }

  // --- le duel ----------------------------------------------------------------------------------------
  /** Son equipe telle qu'elle se battra ici : au niveau 40, passee par le meme chemin que celle qu'on recoit. */
  const equipe = (p, loi = LOI.du()) => deballer(JSON.parse(JSON.stringify(emballer(p, loi))));
  const MAREE = 6; // la manche ou l'eau du bassin commence a gagner le sable : on finit par se battre au milieu, et aucun duel ne s'eternise
  const COMMUN = { vagues: [], but: null, barils: 0, maree: MAREE, ordre: null, faveurs: {}, annonces: false, sansAuto: true, egal: true };
  /** Le combat, le meme chez les deux : `a` est a gauche, `b` a droite. `a` a gagne le lancer de piece : il ouvre le combat. graine : tiree du numero du duel. */
  function combat(a, b, graine, loi = LOI.du()) {
    const miroir = b.map(({ place, ...m }) => (place ? { ...m, case: [R.COLS - 1 - place[0], place[1]] } : m));
    return { ...COMMUN, ...loi.combat, ouvre: 'joueur', joueurs: a, ennemis: miroir, graine, terrain: X.TERRAINS[graine % X.TERRAINS.length], vigueur: { ...D.DIFFICULTES.houle } };
  }
  /** Lit le numero du duel : { graine, premier }. premier : le cote (0 ou 1) qui garde sa face si les deux ont choisi la meme au meme instant, voir pile_face.js. */
  const lireNumero = (duel) => ({ graine: parseInt(duel.slice(0, 7), 16), premier: parseInt(duel[7], 16) % 2 });
  /** Personne en vue : un equipage du manga au niveau 40, ramene a la force du notre, puis renforce selon le rang. { nom, combat }. */
  function bot(p, loi = LOI.du()) {
    const { pts, tirage } = lire(p), nous = equipe(p, loi), graine = FRUITIER.melanger(`${p.graine}|classe|${tirage}`) % 1e9, tous = X.bandesAu(nous, NIVEAU, graine, (m) => LOI.permis(loi, m), loi.prete  && [{ nom: loi.nomBande, ids: loi.prete }] || undefined), bons = tous.filter((x) => !LOI.refus(loi, x.gens)), l = (bons.length ? bons : X.bandesAu(nous, NIVEAU, graine)).slice(0, VARIETE), { nom, gens, rapport } = l[graine % l.length], plus = rapport * RANGS[indexDe(pts)].bot;
    return { nom, combat: { ...COMMUN, ...loi.combat, bande: true, joueurs: nous, ennemis: gens, graine, terrain: X.TERRAINS[graine % X.TERRAINS.length], vigueur: { ...D.DIFFICULTES.houle, pv: plus, atk: plus } } };
  }

  // --- les memes regles des deux cotes ------------------------------------------------------------------
  const resumer = (texte) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < texte.length; i++) { const c = texte.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  let version = null;
  /** Les forces de chacun a ce niveau : nu, promu, puis a chaque evolution. Elles viennent de puissance.js et de reglages internes a evolutions.js, que l'empreinte ne verrait pas autrement. */
  const forces = () => Object.keys(D.PERSOS).map((id) => [id, R.statsAuNiveau(id, NIVEAU, []), R.statsAuNiveau(id, NIVEAU, [], 2), EVOLUTIONS.de(id).map((f) => EVOLUTIONS.force(id, f.rang, D.PERSOS[id].rarete))]);
  /** L'empreinte des personnages et des regles de ce jeu, et la regle de la semaine. Deux joueurs ne se battent que s'ils ont la meme : sinon, leurs deux combats ne seraient pas le meme. */
  function regles() { if (!version) version = resumer(JSON.stringify([D.PERSOS, D.TECHNIQUES, D.ATTAQUES, D.NATURES, D.STYLES, B, DONS, EVOLUTIONS, POUVOIRS, TRANSE, R, NIVEAU, MAREE, RANGS, X.TERRAINS, LOI.LISTE, HAKI_EVEILLE.LISTE, CAUCHEMAR.LISTE, forces()], (_, v) => (typeof v === 'function' ? String(v) : v))).padStart(4, '0'); return `${version}${LOI.du().rang.toString(36)}`; }

  return { NIVEAU, OUVERTURE, MAREE, PALIER, TOUR, RANGS, PRIX, ACQUIS, sceller, situer, descendre, enJeu, lire, ouvert, tourner, ouvrirCoffre, visage, carte, lireCarte, signerAffiche, engages, refus, composer, signer, croiser, engager, conclure, classement, favoris, emballer, relire, deballer, equipe, combat, lireNumero, bot, resumer, regles };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof POUVOIRS !== 'undefined' ? POUVOIRS : require('./pouvoirs.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'), typeof MONDIAL !== 'undefined' ? MONDIAL : require('./mondial.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof LOI !== 'undefined' ? LOI : require('./loi.js'), typeof RENOMMEE !== 'undefined' ? RENOMMEE : require('./renommee.js'), typeof COFFRES !== 'undefined' ? COFFRES : require('./coffres.js'), typeof PAIE !== 'undefined' ? PAIE : require('./paie.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof TRANSE !== 'undefined' ? TRANSE : require('./transe.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'), typeof CAUCHEMAR !== 'undefined' ? CAUCHEMAR : require('./cauchemar.js'));
if (typeof module !== 'undefined') module.exports = CLASSE;
