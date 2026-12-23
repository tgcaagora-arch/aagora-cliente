'use strict';
/* Biblioteca da Wiki: roster + palco por jogo, dados de dados.json (fonte unica). */
var estado = { jogo: 'duelo', atual: null, dados: null };

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function $(id) { return document.getElementById(id); }

function filtrados() {
  var q = $('busca').value.trim().toLowerCase();
  var fam = $('familia').value, cla = $('classe').value, est = $('estado').value;
  return estado.dados.registros.filter(function (r) {
    if (fam && r.familia !== fam) return false;
    if (cla && r.classe !== cla) return false;
    if (est && r.estado !== est) return false;
    if (q) {
      var texto = (r.nome + ' ' + r.id + ' ' + r.familia + ' ' + r.classe + ' ' +
        r.tipo + ' ' + (r.frase || '') + ' ' + (r.capacidade || '')).toLowerCase();
      if (texto.indexOf(q) < 0) return false;
    }
    return true;
  });
}

function rotuloEstado(r) {
  return r.estado === 'liberado' ? 'liberado' : r.estado === 'mestre' ? 'mestre' : 'em névoa';
}

function renderLista() {
  var itens = filtrados();
  $('contagem').textContent = itens.length + ' de ' + estado.dados.total + ' registros';
  $('lista').innerHTML = itens.map(function (r) {
    var arte = r.img
      ? '<img src="' + esc(r.img) + '" alt="Ilustração de ' + esc(r.nome) + '" loading="lazy">'
      : '<span class="sem">em névoa<br>sem ilustração liberada</span>';
    return '<button type="button" class="item" data-id="' + esc(r.id) + '"' +
      (estado.atual === r.id ? ' aria-current="true"' : '') + '>' + arte +
      '<b>' + esc(r.nome) + '</b><span>' + esc(r.id) + ' · ' + esc(r.familia) +
      ' · ' + esc(r.classe) + ' · ' + rotuloEstado(r) + '</span></button>';
  }).join('') || '<p>Nenhum registro com esse filtro.</p>';
  Array.prototype.forEach.call($('lista').querySelectorAll('.item'), function (b) {
    b.addEventListener('click', function () { selecionar(b.getAttribute('data-id'), true); });
  });
}

function selecionar(id, empurrar) {
  var r = estado.dados.registros.filter(function (x) { return x.id === id; })[0];
  if (!r) return;
  estado.atual = id;
  renderLista();
  renderPalco(r);
  if (empurrar && history.replaceState) {
    history.replaceState(null, '', '?jogo=' + estado.jogo + '&carta=' + encodeURIComponent(id));
  }
}

function renderPalco(r) {
  var jogo = estado.dados.jogos[estado.jogo];
  var arte = r.img
    ? '<img class="arte" src="' + esc(r.img) + '" alt="Ilustração de ' + esc(r.nome) + '">'
    : '<div class="semarte">Em névoa — a ilustração deste registro ainda não foi liberada.<br>' +
      'Os dados completos estão abaixo.</div>';
  var numero = (estado.jogo === 'virada' && typeof r.numero === 'number')
    ? '<div class="naipe-num" aria-hidden="true">' + (r.numero < 10 ? '0' : '') + r.numero + '</div>' : '';
  var chips = [r.id, r.familia, r.classe, r.tipo, rotuloEstado(r)];
  if (r.custo && r.custo !== 'indefinido') chips.push('custo (registro): ' + r.custo);
  var papeis = Object.keys(estado.dados.jogos).map(function (k) {
    return '<tr><td>' + esc(estado.dados.jogos[k].nome) + '</td><td>' + esc(r.papeis[k]) + '</td></tr>';
  }).join('');
  var extra = '';
  if (r.ambiente) extra += '<h3>Ambiente</h3><p>' + esc(r.ambiente) + '</p>';
  if (r.lore) extra += '<h3>Lore</h3><p>' + esc(r.lore) + '</p>';
  if (r.registro && r.registro !== 'indefinido') {
    extra += '<h3>Registro</h3><p>' + esc(r.registro) + '</p>';
  }
  $('palco').innerHTML =
    '<div class="cena cena-' + estado.jogo + '">' +
      '<span class="rep">' + esc(jogo.nome) + ' · ' + esc(jogo.representacao) + '</span>' +
      numero + arte +
    '</div>' +
    '<div class="detalhe">' +
      '<h2>' + esc(r.nome) + '</h2>' +
      (r.frase ? '<p class="frase">“' + esc(r.frase) + '”</p>' : '') +
      '<div class="chips">' + chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<h3>Capacidade / efeito</h3><p>' + esc(r.capacidade || 'indefinido na fonte') + '</p>' +
      '<h3>Neste jogo</h3><p>' + esc(r.papeis[estado.jogo]) + '</p>' +
      extra +
      '<h3>O mesmo registro nos quatro jogos</h3><table class="papeis">' + papeis + '</table>' +
      '<div class="links">' +
        '<a href="' + esc(r.carta) + '">Página da carta</a>' +
        '<a href="' + esc(jogo.forum) + '">Fórum do ' + esc(jogo.nome) + '</a>' +
        '<a href="' + esc(jogo.lore) + '">Lore do ' + esc(jogo.nome) + '</a>' +
        '<a href="/universo/">Encontrar no Universo</a>' +
        '<a href="/wiki/">Voltar à Wiki</a>' +
      '</div>' +
    '</div>';
}

function trocarJogo(jogo) {
  estado.jogo = jogo;
  Array.prototype.forEach.call(document.querySelectorAll('.jogos button'), function (b) {
    b.setAttribute('aria-pressed', b.getAttribute('data-jogo') === jogo ? 'true' : 'false');
  });
  if (estado.atual) selecionar(estado.atual, true);
}

fetch('/wiki/biblioteca/dados.json').then(function (resp) { return resp.json(); }).then(function (dados) {
  estado.dados = dados;
  var familias = [], classes = [];
  dados.registros.forEach(function (r) {
    if (familias.indexOf(r.familia) < 0) familias.push(r.familia);
    if (classes.indexOf(r.classe) < 0) classes.push(r.classe);
  });
  familias.sort(); classes.sort();
  $('familia').innerHTML = '<option value="">Todas</option>' + familias.map(function (f) {
    return '<option>' + esc(f) + '</option>';
  }).join('');
  $('classe').innerHTML = '<option value="">Todas</option>' + classes.map(function (c) {
    return '<option>' + esc(c) + '</option>';
  }).join('');
  ['busca', 'familia', 'classe', 'estado'].forEach(function (id) {
    $(id).addEventListener('input', renderLista);
    $(id).addEventListener('change', renderLista);
  });
  Array.prototype.forEach.call(document.querySelectorAll('.jogos button'), function (b) {
    b.addEventListener('click', function () { trocarJogo(b.getAttribute('data-jogo')); });
  });
  var params = new URLSearchParams(location.search);
  var jogo = params.get('jogo');
  if (jogo && dados.jogos[jogo]) estado.jogo = jogo;
  Array.prototype.forEach.call(document.querySelectorAll('.jogos button'), function (b) {
    b.setAttribute('aria-pressed', b.getAttribute('data-jogo') === estado.jogo ? 'true' : 'false');
  });
  renderLista();
  var carta = params.get('carta');
  var inicial = dados.registros.filter(function (r) { return r.id === carta; })[0] ||
    dados.registros.filter(function (r) { return r.estado === 'liberado'; })[0];
  selecionar(inicial.id, false);
}).catch(function () {
  $('palco').innerHTML = '<div class="detalhe"><p>Não consegui carregar os dados da biblioteca. ' +
    'Recarregue a página; o registro completo segue em <a href="/wiki/">/wiki/</a>.</p></div>';
});
