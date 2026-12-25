/* Universo Àagora — personagens como pinos no contexto que Felipe está vendo.
   Felipe (2026-12-23 21:46): ele estava adorando explorar o mundo e adorou a
   Liga das Nações, mas clicar em personagens mostrava os pinos de maneira
   ruim, flutuando fora do globo e sem respeitar o contexto. A regra agora é
   uma só: o personagem é ativado no mapa da coisa que a pessoa está vendo.
   No globo, os pinos moram sobre o planeta, agrupados na região de cada um
   e presos dentro do disco real do globo. Na Liga, moram sobre o território
   da região deles na mesa diplomática. No mapa da região, esta camada não
   desenha nada: o mapa já vem com os vinte personagens, cada um no pino de
   ilustração da carta dele, e duplicar pinos por cima só polui e intercepta
   o clique da carruzinha (Felipe, 2026-12-23 noite). Na cena e no modo de
   direção, nenhum pino flutua por cima da tela. A tela cheia "Encontrar no Universo" mora na
   Wiki: /wiki/biblioteca/ — o pino liga direto no registro.
   Barra principal (À ▶ à esquerda, Personagens à direita) fica ACIMA do menu
   de explorar: z-index 60, acima do canvas/menu da região e do detalhe. */
(function () {
  'use strict';
  /* Identidade única do portal (Felipe, 2026-12-25 10h58): fundo
     #040a18, painel #0a1428, botão #101e3d, fio dourado fino
     #c9a227 com realce #e8c15a e texto #eef1f8, tudo sólido;
     transparência é coisa dos jogos, não das barras e janelas. */
  var css = document.createElement('style');
  css.textContent = [
    '#pers-btn{position:fixed;top:14px;right:14px;z-index:60;width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;padding:0;border-radius:50%;display:none;place-items:center;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;cursor:pointer}',
    '#pers-btn svg{width:16px;height:16px;display:block;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
    '#pers-btn:hover,#pers-btn:focus-visible,#pers-btn[aria-pressed="true"]{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#pers-mapa{position:fixed;inset:0;z-index:30;display:none;pointer-events:none}',
    '#pers-mapa.aberto{display:block}',
    '#pers-mapa .pino{position:absolute;width:44px;height:44px;margin:-38px 0 0 -22px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);border:2px solid #e8c15a;background:#101e3d;padding:0;cursor:pointer;pointer-events:auto;box-shadow:0 4px 14px rgba(0,0,0,.55)}',
    '#pers-mapa .pino img{width:100%;height:100%;object-fit:cover;border-radius:50%;transform:rotate(45deg);display:block}',
    '#pers-mapa .pino:hover,#pers-mapa .pino:focus-visible{border-color:#e8c15a;z-index:5}',
    '#pers-mapa .pino .rot{position:absolute;left:50%;top:112%;transform:translateX(-50%) rotate(45deg);white-space:nowrap;background:#040a18;color:#eef1f8;font:600 11px system-ui,sans-serif;padding:2px 8px;border-radius:999px;opacity:0;pointer-events:none}',
    '#pers-mapa .pino:hover .rot,#pers-mapa .pino:focus-visible .rot{opacity:1}',
    '#pers-det{position:fixed;right:14px;top:58px;z-index:50;width:min(360px,calc(100vw - 28px));max-height:calc(100vh - 140px);overflow:auto;background:#0a1428;border:1px solid #c9a227;border-radius:16px;padding:14px;box-sizing:border-box;display:none;color:#eef1f8;font-family:system-ui,sans-serif}',
    '#pers-det.aberto{display:block}',
    '#pers-det img{width:100%;max-height:220px;object-fit:cover;border-radius:12px;display:block}',
    '#pers-det h3{color:#e8c15a;margin:10px 0 2px;font-size:20px}',
    '#pers-det p{color:rgba(238,241,248,.85);line-height:1.5;font-size:13px;margin:6px 0}',
    '#pers-det .fechar{float:right;width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;padding:0;border-radius:50%;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;cursor:pointer}',
    '#pers-det .fechar:hover,#pers-det .fechar:focus-visible{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#pers-det .links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '#pers-det .links a{border:1px solid #c9a227;background:#101e3d;border-radius:999px;padding:8px 12px;color:#eef1f8;text-decoration:none;font-size:13px}',
    '#pers-det .links a:hover{color:#e8c15a;border-color:#e8c15a}',
  ].join('\n');
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'pers-btn'; btn.type = 'button';
  /* Mesmo ícone de pessoa da rede social, na mesma circunferência de
     32 pontos e glifo de 16 da barra aprovada. O nome fica no título. */
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6z"/></svg>';
  btn.title = 'Personagens no mapa';
  btn.setAttribute('aria-label', 'Personagens no mapa');
  btn.setAttribute('aria-pressed', 'false');
  document.body.appendChild(btn);

  var mapa = document.createElement('div');
  mapa.id = 'pers-mapa';
  mapa.setAttribute('aria-label', 'Personagens transitando no mapa do Universo');
  document.body.appendChild(mapa);

  /* Sem barra de filtro (Felipe, 2026-12-23 noite): ela não mudava a
     posição de nada. Os atalhos que funcionam moram no detalhe do
     personagem. No globo e na Liga, o botão só mostra ou esconde. */

  var det = document.createElement('div');
  det.id = 'pers-det'; det.setAttribute('role', 'dialog');
  det.setAttribute('aria-label', 'Personagem no mapa');
  document.body.appendChild(det);

  var todos = [], pinos = [], aberto = false, raf = null;
  var contextoDesenhado = '';
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) { return (s || '').toString().replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Felipe (2026-12-23): o pino do personagem se relaciona ao pino da carta
     daquela região — ele mora junto ao acontecimento dele no mapa 2D aberto
     e transita devagar ao redor desse ponto. A conta espelha a distribuição
     dos pinos das cartas no Godot (mesmas zonas, mesma caixa de tela cheia). */
  function semente(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h;
  }
  function centroCarta(p) {
    var zonasDeck = [
      { x: 0.02, y: 0.04, w: 0.46, h: 0.90, cols: 3, total: 10 },
      { x: 0.50, y: 0.04, w: 0.40, h: 0.43, cols: 3, total: 5 },
      { x: 0.50, y: 0.51, w: 0.40, h: 0.43, cols: 3, total: 5 }];
    var zonasMestre = {
      'Evento': { x: 0.02, y: 0.04, w: 0.29, h: 0.44, cols: 3, total: 12 },
      'Escândalo': { x: 0.325, y: 0.04, w: 0.29, h: 0.44, cols: 3, total: 10 },
      'Reviravolta': { x: 0.63, y: 0.04, w: 0.27, h: 0.44, cols: 3, total: 12 },
      'Desenvolvimento': { x: 0.02, y: 0.52, w: 0.44, h: 0.42, cols: 4, total: 10 },
      'Ação': { x: 0.48, y: 0.52, w: 0.42, h: 0.42, cols: 3, total: 9 } };
    var n = parseInt(p.numero, 10);
    if (isNaN(n)) n = parseInt((p.id.match(/(\d+)$/) || [0, 1])[1], 10);
    var z, k;
    if (p.origem === 'deck') {
      z = zonasDeck[n <= 10 ? 0 : (n <= 15 ? 1 : 2)];
      k = n - (n <= 10 ? 1 : (n <= 15 ? 11 : 16));
    } else {
      z = zonasMestre[p.classe] || zonasMestre['Evento'];
      k = Math.max(0, n - 1);
    }
    var linhas = Math.ceil(z.total / z.cols);
    var cx = z.x + ((k % z.cols) + 0.5) * z.w / z.cols;
    var cy = z.y + (Math.floor(k / z.cols) + 0.5) * z.h / linhas;
    /* caixa do mapa aberto: 1,5%..98,5% da largura, 2%..98% da altura */
    return { x: (0.015 + cx * 0.97) * 100, y: (0.02 + cy * 0.96) * 100 };
  }
  function base(p) {
    var h = semente(p.id), c = centroCarta(p);
    /* junto ao pino da carta, sem cobrir o acontecimento */
    return { x: Math.min(96, c.x + 2.4), y: Math.min(94, c.y + 3.2),
             fase: (h % 628) / 100, raio: 0.7 + (h % 10) / 14, vel: 0.12 + (h % 10) / 60 };
  }
  /* O Godot publica a tela atual e onde cada coisa está
     (window.__aagoraUniverso): estado, região aberta, âncoras das regiões
     no globo, disco real do globo, territórios da Liga e lugares do mapa
     aberto com a chave da carta. Sem a ponte (pacote antigo em cache),
     vale o globo com âncoras padrão dentro do disco estimado — nunca a
     grade de tela cheia do mapa, que foi o erro do print de Felipe. */
  var ancoraPadrao = {
    'BR-1964': { x: 0.42, y: 0.40 }, 'Oposição': { x: 0.58, y: 0.42 },
    'Frente Nacional': { x: 0.44, y: 0.62 }, 'Frente Popular': { x: 0.60, y: 0.60 } };
  var ligaPadrao = {
    'BR-1964': { x: 0.10, y: 0.24 }, 'Oposição': { x: 0.90, y: 0.22 },
    'Frente Nacional': { x: 0.10, y: 0.84 }, 'Frente Popular': { x: 0.90, y: 0.86 } };
  function estadoUniverso() {
    var u = window.__aagoraUniverso;
    return (u && u.estado) ? u : null;
  }
  function contexto(u) {
    if (!u) return 'globo';
    if (u.estado === 'regiao' || u.estado === 'liga' || u.estado === 'globo') return u.estado;
    return 'outro'; /* cena, direção, transição: nenhum pino por cima */
  }
  var nomesRegioes = ['BR-1964', 'Oposição', 'Frente Nacional', 'Frente Popular'];
  /* Situação mestre acontece nas quatro regiões: no globo e na Liga, cada
     uma mora numa região, escolhida de forma estável pelo código. */
  function regiaoDoPino(p) {
    if (ancoraPadrao[p.regiao]) return p.regiao;
    return nomesRegioes[semente(p.id) % nomesRegioes.length];
  }
  function ancoraDe(lista, padrao, nome) {
    if (lista) {
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].nome === nome) return lista[i];
      }
    }
    var a = padrao[nome] || { x: 0.5, y: 0.5 };
    return { nome: nome, x: a.x, y: a.y, frente: true };
  }
  function chaveDoPino(p) {
    return p.origem === 'mestre' ? p.id : p.regiao + ':' + parseInt(p.numero, 10);
  }
  function desenhar() {
    var u = estadoUniverso();
    var ctx = contexto(u);
    contextoDesenhado = ctx + '|' + (u && u.regiao ? u.regiao : '');
    var visiveis = [];
    if (ctx === 'regiao' || ctx === 'outro') {
      /* Região, cena e direção: nenhuma camada duplicada por cima. Os
         vinte personagens já moram nos pinos do mapa da região. */
      visiveis = [];
    } else {
      var lista = todos.slice();
      /* Um punhado legível por vez, intercalando as regiões para cada uma
         aparecer no seu lugar, em vez de vinte pinos de uma região só. */
      var filas = {};
      nomesRegioes.forEach(function (nome) { filas[nome] = []; });
      lista.forEach(function (p) { filas[regiaoDoPino(p)].push(p); });
      for (var rodada = 0; visiveis.length < 24; rodada++) {
        var avancou = false;
        nomesRegioes.forEach(function (nome) {
          if (filas[nome][rodada] && visiveis.length < 24) {
            visiveis.push(filas[nome][rodada]); avancou = true;
          }
        });
        if (!avancou) break;
      }
    }
    mapa.innerHTML = '';
    var porRegiao = {};
    pinos = visiveis.map(function (p) {
      var onde = regiaoDoPino(p);
      var indice = porRegiao[onde] || 0;
      porRegiao[onde] = indice + 1;
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'pino';
      el.setAttribute('aria-label', p.nome + ' — ' + p.familia + ', ' + p.classe + ', em ' + p.regiao);
      el.innerHTML = '<img loading="lazy" src="' + esc(p.img) + '" alt=""><span class="rot">' +
        esc(p.nome) + ' · ' + esc(p.regiao) + '</span>';
      el.addEventListener('click', function () { abrirDetalhe(p); });
      mapa.appendChild(el);
      return { el: el, p: p, b: base(p), indice: indice, chave: chaveDoPino(p) };
    });
    posicionar(0);
  }
  function posicionar(t) {
    var u = estadoUniverso();
    var ctx = contexto(u);
    /* A camada só existe sobre o globo e na Liga. Na região, na cena e na
       direção ela some por inteiro, sem interceptar clique nenhum. */
    var mostrar = aberto && (ctx === 'globo' || ctx === 'liga');
    mapa.style.display = mostrar ? 'block' : 'none';
    if (!mostrar) det.classList.remove('aberto');
    var largura = window.innerWidth, altura = window.innerHeight;
    var lugares = {};
    if (ctx === 'regiao' && u.lugares) {
      u.lugares.forEach(function (l) { lugares[l.chave] = l; });
    }
    var naTela = 0;
    pinos.forEach(function (pin) {
      var b = pin.b, a = b.fase + (reduz ? 0 : t * 0.001 * b.vel);
      var transitoX = Math.cos(a) * 6, transitoY = Math.sin(a * 1.3) * 4;
      var x = null, y = null;
      if (ctx === 'regiao') {
        /* Junto ao pino da carta dele no mapa aberto, acompanhando zoom e
           arrasto. Fora do filtro atual ou fora da vista, não aparece. */
        var lugar = lugares[pin.chave];
        if (lugar) {
          x = lugar.x * largura + 34 + transitoX;
          y = lugar.y * altura + 30 + transitoY;
          if (x < 24 || x > largura - 24 || y < 124 || y > altura - 44) x = null;
        }
      } else if (ctx === 'liga') {
        /* Sobre o território da região dele na mesa da Liga. */
        var territorio = ancoraDe(u && u.liga, ligaPadrao, regiaoDoPino(pin.p));
        var anguloLiga = pin.indice * 2.39996 + b.fase * 0.15;
        var raioLiga = 30 + 24 * Math.floor(pin.indice / 6);
        x = territorio.x * largura + Math.cos(anguloLiga) * raioLiga + transitoX;
        y = territorio.y * altura + Math.sin(anguloLiga) * raioLiga * 0.72 + transitoY;
        x = Math.max(28, Math.min(largura - 28, x));
        y = Math.max(64, Math.min(altura - 120, y));
      } else if (ctx === 'globo') {
        /* Agrupado ao redor da âncora da região, sobre o planeta, e some
           quando a região gira para o lado de trás. */
        var ancora = ancoraDe(u && u.regioes, ancoraPadrao, regiaoDoPino(pin.p));
        if (ancora.frente) {
          var angulo = pin.indice * 2.39996 + b.fase * 0.15;
          var raio = 42 + 26 * Math.floor(pin.indice / 6);
          x = ancora.x * largura + Math.cos(angulo) * raio + transitoX;
          y = ancora.y * altura + Math.sin(angulo) * raio * 0.82 + transitoY;
          /* Nunca fora do disco do globo: o Godot publica o disco real;
             sem a ponte, vale a estimativa conservadora do planeta. */
          var disco = (u && u.disco) ? u.disco : null;
          var cx = disco ? disco.x * largura : largura / 2;
          var cy = disco ? disco.y * altura : altura / 2;
          var raioGlobo = disco
            ? Math.min(disco.raio_x * largura, disco.raio_y * altura) - 30
            : Math.min(largura, altura) * 0.30;
          raioGlobo = Math.max(60, raioGlobo);
          var dx = x - cx, dy = y - cy, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > raioGlobo && dist > 0) {
            x = cx + dx / dist * raioGlobo;
            y = cy + dy / dist * raioGlobo;
          }
        }
      }
      if (x === null) { pin.el.style.display = 'none'; return; }
      naTela++;
      pin.el.style.display = '';
      pin.el.style.left = x + 'px';
      pin.el.style.top = y + 'px';
    });
  }
  function animar(t) {
    if (!aberto) return;
    /* Mudou de contexto (globo, Liga, região, cena), redesenha a seleção
       para o mapa que a pessoa está vendo agora. */
    var u = estadoUniverso();
    var chave = contexto(u) + '|' + (u && u.regiao ? u.regiao : '');
    if (todos.length && chave !== contextoDesenhado) desenhar();
    else posicionar(t || 0);
    raf = requestAnimationFrame(animar);
  }
  function abrirDetalhe(p) {
    det.innerHTML = '<button class="fechar" aria-label="Fechar">×</button>' +
      '<img src="' + esc(p.img) + '" alt="Ilustração de ' + esc(p.nome) + '">' +
      '<h3>' + esc(p.nome) + '</h3>' +
      '<p>' + esc(p.id) + ' · ' + esc(p.familia) + ' · ' + esc(p.classe) +
      '<br>Está agora em: <b>' + esc(p.regiao) + '</b>' +
      (p.frase ? '<br>“' + esc(p.frase) + '”' : '') + '</p>' +
      (p.ambiente ? '<p><b>Onde acontece:</b> ' + esc(p.ambiente) + '</p>' : '') +
      (p.lore ? '<p>' + esc(p.lore) + '</p>' : '') +
      (p.efeito ? '<p><b>Efeito registrado:</b> ' + esc(p.efeito) + '</p>' : '') +
      '<p><b>Duelo:</b> ' + esc(p.papeis.duelo) + '<br><b>Autochess:</b> ' + esc(p.papeis.autochess) +
      '<br><b>Age Agora:</b> ' + esc(p.papeis.age) + '<br><b>Virada:</b> ' + esc(p.papeis.virada) + '</p>' +
      '<div class="links">' +
      '<a href="/wiki/biblioteca/?jogo=age&amp;carta=' + encodeURIComponent(p.id) + '">Detalhes e itens na Wiki do Age</a>' +
      '<a href="/wiki/biblioteca/?carta=' + encodeURIComponent(p.id) + '">Biblioteca da Wiki</a>' +
      '<a href="' + esc(p.carta) + '">Ler a carta</a>' +
      '<a href="/lore/#geracoes">Lore</a></div>';
    det.classList.add('aberto');
    det.querySelector('.fechar').addEventListener('click', function () {
      det.classList.remove('aberto');
    });
  }
  function alternar() {
    aberto = !aberto;
    btn.setAttribute('aria-pressed', aberto ? 'true' : 'false');
    mapa.classList.toggle('aberto', aberto);
    if (!aberto) {
      det.classList.remove('aberto');
      if (raf) cancelAnimationFrame(raf);
      return;
    }
    if (!todos.length) {
      fetch('personagens.json').then(function (r) { return r.json(); }).then(function (d) {
        todos = d.personagens;
        desenhar(); animar(0);
      }).catch(function () { btn.title = 'Personagens no mapa'; });
    } else { desenhar(); animar(0); }
  }
  btn.addEventListener('click', alternar);
  /* No globo e na Liga, o botão de personagens fica, para a pessoa
     escolher onde ir. No mapa bidimensional ele some: os pinos do mapa
     já são os personagens, presentes sem precisar mandar exibir
     (Felipe, 2026-12-23 noite). O vigia acompanha a tela atual mesmo
     com a camada fechada. */
  setInterval(function () {
    var u = estadoUniverso();
    var ctx = contexto(u);
    /* Enquanto o mundo carrega e na tela de clicar para entrar,
       nenhum ícone de exploração aparece: o jogo publica "pronto"
       só depois da abertura (Felipe, 2026-12-24). */
    btn.style.display = (document.getElementById('carregando') || !u || !u.pronto || ctx === 'regiao') ? 'none' : 'grid';
    if (ctx === 'regiao' || ctx === 'outro') {
      mapa.style.display = 'none';
      det.classList.remove('aberto');
    }
  }, 400);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') det.classList.remove('aberto');
  });

  /* GPS da Prosa (Felipe, 2026-12-23): clicar na localização de um amigo
     na Prosa abre o Universo com a seta de orientação sobre o mapa e o
     caminho para a carruzinha, que entra na direção naquela região. */
  (function gpsDaProsa() {
    var m = /#gps=([a-z0-9-]+)(?:&quem=([^&]+))?/.exec(location.hash || '');
    if (!m) return;
    var nomes = { 'br-1964': 'BR-1964', 'oposicao': 'Oposição',
      'frente-nacional': 'Frente Nacional', 'frente-popular': 'Frente Popular' };
    var quem = m[2] ? decodeURIComponent(m[2]) : 'Seu amigo';
    var faixa = document.createElement('div');
    faixa.setAttribute('role', 'status');
    faixa.style.cssText = 'position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:65;' +
      'background:#0a1428;border:1px solid #c9a227;border-radius:999px;' +
      'padding:9px 16px;color:#eef1f8;font:600 13px system-ui,sans-serif;' +
      'display:flex;gap:12px;align-items:center;max-width:94vw;box-sizing:border-box';
    var texto = document.createElement('span');
    texto.textContent = '➤ GPS: ' + quem + ' está na região ' + (nomes[m[1]] || m[1]) +
      '. Entre nessa região e clique na carruzinha para ir de carro até lá.';
    var fechar = document.createElement('button');
    fechar.type = 'button'; fechar.textContent = '×';
    fechar.setAttribute('aria-label', 'Fechar o GPS');
    fechar.style.cssText = 'width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;padding:0;border-radius:50%;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;font-size:16px;cursor:pointer;display:grid;place-items:center';
    fechar.onclick = function () { faixa.remove(); };
    faixa.appendChild(texto); faixa.appendChild(fechar);
    document.body.appendChild(faixa);
  })();
}());
