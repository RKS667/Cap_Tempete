// Les boutiques des neuf grandes villes. Table et atelier vendent des bonus, une attaque et de quoi regaler tout le bord, pour douze ou vingt-quatre heures (emplettes.js) ; parure vend un passif d'un jour, une aura (auras_villes.js) et un sillage pour le navire (navire.js). Tout se paie en berrys. Fonctions pures.
// Une boutique a une adresse : « lanterne/table ». p.auras : les auras achetees ; tout l'equipage peut les porter.
var BOUTIQUES = (function (D, P, N, DONS, EMPLETTES, EXPLOITS) {
  'use strict';

  const GENRES = ['table', 'atelier', 'parure'], SUIVRE = 0.5; // SUIVRE : la part de la prime la plus haute deja gagnee sous laquelle un prix ne descend pas, voir base
  /** Les prix, en parts de cette base : { heures: part }, ou une fois pour toutes. Une revanche paie 0,4 de la prime : un bonus d'une demi-journee en coute donc entre deux et quatre. */
  const PART = { bonus: { 12: 1.4, 24: 2.4 }, equipage: { 12: 2, 24: 3.4 }, passif: { 24: 3.2 }, lecon: { 24: 3.2 }, aura: 8, sillage: 4 };
  const primeDe = (ville) => D.ILES.find((i) => i.id === ville).prime, arrondir = (n) => Math.max(5, Math.round(n / 5) * 5);
  /** La prime de l'ile, ou la moitie de la plus haute deja gagnee : un grand pirate ne se fournit pas pour trois sous dans la premiere ville venue. */
  const base = (p, ville) => Math.max(primeDe(ville), SUIVRE * Math.max(0, ...D.ILES.filter((i) => (p.gagnees || []).includes(i.id)).map((i) => i.prime || 0)));
  const lire = (adresse) => { const [ville, genre] = String(adresse).split('/'); if (!GENRES.includes(genre) || !D.ILES.some((i) => i.id === ville)) throw new Error('Boutique inconnue : ' + adresse); return { ville, genre }; };
  const auraDe = (ville) => Object.keys(EXPLOITS.COULEURS).find((c) => EXPLOITS.COULEURS[c].ville === ville), sillageDe = (ville) => Object.keys(N.LIVREES.sillage).find((s) => N.LIVREES.sillage[s].ville === ville);

  /** Un article qui dure : offres, [{ heures, prix }]. */
  function emplette(p, ville, cle) {
    const { nom, texte, icone, genre } = EMPLETTES.lire(cle), offres = Object.entries(PART[genre]).map(([h, part]) => ({ heures: Number(h), prix: arrondir(base(p, ville) * part) }));
    return { sorte: genre, cle, nom, texte, icone, effet: DONS.lire(EMPLETTES.don(cle)).texte, offres, prix: offres[0].prix, eue: false };
  }
  function parures(p, ville) {
    const a = auraDe(ville), s = sillageDe(ville), aura = EXPLOITS.COULEURS[a], sillage = N.LIVREES.sillage[s];
    return [{ sorte: 'aura', cle: a, nom: `Aura « ${aura.nom} »`, texte: aura.texte, effet: 'Pour toujours, et même au Classé. Rien que pour le style.', icone: 'aura', teinte: aura.teinte, prix: arrondir(primeDe(ville) * PART.aura), eue: aurasDe(p).includes(a) },
      { sorte: 'sillage', cle: s, nom: `Sillage « ${sillage.nom} »`, texte: sillage.texte, effet: 'Pour toujours. La trace de ton navire, en rendu HD.', icone: 'sillage', tons: sillage.tons, prix: arrondir(primeDe(ville) * PART.sillage), eue: N.acquis(p, 'sillage', s) }];
  }
  /** Ce qu'on y vend, trois articles : { sorte: 'bonus' | 'passif' | 'lecon' | 'equipage' | 'aura' | 'sillage', cle, nom, texte, effet, icone, prix, eue, offres }. eue : une parure deja a lui. */
  function rayon(p, adresse) {
    const { ville, genre } = lire(adresse), l = EMPLETTES.CLES.filter((c) => EMPLETTES.LISTE[c].ville === ville && EMPLETTES.LISTE[c].rayon === genre).map((c) => emplette(p, ville, c));
    return genre === 'parure' ? [...l, ...parures(p, ville)] : l;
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

  return { GENRES, base, lire, rayon, article, offreDe, peut, pourQui, inutile, servir, regaler, acheter, parer, aurasDe, auraDe, sillageDe };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'));
if (typeof module !== 'undefined') module.exports = BOUTIQUES;
