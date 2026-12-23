/* Universo Àagora — personagens como pinos transitando no mapa 2D.
   Felipe (2026-12-23 18:52): explorar informação do Universo é pelo mapa 2D —
   entrar no pino e ver onde o personagem está agora, transitando. A tela cheia
   "Encontrar no Universo" (busca/grade/detalhes/itens de cada jogo) mora na
   Wiki: /wiki/biblioteca/ — nada se perde, o pino liga direto no registro.
   Barra principal (À ▶ à esquerda, Personagens à direita) fica ACIMA do menu
   de explorar: z-index 60, acima do canvas/menu da região e do detalhe. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = [
    '#pers-btn{position:fixed;top:14px;right:14px;z-index:60;height:32px;padding:0 14px;border-radius:999px;border:1px solid #c9a22766;background:rgba(16,30,61,.85);color:#eef1f8;font:600 13px system-ui,sans-serif;cursor:pointer}',
    '#pers-btn:hover,#pers-btn[aria-pressed="true"]{color:#e8c15a;border-color:#e8c15a}',
    '#pers-mapa{position:fixed;inset:0;z-index:30;display:none;pointer-events:none}',
    '#pers-mapa.aberto{display:block}',
    '#pers-mapa .pino{position:absolute;width:44px;height:44px;margin:-38px 0 0 -22px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);border:2px solid #e8c15a;background:#101e3d;padding:0;cursor:pointer;pointer-events:auto;box-shadow:0 4px 14px rgba(0,0,0,.55)}',
    '#pers-mapa .pino img{width:100%;height:100%;object-fit:cover;border-radius:50%;transform:rotate(45deg);display:block}',
    '#pers-mapa .pino:hover,#pers-mapa .pino:focus-visible{border-color:#fff;z-index:5}',
    '#pers-mapa .pino .rot{position:absolute;left:50%;top:112%;transform:translateX(-50%) rotate(45deg);white-space:nowrap;background:rgba(4,10,24,.85);color:#eef1f8;font:600 11px system-ui,sans-serif;padding:2px 8px;border-radius:999px;opacity:0;pointer-events:none}',
    '#pers-mapa .pino:hover .rot,#pers-mapa .pino:focus-visible .rot{opacity:1}',
    '#pers-barra{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:55;display:none;gap:8px;align-items:center;background:rgba(10,20,40,.92);border:1px solid #c9a22744;border-radius:999px;padding:7px 10px;max-width:94vw;box-sizing:border-box}',
    '#pers-barra.aberto{display:flex}',
    '#pers-barra select{background:#101e3d;color:#eef1f8;border:1px solid #c9a22744;border-radius:999px;padding:7px 10px;font-size:13px}',
    '#pers-barra a{color:#e8c15a;font:600 13px system-ui,sans-serif;text-decoration:none;white-space:nowrap}',
    '#pers-barra .conta{color:#aebadd;font-size:12px;white-space:nowrap}',
    '#pers-det{position:fixed;right:14px;top:58px;z-index:50;width:min(360px,calc(100vw - 28px));max-height:calc(100vh - 140px);overflow:auto;background:rgba(10,20,40,.96);border:1px solid #c9a22766;border-radius:16px;padding:14px;box-sizing:border-box;display:none;color:#eef1f8;font-family:system-ui,sans-serif}',
    '#pers-det.aberto{display:block}',
    '#pers-det img{width:100%;max-height:220px;object-fit:cover;border-radius:12px;display:block}',
    '#pers-det h3{color:#e8c15a;margin:10px 0 2px;font-size:20px}',
    '#pers-det p{color:#dbe2f2;line-height:1.5;font-size:13px;margin:6px 0}',
    '#pers-det .fechar{float:right;width:32px;height:32px;border-radius:50%;border:1px solid #c9a22766;background:transparent;color:#eef1f8;cursor:pointer}',
    '#pers-det .links{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '#pers-det .links a{border:1px solid #c9a22766;border-radius:999px;padding:8px 12px;color:#eef1f8;text-decoration:none;font-size:13px}',
    '#pers-det .links a:hover{color:#e8c15a;border-color:#e8c15a}',
    '@media(max-width:640px){#pers-barra{flex-wrap:wrap;justify-content:center;border-radius:18px}}'
  ].join('\n');
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'pers-btn'; btn.type = 'button';
  btn.textContent = 'Personagens no mapa';
  btn.setAttribute('aria-pressed', 'false');
  document.body.appendChild(btn);

  var mapa = document.createElement('div');
  mapa.id = 'pers-mapa';
  mapa.setAttribute('aria-label', 'Personagens transitando no mapa do Universo');
  document.body.appendChild(mapa);

  var barra = document.createElement('div');
  barra.id = 'pers-barra';
  barra.innerHTML = '<select aria-label="Região dos personagens"></select>' +
    '<span class="conta" role="status"></span>' +
    '<a href="/wiki/biblioteca/?jogo=age">Buscar na Wiki do Age →</a>' +
    '<a href="/wiki/biblioteca/">Biblioteca da Wiki →</a>';
  document.body.appendChild(barra);

  var det = document.createElement('div');
  det.id = 'pers-det'; det.setAttribute('role', 'dialog');
  det.setAttribute('aria-label', 'Personagem no mapa');
  document.body.appendChild(det);

  var selRegiao = barra.querySelector('select'), conta = barra.querySelector('.conta');
  var todos = [], pinos = [], aberto = false, raf = null;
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
  function desenhar() {
    var regiao = selRegiao.value;
    var lista = todos.filter(function (p) { return !regiao || p.regiao === regiao; });
    /* No mapa, um punhado transitando por vez (legível); o resto está na Wiki. */
    var visiveis = lista.slice(0, 24);
    conta.textContent = visiveis.length + ' transitando · ' + lista.length + ' na região';
    mapa.innerHTML = '';
    pinos = visiveis.map(function (p) {
      var el = document.createElement('button');
      el.type = 'button'; el.className = 'pino';
      el.setAttribute('aria-label', p.nome + ' — ' + p.familia + ', ' + p.classe + ', em ' + p.regiao);
      el.innerHTML = '<img loading="lazy" src="' + esc(p.img) + '" alt=""><span class="rot">' +
        esc(p.nome) + ' · ' + esc(p.regiao) + '</span>';
      el.addEventListener('click', function () { abrirDetalhe(p); });
      mapa.appendChild(el);
      return { el: el, p: p, b: base(p) };
    });
    posicionar(0);
  }
  function posicionar(t) {
    pinos.forEach(function (pin) {
      var b = pin.b, a = b.fase + (reduz ? 0 : t * 0.001 * b.vel);
      pin.el.style.left = (b.x + Math.cos(a) * b.raio) + '%';
      pin.el.style.top = (b.y + Math.sin(a * 1.3) * b.raio * 0.7) + '%';
    });
  }
  function animar(t) {
    if (!aberto) return;
    posicionar(t || 0);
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
    barra.classList.toggle('aberto', aberto);
    if (!aberto) {
      det.classList.remove('aberto');
      if (raf) cancelAnimationFrame(raf);
      return;
    }
    if (!todos.length) {
      conta.textContent = 'Carregando personagens…';
      fetch('personagens.json').then(function (r) { return r.json(); }).then(function (d) {
        todos = d.personagens;
        var regioes = Array.from(new Set(todos.map(function (p) { return p.regiao; })));
        selRegiao.innerHTML = '<option value="">Todas as regiões</option>' + regioes.map(function (r) {
          return '<option>' + esc(r) + '</option>'; }).join('');
        desenhar(); animar(0);
      }).catch(function () { conta.textContent = 'Não carregou. Recarrega (Ctrl+F5).'; });
    } else { desenhar(); animar(0); }
  }
  btn.addEventListener('click', alternar);
  selRegiao.addEventListener('change', desenhar);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') det.classList.remove('aberto');
  });
}());
