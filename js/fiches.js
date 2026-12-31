// Petits elements d'affichage des bonus et malus, communs au combat et aux menus.
var FICHES = (function (D, B, R, DONS, EVOLUTIONS, POUVOIRS, FRUITIER, SOIGNEURS, TRANSE, CAUCHEMAR, EMPLETTES) {
  'use strict';

  const FLECHES = { bonus: '▲', malus: '▼', transe: '★', force: '▲', faiblesse: '▼' };
  /** Espace insecable avant « % », « : » et compagnie, pour ne pas les laisser seuls en debut de ligne. */
  const typo = (t) => t.replace(/ (?=[%:;?!])/g, '\u00a0');
  const tours = (n) => n + (n > 1 ? ' tours' : ' tour');

  function noeud(balise, classe, texte) {
    const n = document.createElement(balise); n.className = classe;
    if (texte !== undefined) n.textContent = texte;
    return n;
  }

  // Les six forces d'une carte, dans l'ordre : [cle, mot court, ce qu'elle fait].
  const FORCES = [['pv', 'PV', 'Points de vie'], ['atk', 'Att.', 'Attaque : la force des coups'], ['def', 'Déf.', 'Défense : les coups reçus font moins mal'], ['vit', 'Vit.', 'Vitesse : qui est rapide joue plus tôt'], ['mouvement', 'Dépl.', 'Déplacement : le nombre de cases par tour'], ['portee', 'Portée', 'Portée de l\'attaque de base, en cases']];
  /** La bande des forces d'une carte. valeurs : { pv, atk, def, vit, mouvement, portee }. */
  const bande = (el, valeurs) => el('dl', { classe: 'carte-stats' }, ...FORCES.map(([cle, nom, texte]) => el('div', { classe: `stat-${cle}`, title: typo(`${texte} : ${valeurs[cle]}`) }, el('dd', {}, String(valeurs[cle])), el('dt', {}, nom))));

  /** Etiquette d'un etat, avec ses tours restants. */
  function etat(cle, restants) {
    const e = B.ETATS[cle], n = noeud('span', 'pastille ' + e.type, `${FLECHES[e.type]} ${e.nom} ${restants}`);
    n.style.setProperty('--teinte', e.couleur); n.title = `${e.nom} : ${e.texte} (${tours(restants)})`; return n;
  }

  /** Un lien en toutes lettres. nombre : ils sont trois ou quatre, et le lien vaut plus. */
  const direLien = (l) => `${l.nom}${l.nombre ? `, ${l.nombre} membres` : ''} : ${B.texteLien(l)}`;
  function lien(l) {
    const n = noeud('span', 'pastille ' + (l.rancune ? 'malus' : 'lien'), (l.rancune ? FLECHES.malus + ' ' : '') + l.nom + (l.nombre ? ` ×${l.nombre}` : ''));
    n.title = typo(direLien(l)); return n;
  }

  /** Ligne « force » ou « faiblesse » avec son explication. */
  function trait(cle) {
    const t = B.TRAITS[cle], n = noeud('p', 'trait ' + t.type);
    n.append(noeud('b', '', `${FLECHES[t.type]}\u00a0${t.nom}`), ' ' + typo(t.texte)); return n;
  }
  const traits = (id) => R.traitsDe(id).map(trait);

  /** Etats poses par l'attaque t du personnage id, avec leur duree. */
  function effetsDe(t, id, dons = []) {
    const donneur = { traits: R.traitsDe(id), regles: DONS.regles(dons) };
    return [t.etat, ...(t.aussi || []), t.soi].filter(Boolean).map((cle) => ({ cle, ...B.ETATS[cle], fleche: FLECHES[B.ETATS[cle].type], duree: tours(B.dureeDonnee(donneur, cle)) }));
  }

  /** Explication complete d'une attaque du personnage id : nature, effet, etat pose et sa duree. */
  function expliquer(t, id, dons) {
    const effets = effetsDe(t, id, dons).map((e) => `${e.nom} : ${e.texte} (${e.duree}).`);
    return [`${t.nom} (${D.NATURES[t.nature].nom}).`, t.texte, ...effets].map(typo).join(' ');
  }
  /** Ligne « fruit du demon » : l'eau lui coute plus cher. Rien pour les autres. */
  const fruit = (oui) => (oui ? [(() => { const n = noeud('p', 'trait faiblesse fruit'); n.append(noeud('b', '', '▼\u00a0Fruit du démon'), typo(` ne sait plus nager : tomber à l'eau lui coûte jusqu'à ${Math.round(R.PLONGEON.fruit * 100)} % de ses PV, contre ${Math.round(R.PLONGEON.nage * 100)} %.`)); return n; })()] : []);
  /** Le fruit du demon qu'il a mange en route, et ce qu'il lui donne. Rien pour les autres. */
  function mange(cle) { if (!cle) return []; const x = DONS.lire(FRUITIER.don(cle)), n = noeud('p', 'trait force fruit-mange'); n.append(noeud('b', '', `▲\u00a0${x.nom}`), ' ' + typo(x.texte)); return [n]; }
  /** Ses Hakis eveilles, et son cauchemar avec le temps qui lui reste quand on le connait. */
  const bienfaits = (cles, m = null) => (cles || []).map((c) => { const x = DONS.lire(c), reste = !m ? '' : c.startsWith('cauchemar@') ? CAUCHEMAR.reste(m) : EMPLETTES.reste(m, c), n = noeud('p', 'trait force bienfait'); n.append(noeud('b', '', `▲\u00a0${x.nom}`), ' ' + typo(x.texte) + (reste ? typo(` Encore ${reste}.`) : '')); return n; });
  /** Ce qu'est la case survolee, quand elle a quelque chose de special. */
  function lieu(type) { const t = R.TERRAINS[type], n = noeud('div', 'bulle bulle-lieu'); n.append(noeud('strong', '', t.nom), noeud('p', '', typo(t.texte + '.'))); return n; }
  /** Ses attaques ; `forme` ajoute celle de son evolution. */
  const attaquesDe = (id, forme) => [D.ATTAQUES[id], ...[...D.PERSOS[id].techniques, EVOLUTIONS.attaqueDe({ id, forme })].filter(Boolean).map((k) => D.TECHNIQUES[k])];

  /** Liens en service dans une equipe, chacun une seule fois. */
  const liensActifs = (ids) => [...new Set(ids.flatMap((id) => B.liensDe(ids, id)))];

  /** Noms de ceux qui profitent vraiment du lien, ou que la rancune gene. */
  const concernes = (l, ids) => (l.nombre === R.TAILLE_EQUIPE ? 'toute l\'équipe' : ids.filter((id) => B.liensDe(ids, id).includes(l)).map((id) => D.PERSOS[id].nom).join(', '));

  /** Le malus de Gunko, en jeton ou en toutes lettres. */
  function jetonFleche(serre) { const f = B.FLECHE, p = noeud('span', 'pastille ' + f.type, serre ? '↩' : `${FLECHES[f.type]} ${f.nom}`); p.style.setProperty('--teinte', f.couleur); p.title = typo(`${f.texte}.`); return p; }
  /** Ce que Domi Reversi lui a donne ou pris, en jeton ou en toutes lettres. */
  function jetonPacte(n, serre) { const f = B.PACTE[n > 0 ? 'bonus' : 'malus'], x = Math.round(Math.abs(n) * 100), p = noeud('span', 'pastille ' + f.type, typo(serre ? `${FLECHES[f.type]}${x} %` : `${FLECHES[f.type]} Attaque ${n > 0 ? '+' : '−'}${x} %`)); p.style.setProperty('--teinte', f.couleur); p.title = typo(`${f.nom} : ${x} % d'attaque en ${n > 0 ? 'plus' : 'moins'} jusqu'à la fin du combat.`); return p; }
  /** Version courte pour la barre du bas : un etat en toutes lettres, ou plusieurs en jetons, puis le nombre de liens. */
  function resume(u, liens, fleche = false) {
    const etats = Object.entries(u.etats), serre = etats.length + (liens.length ? 1 : 0) + (fleche ? 1 : 0) + (u.pacte ? 1 : 0) > 1, rang = noeud('span', 'pastilles' + (serre ? ' serrees' : '')); // serre : a deux, les noms entiers passent sous les boutons
    rang.append(...etats.map(([k, n]) => { const p = etat(k, n); if (serre) p.textContent = FLECHES[B.ETATS[k].type] + n; return p; })); if (fleche) rang.append(jetonFleche(serre)); if (u.pacte) rang.append(jetonPacte(u.pacte, serre));
    if (liens.length) { const p = noeud('span', 'pastille lien', liens.length + (liens.length > 1 ? ' liens' : ' lien')); p.title = liens.map((l) => typo(direLien(l))).join('\n'); rang.append(p); }
    return rang;
  }

  /** court : sans les noms, qui passent dans la bulle ; pour les lignes qui n'ont la place que d'une. */
  function ligneLiens(ids, vide, court = false) {
    const actifs = liensActifs(ids), n = noeud('p', 'liens' + (actifs.length > 2 ? ' nombreux' : '')); // nombreux : trois ou quatre a la fois, on serre les lignes ; a quatre, les noms passent dans la bulle
    if (!actifs.length) { n.textContent = vide; return n; }
    actifs.forEach((l) => { const g = noeud('span', 'lien-detail'); const qui = concernes(l, ids), bref = court || actifs.length > 3; if (bref) g.title = qui; g.append(lien(l), ` ${bref ? '' : qui + ' : '}${B.texteLien(l)}`.replace(/ (?=[%:])/g, '\u00a0')); n.append(g); });
    return n;
  }

  /** Bulle affichee quand on survole un combattant. fleche : il en porte une, posee par le pouvoir de Gunko. */
  function bulle(u, liens, fleche = false) {
    const p = D.PERSOS[u.id], n = noeud('div', 'bulle'), etats = Object.entries(u.etats), rang = noeud('p', 'pastilles');
    rang.append(...etats.map(([k, t]) => etat(k, t)), ...(fleche ? [jetonFleche()] : []), ...(u.pacte ? [jetonPacte(u.pacte)] : []), ...liens.map(lien));
    const attaque = R.technique('attaque', u);
    n.append(noeud('strong', '', p.nom), noeud('p', '', `${SOIGNEURS.metier(u.id)}, ${u.pv} / ${u.pvMax} PV`), noeud('p', '', `${attaque.nom} (${D.NATURES[attaque.nature].nom})`), ...(u.seul ? [(() => { const l = noeud('p', 'trait force'); l.append(noeud('b', '', `${FLECHES.force}\u00a0${u.id === 'kizaru' ? 'À la vitesse de la lumière' : 'Seul contre tous'}`), ' Joue deux fois par manche.'); return l; })()] : []), ...traits(u.id), ...(u.mange ? mange(u.mange.slice('fruit@'.length)) : []), ...bienfaits(u.bienfaits), ...fruit(u.fruit));
    if (rang.childNodes.length) n.append(rang);
    u.marques.forEach((c) => { const m = DONS.lire(c), l = noeud('p', 'champion', typo(`Champion ${m.nom} : ${m.texte}`)); l.style.color = m.couleur; n.append(l); });
    if (u.pouvoir) n.append(noeud('p', 'pouvoir', typo(`${POUVOIRS.TOUS[u.pouvoir].nom} : ${POUVOIRS.TOUS[u.pouvoir].texte}`)));
    const zone = !u.enTranse && !u.seul && TRANSE.lire(u); if (zone) { const l = noeud('p', 'zone', typo(`${FLECHES.transe} ${zone.nom} : il peut y entrer s'il reste seul debout.`)); l.style.color = zone.couleur; n.append(l); }
    if (u.muet) n.append(noeud('p', 'prepare', 'Sans bonus ni techniques jusqu\'à la fin de son prochain tour.'));
    const m = R.montee(u); if (m) n.append(noeud('p', 'pouvoir', typo(`${m.nom} : +${Math.round(m.plus * 100)} % d'attaque`)));
    if (fleche) n.append(noeud('p', 'prepare', typo(`${B.FLECHE.nom} : ${B.FLECHE.texte.replace('À sa', 'à sa')}.`)));
    if (u.talents.length) n.append(noeud('p', 'talents', typo('Talents : ' + u.talents.map((c) => DONS.lire(c).nom).join(', ') + '.')));
    if (R.prepare(u)) n.append(noeud('p', 'prepare', `Prépare ${R.technique(u.annonce.cle, u).nom}, qui tombera au début de son tour.`));
    if (u.discorde) n.append(noeud('p', 'prepare', typo(`Discorde : blessé par les siens, il encaisse ${Math.round((R.DISCORDE - 1) * 100)} % de dégâts en plus.`)));
    return n;
  }

  return { FLECHES, FORCES, bande, noeud, typo, traits, fruit, mange, bienfaits, lieu, effetsDe, expliquer, attaquesDe, ligneLiens, resume, bulle };
})(DONNEES, BONUS, REGLES, DONS, EVOLUTIONS, POUVOIRS, FRUITIER, SOIGNEURS, TRANSE, CAUCHEMAR, EMPLETTES);
