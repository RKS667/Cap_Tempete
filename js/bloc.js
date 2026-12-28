// Le bloc-notes du joueur, touche N : l'ecran se fige, il entoure ce qui ne va pas, l'ecrit, et reprend sa partie. La note part aussitot chez Claude (liaison.js) ;
// s'il n'est pas la, elle attend et part a son retour. « Mes notes » les relit, les corrige, les efface, et montre les reponses.
var BLOC = (function (TEMOIN, CLICHE, NOTES, LIAISON, SONS) {
  'use strict';

  const RONDS = 5, LONGUEUR = 700, LU = 1800, DUREE = 5200, CADENCE = 15000, AVEU = 'Ton navigateur refuse de garder les notes.';
  const pluriel = (n) => `${n} note${n > 1 ? 's' : ''}`, lire = (n) => (n ? n.textContent.trim().replace(/\s+/g, ' ') : ''), attend = (n) => !n.envoyee, sansReponse = (n) => !n.reponse;

  // --- ce que dit la page ------------------------------------------------------------
  /** L'ecran ouvert, ses fenetres, et les mots qu'on y lit. */
  function ecran() {
    const scene = document.getElementById('scene'), fenetres = [...document.querySelectorAll('dialog[open]')];
    return { onglet: lire(scene.querySelector('[aria-current="page"]')), titre: lire(scene.querySelector('h1, h2')), fenetres: fenetres.map((d) => d.getAttribute('aria-label') || lire(d.querySelector('h1, h2'))), mots: [...fenetres.reverse(), scene].map((n) => n.innerText.replace(/\s*\n\s*/g, '\n').trim()).join('\n---\n').slice(0, LU) };
  }
  const nommer = (n) => n.tagName.toLowerCase() + [...n.classList].map((c) => '.' + c).join('');
  /** Le plus petit morceau d'interface sous un point, ou null si c'est le monde. Une fenetre ouverte cache ce qui est derriere. */
  function toucher([x, y]) {
    const jeu = CLICHE.repere(), fenetre = [...document.querySelectorAll('dialog[open]')].at(-1), aireDe = (n) => { const r = jeu(n.getBoundingClientRect()); return x >= r.x && x <= r.x + r.l && y >= r.y && y <= r.y + r.h ? r.l * r.h : 0; };
    const vise = [...(fenetre || document.getElementById('scene')).querySelectorAll('*')].map((n) => ({ n, aire: aireDe(n) })).filter(({ n, aire }) => aire > 0 && aire < CLICHE.L * CLICHE.H * 0.6 && n.checkVisibility({ opacityProperty: true, visibilityProperty: true })).sort((a, b) => a.aire - b.aire || (a.n.contains(b.n) ? 1 : -1))[0]; if (!vise) return null;
    const chemin = []; for (let n = vise.n; n && n.id !== 'scene' && chemin.length < 4; n = n.parentElement) chemin.unshift(nommer(n)); return { chemin: chemin.join(' > '), texte: lire(vise.n).slice(0, 120) };
  }
  /** Pose un fichier dans les telechargements du joueur. */
  function telecharger({ nom, contenu }) { const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' })), a = document.createElement('a'); a.href = url; a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
  /** Demande un fichier au joueur, et le lit. Ne rend rien s'il change d'avis, null si le fichier est trop gros ou illisible. poidsMax : en octets. */
  function demanderFichier(poidsMax) {
    return new Promise((fini) => {
      const n = document.createElement('input'), rendre = (x) => { n.remove(); fini(x); }; n.type = 'file'; n.accept = '.json,application/json'; n.hidden = true; n.addEventListener('cancel', () => rendre(undefined));
      n.addEventListener('change', () => { const f = n.files[0]; if (!f) rendre(undefined); else if (f.size > poidsMax) rendre(null); else f.text().then(rendre, (err) => { console.warn('Fichier illisible', err); rendre(null); }); }); document.body.append(n); n.click();
    });
  }
  /** Une fenetre du bloc : rien de ce qu'on y fait n'arrive au jeu. */
  function etancher(d) { ['keydown', 'pointerdown', 'pointermove', 'click', 'wheel'].forEach((n) => d.addEventListener(n, (ev) => ev.stopPropagation())); return d; }
  /** Ouvre une fenetre du bloc et la garde devant : une scene qui se leverait au meme moment la cacherait, et le jeu resterait fige. */
  function garderDevant(d) {
    const connues = new Set(document.querySelectorAll('dialog[open]')), veille = new MutationObserver(() => { if (!d.isConnected) { veille.disconnect(); return; } const neuves = [...document.querySelectorAll('dialog[open]')].filter((x) => x !== d && !connues.has(x)); if (!neuves.length) return; neuves.forEach((x) => connues.add(x)); const la = document.activeElement; d.close(); d.showModal(); if (d.contains(la)) la.focus(); });
    d.showModal(); veille.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  }

  /** ctx : { el, actif() : le mode est-il allume, rendu() : 'HD' ou 'classique', reglages() }. */
  function creer(ctx) {
    const { el } = ctx, cadre = document.getElementById('cadre'); let ouvert = false, brouillon = '', films = [], enSuspens = false, envois = Promise.resolve(false);

    // --- les annonces, par-dessus tout, scenes comprises -----------------------------------
    const avis = el('div', { classe: 'bloc-avis', popover: 'manual', role: 'status' }); document.body.append(avis);
    function annoncer(titre, texte, genre = 'vert') { if (!avis.showPopover) return; const n = el('div', { classe: `note-vol ${genre}` }, el('b', {}, titre), el('span', {}, texte)); if (avis.matches(':popover-open')) avis.hidePopover(); avis.append(n); avis.showPopover(); setTimeout(() => { n.remove(); if (!avis.children.length) avis.hidePopover(); }, DUREE); }

    // --- l'onglet et la touche ---------------------------------------------------------
    const compte = el('small', { hidden: true }), onglet = el('button', { classe: 'bloc-onglet', title: 'Une note pour Claude (N)', 'aria-label': 'Une note pour Claude', 'aria-keyshortcuts': 'N', hidden: true, clic: () => poser() }, 'N', compte); cadre.append(onglet);
    onglet.addEventListener('mousedown', (ev) => ev.preventDefault()); // le clavier reste au jeu
    const montrer = () => { onglet.hidden = !ctx.actif(); };
    window.addEventListener('keydown', (ev) => { if (ouvert || onglet.hidden || ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || ev.key.toLowerCase() !== 'n' || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return; ev.preventDefault(); ev.stopImmediatePropagation(); poser(); }, true); // avant le jeu : une scene garde toutes les touches pour elle

    // --- l'envoi --------------------------------------------------------------------------
    /** Envoie ce qui attend et rapporte les reponses. Rend vrai si Claude est joignable. */
    async function passer() {
      const l = await NOTES.toutes(), { ouvert: la, recues, reponses } = await LIAISON.passer(l.filter(attend)), quand = new Date().toISOString();
      for (const n of l) {
        if (recues.includes(n.id)) await (n.annulee ? NOTES.oter(n.id) : NOTES.changer(n.id, (f) => (f.texte === n.texte && !f.annulee ? NOTES.alleger(f, quand) : null)));
        const dit = reponses[n.id]; if (dit && dit !== n.reponse && !n.annulee) { await NOTES.changer(n.id, (f) => ({ ...f, reponse: dit })); annoncer('Claude a répondu', dit, 'or'); }
      }
      await compter(); return la;
    }
    /** Un envoi a la fois, dans l'ordre. */
    const expedier = () => (envois = envois.then(passer).catch((err) => { console.warn('Envoi des notes', err); return false; }));
    /** Combien de notes n'ont pas encore pu partir : l'onglet le dit. */
    async function compter() { const l = await NOTES.toutes(), restent = l.filter((n) => attend(n) && !n.annulee).length; enSuspens = l.some((n) => attend(n) || sansReponse(n)); compte.textContent = String(restent); compte.hidden = !restent; }
    setInterval(() => { if (enSuspens && ctx.actif()) expedier(); }, CADENCE);

    // --- figer et reprendre --------------------------------------------------------------
    function figer() { ouvert = true; TEMOIN.figer(true); films = [...document.querySelectorAll('video')].filter((v) => !v.paused); films.forEach((v) => v.pause()); }
    function reprendre() { ouvert = false; TEMOIN.figer(false); films.forEach((v) => { if (v.isConnected) v.play().catch((err) => console.warn('Film refusé', err)); }); films = []; }

    // --- ecrire une note ---------------------------------------------------------------------
    function poser() { if (ouvert) return; figer(); requestAnimationFrame(() => { let photo = null; try { photo = CLICHE.prendre(); } catch (err) { console.warn('Image de la note manquée', err); } ecrire(photo); }); } // juste apres l'image du jeu
    function ecrire(photo) {
      const vu = ecran(), avant = TEMOIN.relever(), marques = [], enBas = !avant.scene && !avant.combat && !document.querySelector('.parole');
      const texte = el('textarea', { rows: 3, maxlength: LONGUEUR, placeholder: 'Ce qui ne va pas, ou ce que tu voudrais…', 'aria-label': 'Ta note' }), aide = el('p', { classe: 'bloc-aide', role: 'status' }, 'Clique à l\'écran pour entourer l\'endroit. Entrée envoie la note.');
      const ronds = el('div', { classe: 'bloc-ronds' }), carte = el('section', { classe: 'bloc-carte' + (enBas ? '' : ' haut') }), plateau = el('div', { classe: 'bloc-plateau' }, ronds, carte), d = etancher(el('dialog', { classe: 'bloc-notes', 'aria-label': 'Une note pour Claude' }, plateau));
      const ajuster = () => { plateau.style.transform = cadre.style.transform; }, clore = () => { window.removeEventListener('resize', ajuster); d.close(); d.remove(); }, renoncer = () => { brouillon = texte.value; clore(); reprendre(); };
      const dessiner = () => { ronds.replaceChildren(...marques.map(([x, y], n) => el('button', { classe: 'bloc-rond', style: `left:${x}px;top:${y}px`, 'aria-label': `Enlever le rond ${n + 1}`, clic: () => { marques.splice(n, 1); dessiner(); } }, el('b', {}, String(n + 1))))); texte.focus(); };
      const entourer = (ev) => { if (ev.target.closest('.bloc-carte, .bloc-rond')) return; const b = plateau.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * CLICHE.L, y = (ev.clientY - b.top) / b.height * CLICHE.H; if (x < 0 || y < 0 || x > CLICHE.L || y > CLICHE.H) return; if (marques.length >= RONDS) marques.shift(); marques.push([x, y]); SONS.jouer('clic'); dessiner(); };
      async function envoyer() {
        if (!texte.value.trim()) { aide.textContent = 'Écris d\'abord quelques mots.'; texte.focus(); return; }
        const note = NOTES.creer({ texte: texte.value, marques, releve: TEMOIN.relever(marques), ecran: vu, rendu: ctx.rendu(), reglages: ctx.reglages(), fenetre: [window.innerWidth, window.innerHeight], ...(photo ? CLICHE.finir(photo, marques) : { image: null, vignette: null }) }); clore(); try { note.marques.forEach((m) => { m.element = toucher([m.x, m.y]); }); } catch (err) { console.warn('Interface illisible', err); } reprendre();
        try { await NOTES.garder(note); } catch (err) { console.warn('Note perdue', err); brouillon = note.texte; annoncer(AVEU, 'Ton texte t\'attend : appuie sur N.', 'or'); return; }
        brouillon = ''; SONS.jouer('parfait'); const la = await expedier(); annoncer(la ? 'Envoyée à Claude' : 'Note gardée', la ? 'Sa réponse s\'affichera ici.' : 'Claude n\'est pas là : elle partira toute seule à son retour.');
      }
      carte.append(el('header', {}, el('h2', {}, 'Une note pour Claude'), el('small', {}, NOTES.situer(avant, vu))), texte, aide, el('div', { classe: 'rangee' }, el('button', { classe: 'principal', clic: envoyer }, 'Envoyer'), el('button', { clic: renoncer }, 'Annuler'), el('button', { title: 'Pour voir ce que la feuille cache', clic: () => { carte.classList.toggle('haut'); texte.focus(); } }, 'Déplacer'), el('button', { classe: 'bloc-liens', clic: () => { brouillon = texte.value; clore(); lister(); } }, 'Mes notes')));
      texte.value = brouillon; texte.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); if (!ev.repeat) envoyer(); } });
      d.addEventListener('cancel', (ev) => { ev.preventDefault(); renoncer(); }); plateau.addEventListener('click', entourer); document.body.append(d); ajuster(); window.addEventListener('resize', ajuster); garderDevant(d); texte.focus();
    }

    // --- mes notes -----------------------------------------------------------------------------
    const etatDe = (n) => (n.reponse ? el('em', { classe: 'faite' }, `Claude : ${n.reponse}`) : n.envoyee ? el('em', {}, 'Envoyée') : el('em', { classe: 'neuve' }, 'En attente de Claude'));
    async function lister() {
      const d = etancher(el('dialog', { classe: 'aide journal bloc-liste', 'aria-label': 'Mes notes' })), clore = () => { d.close(); d.remove(); reprendre(); };
      const essayer = async (faire) => { try { await faire(); const la = await expedier(); if (d.isConnected) await peindre(la); } catch (err) { console.warn('Notes', err); annoncer(AVEU, 'Rien n\'a changé.', 'or'); } };
      function fiche(n) {
        const mots = el('p', {}, n.texte), champ = el('textarea', { rows: 3, maxlength: LONGUEUR, 'aria-label': 'Ta note', hidden: true }), outils = el('div', { classe: 'rangee' }), petit = (nom, clic, genre = '') => el('button', { classe: `petit ${genre}`, clic }, nom); champ.value = n.texte;
        const calme = () => { mots.hidden = false; champ.hidden = true; outils.replaceChildren(petit('Corriger', corriger), petit('Effacer', effacer)); };
        const corriger = () => { mots.hidden = true; champ.hidden = false; champ.focus(); outils.replaceChildren(petit('Renvoyer', () => essayer(() => NOTES.changer(n.id, (f) => ({ ...f, texte: champ.value.trim() || f.texte, envoyee: null, reponse: null })))), petit('Annuler', calme)); };
        const effacer = () => { outils.replaceChildren(petit('Oui, effacer', () => essayer(() => NOTES.changer(n.id, (f) => ({ ...NOTES.alleger(f, null), vignette: null, annulee: true }))), 'danger'), petit('Non', calme)); outils.lastChild.focus(); };
        calme(); return el('li', {}, n.vignette ? el('img', { src: n.vignette, alt: '', width: 224, height: 126 }) : el('span', { classe: 'bloc-vide' }), el('div', {}, el('b', {}, n.lieu), el('small', {}, NOTES.enClair(n.quand), ' ', etatDe(n)), mots, champ, outils));
      }
      async function peindre(la) {
        const l = (await NOTES.toutes()).filter((n) => !n.annulee), restent = l.filter(attend), dit = !l.length ? 'Rien pour l\'instant. Appuie sur N quand quelque chose te gêne.' : !restent.length ? 'Tout est chez Claude, avec l\'endroit exact et l\'image de ton écran.' : la === null ? 'Je cherche Claude…' : `Claude n'est pas là. ${restent.length > 1 ? 'Tes notes partiront toutes seules' : 'Ta note partira toute seule'} à son retour, le jeu ouvert.`;
        d.replaceChildren(el('header', {}, el('h2', {}, 'Mes notes'), restent.length && la === false ? el('button', { title: 'À joindre à la main, si rien ne passe', clic: () => telecharger(NOTES.fichier(restent)) }, 'En faire un fichier') : el('span', {}), el('button', { clic: clore }, 'Fermer')), el('div', { classe: 'journal-page' }, el('p', { role: 'status' }, l.length ? `${pluriel(l.length)}. ${dit}` : dit), el('ul', { classe: 'bloc-fiches' }, ...l.map(fiche))));
      }
      d.addEventListener('cancel', (ev) => { ev.preventDefault(); clore(); }); cadre.append(d); try { await peindre(null); } catch (err) { console.warn('Notes', err); d.replaceChildren(el('p', {}, AVEU), el('button', { clic: clore }, 'Fermer')); } garderDevant(d); d.querySelector('button').focus(); essayer(() => null);
    }

    montrer(); expedier(); return { montrer, poser, lister };
  }

  return { creer, ecran, toucher, telecharger, demanderFichier };
})(TEMOIN, CLICHE, NOTES, LIAISON, SONS);
