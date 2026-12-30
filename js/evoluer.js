// La fenetre des evolutions : ou en est quelqu'un, ce qu'il deviendra ensuite et ce que cela lui apporte, puis toutes ses formes. Les regles sont dans partie.js et evolutions.js.
var EVOLUER = (function (D, R, P, DONS, EVOLUTIONS, AFFICHE) {
  'use strict';

  const DUREE = 1500, BASCULE = 820; // la metamorphose, en ms ; BASCULE : quand la nouvelle forme apparait dans la lumiere
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`, pct = (v) => `+${Math.round((v - 1) * 100)}\u00a0%`;

  const etoilesDe = (rarete) => Object.keys(D.RANGS).indexOf(rarete) + 1;

  const BONDS = { pv: 'PV', atk: 'attaque', def: 'défense', vit: 'vitesse', mouvement: 'déplacement' };
  /** Une forme ou ils sont deux : l'autre n'a plus de place dans la meme equipe, et comment la lui rendre. */
  const direEnsemble = (id, f) => { const autre = EVOLUTIONS.compagnon(id, f.cle), nom = autre && D.PERSOS[autre].nom; return autre ? `${nom} se bat à ses côtés : il ne peut plus entrer à part dans ton équipe. Reprends une forme d'avant pour le libérer.` : ''; };
  /** Ce que donne une forme, en clair : son attaque, le bond de force qui reste pour toujours, et le pouvoir qui ne vaut qu'avec elle. */
  function apports(id, f) {
    const t = f.attaque && D.TECHNIQUES[f.attaque], don = f.effet && DONS.lire(`${id}@${f.cle}`), forces = Object.keys(f.bond || {}).map((k) => BONDS[k]);
    return { attaque: t ? { nom: t.nom, texte: t.texte } : null, bond: forces.length ? `Grand bond en ${forces.join(' et en ')}, gardé pour toujours.` : '', particularite: don && don.texte ? `Avec cette forme : ${don.texte}` : '', ensemble: direEnsemble(id, f) };
  }
  /** Ce que valent toutes ses evolutions reunies, en une phrase. */
  function forceDe(id, stade) { const f = EVOLUTIONS.force(id, stade, D.PERSOS[id].rarete); return f ? `${pct(f.pv)} de PV, ${pct(f.atk)} d'attaque, ${pct(f.def)} de défense` : ''; }
  /** Ses forces a ce stade, avec ses talents et son rang, comme sur sa carte. */
  function forcesDe(m, stade) { const l = DONS.actifs({ ...m, stade }), g = DONS.reunir(l), s = R.statsAuNiveau(m.id, m.niveau, l, m.grade); return { PV: s.pvMax, Attaque: s.atk, Défense: s.def, Vitesse: D.PERSOS[m.id].vit + g.vit, Déplacement: D.PERSOS[m.id].mouvement + g.mouvement }; }
  const CLES = { PV: 'pv', Attaque: 'atk', Défense: 'def', Vitesse: 'vit', Déplacement: 'mouvement' };
  /** Ce que la prochaine evolution fait gagner, en chiffres : [{ cle, nom, avant, apres }]. Vitesse et deplacement seulement s'ils bougent. */
  function gains(m) {
    const avant = forcesDe(m, m.stade || 0), apres = forcesDe(m, (m.stade || 0) + 1); return Object.keys(avant).map((nom) => ({ cle: CLES[nom], nom, avant: avant[nom], apres: apres[nom] })).filter((x, i) => i < 3 || x.apres !== x.avant);
  }
  /** Toutes ses formes : [{ cle, nom, image, etat, attaque, particularite }]. etat : portee, acquise, prochaine, future. */
  function lignes(m) {
    const stade = m.stade || 0, etat = (f) => (EVOLUTIONS.atteinte(m, f.cle) ? (f.cle === (m.forme || EVOLUTIONS.de(m.id)[0].cle) ? 'portee' : 'acquise') : f.rang === stade + 1 ? 'prochaine' : 'future');
    return EVOLUTIONS.de(m.id).map((f) => ({ cle: f.cle, nom: f.nom, rang: f.rang, image: f.image, etat: etat(f), niveau: f.rang ? EVOLUTIONS.niveauPour(m.id, f.rang, D.PERSOS[m.id].rarete) : 1, ouvre: P.rangOuvert(m.id, f), ...apports(m.id, f) })).map((x) => (x.etat === 'portee' || x.etat === 'acquise' ? { ...x, image: EVOLUTIONS.image({ id: m.id, forme: x.cle, grade: m.grade }) } : x));
  }
  /** Ce que dit une forme qui ouvre un rang. '' quand il n'y a plus rien a apprendre. */
  function motRang(m, x) {
    if (!x.ouvre) return ''; if (x.ouvre === 'souverain') return motRoyal(m, x); const o = P.promotion({ equipe: [] }, m), nom = D.PERSOS[m.id].nom, rang = D.RANGS[x.ouvre], ordre = Object.values(D.RANGS), ecart = o ? ordre.indexOf(rang) - ordre.indexOf(o.nom) : -1; if (!o || o.sacre || ecart < 0) return ''; // un rang deja pris n'a plus rien a dire ; Buggy en a deux devant lui
    if (ecart) return `Elle permet à ${nom} de passer ${rang}, une fois ${o.nom}.`;
    return x.etat === 'portee' || x.etat === 'acquise' ? `${nom} peut passer ${rang}, depuis sa carte d'équipage${m.niveau < o.niveau ? `, dès le niveau ${o.niveau}` : ''}.` : `Elle permet à ${nom} de passer ${rang}.`;
  }
  /** Ce que dit une forme de Souverain, selon ou en est le heros. '' quand il n'y a plus rien a apprendre. */
  function motRoyal(m, x) {
    const nom = D.PERSOS[m.id].nom, acquise = x.etat === 'portee' || x.etat === 'acquise'; if (!acquise && !EVOLUTIONS.avantSacre(m)) return ''; if (EVOLUTIONS.sacre(m)) return `${nom} est Souverain.`;
    return acquise ? `${nom} peut devenir Souverain, depuis sa carte d'équipage${(m.grade || 0) + 1 < EVOLUTIONS.gradeDuSacre(m.id) ? ', une fois Légende' : ''}.` : `Elle ouvre à ${nom} le rang de Souverain et son pouvoir unique.`;
  }
  /** Le chemin qui reste avant son prochain rang, en une phrase. '' si rien ne lui manque de ce cote, ou s'il n'en a plus a prendre. */
  function cheminDuRang(m) { const l = lignes(m).filter((x) => x.ouvre && (x.etat === 'prochaine' || x.etat === 'future')), x = l.find((y) => motRang(m, y)); return x ? ` ${D.RANGS[x.ouvre]} dans ${pluriel(x.rang - (m.stade || 0), 'évolution')}.` : ''; }
  /** Pour le bouton de la carte : { pris, total, possible }. null si sa chaine est vide. */
  function compte(p, m) { const total = EVOLUTIONS.max(m.id); return total ? { pris: m.stade || 0, total, possible: Boolean((P.prochaineEvolution(p, m) || {}).possible) } : null; }
  /** Ce qui bloque la prochaine evolution, ou ce qu'elle coute. */
  const direPrix = (o) => (o.tropBas ? `Au niveau ${o.niveau}` : o.manque ? `Encore ${pluriel(o.manque, 'pièce')}` : `Faire évoluer : ${pluriel(o.prix, 'pièce')}`);

  /** @param {{ el: Function, vignette: Function, lire: () => object, evoluer: () => void, montrer: (cle: string) => void, calme: boolean, fermer: () => void }} outils */
  function ouvrir(id, { el, vignette, lire, evoluer, montrer, calme, fermer }) {
    const nom = D.PERSOS[id].nom, d = el('dialog', { classe: 'evoluer', 'aria-label': `Évolutions de ${nom}` }), dire = el('p', { classe: 'hors-champ', role: 'status' }); let vue = null, occupe = false;
    document.getElementById('cadre').append(d); d.addEventListener('close', () => { d.remove(); fermer(); }); d.addEventListener('cancel', (e) => { if (occupe) e.preventDefault(); });

    const mot = (x) => { const m = motRang(P.membre(lire(), id), x); return m ? el('p', { classe: `evoluer-royal ${x.ouvre}` }, m) : null; };
    const textes = (x) => el('div', { classe: 'evoluer-mots' }, x.ouvre ? el('p', { classe: `evoluer-rang ${x.ouvre}` }, AFFICHE.etoiles(el, etoilesDe(x.ouvre)), el('b', {}, D.RANGS[x.ouvre])) : null, el('h3', {}, x.nom), mot(x), x.attaque ? el('p', {}, el('b', {}, x.attaque.nom), ` ${x.attaque.texte}`) : null, x.bond ? el('p', { classe: 'evoluer-bond' }, x.bond) : null, x.particularite ? el('p', {}, x.particularite) : null, x.ensemble ? el('p', { classe: 'evoluer-ensemble' }, x.ensemble) : null);
    /** Une force qui monte : son signe, ce qu'elle vaudra, et de combien elle grimpe. */
    const gain = (g) => el('div', { classe: `gain-${g.cle}`, title: `${g.nom} : ${g.avant} avant, ${g.apres} après` }, el('dt', {}, g.nom), el('dd', {}, el('strong', {}, String(g.apres)), el('b', {}, `+${g.apres - g.avant}`)));
    const portrait = (x, classe) => el('div', { classe: `evoluer-corps ${classe}` }, vignette(x.image, 210, 200));

    /** A droite : la suivante, son prix, et le bouton. Ou la fin du chemin. */
    function suite(p, m, l) {
      const o = P.prochaineEvolution(p, m); if (!o) return el('section', { classe: 'evoluer-suite fin' }, el('div', { classe: 'evoluer-mots' }, el('h3', {}, 'Au bout du chemin'), el('p', {}, 'Toutes ses formes sont à toi. Porte celle que tu veux : sa force reste la même.')));
      const x = l[o.rang], fait = Math.min(1, (p.pieces || 0) / o.prix), agir = () => metamorphoser(x);
      return el('section', { classe: 'evoluer-suite' }, portrait(x, 'a-venir'), el('div', {}, textes(x), el('dl', { classe: 'evoluer-gains' }, ...gains(m).filter((g) => g.apres > g.avant).map(gain)),
        el('span', { classe: 'xp', role: 'img', 'aria-label': `${p.pieces || 0} pièces sur ${o.prix}` }, el('i', { style: `width:${Math.round(fait * 100)}%` })), el('button', { classe: 'dore', 'data-evoluer': o.cle, disabled: !o.possible, clic: agir }, direPrix(o))));
    }
    function tuile(x) {
      const acquise = x.etat === 'portee' || x.etat === 'acquise', b = el('button', { 'data-forme': x.cle, 'aria-pressed': String(x.etat === 'portee'), 'aria-label': `${x.nom}${x.ouvre ? `, ouvre le rang ${D.RANGS[x.ouvre]}` : ''}${acquise ? '' : `, à partir du niveau ${x.niveau}`}`, clic: () => { vue = x.cle; if (x.etat === 'acquise') montrer(x.cle); remplir(x.cle); } }, vignette(x.image, 84, 78), acquise ? null : el('small', { classe: 'evoluer-niveau', 'aria-hidden': 'true' }, `Niv. ${x.niveau}`), el('span', {}, x.nom));
      return el('li', { classe: `${x.etat}${vue === x.cle ? ' vue' : ''}${x.ouvre ? ` ouvre ${x.ouvre}` : ''}` }, b, x.ouvre ? el('i', { classe: 'ruban-rang', 'aria-hidden': 'true' }, D.RANGS[x.ouvre]) : null);
    }
    function remplir(garde) {
      const p = lire(), m = P.membre(p, id), l = lignes(m), portee = l.find((x) => x.etat === 'portee'), montree = l.find((x) => x.cle === vue) || portee, haut = d.querySelector('ol') ? d.querySelector('ol').scrollLeft : null;
      const loin = montree.etat === 'future' || montree.etat === 'prochaine';
      d.replaceChildren(el('header', {}, el('div', {}, el('h2', {}, `Évolutions de ${nom}`), el('p', {}, m.stade ? `${pluriel(m.stade, 'évolution')} sur ${EVOLUTIONS.max(id)} : ${forceDe(id, m.stade)}.${cheminDuRang(m)}` : 'Les doubles de la taverne donnent des pièces. Elles servent à faire évoluer qui tu veux.' + cheminDuRang(m))), el('span', { classe: 'gemmes' }, pluriel(p.pieces || 0, 'pièce')), el('button', { clic: () => d.close() }, 'Fermer')),
        el('div', { classe: 'evoluer-scene' }, el('section', { classe: 'evoluer-forme' }, portrait(montree, loin ? 'a-venir' : ''), textes(montree)), suite(p, m, l)), el('ol', { 'aria-label': 'Toutes ses formes' }, ...l.map(tuile)), dire);
      const liste = d.querySelector('ol'); liste.scrollLeft = haut || 0;
      const b = garde && liste.querySelector(`[data-forme="${garde}"]`); if (b) b.focus({ preventScroll: true });
    }
    /** Amene la forme portee au milieu de la bande. La fenetre doit etre ouverte : fermee, rien n'a de place. */
    function centrer() { const liste = d.querySelector('ol'), vise = liste.querySelector('.portee'); if (vise) liste.scrollLeft = vise.offsetLeft - liste.offsetLeft - (liste.clientWidth - vise.offsetWidth) / 2; }
    /** La lumiere monte, l'ancienne forme s'y perd, la nouvelle en sort. */
    function metamorphoser(x) {
      if (occupe) return; const avant = lignes(P.membre(lire(), id)).find((f) => f.etat === 'portee'); evoluer(); vue = null; dire.textContent = `${nom} évolue : ${x.nom}.`; if (calme) { remplir(x.cle); centrer(); return; }
      occupe = true; const scene = el('div', { classe: 'metamorphose' }, el('span', { classe: 'metamorphose-halo' }), portrait(avant, 'ancienne'), portrait(x, 'nouvelle'), el('h2', {}, x.nom)); d.append(scene);
      setTimeout(() => scene.classList.add('bascule'), BASCULE); setTimeout(() => { occupe = false; if (d.isConnected) { remplir(x.cle); centrer(); } }, DUREE + BASCULE);
    }
    remplir(); d.showModal(); centrer(); return d;
  }

  return { lignes, gains, motRoyal, motRang, cheminDuRang, compte, forceDe, direPrix, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof AFFICHE !== 'undefined' ? AFFICHE : require('./affiche.js'));
if (typeof module !== 'undefined') module.exports = EVOLUER;
