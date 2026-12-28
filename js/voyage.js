// Ecrans de la Grande Traversee : depart, choix de route, butin, fin du voyage. Les regles sont dans traversee.js.
var VOYAGE = (function (D, T, H, FICHES, COMBAT, SONS, LIEUX_LIBRES, DONS) {
  'use strict';

  const BIOMES = { plage: 'Plage', jungle: 'Jungle', port: 'Port', neige: 'Neige', ruines: 'Ruines', desert: 'Désert', volcan: 'Volcan', tempete: 'Tempête' };
  const INTRO = 'Au-delà du phare, la mer n\'a pas de fin. Choisis trois équipiers et va le plus loin possible. Les blessures restent d\'une étape à l\'autre, et la mer durcit sans cesse.';
  const pct = (v) => Math.round(v * 100) + '\u00a0%';
  const NAVIRE = ['cotre', { teinte: '#b8402c', embleme: 'crane' }, 46]; // celui de la carte de route
  const accord = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  /** ctx : outils des menus { scene, el, afficher, fondPaysage, carteperso, retournable, moteur, options, changerOption, ouvrirAide, avertir, quitter }. */
  function creer(ctx) {
    const { el, afficher } = ctx; let { enCours: t, records } = T.charger(); const quitte = Boolean(t && t.engage); t = T.reprendre(t);

    function garder(suite) { t = suite; if (!T.sauver({ enCours: t, records })) ctx.avertir('Ton navigateur bloque la sauvegarde : ce voyage sera perdu en fermant la page.'); }
    const record = (d) => (records[d] ? `Record en ${D.DIFFICULTES[d].nom} : ${accord(records[d], 'étape')}` : 'Pas encore de record');
    const barre = (titre, ...suite) => el('header', { classe: 'barre' }, el('h2', {}, titre), ...suite, el('button', { clic: ctx.ouvrirAide }, 'Aide'), el('button', { clic: ctx.quitter }, 'Menu'));

    // --- depart ---------------------------------------------------------------
    function ecranDepart() {
      const { difficulte } = ctx.options(); if (!t) garder(T.nouvelle(difficulte)); else if (t.difficulte !== difficulte) garder({ ...t, difficulte }); let choisis = [];
      const partir = el('button', { classe: 'principal', disabled: true, clic: () => { garder(T.embarquer(t, choisis, records[t.difficulte])); montrer(); } }, 'Prendre la mer'), compte = el('p', { role: 'status' });
      const boutons = new Map(), cartes = t.offre.map((id) => { const b = el('button', { 'aria-pressed': 'false', clic: () => { choisis = choisis.includes(id) ? choisis.filter((x) => x !== id) : [...choisis, id].slice(-T.DEPART); marquer(); } }, 'Embarquer'); boutons.set(id, b); return ctx.retournable(ctx.carteperso(id, 5, b), { id, niveau: 5 }, false); });
      const marquer = () => { boutons.forEach((b, id) => { const pris = choisis.includes(id); b.classList.toggle('choisi', pris); b.setAttribute('aria-pressed', String(pris)); b.textContent = pris ? 'À bord' : 'Embarquer'; }); partir.disabled = choisis.length !== T.DEPART; compte.textContent = `${choisis.length} sur ${T.DEPART} à bord.`; };
      marquer(); afficher(ctx.fondPaysage('depart'), barre('La Grande Traversée', el('span', { classe: 'record' }, record(t.difficulte))), el('section', { classe: 'page traversee vue' }, el('div', { classe: 'depart ardoise' }, el('p', {}, INTRO), compte, partir), el('div', { classe: 'grille trois' }, ...cartes)));
    }

    // --- choix de route ---------------------------------------------------------
    function jaugeVie(m) { const v = Math.round(m.vie * 100); return el('div', { classe: 'vie' + (v < 40 ? ' basse' : ''), role: 'img', 'aria-label': `Vie : ${v} %` }, el('i', { style: `width:${v}%` })); }

    function equipier(m) {
      const dedans = t.equipe.includes(m.id), nom = D.PERSOS[m.id].nom, plein = !dedans && T.basculer(t, m.id) === t;
      const adieu = el('button', { classe: 'adieu', 'aria-label': `Laisser ${nom} à terre`, disabled: t.equipage.length < 2, clic: () => { if (adieu.dataset.sur) { garder(T.debarquer(t, m.id)); ecranRoute(); } else { adieu.dataset.sur = '1'; adieu.textContent = 'Sûr ?'; } } }, 'À terre');
      return el('li', { classe: dedans ? 'dedans' : '' }, ctx.moteur().vignette(m.id, 50, 50, 'tete'), el('div', {}, el('b', {}, nom), el('small', {}, ` niv. ${m.niveau}, ${pct(m.vie)} de vie`), jaugeVie(m)),
        el('button', { classe: dedans ? 'choisi' : '', 'aria-pressed': String(dedans), disabled: dedans ? t.equipe.length < 2 : plein, 'data-id': m.id, title: plein ? 'Quatre au combat, dont deux Souverains et un Divin au plus.' : '', clic: () => { garder(T.basculer(t, m.id)); ecranRoute(m.id); } }, dedans ? 'Au combat' : 'Se repose'), adieu);
    }

    const listeVents = () => (t.vents.length ? el('ul', { classe: 'vents' }, ...t.vents.map((v) => el('li', { title: T.VENTS[v].texte }, el('b', {}, T.VENTS[v].nom), el('span', {}, T.VENTS[v].texte)))) : el('p', { classe: 'vide' }, 'Aucun vent pour l\'instant.'));

    function carteRoute(r, n) {
      const ids = r.ennemis.map((m) => m.id), notes = [r.maree && 'Marée : l\'eau gagne les bords du terrain à chaque manche.', r.rude && `Route rude : adversaires plus forts de ${T.NIVEAU_RUDE} niveaux, mais tu prends deux butins.`].filter(Boolean);
      return el('article', { classe: 'route' + (r.rude ? ' rude' : ''), 'data-climat': r.biome }, el('h3', {}, r.lieu), el('p', { classe: 'route-lieu' }, BIOMES[r.biome]),
        el('div', { classe: 'adversaires' }, ...r.ennemis.map((m) => { const f = el('figure', {}, ctx.moteur().vignette(m.id, 56, 56, 'tete'), el('figcaption', {}, 'niv. ' + m.niveau)); f.title = D.PERSOS[m.id].nom; return f; })),
        el('p', {}, el('b', {}, 'Objectif\u00a0: '), H.objectif(r.but, ids)), ...notes.map((x) => el('p', { classe: 'route-note' }, x)),
        el('p', { classe: 'route-butin' }, el('b', {}, T.BUTINS[r.butin].nom + '\u00a0: '), T.BUTINS[r.butin].texte), el('button', { classe: 'principal', clic: () => naviguer(n) }, 'Mettre le cap'));
    }

    /** Met fin au voyage, apres confirmation : le record reste. */
    function boutonFin() { const b = el('button', { classe: 'finir', clic: () => { if (b.dataset.sur) ecranFin(t); else { b.dataset.sur = '1'; b.textContent = 'Sûr ? Le voyage s\'arrête ici'; } } }, 'Finir le voyage'); return b; }

    /** change : equipier qui vient de changer de place ; la page garde alors sa position et le focus. */
    function ecranRoute(change) {
      const ancienne = change && ctx.scene.querySelector('.page.voyage'), defilement = ancienne ? ancienne.scrollTop : 0; SONS.musique('mer'); const chef = T.PAS_CHEF - (t.etape - 1) % T.PAS_CHEF - 1;
      afficher(ctx.fondPaysage('route', t.etape - 1), barre(`Étape ${t.etape}`, el('span', { classe: 'record' }, record(t.difficulte))), el('section', { classe: 'page voyage vue' },
        el('div', { classe: 'bord' }, el('h3', {}, `À bord : ${t.equipage.length} sur ${T.PLACES}`), el('ul', { classe: 'equipiers' }, ...t.equipage.map(equipier)), FICHES.ligneLiens(t.equipe, 'Aucun lien actif.'), el('h3', {}, 'Vents'), listeVents(), boutonFin()),
        el('div', { classe: 'routes' }, el('p', {}, chef ? `Un grand chef t'attend dans ${accord(chef, 'étape')}. Qui se repose récupère plus vite.` : 'Un grand chef barre les deux routes.'), ...t.routes.map(carteRoute), SILLAGE.creer({ el, etape: t.etape, pas: T.PAS_CHEF, bateau: BATEAUX.vignette(...NAVIRE) }))));
      if (change) { ctx.scene.querySelector('.page.voyage').scrollTop = defilement; const b = ctx.scene.querySelector(`[data-id="${change}"]`); if (b) b.focus({ preventScroll: true }); }
    }

    async function naviguer(n) {
      const o = ctx.options();
      const voyage = t, r = voyage.routes[n], camps = [voyage.equipe, r.ennemis.map((m) => m.id)], buts = [r.but && H.objectif(r.but, camps[1]), r.maree && 'La marée monte par les bords.'].filter(Boolean); garder(T.engager(voyage)); SONS.musique(r.but === 'chef' ? 'gardien' : voyage.etape % 2 ? 'combat' : 'course', 'mer');
      const fin = await COMBAT.lancer(ctx.scene, { joueurs: voyage.equipe.map((id) => ({ ...T.membre(voyage, id), dons: DONS.actifs({ id, niveau: 1 }) })), ennemis: r.ennemis, but: r.but, objectif: buts.join(' '), rencontre: H.rencontre(...camps), biome: r.biome, lieu: LIEUX_LIBRES.theatre(r.biome, r.lieu), graine: voyage.graine + n, titre: `Étape ${voyage.etape} : ${r.lieu}`, options: ctx.options(), annonces: o.annonces, moteur: ctx.moteur(), vigueur: T.vigueur(voyage), faveurs: T.faveurs(voyage.vents), maree: r.maree, surOption: ctx.changerOption });
      if (fin.issue === 'defaite') { ecranFin(voyage); return; }
      if (fin.issue === 'abandon') { garder(T.fuir(voyage)); ctx.avertir('Tu romps le combat : chacun perd un quart de sa vie, et la route change.'); montrer(); return; }
      records = T.noterRecord(records, { ...voyage, etape: voyage.etape + 1 }); garder(T.gagner(voyage, n, { unites: fin.etat.unites })); SONS.jouer('victoire'); montrer();
    }

    // --- butin --------------------------------------------------------------------
    const CARTES = {
      vent: ({ cle }) => [T.VENTS[cle].nom, T.VENTS[cle].texte, T.VENTS[cle].risque ? 'Vent risqué' : 'Vent'],
      soin: () => ['Jeter l\'ancre', `Tout l'équipage récupère ${pct(T.RECUP.escale)} de sa vie.`, 'Repos'],
      exercice: () => ['Manœuvres', 'Tout l\'équipage gagne un niveau.', 'Entraînement'],
    };
    function carteButin(c, i) {
      const bouton = el('button', { classe: 'principal', clic: () => { garder(T.prendre(t, i)); SONS.jouer(c.genre === 'renfort' ? 'recrue' : 'soin'); montrer(); } }, c.genre === 'renfort' ? 'Embarquer' : 'Prendre');
      if (c.genre === 'renfort') return ctx.carteperso(c.id, c.niveau, bouton);
      const [nom, texte, genre] = CARTES[c.genre](c); return el('article', { classe: 'butin ' + c.genre + (genre === 'Vent risqué' ? ' risque' : '') }, el('p', { classe: 'butin-genre' }, genre), el('h3', {}, nom), el('p', {}, texte), bouton);
    }
    function ecranButin() {
      SONS.musique('mer'); const blesses = t.equipage.map((m) => `${D.PERSOS[m.id].nom} ${pct(m.vie)}`).join(', ');
      afficher(ctx.fondPaysage('route', t.etape - 2), el('section', { classe: 'panneau butins' }, el('h2', {}, `Étape ${t.etape - 1} franchie`), el('p', {}, `Tout l'équipage gagne un niveau. ${t.prises > 1 ? 'Prends deux butins.' : 'Prends un butin.'}`), el('div', { classe: 'butins-choix' }, ...t.choix.map(carteButin)), el('p', { classe: 'etat-bord' }, blesses)));
    }

    // --- fin -----------------------------------------------------------------------
    function ecranFin(voyage) {
      const franchies = voyage.etape - 1, battu = T.recordBattu(voyage); garder(null); SONS.musique('defaite'); SONS.jouer('defaite');
      afficher(ctx.fondPaysage('perdu'), el('section', { classe: 'panneau resultat' }, el('h2', {}, 'La mer reprend la route'), el('p', {}, `${accord(franchies, 'étape')} en ${D.DIFFICULTES[voyage.difficulte].nom}, ${accord(voyage.vents.length, 'vent')}, ${accord(voyage.equipage.length, 'équipier')} à bord.`),
        el('p', { classe: battu ? 'defi-gagne' : '' }, battu ? 'C\'est ta meilleure traversée !' : record(voyage.difficulte) + '.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: ecranDepart }, 'Repartir'), el('button', { clic: ctx.quitter }, 'Menu'))));
    }

    const ECRANS = { depart: ecranDepart, route: ecranRoute, butin: ecranButin };
    function montrer() { (t ? ECRANS[t.phase] : ecranDepart)(); }
    function ouvrir() { if (quitte) { garder(t); ctx.avertir('Tu avais quitté un combat en cours : chacun perd un quart de sa vie, et la route change.'); } montrer(); }
    return { montrer: ouvrir };
  }

  const enCours = () => { const { enCours: t } = T.charger(); return t && t.phase !== 'depart' ? t.etape : 0; };
  return { creer, enCours };
})(DONNEES, TRAVERSEE, HISTOIRE, FICHES, COMBAT, SONS, LIEUX_LIBRES, DONS);
