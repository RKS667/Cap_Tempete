// Ce que l'ecran de Skypiea a de particulier : quatre portes, prises dans l'ordre qu'on veut, puis Ener. Regles : ordalies.js. Le reste : serie_ecran.js.
var ORDALIES_ECRAN = (function (D, P, ORDALIES, EVOLUTIONS) {
  'use strict';

  const REGLES = [['equipage', 'Quatre portes, dans l\'ordre que tu veux, puis Ener. L\'équipe est soignée entre deux.'], ['cap', 'Chaque salle change une règle du combat. Plus tu avances, plus elles sont dures.'], ['alerte', 'Une défaite, et tout est à refaire. L\'expérience et les berrys gagnés restent.']];
  const MOTS = {
    boules: 'Satori est parti, ses boules sont restées. Certaines contiennent des fleurs. Pas toutes.', marais: 'Le nuage a l\'air solide. Gedatsu aussi avait l\'air sérieux.', cordes: 'Rien ne bouge entre les arbres. C\'est justement ce que Shura voulait qu\'on pense.', fer: 'Ohm a laissé ses fils de nuage tendus partout. Ils coupent comme du fer.', dieu: 'Quatre portes se sont tues. Au sommet, quelqu\'un tape doucement sur un tambour.',
  };
  const fiche = ({ el, tete, b, poursuivre, nomDe }) => {
    const image = (m) => EVOLUTIONS.image(m);
    const porte = (p, c, n) => { const s = ORDALIES.SALLES[n], faite = c.ordre.includes(n), chef = c.gens[n][0]; return el('article', { classe: `serie-carte porte ${s.cle}${faite ? ' faite' : ''}` }, el('small', {}, `Salle de ${s.de}`), el('h3', {}, s.nom), el('p', {}, s.regle), el('div', { classe: 'serie-garde' }, tete(image(chef), D.PERSOS[chef.id].rang, 50), el('span', {}, faite ? 'Franchie' : `Gardée par ${D.PERSOS[chef.id].nom}`)), b(faite ? 'Franchie' : 'Pousser la porte', () => poursuivre(ORDALIES.pousser(p, n), 'porte'), '', { disabled: faite })); };
    return {
      M: ORDALIES, cle: 'ordalies', titre: 'Les épreuves de Skypiea', sorte: 'Upper Yard', bouton: 'Monter dans la barque', regles: REGLES, zone: (n) => ORDALIES.SALLES[n].ou[0], images: (p) => p.equipe.map((id) => P.imageDe(p, id)), entrer: ORDALIES.entrer,
      prix: (p) => { const { vues, reussies } = ORDALIES.lire(p); return [['tournees', 'Une tournée par salle', `La première fois : ${vues.length} sur ${ORDALIES.TOTAL}`, vues.length === ORDALIES.TOTAL], ['gemmes', `${ORDALIES.PREMIER.pieces} pièces et ${ORDALIES.PREMIER.offertes} tournées`, 'La première fois, au bout, avec un surnom', reussies > 0], ['ecus', 'Des berrys', 'À chaque salle']]; },
      noeuds: (p, c) => ORDALIES.TOURS.map((_, k) => { const n = k === ORDALIES.DIEU ? k : c && (c.ordre[k] ?? (k === c.fait ? c.porte : null)), s = typeof n === 'number' ? ORDALIES.SALLES[n] : null; return { nom: s ? s.nom : `Salle ${k + 1}`, etat: !c || k > c.fait ? 'ferme' : k < c.fait ? 'fait' : 'ici', image: c && s && k <= c.fait ? image(c.gens[n][0]) : null }; }),
      equipe: (p, c) => el('ul', { classe: 'serie-gens' }, ...c.equipe.map((id) => el('li', {}, tete(P.imageDe(p, id), D.PERSOS[id].rang, 54), el('div', {}, el('b', {}, D.PERSOS[id].nom), el('small', {}, `Niveau ${P.membre(p, id).niveau}`))))),
      choix: (p, c) => (ORDALIES.salle(c) === null ? { k: 0, titre: 'Quelle porte ?', mots: c.fait ? 'La suivante sera plus dure, quelle qu\'elle soit.' : 'Garde pour la fin celle qui t\'arrange : la dernière est toujours la plus dure.', cartes: [0, 1, 2, 3].map((n) => porte(p, c, n)) } : null),
      palier: (p, c) => { const n = ORDALIES.salle(c), s = ORDALIES.SALLES[n]; return { k: n, titre: s.nom, texte: MOTS[s.cle], regle: s.regle, plus: n === ORDALIES.DIEU ? null : b('Une autre porte', () => poursuivre(ORDALIES.pousser(p, null), 'clic'), '') }; },
      combat: (p, c) => { const n = ORDALIES.salle(c), s = ORDALIES.SALLES[n]; return { k: n, titre: `${s.nom} : ${nomDe(c.gens[n][0])}`, note: s.regle, chef: true }; },
      perdu: (c) => `Un nuage vous dépose sur la plage, sans un mot. ${c.fait ? `Vous avez franchi ${c.fait} salle${c.fait > 1 ? 's' : ''} sur ${ORDALIES.TOTAL}.` : 'La première porte est restée fermée.'} La barque attend déjà.`,
      fin: (g) => ({ titre: 'Le ciel se tait !', mots: 'Ener regarde ses mains, puis toi, avec la même tête que la première fois. En bas, la cloche d\'or sonne.', lots: g.premiere ? [['Un surnom', '« Le Tonnerre Muet », pour ton affiche.']] : [] }),
    };
  };
  return { fiche };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof ORDALIES !== 'undefined' ? ORDALIES : require('./ordalies.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = ORDALIES_ECRAN;
