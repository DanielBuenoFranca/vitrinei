/* MAIN — inicialização: tema, catálogo, renderização das seções, navegação, deep links */
(function () {
  'use strict';
  var V = window.VITRINEI;
  var h = V.h;

  function renderizar() {
    V.$$('[data-render]').forEach(function (el) {
      var nome = el.dataset.render, fn = V.render[nome];
      if (!fn) { console.warn('Renderizador não encontrado: ' + nome); return; }
      try { fn(el); }
      catch (erro) {
        console.error('Falha ao renderizar "' + nome + '"', erro);
        el.appendChild(V.callout('bad', 'Não consegui montar este bloco (' + nome + '). ', h('p', null, String(erro && erro.message || erro))));
      }
    });
  }

  /* ── navegação lateral com scroll-spy ───────────────────────── */
  function navegacao() {
    var links = V.$$('.nav-list a');
    var secoes = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    function marcar(id) {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    if ('IntersectionObserver' in window) {
      var visivel = {};
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) { visivel[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
        var melhor = null, max = 0;
        secoes.forEach(function (s) { if ((visivel[s.id] || 0) > max) { max = visivel[s.id]; melhor = s.id; } });
        if (melhor) marcar(melhor);
      }, { rootMargin: '-15% 0px -55% 0px', threshold: [0, 0.05, 0.2, 0.5, 1] });
      secoes.forEach(function (s) { obs.observe(s); });
    }
    links.forEach(function (a) {
      a.addEventListener('click', function () { document.body.removeAttribute('data-nav-open'); });
    });
    var menu = V.$('#menu-btn');
    if (menu) menu.addEventListener('click', function () {
      var aberto = document.body.hasAttribute('data-nav-open');
      if (aberto) document.body.removeAttribute('data-nav-open'); else document.body.setAttribute('data-nav-open', '');
      menu.setAttribute('aria-expanded', aberto ? 'false' : 'true');
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && document.body.hasAttribute('data-nav-open')) {
        document.body.removeAttribute('data-nav-open');
        if (menu) menu.setAttribute('aria-expanded', 'false');
      }
    });
    var corpo = document.body;
    // o clique no fundo escurecido (pseudo-elemento do body) fecha o menu no mobile
    corpo.addEventListener('click', function (ev) {
      if (corpo.hasAttribute('data-nav-open') && ev.target === corpo) corpo.removeAttribute('data-nav-open');
    });
  }

  /* ── cabeçalho: busca e tema ────────────────────────────────── */
  function cabecalho() {
    var busca = V.$('#abrir-busca');
    if (busca) busca.addEventListener('click', function () { V.abrirBusca(); });
    var tema = V.$('#alternar-tema');
    function rotulo() {
      var escuro = V.tema.atual() === 'espacial';
      V.limpar(tema).appendChild(document.createTextNode(escuro ? '☾' : '☀'));
      tema.appendChild(h('span', { class: 'rot' }, escuro ? ' Espacial' : ' Comercial'));
      tema.setAttribute('aria-label', 'Tema atual: ' + (escuro ? 'Espacial (escuro)' : 'Comercial (claro)') + '. Alternar tema.');
    }
    if (tema) { tema.addEventListener('click', function () { V.tema.alternar(); rotulo(); }); rotulo(); }
  }

  /* ── deep link: #RN-115 abre o detalhe ──────────────────────── */
  function porHash() {
    var e = V.resolver(location.hash);
    if (e) { V.abrir(e.chave); return; }
    // parece um ID (RN-999) mas não existe nos documentos: avisa em vez de ficar parado
    var texto = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (/^[A-Za-z]{1,6}(-[A-Za-z]{1,4})?-\d{1,3}(~\d{1,3})?$/.test(texto)) V.toast('Não achei ' + texto + ' nos documentos');
  }

  function iniciar() {
    V.tema.iniciar();
    V.iniciarCatalogo();
    renderizar();
    V.iniciarTabs();
    navegacao();
    cabecalho();
    window.addEventListener('hashchange', porHash);
    porHash();
    document.documentElement.setAttribute('data-pronto', '');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
