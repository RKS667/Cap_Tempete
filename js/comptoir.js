// Ecran de la taverne : la grande salle et ceux qui pourraient se lever, leurs chances, les garanties, les contrats, et le comptoir ou l'on paie une tournee.
// Regles du tirage : taverne.js. Mise en scene : tirage.js. Les trois devant le feu : vitrine.js.
var COMPTOIR = (function (D, T, C, AFFICHE, VITRINE, N, LEXIQUE, DIVINS, NOUVEAUTES) {
  'use strict';

  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const { pourcent } = T;
  /** Combien de tournees avant une garantie. */
  const echeance = (n) => (n <= 1 ? 'à la prochaine tournée' : `d'ici ${n} tournées`);

  /** Le gros bouton dore : les chopes, le nombre, le prix. */
  function boutonTournee(el, p, n, payer) {
    const { ecus, offertes, possible } = T.devis(p, n), manque = ecus - p.ecus;
    return el('button', { classe: `dore tournee${n > 1 ? ' dix' : ''}`, disabled: !possible, 'data-tournees': n, clic: () => payer(n) }, el('span', { classe: 'tournee-chopes', 'aria-hidden': 'true' }, ...Array.from({ length: n > 1 ? 3 : 1 }, () => el('i'))), el('b', {}, n > 1 ? 'Dix tournées' : 'Une tournée'),
      possible ? el('span', { classe: 'tournee-prix' }, offertes ? el('span', { classe: 'offerte' }, ecus ? pluriel(offertes, 'offerte') : offertes > 1 ? 'offertes' : 'offerte') : null, ecus ? el('span', { classe: 'ecus' }, `${ecus} berrys`) : null) : el('span', { classe: 'tournee-prix' }, el('small', {}, `Il manque ${manque} berrys`)));
  }

  const UN = { recrue: 'une Recrue', veteran: 'un Vétéran', elite: 'une Élite', legende: 'une Légende', souverain: 'un Souverain' };
  const ASSUREE = { elite: 'Élite assurée', legende: 'Légende assurée', souverain: 'Souverain assuré' };
  /** Une rarete : ses etoiles, sa chance, et la jauge qui se remplit jusqu'a sa garantie. Un clic la montre devant le feu. */
  function rarete(el, r, reste, montrer, plus) {
    const total = T.GARANTIES[r.cle];
    return el('li', { style: `--halo:${r.couleur}`, classe: `${r.part ? '' : 'exclu'}${reste === 1 ? ' proche' : ''}` }, el('button', { classe: 'nu', 'data-taux': r.cle, 'aria-pressed': 'false', title: `Voir ${r.qui.length} personnages`, clic: () => montrer(r.cle) }, el('b', {}, r.nom), AFFICHE.etoiles(el, r.etoiles), el('strong', {}, r.part ? pourcent(r.part) : 'exclu'),
      total ? el('span', { classe: 'xp' }, el('i', { style: `width:${Math.round((total - reste + 1) / total * 100)}%` })) : null, total ? el('small', {}, `${ASSUREE[r.cle]} ${echeance(reste)}`) : null, plus ? el('small', {}, `Ton navire : ${pourcent(plus)} d'en voir une en plus`) : null));
  }

  const RAISON = (q) => `${q.nouveau ? 'Pas encore à bord.' : 'Déjà à bord : il donnerait des pièces d\'évolution.'}${q.sorti ? '' : ' Jamais sorti à la taverne : il se lève plus souvent.'}`;
  /** Tous ceux qui peuvent se lever, une rarete a la fois, avec leur chance exacte. */
  function ouvrirTaux(el, vignette, p, depart) {
    const l = T.taux(p), liste = el('ul', { classe: 'chances', tabindex: '0' }), resume = el('p', { role: 'status' });
    const etiquette = (q) => (q.nouveau ? null : el('i', { classe: 'abord' }, 'à bord'));
    const bandeau = (id) => (DIVINS.est(id) ? el('em', { classe: 'bandeau-divin', title: DIVINS.CLASSE.texte }, DIVINS.CLASSE.nom) : null);
    const ligne = (q) => el('li', { classe: q.nouveau ? '' : 'connu', title: RAISON(q) }, vignette(q.id, 54, 54, 'tete'), el('b', {}, D.PERSOS[q.id].nom, bandeau(q.id)), el('span', {}, el('strong', {}, q.part ? pourcent(q.part) : 'exclu'), etiquette(q)));
    const montrer = (cle) => {
      const r = l.find((x) => x.cle === cle), n = r.qui.filter((q) => !q.nouveau).length; d.style.setProperty('--halo', r.couleur); onglets.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rarete === cle)));
      resume.textContent = `${r.part ? `${pourcent(r.part)} de chances de voir se lever ${UN[cle]}.` : 'Personne de ce rang à la prochaine tournée : mieux est assuré.'} ${pluriel(r.qui.length, 'personnage')}, dont ${n} à bord.`; liste.replaceChildren(...r.qui.map(ligne)); liste.scrollTop = 0;
    };
    const onglets = l.map((r) => el('button', { classe: 'option', style: `--halo:${r.couleur}`, 'data-rarete': r.cle, clic: () => montrer(r.cle) }, el('b', {}, r.nom), el('span', {}, r.part ? pourcent(r.part) : 'exclu')));
    const d = el('dialog', { classe: 'aide qui-se-leve', 'aria-label': 'Qui peut se lever' }, el('header', {}, el('h2', { tabindex: '-1', autofocus: true }, 'Qui peut se lever'), el('button', { classe: 'principal', clic: () => { d.close(); d.remove(); } }, 'Fermer')), el('p', {}, 'Chances exactes de ta prochaine tournée. Ceux que la taverne ne t\'a pas encore donnés se lèvent plus souvent. Qui viendra est écrit d\'avance : changer d\'équipe n\'y change rien.'), el('div', { classe: 'onglets-taux', role: 'group', 'aria-label': 'Rareté' }, ...onglets), resume, liste);
    d.addEventListener('cancel', () => setTimeout(() => d.remove())); document.getElementById('cadre').append(d); d.showModal(); montrer(depart || l.find((r) => r.part).cle); return d;
  }

  function contrat(el, a, paie, annonces) {
    const c = C.lire(a), bloque = c.annonces && !annonces;
    return el('li', { classe: 'contrat' }, el('h3', {}, c.nom), el('p', {}, bloque ? 'Active « Coups annoncés » dans les réglages du menu pour l\'avancer.' : c.texte), el('span', { classe: 'xp' }, el('i', { style: `width:${Math.round(c.fait / c.but * 100)}%` })),
      el('span', { classe: 'contrat-pied' }, el('b', {}, `${c.fait} sur ${c.but}`), el('span', { classe: 'ecus', role: 'img', title: 'Berrys gagnés', 'aria-label': `${paie.ecus} berrys` }, String(paie.ecus)), el('span', { classe: 'planches', role: 'img', title: 'Planches gagnées', 'aria-label': pluriel(paie.planches, 'planche') }, String(paie.planches))));
  }

  /** Sous les trois : qui est au milieu, sa rarete, sa chance, et de quoi voir les autres. */
  function plaque(el, r, lui, { tourner, ouvrir }) {
    const nom = D.PERSOS[lui.id].nom, fleche = (pas, mot) => el('button', { classe: `vedette-fleche${pas > 0 ? ' droite' : ''}`, 'aria-label': mot, title: mot, 'data-tourner': pas, clic: () => tourner(pas) });
    return [fleche(-1, 'Les précédents'), el('div', { classe: 'vedette-mots' }, el('b', {}, nom, NOUVEAUTES.duMoment() === lui.id ? el('em', { classe: 'bandeau-semaine', title: 'Il sort plus souvent cette semaine, et c\'est lui le boss de la semaine.' }, 'Cette semaine') : null), el('span', {}, AFFICHE.etoiles(el, r.etoiles), el('em', {}, r.nom), el('strong', {}, lui.part ? pourcent(lui.part) : 'exclu'), lui.nouveau ? null : el('i', {}, 'à bord'))), fleche(1, 'Les suivants'), el('button', { classe: 'petit vedette-tous', clic: () => ouvrir(r.cle) }, `Voir ${r.qui.length} visages et leurs chances`)];
  }

  /** @param {{ vignette: Function, planche: Function, calme: boolean, annonces: boolean, payer: (n: number) => void }} outils */
  function creer(el, p, { vignette, planche, calme, annonces, payer }) {
    const l = T.taux(p), reste = T.avantGarantie(p), paie = C.paie(p.contrats.faits), ouvrir = (cle) => ouvrirTaux(el, vignette, p, cle), vedette = el('div', { classe: 'vedette' });
    const lignes = el('ul', { classe: 'taux' }, ...[...l].reverse().map((r) => rarete(el, r, reste[r.cle], (cle) => salle.choisir(cle), r.cle === 'legende' && N.attrait(p))));
    const surChange = (r, lui) => { const a = document.activeElement, f = vedette.contains(a) && (a.dataset.tourner ? `[data-tourner="${a.dataset.tourner}"]` : '.vedette-tous'); vedette.style.setProperty('--halo', r.couleur); vedette.replaceChildren(...plaque(el, r, lui, { tourner: (pas) => salle.tourner(pas), ouvrir })); if (f) vedette.querySelector(f).focus({ preventScroll: true }); lignes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.taux === r.cle))); };
    const salle = VITRINE.creer(l, { el, planche, calme, tour: p.comptoir.tournees, surChange });
    const zinc = el('div', { classe: 'zinc' }, el('p', {}, `Offre à boire : quelqu'un se lèvera pour te suivre, au niveau ${T.niveauDe(p)}.`), boutonTournee(el, p, 1, payer), boutonTournee(el, p, T.DIX, payer), el('p', {}, 'Déjà à bord ? Tu gagnes des pièces d\'évolution.'));
    zinc.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }); // Entree tenue ne vide pas la bourse
    return el('section', { classe: 'page taverne' }, salle.toile,
      el('aside', { classe: 'ardoise salle-chances' }, el('h2', {}, 'Qui va se lever ?'), lignes), vedette,
      el('div', { classe: 'mur' }, el('aside', { classe: 'ardoise affichage' }, el('h2', {}, 'Contrats du comptoir'), el('ul', { classe: 'contrats' }, ...p.contrats.actifs.map((a) => contrat(el, a, paie, annonces)))),
        el('button', { classe: 'petit lexique-ouvrir', title: 'Ce que vaut chaque rareté et chaque sous-classe', clic: () => LEXIQUE.ouvrir({ el, vignette }) }, 'Raretés')),
      zinc);
  }

  return { pourcent, echeance, creer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof TAVERNE !== 'undefined' ? TAVERNE : require('./taverne.js'), typeof CONTRATS !== 'undefined' ? CONTRATS : require('./contrats.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'), typeof VITRINE !== 'undefined' ? VITRINE : require('./vitrine.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof LEXIQUE !== 'undefined' ? LEXIQUE : require('./lexique.js'), typeof DIVINS !== 'undefined' ? DIVINS : require('./divins.js'), typeof NOUVEAUTES !== 'undefined' ? NOUVEAUTES : require('./nouveautes.js'));
if (typeof module !== 'undefined') module.exports = COMPTOIR;
