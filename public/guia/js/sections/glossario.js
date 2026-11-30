/* SECTIONS/GLOSSARIO — convenções de ID (contagens calculadas dos dados) e glossário de termos */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  var TERMOS = [
    ['Cardex', 'Histórico de movimentações de estoque (entradas, saídas, ajustes) de um produto.'],
    ['CMV', 'Custo da mercadoria vendida; entra no cálculo da margem bruta do varejo próprio.'],
    ['Conveniência', 'Taxa (1% no doc 07.1) paga pelo consumidor sobre o valor do item.'],
    ['D+1', 'Repasse ao fornecedor no dia seguinte à confirmação. “Pretendido, não garantido”: depende do PSP.'],
    ['Dropshipping', 'Venda em que o fornecedor envia direto ao cliente, sem estoque próprio. Previsto para V6.'],
    ['DRE', 'Demonstração do resultado do exercício; a “DRE Projetada MVP01” é um documento citado e não entregue.'],
    ['Edge Function', 'Função serverless (Deno/TypeScript) executada no Supabase; o piloto tem 25.'],
    ['Float', 'Rendimento hipotético do dinheiro de terceiros mantido em saldo; exige estrutura regulatória.'],
    ['GMV', 'Volume bruto de vendas intermediadas pela plataforma.'],
    ['Homologação', 'Aprovação formal de uma entrega por um responsável, com evidência de teste.'],
    ['Idempotência', 'Repetir a mesma operação (ou evento de webhook) não gera efeito duplicado.'],
    ['Kit', 'Conjunto de produtos vendido como um item; a capacidade é o mínimo entre as dos componentes.'],
    ['LCP', 'Largest Contentful Paint: tempo até o maior elemento visível carregar.'],
    ['Ledger (razão)', 'Registro financeiro de partidas dobradas: todo lançamento tem débito e crédito que fecham.'],
    ['LGPD', 'Lei Geral de Proteção de Dados.'],
    ['MEI', 'Microempreendedor individual; perfil central do produto (gestão simplificada).'],
    ['Mock', 'Dado ou tela simulada; deve ficar isolado dos dados reais (RN-006).'],
    ['MRR', 'Receita recorrente mensal das assinaturas.'],
    ['MVP', 'Produto mínimo viável; aqui, a V1 (“Vitrinei Essencial”, depois dividida em V1A/B/C).'],
    ['P95', 'Percentil 95 de latência: 95% das requisições são mais rápidas que o valor.'],
    ['PSP', 'Provedor de serviços de pagamento (candidatos: Mercado Pago, Stripe, Asaas).'],
    ['PWA', 'Aplicativo web instalável; avaliar antes de apps nativos.'],
    ['Radar de urgência', 'Busca de fornecedores por urgência, localização e disponibilidade; só funcional a partir da V4.'],
    ['RAG', 'Recuperação de informação oficial para fundamentar a resposta do modelo.'],
    ['RLS', 'Row Level Security do PostgreSQL/Supabase: regra de acesso por linha, no banco.'],
    ['RPO / RTO', 'Perda máxima de dados aceitável / tempo máximo para restaurar o serviço.'],
    ['Slug', 'Trecho único do endereço da vitrine (/loja/:slug).'],
    ['Split', 'Divisão automática do pagamento entre os beneficiários (fornecedor, plataforma, representante).'],
    ['Vini', 'Assistente de IA do Vitrinei; interpreta e propõe, enquanto o backend valida e executa.'],
    ['Vitrine', 'Loja virtual individual do fornecedor, com identidade visual, catálogo e endereço próprio.'],
    ['Webhook', 'Chamada que o PSP faz ao sistema para confirmar um evento de pagamento; deve ser autenticada e idempotente.'],
    ['WCAG 2.2 AA', 'Nível de acessibilidade web adotado como meta.']
  ];

  V.render['glos-ids'] = function (el) {
    var grupos = {}, ordem = [];
    V.catalogos.forEach(function (c) {
      if (c.tipo === 'EF' || c.tipo === 'TB') return; // IDs de busca do piloto (nomes), não são prefixos dos documentos
      var g = grupos[c.tipo];
      if (!g) { g = grupos[c.tipo] = { tipo: c.tipo, rotulos: [], docs: [], total: 0 }; ordem.push(c.tipo); }
      if (g.rotulos.indexOf(c.rotulo) < 0) g.rotulos.push(c.rotulo);
      if (g.docs.indexOf(V.DOCS[c.doc]) < 0) g.docs.push(V.DOCS[c.doc]);
      g.total += c.lista.length;
    });
    var linhas = ordem.map(function (t) {
      var g = grupos[t];
      return { tipo: t, rotulo: g.rotulos.join(' / '), docs: g.docs.join(', '), total: g.total };
    });
    el.appendChild(V.tabela({ caption: 'Prefixos de ID', busca: true, semAltura: true,
      colunas: [{ t: 'Prefixo', render: function (g) { return h('code', null, g.tipo + '-'); }, valor: function (g) { return g.tipo; } }, { t: 'Significado', k: 'rotulo' }, { t: 'Onde', k: 'docs' },
        { t: 'Itens', num: true, valor: function (g) { return V.pad(g.total, 4); }, render: function (g) { return g.total; } }],
      linhas: linhas }));
    el.appendChild(h('p', { class: 'cite' }, 'Contagens calculadas dos dados carregados. Prefixos repetidos entre documentos (TV, API, CHK, ED) usam “ID~doc” para desempate. RF = requisito funcional; RN = regra de negócio; TD = “tabela de dados”.'));
  };

  V.render['glos-termos'] = function (el) {
    el.appendChild(V.tabela({ caption: 'Glossário', busca: true, semAltura: true,
      colunas: [{ t: 'Termo', render: function (t) { return h('strong', null, t.termo); }, valor: function (t) { return t.termo; } }, { t: 'Significado', k: 'def' }],
      linhas: TERMOS.map(function (t) { return { termo: t[0], def: t[1] }; }) }));
  };
})();
