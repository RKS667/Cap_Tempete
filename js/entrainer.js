// L'ecran de l'entrainement, dans l'onglet PVP : les deux equipes sur le sable du Colisee, la reserve en bas, ceux d'en face a droite. Regles : entrainement.js.
var ENTRAINER = (function (D, X, P, R, EQUIPAGE, EVOLUTIONS, FICHES, GLISSER, TAVERNE, VIVANT, LIEUX_LIBRES, SOIGNEURS, SONS, AIRS, RUMEURS) {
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

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, barre(), retour() }. */
  function creer(ctx, jeu) {
    const { el } = ctx, bouton = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom), calme = () => document.documentElement.dataset.animations === 'calmes';
    let cote = 'equipe', cherche = '', avis = ''; // cote : le camp que la reserve remplit d'un clic ; avis : ce qui vient d'etre refuse, et pourquoi
    const lieu = () => LIEUX_LIBRES.meubler(LIEU.ile, LIEU.zone, ...OU);

    function ouvrir() { cote = 'equipe'; cherche = ''; avis = ''; SONS.musique(AIRS.pourLieu(LIEU)); SONS.rumeur(RUMEURS.ECRANS.colisee); dessiner(); }
    /** Applique un changement et le montre. Refuse : on dit pourquoi. */
    function changer(suite, refus = '') { const p = jeu.partie(); avis = suite === p ? refus : ''; if (suite === p) SONS.jouer('refus'); else { jeu.avancer(suite, true); SONS.jouer('pas'); } dessiner(); }
    function choisir(id, camp) {
      const p = jeu.partie(), l = X.lire(p)[camp]; if (l.includes(id)) { changer(X.oter(p, id, camp), 'Il faut au moins quelqu\'un dans ton équipe.'); return; }
      changer(X.poser(p, id, camp), l.length >= R.TAILLE_EQUIPE ? 'Équipe complète : clique sur quelqu\'un pour le retirer, ou glisse le nouveau dessus.' : `Deux Souverains au plus : ${nomDe(id)} n'entre pas.`);
    }

    // --- les deux camps ----------------------------------------------------------------------------
    /** Une place. camp : celui qu'on compose, null pour un adversaire qu'on ne choisit pas. */
    function poste(m, k, camp) {
      if (!m) return el('li', { classe: 'poste vide', 'data-camp': camp || false, 'data-qui': '' }, camp ? 'Libre' : '');
      const corps = [el('span', { classe: 'ent-corps' }, VIVANT.creer(EVOLUTIONS.image(m), ...CORPS, k, { el, vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, calme: calme() })), el('span', { classe: 'plaque' }, el('b', {}, nomDe(m.id)), el('small', {}, `niv. ${m.niveau}`))];
      const couleur = `--rarete:${TAVERNE.RARETES[EQUIPAGE.rangDe(m)].couleur}`, dit = `${nomDe(m.id)}, ${SOIGNEURS.metier(m.id)}, niveau ${m.niveau}`;
      return el('li', { classe: 'poste', 'data-camp': camp || false, 'data-qui': m.id }, camp ? el('button', { classe: 'poste-face', style: couleur, 'data-membre': m.id, title: 'Clique pour retirer, ou glisse pour échanger', 'aria-label': `${dit}. Retirer`, clic: () => choisir(m.id, camp) }, ...corps) : el('div', { classe: 'poste-face', style: couleur, title: dit }, ...corps));
    }
    function equipe(gens, nom, camp, a, eux) {
      const deux = a.genre === 'amis', titre = deux ? el('button', { classe: 'ent-nom', 'data-ent': `cote-${camp}`, 'aria-pressed': String(cote === camp), title: 'La réserve remplit ce camp', clic: () => { cote = camp; avis = ''; dessiner(); } }, nom) : el('h3', { classe: 'ent-nom' }, nom);
      return el('div', { classe: `ent-camp ${eux ? 'eux' : 'nous'}` }, titre, el('ul', { classe: 'postes' }, ...Array.from({ length: camp || !gens.length ? R.TAILLE_EQUIPE : gens.length }, (_, k) => poste(gens[k], k, camp))), FICHES.ligneLiens(gens.map((m) => m.id), ''));
    }
    function sable(p, a, face) {
      const part = X.balance(p), pret = X.pret(p), siens = a.equipe.map((id) => P.membre(p, id));
      return el('div', { classe: 'ent-sable' }, equipe(siens, 'Ton équipe', 'equipe', a, false),
        el('div', { classe: 'ent-milieu' }, el('i', { classe: 'arene-lames', 'aria-hidden': 'true' }), el('div', { classe: 'ent-balance', role: 'img', 'aria-label': `Rapport de force : ${Math.round(part * 100)} % pour toi`, title: 'Rapport de force : PV et attaque des deux équipes' }, el('i', { style: `width:${Math.round(part * 100)}%` })),
          bouton('Combattre', combattre, 'principal', { disabled: !pret, 'data-ent': 'combattre' }), X.lire(p).genre === 'rival' ? bouton('Un autre équipage', () => changer(X.suivant(jeu.partie())), 'petit', { 'data-ent': 'autre' }) : null),
        equipe(face.gens, face.nom, a.genre === 'amis' ? 'eux' : null, a, true));
    }

    // --- en bas : la reserve, et le reglage de ceux d'en face -----------------------------------------
    function reserve(p, a) {
      const pris = a.genre === 'amis' ? [...a.equipe, ...a.eux] : a.equipe, camp = a.genre === 'amis' ? cote : 'equipe', gens = EQUIPAGE.reserve({ ...p, equipe: pris }, { filtre: 'tous', tri: 'rarete' });
      const liste = el('ul', { classe: 'reserve' }, ...gens.map((m) => EQUIPAGE.tuile(ctx, m, { dit: `${nomDe(m.id)}, ${SOIGNEURS.metier(m.id)}, niveau ${m.niveau}. Prendre dans l'équipe`, clic: () => choisir(m.id, camp) }))), personne = el('p', { classe: 'reserve-vide', role: 'status' }, gens.length ? 'Personne ne porte ce nom ici.' : 'Tout ton équipage est déjà sur le sable.');
      const trier = () => { [...liste.children].forEach((li) => { li.hidden = !EQUIPAGE.repond(li.dataset.nom, cherche); }); personne.hidden = [...liste.children].some((li) => !li.hidden); };
      const champ = el('input', { type: 'search', classe: 'chercher', placeholder: 'Un nom...', 'aria-label': 'Chercher quelqu\'un par son nom', 'data-ent': 'chercher', value: cherche, autocomplete: 'off', spellcheck: 'false' });
      champ.addEventListener('input', () => { cherche = champ.value; trier(); }); champ.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || champ.value) e.stopPropagation(); }); trier();
      return el('div', { classe: 'couchettes ardoise' }, el('div', { classe: 'effectif-tete' }, el('h2', {}, a.genre === 'amis' && cote === 'eux' ? 'Pour l\'autre bord' : 'Pour ton équipe'), el('p', { classe: 'ent-avis', role: 'status' }, avis), champ), el('div', { classe: 'reserve-cadre' }, liste, personne));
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
      const p = jeu.partie(), a = X.lire(p), face = X.face(p), avant = ctx.scene.querySelector('.entrainer .reserve'), haut = avant ? avant.scrollTop : 0, vise = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset : {}, marque = vise.ent ? `[data-ent="${vise.ent}"]` : vise.membre ? `[data-membre="${vise.membre}"]` : null;
      const page = el('section', { classe: 'page entrainer', 'aria-label': 'Entraînement' }, el('header', { classe: 'ent-tete' }, bouton('Retour', jeu.retour, 'petit', { 'data-ent': 'retour' }), el('h2', {}, 'Entraînement'), tableau(a.bilan)), sable(p, a, face), reserve(p, a), reglage(a));
      GLISSER.brancher(page, { portrait: (id) => el('div', {}, ctx.moteur().vignette(P.imageDe(p, id), 120, 122)), utile: (id, sur) => deposer(p, id, sur) !== p, poser: (id, sur) => changer(deposer(jeu.partie(), id, sur)),
        lieu: (n) => { const li = n && n.closest('.poste[data-camp]'); if (li) return { noeud: li, sur: `${li.dataset.camp}:${li.dataset.qui}` }; const r = n && n.closest('.couchettes'); return r ? { noeud: r, sur: 'reserve' } : null; } });
      ctx.afficher(jeu.barre(), page); page.querySelector('.reserve').scrollTop = haut; const cible = marque && page.querySelector(marque); if (cible) cible.focus({ preventScroll: true });
    }

    // --- le combat -----------------------------------------------------------------------------------
    async function combattre() {
      const p = jeu.partie(), c = X.combat(p); if (!c) return; const { genre, force } = X.lire(p), { nom } = X.face(p), la = lieu();
      const r = await jeu.livrer({ biome: LIEU.biome, rumeur: RUMEURS.ECRANS.colisee }, c, { titre: 'Entraînement', note: `En face : ${nom}.`, lieu: la, fiche: { genre: 'entrainement', lieu: `${genre} ${force}`, difficulte: 'houle' } });
      avis = ''; if (r.issue === 'abandon') { ouvrir(); return; }
      jeu.avancer(X.noter(jeu.partie(), r.issue, r.seuls), true); const auto = r.seuls ? ' Mené en Auto, il ne compte pas au tableau.' : '';
      if (r.issue === 'defaite') { ctx.ecranDefaite(combattre, ouvrir, `${nom} : ils l'emportent cette fois. Rien de perdu : change ton équipe, ou baisse leur force.${auto}`); return; }
      gagner(genre, nom, la, auto);
    }
    function gagner(genre, nom, la, auto) {
      const p = jeu.partie(), { equipe: ids, bilan } = X.lire(p), rival = genre === 'rival'; SONS.musique('victoire'); SONS.jouer('victoire');
      ctx.afficher(ctx.fondDecor(LIEU.biome, GRAINE, ids.map((id) => P.imageDe(p, id)), 'victoire', la), el('section', { classe: 'panneau resultat a-droite' }, el('h2', {}, 'Victoire !'), el('p', {}, `${nom} : battus.${auto}`), !auto && bilan.serie > 1 ? el('p', { classe: 'ent-serie' }, `${bilan.serie} victoires à la suite${bilan.serie === bilan.record ? ', ton record' : ''}`) : null,
        el('div', { classe: 'rangee' }, rival ? bouton('Équipage suivant', () => { jeu.avancer(X.suivant(jeu.partie()), true); combattre(); }, 'principal') : null, bouton('Revanche', combattre, rival ? '' : 'principal'), bouton('Changer les équipes', ouvrir))));
      const b = ctx.scene.querySelector('.resultat .principal'); if (b) b.focus({ preventScroll: true });
    }

    return { ouvrir };
  }

  return { LIEU, direForce, deposer, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof EQUIPAGE !== 'undefined' ? EQUIPAGE : require('./equipage.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof FICHES !== 'undefined' ? FICHES : null, typeof GLISSER !== 'undefined' ? GLISSER : require('./glisser.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof VIVANT !== 'undefined' ? VIVANT : require('./vivant.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'), typeof RUMEURS !== 'undefined' ? RUMEURS : require('./rumeurs.js'));
if (typeof module !== 'undefined') module.exports = ENTRAINER;
