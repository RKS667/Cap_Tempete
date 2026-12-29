// La page « Pavillons » : tous les drapeaux a gauche, et a droite celui qu'on regarde, avec ceux de cet equipage qu'on a a bord. Regles : drapeaux.js.
var PANNEAUX = (function (D, P, N, DRAPEAUX) {
  'use strict';

  let vu = null; // celui qu'on regarde, garde tant que le jeu est ouvert
  const TOILE = { l: 26, h: 18, bord: 3 }, OMBRE = '#4a3d31', CREUX = '#6d5b48';
  /** Le drapeau, dessine case par case : tissu, ombre du mat, signe. gagne : faux, il reste en toile brute. */
  function dessiner({ fond, ton, grille }, gagne = true) {
    const t = document.createElement('canvas'); t.width = TOILE.l; t.height = TOILE.h; t.className = 'pixel'; const c = t.getContext('2d'); c.fillStyle = gagne ? fond : OMBRE; c.fillRect(0, 0, TOILE.l, TOILE.h);
    c.fillStyle = 'rgba(10, 6, 14, .28)'; c.fillRect(0, 0, TOILE.bord, TOILE.h); c.fillRect(0, TOILE.h - 1, TOILE.l, 1); c.fillStyle = 'rgba(255, 255, 255, .16)'; c.fillRect(TOILE.bord, 0, TOILE.l - TOILE.bord, 1); [9, 17].forEach((x) => { c.fillStyle = 'rgba(255, 255, 255, .06)'; c.fillRect(x, 0, 3, TOILE.h); c.fillStyle = 'rgba(0, 0, 0, .09)'; c.fillRect(x + 3, 0, 2, TOILE.h); });
    c.fillStyle = gagne ? ton : CREUX; grille.split(' ').forEach((ligne, y) => [...ligne].forEach((v, x) => { if (v === '1') c.fillRect(9 + x, 5 + y - 1, 1, 1); })); return t;
  }
  /** Quatre des siens a mettre dans l'equipe : les plus haut niveau, tant que l'equipe reste permise. null si l'on n'en a pas assez. */
  function composer(p, cle) {
    const l = DRAPEAUX.membres(cle).filter((id) => P.possede(p, id)).map((id) => P.membre(p, id)).sort((a, b) => b.niveau - a.niveau).map((m) => m.id);
    const ids = l.reduce((pris, id) => (pris.length < DRAPEAUX.MEMBRES && P.permise(p, [...pris, id]) ? [...pris, id] : pris), []); return ids.length < DRAPEAUX.MEMBRES ? null : ids;
  }
  /** outils : { vignette, retour, changer(partie), choisir() }. choisir : redessine la page. */
  function page(el, p, { vignette, retour, changer, choisir }) {
    const eus = DRAPEAUX.eus(p); if (!DRAPEAUX.lire(vu)) vu = eus[0] || DRAPEAUX.LISTE[0].cle; const x = DRAPEAUX.lire(vu), gagne = eus.includes(vu), hisse = N.livree(p).embleme === vu, equipe = composer(p, vu), gens = DRAPEAUX.membres(vu), abord = gens.filter((id) => P.possede(p, id)).length;
    const memes = equipe && equipe.every((id) => p.equipe.includes(id)) && p.equipe.length === equipe.length;
    const tuile = (d) => el('button', { classe: `pav-un${eus.includes(d.cle) ? ' gagne' : ''}${d.cle === vu ? ' choisi' : ''}`, 'aria-pressed': String(d.cle === vu), 'data-pav': d.cle, 'aria-label': `${d.lien}, ${eus.includes(d.cle) ? 'gagné' : 'à gagner'}`, clic: () => { vu = d.cle; choisir(); } }, dessiner(d, eus.includes(d.cle)), el('span', {}, d.lien));
    const tete = (id) => { const la = P.possede(p, id); return el('li', { classe: la ? '' : 'absent', title: la ? D.PERSOS[id].nom : `${D.PERSOS[id].nom} n'est pas à bord` }, vignette(la ? P.imageDe(p, id) : id, 54, 54, 'tete')); };
    return el('section', { classe: 'page horizon pavillons', style: '--vue: url(../assets/scenes/logue_place.jpg)' },
      el('div', { classe: 'pav-mur ardoise' }, el('header', {}, el('h2', {}, 'Les pavillons'), el('b', {}, `${eus.length} sur ${DRAPEAUX.LISTE.length}`)), el('div', { classe: 'pav-tous' }, ...DRAPEAUX.LISTE.map(tuile))),
      el('div', { classe: 'pav-feuille' }, el('div', { classe: `pav-grand${gagne ? ' gagne' : ''}` }, dessiner(x, gagne)), el('h2', {}, x.lien), el('p', {}, gagne ? 'Ce drapeau est à toi.' : `${DRAPEAUX.direComment(P.etoile(p, 'bastion'))} avec quatre des leurs dans ton équipe.`), el('h3', {}, `À bord : ${abord} sur ${gens.length}`), el('ul', { classe: 'pav-gens' }, ...gens.map(tete)),
        el('div', { classe: 'rangee' }, gagne ? el('button', { classe: 'principal', disabled: hisse, clic: () => changer(N.peindre(p, 'embleme', vu)) }, hisse ? 'Hissé sur ta voile' : 'Le hisser') : el('button', { classe: 'principal', disabled: !equipe || memes, clic: () => changer({ ...p, equipe }) }, memes ? 'Équipe prête' : equipe ? 'Former l\'équipe' : `Il en faut ${DRAPEAUX.MEMBRES} à bord`), el('button', { clic: retour }, 'Retour'))));
  }
  return { page, dessiner, composer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof DRAPEAUX !== 'undefined' ? DRAPEAUX : require('./drapeaux.js'));
if (typeof module !== 'undefined') module.exports = PANNEAUX;
