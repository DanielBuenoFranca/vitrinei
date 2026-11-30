/* SECTIONS/PILOTO — o que existe no piloto (docs 01 e 02) */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render['piloto-status'] = function (el) {
    var ordem = ['evidencia', 'parcial', 'demo', 'validar'];
    var total = {};
    V.rf.forEach(function (r) { total[r.status] = (total[r.status] || 0) + 1; });
    el.appendChild(h('div', { class: 'card', style: 'margin-bottom:1rem' },
      h('h3', null, 'Os 268 requisitos, por situação'),
      V.barraStatus(V.rf)));
    var tab = V.tabela({
      caption: 'Situação dos requisitos por módulo', semAltura: true,
      colunas: [
        { t: 'Módulo', render: function (m) { return h('span', null, V.ref(m.id), ' ', m.nome); }, valor: function (m) { return m.id; } },
        { t: 'RF', num: true, valor: function (m) { return V.pad(m.totalRf, 2); }, render: function (m) { return m.totalRf; } },
        { t: 'Situação', ordenar: false, render: function (m) { return V.barraStatus(V.rf.filter(function (r) { return r.mod === m.id; })); } }
      ],
      linhas: V.modulos
    });
    el.appendChild(tab);
    el.appendChild(h('p', { class: 'cite' }, 'Doc 02 §4 e §5. Nenhum requisito está “Implementado” (executado e validado por testes). “Evidência em código” só diz que existe estrutura.'));
  };

  V.render['piloto-rotas'] = function (el) {
    var perfil = {};
    V.rotasPerfil.forEach(function (r) { perfil[r.rota] = r; });
    el.appendChild(V.tabela({
      caption: 'Rotas do piloto', busca: true, semAltura: true,
      colunas: [
        { t: 'Rota', render: function (r) { return h('code', null, r.rota); }, valor: function (r) { return r.rota; } },
        { t: 'Página', render: function (r) { return h('code', null, r.pagina); }, valor: function (r) { return r.pagina; } },
        { t: 'Finalidade', k: 'finalidade' },
        { t: 'Ambiente', valor: function (r) { return (perfil[r.rota] || {}).ambiente || ''; } },
        { t: 'Perfil predominante', valor: function (r) { return (perfil[r.rota] || {}).perfil || ''; } }
      ],
      filtros: [{ rotulo: 'Perfil', valor: function (r) { return (perfil[r.rota] || {}).perfil || ''; } }],
      linhas: V.rotas
    }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 01 §4 + doc 02 §8. “Perfis indicam finalidade, não confirmação de permissões.” Rotas marcadas “Demonstração” são mocks.'));
  };

  V.render['piloto-backend'] = function (el) {
    var porArea = {};
    V.funcoesPiloto.forEach(function (f) { (porArea[f.area] = porArea[f.area] || []).push(f.nome); });
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', { class: 'card' }, h('h3', null, '30 tabelas identificadas'),
        h('div', { class: 'chips' }, V.tabelasPiloto.map(function (t) { return h('span', { class: 'chip' }, t); })),
        h('p', { class: 'cite', style: 'margin-top:1rem' }, 'Também: view registration_check_view e buckets provider-logos e storefront-assets. Ausência de pedidos, itens, pagamentos, entregas, despesas, recebíveis, comissões, estornos, mensagens e notificações no inventário não prova ausência de lógica (doc 02 §7).')),
      h('div', { class: 'card' }, h('h3', null, '25 Edge Functions'),
        Object.keys(porArea).map(function (a) {
          return h('div', { style: 'margin-bottom:.75rem' }, h('strong', null, a), h('div', { class: 'chips' }, porArea[a].map(function (n) { return h('span', { class: 'chip' }, n); })));
        }),
        h('p', { class: 'cite' }, 'Áreas conforme doc 01 §9. “process-sale” merece auditoria prioritária: afeta transações e integridade financeira.'))));
  };

  V.render['piloto-dominios'] = function (el) {
    V.dominiosPiloto.forEach(function (d, i) {
      el.appendChild(h('details', null, h('summary', null, '5.' + (i + 1) + ' ' + d.dominio),
        h('div', { class: 'det-corpo' }, h('ul', null, d.itens.map(function (t) { return h('li', null, t); })))));
    });
  };

  V.render['piloto-riscos'] = function (el) {
    var tom = { 'Crítica': 'bad', 'Alta': 'warn', 'Média': 'info' };
    el.appendChild(V.tabela({
      caption: 'Riscos técnicos', semAltura: true,
      colunas: [
        { t: 'Risco', k: 'risco' },
        { t: 'Gravidade proposta', render: function (r) { return V.badge(r.gravidade, tom[r.gravidade] || 'muted'); }, valor: function (r) { return r.gravidade; } }
      ],
      filtros: [{ rotulo: 'Gravidade', valor: function (r) { return r.gravidade; }, ordem: ['Crítica', 'Alta', 'Média'] }],
      linhas: V.riscos02
    }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 02 §10: “riscos a investigar, não vulnerabilidades confirmadas”. O pacote analisado continha um .env; o conteúdo não foi reproduzido e deve ser verificado e rotacionado se houver segredo real.'));
  };

  V.render['piloto-stack'] = function (el) {
    el.appendChild(V.tabelaSimples(['Camada', 'Tecnologias / evidências', 'Leitura para a versão oficial'],
      V.stack.map(function (s) { return [s.camada, s.tecnologias, s.leitura]; })));
    var ctx = V.contextosHooks;
    el.appendChild(h('details', { style: 'margin-top:1rem' }, h('summary', null, 'Contextos, hooks e componentes identificados'),
      h('div', { class: 'det-corpo' },
        ctx.map(function (c) { return h('div', null, h('h4', null, c.tipo), h('div', { class: 'chips' }, c.nomes.map(function (n) { return h('span', { class: 'chip' }, n); })), h('p', { class: 'cite' }, c.papel)); }),
        V.componentes.map(function (c) { return h('div', null, h('h4', null, 'Componentes — ' + c.grupo), h('div', { class: 'chips' }, c.componentes.map(function (n) { return h('span', { class: 'chip' }, n); }))); }))));
  };

  V.render['piloto-reuso'] = function (el) {
    var linhas = [
      ['Identidade visual e imagens', 'Preservar'], ['Componentes', 'Avaliar reaproveitamento'], ['Rotas', 'Revisar'],
      ['Demos', 'Preservar como referência'], ['Contextos e hooks', 'Revisar responsabilidades'], ['Regras', 'Auditar e reorganizar'],
      ['Banco', 'Auditar e remodelar'], ['72 migrations', 'Revisar integralmente'], ['25 Edge Functions', 'Auditar individualmente'],
      ['Vini IA', 'Evoluir integração'], ['Vendas', 'Validar ou reconstruir'], ['Carteira', 'Revisar segurança e regras'],
      ['Permissões', 'Validar no servidor'], ['Mocks', 'Isolar'], ['Testes', 'Complementar e homologar'], ['Documentação', 'Estruturar']
    ];
    el.appendChild(V.tabelaSimples(['Recurso do piloto', 'Direcionamento'], linhas));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 03 §23.'));
  };
})();
