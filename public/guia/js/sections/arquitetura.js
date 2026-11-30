/* SECTIONS/ARQUITETURA — doc 03: camadas, stack, estados, ambientes, RNF, ADR */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  V.render['arq-camadas'] = function (el) {
    var macro = [
      ['Cliente · Produtor · Representante · Gestor · Administrador', 'Quem usa'],
      ['Interface web, mobile e administração', 'Mobile first no comercial; desktop first na administração'],
      ['Acesso e APIs', 'Autenticação, permissões, validação'],
      ['Marketplace · Vitrines · Pedidos · MEI · Estoque · Financeiro', 'Domínios de negócio'],
      ['Assinaturas · Indicações · Radar · Atendimento · Admin · Vini', 'Domínios de negócio'],
      ['PostgreSQL · Storage · Cache · Logs · Eventos', 'Persistência'],
      ['Pagamentos · IA · Voz · Mapas · Notificações · E-mail', 'Integrações externas']
    ];
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Arquitetura macro (conceitual)'),
        h('div', { class: 'camadas' }, macro.map(function (c) { return h('div', { class: 'camada' }, h('b', null, c[0]), h('small', null, c[1])); }),
          h('div', { class: 'camada transversal' }, h('b', null, 'Segurança e governança'), h('small', null, 'Transversais a todas as camadas')))),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Camadas lógicas do código'),
        V.tabelaSimples(['Camada', 'Responsabilidade'], [
          ['Apresentação', 'Telas, formulários, navegação'], ['Aplicação', 'Casos de uso e fluxos'],
          ['Domínio', 'Regras, cálculos, políticas'], ['Infraestrutura', 'Banco, APIs, armazenamento, integrações'],
          ['Governança', 'Segurança, logs, auditoria, monitoramento']]),
        h('p', { class: 'cite', style: 'margin-top:.75rem' }, 'Regras de negócio centralizadas em serviços autorizados, não só nas telas, para serem reutilizadas pelo app, pela administração e pelo Vini.'))));
  };

  V.render['arq-perfis'] = function (el) {
    el.appendChild(V.tabelaSimples(['Perfil', 'Dispositivo', 'Recursos'], [
      ['Consumidor', 'Mobile first', 'Busca, Vini, compras, favoritos, pedidos, avaliações, carteira'],
      ['Produtor / prestador', 'Mobile first', 'Vitrine, catálogo, vendas, estoque, serviços, financeiro'],
      ['Representante', 'Mobile first', 'Indicações, campanhas, conversões, comissões'],
      ['Gestor', 'Desktop first', 'CRM, operação, indicadores, atendimento'],
      ['Administrador', 'Desktop first', 'Permissões, parâmetros, segurança, integrações']]));
    el.appendChild(h('p', { class: 'cite' }, 'Avaliar PWA antes de aplicativos nativos separados (doc 03 §3).'));
  };

  V.render['arq-stack'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Tecnologias do piloto'),
        V.tabelaSimples(['Identificada', 'Proposta'], [
          ['React, TypeScript, Vite', 'Avaliar reaproveitamento; manter TS e Vite inicialmente'],
          ['Tailwind, Shadcn/Radix', 'Manter e padronizar'], ['React Router, TanStack Query', 'Manter inicialmente'],
          ['Supabase, PostgreSQL', 'Auditar segurança; candidato principal'], ['25 Edge Functions', 'Auditar e reorganizar'],
          ['Three.js, Leaflet', 'Avaliar desempenho e necessidade'], ['Recharts, Framer Motion', 'Manter com controle de desempenho'],
          ['Vitest, Playwright', 'Testes unitários e ponta a ponta']])),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Integrações: alternativas (nada decidido)'),
        V.tabelaSimples(['Integração', 'Alternativas'], [
          ['IA', 'OpenAI ou equivalente'], ['Voz', 'Web Speech API ou serviço especializado; TTS'],
          ['Pagamentos', 'Mercado Pago, Stripe, Asaas'], ['Mapas', 'Google Maps, Mapbox, OpenStreetMap'],
          ['Notificações', 'Firebase Cloud Messaging'], ['E-mail', 'Resend, Amazon SES'], ['Erros', 'Sentry'],
          ['Análise', 'PostHog'], ['Repositório', 'GitHub, GitLab'], ['CI/CD', 'GitHub Actions']]),
        h('p', { class: 'cite' }, 'Seleção condicionada a custo, disponibilidade no Brasil, LGPD, limites e substituibilidade.'))));
  };

  V.render['arq-codigo'] = function (el) {
    el.appendChild(h('pre', null, h('code', null,
      'apps/            marketplace, empreendedor, representante, administracao\n' +
      'packages/        design-system, componentes, tipos, validacoes, configuracoes\n' +
      'modules/         autenticacao, usuarios, fornecedores, marketplace, vitrines, catalogo,\n' +
      '                 carrinho, pedidos, estoque, kits, financeiro, carteira, assinaturas,\n' +
      '                 indicacoes, comissoes, logistica, atendimento, importacao, vini-ia, administracao\n' +
      'infrastructure/  database, storage, payments, artificial-intelligence, maps, notifications, monitoring\n' +
      'supabase/        migrations, functions, policies\n' +
      'tests/           unit, integration, security, end-to-end\n' +
      'docs/            arquitetura, regras-de-negocio, api, banco-de-dados, homologacao')));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 03 §7: estrutura lógica; pode começar em um único repositório e aplicação modular. O repositório atual já adota “features” (src/features/<feature>), que é uma versão simplificada desta ideia.'));
  };

  V.render['arq-estados'] = function (el) {
    function col(titulo, itens) {
      return h('div', { class: 'card' }, h('h4', null, titulo), h('ul', null, itens.map(function (i) { return h('li', null, i); })));
    }
    el.appendChild(h('div', { class: 'grid grid-3' },
      col('Pedido', ['Criado', 'Confirmado', 'Aceito', 'Em execução', 'Recusado', 'Concluído', 'Cancelado']),
      col('Pagamento', ['Pendente', 'Em processamento', 'Aprovado', 'Recusado', 'Estornado', 'Reembolsado']),
      col('Entrega', ['Aguardando', 'Em preparação', 'Pronta', 'Em transporte', 'Entregue', 'Cancelada'])));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 03 §9: estados independentes; combinações e transições serão formalizadas. O doc 07.1 §9 acrescenta o estado “Repasse” (previsto, elegível, processando, liquidado, bloqueado, falhou) e “Reembolso”.'));
  };

  V.render['arq-eventos'] = function (el) {
    el.appendChild(V.tabelaSimples(['Operação', 'Endpoint conceitual'], [
      ['Consultar produtos', 'GET /api/v1/products'], ['Cadastrar produto', 'POST /api/v1/products'], ['Fornecedores', 'GET /api/v1/providers'],
      ['Criar pedido', 'POST /api/v1/orders'], ['Consultar pedido', 'GET /api/v1/orders/:id'], ['Pagamento', 'POST /api/v1/payments/webhook'],
      ['Estoque', 'GET /api/v1/inventory'], ['Despesa', 'POST /api/v1/expenses'], ['Financeiro', 'GET /api/v1/finance/summary'],
      ['Indicação', 'POST /api/v1/referrals'], ['Comissões', 'GET /api/v1/commissions'], ['Radar', 'GET /api/v1/radar/search'],
      ['Vini', 'POST /api/v1/vini/chat'], ['Atendimento', 'POST /api/v1/support']].map(function (l) { return [l[0], h('code', null, l[1])]; })));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 03 §15: contratos futuros, não confirmados no piloto. Evento exemplo: payment.confirmed → pedidos atualizam status, financeiro registra valores, notificações avisam os envolvidos. Processamento idempotente. O doc 07.1 §19 redefine 46 endpoints para a V1.'));
  };

  V.render['arq-ambientes'] = function (el) {
    el.appendChild(V.tabelaSimples(['Recurso', 'DEV', 'HML', 'PRD'], [
      ['Banco', 'Separado', 'Separado', 'Separado'], ['Credenciais', 'Teste', 'Teste', 'Oficiais'], ['Pagamentos', 'Sandbox', 'Sandbox', 'Reais'],
      ['Dados pessoais', 'Fictícios', 'Preferir fictícios', 'Reais'], ['Logs', 'Técnicos', 'Homologação', 'Operacionais'],
      ['Implantação', 'Frequente', 'Controlada', 'Aprovada']]));
    el.appendChild(h('p', { class: 'cite' }, 'DEV: construção · HML: validação pelo proprietário e equipe · PRD: operação oficial. Não experimentar em produção (doc 03 §17).'));
  };

  V.render['arq-rnf'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, V.tabela({ caption: 'Requisitos não funcionais', busca: true,
        colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Requisito', k: 'nome' }],
        linhas: V.rnf, ref: function (r) { return r.id; } })),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Metas preliminares'),
        V.tabelaSimples(['Indicador', 'Doc 03 (arquitetura)', 'Doc 07.1 (contratação)'], [
          ['Disponibilidade', '99,9% mensal', '99,5% mensal (RNFC-001)'],
          ['API comum', 'P95 até 500 ms sob carga definida', 'P95 até 1 s sem integrações externas'],
          ['Pesquisa', '—', 'P95 até 2 s'],
          ['LCP', 'até 2,5 s no p75', '—'],
          ['RPO', 'até 24 h inicialmente', 'até 15 min (financeiro)'],
          ['RTO', 'até 4 h', 'até 4 h'],
          ['Vulnerabilidades críticas', 'zero na liberação', 'zero conhecidas'],
          ['Acessibilidade', 'WCAG 2.2 AA', 'WCAG 2.2 AA']]),
        h('p', { class: 'cite' }, 'Metas propostas, não comprovadas. Os dois documentos divergem em disponibilidade, API e RPO; definir antes do contrato.'))));
  };

  V.render['arq-adr'] = function (el) {
    el.appendChild(V.tabela({ caption: 'Decisões arquiteturais', semAltura: true,
      colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Decisão', k: 'decisao' },
        { t: 'Situação', render: function (r) { return V.badge(r.situacao, 'warn'); }, valor: function (r) { return r.situacao; } }],
      linhas: V.adr, ref: function (r) { return r.id; } }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 03 §24: registrar alternativas, justificativa, impactos e aprovador de cada ADR.'));
  };

  V.render['arq-extras'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-3' },
      h('div', { class: 'card' }, h('h4', null, 'Escalabilidade'),
        h('ol', null, ['Franca-SP', 'Expansão regional', 'Multicidades', 'Nacional'].map(function (n) { return h('li', null, n); })),
        h('p', { class: 'cite' }, 'Iniciar com monólito modular e extrair serviços só com necessidade comprovada.')),
      h('div', { class: 'card' }, h('h4', null, 'Controle de custos (por…)'),
        h('p', null, 'IA: interação · Voz: minuto · Imagens: imagem · Banco: armazenamento e processamento · Hospedagem: mês · Mapas: consulta · Notificações e e-mail: envio · Pagamentos: transação · Suporte: atendimento · Infra: usuário ativo.'),
        h('p', { class: 'cite' }, 'Medir: custo por usuário ativo, pedido, conversa de IA e fornecedor.')),
      h('div', { class: 'card' }, h('h4', null, 'Propriedade tecnológica (todos pendentes)'),
        h('p', null, 'Repositório, banco, domínios, hospedagem, contas de IA e pagamentos, credenciais administrativas, design e imagens, documentação, histórico de versões, backups e propriedade intelectual.'))));
    el.appendChild(h('h3', null, 'Entregáveis de arquitetura (EA-001 a EA-015)'));
    el.appendChild(V.tabela({ caption: 'Entregáveis de arquitetura', semAltura: true,
      colunas: [{ t: 'ID', render: function (r) { return V.ref(r.id); }, valor: function (r) { return r.id; } }, { t: 'Entregável', k: 'entregavel' }],
      linhas: V.ea, ref: function (r) { return r.id; } }));
  };
})();
