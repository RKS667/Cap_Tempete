// Moteur des recits d'ile : conditions, dialogues, choix, effets et quetes. Fonctions pures ; toutes les paroles sont dans les donnees de l'ile.
// p.recits[ile] : faits deja arrives. p.sac : objets de quete. Une ile : { gens, objets, scenes, quetes } (voir js/iles/).
var RECIT = (function (D, P, APTITUDES, BORD, CHOEUR, PRIME, FLOTTE, ROULEMENT) {
  'use strict';

  const faitsDe = (p, ile) => (p.recits || {})[ile] || [], sacDe = (p) => p.sac || [];
  // p.lieux[ile] : ce qui est ouvert ou fouille pour de bon. Les iles redessinees ont garde les noms de l'ancien plan (C1, X1...) : elles notent « n:C1 »,
  // pour qu'une ancienne partie y trouve des coffres pleins, et que la version d'avant retrouve les siens. Le renom compte les deux.
  const MARQUE = 'n:', marqueDe = (I) => (I && I.redessinee ? MARQUE : ''), brut = (p, ile) => (p.lieux || {})[ile] || [];
  function lieuxDe(I, p, ile) { const m = marqueDe(I), l = brut(p, ile); return m ? l.filter((cle) => cle.startsWith(m)).map((cle) => cle.slice(m.length)) : l; }
  const noterLieu = (I, p, ile, cle) => ({ ...p, lieux: { ...p.lieux, [ile]: [...new Set([...brut(p, ile), marqueDe(I) + cle])] } });

  // --- conditions -----------------------------------------------------------------
  // « fait », « !fait », ou « genre:valeur » : sac, avec (a bord), equipe (sur l'ile), don, ile (gagnee), niveau. Une liste dans la liste : il suffit d'une seule de ses conditions.
  // chef (capitaine en ce moment), prime (au moins tant de berrys).
  const TESTS = {
    chef: (p, x) => p.equipe[0] === x, prime: (p, x) => PRIME.de(p) >= Number(x), sac: (p, x) => sacDe(p).includes(x), avec: (p, x) => P.possede(p, x), equipe: (p, x) => p.equipe.includes(x), don: (p, x) => Boolean(APTITUDES.porteur(p, x)),
    battu: (p, x) => Boolean(p.escale) && p.escale.battus.includes(x), // « battu:duelliste » : vaincu pendant cette visite
    ile: (p, x) => p.gagnees.includes(x), niveau: (p, x) => P.niveauMoyen(p) >= Number(x), nombre: (p, x) => p.equipe.length >= Number(x), // combien ils sont sur l'ile, capitaine compris
    sorti: (p, x, ile) => ROULEMENT.sorti(p, ile, x), tour: (p, x, ile) => ROULEMENT.faits(p, ile).includes(x), // « sorti:prime/3 » : dehors en ce moment ; « tour:prime_3_pris » : fait pendant ce tour, voir roulement.js
    recit: (p, x) => { const [ile, fait] = x.split('/'); return faitsDe(p, ile).includes(fait); }, // « recit:fonderie/pedro » : un fait vecu sur une autre ile
  };
  function vraie(p, ile, condition) {
    if (Array.isArray(condition)) return condition.some((c) => vraie(p, ile, c));
    const non = condition[0] === '!', corps = non ? condition.slice(1) : condition, [genre, valeur] = corps.split(':');
    if (valeur !== undefined && !Object.hasOwn(TESTS, genre)) throw new Error('Condition inconnue : ' + condition);
    return (valeur === undefined ? faitsDe(p, ile).includes(corps) : TESTS[genre](p, valeur, ile)) !== non;
  }
  const vrai = (p, ile, si = []) => si.every((c) => vraie(p, ile, c));

  // --- dialogues --------------------------------------------------------------------
  const nomDe = (id) => D.PERSOS[id].nom, remplir = (p, texte) => texte.replaceAll('{capitaine}', nomDe(p.equipe[0]));
  /** L'habitant `qui`, tel qu'on le voit en ce moment. masque : { si, nom, id }, ce que l'on voit de lui tant que `si` est vrai. */
  function visage(I, p, ile, qui) { const g = I.gens[qui]; return g && g.masque && vrai(p, ile, g.masque.si) ? { ...g, ...g.masque } : g; }
  /** Une page dite par quelqu'un : { id, nom, texte }. id : portrait. Une ligne de texte seule est dite par la personne a qui l'on parle. { recit } : le narrateur, sans nom ni portrait. */
  function page(I, p, ile, cle, x) {
    if (x.recit) return { id: null, nom: '', texte: remplir(p, x.recit) };
    const l = typeof x === 'string' ? { texte: x } : x, qui = l.qui || cle, g = visage(I, p, ile, qui);
    if (l.abord) return { id: P.imageDe(p, qui), nom: l.nom || nomDe(qui), texte: remplir(p, l.texte) }; // de l'equipage : son image a lui, meme si un habitant porte le meme nom
    return { id: g ? g.id : !D.PERSOS[qui] ? null : p.equipe.includes(qui) ? P.imageDe(p, qui) : qui, nom: l.nom || (g ? g.nom : D.PERSOS[qui] ? nomDe(qui) : ''), texte: remplir(p, l.texte) };
  }
  /** Un membre d'equipage ne parle que s'il est la. Un habitant de l'ile, meme connu par ailleurs, est toujours chez lui. */
  const presente = (I, p, ile) => (x) => typeof x === 'string' || (vrai(p, ile, x.si) && (!D.PERSOS[x.qui] || Boolean(I.gens[x.qui]) || p.equipe.includes(x.qui)));
  /** { choeur: 'cle' } : la replique de l'equipage, dite par qui est la. Voir choeur.js. */
  const voix = (p, x) => (x.choeur ? CHOEUR.voix(p, x.choeur, x.combien || 1).map((l) => ({ ...l, abord: true })) : [x]);
  const pages = (I, p, ile, cle, dit = []) => dit.filter(presente(I, p, ile)).flatMap((x) => voix(p, x)).map((x) => page(I, p, ile, cle, x));

  /** Ce que `cle` a a dire maintenant : { rang, pages, choix: [{ nom, rang }], signe, titre }, ou null. rang : la variante, a rendre a `conclure`. */
  function scene(I, p, ile, cle) {
    const l = I.scenes[cle]; if (!l) return null; const rang = l.findIndex((v) => vrai(p, ile, v.si)); if (rang < 0) return null; const v = l[rang];
    return { rang, titre: I.gens[cle] ? visage(I, p, ile, cle).nom : v.titre || '', signe: v.signe || '', neuve: Boolean(v.puis || (v.choix || []).some((c) => c.puis)), pages: pages(I, p, ile, cle, v.dit), choix: (v.choix || []).map((c, k) => ({ nom: c.nom, rang: k, si: c.si })).filter((c) => vrai(p, ile, c.si)).map(({ nom, rang: k }) => ({ nom, rang: k })) };
  }

  // --- effets -------------------------------------------------------------------------
  const DU_TOUR = 'tour:', duTour = (f) => f.startsWith(DU_TOUR);
  /** Note des faits, pour toujours ; « tour:xxx », pour ce tour de la ville seulement. */
  function noter(p, ile, faits) { const q = ROULEMENT.noter(p, ile, faits.filter(duTour).map((f) => f.slice(DU_TOUR.length))), l = faits.filter((f) => !duTour(f)); return l.length ? { ...q, recits: { ...q.recits, [ile]: [...new Set([...faitsDe(q, ile), ...l])] } } : q; }
  const dire = ({ ecus, planches, xp }) => [ecus && `+${ecus} berrys`, planches && `+${planches} planche${planches > 1 ? 's' : ''}`, xp && `+${xp} XP`].filter(Boolean).join(', ');
  const direPieces = (n) => `+${n} pièces d'évolution`;
  /** Ce que vaut une quete, en parts, au niveau de l'ile : assez pour se sentir payer, sans vider l'interet des coffres. */
  function salaire(ile, parts) { const n = P.ile(ile).niveau, rond = (x) => Math.round(x / 5) * 5; return { ecus: rond(P.auPrix(parts * (10 + 3 * n), n)), xp: rond(parts * (12 + 4 * n)), ...(parts > 2 ? { planches: 1 + Math.floor(n / 10) } : {}) }; }
  const MENEURS = 4, niveauDesForts = (p) => { const l = p.equipage.map((m) => m.niveau).sort((a, b) => b - a).slice(0, MENEURS); return l.reduce((s, n) => s + n, 0) / l.length; }; // ses plus forts, meme restes a bord
  /** Ce qui suit un dialogue. Une scene ou l'accueil d'une recrue laisse la place a ce qui vient derriere : un combat, un lieu, ou une autre scene. */
  const apres = (b, s) => ({ ...b, suite: b.suite && (b.suite.scene || b.suite.embarque) ? { ...b.suite, puis: apres({ suite: b.suite.puis }, s).suite } : s });
  /** Le lieu ou mene une suite, meme s'il faut d'abord jouer une scene. Rien si l'on reste sur place. */
  const destination = (s) => (!s ? null : s.aller || destination(s.puis));
  // Chaque effet recoit le bilan { p, notes, payes, montees, recrues, suite, son } et renvoie le suivant.
  const EFFETS = {
    fait: (b, x, { ile }) => ({ ...b, p: noter(b.p, ile, [].concat(x)) }),
    sac: (b, x, { I }) => ({ ...b, p: { ...b.p, sac: [...new Set([...sacDe(b.p), x])] }, notes: [...b.notes, `Dans le sac : ${I.objets[x].nom}`], son: 'recrue' }),
    rend: (b, x) => ({ ...b, p: { ...b.p, sac: sacDe(b.p).filter((o) => o !== x) } }),
    gain: (b, x) => { const r = P.trouver(b.p, x); return { ...b, p: r.partie, payes: [...b.payes, ...r.payes], montees: [...b.montees, ...r.montees], notes: [...b.notes, dire(x)], son: 'cristal' }; },
    paie: (b, x, contexte) => EFFETS.gain(b, salaire(contexte.ile, x), contexte),
    solde: (b, x, contexte) => EFFETS.gain(b, { ecus: Math.round(P.paieAu(niveauDesForts(b.p)) * x / 5) * 5 }, contexte), // en combats : ce que paient les villes suit le joueur, pas l'ile
    recrue: (b, x, { effet }) => { const { p, neuf, eveil, pieces } = P.accueillir(b.p, x, Math.max(effet.niveau || 1, P.niveauMoyen(b.p) - 1)); return neuf ? apres({ ...b, p, recrues: [...b.recrues, x], notes: [...b.notes, `${nomDe(x)} rejoint l'équipage`], son: 'recrue' }, { embarque: x }) : { ...b, p, notes: [...b.notes, `${nomDe(x)} est déjà à bord : ${eveil ? `éveil ${eveil} sur ${P.EVEIL_MAX}, ` : ''}${direPieces(pieces)}`], son: 'recrue' }; },
    pieces: (b, x) => { const n = (x === 'equipe' ? b.p.equipe : [x]).reduce((s, id) => s + P.CADEAUX[D.PERSOS[id].rarete], 0); return { ...b, p: P.gagnerPieces(b.p, n), notes: [...b.notes, direPieces(n)], son: 'cristal' }; }, // selon sa rarete ; « equipe » : de chacun de l'equipe
    lieu: (b, x, { I, ile }) => ({ ...b, p: noterLieu(I, b.p, ile, x) }),
    piece: (b, x) => (BORD.possede(b.p, x) ? b : { ...b, p: BORD.trouver(b.p, x), notes: [...b.notes, `Pièce de navire : ${BORD.PIECES[x].nom}`], son: 'recrue' }),
    ouvre: (b, x) => ({ ...b, p: { ...b.p, ouvertes: [...new Set([...b.p.ouvertes, x])] } }),
    prime: (b, x) => (x > PRIME.de(b.p) ? { ...b, p: PRIME.relever(b.p, x), notes: [...b.notes, `Prime : ${PRIME.ecrire(x)} berrys`] } : b),
    navire: (b, x) => ({ ...b, p: FLOTTE.prendre(b.p, x), notes: [...b.notes, `Ton nouveau navire : ${FLOTTE.NAVIRES[x].nom}`], son: 'recrue' }), // celui que l'histoire donne : tout l'equipage monte a bord
    entrain: (b) => (b.p.escale && !b.p.escale.entrain ? { ...b, p: { ...b.p, escale: { ...b.p.escale, entrain: true } }, notes: [...b.notes, '+1 élan aux combats de cette escale'], son: 'soin' } : b), // un bol de soupe vaut un feu de camp
    son: (b, x) => ({ ...b, son: x }), combat: (b, x) => apres(b, { combat: x }), ecran: (b, x) => apres(b, { ecran: x }), boutique: (b, x) => apres(b, { boutique: x }), avis: (b) => apres(b, { avis: true }), partir: (b) => apres(b, { partir: true }), // l'histoire emporte le capitaine : retour a la carte
    aller: (b, x) => apres(b, { aller: x }), scene: (b, x) => apres({ ...b, p: { ...b.p, attente: [...new Set([...(b.p.attente || []), x])] } }, { scene: x }), // en attente jusqu'a ce qu'elle soit jouee : fermer le jeu ne la perd pas
  };
  /** Applique une liste d'effets. L'experience d'un recit ne se gagne qu'une fois : elle ne fond pas avec le niveau. */
  function appliquer(I, p, ile, effets = []) {
    return effets.reduce((b, effet) => { const [genre] = Object.keys(effet); if (!Object.hasOwn(EFFETS, genre)) throw new Error('Effet inconnu : ' + genre); return EFFETS[genre](b, effet[genre], { I, ile, effet }); }, { p, notes: [], payes: [], montees: [], recrues: [], suite: null, son: '' });
  }
  /** Sans choix : effets de la variante, une fois ses pages lues. Avec : effets de la reponse choisie. Renvoie le bilan et les pages de reponse. */
  function conclure(I, p, ile, cle, rang, choix = null) {
    const v = I.scenes[cle][rang], c = choix === null ? null : (v.choix || [])[choix], possible = c ? vrai(p, ile, c.si) : choix === null && vrai(p, ile, v.si);
    return { ...appliquer(I, p, ile, possible ? (c || v).puis : []), pages: possible && c ? pages(I, p, ile, cle, c.dit) : [] };
  }

  // --- quetes ---------------------------------------------------------------------------
  /** Journal : [{ cle, nom, genre, etat: 'cachee' | 'en cours' | 'finie', texte, ou, fin, faites, total }]. Une etape deja faite dans le desordre est comptee et sautee. */
  /** Le texte d'une etape. {n} : combien de ses conditions sont deja remplies, pour les choses a retrouver. compte : les faits a compter, si ce ne sont pas les conditions elles-memes. */
  const texteDe = (p, ile, e) => e.texte.replace('{n}', () => String((e.compte || e.fin).filter((c) => vraie(p, ile, c)).length));
  /** Ce que montre la fleche d'une etape : un objet, ou, dans une liste [fait, objet], le premier dont il manque le fait. */
  const viser = (p, ile, { ou }) => (Array.isArray(ou) ? (ou.find(([fait]) => !vrai(p, ile, [fait])) || ou[ou.length - 1])[1] : ou || null);
  function quetes(I, p, ile) {
    return I.quetes.map((q) => {
      const faites = q.etapes.map((e) => vrai(p, ile, e.fin)), k = faites.indexOf(false), e = q.etapes[k];
      return { cle: q.cle, nom: q.nom, genre: q.genre, ...(q.ville ? { ville: true } : {}), etat: k < 0 ? 'finie' : vrai(p, ile, q.si) ? 'en cours' : 'cachee', texte: e ? texteDe(p, ile, e) : q.bilan, ou: e ? viser(p, ile, e) : null, fin: e ? e.fin.flat() : [], faites: faites.filter(Boolean).length, total: faites.length };
    });
  }
  const principale = (I) => I.quetes.find((q) => q.genre === 'principale');
  /** L'etape que l'histoire demande avant d'affronter le gardien, ou rien si elle mene deja a lui. */
  function avantGardien(I, p, ile) { const { etapes } = principale(I), k = etapes.findIndex((e) => e.fin.flat().includes('ile:' + ile)), e = etapes.slice(0, k).find((x) => !vrai(p, ile, x.fin)); return e ? texteDe(p, ile, e) : ''; }
  /** Vrai quand l'histoire de l'ile est vecue jusqu'au bout. */
  const contee = (I, p, ile) => principale(I).etapes.every((e) => vrai(p, ile, e.fin));
  /** Les quetes tout juste finies entrent au palmares de l'equipage, une fois pour toutes, et chacune vaut une tournee. Renvoie { p, finies }. */
  function solder(I, p, ile) { const deja = p.quetes || [], finies = quetes(I, p, ile).filter((q) => q.etat === 'finie' && !q.muette && !deja.includes(`${ile}:${q.cle}`)); return { p: finies.length ? P.offrir({ ...p, quetes: [...deja, ...finies.map((q) => `${ile}:${q.cle}`)] }, finies.filter((q) => q.tournee !== false).length * P.OFFERTES.quete) : p, finies }; }
  /** Quete a suivre : la principale d'abord, sinon la premiere en cours. */
  const suivie = (I, p, ile) => { const l = quetes(I, p, ile).filter((q) => q.etat === 'en cours'); return l.find((q) => q.genre === 'principale') || l[0] || null; };

  return { destination, vrai, salaire, faitsDe, noter, lieuxDe, noterLieu, visage, scene, conclure, appliquer, quetes, suivie, solder, avantGardien, contee };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof APTITUDES !== 'undefined' ? APTITUDES : require('./aptitudes.js'), typeof BORD !== 'undefined' ? BORD : require('./bord.js'), typeof CHOEUR !== 'undefined' ? CHOEUR : require('./choeur.js'), typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof FLOTTE !== 'undefined' ? FLOTTE : require('./flotte.js'), typeof ROULEMENT !== 'undefined' ? ROULEMENT : require('./roulement.js'));
if (typeof module !== 'undefined') module.exports = RECIT;
