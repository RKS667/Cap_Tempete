// Ce que l'ecran d'Enies Lobby a de particulier : dix juges, et une amelioration a donner apres chaque victoire. Regles : justice.js. Le reste : serie_ecran.js.
var JUSTICE_ECRAN = (function (D, P, JUSTICE, ROKUSHIKI, DONS, EVOLUTIONS) {
  'use strict';

  const REGLES = [['equipage', 'Dix combats à la suite, avec la même équipe. Elle est soignée entre deux.'], ['cap', 'Chaque victoire donne une amélioration : choisis laquelle, et pour qui. Elle dure jusqu\'au bout.'], ['alerte', 'Une défaite, et tout est à refaire. L\'expérience et les berrys gagnés restent.']];
  const MOTS = [
    'La porte est restée ouverte. Le garde demande si vous avez rendez-vous.', 'Le trou au milieu de l\'île gronde toujours. On vous attend du bon côté.', 'Quelqu\'un a balayé les marches pour vous. C\'est mauvais signe.', 'Onze jurés sur onze vous ont déjà condamnés. Ils n\'ont pas ouvert le dossier.', 'D\'ici, on voit la tour. Quelqu\'un vous sépare encore de l\'escalier.',
    'La cour est loin, en bas. Mieux vaut ne pas reculer.', 'Le drapeau du Gouvernement a été recousu. Une allumette suffirait.', 'Le pont de l\'Hésitation est baissé. Personne n\'hésite, en face.', 'L\'escargot doré a sonné. Les premiers obus tombent dans l\'eau.', 'La grande porte de la Justice s\'ouvre derrière lui. C\'est le dernier.',
  ];
  const texteDe = (art) => DONS.lire(ROKUSHIKI.don(art)).texte, nomArt = (art) => ROKUSHIKI.lire(art).nom;

  const fiche = ({ el, tete, poursuivre, nomDe }) => {
    const image = (m) => EVOLUTIONS.image(m), siens = (p, c) => c.equipe.map((id) => ({ id, image: P.imageDe(p, id), arts: JUSTICE.artsDe(c, id) }));
    /** Une amelioration, et les quatre a qui l'on peut la donner. */
    const carte = (p, c, art) => el('article', { classe: 'serie-carte' }, el('h3', {}, nomArt(art)), el('p', {}, texteDe(art)), el('div', { classe: 'serie-pour' }, el('small', {}, 'Pour qui ?'), el('div', {}, ...siens(p, c).map((m) => el('button', { classe: 'nu', disabled: m.arts.includes(art), title: m.arts.includes(art) ? `${D.PERSOS[m.id].nom} l'a déjà` : `Donner à ${D.PERSOS[m.id].nom}`, 'aria-label': `Donner ${nomArt(art)} à ${D.PERSOS[m.id].nom}`, clic: () => poursuivre(JUSTICE.prendre(p, art, m.id)) }, tete(m.image, D.PERSOS[m.id].rang, 50))))));
    return {
      M: JUSTICE, cle: 'justice', titre: 'Le tribunal d\'Enies Lobby', sorte: 'La grande porte', bouton: 'Passer la porte', regles: REGLES, zone: (k) => JUSTICE.TOURS[k].ou[0], images: (p) => p.equipe.map((id) => P.imageDe(p, id)), entrer: JUSTICE.entrer,
      prix: (p) => [['drapeau', 'Le Drapeau Brûlé', 'Un surnom, la première fois', JUSTICE.lire(p).reussies > 0], ['gemmes', `${JUSTICE.PREMIER.pieces} pièces et ${JUSTICE.PREMIER.offertes} tournées`, 'La première fois, au bout', JUSTICE.lire(p).reussies > 0], ['ecus', 'Des berrys', 'À chaque combat, et une tournée au bout']],
      noeuds: (p, c) => JUSTICE.TOURS.map((t, k) => ({ nom: t.nom, etat: !c || k > c.fait ? 'ferme' : k < c.fait ? 'fait' : 'ici', image: c && k <= c.fait ? image(c.gens[k][0]) : null })),
      equipe: (p, c) => el('ul', { classe: 'serie-gens' }, ...siens(p, c).map((m) => el('li', {}, tete(m.image, D.PERSOS[m.id].rang, 54), el('div', {}, el('b', {}, D.PERSOS[m.id].nom), el('span', {}, ...(m.arts.length ? m.arts.map((a) => el('i', { title: texteDe(a) }, nomArt(a))) : [el('small', {}, 'Pas encore d\'amélioration')])))))),
      palier: (p, c) => ({ k: c.fait, titre: JUSTICE.TOURS[c.fait].nom, texte: MOTS[c.fait] }),
      choix: (p, c) => (c.choix.length ? { k: Math.max(0, c.fait - 1), titre: 'Une amélioration', mots: 'Touche celui ou celle qui la reçoit. Elle dure jusqu\'au dernier combat.', cartes: c.choix.map((a) => carte(p, c, a)) } : null),
      combat: (p, c) => ({ k: c.fait, titre: `${JUSTICE.TOURS[c.fait].nom} : ${nomDe(c.gens[c.fait][0])}`, chef: c.fait >= 6 }),
      perdu: (c) => `${nomDe(c.gens[c.fait][0])} referme le dossier. Vous avez tenu ${c.fait} combat${c.fait > 1 ? 's' : ''} sur ${JUSTICE.TOTAL}. On vous jette dehors par la grande porte.`,
      fin: (g) => ({ titre: 'Le tribunal est tombé !', mots: 'Dix fois, on a lu votre condamnation. Dix fois, il a fallu refaire la feuille. Là-haut, le drapeau brûle.', lots: g.premiere ? [['Un surnom', '« Le Drapeau Brûlé », pour ton affiche.']] : [] }),
    };
  };
  return { fiche };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof JUSTICE !== 'undefined' ? JUSTICE : require('./justice.js'), typeof ROKUSHIKI !== 'undefined' ? ROKUSHIKI : require('./rokushiki.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = JUSTICE_ECRAN;
