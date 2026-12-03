// @resumo: Script do desenho do app mobile: monta a moldura do celular, a barra de abas e a bancada (voltar ao mapa, tema, modo de inicio Escritorio/Classico, modo visitante com precos ocultos e painel do Vini), e troca <i data-i="nome"> por icones SVG inline.
;(function () {
  var CHAVE = 'vit-app-tema'
  var tema = localStorage.getItem(CHAVE) || 'espacial'
  document.documentElement.setAttribute('data-theme', tema)

  // preferencias do desenho (ficam no aparelho): estilo de inicio e modo visitante
  var PREFS = { 'vit-app-tema': 'espacial', 'vit-app-inicio': 'escritorio' }
  var INICIO = localStorage.getItem('vit-app-inicio') || 'escritorio'
  var VISITANTE = localStorage.getItem('vit-app-visitante') === '1'
  function paginaInicio() { return INICIO === 'classico' ? '05b-inicio-classico.html' : '05-vini.html' }

  var P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    heart: '<path d="M20.8 5.6a5.5 5.5 0 00-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 00-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 000-7.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/><path d="M5 12v8h14v-8"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 00-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    star: '<path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    wifioff: '<path d="M2 2l20 20M8.5 16.4a5 5 0 017 0M5 12.6a10 10 0 015-2.6M2 8.8a15 15 0 017-3.5M12 20.5v.01"/>',
    chat: '<path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-5.4A8 8 0 1121 12z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
    logout: '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
    phone: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    chevron: '<path d="M9 18l6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    tool: '<path d="M14.7 6.3a4 4 0 005 5L21 13l-8 8-3-3 8-8zM3 21l5-5"/>',
    bag: '<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 016 0"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/><path d="M19 20a4 4 0 01-4 2h-2"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
  }
  window.ICONES = P

  function icone(nome, cls) {
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[nome] || '') + '</svg>'
  }
  function trocarIcones(raiz) {
    ;[].forEach.call(raiz.querySelectorAll('i[data-i]'), function (el) {
      var t = document.createElement('span')
      t.style.display = 'inline-flex'
      t.innerHTML = icone(el.getAttribute('data-i'), el.getAttribute('data-c'))
      el.replaceWith(t.firstChild)
    })
  }

  // telas de entrada: o modo visitante nao se aplica a elas
  var ENTRADA = ['TL-001', 'TL-002', 'TL-003', 'TL-004']
  var ACOES_RESTRITAS = '.coracao,[aria-label="Favoritar"],[aria-label="Remover dos favoritos"],.barra-acao a[href$="13-carrinho.html"],a[href$="14-solicitacao.html"],a[href$="14b-confirmacao.html"]'

  function abrirPainelVisitante(cel) {
    if (cel.querySelector('.folha')) return
    var v = document.createElement('div')
    v.className = 'veu'
    var f = document.createElement('div')
    f.className = 'folha'
    f.setAttribute('role', 'dialog')
    f.setAttribute('aria-modal', 'true')
    f.setAttribute('aria-label', 'Crie sua conta para continuar')
    f.innerHTML =
      '<div class="linha gap3"><div class="avatar vini anel"><img src="../assets/vini.png" alt=""></div>' +
      '<div><div class="t-sub">Quase lá!</div><div class="t-leg suave">Sou o Vini. Com a sua conta eu faço isso por você.</div></div></div>' +
      '<ul class="pilha gap2 mt3" style="list-style:none">' +
      '<li class="linha gap2"><i data-i="check" data-c="p"></i><span>Ver preços e condições de cada fornecedor</span></li>' +
      '<li class="linha gap2"><i data-i="check" data-c="p"></i><span>Pedir direto ao fornecedor, conversando pelo app</span></li>' +
      '<li class="linha gap2"><i data-i="check" data-c="p"></i><span>Guardar favoritos e acompanhar seus pedidos</span></li></ul>' +
      '<div class="pilha gap2 mt4">' +
      '<a class="btn btn-prim" href="02-cadastro.html" data-sai-visitante>Criar conta para continuar</a>' +
      '<a class="btn btn-sec" href="03-login.html" data-sai-visitante>Já tenho conta</a>' +
      '<button class="btn btn-fantasma" type="button" data-fecha>Continuar explorando</button></div>'
    cel.appendChild(v)
    cel.appendChild(f)
    trocarIcones(f)
    var fechar = function () { v.remove(); f.remove() }
    v.addEventListener('click', fechar)
    f.querySelector('[data-fecha]').addEventListener('click', fechar)
    ;[].forEach.call(f.querySelectorAll('[data-sai-visitante]'), function (a) {
      a.addEventListener('click', function () { localStorage.removeItem('vit-app-visitante') })
    })
  }

  // inicio escolhido, trechos por perfil, chips de preferencia e visitante
  function aplicarModos(b, cel) {
    ;[].forEach.call(cel.querySelectorAll('a[href$="05-vini.html"]'), function (a) {
      if (!a.hasAttribute('data-fixo')) a.setAttribute('href', a.getAttribute('href').replace('05-vini.html', paginaInicio()))
    })
    ;[].forEach.call(cel.querySelectorAll('[data-so-visitante]'), function (el) { el.hidden = !VISITANTE })
    ;[].forEach.call(cel.querySelectorAll('[data-so-membro]'), function (el) { el.hidden = VISITANTE })
    ;[].forEach.call(cel.querySelectorAll('[data-pref]'), function (el) {
      var chave = el.getAttribute('data-pref')
      var atual = localStorage.getItem(chave) || PREFS[chave]
      var on = atual === el.getAttribute('data-val')
      el.classList.toggle('on', on)
      el.setAttribute('aria-pressed', on ? 'true' : 'false')
      el.addEventListener('click', function () {
        localStorage.setItem(chave, el.getAttribute('data-val'))
        location.reload()
      })
    })

    if (!VISITANTE || ENTRADA.indexOf(b.getAttribute('data-id')) !== -1) return
    var w = document.createTreeWalker(cel, NodeFilter.SHOW_TEXT)
    var nos = []
    var n
    while ((n = w.nextNode())) { if (/R\$\s?[\d.,]+/.test(n.nodeValue)) nos.push(n) }
    nos.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/R\$\s?[\d.,]+/g, 'R$ ••,••') })
    var tela = cel.querySelector('.tela')
    if (tela && !cel.querySelector('.aviso-visitante')) {
      var av = document.createElement('button')
      av.type = 'button'
      av.className = 'aviso-topo aviso-visitante'
      av.style.cssText = 'width:100%;text-align:left;flex:none'
      av.innerHTML = '<i data-i="lock" data-c="p"></i><span style="flex:1">Você está como visitante: preços ocultos.</span><b class="prim">Liberar</b>'
      av.addEventListener('click', function () { abrirPainelVisitante(cel) })
      tela.parentNode.insertBefore(av, tela)
    }
    cel.addEventListener('click', function (e) {
      var alvo = e.target.closest ? e.target.closest(ACOES_RESTRITAS) : null
      if (alvo && !alvo.hasAttribute('data-sai-visitante')) {
        e.preventDefault()
        e.stopPropagation()
        abrirPainelVisitante(cel)
      }
    }, true)
  }

  document.addEventListener('DOMContentLoaded', function () {
    var b = document.body
    if (b.hasAttribute('data-doc')) {
      // pagina de documentacao (mapa, componentes): sem moldura de celular, so icones e troca de tema
      trocarIcones(b)
      var t = document.getElementById('troca-tema')
      if (t) {
        var r = function () { t.innerHTML = tema === 'espacial' ? 'Tema claro' : 'Tema escuro' }
        r()
        t.addEventListener('click', function () {
          tema = tema === 'espacial' ? 'comercial' : 'espacial'
          localStorage.setItem(CHAVE, tema)
          document.documentElement.setAttribute('data-theme', tema)
          r()
        })
      }
      return
    }
    var filhos = [].slice.call(b.childNodes).filter(function (n) {
      return !(n.nodeName === 'SCRIPT')
    })
    var banc = document.createElement('div')
    banc.className = 'bancada'
    banc.innerHTML =
      '<a href="' + (b.getAttribute('data-raiz') || 'index.html') + '">← Mapa</a>' +
      '<span class="id">' + (b.getAttribute('data-id') || '') + '</span>' +
      '<span>' + (b.getAttribute('data-nome') || document.title) + '</span>' +
      '<button type="button" id="troca-tema"></button>' +
      '<button type="button" id="troca-visitante"></button>'
    var cel = document.createElement('div')
    cel.className = 'celular'
    var st = document.createElement('div')
    st.className = 'status'
    st.innerHTML = '<span>9:41</span><span>4G ▮▮▮</span>'
    cel.appendChild(st)
    filhos.forEach(function (n) { cel.appendChild(n) })

    var aba = b.getAttribute('data-aba')
    if (aba) {
      var itens = [['inicio', 'home', 'Início', paginaInicio()], ['buscar', 'search', 'Buscar', '07-busca.html'], ['favoritos', 'heart', 'Favoritos', '12-favoritos.html'], ['perfil', 'user', 'Perfil', '15-perfil.html']]
      var nav = document.createElement('nav')
      nav.className = 'abas'
      nav.setAttribute('aria-label', 'Navegação principal')
      nav.innerHTML = itens.map(function (i) {
        return '<a href="' + i[3] + '" class="' + (i[0] === aba ? 'on' : '') + '"' + (i[0] === aba ? ' aria-current="page"' : '') + '>' + icone(i[1]) + i[2] + '</a>'
      }).join('')
      cel.appendChild(nav)
    }
    b.appendChild(banc)
    b.appendChild(cel)
    aplicarModos(b, cel)
    trocarIcones(b)

    var bv = document.getElementById('troca-visitante')
    bv.textContent = VISITANTE ? 'Visitante: sim' : 'Visitante: não'
    bv.setAttribute('aria-pressed', VISITANTE ? 'true' : 'false')
    bv.addEventListener('click', function () {
      if (VISITANTE) localStorage.removeItem('vit-app-visitante')
      else localStorage.setItem('vit-app-visitante', '1')
      location.reload()
    })

    var btn = document.getElementById('troca-tema')
    function rotulo() { btn.innerHTML = (tema === 'espacial' ? icone('sun', 'p') + ' Tema claro' : icone('moon', 'p') + ' Tema escuro') }
    rotulo()
    btn.addEventListener('click', function () {
      tema = tema === 'espacial' ? 'comercial' : 'espacial'
      localStorage.setItem(CHAVE, tema)
      document.documentElement.setAttribute('data-theme', tema)
      rotulo()
    })
  })
})()
