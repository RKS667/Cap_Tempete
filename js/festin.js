// La fenetre d'un fruit du demon : on le trouve, on choisit qui le mange, on confirme, et c'est pour toujours. Les regles sont dans fruitier.js.
var FESTIN = (function (D, P, R, DONS, FRUITIER, EVOLUTIONS, TAVERNE, SOIGNEURS) {
  'use strict';

  const BEAUCOUP = 12, FORCES = [['pvMax', 'PV'], ['atk', 'Attaque'], ['def', 'Défense']]; // BEAUCOUP : a partir de tant de monde, on peut chercher un nom
  const nomDe = (id) => D.PERSOS[id].nom, effetDe = (cle) => DONS.lire(FRUITIER.don(cle)).texte, simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const force = (m) => R.statsAuNiveau(m.id, m.niveau, DONS.actifs(m), m.grade);
  /** Ceux qui se battent d'abord, puis les plus rares et les plus forts. */
  function ranger(p, gens = FRUITIER.candidats(p)) {
    const place = (m) => TAVERNE.ORDRE.indexOf(R.rareteAu(m.id, m.grade)), rang = (m) => { const k = p.equipe.indexOf(m.id); return k < 0 ? p.equipe.length : k; };
    return [...gens].sort((a, b) => rang(a) - rang(b) || place(b) - place(a) || b.niveau - a.niveau);
  }
  /** Ce qui change dans ses forces : [['Attaque', 120, 144], ...]. */
  function gains(m, cle) { const avant = force(m), apres = force({ ...m, fruit: cle }); return FORCES.filter(([k]) => avant[k] !== apres[k]).map(([k, nom]) => [nom, avant[k], apres[k]]); }

  /**
   * @param {{ cle: string, neuf: boolean }} o neuf : il sort d'un coffre a l'instant
   * @param {{ el: Function, vignette: Function, lire: () => object, manger: (id: string) => void, jouer: (son: string) => void }} outils
   * @returns {Promise<string|null>} celui qui l'a mange, ou null s'il reste en reserve
   */
  function ouvrir({ cle, neuf }, { el, vignette, lire, manger, jouer }) {
    return new Promise((fini) => {
      const f = FRUITIER.lire(cle), d = el('dialog', { classe: 'festin', 'data-fruit': cle, 'aria-label': `${f.nom}, fruit du démon` }), mots = el('div', { classe: 'festin-mots' }), vue = el('div', { classe: 'festin-vue', 'aria-hidden': 'true' }, el('i', { classe: 'festin-fruit' })); let qui = null;
      const montrer = (...enfants) => { mots.replaceChildren(...enfants.filter(Boolean)); const b = mots.querySelector('.principal, .festin-gens button'); if (b) b.focus({ preventScroll: true }); };
      const bouton = (texte, clic, classe = '') => el('button', { classe, clic }, texte), portrait = (m, l, h) => vignette(EVOLUTIONS.image(m), l, h);
      const regle = () => el('p', { classe: 'festin-effet' }, el('b', {}, f.role), effetDe(cle));

      function presenter() {
        const n = FRUITIER.candidats(lire()).length;
        montrer(el('p', { classe: 'festin-titre' }, neuf ? 'Un fruit du démon !' : 'Fruit du démon'), el('h2', {}, f.nom), el('p', {}, `${f.texte} Celui ${f.de}. Il n'y en a qu'un.`), regle(),
          el('p', { classe: 'festin-prix' }, n ? 'Une seule personne peut le manger, pour toujours. Elle ne saura plus nager.' : 'Tout ton équipage a déjà un fruit : un second le tuerait. Garde-le pour quelqu\'un d\'autre.'),
          el('div', { classe: 'rangee' }, n ? bouton('Choisir qui le mange', choisir, 'principal') : null, bouton(neuf ? 'Le garder pour plus tard' : 'Fermer', () => d.close(), n ? '' : 'principal')));
      }
      function choisir() {
        const l = ranger(lire()), liste = el('ul', { classe: 'festin-gens' }, ...l.map((m) => { const soin = SOIGNEURS.de(m.id); return el('li', { 'data-nom': m.id }, el('button', { 'data-mange': m.id, clic: () => confirmer(m.id) }, portrait(m, 58, 56), el('b', {}, nomDe(m.id)), el('small', {}, `niv. ${m.niveau}${soin ? ', soigneur' : ''}`))); })), personne = el('p', { hidden: true, role: 'status' }, 'Personne ne porte ce nom ici.');
        const champ = l.length > BEAUCOUP ? el('input', { type: 'search', classe: 'chercher', placeholder: 'Un nom...', 'aria-label': 'Chercher quelqu\'un par son nom', autocomplete: 'off', spellcheck: 'false' }) : null;
        if (champ) champ.addEventListener('input', () => { const t = simple(champ.value); let vus = 0; [...liste.children].forEach((li) => { li.hidden = !simple(nomDe(li.dataset.nom)).includes(t); if (!li.hidden) vus += 1; }); personne.hidden = vus > 0; });
        montrer(el('div', { classe: 'festin-tete' }, el('h2', {}, 'Qui le mange ?'), champ), el('p', {}, 'Ceux qui ont déjà un fruit ne sont pas là : un second les tuerait. Seul Barbe Noire en porte deux.'), liste, personne, el('div', { classe: 'rangee' }, bouton('Retour', presenter)));
      }
      function confirmer(id) {
        const m = P.membre(lire(), id), l = gains(m, cle);
        montrer(el('p', { classe: 'festin-titre' }, 'C\'est pour toujours'), el('div', { classe: 'festin-lui' }, portrait(m, 120, 120), el('div', {}, el('h2', {}, nomDe(id)), regle(), l.length ? el('p', { classe: 'festin-gains' }, ...l.map(([nom, a, b]) => el('span', {}, `${nom} `, el('b', {}, `${a} → ${b}`)))) : null)),
          el('p', { classe: 'festin-prix' }, 'Le fruit disparaît. Impossible de revenir en arrière ou de le donner à quelqu\'un d\'autre.'),
          el('div', { classe: 'rangee' }, bouton('Le manger', () => avaler(id), 'principal'), bouton('Choisir quelqu\'un d\'autre', choisir)));
      }
      function avaler(id) {
        if (qui) return; qui = id; manger(id); jouer('victoire'); const m = P.membre(lire(), id); d.classList.add('mange'); vue.append(el('div', { classe: 'festin-mangeur' }, portrait(m, 400, 440)));
        montrer(el('p', { classe: 'festin-titre' }, 'Un nouveau pouvoir s\'éveille'), el('h2', {}, nomDe(id)), el('p', {}, `Le ${f.nom} a trouvé quelqu\'un, pour toujours. Attention à l\'eau, maintenant.`), regle(), el('div', { classe: 'rangee' }, bouton('Continuer', () => d.close(), 'principal')));
      }
      d.append(vue, mots); d.addEventListener('close', () => { d.remove(); fini(qui); }, { once: true });
      document.getElementById('cadre').append(d); d.showModal(); presenter(); if (neuf) jouer('cran_souverain');
    });
  }

  return { ranger, gains, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'));
if (typeof module !== 'undefined') module.exports = FESTIN;
