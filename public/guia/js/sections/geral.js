/* SECTIONS/GERAL — visão geral e cartões dos 8 documentos */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render.stats = function (el) {
    var rn = V.rn.length, rv = V.rv.length;
    var itens = [
      [V.modulos.length, 'módulos funcionais (M01–M17)'],
      [V.rf.length, 'requisitos funcionais (RF)'],
      [rn + rv, 'regras: ' + rn + ' de negócio + ' + rv + ' do Vini'],
      [V.entidadesTodas.length, 'entidades candidatas (30 do piloto + ' + (V.entidadesTodas.length - 30) + ' novas)'],
      [V.rnf.length, 'requisitos não funcionais'],
      [V.adr.length, 'decisões arquiteturais, todas “a aprovar”'],
      [V.ferramentasVini.length, 'ferramentas propostas para o Vini'],
      [V.backlog071.filter(function (b) { return b.entrega === 'V1A'; }).length, 'itens do MVP V1A (71 P0 + 14 P1)'],
      [V.pn.length, 'parâmetros de negócio ainda “a definir”']
    ];
    el.appendChild(h('div', { class: 'grid grid-3x' }, itens.map(function (i) {
      return h('div', { class: 'card stat' }, h('span', { class: 'stat-n' }, V.num(i[0])), h('span', { class: 'stat-l' }, i[1]));
    })));
  };

  var ETAPAS = [
    ['01', 'Análise estrutural do piloto', 'O que existe no piloto?', 'ok', 'Gerada (doc 01)'],
    ['02', 'Matriz de auditoria funcional', 'O que o sistema deverá fazer?', 'ok', 'Gerada (doc 02)'],
    ['03', 'Arquitetura oficial', 'Como estruturar o sistema?', 'ok', 'Gerada (doc 03)'],
    ['04', 'Modelagem e dicionário de dados', 'Como armazenar as informações?', 'ok', 'Gerada (doc 04)'],
    ['05', 'Regras de negócio', 'Quais regras o sistema respeita?', 'ok', 'Gerada (doc 05)'],
    ['06', 'Especificação do Vini IA', 'Como o Vini interpreta, decide e atua?', 'ok', 'Gerada (doc 06)'],
    ['07', 'Escopo do MVP, backlog e roadmap', 'O que entra, e em que versão?', 'ok', 'Gerada (docs 07 e 07.1)'],
    ['08', 'Protótipos e design system', '—', 'warn', 'Pendente'],
    ['09', 'Plano de testes e homologação', '—', 'warn', 'Pendente'],
    ['10', 'Cronograma e orçamento', '—', 'warn', 'Pendente'],
    ['11', 'Implantação e governança', '—', 'warn', 'Pendente']
  ];

  V.render.etapas = function (el) {
    el.appendChild(h('ol', { class: 'timeline' }, ETAPAS.map(function (e) {
      return h('li', { 'data-tone': e[3] },
        h('b', null, 'Etapa ' + e[0] + ' — ' + e[1], ' ', V.badge(e[4], e[3])),
        h('span', { class: 'muted' }, e[2]));
    })));
    el.appendChild(h('p', { class: 'cite' }, 'O doc 06 conta 6/11 etapas (54,5%) como avanço documental, “não do software”. O doc 07.1 é um complemento recomendado do doc 07, sem número de etapa.'));
  };

  var DOCS = [
    { n: '01', arq: '01_VITRINEI_Analise_Estrutural_e_Levantamento_do_Piloto.docx', t: 'Análise estrutural e levantamento do piloto',
      meta: 'Etapa 01 · levantamento · pacote de 25/11/2026', p: 'Inventário do protótipo recebido: tecnologias, rotas, funcionalidades por domínio, tabelas, Edge Functions, riscos e a sequência recomendada para construir a versão oficial.',
      pontos: ['Leitura estática do código: não prova que algo funcione', '72 migrations, 30 tabelas, 25 Edge Functions, 20 rotas', 'Lista de entregáveis a exigir do desenvolvedor'], secao: 'piloto' },
    { n: '02', arq: '02_VITRINEI_Matriz_de_Auditoria_Funcional.docx', t: 'Matriz de auditoria funcional',
      meta: 'Etapa 02 · v1.0 · 28/11/2026', p: 'Os 268 requisitos funcionais (RF-001 a RF-268) em 17 módulos, cada um com situação no piloto, evidências no código, tabelas, funções e critério de homologação.',
      pontos: ['Situações: evidência em código, parcial, demonstrativo, a validar', 'Matriz de perfis e permissões (proposta)', '18 riscos técnicos e protocolo de homologação'], secao: 'modulos' },
    { n: '03', arq: '03_VITRINEI_Arquitetura_Oficial_do_Sistema.pdf', t: 'Arquitetura oficial do sistema',
      meta: 'Etapa 03 · proposta v1.0 · 28/11/2026', p: 'Arquitetura modular proposta: camadas, stack e alternativas, estrutura do código, ambientes, segurança/LGPD, custos, 30 RNF e 17 decisões (ADR) que precisam de aprovação.',
      pontos: ['Monólito modular primeiro, serviços só se comprovado', 'Fluxo financeiro e estados de pedido/pagamento/entrega', 'Plano de reaproveitamento do piloto'], secao: 'arquitetura' },
    { n: '04', arq: '04_VITRINEI_Modelagem_e_Dicionario_de_Dados.pdf', t: 'Modelagem e dicionário de dados',
      meta: 'Etapa 04 · proposta v1.0', p: 'Modelo lógico preliminar: 126 entidades (30 herdadas do piloto, 96 novas) em 15 domínios, com campos, relacionamentos, integridade, views, funções, storage, LGPD e migração.',
      pontos: ['Não é schema físico homologado', 'Faltam pedidos, pagamentos, razão financeiro e comissões no piloto', 'Plano de migração das 72 migrations'], secao: 'dados' },
    { n: '05', arq: '05_VITRINEI_Especificacao_de_Regras_de_Negocio.pdf', t: 'Especificação de regras de negócio',
      meta: 'Etapa 05 · proposta v1.0', p: '308 regras (RN-001 a RN-308) para os 17 módulos, 35 parâmetros ainda sem valor, 20 exceções, 35 cenários de teste, matriz de permissões e exemplos de cálculo.',
      pontos: ['Percentuais e prazos não aprovados são decisões pendentes, não regras', 'Remuneração só por resultado comercial, nunca por recrutamento', 'Dinheiro e crédito promocional separados'], secao: 'regras' },
    { n: '06', arq: '06_VITRINEI_Especificacao_do_Vini_Inteligencia_Artificial.pdf', t: 'Especificação do Vini IA',
      meta: 'Etapa 06 · proposta v1.0', p: 'Como o assistente deve entender, decidir e agir: IA híbrida em 3 camadas, 35 intenções, 45 ferramentas com nível de autonomia, memória, aprendizado supervisionado, custos, segurança e 70 regras próprias.',
      pontos: ['Backend valida e executa; a IA interpreta e propõe', 'Operações críticas exigem confirmação', '10 pontos de atenção na IA do piloto'], secao: 'vini' },
    { n: '07', arq: '07_VITRINEI_Escopo_do_MVP_Backlog_e_Roadmap_de_Versoes.pdf', t: 'Escopo do MVP, backlog e roadmap',
      meta: 'Etapa 07 · proposta v1.0', p: 'Estratégia em seis versões (V1 a V6), MVP “Vitrinei Essencial” monetizado por assinaturas, 85 itens do backlog V1, planos, simulador financeiro, lançamento em Franca-SP e critérios para avançar.',
      pontos: ['V1: ser encontrado · V2: vender · V3: administrar · V4: crescer · V5: automatizar · V6: ecossistema', 'Sem pagamento de pedido na V1 (versão deste doc)', 'Cronograma de 4 a 6 meses'], secao: 'mvp' },
    { n: '07.1', arq: '07.1_VITRINEI_Especificacao_Tecnica_e_Escopo_de_Contratacao_MVP_V1.pdf', t: 'Especificação técnica e escopo de contratação do MVP V1',
      meta: 'Complemento do 07 · proposta v1.0 · Bueno & Ribeiro | Vitrinei / BR Connect', p: 'Divide a V1 em três entregas homologáveis (V1A, V1B, V1C), com backlog contratual, 50 telas, 46 APIs, motor financeiro, testes, entregáveis, marcos de pagamento, garantia e gates de lançamento.',
      pontos: ['V1A 85 itens · V1B 35 · V1C 25 + 7 condicionais', 'Taxa 3,5% + conveniência 1%; assinatura do clube R$ 60 = 50 + 10', 'Prazo hipotético de 10 meses'], secao: 'contratacao' }
  ];

  V.render.documentos = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' }, DOCS.map(function (d) {
      return h('article', { class: 'card' },
        h('div', { class: 'row', style: 'justify-content:space-between' },
          h('span', { class: 'chip' }, 'Doc ' + d.n), h('span', { class: 'muted', style: 'font-size:var(--step--1)' }, d.meta)),
        h('h3', { style: 'margin-top:.75rem' }, d.t),
        h('p', null, d.p),
        h('ul', null, d.pontos.map(function (p) { return h('li', null, p); })),
        h('p', { class: 'cite' }, d.arq),
        h('a', { class: 'btn', href: '#' + d.secao }, 'Ver no guia →'));
    })));
  };
})();
