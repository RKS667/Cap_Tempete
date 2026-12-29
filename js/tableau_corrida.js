// L'ecran du tournoi du Colisee : le vestiaire, puis le tableau des trente-deux equipes, qui se resserre jusqu'a la finale au milieu. Il s'anime apres chaque victoire. Regles : corrida.js. Lieu : arene_corrida.js. Style : corrida.css.
var TABLEAU_CORRIDA = (function (D, P, CORRIDA, ARENE_CORRIDA, DANGER, CARTOUCHE, BILAN, TIRAGE, FRUITIER, EVOLUTIONS, SONS, AIRS) {
  'use strict';

  const GRAINE = 5, SVG = 'http://www.w3.org/2000/svg', L = 1184, H = 424, MOITIE = CORRIDA.CASES / 2, COLS = [20, 116, 214, 318, 432], TAILLES = [25, 31, 38, 48, 62], SACRE = 104; // COLS : ou tombe chaque tour, depuis le bord
  const REGLES = [['equipage', 'Six combats à la suite, avec la même équipe. Elle est soignée entre deux.'], ['fleche', 'Le bloc d\'abord, puis les seizièmes, jusqu\'à la finale. C\'est de plus en plus dur.'], ['alerte', 'Une défaite, et tu es éliminé. L\'expérience et les berrys gagnés restent.']];
  const MOTS = ['Gatz, le présentateur, relit ton nom deux fois, puis le crie quand même.', 'Le bloc est vide. Il ne reste que toi. Gatz hurle ton nom, et cette fois il le prononce bien.', 'Un nom de moins au tableau. Le public commence à connaître le tien.', 'Il ne reste que huit équipes. Les parieurs refont leurs comptes.', 'Le dernier carré. Même les poissons se sont tus.', 'La finale. Gatz a perdu sa voix. Tout le stade parle à sa place.'];
  /** Ou tombe la case i du tour r : le milieu de sa tete. */
  function place(r, i) { if (r === COLS.length) return [L / 2, H / 2]; const par = MOITIE >> r, droite = i >= par, k = droite ? i - par : i; return [droite ? L - COLS[r] : COLS[r], (k + 0.5) * H / par]; }
  /** Le trait d'une case vers celle du tour suivant. */
  function trait(r, i) { const [x, y] = place(r, i), [u, v] = place(r + 1, i >> 1), m = r + 1 === COLS.length ? u : (x + u) / 2; return `M${x} ${y}H${m}V${v}H${u}`; }

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, noter, prix, equipage, sortir, fruit(cle), quitter }. */
  function creer(ctx, jeu) {
    const { el } = ctx, b = (nom, clic, classe = '', plus = {}) => el('button', { classe, clic, ...plus }, nom), vignette = (...a) => ctx.moteur().vignette(...a), calme = () => document.documentElement.dataset.animations === 'calmes';
    let avant = null; // la partie en entrant, pour montrer les niveaux gagnes

    // --- le tableau --------------------------------------------------------------------------------------------
    const visage = (c, i) => { if (i === c.place) { const p = jeu.partie(); return P.imageDe(p, c.equipe[0]); } const chef = c.gens.slice(1).map((g) => g[0]).find((m) => m.id === c.tableau[i]); return EVOLUTIONS.image(chef || { id: c.tableau[i] }); };
    /** c : le cours, meme fini. neuf : le dernier tour vient de se jouer, il s'anime. */
    function tableau(c, neuf) {
      const tours = CORRIDA.tours(c), fini = c.fait === CORRIDA.TOTAL, atteint = Math.max(0, c.fait - 1), dessin = document.createElementNS(SVG, 'svg'), tetes = []; dessin.setAttribute('viewBox', `0 0 ${L} ${H}`); dessin.setAttribute('aria-hidden', 'true');
      const ligne = (d, classe) => { const t = document.createElementNS(SVG, 'path'); t.setAttribute('d', d); t.setAttribute('class', classe); t.setAttribute('pathLength', '1'); dessin.append(t); }, dores = [];
      tours.slice(0, 5).forEach((cases, r) => cases.forEach((i, k) => { const passe = i !== null && tours[r + 1][k >> 1] === i, nous = passe && i === c.place; if (nous) dores.push([r, k]); else ligne(trait(r, k), passe ? 'passe' : 'fil'); }));
      dores.forEach(([r, k]) => ligne(trait(r, k), `nous${neuf && r === atteint - 1 ? ' neuf' : ''}`));
      tours.forEach((cases, r) => cases.forEach((i, k) => {
        const [x, y] = place(r, k), t = r === COLS.length ? SACRE : TAILLES[r], ou = `left:${x}px;top:${y}px;width:${t}px;height:${t}px;--rang:${k % (MOITIE >> r || 1)}`;
        if (i === null) { if (r < COLS.length) tetes.push(el('i', { classe: 'corr-case vide', style: ou })); return; }
        const nous = i === c.place, battu = r < COLS.length && tours[r + 1][k >> 1] !== null && tours[r + 1][k >> 1] !== i, face = !nous && !battu && !fini && r === atteint && c.fait > 0 && (k ^ 1) === (c.place >> r), id = nous ? c.equipe[0] : c.tableau[i];
        tetes.push(el('span', { classe: `corr-case rang${D.PERSOS[id].rang}${nous ? ' moi' : ''}${battu ? ' battu' : ''}${face ? ' face' : ''}${neuf && r === atteint ? ' neuf' : ''}${nous && !c.fait ? ' attente' : ''}`, style: ou, title: nous ? 'Ton équipe' : D.PERSOS[id].nom }, vignette(visage(c, i), t, t, 'tete')));
      }));
      const noms = CORRIDA.TOURS.slice(1), entetes = noms.flatMap((t, r) => (r === 4 ? [[COLS[4], 4], [L - COLS[4], 4]] : [[COLS[r], r], [L - COLS[r], r]]).map(([x, k]) => el('span', { classe: `corr-tour${c.fait === k + 1 ? ' ici' : ''}`, style: `left:${x}px` }, noms[k].court)));
      return el('div', { classe: `corr-tableau${fini ? ' gagne' : ''}`, role: 'img', 'aria-label': fini ? 'Le tableau : ton équipe a gagné la finale' : `Le tableau des trente-deux équipes. ${c.fait ? `Tu es en ${CORRIDA.TOURS[c.fait].nom.toLowerCase()}` : 'Tu n\'y es pas encore'}` }, dessin, ...entetes, ...(fini ? [] : [el('span', { classe: 'corr-lot', style: `left:${L / 2}px;top:${H / 2}px` }, lotDessine())]), ...tetes);
    }
    /** Le lot, au milieu : le fruit dans son coffre de verre, le coffre, ou la bourse. */
    function lotDessine() { const l = CORRIDA.lot(jeu.partie()); return el('i', { classe: `corr-prix ${l.genre}` }); }
    const direLot = () => { const l = CORRIDA.lot(jeu.partie()); return l.genre === 'fruit' ? (l.cle === 'mera' ? 'le fruit d\'Ace' : 'un fruit du démon') : l.genre === 'coffre' ? `un coffre (${l.n} sur ${CORRIDA.COFFRES_MAX})` : 'une grosse bourse'; };
    function fond(images, k) { return ctx.fondDecor('ruines', GRAINE, images, 'palier', ARENE_CORRIDA.lieu(k)); }
    const musique = () => SONS.musique(AIRS.pourLieu({ ile: CORRIDA.ILE, zone: 'corrida', biome: 'ruines' })), viser = () => { const q = ctx.scene.querySelector('.corrida .principal:not(:disabled)'); if (q) q.focus({ preventScroll: true }); };

    // --- le vestiaire --------------------------------------------------------------------------------------------
    function vestiaire(avis = '') {
      const p = jeu.partie(), { reussies, coffres, record } = CORRIDA.lire(p), prix = (classe, titre, mots, fait) => el('li', { classe: fait ? 'pris' : '' }, el('i', { classe: `corr-prix ${classe}` }), el('span', {}, el('b', {}, titre), el('small', {}, fait ? 'Gagné' : mots))), l = CORRIDA.lot(p), pour = (n) => `${Math.round(n * 100)} %`; avant = null;
      ctx.afficher(fond(p.equipe.map((id) => P.imageDe(p, id)), 0), el('section', { classe: 'corrida vestiaire' }, el('aside', { classe: 'panneau-ile serre' }, el('div', { classe: 'lieu-page' }, el('header', { classe: 'lieu-tete' }, el('p', { classe: 'sorte' }, 'Le vestiaire'), el('h2', {}, 'Le tournoi du Colisée')), avis ? el('p', { classe: 'attention' }, avis) : null,
        el('ul', { classe: 'descente-regles' }, ...REGLES.map(([ico, t]) => el('li', { 'data-ico': ico }, t))),
        el('ul', { classe: 'corr-lots' }, prix('fruit', l.genre === 'fruit' && l.cle !== 'mera' ? 'Un fruit du démon' : 'Le fruit d\'Ace', 'À la première victoire', reussies > 0), prix('coffre', `Un coffre, ${CORRIDA.COFFRES_MAX} fois`, `Élite ${pour(CORRIDA.CHANCES.elite)}, Légende ${pour(CORRIDA.CHANCES.legende)}, Souverain ${pour(CORRIDA.CHANCES.souverain)}`, coffres >= CORRIDA.COFFRES_MAX), prix('ecus', 'Des berrys', 'À chaque tour gagné')),
        record && !reussies ? el('p', { classe: 'descente-record' }, el('b', {}, 'Ton meilleur tournoi : '), record < CORRIDA.TOTAL ? `${CORRIDA.TOURS[record].nom.toLowerCase()}.` : 'gagné.') : reussies ? el('p', { classe: 'descente-record' }, el('b', {}, 'Tournois gagnés : '), `${reussies}.`) : null),
      el('div', { classe: 'rangee' }, b('S\'inscrire', inscrire, 'principal', { disabled: !CORRIDA.ouvert(p) }), b('Équipe', jeu.equipage), b('Partir', jeu.sortir)))));
      viser(); musique();
    }
    function inscrire() { const p = jeu.partie(), q = CORRIDA.entrer(p); if (q === p) { SONS.jouer('refus'); return; } avant = p; jeu.avancer(q, true); SONS.jouer('cloche'); affiche(); }

    // --- entre deux combats ------------------------------------------------------------------------------------------
    /** gagne : ce que le combat d'avant a rapporte, s'il vient de finir. */
    function affiche({ gagne = null, avis = '' } = {}) {
      const p = jeu.partie(), { cours: c } = CORRIDA.lire(p), k = c.fait, t = CORRIDA.TOURS[k], eux = CORRIDA.ennemis(p), danger = DANGER.mesurer({ ...p, equipe: c.equipe }, eux); if (!avant) avant = p; let sur = false;
      const partir = b('Abandonner', () => { if (!sur) { sur = true; partir.textContent = 'Vraiment ?'; return; } jeu.avancer(CORRIDA.perdre(jeu.partie()), true); vestiaire('Tu as quitté le tournoi. Gatz fait semblant de ne pas avoir vu.'); }, 'petit');
      const carte = el('div', { classe: 'corr-carte ardoise' }, el('div', { classe: 'corr-eux' }, ...eux.map((m) => el('span', { classe: `rang${D.PERSOS[m.id].rang}`, title: D.PERSOS[m.id].nom }, vignette(EVOLUTIONS.image(m), 58, 58, 'tete')))), el('div', { classe: 'corr-qui' }, el('small', {}, `Combat ${k + 1} sur ${CORRIDA.TOTAL}, niveau ${c.niveau}`), el('h3', {}, k ? `${t.nom} : l'équipe de ${D.PERSOS[eux[0].id].nom}` : `${t.nom} : sept adversaires, en deux vagues`), DANGER.jauge(el, danger)), el('div', { classe: 'rangee' }, b('Entrer dans l\'arène', combattre, 'principal'), b('Plus tard', jeu.sortir), partir));
      ctx.afficher(el('section', { classe: 'corrida arbre' }, el('header', {}, el('h2', {}, t.nom), el('p', { role: 'status' }, avis || MOTS[k], ' ', gagne ? el('b', { classe: 'corr-gain' }, jeu.prix.ecus(gagne)) : null, el('span', { classe: 'corr-enjeu' }, `En jeu : ${direLot()}.`))), tableau(c, Boolean(gagne) && !calme()), carte)); viser(); musique(); if (gagne) SONS.jouer('affiche');
    }
    async function combattre() {
      const p = CORRIDA.engager(jeu.partie()), { cours: c } = CORRIDA.lire(p), k = c.fait, t = CORRIDA.TOURS[k], chef = D.PERSOS[c.gens[k][0].id].nom; jeu.avancer(p, true);
      const r = await jeu.livrer({ id: null, biome: 'ruines' }, CORRIDA.combat(p), { titre: k ? `${t.nom} : ${chef}` : 'Le bloc : tous contre tous', note: 'Une défaite, et c\'est fini.', air: 'gardien', lieu: ARENE_CORRIDA.lieu(k), fiche: { genre: 'corrida', lieu: `tour${k + 1}` }, chef: k > 0 });
      if (r.issue !== 'victoire') { const q = CORRIDA.perdre(p); avant = null; jeu.avancer(r.issue === 'defaite' ? jeu.lecon(q, c.niveau) : q); ctx.ecranDefaite(() => vestiaire(), jeu.sortir, k ? `Éliminé : ${t.nom.toLowerCase()}, contre l'équipe de ${chef}. Gatz annonce déjà le combat suivant.` : 'Le bloc a eu raison de vous. On vous repêche avec une gaffe, avant les poissons.'); return; }
      const g = CORRIDA.gagner(p, r); jeu.avancer(g.p, true); jeu.noter.contrats(g.payes); if (g.fini) { sacre(g, { ...c, fait: CORRIDA.TOTAL }); return; }
      jeu.noter.niveaux(g.montees); jeu.noter.maitrises(g.maitrises); SONS.jouer('parfait'); affiche({ gagne: g.ecus });
    }

    // --- le vainqueur ------------------------------------------------------------------------------------------------
    /** Le tableau, une derniere fois : la finale est gagnee, et l'on est au milieu. */
    function sacre(g, c) {
      SONS.musique('victoire'); SONS.jouer('victoire');
      ctx.afficher(el('section', { classe: 'corrida arbre' }, el('header', {}, el('h2', {}, 'Vainqueur du Colisée !'), el('p', { role: 'status' }, 'Trente et une équipes sont tombées. Tout le stade est debout, et il crie ton nom.')), tableau(c, !calme()), el('div', { classe: 'corr-carte ardoise fin' }, b(g.lot.genre === 'ecus' ? 'Prendre la bourse' : g.lot.genre === 'fruit' ? 'Ouvrir le coffre de verre' : 'Recevoir le coffre', () => remise(g), 'principal')))); viser();
    }
    function remise(g) {
      const p = jeu.partie(), depuis = avant && avant.equipe.every((id) => P.possede(p, id)) ? { ...avant, equipe: p.equipe } : p; avant = null; const { genre } = g.lot;
      const suite = () => { if (genre === 'fruit') { jeu.fruit(g.lot.cle).then(() => vestiaire()); return; } if (genre === 'ecus') { vestiaire(); return; } TIRAGE.montrer([g.tirage], { el, vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, jouer: SONS.jouer, calme: calme(), encore: null, fermer: () => vestiaire(), entete: `Le coffre du Colisée, ${g.lot.n} sur ${CORRIDA.COFFRES_MAX}` }); };
      BILAN.montrer(ctx, { biome: 'ruines', lieu: ARENE_CORRIDA.lieu(CORRIDA.TOTAL - 1), titre: 'Le Colisée est à toi !', mots: genre === 'fruit' ? 'Le poisson s\'approche du bord et baisse la tête. Sur son dos, dans le verre, le fruit brûle toujours.' : 'Gatz te remet le lot à deux mains. Il ne veut plus le lâcher.', avant: depuis, apres: p, recrues: [], gagner: () => SONS.jouer('parfait'), blocs: genre === 'ecus' ? [] : [el('p', { classe: 'defi-gagne' }, el('b', {}, 'Ton lot : '), genre === 'fruit' ? 'un fruit du démon.' : 'un coffre. Quelqu\'un attend dedans.')],
        gains: [{ classe: 'ecus', valeur: g.ecus, ecrire: (n) => `+${n} berrys` }], boutons: [b(genre === 'fruit' ? 'Voir le fruit' : genre === 'coffre' ? 'Ouvrir le coffre' : 'Revenir au vestiaire', suite, 'principal')] });
    }

    /** Ouvre le tournoi : le tableau s'il est commence, ou le vestiaire. */
    function ouvrir() {
      const { p, issue } = CORRIDA.reprendre(jeu.partie()); if (p !== jeu.partie()) jeu.avancer(p, true);
      if (CORRIDA.lire(p).cours) { affiche({ avis: issue === 'reprise' ? 'Le combat s\'était coupé. Tu peux le refaire, une seule fois.' : '' }); return; } vestiaire(issue === 'perdue' ? 'Le combat s\'est coupé deux fois : tu es éliminé.' : '');
    }
    return { ouvrir };
  }
  return { creer, place, trait };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof CORRIDA !== 'undefined' ? CORRIDA : require('./corrida.js'), typeof ARENE_CORRIDA !== 'undefined' ? ARENE_CORRIDA : require('./arene_corrida.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof CARTOUCHE !== 'undefined' ? CARTOUCHE : null, typeof BILAN !== 'undefined' ? BILAN : require('./bilan.js'), typeof TIRAGE !== 'undefined' ? TIRAGE : require('./tirage.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AIRS !== 'undefined' ? AIRS : require('./airs.js'));
if (typeof module !== 'undefined') module.exports = TABLEAU_CORRIDA;
