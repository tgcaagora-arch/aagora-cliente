// Fóruns dos quatro jogos do Àagora — funcionamento local até o servidor existir.
// Fluxo (Felipe, 2026-12-23): atualização geral da Wiki vale para os 4 jogos;
// atualização só de um jogo nasce no fórum dele e depois entra na Wiki.
(function () {
  var caixa = document.getElementById('topicos');
  if (!caixa) return;
  var jogo = caixa.dataset.jogo, nome = caixa.dataset.nome;
  var CHAVE = 'aagora-forum-' + jogo + '-v1';
  var TIPOS = {
    'wiki-geral': 'Da Wiki · vale para os quatro jogos',
    'so-jogo': 'Só do ' + nome + ' · vai para a Wiki',
    'discussao': 'Discussão'
  };
  var oficiais = [
    { id: 'oficial-wiki', tipo: 'wiki-geral', autor: 'Estúdio Àagora',
      titulo: 'Atualização geral da Wiki vale aqui também',
      texto: 'Quando a Wiki muda no geral (cartas, valores, regras, registro), a mudança vale para os quatro jogos e é anunciada neste fórum. O registro bruto fica na Wiki; aqui fica a conversa do ' + nome + ' sobre ela.',
      respostas: [] },
    { id: 'oficial-jogo', tipo: 'so-jogo', autor: 'Estúdio Àagora',
      titulo: 'Atualização só do ' + nome + ' nasce neste fórum',
      texto: 'Mudança que é só do ' + nome + ' é criada e discutida aqui primeiro. Depois de aprovada, ela entra na Wiki como registro — e os outros três jogos não mudam por causa dela.',
      respostas: [] },
    { id: 'oficial-patch', tipo: 'discussao', autor: 'Estúdio Àagora',
      titulo: 'Patch notes e guias do ' + nome,
      texto: 'As atualizações datadas ficam em /atualizacoes/ e os guias em /guias/. Traga para cá dúvidas, propostas e o que você quer ver no ' + nome + '.',
      respostas: [] }
  ];
  function ler() {
    try {
      var lista = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      if (!Array.isArray(lista)) return [];
      return lista.filter(function (t) {
        return t && typeof t === 'object' && t.id && t.titulo;
      }).map(function (t) {
        if (!Array.isArray(t.respostas)) t.respostas = [];
        return t;
      });
    } catch (e) { return []; }
  }
  function salvar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) {}
  }
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML; }
  var filtro = 'todos';
  function render() {
    var locais = ler();
    var idsLocais = {};
    locais.forEach(function (t) { idsLocais[t.id] = true; });
    // Copia local de topico oficial (com respostas) substitui o oficial,
    // sem duplicar o topico quando a pagina recarrega.
    var todos = locais.concat(oficiais.filter(function (t) { return !idsLocais[t.id]; }));
    caixa.innerHTML = '';
    var visiveis = todos.filter(function (t) { return filtro === 'todos' || t.tipo === filtro; });
    if (!visiveis.length) {
      caixa.innerHTML = '<p class="aviso-local">Nenhum tópico neste filtro ainda. Crie o primeiro abaixo.</p>';
      return;
    }
    visiveis.forEach(function (t) {
      var art = document.createElement('article');
      art.className = 'topico';
      var resp = (t.respostas || []).map(function (r) {
        return '<p><b>' + esc(r.autor) + ':</b> ' + esc(r.texto) + '</p>';
      }).join('');
      art.innerHTML =
        '<h3>' + esc(t.titulo) + '</h3>' +
        '<p class="meta"><span class="selo">' + esc(TIPOS[t.tipo] || t.tipo) + '</span> por ' + esc(t.autor) +
        (t.quando ? ' · ' + esc(t.quando) : '') + '</p>' +
        '<p>' + esc(t.texto) + '</p>' +
        (resp ? '<div class="respostas">' + resp + '</div>' : '') +
        '<form class="responder" data-id="' + esc(t.id) + '">' +
        '<label class="aviso-local">Responder <input required maxlength="500" placeholder="Sua resposta (fica neste navegador)" style="width:100%;box-sizing:border-box;background:rgba(16,30,61,.9);color:#dbe7ff;border:1px solid rgba(159,182,221,.4);border-radius:10px;padding:9px;margin-top:4px"></label>' +
        '<button class="botao" type="submit">Responder</button></form>';
      caixa.appendChild(art);
    });
    caixa.querySelectorAll('form.responder').forEach(function (f) {
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var texto = f.querySelector('input').value.trim();
        if (!texto) return;
        var lista = ler();
        var alvo = lista.filter(function (t) { return t.id === f.dataset.id; })[0];
        if (!alvo) { // tópico oficial: guarda cópia local com a resposta
          var of = oficiais.filter(function (t) { return t.id === f.dataset.id; })[0];
          if (!of) return;
          alvo = JSON.parse(JSON.stringify(of));
          lista.unshift(alvo);
          oficiais = oficiais.filter(function (t) { return t.id !== f.dataset.id; });
        }
        alvo.respostas = alvo.respostas || [];
        alvo.respostas.push({ autor: 'Você', texto: texto });
        salvar(lista);
        render();
      });
    });
  }
  document.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      filtro = b.dataset.filtro;
      document.querySelectorAll('.filtros button').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      render();
    });
  });
  var form = document.getElementById('novo-topico');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var titulo = document.getElementById('nt-titulo').value.trim();
    var texto = document.getElementById('nt-texto').value.trim();
    var tipo = document.getElementById('nt-tipo').value;
    if (!titulo || !texto) return;
    var lista = ler();
    lista.unshift({
      id: 't' + Date.now(), tipo: tipo, autor: 'Você', titulo: titulo, texto: texto,
      quando: new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
      respostas: []
    });
    salvar(lista);
    form.reset();
    filtro = 'todos';
    document.querySelectorAll('.filtros button').forEach(function (x) {
      x.setAttribute('aria-pressed', x.dataset.filtro === 'todos' ? 'true' : 'false');
    });
    document.getElementById('nt-aviso').textContent = 'Tópico publicado neste navegador. Com o servidor, ele aparece para todo mundo.';
    render();
  });
  render();
})();
