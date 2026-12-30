// Le memento des effets : chaque bonus, chaque malus et ce qui change un coup, en une phrase. L'aide en fait un theme, le combat un petit deroule en haut a droite.
// Les bonus et les malus viennent de bonus.js : un effet ajoute la-bas apparait ici tout seul.
var MEMENTO = (function (BONUS, REGLES) {
  'use strict';

  const FLECHES = { bonus: '▲', malus: '▼', transe: '★' }, tours = (n) => n + (n > 1 ? ' tours' : ' tour'), pct = (f) => Math.round(Math.abs(f - 1) * 100) + '\u00a0%';
  /** Un etat, tout compris : { cle, nom, type, fleche, couleur, texte, duree, contraire }. */
  const lire = (cle) => { const e = BONUS.ETATS[cle]; return { cle, nom: e.nom, type: e.type, fleche: FLECHES[e.type], couleur: e.couleur, texte: e.texte, duree: tours(e.duree), contraire: e.contraire ? BONUS.ETATS[e.contraire].nom : null }; };
  const FLECHE = { ...BONUS.FLECHE, fleche: FLECHES[BONUS.FLECHE.type], texte: `${BONUS.FLECHE.texte}. ${BONUS.FLECHE.seul}`, contraire: null }; // le malus de Gunko n'est pas un etat a tours, mais il se lit avec les autres
  const PACTES = ['bonus', 'malus'].map((k) => ({ ...BONUS.PACTE[k], fleche: FLECHES[k], duree: BONUS.PACTE.duree, contraire: null })), FIXES = [FLECHE, ...PACTES]; // Domi Reversi d'Imu : pareil
  const etats = (type) => [...Object.keys(BONUS.ETATS).filter((k) => BONUS.ETATS[k].type === type).map(lire), ...FIXES.filter((x) => x.type === type)];
  /** Ce qu'un etat pose a donne, en quelques mots : l'effet, ou ce qu'il reste de son contraire. */
  function direSuite(s) {
    const nom = (cle) => BONUS.ETATS[cle].nom; if (s.immunise) return 'Immunisé'; if (s.use) return `${nom(s.use)} : encore ${tours(s.tours)}`;
    return s.etatPose ? nom(s.etatPose) + (s.annule ? ` : ${tours(s.tours)}` : '') : s.annule ? `${nom(s.annule)} : fini` : '';
  }
  const phrase = (x) => (x === FLECHE ? `${x.texte}.` : PACTES.includes(x) ? `${x.texte}. ${x.duree}.` : `${x.texte}. Dure ${x.duree}${x.contraire ? `, moins ceux de « ${x.contraire} »` : ''}.`);

  /** Le reste : ce qui n'a ni duree ni couleur, mais change un coup. annonces : les coups annonces sont actives. */
  const AUTRES = (annonces) => [
    ...(annonces ? [['Coup annoncé', 'Marqué « ! ». Il tombe sur la zone violette au début du prochain tour de celui qui le prépare.'], ['Discorde', `Blessé par les siens, il encaisse ${pct(REGLES.DISCORDE)} de dégâts en plus jusqu'à la fin du combat.`]] : []),
    ['En garde', 'Reçoit 40\u00a0% de dégâts en moins jusqu\'à son prochain tour, et donne 1 élan.'],
    ['Réduit au silence', 'Plus de bonus ni de techniques jusqu\'à la fin de son prochain tour.'],
    ['Dans le dos, flanc', 'Frapper dans le dos : +30\u00a0%. Par le côté : +10\u00a0%.'],
    ['Hauteur, abri', 'Frapper depuis une hauteur : +20\u00a0%. Toucher quelqu\'un à l\'abri : -25\u00a0%.'],
    ['Avantage', 'Poigne bat Lame, Lame bat Ruse, Ruse bat Poigne : +25\u00a0%. Dans l\'autre sens : -18\u00a0%.'],
    ['À l\'eau', 'Perd 12\u00a0% de ses PV, ou 26\u00a0% avec un fruit du démon, et remonte Ralenti.'],
    ['Soigneur', 'Croix blanche à côté de ses PV. Il rend des PV aux siens : c\'est souvent lui qu\'il faut viser d\'abord.'],
    ['La Zone', 'Dernier debout de son camp, un très grand nom peut y entrer, une fois par combat et sans finir son tour. Il retrouve 30\u00a0% de ses PV, et rien ne lui enlève sa Zone.'],
    ['Champion', 'Marqué d\'une étoile. Il a une force de plus : survole-le pour la lire.'],
  ];

  /** Pour l'aide : [[titre, texte], ...]. */
  const regles = (annonces) => [...[...etats('bonus'), ...etats('malus'), ...etats('transe')].map((x) => [`${x.fleche} ${x.nom}`, phrase(x)]), ...AUTRES(annonces)];

  /** Ce qui agit en ce moment : [{ ...etat, sur: ['Luffy (2)', ...] }], dans l'ordre du memento. nomDe(unite) : son nom. */
  function presents(unites, nomDe) {
    const debout = unites.filter((u) => u.pv > 0);
    return [...Object.keys(BONUS.ETATS).map((k) => ({ ...lire(k), sur: debout.filter((u) => u.etats[k]).map((u) => `${nomDe(u)} (${u.etats[k]})`) })), { ...FLECHE, sur: debout.filter((u) => REGLES.flechee({ unites }, u)).map(nomDe) }, ...PACTES.map((x) => ({ ...x, sur: debout.filter((u) => (x.type === 'bonus' ? u.pacte > 0 : u.pacte < 0)).map((u) => `${nomDe(u)} (${Math.round(Math.abs(u.pacte) * 100)} %)`) }))].filter((x) => x.sur.length);
  }

  /**
   * Le petit bouton du combat et son deroule. Il se referme des qu'on joue : il ne prend jamais un clic au terrain.
   * outils : { noeud(balise, classe, texte), unites(), nomDe(unite), annonces, signal }. Rend { noeud, maj }.
   */
  function creer({ noeud, unites, nomDe, annonces, signal }) {
    const boite = noeud('div', 'memento'), b = noeud('button', 'petit memento-bouton'), liste = noeud('div', 'memento-liste'); let vus = '';
    b.type = 'button'; b.title = 'Bonus et malus : ce que fait chaque effet'; b.setAttribute('aria-label', 'Bonus et malus'); liste.hidden = true; liste.tabIndex = -1; liste.setAttribute('role', 'region'); liste.setAttribute('aria-label', 'Ce que fait chaque effet');
    const ligne = (x, plus) => { const n = noeud('p', ''), nom = noeud('b', 'pastille ' + x.type, `${x.fleche} ${x.nom}`); nom.style.setProperty('--teinte', x.couleur); n.append(nom, ` ${x.texte}. `, noeud('small', '', plus)); return n; };
    const partie = (titre, lignes) => (lignes.length ? [noeud('h3', '', titre), ...lignes] : []);
    const enCours = noeud('div', ''), reste = noeud('div', '');
    const ZONE = 'La Zone', dire = ([nom, texte]) => { const n = noeud('p', ''); if (nom !== ZONE) n.append(noeud('b', '', nom + ' : ')); n.append(texte); return n; }, autres = AUTRES(annonces);
    reste.append(...partie('Bonus', etats('bonus').map((x) => ligne(x, x.duree))), ...partie('Malus', etats('malus').map((x) => ligne(x, x.duree))), ...partie(ZONE, [...autres.filter(([nom]) => nom === ZONE).map(dire), ...etats('transe').map((x) => ligne(x, x.duree))]), ...partie('Et aussi', autres.filter(([nom]) => nom !== ZONE).map(dire))); liste.append(enCours, reste);
    function maj() { if (liste.hidden) return; const l = presents(unites(), nomDe), cle = JSON.stringify(l.map((x) => [x.cle, x.sur])); if (cle === vus) return; vus = cle; enCours.replaceChildren(...partie('En ce moment', l.map((x) => ligne(x, x.sur.join(', '))))); }
    function ouvrir(oui) { if (liste.hidden === !oui) return; liste.hidden = !oui; b.setAttribute('aria-expanded', String(oui)); if (oui) { maj(); liste.scrollTop = 0; } }
    b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', (ev) => { ouvrir(liste.hidden); if (ev.detail) b.blur(); }); // a la souris, Espace doit rester au bon moment
    liste.addEventListener('pointerdown', (ev) => ev.stopPropagation()); // lire n'est pas frapper
    window.addEventListener('pointerdown', (ev) => { if (!boite.contains(ev.target)) ouvrir(false); }, { signal });
    window.addEventListener('keydown', (ev) => { if (ev.code !== 'Escape' || liste.hidden) return; ev.preventDefault(); ev.stopImmediatePropagation(); ouvrir(false); }, { capture: true, signal });
    boite.append(b, liste); return { noeud: boite, maj };
  }

  return { direSuite, lire, etats, phrase, AUTRES, regles, presents, creer };
})(typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'));
if (typeof module !== 'undefined') module.exports = MEMENTO;
