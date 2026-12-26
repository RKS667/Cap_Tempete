// Au large : ton navire qui vogue sur la carte, les voiles a aborder et ce qu'on y gagne. Regles : abordage.js. Routes : cap.js.
var LARGE = (function (D, P, N, A, O, H, CAP, BATEAUX, FLOTTE, CARTOUCHE, DANGER) {
  'use strict';

  const direReste = (n) => (n > 1 ? `Encore ${n} navires à prendre, puis la mer se videra dix minutes.` : 'Le dernier navire avant dix minutes de mer vide.');
  const COURT = { marchand: 'Marchand', chasseur: 'Chasseur', poudriere: 'Poudrière' };

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, feter, carte, troupe, ecus, planches, pieces, noter }. */
  function creer(ctx, jeu) {
    const { el } = ctx; let vogue = null, merDuNavire = 0, choisie = null, dessin = null;
    const livree = N.couleurs;

    // --- ton navire ------------------------------------------------------------------
    /** Ou le navire attend quand on ouvre une mer : devant la derniere ile gagnee, sinon devant la premiere ouverte. */
    function port(p, iles) { const prise = [...p.gagnees].reverse().find((id) => iles.some((i) => i.id === id)); return iles.find((i) => i.id === prise) || iles.find((i) => p.ouvertes.includes(i.id)) || iles[0]; }
    /** Ce que la carte doit montrer en mer. but : l'ile ou la voile choisie ; le navire met le cap dessus. */
    function flotte(mer, iles, voiles, but) {
      const p = jeu.partie(), ms = performance.now(), terres = [...iles, ...CAP.recifs(D.MERS[mer].murs)]; if (!vogue || merDuNavire !== mer) { vogue = CAP.amarrer(CAP.mouillage(port(p, iles), terres, voiles)); merDuNavire = mer; }
      vogue = CAP.partir(vogue, but.genre ? CAP.bordAbord(but, terres) : CAP.mouillage(but, terres, voiles), terres, ms);
      return { moi: { navire: FLOTTE.choisi(p), livree: livree(p) }, ou: (t) => CAP.ou(vogue, t), voiles: voiles.map(({ x, y, rang, livree: l, amiral }) => ({ x, y, navire: BATEAUX.passant(rang, amiral), livree: l, amiral: Boolean(amiral) })) };
    }
    /** Les navires de la carte classique. Le tien avance image par image, tant qu'il est en route. */
    function dessins(f) {
      const poser = (n, q, sens) => { n.style.transform = `translate(${q.x * CAP.PX - 56}px, ${q.y * CAP.PY - 70}px)`; n.firstChild.style.transform = sens < 0 ? 'scaleX(-1)' : ''; };
      const faire = (o, classe) => el('div', { classe: 'navire-carte ' + classe, 'aria-hidden': 'true' }, el('span', {}, BATEAUX.vignette(o.navire, o.livree, 82)));
      const autres = f.voiles.map((v, k) => { const n = faire(v, 'ennemi'); poser(n, v, k % 2 ? 1 : -1); return n; }), mien = faire(f.moi, 'mien'), moi = { actif: true }; let sens = 1, vu = false;
      if (dessin) dessin.actif = false; dessin = moi;
      const pas = (ms) => { if (!moi.actif) return; if (mien.isConnected) vu = true; else if (vu) return; const q = f.ou(ctx.animees() ? ms : Infinity); if (q.vogue && Math.abs(q.dx) > 0.15) sens = Math.sign(q.dx); poser(mien, q, sens); if (q.vogue) requestAnimationFrame(pas); };
      pas(performance.now()); return [...autres, mien];
    }

    // --- voiles ennemies ---------------------------------------------------------------
    const voiles = (mer) => A.voiles(jeu.partie(), mer);
    const visee = (liste) => liste.find((v) => v.id === choisie) || null;
    const viser = (id) => { choisie = id; };
    /** Dix minutes sans une voile : pourquoi, et combien de temps encore. Le compte tourne tant que la carte est la, et les voiles reviennent toutes seules. null s'il reste des navires. */
    function calme() {
      const duree = (ms) => { const s = Math.ceil(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; }, attente = () => A.accalmie(jeu.partie()).attente; if (!attente()) return null;
      const temps = el('b', {}, duree(attente())), plaque = el('p', { classe: 'accalmie' }, el('strong', {}, 'Mer calme. '), 'Tu as pris quinze navires, et plus personne n\'ose sortir. Retour des voiles dans ', temps, '.'); let vue = false;
      const tour = setInterval(() => {
        if (!plaque.isConnected) { if (vue) clearInterval(tour); return; } vue = true; const ms = attente(); if (ms) { temps.textContent = duree(ms); return; }
        if (document.querySelector('dialog[open]')) return; clearInterval(tour); jeu.carte();
      }, 500);
      return plaque;
    }
    function reperes(liste) {
      return liste.map((v) => el('button', { classe: 'ile voile' + (v.amiral ? ' amiral' : '') + (v.id === choisie ? ' choisie' : ''), 'data-voile': v.id, 'aria-label': `${v.sorte} : ${v.nom}, niveau ${v.niveau}`, clic: () => { choisie = v.id; jeu.carte(); document.querySelector(`[data-voile="${v.id}"]`).focus({ preventScroll: true }); } }, el('span', {}, v.amiral ? v.nom : COURT[v.genre]), el('small', {}, String(v.niveau))));
    }

    /** Ce qu'un amiral laisse derriere lui : un ordre de bord et son embleme. */
    function trophee(v) {
      const o = O.lire(v.ordre); return el('section', { classe: 'trophee' }, el('h3', {}, 'À prendre à son bord'), el('p', {}, el('b', {}, `Ordre « ${o.nom} ». `), o.texte), el('p', {}, el('b', {}, 'Son emblème'), ', à hisser sur tes voiles.'));
    }
    function panneau(v) {
      const p = jeu.partie(), moyen = P.niveauMoyen(p), dur = v.niveau > moyen + 1, capitaine = v.ennemis[0].id;
      return el('aside', { classe: 'panneau-ile serre voile' }, el('div', { classe: 'lieu-page' }, CARTOUCHE.entete(el, v.nom, v.niveau, moyen, v.sorte), el('p', {}, v.texte), jeu.troupe([v.ennemis]), el('p', { classe: 'objectif' }, el('b', {}, 'Objectif\u00a0: '), H.objectif('chef', [capitaine])),
        dur ? el('p', { classe: 'attention' }, `Ton équipe est de niveau ${moyen}. Ce navire est trop fort pour elle.`) : null, DANGER.jauge(el, v.danger), el('div', { classe: 'lieu-butin' }, el('span', {}, 'Butin'), jeu.ecus(v.ecus), jeu.planches(v.planches), jeu.pieces(v.pieces)), v.amiral ? trophee(v) : null,
        v.amiral ? null : el('p', { classe: 'accalmie-avant' }, direReste(A.accalmie(p).reste)), el('p', { classe: 'astuce' }, 'Entre les deux coques, c\'est l\'eau : bouscule-les dedans, surtout ceux qui ont mangé un fruit du démon.')), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => aborder(v) }, 'Aborder')));
    }

    async function aborder(v) {
      const p = jeu.partie(), c = A.combat(p, v), r = await jeu.livrer({ biome: c.biome }, c, { titre: v.nom, note: v.amiral ? 'Navire amiral.' : '', air: v.amiral ? 'gardien' : 'abordage', fiche: { genre: v.amiral ? 'amiral' : 'navire', lieu: v.amiral ? v.id : v.genre } }); if (r.issue === 'abandon') { jeu.carte(); return; }
      if (r.issue === 'defaite') { jeu.avancer(jeu.lecon(p, v.niveau)); ctx.ecranDefaite(() => aborder(v), jeu.carte, 'Vous regagnez votre bord à la nage, avec un peu d\'expérience. Le navire croise toujours dans les parages.', jeu.pistes()); return; }
      const { partie, bilan } = A.vaincre(p, v, r); choisie = null; jeu.avancer(partie, true); if (!v.amiral && !A.accalmie(partie).reste) jeu.noter('La mer se vide', 'Quinze navires pris : plus personne n\'ose sortir du port. Des voiles reviendront dans dix minutes. L\'histoire, elle, n\'attend pas.', 'or'); jeu.feter(v, c.biome, bilan, p);
    }

    /** Une nouvelle partie commence : ni cap, ni voile choisie. */
    const oublier = () => { vogue = null; merDuNavire = 0; choisie = null; };
    return { flotte, dessins, voiles, visee, viser, reperes, calme, panneau, oublier };
  }

  return { creer };
})(DONNEES, PARTIE, NAVIRE, ABORDAGE, ORDRES, HISTOIRE, CAP, BATEAUX, FLOTTE, CARTOUCHE, DANGER);
