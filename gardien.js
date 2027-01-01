// Fabrique par recherche/outils/publier.py : si un fichier du jeu manque ou n'est pas le bon, la page se recharge toute seule, ou propose de le faire.
(function () {
  'use strict';
  var CLE = 'cap-tempete.reprises', FOIS = 4, ATTENTE = 1500, PATIENCE = 20000, prevu = false, rates = [];
  function lire() { try { return Number(sessionStorage.getItem(CLE)) || 0; } catch (e) { return FOIS; } }
  function garder(n) { try { if (n) sessionStorage.setItem(CLE, String(n)); else sessionStorage.removeItem(CLE); return true; } catch (e) { return false; } }
  function redemander(adresse) { return fetch(adresse, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function recharger(sinon) {
    var fini = false, une = function (f) { return function () { if (!fini) { fini = true; f(); } }; }, rate = une(sinon), neufs = rates.map(function (a) { return redemander(a).catch(function () {}); });
    setTimeout(rate, PATIENCE); redemander(location.href).then(function () { return Promise.all(neufs); }).then(une(function () { location.reload(); }), rate);
  }
  function dire() {
    if (!document.body) { setTimeout(dire, 200); return; }
    var p = document.createElement('p'), b = document.createElement('button'); p.className = 'nouveaute'; p.setAttribute('role', 'alert'); p.textContent = "Un fichier du jeu n'est pas arrivé. Vérifie ta connexion, puis réessaie.";
    b.type = 'button'; b.className = 'principal'; b.textContent = 'Actualiser'; b.onclick = function () { b.disabled = true; recharger(function () { b.disabled = false; }); }; p.appendChild(b); document.body.appendChild(p);
  }
  addEventListener('error', function (ev) {
    var n = ev.target; if (!n || !(n.tagName === 'SCRIPT' || (n.tagName === 'LINK' && n.rel === 'stylesheet'))) return; rates.push(n.src || n.href); if (prevu) return; prevu = true;
    var deja = lire(); if (deja >= FOIS || !garder(deja + 1)) { dire(); return; } setTimeout(function () { recharger(dire); }, ATTENTE * (deja + 1));
  }, true);
  addEventListener('load', function () { if (!prevu) garder(0); });
})();
