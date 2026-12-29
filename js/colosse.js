// Le boss de la semaine : un Souverain geant, le meme pour tous les joueurs, qu'on ne bat presque jamais. On se bat dix manches, et l'on compte les degats. Regles pures ; l'ecran est dans assaut.js.
// L'equipe est celle du classe, au niveau 40, sans le navire : seuls les choix comptent, et les potes se comparent a armes egales. p.colosse : { n (la semaine), record, pris (les paliers payes cette semaine), sommet (le plus de paliers jamais pris en une semaine) }.
var COLOSSE = (function (D, R, P, CLASSE, SAISON, X, EXPLOITS, NOUVEAUTES) {
  'use strict';

  const MANCHES = 10, TAILLE = 2.1, CORIACE = 12, HARGNE = 1.55; // ce qui multiplie ses PV et ses coups ; mesures : recherche/52-log-pose.md
  /** Un Souverain par semaine, l'un apres l'autre. ile : ou l'on se bat, sur les lieux du gardien. */
  const LISTE = [
    { id: 'xebec', ile: 'oeil', lieu: 'Là où était God Valley', texte: 'L\'île a disparu des cartes. Pas la tempête, ni celui qui l\'a mise en colère.' },
    { id: 'kaido', ile: 'forge', lieu: 'Onigashima', texte: 'Il est tombé du ciel, et c\'est l\'île qui a eu mal. Il s\'ennuie. Il t\'attend.' },
    { id: 'big_mom', ile: 'fonderie', lieu: 'Whole Cake Island', texte: 'Le gâteau n\'est pas arrivé. Personne n\'ose le lui dire. Elle a déjà mangé le quai.' },
    { id: 'barbe_blanche', ile: 'bastion', lieu: 'Marineford', texte: 'Il tient debout depuis toujours. La mer penche un peu quand il lève le bras.' },
    { id: 'harald', ile: 'col', lieu: 'Elbaf', texte: 'Le roi des géants ne se met pas en garde. Il a la politesse de prévenir.' },
    { id: 'garp', ile: 'bastion', lieu: 'Marineford', texte: 'Il a posé ses gâteaux secs. C\'est très mauvais signe.' },
    { id: 'shanks', ile: 'col', lieu: 'Elbaf', texte: 'Il rit, il t\'offre à boire, et il te demande si tu es sûr de toi.' },
    { id: 'teach', ile: 'gueule', lieu: 'Impel Down', texte: 'Il rit aussi. Mais lui ne t\'offre rien.' },
    { id: 'roger', ile: 'lanterne', lieu: 'Loguetown', texte: 'La place où tout a fini. Ce soir, on dirait que tout recommence.' },
    { id: 'imu', ile: 'citadelle', lieu: 'Enies Lobby', texte: 'Personne n\'est assis sur ce trône. Tout le monde le sait. Baisse les yeux.' },
    { id: 'oden', ile: 'quilles', lieu: 'Wano', texte: 'Il danse au milieu de la rue. Il te salue, il rit, puis il sort les deux sabres.' },
    { id: 'joyboy', ile: 'balise', lieu: 'Egghead', texte: 'Il rit. Derrière lui, un géant de fer a relevé la tête. Ça bat, dans ta poitrine.' },
  ];
  /** Les paliers : la part de ses PV qu'il faut lui prendre, et ce que cela paie, une fois par semaine. */
  const PALIERS = [
    { part: 0.05, nom: 'Une égratignure', gain: { ecus: 4, pieces: 12, offertes: 1 } }, { part: 0.12, nom: 'Il t\'a remarqué', gain: { ecus: 6, pieces: 18, offertes: 1 } }, { part: 0.25, nom: 'Il recule', gain: { ecus: 8, pieces: 26, offertes: 2 } }, { part: 0.42, nom: 'Il pose un genou', gain: { ecus: 10, pieces: 36, offertes: 3 } }, { part: 0.65, nom: 'La mer s\'en souviendra', gain: { ecus: 14, pieces: 50, offertes: 4 } },
  ];
  const semaine = (ms) => SAISON.semaine(ms), entier = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max;
  /** Un nouveau personnage prend la place pendant sa semaine (nouveautes.js) ; sinon, chacun son tour. */
  const duJour = (ms) => { const neuf = NOUVEAUTES.duMoment(ms); return LISTE.find((x) => x.id === neuf) || LISTE[semaine(ms) % LISTE.length]; };
  /** Le monstre lui-meme : au niveau de tous, toutes ses evolutions, tous ses talents, et deux tours par manche (seul). */
  const monstre = (ms) => ({ ...X.monter(duJour(ms).id, CLASSE.NIVEAU, 1, 0), coriace: CORIACE, masse: CORIACE, hargne: HARGNE, carrure: TAILLE, seul: true });
  let retenu = null; // ses PV ne changent pas de la semaine : on ne les calcule qu'une fois
  function pvMax(ms) { const n = semaine(ms); if (!retenu || retenu.n !== n) retenu = { n, pv: R.creerCombat({ joueurs: [X.monter('luffy', CLASSE.NIVEAU, 0, 0)], ennemis: [monstre(ms)], graine: 1, vigueur: { ...D.DIFFICULTES.houle } }).unites.find((u) => u.camp === 'ennemi').pvMax }; return retenu.pv; }
  /** Ce qu'en dit la partie, a la semaine d'aujourd'hui. */
  function lire(p, ms) {
    const c = p.colosse || {}, n = semaine(ms), ici = c.n === n; return { n, record: ici && entier(c.record) ? Math.min(c.record, pvMax(ms)) : 0, pris: ici && entier(c.pris, PALIERS.length) ? c.pris : 0, sommet: entier(c.sommet, PALIERS.length) ? c.sommet : 0 };
  }
  const ranger = (p, plus, ms) => ({ ...p, colosse: { ...lire(p, ms), ...plus } });
  /** L'equipe qui se bat : celle du PVP, sans lui-meme, et sans la regle de la semaine du classe. */
  const equipe = (p, ms) => CLASSE.equipe(p, {}).filter((m) => m.id !== duJour(ms).id).map((m) => { const { couleur } = EXPLOITS.tenue(p, m.id); return couleur ? { ...m, halo: EXPLOITS.teinte(couleur) } : m; });
  /** Le meme combat pour tous : meme terrain, meme hasard au depart. */
  const combat = (p, ms) => ({ joueurs: equipe(p, ms), ennemis: [monstre(ms)], boss: true, vagues: [], but: `tenir:${MANCHES}`, enjeu: 'colosse', barils: 0, faveurs: {}, ordre: null, annonces: true, graine: 7001 + semaine(ms) * 131, terrain: X.TERRAINS[semaine(ms) % X.TERRAINS.length], vigueur: { ...D.DIFFICULTES.houle } });
  const degatsDe = (etat) => { const u = etat.unites.find((x) => x.camp === 'ennemi' && x.uid === 'e0'); return u ? Math.max(0, Math.round(u.pvMax - Math.max(0, u.pv))) : 0; };
  const palierDe = (degats, ms) => PALIERS.filter((x) => degats >= Math.ceil(x.part * pvMax(ms))).length;
  /** L'assaut est fini, debout ou non : les degats comptent, et chaque palier atteint se paie une fois dans la semaine. Renvoie { p, degats, record, avant, pris, neufs, gain, payes }. */
  function conclure(p0, etat, ms) {
    const l = lire(p0, ms), degats = degatsDe(etat), pris = Math.max(l.pris, palierDe(degats, ms)), neufs = PALIERS.slice(l.pris, pris), niveau = P.niveauRevanche(p0), gain = neufs.reduce((s, x) => ({ ecus: s.ecus + Math.round((40 + 13 * niveau) * x.gain.ecus / 10) * 10, pieces: s.pieces + x.gain.pieces, offertes: s.offertes + x.gain.offertes }), { ecus: 0, pieces: 0, offertes: 0 });
    const p1 = ranger(p0, { record: Math.max(l.record, degats), pris, sommet: Math.max(l.sommet, pris) }, ms), v = gain.ecus ? P.trouver(p1, { ecus: gain.ecus, planches: 0 }) : { partie: p1, payes: [] }; return { p: P.gagnerPieces(P.offrir(v.partie, gain.offertes), gain.pieces), degats, record: degats > l.record, avant: l.record, pris, neufs, gain, payes: v.payes };
  }
  /** Ce qu'on montre aux autres : { n, d }, ou rien. CLASSE.carte le lit aussi, directement dans la partie. */
  const annonce = (p, ms) => { const l = lire(p, ms); return l.record ? { n: l.n, d: l.record } : null; };
  /** L'annonce d'un autre joueur, relue : ses degats de cette semaine, ou 0. Personne ne peut annoncer plus que les PV du monstre. */
  const relire = (a, ms) => (a && typeof a === 'object' && a.n === semaine(ms) && entier(a.d, pvMax(ms)) ? a.d : 0);
  /** Le classement de la semaine : nous, et ceux des relais. lignes : MONDIAL.suivre ; [{ id, nom, degats, moi, carte }]. */
  function classement(p, lignes, ms) { const c = CLASSE.lire(p), moi = lire(p, ms).record; return [...lignes.filter((x) => x.id !== c.id && x.carte && x.carte.assaut).map((x) => ({ id: x.id, nom: x.nom, degats: relire(x.carte.assaut, ms), carte: CLASSE.lireCarte(x.carte, x.gagnes), moi: false })).filter((x) => x.degats), ...(moi ? [{ id: c.id, nom: c.nom || 'Toi', degats: moi, carte: CLASSE.lireCarte(CLASSE.carte(p), Infinity), moi: true }] : [])].sort((a, b) => b.degats - a.degats); }

  return { MANCHES, LISTE, PALIERS, CORIACE, HARGNE, duJour, semaine, monstre, pvMax, lire, ranger, equipe, combat, degatsDe, palierDe, conclure, annonce, relire, classement };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof NOUVEAUTES !== 'undefined' ? NOUVEAUTES : require('./nouveautes.js'));
if (typeof module !== 'undefined') module.exports = COLOSSE;
