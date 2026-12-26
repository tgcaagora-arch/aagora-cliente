/* Prosa padrão única (Felipe, 2026-12-26 — tarefa consolidada):
   o modelo bonito da página principal da rede social, com contatos ao
   lado, presença/status legível, emojis e chamar atenção, é o MESMO em
   todas as páginas do portal (download, início, feed, wiki, jogos).
   Balão e janela são popup flutuante livre: clique curto abre/fecha,
   segurar e arrastar põe em qualquer posição da tela, em qualquer
   nível do tema élfico (0 a 3). Nos jogos online do portal, ESC abre
   a Prosa com convite aos contatos online — por ora bots simulados,
   rotulados como simulação. Contas fictícias, sem dado real e sem
   servidor de produção; conversa guardada neste navegador, na mesma
   chave da home, para a conversa ser uma só. */
(function () {
  'use strict';
  if (window.AAGORA_PROSA_JOGOS) return;
  if (document.getElementById('balao-mensagem')) return; /* home já tem o modelo */

  var script = document.currentScript;
  var CONTEXTOS = {
    '/duelo/': 'Disputa', '/autochess/': 'Chess',
    '/age-agora/': 'Age', '/virada/': 'Virada',
    '/universo/': 'Universo', '/jogos-web/': 'Disputa'
  };
  var contexto = (script && script.dataset && script.dataset.prosaContexto) ||
    CONTEXTOS[location.pathname] || 'Àagora';
  var ehJogo = !!CONTEXTOS[location.pathname];

  var AMIGOS = [
    { nome: 'Conta 0001', detalhe: 'moderadora da praça', status: 'Disponível' },
    { nome: 'Marina', detalhe: 'Belo Horizonte', status: 'Disponível' },
    { nome: 'Rafael', detalhe: 'São Paulo', status: 'Ocupado' },
    { nome: 'Luiza', detalhe: 'Rio de Janeiro', status: 'Ausente' }
  ];
  var atual = 'Conta 0001';
  try {
    var salvo = localStorage.getItem('aagora-prosa-amigo');
    if (salvo && AMIGOS.some(function (a) { return a.nome === salvo; })) atual = salvo;
  } catch (_) {}

  /* Tema élfico: o nível guardado veste o balão e a janela, sem nunca
     mexer na posição — a janela é fixed em todos os níveis. */
  function nivelGuardado() {
    try {
      var g = localStorage.getItem('aagora-tema-elfico-nivel');
      if (g !== null) return Math.max(0, Math.min(3, parseInt(g, 10) || 0));
    } catch (_) {}
    return 3;
  }
  function aplicarNivel(n) {
    if (!document.body) return;
    document.body.dataset.elfico = String(n);
    document.body.classList.toggle('tema-elfico', n >= 1);
    document.body.classList.toggle('elfico-2', n >= 2);
    document.body.classList.toggle('elfico-3', n >= 3);
  }
  aplicarNivel(nivelGuardado());
  addEventListener('storage', function (e) {
    if (e.key === 'aagora-tema-elfico-nivel') aplicarNivel(nivelGuardado());
  });

  function clamp(v, min, max) { return Math.min(Math.max(v, min), Math.max(min, max)); }
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icone(p) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" ' +
      'style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;' +
      'stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px">' + p + '</svg>';
  }

  var estilo = el('style');
  estilo.textContent = [
    '#prosa-jogo-balao{position:fixed!important;right:16px;bottom:16px;z-index:90;width:52px;height:52px;',
    'border-radius:50%;border:2px solid #e8c15a;background:radial-gradient(circle at 35% 30%,#2b5f8a,#101e3d);',
    'color:#fff;cursor:grab;box-shadow:0 10px 28px rgba(0,0,0,.5);padding:0;touch-action:none;',
    'display:grid;place-items:center;user-select:none;-webkit-user-select:none}',
    '#prosa-jogo-balao svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}',
    '#prosa-jogo-balao:active{cursor:grabbing}',
    '#prosa-jogo-painel{position:fixed!important;right:16px;bottom:80px;z-index:91;width:min(520px,calc(100vw - 24px));',
    'max-height:calc(100vh - 24px);overflow:auto;background:linear-gradient(180deg,rgba(16,30,61,.98),rgba(10,20,40,.98));',
    'border:1px solid rgba(201,162,39,.55);border-radius:18px;padding:14px 16px;',
    'box-shadow:0 22px 54px rgba(0,0,0,.55);color:#eef1f8;',
    'font:14px/1.45 Barlow,system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box;display:none}',
    '#prosa-jogo-painel.aberto{display:block}',
    '#prosa-jogo-painel header{display:flex;align-items:center;gap:8px;cursor:grab;touch-action:none;',
    'min-height:38px;padding:2px 4px;border-radius:12px;user-select:none;-webkit-user-select:none}',
    '#prosa-jogo-painel header:hover{background:rgba(255,255,255,.06)}',
    '#prosa-jogo-painel header:active{cursor:grabbing}',
    '.prosa-alca{color:#e8c15a;font-size:18px;line-height:1;letter-spacing:2px;flex:none}',
    '#prosa-jogo-titulo{font-weight:700;color:#bfe3ff;flex:1;display:flex;align-items:center;gap:7px}',
    '.prosa-status{display:flex;align-items:center;gap:6px;margin-left:auto}',
    '.prosa-presenca{width:11px;height:11px;border-radius:50%;background:#43d17c;box-shadow:0 0 0 2px rgba(67,209,124,.25);flex:none;display:inline-block}',
    '.prosa-presenca[data-status="Ocupado"]{background:#e05a4e;box-shadow:0 0 0 2px rgba(224,90,78,.25)}',
    '.prosa-presenca[data-status="Ausente"],.prosa-presenca[data-status="Volto já"]{background:#e8b923;box-shadow:0 0 0 2px rgba(232,185,35,.25)}',
    '.prosa-status select{background:#16294f;color:#eef1f8;border:1px solid rgba(201,162,39,.45);border-radius:999px;padding:3px 8px;font-size:12px;cursor:pointer}',
    '.prosa-status select option{background:#101e3d;color:#eef1f8}',
    '.prosa-expandir,.prosa-fechar{display:grid;place-items:center;width:32px;height:32px;min-width:32px;border-radius:50%;color:#e8c15a;text-decoration:none;flex:none;background:none;border:0;cursor:pointer;font-size:18px;padding:0}',
    '.prosa-expandir:hover,.prosa-fechar:hover{background:rgba(255,255,255,.08)}',
    '.prosa-frase{color:#9fb6dd;font-size:12px;font-style:italic;margin:2px 0 10px}',
    '.prosa-corpo{display:grid;grid-template-columns:148px 1fr;gap:12px;align-items:start}',
    '.prosa-amigos{display:grid;gap:4px;border-right:1px solid rgba(201,162,39,.25);padding-right:10px;max-height:420px;overflow:auto}',
    '.prosa-amigos-titulo{margin:0 0 4px;color:#e8c15a;font:700 12px Cinzel,Georgia,serif;letter-spacing:.08em;text-transform:uppercase}',
    '.prosa-amigo{display:flex;gap:8px;align-items:center;text-align:left;background:transparent;border:1px solid transparent;border-radius:12px;padding:6px;color:#eef1f8;font:inherit;cursor:pointer;width:100%}',
    '.prosa-amigo:hover,.prosa-amigo.ativo{background:#16294f;border-color:rgba(201,162,39,.35)}',
    '.prosa-amigo .avatar{position:relative;flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;',
    'background:radial-gradient(circle at 38% 30%,#f7e3a1,#e9c766 58%,#b98a3e);color:#231603;font-weight:800}',
    '.prosa-amigo .avatar .prosa-presenca{position:absolute;right:-2px;bottom:-2px;width:9px;height:9px}',
    '.prosa-amigo-texto{min-width:0}.prosa-amigo-texto strong{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.prosa-amigo-texto small{color:#93a2c4;font-size:11px}',
    '.prosa-amigos-nota{color:#7d8db3;font-size:10.5px;line-height:1.45;margin:6px 0 0}',
    '.prosa-conversa{min-width:0}',
    '.prosa-conversa-titulo{margin:0 0 6px;color:#bfe3ff;font-weight:700;font-size:14px}',
    '#prosa-jogo-msgs{height:170px;overflow:auto;background:#0d1a33;border:1px solid rgba(201,162,39,.35);border-radius:12px;padding:10px;margin-bottom:8px}',
    '.prosa-jogo-msg{margin:0 0 8px}.prosa-jogo-msg b{color:#e8c15a;display:block;font-size:12px}',
    '.prosa-vazia{color:#93a2c4;font-style:italic}',
    '.prosa-barra{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:10px 0}',
    '.prosa-nudge{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:6px 12px;',
    'background:linear-gradient(180deg,#3f8fd2,#1f5c8a);color:#fff;font:600 12px Barlow,system-ui,sans-serif;cursor:pointer}',
    '.prosa-emoticons{display:flex;gap:2px}',
    '.prosa-emoticons button{background:none;border:0;font-size:16px;cursor:pointer;padding:2px}',
    '@keyframes prosa-treme{0%,100%{transform:translate(0,0)}20%{transform:translate(-7px,3px)}40%{transform:translate(6px,-4px)}60%{transform:translate(-5px,-3px)}80%{transform:translate(4px,3px)}}',
    '#prosa-jogo-painel.prosa-treme{animation:prosa-treme .45s ease 2}',
    '@media(prefers-reduced-motion:reduce){#prosa-jogo-painel.prosa-treme{animation:none}}',
    '#prosa-jogo-linha{display:flex;gap:6px}',
    '#prosa-jogo-campo{flex:1;background:#0d1a33;color:#eef1f8;border:1px solid rgba(201,162,39,.45);border-radius:999px;padding:8px 12px;font:inherit;min-width:0}',
    '.prosa-jogo-btn{background:#16294f;color:#eef1f8;border:1px solid #c9a227;border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:12px}',
    '.prosa-jogo-btn:hover{border-color:#e8c15a}.prosa-jogo-btn.ativo{background:#e8c15a;color:#0a1428;font-weight:700}',
    '.prosa-convites{border:1px solid rgba(201,162,39,.35);border-radius:12px;padding:10px;margin:10px 0;background:rgba(13,26,51,.7)}',
    '.prosa-convites.destaque{border-color:#e8c15a;box-shadow:0 0 0 2px rgba(232,193,90,.35)}',
    '.prosa-convites p{margin:0 0 8px;color:#cfe0ff;font-size:12px}',
    '.prosa-convidar{margin:0 6px 6px 0}',
    '.prosa-convidar:disabled{opacity:.55;cursor:default}',
    '#prosa-jogo-voz{display:none;align-items:center;gap:8px;background:#0d2a1a;border:1px solid #57d38c;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:12px}',
    '#prosa-jogo-voz.ativa{display:flex}',
    'body.tema-elfico #prosa-jogo-balao{box-shadow:0 0 0 3px rgba(8,14,30,.7),0 0 0 4px rgba(185,138,62,.45),0 10px 24px rgba(0,0,0,.45)}',
    'body.elfico-2 #prosa-jogo-balao{border-color:rgba(233,199,102,.85);box-shadow:0 0 0 3px rgba(8,14,30,.7),0 0 0 4px rgba(185,138,62,.6),0 0 0 7px rgba(233,199,102,.18),0 10px 24px rgba(0,0,0,.45),0 0 18px rgba(233,199,102,.45)}',
    'body.elfico-3 #prosa-jogo-balao{border-color:#ffeeb8;box-shadow:0 0 0 1px #ffeeb8,0 0 0 4px rgba(8,14,30,.75),0 0 0 5px rgba(199,154,72,.8),0 0 0 8px rgba(233,199,102,.25),0 12px 28px rgba(0,0,0,.5),0 0 24px rgba(255,224,150,.6)}',
    'body.tema-elfico #prosa-jogo-painel{border-color:rgba(233,199,102,.55);background:linear-gradient(165deg,rgba(19,34,66,.96),rgba(11,20,42,.98))}',
    'body.elfico-3 #prosa-jogo-painel{border-radius:6px;border-color:rgba(247,227,161,.78);outline:1px solid rgba(233,199,102,.35);outline-offset:3px}',
    '@media(max-width:560px){.prosa-corpo{grid-template-columns:64px 1fr;gap:8px}',
    '.prosa-amigo-texto,.prosa-amigos-nota{display:none}.prosa-amigo{justify-content:center;padding:6px 2px}',
    '.prosa-amigos{padding-right:6px}}'
  ].join('');
  document.head.appendChild(estilo);

  var balao = el('button');
  balao.id = 'prosa-jogo-balao';
  balao.type = 'button';
  balao.innerHTML = icone('<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>');
  balao.title = 'Prosa — clique abre; segure e arraste para mover';
  balao.setAttribute('aria-label', 'Abrir a Prosa. Segure e arraste para mover o balão.');
  balao.setAttribute('aria-expanded', 'false');

  var painel = el('section');
  painel.id = 'prosa-jogo-painel';
  painel.setAttribute('aria-label', 'Prosa');

  var cab = el('header');
  cab.title = 'Segure e arraste para mover a Prosa';
  var alca = el('span', 'prosa-alca', '⠿'); alca.setAttribute('aria-hidden', 'true');
  var titulo = el('strong', '', 'Prosa');
  titulo.id = 'prosa-jogo-titulo';
  titulo.innerHTML = icone('<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>') +
    '<span>Prosa' + (ehJogo ? ' · ' + contexto : '') + '</span>';
  var st = el('span', 'prosa-status');
  st.innerHTML = '<i class="prosa-presenca" aria-hidden="true"></i>' +
    '<select aria-label="Seu status na Prosa"><option>Disponível</option>' +
    '<option>Ocupado</option><option>Ausente</option><option>Volto já</option></select>';
  var expandir = el('a', 'prosa-expandir');
  expandir.innerHTML = icone('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>');
  expandir.title = 'Expandir — abrir a tela da Prosa';
  expandir.setAttribute('aria-label', 'Expandir a Prosa para a tela cheia do portal');
  var btnFechar = el('button', 'prosa-fechar', '×');
  btnFechar.type = 'button';
  btnFechar.title = 'Fechar a Prosa';
  btnFechar.setAttribute('aria-label', 'Fechar a Prosa');
  cab.appendChild(alca); cab.appendChild(titulo); cab.appendChild(st);
  cab.appendChild(expandir); cab.appendChild(btnFechar);
  painel.appendChild(cab);

  var frase = el('div', 'prosa-frase', '“tudo se decide no àagora”');
  painel.appendChild(frase);

  var corpo = el('div', 'prosa-corpo');
  var lateral = el('aside', 'prosa-amigos');
  lateral.innerHTML = '<p class="prosa-amigos-titulo">Amigos</p>';
  var conversa = el('div', 'prosa-conversa');
  var tituloConversa = el('p', 'prosa-conversa-titulo');
  var caixaMsgs = el('div'); caixaMsgs.id = 'prosa-jogo-msgs';
  caixaMsgs.setAttribute('aria-live', 'polite');
  conversa.appendChild(tituloConversa);
  conversa.appendChild(caixaMsgs);
  corpo.appendChild(lateral);
  corpo.appendChild(conversa);
  painel.appendChild(corpo);

  var botoesAmigos = {};
  AMIGOS.forEach(function (amigo) {
    var b = el('button', 'prosa-amigo');
    b.type = 'button';
    b.title = amigo.nome + ' · ' + amigo.status;
    b.innerHTML = '<span class="avatar">' + amigo.nome.charAt(0) +
      '<i class="prosa-presenca" data-status="' + amigo.status + '" aria-hidden="true"></i></span>' +
      '<span class="prosa-amigo-texto"><strong></strong><small></small></span>';
    b.querySelector('strong').textContent = amigo.nome;
    b.querySelector('small').textContent = amigo.status;
    b.addEventListener('click', function () { abrirConversa(amigo.nome); });
    botoesAmigos[amigo.nome] = b;
    lateral.appendChild(b);
  });
  lateral.appendChild(el('p', 'prosa-amigos-nota',
    'Amigos da demo neste navegador. Conta real entra com o servidor.'));

  /* Convite no jogo: ESC abre a Prosa e os contatos online podem ser
     convidados; por ora quem aceita é bot simulado, rotulado. */
  var caixaConvites = null, textoConvite = null;
  if (ehJogo) {
    caixaConvites = el('div', 'prosa-convites');
    textoConvite = el('p', '',
      'Convidar para ' + contexto + ' — contatos online (simulação com bots, sem servidor):');
    caixaConvites.appendChild(textoConvite);
    AMIGOS.filter(function (a) { return a.status === 'Disponível'; })
      .forEach(function (amigo) {
        var b = el('button', 'prosa-jogo-btn prosa-convidar',
          'Convidar ' + amigo.nome.split(' ')[0]);
        b.type = 'button';
        b.dataset.nome = amigo.nome;
        b.addEventListener('click', function () { convidar(amigo.nome, b); });
        caixaConvites.appendChild(b);
      });
    painel.appendChild(caixaConvites);
  }

  var barra = el('div', 'prosa-barra');
  var btnNudge = el('button', 'prosa-nudge');
  btnNudge.type = 'button';
  btnNudge.title = 'Chamar atenção';
  btnNudge.innerHTML = icone('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0"/>') +
    'Chamar atenção';
  var emoticons = el('span', 'prosa-emoticons');
  barra.appendChild(btnNudge);
  barra.appendChild(emoticons);
  painel.appendChild(barra);

  var caixaVoz = el('div'); caixaVoz.id = 'prosa-jogo-voz';
  var rotuloVoz = el('span'); rotuloVoz.style.flex = '1';
  var btnMudo = el('button', 'prosa-jogo-btn', 'Silenciar'); btnMudo.type = 'button';
  var btnDesligar = el('button', 'prosa-jogo-btn', 'Desligar'); btnDesligar.type = 'button';
  caixaVoz.appendChild(rotuloVoz); caixaVoz.appendChild(btnMudo); caixaVoz.appendChild(btnDesligar);
  painel.appendChild(caixaVoz);

  var linha = el('div'); linha.id = 'prosa-jogo-linha';
  var campo = el('input'); campo.id = 'prosa-jogo-campo'; campo.type = 'text';
  campo.placeholder = 'Prosear…';
  campo.setAttribute('aria-label', 'Mensagem na Prosa');
  var btnVoz = el('button', 'prosa-jogo-btn', 'Voz'); btnVoz.type = 'button';
  btnVoz.title = 'Conversar por voz (ensaio, contas fictícias)';
  var btnEnviar = el('button', 'prosa-jogo-btn', 'Enviar'); btnEnviar.type = 'button';
  linha.appendChild(campo); linha.appendChild(btnVoz); linha.appendChild(btnEnviar);
  painel.appendChild(linha);

  document.body.appendChild(balao);
  document.body.appendChild(painel);

  function listaMensagens(nome) {
    try { return JSON.parse(localStorage.getItem('aagora-direct-' + nome) || '[]'); }
    catch (_) { return []; }
  }
  function guardar(nome, lista) {
    try { localStorage.setItem('aagora-direct-' + nome, JSON.stringify(lista.slice(-50))); }
    catch (_) {}
  }
  function desenharMensagens() {
    caixaMsgs.textContent = '';
    var lista = listaMensagens(atual);
    if (!lista.length) {
      var v = el('div', 'prosa-jogo-msg prosa-vazia',
        'Nenhuma conversa com ' + atual + ' ainda. Manda a primeira prosa.');
      caixaMsgs.appendChild(v);
    }
    lista.slice(-12).forEach(function (m) {
      var p = el('p', 'prosa-jogo-msg');
      p.appendChild(el('b', '', m.de));
      p.appendChild(el('span', '', m.texto));
      caixaMsgs.appendChild(p);
    });
    caixaMsgs.scrollTop = caixaMsgs.scrollHeight;
  }
  function abrirConversa(nome) {
    atual = nome;
    try { localStorage.setItem('aagora-prosa-amigo', atual); } catch (_) {}
    Object.keys(botoesAmigos).forEach(function (n) {
      botoesAmigos[n].classList.toggle('ativo', n === nome);
    });
    var amigo = AMIGOS.filter(function (a) { return a.nome === nome; })[0];
    tituloConversa.textContent = nome + (amigo ? ' · ' + amigo.detalhe : '');
    expandir.href = '/prosa/?com=' + encodeURIComponent(atual);
    desenharMensagens();
  }
  function enviar() {
    var texto = campo.value.trim();
    if (!texto) return;
    campo.value = '';
    var lista = listaMensagens(atual);
    lista.push({ de: 'Você', texto: texto });
    guardar(atual, lista);
    desenharMensagens();
    var quem = atual;
    setTimeout(function () {
      var l = listaMensagens(quem);
      l.push({ de: quem, texto: 'Recebido aqui na Prosa! (resposta fictícia de teste)' });
      guardar(quem, l);
      if (atual === quem) desenharMensagens();
    }, 900);
  }
  btnEnviar.addEventListener('click', enviar);
  campo.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key === 'Enter') enviar();
  });
  campo.addEventListener('keyup', function (e) { e.stopPropagation(); });

  ['😀', '😉', '😛', '😎', '❤️', '👍', '🎲', '★'].forEach(function (e) {
    var b = el('button', '', e);
    b.type = 'button'; b.title = 'Emoticon';
    b.addEventListener('click', function () { campo.value += e; campo.focus(); });
    emoticons.appendChild(b);
  });
  btnNudge.addEventListener('click', function () {
    painel.classList.remove('prosa-treme'); void painel.offsetWidth;
    painel.classList.add('prosa-treme');
    var lista = listaMensagens(atual);
    lista.push({ de: 'Você', texto: '📳 chamou a atenção!' });
    guardar(atual, lista);
    desenharMensagens();
  });
  st.querySelector('select').addEventListener('change', function () {
    st.querySelector('.prosa-presenca').dataset.status = this.value;
  });

  function convidar(nome, botao) {
    botao.disabled = true;
    botao.textContent = 'Convite enviado a ' + nome.split(' ')[0] + ' (simulação)…';
    textoConvite.textContent = 'Convite para ' + contexto + ' enviado a ' + nome +
      ' (simulação com bot, sem servidor). Aguardando aceite…';
    setTimeout(function () {
      botao.textContent = nome.split(' ')[0] + ' aceitou (bot simulado)';
      textoConvite.textContent = nome + ' aceitou o convite (bot simulado) e entrou ' +
        'na sala de simulação de ' + contexto + '.';
      var lista = listaMensagens(nome);
      lista.push({ de: nome, texto: 'Aceitei o convite para ' + contexto +
        '! (bot simulado, sem servidor)' });
      guardar(nome, lista);
      if (atual === nome) desenharMensagens();
    }, 900);
  }

  var voz = { ativa: false, mudo: false, segundos: 0, relogio: null };
  function formatarTempo(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function desenharVoz() {
    caixaVoz.classList.toggle('ativa', voz.ativa);
    btnVoz.classList.toggle('ativo', voz.ativa);
    if (voz.ativa) {
      rotuloVoz.textContent = 'Voz de ensaio com ' + atual + ' (fictícia) · ' +
        formatarTempo(voz.segundos) + (voz.mudo ? ' · silenciado' : '') + ' · sem servidor';
      btnMudo.textContent = voz.mudo ? 'Ativar som' : 'Silenciar';
    }
  }
  function alternarVoz() {
    voz.ativa = !voz.ativa;
    if (voz.ativa) {
      voz.segundos = 0; voz.mudo = false;
      voz.relogio = setInterval(function () { voz.segundos++; desenharVoz(); }, 1000);
    } else if (voz.relogio) { clearInterval(voz.relogio); voz.relogio = null; }
    desenharVoz();
  }
  btnVoz.addEventListener('click', alternarVoz);
  btnDesligar.addEventListener('click', function () { if (voz.ativa) alternarVoz(); });
  btnMudo.addEventListener('click', function () { voz.mudo = !voz.mudo; desenharVoz(); });

  /* Arrastar livre: mesmo gesto da home, em qualquer nível élfico.
     A janela é fixed sempre; nada de cair para o fim da página. */
  var painelSolto = false;
  var cliqueSuprimidoAte = 0;
  function aplicar(elm, x, y) {
    var r = elm.getBoundingClientRect();
    var px = clamp(x, 8, innerWidth - r.width - 8);
    var py = clamp(y, 8, innerHeight - r.height - 8);
    elm.style.left = px + 'px';
    elm.style.top = py + 'px';
    elm.style.right = 'auto';
    elm.style.bottom = 'auto';
    return { x: px, y: py };
  }
  function ancorarPainel() {
    if (!painel.classList.contains('aberto') || painelSolto) return;
    var b = balao.getBoundingClientRect();
    var r = painel.getBoundingClientRect();
    var acima = b.top - r.height - 10;
    aplicar(painel, b.left + b.width - r.width, acima >= 8 ? acima : b.bottom + 10);
  }
  function salvar(chave, elm) {
    try {
      var r = elm.getBoundingClientRect();
      localStorage.setItem(chave, JSON.stringify({ x: r.left, y: r.top }));
    } catch (_) {}
  }
  function restaurar(chave, elm) {
    try {
      var s = JSON.parse(localStorage.getItem(chave) || 'null');
      if (s && isFinite(s.x) && isFinite(s.y)) { aplicar(elm, s.x, s.y); return true; }
    } catch (_) {}
    return false;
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
    function () { salvar('aagora-prosa-posicao', balao); ancorarPainel(); });
  arrastar(cab, painel, function () { painelSolto = true; },
    function () { salvar('aagora-prosa-janela-posicao', painel); });
  balao.addEventListener('keydown', function (e) {
    if (!e.shiftKey || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    var r = balao.getBoundingClientRect(), d = 24;
    aplicar(balao, r.left + (e.key === 'ArrowRight' ? d : e.key === 'ArrowLeft' ? -d : 0),
      r.top + (e.key === 'ArrowDown' ? d : e.key === 'ArrowUp' ? -d : 0));
    painelSolto = false;
    salvar('aagora-prosa-posicao', balao);
    ancorarPainel();
  });

  function abrirPainel() {
    painel.classList.add('aberto');
    balao.setAttribute('aria-expanded', 'true');
    ancorarPainel();
    desenharMensagens();
  }
  function fecharPainel() {
    painel.classList.remove('aberto');
    balao.setAttribute('aria-expanded', 'false');
    if (caixaConvites) caixaConvites.classList.remove('destaque');
  }
  balao.addEventListener('click', function () {
    if (Date.now() < cliqueSuprimidoAte) return;
    if (painel.classList.contains('aberto')) fecharPainel();
    else { abrirPainel(); campo.focus(); }
  });
  btnFechar.addEventListener('click', fecharPainel);
  addEventListener('resize', function () {
    [balao, painel].forEach(function (elm) {
      if (elm.style.left) {
        var r = elm.getBoundingClientRect();
        aplicar(elm, r.left, r.top);
      }
    });
    ancorarPainel();
  });

  /* ESC no jogo: a Prosa aparece com o convite aos contatos online.
     Fora de jogo, ESC só fecha a janela aberta. */
  addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (ehJogo && !painel.classList.contains('aberto')) {
      abrirPainel();
      if (caixaConvites) caixaConvites.classList.add('destaque');
    } else if (painel.classList.contains('aberto')) {
      fecharPainel();
    }
  });

  /* No Universo, enquanto o mundo carrega nada aparece por cima. */
  function esperarCarregamento() {
    if (!document.getElementById('carregando')) return;
    balao.style.display = 'none';
    var vigia = setInterval(function () {
      if (!document.getElementById('carregando')) {
        clearInterval(vigia);
        balao.style.display = '';
        restaurar('aagora-prosa-posicao', balao);
      }
    }, 300);
  }

  abrirConversa(atual);
  restaurar('aagora-prosa-posicao', balao);
  if (restaurar('aagora-prosa-janela-posicao', painel)) painelSolto = true;
  esperarCarregamento();

  window.AAGORA_PROSA_JOGOS = {
    definirContexto: function (nome) {
      contexto = nome;
      titulo.querySelector('span').textContent = 'Prosa · ' + nome;
      painelSolto = false;
      ancorarPainel();
    },
    abrir: abrirPainel,
    fechar: fecharPainel,
    _teste: {
      balao: balao, painel: painel, campo: campo, btnVoz: btnVoz,
      caixaVoz: caixaVoz, formatarTempo: formatarTempo,
      estado: function () {
        return { contexto: contexto, ehJogo: ehJogo,
          aberto: painel.classList.contains('aberto'),
          amigo: atual, vozAtiva: voz.ativa, vozMudo: voz.mudo };
      }
    }
  };
})();
