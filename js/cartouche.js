// Autour de la carte marine : le ratelier du bas (mers, buts, contrats, quetes) et le panneau du lieu choisi. De l'affichage seulement : les calculs sont dans partie.js, escale.js, contrats.js et buts.js.
var CARTOUCHE = (function (D, P, E, C, F, H, DONS, BUTS, BORD, PIECES2D, JOURNAL, EVOLUTIONS, COMPLETE, ETOILES, PHASES) {
  'use strict';

  const nomDe = (id) => D.PERSOS[id].nom, pour = (part) => Math.round(Math.max(0, Math.min(1, part)) * 100), pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const jauge = (el, part, nom) => el('span', { classe: 'xp', role: 'img', 'aria-label': nom }, el('i', { style: `width:${pour(part)}%` }));
  /** Les trois etoiles d'une ile, `n` allumees. null tant que ses revanches n'en ont pas. */
  const rangee = (el, n) => el('span', { classe: 'trois-etoiles', 'aria-hidden': 'true' }, ...ETOILES.RANGS.map((_, k) => el('i', { classe: k < n ? 'prise' : '' })));
  const etoiles = (el, p, idIle) => { const e = P.etoile(p, idIle); return e && rangee(el, e.prises); };
  /** Petites marques d'une ile : une cible par defi tenu, un drapeau si tout est fouille, la foudre si elle est gagnee en Tempete, le trophee si toutes ses quetes sont finies. */
  function marques(el, p, i) {
    const n = P.defisDe(p, i.id).length, f = E.fouille(p, i.id), l = [...Array(n).fill('cible'), ...(f.faits === f.total ? ['drapeau'] : []), ...((p.foudres || []).includes(i.id) ? ['foudre'] : []), ...(COMPLETE.payee(p, i.id) ? ['trophee'] : [])]; return l.length ? el('span', { classe: 'marques', 'aria-hidden': 'true' }, ...l.map((m) => el('i', { 'data-marque': m }))) : null;
  }

  // --- ratelier du bas ------------------------------------------------------------------
  /** Ce que le ratelier peut montrer. Trois plaques a la fois, jamais plus. */
  const VUES = { buts: 'À portée de main', contrats: 'Contrats en cours', quetes: 'Quêtes en cours' }, PLACES = 3;
  function mer(el, p, m, { choisie, ouverte, voirMer }) {
    const l = P.connues(p, m), n = l.filter((i) => p.gagnees.includes(i.id)).length, part = E.progres(p, m);
    return el('button', { 'aria-pressed': String(choisie === m), disabled: !ouverte, 'data-mer': String(m), title: ouverte ? `${D.MERS[m].texte} Explorée à ${Math.floor(part * 100)} %.` : `${D.MERS[m].fermee}.`, clic: () => voirMer(m) }, el('b', {}, D.MERS[m].nom), el('small', {}, ouverte ? `${pluriel(n, 'île')} sur ${l.length}` : D.MERS[m].fermee), el('i', { classe: 'part', style: `width:${ouverte ? pour(part) : 0}%` }));
  }
  /** Une plaque : ce qu'il y a a faire, ou l'on en est, et le trait qui avance dessous. clic : absent si rien ne s'ouvre. */
  function plaque(el, { texte, detail, part, note, clic }) {
    const dedans = [el('b', {}, texte), el('small', {}, detail), el('i', { classe: 'part', style: `width:${pour(part)}%` })]; return el('li', {}, clic ? el('button', { title: note || `${texte} : ${detail}`, clic }, ...dedans) : el('div', { title: note }, ...dedans));
  }
  const PLAQUES = {
    buts: (p, o) => BUTS.proches(p).map((b) => ({ texte: b.texte, detail: b.detail, part: b.part, note: b.note, clic: () => o.mener(b) })),
    contrats: (p) => p.contrats.actifs.map((a) => C.lire(a)).map((c) => ({ texte: c.nom, detail: `${c.fait} sur ${c.but}`, part: c.fait / c.but, note: c.texte })),
    quetes: (p, o) => JOURNAL.quetes(p).filter(({ q }) => q.etat === 'en cours').map(({ q, ile }) => ({ texte: q.nom, detail: ile, part: q.faites / q.total, note: q.texte, clic: () => o.journal('quetes') })),
  };
  const RIEN = { buts: 'Tout est fait, ou presque.', contrats: 'Aucun contrat. La taverne en propose.', quetes: 'Aucune quête en cours. Parle aux habitants des îles.' };
  /** Le ratelier. o : { mer, ouvertes: [mers], vue, voirMer(m), voir(vue), mener(but), journal(volet) }. */
  function ratelier(el, p, o) {
    const l = PLAQUES[o.vue](p, o).slice(0, PLACES), onglet = (cle) => el('button', { classe: 'choix', 'data-vue': cle, 'aria-pressed': String(cle === o.vue), 'aria-label': VUES[cle], title: VUES[cle], clic: () => o.voir(cle) });
    return el('div', { classe: 'ratelier' }, el('nav', { classe: 'mers', 'aria-label': 'Mers' }, ...[1, 2].map((m) => mer(el, p, m, { choisie: o.mer, ouverte: o.ouvertes.includes(m), voirMer: o.voirMer }))), el('div', { classe: 'choix-vue', role: 'group', 'aria-label': 'Montrer' }, ...Object.keys(VUES).map(onglet)),
      l.length ? el('ul', { 'aria-label': VUES[o.vue] }, ...l.map((x) => plaque(el, x))) : el('p', {}, RIEN[o.vue]));
  }

  // --- panneau du lieu choisi --------------------------------------------------------------
  /** Nom du lieu et son niveau, vert si l'equipe est au-dessus, rouge si elle est trop faible. */
  function entete(el, nom, niveau, moyen, sorte) {
    const genre = niveau > moyen + 1 ? 'dur' : niveau < moyen ? 'facile' : 'egal', mot = { dur: 'trop fort pour ton équipe', facile: 'à ta portée', egal: 'à ta mesure' }[genre];
    return el('header', { classe: 'lieu-tete' }, sorte ? el('p', { classe: 'sorte' }, sorte) : null, el('h2', {}, nom), el('span', { classe: `niveau ${genre}`, title: `Niveau ${niveau}, ${mot} (niveau ${moyen})`, 'aria-label': `Niveau ${niveau}, ${mot}, niveau ${moyen}` }, `Niv. ${niveau}`));
  }
  /** Adversaires, vague par vague. Un champion a sa couleur. */
  function troupe(el, vignette, equipes) {
    const figure = (m) => { const marque = (m.dons || []).map((d) => DONS.MARQUES[d] || DONS.FAUVES[d]).find(Boolean); return el('figure', { classe: `rang${D.PERSOS[m.id].rang}${marque ? ' champion' : ''}`, title: `${nomDe(m.id)}, niveau ${m.niveau}` + (marque ? `. Champion ${marque.nom} : ${marque.texte}` : '') }, vignette(EVOLUTIONS.image(m), 48, 48, 'tete'), el('figcaption', {}, marque ? marque.nom : 'niv. ' + m.niveau)); };
    return el('div', { classe: 'vagues' }, ...equipes.map((e, k) => el('div', { classe: 'adversaires' }, equipes.length > 1 ? el('span', { classe: 'rang-vague', title: `Vague ${k + 1}` }, String(k + 1)) : null, ...e.map(figure))));
  }
  function defis(el, p, i, annonces) {
    const tenus = P.defisDe(p, i.id), ligne = (cle) => { const d = F.lire(cle), tenu = tenus.includes(cle), bloque = d.annonces && !annonces && !tenu; return el('li', { classe: tenu ? 'tenu' : '' }, el('b', {}, d.nom), el('span', {}, tenu ? 'Défi tenu.' : bloque ? 'Active « Coups annoncés » dans le menu pour le tenter.' : d.texte)); };
    return el('section', { classe: 'defis' }, el('h3', {}, 'Défis', el('small', {}, `+${P.primeDefi(i)} berrys chacun`)), el('ul', {}, ...i.defis.map(ligne)));
  }
  /** La piece de navire de l'ile : ce qu'elle est si on l'a, une ombre sinon. */
  function piece(el, p, i) { const a = BORD.possede(p, i.id), dessin = PIECES2D.dessiner(i.id, !a); return el('div', { classe: 'piece-ile' + (a ? ' prise' : '') }, dessin, el('p', {}, a ? el('b', {}, BORD.PIECES[i.id].nom) : el('b', {}, 'Une pièce de navire'), a ? ' Déjà à bord.' : ' Elle attend quelqu\'un sur cette île.')); }
  const endurci = (part) => ` Tes victoires l'ont endurci : +${Math.round(part * 100)} % de force`;
  /** Ce qui attend l'equipe sur une ile gagnee. part : ce que nos victoires leur ajoutent, voir hausseDe, escale.js ; paie : ce que cela ajoute aux berrys. seul : un chef en trois phases. suit : ils viennent a notre force, sinon a celle de l'ile. */
  function direAlerte(part, paie, seul, suit) {
    const n = Math.round(Math.abs(part) * 100), m = Math.round(paie * 100); if (seul) return `Île gagnée : il t'attend seul, en trois phases, ${suit ? 'à la force de ton équipe' : 'au niveau de l\'île'}.${part > 0 ? `${endurci(part)}, et +${m} % de berrys pour toi.` : part < 0 ? ` Tes défaites l'ont rassuré : ${n} % de force en moins.` : ''}`;
    const debut = `Île gagnée : ils viennent ${suit ? 'à la force de ton équipe' : 'au niveau de l\'île'}.`; return part > 0 ? `${debut} Tes revanches les ont préparés : +${n} % de force, et +${m} % de berrys pour toi.` : part < 0 ? `${debut} Tes défaites les ont rassurés : ${n} % de force en moins.` : suit ? `${debut} Ne les prends pas à la légère.` : debut;
  }

  /** Les trois revanches de l'ile, cote a cote : leur niveau, ce qu'elles rapportent, celles qui sont prises et celle qui se joue. */
  function revanches(el, p, i, e) {
    const gain = (genre, n, mot) => (n ? el('span', { 'data-gain': genre, title: pluriel(n, mot) }, String(n)) : null), seul = P.revientSeul(p, i.id), force = Math.round((e.usure * (seul ? PHASES.endurci(P.furie(p)) : 1) - 1) * 100);
    const une = (x, k) => { const etat = k < e.prises ? 'prise' : k === e.rang ? 'en-jeu' : ''; return el('li', { classe: etat, 'aria-label': [`${ETOILES.nom(k)}${{ prise: ', prise', 'en-jeu': ', à prendre' }[etat] || ''} : niveau ${x.niveau}`, `${x.ecus} berrys`, x.offertes && pluriel(x.offertes, 'tournée')].filter(Boolean).join(', ') }, el('i'), el('b', {}, `Niv. ${x.niveau}`), gain('ecus', x.ecus, 'berry'), gain('offertes', x.offertes, 'tournée')); };
    return el('section', { classe: 'revanches' }, el('h3', {}, 'Revanches', el('small', {}, `${e.prises}/${ETOILES.TOTAL}`)), el('ol', {}, ...P.baremeEtoiles(p).map(une)), e.refaite ? el('p', {}, `Tout est pris ! Refais la dernière quand tu veux, pour ${e.ecus} berrys.`) : null, force < 0 ? el('p', {}, `Tes défaites ${seul ? 'l\'ont usé' : 'les ont usés'} : ${-force} % de force en moins.`) : force > 0 ? el('p', {}, `${endurci(force / 100).trim()}.`) : null);
  }

  /** Panneau d'une ile. o : { vignette, ecus, cap: noeud ou null, revanche: texte, prepare: texte sur le chef que la reputation du joueur a renforce, part: de combien, donjon: noeud ou null, annonces, accoster, combattre }. */
  /** Ou en est l'histoire de l'ile, tant qu'elle n'est pas finie. */
  function fil(el, p, i) {
    const q = E.histoire(p, i.id); if (!q || q.etat === 'finie') return null; const suite = i.suite.some((id) => !p.ouvertes.includes(id));
    return el('p', { classe: 'fil' }, el('b', {}, `Histoire ${q.faites}/${q.total}\u00a0: `), q.faites ? q.texte : 'débarque pour la commencer.', suite ? ' La mer s\'ouvrira quand elle sera finie.' : '');
  }
  /** Ceux de l'arc qui peuvent rejoindre l'equipage : en clair a bord, en ombre sinon. Un cadre rouge pour ceux qui attendent sur place, et ou trouver le premier. Les Legendes et les Souverains ont leur ligne : on les defie, ils ne montent pas a bord. */
  function abord(el, vignette, p, i) {
    const tous = E.recrues(p, i.id); if (!tous.length) return null; const fait = (r) => (r.rencontre ? r.salue : r.abord), dire = (r) => `${nomDe(r.id)} : ${r.salue ? 'c\'est fait.' : r.abord ? 'à bord.' : r.indice}`;
    const rang = (titre, l) => { const attend = l.find((r) => r.la && !r.abord && !fait(r)); return l.length ? [el('h3', {}, titre, el('small', {}, `${l.filter(fait).length}/${l.length}`)), el('ul', {}, ...l.map((r) => el('li', { classe: fait(r) ? 'pris' : r.la ? 'la' : '', title: dire(r), 'aria-label': dire(r) }, vignette(r.id, 35, 35, 'tete')))), attend ? el('p', {}, attend.indice) : null] : []; };
    return el('section', { classe: 'abord' }, ...rang('À recruter ici', tous.filter((r) => !r.rencontre)), ...rang('Légendes à croiser', tous.filter((r) => r.rencontre)));
  }
  /** Les coffres vides d'une ile, qui se remplissent avec le temps. Rien tant qu'on n'en a ouvert aucun. */
  function coffres(el, p, i) {
    const c = E.coffres(p, i.id); if (!c.total) return null; const minutes = Math.ceil(c.attente / 60000);
    return el('p', { classe: 'coffres-ligne' + (c.pleins ? ' pleins' : '') }, c.pleins ? `${pluriel(c.pleins, 'coffre')} à rouvrir ici.` : `Coffres vides : ils se remplissent dans ${minutes} min.`);
  }
  /** Celui qu'il faut battre : le premier, ou celui qui arrive seul apres les siens. */
  const nomDuChef = (i, equipes) => { const m = (i.escorte && equipes.flat().find((x) => x.seul)) || equipes[0][0]; return m.surnom || nomDe(m.id); };
  function ile(el, p, i, o) {
    const equipes = [P.ennemisDe(p, i.id), ...P.vaguesDe(p, i.id)], ennemis = equipes[0], niveau = ennemis[0].niveau, moyen = P.niveauMoyen(p), suivant = P.chefSuivant(p, i.id), f = E.fouille(p, i.id), gagnee = p.gagnees.includes(i.id), jeu = P.etoile(p, i.id), plus = [i.barils ? 'des barils' : null, i.maree ? 'la marée qui monte' : null].filter(Boolean).join(' et ');
    return el('aside', { classe: 'panneau-ile serre', 'data-climat': i.biome }, el('div', { classe: 'lieu-page' }, entete(el, i.nom, niveau, moyen), el('p', {}, i.texte), o.donjon, troupe(el, o.vignette, equipes), suivant ? el('p', { classe: 'chef-suivant' }, 'Bats-le, et ce sera au tour de ', el('b', {}, nomDe(suivant)), '.') : null, jeu ? revanches(el, p, i, jeu) : null, el('p', { classe: 'objectif' }, el('b', {}, 'Objectif\u00a0: '), H.objectif(gagnee && P.revientSeul(p, i.id) ? 'chef' : i.but, ennemis.map((m) => m.id), equipes.length, nomDuChef(i, equipes), i.enjeu), plus ? ` Sur place, ${plus}.` : ''),
      niveau > moyen + 1 && !gagnee ? el('p', { classe: 'attention' }, `Palier de cette île : niveau ${niveau}. Ton équipe est de niveau ${moyen} : entraîne-la avant d'affronter le chef.`) : null, P.direHaki(p, i.id) ? el('p', { classe: 'haki' }, P.direHaki(p, i.id)) : null, gagnee && !jeu ? el('p', { classe: 'revanche' }, direAlerte(E.hausseDe(p, ennemis) - 1, P.partPaie(p, i.id), P.revientSeul(p, i.id), P.suitEquipe(p, i.id))) : null, o.revanche ? el('p', { classe: 'revanche' }, o.revanche) : null, o.prepare ? el('p', { classe: 'reputation' }, o.prepare) : null, fil(el, p, i), COMPLETE.ligne(el, p, i.id), abord(el, o.vignette, p, i),
      el('div', { classe: 'lieu-butin' }, ...(jeu ? [] : [el('span', {}, gagnee ? 'Revanche' : 'Prime'), o.ecus(gagnee ? P.primeRevanche(p, i.id) : Math.round(P.auPrix(i.prime, i.niveau) * (1 + (o.part || 0))))]), el('span', {}, 'Fouille'), jauge(el, f.faits / f.total, `Fouillée ${f.faits} sur ${f.total}`), el('b', {}, `${f.faits}/${f.total}`)), coffres(el, p, i), piece(el, p, i), o.cap, defis(el, p, i, o.annonces),
      gagnee ? el('p', { classe: 'foudre' }, (p.foudres || []).includes(i.id) ? 'Gagnée en difficulté Tempête.' : 'Regagne-la en difficulté Tempête pour sa foudre.') : null), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: o.accoster }, 'Débarquer'), gagnee ? el('button', { title: 'Affronter tout de suite le chef qui attend sa revanche', clic: o.combattre }, 'Combat direct') : null));
  }

  return { VUES, marques, etoiles, rangee, revanches, ratelier, entete, troupe, ile, pluriel };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof CONTRATS !== 'undefined' ? CONTRATS : require('./contrats.js'), typeof DEFIS !== 'undefined' ? DEFIS : require('./defis.js'), typeof HISTOIRE !== 'undefined' ? HISTOIRE : require('./histoire.js'),
  typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof BUTS !== 'undefined' ? BUTS : require('./buts.js'), typeof BORD !== 'undefined' ? BORD : require('./bord.js'), typeof PIECES2D !== 'undefined' ? PIECES2D : require('./pieces2d.js'), typeof JOURNAL !== 'undefined' ? JOURNAL : require('./journal.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof COMPLETE !== 'undefined' ? COMPLETE : require('./ile_complete.js'), typeof ETOILES !== 'undefined' ? ETOILES : require('./etoiles.js'), typeof PHASES !== 'undefined' ? PHASES : require('./phases.js'));
if (typeof module !== 'undefined') module.exports = CARTOUCHE;
