// La page « Palmares » de l'onglet PVP : le classement mondial, lu chez les relais (mondial.js), et ses propres statistiques, qui ne quittent pas la partie.
var PALMARES = (function (D, C, X, P, MESSAGER, MONDIAL, SONS) {
  'use strict';

  const ONGLETS = [{ cle: 'classement', nom: 'Classement', ico: 'classement' }, { cle: 'stats', nom: 'Statistiques', ico: 'stats' }], FAVORIS = 5, MONTRES = 100, SANS_RELAIS = 9000; // MONTRES : combien de lignes au plus ; SANS_RELAIS : en ms, avant de se dire hors ligne
  const ISSUES = { victoire: 'Victoire', defaite: 'Défaite', nul: 'Annulé' };
  const signe = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0'), pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`, pour100 = (g, total) => (total ? `${Math.round(100 * g / total)} %` : '–');

  /** Les chiffres de la page, par groupes : [{ titre, lignes: [[nom, valeur]] }]. Un tiret quand on ne sait pas encore. */
  function chiffres(p) {
    const c = C.lire(p), s = c.stats, a = X.lire(p).bilan, duo = ([g, d]) => (g + d ? `${g} – ${d}` : '–'), moyenne = s.finis ? (s.manches / s.finis).toFixed(1).replace('.', ',') : '–';
    return [
      { titre: 'Au Colisée', lignes: [['Série en cours', c.serie || '–'], ['Meilleure série', c.record || '–'], ['Meilleur rang', C.situer(c.haut).titre], ['Record de points', c.haut], ['Contre des joueurs', duo(s.joueurs)], ['Contre l\'ordinateur', duo(s.bots)]] },
      { titre: 'Sur le sable', lignes: [['Adversaires mis K.O.', s.ko || '–'], ['Les tiens mis K.O.', s.pertes || '–'], ['Victoires sans perte', s.parfaits || '–'], ['Victoire la plus rapide', s.rapide ? pluriel(s.rapide, 'manche') : '–'], ['Durée d\'un duel', s.finis ? `${moyenne} manches` : '–']] },
      { titre: 'À l\'entraînement', lignes: [['Victoires – défaites', duo([a.gagnes, a.perdus])], ['Meilleure série', a.record || '–']] },
    ];
  }

  /** ctx : outils des menus. jeu : { partie(), barre() }. */
  function creer(ctx, jeu) {
    const { el } = ctx, embleme = (cle, classe = '') => el('i', { classe: `rang-emb ${classe}`, 'data-rang': cle, 'aria-hidden': 'true' });
    let retour = null, courrier = null, monde = [], veille = 0, ouverture = 0, affichee = null;
    /** Les deux boutons qui menent ici. quitter : ou revenir ensuite. */
    const boutons = (quitter) => ONGLETS.map((o) => el('button', { classe: 'registre', 'data-ico': o.ico, 'data-registre': o.cle, clic: () => { retour = quitter; ouvrir(o.cle); } }, o.nom));

    function monRang(p) {
      const { nom, pts, haut } = C.lire(p), s = C.situer(pts), atteint = C.situer(haut).rang, suivant = C.RANGS[s.rang + 1];
      return el('div', { classe: 'pal-rang ardoise' }, el('div', { classe: 'pal-moi' }, embleme(s.cle, 'grand'), el('div', {}, nom ? el('b', { classe: 'col-qui' }, nom) : null, el('h3', {}, s.titre), el('p', {}, suivant ? `${pluriel(pts, 'point')}. ${suivant.nom} dans ${(s.rang + 1) * C.TOUR - pts}.` : `${pluriel(pts, 'point')}. Personne au-dessus.`))),
        el('ol', { classe: 'pal-echelle', 'aria-label': 'Les rangs, du plus haut au plus bas' }, ...C.RANGS.map((r, k) => el('li', { classe: k === s.rang ? 'ici' : k <= atteint ? 'eu' : '' }, embleme(r.cle), el('b', {}, r.nom), el('span', {}, k ? `${k * C.TOUR} points` : 'Départ'))).reverse()));
    }
    /** Va chercher le classement mondial, y met sa ligne, et raccroche des que la page est quittee. */
    function rejoindre(page) {
      ouverture = Date.now(); if (!courrier) { courrier = MESSAGER.ouvrir(); MONDIAL.suivre(courrier, (l) => { monde = l; rafraichir(page()); }); MONDIAL.annoncer(courrier, C.lire(jeu.partie())); }
      clearInterval(veille); veille = setInterval(() => { const ici = page(); if (ici && ici.isConnected) { rafraichir(ici); return; } clearInterval(veille); courrier.fermer(); courrier = null; }, 1000);
    }
    function rafraichir(page) { const avant = page && page.querySelector('.pal-liste'); if (!avant) return; const neuve = laListe(jeu.partie()); if (neuve.isEqualNode(avant)) return; const haut = (avant.querySelector('ol') || {}).scrollTop || 0; avant.replaceWith(neuve); const l = neuve.querySelector('ol'); if (l) l.scrollTop = haut; }
    const enLigne = () => Boolean(courrier && courrier.ouverts()), duel = ([g, d]) => `${g} – ${d}`;
    function laListe(p) {
      const l = C.classement(p, monde), place = l.findIndex((x) => x.moi), rang = new Map(l.map((x, k) => [x, k + 1])), vus = place < MONTRES ? l.slice(0, MONTRES) : [...l.slice(0, MONTRES - 1), l[place]], seul = !l.some((x) => !x.moi);
      const mot = enLigne() ? (seul ? 'Personne d\'autre pour l\'instant : un duel classé suffit pour y entrer.' : 'Un duel classé suffit pour y entrer.') : Date.now() - ouverture < SANS_RELAIS ? 'On va chercher le classement…' : 'Hors ligne : voici ceux que tu as déjà croisés.';
      return el('div', { classe: 'pal-liste ardoise' }, el('h3', {}, 'Mondial'),
        l.length ? el('ol', {}, ...vus.map((x) => { const s = C.situer(x.pts), k = rang.get(x); return el('li', { classe: x.moi ? 'moi' : '' }, el('b', { classe: `pal-place p${k}` }, String(k)), embleme(s.cle), el('b', {}, x.nom), el('span', {}, s.titre), el('span', { classe: 'pal-duels', title: x.bilan ? 'Victoires – défaites' : 'Tes victoires, puis les siennes' }, x.bilan ? duel(x.bilan) : x.contre ? `${duel(x.contre)} contre toi` : ''), el('b', { classe: 'pal-pts' }, String(x.pts))); })) : null,
        el('p', { classe: 'pal-mot', role: 'status' }, mot));
    }
    const leClassement = (p) => [monRang(p), laListe(p)];

    function lesStats(p) {
      const c = C.lire(p), total = c.gagnes + c.perdus, l = C.favoris(p).filter((x) => P.membre(p, x.id)).slice(0, FAVORIS), { vignette } = ctx.moteur();
      const grand = (nom, valeur, classe = '') => el('li', { classe }, el('b', {}, String(valeur)), el('span', {}, nom));
      return [el('div', { classe: 'pal-chiffres ardoise' }, el('ul', { classe: 'pal-grands' }, grand(c.gagnes > 1 ? 'victoires' : 'victoire', c.gagnes, 'plus'), grand(c.perdus > 1 ? 'défaites' : 'défaite', c.perdus, 'moins'), grand('de victoires', pour100(c.gagnes, total), 'or')),
        ...chiffres(p).map((g) => el('section', {}, el('h3', {}, g.titre), el('dl', {}, ...g.lignes.flatMap(([nom, v]) => [el('dt', {}, nom), el('dd', {}, String(v))]))))),
      el('div', { classe: 'pal-gens ardoise' }, el('h3', {}, 'Tes combattants'), l.length ? el('ul', {}, ...l.map((x) => el('li', {}, vignette(P.imageDe(p, x.id), 78, 82), el('b', {}, D.PERSOS[x.id].nom), el('span', {}, pluriel(x.duels, 'duel')), el('b', { classe: 'or' }, pour100(x.gagnes, x.duels))))) : el('p', { classe: 'pal-mot' }, 'Ceux que tu engages le plus au Colisée, et combien de fois ils gagnent.')),
      el('div', { classe: 'pal-duels-faits ardoise' }, el('h3', {}, 'Derniers duels'), c.duels.length ? el('ol', {}, ...c.duels.map((d) => el('li', { classe: d.issue }, el('b', {}, ISSUES[d.issue]), el('span', {}, d.nom, d.bot ? el('small', {}, ' ordinateur') : null), el('b', { classe: `pal-pts ${d.pts < 0 ? 'moins' : 'plus'}` }, signe(d.pts))))) : el('p', { classe: 'pal-mot' }, 'Aucun duel pour l\'instant.'))];
    }

    function ouvrir(cle) {
      const p = jeu.partie(), change = (o) => { SONS.jouer('pas'); ouvrir(o); };
      const onglets = el('nav', { classe: 'pal-onglets', 'aria-label': 'Palmarès' }, ...ONGLETS.map((o) => el('button', { classe: 'registre', 'data-ico': o.ico, 'data-registre': o.cle, 'aria-pressed': String(o.cle === cle), clic: () => change(o.cle) }, o.nom)));
      const page = el('section', { classe: `page palmares ${cle}`, 'aria-label': ONGLETS.find((o) => o.cle === cle).nom }, el('header', { classe: 'ent-tete' }, el('button', { classe: 'petit', 'data-ent': 'retour', clic: () => retour() }, 'Retour'), onglets), ...(cle === 'stats' ? lesStats(p) : leClassement(p)));
      ctx.afficher(jeu.barre(), page); affichee = page; if (cle === 'classement') rejoindre(() => affichee); page.querySelector('.pal-onglets [aria-pressed="true"]').focus({ preventScroll: true });
    }

    return { boutons, ouvrir };
  }

  return { ONGLETS, chiffres, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof MESSAGER !== 'undefined' ? MESSAGER : require('./messager.js'), typeof MONDIAL !== 'undefined' ? MONDIAL : require('./mondial.js'), typeof SONS !== 'undefined' ? SONS : null);
if (typeof module !== 'undefined') module.exports = PALMARES;
