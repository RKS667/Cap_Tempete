// Un classement entre joueurs, sur une page : le boss de la semaine, le voyage de la semaine, et ceux de Laugh Tale. Les lignes viennent du serveur du classement (mondial.js) ; la sienne vient de la partie. Rien n'est cherche tant que la page n'est pas ouverte.
var TABLEAU = (function (CLASSE, MONDIAL) {
  'use strict';

  const MONTRES = 50, SANS_RELAIS = 9000, TIC = 1000, milliers = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  const depotDe = (id) => `localgameop.sceau.${id}`;
  /** Met a jour la ligne du joueur au classement mondial. jeu : { partie(), avancer }. La premiere fois, sa partie recoit la cle qui la protege. */
  function inscrire(jeu) {
    const avant = jeu.partie(), { id } = CLASSE.lire(avant); if (!id) return;
    let garde = null; try { garde = localStorage.getItem(depotDe(id)); } catch (err) { console.warn('Cle du classement illisible', err); }
    const p = CLASSE.sceller(avant, garde), { sceau } = CLASSE.lire(p); if (p !== avant) jeu.avancer(p, true);
    if (sceau !== garde) try { localStorage.setItem(depotDe(id), sceau); } catch (err) { console.warn('Cle du classement non gardee', err); }
    MONDIAL.annoncer(CLASSE.lire(p), CLASSE.carte(p));
  }
  /**
   * ctx : outils des menus. jeu : { partie(), avancer, nommer() }. page : { titre, lignes(p, monde), vide, sansNom, seul, accompagne }.
   * lignes : [{ id, nom, moi, carte, note }], deja classees ; note : ce qu'on lit a droite. seul, accompagne : le mot du bas, selon qu'un autre joueur est la ou non.
   */
  function creer(ctx, jeu, { titre, lignes, vide, sansNom, seul, accompagne }) {
    const { el } = ctx; let suivi = null, monde = [], veille = 0, ouverture = 0;
    function fermer() { clearInterval(veille); if (suivi) suivi.fermer(); suivi = null; }
    /** A appeler une fois la page affichee. Tout s'arrete des qu'on la quitte. */
    function rejoindre() {
      ouverture = Date.now(); if (!suivi) suivi = MONDIAL.suivre((l) => { monde = l; rafraichir(); }); inscrire(jeu);
      clearInterval(veille); veille = setInterval(() => { if (ctx.scene.querySelector('.ass-monde')) rafraichir(); else fermer(); }, TIC);
    }
    function rafraichir() { const avant = ctx.scene.querySelector('.ass-monde'); if (!avant) return; const neuf = liste(); if (!neuf.isEqualNode(avant)) avant.replaceWith(neuf); }
    const motDe = (l, signe) => { if (!signe) return sansNom; if (suivi && suivi.joint()) return l.some((x) => !x.moi) ? accompagne : seul; return Date.now() - ouverture < SANS_RELAIS ? 'On va chercher les autres…' : 'Hors ligne : les autres sauront plus tard.'; };
    function liste() {
      const p = jeu.partie(), l = lignes(p, monde).slice(0, MONTRES), signe = CLASSE.lire(p).nom, visage = (x) => (x.carte && x.carte.image ? ctx.moteur().vignette(x.carte.image, 38, 38, 'tete') : null);
      return el('div', { classe: 'ass-monde ardoise' }, el('h3', {}, titre), l.length ? el('ol', {}, ...l.map((x, k) => el('li', { classe: x.moi ? 'moi' : '' }, el('b', { classe: `pal-place p${k + 1}` }, String(k + 1)), el('span', { classe: 'ass-visage' }, visage(x)), el('span', { classe: 'nom' }, x.nom), el('b', {}, typeof x.note === 'number' ? milliers(x.note) : x.note)))) : el('p', { classe: 'vide' }, vide), el('p', { classe: 'pal-mot', role: 'status' }, motDe(l, signe)), signe ? null : el('button', { classe: 'petit', clic: jeu.nommer }, 'Choisir mon nom'));
    }
    return { liste, rejoindre };
  }
  /** Classe tout le monde sur une valeur tiree de la fiche de chacun : [{ id, nom, note, moi, carte }]. valeur(carte) : 0 pour qui n'a rien. ordre : -1 si le plus petit passe devant. */
  function ranger(p, monde, valeur, ordre = 1) {
    const c = CLASSE.lire(p), brute = CLASSE.carte(p), l = [...monde.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, nom: x.nom, moi: false, carte: CLASSE.lireCarte(x.carte, x.gagnes) })), { id: c.id, nom: c.nom || 'Toi', moi: true, carte: CLASSE.lireCarte(brute, Infinity) }];
    return l.map((x) => ({ ...x, note: valeur(x.carte) })).filter((x) => x.note).sort((a, b) => (b.note - a.note) * ordre);
  }
  return { creer, inscrire, ranger, milliers };
})(typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof MONDIAL !== 'undefined' ? MONDIAL : require('./mondial.js'));
if (typeof module !== 'undefined') module.exports = TABLEAU;
