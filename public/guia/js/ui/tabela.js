/* UI/TABELA — tabela com busca, filtros por coluna e ordenação.
   V.tabela({ colunas, linhas, filtros, busca, ref, caption, vazio })
     colunas: [{ k, t, classe, num, render(item) -> Node|string, valor(item) -> texto p/ ordenar }]
     filtros: [{ rotulo, valor(item) -> string, ordem?: [valores na ordem desejada] }]
     busca:   true (usa todas as colunas) ou fn(item) -> texto pesquisável
     ref:     fn(item) -> chave do detalhe (a linha inteira vira clicável)  */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;

  function textoCelula(c, item) {
    if (c.valor) return c.valor(item);
    var v = item[c.k];
    return v == null ? '' : String(v);
  }

  V.tabela = function (op) {
    var cols = op.colunas, linhas = op.linhas;
    var estado = { q: '', filtros: {}, ordem: -1, dir: 1 };
    var visiveis = linhas.length;

    var info = h('span', { class: 'filtros-info', 'aria-live': 'polite' });
    var barra = h('div', { class: 'filtros' });
    var tbody = h('tbody');
    var vazio = h('div', { class: 'vazio', hidden: true }, op.vazio || 'Nada encontrado com esses filtros.');

    // linhas (nós criados uma vez; filtro só alterna hidden)
    var nos = linhas.map(function (item) {
      var tr = h('tr', op.ref ? { dataset: { ref: op.ref(item) }, tabindex: '0' } : null);
      cols.forEach(function (c) {
        var conteudo = c.render ? c.render(item) : textoCelula(c, item);
        tr.appendChild(h('td', { class: (c.classe || '') + (c.num ? ' num' : '') }, conteudo));
      });
      var indice = V.norm((typeof op.busca === 'function' ? op.busca(item)
        : cols.map(function (c) { return textoCelula(c, item); }).join(' ')) + ' ' + (op.ref ? op.ref(item) : ''));
      return { tr: tr, item: item, indice: indice };
    });
    nos.forEach(function (n) { tbody.appendChild(n.tr); });

    function aplicar() {
      var termos = V.norm(estado.q).split(/\s+/).filter(Boolean);
      visiveis = 0;
      nos.forEach(function (n) {
        var ok = termos.every(function (t) { return n.indice.indexOf(t) >= 0; });
        if (ok) (op.filtros || []).forEach(function (f, i) {
          var sel = estado.filtros[i];
          if (sel && f.valor(n.item) !== sel) ok = false;
        });
        n.tr.hidden = !ok;
        if (ok) visiveis++;
      });
      info.textContent = visiveis === linhas.length ? linhas.length + ' itens' : visiveis + ' de ' + linhas.length;
      vazio.hidden = visiveis > 0;
    }

    // controles
    if (op.busca) {
      var campoBusca = h('input', { type: 'search', class: 'campo', placeholder: 'Filtrar…', 'aria-label': 'Filtrar tabela',
        oninput: function (ev) { estado.q = ev.target.value; aplicar(); } });
      barra.appendChild(h('label', { class: 'busca-campo' }, 'Busca', campoBusca));
    }
    (op.filtros || []).forEach(function (f, i) {
      var valores = f.ordem || Array.from(new Set(linhas.map(f.valor))).filter(Boolean).sort(function (a, b) { return a.localeCompare(b, 'pt-BR', { numeric: true }); });
      var sel = h('select', { class: 'campo', 'aria-label': f.rotulo, onchange: function (ev) { estado.filtros[i] = ev.target.value; aplicar(); } },
        h('option', { value: '' }, 'Todos'),
        valores.map(function (v) { return h('option', { value: v }, f.rotulos && f.rotulos[v] ? f.rotulos[v] : v); }));
      barra.appendChild(h('label', null, f.rotulo, sel));
    });
    barra.appendChild(info);

    // cabeçalho com ordenação
    var ths = cols.map(function (c, i) {
      var th = h('th', { scope: 'col', class: c.num ? 'num' : '' },
        c.ordenar === false ? c.t : h('button', { type: 'button', onclick: function () { ordenar(i); } }, c.t));
      return th;
    });
    function ordenar(i) {
      estado.dir = estado.ordem === i ? -estado.dir : 1;
      estado.ordem = i;
      var c = cols[i];
      nos.sort(function (a, b) {
        var x = textoCelula(c, a.item), y = textoCelula(c, b.item);
        return estado.dir * x.localeCompare(y, 'pt-BR', { numeric: true });
      });
      nos.forEach(function (n) { tbody.appendChild(n.tr); });
      ths.forEach(function (th, k) {
        if (k === i) th.setAttribute('aria-sort', estado.dir === 1 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort');
      });
    }

    var tabela = h('table', { class: 'tab' },
      op.caption ? h('caption', { class: 'sr-only' }, op.caption) : null,
      h('thead', null, h('tr', null, ths)), tbody);
    var el = h('div', { class: 'tabela-bloco' }, (op.busca || (op.filtros && op.filtros.length)) ? barra : null,
      h('div', { class: 'tabela-wrap' + (op.semAltura ? ' sem-altura' : '') }, tabela), vazio);
    aplicar();
    return el;
  };

  /** Tabela simples (sem filtros): V.tabelaSimples(['Col A','Col B'], [[a,b],...]) */
  V.tabelaSimples = function (cabecalho, linhas, opcoes) {
    opcoes = opcoes || {};
    return h('div', { class: 'tabela-wrap sem-altura' }, h('table', { class: 'tab' },
      opcoes.caption ? h('caption', null, opcoes.caption) : null,
      h('thead', null, h('tr', null, cabecalho.map(function (c, i) {
        return h('th', { scope: 'col', class: opcoes.num && opcoes.num.indexOf(i) >= 0 ? 'num' : '' }, c); }))),
      h('tbody', null, linhas.map(function (l) {
        return h('tr', null, l.map(function (c, i) {
          return h('td', { class: opcoes.num && opcoes.num.indexOf(i) >= 0 ? 'num' : '' }, c); }));
      }))));
  };
})();
