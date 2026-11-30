/* SECTIONS/MVP — docs 07 e 07.1: versões, backlog, planos, lançamento, cronograma */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  function colId() { return { t: 'ID', render: function (x) { return V.ref(x.id); }, valor: function (x) { return x.id; } }; }

  V.render['mvp-versoes'] = function (el) {
    var linhas = [
      ['V1', 'Essencial', 'Marketplace, vitrines, Vini básico e assinaturas', 'Iniciar monetização', V.backlog071.filter(function (b) { return b.entrega === 'V1A'; }).length, 'Assinaturas', '20%'],
      ['V2', 'Comercial', 'Pedidos, pagamentos e avaliações', 'Monetizar transações', V.roadmap.V2.length, 'Comissões', '20%'],
      ['V3', 'Gestão', 'Estoque, financeiro e agenda', 'Aumentar receita recorrente', V.roadmap.V3.length, 'Planos empresariais', '18%'],
      ['V4', 'Conecta', 'Representantes, indicações e Radar', 'Acelerar crescimento', V.roadmap.V4.length, 'Crescimento comercial', '15%'],
      ['V5', 'Inteligente', 'Aprendizado e automações', 'Produtividade e retenção', V.roadmap.V5.length, 'IA premium', '17%'],
      ['V6', 'Ecossistema', 'Integrações, logística e expansão', 'Escalar', V.roadmap.V6.length, 'Integrações e serviços', '10%']];
    el.appendChild(V.tabelaSimples(['Versão', 'Produto', 'Escopo', 'Objetivo', 'Itens', 'Monetização', 'Esforço (hipótese)'], linhas, { num: [4, 6] }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 07 §1, §18, §27. “V1: ser encontrado · V2: vender · V3: administrar · V4: crescer · V5: automatizar · V6: conectar o ecossistema.” Os percentuais de esforço são hipotéticos, não horas medidas. 189 agrupamentos não substituem os 268 RF nem as 378 regras.'));
  };

  V.render['mvp-v1abc'] = function (el) {
    var cont = function (e) { return V.backlog071.filter(function (b) { return b.entrega === e; }).length; };
    el.appendChild(V.tabelaSimples(['Entrega', 'Escopo', 'Receita', 'Itens', 'Observação'], [
      [h('b', null, 'V1A'), 'Marketplace, vitrines, catálogo, Vini e assinaturas empresariais', 'Recorrência empresarial', cont('V1A') + ' (71 P0 · 14 P1)', 'Solicitação comercial: o pagamento do produto é combinado direto com o fornecedor'],
      [h('b', null, 'V1B'), 'Pedidos, checkout, pagamentos (Pix), taxas, repasses e venda complementar', 'Transações e margem comercial', cont('V1B') + ' (todos P0)', 'Venda complementar depende de aprovação comercial, fiscal e operacional'],
      [h('b', null, 'V1C'), 'Assinatura do consumidor (R$ 60), saldo, benefícios e pagamento híbrido', 'Recorrência do consumidor', '25 + 7 condicionais', 'Depende de aprovação jurídica, contábil, financeira e regulatória; pode ter contrato separado']]));
    el.appendChild(V.callout('warn', 'V1 do doc 07 × V1 do doc 07.1. ',
      h('p', null, 'No doc 07 a V1 tem 85 itens e não depende de pagamento de pedidos (pagamentos ficam na V2). No doc 07.1 a V1 vira V1A + V1B + V1C: 145 itens de escopo-base (152 catalogados com os 7 condicionais), incluindo pedidos, Pix, repasse e saldo. O próprio 07.1 pede para “atualizar o roadmap para retirar duplicidades antecipadas”. Ver Pendências.')));
  };

  V.render['mvp-backlog'] = function (el) {
    var tipos = { V1A: 'V1A (MVP)', V1B: 'V1B', V1C: 'V1C', V2: 'V2', V3: 'V3', V4: 'V4', V5: 'V5', V6: 'V6' };
    el.appendChild(V.tabela({
      caption: 'Backlog de todas as versões', semAltura: false,
      colunas: [
        { t: 'ID', render: function (b) { return V.ref(b.id); }, valor: function (b) { return b.id; } },
        { t: 'Funcionalidade', k: 'nome' },
        { t: 'Entrega', k: 'entrega' },
        { t: 'Épico', render: function (b) { return b.epico ? b.epico + ' · ' + (V.epicos[b.epico] || '') : ''; }, valor: function (b) { return b.epico; } },
        { t: 'Prioridade', render: function (b) { return b.roadmap ? '' : V.badgePrio(b.condicional ? '' : b.prioridade); }, valor: function (b) { return b.prioridade || (b.condicional ? 'Z' : ''); } },
        { t: 'Critério de aceite', k: 'aceitacao' }
      ],
      filtros: [
        { rotulo: 'Entrega', valor: function (b) { return b.entrega; }, rotulos: tipos, ordem: Object.keys(tipos) },
        { rotulo: 'Prioridade', valor: function (b) { return b.condicional ? 'Condicional' : b.prioridade; }, ordem: ['P0', 'P1', 'Condicional'] },
        { rotulo: 'Épico', valor: function (b) { return b.epico ? b.epico + ' ' + V.epicos[b.epico] : ''; } }
      ],
      linhas: V.backlogTodos, ref: function (b) { return b.id; },
      busca: function (b) { return [b.id, b.nome, b.nomeLongo, b.aceitacao, b.epico, V.epicos[b.epico] || ''].join(' '); }
    }));
    el.appendChild(h('p', { class: 'cite' }, 'MVP/V1B/V1C: doc 07.1 §5, §8, §13 (com critérios de aceite). V2–V6: doc 07 §11–§15. P0 é indispensável ao lançamento; P1 é importante e pode entrar numa atualização V1A.1, salvo benefício anunciado em plano pago. Os 7 condicionais (V1C-026 a 032) ficam fora do preço fechado do núcleo.'));
  };

  V.render['mvp-perfis'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, V.tabelaSimples(['Perfil', 'Disponível', 'Finalidade'], [['Visitante', 'V1', 'Conhecer e pesquisar'], ['Consumidor', 'V1', 'Encontrar produtos e fornecedores'],
        ['Produtor / MEI', 'V1', 'Divulgar e comercializar'], ['Prestador', 'V1', 'Divulgar serviços e receber solicitações'], ['Comerciante', 'V1', 'Administrar vitrine'],
        ['Gestor', 'V1', 'Operação e atendimento'], ['Master', 'V1', 'Governança'], ['Representante', 'V4', 'Rede comercial'], ['Entregador', 'V6', 'Logística']]),
        h('p', { class: 'cite' }, 'Doc 07 §3: perfil empresarial compartilhado, diferenciado por segmento e permissões; múltiplos papéis na mesma conta.')),
      h('div', null, V.tabelaSimples(['Funcionalidade', 'Visitante', 'Cliente', 'Empreendedor', 'Gestor', 'Master'], [
        ['Pesquisar produtos', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'], ['Visualizar vitrines', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'], ['Preços públicos', 'Sim', 'Sim', 'Sim', 'Sim', 'Sim'],
        ['Vini básico', 'Limitado', 'Sim', 'Sim', 'Sim', 'Sim'], ['Favoritar', 'Não', 'Sim', 'Sim', 'Sim', 'Sim'], ['Solicitar pedidos', 'Não', 'Sim', 'Sim', 'Sim', 'Sim'],
        ['Criar vitrine', 'Não', 'Não', 'Sim', 'Não', 'Não'], ['Catálogo próprio', 'Não', 'Não', 'Sim', 'Não', 'Não'], ['Contratar assinatura', 'Não', 'Não', 'Sim', 'Não', 'Não'],
        ['Indicadores próprios', 'Não', 'Não', 'Sim', 'Não', 'Não'], ['Moderar', 'Não', 'Não', 'Não', 'Sim', 'Sim'], ['Gerenciar usuários', 'Não', 'Não', 'Não', 'Limitado', 'Sim'],
        ['Configurar planos', 'Não', 'Não', 'Não', 'Não', 'Sim'], ['Gerenciar permissões', 'Não', 'Não', 'Não', 'Não', 'Sim'], ['Custos de IA', 'Não', 'Não', 'Não', 'Limitado', 'Sim']]))));
  };

  V.render['mvp-planos'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, V.tabelaSimples(['Recurso', 'Inicial R$ 0', 'Profissional R$ 29,90', 'Premium R$ 59,90'], [
        ['Vitrine digital', 'Sim', 'Sim', 'Sim'], ['Produtos e serviços', '5', '50', '200'], ['Pesquisa no marketplace', 'Sim', 'Sim', 'Sim'], ['Receber solicitações', 'Sim', 'Sim', 'Sim'],
        ['Personalização', 'Básica', 'Completa (V1)', 'Ampliada'], ['Banner', 'Não', 'Sim', 'Sim'], ['QR Code personalizado', 'Não', 'Sim', 'Sim'],
        ['Indicadores', 'Básicos', 'Sim', 'Avançados (V1)'], ['Assistente de cadastro', 'Não', 'Limitado', 'Ampliado'], ['Destaques patrocinados', 'Não', 'Avulso', 'Franquia'], ['Suporte', 'Padrão', 'Padrão', 'Prioritário']]),
        h('p', { class: 'cite' }, 'Doc 07 §8: preços e limites hipotéticos. Premium inclui maior franquia do Vini. Destaques previstos para a V1.1. O “Premium” empresarial não é a taxa transacional “Premium 5%” do doc 07.1.')),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Fontes de receita e quando começam (doc 07 §7)'),
        V.tabelaSimples(['Fonte', 'Início'], [['Assinatura de empreendedores', 'V1'], ['Vitrines premium', 'V1'], ['Destaques comerciais', 'V1.1'], ['Publicidade segmentada', 'V2'], ['Comissão sobre vendas', 'V2'],
          ['Assinatura de consumidores', 'V3'], ['Ferramentas avançadas de gestão', 'V3'], ['Serviços comerciais de representantes', 'V4'], ['IA premium', 'V5'], ['Integrações empresariais', 'V6'], ['Serviços logísticos', 'V6']]),
        h('h4', null, 'Vini por versão (doc 07 §6)'),
        V.tabelaSimples(['Capacidade', 'Versão'], [['Conversação textual, interpretação, pesquisa de produtos, serviços e fornecedores', 'V1'], ['Recomendação, refinamento, contexto temporário', 'V1'], ['Reconhecimento de voz', 'V1 (P1)'],
          ['Histórico persistente, pedidos pagos', 'V2'], ['Inteligência financeira e de estoque', 'V3'], ['Representantes e Radar', 'V4'], ['Memória avançada, aprendizado, automações, multimodalidade', 'V5'], ['Integrações externas ampliadas', 'V6']]))));
  };

  V.render['mvp-franca'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Lançamento em Franca-SP: segmentos'),
        V.tabelaSimples(['Segmento', 'Exemplos'], [['Alimentos artesanais', 'Pães, bolos, doces e salgados'], ['Alimentos preparados', 'Marmitas, congelados e refeições'], ['Hortas e plantas', 'Verduras, temperos e jardinagem'],
          ['Produtos artesanais', 'Presentes e produção independente'], ['Beleza e bem-estar', 'Autônomos'], ['Serviços locais', 'Manutenção e reparos']]),
        h('p', { class: 'cite' }, 'Estratégia: concentrar a oferta geograficamente antes de expandir (doc 07 §22).')),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Metas propostas (não garantidas)'),
        V.tabelaSimples(['Indicador', '30 dias', '90 dias', '180 dias'], [['Empreendedores', '50', '150', '500'], ['Consumidores', '250', '1.000', '3.000'], ['Produtos e serviços', '300', '1.000', '3.500'],
          ['Assinantes pagos', '10', '40', '150'], ['MRR', 'R$ 359', 'R$ 1.436', 'R$ 5.385']], { num: [1, 2, 3] }))));
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', null, 'Critérios para avançar de versão (doc 07 §23)'),
        V.tabelaSimples(['Transição', 'Condição'], [['V1 → V2', 'Demanda recorrente, assinantes e necessidade de pagamentos'], ['V2 → V3', 'Transações estáveis, conciliação e demanda gerencial'],
          ['V3 → V4', 'Modelo validado e estrutura de remuneração'], ['V4 → V5', 'Base operacional, qualidade dos dados e demanda de automação'], ['V5 → V6', 'Sustentabilidade, arquitetura e capacidade de expansão']])),
      h('div', null, h('h4', null, 'Metas candidatas da V1'),
        V.tabelaSimples(['Indicador', 'Meta'], [['Empreendedores', '250 ou mais'], ['Conversão paga', '20% ou mais'], ['Retenção após 90 dias', '80% ou mais'], ['Vitrines publicadas', '70%'],
          ['Solicitações', 'Crescimento recorrente'], ['Precisão do Vini', '90% em testes definidos'], ['Cobranças conciliadas', '100%'], ['Falhas críticas conhecidas', 'Zero']]))));
  };

  V.render['mvp-fora'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', { style: 'margin-top:0' }, 'O que não deve entrar na primeira versão (doc 07 §20)'),
        V.tabelaSimples(['Funcionalidade', 'Fica para'], [['Carteira com dinheiro de clientes', 'V2 ou depois, com avaliação regulatória'], ['Repasse automático', 'V2'], ['Split de pagamentos', 'V2'], ['Comissão por venda', 'V2'],
          ['Gestão financeira do MEI', 'V3'], ['Estoque completo', 'V3'], ['Kits', 'V3'], ['Agenda avançada', 'V3'], ['Clube do consumidor', 'V3'], ['Representantes remunerados', 'V4'],
          ['Radar 3D funcional', 'V4 ou depois'], ['Aprendizado avançado', 'V5'], ['Automações complexas', 'V5'], ['Dropshipping', 'V6'], ['Logística própria', 'V6'], ['ERP avançado', 'V6']]),
        h('p', { class: 'cite' }, 'O doc 07.1 traz carteira/saldo, repasse e comissões para a V1B/V1C; ver divergências.')),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Estruturas que precisam nascer na V1 (doc 07 §19)'),
        h('ul', null, ['Usuários com múltiplos perfis', 'Permissões configuráveis', 'Planos e benefícios parametrizados', 'Controle de funcionalidades por versão (feature flags)', 'Cadastro regional', 'Catálogo padronizado',
          'Identificadores únicos', 'Registro de eventos', 'APIs versionadas', 'Arquitetura modular', 'Governança de IA', 'Auditoria e segurança', 'Integração de assinaturas', 'Design System',
          'DEV, HML e PRD separados', 'Migrações versionadas'].map(function (t) { return h('li', null, t); })),
        h('p', { class: 'cite' }, 'Não construir antecipadamente todas as 138 entidades candidatas.'))));
  };

  V.render['mvp-cronograma'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Doc 07: V1 em 4 a 6 meses'),
        V.tabelaSimples(['Fase', 'Prazo'], [['Arquitetura e fundação', 'Mês 1'], ['Cadastro e marketplace', 'Meses 1–3'], ['Vitrines', 'Meses 2–4'], ['Vini básico', 'Meses 3–4'], ['Monetização', 'Meses 3–4'],
          ['Administração', 'Meses 3–5'], ['Testes e homologação', 'Meses 4–5'], ['Operação piloto', 'Mês 5'], ['Lançamento', 'Mês 6']])),
      h('div', null, h('h4', { style: 'margin-top:0' }, 'Doc 07.1: V1A + V1B + V1C em ~10 meses'),
        V.tabelaSimples(['Marco', 'Prazo candidato'], [['Fundação', 'Mês 1'], ['V1A desenvolvimento', '1–4'], ['V1A homologação', '4–5'], ['V1A lançamento', '5'], ['V1B desenvolvimento', '4–7'], ['V1B homologação', '7'],
          ['Validação jurídica (V1C)', 'Paralela desde o início'], ['V1C desenvolvimento', '7–9'], ['V1C homologação', '10']]))));
    el.appendChild(h('p', { class: 'cite' }, 'Estimativas hipotéticas, sujeitas a equipe, reaproveitamento, orçamento, escopo P0 e integrações. “Prazo encerrado não autoriza lançamento” (doc 07.1 §38).'));
  };

  V.render['mvp-telas'] = function (el) {
    el.appendChild(h('div', { class: 'tabs', 'data-tabs': '' },
      h('div', { role: 'tablist', 'aria-label': 'Telas e APIs' },
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'tl-telas', 'aria-selected': 'true' }, 'Telas (50)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'tl-apis' }, 'APIs (46)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'tl-hu' }, 'Histórias de usuário (15)'),
        h('button', { type: 'button', role: 'tab', 'aria-controls': 'tl-rmvp' }, 'Regras comerciais do MVP (15)')),
      h('div', { role: 'tabpanel', id: 'tl-telas' }, V.tabela({ caption: 'Inventário de telas', busca: true,
        colunas: [colId(), { t: 'Tela', k: 'nome' }, { t: 'Entrega', k: 'entrega' }],
        filtros: [{ rotulo: 'Entrega', valor: function (t) { return t.entrega; } }], linhas: V.telas, ref: function (t) { return t.id; } }),
        h('p', { class: 'cite' }, 'Doc 07.1 §22: 50 experiências; podem ser agrupadas em páginas, modais ou componentes.')),
      h('div', { role: 'tabpanel', id: 'tl-apis', hidden: true }, V.tabela({ caption: 'Contratos de API da V1', busca: true,
        colunas: [{ t: 'ID', render: function (a) { return V.ref(a.id + '~071', a.id); }, valor: function (a) { return a.id; } },
          { t: 'Método', render: function (a) { return V.badge(a.metodo, a.metodo === 'GET' ? 'info' : 'warn', true); }, valor: function (a) { return a.metodo; } },
          { t: 'Endpoint', render: function (a) { return h('code', null, a.endpoint); }, valor: function (a) { return a.endpoint; } }, { t: 'Entrega', k: 'entrega' }],
        filtros: [{ rotulo: 'Entrega', valor: function (a) { return a.entrega; } }, { rotulo: 'Método', valor: function (a) { return a.metodo; } }],
        linhas: V.apis071, ref: function (a) { return a.id + '~071'; } }),
        h('p', { class: 'cite' }, 'Doc 07.1 §19: HTTP, funções backend ou RPC autorizadas. API-046 é condicional. Sem API pública para creditar livremente a carteira. O servidor consulta preços e parâmetros reais; o frontend nunca é autoridade financeira.')),
      h('div', { role: 'tabpanel', id: 'tl-hu', hidden: true }, V.tabela({ caption: 'Histórias de usuário', semAltura: true,
        colunas: [{ t: 'ID', render: function (x) { return V.ref(x.id); }, valor: function (x) { return x.id; } }, { t: 'História', k: 'historia' }, { t: 'Aceitação', k: 'aceitacao' }], linhas: V.historias, ref: function (x) { return x.id; } })),
      h('div', { role: 'tabpanel', id: 'tl-rmvp', hidden: true }, V.tabela({ caption: 'Regras comerciais do MVP', semAltura: true,
        colunas: [{ t: 'ID', render: function (x) { return V.ref(x.id); }, valor: function (x) { return x.id; } }, { t: 'Regra', k: 'regra' }], linhas: V.regrasMvp, ref: function (x) { return x.id; } }))));
  };
})();
