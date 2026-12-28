// L'onglet « Log Pose » : ce qu'il y a a faire en plus de l'histoire. Quatre cases : le Log Pose fou (aiguilles.js), le boss de la semaine (assaut.js), les primes du jour (ici) et la maitrise des personnages (compagnons.js).
var HORIZON = (function (D, P, N, X, DANGER, DONS, EVOLUTIONS, SAISON, LOGPOSE, COLOSSE, CHASSES, EXPLOITS, PARTANCE, LIEUX, SOIGNEURS) {
  'use strict';

  const VISE = 0.5, FOND = (nom) => `--vue: url(../assets/scenes/${nom})`, pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  /** On voit l'onglet des le debut. Ses cases s'ouvrent en deux fois : `ouvert` dit quand, `annonce` ce qu'on lit en attendant. */
  const FIN = { ouvert: P.auBout, annonce: 'Disponible après Elbaf' }, NOUVEAU_MONDE = { ouvert: P.passeAuNouveauMonde, annonce: 'Disponible au Nouveau Monde' };
  /** Des que les primes et la maitrise s'ouvrent, les combats se mettent a compter pour elles. */
  const eveiller = (p) => (!NOUVEAU_MONDE.ouvert(p) || (p.chasses && p.exploits) ? p : { ...p, chasses: p.chasses || {}, exploits: p.exploits || {} });

  const CASES = [
    { cle: 'voyage', quand: FIN, nom: 'Le Log Pose fou', texte: 'Dix îles au hasard, un bonus à choisir après chaque combat, un Souverain au bout.', vue: () => 'elb_large.jpg', entrer: 'Partir', dire: (p) => { const { cours, haut } = LOGPOSE.lire(p); return cours ? `En mer : île ${cours.etape + 1} sur ${LOGPOSE.ILES}, palier ${cours.palier}` : `Palier ${haut} : ${LOGPOSE.nomDe(haut)}`; }, reprendre: (p) => Boolean(LOGPOSE.lire(p).cours) },
    { cle: 'colosse', quand: FIN, nom: 'Le boss de la semaine', texte: 'Un Souverain géant, dix manches, et le plus de dégâts possible. Compare-toi à tes potes.', vue: () => PARTANCE.VUES[COLOSSE.duJour().ile] || 'logue_orage', entrer: 'À l\'assaut', dire: () => `${D.PERSOS[COLOSSE.duJour().id].nom}, encore ${SAISON.resteSemaine()}`, qui: () => COLOSSE.duJour().id },
    { cle: 'chasses', quand: NOUVEAU_MONDE, nom: 'Les primes du jour', texte: 'Deux paris à tenir dans l\'aventure, et une tête à prendre. Trois nouvelles chaque jour.', vue: () => 'logue_place.jpg', entrer: 'Voir les primes', dire: (p) => { const n = CHASSES.lire(p).prises.length; return n > 2 ? 'Les trois sont prises. À demain !' : `${n} sur 3 aujourd'hui`; } },
    { cle: 'exploits', quand: NOUVEAU_MONDE, nom: 'La maîtrise', texte: 'Trois défis par personnage : un titre, une couleur, une pose.', vue: () => 'baratie_pont.jpg', entrer: 'Voir l\'équipage', dire: (p) => { const { faits, total } = EXPLOITS.bilan(p); return `${pluriel(faits, 'défi')} sur ${total}`; }, qui: (p) => p.equipe[0] },
  ];
  const image = (nom) => (nom.includes('.') ? nom : `${nom}.jpg`);

  /** ouvrir(cle) : entrer dans une case. */
  function creer(el, p, { vignette, ouvrir }) {
    const tuile = (c) => {
      const ferme = !c.quand.ouvert(p), qui = c.qui && c.qui(p); return el('li', { classe: `hor-case ${c.cle}${ferme ? ' fermee' : ''}`, 'data-case': c.cle, style: FOND(image(c.vue(p))) }, qui ? el('span', { classe: 'hor-qui', 'aria-hidden': 'true' }, vignette(c.cle === 'colosse' ? EVOLUTIONS.image(COLOSSE.monstre()) : P.imageDe(p, qui), 200, 220)) : null,
        el('div', { classe: 'hor-mots' }, el('h2', {}, c.nom), el('p', {}, c.texte), ferme ? el('strong', { classe: 'hor-ferme' }, c.quand.annonce) : el('div', { classe: 'hor-bas' }, el('button', { classe: 'principal', 'data-ouvre': c.cle, clic: () => ouvrir(c.cle) }, c.reprendre && c.reprendre(p) ? 'Reprendre' : c.entrer), el('small', {}, c.dire(p)))));
    };
    return el('section', { classe: 'page horizon', 'aria-label': 'Log Pose' }, el('ul', { classe: 'hor-cases' }, ...CASES.map(tuile)));
  }

  // --- les primes du jour --------------------------------------------------------------------------------
  /** De quoi lancer la chasse : lui et deux des siens, a la force de l'equipe, avec un nombre de manches. Aucun soigneur avec lui : le temps est compte. */
  function battue(p) {
    const { id, manches } = CHASSES.proieDu(CHASSES.jourDe()), niveau = P.niveauRevanche(p), siens = X.BANDES.filter((b) => b.ids.includes(id)).flatMap((b) => b.ids).filter((x) => x !== id && D.PERSOS[x].rarete !== 'souverain'), suite = [...new Set([...siens, ...D.JOUABLES.filter((x) => D.PERSOS[x].rang === 1)])].filter((x) => !SOIGNEURS.de(x)).slice(0, 2);
    const ennemis = DANGER.dresser(p, [id, ...suite].map((x, k) => { const m = X.monter(x, niveau, k ? 0.5 : 1, k); return { ...m, dons: DONS.actifs(m) }; }), VISE), biome = D.BIOMES[CHASSES.jourDe() % D.BIOMES.length], lieu = LIEUX.noms(biome)[CHASSES.jourDe() % 3];
    return { biome, lieu: LIEUX.theatre(biome, lieu), nom: lieu, manches, id, combat: { joueurs: p.equipe.map((x) => P.combattant(p, x)), ennemis, boss: true, vagues: [], but: `chrono:${manches}`, barils: 1, faveurs: N.faveurs(p), ordre: p.ordre || null, vigueur: P.vigueurDe('houle', niveau) } };
  }
  function page(el, p, { vignette, prix, chasser, retour }) {
    const l = CHASSES.lire(p), niveau = P.niveauRevanche(p), butin = (g) => [g.ecus ? prix.ecus(g.ecus) : null, g.pieces ? prix.pieces(g.pieces) : null, g.offertes ? prix.tournees(g.offertes) : null], proie = CHASSES.proieDu(l.jour), heures = Math.ceil(CHASSES.reste() / 36e5);
    const pari = (cle, i) => { const x = CHASSES.PARIS[cle], pris = l.prises.includes(cle); return el('article', { classe: `prime-jour${pris ? ' prise' : ''}` }, el('small', {}, 'Pari'), el('h3', {}, x.nom), el('p', {}, x.texte), el('div', { classe: 'prime-ou' }, el('span', { classe: 'xp', role: 'img', 'aria-label': `${l.faits[i]} sur ${x.but}` }, el('i', { style: `width:${Math.round(100 * (pris ? 1 : l.faits[i] / x.but))}%` })), el('b', {}, pris ? 'Gagné' : `${l.faits[i]} / ${x.but}`)), el('p', { classe: 'lieu-butin' }, ...butin(CHASSES.paie(niveau, cle)))); };
    const prise = l.prises.includes('chasse'), chasse = el('article', { classe: `prime-jour chasse${prise ? ' prise' : ''}` }, el('small', {}, 'Mort ou vif'), el('div', { classe: 'prime-tete' }, vignette(EVOLUTIONS.image(X.monter(proie.id, 60, 1, 0)), 190, 176)), el('h3', {}, D.PERSOS[proie.id].nom), el('p', {}, `À battre en ${proie.manches} manches, avec ton équipe de l'aventure.`), el('p', { classe: 'lieu-butin' }, ...butin(CHASSES.paie(niveau, 'chasse'))), prise ? el('b', { classe: 'prime-faite' }, 'Prime touchée') : el('button', { classe: 'principal', clic: chasser }, 'Lancer la chasse'));
    return el('section', { classe: 'page horizon hor-primes', style: FOND('logue_place.jpg') }, el('header', { classe: 'hor-tete ardoise' }, el('h2', {}, 'Les primes du jour'), el('p', {}, `Les deux paris se tiennent dans n'importe quel combat de l'aventure. Nouvelles primes dans ${pluriel(heures, 'heure')}.`), el('button', { clic: retour }, 'Retour')),
      el('div', { classe: 'prime-liste' }, pari(CHASSES.parisDu(l.jour)[0], 0), chasse, pari(CHASSES.parisDu(l.jour)[1], 1)), el('p', { classe: `prime-tout ardoise${l.tout ? ' faite' : ''}` }, el('b', {}, l.tout ? 'Les trois sont prises : ' : 'Les trois dans la journée : '), ...butin(CHASSES.BONUS)));
  }

  return { CASES, FIN, NOUVEAU_MONDE, eveiller, creer, battue, page };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ENTRAINEMENT !== 'undefined' ? ENTRAINEMENT : require('./entrainement.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof DONS !== 'undefined' ? DONS : require('./dons.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof SAISON !== 'undefined' ? SAISON : require('./saison.js'), typeof LOGPOSE !== 'undefined' ? LOGPOSE : require('./logpose.js'), typeof COLOSSE !== 'undefined' ? COLOSSE : require('./colosse.js'), typeof CHASSES !== 'undefined' ? CHASSES : require('./chasses.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof PARTANCE !== 'undefined' ? PARTANCE : require('./partance.js'), typeof LIEUX_LIBRES !== 'undefined' ? LIEUX_LIBRES : require('./lieux_libres.js'), typeof SOIGNEURS !== 'undefined' ? SOIGNEURS : require('./soigneurs.js'));
if (typeof module !== 'undefined') module.exports = HORIZON;
