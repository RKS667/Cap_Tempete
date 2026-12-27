// Les talents de chacun : cinq paliers, deux choix par palier, et aucun arbre pareil. Pour en changer un, c'est ici. Les deux derniers paliers, niveaux 55 et 70 : js/gens/sommets1.js et sommets2.js.
// Le texte affiche se deduit de l'effet, voir dons.js : il ne peut donc jamais mentir.
// Les noms viennent des techniques, des armes et de la vie de chaque personnage ; les soldats sans nom ont des noms inventes.
var TALENTS = (function (GENS) {
  'use strict';

  const t = (nom, effet) => ({ nom, effet });
  /** Regle de degats : `facteur` quand la condition est remplie, voir CONDITIONS dans bonus.js. */
  const si = (condition, facteur, plus) => ({ si: condition, facteur, ...plus });
  const MARINE = ['marine_recrue', 'marine_sabreur', 'smoker', 'garp', 'sengoku', 'akainu', ...GENS.marins];
  const PIRATES = ['pirate_recrue', 'pirate_tireur', 'hache', 'arbalete', 'revolutionnaire', 'luffy', 'zoro', 'nami', 'prince', 'bellamy', 'crocodile', 'ace', 'law', 'marco', 'katakuri', 'mihawk', 'shanks', 'rayleigh', 'barbe_blanche', 'big_mom', 'roger', 'kaido', 'loki', ...GENS.pirates];

  // art1, art2 : ce qui change dans la premiere et la seconde technique du perso.
  const ARBRES = {
    // --- soldats et flibustiers
    marine_recrue: [
      [t('Pompes du matin', { pv: 1.12 }), t('Tir à la cible', { atk: 1.08 })],
      [t('Crosse ferrée', { art1: { pousse: 1 } }), t('Formation serrée', { art2: { portee: 1 } })],
      [t('Justice', { inflige: si('contre', 1.15, { ids: PIRATES, qui: 'les pirates' }) }), t('Discipline', { immunise: ['sonne'] })],
      [t('Kami-e', { depart: ['esquive'] }), t('Tekkai', { garde: 0.6 })],
      [t('Soru', { mouvement: 1, vit: 3 }), t('Geppo', { vole: true, atk: 1.08 })]],
    marine_sabreur: [
      [t('Sabre d\'ordonnance', { atk: 1.08 }), t('Pied marin', { nage: true, pv: 1.08 })],
      [t('Estoc profond', { art1: { perce: 0.3, puissance: 1.06 } }), t('Désarmement', { art1: { etat: 'affaibli' } })],
      [t('Rankyaku', { portee: 1 }), t('Shigan', { inflige: si('contact', 1.12) })],
      [t('Fente longue', { art2: { portee: 2, si: 'loin', facteur: 1.1 } }), t('Fente brutale', { art2: { si: 'contact', facteur: 1.28 } })],
      [t('Galons d\'officier', { aura: 1.12 }), t('Haki de l\'armement', { atk: 1.14 })]],
    pirate_recrue: [
      [t('Soupe de taverne', { soinKo: 0.18 }), t('Tête dure', { pv: 1.12 })],
      [t('Crochet du droit', { art1: { si: 'moitie', facteur: 1.42 } }), t('Coup de tabouret', { art1: { pousse: 1, etat: 'ralenti' } })],
      [t('Bagarreur', { inflige: si('contact', 1.12) }), t('Copains de bordée', { inflige: si('entoure', 1.15) })],
      [t('Grand abordage', { art2: { portee: 2, puissance: 1.1 } }), t('Épaule en avant', { art2: { pousse: 1 } })],
      [t('Première prime', { inflige: si('trophee', 1.15) }), t('Parti de rien', { inflige: si('superieur', 1.25) })]],
    pirate_tireur: [
      [t('Poudre sèche', { atk: 1.08 }), t('Canon long', { portee: 1 })],
      [t('Balle chemisée', { art1: { perce: 0.38 } }), t('Tir aux jambes', { art1: { etat: 'ralenti' } })],
      [t('Guetteur de hune', { inflige: si('loin', 1.15) }), t('À couvert', { subit: si('loin', 0.8) })],
      [t('Double charge', { art2: { si: 'foule', facteur: 1.17 } }), t('Mitraille rouillée', { art2: { etat: 'saigne' } })],
      [t('Dernière balle', { inflige: si('cibleFaible', 1.3) }), t('Rechargement éclair', { enchaine: true, vit: 2 })]],
    hache: [
      [t('Bras de bûcheron', { atk: 1.08 }), t('Cuir épais', { pv: 1.12 })],
      [t('Grand moulinet', { art1: { si: 'foule', facteur: 1.16 } }), t('Lame ébréchée', { art1: { etat: 'saigne' } })],
      [t('Premier à l\'abordage', { mouvement: 1 }), t('Meneur d\'assaut', { aura: 1.1 })],
      [t('Fend-crâne lourd', { art2: { perce: 0.42 } }), t('Coup de masse', { art2: { pousse: 1, etat: 'brise' } })],
      [t('Fureur', { inflige: si('blesse', 1.35) }), t('Encore debout', { sursaut: 0.35 })]],
    arbalete: [
      [t('Corde tendue', { portee: 1 }), t('Main sûre', { atk: 1.08 })],
      [t('Pointe d\'acier', { art1: { si: 'ciblePleine', facteur: 1.32 } }), t('Carreau barbelé', { art1: { etat: 'saigne' } })],
      [t('Pas feutrés', { depart: ['esquive'], vit: 2 }), t('Dans le dos', { dos: 0.25 })],
      [t('Dose forte', { art2: { etat: 'ralenti', puissance: 1.08 } }), t('Fiole légère', { art2: { portee: 2 } })],
      [t('Contrat rempli', { elanKo: 1, soinKo: 0.12 }), t('Assassin', { inflige: si('ciblePleine', 1.25) })]],

    // --- chapeaux de paille
    luffy: [
      [t('Estomac sans fond', { soinKo: 0.18 }), t('Bras élastiques', { portee: 1 })],
      [t('Jet Gatling', { art1: { puissance: 1.08, si: 'foule', facteur: 1.12 } }), t('Elephant Gatling', { art1: { portee: 1, pousse: 1 } })],
      [t('Gear Second', { vit: 4, mouvement: 1 }), t('Gear Fourth', { atk: 1.08, subit: si('toujours', 0.94) })],
      [t('Red Hawk', { art2: { puissance: 1.08, etat: 'brule' } }), t('Grizzly Magnum', { art2: { cout: -1, si: 'moitie', facteur: 1.2 } })],
      [t('Haki des Rois', { rois: true, vit: 2 }), t('Gear Fifth', { sursaut: 0.4, inflige: si('blesse', 1.15) })]],
    zoro: [
      [t('Haltères géants', { pv: 1.12 }), t('Sandai Kitetsu', { atk: 1.12, pv: 0.95 })],
      [t('Kokujo : O Tatsu Maki', { art1: { puissance: 1.1, si: 'cibleMalade', facteur: 1.14 } }), t('Toujours perdu', { mouvement: 1 })],
      [t('Rien du tout', { sursaut: 0.3 }), t('Shi Shishi Sonson', { inflige: si('ciblePleine', 1.22) })],
      [t('Sanbyakurokuju Pound Ho', { art2: { puissance: 1.1, si: 'loin', facteur: 1.14 } }), t('Enma', { art2: { cout: -1, portee: 1 } })],
      [t('Roi des Enfers', { inflige: si('trophee', 1.12), vol: 0.08 }), t('Asura', { enchaine: true, atk: 1.06 })]],
    nami: [
      [t('Clima-Tact', { atk: 1.1 }), t('Doigts de voleuse', { elanKo: 1 })],
      [t('Zeus', { art1: { puissance: 1.09, si: 'ciblePleine', facteur: 1.18 } }), t('Dark Cloud Tempo', { art1: { portee: 1, cout: -1 } })],
      [t('Fata Morgana', { depart: ['esquive'], retour: ['esquive'] }), t('Lecture du ciel', { vit: 4, sol: true })],
      [t('Milky Ball', { pose: ['ralenti'] }), t('Mirage pour tous', { art2: { portee: 1, cout: -1 } })],
      [t('Raitei', { inflige: si('nature', 1.2, { natures: ['foudre'] }), vit: 2 }), t('Navigatrice de génie', { elan: 2, aura: 1.08 })]],
    prince: [
      [t('Cuisine du Baratie', { soigne: 0.04 }), t('Jambes d\'acier', { atk: 1.08 })],
      [t('Veau Shot', { art1: { puissance: 1.1, si: 'premiere', facteur: 1.2 } }), t('Sky Walk', { vole: true })],
      [t('Diable Jambe', { pose: ['brule'] }), t('Raid Suit', { depart: ['esquive'], def: 1.08 })],
      [t('Hell Memories', { art2: { puissance: 1.1, si: 'moitie', facteur: 1.24 } }), t('Bien Cuit : Grill Shot', { art2: { pousse: 1, etat: 'brise' } })],
      [t('Ifrit Jambe', { inflige: si('nature', 1.18, { natures: ['feu'] }), vit: 3 }), t('Exosquelette', { subit: si('toujours', 0.86), inebranlable: true })]],

    // --- pirates de Grand Line et du Nouveau Monde
    bellamy: [
      [t('Bellamy la Hyène', { inflige: si('cibleFaible', 1.2) }), t('Cuir tanné', { pv: 1.12 })],
      [t('Tremplin', { art1: { si: 'premiere', facteur: 1.36 } }), t('Ricochet', { art1: { portee: 1, pousse: 1 } })],
      [t('Rebonds', { vole: true, vit: 2 }), t('Vieille loyauté', { inflige: si('entoure', 1.15) })],
      [t('Ressort bandé', { art2: { si: 'ciblePleine', facteur: 1.34 } }), t('Longue détente', { art2: { portee: 1, pousse: 1 } })],
      [t('Croire aux rêves', { sursaut: 0.35, vit: 2 }), t('Plein élan', { enchaine: true, inflige: si('technique', 1.06) })]],
    crocodile: [
      [t('Crochet d\'or', { atk: 1.08 }), t('Sang-froid', { def: 1.16 })],
      [t('Sables : Pesado', { art1: { attire: 1, puissance: 1.1 } }), t('Desert Girasole', { art1: { portee: 1, etat: 'ralenti' } })],
      [t('Main qui assèche', { vol: 0.15 }), t('Corps de sable', { depart: ['esquive'], vit: 2 })],
      [t('Desert La Spada', { art2: { perce: 0.34, puissance: 1.05 } }), t('Tempête de sable', { art2: { portee: 1, pousse: 1 } })],
      [t('Crochet empoisonné', { pose: ['affaibli'] }), t('Cross Guild', { elanKo: 1, aura: 1.1 })]],
    ace: [
      [t('Sieste en plein repas', { regen: 0.035 }), t('Higan en rafale', { portee: 1 })],
      [t('Grand Hiken', { art1: { puissance: 1.1, si: 'foule', facteur: 1.09 } }), t('Kyokaen', { art1: { portee: 1, pousse: 1 } })],
      [t('Hotarubi : Hidaruma', { pose: ['brule'] }), t('Enkai : Hibashira', { epines: 0.2 })],
      [t('Dai Enkai', { art2: { puissance: 1.08, si: 'cibleMalade', facteur: 1.18 } }), t('Soleil levant', { art2: { portee: 1, cout: -1 } })],
      [t('Commandant de flotte', { aura: 1.12, elan: 1 }), t('Sang du roi', { inflige: si('blesse', 1.35) })]],
    law: [
      [t('Room étendue', { art1: { portee: 2 } }), t('Kikoku', { atk: 1.08 })],
      [t('Takt', { art1: { puissance: 1.22, siens: 'esquive' } }), t('Chirurgien', { soigne: 0.05 })],
      [t('Counter Shock', { inflige: si('ciblePleine', 1.2) }), t('Mes', { pose: ['brise'] })],
      [t('Radio Knife', { art2: { puissance: 1.12, etat: 'affaibli' } }), t('Injection Shot', { art2: { portee: 1, pousse: 1 } })],
      [t('K-Room', { inflige: si('technique', 1.18) }), t('Puncture Wille', { art2: { puissance: 1.15, etat: 'sonne' } })]],
    marco: [
      [t('Médecin de bord', { soins: 1.25 }), t('Plumes bleues', { regen: 0.03 })],
      [t('Vol du phénix', { vole: true }), t('Serres tendues', { art1: { puissance: 1.15, pousse: 1 } })],
      [t('Première flotte', { aura: 1.1 }), t('Fujiazami', { subit: si('loin', 0.8) })],
      [t('Flammes en éventail', { art2: { rend: 0.06, cout: -1 } }), t('Flammes sans chaleur', { soigne: 0.05 })],
      [t('Phénix', { sursaut: 0.5 }), t('Ho-in total', { art1: { puissance: 1.2, portee: 1 } })]],
    revolutionnaire: [
      [t('Sourire en toute occasion', { pv: 1.12 }), t('Enfant d\'une île du ciel', { vit: 3 })],
      [t('Pilier fracassant', { art1: { perce: 0.4 } }), t('Pilier qui balaie', { art1: { pousse: 1, etat: 'ralenti' } })],
      [t('Rendre le karma', { epines: 0.25 }), t('Moines déchus', { inflige: si('entoure', 1.15) })],
      [t('Muscles du karma', { art2: { si: 'moitie', facteur: 1.48 } }), t('Pénitence', { art2: { cout: -1, siens: 'regen' } })],
      [t('Supernova', { enchaine: true, atk: 1.05 }), t('Encaisser pour mieux frapper', { regen: 0.04, def: 1.1 })]],

    // --- Marine
    smoker: [
      [t('Jitte en granit marin', { inflige: si('fruit', 1.18) }), t('Deux cigares', { regen: 0.03 })],
      [t('White Launcher', { art1: { portee: 1, puissance: 1.1 } }), t('Étreinte de fumée', { art1: { etat: 'affaibli' } })],
      [t('Billower Bike', { mouvement: 1 }), t('Corps de fumée', { depart: ['esquive'], def: 1.06 })],
      [t('Fumée épaisse', { art2: { puissance: 1.1, siens: 'esquive' } }), t('Nappe de fumée', { art2: { portee: 1, cout: -1 } })],
      [t('Sa propre justice', { inflige: si('superieur', 1.2), immunise: ['affaibli'] }), t('Vice-amiral', { pv: 1.1, abrite: 0.92 })]],

    // --- Armee revolutionnaire
    revo_tireur: [
      [t('Manteau de plumes', { def: 1.16 }), t('Armée du Nord', { atk: 1.08 })],
      [t('Grande nuée', { art1: { portee: 1, puissance: 1.08 } }), t('Suie étouffante', { art1: { etat: 'affaibli' } })],
      [t('Corps de suie', { depart: ['esquive'], retour: ['esquive'] }), t('Porté par les corbeaux', { vole: true, mouvement: 1 })],
      [t('Traînée épaisse', { art2: { puissance: 1.06, si: 'cibleMalade', facteur: 1.2 } }), t('Suie aveuglante', { art2: { etat: 'affaibli', portee: 1 } })],
      [t('Commandant d\'armée', { aura: 1.12 }), t('Parle si bas', { elan: 1, vit: 3 })]],
    sabo: [
      [t('Tuyau de fer', { atk: 1.08 }), t('Enfance au dépotoir', { pv: 1.12 })],
      [t('Ryusoken', { art1: { perce: 0.32, puissance: 1.05 } }), t('Griffes du dragon', { inflige: si('cibleMalade', 1.18) })],
      [t('Mera Mera no Mi', { pose: ['brule'] }), t('Chef d\'état-major', { aura: 1.1 })],
      [t('Grand Kaen Ryuo', { art2: { puissance: 1.09, si: 'cibleMalade', facteur: 1.12 } }), t('Le Hiken de son frère', { art2: { portee: 2 } })],
      [t('Empereur des flammes', { inflige: si('nature', 1.18, { natures: ['feu'] }), vit: 2 }), t('Serment des trois frères', { sursaut: 0.3, inflige: si('vengeance', 1.12) })]],
    ivankov: [
      [t('Hell Wink', { inflige: si('simple', 1.2) }), t('Règne de Kamabakka', { pv: 1.12 })],
      [t('Dose pour tous', { art1: { portee: 1, rend: 0.05 } }), t('Piqûre rapide', { art1: { gratuite: true } })],
      [t('Okama Kenpo', { epines: 0.2 }), t('Onna Hormone', { depart: ['rapide'], vit: 2 })],
      [t('Chiyu renforcée', { soins: 1.3 }), t('Chiyu express', { art2: { cout: -1, portee: 1 } })],
      [t('Faiseur de miracles', { sursaut: 0.35, soigne: 0.03 }), t('Armée de Grand Line', { aura: 1.12, elan: 1 })]],

    ...GENS.talents, ...GENS.legendes, // ceux de js/gens ; Legendes et Souverains : js/gens/arbres_legendes.js
  };
  return Object.freeze(Object.fromEntries(Object.entries(ARBRES).map(([id, arbre]) => [id, [...arbre, ...GENS.sommets[id]]])));
})(typeof GENS !== 'undefined' ? GENS : require('./gens.js'));
if (typeof module !== 'undefined') module.exports = TALENTS;
