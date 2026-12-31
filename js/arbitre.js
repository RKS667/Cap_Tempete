// Pendant la marche : montre ce qu'il y a a prendre ou a attraper, suit les enigmes, et previent quand c'est fait. Les regles sont dans js/epreuves.js (un geste suffit) et js/enigmes.js (casse-tete des quetes secondaires).
var ARBITRE = (function (E, G, SONS) {
  'use strict';

  const CONTACT = 1.2, LARGE = 2.2, AUTOUR = 1.7, PRES = 6, FILE = 11, PENCHANT = 0.75, BORDS = { x: 4, nord: 1.4, sud: 3 }, RIEN = { sols: [], jets: [], acteurs: [], marques: [] }; // CONTACT : distance, en cases, ou l'on attrape une bete ; LARGE, AUTOUR : la lueur deborde de ce qu'elle montre ; PRES : cases autour de l'enigme ou sa plaque se montre ; FILE : cases par seconde d'une bete qui s'enfuit ; PENCHANT, BORDS : de combien l'image se decale vers l'enigme, et au plus, en cases (peu vers le nord : le capitaine sortirait par le bas)
  const cle = (c) => c.x + ',' + c.y, AXES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /**
   * jeu : { lire(), nu(), passe(a, b), epreuve(), reussirEpreuve(), enigme(), noterEnigme(e), garder(), faite() }. nu() : le plan sans ce que l'enigme y change.
   * agents : { el, message(texte), revoir(), ramener(case), demander(question, repondre), bilan(r) }. bilan : ce qu'il faut dire et payer.
   */
  function creer(jeu, agents) {
    const { el } = agents; let d = null, J = null, finie = null, vus = {}; // d : ce qui attend l'equipage ici ; J : l'enigme en cours, { e, cases, points, indice } ; finie : celle qui l'est deja ; vus : ou l'on montre ses acteurs
    const bouton = (mot, touche, clic) => el('button', { clic, 'aria-keyshortcuts': touche }, el('kbd', {}, touche), mot), nom = el('b', {}), compte = el('small', {}), consigne = el('p', {}), astuce = el('p', { classe: 'astuce', hidden: true, role: 'status' });
    const plaque = el('section', { classe: 'enigme', hidden: true, 'aria-label': 'Énigme' }, el('header', {}, nom, compte), consigne, astuce, el('nav', {}, bouton('Indice', 'I', () => aider()), bouton('Recommencer', 'R', () => recommencer()))); plaque.addEventListener('mousedown', (ev) => ev.preventDefault()); // un clic ici laisse le clavier a la marche

    /** A appeler en ouvrant l'ile, et chaque fois que la partie change. */
    function relire() {
      d = jeu.epreuve(); finie = d ? null : jeu.faite(); if (!d || !d.enigme) { J = null; plaque.hidden = true; return; }
      if (!J || J.d !== d) { const nu = jeu.nu(); J = { d, e: null, cases: new Set([...G.emprise(d, nu), ...(d.damier ? G.surDamier(d).map(cle) : [])]), points: G.lieux(d, nu), indice: 0 }; const xs = J.points.map((p) => p.x), ys = J.points.map((p) => p.y); J.boite = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; nom.textContent = d.nom; consigne.textContent = d.consigne; astuce.hidden = true; vus = {}; }
      J.e = jeu.enigme(); compte.textContent = G.compte(d, J.e);
    }
    const monde = (plus) => ({ lue: jeu.lire(), base: jeu.nu(), passe: jeu.passe, ...plus });
    function reussir() { d = null; J = null; plaque.hidden = true; SONS.jouer('parfait'); agents.bilan(jeu.reussirEpreuve()); }

    // --- enigmes ---------------------------------------------------------------------------
    const noter = (e) => { if (e === J.e) return; J.e = e; jeu.noterEnigme(e); compte.textContent = G.compte(d, e); };
    function sonner(o, r) { if (r.rate) SONS.jouer('refus'); else if (d.notes && o && d.notes[o.cle] !== undefined) SONS.tinter(d.notes[o.cle], d.timbre); else SONS.jouer('parade'); }
    /** Applique la reponse des regles. o : ce qu'on a touche, ou rien si l'on marchait. */
    function regler(r, o) {
      if (r.demande) { agents.demander(r.demande, (action) => { if (J && d) regler(G.repondre(d, J.e, o.cle, action), o); }); return; }
      const bouge = r.e !== J.e; if (o || r.rate) sonner(o, r); noter(r.e); if (r.gagne) { if (r.mot && !o) agents.message(r.mot); reussir(); return; }
      if (r.mot) agents.message(r.mot); if (r.renvoi) agents.ramener(r.renvoi); if (o && bouge) { jeu.garder(); agents.revoir(); }
    }
    /** Le joueur touche un objet, en etant sur la case `ici`. Faux si l'enigme n'en attend rien. */
    function toucher(o, ici) {
      if (!d) return false; if (!J) { if (!E.geste(d, o, jeu.lire())) return false; reussir(); return true; } if (!G.geste(d, o, jeu.nu())) return false;
      regler(G.toucher(d, J.e, o.cle, monde({ ici })), o); return true;
    }
    /** S'appuyer contre une caisse la pousse d'une case. */
    function pousser(ici, [dx, dy]) { if (!J || d.genre !== 'caisses') return false; const o = jeu.lire().objets.find((q) => q.jeu === 'caisse' && q.x === ici.x + dx && q.y === ici.y + dy); if (!o) return false; regler(G.pousser(d, J.e, o.cle, [dx, dy], monde({ ici })), o); return true; }
    /** Le capitaine vient de changer de case. Vrai si l'on n'est plus maitre de ses pas. */
    function pas(ici) { if (!J) return false; const r = G.pas(d, J.e, monde({ ici })), avant = J; if (r.e === J.e && !r.gagne && !r.mot) return false; regler(r, null); return Boolean(r.renvoi || r.gagne || J !== avant); }
    /** Glisse-t-on, depuis cette case ? Les points ou l'on tourne, le dernier etant l'arrivee, ou null. */
    const elan = (ici, vers) => (J ? G.elan(d, J.e, monde({ ici, vers })) : null);
    /** Marche-t-on case par case ici ? Sur un damier, le moindre ecart compterait pour un pas. */
    const guide = (ici) => Boolean(J) && d.genre !== 'glace' && d.genre !== 'ponts' && (J.cases.has(cle(ici)) || AXES.some(([x, y]) => J.cases.has(cle({ x: ici.x + x, y: ici.y + y }))));
    /** Le capitaine y va seul : la file attend au bord, pour ne rien cacher. */
    const seul = (ici) => Boolean(J) && d.genre !== 'ponts' && J.cases.has(cle(ici));
    /** Ou regarder : vers le milieu de l'enigme quand on y est, pour la voir en entier. */
    function vise(ici) {
      if (!J) return ici; const { x0, x1, y0, y1 } = J.boite, dehors = Math.hypot(Math.max(0, x0 - ici.x, ici.x - x1), Math.max(0, y0 - ici.y, ici.y - y1)), part = Math.max(0, 1 - dehors / PRES) * PENCHANT, vers = (a, b, bas, haut) => Math.max(-bas, Math.min(haut, (a + b) / 2));
      return { x: ici.x + vers(x0 - ici.x, x1 - ici.x, BORDS.x, BORDS.x) * part, y: ici.y + vers(y0 - ici.y, y1 - ici.y, BORDS.nord, BORDS.sud) * part };
    }
    const glace = (ici) => Boolean(J) && d.genre === 'glace' && (jeu.lire().plan[ici.y] || '')[ici.x] === '*', occupe = (c) => Boolean(J) && G.occupe(d, J.e, c);

    function aider() { if (!J) return; const l = d.indices; J.indice = J.indice % l.length + 1; SONS.jouer('clic'); astuce.textContent = `Indice ${J.indice} sur ${l.length} : ${l[J.indice - 1]}`; astuce.hidden = false; }
    /** Tout revient comme au debut. Si l'on se tient dedans, on en sort : une caisse ou un pont pourrait se refermer sur soi. */
    function recommencer() { if (!J) return; SONS.jouer('vent'); const dedans = agents.dedans(J.cases); noter(G.debut(d, jeu.nu())); vus = {}; jeu.garder(); agents.revoir(); if (d.abri && (dedans || agents.coince())) agents.ramener({ x: d.abri[0], y: d.abri[1] }); }

    // --- a chaque image ------------------------------------------------------------------------
    /** Arriver sur une bete suffit a l'attraper ; celle d'une enigme file jusqu'a sa nouvelle place. dt : en ms. */
    function tic(ici, dt) {
      if (d && !J) { const b = E.bete(d); if (b && Math.hypot(b.x - ici.x, b.y - ici.y) < CONTACT) { reussir(); return; } }
      if (J) G.acteurs(d, J.e).forEach((a) => { const v = vus[a.cle]; if (!v) { vus[a.cle] = { x: a.x, y: a.y }; return; } const dx = a.x - v.x, dy = a.y - v.y, l = Math.hypot(dx, dy), n = FILE * dt / 1000; vus[a.cle] = l <= n ? { x: a.x, y: a.y } : { x: v.x + dx / l * n, y: v.y + dy / l * n, court: true, sens: Math.sign(dx) || v.sens }; });
    }
    /** La plaque se montre quand on est pres. muet : quelqu'un parle. */
    function afficher(ici, muet) { const montre = Boolean(J) && !muet && J.points.some((p) => Math.abs(p.x - ici.x) <= PRES && Math.abs(p.y - ici.y) <= PRES); if (plaque.hidden === montre) plaque.hidden = !montre; }
    const jouer = (l, ici) => l.map((a) => { const v = vus[a.cle] || a; return { decalage: a.x * 90, pas: v.x + v.y, sens: ici.x < v.x ? -1 : 1, ...a, x: v.x, y: v.y, anim: v.court ? 'course' : 'attente', ...(v.court && v.sens ? { sens: v.sens } : {}) }; });
    /** Une lueur sous chaque chose qu'on peut toucher et qu'on n'a pas encore prise. */
    const lueurs = (lue) => lue.objets.filter((o) => o.jeu !== 'caisse' && G.geste(d, o, lue)).filter((o) => { const a = G.aspect(d, J.e, o, lue); return !a.ouvert && !(a.allume && d.genre !== 'lampes'); }).map((o) => (G.aspect(d, J.e, o, lue).allume ? { x: o.x, y: o.y, ton: 'fait', l: LARGE, p: LARGE } : { x: o.x, y: o.y, ton: 'cible', l: AUTOUR, p: AUTOUR }));
    /** Ce que l'image montre en plus : une lueur sous ce qu'il faut toucher, ceux qui attendent, et tout ce que dessine une enigme. */
    function photo(ici) {
      if (!d) return finie && finie.genre === 'berger' ? { ...RIEN, acteurs: jouer(G.acteurs(finie, G.fini(finie)), ici) } : RIEN; const lue = jeu.lire();
      if (J) { const noms = G.noms(d, J.e); return { ...RIEN, sols: [...G.sols(d, J.e, lue), ...lueurs(lue)], acteurs: jouer(G.acteurs(d, J.e), ici), marques: lue.objets.filter((o) => noms[o.cle]).map((o) => ({ x: o.x, y: o.y, texte: noms[o.cle], taille: 26, couleur: '#ffe08a', haut: d.haut || 1.7 })) }; }
      const c = E.cible(d, lue); return { ...RIEN, sols: c ? [{ x: c.x, y: c.y, ton: 'or', ...(E.bete(d) ? {} : { l: LARGE, p: LARGE }) }] : [], acteurs: E.presents(d).map((a) => ({ anim: 'attente', decalage: a.x * 90, pas: a.x + a.y, sens: ici.x < a.x ? -1 : 1, ...a })) };
    }
    return { plaque, relire, toucher, pousser, pas, elan, guide, glace, seul, vise, occupe, aider, recommencer, tic, afficher, photo };
  }
  return { creer };
})(EPREUVES, ENIGMES, SONS);
