/* SECTIONS/CONTRATACAO — doc 07.1: marcos, equipe, entregáveis, garantia, gates */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  function colId() { return { t: 'ID', render: function (x) { return V.ref(x.id + '~071', x.id); }, valor: function (x) { return x.id; } }; }
  function refDe(x) { return x.id + '~071'; }

  V.render['ctr-marcos'] = function (el) {
    var marcos = [['Avaliação e arquitetura', 10], ['V1A funcional', 25], ['V1A homologada e implantada', 15], ['V1B funcional', 20], ['V1B homologada e implantada', 10],
      ['V1C núcleo funcional', 10], ['V1C homologada', 5], ['Documentação e transferência', 5]];
    var soma = marcos.reduce(function (s, m) { return s + m[1]; }, 0);
    var linhas = marcos.map(function (m) { return [m[0], m[1] + '%', V.brl(m[1] * 1000 * 100)]; });
    linhas.push([h('b', null, 'Total'), soma + '%', V.brl(soma * 1000 * 100)]);
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Contratação por marcos'),
        V.tabelaSimples(['Marco', 'Percentual', 'Simulação com R$ 100 mil'], linhas, { num: [1, 2] }),
        h('p', { class: 'cite' }, 'Doc 07.1 §34: percentuais candidatos, não estimativa de esforço. R$ 100 mil não é cotação. A V1C pode ter contrato separado.')),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Equipe (papéis; podem ser acumulados)'),
        V.tabelaSimples(['Papel', 'Responsabilidade'], [['Product Owner', 'Escopo e decisões comerciais'], ['Líder técnico', 'Arquitetura e qualidade'], ['Frontend', 'Interfaces'], ['Backend', 'Regras, APIs e integrações'],
          ['Especialista em IA', 'Vini e avaliações'], ['UX/UI', 'Protótipos e identidade'], ['QA', 'Testes e homologação'], ['DevOps', 'Ambientes e implantação'], ['Financeiro', 'Pagamentos'], ['Jurídico e contabilidade', 'Validação comercial e financeira']]),
        h('p', { class: 'cite' }, 'Doc 07.1 §32: não exige dez pessoas.'))));
  };

  V.render['ctr-gates'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-3' },
      h('div', { class: 'card' }, h('h4', null, 'Gate A — lançar a V1A'), h('p', null, 'Catálogo real, vitrines, cobrança de assinaturas, Vini básico, suporte, segurança e todos os itens P0 aprovados.')),
      h('div', { class: 'card' }, h('h4', null, 'Gate B — lançar a V1B'), h('p', null, 'Pagamentos reais testados, PSP contratado, taxas aprovadas, reembolsos e conciliação funcionando.')),
      h('div', { class: 'card' }, h('h4', null, 'Gate C — lançar a V1C'), h('p', null, 'Aprovação jurídica, saldo segregado, obrigações conciliadas, checkout híbrido testado e política de consumo.'))));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 07.1 §38: “prazo encerrado não autoriza lançamento”.'));
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', null, 'Garantia e manutenção'),
        V.tabelaSimples(['Item', 'Condição candidata'], [['Garantia corretiva', '90 dias após o aceite'], ['Erros críticos', 'Prioridade'], ['Falhas financeiras', 'Contenção imediata e investigação'], ['Correção de requisito', 'Incluída'],
          ['Nova funcionalidade', 'Orçamento complementar'], ['Segurança', 'Política de manutenção'], ['Monitoramento', 'Responsabilidade definida'], ['Continuidade', 'Procedimentos de recuperação']]),
        h('p', { class: 'cite' }, 'Não é manutenção evolutiva ilimitada; exige SLA específico (§36).')),
      h('div', null, h('h4', null, 'Propriedade intelectual e transferência'),
        h('ul', null, ['Titularidade e direitos de uso', 'Identificar bibliotecas de terceiros', 'Repositórios e infraestrutura sob controle do contratante', 'Entregar migrações, configurações, documentação e procedimentos',
          'Não depender de contas pessoais', 'Confidencialidade', 'Encerramento e transferência'].map(function (t) { return h('li', null, t); })),
        h('p', { class: 'cite' }, 'Doc 07.1 §35: revisão jurídica necessária.'))));
  };

  V.render['ctr-catalogos'] = function (el) {
    function tab(lista, cols, caption) {
      return V.tabela({ caption: caption, busca: true, semAltura: false, colunas: [colId()].concat(cols), linhas: lista, ref: refDe });
    }
    var abas = [
      ['et', 'Entregáveis (30)', function () { return tab(V.entregaveisContratacao, [{ t: 'Entregável', k: 'entregavel' }], 'Entregáveis'); }],
      ['pc', 'Parâmetros comerciais (20)', function () { return h('div', null, tab(V.parametrosComerciais, [{ t: 'Parâmetro candidato', k: 'texto' }], 'Parâmetros'),
        h('p', { class: 'cite' }, 'Cada parâmetro precisa de versão, vigência, responsável, aprovação e histórico. PC-016 a PC-019 não autorizam crédito, custódia, resgate oneroso nem remuneração de terceiros.')); }],
      ['rnfc', 'Não funcionais (20)', function () { return h('div', null, tab(V.rnfc, [{ t: 'Requisito', k: 'texto' }], 'RNFC'),
        h('p', { class: 'cite' }, 'Metas candidatas: definir massa, infraestrutura, carga e dependências antes do contrato.')); }],
      ['rnc', 'Regras complementares (20)', function () { return tab(V.rnc, [{ t: 'Regra', k: 'texto' }], 'RNC'); }],
      ['th', 'Testes de homologação (50)', function () { return h('div', null, tab(V.testesHom, [{ t: 'Cenário', k: 'cenario' }, { t: 'Resultado esperado', k: 'esperado' }], 'Testes'),
        h('p', { class: 'cite' }, 'Base mínima (V1A: TH-001 a 015 · V1B: 016 a 035 · V1C: 036 a 050); não substitui a Etapa 09.')); }]
    ];
    el.appendChild(h('div', { class: 'tabs', 'data-tabs': '' },
      h('div', { role: 'tablist', 'aria-label': 'Catálogos de contratação' }, abas.map(function (a, i) {
        return h('button', { type: 'button', role: 'tab', 'aria-controls': 'ct-' + a[0], 'aria-selected': i === 0 ? 'true' : 'false' }, a[1]);
      })),
      abas.map(function (a, i) { return h('div', { role: 'tabpanel', id: 'ct-' + a[0], hidden: i !== 0 }, a[2]()); })));
  };

  V.render['ctr-dados'] = function (el) {
    var ordem = { V1A: 1, V1B: 2, V1C: 3 };
    var linhas = V.entidadesTodas.filter(function (e) { return V.tdEntrega[e.id]; });
    var cont = {}; linhas.forEach(function (e) { cont[V.tdEntrega[e.id]] = (cont[V.tdEntrega[e.id]] || 0) + 1; });
    el.appendChild(h('p', null, 'O doc 07.1 §17 diz quais tabelas nascem em cada entrega: ',
      Object.keys(ordem).map(function (k) { return h('span', null, V.badge(k + ': ' + (cont[k] || 0), 'info'), ' '); }),
      ' Não construir todas as 138 candidatas de uma vez.'));
    el.appendChild(V.tabela({ caption: 'Tabelas por entrega', busca: true,
      colunas: [{ t: 'ID', render: function (e) { return V.ref(e.id); }, valor: function (e) { return e.id; } }, { t: 'Tabela', render: function (e) { return h('code', null, e.nome); }, valor: function (e) { return e.nome; } },
        { t: 'Domínio', k: 'dominio' }, { t: 'Entrega', valor: function (e) { return V.tdEntrega[e.id]; } }],
      filtros: [{ rotulo: 'Entrega', valor: function (e) { return V.tdEntrega[e.id]; } }, { rotulo: 'Origem', valor: function (e) { return e.origem; }, rotulos: { piloto: 'Piloto', nova: 'Nova' } }],
      linhas: linhas, ref: function (e) { return e.id; } }));
    el.appendChild(h('h3', null, 'Extensões candidatas (ED-001 a ED-010 do doc 07.1)'));
    el.appendChild(V.tabela({ caption: 'Extensões de dados', semAltura: true, colunas: [colId(), { t: 'Extensão', k: 'texto' }], linhas: V.extensoesDados, ref: refDe }));
    el.appendChild(h('p', { class: 'cite' }, 'Verificar equivalências antes de criar tabelas. O doc 07.1 ainda lista dynamic_products e dynamic_services (TD-007/008), que o doc 04 propõe renomear para products e services.'));
  };
})();
