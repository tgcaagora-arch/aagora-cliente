function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
document.querySelectorAll('[data-tabela]').forEach(function(sec){
 var fonte=sec.dataset.tabela,cols=sec.dataset.colunas.split(','),rot=sec.dataset.rotulos.split('|');
 var dados=(window.WIKI_BASE[fonte]||[]).slice();
 if(sec.dataset.filtroFixo){var ff=sec.dataset.filtroFixo.split('=');dados=dados.filter(function(x){return String(x[ff[0]])===ff[1]})}
 var campos=(sec.dataset.filtros||'').split(',').filter(Boolean);
 var box=sec.querySelector('.filtros'),tab=sec.querySelector('.tabela'),conta=sec.querySelector('.conta');
 var html='<label>Buscar<input type="search" data-busca placeholder="nome ou texto"></label>';
 campos.forEach(function(c){var vals=[];dados.forEach(function(x){if(vals.indexOf(x[c])<0)vals.push(x[c])});vals.sort();
  html+='<label>'+esc(c)+'<select data-campo="'+esc(c)+'"><option value="">todos</option>'+vals.map(function(v){return '<option>'+esc(v)+'</option>'}).join('')+'</select></label>'});
 box.innerHTML=html;
 function mostra(){var b=box.querySelector('[data-busca]').value.toLowerCase();
  var lista=dados.filter(function(x){if(b&&JSON.stringify(x).toLowerCase().indexOf(b)<0)return false;
   return campos.every(function(c){var v=box.querySelector('[data-campo="'+c+'"]').value;return !v||String(x[c])===v})});
  conta.textContent=lista.length+' de '+dados.length+' registros nesta página.';
  tab.innerHTML='<table><thead><tr>'+rot.map(function(r){return '<th>'+esc(r)+'</th>'}).join('')+'</tr></thead><tbody>'+
   lista.slice(0,400).map(function(x){return '<tr>'+cols.map(function(c){
     if(c==='img')return '<td>'+(x.img?'<img src="'+esc(x.img)+'" alt="">':'')+'</td>';
     if(c==='nome'&&x.carta)return '<td><a href="'+esc(x.carta)+'">'+esc(x.nome)+'</a></td>';
     if(c==='ligacoes'){var l=[];if(x.lore)l.push('<a href="'+esc(x.lore)+'">Lore</a>');if(x.universo)l.push('<a href="'+esc(x.universo)+'">Universo</a>');if(x.nacao)l.push('<a href="'+esc(x.nacao)+'">Nações</a>');return '<td>'+l.join(' · ')+'</td>'}
     return '<td>'+esc(x[c]==null?'indefinido':x[c])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>'}
 box.addEventListener('input',mostra);mostra();});
