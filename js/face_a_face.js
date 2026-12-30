// Un duel entre deux joueurs, vu par le combat. Chacun fait tourner le meme combat chez soi : il ne passe sur le fil que les gestes (marcher, viser, se garder) et la justesse des deux anneaux.
// Messages : marche { x, y }, retour, garde, transe, geste { cle, x, y }, parade { d, k }, coup { a, d }, empreinte { n, h }, emote { cle }, abandon, trop_tard, conteste.
// k : le numero de l'attaque. Une parade arrivee trop tard porte un vieux numero, et on la jette.
// Une attaque : l'attaquant annonce son geste, les deux jouent leur anneau ; le defenseur envoie sa parade, l'attaquant repond par le coup, avec les deux notes. C'est ce coup-la que les deux appliquent.
var FACE_A_FACE = (function () {
  'use strict';

  const TOUR = 45, MARGE = 25000, PARADE = 7000, NOTES = ['parfait', 'bon', 'rate']; // TOUR : en s, le temps de jouer ; MARGE : en ms, ce qu'on laisse en plus a celui d'en face, ses animations comprises ; PARADE : au-dela, l'attaque passe sans sa parade
  const note = (n) => (NOTES.includes(n) ? n : 'rate'), estCase = (m) => Number.isInteger(m.x) && Number.isInteger(m.y);
  const BONS = { marche: estCase, retour: () => true, garde: () => true, transe: () => true, geste: (m) => estCase(m) && typeof m.cle === 'string' && m.cle.length < 60, parade: () => true, coup: () => true };

  /** Ce que les deux combats doivent avoir de pareil : tout, sauf la couleur des contours. Ce n'est qu'un dessin, et un jeu plus ancien ne la connait pas. */
  const comparable = (etat) => JSON.stringify(etat, (cle, v) => (cle === 'halo' ? undefined : v));

  /**
   * S'attable devant l'autre. canal : celui de rencontre.js. moi : 'joueur' (a gauche) ou 'ennemi'. nom : le sien. resumer(texte) : l'empreinte d'un etat.
   * issue() : null tant que rien n'interrompt le duel, puis { issue, cause }, vu d'ici. cause : 'abandon', 'silence', 'coupure', 'lent', 'desaccord', 'jamais' (il n'a jamais joue un coup).
   */
  function attabler({ canal, moi, nom, resumer }) {
    const boite = [], miennes = new Map(), siennes = new Map(); let lecteur = null, issue = null, prevenir = () => {}, surEmote = () => {}, aJoue = false, attaques = 0, close = 0; // attaques : combien ont commence ; close : la derniere dont on a deja le coup
    function arreter(quoi, cause, dire = null) { if (issue) return; issue = { issue: quoi, cause }; if (dire) canal.envoyer({ t: dire }); if (lecteur) { const l = lecteur; lecteur = null; clearTimeout(l.minuteur); l.ok(null); } prevenir(); }
    const contester = () => arreter('nul', 'desaccord', 'conteste');
    function comparer(n) { if (miennes.has(n) && siennes.has(n)) { if (miennes.get(n) !== siennes.get(n)) contester(); miennes.delete(n); siennes.delete(n); } }
    function servir() {
      if (!lecteur || !boite.length) return; const m = boite.shift(), l = lecteur; if (!l.types.includes(m.t)) { contester(); return; } lecteur = null; clearTimeout(l.minuteur); l.ok(m);
    }
    const FINS = { abandon: ['victoire', 'abandon'], trop_tard: ['defaite', 'lent'], conteste: ['nul', 'desaccord'] };
    canal.brancher((m) => {
      if (issue || !m || typeof m !== 'object') return; if (Object.hasOwn(FINS, m.t || '')) { arreter(...FINS[m.t]); return; } if (m.t === 'emote') { surEmote(m.cle); return; } aJoue = true; // une emote ne fait pas partie du combat : elle ne le conteste jamais
      if (m.t === 'empreinte') { if (Number.isInteger(m.n) && siennes.size < 40) { siennes.set(m.n, m.h); comparer(m.n); } return; }
      if (!Object.hasOwn(BONS, m.t || '') || !BONS[m.t](m)) { contester(); return; } if (m.t === 'parade' && Number.isInteger(m.k) && m.k <= close) return; boite.push(m); servir();
    }, (cause) => arreter(cause === 'coupure' ? 'defaite' : aJoue ? 'victoire' : 'nul', cause === 'silence' && !aJoue ? 'jamais' : cause));

    /** Le prochain message de l'autre, d'une de ces sortes. null si le duel s'arrete, ou si `ms` passent et que `patient` est vrai. */
    const attendre = (types, ms, patient = false) => new Promise((ok) => { if (issue) { ok(null); return; } lecteur = { types, ok, minuteur: setTimeout(() => { if (patient) { lecteur = null; ok(null); } else arreter('victoire', 'lent', 'trop_tard'); }, ms) }; servir(); });
    return {
      moi, nom, tour: TOUR, issue: () => issue, dire: (m) => { if (!issue) canal.envoyer(m); }, surFin: (f) => { prevenir = f; if (issue) f(); }, surEmote: (f) => { surEmote = f; }, contester,
      /** Ce que l'autre fait de son tour : marche, retour, transe, garde ou geste. */
      geste: () => attendre(['marche', 'retour', 'transe', 'garde', 'geste'], TOUR * 1000 + MARGE),
      /** Les deux notes d'une attaque, { a, d }, les memes des deux cotes. null si le duel s'arrete. */
      async accorder(jAttaque, mienne) {
        attaques += 1; if (jAttaque) { const p = await attendre(['parade'], PARADE, true); if (issue) return null; close = attaques; const coup = { a: note(mienne), d: note(p && p.d) }; canal.envoyer({ t: 'coup', ...coup }); return coup; }
        canal.envoyer({ t: 'parade', d: note(mienne), k: attaques }); const c = await attendre(['coup'], PARADE + MARGE); return c && { a: note(c.a), d: note(c.d) };
      },
      /** A la fin de chaque tour, les deux combats doivent etre les memes. */
      verifier(n, etat) { if (issue) return; const h = resumer(comparable(etat)); miennes.set(n, h); canal.envoyer({ t: 'empreinte', n, h }); comparer(n); },
      abandonner: () => arreter('defaite', 'abandon', 'abandon'), quitter: () => canal.finir(),
    };
  }

  return { TOUR, attabler };
})();
if (typeof module !== 'undefined') module.exports = FACE_A_FACE;
