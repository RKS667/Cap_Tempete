// Les drapeaux des grands equipages. Apres Marineford, qui gagne une revanche avec quatre personnes du meme equipage y plante leur drapeau, et le garde ; une fois l'histoire finie, il faut que ce soit la troisieme etoile. Rien qui change un combat : de quoi pavoiser son navire. Donnees et calculs purs.
// Dans l'histoire, un drapeau suffit a proteger une ile : celui de Barbe Blanche l'a fait pendant des annees. p.drapeaux : [cle], dans l'ordre ou on les a gagnes.
var DRAPEAUX = (function (B) {
  'use strict';

  const MEMBRES = 4, PRIME = { offertes: 2 };
  /** lien : le nom de l'equipage dans bonus.js, d'ou viennent ses membres. fond, ton : le tissu et le signe. grille : le signe, 9 cases sur 9. */
  const LISTE = [
    { cle: 'd_paille', lien: 'Chapeaux de paille', fond: '#1d1a24', ton: '#f6f0e2', trait: '#e0b23e', grille: '...111... ..11111.. 111111111 ..11111.. ..1.1.1.. ..11111.. ...1.1... 11.....11 .11...11.' },
    { cle: 'd_blanche', lien: 'Fils de Barbe Blanche', fond: '#2a1f4a', ton: '#fbf6ea', grille: '....1.... ...111... ....1.... ..11111.. ..1.1.1.. 1.11111.1 111.1.111 .1111111. ...111...' },
    { cle: 'd_roger', lien: 'Équipage de Roger', fond: '#7a1420', ton: '#ffe9b0', grille: '1.......1 .1.111.1. ..11111.. ..1.1.1.. ...111... 111.1.111 .11...11. .1.111.1. 1.......1' },
    { cle: 'd_marine', lien: 'Marine', fond: '#f0f4f8', ton: '#1f5fa8', grille: '......... 11.....11 111...111 ..11.11.. ....1.... ......... 111111111 ......... .1111111.' },
    { cle: 'd_revolte', lien: 'Armée révolutionnaire', fond: '#7d2418', ton: '#ffcf8a', grille: '....1..1. ...11.11. ..111111. .11.1111. 1111111.. ..11111.. .11111... 11..11... 1...111..' },
    { cle: 'd_charlotte', lien: 'Famille Charlotte', fond: '#e88fb0', ton: '#fff6fa', grille: '...1.1... ..11111.. .1.....1. .1111111. .11.1.11. ..11111.. ...1.1... .1111111. 11.111.11' },
    { cle: 'd_flibuste', lien: 'Flibustiers', fond: '#173a34', ton: '#d8f0dc', grille: '..11111.. .1111111. .1..1..1. .1111111. ..11111.. ...1.1... 1..111..1 .11...11. 1.......1' },
    { cle: 'd_roux', lien: 'Équipage du Roux', fond: '#a81e22', ton: '#fff1dc', grille: '..11111.. .1111111. .1.11..1. .11.1111. ..1.111.. 1..111..1 .11...11. ..11.11.. 11.....11' },
    { cle: 'd_betes', lien: 'Cent bêtes', fond: '#1c1630', ton: '#c49bff', grille: '1.......1 11.....11 111...111 .1111111. .1.111.1. .1111111. ..1.1.1.. ..11111.. ...111...' },
    { cle: 'd_noire', lien: 'Équipage de Barbe Noire', fond: '#0f0c14', ton: '#e8e0f4', grille: '.1..1..1. 111111111 1.1.1.1.1 111111111 .1.1.1.1. ......... 1.1...1.1 .1.111.1. 1.1...1.1' },
    { cle: 'd_donquixote', lien: 'Famille Donquixote', fond: '#e36a9a', ton: '#2b1020', grille: '..11111.. .1.....11 1.....1.1 1.1.11..1 1...1...1 1.111.1.1 11.....11 .11...11. ..11111..' },
    { cle: 'd_baroque', lien: 'Baroque Works', fond: '#c79a4e', ton: '#2c1a0c', grille: '1..111..1 11.111.11 .1111111. ..11111.. ...1.1... ..11111.. 1..111..1 .1..1..1. ..11.11..' },
    { cle: 'd_buggy', lien: 'Équipage de Buggy', fond: '#234a9c', ton: '#ffe14a', grille: '1..111..1 11.111.11 .1111111. .1.111.1. .1111111. .11.1.11. ..11111.. ...111... .11...11.' },
    { cle: 'd_soleil', lien: 'Équipage du Soleil', fond: '#c2341e', ton: '#ffd95e', grille: '....1.... .1.111.1. ..11111.. .111.111. 111...111 .111.111. ..11111.. .1.111.1. ....1....' },
    { cle: 'd_cipher', lien: 'Cipher Pol', fond: '#14161c', ton: '#cfd6e2', grille: '....1.... ...111... ....1.... .1..1..1. 111.1.111 .1..1..1. ....1.... ..11111.. .1111111.' },
    { cle: 'd_thriller', lien: 'Thriller Bark', fond: '#3b2a58', ton: '#d6f0a8', grille: '1.......1 11.....11 .1.111.1. .1111111. .1.1.1.1. .1111111. .1.1.1.1. ..11111.. .........' },
    { cle: 'd_corvo', lien: 'Bandits du mont Corvo', fond: '#5a3a1e', ton: '#f4d9a0', grille: '....1.... ...111... ..11.11.. .11...11. 1111.1111 ..1...1.. ..1.1.1.. ..1.1.1.. .1111111.' },
    { cle: 'd_flotte', lien: 'Grande flotte', fond: '#e0b23e', ton: '#5c1420', grille: '....1.... ...11.... ..111.1.. .1111.11. ....1.... 111111111 .1111111. ..11111.. .........' },
    { cle: 'd_mokomo', lien: 'Duché de Mokomo', fond: '#2d6a3a', ton: '#fff0c8', grille: '..11.11.. ..11.11.. 11.....11 11.111.11 ..11111.. .1111111. .1111111. ..11.11.. .........' },
    { cle: 'd_wano', lien: 'Wano', fond: '#f4ead2', ton: '#b0202c', grille: '....1.... ..1.1.1.. ...111... .1.111.1. 111111111 .1.111.1. ...111... ..1.1.1.. ....1....' },
    { cle: 'd_germa', lien: 'Germa 66', fond: '#1a1d2a', ton: '#ff9a3c', grille: '..11..11. .1...1... 1...1.... 111.111.. 1..11..1. 1..11..1. .11..11.. ......... 111111111' },
    { cle: 'd_doyens', lien: 'Cinq Doyens', fond: '#e8e2d0', ton: '#3a2a16', grille: '....1.... ....1.... .1..1..1. ..1.1.1.. 111111111 ..1.1.1.. .1..1..1. ....1.... ....1....' },
    { cle: 'd_chevaliers', lien: 'Chevaliers divins', fond: '#f6f2e6', ton: '#a8862c', grille: '...111... .1111111. .11.1.11. .1111111. .1111111. .11.1.11. ..11.11.. ...111... ....1....' },
    { cle: 'd_elbaf', lien: 'Peuple d\'Elbaf', fond: '#28527a', ton: '#ffe9c0', grille: '1.......1 11.111.11 .1111111. ..11111.. ..1.1.1.. ..11111.. .1111111. ..11111.. ...111...' },
  ];
  const lire = (cle) => LISTE.find((d) => d.cle === cle) || null, nomDe = (cle) => lire(cle).lien;
  const membres = (cle) => B.LIENS.find((l) => l.nom === lire(cle).lien).membres;
  const eus = (p) => (Array.isArray(p.drapeaux) ? p.drapeaux.filter((cle, k, l) => lire(cle) && l.indexOf(cle) === k) : []);
  /** Ceux que cette equipe planterait, sans ceux qu'on a deja. */
  const neufs = (p, equipe = p.equipe) => LISTE.filter((d) => !eus(p).includes(d.cle) && equipe.length >= MEMBRES && equipe.filter((id) => membres(d.cle).includes(id)).length >= MEMBRES).map((d) => d.cle);
  const ILE = 'bastion', ouverts = (p) => p.gagnees.includes(ILE); // Marineford : c'est la que le drapeau de Barbe Blanche a cesse de proteger ses iles
  /** Ce qu'il faut gagner pour en planter un. etoiles : l'histoire est finie. */
  const direComment = (etoiles) => (etoiles ? 'Gagne la troisième étoile d\'une île' : 'Gagne une revanche');
  /** La partie, avec ces drapeaux en plus. */
  const planter = (p, cles) => (cles.length ? { ...p, drapeaux: [...eus(p), ...cles] } : p);
  return { MEMBRES, PRIME, LISTE, lire, nomDe, membres, eus, neufs, planter, ouverts, direComment };
})(typeof BONUS !== 'undefined' ? BONUS : require('./bonus.js'));
if (typeof module !== 'undefined') module.exports = DRAPEAUX;
