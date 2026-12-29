// Fenetre « Comment jouer » : seize pages a gauche, une seule a la fois a droite, et une recherche qui les lit toutes. Les textes sont dans savoir.js, les conseils de combat dans conseils.js.
var AIDE = (function (SAVOIR) {
  'use strict';

  const TEINTES = { '▲': ' aide-plus', '▼': ' aide-moins' }; // les bonus et les malus
  const { themes } = SAVOIR, manette = () => typeof PAD !== 'undefined' && PAD.possible(); // jamais sur un telephone
  /** Commence par « Clavier : flèches » : c'est a cela que les autres commandes, doigt ou manette, la reconnaissent et la remplacent en entier. */
  const CLAVIER = 'Clavier : flèches et Entrée pour viser. Pendant le tour adverse, maintiens Espace pour accélérer : l\'anneau s\'arrête quand même, relâche puis appuie pour parer.';

  /** Ouvre l'aide. options : { annonces, notes }. revoir() : remontre tous les conseils de combat. refaire() : relance le tutoriel, au menu seulement. Promesse tenue a la fermeture. */
  function ouvrir(el, options, revoir, refaire = null) {
    const pages = themes(options.annonces, options.notes, manette()), image = (ico) => el('img', { src: `assets/interface/ico_${ico}.png`, alt: '', draggable: 'false' });
    const regle = ([titre, texte, ico]) => el('div', { classe: ico ? '' : 'sans-ico' + (TEINTES[titre[0]] || '') }, ico ? image(ico) : null, el('dt', {}, titre), el('dd', {}, texte));
    const clavier = (l) => el('ul', { classe: 'aide-touches' }, ...l.map(([touche, effet]) => el('li', {}, el('kbd', {}, touche), effet)));
    const partie = ({ nom, regles = [], touches = [] }) => [nom ? el('h4', {}, nom) : null, regles.length ? el('dl', {}, ...regles.map(regle)) : null, touches.length ? clavier(touches) : null].filter(Boolean);

    const tete = el('header', { classe: 'aide-tete' }), corps = el('div', { classe: 'aide-corps', tabindex: '0', role: 'region' });
    const onglets = pages.map((t, k) => el('button', { 'aria-pressed': 'false', clic: () => { champ.value = ''; montrer(k); } }, image(t.ico), t.nom));
    const champ = el('input', { type: 'search', classe: 'chercher', placeholder: 'Chercher un mot...', 'aria-label': 'Chercher un mot dans toute l\'aide', autocomplete: 'off', spellcheck: 'false' });
    /** ouvert : la page a gauche qui reste enfoncee, -1 pour une recherche. */
    function poser(ouvert, ico, titre, bref, contenu) {
      onglets.forEach((b, n) => b.setAttribute('aria-pressed', String(n === ouvert))); corps.setAttribute('aria-label', titre);
      tete.replaceChildren(image(ico), el('h3', {}, titre), el('p', { role: 'status' }, bref)); corps.replaceChildren(...contenu); corps.scrollTop = 0;
    }
    let derniere = 0;
    function montrer(k) { const t = pages[k]; derniere = k; poser(k, t.ico, t.nom, t.bref, t.parties.flatMap((p) => [...partie(p), ...(p.touches ? [el('p', { classe: 'touches' }, CLAVIER)] : [])])); }
    function chercher() {
      if (!champ.value.trim()) { montrer(derniere); return; } const l = SAVOIR.chercher(pages, champ.value), n = l.reduce((s, t) => s + t.regles.length + t.touches.length, 0);
      poser(-1, 'salle_vigie', `« ${champ.value.trim()} »`, n ? `${n} réponse${n > 1 ? 's' : ''} dans toute l'aide.` : 'Rien là-dessus. Essaie un mot plus court, ou un autre mot.', l.flatMap(partie));
    }
    champ.addEventListener('input', chercher); champ.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || champ.value) e.stopPropagation(); }); // les raccourcis du jeu ne lisent pas ce qu'on ecrit

    const etat = el('span', { role: 'status' }), encore = el('button', { clic: () => { revoir(); encore.disabled = true; etat.textContent = 'Ils reviendront pendant tes prochains combats.'; } }, 'Revoir les conseils de combat');
    const d = el('dialog', { classe: 'aide savoir', 'aria-labelledby': 'aide-titre' }, el('h2', { id: 'aide-titre' }, 'Comment jouer'), champ, el('div', { classe: 'aide-themes', role: 'group', 'aria-label': 'Pages de l\'aide' }, ...onglets), tete, corps,
      el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: () => d.close() }, 'Fermer'), refaire ? el('button', { clic: () => { d.close(); refaire(); } }, 'Refaire le tutoriel') : null, encore, etat));
    montrer(0); document.getElementById('cadre').append(d);
    return new Promise((ok) => { d.addEventListener('close', () => { d.remove(); ok(); }); d.showModal(); onglets[0].focus(); });
  }

  return { themes, ouvrir };
})(typeof SAVOIR !== 'undefined' ? SAVOIR : require('./savoir.js'));
if (typeof module !== 'undefined') module.exports = AIDE;
