/* Universo Àagora — encontrar o personagem: holograma do Duelo, família/classe
   do Autochess, campeão do Age. Dados: personagens.json (decks liberados + mestres). */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.textContent = [
    '#pers-btn{position:fixed;top:14px;right:14px;z-index:6;height:32px;padding:0 14px;border-radius:999px;border:1px solid #c9a22766;background:rgba(16,30,61,.85);color:#eef1f8;font:600 13px system-ui,sans-serif;cursor:pointer}',
    '#pers-btn:hover{color:#e8c15a;border-color:#e8c15a}',
    '#pers{position:fixed;inset:0;z-index:7;display:none;background:rgba(4,10,24,.92);overflow:auto;padding:18px;box-sizing:border-box}',
    '#pers.aberto{display:block}',
    '#pers .caixa{max-width:980px;margin:0 auto;background:#0a1428;border:1px solid #c9a22744;border-radius:16px;padding:18px}',
    '#pers h2{margin:0 40px 4px 0;color:#e8c15a;font-size:22px}',
    '#pers .sub{color:#dbe2f2;font-size:14px;margin:0 0 14px}',
    '#pers .fechar{float:right;width:32px;height:32px;border-radius:50%;border:1px solid #c9a22766;background:transparent;color:#eef1f8;cursor:pointer;font-size:16px}',
    '#pers .filtros{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}',
    '#pers input,#pers select{background:#101e3d;color:#eef1f8;border:1px solid #c9a22744;border-radius:10px;padding:9px 11px;font-size:14px}',
    '#pers input{flex:1 1 220px}',
    '#pers .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}',
    '#pers .cartao{background:#101e3d;border:1px solid #ffffff1a;border-radius:12px;padding:8px;cursor:pointer;text-align:left;color:#eef1f8;font:inherit}',
    '#pers .cartao:hover{border-color:#e8c15a}',
    '#pers .cartao img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;display:block}',
    '#pers .cartao b{display:block;margin:7px 0 2px;font-size:13px}',
    '#pers .cartao span{font-size:11px;color:#aebadd}',
    '#pers .detalhe img{width:100%;max-height:340px;object-fit:cover;border-radius:12px}',
    '#pers .detalhe h3{color:#e8c15a;font-size:24px;margin:12px 0 2px}',
    '#pers .detalhe p{color:#dbe2f2;line-height:1.55;font-size:14px}',
    '#pers .papeis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:12px 0}',
    '#pers .papel{background:#101e3d;border:1px solid #ffffff1a;border-radius:12px;padding:11px}',
    '#pers .papel b{color:#e8c15a;display:block;margin-bottom:5px}',
    '#pers .links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
    '#pers .links a{border:1px solid #c9a22766;border-radius:999px;padding:8px 13px;color:#eef1f8;text-decoration:none;font-size:13px}',
    '#pers .links a:hover{color:#e8c15a;border-color:#e8c15a}',
    '#pers .voltar{background:transparent;border:0;color:#e8c15a;cursor:pointer;font-size:14px;padding:0 0 10px}',
    '#pers .conta{color:#aebadd;font-size:13px;margin:0 0 10px}',
    '@media(max-width:640px){#pers{padding:8px}#pers .caixa{padding:12px}}'
  ].join('\n');
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'pers-btn'; btn.type = 'button';
  btn.textContent = 'Personagens';
  btn.setAttribute('aria-haspopup', 'dialog');
  document.body.appendChild(btn);

  var painel = document.createElement('div');
  painel.id = 'pers'; painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-label', 'Encontrar personagem no Universo');
  painel.innerHTML = '<div class="caixa"><button class="fechar" aria-label="Fechar">×</button>' +
    '<h2>Encontrar no Universo</h2>' +
    '<p class="sub">O holograma que você vê no Duelo, a família e a classe do Autochess, o campeão da ilustração do Age — é a mesma carta, morando aqui. Decks liberados e as 53 mestres.</p>' +
    '<div class="filtros"><input type="search" placeholder="Buscar nome, frase, família, classe…" aria-label="Buscar personagem">' +
    '<select aria-label="Família ou região"></select>' +
    '<select aria-label="Classe ou tipo"></select>' +
    '<select aria-label="Jogo"><option value="">Todos os jogos</option><option value="duelo">Duelo — holograma</option>' +
    '<option value="autochess">Autochess — família/classe</option><option value="age">Age Agora — campeão</option>' +
    '<option value="virada">Virada — naipe</option></select></div>' +
    '<p class="conta" role="status"></p><div class="grade"></div><div class="detalhe" hidden></div></div>';
  document.body.appendChild(painel);

  var busca = painel.querySelector('input'), selFam = painel.querySelectorAll('select')[0],
      selClasse = painel.querySelectorAll('select')[1], selJogo = painel.querySelectorAll('select')[2],
      grade = painel.querySelector('.grade'), detalhe = painel.querySelector('.detalhe'),
      conta = painel.querySelector('.conta'), todos = [];

  function norm(s) { return (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function esc(s) { return (s || '').toString().replace(/[&<>"']/g, function (c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function opcoes(sel, valores, rotulo) {
    sel.innerHTML = '<option value="">' + rotulo + '</option>' + valores.map(function (v) {
      return '<option>' + esc(v) + '</option>'; }).join('');
  }
  function filtrar() {
    var q = norm(busca.value), fam = selFam.value, classe = selClasse.value;
    var lista = todos.filter(function (p) {
      if (fam && p.familia !== fam) return false;
      if (classe && p.classe !== classe) return false;
      if (!q) return true;
      return norm([p.nome, p.id, p.frase, p.familia, p.classe, p.regiao, p.tipo].join(' ')).indexOf(q) >= 0;
    });
    conta.textContent = lista.length + ' personagem(ns) no Universo';
    detalhe.hidden = true; grade.hidden = false;
    grade.innerHTML = lista.map(function (p) {
      return '<button class="cartao" data-id="' + esc(p.id) + '"><img loading="lazy" src="' + esc(p.img) +
        '" alt="Ilustração de ' + esc(p.nome) + '"><b>' + esc(p.nome) + '</b><span>' +
        esc(p.familia) + ' · ' + esc(p.classe) + '</span></button>';
    }).join('') || '<p class="sub">Nada com esse nome por aqui. Tenta a família ou a classe.</p>';
    Array.prototype.forEach.call(grade.querySelectorAll('.cartao'), function (el) {
      el.addEventListener('click', function () { abrir(el.getAttribute('data-id')); });
    });
  }
  var NOMES = { duelo: 'Duelo — holograma na mesa', autochess: 'Autochess — família e classe',
                age: 'Age Agora — campeão da carta', virada: 'Virada — naipe' };
  var LINKS_JOGO = { duelo: '/duelo/', autochess: '/autochess/', age: '/age-agora/', virada: '/virada/' };
  function abrir(id) {
    var p = todos.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var jogo = selJogo.value;
    var papeis = Object.keys(NOMES).filter(function (j) { return !jogo || j === jogo; }).map(function (j) {
      return '<div class="papel"><b>' + NOMES[j] + '</b><span>' + esc(p.papeis[j]) + '</span></div>';
    }).join('');
    detalhe.innerHTML = '<button class="voltar">← voltar à busca</button>' +
      '<img src="' + esc(p.img) + '" alt="Ilustração de ' + esc(p.nome) + '">' +
      '<h3>' + esc(p.nome) + '</h3><p>' + esc(p.id) + ' · ' + esc(p.familia) + ' · ' + esc(p.classe) +
      ' · mora em: ' + esc(p.regiao) + (p.frase ? '<br>“' + esc(p.frase) + '”' : '') + '</p>' +
      (p.ambiente ? '<p><b>Onde acontece:</b> ' + esc(p.ambiente) + '</p>' : '') +
      (p.lore ? '<p>' + esc(p.lore) + '</p>' : '') +
      (p.efeito ? '<p><b>Efeito registrado:</b> ' + esc(p.efeito) + '</p>' : '') +
      '<div class="papeis">' + papeis + '</div>' +
      '<div class="links"><a href="' + esc(p.carta) + '">Ler a carta</a>' +
      '<a href="/wiki/#cards-por-jogo">Wiki — cards por jogo</a>' +
      '<a href="/lore/#geracoes">Lore — quatro gerações</a>' +
      Object.keys(LINKS_JOGO).map(function (j) {
        return '<a href="' + LINKS_JOGO[j] + '">' + NOMES[j].split(' — ')[0] + '</a>'; }).join('') +
      '</div>';
    grade.hidden = true; detalhe.hidden = false;
    detalhe.querySelector('.voltar').addEventListener('click', filtrar);
    painel.scrollTop = 0;
  }
  function fechar() { painel.classList.remove('aberto'); btn.focus(); }
  btn.addEventListener('click', function () {
    painel.classList.add('aberto'); busca.focus();
    if (!todos.length) {
      conta.textContent = 'Carregando personagens…';
      fetch('personagens.json').then(function (r) { return r.json(); }).then(function (d) {
        todos = d.personagens;
        opcoes(selFam, Array.from(new Set(todos.map(function (p) { return p.familia; }))), 'Todas as famílias');
        opcoes(selClasse, Array.from(new Set(todos.map(function (p) { return p.classe; }))), 'Todas as classes');
        filtrar();
      }).catch(function () { conta.textContent = 'Não carregou a lista. Recarrega a página (Ctrl+F5).'; });
    }
  });
  painel.querySelector('.fechar').addEventListener('click', fechar);
  painel.addEventListener('click', function (e) { if (e.target === painel) fechar(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && painel.classList.contains('aberto')) fechar();
  });
  [busca, selFam, selClasse, selJogo].forEach(function (el) {
    el.addEventListener('input', filtrar); el.addEventListener('change', filtrar);
  });
}());
