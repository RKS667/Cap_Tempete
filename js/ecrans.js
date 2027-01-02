// Menus : titre, aide, choix du capitaine, duel libre. Les ecrans de la partie sont dans campagne.js.
(function (D, R, P, H, RENDU, VUEHD, DECORS, COMBAT, FICHES, APERCU, CAMPAGNE, VOYAGE, CONSEILS, AIDE, REGLAGES, SONS, ESCALE, PROMENADE, BATI2D, DONS, EVOLUTIONS, TAVERNE, PLACES, PARTIES, PROLOGUE, TUTORIEL, BLOC, FLOTTE, NAVIRE, LIEUX_LIBRES, POUVOIRS, AFFICHE, NOUVEAUTE, RELEVE, SOIGNEURS, PLEIN_ECRAN, UNE, PAD, DIVINS) {
  'use strict';

  const CLE_OPTIONS = 'localgameop.options.v1', FETE = 3; // FETE : la graine du decor de victoire d'un duel libre
  const EN_LIGNE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol); // en ligne, personne ne recoit les notes : la touche N se tait
  const OPTIONS_BASE = { minutage: true, annonces: true, difficulte: 'houle', vitesse: 1, muet: false, volMusique: 0.1, volBruits: 0.1, airsAnciens: false, aideVue: false, conseils: [], hd: true, notes: true, animations: true, pleinEcran: true, commandes: 'clavier', vibrations: true, une: '', uneVue: '' }; // conseils : ceux deja montres ; une : l'annonce que le joueur ne veut plus voir ; uneVue : celle qu'il a deja vue s'ouvrir
  const scene = document.getElementById('scene');
  let options = lireOptions(), hdPossible = false, reveillerManette = () => {};

  // --- outils ----------------------------------------------------------------
  function volumeLu(v, defaut) { return typeof v === 'number' && v >= 0 && v <= 1 ? v : defaut; }
  function lireOptions() {
    try {
      const o = JSON.parse(localStorage.getItem(CLE_OPTIONS)) || {};
      return { minutage: o.minutage !== false, annonces: o.annonces !== false, difficulte: Object.hasOwn(D.DIFFICULTES, o.difficulte) ? o.difficulte : 'houle', vitesse: [2, 3].includes(o.vitesse) ? o.vitesse : 1, muet: o.muet === true, volMusique: volumeLu(o.volMusique, OPTIONS_BASE.volMusique), volBruits: volumeLu(o.volBruits, OPTIONS_BASE.volBruits), airsAnciens: o.airsAnciens === true, aideVue: o.aideVue === true, conseils: CONSEILS.lire(o.conseils, o.aideVue === true), hd: o.hd !== false, notes: o.notes !== false, animations: o.animations !== false, pleinEcran: o.pleinEcran !== false, commandes: o.commandes === 'manette' ? 'manette' : 'clavier', vibrations: o.vibrations !== false, stats: typeof o.stats === 'boolean' ? o.stats : null, pannes: typeof o.pannes === 'boolean' ? o.pannes : null, une: typeof o.une === 'string' ? o.une : '', uneVue: typeof o.uneVue === 'string' ? o.uneVue : '' };
    } catch (err) { console.warn('Options illisibles', err); return OPTIONS_BASE; }
  }
  const animees = () => options.animations; // actives d'office, meme si Windows a coupe les siennes : le joueur choisit dans les reglages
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
  function conseillerClassique() { if (prevenu || !hdPossible || !options.hd || !VUEHD.rame()) return; prevenu = true; avertir('L\'image rame un peu ici. Tu peux couper « Graphismes HD » dans les réglages du menu si ça te gêne.'); }

  /** Cree un element. Les enfants texte passent par textContent. */
  function el(balise, attributs = {}, ...enfants) {
    const n = document.createElement(balise);
    Object.entries(attributs).forEach(([k, v]) => { if (k === 'clic') n.addEventListener('click', () => { SONS.jouer('clic'); v(); }); else if (k === 'classe') n.className = v; else if (v === true) n.setAttribute(k, ''); else if (v !== false && v !== undefined) n.setAttribute(k, v); });
    n.append(...enfants.filter((x) => x !== null && x !== undefined && x !== false)); if (balise === 'button') n.type = 'button'; return n;
  }
  // La molette sur le bord ou les boutons d'un panneau de la carte fait defiler son texte, comme sur le texte lui-meme.
  scene.addEventListener('wheel', (ev) => { const panneau = ev.target.closest('.panneau-ile'), texte = panneau && panneau.querySelector('.lieu-page'); if (texte && !texte.contains(ev.target)) texte.scrollTop += ev.deltaY * (ev.deltaMode ? 33 : 1); }, { passive: true });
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
  function cartemembre({ id, niveau, choix, eveil, grade, stade, forme, fruit, haki, cauchemar, emplettes }, ...suite) {
    const p = D.PERSOS[id], dons = DONS.actifs({ id, niveau, choix, eveil, stade, forme, grade, fruit, haki, cauchemar, emplettes }), signe = SOIGNEURS.insigne(id), s = R.statsAuNiveau(id, niveau, dons, grade), plus = DONS.reunir(dons), style = D.STYLES[p.style], rang = R.rareteAu(id, grade);
    const rare = TAVERNE.RARETES[rang], pouvoir = POUVOIRS.de(id, EVOLUTIONS.sacre({ id, grade }));
    const c = el('article', { classe: `carte de-${rang}${pouvoir ? ' unique' : ''}`, style: '--rarete:' + rare.couleur }, el('div', { classe: 'carte-image', style: CHEZ_EUX.fondDe(id) }, moteur().vignette(EVOLUTIONS.image({ id, forme, grade }), 128, pouvoir ? 86 : 102)), el('p', { classe: 'carte-rarete' }, AFFICHE.etoiles(el, rare.etoiles), el('b', {}, rare.nom)), el('h3', {}, p.nom),
      el('p', { classe: 'carte-sous' }, el('b', { style: 'color:' + style.couleur }, style.nom), signe ? el('b', { classe: `metier ${signe.classe}`, title: signe.texte }, signe.nom) : null, `, niveau ${niveau}${rang !== p.rarete ? `, ${D.RANGS[p.rarete]} d'origine` : ''}`),
      pouvoir ? el('p', { classe: 'carte-pouvoir' }, el('b', {}, pouvoir.nom), pouvoir.texte) : null,
      FICHES.bande(el, { pv: s.pvMax, atk: s.atk, def: s.def, vit: p.vit + plus.vit, mouvement: p.mouvement + plus.mouvement, portee: p.portee + plus.portee }),
      pouvoir ? null : el('p', { classe: 'carte-tech' }, FICHES.attaquesDe(id, forme).map((t) => t.nom).join(', ')), ...FICHES.traits(id, grade), ...FICHES.mange(fruit), ...FICHES.bienfaits(DONS.bienfaits({ id, grade, haki, cauchemar, emplettes }), { cauchemar, emplettes }), ...suite);
    c.title = FICHES.attaquesDe(id, forme).map((t) => FICHES.expliquer(t, id)).join('\n'); return c;
  }

  // --- titre -----------------------------------------------------------------
  function ecranTitre() {
    SONS.musique('titre'); const sauvee = P.charger(), prises = PLACES.toutes().filter((x) => x.etat !== 'libre').length, heros = el('div', { classe: 'titre-heros', 'aria-hidden': 'true' });
    const enScene = moteur() === VUEHD, vedettes = sauvee ? sauvee.equipe.map((id) => P.imageDe(sauvee, id)) : D.CAPITAINES; if (!enScene) vedettes.slice(0, 3).forEach((id) => heros.append(RENDU.vignette(id, 210, 250)));
    const menu = el('nav', { classe: 'titre-menu' },
      sauvee && el('button', { classe: 'principal', clic: poursuivre }, 'Continuer'),
      el('button', { classe: sauvee ? '' : 'principal', clic: nouvellePartie }, 'Nouvelle partie'), el('button', { classe: 'parties-barre', clic: () => ecranParties() }, 'Mes parties', el('small', {}, `${prises} sur ${PLACES.NOMBRE}`)), el('div', { classe: 'rangee' }, el('button', { clic: ecranTraversee, 'aria-label': VOYAGE.enCours() ? `La Grande Traversée, étape ${VOYAGE.enCours()}` : 'La Grande Traversée' }, VOYAGE.enCours() ? `Traversée (${VOYAGE.enCours()})` : 'Traversée'), el('button', { clic: ecranDuel }, 'Duel libre'), el('button', { clic: () => AIDE.ouvrir(el, options, revoirConseils, () => refaireTutoriel()), 'aria-label': 'Comment jouer' }, 'Aide')));
    afficher(enScene ? habiller(VUEHD.cap(vedettes, sauvee ? { navire: FLOTTE.choisi(sauvee), livree: NAVIRE.couleurs(sauvee) } : {})) : fondDecor('tempete', 11), el('section', { classe: 'titre' + (enScene ? ' en-scene' : '') }, el('div', {}, el('h1', {}, 'Cap Tempête'), el('p', { classe: 'accroche' }, 'Place tes combattants, frappe au bon moment, monte ton équipage.'), menu), heros, el('small', { classe: 'edition' }, `Version du ${NOUVEAUTE.dire()}`), el('button', { classe: 'roue', 'aria-label': 'Réglages', title: 'Réglages', 'aria-haspopup': 'dialog', clic: ouvrirReglages }), PLEIN_ECRAN.possible() && el('button', { classe: 'roue plein', clic: basculerPlein }), el('button', { classe: 'roue nouvelles', 'aria-label': 'Nouveautés', title: 'Nouveautés', 'aria-haspopup': 'dialog', clic: () => ouvrirUne(false).then((effacer) => effacer(), (err) => { console.warn('La une ne s\'ouvre pas', err); avertir('Les nouveautés ne s\'affichent pas. Recharge la page.'); }) }))); direPlein();
    demanderEnvoi(); jumeau.saluer();
  }

  /** Une partie reliee a un autre appareil : voir js/jumelage_ecran.js. arrive : le code porte par l'adresse, si le joueur a vise le carre. */
  const arrive = JUMELAGE_ECRAN.codeArrive(), jumeau = JUMELAGE_ECRAN.creer({ el, avertir, telecharger: (f) => BLOC.telecharger(f), auTitre: () => Boolean(scene.querySelector('.titre')), occupe: () => enCharge || enCombat(), titre: () => ecranTitre(), parties: (o) => ecranParties(o) });

  // --- la une ----------------------------------------------------------------
  /** La grande annonce du moment, par-dessus l'ecran (js/une.js). Tant que le navigateur retient le son, on ne lui en garde pas en reserve. */
  const ouvrirUne = (entiere) => UNE.ouvrir({ el, dans: document.getElementById('cadre'), jouer: (nom) => { if (SONS.etat().ouvert) SONS.jouer(nom); }, calme: !animees(), entiere, masquee: !UNE.aVoir(options.une), retenir: (masquer) => changerOption({ une: masquer ? UNE.ANNONCE.edition : '', uneVue: UNE.ANNONCE.edition }) });
  /** Le premier ecran : l'annonce, puis le titre dessine dessous, puis elle s'efface. Si elle manque, le titre tout de suite. */
  async function accueillir() {
    let effacer = null; if (UNE.aVoir(options.une)) try { SONS.musique('titre'); effacer = await ouvrirUne(options.uneVue !== UNE.ANNONCE.edition); } catch (err) { console.warn('La une ne s\'ouvre pas', err); }
    ecranTitre(); if (effacer) effacer(); if (arrive && NUAGE.possible()) jumeau.rejoindre(arrive);
  }

  // --- reglages --------------------------------------------------------------
  /** Ce qu'un reglage change a l'ecran titre, derriere la fenetre. */
  const REDESSINENT = ['animations', 'hd'];
  function apresReglage(champ) { if (champ === 'pleinEcran') PLEIN_ECRAN.vouloir(options.pleinEcran); if (champ === 'stats' || champ === 'pannes') choisirEnvoi({ [champ]: options[champ] }); if (REDESSINENT.includes(champ)) ecranTitre(); if (champ === 'notes') bloc.montrer(); if (champ === 'commandes') reveillerManette(); }
  const ouvrirReglages = () => REGLAGES.ouvrir(el, { lire: () => options, changer: changerOption, apres: apresReglage, difficultes: D.DIFFICULTES, hd: hdPossible, envoi: ENVOI, plein: PLEIN_ECRAN.possible(), manette: PAD.possible(), branchee: PAD.branchee, releve: { nombre: RELEVE.nombre, garder: () => BLOC.telecharger(RELEVE.fichier()) }, notes: !EN_LIGNE }).then(() => { const roue = scene.querySelector('.roue'); if (roue) roue.focus(); });
  /** Le bouton de l'ecran titre : prend tout l'ecran, ou rend sa place au bureau. Il change aussi le reglage. */
  function basculerPlein() { const oui = !PLEIN_ECRAN.actif(); changerOption({ pleinEcran: oui }); PLEIN_ECRAN.vouloir(oui); }
  function direPlein() { const b = scene.querySelector('.plein'), mot = PLEIN_ECRAN.actif() ? 'Quitter le plein écran' : 'Plein écran'; if (!b) return; b.classList.toggle('dedans', PLEIN_ECRAN.actif()); b.setAttribute('aria-label', mot); b.title = mot; }
  /** Touche M : coupe ou remet le son, sur tous les ecrans. */
  function basculerSon(e) { if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase() !== 'm') return; changerOption({ muet: !options.muet }); REGLAGES.rafraichir(); avertir(options.muet ? 'Son coupé. M pour le remettre.' : 'Son remis.'); }

  /** Les statistiques d'un combat de l'aventure, pour equilibrer le jeu. Elles ne partent que si le joueur l'a voulu, voir releve.js. */
  const ENVOI = typeof location !== 'undefined' && location.protocol === 'https:'; // seulement sur le vrai site : ni en local, ni pendant mes essais
  let motPannes = false, motEnvoi = false; // le mot est a l'ecran, ou l'a ete : les combats qui suivent peuvent partir
  const envoie = () => ENVOI && (options.stats === true || (options.stats === null && motEnvoi)), signale = () => ENVOI && (options.pannes === true || (options.pannes === null && motPannes)), consigner = (fiche) => RELEVE.noter({ ...fiche, version: NOUVEAUTE.mienne(document) }, { accord: envoie(), pannes: signale() });
  /** Change ce qui part : { stats } ou { pannes }, ou les deux. Ce qu'on coupe est retire de chez les relais, puis le reste repart. */
  async function choisirEnvoi(choix) { changerOption(choix); if (Object.values(choix).includes(false)) await RELEVE.retirer(); RELEVE.prevoir({ combats: envoie(), pannes: signale() }); }
  /** A l'ecran titre : previent une seule fois avant le premier envoi, ou envoie ce qui attend. */
  function demanderEnvoi() {
    if (!ENVOI) return; const dans = () => scene.querySelector('.titre');
    if (options.stats === null) { RELEVE.prevenir({ el, dans, repondre: (oui) => choisirEnvoi({ stats: oui, pannes: oui }) }); motEnvoi = true; motPannes = true; return; }
    if (options.stats && options.pannes === null) { RELEVE.prevenir({ el, dans, quoi: 'pannes', repondre: (oui) => choisirEnvoi({ pannes: oui }) }); motPannes = true; }
    RELEVE.prevoir({ combats: envoie(), pannes: signale() });
  }

  const revoirConseils = () => changerOption({ conseils: [] }), ouvrirAide = () => AIDE.ouvrir(el, { ...options, notes: !EN_LIGNE }, revoirConseils);

  /** Les places de sauvegarde. repere : le geste qui garde le clavier. */
  function ecranParties({ demande = null, avis = '', repere = '' } = {}) {
    afficher(fondPaysage('parties'), PARTIES.creer({ el, vignette: (...x) => moteur().vignette(...x) }, {
      demande, avis, retour: ecranTitre, demander: (n) => ecranParties({ demande: n, repere: n ? `non-${n}` : `effacer-${demande}` }), commencer: ecranCapitaine,
      ...(NUAGE.possible() ? { relier: (n) => jumeau.relier(n).then((r) => ecranParties({ avis: r === 'coupe' ? 'Le lien est coupé. Chaque appareil garde sa partie.' : '', repere: `relier-${n}` })), rejoindre: () => jumeau.rejoindre(), reliee: (n) => Boolean(JUMELAGE.lien(n)) } : {}),
      reprendre: (n) => { PLACES.choisir(n); poursuivre(); }, doubler: (n) => { const vers = PLACES.copier(n); if (vers) JUMELAGE.oublier(vers); ecranParties({ avis: vers ? `Copie gardée à la place ${vers}.` : 'La copie n\'a pas pu se faire.', repere: `jouer-${vers || n}` }); },
      exporter: (n) => { const f = BAGAGES.fichier(n); if (f) BLOC.telecharger(f); ecranParties({ avis: f ? `Ta partie est dans « ${f.nom} », avec tes téléchargements. Dans l'autre navigateur : « Mes parties », puis « Importer un fichier ».` : 'Cette partie n\'a pas pu être exportée.', repere: `exporter-${n}` }); }, importer: importerPartie,
      effacer: (n) => { JUMELAGE.oublier(n); PLACES.effacer(n); ecranParties({ avis: `Place ${n} libérée.`, repere: `neuve-${n}` }); },
    })); const b = repere && scene.querySelector(`[data-geste="${repere}"]`); if (b) b.focus({ preventScroll: true });
  }
  /** Relit un fichier fait par « Exporter ». Aucune partie d'ici n'est remplacee. */
  async function importerPartie(n) { const contenu = await BLOC.demanderFichier(BAGAGES.POIDS_MAX * 2); if (contenu === undefined) return; const r = BAGAGES.recevoir(contenu, n); if (r.n) JUMELAGE.oublier(r.n); ecranParties(r.refus ? { avis: r.refus, repere: `importer-${n}` } : { avis: `La partie de ${r.nom} est à la place ${r.n}. Clique sur « Jouer » pour la reprendre.`, repere: `jouer-${r.n}` }); }
  let enRoute = false;
  /** Reprend la partie de la place en cours, relue a l'instant : un autre onglet a pu l'avancer, ou l'effacer. */
  async function poursuivre() {
    if (enRoute) return; enRoute = true; const patience = setTimeout(() => avertir('Un instant, je regarde ton autre appareil.'), 500); // l'attente se voit : sans ca, on croit cliquer dans le vide
    try { if (!await jumeau.avantDeJouer()) return; } catch (err) { console.error('Autre appareil', err); } finally { clearTimeout(patience); enRoute = false; } // une panne du lien n'empeche jamais de jouer
    const p = P.charger(); if (p) campagne.reprendre(p); else ecranParties({ avis: 'Cette partie n\'est plus là. Elle a pu être effacée dans un autre onglet.' });
  }
  /** Commence une partie, si la place est encore libre. */
  function commencer(n, id) { if (!PLACES.estLibre(n)) { ecranParties({ avis: `La place ${n} vient d'être prise dans un autre onglet. Choisis-en une autre.` }); return; } JUMELAGE.oublier(n); PLACES.choisir(n); campagne.nouvelle(id); }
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
    boite.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dos.noeud.contains(e.target)) { e.preventDefault(); tourner(false); } });
    boite.append(el('div', { classe: 'pivot' }, face, dos.noeud)); poser(ouverte); if (ouverte) dos.montrer(false); return boite;
  }

  const ecranTraversee = () => VOYAGE.creer({ scene, el, afficher, fondPaysage, carteperso, retournable, moteur, options: () => options, changerOption, ouvrirAide, avertir, quitter: ecranTitre }).montrer();

  /** Carte marine : en relief, ou peinte sur une toile longue comme la mer. nom : distingue deux cartes au meme etat. */
  function mer(iles, etat, nom = 0) {
    if (moteur() === VUEHD) { const fond = VUEHD.carte(iles, etat, nom); fond.className = 'fond'; return { fond, toile: null }; }
    const toile = el('canvas', { classe: 'carte-mer', 'aria-hidden': 'true' }); CARTE2D.dessiner(toile, iles, etat); return { fond: null, toile };
  }
  const campagne = CAMPAGNE.creer({ scene, el, afficher, fondDecor, fondPaysage, carteperso, cartemembre, retournable, mer, moteur, options: () => options, changerOption, relever: consigner, ouvrirAide, ecranDefaite, avertir, animees, quitter: () => ecranTitre() });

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
    const ids = D.JOUABLES, hasard = () => DIVINS.unSeul([...ids].sort(() => Math.random() - 0.5)).slice(0, 3); let camps = { toi: ['luffy', 'zoro', 'nami'], lui: hasard() }, cote = 'toi';
    /** Prend quelqu'un dans le camp choisi, ou l'en retire. Un divin prend la place de celui qui y est deja. */
    const prendre = (id) => {
      const l = camps[cote], sort = l.includes(id) ? null : DIVINS.rival(l, id); camps = { ...camps, [cote]: l.includes(id) ? l.filter((x) => x !== id) : sort ? l.map((x) => (x === sort ? id : x)) : [...l, id] };
      dessiner(); if (sort) avertir(`Un seul Divin par équipe : ${D.PERSOS[id].nom} remplace ${D.PERSOS[sort].nom}.`);
    };
    const dessiner = () => {
      const colonne = (cle, nom) => el('div', { classe: 'duel-camp' + (cote === cle ? ' choisi' : '') }, el('button', { 'aria-pressed': String(cote === cle), clic: () => { cote = cle; dessiner(); } }, nom), el('div', { classe: 'duel-equipe' }, ...camps[cle].map((id) => moteur().vignette(id, 104, 104))), FICHES.ligneLiens(camps[cle], camps[cle].length ? 'Aucun lien actif.' : 'Choisis une à quatre personnes.'),
        el('div', { classe: 'duel-outils' }, el('button', { disabled: !camps[cle].length, 'aria-label': `Vider : ${nom}`, clic: () => { camps = { ...camps, [cle]: [] }; cote = cle; dessiner(); } }, 'Vider'), el('button', { clic: () => { camps = { ...camps, [cle]: hasard() }; dessiner(); } }, 'Au hasard')));
      const choix = ids.map((id) => { const dedans = camps[cote].includes(id), b = el('button', { classe: 'duel-perso' + (dedans ? ' choisi' : ''), 'aria-pressed': String(dedans), disabled: !dedans && camps[cote].length >= P.TAILLE_EQUIPE && !DIVINS.rival(camps[cote], id), clic: () => prendre(id) }, moteur().vignette(id, 58, 58, 'tete'), el('span', {}, D.PERSOS[id].nom)); return b; });
      afficher(fondPaysage('duel'), el('header', { classe: 'barre' }, el('h2', {}, 'Duel libre'), el('button', { clic: ecranTitre }, 'Retour')), el('section', { classe: 'page duel vue' }, el('div', { classe: 'duel-haut' }, colonne('toi', 'Ton équipe'), el('button', { classe: 'principal', disabled: !camps.toi.length || !camps.lui.length, clic: () => lancerDuel(camps) }, 'Combattre'), colonne('lui', 'Adversaires')), el('div', { classe: 'duel-liste' }, ...choix)));
    };
    dessiner();
  }

  async function lancerDuel(camps) {
    const niveau = 10, biome = D.BIOMES[Math.floor(Math.random() * D.BIOMES.length)], lieu = LIEUX_LIBRES.theatre(biome, Math.floor(Math.random() * 3)), equipe = (l) => l.map((id) => ({ id, niveau, dons: DONS.actifs({ id, niveau: 1 }) })); // chacun garde son pouvoir unique
    SONS.musique(Math.random() < 0.5 ? 'combat' : 'course', 'victoire');
    const r = await COMBAT.lancer(scene, { joueurs: equipe(camps.toi), ennemis: equipe(camps.lui), biome, lieu, fete: FETE, graine: (Date.now() % 1e9) | 0, titre: 'Duel libre', rencontre: H.rencontre(camps.toi, camps.lui), options, annonces: options.annonces, vigueur: D.DIFFICULTES[options.difficulte], egal: true, moteur: moteur(), surOption: changerOption });
    if (r.issue === 'abandon') { SONS.musique('titre'); ecranDuel(); return; }
    if (r.issue === 'defaite') { ecranDefaite(() => lancerDuel(camps), ecranDuel, 'Tes adversaires l\'emportent cette fois.'); return; }
    SONS.musique('victoire'); SONS.jouer('victoire'); afficher(fondDecor(biome, FETE, camps.toi, 'victoire', lieu), el('section', { classe: 'panneau resultat a-droite' }, el('h2', {}, 'Victoire !'), el('p', {}, 'Le duel est à toi.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => lancerDuel(camps) }, 'Revanche'), el('button', { clic: ecranDuel }, 'Changer les équipes'))));
  }

  // --- demarrage -------------------------------------------------------------
  function ajuster() { const k = Math.min(window.innerWidth / RENDU.L, window.innerHeight / RENDU.H); document.getElementById('cadre').style.transform = `translate(-50%, -50%) scale(${k})`; document.documentElement.style.setProperty('--k', k); /* les fenetres ouvertes par-dessus echappent a l'agrandissement du cadre : voir matieres.css */ }
  window.addEventListener('resize', ajuster); window.addEventListener('keydown', basculerSon); ajuster(); appliquerSon(); appliquerAnimations();
  PLEIN_ECRAN.veiller({ voulu: () => options.pleinEcran, surSortie: () => avertir('Plein écran quitté. F11 le remet.'), surChangement: direPlein });
  const charge = el('p', { classe: 'chargement', role: 'status' }, 'Chargement…'); scene.replaceChildren(charge);
  const avancement = (p) => { charge.textContent = `Chargement… ${Math.round(p * 100)} %`; };
  const durees = []; let derniere = 0, enCharge = true; // cadence de l'ecran, relevee pendant le chargement
  const relever = (t) => { if (derniere) durees.push(t - derniere); derniere = t; if (enCharge) requestAnimationFrame(relever); }; requestAnimationFrame(relever);
  const LIEU_TEMOIN = ['ancres', 'village'], lieuTemoin = () => ({ ile: ESCALE.lieu(...LIEU_TEMOIN), objets: PROMENADE.decors(ESCALE.lire(...LIEU_TEMOIN).objets) }); // le premier village ou l'on debarque
  // Le rendu classique a ses propres images, une quarantaine de Mo avec les decors : en HD, on ne les fait pas venir. Qui passe au classique les recoit en les voyant (images.js), et chaque lieu demande son decor en y entrant (zone2d.js).
  const enHd = VUEHD.disponible() && options.hd, debutHd = enHd ? 0 : 0.5, chargerClassique = () => Promise.all([RENDU.charger((p) => avancement(p / 2)), BATI2D.charger('obstacles')]);
  const chargerHd = async () => { if (!VUEHD.disponible()) return; try { await VUEHD.charger((p) => avancement(debutHd + p * (0.95 - debutHd))); await VUEHD.prechauffer(FLUIDITE.cadenceEcran(durees), lieuTemoin()); hdPossible = true; } catch (err) { console.warn('Planches pixel illisibles, rendu classique', err); } };
  const enCombat = () => { const s = COMBAT.lire(); return Boolean(s && s.hud && s.hud.racine.isConnected); };
  reveillerManette = PAD.veiller({ scene, cadre: document.getElementById('cadre'), combat: () => (enCombat() ? COMBAT.lire() : null), avertir, voulue: () => options.commandes === 'manette', vibre: () => options.vibrations });
  jumeau.veiller();
  NOUVEAUTE.veiller({ el, dans: () => document.getElementById('cadre'), occupe: () => enCharge || enCombat() || Boolean(document.querySelector('.theatre, .une')) });
  if (UNE.aVoir(options.une)) UNE.charger().catch((err) => console.warn('Images de la une illisibles', err)); // demandees tout de suite : elles arrivent pendant le reste
  (enHd ? Promise.resolve() : chargerClassique()).then(() => ESCALE.preparer()).then(chargerHd).then(() => (enHd && !hdPossible ? chargerClassique() : null)).then(() => { enCharge = false; return accueillir(); }).catch((err) => { console.error(err); charge.textContent = err.message + '. Vérifie que le dossier « assets » est bien à côté de JOUER.html.'; });
})(DONNEES, REGLES, PARTIE, HISTOIRE, RENDU, VUEHD, DECORS, COMBAT, FICHES, APERCU, CAMPAGNE, VOYAGE, CONSEILS, AIDE, REGLAGES, SONS, ESCALE, PROMENADE, BATI2D, DONS, EVOLUTIONS, TAVERNE, PLACES, PARTIES, PROLOGUE, TUTORIEL, BLOC, FLOTTE, NAVIRE, LIEUX_LIBRES, POUVOIRS, AFFICHE, NOUVEAUTE, RELEVE, SOIGNEURS, PLEIN_ECRAN, UNE, PAD, DIVINS);
