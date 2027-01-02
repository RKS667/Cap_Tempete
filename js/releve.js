// Le releve des combats : qui se bat, ou, et comment ca finit, pour equilibrer le jeu d'apres ce que font vraiment les joueurs.
// Rien ne dit qui joue : ni nom, ni adresse, seulement un numero au hasard. Sur le vrai site, il part tout seul et chiffre (telegraphe.js) apres chaque combat ; le joueur est prevenu, et peut le couper. Le meme pli porte les pannes du jeu (pannes.js), qui se coupent a part. Le jeu ouvert en local n'envoie rien.
// Le tableau de bord est META.html ; tout est explique dans recherche/33-statistiques.md.
var RELEVE = (function (TELEGRAPHE, PANNES) {
  'use strict';

  const CLE = 'localgameop.releve.v1', FORMAT = 1, GARDES = 400, REPOS = 45000, GENRES = ['chef', 'bande', 'navire', 'amiral', 'bete', 'chasse', 'donjon', 'entrainement', 'classe'], ISSUES = ['victoire', 'defaite', 'abandon', 'nul']; // REPOS : en ms, entre deux envois
  const neuf = () => ({ format: FORMAT, carnet: Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => (n % 36).toString(36)).join(''), total: 0, envoyes: 0, combats: [] }); // carnet : un numero au hasard, pour ne pas compter deux fois le meme joueur
  const correct = (r) => Boolean(r) && r.format === FORMAT && /^[0-9a-z]{5}$/.test(r.carnet) && Number.isInteger(r.total) && Number.isInteger(r.envoyes) && Array.isArray(r.combats);

  function lire(depot) { try { const r = JSON.parse(depot.getItem(CLE)); return correct(r) ? r : neuf(); } catch (err) { console.warn('Releve illisible, on repart de zero', err); return neuf(); } }
  function ranger(depot, r) { try { depot.setItem(CLE, JSON.stringify(r)); return true; } catch (err) { console.warn('Releve non enregistre', err); return false; } }

  /**
   * Un combat fini, en peu de mots. joueurs : ceux qu'on a engages ({ id, niveau, stade, grade, forme }). r : ce que rend COMBAT.lancer.
   * equipe : [id, niveau, evolutions, promotions, forme, debout a la fin, { technique: fois }, talents choisis, fruit]. jour : depuis 1970.
   * En classe, deux choses de plus : rang, celui du joueur (de 0 a 6), et contre, l'equipe d'en face : [id, evolutions, promotions].
   */
  function resumer({ genre, lieu, joueurs, ennemis, difficulte, version, rang, r }) {
    const siens = r.etat.unites.filter((u) => u.camp === (r.camp || 'joueur'));
    return { genre, lieu, difficulte, version: version || 'locale', jour: Math.floor(Date.now() / 864e5), issue: r.issue, auto: Boolean(r.seuls), manches: r.etat.manche, face: Math.max(...ennemis.map((m) => m.niveau)), equipe: joueurs.map((m, k) => { const u = siens[k]; return [m.id, m.niveau, m.stade || 0, m.grade || 0, m.forme || null, Boolean(u && u.pv > 0), u ? { ...u.faites } : {}, (m.choix || []).join(''), m.fruit || null]; }), ...(genre === 'classe' ? { rang: rang || 0, contre: ennemis.map((m) => [m.id, m.stade || 0, m.grade || 0]) } : {}) };
  }
  /** Le releve avec ce combat en plus. n : son rang, qui ne revient jamais. */
  const ajouter = (r, combat) => ({ ...r, total: r.total + 1, combats: [...r.combats, { n: r.total + 1, ...combat }].slice(-GARDES) });
  const aEnvoyer = (r) => r.combats.filter((c) => c.n > r.envoyes);
  const paquet = (r, combats = r.combats, pannes = []) => ({ format: r.format, carnet: r.carnet, combats, ...(pannes.length ? { pannes } : {}) });

  /** Note un combat. Une panne ici ne doit jamais gener le jeu : elle se dit dans la console et s'arrete la. */
  function noter(fiche, { depot = localStorage, accord = false, pannes = false, poster } = {}) {
    try { if (!GENRES.includes(fiche.genre)) return null; const r = ajouter(lire(depot), resumer(fiche)); ranger(depot, r); prevoir({ depot, poster, combats: accord, pannes }); return r; } catch (err) { console.warn('Combat non releve', err); return null; }
  }
  let dernier = -Infinity, attente = 0, enRoute = false;
  /** Ce que le joueur laisse partir, et qui n'est pas encore parti. */
  const reste = (depot, { combats = true, pannes = false }) => (combats && aEnvoyer(lire(depot)).length > 0) || (pannes && PANNES.lire(depot).neuf);
  /** Envoie des que possible, sans jamais appeler les relais plus d'une fois par REPOS. combats, pannes : ce que le joueur laisse partir. */
  function prevoir({ depot = localStorage, poster = TELEGRAPHE.poster, combats = true, pannes = false } = {}) {
    const permis = { combats, pannes }; if (attente || enRoute || !reste(depot, permis)) return;
    attente = setTimeout(async () => { attente = 0; enRoute = true; dernier = Date.now(); try { await partir(depot, poster, permis); } catch (err) { console.warn('Statistiques non envoyees', err); } enRoute = false; }, Math.max(0, dernier + REPOS - Date.now()));
  }
  /** Envoie tout le releve. S'il n'arrive pas, tout reste a envoyer : ce sera au prochain combat. */
  async function partir(depot, poster, permis = {}) {
    const r = lire(depot), { combats = true, pannes = false } = permis, l = combats ? aEnvoyer(r) : []; if (!reste(depot, permis) || !(await poster(paquet(r, combats ? r.combats : [], pannes ? PANNES.lire(depot).l : [])))) return false;
    if (pannes) PANNES.envoyees(depot); const suite = lire(depot); return ranger(depot, l.length ? { ...suite, envoyes: Math.max(suite.envoyes, l[l.length - 1].n) } : suite);
  }
  /** Le joueur ne veut plus : on retire ce qui etait parti, et tout redevient « a envoyer ». */
  async function retirer({ depot = localStorage, effacer = TELEGRAPHE.effacer } = {}) { clearTimeout(attente); attente = 0; const r = lire(depot); if (!r.envoyes && !PANNES.lire(depot).parti) return false; ranger(depot, { ...r, envoyes: 0 }); PANNES.retirees(depot); return effacer(r.carnet); }

  const MOTS = {
    tout: ['Tes combats aident à équilibrer le jeu', 'Tes équipes, tes résultats et les bugs du jeu partent à l\'auteur, chiffrés, avec un numéro au hasard. Ni nom, ni adresse. Ça se coupe dans les réglages.', 'Ne pas partager'],
    pannes: ['Le jeu peut maintenant signaler ses bugs', 'Quand quelque chose casse, le message d\'erreur et l\'écran partent à l\'auteur, chiffrés, avec tes statistiques. Ni nom, ni adresse. Ça se coupe dans les réglages.', 'Non merci'],
  };
  /** Previent une seule fois, avant le premier envoi. repondre(oui) garde le choix, qui se change dans les reglages. quoi : « tout », ou « pannes » pour qui partageait deja ses combats. */
  function prevenir({ el, dans, repondre, quoi = 'tout' }) { const [titre, texte, non] = MOTS[quoi];
    const fin = (oui) => () => { boite.remove(); repondre(oui); }, boite = el('aside', { classe: 'nouveaute', role: 'region', 'aria-label': 'Statistiques' }, el('b', {}, titre), el('p', {}, texte),
      el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: fin(true) }, 'Compris'), el('button', { clic: fin(false) }, non))); dans().append(boite); return boite;
  }

  const nombre = (depot = localStorage) => lire(depot).combats.length;
  /** Le fichier a donner a l'auteur du jeu : { nom, contenu }. */
  function fichier(depot = localStorage) { const r = lire(depot); return { nom: `cap-tempete-stats-${r.carnet}.json`, contenu: JSON.stringify(paquet(r, r.combats, PANNES.lire(depot).l)) }; }

  return { CLE, FORMAT, GARDES, REPOS, GENRES, ISSUES, lire, resumer, ajouter, aEnvoyer, paquet, noter, prevoir, partir, retirer, prevenir, nombre, fichier };
})(typeof TELEGRAPHE !== 'undefined' ? TELEGRAPHE : require('./telegraphe.js'), typeof PANNES !== 'undefined' ? PANNES : require('./pannes.js'));
if (typeof module !== 'undefined') module.exports = RELEVE;
