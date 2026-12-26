// Les notes du joueur : ce qu'il a ecrit, l'endroit exact ou il etait, et l'image de son ecran. Elles vivent a part des parties, dans leur propre reserve : les images prennent de la place.
var NOTES = (function () {
  'use strict';

  const BASE = 'localgameop.notes', RESERVE = 'notes', FICHIER = 'cap-tempete-notes';

  const deux = (n) => String(n).padStart(2, '0');
  /** 2026-12-25-1630 : dans l'ordre du temps quand on trie par nom. */
  const dater = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}-${deux(d.getHours())}${deux(d.getMinutes())}`;
  /** Le jour et l'heure, pour etre lus. */
  const enClair = (iso) => { const d = new Date(iso); return `${deux(d.getDate())}/${deux(d.getMonth() + 1)} à ${d.getHours()} h ${deux(d.getMinutes())}`; };

  /** Ou est le joueur, en quelques mots. ou : ce que disent les ecrans (temoin.js). ecran : { titre, onglet, fenetres } lus sur la page. */
  function situer(ou, ecran) {
    const { scene, combat, ile } = ou, fenetre = (ecran.fenetres || []).filter(Boolean).at(-1), menu = ecran.onglet || ecran.titre || 'Menu';
    if (scene) return `Scène « ${scene.titre} »${scene.plan >= 0 ? `, plan ${scene.plan + 1}` : ''}`;
    if (combat) return `Combat : ${combat.titre}${combat.manche ? `, manche ${combat.manche}` : ''}`;
    const la = ile ? `${ecran.titre && ecran.titre !== ile.nom ? `${ecran.titre}, ` : ''}${ile.nom} (${Math.round(ile.x)}, ${Math.round(ile.y)})` : menu; return fenetre ? `${la}, fenêtre « ${fenetre} »` : la;
  }

  /** Une note complete. marques : [[x, y]] sur 1280 x 720. L'image et la partie ne restent ici que le temps d'arriver chez Claude ; la vignette suffit ensuite. */
  function creer({ texte, marques, releve, ecran, rendu, reglages, fenetre, image, vignette, quand = new Date() }) {
    const { partie, ...ou } = releve; return { id: `n${quand.toISOString().replace(/\D/g, '')}`, quand: quand.toISOString(), texte: texte.trim(), lieu: situer(ou, ecran), marques: marques.map(([x, y]) => ({ x: Math.round(x), y: Math.round(y), element: null })), ou, ecran, rendu, reglages, fenetre, vignette, image, partie: partie || null, envoyee: null, reponse: null };
  }
  /** La meme, une fois recue par Claude : sans ce qui pese. */
  function alleger(note, quand) { const { image, partie, ...reste } = note; return { ...reste, envoyee: quand }; }

  /** Au cas ou rien ne passe : les notes dans un fichier, de la plus ancienne a la plus recente. */
  function fichier(notes, quand = new Date()) { return { nom: `${FICHIER}-${dater(quand)}.json`, contenu: JSON.stringify({ jeu: 'Cap Tempête', format: 1, quand: quand.toISOString(), notes: [...notes].sort((a, b) => a.quand.localeCompare(b.quand)) }) }; }

  // --- la reserve ------------------------------------------------------------------
  let base = null;
  const ouvrir = () => new Promise((ok, non) => { const d = indexedDB.open(BASE, 1); d.onupgradeneeded = () => d.result.createObjectStore(RESERVE, { keyPath: 'id' }); d.onsuccess = () => ok(d.result); d.onerror = () => non(d.error); d.onblocked = () => non(new Error('réserve occupée par un autre onglet')); });
  /** Une operation sur la reserve. La promesse n'est tenue qu'une fois tout vraiment ecrit. */
  async function avec(mode, faire) { base = base || await ouvrir(); return new Promise((ok, non) => { const t = base.transaction(RESERVE, mode), q = faire(t.objectStore(RESERVE)); t.oncomplete = () => ok(q.result); t.onerror = () => non(t.error); t.onabort = () => non(t.error); }); }
  /** Toutes les notes, la plus recente d'abord. */
  const toutes = async () => (await avec('readonly', (r) => r.getAll())).sort((a, b) => b.quand.localeCompare(a.quand)), garder = (note) => avec('readwrite', (r) => r.put(note)), oter = (id) => avec('readwrite', (r) => r.delete(id));
  /** Change une note d'un seul geste : faire(note) rend la nouvelle, ou null pour n'y pas toucher. Ce que le joueur ecrit au meme moment n'est donc jamais perdu. */
  const changer = (id, faire) => avec('readwrite', (r) => { const q = r.get(id); q.onsuccess = () => { const n = q.result && faire(q.result); if (n) r.put(n); }; return q; });

  return { FICHIER, dater, enClair, situer, creer, alleger, fichier, toutes, garder, oter, changer };
})();
if (typeof module !== 'undefined') module.exports = NOTES;
