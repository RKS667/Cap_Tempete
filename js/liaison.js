// La liaison avec Claude : chaque note part au relais du PC (recherche/outils/relais_notes.cjs), s'il est ouvert. Sinon elle attend dans le jeu. Au retour, on apprend ce que Claude a repondu.
var LIAISON = (function () {
  'use strict';

  const PORTE = 'notes/relais.js', PATIENCE = 5000;
  const EN_LIGNE = typeof location !== 'undefined' && /^https?:$/.test(location.protocol); // le relais n'existe que sur le PC de l'auteur

  /** Le port et la cle du relais, poses dans le dossier du jeu, ou null s'il est ferme. Relus a chaque fois : ils changent a chaque lancement. */
  function chercher() {
    return new Promise((ok) => {
      const s = document.createElement('script'), rendre = (r) => { s.remove(); window.RELAIS = undefined; ok(r); }; s.src = `${PORTE}?${Date.now()}`;
      s.onload = () => rendre(window.RELAIS && Number.isInteger(window.RELAIS.port) ? { ...window.RELAIS } : null); s.onerror = () => rendre(null); document.head.append(s);
    });
  }
  async function demander({ port, cle }, chemin, note) {
    const r = await fetch(`http://127.0.0.1:${port}${chemin}`, { method: note ? 'POST' : 'GET', headers: { 'x-cle': cle, ...(note ? { 'content-type': 'application/json' } : {}) }, body: note ? JSON.stringify(note) : undefined, signal: AbortSignal.timeout(PATIENCE) });
    if (!r.ok) throw new Error(`le relais répond ${r.status}`); return r.json();
  }

  /** Fait passer ces notes. Rend { ouvert, recues : les numeros arrives, reponses : { numero: la phrase de Claude } }. */
  async function passer(notes) {
    const relais = EN_LIGNE ? null : await chercher(), recues = []; if (!relais) return { ouvert: false, recues, reponses: {} };
    try { for (const { vignette, ...note } of notes) { await demander(relais, '/note', note); recues.push(note.id); } return { ouvert: true, recues, reponses: await demander(relais, '/reponses') }; } catch (err) { console.info('Relais injoignable', err.message); return { ouvert: false, recues, reponses: {} }; }
  }

  return { passer };
})();
if (typeof module !== 'undefined') module.exports = LIAISON;
