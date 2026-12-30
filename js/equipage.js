// Page Équipage : les places au combat, la reserve triee, et la carte de celui qu'on regarde.
var EQUIPAGE = (function (D, R, P, EVOLUTIONS, GLISSER, TAVERNE, AFFICHE, SOIGNEURS, FRUITIER, VIVANT, DIVINS, MES_EQUIPES) {
  'use strict';

  const rangDe = (m) => R.rareteAu(m.id, m.grade), place = (cle) => TAVERNE.ORDRE.indexOf(cle); // sa rarete d'aujourd'hui, promotions comprises
  const TRIS = {
    rarete: { nom: 'Rareté', ordre: (a, b) => place(rangDe(b)) - place(rangDe(a)) || (b.stade || 0) - (a.stade || 0) || b.niveau - a.niveau },
    niveau: { nom: 'Niveau', ordre: (a, b) => b.niveau - a.niveau },
    rang: { nom: 'Origine', ordre: (a, b) => place(D.PERSOS[b.id].rarete) - place(D.PERSOS[a.id].rarete) || b.niveau - a.niveau }, // sa rarete au tirage, sans ses promotions
    nom: { nom: 'Nom', ordre: (a, b) => nomDe(a.id).localeCompare(nomDe(b.id), 'fr') },
    recent: { nom: 'Arrivée', ordre: null }, // les derniers venus d'abord
  };
  /** Reglage de depart. choisi : le membre regarde. echange : celui qui attend qu'on lui laisse une place. cherche : ce qu'on tape. etendu : la reserve prend toute la page. */
  const VUE = { choisi: null, filtre: 'tous', tri: 'rarete', echange: null, cherche: '', etendu: false }, BEAUCOUP = 12; // a partir de tant de monde, on peut chercher et etendre

  // --- calculs purs ---------------------------------------------------------------
  const nomDe = (id) => D.PERSOS[id].nom;
  const evolue = (p, m) => P.talentsLibres(m) > 0 || P.promouvable(p, m) || Boolean((P.prochaineEvolution(p, m) || {}).possible);
  const garde = (p, filtre) => (m) => filtre === 'tous' || (filtre === 'evoluer' ? evolue(p, m) : filtre === 'soigneur' ? Boolean(SOIGNEURS.de(m.id)) : D.PERSOS[m.id].style === filtre);
  const aBord = (p) => p.equipage.filter((m) => !p.equipe.includes(m.id));
  /** Membres hors de l'equipe de combat, filtres et tries. */
  const reserve = (p, { filtre, tri }) => { const l = aBord(p).filter(garde(p, filtre)); return TRIS[tri].ordre ? l.sort(TRIS[tri].ordre) : l.reverse(); };
  const simple = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  /** Son nom contient ce qu'on tape, sans regarder accents ni majuscules. */
  const repond = (id, cherche = '') => simple(nomDe(id)).includes(simple(cherche));
  /** Ce qui attend un choix parmi ceux qui se battent. La reserve ne fait pas signe : il y aurait toujours quelqu'un. */
  const aFaire = (p) => p.equipe.map((id) => P.membre(p, id)).flatMap((m) => [P.talentsLibres(m) > 0 && `${m.id}:talent:${P.talentsLibres(m)}`, P.promouvable(p, m) && `${m.id}:grade:${m.grade || 0}`, (P.prochaineEvolution(p, m) || {}).possible && `${m.id}:evolution:${m.stade || 0}`].filter(Boolean));
  /** Filtres utiles, avec leur compte : ceux qui ne montreraient personne disparaissent. */
  const filtres = (p) => [['tous', 'Tous'], ['evoluer', 'À améliorer'], ...Object.entries(D.STYLES).map(([cle, s]) => [cle, s.nom]), ['soigneur', 'Soigneurs']].map(([cle, nom]) => ({ cle, nom, n: aBord(p).filter(garde(p, cle)).length })).filter((f) => f.n > 0 || f.cle === 'tous');
  /** Garde un reglage coherent avec la partie : filtre vide ou membre parti reviennent au depart. */
  function accorder(p, vue) {
    const filtre = filtres(p).some((f) => f.cle === vue.filtre) ? vue.filtre : 'tous', choisi = P.possede(p, vue.choisi) ? vue.choisi : p.equipe[0], echange = P.possede(p, vue.echange) && !p.equipe.includes(vue.echange) ? vue.echange : null;
    return { ...VUE, ...vue, filtre, choisi, echange };
  }

  // --- ecran ------------------------------------------------------------------------
  const part = (m) => (m.niveau >= P.NIVEAU_MAX ? 1 : Math.min(1, m.xp / P.xpPour(m.niveau)));
  const milliers = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  /** Son experience, en chiffres : ce qu'il a, sur ce qu'il lui faut pour le niveau suivant. */
  const direXp = (m) => (m.niveau >= P.NIVEAU_MAX ? 'Niveau maximum' : `${milliers(m.xp)} / ${milliers(P.xpPour(m.niveau))} XP`);

  /** Sa trousse de soigneur ou son soleil de divin, a poser sur son image. null pour les autres. */
  function insigne(el, id) { const x = SOIGNEURS.insigne(id); return x && el('i', { classe: `insigne ${x.classe}`, title: x.nom }); }
  /** Quelqu'un dans une reserve : sa tete, ses etoiles, son nom, son niveau. L'entrainement s'en sert aussi. */
  function tuile({ el, moteur }, m, { choisi = false, clic, dit }) {
    const r = TAVERNE.RARETES[rangDe(m)];
    return el('li', { 'data-nom': m.id }, el('button', { classe: `tuile de-${rangDe(m)}` + (choisi ? ' choisi' : ''), style: `--style:${D.STYLES[D.PERSOS[m.id].style].couleur};--rarete:${r.couleur}`, 'data-membre': m.id, title: `${nomDe(m.id)}, ${r.nom}`, 'aria-label': dit, clic }, moteur().vignette(EVOLUTIONS.image(m), 66, 58), AFFICHE.etoiles(el, r.etoiles), el('b', {}, nomDe(m.id)), el('small', {}, String(m.niveau)), insigne(el, m.id)));
  }

  /**
   * ctx : { el, moteur }. p : la partie. vue : le reglage accorde. carte : la carte du membre choisi. liens : la ligne des liens.
   * gestes : { choisir(id), regler(champs), prendre(sortant), mener(id), deposer(id, sur), former(), equipes(), portraits(), fruit(cle) }. Glisser quelqu'un a la souris le pose : voir GLISSER.
   */
  function creer(ctx, p, vue, carte, liens, gestes) {
    const { el } = ctx, rarete = (m) => TAVERNE.RARETES[rangDe(m)], style = (m) => `--style:${D.STYLES[D.PERSOS[m.id].style].couleur};--rarete:${rarete(m).couleur}`, attend = vue.echange !== null, etoiles = (m) => AFFICHE.etoiles(el, rarete(m).etoiles);
    const cede = (id) => P.remplacer(p, id, vue.echange) !== p, serres = attend && !p.equipe.every(cede), rival = attend && DIVINS.rival(p.equipe, vue.echange), pris = attend && P.double(p, p.equipe, vue.echange); // pris : les deux se battent deja ensemble, sous une seule forme ; serres : deja deux Souverains, l'un des deux doit sortir ; rival : deja un divin, c'est lui qui sort
    const dire = (m) => `${nomDe(m.id)}, ${rarete(m).nom}, ${SOIGNEURS.metier(m.id)}, niveau ${m.niveau}` + (evolue(p, m) ? ', peut évoluer' : '');
    const jauge = (m) => el('span', { classe: 'xp', title: direXp(m) }, el('i', { style: `transform:scaleX(${part(m)})` }));

    function poste(id, k) {
      if (!id) return el('li', { classe: 'poste vide' }, 'Place libre');
      const m = P.membre(p, id), mene = k === 0, agir = () => (attend ? gestes.prendre(id) : gestes.choisir(id));
      const face = el('button', { classe: 'poste-face' + (vue.choisi === id ? ' choisi' : ''), disabled: attend && !cede(id), style: style(m), 'data-membre': id, 'aria-label': attend ? `${nomDe(vue.echange)} prend la place de ${nomDe(id)}` : dire(m), clic: agir }, VIVANT.creer(EVOLUTIONS.image(m), ...(vue.etendu && aBord(p).length > BEAUCOUP ? [64, 60] : [176, 178]), k, { el, vignette: ctx.moteur().vignette, planche: ctx.moteur().planche, calme: document.documentElement.dataset.animations === 'calmes' }), el('span', { classe: 'plaque' }, etoiles(m), el('b', {}, nomDe(id)), el('small', {}, !attend ? `niv. ${m.niveau}` : cede(id) ? 'laisse sa place' : 'reste'), jauge(m)), insigne(el, m.id));
      if (evolue(p, m)) face.classList.add('evolue');
      return el('li', { classe: 'poste' }, face, el('button', { classe: 'meneur', 'aria-pressed': String(mene), 'data-meneur': id, title: mene ? 'C\'est lui qu\'on voit marcher sur les îles.' : `Mettre ${nomDe(id)} en tête : c'est lui qu'on verra marcher sur les îles.`, clic: () => gestes.mener(id) }, mene ? 'En tête' : 'Mettre en tête'));
    }
    const bouton = (champ, cle, texte) => el('button', { 'aria-pressed': String(vue[champ] === cle), 'data-reglage': `${champ}-${cle}`, clic: () => gestes.regler({ [champ]: cle }) }, texte);

    const postes = Array.from({ length: P.TAILLE_EQUIPE }, (_, k) => poste(p.equipe[k], k)), dispo = reserve(p, vue), n = aBord(p).length;
    const suivant = Object.keys(TRIS)[(Object.keys(TRIS).indexOf(vue.tri) + 1) % Object.keys(TRIS).length], liste = el('ul', { classe: 'reserve' }, ...dispo.map((m) => tuile(ctx, m, { choisi: vue.choisi === m.id, dit: dire(m), clic: () => gestes.choisir(m.id) }))), personne = el('p', { classe: 'reserve-vide', role: 'status' }, 'Personne ne porte ce nom ici.');
    const trier = (cherche) => { let vus = 0; [...liste.children].forEach((li) => { li.hidden = !repond(li.dataset.nom, cherche); if (!li.hidden) vus++; }); personne.hidden = vus > 0; };
    function champ() {
      const c = el('input', { type: 'search', classe: 'chercher', placeholder: 'Un nom...', 'aria-label': 'Chercher quelqu\'un par son nom', 'data-reglage': 'cherche', value: vue.cherche, autocomplete: 'off', spellcheck: 'false' });
      c.addEventListener('input', () => { trier(c.value); gestes.chercher(c.value); }); c.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || c.value) e.stopPropagation(); }); return c; // les raccourcis du jeu ne lisent pas ce qu'on tape ; Echap vide le champ, puis ramene au jeu
    }
    const outils = n > 1 ? el('div', { classe: 'reserve-outils' }, n > BEAUCOUP ? champ() : null, el('div', { role: 'group', 'aria-label': 'Montrer' }, ...filtres(p).map((f) => bouton('filtre', f.cle, f.nom))),
      el('button', { classe: 'tri', 'data-reglage': 'tri', title: `Trier par : ${TRIS[suivant].nom.toLowerCase()}`, clic: () => gestes.regler({ tri: suivant }) }, el('small', {}, 'Tri'), TRIS[vue.tri].nom), n > BEAUCOUP ? el('button', { classe: 'etendre', 'data-reglage': 'etendu', 'aria-pressed': String(vue.etendu), clic: () => gestes.regler({ etendu: !vue.etendu }) }, vue.etendu ? 'Réduire' : 'Tout voir') : null) : null;
    if (n > BEAUCOUP) trier(vue.cherche); else personne.hidden = true;
    const page = el('section', { classe: 'page equipage' + (attend ? ' echange' : '') + (vue.etendu && n > BEAUCOUP ? ' etendue' : '') },
      el('div', { classe: 'effectif' },
        el('div', { classe: 'effectif-tete' }, attend ? el('h2', {}, pris ? `${nomDe(pris)} est déjà avec ${nomDe(vue.echange)} : il sort ?` : rival ? `Un seul Divin par équipe : ${nomDe(rival)} laisse sa place à ${nomDe(vue.echange)} ?` : serres ? `Deux Souverains au plus. Lequel cède sa place à ${nomDe(vue.echange)} ?` : `Qui laisse sa place à ${nomDe(vue.echange)} ?`)
          : el('button', { classe: 'preparer', 'data-ico': 'formation', 'data-action': 'formation', title: 'Choisir où chacun se place au début des combats', clic: gestes.former }, 'Préparer les combats', el('small', {}, `${p.equipe.length} sur ${P.TAILLE_EQUIPE} au combat`)), attend ? null : el('button', { classe: 'preparer', 'data-ico': 'equipes', 'data-action': 'equipes', title: 'Enregistrer une équipe, ou en reprendre une', clic: gestes.equipes }, 'Mes équipes', el('small', {}, `${MES_EQUIPES.compte(p)} sur ${MES_EQUIPES.TOTAL}`)), attend ? null : el('button', { classe: 'preparer', 'data-ico': 'portraits', 'data-action': 'portraits', title: 'Tous ceux que tu as croisés, et leur histoire', clic: gestes.portraits }, 'Portraits', el('small', {}, `${P.croises(p).length} sur ${D.JOUABLES.length}`)), attend ? el('button', { clic: () => gestes.regler({ echange: null }) }, 'Annuler') : liens, ...(attend ? [] : FRUITIER.enReserve(p).map((cle) => el('button', { classe: 'fruit-garde', 'data-fruit': cle, title: `${FRUITIER.lire(cle).nom} : choisir qui le mange`, 'aria-label': `${FRUITIER.lire(cle).nom}, fruit du démon : choisir qui le mange`, clic: () => gestes.fruit(cle) }, el('i', { classe: 'festin-fruit' }))))),
        el('ul', { classe: 'postes' }, ...postes)),
      el('div', { classe: 'couchettes ardoise' }, el('div', { classe: 'effectif-tete' }, el('h2', {}, `Réserve : ${n}`), outils),
        n ? el('div', { classe: 'reserve-cadre' }, liste, personne) : el('p', { classe: 'reserve-vide' }, 'Paie une tournée à la taverne : quelqu\'un se lèvera pour te suivre.')),
      el('div', { classe: 'fiche-membre' }, carte));
    GLISSER.brancher(page, { portrait: (id) => el('div', {}, ctx.moteur().vignette(EVOLUTIONS.image(P.membre(p, id)), 120, 122)), utile: (id, sur) => P.deposer(p, id, sur) !== p, poser: gestes.deposer }); return page;
  }

  /** Ce que demande un sacre qui passe par un exploit : le niveau, puis les etages d'Impel Down ou l'ile a gagner, tant qu'il en manque. Une ligne, pas plus : la carte est deja pleine. */
  const epreuves = (m, { niveau, epreuve: { genre, faits, but, lieu } }) => `Souverain : ${[m.niveau < niveau ? `niv. ${niveau}` : null, faits >= but ? null : genre === 'ile' ? `gagner ${lieu}` : `Impel Down ${faits}/${but}`].filter(Boolean).join(', ')}`;
  /** La meme chose en une phrase entiere, sous le doigt ou la souris. */
  const exigence = ({ niveau, epreuve: { genre, but, lieu } }) => (genre === 'ile' ? `Il faut le niveau ${niveau}, et avoir gagné ${lieu}.` : `Il faut le niveau ${niveau}, et ${but} étages du donjon d'Impel Down pris en une seule descente.`);

  return { epreuves, exigence, VUE, TRIS, rangDe, reserve, repond, aFaire, filtres, accorder, milliers, direXp, tuile, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof GLISSER !== 'undefined' ? GLISSER : require('./glisser.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'), typeof FRUITIER !== 'undefined' ? FRUITIER : require('./fruitier.js'), typeof VIVANT !== 'undefined' ? VIVANT : require('./vivant.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof MES_EQUIPES !== 'undefined' ? MES_EQUIPES : require('./mes_equipes.js'));
if (typeof module !== 'undefined') module.exports = EQUIPAGE;
