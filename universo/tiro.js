/* Àagora — modo de tiro em primeira pessoa (protótipo).
   Felipe (2026-12-24 00h25): exploração semelhante à do carro, mas em
   primeira pessoa: não se vê o bonequinho andando, só a ponta da arma.
   É modo separado do modo de carro, sem conectar os dois. Os mapas são
   os mesmos distritos do mapa de carro de cada região, para otimizar as
   duas coisas. Ao clicar no ícone, a pessoa entra em salas, em esquema de
   servidores antigos: lista de salas, criar sala e entrar em sala, para
   X1 de tiroteio. Salas e oponentes são fictícios neste protótipo, sem
   dado real e sem servidor de produção. Inspiração de gênero, sem copiar
   código, mapas, armas ou recursos de terceiros: tudo desenhado aqui. */
(function () {
  'use strict';

  var REGIOES = [
    { id: 'oposicao', nome: 'Oposição', distritos: ['Habitação popular', 'Campus', 'Rua de protesto', 'Bairro operário', 'Ágora', 'Porto', 'Zona industrial'] },
    { id: 'frente-popular', nome: 'Frente Popular', distritos: ['Habitação popular', 'Mutirão', 'Fábrica', 'Campus', 'Ágora', 'Porto', 'Bairro operário'] },
    { id: 'br1964', nome: 'BR-1964', distritos: ['Quartel', 'Censura', 'Zona industrial', 'Habitação popular', 'Ágora', 'Porto', 'Bairro operário'] },
    { id: 'frente-nacional', nome: 'Frente Nacional', distritos: ['Ágora', 'Avenida de marcha', 'Zona industrial', 'Habitação popular', 'Bairro operário', 'Porto', 'Quartel'] }
  ];
  var CORES = ['#7a4a2b', '#2e5f8a', '#8a2e3c', '#4a5d23', '#c9a227', '#1f6f6b', '#5b4a8a'];
  var salas = [
    { nome: 'X1 na Ágora', regiao: 1, distrito: 'Ágora', jogadores: '1/2', espera: 'Marina, da Prosa, esperando', rival: 'Marina' },
    { nome: 'Porto fechado', regiao: 0, distrito: 'Porto', jogadores: '1/2', espera: 'Rafael, da Prosa, esperando', rival: 'Rafael' },
    { nome: 'Campus à noite', regiao: 0, distrito: 'Campus', jogadores: '0/2', espera: 'sala vazia, entre e espere' },
    { nome: 'Rua de protesto', regiao: 0, distrito: 'Rua de protesto', jogadores: '1/2', espera: 'Luiza, da Prosa, esperando', rival: 'Luiza' },
    { nome: 'Zona industrial', regiao: 2, distrito: 'Zona industrial', jogadores: '0/2', espera: 'sala vazia, entre e espere' },
    { nome: 'Avenida de marcha', regiao: 3, distrito: 'Avenida de marcha', jogadores: '1/2', espera: 'Tomás, da Prosa, esperando', rival: 'Tomás' }
  ];

  var css = document.createElement('style');
  css.textContent = [
    '#tiro-btn{position:fixed;top:14px;left:134px;z-index:60;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;border:1px solid #c9a22766;background:rgba(16,30,61,.72);color:#eef1f8;cursor:pointer;padding:0}',
    '#tiro-btn:hover,#tiro-btn:focus-visible{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#tiro-btn svg{width:17px;height:17px;display:block}',
    '#tiro{position:fixed;inset:0;z-index:70;display:none;background:#040a18;color:#eef1f8;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
    '#tiro.aberto{display:block}',
    '#tiro .salas{height:100%;overflow:auto;padding:28px clamp(16px,5vw,64px);box-sizing:border-box;background:radial-gradient(900px 500px at 50% -10%,#13264d 0,#040a18 60%)}',
    '#tiro .topo{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '#tiro h2{margin:0;font-size:clamp(24px,4vw,38px);letter-spacing:.06em;color:#e8c15a}',
    '#tiro .sub{color:#b9c6e4;margin:8px 0 22px;font-size:15px;line-height:1.5;max-width:720px}',
    '#tiro .eu{display:inline-flex;align-items:center;gap:8px;border:1px solid #c9a22766;border-radius:999px;padding:5px 12px 5px 6px;font-size:13px;color:#dbe2f2}',
    '#tiro .eu b{width:24px;height:24px;border-radius:50%;background:#c9a227;color:#101e3d;display:grid;place-items:center;font-size:13px}',
    '#tiro .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}',
    '#tiro .sala{background:rgba(16,30,61,.72);border:1px solid #c9a22744;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:6px}',
    '#tiro .sala:hover{border-color:#e8c15a}',
    '#tiro .sala h3{margin:0;font-size:18px}',
    '#tiro .sala p{margin:0;color:#b9c6e4;font-size:13px;line-height:1.45}',
    '#tiro .sala .mapa{color:#e8c15a;font-weight:600}',
    '#tiro button.acao{margin-top:auto;background:#c9a227;color:#101e3d;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;font-size:14px}',
    '#tiro button.acao:hover{background:#e8c15a}',
    '#tiro button.voltar{background:transparent;color:#eef1f8;border:1px solid #c9a22766;border-radius:999px;padding:8px 16px;cursor:pointer;font-size:14px}',
    '#tiro button.voltar:hover{color:#e8c15a;border-color:#e8c15a}',
    '#tiro .criar{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0 6px;align-items:center}',
    '#tiro .criar input{background:#0b1730;border:1px solid #c9a22766;border-radius:999px;color:#eef1f8;padding:10px 16px;font-size:14px;min-width:min(280px,80vw)}',
    '#tiro .criar select{background:#0b1730;border:1px solid #c9a22766;border-radius:999px;color:#eef1f8;padding:10px 14px;font-size:14px}',
    '#tiro .jogo{position:absolute;inset:0;display:none}',
    '#tiro .jogo.ativo{display:block}',
    '#tiro canvas{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}',
    '#tiro .hud{position:absolute;inset:0;pointer-events:none;font-size:14px}',
    '#tiro .hud .caixa{position:absolute;background:rgba(4,10,24,.72);border:1px solid #c9a22755;border-radius:12px;padding:8px 12px;line-height:1.45}',
    '#tiro .hud .onde{top:14px;left:14px}',
    '#tiro .hud .placar{top:14px;right:14px;text-align:right}',
    '#tiro .hud .vida{left:14px;bottom:14px;min-width:150px}',
    '#tiro .hud .municao{right:14px;bottom:14px;text-align:right}',
    '#tiro .hud .dica{left:50%;bottom:14px;transform:translateX(-50%);color:#b9c6e4;white-space:nowrap}',
    '#tiro .hud .barra{height:8px;background:#13264d;border-radius:999px;overflow:hidden;margin-top:5px}',
    '#tiro .hud .barra i{display:block;height:100%;background:#e8c15a;border-radius:999px}',
    '#tiro .hud button{pointer-events:auto}',
    '#tiro .toque{position:absolute;left:50%;bottom:78px;transform:translateX(-50%);display:none;gap:8px;align-items:center;pointer-events:none}',
    '#tiro .toque button{pointer-events:auto;min-width:52px;min-height:52px;border-radius:50%;border:1px solid #c9a22788;background:rgba(16,30,61,.78);color:#eef1f8;font-size:15px;font-weight:700;touch-action:none}',
    '#tiro .toque button:active{background:#c9a227;color:#101e3d}',
    '#tiro .toque .fogo{min-width:68px;min-height:68px;background:rgba(138,46,60,.85)}',
    '@media (max-width:700px),(pointer:coarse){#tiro .hud .dica{display:none}#tiro .toque{display:flex}}'
  ].join('\n');
  document.head.appendChild(css);

  var botao = document.createElement('button');
  botao.id = 'tiro-btn';
  botao.type = 'button';
  botao.title = 'Modo de tiro em primeira pessoa';
  botao.setAttribute('aria-label', 'Modo de tiro em primeira pessoa');
  botao.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>';
  document.body.appendChild(botao);

  var raiz = document.createElement('div');
  raiz.id = 'tiro';
  raiz.setAttribute('role', 'dialog');
  raiz.setAttribute('aria-label', 'Modo de tiro em primeira pessoa');
  raiz.innerHTML =
    '<div class="salas">' +
      '<div class="topo"><h2>ÀAGORA · TIRO</h2><span class="eu"><b>F</b> Felipe · Prosa · Oposição</span>' +
      '<span style="flex:1"></span><button class="voltar" data-acao="fechar">← Voltar ao Universo</button></div>' +
      '<p class="sub">Primeira pessoa, separado do modo de carro: você não vê o bonequinho andando, só a ponta da arma. ' +
      'Os mapas são os distritos do mapa de carro de cada região. Escolha uma sala para o X1, ou crie a sua. ' +
      'Neste protótipo as salas e os oponentes são fictícios, sem servidor de produção.</p>' +
      '<div class="grade"></div>' +
      '<div class="criar"><input type="text" maxlength="32" placeholder="Nome da sua sala" aria-label="Nome da sua sala">' +
      '<select aria-label="Região do mapa">' + REGIOES.map(function (r, i) { return '<option value="' + i + '">' + r.nome + ' · Ágora</option>'; }).join('') + '</select>' +
      '<button class="acao" data-acao="criar">Criar sala e entrar</button></div>' +
    '</div>' +
    '<div class="jogo"><canvas></canvas><div class="hud">' +
      '<div class="caixa onde"></div><div class="caixa placar"></div>' +
      '<div class="caixa vida"></div><div class="caixa municao"></div>' +
      '<div class="caixa dica">W A S D anda · arraste mira · clique atira · R recarrega · Esc sai da sala</div>' +
      '<div class="toque" aria-label="Controles de toque">' +
      '<button type="button" data-tecla="a" aria-label="Andar para a esquerda">◀</button>' +
      '<button type="button" data-tecla="w" aria-label="Andar para a frente">▲</button>' +
      '<button type="button" data-tecla="s" aria-label="Andar para trás">▼</button>' +
      '<button type="button" data-tecla="d" aria-label="Andar para a direita">▶</button>' +
      '<button type="button" class="fogo" data-acao-toque="atirar">Atirar</button>' +
      '<button type="button" data-acao-toque="recarregar" aria-label="Recarregar">R</button></div>' +
    '</div></div>';
  document.body.appendChild(raiz);

  var grade = raiz.querySelector('.grade');
  var telaSalas = raiz.querySelector('.salas');
  var telaJogo = raiz.querySelector('.jogo');
  var canvas = raiz.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var hudOnde = raiz.querySelector('.onde');
  var hudPlacar = raiz.querySelector('.placar');
  var hudVida = raiz.querySelector('.vida');
  var hudMunicao = raiz.querySelector('.municao');

  function esc(texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function desenharSalas() {
    grade.innerHTML = salas.map(function (s, i) {
      var r = REGIOES[s.regiao];
      return '<div class="sala"><h3>' + esc(s.nome) + '</h3>' +
        '<p class="mapa">' + r.nome + ' · ' + s.distrito + '</p>' +
        '<p>Jogadores: ' + esc(s.jogadores) + ' · ' + esc(s.espera) + '</p>' +
        '<button class="acao" data-sala="' + i + '">Entrar na sala</button></div>';
    }).join('');
    Array.prototype.forEach.call(grade.querySelectorAll('[data-sala]'), function (b) {
      b.addEventListener('click', function () { entrarSala(salas[Number(b.getAttribute('data-sala'))]); });
    });
  }
  desenharSalas();

  /* Mapa em grade: os distritos do mapa de carro viram quarteirões.
     0 = rua livre; 1..7 = prédio do distrito daquela cor. */
  var MAPA = [
    '1111111111111111',
    '1000002000003001',
    '1011102003303001',
    '1000100000000001',
    '1000100444400501',
    '1000000400000501',
    '1222200406600501',
    '1000000006600001',
    '1003300000002201',
    '1003300777700201',
    '1000000700000001',
    '1055500700111001',
    '1000500000100001',
    '1060502200103301',
    '1000000000000001',
    '1111111111111111'
  ].map(function (linha) { return linha.split('').map(Number); });
  var LARG = MAPA[0].length, ALT = MAPA.length;

  var jogo = null;
  var teclas = {};
  var raf = 0;

  function livre(x, y) {
    var cx = Math.floor(x), cy = Math.floor(y);
    if (cx < 0 || cy < 0 || cx >= LARG || cy >= ALT) return false;
    return MAPA[cy][cx] === 0;
  }
  function tentarMover(p, dx, dy) {
    if (livre(p.x + dx + Math.sign(dx) * 0.18, p.y)) p.x += dx;
    if (livre(p.x, p.y + dy + Math.sign(dy) * 0.18)) p.y += dy;
  }
  function distritoDe(p, regiao) {
    var faixa = Math.min(6, Math.floor(p.y / ALT * 7));
    return regiao.distritos[faixa];
  }

  function entrarSala(sala) {
    var regiao = REGIOES[sala.regiao];
    jogo = {
      sala: sala, regiao: regiao,
      eu: { x: 1.5, y: 13.5, ang: -Math.PI / 2, vida: 100, municao: 12, recarregando: 0, recuo: 0, clarão: 0, pontos: 0 },
      rival: { x: 13.5, y: 2.5, vida: 100, nome: sala.rival || 'Marina', letra: (sala.rival || 'Marina').charAt(0), pontos: 0, tiroEm: 2.5, alvoX: 13.5, alvoY: 7.5, espera: 0 },
      aviso: 'X1 valendo. Boa mira, Felipe.', avisoEm: 3, tempo: 0
    };
    telaSalas.style.display = 'none';
    telaJogo.classList.add('ativo');
    ajustarCanvas();
    cancelAnimationFrame(raf);
    var ultimo = performance.now();
    var passo = function (agora) {
      var dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      atualizar(dt);
      desenhar();
      if (jogo) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  }

  function sairDaSala() {
    jogo = null;
    cancelAnimationFrame(raf);
    telaJogo.classList.remove('ativo');
    telaSalas.style.display = '';
  }
  function fechar() {
    sairDaSala();
    raiz.classList.remove('aberto');
  }
  function abrir() {
    raiz.classList.add('aberto');
    desenharSalas();
  }
  botao.addEventListener('click', abrir);
  raiz.querySelector('[data-acao="fechar"]').addEventListener('click', fechar);
  raiz.querySelector('[data-acao="criar"]').addEventListener('click', function () {
    var nome = raiz.querySelector('.criar input').value.trim() || 'Sala do Felipe';
    var regiao = Number(raiz.querySelector('.criar select').value);
    var sala = { nome: nome.slice(0, 32), regiao: regiao, distrito: 'Ágora', jogadores: '1/2', espera: 'você criou, rival fictício entrou', rival: 'Marina' };
    salas.unshift(sala);
    entrarSala(sala);
  });

  function ajustarCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', function () { if (jogo) ajustarCanvas(); });

  document.addEventListener('keydown', function (e) {
    if (!raiz.classList.contains('aberto')) return;
    if (e.key === 'Escape') { if (jogo) sairDaSala(); else fechar(); return; }
    teclas[e.key.toLowerCase()] = true;
    if (jogo && (e.key === 'r' || e.key === 'R')) recarregar();
    if (jogo && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  document.addEventListener('keyup', function (e) { teclas[e.key.toLowerCase()] = false; });

  var arrasto = null;
  canvas.addEventListener('pointerdown', function (e) {
    arrasto = { x: e.clientX, y: e.clientY, moveu: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!arrasto || !jogo) return;
    var dx = e.clientX - arrasto.x;
    arrasto.moveu += Math.abs(dx) + Math.abs(e.clientY - arrasto.y);
    jogo.eu.ang += dx * 0.005;
    arrasto.x = e.clientX; arrasto.y = e.clientY;
  });
  canvas.addEventListener('pointerup', function () {
    if (arrasto && arrasto.moveu < 6) atirar();
    arrasto = null;
  });
  canvas.addEventListener('pointercancel', function () { arrasto = null; });
  window.addEventListener('blur', function () { teclas = {}; arrasto = null; });
  Array.prototype.forEach.call(raiz.querySelectorAll('[data-tecla]'), function (b) {
    var tecla = b.getAttribute('data-tecla');
    var soltar = function (e) { e.preventDefault(); teclas[tecla] = false; };
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); teclas[tecla] = true; });
    b.addEventListener('pointerup', soltar);
    b.addEventListener('pointercancel', soltar);
    b.addEventListener('pointerleave', soltar);
  });
  Array.prototype.forEach.call(raiz.querySelectorAll('[data-acao-toque]'), function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('data-acao-toque') === 'atirar') atirar(); else recarregar();
    });
  });

  function recarregar() {
    if (!jogo || jogo.eu.recarregando > 0 || jogo.eu.municao === 12) return;
    jogo.eu.recarregando = 1.1;
  }

  function visivel(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var passos = Math.ceil(dist / 0.08);
    for (var i = 1; i < passos; i++) {
      if (!livre(a.x + dx * i / passos, a.y + dy * i / passos)) return false;
    }
    return true;
  }

  function atirar() {
    if (!jogo) return false;
    var eu = jogo.eu, rival = jogo.rival;
    if (eu.recarregando > 0) return false;
    if (eu.municao <= 0) { recarregar(); return false; }
    eu.municao -= 1;
    eu.recuo = 1;
    eu.clarão = 0.07;
    var dx = rival.x - eu.x, dy = rival.y - eu.y;
    var dist = Math.hypot(dx, dy);
    var dif = Math.atan2(Math.sin(Math.atan2(dy, dx) - eu.ang), Math.cos(Math.atan2(dy, dx) - eu.ang));
    var acertou = Math.abs(dif) < Math.atan2(0.34, dist) && visivel(eu, rival);
    if (acertou) {
      rival.vida -= dist < 4 ? 34 : 22;
      jogo.aviso = 'Acertou ' + rival.nome + '.';
      jogo.avisoEm = 1.6;
      if (rival.vida <= 0) {
        eu.pontos += 1;
        jogo.aviso = 'Ponto seu no X1. ' + rival.nome + ' renasceu do outro lado do mapa.';
        jogo.avisoEm = 3;
        rival.vida = 100; rival.x = 13.5; rival.y = 2.5;
      }
    }
    if (eu.municao === 0) recarregar();
    return acertou;
  }

  function atualizar(dt) {
    if (!jogo) return;
    var eu = jogo.eu, rival = jogo.rival;
    jogo.tempo += dt;
    if (jogo.avisoEm > 0) jogo.avisoEm -= dt;
    eu.recuo = Math.max(0, eu.recuo - dt * 7);
    eu.clarão = Math.max(0, eu.clarão - dt);
    if (eu.recarregando > 0) {
      eu.recarregando -= dt;
      if (eu.recarregando <= 0) eu.municao = 12;
    }
    var vel = (teclas['shift'] ? 4.6 : 3.1) * dt;
    var frente = (teclas['w'] || teclas['arrowup'] ? 1 : 0) - (teclas['s'] || teclas['arrowdown'] ? 1 : 0);
    var lado = (teclas['d'] ? 1 : 0) - (teclas['a'] ? 1 : 0);
    if (teclas['arrowleft']) eu.ang -= 1.9 * dt;
    if (teclas['arrowright']) eu.ang += 1.9 * dt;
    var cos = Math.cos(eu.ang), sen = Math.sin(eu.ang);
    tentarMover(eu, (cos * frente - sen * lado) * vel, (sen * frente + cos * lado) * vel);

    /* Rival fictício: patrulha os distritos e atira quando vê você. */
    rival.espera -= dt;
    var rdx = rival.alvoX - rival.x, rdy = rival.alvoY - rival.y;
    if (Math.hypot(rdx, rdy) < 0.3 || rival.espera < -6) {
      var pontos = [[13.5, 7.5], [8.5, 13.5], [2.5, 7.5], [8.5, 2.5], [13.5, 13.5]];
      var p = pontos[Math.floor(Math.random() * pontos.length)];
      rival.alvoX = p[0]; rival.alvoY = p[1]; rival.espera = 6;
    } else {
      var rd = Math.hypot(rdx, rdy);
      tentarMover(rival, rdx / rd * 1.55 * dt, rdy / rd * 1.55 * dt);
    }
    rival.tiroEm -= dt;
    var distEu = Math.hypot(eu.x - rival.x, eu.y - rival.y);
    if (rival.tiroEm <= 0 && distEu < 9 && visivel(rival, eu)) {
      rival.tiroEm = 1.6 + Math.random();
      if (Math.random() < 0.45) {
        eu.vida -= 12;
        jogo.aviso = rival.nome + ' acertou você. Procure cobertura nos quarteirões.';
        jogo.avisoEm = 2;
        if (eu.vida <= 0) {
          rival.pontos += 1;
          eu.vida = 100; eu.x = 1.5; eu.y = 13.5; eu.ang = -Math.PI / 2;
          jogo.aviso = 'Ponto de ' + rival.nome + '. Você renasceu na Habitação popular.';
          jogo.avisoEm = 3;
        }
      } else {
        jogo.aviso = rival.nome + ' atirou e errou.';
        jogo.avisoEm = 1.2;
      }
    }
  }

  function raio(ang) {
    var eu = jogo.eu;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var passo = 0.02, dist = 0;
    while (dist < 24) {
      dist += passo;
      var x = eu.x + dx * dist, y = eu.y + dy * dist;
      var cx = Math.floor(x), cy = Math.floor(y);
      if (cx < 0 || cy < 0 || cx >= LARG || cy >= ALT) break;
      if (MAPA[cy][cx] > 0) return { dist: dist, tipo: MAPA[cy][cx], x: x, y: y };
    }
    return { dist: 24, tipo: 1, x: eu.x, y: eu.y };
  }

  function desenhar() {
    if (!jogo) return;
    var eu = jogo.eu, rival = jogo.rival;
    var W = canvas.width, H = canvas.height;
    var ceu = ctx.createLinearGradient(0, 0, 0, H / 2);
    ceu.addColorStop(0, '#0a1836'); ceu.addColorStop(1, '#33507e');
    ctx.fillStyle = ceu; ctx.fillRect(0, 0, W, H / 2);
    var chao = ctx.createLinearGradient(0, H / 2, 0, H);
    chao.addColorStop(0, '#2b2f36'); chao.addColorStop(1, '#101216');
    ctx.fillStyle = chao; ctx.fillRect(0, H / 2, W, H / 2);
    /* Faixas da rua no chão, para ler o movimento. */
    ctx.strokeStyle = 'rgba(232,193,90,.16)'; ctx.lineWidth = Math.max(1, H * 0.002);
    for (var f = 0; f < 9; f++) {
      var fy = H / 2 + Math.pow(f / 9, 2.2) * H / 2;
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();
    }

    var fov = Math.PI / 3;
    var colunas = Math.min(360, Math.floor(W / 4));
    var largCol = W / colunas;
    var profundidades = [];
    for (var i = 0; i < colunas; i++) {
      var ang = eu.ang - fov / 2 + fov * i / colunas;
      var r = raio(ang);
      var corrigida = r.dist * Math.cos(ang - eu.ang);
      profundidades.push(corrigida);
      var altParede = Math.min(H * 1.6, H * 0.92 / Math.max(0.12, corrigida));
      var topo = (H - altParede) / 2;
      var cor = CORES[(r.tipo - 1) % CORES.length];
      ctx.fillStyle = cor;
      ctx.globalAlpha = Math.max(0.35, 1 - corrigida / 18);
      ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
      ctx.globalAlpha = 1;
      /* Janelas acesas do quarteirão. */
      ctx.fillStyle = 'rgba(255,224,150,.75)';
      var semente = Math.floor(r.x * 7) * 31 + Math.floor(r.y * 7) * 17 + r.tipo * 13;
      for (var j = 0; j < 3; j++) {
        if ((semente + j * 7) % 3 === 0 && i % 5 === 0) {
          ctx.fillRect(i * largCol + largCol * 0.3, topo + altParede * (0.18 + j * 0.26), Math.max(1, largCol * 0.35), Math.max(1, altParede * 0.07));
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(i * largCol, topo + altParede * 0.86, largCol + 1, altParede * 0.14);
    }

    /* Rival como figura com avatar da Prosa, tapada pela parede certa. */
    var dx = rival.x - eu.x, dy = rival.y - eu.y;
    var distR = Math.hypot(dx, dy);
    var difR = Math.atan2(Math.sin(Math.atan2(dy, dx) - eu.ang), Math.cos(Math.atan2(dy, dx) - eu.ang));
    if (Math.abs(difR) < fov / 2 + 0.2) {
      var telaX = W / 2 + Math.tan(difR) / Math.tan(fov / 2) * W / 2;
      var coluna = Math.max(0, Math.min(colunas - 1, Math.floor(telaX / largCol)));
      if (distR < profundidades[coluna] + 0.25) {
        var altR = Math.min(H * 1.1, H * 0.78 / Math.max(0.3, distR));
        var baseR = H / 2 + altR / 2;
        var largR = altR * 0.34;
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.beginPath(); ctx.ellipse(telaX, baseR, largR * 0.7, altR * 0.045, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1d2c4d';
        ctx.beginPath();
        ctx.moveTo(telaX - largR / 2, baseR);
        ctx.lineTo(telaX - largR * 0.32, baseR - altR * 0.62);
        ctx.lineTo(telaX + largR * 0.32, baseR - altR * 0.62);
        ctx.lineTo(telaX + largR / 2, baseR);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c9a227';
        ctx.beginPath(); ctx.arc(telaX, baseR - altR * 0.76, altR * 0.13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#101e3d';
        ctx.font = '700 ' + Math.round(altR * 0.15) + 'px system-ui,sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(rival.letra, telaX, baseR - altR * 0.76);
        /* Ponta da arma do rival apontada para você. */
        ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = Math.max(2, altR * 0.035); ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(telaX + largR * 0.18, baseR - altR * 0.52);
        ctx.lineTo(telaX + largR * 0.05, baseR - altR * 0.44);
        ctx.stroke();
        if (distR < 11) {
          ctx.fillStyle = '#eef1f8';
          ctx.font = '600 ' + Math.max(11, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
          ctx.fillText(rival.nome + ' · Prosa', telaX, baseR - altR * 0.95);
          ctx.fillStyle = 'rgba(4,10,24,.7)';
          ctx.fillRect(telaX - largR / 2, baseR - altR * 0.92, largR, Math.max(3, H * 0.007));
          ctx.fillStyle = '#e8c15a';
          ctx.fillRect(telaX - largR / 2, baseR - altR * 0.92, largR * Math.max(0, rival.vida) / 100, Math.max(3, H * 0.007));
        }
      }
    }

    /* Só a ponta da arma, embaixo, desenhada aqui: cano, mira e coronha
       parcial, sem bonequinho. Recuo e clarão ao atirar. */
    var recuo = eu.recuo * H * 0.018;
    var armaX = W * 0.56, armaY = H + recuo;
    ctx.save();
    ctx.translate(armaX, armaY);
    ctx.rotate(-0.045 - eu.recuo * 0.03);
    var u = H / 720;
    ctx.fillStyle = '#14181f';
    ctx.beginPath();
    ctx.moveTo(-34 * u, 0); ctx.lineTo(-16 * u, -150 * u); ctx.lineTo(10 * u, -158 * u);
    ctx.lineTo(30 * u, -60 * u); ctx.lineTo(58 * u, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#232a36';
    ctx.fillRect(-7 * u, -252 * u, 15 * u, 104 * u);
    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(-4 * u, -268 * u, 9 * u, 20 * u);
    ctx.fillRect(-1.5 * u, -292 * u, 4 * u, 26 * u);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-7 * u, -196 * u, 15 * u, 5 * u);
    ctx.fillStyle = '#2c3544';
    ctx.beginPath();
    ctx.moveTo(8 * u, -120 * u); ctx.lineTo(44 * u, -96 * u); ctx.lineTo(52 * u, -34 * u); ctx.lineTo(24 * u, -70 * u);
    ctx.closePath(); ctx.fill();
    if (eu.clarão > 0) {
      ctx.fillStyle = 'rgba(255,205,90,.95)';
      ctx.beginPath();
      var mx = 0, my = -300 * u, raioClarão = 42 * u;
      for (var k = 0; k < 8; k++) {
        var a = k * Math.PI / 4;
        var rr = k % 2 ? raioClarão * 0.38 : raioClarão;
        ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    /* Mira central. */
    ctx.strokeStyle = 'rgba(238,241,248,.95)'; ctx.lineWidth = Math.max(1.5, H * 0.0022); ctx.lineCap = 'round';
    var cx = W / 2, cy = H / 2, gap = H * 0.014, braco = H * 0.026;
    ctx.beginPath();
    ctx.moveTo(cx - gap - braco, cy); ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + braco, cy);
    ctx.moveTo(cx, cy - gap - braco); ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + braco);
    ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.6, H * 0.0026), 0, Math.PI * 2); ctx.fill();

    /* Radar pequeno com os quarteirões e o rival. */
    var radar = Math.min(W, H) * 0.19, rx = W - radar - 16, ry = H * 0.16;
    ctx.fillStyle = 'rgba(4,10,24,.66)';
    ctx.beginPath(); ctx.arc(rx + radar / 2, ry + radar / 2, radar / 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a22788'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(rx + radar / 2, ry + radar / 2, radar / 2 - 2, 0, Math.PI * 2); ctx.clip();
    var escala = radar / LARG;
    for (var my2 = 0; my2 < ALT; my2++) for (var mx2 = 0; mx2 < LARG; mx2++) {
      if (MAPA[my2][mx2] > 0) {
        ctx.fillStyle = CORES[(MAPA[my2][mx2] - 1) % CORES.length];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(rx + mx2 * escala, ry + my2 * escala, escala, escala);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ff5d5d';
    ctx.beginPath(); ctx.arc(rx + rival.x * escala, ry + rival.y * escala, Math.max(3, radar * 0.03), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(rx + eu.x * escala, ry + eu.y * escala, Math.max(3, radar * 0.032), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + eu.x * escala, ry + eu.y * escala);
    ctx.lineTo(rx + (eu.x + Math.cos(eu.ang) * 1.6) * escala, ry + (eu.y + Math.sin(eu.ang) * 1.6) * escala);
    ctx.stroke();
    ctx.restore();

    if (jogo.avisoEm > 0 && jogo.aviso) {
      ctx.fillStyle = 'rgba(4,10,24,.78)';
      var texto = jogo.aviso;
      ctx.font = '600 ' + Math.max(14, Math.round(H * 0.026)) + 'px system-ui,sans-serif';
      var tw = ctx.measureText(texto).width + 36;
      var tx = (W - tw) / 2, ty = H * 0.13;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, ty, tw, H * 0.055, 999); else ctx.rect(tx, ty, tw, H * 0.055);
      ctx.fill();
      ctx.fillStyle = '#eef1f8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(texto, W / 2, ty + H * 0.028);
    }

    hudOnde.innerHTML = '<b>' + esc(jogo.sala.nome) + '</b><br>' + jogo.regiao.nome + ' · ' + distritoDe(eu, jogo.regiao) +
      '<br><button class="voltar" type="button" id="tiro-sair">← Salas</button>';
    var sair = document.getElementById('tiro-sair');
    if (sair && !sair.__ligado) { sair.__ligado = true; sair.addEventListener('click', sairDaSala); }
    hudPlacar.innerHTML = 'X1<br><b>Felipe ' + eu.pontos + ' × ' + rival.pontos + ' ' + rival.nome + '</b>';
    hudVida.innerHTML = 'Vida <b>' + Math.max(0, Math.round(eu.vida)) + '</b><div class="barra"><i style="width:' + Math.max(0, eu.vida) + '%"></i></div>';
    hudMunicao.innerHTML = (eu.recarregando > 0 ? 'Recarregando…' : 'Munição <b>' + eu.municao + ' / 12</b>');
  }

  /* Ganchos de teste: exercitam o código real sem depender de clique. */
  window.__aagoraTiro = {
    abrir: abrir,
    fechar: fechar,
    salas: function () { return salas.length; },
    entrarPrimeira: function () { entrarSala(salas[0]); },
    estado: function () {
      if (!jogo) return { aberto: raiz.classList.contains('aberto'), jogando: false, salas: salas.length };
      return {
        aberto: true, jogando: true, sala: jogo.sala.nome,
        x: jogo.eu.x, y: jogo.eu.y, ang: jogo.eu.ang,
        vida: jogo.eu.vida, municao: jogo.eu.municao,
        rivalVida: jogo.rival.vida, rivalNome: jogo.rival.nome, pontos: jogo.eu.pontos,
        distrito: distritoDe(jogo.eu, jogo.regiao)
      };
    },
    mirarRival: function () {
      if (!jogo) return false;
      jogo.eu.ang = Math.atan2(jogo.rival.y - jogo.eu.y, jogo.rival.x - jogo.eu.x);
      return true;
    },
    porRivalNaFrente: function () {
      if (!jogo) return false;
      jogo.rival.x = jogo.eu.x + Math.cos(jogo.eu.ang) * 3;
      jogo.rival.y = jogo.eu.y + Math.sin(jogo.eu.ang) * 3;
      if (!livre(jogo.rival.x, jogo.rival.y)) { jogo.rival.x = jogo.eu.x; jogo.rival.y = jogo.eu.y - 3; jogo.eu.ang = -Math.PI / 2; }
      return true;
    },
    atirar: atirar,
    andar: function (segundos) {
      teclas['w'] = true;
      atualizar(segundos || 0.5);
      teclas['w'] = false;
      desenhar();
    },
    desenhar: desenhar,
    sairDaSala: sairDaSala
  };
}());
