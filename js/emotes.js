// Les emotes du duel classe : une petite image au-dessus d'un combattant, pour rire, narguer ou saluer. Rien que des images : personne n'ecrit rien a personne.
// Les images : recherche/outils/emotes.py, dans l'ordre de LISTE. rang : le rang du classe a avoir atteint une fois.
var EMOTES = (function (SONS) {
  'use strict';

  const LISTE = [
    { cle: 'rire', nom: 'Rire', rang: 0 }, { cle: 'colere', nom: 'Colère', rang: 0 }, { cle: 'peur', nom: 'Peur', rang: 0 }, { cle: 'coeur', nom: 'Cœur', rang: 0 }, { cle: 'chapeau', nom: 'Coup de chapeau', rang: 0 }, { cle: 'chope', nom: 'À la tienne', rang: 0 }, { cle: 'question', nom: 'Hein ?', rang: 0 }, { cle: 'dodo', nom: 'Dodo', rang: 0 },
    { cle: 'viande', nom: 'De la viande !', rang: 1 }, { cle: 'flamme', nom: 'En feu', rang: 2 }, { cle: 'pouce', nom: 'Bien joué', rang: 3 }, { cle: 'larmes', nom: 'Grosses larmes', rang: 4 }, { cle: 'haki', nom: 'Haki', rang: 5 }, { cle: 'couronne', nom: 'Couronne', rang: 6 },
  ];
  const DUREE = 2400, REPOS = 2500, SOUFFLE = [900, 2200], REPOND = 0.7; // en ms : une bulle, le temps entre deux emotes, et ce que l'ordinateur attend avant de repondre ; REPOND : la part des fois ou il repond
  const REPONSES = { rire: ['colere', 'rire'], colere: ['rire', 'dodo'], peur: ['rire', 'coeur'], coeur: ['coeur', 'question'], chapeau: ['chapeau'], chope: ['chope'], question: ['question', 'rire'], dodo: ['colere'], viande: ['coeur', 'chope'], flamme: ['peur', 'flamme'], pouce: ['pouce', 'chapeau'], larmes: ['rire', 'coeur'], haki: ['peur', 'colere'], couronne: ['chapeau', 'colere'] };
  const rangDe = (cle) => LISTE.findIndex((e) => e.cle === cle), connue = (cle) => typeof cle === 'string' && rangDe(cle) >= 0, permises = (rang) => LISTE.filter((e) => e.rang <= rang);
  /** Ce que l'ordinateur repond, ou null. des() : un nombre de 0 a 1. */
  const repondre = (cle, des = Math.random) => (des() < REPOND ? REPONSES[cle][Math.floor(des() * REPONSES[cle].length)] : null);
  let coupees = false; // celles d'en face : le choix tient jusqu'a la fermeture du jeu

  /** L'image d'une emote. */
  function image(el, cle, classe = '') { const n = el('i', `emote ${classe}`); n.style.setProperty('--case', String(rangDe(cle))); n.setAttribute('aria-hidden', 'true'); return n; }

  /**
   * Le bouton et son tiroir. outils : { noeud(balise, classe, texte), cadre : ou flottent les bulles, tete(uid), qui(mien) : l'uid de celui qui la porte, rang : le plus haut atteint, envoyer(cle), ordinateur : vrai s'il joue en face, signal }.
   * Rend { noeud, recevoir(cle), basculer() }.
   */
  function creer({ noeud: el, cadre, tete, qui, rang, envoyer, ordinateur, signal }) {
    const boite = el('div', 'emotes'), b = el('button', 'petit emotes-bouton'), tiroir = el('div', 'emotes-tiroir'), bulles = new Map(); let derniere = -Infinity, recue = -Infinity;
    b.type = 'button'; b.title = 'Émotes (E)'; b.setAttribute('aria-label', 'Émotes'); b.append(image(el, 'rire', 'petite')); tiroir.hidden = true; tiroir.setAttribute('role', 'group'); tiroir.setAttribute('aria-label', 'Émotes');
    const montrerTiroir = (oui) => { tiroir.hidden = !oui; b.setAttribute('aria-expanded', String(oui)); }; montrerTiroir(false);
    /** Une bulle au-dessus de celui qui parle ; elle le suit tant qu'elle dure. */
    function bulle(mien, cle) {
      const uid = qui(mien); if (!uid || signal.aborted) return; if (bulles.has(mien)) bulles.get(mien)(); const n = el('div', `emote-bulle${mien ? '' : ' eux'}`), debut = performance.now(); n.append(image(el, cle)); n.setAttribute('role', 'img'); n.setAttribute('aria-label', LISTE[rangDe(cle)].nom); cadre.append(n);
      const finir = () => { n.remove(); if (bulles.get(mien) === finir) bulles.delete(mien); }; bulles.set(mien, finir);
      const suivre = () => { if (!n.isConnected) return; if (signal.aborted || performance.now() - debut > DUREE) { finir(); return; } const q = tete(uid); n.style.left = `${Math.round(Math.min(1240, Math.max(40, q.x)))}px`; n.style.top = `${Math.round(Math.max(150, q.y - q.h))}px`; requestAnimationFrame(suivre); }; suivre(); SONS.jouer(mien ? 'pas' : 'clic');
    }
    function lancer(cle) {
      const la = performance.now(); if (la - derniere < REPOS) return; derniere = la; montrerTiroir(false); bulle(true, cle); envoyer(cle); boite.classList.add('repos'); setTimeout(() => boite.classList.remove('repos'), REPOS);
      const r = ordinateur ? repondre(cle) : null; if (r) setTimeout(() => recevoir(r), SOUFFLE[0] + Math.random() * (SOUFFLE[1] - SOUFFLE[0]));
    }
    /** Une emote venue d'en face. Trop rapprochees, ou inconnues, elles sont ignorees. */
    function recevoir(cle) { const la = performance.now(); if (coupees || !connue(cle) || la - recue < REPOS / 2) return; recue = la; bulle(false, cle); }
    const grille = el('div', 'emotes-grille'); LISTE.forEach((e) => { const oui = e.rang <= rang, x = el('button', 'nu emote-choix'); x.type = 'button'; x.disabled = !oui; x.title = oui ? e.nom : 'Encore fermée : monte en classé'; x.setAttribute('aria-label', e.nom); x.append(image(el, e.cle)); x.addEventListener('click', () => lancer(e.cle)); grille.append(x); });
    const couper = el('button', 'petit emotes-couper', ''), dire = () => { couper.textContent = coupees ? 'Voir les siennes' : 'Couper les siennes'; couper.setAttribute('aria-pressed', String(coupees)); }; couper.type = 'button'; couper.addEventListener('click', () => { coupees = !coupees; if (coupees && bulles.has(false)) bulles.get(false)(); dire(); }); dire(); tiroir.append(grille, couper);
    const basculer = () => montrerTiroir(tiroir.hidden); b.addEventListener('click', basculer); document.addEventListener('pointerdown', (ev) => { if (!tiroir.hidden && !boite.contains(ev.target)) montrerTiroir(false); }, { signal }); boite.append(b, tiroir);
    return { noeud: boite, recevoir, basculer };
  }

  return { LISTE, REPONSES, connue, permises, repondre, image, creer };
})(typeof SONS !== 'undefined' ? SONS : null);
if (typeof module !== 'undefined') module.exports = EMOTES;
