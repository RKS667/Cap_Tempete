// Ecrans de la partie : cartes des deux mers, debarquement a pied, combats, recompenses, equipage, talents, taverne. Regles : partie.js et escale.js. Le large : large.js.
var CAMPAGNE = (function (D, P, E, N, C, F, H, DONS, MAITRISE, ABORDAGE, ORDRES, COMBAT, FICHES, CARNET, JOURNAL, CARTOUCHE, CAP, HUBLOT, CHANTIER, PROMENADE, LARGE, BILAN, EQUIPAGE, SONS, TAVERNE, EVOLUTIONS, EVOLUER, MONSTRES, SURGIR, EMBARQUER, PARTANCE, SCENES, THEATRE, PRIME, FLOTTE, PROLOGUE, SAGA, CHOEUR, TUTORIEL, TEMOIN, AIRS, RUMEURS, BRUITAGES, PORTRAITS3D, POUVOIRS, SACRE, DANGER, FORMATION, FRUITIER, FESTIN, SOIGNEURS, DONJON, DESCENTE, ENTRAINER, COLISEE, PALMARES, CLASSE, LOGPOSE, AIGUILLES, ASSAUT, COMPAGNONS, HORIZON, EXPLOITS, TRANSE, BANDEAU, ETOILES, DRAPEAUX, PANNEAUX, DERNIERE_ILE, DONJONS, TABLEAU_CORRIDA, SERIE_ECRAN, JUSTICE_ECRAN, OMBRES_ECRAN, ORDALIES_ECRAN, MES_EQUIPES, RAPPEL, ECHOPPE, AVIS_PRIMES, EMPLETTES, VIREES, NUEES) {
  'use strict';

  const DUREE_NOTE = 5200, DUREE_RAPPEL = 11000, SOUFFLE = 450, GUEULE = 450, FIN_RONDE = 'oeil', FIN_HAUTE = 'col', PORT = 'ancres'; // PORT : l'ile ou commence une nouvelle partie ; SOUFFLE : ms pour revoir l'ile avant la question du depart ; GUEULE : ms entre l'eau qui s'ouvre et le cri de la bete
  const MARCHER = 'Marche avec ZQSD, les flèches ou un clic. Majuscule pour courir, E pour agir.';
  const nomDe = (id) => D.PERSOS[id].nom, pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  const PAUSE_PROMOTION = 700; // en ms : deux promotions ne se suivent jamais dans le meme double clic
  /** ctx : outils des menus { scene, el, afficher, fondDecor, carteperso, cartemembre, retournable, mer, moteur, options, changerOption, ouvrirAide, ecranDefaite, avertir, animees, quitter }. */
  function creer(ctx) {
    const { el, afficher, scene } = ctx; let partie = null, regarde = null, ileChoisie = null, merVue = null, vueEncadre = 'buts', vueEquipage = EQUIPAGE.VUE, promuA = -PAUSE_PROMOTION; TEMOIN.suivre('partie', () => partie);
    const ecus = (n) => el('span', { classe: 'ecus' }, `${n} berrys`), planches = (n) => el('span', { classe: 'planches' }, pluriel(n, 'planche')), pieces = (n) => el('span', { classe: 'gemmes', title: 'Pièces d\'évolution' }, pluriel(n, 'pièce')), tournees = (n) => el('span', { classe: 'tournees' }, pluriel(n, 'tournée'));

    // --- etat et bonnes nouvelles ---------------------------------------------------
    /** Range la nouvelle partie. Un rang gagne se fete tout de suite, sauf si l'ecran s'en charge. */
    function avancer(nouvelle, discret = false) {
      const ancienne = partie, avant = ancienne && N.rang(ancienne), apres = N.rang(nouvelle); partie = HORIZON.eveiller(FLOTTE.accorder(nouvelle)); if (ancienne) saluerNavire(ancienne); if (ancienne) saluerMers(ancienne); if (ancienne) saluerHorizon(ancienne); if (ancienne && nouvelle.ecus < ancienne.ecus) SONS.jouer('piece'); /* on vient de payer : ca tinte */ if (!P.sauver(partie)) ctx.avertir('Ton navigateur bloque la sauvegarde : ta partie sera perdue en fermant la page.');
      if (!discret && avant !== null && apres > avant) { SONS.jouer('recrue'); noter(`Nouveau rang : ${N.RANGS[apres].nom}`, N.RANGS[apres].gain, 'or'); }
    }
    /** L'histoire lui donne un autre navire : on dit que ses salles sont a lui, et que celles de l'ancien attendent. Au Chantier, le panneau le dit deja. */
    function saluerNavire(ancienne) {
      const avant = FLOTTE.choisi(ancienne), cle = FLOTTE.choisi(partie); if (avant === cle || scene.querySelector('.page.chantier')) return; const { nom } = FLOTTE.NAVIRES[cle];
      noter(nom, `Il a ses propres salles : va voir au Chantier. Celles de l'ancien navire (${FLOTTE.NAVIRES[avant].nom}) t'attendent à son bord.`, 'or');
    }
    /** Une mer explore a fond se fete une fois : a l'instant ou elle l'est. */
    /** Les cases de l'onglet Log Pose qui viennent de s'ouvrir. */
    function saluerHorizon(avant) {
      const neuf = ({ ouvert }) => ouvert(partie) && !ouvert(avant);
      if (neuf(HORIZON.NOUVEAU_MONDE)) noter('Le Nouveau Monde s\'ouvre', 'Onglet Log Pose : trois primes à prendre chaque jour, et la maîtrise de tes personnages.', 'or');
      if (neuf(HORIZON.FIN)) noter('Le Log Pose s\'affole', 'Elbaf est finie, et l\'histoire avec. Un voyage fou et un boss par semaine t\'attendent dans l\'onglet Log Pose.', 'or');
    }
    function saluerMers(avant) { [1, 2].forEach((m) => { if (E.progres(partie, m) >= 1 && E.progres(avant, m) < 1) { SONS.jouer('victoire'); noter(`${D.MERS[m].nom} n'a plus de secret`, 'Toutes les îles, tous les défis, tous les trésors.', 'or'); } }); }
    /** Petite carte qui s'affiche en haut a droite, puis s'en va. */
    function noter(titre, texte, genre = '', duree = DUREE_NOTE) {
      const cadre = document.getElementById('cadre'), pile = cadre.querySelector('.notes') || cadre.appendChild(el('div', { classe: 'notes', role: 'status' })), n = el('div', { classe: 'note-vol ' + genre }, el('b', {}, titre), el('span', {}, texte)); pile.append(n); setTimeout(() => n.remove(), duree);
    }
    const paie = (c) => c.texte || [c.ecus ? `+${c.ecus} berrys` : '', c.planches ? `+${pluriel(c.planches, 'planche')}` : '', c.pieces ? `+${pluriel(c.pieces, 'pièce')}` : '', c.offertes ? `+${pluriel(c.offertes, 'tournée')}` : ''].filter(Boolean).join(', '), SORTES = { prime: 'Prime du jour : ', exploit: 'Maîtrise : ' }, direSorte = (c) => SORTES[c.sorte] || 'Contrat rempli : ';
    const noterContrats = (payes) => payes.forEach((c) => { SONS.jouer('parfait'); noter(direSorte(c) + c.nom, paie(c), c.sorte ? 'or' : ''); });
    const aPlacer = (p) => p.equipage.reduce((n, m) => n + P.talentsLibres(m), 0);
    const direMaitrise = (m) => { const cle = m.cle === 'attaque' ? D.ATTAQUES[m.id] : D.TECHNIQUES[m.cle]; return `${nomDe(m.id)} : ${cle.nom} ${MAITRISE.SIGNES[m.rang]} +${Math.round((MAITRISE.BONUS[m.rang] - 1) * 100)} %`; };
    const noterMaitrises = (l) => { if (l.length) noter(l.length > 1 ? 'Attaques maîtrisées' : 'Attaque maîtrisée', l.map(direMaitrise).join(', '), 'vert'); };
    const MONTRES = 6, direMontees = (l) => { const eux = [...l].sort((a, b) => Number(partie.equipe.includes(b.id)) - Number(partie.equipe.includes(a.id))).slice(0, l.length > MONTRES + 1 ? MONTRES : l.length).map((m) => `${nomDe(m.id)} niv. ${m.niveau}`).join(', '); return l.length > MONTRES + 1 ? `${eux} et ${l.length - MONTRES} autres` : eux; }; // l'equipe d'abord ; toute une reserve ne tient pas a l'ecran
    const noterNiveaux = (montees) => { if (montees.length) noter(montees.length > 1 ? 'Niveaux gagnés' : 'Niveau gagné', direMontees(montees) + (montees.some((m) => m.talents) ? '. Un talent est à choisir !' : ''), 'vert'); };

    /** Quetes tout juste finies : elles comptent pour le renom, et se fetent. */
    function solder() { const { p, finies } = E.solder(partie); if (!finies.length) return; avancer(p); SONS.jouer('parfait'); finies.forEach((q) => noter(q.genre === 'principale' ? 'Quête principale accomplie' : 'Quête accomplie', q.nom, 'or')); }

    // --- veille-cap ------------------------------------------------------------------------
    /** L'instrument : une dalle d'ardoise et sa plume de cuivre. sur : elle a trouve. */
    const cadran = (sur) => el('span', { classe: 'cadran' + (sur ? ' sur' : ''), 'aria-hidden': 'true' }, el('i', {}));
    /** Sur la carte : ou en est la plume pour cette ile. Rien s'il n'y a plus rien a trouver. */
    function ligneCap(i) {
      const a = E.plume(partie, i.id); if (!a) return null;
      return el('div', { classe: 'cap-ile' }, cadran(a.accordee), a.accordee ? el('p', {}, el('b', {}, 'La plume est calée. '), `Elle mène à ce qui reste ici : ${pluriel(a.reste, 'trouvaille')}.`) : el('p', {}, el('b', {}, `Veille-cap ${a.faits}/${a.besoin}. `), `Encore ${pluriel(a.besoin - a.faits, 'trouvaille')} ici, et la plume montrera les autres.`));
    }
    const nouveauCap = (nouvelles) => { SONS.jouer('cloche'); noter(nouvelles.length > 1 ? 'De nouvelles îles !' : 'Une nouvelle île !', `Cap sur ${nouvelles.map((id) => P.ile(id).nom).join(' ou ')}.`, 'or'); };
    /** L'histoire de l'ile est finie : la mer s'ouvre. */
    function ouvrirMer() { const { p, nouvelles } = E.ouvrirSuites(partie); if (!nouvelles.length) return; avancer(p); nouveauCap(nouvelles); }

    /** Apres tout ce qui change l'ile : les quetes finies, puis les nouvelles iles. */
    const suivreIle = () => { solder(); ouvrirMer(); payerCompletes(); const i = partie.escale && partie.escale.ile; if (i && !finie && E.contee(partie, i)) { finie = true; enPartance = E.suivante(partie, i); } };
    /** Les iles dont toutes les quetes sont finies : payees tout de suite, fetees des que plus rien ne se joue a l'ecran. */
    function payerCompletes() { const { p, iles, gains } = COMPLETE.verser(partie); if (!iles.length) return; avancer(p); aFeter.push({ iles, gains }); }
    async function feterCompletes() { while (aFeter.length) await COMPLETE.feter(aFeter.shift(), { el, vue: (id) => PARTANCE.VUES[id], jouer: SONS.jouer }); }
    const aFeter = []; let finie = false, enPartance = null; // finie : l'histoire de l'ile ou l'on marche l'etait deja ; enPartance : elle vient de finir, voici la suivante. La question se pose une fois ses dernieres scenes jouees.

    // --- scenes de l'histoire -------------------------------------------------------------
    /** Joue une scene. Elle est notee avant d'etre jouee : fermer le jeu au milieu ne la relance pas, le journal la garde. */
    function jouerScene(cle) { const scene = SCENES.preparer(partie, cle); avancer(SCENES.voir(partie, cle), true); return THEATRE.jouer(ctx, { ...scene, climat: partie.escale ? P.ile(partie.escale.ile).biome : null }); }
    /** Quelqu'un vient de rejoindre l'equipage : son portrait, et la place qu'il prend. */
    function accueillirABord(id) { SONS.jouer('recrue'); return EMBARQUER.montrer({ id, niveau: P.membre(partie, id).niveau, dans: partie.equipe.includes(id), image: P.imageDe(partie, id) }, { el, vignette: ctx.moteur().vignette }); }
    /** Les scenes que ce moment declenche, l'une apres l'autre : « ancres:arrivee ». */
    async function jouerMoment(quand) { for (let cle = SCENES.moment(partie, quand); cle; cle = SCENES.moment(partie, quand)) await jouerScene(cle); }

    // --- barre du haut ------------------------------------------------------------------
    /** La prime sur la tete de l'equipage, des que la Marine en a fixe une. */
    const avisPrime = () => (PRIME.de(partie) ? el('span', { classe: 'prime', title: `Prime de l'équipage : ${PRIME.ecrire(PRIME.de(partie))} berrys`, role: 'img', 'aria-label': `Prime : ${PRIME.ecrire(PRIME.de(partie))} berrys` }, PRIME.court(PRIME.de(partie))) : null);
    /** Ce qu'on a offert au bord en ville, tant que ca dure. */
    function aubaine() { const la = EMPLETTES.aubaine(partie); if (!la) return null; const a = EMPLETTES.lire(la.cle), dit = `${a.nom} : ${EMPLETTES.dire(la.cle)} Encore ${EMPLETTES.temps(la)}.`; return el('button', { classe: 'aubaine', title: dit, 'aria-label': dit, clic: () => ctx.avertir(dit) }, el('i', { classe: 'etal-ico', 'aria-hidden': 'true', style: `--n: ${ECHOPPE.ICONES.indexOf(a.icone)}` })); }
    function jaugeRenom() { const e = N.etape(N.renom(partie)); return el('button', { classe: 'jauge-renom', clic: ecranChantier, title: e.suivant ? `Prochain rang : ${e.suivant.nom}. ${e.suivant.gain}` : 'Dernier rang atteint.', 'aria-label': `${e.nom}, renom ${e.points}` }, el('b', {}, e.nom), el('span', { classe: 'xp' }, el('i', { style: `width:${Math.round(e.part * 100)}%` })), el('small', {}, !e.suivant ? String(e.points) : e.points >= 10000 ? `${Math.floor(e.part * 100)} %` : `${e.points}/${e.suivant.seuil}`)); }
    /** Bouton du journal de bord. La touche J le presse, la ou il est a l'ecran. */
    const boutonJournal = (classe) => el('button', { classe, 'data-ico': 'quetes', 'aria-label': 'Journal de bord', title: 'Quêtes, sac et pages (J)', 'aria-keyshortcuts': 'J', clic: () => ouvrirJournal() });
    const reprendreLaMarche = () => { const b = scene.querySelector('canvas[role="application"], [data-ico="quetes"]'); if (b) b.focus({ preventScroll: true }); }; // sur une ile, le clavier revient a la marche
    function ouvrirCarteVille() { avancer(partie); CARTE_VILLE.ouvrir(el, partie, reprendreLaMarche); }
    function ouvrirJournal(volet) { JOURNAL.ouvrir(el, partie, { rejouer: (cle) => jouerScene(cle).then(() => { if (marche.ouverte()) marche.air(); else SONS.musique(AIRS.pourMer(merVue)); }) }, reprendreLaMarche, volet); }
    const RACCOURCIS = { j: '[data-ico="quetes"]', c: '.ile-menu [data-ico="carte"]' }; // une touche appuie sur le bouton, s'il est la
    function auJournal(ev) { const bouton = RACCOURCIS[ev.key.toLowerCase()]; if (!bouton || ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || document.querySelector('dialog[open]') || scene.querySelector('.parole')) return; const b = scene.querySelector(bouton); if (b) { ev.preventDefault(); b.click(); } }
    window.addEventListener('keydown', auJournal);
    /** Echap, dans un ecran du bord : d'abord renoncer a un echange, sinon revenir en jeu, comme le premier onglet (l'ile, ou la carte en mer). */
    function auRetour(ev) {
      if (ev.key !== 'Escape' || ev.repeat || ev.defaultPrevented || document.querySelector('dialog[open]')) return; const b = scene.querySelector('.barre nav [data-ico="carte"]:not([aria-current])'); if (!b) return;
      ev.preventDefault(); if (vueEquipage.echange && scene.querySelector('.page.echange')) { vueEquipage = { ...vueEquipage, echange: null }; ecranEquipage(); } else b.click();
    }
    window.addEventListener('keydown', auRetour);

    /** Un onglet ne fait signe que pour du neuf : ce qu'on a deja vu en y passant ne compte plus, meme si on l'a laisse la. */
    const vus = { equipage: [], chantier: [] };
    function nouveau(cle, choses, actif) { if (actif === cle) vus[cle] = choses; return choses.some((x) => !vus[cle].includes(x)); }
    /** Dans la barre, l'image suffit : le nombre seul, et le mot au survol. */
    const compteur = (classe, nom, n) => el('span', { classe, title: nom, role: 'img', 'aria-label': `${nom} : ${n}` }, String(n));
    function barre(actif) {
      const la = actif === 'portraits' ? 'equipage' : actif; // les portraits se consultent depuis l'equipage
      const onglet = (nom, cle, action, point) => el('button', { 'aria-current': la === cle ? 'page' : false, classe: point ? 'signale' : '', 'data-ico': cle, clic: action }, nom, point ? el('i', { classe: 'point', 'aria-label': 'à voir' }) : null);
      const premier = partie.escale ? onglet('L\'île', 'carte', () => ecranIle()) : onglet('Carte', 'carte', ecranCarte);
      return el('header', { classe: 'barre serree' }, el('nav', {}, premier, onglet('Équipage', 'equipage', ecranEquipage, nouveau('equipage', EQUIPAGE.aFaire(partie), actif)), onglet('Taverne', 'taverne', () => ecranTaverne(), partie.comptoir.offertes > 0), onglet('Chantier', 'chantier', ecranChantier, nouveau('chantier', N.possibles(partie), actif)), onglet('PVP', 'pvp', ecranPvp, CLASSE.lire(partie).coffres.length > 0), onglet('Log Pose', 'horizon', ecranHorizon, HORIZON.FIN.ouvert(partie) && !partie.logpose)), el('div', { classe: 'bourse-bord ardoise' }, jaugeRenom(), avisPrime(), aubaine(), compteur('ecus', 'Berrys', partie.ecus), compteur('planches', 'Planches', partie.planches), compteur('gemmes', 'Pièces d\'évolution', partie.pieces || 0)), boutonJournal('seul'), el('button', { classe: 'seul', 'data-ico': 'aide', 'aria-label': 'Aide', title: 'Aide', clic: ctx.ouvrirAide }), el('button', { classe: 'seul', 'data-ico': 'menu', 'aria-label': 'Menu', title: 'Revenir au menu', clic: ctx.quitter }));
    }

    // --- cartes marines --------------------------------------------------------------------
    const ouverte = (i) => partie.ouvertes.includes(i.id), gagnee = (i) => partie.gagnees.includes(i.id);
    const dansMer = (mer) => P.connues(partie, mer).map((i) => ({ ...i, suite: i.suite.filter((s) => P.ile(s).mer === mer) }));
    const resteA = (i) => { const f = E.fouille(partie, i.id); return f.faits < f.total || P.defisDe(partie, i.id).length < i.defis.length ? 1 : 0; };
    /** Prochaine etape conseillee : l'ile ouverte la plus facile dont l'histoire n'est pas finie, sinon celle ou il reste des choses a faire. */
    const conseillee = (iles) => iles.filter((i) => ouverte(i) && !E.contee(partie, i.id)).sort((a, b) => a.niveau - b.niveau)[0] || iles.filter(ouverte).sort((a, b) => resteA(b) - resteA(a) || b.niveau - a.niveau)[0];
    /** Le nom d'une ile sur la mer. Un clic la choisit ; elle passe au rouge, et un second clic y debarque. */
    function repere(i, choisie, but) {
      const oui = ouverte(i), ici = Boolean(choisie) && i.id === choisie.id, f = E.fouille(partie, i.id), etat = [gagnee(i) ? 'gagnée' : oui ? '' : 'fermée', P.defisDe(partie, i.id).length && `défis tenus : ${P.defisDe(partie, i.id).length} sur ${i.defis.length}`, P.etoile(partie, i.id) && `étoiles : ${ETOILES.prises(partie, i.id)} sur ${ETOILES.TOTAL}`, f.faits && `fouillée ${f.faits} sur ${f.total}`].filter(Boolean).join(', ');
      return el('button', { classe: 'ile' + (gagnee(i) ? ' gagnee' : '') + (ici ? ' choisie' : '') + (i.id === but.id && !E.contee(partie, i.id) ? ' conseil' : ''), disabled: !oui, 'data-ile': i.id, 'aria-label': i.nom + (etat ? ', ' + etat : '') + (ici ? ', débarquer' : ''), title: ici ? `Débarquer : ${i.nom}` : false, clic: () => { if (ici) { accoster(P.ile(i.id)); return; } ileChoisie = i.id; large.viser(null); ecranCarte(); scene.querySelector(`[data-ile="${i.id}"]`).focus({ preventScroll: true }); } }, el('span', {}, oui ? i.nom : '?'), CARTOUCHE.marques(el, partie, i), CARTOUCHE.etoiles(el, partie, i.id));
    }
    const hublot = HUBLOT.creer({ el, animees: () => ctx.animees() });
    function ecranCarte() {
      const vise = ileChoisie && P.ile(ileChoisie), hauteOuverte = D.ILES.some((i) => i.mer === 2 && ouverte(i)), mer = merVue || (vise && vise.mer) || (hauteOuverte ? 2 : 1), iles = dansMer(mer), but = conseillee(iles), choisie = iles.find((i) => i.id === ileChoisie && ouverte(i)) || but;
      const voiles = large.voiles(mer), proie = large.visee(voiles), flotte = large.flotte(mer, iles, voiles, proie || choisie), { murs, noms } = D.MERS[mer], longueur = CAP.largeur(iles), relief = ctx.mer(iles, { ...partie, mer, teinte: N.teinte(partie), flotte, murs, noms, large: longueur, centre: hublot.avancer }, mer), montre = proie || choisie; merVue = mer; SONS.musique(AIRS.pourMer(mer), choisie ? AIRS.pourLieu({ ile: choisie.id, zone: 'ile', biome: choisie.biome }) : null);
      changerSaison(); annoncerDonjon().then((parti) => { if (!parti) annoncerSeries(); }); const refaire = (ou) => { ecranCarte(); const b = scene.querySelector(ou); if (b) b.focus({ preventScroll: true }); };
      const bas = CARTOUCHE.ratelier(el, partie, { mer, ouvertes: hauteOuverte ? [1, 2] : [1], vue: vueEncadre, mener, journal: ouvrirJournal, voir: (vue) => { vueEncadre = vue; refaire(`[data-vue="${vue}"]`); }, voirMer: (m) => { merVue = m; ileChoisie = null; large.viser(null); refaire(`[data-mer="${m}"]`); } });
      const nappe = relief.toile && el('div', { classe: 'nappe' }, relief.toile, ...large.dessins(flotte)), reperes = [...iles.map((i) => ({ n: repere(i, proie ? null : choisie, but), q: i })), ...large.reperes(voiles).map((n, k) => ({ n, q: voiles[k] }))], prison = iles.find((i) => i.id === DONJON.ILE), enseigne = prison && DESCENTE.enseigne(el, partie, descente.ouvrir); if (enseigne) reperes.push({ n: enseigne, q: prison }); DONJONS.enseignes(el, partie, ouvrirSerie).forEach(({ ile, n }) => { const q = iles.find((i) => i.id === ile); if (q) reperes.push({ n, q }); });
      const calme = large.calme(), page = el('div', { classe: 'mer' + (relief.fond ? ' relief' : '') }, nappe, ...reperes.map((x) => x.n)), points = iles.map((i) => ({ q: i, classe: gagnee(i) ? 'gagnee' : ouverte(i) ? 'ouverte' : '' }));
      afficher(relief.fond, barre('carte'), page, calme, bas, proie ? large.panneau(proie) : panneauIle(P.ile(choisie.id))); payerCompletes(); feterCompletes(); SONS.rumeur(RUMEURS.ECRANS.carte); hublot.ouvrir(page, { mer, large: longueur, relief: Boolean(relief.fond), nappe, reperes, points, vises: [montre, but].map((q) => ({ q, nom: q.nom })), montre });
    }

    /** Mene la ou un but ou une piste se joue : { ou, id, mer }. */
    function mener({ ou, id, mer }) {
      if (ou === 'equipage') { if (id) vueEquipage = { ...vueEquipage, choisi: id, echange: null }; ecranEquipage(); return; } if (ou === 'chantier') { ecranChantier(); return; }
      hublot.rappeler(); if (ou === 'ile') { ileChoisie = id; large.viser(null); merVue = P.ile(id).mer; } else { merVue = mer; large.viser(id || (ABORDAGE.voiles(partie, mer)[0] || { id: null }).id); } ecranCarte();
    }
    /** Apres une defaite : trois facons concretes de revenir plus fort, a un clic. */
    function pistes(ile) {
      const l = BUTS.pistes(partie, ile); if (!l.length) return null;
      return el('div', { classe: 'pistes' }, el('h3', {}, 'Pour revenir plus fort'), el('ul', {}, ...l.map((x) => el('li', {}, el('button', { clic: () => mener(x) }, el('span', {}, x.texte), el('b', {}, x.detail))))));
    }

    const troupe = (equipes) => CARTOUCHE.troupe(el, ctx.moteur().vignette, equipes);
    const panneauIle = (i) => CARTOUCHE.ile(el, partie, i, { vignette: ctx.moteur().vignette, ecus, cap: ligneCap(i), revanche: direRevanche(partie, i.id), ...prepare(i.id), donjon: i.id === DONJON.ILE ? DESCENTE.ligne(el, partie, descente.ouvrir) : DONJONS.ligne(el, partie, i.id, ouvrirSerie), annonces: ctx.options().annonces, accoster: () => accoster(i), combattre: () => combattreIle(i) });

    // --- combats --------------------------------------------------------------------------------
    /** Joue un combat. c : reglages de PARTIE.combatDe ou ESCALE.combat. plus : { titre, tentes, note, air, decor, lieu, fete }. fete : voir COMBAT.lancer. */
    async function livrer(i, c, { titre, tentes = [], note = '', air = 'combat', decor = i.biome, lieu = null, fete = null, fiche = { genre: air === 'gardien' ? 'chef' : 'bande', lieu: i.id }, chef = air === 'gardien' && fiche.genre !== 'bete' }) { // chef : le premier d'en face arrive sur sa bande ; une bete a deja sa scene (surgir.js)
      const o = ctx.options(), camps = [c.joueurs.map((m) => m.id), c.ennemis.map((m) => m.id)], nVagues = c.vagues.length + 1, buts = [c.but || nVagues > 1 ? H.objectif(c.but, camps[1], nVagues, nomDuChef(c), c.enjeu) : '', note].filter(Boolean).join(' '); SONS.musique(AIRS.pourCombat(i.id, air), 'victoire'); SONS.rumeur(i.rumeur || (i.id ? [] : RUMEURS.ECRANS.carte)); // en pleine mer, on entend encore les vagues
      const r = await COMBAT.lancer(scene, { ...c, objectif: buts, rencontre: c.mot || H.rencontre(...camps), biome: decor, lieu, fete, graine: c.graine ?? (Date.now() % 1e9) | 0, titre, presenter: chef ? annoncerChef : null, options: o, annonces: c.annonces ?? o.annonces, moteur: ctx.moteur(), vigueur: c.vigueur || P.vigueurDe(o.difficulte, c.ennemis[0].niveau, c.gardien, c.defaites, c.crans), suivre: (e) => F.suivre(tentes, e), surOption: ctx.changerOption });
      ctx.relever({ difficulte: o.difficulte, ...fiche, ...(r.camp === 'ennemi' ? { joueurs: c.ennemis, ennemis: c.joueurs } : { joueurs: c.joueurs, ennemis: c.ennemis }), r }); return r;
    }
    /** Le nom de celui qu'il faut battre : le premier d'en face, ou celui qui arrive apres les siens. */
    const nomDuChef = (c) => { const m = c.meneur ? c.vagues.flat().find((x) => x.seul) : c.ennemis[0]; return m.surnom || nomDe(m.id); };
    const annoncerChef = (chef, dans) => BANDEAU.poser(chef, { el, dans, planche: ctx.moteur().planche, jouer: SONS.jouer, calme: calmes() });
    const SEULS = ' En Auto, l\'équipage s\'est battu sans tes ordres : il n\'a rien appris de ce chef.';
    const direRevanche = (p, id) => { const n = P.revanche(p, id); return n ? `Revanche : +${Math.round(n * 100)} % de PV, et tu connais ses coups : ce gardien est moins solide.` : ''; }; // une ile deja gagnee a son alerte, voir ALERTE, partie.js
    /** Une revanche a etoiles : ce qui s'affiche en tete du combat, et ce qu'une defaite laisse a savoir. Rien avant la fin de l'histoire. */
    const titreDe = (p, i) => { const e = P.etoile(p, i.id); return e && !e.refaite ? `${i.nom}, ${ETOILES.nom(e.rang)}` : i.nom; };
    const direUsure = (p, id) => { const e = P.etoile(p, id); return !e ? '' : e.usure < 1 ? `Tes défaites les usent : ${Math.round((1 - e.usure) * 100)} % de force en moins la prochaine fois.` : 'Ils tiennent bon. Au bout de trois défaites, ils commenceront à faiblir.'; };
    /** De quoi le dire sur la carte : rien pour une ile prise, ni pour un combat que l'histoire veut perdu. */
    const prepare = (id) => { const crans = partie.gagnees.includes(id) || E.sansEspoir(partie, id) ? 0 : P.cransContre(partie, id); return { prepare: direPrepare(crans), part: P.partReputation(ctx.options().difficulte, crans) }; };
    /** Ce que la reputation du joueur ajoute a un gardien. court : pour l'ecran du combat. */
    const direPrepare = (crans, court = false) => { const n = Math.round(P.partReputation(ctx.options().difficulte, crans) * 100); return !n ? '' : court ? `Ce chef s'est préparé : +${n} %.` : `Tes victoires font parler : ce chef s'est préparé. +${n} % de PV et d'attaque, et +${n} % de berrys pour toi. Dépasse son niveau, et il perdra cet avantage.`; };
    const defisRestants = (p, i) => i.defis.filter((d) => !P.defisDe(p, i.id).includes(d) && (ctx.options().annonces || !F.lire(d).annonces));
    /** Ce que laisse une defaite. gardien : l'ile dont on a affronte le gardien, ou rien. seuls : l'equipe s'est battue en Auto, et n'a rien appris de lui. */
    const lecon = (p, niveau, gardien, seuls = false) => { const r = gardien && !seuls ? P.perdre(p, gardien, niveau) : P.apprendre(p, niveau); noterNiveaux(r.montees); noterContrats(r.payes); return r.partie; };

    async function combattreIle(i) {
      const p = partie, c = E.maitre(p, i.id), tentes = defisRestants(p, i), lieu = E.theatreDuGardien(p, i.id), r = await livrer(i, c, { titre: titreDe(p, i), tentes, note: direPrepare(c.crans, true), air: 'gardien', lieu, fete: BILAN.GRAINE }); if (r.issue === 'abandon') { ecranCarte(); return; }
      if (r.issue === 'defaite') { avancer(lecon(p, c.ennemis[0].niveau, i.id, r.seuls)); ctx.ecranDefaite(() => combattreIle(i), ecranCarte, `L'équipage se replie, avec un peu d'expérience. ${direUsure(partie, i.id) || (partie.gagnees.includes(i.id) ? 'Ta défaite les rassure : la prochaine fois, ils seront un peu moins forts.' : direRevanche(partie, i.id))}${r.seuls && (P.etoile(partie, i.id) || !partie.gagnees.includes(i.id)) ? SEULS : ''}` + (ctx.options().difficulte === 'brise' ? '' : ' Tu peux aussi baisser la difficulté dans les réglages du menu.'), pistes(i.id)); return; }
      gagner({ ...i, lieu }, p, r, tentes, (v) => v, ecranCarte);
    }
    /** Applique la victoire sur une ile et la fete. ranger : derniere retouche a la partie. suite : ecran d'apres. */
    function gagner(i, p, r, tentes, ranger, suite) {
      const v = P.victoire(p, i.id, F.reussis(tentes, r.etat), r.etat, ctx.options().difficulte), finale = v.bilan.premiere && [FIN_RONDE, FIN_HAUTE].includes(i.id); const s = E.ouvrirSuites(ranger(v.partie)); avancer(s.p, true); ileChoisie = null; if (s.nouvelles.length) merVue = null; jouerMoment(i.id + ':victoire').then(() => { ecranVictoire(i, { ...v.bilan, nouvelles: s.nouvelles }, finale, suite, p); if (finale && i.id === FIN_HAUTE) noter('Trois étoiles par île', 'Chaque île gagnée a maintenant trois revanches, de plus en plus dures et mieux payées.', 'or'); });
    }

    // --- au large ----------------------------------------------------------------------------------
    const large = LARGE.creer(ctx, { partie: () => partie, avancer, livrer: (i, c, plus) => livrer(i, c, { ...plus, fete: BILAN.GRAINE }), lecon, pistes, troupe, ecus, planches, pieces, tournees, enAuto: SEULS, noter, annoncer: (sorte, titre, texte) => { SONS.jouer(sorte === 'roi' ? 'rugissement' : 'cloche'); noter(titre, texte, 'or'); }, carte: () => ecranCarte(), feter: (v, biome, b, avant) => { ileChoisie = null; ecranVictoire({ id: v.id, nom: v.nom, biome }, { nouvelles: [], defis: [], ...b }, false, ecranCarte, avant); } });

    /** Le donjon d'Impel Down : ses ecrans sont dans descente.js. On en sort la ou l'on y est entre, sur l'ile ou sur la carte. */
    const descente = DESCENTE.creer(ctx, { partie: () => partie, avancer, livrer, lecon, noter: { niveaux: noterNiveaux, maitrises: noterMaitrises, contrats: noterContrats }, prix: { ecus, planches, pieces, tournees }, equipage: () => ecranEquipage(), sortir: () => (partie.escale ? ecranIle() : ecranCarte()), fruit: (cle) => ouvrirFruit(cle, true), quitter: ctx.quitter });
    /** Les donjons des iles (donjons.js), chacun avec son ecran. */
    const outilsSerie = { partie: () => partie, avancer, livrer, lecon, noter: { niveaux: noterNiveaux, maitrises: noterMaitrises, contrats: noterContrats }, prix: { ecus, planches, pieces, tournees }, equipage: () => ecranEquipage(), sortir: () => (partie.escale ? ecranIle() : ecranCarte()), fruit: (cle) => ouvrirFruit(cle, true), quitter: ctx.quitter };
    const series = { corrida: TABLEAU_CORRIDA.creer(ctx, outilsSerie), ...Object.fromEntries([['justice', JUSTICE_ECRAN], ['ombres', OMBRES_ECRAN], ['ordalies', ORDALIES_ECRAN]].map(([cle, e]) => [cle, SERIE_ECRAN.creer(ctx, outilsSerie, e.fiche)])) }, ouvrirSerie = (cle) => { SONS.jouer('clic'); series[cle].ouvrir(); };

    // --- victoire --------------------------------------------------------------------------------
    function blocRenom([avant, apres]) {
      const a = N.etape(avant), b = N.etape(apres), monte = b.rang > a.rang, jauge = el('i', { style: `width:${Math.round((monte ? 0 : a.part) * 100)}%` }); requestAnimationFrame(() => requestAnimationFrame(() => { jauge.style.width = Math.round(b.part * 100) + '%'; }));
      return el('div', { classe: 'gain-renom' + (monte ? ' monte' : '') }, el('p', {}, el('b', {}, monte ? `Nouveau rang : ${b.nom}` : b.nom), `, +${apres - avant} de renom`), el('span', { classe: 'xp' }, jauge), monte ? el('p', { classe: 'gain-rang' }, N.RANGS[b.rang].gain) : b.suivant ? el('small', {}, `Encore ${b.suivant.seuil - b.points} pour « ${b.suivant.nom} ». ${b.suivant.gain}`) : null);
    }
    /** Une ligne sur le but le plus proche, pour donner envie de la suite. */
    const bientot = () => { const b = BUTS.proches(partie, 1)[0]; return b && b.part >= 0.5 ? el('p', { classe: 'bientot' }, el('b', {}, 'Tout près : '), `${b.texte} (${b.detail})`) : null; };
    /** L'etoile qu'on vient de prendre, et ce qu'on peut faire ensuite. */
    function blocEtoile(i, { prises }) {
      const suite = P.etoile(partie, i.id); return el('div', { classe: 'trophee etoile-prise' }, CARTOUCHE.rangee(el, prises), el('h3', {}, `${ETOILES.nom(prises - 1)} !`), el('p', {}, suite.refaite ? `Les trois sont à toi. Tu peux refaire la dernière, pour ${suite.ecus} berrys.` : `La suivante t'attend au niveau ${suite.niveau}, pour ${suite.ecus} berrys.`));
    }
    /** Ce que la victoire laisse, du plus rare au plus courant. */
    function blocsVictoire(i, b, finale) {
      const ligne = (classe, titre, texte) => el('p', { classe }, el('b', {}, titre), texte), iles = b.nouvelles.map((id) => P.ile(id).nom), recrues = b.recrues.map((id) => ctx.cartemembre(P.membre(partie, id))), ordre = b.ordre && ORDRES.lire(b.ordre);
      return [
        finale ? el('blockquote', { classe: 'epilogue' }, i.id === FIN_RONDE ? `${H.EPILOGUE} ${H.PROLOGUE_HAUT}` : H.EPILOGUE_HAUT) : null, b.etoile && b.etoile.neuve ? blocEtoile(i, b.etoile) : null, (b.drapeaux || []).length ? el('div', { classe: 'trophee pav-pris' }, el('div', {}, ...b.drapeaux.map((cle) => PANNEAUX.dessiner(DRAPEAUX.lire(cle)))), el('h3', {}, b.drapeaux.length > 1 ? 'Nouveaux pavillons !' : 'Nouveau pavillon !'), el('p', {}, `${b.drapeaux.map(DRAPEAUX.nomDe).join(', ')}. À hisser depuis l'onglet Log Pose.`)) : null, blocRenom(b.renom),
        ordre ? el('div', { classe: 'trophee' }, el('h3', {}, 'Pris à son bord'), ligne('', `Ordre « ${ordre.nom} ». `, ordre.texte), el('p', {}, 'Ton ordre et ton emblème se choisissent au Chantier.')) : null,
        recrues.length ? el('div', { classe: 'recrues' }, el('h3', {}, recrues.length > 1 ? 'Ils rejoignent l\'équipage' : 'Rejoint l\'équipage'), el('div', { classe: 'grille auto' }, ...recrues)) : null,
        iles.length ? ligne('nouvelles-iles', iles.length > 1 ? 'Nouvelles îles : ' : 'Nouvelle île : ', iles.join(', ')) : null, b.foudre ? ligne('defi-gagne', '⚡ Gagnée en Tempête. ', 'La foudre brille sur ta carte.') : null,
        b.defis.length ? ligne('defi-gagne', b.defis.length > 1 ? 'Défis tenus : ' : 'Défi tenu : ', b.defis.map((d) => F.lire(d).nom).join(', ') + ` (${b.defis.length * P.primeDefi(i)} berrys de la prime).`) : null, ...b.payes.map((c) => ligne('defi-gagne', direSorte(c), `${c.nom} (${paie(c)}).`)),
        b.maitrises.length ? ligne('maitrises', 'Maîtrise : ', b.maitrises.map(direMaitrise).join(', ')) : null, b.premiere ? el('blockquote', { classe: 'feuillet' }, el('h3', {}, `${H.coupure(i.id) ? 'Dans le journal du matin' : 'Page trouvée'} : ${H.page(i.id).titre}`), el('p', {}, H.page(i.id).texte)) : null, bientot(),
      ];
    }
    /** Fete une victoire. avant : la partie telle qu'elle etait avant le combat. */
    function ecranVictoire(i, b, finale, suite, avant) {
      const reste = aPlacer(partie), mots = b.mots ? b.mots : b.bete ? `${i.nom} replonge en grondant. La route est libre.` : b.ordre ? `${i.nom} baisse pavillon. Son capitaine te salue.` : b.etoile ? `${i.nom} : la revanche est gagnée.` : i.nom + ' est à toi.', bouton = (nom, clic, classe = '') => el('button', { classe, clic }, nom); SONS.musique('victoire'); SONS.jouer('victoire');
      BILAN.montrer(ctx, { biome: i.biome, lieu: i.lieu, titre: finale ? (i.id === FIN_RONDE ? 'La tempête se lève' : 'Le soleil se lève sur Elbaf') : 'Victoire !', mots, avant, apres: partie, recrues: b.recrues, gagner: () => SONS.jouer('parfait'), blocs: blocsVictoire(i, b, finale),
        gains: [{ classe: 'ecus', valeur: b.ecus, ecrire: (n) => `+${n} berrys` }, { classe: 'planches', valeur: b.planches, ecrire: (n) => '+' + pluriel(n, 'planche') }, { classe: 'xp-gagnee', valeur: b.xp, ecrire: (n) => `+${n} XP` }, ...(b.pieces ? [{ classe: 'gemmes', valeur: b.pieces, ecrire: (n) => '+' + pluriel(n, 'pièce') }] : []), ...(b.offertes ? [{ classe: 'tournees', valeur: b.offertes, ecrire: (n) => '+' + pluriel(n, 'tournée') + (n > 1 ? ' offertes' : ' offerte') }] : [])],
        boutons: b.suite ? [bouton(b.suite, suite, 'principal')] : [bouton(partie.escale ? 'Retourner sur l\'île' : 'Reprendre la mer', suite, 'principal'), partie.comptoir.offertes ? bouton('Aller à la taverne', () => ecranTaverne()) : null, reste ? bouton(`Choisir ${pluriel(reste, 'talent')}`, ecranEquipage) : null, N.disponible(partie) ? bouton('Améliorer le navire', ecranChantier) : null] });
    }

    // --- a pied sur l'ile ----------------------------------------------------------------------------
    const icon = () => P.ile(partie.escale.ile), sol = () => E.sol(partie);
    const marche = PROMENADE.creer(ctx, {
      ile: sol, graine: () => 101 + D.ILES.indexOf(icon()) * 13 + E.zonesDe(partie.escale.ile).indexOf(partie.escale.zone) * 7, lire: () => E.ici(partie), libre: (x, y) => E.libre(partie, x, y), passe: (a, b) => E.passe(partie, a, b), chemin: (de, vers) => E.chemin(partie, de, vers), cheminVers: (de, vers) => E.cheminVers(partie, de, vers), ronde: (o, ms) => E.ronde(partie, o, ms), surprise: E.surprise,
      pos: () => partie.escale.pos, poser: (pos) => { partie = E.deplacer(partie, pos); }, garder: () => avancer(partie), chef: () => P.imageDe(partie, partie.equipe[0]), suite: () => CHOEUR.autour(partie).equipe.slice(1).map((id) => P.imageDe(partie, id)), aura: (n) => EXPLOITS.aura(partie, n ? CHOEUR.autour(partie).equipe[n] : partie.equipe[0]),
      actif: (o) => E.actif(partie, o), visible: (o) => E.visible(partie, o), ouvert: (o) => E.ouvert(partie, o), allume: (o) => E.allume(partie, o), ids: (o) => E.silhouettes(partie, o).map(EVOLUTIONS.image), qui: (o) => E.recrue(partie, o), touchable: (o) => E.touchable(partie, o), visage: (o) => E.visageDe(partie, o), signe: (o) => E.signeDe(partie, o), guide: () => E.guide(partie), acces: E.acces, ferme: (o) => E.motFerme(partie, o), annonces: () => E.annonces(partie),
      epreuve: () => E.epreuve(partie), reussirEpreuve, enigme: () => E.etatEnigme(partie), noterEnigme: (e) => { partie = E.jouerEnigme(partie, e); }, faite: () => E.enigmeFaite(partie), nu: () => E.nu(partie), aspect: (o) => E.aspect(partie, o), fete: () => E.fete(partie), air: () => { const l = sol(); return AIRS.pourLieu({ ile: partie.escale.ile, zone: partie.escale.zone || 'ile', biome: l.interieur || l.biome, fete: E.fete(partie) }); }, duel: () => AIRS.pourCombat(partie.escale.ile, 'combat'), rumeurs: () => RUMEURS.pour({ ile: partie.escale.ile, zone: partie.escale.zone || 'ile', lieu: sol(), enFete: AIRS.FESTIFS.includes(E.fete(partie)) }), pas: ({ x, y }) => BRUITAGES.pasSur({ ou: `${partie.escale.ile}/${partie.escale.zone || 'ile'}`, lettre: (sol().plan[y] || '')[x], lieu: sol() }), passants: (presents) => { const { ile, zone } = partie.escale; return FLANEURS.tracer(ile, zone || 'ile', E.ici(partie), presents, { ronde: VIREES.ronde(ile, zone), nuees: VIREES.nuees(ile, zone) }); }, nuees: () => { const { ile, zone } = partie.escale; return NUEES.poser(ile, VIREES.nuees(ile, zone)); }, penche: () => E.penche(partie), sansOmbre: () => E.sansOmbre(partie), enPartance: () => Boolean(enPartance || aFeter.length), demanderCap,
      franchir: (o) => { avancer(E.franchir(partie, o)); suivreIle(); }, accueil: () => E.accueil(partie), jouer: jouerScene, accueillir: accueillirABord, decouvrir: (cle) => ouvrirFruit(cle, true), acheter: (adresse) => ouvrirBoutique(adresse), lireAvis: () => AVIS_PRIMES.ouvrir({ el, vignette: ctx.moteur().vignette, lire: () => partie, jouer: SONS.jouer }), ecran: (nom) => quitterVers({ chantier: ecranChantier, taverne: ecranTaverne, donjon: descente.ouvrir }[nom]), partir: () => { if (!enPartance) reprendreLaMer(); },
      proposer: (c) => E.proposer(partie, c), accomplir, combattre: (c, deDos) => combattreEscale(c, deDos), entete: () => entete(), bord: () => bord(),
      menu: () => [...(CARTE_VILLE.ouverte(partie) ? [['Carte de la ville', () => ouvrirCarteVille(), 'carte', 'C']] : []), ['Équipage', () => quitterVers(ecranEquipage), 'equipage'], ['Chantier', () => quitterVers(ecranChantier), 'chantier'], ['Quêtes', () => ouvrirJournal(), 'quetes', 'J'], ['Aide', () => ctx.ouvrirAide(), 'aide'], ['Menu', () => quitterVers(ctx.quitter), 'menu']],
    });
    function reprendreLaMer() { const i = partie.escale.ile; avancer(E.quitter(partie)); marche.fermer(); ileChoisie = partie.gagnees.includes(i) ? null : i; merVue = P.ile(i).mer; ecranCarte(); }
    /** Une seule fois, quand l'histoire d'Impel Down est finie : son donjon s'ouvre. */
    /** Une seule fois, des que l'histoire d'Impel Down est finie : la prison devient un donjon. Vrai si l'on y descend tout de suite. */
    async function annoncerDonjon() { if (partie.donjon || !DONJON.ouvert(partie)) return false; avancer({ ...partie, donjon: DONJON.lire(partie) }, true); SONS.jouer('cloche'); const oui = await DESCENTE.presenter(el); if (oui) { marche.fermer(); descente.ouvrir(); } return oui; }
    /** De meme pour les donjons des iles. Vrai si l'on y va tout de suite. */
    async function annoncerSeries() { const { l, p } = DONJONS.nouveaux(partie); if (!l.length) return false; avancer(p, true); SONS.jouer('cloche'); const cle = await DONJONS.presenter(el, l); if (cle) { marche.fermer(); ouvrirSerie(cle); } return Boolean(cle); }
    const mettreLeCap = (i) => { avancer(E.quitter(partie)); marche.fermer(); ileChoisie = merVue = null; accoster(i); };
    /** L'histoire d'ici est finie : on part pour l'ile suivante, ou on reste. Vrai si l'on part. */
    async function demanderCap() {
      if (aFeter.length) { await new Promise((ok) => { setTimeout(ok, SOUFFLE); }); await feterCompletes(); if (!enPartance) return false; }
      if (await annoncerDonjon() || await annoncerSeries()) { enPartance = null; return true; }
      const ici = icon(), vers = P.ile(enPartance); enPartance = null; await new Promise((ok) => { setTimeout(ok, SOUFFLE); }); SONS.jouer('cloche');
      const part = await PARTANCE.demander({ ici, vers, niveau: P.ennemisDe(partie, vers.id)[0].niveau, moyen: P.niveauMoyen(partie), reste: E.reste(partie, ici.id) }, { el, vignette: ctx.moteur().vignette, chef: P.imageDe(partie, partie.equipe[0]) }); if (part) mettreLeCap(vers); return part;
    }
    const quitterVers = (ecran) => { avancer(partie); marche.fermer(); ecran(); };
    const ecranIle = (annonce) => { finie = E.contee(partie, partie.escale.ile); PORTRAITS3D.suivre({ image: P.imageDe(partie, partie.equipe[0]), nom: nomDe(partie.equipe[0]), prime: PRIME.de(partie) }); marche.ouvrir(annonce); };

    /** On met le cap sur une ile. Une bete peut surgir en route : voir monstres.js. */
    async function accoster(i) {
      const { p, bete } = MONSTRES.naviguer(partie, i.id); avancer(p); if (!bete) { debarquer(i); return; }
      SONS.musique('gardien'); SONS.jouer('plouf'); setTimeout(() => SONS.jouer('rugissement'), GUEULE); const moyen = P.niveauMoyen(partie), choix = await SURGIR.montrer(bete, { el, vignette: ctx.moteur().vignette, jauge: DANGER.jauge(el, bete.danger), butin: [pieces(bete.pieces), ecus(bete.ecus), planches(bete.planches), ...(MONSTRES.neuve(partie, bete) ? [el('small', {}, 'Première fois : pièces doublées')] : [])], attention: bete.niveau > moyen + 2 ? `Ton équipe est de niveau ${moyen}. Cette bête est redoutable.` : '' });
      if (choix === 'fuite') { avancer(MONSTRES.fuir(partie)); SONS.jouer('pas'); debarquer(i); return; } affronterBete(i, bete);
    }
    async function affronterBete(i, bete) {
      const p = partie, c = MONSTRES.combat(p, bete), r = await livrer({ biome: c.biome }, c, { titre: bete.nom, air: 'gardien', fete: BILAN.GRAINE, fiche: { genre: 'bete', lieu: bete.cle } }); if (r.issue === 'abandon') { ecranCarte(); return; }
      if (r.issue === 'defaite') { avancer(r.seuls ? lecon(p, bete.niveau) : MONSTRES.resister(lecon(p, bete.niveau))); const encore = MONSTRES.naviguer(partie, i.id).bete; ctx.ecranDefaite(() => affronterBete(i, encore), ecranCarte, r.seuls ? `La bête garde la route.${SEULS}` : `La bête garde la route${MONSTRES.blessee(partie) ? ', mais elle est blessée : elle aura un niveau de moins' : ''}. Tu regagnes le port avec un peu d'expérience.`, pistes()); return; }
      const v = MONSTRES.vaincre(p, bete, r); avancer(v.partie, true); ecranVictoire({ id: bete.cle, nom: bete.nom, biome: c.biome }, { nouvelles: [], defis: [], ...v.bilan }, false, () => debarquer(i), p);
    }
    /** Les images de ceux qui vivent sur une ile partent devant. */
    const annoncer = (ile) => IMAGES.accueillir([...new Set(Object.values((CONTREES.lire(ile) || {}).gens || {}).flatMap((g) => [g.id, g.masque && g.masque.id]))].filter(Boolean));
    function debarquer(i) { annoncer(i.id); const premiere = !E.fouille(partie, i.id).faits && !partie.gagnees.length, montrer = () => ecranIle(premiere ? MARCHER : i.texte); avancer(E.debarquer(partie, i.id)); finie = E.contee(partie, i.id); suivreIle(); if (auPrologue()) prologue(montrer); else jouerMoment(i.id + ':arrivee').then(montrer); }
    /** Fete la derniere trouvaille d'une ile, quelle qu'elle soit : tresor, rencontre ou epreuve. */
    function saluerFouille(avant) { const { ile } = partie.escale, a = E.fouille(avant, ile), b = E.fouille(partie, ile); if (a.faits === a.total || b.faits < b.total) return; SONS.jouer('parfait'); noter('Île fouillée de fond en comble', `${icon().nom} n'a plus de secret.`, 'or'); }
    function reussirEpreuve() { const avant = partie, r = E.reussir(partie); avancer(r.p); noterNiveaux(r.montees || []); suivreIle(); saluerFouille(avant); return r; }
    function accomplir(cle, action) {
      if (action === 'mer') return { texte: '', sortie: reprendreLaMer }; if (action === 'cap') { const i = P.ile(E.suivante(partie, partie.escale.ile)); return { texte: '', sortie: () => mettreLeCap(i) }; }
      const avant = partie, r = E.accomplir(avant, cle, action); if (r.p !== avant) avancer(r.p); noterContrats(r.payes || []); noterNiveaux(r.montees || []); if (r.p !== avant) { suivreIle(); saluerFouille(avant); }
      return { titre: 'Un mot laissé là', ...r };
    }
    function entete() {
      const f = E.fouille(partie, partie.escale.ile), q = E.quete(partie), a = E.plume(partie, partie.escale.ile);
      return [el('div', { classe: 'tete-ligne' }, el('h2', {}, icon().nom), el('div', { classe: 'bourse' }, el('span', { title: 'Coffres, croix, messages, recrues et passages trouvés' }, `Fouille ${f.faits}/${f.total}`),
a ? el('span', { classe: 'cap-tete', title: a.accordee ? 'Quand aucune quête n\'est en cours, la flèche mène aux trouvailles qui restent.' : 'Fouille l\'île : à ce compte, la plume montre les trouvailles qui restent.' }, cadran(a.accordee), a.accordee ? `Veille-cap : encore ${a.reste}` : `Veille-cap ${a.faits}/${a.besoin}`) : null, ecus(partie.ecus), planches(partie.planches), partie.escale.entrain ? el('span', { title: 'Grâce au feu de camp' }, `Entrain +${E.ELAN_VEILLEE} élan`) : null)), el('p', { role: 'status' }, q ? el('b', { classe: 'quete-nom' }, `${q.nom} `) : null, E.objectif(partie))];
    }
    const jaugeXp = (m) => el('div', { classe: 'xp' }, el('i', { style: `width:${m.niveau >= P.NIVEAU_MAX ? 100 : Math.min(100, m.xp / P.xpPour(m.niveau) * 100)}%` }));
    const bord = () => partie.equipe.map((id) => { const m = P.membre(partie, id), libres = P.talentsLibres(m), n = el('div', { classe: libres ? 'signale' : '', role: 'img', 'aria-label': `${nomDe(id)}, niveau ${m.niveau}` + (libres ? ', un talent à choisir' : '') }, ctx.moteur().vignette(EVOLUTIONS.image(m), 44, 44, 'tete'), el('small', {}, String(m.niveau)), jaugeXp(m)); n.title = `${nomDe(id)}, niveau ${m.niveau}, ${D.STYLES[D.PERSOS[id].style].nom}`; return n; });

    /** L'histoire voulait cette defaite : elle continue, et l'ile est passee quand meme. */
    async function tomber(i, avant) {
      const v = P.victoire(avant, i.id), s = E.ouvrirSuites(E.conquerir(v.partie)), { ecus: e, xp, pieces: n, offertes: t } = v.bilan; avancer(s.p, true); ileChoisie = null; if (s.nouvelles.length) merVue = null; noterNiveaux(v.bilan.montees);
      await jouerMoment(i.id + ':victoire'); suivreIle(); ecranIle(`Personne n'a gagné, ce jour-là. Vous êtes en vie : +${e} berrys, +${xp} XP, +${pluriel(n, 'pièce')}, +${pluriel(t, 'tournée')}.`);
    }
    /** Une phrase sur le butin d'un petit combat. */
    const resumer = (b) => ['Victoire !', `+${b.ecus} berrys, +${b.xp} XP${b.planches ? `, +${pluriel(b.planches, 'planche')}` : ''}.`, b.recrues.length ? `À bord : ${b.recrues.map(nomDe).join(', ')}.` : ''].filter(Boolean).join(' ');
    async function combattreEscale(cle, deDos = false) {
      const avant = partie, decor = sol().biome, o = E.objetDe(avant, cle), lieu = E.theatre(avant, o), i = { ...icon(), biome: decor, lieu }, gardien = o.genre === 'gardien', seul = !gardien && E.estSeul(o), c = E.combat(avant, cle, deDos), tentes = gardien ? defisRestants(avant, i) : []; marche.fermer(); avancer(E.engager(avant, cle));
      const r = await livrer(i, c, { titre: gardien ? titreDe(avant, i) : seul ? 'Seul contre tous' : 'Une bande vous barre la route', tentes, note: deDos ? `Pris de dos ! +${E.ELAN_SURPRISE} élan.` : gardien && !c.perdu ? direPrepare(c.crans || 0, true) : '', air: gardien || seul ? 'gardien' : 'combat', decor, lieu, fete: gardien ? BILAN.GRAINE : null });
      if (r.issue === 'defaite' && c.perdu) { tomber(i, avant); return; }
      if (r.issue === 'victoire' && gardien) { gagner(i, c.perdu ? E.recompenserExploit(avant) : avant, r, tentes, E.conquerir, () => { suivreIle(); ecranIle(`Ton drapeau flotte sur l'île.${avant.escale.revanche ? ` ${nomDe(P.ennemisDe(partie, i.id)[0].id)} attend déjà sa revanche.` : ''}`); }); return; }
      if (r.issue === 'victoire') { const v = E.vaincre(avant, cle, r); avancer(v.p); SONS.jouer('victoire'); noterContrats(v.bilan.payes); noterNiveaux(v.bilan.montees); noterMaitrises(v.bilan.maitrises); for (const suite of SCENES.enAttente(partie)) await jouerScene(suite); suivreIle(); ecranIle(resumer(v.bilan)); return; }
      if (r.issue === 'defaite') { SONS.jouer('defaite'); { const appris = lecon(avant, c.ennemis[0].niveau, gardien ? i.id : null, r.seuls); avancer(E.auBateau(r.seuls ? appris : E.ceder(appris, cle))); } ecranIle('Vous vous réveillez à l\'abri, un peu plus aguerris. ' + (gardien ? (direUsure(partie, i.id) || direRevanche(partie, i.id) || 'Rien n\'est perdu.') + (r.seuls ? SEULS : '') : E.fraicheur(partie, o) >= E.fraicheur(avant, o) ? 'Rien n\'est perdu.' : seul ? 'Tu connais mieux ses coups : la prochaine fois, ce sera un peu moins dur.' : 'Ils y ont laissé des forces : la prochaine fois, ce sera un peu moins dur.')); const [x] = BUTS.pistes(partie); if (x) noter('Pour revenir plus fort', `${x.texte} (${x.detail}).`); return; }
      avancer(E.auBateau(avant)); ecranIle('Vous vous repliez à l\'abri.');
    }

    /** Un fruit du demon : qui le mange ? neuf : il sort d'un coffre. */
    const ouvrirBoutique = (adresse) => ECHOPPE.ouvrir(adresse, { el, vignette: ctx.moteur().vignette, lire: () => partie, changer: (q) => { avancer(q); marche.actualiser(); }, jouer: SONS.jouer });
    const ouvrirFruit = (cle, neuf) => FESTIN.ouvrir({ cle, neuf }, { el, vignette: ctx.moteur().vignette, lire: () => partie, manger: (id) => { avancer(FRUITIER.manger(partie, cle, id)); }, jouer: SONS.jouer });
    // --- equipage et talents ------------------------------------------------------------------------------
    /** Rangee de cinq losanges : pris, a choisir, ferme. */
    const crans = (id) => el('span', { classe: 'crans' }, ...P.arbreDe(partie, id).map((x) => el('i', { classe: x.pris ? 'pris' : x.ouvert ? 'libre' : '' }, x.pris ? '◆' : '◇')));
    function boutonTalents(m) { const n = P.talentsLibres(m); return el('button', { classe: 'talents-carte' + (n ? ' a-choisir' : ''), 'data-action': 'talents', 'aria-label': `Talents de ${nomDe(m.id)}` + (n ? `, ${n} à choisir` : ''), clic: () => ouvrirTalents(m.id) }, n ? `Talents : ${n} à choisir` : 'Talents', crans(m.id)); }
    /** Ses evolutions : combien il en a faites, et s'il peut faire la suivante. */
    function boutonEvolutions(m) {
      const c = EVOLUER.compte(partie, m); if (!c) return null; const dire = c.possible ? 'Peut évoluer !' : 'Évolutions';
      return el('button', { classe: 'talents-carte' + (c.possible ? ' a-choisir' : ''), 'data-action': 'evolutions', 'aria-label': `${dire} ${c.pris} sur ${c.total}`, clic: () => ouvrirEvolutions(m.id) }, dire, el('span', { classe: 'crans' }, `${c.pris}/${c.total}`));
    }
    const ouvrirEvolutions = (id) => { const avant = partie.equipe; return EVOLUER.ouvrir(id, { el, vignette: ctx.moteur().vignette, lire: () => partie, calme: document.documentElement.dataset.animations === 'calmes', evoluer: () => { avancer(P.evoluer(partie, id)); SONS.jouer('victoire'); }, montrer: (cle) => { avancer(P.montrerForme(partie, id, cle)); SONS.jouer('pas'); }, fermer: () => { ecranEquipage(); const sorti = avant.find((x) => !partie.equipe.includes(x)); if (sorti) ctx.avertir(`${nomDe(sorti)} passe en réserve : il se bat maintenant aux côtés de ${nomDe(id)}.`); } }); };
    /** Promotion possible : un bouton dore des que le niveau et les evolutions y sont, sinon ce qui manque. Un double clic n'en paie qu'une : la suivante attend que l'on ait vu la premiere. */
    /** Plus fort que tout ce que cette mer peut lui opposer : l'experience ralentit, et la carte dit pourquoi et comment la retrouver. */
    function ligneHorizon(m) {
      const part = P.partHorizon(partie, m.niveau); if (m.niveau >= P.NIVEAU_MAX || part >= 1) return null;
      return el('p', { classe: 'promotion horizon', title: `Jusqu'au niveau ${P.horizon(partie)}, cette mer lui apprend tout ce qu'elle sait. Au-delà, il faut plus fort que soi : chaque île que l'histoire ouvre rend l'expérience entière.` }, `Il lui faut plus fort que soi : expérience ÷${Math.round(1 / part)}`);
    }
    function lignePromotion(m) {
      const o = P.promotion(partie, m); if (!o) return m.grade ? el('p', { classe: 'promotion' }, 'Promotions terminées') : null; if (o.sacre) return ligneSacre(m, o); if (o.attend === 'forme') return el('p', { classe: 'promotion', title: `Il faut atteindre « ${o.forme.nom} » dans ses évolutions${m.niveau < o.niveau ? `, et le niveau ${o.niveau}` : ''}.` }, `${o.nom} : encore ${pluriel(o.evolutions, 'évolution')}`); if (o.bloque) return el('p', { classe: 'promotion' }, `${o.nom} au niveau ${o.niveau}`);
      return el('button', { classe: 'promouvoir', 'data-action': 'promouvoir', disabled: partie.ecus < o.prix, clic: () => { if (performance.now() - promuA < PAUSE_PROMOTION) return; promuA = performance.now(); avancer(P.promouvoir(partie, m.id)); SONS.jouer('victoire'); noter('Promotion !', `${nomDe(m.id)} passe ${o.nom}.`, 'or'); ecranEquipage(); } }, `Promouvoir ${o.nom} (${o.prix} berrys)`);
    }
    /** Le pouvoir unique, en tete des talents. Celui du heros se lit avant d'etre a lui : on sait ce qui l'attend. */
    function pouvoirDe(m) {
      const x = POUVOIRS.TOUS[m.id]; if (!x) return null; const actif = POUVOIRS.de(m.id, EVOLUTIONS.sacre(m)), futur = !EVOLUTIONS.sacre(m) && EVOLUTIONS.sacrable(m.id) ? POUVOIRS.de(m.id, true).plus : null;
      return el('p', { classe: `pouvoir-unique${actif ? '' : ' a-venir'}`, style: `--rarete:${TAVERNE.RARETES[actif ? EQUIPAGE.rangDe(m) : 'souverain'].couleur}` }, el('small', {}, actif ? 'Pouvoir unique, toujours actif' : 'Pouvoir unique, une fois Souverain'), el('b', {}, (actif || x).nom), el('span', {}, (actif || x).texte), futur ? el('span', { classe: 'pouvoir-futur' }, `Une fois Souverain, ${futur}`) : null);
    }
    /** Sa Zone, s'il en a une : ce qu'elle lui donne quand il reste seul debout. */
    const zoneDe = (m) => {
      const actuelle = TRANSE.lire(m), z = actuelle || (EVOLUTIONS.sacrable(m.id) ? TRANSE.lire({ ...m, grade: EVOLUTIONS.gradeDuSacre(m.id) }) : null); if (!z) return null;
      return el('p', { classe: `pouvoir-unique zone-unique${actuelle ? '' : ' a-venir'}`, style: `--rarete:${z.couleur}` }, el('small', {}, actuelle ? 'Dernier debout, une fois par combat' : 'Dernier debout, une fois Souverain'), el('b', {}, `★ ${z.nom}`), el('span', {}, `${z.texte}. Dure ${z.duree} tours.`));
    };
    /** Le dernier rang, pour ceux qui peuvent le prendre : ce qui manque encore, ou le bouton du sacre. */
    function ligneSacre(m, o) {
      const manque = { forme: () => `Souverain à partir de ${EVOLUTIONS.formeDuSacre(m.id).nom}`, niveau: () => (o.epreuve ? EQUIPAGE.epreuves(m, o) : `Souverain au niveau ${o.niveau}`), etages: () => EQUIPAGE.epreuves(m, o), ile: () => EQUIPAGE.epreuves(m, o), place: () => 'Déjà deux Souverains au combat' }[o.attend]; if (manque) return el('p', { classe: 'promotion sacre-attend', title: o.attend === 'place' ? `Mets l'un des deux en réserve, et ${nomDe(m.id)} pourra devenir Souverain.` : o.epreuve ? EQUIPAGE.exigence(o) : '' }, manque());
      const agir = async () => { if (partie.ecus < o.prix) return; const avant = m; avancer(P.promouvoir(partie, m.id)); const apres = P.membre(partie, m.id); if (apres.grade === avant.grade) return; await SACRE.montrer(avant, apres, { el, planche: ctx.moteur().planche, jouer: SONS.jouer, calme: calmes() }); ecranEquipage(); };
      return el('button', { classe: 'promouvoir sacrer', 'data-action': 'promouvoir', disabled: partie.ecus < o.prix, clic: agir }, `Devenir Souverain (${o.prix} berrys)`);
    }
    function ouvrirTalents(id) {
      const d = el('dialog', { classe: 'talents-choix', 'aria-label': `Talents de ${nomDe(id)}` }); document.getElementById('cadre').append(d); d.addEventListener('close', () => { d.remove(); ecranEquipage(); });
      const remplir = () => {
        const m = P.membre(partie, id), choix = (x, cle) => { const t = DONS.lire(`${id}:${cle}`), pris = x.pris === cle, aussi = x.eveille && x.ouvert && !pris; return el('button', { classe: pris ? 'pris' : '', 'aria-pressed': String(pris), disabled: !x.ouvert, 'data-talent': cle, clic: () => { avancer(P.choisirTalent(partie, id, cle)); SONS.jouer('soin'); remplir(); d.querySelector(`[data-talent="${cle}"]`).focus(); } }, el('b', {}, t.nom), aussi ? el('i', { classe: 'par-eveil' }, '★ Éveil : compte aussi') : null, el('span', {}, t.texte)); }; // en bleu, son choix et lui seul ; l'autre talent d'un palier eveille porte une etoile
        d.replaceChildren(el('header', {}, ctx.moteur().vignette(EVOLUTIONS.image(m), 64, 64, 'tete'), el('div', {}, el('h2', {}, nomDe(id)), el('p', {}, `Niveau ${m.niveau} · ${SOIGNEURS.metier(id)}. En bleu, ton choix : un par palier, à changer quand tu veux.${m.eveil ? ` Éveil ${m.eveil} : ${m.eveil > 1 ? `sur les ${m.eveil} premiers paliers` : 'au premier palier'}, l'autre talent compte aussi.` : ' Un double, à la taverne, éveille un palier entier.'}`)), el('button', { clic: () => d.close() }, 'Fermer')), ...[pouvoirDe(m), zoneDe(m)].filter(Boolean), el('ol', {}, ...P.arbreDe(partie, id).map((x) => el('li', { classe: x.ouvert ? '' : 'ferme' }, el('span', { classe: 'palier' }, `Niv. ${x.palier}`), ...x.choix.map((cle) => choix(x, cle))))));
      };
      remplir(); d.showModal(); const premier = d.querySelector('li button:not(:disabled):not(.pris)'); if (premier) premier.focus();
    }

    /** Carte complete d'un membre : forces, experience, talents, promotion, place au combat, entrainement. Son dos montre ses attaques. */
    function carteDe(m, ouverte) {
      const dedans = partie.equipe.includes(m.id), max = m.niveau >= P.NIVEAU_MAX, prix = P.prixEntrainement(m, partie), jauge = jaugeXp(m), xp = EQUIPAGE.direXp(m); jauge.classList.add('chiffree'); jauge.append(el('b', {}, xp)); jauge.title = max ? xp : `Encore ${EQUIPAGE.milliers(P.xpPour(m.niveau) - m.xp)} d'expérience avant le niveau ${m.niveau + 1}.`;
      const placer = () => { if (!dedans && P.basculerEquipe(partie, m.id) === partie) { vueEquipage = { ...vueEquipage, echange: m.id }; ecranEquipage(); scene.querySelector('.poste-face:not(:disabled)').focus(); return; } avancer(P.basculerEquipe(partie, m.id)); SONS.jouer('pas'); ecranEquipage(); };
      const c = ctx.cartemembre(m, jauge, boutonTalents(m), boutonEvolutions(m), lignePromotion(m), ligneHorizon(m), el('button', { classe: 'placer' + (dedans ? '' : ' principal'), 'data-action': 'placer', disabled: dedans && partie.equipe.length < 2, clic: placer }, dedans ? 'Mettre en réserve' : 'Envoyer au combat'), el('button', { 'data-action': 'entrainer', disabled: max || partie.ecus < prix, clic: () => { avancer(P.entrainer(partie, m.id)); SONS.jouer('soin'); ecranEquipage(); } }, max ? 'Niveau maximum' : `Entraîner : niv. ${m.niveau + 1} (${prix} berrys)`));
      if (dedans) c.classList.add('dedans'); return ctx.retournable(lisible(c), m, ouverte);
    }
    /** Quand il y a trop a lire pour l'ecran, c'est le texte qui defile, ou que soit la molette sur la carte : les boutons, eux, restent toujours sous les yeux. */
    function lisible(carte) {
      const texte = el('div', { classe: 'carte-texte' }), lignes = [...carte.children].filter((n) => !n.matches('.carte-image, .carte-rarete, h3, button, .promotion')); lignes[0].before(texte); texte.append(...lignes); carte.classList.toggle('serree', carte.querySelectorAll('.promotion').length > 1);
      carte.addEventListener('wheel', (ev) => { if (!texte.contains(ev.target)) texte.scrollTop += ev.deltaY * (ev.deltaMode ? 33 : 1); }, { passive: true }); return carte;
    }
    /** Ce qui permet de retrouver le bouton actif apres avoir redessine la page. */
    const marqueDe = (n) => ['membre', 'reglage', 'meneur', 'action'].filter((k) => n && n.dataset && n.dataset[k]).map((k) => `[data-${k}="${n.dataset[k]}"]`)[0];
    function ecranEquipage() {
      const ancienne = scene.querySelector('.page.equipage'), liste = ancienne && ancienne.querySelector('.reserve'), haut = liste ? liste.scrollTop : 0, actif = ancienne && marqueDe(document.activeElement), deDos = ancienne && ancienne.querySelector('.retournee'), avant = ancienne && ancienne.dataset.choisi, lu = ancienne && ancienne.querySelector('.carte-texte'), ligne = lu ? lu.scrollTop : 0;
      vueEquipage = EQUIPAGE.accorder(partie, ancienne ? vueEquipage : { ...vueEquipage, echange: null }); const id = vueEquipage.choisi, regler = (champs) => { vueEquipage = { ...vueEquipage, ...champs }; ecranEquipage(); };
      const page = EQUIPAGE.creer(ctx, partie, vueEquipage, carteDe(P.membre(partie, id), Boolean(deDos && deDos.dataset.id === id)), FICHES.ligneLiens(partie.equipe, 'Deux membres d\'un même groupe se renforcent. À trois ou quatre, encore plus.'), {
        choisir: (qui) => regler({ choisi: qui, echange: null }), regler, chercher: (cherche) => { vueEquipage = { ...vueEquipage, cherche }; },
        prendre: (sortant) => { const entrant = vueEquipage.echange; avancer(P.remplacer(partie, sortant, entrant)); SONS.jouer('recrue'); regler({ echange: null, choisi: entrant }); const n = scene.querySelector(`[data-membre="${entrant}"]`); if (n) n.focus(); },
        mener: (qui) => { avancer(P.mener(partie, qui)); SONS.jouer('pas'); ecranEquipage(); },
        deposer: (qui, sur) => { const q = P.deposer(partie, qui, sur); if (q === partie) return; avancer(q); SONS.jouer(q.equipe.includes(qui) ? 'recrue' : 'pas'); regler({ echange: null, choisi: qui }); },
        fruit: async (cle) => { const qui = await ouvrirFruit(cle, false); if (qui) vueEquipage = { ...vueEquipage, choisi: qui, echange: null }; ecranEquipage(); },
        portraits: () => ecranPortraits(),
        equipes: () => MES_EQUIPES.ouvrir({ el, vignette: ctx.moteur().vignette, lire: () => partie, changer: (q, son) => { avancer(q); SONS.jouer(son); },
          fermer: (absents) => { if (!partie.equipe.includes(vueEquipage.choisi)) vueEquipage = { ...vueEquipage, choisi: partie.equipe[0] }; ecranEquipage(); if (absents.length) ctx.avertir(`${MES_EQUIPES.enListe(absents.map(nomDe))} en réserve : deux Souverains et un Divin au plus.`); } }),
        former: () => FORMATION.ouvrir({ el, vignette: ctx.moteur().vignette, lire: () => partie, changer: (q) => { avancer(q); SONS.jouer('pas'); }, fermer: () => ecranEquipage() }),
      });
      page.dataset.choisi = id; if (avant !== id) page.querySelector('.fiche-membre').classList.add('neuve'); afficher(barre('equipage'), page);
      const neuve = page.querySelector('.reserve'), cible = actif && page.querySelector(actif); if (neuve) neuve.scrollTop = haut; if (avant === id) page.querySelector('.carte-texte').scrollTop = ligne; if (cible) cible.focus({ preventScroll: true });
    }

    // --- taverne, chantier, portraits ------------------------------------------------------------------------------
    const calmes = () => document.documentElement.dataset.animations === 'calmes';
    function ecranTaverne() {
      const payer = (n) => {
        const r = TAVERNE.tirer(partie, n); if (!r.tirages.length) return; avancer(r.p); const possible = TAVERNE.devis(partie, n).possible;
        TIRAGE.montrer(r.tirages, { el, vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, jouer: SONS.jouer, calme: calmes(), encore: possible ? { texte: n > 1 ? 'Encore dix' : 'Encore une', faire: () => { noterContrats(r.payes); payer(n); } } : null,
          fermer: () => { noterContrats(r.payes); ecranTaverne(); const b = scene.querySelector(`[data-tournees="${n}"]:not(:disabled)`); if (b) b.focus({ preventScroll: true }); } });
      };
      afficher(barre('taverne'), COMPTOIR.creer(el, partie, { vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, calme: calmes(), annonces: ctx.options().annonces, payer })); SONS.rumeur(RUMEURS.ECRANS.taverne);
    }
    let quai = { ...CHANTIER.VUE };
    /** repere : ce qui doit garder le clavier apres un geste. */
    function ecranChantier(repere) {
      const page = scene.querySelector('.volet-page'), haut = page ? page.scrollTop : 0, reglage = (plus) => { const change = plus.volet && plus.volet !== quai.volet; quai = { ...quai, ...plus, ...(plus.navire && plus.navire !== (quai.navire || FLOTTE.choisi(partie)) ? { depuis: performance.now() } : {}) }; ecranChantier(plus.salle ? `[data-salle="${plus.salle}"]` : plus.navire ? `[data-navire="${plus.navire}"]` : `[data-volet="${quai.volet}"]`); if (change) scene.querySelector('.volet-page').scrollTop = 0; };
      const geste = (q, son, ou) => { if (q === partie) return; avancer(q); SONS.jouer(son); ecranChantier(ou); };
      const ameliorer = (cle) => { const avant = N.emplacements(partie); avancer(N.ameliorer(partie, cle)); SONS.jouer('recrue'); if (N.emplacements(partie) > avant) noter('Ton navire se renforce', `Il peut porter ${N.emplacements(partie)} pièces.`, 'or'); ecranChantier(`[data-pose="${cle}"]`); };
      afficher(barre('chantier'), CHANTIER.creer(el, partie, quai, { vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, calme: calmes(), regler: reglage, ameliorer, construire: (cle) => { quai = { ...quai, depuis: performance.now() }; geste(FLOTTE.construire(partie, cle), 'recrue', `[data-navire="${cle}"]`); noter(FLOTTE.NAVIRES[cle].nom, `Il est à toi. ${FLOTTE.texte(cle)}`, 'or'); }, prendre: (cle) => geste(FLOTTE.prendre(partie, cle), 'cloche', `[data-navire="${cle}"]`), poster: (salle, id) => geste(BORD.poster(partie, salle, id), 'cloche', `[data-salle="${salle}"]`), monter: (cle) => geste(BORD.monter(partie, cle, N.emplacements(partie)), 'cloche', `[data-monter="${cle}"]`),
        renforcer: (cle) => geste(BORD.renforcerPiece(partie, cle), 'recrue', `[data-renfort="${cle}"]`), choisir: (genre, cle) => geste(N.peindre(partie, genre, cle), 'cristal', `[data-livree="${cle}"]`), ordonner: (cle) => geste(ABORDAGE.choisirOrdre(partie, cle), 'cloche', `[data-ordre="${cle}"]`) })); SONS.rumeur(RUMEURS.ECRANS.chantier);
      scene.querySelector('.volet-page').scrollTop = haut; const but = typeof repere === 'string' && (scene.querySelector(`${repere}:not(:disabled)`) || scene.querySelector('[data-volet][aria-pressed="true"]')); if (but) but.focus({ preventScroll: true });
    }
    const entrainer = ENTRAINER.creer(ctx, { partie: () => partie, avancer, livrer, barre: () => barre('pvp'), retour: () => ecranPvp() });
    const colisee = COLISEE.creer(ctx, { partie: () => partie, avancer, livrer, barre: () => barre('pvp'), retour: () => ecranPvp(), registres: () => palmares.boutons(() => colisee.ouvrir(), ['mon-avis']), palmares: (cle) => palmares.ouvrir(cle, () => colisee.ouvrir()) });
    const palmares = PALMARES.creer(ctx, { partie: () => partie, avancer, barre: () => barre('pvp'), nommer: () => colisee.nommer() });
    /** Une saison du classe a pu finir pendant qu'on etait ailleurs : on passe a la suivante, et on previent. */
    function changerSaison() { const q = CLASSE.tourner(partie); if (q === partie) return; const coffre = CLASSE.lire(q).coffres.length > CLASSE.lire(partie).coffres.length; avancer(q, true); if (coffre) noter('La saison du classé est finie', 'Ton coffre t\'attend dans l\'onglet PVP, au Classé.', 'or'); }
    function ecranPvp() { changerSaison(); afficher(barre('pvp'), ARENE.creer(el, partie, { vignette: ctx.moteur().vignette, registres: () => palmares.boutons(ecranPvp), ouvrir: (cle) => (cle === 'classe' ? colisee : entrainer).ouvrir() })); }
    // --- l'onglet Log Pose : voir horizon.js --------------------------------------------------------------------
    const prixDe = { ecus, planches, pieces, tournees }, notes = { niveaux: noterNiveaux, maitrises: noterMaitrises, contrats: noterContrats };
    /** Ce que la premiere victoire a ce palier ouvre d'autre : les decors du navire, et les surnoms. */
    const cadeauxDe = (n) => [...Object.entries(N.LIVREES).flatMap(([genre, l]) => Object.values(l).filter((o) => o.voyage === n).map((o) => `${{ couleur: 'Couleur', embleme: 'Emblème', sillage: 'Sillage' }[genre]} « ${o.nom} »`)), ...(({ 1: ['Surnom « L\'Aiguille Folle »'], 5: ['Surnom « Le Dompteur de Tempêtes »'], 10: ['Surnom « Le Fléau du Nouveau Monde »'] })[n] || [])];
    const voyageFou = AIGUILLES.creer(ctx, { partie: () => partie, avancer, livrer, noter: notes, prix: prixDe, cadeaux: cadeauxDe, barre: () => barre('horizon'), sortir: () => ecranHorizon(), nommer: () => colisee.ouvrir(), quitter: ctx.quitter });
    const assaut = ASSAUT.creer(ctx, { partie: () => partie, avancer, livrer, noter: notes, prix: prixDe, barre: () => barre('horizon'), lieu: (id) => E.theatreDuGardien(partie, id), equipe: () => entrainer.ouvrir(), nommer: () => colisee.ouvrir(), retour: () => ecranHorizon() });
    const derniereIle = DERNIERE_ILE.creer(ctx, { partie: () => partie, avancer, livrer, lecon, noter: notes, prix: prixDe, barre: () => barre('horizon'), nommer: () => colisee.ouvrir(), embarquer: accueillirABord, retour: () => ecranHorizon() });
    const CASES_HORIZON = { voyage: () => voyageFou.ouvrir(), semaine: () => voyageFou.ouvrir(true), colosse: () => assaut.ouvrir(), chasses: () => ecranChasses(), exploits: () => ecranExploits(), pavillons: () => ecranPavillons(), rire: () => derniereIle.ouvrir() };
    function ecranHorizon() { SONS.musique('mer'); afficher(barre('horizon'), HORIZON.creer(el, partie, { vignette: ctx.moteur().vignette, ouvrir: (cle) => CASES_HORIZON[cle]() })); }
    function ecranChasses() { afficher(barre('horizon'), HORIZON.page(el, partie, { vignette: ctx.moteur().vignette, prix: prixDe, chasser, retour: ecranHorizon })); }
    function ecranExploits() { const l = scene.querySelector('.comp-gens'), haut = l ? l.scrollTop : 0; afficher(barre('horizon'), COMPAGNONS.page(el, partie, { vignette: ctx.moteur().vignette, retour: ecranHorizon, choisir: ecranExploits, changer: (q) => { SONS.jouer('affiche'); avancer(q, true); ecranExploits(); } })); scene.querySelector('.comp-gens').scrollTop = haut; }
    function ecranPavillons() { const l = scene.querySelector('.pav-tous'), haut = l ? l.scrollTop : 0; afficher(barre('horizon'), PANNEAUX.page(el, partie, { vignette: ctx.moteur().vignette, retour: ecranHorizon, choisir: ecranPavillons, changer: (q) => { SONS.jouer('affiche'); avancer(q, true); ecranPavillons(); } })); scene.querySelector('.pav-tous').scrollTop = haut; }
    /** La chasse du jour : la prime ne tombe que si l'on a tenu le nombre de manches. */
    async function chasser() {
      const p = partie, b = HORIZON.battue(p), r = await livrer({ id: null, biome: b.biome }, b.combat, { titre: `La prime de ${nomDe(b.id)}`, air: 'gardien', lieu: b.lieu, fiche: { genre: 'chasse', lieu: b.id } }); if (r.issue === 'abandon') { ecranChasses(); return; }
      if (r.issue === 'defaite') { avancer(lecon(p, b.combat.ennemis[0].niveau)); ctx.ecranDefaite(chasser, ecranChasses, `${nomDe(b.id)} court toujours. Tu peux retenter autant que tu veux, jusqu'à minuit.`); return; }
      const v = P.escarmouche(p, b.combat.ennemis, { etat: r.etat, ecus: 0, chasse: true }); avancer(v.partie); SONS.jouer('victoire'); noterContrats(v.bilan.payes); noterNiveaux(v.bilan.montees); noterMaitrises(v.bilan.maitrises); ecranChasses();
    }
    /** regarde : le portrait ouvert, garde pendant la partie. */
    function ecranPortraits(id) {
      const suite = Boolean(id), l = scene.querySelector('.galerie ul'), haut = l ? l.scrollTop : 0; if (id) regarde = id;
      afficher(barre('portraits'), CARNET.creer(el, ctx.moteur().vignette, partie, regarde, ecranPortraits, ecranEquipage)); scene.querySelector('.galerie ul').scrollTop = haut; if (suite) { const b = scene.querySelector(`[data-portrait="${id}"]`); if (b) b.focus({ preventScroll: true }); }
    }

    // --- entrees ----------------------------------------------------------------------------------------------------
    /** D'une partie a l'autre, rien de ce qu'on regardait ne doit rester : ni recherche, ni navire ouvert, ni signes deja vus. */
    function oublierVues() { regarde = null; ileChoisie = null; merVue = null; vueEquipage = EQUIPAGE.VUE; quai = { ...CHANTIER.VUE }; vus.equipage = []; vus.chantier = []; large.oublier(); hublot.oublier(); }
    function reprendre(sauvee) {
      const p = E.reprendre(E.retrouver(sauvee)), interrompu = Boolean(sauvee.escale && sauvee.escale.combat); partie = HORIZON.eveiller(FLOTTE.accorder(p)); oublierVues(); if (interrompu) avancer(p);
      const montrer = () => { if (DONJON.lire(partie).cours) { descente.ouvrir(); return; } { const d = DONJONS.enCours(partie); if (d) { series[d.cle].ouvrir(); return; } } if (HORIZON.FIN.ouvert(partie) && LOGPOSE.lire(partie).cours) { voyageFou.ouvrir(); return; } if (partie.escale) ecranIle(interrompu ? 'Tu avais quitté un combat en cours : l\'équipage s\'est mis à l\'abri.' : ''); else ecranCarte(); annoncerPort(); rappeler(); };
      if (auPrologue()) prologue(montrer); else if (aRattraper().length) rattraper().then(montrer); else montrer();
    }
    /** Les moments de l'ile en cours dont la scene n'a pas eu le temps de se jouer : le jeu a ete ferme juste avant. */
    const momentsPasses = () => (partie.escale ? [partie.escale.ile + ':arrivee', ...(partie.gagnees.includes(partie.escale.ile) ? [partie.escale.ile + ':victoire'] : [])] : []);
    const aRattraper = () => [...momentsPasses().filter((quand) => SCENES.moment(partie, quand)), ...SCENES.enAttente(partie)];
    async function rattraper() { for (const quand of momentsPasses()) await jouerMoment(quand); for (const cle of SCENES.enAttente(partie)) await jouerScene(cle); }
    /** « Ou en etions-nous ? » : deux phrases sur l'histoire en cours. */
    function rappeler() { const r = RAPPEL.de(partie); if (r) noter(r.titre, r.texte, 'or', DUREE_RAPPEL); }
    /** Une partie d'avant la grande histoire apprend, une seule fois, que les premieres iles ont change. */
    function annoncerPort() { const neuve = partie.saga === 'neuve'; if (!neuve && partie.saga !== 'suite') return; const arc = SAGA.nouvelle(partie); avancer(SAGA.annoncee(partie)); if (!neuve) { if (arc) noter('L\'histoire continue', `Une nouvelle escale t'attend après ${P.ile(arc.apres).nom} : ${P.ile(arc.ile).nom}. Les îles que tu avais déjà ouvertes le restent.`, 'or'); return; } noter('La grande histoire commence', `Les premières îles sont devenues celles d'East Blue. Ton équipage, ton or et ton navire sont restés : mets le cap sur ${P.ile(PORT).nom}.`, 'or'); }
    // --- le prologue : l'ouverture, Alvida, puis Shells Town ------------------------------------------
    const auPrologue = () => Boolean(partie.escale) && partie.escale.ile === PORT && PROLOGUE.enCours(partie);
    /** Joue ce qu'il en reste, puis `montrer`. Quitter le combat ramene au titre : la partie reprendra au meme endroit. */
    async function prologue(montrer) {
      await jouerMoment(PROLOGUE.MOMENT); if (PROLOGUE.attend(partie) && !(await affronterAlvida())) { ctx.quitter(); return; }
      for (const cle of SCENES.enAttente(partie)) await jouerScene(cle); await jouerMoment(PORT + ':arrivee'); montrer();
    }
    /** Le combat contre Alvida, autant de fois qu'il faut. Renvoie faux si l'on s'en va. */
    async function affronterAlvida() {
      const tuto = TUTORIEL.memoire(); // garde d'un essai a l'autre : une lecon donnee ne se repete pas
      for (;;) {
        const p = partie, c = { ...PROLOGUE.combat(p), tuto }, r = await livrer({ biome: c.biome }, c, { titre: 'L\'abordage d\'Alvida', air: 'gardien', fiche: { genre: 'tutoriel' } }); if (r.issue === 'abandon') return false;
        if (r.issue === 'victoire') { const v = PROLOGUE.vaincre(p, r); avancer(v.partie, true); await new Promise((suite) => { ecranVictoire({ id: PROLOGUE.APRES, nom: 'Alvida', biome: c.biome }, { nouvelles: [], defis: [], ...v.bilan, mots: 'Alvida s\'envole. Son canard reste là, avec ses plans : tu peux le construire au Chantier.', suite: 'Continuer' }, false, suite, p); }); return true; }
        avancer(lecon(p, PROLOGUE.NIVEAU)); if (!(await new Promise((choisir) => { ctx.ecranDefaite(() => choisir(true), () => choisir(false), 'Alvida vous jette tous à l\'eau, et rit très fort. Vous remontez dans la barque, avec un peu d\'expérience.'); }))) return false;
      }
    }
    /** Une nouvelle partie commence en mer : le prologue mene au premier port. */
    function nouvelle(capitaine) { partie = null; oublierVues(); annoncer(PORT); avancer(E.debarquer(P.nouvelle(capitaine), PORT)); prologue(() => ecranIle(MARCHER)); }
    return { reprendre, nouvelle };
  }

  return { creer };
})(DONNEES, PARTIE, ESCALE, NAVIRE, CONTRATS, DEFIS, HISTOIRE, DONS, MAITRISE, ABORDAGE, ORDRES, COMBAT, FICHES, CARNET, JOURNAL, CARTOUCHE, CAP, HUBLOT, CHANTIER, PROMENADE, LARGE, BILAN, EQUIPAGE, SONS, TAVERNE, EVOLUTIONS, EVOLUER, MONSTRES, SURGIR, EMBARQUER, PARTANCE, SCENES, THEATRE, PRIME, FLOTTE, PROLOGUE, SAGA, CHOEUR, TUTORIEL, TEMOIN, AIRS, RUMEURS, BRUITAGES, PORTRAITS3D, POUVOIRS, SACRE, DANGER, FORMATION, FRUITIER, FESTIN, SOIGNEURS, DONJON, DESCENTE, ENTRAINER, COLISEE, PALMARES, CLASSE, LOGPOSE, AIGUILLES, ASSAUT, COMPAGNONS, HORIZON, EXPLOITS, TRANSE, BANDEAU, ETOILES, DRAPEAUX, PANNEAUX, DERNIERE_ILE, DONJONS, TABLEAU_CORRIDA, SERIE_ECRAN, JUSTICE_ECRAN, OMBRES_ECRAN, ORDALIES_ECRAN, MES_EQUIPES, RAPPEL, ECHOPPE, AVIS_PRIMES, EMPLETTES, VIREES, NUEES);
