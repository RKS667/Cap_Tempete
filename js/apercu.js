// Dos des cartes de l'equipage : les trois attaques decrites, et jouees en boucle sur une mini-grille.
var APERCU = (function (D, R, B, MAITRISE, RENDU, FICHES, GESTES, SONS, DONS, EVOLUTIONS, VFX, ATELIER) {
  'use strict';

  const L = 576, H = 318, ECRAN = 266, FINESSE = 2, VUE_MIN = 380, MARGE = 16, CASE = 68, RANG = 38, HAUT = 146, ECHELLE_EFFETS = 0.6; // en pixels de la scene
  const ATTENTE = 450, APPROCHE = 280, ELAN = 330, SUITE = 1650, FONDU = 160, PATIENCE = 1500; // en millisecondes ; PATIENCE : ce qu'on attend, au plus, une matiere pas encore prete
  const COULEURS = { choc: '#ffb03b', lame: '#7cc9ff', feu: '#ff7038', foudre: '#ffe14d', tir: '#e6c98a', souffle: '#7fe8cf', soin: '#9ff0bd' };
  const { noeud, typo } = FICHES;

  // --- textes ----------------------------------------------------------------
  const cases = (n) => `${n} case${n > 1 ? 's' : ''}`;
  const PORTEES = {
    cible: (n) => (n > 1 ? `jusqu'à ${cases(n)}` : 'au contact'), ligne: (n) => `${cases(n)} en ligne`, tour: (n) => (n > 1 ? `tout autour, ${cases(n)}` : 'tout autour'),
    zone: (n) => `croix de 5 cases, jusqu'à ${cases(n)}`, charge: (n) => `charge, jusqu'à ${cases(n)}`, permute: (n) => `échange de place, jusqu'à ${cases(n)}`,
    soin: (n, t) => (t.etendue === 'equipe' ? 'toute l\'équipe, lui compris' : t.etendue === 'autour' ? `les alliés à ${cases(n)}, lui compris` : `${t.etendue ? 'une croix de 5 cases' : 'un allié'}, jusqu'à ${cases(n)}`), cri: (n) => `les alliés à ${cases(n)}`,
  };

  /** Une attaque prete a afficher et a jouer. */
  function preparer({ id, niveau, choix, eveil, grade, stade, forme, fruit, haki, cauchemar, emplettes }, cle) {
    const dons = DONS.actifs({ id, niveau, choix, eveil, stade, forme, grade, fruit, haki, cauchemar, emplettes }), t = R.arme(id, cle, dons), x = R.exemple(id, niveau, cle, { dons, grade }), portee = cle === 'attaque' ? D.PERSOS[id].portee + DONS.reunir(dons).portee : t.portee, couleur = COULEURS[t.forme === 'soin' ? 'soin' : t.nature], mise = miseEnScene(cle, t, x, couleur);
    return { cle, t, x, portee: PORTEES[t.forme](portee, t), cout: t.cout ? `${t.cout} élan` : t.sansElan ? 'sans élan' : '+1 élan', couleur, mise, formes: [...new Set(mise.effets.filter((f) => f.fx).map((f) => f.fx))], temps: calendrier(t, mise), vue: cadrer(x, pousseDe(t, x)) };
  }

  /** Avancement de la maitrise, pour un membre de l'equipage. compte : ses attaques reussies. */
  function progresDe(cle, compte) {
    const e = MAITRISE.etape(compte[cle]), n = noeud('p', 'dos-maitrise'), acquis = Math.round((MAITRISE.BONUS[e.rang] - 1) * 100), suite = e.but ? `${e.fait} / ${e.but} réussites pour +${Math.round((e.suivant - 1) * 100)} %` : 'au maximum';
    n.append(noeud('b', '', e.rang ? `${MAITRISE.SIGNES[e.rang]} ${MAITRISE.NOMS[e.rang]} (+${acquis} %)` : 'Maîtrise'), typo(` ${suite}`)); return n;
  }

  /** Le texte de l'attaque choisie. */
  function details(id, a, compte) {
    const n = noeud('div', 'dos-details'), degats = a.x.degats ? ` Environ ${a.x.degats} dégâts.` : '', infos = noeud('p', 'dos-infos', `${D.NATURES[a.t.nature].nom}. ${a.portee[0].toUpperCase()}${a.portee.slice(1)}.${degats}`);
    if (degats) infos.title = 'Dégâts sur un adversaire moyen du même niveau, sans bonus ni malus';
    n.append(infos, noeud('p', '', typo(a.t.texte)));
    FICHES.effetsDe(a.t, id).forEach((e) => { const q = noeud('p', 'dos-effet ' + e.type), chance = e.cle === 'sonne' ? ` ${Math.round(R.CHANCE_SONNER * 100)} % de chances.` : ''; q.append(noeud('b', '', `${e.fleche}\u00a0${e.nom}`), typo(` ${e.texte} (${e.duree}).${chance}`)); n.append(q); });
    if (compte && (a.t.puissance || a.t.soin)) n.append(progresDe(a.cle, compte));
    return n;
  }

  function boutonAttaque(a, choisir) {
    const b = noeud('button', 'dos-attaque'); b.type = 'button'; b.style.setProperty('--vif', a.couleur); b.addEventListener('click', choisir);
    b.append(noeud('b', '', a.t.nom), noeud('span', '', a.cout)); return b;
  }

  // --- scene -----------------------------------------------------------------
  const pied = (c) => ({ x: MARGE + (c.x + 0.5) * CASE, y: HAUT + (c.y + 0.62) * RANG });
  const borne = (p) => Math.max(0, Math.min(1, p)), doux = (p) => 1 - (1 - borne(p)) ** 3;
  const glisse = (a, b, p) => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p });

  /** Partie de la scene montree : serree autour du geste, large pour les attaques a distance. */
  function cadrer(x, pousse) {
    const colonnes = [x.lanceur.x, x.cible.x + pousse, ...x.touchees.map((c) => c.x)], g = pied({ x: Math.min(...colonnes), y: 0 }).x - CASE * 1.3, d = pied({ x: Math.max(...colonnes), y: 0 }).x + CASE * 1.1;
    const l = Math.max(VUE_MIN, Math.min(L, d - g)), gauche = Math.max(0, Math.min(L - l, (g + d - l) / 2));
    return { gauche, haut: 40 * (L - l) / (L - VUE_MIN), l, pixel: l / ECRAN };
  }
  /** De combien de cases la cible bouge : vers le fond si l'attaque repousse, en moins si elle attire. */
  const pousseDe = (t, x) => (t.attire && !t.pousse ? -Math.min(t.attire, x.cible.x - x.lanceur.x - 1) : Math.min(t.pousse || 0, R.COLS - 1 - x.cible.x));

  function calendrier(t, mise) { const frappe = ATTENTE + (t.forme === 'charge' ? APPROCHE : 0), depart = frappe + ELAN, impact = depart + mise.impact; return { frappe, depart, impact, fin: impact + SUITE }; }

  /** Ou en sont le lanceur et la cible a l'instant ms de la boucle. */
  function moment(a, ms) {
    const { t, x, temps } = a, apres = doux((ms - temps.impact) / 260), depart = pied(x.lanceur), but = pied(x.cible);
    const pousse = pousseDe(t, x), arrivee = pied({ ...x.cible, x: x.cible.x - 1 });
    if (t.forme === 'permute') return { lanceur: glisse(depart, but, apres), cible: glisse(but, depart, apres) };
    const lanceur = t.forme === 'charge' ? glisse(depart, arrivee, doux((ms - ATTENTE) / APPROCHE)) : depart;
    return { lanceur, cible: pousse ? glisse(but, pied({ ...x.cible, x: x.cible.x + pousse }), apres) : but };
  }

  function dessinerCases(c, a, ms) {
    const cle = (k) => k.x + ',' + k.y, portee = new Set(a.x.portee.map(cle)), touchees = new Set(a.x.touchees.map(cle)), eclat = borne(1 - Math.abs(ms - a.temps.impact - 120) / 420);
    for (let y = 0; y < R.LIGNES; y++) for (let x = 0; x < R.COLS; x++) {
      const k = x + ',' + y, px = MARGE + x * CASE + 2, py = HAUT + y * RANG + 2;
      c.fillStyle = (x + y) % 2 ? '#24474f' : '#1f3f48'; c.fillRect(px, py, CASE - 4, RANG - 4);
      if (portee.has(k)) { c.fillStyle = 'rgba(94,203,222,.34)'; c.fillRect(px, py, CASE - 4, RANG - 4); }
      if (!touchees.has(k)) continue;
      c.globalAlpha = 0.42 + 0.58 * eclat; c.fillStyle = a.couleur; c.fillRect(px, py, CASE - 4, RANG - 4); c.globalAlpha = 1; c.strokeStyle = '#fff6d8'; c.lineWidth = 2; c.strokeRect(px + 1, py + 1, CASE - 6, RANG - 6);
    }
  }

  const ombre = (c, q, l) => { c.fillStyle = 'rgba(6,14,18,.45)'; c.beginPath(); c.ellipse(q.x, q.y, l, l * 0.3, 0, 0, 7); c.fill(); };

  /** Mannequin d'entrainement : paille pour un adversaire, tissu vert pour un allie. */
  function dessinerMannequin(c, q, allie, choc) {
    const [corps, clair, bande] = allie ? ['#3f8f84', '#69b8a9', '#f1e5c9'] : ['#b98a45', '#dcb469', '#9f2c15'], bloc = (couleur, x, y, l, h) => { c.fillStyle = couleur; c.fillRect(x, y, l, h); };
    ombre(c, q, 22); c.save(); c.translate(q.x + Math.sin(choc * 26) * 6 * choc, q.y); c.rotate(0.22 * choc);
    bloc('#5a3c1c', -4, -30, 8, 30); bloc('#5a3c1c', -30, -62, 60, 7); bloc(corps, -16, -74, 32, 48); bloc(clair, -16, -74, 9, 48); bloc(bande, -16, -54, 32, 7);
    bloc(corps, -12, -100, 24, 24); bloc(clair, -12, -100, 7, 24); bloc(bande, -12, -92, 24, 5);
    if (choc > 0.55) { c.globalAlpha = (choc - 0.55) * 1.6; bloc('#fff', -16, -100, 32, 74); }
    c.restore();
  }

  function poseDuLanceur(anims, a, ms) {
    const de = (nom) => (anims[nom] && anims[nom].length ? anims[nom] : anims.attente), { frappe, impact } = a.temps;
    if (ms >= ATTENTE && ms < frappe) return de('course')[0];
    if (ms >= frappe && ms < impact + 420) { const l = de('attaque'); return l[Math.min(l.length - 1, Math.floor((ms - frappe) / (impact - frappe) * l.length))]; }
    const l = anims.attente, n = l.length, i = n > 1 ? Math.floor(ms / 190) % (2 * n - 2) : 0; return l[i < n ? i : 2 * n - 2 - i];
  }

  /** Taille du lanceur dans la demonstration. Un geant y est ramene a la hauteur du cadre. */
  const TAILLE_MAX = 165, hauteurDemo = (id) => Math.min(TAILLE_MAX, RENDU.hauteur(id) * 0.86);
  function dessinerLanceur(c, id, planche, a, ms, q) {
    const [x, y, l, h, ax, ay] = poseDuLanceur(planche.anims, a, ms), f = hauteurDemo(id) / planche.anims.attente[0][5];
    ombre(c, q, 26); c.save(); c.translate(q.x, q.y); c.scale(f, f); c.imageSmoothingEnabled = !planche.pixel; c.imageSmoothingQuality = 'high'; c.drawImage(planche.image, x, y, l, h, -ax, -ay, l, h); c.restore();
  }

  /** Les effets du combat, a l'echelle de la scene. Une charge frappe depuis la case voisine de la cible. */
  function miseEnScene(cle, t, x, couleur) {
    const lanceur = pied(t.forme === 'charge' ? { ...x.cible, x: x.cible.x - 1 } : x.lanceur), cases = x.touchees.map(pied), fin = pied(x.touchees.reduce((m, c) => (c.x > m.x ? c : m)));
    return GESTES.composer(t.geste || cle, t.nature, { lanceur, cible: pied(x.cible), fin, cases, touches: t.puissance && !t.rend && !t.soin ? [pied(x.cible)] : [lanceur, pied(x.cible)], sens: 1, couleur, echelle: ECHELLE_EFFETS, loin: x.cible.x - x.lanceur.x > 1 });
  }

  /** dessous : seulement ce qui passe sous les personnages, et s'efface avant la fin de la boucle ; sinon tout le reste. */
  const effetsA = (a, ms) => a.mise.effets.map((f) => { const debut = a.temps.depart + f.retard; return { ...f, p: (ms - debut) / Math.min(f.duree, a.temps.fin - debut) }; }).filter((f) => f.p >= 0 && f.p < 1);
  const dessinerEffets = (c, effets, dessous) => effets.filter((f) => RENDU.sousLesPersos(f) === dessous).forEach((f) => { c.save(); RENDU.EFFETS[f.type](c, f, f.p); c.restore(); });

  /** Degats et etats au-dessus des tetes, ecrits a taille lisible quel que soit le cadrage. */
  function dessinerTextes(c, a, ms, lieux) {
    const p = (ms - a.temps.impact) / 1300; if (p < 0 || p >= 1) return;
    const { t, x, vue } = a, u = vue.pixel, bord = 54 * u, chiffre = x.degats ? '−' + x.degats : t.soin ? `+${Math.round(t.soin * 100)}\u00a0%` : '';
    const ecrire = (texte, q, haut, corps, couleur) => RENDU.texte(c, texte, Math.max(vue.gauche + bord, Math.min(vue.gauche + vue.l - bord, q.x)), q.y - haut, corps * u, couleur, { epais: 3 * u });
    const etat = (cle, q, haut) => { if (cle) ecrire(`${FICHES.FLECHES[B.ETATS[cle].type]} ${B.ETATS[cle].nom}`, q, haut, 12, B.ETATS[cle].couleur); };
    c.save(); c.globalAlpha = Math.min(1, (1 - p) * 4);
    if (chiffre) ecrire(chiffre, lieux.cible, 104 + (t.etat ? 25 : 10) * u + 8 * u * doux(p * 2), 19, t.soin && !x.degats ? '#9ff0bd' : '#ffe06b');
    etat(t.etat, lieux.cible, 104 + 7 * u); etat(t.soi, { x: lieux.lanceur.x - (t.puissance ? 34 * u : 0), y: lieux.lanceur.y }, 6 + 7 * u + hauteurDemo(a.id)); c.restore();
  }

  function dessiner(c, planche, a, ms) {
    const lieux = moment(a, ms), effets = effetsA(a, ms), choc = a.x.degats ? borne(1 - Math.abs(ms - a.temps.impact - 60) / 300) : 0;
    const k = ECRAN * FINESSE / a.vue.l; c.setTransform(k, 0, 0, k, -a.vue.gauche * k, -a.vue.haut * k); c.clearRect(-L, -H, L * 3, H * 3); dessinerCases(c, a, ms); RENDU.preparerEffets(effets); dessinerEffets(c, effets, true);
    c.save(); c.globalAlpha = Math.min(1, borne(ms / FONDU), borne((a.temps.fin - ms) / FONDU));
    dessinerMannequin(c, lieux.cible, a.x.allie, choc); dessinerLanceur(c, a.image, planche, a, ms, lieux.lanceur); c.restore();
    dessinerEffets(c, effets, false); dessinerTextes(c, a, ms, lieux);
  }

  // --- dos de la carte -------------------------------------------------------
  /** Joue l'attaque choisie en boucle tant que le dos est visible. Elle joue meme en animations calmes : c'est le joueur qui la lance. */
  function creerScene(planche) {
    const toile = noeud('canvas', 'demo'), c = toile.getContext('2d'); let a = null, debut = null, muette = true, joues = 0, image = 0, demande = null;
    toile.width = ECRAN * FINESSE; toile.height = Math.round(ECRAN * FINESSE * H / L); toile.setAttribute('role', 'img');
    const son = (ms) => { if (muette) return; while (joues < a.mise.sons.length && ms >= a.temps.depart + a.mise.sons[joues].quand) { SONS.jouer(a.mise.sons[joues].nom); joues += 1; } };
    const arreter = () => { cancelAnimationFrame(image); image = 0; };
    const pas = (t) => { if (!toile.isConnected) { image = 0; return; } if (demande === null) demande = t; if (debut === null && !ATELIER.prets(a.formes) && t - demande < PATIENCE) { dessiner(c, planche, a, FONDU); image = requestAnimationFrame(pas); return; } if (debut === null) debut = t === demande ? t : t - FONDU; const ms = t - debut; son(ms); dessiner(c, planche, a, ms % a.temps.fin); image = requestAnimationFrame(pas); };
    const jouer = (suivante, sonore) => {
      arreter(); a = suivante; debut = demande = null; ATELIER.amorcer(a.formes); muette = !sonore; joues = 0; toile.setAttribute('aria-label', `Démonstration de ${a.t.nom} : ${a.portee}.`);
      image = requestAnimationFrame(pas);
    };
    return { toile, jouer, arreter };
  }

  /** Dos de carte. m : { id, niveau } et, pour un membre, ses talents et son grade. compte : attaques reussies du membre, ou null hors de l'equipage. montrer(sonore) lance la demonstration, cacher() l'arrete. planche : images du personnage dans le rendu en service. */
  function creerDos(m, planche, retourner, compte = null) {
    const { id } = m, dos = noeud('article', 'dos'), tete = noeud('header', ''), retour = noeud('button', 'carte-voir', 'Retour'), scene = creerScene(planche), attaques = ['attaque', ...D.PERSOS[id].techniques, EVOLUTIONS.attaqueDe(m), ...DONS.lecons(DONS.bienfaits(m))].filter(Boolean).map((cle) => ({ ...preparer(m, cle), id, image: EVOLUTIONS.image(m) })); let choisie = 0, texte = noeud('div', '');
    const choisir = (i, sonore) => { choisie = i; boutons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); const n = details(id, attaques[i], compte); texte.replaceWith(n); texte = n; scene.jouer(attaques[i], sonore); };
    const boutons = attaques.map((a, i) => boutonAttaque(a, () => choisir(i, true)));
    retour.type = 'button'; retour.setAttribute('aria-label', `Retourner la carte : ${D.PERSOS[id].nom}`); retour.addEventListener('click', retourner);
    tete.append(noeud('h3', '', D.PERSOS[id].nom), retour); dos.append(tete, scene.toile, ...boutons, texte);
    // ses matieres se preparent des que la carte se retourne, celles des autres ensuite
    return { noeud: dos, montrer: (sonore) => { ATELIER.amorcer(VFX.NOMS, true); ATELIER.amorcer(attaques.flatMap((a) => a.formes)); choisir(choisie, sonore); }, cacher: scene.arreter, premier: boutons[0] };
  }

  return { creerDos };
})(DONNEES, REGLES, BONUS, MAITRISE, RENDU, FICHES, GESTES, SONS, DONS, EVOLUTIONS, VFX, VFX_ATELIER);
