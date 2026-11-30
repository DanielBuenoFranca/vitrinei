/* SECTIONS/FINANCEIRO — natureza dos valores, modelos de receita e calculadoras.
   Toda conta é feita em centavos inteiros (RN-175 e doc 07.1 §10: "usar centavos inteiros"). */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;
  V.render = V.render || {};

  /** taxa em pontos-base (3,5% = 350), arredondada ao centavo (meio para cima). */
  function taxa(centavos, bp) { return Math.floor((centavos * bp + 5000) / 10000); }
  V.calcularCheckout = function (precoCent, tfBp, tcBp, pspBp, saldoCent) {
    var conv = taxa(precoCent, tcBp), tf = taxa(precoCent, tfBp);
    var total = precoCent + conv, saldo = Math.min(Math.max(saldoCent || 0, 0), total), pix = total - saldo;
    var psp = taxa(pix, pspBp), receita = conv + tf;
    return { conveniencia: conv, taxaFornecedor: tf, total: total, repasse: precoCent - tf, receita: receita, saldo: saldo, pix: pix, psp: psp, contribuicao: receita - psp };
  };

  function linha(rotulo, valor, total) {
    return h('div', { class: 'res-linha' + (total ? ' total' : '') }, h('span', null, rotulo), h('b', null, valor));
  }
  function campoNum(rotulo, valor, passo, aoMudar, id) {
    var i = h('input', { class: 'campo', type: 'number', min: '0', step: String(passo), value: String(valor), id: id, oninput: aoMudar });
    return { rotulo: h('label', { for: id }, rotulo, i), input: i };
  }

  V.render['fin-naturezas'] = function (el) {
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, V.tabelaSimples(['Natureza', 'Finalidade'], [['Saldo financeiro', 'Valores monetários disponíveis'], ['Crédito promocional', 'Benefícios'], ['Cashback', 'Operações elegíveis'],
        ['Recebíveis', 'Aguardam liquidação'], ['Comissões', 'Remuneração apurada'], ['Valores bloqueados', 'Sujeitos a condição'], ['Reembolsos', 'Devoluções'], ['Taxas', 'Custos e receitas']]),
        h('p', { class: 'cite' }, 'Doc 03 §11. Não somar saldo, crédito promocional, recebíveis e bloqueados como se fosse dinheiro sacável (doc 05 §4.9).')),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Fluxo do dinheiro (conceitual)'),
        h('ol', { class: 'flow' }, ['Pagamento do consumidor', 'Provedor: confirmação e liquidação', 'Registro financeiro Vitrinei', 'Fornecedor · Vitrinei · Representante', 'Conciliação, auditoria e estornos'].map(function (p) { return h('li', null, p); })),
        h('p', null, 'Usar provedor de pagamento habilitado; evitar custódia direta sem avaliação jurídica e regulatória (RN-178). Razão financeiro com partidas balanceadas, idempotência, lançamentos imutáveis e correções por lançamento compensatório (RN-174/175).'))));
  };

  V.render['fin-comparativo'] = function (el) {
    el.appendChild(V.tabelaSimples(['Documento', 'Modelo de receita / preço', 'Observações'], [
      ['Doc 03 §11', 'R$ 100: fornecedor 85% · Vitrinei 10% · representante 3% · provedor 2%', 'Percentuais ilustrativos, antes de custos e impostos do fornecedor'],
      ['Doc 05 §8', 'R$ 1.000 com a mesma distribuição 85/10/3/2', 'Definir se a comissão sai da venda ou da receita da Vitrinei, sem aplicar as duas; PN-005 e PN-006 “a definir”'],
      ['Doc 07 §7, §11, §12', 'V1 só assinaturas (R$ 29,90 / 59,90). V2: comissão de 8% sobre vendas + taxa de pagamento absorvida de 3% (GMV R$ 100 mil → contribuição R$ 5 mil)', 'Planos candidatos: Gestão R$ 89,90, Gestão Plus R$ 129,90, Clube consumidor R$ 14,90 (V3)'],
      ['Doc 07.1 §10, §14', 'Taxa do fornecedor 3,5% (sai do repasse) + conveniência 1% (paga pelo consumidor); Premium 5%. Clube do consumidor R$ 60 = R$ 50 de saldo + R$ 10 de parcela própria', 'Repasse D+1 “pretendido, não garantido”; PSP a selecionar; depende dos documentos 07.2, Plano 2.0 e DRE (não entregues)']
    ]));
    el.appendChild(V.callout('warn', 'Não há um modelo único aprovado. ',
      h('p', null, 'Os documentos propõem números diferentes (03/05, 07 e 07.1). Antes de implementar cobrança, split ou repasse, confirmar com o Daniel qual vale (decisões do 07.1 §41) e registrar como parâmetro aprovado.')));
  };

  V.render['fin-calc-checkout'] = function (el) {
    var preco, tf, tc, psp, saldo, saida = h('div', { class: 'res', 'aria-live': 'polite' });
    function calcular() {
      var r = V.calcularCheckout(Math.round((+preco.input.value || 0) * 100), Math.round((+tf.input.value || 0) * 100),
        Math.round((+tc.input.value || 0) * 100), Math.round((+psp.input.value || 0) * 100), Math.round((+saldo.input.value || 0) * 100));
      V.limpar(saida);
      [['Conveniência (paga pelo consumidor)', V.brl(r.conveniencia)], ['Total do consumidor', V.brl(r.total)], ['Taxa do fornecedor', V.brl(r.taxaFornecedor)],
        ['Repasse ao fornecedor', V.brl(r.repasse)], ['Receita da plataforma (conveniência + taxa)', V.brl(r.receita)],
        ['Pago com saldo', V.brl(r.saldo)], ['Pix a cobrar', V.brl(r.pix)], ['Custo do PSP (sobre o Pix)', V.brl(r.psp)]].forEach(function (l) { saida.appendChild(linha(l[0], l[1])); });
      saida.appendChild(linha('Contribuição', V.brl(r.contribuicao), true));
    }
    preco = campoNum('Preço base do serviço ou produto (R$)', 600, 0.01, calcular, 'c-preco');
    tf = campoNum('Taxa do fornecedor (%)', 3.5, 0.01, calcular, 'c-tf');
    tc = campoNum('Taxa de conveniência (%)', 1, 0.01, calcular, 'c-tc');
    psp = campoNum('Custo do PSP (% sobre o Pix)', 0, 0.01, calcular, 'c-psp');
    saldo = campoNum('Saldo do consumidor a usar (R$)', 0, 0.01, calcular, 'c-saldo');
    var premium = h('button', { type: 'button', class: 'btn', onclick: function () { tf.input.value = '5'; calcular(); } }, 'Modalidade Premium (5%)');
    var padrao = h('button', { type: 'button', class: 'btn', onclick: function () { tf.input.value = '3.5'; calcular(); } }, 'Taxa padrão (3,5%)');
    var hibrido = h('button', { type: 'button', class: 'btn', onclick: function () { saldo.input.value = '400'; calcular(); } }, 'Exemplo híbrido (saldo R$ 400)');
    el.appendChild(h('div', { class: 'card calc' },
      h('form', { onsubmit: function (e) { e.preventDefault(); } }, h('h4', { style: 'margin:0' }, 'Calculadora do checkout (V1B/V1C)'),
        preco.rotulo, tf.rotulo, tc.rotulo, psp.rotulo, saldo.rotulo, h('div', { class: 'row' }, padrao, premium, hibrido)),
      h('div', null, saida, h('p', { class: 'cite', style: 'margin-top:.75rem' },
        'Fórmulas do doc 07.1 §10: conveniência = P × tc; taxa do fornecedor = P × tf; total = P + conveniência; repasse = P − taxa do fornecedor; receita = conveniência + taxa. Taxas arredondadas individualmente ao centavo e repasse pela diferença. Padrão: R$ 600 → total R$ 606, repasse R$ 579, receita R$ 27; com Premium 5%: repasse R$ 570, receita R$ 36. Tarifas do PSP não foram definidas.'))));
    calcular();
  };

  V.render['fin-homologacao'] = function (el) {
    var itens = [['Marmita congelada', 1800, '18,18', '17,37', '0,81'], ['Kit feira semanal', 4500, '45,45', '43,42', '2,03'], ['Bolo de aniversário (kg)', 6500, '65,65', '62,72', '2,93'],
      ['Kit festa', 11500, '116,15', '110,97', '5,18'], ['Instalação de chuveiro', 7000, '70,70', '67,55', '3,15'], ['Limpeza de caixa-d’água', 12000, '121,20', '115,80', '5,40']];
    var soma = { base: 0, cli: 0, rep: 0, rec: 0 }, tudoOk = true;
    var linhas = itens.map(function (i) {
      var r = V.calcularCheckout(i[1], 350, 100, 0, 0);
      soma.base += i[1]; soma.cli += r.total; soma.rep += r.repasse; soma.rec += r.receita;
      var ok = V.brl(r.total).replace(/[^\d,]/g, '') === i[2].replace(/[^\d,]/g, '') && V.brl(r.repasse).replace(/[^\d,]/g, '') === i[3] && V.brl(r.receita).replace(/[^\d,]/g, '') === i[4];
      if (!ok) tudoOk = false;
      return [i[0], V.brl(i[1]), V.brl(r.total), V.brl(r.repasse), V.brl(r.receita), ok ? V.badge('confere', 'ok') : V.badge('diverge', 'bad')];
    });
    linhas.push([h('b', null, 'Total'), V.brl(soma.base), V.brl(soma.cli), V.brl(soma.rep), V.brl(soma.rec), '']);
    el.appendChild(V.tabelaSimples(['Item de homologação', 'Preço base', 'Consumidor paga', 'Repasse', 'Receita', 'Conferência'], linhas, { num: [1, 2, 3, 4] }));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 07.1 §11 (taxa 3,5% + conveniência 1%). Valores recalculados aqui com a mesma fórmula' + (tudoOk ? ' e conferem com os do documento (total R$ 433,00 / R$ 437,33 / R$ 417,83 / R$ 19,50).' : ': ATENÇÃO, há divergência com o documento.')));
  };

  V.render['fin-caso'] = function (el) {
    var serv = V.calcularCheckout(7000, 350, 100, 0, 0), produto = 6000, custo = 4000;
    var total = 7000 + produto + serv.conveniencia;
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', { class: 'card' }, h('h4', null, 'Venda complementar pelo Vini (doc 07.1 §12)'),
        h('p', { class: 'muted' }, '“Vini, preciso trocar meu chuveiro.” → “Instalação R$ 70; já possui o chuveiro?” → “Preciso comprar também.” → “Opção R$ 60; preparar pedido para revisão.”'),
        linha('Serviço', V.brl(7000)), linha('Produto (venda própria)', V.brl(produto)), linha('Taxa de conveniência (sobre o serviço)', V.brl(serv.conveniencia)), linha('Total do consumidor', V.brl(total), true)),
      h('div', { class: 'card' }, h('h4', null, 'Para onde vai o dinheiro'),
        linha('Repasse ao prestador', V.brl(serv.repasse)), linha('Custo do produto', V.brl(custo)), linha('Receita de taxas', V.brl(serv.receita)),
        linha('Margem do produto', V.brl(produto - custo)), linha('Contribuição', V.brl(serv.receita + produto - custo), true),
        h('p', { class: 'cite' }, 'Separar venda própria de intermediação, documentos fiscais, custos, devoluções e responsabilidades. Margem bruta não é lucro líquido.'))));
  };

  V.render['fin-assinatura'] = function (el) {
    var linhas = [];
    for (var m = 1; m <= 12; m++) linhas.push([m, V.brl(m * 6000), V.brl(m * 5000), V.brl(m * 1000)]);
    el.appendChild(h('div', { class: 'grid grid-2' },
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Clube do consumidor: R$ 60 por mês (V1C)'),
        h('p', null, 'Cada mensalidade se divide em R$ 50 de saldo de consumo (83,33%) e R$ 10 de parcela própria (16,67%). Sem utilização, em 12 meses o consumidor acumula R$ 600 de saldo.'),
        V.tabelaSimples(['Mês', 'Pago acumulado', 'Saldo', 'Parcela própria'], linhas, { num: [0, 1, 2, 3] }),
        h('p', { class: 'cite' }, 'Doc 07.1 §14. Reconhecimento contábil dos R$ 10 depende de prestação efetiva e orientação contábil. Toda a V1C depende de aprovação jurídica, contábil, financeira e regulatória.')),
      h('div', null, h('h3', { style: 'margin-top:0' }, 'Razão financeiro (exemplos do doc 07.1 §16)'),
        V.tabelaSimples(['Mensalidade de R$ 60', 'Débito', 'Crédito'], [['Recursos a liquidar PSP', 'R$ 60', '—'], ['Obrigação de consumo', '—', 'R$ 50'], ['Receita diferida ou equivalente', '—', 'R$ 10'], [h('b', null, 'Total'), 'R$ 60', 'R$ 60']]),
        h('div', { style: 'height:1rem' }),
        V.tabelaSimples(['Compra híbrida R$ 606', 'Débito', 'Crédito'], [['Obrigação de consumo (saldo usado)', 'R$ 400', '—'], ['Recursos a liquidar PSP (Pix)', 'R$ 206', '—'], ['Obrigação com o fornecedor', '—', 'R$ 579'], ['Receita de taxas', '—', 'R$ 27'], [h('b', null, 'Total'), 'R$ 606', 'R$ 606']]),
        h('p', { class: 'cite' }, 'Classificação contábil a aprovar. Recursos de terceiros não são receita. Pix expirado ou recusado libera a reserva de saldo; confirmação tardia exige recuperação ou reembolso sem novo débito.'))));
    el.appendChild(h('h3', null, 'Cenário simulado do painel financeiro (500 assinantes)'));
    el.appendChild(h('div', { class: 'grid grid-4' }, [['Saldo dos consumidores', 'R$ 25.000'], ['Assinaturas', 'R$ 5.000'], ['Taxas', 'R$ 2.650'], ['Margem do varejo', 'R$ 13.100'],
      ['Float hipotético', 'R$ 250'], ['Receitas', 'R$ 21.000'], ['Custos', 'R$ 4.410'], ['Resultado projetado', 'R$ 16.590']].map(function (c) {
      return h('div', { class: 'card stat' }, h('span', { class: 'stat-n', style: 'font-size:var(--step-2)' }, c[1]), h('span', { class: 'stat-l' }, c[0]));
    })));
    el.appendChild(h('p', { class: 'cite' }, 'Doc 07.1 §23: hipóteses, não resultados. Indicadores: GMV, receita própria, receita de varejo, CMV, margem bruta, saldo dos consumidores (obrigação), recebíveis, repasses e resultado operacional. “Piso de liquidez de 20%” não comprova capacidade de honrar obrigações.'));
  };

  V.render['fin-mrr'] = function (el) {
    var n, conv, prem, pp, pr, fixo, vari, saida = h('div', { class: 'res', 'aria-live': 'polite' });
    function calcular() {
      var emp = Math.max(0, Math.round(+n.input.value || 0)), pagos = Math.round(emp * (+conv.input.value || 0) / 100);
      var premium = Math.round(pagos * (+prem.input.value || 0) / 100), prof = pagos - premium;
      var cPp = Math.round((+pp.input.value || 0) * 100), cPr = Math.round((+pr.input.value || 0) * 100);
      var mrr = prof * cPp + premium * cPr, varCent = Math.round(mrr * (+vari.input.value || 0) / 100), fix = Math.round((+fixo.input.value || 0) * 100);
      var resultado = mrr - varCent - fix;
      var arpu = pagos ? mrr / pagos : 0, contrib = arpu * (1 - (+vari.input.value || 0) / 100);
      var equil = contrib > 0 ? Math.ceil(fix / contrib) : 0;
      var base = (+conv.input.value || 0) > 0 ? Math.ceil(equil / ((+conv.input.value || 0) / 100)) : 0;
      V.limpar(saida);
      [['Gratuitos / Profissional / Premium', V.num(emp - pagos) + ' / ' + V.num(prof) + ' / ' + V.num(premium)], ['MRR (receita recorrente mensal)', V.brl(mrr)],
        ['Custos variáveis', V.brl(varCent)], ['Custos fixos', V.brl(fix)], ['Receita anualizada (MRR × 12)', V.brl(mrr * 12)],
        ['Assinantes para o ponto de equilíbrio', V.num(equil)], ['Base total necessária nessa conversão', V.num(base) + ' empreendedores']].forEach(function (l) { saida.appendChild(linha(l[0], l[1])); });
      saida.appendChild(linha('Resultado mensal', V.brl(resultado), true));
    }
    n = campoNum('Empreendedores cadastrados', 500, 1, calcular, 'm-n');
    conv = campoNum('Conversão para plano pago (%)', 30, 0.1, calcular, 'm-conv');
    prem = campoNum('Premium entre os pagos (%)', 20, 0.1, calcular, 'm-prem');
    pp = campoNum('Preço Profissional (R$)', 29.9, 0.01, calcular, 'm-pp');
    pr = campoNum('Preço Premium (R$)', 59.9, 0.01, calcular, 'm-pr');
    fixo = campoNum('Custos fixos mensais (R$)', 2500, 1, calcular, 'm-fixo');
    vari = campoNum('Custos variáveis (% da receita)', 10, 0.1, calcular, 'm-var');
    el.appendChild(h('div', { class: 'card calc' },
      h('form', { onsubmit: function (e) { e.preventDefault(); } }, h('h4', { style: 'margin:0' }, 'Simulador da V1 (assinaturas)'),
        n.rotulo, conv.rotulo, prem.rotulo, pp.rotulo, pr.rotulo, fixo.rotulo, vari.rotulo),
      h('div', null, saida, h('p', { class: 'cite', style: 'margin-top:.75rem' },
        'Doc 07 §9 e doc 07.1 §7. Padrão: 500 empreendedores, 30% pagos, 20% Premium → MRR R$ 5.385,00; resultado R$ 2.346,50; equilíbrio em 78 assinantes (base de 260). Não inclui investimento de desenvolvimento, crescimento, inadimplência nem tributos.'))));
    calcular();
  };
})();
