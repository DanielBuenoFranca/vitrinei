/* SECTIONS/MODULOS — os 17 módulos (M01–M17) e a matriz módulo × versão */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render['modulos-grade'] = function (el) {
    var grade = h('div', { class: 'grid grid-3' });
    function cartao(m) {
      var rfs = V.rf.filter(function (r) { return r.mod === m.id; });
      return h('div', { class: 'card card-link mod-card', role: 'button', tabindex: '0', dataset: { ref: m.id, versao: m.primeiraVersao }, 'aria-label': 'Abrir módulo ' + m.id + ' ' + m.nome },
        h('span', { class: 'mod-id' }, m.id + ' · RF-' + V.pad(m.rf[0]) + ' a RF-' + V.pad(m.rf[1])),
        h('h3', null, m.nome),
        h('span', { class: 'meta' }, m.dominio + ' · nasce na ' + m.primeiraVersao),
        V.barraStatusSimples(rfs),
        h('span', { class: 'meta' }, m.totalRf + ' RF · ' + m.totalRn + ' RN · depende de: ' + m.dependencias));
    }
    var cartoes = V.modulos.map(cartao);
    cartoes.forEach(function (c) { grade.appendChild(c); });

    var sel = h('select', { class: 'campo', 'aria-label': 'Filtrar por primeira versão', onchange: function (ev) {
      var v = ev.target.value;
      cartoes.forEach(function (c) { c.hidden = !!v && c.dataset.versao.indexOf(v) < 0; });
    } }, h('option', { value: '' }, 'Todas'),
      ['V1', 'V2', 'V3', 'V4', 'V6'].map(function (v) { return h('option', { value: v }, 'Nasce na ' + v); }));
    el.appendChild(h('div', { class: 'filtros' }, h('label', null, 'Primeira versão (doc 07)', sel)));
    el.appendChild(grade);
  };

  /** Barra compacta (sem legenda) usada nos cartões. */
  V.barraStatusSimples = function (lista) {
    var ordem = ['implementado', 'evidencia', 'parcial', 'demo', 'validar', 'nao'], cont = {};
    lista.forEach(function (r) { cont[r.status] = (cont[r.status] || 0) + 1; });
    var barra = h('span', { class: 'bar', role: 'img', 'aria-label': ordem.filter(function (k) { return cont[k]; })
      .map(function (k) { return cont[k] + ' ' + V.STATUS[k].rotulo; }).join(', ') });
    ordem.forEach(function (k) {
      if (cont[k]) barra.appendChild(h('span', { 'data-tone': V.STATUS[k].tom, style: 'width:' + (cont[k] / lista.length * 100) + '%' }));
    });
    return barra;
  };

  V.render['modulos-legenda'] = function (el) {
    var legenda = h('div', { class: 'legenda', style: 'margin-bottom:1rem' });
    Object.keys(V.STATUS).filter(function (k) { return k !== 'implementado' && k !== 'nao'; }).forEach(function (k) {
      legenda.appendChild(h('span', { 'data-tone': V.STATUS[k].tom }, h('i'), V.STATUS[k].rotulo));
    });
    el.appendChild(legenda);
  };

  V.render['modulos-heat'] = function (el) {
    var tabela = h('table', { class: 'heat', 'aria-label': 'Presença de cada módulo por versão' },
      h('thead', null, h('tr', null, h('th'), ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'].map(function (v) { return h('th', null, v); }),
        h('th', { style: 'width:1rem' }), ['V1A', 'V1B', 'V1C'].map(function (v) { return h('th', null, v); }))),
      h('tbody', null, V.modulos.map(function (m) {
        return h('tr', null,
          h('th', { scope: 'row' }, V.ref(m.id), ' ', m.nome),
          m.versoes.map(function (v) { return h('td', { 'data-v': v }, v === '-' ? '–' : v); }),
          h('td', { style: 'background:none' }),
          m.entregas071.map(function (v) { return h('td', { 'data-v': v }, v === '—' ? '–' : v); }));
      })));
    el.appendChild(h('div', { class: 'tabela-wrap sem-altura', style: 'padding:.5rem' }, tabela));
    el.appendChild(h('p', { class: 'cite' }, 'V1–V6: doc 07 §16 (B básico · E evolução · C consolidação · – não disponível). V1A–V1C: doc 07.1 §29 (Sim prioritário · B básico · E evolução · C condicional). As duas matrizes não são idênticas: o 07.1 antecipa pedidos (M06) e financeiro para a V1.'));
  };
})();
