/* SECTIONS/REGRAS — doc 05: as 308 regras, exemplos de cálculo, permissões, exceções */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render['regras-principios'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' }, V.rn.filter(function (r) { return r.mod === 'GERAL'; }).map(function (r) {
      return h('div', { class: 'card', style: 'padding:var(--space-4)' }, V.ref(r.id), h('p', { style: 'margin:.5rem 0 0' }, r.texto));
    })));
  };

  V.render['regras-explorador'] = function (el) {
    var nomes = {};
    V.modulos.forEach(function (m) { nomes[m.id] = m.id + ' — ' + m.nome; });
    nomes.GERAL = 'Geral (RN-001 a RN-010)';
    el.appendChild(V.tabela({
      caption: 'Regras de negócio',
      colunas: [
        { t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } },
        { t: 'Regra', k: 'texto' },
        { t: 'Módulo', k: 'mod', render: function (r) { return r.mod === 'GERAL' ? 'Geral' : r.mod; } },
        { t: 'RF', k: 'rf', classe: 'mono nowrap' }
      ],
      filtros: [{ rotulo: 'Módulo', valor: function (r) { return r.mod; }, rotulos: nomes, ordem: ['GERAL'].concat(V.modulos.map(function (m) { return m.id; })) }],
      linhas: V.rn, ref: function (r) { return r.id; },
      busca: function (r) { return r.texto + ' ' + r.mod + ' ' + r.rf; }
    }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 05 §3 e §4. Classificação das regras: obrigatória (integridade/segurança), parametrizável, condicional, evolutiva ou pendente de aprovação. As 70 regras do Vini (RV) estão na seção Vini IA; juntas somam 378.'));
  };

  function exemplo(titulo, linhas, formula, fonte) {
    return h('div', { class: 'card' }, h('h4', null, titulo),
      linhas.map(function (l) { return h('div', { class: 'res-linha' + (l[2] ? ' total' : '') }, h('span', null, l[0]), h('b', null, l[1])); }),
      formula ? h('p', { class: 'cite', style: 'margin-top:.75rem' }, formula) : null,
      h('p', { class: 'cite' }, fonte));
  }

  V.render['regras-exemplos'] = function (el) {
    // Cálculos em centavos inteiros; os valores conferem com os exemplos do doc 05.
    var preco = 2000, qtd = 3, subtotal = preco * qtd, desc = Math.round(subtotal * 10 / 100), entrega = 800;
    var nota = (4.5 / 5) * 35, prox = Math.max(0, 100 - 10 * 3) * 0.25, disp = 100 * 0.25, conf = 90 * 0.15;
    var receita = 500000, custo = 200000, desp = 80000, enc = 50000, res = receita - custo - desp - enc;
    var base = 200000, perc = 3, devolvido = 20000, comIni = Math.round(base * perc / 100), rev = Math.round(devolvido * perc / 100);
    var f = function (n) { return V.num(Math.round(n * 100) / 100); };
    el.appendChild(h('div', { class: 'grid grid-2' },
      exemplo('Pedido (M06)', [['3 × R$ 20,00', V.brl(subtotal)], ['Desconto 10%', '− ' + V.brl(desc)], ['Entrega', '+ ' + V.brl(entrega)], ['Total', V.brl(subtotal - desc + entrega), true]],
        'T = soma(q × p) − D + E + A', 'Doc 05 §4.6'),
      exemplo('Classificação comercial (M03)', [['Avaliação 4,5/5 × 35', f(nota)], ['Proximidade (3 km) × 25%', f(prox)], ['Disponibilidade × 25%', f(disp)], ['Confiabilidade 90% × 15%', f(conf)], ['Pontuação', f(nota + prox + disp + conf) + ' / 100', true]],
        'proximidade = max(0, 100 − 10 × km). Pesos ilustrativos; elegibilidade vem antes do ranking.', 'Doc 05 §4.3'),
      exemplo('Resultado do empreendedor (M07)', [['Receita líquida', V.brl(receita)], ['Custo das mercadorias', '− ' + V.brl(custo)], ['Despesas operacionais', '− ' + V.brl(desp)], ['Taxas e encargos', '− ' + V.brl(enc)], ['Resultado', V.brl(res) + ' (' + Math.round(res / receita * 100) + '%)', true]],
        'resultado = receita − custos − despesas − encargos', 'Doc 05 §4.7'),
      exemplo('Comissão com reversão (M11)', [['Base elegível', V.brl(base)], ['Percentual', perc + '%'], ['Comissão inicial', V.brl(comIni)], ['Valor devolvido da base', V.brl(devolvido)], ['Reversão', '− ' + V.brl(rev)], ['Comissão final', V.brl(comIni - rev), true]],
        'Sujeita a avaliação jurídica, tributária e contratual.', 'Doc 05 §4.11'),
      exemplo('Distribuição de R$ 1.000 (ilustrativa)', [['Fornecedor 85%', V.brl(85000)], ['Vitrinei 10%', V.brl(10000)], ['Representante 3%', V.brl(3000)], ['Provedor de pagamento 2%', V.brl(2000)], ['Total distribuído', V.brl(100000), true]],
        'Não é política aprovada. Falta definir se a comissão sai da venda ou da receita da Vitrinei, sem aplicar as duas.', 'Doc 05 §8'),
      exemplo('Kit “café da manhã” (M08)', [['2 pães (estoque 20)', '10 kits'], ['1 suco (estoque 15)', '15 kits'], ['1 bolo (estoque 12)', '12 kits'], ['Capacidade do kit', '10 kits', true]],
        'Capacidade = mínimo das capacidades dos componentes.', 'Doc 05 §4.8'),
      exemplo('Carteira (M09): quatro saldos', [['Financeiro disponível', V.brl(15000)], ['Créditos promocionais', V.brl(2500)], ['Recebíveis pendentes', V.brl(8000)], ['Valores bloqueados', V.brl(2000)], ['Sacável', V.brl(15000) + ' (não somar os quatro)', true]],
        'Dinheiro e benefício promocional permanecem separados (RN-173).', 'Doc 05 §4.9'),
      exemplo('Radar de 5 km (M12, fictício)', [['A · 1,2 km', 'Elegível'], ['B · 3,4 km', 'Elegível'], ['C · 4,1 km', 'Indisponível'], ['D · 6,2 km', 'Fora do raio'], ['E · 8,5 km', 'Fora do raio'], ['Total', '2 elegíveis', true]],
        'Proximidade não garante disponibilidade.', 'Doc 05 §4.12'),
      exemplo('Importação de 100 registros (M15)', [['Importados', '82'], ['Duplicidades para revisão', '10'], ['Inválidos', '8'], ['Relatório', 'sucesso, erro e pendência', true]],
        'Dados válidos são gravados; erros ficam no relatório.', 'Doc 05 §4.15')));
    el.appendChild(h('p', { class: 'cite' }, 'Exemplos do doc 05 recalculados aqui em JavaScript (centavos inteiros) para conferência; são ilustrativos, não política aprovada.'));
  };

  V.render['regras-transicoes'] = function (el) {
    el.appendChild(V.tabelaSimples(['Situação do pedido', 'Transição permitida'], [
      ['Criado', 'Confirmado ou cancelado'], ['Confirmado', 'Aceito, recusado ou cancelado'], ['Aceito', 'Em execução ou cancelado conforme política'],
      ['Em execução', 'Concluído ou ocorrência excepcional'], ['Concluído', 'Histórico preservado; devolução ou contestação em fluxo próprio'],
      ['Recusado', 'Encerramento e tratamento financeiro'], ['Cancelado', 'Encerramento e tratamento financeiro']]));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 05 §4.6. Pagamento e entrega têm estados independentes. Recusas e pagamento na entrega exigem fluxos complementares.'));
  };

  V.render['regras-permissoes'] = function (el) {
    el.appendChild(h('div', { class: 'tabs', 'data-tabs': '' },
      h('div', { role: 'tablist', 'aria-label': 'Matrizes de permissão' },
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'pm-05', 'aria-selected': 'true' }, 'Doc 05 — geral'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'pm-adm' }, 'Doc 05 — administração'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'pm-02' }, 'Doc 02 — proposta'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'pm-071' }, 'Doc 07.1 — por operação')),
      h('div', { role: 'tabpanel', id: 'pm-05' }, V.tabelaSimples(['Funcionalidade', 'Cliente', 'Fornecedor', 'Representante', 'Gestor', 'Admin'], [
        ['Buscar produtos', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'], ['Utilizar Vini IA', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'],
        ['Compras', 'Sim', 'Sim', 'Sim', 'Conforme perfil', 'Conforme perfil'], ['Vitrine', 'Não', 'Própria', 'Não', 'Restrito', 'Autorizado'],
        ['Estoque', 'Não', 'Próprio', 'Não', 'Restrito', 'Autorizado'], ['Financeiro', 'Próprio', 'Próprio', 'Próprio', 'Restrito', 'Restrito'],
        ['Indicações', 'Conforme política', 'Conforme política', 'Próprias', 'Sim', 'Sim'], ['Comissões', 'Condicional', 'Condicional', 'Elegíveis', 'Condicional', 'Condicional'],
        ['Campanhas', 'Não', 'Condicional', 'Não', 'Autorizado', 'Sim'], ['CRM', 'Não', 'Próprio, se habilitado', 'Restrito', 'Sim', 'Sim'],
        ['Usuários', 'Não', 'Equipe própria', 'Não', 'Restrito', 'Sim'], ['Regras gerais', 'Não', 'Não', 'Não', 'Restrito', 'Sim'],
        ['IA', 'Não', 'Não', 'Não', 'Restrito', 'Sim'], ['Auditoria', 'Não', 'Própria, quando aplicável', 'Própria, quando aplicável', 'Restrito', 'Autorizado']]),
        h('p', { class: 'cite' }, 'Doc 05 §9. Papéis podem coexistir na mesma identidade mediante habilitação.')),
      h('div', { role: 'tabpanel', id: 'pm-adm', hidden: true }, V.tabelaSimples(['Operação', 'Gestor', 'Admin', 'Master'], [
        ['Indicadores', 'Sim', 'Sim', 'Sim'], ['CRM', 'Sim', 'Sim', 'Sim'], ['Campanhas', 'Autorizado', 'Sim', 'Sim'], ['Moderar fornecedores', 'Autorizado', 'Sim', 'Sim'],
        ['Permissões', 'Não por padrão', 'Restrito', 'Autorizado'], ['Integrações', 'Não por padrão', 'Restrito', 'Autorizado'],
        ['Limpeza crítica', 'Não', 'Restrito', 'Aprovação reforçada'], ['Auditoria', 'Restrito', 'Autorizado', 'Autorizado']]),
        h('p', { class: 'cite' }, 'Doc 05 §4.13. O Master também respeita limites técnicos, legais e de auditoria.')),
      h('div', { role: 'tabpanel', id: 'pm-02', hidden: true }, V.tabelaSimples(['Recurso', 'Cliente', 'Fornecedor', 'Representante', 'Gestor', 'Admin'],
        V.permissoesProposta.map(function (p) { return [p.recurso, p.cliente, p.fornecedor, p.representante, p.gestor, p.admin]; })),
        h('p', { class: 'cite' }, 'Doc 02 §9. “Um usuário poderá possuir múltiplos perfis, mediante regras formalmente definidas.”')),
      h('div', { role: 'tabpanel', id: 'pm-071', hidden: true }, V.tabelaSimples(['Operação', 'Consumidor', 'Fornecedor', 'Gestor', 'Financeiro', 'Master'], [
        ['Pesquisar', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'], ['Editar vitrine', 'Não', 'Própria', 'Não', 'Não', 'Autorizado'],
        ['Comprar', 'Sim', 'Conforme perfil', 'Não', 'Não', 'Conforme perfil'], ['Pedidos próprios', 'Sim', 'Sim', 'Restrito', 'Restrito', 'Autorizado'],
        ['Saldo próprio', 'Sim', 'Não', 'Não', 'Restrito', 'Restrito'], ['Alterar parâmetros', 'Não', 'Não', 'Não', 'Não', 'Sim'],
        ['Solicitar reembolso', 'Sim', 'Conforme política', 'Sim', 'Sim', 'Sim'], ['Autorizar reembolso', 'Não', 'Não', 'Restrito', 'Autorizado', 'Autorizado'],
        ['Conciliar', 'Não', 'Não', 'Não', 'Sim', 'Sim'], ['Permissões', 'Não', 'Não', 'Não', 'Não', 'Sim'],
        ['Auditoria', 'Não', 'Própria', 'Restrita', 'Financeira', 'Autorizada']]),
        h('p', { class: 'cite' }, 'Doc 07.1 §4. Operador financeiro separa funções sensíveis; nenhum perfil modifica saldo diretamente.'))));
  };

  V.render['regras-excecoes'] = function (el) {
    el.appendChild(V.tabela({ caption: 'Exceções operacionais', busca: true, semAltura: true,
      colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Ocorrência', k: 'ocorrencia' }, { t: 'Comportamento esperado', k: 'comportamento' }],
      linhas: V.ex, ref: function (r) { return r.id; } }));
  };

  V.render['regras-integracao'] = function (el) {
    el.appendChild(V.tabelaSimples(['Evento', 'Módulos afetados', 'Consequência'], [
      ['Usuário ativado', 'Cadastro, indicações', 'Habilitação e jornada'], ['Produto publicado', 'Catálogo, vitrine', 'Disponibilização comercial'],
      ['Pedido criado', 'Pedidos, estoque', 'Registro e eventual reserva'], ['Pagamento confirmado', 'Pedidos, financeiro', 'Atualização financeira'],
      ['Pedido aceito', 'Pedidos, logística', 'Início da preparação'], ['Venda confirmada', 'Estoque, gestão', 'Movimentação conforme política'],
      ['Pedido concluído', 'Gestão, financeiro, indicações', 'Indicadores e elegibilidade'], ['Pedido cancelado', 'Estoque, financeiro', 'Liberação e tratamento de valores'],
      ['Reembolso confirmado', 'Financeiro, comissões', 'Reversões aplicáveis'], ['Assinatura ativada', 'Assinaturas, acesso', 'Liberação de benefícios'],
      ['Estoque mínimo atingido', 'Estoque, Vini, notificações', 'Alerta'], ['Atendimento aberto', 'Suporte, CRM', 'Protocolo e encaminhamento']]));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 05 §11. Auditoria e notificações são transversais.'));
  };

  V.render['regras-testes'] = function (el) {
    el.appendChild(V.tabela({ caption: 'Cenários de teste das regras', busca: true,
      colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Cenário', k: 'cenario' }, { t: 'Resultado esperado', k: 'resultado' },
        { t: 'RN', render: function (r) { return h('span', { class: 'chips' }, V.expandir(r.rn).slice(0, 4).map(function (n) { return V.ref('RN-' + V.pad(n)); })); }, valor: function (r) { return r.rn; } }],
      linhas: V.ct, ref: function (r) { return r.id; }, busca: function (r) { return r.cenario + ' ' + r.resultado + ' ' + r.rn; } }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 05 §13: 35 cenários prioritários; a cobertura completa das 308 regras fica para a Etapa 09.'));
  };

  V.render['regras-governanca'] = function (el) {
    var passos = ['Solicitação (proprietário/gestor)', 'Análise', 'Avaliação de impacto', 'Aprovação', 'Implementação', 'Testes', 'Homologação', 'Publicação', 'Monitoramento', 'Registro da alteração'];
    el.appendChild(h('ol', { class: 'flow' }, passos.map(function (p) { return h('li', null, p); })));
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Prioridades de implementação'),
        V.tabelaSimples(['Prioridade', 'Escopo'], [['P0', 'Fundação e segurança: identidade, permissões, integridade, auditoria, proteção de dados'],
          ['P1', 'Operação comercial: fornecedores, vitrines, catálogo, carrinho, pedidos, pagamentos'], ['P2', 'Gestão empresarial: estoque, kits, vendas, despesas, recebíveis, indicadores'],
          ['P3', 'IA: Vini, interpretação, recomendações, ações autorizadas'], ['P4', 'Monetização e crescimento: assinaturas, benefícios, indicações, representantes, comissões'],
          ['P5', 'Expansão: Radar, logística avançada, dropshipping, automações']])),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Entregáveis esperados da equipe técnica (EN)'),
        V.tabela({ caption: 'Entregáveis de regras', semAltura: true,
          colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Entregável', k: 'entregavel' }],
          linhas: V.en, ref: function (r) { return r.id; } }))));
  };
})();
