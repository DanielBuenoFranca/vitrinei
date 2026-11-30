/* UI/DETALHE — painel lateral com o detalhe de qualquer item com ID.
   Abre por V.abrir("RN-115"), por clique em [data-ref] ou por #RN-115 na URL. */
(function () {
  'use strict';
  var V = (window.VITRINEI = window.VITRINEI || {});
  var h = V.h;

  var NIVEIS = {
    N0: 'Conversar', N1: 'Consultar', N2: 'Recomendar', N3: 'Preparar',
    N4: 'Executar após confirmação', N5: 'Automatizar rotinas autorizadas'
  };
  var ENTREGAS = { V1A: 'Fundação comercial', V1B: 'Operação transacional', V1C: 'Clube do consumidor' };

  /* ── blocos reutilizáveis ──────────────────────────────────── */
  function refs(chaves, limite) {
    if (!chaves || !chaves.length) return h('span', { class: 'muted' }, 'nenhum');
    var mostrar = limite ? chaves.slice(0, limite) : chaves;
    var saida = h('div', { class: 'chips' }, mostrar.map(function (c) { return V.ref(c); }));
    if (limite && chaves.length > limite) saida.appendChild(h('span', { class: 'muted' }, '+ ' + (chaves.length - limite)));
    return saida;
  }

  function kv(pares) {
    var dl = h('dl', { class: 'kv' });
    pares.forEach(function (p) {
      if (p[1] == null || p[1] === '') return;
      dl.appendChild(h('dt', null, p[0]));
      dl.appendChild(h('dd', null, p[1]));
    });
    return dl;
  }

  function moduloRef(id) {
    if (!id) return null;
    var partes = id.match(/M\d\d/g);
    if (!partes) return id === 'GERAL' ? 'Geral (transversal)' : id;
    return h('span', { class: 'chips' }, partes.map(function (m) { return V.ref(m, m + ' — ' + (V.indice[m] ? V.indice[m].titulo : '')); }));
  }

  function tabelaCampos(campos) {
    var comTipo = campos.some(function (c) { return c.t; });
    return h('div', { class: 'tabela-wrap sem-altura' }, h('table', { class: 'tab' },
      h('thead', null, h('tr', null, h('th', null, 'Campo'), comTipo ? h('th', null, 'Tipo / restrição') : null)),
      h('tbody', null, campos.map(function (c) {
        return h('tr', null, h('td', { class: 'mono' }, c.n), comTipo ? h('td', { class: 'mono' }, c.t) : null);
      }))));
  }

  function barraStatus(lista) {
    var cont = {};
    lista.forEach(function (r) { cont[r.status] = (cont[r.status] || 0) + 1; });
    var ordem = ['implementado', 'evidencia', 'parcial', 'demo', 'validar', 'nao'];
    var barra = h('div', { class: 'bar', role: 'img',
      'aria-label': ordem.filter(function (k) { return cont[k]; }).map(function (k) { return cont[k] + ' ' + V.STATUS[k].rotulo; }).join(', ') });
    var legenda = h('div', { class: 'legenda' });
    ordem.forEach(function (k) {
      if (!cont[k]) return;
      barra.appendChild(h('span', { 'data-tone': V.STATUS[k].tom, style: 'width:' + (cont[k] / lista.length * 100) + '%' }));
      legenda.appendChild(h('span', { 'data-tone': V.STATUS[k].tom }, h('i'), V.STATUS[k].rotulo + ' (' + cont[k] + ')'));
    });
    return h('div', null, barra, legenda);
  }
  V.barraStatus = barraStatus;

  /* ── construtores por tipo ─────────────────────────────────── */
  var detalhes = {};

  detalhes.M = function (e) {
    var m = e.item, notas = V.rfNotas[m.id] || {};
    var rfs = V.rf.filter(function (r) { return r.mod === m.id; });
    var rns = V.rn.filter(function (r) { return r.mod === m.id; });
    var tds = V.entidadesTodas.filter(function (t) { return (t.mod || '').indexOf(m.id) >= 0; });
    var deps = m.dependencias.match(/M\d\d/g);
    var rotV = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
    var heat = h('table', { class: 'heat', 'aria-label': 'Presença do módulo por versão' },
      h('thead', null, h('tr', null, rotV.map(function (v) { return h('th', null, v); }), ['V1A', 'V1B', 'V1C'].map(function (v) { return h('th', null, v); }))),
      h('tbody', null, h('tr', null,
        m.versoes.map(function (v) { return h('td', { 'data-v': v }, v); }),
        m.entregas071.map(function (v) { return h('td', { 'data-v': v }, v === '—' ? '–' : v); }))));
    return h('div', null,
      kv([['Domínio de dados', m.dominio], ['Primeira versão (doc 07)', m.primeiraVersao],
        ['Requisitos (RF)', 'RF-' + V.pad(m.rf[0]) + ' a RF-' + V.pad(m.rf[1]) + ' (' + m.totalRf + ')'],
        ['Regras (RN)', m.totalRn],
        ['Dependências', deps ? refs(deps) : m.dependencias]]),
      h('h3', null, 'Situação dos requisitos no piloto'), barraStatus(rfs),
      h('h3', null, 'Presença por versão'), heat,
      h('p', { class: 'cite' }, 'B básico · E evolução · C consolidação · Sim prioritário. V1–V6: doc 07 §16; V1A–V1C: doc 07.1 §29.'),
      h('h3', null, 'Evidências no piloto (doc 02)'),
      kv([['Código', notas.evidencias], ['Banco', notas.banco], ['Backend', notas.backend],
        ['Homologação', notas.homologacao], ['Fluxo proposto', notas.fluxo], ['Painel conceitual', notas.painel]]),
      h('h3', null, 'Requisitos (' + rfs.length + ')'),
      h('div', { class: 'tabela-wrap sem-altura' }, h('table', { class: 'tab' },
        h('thead', null, h('tr', null, h('th', null, 'ID'), h('th', null, 'Funcionalidade'), h('th', null, 'Situação'))),
        h('tbody', null, rfs.map(function (r) {
          return h('tr', { dataset: { ref: r.id } }, h('td', null, V.ref(r.id)), h('td', null, r.nome), h('td', null, V.badgeStatus(r.status)));
        })))),
      h('h3', null, 'Regras de negócio (' + rns.length + ')'),
      refs(rns.map(function (r) { return r.id; })),
      h('h3', null, 'Entidades de dados (' + tds.length + ')'),
      refs(tds.map(function (t) { return t.id; })));
  };

  detalhes.RF = function (e) {
    var r = e.item, n = parseInt(r.id.slice(3), 10), notas = V.rfNotas[r.mod] || {};
    return h('div', null,
      h('p', { class: 'lead' }, r.nome),
      kv([['Situação no piloto', V.badgeStatus(r.status)], ['Módulo', moduloRef(r.mod)]]),
      h('h3', null, 'Regras que citam este requisito'), refs(V.rel.rnPorRf[n]),
      h('h3', null, 'Evidências do módulo (doc 02)'),
      kv([['Código', notas.evidencias], ['Banco', notas.banco], ['Backend', notas.backend], ['Homologação', notas.homologacao]]));
  };

  detalhes.RN = function (e) {
    var r = e.item, rfs = V.rel.rfPorRn[r.id] || [];
    return h('div', null,
      h('p', { class: 'lead' }, r.texto),
      kv([['Módulo', moduloRef(r.mod)], ['RF vinculados', rfs.length ? null : r.rf]]),
      rfs.length ? h('div', null, h('h3', null, 'Requisitos vinculados'), refs(rfs.map(function (n) { return 'RF-' + V.pad(n); }), 40)) : null,
      h('h3', null, 'Cenários de teste que cobrem esta regra'), refs(V.rel.ctPorRn[r.id]));
  };

  detalhes.TD = function (e) {
    var t = e.item, ent = V.tdEntrega[t.id];
    return h('div', null,
      kv([['Nome proposto', h('code', null, t.nome)],
        ['Nome no piloto', t.nomePiloto && t.nomePiloto !== t.nome ? h('code', null, t.nomePiloto) : (t.nomePiloto ? 'igual' : '')],
        ['Origem', t.origem === 'piloto' ? V.badge('Herdada do piloto', 'info') : V.badge('Nova proposta', 'demo')],
        ['Finalidade (piloto)', t.finalidade], ['Domínio', t.dominio], ['Módulo(s)', moduloRef(t.mod)],
        ['Entrega no doc 07.1', ent ? ent + ' — ' + ENTREGAS[ent] : '']]),
      h('h3', null, 'Campos'), tabelaCampos(t.campos),
      t.campos.every(function (c) { return !c.t; }) ? h('p', { class: 'cite' }, 'O documento lista só os campos principais, sem tipos.') : null);
  };

  detalhes.EF = function (e) {
    var f = e.item;
    var mods = V.modulos.filter(function (m) { return ((V.rfNotas[m.id] || {}).backend || '').indexOf(f.nome) >= 0; }).map(function (m) { return m.id; });
    return h('div', null,
      kv([['Função', h('code', null, f.nome)], ['Área aparente (doc 01 §9)', f.area], ['Citada como backend nos módulos', mods.length ? refs(mods) : 'nenhum (doc 02 §4)']]),
      f.nome === 'process-sale' ? V.callout('warn', 'Auditoria prioritária. ', h('p', null, 'Afeta transações e integridade financeira (doc 01 §9). Ver RF-099 e RN-115.')) : null,
      h('p', { class: 'cite' }, 'Existe no código do piloto; o doc 01 não confirma que esteja implantada nem testada.'));
  };

  detalhes.TB = function (e) {
    var t = e.item;
    var tds = V.entidadesTodas.filter(function (x) { return x.nomePiloto === t.nome || x.nome === t.nome; }).map(function (x) { return x.id; });
    var mods = V.modulos.filter(function (m) { return ((V.rfNotas[m.id] || {}).banco || '').split(/[,\s]+/).indexOf(t.nome) >= 0; }).map(function (m) { return m.id; });
    return h('div', null,
      kv([['Tabela', h('code', null, t.nome)], ['Entidade proposta (doc 04)', tds.length ? refs(tds) : 'sem correspondente direto'], ['Citada como banco nos módulos', mods.length ? refs(mods) : 'nenhum (doc 02 §4)']]),
      h('p', { class: 'cite' }, 'Tabela identificada nas 72 migrations do piloto (doc 01 §8). O schema efetivo exige consolidar as migrations.'));
  };

  detalhes.CT = function (e) {
    var c = e.item;
    return h('div', null, kv([['Cenário', c.cenario], ['Resultado esperado', c.resultado],
      ['Regras cobertas', refs(V.expandir(c.rn).map(function (n) { return 'RN-' + V.pad(n); }))]]));
  };

  detalhes.TV = function (e) {
    var t = e.item;
    return h('div', null, kv([['Ferramenta', h('code', null, t.nome)],
      ['Nível de autonomia', t.nivel ? t.nivel + ' — ' + (NIVEIS[t.nivel] || '') : ''],
      ['Entrega', t.entrega ? t.entrega + ' — ' + (ENTREGAS[t.entrega] || '') : '']]),
      e.cat.doc === '06' ? h('p', { class: 'cite' }, 'Catálogo proposto (doc 06): não são APIs implementadas. O doc 07.1 reusa os IDs TV-001 a TV-020 para outra lista (ver divergências).') : null);
  };

  function backlog(e) {
    var b = e.item;
    return h('div', null, kv([
      ['Funcionalidade', b.nome], ['Nome no doc 07', b.nomeLongo && b.nomeLongo !== b.nome ? b.nomeLongo : ''],
      ['Entrega', b.entrega + (ENTREGAS[b.entrega] ? ' — ' + ENTREGAS[b.entrega] : '')],
      ['Épico', b.epico ? b.epico + ' — ' + (V.epicos[b.epico] || '') : ''],
      ['Prioridade', b.roadmap ? '' : V.badgePrio(b.condicional ? '' : b.prioridade)],
      ['Critério de aceite', b.aceitacao]]));
  }
  ['MVP', 'V1B', 'V1C', 'V2', 'V3', 'V4', 'V5', 'V6'].forEach(function (t) { detalhes[t] = backlog; });

  function generico(e) {
    var pares = [];
    Object.keys(e.item).forEach(function (k) {
      if (k === 'id') return;
      var v = e.item[k];
      if (v == null || typeof v === 'object') return;
      pares.push([k.charAt(0).toUpperCase() + k.slice(1), String(v)]);
    });
    return h('div', null, h('p', { class: 'lead' }, e.titulo), kv(pares.slice(1)));
  }

  /* ── painel ─────────────────────────────────────────────────── */
  var dlg, corpo, tituloEl, tipoEl, subEl, voltarBtn, pilha = [];

  function montar() {
    if (dlg) return;
    tipoEl = h('div', { class: 'tipo' });
    tituloEl = h('h2', { id: 'detalhe-titulo' });
    subEl = h('p', { class: 'muted', style: 'margin:.25rem 0 0' });
    voltarBtn = h('button', { type: 'button', class: 'btn', hidden: true, onclick: voltar }, '← Voltar');
    corpo = h('div', { class: 'drawer-corpo' });
    dlg = h('dialog', { class: 'drawer', id: 'detalhe', 'aria-labelledby': 'detalhe-titulo' },
      h('div', { class: 'drawer-cab' },
        h('div', { style: 'flex:1;min-width:0' }, tipoEl, tituloEl, subEl),
        voltarBtn,
        h('button', { type: 'button', class: 'btn', onclick: copiar, 'aria-label': 'Copiar ID' }, 'Copiar ID'),
        h('button', { type: 'button', class: 'btn', onclick: fechar, 'aria-label': 'Fechar painel' }, '✕')),
      corpo);
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) fechar(); });
    dlg.addEventListener('close', function () {
      pilha = [];
      if (V.resolver(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    });
    document.body.appendChild(dlg);
  }

  function pintar(e) {
    var def = e.cat;
    tipoEl.textContent = def.rotulo + ' · ' + V.DOCS[def.doc];
    tituloEl.textContent = e.id;
    subEl.textContent = def.tipo === 'RN' || def.tipo === 'RV' ? '' : V.curto(e.titulo, 140);
    V.limpar(corpo).appendChild((detalhes[def.tipo] || generico)(e));
    corpo.scrollTop = 0;
    voltarBtn.hidden = pilha.length < 2;
    history.replaceState(null, '', '#' + e.chave);
  }

  function copiar() {
    var atual = pilha[pilha.length - 1];
    if (!atual) return;
    var texto = atual.id;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(function () { V.toast('ID ' + texto + ' copiado'); }, function () { V.toast(texto); });
    } else { V.toast(texto); }
  }

  function voltar() {
    pilha.pop();
    var e = pilha[pilha.length - 1];
    if (e) pintar(e);
  }

  function fechar() { if (dlg && dlg.open) dlg.close(); }

  V.abrir = function (chave) {
    var e = V.resolver(chave);
    if (!e) { V.toast('Item não encontrado: ' + chave); return false; }
    montar();
    if (!pilha.length || pilha[pilha.length - 1] !== e) pilha.push(e);
    if (!dlg.open) {
      if (V.fecharBusca) V.fecharBusca();
      dlg.showModal();
    }
    pintar(e);
    return true;
  };
  V.fecharDetalhe = fechar;

  // clique em qualquer [data-ref]
  document.addEventListener('click', function (ev) {
    var alvo = ev.target.closest && ev.target.closest('[data-ref]');
    if (!alvo) return;
    ev.preventDefault();
    V.abrir(alvo.dataset.ref);
  });
  // teclado: linhas de tabela e cartões (que não são <button>) abrem com Enter ou Espaço
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var alvo = ev.target;
    if (!alvo.dataset || !alvo.dataset.ref || alvo.tagName === 'BUTTON') return;
    ev.preventDefault();
    V.abrir(alvo.dataset.ref);
  });
})();
