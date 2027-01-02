// L'ecran de l'entrainement, dans l'onglet PVP : les deux equipes sur le sable du Colisee, la reserve en bas, ceux d'en face a droite. Regles : entrainement.js.
var ENTRAINER = (function (D, X, P, R, EQUIPAGE, EVOLUTIONS, FICHES, GLISSER, TAVERNE, VIVANT, LIEUX_LIBRES, SOIGNEURS, SONS, AIRS, RUMEURS, DIVINS, AURA_OMBRE) {
  'use strict';

  const LIEU = { ile: 'marche', zone: 'corrida', biome: 'ruines' }, OU = [22, 14], GRAINE = 3, CORPS = [112, 128]; // OU : la case autour de laquelle le sable se degage
  const nomDe = (id) => D.PERSOS[id].nom, pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** « PV et attaque : +30 %. » */
  const direForce = (cle) => { const n = Math.round((X.FORCES[cle].plus - 1) * 100); return n ? `En face, PV et attaque : +${n}\u00a0%.` : 'À forces égales.'; };

  /** Pose quelqu'un la ou on le lache. sur : 'reserve', ou « camp:id », « camp: » pour une place libre. */
  function deposer(p, id, sur) {
    if (sur === 'reserve') { const camp = X.CAMPS.find((c) => X.lire(p)[c].includes(id)); return camp ? X.oter(p, id, camp) : p; }
    const [camp, qui] = sur.split(':'); return X.poser(p, id, camp, qui || null);
  }

  // --- ce qu'on partage avec le classe (colisee.js) -------------------------------------------------
  const calme = () => document.documentElement.dataset.animations === 'calmes';
  /** Une place sur le sable. camp : celui qu'on compose, null pour quelqu'un qu'on ne choisit pas. retirer(id). note : la petite ligne sous le nom, le niveau par defaut. */
  function poste(ctx, m, k, camp, retirer, note = m && `niv. ${m.niveau}`) {
    const { el } = ctx; if (!m) return el('li', { classe: 'poste vide', 'data-camp': camp || false, 'data-qui': '' }, camp ? 'Libre' : '');
    const lui = VIVANT.creer(EVOLUTIONS.image(m), ...CORPS, k, { el, vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, calme: calme() }), corps = [el('span', m.halo ? { classe: 'ent-corps teint', style: `--halo: ${m.halo}` } : { classe: 'ent-corps' }, AURA_OMBRE.parer(el, lui, m.halo)), el('span', { classe: 'plaque' }, el('b', {}, nomDe(m.id)), el('small', {}, note))];
    const couleur = `--rarete:${TAVERNE.RARETES[EQUIPAGE.rangDe(m)].couleur}`, dit = `${nomDe(m.id)}, ${SOIGNEURS.metier(m.id)}, niveau ${m.niveau}`;
    return el('li', { classe: 'poste', 'data-camp': camp || false, 'data-qui': m.id }, camp ? el('button', { classe: 'poste-face', style: couleur, 'data-membre': m.id, title: 'Clique pour retirer, ou glisse pour échanger', 'aria-label': `${dit}. Retirer`, clic: () => retirer(m.id) }, ...corps) : el('div', { classe: 'poste-face', style: couleur, title: dit }, ...corps));
  }
  /** La reserve, avec son champ de recherche. gens : ceux qu'on montre ; prendre(id) ; cherche, surCherche(texte) : ce qui est tape. */
  function reserve(ctx, { titre, avis, gens, prendre, cherche, surCherche }) {
    const { el } = ctx, liste = el('ul', { classe: 'reserve' }, ...gens.map((m) => EQUIPAGE.tuile(ctx, m, { dit: `${nomDe(m.id)}, ${SOIGNEURS.metier(m.id)}, niveau ${m.niveau}. Prendre dans l'équipe`, clic: () => prendre(m.id) }))), personne = el('p', { classe: 'reserve-vide', role: 'status' }, gens.length ? 'Personne ne porte ce nom ici.' : 'Tout ton équipage est déjà sur le sable.');
    const trier = (texte) => { [...liste.children].forEach((li) => { li.hidden = !EQUIPAGE.repond(li.dataset.nom, texte); }); personne.hidden = [...liste.children].some((li) => !li.hidden); };
    const champ = el('input', { type: 'search', classe: 'chercher', placeholder: 'Un nom...', 'aria-label': 'Chercher quelqu\'un par son nom', 'data-ent': 'chercher', value: cherche, autocomplete: 'off', spellcheck: 'false' });
    champ.addEventListener('input', () => { surCherche(champ.value); trier(champ.value); }); champ.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || champ.value) e.stopPropagation(); }); trier(cherche);
    return el('div', { classe: 'couchettes ardoise' }, el('div', { classe: 'effectif-tete' }, el('h2', {}, titre), el('p', { classe: 'ent-avis', role: 'status' }, avis), champ), el('div', { classe: 'reserve-cadre' }, liste, personne));
  }
  /** Prend quelqu'un dans un camp, ou l'en retire s'il y est : { p, refus }. refus : pourquoi rien n'a change. */
  function basculer(p, id, camp) {
    const l = X.lire(p)[camp]; if (l.includes(id)) return { p: X.oter(p, id, camp), refus: 'Il faut au moins quelqu\'un dans ton équipe.' };
    return { p: X.poser(p, id, camp), refus: P.direDouble(p, l, id) || (l.length >= R.TAILLE_EQUIPE ? 'Équipe complète : clique sur quelqu\'un pour le retirer, ou glisse le nouveau dessus.' : `${DIVINS.rival(l, id) ? 'Un seul Divin par équipe' : 'Deux Souverains au plus'} : ${nomDe(id)} n'entre pas.`) };
  }
  /** Affiche la page, et rend le clavier et la reserve la ou ils etaient. changer(suite) : apres un glisser. */
  function montrer(ctx, barre, page, partie, changer) {
    const avant = ctx.scene.querySelector('.entrainer .reserve'), haut = avant ? avant.scrollTop : 0, vise = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset : {}, marque = vise.ent ? `[data-ent="${vise.ent}"]` : vise.membre ? `[data-membre="${vise.membre}"]` : null;
    GLISSER.brancher(page, { portrait: (id) => ctx.el('div', {}, ctx.moteur().vignette(P.imageDe(partie(), id), 120, 122)), utile: (id, sur) => deposer(partie(), id, sur) !== partie(), poser: (id, sur) => changer(deposer(partie(), id, sur)),
      lieu: (n) => { const li = n && n.closest('.poste[data-camp]'); if (li) return { noeud: li, sur: `${li.dataset.camp}:${li.dataset.qui}` }; const r = n && n.closest('.couchettes'); return r ? { noeud: r, sur: 'reserve' } : null; } });
    ctx.afficher(barre, page); const l = page.querySelector('.reserve'); if (l) l.scrollTop = haut; const cible = marque && page.querySelector(marque); if (cible) cible.focus({ preventScroll: true });
  }

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, barre(), retour() }. */
  function creer(ctx, jeu) {
    const { el } = ctx, bouton = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom);
    let cote = 'equipe', cherche = '', avis = ''; // cote : le camp que la reserve remplit d'un clic ; avis : ce qui vient d'etre refuse, et pourquoi
    const lieu = () => LIEUX_LIBRES.meubler(LIEU.ile, LIEU.zone, ...OU);

    function ouvrir() { cote = 'equipe'; cherche = ''; avis = ''; SONS.musique(AIRS.pourLieu(LIEU)); SONS.rumeur(RUMEURS.ECRANS.colisee); dessiner(); }
    /** Applique un changement et le montre. Refuse : on dit pourquoi. */
    function changer(suite, refus = '') { const p = jeu.partie(); avis = suite === p ? refus : ''; if (suite === p) SONS.jouer('refus'); else { jeu.avancer(suite, true); SONS.jouer('pas'); } dessiner(); }
    function choisir(id, camp) { const { p, refus } = basculer(jeu.partie(), id, camp); changer(p, refus); }

    // --- les deux camps ----------------------------------------------------------------------------
    function equipe(gens, nom, camp, a, eux) {
      const deux = a.genre === 'amis', titre = deux ? el('button', { classe: 'ent-nom', 'data-ent': `cote-${camp}`, 'aria-pressed': String(cote === camp), title: 'La réserve remplit ce camp', clic: () => { cote = camp; avis = ''; dessiner(); } }, nom) : el('h3', { classe: 'ent-nom' }, nom);
      return el('div', { classe: `ent-camp ${eux ? 'eux' : 'nous'}` }, titre, el('ul', { classe: 'postes' }, ...Array.from({ length: camp || !gens.length ? R.TAILLE_EQUIPE : gens.length }, (_, k) => poste(ctx, gens[k], k, camp, (id) => choisir(id, camp)))), FICHES.ligneLiens(gens.map((m) => m.id), '', true));
    }
    function sable(p, a, face) {
      const part = X.balance(p), pret = X.pret(p), siens = a.equipe.map((id) => P.membre(p, id));
      return el('div', { classe: 'ent-sable' }, equipe(siens, 'Ton équipe', 'equipe', a, false),
        el('div', { classe: 'ent-milieu' }, el('i', { classe: 'arene-lames', 'aria-hidden': 'true' }), el('div', { classe: 'ent-balance', role: 'img', 'aria-label': `Rapport de force : ${Math.round(part * 100)} % pour toi`, title: 'Rapport de force : PV et attaque des deux équipes' }, el('i', { style: `width:${Math.round(part * 100)}%` })),
          bouton('Combattre', combattre, 'principal', { disabled: !pret, 'data-ent': 'combattre' }), X.lire(p).genre === 'rival' ? bouton('Un autre équipage', () => changer(X.suivant(jeu.partie())), 'petit', { 'data-ent': 'autre' }) : null),
        equipe(face.gens, face.nom, a.genre === 'amis' ? 'eux' : null, a, true));
    }

    // --- en bas : la reserve, et le reglage de ceux d'en face -----------------------------------------
    function coffre(p, a) {
      const amis = a.genre === 'amis', pris = amis ? [...a.equipe, ...a.eux] : a.equipe, camp = amis ? cote : 'equipe';
      return reserve(ctx, { titre: amis && cote === 'eux' ? 'Pour l\'autre bord' : 'Pour ton équipe', avis, gens: EQUIPAGE.reserve({ ...p, equipe: pris }, { filtre: 'tous', tri: 'rarete' }), prendre: (id) => choisir(id, camp), cherche, surCherche: (t) => { cherche = t; } });
    }
    function reglage(a) {
      const choix = (table, champ, actif) => Object.entries(table).map(([cle, x]) => bouton(x.nom, () => { cote = 'equipe'; changer(X.regler(jeu.partie(), { [champ]: cle })); }, 'petit', { 'aria-pressed': String(actif === cle), 'data-ent': `${champ}-${cle}` }));
      return el('div', { classe: 'ent-reglage ardoise' }, el('h2', {}, 'En face'), el('div', { classe: 'ent-choix', role: 'group', 'aria-label': 'Qui est en face' }, ...choix(X.GENRES, 'genre', a.genre)), el('p', {}, X.GENRES[a.genre].texte),
        el('h2', {}, 'Leur force'), el('div', { classe: 'ent-choix', role: 'group', 'aria-label': 'Leur force' }, ...choix(X.FORCES, 'force', a.force)), el('p', {}, direForce(a.force)));
    }
    function tableau({ gagnes, perdus, serie, record }) {
      if (!gagnes && !perdus) return el('p', { classe: 'ent-bilan' }, 'Ni navire, ni berrys, ni expérience : rien à gagner, rien à perdre.');
      return el('p', { classe: 'ent-bilan' }, el('b', {}, pluriel(gagnes, 'victoire')), el('b', {}, pluriel(perdus, 'défaite')), serie > 1 ? el('b', { classe: 'or' }, `${serie} à la suite`) : null, record > 1 && record > serie ? el('span', {}, `Record : ${record} à la suite`) : null);
    }

    function dessiner() {
      const p = jeu.partie(), a = X.lire(p), face = X.face(p);
      const page = el('section', { classe: 'page entrainer', 'aria-label': 'Entraînement' }, el('header', { classe: 'ent-tete' }, bouton('Retour', jeu.retour, 'petit', { 'data-ent': 'retour' }), el('h2', {}, 'Entraînement'), tableau(a.bilan)), sable(p, a, face), coffre(p, a), reglage(a));
      montrer(ctx, jeu.barre(), page, jeu.partie, (suite) => changer(suite));
    }

    // --- le combat -----------------------------------------------------------------------------------
    async function combattre() {
      const p = jeu.partie(), c = X.combat(p); if (!c) return; const { genre, force } = X.lire(p), { nom } = X.face(p), la = LIEUX_LIBRES.duel(X.numero(p));
      const r = await jeu.livrer({ biome: la.biome, rumeur: RUMEURS.pour({ ile: la.ile, zone: la.zone, lieu: la.theatre.ile }) }, c, { titre: 'Entraînement', note: `En face : ${nom}. Lieu : ${la.nom}.`, lieu: la.theatre, fete: GRAINE, fiche: { genre: 'entrainement', lieu: `${genre} ${force}`, difficulte: 'houle' } });
      avis = ''; if (r.issue === 'abandon') { ouvrir(); return; }
      jeu.avancer(X.noter(jeu.partie(), r.issue, r.seuls), true); const auto = r.seuls ? ' Mené en Auto, il ne compte pas au tableau.' : '';
      if (r.issue === 'defaite') { ctx.ecranDefaite(combattre, ouvrir, `${nom} : ils l'emportent cette fois. Rien de perdu : change ton équipe, ou baisse leur force.${auto}`); return; }
      gagner(genre, nom, la, auto);
    }
    function gagner(genre, nom, la, auto) {
      const p = jeu.partie(), { equipe: ids, bilan } = X.lire(p), rival = genre === 'rival'; SONS.musique('victoire'); SONS.jouer('victoire');
      ctx.afficher(ctx.fondDecor(la.biome, GRAINE, ids.map((id) => P.imageDe(p, id)), 'victoire', la.theatre), el('section', { classe: 'panneau resultat a-droite' }, el('h2', {}, 'Victoire !'), el('p', {}, `${nom} : battus.${auto}`), !auto && bilan.serie > 1 ? el('p', { classe: 'ent-serie' }, `${bilan.serie} victoires à la suite${bilan.serie === bilan.record ? ', ton record' : ''}`) : null,
        el('div', { classe: 'rangee' }, rival ? bouton('Équipage suivant', () => { jeu.avancer(X.suivant(jeu.partie()), true); combattre(); }, 'principal') : null, bouton('Revanche', combattre, rival ? '' : 'principal'), bouton('Changer les équipes', ouvrir))));
      const b = ctx.scene.querySelector('.resultat .principal'); if (b) b.focus({ preventScroll: true });
    }

    return { ouvrir };
  }

  return { LIEU, OU, GRAINE, direForce, deposer, poste, reserve, basculer, montrer, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof EQUIPAGE !== 'undefined' ? EQUIPAGE : require('./equipage.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof FICHES !== 'undefined' ? FICHES : null, typeof GLISSER !== 'undefined' ? GLISSER : require('./glisser.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof VIVANT !== 'undefined' ? VIVANT : require('./vivant.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'), typeof RUMEURS !== 'undefined' ? RUMEURS : require('./rumeurs.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof AURA_OMBRE !== 'undefined' ? AURA_OMBRE : require('./aura_ombre.js'));
if (typeof module !== 'undefined') module.exports = ENTRAINER;
