// Le releve des combats : qui se bat, ou, et comment ca finit, pour equilibrer le jeu d'apres ce que font vraiment les joueurs.
// Rien ne dit qui joue. Tout reste dans le navigateur ; le joueur peut en faire un fichier (reglages), et l'envoi automatique n'existe que si ADRESSE est remplie et qu'il a dit oui.
// Le rapport se lit avec recherche/outils/meta.cjs ; l'adresse se cree en suivant recherche/33-statistiques.md.
var RELEVE = (function () {
  'use strict';

  const ADRESSE = ''; // ou envoyer : l'adresse « exec » d'un script Google Apps. Vide : aucun envoi. publier.py l'ajoute a ce que la page a le droit de joindre.
  const CLE = 'localgameop.releve.v1', FORMAT = 1, GARDES = 400, PAQUET = 5, GENRES = ['chef', 'bande', 'navire', 'amiral', 'bete', 'chasse', 'donjon', 'entrainement', 'classe'], ISSUES = ['victoire', 'defaite', 'abandon', 'nul'];
  const neuf = () => ({ format: FORMAT, carnet: Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => (n % 36).toString(36)).join(''), total: 0, envoyes: 0, combats: [] }); // carnet : un numero au hasard, pour ne pas compter deux fois le meme joueur
  const correct = (r) => Boolean(r) && r.format === FORMAT && /^[0-9a-z]{5}$/.test(r.carnet) && Number.isInteger(r.total) && Number.isInteger(r.envoyes) && Array.isArray(r.combats);

  function lire(depot) { try { const r = JSON.parse(depot.getItem(CLE)); return correct(r) ? r : neuf(); } catch (err) { console.warn('Releve illisible, on repart de zero', err); return neuf(); } }
  function ranger(depot, r) { try { depot.setItem(CLE, JSON.stringify(r)); return true; } catch (err) { console.warn('Releve non enregistre', err); return false; } }

  /**
   * Un combat fini, en peu de mots. joueurs : ceux qu'on a engages ({ id, niveau, stade, grade, forme }). r : ce que rend COMBAT.lancer.
   * equipe : [id, niveau, evolutions, promotions, forme, debout a la fin, { technique: fois }].
   */
  function resumer({ genre, lieu, joueurs, ennemis, difficulte, version, r }) {
    const siens = r.etat.unites.filter((u) => u.camp === (r.camp || 'joueur'));
    return { genre, lieu, difficulte, version: version || 'locale', issue: r.issue, auto: Boolean(r.seuls), manches: r.etat.manche, face: Math.max(...ennemis.map((m) => m.niveau)), equipe: joueurs.map((m, k) => { const u = siens[k]; return [m.id, m.niveau, m.stade || 0, m.grade || 0, m.forme || null, Boolean(u && u.pv > 0), u ? { ...u.faites } : {}]; }) };
  }
  /** Le releve avec ce combat en plus. n : son rang, qui ne revient jamais. */
  const ajouter = (r, combat) => ({ ...r, total: r.total + 1, combats: [...r.combats, { n: r.total + 1, ...combat }].slice(-GARDES) });
  const aEnvoyer = (r) => r.combats.filter((c) => c.n > r.envoyes);
  const paquet = (r, combats = r.combats) => ({ format: r.format, carnet: r.carnet, combats });

  /** Note un combat. Une panne ici ne doit jamais gener le jeu : elle se dit dans la console et s'arrete la. */
  function noter(fiche, { depot = localStorage, accord = false, poster = envoyer } = {}) {
    try { if (!GENRES.includes(fiche.genre)) return null; const r = ajouter(lire(depot), resumer(fiche)); ranger(depot, r); if (accord && aEnvoyer(r).length >= PAQUET) partir(depot, poster); return r; } catch (err) { console.warn('Combat non releve', err); return null; }
  }
  /** Envoie ce qui ne l'est pas encore. Si ca echoue, tout reste a envoyer. */
  async function partir(depot, poster) { const r = lire(depot), l = aEnvoyer(r); if (!l.length || !(await poster(paquet(r, l)))) return false; const suite = lire(depot); return ranger(depot, { ...suite, envoyes: Math.max(suite.envoyes, l[l.length - 1].n) }); }
  async function envoyer(p) { if (!ADRESSE) return false; try { await fetch(ADRESSE, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', body: JSON.stringify(p) }); return true; } catch (err) { console.warn('Statistiques non envoyees', err); return false; } }

  /** La question, une seule fois, et seulement si l'envoi existe. repondre(oui) garde le choix, qui se change dans les reglages. */
  function demander({ el, dans, repondre }) {
    const fin = (oui) => () => { boite.remove(); repondre(oui); }, boite = el('aside', { classe: 'nouveaute', role: 'region', 'aria-label': 'Statistiques' }, el('b', {}, 'Aider à équilibrer le jeu ?'), el('p', {}, 'Tes équipes et tes résultats de combat partiraient à l\'auteur du jeu, avec un numéro au hasard. Ni nom, ni adresse. Tu peux changer d\'avis dans les réglages.'),
      el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: fin(true) }, 'D\'accord'), el('button', { clic: fin(false) }, 'Non merci'))); dans().append(boite); return boite;
  }

  const nombre = (depot = localStorage) => lire(depot).combats.length;
  /** Le fichier a donner a l'auteur du jeu : { nom, contenu }. */
  function fichier(depot = localStorage) { const r = lire(depot); return { nom: `cap-tempete-stats-${r.carnet}.json`, contenu: JSON.stringify(paquet(r)) }; }

  return { ADRESSE, CLE, FORMAT, GARDES, PAQUET, GENRES, ISSUES, lire, resumer, ajouter, aEnvoyer, paquet, noter, partir, demander, nombre, fichier };
})();
if (typeof module !== 'undefined') module.exports = RELEVE;
