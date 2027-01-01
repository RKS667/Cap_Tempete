// Les boutiques des neuf grandes villes. Table et atelier vendent des bonus, une attaque et de quoi regaler tout le bord, pour douze ou vingt-quatre heures (emplettes.js) ; parure vend un passif d'un jour, une aura (auras_villes.js) et un sillage pour le navire (navire.js). Tout se paie en berrys. Fonctions pures.
// L'etalage roule (js/roulement.js) : a chaque tour, deux bonus sur trois, une tournee, une lecon et un passif sur deux, plus un arrivage d'une autre ile deja ouverte, un quart plus cher. L'aura et le sillage de la ville, eux, restent. « lanterne/passage » : les caisses du marchand de la grand-place, quand il est la (js/iles/vie.js) ; quatre articles d'ailleurs, sans supplement.
// Une boutique a une adresse : « lanterne/table ». p.auras : les auras achetees ; tout l'equipage peut les porter.
var BOUTIQUES = (function (D, P, N, DONS, EMPLETTES, EXPLOITS, ROULEMENT) {
  'use strict';

  const GENRES = ['table', 'atelier', 'parure'], PASSAGE = 'passage', MENEURS = 4, SUPPLEMENT = 1.25; // SUPPLEMENT : le prix d'un article venu d'une autre ile
  /** Ce que coute un article qui dure, en combats a gagner : { heures: combats }. Une tournee coute moins : celles qui rapportent des berrys doivent pouvoir se rembourser, en vingt a trente combats pour douze heures. */
  const COMBATS = { bonus: { 12: 10, 24: 17 }, equipage: { 12: 6, 24: 10 }, passif: { 24: 25 }, lecon: { 24: 25 } };
  /** Une parure, qui reste pour toujours, a un prix fixe : tant de fois la prime de l'ile. */
  const PARURE = { aura: 8, sillage: 4 };
  const primeDe = (ville) => D.ILES.find((i) => i.id === ville).prime, pasDe = (n) => (n < 500 ? 5 : n < 5000 ? 10 : 100), arrondir = (n) => Math.max(5, Math.round(n / pasDe(n)) * pasDe(n));
  /** Ce que rapporte un combat au niveau du joueur, celui de ses quatre plus forts, meme restes a bord : on ne paie pas moins cher en venant avec des debutants. */
  const paieDe = (p) => { const l = p.equipage.map((m) => m.niveau).sort((a, b) => b - a).slice(0, MENEURS); return P.paieAu(l.reduce((s, n) => s + n, 0) / l.length); };
  const lire = (adresse) => { const [ville, genre] = String(adresse).split('/'); if (![...GENRES, PASSAGE].includes(genre) || !D.ILES.some((i) => i.id === ville)) throw new Error('Boutique inconnue : ' + adresse); return { ville, genre }; };
  const auraDe = (ville) => Object.keys(EXPLOITS.COULEURS).find((c) => EXPLOITS.COULEURS[c].ville === ville), sillageDe = (ville) => Object.keys(N.LIVREES.sillage).find((s) => N.LIVREES.sillage[s].ville === ville);

  /** Un article qui dure : offres, [{ heures, prix }]. venu : l'ile d'ou il arrive, ou null s'il est d'ici. */
  function emplette(p, cle, venu = null, fois = 1) {
    const { nom, texte, icone, genre } = EMPLETTES.lire(cle), offres = Object.entries(COMBATS[genre]).map(([h, combats]) => ({ heures: Number(h), prix: arrondir(paieDe(p) * combats * fois) }));
    return { sorte: genre, cle, nom, texte, icone, effet: DONS.lire(EMPLETTES.don(cle)).texte, offres, prix: offres[0].prix, eue: false, venu };
  }
  function parures(p, ville) {
    const a = auraDe(ville), s = sillageDe(ville), aura = EXPLOITS.COULEURS[a], sillage = N.LIVREES.sillage[s];
    return [{ sorte: 'aura', cle: a, nom: `Aura « ${aura.nom} »`, texte: aura.texte, effet: 'Pour toujours, et même au Classé. Rien que pour le style.', icone: 'aura', teinte: aura.teinte, prix: arrondir(primeDe(ville) * PARURE.aura), eue: aurasDe(p).includes(a) },
      { sorte: 'sillage', cle: s, nom: `Sillage « ${sillage.nom} »`, texte: sillage.texte, effet: 'Pour toujours. La trace de ton navire, en rendu HD.', icone: 'sillage', tons: sillage.tons, prix: arrondir(primeDe(ville) * PARURE.sillage), eue: N.acquis(p, 'sillage', s) }];
  }
  const reserve = (ville, rayon, sorte) => EMPLETTES.CLES.filter((c) => { const l = EMPLETTES.LISTE[c]; return l.ville === ville && (!rayon || l.rayon === rayon) && l.genre === sorte; });
  /** Ceux de cette sorte qui sont en vente a ce tour. */
  const sortis = (p, ville, rayon, sorte) => { const l = reserve(ville, rayon, sorte); return l.length ? ROULEMENT.sortis(p, ville, sorte).sort((a, b) => a - b).map((i) => l[i]) : []; };
  /** Les autres grandes villes ou il peut deja aller : c'est de la que viennent les arrivages. */
  const ailleurs = (p, ville) => ROULEMENT.VILLES.filter((v) => v !== ville && (p.ouvertes || []).includes(v));
  /** Tout ce que les autres villes vendent de ces sortes, une ville apres l'autre, pour que deux arrivages de suite ne viennent pas du meme port. */
  function horizon(p, ville, rayon, sortes) { const par = ailleurs(p, ville).map((v) => sortes.flatMap((s) => reserve(v, rayon, s))); return Array.from({ length: Math.max(0, ...par.map((l) => l.length)) }, (_, i) => par.map((l) => l[i]).filter(Boolean)).flat(); }
  const SORTES = { table: ['bonus', 'equipage'], atelier: ['bonus', 'lecon'], parure: ['passif'] }, villeDe = (cle) => EMPLETTES.LISTE[cle].ville, auRang = (l, n) => l[((n % l.length) + l.length) % l.length];
  /** L'arrivage de ce tour, ou rien tant qu'aucune autre grande ville n'est ouverte. */
  const arrivage = (p, ville, genre) => { const l = horizon(p, ville, genre, SORTES[genre]); return l.length ? [auRang(l, ROULEMENT.tourDe(p, ville))].map((c) => emplette(p, c, villeDe(c), SUPPLEMENT)) : []; };
  /** Les caisses du marchand de passage : un article de chaque sorte, venu d'ailleurs, ou sorti de la reserve d'ici quand on ne connait pas d'autre ville. Il ne vient qu'un tour sur cinq : c'est ce passage-la qui compte. */
  function caisses(p, ville) {
    const passage = Math.floor(ROULEMENT.tourDe(p, ville) / ROULEMENT.LOTS.place[0]);
    return EMPLETTES.SORTES.map((sorte, k) => { const loin = horizon(p, ville, null, [sorte]), dehors = loin.length ? [] : GENRES.flatMap((g) => sortis(p, ville, g, sorte)), l = loin.length ? loin : reserve(ville, null, sorte).filter((c) => !dehors.includes(c)), c = auRang(l, passage + k); return emplette(p, c, loin.length ? villeDe(c) : null); });
  }
  /** Ce qu'on y vend en ce moment, trois ou quatre articles : { sorte: 'bonus' | 'passif' | 'lecon' | 'equipage' | 'aura' | 'sillage', cle, nom, texte, effet, icone, prix, eue, offres, venu }. eue : une parure deja a lui. */
  function rayon(p, adresse) {
    const { ville, genre } = lire(adresse); if (genre === PASSAGE) return caisses(p, ville);
    return [...SORTES[genre].flatMap((s) => sortis(p, ville, genre, s)).map((c) => emplette(p, c)), ...(genre === 'parure' ? parures(p, ville) : []), ...arrivage(p, ville, genre)];
  }
  const aurasDe = (p) => (Array.isArray(p.auras) ? p.auras : []);
  const article = (p, adresse, cle) => { const a = rayon(p, adresse).find((x) => x.cle === cle); if (!a) throw new Error(`Rien de tel dans ${adresse} : ${cle}`); return a; };
  const offreDe = (a, heures) => (a.offres || []).find((o) => o.heures === heures) || null, peut = (p, a, heures) => a.eue || p.ecus >= (a.offres ? (offreDe(a, heures) || { prix: Infinity }).prix : a.prix);
  /** A qui l'on peut le donner : un passif, seulement a qui n'en a pas. */
  const pourQui = (p, a) => (EMPLETTES.GENRES.includes(a.sorte) ? p.equipage.filter((m) => a.sorte !== 'passif' || !DONS.passifDe(m)) : []);
  /** Vrai si le reprendre maintenant ne ferait rien gagner : il a deja le meme, presque aussi longtemps. */
  const inutile = (la, cle, heures, ms = Date.now()) => Boolean(la) && la.cle === cle && la.fin - ms > (heures - 1) * EMPLETTES.HEURE;

  /** Quelqu'un prend cet article pour tant d'heures, tout de suite. La meme partie s'il manque des berrys, ou s'il n'y a pas droit. */
  function servir(p, adresse, cle, id, heures) {
    const a = article(p, adresse, cle), o = offreDe(a, heures); if (!o || !peut(p, a, heures) || !pourQui(p, a).some((m) => m.id === id)) return p;
    return { ...p, ecus: p.ecus - o.prix, equipage: p.equipage.map((m) => (m.id === id ? EMPLETTES.donner(m, cle, heures) : m)) };
  }
  /** Tout le bord en profite, pour tant d'heures. */
  function regaler(p, adresse, cle, heures) { const a = article(p, adresse, cle), o = offreDe(a, heures); return a.sorte === 'equipage' && o && peut(p, a, heures) ? EMPLETTES.feter({ ...p, ecus: p.ecus - o.prix }, cle, heures) : p; }
  /** Achete une parure, pour toujours. Le sillage est mis tout de suite. */
  function acheter(p, adresse, cle) {
    const a = article(p, adresse, cle); if (a.offres || a.eue || !peut(p, a)) return p; const q = { ...p, ecus: p.ecus - a.prix };
    return a.sorte === 'aura' ? { ...q, auras: [...aurasDe(p), cle] } : N.peindre({ ...q, livree: { ...N.livree(q), prises: [...((q.livree || {}).prises || []), cle] } }, 'sillage', cle);
  }
  /** Porte l'aura, ou l'enleve s'il l'a deja. */
  const parer = (p, cle, id) => EXPLOITS.porter(p, id, { couleur: EXPLOITS.tenue(p, id).couleur === cle ? null : cle });

  /** Quand l'etalage change : « 2 h 10 ». Vide si c'est deja fait, et qu'il suffit de revenir en ville. */
  const change = (p, adresse, ms = Date.now()) => { const { ville } = lire(adresse); return ROULEMENT.tour(ville, ms) === ROULEMENT.tourDe(p, ville, ms) ? ROULEMENT.dire(ROULEMENT.reste(ville, ms)) : ''; };

  return { GENRES, PASSAGE, SUPPLEMENT, COMBATS, change, paieDe, lire, rayon, article, offreDe, peut, pourQui, inutile, servir, regaler, acheter, parer, aurasDe, auraDe, sillageDe };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof ROULEMENT !== 'undefined' ? ROULEMENT : require('./roulement.js'));
if (typeof module !== 'undefined') module.exports = BOUTIQUES;
