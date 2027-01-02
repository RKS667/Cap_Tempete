// La fenetre des reglages : tout ce que le joueur peut changer, range par themes. La roue crantee de l'ecran titre l'ouvre.
var REGLAGES = (function (SONS) {
  'use strict';

  const phrase = (t) => t[0].toUpperCase() + t.slice(1) + '.';
  /**
   * Les themes et leurs lignes ; aDroite : ouvre la seconde colonne. Une ligne a des choix, un curseur (de 0 a 1), un bouton, ou sinon un interrupteur ; envers : l'option vaut vrai quand il est coupe.
   * @param {{ difficultes: object, hd: boolean, notes: boolean, envoi: boolean, plein: boolean, manette: boolean, branchee: () => boolean, releve: { nombre: () => number, garder: () => void } }} permis hd : la carte graphique suit. notes : quelqu'un les recoit. envoi : les statistiques peuvent partir toutes seules. plein : le navigateur sait donner tout l'ecran. manette : le navigateur sait en lire une. branchee() : elle est la.
   */
  const themes = ({ difficultes, hd, notes, envoi, plein, manette, branchee, releve }) => [
    { nom: 'Combat', lignes: [
      { champ: 'difficulte', nom: 'Difficulté', choix: Object.entries(difficultes).map(([cle, d]) => [cle, d.nom]), texte: (o) => phrase(difficultes[o.difficulte].texte) },
      { champ: 'vitesse', nom: 'Vitesse', choix: [[1, '1'], [2, '2'], [3, '3']], texte: () => 'Se change aussi en plein combat.' },
      { champ: 'minutage', nom: 'Coups au bon moment', texte: () => 'Clique quand le cercle touche la bande dorée : tu frappes fort, ou tu pares.' },
      { champ: 'annonces', nom: 'Coups annoncés', texte: () => 'Un ennemi marqué « ! » prépare une grosse attaque : à toi de l\'éviter.' },
    ] },
    { nom: 'Aider le jeu', lignes: [
      ...(notes ? [{ champ: 'notes', nom: 'Mode notes', texte: () => 'Touche N : montre à Claude ce qui te gêne.' }] : []),
      ...(envoi ? [{ champ: 'stats', nom: 'Partager mes statistiques', texte: () => 'Tes équipes et tes résultats, chiffrés, sans ton nom.' }, { champ: 'pannes', nom: 'Signaler les bugs', texte: () => 'Le message d\'erreur et l\'écran, chiffrés, sans ton nom.' }] : []),
      { champ: 'fichier', nom: 'Mes statistiques', bouton: 'Enregistrer', agir: () => releve.garder(), texte: () => (releve.nombre() ? `Combats notés : ${releve.nombre()}. Le fichier est à donner à l'auteur du jeu.` : 'Un fichier à donner à l\'auteur du jeu, après un premier combat.') },
    ] },
    { nom: 'Son', aDroite: true, lignes: [
      { champ: 'muet', nom: 'Son', envers: true, texte: () => 'La touche M le coupe ou le remet.' },
      { champ: 'volMusique', nom: 'Musique', curseur: true }, { champ: 'volBruits', nom: 'Bruitages', curseur: true, essai: 'coup' },
      { champ: 'airsAnciens', nom: 'Airs joués', choix: [[false, 'Du jeu'], [true, 'D\'origine']] },
    ] },
    ...(manette ? [{ nom: 'Commandes', lignes: [
      { champ: 'commandes', nom: 'Jouer avec', choix: [['clavier', 'Clavier'], ['manette', 'Manette']], texte: (o) => (o.commandes === 'clavier' ? 'Clavier et souris.' : branchee() ? 'Ta manette est branchée.' : 'Branche ta manette, puis appuie sur un bouton.') },
      { champ: 'vibrations', nom: 'Vibrations', texte: () => 'La manette tremble quand un coup porte.' },
    ] }] : []),
    { nom: 'Image', lignes: [
      ...(plein ? [{ champ: 'pleinEcran', nom: 'Plein écran', texte: () => 'Le jeu prend tout l\'écran dès le premier clic.' }] : []),
      { champ: 'animations', nom: 'Animations', texte: () => 'La mer, les décors et les cartes bougent.' },
      ...(hd ? [{ champ: 'hd', nom: 'Graphismes HD', texte: () => 'À couper si l\'image rame.' }] : []),
    ] },
  ];

  let remarquer = () => {}; // remet la fenetre ouverte a jour

  /** Ouvre la fenetre. lire() : les options. changer(champs) : les garde et les applique. apres(champ) : pour ce qui demande de redessiner. Promesse tenue a la fermeture. */
  function ouvrir(el, { lire, changer, apres = () => {}, ...permis }) {
    const marques = [], poser = (champ, champs) => { changer(champs); marquer(); apres(champ); }, marquer = () => marques.forEach((m) => m());
    const choisir = ({ champ, nom, choix }) => {
      const boutons = choix.map(([v, mot]) => el('button', { classe: 'option', clic: () => poser(champ, { [champ]: v }) }, mot)); marques.push(() => boutons.forEach((b, n) => b.setAttribute('aria-pressed', String(lire()[champ] === choix[n][0]))));
      return el('div', { classe: 'reglage-choix', role: 'group', 'aria-label': nom, 'data-champ': champ }, ...boutons);
    };
    const glisser = ({ champ, nom, essai }) => {
      const c = el('input', { type: 'range', min: 0, max: 100, step: 5, 'aria-label': nom, 'data-champ': champ }), valeur = el('output', {}); marques.push(() => { const v = Math.round(lire()[champ] * 100); c.value = v; valeur.textContent = v + '\u00a0%'; });
      c.addEventListener('input', () => poser(champ, { [champ]: Number(c.value) / 100, muet: false })); if (essai) c.addEventListener('change', () => SONS.jouer(essai)); return el('div', { classe: 'reglage-curseur' }, c, valeur);
    };
    const basculer = ({ champ, nom, envers = false }) => {
      const actif = () => Boolean(lire()[champ]) !== envers, b = el('button', { classe: 'interrupteur', role: 'switch', 'aria-label': nom, 'data-champ': champ, clic: () => poser(champ, { [champ]: !lire()[champ] }) });
      marques.push(() => { b.setAttribute('aria-checked', String(actif())); b.textContent = actif() ? 'Activé' : 'Coupé'; }); return b;
    };
    const presser = ({ champ, nom, bouton, agir }) => el('button', { classe: 'option', 'aria-label': `${nom} : ${bouton}`, 'data-champ': champ, disabled: !permis.releve.nombre(), clic: agir }, bouton);
    const ligne = (q) => { const texte = q.texte && el('small', {}); if (texte) marques.push(() => { texte.textContent = q.texte(lire()); }); return el('div', { classe: 'reglage' }, el('div', {}, el('b', {}, q.nom), texte), (q.choix ? choisir : q.curseur ? glisser : q.bouton ? presser : basculer)(q)); };
    const d = el('dialog', { classe: 'reglages', 'aria-labelledby': 'reglages-titre' }, el('h2', { id: 'reglages-titre' }, 'Réglages'),
      el('div', { classe: 'reglages-themes' }, ...themes(permis).map((t) => el('section', { classe: t.aDroite ? 'a-droite' : '' }, el('h3', {}, t.nom), ...t.lignes.map(ligne)))), el('button', { classe: 'principal', clic: () => d.close() }, 'Fermer'));
    marquer(); remarquer = marquer; document.getElementById('cadre').append(d);
    return new Promise((ok) => { d.addEventListener('close', () => { remarquer = () => {}; d.remove(); ok(); }); d.showModal(); d.querySelector('.principal').focus(); });
  }

  return { themes, ouvrir, rafraichir: () => remarquer() };
})(typeof SONS !== 'undefined' ? SONS : null);
if (typeof module !== 'undefined') module.exports = REGLAGES;
