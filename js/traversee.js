// La Grande Traversee : un voyage sans fin, etape par etape. Fonctions pures, sauf la sauvegarde.
var TRAVERSEE = (function (D, R, LIBRES) {
  'use strict';

  const CLE = 'localgameop.traversee.v1';
  const DEPART = 3, OFFRE_DEPART = 6, PLACES = 6, { TAILLE_EQUIPE } = R, PAS_CHEF = 4, NIVEAU_DEPART = 5;
  const RECUP = { combat: 0.22, reserve: 0.4, terre: 0.3, escale: 0.5, fuite: 0.25, plancher: 0.1 }; // parts de vie
  const NIVEAU_RUDE = 2, CHANCE_RUDE = 0.5, CHANCE_MAREE = 0.35, CHANCE_TENIR = 0.2, MAREE_DEBUT = 2;

  /** Bonus de voyage. effet : voir REGLES.FAVEURS. risque : un avantage fort contre un inconvenient. */
  const VENTS = {
    alize: { nom: 'Alizé', texte: '+12 % de dégâts.', effet: { atk: 1.12 } },
    coque: { nom: 'Coque doublée', texte: '+15 % de PV.', effet: { pv: 1.15 } },
    cordages: { nom: 'Cordages tressés', texte: '+20 % de défense.', effet: { def: 1.2 } },
    portant: { nom: 'Vent portant', texte: '+1 case de déplacement.', effet: { mouvement: 1 } },
    risee: { nom: 'Risée', texte: '+3 en vitesse : tes combattants jouent plus tôt.', effet: { vit: 3 } },
    fond: { nom: 'Lame de fond', texte: 'Pousser un ennemi contre un obstacle fait deux fois plus mal.', effet: { choc: 2 } },
    sillage: { nom: 'Dans le sillage', texte: 'Frapper dans le dos : +50 % au lieu de +30 %.', effet: { dos: 0.2 } },
    cale: { nom: 'Cale pleine', texte: '+2 élan au début de chaque combat.', effet: { elan: 2 } },
    clameur: { nom: 'Clameur', texte: 'Chaque K.O. rapporte 1 élan de plus.', effet: { elanKo: 1 } },
    large: { nom: 'Voix du large', texte: 'Toute l\'équipe récupère 3 % de ses PV à chaque tour.', effet: { regen: 0.03 } },
    sel: { nom: 'Peau de sel', texte: 'La marée et les braises ne te blessent plus.', effet: { terrain: 0 } },
    souffle: { nom: 'Dernier souffle', texte: 'Une fois par combat, un des tiens survit à un coup mortel.', effet: { survie: 1 } },
    bruine: { nom: 'Bruine', texte: 'Tes combattants commencent protégés.', effet: { etat: 'bouclier' } },
    orage: { nom: 'Pacte de l\'orage', texte: '+30 % de dégâts, mais −20 % de PV.', effet: { atk: 1.3, pv: 0.8 }, risque: true },
    ancre: { nom: 'Cœur d\'ancre', texte: '+30 % de PV et de défense, mais −1 case de déplacement.', effet: { pv: 1.3, def: 1.3, mouvement: -1 }, risque: true },
    dehors: { nom: 'Toutes voiles dehors', texte: '+4 élan au départ, mais les ennemis en ont 2 de plus.', effet: { elan: 4, elanEnnemi: 2 }, risque: true },
  };
  const MULTIPLIES = ['atk', 'pv', 'def', 'choc', 'terrain'];

  const BUTINS = {
    vent: { nom: 'Un vent', texte: 'Un bonus pour tout le voyage, au choix.' },
    renfort: { nom: 'Un renfort', texte: 'Quelqu\'un monte à bord, au choix.' },
    escale: { nom: 'Une escale', texte: 'Soigner, s\'entraîner ou prendre un vent.' },
  };

  const LIEUX = Object.fromEntries(D.BIOMES.map((b) => [b, LIBRES.noms(b)]));
  /** Les noms d'avant : une route deja sauvegardee peut encore en porter un. */
  const ANCIENS = {
    plage: ['Banc des Méduses', 'Plage Sans Pas', 'Pointe du Naufrageur'], jungle: ['Mangrove Muette', 'Bois Flotté', 'Racines Noyées'],
    port: ['Quai Fantôme', 'Radeau-Marché', 'Vieux Môle'], neige: ['Banquise Fendue', 'Dent de Givre', 'Passe Blanche'],
    ruines: ['Clocher Englouti', 'Colonnes Tièdes', 'Marches du Fond'], desert: ['Île de Sel', 'Dune Dérivante', 'Haut-Fond Sec'],
    volcan: ['Fumerolles', 'Récif Ardent', 'Bouche de Cendre'], tempete: ['Mur de Pluie', 'Œil Borgne', 'Dernière Balise'],
  };

  // --- hasard : une suite de tirages reproductible ---------------------------
  function creerDes(graine) {
    let g = graine;
    const tirer = () => { const t = R.tirage(g); g = t.graine; return t.valeur; };
    return { tirer, parmi: (l) => l[Math.floor(tirer() * l.length)], melanger: (l) => l.map((v) => [tirer(), v]).sort((a, b) => a[0] - b[0]).map((c) => c[1]), graine: () => g };
  }

  const membre = (t, id) => t.equipage.find((m) => m.id === id);
  const parRang = (max, exclus) => D.JOUABLES.filter((id) => D.PERSOS[id].rang <= max && !exclus.includes(id));
  const estChef = (etape) => etape % PAS_CHEF === 0;

  // --- depart -----------------------------------------------------------------
  function nouvelle(difficulte, graine = Date.now() % 1e9) {
    const des = creerDes(graine), offre = des.melanger(parRang(2, [])).slice(0, OFFRE_DEPART);
    return { difficulte, graine: des.graine(), etape: 1, phase: 'depart', offre, equipage: [], equipe: [], vents: [], routes: [], choix: [], prises: 0, rallies: 0, aBattre: 0 }; // rallies : ne sert plus, mais la version d'avant le demande
  }

  /** aBattre : record de cette difficulte avant le depart. */
  function embarquer(t, ids, aBattre = 0) {
    if (t.phase !== 'depart' || new Set(ids).size !== DEPART || !ids.every((id) => t.offre.includes(id))) return t;
    return preparerRoutes({ ...t, aBattre, equipage: ids.map((id) => ({ id, niveau: NIVEAU_DEPART, vie: 1 })), equipe: [...ids], offre: [] });
  }

  // --- routes -----------------------------------------------------------------
  const CALME = 4, MONTEE = 1.08; // au-dela de l'etape CALME, chaque etape renforce les ennemis de 8 % : le voyage finit toujours par finir
  /** Niveau des adversaires, proche de celui d'un equipage qui a tout gagne. */
  const niveauDe = (etape) => 3 + Math.round(etape * 1.35);
  /** Multiplicateurs des ennemis a cette etape, difficulte comprise. */
  function vigueur({ difficulte, etape }) { const d = D.DIFFICULTES[difficulte], f = MONTEE ** Math.max(0, etape - CALME); return { pv: d.pv * f, atk: d.atk * f }; }
  const nombreDe = (etape) => (etape < 3 ? 2 : etape < 7 ? 3 : 4);

  function adversaires(t, des, rude) {
    const pris = t.equipage.map((m) => m.id), niveau = niveauDe(t.etape) + (rude ? NIVEAU_RUDE : 0), n = nombreDe(t.etape), rang = t.etape < 3 ? 1 : t.etape < 9 ? 2 : 3;
    const chef = estChef(t.etape) ? des.melanger(D.JOUABLES.filter((id) => D.PERSOS[id].rang === 3 && !pris.includes(id))).slice(0, 1) : [];
    const reste = des.melanger(parRang(rang, [...pris, ...chef])), suite = reste.length >= n ? reste : [...reste, ...des.melanger(parRang(3, [...pris, ...chef, ...reste]))];
    return [...chef, ...suite.slice(0, n - chef.length)].map((id, i) => ({ id, niveau: Math.max(1, chef.length && !i ? niveau - 1 : niveau - (i > 1 ? 1 : 0)) }));
  }

  function tracer(t, des, butin, rude) {
    const biome = des.parmi(D.BIOMES), lieu = des.parmi(LIEUX[biome]), chef = estChef(t.etape), tenir = !chef && t.etape > 2 && des.tirer() < CHANCE_TENIR, maree = t.etape > 1 && des.tirer() < CHANCE_MAREE ? MAREE_DEBUT : 0;
    return { biome, lieu, rude, butin, maree, but: chef ? 'chef' : tenir ? 'tenir:4' : null, ennemis: adversaires(t, des, rude) };
  }

  /** Deux routes au choix : jamais le meme butin, et la seconde peut etre rude (plus dure, deux butins). */
  function preparerRoutes(t) {
    const des = creerDes(t.graine), butins = des.melanger(Object.keys(BUTINS).filter((b) => b !== 'renfort' || t.equipage.length < PLACES)), rude = t.etape > 1 && des.tirer() < CHANCE_RUDE;
    const routes = [tracer(t, des, butins[0], false), tracer(t, des, butins[1], rude)];
    return { ...t, routes, graine: des.graine(), phase: 'route', choix: [], prises: 0 };
  }

  // --- apres le combat ----------------------------------------------------------
  const borner = (v) => Math.min(1, Math.max(RECUP.plancher, v));

  /** Vie apres le combat : les blessures restent, la reserve se repose mieux. */
  function remettre(m, unites) {
    const u = unites.find((x) => x.camp === 'joueur' && x.id === m.id), vie = !u ? m.vie + RECUP.reserve : u.pv <= 0 ? RECUP.terre : u.pv / u.pvMax + RECUP.combat;
    return { ...m, niveau: m.niveau + 1, vie: borner(vie) };
  }

  function monterABord(t, recrues) {
    const neufs = [...new Map(recrues.map((r) => [r.id, r])).values()].filter((r) => !membre(t, r.id)).slice(0, PLACES - t.equipage.length);
    return neufs.reduce((s, r) => ({ ...s, equipage: [...s.equipage, { id: r.id, niveau: r.niveau, vie: r.vie || 0.6 }], equipe: R.equipePermise([...s.equipe, r.id]) ? [...s.equipe, r.id] : s.equipe }), t);
  }

  const ventsLibres = (t, des) => des.melanger(Object.keys(VENTS).filter((v) => !t.vents.includes(v))).map((cle) => ({ genre: 'vent', cle }));

  function proposer(t, des, butin) {
    const vents = ventsLibres(t, des), rang = t.etape < 5 ? 2 : 3;
    if (butin === 'renfort' && t.equipage.length < PLACES) return des.melanger(parRang(rang, t.equipage.map((m) => m.id))).slice(0, 3).map((id) => ({ genre: 'renfort', id, niveau: NIVEAU_DEPART + t.etape - 1 }));
    return butin === 'vent' && vents.length ? [...vents.slice(0, 3), ...SECOURS].slice(0, 3) : [...SECOURS, ...vents.slice(0, 1)];
  }

  /** fin : { unites } a la fin du combat gagne sur la route n. */
  function gagner(t, n, fin) {
    const route = t.routes[n], abord = { ...t, etape: t.etape + 1, equipage: t.equipage.map((m) => remettre(m, fin.unites)) }, des = creerDes(t.graine);
    const choix = proposer(abord, des, route.butin);
    return { ...abord, choix, prises: route.rude ? 2 : 1, graine: des.graine(), routes: [], phase: 'butin' };
  }

  const soigner = (t, part) => ({ ...t, equipage: t.equipage.map((m) => ({ ...m, vie: borner(m.vie + part) })) });
  const SECOURS = [{ genre: 'soin' }, { genre: 'exercice' }];
  const PRENDRE = {
    vent: (t, c) => ({ ...t, vents: [...t.vents, c.cle] }),
    renfort: (t, c) => monterABord(t, [{ ...c, vie: 1 }]),
    soin: (t) => soigner(t, RECUP.escale),
    exercice: (t) => ({ ...t, equipage: t.equipage.map((m) => ({ ...m, niveau: m.niveau + 1 })) }),
  };

  function prendre(t, i) {
    const c = t.choix[i]; if (t.phase !== 'butin' || !c) return t;
    const { id, cle, genre, niveau } = c, suite = PRENDRE[genre](t, { id, cle, niveau }), libres = t.choix.filter((x, k) => k !== i && (x.genre !== 'renfort' || suite.equipage.length < PLACES)), choix = libres.length ? libres : SECOURS;
    return t.prises > 1 ? { ...suite, choix, prises: t.prises - 1 } : preparerRoutes(suite);
  }

  /** Rompre le combat : tout l'equipage y laisse de la vie, et la mer change. */
  const fuir = (t) => preparerRoutes(soigner(t, -RECUP.fuite));

  /** Un combat commence : la marque reste dans la sauvegarde tant qu'il n'est pas fini. */
  const engager = (t) => ({ ...t, engage: true });
  /** Au retour dans le jeu, un combat quitte en route compte comme un combat rompu. */
  function reprendre(t) { if (!t || !t.engage) return t; const { engage, ...reste } = t; return fuir(reste); }

  // --- equipage -----------------------------------------------------------------
  function basculer(t, id) {
    if (!membre(t, id)) return t;
    if (t.equipe.includes(id)) return t.equipe.length > 1 ? { ...t, equipe: t.equipe.filter((x) => x !== id) } : t;
    return R.equipePermise([...t.equipe, id]) ? { ...t, equipe: [...t.equipe, id] } : t;
  }
  function debarquer(t, id) {
    const equipage = t.equipage.filter((m) => m.id !== id); if (!equipage.length || equipage.length === t.equipage.length) return t;
    const equipe = t.equipe.filter((x) => x !== id); return { ...t, equipage, equipe: equipe.length ? equipe : [equipage[0].id] };
  }

  /** Reunit les effets des vents. */
  const faveurs = (vents) => vents.flatMap((v) => Object.entries(VENTS[v].effet)).reduce((f, [k, v]) => ({ ...f, [k]: MULTIPLIES.includes(k) ? f[k] * v : typeof v === 'number' ? f[k] + v : v }), R.FAVEURS);

  // --- records et sauvegarde -------------------------------------------------------
  const noterRecord = (records, { difficulte, etape }) => ({ ...records, [difficulte]: Math.max(records[difficulte] || 0, etape - 1) });

  const recordBattu = ({ etape, aBattre }) => etape - 1 > aBattre;

  function valide(t) {
    const liste = Array.isArray, perso = (id) => Object.hasOwn(D.PERSOS, id), vent = (v) => Object.hasOwn(VENTS, v), entier = (n) => Number.isInteger(n) && n >= 1;
    const route = (r) => !!r && Object.hasOwn(LIEUX, r.biome) && [...LIEUX[r.biome], ...ANCIENS[r.biome]].includes(r.lieu) && Object.hasOwn(BUTINS, r.butin) && [null, 'chef', 'tenir:4'].includes(r.but) && Number.isInteger(r.maree) && liste(r.ennemis) && r.ennemis.length > 0 && r.ennemis.every((m) => m && perso(m.id) && entier(m.niveau));
    const choix = (c) => !!c && (c.genre === 'vent' ? vent(c.cle) : c.genre === 'renfort' ? perso(c.id) && entier(c.niveau) : ['soin', 'exercice'].includes(c.genre));
    return !!t && Object.hasOwn(D.DIFFICULTES, t.difficulte) && Number.isFinite(t.graine) && entier(t.etape) && Number.isInteger(t.prises) && Number.isInteger(t.aBattre)
      && liste(t.offre) && t.offre.every(perso) && liste(t.vents) && t.vents.every(vent) && liste(t.routes) && t.routes.every(route) && liste(t.choix) && t.choix.every(choix) && liste(t.equipage) && liste(t.equipe)
      && ({ depart: () => t.offre.length >= DEPART, route: () => t.routes.length === 2 && t.equipage.length > 0, butin: () => t.choix.length > 0 && t.equipage.length > 0 }[t.phase] || (() => false))()
      && t.equipage.length <= PLACES && t.equipage.every((m) => m && perso(m.id) && entier(m.niveau) && m.vie > 0 && m.vie <= 1) && t.equipe.length <= TAILLE_EQUIPE && t.equipe.every((id) => membre(t, id)) && (t.phase === 'depart' || t.equipe.length > 0);
  }

  const VIDE = { enCours: null, records: {} };
  /** Ne garde que ce qui tient debout. */
  function trier(s) { if (!s) return VIDE; const records = Object.fromEntries(Object.entries(s.records || {}).filter(([k, n]) => Object.hasOwn(D.DIFFICULTES, k) && Number.isInteger(n) && n >= 0)); return { enCours: valide(s.enCours) ? s.enCours : null, records }; }
  function charger() { try { return trier(JSON.parse(localStorage.getItem(CLE))); } catch (err) { console.warn('Traversee illisible', err); return VIDE; } }
  /** Celle d'ici et celle d'un fichier (bagages.js) : les meilleurs records des deux, et le voyage d'ici s'il y en a un. */
  function reunir(ici, venue) { try { const v = trier(venue); return { enCours: ici.enCours || v.enCours, records: Object.fromEntries([...new Set([...Object.keys(ici.records), ...Object.keys(v.records)])].map((k) => [k, Math.max(ici.records[k] || 0, v.records[k] || 0)])) }; } catch (err) { console.warn('Traversee du fichier illisible', err); return ici; } }
  function sauver(s) { try { localStorage.setItem(CLE, JSON.stringify(s)); return true; } catch (err) { console.warn('Sauvegarde impossible', err); return false; } }

  return { VENTS, BUTINS, DEPART, PLACES, TAILLE_EQUIPE, PAS_CHEF, RECUP, NIVEAU_RUDE, nouvelle, embarquer, preparerRoutes, gagner, prendre, fuir, engager, reprendre, recordBattu, basculer, debarquer, faveurs, vigueur, membre, noterRecord, valide, charger, reunir, sauver };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'));
if (typeof module !== 'undefined') module.exports = TRAVERSEE;
