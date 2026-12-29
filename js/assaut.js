// L'ecran du boss de la semaine : lui, ce que paient les degats, et le classement entre joueurs. Regles : colosse.js. Le classement : tableau.js.
var ASSAUT = (function (D, P, C, CLASSE, SAISON, EVOLUTIONS, TABLEAU, PARTANCE, SONS) {
  'use strict';

  const { milliers } = TABLEAU, pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** ctx : outils des menus. jeu : { partie(), avancer, livrer, noter: { contrats }, prix, barre(), equipe(), nommer(), retour() }. */
  function creer(ctx, jeu) {
    const { el } = ctx;
    const boss = () => C.duJour(), nom = () => D.PERSOS[boss().id].nom, butin = (g) => [g.ecus ? jeu.prix.ecus(g.ecus) : null, g.pieces ? jeu.prix.pieces(g.pieces) : null, g.offertes ? jeu.prix.tournees(g.offertes) : null];
    const tableau = TABLEAU.creer(ctx, jeu, { titre: 'Dégâts de la semaine', lignes: (p, monde) => C.classement(p, monde).map((x) => ({ ...x, note: x.degats })), vide: 'Aucun assaut pour l\'instant.', sansNom: 'Choisis ton nom au Classé pour que les autres voient tes dégâts.', seul: 'Personne d\'autre cette semaine, pour l\'instant.', accompagne: 'Remis à zéro chaque lundi.' });
    function ouvrir(avis = '') {
      const p = jeu.partie(), b = boss(), l = C.lire(p), max = C.pvMax(), gens = C.equipe(p), absent = CLASSE.equipe(p, {}).length > gens.length, part = l.record / max; SONS.musique('gardien');
      const niveau = P.niveauRevanche(p), palier = (x, k) => el('li', { classe: k < l.pris ? 'pris' : k === l.pris ? 'ici' : '' }, el('b', {}, milliers(Math.ceil(x.part * max))), el('span', {}, el('strong', {}, x.nom), el('span', { classe: 'lieu-butin' }, ...butin({ ...x.gain, ecus: Math.round((40 + 13 * niveau) * x.gain.ecus / 10) * 10 }))), el('i', { 'aria-hidden': 'true' }));
      ctx.afficher(jeu.barre(), el('section', { classe: 'page horizon assaut', style: `--vue: url(../assets/scenes/${PARTANCE.VUES[b.ile] || 'logue_orage'}.jpg)` },
        el('div', { classe: 'ass-lui' }, el('span', { classe: 'ass-corps', 'aria-hidden': 'true' }, ctx.moteur().vignette(EVOLUTIONS.image(C.monstre()), 430, 430, 'pose')), el('div', { classe: 'ass-nom' }, el('small', {}, `${b.lieu}. Encore ${SAISON.resteSemaine()}`), el('h2', {}, nom()), el('p', {}, avis || b.texte))),
        el('div', { classe: 'ass-feuille' }, el('h3', {}, `${C.MANCHES} manches de dégâts`), el('p', {}, `Tout le monde au niveau ${CLASSE.NIVEAU}, avec ton équipe du PVP, sans le navire. Autant d'essais que tu veux : seul le meilleur compte.`), el('p', { classe: 'ass-record' }, el('b', {}, 'Ton record : '), l.record ? `${milliers(l.record)} dégâts` : 'aucun assaut', el('span', { classe: 'xp' }, el('i', { style: `width:${Math.round(100 * part)}%` }))), el('ol', { classe: 'ass-paliers' }, ...C.PALIERS.map(palier)),
          el('div', { classe: 'ass-equipe' }, ...gens.map((m) => el('span', { title: D.PERSOS[m.id].nom }, ctx.moteur().vignette(EVOLUTIONS.image(m), 46, 46, 'tete'))), el('button', { classe: 'petit', clic: jeu.equipe }, 'Changer')), absent ? el('p', { classe: 'attention' }, `${nom()} est déjà en face : ton équipe se bat sans.`) : null,
          el('div', { classe: 'rangee' }, el('button', { classe: 'principal', disabled: !gens.length, clic: combattre }, 'À l\'assaut'), el('button', { clic: jeu.retour }, 'Retour'))), tableau.liste()));
      const q = ctx.scene.querySelector('.assaut .principal'); if (q) q.focus({ preventScroll: true }); tableau.rejoindre();
    }
    async function combattre() {
      const p = jeu.partie(), b = boss(), c = C.combat(p), i = P.ile(b.ile), r = await jeu.livrer({ id: null, biome: i.biome }, c, { titre: `${nom()}, ${b.lieu}`, air: 'gardien', lieu: jeu.lieu(b.ile), fiche: { genre: 'colosse', lieu: b.id } });
      if (r.issue === 'abandon') { ouvrir('Tu romps le combat. Cet assaut-là ne compte pas.'); return; } const v = C.conclure(p, r.etat); jeu.avancer(v.p, true); jeu.noter.contrats(v.payes); bilan(v, r.issue);
    }
    function bilan(v, issue) {
      const max = C.pvMax(), suivant = C.PALIERS[v.pris]; SONS.musique(v.record ? 'victoire' : 'mer'); SONS.jouer(v.record ? 'victoire' : 'parfait');
      ctx.afficher(jeu.barre(), el('section', { classe: 'page horizon assaut ass-fin', style: `--vue: url(../assets/scenes/${PARTANCE.VUES[boss().ile] || 'logue_orage'}.jpg)` }, el('div', { classe: 'panneau resultat' }, el('h2', {}, v.record ? 'Nouveau record !' : issue === 'victoire' ? 'Toujours debout' : 'Tout le monde à terre'), el('p', { classe: 'ass-total' }, el('b', {}, milliers(v.degats)), ' dégâts'), el('span', { classe: 'xp' }, el('i', { style: `width:${Math.min(100, Math.round(100 * v.degats / max))}%` })), el('p', {}, v.record ? (v.avant ? `Ton ancien record : ${milliers(v.avant)}.` : `${nom()} se souviendra de toi.`) : `Ton record reste à ${milliers(v.avant)}.`),
        v.neufs.length ? el('div', { classe: 'ass-gagne' }, el('b', {}, v.neufs.length > 1 ? `${pluriel(v.neufs.length, 'palier')} : ` : `${v.neufs[0].nom} : `), ...butin(v.gain)) : null, suivant ? el('p', { classe: 'vide' }, `Palier suivant à ${milliers(Math.ceil(suivant.part * max))} dégâts.`) : el('p', { classe: 'defi-gagne' }, 'Tous les paliers de la semaine sont à toi.'), el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: combattre }, 'Recommencer'), el('button', { clic: () => ouvrir() }, 'Voir le classement')))));
      const q = ctx.scene.querySelector('.ass-fin .principal'); if (q) q.focus({ preventScroll: true });
    }
    return { ouvrir };
  }
  return { creer, milliers };
})(DONNEES, PARTIE, COLOSSE, CLASSE, SAISON, EVOLUTIONS, TABLEAU, PARTANCE, SONS);
