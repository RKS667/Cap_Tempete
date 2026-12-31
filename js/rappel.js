// « Ou en etions-nous ? » : ce qui vient d'arriver dans la grande histoire, et la question restee ouverte. Dit une fois, a la reprise d'une partie. Fonctions pures.
var RAPPEL = (function (SAGA, CONTREES) {
  'use strict';

  const TITRE = 'Où en étions-nous ?', HISTOIRE = 'histoire';
  /** Par lieu fini : ce que l'on ne sait toujours pas en le quittant. Une ile encore sans question ne dit que son bilan. */
  const QUESTIONS = {
    ancres: 'Morgan doit son grade à la capture du pirate Kuro. Un exploit que personne n\'a vu.',
    tonneaux: 'Et pourquoi Nami compte-t-elle « encore sept millions » ?',
    carillon: 'Et que se passe-t-il donc sur Grand Line, pour que tout le monde en ait si peur ?',
    baratie: 'Pourquoi Nami, qui déteste les pirates, obéit-elle à Arlong ?',
    semaphore: 'Roger est mort là-bas, en souriant. Personne ne sait pourquoi.',
    lanterne: 'Et l\'homme le plus recherché du monde t\'a aidé. Pourquoi ?',
    cratere: 'Qui croira une princesse contre un héros ? Et Nami est malade : il faut un médecin, vite.',
    salines: 'Roger avait un « D. » dans son nom, et le Gouvernement l\'a effacé. Pourquoi ?',
    sablier: 'Qui a effacé cent ans d\'histoire ? Et qu\'y a-t-il d\'écrit sur ces pierres ?',
    coques: 'Où est passée l\'autre moitié de l\'île ? Et que prépare Barbe Noire, l\'homme que cherche Ace ?',
    voliere: 'Roger est venu au ciel, et il écrivait la langue des ponéglyphes. Qui la lui a apprise ?',
    serre: 'Pourquoi le Gouvernement a-t-il si peur de ces pierres ? Qu\'est-ce qu\'elles racontent ?',
    citadelle: 'Un royaume effacé des livres, et le Gouvernement qui naît juste après. Que s\'est-il passé ?',
    brumes: 'Pourquoi Kuma a-t-il désobéi ? Et pourquoi le papier d\'Ace a-t-il commencé à brûler ?',
    ambrelune: 'Pourquoi Kuma vous a-t-il séparés, au lieu de vous tuer ? Et où sont tes amis ?',
    treille: 'Pourquoi le Gouvernement veut-il tuer Ace devant le monde entier ?',
    gueule: 'Que cherchait Barbe Noire, tout au fond de la prison ?',
    bastion: 'Le trésor de Roger existe. Alors pourquoi le Gouvernement en a-t-il si peur ?',
    miroirs: 'Qui était Joy Boy, et pourquoi n\'a-t-il pas pu tenir sa promesse ?',
    golfe: 'Doflamingo est roi, corsaire et trafiquant. Pourquoi le Gouvernement le laisse-t-il faire ?',
    marche: 'Les « D », ennemis des dieux ? Et quel secret connaît Doflamingo ?',
    plateau: 'Où est la pierre rouge qui a disparu ? Et qu\'y avait-il dans la petite boîte ?',
    fonderie: 'Il manque encore deux pierres rouges. L\'une est chez Kaido. Et l\'autre ?',
    quilles: '« Quelqu\'un va revenir », disait Oden. Qui ? Et pourquoi faut-il lui ouvrir les portes de Wano ?',
    forge: 'Que s\'est-il passé, il y a huit cents ans ? Et qui a planté un couteau dans ta photo ?',
    balise: 'Qui a le pouvoir de faire monter la mer ? Et que veut dire ce « D », caché dans certains noms ?',
  };

  const bilanDe = (ile) => { const q = (CONTREES.lire(ile).quetes || []).find((x) => x.cle === HISTOIRE); return q ? q.bilan : ''; };
  /** { titre, texte }, ou null : histoire pas commencee, ou finie. */
  function de(p) {
    const vecues = SAGA.ILES.filter((id) => p.gagnees.includes(id)); if (!vecues.length || vecues.length === SAGA.ILES.length) return null;
    const derniere = vecues[vecues.length - 1], texte = [bilanDe(derniere), QUESTIONS[derniere]].filter(Boolean).join(' ');
    return texte ? { titre: TITRE, texte } : null;
  }

  return { TITRE, QUESTIONS, de };
})(typeof module !== 'undefined' ? require('./saga.js') : SAGA, typeof module !== 'undefined' ? require('./contrees.js') : CONTREES);
if (typeof module !== 'undefined') module.exports = RAPPEL;
