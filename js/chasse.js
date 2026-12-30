// La chasse : quinze navires pris, dix minutes de mer vide, et quelqu'un vient. Un vaisseau de la Marine, puis un roi des mers, chacun son tour. Quand il est battu, les navires ressortent du port.
// p.abordages.vague.proie : { sorte, qui, niveau, coriace, revers }, fixee a la quinzieme prise ; revers : combien de fois il nous a battus : on a dix minutes pour se preparer. p.abordages.chasses : combien ont ete battus ; vus : les deux derniers, qui ne reviennent pas tout de suite. Fonctions pures, lues par abordage.js.
var CHASSE = (function (D, R, P, N, ARENES, DANGER, MONSTRES) {
  'use strict';

  const VISE = { base: 0.69, niveau: 0.02, des: 30, pente: 0.009, dessus: 1.15 }, AVANCE = 2, CORIACE = [0.6, 3], PLAFOND = P.PALIERS.plafond, PAS = 0.05; // VISE : son danger pour cette equipe, ramenee au palier du large (PALIERS, partie.js), plus haut a chaque niveau : une equipe avancee rattrape mieux l'ecart. Cale sur des aventures simulees, voir recherche/34 ; dessus : et toujours plus dangereux que le dernier navire pris ; AVANCE : ses niveaux au-dessus du palier ; CORIACE : ce que ses PV peuvent etre multiplies, au moins et au plus
  const BUTIN = { ecus: (n) => 200 + 4 * n * n, planches: (n) => 10 + 1.1 * n, pieces: (n) => Math.max(60, 16 + n), offertes: 3, part: 2 }; // selon son niveau, et jamais moins. 60 pieces : autant que la bete de mer la plus dangereuse, ou que quatre navires
  const USURE = 0.85, PLANCHER = 0.3, MANCHE_NAUFRAGE = 14; // chaque fois qu'il faiblit, voir PARTIE.faiblesse : un niveau et des PV de moins, jusqu'au PLANCHER
  const LIVREE = { teinte: '#2f5fa8', embleme: 'mouette' }, PONT = ['..C~~C..', '.n.==.n.', '...==...', '..C~~C..'];

  // Les officiers de la Marine : du niveau `des` au niveau `fin`, sur l'echelle ou l'histoire finit au niveau 43 (P.surEchelle), avec leurs seconds. navire : leur batiment, sinon le croiseur.
  const OFFICIERS = [
    { qui: 'morgan', des: 1, fin: 7, bande: ['helmeppo', 'marine_recrue', 'marine_recrue'], texte: 'Il s\'est évadé, il a repris un navire, et il a affûté sa hache. Il veut ta tête pour racheter son grade.' },
    { qui: 'tashigi', des: 1, fin: 9, bande: ['marine_sabreur', 'marine_recrue', 'marine_recrue'], texte: 'Elle a tes quinze prises notées dans un carnet, dans l\'ordre, avec les heures. Et elle a pensé à ses lunettes.' },
    { qui: 'smoker', des: 5, fin: 18, bande: ['tashigi', 'marine_sabreur', 'marine_recrue'], texte: 'Deux cigares, un sillage de fumée blanche. Il n\'a prévenu personne au quartier général : il vient, c\'est tout.' },
    { qui: 'hina', des: 6, fin: 20, bande: ['django', 'marine_sabreur', 'marine_recrue'], texte: 'Une cage noire flotte à la place du pavillon. Hina n\'aime pas courir. Hina préfère que les pirates restent sur place.' },
    { qui: 'drake', des: 12, fin: 27, bande: ['coby', 'helmeppo', 'marine_sabreur'], texte: 'Un capitaine d\'une unité dont personne ne prononce le nom. Son ombre, sur la voile, a beaucoup trop de dents.' },
    { qui: 'sentomaru', des: 12, fin: 27, bande: ['marine_sabreur', 'marine_recrue', 'marine_recrue'], texte: 'Il ne répondra à aucune question. Sa hache est plus large que ta barre, et il la tient d\'une main.' },
    { qui: 'garp', des: 15, fin: 99, navire: 'cuirasse', bande: ['coby', 'helmeppo', 'marine_sabreur'], texte: 'Le chien de proue sourit. Derrière lui, un vieil homme jongle avec un boulet de canon et finit ses biscuits.' },
    { qui: 'doll', des: 16, fin: 99, bande: ['marine_sabreur', 'marine_sabreur', 'marine_recrue'], texte: 'Vice-amiral. Elle a demandé un pont dégagé, une cible, et qu\'on ne la dérange pas avant la fin.' },
    { qui: 'sengoku', des: 17, fin: 99, bande: ['doll', 'marine_sabreur', 'marine_recrue'], texte: 'Une lueur d\'or passe sous l\'horizon, puis une chèvre bêle. L\'ancien patron de la Marine a repris la mer pour toi.' },
    { qui: 'aokiji', des: 17, fin: 99, bande: ['marine_sabreur', 'marine_recrue', 'marine_recrue'], texte: 'La mer craque et blanchit autour de la coque. Il arrive à vélo, sans se presser, devant son propre navire.' },
    { qui: 'kizaru', des: 19, fin: 99, bande: ['sentomaru', 'marine_sabreur', 'marine_recrue'], texte: 'Un éclair jaune, et il est déjà sur le pont, les mains dans les poches. Le navire, lui, met encore une minute.' },
    { qui: 'akainu', des: 21, fin: 99, bande: ['drake', 'marine_sabreur', 'marine_recrue'], texte: 'L\'eau bout sous la quille. Il ne fait pas de prisonniers, et quinze navires, pour lui, c\'est quinze de trop.' },
    { qui: 'fujitora', des: 21, fin: 99, bande: ['smoker', 'marine_sabreur', 'marine_recrue'], texte: 'Il ne voit pas ton pavillon : il l\'entend claquer. Au-dessus des mâts, quelque chose brille et grossit.' },
  ];
  // Les betes qui viennent aux epaves. Laboon n'en est pas : elle ne chasse personne.
  const ROIS = ['chat_mer', 'momoo', 'seigneur_cote', 'nola', 'kraken', 'kraken_nord'], RECENTS = 3; // RECENTS : on tire parmi les plus forts de ceux qu'on peut croiser

  const etatDe = (p) => p.abordages || { faits: 0, amiraux: [] }, battus = (p) => etatDe(p).chasses || 0, lire = (qui) => OFFICIERS.find((o) => o.qui === qui) || null;
  const nomDe = (t) => (t.sorte === 'roi' ? MONSTRES.nomDe(MONSTRES.lire(t.qui)) : D.PERSOS[t.qui].nom);

  /** Ceux qui se battent : l'officier et ses seconds, ou la bete et sa suite. Un membre de l'equipe ne se retrouve jamais en face. */
  function troupe(p, { sorte, qui, niveau, coriace = 1 }) {
    if (sorte === 'roi') { const [chef, ...suite] = MONSTRES.preparer(p, MONSTRES.lire(qui), niveau, battus(p) * 11 + 3).ennemis; return [{ ...chef, coriace }, ...suite]; }
    const seconds = lire(qui).bande.slice(0, niveau < 4 ? 1 : niveau < 17 ? 2 : 3).map((id) => (p.equipe.includes(id) ? 'marine_sabreur' : id));
    return [qui, ...seconds].map((id, k) => { const n = Math.max(1, niveau - (k ? 1 : 0)); return { ...P.marquer({ id, niveau: n }, k ? null : 'c_grand', k), grade: P.gradeAttendu(id, n), ...(k ? {} : { coriace }) }; });
  }
  const viser = (niveau) => VISE.base + VISE.niveau * P.surEchelle(Math.min(niveau, VISE.des)) - VISE.pente * Math.max(0, niveau - VISE.des); // passe le niveau `des`, il baisse un peu : les talents et les formes des grands niveaux ne se lisent pas dans le danger. Mesures : recherche/42-niveaux-et-reputation.md
  const mesurer = (p, t) => DANGER.mesurer(p, troupe(p, t), { bete: t.sorte === 'roi' });
  /** Le niveau et la solidite qui le rendent bien plus dangereux qu'un navire ordinaire, pour cette equipe si elle etait au palier du large. Qui s'est entraine le trouve donc plus facile. */
  function doser(p0, t0, dernierPris) {
    const palier = P.palierAuLarge(p0), p = P.auPalier(p0, palier), vise = Math.max(viser(palier), dernierPris * VISE.dessus);
    const de = (niveau, coriace) => mesurer(p, { ...t0, niveau, coriace }).mesure; let niveau = Math.min(PLAFOND, palier + AVANCE), [coriace, dernier] = CORIACE;
    while (niveau > 1 && de(niveau, coriace) > vise) niveau -= 1; while (niveau < PLAFOND && de(niveau, dernier) < vise) niveau += 1; while (coriace < dernier && de(niveau, coriace) < vise) coriace = Math.round((coriace + PAS) * 100) / 100;
    return { ...t0, niveau, coriace };
  }

  /** Sans les deux derniers battus, tant qu'il reste quelqu'un d'autre. */
  const changer = (p, l, cle) => { const vus = etatDe(p).vus || [], neufs = l.filter((x) => !vus.includes(x[cle])); return neufs.length ? neufs : l; };
  /** Qui vient, cette fois : la Marine d'abord, un roi des mers ensuite, et ainsi de suite. Jamais deux fois le meme d'affilee. dernierPris : le danger du quinzieme navire. */
  function appeler(p, dernierPris = 0) {
    const n = battus(p), sorte = n % 2 ? 'roi' : 'marine', rang = Math.round(P.surEchelle(P.palierAuLarge(p) + AVANCE)), sel = Math.floor(R.tirage((p.graine + 104729) | 0).valeur * 1000) + Math.floor(n / 2);
    if (sorte === 'roi') { const l = changer(p, ROIS.map(MONSTRES.lire).filter((b) => b.des <= rang).slice(-RECENTS), 'cle'); return doser(p, { sorte, qui: l[sel % l.length].cle }, dernierPris); }
    const la = OFFICIERS.filter((o) => o.des <= rang && rang <= o.fin), libres = la.filter((o) => !p.equipe.includes(o.qui)), l = changer(p, libres.length ? libres : la, 'qui'); return doser(p, { sorte, qui: l[sel % l.length].qui }, dernierPris);
  }
  const proieValide = (t) => (!!t && Number.isInteger(t.niveau) && t.niveau >= 1 && t.niveau <= PLAFOND && Number.isFinite(t.coriace) && t.coriace >= PLANCHER && t.coriace <= CORIACE[1] && (t.revers === undefined || (Number.isInteger(t.revers) && t.revers >= 0)) && Boolean(t.sorte === 'roi' ? ROIS.includes(t.qui) : t.sorte === 'marine' && lire(t.qui)));
  /** Celui qui est annonce. Une partie d'avant la chasse n'en a pas encore : on le choisit pour elle. */
  const proie = (p) => { const { proie: t } = etatDe(p).vague || {}; return proieValide(t) ? t : appeler(p); };

  /** Ce qui attend au large, pret pour la carte et le panneau. */
  function batir(p) {
    const t = proie(p), roi = t.sorte === 'roi', ennemis = P.passeAuNouveauMonde(p) ? DANGER.durcir(troupe(p, t), P.LA_BAS.chasse) : troupe(p, t), danger = DANGER.mesurer(p, ennemis, { bete: roi }), payer = (de) => Math.max(Math.round(de(t.niveau)), DANGER.payer(de(t.niveau), danger)), b = roi ? MONSTRES.lire(t.qui) : lire(t.qui), nom = nomDe(t);
    const commun = { id: 'chasse', genre: 'chasse', chasse: t.sorte, qui: t.qui, niveau: t.niveau, texte: b.texte, ennemis, danger, ecus: payer(BUTIN.ecus), planches: payer(BUTIN.planches), pieces: payer(BUTIN.pieces), offertes: BUTIN.offertes, part: BUTIN.part, graine: p.graine + battus(p) };
    return roi ? { ...commun, nom, sorte: 'Roi des mers', image: MONSTRES.imageDe(b), livree: { teinte: '#3c4a44', embleme: 'aucun' } } : { ...commun, nom: `Le vaisseau ${/^[AEIOU]/.test(nom) ? 'd\'' : 'de '}${nom}`, sorte: 'Vaisseau de la Marine', navire: b.navire || 'croiseur', livree: LIVREE };
  }

  /** Reglages du combat. La bete se hisse sur une epave, l'officier aborde. */
  function combat(p, v) {
    return { joueurs: p.equipe.map((id) => P.combattant(p, id)), ennemis: v.ennemis, boss: true, vagues: [], but: 'chef', barils: 0, maree: MANCHE_NAUFRAGE, faveurs: N.faveurs(p), ordre: p.ordre || null, large: true, biome: 'largesoir', livrees: [N.couleurs(p), v.livree],
      terrain: v.chasse === 'roi' ? ARENES.pont({ graine: v.graine, canons: [N.niveauDe(p, 'canons') >= 2 ? 2 : 1, 0] }) : ARENES.lire(PONT) };
  }
  const revers = (p) => proie(p).revers || 0;
  /** Il a gagne. A force, il faiblit : on ne reste jamais coince. */
  function user(p) {
    const e = etatDe(p), t = proie(p), n = revers(p) + 1, moins = P.faiblit(n) ? { niveau: Math.max(1, t.niveau - 1), coriace: Math.max(PLANCHER, Math.round(t.coriace * USURE * 100) / 100) } : {};
    return { ...p, abordages: { ...e, vague: { ...e.vague, proie: { ...t, revers: n, ...moins } } } };
  }

  return { OFFICIERS, ROIS, BUTIN, viser, battus, nomDe, appeler, proie, batir, combat, revers, user, proieValide };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof REGLES !== 'undefined' ? REGLES : require('./regles.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof ARENES !== 'undefined' ? ARENES : require('./arenes.js'), typeof DANGER !== 'undefined' ? DANGER : require('./danger.js'), typeof MONSTRES !== 'undefined' ? MONSTRES : require('./monstres.js'));
if (typeof module !== 'undefined') module.exports = CHASSE;
