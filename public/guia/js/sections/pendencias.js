/* SECTIONS/PENDENCIAS — o que falta decidir: divergências, decisões, parâmetros, checklists */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  var DIVERGENCIAS = [
    { n: 'D1', tom: 'bad', t: 'Escopo da “V1”',
      d: 'Doc 07: V1 = vitrines + Vini básico + assinaturas, sem pagamento de pedidos (pagamentos só na V2). Doc 07.1: V1 vira V1A + V1B + V1C e traz pedidos, Pix, taxas, repasse e saldo para dentro da “V1”. O 07.1 §37 pede para atualizar o roadmap.',
      q: 'Qual escopo vale para o primeiro lançamento: só V1A (assinaturas) ou V1A+V1B?' },
    { n: 'D2', tom: 'bad', t: 'Modelo de receita',
      d: 'Doc 03/05: 85% fornecedor, 10% Vitrinei, 3% representante, 2% provedor. Doc 07 (V2): comissão de 8% + taxa de pagamento absorvida de 3%. Doc 07.1: taxa do fornecedor de 3,5% + conveniência de 1% paga pelo consumidor (Premium 5%). Doc 05 deixa comissões como PN-005/006 “a definir”.',
      q: 'Qual modelo é o oficial? A comissão do representante sai de onde?' },
    { n: 'D3', tom: 'warn', t: 'Clube do consumidor',
      d: 'Doc 07 §12: “Clube consumidor” a R$ 14,90, na V3. Doc 07.1: assinatura de R$ 60 (R$ 50 de saldo + R$ 10 próprios), na V1C. Doc 07 §20 e RN-178 vetam custódia de dinheiro sem estrutura jurídica; o 07.1 constrói saldo na V1C condicionado à aprovação jurídica.',
      q: 'O clube/saldo entra na V1 ou fica para a V3? Quem valida a estrutura jurídica?' },
    { n: 'D4', tom: 'warn', t: 'Metas não funcionais',
      d: 'Disponibilidade 99,9% (doc 03) × 99,5% (doc 07.1); API P95 500 ms × 1 s; RPO 24 h × 15 min para o financeiro.',
      q: 'Quais metas entram no contrato?' },
    { n: 'D5', tom: 'warn', t: 'Prazo',
      d: 'Doc 07: V1 em 4 a 6 meses, lançamento no mês 6. Doc 07.1: V1A lança no mês 5; V1B no 7; V1C no 10.',
      q: 'Qual é a data-alvo de cada entrega?' },
    { n: 'D6', tom: 'warn', t: 'Nomes de tabelas',
      d: 'Doc 07.1 ainda usa dynamic_products e dynamic_services (TD-007/008); doc 04 propõe products e services (com migração por transformação).',
      q: 'Renomear na migração ou manter o legado?' },
    { n: 'D7', tom: 'info', t: 'IDs repetidos entre documentos',
      d: 'TV-001…020 (ferramentas do Vini) têm significados diferentes nos docs 06 e 07.1; API-001… existem no 06 (/api/v1/vini/…) e no 07.1 (/v1/…); ED-… e CHK-… também se repetem. No guia, o desempate é “ID~doc” (ex.: TV-001~071).',
      q: 'Padronizar a numeração antes de gerar backlog/Jira.' },
    { n: 'D8', tom: 'bad', t: 'Transparência do Vini × código atual',
      d: 'Doc 06 (RV-003, GAP-IA-004): o Vini não finge ser pessoa e a instrução de ocultar a IA deve virar transparência. O código atual (src/lib/viniBrain.ts, _shared/viniBrain.ts e o prompt de vini-chat) manda “nunca dizer que é uma IA”.',
      q: 'Confirmar a regra e agendar o ajuste no piloto/prompt.' },
    { n: 'D9', tom: 'warn', t: 'Documentos citados e não entregues',
      d: 'Doc 07.2 (Monetização), Plano de Monetização 2.0 e DRE Projetada MVP01 são a base dos números do 07.1. Etapas 08 (protótipos e design system), 09 (testes e homologação), 10 (cronograma e orçamento) e 11 (implantação) ainda não existem.',
      q: 'Pedir ao Daniel os arquivos 07.2, Plano 2.0 e DRE.' }
  ];

  V.render['pend-divergencias'] = function (el) {
    el.appendChild(h('div', { class: 'stack' }, DIVERGENCIAS.map(function (d) {
      return h('article', { class: 'card', 'data-tone': d.tom, style: 'border-left:4px solid hsl(var(--tone))' },
        h('h4', null, V.badge(d.n, d.tom, true), ' ', d.t), h('p', null, d.d),
        h('p', { class: 'cite' }, 'Pergunta para o Daniel: ' + d.q));
    })));
    el.appendChild(h('p', { class: 'cite' }, 'Divergências encontradas ao compilar os documentos; o guia não as resolve. Esclarecimento: “378 regras” (docs 06 e 07) = 308 RN + 70 RV; “138 entidades” = 126 + 12 do Vini. Isso não é divergência.'));
  };

  V.render['pend-decisoes'] = function (el) {
    el.appendChild(V.tabelaSimples(['Decisão', 'Responsável (doc 07.1 §41)'], [['Preços dos planos', 'Product Owner'], ['Benefícios dos planos', 'Product Owner'], ['PSP', 'Técnico e financeiro'], ['Prazo de repasse', 'Financeiro e jurídico'],
      ['Natureza jurídica do saldo', 'Jurídico'], ['Contabilização da assinatura', 'Contabilidade'], ['Resgate de saldo', 'Jurídico'], ['Venda própria (varejo)', 'Comercial e fiscal'], ['Indicação recompensada', 'Comercial e jurídico'],
      ['Parcelamento interno', 'Financeiro e jurídico'], ['Reaproveitamento do código do piloto', 'Líder técnico'], ['Orçamento', 'Contratante e equipe'], ['Prazo', 'Contratante e equipe']]));
    el.appendChild(h('p', { class: 'cite' }, 'O “Piso de liquidez de 20%” não comprova capacidade de honrar obrigações: monitorar cobertura integral e operar conforme a estrutura aprovada.'));
  };

  V.render['pend-pn'] = function (el) {
    el.appendChild(V.tabela({ caption: 'Parâmetros de negócio pendentes', busca: true,
      colunas: [{ t: 'ID', render: function (x) { return V.ref(x.id); }, valor: function (x) { return x.id; } }, { t: 'Parâmetro', k: 'parametro' }, { t: 'Situação', render: function (x) { return V.badge(x.situacao, 'warn'); }, valor: function (x) { return x.situacao; } }],
      linhas: V.pn, ref: function (x) { return x.id; } }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 05 §7: os 35 parâmetros estão “A definir”. Há outros 25 do Vini (PI-001 a PI-025, ver seção Vini) e 20 candidatos comerciais do 07.1 (PC-001 a PC-020, seção Contratação). Cada parâmetro precisa de código, valor, tipo, vigência, público elegível, prioridade, versão, responsável e aprovação.'));
  };

  V.render['pend-checklists'] = function (el) {
    var docs = [['Doc 04 — modelagem', V.checklistDados, 'CHK~04'], ['Doc 05 — regras', V.checklistRegras, 'CHK~05'], ['Doc 06 — Vini', V.checklistVini, 'CHK~06'],
      ['Doc 07 — MVP', V.checklistMvp, 'CHK~07'], ['Doc 07.1 — contratação', V.checklistContratacao, 'CHK~071']];
    var total = docs.reduce(function (s, d) { return s + d[1].length; }, 0);
    el.appendChild(h('p', null, 'Os documentos trazem ', h('strong', null, total + ' itens de aprovação'), ', todos em aberto (0 aprovados). Eles são a fila de decisões do Daniel.'));
    docs.forEach(function (d) {
      var sufixo = d[2].split('~')[1];
      el.appendChild(h('details', null, h('summary', null, d[0] + ' — ' + d[1].length + ' itens ', V.badge('0 aprovados', 'warn')),
        h('div', { class: 'det-corpo' }, h('ol', { class: 'lista-chk' }, d[1].map(function (i) {
          return h('li', null, V.ref(i.id + '~' + sufixo, i.id), ' ', i.texto);
        })))));
    });
  };

  V.render['pend-repo'] = function (el) {
    el.appendChild(V.callout('info', 'Ligação com o repositório. ',
      h('p', null, 'A pasta docs/ já tem roadmap.md, decisoes.md (D01–D18 e perguntas A01–A14), diagnostico-v1.md e mapa-da-ideia.md, escritos a partir do escopo da v1 do piloto (produtos e alimentos, entrega, IA em texto, afiliados). Este guia compila os documentos do Daniel; ele não reconcilia os dois conjuntos. Antes de decidir algo, cruzar os dois e levar as diferenças ao Daniel.')));
  };

  V.render['pend-perguntas'] = function (el) {
    el.appendChild(h('ol', null, [
      'Qual escopo vale para o primeiro lançamento: V1A apenas, ou V1A + V1B? (D1)',
      'Qual é o modelo de receita oficial e de onde sai a comissão do representante? (D2)',
      'O clube do consumidor/saldo entra na V1 ou na V3, e quem valida a estrutura jurídica? (D3)',
      'Quais metas de disponibilidade, latência e RPO valem? (D4)',
      'Pode enviar os documentos 07.2 (Monetização), Plano de Monetização 2.0 e DRE Projetada MVP01? (D9)',
      'A regra de transparência do Vini (não se passar por pessoa) vale já no piloto? (D8)',
      'Quem são o Product Owner e o Líder técnico citados no 07.1, e quem aprova os 118 itens de checklist?'
    ].map(function (q) { return h('li', null, q); })));
  };
})();
