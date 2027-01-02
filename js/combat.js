// Deroulement d'un combat : tours, commandes du joueur, animations.
var COMBAT = (function (D, R, B, HAKI, ANNEAU, MAITRISE, IA, RENDU, FICHES, GESTES, AIRS, SONS, ORDRES, CONSEILS, EVOLUTIONS, GUIDE, TEMOIN, POUVOIRS, MEMENTO, SOIGNEURS, EMOTES, TRANSE, TRANSE_SCENE, PHASES, PHASE_SCENE, VOIX, VFX, VFX_ATELIER) {
  'use strict';

  let S = null; // scene en cours

  const TOUCHES_TECHNIQUES = ['2', '3', '7', '8']; // la troisieme vient de l'evolution portee, une autre d'une lecon prise en ville
  const VIOLET = '#d3a6ff', MOUILLE = '#a5ecff'; // coups annonces ; chutes a l'eau
  const NOTES = { parfait: { attaque: 'Parfait !', defense: 'Parade !', couleur: '#ffe06b', son: 'parfait' }, bon: { attaque: 'Bien !', defense: 'Bloqué', couleur: '#d8f0ff', son: 'parade' } }, MANQUES = { tot: 'Trop tôt !', tard: 'Trop tard !' }; // ce que dit l'anneau
  const PLACES_FILE = 9, VITESSE_MAX = 3, PV_BAS = 0.3; // PV_BAS : sous cette part de vie, la jauge rougit
  const TEMPO = { titre: 800, ligne: 900, reddition: 700, reflexion: 60, case: 92, arrivee: 40, elan: 190, suite: 200, apresCoup: 170, retour: 120, garde: 130, annonce: 400, chute: 280, disparition: 220, souffle: 260, vague: 900, debarque: 460, culbute: 230, plongee: 300, remonte: 340, glisse: 85, ordre: 260, pouvoir: 280, decor: 15000 }; // en ms, a vitesse 1 ; decor : ce qu'on l'attend, au plus
  const ALLURE = { ennemi: 1.45, presse: 3 }; // tours ennemis un peu plus vifs ; Espace maintenu : avance rapide
  /** Ce que vaut l'equipe en Auto, face a un chef, a la difficulte choisie. */
  const sansOrdres = () => R.SANS_ORDRES[S.options.difficulte] || R.SANS_ORDRES.houle;
  const seul = (geste) => HAKI.auto(geste, S, sansOrdres(), S.options.difficulte), autoCoute = () => seul('attaque') < 1 || seul('defense') > 1; // ce que vaut un coup en Auto ici, et s'il y perd quelque chose
  const coutSansOrdres = () => [['attaque', 'de dégâts'], ['defense', 'reçus']].map(([geste, mot]) => { const n = Math.round((seul(geste) - 1) * 100); return `${n < 0 ? '−' : '+'}${Math.abs(n)} % ${mot}`; }).join(', '), direSansOrdres = () => `${S.haki > 0 ? 'Ici, tout le monde maîtrise le Haki. Sans tes ordres, l\'équipage se fait balayer' : `${S.boss ? 'Face à un chef' : S.donjon ? 'Dans un donjon' : 'À la 3e étoile'}, personne ne se bat bien sans tes ordres`} : ${coutSansOrdres()}.`;
  const { PRECISION } = HAKI;
  const TENUE = 400; // touche A gardee plus longtemps que ca, en ms : on ne voulait qu'un coup d'oeil

  // --- outils ----------------------------------------------------------------
  const cleCase = (c) => c.x + ',' + c.y;
  const unite = (uid) => R.unite(S.e, uid);
  /** Vrai pour ceux que l'on commande. S.moi : le camp que l'on joue, toujours 'joueur' sauf dans un duel ou l'on est a droite. */
  const mien = (u) => u.camp === S.moi;
  const camps = () => ({ joueur: S.moi, ennemi: S.moi === 'joueur' ? 'ennemi' : 'joueur' }); // ce que montrent les deux jauges d'elan : la notre, et la leur
  /** Nom affiche : celui du perso, ou le sien propre quand l'histoire lui en donne un. */
  const nomDe = (u) => u.surnom || D.PERSOS[u.id].nom;
  const vide = () => ({ deplacements: new Set(), cibles: new Set(), allies: new Set(), zone: new Set(), menaces: new Set(), flots: new Set(), reculs: [] });
  const pct = (part) => Math.round(part * 100) + '\u00a0%';
  const doux = (p) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);

  /** Vitesse du moment : celle choisie, un peu plus pour les ennemis, bien plus si le joueur maintient Espace. */
  function allureDe(scene) {
    const u = R.unite(scene.e, scene.e.actif), ennemi = u && u.camp !== scene.moi;
    return scene.options.vitesse * (ennemi ? ALLURE.ennemi : 1) * (scene.presse && !scene.tour ? ALLURE.presse : 1);
  }

  /** Anime pendant `ms`, ou jusqu'a ce que fn renvoie true. `reel` : ignore l'acceleration. */
  function animer(ms, fn, reel) {
    const scene = S;
    return new Promise((fini) => {
      let ecoule = 0, avant = performance.now();
      const pas = (t) => {
        if (scene.quitte) return fini();
        ecoule += (TEMOIN.fige() ? 0 : Math.max(0, Math.min(60, t - avant))) * (reel ? 1 : allureDe(scene)); avant = t;
        const p = Math.min(1, ecoule / ms), assez = fn(p) === true;
        return p < 1 && !assez ? requestAnimationFrame(pas) : fini();
      };
      requestAnimationFrame(pas);
    });
  }
  const attendre = (ms, reel) => animer(ms, () => {}, reel);

  function flotter(uid, texte, couleur, corps = 26, haut = 118) {
    const v = S.vis[uid], pile = S.textes.filter((f) => f.uid === uid && f.p < 0.45), hauteur = pile.reduce((s, f, i) => s + (i ? f.corps : (f.corps + corps) / 2), 0);
    S.textes = [...S.textes, { uid, texte, couleur, corps, x: v.x, sol: v.y, y: v.y - haut - hauteur, p: 0, duree: 1150 }];
  }
  const EBLOUIT = new Set(['foudre', 'arcs', 'eclairs', 'nova', 'impact']); // pales quand les animations sont calmes
  const effet = (type, champs) => { const f = VFX.PLANS[type] && !champs.serie ? { type: 'vfx', ...VFX.completer(type, champs) } : { type, ...champs }; S.effets = [...S.effets, { p: 0, duree: 380, ...f, ...(S.calme && EBLOUIT.has(f.fx) ? { pale: true } : {}) }]; };
  function eclats(x, sol, couleur, n) {
    const neufs = Array.from({ length: n }, () => { const a = Math.random() * 6.28, f = 2 + Math.random() * 6; return { x, y: sol - 60, sol, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 2, g: 0.28, r: 2 + Math.random() * 4, vie: 1, usure: 0.03 + Math.random() * 0.03, couleur }; });
    S.particules = [...S.particules, ...neufs].slice(-260);
  }

  function glisser(uid, x, y, ms, anim = 'course') {
    const v = S.vis[uid], x0 = v.x, y0 = v.y; if (Math.hypot(x - x0, y - y0) < 2) return Promise.resolve();
    if (anim) v.anim = anim;
    return animer(ms, (p) => { v.x = x0 + (x - x0) * doux(p); v.y = y0 + (y - y0) * doux(p); });
  }

  /** Suit un chemin d'une traite : la vitesse ne retombe pas a chaque case. */
  function suivre(uid, points, ms, vole = false) {
    const v = S.vis[uid], n = points.length - 1; let etape = -1; v.anim = 'course';
    return animer(ms, (p) => {
      const q = Math.min(n, (p * 0.6 + doux(p) * 0.4) * n), i = Math.min(n - 1, Math.floor(q)), a = points[i], b = points[i + 1], k = q - i;
      if (i !== etape) { etape = i; SONS.jouer('pas'); if (Math.abs(b.x - a.x) > 30) v.sens = Math.sign(b.x - a.x); }
      v.x = a.x + (b.x - a.x) * k; v.y = a.y + (b.y - a.y) * k; if (vole) v.vol = p >= 1 ? 0 : Math.min(1, 4 * p, 4 * (1 - p)) * HAUTEUR_VOL;
    });
  }

  // --- interface -------------------------------------------------------------
  function el(balise, classe, texte) { const n = document.createElement(balise); if (classe) n.className = classe; if (texte !== undefined) n.textContent = texte; return n; }

  function bouton(classe, titre, detail, action, touche) {
    const b = el('button', classe); b.type = 'button'; b.append(el('strong', '', titre)); if (detail) b.append(typeof detail === 'string' ? el('small', '', detail) : detail);
    if (touche) { b.append(el('kbd', '', touche)); b.setAttribute('aria-keyshortcuts', touche); }
    b.addEventListener('click', () => { SONS.jouer('clic'); action(); }); return b;
  }

  /** Ordre de bord, une fois par combat. Le survoler montre ce qu'il ferait. */
  function boutonOrdre() {
    const o = S.e.ordre && ORDRES.lire(S.e.ordre), b = bouton('petit hud-ordre', o ? o.nom : '', o ? o.court : '', () => commander({ type: 'ordre' }), '6'), voir = (oui) => () => { S.ordreVu = oui; majSurbrillance(); };
    b.hidden = !o; if (o) b.title = `Ordre de ton navire, une fois par combat, sans finir ton tour. ${o.texte}`; ['pointerenter', 'focus'].forEach((t) => b.addEventListener(t, voir(true))); ['pointerleave', 'blur'].forEach((t) => b.addEventListener(t, voir(false))); return b;
  }

  /** « Entrer dans la Zone » : le bouton n'apparait que lorsqu'un tres grand nom reste seul debout. Voir transe.js. */
  function boutonTranse() { const b = bouton('hud-transe', 'Entrer dans la Zone', el('small'), () => commander({ type: 'transe' }), 'Z'); b.hidden = true; return b; }
  function majTranse() {
    const b = S.hud.transe; b.hidden = !S.tour || !TRANSE.possible(S.e); if (b.hidden) return;
    const { nom, couleur, texte, duree } = TRANSE.lire(unite(S.e.actif)); b.style.setProperty('--ton', couleur); b.title = `${nom}, une fois par combat, sans finir ton tour. Dure ${duree} tours.`; b.querySelector('small').textContent = `${texte}.`;
  }

  /** « Voir a travers » : les persos deviennent transparents et ne prennent plus le clic. Seules les cases se visent, meme celle qu'un geant cachait. */
  function voirCases(oui) { S.cases = oui; S.hud.percer.setAttribute('aria-pressed', String(oui)); S.vue.toile.classList.toggle('vise-cases', oui); S.reviser(); }
  function boutonPercer() {
    const b = bouton('petit hud-percer', 'Voir à travers les persos', '', () => voirCases(!S.cases), 'A'); b.setAttribute('aria-pressed', 'false'); b.title = 'Les persos deviennent transparents, et tu ne vises plus que les cases. Appuie encore sur A pour revenir, ou garde la touche enfoncée pour un coup d\'œil.';
    b.addEventListener('click', (ev) => { if (ev.detail) b.blur(); }); return b; // a la souris, Espace doit rester au bon moment
  }

  function monterHud(racine, signal) {
    const h = el('div', 'hud'); h.dataset.climat = S.biome; const haut = el('div', 'hud-haut'), bas = el('div', 'hud-bas');
    const elan = (camp, nom) => { const b = el('div', 'elan elan-' + camp); b.append(el('span', '', nom), el('div', 'elan-points')); return b; };
    const file = el('ol', 'file'); file.setAttribute('aria-label', 'Ordre des tours');
    haut.append(elan('joueur', 'Ton élan'), file, elan('ennemi', 'Élan ennemi')); if (S.moi !== 'joueur') haut.classList.add('a-droite');
    const reglages = el('div', 'hud-reglages'), rappel = el('div', 'hud-sans-ordres', `Sans tes ordres : ${coutSansOrdres()}`); rappel.hidden = true;
    const auto = bouton('petit', 'Auto', '', () => { S.auto = !S.auto; auto.setAttribute('aria-pressed', S.auto); rappel.hidden = !(S.auto && autoCoute()); if (S.auto && autoCoute()) { dire(direSansOrdres()); SONS.jouer('refus'); } commander({ type: 'reglage' }); }); auto.setAttribute('aria-pressed', 'false'); if (autoCoute()) auto.title = direSansOrdres();
    const vite = bouton('petit', 'Vitesse ' + S.options.vitesse, '', () => { const v = S.options.vitesse % VITESSE_MAX + 1; S.options = { ...S.options, vitesse: v }; vite.firstChild.textContent = 'Vitesse ' + v; S.surOption({ vitesse: v }); });
    const quitter = bouton('petit', 'Abandonner', '', () => { if (quitter.dataset.sur) { S.quitte = true; commander({ type: 'reglage' }); } else { quitter.dataset.sur = '1'; quitter.firstChild.textContent = 'Sûr ?'; setTimeout(() => { delete quitter.dataset.sur; quitter.firstChild.textContent = 'Abandonner'; }, 2500); } });
    const memento = MEMENTO.creer({ noeud: el, unites: () => S.e.unites, nomDe, annonces: S.options.annonces, signal });
    const sablier = el('div', 'hud-sablier'); sablier.hidden = true; sablier.setAttribute('role', 'timer'); const emotes = S.emotes ? EMOTES.creer({ noeud: el, cadre: h, tete: S.vue.tete, qui: porteur, rang: S.emotes.rang, ordinateur: !S.duel, envoyer: (cle) => { if (S.duel) S.duel.dire({ t: 'emote', cle }); }, signal }) : null; if (emotes && S.duel) S.duel.surEmote(emotes.recevoir);
    reglages.append(memento.noeud, ...(emotes ? [emotes.noeud] : []), sablier, ...(S.sansAuto ? [] : [auto]), vite, quitter, rappel);
    const message = el('p', 'hud-message'); message.setAttribute('role', 'status');
    const infos = el('div', 'hud-infos'); infos.hidden = true;
    const defis = el('ul', 'hud-defis');
    const ordre = boutonOrdre();
    const gauche = el('div', 'hud-gauche'), percer = boutonPercer(), transe = boutonTranse(); gauche.append(message, transe, defis, ordre); h.append(haut, percer, reglages, gauche, infos, bas); racine.append(h); S.hud = { racine: h, emotes, percer, file, message, defis, ordre, transe, infos, bas, memento, sablier, elan: { joueur: h.querySelector('.elan-joueur .elan-points'), ennemi: h.querySelector('.elan-ennemi .elan-points') } };
  }

  /** Celui qui porte une emote : celui qui joue s'il est de ce camp, sinon le premier encore debout. */
  const porteur = (nous) => { const debout = R.vivants(S.e).filter((u) => mien(u) === nous && ['joueur', 'ennemi'].includes(u.camp)); return (debout.find((u) => u.uid === S.e.actif) || debout[0] || {}).uid; };
  const dire = (texte) => { S.hud.message.textContent = texte; };

  /** Change un attribut ou une classe seulement s'il est different : ecrire dans la page coute cher. */
  const ecrire = (n, champ, valeur) => { if (n[champ] !== valeur) n[champ] = valeur; };

  /** File des tours : chaque place garde son portrait tant que c'est le meme combattant. */
  function majFile() {
    const suite = R.prochains(S.e, PLACES_FILE), places = S.hud.file.children;
    suite.forEach((uid, i) => {
      const u = unite(uid), pret = R.prepare(u), li = places[i] || S.hud.file.appendChild(el('li')), taille = i ? 42 : 54;
      const qui = EVOLUTIONS.image(u); if (li.dataset.id !== qui) { li.dataset.id = qui; li.replaceChildren(S.vignette(qui, taille, taille, 'tete')); }
      ecrire(li, 'className', (mien(u) ? 'joueur' : 'ennemi') + (i ? '' : ' actif') + (pret ? ' prepare' : '') + (u.marques.length ? ' champion' : '') + (TRANSE.enCours(u) ? ' transe' : '')); ecrire(li, 'title', nomDe(u) + (pret ? ' prépare ' + R.technique(u.annonce.cle, u).nom : ''));
    });
    while (places.length > suite.length) places[places.length - 1].remove();
  }

  function majElan(camp) {
    const n = S.hud.elan[camp], plein = S.e.elan[camps()[camp]]; if (!n.children.length) n.append(...Array.from({ length: R.ELAN_MAX }, () => el('i')));
    [...n.children].forEach((i, k) => ecrire(i, 'className', k < plein ? 'plein' : '')); n.setAttribute('aria-label', plein + ' sur ' + R.ELAN_MAX);
  }

  function majHaut() {
    if (!S.fougue && AIRS.emballe(S.e)) { S.fougue = true; SONS.fougue(1); } // une fois emballee, la musique le reste jusqu'au bout
    majFile(); S.hud.memento.maj(); ['joueur', 'ennemi'].forEach(majElan);
    majDefis();
  }

  const SIGNES = { tenu: 'en bonne voie', afaire: 'à faire', perdu: 'manqué' };
  /** Ou en est l'objectif, a la suite du numero de manche. */
  const SUITES = {
    prise: (but, prise) => `. Drapeaux : toi ${prise.joueur} sur ${but.points}, eux ${prise.ennemi} sur ${but.leurs}`,
    garde: (but, prise) => `. Dans ${S.enjeu || 'la place'} : ${prise.ennemi} sur ${but.points}`,
    sortie: (but) => (S.e.manche < but.arrivee ? `. Le navire accoste à la manche ${but.arrivee}` : `. Sur ${S.enjeu || 'le quai'} : ${R.auxDrapeaux(S.e, 'joueur').length} sur ${R.vivants(S.e, 'joueur').length}`),
    chrono: (but) => (S.e.manche === but.limite ? '. Dernière chance !' : ''),
  };
  /** Numero de manche et defis de l'ile, a jour. */
  const suiteDe = () => { const { but, prise, vague, vaguesTotal } = S.e; return (vaguesTotal > 1 ? `, vague ${vague} sur ${vaguesTotal}` : '') + (but && SUITES[but.type] ? SUITES[but.type](but, prise) : ''); };
  const manches = () => { const max = S.e.but && (S.e.but.manches || S.e.but.limite), maree = R.casesMaree(S.e).length ? '. L\'eau monte à la prochaine' : S.e.manche >= R.MANCHE_TEMPETE ? (R.vivants(S.e, 'ennemi').some((u) => u.seul) ? '. La tempête blesse ton équipe' : '. La tempête blesse tout le monde') : S.e.orage && S.e.manche >= S.e.orage.des ? `. ${S.e.orage.dit}` : ''; return (max ? `Manche ${Math.min(S.e.manche, max)} sur ${max}` : 'Manche ' + S.e.manche) + suiteDe() + maree; };

  function majDefis() {
    const defis = S.suivre(S.e).map((d) => { const li = el('li', d.statut); li.append(el('b', '', d.nom), ' ', el('span', '', d.texte)); li.title = d.texte; li.setAttribute('aria-label', `${d.nom}, ${SIGNES[d.statut]}. ${d.texte}`); return li; });
    S.hud.defis.setAttribute('aria-label', ['Manche', S.objectif && 'objectif', defis.length && 'défis de l\'île'].filter(Boolean).join(', '));
    S.hud.defis.replaceChildren(el('li', 'manche', manches()), ...(S.objectif ? [el('li', 'objectif', S.objectif)] : []), ...defis);
  }

  /** Bulle du combattant survole : force, faiblesse, etats, liens. */
  function majInfos() {
    const h = S.survol, u = h && R.uniteEn(S.e, h.x, h.y), sol = h && !u && R.terrainEn(S.e, h.x, h.y); S.hud.infos.hidden = !u && !sol; if (!u && !sol) return;
    if (sol) { S.hud.infos.classList.toggle('a-gauche', h.x >= R.COLS / 2); S.hud.infos.replaceChildren(FICHES.lieu(sol)); return; }
    S.hud.infos.classList.toggle('a-gauche', u.x >= R.COLS / 2); // du cote oppose, pour ne pas cacher les voisins
    S.hud.infos.replaceChildren(FICHES.bulle(u, R.liens(S.e, u), R.flechee(S.e, u), FORCES.lire(S.e, u), S.vignette(EVOLUTIONS.image(u), 58, 58, 'tete')));
  }

  function majBas() {
    majTranse(); S.hud.racine.classList.toggle('en-action', !S.tour); // un conseil ne s'affiche que quand c'est au joueur de choisir
    S.hud.ordre.disabled = !S.tour || !ORDRES.possible(S.e); if (!S.e.ordre && !S.hud.ordre.hidden) { S.hud.ordre.classList.add('donne'); S.hud.ordre.querySelector('small').textContent = 'ordre donné'; }
    const u = unite(S.e.actif), p = D.PERSOS[u.id], T = S.tour, fiche = el('div', 'fiche'), infos = el('div'), actions = el('div', 'actions');
    const vie = el('span', 'vie' + (u.pv < u.pvMax * PV_BAS ? ' basse' : '')), plein = el('i'); plein.style.width = `${u.pv / u.pvMax * 100}%`; vie.append(plein);
    infos.append(el('strong', '', nomDe(u)), ...(u.phase || u.stade ? [el('span', 'style forme', u.phase ? PHASES.lire(u).titre : EVOLUTIONS.trouver(u.id, u.forme).nom)] : []), el('span', 'style', `Niveau ${u.niveau}. ${D.STYLES[u.style].nom} bat ${D.STYLES[D.STYLES[u.style].bat].nom}.`), vie, el('span', 'pv', u.pvMax < 1000 ? `${u.pv} / ${u.pvMax} PV` : `${u.pv}/${u.pvMax}`));
    const signe = SOIGNEURS.insigne(u.id); if (signe) { const n = el('i', `insigne ${signe.classe}`); n.title = signe.nom; infos.firstChild.append(n); }
    infos.append(FICHES.resume(u, R.liens(S.e, u), R.flechee(S.e, u)));
    fiche.append(S.vignette(EVOLUTIONS.image(u), 78, 78, 'tete'), infos); S.hud.bas.replaceChildren(fiche, actions);
    if (!T) { actions.append(el('p', 'attente', mien(u) ? 'En action…' : S.duel ? `${S.duel.nom} choisit son coup…` : 'Tour de l\'adversaire… Maintiens Espace pour accélérer.')); return; }
    const choix = (cle, titre, detail, touche, bloque) => { const b = bouton('action' + (T.cle === cle ? ' choisi' : ''), titre, detail, () => commander({ type: 'cle', cle }), touche); b.disabled = bloque; b.setAttribute('aria-pressed', T.cle === cle); b.dataset.action = cle; return b; };
    /** Prix ou gain d'une action : des losanges d'elan, puis un mot. */
    const cout = (n, mot, gain) => { const s = el('small'), l = el('span', gain ? 'cout gain' : 'cout'); l.setAttribute('aria-label', `${gain ? 'rapporte' : 'coûte'} ${n} élan`); if (gain) l.append('+'); l.append(...Array.from({ length: n }, () => el('i'))); s.append(...(n ? [l] : []), mot); return s; };
    const attaque = (cle, gain, touche) => { const t = R.technique(cle, u), b = choix(cle, t.nom + (MAITRISE.SIGNES[u.maitrises[cle]] ? ' ' + MAITRISE.SIGNES[u.maitrises[cle]] : ''), cout(gain || t.cout, D.NATURES[t.nature].nom, gain), touche, S.e.elan[S.moi] < t.cout || (u.muet && cle !== 'attaque')); b.title = FICHES.expliquer(t, u.id); actions.append(b); };
    attaque('attaque', R.technique('attaque', u).sansElan ? 0 : 1, '1'); u.techniques.forEach((cle, i) => attaque(cle, 0, TOUCHES_TECHNIQUES[i]));
    const garde = bouton('action', 'Garde', cout(1, 'finit le tour', 1), () => commander({ type: 'garde' }), '4'); garde.dataset.action = 'garde'; actions.append(garde);
    const pousse = choix('bousculer', 'Bousculer', 'Pousse d\'une case', '5', !R.bousculables(S.e, u).length); pousse.title = R.technique('bousculer', u).texte; actions.append(pousse);
    const retour = bouton('action retour', 'Annuler', '', () => commander({ type: 'annuler' }), 'Échap'); retour.disabled = !T.cle && (!T.bouge || T.fixe); actions.append(retour);
  }

  // --- choix du joueur -------------------------------------------------------
  /** Conseil face aux coups annonces ; un colosse ne recule pas, inutile de le suggerer. */
  const conseilAnnonce = (lanceurs) => 'Zone violette : un coup va y tomber. ' + (lanceurs.every((u) => B.possede(u, 'inebranlable')) ? 'Quitte-la : rien ne fait reculer celui qui le prépare.' : 'Quitte-la, ou frappe celui qui le prépare avec l\'attaque simple : il recule s\'il a la place.');
  /** Une commande donnee pendant que le combattant marche est gardee : elle part des qu'il arrive. */
  const gardable = (c) => c.type === 'cle' || c.type === 'garde' || (c.type === 'case' && Boolean(R.uniteEn(S.e, c.x, c.y)));
  const commander = (c) => { if (!S) return; if (S.resoudre) { const r = S.resoudre; S.resoudre = null; r(c); } else if (S.marche && gardable(c)) S.gardee = c; };
  const attendreCommande = () => new Promise((ok) => { const c = S.gardee; S.gardee = null; if (c) ok(c); else S.resoudre = ok; });

  /** Baril ou canon charge : on peut l'attaquer comme quelqu'un. */
  const machine = (c) => { const t = R.terrainEn(S.e, c.x, c.y); return t === 'baril' || t === 'canon' ? t : null; };
  /** Trouve la visee qui touche la case cliquee : quelqu'un, un baril ou un canon. */
  function viseePour(u, cle, x, y) {
    const v = R.casesVisables(S.e, u, cle), exact = v.find((c) => c.x === x && c.y === y);
    const visee = exact || v.find((c) => R.casesTouchees(S.e, u, cle, c.x, c.y).some((k) => k.x === x && k.y === y));
    return visee && (R.ciblesTouchees(S.e, u, cle, visee.x, visee.y).length || R.barilsTouches(S.e, u, cle, visee.x, visee.y).length) ? visee : null;
  }

  /** Vrai si son attaque simple blesse, et si elle soigne : celle de Vegapunk fait les deux. */
  const frappe = (u) => Boolean(R.technique('attaque', u).puissance), soigne = (u) => R.technique('attaque', u).forme === 'soin';
  /** Vrai si cette attaque, visee la, va a l'un des siens au lieu de frapper : celle de Law. */
  const vaAuxSiens = (u, t, x, y) => { const v = (t.secours || t.pacte || t.recoud) && R.uniteEn(S.e, x, y); return Boolean(v) && v.camp === u.camp && (Boolean(t.pacte) || v.uid !== u.uid); };
  /** « +5 % d'attaque » : ce qu'un pacte (Domi Reversi) donne ou prend. */
  const direPacte = (n) => `${n > 0 ? '+' : '−'}${Math.round(Math.abs(n) * 100)} % d'attaque`;

  /** Meilleure case d'ou frapper `cible` en se deplacant d'abord. */
  function approche(u, cible) {
    const options = Object.values(R.deplacements(S.e, u)).map((c) => { const e = R.deplacer(S.e, u.uid, c.x, c.y), moi = R.unite(e, u.uid); return R.distance(moi, cible) <= u.portee ? { c, note: R.estimer(e, moi, cible, 'attaque').montant - c.chemin.length * 0.5 } : null; }).filter(Boolean);
    return options.length ? options.reduce((a, b) => (b.note > a.note ? b : a)).c : null;
  }

  /** Zones annoncees et degats a venir dans l'etat e : le vrai, ou celui qu'aurait le combat apres le geste survole. */
  function majMenaces(e) {
    S.surbrillance.menaces = new Set(R.vivants(e).flatMap((u) => R.casesAnnoncees(e, u)).map(cleCase));
    S.surbrillance.flots = new Set(R.casesMaree(e).map(cleCase));
    S.alertes = R.menaces(e).map(({ uid, montant, allie }) => ({ uid, montant, allie }));
  }

  /** Ou finiront ceux que le geste repousse : une fleche par personne, jusqu'a la case d'arrivee, ou jusqu'a l'eau. */
  function prevoirReculs(etat, prevu, s) {
    s.reculs = prevu.impacts.filter((i) => !i.baril).map((i) => { const a = R.unite(etat, i.uid), b = R.unite(prevu.etat, i.uid), but = i.plouf || b; return i.plouf || (i.choc !== undefined && (a.x !== b.x || a.y !== b.y)) ? { de: { x: a.x, y: a.y }, a: { x: but.x, y: but.y }, eau: Boolean(i.plouf) } : null; }).filter(Boolean);
  }
  /** Ce que donnerait l'ordre de bord, montre quand on le survole. */
  function prevoirOrdre(s) {
    const r = ORDRES.donner(S.e); prevoirReculs(S.e, r, s); if (S.e.ordre === 'doublon') S.apercu.push({ uid: S.e.actif, montant: 0, notes: [], bon: true, libelle: 'Rejoue' });
    r.impacts.filter((i) => !i.baril).forEach((i) => { const perte = (i.choc || 0) + (i.bu || 0), libelle = i.soin ? '+' + i.soin : i.etatPose || i.use || i.annule ? MEMENTO.direSuite(i) : perte ? '−' + perte + suiteDuCoup(i) : i.choc !== undefined ? 'recule' : ''; if (libelle) S.apercu.push({ uid: i.uid, montant: perte, notes: [], bon: Boolean(i.allie), libelle }); });
    prevoirSouffle(r.impacts.filter((i) => i.baril), s);
  }
  const suiteDuCoup = (i) => (!i ? '' : i.plouf ? ' À L\'EAU' : i.choc ? ' choc' : '');

  function majSurbrillance() {
    const s = vide(), T = S.tour; S.apercu = []; S.surbrillance = s; majMenaces(S.e); if (!T) return;
    const u = unite(S.e.actif), h = S.survol;
    if (S.ordreVu && ORDRES.possible(S.e)) { prevoirOrdre(s); return; }
    const cle = T.cle || 'attaque';
    if (!T.cle && !T.bouge) Object.values(R.deplacements(S.e, u)).forEach((c) => s.deplacements.add(cleCase(c)));
    const coup = R.technique(cle, u), { forme } = coup, amis = forme === 'soin' || forme === 'cri', visables = cle === 'bousculer' ? R.bousculables(S.e, u) : T.cle ? R.casesVisables(S.e, u, cle) : R.viseesUtiles(S.e, u, cle);
    visables.forEach((v) => (T.cle && !R.enCroix(coup) ? R.casesTouchees(S.e, u, cle, v.x, v.y) : !T.cle && amis ? R.ciblesTouchees(S.e, u, cle, v.x, v.y) : [v]).forEach((c) => ((amis && !(c.camp && c.camp !== u.camp)) || vaAuxSiens(u, coup, c.x, c.y) ? s.allies : s.cibles).add(cleCase(c))));
    if (!h) return;
    if (R.terrainEn(S.e, h.x, h.y) === 'canon') R.tirDe(S.e, h).forEach((c) => s.zone.add(cleCase(c)));
    let depuis = u, etat = S.e; const cible = R.uniteEn(S.e, h.x, h.y);
    if (!T.cle && cible && cible.camp !== u.camp && !frappe(u)) return;
    if (!T.cle && !T.bouge && cible && cible.camp !== u.camp && R.distance(u, cible) > u.portee) { const c = approche(u, cible); if (c) { etat = R.deplacer(S.e, u.uid, c.x, c.y); depuis = R.unite(etat, u.uid); s.zone.add(cleCase(c)); } }
    const visee = depuis === u ? viseePour(u, cle, h.x, h.y) : cible;
    if (!visee) { if (s.deplacements.has(cleCase(h)) && !cible) majMenaces(R.deplacer(S.e, u.uid, h.x, h.y)); return; }
    const prevu = R.prevoir(etat, u.uid, cle, visee.x, visee.y), suite = (uid) => prevu.impacts.find((i) => i.uid === uid && !i.baril); majMenaces(prevu.etat); prevoirReculs(etat, prevu, s); prevu.tirs.forEach((t) => t.zone.forEach((c) => s.zone.add(cleCase(c))));
    if (T.cle) R.casesTouchees(S.e, u, cle, visee.x, visee.y).forEach((c) => s.zone.add(cleCase(c)));
    const vises = R.ciblesTouchees(etat, depuis, cle, visee.x, visee.y), aCompter = { ...etat, touches: R.fouleDe(coup, u, vises) }; // certains talents frappent plus fort quand on touche plusieurs ennemis
    vises.forEach((c) => { const allie = c.camp === u.camp, t = R.technique(cle, u), est = allie ? { montant: 0, notes: [] } : R.estimer(aCompter, depuis, c, cle), i = allie ? null : suite(c.uid), plus = i ? (i.choc || 0) + (i.bu || 0) : 0; const recoud = allie && t.recoud ? R.soinDe({ soin: t.recoud }, c) : 0; if (allie && t.forme === 'permute' && !recoud) return; S.apercu.push({ uid: c.uid, montant: est.montant + plus, notes: est.notes, bon: allie, libelle: t.pacte ? direPacte(allie ? t.pacte : -t.pacte) : recoud ? '+' + recoud : (t.forme === 'soin' || t.secours) && allie ? '+' + R.soinDe(t, c) : t.forme === 'cri' ? MEMENTO.direSuite(suite(c.uid)) : est.montant + plus ? '−' + (est.montant + plus) + suiteDuCoup(i) : 'recule' }); });
    prevoirSouffle(prevu.impacts.filter((i) => i.baril), s);
  }

  /** Ajoute a l'apercu ce que les barils feront, amis compris. */
  function prevoirSouffle(souffles, s) {
    souffles.forEach((i) => { const u = unite(i.uid), deja = S.apercu.find((a) => a.uid === i.uid && a.montant), montant = i.montant + (deja ? deja.montant : 0), a = { uid: i.uid, montant, notes: deja ? deja.notes : [], bon: false, libelle: `−${montant} ${mien(u) ? 'AÏE' : 'boum'}` }; S.apercu = [...S.apercu.filter((x) => x !== deja), a]; s.zone.add(cleCase(u)); });
  }

  const rafraichir = () => { majHaut(); majBas(); majSurbrillance(); majInfos(); };

  /** Montre le conseil du moment, une fois pour toutes. Renvoie de quoi le retirer. */
  function conseiller(uid) {
    const vus = S.options.conseils || [], c = CONSEILS.prochain(S.e, uid, vus, { minutage: S.options.minutage, haki: S.haki }); if (!c) return null;
    const conseils = [...vus, c.cle]; S.options = { ...S.options, conseils }; S.surOption({ conseils, aideVue: true }); return CONSEILS.monter(S.hud.racine, c);
  }
  /** Note des conseils comme deja vus : le tutoriel les a dits a sa facon. */
  const marquerVus = (cles) => { const conseils = [...new Set([...(S.options.conseils || []), ...cles])]; S.options = { ...S.options, conseils }; S.surOption({ conseils, aideVue: true }); };
  async function tourJoueur(uid) { const guide = Boolean(S.guide && S.guide.actif()), arreter = S.duel ? retourner(true) : null, retirer = guide || arreter ? arreter || (() => {}) : conseiller(uid); try { await jouerTour(uid, Boolean(retirer)); } finally { if (retirer) retirer(); } }

  async function seGarder(uid) { S.e = R.garder(S.e, uid); flotter(uid, 'Garde', '#bfe4ff', 22); SONS.jouer('parade'); await attendre(TEMPO.garde); }
  /** Remet le combat comme il etait au debut de ce tour, avant que uid ne marche. */
  function ramener(uid, depart) { S.e = depart; const u = unite(uid), p = RENDU.proj(u.x, u.y); Object.assign(S.vis[uid], { x: p.x, y: p.y, sens: u.sens }); }

  /** conseille : un conseil est deja a l'ecran, inutile de repeter la consigne habituelle. */
  async function jouerTour(uid, conseille) {
    let depart = S.e; S.gardee = null; S.tour = { cle: null, bouge: false, fixe: false }; const contre = R.menaces(S.e).filter((m) => !m.allie).map((m) => unite(m.par)); dire(TRANSE.possible(S.e) ? `Il ne reste que ${nomDe(unite(uid))} debout. Touche Z : la Zone, sans finir ton tour.` : contre.length ? conseilAnnonce(contre) : conseille ? '' : 'Déplace-toi (cases bleues), puis attaque ou choisis une technique.');
    const revenir = () => { ramener(uid, depart); S.tour = { cle: null, bouge: false, fixe: false }; if (S.duel) S.duel.dire({ t: 'retour' }); };
    for (;;) {
      // Auto et Abandonner peuvent etre presses pendant une marche : on les verifie avant d'attendre
      if (S.quitte) return;
      const fixe = S.tour.fixe; // un ordre donne apres un deplacement : on ne revient plus en arriere
      if (S.auto) { if (S.tour.bouge && !fixe) revenir(); S.tour = null; await tourOrdi(uid, fixe); return; }
      rafraichir(); if (S.guide) { await S.guide.tour(uid, S.tour); if (S.quitte || S.auto) continue; }
      const c = await attendreCommande(), u = unite(uid), T = S.tour;
      if (c.type === 'reglage') continue;
      if (S.guide && !S.guide.permet(c)) continue;
      if (c.type === 'garde') { S.tour = null; if (S.duel) S.duel.dire({ t: 'garde' }); await seGarder(uid); return; }
      if (c.type === 'ordre') { if (!ORDRES.possible(S.e)) continue; S.tour = null; await donnerOrdre(uid); if (tourFini(uid)) return; depart = S.e; S.tour = { cle: null, bouge: T.bouge, fixe: T.bouge }; continue; }
      if (c.type === 'transe') { if (!TRANSE.possible(S.e)) continue; S.tour = null; if (S.duel) S.duel.dire({ t: 'transe' }); await entrerTranse(uid); if (S.quitte) return; depart = S.e; S.tour = { cle: null, bouge: T.bouge, fixe: T.bouge }; continue; }
      if (c.cle === 'bousculer' && !R.bousculables(S.e, u).length) { dire('Personne à bousculer à côté de toi.'); SONS.jouer('refus'); continue; }
      if (c.type === 'cle') { S.tour = { ...T, cle: T.cle === c.cle ? null : c.cle }; if (c.clavier && S.tour.cle) viserPremier(u, S.tour.cle); dire(S.tour.cle ? conseil(S.tour.cle, u) : 'Choisis une case ou une action.'); continue; }
      if (c.type === 'annuler') {
        if (T.cle) S.tour = { ...T, cle: null };
        else if (T.bouge && !T.fixe) revenir();
        continue;
      }
      if (await jouerCase(uid, u, T, c)) return;
    }
  }

  /** Ceux que cette action peut toucher ou soigner, d'ici. */
  const utiles = (u, cle) => (cle === 'bousculer' ? R.bousculables(S.e, u) : R.viseesUtiles(S.e, u, cle));
  /** Au clavier, le curseur saute sur la cible la plus proche, sauf s'il en montre deja une. */
  function viserPremier(u, cle) {
    const l = utiles(u, cle), h = S.survol; if (!l.length || (h && l.some((v) => v.x === h.x && v.y === h.y))) return;
    const [{ x, y }] = [...l].sort((a, b) => R.distance(u, a) - R.distance(u, b)); S.survol = { x, y };
  }

  const conseil = (cle, u) => FICHES.expliquer(R.technique(cle, u), u.id, u.talents);

  /** Traite un clic sur une case. Renvoie true si le tour est termine. */
  async function jouerCase(uid, u, T, c) {
    const cible = R.uniteEn(S.e, c.x, c.y), refuser = (texte) => { dire(texte); SONS.jouer('refus'); return false; };
    if (T.cle === 'bousculer' && !R.bousculables(S.e, u).some((b) => b.x === c.x && b.y === c.y)) return refuser(cible ? 'Impossible de le faire reculer.' : 'Personne à bousculer ici.');
    if (T.cle) { const v = viseePour(u, T.cle, c.x, c.y); if (!v) return refuser('Personne à toucher ici.'); const cle = T.cle; S.tour = null; rafraichir(); await executer(uid, cle, v.x, v.y, c); return true; }
    if (cible && soigne(u) && (cible.camp === u.camp || !frappe(u))) { const v = cible.camp === u.camp && viseePour(u, 'attaque', c.x, c.y); if (!v) return refuser(cible.camp === u.camp ? 'Trop loin pour le soigner.' : `${R.technique('attaque', u).nom} soigne, et ne blesse personne. Choisis une technique.`); S.tour = null; rafraichir(); await executer(uid, 'attaque', v.x, v.y); return true; }
    if (cible && vaAuxSiens(u, R.technique('attaque', u), c.x, c.y)) { const v = viseePour(u, 'attaque', c.x, c.y); if (!v) return refuser(`${nomDe(cible)} a déjà tous ses PV.`); S.tour = null; rafraichir(); await executer(uid, 'attaque', v.x, v.y); return true; }
    if (cible && cible.camp !== u.camp) {
      if (R.distance(u, cible) > u.portee) { const a = T.bouge ? null : approche(u, cible); if (!a) return refuser('Hors de portée ce tour-ci.'); S.tour = null; rafraichir(); direMarche(a); await marcher(uid, a); } else { S.tour = null; rafraichir(); }
      await executer(uid, 'attaque', cible.x, cible.y); return true;
    }
    if (machine(c) && soigne(u)) return refuser(`${R.technique('attaque', u).nom} soigne, et ne déclenche rien.`);
    if (machine(c)) { const v = viseePour(u, 'attaque', c.x, c.y); if (!v) return refuser(machine(c) === 'canon' ? 'Ce canon est hors de portée. Va te placer à côté.' : 'Ce baril est hors de portée. Approche-toi, mais pas trop.'); S.tour = null; rafraichir(); await executer(uid, 'attaque', v.x, v.y); return true; }
    const but = T.bouge ? null : R.deplacements(S.e, u)[cleCase(c)];
    if (!but || !but.chemin.length) return T.bouge ? refuser('Tu as déjà bougé. Attaque, ou mets-toi en garde.') : refuser('Case inaccessible.');
    S.tour = null; majSurbrillance(); S.marche = true; direMarche(but); await marcher(uid, but); S.marche = false; S.tour = { cle: null, bouge: true, fixe: false }; dire('Attaque, utilise une technique, ou mets-toi en garde.'); return false;
  }

  // --- le duel : en face, quelqu'un joue. Voir face_a_face.js -----------------------------------
  const direMarche = ({ x, y }) => { if (S.duel) S.duel.dire({ t: 'marche', x, y }); };
  /** Le temps qui reste pour jouer, compte a rebours en haut de l'ecran. A zero, on se met en garde. Rend de quoi l'arreter. */
  function retourner(aMoi) {
    const n = S.hud.sablier, fin = Date.now() + S.duel.tour * 1000; let reste = -1; n.hidden = false; n.classList.toggle('sien', !aMoi);
    const pas = () => { const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); if (aMoi && !s) commander({ type: 'garde' }); if (s === reste) return; reste = s; n.textContent = String(s); n.classList.toggle('presse', aMoi && s <= 10); n.setAttribute('aria-label', aMoi ? `Il te reste ${s} secondes` : `${S.duel.nom} : ${s} secondes`); if (aMoi && s && s <= 5) SONS.jouer('clic'); };
    pas(); const minuteur = setInterval(pas, 200); return () => { clearInterval(minuteur); n.hidden = true; };
  }
  /** Vrai si ce geste est permis a u : une attaque a lui, qu'il peut payer, sur une case qu'elle atteint. */
  function permis(u, { cle, x, y }) {
    if (cle === 'bousculer') return R.bousculables(S.e, u).some((b) => b.x === x && b.y === y);
    return (cle === 'attaque' || (u.techniques.includes(cle) && !u.muet)) && S.e.elan[u.camp] >= R.technique(cle, u).cout && Boolean(R.casesVisables(S.e, u, cle).some((c) => c.x === x && c.y === y) || (cle === 'attaque' && R.uniteEn(S.e, x, y) && R.distance(u, { x, y }) <= u.portee));
  }
  /** Le tour de l'adversaire : on refait ici ce qu'il fait chez lui. Un geste que les regles refusent arrete le duel. */
  async function tourDistant(uid) {
    let depart = S.e, bouge = false, fixe = false; // fixe : il est entre dans la Zone apres avoir marche, il ne revient plus en arriere
    const arreter = retourner(false); rafraichir(); dire(`À ${S.duel.nom} de jouer.`);
    try {
      for (;;) {
        const m = await S.duel.geste(); if (!m || S.quitte) return;
        if (m.t === 'garde') { await seGarder(uid); return; }
        if (m.t === 'transe') { if (!TRANSE.possible(S.e)) { S.duel.contester(); return; } await entrerTranse(uid); if (S.quitte) return; depart = S.e; fixe = bouge; rafraichir(); continue; }
        if (m.t === 'retour') { if (fixe) { S.duel.contester(); return; } ramener(uid, depart); bouge = false; continue; }
        if (m.t === 'geste') { arreter(); if (!permis(unite(uid), m)) { S.duel.contester(); return; } await executer(uid, m.cle, m.x, m.y); return; }
        const but = !bouge && R.deplacements(S.e, unite(uid))[cleCase(m)]; if (!but) { S.duel.contester(); return; } bouge = true; await marcher(uid, but); if (S.quitte) return;
      }
    } finally { arreter(); }
  }
  /** Les deux anneaux ont parle : on applique le meme coup des deux cotes. note : la notre, ou null si l'attaque ne blesse personne en face. */
  async function conclureDuel(uid, cle, x, y, note, sansElan) {
    const u = unite(uid), n = note ? await S.duel.accorder(mien(u), note) : { a: 'rate', d: 'rate' }; if (!n || S.quitte) return; const eux = u.camp === 'joueur' ? 'ennemi' : 'joueur';
    if (note && mien(u) && n.d !== 'rate') flotter(uid, n.d === 'parfait' ? 'Paré !' : 'Bloqué', '#ffb59a', 22, 176);
    await conclure(uid, R.agir(S.e, uid, cle, x, y, PRECISION.attaque[n.a] * PRECISION.defense[n.d]), [...(n.a === 'parfait' && !sansElan ? [u.camp] : []), ...(n.d === 'parfait' ? [eux] : [])]);
  }

  /** fixe : le combattant a deja marche, il ne fait plus qu'agir. */
  async function tourOrdi(uid, fixe) {
    rafraichir(); dire(mien(unite(uid)) ? '' : nomDe(unite(uid)) + ' réfléchit…'); await attendre(TEMPO.reflexion); if (S.quitte) return;
    if (ORDRES.possible(S.e) && ORDRES.utile(S.e)) { await donnerOrdre(uid); if (tourFini(uid)) return; }
    if (IA.oser(S.e)) { await entrerTranse(uid); if (S.quitte) return; }
    const choix = IA.choisir(S.e, fixe); await marcher(uid, choix.case); if (S.quitte) return;
    if (choix.action) await executer(uid, choix.action.cle, choix.action.x, choix.action.y);
    else { S.e = R.garder(S.e, uid); flotter(uid, 'Garde', '#bfe4ff', 22); await attendre(TEMPO.garde); }
    if (!S.quitte) await preparer(uid);
  }

  /** En fin de tour, un ennemi peut annoncer une grosse attaque : elle tombera au debut de son prochain tour. */
  async function preparer(uid) {
    const a = IA.annonce(S.e); if (!a) return;
    const u = unite(uid), t = R.technique(a.cle, u); S.e = R.annoncer(S.e, uid, a.cle, a.x, a.y); S.vis[uid].sens = Math.sign(a.x - u.x) || S.vis[uid].sens;
    flotter(uid, 'Prépare ' + t.nom, VIOLET, 21, 150); SONS.jouer('cri'); dire(`${nomDe(u)} prépare ${t.nom}. ${conseilAnnonce([u])}`); majHaut(); majSurbrillance(); majInfos(); await attendre(TEMPO.annonce);
    if (S.e.signes.length > S.signes) { await montrerPouvoirs(); majHaut(); majSurbrillance(); majInfos(); }
  }

  // --- animations d'action ---------------------------------------------------
  async function marcher(uid, but) {
    const v = S.vis[uid];
    if (but.chemin.length) await suivre(uid, [{ x: v.x, y: v.y }, ...but.chemin.map((c) => RENDU.proj(c.x, c.y))], TEMPO.case * but.chemin.length + TEMPO.arrivee, unite(uid).dons.vole);
    if (S.quitte) return;
    S.e = R.deplacer(S.e, uid, but.x, but.y); v.sens = unite(uid).sens; v.anim = 'attente';
  }

  // --- l'anneau du bon moment : voir anneau.js ---------------------------------
  /** Ce que vaut un geste. En Auto contre un chef, les siens se battent sans ordres. */
  const justesse = (geste, note) => (S.auto ? seul(geste) : HAKI.justesse(geste, note, S.haki, S.options.difficulte));
  /** Ceux que le coup touche, celui de la case cliquee d'abord : c'est lui qui porte l'anneau. */
  const rangerVises = (touches, { x, y }) => [...touches].sort((a, b) => Number(b.x === x && b.y === y) - Number(a.x === x && a.y === y)).map((c) => c.uid);
  /** Ce que l'appui a donne, ecrit juste au-dessus de l'anneau : la ou le joueur regarde. */
  function direNote(a) {
    const [uid] = a.vises, n = NOTES[a.note], haut = ANNEAU.cercles(a, S.vue.tete(uid).h).mot; if (!n) { flotter(uid, MANQUES[a.sens], '#ffb3a1', 26, haut); SONS.jouer('manque'); return; }
    flotter(uid, a.defense ? n.defense : n.attaque, n.couleur, 27, haut); SONS.jouer(n.son);
  }
  /** Un appui, clic ou touche, a l'heure `quand`. Il compte pour l'anneau en cours ; juste apres sa fin, on dit au moins pourquoi il n'a servi a rien. */
  function appuyer(quand) {
    if (TEMOIN.fige()) return; const avant = S.anneau;
    if (avant) { S.anneau = ANNEAU.appuyer(avant, quand); if (!avant.note && S.anneau.note) direNote(S.anneau); return; }
    if (!S.echo || S.echo.note || S.tour || S.marche) return; S.echo = { ...S.echo, note: 'rate', sens: 'tard' }; direNote(S.echo);
  }
  /** Fait tourner l'anneau juste avant de dessiner l'image t : ce qu'on voit est ce qui compte. Fini, il s'efface pendant que le coup part. */
  function tournerAnneau(scene, t, dt) {
    if (scene.echo) { const age = scene.echo.age + dt; scene.echo = age < ANNEAU.TEMPS.tard ? { ...scene.echo, age } : null; }
    if (!scene.anneau) return; const a = ANNEAU.avancer(scene.anneau, t, TEMOIN.fige()); scene.anneau = a; if (!scene.quitte && !ANNEAU.fini(a)) return;
    const rendre = scene.rendreAnneau; Object.assign(scene, { anneau: null, rendreAnneau: null, echo: { ...a, age: 0 } }); rendre(a.note || 'rate');
  }
  /** Le bon moment : renvoie 'parfait', 'bon', 'rate', ou 'libre' pour qui a coupe l'anneau. Il va a son allure, meme quand on accelere le combat : on peut toujours parer. */
  async function minutage(vises, defense) {
    if (S.auto) return 'rate'; if (!S.options.minutage) return S.duel ? 'rate' : 'libre';
    S.echo = null; S.anneau = ANNEAU.creer({ vises, defense, lenteur: S.guide ? S.guide.anneau(defense) : 1 });
    const note = await new Promise((ok) => { S.rendreAnneau = ok; }); if (S.guide) S.guide.apresAnneau(note, defense); return note;
  }

  /** Points au sol utiles aux effets, en pixels de la scene. */
  function lieuxDe(u, cle, x, y) {
    const v = S.vis[u.uid], sol = (c) => { const q = RENDU.proj(c.x, c.y); return { x: q.x, y: q.y }; }, cases = R.casesTouchees(S.e, u, cle, x, y).filter((c) => R.dansGrille(c.x, c.y)), fin = cases[cases.length - 1] || { x, y }, coup = R.technique(cle, u), touches = R.ciblesTouchees(S.e, u, cle, x, y).map(({ uid }) => ({ x: S.vis[uid].x, y: S.vis[uid].y }));
    return { lanceur: { x: v.x, y: v.y }, cible: sol({ x, y }), fin: sol(fin), cases: cases.map(sol), touches, sens: v.sens, couleur: D.PERSOS[u.id].couleur, loin: R.distance(u, { x, y }) > 1, planche: coup.puissance && !coup.mixte ? { image: EVOLUTIONS.image(u), anims: RENDU.planche(EVOLUTIONS.image(u)).anims } : null };
  }

  /** Joue les sons d'une mise en scene au bon moment. Renvoie une fonction a appeler avec l'avancement, de 0 a 1. */
  function partitionner(sons, impact) { let joues = 0; return (p) => { while (joues < sons.length && sons[joues].quand <= p * impact) { SONS.jouer(sons[joues].nom); joues += 1; } }; }

  /** Joue une mise en scene de GESTES qui n'est pas une attaque : chute, canon, ordre. lieux : { lanceur, cible, fin, cases } en points au sol. */
  async function mettreEnScene(cle, lieux) {
    const m = GESTES.composer(cle, 'souffle', { sens: 1, loin: false, couleur: '#ffffff', fin: lieux.cible, ...lieux }), sonner = partitionner(m.sons, m.impact);
    m.effets.forEach(({ retard, ...f }) => effet(f.type, { ...f, p: -retard / f.duree })); await animer(m.impact, sonner); S.secousse = Math.max(S.secousse, m.secousse);
  }

  /** Grosse attaque : la scene s'assombrit et l'energie afflue autour du lanceur, en boucle, jusqu'au depart du coup. */
  function prendreElan(u, cle, x, y) {
    const m = GESTES.elan(cle, lieuxDe(u, cle, x, y)); if (!m) return;
    if (!S.calme) S.voile.but = m.voile; m.effets.forEach(({ retard, ...f }) => effet(f.type, f));
  }

  /** Lance la mise en scene de l'attaque. Renvoie { impact, secousse, sons } : quand les degats tombent, et avec quelle force. */
  function lancerEffets(u, cle, x, y) {
    S.effets = S.effets.filter((f) => !f.boucle);
    const t = R.technique(cle, u), lieux = lieuxDe(u, cle, x, y), soignes = t.secours ? R.ciblesTouchees(S.e, u, cle, x, y).filter((c) => c.camp === u.camp).map(({ uid }) => ({ x: S.vis[uid].x, y: S.vis[uid].y })) : [];
    const secours = soignes.length ? GESTES.composer('secours', t.nature, { ...lieux, touches: soignes, planche: null }) : null, coup = secours && vaAuxSiens(u, t, x, y) ? secours : GESTES.composer(t.geste || cle, t.nature, lieux);
    const m = secours && coup !== secours ? { ...coup, effets: [...coup.effets, ...secours.effets], sons: [...coup.sons, ...secours.sons].sort((a, b) => a.quand - b.quand) } : coup;
    m.effets.forEach(({ retard, ...f }) => effet(f.type, { ...f, p: -retard / f.duree })); return m;
  }

  /** Joue le geste de l'attaque, avec l'anneau s'il touche ceux d'en face, `vises`. Renvoie la note, ou null si le joueur a quitte. */
  async function jouerGeste(uid, cle, x, y, vises) {
    const u = unite(uid), v = S.vis[uid], t = R.technique(cle, u); S.devant = uid; dire(nomDe(u) + ' : ' + t.nom); flotter(uid, t.nom, '#fff3cf', cle === 'attaque' ? 18 : 23, 150);
    const contact = t.forme === 'charge' || (t.forme === 'cible' && R.distance(u, { x, y }) === 1 && !vaAuxSiens(u, t, x, y)), but = RENDU.proj(x, y);
    if (contact) await glisser(uid, but.x - 66 * v.sens * RENDU.zoom(y), but.y + 2, t.forme === 'charge' ? 300 : 200);
    if (S.quitte) return null;
    v.anim = 'attaque'; v.prog = 0; let note = 'rate'; prendreElan(u, cle, x, y);
    const elan = animer(TEMPO.elan, (p) => { v.prog = p * 0.5; });
    if (vises.length) note = await minutage(vises, !mien(u)); await elan; if (S.quitte) return null;
    const { impact, secousse, sons } = lancerEffets(u, cle, x, y), sonner = partitionner(sons, impact);
    await animer(impact, (p) => { v.prog = 0.5 + p * 0.25; sonner(p); });
    animer(TEMPO.suite, (p) => { v.prog = 0.75 + p * 0.24; }); // le geste finit sa course pendant que les degats s'affichent
    S.secousse = Math.max(S.secousse, secousse); S.voile.but = 0;
    return S.quitte ? null : note;
  }

  /** Applique le resultat { etat, impacts } d'un geste. parfaits : les camps qui ont reussi leur anneau a la perfection ; chacun y gagne un point d'elan. */
  async function conclure(uid, r, parfaits = []) {
    S.e = parfaits.reduce((e, camp) => R.gagnerElan(e, camp, 1), r.etat); majSurbrillance();
    await montrerImpacts(r.impacts.filter((i) => !i.baril), D.PERSOS[unite(uid).id].couleur, uid);
    if (r.barils && r.barils.length) await sauter(r.barils); if (r.tirs && r.tirs.length) await tirer(r.tirs);
    const souffles = r.impacts.filter((i) => i.baril); if (souffles.length) await montrerImpacts(souffles, '#ffb24a', uid); await montrerPouvoirs(); await replacer();
  }

  const OR_POUVOIR = '#ffd23f';
  /** Un pouvoir qui se charge coup apres coup : ou il en est, au-dessus de qui le porte. */
  function compterCharges() {
    S.e.unites.forEach((u) => { const { compte } = (u.pouvoir && POUVOIRS.TOUS[u.pouvoir]) || {}, n = (u.memo || {}).charge || 0; if (!compte || S.charges[u.uid] === n) return; S.charges = { ...S.charges, [u.uid]: n }; if (n && R.vivant(u)) flotter(u.uid, `${compte.nom} ${n}/${compte.sur}`, OR_POUVOIR, 22, 158); });
    S.e.unites.forEach((u) => { const m = R.montee(u), cle = u.uid + ':montee'; if (!m || S.charges[cle] === m.plus) return; S.charges = { ...S.charges, [cle]: m.plus }; if (R.vivant(u)) flotter(u.uid, `${m.nom} +${Math.round(m.plus * 100)} %`, OR_POUVOIR, 22, 158); });
    S.e.unites.forEach((u) => { const n = u.pacte || 0, cle = u.uid + ':pacte'; if ((S.charges[cle] || 0) === n) return; S.charges = { ...S.charges, [cle]: n }; if (n && R.vivant(u)) flotter(u.uid, direPacte(n), B.PACTE[n > 0 ? 'bonus' : 'malus'].couleur, 20, 158); });
  }
  /** La mise en scene d'un pouvoir qui en a une a lui, comme la foudre de Loki : elle frappe tous ceux qu'il blesse. */
  async function jouerPouvoirs(neufs) {
    for (const { uid, effets } of neufs) {
      const cle = `pouvoir_${unite(uid).pouvoir}`, pris = effets.filter((i) => (i.montant || i.etatPose) && unite(i.uid).camp !== unite(uid).camp); if (!GESTES.SCENES[cle] || !pris.length || S.quitte) continue;
      const lieu = (id) => ({ x: S.vis[id].x, y: S.vis[id].y }), cases = pris.map((i) => lieu(i.uid)); await mettreEnScene(cle, { lanceur: lieu(uid), cible: cases[0], fin: cases[0], cases });
    }
  }
  /** Les pouvoirs uniques qui viennent d'agir : leur nom au-dessus de qui les porte, puis ce qu'ils ont fait. */
  async function montrerPouvoirs() {
    compterCharges(); const neufs = S.e.signes.slice(S.signes); S.signes = S.e.signes.length; if (!neufs.length || S.quitte) return;
    [...new Set(neufs.map((s) => s.uid))].forEach((uid) => { const v = S.vis[uid]; flotter(uid, POUVOIRS.TOUS[unite(uid).pouvoir].nom, OR_POUVOIR, 25, 158); eclats(v.x, v.y, OR_POUVOIR, 18); effet('onde', { x: v.x, sol: v.y, y: v.y, r: 96, couleur: OR_POUVOIR, duree: 460 }); });
    [...new Set(neufs.map((s) => POUVOIRS.TOUS[unite(s.uid).pouvoir].son || 'cristal'))].forEach((son) => SONS.jouer(son)); await attendre(TEMPO.pouvoir); if (S.quitte) return; await jouerPouvoirs(neufs); if (S.quitte) return;
    const effets = neufs.flatMap((s) => s.effets).map((i) => (i.montant ? { choc: 0, ...i } : i)); if (effets.length) await montrerImpacts(effets, OR_POUVOIR); await replacer();
  }

  /** Les barils explosent, l'un apres l'autre s'ils se suivent. */
  async function sauter(barils) {
    dire(barils.length > 1 ? 'Réaction en chaîne !' : 'Le baril explose !');
    barils.forEach(({ x, y }, n) => { const q = RENDU.proj(x, y), p = -n * 0.35; [['expl', { y: q.y - 34, r: 118, ton: 'feu', duree: 820 }], ['onde', { y: q.y, r: 190, ton: 'poussiere', duree: 560 }], ['fumee', { y: q.y - 20, r: 92, ton: 'suie', duree: 1100 }], ['trace', { y: q.y, r: 74, ton: 'braise', duree: 2000 }]].forEach(([type, f]) => effet(type, { x: q.x, sol: q.y, p, ...f })); eclats(q.x, q.y, '#ff9a3c', 34); eclats(q.x, q.y, '#6b4a2c', 16); });
    SONS.jouer('seisme'); SONS.jouer('coupFort'); S.secousse = Math.max(S.secousse, 24); await attendre(TEMPO.souffle);
  }

  /** Les canons tires crachent leur boulet, tout droit vers l'autre camp. */
  async function tirer(tirs) {
    dire(tirs.length > 1 ? 'Bordée !' : 'Le canon tire !');
    await Promise.all(tirs.map(({ x, y, zone }) => { const q = RENDU.proj(x, y), bout = zone.length ? zone[zone.length - 1] : { x, y }, fin = RENDU.proj(bout.x, bout.y); return mettreEnScene('canon', { lanceur: q, cible: fin, fin, cases: zone.map((c) => RENDU.proj(c.x, c.y)), sens: Math.sign(bout.x - x) || 1 }); }));
  }

  /** Chute : roule jusqu'a l'eau, disparait dans une gerbe, puis remonte de son cote. */
  async function culbuter(i) {
    const v = S.vis[i.uid], u = unite(i.uid), q = RENDU.proj(i.plouf.x, i.plouf.y); await glisser(i.uid, q.x, q.y, TEMPO.culbute, 'touche'); if (S.quitte) return;
    mettreEnScene('plouf', { lanceur: q, cible: q, cases: [q] }); flotter(i.uid, u.fruit ? 'Coule à pic !' : 'À l\'eau !', MOUILLE, 32); flotter(i.uid, '−' + i.bu, '#fff', 28); v.flash = 0; await animer(TEMPO.plongee, (p) => { v.plonge = p; });
    if (i.ko || S.quitte) return;
    const r = RENDU.proj(u.x, u.y); Object.assign(v, { x: r.x, y: r.y, sens: u.sens, plonge: 0, alpha: 0, anim: 'attente' }); eclats(r.x, r.y, MOUILLE, 12); await animer(TEMPO.remonte, (p) => { v.alpha = p; });
  }

  /** Vrai si le tour s'arrete la : combat quitte ou fini, ou combattant couche par son propre ordre de bord (un baril souffle a cote de lui). */
  const tourFini = (uid) => S.quitte || S.e.fini || !R.vivant(unite(uid));

  /** Ordre de bord : une aide du navire, donnee pendant le tour de uid sans le finir, sauf s'il en tombe. */
  async function donnerOrdre(uid) {
    const { cle, nom, court } = ORDRES.lire(S.e.ordre), r = ORDRES.donner(S.e), moi = unite(uid), vises = cle === 'doublon' ? [moi] : R.vivants(S.e, cle === 'filet' || cle === 'deferlante' ? 'ennemi' : 'joueur'), sol = (c) => RENDU.proj(c.x, c.y);
    const n = el('div', 'annonce ordre', nom); n.setAttribute('role', 'status'); n.append(el('p', '', court)); S.hud.racine.parentNode.append(n); SONS.jouer('cloche'); dire(''); rafraichir(); await attendre(TEMPO.ordre);
    if (!S.quitte) await mettreEnScene('ordre_' + cle, { lanceur: cle !== 'deferlante' ? sol(moi) : S.e.large ? sol({ x: 5.4, y: -1 }) : sol({ x: -1.5, y: 1.5 }), cible: sol(vises[0]), fin: S.e.large ? sol({ x: 5.8, y: R.LIGNES }) : sol({ x: R.COLS, y: 1.5 }), cases: vises.map(sol) });
    if (!S.quitte) { if (cle === 'tournee') flotter(uid, '+' + (r.etat.elan.joueur - S.e.elan.joueur) + ' élan', '#ffe06b', 28); if (cle === 'doublon') flotter(uid, 'Rejouera juste après', '#ffe06b', 24); await conclure(uid, r); } n.remove();
  }

  /** Il se donne tout entier au combat, une fois, sans finir son tour : sa scene, puis le souffle qu'il retrouve. Un clic ou Espace la passe. */
  async function entrerTranse(uid) {
    const u = unite(uid), v = S.vis[uid], { nom, couleur, titre, texte, duree } = TRANSE.lire(u), r = TRANSE.entrer(S.e), effets = [...texte.split(', '), `pendant ${duree} tours`].map((t) => t.charAt(0).toUpperCase() + t.slice(1));
    const scene = TRANSE_SCENE.monter({ noeud: el, id: u.id, nom: nomDe(u), zone: nom, titre, effets, ton: couleur, calme: S.calme }); let eclate = false; dire(''); rafraichir(); S.hud.racine.parentNode.append(scene.noeud); SONS.jouer('haki_royal'); S.passer = false;
    await animer(scene.duree, (p) => { const ms = p * scene.duree; scene.peindre(ms); if (!eclate && ms >= scene.eclat) { eclate = true; SONS.jouer('colere'); } return S.passer || S.presse; }, true); S.passer = true; scene.noeud.classList.add('sort'); setTimeout(() => scene.noeud.remove(), 240); if (S.quitte) return;
    S.e = r.etat; eclats(v.x, v.y, couleur, 46); effet('onde', { x: v.x, sol: v.y, y: v.y, r: 210, couleur, couleur2: '#ffffff', duree: 640 }); S.secousse = Math.max(S.secousse, 16); flotter(uid, nom, couleur, 32, 165); await montrerImpacts(r.impacts, couleur);
  }
  const BRAISE = 70; // ms entre deux braises
  /** Ceux qui sont dans la Zone brulent de sa couleur : le contour, la lueur et les braises les suivent, puis s'eteignent avec elle. */
  function attiser(scene, dt) {
    scene.e.unites.forEach((u) => {
      const v = scene.vis[u.uid], cle = u.pv > 0 ? TRANSE.enCours(u) : null; v.transe = cle && B.ETATS[cle].couleur; if (!cle || scene.calme || Math.random() > dt / BRAISE) return;
      scene.particules = [...scene.particules, { x: v.x + (Math.random() - 0.5) * 84, y: v.y - 8 - Math.random() * 40, sol: v.y, vx: (Math.random() - 0.5) * 0.7, vy: -1.3 - Math.random() * 1.6, g: -0.01, r: 1.6 + Math.random() * 2.6, vie: 1, usure: 0.018 + Math.random() * 0.014, couleur: v.transe }].slice(-260);
    });
  }

  /** clic : la case que le joueur a montree, quand le coup est vise d'ailleurs. */
  async function executer(uid, cle, x, y, clic = { x, y }) {
    S.e = R.orienter(S.e, uid, x); const u = unite(uid), adverses = R.ciblesTouchees(S.e, u, cle, x, y).filter((c) => c.camp !== u.camp); S.vis[uid].sens = u.sens;
    const vises = cle === 'bousculer' || R.technique(cle, u).pacte ? [] : rangerVises(adverses, clic), sansElan = Boolean(R.technique(cle, u).sansElan); if (S.duel && mien(u)) S.duel.dire({ t: 'geste', cle, x, y });
    const note = await jouerGeste(uid, cle, x, y, vises); if (!note) return; // pousser ou lier par un pacte ne blesse pas : pas d'anneau
    if (S.duel) { await conclureDuel(uid, cle, x, y, vises.length ? note : null, sansElan); return; }
    await conclure(uid, R.agir(S.e, uid, cle, x, y, justesse(mien(u) ? 'attaque' : 'defense', note)), note === 'parfait' && !(mien(u) && sansElan) ? ['joueur'] : []);
  }

  /** Le coup prepare au tour precedent tombe, sur ceux qui sont restes dans la zone, amis ou ennemis. */
  async function tomberAnnonce(uid) {
    const u = unite(uid), { cle, dx, dy } = u.annonce, vises = R.menaces(S.e).filter((m) => m.par === uid), adverses = vises.filter((m) => !m.allie).map((m) => unite(m.uid)), but = { x: u.x + dx, y: u.y + dy };
    rafraichir(); S.vis[uid].sens = Math.sign(dx) || S.vis[uid].sens;
    const note = R.casesAnnoncees(S.e, u).length ? await jouerGeste(uid, cle, but.x, but.y, rangerVises(adverses, but)) : 'rate'; if (!note) return;
    if (!vises.length) { flotter(uid, 'Dans le vide !', '#bfe4ff', 24, 176); SONS.jouer('parade'); }
    await conclure(uid, R.declencher(S.e, uid, justesse('defense', note)), note === 'parfait' ? ['joueur'] : []);
  }

  /** Texte flottant quand un etat est pose, use ou efface par son contraire, ou refuse. */
  function annoncerEtat(i) {
    const reste = i.etatPose || i.use; if (i.annule) flotter(i.uid, MEMENTO.direSuite({ annule: i.annule }), '#e8ecef', 18);
    if (reste) flotter(i.uid, MEMENTO.direSuite(i), B.ETATS[reste].couleur, 20); if (i.immunise) flotter(i.uid, MEMENTO.direSuite(i), '#e8ecef', 18);
    if (i.suites) i.suites.forEach((s) => annoncerEtat({ ...s, uid: i.uid }));
    if (i.enchaine) { flotter(i.uid, 'Rejoue !', '#ffe06b', 30, 150); eclats(S.vis[i.uid].x, S.vis[i.uid].y, '#ffe06b', 22); SONS.jouer('cri'); }
    if (i.muet) flotter(i.uid, 'Sans techniques', VIOLET, 22);
    if (i.fleche) flotter(i.uid, B.FLECHE.nom, B.FLECHE.couleur, 20);
    if (i.discorde && !i.ko) flotter(i.uid, 'Discorde !', VIOLET, 28);
    if (i.sauve) flotter(i.uid, 'Dernier souffle !', '#ffe06b', 26);
    if (i.releve) seRelever(i.uid);
    if (i.dechaine && !unite(i.uid).phase) seDechainer(i.uid);
  }

  const DUREE_COLERE = 1500, HAUTEUR_VOL = 46;
  /** Un grand chef change de phase : banniere, onde rouge et secousse. */
  function seDechainer(uid) {
    const u = unite(uid), v = S.vis[uid], n = el('div', 'annonce colere', `${nomDe(u)} se déchaîne !`); n.setAttribute('role', 'status'); n.append(el('p', '', 'Galvanisé, Protégé, et +2 élan pour son camp.')); S.hud.racine.parentNode.append(n); setTimeout(() => n.remove(), DUREE_COLERE);
    flotter(uid, 'Seconde phase !', '#ff7a5c', 32, 170); eclats(v.x, v.y, '#ff5c4a', 44); S.secousse = Math.max(S.secousse || 0, 14); SONS.jouer('colere');
  }
  /** De quoi jouer la scene d'un chef en trois phases, voir phase_scene.js. */
  const outilsDePhase = (uid) => { const u = unite(uid), x = PHASES.lire(u); return { v: S.vis[uid], haut: RENDU.hauteur(EVOLUTIONS.image(u)) * (u.carrure || 1), couleur: x.ton || D.PERSOS[u.id].couleur, ombre: x.ombre, rang: x.rang, calme: S.calme, animer, eclats, effet, son: SONS.jouer, secouer: (n) => { S.secousse = Math.max(S.secousse || 0, n); } }; };
  /** Un tiers de ses PV est parti : il tombe, sa bande revient, et il mue avant de se relever autre. Un clic ou Espace passe la bande. */
  async function changerPhase(uid) {
    const o = outilsDePhase(uid), x = PHASES.lire(unite(uid)), nom = `Phase ${x.rang} sur ${PHASES.N}`; dire(''); await PHASE_SCENE.flechir(o); if (S.quitte) return;
    const u = R.unite(R.revetir(S.e, uid), uid), chef = { id: u.id, image: EVOLUTIONS.image(u), nom: nomDe(u), niveau: u.niveau, lieu: nom, sous: x.titre, ton: x.ton, aura: x.aura, lignes: [{ texte: x.dit, classe: 'annonce-objectif' }] }, bande = S.presenter ? S.presenter(chef, S.hud.racine.parentNode) : null;
    if (bande) { S.passer = false; await animer(bande.duree, () => S.passer || S.presse, true); S.passer = true; await bande.fermer(); if (S.quitte) return; }
    flotter(uid, nom, '#ff7a5c', 32, 170); await PHASE_SCENE.muer({ ...o, habiller: (neuf) => { S.e = R.revetir(S.e, uid, neuf ? x.rang : x.rang - 1); } }); majHaut(); majInfos(); if (S.quitte) return; await PHASE_SCENE.dresser(o);
  }
  /** Ceux de ces impacts qui changent de phase, l'un apres l'autre. */
  async function changerPhases(liste) { for (const uid of new Set(liste.filter((i) => i.dechaine && unite(i.uid).phase).map((i) => i.uid))) { if (S.quitte) return; await changerPhase(uid); } }
  const seRelever = (uid) => { flotter(uid, 'Se relève !', '#ffd76a', 30, 150); eclats(S.vis[uid].x, S.vis[uid].y, '#ffd76a', 26); SONS.jouer('cri'); };
  /** Vie volee par l'attaquant, et piquants qu'il s'est pris. */
  function rendreCompte(uid, impacts) {
    const total = (champ) => impacts.reduce((n, i) => n + (i[champ] || 0), 0), vol = total('vol'), epines = total('epines');
    if (vol) flotter(uid, '+' + vol, '#9ff0bd', 24); if (epines) { flotter(uid, `−${epines} piquants`, '#d9a0ff', 22); S.vis[uid].flash = 0.7; }
  }

  async function montrerImpacts(impacts, couleur, auteur) {
    impacts.forEach((i) => {
      const v = S.vis[i.uid];
      if (i.soin !== undefined) { flotter(i.uid, '+' + i.soin, '#9ff0bd', 30); eclats(v.x, v.y, '#9ff0bd', 14); SONS.jouer('soin'); annoncerEtat(i); return; }
      if (i.montant) { const fort = i.montant > unite(i.uid).pvMax * 0.28; v.flash = 1; v.anim = 'touche'; flotter(i.uid, String(i.montant + i.choc), fort ? '#ffd23f' : '#fff', fort ? 42 : 32); eclats(v.x, v.y, couleur, fort ? 26 : 14); S.secousse = Math.max(S.secousse, fort ? 20 : 9); SONS.jouer(fort ? 'coupFort' : 'coup'); if (i.choc) flotter(i.uid, 'Choc !', '#ffb36b', 20); }
      else if (i.choc !== undefined) { v.anim = 'touche'; if (i.choc) { v.flash = 0.8; flotter(i.uid, String(i.choc), '#fff', 28); flotter(i.uid, 'Choc !', '#ffb36b', 20); eclats(v.x, v.y, '#ffd9a8', 12); S.secousse = Math.max(S.secousse, 9); SONS.jouer('coup'); } }
      annoncerEtat(i);
    });
    if (auteur) rendreCompte(auteur, impacts); majHaut(); majInfos(); await attendre(impacts.length ? TEMPO.apresCoup : 80); await Promise.all(impacts.filter((i) => i.plouf).map(culbuter)); await changerPhases(impacts); await tomber(impacts.filter((i) => i.ko).map((i) => i.uid));
  }

  async function tomber(tous) {
    for (const uid of tous.filter((id) => (PHASES.lire(unite(id)) || {}).ombre)) { flotter(uid, 'Repoussé !', '#ff8d76', 36); await PHASE_SCENE.effacer(outilsDePhase(uid)); }
    const uids = tous.filter((id) => S.vis[id].alpha > 0); if (!uids.length) return; uids.forEach((uid) => { S.vis[uid].anim = 'ko'; flotter(uid, 'K.O.', '#ff8d76', 34); }); SONS.jouer('ko'); await attendre(TEMPO.chute);
    await animer(TEMPO.disparition, (p) => uids.forEach((uid) => { S.vis[uid].alpha = 1 - p; }));
  }

  /** Ramene tout le monde sur sa case. */
  async function replacer() {
    await Promise.all(R.vivants(S.e).map((u) => { const p = RENDU.proj(u.x, u.y), v = S.vis[u.uid], cases = Math.hypot(p.x - v.x, p.y - v.y) / 110; return glisser(u.uid, p.x, p.y, Math.max(TEMPO.retour, cases * TEMPO.glisse), v.anim === 'touche' ? null : 'course'); })); // sur la glace, on glisse plus longtemps
    S.devant = null; R.vivants(S.e).forEach((u) => Object.assign(S.vis[u.uid], { anim: 'attente', sens: u.sens }));
  }

  async function finDeTour() {
    const f = R.finirTour(S.e); S.e = f.etat; f.evenements.forEach((x) => { if (x.releve) { seRelever(x.uid); return; } if (x.dechaine) { if (!unite(x.uid).phase) seDechainer(x.uid); return; } if (x.soin) { flotter(x.uid, x.cause + ' +' + x.soin, '#9ff0bd', 20); return; } flotter(x.uid, x.cause + ' −' + x.montant, '#ffb36b', 22); S.vis[x.uid].flash = 0.7; });
    if (f.evenements.length) { await attendre(420); const uid = f.evenements[0].uid; if (unite(uid).pv <= 0) await tomber([uid]); } await changerPhases(f.evenements);
    if (S.e.fini || S.quitte) return;
    const s = R.tourSuivant(S.e), avant = S.e; s.sonnes.forEach((uid) => flotter(uid, 'Sonné : passe son tour', '#ffe06b', 20)); const monte = s.etat.terrain !== S.e.terrain, neufs = s.etat.unites.filter((u) => !S.vis[u.uid]); neufs.forEach((u, i) => { S.vis[u.uid] = apparence(u, i); }); S.e = s.etat;
    const lui = unite(S.e.actif), gain = S.e.elan[lui.camp] - avant.elan[lui.camp]; if (gain > 1 && B.elanDuTour(lui)) flotter(lui.uid, `Divin : +${gain} élan`, '#ffe06b', 20);
    if (neufs.length) await accueillir(neufs); compterPoints(avant.prise, S.e.prise);
    if (S.e.but && S.e.but.type === 'sortie' && S.e.manche === S.e.but.arrivee && avant.manche < S.e.manche) { dire(`Le navire accoste ! Tout le monde sur ${S.enjeu || 'le quai'} !`); SONS.jouer('cloche'); await attendre(500); }
    if (monte) { dire('La marée monte : ne finis pas ton tour dans l\'eau.'); SONS.jouer('vent'); majHaut(); majSurbrillance(); } if (s.sonnes.length || monte) await attendre(500);
    await montrerPouvoirs();
  }

  /** La bande d'un chef qui arrive apres les siens, seul, pour ses trois phases. */
  async function annoncerArrivee(u) {
    const x = PHASES.lire(u), bande = S.presenter({ id: u.id, image: EVOLUTIONS.image(u), nom: nomDe(u), niveau: u.niveau, lieu: `Vague ${S.e.vague} sur ${S.e.vaguesTotal}`, sous: x.titre, lignes: [{ texte: VOIX.defi(u.id), classe: 'annonce-objectif' }].filter((l) => l.texte) }, S.hud.racine.parentNode);
    await animer(bande.duree, () => S.passer || S.presse, true); S.passer = true; await bande.fermer();
  }
  /** Une nouvelle equipe arrive en courant par la droite. */
  async function accueillir(neufs) {
    const chef = neufs.find((u) => u.phase && S.presenter), n = el('div', 'annonce', `Vague ${S.e.vague} sur ${S.e.vaguesTotal}`); n.setAttribute('role', 'status'); n.append(el('p', '', neufs.map(nomDe).join(', '))); R.vivants(S.e, 'joueur').forEach((u) => flotter(u.uid, 'Reprend son souffle', '#9ff0bd', 20));
    if (!chef) S.hud.racine.parentNode.append(n); SONS.jouer('cri'); majHaut(); majSurbrillance(); neufs.forEach((u) => { const v = S.vis[u.uid]; v.x += 260; v.alpha = 0; v.anim = 'course'; });
    await Promise.all(neufs.map((u) => { const v = S.vis[u.uid], q = RENDU.proj(u.x, u.y); return animer(TEMPO.debarque, (p) => { v.alpha = Math.min(1, p * 2.5); v.x = q.x + 260 * (1 - doux(p)); }); }));
    neufs.forEach((u) => { S.vis[u.uid].anim = 'attente'; }); S.passer = false; if (chef) await annoncerArrivee(chef); else await animer(TEMPO.vague, () => S.passer, true); S.passer = true; n.remove();
  }
  function compterPoints(avant, apres) {
    const [moi, eux] = ['joueur', 'ennemi'].map((c) => apres[c] - avant[c]); if (!moi && !eux) return;
    if (S.e.but.type === 'garde') { dire(`Fin de manche. Ils entrent dans ${S.enjeu || 'la place'} : ${apres.ennemi} sur ${S.e.but.points}.`); SONS.jouer('refus'); majHaut(); return; }
    dire(`Fin de manche. Drapeaux : ${moi ? `+${moi} pour toi` : 'rien pour toi'}, ${eux ? `+${eux} pour eux` : 'rien pour eux'}.`); SONS.jouer(moi >= eux ? 'cristal' : 'refus'); majHaut();
  }

  // --- entrees ---------------------------------------------------------------
  /** Vrai si la case c, sous le pointeur, doit l'emporter sur le perso u dessine par-dessus. deborde : on ne touche de lui que ce qu'un geant a de plus qu'un homme. */
  function caseAvantPerso(c, u, deborde) {
    const cle = S.tour && S.tour.cle, sert = (q) => !cle || cle === 'bousculer' || Boolean(viseePour(unite(S.e.actif), cle, q.x, q.y)); // un allie a portee d'un tir n'en est pas la cible : sa case ne compte que si le coup y touche quelqu'un
    const visable = (q) => (S.surbrillance.cibles.has(cleCase(q)) || S.surbrillance.allies.has(cleCase(q))) && sert(q), occupant = R.uniteEn(S.e, c.x, c.y);
    if (mien(u) && occupant && !mien(occupant) && S.surbrillance.cibles.has(cleCase(u)) && visable(c)) return true;
    if (visable(u)) return false; if (visable(c)) return true;
    const libre = !occupant && S.surbrillance.deplacements.has(cleCase(c));
    if (libre && deborde) return true;
    return mien(u) && Boolean(libre || (occupant && !mien(occupant)));
  }

  /** L'heure vraie d'un appui : celle ou le clavier ou la souris l'a envoye, meme si l'ordinateur etait occupe a dessiner. */
  const heureDe = (ev) => { const ici = performance.now(); return ev.timeStamp <= ici && ici - ev.timeStamp < 200 ? ev.timeStamp : ici; };

  function brancher(toile, signal) {
    const point = (ev) => { const b = toile.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * RENDU.L, (ev.clientY - b.top) / b.height * RENDU.H]; };
    const viser = (ev) => { const [px, py] = point(ev), montree = S.guide && S.guide.sous(px, py); if (montree) return montree; const c = S.vue.caseSous(px, py); if (S.cases) return c; const u = S.vue.uniteSous(S, px, py); return !u || (c && caseAvantPerso(c, u, !S.vue.uniteSous(S, px, py, true))) ? c : { x: u.x, y: u.y }; };
    const survoler = (c) => { if ((c && cleCase(c)) === (S.survol && cleCase(S.survol))) return; S.survol = c; majSurbrillance(); majInfos(); };
    let souris = null; S.viser = (c) => { souris = null; survoler(c); }; S.aViser = () => { const u = unite(S.e.actif), cle = S.tour && S.tour.cle; return cle ? utiles(u, cle) : R.vivants(S.e).filter((x) => x.uid !== u.uid); }; /* la manette montre une case, et saute de l'un a l'autre : voir pad.js */ S.reviser = () => { if (souris) survoler(viser(souris)); }; // la souris n'a pas bouge, mais ce qu'elle montre a change
    toile.addEventListener('pointermove', (ev) => { souris = { clientX: ev.clientX, clientY: ev.clientY }; survoler(viser(ev)); }, { signal }); toile.addEventListener('pointerleave', () => { souris = null; survoler(null); }, { signal });
    const lettre = (ev, l) => String(ev.key).toLowerCase() === l && !ev.ctrlKey && !ev.altKey && !ev.metaKey, estA = (ev) => lettre(ev, 'a'); let tenue = null; // la lettre, et non la place : A et Z ne sont pas au meme endroit sur tous les claviers
    window.addEventListener('pointerdown', (ev) => { S.passer = true; S.appui = Boolean(S.tour || S.marche); if (!ev.target.closest('button')) appuyer(heureDe(ev)); }, { signal });
    // un clic commence avant le tour du joueur (pour passer l'ouverture, par exemple) ne donne pas d'ordre
    toile.addEventListener('click', (ev) => { const c = viser(ev); survoler(c); if (c && S.appui && (S.tour || S.marche)) commander({ type: 'case', ...c }); }, { signal });
    window.addEventListener('keydown', (ev) => {
      if (S.guide && S.guide.touche(ev)) return; if (ev.code === 'KeyE' && !ev.repeat && S.hud.emotes && !document.querySelector('dialog[open]')) { S.hud.emotes.basculer(); return; }
      if (estA(ev)) { if (!ev.repeat && !document.querySelector('dialog[open]')) { tenue = { avant: S.cases, quand: ev.timeStamp }; SONS.jouer('clic'); voirCases(!S.cases); } return; }
      if (!S.tour && !S.marche && !document.querySelector('dialog[open]') && (ev.code === 'Space' || ev.code === 'Enter')) { ev.preventDefault(); if (ev.repeat) S.presse = ev.code === 'Space'; else { S.passer = true; appuyer(heureDe(ev)); } return; }
      if (!(S.tour || S.marche) || document.querySelector('dialog[open]')) return;
      if (lettre(ev, 'z')) { if (S.tour && TRANSE.possible(S.e)) commander({ type: 'transe' }); return; }
      const u = unite(S.e.actif), cles = { 1: 'attaque', 2: u.techniques[0], 3: u.techniques[1], 7: u.techniques[2], 8: u.techniques[3], 5: 'bousculer' }, n = ev.code.replace(/^(Digit|Numpad)/, ''), fleches = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.code];
      if (fleches) { ev.preventDefault(); souris = null; const c = S.survol || u; survoler({ x: Math.max(0, Math.min(R.COLS - 1, c.x + fleches[0])), y: Math.max(0, Math.min(R.LIGNES - 1, c.y + fleches[1])) }); return; }
      if (cles[n]) { if (S.e.elan[S.moi] >= R.technique(cles[n], u).cout && (n !== '5' || S.marche || R.bousculables(S.e, u).length)) commander({ type: 'cle', cle: cles[n], clavier: true }); else SONS.jouer('refus'); }
      else if (n === '4') commander({ type: 'garde' }); else if (n === '6') { if (S.tour && ORDRES.possible(S.e)) commander({ type: 'ordre' }); else SONS.jouer('refus'); } else if (ev.code === 'Escape') commander({ type: 'annuler' });
      else if (ev.code === 'Enter' && S.survol && !(ev.target instanceof HTMLButtonElement)) commander({ type: 'case', ...S.survol });
    }, { signal });
    window.addEventListener('keyup', (ev) => {
      if (tenue && estA(ev)) { if (ev.timeStamp - tenue.quand > TENUE) voirCases(tenue.avant); tenue = null; return; } if (ev.code !== 'Space') return; S.presse = false; if (!S.tour) ev.preventDefault();
    }, { signal });
    window.addEventListener('blur', () => { S.presse = false; }, { signal });
  }

  function boucle() {
    const scene = S; let avant = performance.now();
    const pas = (t) => { if (scene.termine) return; const dt = TEMOIN.fige() ? 0 : Math.max(0, Math.min(50, t - avant)); avant = t; scene.allure = allureDe(scene); tournerAnneau(scene, t, dt); RENDU.avancer(scene, dt); attiser(scene, dt); scene.vue.dessiner(t, dt); if (scene.guide) scene.guide.dessiner(); requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  }

  /** Titre de l'ile, puis la rencontre et l'objectif s'il y en a : le temps de les lire. */
  async function ouvrirCombat(racine, { titre, rencontre, objectif, presenter }) {
    if (presenter) { await presenterChef(racine, { titre, rencontre, objectif, presenter }); await commencer(); return; }
    const lignes = [rencontre, objectif].filter(Boolean), annonce = el('div', 'annonce', titre); annonce.setAttribute('role', 'status'); annonce.append(...lignes.map((l, i) => el('p', i || !rencontre ? 'annonce-objectif' : '', l)));
    racine.append(annonce); S.passer = false; await animer(TEMPO.titre + lignes.length * TEMPO.ligne, () => S.passer, true); S.passer = true; // un clic ou une touche suffit pour passer
    await decorPret(); annonce.remove(); await commencer();
  }
  /** Un telephone lent dresse encore le decor : on ne commence pas dans le vide. */
  const decorPret = async () => { if (S.vue.prete && !S.vue.prete()) await animer(TEMPO.decor, () => S.vue.prete(), true); };
  const commencer = async () => { if (S.e.saisis.length && !S.quitte) await plier(S.e.saisis); if (!S.quitte) await montrerPouvoirs(); };
  /** Un chef a sa bande, a la place de l'annonce : voir bandeau.js. Un clic ou une touche la passe aussi. */
  async function presenterChef(racine, { titre, rencontre, objectif, presenter }) {
    const u = R.unite(S.e, 'e0'), bande = presenter({ id: u.id, image: EVOLUTIONS.image(u), nom: nomDe(u), niveau: u.niveau, lieu: titre, lignes: [rencontre, objectif].map((texte, i) => ({ texte, classe: i ? 'annonce-objectif' : '' })).filter((l) => l.texte) }, racine);
    S.passer = false; await animer(bande.duree, () => S.passer, true); S.passer = true; await decorPret(); await bande.fermer();
  }

  /** Le Haki des Rois d'un combattant plie les plus faibles d'en face, avant le premier tour. */
  async function plier(saisis) {
    const auteurs = [...new Set(saisis.map((s) => s.par))]; auteurs.forEach((uid) => { const v = S.vis[uid]; flotter(uid, 'Haki des Rois', '#ffd23f', 30, 165); eclats(v.x, v.y, '#ffd23f', 40); });
    S.secousse = Math.max(S.secousse, 12); SONS.jouer('colere'); await attendre(420); if (S.quitte) return;
    saisis.forEach((s) => { const e = B.ETATS[s.etat]; S.vis[s.uid].flash = 0.8; flotter(s.uid, e.nom, e.couleur, 24); }); await attendre(620);
  }

  /** L'objectif est manque alors qu'il reste du monde debout : on dit pourquoi. */
  async function echouer() {
    const { but } = S.e; if (S.e.fini !== 'defaite' || !but || !R.vivants(S.e, 'joueur').length) return;
    dire({ chrono: `Trop tard. ${S.enjeu || 'Ils ont filé.'}`, garde: `Ils ont pris ${S.enjeu || 'la place'}. C'est perdu.`, prise: 'Les drapeaux sont à eux. C\'est perdu.' }[but.type]); await attendre(TEMPO.reddition * 2);
  }

  /** Les ennemis encore debout quand l'objectif est rempli. */
  async function reddition() {
    if (S.e.fini === 'victoire' && S.e.but && S.e.but.type === 'sortie' && R.vivants(S.e, 'ennemi').length) { dire('Tout le monde est à bord. On largue les amarres !'); await attendre(TEMPO.reddition * 2); return; }
    const restants = S.e.fini === 'victoire' ? R.vivants(S.e, 'ennemi') : []; if (!restants.length) return;
    restants.forEach((u) => flotter(u.uid, 'Se rend !', '#fff3cf', 24)); dire((S.e.but.uid ? 'Leur chef est hors combat : ils se rendent.' : S.e.but.type === 'prise' ? 'Les drapeaux sont à toi : ils abandonnent.' : '') || 'Tu as tenu bon : ils abandonnent.'); await attendre(TEMPO.reddition);
  }

  /** Ce qu'on voit d'un combattant : place a l'ecran, geste en cours, vie affichee. */
  const apparence = (u, i) => { const p = RENDU.proj(u.x, u.y); return { x: p.x, y: p.y, dy: 0, sens: u.sens, anim: 'attente', prog: 0, alpha: 1, plonge: 0, flash: 0, pv: u.pv, decalage: i * 370, vol: 0, ...(u.ombre ? { ombre: true } : {}) }; };

  /**
   * Joue un combat complet dans `racine`.
   * config : { joueurs, ennemis, biome, graine, titre, options, vigueur, suivre, surOption, moteur }
   * but : objectif des regles ; objectif et rencontre : phrases a afficher.
   * suivre : (etat) => [{ nom, texte, statut }], les defis a afficher.
   * presenter : (chef, racine) => { duree, fermer }, la bande qui annonce le premier ennemi ; sans elle, une annonce simple.
   * tuto : memoire de TUTORIEL, pour un combat explique pas a pas.
   * moteur : RENDU (classique) ou VUEHD, tous deux avec creerVue(S, config).
   * fete : la graine du decor de victoire, si la victoire se fete la ou l'on se bat : VUEHD le dresse pendant que le dernier tombe.
   * boss : un chef d'ile, un amiral ou une bete : Auto y est bien moins fort.
   * Renvoie { issue: 'victoire' | 'defaite' | 'abandon', etat, seuls } : etat est l'etat final des regles ; seuls : l'equipe s'est surtout battue en Auto.
   */
  /** Pour le bloc-notes : le combat en cours, chacun a sa place, et ce que montrent les ronds du joueur. */
  const temoigner = (config, marques) => ({ titre: config.titre, biome: config.biome, graine: config.graine, objectif: config.objectif || '', manche: S.e.manche, actif: S.e.actif, unites: S.e.unites.map(({ uid, id, forme, camp, niveau, x, y, pv, pvMax }) => ({ uid, id, forme, camp, niveau, x, y, pv, pvMax })), marques: marques.map(([x, y]) => { const u = S.vue.uniteSous(S, x, y); return { case: S.vue.caseSous(x, y), unite: u ? u.uid : null }; }) });

  /** Comment ca finit, vu d'ici : { issue, cause }. cause : pourquoi un duel s'est arrete avant la fin, voir face_a_face.js. */
  function issueDe() {
    if (!S.duel) return { issue: S.e.fini || 'abandon' }; if (S.e.fini) return { issue: (S.e.fini === 'victoire') === (S.moi === 'joueur') ? 'victoire' : 'defaite', cause: null };
    if (!S.duel.issue()) S.duel.abandonner(); return S.duel.issue();
  }

  async function lancer(racine, config) {
    document.querySelectorAll('.note-vol').forEach((n) => n.remove()); // une annonce de la carte ne cache pas le debut d'un combat
    (config.moteur || RENDU).appreter([...config.joueurs, ...config.ennemis, ...(config.vagues || []).flat()].flatMap(PHASES.allures).map(EVOLUTIONS.image)); const e = R.creerCombat(config), controle = new AbortController();
    const vis = Object.fromEntries(e.unites.map((u, i) => [u.uid, apparence(u, i)])); TRANSE_SCENE.appreter([...config.joueurs, ...config.ennemis, ...(config.vagues || []).flat()].filter(TRANSE.etatDe).map((m) => m.id));
    S = { e, vis, moi: config.duel ? config.duel.moi : 'joueur', duel: config.duel || null, sansAuto: Boolean(config.sansAuto), emotes: config.emotes || null, presenter: config.presenter || null, charges: {}, signes: 0, // signes : combien de pouvoirs uniques ont deja ete montres
      biome: config.biome, options: config.options, surOption: config.surOption || (() => {}), vignette: (config.moteur || RENDU).vignette, suivre: config.suivre || (() => []), objectif: config.objectif || '', enjeu: config.enjeu || '', boss: Boolean(config.boss), troisieme: Boolean(config.troisieme), donjon: Boolean(config.donjon), haki: config.haki || 0, menes: { tours: 0, seuls: 0 }, surbrillance: vide(), survol: null, presse: false, passer: true, allure: 1, marche: false, gardee: null, apercu: [], alertes: [], effets: [], particules: [], textes: [], anneau: null, rendreAnneau: null, echo: null, secousse: 0, voile: { but: 0, force: 0 }, devant: null, cases: false, presence: 1, reviser: () => {}, tour: null, resoudre: null, guide: null, auto: false, quitte: false, termine: false, calme: document.documentElement.dataset.animations === 'calmes' };
    S.formes = GESTES.formes([...new Set(e.unites.flatMap((u) => [...u.techniques.map((cle) => R.technique(cle, u).geste || cle), `pouvoir_${u.pouvoir}`]))]); if (!config.moteur || config.moteur === RENDU) VFX_ATELIER.amorcer(S.formes);
    S.vue = (config.moteur || RENDU).creerVue(S, config); const toile = S.vue.toile; toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', 'Terrain de combat. Flèches pour viser, Entrée pour valider.');
    racine.replaceChildren(...S.vue.noeuds); monterHud(racine, controle.signal); brancher(toile, controle.signal); boucle(); rafraichir(); if (S.duel) S.duel.surFin(() => { S.quitte = true; commander({ type: 'reglage' }); }); let tours = 0;
    if (config.tuto) S.guide = GUIDE.creer(config.tuto, S, { vignette: S.vignette, refuser: (texte) => { dire(texte); SONS.jouer('refus'); }, viser: (c) => { S.survol = c; majSurbrillance(); majInfos(); }, vu: marquerVus, son: SONS.jouer });
    const taire = TEMOIN.suivre('combat', (marques) => temoigner(config, marques)); await ouvrirCombat(racine, config); if (S.guide && !S.quitte) await S.guide.ouvrir();
    try {
      while (!S.e.fini && !S.quitte) {
        const u = unite(S.e.actif);
        if (u.annonce) { await tomberAnnonce(u.uid); if (S.e.fini || S.quitte) break; if (!R.vivant(unite(u.uid))) { await finDeTour(); continue; } } // tombe sous son propre baril : il ne joue pas
        if (S.guide && u.camp === 'ennemi') { rafraichir(); await S.guide.tour(u.uid, null); if (S.quitte) break; }
        if (mien(u) && !S.auto) await tourJoueur(u.uid); else if (S.duel) await tourDistant(u.uid); else await tourOrdi(u.uid); if (mien(u)) S.menes = { tours: S.menes.tours + 1, seuls: S.menes.seuls + (S.auto ? 1 : 0) };
        if (S.e.fini || S.quitte) break;
        await finDeTour(); if (S.duel && !S.quitte) S.duel.verifier(tours++, S.e);
      }
      if (!S.quitte) { rafraichir(); await echouer(); await reddition(); await attendre(500); }
      return { ...issueDe(), etat: S.e, camp: S.moi, seuls: S.menes.seuls * 2 > S.menes.tours };
    } finally { if (S.duel) S.duel.quitter(); taire(); S.termine = true; controle.abort(); S.vue.liberer(); }
  }

  return { lancer, lire: () => S };
})(DONNEES, REGLES, BONUS, HAKI, ANNEAU, MAITRISE, IA, RENDU, FICHES, GESTES, AIRS, SONS, ORDRES, CONSEILS, EVOLUTIONS, GUIDE, TEMOIN, POUVOIRS, MEMENTO, SOIGNEURS, EMOTES, TRANSE, TRANSE_SCENE, PHASES, PHASE_SCENE, VOIX, VFX, VFX_ATELIER);
