// Les places de sauvegarde : plusieurs parties cote a cote. La premiere est a l'adresse de la partie unique d'avant : elle n'a pas bouge.
var PLACES = (function (D, P, N, E, EVOLUTIONS) {
  'use strict';

  const NOMBRE = 4, CLE = 'localgameop.places.v1', adresse = (n) => (n === 1 ? P.CLE : `${P.CLE}.${n}`), rangs = Array.from({ length: NOMBRE }, (_, k) => k + 1);
  let carnet = { active: 1, dates: {} }; // garde dans la page : deux onglets ouverts ne se marchent pas dessus

  function lireCarnet() {
    try { const c = JSON.parse(localStorage.getItem(CLE)); return c && rangs.includes(c.active) ? { active: c.active, dates: c.dates && typeof c.dates === 'object' ? c.dates : {} } : { active: 1, dates: {} }; } catch (err) { console.warn('Places illisibles', err); return { active: 1, dates: {} }; }
  }
  function ranger(suite) { carnet = suite; try { localStorage.setItem(CLE, JSON.stringify(carnet)); } catch (err) { console.warn('Places non enregistrees', err); } }
  const texteDe = (n) => { try { return localStorage.getItem(adresse(n)); } catch (err) { console.warn('Sauvegardes inaccessibles', err); return null; } };

  /** Au lancement : on reprend la place jouee en dernier. */
  function ouvrir() { carnet = lireCarnet(); P.situer(adresse(carnet.active)); }
  const active = () => carnet.active;
  /** La partie en cours est maintenant celle de la place n. */
  function choisir(n) { ranger({ active: n, dates: { ...carnet.dates, [n]: Date.now() } }); P.situer(adresse(n)); }
  /** { n, etat: 'libre' | 'prise' | 'illisible', partie, date }. Une partie illisible, venue d'une autre version du jeu, garde sa place. */
  function lire(n) { const texte = texteDe(n), partie = texte ? P.lire(texte) : null; return { n, etat: !texte ? 'libre' : partie ? 'prise' : 'illisible', partie, date: carnet.dates[n] || null }; }
  const toutes = () => rangs.map(lire);
  const estLibre = (n) => !texteDe(n);
  /** La premiere place libre, ou null. */
  const libre = () => rangs.find(estLibre) || null;
  /** Ecrit une partie, telle quelle, dans une place libre. */
  function deposer(n, texte) {
    if (!estLibre(n)) return false; try { localStorage.setItem(adresse(n), texte); } catch (err) { console.warn('Partie non enregistree', err); return false; } ranger({ ...carnet, dates: { ...carnet.dates, [n]: Date.now() } }); return true;
  }
  /** Remplace la partie de cette place par une autre, venue de l'autre appareil du joueur : voir jumelage.js. */
  function remplacer(n, texte) { try { localStorage.setItem(adresse(n), texte); } catch (err) { console.warn('Partie non remplacee', err); return false; } ranger({ ...carnet, dates: { ...carnet.dates, [n]: Date.now() } }); return true; }
  /** Double une partie dans la premiere place libre. Renvoie cette place, ou null si c'est impossible. */
  function copier(n) {
    const but = libre(), { etat } = lire(n); if (!but || etat !== 'prise') return null;
    return deposer(but, texteDe(n)) ? but : null;
  }
  /** Efface une partie pour de bon. Si c'etait celle en cours, on se rabat sur une autre. */
  function effacer(n) {
    try { localStorage.removeItem(adresse(n)); } catch (err) { console.warn('Effacement impossible', err); return; } const { [n]: _, ...dates } = carnet.dates;
    const suivante = n === carnet.active ? (toutes().find((x) => x.etat === 'prise') || { n }).n : carnet.active; ranger({ active: suivante, dates }); P.situer(adresse(suivante));
  }

  const accord = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** Ce qu'on lit d'une partie sans l'ouvrir : { nom, rang, equipe: images, chiffres, fil }. */
  function resume(p) {
    const iles = D.ILES.filter((i) => !i.secrete || p.ouvertes.includes(i.id)), aVivre = iles.filter((i) => p.ouvertes.includes(i.id) && !E.contee(p, i.id)).sort((a, b) => a.niveau - b.niveau)[0], ou = p.escale && !E.contee(p, p.escale.ile) ? P.ile(p.escale.ile) : aVivre, q = ou && E.histoire(p, ou.id);
    return { nom: D.PERSOS[p.equipe[0]].nom, rang: N.etape(N.renom(p)).nom, equipe: p.equipe.map((id) => EVOLUTIONS.image(P.membre(p, id))), chiffres: `${accord(p.gagnees.length, 'île')} sur ${iles.length}, équipe de niveau ${P.niveauMoyen(p)}, ${accord(p.equipage.length, 'personnage')}`,
      fil: !ou ? 'Toutes les histoires sont finies.' : `${ou.nom} : ${q && q.faites ? q.texte : 'une histoire à commencer.'}` };
  }

  ouvrir();
  return { NOMBRE, ouvrir, active, choisir, lire, toutes, estLibre, libre, texteDe, comprendre: P.lire, deposer, remplacer, copier, effacer, resume };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ESCALE !== 'undefined' ? ESCALE : require('./escale.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'));
if (typeof module !== 'undefined') module.exports = PLACES;
