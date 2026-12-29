// « A portee de main » : les prochains buts du joueur, du plus proche au plus lointain. Fonctions pures.
var BUTS = (function (D, P, N, E, DONS, MAITRISE, ABORDAGE, EVOLUTIONS, SAGA, ETOILES) {
  'use strict';

  const nomDe = (id) => D.PERSOS[id].nom, nomAttaque = (id, cle) => (cle === 'attaque' ? D.ATTAQUES[id] : D.TECHNIQUES[cle]).nom;
  /** Avancement vers un niveau, en comptant l'experience deja gagnee. */
  const versNiveau = (m, depart, but) => Math.max(0, Math.min(0.99, (m.niveau - depart + Math.min(0.95, m.xp / P.xpPour(m.niveau))) / (but - depart)));

  function renom(p) { const e = N.etape(N.renom(p)); return e.suivant ? [{ genre: 'renom', ou: 'chantier', texte: e.suivant.nom, note: `Prochain rang de renom : ${e.suivant.nom}. ${e.suivant.gain}`, detail: `${e.points}/${e.suivant.seuil}`, part: e.part }] : []; }
  function talent(p, m) {
    const { palier: but } = P.arbreDe(p, m.id).find((x) => !x.ouvert) || {}; if (!but || but > P.NIVEAU_MAX) return [];
    return [{ genre: 'talent', ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} : un talent`, detail: `niv. ${m.niveau}/${but}`, part: versNiveau(m, DONS.PALIERS.filter((n) => n <= m.niveau).pop() || 1, but) }];
  }
  function promotion(p, m) {
    const o = P.promotion(p, m); if (!o || (!o.bloque && p.ecus >= o.prix) || o.attend === 'place') return [];
    if (o.attend === 'forme') { const but = o.forme.rang, fait = m.stade || 0; return [{ genre: 'promotion', ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} : ${o.sacre ? 'devenir' : 'passer'} ${o.nom}`, detail: `${fait}/${but} évolution${but > 1 ? 's' : ''}`, part: fait / but }]; }
    if (o.attend === 'etages') return [{ genre: 'promotion', ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} : devenir ${o.nom}`, note: 'Des étages du donjon d\'Impel Down, en une seule descente.', detail: `${o.epreuve.faits}/${o.epreuve.but} étages`, part: o.epreuve.faits / o.epreuve.but }];
    if (o.attend === 'ile') return [{ genre: 'promotion', ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} : devenir ${o.nom}`, detail: `gagner ${o.epreuve.lieu}`, part: 0 }];
    return [{ genre: 'promotion', ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} : passer ${o.nom}`, ...(o.bloque ? { detail: `niv. ${m.niveau}/${o.niveau}`, part: versNiveau(m, 1, o.niveau) } : { detail: `${p.ecus}/${o.prix} berrys`, part: p.ecus / o.prix }) }];
  }
  /** Sa prochaine evolution, quand il ne lui manque plus qu'une chose : des pieces, ou le niveau. */
  function evolution(p, m) {
    const o = P.prochaineEvolution(p, m); if (!o || Boolean(o.manque) === o.tropBas) return []; const texte = `${nomDe(m.id)} évolue : ${o.nom}`;
    if (o.tropBas) return [{ genre: 'evolution', ou: 'equipage', id: m.id, texte, detail: `niv. ${m.niveau}/${o.niveau}`, part: versNiveau(m, 1, o.niveau) }];
    return [{ genre: 'evolution', ou: 'equipage', id: m.id, texte, detail: `${p.pieces || 0}/${o.prix} pièces`, part: (p.pieces || 0) / o.prix }];
  }
  const maitrises = (m) => ['attaque', ...D.PERSOS[m.id].techniques, EVOLUTIONS.attaqueDe(m)].filter(Boolean).map((cle) => ({ cle, ...MAITRISE.etape((m.maitrise || {})[cle]) })).filter((e) => e.but && e.fait > 0)
    .map((e) => ({ genre: 'maitrise', ou: 'equipage', id: m.id, texte: `${nomAttaque(m.id, e.cle)} ${MAITRISE.SIGNES[e.rang + 1]}`, note: `${nomDe(m.id)} : encore ${e.but - e.fait} réussites pour ${MAITRISE.NOMS[e.rang + 1]}.`, detail: `${e.fait}/${e.but}`, part: (e.fait - (MAITRISE.SEUILS[e.rang - 1] || 0)) / (e.but - (MAITRISE.SEUILS[e.rang - 1] || 0)) }));
  /** Ameliorations permises par le rang, mais pas encore payables. */
  const navire = (p) => Object.keys(N.AMELIORATIONS).map((cle) => ({ cle, o: N.offre(p, cle) })).filter(({ o }) => o && o.bloque && !o.bloque.startsWith('Rang')).map(({ cle, o }) => {
    const bois = (p.planches || 0) / o.planches, or = p.ecus / o.ecus; return { genre: 'navire', ou: 'chantier', texte: `Navire : ${N.AMELIORATIONS[cle].nom} ${o.niveau}`, detail: bois <= or ? `${p.planches || 0}/${o.planches} planches` : `${p.ecus}/${o.ecus} berrys`, part: Math.min(bois, or) };
  });
  const iles = (p) => D.ILES.filter((i) => p.ouvertes.includes(i.id) && (p.lieux || {})[i.id]).map((i) => ({ i, f: E.fouille(p, i.id) })).filter(({ f }) => f.faits && f.faits < f.total)
    .map(({ i, f }) => ({ genre: 'ile', ou: 'ile', id: i.id, texte: `${i.nom} fouillée`, detail: `${f.faits}/${f.total}`, part: f.faits / f.total }));

  /** Les etoiles de revanche qui restent a prendre, une fois l'histoire finie. */
  const etoiles = (p) => D.ILES.map((i) => ({ i, e: P.etoile(p, i.id) })).filter(({ e }) => e && !e.refaite).map(({ i, e }) => ({ genre: 'etoiles', ou: 'ile', id: i.id, texte: `${i.nom} : ${ETOILES.nom(e.rang)}`, detail: `niv. ${e.niveau}`, part: e.prises / ETOILES.TOTAL }));

  /** Le navire amiral a venir, puis celui qui attend au large. */
  function amiral(p) {
    const s = ABORDAGE.prochain(p); if (!s) return []; const { amiral: a, iles: n, present } = s, base = { genre: 'amiral', ou: 'mer', id: a.id, mer: a.mer }, moyen = P.niveauMoyen(p), force = P.palierA(a.niveau);
    return [present ? { ...base, texte: `Aborder ${a.nom}`, note: `${a.nom} t'attend au large. ${a.texte}`, detail: moyen >= force ? 'à ta portée' : `niv. ${moyen}/${force}`, part: Math.min(0.96, moyen / force) } : { ...base, texte: 'Un navire amiral', note: `Il paraît après ${a.apres} îles gagnées dans cette mer.`, detail: `${n}/${a.apres} îles`, part: n / a.apres }];
  }

  /** Les quinze navires a prendre, puis celui qui vient demander des comptes. */
  function chasse(p) {
    if (!SAGA.prises(p).length) return []; const { reste, attente, chasse: la } = ABORDAGE.accalmie(p), n = ABORDAGE.ACCALMIE.voiles, base = { genre: 'chasse', ou: 'mer', mer: p.ouvertes.some((id) => P.ile(id).mer === 2) ? 2 : 1 }; if (reste === n) return []; const { CHASSE: C } = ABORDAGE;
    if (reste) return [{ ...base, texte: C.battus(p) % 2 ? 'Attirer un roi des mers' : 'Attirer la Marine', note: `Au quinzième navire pris, ${C.battus(p) % 2 ? 'un roi des mers remonte' : 'la Marine envoie quelqu\'un'}. Gros butin.`, detail: `${n - reste}/${n} navires`, part: (n - reste) / n }];
    const t = C.proie(p), nom = C.nomDe(t), moyen = P.niveauMoyen(p); return [{ ...base, texte: `Battre ${nom}`, note: attente ? `${nom} arrive. Prépare ton équipe.` : `${nom} t'attend au large. Ensuite, quinze navires ressortiront.`, detail: attente ? 'dans quelques minutes' : `niv. ${moyen}/${t.niveau}`, part: attente ? 0.9 : Math.min(0.97, moyen / t.niveau) }];
  }

  /** Tous les buts en cours : { genre, texte, detail, part de 0 a 1, ou, id, note }. */
  function tous(p) { const equipe = p.equipe.map((id) => P.membre(p, id)); return [...renom(p), ...navire(p), ...iles(p), ...etoiles(p), ...amiral(p), ...chasse(p), ...equipe.flatMap((m) => [...talent(p, m), ...promotion(p, m), ...evolution(p, m), ...maitrises(m)])].filter((b) => b.part < 1); }
  /** Les plus proches, un seul par genre pour varier. */
  function proches(p, max = 3) { return tous(p).sort((a, b) => b.part - a.part).filter((b, k, l) => l.findIndex((x) => x.genre === b.genre) === k).slice(0, max); }

  // --- apres une defaite ------------------------------------------------------------
  const AVANCE_RESERVE = 3, MAX_PISTES = 3; // niveaux d'avance a partir desquels un membre en reserve merite une place
  const enumerer = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0]);
  // Une piste au plus par genre, pour que les trois proposees soient de vraies alternatives. Chacune renvoie { texte, detail, ou, id, mer } ou null.
  function pistePromotion(p, equipe) { const m = equipe.find((x) => P.promouvable(p, x)); if (!m) return null; const o = P.promotion(p, m); return { ou: 'equipage', id: m.id, texte: `${nomDe(m.id)} peut passer ${o.nom}`, detail: `${o.prix} berrys` }; }
  function pisteEvolution(p, equipe) { const l = equipe.map((m) => ({ m, o: P.prochaineEvolution(p, m) })).filter(({ o }) => o && o.possible)[0]; return l ? { ou: 'equipage', id: l.m.id, texte: `${nomDe(l.m.id)} peut évoluer : ${l.o.nom}`, detail: `${l.o.prix} pièces` } : null; }
  function pisteTalents(equipe) { const l = equipe.filter(P.talentsLibres); return l.length ? { ou: 'equipage', id: l[0].id, texte: `Talents à choisir : ${enumerer(l.map((m) => nomDe(m.id)))}`, detail: 'gratuit' } : null; }
  function pisteReserve(p, equipe) {
    const faible = Math.min(...equipe.map((m) => m.niveau)), frais = p.equipage.filter((m) => !p.equipe.includes(m.id)).sort((a, b) => b.niveau - a.niveau)[0];
    return frais && frais.niveau >= faible + AVANCE_RESERVE ? { ou: 'equipage', id: frais.id, texte: `${nomDe(frais.id)} attend en réserve`, detail: `niv. ${frais.niveau}` } : null;
  }
  function pisteNavire(p) { const [pose] = Object.keys(N.AMELIORATIONS).map((cle) => ({ cle, o: N.offre(p, cle) })).filter(({ o }) => o && !o.bloque); return pose ? { ou: 'chantier', texte: `Navire : ${N.AMELIORATIONS[pose.cle].nom}`, detail: `${pose.o.ecus} berrys` } : null; }
  const pisteIle = (p, ile) => { if (!ile) return null; const f = E.fouille(p, ile); return f.faits < f.total ? { ou: 'ile', id: ile, texte: 'Débarquer et fouiller l\'île', detail: 'berrys et planches' } : null; };
  const pisteMer = (p) => (SAGA.prises(p).length && ABORDAGE.accalmie(p).reste ? { ou: 'mer', mer: p.ouvertes.some((id) => P.ile(id).mer === 2) ? 2 : 1, texte: 'Aborder une voile', detail: 'expérience et berrys' } : null);
  /** Ce qui rend plus fort tout de suite, du plus utile au moins utile. Rien d'impayable. ile : celle ou l'on vient de perdre, s'il y en a une. */
  function pistes(p, ile = null) {
    const equipe = p.equipe.map((id) => P.membre(p, id));
    return [pisteEvolution(p, equipe), pistePromotion(p, equipe), pisteTalents(equipe), pisteReserve(p, equipe), pisteNavire(p), pisteIle(p, ile), pisteMer(p)].filter(Boolean).slice(0, MAX_PISTES);
  }

  return { tous, proches, pistes };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof MAITRISE !== 'undefined' ? MAITRISE : require('./maitrise.js'), typeof ABORDAGE !== 'undefined' ? ABORDAGE : require('./abordage.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SAGA !== 'undefined' ? SAGA : require('./saga.js'), typeof ETOILES !== 'undefined' ? ETOILES : require('./etoiles.js'));
if (typeof module !== 'undefined') module.exports = BUTS;
