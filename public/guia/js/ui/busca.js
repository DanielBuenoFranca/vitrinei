/* UI/BUSCA — paleta de busca global (Ctrl+K ou "/"): acha por ID ou por texto, sem acento. */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  var LIMITE = 40;

  /** Resultados ordenados: ID exato > prefixo de ID > título > texto. */
  V.buscar = function (consulta) {
    var q = V.norm(consulta).trim();
    if (!q) return [];
    var termos = q.split(/\s+/);
    var achados = [];
    V.todos.forEach(function (e) {
      for (var i = 0; i < termos.length; i++) if (e.norm.indexOf(termos[i]) < 0) return;
      var id = V.norm(e.id), tit = V.norm(e.titulo), pontos = 0;
      if (id === q) pontos = 1000;
      else if (id.indexOf(q) === 0) pontos = 500 - id.length;
      else if (id.indexOf(termos[0]) >= 0) pontos = 200;
      else if (tit.indexOf(termos[0]) === 0) pontos = 120;
      else if (tit.indexOf(termos[0]) > 0) pontos = 80;
      else pontos = 10;
      achados.push({ e: e, p: pontos - Math.min(tit.length, 80) / 100 });
    });
    achados.sort(function (a, b) { return b.p - a.p; });
    return achados.slice(0, LIMITE).map(function (a) { return a.e; });
  };

  var dlg, entrada, lista, rodape, resultados = [], sel = -1;

  function desenhar() {
    V.limpar(lista);
    sel = resultados.length ? 0 : -1;
    resultados.forEach(function (e, i) {
      lista.appendChild(h('li', { role: 'presentation' },
        h('button', { type: 'button', class: 'busca-item', role: 'option', id: 'bi-' + i, 'aria-selected': i === 0 ? 'true' : 'false',
          dataset: { i: i }, onclick: function () { escolher(i); } },
          h('span', null, h('span', { class: 'ref' }, e.id), h('span', { class: 'sub' }, V.DOCS[e.cat.doc])),
          h('span', null, h('span', { class: 'tit' }, V.curto(e.titulo, 110)), h('span', { class: 'sub' }, e.cat.rotulo)))));
    });
    rodape.textContent = entrada.value.trim()
      ? (resultados.length ? resultados.length + (resultados.length === LIMITE ? '+' : '') + ' resultado(s). ↑↓ navega, Enter abre, Esc fecha.' : 'Nada encontrado. Tente o ID (RN-115), uma tabela (orders) ou uma palavra.')
      : 'Digite um ID (RN-115, TD-049, MVP-046) ou palavras (estoque reserva, process-sale).';
    entrada.setAttribute('aria-activedescendant', sel >= 0 ? 'bi-0' : '');
  }

  function marcar(i) {
    if (!resultados.length) return;
    sel = (i + resultados.length) % resultados.length;
    V.$$('.busca-item', lista).forEach(function (b, k) { b.setAttribute('aria-selected', k === sel ? 'true' : 'false'); });
    var atual = V.$('#bi-' + sel);
    entrada.setAttribute('aria-activedescendant', 'bi-' + sel);
    if (atual && atual.scrollIntoView) atual.scrollIntoView({ block: 'nearest' });
  }

  function escolher(i) {
    var e = resultados[i];
    if (!e) return;
    dlg.close();
    V.abrir(e.chave);
  }

  function montar() {
    if (dlg) return;
    entrada = h('input', { type: 'search', class: 'campo', placeholder: 'Buscar RN-115, TD-049, estoque, process-sale…',
      'aria-label': 'Buscar no guia', autocomplete: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'busca-lista' });
    lista = h('ul', { class: 'busca-lista', id: 'busca-lista', role: 'listbox', 'aria-label': 'Resultados' });
    rodape = h('div', { class: 'busca-rodape', 'aria-live': 'polite' });
    dlg = h('dialog', { class: 'busca', 'aria-label': 'Busca global' }, h('div', { class: 'busca-entrada' }, entrada), lista, rodape);
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
    entrada.addEventListener('input', function () { resultados = V.buscar(entrada.value); desenhar(); });
    entrada.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); marcar(sel + 1); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcar(sel - 1); }
      else if (ev.key === 'Enter') { ev.preventDefault(); escolher(sel); }
      else if (ev.key === 'Escape') { ev.preventDefault(); dlg.close(); } // no type=search, o Esc só limparia o campo
    });
    document.body.appendChild(dlg);
  }

  V.abrirBusca = function (texto) {
    montar();
    if (V.fecharDetalhe) V.fecharDetalhe();
    if (!dlg.open) dlg.showModal();
    entrada.value = texto || '';
    resultados = V.buscar(entrada.value);
    desenhar();
    entrada.focus();
    entrada.select();
  };
  V.fecharBusca = function () { if (dlg && dlg.open) dlg.close(); };

  document.addEventListener('keydown', function (ev) {
    var digitando = /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target.tagName || '')) || ev.target.isContentEditable;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); V.abrirBusca(); }
    else if (ev.key === '/' && !digitando && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); V.abrirBusca(); }
  });
})();
