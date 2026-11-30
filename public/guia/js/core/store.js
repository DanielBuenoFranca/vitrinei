/* CORE/STORE — preferências persistidas (tema) com fallback quando o storage é bloqueado */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var CHAVE = 'vitrinei-guia-tema';
  var TEMAS = ['espacial', 'comercial'];

  function ler() {
    try { return window.localStorage.getItem(CHAVE); } catch (e) { return null; }
  }
  function gravar(v) {
    try { window.localStorage.setItem(CHAVE, v); } catch (e) { /* storage bloqueado: segue sem persistir */ }
  }

  V.tema = {
    atual: function () { return document.documentElement.getAttribute('data-theme') || 'espacial'; },
    aplicar: function (nome) {
      if (TEMAS.indexOf(nome) < 0) nome = 'espacial';
      document.documentElement.setAttribute('data-theme', nome);
      gravar(nome);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', nome === 'espacial' ? '#0B0E14' : '#F8FAFC');
      return nome;
    },
    alternar: function () { return V.tema.aplicar(V.tema.atual() === 'espacial' ? 'comercial' : 'espacial'); },
    iniciar: function () {
      // Espacial é o tema padrão do design system do Vitrinei; só muda se o usuário já escolheu outro
      return V.tema.aplicar(ler() || 'espacial');
    }
  };
})();
