// Les recompenses du classe, bien en vue : le coffre de la saison a cote de l'equipe, la page des sept coffres, et le moment ou l'on ouvre le sien.
// Ce qu'il y a dedans : coffres.js. Quand il s'ouvre : saison.js. Qui y a droit : classe.js.
var TRESORERIE = (function (D, C, COFFRES, SAISON, NAVIRE, FRUITIER, TAVERNE, EMOTES, FETES, AFFICHE, SONS) {
  'use strict';

  const GENRES = { couleur: 'couleur', embleme: 'emblème', sillage: 'sillage' }, MOUVEMENT = { secousse: 900, lever: 260, affiche: 700, montre: 650 }; // en ms
  const pour100 = (x) => (Math.abs(x - 1 / 3) < 1e-9 ? '1 chance sur 3' : `${Math.round(100 * x)}\u00a0%`), nombre = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  const embleme = (el, cle, classe = '') => el('i', { classe: `rang-emb ${classe}`, 'data-rang': cle, 'aria-hidden': 'true' });
  const coffre = (el, rang, classe = '', ouvert = false) => el('i', { classe: `coffre ${classe}`, 'data-rang': C.RANGS[rang].cle, 'aria-hidden': 'true', style: `background-image:url(assets/interface/coffre_${C.RANGS[rang].cle}${ouvert ? '_ouvert' : ''}.png)` });
  /** Une somme, avec sa petite image. x : { ecus, planches, pieces, offertes }. */
  const SOMMES = [['ecus', 'ecus', 'berrys'], ['planches', 'planches', 'planches'], ['pieces', 'gemmes', 'pièces d\'évolution'], ['offertes', 'tournees', 'tournées offertes']];
  const butin = (el, x) => SOMMES.filter(([cle]) => x[cle]).map(([cle, classe, nom]) => el('span', { classe, title: nom }, nombre(x[cle])));
  /** Les chances du gros lot, une ligne chacune, puis ce qu'on a sinon. */
  function chances(el, rang) { const c = COFFRES.LISTE[rang]; return el('ul', { classe: 'tre-chances' }, ...COFFRES.chances(rang).map((x) => el('li', { 'data-lot': x.cle }, el('b', {}, pour100(x.part)), el('span', {}, x.nom))), el('li', { classe: 'sinon' }, el('b', {}, 'sinon'), el('span', {}, ...butin(el, { ecus: c.ecus }), ' ou ', ...butin(el, { pieces: c.pieces })))); }
  /** Ce que ce rang donne a porter : [[quoi, nom]]. */
  function parures(rang) { return COFFRES.livrees(rang).map(([genre, cle]) => ({ genre, cle, nom: NAVIRE.LIVREES[genre][cle].nom, mot: GENRES[genre] })); }
  /** Une petite image de chaque parure du navire. */
  function parure(el, { genre, cle, nom, mot }) {
    const o = NAVIRE.LIVREES[genre][cle], n = el('i', { classe: `tre-parure${genre === 'sillage' ? ' trace' : ''}`, title: `${nom} (${mot} du navire)`, role: 'img', 'aria-label': `${nom}, ${mot} du navire` });
    if (genre === 'couleur') n.style.background = o.teinte; else if (genre === 'sillage') n.style.background = `linear-gradient(90deg, ${o.tons.join(', ')})`; else { const t = el('canvas', { width: '9', height: '9' }), c = t.getContext('2d'); c.fillStyle = '#ffd95e'; NAVIRE.EMBLEMES[cle].split(' ').forEach((l, y) => [...l].forEach((v, x) => { if (v === '1') c.fillRect(x, y, 1, 1); })); n.append(t); } return n;
  }

  // --- a cote de l'equipe, sur la page Classe -------------------------------------------------------------
  const jauge = (el, { dans, sur }) => el('div', { classe: 'col-jauge', role: 'img', 'aria-label': sur ? `${dans} points sur ${sur}` : `${dans} points au sommet` }, el('i', { style: `width:${sur ? Math.round(100 * dans / sur) : 100}%` }), el('span', {}, sur ? `${dans} / ${sur}` : `${dans} points`));
  /** vu : le rang du coffre montre, ou null pour le sien. voir(rang), ouvrir(), tout() : les gestes. */
  function panneau(el, p, { vu = null, voir, ouvrir, tout }) {
    const c = C.lire(p), s = C.situer(c.pts), pret = c.coffres[0], rang = pret && vu === null ? pret.rang : vu === null ? s.rang : vu, r = C.RANGS[rang], faits = c.saison ? c.saison.duels : 0, manque = SAISON.DUELS - faits, x = COFFRES.LISTE[rang], atteint = C.situer(c.haut).rang, prix = C.PRIX[atteint + 1];
    const droit = pret ? null : el('div', { classe: `tre-droit${manque > 0 ? '' : ' acquis'}`, role: 'img', 'aria-label': `${faits} duels cette saison, il en faut ${SAISON.DUELS}` }, ...Array.from({ length: SAISON.DUELS }, (_, k) => el('i', { classe: k < faits ? 'fait' : '' })), el('span', {}, manque > 0 ? `Encore ${manque} duel${manque > 1 ? 's' : ''} pour y avoir droit` : 'Ton coffre est gagné : monte encore !'));
    return el('div', { classe: 'tresorerie ardoise', 'data-rang': r.cle }, el('div', { classe: 'tre-tete' }, el('h2', {}, pret ? 'Saison finie !' : `Saison ${SAISON.numero()}`), el('span', {}, pret ? '' : `encore ${SAISON.reste()}`)),
      el('div', { classe: 'tre-moi' }, embleme(el, s.cle), el('div', {}, el('b', {}, s.titre), jauge(el, s))),
      el(pret && vu === null ? 'button' : 'div', { classe: `tre-scene${pret && vu === null ? ' nu pret' : ''}`, ...(pret && vu === null ? { clic: ouvrir, 'data-ent': 'coffre', 'aria-label': 'Ouvrir ton coffre' } : {}) }, el('i', { classe: 'tre-rayons', 'aria-hidden': 'true' }), coffre(el, rang, 'grand'), pret && vu === null ? el('strong', {}, 'Ouvre ton coffre !') : null),
      el('h3', {}, `Coffre ${r.nom}`, vu !== null && vu !== s.rang ? el('small', {}, vu > s.rang ? ` dans ${vu * C.TOUR - c.pts} points` : ' déjà dépassé') : null), chances(el, rang),
      el('p', { classe: 'tre-toujours' }, el('span', {}, 'Et toujours'), ...butin(el, { offertes: x.offertes, planches: x.planches }), ...parures(rang).map((q) => parure(el, q))),
      el('ol', { classe: 'tre-echelle', 'aria-label': 'Les sept coffres' }, ...C.RANGS.map((q, k) => el('li', {}, el('button', { classe: `nu${k === rang ? ' vu' : ''}${k === s.rang ? ' ici' : ''}`, title: `Coffre ${q.nom}`, 'aria-label': `Coffre ${q.nom}`, 'aria-pressed': String(k === rang), 'data-coffre': q.cle, clic: () => voir(k === s.rang ? null : k) }, coffre(el, k), embleme(el, q.cle))))), droit,
      prix ? el('p', { classe: 'tre-premiere' }, el('span', {}, `Au rang ${C.RANGS[atteint + 1].nom}, tout de suite :`), ...butin(el, prix)) : null, el('button', { classe: 'lien', 'data-ent': 'recompenses', clic: tout }, 'Toutes les récompenses'));
  }

  // --- la page des recompenses -----------------------------------------------------------------------------
  function page(ctx, p) {
    const { el } = ctx, c = C.lire(p), s = C.situer(c.pts), atteint = C.situer(c.haut).rang, noms = (l) => l.map((x) => x.nom).join(', ');
    const colonne = (r, k) => {
      const x = COFFRES.LISTE[k], emotes = EMOTES.LISTE.filter((e) => e.rang === k && k), fetes = FETES.LISTE.filter((f) => f.rang === k && k), l = parures(k);
      return el('li', { classe: `tre-colonne${k === s.rang ? ' ici' : ''}${k <= atteint ? ' eu' : ''}`, 'data-rang': r.cle }, el('header', {}, el('b', {}, r.nom), el('span', {}, k ? `${k * C.TOUR} points` : 'Départ')), el('div', { classe: 'tre-pile' }, coffre(el, k), embleme(el, r.cle)), chances(el, k),
        el('p', { classe: 'tre-toujours' }, ...butin(el, { offertes: x.offertes, planches: x.planches })), l.length ? el('p', { classe: 'tre-parures', 'aria-label': noms(l) }, ...l.map((q) => parure(el, q))) : el('p', { classe: 'tre-parures' }),
        el('footer', {}, C.PRIX[k] ? el('p', { classe: 'tre-prix' }, ...butin(el, C.PRIX[k])) : null, emotes.length ? el('p', {}, ...emotes.map((e) => EMOTES.image((t, cl) => el(t, { classe: cl }), e.cle, 'petite')), el('span', {}, fetes[0].nom)) : el('p', {}, el('span', {}, '8 émotes, confettis'))));
    };
    const passees = c.souvenirs.length ? el('p', { classe: 'tre-souvenirs' }, el('b', {}, 'Tes saisons'), ...c.souvenirs.slice(-5).map((q) => el('span', { title: `Saison ${q.n} : ${C.RANGS[q.rang].nom}` }, embleme(el, C.RANGS[q.rang].cle), String(q.n)))) : null;
    return [el('div', { classe: 'tre-legende ardoise' }, el('p', {}, el('b', {}, `Saison ${SAISON.numero()}, encore ${SAISON.reste()}. `), `Elle dure ${SAISON.DUREE} jours. À la fin, le coffre de ton rang s'ouvre si tu as joué ${SAISON.DUELS} duels, et tout le monde redescend d'un rang.`), el('p', {}, el('b', {}, 'En bas de chaque colonne : '), 'ce que tu gagnes tout de suite, la première fois que tu atteins ce rang.'), passees),
      el('ol', { classe: 'tre-colonnes' }, ...C.RANGS.map(colonne))];
  }

  // --- l'ouverture ---------------------------------------------------------------------------------------------
  const attendre = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const direLot = (l) => ({ ecus: ['Une montagne de berrys', `${nombre(l.n || 0)} berrys de plus dans la caisse.`], pieces: ['Un sac de pièces d\'évolution', `${nombre(l.n || 0)} pièces : de quoi faire évoluer ton équipage.`] }[l.genre]);
  /** Montre le coffre ferme, l'ouvre au clic, et rend la partie quand le joueur a tout vu. jeu : { partie(), avancer }. suite() : ou aller ensuite. */
  function deballer(ctx, jeu, suite) {
    const { el } = ctx, attend = C.lire(jeu.partie()).coffres[0]; if (!attend) { suite(); return; } const r = C.RANGS[attend.rang], calme = document.documentElement.dataset.animations === 'calmes'; let pris = false;
    const scene = el('button', { classe: 'nu deb-coffre', 'aria-label': `Ouvrir le coffre ${r.nom}`, clic: ouvrir }, coffre(el, attend.rang, 'geant')), dit = el('div', { classe: 'deb-mots' }, el('h2', {}, `Coffre ${r.nom}`), el('p', {}, `Tu as fini la saison ${attend.n} au rang ${r.nom}.`), el('button', { classe: 'principal', clic: ouvrir }, 'Ouvrir')), lot = el('div', { classe: 'deb-lot', role: 'status' }), page = el('section', { classe: 'page deballage', 'data-rang': r.cle, 'aria-label': 'Ton coffre de saison' }, el('i', { classe: 'tre-rayons', 'aria-hidden': 'true' }), embleme(el, r.cle, 'grand'), lot, scene, dit);
    ctx.afficher(page); SONS.jouer('cloche'); dit.querySelector('.principal').focus({ preventScroll: true });
    async function ouvrir() {
      if (pris) return; pris = true; const o = C.ouvrirCoffre(jeu.partie()); if (!o) { suite(); return; } jeu.avancer(o.p, true); // garde avant l'animation : fermer la page n'y perd rien
      const grand = o.lot.genre === 'perso' || o.lot.genre === 'fruit'; dit.replaceChildren(); page.classList.add('secoue'); SONS.jouer('pas'); if (!calme) await attendre(MOUVEMENT.secousse); if (!page.isConnected) return;
      page.classList.remove('secoue'); page.classList.add('ouvert'); scene.disabled = true; scene.replaceChildren(coffre(el, attend.rang, 'geant', true)); SONS.jouer(grand ? 'cran_legende' : 'parfait'); FETES.jouer(page, grand ? 'tresor' : 'berrys', 5200); if (!calme) await attendre(MOUVEMENT.lever); if (!page.isConnected) return;
      const mots = await montrerLot(o.lot); if (!page.isConnected) return; const l = o.livrees.map(([genre, cle]) => ({ genre, cle, nom: NAVIRE.LIVREES[genre][cle].nom, mot: GENRES[genre] }));
      dit.replaceChildren(el('h2', {}, mots[0]), el('p', {}, mots[1]), el('p', { classe: 'deb-plus' }, el('span', {}, 'Et aussi'), ...butin(el, o.plus), ...l.map((q) => parure(el, q)), l.length ? el('small', {}, 'pour ton navire, au Chantier') : null), el('button', { classe: 'principal', clic: () => (C.lire(jeu.partie()).coffres.length ? deballer(ctx, jeu, suite) : suite()) }, C.lire(jeu.partie()).coffres.length ? 'Le coffre suivant' : 'Continuer')); dit.querySelector('.principal').focus({ preventScroll: true });
    }
    /** Le gros lot sort du coffre. Rend son titre et sa phrase. */
    async function montrerLot(x) {
      if (x.genre === 'perso') {
        const nom = D.PERSOS[x.id].nom, a = AFFICHE.creer({ id: x.id, rarete: x.rarete, chance: COFFRES.LISTE[attend.rang][x.rarete], neuf: x.neuf }, 0, { el, vignette: ctx.moteur().vignette, grand: true, mot: x.neuf ? 'Rejoint ton équipage' : x.eveil ? `Éveil ${x.eveil}` : 'Déjà à bord', clic: () => {} });
        lot.append(a); a.classList.add('la'); if (!calme) await attendre(MOUVEMENT.affiche); a.classList.add('montre'); SONS.jouer('recrue'); if (!calme) await attendre(MOUVEMENT.montre);
        return [`${nom} !`, x.neuf ? `${TAVERNE.RARETES[x.rarete].nom}. Il y a une nouvelle affiche à ton bord, niveau ${x.niveau}.` : x.eveil ? `Déjà à bord : son éveil passe au rang ${x.eveil}.` : `Déjà au plus haut éveil : ${nombre(x.pieces || 0)} pièces d'évolution à la place.`];
      }
      if (x.genre === 'fruit') { const f = FRUITIER.lire(x.cle); lot.append(el('i', { classe: 'deb-fruit', style: `background-image:url(assets/interface/ico_fruit_${x.cle}.png)`, 'aria-hidden': 'true' })); if (!calme) await attendre(MOUVEMENT.montre); return [`${f.nom} !`, `${f.texte} Il n'y en a qu'un. Donne-le à quelqu'un dans l'onglet Équipage.`]; }
      lot.append(el('i', { classe: `deb-tas ${x.genre}`, 'aria-hidden': 'true' }), el('b', { classe: 'deb-somme' }, `+${nombre(x.n)}`)); if (!calme) await attendre(MOUVEMENT.montre); return direLot(x);
    }
  }

  return { pour100, nombre, butin, coffre, jauge, parures, panneau, page, direLot, deballer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof COFFRES !== 'undefined' ? COFFRES : require('./coffres.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof EMOTES !== 'undefined' ? EMOTES : require('./emotes.js'), typeof FETES !== 'undefined' ? FETES : require('./fetes.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'), typeof SONS !== 'undefined' ? SONS : null);
if (typeof module !== 'undefined') module.exports = TRESORERIE;
