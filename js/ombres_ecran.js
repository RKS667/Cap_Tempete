// Ce que l'ecran de Thriller Bark a de particulier : on entre seul, et l'on se fait une equipe avec les ombres des vaincus. Regles : ombres.js. Le reste : serie_ecran.js.
var OMBRES_ECRAN = (function (D, R, P, OMBRES, EVOLUTIONS, DONS, CAUCHEMAR) {
  'use strict';

  const REGLES = [['equipage', 'Un seul des tiens entre. Personne d\'autre ne passe la brume.'], ['sac', `Après chaque victoire, prends l'ombre d'un vaincu : elle se bat pour toi. ${OMBRES.PLACES} au plus.`], ['alerte', 'Une ombre mise K.O. s\'efface. Si vous tombez tous, tout est à refaire.']];
  const MOTS = [
    'La brume se referme derrière toi. Une tombe s\'ouvre, puis se ravise.', 'Ils sortent de terre avec des ombres qui ne sont pas les leurs.', 'Les lumières du manoir s\'allument une par une. Quelqu\'un compte tes pas.', 'Dans le jardin, les peluches se taisent. Ce n\'est pas toi qu\'elles regardent.', 'En haut de l\'escalier, une ombre immense attend, sans personne devant elle.', 'Le pont tient par habitude. Le jour se lève dans une heure.', 'Moria a remis ses ciseaux dans sa ceinture. Il veut la tienne, et il a tout son temps.',
  ];

  const fiche = ({ el, b, vignette, tete, poursuivre, nomDe, parForce, revoir }) => {
    let lui = null; const image = (m) => EVOLUTIONS.image(m), choisi = (p) => (lui && P.possede(p, lui) ? lui : p.equipe[0]);
    const teint = (p, id) => OMBRES.lire(p).finis.includes(id), texteDe = (cle) => DONS.lire(CAUCHEMAR.don(cle)).texte;
    /** Le cauchemar qu'il a deja, et le temps qu'il lui reste ; rien s'il n'en a pas. */
    const hante = (p, id) => { const m = P.membre(p, id), cle = CAUCHEMAR.actif(m); return cle ? `${D.PERSOS[id].nom} l'a encore ${CAUCHEMAR.reste(m)}${cle === CAUCHEMAR.duMoment() ? '' : `, celui d'avant : ${CAUCHEMAR.lire(cle).nom}`}. Le refaire remet 24 h.` : ''; };
    /** L'ombre d'un vaincu, a prendre, a la place d'une autre s'il n'y a plus de place. */
    function carte(p, c, m) {
      const pleine = c.ombres.length >= OMBRES.PLACES, deja = c.ombres.some((o) => o.id === m.id), s = R.statsAuNiveau(m.id, m.niveau, [], m.grade || 0), essai = (q) => q !== p, bouton = (nom, place, classe) => { const q = OMBRES.prendre(p, m.id, place); return b(nom, () => poursuivre(q, 'ombre'), classe, { disabled: !essai(q), title: essai(q) ? '' : 'Ce serait un Souverain de trop' }); };
      return el('article', { classe: 'serie-carte ombre' }, el('span', { classe: 'serie-corps', 'aria-hidden': 'true' }, vignette(image(m), 150, 132)), el('h3', {}, D.PERSOS[m.id].nom), el('p', {}, `${D.RANGS[R.rareteAu(m.id, m.grade || 0)]}. ${Math.round(s.pvMax)} PV, ${Math.round(s.atk)} d'attaque.`),
        pleine && !deja ? el('div', { classe: 'serie-pour' }, el('small', {}, 'À la place de'), el('div', {}, ...c.ombres.map((o) => { const q = OMBRES.prendre(p, m.id, o.id); return el('button', { classe: 'nu', disabled: !essai(q), 'aria-label': `À la place de l'ombre de ${D.PERSOS[o.id].nom}`, title: D.PERSOS[o.id].nom, clic: () => poursuivre(q, 'ombre') }, tete(image(o), D.PERSOS[o.id].rang, 48, 'sombre')); }))) : bouton(deja ? 'Prendre la neuve' : 'Prendre son ombre', null, ''));
    }
    return {
      M: OMBRES, cle: 'ombres', titre: 'Les ombres de Thriller Bark', sorte: 'Dans la brume', bouton: 'Entrer seul', regles: REGLES, zone: (k) => OMBRES.TOURS[k].ou[0], images: (p) => [P.imageDe(p, choisi(p))], entrer: (p) => OMBRES.entrer(p, choisi(p)),
      prix: (p) => [['ombre', 'L\'aura d\'Ombre', `Des flammes noires autour de ${D.PERSOS[choisi(p)].nom}, une fois au bout`, teint(p, choisi(p))], ['cauchemar', CAUCHEMAR.lire(CAUCHEMAR.duMoment()).nom, hante(p, choisi(p)) || `${texteDe(CAUCHEMAR.duMoment())} Pendant 24 h. Change chaque lundi.`], ['ecus', 'Des berrys', 'À chaque combat']],
      entree: (p) => el('div', { classe: 'serie-qui' }, el('h3', {}, 'Qui entre ?'), el('div', { classe: 'serie-banc' }, ...parForce(p).map((m) => el('button', { classe: `nu${m.id === choisi(p) ? ' choisi' : ''}`, 'aria-pressed': String(m.id === choisi(p)), title: `${D.PERSOS[m.id].nom}, niveau ${m.niveau}${teint(p, m.id) ? ', déjà allé au bout' : ''}`, 'data-ombre': m.id, clic: () => { lui = m.id; revoir(); } }, tete(P.imageDe(p, m.id), D.PERSOS[m.id].rang, 50), el('small', {}, `${m.niveau}`), teint(p, m.id) ? el('i', { 'aria-hidden': 'true' }) : null, CAUCHEMAR.actif(m) ? el('em', { title: `${CAUCHEMAR.lire(CAUCHEMAR.actif(m)).nom} : encore ${CAUCHEMAR.reste(m)}` }, CAUCHEMAR.reste(m)) : null)))),
      noeuds: (p, c) => OMBRES.TOURS.map((t, k) => ({ nom: t.nom, etat: !c || k > c.fait ? 'ferme' : k < c.fait ? 'fait' : 'ici', image: c && k <= c.fait ? image(c.gens[k][0]) : null })),
      equipe: (p, c) => el('ul', { classe: 'serie-gens' }, el('li', {}, tete(P.imageDe(p, c.equipe[0]), D.PERSOS[c.equipe[0]].rang, 54), el('div', {}, el('b', {}, D.PERSOS[c.equipe[0]].nom), el('small', {}, 'En personne'))), ...Array.from({ length: OMBRES.PLACES }, (_, k) => { const o = c.ombres[k]; return o ? el('li', {}, tete(image(o), D.PERSOS[o.id].rang, 54, 'sombre'), el('div', {}, el('b', {}, D.PERSOS[o.id].nom), el('small', {}, 'Ombre'))) : el('li', { classe: 'libre' }, el('span', { classe: 'serie-tete' }), el('div', {}, el('small', {}, 'Une ombre à prendre'))); })),
      palier: (p, c) => ({ k: c.fait, titre: OMBRES.TOURS[c.fait].nom, texte: MOTS[c.fait], danger: OMBRES.danger(p) }),
      choix: (p, c) => (c.choix ? { k: c.fait - 1, titre: 'Quelle ombre prends-tu ?', mots: c.ombres.length < OMBRES.PLACES ? 'Elle se battra pour toi jusqu\'à ce qu\'elle tombe.' : 'Tu en as déjà trois : la nouvelle prendra la place d\'une autre.', cartes: OMBRES.vaincus(c).map((m) => carte(p, c, m)), plus: b('N\'en prendre aucune', () => poursuivre(OMBRES.prendre(p, null), 'clic'), '') } : null),
      apres: (g) => (g.tombees.length ? `${g.tombees.length > 1 ? 'Ombres effacées' : 'Ombre effacée'} : ${g.tombees.map((id) => D.PERSOS[id].nom).join(', ')}.` : ''),
      combat: (p, c) => ({ k: c.fait, titre: `${OMBRES.TOURS[c.fait].nom} : ${nomDe(c.gens[c.fait][0])}`, chef: c.fait >= 4 }),
      perdu: (c) => `La brume te recrache sur le quai. ${c.fait ? `Tu as tenu ${c.fait} combat${c.fait > 1 ? 's' : ''} sur ${OMBRES.TOTAL}.` : 'La première tombe se referme en ricanant.'} Les ombres sont retournées à leurs corps.`,
      fin: (g) => ({ titre: 'Le jour se lève !', mots: 'Moria tombe, et toutes les ombres s\'envolent. La tienne hésite, regarde derrière elle, et reste.', lots: [[CAUCHEMAR.lire(g.cauchemar).nom, `${texteDe(g.cauchemar)} Pour ${D.PERSOS[g.lui].nom}, pendant 24 heures.`], ...(g.teint ? [['L\'aura d\'Ombre', `Des flammes noires autour de ${D.PERSOS[g.lui].nom}, dès maintenant, au Classé aussi.`]] : []), ...(g.premiere ? [['Un surnom', '« Le Maître des Ombres », pour ton affiche.']] : [])] }),
    };
  };
  return { fiche };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof OMBRES !== 'undefined' ? OMBRES : require('./ombres.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof CAUCHEMAR !== 'undefined' ? CAUCHEMAR : require('./cauchemar.js'));
if (typeof module !== 'undefined') module.exports = OMBRES_ECRAN;
