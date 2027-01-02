// Ce que chaque attaque a de propre a son auteur. signatures_allies.js et signatures_monde.js le disent en une ligne par personnage, avec les mots de vfx_phrases.js ; ici, on en fait une mise en scene, au format de gestes.js.
var SIGNATURES = (function (D, PHRASES, VFX, TEXTES) {
  'use strict';

  /** { zoro_1: [mot, ...], ... } */
  const LISTE = Object.fromEntries(TEXTES.join('\n').split('\n').map((l) => l.trim()).filter(Boolean).flatMap((l) => {
    const [, id, ton, reste] = /^(\S+) ([a-z]+);(.*)$/.exec(l); return reste.split(';').map((a) => { const [cle, ...mots] = a.trim().split(/\s+/); return [`${id}_${cle}`, mots.map((mot) => PHRASES.lire(mot, ton, `${id}_${cle}`))]; });
  }));

  const IMPACT_VOL = 210; // ce qui voyage doit avoir le temps de se voir
  const CHOCS = /^(coup|coupFort|lame|grande_lame|roche|seisme|explosion)@/;
  const CONTACTS = new Set(['impact', 'nova', 'expl', 'choc', 'taille', 'revers', 'coupes', 'brise', 'glace', 'foudre', 'arcs', 'crete', 'fils', 'grav', 'noir', 'feu', 'vague', 'geyser', 'rebond', 'ferraille', 'hydre', 'griffes', 'songe', 'ronces']), MARQUES = new Set(['trace', 'fissure', 'sillon', 'pentacle']), SOULEVE = new Set(['rocs', 'onde', 'fissure', 'vague', 'glace', 'crete', 'fumee', 'expl', 'sillon', 'tambour', 'ferraille']);
  /** Ce que chaque matiere laisse par terre. Les grosses attaques laissent toujours quelque chose ; une technique, seulement si elle brule, gele ou foudroie. */
  const RESTES = { feu: 'braise', lave: 'lave', foudre: 'electro', cristal: 'givre', eau: 'abysse', noir: 'ombre', haki: 'neant', nuee: 'suie', lueur: 'suie' }, MARQUANTES = new Set(['feu', 'lave', 'foudre', 'cristal']), GELENT = new Set(['givre', 'diamant']);

  /** La force d'un coup : 0 leger, 1 technique, 2 grosse attaque. */
  const force = (t, m) => (m.voile || t.cout >= 5 ? 2 : t.cout >= 3 ? 1 : 0);
  /** Le temps qu'il faut a ce qui voyage pour arriver : une vague geante ne traverse pas la scene en un clin d'oeil. */
  const PRESSE = 0.85, trajet = ({ nom }, w) => { const { duree, arrive } = PHRASES.FORMES[nom]; return Math.round(duree[w] * arrive * PRESSE); };
  /** De quoi distinguer deux attaques aux memes mots : l'angle des coupes, le dessin des flammes. */
  const semer = (cle) => [...cle].reduce((n, l) => (n * 31 + l.charCodeAt(0)) % 9973, 11);

  function accompagner(mots, t, w) {
    const plus = [], noms = new Set(mots.map((q) => q.nom)), principal = mots.find((q) => q.lieu !== '=' && q.nom !== 'aura') || mots[0], matiere = VFX.MATIERES[VFX.TONS[principal.ton].m], sol = matiere === 'cristal' && !GELENT.has(principal.ton) ? 'suie' : RESTES[matiere], mot = (texte) => PHRASES.lire(texte, principal.ton, 'accompagnement');
    if (w === 2 && !mots.some((q) => q.lieu === '=' || (q.nom === 'aura' && q.lieu === '@'))) plus.push(mot('aura@'));
    if (!t.puissance) return plus;
    if (!mots.some((q) => CONTACTS.has(q.nom))) plus.push(mot('impact_'));
    if (!mots.some((q) => MARQUES.has(q.nom)) && (w === 2 || (w === 1 && sol !== 'suie' && MARQUANTES.has(matiere)))) plus.push(mot(`trace/${sol}`));
    if (w === 2 && !mots.some((q) => SOULEVE.has(q.nom))) plus.push(mot('onde_/poussiere'));
    return plus;
  }

  /** La mise en scene d'une attaque. m : ses sons, quand elle touche, sa secousse et son voile (gestes.js ou mises.js). */
  function signer(cle, m) {
    const mots = LISTE[cle], t = D.TECHNIQUES[cle]; if (!mots || !t) return { ...m, temps: [] };
    const w = force(t, m), i = Math.max(m.impact, ...mots.filter((q) => PHRASES.voyage(q.nom) && q.nom !== 'sillon').map((q) => (q.retard ? IMPACT_VOL : Math.max(IMPACT_VOL, trajet(q, w))))), retard = i - m.impact, tard = (quand) => quand >= m.impact * 0.4;
    const x = { i, w, tour: t.forme === 'tour' || t.forme === 'cri', ligne: t.forme === 'ligne', seme: semer(cle), ...(['cible', 'permute'].includes(t.forme) ? { cases: 1 } : {}) };
    return { ...m, impact: i, sons: m.sons.map((s) => { const [nom, q] = s.split('@'), quand = Number(q); return retard && (quand > 0 ? tard(quand) : m.sons.length === 1 && CHOCS.test(s)) ? `${nom}@${quand + retard}` : s; }), temps: [...mots, ...accompagner(mots, t, w)].map((mot, rang) => PHRASES.dire(mot, x, rang)) };
  }

  return { LISTE, signer };
})(typeof DONNEES !== 'undefined' ? DONNEES : require('./donnees.js'), typeof VFX_PHRASES !== 'undefined' ? VFX_PHRASES : require('./vfx_phrases.js'), typeof VFX !== 'undefined' ? VFX : require('./vfx.js'), [typeof SIGNATURES_ALLIES !== 'undefined' ? SIGNATURES_ALLIES : require('./signatures_allies.js'), typeof SIGNATURES_MONDE !== 'undefined' ? SIGNATURES_MONDE : require('./signatures_monde.js')]);
if (typeof module !== 'undefined') module.exports = SIGNATURES;
