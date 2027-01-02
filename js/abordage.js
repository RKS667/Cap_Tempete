// Rencontres en mer : deux voiles croisent toujours dans les parages, et les navires amiraux gardent les ordres de bord. Fonctions pures.
// p.abordages : { faits, amiraux, vague, chasses, revers }. revers : { id, fois }, combien de fois l'amiral d'ici nous a battus. vague : { prises, reprise, proie }, ce qui a ete pris depuis la derniere accalmie, l'heure ou quelqu'un vient demander des comptes, et qui : voir chasse.js. p.ordre : l'ordre de bord choisi. Les amiraux sont dans archipel.js.
var ABORDAGE = (function (D, R, P, N, ARENES, DONS, CAP, SAGA, DANGER, CHASSE) {
  'use strict';

  const VOISINES = 5, CANONS_DOUBLES = 2, NIVEAU_DEUX_CANONS = 8, PART_AMIRAL = 1.3, MANCHE_NAUFRAGE = 12, ECART_VOILES = 100, PORTS = 3, CHASSEURS = DONS.AU_HASARD.filter((m) => m !== 'c_grand');
  // ecus, planches et part : ce que rapporte un danger moyen. Le danger du navire les multiplie, voir danger.js.
  const PIECES = 15; // les pieces d'evolution d'un navire ordinaire, toujours les memes, facile ou non
  const PRIME_AMIRAL = { planches: 12, pieces: 45 }; // un amiral ne paie jamais moins que ca, meme quand l'equipe le domine : trois navires ordinaires
  const GENRES = {
    marchand: { nom: 'Navire marchand', texte: 'Cales pleines, équipage nerveux. De l\'or, surtout.', ecart: -1, ecus: [40, 13], planches: 3, part: 0.85, livree: { teinte: '#c0953c', embleme: 'aucun' }, rang: 1 },
    chasseur: { nom: 'Chasseur de primes', texte: 'C\'est lui qui te cherche. Son capitaine est un champion.', ecart: 1, ecus: [34, 11], planches: 5, part: 0.85, champion: true, livree: { teinte: '#54607a', embleme: 'etoile' }, rang: 1 },
    poudriere: { nom: 'Poudrière flottante', texte: 'Des barils jusque dans les hamacs. Vise bien.', ecart: 0, ecus: [34, 11], planches: 5, part: 0.85, barils: 1, livree: { teinte: '#b5371f', embleme: 'eclair' }, rang: 0 },
  };
  const NOMS = [['Le Goéland', 'La Chandelle', 'Le Tonneau', 'La Dérive', 'Le Hareng', 'La Marmite', 'Le Cormoran', 'La Semelle', 'Le Rasoir', 'La Girouette', 'Le Gourdin', 'La Mandoline'], ['Borgne', 'en Retard', 'sans Fond', 'de Travers', 'qui Grince', 'de Minuit', 'du Dimanche', 'sans Scrupule', 'à Crédit', 'du Bout du Monde']];

  // Quinze voiles prises, et plus personne n'ose sortir du port : la mer reste vide dix minutes, a l'horloge du joueur, que le jeu soit ouvert ou non. Puis vient la chasse, et les voiles ne ressortent qu'une fois qu'elle est battue. Les amiraux ne comptent pas.
  const ACCALMIE = Object.freeze({ voiles: 15, pause: 10 * 60 * 1000 });

  // Un amiral du Nouveau Monde finit par faiblir a force de nous battre, comme les chefs de ses iles, voir PARTIE.faiblesse : on ne reste jamais coince. part : ce qu'il perd a chaque fois ; fois : combien de fois au plus. Ceux de la premiere mer n'ont pas ete durcis.
  const LASSITUDE = { part: 0.12, fois: 7 };

  const etatDe = (p) => p.abordages || { faits: 0, amiraux: [] };
  const reversDe = (p, id) => { const { revers: r } = etatDe(p); return r && r.id === id ? r.fois : 0; }, sUse = (v) => Boolean(v.amiral) && v.mer === P.NOUVEAU_MONDE;
  const lasser = (ennemis, defaites) => { const n = Math.min(LASSITUDE.fois, P.faiblesse(defaites)); return n ? DANGER.durcir(ennemis, 1 - LASSITUDE.part * n) : ennemis; };
  /** Vrai si notre derniere defaite l'a fait faiblir, lui ou celui qui nous traque. */
  const aFaibli = (p, v) => P.faiblit(v.chasse ? CHASSE.revers(p) : reversDe(p, v.id));
  /** Cet amiral vient de nous battre : une defaite de plus a son compte. */
  const ceder = (p, v) => (sUse(v) ? { ...p, abordages: { ...etatDe(p), revers: { id: v.id, fois: reversDe(p, v.id) + 1 } } } : p);
  /** Ce qui reste a prendre avant l'accalmie, ou combien de temps elle dure encore, en ms, ou si la chasse est la : { reste, attente, chasse }. Une horloge reculee n'enferme personne : au-dela d'une pause entiere, l'attente est finie. */
  function accalmie(p, maintenant = Date.now()) {
    const { prises = 0, reprise = 0 } = etatDe(p).vague || {}; if (prises < ACCALMIE.voiles) return { reste: ACCALMIE.voiles - prises, attente: 0, chasse: false };
    const attente = reprise - maintenant; const encore = attente > 0 && attente <= ACCALMIE.pause; return { reste: 0, attente: encore ? attente : 0, chasse: !encore };
  }
  /** Une voile de plus est prise. A la quinzieme, on sait qui viendra. */
  function compter(p, maintenant, danger) { const prises = ACCALMIE.voiles - accalmie(p, maintenant).reste + 1; return prises >= ACCALMIE.voiles ? { prises: ACCALMIE.voiles, reprise: maintenant + ACCALMIE.pause, proie: CHASSE.appeler(p, danger) } : { prises, reprise: 0 }; }
  const brouiller = (texte) => [...texte].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  /** Des a coudre : meme graine, memes tirages. */
  function des(graine) { let g = graine; const de = (n) => { const t = R.tirage(g); g = t.graine; return Math.floor(t.valeur * n); }; return { de, parmi: (l) => l[de(l.length)] }; }
  const melanger = (l, d) => l.map((v) => ({ v, cle: d.de(1e6) })).sort((a, b) => a.cle - b.cle).map((x) => x.v);

  /** Adversaires d'une voile : la moitie au moins manque a l'equipage, le plus grade commande. */
  function equipage(p, niveau, genre, d) {
    const rang = niveau < 3 ? 1 : niveau < 10 ? 2 : 3, taille = niveau < 4 ? 2 : niveau < 17 ? 3 : 3 + d.de(2), l = melanger(D.JOUABLES.filter((id) => D.PERSOS[id].rang <= rang && id !== p.capitaine), d);
    const absents = l.filter((id) => !P.possede(p, id)).slice(0, Math.ceil(taille / 2)), ids = [...absents, ...l.filter((id) => !absents.includes(id))].slice(0, taille).sort((a, b) => D.PERSOS[b].rang - D.PERSOS[a].rang), marque = GENRES[genre].champion && niveau > 3 ? d.parmi(CHASSEURS) : null;
    return ids.map((id, k) => { const n = Math.max(1, niveau - (k ? 1 : 0)); return { ...P.marquer({ id, niveau: n }, k ? null : marque, k + d.de(2)), grade: P.gradeAttendu(id, n) }; });
  }

  /** Les iles autour desquelles on croise du monde : la derniere gagnee de cette mer et les prochaines a vivre. Sur une mer de cinq ecrans, un navire a l'autre bout ne se voit jamais. */
  function parages(p, mer) {
    const l = D.ILES.filter((i) => i.mer === mer && p.ouvertes.includes(i.id)), prise = [...p.gagnees].reverse().find((id) => l.some((i) => i.id === id)), reste = l.filter((i) => !p.gagnees.includes(i.id)).sort((a, b) => a.niveau - b.niveau).map((i) => i.id);
    return [...(prise ? [prise] : []), ...reste].slice(0, PORTS);
  }
  /** Place libre dans ces parages, avec un peu de hasard. pris : places des autres voiles. genre : 'voile' ou 'amiral', selon la taille de l'etiquette. */
  function mouiller(p, mer, d, pris, genre) {
    const loin = (a) => pris.every((b) => Math.hypot((a[0] - b[0]) * CAP.PX, (a[1] - b[1]) * CAP.PY) > ECART_VOILES), l = CAP.libres([...P.connues(p, mer), ...CAP.recifs(D.MERS[mer].murs)], p.ouvertes, CAP.ETIQUETTE[genre], parages(p, mer)); return d.parmi((l.some(loin) ? l.filter(loin) : l).slice(0, VOISINES));
  }

  function voile(p, mer, k, pris) {
    const e = etatDe(p), d = des(brouiller([p.capitaine, mer, k, e.faits, ...p.gagnees].join())), genre = k ? d.parmi(['chasseur', 'poudriere']) : 'marchand', g = GENRES[genre], niveau = Math.min(P.PALIERS.plafond, Math.max(1, P.palierAuLarge(p, mer) + g.ecart)), lieu = mouiller(p, mer, d, pris, 'voile'), nom = `${d.parmi(NOMS[0])} ${d.parmi(NOMS[1])}`, durs = equipage(p, niveau, genre, d).map((m) => P.aguerrir(m, P.hakiAuLarge(p, mer))), ennemis = DANGER.alleger(durs), danger = { ...DANGER.mesurer(p, ennemis), prix: DANGER.mesurer(p, durs).prix }, payer = (n) => DANGER.payer(n, danger);
    return { id: `v${k}`, mer, genre, nom, sorte: g.nom, texte: g.texte, x: lieu[0], y: lieu[1], niveau, ennemis, danger, ecus: payer(g.ecus[0] + niveau * g.ecus[1]), planches: payer(g.planches), pieces: PIECES, part: DANGER.partDe(g.part, danger), livree: g.livree, rang: g.rang + (mer - 1), graine: d.de(1e9) };
  }

  /** Le prochain amiral de cette mer, des que l'equipage y a gagne assez d'iles. */
  function amiral(p, mer) {
    const a = D.AMIRAUX.find((x) => x.mer === mer && !etatDe(p).amiraux.includes(x.id)); if (!a || SAGA.prises(p).filter((id) => P.ile(id).mer === mer).length < a.apres) return null;
    const force = P.palierA(a.niveau), flotte = a.ennemis.map((id, k) => { const niveau = force - (k ? 1 : 0); return { ...P.marquer({ id, niveau }, k ? null : a.marque, k), grade: P.gradeAttendu(id, niveau) }; }), ennemis = mer === P.NOUVEAU_MONDE ? lasser(DANGER.relever(p, flotte, P.LA_BAS.amiral, force), reversDe(p, a.id)) : flotte;
    const danger = DANGER.mesurer(p, ennemis), payer = (n) => Math.max(n, DANGER.payer(n, danger)), [x, y] = mouiller(p, mer, des(brouiller(a.id + p.ouvertes.length)), [], 'amiral'); return { ...a, x, y, livree: { teinte: a.livree[0], embleme: a.livree[1] }, rang: 3, niveau: force, genre: 'amiral', amiral: true, sorte: 'Navire amiral', ennemis, danger, ecus: payer(P.auPrix(a.prime, a.niveau)), planches: payer(PRIME_AMIRAL.planches), pieces: payer(PRIME_AMIRAL.pieces), part: PART_AMIRAL };
  }

  /** Le prochain amiral a prendre : { amiral, iles, present }, ou null s'il n'y en a plus ou que sa mer est encore fermee. iles : iles gagnees dans sa mer. */
  function prochain(p) {
    const a = D.AMIRAUX.find((x) => !etatDe(p).amiraux.includes(x.id)); if (!a || !p.ouvertes.some((id) => P.ile(id).mer === a.mer)) return null; const iles = SAGA.prises(p).filter((id) => P.ile(id).mer === a.mer).length; return { amiral: a, iles, present: iles >= a.apres };
  }

  /** Navires a aborder dans cette mer. Le large reste vide jusqu'a la premiere ile gagnee, et pendant une accalmie : seul un amiral y croise encore. Puis vient la chasse, seule elle aussi. */
  function voiles(p, mer, maintenant = Date.now()) {
    if (!SAGA.prises(p).length) return [];
    const a = amiral(p, mer), lieu = (v) => [v.x, v.y], pris = a ? [lieu(a)] : [], { reste, chasse } = accalmie(p, maintenant); if (chasse) { const [x, y] = mouiller(p, mer, des(brouiller(`chasse${CHASSE.battus(p)}${p.gagnees.length}`)), pris, 'amiral'); return [{ ...CHASSE.batir(p), x, y }, ...(a ? [a] : [])]; }
    const un = voile(p, mer, 0, pris), deux = voile(p, mer, 1, [...pris, lieu(un)]); return [...[un, deux].slice(0, reste), ...(a ? [a] : [])];
  }

  /** Reglages du combat, a donner a REGLES.creerCombat. Les canons du chantier arment aussi ton pont. Passe la manche du naufrage, les coques prennent l'eau : rien ne traine. */
  function combat(p, v) {
    if (v.chasse) return CHASSE.combat(p, v); const canons = [N.niveauDe(p, 'canons') >= CANONS_DOUBLES ? 2 : 1, v.niveau >= NIVEAU_DEUX_CANONS ? 2 : 1];
    return { joueurs: p.equipe.map((id) => P.combattant(p, id)), ennemis: v.ennemis, haki: P.hakiAuLarge(p, v.mer), boss: Boolean(v.amiral), vagues: [], but: 'chef', barils: 0, maree: MANCHE_NAUFRAGE, faveurs: N.faveurs(p), ordre: p.ordre || null, large: true, biome: v.amiral ? 'largesoir' : 'large', livrees: [N.couleurs(p), v.livree], terrain: v.amiral ? ARENES.lire(v.pont) : ARENES.pont({ graine: v.graine, canons, barils: (GENRES[v.genre] || {}).barils }) };
  }

  /** Victoire en mer. Un amiral laisse son ordre de bord ; la chasse battue, quinze navires ressortent. Renvoie { partie, bilan }. */
  function vaincre(p, v, { etat }, maintenant = Date.now()) {
    const { partie, bilan } = P.escarmouche(p, v.ennemis, { etat, ecus: v.ecus, planches: v.planches, part: v.part }), e = etatDe(p), abordages = { ...e, faits: e.faits + 1, ...(v.amiral ? { amiraux: [...e.amiraux, v.id] } : v.chasse ? { chasses: CHASSE.battus(p) + 1, vus: [v.qui, ...(e.vus || [])].slice(0, 2), vague: { prises: 0, reprise: 0 } } : { vague: compter(partie, maintenant, DANGER.sansRepit(P.auPalier(p, P.palierAuLarge(p)), v.ennemis)) }) };
    const apres = { ...partie, abordages, ...(v.amiral && !p.ordre ? { ordre: v.ordre } : {}) }; const offertes = v.amiral ? P.OFFERTES.amiral : v.offertes || 0; return { partie: P.gagnerPieces(P.offrir(apres, offertes), v.pieces), bilan: { ...bilan, offertes, pieces: v.pieces, ordre: v.amiral ? v.ordre : null, ...(v.chasse ? { mots: v.chasse === 'roi' ? `${v.nom} replonge, et l'eau s'éclaircit. Les navires ressortent du port.` : `${v.nom} vire de bord. Les navires ressortent du port : quinze de plus à prendre.` } : {}), renom: [N.renom(p), N.renom(apres)] } };
  }

  // --- ordres de bord -------------------------------------------------------------------
  /** Ordres pris aux amiraux, dans l'ordre des prises. */
  const ordres = (p) => etatDe(p).amiraux.map((id) => D.AMIRAUX.find((a) => a.id === id).ordre);
  const choisirOrdre = (p, cle) => (ordres(p).includes(cle) ? { ...p, ordre: cle } : p);

  return { GENRES, ACCALMIE, CHASSE, LASSITUDE, sUse, ceder, aFaibli, accalmie, voiles, prochain, combat, vaincre, ordres, choisirOrdre };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof CAP !== 'undefined' ? CAP : require('./cap.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof CHASSE !== 'undefined' ? CHASSE : require('./chasse.js'));
if (typeof module !== 'undefined') module.exports = ABORDAGE;
