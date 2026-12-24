'use strict';
/* Biblioteca da Wiki = catalogo: indice por jogo/colecao/familia/classe,
   tabela de registros e ficha completa. Dados de dados.json (fonte unica). */
var estado = { jogo: 'duelo', colecao: '', familia: '', classe: '', atual: null, dados: null };
var COLECOES = [
  { chave: '', nome: 'Todos os registros' },
  { chave: 'liberado', nome: 'Liberados' },
  { chave: 'mestre', nome: 'Mestres' },
  { chave: 'nevoa', nome: 'Em névoa' }
];
var DESCRICAO_JOGO = {
  duelo: '1ª geração · choque. Catálogo completo: 240 cartas de deck + 53 mestres. Na mesa, cada registro é holograma/peça; a carta é o efeito que move as peças.',
  autochess: '2ª geração · alianças. Catálogo dos 80 campeões liberados por família × classe (+ vínculo). As 53 mestres entram como artefato/situação — papel exato indefinido na fonte.',
  age: '3ª geração · duelo e luta. Catálogo das 133 cartas do Age Agora: 80 aliados/efeitos liberados + 53 mestres como itens acopláveis, fora dos 39 do deck.',
  virada: '4ª geração · forma rápida. Catálogo dos 4 naipes atuais (80 cartas numeradas) + Pauta Bomba; o baralho geral de 12 naipes segue em névoa.'
};
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function $(id) { return document.getElementById(id); }
function rotuloEstado(r) { return r.estado === 'liberado' ? 'liberado' : r.estado === 'mestre' ? 'mestre' : 'em névoa'; }
/* O que entra de verdade em cada jogo (sem inventar papel). */
function entraNoJogo(r, jogo) {
  if (jogo === 'duelo') return true;
  if (jogo === 'age') return r.estado === 'liberado' || r.estado === 'mestre';
  return r.estado === 'liberado'; /* autochess e virada: 80 liberados */
}
function filtrados() {
  var q = $('busca').value.trim().toLowerCase();
  var incluirFora = $('incluir-fora').checked;
  var itens = estado.dados.registros.filter(function (r) {
    if (!incluirFora && !entraNoJogo(r, estado.jogo)) return false;
    if (estado.colecao && r.estado !== estado.colecao) return false;
    if (estado.familia && r.familia !== estado.familia) return false;
    if (estado.classe && r.classe !== estado.classe) return false;
    if (q) {
      var texto = (r.nome + ' ' + r.id + ' ' + r.familia + ' ' + r.classe + ' ' +
        r.tipo + ' ' + (r.frase || '') + ' ' + (r.capacidade || '')).toLowerCase();
      if (texto.indexOf(q) < 0) return false;
    }
    return true;
  });
  var ordem = $('ordem').value;
  if (ordem === 'nome') itens.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  if (ordem === 'familia') itens.sort(function (a, b) {
    return a.familia.localeCompare(b.familia, 'pt-BR') || (Number(a.numero) || 99) - (Number(b.numero) || 99);
  });
  if (ordem === 'classe') itens.sort(function (a, b) {
    return a.classe.localeCompare(b.classe, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR');
  });
  return itens;
}
function botaoIndice(rotulo, conta, ativo, aoClicar) {
  var b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-pressed', ativo ? 'true' : 'false');
  b.innerHTML = esc(rotulo) + '<span>' + conta + '</span>';
  b.addEventListener('click', aoClicar);
  return b;
}
function renderIndice() {
  var d = estado.dados;
  var jogos = $('indice-jogos'); jogos.innerHTML = '';
  Object.keys(d.jogos).forEach(function (k) {
    var conta = d.registros.filter(function (r) { return entraNoJogo(r, k); }).length;
    jogos.appendChild(botaoIndice(d.jogos[k].nome + ' — ' + d.jogos[k].representacao, conta,
      estado.jogo === k, function () { trocarJogo(k); }));
  });
  var colecoes = $('indice-colecoes'); colecoes.innerHTML = '';
  COLECOES.forEach(function (c) {
    var conta = c.chave ? d.registros.filter(function (r) { return r.estado === c.chave; }).length : d.total;
    colecoes.appendChild(botaoIndice(c.nome, conta, estado.colecao === c.chave, function () {
      estado.colecao = c.chave; renderIndice(); renderLista();
    }));
  });
  [['familia', 'indice-familias'], ['classe', 'indice-classes']].forEach(function (par) {
    var campo = par[0], caixa = $(par[1]); caixa.innerHTML = '';
    var valores = [];
    d.registros.forEach(function (r) { if (valores.indexOf(r[campo]) < 0) valores.push(r[campo]); });
    valores.sort();
    caixa.appendChild(botaoIndice('Todas', d.total, !estado[campo], function () {
      estado[campo] = ''; renderIndice(); renderLista();
    }));
    valores.forEach(function (v) {
      var conta = d.registros.filter(function (r) { return r[campo] === v; }).length;
      caixa.appendChild(botaoIndice(v, conta, estado[campo] === v, function () {
        estado[campo] = estado[campo] === v ? '' : v; renderIndice(); renderLista();
      }));
    });
  });
  var jogo = d.jogos[estado.jogo];
  $('cabecalho-jogo').innerHTML = '<h2>Catálogo · ' + esc(jogo.nome) + '</h2><p>' +
    esc(DESCRICAO_JOGO[estado.jogo]) + ' Representação: <b>' + esc(jogo.representacao) + '</b>. ' +
    '<a href="' + esc(jogo.forum) + '">Fórum do ' + esc(jogo.nome) + '</a> · ' +
    '<a href="' + esc(jogo.lore) + '">Lore do ' + esc(jogo.nome) + '</a></p>';
}
function renderLista() {
  var itens = filtrados();
  $('contagem').textContent = itens.length + ' de ' + estado.dados.total + ' registros catalogados';
  $('lista').innerHTML = itens.map(function (r) {
    var arte = r.img
      ? '<img class="mini" src="' + esc(r.img) + '" alt="" loading="lazy">'
      : '<span class="sem">névoa</span>';
    return '<tr data-id="' + esc(r.id) + '"' + (estado.atual === r.id ? ' aria-current="true"' : '') + '>' +
      '<td>' + arte + '</td>' +
      '<td><b>' + esc(r.nome) + '</b><br><span class="codigo">' + esc(r.id) + ' · ' + rotuloEstado(r) + '</span></td>' +
      '<td>' + esc(r.familia) + '<br><span class="codigo">' + esc(r.classe) + ' · ' + esc(r.tipo) + '</span></td>' +
      '<td>' + esc(r.custo && r.custo !== 'indefinido' ? r.custo : 'indefinido') + '</td>' +
      '<td class="cap">' + esc(r.capacidade || 'indefinido na fonte') + '</td></tr>';
  }).join('') || '<tr><td colspan="5">Nenhum registro com esse filtro no catálogo.</td></tr>';
  Array.prototype.forEach.call($('lista').querySelectorAll('tr[data-id]'), function (tr) {
    tr.addEventListener('click', function () { selecionar(tr.getAttribute('data-id'), true); });
  });
}
function selecionar(id, empurrar) {
  var r = estado.dados.registros.filter(function (x) { return x.id === id; })[0];
  if (!r) return;
  estado.atual = id;
  renderLista();
  renderFicha(r);
  if (empurrar && history.replaceState) {
    history.replaceState(null, '', '?jogo=' + estado.jogo + '&carta=' + encodeURIComponent(id));
  }
}
function linhaFicha(rotulo, valor) {
  return '<tr><th>' + esc(rotulo) + '</th><td>' + esc(valor == null || valor === '' ? 'indefinido' : valor) + '</td></tr>';
}
function renderFicha(r) {
  var jogo = estado.dados.jogos[estado.jogo];
  var arte = r.img
    ? '<img class="arte" src="' + esc(r.img) + '" alt="Ilustração de ' + esc(r.nome) + '">'
    : '<div class="semarte">Em névoa — a ilustração deste registro ainda não foi liberada.<br>Os dados completos estão na ficha abaixo.</div>';
  var numero = (estado.jogo === 'virada' && typeof r.numero === 'number')
    ? '<div class="naipe-num" aria-hidden="true">' + (r.numero < 10 ? '0' : '') + r.numero + '</div>' : '';
  var papeis = Object.keys(estado.dados.jogos).map(function (k) {
    return linhaFicha(estado.dados.jogos[k].nome, r.papeis[k]);
  }).join('');
  var extra = '';
  if (r.ambiente) extra += '<h3>Ambiente</h3><p>' + esc(r.ambiente) + '</p>';
  if (r.lore) extra += '<h3>Lore</h3><p>' + esc(r.lore) + '</p>';
  if (r.registro && r.registro !== 'indefinido') extra += '<h3>Registro</h3><p>' + esc(r.registro) + '</p>';
  $('ficha').innerHTML =
    '<div class="cena cena-' + estado.jogo + '">' +
      '<span class="rep">' + esc(jogo.nome) + ' · ' + esc(jogo.representacao) + '</span>' + numero + arte +
    '</div>' +
    '<div class="detalhe">' +
      '<h2>' + esc(r.nome) + '</h2>' +
      (r.frase ? '<p class="frase">“' + esc(r.frase) + '”</p>' : '') +
      '<table class="ficha-tabela">' +
        linhaFicha('Código', r.id) +
        linhaFicha('Família / deck', r.familia) +
        linhaFicha('Classe / seção', r.classe) +
        linhaFicha('Tipo', r.tipo) +
        linhaFicha('Número', typeof r.numero === 'number' ? r.numero : 'indefinido') +
        linhaFicha('Estado', rotuloEstado(r)) +
        linhaFicha('Custo (registro)', r.custo) +
        linhaFicha('Origem', r.origem === 'mestre' ? 'carta mestre' : 'carta de deck') +
      '</table>' +
      '<h3>Capacidade / efeito</h3><p>' + esc(r.capacidade || 'indefinido na fonte') + '</p>' +
      '<h3>Neste jogo — ' + esc(jogo.nome) + '</h3><p>' + esc(r.papeis[estado.jogo]) + '</p>' +
      extra +
      '<h3>O mesmo registro nos quatro jogos</h3><table class="ficha-tabela">' + papeis + '</table>' +
      '<div class="links">' +
        '<a href="' + esc(r.carta) + '">Página da carta</a>' +
        '<a href="' + esc(jogo.forum) + '">Fórum do ' + esc(jogo.nome) + '</a>' +
        '<a href="' + esc(jogo.lore) + '">Lore do ' + esc(jogo.nome) + '</a>' +
        '<a href="/universo/">Encontrar no Universo</a>' +
        '<a href="/universo/mapas/">Mapas dos Estados</a>' +
        '<a href="/wiki/">Voltar à Wiki</a>' +
      '</div>' +
    '</div>';
}
function trocarJogo(jogo) {
  estado.jogo = jogo;
  renderIndice();
  if (estado.atual) selecionar(estado.atual, true); else renderLista();
}
fetch('/wiki/biblioteca/dados.json').then(function (resp) { if (!resp.ok) throw new Error('dados ' + resp.status); return resp.json(); }).then(function (dados) {
  estado.dados = dados;
  ['busca', 'ordem', 'incluir-fora'].forEach(function (id) {
    $(id).addEventListener('input', renderLista);
    $(id).addEventListener('change', renderLista);
  });
  var params = new URLSearchParams(location.search);
  var jogo = params.get('jogo');
  if (jogo && dados.jogos[jogo]) estado.jogo = jogo;
  renderIndice();
  renderLista();
  var carta = params.get('carta');
  var inicial = dados.registros.filter(function (r) { return r.id === carta; })[0] ||
    dados.registros.filter(function (r) { return r.estado === 'liberado'; })[0];
  if (inicial) selecionar(inicial.id, false);
}).catch(function () {
  $('ficha').innerHTML = '<div class="detalhe"><p>Não consegui carregar os dados do catálogo. ' +
    'Recarregue a página; o registro completo segue em <a href="/wiki/">/wiki/</a>.</p></div>';
});
