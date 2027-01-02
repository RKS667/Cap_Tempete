// L'ecran du classe, dans l'onglet PVP : son equipe, son rang, qui est la ; puis la recherche, le face-a-face, le duel et ce qu'il rapporte.
// Les recompenses, a droite : tresorerie.js. L'affiche de chacun : avis.js. La regle de la semaine : loi.js.
// Regles et points : classe.js. Se trouver et se parler : rencontre.js. Le duel vu par le combat : face_a_face.js. Le sable et la reserve : entrainer.js.
var COLISEE = (function (D, C, X, P, R, MESSAGER, RENCONTRE, MONDIAL, FACE_A_FACE, EQUIPAGE, FRUITIER, ENTRAINER, LIEUX_LIBRES, SONS, AIRS, RUMEURS, LOI, SAISON, RENOMMEE, PRIME, AVIS, TRESORERIE, FETES, PAIE, PILE_FACE) {
  'use strict';

  const ATTENTE = 32, SANS_RELAIS = 9, MONTRER = 2800, GRACE = 10; // en s : avant l'ordinateur, le meme si aucun relais ne repond, et ce qu'on laisse a un duel en train de se conclure ; MONTRER : en ms, le face-a-face
  const PALIERS = 5, MONTEES = 4; // PALIERS : les talents ouverts au niveau 40 ; MONTEES : combien de noms on cite a la fin d'un duel
  const LIEU = ENTRAINER.LIEU, nomDe = (id) => D.PERSOS[id].nom, signe = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
  const CAUSES = {
    victoire: { abandon: (n) => `${n} abandonne.`, silence: (n) => `${n} a quitté le duel.`, lent: (n) => `${n} n'a plus joué à temps.`, fin: (n) => `${n} : équipage battu.` },
    defaite: { abandon: () => 'Tu as abandonné.', coupure: () => 'Ta connexion s\'est coupée pendant le duel.', lent: () => 'Tu n\'as pas joué à temps.', fin: (n) => `${n} l'emporte cette fois.` },
    nul: { jamais: (n) => `${n} n'est jamais arrivé sur le sable. Aucun point ne bouge.`, desaccord: () => 'Vos deux jeux ne voyaient plus le même combat. Aucun point ne bouge.', fin: () => 'Aucun point ne bouge.' },
  };
  /** Pourquoi le duel s'est fini ainsi, en une phrase. */
  const direFin = ({ issue, cause }, nom) => (CAUSES[issue][cause] || CAUSES[issue].fin)(nom);
  /** Ce que les statistiques retiennent d'un combat : ceux d'en face mis au tapis, les notres, et sa duree en manches. */
  function compterCombat({ etat, camp = 'joueur', cause = null }) { const tombes = (nous) => etat.unites.filter((u) => (u.camp === camp) === nous && ['joueur', 'ennemi'].includes(u.camp) && u.pv <= 0).length; return etat ? { ko: tombes(false), pertes: tombes(true), manches: etat.manche, ...(cause ? { forfait: true } : {}) } : null; }
  /** Combien de ses talents comptent ici : ceux qu'il a choisis, jusqu'au niveau 40. */
  const talentsDe = (m) => (m.choix || []).filter((c) => Number.parseInt(c, 10) <= PALIERS).length;

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, barre(), retour() }. */
  function creer(ctx, jeu) {
    const { el } = ctx, bouton = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom), embleme = (cle, classe = '') => el('i', { classe: `rang-emb ${classe}`, 'data-rang': cle, 'aria-hidden': 'true' });
    let courrier = null, salon = null, presents = [], page = null, veille = 0, entree = 0, enDuel = false, cherche = '', avis = '', vu = null; // vu : le rang du coffre qu'on regarde, ou null pour le sien
    const lieu = () => LIEUX_LIBRES.meubler(LIEU.ile, LIEU.zone, ...ENTRAINER.OU), garder = (p) => { if (p !== jeu.partie()) jeu.avancer(p, true); };
    const moi = () => { const p = jeu.partie(), { id, nom, pts } = C.lire(p); return { id, nom, pts, regles: C.regles(), carte: C.carte(p), equipe: C.emballer(p) }; };

    // --- entrer, sortir --------------------------------------------------------------------------------
    /** Ouvre le courrier et se montre au salon. Rien ne part avant qu'on ait choisi son nom, ni une fois la page quittee. */
    function rejoindre() {
      if (salon) return; entree = Date.now(); if (!courrier) courrier = MESSAGER.ouvrir(); salon = RENCONTRE.entrer({ messager: courrier, moi, surPresents, surDuel });
      clearInterval(veille); veille = setInterval(() => { if (!enDuel && page && !page.isConnected) partir(); else majBande(); }, 1000);
    }
    /** Met sa ligne a jour dans le classement mondial. */
    const inscrire = () => { if (courrier) MONDIAL.annoncer(courrier, C.lire(jeu.partie()), C.carte(jeu.partie())); };
    function quitterSalon() { if (salon) salon.sortir(); salon = null; presents = []; }
    function partir() { clearInterval(veille); quitterSalon(); if (courrier) courrier.fermer(); courrier = null; page = null; }
    function surPresents(l) { presents = l; garder(C.croiser(jeu.partie(), l)); majBande(); }

    function ouvrir(mot = '') {
      avis = mot; cherche = ''; vu = null; enDuel = false; garder(C.tourner(jeu.partie())); const { enCours } = C.lire(jeu.partie());
      if (enCours) { const { p, delta } = C.conclure(jeu.partie(), 'defaite'); garder(p); avis = `Duel contre ${enCours.nom} quitté avant la fin : il compte comme une défaite (${signe(delta)}).`; }
      SONS.musique(AIRS.pourLieu(LIEU)); SONS.rumeur(RUMEURS.ECRANS.colisee); if (!C.lire(jeu.partie()).nom) { baptiser(); return; } rejoindre(); inscrire(); dessiner();
    }
    /** Le nom qu'on portera ici, et ce que les autres verront. */
    function baptiser() {
      const avant = C.lire(jeu.partie()).nom, champ = el('input', { type: 'text', classe: 'chercher col-nom', maxlength: String(RENCONTRE.NOM_MAX), value: avant, autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Ton nom de pirate', placeholder: 'Ton nom de pirate' }), refus = el('p', { classe: 'col-refus', role: 'alert' });
      const valider = () => { const p = C.signer(jeu.partie(), champ.value, MESSAGER.enHexa(MESSAGER.hasard(8))); if (!RENCONTRE.nommer(champ.value)) { refus.textContent = 'Il faut au moins une lettre ou un chiffre.'; SONS.jouer('refus'); champ.focus(); return; } garder(p); SONS.jouer('affiche'); garder(C.tourner(p)); ouvrir(); };
      champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') valider(); if (e.key !== 'Escape') e.stopPropagation(); });
      page = el('section', { classe: 'page col-porte' }, el('div', { classe: 'panneau col-inscription' }, el('h2', {}, 'Le Colisée'), el('p', {}, 'Sous quel nom veux-tu te battre ? Pas le tien : tous ceux qui sont au Colisée le verront.'), el('div', { classe: 'rangee' }, champ, bouton(avant ? 'Garder ce nom' : 'Entrer', valider, 'principal')), refus,
        el('p', { classe: 'col-franc' }, 'Pour se trouver, les jeux passent par des relais publics et gratuits. On peut y voir ton nom de pirate, ton affiche, tes points, et que tu es là. Ton équipe et tes coups sont chiffrés. Après ton premier duel, ton nom, ton affiche, tes points et tes victoires restent dans le classement mondial.'), bouton('Retour', avant ? () => ouvrir() : jeu.retour, 'petit')));
      ctx.afficher(jeu.barre(), page); champ.focus({ preventScroll: true }); champ.select();
    }

    // --- la page : l'equipe, le rang, la bande ------------------------------------------------------------
    function changer(suite, refus = '') { avis = suite === jeu.partie() ? refus : ''; if (suite === jeu.partie()) SONS.jouer('refus'); else { garder(suite); SONS.jouer('pas'); } dessiner(); }
    function choisir(id) { const { p, refus } = ENTRAINER.basculer(jeu.partie(), id, 'equipe'); changer(p, refus); }
    /** Sous le nom de chacun : ce qui compte au Colisee, ses talents choisis et son fruit. */
    function atouts(m) { const f = m.fruit && FRUITIER.lire(m.fruit); return el('span', { classe: 'col-atouts', title: f ? f.nom : '' }, `${talentsDe(m)}/${PALIERS} talents`, f ? el('i', { style: `background-image:url(assets/interface/ico_fruit_${f.cle}.png)`, role: 'img', 'aria-label': f.nom }) : null); }

    /** La regle de la semaine, en une bande au-dessus de l'equipe. refus : ce qui cloche dans l'equipe, ou null. */
    const annonce = (loi, refus) => el('div', { classe: `col-loi${refus ? ' refusee' : ''}`, role: 'status' }, el('b', {}, loi.nom), el('span', {}, refus || loi.texte), el('small', {}, `encore ${SAISON.resteSemaine()}`));
    /** Prend dans l'equipage de quoi respecter la regle. */
    function completer() { const q = C.composer(jeu.partie()); changer(q, 'Personne à bord ne permet de respecter la règle de la semaine.'); }
    function sable(p) {
      const loi = LOI.du(), refus = C.refus(p, loi), gens = C.equipe(p, loi) || [], miens = X.lire(p).equipe, dehors = miens.filter((id) => !gens.some((m) => m.id === id)), { gagne, perd } = C.enJeu(C.lire(p).pts), prete = (m) => !miens.includes(m.id);
      const place = (k) => { const m = gens[k]; if (m && prete(m)) return ENTRAINER.poste(ctx, m, k, null, null, el('span', { classe: 'col-prete' }, 'Prêté par le Colisée')); if (m) return ENTRAINER.poste(ctx, m, k, 'equipe', choisir, atouts(m)); const id = dehors[k - gens.length]; if (!id) return ENTRAINER.poste(ctx, null, k, 'equipe', choisir); const li = ENTRAINER.poste(ctx, { ...P.membre(p, id), niveau: C.NIVEAU }, k, 'equipe', choisir, 'Pas cette semaine'); li.classList.add('dehors'); return li; };
      return el('div', { classe: 'col-sable' }, annonce(loi, refus), el('ul', { classe: 'postes' }, ...Array.from({ length: R.TAILLE_EQUIPE }, (_, k) => place(k))),
        el('div', { classe: 'col-lancer' }, refus ? bouton('Compléter l\'équipe', completer, 'principal', { 'data-ent': 'completer' }) : bouton('Chercher un duel', chercher, 'principal', { 'data-ent': 'chercher-duel' }), el('p', { classe: 'col-enjeu' }, el('b', { classe: 'plus' }, `+${gagne}`), ' ou ', el('b', { classe: 'moins' }, signe(-perd)), ' points')), promesse(p));
    }
    /** Ce que rapporte un duel, dit avant de le chercher. */
    function promesse(p) { const x = PAIE.promettre(p, C.situer(C.lire(p).pts).rang), l = (mot, s) => el('p', { classe: 'col-prix' }, el('span', {}, mot), ...butin(el, s), el('b', { classe: 'col-xp' }, `${s.xp} XP`)); return el('div', { classe: 'col-promesse', title: 'Contre un vrai joueur, une victoire rapporte moitié plus. Partir avant la fin ne rapporte rien.' }, l('Victoire', x.victoire), l('Défaite', x.defaite)); }
    const { butin, jauge } = TRESORERIE;
    const tresor = (p) => TRESORERIE.panneau(el, p, { vu, voir: (k) => { vu = k; SONS.jouer('pas'); const avant = page.querySelector('.tresorerie'), neuf = tresor(jeu.partie()); avant.replaceWith(neuf); neuf.querySelector('.vu').focus({ preventScroll: true }); }, ouvrir: () => TRESORERIE.deballer(ctx, jeu, () => ouvrir()), tout: () => jeu.palmares('recompenses') });
    function bande() {
      const c = C.lire(jeu.partie()), ici = C.regles(), absents = c.bande.filter((a) => !presents.some((x) => x.id === a.id)), entre = (id) => { const a = c.bande.find((x) => x.id === id); return a && (a.gagnes || a.perdus) ? el('small', { title: 'Tes victoires, puis les siennes' }, `${a.gagnes} – ${a.perdus}`) : null; };
      const rival = RENOMMEE.rival(c), ligne = (x, la) => el('li', { classe: `${la ? (x.cherche ? 'cherche' : 'la') : 'absent'}${rival && rival.id === x.id ? ' rival' : ''}`, title: rival && rival.id === x.id ? 'Ton rival : le joueur que tu affrontes le plus' : false }, embleme(C.situer(x.pts).cle), el('b', {}, x.nom), el('span', {}, RENOMMEE.enRevanche(c, x.id) ? 'revanche !' : !la ? 'absent' : x.regles !== ici ? 'autre version du jeu' : x.cherche ? 'cherche un duel !' : 'est là'), entre(x.id));
      const relie = Boolean(courrier && courrier.ouverts()), attente = !relie && Date.now() - entree < SANS_RELAIS * 1000, etat = relie ? `${presents.length + 1} au Colisée` : attente ? 'Connexion…' : 'Hors ligne';
      return el('div', { classe: 'col-bande ardoise' }, el('div', { classe: 'effectif-tete' }, el('h2', {}, 'La bande'), el('p', { classe: `col-etat${relie ? ' relie' : ''}`, role: 'status' }, etat)),
        presents.length || absents.length ? el('ul', {}, ...[...presents.map((x) => [x, true]), ...absents.map((x) => [x, false])].sort((a, b) => Number(rival && b[0].id === rival.id) - Number(rival && a[0].id === rival.id)).map(([x, la]) => ligne(x, la))) : el('p', { classe: 'col-seul' }, relie ? 'Personne d\'autre pour l\'instant. Préviens tes potes : ils apparaîtront ici dès qu\'ils ouvriront le classé.' : attente ? 'On regarde qui est là…' : 'Aucun relais ne répond. Tu peux jouer quand même : l\'ordinateur prendra le duel.'));
    }
    function majBande() { const avant = page && page.querySelector('.col-bande'); if (!avant) return; const neuve = bande(); if (neuve.isEqualNode(avant)) return; const haut = (avant.querySelector('ul') || {}).scrollTop || 0; avant.replaceWith(neuve); const l = neuve.querySelector('ul'); if (l) l.scrollTop = haut; }

    function dessiner() {
      const p = jeu.partie(), c = C.lire(p), pris = X.lire(p).equipe, libres = P.membre(p, pris.find((id) => P.talentsLibres(P.membre(p, id)) > 0)), n = libres ? P.talentsLibres(libres) : 0;
      const dit = avis || (libres ? `${nomDe(libres.id)} a ${n} talent${n > 1 ? 's' : ''} à choisir, dans l'onglet Équipage.` : ''), loi = LOI.du(), gens = EQUIPAGE.reserve({ ...p, equipe: pris }, { filtre: 'tous', tri: 'rarete' }).filter((m) => LOI.permis(loi, m)).map((m) => ({ ...m, niveau: C.NIVEAU }));
      page = el('section', { classe: 'page entrainer colisee', 'aria-label': 'Classé' }, el('header', { classe: 'ent-tete' }, bouton('Retour', jeu.retour, 'petit', { 'data-ent': 'retour' }), el('h2', {}, 'Classé'), el('p', { classe: 'ent-bilan' }, ...(c.gagnes || c.perdus ? [el('b', {}, `${c.gagnes} victoire${c.gagnes > 1 ? 's' : ''}`), el('b', {}, `${c.perdus} défaite${c.perdus > 1 ? 's' : ''}`), c.serie > 1 ? el('b', { classe: 'or' }, `${c.serie} à la suite`) : null] : ['Un duel, des points : monte de Mousse à Roi des pirates.'])), ...jeu.registres()),
        AVIS.affiche(el, ctx.moteur().vignette, AVIS.sienne(p), { clic: () => jeu.palmares('mon-avis'), titre: 'Mon affiche' }), sable(p), tresor(p), ENTRAINER.reserve(ctx, { titre: 'Pour ton équipe', avis: dit, gens, prendre: choisir, cherche, surCherche: (t) => { cherche = t; } }), bande());
      ENTRAINER.montrer(ctx, jeu.barre(), page, jeu.partie, (suite) => changer(suite));
    }

    // --- chercher, puis se faire face ------------------------------------------------------------------------
    /** Un cote du face-a-face. gens vides : on ne sait pas encore qui vient. carte : son avis de recherche, s'il en a un. */
    function camp(gens, nom, pts, eux, sous = '', carte = null) {
      const s = pts === null ? null : C.situer(pts);
      return el('div', { classe: `col-camp ${eux ? 'eux' : 'nous'}` }, carte ? AVIS.affiche(el, ctx.moteur().vignette, { nom, pts, carte }, { taille: 'moyenne' }) : el('div', { classe: 'col-plaque' }, s ? embleme(s.cle) : null, el('div', {}, el('b', {}, nom), el('span', {}, sous || (s ? s.titre : '')))), el('ul', { classe: 'postes' }, ...(gens.length ? gens.map((m, k) => ENTRAINER.poste(ctx, m, k, null, null, atouts(m))) : Array.from({ length: R.TAILLE_EQUIPE }, () => el('li', { classe: 'poste col-inconnu', 'aria-hidden': 'true' }, '?')))));
    }
    function faceAFace(lui, bas, barre) {
      const p = jeu.partie(), c = C.lire(p); page = el('section', { classe: `page col-face${lui ? ' trouve' : ''}` }, camp(C.equipe(p), c.nom, c.pts, false, '', AVIS.sienne(p).carte), el('div', { classe: 'col-vs' }, el('i', { classe: 'arene-lames', 'aria-hidden': 'true' }), ...bas), lui ? camp(lui.gens, lui.nom, lui.pts, true, lui.sous, lui.carte) : camp([], 'Adversaire', null, true, 'On regarde qui est là…'));
      ctx.afficher(barre, page);
    }
    function chercher() {
      if (C.refus(jeu.partie())) { ouvrir(); return; } rejoindre(); // la regle a pu changer depuis le dernier duel
      salon.chercher(); SONS.jouer('cloche'); const debut = Date.now(), reste = el('b', { classe: 'col-reste', role: 'timer' }, String(ATTENTE)), barre = el('i', {});
      faceAFace(null, [el('h2', { role: 'status' }, 'On cherche…'), reste, el('div', { classe: 'col-temps' }, barre), el('p', {}, 'Personne d\'ici là ? L\'ordinateur prend sa place.'), bouton('Annuler', () => { if (!salon || salon.cesser()) dessiner(); }, '')], jeu.barre()); const ici = page;
      const pas = setInterval(() => {
        if (page !== ici || !ici.isConnected) { clearInterval(pas); return; } const s = (Date.now() - debut) / 1000, sourd = s > SANS_RELAIS && !courrier.ouverts(); reste.textContent = String(Math.max(0, Math.ceil(ATTENTE - s))); barre.style.width = `${Math.min(100, 100 * s / ATTENTE)}%`;
        if ((s < ATTENTE && !sourd) || (salon.enAffaire() && s < ATTENTE + GRACE)) return; clearInterval(pas); if (salon.cesser()) contreOrdinateur(sourd);
      }, 250);
    }
    /** Montre les deux equipages un instant, puis lance. lui : { gens, nom, pts, sous }. */
    async function presenter(lui, enjeu) {
      enDuel = true; quitterSalon(); SONS.jouer('canon'); faceAFace(lui, [el('h2', {}, 'Duel !'), el('p', { classe: 'col-enjeu' }, el('b', { classe: 'plus' }, `+${enjeu.gagne}`), ' ou ', el('b', { classe: 'moins' }, signe(-enjeu.perd))), el('p', { classe: 'col-rappel' }, el('b', {}, LOI.du().nom)), lui.mot ? el('p', {}, lui.mot) : null], null); await new Promise((ok) => { setTimeout(ok, MONTRER); });
    }
    /** Le lancer de piece, au milieu du face-a-face. Rend vrai si c'est nous qui commencons, ou { rate } si le duel n'a pas pu s'ouvrir. */
    const lancerPiece = (nom, ouvrir) => PILE_FACE.jouer({ el, milieu: page.querySelector('.col-vs'), nom, ouvrir, son: SONS.jouer, calme: document.documentElement.dataset.animations === 'calmes' });
    const aSouverain = (gens) => gens.some((m) => R.rareteAu(m.id, m.grade || 0) === 'souverain');
    async function contreOrdinateur(sourd) {
      const p = jeu.partie(), c = C.lire(p), { nom, combat } = C.bot(p); garder(C.engager(p, { nom, pts: c.pts, bot: true, souverain: aSouverain(combat.ennemis) }));
      await presenter({ gens: combat.ennemis, nom, pts: c.pts, sous: 'Joué par l\'ordinateur', mot: sourd ? 'Aucun relais ne répond : l\'ordinateur prend le duel.' : 'Personne d\'autre au Colisée : l\'ordinateur prend le duel.' }, C.enJeu(c.pts)); const { commence } = await lancerPiece(nom, PILE_FACE.seul); battre({ ...combat, ouvre: commence ? 'joueur' : 'ennemi' }, nom, 'ordinateur');
    }
    /** Quelqu'un en face. Son equipe est refaite ici a partir de nos propres donnees ; si elle ne tient pas debout, on cherche ailleurs. */
    async function surDuel({ canal, eux, cote, duel }) {
      if (!page || !page.isConnected) { canal.fermer(); return; } const p = jeu.partie(), gens = C.deballer(eux.equipe, LOI.du()); if (!gens) { canal.fermer(); quitterSalon(); rejoindre(); salon.chercher(); return; }
      const { graine, premier } = C.lireNumero(duel), nous = C.equipe(p), enjeu = C.enJeu(C.lire(p).pts, eux.pts), carte = C.lireCarte(eux.carte), revanche = RENOMMEE.enRevanche(C.lire(p), eux.id), duels = C.lire(p).bande.find((a) => a.id === eux.id), entre = duels && duels.gagnes + duels.perdus ? `Entre vous : ${duels.gagnes} – ${duels.perdus}.` : '';
      garder(C.engager(p, { nom: eux.nom, pts: eux.pts, ami: eux.id, souverain: aSouverain(gens) })); await presenter({ gens, nom: eux.nom, pts: eux.pts, carte, mot: revanche ? `Ta revanche ! ${entre}` : entre }, enjeu);
      const { rate, commence: gauche } = await lancerPiece(eux.nom, (surFaces) => PILE_FACE.aDeux({ canal, cote, garde: cote === premier, surFaces })); if (rate) { canal.finir(); clore({ issue: rate === 'coupure' ? 'defaite' : 'nul', cause: rate }, null, eux.nom, null, null); return; } // qui commence se bat a gauche
      const face = FACE_A_FACE.attabler({ canal, moi: gauche ? 'joueur' : 'ennemi', nom: eux.nom, resumer: C.resumer }); battre({ ...C.combat(gauche ? nous : gens, gauche ? gens : nous, graine), duel: face }, eux.nom, 'joueur', carte.fete);
    }

    async function battre(combat, nom, contre, sienne = null) {
      const la = LIEUX_LIBRES.duel(combat.graine), loi = LOI.du(), haut = C.situer(C.lire(jeu.partie()).haut).rang, r = await jeu.livrer({ biome: la.biome, rumeur: RUMEURS.pour({ ile: la.ile, zone: la.zone, lieu: la.theatre.ile }) }, { ...combat, emotes: { rang: haut } }, { titre: 'Duel classé', note: `En face : ${nom}. ${loi.nom}. Lieu : ${la.nom}.`, lieu: la.theatre, fete: ENTRAINER.GRAINE, fiche: { genre: 'classe', lieu: contre, difficulte: 'houle', rang: C.situer(C.lire(jeu.partie()).pts).rang } });
      const fin = contre === 'joueur' ? { issue: r.issue, cause: r.cause } : r.issue === 'abandon' ? { issue: 'defaite', cause: 'abandon' } : { issue: r.issue, cause: null }; clore(fin, compterCombat({ ...r, cause: fin.cause }), nom, la, sienne);
    }
    /** Compte le duel, le garde, et montre comment il a fini. compte : ce que rend compterCombat, ou rien si personne ne s'est battu. la : ou l'on s'est battu (LIEUX_LIBRES.duel), ou rien. */
    function clore(fin, compte, nom, la, sienne) { const bilan = C.conclure(jeu.partie(), fin.issue, compte); garder(bilan.p); enDuel = false; inscrire(); finir(fin, bilan, nom, la, sienne); }
    /** Ce que la victoire ajoute a l'affiche, et le surnom qu'on vient de gagner. */
    const gloire = ({ apres, parts }, surnoms) => (parts.length ? el('div', { classe: 'col-gloire' }, el('p', { classe: 'col-prime' }, el('span', {}, 'Ta prime'), el('b', {}, PRIME.ecrire(apres)), el('small', {}, 'berrys')), el('ul', {}, ...parts.map(([mot, n]) => el('li', {}, mot, el('b', {}, `+${PRIME.ecrire(n)}`)))), ...surnoms.map((x) => el('p', { classe: 'col-surnom' }, 'Nouveau surnom : ', el('b', {}, x.nom)))) : null);
    /** Pour le coffre : ou l'on en est cette saison. */
    function versLeCoffre(p) { const c = C.lire(p), manque = SAISON.DUELS - (c.saison ? c.saison.duels : 0); return manque > 0 ? `Encore ${manque} duel${manque > 1 ? 's' : ''} pour gagner le coffre de la saison.` : manque === 0 ? `Coffre de la saison gagné ! Il s'ouvre dans ${SAISON.reste()}, à ton rang de ce jour-là.` : ''; }
    /** Ce que ce duel a rapporte, et ceux que son experience a fait monter ; ou pourquoi il ne rapporte rien. */
    const gains = (paie, montees, issue) => (paie ? el('div', { classe: 'col-paie' }, el('p', { classe: 'col-prix' }, el('span', {}, 'Ce duel te rapporte :'), ...butin(el, paie), el('b', { classe: 'col-xp' }, `${paie.xp} XP`)), montees.length ? el('p', { classe: 'col-montees' }, montees.slice(0, MONTEES).map((m) => `${nomDe(m.id)} niveau ${m.niveau}`).join(', ') + (montees.length > MONTEES ? `, et ${montees.length - MONTEES} de plus` : '')) : null) : el('p', { classe: 'col-sans' }, issue === 'defaite' ? 'Partir avant la fin ne rapporte rien.' : 'Trop court : ce duel ne rapporte rien.'));
    function finir(fin, { delta, avant, apres, monte, prix, paie, montees, prime, surnoms }, nom, la, sienne) {
      const p = jeu.partie(), gagne = fin.issue === 'victoire', baisse = apres.rang < avant.rang, titre = monte ? 'Nouveau rang !' : { victoire: 'Victoire !', defaite: 'Défaite', nul: 'Duel annulé' }[fin.issue]; if (fin.issue !== 'nul') { SONS.musique(fin.issue); SONS.jouer(monte ? 'cran_legende' : fin.issue); }
      page = el('section', { classe: `panneau resultat a-droite col-fin ${fin.issue}${monte ? ' monte' : ''}` }, el('h2', {}, titre), el('p', {}, direFin(fin, nom)), el('div', { classe: 'col-fin-rang' }, embleme(apres.cle, 'grand'), el('div', {}, el('h3', {}, apres.titre), jauge(el, apres), el('b', { classe: `col-delta ${delta < 0 ? 'moins' : 'plus'}` }, `${signe(delta)} point${Math.abs(delta) > 1 ? 's' : ''}`))),
        gains(paie, montees, fin.issue), prix ? el('p', { classe: 'col-prix' }, el('span', {}, 'Pour ton nouveau rang :'), ...butin(el, prix)) : baisse ? el('p', {}, `Tu quittes le rang ${avant.nom}. Il se reprend.`) : null, gloire(prime, surnoms), fin.issue !== 'nul' && versLeCoffre(p) ? el('p', { classe: 'col-coffre' }, TRESORERIE.coffre(el, apres.rang), versLeCoffre(p)) : null, el('div', { classe: 'rangee' }, bouton('Un autre duel', chercher, 'principal'), bouton('Retour au Colisée', () => ouvrir())));
      ctx.afficher(ctx.fondDecor(la ? la.biome : LIEU.biome, ENTRAINER.GRAINE, X.lire(p).equipe.map((id) => P.imageDe(p, id)), gagne ? 'victoire' : 'palier', la ? la.theatre : lieu()), page); const fete = gagne ? FETES.choisie(C.lire(p).fete, C.situer(C.lire(p).haut).rang) : fin.issue === 'defaite' ? sienne : null; if (fete) FETES.jouer(ctx.scene, fete); page.querySelector('.principal').focus({ preventScroll: true });
    }

    return { ouvrir: () => ouvrir(), nommer: baptiser };
  }

  return { ATTENTE, direFin, talentsDe, compterCombat, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'), typeof RENCONTRE !== 'undefined' ? RENCONTRE : require('./rencontre.js'), typeof MONDIAL !== 'undefined' ? MONDIAL : require('./mondial.js'), typeof FACE_A_FACE !== 'undefined' ? FACE_A_FACE : require('./face_a_face.js'), typeof EQUIPAGE !== 'undefined' ? EQUIPAGE : require('./equipage.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof ENTRAINER !== 'undefined' ? ENTRAINER : require('./entrainer.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'), typeof RUMEURS !== 'undefined' ? RUMEURS : require('./rumeurs.js'), typeof LOI !== 'undefined' ? LOI : require('./loi.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof RENOMMEE !== 'undefined' ? RENOMMEE : require('./renommee.js'), typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof AVIS !== 'undefined' ? AVIS : require('./avis.js'), typeof TRESORERIE !== 'undefined' ? TRESORERIE : require('./tresorerie.js'), typeof FETES !== 'undefined' ? FETES : require('./fetes.js'), typeof PAIE !== 'undefined' ? PAIE : require('./paie.js'), typeof PILE_FACE !== 'undefined' ? PILE_FACE : require('./pile_face.js'));
if (typeof module !== 'undefined') module.exports = COLISEE;
