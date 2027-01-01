// La carte d'une ville, que l'on deplie en marchant : ses rues, ses toits, ses boutiques numerotees, ses monuments, ses sorties, ou l'on est et ou mene l'objectif. Globale CARTE_VILLE.
// Elle se dessine d'apres le vrai plan : une maison ouverte de plus dans js/iles/cites/ y prend son numero toute seule.
var CARTE_VILLE = (function (CONTREES, PLANS, ESCALE, RECIT, SILHOUETTES, STYLES, VIE) {
  'use strict';

  const COTE = 10, GRAND = 12; // points de toile par case ; et, en cases, a partir de quelle surface un decor est un monument
  const TOITS = ['#8a4a34', '#b4684a', '#d08a64'], VERDURE = /arbre|palmier|oranger|cerisier|sapin|bambou|massif|parterre|corail|bosquet/, REGARDER = /^(Regarder|Lever les yeux vers) /;
  const LETTRES_PENTE = ['/', '<', '>'], LETTRES_EAU = ['~'];
  const nomDe = (invite) => { const mot = invite.replace(REGARDER, ''); return mot[0].toUpperCase() + mot.slice(1); };
  const zoneDe = (p) => p.escale && (CONTREES.lire(p.escale.ile) || { zones: {} }).zones[p.escale.zone];

  /** A-t-on une carte d'ici ? Seulement dans les grandes villes (carte: true, js/iles/cadastre.js). */
  const ouverte = (p) => Boolean((zoneDe(p) || {}).carte);
  /** Ce que la carte nomme : { nom, boutiques, monuments, sorties, moi, but, vie }. vie : ce qui s'y passe en ce moment (VIE.enCe). boutiques et monuments : { cle, nom, x, y }, au milieu de ce qu'ils nomment ; but : { texte } et ou il est, { x, y } s'il est en ville, { par } la porte ou la sortie qui y mene ; null sans objectif. */
  function lire(p) {
    const c = CONTREES.lire(p.escale.ile), zone = zoneDe(p), { objets } = ESCALE.ici(p), monument = (o) => (o.l || 1) * (o.p || 1) >= GRAND && REGARDER.test(o.invite || '');
    const boutiques = objets.filter((o) => o.genre === 'porte' && o.vers && (c.zones[o.vers.zone] || {}).interieur && ESCALE.visible(p, o)).map((o) => ({ cle: o.cle, nom: c.zones[o.vers.zone].nom, x: o.x + 0.5, y: o.y })).sort((a, b) => a.y - b.y || a.x - b.x);
    const monuments = (zone.choses || []).filter(monument).map((o) => ({ nom: nomDe(o.invite), x: o.x + o.l / 2, y: o.y + o.p / 2 })), but = ESCALE.guide(p), q = RECIT.suivie(c, p, p.escale.ile);
    return { nom: zone.nom, boutiques, monuments, sorties: ESCALE.annonces(p), moi: p.escale.pos, but: q ? { texte: q.texte, ...(!but ? {} : but.vers ? { par: but.chemin || but.cle } : { x: but.x + 0.5, y: but.y + 0.5 }) } : null, vie: VIE.enCe(p) };
  }

  // --- le dessin -----------------------------------------------------------------------------------------
  /** La couleur, eclaircie (k > 1) ou assombrie. */
  const teinter = (hexa, k) => { const n = parseInt(hexa.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.min(255, Math.round(v * k))).join(',')})`; };
  function sol(c, { plan, relief, l, h }, couleurs) {
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
      const signe = plan[y][x], haut = +relief[y][x] || 0, X = x * COTE, Y = y * COTE, eau = LETTRES_EAU.includes(signe), base = eau ? '#5aa4b4' : couleurs[SILHOUETTES.solDe([signe])];
      c.fillStyle = teinter(base, (eau ? 1 : 0.84 + haut * 0.035) + ((x * 7 + y * 13) % 5 - 2) * 0.006); c.fillRect(X, Y, COTE, COTE);
      if (LETTRES_PENTE.includes(signe)) { c.fillStyle = 'rgba(61,36,20,.2)'; for (let k = 2; k < COTE; k += 4) { if (signe === '/') c.fillRect(X, Y + k, COTE, 1.5); else c.fillRect(X + k, Y, 1.5, COTE); } continue; }
      const dessous = y + 1 < h && !LETTRES_PENTE.includes(plan[y + 1][x]) ? +relief[y + 1][x] || 0 : haut; if (dessous < haut) { c.fillStyle = 'rgba(61,36,20,.42)'; c.fillRect(X, Y + COTE - 3, COTE, 3); } // le bord d'une terrasse
    }
  }
  function verdure(c, meubles) { meubles.filter((m) => VERDURE.test(m.meuble)).forEach((m) => { const x = (m.x + (m.l || 1) / 2) * COTE, y = (m.y + 0.5) * COTE; c.fillStyle = '#4c7c3c'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = '#7cac54'; c.beginPath(); c.arc(x - 1.4, y - 1.4, 2.8, 0, 7); c.fill(); }); }
  /** Un toit vu de haut : deux pans, un faitage, une ombre. */
  function toit(c, b, tons) {
    const x = b.x * COTE + 1, y = b.y * COTE - 2, l = b.l * COTE - 2, h = (b.p || 2) * COTE; c.fillStyle = 'rgba(40,20,12,.3)'; c.fillRect(x + 3, y + 4, l, h);
    c.fillStyle = '#3d2414'; c.fillRect(x - 1, y - 1, l + 2, h + 2); c.fillStyle = tons[2]; c.fillRect(x, y, l, h / 2); c.fillStyle = tons[1]; c.fillRect(x, y + h / 2, l, h / 2); c.fillStyle = tons[0]; c.fillRect(x, y + h / 2 - 1, l, 2);
  }
  function monument(c, o) {
    const x = o.x * COTE, y = o.y * COTE, l = o.l * COTE, h = o.p * COTE; c.fillStyle = 'rgba(40,20,12,.32)'; c.fillRect(x + 4, y + 5, l, h);
    [['#3d2414', 0], ['#e8b84c', 2], ['#fbe6a8', 5], ['#e0c07c', 9]].forEach(([ton, d]) => { c.fillStyle = ton; c.fillRect(x + d, y + d, l - 2 * d, h - 2 * d); });
  }
  function dessiner(c, zone) {
    const lu = PLANS.lire(zone), tonsDe = (b) => { const { toits } = (STYLES || {})[b.sorte] || {}; return toits ? toits[(b.teinte || 0) % toits.length] : TOITS; };
    sol(c, lu, SILHOUETTES.couleursDe(zone)); verdure(c, zone.meubles || []); (zone.choses || []).filter((o) => (o.l || 1) * (o.p || 1) >= GRAND && REGARDER.test(o.invite || '')).forEach((o) => monument(c, o));
    [...(zone.batiments || [])].sort((a, b) => a.y - b.y).forEach((b) => toit(c, b, tonsDe(b)));
  }

  // --- la fenetre ---------------------------------------------------------------------------------------
  const place = ({ x, y }, { l, h }) => `left:${(x / l * 100).toFixed(2)}%;top:${(y / h * 100).toFixed(2)}%`;
  /** Ouvre la carte par-dessus la marche. fermer : appele une fois, quand on la replie. */
  function ouvrir(el, p, fermer = () => {}) {
    const zone = zoneDe(p), v = lire(p), taille = { l: zone.plan[0].length, h: zone.plan.length }, toile = el('canvas', { width: taille.l * COTE, height: taille.h * COTE, 'aria-hidden': 'true' }); dessiner(toile.getContext('2d'), zone);
    const d = el('dialog', { classe: 'aide journal carte-ville', 'aria-label': `Carte : ${v.nom}` }), clore = () => { d.close(); d.remove(); fermer(); }, pose = (classe, o, ...dedans) => el('span', { classe, style: place(o, taille) }, ...dedans);
    const par = v.but ? v.but.par : null, etoile = (o) => (par && o.cle === par ? el('i', { classe: 'cv-etoile' }) : null);
    const sortie = (o) => { const q = pose(`cv-sortie${o.ferme ? ' fermee' : ''}`, { x: o.sens === 'ouest' ? 0 : o.sens === 'est' ? taille.l : o.x + 0.5, y: o.sens === 'sud' ? taille.h : o.y + 0.5 }, o.nom, etoile(o)); q.dataset.sens = o.sens; return q; };
    const plan = el('div', { classe: 'cv-plan' }, toile, ...v.monuments.map((o) => pose('cv-monument', o, o.nom)), ...(v.vie ? v.vie.lieux : []).map((o) => pose('cv-vie', o, o.nom)), ...v.sorties.map(sortie), ...v.boutiques.map((o, i) => pose('cv-numero', o, String(i + 1), etoile(o))), v.but && v.but.x !== undefined ? pose('cv-but', v.but) : null, pose('cv-moi', { x: v.moi.x + 0.5, y: v.moi.y + 0.5 }, el('b', {}, 'Toi')));
    const legende = el('div', { classe: 'cv-legende' }, el('h3', {}, 'Où entrer'), el('ol', {}, ...v.boutiques.map((o) => el('li', {}, o.nom))), el('h3', {}, 'Sorties'), el('ul', {}, ...v.sorties.map((o) => el('li', { classe: o.ferme ? 'fermee' : false }, el('b', {}, o.nom), el('small', {}, o.ferme ? 'Route fermée' : o.mot)))), v.but ? el('p', { classe: 'cv-objectif' }, el('b', {}, 'Objectif'), v.but.texte) : null, v.vie ? el('p', { classe: 'cv-roule' }, v.vie.change ? `La ville change dans ${v.vie.change}.` : 'Du nouveau dès que tu reviendras en ville.', v.vie.secrets ? el('span', {}, `Secrets trouvés : ${v.vie.secrets.trouves} sur ${v.vie.secrets.total}`) : null) : null);
    d.append(el('header', {}, el('h2', {}, v.nom), el('span', {}), el('button', { classe: 'principal', clic: clore }, 'Fermer')), el('div', { classe: 'cv-corps' }, plan, legende));
    d.addEventListener('cancel', (e) => { e.preventDefault(); clore(); }); d.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'c') { e.stopPropagation(); clore(); } });
    document.getElementById('cadre').append(d); d.showModal(); d.querySelector('button').focus(); return d;
  }
  return { ouverte, lire, ouvrir, nomDe, COTE };
})(typeof CONTREES !== 'undefined' ? CONTREES : require('./contrees.js'), typeof PLANS !== 'undefined' ? PLANS : require('./plans.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof RECIT !== 'undefined' ? RECIT : require('./recit.js'), typeof SILHOUETTES !== 'undefined' ? SILHOUETTES : require('./silhouettes.js'), typeof STYLES_LOGIS !== 'undefined' ? STYLES_LOGIS : null, typeof VIE !== 'undefined' ? VIE : require('./iles/vie.js'));
if (typeof module !== 'undefined') module.exports = CARTE_VILLE;
