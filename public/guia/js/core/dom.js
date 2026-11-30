/* CORE/DOM — criação de nós sem innerHTML, normalização de texto e formatação.
   Tudo que vem dos dados entra por textContent, então não há injeção de HTML. */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});

  function anexar(pai, filho) {
    if (filho == null || filho === false) return;
    if (Array.isArray(filho)) { filho.forEach(function (f) { anexar(pai, f); }); return; }
    pai.appendChild(filho.nodeType ? filho : document.createTextNode(String(filho)));
  }

  /** h('div', {class:'x', dataset:{a:1}, onclick:fn}, filhos...) */
  V.h = function (tag, attrs) {
    var el = document.createElement(tag);
    var i = 2;
    if (attrs && (typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs))) { i = 1; attrs = null; }
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { el.dataset[d] = v[d]; });
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (; i < arguments.length; i++) anexar(el, arguments[i]);
    return el;
  };

  V.$ = function (sel, raiz) { return (raiz || document).querySelector(sel); };
  V.$$ = function (sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); };

  V.limpar = function (el) { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  /** minúsculas, sem acento: base das buscas */
  V.norm = function (s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  };

  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var num = new Intl.NumberFormat('pt-BR');
  var pct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
  /** valores monetários são tratados em centavos inteiros */
  V.brl = function (centavos) { return brl.format(centavos / 100); };
  V.num = function (n) { return num.format(n); };
  V.pct = function (n) { return pct.format(n) + '%'; };

  /** "001–002, 006" -> [1, 2, 6] ("Transversal" -> []) */
  V.expandir = function (texto) {
    var saida = [];
    String(texto || '').split(',').forEach(function (parte) {
      var m = parte.match(/(\d+)\s*[–-]\s*(\d+)|(\d+)/);
      if (!m) return;
      if (m[3]) { saida.push(parseInt(m[3], 10)); return; }
      for (var n = parseInt(m[1], 10); n <= parseInt(m[2], 10); n++) saida.push(n);
    });
    return saida;
  };

  V.pad = function (n, tam) { return String(n).padStart(tam || 3, '0'); };

  /* ── Elementos visuais recorrentes ─────────────────────────── */
  V.STATUS = {
    implementado: { rotulo: 'Implementado', tom: 'ok' },
    evidencia: { rotulo: 'Evidência em código', tom: 'info' },
    parcial: { rotulo: 'Parcial', tom: 'warn' },
    demo: { rotulo: 'Demonstrativo', tom: 'demo' },
    validar: { rotulo: 'A validar', tom: 'muted' },
    nao: { rotulo: 'Não implementado', tom: 'bad' }
  };

  V.badge = function (texto, tom, semPonto) {
    return V.h('span', { class: 'badge' + (semPonto ? ' sem-ponto' : ''), 'data-tone': tom || 'muted' }, texto);
  };
  V.badgeStatus = function (chave) {
    var s = V.STATUS[chave] || { rotulo: chave, tom: 'muted' };
    return V.badge(s.rotulo, s.tom);
  };
  V.badgePrio = function (p) {
    if (!p) return V.badge('Condicional', 'warn');
    return V.badge(p, p === 'P0' ? 'info' : 'muted', true);
  };

  /** botão que abre o detalhe de um item pelo ID (ver ui/drawer.js) */
  V.ref = function (chave, rotulo) {
    return V.h('button', { type: 'button', class: 'ref', dataset: { ref: chave },
      'aria-label': 'Abrir detalhe de ' + (rotulo || chave) }, rotulo || chave.split('~')[0]);
  };

  V.callout = function (tom, titulo, filhos) {
    var icones = { info: 'ℹ', warn: '⚠', bad: '⛔', ok: '✔', prop: '✎' };
    var t = tom === 'prop' ? 'demo' : tom;
    return V.h('div', { class: 'callout', 'data-tone': t },
      V.h('span', { class: 'callout-icon', 'aria-hidden': 'true' }, icones[tom] || 'ℹ'),
      V.h('div', null, V.h('strong', null, titulo), filhos));
  };

  V.toast = function (msg) {
    var antigo = V.$('.toast');
    if (antigo) antigo.remove();
    var t = V.h('div', { class: 'toast', role: 'status' }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  };
})();
