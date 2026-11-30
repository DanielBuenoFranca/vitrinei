/* UI/TABS — abas acessíveis (WAI-ARIA tabs) sobre marcação existente:
   <div class="tabs" data-tabs>
     <div role="tablist"><button role="tab" aria-controls="p1">…</button>…</div>
     <div role="tabpanel" id="p1">…</div> … </div>                              */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});

  function iniciar(raiz) {
    var abas = V.$$('[role="tab"]', raiz);
    var paineis = abas.map(function (a) { return document.getElementById(a.getAttribute('aria-controls')); });

    function ativar(i, foco) {
      abas.forEach(function (a, k) {
        var on = k === i;
        a.setAttribute('aria-selected', on ? 'true' : 'false');
        a.tabIndex = on ? 0 : -1;
        if (paineis[k]) paineis[k].hidden = !on;
      });
      if (foco) abas[i].focus();
    }

    abas.forEach(function (a, i) {
      a.id = a.id || (a.getAttribute('aria-controls') + '-aba');
      if (paineis[i]) paineis[i].setAttribute('aria-labelledby', a.id);
      a.addEventListener('click', function () { ativar(i, false); });
      a.addEventListener('keydown', function (ev) {
        var n = abas.length, alvo = null;
        if (ev.key === 'ArrowRight') alvo = (i + 1) % n;
        else if (ev.key === 'ArrowLeft') alvo = (i - 1 + n) % n;
        else if (ev.key === 'Home') alvo = 0;
        else if (ev.key === 'End') alvo = n - 1;
        if (alvo !== null) { ev.preventDefault(); ativar(alvo, true); }
      });
    });
    var inicial = abas.findIndex(function (a) { return a.getAttribute('aria-selected') === 'true'; });
    ativar(inicial < 0 ? 0 : inicial, false);
  }

  V.iniciarTabs = function (raiz) { V.$$('[data-tabs]', raiz || document).forEach(iniciar); };
})();
