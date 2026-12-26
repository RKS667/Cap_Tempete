// L'histoire d'une ile est finie : on met le cap sur la suivante, ou on reste encore un peu. La question, avec une image de la prochaine ile et ce qu'on laisse derriere soi. Les regles sont dans escale.js (suivante, reste).
var PARTANCE = (function () {
  'use strict';

  /** La carte postale de chaque ile du recit : un decor de ses scenes. Une ile sans image montre le capitaine. */
  const VUES = {
    ancres: 'shells_large', tonneaux: 'orange_rue', carillon: 'sirop_manoir', baratie: 'baratie_large', semaphore: 'arlong_parc', lanterne: 'logue_port', cratere: 'jardin_camps', salines: 'drum_chateau', sablier: 'alabasta_port', coques: 'jaya_ville', voliere: 'ciel_plage', serre: 'eau_ville', citadelle: 'enies_porte', brumes: 'bark_gueule',
    ambrelune: 'saba_large', treille: 'lily_large', gueule: 'impel_large', bastion: 'guerre_place', miroirs: 'poisson_rue', golfe: 'punk_rive', marche: 'dress_rue', plateau: 'zou_large', fonderie: 'cake_large', quilles: 'wano_cascade', forge: 'oni_crane', balise: 'egg_large', col: 'elb_large',
  };
  /** Ce qui emporte l'equipage, quand ce n'est pas son navire : dit au-dessus du nom de l'ile suivante. */
  const DEPARTS = { coques: 'Le courant t\'emporte vers le haut. Te laisser porter jusqu\'à', serre: 'Le train sans frein est lancé. Foncer jusqu\'à', ambrelune: 'Tout devient blanc. Te laisser emporter jusqu\'à', treille: 'Le seul navire de l\'île lève l\'ancre. Monter à bord, jusqu\'à', gueule: 'Le navire de guerre vire de bord. Droit sur' }, DEPART = 'Veux-tu mettre le cap sur';

  const pluriel = (n, un, des) => `${n} ${n > 1 ? des : un}`;
  /** Ce qui attend encore ici, en clair : « 2 personnages à recruter, 1 quête en cours et 4 trouvailles », ou rien. */
  function dire({ recrues, quetes, trouvailles }) {
    const l = [[recrues, 'personnage à recruter', 'personnages à recruter'], [quetes, 'quête en cours', 'quêtes en cours'], [trouvailles, 'trouvaille', 'trouvailles']].filter(([n]) => n).map((x) => pluriel(...x));
    return l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0] || '';
  }

  /** @param {{ ici: { id: string, nom: string }, vers: { id: string, nom: string, texte: string }, niveau: number, moyen: number, reste: object }} etape niveau : ceux d'en face ; moyen : ton equipe. @returns {Promise<boolean>} vrai : on part */
  function demander({ ici, vers, niveau, moyen, reste }, { el, vignette, chef }) {
    return new Promise((fini) => {
      let part = false; const vue = VUES[vers.id], attend = dire(reste), oui = el('button', { classe: 'principal', clic: () => { part = true; d.close(); } }, 'Oui, on y va'), non = el('button', { clic: () => d.close() }, 'Non, je reste ici');
      const d = el('dialog', { classe: 'partance', 'aria-label': `Partir pour ${vers.nom} ?` },
        el('div', { classe: 'partance-vue' + (vue ? '' : ' nue'), 'aria-hidden': 'true' }, vue ? el('img', { src: `assets/scenes/${vue}.jpg`, alt: '' }) : vignette(chef, 420, 420)),
        el('div', { classe: 'partance-mots' }, el('p', { classe: 'partance-titre' }, DEPARTS[ici.id] || DEPART), el('h2', {}, `${vers.nom} ?`), el('p', {}, vers.texte), niveau > moyen + 1 ? el('p', { classe: 'attention' }, `Là-bas, ils sont de niveau ${niveau}. Ton équipe est de niveau ${moyen}.`) : null,
          el('div', { classe: 'rangee' }, oui, non), el('p', { classe: 'partance-reste' }, attend ? el('b', {}, `Il reste ici : ${attend}. `) : 'Tu as tout vu ici. ', 'Tu pourras revenir quand tu veux.')));
      d.addEventListener('close', () => { d.remove(); fini(part); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); oui.focus();
    });
  }
  return { VUES, DEPARTS, dire, demander };
})();
if (typeof module !== 'undefined') module.exports = PARTANCE;
