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
   O modo de carro continua separado, sem conectar os dois modos.
   Refação de 2026-12-25 22h21 (Felipe: oponente bugado e parado
   andando, cenário poluído e colorido, fluidez primeiro): IA com
   estados; paleta dessaturada coesa; HUD em vidro fumê com fio
   dourado fino. Inspiração de gênero só como princípio de layout e
   paleta, sem código, arte ou marca de terceiro.
   Correção de Felipe em 2026-12-26 06h27: a arena circular entendeu
   tudo errado. Praça de jogo de tiro não é disco nem anel: é
   circuito para transitar dando voltas, mapa ortogonal de rotas com
   loop de circulação, duas lanes, meio contestado, becos estreitos
   de ligação e spawns opostos protegidos. O círculo fica só onde é
   círculo de verdade: botão, balão e ícone.
   Felipe (2026-12-26 07h03): ESC nunca sai sozinho — abre o painel
   lateral e ESC de novo volta ao jogo; sair só pelo botão Sair do
   painel. Fora da partida ninguém anda armado na rua: mão no bolso,
   civilizado, e a arma só aparece no X1/X2. Por ora procurar partida
   é só X1 e X2 (você + aliado IA contra dois rivais IA), sem X3/X5.
   Sem botões sobre o mapa/radar (Felipe, 2026-12-26 10h27):
   procurar, convidar, aceitar, recusar e loadout moram no painel
   do ESC e nas teclas X/V/E/Enter/N/L, com o mapa limpo.
   Felipe (2026-12-26 10h45): fluxo fluido Universo -> mapa 2D da
   região -> ícone Mira -> explorando a pé naquela região. ESC abre
   a interface com o mapa 2D da região (distritos nomeados dos
   dados existentes, praça da Ágora no centro), trocar de distrito
   ou de região pelo painel ou andando, clicar no mapa marca
   objetivo com guia dourada discreta, procurar X1/X2, convidar,
   aceitar, recusar, Prosa acessível no painel e sair só clicando.
   Quatro praças, uma por região liberada: a arena X1/X2 é o
   circuito fechado da praça daquela região, com a paleta dela; a
   exploração é o mesmo universo aberto. Tela limpa, mapa sempre
   no mesmo lugar, nenhum botão sobre o radar. */
(function () {
  'use strict';

  /* Cada região tem os mesmos distritos da dinâmica, com pesos
     diferentes: habitação é maior na Frente Popular e menor no
     BR-1964, o quartel pesa no BR-1964 e na Frente Nacional, o campus
     pesa na Oposição. O tamanho muda; a dinâmica, não. */
  /* Paleta unificada e dessaturada (Felipe, 2026-12-25 22h21):
     areia, concreto, verde-musgo e azul-marinho do Àagora; o distrito
     muda o tom dentro da mesma família e a cor viva fica só como
     acento fino de facção, nunca a parede inteira gritando. */
  var DISTRITOS = [
    { id: 'habitacao', nome: 'Habitação popular', cor: '#8a7358', acento: '#a9714b', textura: 'tijolo' },
    { id: 'campus', nome: 'Campus', cor: '#5d6b74', acento: '#4a6b8a', textura: 'vidro' },
    { id: 'protesto', nome: 'Rua de protesto', cor: '#7d6a63', acento: '#8a4a52', textura: 'faixas' },
    { id: 'bairros', nome: 'Bairros', cor: '#66705a', acento: '#5d7350', textura: 'casas' },
    { id: 'agora', nome: 'Ágora', cor: '#94855f', acento: '#c9a227', textura: 'colunas' },
    { id: 'porto', nome: 'Porto', cor: '#5f6e6a', acento: '#47726c', textura: 'container' },
    { id: 'industrial', nome: 'Zona industrial', cor: '#6a6672', acento: '#5d5a78', textura: 'fabrica' }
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
  /* Circuito do X1 (correção de Felipe, 2026-12-26 06h27): praça de
     jogo de tiro não é disco nem anel, é circuito para transitar
     dando voltas. Mapa ortogonal de rotas na grade 29x29, aprendível
     como mapa de FPS de verdade:
       - loop principal retangular de circulação, avenida dupla de
         duas casas encostada nas bordas, para dar a volta inteira;
       - lane norte (A) e lane sul (B), avenidas duplas horizontais;
       - avenidas verticais duplas oeste e leste ligando loop, lanes
         e corredores do meio;
       - meio contestado: praça da Ágora retangular no centro, com
         as coberturas consignadas e seis portas desencontradas,
         para não existir linha de tiro reta atravessando o mapa;
       - becos de uma casa só cortando os quarteirões e ligando as
         lanes ao meio ao norte e ao sul da praça;
       - spawns opostos a oeste e leste sobre o loop, com três saídas
         cada um (norte e sul pelo loop, meio pelo corredor) e sem
         linha de tiro direta de um spawn ao outro;
       - distritos como quarteirões e blocos retangulares nas bordas,
         Ágora no meio; a semente da região gira só a paleta dos
         blocos, a geometria do circuito é a mesma e se aprende.
     Simetria de meia-volta: o que um lado tem, o outro tem girado,
     justiça do X1. Nenhum beco morto: toda casa de chão tem pelo
     menos duas saídas e pelo menos três rotas spawn a spawn são
     disjuntas no meio (lane norte, praça e lane sul), provado na
     suíte. Explorar andando continua na região inteira de ruas e
     vinte pontos; o circuito é só do X1. */
  function gerarArena(regiao) {
    var grade = [], y, x;
    var contagem = DISTRITOS.map(function () { return 0; });
    /* Começa tudo bloco e escava o chão por retângulos nomeados:
       [x0, y0, x1, y1] inclusivos. Cada escavação entra também
       girada de meia-volta, para a simetria nascer da construção. */
    for (y = 0; y < TAM; y++) grade.push(new Array(TAM).fill(1));
    function escavar(x0, y0, x1, y1) {
      for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
        grade[yy][xx] = 0;
        grade[TAM - 1 - yy][TAM - 1 - xx] = 0;
      }
    }
    /* Loop principal retangular, avenida dupla nas bordas. */
    escavar(2, 2, 26, 3); escavar(2, 25, 26, 26);
    escavar(2, 2, 3, 26); escavar(25, 2, 26, 26);
    /* Lane norte (A) e lane sul (B), avenida dupla. */
    escavar(3, 7, 25, 8); escavar(3, 20, 25, 21);
    /* Avenidas verticais duplas oeste e leste. */
    escavar(7, 3, 8, 25); escavar(20, 3, 21, 25);
    /* Corredores do meio até as avenidas verticais, desencontrados
       de meia-volta: o do oeste entra na praça ao norte e ao sul, o
       do leste entra girado, sem reta de tiro spawn a spawn. */
    escavar(3, 13, 8, 14);
    /* Praça da Ágora, meio contestado retangular. */
    escavar(11, 11, 17, 17);
    /* Portas da praça: becos de uma casa ligando lane norte e lane
       sul ao meio, e portas oeste e leste desencontradas. */
    escavar(14, 9, 14, 10);   /* beco norte: lane A -> praça */
    escavar(9, 11, 10, 11);   /* porta oeste alta */
    escavar(9, 15, 10, 15);   /* porta oeste baixa */
    /* Becos de uma casa cortando os quarteirões laterais, atalho
       entre o loop e as avenidas verticais. */
    escavar(4, 10, 6, 10);
    escavar(4, 18, 6, 18);
    /* Distritos em quarteirões retangulares: zonas de bloco nas
       bordas, Ágora abraçando a praça. A região gira a paleta dos
       seis distritos de borda; a Ágora fica no meio. */
    var paleta = [0, 1, 2, 3, 5, 6];
    var giro = regiao.semente % paleta.length;
    var zonas = [0, 1, 2, 3, 4, 5, 2, 3, 0, 1];
    function distritoDoBloco(bx, by) {
      if (bx >= 9 && bx <= 19 && by >= 9 && by <= 19) return 4; /* Ágora */
      var zona;
      if (by <= 6) zona = bx <= 6 ? 0 : (bx <= 14 ? 1 : (bx <= 21 ? 2 : 3));
      else if (by >= 22) zona = bx <= 6 ? 6 : (bx <= 14 ? 7 : (bx <= 21 ? 8 : 9));
      else zona = bx <= 14 ? 4 : 5;
      return paleta[(zonas[zona] + giro) % paleta.length];
    }
    for (y = 0; y < TAM; y++) for (x = 0; x < TAM; x++) {
      if (grade[y][x] === 0) continue;
      grade[y][x] = distritoDoBloco(x, y) + 1;
      contagem[grade[y][x] - 1]++;
    }
    /* Vinte pontos das cartas nos cruzamentos do circuito: cantos do
       loop, encontros das lanes com as avenidas e portas da praça. */
    var cruzamentos = [[2, 2], [26, 26], [14, 2], [14, 26], [26, 2], [2, 26],
      [7, 7], [21, 21], [14, 7], [14, 21], [21, 7], [7, 21],
      [7, 14], [21, 14], [14, 11], [14, 17], [11, 14], [17, 14],
      [8, 20], [20, 8]];
    var pontos = cruzamentos.map(function (c, n) {
      return { numero: n + 1, x: c[0] + 0.5, y: c[1] + 0.5,
               distrito: DISTRITOS[distritoDoBloco(c[0], c[1])].nome,
               visitado: false };
    });
    return { grade: grade, pontos: pontos, contagem: contagem,
             arena: true, circuito: true };
  }
  /* Coberturas do circuito: praça central consignada mais cobertura
     de alturas variadas nas lanes, nas avenidas, no loop e nos
     corredores do meio, sempre em pares de meia-volta e sem selar
     passagem nenhuma (avenida dupla continua passando ao lado).
     Banco protege agachado, parede tapa em pé. */
  function coberturasDaArena(regiao, mapa) {
    var base = coberturasDoLugar(regiao, { contagem: [0, 0, 0, 0, 0, 0, 0] });
    var lista = base.lista.slice();
    var medidas = { banco: [0.34, 0.62], parede: [0.45, 1.0],
                    arvore: [0.3, 1.4], cerca: [0.42, 0.8] };
    function por(tipo, x, y, rotulo) {
      lista.push({ tipo: tipo, x: x, y: y, raio: medidas[tipo][0],
                   altura: medidas[tipo][1], rotulo: rotulo });
      lista.push({ tipo: tipo, x: TAM - x, y: TAM - y, raio: medidas[tipo][0],
                   altura: medidas[tipo][1], rotulo: rotulo });
    }
    por('banco', 10.5, 7.5, 'Banco da lane norte');
    por('parede', 18.5, 8.5, 'Parede da lane norte');
    por('parede', 5.5, 8.5, 'Parede da lane norte');
    por('cerca', 7.5, 10.5, 'Cerca da avenida oeste');
    por('arvore', 8.5, 17.5, 'Árvore da avenida oeste');
    por('banco', 14.5, 2.5, 'Banco do loop norte');
    por('parede', 2.5, 8.5, 'Parede do loop oeste');
    por('banco', 5.5, 13.5, 'Banco do corredor do meio');
    por('arvore', 11.5, 16.5, 'Árvore da praça');
    por('cerca', 17.5, 16.5, 'Cerca da praça');
    return { lista: lista, duasPracas: false,
             lugar: 'Circuito da Ágora · ' + regiao.nome };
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
  /* Busca de caminho em largura com pai em vetor e fila por índice,
     sem custo quadrático. Alvo dentro de parede ou cobertura encaixa
     na casa livre mais próxima: rota vazia para sempre era o rival
     parado no nascimento quando o alvo caía num quarteirão. */
  function casaLivrePerto(mapa, cx, cy) {
    if (cx >= 0 && cy >= 0 && cx < TAM && cy < TAM && mapa.grade[cy][cx] === 0) return [cx, cy];
    for (var r = 1; r < TAM; r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        var nx = cx + dx, ny = cy + dy;
        if (nx >= 0 && ny >= 0 && nx < TAM && ny < TAM && mapa.grade[ny][nx] === 0) return [nx, ny];
      }
    }
    return [cx, cy];
  }
  function caminho(mapa, deX, deY, paraX, paraY) {
    var inicio = casaLivrePerto(mapa, Math.floor(deX), Math.floor(deY));
    var fim = casaLivrePerto(mapa, Math.floor(paraX), Math.floor(paraY));
    var pai = new Int32Array(TAM * TAM).fill(-2);
    var fila = [inicio[1] * TAM + inicio[0]];
    pai[fila[0]] = -1;
    var cabeca = 0, alvo = fim[1] * TAM + fim[0];
    while (cabeca < fila.length) {
      var atual = fila[cabeca++];
      if (atual === alvo) break;
      var ax = atual % TAM, ay = (atual / TAM) | 0;
      var viz = [atual + 1, atual - 1, atual + TAM, atual - TAM];
      var ok = [ax + 1 < TAM, ax > 0, ay + 1 < TAM, ay > 0];
      for (var i = 0; i < 4; i++) {
        if (!ok[i] || pai[viz[i]] !== -2) continue;
        if (mapa.grade[(viz[i] / TAM) | 0][viz[i] % TAM] !== 0) continue;
        pai[viz[i]] = atual;
        fila.push(viz[i]);
      }
    }
    if (pai[alvo] === -2) return [];
    var rota = [], no = alvo;
    while (no !== -1) { rota.push({ x: (no % TAM) + 0.5, y: ((no / TAM) | 0) + 0.5 }); no = pai[no]; }
    rota.reverse();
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
    '#tiro-btn,#carro-btn{position:fixed;top:14px;right:54px;z-index:60;width:32px;height:32px;min-width:32px;min-height:32px;box-sizing:border-box;border-radius:50%;display:none;place-items:center;border:1px solid #c9a227;background:#101e3d;color:#eef1f8;cursor:pointer;padding:0}',
    '#tiro-btn:hover,#tiro-btn:focus-visible,#carro-btn:hover,#carro-btn:focus-visible{color:#e8c15a;border-color:#e8c15a;outline:none}',
    '#carro-btn{right:94px}',
    '#tiro-btn svg,#carro-btn svg{width:16px;height:16px;display:block}',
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
    '#tiro .revanche{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);display:none;gap:10px;align-items:center;z-index:5;animation:mira-sobe .45s cubic-bezier(.2,.8,.25,1) both}' +
    '@keyframes mira-sobe{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}' +
    '@keyframes mira-entra{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}' +    '#tiro .revanche button{border:1px solid #e8c15a;background:rgba(201,162,39,.92);color:#101e3d;border-radius:4px 16px 4px 16px;padding:12px 22px;font-weight:700;cursor:pointer;font-size:15px}'+
    '#tiro .revanche button.voltar{background:#101e3d;color:#eef1f8}'+
    '#tiro .painel-esc{position:absolute;right:0;top:0;bottom:0;width:min(440px,94vw);overflow-y:auto;z-index:8;display:none;grid-template-columns:1fr 1fr;align-content:start;gap:5px;padding:12px 18px;box-sizing:border-box;background:rgba(6,13,29,.88);backdrop-filter:blur(10px);border-left:1px solid rgba(201,162,39,.85);box-shadow:-18px 0 44px rgba(0,0,0,.45);animation:mira-entra .35s cubic-bezier(.2,.8,.25,1) both}' +
    '#tiro .painel-esc h3{margin:0;color:#e8c15a;font-size:21px;letter-spacing:.08em;grid-column:1/-1}' +
    '#tiro .painel-esc .estado-painel,#tiro .painel-esc .mapa-esc,#tiro .painel-esc .objetivo-painel,#tiro .painel-esc .rotulo-esc,#tiro .painel-esc .chips-esc,#tiro .painel-esc .dica-painel,#tiro .painel-esc button.sair{grid-column:1/-1}' +
    '#tiro .painel-esc .estado-painel{color:rgba(238,241,248,.82);font-size:13.5px;line-height:1.55;margin:0 0 4px}' +
    '#tiro .painel-esc button{border:1px solid rgba(201,162,39,.85);background:rgba(16,30,61,.92);color:#eef1f8;border-radius:4px 16px 4px 16px;padding:8px 11px;font-size:13.5px;font-weight:700;cursor:pointer;text-align:left}' +
    '#tiro .painel-esc button:hover{border-color:#e8c15a;color:#e8c15a}' +
    '#tiro .painel-esc button.ativo{background:#c9a227;color:#101e3d}' +
    '#tiro .painel-esc button:disabled{opacity:.38;cursor:default}' +
    '#tiro .painel-esc button.sair{margin-top:auto;background:rgba(120,34,46,.92);border-color:#e07a7a;color:#fff}' +
    '#tiro .painel-esc button.sair:hover{background:rgba(150,42,56,.95);color:#fff}' +
    '#tiro .painel-esc .dica-painel{color:rgba(238,241,248,.62);font-size:12.5px;line-height:1.5;margin:0}' +
    '#tiro .painel-esc .mapa-esc{width:min(100%,220px);justify-self:center;height:auto;aspect-ratio:1;border:1px solid rgba(201,162,39,.85);border-radius:12px;background:rgba(8,17,36,.92);cursor:pointer;touch-action:manipulation}' +
    '#tiro .painel-esc .objetivo-painel{color:#e8c15a;font-size:13px;line-height:1.5;margin:0}' +
    '#tiro .painel-esc .rotulo-esc{color:rgba(238,241,248,.62);font-size:11.5px;letter-spacing:.12em;margin:2px 0 -4px}' +
    '#tiro .painel-esc .chips-esc{display:flex;flex-wrap:wrap;gap:6px}' +
    '#tiro .painel-esc .chips-esc button{padding:5px 9px;font-size:12px;border-radius:999px}' +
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
    '#tiro .hud .caixa{position:absolute;background:rgba(8,17,36,.58);backdrop-filter:blur(6px);border:1px solid rgba(201,162,39,.75);border-radius:12px;padding:8px 12px;line-height:1.45;box-shadow:inset 0 0 0 1px rgba(232,193,90,.14)}'+'#tiro .hud .caixa::before{content:"";position:absolute;top:-4px;left:14px;width:7px;height:7px;background:#e8c15a;transform:rotate(45deg)}',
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
    '#tiro .toque button{pointer-events:auto;min-width:52px;min-height:52px;border-radius:50%;border:1px solid rgba(201,162,39,.8);background:rgba(8,17,36,.6);backdrop-filter:blur(6px);color:#eef1f8;font-size:15px;font-weight:700;touch-action:none}',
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

  /* Felipe (2026-12-26 às 11h31, ordem literal): excluir o botão do
     carro atual, pegar o botão da Mira, duplicar e colocar as
     informações do carro nele. O botão antigo era desenhado dentro do
     canvas do Godot, com escala compensada à mão: continuava diferente
     em posição e geometria, parecendo outro componente ao lado da Mira
     e dos personagens. Agora ele é este clone: mesma caixa de 32, mesma
     circunferência, mesmo fundo, borda, hover, foco, tooltip e clique
     da Mira, fechando a fileira a 94 da borda (personagens a 14, Mira
     a 54, respiro de 8). Mudam só o glifo, o rótulo acessível e a ação:
     o clique marca a ponte que o Universo consome para entrar no carro
     na região em que a pessoa está (globo, Liga, cena ou mapa 2D).
     Dirigindo, ele sai e o globozinho de sair ocupa o lugar dele. */
  var botaoCarro = botao.cloneNode(false);
  botaoCarro.id = 'carro-btn';
  botaoCarro.title = 'Explorar a região de carro';
  botaoCarro.setAttribute('aria-label', 'Explorar a região de carro');
  botaoCarro.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M2 17.5v-3.6l3.8-1.9L8.4 5.6q.6-1.1 1.8-1.1h3.6q1.2 0 1.9 1.2l2 3.6 3.1 1.9q.6.4.6 1.2v5.1h-2.1"/>' +
    '<path d="M2 17.5h2.7M9.7 17.5h4.6M12.2 4.8v6"/>' +
    '<circle cx="7.2" cy="17.5" r="2.5"/><circle cx="16.8" cy="17.5" r="2.5"/>' +
    '<circle cx="20.2" cy="14.2" r="0.9" fill="currentColor" stroke="none"/></svg>';
  document.body.appendChild(botaoCarro);
  botaoCarro.addEventListener('click', function () {
    /* Exploracao consagrada (Felipe, 2026-12-26): clicar no carro
       explora dirigindo no mesmo mundo do pedestre (cena unica Godot),
       nao mais na exploracao separada antiga. */
    window.location.href = 'exploracao/?modo=carro';
  });
  function mundoCarregou() {
    return !document.getElementById('carregando');
  }
  function globoPronto() {
    var u = window.__aagoraUniverso;
    return mundoCarregou() && !!(u && u.pronto);
  }
  setInterval(function () {
    botao.style.display = globoPronto() ? 'grid' : 'none';
    var u = window.__aagoraUniverso;
    var noExplorar = u && (u.estado === 'globo' || u.estado === 'liga' ||
      u.estado === 'cena' || u.estado === 'regiao');
    botaoCarro.style.display = (globoPronto() && noExplorar) ? 'grid' : 'none';
  }, 250);

  var GLOBO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.5 12h17M5.2 7h13.6M5.2 17h13.6"/></svg>';
  var raiz = document.createElement('div');
  raiz.id = 'tiro';
  raiz.setAttribute('role', 'dialog');
  raiz.setAttribute('aria-label', 'Mira, modo de tiro em primeira pessoa');
  /* Sem introdução nem salas (Felipe 17h38): Mira só pelo explorar. */
  raiz.innerHTML =
    '<div class="jogo"><canvas></canvas><div class="revanche"><button type="button" data-acao="revanche">Revanche em um clique</button><button type="button" class="voltar" data-acao="andar-de-novo">Voltar a andar</button><button type="button" class="voltar-globo" data-acao="salas" title="Sair do Mira" aria-label="Sair do Mira">' + GLOBO_SVG + '</button></div>' +
    '<aside class="painel-esc" aria-label="Painel do Mira">' +
      '<h3>MIRA</h3><p class="estado-painel"></p>' +
      '<canvas class="mapa-esc" width="360" height="360" title="Mapa da região: clique para marcar objetivo" aria-label="Mapa 2D da região, clique para marcar objetivo"></canvas>' +
      '<p class="objetivo-painel"></p>' +
      '<p class="rotulo-esc">DISTRITO — TOCAR VAI PARA LÁ</p>' +
      '<div class="chips-esc distritos-esc">' +
      DISTRITOS.map(function (d) {
        return '<button type="button" data-distrito="' + d.id + '">' +
          (d.id === 'agora' ? 'Praça da Ágora' : d.nome) + '</button>';
      }).join('') + '</div>' +
      '<p class="rotulo-esc">REGIÃO — UMA PRAÇA POR REGIÃO</p>' +
      '<div class="chips-esc regioes-esc">' +
      REGIOES.map(function (r, i) {
        return '<button type="button" data-regiao="' + i + '">' + r.nome + '</button>';
      }).join('') + '</div>' +
      '<button type="button" data-painel="procurar-x1">⚔ Procurar X1</button>' +
      '<button type="button" data-painel="procurar-x2">⚔⚔ Procurar X2</button>' +
      '<button type="button" data-painel="convidar">✉ Convidar quem está perto</button>' +
      '<button type="button" data-painel="aceitar" style="display:none">✓ Aceitar convite</button>' +
      '<button type="button" data-painel="recusar" style="display:none">✕ Recusar convite</button>' +
      '<button type="button" data-painel="cancelar" style="display:none">Cancelar busca</button>' +
      '<button type="button" data-painel="loadout">◐ Loadout</button>' +
      '<button type="button" data-painel="limpar-objetivo" style="display:none">◆ Limpar objetivo</button>' +
      '<button type="button" data-painel="prosa">💬 Prosa</button>' +
      '<button type="button" data-painel="voltar">Voltar ao jogo (Esc)</button>' +
      '<p class="dica-painel">Esc abre e fecha, nunca sai. Clique no mapa marca objetivo; tocar num distrito vai para lá. X X1 · V X2 · E convida · Enter aceita · N recusa · L loadout.</p>' +
      '<button type="button" class="sair" data-painel="sair">Sair do Mira</button></aside><div class="hud">' +
      '<div class="caixa onde"></div><div class="caixa placar"></div>' +
      '<div class="caixa vida"></div><div class="caixa municao"></div>' +
      '<div class="caixa dica">W A S D anda · Shift corre · Espaço pula · C agacha · mouse mira · clique atira, segure para sequência · botão direito mira fina · R recarrega · Esc painel</div>' +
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
  var caixaPainel = raiz.querySelector('.painel-esc');
  var painelEstado = caixaPainel.querySelector('.estado-painel');
  var painelBotoes = {};
  ['procurar-x1', 'procurar-x2', 'convidar', 'aceitar', 'recusar', 'cancelar', 'loadout', 'limpar-objetivo', 'prosa', 'voltar', 'sair'].forEach(function (acao) {
    painelBotoes[acao] = caixaPainel.querySelector('[data-painel="' + acao + '"]');
  });
  painelBotoes['procurar-x1'].addEventListener('click', function () { anunciarPartida('x1'); atualizarPainel(); });
  painelBotoes['procurar-x2'].addEventListener('click', function () { anunciarPartida('x2'); atualizarPainel(); });
  painelBotoes.convidar.addEventListener('click', function () { convidarPerto(); atualizarPainel(); });
  painelBotoes.aceitar.addEventListener('click', function () { aceitarConvite(); });
  painelBotoes.recusar.addEventListener('click', function () { recusarConvite(); atualizarPainel(); });
  painelBotoes.cancelar.addEventListener('click', function () { cancelarBusca(); atualizarPainel(); });
  painelBotoes.loadout.addEventListener('click', function () { trocarLoadout(); atualizarPainel(); });
  painelBotoes.voltar.addEventListener('click', function () { fecharPainelEsc(true); });
  painelBotoes['limpar-objetivo'].addEventListener('click', function () { limparObjetivo(); atualizarPainel(); });
  painelBotoes.prosa.addEventListener('click', function () { abrirProsa(); });
  var mapaEsc = caixaPainel.querySelector('.mapa-esc');
  var objetivoPainel = caixaPainel.querySelector('.objetivo-painel');
  var botoesDistrito = {}, botoesRegiao = {};
  DISTRITOS.forEach(function (d) {
    var b = caixaPainel.querySelector('[data-distrito="' + d.id + '"]');
    botoesDistrito[d.id] = b;
    if (b && b.addEventListener) b.addEventListener('click', function () { irParaDistrito(d.id); atualizarPainel(); });
  });
  REGIOES.forEach(function (r, i) {
    var b = caixaPainel.querySelector('[data-regiao="' + i + '"]');
    botoesRegiao[i] = b;
    if (b && b.addEventListener) b.addEventListener('click', function () { trocarRegiao(i); });
  });
  if (mapaEsc && mapaEsc.addEventListener) mapaEsc.addEventListener('click', function (e) {
    if (!jogo) return;
    var r = mapaEsc.getBoundingClientRect ? mapaEsc.getBoundingClientRect() : null;
    var px = r && r.width ? (e.clientX - r.left) / r.width : (e.offsetX || 0) / (mapaEsc.width || 360);
    var py = r && r.height ? (e.clientY - r.top) / r.height : (e.offsetY || 0) / (mapaEsc.height || 360);
    marcarObjetivoPonto(px * TAM, py * TAM);
    atualizarPainel();
  });
  /* Sair é só aqui: clique explícito no botão Sair do painel. */
  painelBotoes.sair.addEventListener('click', function () { sairDaSala(); });
  function trocarLoadout() {
    var i = LOADOUTS.indexOf(loadoutAtual);
    loadoutAtual = LOADOUTS[(i + 1) % LOADOUTS.length];
    if (jogo) { jogo.aviso = '◐ Loadout ' + loadoutAtual.nome + ' · ' + loadoutAtual.desc; jogo.avisoEm = 2.4;
      jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva; }
    return loadoutAtual.id;
  }
  /* Por ora só X1 e X2 (Felipe, 07h03): nada de X3/X5 nos botões. */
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
        if (Math.hypot(x - c.x, y - c.y) < c.raio * 0.5) return false;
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
  var cacheDistrito = { chave: -1, nome: 'Ágora' };
  function distritoDe(p) {
    var chaveD = (jogo.mapa.arena ? 100000 : 0) + (jogo.sala.regiao || 0) * 10000 +
      Math.floor(p.x) * 32 + Math.floor(p.y);
    if (cacheDistrito.chave === chaveD) return cacheDistrito.nome;
    var melhor = null, menor = 1e9;
    for (var y = Math.max(0, Math.floor(p.y) - 2); y <= Math.min(TAM - 1, Math.floor(p.y) + 2); y++) {
      for (var x = Math.max(0, Math.floor(p.x) - 2); x <= Math.min(TAM - 1, Math.floor(p.x) + 2); x++) {
        var tipo = jogo.mapa.grade[y][x];
        if (!tipo) continue;
        var d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
        if (d < menor) { menor = d; melhor = DISTRITOS[tipo - 1].nome; }
      }
    }
    cacheDistrito.chave = chaveD;
    cacheDistrito.nome = melhor || 'Ágora';
    return cacheDistrito.nome;
  }
  /* Spawns opostos do circuito: oeste e leste sobre o loop, cada um
     com saída norte e sul pelo loop e saída do meio pelo corredor,
     sem linha de tiro direta de um ao outro. */
  function nascimento(lado, deslocamento) {
    var dy = deslocamento || 0;
    return lado === 0
      ? { x: 3.5, y: 14.5 + dy, ang: 0 }
      : { x: TAM - 3.5, y: 14.5 + dy, ang: Math.PI };
  }
  function ehPartida() {
    return !!jogo && (jogo.modo === 'x1' || jogo.modo === 'x2');
  }
  /* Combatente IA reutilizável: rival do X1, aliado e rivais do X2
     compartilham os mesmos estados, rota, strafe e rajada. */
  function criarCombatenteIA(nome, spawn, equipe) {
    return { x: spawn.x, y: spawn.y, ang: spawn.ang, vida: 100, nome: nome,
             letra: nome.charAt(0), pontos: 0, tiroEm: 0.6, equipe: equipe,
             spawn: spawn, ehIA: true, alvoAtual: null,
             rota: [], passoRota: 0, repensaEm: 0, renasceEm: 0, clarão: 0,
             querAndar: false, janelaEm: 0, janelaX: spawn.x, janelaY: spawn.y, destravas: 0,
             estado: 'cacar', estadoEm: 0, municao: 12, recarregando: 0, rajada: 0,
             reacaoEm: 0, viuEm: -9, viuDesde: 0, ultimoVistoX: 0, ultimoVistoY: 0,
             alertaX: 0, alertaY: 0, alertaEm: 0,
             strafeSinal: 1, strafeEm: 0, agachado: false, velocidade: 0, fasePasso: 0,
             velX: 0, velY: 0, agachadoSuave: 0, inclinacaoCorpo: 0, passoDist: 0,
             desvioEm: 0, desvioX: 0, desvioY: 0,
             tiros: 0, acertos: 0, coberturaAlvo: null };
  }
  function reiniciarCombatenteIA(c, spawn) {
    c.x = spawn.x; c.y = spawn.y; c.ang = spawn.ang; c.spawn = spawn;
    c.vida = 100; c.pontos = 0; c.rota = []; c.passoRota = 0;
    c.renasceEm = 0; c.tiroEm = 0.6; c.estado = 'cacar'; c.estadoEm = 0;
    c.municao = 12; c.recarregando = 0; c.rajada = 0; c.reacaoEm = 0;
    c.viuEm = -9; c.alertaEm = 0; c.velX = 0; c.velY = 0;
    c.agachado = false; c.agachadoSuave = 0; c.inclinacaoCorpo = 0;
    c.tiros = 0; c.acertos = 0; c.destravas = 0; c.alvoAtual = null;
    c.janelaEm = 0; c.janelaX = spawn.x; c.janelaY = spawn.y;
    c.desvioEm = 0; c.velocidade = 0;
  }

  /* Explorando civilizado (Felipe, 2026-12-26 07h03, superando o
     andando armado de 24/12): na rua ninguém está com arma na mão,
     mão no bolso; chega-se à praça única, procura-se X1 ou X2,
     convida-se quem está perto e aceita-se convite. A arma só
     aparece dentro da partida e some ao voltar a explorar.
     Presença fictícia de teste. */
  var PRACA = { x: 14.5, y: 14.5 }; /* Ágora, centro de toda região */
  function presencasDaPraca() {
    var nomes = ['Marina', 'Rafael', 'Luiza', 'Tomás', 'Beatriz', 'Caio', 'Duda', 'Enzo'];
    /* Ruas do contorno da Ágora: x ou y em rua (múltiplo de 4 + 0,5),
       espalhados pelos cantos e meios para não enfileirar na vista. */
    var lugares = [[12.5, 12.5], [16.5, 12.5], [16.5, 16.5], [12.5, 16.5],
                   [16.5, 14.5], [14.5, 12.5], [14.5, 16.5], [12.5, 14.5]];
    return nomes.map(function (nome, i) {
      return { nome: nome, letra: nome.charAt(0), x: lugares[i][0], y: lugares[i][1],
               armado: false, procurando: i % 3 === 0, fase: i * 1.7 };
    });
  }
  function entrarExploracao(indiceRegiao) {
    entrarSala({ nome: 'Explorando', regiao: indiceRegiao || 0, distrito: 'Ágora', rival: 'Marina' },
      { explorando: true });
  }
  function entrarSala(sala, opcoes) {
    opcoes = opcoes || {};
    var regiao = REGIOES[sala.regiao];
    var formato = opcoes.explorando ? null : (opcoes.formato || sala.formato || 'x1');
    if (formato !== 'x1' && formato !== 'x2') formato = 'x1';
    /* Partida no circuito do lugar; explorando, região inteira. */
    var mapa = opcoes.explorando ? gerarMapa(regiao) : gerarArena(regiao);
    var lugarInfo = opcoes.explorando ? coberturasDoLugar(regiao, mapa) : coberturasDaArena(regiao, mapa);
    var eu0 = opcoes.explorando ? { x: 12.5, y: 24.5, ang: -Math.PI / 2 }
      : nascimento(0, formato === 'x2' ? -1 : 0);
    var rival0 = nascimento(1, formato === 'x2' ? -1 : 0);
    jogo = {
      sala: sala, regiao: regiao, mapa: mapa,
      modo: opcoes.explorando ? 'explorando' : formato,
      formato: formato, painelAberto: false,
      pontosEquipe: { minha: 0, rival: 0 },
      presencas: presencasDaPraca(), procurando: false, procurandoFormato: null,
      coberturas: lugarInfo.lista,
      duasPracas: lugarInfo.duasPracas,
      lugar: lugarInfo.lugar,
      party: { estado: 'x1-x2', membros: [] },
      convite: null, conviteEm: 0, anuncioEm: 0, objetivo: null, objetivoChegou: null,
      eu: { nome: 'Felipe', letra: 'F', equipe: 'minha', spawn: eu0, x: eu0.x, y: eu0.y, ang: eu0.ang, inclinacao: 0, altura: 0, velAltura: 0,
            vida: 100, municao: loadoutAtual.pente, reserva: loadoutAtual.reserva, recarregando: 0, recuo: 0, clarão: 0,
            pontos: 0, folego: 1, balanco: 0, miraFina: false, danoEm: 0, acertoEm: 0, renasceEm: 0,
            velX: 0, velY: 0, velocidade: 0, correndo: false, agachado: false, agachadoSuave: 0,
            dispersao: 0.004, dispersaoTiro: 0, dispersaoEm: 0, cadenciaEm: 0, gatilho: false,
            recuoMira: 0, mouseRestoAng: 0, mouseRestoIncl: 0,
            miraSuave: 0, balancoAmp: 0, armaLagX: 0, armaLagY: 0,
            velGiro: 0, passoDist: 0, bolsoSuave: opcoes.explorando ? 1 : 0,
            recarregaSuave: 0,
            noChao: true, coyoteEm: 0.1, puloBufferEm: 0, pouso: 0,
            exausto: false, folegoAtraso: 0, danoDirecao: 0, danoDirecaoEm: 0, ultimoDano: 0 },
      rival: criarCombatenteIA(sala.rival || 'Marina', rival0, 'rival'),
      aliado: formato === 'x2'
        ? criarCombatenteIA(sala.aliado || 'Rafael', nascimento(0, 1), 'minha') : null,
      rival2: formato === 'x2'
        ? criarCombatenteIA(sala.rival2 || 'Luiza', nascimento(1, 1), 'rival') : null,
      aviso: opcoes.explorando
        ? 'Mão no bolso, civilizado. Ande até a praça e procure X1 ou X2.'
        : (formato === 'x2'
          ? 'X2 no circuito da Ágora: você e ' + (sala.aliado || 'Rafael') + ' contra ' +
            (sala.rival || 'Marina') + ' e ' + (sala.rival2 || 'Luiza') +
            '. Primeiro a ' + META + ' pontos vence.'
          : 'X1 no circuito da Ágora: lane norte, praça e lane sul. Loadout ' + loadoutAtual.nome + '. Primeiro a ' + META + ' pontos vence.'),
      avisoEm: 3.4, tempo: 0, distritoAtual: '', visitados: 0, fim: false,
      tracadores: [], registro: [], particulas: [],
      transicao: { tipo: opcoes.explorando ? 'explorar' : formato, t: 0, dur: 0.55 },
      avisoIdade: 0, avisoTexto: ''
    };
    jogo.combatentesIA = [jogo.aliado, jogo.rival, jogo.rival2].filter(Boolean);
    caixaRevanche.style.display = 'none';
    fecharPainelEsc(false);
    telaJogo.classList.add('ativo');
    ajustarCanvas();
    cancelAnimationFrame(raf);
    var ultimo = performance.now();
    var passo = function (agora) {
      var dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      var t0 = performance.now();
      atualizar(dt);
      desenhar();
      if (jogo) {
        var ms = performance.now() - t0;
        jogo.msQuadro = jogo.msQuadro ? jogo.msQuadro * 0.92 + ms * 0.08 : ms;
        jogo.quadros = (jogo.quadros || 0) + 1;
        /* Colunas adaptativas: pesou, cai a resolução do raio; sobrou
           fôlego, volta. Sem gráfico pesado, fluidez primeiro. */
        if (jogo.quadros % 45 === 0) {
          if (jogo.msQuadro > 13 && (jogo.fatorColunas || 1) > 0.55) jogo.fatorColunas = (jogo.fatorColunas || 1) - 0.15;
          else if (jogo.msQuadro < 6 && (jogo.fatorColunas || 1) < 1) jogo.fatorColunas = Math.min(1, (jogo.fatorColunas || 1) + 0.1);
        }
        raf = requestAnimationFrame(passo);
      }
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
  function rotuloFormato(f) { return f === 'x2' ? 'X2' : 'X1'; }
  /* Procurar partida: X1 ou X2, alternar cancela, trocar de formato
     troca a busca sem sair do explorar. */
  function anunciarPartida(formato) {
    if (!jogo || jogo.modo !== 'explorando') return false;
    if (formato !== 'x1' && formato !== 'x2') return false;
    if (jogo.procurandoFormato === formato) return cancelarBusca();
    jogo.procurandoFormato = formato;
    jogo.procurando = true;
    jogo.anuncioEm = 2.5;
    if (jogo.painelAberto) atualizarPainel();
    jogo.aviso = '⚔ Procurando ' + rotuloFormato(formato) + '…';
    jogo.avisoEm = 2.2;
    return formato;
  }
  function anunciarX1() { return anunciarPartida('x1') === 'x1'; }
  function cancelarBusca() {
    if (!jogo || !jogo.procurandoFormato) return false;
    var f = jogo.procurandoFormato;
    jogo.procurandoFormato = null;
    jogo.procurando = false;
    jogo.anuncioEm = 0;
    if (jogo.painelAberto) atualizarPainel();
    jogo.aviso = 'Parou de procurar ' + rotuloFormato(f) + '.';
    jogo.avisoEm = 2.2;
    return true;
  }
  function participantesPara(formato, primeiro) {
    var lista = [primeiro];
    var resto = jogo.presencas.filter(function (p) { return p !== primeiro; });
    resto.sort(function (a, b) { return (b.procurando ? 1 : 0) - (a.procurando ? 1 : 0); });
    while (lista.length < (formato === 'x2' ? 3 : 1) && resto.length) lista.push(resto.shift());
    return lista;
  }
  function convidarPerto() {
    if (!jogo || jogo.modo !== 'explorando') return false;
    var p = presencaPerto(4.5);
    if (!p) { jogo.aviso = 'Ninguém perto. Chegue na praça.'; jogo.avisoEm = 2.2; return false; }
    var formato = jogo.procurandoFormato || 'x1';
    jogo.aviso = '✉ Convite de ' + rotuloFormato(formato) + ' enviado para ' + p.nome + '…';
    jogo.avisoEm = 2.2;
    jogo.convite = { de: p, participantes: participantesPara(formato, p),
                     formato: formato, meu: true, em: 1.6, expira: 12 };
    return true;
  }
  function aceitarConvite() {
    if (!jogo || jogo.modo !== 'explorando' || !jogo.convite) return false;
    var convite = jogo.convite;
    jogo.convite = null;
    comecarPartidaNaPraca(convite);
    return true;
  }
  function recusarConvite() {
    if (!jogo || jogo.modo !== 'explorando' || !jogo.convite) return false;
    var convite = jogo.convite;
    jogo.convite = null;
    jogo.aviso = convite.meu
      ? 'Convite de ' + rotuloFormato(convite.formato) + ' cancelado.'
      : 'Convite de ' + rotuloFormato(convite.formato) + ' de ' + convite.de.nome + ' recusado.';
    jogo.avisoEm = 2.4;
    if (jogo.procurandoFormato) jogo.anuncioEm = 4;
    return true;
  }
  function comecarPartidaNaPraca(convite) {
    /* O convite é na praça andando sem arma; a partida abre no
       circuito do lugar, spawns opostos, e só aí a arma aparece. */
    var formato = convite.formato === 'x2' ? 'x2' : 'x1';
    var participantes = convite.participantes && convite.participantes.length
      ? convite.participantes : [convite.de];
    var regiao = jogo.regiao;
    jogo.mapa = gerarArena(regiao);
    var info = coberturasDaArena(regiao, jogo.mapa);
    jogo.coberturas = info.lista; jogo.duasPracas = false; jogo.lugar = info.lugar;
    jogo.modo = formato;
    jogo.formato = formato;
    jogo.procurando = false;
    jogo.procurandoFormato = null;
    jogo.pontosEquipe = { minha: 0, rival: 0 };
    var eu0 = nascimento(0, formato === 'x2' ? -1 : 0);
    jogo.eu.x = eu0.x; jogo.eu.y = eu0.y; jogo.eu.ang = eu0.ang; jogo.eu.spawn = eu0;
    jogo.eu.velX = 0; jogo.eu.velY = 0; jogo.eu.vida = 100; jogo.eu.pontos = 0;
    jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva;
    jogo.eu.renasceEm = 0; jogo.eu.gatilho = false; jogo.eu.miraFina = false;
    jogo.rival.nome = participantes[0].nome;
    jogo.rival.letra = participantes[0].letra;
    reiniciarCombatenteIA(jogo.rival, nascimento(1, formato === 'x2' ? -1 : 0));
    if (formato === 'x2') {
      var aliadoP = participantes[1] || { nome: 'Rafael', letra: 'R' };
      var rival2P = participantes[2] || { nome: 'Luiza', letra: 'L' };
      jogo.aliado = criarCombatenteIA(aliadoP.nome, nascimento(0, 1), 'minha');
      jogo.rival2 = criarCombatenteIA(rival2P.nome, nascimento(1, 1), 'rival');
    } else {
      jogo.aliado = null;
      jogo.rival2 = null;
    }
    jogo.combatentesIA = [jogo.aliado, jogo.rival, jogo.rival2].filter(Boolean);
    jogo.sala.formato = formato;
    jogo.sala.rival = jogo.rival.nome;
    jogo.sala.aliado = jogo.aliado ? jogo.aliado.nome : null;
    jogo.sala.rival2 = jogo.rival2 ? jogo.rival2.nome : null;
    jogo.particulas = [];
    jogo.tracadores = [];
    jogo.registro = [];
    jogo.transicao = { tipo: formato, t: 0, dur: 0.55 };
    jogo.fim = false;
    jogo.presencas = jogo.presencas.filter(function (q) {
      return participantes.indexOf(q) < 0;
    });
    caixaRevanche.style.display = 'none';
    fecharPainelEsc(false);
    jogo.aviso = formato === 'x2'
      ? '⚔ X2: você e ' + jogo.aliado.nome + ' contra ' + jogo.rival.nome + ' e ' +
        jogo.rival2.nome + '. Primeiro a ' + META + ' pontos.'
      : '⚔ X1 com ' + jogo.rival.nome + ' no circuito da Ágora. Primeiro a ' + META + ' pontos.';
    jogo.avisoEm = 3.2;
    som('ponto');
  }
  function comecarX1NaPraca(p) {
    comecarPartidaNaPraca({ de: p, participantes: [p], formato: 'x1' });
  }

  function voltarAndar() {
    if (!jogo) return false;
    jogo.modo = 'explorando';
    jogo.formato = null;
    jogo.mapa = gerarMapa(jogo.regiao);
    var infoAndar = coberturasDoLugar(jogo.regiao, jogo.mapa);
    jogo.coberturas = infoAndar.lista; jogo.duasPracas = infoAndar.duasPracas; jogo.lugar = infoAndar.lugar;
    jogo.eu.x = 12.5; jogo.eu.y = 18.5; jogo.eu.ang = -Math.PI / 2;
    jogo.eu.velX = 0; jogo.eu.velY = 0; jogo.eu.velocidade = 0;
    jogo.particulas = [];
    jogo.tracadores = [];
    jogo.transicao = { tipo: 'andar', t: 0, dur: 0.5 };
    jogo.fim = false;
    jogo.procurando = false;
    jogo.procurandoFormato = null;
    jogo.convite = null;
    jogo.pontosEquipe = { minha: 0, rival: 0 };
    jogo.aliado = null;
    jogo.rival2 = null;
    jogo.combatentesIA = [];
    jogo.eu.vida = 100; jogo.eu.gatilho = false; jogo.eu.miraFina = false;
    jogo.eu.renasceEm = 0;
    jogo.eu.municao = loadoutAtual.pente; jogo.eu.reserva = loadoutAtual.reserva;
    jogo.presencas = presencasDaPraca();
    caixaRevanche.style.display = 'none';
    fecharPainelEsc(false);
    jogo.aviso = 'Mão no bolso, civilizado. Andando de novo.';
    jogo.avisoEm = 2.6;
    return true;
  }
  /* ESC em camadas (Felipe, 07h03): ESC abre o painel lateral e
     libera o cursor; ESC de novo fecha o painel e retoma o controle.
     ESC nunca sai do jogo nem do modo. Sair é só o botão Sair. */
  /* Mapa 2D da região no ESC, objetivo e guia (Felipe, 10h45).
     Nomes só dos dados existentes: os sete distritos de DISTRITOS
     e a praça da Ágora no centro; nenhuma rua inventada. */
  function mapaDaRegiao() { return mapas[jogo.sala.regiao || 0]; }
  function centroDistrito(di) {
    var mapa = mapaDaRegiao(), sx = 0, sy = 0, n = 0;
    for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++)
      if (mapa.grade[y][x] === di + 1) { sx += x + 0.5; sy += y + 0.5; n++; }
    if (!n) return { x: PRACA.x, y: PRACA.y, casas: 0 };
    return { x: sx / n, y: sy / n, casas: n };
  }
  /* Rua representativa do distrito: a rua mais cercada por
     quarteirões dele (distrito grande tem centroide no meio da
     região e mandaria a pessoa para a praça, não para o distrito). */
  function ruaDoDistrito(di) {
    var mapa = mapaDaRegiao(), centro = centroDistrito(di);
    var melhor = null, melhorNota = -1e9;
    for (var y = 1; y < TAM - 1; y++) for (var x = 1; x < TAM - 1; x++) {
      if (mapa.grade[y][x] !== 0) continue;
      var vizinhos = 0;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
        var nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < TAM && ny < TAM && mapa.grade[ny][nx] === di + 1) vizinhos++;
      }
      if (!vizinhos) continue;
      var nota = vizinhos * 10 - Math.hypot(x + 0.5 - centro.x, y + 0.5 - centro.y);
      if (nota > melhorNota) { melhorNota = nota; melhor = { x: x + 0.5, y: y + 0.5 }; }
    }
    return melhor || ruaPerto(centro.x, centro.y);
  }
  /* Rótulo do distrito sobre um quarteirão bem dele, não no
     centroide, para não empilhar nomes no meio do mapa. */
  function rotuloDistrito(di) {
    var mapa = mapaDaRegiao(), centro = centroDistrito(di);
    var melhor = centro, melhorNota = -1e9;
    for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++) {
      if (mapa.grade[y][x] !== di + 1) continue;
      var vizinhos = 0;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
        var nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < TAM && ny < TAM && mapa.grade[ny][nx] === di + 1) vizinhos++;
      }
      var nota = vizinhos * 10 - Math.hypot(x + 0.5 - centro.x, y + 0.5 - centro.y);
      if (nota > melhorNota) { melhorNota = nota; melhor = { x: x + 0.5, y: y + 0.5, casas: centro.casas }; }
    }
    return melhor;
  }
  function ruaPerto(x, y) {
    var c = casaLivrePerto(mapaDaRegiao(), Math.floor(x), Math.floor(y));
    return { x: c[0] + 0.5, y: c[1] + 0.5 };
  }
  function nomeLugar(x, y) {
    if (Math.hypot(x - PRACA.x, y - PRACA.y) < 2.6) return 'Praça da Ágora';
    var mapa = mapaDaRegiao(), melhor = null, menor = 1e9;
    for (var yy = Math.max(0, Math.floor(y) - 2); yy <= Math.min(TAM - 1, Math.floor(y) + 2); yy++)
      for (var xx = Math.max(0, Math.floor(x) - 2); xx <= Math.min(TAM - 1, Math.floor(x) + 2); xx++) {
        var tipo = mapa.grade[yy][xx];
        if (!tipo) continue;
        var d = Math.hypot(xx + 0.5 - x, yy + 0.5 - y);
        if (d < menor) { menor = d; melhor = DISTRITOS[tipo - 1].nome; }
      }
    return melhor || 'Ágora';
  }
  function marcarObjetivoPonto(x, y) {
    if (!jogo || jogo.modo !== 'explorando') return false;
    var rua = ruaPerto(Math.max(0.5, Math.min(TAM - 0.5, x)), Math.max(0.5, Math.min(TAM - 0.5, y)));
    jogo.objetivo = { nome: nomeLugar(rua.x, rua.y), x: rua.x, y: rua.y, distritoId: null };
    jogo.objetivoChegou = null;
    jogo.aviso = '◆ Objetivo: ' + jogo.objetivo.nome + ' · siga a guia dourada.';
    jogo.avisoEm = 2.6;
    return jogo.objetivo.nome;
  }
  function marcarObjetivoDistrito(id) {
    if (!jogo || jogo.modo !== 'explorando') return false;
    var di = DISTRITOS.findIndex(function (d) { return d.id === id; });
    if (di < 0) return false;
    var rua = ruaDoDistrito(di);
    jogo.objetivo = { nome: id === 'agora' ? 'Praça da Ágora' : DISTRITOS[di].nome,
                      x: rua.x, y: rua.y, distritoId: id };
    jogo.objetivoChegou = null;
    jogo.aviso = '◆ Objetivo: ' + jogo.objetivo.nome + ' · siga a guia dourada.';
    jogo.avisoEm = 2.6;
    return jogo.objetivo.nome;
  }
  function limparObjetivo() {
    if (!jogo || !jogo.objetivo) return false;
    jogo.objetivo = null;
    jogo.aviso = 'Objetivo limpo.';
    jogo.avisoEm = 1.8;
    return true;
  }
  function guiaObjetivo() {
    if (!jogo || jogo.modo !== 'explorando' || !jogo.objetivo) return null;
    var dx = jogo.objetivo.x - jogo.eu.x, dy = jogo.objetivo.y - jogo.eu.y;
    var distancia = Math.hypot(dx, dy);
    var relativo = Math.atan2(dy, dx) - jogo.eu.ang;
    while (relativo > Math.PI) relativo -= Math.PI * 2;
    while (relativo < -Math.PI) relativo += Math.PI * 2;
    return { nome: jogo.objetivo.nome, x: jogo.objetivo.x, y: jogo.objetivo.y,
             distancia: distancia, anguloRelativo: relativo };
  }
  /* Trocar de distrito pelo ESC: vai para a rua do centro daquele
     distrito, sem arma, com a mesma transição curta. Andando até
     lá continua valendo; o objetivo marcado guia o caminho a pé. */
  function irParaDistrito(id) {
    if (!jogo || jogo.modo !== 'explorando') return false;
    var di = DISTRITOS.findIndex(function (d) { return d.id === id; });
    if (di < 0) return false;
    var rua = ruaDoDistrito(di);
    jogo.eu.x = rua.x; jogo.eu.y = rua.y;
    jogo.eu.ang = Math.atan2(PRACA.y - rua.y, PRACA.x - rua.x);
    jogo.eu.velX = 0; jogo.eu.velY = 0; jogo.eu.velocidade = 0;
    jogo.transicao = { tipo: 'andar', t: 0, dur: 0.5 };
    var nome = id === 'agora' ? 'Praça da Ágora' : DISTRITOS[di].nome;
    jogo.aviso = nome + ' · ' + jogo.regiao.nome + ', mão no bolso.';
    jogo.avisoEm = 2.6;
    return nome;
  }
  /* Uma praça por região: trocar de região pelo ESC entra
     explorando aquela região, cuja praça é o circuito do X1/X2. */
  function trocarRegiao(i) {
    if (!jogo || jogo.modo !== 'explorando' || !REGIOES[i]) return false;
    if ((jogo.sala.regiao || 0) === i) return jogo.regiao.nome;
    entrarExploracao(i);
    abrirPainelEsc();
    jogo.aviso = REGIOES[i].nome + ' · praça da Ágora desta região, mão no bolso.';
    jogo.avisoEm = 2.6;
    return jogo.regiao.nome;
  }
  /* Prosa acessível no ESC: abre o balão/painel simulado existente
     (prosa-jogos.js), sem quebrar nem duplicar a conversa. */
  function abrirProsa() {
    var balao = document.getElementById ? document.getElementById('prosa-jogo-balao') : null;
    if (balao && balao.click) { balao.click(); return true; }
    if (jogo) { jogo.aviso = '💬 Prosa pelo balão no canto da tela.'; jogo.avisoEm = 2.4; }
    return false;
  }
  var assinaturaMapaEsc = '';
  function desenharMapaEsc() {
    if (!jogo || !mapaEsc || !mapaEsc.getContext) return false;
    var guia = guiaObjetivo();
    var assinatura = [jogo.sala.regiao, jogo.modo,
      Math.round(jogo.eu.x * 2), Math.round(jogo.eu.y * 2),
      jogo.objetivo ? jogo.objetivo.x + ',' + jogo.objetivo.y : '-'].join('|');
    if (assinatura === assinaturaMapaEsc) return true;
    assinaturaMapaEsc = assinatura;
    var c = mapaEsc.getContext('2d');
    var L = mapaEsc.width || 360, esc2 = L / TAM;
    c.fillStyle = '#081124'; c.fillRect(0, 0, L, L);
    var mapa = mapaDaRegiao();
    for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++) {
      var tipo = mapa.grade[y][x];
      if (!tipo) continue;
      c.fillStyle = DISTRITOS[tipo - 1].cor;
      c.globalAlpha = 0.78;
      c.fillRect(x * esc2, y * esc2, esc2 + 0.5, esc2 + 0.5);
    }
    c.globalAlpha = 1;
    /* Vinte pontos das cartas, discretos. */
    c.fillStyle = 'rgba(232,193,90,.85)';
    mapa.pontos.forEach(function (p) {
      c.beginPath(); c.arc(p.x * esc2, p.y * esc2, 2, 0, Math.PI * 2); c.fill();
    });
    /* Praça da Ágora: anel dourado no centro, como no radar. */
    c.strokeStyle = '#e8c15a'; c.lineWidth = 2;
    c.beginPath(); c.arc(PRACA.x * esc2, PRACA.y * esc2, esc2 * 1.7, 0, Math.PI * 2); c.stroke();
    /* Nomes dos distritos nos centros reais de cada um. */
    c.font = '600 11px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    DISTRITOS.forEach(function (d, di) {
      var centro = rotuloDistrito(di);
      if (!centro.casas) return;
      var rotulo = d.id === 'agora' ? 'Praça da Ágora' : d.nome;
      c.fillStyle = 'rgba(4,10,24,.72)';
      var w = c.measureText(rotulo).width + 10;
      c.fillRect(centro.x * esc2 - w / 2, centro.y * esc2 - 8, w, 16);
      c.fillStyle = '#eef1f8';
      c.fillText(rotulo, centro.x * esc2, centro.y * esc2);
    });
    if (jogo.objetivo) {
      c.save();
      c.translate(jogo.objetivo.x * esc2, jogo.objetivo.y * esc2);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#e8c15a'; c.strokeStyle = '#081124'; c.lineWidth = 1.5;
      c.fillRect(-6, -6, 12, 12); c.strokeRect(-6, -6, 12, 12);
      c.restore();
    }
    if (jogo.modo === 'explorando') {
      c.fillStyle = '#eef1f8'; c.strokeStyle = '#081124'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(jogo.eu.x * esc2, jogo.eu.y * esc2, 5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#eef1f8'; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(jogo.eu.x * esc2, jogo.eu.y * esc2);
      c.lineTo((jogo.eu.x + Math.cos(jogo.eu.ang) * 1.6) * esc2,
               (jogo.eu.y + Math.sin(jogo.eu.ang) * 1.6) * esc2);
      c.stroke();
    }
    return true;
  }
  var travaSaidaIntencional = false;
  var travaEstavaAtiva = false;
  function atualizarPainel() {
    if (!jogo) return;
    var explorando = jogo.modo === 'explorando';
    var texto = explorando
      ? 'Explorando ' + jogo.regiao.nome + ', mão no bolso.' +
        (jogo.procurandoFormato ? ' Procurando ' + rotuloFormato(jogo.procurandoFormato) + '…' : '') +
        (jogo.convite && !jogo.convite.meu
          ? ' Convite de ' + rotuloFormato(jogo.convite.formato) + ' de ' + jogo.convite.de.nome + '.'
          : '')
      : rotuloFormato(jogo.formato) + ' em ' + jogo.lugar + ' · placar ' +
        jogo.pontosEquipe.minha + ' × ' + jogo.pontosEquipe.rival +
        (jogo.fim ? ' · partida encerrada' : ' · partida pausada no painel');
    if (painelEstado.textContent !== texto) painelEstado.textContent = texto;
    painelBotoes['procurar-x1'].style.display = explorando ? '' : 'none';
    painelBotoes['procurar-x2'].style.display = explorando ? '' : 'none';
    painelBotoes['procurar-x1'].classList.toggle('ativo', jogo.procurandoFormato === 'x1');
    painelBotoes['procurar-x2'].classList.toggle('ativo', jogo.procurandoFormato === 'x2');
    painelBotoes.convidar.style.display = explorando ? '' : 'none';
    painelBotoes.loadout.style.display = explorando ? '' : 'none';
    painelBotoes.loadout.textContent = '◐ Loadout: ' + loadoutAtual.nome + ' · trocar';
    painelBotoes.aceitar.style.display = explorando && jogo.convite ? '' : 'none';
    painelBotoes.recusar.style.display = explorando && jogo.convite ? '' : 'none';
    painelBotoes.cancelar.style.display = explorando && jogo.procurandoFormato ? '' : 'none';
    painelBotoes['limpar-objetivo'].style.display = explorando && jogo.objetivo ? '' : 'none';
    painelBotoes.prosa.style.display = '';
    var guiaP = guiaObjetivo();
    var txtObjetivo = explorando
      ? (guiaP ? '◆ Objetivo: ' + guiaP.nome + ' · ' + Math.round(guiaP.distancia) +
           ' casas — feche o painel (Esc) e siga a guia dourada.'
         : 'Clique no mapa para marcar um objetivo; a guia dourada orienta andando.')
      : 'Mapa da região ' + jogo.regiao.nome + ' · a partida é no circuito da praça da Ágora desta região.';
    if (objetivoPainel && objetivoPainel.textContent !== txtObjetivo) objetivoPainel.textContent = txtObjetivo;
    DISTRITOS.forEach(function (d) {
      var b = botoesDistrito[d.id];
      if (!b) return;
      b.style.display = explorando ? '' : 'none';
      if (b.classList) b.classList.toggle('ativo',
        explorando && ((d.id === 'agora' && Math.hypot(jogo.eu.x - PRACA.x, jogo.eu.y - PRACA.y) < 2.6) ||
          distritoDe(jogo.eu) === d.nome));
    });
    REGIOES.forEach(function (r, i) {
      var b = botoesRegiao[i];
      if (!b) return;
      b.style.display = explorando ? '' : 'none';
      if (b.classList) b.classList.toggle('ativo', (jogo.sala.regiao || 0) === i);
    });
    desenharMapaEsc();
    painelBotoes.aceitar.textContent = jogo.convite
      ? '✓ Aceitar ' + rotuloFormato(jogo.convite.formato) + ' com ' + jogo.convite.de.nome
      : '✓ Aceitar convite';
  }
  function abrirPainelEsc() {
    if (!jogo || jogo.painelAberto) return false;
    jogo.painelAberto = true;
    teclas = {};
    jogo.eu.gatilho = false;
    jogo.eu.miraFina = false;
    caixaPainel.style.display = 'grid';
    atualizarPainel();
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      travaSaidaIntencional = true;
      document.exitPointerLock();
    }
    return true;
  }
  function fecharPainelEsc(retomarControle) {
    if (caixaPainel) caixaPainel.style.display = 'none';
    if (!jogo) return false;
    var estavaAberto = !!jogo.painelAberto;
    jogo.painelAberto = false;
    if (retomarControle && estavaAberto && canvas.requestPointerLock &&
        document.pointerLockElement !== canvas) {
      try {
        var pedido = canvas.requestPointerLock();
        /* O navegador pode recusar retravar logo depois do ESC;
           nesse caso o clique na tela retoma, sem sair do jogo. */
        if (pedido && pedido.catch) pedido.catch(function () {});
      } catch (e) { /* clique na tela retoma o controle */ }
    }
    return estavaAberto;
  }
  function alternarPainelEsc() {
    if (!jogo) return false;
    return jogo.painelAberto ? fecharPainelEsc(true) : abrirPainelEsc();
  }
  function sairDaSala() {
    /* Único caminho de saída: clique explícito (botão Sair do
       painel ou globozinho). ESC nunca chama isto. */
    if (jogo) jogo.painelAberto = false;
    caixaPainel.style.display = 'none';
    caixaRevanche.style.display = 'none';
    jogo = null;
    cancelAnimationFrame(raf);
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      travaSaidaIntencional = true;
      document.exitPointerLock();
    }
    telaJogo.classList.remove('ativo');
    raiz.classList.remove('aberto');
  }
  function fechar() {
    sairDaSala();
    raiz.classList.remove('aberto');
  }
  function abrir() {
    raiz.classList.add('aberto');
    /* Fluxo fluido (10h45): quem estava no mapa 2D de uma região
       no Universo entra explorando a pé naquela região/distrito. */
    var u = window.__aagoraUniverso, indice = 0;
    if (u && u.regiao) {
      var achado = REGIOES.findIndex(function (r) { return r.nome === u.regiao; });
      if (achado >= 0) indice = achado;
    }
    entrarExploracao(indice); /* só pelo explorar, sem introdução */
  }
  botao.addEventListener('click', function () {
    /* Exploracao consagrada: clicar na Mira explora a pe no mesmo
       mundo do automovel; partida so pelo ESC/X1 daquele lugar. */
    window.location.href = 'exploracao/?modo=pe';
  });
  /* Acesso direto da barra principal do cliente (Felipe, 2026-12-24):
     o cliente é a interface da rede social com acesso a tudo, então
     Mira e carro moram na barra dele e chegam aqui pelo endereço.
     Personagens no mapa não entram no cliente: são só do Universo. */
  if (location.hash === '#mira') {
    window.location.replace('exploracao/?modo=pe');
  }
  if (location.hash === '#carro') {
    window.location.replace('exploracao/?modo=carro');
  }

  function ajustarCanvas() {
    var dpr = Math.min(1.25, window.devicePixelRatio || 1); /* fluidez primeiro */
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.imageSmoothingEnabled = true; /* antisserrilhado onde couber */
  }
  window.addEventListener('resize', function () { if (jogo) ajustarCanvas(); });

  document.addEventListener('keydown', function (e) {
    if (!raiz.classList.contains('aberto')) return;
    /* ESC em camadas: abre o painel; ESC de novo volta ao jogo.
       Nunca fecha o Mira nem sai do modo. */
    if (e.key === 'Escape') { if (!e.repeat) alternarPainelEsc(); e.preventDefault(); return; }
    if (jogo && jogo.painelAberto) return;
    teclas[e.key.toLowerCase()] = true;
    if (jogo && (e.key === 'r' || e.key === 'R') && !e.repeat) recarregar();
    if (jogo && jogo.modo === 'explorando' && !e.repeat) {
      if (e.key === 'x' || e.key === 'X') anunciarPartida('x1');
      if (e.key === 'v' || e.key === 'V') anunciarPartida('x2');
      if (e.key === 'e' || e.key === 'E') convidarPerto();
      if (e.key === 'Enter') aceitarConvite();
      if (e.key === 'n' || e.key === 'N') recusarConvite();
      if (e.key === 'l' || e.key === 'L') trocarLoadout();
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
    eu.ang += deltaAng * 0.72;
    eu.mouseRestoAng += deltaAng * 0.28;
    eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao + deltaIncl * 0.72));
    eu.mouseRestoIncl += deltaIncl * 0.28;
    return { deltaAng: deltaAng, deltaIncl: deltaIncl };
  }
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('pointerdown', function (e) {
    if (!jogo || jogo.painelAberto) return;
    if (e.button === 2) { if (ehPartida()) jogo.eu.miraFina = true; return; }
    if (e.button !== 0) return;
    arrasto = { x: e.clientX, y: e.clientY, moveu: 0, travado: document.pointerLockElement === canvas };
    if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    if (arrasto.travado) {
      if (ehPartida()) { jogo.eu.gatilho = true; atirar(); }
    } else if (e.pointerType === 'mouse' && canvas.requestPointerLock && !travaIndisponivel) {
      /* Este clique só trava o ponteiro: não atira nem segura o gatilho. */
      var pedido = canvas.requestPointerLock();
      if (pedido && pedido.catch) pedido.catch(function () { travaIndisponivel = true; });
    } else if (e.pointerType === 'mouse' && ehPartida()) {
      /* Sem trava disponível, o clique volta a ser tiro direto. */
      jogo.eu.gatilho = true;
      atirar();
    }
    /* No toque, arrastar no canvas só mira; atirar é o botão Atirar. */
  });
  document.addEventListener('mousemove', function (e) {
    if (!jogo || jogo.painelAberto || document.pointerLockElement !== canvas) return;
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
    if (document.pointerLockElement === canvas) { travaEstavaAtiva = true; return; }
    if (jogo) jogo.eu.gatilho = false;
    /* O navegador reserva o ESC para soltar o ponteiro e nem sempre
       entrega a tecla: soltar a trava com o jogo aberto abre o
       painel, nunca sai. Saída intencional (Sair/fim/painel) não
       reabre nada. */
    var intencional = travaSaidaIntencional;
    travaSaidaIntencional = false;
    if (jogo && travaEstavaAtiva && !intencional && !jogo.painelAberto && !jogo.fim)
      abrirPainelEsc();
    travaEstavaAtiva = false;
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
        if (!jogo || jogo.painelAberto || !ehPartida()) return;
        jogo.eu.gatilho = true;
        if (b.classList) b.classList.add('ativo');
        atirar();
      });
      b.addEventListener('pointerup', soltarFogo);
      b.addEventListener('pointercancel', soltarFogo);
      b.addEventListener('pointerleave', soltarFogo);
    } else if (acao === 'mira-fina') {
      b.addEventListener('click', function () {
        if (!jogo || !ehPartida()) return;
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
    if (!jogo || !ehPartida() || jogo.painelAberto || jogo.eu.recarregando > 0 || jogo.eu.municao === loadoutAtual.pente || jogo.eu.reserva <= 0) return;
    jogo.eu.recarregando = 1.05;
    jogo.eu.gatilho = false;
    som('recarregar');
  }
  /* Linha de visão é parede de grade mais cobertura por altura, e
     não a colisão de movimento: banco protege agachado e não tapa
     quem está em pé. Usar livre() aqui era o rival que não atirava
     na praça e o tiro do jogador morrendo no banco. */
  function visivel(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var passos = Math.max(1, Math.ceil(dist / 0.08));
    for (var i = 1; i < passos; i++) {
      var px = a.x + dx * i / passos, py = a.y + dy * i / passos;
      var cx = Math.floor(px), cy = Math.floor(py);
      if (cx < 0 || cy < 0 || cx >= TAM || cy >= TAM || jogo.mapa.grade[cy][cx] !== 0) return false;
    }
    return !coberturaBloqueia(a, b);
  }
  /* Partículas leves (Felipe, 2026-12-26 06h41): fumaça da boca do
     cano, faísca do acerto, poeira do impacto e do passo, estouro da
     queda. Teto duro de 110 vivas, desenho em quadradinho projetado,
     variação por contador para não consumir o Math.random da IA. */
  var contadorParticula = 0;
  function pseudoParticula() {
    contadorParticula++;
    var v = Math.sin(contadorParticula * 127.1) * 43758.5453;
    return v - Math.floor(v);
  }
  function soltarParticulas(x, y, z, quantidade, cor, velocidade, vida, tamanho, gravidade) {
    if (!jogo) return;
    for (var i = 0; i < quantidade; i++) {
      var ang = pseudoParticula() * Math.PI * 2;
      var forca = velocidade * (0.35 + pseudoParticula() * 0.85);
      var vidaP = vida * (0.6 + pseudoParticula() * 0.7);
      jogo.particulas.push({
        x: x, y: y, z: z,
        vx: Math.cos(ang) * forca, vy: Math.sin(ang) * forca,
        vz: velocidade * (0.25 + pseudoParticula() * 0.75),
        vida: vidaP, vidaMax: vidaP, cor: cor,
        tam: tamanho * (0.7 + pseudoParticula() * 0.6), grav: gravidade
      });
    }
    if (jogo.particulas.length > 110)
      jogo.particulas.splice(0, jogo.particulas.length - 110);
  }
  function atualizarParticulas(dt) {
    var lista = jogo.particulas;
    var arrasto = Math.exp(-2.2 * dt);
    for (var i = lista.length - 1; i >= 0; i--) {
      var p = lista[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        lista[i] = lista[lista.length - 1]; lista.pop(); continue;
      }
      p.vx *= arrasto; p.vy *= arrasto;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.z += p.vz * dt; p.vz -= p.grav * dt;
      if (p.z < 0.02) { p.z = 0.02; p.vz = Math.abs(p.vz) * 0.35; }
    }
  }
  function registrar(texto) {
    jogo.registro.unshift(texto);
    jogo.registro = jogo.registro.slice(0, 4);
  }
  /* Ponto de equipe: quem derruba pontua para a sua equipe; no X1
     é você contra o rival, no X2 você e o aliado contra os dois.
     Derrubado renasce no spawn da própria equipe. */
  function pontoPara(derrubado, autor) {
    var eu = jogo.eu;
    eu.gatilho = false;
    derrubado.renasceEm = 1.6;
    derrubado.vida = Math.min(derrubado.vida, 0);
    if (autor) autor.pontos++;
    var equipePonto = autor ? autor.equipe : (derrubado.equipe === 'minha' ? 'rival' : 'minha');
    jogo.pontosEquipe[equipePonto]++;
    if (jogo.formato === 'x1') {
      jogo.eu.pontos = jogo.pontosEquipe.minha;
      jogo.rival.pontos = jogo.pontosEquipe.rival;
    }
    soltarParticulas(derrubado.x, derrubado.y, 0.55, 22,
      equipePonto === 'minha' ? '232,193,90' : '255,110,110', 1.9, 0.7, 0.055, 3.2);
    registrar((autor ? autor.nome : 'Alguém') + ' derrubou ' + derrubado.nome +
      ' · ' + jogo.pontosEquipe.minha + ' × ' + jogo.pontosEquipe.rival);
    if (jogo.pontosEquipe.minha >= META || jogo.pontosEquipe.rival >= META) {
      jogo.fim = true;
      jogo.transicao = { tipo: 'fim', t: 0, dur: 0.7 };
      var venceu = jogo.pontosEquipe.minha >= META;
      jogo.aviso = jogo.formato === 'x2'
        ? (venceu
          ? 'Vitória sua e de ' + jogo.aliado.nome + ' no X2, Felipe. Revanche em um clique ou volte a andar.'
          : jogo.rival.nome + ' e ' + jogo.rival2.nome + ' venceram o X2 desta vez. Revanche em um clique ou volte a andar.')
        : (venceu
          ? 'Vitória sua no X1, Felipe. A região é sua. Revanche em um clique ou volte a andar.'
          : jogo.rival.nome + ' venceu o X1 desta vez. Revanche em um clique ou volte a andar.');
      jogo.avisoEm = 30;
      caixaRevanche.style.display = 'flex';
      if (document.pointerLockElement === canvas && document.exitPointerLock) {
        travaSaidaIntencional = true;
        document.exitPointerLock();
      }
    } else {
      jogo.transicao = { tipo: 'ponto', t: 0, dur: 0.35 };
      jogo.aviso = equipePonto === 'minha'
        ? 'Ponto da sua equipe. ' + derrubado.nome + ' renasce do outro lado.'
        : 'Ponto da equipe rival. ' + derrubado.nome + ' renasce do outro lado.';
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
  function inimigosDe(combatente) {
    var todos = [jogo.eu].concat(jogo.combatentesIA || []);
    return todos.filter(function (c) {
      return c && c !== combatente && c.equipe !== combatente.equipe && c.renasceEm <= 0;
    });
  }
  function atirar() {
    /* Arma só dentro da partida: explorando, mão no bolso. */
    if (!jogo || !ehPartida() || jogo.painelAberto || jogo.fim || jogo.eu.renasceEm > 0) return false;
    var eu = jogo.eu;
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
    var subida = eu.miraFina ? 0.008 : 0.014;
    var inclAntes = eu.inclinacao;
    eu.inclinacao = Math.max(-0.42, Math.min(0.42, eu.inclinacao + subida));
    eu.recuoMira = Math.min(0.05, eu.recuoMira + Math.max(0, eu.inclinacao - inclAntes));
    /* Alvo é o inimigo vivo mais alinhado com a mira e visível:
       no X2 qualquer um dos dois rivais, nunca o aliado. */
    var alvo = null, alvoDist = 0, alvoDif = 0;
    inimigosDe(eu).forEach(function (c) {
      var dx = c.x - eu.x, dy = c.y - eu.y;
      var dist = Math.hypot(dx, dy);
      var dif = Math.atan2(Math.sin(Math.atan2(dy, dx) - angTiro),
                           Math.cos(Math.atan2(dy, dx) - angTiro));
      var tolerancia = Math.atan2(eu.miraFina ? 0.42 : 0.36, dist);
      if (Math.abs(dif) < tolerancia && visivel(eu, c) &&
          (!alvo || Math.abs(dif) < Math.abs(alvoDif))) {
        alvo = c; alvoDist = dist; alvoDif = dif;
      }
    });
    /* Quem ouve o tiro sabe a direção geral e caça o lugar. */
    inimigosDe(eu).forEach(function (c) {
      c.alertaX = eu.x; c.alertaY = eu.y; c.alertaEm = 4;
      if (c.estado === 'espreitar') { c.estado = 'cacar'; c.repensaEm = 0; }
    });
    soltarParticulas(eu.x + Math.cos(eu.ang) * 0.55, eu.y + Math.sin(eu.ang) * 0.55,
      0.58, 3, '198,204,214', 0.35, 0.5, 0.028, -0.25);
    jogo.tracadores.push({
      deX: eu.x, deY: eu.y,
      paraX: alvo ? alvo.x : eu.x + Math.cos(angTiro) * 14,
      paraY: alvo ? alvo.y : eu.y + Math.sin(angTiro) * 14,
      vida: 0.09, meu: true
    });
    if (alvo) {
      soltarParticulas(alvo.x, alvo.y, 0.6, 10, '255,176,102', 1.6, 0.45, 0.04, 3.4);
      var dano = Math.round((alvoDist < 4 ? 36 : (alvoDist < 9 ? 26 : 18)) * loadoutAtual.dano);
      if (eu.miraFina) dano = Math.round(dano * 1.25);
      alvo.vida -= dano;
      alvo.alertaX = eu.x; alvo.alertaY = eu.y; alvo.alertaEm = 4;
      alvo.reacaoEm = Math.min(alvo.reacaoEm, 0.18);
      if (alvo.vida > 0 && alvo.vida < 38 && alvo.estado !== 'recuar') {
        alvo.estado = 'recuar'; alvo.estadoEm = 2.6; alvo.repensaEm = 0;
      }
      eu.acertoEm = alvo.vida <= 0 ? 0.45 : 0.22;
      som('acerto');
      jogo.aviso = 'Acertou ' + alvo.nome + ' em ' + distritoDe(alvo) + '.';
      jogo.avisoEm = 1.4;
      if (alvo.vida <= 0) pontoPara(alvo, eu);
    } else {
      soltarParticulas(eu.x + Math.cos(angTiro) * 14,
        eu.y + Math.sin(angTiro) * 14, 0.5, 5,
        '170,155,120', 0.7, 0.55, 0.05, 1.6);
    }
    if (eu.municao === 0) recarregar();
    return !!alvo;
  }

  function atualizar(dt) {
    if (!jogo) return;
    /* Painel do ESC aberto pausa a partida e a busca: nada anda,
       ninguém atira e nenhum convite vence atrás do painel. */
    if (jogo.painelAberto) return;
    var eu = jogo.eu, rival = jogo.rival;
    jogo.tempo += dt;
    if (jogo.avisoEm > 0) jogo.avisoEm -= dt;
    /* Transição de tela/estado, idade do aviso e partículas correm
       mesmo no fim da partida: morte, revanche e voltar a andar
       deslizam em vez de trocar seco. */
    if (jogo.transicao && jogo.transicao.t < jogo.transicao.dur)
      jogo.transicao.t = Math.min(jogo.transicao.dur, jogo.transicao.t + dt);
    if (jogo.aviso !== jogo.avisoTexto) { jogo.avisoTexto = jogo.aviso; jogo.avisoIdade = 0; }
    else jogo.avisoIdade += dt;
    atualizarParticulas(dt);
    /* Suavizações de câmera e arma: mira fina, bolso e recarga
       deslizam; nada de FOV ou arma teleportando. */
    var taxaSuave = 1 - Math.exp(-10 * dt);
    eu.miraSuave += ((eu.miraFina ? 1 : 0) - eu.miraSuave) * taxaSuave;
    eu.bolsoSuave += ((ehPartida() ? 0 : 1) - eu.bolsoSuave) * taxaSuave;
    eu.recarregaSuave += ((eu.recarregando > 0 ? 1 : 0) - eu.recarregaSuave) * taxaSuave;
    eu.recuo = Math.max(0, eu.recuo - dt * 7);
    eu.clarão = Math.max(0, eu.clarão - dt);
    eu.danoEm = Math.max(0, eu.danoEm - dt);
    eu.danoDirecaoEm = Math.max(0, eu.danoDirecaoEm - dt);
    eu.acertoEm = Math.max(0, eu.acertoEm - dt);
    eu.cadenciaEm = Math.max(0, eu.cadenciaEm - dt);
    eu.pouso *= Math.exp(-9 * dt);
    if (eu.pouso < 0.01) eu.pouso = 0;
    (jogo.combatentesIA || []).forEach(function (c) {
      c.clarão = Math.max(0, c.clarão - dt);
    });
    for (var ti = jogo.tracadores.length - 1; ti >= 0; ti--) {
      jogo.tracadores[ti].vida -= dt;
      if (jogo.tracadores[ti].vida <= 0) {
        jogo.tracadores[ti] = jogo.tracadores[jogo.tracadores.length - 1];
        jogo.tracadores.pop();
      }
    }
    /* Explorando sem arma: anúncio atrai quem procura no formato
       pedido; convite meu é aceito por quem foi convidado; convite
       recebido espera aceitar ou recusar e expira sozinho. */
    if (jogo.modo === 'explorando') {
      if (jogo.objetivo &&
          Math.hypot(jogo.objetivo.x - eu.x, jogo.objetivo.y - eu.y) < 1.2) {
        jogo.objetivoChegou = jogo.objetivo.nome;
        jogo.aviso = '◆ Você chegou: ' + jogo.objetivo.nome + '.';
        jogo.avisoEm = 3;
        jogo.objetivo = null;
        som('ponto');
      }
      if (jogo.procurandoFormato && !jogo.convite) {
        jogo.anuncioEm -= dt;
        if (jogo.anuncioEm <= 0) {
          var interessado = jogo.presencas.filter(function (p) { return p.procurando; })[0] || jogo.presencas[0];
          if (interessado) {
            jogo.convite = { de: interessado,
                             participantes: participantesPara(jogo.procurandoFormato, interessado),
                             formato: jogo.procurandoFormato, meu: false, em: 0, expira: 12 };
            jogo.aviso = '✉ ' + interessado.nome + ' aceitou procurar ' +
              rotuloFormato(jogo.procurandoFormato) + '? Enter aceita · N recusa · Esc painel';
            jogo.avisoEm = 4;
            som('ponto');
          }
          jogo.anuncioEm = 6;
        }
      }
      if (jogo.convite && jogo.convite.meu) {
        jogo.convite.em -= dt;
        if (jogo.convite.em <= 0) aceitarConvite();
      } else if (jogo.convite && !jogo.convite.meu) {
        jogo.convite.expira -= dt;
        if (jogo.convite.expira <= 0) {
          var expirado = jogo.convite;
          jogo.convite = null;
          jogo.aviso = 'Convite de ' + rotuloFormato(expirado.formato) + ' de ' +
            expirado.de.nome + ' expirou.';
          jogo.avisoEm = 2.6;
          if (jogo.procurandoFormato) jogo.anuncioEm = 4;
        }
      }
    }
    /* Resto da suavização do mouse escoa rápido, sem atraso. */
    if (eu.mouseRestoAng !== 0 || eu.mouseRestoIncl !== 0) {
      var escoa = 1 - Math.exp(-30 * dt);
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
        var n0 = eu.spawn || nascimento(0);
        eu.x = n0.x; eu.y = n0.y; eu.ang = n0.ang; eu.vida = 100; eu.municao = loadoutAtual.pente;
        eu.velX = 0; eu.velY = 0; eu.velocidade = 0; eu.inclinacao = 0;
        eu.altura = 0; eu.velAltura = 0; eu.noChao = true; eu.coyoteEm = 0.1;
        eu.folego = 1; eu.exausto = false; eu.folegoAtraso = 0;
        eu.dispersaoTiro = 0; eu.cadenciaEm = 0; eu.recuoMira = 0;
        eu.mouseRestoAng = 0; eu.mouseRestoIncl = 0; eu.danoDirecaoEm = 0;
        eu.armaLagX = 0; eu.armaLagY = 0; eu.velGiro = 0; eu.balancoAmp = 0;
      }
    }
    (jogo.combatentesIA || []).forEach(function (c) {
      if (c.renasceEm <= 0) return;
      c.renasceEm -= dt;
      if (c.renasceEm <= 0 && !jogo.fim) {
        var n1 = c.spawn || nascimento(c.equipe === 'minha' ? 0 : 1);
        var pontosAntes = c.pontos, tirosAntes = c.tiros, acertosAntes = c.acertos;
        reiniciarCombatenteIA(c, n1);
        c.pontos = pontosAntes; c.tiros = tirosAntes; c.acertos = acertosAntes;
      }
    });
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
    var alvoGiro = ((teclas['arrowright'] ? 1 : 0) - (teclas['arrowleft'] ? 1 : 0)) * giro;
    eu.velGiro += (alvoGiro - eu.velGiro) * (1 - Math.exp(-12 * dt));
    if (Math.abs(eu.velGiro) < 0.001 && alvoGiro === 0) eu.velGiro = 0;
    eu.ang += eu.velGiro * dt;
    var norma = Math.hypot(frente, lado) || 1;
    var cos = Math.cos(eu.ang), sen = Math.sin(eu.ang);
    var alvoX = querMover ? (cos * frente - sen * lado) / norma * velBase : 0;
    var alvoY = querMover ? (sen * frente + cos * lado) / norma * velBase : 0;
    var taxa = eu.noChao ? (querMover ? 11.5 : 13) : (querMover ? 3.2 : 0.7);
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
      if (Math.abs(passoX) > 1e-9 && Math.abs(movido.dx) < Math.abs(passoX) * 0.35) eu.velX *= 0.55;
      if (Math.abs(passoY) > 1e-9 && Math.abs(movido.dy) < Math.abs(passoY) * 0.35) eu.velY *= 0.55;
    }
    eu.velocidade = Math.hypot(eu.velX, eu.velY);
    var andou = Math.hypot(eu.x - antesX, eu.y - antesY);
    eu.balanco += andou * 2.4 * (1 - eu.pouso * 0.5);
    /* Balanço de câmera e passo proporcionais à velocidade de
       verdade: devagar quase não balança, correndo balança mais;
       poeira de passo só correndo, com teto de partículas. */
    var alvoAmp = Math.min(1, eu.velocidade / 3.2) * (eu.noChao ? 1 : 0.3);
    eu.balancoAmp += (alvoAmp - eu.balancoAmp) * (1 - Math.exp(-6 * dt));
    eu.passoDist += andou;
    if (eu.passoDist > 1.7) {
      eu.passoDist = 0;
      if (eu.noChao && eu.velocidade > 2.7)
        soltarParticulas(eu.x, eu.y, 0.05, 2, '150,140,118', 0.4, 0.5, 0.05, 0.7);
    }
    /* Arma com atraso elástico contra o strafe e o giro: a mão
       segue o corpo um instante depois, sem dureza. */
    var velLateral = -eu.velX * sen + eu.velY * cos;
    var alvoLagX = Math.max(-1, Math.min(1, -velLateral / 5.4 - eu.velGiro * 0.14));
    var alvoLagY = Math.max(-1, Math.min(1, (eu.velX * cos + eu.velY * sen) / 8));
    var taxaLag = 1 - Math.exp(-8 * dt);
    eu.armaLagX += (alvoLagX - eu.armaLagX) * taxaLag;
    eu.armaLagY += (alvoLagY - eu.armaLagY) * taxaLag;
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
        if (impacto > 1.2)
          soltarParticulas(eu.x, eu.y, 0.05, 8, '150,140,118', 0.9, 0.55, 0.055, 0.8);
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

    if (ehPartida()) {
      (jogo.combatentesIA || []).forEach(function (c) {
        atualizarCombatenteIA(c, dt);
      });
    }
  }

  function atualizarCombatenteIA(c, dt) {
    /* Alvo: inimigo vivo mais perto que ele vê; sem ver ninguém,
       o inimigo vivo mais perto é a referência de caça/alerta. */
    var inimigos = inimigosDe(c);
    var alvo = null, melhorDist = 1e9;
    inimigos.forEach(function (cand) {
      var d = Math.hypot(cand.x - c.x, cand.y - c.y);
      var nota = d - (d < 17 && visivel(c, cand) ? 100 : 0);
      if (nota < melhorDist) { melhorDist = nota; alvo = cand; }
    });
    c.alvoAtual = alvo;
    /* Combatente IA (refação 2026-12-25 22h21; X2 em 07h03
       reutiliza os mesmos estados para aliado e rivais). Estados:
       caçar pelo caminho até onde viu ou ouviu você; espreitar atrás
       de cobertura perto de você, saindo e voltando; combater com
       strafe, rajada de três, tempo de reação e erro humano que
       fecha conforme ele firma a mira; recuar e recarregar atrás de
       cobertura, agachado atrás de banco. Nunca fica parado andando:
       a perna anima pela velocidade real e, se o passo não rende,
       ele desvia de lado e repensa a rota na hora. */
    if (ehPartida() && c.renasceEm <= 0 && alvo) {
      var distAlvo = Math.hypot(alvo.x - c.x, alvo.y - c.y);
      var ve = distAlvo < 17 && visivel(c, alvo);
      if (ve) {
        if (jogo.tempo - c.viuEm > 1.2) { c.reacaoEm = 0.34 + Math.random() * 0.28; c.viuDesde = jogo.tempo; }
        c.viuEm = jogo.tempo;
        c.ultimoVistoX = alvo.x; c.ultimoVistoY = alvo.y;
        c.alertaEm = 0;
      }
      if (c.reacaoEm > 0) c.reacaoEm -= dt;
      if (c.alertaEm > 0) c.alertaEm -= dt;
      if (c.estadoEm > 0) c.estadoEm -= dt;
      if (c.recarregando > 0) {
        c.recarregando -= dt;
        if (c.recarregando <= 0) c.municao = 12;
      }
      /* Transições de estado. */
      if (c.municao <= 0 && c.recarregando <= 0) {
        c.recarregando = 1.5;
        if (c.estado !== 'recuar') { c.estado = 'recuar'; c.estadoEm = 1.7; c.repensaEm = 0; }
      } else if (ve && c.estado !== 'recuar') {
        c.estado = distAlvo < 4.2 ? 'combater' : (c.estado === 'espreitar' && c.estadoEm > 0 ? 'espreitar' : 'combater');
      } else if (!ve && c.estado === 'combater') {
        c.estado = 'cacar'; c.repensaEm = 0;
      } else if (c.estado === 'recuar' && c.estadoEm <= 0 && c.recarregando <= 0) {
        c.estado = ve ? 'espreitar' : 'cacar';
        c.estadoEm = 1.6; c.repensaEm = 0;
      }
      c.agachado = (c.estado === 'recuar' || c.estado === 'espreitar') && !ve;
      /* Alvo de movimento conforme o estado. */
      c.repensaEm -= dt;
      if (c.repensaEm <= 0) {
        c.repensaEm = ve ? 0.55 : 1.1;
        var alvoMov = null;
        if (c.estado === 'recuar' || c.estado === 'espreitar') {
          var melhorC = null, melhorNota = -1e9;
          (jogo.coberturas || []).forEach(function (c) {
            var dEuC = Math.hypot(c.x - alvo.x, c.y - alvo.y);
            var dRivC = Math.hypot(c.x - c.x, c.y - c.y);
            if (dRivC > 9) return;
            var nota = dEuC * 0.55 - dRivC + c.altura * 1.6;
            if (nota > melhorNota) { melhorNota = nota; melhorC = c; }
          });
          if (melhorC) {
            c.coberturaAlvo = melhorC;
            var fugir = Math.atan2(melhorC.y - alvo.y, melhorC.x - alvo.x);
            alvoMov = { x: melhorC.x + Math.cos(fugir) * (melhorC.raio + 0.55),
                        y: melhorC.y + Math.sin(fugir) * (melhorC.raio + 0.55) };
          }
        }
        if (!alvoMov) {
          if (ve) alvoMov = { x: alvo.x, y: alvo.y };
          else if (c.alertaEm > 0) alvoMov = { x: c.alertaX, y: c.alertaY };
          else if (jogo.tempo - c.viuEm < 6) alvoMov = { x: c.ultimoVistoX, y: c.ultimoVistoY };
          else {
            /* Sem pista, ronda pelo circuito: lane norte, avenida
               leste, lane sul, avenida oeste e praça, trocando de
               rota em vez de girar num círculo imaginário. */
            var rondas = [[14.5, 7.5], [20.5, 14.5], [14.5, 20.5], [8.5, 14.5], [14.5, 14.5]];
            var indiceRonda = Math.floor(jogo.tempo / 9 + c.pontos + alvo.pontos) % rondas.length;
            var ronda = rondas[indiceRonda];
            if (Math.hypot(ronda[0] - c.x, ronda[1] - c.y) < 1.7)
              ronda = rondas[(indiceRonda + 1) % rondas.length];
            alvoMov = { x: ronda[0], y: ronda[1] };
          }
        }
        c.rota = caminho(jogo.mapa, c.x, c.y, alvoMov.x, alvoMov.y);
        c.passoRota = c.rota.length > 1 ? 1 : 0;
        /* Suaviza a rota: pula o ponto seguinte se a linha anda livre. */
        while (c.rota.length > c.passoRota + 1) {
          var prox = c.rota[c.passoRota + 1];
          var livreLinha = true;
          for (var li = 1; li < 6; li++) {
            if (!livre(jogo.mapa, c.x + (prox.x - c.x) * li / 6,
                       c.y + (prox.y - c.y) * li / 6)) { livreLinha = false; break; }
          }
          if (!livreLinha) break;
          c.passoRota++;
        }
      }
      /* Andar: seguir a rota, strafar no combate, espreitar saindo
         e voltando da cobertura. Perto demais, recua mantendo tiro.
         A intenção vira velocidade desejada e o corpo acelera e
         freia amortecido (Felipe, 06h41): trocar de strafe ou de
         rota curva em vez de virar seco na grade. */
      var antesRX = c.x, antesRY = c.y;
      c.querAndar = false;
      var velAlvo = c.estado === 'cacar' ? 3.15 : (c.agachado ? 1.5 : 2.45);
      var destino = c.rota[c.passoRota];
      var desejadoX = 0, desejadoY = 0, tetoVel = velAlvo;
      if (destino && !(ve && c.estado === 'combater' && distAlvo < 7.5)) {
        var rdx = destino.x - c.x, rdy = destino.y - c.y;
        var rd = Math.hypot(rdx, rdy);
        var raioChegada = c.passoRota >= c.rota.length - 1 ? 0.34 : 0.46;
        if (rd < raioChegada) {
          c.passoRota++;
          if (c.passoRota >= c.rota.length)
            c.repensaEm = Math.min(c.repensaEm, 0.05);
        }
        else {
          c.querAndar = true;
          desejadoX += rdx / rd * velAlvo;
          desejadoY += rdy / rd * velAlvo;
        }
      }
      if (ve && c.estado === 'combater') {
        c.strafeEm -= dt;
        if (c.strafeEm <= 0) {
          c.strafeEm = 0.65 + Math.random() * 0.8;
          c.strafeSinal = Math.random() < 0.5 ? -1 : 1;
        }
        var rumoEu = Math.atan2(alvo.y - c.y, alvo.x - c.x);
        var perp = rumoEu + Math.PI / 2 * c.strafeSinal;
        var aproxima = distAlvo > 7.5 ? 0.85 : (distAlvo < 3.2 ? -0.9 : 0.12);
        c.querAndar = true;
        desejadoX += Math.cos(perp) * 1.9 + Math.cos(rumoEu) * aproxima * 1.6;
        desejadoY += Math.sin(perp) * 1.9 + Math.sin(rumoEu) * aproxima * 1.6;
        tetoVel = Math.max(tetoVel, 3.4);
      }
      if (c.estado === 'espreitar' && ve && distAlvo < 9) {
        var espreita = Math.sin(jogo.tempo * 1.9) > 0 ? 1 : -1;
        var rumoEsp = Math.atan2(alvo.y - c.y, alvo.x - c.x) + Math.PI / 2 * espreita;
        c.querAndar = true;
        desejadoX += Math.cos(rumoEsp) * 1.35;
        desejadoY += Math.sin(rumoEsp) * 1.35;
      }
      if (c.desvioEm > 0) {
        c.desvioEm -= dt;
        desejadoX = c.desvioX * velAlvo;
        desejadoY = c.desvioY * velAlvo;
        c.querAndar = true;
      }
      /* Arco suave ao redor de cobertura no caminho: empurrão lateral
         proporcional à proximidade, sem prender de frente na cerca
         ou no banco alinhado com o centro da casa da rota. */
      var magPrevia = Math.hypot(desejadoX, desejadoY);
      if (magPrevia > 0.1 && jogo.coberturas) {
        var dirDX = desejadoX / magPrevia, dirDY = desejadoY / magPrevia;
        for (var icob = 0; icob < jogo.coberturas.length; icob++) {
          var cob = jogo.coberturas[icob];
          var dcx = cob.x - c.x, dcy = cob.y - c.y;
          var distCob2 = dcx * dcx + dcy * dcy;
          if (distCob2 > 1.44 || distCob2 < 0.0001) continue;
          var distCob = Math.sqrt(distCob2);
          var frenteCob = (dcx * dirDX + dcy * dirDY) / distCob;
          if (frenteCob < 0.25) continue;
          var cruzCob = dirDX * dcy / distCob - dirDY * dcx / distCob;
          var sinalCob = Math.abs(cruzCob) < 0.12
            ? (c.destravas % 2 ? 1 : -1) : (cruzCob > 0 ? -1 : 1);
          var empurrao = (1.2 - distCob) * 3.1 * frenteCob;
          desejadoX += -dirDY * sinalCob * empurrao - dcx / distCob * empurrao * 0.35;
          desejadoY += dirDX * sinalCob * empurrao - dcy / distCob * empurrao * 0.35;
        }
      }
      var magDesejado = Math.hypot(desejadoX, desejadoY);
      if (magDesejado > tetoVel) {
        desejadoX *= tetoVel / magDesejado;
        desejadoY *= tetoVel / magDesejado;
      }
      var taxaRival = 1 - Math.exp(-(c.estado === 'combater' ? 10 : 8) * dt);
      c.velX += (desejadoX - c.velX) * taxaRival;
      c.velY += (desejadoY - c.velY) * taxaRival;
      if (magDesejado === 0 && Math.hypot(c.velX, c.velY) < 0.05) {
        c.velX = 0; c.velY = 0;
      }
      var passoRX = c.velX * dt, passoRY = c.velY * dt;
      var movidoR = tentarMover(c, passoRX, passoRY);
      if (Math.abs(passoRX) > 1e-9 && Math.abs(movidoR.dx) < Math.abs(passoRX) * 0.35)
        c.velX *= 0.55;
      if (Math.abs(passoRY) > 1e-9 && Math.abs(movidoR.dy) < Math.abs(passoRY) * 0.35)
        c.velY *= 0.55;
      var andouR = Math.hypot(c.x - antesRX, c.y - antesRY);
      c.velocidade = dt > 0 ? andouR / dt : 0;
      c.fasePasso += andouR * 3.4;
      c.passoDist += andouR;
      if (c.passoDist > 1.9) {
        c.passoDist = 0;
        if (c.velocidade > 2.7 && distAlvo < 13)
          soltarParticulas(c.x, c.y, 0.05, 2, '150,140,118', 0.4, 0.5, 0.05, 0.7);
      }
      c.agachadoSuave += ((c.agachado ? 1 : 0) - c.agachadoSuave) *
        (1 - Math.exp(-10 * dt));
      /* Rumo gira pelo arco curto com teto de giro: o corpo acompanha
         a intenção sem estalo de ângulo. */
      var alvoAngR = ve || c.alertaEm > 0
        ? Math.atan2(alvo.y - c.y, alvo.x - c.x)
        : (destino ? Math.atan2(destino.y - c.y, destino.x - c.x) : c.ang);
      var difAngR = Math.atan2(Math.sin(alvoAngR - c.ang), Math.cos(alvoAngR - c.ang));
      var giroR = difAngR * (1 - Math.exp(-9 * dt));
      var tetoGiroR = 7 * dt;
      c.ang += Math.max(-tetoGiroR, Math.min(tetoGiroR, giroR));
      var lateralR = -c.velX * Math.sin(c.ang) + c.velY * Math.cos(c.ang);
      var alvoInclR = Math.max(-0.18, Math.min(0.18, lateralR * 0.055));
      c.inclinacaoCorpo += (alvoInclR - c.inclinacaoCorpo) *
        (1 - Math.exp(-8 * dt));
      /* Destrava na hora: quer andar e não rendeu, desvia e repensa. */
      c.janelaEm += dt;
      if (c.janelaEm >= 0.45) {
        var deslocou = Math.hypot(c.x - c.janelaX, c.y - c.janelaY);
        if (c.querAndar && deslocou < 0.06 && distAlvo > 1.4) {
          c.destravas++;
          c.repensaEm = 0;
          var desvio = c.ang + (c.destravas % 2 ? Math.PI / 2 : -Math.PI / 2);
          c.desvioX = Math.cos(desvio);
          c.desvioY = Math.sin(desvio);
          c.desvioEm = 0.42; /* acelera amortecido para o desvio */
        }
        c.janelaEm = 0;
        c.janelaX = c.x;
        c.janelaY = c.y;
      }
      /* Atirar de verdade: rajada de três na cadência, pausa humana,
         erro que fecha com o tempo mirando e abre com o seu movimento,
         agachamento e corrida. Tracador vai para onde a mira errou. */
      c.tiroEm -= dt;
      if (ve && c.reacaoEm <= 0 && c.recarregando <= 0 && c.municao > 0 &&
          c.estado !== 'recuar' && c.tiroEm <= 0) {
        if (c.rajada <= 0) c.rajada = 3;
        c.rajada--;
        c.municao--;
        c.tiros++;
        c.tiroEm = c.rajada > 0 ? 0.19 : 0.75 + Math.random() * 0.65;
        c.clarão = 0.08;
        var mirandoHa = Math.min(2.2, jogo.tempo - (c.viuDesde || jogo.tempo));
        var erroBase = (0.29 - Math.min(0.07, mirandoHa * 0.035) + distAlvo * 0.0025) * (1 + alvo.velocidade * 0.38);
        if (alvo.agachado) erroBase *= 1.45;
        if (alvo.correndo) erroBase *= 1.5;
        if ((alvo.altura || 0) > 0) erroBase *= 1.35;
        var erro = (Math.random() + Math.random() - 1) * erroBase;
        var angTiroR = Math.atan2(alvo.y - c.y, alvo.x - c.x) + erro;
        var alcance = Math.min(distAlvo + 2.5, 18);
        var fimX = c.x + Math.cos(angTiroR) * alcance;
        var fimY = c.y + Math.sin(angTiroR) * alcance;
        var acertouRival = Math.abs(erro) < Math.atan2(0.37, Math.max(1, distAlvo)) &&
          !coberturaBloqueia(c, alvo);
        if (acertouRival) { fimX = alvo.x; fimY = alvo.y; c.acertos++; }
        soltarParticulas(c.x, c.y, 0.58, 2, '198,204,214', 0.35, 0.45, 0.04, -0.25);
        if (!acertouRival)
          soltarParticulas(fimX, fimY, 0.5, 4, '170,155,120', 0.7, 0.5, 0.05, 1.6);
        jogo.tracadores.push({ deX: c.x, deY: c.y, paraX: fimX, paraY: fimY,
                               vida: 0.1, meu: false });
        som('tiro');
        if (alvo.ehIA) {
          alvo.alertaX = c.x; alvo.alertaY = c.y; alvo.alertaEm = 4;
        }
        if (acertouRival) {
          var danoRecebido = distAlvo < 4 ? 15 : (distAlvo < 9 ? 11 : 8);
          alvo.vida -= danoRecebido;
          if (alvo === jogo.eu) {
            alvo.ultimoDano = danoRecebido;
            alvo.danoEm = 0.45;
            var rumoDano = Math.atan2(c.y - alvo.y, c.x - alvo.x) - alvo.ang;
            alvo.danoDirecao = Math.atan2(Math.sin(rumoDano), Math.cos(rumoDano));
            alvo.danoDirecaoEm = 0.9;
            som('dano');
            jogo.aviso = c.nome + ' acertou você. Use uma cobertura ou troque de rota.';
            jogo.avisoEm = 1.5;
          } else if (c.equipe === 'minha') {
            jogo.aviso = c.nome + ' acertou ' + alvo.nome + '.';
            jogo.avisoEm = 1.2;
          }
          if (alvo.vida <= 0) pontoPara(alvo, c);
        }
      }
    } else { c.velocidade = 0; }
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
    raio.resultado.dist = Math.max(0.05, dist);
    raio.resultado.tipo = tipo;
    raio.resultado.lado = lado;
    raio.resultado.u = paredeX - Math.floor(paredeX);
    raio.resultado.cx = cx;
    raio.resultado.cy = cy;
    return raio.resultado;
  }
  raio.resultado = { dist: 0, tipo: 5, lado: 0, u: 0, cx: 0, cy: 0 };
  var cacheSombra = [];
  /* Luz do lado mais névoa da noite: parede longe derrete para o
     azul do horizonte em vez de recortar seco. Cache quantizado,
     custo por coluna é uma consulta. */
  function sombra(indiceDistrito, cor, fator, nevoa) {
    var porDistrito = cacheSombra[indiceDistrito] ||
      (cacheSombra[indiceDistrito] = new Array(512));
    var chave = Math.round(fator * 20) * 17 + Math.round(nevoa * 16);
    var pronta = porDistrito[chave];
    if (pronta) return pronta;
    var n = parseInt(cor.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * fator * (1 - nevoa) + 70 * nevoa);
    var g = Math.round(((n >> 8) & 255) * fator * (1 - nevoa) + 86 * nevoa);
    var b = Math.round((n & 255) * fator * (1 - nevoa) + 102 * nevoa);
    pronta = 'rgb(' + r + ',' + g + ',' + b + ')';
    porDistrito[chave] = pronta;
    return pronta;
  }
  var profundidadesBuf = new Float32Array(512);
  var cacheCorChao = {};
  function corChao(r, g, b) {
    var chave = (r << 16) | (g << 8) | b;
    return cacheCorChao[chave] || (cacheCorChao[chave] = 'rgb(' + r + ',' + g + ',' + b + ')');
  }

  function desenhar() {
    if (!jogo) return;
    var eu = jogo.eu, rival = jogo.rival;
    var W = canvas.width, H = canvas.height;
    var horizonte = H / 2 + eu.inclinacao * H * 0.9 + eu.altura * H * 0.06 +
      (eu.agachadoSuave || 0) * H * 0.045 + (eu.pouso || 0) * H * 0.014 +
      Math.sin(eu.balanco) * H * 0.0045 * (eu.balancoAmp || 0) *
      (1 - (eu.pouso || 0) * 0.6);
    /* Mira fina desliza o campo de visão em vez de trocar seco. */
    var miraEase = (eu.miraSuave || 0) * (eu.miraSuave || 0) *
      (3 - 2 * (eu.miraSuave || 0));
    var fov = Math.PI / 2.9 + (Math.PI / 5.2 - Math.PI / 2.9) * miraEase;
    jogo.fovAtual = fov;
    /* Projeção em espaço de câmera: frente e lado por produto
       escalar, sem atan2 por objeto. */
    var cosEu = Math.cos(eu.ang), senEu = Math.sin(eu.ang);
    var tanMeioFov = Math.tan(fov / 2);
    var chaveCeu = Math.round(horizonte / 24) + 'x' + H;
    if (desenhar._ceuChave !== chaveCeu) {
      desenhar._ceuChave = chaveCeu;
      desenhar._ceu = ctx.createLinearGradient(0, 0, 0, horizonte);
      desenhar._ceu.addColorStop(0, '#081226');
      desenhar._ceu.addColorStop(0.55, '#22344d');
      desenhar._ceu.addColorStop(0.86, '#46586b');
      desenhar._ceu.addColorStop(1, '#7a6a55');
    }
    var ceu = desenhar._ceu;
    ctx.fillStyle = ceu; ctx.fillRect(0, 0, W, horizonte);
    /* Lua com halo e estrelas da noite da região, em dois lotes
       cintilantes: duas operações em vez de sessenta. */
    var chaveLua = W + 'x' + H;
    if (desenhar._luaChave !== chaveLua) {
      desenhar._luaChave = chaveLua;
      desenhar._lua = ctx.createRadialGradient(W * 0.82, H * 0.12, H * 0.02,
        W * 0.82, H * 0.12, H * 0.11);
      desenhar._lua.addColorStop(0, 'rgba(220,230,255,.34)');
      desenhar._lua.addColorStop(1, 'rgba(220,230,255,0)');
    }
    ctx.fillStyle = desenhar._lua;
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.12, H * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,244,255,.92)';
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.12, H * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160,175,200,.18)';
    ctx.beginPath(); ctx.arc(W * 0.82 - H * 0.008, H * 0.114, H * 0.023, 0, Math.PI * 2); ctx.fill();
    if (!desenhar._estrelas) {
      desenhar._estrelas = [];
      for (var se = 0; se < 70; se++) {
        var hx = Math.sin(se * 127.1 + 311.7) * 43758.5453;
        var hy = Math.sin(se * 269.5 + 183.3) * 28001.8384;
        desenhar._estrelas.push([hx - Math.floor(hx), (hy - Math.floor(hy)) * 0.42]);
      }
    }
    for (var grupoEstrela = 0; grupoEstrela < 2; grupoEstrela++) {
      ctx.fillStyle = 'rgba(255,255,255,' +
        (0.38 + 0.2 * Math.sin(jogo.tempo * 1.7 + grupoEstrela * 2.4)).toFixed(3) + ')';
      ctx.beginPath();
      for (var s = grupoEstrela; s < 70; s += 2) {
        ctx.rect(desenhar._estrelas[s][0] * W, desenhar._estrelas[s][1] * H, 1.5, 1.5);
      }
      ctx.fill();
    }
    /* Chão legível (Felipe 17h22), mais fino e com névoa (06h41):
       asfalto escuro na rua, passeio claro junto à parede, faixa
       dourada no eixo e pedra clara na Ágora/praça. Projeção inversa
       por faixa; cosseno/seno uma vez por coluna, células vizinhas
       da mesma cor viram um retângulo só, então refinar a grade do
       chão não custa operação a mais. */
    var faixasChao = 22;
    var colunasChao = 48;
    var passoX = W / colunasChao;
    if (!desenhar._cosChao) {
      desenhar._cosChao = new Float32Array(128);
      desenhar._senChao = new Float32Array(128);
    }
    for (var cc = 0; cc < colunasChao; cc++) {
      var angColuna = eu.ang - fov / 2 + fov * (cc + 0.5) / colunasChao;
      desenhar._cosChao[cc] = Math.cos(angColuna);
      desenhar._senChao[cc] = Math.sin(angColuna);
    }
    for (var f = 0; f < faixasChao; f++) {
      var t0 = f / faixasChao, t1 = (f + 1) / faixasChao;
      var y0 = horizonte + Math.pow(t0, 2.0) * (H - horizonte);
      var y1 = horizonte + Math.pow(t1, 2.0) * (H - horizonte) + 1;
      var distChao = 0.55 / Math.max(0.035, t0);
      if (distChao > 26) {
        ctx.fillStyle = '#2c3540'; ctx.fillRect(0, y0, W, y1 - y0); continue;
      }
      var luzChao = Math.max(0.35, 1 - distChao / 24);
      var nevoaChao = Math.min(0.6, distChao / 30);
      var fatorChao = luzChao * (1 - nevoaChao);
      var addR = 70 * nevoaChao, addG = 86 * nevoaChao, addB = 102 * nevoaChao;
      var gradeChao = jogo.mapa.grade, arenaChao = jogo.mapa.arena;
      var corRun = null, inicioRun = 0;
      for (var px = 0; px <= colunasChao; px++) {
        var corCelula = null;
        if (px < colunasChao) {
          var wx = eu.x + desenhar._cosChao[px] * distChao;
          var wy = eu.y + desenhar._senChao[px] * distChao;
          var cx = Math.floor(wx), cy = Math.floor(wy);
          var celula = (cx < 0 || cy < 0 || cx >= TAM || cy >= TAM) ? 1 : gradeChao[cy][cx];
          var baseR, baseG, baseB;
          if (celula === 5) { baseR = 138; baseG = 124; baseB = 94; }
          else if (celula > 0) { baseR = 132; baseG = 126; baseB = 112; }
          else {
            var fx = wx - cx, fy2 = wy - cy;
            var borda = Math.min(fx, 1 - fx, fy2, 1 - fy2);
            if (borda < 0.14) { baseR = 132; baseG = 126; baseB = 112; }
            else if (!arenaChao &&
                (Math.abs(fx - 0.5) < 0.035 || Math.abs(fy2 - 0.5) < 0.035)) {
              corCelula = 'rgba(201,162,39,.4)';
            } else if (arenaChao && cx >= 11 && cx <= 17 && cy >= 11 && cy <= 17) {
              var pedra = (cx + cy) % 2 === 0 ? 1 : 0.9;
              baseR = 100 * pedra; baseG = 89 * pedra; baseB = 66 * pedra;
            } else if (arenaChao && (cy === 7 || cy === 8 || cy === 20 || cy === 21)) {
              baseR = 54; baseG = 64; baseB = 72;
            } else if (arenaChao && (cx + cy) % 2 === 0) {
              baseR = 62; baseG = 63; baseB = 62;
            } else { baseR = 52; baseG = 56; baseB = 60; }
          }
          if (!corCelula) corCelula = corChao(
            Math.round(baseR * fatorChao + addR),
            Math.round(baseG * fatorChao + addG),
            Math.round(baseB * fatorChao + addB));
        }
        if (corCelula !== corRun) {
          if (corRun !== null) {
            ctx.fillStyle = corRun;
            ctx.fillRect(inicioRun * passoX, y0, (px - inicioRun) * passoX + 1, y1 - y0);
          }
          corRun = corCelula; inicioRun = px;
        }
      }
    }

    var colunas = Math.max(200, Math.floor(Math.min(360, W / 3.6) * (jogo.fatorColunas || 1)));
    var largCol = W / colunas;
    var profundidades = profundidadesBuf;
    for (var i = 0; i < colunas; i++) {
      var ang = eu.ang - fov / 2 + fov * i / colunas;
      var r = raio(ang);
      var corrigida = r.dist * Math.cos(ang - eu.ang);
      profundidades[i] = corrigida;
      var altParede = Math.min(H * 1.9, H * 1.02 / Math.max(0.1, corrigida));
      var topo = horizonte - altParede / 2;
      var distrito = DISTRITOS[r.tipo - 1];
      var vao = Math.floor(r.u * 4) % 2 === 0 ? 1.03 : 0.95;
      var luz = (r.lado ? 0.72 : 1) * Math.max(0.3, 1 - corrigida / 26) * vao;
      ctx.fillStyle = sombra(r.tipo - 1, distrito.cor, luz, Math.min(0.55, corrigida / 30));
      ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
      /* Sombra de baixo só nas colunas pares, largura dobrada: o
         volume fica, metade das operações sai. A luz de cima é a
         luz geral em tela cheia, mais adiante. */
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(0,0,0,.13)';
        ctx.fillRect(i * largCol, topo + altParede * 0.62, largCol * 2 + 1, altParede * 0.38);
      }
      /* Textura procedural do distrito, lida na coordenada da parede. */
      var u = r.u;
      ctx.fillStyle = 'rgba(0,0,0,.17)';
      if (distrito.textura === 'tijolo' || distrito.textura === 'casas') {
        if ((u * 6) % 1 < 0.08) ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
        if (altParede > 120) for (var linha = 1; linha < 4; linha++) {
          ctx.fillRect(i * largCol, topo + altParede * linha / 4, largCol + 1, Math.max(1, altParede * 0.012));
        }
      } else if (distrito.textura === 'colunas') {
        if (u % 0.2 < 0.07) { ctx.fillStyle = 'rgba(255,240,200,.22)'; ctx.fillRect(i * largCol, topo, largCol + 1, altParede); }
      } else if (distrito.textura === 'faixas') {
        if (u % 0.25 < 0.12) { ctx.fillStyle = 'rgba(240,230,210,.38)'; ctx.fillRect(i * largCol, topo + altParede * 0.12, largCol + 1, altParede * 0.3); }
      } else if (distrito.textura === 'container') {
        if ((u * 10) % 1 < 0.14) ctx.fillRect(i * largCol, topo, largCol + 1, altParede);
      } else if (distrito.textura === 'fabrica') {
        if (u > 0.42 && u < 0.58) { ctx.fillStyle = 'rgba(20,16,30,.65)'; ctx.fillRect(i * largCol, topo - altParede * 0.16, largCol + 1, altParede * 0.16); }
      }
      /* Janelas acesas, estáveis pela casa da parede (não nadam ao
         andar) e legíveis de perto, fora de longe. */
      if (distrito.textura !== 'colunas' && altParede > 90 && i % 8 === 0) {
        var semente = (r.cx * 73 + r.cy * 149 + r.tipo * 17 +
          Math.floor(u * 8) * 31) % 97;
        ctx.fillStyle = 'rgba(255,224,150,.82)';
        for (var j = 0; j < 4; j++) {
          if ((semente + j * 29) % 3 === 0) {
            ctx.fillRect(i * largCol, topo + altParede * (0.13 + j * 0.22),
              Math.max(2, altParede * 0.032), Math.max(2, altParede * 0.075));
          }
        }
      }
      /* Onde o prédio começa: passeio claro ao pé, base escura e
         entrada com verga dourada no centro da parede. */
      if (altParede > 64 && i % 2 === 0) {
        ctx.fillStyle = 'rgba(190,180,155,.85)';
        ctx.fillRect(i * largCol, topo + altParede * 0.965, largCol * 2 + 1, altParede * 0.035);
        ctx.fillStyle = 'rgba(0,0,0,.42)';
        ctx.fillRect(i * largCol, topo + altParede * 0.88, largCol * 2 + 1, altParede * 0.085);
      }
      if (altParede > 64 && u > 0.42 && u < 0.58) {
        ctx.fillStyle = 'rgba(8,12,24,.92)';
        ctx.fillRect(i * largCol, topo + altParede * 0.74, largCol + 1, altParede * 0.225);
        ctx.fillStyle = 'rgba(232,193,90,.95)';
        ctx.fillRect(i * largCol, topo + altParede * 0.725, largCol + 1, Math.max(1, altParede * 0.015));
      }
      if (i % 2 === 0) {
        ctx.fillStyle = distrito.acento;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(i * largCol, topo, largCol * 2 + 1, Math.max(1, altParede * 0.012));
        ctx.globalAlpha = 1;
      }
    }

    /* Pontos das cartas como feixe dourado no cruzamento. */
    for (var ip = 0; ip < jogo.mapa.pontos.length; ip++) {
      var p = jogo.mapa.pontos[ip];
      var dx = p.x - eu.x, dy = p.y - eu.y;
      if (dx * dx + dy * dy > 484) continue;
      var frenteP = dx * cosEu + dy * senEu;
      if (frenteP < 0.2) continue;
      var ladoP = (-dx * senEu + dy * cosEu) / frenteP;
      if (Math.abs(ladoP) > tanMeioFov) continue;
      var dist = Math.hypot(dx, dy);
      var telaX = W / 2 + ladoP / tanMeioFov * W / 2;
      var coluna = Math.max(0, Math.min(colunas - 1, Math.floor(telaX / largCol)));
      if (dist > profundidades[coluna] + 0.3) continue;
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
    }

    /* Tracadores dos tiros, com brilho e desvanecimento. */
    for (var it = 0; it < jogo.tracadores.length; it++) {
      var t = jogo.tracadores[it];
      var dxB = t.paraX - eu.x, dyB = t.paraY - eu.y;
      var frenteB = dxB * cosEu + dyB * senEu;
      if (frenteB < 0.1) continue;
      var ladoB = (-dxB * senEu + dyB * cosEu) / frenteB;
      if (Math.abs(ladoB) > tanMeioFov * 2.2) continue;
      var bx = W / 2 + ladoB / tanMeioFov * W / 2;
      var ax = W * 0.55;
      if (!t.meu) {
        var dxA = t.deX - eu.x, dyA = t.deY - eu.y;
        var frenteA = dxA * cosEu + dyA * senEu;
        if (frenteA < 0.1) continue;
        ax = W / 2 + ((-dxA * senEu + dyA * cosEu) / frenteA) / tanMeioFov * W / 2;
      }
      var forcaTrac = Math.max(0, Math.min(1, t.vida / 0.09));
      var corTrac = t.meu ? '255,214,110' : '255,110,110';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(' + corTrac + ',' + (0.16 * forcaTrac).toFixed(3) + ')';
      ctx.lineWidth = Math.max(3.5, H * 0.008);
      ctx.beginPath();
      ctx.moveTo(ax, t.meu ? H * 0.78 : horizonte);
      ctx.lineTo(bx, horizonte);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + corTrac + ',' + (0.9 * forcaTrac).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.2, H * 0.0024);
      ctx.beginPath();
      ctx.moveTo(ax, t.meu ? H * 0.78 : horizonte);
      ctx.lineTo(bx, horizonte);
      ctx.stroke();
    }

    /* Cobertura do lugar: auditório, parede, banco, árvore e cerca
       como volumes legíveis tapados pela parede certa. */
    var coberturasOrdenadas = (jogo.coberturas || []).slice();
    for (var ic0 = 0; ic0 < coberturasOrdenadas.length; ic0++) {
      var c0 = coberturasOrdenadas[ic0];
      c0._distTemp = Math.hypot(c0.x - eu.x, c0.y - eu.y);
    }
    coberturasOrdenadas.sort(function (a, b) { return b._distTemp - a._distTemp; });
    coberturasOrdenadas.forEach(function (c) {
      var cdx = c.x - eu.x, cdy = c.y - eu.y;
      var distC = c._distTemp;
      var frenteC = cdx * cosEu + cdy * senEu;
      if (frenteC < 0.2 || distC < 0.35) return;
      var ladoC = (-cdx * senEu + cdy * cosEu) / frenteC;
      if (Math.abs(ladoC) > tanMeioFov * 1.35) return;
      var telaXC = W / 2 + ladoC / tanMeioFov * W / 2;
      var colunaC = Math.max(0, Math.min(colunas - 1, Math.floor(telaXC / largCol)));
      if (distC > profundidades[colunaC] + 0.25) return;
      var altC = Math.min(H * 1.2, H * 0.82 * c.altura / Math.max(0.3, distC));
      var baseC = horizonte + (H * 0.82 / Math.max(0.3, distC)) / 2;
      var largC = altC * (c.tipo === 'auditorio' ? 1.5 : c.tipo === 'cerca' || c.tipo === 'parede' ? 1.25 : 0.85);
      ctx.fillStyle = 'rgba(0,0,0,.38)';
      ctx.beginPath(); ctx.ellipse(telaXC, baseC, largC * 0.62, altC * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      if (c.tipo === 'arvore') {
        ctx.fillStyle = '#4a3421'; ctx.fillRect(telaXC - largC * 0.07, baseC - altC * 0.55, largC * 0.14, altC * 0.55);
        ctx.fillStyle = '#3a4c34'; ctx.beginPath(); ctx.arc(telaXC + largC * 0.16, baseC - altC * 0.66, largC * 0.44, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#44583e'; ctx.beginPath(); ctx.arc(telaXC, baseC - altC * 0.78, largC * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5d7350'; ctx.beginPath(); ctx.arc(telaXC - largC * 0.2, baseC - altC * 0.88, largC * 0.3, 0, Math.PI * 2); ctx.fill();
      } else if (c.tipo === 'banco') {
        ctx.fillStyle = '#6b4a2a'; ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.72, largC, altC * 0.16);
        ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.45, largC, altC * 0.14);
        ctx.fillStyle = 'rgba(255,226,170,.35)';
        ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.72, largC, Math.max(1.5, altC * 0.035));
        ctx.fillStyle = '#2b2f38'; ctx.fillRect(telaXC - largC * 0.42, baseC - altC * 0.45, largC * 0.09, altC * 0.45);
        ctx.fillRect(telaXC + largC * 0.33, baseC - altC * 0.45, largC * 0.09, altC * 0.45);
      } else if (c.tipo === 'cerca') {
        ctx.strokeStyle = 'rgba(122,132,150,.92)';
        ctx.lineWidth = Math.max(1.6, altC * 0.026); ctx.lineCap = 'round';
        ctx.beginPath();
        for (var fi = -2; fi <= 2; fi++) {
          ctx.moveTo(telaXC + fi * largC * 0.22, baseC);
          ctx.lineTo(telaXC + fi * largC * 0.22, baseC - altC);
        }
        ctx.moveTo(telaXC - largC / 2, baseC - altC * 0.92);
        ctx.lineTo(telaXC + largC / 2, baseC - altC * 0.92);
        ctx.moveTo(telaXC - largC / 2, baseC - altC * 0.45);
        ctx.lineTo(telaXC + largC / 2, baseC - altC * 0.45);
        ctx.stroke();
      } else if (c.tipo === 'auditorio') {
        for (var deg = 0; deg < 3; deg++) {
          ctx.fillStyle = deg % 2 ? '#9a8a68' : '#b3a37e';
          ctx.fillRect(telaXC - largC / 2 + deg * largC * 0.09, baseC - altC * (0.34 + deg * 0.3), largC - deg * largC * 0.18, altC * 0.3);
          ctx.fillStyle = 'rgba(0,0,0,.18)';
          ctx.fillRect(telaXC + largC / 2 - deg * largC * 0.09 - largC * 0.12,
            baseC - altC * (0.34 + deg * 0.3), largC * 0.12, altC * 0.3);
          ctx.fillStyle = 'rgba(255,240,210,.28)';
          ctx.fillRect(telaXC - largC / 2 + deg * largC * 0.09,
            baseC - altC * (0.34 + deg * 0.3), largC - deg * largC * 0.18, Math.max(1.5, altC * 0.03));
        }
        ctx.fillStyle = '#e8c15a'; ctx.fillRect(telaXC - largC / 2, baseC - altC * 0.97, largC, Math.max(2, altC * 0.03));
      } else {
        ctx.fillStyle = '#5d6678'; ctx.fillRect(telaXC - largC / 2, baseC - altC, largC, altC);
        ctx.fillStyle = 'rgba(255,240,210,.16)';
        ctx.fillRect(telaXC - largC / 2, baseC - altC, largC * 0.14, altC);
        ctx.fillStyle = 'rgba(0,0,0,.22)';
        ctx.fillRect(telaXC + largC * 0.36, baseC - altC, largC * 0.14, altC);
        ctx.fillStyle = 'rgba(0,0,0,.3)';
        for (var li = 1; li < 4; li++) ctx.fillRect(telaXC - largC / 2, baseC - altC * li / 4, largC, Math.max(1, altC * 0.02));
        ctx.fillStyle = '#e8c15a'; ctx.fillRect(telaXC - largC / 2, baseC - altC, largC, Math.max(2, altC * 0.03));
      }
    });

    /* Presenças na praça sem arma nenhuma: figura civilizada, nome
       curto e signo ⚔ de quem procura partida. */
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
        telaXP += Math.sin(jogo.tempo * 1.4 + (p.fase || 0)) * altP * 0.008;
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

    /* Combatentes IA com avatar, tapados pela parede certa:
       aliado de faixa verde, rivais de faixa vermelha, do mais
       longe para o mais perto. Arma na mão só dentro da partida. */
    function desenharCombatente(c) {
    /* Rival com avatar da Prosa, tapado pela parede certa. */
    if (ehPartida() && c.renasceEm <= 0) {
      var rdx = c.x - eu.x, rdy = c.y - eu.y;
      var distR = Math.hypot(rdx, rdy);
      var difR = Math.atan2(Math.sin(Math.atan2(rdy, rdx) - eu.ang), Math.cos(Math.atan2(rdy, rdx) - eu.ang));
      if (Math.abs(difR) < fov / 2 + 0.2) {
        var telaXR = W / 2 + Math.tan(difR) / Math.tan(fov / 2) * W / 2;
        var colunaR = Math.max(0, Math.min(colunas - 1, Math.floor(telaXR / largCol)));
        if (distR < profundidades[colunaR] + 0.25) {
          var altR = Math.min(H * 1.15, H * 0.82 / Math.max(0.3, distR));
          var baseR = horizonte + altR / 2;
          var largR = altR * 0.36;
          var altCorpo = altR * (1 - 0.24 * (c.agachadoSuave || 0));
          var fatorPasso = Math.min(1, c.velocidade / 2.2);
          var passo = Math.sin(c.fasePasso) * largR * 0.22 * fatorPasso;
          var sobeCorpo = Math.abs(Math.cos(c.fasePasso)) * altR * 0.022 * fatorPasso;
          var topoX = telaXR + (c.inclinacaoCorpo || 0) * altR * 0.35;
          var peEsqY = baseR - Math.max(0, Math.sin(c.fasePasso)) * altR * 0.055 * fatorPasso;
          var peDirY = baseR - Math.max(0, -Math.sin(c.fasePasso)) * altR * 0.055 * fatorPasso;
          ctx.fillStyle = 'rgba(0,0,0,.42)';
          ctx.beginPath(); ctx.ellipse(telaXR, baseR, largR * 0.8, altR * 0.05, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = c.equipe === 'minha' ? 'rgba(127,199,165,.9)' : 'rgba(255,110,110,.85)'; ctx.lineWidth = Math.max(1.2, altR * 0.012);
          ctx.beginPath(); ctx.ellipse(telaXR, baseR, largR * 0.72, altR * 0.042, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#141c30'; ctx.lineWidth = Math.max(3, altR * 0.09); ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(telaXR - largR * 0.14, baseR - altCorpo * 0.42 - sobeCorpo);
          ctx.lineTo(telaXR - largR * 0.2 + passo, peEsqY);
          ctx.moveTo(telaXR + largR * 0.14, baseR - altCorpo * 0.42 - sobeCorpo);
          ctx.lineTo(telaXR + largR * 0.2 - passo, peDirY);
          ctx.stroke();
          ctx.fillStyle = '#232d3d';
          ctx.beginPath();
          ctx.moveTo(telaXR - largR / 2, baseR - altCorpo * 0.4 - sobeCorpo);
          ctx.lineTo(topoX - largR * 0.34, baseR - altCorpo * 0.74 - sobeCorpo);
          ctx.lineTo(topoX + largR * 0.34, baseR - altCorpo * 0.74 - sobeCorpo);
          ctx.lineTo(telaXR + largR / 2, baseR - altCorpo * 0.4 - sobeCorpo);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,240,210,.13)';
          ctx.beginPath();
          ctx.moveTo(telaXR - largR / 2, baseR - altCorpo * 0.4 - sobeCorpo);
          ctx.lineTo(topoX - largR * 0.34, baseR - altCorpo * 0.74 - sobeCorpo);
          ctx.lineTo(topoX - largR * 0.1, baseR - altCorpo * 0.74 - sobeCorpo);
          ctx.lineTo(telaXR - largR * 0.16, baseR - altCorpo * 0.4 - sobeCorpo);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = c.equipe === 'minha' ? '#2f6b4f' : '#7d4a52';
          ctx.fillRect(topoX - largR * 0.34, baseR - altCorpo * 0.6 - sobeCorpo, largR * 0.68, altCorpo * 0.07);
          /* Braço até a arma, acompanhando o tronco. */
          ctx.strokeStyle = '#1b2434'; ctx.lineWidth = Math.max(2.5, altR * 0.07);
          ctx.beginPath();
          ctx.moveTo(topoX + largR * 0.3, baseR - altCorpo * 0.7 - sobeCorpo);
          ctx.lineTo(topoX + largR * 0.08, baseR - altR * 0.56 - sobeCorpo);
          ctx.stroke();
          ctx.fillStyle = '#c9a227';
          ctx.beginPath(); ctx.arc(topoX, baseR - altCorpo * 0.86 - sobeCorpo, altR * 0.125, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,240,210,.4)';
          ctx.beginPath(); ctx.arc(topoX - altR * 0.04, baseR - altCorpo * 0.9 - sobeCorpo, altR * 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#101e3d';
          ctx.font = '700 ' + Math.round(altR * 0.145) + 'px system-ui,sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(c.letra, topoX, baseR - altCorpo * 0.86 - sobeCorpo);
          ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = Math.max(2, altR * 0.04);
          ctx.beginPath();
          ctx.moveTo(topoX + largR * 0.2, baseR - altR * 0.62 - sobeCorpo);
          ctx.lineTo(topoX + largR * 0.02, baseR - altR * 0.54 - sobeCorpo);
          ctx.stroke();
          if (c.clarão > 0) {
            ctx.fillStyle = 'rgba(255,205,90,.95)';
            ctx.beginPath(); ctx.arc(topoX, baseR - altR * 0.53 - sobeCorpo, altR * 0.07, 0, Math.PI * 2); ctx.fill();
          }
          if (distR < 14) {
            ctx.fillStyle = '#eef1f8';
            ctx.font = '600 ' + Math.max(11, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
            ctx.fillText(c.nome + (c.equipe === 'minha' ? ' · aliado' : ' · rival'), telaXR, baseR - altR * 1.04);
            ctx.fillStyle = '#040a18';
            ctx.fillRect(telaXR - largR / 2, baseR - altR * 1.0, largR, Math.max(3, H * 0.007));
            ctx.fillStyle = c.equipe === 'minha' ? '#7fc7a5' : '#e8c15a';
            ctx.fillRect(telaXR - largR / 2, baseR - altR * 1.0,
              largR * Math.max(0, c.vida) / 100, Math.max(3, H * 0.007));
          }
        }
      }
    }

    }
    if (ehPartida()) {
      (jogo.combatentesIA || []).slice().sort(function (a1, b1) {
        return Math.hypot(b1.x - eu.x, b1.y - eu.y) - Math.hypot(a1.x - eu.x, a1.y - eu.y);
      }).forEach(desenharCombatente);
    }

    /* Partículas do mundo projetadas como quadradinhos com
       desvanecimento; teto de 110 vivas e parede tapa a que está
       atrás dela. */
    if (jogo.particulas && jogo.particulas.length) {
      for (var pi = 0; pi < jogo.particulas.length; pi++) {
        var part = jogo.particulas[pi];
        var pdx2 = part.x - eu.x, pdy2 = part.y - eu.y;
        var distPart = Math.hypot(pdx2, pdy2);
        if (distPart < 0.55 || distPart > 22) continue;
        var frentePart = pdx2 * cosEu + pdy2 * senEu;
        if (frentePart < 0.2) continue;
        var ladoPart = (-pdx2 * senEu + pdy2 * cosEu) / frentePart;
        if (Math.abs(ladoPart) > tanMeioFov * 1.15) continue;
        var telaXPart = W / 2 + ladoPart / tanMeioFov * W / 2;
        var colunaPart = Math.max(0, Math.min(colunas - 1, Math.floor(telaXPart / largCol)));
        if (distPart > profundidades[colunaPart] + 0.25) continue;
        var escalaPart = H * 0.82 / Math.max(0.3, distPart);
        var telaYPart = horizonte + escalaPart / 2 - part.z * escalaPart;
        var tamPart = Math.max(1.2, Math.min(11, part.tam * H / distPart));
        ctx.fillStyle = 'rgba(' + part.cor + ',' +
          (0.78 * Math.max(0, part.vida / part.vidaMax)).toFixed(3) + ')';
        ctx.fillRect(telaXPart - tamPart / 2, telaYPart - tamPart / 2, tamPart, tamPart);
      }
    }

    /* Luz geral e vinheta em dois retângulos com gradiente em cache:
       profundidade sem custo por objeto. Arma e mira vêm depois,
       nítidas por cima. */
    var chaveLuz = W + 'x' + H;
    if (desenhar._luzChave !== chaveLuz) {
      desenhar._luzChave = chaveLuz;
      desenhar._luz = ctx.createLinearGradient(0, 0, 0, H);
      desenhar._luz.addColorStop(0, 'rgba(255,214,150,.05)');
      desenhar._luz.addColorStop(0.5, 'rgba(255,214,150,0)');
      desenhar._luz.addColorStop(1, 'rgba(4,10,24,.17)');
      desenhar._vinheta = ctx.createRadialGradient(W / 2, H / 2,
        Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.72);
      desenhar._vinheta.addColorStop(0, 'rgba(4,10,24,0)');
      desenhar._vinheta.addColorStop(1, 'rgba(4,10,24,.24)');
    }
    ctx.fillStyle = desenhar._luz; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = desenhar._vinheta; ctx.fillRect(0, 0, W, H);

    /* Só a ponta da arma, e só dentro da partida: explorando não
       há arma na tela, mão no bolso. Balanço, recuo, clarão e mira
       fina trazendo a arma para o centro. Sem bonequinho. */
    if (ehPartida()) {
    var recuo = eu.recuo * H * 0.02;
    var balancoX = Math.sin(eu.balanco) * W * 0.006 * (eu.balancoAmp || 0);
    var balancoY = Math.abs(Math.cos(eu.balanco)) * H * 0.008 *
      (eu.balancoAmp || 0) * (1 - (eu.pouso || 0) * 0.5);
    var armaX = W * (0.56 + 0.12 * (eu.bolsoSuave || 0)) +
      (W * 0.5 - W * 0.56) * miraEase + balancoX * (1 - miraEase) +
      (eu.armaLagX || 0) * W * 0.02;
    var armaY = H + recuo + balancoY + (eu.recarregaSuave || 0) * H * 0.05 +
      (eu.bolsoSuave || 0) * H * 0.24 + (eu.armaLagY || 0) * H * 0.012;
    ctx.save();
    ctx.translate(armaX, armaY);
    ctx.rotate(-0.045 * (1 - miraEase) - eu.recuo * 0.035 + (eu.armaLagX || 0) * 0.045);
    var u = H / 720 * (1 + 0.18 * miraEase);
    var chaveArma = Math.round(u * 200);
    if (desenhar._armaChave !== chaveArma) {
      desenhar._armaChave = chaveArma;
      desenhar._armaGrad = ctx.createLinearGradient(0, -300 * u, 0, 0);
      desenhar._armaGrad.addColorStop(0, '#2c3542');
      desenhar._armaGrad.addColorStop(1, '#10141b');
    }
    ctx.fillStyle = desenhar._armaGrad;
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
    ctx.strokeStyle = 'rgba(232,193,90,.4)';
    ctx.lineWidth = Math.max(1, 1.6 * u); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6 * u, -250 * u); ctx.lineTo(-6 * u, -120 * u); ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(0, -292 * u, Math.max(1.2, 2.2 * u), 0, Math.PI * 2); ctx.fill();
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
    }

    /* Mira central só na partida, fechando na mira fina e abrindo
       com a dispersão de verdade do tiro. */
    var cx = W / 2, cy = horizonte;
    if (ehPartida()) {
    var gap = Math.min(H * 0.085,
      H * (0.014 - 0.006 * miraEase) + (eu.dispersao || 0) * H * 1.05 + eu.recuo * H * 0.006);
    var braco = H * 0.026;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(4,10,24,.65)';
    ctx.lineWidth = Math.max(3, H * 0.0044);
    ctx.beginPath();
    ctx.moveTo(cx - gap - braco, cy); ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + braco, cy);
    ctx.moveTo(cx, cy - gap - braco); ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + braco);
    ctx.stroke();
    ctx.strokeStyle = eu.acertoEm > 0 ? '#ff5d5d' : 'rgba(238,241,248,.95)';
    ctx.lineWidth = Math.max(1.5, H * 0.0022);
    ctx.beginPath();
    ctx.moveTo(cx - gap - braco, cy); ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + braco, cy);
    ctx.moveTo(cx, cy - gap - braco); ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + braco);
    if (eu.acertoEm > 0) {
      var d = H * 0.02 * (1 + eu.acertoEm * 1.1);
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
      var chaveDano = W + 'x' + H;
      if (desenhar._danoChave !== chaveDano) {
        desenhar._danoChave = chaveDano;
        desenhar._dano = ctx.createRadialGradient(W / 2, H / 2,
          Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
        desenhar._dano.addColorStop(0, 'rgba(160,20,30,0)');
        desenhar._dano.addColorStop(1, 'rgba(160,20,30,1)');
      }
      ctx.globalAlpha = vinheta;
      ctx.fillStyle = desenhar._dano;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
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
      var progressoRenasce = Math.max(0, Math.min(1, 1 - eu.renasceEm / 1.6));
      var envelope = Math.sin(Math.PI * Math.min(1, progressoRenasce * 1.12));
      ctx.fillStyle = 'rgba(4,10,24,' + (0.55 * envelope).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, Math.min(1, envelope * 1.6));
      ctx.fillStyle = '#eef1f8';
      ctx.font = '700 ' + Math.max(18, Math.round(H * 0.04)) + 'px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Você caiu. Renasce em ' + Math.ceil(eu.renasceEm) + '…',
        W / 2, H / 2 + (1 - progressoRenasce) * H * 0.02);
      ctx.strokeStyle = 'rgba(232,193,90,.9)';
      ctx.lineWidth = Math.max(2, H * 0.004); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2 + H * 0.075, H * 0.032, -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * (eu.renasceEm / 1.6));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    /* Radar da região inteira: distritos, vinte pontos, rival e você.
       No circuito do X1 o radar é quadrado, porque mapa de rotas se
       lê em grade inteira, canto a canto; explorando, segue redondo. */
    var radar = Math.min(W, H) * 0.24, rx = W - radar - 16, ry = H * 0.15;
    var caminhoRadar = function (inset) {
      ctx.beginPath();
      if (jogo.mapa.arena) {
        if (ctx.roundRect) ctx.roundRect(rx + inset, ry + inset, radar - inset * 2, radar - inset * 2, 10);
        else ctx.rect(rx + inset, ry + inset, radar - inset * 2, radar - inset * 2);
      } else ctx.arc(rx + radar / 2, ry + radar / 2, radar / 2 - inset, 0, Math.PI * 2);
    };
    ctx.fillStyle = 'rgba(8,17,36,.84)';
    caminhoRadar(0); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,193,90,.3)'; ctx.lineWidth = 1;
    caminhoRadar(4); ctx.stroke();
    ctx.save();
    caminhoRadar(2); ctx.clip();
    var escala = radar / TAM;
    if (!jogo.mapa._radar || jogo.mapa._radarTam !== Math.round(radar)) {
      var fora = document.createElement('canvas');
      fora.width = Math.max(2, Math.round(radar)); fora.height = fora.width;
      var fctx = fora.getContext('2d');
      var fEscala = fora.width / TAM;
      for (var my = 0; my < TAM; my++) for (var mx = 0; mx < TAM; mx++) {
        var tipoCelula = jogo.mapa.grade[my][mx];
        if (tipoCelula > 0) {
          fctx.fillStyle = DISTRITOS[tipoCelula - 1].cor;
          fctx.globalAlpha = 0.55;
          fctx.fillRect(mx * fEscala, my * fEscala, fEscala + 0.5, fEscala + 0.5);
        }
      }
      fctx.globalAlpha = 1;
      jogo.mapa._radar = fora; jogo.mapa._radarTam = Math.round(radar);
    }
    ctx.drawImage(jogo.mapa._radar, rx, ry, radar, radar);
    ['#e8c15a', '#7fc7a5'].forEach(function (corPonto, indiceCor) {
      ctx.fillStyle = corPonto;
      ctx.beginPath();
      jogo.mapa.pontos.forEach(function (p) {
        if ((p.visitado ? 1 : 0) !== indiceCor) return;
        ctx.moveTo(rx + p.x * escala + Math.max(1.8, radar * 0.012), ry + p.y * escala);
        ctx.arc(rx + p.x * escala, ry + p.y * escala, Math.max(1.8, radar * 0.012), 0, Math.PI * 2);
      });
      ctx.fill();
    });
    if (jogo.modo === 'explorando') {
      /* Praça única em anel dourado e presenças em dourado. */
      ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(rx + PRACA.x * escala, ry + PRACA.y * escala, radar * 0.085, 0, Math.PI * 2); ctx.stroke();
      ['#e8c15a', '#3d8a52'].forEach(function (corCob, indiceCob) {
        ctx.fillStyle = corCob;
        ctx.beginPath();
        (jogo.coberturas || []).forEach(function (c) {
          if ((c.tipo === 'arvore' ? 1 : 0) !== indiceCob) return;
          ctx.rect(rx + c.x * escala - 2, ry + c.y * escala - 2, 4, 4);
        });
        ctx.fill();
      });
      ['#eef1f8', '#e8c15a'].forEach(function (corPres, indicePres) {
        ctx.fillStyle = corPres;
        ctx.beginPath();
        jogo.presencas.forEach(function (p) {
          if ((p.procurando ? 1 : 0) !== indicePres) return;
          ctx.moveTo(rx + p.x * escala + Math.max(2.6, radar * 0.022), ry + p.y * escala);
          ctx.arc(rx + p.x * escala, ry + p.y * escala, Math.max(2.6, radar * 0.022), 0, Math.PI * 2);
        });
        ctx.fill();
      });
    } else {
      (jogo.combatentesIA || []).forEach(function (c) {
        if (c.renasceEm > 0) return;
        ctx.fillStyle = c.equipe === 'minha' ? '#7fc7a5' : '#ff5d5d';
        ctx.beginPath();
        ctx.arc(rx + c.x * escala, ry + c.y * escala, Math.max(3, radar * 0.026), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    if (jogo.modo === 'explorando' && jogo.objetivo) {
      ctx.save();
      ctx.translate(rx + jogo.objetivo.x * escala, ry + jogo.objetivo.y * escala);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#e8c15a';
      var ladoObj = Math.max(4, radar * 0.03);
      ctx.fillRect(-ladoObj / 2, -ladoObj / 2, ladoObj, ladoObj);
      ctx.restore();
    }
    ctx.fillStyle = '#eef1f8';
    ctx.beginPath(); ctx.arc(rx + eu.x * escala, ry + eu.y * escala, Math.max(3, radar * 0.028), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#eef1f8'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + eu.x * escala, ry + eu.y * escala);
    ctx.lineTo(rx + (eu.x + Math.cos(eu.ang) * 2.2) * escala, ry + (eu.y + Math.sin(eu.ang) * 2.2) * escala);
    ctx.stroke();
    ctx.restore();

    /* Guia do objetivo (10h45): seta dourada discreta no alto da
       tela apontando o rumo relativo e a distância, só explorando
       com objetivo marcado. Nenhum botão sobre o mapa. */
    var guiaHud = guiaObjetivo();
    if (guiaHud) {
      ctx.fillStyle = 'rgba(8,17,36,.55)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W / 2 - 92, H * 0.075 - 20, 184, 58, 999);
      else ctx.rect(W / 2 - 92, H * 0.075 - 20, 184, 58);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,162,39,.65)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.save();
      ctx.translate(W / 2, H * 0.075);
      ctx.rotate(guiaHud.anguloRelativo);
      ctx.fillStyle = 'rgba(232,193,90,.92)';
      ctx.strokeStyle = 'rgba(8,17,36,.85)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -13); ctx.lineTo(8, 7); ctx.lineTo(0, 2); ctx.lineTo(-8, 7);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(232,193,90,.95)';
      ctx.font = '600 ' + Math.max(12, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('◆ ' + guiaHud.nome + ' · ' + Math.round(guiaHud.distancia),
        W / 2, H * 0.075 + 16);
    }
    if (jogo.avisoEm > 0 && jogo.aviso) {
      var entradaAviso = Math.min(1, (jogo.avisoIdade || 0) / 0.22);
      var easeAviso = 1 - Math.pow(1 - entradaAviso, 3);
      ctx.globalAlpha = Math.max(0, Math.min(1, easeAviso, jogo.avisoEm / 0.35));
      ctx.font = '600 ' + Math.max(14, Math.round(H * 0.026)) + 'px system-ui,sans-serif';
      var tw = ctx.measureText(jogo.aviso).width + 38;
      var tx = (W - tw) / 2, ty = H * 0.12 - (1 - easeAviso) * H * 0.018;
      ctx.fillStyle = 'rgba(8,17,36,.62)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, ty, tw, H * 0.056, 999); else ctx.rect(tx, ty, tw, H * 0.056);
      ctx.fill(); ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#eef1f8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(jogo.aviso, W / 2, ty + H * 0.029);
      ctx.globalAlpha = 1;
    }
    if (jogo.registro.length) {
      ctx.font = '600 ' + Math.max(12, Math.round(H * 0.02)) + 'px system-ui,sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      jogo.registro.forEach(function (linha, indice) {
        ctx.fillStyle = 'rgba(238,241,248,' + (0.92 - indice * 0.2) + ')';
        ctx.fillText(linha, 16, H * 0.2 + indice * H * 0.032);
      });
    }

    /* Transição legal e curta (06h41): entrar no X1, ponto, fim,
       revanche e voltar a andar abrem com fade do azul-marinho e
       barras que deslizam para fora com fio dourado. Cinco
       retângulos só durante meio segundo. */
    if (jogo.transicao && jogo.transicao.t < jogo.transicao.dur) {
      var progTrans = jogo.transicao.t / jogo.transicao.dur;
      var easeTrans = 1 - Math.pow(1 - progTrans, 3);
      var alfaTrans = Math.pow(1 - progTrans, 2) *
        (jogo.transicao.tipo === 'ponto' ? 0.32 : 0.82);
      ctx.fillStyle = 'rgba(4,10,24,' + alfaTrans.toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
      var barraTrans = H * 0.085 * (1 - easeTrans);
      if (barraTrans > 0.5) {
        ctx.fillStyle = 'rgba(4,10,24,.92)';
        ctx.fillRect(0, 0, W, barraTrans);
        ctx.fillRect(0, H - barraTrans, W, barraTrans);
        ctx.fillStyle = 'rgba(201,162,39,' + (0.85 * (1 - progTrans)).toFixed(3) + ')';
        ctx.fillRect(0, barraTrans, W, 2);
        ctx.fillRect(0, H - barraTrans - 2, W, 2);
      }
    }

    var txtOnde = '<b>' + esc(jogo.lugar) + '</b><br>' + jogo.regiao.nome + ' · ' + distritoDe(eu) +
      '<br>Pontos das cartas: <b>' + jogo.visitados + ' de 20</b>' +
      '<br><button class="voltar-globo" type="button" id="tiro-sair" title="Voltar ao explorar" aria-label="Voltar ao explorar">' + GLOBO_SVG + '</button>';
    if (desenhar._hudOnde !== txtOnde) {
      desenhar._hudOnde = txtOnde;
      hudOnde.innerHTML = txtOnde;
      var sair = document.getElementById('tiro-sair');
      if (sair && !sair.__ligado) { sair.__ligado = true; sair.addEventListener('click', sairDaSala); }
    }
    var txtPlacar = jogo.modo === 'explorando'
      ? 'Praça · <b>' + jogo.presencas.length + ' online</b>' +
        (jogo.convite && !jogo.convite.meu
          ? '<br>convite de ' + rotuloFormato(jogo.convite.formato) + ': Enter aceita · N recusa'
          : jogo.procurandoFormato
            ? '<br>procurando ' + rotuloFormato(jogo.procurandoFormato) + '… · Esc painel'
            : '<br>Esc painel · X X1 · V X2 · E convida') +
        (jogo.objetivo ? '<br>◆ ' + esc(jogo.objetivo.nome) + ' · ' +
          Math.round(Math.hypot(jogo.objetivo.x - eu.x, jogo.objetivo.y - eu.y)) + ' casas' : '')
      : rotuloFormato(jogo.formato) + ' · primeiro a ' + META + '<br><b>' +
        (jogo.formato === 'x2'
          ? 'Felipe + ' + jogo.aliado.nome + ' ' + jogo.pontosEquipe.minha + ' × ' +
            jogo.pontosEquipe.rival + ' ' + jogo.rival.nome + ' + ' + jogo.rival2.nome
          : 'Felipe ' + jogo.pontosEquipe.minha + ' × ' + jogo.pontosEquipe.rival + ' ' + rival.nome) +
        '</b><br><span style="opacity:.65;font-size:11px">' +
        (jogo.msQuadro ? jogo.msQuadro.toFixed(1) + ' ms/quadro' : '') + '</span>';
    if (desenhar._hudPlacar !== txtPlacar) { desenhar._hudPlacar = txtPlacar; hudPlacar.innerHTML = txtPlacar; }
    var txtVida = 'Vida <b>' + Math.max(0, Math.round(eu.vida)) + '</b>' +
      '<div class="barra"><i style="width:' + Math.max(0, Math.round(eu.vida)) + '%"></i></div>' +
      '<div class="barra folego"><i style="width:' + Math.round(eu.folego * 20) * 5 + '%' +
      (eu.exausto ? ';background:#e07a5f' : '') + '"></i></div>' +
      (eu.exausto ? '<div style="color:#e8a08a;font-size:12px">Fôlego exausto, recupere para correr</div>' : '');
    if (desenhar._hudVida !== txtVida) { desenhar._hudVida = txtVida; hudVida.innerHTML = txtVida; }
    if (botaoToqueMira && botaoToqueMira.classList) botaoToqueMira.classList.toggle('ativo', !!eu.miraFina);
    if (botaoToqueCorrer && botaoToqueCorrer.classList) botaoToqueCorrer.classList.toggle('ativo', !!teclas['shift']);
    var txtMunicao = jogo.modo === 'explorando'
      ? 'Mão no bolso · sem arma na rua'
      : (eu.recarregando > 0 ? 'Recarregando…'
        : 'Munição <b>' + eu.municao + ' / ' + loadoutAtual.pente + '</b> · reserva ' + eu.reserva + ' · ' + loadoutAtual.nome);
    if (desenhar._hudMunicao !== txtMunicao) { desenhar._hudMunicao = txtMunicao; hudMunicao.innerHTML = txtMunicao; }
    if (jogo.painelAberto) atualizarPainel();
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
        rivalEstado: jogo.rival.estado, rivalTiros: jogo.rival.tiros, rivalAcertos: jogo.rival.acertos,
        rivalMunicao: jogo.rival.municao, rivalVelocidade: jogo.rival.velocidade,
        rivalVelX: jogo.rival.velX || 0, rivalVelY: jogo.rival.velY || 0,
        rivalAng: jogo.rival.ang,
        rivalAgachado: !!jogo.rival.agachado,
        rivalAgachadoSuave: jogo.rival.agachadoSuave || 0,
        rivalRenasceEm: jogo.rival.renasceEm || 0,
        miraSuave: jogo.eu.miraSuave || 0, fov: jogo.fovAtual || null,
        balancoAmp: jogo.eu.balancoAmp || 0, armaLagX: jogo.eu.armaLagX || 0,
        transicaoTipo: jogo.transicao ? jogo.transicao.tipo : null,
        transicaoT: jogo.transicao ? jogo.transicao.t / jogo.transicao.dur : 1,
        particulas: jogo.particulas ? jogo.particulas.length : 0,
        arena: !!jogo.mapa.arena,
        desempenho: { msQuadro: jogo.msQuadro || null, fatorColunas: jogo.fatorColunas || 1 },
        pontos: jogo.eu.pontos, rivalPontos: jogo.rival.pontos, loadout: loadoutAtual.id, pente: loadoutAtual.pente,
        distrito: distritoDe(jogo.eu), visitados: jogo.visitados, fim: jogo.fim,
        aviso: jogo.aviso, avisoEm: jogo.avisoEm, tempo: jogo.tempo,
        modo: jogo.modo, formato: jogo.formato,
        painelAberto: !!jogo.painelAberto,
        botoesSobreMapa: 0,
        acoesPainel: Object.keys(painelBotoes),
        objetivo: jogo.objetivo ? { nome: jogo.objetivo.nome, x: jogo.objetivo.x,
          y: jogo.objetivo.y, distritoId: jogo.objetivo.distritoId } : null,
        objetivoChegou: jogo.objetivoChegou || null,
        guia: guiaObjetivo(),
        distritosMapa: DISTRITOS.map(function (d) { return d.nome; }),
        distritosIds: DISTRITOS.map(function (d) { return d.id; }),
        regioes: REGIOES.map(function (r) { return r.nome; }),
        pracas: REGIOES.map(function (r) { return 'Praça da Ágora · ' + r.nome; }),
        pracaRegiao: 'Praça da Ágora · ' + jogo.regiao.nome,
        gradeRegiao: mapaDaRegiao().grade,
        distritosCores: DISTRITOS.map(function (d) { return d.cor; }),
        armaVisivel: ehPartida(), maoBolso: jogo.modo === 'explorando',
        armaBolso: false,
        pontosEquipe: { minha: jogo.pontosEquipe.minha, rival: jogo.pontosEquipe.rival },
        aliadoNome: jogo.aliado ? jogo.aliado.nome : null,
        aliadoX: jogo.aliado ? jogo.aliado.x : null, aliadoY: jogo.aliado ? jogo.aliado.y : null,
        aliadoVida: jogo.aliado ? jogo.aliado.vida : null,
        aliadoTiros: jogo.aliado ? jogo.aliado.tiros : 0,
        aliadoAcertos: jogo.aliado ? jogo.aliado.acertos : 0,
        aliadoRenasceEm: jogo.aliado ? jogo.aliado.renasceEm : 0,
        rival2Nome: jogo.rival2 ? jogo.rival2.nome : null,
        rival2X: jogo.rival2 ? jogo.rival2.x : null, rival2Y: jogo.rival2 ? jogo.rival2.y : null,
        rival2Vida: jogo.rival2 ? jogo.rival2.vida : null,
        rival2Tiros: jogo.rival2 ? jogo.rival2.tiros : 0,
        rival2Acertos: jogo.rival2 ? jogo.rival2.acertos : 0,
        rival2RenasceEm: jogo.rival2 ? jogo.rival2.renasceEm : 0,
        combatentesIA: (jogo.combatentesIA || []).length,
        procurando: !!jogo.procurando, procurandoFormato: jogo.procurandoFormato,
        presencas: jogo.presencas.length,
        lugar: jogo.lugar, coberturas: (jogo.coberturas || []).length,
        tiposCobertura: (jogo.coberturas || []).map(function (c) { return c.tipo; }),
        duasPracas: !!jogo.duasPracas, party: jogo.party.estado, semSalas: true,
        presencasProcurando: jogo.presencas.filter(function (p) { return p.procurando; }).length,
        convite: jogo.convite ? jogo.convite.de.nome : null,
        conviteFormato: jogo.convite ? jogo.convite.formato : null,
        conviteParticipantes: jogo.convite
          ? jogo.convite.participantes.map(function (q) { return q.nome; }) : [],
        conviteMeu: !!(jogo.convite && jogo.convite.meu),
        presencasArmadas: jogo.presencas.filter(function (q) { return q.armado; }).length,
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
        jogo.eu.x = 14.5; jogo.eu.y = 18.6; jogo.eu.ang = -Math.PI / 2;
        jogo.rival.x = 14.5; jogo.rival.y = 15.6;
      }
      jogo.rival.rota = [];
      return true;
    },
    porCombatentesNaFrente: function () {
      if (!jogo || !ehPartida()) return false;
      jogo.eu.x = 5.5; jogo.eu.y = 7.5; jogo.eu.ang = 0;
      jogo.eu.velX = 0; jogo.eu.velY = 0;
      if (jogo.aliado) { jogo.aliado.x = 8.5; jogo.aliado.y = 8.5; jogo.aliado.ang = 0; }
      jogo.rival.x = 13.5; jogo.rival.y = 7.5; jogo.rival.ang = Math.PI;
      if (jogo.rival2) { jogo.rival2.x = 13.5; jogo.rival2.y = 8.5; jogo.rival2.ang = Math.PI; }
      (jogo.combatentesIA || []).forEach(function (c) { c.rota = []; c.velX = 0; c.velY = 0; });
      desenhar();
      return true;
    },
    loadout: function (id) {
      if (id) { loadoutAtual = LOADOUTS.filter(function (l) { return l.id === id; })[0] || loadoutAtual; }
      return loadoutAtual.id;
    },
    revancheVisivel: function () { return caixaRevanche.style.display === 'flex'; },
    revanche: function () { if (jogo && jogo.fim) entrarSala(jogo.sala); return !!jogo && !jogo.fim; },
    forcarFim: function () { if (!jogo) return false;
      jogo.pontosEquipe.minha = META - 1;
      if (jogo.formato === 'x1') jogo.eu.pontos = META - 1;
      jogo.rival.vida = 1; return true; },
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
    avancarQuadro: function (dt) { atualizar(dt || 1 / 60); desenhar(); },
    /* Prova do circuito: todo chão alcançável dos dois spawns, sem
       beco morto, rotas disjuntas, becos e coberturas contados pela
       suíte a partir da grade exposta. */
    arena: function () {
      return REGIOES.map(function (regiao) {
        var mapa = gerarArena(regiao);
        var visto = {}, fila = [[3, 14]];
        visto[14 * TAM + 3] = true;
        var cabeca = 0;
        while (cabeca < fila.length) {
          var atual = fila[cabeca++];
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
            var nx = atual[0] + d[0], ny = atual[1] + d[1];
            if (nx < 0 || ny < 0 || nx >= TAM || ny >= TAM) return;
            if (mapa.grade[ny][nx] !== 0 || visto[ny * TAM + nx]) return;
            visto[ny * TAM + nx] = true; fila.push([nx, ny]);
          });
        }
        var chao = 0, alcancado = 0;
        for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++) {
          if (mapa.grade[y][x] === 0) { chao++; if (visto[y * TAM + x]) alcancado++; }
        }
        var cob = coberturasDaArena(regiao, mapa).lista;
        return { regiao: regiao.nome, chao: chao, chaoAlcancavel: alcancado,
                 spawnLesteAlcancavel: !!visto[14 * TAM + (TAM - 4)],
                 coberturas: cob.length, grade: mapa.grade,
                 contagem: mapa.contagem, circuito: !!mapa.circuito,
                 spawnOeste: nascimento(0), spawnLeste: nascimento(1),
                 coberturasLista: cob,
                 alturas: cob.map(function (c) { return c.altura; }) };
      });
    },
    sairDaSala: sairDaSala,
    /* ESC em camadas e saída explícita, para prova sem clique. */
    pressionarEsc: alternarPainelEsc,
    abrirPainel: abrirPainelEsc,
    fecharPainel: function () { return fecharPainelEsc(true); },
    clicarSair: function () { sairDaSala(); return !jogo; },
    entrarX2: function (i) {
      entrarSala({ nome: 'Teste X2', regiao: i || 0, distrito: 'Ágora',
                   rival: 'Marina', aliado: 'Rafael', rival2: 'Luiza', formato: 'x2' });
      return jogo.modo;
    },
    explorar: function (i) { entrarExploracao(i || 0); return jogo.modo; },
    andarArmado: function (i) { entrarExploracao(i || 0); return jogo.modo; },
    abrir: function () { abrir(); return jogo ? jogo.modo : null; },
    trocarLoadout: trocarLoadout,
    coberturaEntre: function (ax, ay, bx, by, agachado) {
      var c = coberturaBloqueia({ x: ax, y: ay, agachado: !!agachado }, { x: bx, y: by, agachado: !!agachado });
      return c ? c.tipo : null;
    },
    anunciar: anunciarX1,
    anunciarX2: function () { return anunciarPartida('x2'); },
    anunciarPartida: anunciarPartida,
    cancelarBusca: cancelarBusca,
    convidar: convidarPerto,
    aceitarConvite: aceitarConvite,
    recusarConvite: recusarConvite,
    voltarAndar: voltarAndar,
    marcarObjetivoDistrito: marcarObjetivoDistrito,
    marcarObjetivoPonto: marcarObjetivoPonto,
    limparObjetivo: limparObjetivo,
    guiaObjetivo: guiaObjetivo,
    irParaDistrito: irParaDistrito,
    trocarDistrito: irParaDistrito,
    trocarRegiao: trocarRegiao,
    abrirProsa: abrirProsa,
    desenharMapaEsc: desenharMapaEsc,
    mapaRegiao: function (i) {
      var anterior = jogo;
      var mapa = mapas[i || 0];
      return { regiao: REGIOES[i || 0].nome,
        distritos: DISTRITOS.map(function (d, di) {
          var sx = 0, sy = 0, n = 0;
          for (var y = 0; y < TAM; y++) for (var x = 0; x < TAM; x++)
            if (mapa.grade[y][x] === di + 1) { sx += x + 0.5; sy += y + 0.5; n++; }
          return { id: d.id, nome: d.nome, casas: n,
                   centroX: n ? sx / n : PRACA.x, centroY: n ? sy / n : PRACA.y };
        }),
        praca: 'Praça da Ágora · ' + REGIOES[i || 0].nome, pontos: mapa.pontos.length };
    },
    irPraca: function () {
      if (!jogo) return false;
      jogo.eu.x = 12.5; jogo.eu.y = 18.5; jogo.eu.ang = -Math.PI / 2;
      jogo.eu.velX = 0; jogo.eu.velY = 0;
      atualizar(0.05); desenhar();
      return distritoDe(jogo.eu);
    }
  };
}());
