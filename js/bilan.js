// Ecran de victoire : l'equipage debout sur les lieux, l'experience qui monte, puis le butin. Un clic ou une touche montre tout d'un coup.
var BILAN = (function (D, P, DONS) {
  'use strict';

  const DEPART = 420, DUREE_JAUGE = 1100, DUREE_COMPTE = 700, MAX_DEBOUT = 5, GRAINE = 3; // en ms ; GRAINE : celle du decor, qui se dresse deja pendant la fin du combat (fete, voir COMBAT.lancer)

  // --- calculs purs ---------------------------------------------------------------
  const lire = (m) => ({ niveau: m.niveau, part: m.niveau >= P.NIVEAU_MAX ? 1 : Math.min(1, m.xp / P.xpPour(m.niveau)) });
  /** Avancee de chaque membre de l'equipe d'un etat de la partie a l'autre : { id, de, a, talents, frein }. frein : par combien son experience est divisee, parce qu'il a depasse cette mer ; 1 sinon. */
  const progression = (avant, apres) => apres.equipe.filter((id) => P.possede(avant, id)).map((id) => ({ id, image: P.imageDe(apres, id), de: lire(P.membre(avant, id)), a: lire(P.membre(apres, id)), talents: P.talentsLibres(P.membre(apres, id)), frein: P.membre(apres, id).niveau >= P.NIVEAU_MAX ? 1 : Math.round(1 / P.partHorizon(apres, P.membre(apres, id).niveau)) }));
  /** Traits de la jauge, un par niveau traverse : { niveau, de, a }, parts de 0 a 1. */
  const etapes = ({ de, a }) => Array.from({ length: a.niveau - de.niveau + 1 }, (_, k) => ({ niveau: de.niveau + k, de: k ? 0 : de.part, a: de.niveau + k < a.niveau ? 1 : a.part }));

  // --- ecran ------------------------------------------------------------------------
  /** Nombre qui grimpe jusqu'a sa valeur. ecrire(n) : son texte. Renvoie de quoi finir tout de suite. */
  function compter(noeud, valeur, ecrire) {
    let fini = false; const debut = performance.now() + DEPART, finir = () => { fini = true; noeud.textContent = ecrire(valeur); }; noeud.textContent = ecrire(0);
    const pas = (t) => { if (fini) return; const p = Math.max(0, Math.min(1, (t - debut) / DUREE_COMPTE)); if (p >= 1) { finir(); return; } noeud.textContent = ecrire(Math.round(valeur * p * (2 - p))); requestAnimationFrame(pas); }; requestAnimationFrame(pas); return finir;
  }

  /** Plaque d'un membre : tete, niveau et jauge qui se remplit. gagner(niveau) : appele a chaque niveau franchi. */
  function plaque(ctx, membre, calme, gagner) {
    const { el } = ctx, traits = etapes(membre), jauge = el('i', {}), niveau = el('b', {}, 'niv. ' + membre.de.niveau), note = el('small', {}, ''), n = el('li', { 'aria-label': `${D.PERSOS[membre.id].nom}, niveau ${membre.a.niveau}` }, ctx.moteur().vignette(membre.image, 46, 46, 'tete'), el('span', { classe: 'nom' }, D.PERSOS[membre.id].nom), niveau, el('span', { classe: 'xp' }, jauge), note);
    let fini = false; const poser = (part) => { jauge.style.transform = `scaleX(${part})`; }, clore = () => { if (fini) return; fini = true; poser(membre.a.part); niveau.textContent = 'niv. ' + membre.a.niveau; if (traits.length > 1) n.classList.add('monte'); note.textContent = membre.talents ? 'talent à choisir' : membre.frein > 1 ? `expérience ÷${membre.frein}` : ''; };
    async function jouer() {
      await new Promise((ok) => { setTimeout(ok, DEPART); });
      for (const [k, t] of traits.entries()) {
        if (fini) return; if (k) { niveau.textContent = 'niv. ' + t.niveau; n.classList.remove('monte'); void n.offsetWidth; n.classList.add('monte'); gagner(t.niveau); }
        await jauge.animate([{ transform: `scaleX(${t.de})` }, { transform: `scaleX(${t.a})` }], { duration: Math.max(180, DUREE_JAUGE / traits.length), easing: k < traits.length - 1 ? 'linear' : 'ease-out', fill: 'forwards' }).finished;
      }
      clore();
    }
    poser(membre.de.part); if (calme) clore(); else jouer().catch(() => clore());
    return { noeud: n, finir: () => { jauge.getAnimations().forEach((a) => a.cancel()); clore(); } };
  }

  /**
   * Montre la victoire. o : { biome, lieu, titre, mots, avant, apres, recrues, gains, blocs, boutons, gagner }.
   * gains : [{ classe, valeur, ecrire }]. blocs : contenu du parchemin, dans l'ordre. boutons : le premier est le principal.
   */
  function montrer(ctx, o) {
    const { el } = ctx, calme = !ctx.animees(), debout = [...o.apres.equipe, ...o.recrues.filter((id) => !o.apres.equipe.includes(id))].slice(0, MAX_DEBOUT).map((id) => P.imageDe(o.apres, id)), enScene = Boolean(ctx.moteur().fond), finir = [];
    const plaques = progression(o.avant, o.apres).map((m) => plaque(ctx, m, calme, o.gagner)); finir.push(...plaques.map((x) => x.finir));
    const gains = el('div', { classe: 'gains' }, ...o.gains.map((g) => { const n = el('span', { classe: g.classe }); if (calme) n.textContent = g.ecrire(g.valeur); else finir.push(compter(n, g.valeur, g.ecrire)); return n; }));
    const blocs = o.blocs.filter(Boolean); blocs.forEach((b, k) => { b.classList.add('arrive'); b.style.setProperty('--rang', k); });
    const page = el('section', { classe: 'bilan' + (calme ? ' montre' : '') + (o.biome.startsWith('large') ? ' au-large' : '') }, el('header', {}, el('h2', {}, o.titre), el('p', {}, o.mots)), enScene ? null : el('div', { classe: 'bilan-debout', 'aria-hidden': 'true' }, ...debout.map((id) => ctx.moteur().vignette(id, 150, 190))), el('ul', { classe: 'bilan-equipe', 'aria-label': 'Expérience gagnée' }, ...plaques.map((x) => x.noeud)),
      el('div', { classe: 'panneau bilan-butin' }, el('div', { classe: 'bilan-pages' }, gains, ...blocs), el('div', { classe: 'rangee' }, ...o.boutons.filter(Boolean))));
    let passe = calme; const passer = () => { passe = true; finir.forEach((f) => f()); page.classList.add('montre'); };
    page.addEventListener('pointerdown', () => { if (!passe) passer(); });
    page.addEventListener('keydown', (ev) => { if (!['Enter', 'Space'].includes(ev.code) || (passe && !ev.repeat)) return; ev.preventDefault(); if (!ev.repeat) passer(); });
    ctx.afficher(ctx.fondDecor(o.biome, GRAINE, debout, 'victoire', o.lieu), page); const premier = page.querySelector('.rangee button'); if (premier) premier.focus({ preventScroll: true });
    if (!calme) setTimeout(() => { if (page.isConnected) passe = true; }, DEPART + DUREE_JAUGE + 300);
  }

  return { GRAINE, progression, etapes, montrer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'));
if (typeof module !== 'undefined') module.exports = BILAN;
