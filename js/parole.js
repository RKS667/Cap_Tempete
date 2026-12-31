// Boite de dialogue : une page a la fois, le texte s'ecrit, puis viennent les reponses. Clavier, souris et lecteur d'ecran.
var PAROLE = (function () {
  'use strict';

  const DEBIT = 62, PRESSE = 5, REFUS = 'Une autre fois'; // DEBIT : lettres par seconde ; PRESSE : combien de fois plus vite, quand on insiste pendant une scene encore jamais lue

  /** ctx : outils des menus { el, moteur, animees }. hote : element qui recoit la boite. */
  function creer(ctx, hote) {
    const { el } = ctx; let B = null; // la boite ouverte

    /** Ni « : » ni « ! » ne commence une ligne : ils restent colles au mot d'avant. */
    const souder = (t) => t.replace(/ (?=[:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0');
    const texteDe = () => souder(B.d.pages[B.rang].texte), entiere = () => B.lettres >= texteDe().length, derniere = () => B.rang === B.d.pages.length - 1;
    /** Ecrit ce qui est deja dit ; le reste garde sa place, invisible. */
    function ecrire() { const t = texteDe(), n = Math.floor(B.lettres); if (n === B.ecrites) return; B.ecrites = n; B.dit.textContent = t.slice(0, n); B.reste.textContent = t.slice(n); if (entiere()) conclurePage(); }
    function montrerPage() {
      const q = B.d.pages[B.rang]; B.presse = false; B.lettres = ctx.animees() ? 0 : q.texte.length; B.ecrites = -1; B.nom.textContent = q.nom || ''; B.nom.hidden = !q.nom; B.tete.hidden = !q.id; B.tete.replaceChildren(...(q.id ? [ctx.moteur().vignette(q.id, 96, 96, 'tete')] : [])); B.lecteur.textContent = q.texte; B.note.hidden = true; B.suite.hidden = true; ecrire();
    }
    /** La page est entierement ecrite : la fleche, ou les reponses si c'est la derniere. */
    function conclurePage() {
      const { d } = B; B.suite.hidden = derniere() && d.choix.length > 0; if (!derniere()) return; if (d.note) { B.note.textContent = d.note; B.note.hidden = false; } if (!d.choix.length || B.reponses.childElementCount) return;
      const moi = B; moi.lue = true; if (moi.agents.lire) moi.agents.lire(); if (B !== moi) return;
      B.reponses.append(...d.choix.map((c) => el('button', { classe: 'principal', disabled: Boolean(c.bloque), clic: () => choisir(c.action) }, c.nom)), el('button', { clic: () => choisir(null) }, d.refus || REFUS)); const b = B.reponses.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true });
    }
    function choisir(action) { const { agents } = B; fermer(); if (action !== null) agents.agir(action); else if (agents.finir) agents.finir(); }

    /**
     * d : { titre, pages: [{ id, nom, texte }], choix: [{ nom, action }], note, carnet, refus, neuve }. neuve : scene qui fait avancer quelque chose, jamais lue encore.
     * agents : { lire() quand les pages sont lues, agir(action) quand une reponse est choisie, finir() quand on referme sans choisir }.
     */
    function ouvrir(d, agents) {
      fermer(); const nom = el('h3', {}), tete = el('div', { classe: 'parole-tete' }), dit = el('span', {}), reste = el('span', { classe: 'reste' }), lecteur = el('p', { classe: 'lecteur', 'aria-live': 'polite' }), note = el('p', { classe: 'note', hidden: true }), reponses = el('div', { classe: 'rangee' }), suite = el('span', { classe: 'parole-suite', 'aria-hidden': 'true' }, '▼');
      const boite = el('section', { classe: 'parole' + (d.carnet ? ' page-carnet' : ''), role: 'dialog', tabindex: '-1', 'aria-label': d.titre || 'Dialogue' }, tete, el('div', { classe: 'parole-corps' }, nom, el('p', { classe: 'parole-texte', 'aria-hidden': 'true' }, dit, reste), lecteur, note, reponses), suite); boite.addEventListener('click', (ev) => { if (!ev.target.closest('button')) avancer(); });
      B = { d, agents, boite, nom, tete, dit, reste, lecteur, note, reponses, suite, rang: 0, presse: false, lettres: 0, ecrites: -1, lue: false }; hote.append(boite); boite.focus({ preventScroll: true }); montrerPage();
    }
    /** Finit la phrase (ou la presse, si la scene est neuve), passe a la page suivante, ou referme. */
    function avancer() {
      if (!B) return; if (!entiere()) { if (B.d.neuve) B.presse = true; else { B.lettres = texteDe().length; ecrire(); } return; } if (!derniere()) { B.rang += 1; montrerPage(); return; } if (B.d.choix.length) return;
      const { agents } = B; fermer(); if (agents.lire) agents.lire(); if (agents.finir) agents.finir();
    }
    /** Renonce : meme effet que « Une autre fois ». Une page sans reponse se lit d'abord jusqu'au bout. */
    function renoncer() { if (!B) return; if (!derniere() || !entiere() || !B.d.choix.length) { avancer(); return; } choisir(null); }
    function tic(dt) { if (!B || entiere()) return; B.lettres = Math.min(texteDe().length, B.lettres + dt * DEBIT * (B.presse ? PRESSE : 1) / 1000); ecrire(); }
    function fermer() { if (!B) return; B.boite.remove(); B = null; }

    return { ouvrir, avancer, renoncer, tic, fermer, ouverte: () => Boolean(B), /** Portrait de celui dont le texte s'ecrit, ou null. */ quiParle: () => (B && !entiere() ? B.d.pages[B.rang].id : null) };
  }
  return { creer };
})();
if (typeof module !== 'undefined') module.exports = PAROLE;
