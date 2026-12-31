// Les reperes d'Amazon Lily : la montagne au crane, les portes laquees, le palais aux serpents, l'arene et ses trois statues, la patte d'ours, les champignons.
var REPERES_BOURGS22 = (function (T, X, K, B, LOGIS, A, MOBILIER, DECOUPE3D) {
  'use strict';

  const { bloc, groupe, couleur, lueur, boisSombre } = K, { maille, rond, boule, poser, boyau } = B, { surface } = LOGIS, { tourner, pignon } = A, { tableau } = MOBILIER, { oeuf, roc } = DECOUPE3D;
  const repeter = (n, f) => Array.from({ length: n }, (_, i) => f(i)), tube = (cle, points, r, m, cotes = 8) => maille(`tubekuja${cle}`, () => boyau(points, r, cotes), m);
  const laque = () => surface('lisse', ['#8c2028', '#b03034', '#d04c44', '#ec8068'], 311), roche = () => surface('moellon', ['#5c5444', '#7c7058', '#a09070', '#c8b890'], 312), pierre = () => surface('blocs', ['#8c8878', '#a8a490', '#c4c0ac', '#e4e0cc'], 313), or = () => surface('poli', ['#8c6420', '#b88c34', '#dcb454', '#f8e09c'], 256), tuile = () => surface('tuiles', ['#1c4c4c', '#2c6c68', '#489488', '#84c4b0'], 314), bois = () => surface('planche', ['#6c4028', '#8e5c38', '#b0804c', '#d2a878'], 315), blanc = () => couleur('#f8f4e4'), noir = () => couleur('#241e28');
  const VERT = ['#3c8c54', '#5cb068', '#f0e8b8'], ROSE = ['#c85c80', '#e88ca4', '#fce4dc'], CENDRE = ['#8c8878', '#a8a490', '#c4c0ac'];
  /** Une tete de serpent, tournee vers le sud. r : ses trois couleurs. */
  const tete = (r, k, x, y, z) => poser(groupe(oeuf(0.3 * k, couleur(r[0]), [1.1, 0.72, 1.35], 0, 0, 0), oeuf(0.22 * k, couleur(r[2]), [1.05, 0.42, 1.3], 0, -0.13 * k, 0.12 * k), ...[-1, 1].flatMap((s) => [boule(0.055 * k, couleur('#f8d048'), s * 0.17 * k, 0.12 * k, 0.24 * k), boule(0.028 * k, noir(), s * 0.18 * k, 0.12 * k, 0.29 * k)]), bloc(0.03 * k, 0.02 * k, 0.22 * k, couleur('#d8384c'), 0, -0.12 * k, 0.5 * k)), x, y, z);
  /** Un serpent dresse sur ses anneaux. */
  const dresse = (cle, r, h) => groupe(...repeter(3, (i) => rond(0.42 - i * 0.07, 0.46 - i * 0.07, 0.17, couleur(r[i % 2]), 0, i * 0.15, 0, 14)), tube(cle, [[0.12, 0.3, -0.1], [0.24, h * 0.45, -0.14], [-0.14, h * 0.7, -0.06], [0, h, 0.08]], [0.19, 0.17, 0.15, 0.14], couleur(r[0])), tete(r, 1, 0, h + 0.06, 0.16));

  // --- la jungle -----------------------------------------------------------------------------------------------
  /** Un champignon geant, a pois. */
  function champignon_geant({ teinte = 0 } = {}) {
    const [haut, pois] = [['#d84c4c', '#fbf0dc'], ['#e08cb0', '#fff4f4'], ['#8c5cb0', '#f0dcf8']][teinte % 3], h = 1.15 + teinte % 3 * 0.25;
    return groupe(rond(0.17, 0.25, h, blanc(), 0, 0, 0, 10), rond(0.33, 0.22, 0.08, couleur('#e8dcbc'), 0, h * 0.62, 0, 12), oeuf(0.72, couleur(haut), [1, 0.56, 1], 0, h + 0.05, 0), rond(0.68, 0.62, 0.07, couleur('#f0e0c4'), 0, h - 0.06, 0, 16), ...[[0, 0.38, 0.12], [0.38, 0.24, 0.32], [-0.4, 0.22, 0.3], [0.12, 0.16, 0.6], [-0.2, 0.3, -0.35]].map(([x, y, z]) => oeuf(0.11, couleur(pois), [1.2, 0.6, 1.2], x, h + y, z)), rond(0.06, 0.08, 0.4, blanc(), 0.5, 0, 0.26, 7), oeuf(0.17, couleur(haut), [1, 0.6, 1], 0.5, 0.42, 0.26));
  }
  /** La patte d'ours creusee dans la terre. Cinq cases sur quatre, a plat. */
  function cratere_patte() {
    const fond = couleur('#5c4630'), bord = couleur('#a88c5c'), creux = (x, z, r, k = 1) => groupe(oeuf(r * 1.14, bord, [k, 0.09, 0.92], x, 0, z), oeuf(r, fond, [k, 0.11, 0.9], x, 0.015, z), oeuf(r * 0.7, couleur('#4a3826'), [k, 0.11, 0.86], x, 0.04, z));
    return groupe(creux(0, 0.55, 1.15, 1.16), ...[[-1.75, -0.42, 0.44], [-0.68, -1.18, 0.5], [0.68, -1.18, 0.5], [1.75, -0.42, 0.44]].map(([x, z, r]) => creux(x, z, r)), ...repeter(9, (i) => { const a = i * 0.7; return oeuf(0.12, bord, [1.3, 0.6, 1], Math.cos(a) * 2.25, 0.04, 0.1 + Math.sin(a) * 1.7); }));
  }
  /** L'arc de la petite Kuja : un serpent, et une corde. */
  function arc_serpent() {
    const corps = tube('arc', [[0.02, 0.2, 0], [0.42, 0.52, 0], [0.5, 1, 0], [0.38, 1.46, 0], [0, 1.78, 0]], [0.04, 0.075, 0.085, 0.075, 0.06], couleur(VERT[0])), t = tete(VERT, 0.52, -0.06, 1.84, 0.04), g = groupe(corps, t); t.rotation.y = -1.2;
    g.userData = { tourner: (s) => { t.position.y = 1.84 + Math.sin(s * 2.4) * 0.03; t.rotation.z = Math.sin(s * 5) > 0.93 ? 0.4 : 0; } };
    return groupe(rond(0.3, 0.36, 0.14, bois(), 0, 0, 0, 12), g, bloc(0.018, 1.62, 0.018, blanc(), 0.01, 0.2, 0), ...[0, 1, 2].map((i) => tourner(bloc(0.03, 0.72, 0.03, bois(), -0.3 + i * 0.05, 0.1, 0.18), 0, 0, 0.14 - i * 0.08)));
  }
  /** La cible du tournoi. */
  const cible_kuja = () => tourner(groupe(...[-0.32, 0.32].map((z) => tourner(bloc(0.08, 1.5, 0.08, bois(), 0.18, 0, z), 0, 0, -0.14)), ...[[0.62, '#f4ecd4'], [0.47, '#c83c3c'], [0.31, '#f4ecd4'], [0.15, '#c83c3c']].map(([r, c], i) => poser(tourner(rond(r, r, 0.06, couleur(c), 0, 0, 0, 18), 0, 0, Math.PI / 2), 0.02 - i * 0.035, 1, 0))), 0, Math.PI / 2, 0);

  // --- le village et ses portes ------------------------------------------------------------------------------------
  /** La porte du village : la machoire d'une montagne. */
  const porte_montagne = () => groupe(...[-1, 1].map((s) => groupe(bloc(0.62, 2.3, 0.8, roche(), s * 1.02, 0, -0.1), roc(0.46, roche(), [1, 1.3, 1], s * 1.1, 2.2, -0.1, s + 1), roc(0.42, roche(), [1.1, 0.9, 1], s * 1.36, 0.2, 0.1, s + 3))), bloc(2.7, 0.62, 0.84, roche(), 0, 2.2, -0.1), bloc(1.46, 2.2, 0.1, noir(), 0, 0, -0.36), ...[-0.5, -0.17, 0.17, 0.5].map((x) => tourner(rond(0.11, 0.01, 0.4, blanc(), x, -2.24, -0.24, 5), Math.PI, 0, 0)), ...[-0.72, 0.72].map((x) => groupe(rond(0.05, 0.05, 0.9, bois(), x, 0, 0.42, 7), rond(0.11, 0.07, 0.12, laque(), x, 0.86, 0.42, 8), poser(FEUX3D.flamme(0.44, x > 0 ? 3 : 0), x, 0.92, 0.44))));
  /** Un portail laque, avec deux serpents enroules. */
  const portail_kuja = () => groupe(...[-0.92, 0.92].map((x) => groupe(rond(0.13, 0.15, 2.3, laque(), x, 0, 0, 12), rond(0.21, 0.23, 0.16, pierre(), x, 0, 0, 12), ...repeter(4, (i) => rond(0.18, 0.18, 0.1, couleur(VERT[i % 2]), x, 0.52 + i * 0.36, 0, 12)))), bloc(2.6, 0.17, 0.26, laque(), 0, 2.3, 0), bloc(2.1, 0.12, 0.2, laque(), 0, 1.92, 0), bloc(2.9, 0.1, 0.36, tuile(), 0, 2.47, 0), tete(VERT, 0.7, -0.92, 2.7, 0.16), tete(ROSE, 0.7, 0.92, 2.7, 0.16));
  /** Une lanterne sur son mat. */
  const lampion_kuja = () => groupe(rond(0.045, 0.06, 1.7, laque(), 0, 0, 0, 8), bloc(0.5, 0.05, 0.05, laque(), 0.2, 1.66, 0), oeuf(0.2, K.papier('#ffb860', 1), [1, 1.25, 1], 0.4, 1.34, 0), rond(0.1, 0.1, 0.05, or(), 0.4, 1.56, 0, 10), rond(0.1, 0.1, 0.05, or(), 0.4, 1.06, 0, 10));
  /** Neuf serpents, une phrase. */
  const totem_kuja = () => groupe(bloc(0.9, 0.3, 0.8, pierre(), 0, 0, 0), ...repeter(5, (i) => rond(0.3 - i * 0.02, 0.33 - i * 0.02, 0.36, couleur([VERT, ROSE, CENDRE][i % 3][0]), Math.sin(i * 1.7) * 0.05, 0.3 + i * 0.36, 0, 14)), ...repeter(5, (i) => tete([VERT, ROSE, CENDRE][i % 3], 0.72, Math.sin(i * 1.7) * 0.12, 0.54 + i * 0.36, 0.26)), bloc(0.6, 0.12, 0.02, or(), 0, 0.08, 0.41));
  /** Une petite bete bousculee. teinte : chaton, phoque ou chiot. */
  function petite_bete({ teinte = 0 } = {}) {
    const [poil, clair] = [['#e8a860', '#fce4bc'], ['#e8ecf0', '#ffffff'], ['#a87850', '#e8cca4']][teinte % 3], m = couleur(poil), c = couleur(clair), etoiles = groupe(...repeter(3, (i) => boule(0.035, lueur('#ffe070', 1.2), Math.cos(i * 2.1) * 0.24, 0.86, Math.sin(i * 2.1) * 0.24)));
    const corps = groupe(oeuf(0.22, m, teinte === 1 ? [1.05, 0.8, 1.5] : [0.95, 0.95, 1.1], 0, 0.2, teinte === 1 ? -0.1 : 0), oeuf(0.21, m, [1.08, 0.95, 0.95], 0, 0.5, 0.1), oeuf(0.1, c, [1.2, 0.8, 0.8], 0, 0.44, 0.27), boule(0.026, noir(), 0, 0.49, 0.35), ...[-0.09, 0.09].map((x) => boule(0.032, noir(), x, 0.55, 0.28)), ...(teinte === 1 ? [-0.26, 0.26].map((x) => oeuf(0.12, m, [1.3, 0.35, 0.8], x, 0.1, 0.06)) : [-0.13, 0.13].map((x) => (teinte ? oeuf(0.09, couleur('#7c5438'), [0.6, 1.25, 0.5], x * 1.45, 0.55, 0.08) : tourner(rond(0.015, 0.08, 0.15, m, x, 0.64, 0.08, 5), 0, 0, -x)))), ...(teinte === 1 ? [] : [oeuf(0.07, m, [0.8, 0.8, 2.2], 0.16, 0.18, -0.26)]));
    const g = groupe(corps, etoiles); g.userData = { tourner: (t) => { etoiles.rotation.y = t * 2.2; corps.rotation.z = Math.sin(t * 1.6) * 0.05; } }; return g;
  }

  // --- l'arene ---------------------------------------------------------------------------------------------------
  /** Une guerriere changee en pierre. teinte : Marguerite, Sweet Pea ou Aphelandra. */
  function statue_kuja({ teinte = 0 } = {}) { const [nom, haut] = [['marguerite', 1.3], ['sweetpea', 1.36], ['aphelandra', 1.72]][teinte % 3]; return groupe(rond(0.5, 0.56, 0.12, pierre(), 0, 0, 0, 16), poser(STATUES3D.tailler(nom, STATUES3D.PIERRE, { haut }), 0, 0.1, -0.02)); }
  /** Le gong : tout reprend sa place. */
  function gong_kuja() { const disque = poser(tourner(rond(0.5, 0.5, 0.07, or(), 0, 0, 0, 22), Math.PI / 2, 0, 0), 0, 1.06, 0), g = groupe(disque, boule(0.12, or(), 0, 1.06, 0.06)); g.userData = { tourner: (t) => { g.rotation.x = Math.sin(t * 1.4) * 0.04; } }; return groupe(...[-0.68, 0.68].map((x) => groupe(rond(0.06, 0.08, 1.8, laque(), x, 0, 0, 10), rond(0.15, 0.18, 0.1, pierre(), x, 0, 0, 12))), bloc(1.7, 0.1, 0.14, laque(), 0, 1.76, 0), g, tourner(rond(0.035, 0.035, 0.56, bois(), 0.5, 0.02, 0.34, 7), 0, 0, 0.3)); }
  /** Un bouclier de pierre, plante dans le sable. */
  const bouclier_kuja = () => groupe(bloc(1.24, 1.05, 0.2, pierre(), 0, 0, -0.1), poser(tourner(rond(0.62, 0.62, 0.2, pierre(), 0, 0, 0, 18), Math.PI / 2, 0, 0), 0, 1.05, -0.2), tete(CENDRE, 0.8, 0, 0.92, 0.04), ...[-0.42, 0.42].map((x) => bloc(0.08, 0.96, 0.05, or(), x, 0.04, 0.02)));

  /** Les gradins de l'arene, pleins a craquer. Huit cases sur deux. */
  const gradins_kuja = ({ teinte = 0 } = {}) => groupe(...repeter(4, (i) => bloc(8, 0.55, 0.62, pierre(), 0, i * 0.55, 0.7 - i * 0.55)), bloc(8.2, 2.9, 0.3, roche(), 0, 0, -1.5), FOULES3D.rangs('kuja', repeter(4, (k) => [0.55 + k * 0.55, 0.66 - k * 0.55, 7.8]), { graine: teinte }), ...[-3.95, 3.95].map((x) => groupe(rond(0.06, 0.08, 3.6, laque(), x, 0, -1.3, 8), bloc(0.7, 0.9, 0.04, couleur('#c8404c'), x + (x > 0 ? -0.38 : 0.38), 2.5, -1.3))));

  // --- le palais -------------------------------------------------------------------------------------------------
  const serpent_pierre = ({ teinte = 0 } = {}) => groupe(bloc(1.04, 0.3, 1.04, pierre(), 0, 0, 0), poser(dresse('pierre' + teinte % 2, teinte % 2 ? ['#6c9c8c', '#8cb8a4', '#d8e8d0'] : CENDRE, 1.5), 0, 0.3, 0));
  /** Le palais : trois toits l'un sur l'autre, neuf portes, deux serpents. Onze cases sur trois. */
  function palais_kuja() {
    const mur = surface('crepi', ['#d8c49c', '#e8d8b4', '#f4e8cc', '#fff8e4'], 317), etage = (l, p, h, y) => groupe(bloc(l, h, p, mur, 0, y, -0.15), ...repeter(Math.round(l / 1.1) + 1, (i) => { const x = -l / 2 + i * l / Math.round(l / 1.1); return rond(0.09, 0.1, h, laque(), x, y, p / 2 - 0.12, 10); })), toit = (l, p, y) => groupe(poser(tourner(pignon(p + 0.7, l * 0.92, 0.78, tuile()), 0, Math.PI / 2, 0), 0, y + 0.12, -0.15), bloc(l + 0.7, 0.13, p + 0.8, tuile(), 0, y, -0.15), ...[-1, 1].map((s) => tourner(oeuf(0.17, or(), [1.7, 0.7, 0.8], 0, 0, 0), 0, 0, s * 0.5)).map((o, i) => poser(o, (i ? 1 : -1) * (l / 2 + 0.3), y + 0.16, p / 2 + 0.16)));
    return groupe(bloc(11, 0.34, 3, pierre(), 0, 0, 0), etage(10, 2.2, 1.9, 0.34), toit(10, 2.2, 2.24), etage(6.8, 1.7, 1.4, 2.7), toit(6.8, 1.7, 4.1), etage(3.6, 1.3, 1.1, 4.6), toit(3.6, 1.3, 5.7), ...repeter(9, (i) => i).filter((i) => i !== 4).map((i) => groupe(bloc(0.66, 1.3, 0.06, laque(), -4.4 + i * 1.1, 0.36, 1), boule(0.045, or(), -4.2 + i * 1.1, 0.96, 1.05))), bloc(1.5, 1.7, 0.1, boisSombre(), 0, 0.34, 1), bloc(1.8, 0.16, 0.22, or(), 0, 2.04, 1.02), bloc(2.2, 0.16, 0.7, pierre(), 0, 0.08, 1.52), poser(dresse('gardeg', VERT, 1.5), -5, 0.3, 1.1), poser(dresse('garded', ROSE, 1.5), 5, 0.3, 1.1), ...[-2.4, 0, 2.4].map((x) => A.croisee(0.84, 0.84, x, 3.02, 0.72, { forme: 'ronde', cadre: 'laque', sorte: 'papier' })), tete(['#d8a030', '#f0c860', '#fcecb0'], 1.7, 0, 6.72, 0.1));
  }
  /** Le trone : une coquille de velours sur un serpent endormi. Quatre cases. */
  const { trone_boa } = BETES3D;
  /** Trente ans de journaux. */
  const tas_journaux = () => groupe(...[[-0.2, 0.1, 9], [0.24, -0.1, 14], [0.12, 0.28, 5]].flatMap(([x, z, n]) => repeter(n, (i) => poser(bloc(0.42, 0.045, 0.3, couleur(['#f0e8d0', '#e0d4b4', '#f8f4e4'][i % 3]), 0, 0, 0), x + (i % 3 - 1) * 0.02, i * 0.05, z, (i % 5 - 2) * 0.07))), poser(tourner(tableau('unejournal', 30, 22, (c) => { c.fillStyle = '#f8f4e4'; c.fillRect(0, 0, 30, 22); c.fillStyle = '#2c2830'; c.fillRect(2, 2, 26, 3); c.fillRect(2, 7, 12, 12); c.fillStyle = '#8c8478'; [7, 10, 13, 16].forEach((y) => c.fillRect(16, y, 12, 1)); }), -Math.PI / 2, 0, 0), 0.24, 0.74, -0.1));
  /** La montagne, vue du large : un crane, avec une lampe dans chaque oeil. Dix cases sur quatre. */
  function crane_montagne() {
    const m = roche(), herbe = surface('feuilles', ['#2c6c34', '#40883c', '#60a848', '#90c85c'], 318);
    return groupe(...repeter(11, (i) => { const a = i / 11 * 6.283; return (i % 4 ? roc : oeuf)(1.5 + i % 3 * 0.3, i % 4 ? m : herbe, [1.2, 1, 0.9], Math.cos(a) * 3.2, 0.9 + i % 2 * 0.5, Math.sin(a) * 1, i); }), roc(3, m, [1.05, 0.98, 0.72], 0, 4, -0.2, 3), roc(1.9, m, [1, 0.8, 0.8], 0, 1.9, 0.7, 5), oeuf(2.6, herbe, [1, 0.34, 0.7], 0, 6.5, -0.3), ...[-1.12, 1.12].flatMap((x) => [oeuf(0.78, noir(), [1, 1, 0.5], x, 4.1, 1.86), boule(0.26, lueur('#ffb45c', 1.3), x, 4, 2.2)]), oeuf(0.34, noir(), [0.8, 1.2, 0.5], 0, 3, 2.02), ...repeter(6, (i) => rond(0.2, 0.05, 0.62, blanc(), -1.05 + i * 0.42, 1.5, 2.34, 6)));
  }

  /** Le pont du navire des Kuja, pour les scenes : les deux Yuda tirent, devant. */
  function pont_kuja() {
    const yuda = (x) => groupe(tube('yuda' + x, [[x, -1, -7.4], [x * 1.08, 1.6, -8.2], [x * 0.96, 3.4, -8.8], [x, 5, -9]], [0.8, 0.66, 0.56, 0.46], surface('tuiles', ['#8c2428', '#b43c3c', '#d45c50', '#f0947c'], 319), 14), poser(groupe(tete(['#c8484c', '#a8383c', '#f0d8a0'], 3.5, 0, 0, 0), ...[-1, 1].flatMap((s) => [poser(tourner(rond(0.04, 0.15, 0.95, couleur('#e8d8b0'), 0, 0, 0, 8), -0.7, 0, s * -0.3), s * 0.42, 0.5, -0.3), poser(tourner(oeuf(0.5, couleur('#f0d8a0'), [0.2, 1, 0.7], 0, 0, 0), 0, 0, s * -0.7), s * 0.95, 0.1, -0.4)])), x, 5.3, -9, x > 0 ? -2.2 : 2.2), tube('trait' + x, [[x, 3, -8.4], [x * 0.7, 1.6, -5.6], [x * 0.5, 1, -3.1]], [0.05, 0.05, 0.05], or(), 6));
    return groupe(...repeter(17, (i) => bloc(0.98, 0.3, 9, bois(), -8 + i, -0.3, 1)), bloc(17, 0.24, 0.3, laque(), 0, 0.86, -3.3), ...repeter(18, (i) => rond(0.08, 0.1, 0.9, laque(), -8.4 + i, 0, -3.3, 8)), ...[-5.2, 5.2].map((x) => groupe(rond(0.05, 0.07, 1.9, laque(), x, 0, -2.9, 8), oeuf(0.24, K.papier('#ffb860', 1), [1, 1.25, 1], x, 2, -2.9))), yuda(-4.6), yuda(4.6));
  }

  return { pont_kuja, champignon_geant, cratere_patte, arc_serpent, cible_kuja, porte_montagne, portail_kuja, lampion_kuja, totem_kuja, petite_bete, statue_kuja, gradins_kuja, gong_kuja, bouclier_kuja, serpent_pierre, palais_kuja, trone_boa, tas_journaux, crane_montagne };
})(THREE, TEXTURES, KIT, BATI, LOGIS, ATELIER3D, MOBILIER, DECOUPE3D);
