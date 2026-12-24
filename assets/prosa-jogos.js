/* Prosa em todos os jogos (Felipe, 2026-12-24): o balaozinho da Prosa
   mora no canto de cada jogo — Duelo, Autochess, Age Agora, Virada, modo
   de carro e Mira — com o mesmo comportamento do portal. Clique curto
   abre e fecha; segurar e arrastar tira do canto e poe onde ele quiser,
   e o painel acompanha. O jogo nao pausa: da para arrastar para o lado e
   continuar jogando vendo o chat. Voz e interface de ensaio com contas
   ficticias, sem dado real e sem servidor de producao. */
(function () {
  'use strict';
  if (window.AAGORA_PROSA_JOGOS) return;

  var script = document.currentScript;
  var CONTEXTOS = {
    '/duelo/': 'Duelo', '/autochess/': 'Autochess',
    '/age-agora/': 'Age Agora', '/virada/': 'Virada',
    '/universo/': 'Universo', '/jogos-web/': 'Duelo'
  };
  var contexto = (script && script.dataset && script.dataset.prosaContexto) ||
    CONTEXTOS[location.pathname] || 'Àagora';

  var AMIGOS = [
    { nome: 'Marina da Praça', status: 'Disponível', cor: '#57d38c' },
    { nome: 'Rafael do Porto', status: 'Disponível', cor: '#57d38c' },
    { nome: 'Luiza do Campus', status: 'Ocupado', cor: '#e8c15a' }
  ];
  var conversas = {
    'Marina da Praça': [['Marina da Praça', 'Boa partida! Estou vendo da praça.']],
    'Rafael do Porto': [['Rafael do Porto', 'Quando terminar, me chama para a próxima.']],
    'Luiza do Campus': [['Luiza do Campus', 'Estou no campus, já chego aí.']]
  };
  var amigoAtual = AMIGOS[0].nome;
  var voz = { ativa: false, mudo: false, segundos: 0, relogio: null };

  function clamp(v, min, max) { return Math.min(Math.max(v, min), Math.max(min, max)); }
  function limitar(x, y, w, h) {
    return { x: clamp(x, 8, innerWidth - w - 8), y: clamp(y, 8, innerHeight - h - 8) };
  }
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  var estilo = el('style');
  estilo.textContent = [
    '#prosa-jogo-balao{position:fixed;left:16px;bottom:16px;z-index:80;width:52px;height:52px;',
    'border-radius:50%;border:2px solid #e8c15a;background:radial-gradient(circle at 35% 30%,#2b5f8a,#101e3d);',
    'color:#fff;font-size:22px;cursor:grab;box-shadow:0 10px 28px rgba(0,0,0,.5);padding:0;touch-action:none}',
    '#prosa-jogo-balao:active{cursor:grabbing}',
    '#prosa-jogo-painel{position:fixed;left:16px;bottom:80px;z-index:81;width:min(330px,calc(100vw - 32px));',
    'background:rgba(10,20,40,.97);border:1px solid #c9a227;border-radius:18px;padding:12px;',
    'box-shadow:0 18px 44px rgba(0,0,0,.55);color:#eef1f8;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;',
    'box-sizing:border-box;display:none}',
    '#prosa-jogo-painel.aberto{display:block}',
    '#prosa-jogo-painel header{display:flex;align-items:center;gap:8px;cursor:grab;touch-action:none;margin-bottom:6px}',
    '#prosa-jogo-painel header:active{cursor:grabbing}',
    '#prosa-jogo-titulo{font-weight:700;color:#f2cf7e;flex:1}',
    '.prosa-jogo-btn{background:#12284c;color:#eef1f8;border:1px solid #27497c;border-radius:999px;',
    'padding:4px 10px;cursor:pointer;font:inherit;font-size:12px}',
    '.prosa-jogo-btn:hover{border-color:#e8c15a}',
    '.prosa-jogo-btn.ativo{background:#e8c15a;color:#1a1200;font-weight:700}',
    '#prosa-jogo-aviso{color:#9db1d4;font-size:11px;margin:0 0 8px}',
    '#prosa-jogo-amigos{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}',
    '.prosa-jogo-amigo{display:flex;align-items:center;gap:6px}',
    '.prosa-jogo-presenca{width:8px;height:8px;border-radius:50%;display:inline-block}',
    '#prosa-jogo-msgs{height:170px;overflow:auto;background:#081426;border:1px solid #1d3a68;',
    'border-radius:12px;padding:10px;margin-bottom:8px}',
    '.prosa-jogo-msg{margin:0 0 8px}.prosa-jogo-msg b{color:#f2cf7e;display:block;font-size:12px}',
    '#prosa-jogo-voz{display:none;align-items:center;gap:8px;background:#0d2a1a;border:1px solid #57d38c;',
    'border-radius:12px;padding:8px 10px;margin-bottom:8px;font-size:12px}',
    '#prosa-jogo-voz.ativa{display:flex}',
    '#prosa-jogo-linha{display:flex;gap:6px}',
    '#prosa-jogo-campo{flex:1;background:#081426;color:#eef1f8;border:1px solid #27497c;',
    'border-radius:999px;padding:8px 12px;font:inherit;min-width:0}'
  ].join('');
  document.head.appendChild(estilo);

  var balao = el('button', '', '💬');
  balao.id = 'prosa-jogo-balao';
  balao.type = 'button';
  balao.title = 'Prosa — clique abre; segure e arraste para mover';
  balao.setAttribute('aria-label', 'Abrir a Prosa sem sair do jogo. Segure e arraste para mover o balão.');

  var painel = el('section');
  painel.id = 'prosa-jogo-painel';
  painel.setAttribute('aria-label', 'Prosa dentro do jogo');

  var cab = el('header');
  var titulo = el('span', '', 'Prosa · ' + contexto);
  titulo.id = 'prosa-jogo-titulo';
  var btnVoz = el('button', 'prosa-jogo-btn', 'Voz');
  btnVoz.type = 'button';
  btnVoz.title = 'Conversar por voz dentro do jogo (ensaio, contas fictícias)';
  var btnFechar = el('button', 'prosa-jogo-btn', '×');
  btnFechar.type = 'button';
  btnFechar.title = 'Fechar a Prosa e voltar ao jogo';
  cab.appendChild(el('span', '', '⠿'));
  cab.appendChild(titulo);
  cab.appendChild(btnVoz);
  cab.appendChild(btnFechar);
  painel.appendChild(cab);

  var aviso = el('p', '', 'Contas fictícias de teste, sem dado real e sem servidor. O jogo continua atrás do painel: arraste para o lado e siga jogando.');
  aviso.id = 'prosa-jogo-aviso';
  painel.appendChild(aviso);

  var caixaAmigos = el('div');
  caixaAmigos.id = 'prosa-jogo-amigos';
  var botoesAmigos = {};
  AMIGOS.forEach(function (amigo) {
    var b = el('button', 'prosa-jogo-btn prosa-jogo-amigo');
    b.type = 'button';
    b.title = amigo.nome + ' · ' + amigo.status + ' na Prosa';
    var ponto = el('i', 'prosa-jogo-presenca');
    ponto.style.background = amigo.cor;
    b.appendChild(ponto);
    b.appendChild(el('span', '', amigo.nome.split(' ')[0]));
    b.addEventListener('click', function () { abrirConversa(amigo.nome); });
    botoesAmigos[amigo.nome] = b;
    caixaAmigos.appendChild(b);
  });
  painel.appendChild(caixaAmigos);

  var caixaVoz = el('div');
  caixaVoz.id = 'prosa-jogo-voz';
  var rotuloVoz = el('span', '', '');
  rotuloVoz.style.flex = '1';
  var btnMudo = el('button', 'prosa-jogo-btn', 'Silenciar');
  btnMudo.type = 'button';
  var btnDesligar = el('button', 'prosa-jogo-btn', 'Desligar');
  btnDesligar.type = 'button';
  caixaVoz.appendChild(rotuloVoz);
  caixaVoz.appendChild(btnMudo);
  caixaVoz.appendChild(btnDesligar);
  painel.appendChild(caixaVoz);

  var caixaMsgs = el('div');
  caixaMsgs.id = 'prosa-jogo-msgs';
  painel.appendChild(caixaMsgs);

  var linha = el('div');
  linha.id = 'prosa-jogo-linha';
  var campo = el('input');
  campo.id = 'prosa-jogo-campo';
  campo.type = 'text';
  campo.placeholder = 'Mensagem na Prosa…';
  campo.setAttribute('aria-label', 'Mensagem na Prosa');
  var btnEnviar = el('button', 'prosa-jogo-btn', 'Enviar');
  btnEnviar.type = 'button';
  linha.appendChild(campo);
  linha.appendChild(btnEnviar);
  painel.appendChild(linha);

  document.body.appendChild(balao);
  document.body.appendChild(painel);

  function desenharMensagens() {
    caixaMsgs.textContent = '';
    conversas[amigoAtual].forEach(function (m) {
      var p = el('p', 'prosa-jogo-msg');
      p.appendChild(el('b', '', m[0]));
      p.appendChild(el('span', '', m[1]));
      caixaMsgs.appendChild(p);
    });
    caixaMsgs.scrollTop = caixaMsgs.scrollHeight;
  }
  function abrirConversa(nome) {
    amigoAtual = nome;
    Object.keys(botoesAmigos).forEach(function (n) {
      botoesAmigos[n].classList.toggle('ativo', n === nome);
    });
    desenharMensagens();
  }
  function enviar() {
    var texto = campo.value.trim();
    if (!texto) return;
    campo.value = '';
    conversas[amigoAtual].push(['Você (teste)', texto]);
    desenharMensagens();
    var quem = amigoAtual;
    setTimeout(function () {
      conversas[quem].push([quem, 'Recebido aqui na Prosa. Boa jogada! (resposta fictícia de teste)']);
      if (amigoAtual === quem) desenharMensagens();
    }, 900);
  }
  btnEnviar.addEventListener('click', enviar);
  campo.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key === 'Enter') enviar();
  });
  campo.addEventListener('keyup', function (e) { e.stopPropagation(); });

  function formatarTempo(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function desenharVoz() {
    caixaVoz.classList.toggle('ativa', voz.ativa);
    btnVoz.classList.toggle('ativo', voz.ativa);
    if (voz.ativa) {
      rotuloVoz.textContent = 'Voz de ensaio com ' + amigoAtual + ' (fictícia) · ' +
        formatarTempo(voz.segundos) + (voz.mudo ? ' · silenciado' : '') + ' · sem servidor';
      btnMudo.textContent = voz.mudo ? 'Ativar som' : 'Silenciar';
    }
  }
  function alternarVoz() {
    voz.ativa = !voz.ativa;
    if (voz.ativa) {
      voz.segundos = 0; voz.mudo = false;
      voz.relogio = setInterval(function () { voz.segundos++; desenharVoz(); }, 1000);
    } else if (voz.relogio) {
      clearInterval(voz.relogio); voz.relogio = null;
    }
    desenharVoz();
  }
  btnVoz.addEventListener('click', alternarVoz);
  btnDesligar.addEventListener('click', function () { if (voz.ativa) alternarVoz(); });
  btnMudo.addEventListener('click', function () { voz.mudo = !voz.mudo; desenharVoz(); });

  /* Arrastar: mesmo comportamento do portal. Clique curto abre/fecha;
     arrastar move sem abrir, limita dentro da tela e lembra a posicao. */
  var painelSolto = false;
  var cliqueSuprimidoAte = 0;
  function aplicar(elm, x, y) {
    var r = elm.getBoundingClientRect();
    var p = limitar(x, y, r.width, r.height);
    elm.style.left = p.x + 'px';
    elm.style.top = p.y + 'px';
    elm.style.right = 'auto';
    elm.style.bottom = 'auto';
    return p;
  }
  function ancorarPainel() {
    if (!painel.classList.contains('aberto') || painelSolto) return;
    var b = balao.getBoundingClientRect();
    var r = painel.getBoundingClientRect();
    var acima = b.top - r.height - 10;
    aplicar(painel, b.left + b.width - r.width, acima >= 8 ? acima : b.bottom + 10);
  }
  function salvar() {
    try {
      var b = balao.getBoundingClientRect();
      localStorage.setItem('aagora-prosa-jogo-' + contexto, JSON.stringify({ x: b.left, y: b.top }));
    } catch (_) {}
  }
  function restaurar() {
    try {
      var salva = JSON.parse(localStorage.getItem('aagora-prosa-jogo-' + contexto) || 'null');
      if (salva && isFinite(salva.x) && isFinite(salva.y)) aplicar(balao, salva.x, salva.y);
    } catch (_) {}
  }
  function arrastar(alvo, elm, aoMover, aoSoltar) {
    alvo.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (elm === painel && e.target.closest &&
          e.target.closest('button,input,a,select,textarea')) return;
      var r = elm.getBoundingClientRect();
      var sx = e.clientX, sy = e.clientY, ox = r.left, oy = r.top, mexeu = false;
      try { alvo.setPointerCapture(e.pointerId); } catch (_) {}
      function mover(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!mexeu && Math.hypot(dx, dy) <= 3) return;
        mexeu = true;
        ev.preventDefault();
        aplicar(elm, ox + dx, oy + dy);
        if (aoMover) aoMover();
      }
      function soltar() {
        removeEventListener('pointermove', mover, true);
        removeEventListener('pointerup', soltar, true);
        removeEventListener('pointercancel', soltar, true);
        if (mexeu) {
          cliqueSuprimidoAte = Date.now() + 400;
          if (aoSoltar) aoSoltar();
        }
      }
      addEventListener('pointermove', mover, true);
      addEventListener('pointerup', soltar, true);
      addEventListener('pointercancel', soltar, true);
    });
  }
  arrastar(balao, balao, function () { painelSolto = false; ancorarPainel(); },
    function () { salvar(); ancorarPainel(); });
  arrastar(cab, painel, function () { painelSolto = true; }, null);

  function alternarPainel() {
    painel.classList.toggle('aberto');
    if (painel.classList.contains('aberto')) {
      ancorarPainel();
      campo.focus();
    }
  }
  balao.addEventListener('click', function () {
    if (Date.now() < cliqueSuprimidoAte) return;
    alternarPainel();
  });
  btnFechar.addEventListener('click', function () {
    painel.classList.remove('aberto');
  });
  addEventListener('resize', function () {
    [balao, painel].forEach(function (elm) {
      if (elm.style.left) {
        var r = elm.getBoundingClientRect();
        aplicar(elm, r.left, r.top);
      }
    });
    ancorarPainel();
  });

  /* No Universo, enquanto o mundo carrega nada aparece por cima: nem
     carro, nem Mira, nem o balao. Ele entra quando o carregamento sai. */
  function esperarCarregamento() {
    if (!document.getElementById('carregando')) return;
    balao.style.display = 'none';
    var vigia = setInterval(function () {
      if (!document.getElementById('carregando')) {
        clearInterval(vigia);
        balao.style.display = '';
        restaurar();
      }
    }, 300);
  }

  abrirConversa(amigoAtual);
  restaurar();
  esperarCarregamento();

  window.AAGORA_PROSA_JOGOS = {
    definirContexto: function (nome) {
      contexto = nome;
      titulo.textContent = 'Prosa · ' + nome;
      painelSolto = false;
      ancorarPainel();
    },
    abrir: function () {
      if (!painel.classList.contains('aberto')) alternarPainel();
    },
    fechar: function () { painel.classList.remove('aberto'); },
    _teste: {
      clamp: clamp, limitar: limitar, formatarTempo: formatarTempo,
      balao: balao, painel: painel, campo: campo, btnVoz: btnVoz,
      caixaVoz: caixaVoz, conversas: conversas,
      estado: function () {
        return {
          contexto: contexto, aberto: painel.classList.contains('aberto'),
          amigo: amigoAtual, vozAtiva: voz.ativa, vozMudo: voz.mudo
        };
      }
    }
  };
})();
