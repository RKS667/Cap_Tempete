// Dons permanents d'un combattant : ses talents, voir talents.js, et les marques des champions ennemis.
// Une cle designe un don : « luffy:2b » pour un talent, « c_vif » pour une marque.
var DONS = (function (D, B, TALENTS, EVOLUTIONS, POUVOIRS, FRUITIER, ROKUSHIKI, HAKI_EVEILLE, CAUCHEMAR, EMPLETTES) {
  'use strict';

  const PALIERS = [5, 10, 17, 27, 40, 55, 70], ANCIENS_PALIERS = [5, 10, 16, 23, 30], VERSION = 2, // ANCIENS_PALIERS : ceux d'avant, quand l'histoire finissait au niveau 43 ; voir garder
    COTES = ['a', 'b'];

  // --- ce qu'un don peut changer, et comment le dire -------------------------------------------
  const pct = (v) => Math.round(Math.abs(v) * 100) + ' %', nomEtat = (k) => B.ETATS[k].nom, noms = (l) => l.map(nomEtat).join(' et '), plusieurs = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const facteur = (quoi) => (v) => (v > 1 ? `+${pct(v - 1)} ${quoi}` : `${pct(1 - v)} ${quoi} en moins`), NATURES = { feu: 'de feu', foudre: 'de foudre', lame: 'de lame', tir: 'de tir', choc: 'de choc', souffle: 'de souffle' };
  const armes = (r) => r.natures.map((n) => NATURES[n]).join(' et ');
  const QUAND = {
    toujours: () => '', moitie: () => ' sous la moitié de ses PV', loin: () => ' à 3 cases ou plus', contact: () => ' au contact', entoure: () => ' avec un allié à côté', seul: () => ' sans allié à côté',
    ciblePleine: () => ' sur une cible indemne', cibleMalade: () => ' sur une cible qui a un malus', cibleFaible: () => ' sur une cible sous 40 % de PV', superieur: () => ' contre un rang supérieur au sien', grand: () => ' contre une Légende ou un Souverain', fruit: () => ' contre les mangeurs de fruit du démon',
    contre: (r) => ` contre ${r.qui}`, nature: (r) => ` avec ses attaques ${armes(r)}`, simple: () => ' avec son attaque simple', technique: () => ' avec ses techniques', trophee: () => ' à chaque K.O. de sa main, trois fois au plus', vengeance: () => ' par allié tombé',
  };
  const direInflige = (r) => (r.si === 'blesse' ? `Plus il est blessé, plus il frappe fort : jusqu'à +${pct(r.facteur - 1)}` : `+${pct(r.facteur - 1)} de dégâts${QUAND[r.si](r)}`);
  const direSubit = (r) => (r.si === 'nature' ? `${pct(1 - r.facteur)} de dégâts en moins des attaques ${armes(r)}` : `${pct(1 - r.facteur)} de dégâts reçus en moins${QUAND[r.si](r)}`);
  const POSER = { brule: 'fait brûler', saigne: 'fait saigner', ralenti: 'ralentit', affaibli: 'affaiblit', brise: 'brise la défense', sonne: 'peut sonner' };
  const SI_ART = { cibleFaible: ' sur une cible sous 40 % de PV', ciblePleine: ' sur une cible indemne', cibleMalade: ' sur une cible qui a un malus', loin: ' à 3 cases ou plus', contact: ' au contact', moitie: ' sous la moitié de ses PV', dos: ' dans le dos', premiere: ' la première fois', foule: ' par ennemi touché en plus' };
  /** Ce qui change dans une technique, en clair. */
  function direArt(a, t = {}) {
    return [a.puissance && `+${pct(a.puissance - 1)} de dégâts`, a.si && `+${pct(a.facteur - 1)} de dégâts${SI_ART[a.si]}`, a.perce && `ignore ${pct(a.perce)} de la défense`, a.portee && `+${plusieurs(a.portee, 'case')} de portée`, a.cout && `coûte ${-a.cout} élan de moins`, a.gratuite && 'gratuite la première fois', a.pousse && `repousse de ${plusieurs(a.pousse, 'case')} de plus`, a.attire && `attire de ${plusieurs(a.attire, 'case')}`, a.etat && (POSER[a.etat] || `rend aussi ${nomEtat(a.etat)}`), a.efface && (t.puissance ? 'efface les bonus de la cible' : 'efface aussi les malus'), a.rend && `rend ${pct(a.rend)} des PV ${t.pacte ? 'aux alliés touchés' : 'de plus'}`, a.vol && `rend ${pct(a.vol)} des dégâts en PV`, a.prime && `rend ${a.prime} élan si elle met K.O.`, a.siens && `puis ${nomEtat(a.siens)}`].filter(Boolean).join(', ');
  }

  // neutre : valeur sans don. f : les valeurs se multiplient. l : listes mises bout a bout. haut : la plus grande compte seule. Le reste s'ajoute, ou vaut vrai.
  // regle : lue par bonus.js comme une force de plus. art : change une technique, voir armer.
  const f = (dire) => ({ neutre: 1, f: true, dire }), n = (dire) => ({ neutre: 0, dire }), haut = (dire) => ({ neutre: 0, haut: true, dire }), oui = (phrase) => ({ neutre: false, dire: () => phrase }), l = (dire) => ({ neutre: [], l: true, dire }), regle = (dire) => ({ regle: true, dire });
  const EFFETS = {
    pv: f(facteur('de PV')), atk: f(facteur('d\'attaque')), def: f(facteur('de défense')), choc: f(facteur('de dégâts en projetant contre un obstacle')), soins: f(facteur('de PV rendus par ses soins')), garde: f((v) => `En garde, il encaisse encore ${pct(1 - v)} de dégâts en moins`),
    vit: n((v) => `+${v} en vitesse`), mouvement: n((v) => `+${plusieurs(v, 'case')} de déplacement`), portee: n((v) => `+${v} de portée pour son attaque simple`), dos: n((v) => `Encore ${pct(v)} de dégâts en plus dans le dos`),
    epines: n((v) => `Renvoie ${pct(v)} des dégâts reçus au contact`), vol: n((v) => `Récupère ${pct(v)} des dégâts infligés`), regen: n((v) => `Récupère ${String(Math.round(v * 1000) / 10).replace('.', ',')} % de ses PV à chaque tour`), soinKo: n((v) => `Récupère ${pct(v)} de ses PV à chaque K.O.`),
    elan: n((v) => `+${v} élan pour l'équipe au début du combat`), elanKo: n((v) => `+${v} élan de plus à chaque K.O.`), sursaut: haut((v) => `Une fois par combat, se relève avec ${pct(v)} de ses PV`), soigne: n((v) => `Rend ${pct(v)} de leurs PV à ses voisins à chaque tour`),
    eclat: n((v) => `Son attaque simple touche aussi les voisins de la cible, à ${pct(v)}`), poussee: n((v) => `Son attaque simple repousse de ${plusieurs(v, 'case')}`), seconde: n((v) => `Sous ${pct(v)} de ses PV, il se déchaîne`), phases: haut((v) => `Se bat en ${v} phases, une par tiers de ses PV`),
    vole: oui('Passe par-dessus les obstacles, l\'eau et les gens'), nage: oui('Ne perd rien en tombant à l\'eau'), sol: oui('Ne craint ni les braises ni la marée'), enchaine: oui('Une fois par combat, rejoue juste après un K.O.'), rois: oui('Au début du combat, plie les rangs inférieurs : Affaiblis, ou Sonnés s\'ils sont bien plus faibles'),
    depart: l((v) => `Commence chaque combat ${noms(v)}`), retour: l((v) => `Redevient ${noms(v)} toutes les 3 manches`), pose: l((v) => `Son attaque simple ${v.map((k) => POSER[k]).join(' et ')}`),
    inflige: regle(direInflige), subit: regle(direSubit), immunise: regle((v) => `Jamais ${noms(v)}`), vigilant: regle(() => 'Le frapper de dos ou de flanc ne donne aucun bonus'), inebranlable: regle(() => 'Impossible à repousser'),
    aura: regle((v) => `Les alliés à côté de lui font +${pct(v - 1)} de dégâts`), abrite: regle((v) => `Les alliés à côté de lui reçoivent ${pct(1 - v)} de dégâts en moins`), donPlus: regle(() => 'Les bonus qu\'il donne durent un tour de plus'),
    art1: { art: 0, dire: direArt }, art2: { art: 1, dire: direArt },
  };
  const FUSIONNES = Object.entries(EFFETS).filter(([, x]) => 'neutre' in x), NEUTRE = Object.freeze(Object.fromEntries(FUSIONNES.map(([k, x]) => [k, x.neutre])));

  const artDe = (id, k) => D.TECHNIQUES[D.PERSOS[id].techniques[EFFETS[k].art]];
  /** « +8 % d'attaque, +3 en vitesse. Commence chaque combat Rapide. » */
  function raconter(effet, id) {
    const phrases = Object.entries(effet).map(([k, v]) => (EFFETS[k].art === undefined ? EFFETS[k].dire(v) : `${artDe(id, k).nom} : ${EFFETS[k].dire(v, artDe(id, k))}`)), courts = phrases.filter((p) => /^[+\d]/.test(p)), longs = phrases.filter((p) => !courts.includes(p));
    return [courts.join(', '), ...longs].filter(Boolean).map((p) => (p.endsWith('.') ? p : p + '.')).join(' ');
  }

  // --- champions : un adversaire marque, plus dangereux et mieux paye ----------------------------
  const MARQUES = {
    c_cuirasse: { nom: 'Cuirassé', texte: '+30 % de PV, +15 % de défense.', effet: { pv: 1.3, def: 1.15 }, couleur: '#9fc4d8' },
    c_enrage: { nom: 'Enragé', texte: '+18 % d\'attaque, commence Galvanisé.', effet: { atk: 1.18, depart: ['elan'] }, couleur: '#ff8a5c' },
    c_vif: { nom: 'Vif', texte: 'Joue plus tôt et court plus loin.', effet: { vit: 5, mouvement: 1 }, couleur: '#8ff0d0' },
    c_epineux: { nom: 'Épineux', texte: 'Renvoie 25 % des dégâts reçus au contact. Frappe-le de loin.', effet: { epines: 0.25 }, couleur: '#d9a0ff' },
    c_vorace: { nom: 'Vorace', texte: 'Récupère 30 % des dégâts qu\'il inflige.', effet: { vol: 0.3 }, couleur: '#ff7f9b' },
    c_grand: { nom: 'Grand chef', texte: 'Sous la moitié de ses PV, il se déchaîne : Galvanisé, Protégé et +2 élan pour son camp.', effet: { seconde: 0.5 }, couleur: '#ff5c4a' },
    c_increvable: { nom: 'Increvable', texte: 'Se relève une fois, avec la moitié de ses PV et en colère.', effet: { sursaut: 0.5 }, couleur: '#ffd76a' },
    c_trois: { nom: 'Trois phases', texte: 'À chaque tiers de ses PV, il change d\'allure, perd ses malus et frappe plus fort. Aucun coup ne saute une phase.', effet: { phases: 3 }, couleur: '#ff5c4a' }, // seulement pour ceux de phases.js
  };
  const AU_HASARD = Object.keys(MARQUES).filter((m) => m !== 'c_trois'); // celles qu'on peut donner a n'importe qui

  // --- betes de mer : des mini-boss, voir monstres.js ---------------------------------------------
  const FAUVES = { b_geante: { nom: 'Géante', texte: 'Plus du double de PV, impossible à repousser, chez elle dans l\'eau. Se déchaîne sous la moitié de ses PV.', effet: { pv: 2.3, atk: 1.12, nage: true, inebranlable: true, seconde: 0.5 }, couleur: '#6fd6ff' } };

  // --- lire et reunir ---------------------------------------------------------------------------
  const FICHES = Object.fromEntries(Object.entries(TALENTS).flatMap(([id, a]) => a.flatMap((palier, i) => palier.map((t, k) => [`${id}:${i + 1}${COTES[k]}`, { ...t, texte: raconter(t.effet, id) }]))));
  // Une forme est un don comme un autre : « luffy@gear2 ». Ce que valent ses evolutions aussi : « luffy+3 ». Voir evolutions.js.
  const FORMES = Object.fromEntries(Object.entries(EVOLUTIONS.PAR_PERSO).flatMap(([id, l]) => l.flatMap((f) => { const force = EVOLUTIONS.force(id, f.rang, D.PERSOS[id].rarete); return [...(f.effet ? [[`${id}@${f.cle}`, { nom: f.nom, effet: f.effet, texte: raconter(f.effet, id) }]] : []), ...(force ? [[`${id}+${f.rang}`, { nom: `Évolution ${f.rang}`, effet: force, texte: raconter(force, id) }]] : [])]; })));
  const pouvoir = (cle) => { const x = POUVOIRS.lire(cle); return x && { nom: x.nom, texte: x.texte, effet: {} }; };
  const FRUITS = Object.fromEntries(FRUITIER.CLES.map((cle) => { const { nom, effet } = FRUITIER.lire(cle); return [FRUITIER.don(cle), { nom, effet, texte: raconter(effet) }]; })); // les fruits du demon manges en cours de route
  const ARTS = Object.fromEntries(ROKUSHIKI.CLES.map((cle) => { const { nom, effet } = ROKUSHIKI.lire(cle); return [ROKUSHIKI.don(cle), { nom, effet, texte: raconter(effet) }]; })); // les ameliorations d'Enies Lobby, le temps d'un essai
  const BIENFAITS = Object.fromEntries([HAKI_EVEILLE, CAUCHEMAR, EMPLETTES].flatMap((M) => M.CLES.map((cle) => { const { nom, effet = {}, genre } = M.lire(cle); return [M.don(cle), { nom, effet: genre === 'equipage' ? {} : effet, texte: M.dire ? M.dire(cle, raconter) : raconter(effet) }]; }))), estBienfait = (cle) => Object.hasOwn(BIENFAITS, cle); // ce que les donjons des iles laissent a quelqu'un : un Haki eveille pour toujours, un cauchemar pour un jour ; et ce qu'on achete en ville, pour quelques combats
  const lire = (cle) => FICHES[cle] || MARQUES[cle] || FAUVES[cle] || FORMES[cle] || FRUITS[cle] || ARTS[cle] || BIENFAITS[cle] || pouvoir(cle), estTalent = (cle) => Object.hasOwn(FICHES, cle), effets = (cles) => (cles || []).map(lire).filter(Boolean);

  /** Additionne les effets d'une liste de cles. */
  function reunir(cles) {
    const liste = effets(cles); if (!liste.length) return NEUTRE;
    return Object.fromEntries(FUSIONNES.map(([k, x]) => [k, liste.map((t) => t.effet[k]).filter((v) => v !== undefined).reduce((s, v) => (x.f ? s * v : x.haut ? Math.max(s, v) : x.l ? [...new Set([...s, ...v])] : typeof v === 'number' ? s + v : v), x.neutre)]));
  }
  /** Les effets que bonus.js lit comme des forces de plus : [{ nom, inflige, subit, ... }]. */
  const regles = (cles) => effets(cles).map((t) => ({ nom: t.nom, ...Object.fromEntries(Object.entries(t.effet).filter(([k]) => EFFETS[k].regle)) })).filter((r) => Object.keys(r).length > 1);

  const plus = (t, a, k) => (a[k] ? { [k]: (t[k] || 0) + a[k] } : {}), fois = (t, a, k) => (a[k] && t[k] ? { [k]: t[k] * a[k] } : {});
  const joindre = (t, a, k, v) => (a[k] ? { [k]: [...(t[k] || []), v] } : {});
  /**
   * Une technique changee par un talent. aussi : etats poses en plus du sien. siens : ceux qu'il se donne. si : ses degats en plus sous condition, au nom du talent.
   * perce : part de defense ignoree. vol : part des degats qu'il recupere. prime : elan rendu sur un K.O. attire : cases vers lui. rend : PV rendus en plus.
   */
  const forger = (t, a) => ({
    ...t, ...['portee', 'pousse', 'cout', 'vol', 'prime', 'attire', 'perce'].reduce((o, k) => ({ ...o, ...plus(t, a, k) }), {}), ...fois(t, a, 'puissance'), ...(a.etat ? { aussi: [...(t.aussi || []), a.etat] } : {}),
    ...joindre(t, a, 'siens', a.siens), ...joindre(t, a, 'si', { nom: a.nom, si: a.si, facteur: a.facteur }), ...(a.gratuite ? { gratuite: true } : {}), ...(a.efface ? { efface: true, ...(t.soin ? { purge: true } : {}) } : {}), ...(a.rend ? (t.soin ? { soin: t.soin + a.rend } : { rend: (t.rend || 0) + a.rend }) : {}),
  });
  /** Les attaques apprises en ville, parmi ces dons : la cle du don est aussi celle de l'attaque. */
  const lecons = (cles) => (cles || []).filter((c) => EMPLETTES.lecon(c));
  /** Attaques de `id` changees par ces dons : { cle: technique }. null si rien ne change, pour ne rien copier. Une attaque simple qui soigne ne pousse pas et ne pose rien : elle touche les siens. */
  function armer(id, cles) {
    const liste = effets(cles), somme = reunir(cles), arts = [0, 1].map((i) => liste.filter((t) => t.effet['art' + (i + 1)]).map((t) => ({ ...t.effet['art' + (i + 1)], nom: t.nom }))), simple = somme.pose.length || somme.poussee, apprises = Object.fromEntries(lecons(cles).map((c) => [c, EMPLETTES.lecon(c)]));
    const base = D.ATTAQUES[id], soigne = base.forme === 'soin'; if (!simple && somme.soins === 1 && !arts.flat().length && !(soigne && somme.portee)) return Object.keys(apprises).length ? apprises : null;
    const gagnees = (cles || []).filter((c) => c.startsWith(`${id}@`)).map((c) => EVOLUTIONS.attaqueDe({ id, forme: c.slice(id.length + 1) })).filter(Boolean);
    const siennes = [...D.PERSOS[id].techniques, ...gagnees].map((cle, i) => { const t = (arts[i] || []).reduce(forger, D.TECHNIQUES[cle]); return [cle, t.soin && somme.soins !== 1 ? { ...t, soin: t.soin * somme.soins } : t]; });
    return { ...apprises, ...Object.fromEntries(siennes), ...(soigne ? { attaque: { ...base, soin: base.soin * somme.soins, portee: base.portee + somme.portee } } : simple || base.secours ? { attaque: { ...base, ...(base.secours ? { soin: base.soin * somme.soins } : {}), ...(simple ? { aussi: somme.pose } : {}), ...(somme.poussee ? { pousse: somme.poussee } : {}) } } : {}) };
  }

  // --- l'arbre d'un membre ----------------------------------------------------------------------
  /** Paliers d'un perso : [{ palier, ouvert, eveille, choix: ['1a', '1b'], pris }]. Eveille : les deux talents comptent ; un eveil par double, sur les cinq premiers paliers. */
  const arbre = (id, niveau, choix = [], eveil = 0) => TALENTS[id].map((l, i) => {
    const cles = l.map((_, k) => i + 1 + COTES[k]), pris = cles.find((c) => choix.includes(c)) || null, ouvert = niveau >= PALIERS[i] || Boolean(pris && niveau >= ANCIENS_PALIERS[i]); // un talent choisi quand son palier etait plus bas reste acquis
    return { palier: PALIERS[i], ouvert, eveille: eveil > i, choix: cles, pris };
  });
  /** Quelqu'un d'une partie d'avant : les talents que son niveau lui ouvrait deja lui restent. Sans choix de sa part, le premier des deux. */
  const garder = (m) => ({ ...m, choix: [...(m.choix || []), ...ANCIENS_PALIERS.flatMap((n, i) => (m.niveau >= n && m.niveau < PALIERS[i] && !(m.choix || []).some((c) => c[0] === String(i + 1)) ? [`${i + 1}a`] : []))] });
  /** Nombre de talents que l'on peut encore choisir. */
  const aChoisir = (id, niveau, choix, eveil) => arbre(id, niveau, choix, eveil).filter((p) => p.ouvert && !p.pris && !p.eveille).length;
  /** Cles des talents qui comptent au combat, de son pouvoir unique, de ses evolutions, de la forme portee, du fruit qu'il a mange, de ses Hakis eveilles et de son cauchemar, tant qu'il dure. */
  const bienfaits = (m) => [...HAKI_EVEILLE.de(m).map(HAKI_EVEILLE.don), ...CAUCHEMAR.dons(m), ...EMPLETTES.dons(m, Boolean(passifDe(m)))];
  /** Son passif a lui, ou null : la plupart des Recrues, Veterans et Elites n'en ont pas, et peuvent en acheter un pour un jour. */
  function passifDe({ id, grade }) { return id ? POUVOIRS.cleDe(id, EVOLUTIONS.sacre({ id, grade })) : null; }
  const actifs = ({ id, niveau, choix, eveil, stade, forme, grade, fruit, haki, cauchemar, emplettes }) => [...[passifDe({ id, grade })].filter(Boolean), ...arbre(id, niveau, choix, eveil).filter((p) => p.ouvert).flatMap((p) => (p.eveille ? p.choix : [p.pris].filter(Boolean))).map((c) => `${id}:${c}`), ...EVOLUTIONS.dons({ id, stade, forme }), ...(fruit ? [FRUITIER.don(fruit)] : []), ...bienfaits({ id, grade, haki, cauchemar, emplettes })];
  const choixValide = (l) => Array.isArray(l) && l.every((c) => typeof c === 'string' && /^[1-7][ab]$/.test(c)) && new Set(l.map((c) => c[0])).size === l.length;

  // Talents d'avant la version 9 : un arbre par style. On garde le palier et le cote que le joueur avait choisis.
  const ANCIENS = ('p_cuir p_poings p_belier p_oursin p_releve p_appetit p_rempart p_fureur p_titan p_colere l_fil l_vif l_revers l_soif l_foulee l_riposte l_grace l_garde l_maitre l_serment '
    + 'r_visee r_froid r_allonge r_baume r_malin r_leger r_ombre r_faille r_genie r_ruse').split(' ');
  const traduire = (cles) => [...new Set((cles || []).map((c) => ANCIENS.indexOf(c)).filter((i) => i >= 0).map((i) => (1 + Math.floor(i % 10 / 2)) + COTES[i % 2]))];

  return { NEUTRE, PALIERS, VERSION, garder, EFFETS, MARQUES, AU_HASARD, FAUVES, lire, estTalent, reunir, regles, lecons, passifDe, armer, arbre, aChoisir, actifs, bienfaits, estBienfait, choixValide, traduire };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof TALENTS !== 'undefined' ? TALENTS : require('./talents.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof POUVOIRS !== 'undefined' ? POUVOIRS : require('./pouvoirs.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ROKUSHIKI !== 'undefined' ? ROKUSHIKI : require('./rokushiki.js'), typeof HAKI_EVEILLE !== 'undefined' ? HAKI_EVEILLE : require('./haki_eveille.js'), typeof CAUCHEMAR !== 'undefined' ? CAUCHEMAR : require('./cauchemar.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'));
if (typeof module !== 'undefined') module.exports = DONS;
