/* Àagora — Mira, exploração da região inteira em primeira pessoa.
   Felipe (2026-12-24): o nome do jogo de tiro é Mira; modo de tiro em
   primeira pessoa fica só como descrição. O nome do jogo do carro
   ainda não foi definido e será pensado brasileiro, sem fechar nome
   sem deliberação dele.
   Felipe (2026-12-24 00h33): o modelo está perfeito e maravilhoso; a
   questão é garantir explorar toda a região onde a pessoa está, com o
   mapa comportando os vinte pontos onde as cartas estão distribuídas e
   os distritos interligados a partir do mapa bidimensional. Conforme a
   região, um distrito como habitação pode ser um pouco maior ou menor,
   mas a dinâmica acontece do mesmo jeito. O tiro ficou da hora, mas
   ainda muito cru: melhorar como jogo de tiro em primeira pessoa, com
   base no conteúdo, na dinâmica e na história do Àagora, inspirado na
   leitura dos clássicos do gênero, sem copiar código, mapas, armas,
   sons ou recursos proprietários de terceiros. Tudo aqui é código
   próprio desta camada: mapa gerado dos distritos, sons sintetizados
   na hora, arma e figuras desenhadas em tela. Salas e oponentes são
   fictícios neste protótipo, sem dado real e sem servidor de produção.
   O modo de carro continua separado, sem conectar os dois modos. */
(function () {
  'use strict';

  /* Cada região tem os mesmos distritos da dinâmica, com pesos
     diferentes: habitação é maior na Frente Popular e menor no
     BR-1964, o quartel pesa no BR-1964 e na Frente Nacional, o campus
     pesa na Oposição. O tamanho muda; a dinâmica, não. */
  var DISTRITOS = [
    { id: 'habitacao', nome: 'Habitação popular', cor: '#7a4a2b', textura: 'tijolo' },
    { id: 'campus', nome: 'Campus', cor: '#2e5f8a', textura: 'vidro' },
    { id: 'protesto', nome: 'Rua de protesto', cor: '#8a2e3c', textura: 'faixas' },
    { id: 'bairros', nome: 'Bairros', cor: '#4a5d23', textura: 'casas' },
    { id: 'agora', nome: 'Ágora', cor: '#c9a227', textura: 'colunas' },
    { id: 'porto', nome: 'Porto', cor: '#1f6f6b', textura: 'container' },
    { id: 'industrial', nome: 'Zona industrial', cor: '#5b4a8a', textura: 'fabrica' }
  ];
  var REGIOES = [
    { id: 'oposicao', nome: 'Oposição', pesos: [3, 4, 4, 2, 1, 2, 2], semente: 11 },
    { id: 'frente-popular', nome: 'Frente Popular', pesos: [5, 3, 3, 3, 1, 2, 1], semente: 23 },
    { id: 'br1964', nome: 'BR-1964', pesos: [2, 1, 1, 2, 1, 2, 5], semente: 37 },
    { id: 'frente-nacional', nome: 'Frente Nacional', pesos: [2, 2, 3, 2, 1, 2, 4], semente: 41 }
  ];

  /* Loadout enxuto (Felipe, 2026-12-24 17h22): três escolhas antes
     da partida, sem economia de compra por rodada. Cosmético só com
     arte das cartas quando existir; aqui é só o gesto da arma. */
  var LOADOUTS = [
    { id: 'equilibrado', nome: 'Equilibrado', desc: '12 no pente · ritmo médio', pente: 12, reserva: 48, cadencia: 0.16, dano: 1, dispersao: 1 },
    { id: 'rajada', nome: 'Rajada', desc: '18 no pente · tiro rápido, abre mais', pente: 18, reserva: 72, cadencia: 0.11, dano: 0.8, dispersao: 1.5 },
    { id: 'precisao', nome: 'Precisão', desc: '8 no pente · tiro pesado, fecha a mira', pente: 8, reserva: 40, cadencia: 0.24, dano: 1.35, dispersao: 0.55 }
  ];
  var loadoutAtual = LOADOUTS[0];

  /* ---------- Mapa da região inteira ----------
     Grade de 29 por 29: ruas interligadas a cada quatro casas e
     quarteirões de três por três entre elas. Cada quarteirão pertence
     a um distrito, sorteado com os pesos da região a partir de uma
     semente fixa, então o mapa da região é sempre o mesmo e pode ser
     aprendido. Os vinte pontos das cartas moram em cruzamentos
     espalhados pela região inteira, numerados de um a vinte, cada um
     no distrito do quarteirão vizinho. Como as ruas formam uma grade
     completa, todo ponto é alcançável a pé ou de carro: a região
     inteira é explorável, sem beco isolado. */
  var TAM = 29;
  function gerador(semente) {
    var s = semente >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function gerarMapa(regiao) {
    var rand = gerador(regiao.semente * 7919 + 13);
    var grade = [];
    var y, x;
    for (y = 0; y < TAM; y++) {
      grade.push(new Array(TAM).fill(0));
    }
    /* Quarteirões: bloco de 3x3 entre ruas, distrito pelos pesos. */
    var totalPeso = regiao.pesos.reduce(function (a, b) { return a + b; }, 0);
    var contagem = DISTRITOS.map(function () { return 0; });
    /* Cada distrito tem um centro na região e cresce ao redor dele,
       com o peso da região decidindo o tamanho: distrito contíguo,
       como no mapa bidimensional, e não quarteirão sorteado solto. */
    var centros = [[1.2, 5.2], [5.0, 1.0], [2.6, 1.8], [0.8, 3.0], [3, 3], [5.6, 5.4], [5.4, 3.2]];
    for (var by = 0; by < 7; by++) {
      for (var bx = 0; bx < 7; bx++) {
        var distrito = 0, melhorNota = -1e9;
        for (var di = 0; di < DISTRITOS.length; di++) {
          var distCentro = Math.hypot(bx - centros[di][0], by - centros[di][1]);
          var nota = regiao.pesos[di] * 1.35 - distCentro * 1.55 + rand() * 0.85;
          if (nota > melhorNota) { melhorNota = nota; distrito = di; }
        }
        /* A Ágora mora no centro de toda região. */
        if (bx === 3 && by === 3) distrito = 4;
        contagem[distrito]++;
        for (y = 0; y < 3; y++) {
          for (x = 0; x < 3; x++) {
            grade[1 + by * 4 + y][1 + bx * 4 + x] = distrito + 1;
          }
        }
      }
    }
    /* Todo distrito existe em toda região, ao menos no seu centro:
       o tamanho muda conforme a região, a dinâmica é a mesma. */
    centros.forEach(function (centro, di) {
      var bx = Math.round(centro[0]), by = Math.round(centro[1]);
      if (contagem[di] > 0) return;
      var anterior = grade[1 + by * 4][1 + bx * 4] - 1;
      if (anterior >= 0) contagem[anterior]--;
      contagem[di]++;
      for (var yy = 0; yy < 3; yy++) {
        for (var xx = 0; xx < 3; xx++) grade[1 + by * 4 + yy][1 + bx * 4 + xx] = di + 1;
      }
    });
    /* Borda fechada da região. */
    for (x = 0; x < TAM; x++) { grade[0][x] = 7; grade[TAM - 1][x] = 7; }
    for (y = 0; y < TAM; y++) { grade[y][0] = 7; grade[y][TAM - 1] = 7; }
    /* Vinte pontos das cartas em cruzamentos, espalhados pela região
       inteira em ordem de leitura com passo primo, para não enfileirar
       numa rua só. */
    var cruzamentos = [];
    for (y = 4; y < TAM - 1; y += 4) {
      for (x = 4; x < TAM - 1; x += 4) cruzamentos.push({ x: x, y: y });
    }
    var pontos = [];
    var usados = {};
    for (var n = 0; n < 20; n++) {
      var idx = (n * 11 + regiao.semente) % cruzamentos.length;
      while (usados[idx]) idx = (idx + 1) % cruzamentos.length;
      usados[idx] = true;
      var c = cruzamentos[idx];
      var vizinho = grade[c.y - 1][c.x - 1] || grade[c.y + 1][c.x + 1] || 5;
      pontos.push({
        numero: n + 1, x: c.x + 0.5, y: c.y + 0.5,
        distrito: DISTRITOS[vizinho - 1].nome, visitado: false
      });
    }
    return { grade: grade, pontos: pontos, contagem: contagem };
  }
  /* Mira é X1 do lugar (Felipe, 2026-12-24 17h38): sem tela de
     introdução nem salas, só pelo explorar; o mapa do X1 é o mapa
     daquele lugar e o tiro precisa de paredes e cobertura legível:
     elevações como auditório, bancos, árvores e cercas. Cada espaço
     de cada distrito tem o seu desenho; região muito grande, pelo
     tamanho da proporção para preencher o cenário 2D, vira dois
     distritos em um ou duas praças em um. Oficina customizável como
     referência de gênero apenas, sem copiar nada de terceiro. */
  function coberturasDoLugar(regiao, mapa) {
    var lista = [];
    function por(tipo, x, y, raio, altura, rotulo) {
      lista.push({ tipo: tipo, x: x, y: y, raio: raio, altura: altura, rotulo: rotulo });
    }
    /* Praça única da Ágora: auditório em degraus ao norte, bancos,
       árvores para se esconder atrás, cercas e parede baixa. */
    por('auditorio', 14.5, 12.5, 0.55, 1.1, 'Auditório da praça');
    por('parede', 12.5, 14.5, 0.45, 1.0, 'Parede da praça');
    por('parede', 16.5, 14.5, 0.45, 1.0, 'Parede da praça');
    por('banco', 13.6, 15.4, 0.34, 0.62, 'Banco');
    por('banco', 15.4, 13.6, 0.34, 0.62, 'Banco');
    por('arvore', 13.5, 13.5, 0.3, 1.4, 'Árvore');
    por('arvore', 15.5, 15.5, 0.3, 1.4, 'Árvore');
    por('cerca', 14.5, 16.5, 0.42, 0.8, 'Cerca');
    por('cerca', 12.5, 16.5, 0.42, 0.8, 'Cerca');
    /* Exceção de proporção: distrito que ocupa muito da região ganha
       um segundo espaço do mesmo distrito, duas praças em um, para
       preencher o cenário sem esvaziar o mapa. */
    var grande = mapa.contagem.some(function (c) { return c >= 9; });
    if (grande) {
      por('auditorio', 8.5, 20.5, 0.55, 1.1, 'Segundo espaço do distrito');
      por('banco', 9.4, 21.4, 0.34, 0.62, 'Banco');
      por('arvore', 7.5, 21.5, 0.3, 1.4, 'Árvore');
      por('cerca', 8.5, 22.5, 0.42, 0.8, 'Cerca');
    }
    return { lista: lista, duasPracas: grande, lugar: 'Praça da Ágora · ' + regiao.nome };
  }
  var mapas = REGIOES.map(gerarMapa);

  /* Prova de exploração: busca em largura pelas ruas a partir do
     nascimento; todo ponto e todo cruzamento precisam ser alcançados. */
  function alcancaveis(mapa) {
    var visto = {}, fila = [[4, TAM - 5]];
    visto[fila[0][1] * TAM + fila[0][0]] = true;
    while (fila.length) {
      var atual = fila.shift();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = atual[0] + d[0], ny = atual[1] + d[1];
        if (nx < 0 || ny < 0 || nx >= TAM || ny >= TAM) return;
        if (mapa.grade[ny][nx] !== 0 || visto[ny * TAM + nx]) return;
        visto[ny * TAM + nx] = true;
        fila.push([nx, ny]);
      });
    }
    return visto;
  }
  function caminho(mapa, deX, deY, paraX, paraY) {
    var inicio = [Math.floor(deX), Math.floor(deY)];
    var fim = [Math.floor(paraX), Math.floor(paraY)];
    var pai = {}, fila = [inicio];
    pai[inicio[1] * TAM + inicio[0]] = null;
    while (fila.length) {
      var atual = fila.shift();
      if (atual[0] === fim[0] && atual[1] === fim[1]) break;
      var vizinhos = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var i = 0; i < vizinhos.length; i++) {
        var nx = atual[0] + vizinhos[i][0], ny = atual[1] + vizinhos[i][1];
        if (nx < 0 || ny < 0 || nx >= TAM || ny >= TAM) continue;
        if (mapa.grade[ny][nx] !== 0 || (ny * TAM + nx) in pai) continue;
        pai[ny * TAM + nx] = atual;
        fila.push([nx, ny]);
      }
    }
    if (!((fim[1] * TAM + fim[0]) in pai)) return [];
    var rota = [], no = fim;
    while (no) { rota.unshift({ x: no[0] + 0.5, y: no[1] + 0.5 }); no = pai[no[1] * TAM + no[0]]; }
    return rota;
  }

  /* ---------- Tela do Mira: só pelo explorar ----------
     Identidade única do portal (Felipe, 2026-12-25 10h58): fundo
     #040a18, painel #0a1428, botão #101e3d, fio dourado fino
     #c9a227 com realce #e8c15a e texto #eef1f8, tudo sólido.
     Transparência e cor viva ficam no cenário do jogo, não nas
     barras, janelas e botões. Voltar ao explorar é globozinho
     circular de 32px, sem texto, no mesmo botão dos outros. */
  var css = document.createElement('style');
  css.textContent = [
    '#tiro-btn{position:fixed;top:14px;right:54px;z-index:60;width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;border-radius:50%;display:none;place-items:center;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;cursor:pointer;padding:0}',
    '#tiro-btn:hover,#tiro-btn:focus-visible{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#tiro-btn svg{width:16px;height:16px;display:block}',
    '#tiro{position:fixed;inset:0;z-index:70;display:none;background:#040a18;color:#eef1f8;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
    '#tiro.aberto{display:block}',
    '#tiro .salas{height:100%;overflow:auto;padding:28px clamp(16px,5vw,64px);box-sizing:border-box;background:#040a18}',
    '#tiro .topo{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '#tiro h2{margin:0;font-size:clamp(24px,4vw,38px);letter-spacing:.06em;color:#e8c15a}',
    '#tiro .sub{color:rgba(238,241,248,.75);margin:8px 0 22px;font-size:15px;line-height:1.5;max-width:760px}',
    '#tiro .eu{display:inline-flex;align-items:center;gap:8px;border:1px solid #c9a227;background:#0a1428;border-radius:999px;padding:5px 12px 5px 6px;font-size:13px;color:#eef1f8}',
    '#tiro .eu b{width:24px;height:24px;border-radius:50%;background:#c9a227;color:#101e3d;display:grid;place-items:center;font-size:13px}',
    '#tiro .loadout{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}'+
    '#tiro .loadout button{border:1px solid #c9a227;background:#101e3d;color:#eef1f8;border-radius:14px;padding:10px 14px;cursor:pointer;text-align:left;font-size:13px;line-height:1.4}'+
    '#tiro .loadout button.ativo{border-color:#e8c15a;color:#eef1f8;box-shadow:0 0 0 1px #e8c15a inset}'+
    '#tiro .loadout b{color:#e8c15a;display:block;font-size:14px}'+
    '#tiro .revanche{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);display:none;gap:10px;align-items:center;z-index:5}'+
    '#tiro .revanche button{border:1px solid #e8c15a;background:#c9a227;color:#101e3d;border-radius:999px;padding:12px 22px;font-weight:700;cursor:pointer;font-size:15px}'+
    '#tiro .revanche button.voltar{background:#101e3d;color:#eef1f8}'+
    '#tiro .signos{position:absolute;right:14px;top:86px;display:none;flex-direction:column;gap:8px;z-index:5}'+
    '#tiro .signos button{width:46px;height:46px;border-radius:50%;border:1px solid #c9a227;background:#101e3d;color:#e8c15a;font-size:19px;cursor:pointer}'+
    '#tiro .signos button.ativo{background:#c9a227;color:#101e3d}'+
    '#tiro .signos button:hover{border-color:#e8c15a;color:#eef1f8}'+
    '#tiro .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}',
    '#tiro .sala{background:#0a1428;border:1px solid #c9a227;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:6px}',
    '#tiro .sala:hover{border-color:#e8c15a}',
    '#tiro .sala h3{margin:0;font-size:18px}',
    '#tiro .sala p{margin:0;color:rgba(238,241,248,.75);font-size:13px;line-height:1.45}',
    '#tiro .sala .mapa{color:#e8c15a;font-weight:600}',
    '#tiro .sala canvas{width:100%;height:auto;border-radius:10px;border:1px solid #c9a227;background:#0a1428}',
    '#tiro button.acao{margin-top:auto;background:#c9a227;color:#101e3d;border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;font-size:14px}',
    '#tiro button.acao:hover{background:#e8c15a}',
    '#tiro button.voltar{background:#101e3d;color:#eef1f8;border:1px solid #c9a227;border-radius:999px;padding:8px 16px;cursor:pointer;font-size:14px}',
    '#tiro button.voltar:hover{color:#e8c15a;border-color:#e8c15a}',
    '#tiro button.voltar-globo{width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;border-radius:50%;display:inline-grid;place-items:center;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;cursor:pointer;padding:0;vertical-align:middle}',
    '#tiro button.voltar-globo:hover,#tiro button.voltar-globo:focus-visible{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#tiro button.voltar-globo svg{width:16px;height:16px;display:block}',
    '#tiro .hud .onde button.voltar-globo{margin-top:6px}',
    '#tiro .criar{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0 6px;align-items:center}',
    '#tiro .criar input{background:#0a1428;border:1px solid #c9a227;border-radius:999px;color:#eef1f8;padding:10px 16px;font-size:14px;min-width:min(280px,80vw)}',
    '#tiro .criar select{background:#0a1428;border:1px solid #c9a227;border-radius:999px;color:#eef1f8;padding:10px 14px;font-size:14px}',
    '#tiro .jogo{position:absolute;inset:0;display:none}',
    '#tiro .jogo.ativo{display:block}',
    '#tiro .jogo>canvas{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}',
    '#tiro .hud{position:absolute;inset:0;pointer-events:none;font-size:14px}',
    '#tiro .hud .caixa{position:absolute;background:#0a1428;border:1px solid #c9a227;border-radius:12px;padding:8px 12px;line-height:1.45}',
    '#tiro .hud .onde{top:14px;left:14px}',
    '#tiro .hud .placar{top:14px;right:14px;text-align:right}',
    '#tiro .hud .vida{left:14px;bottom:14px;min-width:160px}',
    '#tiro .hud .municao{right:14px;bottom:14px;text-align:right}',
    '#tiro .hud .dica{left:50%;bottom:14px;transform:translateX(-50%);color:rgba(238,241,248,.75);white-space:nowrap;font-size:12.5px}',
    '#tiro .hud .barra{height:8px;background:#101e3d;border-radius:999px;overflow:hidden;margin-top:5px}',
    '#tiro .hud .barra i{display:block;height:100%;background:#e8c15a;border-radius:999px}',
    '#tiro .hud .barra.folego i{background:#7fc7a5}',
    '#tiro .hud button{pointer-events:auto}',
    '#tiro .toque{position:absolute;left:50%;bottom:78px;transform:translateX(-50%);display:none;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;width:max-content;max-width:min(580px,96vw);pointer-events:none}',
    '#tiro .toque button{pointer-events:auto;min-width:52px;min-height:52px;border-radius:50%;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;font-size:15px;font-weight:700;touch-action:none}',
    '#tiro .toque button:active,#tiro .toque button.ativo{background:#c9a227;color:#101e3d}',
    '#tiro .toque .rotulo{min-width:58px;padding:0 10px;border-radius:999px;font-size:12px}',
    '#tiro .toque .fogo{min-width:68px;min-height:68px;background:rgba(138,46,60,.85)}',
    '@media (max-width:700px),(pointer:coarse){#tiro .hud .dica{display:none}#tiro .toque{display:flex}}'
  ].join('\n');
  document.head.appendChild(css);

  var botao = document.createElement('button');
  botao.id = 'tiro-btn';
  botao.type = 'button';
  botao.title = 'Mira — modo de tiro em primeira pessoa';
  botao.setAttribute('aria-label', 'Mira, modo de tiro em primeira pessoa');
  botao.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="5.5"/><path d="M12 3.5v3.5M12 17v3.5M3.5 12H7M17 12h3.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>';
  document.body.appendChild(botao);

  /* Felipe (2026-12-24): o ícone do carro é só o botão de verdade do
     Universo, desenhado pelo próprio jogo do lado direito, junto da
     Mira e dos personagens. A camada duplicada que desenhava outro
     carro por cima saiu, porque ela aparecia embaixo e atrás,
     sobreposta aos ícones do Explorar e do Mira. Enquanto o mundo
     carrega e na tela de clicar para entrar, nem Mira nem carro
     aparecem: o jogo publica "pronto" só depois da abertura. */
  function mundoCarregou() {
    return !document.getElementById('carregando');
  }
  function globoPronto() {
    var u = window.__aagoraUniverso;
    return mundoCarregou() && !!(u && u.pronto);
  }
  setInterval(function () {
    botao.style.display = globoPronto() ? 'grid' : 'none';
  }, 250);

  var GLOBO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.5 12h17M5.2 7h13.6M5.2 17h13.6"/></svg>';
  var raiz = document.createElement('div');
  raiz.id = 'tiro';
  raiz.setAttribute('role', 'dialog');
  raiz.setAttribute('aria-label', 'Mira, modo de tiro em primeira pessoa');
  /* Sem introdução nem salas (Felipe 17h38): Mira só pelo explorar. */
  raiz.innerHTML =
    '<div class="jogo"><canvas></canvas><div class="revanche"><button type="button" data-acao="revanche">Revanche em um clique</button><button type="button" class="voltar" data-acao="andar-de-novo">Voltar a andar</button><button type="button" class="voltar-globo" data-acao="salas" title="Voltar ao explorar" aria-label="Voltar ao explorar">' + GLOBO_SVG + '</button></div>' +
    '<div class="signos" aria-label="Procurar X1 andando">' +
      '<button type="button" data-signo="procurar" title="Procurando X1 (X)">⚔</button>' +
      '<button type="button" data-signo="convidar" title="Convidar quem está perto (E)">✉</button>' +
      '<button type="button" data-signo="aceitar" title="Aceitar convite (Enter)" style="display:none">✓</button>' +
      '<button type="button" data-signo="loadout" title="Trocar loadout (L)">◐</button>' +
      '<button type="button" data-signo="party" title="Party na praça — modo couple vem depois (P)">👥</button></div><div class="hud">' +
      '<div class="caixa onde"></div><div class="caixa placar"></div>' +
      '<div class="caixa vida"></div><div class="caixa municao"></div>' +
      '<div class="caixa dica">W A S D anda · Shift corre · Espaço pula · C agacha · mouse mira · clique atira, segure para sequência · botão direito mira fina · R recarrega · Esc sai</div>' +
      '<div class="toque" aria-label="Controles de toque">' +
      '<button type="button" data-tecla="a" aria-label="Andar para a esquerda">◀</button>' +
      '<button type="button" data-tecla="w" aria-label="Andar para a frente">▲</button>' +
      '<button type="button" data-tecla="s" aria-label="Andar para trás">▼</button>' +
      '<button type="button" data-tecla="d" aria-label="Andar para a direita">▶</button>' +
      '<button type="button" class="rotulo" data-tecla="shift" aria-label="Segurar para correr">Correr</button>' +
      '<button type="button" class="rotulo" data-acao-toque="mira-fina" aria-label="Ligar ou desligar a mira fina">Mira</button>' +
      '<button type="button" class="fogo" data-acao-toque="atirar">Atirar</button>' +
      '<button type="button" data-acao-toque="recarregar" aria-label="Recarregar">R</button></div>' +
    '</div></div>';
  document.body.appendChild(raiz);

  var caixaRevanche = raiz.querySelector('.revanche');
  caixaRevanche.querySelector('[data-acao="revanche"]').addEventListener('click', function () {
    if (jogo) entrarSala(jogo.sala); /* revanche sem voltar ao menu */
  });
  caixaRevanche.querySelector('[data-acao="salas"]').addEventListener('click', sairDaSala);
  caixaRevanche.querySelector('[data-acao="andar-de-novo"]').addEventListener('click', function () { voltarAndar(); });
  var caixaSignos = raiz.querySelector('.signos');
  var botaoProcurar = caixaSignos.querySelector('[data-signo="procurar"]');
  var botaoConvidar = caixaSignos.querySelector('[data-signo="convidar"]');
  var botaoAceitar = caixaSignos.querySelector('[data-signo="aceitar"]');
  botaoProcurar.addEventListener('click', function () { anunciarX1(); });
  botaoConvidar.addEventListener('click', function () { convidarPerto(); });
  botaoAceitar.addEventListener('click', function () { aceitarConvite(); });
  caixaSignos.querySelector('[data-signo="loadout"]').addEventListener('click', function () { trocarLoadout(); });
  caixaSignos.querySelector('[data-signo="party"]').addEventListener('click', function () { partyNaPraca(); });
  function trocarLoadout() {
    var i = LOADOUTS.indexOf(loadoutAtual);
    loadoutAtual = LOADOUTS[(i + 1) % LOADOUTS.length];
    if (jogo) { jogo.aviso = '◐ Loadout ' + loadoutAtual.nome + ' · ' + loadoutAtual.desc; jogo.avisoEm = 2.4;
      jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva; }
    return loadoutAtual.id;
  }
  /* Party na praça é desenho para o modo couple futuro (X3/X5
     depois); hoje o X1 é só de duas pessoas, dito sem fingir. */
  function partyNaPraca() {
    if (!jogo) return false;
    jogo.aviso = '👥 Party do modo couple vem depois. Hoje o Mira é X1: junte na praça e convide ⚔';
    jogo.avisoEm = 3.4;
    return jogo.party.estado;
  }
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

  /* ---------- Som sintetizado, sem arquivo de terceiro ---------- */
  var audio = null;
  function som(tipo) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var t = audio.currentTime;
      var osc = audio.createOscillator(), ganho = audio.createGain();
      osc.connect(ganho); ganho.connect(audio.destination);
      if (tipo === 'tiro') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
        ganho.gain.setValueAtTime(0.16, t);
        ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.start(t); osc.stop(t + 0.15);
      } else if (tipo === 'acerto') {
        osc.type = 'sine'; osc.frequency.value = 880;
        ganho.gain.setValueAtTime(0.08, t);
        ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.start(t); osc.stop(t + 0.1);
      } else if (tipo === 'dano') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.16);
        ganho.gain.setValueAtTime(0.1, t);
        ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.start(t); osc.stop(t + 0.19);
      } else {
        osc.type = 'triangle'; osc.frequency.value = 320;
        ganho.gain.setValueAtTime(0.06, t);
        ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.start(t); osc.stop(t + 0.17);
      }
    } catch (e) { /* sem som, o jogo continua */ }
  }

  /* ---------- Partida ---------- */
  var jogo = null;
  var teclas = {};
  var raf = 0;
  var META = 5;

  function livre(mapa, x, y) {
    var cx = Math.floor(x), cy = Math.floor(y);
    if (cx < 0 || cy < 0 || cx >= TAM || cy >= TAM) return false;
    if (mapa.grade[cy][cx] !== 0) return false;
    if (jogo && jogo.coberturas) {
      for (var i = 0; i < jogo.coberturas.length; i++) {
        var c = jogo.coberturas[i];
        if (Math.hypot(x - c.x, y - c.y) < c.raio * 0.72) return false;
      }
    }
    return true;
  }
  /* Cobertura bloqueia o tiro conforme a altura: banco protege
     agachado, cerca protege o corpo, árvore, parede e auditório
     tapam a linha inteira. */
  function coberturaBloqueia(a, b) {
    if (!jogo || !jogo.coberturas) return null;
    var alturaA = a.agachado ? 0.55 : 1.0;
    var alturaB = b.agachado ? 0.55 : 1.0;
    var linha = Math.min(alturaA, alturaB);
    for (var i = 0; i < jogo.coberturas.length; i++) {
      var c = jogo.coberturas[i];
      if (c.altura < linha) continue;
      var dx = b.x - a.x, dy = b.y - a.y;
      var comp2 = dx * dx + dy * dy || 1;
      var t = Math.max(0.08, Math.min(0.92, ((c.x - a.x) * dx + (c.y - a.y) * dy) / comp2));
      var px = a.x + dx * t, py = a.y + dy * t;
      if (Math.hypot(c.x - px, c.y - py) < c.raio) return c;
    }
    return null;
  }
  /* Colisão por eixo com o mesmo raio de corpo nos dois eixos e em
     subpassos curtos: encostar na parede desliza ao longo dela em vez
     de prender no canto, e nenhum passo atravessa um quarteirão. */
  function tentarMover(p, dx, dy) {
    var mapa = jogo.mapa, raioCorpo = 0.22;
    var inicioX = p.x, inicioY = p.y;
    var passos = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.06));
    var passoX = dx / passos, passoY = dy / passos;
    for (var i = 0; i < passos; i++) {
      if (passoX !== 0 &&
          livre(mapa, p.x + passoX + Math.sign(passoX) * raioCorpo, p.y - raioCorpo) &&
          livre(mapa, p.x + passoX + Math.sign(passoX) * raioCorpo, p.y) &&
          livre(mapa, p.x + passoX + Math.sign(passoX) * raioCorpo, p.y + raioCorpo)) p.x += passoX;
      if (passoY !== 0 &&
          livre(mapa, p.x - raioCorpo, p.y + passoY + Math.sign(passoY) * raioCorpo) &&
          livre(mapa, p.x, p.y + passoY + Math.sign(passoY) * raioCorpo) &&
          livre(mapa, p.x + raioCorpo, p.y + passoY + Math.sign(passoY) * raioCorpo)) p.y += passoY;
    }
    return { dx: p.x - inicioX, dy: p.y - inicioY };
  }
  function distritoDe(p) {
    var melhor = null, menor = 1e9;
    for (var y = Math.max(0, Math.floor(p.y) - 2); y <= Math.min(TAM - 1, Math.floor(p.y) + 2); y++) {
      for (var x = Math.max(0, Math.floor(p.x) - 2); x <= Math.min(TAM - 1, Math.floor(p.x) + 2); x++) {
        var tipo = jogo.mapa.grade[y][x];
        if (!tipo) continue;
        var d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
        if (d < menor) { menor = d; melhor = DISTRITOS[tipo - 1].nome; }
      }
    }
    return melhor || 'Ágora';
  }
  function nascimento(lado) {
    return lado === 0
      ? { x: 4.5, y: TAM - 4.5, ang: -Math.PI / 2 }
      : { x: TAM - 4.5, y: 4.5, ang: Math.PI / 2 };
  }

  /* Andando armado (Felipe, 2026-12-24 17h35): explorar a região a
     pé com a arma no bolso, todo mundo sabendo que está armado,
     chegar na praça única, anunciar procurando X1, convidar quem
     está perto e aceitar convite; o X1 começa onde os dois estão e
     ao fim volta a andar. Presença fictícia de teste. */
  var PRACA = { x: 14.5, y: 14.5 }; /* Ágora, centro de toda região */
  function presencasDaPraca() {
    var nomes = ['Marina', 'Rafael', 'Luiza', 'Tomás', 'Beatriz', 'Caio', 'Duda', 'Enzo'];
    /* Ruas do contorno da Ágora: x ou y em rua (múltiplo de 4 + 0,5),
       espalhados pelos cantos e meios para não enfileirar na vista. */
    var lugares = [[12.5, 12.5], [16.5, 12.5], [16.5, 16.5], [12.5, 16.5],
                   [16.5, 14.5], [14.5, 12.5], [14.5, 16.5], [12.5, 14.5]];
    return nomes.map(function (nome, i) {
      return { nome: nome, letra: nome.charAt(0), x: lugares[i][0], y: lugares[i][1],
               armado: true, procurando: i % 3 === 0, fase: i * 1.7 };
    });
  }
  function entrarExploracao(indiceRegiao) {
    entrarSala({ nome: 'Andando armado', regiao: indiceRegiao || 0, distrito: 'Ágora', rival: 'Marina' },
      { explorando: true });
  }
  function entrarSala(sala, opcoes) {
    opcoes = opcoes || {};
    var regiao = REGIOES[sala.regiao];
    var mapa = gerarMapa(regiao); /* pontos visitados zeram por partida */
    var eu0 = opcoes.explorando ? { x: 12.5, y: 24.5, ang: -Math.PI / 2 } : nascimento(0);
    var rival0 = nascimento(1);
    jogo = {
      sala: sala, regiao: regiao, mapa: mapa,
      modo: opcoes.explorando ? 'explorando' : 'x1',
      presencas: presencasDaPraca(), procurando: false,
      coberturas: coberturasDoLugar(regiao, mapa).lista,
      duasPracas: coberturasDoLugar(regiao, mapa).duasPracas,
      lugar: coberturasDoLugar(regiao, mapa).lugar,
      party: { estado: 'futuro', membros: [] },
      convite: null, conviteEm: 0, anuncioEm: 0,
      eu: { x: eu0.x, y: eu0.y, ang: eu0.ang, inclinacao: 0, altura: 0, velAltura: 0,
            vida: 100, municao: loadoutAtual.pente, reserva: loadoutAtual.reserva, recarregando: 0, recuo: 0, clarão: 0,
            pontos: 0, folego: 1, balanco: 0, miraFina: false, danoEm: 0, acertoEm: 0, renasceEm: 0,
            velX: 0, velY: 0, velocidade: 0, correndo: false, agachado: false, agachadoSuave: 0,
            dispersao: 0.004, dispersaoTiro: 0, dispersaoEm: 0, cadenciaEm: 0, gatilho: false,
            recuoMira: 0, mouseRestoAng: 0, mouseRestoIncl: 0,
            noChao: true, coyoteEm: 0.1, puloBufferEm: 0, pouso: 0,
            exausto: false, folegoAtraso: 0, danoDirecao: 0, danoDirecaoEm: 0, ultimoDano: 0 },
      rival: { x: rival0.x, y: rival0.y, vida: 100, nome: sala.rival || 'Marina',
               letra: (sala.rival || 'Marina').charAt(0), pontos: 0, tiroEm: 2.2,
               rota: [], passoRota: 0, repensaEm: 0, renasceEm: 0, clarão: 0,
               querAndar: false, janelaEm: 0, janelaX: rival0.x, janelaY: rival0.y, destravas: 0 },
      aviso: opcoes.explorando
        ? 'Arma no bolso. Ande até a praça ⚔ e procure um X1.'
        : 'X1 no mapa do lugar, loadout ' + loadoutAtual.nome + '. Primeiro a ' + META + ' pontos vence.',
      avisoEm: 3.4, tempo: 0, distritoAtual: '', visitados: 0, fim: false,
      tracadores: [], registro: []
    };
    caixaRevanche.style.display = 'none';
    caixaSignos.style.display = jogo.modo === 'explorando' ? 'flex' : 'none';
    botaoAceitar.style.display = 'none';
    if (botaoProcurar.classList) botaoProcurar.classList.remove('ativo');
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
  function presencaPerto(raio) {
    if (!jogo) return null;
    var melhor = null, menor = raio || 4.5;
    jogo.presencas.forEach(function (p) {
      var d = Math.hypot(p.x - jogo.eu.x, p.y - jogo.eu.y);
      if (d < menor) { menor = d; melhor = p; }
    });
    return melhor;
  }
  function anunciarX1() {
    if (!jogo || jogo.modo !== 'explorando') return false;
    jogo.procurando = !jogo.procurando;
    jogo.anuncioEm = jogo.procurando ? 2.5 : 0;
    if (botaoProcurar.classList) botaoProcurar.classList.toggle('ativo', jogo.procurando);
    jogo.aviso = jogo.procurando ? '⚔ Procurando X1…' : 'Parou de procurar X1.';
    jogo.avisoEm = 2.2;
    return jogo.procurando;
  }
  function convidarPerto() {
    if (!jogo || jogo.modo !== 'explorando') return false;
    var p = presencaPerto(4.5);
    if (!p) { jogo.aviso = 'Ninguém perto. Chegue na praça ⚔.'; jogo.avisoEm = 2.2; return false; }
    jogo.aviso = '✉ Convite enviado para ' + p.nome + '…';
    jogo.avisoEm = 2.2;
    jogo.convite = { de: p, meu: true, em: 1.6 };
    return true;
  }
  function aceitarConvite() {
    if (!jogo || jogo.modo !== 'explorando' || !jogo.convite) return false;
    var p = jogo.convite.de;
    jogo.convite = null;
    botaoAceitar.style.display = 'none';
    comecarX1NaPraca(p);
    return true;
  }
  function comecarX1NaPraca(p) {
    jogo.modo = 'x1';
    jogo.procurando = false;
    jogo.rival.nome = p.nome;
    jogo.rival.letra = p.letra;
    jogo.rival.x = p.x; jogo.rival.y = p.y;
    jogo.rival.vida = 100; jogo.rival.pontos = 0; jogo.rival.rota = [];
    jogo.rival.renasceEm = 0; jogo.rival.tiroEm = 2.2;
    jogo.eu.vida = 100; jogo.eu.pontos = 0;
    jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva;
    jogo.fim = false;
    jogo.presencas = jogo.presencas.filter(function (q) { return q !== p; });
    caixaSignos.style.display = 'none';
    caixaRevanche.style.display = 'none';
    jogo.aviso = '⚔ X1 com ' + p.nome + ', onde vocês estão. Primeiro a ' + META + ' pontos.';
    jogo.avisoEm = 3.2;
    som('ponto');
  }
  function voltarAndar() {
    if (!jogo) return false;
    jogo.modo = 'explorando';
    jogo.fim = false;
    jogo.procurando = false;
    jogo.convite = null;
    jogo.eu.vida = 100; jogo.eu.gatilho = false; jogo.eu.miraFina = false;
    jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva;
    jogo.presencas = presencasDaPraca();
    caixaRevanche.style.display = 'none';
    caixaSignos.style.display = 'flex';
    botaoAceitar.style.display = 'none';
    if (botaoProcurar.classList) botaoProcurar.classList.remove('ativo');
    jogo.aviso = 'Arma no bolso. Andando de novo ⚔';
    jogo.avisoEm = 2.6;
    return true;
  }
  function sairDaSala() {
    caixaRevanche.style.display = 'none';
    caixaSignos.style.display = 'none';
    jogo = null;
    cancelAnimationFrame(raf);
    if (document.exitPointerLock) document.exitPointerLock();
    telaJogo.classList.remove('ativo');
    raiz.classList.remove('aberto');
  }
  function fechar() {
    sairDaSala();
    raiz.classList.remove('aberto');
  }
  function abrir() {
    raiz.classList.add('aberto');
    entrarExploracao(0); /* só pelo explorar, sem introdução */
  }
  botao.addEventListener('click', abrir);
  /* Acesso direto da barra principal do cliente (Felipe, 2026-12-24):
     o cliente é a interface da rede social com acesso a tudo, então
     Mira e carro moram na barra dele e chegam aqui pelo endereço.
     Personagens no mapa não entram no cliente: são só do Universo. */
  if (location.hash === '#mira') {
    var esperaMira = setInterval(function () {
      if (globoPronto()) { clearInterval(esperaMira); abrir(); }
    }, 300);
  }
  if (location.hash === '#carro') {
    var esperaCarro = setInterval(function () {
      if (!globoPronto()) return;
      clearInterval(esperaCarro);
      var tela = document.getElementById('canvas');
      if (!tela) return;
      /* A carruzinha mora do lado direito, fechando a fileira com
         personagens e Mira: o clique cai no centro dela. */
      ['pointerdown', 'pointerup', 'click'].forEach(function (tipo) {
        tela.dispatchEvent(new PointerEvent(tipo, {
          bubbles: true, clientX: window.innerWidth - 110, clientY: 30,
          pointerId: 1, isPrimary: true
        }));
      });
    }, 300);
  }

  function ajustarCanvas() {
    var dpr = Math.min(1.75, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', function () { if (jogo) ajustarCanvas(); });

  document.addEventListener('keydown', function (e) {
    if (!raiz.classList.contains('aberto')) return;
    if (e.key === 'Escape') { fechar(); return; }
    teclas[e.key.toLowerCase()] = true;
    if (jogo && (e.key === 'r' || e.key === 'R') && !e.repeat) recarregar();
    if (jogo && jogo.modo === 'explorando' && !e.repeat) {
      if (e.key === 'x' || e.key === 'X') anunciarX1();
      if (e.key === 'e' || e.key === 'E') convidarPerto();
      if (e.key === 'Enter') aceitarConvite();
      if (e.key === 'l' || e.key === 'L') trocarLoadout();
      if (e.key === 'p' || e.key === 'P') partyNaPraca();
    }
    if (jogo && e.key === ' ') { if (!e.repeat) pular(); e.preventDefault(); }
    if (jogo && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(e.key.toLowerCase()) >= 0) e.preventDefault();
  });
  document.addEventListener('keyup', function (e) { teclas[e.key.toLowerCase()] = false; });

  /* Mouse e toque: clique trava o ponteiro para mirar como nos
     clássicos, sem disparar nesse clique de trava; já travado,
     apertar atira e segurar atira em sequência na cadência. Arrastar
     sem trava e arrastar o dedo no celular miram do mesmo jeito,
     com sensibilidade menor na mira fina, limite por evento para um
     salto do sensor não girar a câmera de uma vez e uma suavização
     leve: a maior parte entra na hora e o resto escoa em poucos
     quadros, sem atraso perceptível. */
  var arrasto = null;
  var travaIndisponivel = false;
  var botaoToqueMira = null;
  var botaoToqueCorrer = null;
  function limitar(valor, teto) { return Math.max(-teto, Math.min(teto, valor || 0)); }
  function aplicarMouse(dx, dy, modo) {
    if (!jogo) return null;
    var eu = jogo.eu;
    var sensX = modo === 'travado' ? 0.0024 : (modo === 'toque' ? 0.0042 : 0.005);
    var sensY = modo === 'travado' ? 0.002 : (modo === 'toque' ? 0.003 : 0.0035);
    var teto = modo === 'travado' ? 90 : 70;
    var fator = eu.miraFina ? 0.55 : 1;
    var deltaAng = limitar(dx, teto) * sensX * fator;
    var deltaIncl = -limitar(dy, teto) * sensY * fator;
    eu.ang += deltaAng * 0.65;
    eu.mouseRestoAng += deltaAng * 0.35;
    eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao + deltaIncl * 0.65));
    eu.mouseRestoIncl += deltaIncl * 0.35;
    return { deltaAng: deltaAng, deltaIncl: deltaIncl };
  }
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('pointerdown', function (e) {
    if (!jogo) return;
    if (e.button === 2) { jogo.eu.miraFina = true; return; }
    if (e.button !== 0) return;
    arrasto = { x: e.clientX, y: e.clientY, moveu: 0, travado: document.pointerLockElement === canvas };
    if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    if (arrasto.travado) {
      jogo.eu.gatilho = true;
      atirar();
    } else if (e.pointerType === 'mouse' && canvas.requestPointerLock && !travaIndisponivel) {
      /* Este clique só trava o ponteiro: não atira nem segura o gatilho. */
      var pedido = canvas.requestPointerLock();
      if (pedido && pedido.catch) pedido.catch(function () { travaIndisponivel = true; });
    } else if (e.pointerType === 'mouse') {
      /* Sem trava disponível, o clique volta a ser tiro direto. */
      jogo.eu.gatilho = true;
      atirar();
    }
    /* No toque, arrastar no canvas só mira; atirar é o botão Atirar. */
  });
  document.addEventListener('mousemove', function (e) {
    if (!jogo || document.pointerLockElement !== canvas) return;
    aplicarMouse(e.movementX, e.movementY, 'travado');
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!arrasto || !jogo || document.pointerLockElement === canvas) return;
    var dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    arrasto.moveu += Math.abs(dx) + Math.abs(dy);
    aplicarMouse(dx, dy, e.pointerType === 'touch' ? 'toque' : 'arrasto');
    arrasto.x = e.clientX; arrasto.y = e.clientY;
  });
  canvas.addEventListener('pointerup', function (e) {
    if (e.button === 2) { if (jogo) jogo.eu.miraFina = false; return; }
    if (jogo) jogo.eu.gatilho = false;
    arrasto = null;
  });
  canvas.addEventListener('pointercancel', function () {
    if (jogo) jogo.eu.gatilho = false;
    arrasto = null;
  });
  document.addEventListener('pointerlockchange', function () {
    if (document.pointerLockElement !== canvas && jogo) jogo.eu.gatilho = false;
  });
  window.addEventListener('blur', function () {
    teclas = {}; arrasto = null;
    if (jogo) jogo.eu.gatilho = false;
  });
  Array.prototype.forEach.call(raiz.querySelectorAll('[data-tecla]'), function (b) {
    var tecla = b.getAttribute('data-tecla');
    if (tecla === 'shift') botaoToqueCorrer = b;
    var soltar = function (e) {
      e.preventDefault(); teclas[tecla] = false;
      if (b.classList) b.classList.remove('ativo');
    };
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); teclas[tecla] = true;
      if (b.classList) b.classList.add('ativo');
    });
    b.addEventListener('pointerup', soltar);
    b.addEventListener('pointercancel', soltar);
    b.addEventListener('pointerleave', soltar);
  });
  Array.prototype.forEach.call(raiz.querySelectorAll('[data-acao-toque]'), function (b) {
    var acao = b.getAttribute('data-acao-toque');
    if (acao === 'mira-fina') botaoToqueMira = b;
    if (acao === 'atirar') {
      var soltarFogo = function (e) {
        e.preventDefault();
        if (jogo) jogo.eu.gatilho = false;
        if (b.classList) b.classList.remove('ativo');
      };
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (!jogo) return;
        jogo.eu.gatilho = true;
        if (b.classList) b.classList.add('ativo');
        atirar();
      });
      b.addEventListener('pointerup', soltarFogo);
      b.addEventListener('pointercancel', soltarFogo);
      b.addEventListener('pointerleave', soltarFogo);
    } else if (acao === 'mira-fina') {
      b.addEventListener('click', function () {
        if (!jogo) return;
        jogo.eu.miraFina = !jogo.eu.miraFina;
        if (b.classList) b.classList.toggle('ativo', jogo.eu.miraFina);
      });
    } else {
      b.addEventListener('click', function () { recarregar(); });
    }
  });

  /* Pulo com buffer curto e coyote curto: apertar um instante antes
     de pousar, ou logo depois de sair do chão, ainda pula. */
  function tentarPular() {
    if (!jogo || jogo.fim || jogo.eu.renasceEm > 0) return false;
    var eu = jogo.eu;
    if (eu.puloBufferEm <= 0 || (!eu.noChao && eu.coyoteEm <= 0)) return false;
    eu.velAltura = 2.6;
    eu.noChao = false;
    eu.coyoteEm = 0;
    eu.puloBufferEm = 0;
    eu.pouso = 0;
    return true;
  }
  function pular() {
    if (!jogo || jogo.fim || jogo.eu.renasceEm > 0) return false;
    jogo.eu.puloBufferEm = 0.12;
    return tentarPular();
  }
  function recarregar() {
    if (!jogo || jogo.eu.recarregando > 0 || jogo.eu.municao === loadoutAtual.pente || jogo.eu.reserva <= 0) return;
    jogo.eu.recarregando = 1.05;
    jogo.eu.gatilho = false;
    som('recarregar');
  }
  function visivel(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var passos = Math.ceil(dist / 0.06);
    for (var i = 1; i < passos; i++) {
      if (!livre(jogo.mapa, a.x + dx * i / passos, a.y + dy * i / passos)) return false;
    }
    return !coberturaBloqueia(a, b);
  }
  function registrar(texto) {
    jogo.registro.unshift(texto);
    jogo.registro = jogo.registro.slice(0, 4);
  }
  function pontoPara(quem) {
    var eu = jogo.eu, rival = jogo.rival;
    eu.gatilho = false;
    if (quem === 'eu') {
      eu.pontos++;
      registrar('Felipe derrubou ' + rival.nome + ' · ' + eu.pontos + ' × ' + rival.pontos);
      rival.renasceEm = 1.6;
    } else {
      rival.pontos++;
      registrar(rival.nome + ' derrubou Felipe · ' + eu.pontos + ' × ' + rival.pontos);
      eu.renasceEm = 1.6;
    }
    if (eu.pontos >= META || rival.pontos >= META) {
      jogo.fim = true;
      jogo.aviso = eu.pontos >= META
        ? 'Vitória sua no X1, Felipe. A região é sua. Revanche em um clique ou Esc volta ao explorar.'
        : rival.nome + ' venceu o X1 desta vez. Revanche em um clique ou Esc volta ao explorar.';
      jogo.avisoEm = 30;
      caixaRevanche.style.display = 'flex';
      if (document.exitPointerLock) document.exitPointerLock();
    } else {
      jogo.aviso = quem === 'eu' ? 'Ponto seu. ' + rival.nome + ' renasce do outro lado da região.'
                                 : 'Ponto de ' + rival.nome + '. Você renasce do outro lado da região.';
      jogo.avisoEm = 2.8;
    }
  }

  /* Dispersão em radianos: fecha parado, agachado e na mira fina;
     abre andando, correndo e pulando, e cada tiro abre um pouco mais
     até recuperar com o tempo. A mira central mostra essa abertura e
     o tiro sai de verdade dentro dela. */
  function dispersaoAtual() {
    var eu = jogo.eu;
    var base = eu.miraFina && eu.agachado ? 0.0012
      : (eu.miraFina ? 0.0015 : (eu.agachado ? 0.002 : 0.004));
    var movimento = Math.hypot(eu.velX, eu.velY) * 0.0038;
    if (eu.miraFina) movimento *= 0.55;
    if (eu.agachado) movimento *= 0.6;
    var noAr = eu.altura > 0 ? 0.032 : 0;
    return Math.min(0.09, (base + movimento + noAr + eu.dispersaoTiro) * loadoutAtual.dispersao);
  }
  var CADENCIA_TIRO = 0.16;
  function atirar() {
    if (!jogo || jogo.modo === 'explorando' || jogo.fim || jogo.eu.renasceEm > 0) return false;
    var eu = jogo.eu, rival = jogo.rival;
    if (eu.recarregando > 0 || eu.cadenciaEm > 0) return false;
    if (eu.municao <= 0) { recarregar(); return false; }
    eu.municao -= 1;
    eu.cadenciaEm = loadoutAtual.cadencia;
    eu.recuo = 1;
    eu.clarão = 0.07;
    som('tiro');
    var dispersao = dispersaoAtual();
    var desvio = (Math.random() + Math.random() - 1) * dispersao;
    var angTiro = eu.ang + desvio;
    eu.dispersaoTiro = Math.min(0.055, eu.dispersaoTiro + (eu.miraFina ? 0.006 : 0.011));
    eu.dispersaoEm = 0.09;
    eu.dispersao = dispersaoAtual();
    /* Recuo sobe a mira um pouco e depois recupera de volta, sem
       roubar o controle: segurar o clique sobe devagar, soltar volta. */
    var subida = eu.miraFina ? 0.008 : 0.014;
    var inclAntes = eu.inclinacao;
    eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao + subida));
    eu.recuoMira = Math.min(0.05, eu.recuoMira + Math.max(0, eu.inclinacao - inclAntes));
    var dx = rival.x - eu.x, dy = rival.y - eu.y;
    var dist = Math.hypot(dx, dy);
    var dif = Math.atan2(Math.sin(Math.atan2(dy, dx) - angTiro), Math.cos(Math.atan2(dy, dx) - angTiro));
    var tolerancia = Math.atan2(eu.miraFina ? 0.42 : 0.36, dist);
    var acertou = rival.renasceEm <= 0 && Math.abs(dif) < tolerancia && visivel(eu, rival);
    jogo.tracadores.push({
      deX: eu.x, deY: eu.y,
      paraX: acertou ? rival.x : eu.x + Math.cos(angTiro) * Math.min(dist, 14),
      paraY: acertou ? rival.y : eu.y + Math.sin(angTiro) * Math.min(dist, 14),
      vida: 0.09, meu: true
    });
    if (acertou) {
      var dano = Math.round((dist < 4 ? 36 : (dist < 9 ? 26 : 18)) * loadoutAtual.dano);
      if (eu.miraFina) dano = Math.round(dano * 1.25);
      rival.vida -= dano;
      eu.acertoEm = rival.vida <= 0 ? 0.45 : 0.22;
      som('acerto');
      jogo.aviso = 'Acertou ' + rival.nome + ' em ' + distritoDe(rival) + '.';
      jogo.avisoEm = 1.4;
      if (rival.vida <= 0) pontoPara('eu');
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
    eu.danoEm = Math.max(0, eu.danoEm - dt);
    eu.danoDirecaoEm = Math.max(0, eu.danoDirecaoEm - dt);
    eu.acertoEm = Math.max(0, eu.acertoEm - dt);
    eu.cadenciaEm = Math.max(0, eu.cadenciaEm - dt);
    eu.pouso *= Math.exp(-9 * dt);
    if (eu.pouso < 0.01) eu.pouso = 0;
    rival.clarão = Math.max(0, rival.clarão - dt);
    jogo.tracadores = jogo.tracadores.filter(function (t) { t.vida -= dt; return t.vida > 0; });
    /* Andando armado: anúncio atrai quem procura; convite meu é
       aceito por quem foi convidado; convite recebido espera o ✓. */
    if (jogo.modo === 'explorando') {
      if (jogo.procurando && !jogo.convite) {
        jogo.anuncioEm -= dt;
        if (jogo.anuncioEm <= 0) {
          var interessado = jogo.presencas.filter(function (p) { return p.procurando; })[0] || jogo.presencas[0];
          if (interessado) {
            jogo.convite = { de: interessado, meu: false, em: 0 };
            botaoAceitar.style.display = '';
            jogo.aviso = '✉ ' + interessado.nome + ' aceitou procurar: X1? Toque ✓';
            jogo.avisoEm = 4;
            som('ponto');
          }
          jogo.anuncioEm = 6;
        }
      }
      if (jogo.convite && jogo.convite.meu) {
        jogo.convite.em -= dt;
        if (jogo.convite.em <= 0) aceitarConvite();
      }
    }
    /* Resto da suavização do mouse escoa rápido, sem atraso. */
    if (eu.mouseRestoAng !== 0 || eu.mouseRestoIncl !== 0) {
      var escoa = 1 - Math.exp(-28 * dt);
      eu.ang += eu.mouseRestoAng * escoa;
      eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao + eu.mouseRestoIncl * escoa));
      eu.mouseRestoAng *= 1 - escoa;
      eu.mouseRestoIncl *= 1 - escoa;
      if (Math.abs(eu.mouseRestoAng) < 1e-6) eu.mouseRestoAng = 0;
      if (Math.abs(eu.mouseRestoIncl) < 1e-6) eu.mouseRestoIncl = 0;
    }
    /* Recuo da mira recupera de volta para onde a pessoa mirava. */
    if (eu.recuoMira > 0) {
      var recupera = Math.min(eu.recuoMira, dt * 0.04);
      eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao - recupera));
      eu.recuoMira -= recupera;
    }
    /* Dispersão dos tiros recupera depois de um respiro curto. */
    if (eu.dispersaoEm > 0) eu.dispersaoEm -= dt;
    else eu.dispersaoTiro = Math.max(0, eu.dispersaoTiro - dt * 0.05);
    if (eu.recarregando > 0) {
      eu.recarregando -= dt;
      if (eu.recarregando <= 0) {
        var falta = loadoutAtual.pente - eu.municao;
        var entra = Math.min(falta, eu.reserva);
        eu.municao += entra;
        eu.reserva -= entra;
      }
    }
    /* Renascer do outro lado da região, com vida e munição renovadas. */
    if (eu.renasceEm > 0) {
      eu.gatilho = false;
      eu.renasceEm -= dt;
      if (eu.renasceEm <= 0 && !jogo.fim) {
        var n0 = nascimento(0);
        eu.x = n0.x; eu.y = n0.y; eu.ang = n0.ang; eu.vida = 100; eu.municao = loadoutAtual.pente;
        eu.velX = 0; eu.velY = 0; eu.velocidade = 0; eu.inclinacao = 0;
        eu.altura = 0; eu.velAltura = 0; eu.noChao = true; eu.coyoteEm = 0.1;
        eu.folego = 1; eu.exausto = false; eu.folegoAtraso = 0;
        eu.dispersaoTiro = 0; eu.cadenciaEm = 0; eu.recuoMira = 0;
        eu.mouseRestoAng = 0; eu.mouseRestoIncl = 0; eu.danoDirecaoEm = 0;
      }
    }
    if (rival.renasceEm > 0) {
      rival.renasceEm -= dt;
      if (rival.renasceEm <= 0 && !jogo.fim) {
        var n1 = nascimento(1);
        rival.x = n1.x; rival.y = n1.y; rival.vida = 100; rival.rota = [];
        rival.janelaEm = 0; rival.janelaX = rival.x; rival.janelaY = rival.y;
      }
    }
    if (jogo.fim) { eu.gatilho = false; return; }
    /* Segurar o clique atira em sequência, sempre na cadência. */
    if (eu.gatilho && eu.cadenciaEm <= 0) atirar();

    /* Movimento com aceleração e atrito: arranque e parada suaves,
       sem patinar, com os mesmos tetos de velocidade de antes.
       Andar 3,5, correr 5,4, agachado 1,7 e mira fina 2,1. */
    var agachado = !!(teclas['c'] || teclas['control']);
    eu.agachado = agachado;
    eu.agachadoSuave += ((agachado ? 1 : 0) - eu.agachadoSuave) * (1 - Math.exp(-12 * dt));
    if (Math.abs(eu.agachadoSuave - (agachado ? 1 : 0)) < 0.01) eu.agachadoSuave = agachado ? 1 : 0;
    var frente = (teclas['w'] || teclas['arrowup'] ? 1 : 0) - (teclas['s'] || teclas['arrowdown'] ? 1 : 0);
    var lado = (teclas['d'] ? 1 : 0) - (teclas['a'] ? 1 : 0);
    var querMover = (frente !== 0 || lado !== 0) && eu.renasceEm <= 0;
    /* Fôlego com exaustão: zerou, só corre de novo depois de
       recuperar 30 por cento, e a volta espera um respiro curto. */
    var querCorrer = !!(teclas['shift'] && querMover && !eu.exausto && eu.folego > 0 &&
      !agachado && !eu.miraFina);
    if (querCorrer) {
      eu.folego -= dt * 0.32;
      eu.folegoAtraso = 0.7;
      if (eu.folego <= 0) { eu.folego = 0; eu.exausto = true; querCorrer = false; }
    } else if (eu.folegoAtraso > 0) {
      eu.folegoAtraso -= dt;
    } else {
      eu.folego = Math.min(1, eu.folego + dt * 0.22);
    }
    if (eu.exausto && eu.folego >= 0.3) eu.exausto = false;
    eu.correndo = querCorrer;
    var velBase = agachado ? 1.7 : (eu.miraFina ? 2.1 : (querCorrer ? 5.4 : 3.5));
    var giro = eu.miraFina ? 1.2 : 2.1;
    if (teclas['arrowleft']) eu.ang -= giro * dt;
    if (teclas['arrowright']) eu.ang += giro * dt;
    var norma = Math.hypot(frente, lado) || 1;
    var cos = Math.cos(eu.ang), sen = Math.sin(eu.ang);
    var alvoX = querMover ? (cos * frente - sen * lado) / norma * velBase : 0;
    var alvoY = querMover ? (sen * frente + cos * lado) / norma * velBase : 0;
    var taxa = eu.noChao ? (querMover ? 14 : 16) : (querMover ? 3.5 : 0.7);
    var aproxima = 1 - Math.exp(-taxa * dt);
    eu.velX += (alvoX - eu.velX) * aproxima;
    eu.velY += (alvoY - eu.velY) * aproxima;
    if (!querMover && eu.noChao && Math.hypot(eu.velX, eu.velY) < 0.03) { eu.velX = 0; eu.velY = 0; }
    var antesX = eu.x, antesY = eu.y;
    if (eu.renasceEm <= 0) {
      var passoX = eu.velX * dt, passoY = eu.velY * dt;
      var movido = tentarMover(eu, passoX, passoY);
      /* Parede na frente zera aquela componente e o deslize continua
         no outro eixo, sem ficar empurrando o canto. */
      if (Math.abs(passoX) > 1e-9 && Math.abs(movido.dx) < Math.abs(passoX) * 0.35) eu.velX = 0;
      if (Math.abs(passoY) > 1e-9 && Math.abs(movido.dy) < Math.abs(passoY) * 0.35) eu.velY = 0;
    }
    eu.velocidade = Math.hypot(eu.velX, eu.velY);
    var andou = Math.hypot(eu.x - antesX, eu.y - antesY);
    eu.balanco += andou * 2.4 * (1 - eu.pouso * 0.5);
    /* Pulo: buffer e coyote curtos, pouso com leve amortecimento.
       Os prazos só vencem depois da física do quadro, para o buffer
       valer também no quadro exato do pouso. */
    if (eu.noChao) eu.coyoteEm = 0.1;
    tentarPular();
    if (!eu.noChao || eu.altura > 0 || eu.velAltura !== 0) {
      eu.altura += eu.velAltura * dt;
      eu.velAltura -= 7.5 * dt;
      if (eu.altura <= 0) {
        var impacto = Math.max(0, -eu.velAltura);
        eu.altura = 0; eu.velAltura = 0; eu.noChao = true; eu.coyoteEm = 0.1;
        eu.pouso = Math.min(1, impacto / 3.4);
        tentarPular();
      }
    }
    if (eu.puloBufferEm > 0) eu.puloBufferEm = Math.max(0, eu.puloBufferEm - dt);
    if (!eu.noChao) eu.coyoteEm = Math.max(0, eu.coyoteEm - dt);
    eu.dispersao = dispersaoAtual();

    /* Distrito atual e pontos das cartas visitados na exploração. */
    var distrito = distritoDe(eu);
    if (distrito !== jogo.distritoAtual) {
      if (jogo.distritoAtual) { jogo.aviso = 'Você entrou em ' + distrito + '.'; jogo.avisoEm = 1.6; }
      jogo.distritoAtual = distrito;
    }
    jogo.mapa.pontos.forEach(function (p) {
      if (!p.visitado && Math.hypot(p.x - eu.x, p.y - eu.y) < 1.1) {
        p.visitado = true;
        jogo.visitados++;
        jogo.aviso = 'Ponto ' + p.numero + ' das cartas, em ' + p.distrito + '. ' +
          jogo.visitados + ' de 20 pontos da região explorados.';
        jogo.avisoEm = 2.6;
        som('ponto');
      }
    });

    /* Rival fictício: caça pelas ruas interligadas com busca de caminho,
       desvia de lado no combate e atira em rajada quando vê você. Se
       andar pouco por um tempo querendo andar, repensa a rota e volta
       para o meio da rua, sem ficar travado em canto. */
    if (jogo.modo === 'x1' && rival.renasceEm <= 0) {
      var distEu = Math.hypot(eu.x - rival.x, eu.y - rival.y);
      var ve = distEu < 13 && visivel(rival, eu);
      rival.repensaEm -= dt;
      if (rival.repensaEm <= 0) {
        rival.repensaEm = ve ? 0.9 : 2.2;
        var cacar = ve || distEu > 10 || Math.random() < 0.65;
        var alvo = cacar
          ? { x: eu.x, y: eu.y }
          : jogo.mapa.pontos[Math.floor(Math.random() * 20)];
        rival.rota = caminho(jogo.mapa, rival.x, rival.y, alvo.x, alvo.y);
        rival.passoRota = 1;
        if (!rival.rota.length) rival.repensaEm = Math.min(rival.repensaEm, 0.25);
      }
      var destino = rival.rota[rival.passoRota];
      rival.querAndar = false;
      if (destino) {
        var rdx = destino.x - rival.x, rdy = destino.y - rival.y;
        var rd = Math.hypot(rdx, rdy);
        if (rd < 0.25) rival.passoRota++;
        else {
          rival.querAndar = true;
          var velRival = ve && distEu < 5 ? 2.0 : 2.7;
          tentarMover(rival, rdx / rd * velRival * dt, rdy / rd * velRival * dt);
          if (ve && distEu < 6) {
            var perp = Math.atan2(eu.y - rival.y, eu.x - rival.x) + Math.PI / 2;
            var sinal = Math.sin(jogo.tempo * 1.7) > 0 ? 1 : -1;
            tentarMover(rival, Math.cos(perp) * sinal * 1.5 * dt, Math.sin(perp) * sinal * 1.5 * dt);
          }
        }
      }
      rival.janelaEm += dt;
      if (rival.janelaEm >= 0.6) {
        var deslocou = Math.hypot(rival.x - rival.janelaX, rival.y - rival.janelaY);
        if (rival.querAndar && deslocou < 0.07 && distEu > 1.2) {
          rival.destravas++;
          rival.repensaEm = 0;
          rival.rota = [];
          rival.passoRota = 0;
          tentarMover(rival,
            Math.max(-0.18, Math.min(0.18, Math.floor(rival.x) + 0.5 - rival.x)),
            Math.max(-0.18, Math.min(0.18, Math.floor(rival.y) + 0.5 - rival.y)));
        }
        rival.janelaEm = 0;
        rival.janelaX = rival.x;
        rival.janelaY = rival.y;
      }
      rival.tiroEm -= dt;
      if (rival.tiroEm <= 0 && ve && eu.renasceEm <= 0) {
        rival.tiroEm = 0.85 + Math.random() * 0.7;
        rival.clarão = 0.08;
        var chance = Math.max(0.16, 0.62 - distEu * 0.035) * (agachado ? 0.72 : 1) * (querCorrer ? 0.8 : 1);
        var acertouRival = Math.random() < chance;
        jogo.tracadores.push({
          deX: rival.x, deY: rival.y,
          paraX: acertouRival ? eu.x : eu.x + (Math.random() - 0.5) * 2.4,
          paraY: acertouRival ? eu.y : eu.y + (Math.random() - 0.5) * 2.4,
          vida: 0.09, meu: false
        });
        som('tiro');
        if (acertouRival) {
          var danoRecebido = distEu < 4 ? 16 : 11;
          eu.vida -= danoRecebido;
          eu.ultimoDano = danoRecebido;
          eu.danoEm = 0.45;
          var rumoDano = Math.atan2(rival.y - eu.y, rival.x - eu.x) - eu.ang;
          eu.danoDirecao = Math.atan2(Math.sin(rumoDano), Math.cos(rumoDano));
          eu.danoDirecaoEm = 0.9;
          som('dano');
          jogo.aviso = rival.nome + ' acertou você em ' + distrito + '. Procure cobertura nos quarteirões.';
          jogo.avisoEm = 1.8;
          if (eu.vida <= 0) pontoPara('rival');
        } else {
          jogo.aviso = rival.nome + ' atirou e errou.';
          jogo.avisoEm = 1.0;
        }
      }
    }
  }

  /* ---------- Desenho em primeira pessoa ----------
     Raio por grade, coluna a coluna, com textura procedural por tipo
     de distrito: tijolo na habitação, vidro no campus, faixas na rua
     de protesto, casas nos bairros, colunas na Ágora, contêiner no
     porto e chaminé na zona industrial. */
  function raio(ang) {
    var eu = jogo.eu, mapa = jogo.mapa;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var cx = Math.floor(eu.x), cy = Math.floor(eu.y);
    var passoX = dx > 0 ? 1 : -1, passoY = dy > 0 ? 1 : -1;
    var deltaX = Math.abs(1 / (dx || 1e-9)), deltaY = Math.abs(1 / (dy || 1e-9));
    var ladoX = dx > 0 ? (cx + 1 - eu.x) * deltaX : (eu.x - cx) * deltaX;
    var ladoY = dy > 0 ? (cy + 1 - eu.y) * deltaY : (eu.y - cy) * deltaY;
    var lado = 0, tipo = 5, dist = 0;
    for (var i = 0; i < 64; i++) {
      if (ladoX < ladoY) { dist = ladoX; ladoX += deltaX; cx += passoX; lado = 0; }
      else { dist = ladoY; ladoY += deltaY; cy += passoY; lado = 1; }
      if (cx < 0 || cy < 0 || cx >= TAM || cy >= TAM) break;
      if (mapa.grade[cy][cx] > 0) { tipo = mapa.grade[cy][cx]; break; }
    }
    var paredeX = lado === 0 ? eu.y + dist * dy : eu.x + dist * dx;
    return { dist: Math.max(0.05, dist), tipo: tipo, lado: lado, u: paredeX - Math.floor(paredeX) };
  }
  function sombra(cor, fator) {
    var n = parseInt(cor.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * fator);
    var g = Math.round(((n >> 8) & 255) * fator);
    var b = Math.round((n & 255) * fator);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function desenhar() {
    if (!jogo) return;
    var eu = jogo.eu, rival = jogo.rival;
    var W = canvas.width, H = canvas.height;
    var horizonte = H / 2 + eu.inclinacao * H * 0.9 + eu.altura * H * 0.06 +
      (eu.agachadoSuave || 0) * H * 0.045 + (eu.pouso || 0) * H * 0.014 +
      Math.sin(eu.balanco) * H * 0.004 * (1 - (eu.pouso || 0) * 0.6);
    var ceu = ctx.createLinearGradient(0, 0, 0, horizonte);
    ceu.addColorStop(0, '#081430'); ceu.addColorStop(1, '#3a5a8c');
    ctx.fillStyle = ceu; ctx.fillRect(0, 0, W, horizonte);
    /* Lua e estrelas da noite da região. */
    ctx.fillStyle = 'rgba(240,244,255,.9)';
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.12, H * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (var s = 0; s < 60; s++) {
      var sx = ((s * 137.5) % 100) / 100 * W, sy = ((s * 89.3) % 42) / 100 * H;
      ctx.fillRect(sx, sy, 1.6, 1.6);
    }
    /* Chão legível (Felipe 17h22): asfalto escuro na rua, passeio
       claro junto à parede, faixa dourada no eixo e pedra clara na
       Ágora/praça. Projeção inversa por faixa, sem custo de textura. */
    var fovChao = eu.miraFina ? Math.PI / 5.2 : Math.PI / 2.9;
    var faixasChao = 30;
    for (var f = 0; f < faixasChao; f++) {
      var t0 = f / faixasChao, t1 = (f + 1) / faixasChao;
      var y0 = horizonte + Math.pow(t0, 2.0) * (H - horizonte);
      var y1 = horizonte + Math.pow(t1, 2.0) * (H - horizonte) + 1;
      var distChao = 0.55 / Math.max(0.035, t0);
      if (distChao > 26) {
        ctx.fillStyle = '#252b34'; ctx.fillRect(0, y0, W, y1 - y0); continue;
      }
      var passoX = Math.max(10, Math.floor(W / 72));
      for (var px = 0; px < W; px += passoX) {
        var angChao = eu.ang - fovChao / 2 + fovChao * (px + passoX / 2) / W;
        var wx = eu.x + Math.cos(angChao) * distChao;
        var wy = eu.y + Math.sin(angChao) * distChao;
        var cx = Math.floor(wx), cy = Math.floor(wy);
        var celula = (cx < 0 || cy < 0 || cx >= TAM || cy >= TAM) ? 1 : jogo.mapa.grade[cy][cx];
        var fx = wx - cx, fy2 = wy - cy;
        var borda = Math.min(fx, 1 - fx, fy2, 1 - fy2);
        var luzChao = Math.max(0.35, 1 - distChao / 24);
        if (celula === 5) ctx.fillStyle = 'rgb(' + Math.round(150*luzChao) + ',' + Math.round(132*luzChao) + ',' + Math.round(92*luzChao) + ')';
        else if (celula > 0 || borda < 0.14) ctx.fillStyle = 'rgb(' + Math.round(158*luzChao) + ',' + Math.round(150*luzChao) + ',' + Math.round(132*luzChao) + ')';
        else if (Math.abs(fx - 0.5) < 0.035 || Math.abs(fy2 - 0.5) < 0.035) ctx.fillStyle = 'rgba(232,193,90,' + (0.75*luzChao) + ')';
        else ctx.fillStyle = 'rgb(' + Math.round(34*luzChao) + ',' + Math.round(38*luzChao) + ',' + Math.round(46*luzChao) + ')';
        ctx.fillRect(px, y0, passoX + 1, y1 - y0);
      }
    }

    var fov = eu.miraFina ? Math.PI / 5.2 : Math.PI / 2.9;
    var colunas = Math.min(420, Math.floor(W / 3.2));
    var largCol = W / colunas;
    var profundidades = [];
    for (var i = 0; i < colunas; i++) {
      var ang = eu.ang - fov / 2 + fov * i / colunas;
      var r = raio(ang);
      var corrigida = r.dist * Math.cos(ang - eu.ang);
      profundidades.push(corrigida);
      var altParede = Math.min(H * 1.9, H * 1.02 / Math.max(0.1, corrigida));
      var topo = horizonte - altParede / 2;
      var distrito = DISTRITOS[r.tipo - 1];
      var luz = (r.lado ? 0.72 : 1) * Math.max(0.3, 1 - corrigida / 26);
      ctx.fillStyle = sombra(distrito.cor, luz);
      ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
      /* Textura procedural do distrito, lida na coordenada da parede. */
      var u = r.u;
      ctx.fillStyle = 'rgba(0,0,0,.30)';
      if (distrito.textura === 'tijolo' || distrito.textura === 'casas') {
        if ((u * 6) % 1 < 0.08) ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
        for (var linha = 1; linha < 6; linha++) {
          ctx.fillRect(i * largCol, topo + altParede * linha / 6, largCol + 1, Math.max(1, altParede * 0.012));
        }
      } else if (distrito.textura === 'colunas') {
        if (u % 0.2 < 0.07) { ctx.fillStyle = 'rgba(255,240,200,.5)'; ctx.fillRect(i * largCol, topo, largCol + 1, altParede); }
      } else if (distrito.textura === 'faixas') {
        if (u % 0.25 < 0.12) { ctx.fillStyle = 'rgba(240,230,210,.38)'; ctx.fillRect(i * largCol, topo + altParede * 0.12, largCol + 1, altParede * 0.3); }
      } else if (distrito.textura === 'container') {
        if ((u * 10) % 1 < 0.14) ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
      } else if (distrito.textura === 'fabrica') {
        if (u > 0.42 && u < 0.58) { ctx.fillStyle = 'rgba(20,16,30,.65)'; ctx.fillRect(i * largCol, topo - altParede * 0.16, largCol + 1, altParede * 0.16); }
      }
      /* Janelas acesas, estáveis por parede. */
      if (distrito.textura !== 'colunas' && i % 4 === 0) {
        var semente = Math.floor(u * 24) * 31 + r.tipo * 17;
        ctx.fillStyle = 'rgba(255,224,150,.8)';
        for (var j = 0; j < 4; j++) {
          if ((semente + j * 7) % 3 === 0) {
            ctx.fillRect(i * largCol, topo + altParede * (0.14 + j * 0.22),
              Math.max(1, largCol * 2.4), Math.max(1, altParede * 0.06));
          }
        }
      }
      /* Onde o prédio começa: passeio claro ao pé, base escura e
         entrada com verga dourada no centro da parede. */
      ctx.fillStyle = 'rgba(190,180,155,.85)';
      ctx.fillRect(i * largCol, topo + altParede * 0.965, largCol + 1, altParede * 0.035);
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.fillRect(i * largCol, topo + altParede * 0.88, largCol + 1, altParede * 0.085);
      if (u > 0.42 && u < 0.58) {
        ctx.fillStyle = 'rgba(8,12,24,.92)';
        ctx.fillRect(i * largCol, topo + altParede * 0.74, largCol + 1, altParede * 0.225);
        ctx.fillStyle = 'rgba(232,193,90,.95)';
        ctx.fillRect(i * largCol, topo + altParede * 0.725, largCol + 1, Math.max(1, altParede * 0.015));
      }
      ctx.fillStyle = 'rgba(255,240,200,.35)';
      ctx.fillRect(i * largCol, topo, largCol + 1, Math.max(1, altParede * 0.015));
    }

    /* Pontos das cartas como feixe dourado no cruzamento. */
    jogo.mapa.pontos.forEach(function (p) {
      var dx = p.x - eu.x, dy = p.y - eu.y;
      var dist = Math.hypot(dx, dy);
      if (dist > 22) return;
      var dif = Math.atan2(Math.sin(Math.atan2(dy, dx) - eu.ang), Math.cos(Math.atan2(dy, dx) - eu.ang));
      if (Math.abs(dif) > fov / 2) return;
      var telaX = W / 2 + Math.tan(dif) / Math.tan(fov / 2) * W / 2;
      var coluna = Math.max(0, Math.min(colunas - 1, Math.floor(telaX / largCol)));
      if (dist > profundidades[coluna] + 0.3) return;
      var altFeixe = H * 0.85 / Math.max(0.4, dist);
      ctx.fillStyle = p.visitado ? 'rgba(127,199,165,.28)' : 'rgba(232,193,90,.42)';
      ctx.fillRect(telaX - Math.max(1.5, W * 0.0016), horizonte - altFeixe / 2,
        Math.max(3, W * 0.0032), altFeixe);
      if (dist < 13) {
        ctx.fillStyle = p.visitado ? '#7fc7a5' : '#e8c15a';
        ctx.font = '700 ' + Math.max(11, Math.round(H * 0.022)) + 'px system-ui,sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(p.numero), telaX, horizonte - altFeixe / 2 - H * 0.025);
      }
    });

    /* Tracadores dos tiros. */
    jogo.tracadores.forEach(function (t) {
      [ [t.deX, t.deY], [t.paraX, t.paraY] ].forEach(function () {});
      var projetar = function (px, py) {
        var dx = px - eu.x, dy = py - eu.y;
        var dif = Math.atan2(Math.sin(Math.atan2(dy, dx) - eu.ang), Math.cos(Math.atan2(dy, dx) - eu.ang));
        return { x: W / 2 + Math.tan(dif) / Math.tan(fov / 2) * W / 2, dif: dif };
      };
      var a = projetar(t.deX, t.deY), b = projetar(t.paraX, t.paraY);
      if (Math.abs(b.dif) > fov) return;
      ctx.strokeStyle = t.meu ? 'rgba(255,214,110,.85)' : 'rgba(255,110,110,.85)';
      ctx.lineWidth = Math.max(1.2, H * 0.0024);
      ctx.beginPath();
      ctx.moveTo(t.meu ? W * 0.55 : a.x, t.meu ? H * 0.78 : horizonte);
      ctx.lineTo(b.x, horizonte);
      ctx.stroke();
    });

    /* Cobertura do lugar: auditório, parede, banco, árvore e cerca
       como volumes legíveis tapados pela parede certa. */
    (jogo.coberturas || []).slice().sort(function (a, b) {
      return Math.hypot(b.x - eu.x, b.y - eu.y) - Math.hypot(a.x - eu.x, a.y - eu.y);
    }).forEach(function (c) {
      var cdx = c.x - eu.x, cdy = c.y - eu.y;
      var distC = Math.hypot(cdx, cdy);
      var difC = Math.atan2(Math.sin(Math.atan2(cdy, cdx) - eu.ang), Math.cos(Math.atan2(cdy, cdx) - eu.ang));
      if (Math.abs(difC) > fov / 2 + 0.3 || distC < 0.35) return;
      var telaXC = W / 2 + Math.tan(difC) / Math.tan(fov / 2) * W / 2;
      var colunaC = Math.max(0, Math.min(colunas - 1, Math.floor(telaXC / largCol)));
      if (distC > profundidades[colunaC] + 0.25) return;
      var altC = Math.min(H * 1.2, H * 0.82 * c.altura / Math.max(0.3, distC));
      var baseC = horizonte + (H * 0.82 / Math.max(0.3, distC)) / 2;
      var largC = altC * (c.tipo === 'auditorio' ? 1.5 : c.tipo === 'cerca' || c.tipo === 'parede' ? 1.25 : 0.85);
      ctx.fillStyle = 'rgba(0,0,0,.38)';
      ctx.beginPath(); ctx.ellipse(telaXC, baseC, largC * 0.62, altC * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      if (c.tipo === 'arvore') {
        ctx.fillStyle = '#4a3421'; ctx.fillRect(telaXC - largC * 0.07, baseC - altC * 0.55, largC * 0.14, altC * 0.55);
        ctx.fillStyle = '#2e6b3e'; ctx.beginPath(); ctx.arc(telaXC, baseC - altC * 0.78, largC * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3d8a52'; ctx.beginPath(); ctx.arc(telaXC - largC * 0.2, baseC - altC * 0.62, largC * 0.34, 0, Math.PI * 2); ctx.fill();
      } else if (c.tipo === 'banco') {
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.72, largC, altC * 0.16);
        ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.45, largC, altC * 0.14);
        ctx.fillStyle = '#2b2f38'; ctx.fillRect(telaXC - largC * 0.42, baseC - altC * 0.45, largC * 0.09, altC * 0.45);
        ctx.fillRect(telaXC + largC * 0.33, baseC - altC * 0.45, largC * 0.09, altC * 0.45);
      } else if (c.tipo === 'cerca') {
        ctx.strokeStyle = '#8a93a5'; ctx.lineWidth = Math.max(2, altC * 0.035);
        for (var fi = -2; fi <= 2; fi++) { ctx.beginPath(); ctx.moveTo(telaXC + fi * largC * 0.22, baseC); ctx.lineTo(telaXC + fi * largC * 0.22, baseC - altC); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(telaXC - largC / 2, baseC - altC * 0.92); ctx.lineTo(telaXC + largC / 2, baseC - altC * 0.92); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(telaXC - largC / 2, baseC - altC * 0.45); ctx.lineTo(telaXC + largC / 2, baseC - altC * 0.45); ctx.stroke();
      } else if (c.tipo === 'auditorio') {
        for (var deg = 0; deg < 3; deg++) {
          ctx.fillStyle = deg % 2 ? '#9a8a68' : '#b3a37e';
          ctx.fillRect(telaXC - largC / 2 + deg * largC * 0.09, baseC - altC * (0.34 + deg * 0.3), largC - deg * largC * 0.18, altC * 0.3);
        }
        ctx.fillStyle = '#e8c15a'; ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.97, largC, Math.max(2, altC * 0.03));
      } else {
        ctx.fillStyle = '#5d6678'; ctx.fillRect(telaXC - largC / 2, baseC - altC, largC, altC);
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        for (var li = 1; li < 4; li++) ctx.fillRect(telaXC - largC / 2, baseC - altC * li / 4, largC, Math.max(1, altC * 0.02));
        ctx.fillStyle = '#e8c15a'; ctx.fillRect(telaXC - largC / 2, baseC - altC, largC, Math.max(2, altC * 0.03));
      }
    });

    /* Presenças armadas na praça: figura, nome curto e signo ⚔ de
       quem procura X1. Todo mundo sabe que está armado. */
    if (jogo.modo === 'explorando') {
      jogo.presencas.forEach(function (p) {
        var pdx = p.x - eu.x, pdy = p.y - eu.y;
        var distP = Math.hypot(pdx, pdy);
        var difP = Math.atan2(Math.sin(Math.atan2(pdy, pdx) - eu.ang), Math.cos(Math.atan2(pdy, pdx) - eu.ang));
        if (Math.abs(difP) > fov / 2 + 0.2 || distP < 0.4) return;
        var telaXP = W / 2 + Math.tan(difP) / Math.tan(fov / 2) * W / 2;
        var colunaP = Math.max(0, Math.min(colunas - 1, Math.floor(telaXP / largCol)));
        if (distP > profundidades[colunaP] + 0.25) return;
        var altP = Math.min(H * 1.15, H * 0.82 / Math.max(0.3, distP));
        var baseP = horizonte + altP / 2, largP = altP * 0.36;
        ctx.fillStyle = 'rgba(0,0,0,.4)';
        ctx.beginPath(); ctx.ellipse(telaXP, baseP, largP * 0.75, altP * 0.045, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#141c30'; ctx.lineWidth = Math.max(3, altP * 0.09); ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(telaXP - largP * 0.14, baseP - altP * 0.42); ctx.lineTo(telaXP - largP * 0.2, baseP);
        ctx.moveTo(telaXP + largP * 0.14, baseP - altP * 0.42); ctx.lineTo(telaXP + largP * 0.2, baseP);
        ctx.stroke();
        ctx.fillStyle = '#1d3358';
        ctx.beginPath();
        ctx.moveTo(telaXP - largP / 2, baseP - altP * 0.4);
        ctx.lineTo(telaXP - largP * 0.34, baseP - altP * 0.74);
        ctx.lineTo(telaXP + largP * 0.34, baseP - altP * 0.74);
        ctx.lineTo(telaXP + largP / 2, baseP - altP * 0.4);
        ctx.closePath(); ctx.fill();
        /* Arma no bolso, visível na cintura com fio dourado. */
        ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = Math.max(2, altP * 0.045);
        ctx.beginPath();
        ctx.moveTo(telaXP + largP * 0.3, baseP - altP * 0.46);
        ctx.lineTo(telaXP + largP * 0.52, baseP - altP * 0.3);
        ctx.stroke();
        ctx.fillStyle = '#e8c15a';
        ctx.fillRect(telaXP + largP * 0.44, baseP - altP * 0.36, Math.max(2, altP * 0.03), Math.max(2, altP * 0.03));
        ctx.fillStyle = '#c9a227';
        ctx.beginPath(); ctx.arc(telaXP, baseP - altP * 0.86, altP * 0.125, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#101e3d';
        ctx.font = '700 ' + Math.round(altP * 0.145) + 'px system-ui,sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.letra, telaXP, baseP - altP * 0.86);
        if (distP < 15) {
          ctx.fillStyle = '#eef1f8';
          ctx.font = '600 ' + Math.max(11, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
          ctx.fillText(p.nome + (p.procurando ? '  ⚔' : ''), telaXP, baseP - altP * 1.04);
        }
      });
    }

    /* Rival com avatar da Prosa, tapado pela parede certa. */
    if (jogo.modo === 'x1' && rival.renasceEm <= 0) {
      var rdx = rival.x - eu.x, rdy = rival.y - eu.y;
      var distR = Math.hypot(rdx, rdy);
      var difR = Math.atan2(Math.sin(Math.atan2(rdy, rdx) - eu.ang), Math.cos(Math.atan2(rdy, rdx) - eu.ang));
      if (Math.abs(difR) < fov / 2 + 0.2) {
        var telaXR = W / 2 + Math.tan(difR) / Math.tan(fov / 2) * W / 2;
        var colunaR = Math.max(0, Math.min(colunas - 1, Math.floor(telaXR / largCol)));
        if (distR < profundidades[colunaR] + 0.25) {
          var altR = Math.min(H * 1.15, H * 0.82 / Math.max(0.3, distR));
          var baseR = horizonte + altR / 2;
          var largR = altR * 0.36;
          var passo = Math.sin(jogo.tempo * 9) * largR * 0.16;
          ctx.fillStyle = 'rgba(0,0,0,.4)';
          ctx.beginPath(); ctx.ellipse(telaXR, baseR, largR * 0.75, altR * 0.045, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#141c30'; ctx.lineWidth = Math.max(3, altR * 0.09); ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(telaXR - largR * 0.14, baseR - altR * 0.42);
          ctx.lineTo(telaXR - largR * 0.2 + passo, baseR);
          ctx.moveTo(telaXR + largR * 0.14, baseR - altR * 0.42);
          ctx.lineTo(telaXR + largR * 0.2 - passo, baseR);
          ctx.stroke();
          ctx.fillStyle = '#24365e';
          ctx.beginPath();
          ctx.moveTo(telaXR - largR / 2, baseR - altR * 0.4);
          ctx.lineTo(telaXR - largR * 0.34, baseR - altR * 0.74);
          ctx.lineTo(telaXR + largR * 0.34, baseR - altR * 0.74);
          ctx.lineTo(telaXR + largR / 2, baseR - altR * 0.4);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#8a2e3c';
          ctx.fillRect(telaXR - largR * 0.34, baseR - altR * 0.6, largR * 0.68, altR * 0.07);
          ctx.fillStyle = '#c9a227';
          ctx.beginPath(); ctx.arc(telaXR, baseR - altR * 0.86, altR * 0.125, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#101e3d';
          ctx.font = '700 ' + Math.round(altR * 0.145) + 'px system-ui,sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(rival.letra, telaXR, baseR - altR * 0.86);
          ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = Math.max(2, altR * 0.04);
          ctx.beginPath();
          ctx.moveTo(telaXR + largR * 0.2, baseR - altR * 0.62);
          ctx.lineTo(telaXR + largR * 0.02, baseR - altR * 0.54);
          ctx.stroke();
          if (rival.clarão > 0) {
            ctx.fillStyle = 'rgba(255,205,90,.95)';
            ctx.beginPath(); ctx.arc(telaXR, baseR - altR * 0.53, altR * 0.07, 0, Math.PI * 2); ctx.fill();
          }
          if (distR < 14) {
            ctx.fillStyle = '#eef1f8';
            ctx.font = '600 ' + Math.max(11, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
            ctx.fillText(rival.nome + ' · Prosa', telaXR, baseR - altR * 1.04);
            ctx.fillStyle = '#040a18';
            ctx.fillRect(telaXR - largR / 2, baseR - altR * 1.0, largR, Math.max(3, H * 0.007));
            ctx.fillStyle = '#e8c15a';
            ctx.fillRect(telaXR - largR / 2, baseR - altR * 1.0,
              largR * Math.max(0, rival.vida) / 100, Math.max(3, H * 0.007));
          }
        }
      }
    }

    /* Só a ponta da arma: balanço ao andar, recuo, clarão, mira fina
       trazendo a arma para o centro. Sem bonequinho. */
    var recuo = eu.recuo * H * 0.02;
    var balancoX = Math.sin(eu.balanco) * W * 0.006;
    var balancoY = Math.abs(Math.cos(eu.balanco)) * H * 0.008 * (1 - (eu.pouso || 0) * 0.5);
    var noBolso = jogo.modo === 'explorando';
    var armaX = noBolso ? W * 0.68 + balancoX : (eu.miraFina ? W * 0.5 : W * 0.56 + balancoX);
    var armaY = H + recuo + balancoY + (eu.recarregando > 0 ? H * 0.05 : 0) + (noBolso ? H * 0.24 : 0);
    ctx.save();
    ctx.translate(armaX, armaY);
    ctx.rotate((eu.miraFina ? 0 : -0.045) - eu.recuo * 0.035);
    var u = H / 720 * (eu.miraFina ? 1.18 : 1);
    ctx.fillStyle = '#14181f';
    ctx.beginPath();
    ctx.moveTo(-36 * u, 0); ctx.lineTo(-17 * u, -152 * u); ctx.lineTo(11 * u, -160 * u);
    ctx.lineTo(32 * u, -62 * u); ctx.lineTo(62 * u, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a323f';
    ctx.fillRect(-13 * u, -196 * u, 27 * u, 42 * u);
    ctx.fillStyle = '#232a36';
    ctx.fillRect(-7 * u, -256 * u, 15 * u, 104 * u);
    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(-4.5 * u, -272 * u, 10 * u, 20 * u);
    ctx.fillRect(-1.5 * u, -296 * u, 4 * u, 26 * u);
    ctx.fillRect(-11 * u, -210 * u, 23 * u, 7 * u);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-7 * u, -198 * u, 15 * u, 5 * u);
    ctx.fillStyle = '#333d4d';
    ctx.beginPath();
    ctx.moveTo(9 * u, -122 * u); ctx.lineTo(47 * u, -98 * u); ctx.lineTo(55 * u, -34 * u); ctx.lineTo(25 * u, -72 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b212c';
    ctx.beginPath();
    ctx.moveTo(-16 * u, -96 * u); ctx.lineTo(-30 * u, -30 * u); ctx.lineTo(-8 * u, -26 * u); ctx.lineTo(-2 * u, -92 * u);
    ctx.closePath(); ctx.fill();
    if (eu.clarão > 0) {
      ctx.fillStyle = 'rgba(255,205,90,.95)';
      ctx.beginPath();
      var raioClarão = 46 * u;
      for (var k = 0; k < 8; k++) {
        var a2 = k * Math.PI / 4;
        var rr = k % 2 ? raioClarão * 0.38 : raioClarão;
        ctx.lineTo(Math.cos(a2) * rr, -304 * u + Math.sin(a2) * rr);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    /* Mira central, que fecha na mira fina, abre com a dispersão de
       verdade do tiro e marca o acerto. */
    var cx = W / 2, cy = horizonte;
    if (jogo.modo === 'x1') {
    var gap = Math.min(H * 0.085,
      H * (eu.miraFina ? 0.008 : 0.014) + (eu.dispersao || 0) * H * 1.05 + eu.recuo * H * 0.006);
    var braco = H * 0.026;
    ctx.strokeStyle = eu.acertoEm > 0 ? '#ff5d5d' : 'rgba(238,241,248,.95)';
    ctx.lineWidth = Math.max(1.5, H * 0.0022); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - gap - braco, cy); ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + braco, cy);
    ctx.moveTo(cx, cy - gap - braco); ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + braco);
    if (eu.acertoEm > 0) {
      var d = H * 0.02;
      ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx - d * 0.4, cy - d * 0.4);
      ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx + d * 0.4, cy - d * 0.4);
      ctx.moveTo(cx - d, cy + d); ctx.lineTo(cx - d * 0.4, cy + d * 0.4);
      ctx.moveTo(cx + d, cy + d); ctx.lineTo(cx + d * 0.4, cy + d * 0.4);
    }
    ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.6, H * 0.0026), 0, Math.PI * 2); ctx.fill();
    }

    /* Dano recebido: vinheta vermelha; vida baixa pulsa. */
    var pulso = eu.vida < 35 ? 0.14 + 0.1 * Math.sin(jogo.tempo * 6) : 0;
    var vinheta = Math.min(0.62, eu.danoEm * 0.9 + pulso);
    if (vinheta > 0.02) {
      var grad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
      grad.addColorStop(0, 'rgba(160,20,30,0)');
      grad.addColorStop(1, 'rgba(160,20,30,' + vinheta + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
    /* Direção do dano recebido: arco curto ao redor da mira apontando
       de onde veio o tiro, sem poluir a tela. */
    if (eu.danoDirecaoEm > 0) {
      var centroArco = eu.danoDirecao - Math.PI / 2;
      ctx.strokeStyle = 'rgba(255,70,70,' + Math.min(0.9, eu.danoDirecaoEm) + ')';
      ctx.lineWidth = Math.max(3, H * 0.012);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, H * 0.105, centroArco - 0.42, centroArco + 0.42);
      ctx.stroke();
    }
    if (eu.renasceEm > 0 && !jogo.fim) {
      ctx.fillStyle = 'rgba(4,10,24,.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#eef1f8';
      ctx.font = '700 ' + Math.max(18, Math.round(H * 0.04)) + 'px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Você caiu. Renasce em ' + Math.ceil(eu.renasceEm) + '…', W / 2, H / 2);
    }

    /* Radar da região inteira: distritos, vinte pontos, rival e você. */
    var radar = Math.min(W, H) * 0.24, rx = W - radar - 16, ry = H * 0.15;
    ctx.fillStyle = '#0a1428';
    ctx.beginPath(); ctx.arc(rx + radar / 2, ry + radar / 2, radar / 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(rx + radar / 2, ry + radar / 2, radar / 2 - 2, 0, Math.PI * 2); ctx.clip();
    var escala = radar / TAM;
    for (var my = 0; my < TAM; my++) for (var mx = 0; mx < TAM; mx++) {
      var tipoCelula = jogo.mapa.grade[my][mx];
      if (tipoCelula > 0) {
        ctx.fillStyle = DISTRITOS[tipoCelula - 1].cor;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(rx + mx * escala, ry + my * escala, escala + 0.5, escala + 0.5);
      }
    }
    ctx.globalAlpha = 1;
    jogo.mapa.pontos.forEach(function (p) {
      ctx.fillStyle = p.visitado ? '#7fc7a5' : '#e8c15a';
      ctx.beginPath();
      ctx.arc(rx + p.x * escala, ry + p.y * escala, Math.max(1.8, radar * 0.012), 0, Math.PI * 2);
      ctx.fill();
    });
    if (jogo.modo === 'explorando') {
      /* Praça única em anel dourado e presenças armadas em dourado. */
      ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(rx + PRACA.x * escala, ry + PRACA.y * escala, radar * 0.085, 0, Math.PI * 2); ctx.stroke();
      (jogo.coberturas || []).forEach(function (c) {
      ctx.fillStyle = c.tipo === 'arvore' ? '#3d8a52' : '#e8c15a';
      ctx.fillRect(rx + c.x * escala - 2, ry + c.y * escala - 2, 4, 4);
    });
    jogo.presencas.forEach(function (p) {
        ctx.fillStyle = p.procurando ? '#e8c15a' : '#eef1f8';
        ctx.beginPath(); ctx.arc(rx + p.x * escala, ry + p.y * escala, Math.max(2.6, radar * 0.022), 0, Math.PI * 2); ctx.fill();
      });
    } else if (rival.renasceEm <= 0) {
      ctx.fillStyle = '#ff5d5d';
      ctx.beginPath(); ctx.arc(rx + rival.x * escala, ry + rival.y * escala, Math.max(3, radar * 0.026), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#eef1f8';
    ctx.beginPath(); ctx.arc(rx + eu.x * escala, ry + eu.y * escala, Math.max(3, radar * 0.028), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#eef1f8'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + eu.x * escala, ry + eu.y * escala);
    ctx.lineTo(rx + (eu.x + Math.cos(eu.ang) * 2.2) * escala, ry + (eu.y + Math.sin(eu.ang) * 2.2) * escala);
    ctx.stroke();
    ctx.restore();

    if (jogo.avisoEm > 0 && jogo.aviso) {
      ctx.font = '600 ' + Math.max(14, Math.round(H * 0.026)) + 'px system-ui,sans-serif';
      var tw = ctx.measureText(jogo.aviso).width + 38;
      var tx = (W - tw) / 2, ty = H * 0.12;
      ctx.fillStyle = '#0a1428';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, ty, tw, H * 0.056, 999); else ctx.rect(tx, ty, tw, H * 0.056);
      ctx.fill(); ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#eef1f8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(jogo.aviso, W / 2, ty + H * 0.029);
    }
    if (jogo.registro.length) {
      ctx.font = '600 ' + Math.max(12, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      jogo.registro.forEach(function (linha, indice) {
        ctx.fillStyle = 'rgba(238,241,248,' + (0.92 - indice * 0.2) + ')';
        ctx.fillText(linha, 16, H * 0.2 + indice * H * 0.032);
      });
    }

    hudOnde.innerHTML = '<b>' + esc(jogo.lugar) + '</b><br>' + jogo.regiao.nome + ' · ' + distritoDe(eu) +
      '<br>Pontos das cartas: <b>' + jogo.visitados + ' de 20</b>' +
      '<br><button class="voltar-globo" type="button" id="tiro-sair" title="Voltar ao explorar" aria-label="Voltar ao explorar">' + GLOBO_SVG + '</button>';
    var sair = document.getElementById('tiro-sair');
    if (sair && !sair.__ligado) { sair.__ligado = true; sair.addEventListener('click', sairDaSala); }
    hudPlacar.innerHTML = jogo.modo === 'explorando'
      ? '⚔ praça · <b>' + jogo.presencas.length + ' online</b>' +
        (jogo.procurando ? '<br>procurando X1…' : '<br>X procura · E convida')
      : 'X1 · primeiro a ' + META + '<br><b>Felipe ' + eu.pontos + ' × ' + rival.pontos + ' ' + rival.nome + '</b>';
    hudVida.innerHTML = 'Vida <b>' + Math.max(0, Math.round(eu.vida)) + '</b>' +
      '<div class="barra"><i style="width:' + Math.max(0, eu.vida) + '%"></i></div>' +
      '<div class="barra folego"><i style="width:' + Math.round(eu.folego * 100) + '%' +
      (eu.exausto ? ';background:#e07a5f' : '') + '"></i></div>' +
      (eu.exausto ? '<div style="color:#e8a08a;font-size:12px">Fôlego exausto, recupere para correr</div>' : '');
    if (botaoToqueMira && botaoToqueMira.classList) botaoToqueMira.classList.toggle('ativo', !!eu.miraFina);
    if (botaoToqueCorrer && botaoToqueCorrer.classList) botaoToqueCorrer.classList.toggle('ativo', !!teclas['shift']);
    hudMunicao.innerHTML = jogo.modo === 'explorando'
      ? '⚔ no bolso · ' + loadoutAtual.nome
      : (eu.recarregando > 0 ? 'Recarregando…'
        : 'Munição <b>' + eu.municao + ' / ' + loadoutAtual.pente + '</b> · reserva ' + eu.reserva + ' · ' + loadoutAtual.nome);
  }

  /* Ganchos de teste: exercitam o código real sem depender de clique. */
  window.__aagoraTiro = {
    abrir: abrir,
    fechar: fechar,
    salas: function () { return 0; },
    entrarRegiao: function (i) { entrarSala({ nome: 'Teste', regiao: i, distrito: 'Ágora', rival: 'Marina' }); },
    /* Exploração da região inteira, provada por busca nas ruas. */
    exploracao: function () {
      return REGIOES.map(function (regiao, i) {
        var mapa = mapas[i];
        var visto = alcancaveis(mapa);
        var pontosAlcancaveis = mapa.pontos.filter(function (p) {
          return visto[Math.floor(p.y) * TAM + Math.floor(p.x)];
        }).length;
        var ruas = 0, ruasVistas = 0;
        for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++) {
          if (mapa.grade[y][x] === 0) { ruas++; if (visto[y * TAM + x]) ruasVistas++; }
        }
        var distritos = {};
        DISTRITOS.forEach(function (d, di) { distritos[d.nome] = mapa.contagem[di]; });
        return {
          regiao: regiao.nome, pontos: mapa.pontos.length,
          pontosAlcancaveis: pontosAlcancaveis,
          ruas: ruas, ruasAlcancaveis: ruasVistas, distritos: distritos
        };
      });
    },
    estado: function () {
      if (!jogo) return { aberto: raiz.classList.contains('aberto'), jogando: false, salas: 0, semSalas: true };
      return {
        aberto: true, jogando: true, sala: jogo.sala.nome, regiao: jogo.regiao.nome,
        x: jogo.eu.x, y: jogo.eu.y, ang: jogo.eu.ang, inclinacao: jogo.eu.inclinacao,
        altura: jogo.eu.altura, velAltura: jogo.eu.velAltura, noChao: jogo.eu.noChao,
        coyoteEm: jogo.eu.coyoteEm, puloBufferEm: jogo.eu.puloBufferEm, pouso: jogo.eu.pouso,
        velX: jogo.eu.velX, velY: jogo.eu.velY, velocidade: jogo.eu.velocidade,
        correndo: jogo.eu.correndo, agachado: jogo.eu.agachado, agachadoSuave: jogo.eu.agachadoSuave,
        miraFina: jogo.eu.miraFina, folego: jogo.eu.folego, exausto: jogo.eu.exausto,
        dispersao: jogo.eu.dispersao, dispersaoTiro: jogo.eu.dispersaoTiro,
        cadenciaEm: jogo.eu.cadenciaEm, gatilho: jogo.eu.gatilho, recuoMira: jogo.eu.recuoMira,
        mouseRestoAng: jogo.eu.mouseRestoAng, mouseRestoIncl: jogo.eu.mouseRestoIncl,
        danoDirecao: jogo.eu.danoDirecao, danoDirecaoEm: jogo.eu.danoDirecaoEm,
        ultimoDano: jogo.eu.ultimoDano, recarregando: jogo.eu.recarregando,
        vida: jogo.eu.vida, municao: jogo.eu.municao, reserva: jogo.eu.reserva,
        rivalVida: jogo.rival.vida, rivalNome: jogo.rival.nome,
        rivalX: jogo.rival.x, rivalY: jogo.rival.y, rivalDestravas: jogo.rival.destravas,
        pontos: jogo.eu.pontos, rivalPontos: jogo.rival.pontos, loadout: loadoutAtual.id, pente: loadoutAtual.pente,
        distrito: distritoDe(jogo.eu), visitados: jogo.visitados, fim: jogo.fim,
        modo: jogo.modo, armaBolso: jogo.modo === 'explorando',
        procurando: !!jogo.procurando,
        presencas: jogo.presencas.length,
        lugar: jogo.lugar, coberturas: (jogo.coberturas || []).length,
        tiposCobertura: (jogo.coberturas || []).map(function (c) { return c.tipo; }),
        duasPracas: !!jogo.duasPracas, party: jogo.party.estado, semSalas: true,
        presencasProcurando: jogo.presencas.filter(function (p) { return p.procurando; }).length,
        convite: jogo.convite ? jogo.convite.de.nome : null,
        conviteMeu: !!(jogo.convite && jogo.convite.meu),
        perto: (function () { var p = presencaPerto(4.5); return p ? p.nome : null; })(),
        distanciaPraca: Math.hypot(jogo.eu.x - PRACA.x, jogo.eu.y - PRACA.y)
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
      if (!livre(jogo.mapa, jogo.rival.x, jogo.rival.y) || !visivel(jogo.eu, jogo.rival)) {
        jogo.eu.x = 12.5; jogo.eu.y = 20.5; jogo.eu.ang = -Math.PI / 2;
        jogo.rival.x = 12.5; jogo.rival.y = 17.5;
      }
      jogo.rival.rota = [];
      return true;
    },
    loadout: function (id) {
      if (id) { loadoutAtual = LOADOUTS.filter(function (l) { return l.id === id; })[0] || loadoutAtual; }
      return loadoutAtual.id;
    },
    revancheVisivel: function () { return caixaRevanche.style.display === 'flex'; },
    revanche: function () { if (jogo && jogo.fim) entrarSala(jogo.sala); return !!jogo && !jogo.fim; },
    forcarFim: function () { if (!jogo) return false; jogo.eu.pontos = META - 1; jogo.rival.vida = 1; return true; },
    atirar: atirar,
    recarregar: recarregar,
    pular: pular,
    tecla: function (nome, ativo) { teclas[String(nome).toLowerCase()] = !!ativo; },
    gatilho: function (ativo) { if (jogo) jogo.eu.gatilho = !!ativo; },
    miraFina: function (ativo) { if (jogo) jogo.eu.miraFina = !!ativo; },
    teleportar: function (x, y, ang) {
      if (!jogo) return false;
      jogo.eu.x = x; jogo.eu.y = y;
      if (typeof ang === 'number') jogo.eu.ang = ang;
      jogo.eu.velX = 0; jogo.eu.velY = 0; jogo.eu.velocidade = 0;
      return true;
    },
    simularMouse: function (dx, dy, modo) { return aplicarMouse(dx, dy, modo || 'travado'); },
    andar: function (segundos) {
      teclas['w'] = true;
      var passos = Math.max(1, Math.round((segundos || 0.5) / 0.05));
      for (var i = 0; i < passos; i++) atualizar(0.05);
      teclas['w'] = false;
      desenhar();
    },
    avancar: function (segundos) {
      var passos = Math.max(1, Math.round((segundos || 1) / 0.05));
      for (var i = 0; i < passos; i++) atualizar(0.05);
      desenhar();
    },
    irAoPonto: function (numero) {
      if (!jogo) return false;
      var p = jogo.mapa.pontos[numero - 1];
      jogo.eu.x = p.x; jogo.eu.y = p.y;
      atualizar(0.05);
      return jogo.visitados;
    },
    desenhar: desenhar,
    sairDaSala: sairDaSala,
    andarArmado: function (i) { entrarExploracao(i || 0); return jogo.modo; },
    abrir: function () { abrir(); return jogo ? jogo.modo : null; },
    trocarLoadout: trocarLoadout, partyNaPraca: partyNaPraca,
    coberturaEntre: function (ax, ay, bx, by, agachado) {
      var c = coberturaBloqueia({ x: ax, y: ay, agachado: !!agachado }, { x: bx, y: by, agachado: !!agachado });
      return c ? c.tipo : null;
    },
    anunciar: anunciarX1,
    convidar: convidarPerto,
    aceitarConvite: aceitarConvite,
    voltarAndar: voltarAndar,
    irPraca: function () {
      if (!jogo) return false;
      jogo.eu.x = 12.5; jogo.eu.y = 18.5; jogo.eu.ang = -Math.PI / 2;
      jogo.eu.velX = 0; jogo.eu.velY = 0;
      atualizar(0.05); desenhar();
      return distritoDe(jogo.eu);
    }
  };
}());
