/* CORE/CATALOGO — registro único de todos os itens com ID (RF, RN, TD, MVP-…).
   Alimenta a busca global, os links entre itens e o painel de detalhe.
   Os dados vêm de js/data/*.js (gerados por tools/extrair_dados.py). */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});

  V.DOCS = {
    '01': 'Doc 01', '02': 'Doc 02', '03': 'Doc 03', '04': 'Doc 04', '05': 'Doc 05',
    '06': 'Doc 06', '07': 'Doc 07', '071': 'Doc 07.1'
  };

  V.catalogos = [];  // descritores
  V.indice = {};     // chave -> entrada ("RN-115" ou "TV-001~071")
  V.todos = [];      // entradas, na ordem de registro (para a busca)

  /** Prefixos de ID repetidos entre documentos: a chave única leva o sufixo "~doc". */
  var COLISAO = { TV: 1, API: 1, CHK: 1, ED: 1 };

  function curto(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; }

  function registrar(def) {
    def.colisao = !!COLISAO[def.tipo];
    V.catalogos.push(def);
    (def.lista || []).forEach(function (item) {
      var titulo = def.titulo(item);
      var texto = def.texto ? def.texto(item) : '';
      var entrada = {
        id: item.id,
        chave: def.colisao ? item.id + '~' + def.doc : item.id,
        cat: def, item: item, titulo: titulo,
        norm: V.norm([item.id, titulo, texto, def.rotulo, V.DOCS[def.doc]].join(' '))
      };
      V.indice[item.id + '~' + def.doc] = entrada;
      if (!V.indice[item.id]) V.indice[item.id] = entrada;
      V.todos.push(entrada);
    });
  }

  /** Abre a entrada pela chave (aceita "RN-115", "TV-001~071" ou ID em caixa baixa). */
  V.resolver = function (chave) {
    if (!chave) return null;
    chave = decodeURIComponent(String(chave).replace(/^#/, '')).trim();
    return V.indice[chave] || V.indice[chave.toUpperCase()] || null;
  };

  V.iniciarCatalogo = function () {
    var d = V;
    // texto das evidências do módulo (código, banco, backend): faz "process-sale" achar RF e módulo
    function notasDoModulo(id) {
      var n = d.rfNotas[id] || {};
      return [n.evidencias, n.banco, n.backend].join(' ');
    }

    // módulos
    registrar({ tipo: 'M', rotulo: 'Módulo', doc: '03', secao: 'modulos', lista: d.modulos,
      titulo: function (m) { return m.nome; }, texto: function (m) { return m.dominio + ' ' + m.dependencias + ' ' + notasDoModulo(m.id); } });

    // requisitos e regras
    registrar({ tipo: 'RF', rotulo: 'Requisito funcional', doc: '02', secao: 'modulos', lista: d.rf,
      titulo: function (r) { return r.nome; }, texto: function (r) { return r.mod + ' ' + V.STATUS[r.status].rotulo + ' ' + notasDoModulo(r.mod); } });

    // piloto: Edge Functions e tabelas (o ID é o próprio nome)
    registrar({ tipo: 'EF', rotulo: 'Edge Function do piloto', doc: '01', secao: 'piloto',
      lista: d.funcoesPiloto.map(function (f) { return { id: f.nome, nome: f.nome, area: f.area }; }),
      titulo: function (f) { return f.nome; }, texto: function (f) { return f.area; } });
    registrar({ tipo: 'TB', rotulo: 'Tabela do piloto', doc: '01', secao: 'piloto',
      lista: d.tabelasPiloto.map(function (t) { return { id: t, nome: t }; }),
      titulo: function (t) { return t.nome; } });
    registrar({ tipo: 'RN', rotulo: 'Regra de negócio', doc: '05', secao: 'regras', lista: d.rn,
      titulo: function (r) { return r.texto; }, texto: function (r) { return r.mod; } });
    registrar({ tipo: 'RV', rotulo: 'Regra do Vini', doc: '06', secao: 'vini', lista: d.rv,
      titulo: function (r) { return r.texto; }, texto: function (r) { return r.grupo; } });

    // entidades de dados (126 do doc 04 + 12 do doc 06)
    d.entidadesTodas = d.entidades.concat(d.entidadesVini.map(function (e) {
      return { id: e.id, nome: e.nome, dominio: 'Vini IA', mod: 'M02', origem: 'nova', nomePiloto: '', finalidade: '',
        doc: '06', campos: e.campos.split(',').map(function (c) { return { n: c.trim(), t: '' }; }) };
    }));
    registrar({ tipo: 'TD', rotulo: 'Entidade de dados', doc: '04', secao: 'dados', lista: d.entidadesTodas,
      titulo: function (e) { return e.nome; },
      texto: function (e) { return e.dominio + ' ' + e.nomePiloto + ' ' + e.campos.map(function (c) { return c.n; }).join(' '); } });

    // backlog e roadmap
    var nomeLongo = {};
    d.mvp07.forEach(function (m) { nomeLongo[m.id] = m.nome; });
    d.backlogTodos = d.backlog071.map(function (b) {
      return Object.assign({}, b, { nomeLongo: nomeLongo[b.id] || '' });
    });
    ['V2', 'V3', 'V4', 'V5', 'V6'].forEach(function (v) {
      d.roadmap[v].forEach(function (i) { d.backlogTodos.push({ id: i.id, entrega: v, nome: i.descricao, prioridade: '', epico: '', aceitacao: '', roadmap: true }); });
    });
    [['MVP', 'V1A', 'Item do MVP (V1A)'], ['V1B', 'V1B', 'Item V1B'], ['V1C', 'V1C', 'Item V1C'],
     ['V2', 'V2', 'Item V2'], ['V3', 'V3', 'Item V3'], ['V4', 'V4', 'Item V4'], ['V5', 'V5', 'Item V5'], ['V6', 'V6', 'Item V6']
    ].forEach(function (p) {
      registrar({ tipo: p[0], rotulo: p[2], doc: p[0] === 'MVP' || p[0].charAt(1) === '1' ? '071' : '07', secao: 'mvp',
        lista: d.backlogTodos.filter(function (b) { return b.entrega === p[1]; }),
        titulo: function (b) { return b.nome; }, texto: function (b) { return b.nomeLongo + ' ' + b.aceitacao; } });
    });

    // doc 05
    registrar({ tipo: 'PN', rotulo: 'Parâmetro de negócio', doc: '05', secao: 'pendencias', lista: d.pn,
      titulo: function (x) { return x.parametro; }, texto: function (x) { return x.situacao; } });
    registrar({ tipo: 'EX', rotulo: 'Exceção operacional', doc: '05', secao: 'regras', lista: d.ex,
      titulo: function (x) { return x.ocorrencia; }, texto: function (x) { return x.comportamento; } });
    registrar({ tipo: 'CT', rotulo: 'Cenário de teste', doc: '05', secao: 'regras', lista: d.ct,
      titulo: function (x) { return x.cenario; }, texto: function (x) { return x.resultado; } });
    registrar({ tipo: 'EN', rotulo: 'Entregável (regras)', doc: '05', secao: 'regras', lista: d.en,
      titulo: function (x) { return x.entregavel; } });

    // doc 03
    registrar({ tipo: 'RNF', rotulo: 'Requisito não funcional', doc: '03', secao: 'arquitetura', lista: d.rnf,
      titulo: function (x) { return x.nome; } });
    registrar({ tipo: 'ADR', rotulo: 'Decisão arquitetural', doc: '03', secao: 'arquitetura', lista: d.adr,
      titulo: function (x) { return x.decisao; }, texto: function (x) { return x.situacao; } });
    registrar({ tipo: 'EA', rotulo: 'Entregável (arquitetura)', doc: '03', secao: 'arquitetura', lista: d.ea,
      titulo: function (x) { return x.entregavel; } });

    // doc 04
    registrar({ tipo: 'RI', rotulo: 'Regra de integridade', doc: '04', secao: 'dados', lista: d.ri,
      titulo: function (x) { return x.regra; } });
    registrar({ tipo: 'VW', rotulo: 'View', doc: '04', secao: 'dados', lista: d.views,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.finalidade; } });
    registrar({ tipo: 'FN', rotulo: 'Função transacional', doc: '04', secao: 'dados', lista: d.funcoesSql,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.responsabilidade; } });
    registrar({ tipo: 'ED', rotulo: 'Entregável (dados)', doc: '04', secao: 'dados', lista: d.entregaveisDados,
      titulo: function (x) { return x.entregavel; } });
    registrar({ tipo: 'CHK', rotulo: 'Checklist (dados)', doc: '04', secao: 'pendencias', lista: d.checklistDados,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'CHK', rotulo: 'Checklist (regras)', doc: '05', secao: 'pendencias', lista: d.checklistRegras,
      titulo: function (x) { return x.texto; } });

    // doc 06
    registrar({ tipo: 'IV', rotulo: 'Intenção do Vini', doc: '06', secao: 'vini', lista: d.intencoesVini,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.exemplo; } });
    registrar({ tipo: 'TV', rotulo: 'Ferramenta do Vini', doc: '06', secao: 'vini', lista: d.ferramentasVini,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.nivel; } });
    registrar({ tipo: 'CV', rotulo: 'Componente do cérebro', doc: '06', secao: 'vini', lista: d.componentesVini,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.funcao; } });
    registrar({ tipo: 'MV', rotulo: 'Modo do Vini', doc: '06', secao: 'vini', lista: d.modosVini,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.descricao; } });
    registrar({ tipo: 'AV', rotulo: 'Alerta proativo', doc: '06', secao: 'vini', lista: d.automacoesVini,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.gatilho; } });
    registrar({ tipo: 'GV', rotulo: 'Governança da IA', doc: '06', secao: 'vini', lista: d.governancaVini,
      titulo: function (x) { return x.nome; } });
    registrar({ tipo: 'KPI-IA', rotulo: 'Indicador da IA', doc: '06', secao: 'vini', lista: d.kpisVini,
      titulo: function (x) { return x.nome; } });
    registrar({ tipo: 'GAP-IA', rotulo: 'Ponto de atenção da IA', doc: '06', secao: 'vini', lista: d.gapsVini,
      titulo: function (x) { return x.ponto; }, texto: function (x) { return x.acao; } });
    registrar({ tipo: 'CVT', rotulo: 'Teste do Vini', doc: '06', secao: 'vini', lista: d.testesVini,
      titulo: function (x) { return x.cenario; }, texto: function (x) { return x.esperado; } });
    registrar({ tipo: 'PI', rotulo: 'Parâmetro do Vini', doc: '06', secao: 'pendencias', lista: d.parametrosVini,
      titulo: function (x) { return x.parametro; }, texto: function (x) { return x.situacao; } });
    registrar({ tipo: 'FC', rotulo: 'Fonte de conhecimento', doc: '06', secao: 'vini', lista: d.fontesVini,
      titulo: function (x) { return x.fonte; } });
    registrar({ tipo: 'EV', rotulo: 'Entregável (Vini)', doc: '06', secao: 'vini', lista: d.entregaveisVini,
      titulo: function (x) { return x.entregavel; } });
    registrar({ tipo: 'API', rotulo: 'API do Vini', doc: '06', secao: 'vini', lista: d.apisVini,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'CHK', rotulo: 'Checklist (Vini)', doc: '06', secao: 'pendencias', lista: d.checklistVini,
      titulo: function (x) { return x.texto; } });

    // doc 07 / 07.1
    registrar({ tipo: 'HU', rotulo: 'História de usuário', doc: '07', secao: 'mvp', lista: d.historias,
      titulo: function (x) { return x.historia; }, texto: function (x) { return x.aceitacao; } });
    registrar({ tipo: 'RMVP', rotulo: 'Regra comercial do MVP', doc: '07', secao: 'mvp', lista: d.regrasMvp,
      titulo: function (x) { return x.regra; } });
    registrar({ tipo: 'CHK', rotulo: 'Checklist (MVP)', doc: '07', secao: 'pendencias', lista: d.checklistMvp,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'TL', rotulo: 'Tela', doc: '071', secao: 'mvp', lista: d.telas,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.entrega; } });
    registrar({ tipo: 'API', rotulo: 'API (contrato V1)', doc: '071', secao: 'mvp', lista: d.apis071.map(function (a) {
      return Object.assign({}, a, { texto: a.metodo + ' ' + a.endpoint }); }),
      titulo: function (x) { return x.texto; }, texto: function (x) { return x.entrega; } });
    registrar({ tipo: 'TV', rotulo: 'Ferramenta do Vini (V1)', doc: '071', secao: 'mvp', lista: d.ferramentas071,
      titulo: function (x) { return x.nome; }, texto: function (x) { return x.entrega; } });
    registrar({ tipo: 'PC', rotulo: 'Parâmetro comercial', doc: '071', secao: 'contratacao', lista: d.parametrosComerciais,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'RNFC', rotulo: 'Requisito não funcional (contrato)', doc: '071', secao: 'contratacao', lista: d.rnfc,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'RNC', rotulo: 'Regra complementar (contrato)', doc: '071', secao: 'contratacao', lista: d.rnc,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'TH', rotulo: 'Teste de homologação', doc: '071', secao: 'contratacao', lista: d.testesHom,
      titulo: function (x) { return x.cenario; }, texto: function (x) { return x.esperado; } });
    registrar({ tipo: 'ET', rotulo: 'Entregável contratual', doc: '071', secao: 'contratacao', lista: d.entregaveisContratacao,
      titulo: function (x) { return x.entregavel; } });
    registrar({ tipo: 'ED', rotulo: 'Extensão de dados (V1)', doc: '071', secao: 'dados', lista: d.extensoesDados,
      titulo: function (x) { return x.texto; } });
    registrar({ tipo: 'CHK', rotulo: 'Checklist (contratação)', doc: '071', secao: 'pendencias', lista: d.checklistContratacao,
      titulo: function (x) { return x.texto; } });

    // relações RF <-> RN <-> CT (calculadas uma vez)
    V.rel = { rnPorRf: {}, ctPorRn: {}, rfPorRn: {} };
    d.rn.forEach(function (r) {
      var rfs = V.expandir(r.rf);
      V.rel.rfPorRn[r.id] = rfs;
      rfs.forEach(function (n) { (V.rel.rnPorRf[n] = V.rel.rnPorRf[n] || []).push(r.id); });
    });
    d.ct.forEach(function (c) {
      V.expandir(c.rn).forEach(function (n) {
        var id = 'RN-' + V.pad(n);
        (V.rel.ctPorRn[id] = V.rel.ctPorRn[id] || []).push(c.id);
      });
    });
  };

  V.curto = curto;
})();
