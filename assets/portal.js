document.querySelectorAll('img[data-img]').forEach(i=>{i.src=(window.AAGORA_IMG||{})[i.dataset.img]||''});
(function(){
var c=document.getElementById('globo');if(!c)return;var x=c.getContext('2d'),info=document.getElementById('globo-info');
var rot=-0.6,tilt=0.32,zoom=1,drag=null,pinch=0;
// Continentes distribuídos (lon/lat aprox.), mundo global sem pangeia
var lands=[
[[-150,65],[-120,72],[-90,70],[-75,62],[-65,45],[-80,32],[-97,26],[-105,20],[-90,14],[-83,9],[-92,15],[-110,24],[-125,40],[-140,60]],
[[-78,7],[-62,10],[-50,0],[-35,-8],[-40,-20],[-52,-32],[-65,-40],[-72,-50],[-75,-35],[-70,-18],[-77,-5]],
[[-17,15],[-10,31],[10,37],[32,31],[43,12],[51,10],[40,-5],[35,-20],[20,-34],[12,-18],[9,4],[-8,5]],
[[-9,43],[0,50],[18,56],[30,70],[60,69],[100,77],[140,72],[178,66],[160,55],[142,45],[127,40],[122,30],[108,12],[100,6],[92,16],[80,13],[72,20],[60,25],[48,30],[36,36],[22,38],[12,44],[3,43]],
[[113,-22],[122,-17],[136,-12],[146,-19],[150,-30],[140,-38],[129,-32],[115,-34]],
[[44,-12],[50,-16],[47,-25],[44,-20]]];
var nations=[
{name:'Frente Nacional',lon:-52,lat:-12,txt:'Estado Novo e ordem institucional: o retalho da autoridade que se apresenta como nação.'},
{name:'BR-1964',lon:-58,lat:-22,txt:'O golpe como retalho: 1964–1985 coexistindo no mesmo planeta, quartéis e censura.'},
{name:'Oposição',lon:-44,lat:-4,txt:'A rua atemporal: manifesto, greve e barricada em qualquer época.'},
{name:'Frente Popular',lon:-66,lat:-30,txt:'A coalizão ampla: cores, ruas cheias e a disputa pelo sentido do povo.'}];
var masters=[];for(var i=0;i<53;i++){masters.push({lon:-170+((i*67)%340),lat:-55+((i*37)%115)});}
function proj(lon,lat,R,cx,cy){
 var lo=(lon*Math.PI/180)+rot,la=lat*Math.PI/180;
 var X=Math.cos(la)*Math.sin(lo),Y=Math.sin(la),Z=Math.cos(la)*Math.cos(lo);
 var y2=Y*Math.cos(tilt)-Z*Math.sin(tilt),z2=Y*Math.sin(tilt)+Z*Math.cos(tilt);
 return {x:cx+X*R,y:cy-y2*R,z:z2};}
function draw(){
 var W=c.width,H=c.height,cx=W/2,cy=H/2,R=Math.min(W,H)*0.44*zoom;
 x.clearRect(0,0,W,H);
 var g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);
 g.addColorStop(0,'#2b5f8a');g.addColorStop(.55,'#14365e');g.addColorStop(1,'#081426');
 x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=g;x.fill();
 x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
 x.strokeStyle='rgba(232,193,90,.16)';x.lineWidth=1;
 for(var lon=-180;lon<180;lon+=30){x.beginPath();for(var lat=-85;lat<=85;lat+=5){var p=proj(lon,lat,R,cx,cy);if(p.z>0){lat===-85?x.moveTo(p.x,p.y):x.lineTo(p.x,p.y);}}x.stroke();}
 for(var la2=-60;la2<=60;la2+=30){x.beginPath();for(var lo2=-180;lo2<=180;lo2+=5){var q=proj(lo2,la2,R,cx,cy);if(q.z>0){lo2===-180?x.moveTo(q.x,q.y):x.lineTo(q.x,q.y);}}x.stroke();}
 lands.forEach(function(poly,idx){
  x.beginPath();var started=false;
  poly.forEach(function(pt){var p=proj(pt[0],pt[1],R,cx,cy);if(p.z>-0.08){started?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y);started=true;}});
  x.closePath();x.fillStyle=['#8a6d2f','#7d5a34','#96762f','#6f6238','#8a6d2f','#7d5a34'][idx];x.fill();
  x.strokeStyle='rgba(232,193,90,.75)';x.lineWidth=1.4;x.stroke();});
 masters.forEach(function(m){var p=proj(m.lon,m.lat,R,cx,cy);if(p.z>0.15){x.beginPath();x.arc(p.x,p.y,2.2,0,7);x.fillStyle='rgba(238,241,248,.85)';x.fill();}});
 nations.forEach(function(n){var p=proj(n.lon,n.lat,R,cx,cy);n._p=p;if(p.z>0.05){
  x.beginPath();x.arc(p.x,p.y,10,0,7);x.fillStyle='rgba(201,162,39,.28)';x.fill();
  x.beginPath();x.arc(p.x,p.y,5,0,7);x.fillStyle='#e8c15a';x.fill();x.strokeStyle='#fff3cf';x.stroke();
  x.font='bold 15px Georgia';x.fillStyle='#fff';x.textAlign='center';x.fillText(n.name,p.x,p.y-16);}});
 var sh=x.createRadialGradient(cx-R*.4,cy-R*.45,R*.2,cx,cy,R*1.05);
 sh.addColorStop(0,'rgba(255,255,255,.14)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.5)');
 x.fillStyle=sh;x.fillRect(cx-R,cy-R,R*2,R*2);x.restore();
 x.beginPath();x.arc(cx,cy,R,0,7);x.strokeStyle='#c9a227';x.lineWidth=2;x.stroke();
}
function pos(e){var r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};}
c.addEventListener('pointerdown',function(e){drag={p:pos(e),rot:rot,tilt:tilt,moved:false};c.setPointerCapture(e.pointerId);});
c.addEventListener('pointermove',function(e){if(!drag)return;var p=pos(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 rot=drag.rot+dx*0.006;tilt=Math.max(-1.1,Math.min(1.1,drag.tilt+dy*0.004));draw();});
c.addEventListener('pointerup',function(e){if(drag&&!drag.moved){var p=pos(e);
  for(var i=0;i<nations.length;i++){var n=nations[i];if(n._p&&n._p.z>0.05&&Math.hypot(p.x-n._p.x,p.y-n._p.y)<26){
   info.innerHTML='<strong>'+n.name+'</strong><span>'+n.txt+'</span>';break;}}}
 drag=null;});
c.addEventListener('wheel',function(e){e.preventDefault();zoom=Math.max(.75,Math.min(1.9,zoom*(e.deltaY<0?1.09:0.92)));draw();},{passive:false});
c.addEventListener('touchmove',function(e){if(e.touches.length===2){e.preventDefault();
 var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 if(pinch)zoom=Math.max(.75,Math.min(1.9,zoom*d/pinch));pinch=d;draw();}},{passive:false});
c.addEventListener('touchend',function(){pinch=0;});
(function spin(){if(!drag){rot+=0.0016;draw();}requestAnimationFrame(spin);})();
draw();
})();
(function(){
var posts=document.getElementById('posts');if(!posts)return;
document.querySelectorAll('.consagrar').forEach(function(b){b.onclick=function(){var n=b.querySelector('b');n.textContent=+n.textContent+1;b.disabled=true;};});
document.querySelectorAll('.comentar').forEach(function(b){b.onclick=function(){document.getElementById('post-texto').focus();};});
var txt=document.getElementById('post-texto'),cont=document.getElementById('contador');
txt.addEventListener('input',function(){cont.textContent=200-txt.value.length;});
document.getElementById('composer').addEventListener('submit',function(e){e.preventDefault();var v=txt.value.trim();if(!v)return;
 var a=document.createElement('article');a.className='post';a.dataset.tags='pais tudo';
 a.innerHTML='<header><div class="avatar small">À</div><div><strong>Você</strong><span>@voce · agora</span></div></header><p></p><footer><button type="button" class="acao consagrar">Consagrar <b>0</b></button></footer>';
 a.querySelector('p').textContent=v;posts.prepend(a);
 a.querySelector('.consagrar').onclick=function(){this.querySelector('b').textContent=1;this.disabled=true;};
 try{var saved=JSON.parse(localStorage.getItem('aagora-feed')||'[]');saved.unshift(v);localStorage.setItem('aagora-feed',JSON.stringify(saved.slice(0,30)));}catch(_){}
 txt.value='';cont.textContent=200;});
try{(JSON.parse(localStorage.getItem('aagora-feed')||'[]')).reverse().forEach(function(v){
 var a=document.createElement('article');a.className='post';a.dataset.tags='pais tudo';
 a.innerHTML='<header><div class="avatar small">À</div><div><strong>Você</strong><span>@voce · neste navegador</span></div></header><p></p>';
 a.querySelector('p').textContent=v;posts.prepend(a);});}catch(_){}
function filtrar(){var f=document.querySelector('.chip.ativo').dataset.filtro,q=document.getElementById('busca-feed').value.toLowerCase();
 posts.querySelectorAll('.post').forEach(function(p){p.style.display=((f==='tudo'||p.dataset.tags.includes(f))&&p.textContent.toLowerCase().includes(q))?'':'none';});}
document.querySelectorAll('[data-filtro]').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('[data-filtro]').forEach(function(x){x.classList.remove('ativo')});b.classList.add('ativo');filtrar();};});
document.getElementById('busca-feed').addEventListener('input',filtrar);
var travado=false,btn=document.getElementById('travar-feed');
btn.onclick=function(){travado=!travado;btn.textContent=travado?'Feed travado':'Travar feed';btn.classList.toggle('ativo',travado);};
})();
(function(){
var postsEl=document.getElementById('posts');if(!postsEl)return;
var seguindo=new Set(JSON.parse(localStorage.getItem('aagora-seguindo')||'["aagora"]'));
function salvar(){localStorage.setItem('aagora-seguindo',JSON.stringify([...seguindo]));}
function botoesSeguir(){document.querySelectorAll('[data-seguir]').forEach(function(b){
 var on=seguindo.has(b.dataset.seguir);b.textContent=on?'Seguindo':'Seguir';b.classList.toggle('seguindo',on);
 b.onclick=function(){on?seguindo.delete(b.dataset.seguir):seguindo.add(b.dataset.seguir);salvar();botoesSeguir();ordenar(modoAtual);};});}
var modoAtual='para-voce';
function pontos(p,modo){
 if(p.classList.contains('servidor'))return 100000;
 var base=+p.dataset.score||50,cons=+p.dataset.consagracoes||0,com=+p.dataset.comentarios||0,horas=+p.dataset.horas||24;
 var segue=seguindo.has(p.dataset.autor)?45:0;
 if(modo==='recentes')return -horas;
 if(modo==='alta')return cons*2+com*3;
 if(modo==='seguindo')return segue?1000-horas:-1;
 return base+segue+cons*.6+com*1.2-Math.min(horas*1.5,40);}
function motivo(p,modo){
 if(p.classList.contains('servidor'))return 'Por que aqui: canal do servidor, em 100% dos feeds, sem anúncio.';
 var partes=[];if(seguindo.has(p.dataset.autor))partes.push('você segue @'+p.dataset.autor);
 partes.push((p.dataset.consagracoes||0)+' consagrações');partes.push('há '+(p.dataset.horas||'?')+'h');
 return 'Por que aqui ('+modo.replace('-',' ')+'): '+partes.join(' · ')+'. Sem impulsionamento pago.';}
function ordenar(modo){modoAtual=modo;
 var arr=[...postsEl.querySelectorAll('.post')];
 arr.sort(function(a,b){return pontos(b,modo)-pontos(a,modo);});
 arr.forEach(function(p){postsEl.appendChild(p);
  p.style.display=(modo==='seguindo'&&pontos(p,modo)<0)?'none':'';
  var m=p.querySelector('.motivo');if(m)m.textContent=motivo(p,modo);});}
document.querySelectorAll('[data-modo]').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('[data-modo]').forEach(function(x){x.classList.remove('ativo')});
 b.classList.add('ativo');ordenar(b.dataset.modo);};});
var explica=document.getElementById('algo-explica');
document.getElementById('como-algoritmo').onclick=function(){explica.hidden=!explica.hidden;};
document.querySelectorAll('[data-story]').forEach(function(b){b.onclick=function(){
 document.getElementById('busca-feed').value=b.dataset.story==='Universo'?'':b.dataset.story;
 document.getElementById('busca-feed').dispatchEvent(new Event('input'));};});
// Comentários inline e reações em balões (mídia nunca imposta: abrir é consagrar)
document.querySelectorAll('.post').forEach(function(p){
 var com=p.querySelector('.comentar'),box=p.querySelector('.comentarios');
 if(com&&box)com.onclick=function(){
  if(box.querySelector('form'))return;
  var f=document.createElement('form');f.innerHTML='<input maxlength="200" placeholder="Comentar (200 caracteres)" style="width:100%;background:#0d1a33;color:#fff;border:1px solid #c9a22744;border-radius:999px;padding:10px 14px;font:inherit">';
  box.prepend(f);f.querySelector('input').focus();
  f.onsubmit=function(e){e.preventDefault();var v=f.querySelector('input').value.trim();if(!v)return;
   var d=document.createElement('div');d.className='comentario';d.textContent='Você: '+v;box.appendChild(d);f.remove();};};
});
botoesSeguir();ordenar('para-voce');
})();
(function(){
var botoes=document.querySelectorAll('[data-explorar]');if(!botoes.length)return;
var feito=new Set(JSON.parse(localStorage.getItem('aagora-exploracao')||'[]'));
function render(){
 botoes.forEach(function(b){var card=b.closest('.card'),on=feito.has(b.dataset.explorar);
  b.textContent=on?'Região explorada ✓':'Explorar região';b.disabled=on;
  var link=card.querySelector('.desbloqueado');if(link)link.hidden=!on;});
 var pct=Math.round(feito.size/botoes.length*100);
 document.getElementById('progresso-barra').style.width=pct+'%';
 document.getElementById('progresso-texto').textContent='Exploração: '+feito.size+' de '+botoes.length+' regiões · '+pct+'% — cada região desbloqueia um jogo.';}
botoes.forEach(function(b){b.onclick=function(){feito.add(b.dataset.explorar);
 localStorage.setItem('aagora-exploracao',JSON.stringify([...feito]));render();};});
render();
})();
(function(){
var form=document.getElementById('conta-form');
if(form){var nome=document.getElementById('conta-nome'),arr=document.getElementById('conta-arroba');
 try{var c=JSON.parse(localStorage.getItem('aagora-conta')||'null');
  if(c){nome.value=c.nome;arr.value=c.arroba;document.getElementById('conta-titulo').textContent='Olá, '+c.nome+' (@'+c.arroba+')';}}catch(_){}
 form.onsubmit=function(e){e.preventDefault();var n=nome.value.trim(),a=arr.value.trim().replace(/^@/,'').replace(/\s+/g,'').toLowerCase();
  if(!n||!a)return;localStorage.setItem('aagora-conta',JSON.stringify({nome:n,arroba:a}));
  document.getElementById('conta-titulo').textContent='Olá, '+n+' (@'+a+')';};}
var msgs=document.getElementById('direct-msgs');if(!msgs)return;
var atual='Conta 0001';
function chave(){return 'aagora-direct-'+atual;}
function render(){msgs.innerHTML='';var lista=[];
 try{lista=JSON.parse(localStorage.getItem(chave())||'[]');}catch(_){}
 if(!lista.length)lista=[{de:atual,texto:'Bem-vindo à praça. Aqui a conversa nasce do jogo e entra no universo.'}];
 lista.forEach(function(m){var d=document.createElement('div');d.className='msg'+(m.de==='Você'?' minha':'');
  d.textContent=m.de+': '+m.texto;msgs.appendChild(d);});msgs.scrollTop=msgs.scrollHeight;}
document.querySelectorAll('[data-direct]').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('[data-direct]').forEach(function(x){x.classList.remove('ativo')});
 b.classList.add('ativo');atual=b.dataset.direct;render();};});
document.getElementById('direct-form').onsubmit=function(e){e.preventDefault();
 var inp=document.getElementById('direct-texto'),v=inp.value.trim();if(!v)return;
 var lista=[];try{lista=JSON.parse(localStorage.getItem(chave())||'[]');}catch(_){}
 lista.push({de:'Você',texto:v});localStorage.setItem(chave(),JSON.stringify(lista.slice(-50)));
 inp.value='';render();};
render();
})();
(function(){
var postsEl=document.getElementById('posts');if(!postsEl)return;
var prem=JSON.parse(localStorage.getItem('aagora-premissas')||'{"seguindo":true,"nacoes":true,"jogos":true,"regional":false,"empresas":false}');
document.querySelectorAll('[data-premissa]').forEach(function(c){c.checked=!!prem[c.dataset.premissa];});
function aplicarPremissas(){
 document.querySelectorAll('[data-premissa]').forEach(function(c){prem[c.dataset.premissa]=c.checked;});
 localStorage.setItem('aagora-premissas',JSON.stringify(prem));
 var emp=postsEl.querySelector('.post.empresa');
 if(emp)emp.hidden=!prem.empresas;
 document.getElementById('premissas-ok').textContent=' Premissas salvas: seu feed, suas regras.';}
var salvar=document.getElementById('salvar-premissas');if(salvar)salvar.onclick=aplicarPremissas;
aplicarPremissas();
// Meu feed / Geral tempo real sobre o algoritmo existente
document.querySelectorAll('[data-modo]').forEach(function(b){
 if(b.dataset.modo==='meu-feed'||b.dataset.modo==='geral'){
  b.addEventListener('click',function(){
   var seguindo=new Set(JSON.parse(localStorage.getItem('aagora-seguindo')||'["aagora"]'));
   postsEl.querySelectorAll('.post').forEach(function(p){
    if(p.classList.contains('servidor')){p.style.display='';return;}
    if(b.dataset.modo==='geral'){p.style.display=p.classList.contains('empresa')&&!prem.empresas?'none':'';return;}
    var ok=false;
    if(prem.seguindo&&seguindo.has(p.dataset.autor))ok=true;
    if(prem.jogos&&p.dataset.tags.includes('jogos'))ok=true;
    if(prem.regional&&(p.dataset.tags.includes('regional')||p.dataset.tags.includes('estado')))ok=true;
    if(['marina-bh','rafael-sp','luiza-rj','aagora'].includes(p.dataset.autor)&&prem.seguindo===false)ok=false;
    if(p.classList.contains('empresa'))ok=!!prem.empresas&&seguindo.has(p.dataset.autor);
    p.style.display=ok?'':'none';
    var m=p.querySelector('.motivo');if(m&&ok)m.textContent='Por que aqui (meu feed): suas premissas decidiram. Sem invasão, sem anúncio imposto.';});
  });}});
// Geral em tempo real (abertura simulada declarada): acontecimento entra no topo
var acontecimentos=[
 ['Canal do servidor','Acontecimento do universo: uma ilustração virou discussão na praça e pode virar atualização de carta.'],
 ['Conta 0001','Exploração registrada no mundo aberto: nova região observada, desbloqueio a caminho de um dos jogos.'],
 ['Oposição','A rua postou. O feed geral recebe em tempo real; seu feed pessoal só recebe se suas premissas pedirem.']];
var idx=0;
setInterval(function(){
 var geral=document.querySelector('[data-modo="geral"].ativo');if(!geral)return;
 var a=acontecimentos[idx++%acontecimentos.length];
 var art=document.createElement('article');art.className='post';art.dataset.tags='pais tudo';art.dataset.autor='aagora';
 art.innerHTML='<header><div class="avatar small">À</div><div><strong></strong><span>agora · feed geral em tempo real</span></div></header><p></p><div class="motivo">Entrou no geral em tempo real. No pessoal, só pelas suas premissas.</div>';
 art.querySelector('strong').textContent=a[0];art.querySelector('p').textContent=a[1];
 var servidor=postsEl.querySelector('.post.servidor');
 servidor?servidor.after(art):postsEl.prepend(art);
},45000);
})();
(function(){
var busca=document.getElementById('busca-empresa');
if(busca){function filtrar(){var q=busca.value.toLowerCase(),area=document.querySelector('[data-area].ativo').dataset.area;
 document.querySelectorAll('.empresa-card').forEach(function(c){
  c.style.display=((area==='tudo'||c.dataset.area===area)&&c.textContent.toLowerCase().includes(q))?'':'none';});}
 busca.addEventListener('input',filtrar);
 document.querySelectorAll('[data-area]').forEach(function(b){b.onclick=function(){
  document.querySelectorAll('[data-area]').forEach(function(x){x.classList.remove('ativo')});
  b.classList.add('ativo');filtrar();};});}
var med=document.getElementById('mediacao-form');
if(med)med.onsubmit=function(e){e.preventDefault();var v=document.getElementById('mediacao-texto').value.trim();if(!v)return;
 var casos=JSON.parse(localStorage.getItem('aagora-mediacao')||'[]');casos.unshift(v);
 localStorage.setItem('aagora-mediacao',JSON.stringify(casos.slice(0,20)));
 document.getElementById('mediacao-ok').textContent='Caso registrado neste navegador. Com contas reais, a empresa responde na página e a reputação registra a solução.';
 document.getElementById('mediacao-texto').value='';};
})();
(function(){
var gate=document.getElementById('gate'),shell=document.getElementById('conteudo');
if(!gate||!shell)return;
function conta(){try{return JSON.parse(localStorage.getItem('aagora-conta')||'null');}catch(_){return null;}}
function mostrar(){var c=conta();gate.hidden=!!c;shell.hidden=false;document.body.classList.toggle('sem-conta',!c);
 if(c){var t=document.getElementById('conta-titulo');
  if(t)t.textContent='Olá, '+c.nome+' (@'+c.arroba+')'+(c.privado?' · perfil privado':' · perfil público');
  var priv=document.getElementById('conta-privado');if(priv)priv.checked=!!c.privado;var pn=document.getElementById('perfil-nome');if(pn)pn.textContent=c.nome;var pa=document.getElementById('perfil-arroba');if(pa)pa.textContent='@'+c.arroba+(c.privado?' · perfil privado':' · perfil público');}}
document.getElementById('gate-form').onsubmit=function(e){e.preventDefault();
 var n=document.getElementById('gate-nome').value.trim();
 var a=document.getElementById('gate-arroba').value.trim().replace(/^@/,'').replace(/\s+/g,'').toLowerCase();
 if(!n||!a)return;
 localStorage.setItem('aagora-conta',JSON.stringify({nome:n,arroba:a,privado:document.getElementById('gate-privado').checked}));
 mostrar();window.scrollTo(0,0);};
document.getElementById('gate-entrar').onclick=function(){if(conta())mostrar();
 else document.getElementById('gate-nome').focus();};
var sair=document.getElementById('sair-conta');
if(sair)sair.onclick=function(){localStorage.removeItem('aagora-conta');mostrar();window.scrollTo(0,0);};
var form=document.getElementById('conta-form');
if(form)form.addEventListener('submit',function(){
 var c=conta()||{};c.privado=document.getElementById('conta-privado').checked;
 localStorage.setItem('aagora-conta',JSON.stringify(c));setTimeout(mostrar,0);});
mostrar();
})();

(function(){
// Status do perfil tipo Orkut: pessoas votam, perfil sobe/desce pelo feedback
var base={amei:128,legal:96,simpatico:84,confiavel:71};
var votos;try{votos=JSON.parse(localStorage.getItem('aagora-perfil-votos')||'null')||Object.assign({},base);}catch(_){votos=Object.assign({},base);}
var meus;try{meus=new Set(JSON.parse(localStorage.getItem('aagora-meus-votos')||'[]'));}catch(_){meus=new Set();}
function renderPerfil(){
 var max=Math.max.apply(null,Object.values(votos).concat([1]));
 Object.keys(votos).forEach(function(k){
  var n=document.getElementById('votos-'+k),b=document.getElementById('barra-'+k);
  if(n)n.textContent=votos[k];if(b)b.style.width=Math.round(votos[k]/max*100)+'%';});
 var total=Object.values(votos).reduce(function(a,b){return a+b;},0);
 var nivel=document.getElementById('perfil-nivel');
 if(nivel)nivel.textContent='· '+(total>=400?'em alta na praça ↑':total>=390?'subindo ↑':'começando')+' ('+total+' votos)';
 document.querySelectorAll('[data-voto]').forEach(function(btn){
  btn.classList.toggle('votado',meus.has(btn.dataset.voto));
  btn.textContent=meus.has(btn.dataset.voto)?'Votado ✓':'Votar';});}
document.querySelectorAll('[data-voto]').forEach(function(btn){btn.onclick=function(){
 var k=btn.dataset.voto;
 if(meus.has(k)){meus.delete(k);votos[k]=Math.max(0,votos[k]-1);}else{meus.add(k);votos[k]++;}
 localStorage.setItem('aagora-perfil-votos',JSON.stringify(votos));
 localStorage.setItem('aagora-meus-votos',JSON.stringify([...meus]));
 renderPerfil();};});
renderPerfil();
// Balãozinho de mensagem no canto inferior direito
var balao=document.getElementById('balao-mensagem'),mini=document.getElementById('mini-direct');
if(balao&&mini){
 function renderMini(){var box=document.getElementById('mini-direct-msgs');box.innerHTML='';
  var lista=[];try{lista=JSON.parse(localStorage.getItem('aagora-direct-Conta 0001')||'[]');}catch(_){}
  if(!lista.length)lista=[{de:'Conta 0001',texto:'Bem-vindo à praça. Aqui a conversa nasce das pessoas.'}];
  lista.slice(-8).forEach(function(m){var d=document.createElement('div');
   d.className='msg'+(m.de==='Você'?' minha':'');d.textContent=m.de+': '+m.texto;box.appendChild(d);});
  box.scrollTop=box.scrollHeight;}
 balao.onclick=function(){mini.hidden=!mini.hidden;
  balao.setAttribute('aria-expanded',String(!mini.hidden));
  if(!mini.hidden){renderMini();document.getElementById('mini-direct-texto').focus();}};
 document.getElementById('mini-direct-fechar').onclick=function(){mini.hidden=true;balao.setAttribute('aria-expanded','false');};
 document.getElementById('mini-direct-form').onsubmit=function(e){e.preventDefault();
  var inp=document.getElementById('mini-direct-texto'),v=inp.value.trim();if(!v)return;
  var lista=[];try{lista=JSON.parse(localStorage.getItem('aagora-direct-Conta 0001')||'[]');}catch(_){}
  lista.push({de:'Você',texto:v});
  localStorage.setItem('aagora-direct-Conta 0001',JSON.stringify(lista.slice(-50)));
  inp.value='';renderMini();};}
})();

(function(){
// 200 caracteres, uma mídia por publicação, reações = balões de mídia filtráveis
var tipos={video:{icone:'▶',nome:'Vídeo',accept:'video/*'},imagem:{icone:'🖼',nome:'Imagem',accept:'image/*'},
 audio:{icone:'♪',nome:'Áudio',accept:'audio/*'},gif:{icone:'GIF',nome:'GIF',accept:'image/gif'},
 figurinha:{icone:'★',nome:'Figurinha',accept:'image/*'}};
var midiaEscolhida=null; // {tipo, nome} — uma só por vez
var arquivo=document.getElementById('midia-arquivo'),rotulo=document.getElementById('midia-escolhida'),
    remover=document.getElementById('midia-remover');
function mostrarMidia(){
 document.querySelectorAll('.midia-tipo').forEach(function(b){
  b.classList.toggle('ativo',!!midiaEscolhida&&b.dataset.midia===midiaEscolhida.tipo);});
 if(rotulo)rotulo.textContent=midiaEscolhida?tipos[midiaEscolhida.tipo].icone+' '+midiaEscolhida.nome+' (uma mídia)':'';
 if(remover)remover.hidden=!midiaEscolhida;}
document.querySelectorAll('.midia-tipo').forEach(function(b){b.onclick=function(){
 var tipo=b.dataset.midia;
 midiaEscolhida={tipo:tipo,nome:tipos[tipo].nome+' da praça'}; // simulação local, sem upload fingido
 if(arquivo){arquivo.accept=tipos[tipo].accept;}
 mostrarMidia();};});
if(arquivo)arquivo.onchange=function(){
 if(arquivo.files&&arquivo.files[0]&&midiaEscolhida){midiaEscolhida.nome=arquivo.files[0].name;mostrarMidia();}};
if(remover)remover.onclick=function(){midiaEscolhida=null;if(arquivo)arquivo.value='';mostrarMidia();};
// Ao publicar, anexa no máximo uma mídia (balão) ao post novo
var composer=document.getElementById('composer');
if(composer)composer.addEventListener('submit',function(){
 if(!midiaEscolhida)return;var m=midiaEscolhida;
 setTimeout(function(){var post=document.querySelector('#posts .post');
  if(post&&!post.querySelector('.midia-balao')){
   var b=document.createElement('button');b.type='button';b.className='midia-balao';
   b.textContent=tipos[m.tipo].icone+' '+m.nome+' · abrir é consagrar';
   b.onclick=function(){abrirMidia(post,m.tipo,'Você',m.nome);};
   post.querySelector('p').after(b);}
  midiaEscolhida=null;mostrarMidia();},0);});
// Simulação de reações em mídia (reels/status/WhatsApp): balões por pessoa e tipo
var pessoas=['Marina','Rafael','Luiza','Conta 0001','Diego','Ana'];
function reacoesSimuladas(post){
 var autor=post.dataset.autor||'praca',seed=0;
 for(var i=0;i<autor.length;i++)seed+=autor.charCodeAt(i);
 var ordem=['video','imagem','audio','gif','figurinha','video','imagem','audio'];
 return ordem.map(function(tipo,i){return {tipo:tipo,pessoa:pessoas[(seed+i)%pessoas.length],
  rotulo:{video:'vídeo · 0:'+(12+i*3),imagem:'imagem',audio:'áudio · 0:'+(8+i*2),gif:'GIF',figurinha:'figurinha'}[tipo]};});}
function fecharViewers(){document.querySelectorAll('.midia-viewer').forEach(function(v){v.remove();});}
function abrirMidia(post,tipo,pessoa,rotuloTexto){
 fecharViewers(); // uma mídia aberta por vez
 var v=document.createElement('div');v.className='midia-viewer';
 v.innerHTML='<div class="palco'+(tipo==='audio'?' audio':'')+'"></div><p></p>';
 v.querySelector('.palco').textContent=tipos[tipo].icone;
 v.querySelector('p').textContent=pessoa+' reagiu em '+tipos[tipo].nome.toLowerCase()+' ('+rotuloTexto+'). Simulação local da reação; abrir consagrou.';
 post.appendChild(v);v.scrollIntoView({block:'nearest',behavior:'smooth'});}
window.__aagoraAbrirMidia=abrirMidia;
function montarReacoes(post){
 if(post.dataset.reacoesProntas)return;post.dataset.reacoesProntas='1';
 var rea=post.querySelector('.reagir');if(!rea)return;
 var dados=reacoesSimuladas(post);
 rea.onclick=function(){
  if(post.querySelector('.reacoes-area')){post.querySelector('.reacoes-area').remove();fecharViewers();return;}
  var area=document.createElement('div');area.className='reacoes-area';
  var filtros=document.createElement('div');filtros.className='reacoes-filtros';
  [['todos','Todas'],['video','▶ Vídeo'],['imagem','🖼 Imagem'],['audio','♪ Áudio'],['gif','GIF'],['figurinha','★ Figurinha']]
  .forEach(function(f){var b=document.createElement('button');b.type='button';
   b.className='chip'+(f[0]==='todos'?' ativo':'');b.textContent=f[1];b.dataset.filtroReacao=f[0];
   b.onclick=function(){filtros.querySelectorAll('.chip').forEach(function(x){x.classList.remove('ativo');});
    b.classList.add('ativo');
    area.querySelectorAll('.reacao-balao').forEach(function(bal){
     bal.style.display=(f[0]==='todos'||bal.dataset.tipo===f[0])?'grid':'none';});};
   filtros.appendChild(b);});
  var baloes=document.createElement('div');baloes.className='reacoes-baloes';
  dados.forEach(function(r){var b=document.createElement('button');b.type='button';
   b.className='reacao-balao';b.dataset.tipo=r.tipo;
   b.title=r.pessoa+' · '+r.rotulo+' — abrir é consagrar';
   b.innerHTML=tipos[r.tipo].icone+'<small>'+r.pessoa+'</small>';
   b.onclick=function(){b.classList.add('consagrada');abrirMidia(post,r.tipo,r.pessoa,r.rotulo);};
   baloes.appendChild(b);});
  var nota=document.createElement('p');nota.className='motivo';
  nota.textContent='Reações em mídia da praça (simulação local): escolha ver só vídeo, imagem, áudio, GIF ou figurinha. Uma mídia aberta por vez.';
  area.appendChild(filtros);area.appendChild(baloes);area.appendChild(nota);
  rea.closest('footer').after(area);};}
document.querySelectorAll('#posts .post').forEach(montarReacoes);
var postsEl=document.getElementById('posts');
if(postsEl)new MutationObserver(function(){postsEl.querySelectorAll('.post').forEach(montarReacoes);})
 .observe(postsEl,{childList:true});
mostrarMidia();
})();
