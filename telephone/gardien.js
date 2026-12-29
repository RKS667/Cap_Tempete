// Fabrique par recherche/outils/publier.py : si un fichier du jeu manque, la page se recharge toute seule, ou propose de le faire.
(function () {
  'use strict';
  var CLE = 'cap-tempete.reprises', FOIS = 2, ATTENTE = 1500, PATIENCE = 8000, prevu = false;
  function lire() { try { return Number(sessionStorage.getItem(CLE)) || 0; } catch (e) { return FOIS; } }
  function garder(n) { try { if (n) sessionStorage.setItem(CLE, String(n)); else sessionStorage.removeItem(CLE); return true; } catch (e) { return false; } }
  function recharger(sinon) {
    var fini = false, une = function (f) { return function () { if (!fini) { fini = true; f(); } }; }, rate = une(sinon);
    setTimeout(rate, PATIENCE); fetch(location.href, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(une(function () { location.reload(); }), rate);
  }
  function dire() {
    if (!document.body) { setTimeout(dire, 200); return; }
    var p = document.createElement('p'), b = document.createElement('button'); p.className = 'nouveaute'; p.setAttribute('role', 'alert'); p.textContent = "Un fichier du jeu n'est pas arrivé. Vérifie ta connexion, puis réessaie.";
    b.type = 'button'; b.className = 'principal'; b.textContent = 'Actualiser'; b.onclick = function () { b.disabled = true; recharger(function () { b.disabled = false; }); }; p.appendChild(b); document.body.appendChild(p);
  }
  addEventListener('error', function (ev) {
    var n = ev.target; if (prevu || !n || !(n.tagName === 'SCRIPT' || (n.tagName === 'LINK' && n.rel === 'stylesheet'))) return; prevu = true;
    var deja = lire(); if (deja >= FOIS || !garder(deja + 1)) { dire(); return; } setTimeout(function () { recharger(dire); }, ATTENTE * (deja + 1));
  }, true);
  addEventListener('load', function () { if (!prevu) garder(0); });
})();
