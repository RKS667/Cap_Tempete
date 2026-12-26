// L'arbitre des epreuves : tient l'horloge, affiche ou l'on en est, joue les sons et dit a la marche quoi montrer. Les regles sont dans js/epreuves.js.
var ARBITRE = (function (E, SONS) {
  'use strict';

  const MARGE = 3, ECOUTE = { rapide: 420, lent: 1500 }, RIEN = { sols: [], jets: [], acteurs: [], etats: null }; // MARGE : cases autour de l'epreuve ou sa plaque s'affiche ; ECOUTE : temps entre deux coups de cloche, en ms
  const TOUJOURS = ['course', 'frappe', 'sauvetage']; // une fois lancees, elles continuent meme si l'on s'eloigne

  /** Rectangle qui entoure tout ce qui sert a l'epreuve. */
  function etendue(d, lue) {
    if (d.zone) { const [x, y, l, h] = d.zone; return { x0: x, x1: x + l, y0: y, y1: y + h }; }
    const pts = [...lue.objets.filter((o) => o.jeu).map((o) => [o.x, o.y]), ...(d.bouches || []), ...(d.dormeurs || []), ...(d.perchoirs || []), ...(d.cibles || []), ...(d.gardes || []).map((g) => [g.x, g.y]), ...(d.abri ? [d.abri] : [])], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs) - MARGE, x1: Math.max(...xs) + MARGE, y0: Math.min(...ys) - MARGE, y1: Math.max(...ys) + MARGE };
  }

  /**
   * jeu : { lire(), planNu(), passe(a, b), epreuve(), etatEpreuve(), noterEpreuve(e), reussirEpreuve() }.
   * agents : { message(texte), revoir(), bilan(r), ramener(case) }.
   */
  function creer({ el }, jeu, agents) {
    let J = null; // l'epreuve en cours : { d, e, zone, cles, m, battement }
    const nom = el('b', {}), compte = el('span', {}), aiguille = el('i', { classe: 'aiguille' }), cible = el('i', { classe: 'cible' }), niveau = el('i', { classe: 'niveau' }), jauge = el('div', { classe: 'jauge-jeu', hidden: true, 'aria-hidden': 'true' }, niveau, cible, aiguille), plaque = el('div', { classe: 'epreuve', hidden: true, role: 'status' }, nom, compte, jauge);

    /** A appeler en ouvrant l'ile, et chaque fois que la partie change. */
    function relire() {
      const d = jeu.epreuve(); if (!d) { J = null; plaque.hidden = true; return; } if (J && J.d === d) { if (E.durable(d)) J.e = jeu.etatEpreuve(); return; }
      const lue = jeu.lire(); J = { d, e: jeu.etatEpreuve(), zone: etendue(d, lue), cles: lue.objets.filter((o) => o.jeu).map((o) => o.cle), m: null, battement: 0, ecrit: '' }; nom.textContent = d.nom;
    }
    const monde = (ms, dt, h) => ({ lue: jeu.lire(), base: jeu.planNu(), ms, dt, ici: h.ici, court: h.court, marche: h.marche, passe: jeu.passe });
    const dedans = ({ x, y }) => { const z = J.zone; return x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1; }, lancee = () => TOUJOURS.includes(J.d.genre) && J.e.depuis !== null;

    /** Applique la reponse des regles. Vrai s'il s'est passe quelque chose. */
    function regler(r) {
      const { d } = J, change = r.e !== J.e; J.e = r.e; if (r.touche || r.rate) sonner(d, r); if (r.gagne) { gagner(); return true; } if (change && E.durable(d)) jeu.noterEpreuve(r.e);
      if (r.renvoi) { SONS.jouer(d.chute || 'refus'); agents.ramener(r.renvoi); } if (r.mot) agents.message(r.mot); if (r.touche || r.rate) agents.revoir(); return Boolean(change || r.touche || r.rate || r.mot);
    }
    function sonner(d, r) { if (r.rate) { SONS.jouer('refus'); return; } const rang = d.notes ? d.notes[r.touche] : undefined; if (rang !== undefined) SONS.tinter(rang, d.timbre); else SONS.jouer(d.son || 'parade'); }
    function gagner() { const r = jeu.reussirEpreuve(); J = null; plaque.hidden = true; SONS.jouer('parfait'); agents.bilan(r); }

    /** Le joueur touche un objet de l'epreuve. Faux si l'objet n'a rien a dire ici. */
    function toucher(o, ms, heros) {
      if (!J || !o.jeu) return false; if (o.jeu === 'caisse') return pousser(o, sensVers(heros.ici, o), ms, heros); const m = monde(ms, 0, heros), r = E.toucher(J.d, J.e, o.cle, m); if (r.e === J.e && !r.gagne && !r.touche && !r.mot) return false; regler(r); return true;
    }
    /** De quel cote l'on se tient : le sens dans lequel on pousserait. */
    function sensVers(ici, o) { const dx = o.x - ici.x, dy = o.y - ici.y; return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; }
    function pousser(o, sens, ms, heros) { if (!J || o.jeu !== 'caisse') return false; const r = E.pousser(J.d, J.e, o.cle, sens, monde(ms, 0, heros)); if (!r) { SONS.jouer('refus'); agents.message('Ça bloque de ce côté.'); return true; } regler(r); return true; }

    // --- a chaque image ------------------------------------------------------------------
    /** ms : horloge de la promenade, arretee pendant les dialogues. */
    function tic(ms, dt, heros) { if (!J) return; J.m = monde(ms, dt, heros); if (!dedans(heros.ici) && !lancee()) return; regler(E.tic(J.d, J.e, J.m)); if (J && J.d.genre === 'brume') tinterLoin(ms); }
    /** La cloche cachee sonne plus vite et plus fort quand on approche. */
    function tinterLoin(ms) { const o = E.ecouter(J.d, J.e, J.m); J.ouie = o; if (!o.force || ms - J.battement < ECOUTE.lent - (ECOUTE.lent - ECOUTE.rapide) * o.force) return; J.battement = ms; SONS.tinter(4, 'cloche', { force: 0.15 + o.force * 0.85, cote: o.cote * 0.7 }); }
    /** Texte et jauge de la plaque ; rien n'est touche si rien n'a change. */
    function afficher(ici, ms) {
      if (!J || !J.m) return; const montre = dedans(ici) || lancee(); if (plaque.hidden === montre) plaque.hidden = !montre; if (!montre) return;
      const o = J.ouie, texte = J.d.genre === 'brume' ? `${E.compte(J.d, J.e, ms)}${o && o.force ? `, ça sonne ${o.force > 0.82 ? 'tout près' : ['à gauche', 'devant ou derrière', 'à droite'][o.cote + 1]}` : ''}` : E.compte(J.d, J.e, ms) || J.d.consigne || ''; if (texte !== J.ecrit) { J.ecrit = texte; compte.textContent = texte; }
      const j = J.d.genre === 'brume' ? (o ? o.force : 0) : E.jauge(J.d, J.e, ms), tourne = j !== null && typeof j === 'object'; if (jauge.hidden !== (j === null)) jauge.hidden = j === null; if (j === null) return; aiguille.hidden = cible.hidden = !tourne; niveau.hidden = tourne;
      if (tourne) { aiguille.style.left = (j.aiguille * 100).toFixed(1) + '%'; cible.style.left = ((j.cible - j.marge) * 100).toFixed(1) + '%'; cible.style.width = (j.marge * 200).toFixed(1) + '%'; } else niveau.style.transform = `scaleX(${j.toFixed(3)})`;
    }
    /** Ce que l'image doit montrer de l'epreuve : marques au sol, jets, betes et gardes, etat des objets. */
    function photo(ms) {
      if (!J || !J.m) return RIEN; const { d, e, cles } = J, m = { ...J.m, ms }, etats = {};
      m.lue.objets.forEach((o) => { if (!cles.includes(o.cle)) return; const a = E.aspect(d, e, o, m.lue); etats[o.cle] = { ...a, ...(d.genre === 'caisses' ? { x: o.x, y: o.y } : {}) }; });
      return { sols: E.marques(d, e, m), jets: E.jets(d, e, m).map((j) => ({ ...j, genre: d.jet || 'vapeur' })), etats, acteurs: E.acteurs(d, e, m).map((a) => ({ anim: a.court ? 'course' : 'attente', decalage: a.x * 90, pas: a.x + a.y, ...a })) };
    }
    return { plaque, relire, toucher, pousser, tic, afficher, photo, active: () => Boolean(J) };
  }
  return { creer };
})(EPREUVES, SONS);
