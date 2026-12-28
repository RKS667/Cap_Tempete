// Au large : ton navire qui vogue sur la carte, les voiles a aborder et ce qu'on y gagne. Regles : abordage.js. Routes : cap.js.
var LARGE = (function (D, P, N, A, O, H, CAP, BATEAUX, FLOTTE, CARTOUCHE, DANGER) {
  'use strict';

  /** Ce qui suit les quinze navires : la Marine, ou un roi des mers. */
  const direReste = (n, roi) => `${n > 1 ? `Encore ${n} navires à prendre` : 'Le dernier navire'}, puis ${roi ? 'un roi des mers remontera' : 'la Marine enverra quelqu\'un'}.`;
  const COURT = { marchand: 'Marchand', chasseur: 'Chasseur', poudriere: 'Poudrière' };
  // Ce qu'on dit de la chasse, selon qui vient. qui : son nom.
  const CHASSES = {
    marine: { repere: 'La Marine', titre: 'La Marine a compté', texte: (qui) => `Quinze navires pris : elle envoie ${qui}.`, arrive: 'Son vaisseau sera là dans ', la: 'La Marine est là !', suite: (qui) => `${qui} t'attend au large. Les navires ne ressortiront qu'après.`, bouton: 'L\'affronter', defaite: 'Vous regagnez votre bord à la nage. Son vaisseau a souffert, lui aussi : il sera un peu moins fort la prochaine fois.' },
    roi: { repere: 'Roi des mers', titre: 'L\'eau est trop calme', texte: () => 'Quinze épaves ont coulé, et quelque chose d\'énorme les a senties.', arrive: 'Il remontera dans ', la: 'Un roi des mers !', suite: (qui) => `${qui} barre le large. Les navires ne ressortiront qu'après.`, bouton: 'L\'affronter', defaite: 'Vous regagnez votre bord à la nage. La bête est blessée : elle sera un peu moins forte la prochaine fois.' },
  };

  const LASSE = 'Vous regagnez votre bord à la nage. Eux aussi y ont laissé des forces : la prochaine fois, ce sera un peu moins dur.';

  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, lecon, feter, carte, troupe, ecus, planches, pieces, tournees, enAuto, noter, annoncer }. enAuto : ce qu'on dit d'une defaite en Auto. */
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
      return { moi: { navire: FLOTTE.choisi(p), livree: livree(p) }, ou: (t) => CAP.ou(vogue, t), voiles: voiles.map(({ x, y, rang, livree: l, amiral, navire, image, chasse }) => ({ x, y, navire: navire || BATEAUX.passant(rang || 0, amiral), livree: l, amiral: Boolean(amiral || chasse), ...(image ? { bete: image } : {}) })) };
    }
    /** Les navires de la carte classique. Le tien avance image par image, tant qu'il est en route. */
    function dessins(f) {
      const poser = (n, q, sens) => { n.style.transform = `translate(${q.x * CAP.PX - 56}px, ${q.y * CAP.PY - 70}px)`; n.firstChild.style.transform = sens < 0 ? 'scaleX(-1)' : ''; };
      const faire = (o, classe) => el('div', { classe: 'navire-carte ' + classe, 'aria-hidden': 'true' }, el('span', {}, o.bete ? ctx.moteur().vignette(o.bete, 118, 92) : BATEAUX.vignette(o.navire, o.livree, 82)));
      const autres = f.voiles.map((v, k) => { const n = faire(v, 'ennemi'); poser(n, v, k % 2 ? 1 : -1); return n; }), mien = faire(f.moi, 'mien'), moi = { actif: true }; let sens = 1, vu = false;
      if (dessin) dessin.actif = false; dessin = moi;
      const pas = (ms) => { if (!moi.actif) return; if (mien.isConnected) vu = true; else if (vu) return; const q = f.ou(ctx.animees() ? ms : Infinity); if (q.vogue && Math.abs(q.dx) > 0.15) sens = Math.sign(q.dx); poser(mien, q, sens); if (q.vogue) requestAnimationFrame(pas); };
      pas(performance.now()); return [...autres, mien];
    }

    // --- voiles ennemies ---------------------------------------------------------------
    const voiles = (mer) => A.voiles(jeu.partie(), mer);
    const visee = (liste) => liste.find((v) => v.id === choisie) || null;
    const viser = (id) => { choisie = id; };
    /** Dix minutes sans une voile : pourquoi, qui vient, et dans combien de temps. Le compte tourne tant que la carte est la, et il arrive tout seul. null s'il reste des navires. */
    function calme() {
      const duree = (ms) => { const s = Math.ceil(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; }, attente = () => A.accalmie(jeu.partie()).attente; if (!attente()) return null;
      const t = A.CHASSE.proie(jeu.partie()), mots = CHASSES[t.sorte], temps = el('b', {}, duree(attente())), plaque = el('p', { classe: `accalmie ${t.sorte}` }, el('strong', {}, `${mots.titre}. `), `${mots.texte(A.CHASSE.nomDe(t))} ${mots.arrive}`, temps, '. Prépare ton équipe.'); let vue = false;
      const tour = setInterval(() => {
        if (!plaque.isConnected) { if (vue) clearInterval(tour); return; } vue = true; const ms = attente(); if (ms) { temps.textContent = duree(ms); return; }
        if (document.querySelector('dialog[open]')) return; clearInterval(tour); choisie = 'chasse'; jeu.annoncer(t.sorte, mots.la, mots.suite(A.CHASSE.nomDe(t))); jeu.carte();
      }, 500);
      return plaque;
    }
    function reperes(liste) {
      return liste.map((v) => el('button', { classe: 'ile voile' + (v.amiral ? ' amiral' : v.chasse ? ' chasse' : '') + (v.id === choisie ? ' choisie' : ''), 'data-voile': v.id, 'aria-label': `${v.sorte} : ${v.nom}, niveau ${v.niveau}`, clic: () => { choisie = v.id; jeu.carte(); document.querySelector(`[data-voile="${v.id}"]`).focus({ preventScroll: true }); } }, el('span', {}, v.amiral ? v.nom : v.chasse ? CHASSES[v.chasse].repere : COURT[v.genre]), el('small', {}, String(v.niveau))));
    }

    /** Ce qu'un amiral laisse derriere lui : un ordre de bord et son embleme. */
    function trophee(v) {
      const o = O.lire(v.ordre); return el('section', { classe: 'trophee' }, el('h3', {}, 'À prendre à son bord'), el('p', {}, el('b', {}, `Ordre « ${o.nom} ». `), o.texte), el('p', {}, el('b', {}, 'Son emblème'), ', à hisser sur tes voiles.'));
    }
    function panneau(v) {
      const p = jeu.partie(), moyen = P.niveauMoyen(p), dur = v.niveau > moyen + 1, capitaine = v.ennemis[0].id;
      return el('aside', { classe: 'panneau-ile serre voile' }, el('div', { classe: 'lieu-page' }, CARTOUCHE.entete(el, v.nom, v.niveau, moyen, v.sorte), el('p', {}, v.texte), jeu.troupe([v.ennemis]), el('p', { classe: 'objectif' }, el('b', {}, 'Objectif\u00a0: '), H.objectif('chef', [capitaine])),
        dur ? el('p', { classe: 'attention' }, `Ton équipe est de niveau ${moyen}. ${v.chasse === 'roi' ? 'Cette bête est redoutable' : 'Ce navire est trop fort pour elle'}.`) : null, DANGER.jauge(el, v.danger), el('div', { classe: 'lieu-butin' }, el('span', {}, 'Butin'), jeu.ecus(v.ecus), jeu.planches(v.planches), jeu.pieces(v.pieces), v.offertes ? jeu.tournees(v.offertes) : null), v.amiral ? trophee(v) : null,
        v.amiral ? null : el('p', { classe: 'accalmie-avant' }, v.chasse ? 'Une fois battu, quinze navires ressortiront du port. S\'il te bat trois fois, il commence à faiblir, sauf en Auto.' : direReste(A.accalmie(p).reste, A.CHASSE.battus(p) % 2)), el('p', { classe: 'astuce' }, 'Entre les deux coques, c\'est l\'eau : bouscule-les dedans, surtout ceux qui ont mangé un fruit du démon.')), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => aborder(v) }, v.chasse ? CHASSES[v.chasse].bouton : 'Aborder')));
    }

    async function aborder(v) {
      const p = jeu.partie(), c = A.combat(p, v), r = await jeu.livrer({ biome: c.biome }, c, { titre: v.nom, note: v.amiral ? 'Navire amiral.' : v.chasse ? `${v.sorte}.` : '', air: v.amiral || v.chasse ? 'gardien' : 'abordage', fiche: { genre: v.amiral ? 'amiral' : v.chasse ? 'chasse' : 'navire', lieu: v.amiral ? v.id : v.chasse ? v.qui : v.genre } }); if (r.issue === 'abandon') { jeu.carte(); return; }
      if (r.issue === 'defaite') { const q = jeu.lecon(p, v.niveau), sUse = v.chasse || A.sUse(v), use = sUse && !r.seuls; jeu.avancer(!use ? q : v.chasse ? A.CHASSE.user(q) : A.ceder(q, v)); const encore = sUse ? voiles(merDuNavire).find((x) => (v.chasse ? x.chasse : x.amiral)) : v; ctx.ecranDefaite(() => aborder(encore), jeu.carte, use && A.aFaibli(jeu.partie(), v) ? (v.chasse ? CHASSES[v.chasse].defaite : LASSE) : 'Vous regagnez votre bord à la nage, avec un peu d\'expérience. L\'adversaire croise toujours dans les parages.' + (sUse && r.seuls ? jeu.enAuto : ''), jeu.pistes()); return; }
      const { partie, bilan } = A.vaincre(p, v, r); choisie = null; jeu.avancer(partie, true); if (!v.amiral && !v.chasse && !A.accalmie(partie).reste) { const t = A.CHASSE.proie(partie), mots = CHASSES[t.sorte]; jeu.noter(mots.titre, `${mots.texte(A.CHASSE.nomDe(t))} Dix minutes pour te préparer. L'histoire, elle, n'attend pas.`, 'or'); } jeu.feter(v, c.biome, bilan, p);
    }

    /** Une nouvelle partie commence : ni cap, ni voile choisie. */
    const oublier = () => { vogue = null; merDuNavire = 0; choisie = null; };
    return { flotte, dessins, voiles, visee, viser, reperes, calme, panneau, oublier };
  }

  return { creer };
})(DONNEES, PARTIE, NAVIRE, ABORDAGE, ORDRES, HISTOIRE, CAP, BATEAUX, FLOTTE, CARTOUCHE, DANGER);
