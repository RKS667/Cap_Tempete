// Menus : titre, reglages, aide, choix du capitaine, duel libre. Les ecrans de la partie sont dans campagne.js.
(function (D, R, P, H, RENDU, VUEHD, DECORS, COMBAT, FICHES, APERCU, CAMPAGNE, VOYAGE, CONSEILS, AIDE, VOLUME, SONS, ESCALE, PROMENADE, BATI2D, DONS, EVOLUTIONS, TAVERNE, PLACES, PARTIES, PROLOGUE, TUTORIEL, BLOC, FLOTTE, NAVIRE, LIEUX_LIBRES) {
  'use strict';

  const CLE_OPTIONS = 'localgameop.options.v1';
  const EN_LIGNE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol); // en ligne, personne ne recoit les notes : la touche N se tait
  const OPTIONS_BASE = { minutage: true, annonces: true, difficulte: 'houle', vitesse: 1, muet: false, volMusique: 0.7, volBruits: 1, airsAnciens: false, aideVue: false, conseils: [], hd: true, notes: true, animations: null }; // animations : null suit le reglage de Windows. conseils : ceux deja montres
  const scene = document.getElementById('scene');
  let options = lireOptions(), hdPossible = false;

  // --- outils ----------------------------------------------------------------
  function volumeLu(v, defaut) { return typeof v === 'number' && v >= 0 && v <= 1 ? v : defaut; }
  function lireOptions() {
    try {
      const o = JSON.parse(localStorage.getItem(CLE_OPTIONS)) || {};
      return { minutage: o.minutage !== false, annonces: o.annonces !== false, difficulte: Object.hasOwn(D.DIFFICULTES, o.difficulte) ? o.difficulte : 'houle', vitesse: [2, 3].includes(o.vitesse) ? o.vitesse : 1, muet: o.muet === true, volMusique: volumeLu(o.volMusique, OPTIONS_BASE.volMusique), volBruits: volumeLu(o.volBruits, OPTIONS_BASE.volBruits), airsAnciens: o.airsAnciens === true, aideVue: o.aideVue === true, conseils: CONSEILS.lire(o.conseils, o.aideVue === true), hd: o.hd !== false, notes: o.notes !== false, animations: typeof o.animations === 'boolean' ? o.animations : null };
    } catch (err) { console.warn('Options illisibles', err); return OPTIONS_BASE; }
  }
  const animees = () => (options.animations === null ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches : options.animations);
  const appliquerAnimations = () => { document.documentElement.dataset.animations = animees() ? 'vives' : 'calmes'; };
  const appliquerSon = () => SONS.regler({ muet: options.muet, musique: options.volMusique, bruits: options.volBruits, ancienne: options.airsAnciens });
  function changerOption(champs) {
    options = { ...options, ...champs }; appliquerSon(); appliquerAnimations();
    try { localStorage.setItem(CLE_OPTIONS, JSON.stringify(options)); } catch (err) { console.warn('Options non sauvees', err); }
  }

  /** Rendu en service : HD-2D si la carte graphique le permet et si le joueur le veut. */
  const moteur = () => (hdPossible && options.hd && !VUEHD.enPanne() ? VUEHD : RENDU);
  let prevenu = false;
  /** Conseille une seule fois de couper la HD si elle rame. Le choix reste au joueur. */
  function conseillerClassique() { if (prevenu || !hdPossible || !options.hd || !VUEHD.rame()) return; prevenu = true; avertir('L\'image rame un peu ici. Tu peux couper « Graphismes HD » dans le menu si ça te gêne.'); }

  /** Cree un element. Les enfants texte passent par textContent. */
  function el(balise, attributs = {}, ...enfants) {
    const n = document.createElement(balise);
    Object.entries(attributs).forEach(([k, v]) => { if (k === 'clic') n.addEventListener('click', () => { SONS.jouer('clic'); v(); }); else if (k === 'classe') n.className = v; else if (v === true) n.setAttribute(k, ''); else if (v !== false && v !== undefined) n.setAttribute(k, v); });
    n.append(...enfants.filter((x) => x !== null && x !== undefined && x !== false)); if (balise === 'button') n.type = 'button'; return n;
  }
  /** Change d'ecran. Les bruits du lieu d'avant se taisent ; l'ecran qui en a les remet juste apres. */
  const afficher = (...noeuds) => { conseillerClassique(); SONS.rumeur([]); scene.replaceChildren(...noeuds.filter(Boolean)); const h = scene.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  function avertir(texte) { const a = el('div', { classe: 'avis', role: 'alert' }, texte); document.getElementById('cadre').append(a); setTimeout(() => a.remove(), 4200); }

  /** Decor derriere un menu. persos et pose : qui s'y tient, et comment (voir VUEHD.fond). */
  const habiller = (toile) => { toile.className = 'fond'; toile.setAttribute('aria-hidden', 'true'); return toile; };
  const fondDecor = (biome, graine, persos, pose, lieu) => habiller(moteur() === VUEHD ? VUEHD.fond(biome, graine, persos, pose, lieu) : DECORS.fond(biome, graine));

  /** Un vrai lieu, vu a l'horizon, derriere un menu : son nom dans js/lieux_libres.js, VUES. */
  const fondPaysage = (nom, rang) => { const v = LIEUX_LIBRES.vue(nom, rang); return habiller(moteur() === VUEHD ? VUEHD.paysage(v) : DECORS.fond(v.ile.biome, 5)); };

  const carteperso = (id, niveau, ...suite) => cartemembre({ id, niveau }, ...suite);
  /** Carte d'un membre : ses vraies forces, talents et promotions compris. */
  function cartemembre({ id, niveau, choix, eveil, grade, stade, forme }, ...suite) {
    const p = D.PERSOS[id], s = R.statsAuNiveau(id, niveau, DONS.actifs({ id, niveau, choix, eveil, stade, forme }), grade), style = D.STYLES[p.style], rang = R.rangDe(id, grade);
    const c = el('article', { classe: 'carte rang' + rang }, el('div', { classe: 'carte-image', style: CHEZ_EUX.fondDe(id) }, moteur().vignette(EVOLUTIONS.image({ id, forme }), 128, 118)), el('h3', {}, p.nom),
      el('p', { classe: 'carte-sous' }, el('b', { style: 'color:' + style.couleur }, style.nom), `, ${(rang > p.rang ? D.RANGS[rang] : TAVERNE.RARETES[p.rarete]).nom.toLowerCase()} de niveau ${niveau}`),
      el('p', { classe: 'carte-stats' }, `${s.pvMax} PV, ${s.atk} att., ${s.def} déf., portée ${p.portee}`),
      el('p', { classe: 'carte-tech' }, FICHES.attaquesDe(id, forme).map((t) => t.nom).join(', ')), ...FICHES.traits(id), ...suite);
    c.title = FICHES.attaquesDe(id, forme).map((t) => FICHES.expliquer(t, id)).join('\n'); return c;
  }

  // --- titre -----------------------------------------------------------------
  function ecranTitre() {
    SONS.musique('titre'); const sauvee = P.charger(), prises = PLACES.toutes().filter((x) => x.etat !== 'libre').length, heros = el('div', { classe: 'titre-heros', 'aria-hidden': 'true' });
    const enScene = moteur() === VUEHD, vedettes = sauvee ? sauvee.equipe.map((id) => P.imageDe(sauvee, id)) : D.CAPITAINES; if (!enScene) vedettes.slice(0, 3).forEach((id) => heros.append(RENDU.vignette(id, 210, 250)));
    const menu = el('nav', { classe: 'titre-menu' },
      sauvee && el('button', { classe: 'principal', clic: poursuivre }, 'Continuer'),
      el('button', { classe: sauvee ? '' : 'principal', clic: nouvellePartie }, 'Nouvelle partie'), el('button', { classe: 'parties-barre', clic: () => ecranParties() }, 'Mes parties', el('small', {}, `${prises} sur ${PLACES.NOMBRE}`)), el('div', { classe: 'rangee' }, el('button', { clic: ecranTraversee, 'aria-label': VOYAGE.enCours() ? `La Grande Traversée, étape ${VOYAGE.enCours()}` : 'La Grande Traversée' }, VOYAGE.enCours() ? `Traversée (${VOYAGE.enCours()})` : 'Traversée'), el('button', { clic: ecranDuel }, 'Duel libre'), el('button', { clic: () => AIDE.ouvrir(el, options, revoirConseils, () => refaireTutoriel()), 'aria-label': 'Comment jouer' }, 'Aide')), choixDifficulte(), boutonsOptions());
    afficher(enScene ? habiller(VUEHD.cap(vedettes, sauvee ? { navire: FLOTTE.choisi(sauvee), livree: NAVIRE.couleurs(sauvee) } : {})) : fondDecor('tempete', 11), el('section', { classe: 'titre' + (enScene ? ' en-scene' : '') }, el('div', {}, el('h1', {}, 'Cap Tempête'), el('p', { classe: 'accroche' }, 'Place tes combattants, frappe au bon moment, monte ton équipage.'), menu), heros));
  }

  const REGLAGES = [
    { champ: 'minutage', nom: 'Coups au bon moment', actif: () => options.minutage, choisir: (v) => ({ minutage: v }) },
    { champ: 'annonces', nom: 'Coups annoncés', actif: () => options.annonces, choisir: (v) => ({ annonces: v }) },
    { champ: 'son', nom: 'Son', actif: () => !options.muet, choisir: (v) => ({ muet: !v }), apres: () => {  } },
    { champ: 'animations', nom: 'Animations', actif: animees, choisir: (v) => ({ animations: v }), redessine: true },
    { champ: 'hd', nom: 'Graphismes HD', actif: () => options.hd, choisir: (v) => ({ hd: v }), redessine: true, si: () => hdPossible },
    ...(EN_LIGNE ? [] : [{ champ: 'notes', nom: 'Mode notes', actif: () => options.notes, choisir: (v) => ({ notes: v }), apres: () => bloc.montrer() }]),
  ];
  function boutonsOptions() {
    const bascule = (q) => {
      const b = el('button', { classe: 'option', 'data-champ': q.champ, 'aria-pressed': String(q.actif()), clic: () => {
        changerOption(q.choisir(!q.actif())); b.setAttribute('aria-pressed', String(q.actif())); if (q.apres) q.apres();
        if (q.redessine) { ecranTitre(); scene.querySelector(`[data-champ="${q.champ}"]`).focus(); }
      } }, q.nom); return b;
    };
    return el('div', { classe: 'options' }, ...REGLAGES.filter((q) => !q.si || q.si()).map(bascule), el('button', { classe: 'option plus', 'aria-haspopup': 'dialog', clic: () => VOLUME.ouvrir(el, () => options, changerOption).then(marquerSon) }, 'Volume…'));
  }

  const marquerSon = () => { const b = scene.querySelector('[data-champ="son"]'); if (b) b.setAttribute('aria-pressed', String(!options.muet)); };
  /** Touche M : coupe ou remet le son, sur tous les ecrans. */
  function basculerSon(e) { if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase() !== 'm') return; changerOption({ muet: !options.muet }); marquerSon(); avertir(options.muet ? 'Son coupé. M pour le remettre.' : 'Son remis.'); }

  function choixDifficulte() {
    const boutons = Object.entries(D.DIFFICULTES).map(([cle, d]) => el('button', { classe: 'option', 'aria-pressed': String(options.difficulte === cle), title: d.nom + ' : ' + d.texte, clic: () => { changerOption({ difficulte: cle }); marquer(); } }, d.nom));
    const texte = el('p', { classe: 'difficulte-texte', role: 'status' });
    const marquer = () => { Object.keys(D.DIFFICULTES).forEach((cle, n) => boutons[n].setAttribute('aria-pressed', String(options.difficulte === cle))); texte.textContent = 'Difficulté : ' + D.DIFFICULTES[options.difficulte].texte; };
    marquer(); return el('div', { classe: 'difficulte', role: 'group', 'aria-label': 'Difficulté' }, texte, el('div', { classe: 'options' }, ...boutons));
  }

  const revoirConseils = () => changerOption({ conseils: [] }), ouvrirAide = () => AIDE.ouvrir(el, options, revoirConseils);

  /** Les places de sauvegarde. repere : le geste qui garde le clavier. */
  function ecranParties({ demande = null, avis = '', repere = '' } = {}) {
    afficher(fondPaysage('parties'), PARTIES.creer({ el, vignette: (...x) => moteur().vignette(...x) }, {
      demande, avis, retour: ecranTitre, demander: (n) => ecranParties({ demande: n, repere: n ? `non-${n}` : `effacer-${demande}` }), commencer: ecranCapitaine,
      reprendre: (n) => { PLACES.choisir(n); poursuivre(); }, doubler: (n) => { const vers = PLACES.copier(n); ecranParties({ avis: vers ? `Copie gardée à la place ${vers}.` : 'La copie n\'a pas pu se faire.', repere: `jouer-${vers || n}` }); }, effacer: (n) => { PLACES.effacer(n); ecranParties({ avis: `Place ${n} libérée.`, repere: `neuve-${n}` }); },
    })); const b = repere && scene.querySelector(`[data-geste="${repere}"]`); if (b) b.focus({ preventScroll: true });
  }
  /** Reprend la partie de la place en cours, relue a l'instant : un autre onglet a pu l'avancer, ou l'effacer. */
  function poursuivre() { const p = P.charger(); if (p) campagne.reprendre(p); else ecranParties({ avis: 'Cette partie n\'est plus là. Elle a pu être effacée dans un autre onglet.' }); }
  /** Commence une partie, si la place est encore libre. */
  function commencer(n, id) { if (!PLACES.estLibre(n)) { ecranParties({ avis: `La place ${n} vient d'être prise dans un autre onglet. Choisis-en une autre.` }); return; } PLACES.choisir(n); campagne.nouvelle(id); }
  /** Une nouvelle partie prend une place libre. Sans place, c'est au joueur de choisir laquelle liberer. */
  function nouvellePartie() { const n = PLACES.libre(); if (n) ecranCapitaine(n); else ecranParties({ avis: 'Toutes les places sont prises. Efface une partie pour en commencer une autre.' }); }

  /** n : la place ou ira la partie. */
  function ecranCapitaine(n) {
    const cartes = D.CAPITAINES.map((id) => carteperso(id, 2, el('button', { classe: 'principal', clic: () => commencer(n, id) }, 'Partir avec ' + D.PERSOS[id].nom)));
    afficher(fondPaysage('capitaine'), el('section', { classe: 'panneau large' }, el('header', {}, el('h2', {}, 'Choisis ton capitaine'), el('button', { clic: ecranTitre }, 'Retour')), el('p', {}, H.PROLOGUE + ' Deux pirates du port acceptent déjà de monter à bord.'), n > 1 && el('p', {}, `Elle ira à la place ${n}. Tes autres parties ne bougent pas.`), el('div', { classe: 'grille quatre' }, ...cartes)));
  }

  // --- pieces communes aux modes de jeu ----------------------------------------
  /** suite : ce qu'on propose sous le texte, s'il y a quelque chose. */
  function ecranDefaite(rejouer, sortir, texte, suite = null) {
    SONS.musique('defaite'); SONS.jouer('defaite');
    afficher(fondPaysage('perdu'), el('section', { classe: 'panneau resultat' }, el('h2', {}, 'Défaite'), el('p', {}, texte), suite, el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: rejouer }, 'Réessayer'), el('button', { clic: sortir }, 'Retour'))));
  }

  /** Carte a deux faces : un clic hors des boutons la retourne et montre ses attaques. ouverte : deja sur le dos. */
  function retournable(face, m, ouverte) {
    const nom = D.PERSOS[m.id].nom, boite = el('div', { classe: 'retournable', 'data-id': m.id }), dos = APERCU.creerDos(m, moteur().planche(EVOLUTIONS.image(m)), () => tourner(false), m.xp === undefined ? null : m.maitrise || {});
    const voir = el('button', { classe: 'carte-voir', 'aria-label': `Voir les attaques : ${nom}`, clic: () => tourner(true) }, 'Attaques');
    const poser = (surDos) => { boite.classList.toggle('retournee', surDos); face.inert = surDos; dos.noeud.inert = !surDos; };
    const tourner = (surDos) => { poser(surDos); if (surDos) dos.montrer(true); else dos.cacher(); (surDos ? dos.premier : voir).focus({ preventScroll: true }); };
    const auClic = (surDos) => (e) => { if (!e.target.closest('button')) { SONS.jouer('clic'); tourner(surDos); } };
    face.querySelector('.carte-image').append(voir); face.title = ''; face.addEventListener('click', auClic(true)); dos.noeud.addEventListener('click', auClic(false));
    boite.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dos.noeud.contains(e.target)) tourner(false); });
    boite.append(el('div', { classe: 'pivot' }, face, dos.noeud)); poser(ouverte); if (ouverte) dos.montrer(false); return boite;
  }

  const ecranTraversee = () => VOYAGE.creer({ scene, el, afficher, fondPaysage, carteperso, retournable, moteur, options: () => options, changerOption, ouvrirAide, avertir, quitter: ecranTitre }).montrer();

  /** Carte marine : en relief, ou peinte sur une toile longue comme la mer. nom : distingue deux cartes au meme etat. */
  function mer(iles, etat, nom = 0) {
    if (moteur() === VUEHD) { const fond = VUEHD.carte(iles, etat, nom); fond.className = 'fond'; return { fond, toile: null }; }
    const toile = el('canvas', { classe: 'carte-mer', 'aria-hidden': 'true' }); CARTE2D.dessiner(toile, iles, etat); return { fond: null, toile };
  }
  const campagne = CAMPAGNE.creer({ scene, el, afficher, fondDecor, carteperso, cartemembre, retournable, mer, moteur, options: () => options, changerOption, ouvrirAide, ecranDefaite, avertir, animees, quitter: () => ecranTitre() });

  /** Le bloc-notes du joueur, touche N, sur tous les ecrans. */
  const bloc = BLOC.creer({ el, actif: () => options.notes && !EN_LIGNE, rendu: () => (moteur() === VUEHD ? 'HD' : 'classique'), reglages: () => ({ difficulte: options.difficulte, vitesse: options.vitesse, minutage: options.minutage, annonces: options.annonces, animations: animees() }) });

  /** Le tutoriel, hors de toute partie : le combat contre Alvida, sans rien a gagner. tuto : ce qu'un essai rate a deja appris. */
  async function refaireTutoriel(tuto = TUTORIEL.memoire(true)) {
    const c = PROLOGUE.combat(P.nouvelle('luffy')); SONS.musique('gardien');
    const r = await COMBAT.lancer(scene, { ...c, tuto, objectif: H.objectif(c.but, c.ennemis.map((m) => m.id), 1), graine: (Date.now() % 1e9) | 0, titre: 'Tutoriel', options, annonces: options.annonces, vigueur: P.vigueurDe(options.difficulte, PROLOGUE.NIVEAU), moteur: moteur(), surOption: changerOption });
    if (r.issue === 'defaite') { ecranDefaite(() => refaireTutoriel(tuto), ecranTitre, 'Alvida vous jette tous à l\'eau. Ça arrive à tout le monde la première fois.'); return; }
    if (r.issue === 'abandon') { ecranTitre(); return; }
    SONS.musique('victoire'); SONS.jouer('victoire'); afficher(fondDecor('large', 3), el('section', { classe: 'panneau resultat' }, el('h2', {}, 'Bien joué !'), el('p', {}, 'Alvida s\'envole, et tu connais les bases.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: ecranTitre }, 'Retour au menu'), el('button', { clic: () => refaireTutoriel() }, 'Refaire'))));
  }

  // --- duel libre : tout le monde est disponible -----------------------------
  function ecranDuel() {
    const ids = D.JOUABLES, hasard = () => [...ids].sort(() => Math.random() - 0.5).slice(0, 3); let camps = { toi: ['luffy', 'zoro', 'nami'], lui: hasard() }, cote = 'toi';
    const dessiner = () => {
      const colonne = (cle, nom) => el('div', { classe: 'duel-camp' + (cote === cle ? ' choisi' : '') }, el('button', { 'aria-pressed': String(cote === cle), clic: () => { cote = cle; dessiner(); } }, nom), el('div', { classe: 'duel-equipe' }, ...camps[cle].map((id) => moteur().vignette(id, 104, 104))), FICHES.ligneLiens(camps[cle], 'Aucun lien actif.'), el('button', { clic: () => { camps = { ...camps, [cle]: hasard() }; dessiner(); } }, 'Au hasard'));
      const choix = ids.map((id) => { const dedans = camps[cote].includes(id), b = el('button', { classe: 'duel-perso' + (dedans ? ' choisi' : ''), 'aria-pressed': String(dedans), disabled: !dedans && camps[cote].length >= P.TAILLE_EQUIPE, clic: () => { const l = camps[cote]; if (dedans && l.length === 1) return; camps = { ...camps, [cote]: dedans ? l.filter((x) => x !== id) : [...l, id] }; dessiner(); } }, moteur().vignette(id, 58, 58, 'tete'), el('span', {}, D.PERSOS[id].nom)); return b; });
      afficher(fondPaysage('duel'), el('header', { classe: 'barre' }, el('h2', {}, 'Duel libre'), el('button', { clic: ecranTitre }, 'Retour')), el('section', { classe: 'page duel vue' }, el('div', { classe: 'duel-haut' }, colonne('toi', 'Ton équipe'), el('button', { classe: 'principal', clic: () => lancerDuel(camps) }, 'Combattre'), colonne('lui', 'Adversaires')), el('div', { classe: 'duel-liste' }, ...choix)));
    };
    dessiner();
  }

  async function lancerDuel(camps) {
    const niveau = 10, biome = D.BIOMES[Math.floor(Math.random() * D.BIOMES.length)], lieu = LIEUX_LIBRES.theatre(biome, Math.floor(Math.random() * 3)), equipe = (l) => l.map((id) => ({ id, niveau })); SONS.musique(Math.random() < 0.5 ? 'combat' : 'course', 'victoire');
    const r = await COMBAT.lancer(scene, { joueurs: equipe(camps.toi), ennemis: equipe(camps.lui), biome, lieu, graine: (Date.now() % 1e9) | 0, titre: 'Duel libre', rencontre: H.rencontre(camps.toi, camps.lui), options, annonces: options.annonces, vigueur: D.DIFFICULTES[options.difficulte], moteur: moteur(), surOption: changerOption });
    if (r.issue === 'abandon') { SONS.musique('titre'); ecranDuel(); return; }
    if (r.issue === 'defaite') { ecranDefaite(() => lancerDuel(camps), ecranDuel, 'Tes adversaires l\'emportent cette fois.'); return; }
    SONS.musique('victoire'); SONS.jouer('victoire'); afficher(fondDecor(biome, 3, camps.toi, 'victoire', lieu), el('section', { classe: 'panneau resultat a-droite' }, el('h2', {}, 'Victoire !'), el('p', {}, 'Le duel est à toi.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => lancerDuel(camps) }, 'Revanche'), el('button', { clic: ecranDuel }, 'Changer les équipes'))));
  }

  // --- demarrage -------------------------------------------------------------
  function ajuster() { const k = Math.min(window.innerWidth / RENDU.L, window.innerHeight / RENDU.H); document.getElementById('cadre').style.transform = `translate(-50%, -50%) scale(${k})`; document.documentElement.style.setProperty('--k', k); /* les fenetres ouvertes par-dessus echappent a l'agrandissement du cadre : voir matieres.css */ }
  window.addEventListener('resize', ajuster); window.addEventListener('keydown', basculerSon); ajuster(); appliquerSon(); appliquerAnimations();
  const charge = el('p', { classe: 'chargement', role: 'status' }, 'Chargement…'); scene.replaceChildren(charge);
  const avancement = (p) => { charge.textContent = `Chargement… ${Math.round(p * 100)} %`; };
  const durees = []; let derniere = 0, enCharge = true; // cadence de l'ecran, relevee pendant le chargement
  const relever = (t) => { if (derniere) durees.push(t - derniere); derniere = t; if (enCharge) requestAnimationFrame(relever); }; requestAnimationFrame(relever);
  const LIEU_TEMOIN = ['ancres', 'village'], lieuTemoin = () => ({ ile: ESCALE.lieu(...LIEU_TEMOIN), objets: PROMENADE.decors(ESCALE.lire(...LIEU_TEMOIN).objets) }); // le premier village ou l'on debarque
  const chargerHd = async () => { if (!VUEHD.disponible()) return; try { await VUEHD.charger((p) => avancement(0.5 + p * 0.45)); await VUEHD.prechauffer(FLUIDITE.cadenceEcran(durees), lieuTemoin()); hdPossible = true; } catch (err) { console.warn('Planches pixel illisibles, rendu classique', err); } };
  /** Dessine d'avance le plan de chaque lieu : la carte en a besoin des son ouverture, et tout calculer d'un coup la figeait. Charge aussi les photos des maisons, pour le rendu classique. */
  const preparerIles = () => Promise.all(D.ILES.flatMap((i) => ESCALE.zonesDe(i.id).map((z) => { const l = ESCALE.lieu(i.id, z); ESCALE.lire(i.id, z); return l.legende ? BATI2D.charger(l.planche || l.interieur || l.biome) : null; })));
  RENDU.charger((p) => avancement(p / 2)).then(preparerIles).then(chargerHd).then(() => { enCharge = false; ecranTitre(); }).catch((err) => { console.error(err); charge.textContent = err.message + '. Vérifie que le dossier « assets » est bien à côté de JOUER.html.'; });
})(DONNEES, REGLES, PARTIE, HISTOIRE, RENDU, VUEHD, DECORS, COMBAT, FICHES, APERCU, CAMPAGNE, VOYAGE, CONSEILS, AIDE, VOLUME, SONS, ESCALE, PROMENADE, BATI2D, DONS, EVOLUTIONS, TAVERNE, PLACES, PARTIES, PROLOGUE, TUTORIEL, BLOC, FLOTTE, NAVIRE, LIEUX_LIBRES);
