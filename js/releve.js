// Le releve des combats : qui se bat, ou, et comment ca finit, pour equilibrer le jeu d'apres ce que font vraiment les joueurs.
// Rien ne dit qui joue : ni nom, ni adresse, seulement un numero au hasard. Sur le vrai site, il part tout seul et chiffre (telegraphe.js) apres chaque combat ; le joueur est prevenu, et peut le couper. Le jeu ouvert en local n'envoie rien.
// Le tableau de bord est META.html ; tout est explique dans recherche/33-statistiques.md.
var RELEVE = (function (TELEGRAPHE) {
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
  const paquet = (r, combats = r.combats) => ({ format: r.format, carnet: r.carnet, combats });

  /** Note un combat. Une panne ici ne doit jamais gener le jeu : elle se dit dans la console et s'arrete la. */
  function noter(fiche, { depot = localStorage, accord = false, poster } = {}) {
    try { if (!GENRES.includes(fiche.genre)) return null; const r = ajouter(lire(depot), resumer(fiche)); ranger(depot, r); if (accord) prevoir({ depot, poster }); return r; } catch (err) { console.warn('Combat non releve', err); return null; }
  }
  let dernier = -Infinity, attente = 0, enRoute = false;
  /** Envoie des que possible, sans jamais appeler les relais plus d'une fois par REPOS. */
  function prevoir({ depot = localStorage, poster = TELEGRAPHE.poster } = {}) {
    if (attente || enRoute || !aEnvoyer(lire(depot)).length) return;
    attente = setTimeout(async () => { attente = 0; enRoute = true; dernier = Date.now(); try { await partir(depot, poster); } catch (err) { console.warn('Statistiques non envoyees', err); } enRoute = false; }, Math.max(0, dernier + REPOS - Date.now()));
  }
  /** Envoie tout le releve. S'il n'arrive pas, tout reste a envoyer : ce sera au prochain combat. */
  async function partir(depot, poster) { const r = lire(depot), l = aEnvoyer(r); if (!l.length || !(await poster(paquet(r)))) return false; const suite = lire(depot); return ranger(depot, { ...suite, envoyes: Math.max(suite.envoyes, l[l.length - 1].n) }); }
  /** Le joueur ne veut plus : on retire ce qui etait parti, et tout redevient « a envoyer ». */
  async function retirer({ depot = localStorage, effacer = TELEGRAPHE.effacer } = {}) { clearTimeout(attente); attente = 0; const r = lire(depot); if (!r.envoyes) return false; ranger(depot, { ...r, envoyes: 0 }); return effacer(r.carnet); }

  /** Previent une seule fois, avant le premier envoi. repondre(oui) garde le choix, qui se change dans les reglages. */
  function prevenir({ el, dans, repondre }) {
    const fin = (oui) => () => { boite.remove(); repondre(oui); }, boite = el('aside', { classe: 'nouveaute', role: 'region', 'aria-label': 'Statistiques' }, el('b', {}, 'Tes combats aident à équilibrer le jeu'), el('p', {}, 'Tes équipes et tes résultats partent à l\'auteur du jeu, chiffrés, avec un numéro au hasard. Ni nom, ni adresse. Ça se coupe dans les réglages.'),
      el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: fin(true) }, 'Compris'), el('button', { clic: fin(false) }, 'Ne pas partager'))); dans().append(boite); return boite;
  }

  const nombre = (depot = localStorage) => lire(depot).combats.length;
  /** Le fichier a donner a l'auteur du jeu : { nom, contenu }. */
  function fichier(depot = localStorage) { const r = lire(depot); return { nom: `cap-tempete-stats-${r.carnet}.json`, contenu: JSON.stringify(paquet(r)) }; }

  return { CLE, FORMAT, GARDES, REPOS, GENRES, ISSUES, lire, resumer, ajouter, aEnvoyer, paquet, noter, prevoir, partir, retirer, prevenir, nombre, fichier };
})(typeof TELEGRAPHE !== 'undefined' ? TELEGRAPHE : require('./telegraphe.js'));
if (typeof module !== 'undefined') module.exports = RELEVE;
