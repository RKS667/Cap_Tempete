// Les scenes animees de l'histoire : qui joue, ce qui se dit, et quand elles se declenchent. Fonctions pures ; theatre.js les met en images.
// Une scene : { titre, ile, quand, si, film, plans }. film : { nom, morceaux }, une video de assets/videos, dont on garde ces morceaux ([debut, fin], en s) ; si elle est la, elle remplace les plans marques « filme », qui se suivent. Une liste de films : le premier dont le `si` est vrai. quand : « ile:arrivee » ou « ile:victoire », sinon c'est un dialogue qui la lance (effet { scene }).
// Un plan : { fond, vue, duree, teinte, ambiance, foule, secousse, flash, son, sons, musique, carton, avis, acteurs, effets, dit, si }. p.vues : les scenes deja jouees.
var SCENES = (function (D, P, RECIT, CHOEUR, PRIME, N, FLOTTE, paquets) {
  'use strict';

  // --- les roles : chaque arc a les siens ------------------------------------------------
  /** Les noms de role que deux arcs donnent a des gens differents : « garde », « captif »... Un role qui prend le nom d'un perso du jeu pour en jouer un autre (« dragon » : Kaido change en dragon) ne sort pas de son arc non plus. */
  function partages() { const vus = {}; paquets.forEach((q) => Object.entries(q.ROLES).forEach(([cle, r]) => { (vus[cle] = vus[cle] || new Set()).add(JSON.stringify(r)); })); const usurpe = (cle) => Boolean(D.PERSOS[cle]) && [...vus[cle]].some((r) => ![undefined, cle].includes(JSON.parse(r).perso)); return new Set(Object.keys(vus).filter((cle) => vus[cle].size > 1 || usurpe(cle))); }
  /** Un arc dont les roles partages portent son numero (« captif@0 »), dans ses ROLES et partout ou ses scenes les citent : sinon le dernier arc charge prendrait la place des autres. */
  function distinguer(q, n, communs) {
    const sien = (cle) => (communs.has(cle) && Object.hasOwn(q.ROLES, cle) ? `${cle}@${n}` : cle), role = (t) => t.split('|').map(sien).join('|');
    const relire = (x, champ) => (typeof x === 'string' ? (['qui', 'de', 'monte'].includes(champ) ? role(x) : x.replace(/\{([^}]+)\}/g, (_, t) => `{${role(t)}}`)) : Array.isArray(x) ? x.map((y) => relire(y, champ)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, relire(y, k)])) : x);
    const ROLES = Object.fromEntries(Object.entries(q.ROLES).map(([cle, r]) => [sien(cle), r])); return { ROLES, SCENES: relire(q.SCENES) };
  }
  const communs = partages(), arcs = paquets.map((q, n) => distinguer(q, n, communs)), LISTE = Object.assign({}, ...arcs.map((q) => q.SCENES)), ROLES = Object.assign({}, ...arcs.map((q) => q.ROLES));
  const nomDe = (id) => (ROLES[id] ? ROLES[id].nom : D.PERSOS[id].nom);

  // --- la distribution ----------------------------------------------------------------
  /**
   * Qui tient ce role, pour cette partie : « capitaine », « equipe:1 » (son premier second), « style:lame » (le premier sabreur de l'equipe), un habitant ou un perso.
   * « renfort:lame », « renfort:yamato » : pareil, mais jamais le capitaine. « style:lame|capitaine » : le premier qui existe. Rien si la place est vide.
   */
  function tenir(p, role) {
    for (const r of role.split('|')) {
      const [genre, valeur] = r.split(':'), qui = genre === 'capitaine' ? p.equipe[0] : genre === 'equipe' ? p.equipe[Number(valeur)] : genre === 'style' ? p.equipe.find((id) => D.PERSOS[id].style === valeur) : genre === 'renfort' ? p.equipe.slice(1).find((id) => id === valeur || D.PERSOS[id].style === valeur) : ROLES[r] || D.PERSOS[r] ? r : undefined;
      if (qui) return qui;
    }
    return null;
  }
  /** « sien » : le navire que l'equipage mene ce jour-la, a ses couleurs. La barque des premiers jours a sa propre planche. */
  const sien = (p, navire) => (navire !== 'sien' ? {} : { navire: FLOTTE.choisi(p) === FLOTTE.PREMIER ? undefined : FLOTTE.choisi(p), livree: N.couleurs(p) });
  const GENERIQUE = /^(capitaine|equipe:|style:|renfort:)/, nomme = (role) => role.split('|').every((r) => !GENERIQUE.test(r));
  /** Ceux que l'histoire fait monter a bord : s'ils y sont deja, ils jouent leur propre role. Tous les autres (ennemis, gens du lieu) ont le visage d'un membre de l'equipe sans etre lui. */
  const ALLIES = ['zoro', 'zoro_ans', 'nami', 'usopp', 'prince', 'vivi', 'vivi_pied', 'vivi_reine'], personne = (qui) => (ROLES[qui] && ROLES[qui].perso) || qui, etranger = (role) => nomme(role) && !ALLIES.includes(role);
  /** Vrai pour quelqu'un appele par sa place dans l'equipe : il porte la tenue qu'il a a bord et son propre nom, meme si l'histoire donne aussi un role a cette personne (Harald, Loki, Law...). */
  const aSaPlace = (p, qui, role = 'equipe:0') => !nomme(role) && P.possede(p, qui);
  const imageDe = (p, qui, role = 'equipe:0') => (aSaPlace(p, qui, role) ? P.imageDe(p, qui) : ROLES[qui] ? ROLES[qui].id : P.possede(p, qui) && !etranger(role) ? P.imageDe(p, qui) : qui);
  const nomPour = (p, qui, role) => (aSaPlace(p, qui, role) ? D.PERSOS[qui].nom : nomDe(qui));
  const remplir = (p, texte) => texte.replace(/\{([^}]+)\}/g, (_, role) => { const qui = tenir(p, role); if (!qui) throw new Error('Role vide : ' + role); return nomPour(p, qui, role); });

  // --- les pages ----------------------------------------------------------------------
  const dite = (p, qui, texte, role) => ({ id: qui ? imageDe(p, qui, role) : null, qui, nom: qui ? nomPour(p, qui, role) : '', texte: remplir(p, texte) });
  /** Une phrase seule, ou une page sans « qui », est dite par le narrateur. Un role vide se tait. */
  function pagesDe(p, x, joues) {
    if (typeof x === 'string') return [dite(p, null, x)];
    if (x.choeur && x.de) { const qui = tenir(p, x.de), texte = qui && CHOEUR.dire(x.choeur, qui); return texte ? [dite(p, qui, texte, x.de)] : []; } // de : la replique de celui qui tient cette place, et de lui seul
    if (x.choeur) return CHOEUR.voix(p, x.choeur, x.combien || 1, joues).map(({ qui, texte, nom }) => ({ ...dite(p, qui, texte), ...(nom ? { nom } : {}) }));
    if (!x.qui) return [dite(p, null, x.texte)];
    const qui = tenir(p, x.qui); return qui ? [dite(p, qui, x.texte, x.qui)] : [];
  }
  /** Personne n'est deux fois sur la meme image. Un role ecrit a son nom passe avant sa place dans l'equipe : Usopp capitaine joue Usopp. Les figurants, eux, se repetent. */
  const seuls = (l) => l.filter((a, i) => a.nomme || a.double || !l.some((b, k) => (b.qui === a.qui || (ALLIES.includes(b.qui) && personne(b.qui) === a.qui)) && (b.nomme || k < i)));
  const presents = (p, ile, l = []) => l.filter((x) => typeof x === 'string' || RECIT.vrai(p, ile, x.si));
  /** Les etrangers qui jouent dans cette scene, sous leur vrai nom : personne de l'equipe ne parle a leur place. */
  const etrangers = (p, s) => [...new Set(presents(p, s.ile, s.plans).flatMap((q) => presents(p, s.ile, q.acteurs)).filter((a) => etranger(a.qui)).map((a) => personne(tenir(p, a.qui))))];
  /** Le capitaine a le visage d'un etranger de la scene : il garde sa place, et l'histoire le remarque, la premiere fois. */
  const double = (p, s) => etrangers(p, s).includes(p.equipe[0]), REMARQUE = 'Deux {capitaine} sur la même mer. L\'autre te regarde comme un miroir mal lavé.';
  const remarquer = (p, cle, plans) => {
    const cles = Object.keys(LISTE), k = double(p, LISTE[cle]) && !cles.slice(0, cles.indexOf(cle)).some((c) => vue(p, c) && double(p, LISTE[c])) ? plans.findIndex((q) => q.pages.length && q.acteurs.some((a) => a.double)) : -1;
    return plans.map((q, i) => (i === k ? { ...q, pages: [dite(p, null, REMARQUE), ...q.pages] } : q));
  };

  /** Les acteurs d'un plan, chacun avec son image. */
  function distribuer(p, ile, l) {
    const poses = presents(p, ile, l).map((a) => ({ ...a, role: a.qui, nomme: nomme(a.qui), qui: tenir(p, a.qui) })).filter((a) => a.qui), jumeau = poses.some((a) => etranger(a.role) && personne(a.qui) === p.equipe[0]);
    return seuls(poses.map((a) => (jumeau && a.role === 'capitaine' ? { ...a, double: true } : a))).map(({ nomme: _, role, ...a }) => ({ ...a, image: imageDe(p, a.qui, role), ...(a.double ? { qui: 'capitaine' } : {}) }));
  }
  /** La scene prete a jouer pour cette partie : chaque role a son image, chaque phrase est ecrite. sans : ceux de l'equipe que l'histoire tient a l'ecart de cette scene. */
  function preparer(partie, cle) {
    const s = LISTE[cle]; if (!s) throw new Error('Scene inconnue : ' + cle);
    const p = CHOEUR.autour(partie, s.sans), joues = etrangers(p, s), plans = presents(p, s.ile, s.plans).map((q) => ({
      ...q, ...(q.fond && q.fond.de ? { fond: q.fond[tenir(p, q.fond.de)] || q.fond.sinon } : {}), pages: presents(p, s.ile, q.dit).flatMap((x) => pagesDe(p, x, joues)), avis: q.avis ? { montant: q.avis, qui: imageDe(p, p.equipe[0]), nom: nomPour(p, p.equipe[0]) } : null,
      ...(q.barques ? { barques: q.barques.map((b) => ({ ...b, ...sien(p, b.navire), monte: [...new Set((b.monte || []).map((r) => tenir(p, r)).filter(Boolean).reverse())].reverse().map((qui) => imageDe(p, qui)) })) } : {}),
      acteurs: distribuer(p, s.ile, q.acteurs),
    }));
    return { cle, titre: s.titre, plans: remarquer(p, cle, plans), connue: vue(p, cle), ...(s.film ? { film: presents(p, s.ile, [].concat(s.film))[0] } : {}) };
  }

  // --- deja jouees ----------------------------------------------------------------------
  const vues = (p) => p.vues || [], vue = (p, cle) => vues(p).includes(cle);
  /** Celles qu'un dialogue a promises et qui n'ont pas encore ete jouees. */
  const enAttente = (p) => (p.attente || []).filter((cle) => Object.hasOwn(LISTE, cle));
  function voir(p, cle) { if (vue(p, cle) && !(p.attente || []).includes(cle)) return p; const { attente = [], ...reste } = p, encore = attente.filter((x) => x !== cle); return { ...reste, ...(encore.length ? { attente: encore } : {}), vues: vue(p, cle) ? vues(p) : [...vues(p), cle] }; }
  /** La scene que ce moment declenche, une seule fois par partie : « ancres:arrivee ». */
  const moment = (p, quand) => Object.keys(LISTE).find((cle) => LISTE[cle].quand === quand && !vue(p, cle) && RECIT.vrai(p, LISTE[cle].ile, LISTE[cle].si)) || null;
  /** Pour le journal : les scenes deja vues, dans l'ordre de l'histoire. */
  const revoir = (p) => Object.keys(LISTE).filter((cle) => vue(p, cle)).map((cle) => ({ cle, titre: LISTE[cle].titre, ile: LISTE[cle].ile }));
  const valide = (l) => l === undefined || (Array.isArray(l) && l.every((x) => typeof x === 'string'));

  return { LISTE, ROLES, tenir, preparer, vue, voir, enAttente, moment, revoir, valide, montant: PRIME.ecrire };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof RECIT !== 'undefined' ? RECIT : require('./recit.js'), typeof CHOEUR !== 'undefined' ? CHOEUR : require('./choeur.js'), typeof PRIME !== 'undefined' ? PRIME : require('./prime.js'), typeof NAVIRE !== 'undefined' ? NAVIRE : require('./navire.js'), typeof FLOTTE !== 'undefined' ? FLOTTE : require('./flotte.js'),
  [typeof SAGA_EAST_BLUE !== 'undefined' ? SAGA_EAST_BLUE : require('./saga/scenes_east_blue.js'), typeof SAGA_LITTLE_GARDEN !== 'undefined' ? SAGA_LITTLE_GARDEN : require('./saga/scenes_little_garden.js'), typeof SAGA_DRUM !== 'undefined' ? SAGA_DRUM : require('./saga/scenes_drum.js'), typeof SAGA_ALABASTA !== 'undefined' ? SAGA_ALABASTA : require('./saga/scenes_alabasta.js'), typeof SAGA_JAYA !== 'undefined' ? SAGA_JAYA : require('./saga/scenes_jaya.js'), typeof SAGA_CIEL !== 'undefined' ? SAGA_CIEL : require('./saga/scenes_ciel.js'), typeof SAGA_EAU !== 'undefined' ? SAGA_EAU : require('./saga/scenes_eau.js'), typeof SAGA_ENIES !== 'undefined' ? SAGA_ENIES : require('./saga/scenes_enies.js'), typeof SAGA_THRILLER !== 'undefined' ? SAGA_THRILLER : require('./saga/scenes_thriller.js'), typeof SAGA_SABAODY !== 'undefined' ? SAGA_SABAODY : require('./saga/scenes_sabaody.js'), typeof SAGA_AMAZON_LILY !== 'undefined' ? SAGA_AMAZON_LILY : require('./saga/scenes_amazon_lily.js'), typeof SAGA_IMPEL_DOWN !== 'undefined' ? SAGA_IMPEL_DOWN : require('./saga/scenes_impel_down.js'), typeof SAGA_MARINEFORD !== 'undefined' ? SAGA_MARINEFORD : require('./saga/scenes_marineford.js'), typeof SAGA_DEUX_ANS !== 'undefined' ? SAGA_DEUX_ANS : require('./saga/scenes_deux_ans.js'), typeof SAGA_HOMMES_POISSONS !== 'undefined' ? SAGA_HOMMES_POISSONS : require('./saga/scenes_hommes_poissons.js'), typeof SAGA_PUNK_HAZARD !== 'undefined' ? SAGA_PUNK_HAZARD : require('./saga/scenes_punk_hazard.js'), typeof SAGA_DRESSROSA !== 'undefined' ? SAGA_DRESSROSA : require('./saga/scenes_dressrosa.js'), typeof SAGA_ZOU !== 'undefined' ? SAGA_ZOU : require('./saga/scenes_zou.js'), typeof SAGA_WHOLE_CAKE !== 'undefined' ? SAGA_WHOLE_CAKE : require('./saga/scenes_whole_cake.js'), typeof SAGA_WANO !== 'undefined' ? SAGA_WANO : require('./saga/scenes_wano.js'), typeof SAGA_ONIGASHIMA !== 'undefined' ? SAGA_ONIGASHIMA : require('./saga/scenes_onigashima.js'), typeof SAGA_EGGHEAD !== 'undefined' ? SAGA_EGGHEAD : require('./saga/scenes_egghead.js'), typeof SAGA_ELBAF !== 'undefined' ? SAGA_ELBAF : require('./saga/scenes_elbaf.js')]);
if (typeof module !== 'undefined') module.exports = SCENES;
