// L'avis de recherche d'un joueur du classe : son affiche, montree avant un duel, au classement et sur sa page ; et la page « Mon affiche », ou il la compose.
// Ce qu'elle dit vient de CLASSE.carte (la sienne) ou de CLASSE.lireCarte (celle d'un autre, deja relue).
var AVIS = (function (D, C, P, PRIME, RENOMMEE, FETES, SONS, AURA_OMBRE) {
  'use strict';

  const TAILLES = { petite: [96, 78], moyenne: [186, 154], grande: [270, 226] }; // la photo : largeur et hauteur
  const embleme = (el, cle, classe = '') => el('i', { classe: `rang-emb ${classe}`, 'data-rang': cle, 'aria-hidden': 'true' });
  const nomDuCadre = (rang) => (rang < 0 ? null : C.RANGS[rang].cle);
  /** L'affiche. qui : { nom, pts, carte }. carte : { prime, surnom, cadre, image }. clic : si on peut l'ouvrir. */
  function affiche(el, vignette, { nom, pts, carte }, { taille = 'moyenne', clic = null, titre = '' } = {}) {
    const [l, h] = TAILLES[taille], s = C.situer(pts), surnom = RENOMMEE.surnom(carte.surnom), dit = `${nom}, ${s.titre}, ${PRIME.ecrire(carte.prime)} berrys`;
    return el(clic ? 'button' : 'div', { classe: `wanted ${taille}`, 'data-cadre': nomDuCadre(carte.cadre) || false, ...(carte.rire ? { 'data-or': true } : {}), ...(clic ? { clic, title: titre, 'aria-label': `${titre}. ${dit}`, 'data-ent': 'affiche' } : { role: 'img', 'aria-label': dit }) },
      el('b', { classe: 'avis-titre' }, 'WANTED'), el('span', { classe: 'avis-photo', 'data-rang': s.cle }, carte.image ? el('span', carte.teinte ? { classe: 'halo', style: `--halo: ${carte.teinte}` } : {}, AURA_OMBRE.parer(el, vignette(carte.image, l, h, carte.pose ? 'pose' : 'corps'), carte.teinte)) : el('i', { classe: 'avis-inconnu' }, '?')), embleme(el, s.cle, 'avis-rang'),
      el('b', { classe: `avis-nom${nom.length > 10 ? ' long' : ''}` }, nom), el('span', { classe: 'avis-surnom' }, surnom ? surnom.nom : s.titre), el('span', { classe: 'avis-prime' }, el('b', {}, PRIME.ecrire(carte.prime)), el('small', {}, 'berrys')));
  }
  /** La sienne. */
  const sienne = (p) => { const { nom, pts } = C.lire(p); return { nom: nom || 'Sans nom', pts, carte: C.lireCarte(C.carte(p), Infinity) }; };

  // --- la page « Mon affiche » --------------------------------------------------------------------------
  const MONTRES = 40; // les visages proposes, les plus engages d'abord
  /** Ceux qu'on peut mettre sur son affiche : ceux qu'on engage le plus, puis le reste du bord, les plus rares d'abord. */
  function visages(p) { const l = C.favoris(p).map((x) => x.id).filter((id) => P.possede(p, id)), rang = Object.keys(D.RANGS), reste = p.equipage.map((m) => m.id).filter((id) => !l.includes(id)).sort((a, b) => rang.indexOf(D.PERSOS[b].rarete) - rang.indexOf(D.PERSOS[a].rarete)); return [...l, ...reste].slice(0, MONTRES); }

  /** Ses trois panneaux. changer(partie) : garde le choix et redessine. nommer() : va changer de nom. */
  function page(ctx, p, { changer, nommer }) {
    const { el } = ctx, { vignette } = ctx.moteur(), c = C.lire(p), haut = C.situer(c.haut).rang, ici = C.visage(p).id, fete = FETES.choisie(c.fete, haut);
    const poser = (plus) => { SONS.jouer('affiche'); changer(C.signerAffiche(p, plus)); };
    const surnoms = el('ul', { classe: 'avis-surnoms' }, ...[...(c.titres || []).map(RENOMMEE.surnom).filter(Boolean), ...RENOMMEE.SURNOMS].map((s) => { const oui = RENOMMEE.gagne(s, c), mis = c.surnom === s.cle, la = Math.min(s.but, s.de(c)); return el('li', {}, el('button', { classe: `nu sobriquet${mis ? ' mis' : ''}`, disabled: !oui, 'aria-pressed': String(mis), 'data-surnom': s.cle, clic: () => poser({ surnom: mis ? null : s.cle }) }, el('b', {}, s.nom), el('span', {}, s.texte), oui ? null : el('i', { classe: 'sobriquet-jauge', role: 'img', 'aria-label': `${la} sur ${s.but}` }, el('i', { style: `width:${Math.round(100 * la / s.but)}%` })))); }));
    const tetes = el('ul', { classe: 'avis-visages' }, ...visages(p).map((id) => el('li', {}, el('button', { classe: `nu visage${id === ici ? ' mis' : ''}`, 'aria-pressed': String(id === ici), 'aria-label': D.PERSOS[id].nom, title: D.PERSOS[id].nom, 'data-visage': id, clic: () => poser({ fetiche: id }) }, vignette(P.imageDe(p, id), 62, 62, 'tete')))));
    let arret = () => {}; const fetes = el('ul', { classe: 'avis-fetes' }, ...FETES.LISTE.map((f) => { const oui = f.rang <= haut, mis = f.cle === fete, toile = el('canvas', { width: String(FETES.L / 4), height: String(FETES.H / 4) }); FETES.apercu(toile.getContext('2d'), f.cle); return el('li', {}, el('button', { classe: `nu joie${mis ? ' mis' : ''}`, disabled: !oui, 'aria-pressed': String(mis), 'data-fete': f.cle, title: oui ? f.nom : `Atteins le rang ${C.RANGS[f.rang].nom}`, clic: () => { arret(); poser({ fete: f.cle }); arret = FETES.jouer(ctx.scene, f.cle, 3200); } }, toile, el('b', {}, f.nom), oui ? null : embleme(el, C.RANGS[f.rang].cle))); }));
    return [el('div', { classe: 'avis-gauche' }, affiche(el, vignette, sienne(p), { taille: 'grande' }), nommer && c.nom ? el('button', { classe: 'petit', 'data-ent': 'nom', clic: nommer }, 'Changer de nom') : null),
      el('div', { classe: 'avis-choix ardoise' }, el('section', {}, el('h3', {}, 'Ton surnom'), surnoms), el('section', {}, el('h3', {}, 'Ton visage'), tetes), el('section', {}, el('h3', {}, 'Ta célébration', el('small', {}, 'quand tu gagnes, l\'autre la voit aussi')), fetes))];
  }

  return { affiche, sienne, visages, page };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof CLASSE !== 'undefined' ? CLASSE : require('./classe.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof RENOMMEE !== 'undefined' ? RENOMMEE : require('./renommee.js'), typeof FETES !== 'undefined' ? FETES : require('./fetes.js'), typeof SONS !== 'undefined' ? SONS : null, typeof AURA_OMBRE !== 'undefined' ? AURA_OMBRE : require('./aura_ombre.js'));
if (typeof module !== 'undefined') module.exports = AVIS;
