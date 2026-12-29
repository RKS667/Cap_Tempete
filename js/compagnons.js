// La page « Maitrise » : tout l'equipage a gauche, et a droite les trois defis de celui qu'on regarde, sa couleur et sa pose. Regles : exploits.js.
var COMPAGNONS = (function (D, P, EXPLOITS, LOGPOSE) {
  'use strict';

  let vu = null; // celui qu'on regarde, garde tant que le jeu est ouvert
  /** outils : { vignette, retour, changer(partie), choisir() }. choisir : redessine la page. */
  function page(el, p, { vignette, retour, changer, choisir }) {
    const faits = (m) => EXPLOITS.defis(p, m).filter((d) => d.reussi).length, gens = [...p.equipage].map((m) => ({ m, n: faits(m) })).sort((a, b) => Number(p.equipe.includes(b.m.id)) - Number(p.equipe.includes(a.m.id)) || b.n - a.n || LOGPOSE.cranDe(b.m.id) - LOGPOSE.cranDe(a.m.id)); if (!vu || !P.possede(p, vu)) vu = p.equipe[0];
    const m = P.membre(p, vu), l = EXPLOITS.defis(p, m), t = EXPLOITS.tenue(p, vu), gagne = (cle) => l.find((d) => d.cle === cle).reussi, nom = D.PERSOS[vu].nom, teinte = EXPLOITS.teinte(t.couleur);
    const carte = ({ m: x, n }) => el('button', { classe: `comp-gars rang${LOGPOSE.cranDe(x.id)}${x.id === vu ? ' choisi' : ''}`, 'aria-pressed': String(x.id === vu), 'data-comp': x.id, title: `${D.PERSOS[x.id].nom} : ${n} sur 3`, clic: () => { vu = x.id; choisir(); } }, vignette(P.imageDe(p, x.id), 58, 58, 'tete'), el('span', { 'aria-hidden': 'true' }, ...[0, 1, 2].map((k) => el('i', { classe: k < n ? 'plein' : '' }))));
    const defi = (d) => el('li', { classe: d.reussi ? 'reussi' : '' }, el('div', {}, el('b', {}, d.nom), el('span', {}, d.texte)), el('span', { classe: 'xp', role: 'img', 'aria-label': `${d.fait} sur ${d.but}` }, el('i', { style: `width:${Math.round(100 * d.fait / d.but)}%` })), el('strong', {}, d.reussi ? 'Réussi' : `${d.fait} / ${d.but}`), el('em', {}, d.prix));
    const pastille = ([cle, c]) => el('button', { classe: `nu comp-teinte${t.couleur === cle ? ' mise' : ''}`, 'aria-pressed': String(t.couleur === cle), 'aria-label': c.nom, title: c.ou ? `${c.nom} : va au bout de ${c.ou} avec ${nom}` : c.nom, disabled: !EXPLOITS.teint(p, m, cle), 'data-couleur': cle, style: `--teinte: ${c.teinte}`, clic: () => changer(EXPLOITS.porter(p, vu, { couleur: t.couleur === cle ? null : cle })) });
    return el('section', { classe: 'page horizon compagnons', style: '--vue: url(../assets/scenes/baratie_pont.jpg)' }, el('div', { classe: 'comp-liste ardoise' }, el('h2', {}, 'La maîtrise'), el('p', {}, 'Rien de tout cela ne rend plus fort : c\'est pour le style.'), el('div', { classe: 'comp-gens' }, ...gens.map(carte))),
      el('div', { classe: 'comp-lui' }, el('span', { classe: `comp-corps${teinte ? ' halo' : ''}`, style: teinte ? `--halo: ${teinte}` : '' }, vignette(P.imageDe(p, vu), 300, 330, t.pose ? 'pose' : 'corps')), el('h2', {}, nom), el('p', {}, gagne('titre') ? EXPLOITS.titre(vu) : `Niveau ${m.niveau}`)),
      el('div', { classe: 'comp-feuille' }, el('ol', {}, ...l.map(defi)), el('div', { classe: 'comp-tenue' }, el('h3', {}, 'Sa couleur'), el('div', {}, ...Object.entries(EXPLOITS.COULEURS).map(pastille)), el('p', {}, gagne('couleur') ? 'Elle se voit ici, et en combat en rendu HD.' : 'À gagner avec « Le geste sûr ».'), el('button', { classe: 'petit', 'aria-pressed': String(t.pose), disabled: !gagne('pose'), 'data-pose': vu, clic: () => changer(EXPLOITS.porter(p, vu, { pose: !t.pose })) }, t.pose ? 'Revenir au repos' : 'Prendre la pose')), el('div', { classe: 'rangee' }, el('button', { clic: retour }, 'Retour'))));
  }
  return { page };
})(DONNEES, PARTIE, EXPLOITS, LOGPOSE);
