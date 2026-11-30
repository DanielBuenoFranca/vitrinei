/* SECTIONS/DADOS — doc 04: entidades, relacionamentos, integridade, LGPD, migração */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render['dados-entidades'] = function (el) {
    var porDominio = {};
    V.entidadesTodas.forEach(function (e) { porDominio[e.dominio] = (porDominio[e.dominio] || 0) + 1; });
    el.appendChild(h('div', { class: 'chips', style: 'margin-bottom:1rem' }, Object.keys(porDominio).map(function (d) {
      return h('span', { class: 'chip' }, d + ' · ' + porDominio[d]);
    })));
    el.appendChild(V.tabela({
      caption: 'Entidades de dados',
      colunas: [
        { t: 'ID', render: function (e) { return V.ref(e.id); }, valor: function (e) { return e.id; } },
        { t: 'Tabela proposta', render: function (e) { return h('code', null, e.nome); }, valor: function (e) { return e.nome; } },
        { t: 'Domínio', k: 'dominio' },
        { t: 'Origem', render: function (e) { return e.origem === 'piloto' ? V.badge('Piloto', 'info') : V.badge('Nova', 'demo'); }, valor: function (e) { return e.origem; } },
        { t: 'Nome no piloto', render: function (e) { return e.nomePiloto && e.nomePiloto !== e.nome ? h('code', null, e.nomePiloto) : (e.nomePiloto ? '=' : ''); }, valor: function (e) { return e.nomePiloto; } },
        { t: 'Campos', num: true, valor: function (e) { return V.pad(e.campos.length, 3); }, render: function (e) { return e.campos.length; } }
      ],
      filtros: [
        { rotulo: 'Domínio', valor: function (e) { return e.dominio; } },
        { rotulo: 'Origem', valor: function (e) { return e.origem; }, rotulos: { piloto: 'Herdada do piloto', nova: 'Nova proposta' } }
      ],
      linhas: V.entidadesTodas,
      busca: function (e) { return [e.nome, e.nomePiloto, e.dominio, e.finalidade, e.campos.map(function (c) { return c.n; }).join(' ')].join(' '); },
      ref: function (e) { return e.id; }
    }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 04 §2 e §6 (126 entidades) + doc 06 §21 (TD-127 a TD-138, em “Vini IA”). Clique numa linha para ver os campos. Campos e relações são propostas, não colunas confirmadas do piloto. “Consolidar migrations posteriores para determinar o schema efetivo.”'));
  };

  V.render['dados-diagnostico'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h3', { style: 'margin-top:0' }, 'O que o piloto tem × o que se propõe'),
        V.tabelaSimples(['Elemento', 'Encontrado', 'Direcionamento'], [
          ['Usuários', 'UUID', 'Preservar'], ['Fornecedores, produtos e serviços', 'SERIAL', 'Avaliar UUID'],
          ['Associação comercial', 'Nome em texto', 'FK'], ['Distância', 'Texto', 'Calcular geograficamente'],
          ['Avaliação', 'Padrão 4,5', 'Avaliações reais'], ['Carteira', 'Saldo numérico', 'Auditoria'],
          ['Transações', 'Valor, tipo, descrição', 'Rastreabilidade'], ['Exclusão', 'Cascata', 'Revisar impactos']])),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Tipos e convenções'),
        V.tabelaSimples(['Tipo', 'Uso'], [['uuid', 'Identificadores'], ['text / varchar(n)', 'Textos'], ['integer / bigint', 'Inteiros'],
          ['numeric(14,2)', 'Valores monetários'], ['numeric(14,4)', 'Quantidades e custos'], ['numeric(9,6)', 'Coordenadas'],
          ['boolean', 'Indicadores'], ['date / timestamptz', 'Datas e horários'], ['jsonb', 'Dados semiestruturados'], ['enum / check', 'Situações controladas']].map(function (l) { return [h('code', null, l[0]), l[1]]; })),
        h('p', { class: 'cite' }, 'PK chave primária · FK estrangeira · NN obrigatório · UQ único · CK validação · IDX índice. Campos transversais: id, created_at, updated_at, created_by, updated_by, deleted_at, status. Registros financeiros e de auditoria privilegiam imutabilidade.'))));
  };

  V.render['dados-relacoes'] = function (el) {
    var l = [
      ['Usuário', 'Perfil', '1:1'], ['Usuário', 'Papéis, endereços, fornecedores próprios', '1:N'], ['Papel', 'Permissões', 'N:N'],
      ['Fornecedor', 'Membros, produtos, serviços, recebíveis, despesas', '1:N'], ['Fornecedor', 'Segmentos', 'N:N'], ['Fornecedor', 'Vitrine', '1:1 inicialmente'],
      ['Produto', 'Variações, movimentos de estoque', '1:N'], ['Produto', 'Tags', 'N:N'], ['Kit', 'Produtos', 'N:N'],
      ['Consumidor', 'Carrinhos', '1:N'], ['Carrinho', 'Itens', '1:N'], ['Checkout', 'Pedidos, pagamentos', '1:N'],
      ['Pedido', 'Itens, entregas, histórico', '1:N'], ['Pagamento', 'Reembolsos', '1:N'], ['Usuário', 'Carteiras, assinaturas, conversas', '1:N'],
      ['Carteira', 'Transações', '1:N'], ['Representante', 'Indicações', '1:N'], ['Indicação', 'Conversões', '1:N'], ['Conversão', 'Comissões', '1:N'],
      ['Comissão', 'Liquidações, reversões', '1:N'], ['Plano', 'Benefícios', '1:N'], ['Conversa', 'Mensagens', '1:N'], ['Mensagem', 'Intenções', '1:N'],
      ['Intenção', 'Ações', '1:N'], ['Ação', 'Confirmações', '1:N'], ['Atendimento', 'Mensagens', '1:N'], ['Importação', 'Linhas', '1:N']
    ];
    el.appendChild(V.tabela({ caption: 'Relacionamentos e cardinalidades', busca: true,
      colunas: [{ t: 'Principal', k: 'a' }, { t: 'Relacionada', k: 'b' }, { t: 'Cardinalidade', k: 'c', classe: 'mono' }],
      linhas: l.map(function (x) { return { a: x[0], b: x[1], c: x[2] }; }) }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 04 §8. Checkout com vários fornecedores gera um pedido por fornecedor (ex.: carrinho de R$ 100 = pedido A de R$ 60 + pedido B de R$ 40).'));
  };

  V.render['dados-estados'] = function (el) {
    el.appendChild(V.tabelaSimples(['Entidade', 'Situações'], [
      ['Usuário', 'Pendente, ativo, suspenso, inativo'], ['Fornecedor', 'Pendente, aprovado, ativo, suspenso, inativo'],
      ['Produto e serviço', 'Rascunho, ativo, indisponível, arquivado'], ['Carrinho', 'Aberto, convertido, abandonado, expirado'],
      ['Pedido', 'Criado, confirmado, aceito, em execução, concluído, cancelado'],
      ['Pagamento', 'Pendente, processando, aprovado, recusado, estornado, reembolsado'],
      ['Entrega', 'Aguardando, preparando, pronta, em transporte, entregue, cancelada'],
      ['Comissão', 'Pendente, elegível, disponível, liquidada, revertida'], ['Assinatura', 'Pendente, ativa, suspensa, expirada, cancelada'],
      ['Atendimento', 'Aberto, em análise, aguardando, resolvido, encerrado'],
      ['Ação do Vini', 'Preparada, aguardando autorização, autorizada, executada, falhou, cancelada'],
      ['Importação', 'Recebida, validando, processando, concluída, falhou']]));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 04 §10. Códigos técnicos em inglês, interface em português.'));
  };

  V.render['dados-integridade'] = function (el) {
    el.appendChild(h('div', { class: 'tabs', 'data-tabs': '' },
      h('div', { role: 'tablist', 'aria-label': 'Integridade e objetos de banco' },
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'p-ri', 'aria-selected': 'true' }, 'Integridade (20 RI)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'p-vw' }, 'Views (15)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'p-fn' }, 'Funções transacionais (15)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'p-st' }, 'Storage e LGPD')),
      h('div', { role: 'tabpanel', id: 'p-ri' }, V.tabela({ caption: 'Regras de integridade', busca: true, semAltura: true,
        colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Regra', k: 'regra' }],
        linhas: V.ri, ref: function (r) { return r.id; } })),
      h('div', { role: 'tabpanel', id: 'p-vw', hidden: true }, V.tabela({ caption: 'Views', semAltura: true,
        colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } },
          { t: 'View', render: function (r) { return h('code', null, r.nome); }, valor: function (r) { return r.nome; } }, { t: 'Finalidade', k: 'finalidade' }],
        linhas: V.views, ref: function (r) { return r.id; } }),
        h('p', { class: 'cite' }, 'Views devem respeitar a segurança das tabelas de origem (doc 04 §13).')),
      h('div', { role: 'tabpanel', id: 'p-fn', hidden: true }, V.tabela({ caption: 'Funções transacionais', semAltura: true,
        colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } },
          { t: 'Função', render: function (r) { return h('code', null, r.nome); }, valor: function (r) { return r.nome; } }, { t: 'Responsabilidade', k: 'responsabilidade' }],
        linhas: V.funcoesSql, ref: function (r) { return r.id; } }),
        h('p', { class: 'cite' }, 'Definir se a implementação fica em PostgreSQL, backend ou Edge Functions (doc 04 §14).')),
      h('div', { role: 'tabpanel', id: 'p-st', hidden: true },
        h('div', { class: 'grid grid-2' },
          h('div', null, h('h4', { style: 'margin-top:0' }, 'Áreas de armazenamento'),
            V.tabelaSimples(['Bucket', 'Conteúdo'], [['user-avatars', 'Fotos'], ['provider-logos', 'Logotipos'], ['storefront-assets', 'Banners'],
              ['product-images', 'Produtos'], ['service-images', 'Serviços'], ['support-attachments', 'Anexos'], ['financial-documents', 'Documentos financeiros'],
              ['import-files', 'Importações'], ['vini-assets', 'Recursos Vini'], ['private-documents', 'Documentação restrita']].map(function (l) { return [h('code', null, l[0]), l[1]]; })),
            h('p', { class: 'cite' }, 'provider-logos e storefront-assets já são citados no piloto; os demais são propostos.')),
          h('div', null, h('h4', { style: 'margin-top:0' }, 'Classificação de dados (LGPD)'),
            V.tabelaSimples(['Classe', 'Exemplos', 'Controle'], [
              ['Público', 'Catálogo, vitrine', 'Consulta pública'], ['Interno', 'Configurações', 'Autorizados'],
              ['Pessoal', 'Nome, telefone, endereço', 'Finalidade e restrição'], ['Financeiro', 'Pagamentos, recebíveis, comissões', 'Proteção reforçada'],
              ['Confidencial', 'Documentos, contratos', 'Individualizado'], ['Credencial', 'Tokens, chaves, senhas', 'Armazenamento especializado']]),
            h('p', { class: 'cite' }, 'Ciclo: coleta com finalidade → validação → armazenamento protegido → uso autorizado → auditoria → retenção necessária → exclusão ou anonimização. Prazos legais, fiscais e contratuais a definir (doc 04 §16).'))))));
  };

  V.render['dados-migracao'] = function (el) {
    var mapa = [
      ['profiles', 'profiles', 'Revisão e ampliação'], ['providers', 'providers', 'Padronizar chaves'], ['dynamic_products', 'products', 'Transformação'],
      ['dynamic_services', 'services', 'Transformação'], ['segments / units', 'Mesmos', 'Revisão'], ['wallets', 'wallets', 'Auditoria'],
      ['wallet_transactions', 'wallet_transactions', 'Preservação e conciliação'], ['referrals', 'referrals', 'Regras'], ['subscriptions', 'subscriptions', 'Ampliação'],
      ['vini_conversations', 'vini_conversations / vini_messages', 'Normalização'], ['stock_movements', 'stock_movements', 'Preservação e validação'],
      ['system_logs', 'system_logs / audit_logs', 'Classificação']
    ];
    el.appendChild(V.tabelaSimples(['Origem (piloto)', 'Destino', 'Tratamento'],
      mapa.map(function (l) { return [h('code', null, l[0]), h('code', null, l[1]), l[2]]; })));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 04 §17: preservar e fazer backup; consolidar as 72 migrations; diagnosticar colunas, restrições, políticas, duplicidades e mocks; mapear; transformar; migrar em ambiente isolado; validar; homologar; implantar com plano de recuperação. Atenção: o doc 07.1 ainda usa dynamic_products/dynamic_services (TD-007/008).'));
  };
})();
