// La regle de la semaine au Colisee. Gatz, sa voix, en annonce une chaque lundi. La meme pour les deux joueurs, et pour l'ordinateur. Fonctions pures.
// Une regle peut trier les combattants (permis), l'equipe entiere (ensemble), ou changer le combat (combat : ce qui s'ajoute a CLASSE.combat).
var LOI = (function (D, R, B, SAISON) {
  'use strict';

  const rangDe = (m) => R.rareteAu(m.id, m.grade || 0), nomDe = (id) => D.PERSOS[id].nom, GRANDS = ['legende', 'souverain'], grand = (m) => GRANDS.includes(rangDe(m));
  const SUPERNOVAS = (B.LIENS.find((l) => l.nom === 'Supernovas') || { membres: [] }).membres.filter(D.jouable);
  // pause : cette regle ne sert pas pour l'instant ; sa semaine se joue sans regle. Pour la remettre, enlever `pause`.
  const LIBRE = { cle: 'libre', nom: 'Sable libre', texte: 'Pas de règle cette semaine : viens avec qui tu veux.' };
  const LISTE = [
    { cle: 'sans_souverain', pause: true, nom: 'Sans Souverain', texte: 'Aucun Souverain sur le sable cette semaine.', permis: (m) => rangDe(m) !== 'souverain', refus: (n) => `${n} est Souverain : pas cette semaine.` },
    { cle: 'elan', nom: 'La foule est chaude', texte: 'Les deux camps commencent avec 8 d\'élan : les techniques partent tout de suite.', combat: { faveurs: { elan: 5, elanEnnemi: 5 } } },
    { cle: 'supernovas', nom: 'Supernovas seulement', texte: 'Rien que les onze Supernovas. S\'il t\'en manque, le Colisée t\'en prête.', permis: (m) => SUPERNOVAS.includes(m.id), refus: (n) => `${n} n'est pas une Supernova.`, prete: SUPERNOVAS, nomBande: 'Les Supernovas' },
    { cle: 'styles', nom: 'Les trois styles', texte: 'Il faut au moins une Poigne, une Lame et une Ruse dans l\'équipe.', ensemble: (l) => { const manque = Object.keys(D.STYLES).filter((s) => !l.some((m) => D.PERSOS[m.id].style === s)); return manque.length ? `Il manque quelqu'un du style ${manque.map((s) => D.STYLES[s].nom).join(' et ')}.` : null; } },
    { cle: 'sans_fruit', nom: 'Fruits interdits', texte: 'Le sable est mêlé de granit marin : qui a mangé un fruit du démon reste au vestiaire.', permis: (m) => !D.PERSOS[m.id].fruit && !m.fruit, refus: (n) => `${n} a mangé un fruit du démon : pas cette semaine.` },
    { cle: 'maree', nom: 'Marée haute', texte: 'L\'eau du bassin gagne le sable dès la manche 3.', combat: { maree: 3 } },
    { cle: 'un_grand', nom: 'Un seul grand nom', texte: 'Une Légende ou un Souverain par équipe, pas deux.', ensemble: (l) => (l.filter(grand).length > 1 ? `Un seul grand nom : ${l.filter(grand).map((m) => nomDe(m.id)).join(' et ')} ne peuvent pas venir ensemble.` : null) },
  ];
  const lire = (cle) => LISTE.find((l) => l.cle === cle) || null;
  /** La regle d'aujourd'hui, avec son rang dans la liste. */
  function du(ms = Date.now()) { const rang = SAISON.semaine(ms) % LISTE.length; return { ...(LISTE[rang].pause ? LIBRE : LISTE[rang]), rang }; }

  /** Vrai si cette personne peut entrer sur le sable. m : au moins { id, grade, fruit }. */
  const permis = (loi, m) => !loi || !loi.permis || loi.permis(m);
  /** Pourquoi cette equipe ne peut pas se battre cette semaine, ou null. */
  function refus(loi, gens) { if (!loi) return null; const dehors = gens.find((m) => !permis(loi, m)); return dehors ? loi.refus(nomDe(dehors.id)) : loi.ensemble ? loi.ensemble(gens) : null; }
  /** Ceux que le Colisee prete pour completer l'equipe : des identifiants. */
  const prets = (loi, gens) => (loi && loi.prete ? loi.prete.filter((id) => !gens.some((m) => m.id === id)).slice(0, R.TAILLE_EQUIPE - gens.length) : []);

  return { LISTE, SUPERNOVAS, lire, du, permis, refus, prets, grand };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'));
if (typeof module !== 'undefined') module.exports = LOI;
