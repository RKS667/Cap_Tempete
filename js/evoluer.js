// La fenetre des evolutions : ou en est quelqu'un, ce qu'il deviendra ensuite et ce que cela lui apporte, puis toutes ses formes. Les regles sont dans partie.js et evolutions.js.
var EVOLUER = (function (D, P, DONS, EVOLUTIONS) {
  'use strict';

  const DUREE = 1500, BASCULE = 820; // la metamorphose, en ms ; BASCULE : quand la nouvelle forme apparait dans la lumiere
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`, pct = (v) => `+${Math.round((v - 1) * 100)}\u00a0%`;

  /** Ce que donne une forme, en clair : son attaque, puis sa particularite. */
  function apports(id, f) {
    const t = f.attaque && D.TECHNIQUES[f.attaque], don = f.effet && DONS.lire(`${id}@${f.cle}`); return { attaque: t ? { nom: t.nom, texte: t.texte } : null, particularite: don ? don.texte : '' };
  }
  /** Ce que valent toutes ses evolutions reunies, en une phrase. */
  function forceDe(id, stade) { const f = EVOLUTIONS.force(id, stade, D.PERSOS[id].rarete); return f ? `${pct(f.atk)} de PV et d'attaque, ${pct(f.def)} de défense` : ''; }
  /** Toutes ses formes : [{ cle, nom, image, etat, attaque, particularite }]. etat : portee, acquise, prochaine, future. */
  function lignes(m) {
    const stade = m.stade || 0, etat = (f) => (EVOLUTIONS.atteinte(m, f.cle) ? (f.cle === (m.forme || EVOLUTIONS.de(m.id)[0].cle) ? 'portee' : 'acquise') : f.rang === stade + 1 ? 'prochaine' : 'future');
    return EVOLUTIONS.de(m.id).map((f) => ({ cle: f.cle, nom: f.nom, rang: f.rang, image: f.image, etat: etat(f), ...apports(m.id, f) }));
  }
  /** Pour le bouton de la carte : { pris, total, possible }. null si sa chaine est vide. */
  function compte(p, m) { const total = EVOLUTIONS.max(m.id); return total ? { pris: m.stade || 0, total, possible: Boolean((P.prochaineEvolution(p, m) || {}).possible) } : null; }
  /** Ce qui bloque la prochaine evolution, ou ce qu'elle coute. */
  const direPrix = (o) => (o.tropBas ? `Au niveau ${o.niveau}` : o.manque ? `Encore ${pluriel(o.manque, 'pièce')}` : `Faire évoluer : ${pluriel(o.prix, 'pièce')}`);

  /** @param {{ el: Function, vignette: Function, lire: () => object, evoluer: () => void, montrer: (cle: string) => void, calme: boolean, fermer: () => void }} outils */
  function ouvrir(id, { el, vignette, lire, evoluer, montrer, calme, fermer }) {
    const nom = D.PERSOS[id].nom, d = el('dialog', { classe: 'evoluer', 'aria-label': `Évolutions de ${nom}` }), dire = el('p', { classe: 'hors-champ', role: 'status' }); let vue = null, occupe = false;
    document.getElementById('cadre').append(d); d.addEventListener('close', () => { d.remove(); fermer(); }); d.addEventListener('cancel', (e) => { if (occupe) e.preventDefault(); });

    const textes = (x) => el('div', { classe: 'evoluer-mots' }, el('h3', {}, x.nom), x.attaque ? el('p', {}, el('b', {}, x.attaque.nom), ` ${x.attaque.texte}`) : null, x.particularite ? el('p', {}, x.particularite) : null);
    const portrait = (x, classe) => el('div', { classe: `evoluer-corps ${classe}` }, vignette(x.image, 210, 200));

    /** A droite : la suivante, son prix, et le bouton. Ou la fin du chemin. */
    function suite(p, m, l) {
      const o = P.prochaineEvolution(p, m); if (!o) return el('section', { classe: 'evoluer-suite fin' }, el('div', { classe: 'evoluer-mots' }, el('h3', {}, 'Au bout du chemin'), el('p', {}, 'Toutes ses formes sont à toi. Porte celle que tu veux.')));
      const x = l[o.rang], fait = Math.min(1, (p.pieces || 0) / o.prix), agir = () => metamorphoser(x);
      return el('section', { classe: 'evoluer-suite' }, portrait(x, 'a-venir'), el('div', {}, textes(x), el('p', { classe: 'evoluer-force' }, `${forceDe(id, o.rang)} en tout.`),
        el('span', { classe: 'xp', role: 'img', 'aria-label': `${p.pieces || 0} pièces sur ${o.prix}` }, el('i', { style: `width:${Math.round(fait * 100)}%` })), el('button', { classe: 'dore', 'data-evoluer': o.cle, disabled: !o.possible, clic: agir }, direPrix(o))));
    }
    function tuile(x) {
      const acquise = x.etat === 'portee' || x.etat === 'acquise', b = el('button', { 'data-forme': x.cle, 'aria-pressed': String(x.etat === 'portee'), 'aria-label': `${x.nom}${acquise ? '' : ', pas encore atteinte'}`, clic: () => { vue = x.cle; if (x.etat === 'acquise') montrer(x.cle); remplir(x.cle); } }, vignette(x.image, 84, 78), el('span', {}, x.nom));
      return el('li', { classe: `${x.etat}${vue === x.cle ? ' vue' : ''}` }, b);
    }
    function remplir(garde) {
      const p = lire(), m = P.membre(p, id), l = lignes(m), portee = l.find((x) => x.etat === 'portee'), montree = l.find((x) => x.cle === vue) || portee, haut = d.querySelector('ol') ? d.querySelector('ol').scrollLeft : null;
      const loin = montree.etat === 'future' || montree.etat === 'prochaine';
      d.replaceChildren(el('header', {}, el('div', {}, el('h2', {}, `Évolutions de ${nom}`), el('p', {}, m.stade ? `${pluriel(m.stade, 'évolution')} sur ${EVOLUTIONS.max(id)} : ${forceDe(id, m.stade)}.` : 'Les doubles de la taverne donnent des pièces. Elles servent à faire évoluer qui tu veux.')), el('span', { classe: 'gemmes' }, pluriel(p.pieces || 0, 'pièce')), el('button', { clic: () => d.close() }, 'Fermer')),
        el('div', { classe: 'evoluer-scene' }, el('section', { classe: 'evoluer-forme' }, portrait(montree, loin ? 'a-venir' : ''), textes(montree)), suite(p, m, l)), el('ol', { 'aria-label': 'Toutes ses formes' }, ...l.map(tuile)), dire);
      const liste = d.querySelector('ol'), vise = liste.querySelector(`[data-forme="${montree.cle}"]`); if (haut === null) liste.scrollLeft = vise.offsetLeft - liste.clientWidth / 2; else liste.scrollLeft = haut;
      const b = garde && liste.querySelector(`[data-forme="${garde}"]`); if (b) b.focus({ preventScroll: true });
    }
    /** La lumiere monte, l'ancienne forme s'y perd, la nouvelle en sort. */
    function metamorphoser(x) {
      if (occupe) return; const avant = lignes(P.membre(lire(), id)).find((f) => f.etat === 'portee'); evoluer(); vue = null; dire.textContent = `${nom} évolue : ${x.nom}.`; if (calme) { remplir(x.cle); return; }
      occupe = true; const scene = el('div', { classe: 'metamorphose' }, el('span', { classe: 'metamorphose-halo' }), portrait(avant, 'ancienne'), portrait(x, 'nouvelle'), el('h2', {}, x.nom)); d.append(scene);
      setTimeout(() => scene.classList.add('bascule'), BASCULE); setTimeout(() => { occupe = false; if (d.isConnected) remplir(x.cle); }, DUREE + BASCULE);
    }
    remplir(); d.showModal(); return d;
  }

  return { lignes, compte, forceDe, direPrix, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = EVOLUER;
