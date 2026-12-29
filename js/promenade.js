// Marche libre sur une ile : deplacement, bandes en ronde, lieux a examiner, portes, dialogues. Sert a l'Aventure et a la campagne.
// `jeu` relie la marche aux regles : voir creer(). Les calculs de trajet sont dans js/marche.js, la boite de dialogue dans js/parole.js.
var PROMENADE = (function (D, ILE2D, MARCHE, PAROLE, AIRS, SONS, EPREUVES, ARBITRE, CIELS, RECIT, STATURES, TEMOIN) {
  'use strict';

  const PAS = 5.2, COURSE = 8.4, SUITE = 3, CONTACT = 0.92, ALERTE = 3.6; // PAS, COURSE : cases par seconde ; SUITE : equipiers qui suivent, plus ou moins loin selon leur carrure
  const FOULEE = 2, ENTRE_PAS = 150; // le bruit des pas : tous les combien de cases, et jamais plus serre que ENTRE_PAS ms
  const PORTEE = 1.35, PORTEE_ACCES = 0.8, POLITESSE = 0.6, FACE = 0.35, PRES = 2.7, LOIN = 6, DUREE_MESSAGE = 5200, FONDU = 200, DUREE_PANNEAU = 2600, MAINTIEN = 240, RELANCE = 130, APPUI = 170, GLISSE = 10; // POLITESSE : cases d'avance donnees a une personne sur un objet ; APPUI : ms contre une caisse avant qu'elle bouge ; GLISSE : cases par seconde sur la glace ; LOIN : au-dela, un clic fait courir ; MAINTIEN : clic garde enfonce, en ms
  const TOUCHES = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }; // positions physiques : ZQSD sur un clavier francais
  const INVITES = { bateau: 'Monter dans la barque', phare: 'Regarder le phare', pavillon: 'Regarder le mât', huile: 'Prendre l\'huile', feu: 'Se poser près du feu', coffre: 'Ouvrir le coffre', cachette: 'Creuser ici', carnet: 'Lire la page', gardien: 'Défier le gardien', rencontre: 'Parler', pnj: 'Parler', porte: 'Entrer', chose: 'Examiner', obstacle: 'Examiner' };
  const VOISINES = [[1, 0], [-1, 0], [0, 1], [0, -1]], AVEC_CORPS = ['bande', 'gardien', 'rencontre', 'pnj', 'porte', 'repere']; // ceux que la vue ne dessine pas comme des objets
  const decors = (objets) => objets.filter((o) => (o.genre === 'porte' ? Boolean(o.modele) : !AVEC_CORPS.includes(o.genre))); // une porte de maison est deja sur la maison ; une entree de grotte a son modele
  const HAUTEURS = { phare: 3.4, pavillon: 2.6, rencontre: 1.5, gardien: 1.5, pnj: 1.5, porte: 1.5 }, LARGEUR = 34; // partie cliquable au-dessus du sol, en cases, et demi-largeur en pixels
  const cle = (c) => c.x + ',' + c.y, ecart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /** Ce qu'une ile sans zone ni habitants n'a pas besoin de fournir. */
  const completer = (jeu) => ({
    enPartance: () => false,
    passe: (a, b) => jeu.libre(b.x, b.y), cheminVers: (de, vers) => jeu.chemin(de, vers), touchable: (o) => o.genre !== 'bande' && jeu.visible(o) && !(o.genre === 'coffre' && jeu.ouvert(o)),
    visage: () => null, signe: () => '', guide: () => null, acces: () => null, franchir: () => {}, ferme: () => '', ecran: () => {}, accueil: () => null, epreuve: () => null, aspect: () => null, planNu: () => jeu.lire(), fete: () => null, penche: () => 0, freine: () => false, air: () => { const i = jeu.ile(); return AIRS.pourIle(i.interieur || i.biome); }, duel: () => 'combat', rumeurs: () => [], pas: () => 'pas', ...jeu,
  });

  /**
   * ctx : outils des menus { el, afficher, moteur, animees }.
   * jeu : { ile(), graine(), lire(), libre(x, y), chemin(de, vers), ronde(o, ms), surprise(ronde, pos), pos(), poser(pos), garder(), chef(), suite(),
   *   actif(o), visible(o), ouvert(o), allume(o), ids(o), qui(o), proposer(cle), accomplir(cle, action), combattre(cle, deDos), entete(), bord(), menu },
   *   et pour les iles a plusieurs zones : { passe(a, b), cheminVers(de, vers), touchable(o), visage(o), signe(o), guide(), acces(o), franchir(o), ferme(o), ecran(nom), accueil() },
   *   et pour une ile qui a son epreuve : { epreuve(), etatEpreuve(), noterEpreuve(e), reussirEpreuve(), aspect(o), planNu() }.
   * accomplir renvoie { texte, son, page, titre, note, sortie, pages, notes, suite } ; sortie : ecran a montrer a la place de l'ile.
   */

  function creer(ctx, brut) {
    const { el } = ctx, jeu = completer(brut); let P = null; // la promenade en cours
    const mettreAir = () => { SONS.musique(jeu.air(), jeu.duel()); SONS.rumeur(jeu.rumeurs()); };

    // --- ce qu'on voit sur l'ile --------------------------------------------------
    /** Habitants et etat des lieux : recalcules seulement quand la partie change. */
    function recenser() {
      const { objets } = jeu.lire(), etats = Object.fromEntries(objets.map((o) => { const a = jeu.aspect(o) || {}; return [o.cle, { visible: jeu.visible(o), ouvert: jeu.ouvert(o) || Boolean(a.ouvert), allume: jeu.allume(o) || Boolean(a.allume), angle: a.angle || 0, ...(o.jeu === 'caisse' ? { x: o.x, y: o.y } : {}) }]; })), presents = objets.filter((o) => jeu.actif(o)), de = (genre) => presents.filter((o) => o.genre === genre);
      return { etats, bandes: [...de('bande'), ...de('gardien')].map((o) => ({ o, ids: jeu.ids(o), signe: jeu.signe(o) })), gens: [...de('rencontre').map((o) => ({ o, id: jeu.qui(o) })), ...de('pnj').map((o) => ({ o, ...jeu.visage(o), signe: jeu.signe(o), habitant: true }))].filter((g) => g.id), guide: jeu.guide(), penche: jeu.penche() * Math.PI / 180, sansOmbre: jeu.sansOmbre() };
    }
    const placeDe = (o) => (o.genre === 'bande' ? jeu.ronde(o, P.temps + o.x * 700) : { x: o.x, sens: P.ici.x < o.x ? -1 : 1 });
    const parle = (o, id) => P.boite.quiParle() === id && P.avec === o.cle;

    function photographier() {
      const allure = P.marche ? 'course' : 'attente', acteurs = [{ cle: 'moi', id: jeu.chef(), ...P.ici, sens: P.sens, anim: allure, decalage: 0, pas: P.dist, sansOmbre: P.recense.sansOmbre }], marques = [], muet = P.boite.ouverte();
      const reculs = file(); jeu.suite().slice(0, SUITE).forEach((id, i) => { const q = MARCHE.derriere(P.trace, reculs[i]); if (Math.abs(q.dx) > 0.01) P.regards[id] = Math.sign(q.dx); acteurs.push({ cle: 's' + id, id, suite: true, x: q.x, y: q.y, sens: P.regards[id] || P.sens, anim: allure, decalage: 300 * (i + 1), pas: P.dist + 0.4 * (i + 1) }); });
      P.recense.bandes.forEach(({ o, ids, signe }) => {
        const r = placeDe(o), marche = o.genre === 'bande' && Math.abs(r.x - Math.round(r.x)) > 0.02, anim = marche ? 'course' : parle(o, ids[0]) ? 'parle' : 'attente'; acteurs.push({ cle: o.cle, id: ids[0], x: r.x, y: o.y, sens: r.sens, anim, decalage: 150, pas: r.x });
        if (ids[1]) acteurs.push({ cle: o.cle + 'b', id: ids[1], x: r.x - r.sens * 0.75, y: o.y - 0.3, sens: r.sens, anim: marche ? 'course' : 'attente', decalage: 420, pas: r.x + 0.4 }); if (!muet && (ecart({ x: r.x, y: o.y }, P.ici) < ALERTE || o.genre === 'gardien')) marques.push({ x: r.x, y: o.y, texte: signe || '!', taille: 34, couleur: '#ff7a5c' });
      });
      P.recense.gens.forEach(({ o, id, nom, signe, habitant }) => {
        const loin = ecart(o, P.ici), pres = loin < (habitant ? PRES : ALERTE), actif = P.avec === o.cle || pres; acteurs.push({ cle: o.cle, id, x: o.x, y: o.y, sens: actif ? (P.ici.x < o.x ? -1 : 1) : o.sens || -1, anim: o.pose || (parle(o, id) ? 'parle' : 'attente'), decalage: 700 + o.x * 130, ...(o.echelle ? { echelle: o.echelle } : {}), ...(o.leve ? { leve: o.leve } : {}), ...(o.couche ? { couche: true } : {}) }); if (muet) return; const haut = STATURES.dessus(id, o.echelle) * (o.couche ? 0.6 : 1), dessus = haut > 1.75 || o.couche ? { haut } : {};
        if (!habitant) marques.push({ x: o.x, y: o.y, texte: pres ? D.PERSOS[id].nom : '?', taille: pres ? 20 : 30, couleur: '#8fd3c8', ...dessus });
        else if (signe) marques.push({ x: o.x, y: o.y, texte: signe, taille: 34, couleur: signe === '!' ? '#ffd76a' : '#8fd3c8', ...dessus }); if (habitant && pres) marques.push({ x: o.x, y: o.y, texte: nom, taille: 17, couleur: '#fff6dc', haut: signe ? haut + 0.6 : haut });
      });
      const q = P.arbitre.photo(P.temps); let { etats } = P.recense; if (q.etats) { etats = { ...etats }; Object.entries(q.etats).forEach(([k, e]) => { etats[k] = { ...etats[k], ...e }; }); }
      return { heros: P.ici, acteurs: q.acteurs.length ? [...acteurs, ...q.acteurs] : acteurs, etats, marques, sols: q.sols, jets: q.jets, but: P.but, calme: !ctx.animees(), proche: muet, penche: P.recense.penche };
    }
    /** Petite fleche vers la quete suivie : au-dessus de la cible, ou au bord de l'ecran si elle est loin. */
    function guider() {
      const o = P.recense.guide, cache = !o || P.boite.ouverte() || ecart(o, P.ici) < 1.8; P.fleche.hidden = cache; if (cache) return; const q = P.vue.ecranDe(o.x, o.y, o.genre === 'passage' ? 0.9 : 2.5), x = Math.max(70, Math.min(1210, q.x)), y = Math.max(120, Math.min(590, q.y)), dehors = Math.abs(x - q.x) + Math.abs(y - q.y) > 2;
      const angle = dehors ? Math.atan2(q.y - y, q.x - x) - Math.PI / 2 : 0; P.fleche.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(2)}rad)`;
    }

    // --- marche ---------------------------------------------------------------------
    /** A quelle distance du capitaine marche chacun de ceux qui le suivent : un geant prend plus de place, devant comme derriere lui. */
    function file() { const l = [jeu.chef(), ...jeu.suite().slice(0, SUITE)]; let loin = 0; return l.slice(1).map((id, i) => { loin += STATURES.ecart(l[i], id); return loin; }); }
    /** La longueur de trace a garder : jusqu'au dernier, et un peu plus. */
    const traine = () => (file().pop() || 0) + 1;
    /** Trace de depart : l'equipage forme deja une petite file derriere le capitaine. */
    function rangs(pos) { const l = [pos], long = Math.ceil(traine()); while (l.length <= long) { const d = l[l.length - 1], n = VOISINES.map(([x, y]) => ({ x: d.x + x, y: d.y + y })).find((c) => jeu.passe(d, c) && !l.some((q) => cle(q) === cle(c))); if (!n) break; l.push(n); } return l; }
    function direction() { const d = P.touches.reduce(([x, y], k) => [x + TOUCHES[k][0], y + TOUCHES[k][1]], [0, 0]).map(Math.sign), l = Math.hypot(...d); return l ? { x: d[0] / l, y: d[1] / l } : null; }
    /** Un pas tous les FOULEE cases, et un des que l'on part. Il tombe quand le pied touche : l'image rebondit une fois par case. */
    function entendrePas(marchait) { const n = Math.floor(P.dist / FOULEE); if ((n === P.foulee && marchait) || P.temps - P.dernierPas < ENTRE_PAS) return; P.foulee = n; P.dernierPas = P.temps; SONS.jouer(jeu.pas(MARCHE.caseDe(P.ici))); }
    function marcher(dt) {
      if (P.glisse) { deraper(dt); return; } const dir = direction(); if (surGlace(P.ici)) { s_elancer(dir); if (P.glisse) return; }
      const v = (P.court || P.vif ? COURSE : PAS) * dt / 1000, avant = P.ici, marchait = P.marche; P.presse = P.court || P.vif;
      if (dir) { P.file = []; P.but = null; P.intention = null; P.vif = false; P.ici = MARCHE.glisser(avant, dir.x * v, dir.y * v, jeu.passe); if (dir.x) P.sens = Math.sign(dir.x); }
      else if (P.file.length) { const r = MARCHE.cheminer(avant, P.file, v, jeu.passe); P.ici = r.pos; P.file = r.file; const dx = r.pos.x - avant.x; if (Math.abs(dx) > v * 0.2) P.sens = Math.sign(dx); }
      const trajet = ecart(P.ici, avant); P.dist += trajet; P.marche = trajet > 1e-4; if (P.marche) entendrePas(marchait); if (P.marche) { P.trace = MARCHE.marquer(P.trace, P.ici, traine()); if (suivreCase()) return; if (surGlace(P.ici) && !surGlace(avant)) { s_elancer({ x: P.ici.x - avant.x, y: P.ici.y - avant.y }); return; } }
      if (dir && dir.y < 0 && pousser()) return; appuyer(dir, dt); if (!P.file.length && P.intention) { const vise = P.intention; P.intention = null; P.but = null; jeu.garder(); interagir(vise); return; } if (marchait && !P.marche) { P.but = null; P.vif = false; jeu.garder(); }
    }
    // --- glace et caisses ---------------------------------------------------------------
    const surGlace = (pos) => { if (jeu.freine()) return false; const c = MARCHE.caseDe(pos); return (jeu.lire().plan[c.y] || '')[c.x] === '*'; };
    /** Sur la glace on ne marche pas : on part tout droit, jusqu'au premier obstacle, des le premier pas dessus. */
    function s_elancer(dir) {
      const vers = dir || (P.file.length ? { x: P.file[0].x - P.ici.x, y: P.file[0].y - P.ici.y } : null); if (!vers || (!vers.x && !vers.y)) return; const sens = Math.abs(vers.x) >= Math.abs(vers.y) ? [Math.sign(vers.x), 0] : [0, Math.sign(vers.y)], ici = MARCHE.caseDe(P.ici), but = EPREUVES.glisser(jeu.lire(), jeu.passe, ici, sens);
      P.file = []; P.but = null; P.intention = null; if (cle(but) === cle(ici)) { P.ici = { ...ici }; P.marche = false; return; } if (sens[0]) P.sens = sens[0]; P.glisse = but; SONS.jouer('vent');
    }
    function deraper(dt) {
      const b = P.glisse, loin = ecart(b, P.ici), pas = GLISSE * dt / 1000; P.ici = loin <= pas ? { ...b } : { x: P.ici.x + (b.x - P.ici.x) / loin * pas, y: P.ici.y + (b.y - P.ici.y) / loin * pas }; P.marche = false; P.trace = MARCHE.marquer(P.trace, P.ici, traine()); if (suivreCase()) return; if (loin <= pas) { P.glisse = null; jeu.garder(); }
    }
    /** S'appuyer contre une caisse la fait avancer d'une case. */
    function appuyer(dir, dt) {
      const pousse = dir && !P.marche && (Math.abs(dir.x) > 0.9 || Math.abs(dir.y) > 0.9); if (!pousse) { P.appui = 0; return; } const c = MARCHE.caseDe(P.ici), sens = [Math.round(dir.x), Math.round(dir.y)], o = jeu.lire().objets.find((q) => q.jeu === 'caisse' && q.x === c.x + sens[0] && q.y === c.y + sens[1]); if (!o) { P.appui = 0; return; }
      P.appui += dt; if (P.appui < APPUI) return; P.appui = -APPUI; P.arbitre.pousser(o, sens, P.temps, heros());
    }
    const heros = () => ({ ici: P.ici, court: Boolean(P.presse && P.marche), marche: P.marche });
    /** Chute, courant d'air, garde qui vous attrape : on se retrouve a l'abri. */
    function ramener(c) { const moi = P; if (moi.bloque) return; Object.assign(moi, { bloque: true, touches: [], file: [], but: null, intention: null, glisse: null }); moi.voile.classList.add('ferme'); setTimeout(() => { if (P !== moi) return; moi.ici = { ...c }; moi.trace = rangs(c); jeu.poser(c); moi.bloque = false; moi.cliche = null; moi.voile.classList.remove('ferme'); }, ctx.animees() ? FONDU : 0); }

    /** Note la case ou l'on se tient. Vrai si elle mene ailleurs. */
    function suivreCase() { const c = MARCHE.caseDe(P.ici); if (cle(c) === cle(jeu.pos())) return false; jeu.poser(c); P.refus = null; const o = jeu.lire().objets.find((q) => q.genre === 'passage' && q.x === c.x && q.y === c.y && jeu.actif(q)); if (o) sortir(o); return Boolean(o); }
    /** Marcher contre une porte suffit pour entrer. */
    function pousser() { const c = MARCHE.caseDe(P.ici), o = P.ici.y < c.y - 0.12 && Math.abs(P.ici.x - c.x) < 0.42 && jeu.lire().objets.find((q) => q.genre === 'porte' && q.x === c.x && q.y === c.y - 1 && jeu.actif(q)); if (!o || P.refus === o.cle) return false; P.refus = o.cle; franchirPorte(o); return Boolean(o.vers); }

    /** Une bande touche l'equipage : le combat commence. */
    function guetter() {
      const touche = ({ o }) => { if (o.genre !== 'bande') return false; const r = { x: placeDe(o).x, y: o.y }, a = MARCHE.caseDe(P.ici), b = MARCHE.caseDe(r); return ecart(r, P.ici) < CONTACT && (cle(a) === cle(b) || a.x !== b.x || jeu.passe(a, b)); }, vue = P.recense.bandes.find(touche); if (!vue) return;
      jeu.garder(); jeu.combattre(vue.o.cle, jeu.surprise(placeDe(vue.o), P.ici));
    }

    // --- portes et passages --------------------------------------------------------------
    function franchirPorte(o) { const mot = jeu.ferme(o); if (o.vers && !mot) { SONS.jouer('porte'); sortir(o); return; } SONS.jouer('refus'); message(mot || 'Fermé.'); }
    function sortir(o) { jeu.franchir(o); changer(); }
    /** Noir, nouvelle zone, retour de l'image. */
    function changer(annonce) { const moi = P; moi.bloque = true; moi.touches = []; moi.voile.classList.add('ferme'); setTimeout(() => { if (P === moi) ouvrir(annonce); }, ctx.animees() ? FONDU : 0); }

    // --- agir ------------------------------------------------------------------------------
    /** Distance a un lieu, 0 pour un lieu large que l'on touche. Infini si l'on n'est pas du bon cote. */
    function distance(o) { const a = jeu.acces(o); if (a) return ecart(a, P.ici) < PORTEE_ACCES ? 0.5 : Infinity; const demi = (n) => ((n || 1) - 1) / 2, dx = Math.max(0, Math.abs(P.ici.x - o.x - demi(o.l)) - demi(o.l)), dy = Math.max(0, Math.abs(P.ici.y - o.y - demi(o.p)) - demi(o.p)), d = Math.hypot(dx, dy); return d < PORTEE ? d - (Math.sign(o.x - P.ici.x) === P.sens ? FACE : 0) : Infinity; }
    /** Ce que touche la touche d'action : le plus proche, mais une personne passe avant le decor. */
    function aPortee() { return jeu.lire().objets.filter((o) => jeu.touchable(o)).map((o) => ({ o, d: distance(o) })).filter((v) => v.d < Infinity).map((v) => ({ ...v, d: v.d - (v.o.genre === 'pnj' ? POLITESSE : 0) })).sort((a, b) => a.d - b.d).map((v) => v.o)[0] || null; }
    function majInvite() { const o = P.boite.ouverte() || P.bloque ? null : aPortee(), c = o ? o.cle : null; if (c === P.invitee) return; P.invitee = c; P.invite.hidden = !o; if (o) P.invite.replaceChildren(el('kbd', {}, 'E'), o.invite || INVITES[o.genre]); }

    /** Lieu ou personne dont le corps est sous le pointeur, le plus proche de la camera d'abord. */
    function objetSous(px, py) { return jeu.lire().objets.filter((o) => jeu.touchable(o)).sort((a, b) => b.y - a.y).find((o) => { const bas = P.vue.ecranDe(o.x, o.y, 0), haut = P.vue.ecranDe(o.x, o.y, HAUTEURS[o.genre] || 0.8); return px > bas.x - LARGEUR && px < bas.x + LARGEUR + ((o.l || 1) - 1) * 76 && py < bas.y + 12 + ((o.p || 1) - 1) * 56 && py > haut.y; }); }
    /** relance : le bouton est reste enfonce, on suit le pointeur sans rien viser. */
    function aller(px, py, relance = false) {
      if (P.boite.ouverte() || P.bloque) return; const vise = relance ? null : objetSous(px, py), c = vise ? { x: vise.x, y: vise.y } : P.vue.caseSous(px, py); if (!c) return; const o = vise || (relance ? null : jeu.lire().objets.find((q) => q.x === c.x && q.y === c.y && jeu.touchable(q))), chemin = jeu.cheminVers(MARCHE.caseDe(P.ici), o || c);
      if (!chemin) { if (!relance) SONS.jouer('refus'); return; } P.touches = []; P.file = chemin; P.intention = o ? o.cle : null; P.but = c; P.vif = relance || chemin.length > LOIN;
    }

    function interagir(c) {
      const o = jeu.lire().objets.find((q) => q.cle === c); if (!o) return; if (Math.abs(o.x - P.ici.x) > 0.2) P.sens = Math.sign(o.x - P.ici.x); if (o.genre === 'porte') { franchirPorte(o); return; } if (P.arbitre.toucher(o, P.temps, heros())) return;
      const p = jeu.proposer(c); if (!p) { appliquer(jeu.accomplir(c, ''), o); return; } SONS.jouer('clic'); converser(p, o);
    }
    /** p : ce que propose un lieu, en pages ou en un seul texte. fin : action a accomplir une fois les pages lues. apres : ce qui suit la conversation. */
    function converser(p, o, apres = null) {
      P.file = []; P.but = null; P.touches = []; P.avec = o.cle; let suite = null; const pages = p.pages || [{ id: p.qui || null, nom: p.titre, texte: p.texte }];
      P.boite.ouvrir({ titre: p.titre, pages, choix: p.choix, note: p.note, neuve: p.neuve, refus: p.fin ? null : 'Pas maintenant' }, {
        lire: () => { if (p.fin) suite = appliquer(jeu.accomplir(o.cle, p.fin), o, true); }, agir: (action) => { if (action === 'combat') jeu.combattre(o.cle); else appliquer(jeu.accomplir(o.cle, action), o); }, finir: () => { reposer(); if (suite) enchainer(suite); else if (apres) apres(); },
      });
    }
    const reposer = () => { if (!P) return; P.avec = null; P.invitee = undefined; P.vue.toile.focus({ preventScroll: true }); };
    /** Montre l'effet d'une action. differe : renvoie la suite au lieu de la lancer. Si l'on part ailleurs, la partie y est deja : l'image garde l'ancien lieu tel quel jusqu'au fondu. */
    function appliquer(r, o, differe = false) {
      if (r.son) SONS.jouer(r.son); if (r.sortie) { r.sortie(); return null; } if (!RECIT.destination(r.suite)) actualiser(); if (r.notes && r.notes.length) message(r.notes.join(', ')); if (!P.boite.ouverte()) reposer();
      const apres = () => { reposer(); if (r.suite) enchainer(r.suite); };
      if (r.pages && r.pages.length) { P.avec = o.cle; P.boite.ouvrir({ titre: '', pages: r.pages, choix: [] }, { finir: apres }); return null; }
      if (r.page) { P.boite.ouvrir({ titre: r.titre || 'Une page du carnet', pages: [{ id: null, nom: r.titre || 'Une page du carnet', texte: r.texte }], choix: [], note: r.note, carnet: true }, { finir: reposer }); return null; }
      message(r.texte); if (differe) return r.suite || null; if (r.suite) enchainer(r.suite); return null;
    }
    /** Une scene animee, l'accueil d'une recrue ou un fruit trouve, par-dessus l'ile, puis ce qui vient derriere. */
    function jouerScene({ scene, embarque, fruit, puis }) { const moi = P; moi.bloque = true; moi.touches = []; (scene ? jeu.jouer(scene) : fruit ? jeu.decouvrir(fruit) : jeu.accueillir(embarque)).then(() => { if (P !== moi) return; moi.bloque = false; mettreAir(); if (!RECIT.destination(puis)) actualiser(); reposer(); if (puis) enchainer(puis); }); }
    /** L'histoire d'ici vient de finir : la question du depart. Rien ne bouge en attendant la reponse. */
    function partir() { const moi = P; Object.assign(moi, { bloque: true, touches: [], file: [], but: null }); jeu.demanderCap().then((part) => { if (part || P !== moi) return; moi.bloque = false; reposer(); }); }
    /** Ce qui suit un dialogue : une scene, quelqu'un qui monte a bord, un combat, un ecran, ou un autre lieu. */
    function enchainer(s) { if (s.scene || s.embarque || s.fruit) jouerScene(s); else if (s.combat) jeu.combattre(s.combat); else if (s.ecran) jeu.ecran(s.ecran); else if (s.aller) changer(); else if (s.partir) jeu.partir(); }

    // --- messages ---------------------------------------------------------------------------------
    function message(texte) { if (!texte || !P) return; P.message.textContent = texte; P.message.hidden = false; clearTimeout(P.minuterie); P.minuterie = setTimeout(() => { if (P) P.message.hidden = true; }, DUREE_MESSAGE); }
    /** Relit la partie : lieux, habitants, en-tete. */
    function actualiser() { if (!P) return; P.arbitre.relire(); P.recense = recenser(); P.tete.replaceChildren(...jeu.entete()); P.bord.replaceChildren(...jeu.bord()); const fete = jeu.fete(); P.ciel.montrer(fete); if (!P.bloque && fete !== P.fete) { if (P.fete !== undefined) mettreAir(); P.fete = fete; } const la = jeu.pos(); if (cle(la) !== cle(MARCHE.caseDe(P.ici))) P.file = [la]; } // quelque chose a pousse sous ses pieds : il s'ecarte

    // --- commandes ----------------------------------------------------------------------------------
    const LIRE = ['KeyE', 'Enter', 'NumpadEnter', 'Space'];
    function auClavier(ev) {
      if (!P || document.querySelector('dialog[open]')) return; const surBouton = ev.target instanceof HTMLButtonElement;
      if (P.boite.ouverte()) { if (ev.code === 'Escape') { ev.preventDefault(); if (!ev.repeat) P.boite.renoncer(); } else if (LIRE.includes(ev.code) && (!surBouton || ev.repeat || ev.code === 'KeyE')) { ev.preventDefault(); if (ev.repeat) return; if (surBouton) ev.target.click(); else P.boite.avancer(); } return; } // une touche restee appuyee ne choisit pas a la place du joueur
      if (P.bloque) return; if (ev.key === 'Shift') { P.court = true; return; } if (TOUCHES[ev.code]) { ev.preventDefault(); if (!P.touches.includes(ev.code)) P.touches.push(ev.code); return; }
      if (ev.repeat || !(ev.code === 'KeyE' || (!surBouton && LIRE.includes(ev.code)))) return; ev.preventDefault(); const o = aPortee(); if (o) { P.file = []; P.but = null; P.intention = null; interagir(o.cle); }
    }
    function brancher(signal) {
      const point = (ev) => { const b = P.vue.toile.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; }, lacher = () => { if (P) P.doigt = null; };
      P.vue.toile.addEventListener('pointerdown', (ev) => { if (ev.button) return; const q = point(ev); P.doigt = { q, depuis: P.temps, vu: P.temps }; aller(...q); }, { signal }); P.vue.toile.addEventListener('pointermove', (ev) => { if (P.doigt) P.doigt.q = point(ev); }, { signal }); ['pointerup', 'pointercancel', 'blur'].forEach((n) => window.addEventListener(n, lacher, { signal }));
      window.addEventListener('keydown', auClavier, { signal }); window.addEventListener('keyup', (ev) => { if (!P) return; if (ev.key === 'Shift') P.court = false; P.touches = P.touches.filter((k) => k !== ev.code); }, { signal }); window.addEventListener('blur', () => { if (P) { P.touches = []; P.court = false; } }, { signal });
    }
    /** Clic maintenu : le capitaine suit le pointeur. */
    function suivreDoigt() { const d = P.doigt; if (!d || P.intention || P.temps - d.depuis < MAINTIEN || P.temps - d.vu < RELANCE) return; d.vu = P.temps; aller(...d.q, true); }

    // --- ecran --------------------------------------------------------------------------
    /** Panneau du nom de la zone, quelques secondes. */
    const enseigne = (ile) => el('div', { classe: 'lieu-dit', 'aria-hidden': 'true' }, el('b', {}, ile.nom), ile.sous ? el('span', {}, ile.sous) : null);
    function dresser(ile, vue, arbitre) {
      const tete = el('header', { classe: 'ile-tete' }), bord = el('div', { classe: 'ile-bord' }), invite = el('button', { classe: 'invite', hidden: true, clic: () => { const o = aPortee(); if (o) interagir(o.cle); } }), mot = el('p', { classe: 'ile-message', role: 'status', hidden: true }), fleche = el('div', { classe: 'fleche-quete', hidden: true, 'aria-hidden': 'true' }), voile = el('div', { classe: 'voile-noir ferme', 'aria-hidden': 'true' }), nom = enseigne(ile), ciel = CIELS.creer(el);
      vue.toile.tabIndex = 0; vue.toile.setAttribute('role', 'application'); vue.toile.setAttribute('aria-label', `${ile.nom}. Flèches pour marcher, Majuscule pour courir, E pour agir.`); setTimeout(() => nom.remove(), DUREE_PANNEAU);
      const menu = el('nav', { classe: 'ile-menu' }, ...jeu.menu.map(([titre, clic, ico, touche]) => el('button', { clic, 'data-ico': ico || false, 'aria-label': titre, title: touche ? `${titre} (${touche})` : titre, 'aria-keyshortcuts': touche || false }, titre))); menu.addEventListener('mousedown', (ev) => ev.preventDefault()); // un clic au menu laisse le clavier a la marche
      return { tete, bord, invite, message: mot, fleche, voile, ciel, hud: el('div', { classe: 'ile-hud', 'data-climat': ile.biome }, ciel.toile, fleche, tete, arbitre.plaque, menu, bord, invite, mot, nom, voile) };
    }
    function ouvrir(annonce) {
      fermer(); const ile = jeu.ile(), poses = decors(jeu.lire().objets), moteur = ctx.moteur(), arret = new AbortController(), pos = jeu.pos(); mettreAir();
      const vue = (moteur.explorer || ILE2D.creer)(ile, poses, jeu.graine()), arbitre = ARBITRE.creer(ctx, jeu, { message, revoir: actualiser, ramener, bilan: (r) => appliquer(r, { cle: 'epreuve' }) }), page = dresser(ile, vue, arbitre); vue.toile.focus({ preventScroll: true });
      const moi = { vue, ...page, arbitre, glisse: null, appui: 0, presse: false, arret, boite: PAROLE.creer(ctx, page.hud), ici: pos, fete: undefined, dist: 0, foulee: 0, dernierPas: 0, marche: false, court: false, vif: false, file: [], but: null, intention: null, trace: rangs(pos), regards: {}, sens: 1, touches: [], doigt: null, temps: 0, avec: null, refus: null, bloque: false, invitee: undefined, minuterie: 0, recense: null, cliche: null }; // cliche : ce que l'image montre ; fige pendant un fondu, quand la partie est deja dans l'autre lieu
      P = moi;
      ctx.afficher(...vue.noeuds, page.hud); SONS.rumeur(jeu.rumeurs()); actualiser(); brancher(arret.signal); vue.toile.focus({ preventScroll: true }); const hote = jeu.accueil(); if (!hote) message(annonce || (jeu.guide() ? '' : ile.texte)); let avant = performance.now(), images = 0;
      const pas = (ms) => {
        if (P !== moi) return; const dt = Math.max(0, Math.min(50, ms - avant)); avant = ms; moi.boite.tic(dt); if (!moi.boite.ouverte() && !moi.bloque && !document.querySelector('dialog[open]')) { moi.temps += dt; suivreDoigt(); marcher(dt); if (P === moi && !moi.bloque && !moi.boite.ouverte()) { arbitre.tic(moi.temps, dt, heros()); if (P === moi && !moi.bloque && !moi.boite.ouverte()) guetter(); if (P === moi && !moi.bloque && !moi.boite.ouverte() && jeu.enPartance()) partir(); } } else moi.marche = false;
        if (P !== moi) return; majInvite(); if (!moi.bloque || !moi.cliche) moi.cliche = photographier(); vue.dessiner(ms, dt, moi.cliche); moi.ciel.tic(ms, moi.cliche.calme); guider(); arbitre.afficher(moi.ici, moi.temps); if (!vue.prete || vue.prete()) images += 1; if (images === 2) { images += 1; moi.voile.classList.remove('ferme'); if (hote) converser(jeu.proposer(hote.cle), hote, () => message(annonce)); } requestAnimationFrame(pas);
      }; requestAnimationFrame(pas);
    }
    function fermer() { if (!P) return; P.arret.abort(); clearTimeout(P.minuterie); P.boite.fermer(); P.vue.liberer(); P = null; SONS.rumeur([]); }

    // --- pour le bloc-notes ----------------------------------------------------------------
    /** Les n objets visibles les plus proches d'une case. */
    const autour = (c, n) => jeu.lire().objets.filter((o) => o.x !== undefined && jeu.visible(o)).map((o) => ({ cle: o.cle, genre: o.genre, modele: o.modele || o.id || null, x: o.x, y: o.y, a: Math.round(ecart(o, c) * 10) / 10 })).sort((a, b) => a.a - b.a).slice(0, n);
    TEMOIN.suivre('ile', (marques) => { if (!P) return null; const { nom, sous } = jeu.ile(); return { nom, sous, x: P.ici.x, y: P.ici.y, avec: P.avec, pres: autour(P.ici, 8), marques: marques.map(([x, y]) => { const c = P.vue.caseSous(x, y); return { case: c, pres: c ? autour(c, 5) : [] }; }) }; });

    return { ouvrir, fermer, actualiser, message, ouverte: () => Boolean(P), air: mettreAir };
  }

  return { creer, decors };
})(DONNEES, ILE2D, MARCHE, PAROLE, AIRS, SONS, EPREUVES, ARBITRE, CIELS, RECIT, STATURES, TEMOIN);
