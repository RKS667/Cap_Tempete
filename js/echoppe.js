// La fenetre d'une boutique de grande ville : le marchand, ses articles, et pour qui. Les regles sont dans boutiques.js ; qui tient la boutique, dans la fiche de la ville (cadastre.js).
var ECHOPPE = (function (D, P, BOUTIQUES, EMPLETTES, EVOLUTIONS, EXPLOITS, FESTIN, AURA_OMBRE, CADASTRE) {
  'use strict';

  const VIOLET = 258; // la teinte de l'icone d'aura, en degres
  /** Les icones, dans l'ordre de la bande assets/interface/etal.png (recherche/outils/etal_icones.py). */
  const ICONES = 'viande brochette bol bouteille chope tasse gateau beignet glace bonbon fiole bottes gants etoffe lame bouclier masque bulle fleur charme rune aura sillage amulette parchemin bourse tonneau livre'.split(' ');
  /** L'icone d'aura est violette : de combien tourner ses couleurs, et les aviver, pour qu'elle prenne cette teinte. */
  function virer(teinte) { const [r, v, b] = [1, 3, 5].map((i) => parseInt(teinte.slice(i, i + 2), 16) / 255), haut = Math.max(r, v, b), e = haut - Math.min(r, v, b), h = !e ? 0 : haut === r ? ((v - b) / e + 6) % 6 : haut === v ? (b - r) / e + 2 : (r - v) / e + 4; return `hue-rotate(${Math.round(h * 60 - VIOLET)}deg) saturate(${(0.25 + 1.1 * e).toFixed(2)})`; }
  const nomDe = (id) => D.PERSOS[id].nom, berrys = (n) => n.toLocaleString('fr-FR');

  /** Ce qui vaut pour chaque genre d'article, dit une fois, au-dessus de la liste. */
  const REGLE = {
    bonus: 'Un seul bonus à la fois par personne. Sans effet au Classé.', passif: 'Pour qui n\'a pas de passif à lui. Sans effet au Classé.',
    lecon: 'Une attaque de plus dans tous ses combats, sauf au Classé. Une leçon à la fois.', equipage: 'Tout le bord en profite, où que tu sois. Une seule tournée à la fois.',
  };
  const ACCUEIL = { table: 'Un plat pour une personne, ou de quoi régaler tout le bord. Douze heures, ou un jour entier.', atelier: 'De quoi mieux frapper ou mieux encaisser, et une attaque à apprendre pour un jour.', parure: 'Un passif pour un jour, à qui n\'en a pas. L\'aura et le sillage, eux, sont à toi pour toujours.', passage: 'Ces caisses viennent d\'autres îles, au prix de là-bas. Le marchand ne reste jamais longtemps.' };
  /** D'ou vient un arrivage, en deux mots : la place manque sur une carte. */
  const PORTS = { lanterne: 'de Loguetown', sablier: 'de Nanohana', serre: 'de Water Seven', ambrelune: 'de Sabaody', marche: 'de Dressrosa', miroirs: 'de Ryugu', fonderie: 'de Whole Cake', quilles: 'de Wano', col: 'd\'Elbaf' };

  /**
   * @param {string} adresse « lanterne/table »
   * @param {{ el: Function, vignette: Function, lire: () => object, changer: (p: object) => void, jouer: (son: string) => void }} outils
   * @returns {Promise<void>} quand on sort
   */
  function ouvrir(adresse, { el, vignette, lire, changer, jouer }) {
    return new Promise((fini) => {
      const { ville, genre } = BOUTIQUES.lire(adresse), { nom, marchand, vend } = CADASTRE.echoppe(adresse); let choisi = null, mot = vend, defile = 0, heures = EMPLETTES.DUREES[0];
      const d = el('dialog', { classe: 'echoppe', 'data-ville': ville, 'aria-label': nom }), icone = (a) => { const i = el('i', { classe: 'etal-ico', 'aria-hidden': 'true', style: `--n: ${ICONES.indexOf(a.icone)}` }); if (a.teinte) i.style.filter = `${virer(a.teinte)} drop-shadow(0 4px 0 rgba(0, 0, 0, .3))`; return i; };
      const portrait = (m, l, h, teinte) => AURA_OMBRE.parer(el, vignette(EVOLUTIONS.image(m), l, h), teinte), article = () => BOUTIQUES.article(lire(), adresse, choisi);
      const cher = (n) => (lire().ecus < n ? ' cher' : ''), prixDe = (a) => (a.eue ? el('small', { classe: 'eue' }, 'Déjà à toi') : a.offres ? el('small', { classe: `etal-prix${cher(a.prix)}` }, `${a.offres[1] ? 'Dès' : `${a.offres[0].heures} h :`} ${berrys(a.prix)} berrys`) : el('small', { classe: `etal-prix${cher(a.prix)}` }, `${berrys(a.prix)} berrys`));
      const dureeDe = (a) => (BOUTIQUES.offreDe(a, heures) ? heures : a.offres.at(-1).heures);

      const carte = (a) => el('button', { classe: `etal-carte${choisi === a.cle ? ' choisie' : ''}`, 'aria-pressed': String(choisi === a.cle), 'data-article': a.cle, clic: () => { choisi = a.cle; mot = null; montrer(`[data-article="${a.cle}"]`); } }, icone(a), el('span', {}, el('b', {}, a.nom), el('span', { classe: 'etal-effet' }, a.effet), el('span', { classe: 'etal-bas' }, prixDe(a), a.venu ? el('small', { classe: 'etal-venu' }, `Venu ${PORTS[a.venu]}`) : null)));
      /** Ce qui reste a l'etalage, et pour combien de temps. Chez le marchand de passage, c'est lui qui s'en va. */
      const roule = () => { const t = BOUTIQUES.change(lire(), adresse), part = genre === BOUTIQUES.PASSAGE; return el('span', { classe: 'etal-tour' }, t ? `${part ? 'Il repart' : 'Du nouveau'} dans ${t}` : part ? 'Il remballe déjà' : 'Du nouveau à ta prochaine visite'); };
      /** Pour combien de temps : un bouton par duree, avec son prix. */
      const durees = (a) => el('div', { classe: 'etal-durees', role: 'group', 'aria-label': 'Pour combien de temps' }, ...a.offres.map((o) => el('button', { 'data-heures': String(o.heures), classe: dureeDe(a) === o.heures ? 'choisie' : '', 'aria-pressed': String(dureeDe(a) === o.heures), clic: () => { heures = o.heures; jouer('clic'); montrer(`[data-heures="${o.heures}"]`); } }, el('b', {}, `${o.heures} h`), el('small', { classe: `etal-prix${cher(o.prix)}` }, `${berrys(o.prix)} berrys`))));
      const manque = (a) => BOUTIQUES.offreDe(a, dureeDe(a)).prix - lire().ecus;
      /** Un bonus, un passif, une lecon : on choisit qui le prend. On peut en servir plusieurs a la suite. */
      function servir(a) {
        const p = lire(), h = dureeDe(a), riche = manque(a) <= 0, l = FESTIN.ranger(p, BOUTIQUES.pourQui(p, a));
        return [el('h3', {}, riche ? 'Pour qui ?' : `Il te manque ${berrys(manque(a))} berrys`), el('p', {}, REGLE[a.sorte]), durees(a), l.length ? null : el('p', { classe: 'etal-mot' }, 'Tout ton équipage a déjà un passif à lui.'),
          el('ul', { classe: 'etal-gens' }, ...l.map((m) => { const la = EMPLETTES.actif(m, a.sorte); return el('li', {}, el('button', { 'data-pour': m.id, disabled: !riche || BOUTIQUES.inutile(la, a.cle, h), clic: () => { changer(BOUTIQUES.servir(lire(), adresse, a.cle, m.id, h)); jouer('piece'); mot = `${nomDe(m.id)}, pour ${h} h : ${a.effet}`; montrer(`[data-pour="${m.id}"]`); } }, portrait(m, 58, 56), el('b', {}, nomDe(m.id)), el('small', { classe: la ? 'porte' : '' }, la ? `${EMPLETTES.lire(la.cle).nom}, ${EMPLETTES.temps(la)}` : `niv. ${m.niveau}`))); }))];
      }
      /** De quoi regaler tout le bord. */
      function regaler(a) {
        const p = lire(), h = dureeDe(a), la = EMPLETTES.aubaine(p), riche = manque(a) <= 0, deja = BOUTIQUES.inutile(la, a.cle, h);
        const payer = () => { changer(BOUTIQUES.regaler(lire(), adresse, a.cle, h)); jouer('piece'); mot = `C'est parti pour ${h} h ! ${a.effet}`; montrer('.etal-payer, [data-heures].choisie'); };
        return [el('h3', {}, 'Pour tout le bord'), el('p', {}, REGLE.equipage), durees(a), el('p', { classe: 'etal-mot' }, la ? `En ce moment : ${EMPLETTES.lire(la.cle).nom}, encore ${EMPLETTES.temps(la)}. ${EMPLETTES.dire(la.cle)}` : a.effet), el('button', { classe: 'principal etal-payer', disabled: !riche || deja, clic: payer }, deja ? 'Déjà servi' : riche ? `Offrir, ${berrys(BOUTIQUES.offreDe(a, h).prix)} berrys` : `Il te manque ${berrys(manque(a))} berrys`)];
      }
      /** Une parure : on l'achete une fois, puis on choisit qui la porte. */
      function parer(a) {
        const p = lire(), riche = p.ecus >= a.prix, payer = () => { changer(BOUTIQUES.acheter(lire(), adresse, a.cle)); jouer('piece'); mot = a.sorte === 'aura' ? 'Elle est à toi, pour toujours. Elle ira bien à toute l\'équipe.' : 'Ton navire laisse déjà ce sillage derrière lui.'; montrer('.etal-gens button, .etal-payer, [data-article].choisie'); };
        const acheter = a.eue ? null : el('button', { classe: 'principal etal-payer', disabled: !riche, clic: payer }, riche ? `Acheter, ${berrys(a.prix)} berrys` : `Il te manque ${berrys(a.prix - p.ecus)} berrys`);
        if (a.sorte === 'sillage') return [el('div', { classe: 'etal-trace', 'aria-hidden': 'true' }, ...a.tons.flatMap((t, k) => [0, 1, 2].map((r) => { const g = el('i', {}); g.style.background = t; g.style.setProperty('--r', String(k * 3 + r)); return g; }))), acheter, a.eue ? el('p', {}, 'Pour en changer : le chantier naval, page « Couleurs ».') : null];
        const chef = P.membre(p, p.equipe[0]), l = FESTIN.ranger(p, p.equipage);
        return [a.eue ? el('h3', {}, 'Qui la porte ?') : null, a.eue ? el('ul', { classe: 'etal-gens' }, ...l.map((m) => { const mise = EXPLOITS.tenue(p, m.id).couleur === a.cle; return el('li', {}, el('button', { 'data-pour': m.id, 'aria-pressed': String(mise), classe: mise ? 'choisie' : '', clic: () => { changer(BOUTIQUES.parer(lire(), a.cle, m.id)); jouer('clic'); montrer(`[data-pour="${m.id}"]`); } }, vignette(EVOLUTIONS.image(m), 58, 56), el('b', {}, nomDe(m.id)), el('small', {}, mise ? 'La porte' : `niv. ${m.niveau}`))); })) : el('div', { classe: 'etal-essai' }, portrait(chef, 170, 180, a.teinte)), acheter];
      }
      function montrer(viser) {
        const liste = d.querySelector('.etal-gens'); defile = liste ? liste.scrollTop : 0; const l = BOUTIQUES.rayon(lire(), adresse); if (!l.some((x) => x.cle === choisi)) choisi = null; const a = choisi && article();
        d.replaceChildren(el('div', { classe: 'etal-auvent', 'aria-hidden': 'true' }), el('header', {}, el('h2', {}, nom), roule(), el('span', { classe: 'etal-bourse' }, `${berrys(lire().ecus)} berrys`), el('button', { classe: 'etal-sortir', clic: () => d.close() }, 'Sortir')),
          el('div', { classe: 'etal-marchand' }, el('p', { classe: 'etal-bulle', role: 'status' }, mot || (a ? a.texte : vend)), vignette(marchand.id, 250, 280), el('b', {}, marchand.nom)),
          el('div', { classe: `etal-rayon${l.length > 3 ? ' plein' : ''}${l.length > 4 ? ' comble' : ''}` }, ...l.map(carte)), el('div', { classe: 'etal-detail' }, ...(a ? (a.sorte === 'equipage' ? regaler(a) : a.offres ? servir(a) : parer(a)) : [el('p', { classe: 'etal-mot' }, ACCUEIL[genre])]).filter(Boolean)));
        const suite = d.querySelector('.etal-gens'); if (suite) suite.scrollTop = defile; const but = [...d.querySelectorAll(viser)].find((b) => !b.disabled) || d.querySelector('.etal-carte.choisie, .etal-carte'); if (but) but.focus({ preventScroll: true });
      }
      d.addEventListener('close', () => { d.remove(); fini(); }, { once: true }); document.getElementById('cadre').append(d); d.showModal(); montrer('.etal-carte'); jouer('porte');
    });
  }
  return { ICONES, ouvrir };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof PARTIE !== 'undefined' ? PARTIE : require('./partie.js'), typeof BOUTIQUES !== 'undefined' ? BOUTIQUES : require('./boutiques.js'), typeof EMPLETTES !== 'undefined' ? EMPLETTES : require('./emplettes.js'), typeof EVOLUTIONS !== 'undefined' ? EVOLUTIONS : require('./evolutions.js'), typeof EXPLOITS !== 'undefined' ? EXPLOITS : require('./exploits.js'), typeof FESTIN !== 'undefined' ? FESTIN : require('./festin.js'), typeof AURA_OMBRE !== 'undefined' ? AURA_OMBRE : require('./aura_ombre.js'), typeof CADASTRE !== 'undefined' ? CADASTRE : require('./iles/cadastre.js'));
if (typeof module !== 'undefined') module.exports = ECHOPPE;
