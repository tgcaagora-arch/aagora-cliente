document.querySelectorAll('img[data-img]').forEach(i=>{i.src=(window.AAGORA_IMG||{})[i.dataset.img]||''});
(function(){
var c=document.getElementById('globo');if(!c)return;
var info=document.getElementById('globo-info');
var wrap=c.parentElement;wrap.style.position='relative';
var ov=document.createElement('canvas');ov.width=c.width;ov.height=c.height;
ov.setAttribute('aria-hidden','true');
ov.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
wrap.appendChild(ov);
var ox=ov.getContext('2d');
/* Geografia canônica do Àagora (Space Universo consignado): textura mundo.webp,
   continentes distribuídos separados por oceanos — outro mundo, não a Terra,
   nada de pangeia. Capital dourada no continente central, terras vulcânicas a
   oeste, selva do sul, terras douradas do norte, cidades vermelhas do leste. */
var CAPITAL={name:'Brasília · capital dourada',lat:20,lon:2,txt:'Capital dourada no continente central. O Planalto é o centro do poder do planeta.'};
var nations=[
{name:'BR-1964',lat:26,lon:-140,color:'#8a9a5b',txt:'Retalho da Ordem Fardada · 1964–1985. Terras vulcânicas do continente do oeste, do outro lado do oceano.'},
{name:'Oposição',lat:-24,lon:62,color:'#e05a4e',txt:'Retalho da Rua Atemporal · 1917 · 1968 · 2013 · sempre. Continente de selva do sul, separado da capital pelo mar.'},
{name:'Frente Nacional',lat:42,lon:56,color:'#e8c15a',txt:'Retalho do Estado Novo · 1930–1945. Terras douradas do norte do continente central.'},
{name:'Frente Popular',lat:12,lon:110,color:'#3fae8a',txt:'Retalho da Base que Subiu · 1945 · 2002–2016. Cidades vermelhas do leste, além do mar interior.'}];
var locked=[['Comunista',44,-62],['Conservadora',58,-38],['Liberal',38,140],['Tecnocrata',24,98],['Trabalhista',-32,-78],['Social-Democrata',-42,-58],['Redemocratização',-40,54],['Herdeiro',40,-154]];
/* 53 cards mestres: únicos marcadores-guia, ancorados nas nações e na capital */
var masters=[],anchors=nations.concat([CAPITAL]).concat(locked.map(function(l){return{lat:l[1],lon:l[2]};}));
for(var i=0;i<53;i++){var a=anchors[i%anchors.length],slot=Math.floor(i/anchors.length),
ang=((slot*137.5+i*23)%360)*Math.PI/180,rad=7+slot*2.6;
masters.push({lat:a.lat+Math.sin(ang)*rad*.7,lon:a.lon+Math.cos(ang)*rad});}
var centerLon=-26,centerLat=14,zoom=.92,drag=null,pinch=0,texReady=false;
var D=Math.PI/180;
function proj(lon,lat,R,cx,cy){
 var lo=(lon-centerLon)*D,la=lat*D,la0=centerLat*D;
 var X=Math.cos(la)*Math.sin(lo);
 var Y=Math.sin(la)*Math.cos(la0)-Math.cos(la)*Math.cos(lo)*Math.sin(la0);
 var Z=Math.sin(la)*Math.sin(la0)+Math.cos(la)*Math.cos(lo)*Math.cos(la0);
 return{x:cx+X*R,y:cy-Y*R,z:Z};}
/* WebGL: projeta a textura equiretangular do mundo Àagora na esfera */
var gl=c.getContext('webgl',{alpha:true,antialias:true}),prog=null,uLoc={};
if(gl){
 var vs='attribute vec2 p;varying vec2 vP;void main(){vP=p;gl_Position=vec4(p,0.,1.);}';
 var fs=['precision highp float;uniform sampler2D uTex;uniform vec2 uCenter;uniform float uZoom;varying vec2 vP;',
 'void main(){float R=.88*uZoom;vec2 q=vec2(vP.x,vP.y)/R;float rho=length(q);',
 'if(rho>1.12){gl_FragColor=vec4(0.);return;}',
 'float rim=smoothstep(1.12,1.,rho)*step(1.,rho);',
 'vec2 qd=rho>1.?q/rho:q;float rd=min(rho,1.);float cc=asin(rd);float la0=uCenter.y*0.0174533;',
 'float lat=asin(clamp(cos(cc)*sin(la0)+qd.y*sin(cc)*cos(la0)/max(rd,.001),-1.,1.))/0.0174533;',
 'float lon=uCenter.x+atan(qd.x*sin(cc),rd*cos(la0)*cos(cc)-qd.y*sin(la0)*sin(cc))/0.0174533;',
 'vec2 uv=vec2(fract((lon+180.)/360.),clamp((90.-lat)/180.,.002,.998));',
 'vec3 map=texture2D(uTex,uv).rgb;',
 'vec3 n=vec3(qd.x,qd.y,sqrt(max(0.,1.-rd*rd)));vec3 L=normalize(vec3(-.55,.38,.74));',
 'float shade=mix(.42,1.12,pow(clamp(dot(n,L),0.,1.),.72));',
 'float fres=pow(1.-n.z,2.6);',
 'vec3 col=map*shade+vec3(.32,.52,.95)*fres*.5+vec3(.9,.72,.32)*fres*.14;',
 'float disc=smoothstep(1.004,.996,rho);',
 'vec3 atm=vec3(.32,.55,1.)*rim*.8+vec3(.95,.78,.38)*rim*.18;',
 'gl_FragColor=vec4(mix(atm,col,disc),max(disc,rim*.85));}'].join('');
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));
 gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);gl.useProgram(prog);
 var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 var ap=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(ap);
 gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 uLoc.center=gl.getUniformLocation(prog,'uCenter');uLoc.zoom=gl.getUniformLocation(prog,'uZoom');
 var img=new Image();img.onload=function(){
  var tc=document.createElement('canvas');tc.width=2048;tc.height=1024;
  tc.getContext('2d').drawImage(img,0,0,2048,1024);img=tc;
  var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  texReady=true;draw();};
 img.src=window.AAGORA_MUNDO||'';
}
function draw(){
 var W=c.width,H=c.height,cx=W/2,cy=H/2,R=Math.min(W,H)*.44*zoom;
 if(gl&&prog){gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(texReady){gl.uniform2f(uLoc.center,centerLon,centerLat);gl.uniform1f(uLoc.zoom,zoom);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}}
 ox.clearRect(0,0,W,H);
 if(!(gl&&prog&&texReady)&&window.AAGORA_MUNDO){var fi=new Image();fi.src=window.AAGORA_MUNDO;
  ox.save();ox.beginPath();ox.arc(cx,cy,R,0,7);ox.clip();
  ox.fillStyle='#123a6e';ox.fillRect(cx-R,cy-R,R*2,R*2);
  if(fi.complete&&fi.naturalWidth)ox.drawImage(fi,cx-R,cy-R,R*2,R*2);
  ox.restore();}

 ox.save();ox.beginPath();ox.arc(cx,cy,R,0,7);ox.clip();
 /* névoa sobre as 8 regiões não liberadas */
 locked.forEach(function(l){var p=proj(l[2],l[1],R,cx,cy);if(p.z>0){
  var g=ox.createRadialGradient(p.x,p.y,0,p.x,p.y,R*.30);
  g.addColorStop(0,'rgba(10,18,38,.82)');g.addColorStop(1,'rgba(10,18,38,0)');
  ox.fillStyle=g;ox.beginPath();ox.arc(p.x,p.y,R*.30,0,7);ox.fill();
  ox.font='12px Georgia';ox.fillStyle='rgba(219,226,242,.75)';ox.textAlign='center';
  ox.fillText('névoa',p.x,p.y);}});
 /* costuras dos retalhos atemporais */
 nations.forEach(function(n){var p=proj(n.lon,n.lat,R,cx,cy);n._p=p;if(p.z>0){
  ox.beginPath();ox.setLineDash([6,5]);ox.arc(p.x,p.y,R*.20,0,7);
  ox.strokeStyle=n.color;ox.globalAlpha=.75;ox.lineWidth=1.6;ox.stroke();
  ox.globalAlpha=1;ox.setLineDash([]);}});
 /* guia: só os 53 mestres marcados */
 masters.forEach(function(m){var p=proj(m.lon,m.lat,R,cx,cy);if(p.z>.12){
  ox.beginPath();ox.arc(p.x,p.y,2.4,0,7);ox.fillStyle='rgba(255,243,207,.9)';ox.fill();}});
 function marker(o,label,color,big){var p=proj(o.lon,o.lat,R,cx,cy);o._p=p;if(p.z<=.05)return;
  ox.beginPath();ox.arc(p.x,p.y,big?13:10,0,7);ox.fillStyle='rgba(201,162,39,.30)';ox.fill();
  ox.beginPath();ox.arc(p.x,p.y,big?6:5,0,7);ox.fillStyle=color;ox.fill();
  ox.strokeStyle='#fff3cf';ox.lineWidth=1.4;ox.stroke();
  ox.font='bold 15px Georgia';ox.textAlign='center';
  ox.shadowColor='rgba(0,0,0,.85)';ox.shadowBlur=5;ox.fillStyle='#fff';
  ox.fillText(label,p.x,p.y-17);ox.shadowBlur=0;}
 nations.forEach(function(n){marker(n,n.name,n.color,false);});
 marker(CAPITAL,'Capital dourada','#ffd75e',true);
 ox.restore();
 ox.beginPath();ox.arc(cx,cy,R,0,7);ox.strokeStyle='rgba(201,162,39,.8)';ox.lineWidth=2;ox.stroke();
}
function pos(e){var r=c.getBoundingClientRect();
 return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};}
function inv(px,py){var R=Math.min(c.width,c.height)*.44*zoom,
 qx=(px-c.width/2)/R,qy=(c.height/2-py)/R,rho=Math.hypot(qx,qy);
 if(rho>1)return null;
 var cc=Math.asin(rho),la0=centerLat*D;
 var lat=Math.asin(Math.max(-1,Math.min(1,Math.cos(cc)*Math.sin(la0)+
  (rho?qy*Math.sin(cc)*Math.cos(la0)/rho:0))))/D;
 var lon=centerLon+Math.atan2(qx*Math.sin(cc),
  rho*Math.cos(la0)*Math.cos(cc)-qy*Math.sin(la0)*Math.sin(cc))/D;
 return{lon:lon,lat:lat};}
c.addEventListener('pointerdown',function(e){var p=pos(e);
 drag={p:p,lon:centerLon,lat:centerLat,moved:false,grab:inv(p.x,p.y)};
 c.setPointerCapture(e.pointerId);});
c.addEventListener('pointermove',function(e){if(!drag)return;var p=pos(e),
 dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 var R=Math.min(c.width,c.height)*.44*zoom,deg=57.2958/R;
 if(drag.grab){/* ponto agarrado fica preso ao cursor: marcadores fixos no globo */
  for(var i=0;i<5;i++){var q=proj(drag.grab.lon,drag.grab.lat,R,c.width/2,c.height/2);
   var ex=p.x-q.x,ey=p.y-q.y;
   if(Math.abs(ex)+Math.abs(ey)<.5)break;
   centerLon-=ex*deg/Math.max(.35,Math.cos(centerLat*D));
   centerLat=Math.max(-72,Math.min(72,centerLat+ey*deg));}
 }else{
  centerLon=drag.lon-dx*deg/Math.max(.35,Math.cos(drag.lat*D));
  centerLat=Math.max(-72,Math.min(72,drag.lat+dy*deg));}
 draw();});
c.addEventListener('pointerup',function(e){
 if(drag&&!drag.moved){var p=pos(e),all=nations.concat([CAPITAL]);
  for(var i=0;i<all.length;i++){var n=all[i];
   if(n._p&&n._p.z>.05&&Math.hypot(p.x-n._p.x,p.y-n._p.y)<30){
    if(info){info.hidden=false;info.innerHTML='<strong>'+n.name+'</strong><span>'+n.txt+'</span>';}break;}}}
 drag=null;});
c.addEventListener('wheel',function(e){e.preventDefault();
 zoom=Math.max(.7,Math.min(1.6,zoom*(e.deltaY<0?1.09:.92)));draw();},{passive:false});
c.addEventListener('touchmove',function(e){if(e.touches.length===2){e.preventDefault();
 var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,
  e.touches[0].clientY-e.touches[1].clientY);
 if(pinch)zoom=Math.max(.7,Math.min(1.6,zoom*d/pinch));pinch=d;draw();}},{passive:false});
c.addEventListener('touchend',function(){pinch=0;});
/* Sem giro livre: globo e marcadores fixos nas coordenadas; só move arrastando. */
draw();
var bm=document.getElementById('globo-menos'),bp=document.getElementById('globo-mais'),br=document.getElementById('globo-reset');
if(bm)bm.onclick=function(){zoom=Math.max(.7,zoom*.88);draw();};
if(bp)bp.onclick=function(){zoom=Math.min(1.6,zoom*1.14);draw();};
if(br)br.onclick=function(){zoom=.92;centerLon=-26;centerLat=14;draw();};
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
 document.querySelectorAll('[data-filtro]').forEach(function(x){x.classList.remove('ativo');x.setAttribute('aria-pressed','false')});b.classList.add('ativo');b.setAttribute('aria-pressed','true');filtrar();};});
document.getElementById('busca-feed').addEventListener('input',filtrar);
var travado=false,btn=document.getElementById('travar-feed');
btn.onclick=function(){travado=!travado;btn.textContent=travado?'🔒':'🔓';btn.title=travado?'Feed travado':'Travar feed';btn.classList.toggle('ativo',travado);};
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
 document.querySelectorAll('[data-modo]').forEach(function(x){x.classList.remove('ativo');x.setAttribute('aria-pressed','false')});
 b.classList.add('ativo');b.setAttribute('aria-pressed','true');ordenar(b.dataset.modo);};});
var explica=document.getElementById('algo-explica');
document.getElementById('como-algoritmo').onclick=function(){explica.hidden=!explica.hidden;};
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
if(!gate&&!shell)return;
var CONTAS_PADRAO=[
 {id:'0001',nome:'Administrador Master',arroba:'master0001',email:'master@aagoraplay.com.br',papel:'master',permissoes:['tudo','administrar','moderar','publicar-servidor','gerenciar-contas']},
 {id:'0002',nome:'Administrador',arroba:'admin',email:'admin@aagoraplay.com.br',papel:'administrador',permissoes:['moderar','publicar-servidor','gerenciar-conteudo']},
 {id:'0003',nome:'Usuário Comum',arroba:'comum',email:'comum@aagoraplay.com.br',papel:'usuario',permissoes:['postar','comentar','reagir','seguir']}];
try{if(!localStorage.getItem('aagora-contas-padrao'))localStorage.setItem('aagora-contas-padrao',JSON.stringify(CONTAS_PADRAO));}catch(_){}
function conta(){try{return JSON.parse(localStorage.getItem('aagora-conta')||'null');}catch(_){return null;}}
function mostrar(){var c=conta();if(!gate){document.body.classList.remove('sem-conta');document.documentElement.style.overflow='';}else{gate.hidden=!!c;document.body.classList.toggle('sem-conta',!c);document.documentElement.style.overflow=c?'':'hidden';if(!c)window.scrollTo(0,0);}
 if(c){var t=document.getElementById('conta-titulo');
  if(t)t.textContent='Olá, '+c.nome+' (@'+c.arroba+')'+(c.papel?' · '+c.papel:'')+(c.privado?' · perfil privado':' · perfil público');
  var priv=document.getElementById('conta-privado');if(priv)priv.checked=!!c.privado;var pn=document.getElementById('perfil-nome');if(pn)pn.textContent=c.nome;var pa=document.getElementById('perfil-arroba');if(pa)pa.textContent='@'+c.arroba+(c.privado?' · perfil privado':' · perfil público');
  var sil='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6z"/></svg>';
  ['perfil-avatar','composer-avatar'].forEach(function(id){var av=document.getElementById(id);if(!av)return;
   if(c.convidado){av.classList.add('padrao');av.innerHTML=sil;}
   else{av.classList.remove('padrao');av.textContent=(c.nome||'À').trim().charAt(0).toUpperCase();}});}}
document.querySelectorAll('[data-login-social]').forEach(function(b){b.onclick=function(){
 document.getElementById('gate-aviso').textContent='Continuar com '+b.dataset.loginSocial+' está preparado e entra com o servidor de contas. Por enquanto, continue com e-mail ou nome de usuário — sem login social fingido.';
 document.getElementById('gate-identidade').focus();};});
var gateForm=document.getElementById('gate-form');
if(gateForm)gateForm.onsubmit=function(e){e.preventDefault();
 var id=document.getElementById('gate-identidade').value.trim();if(!id)return;
 var padrao=CONTAS_PADRAO.find(function(x){return x.arroba===id.toLowerCase().replace(/^@/,'')||x.email===id.toLowerCase()||x.id===id;});
 if(padrao){localStorage.setItem('aagora-conta',JSON.stringify(Object.assign({privado:false},padrao)));}
 else{var base=id.includes('@')?id.split('@')[0]:id.replace(/^@/,'');
 var a=base.toLowerCase().replace(/[^a-z0-9._-]/g,'').slice(0,24)||'aagora';
 localStorage.setItem('aagora-conta',JSON.stringify({nome:base,arroba:a,privado:false,papel:'usuario',permissoes:['postar','comentar','reagir','seguir']}));}
 location.reload();};
var entrar=document.getElementById('gate-entrar');
if(entrar)entrar.onclick=function(){document.getElementById('gate-inicio').hidden=true;document.getElementById('gate-opcoes').hidden=false;document.getElementById('gate-aviso').textContent='Escolha como entrar. Login social entra com o servidor de contas, sem login fingido.';};
var conv=document.getElementById('gate-convidado');
if(conv)conv.onclick=function(){
 localStorage.setItem('aagora-conta',JSON.stringify({nome:'Convidado',arroba:'convidado',privado:false,convidado:true,papel:'convidado-demo',permissoes:['ver-feed']}));
 try{sessionStorage.setItem('aagora-convidado-pendente','1');}catch(_){}
 location.reload();};
var sair=document.getElementById('sair-conta');
if(sair)sair.onclick=function(){localStorage.removeItem('aagora-conta');location.reload();};
var form=document.getElementById('conta-form');
if(form)form.addEventListener('submit',function(){
 var c=conta()||{};c.privado=document.getElementById('conta-privado').checked;
 localStorage.setItem('aagora-conta',JSON.stringify(c));setTimeout(mostrar,0);});
mostrar();
// Slides atras do login: capas dos 4 decks + globo do universo + tapete, passando sozinhos
if(gate&&!conta()){
 var slides=gate.querySelectorAll('.gate-slide'),atual=0;
 if(slides.length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  setInterval(function(){slides[atual].classList.remove('ativo');atual=(atual+1)%slides.length;slides[atual].classList.add('ativo');},4200);}
 var mundo=document.getElementById('gate-mundo');
 if(mundo){var sc=document.createElement('script');sc.src='/assets/mundo.js';
  sc.onload=function(){if(window.AAGORA_MUNDO)mundo.src=window.AAGORA_MUNDO;};
  document.head.appendChild(sc);}}
})();

(function(){
// Status Orkut: no próprio perfil só vê como a praça te vê; votar, só no perfil da pessoa
var STATUS=[['amei','❤ Amei'],['legal','★ Legal'],['simpatico','☺ Simpático'],['confiavel','✓ Confiável']];
var base={amei:128,legal:96,simpatico:84,confiavel:71};
function ler(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(_){return d;}}
function contaAtual(){return ler('aagora-conta',null);}
function votosDe(nome){
 var todos=ler('aagora-perfil-votos-pessoas',{});
 if(!todos[nome]){var seed=0;for(var i=0;i<nome.length;i++)seed+=nome.charCodeAt(i);
  todos[nome]={};STATUS.forEach(function(st,i){todos[nome][st[0]]=Math.max(3,base[st[0]]-((seed*(i+3))%70));});}
 return todos;}
function meusDe(nome){return new Set(ler('aagora-meus-votos-pessoas',{})[nome]||[]);}
function linhasHTML(nome,proprio){
 var votos=votosDe(nome)[nome],meus=meusDe(nome);
 var max=Math.max.apply(null,Object.values(votos).concat([1]));
 return STATUS.map(function(st){var k=st[0];
  return '<div class="orkut-linha"><span>'+st[1]+'</span><div class="orkut-barra"><i style="width:'+Math.round(votos[k]/max*100)+'%"></i></div><b>'+votos[k]+'</b>'+
  (proprio?'':'<button type="button" class="orkut-votar'+(meus.has(k)?' votado':'')+'" data-votar-pessoa="'+k+'">'+(meus.has(k)?'Votado ✓':'Votar')+'</button>')+'</div>';}).join('');}
function nivel(nome){var v=votosDe(nome)[nome],t=Object.values(v).reduce(function(a,b){return a+b;},0);
 return '· '+(t>=400?'em alta na praça ↑':t>=390?'subindo ↑':'começando')+' ('+t+' votos)';}
// próprio perfil: só leitura
var c=contaAtual(),meuNome=c?c.nome:'Conta 0001';
var caixaPropria=document.querySelector('.profile-card .orkut');
if(caixaPropria){caixaPropria.innerHTML='<p class="orkut-titulo">Como a praça te vê <span class="perfil-nivel">'+nivel(meuNome)+'</span></p>'+linhasHTML(meuNome,true);}
// perfil da pessoa (modal): aqui vota; no próprio, não
var modal=document.createElement('div');modal.className='perfil-modal';modal.hidden=true;
modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
document.body.appendChild(modal);
var sil='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.6-4 4.6-6 8-6s6.4 2 8 6z"/></svg>';
function abrirPerfil(nome,arroba,inicial){
 var proprio=(nome===meuNome||nome==='Você');
 modal.innerHTML='<div class="perfil-caixa"><button type="button" class="perfil-fechar" aria-label="Fechar">×</button>'+
 '<div class="avatar'+(inicial?'':' padrao')+'">'+(inicial||sil)+'</div><strong></strong><span class="arroba"></span>'+
 '<div class="orkut"><p class="orkut-titulo">Como a praça vê <span class="perfil-nivel">'+nivel(nome)+'</span></p><div class="orkut-linhas">'+linhasHTML(nome,proprio)+'</div></div></div>';
 modal.querySelector('strong').textContent=nome;
 modal.querySelector('.arroba').textContent=arroba||'';
 modal.hidden=false;
 modal.querySelector('.perfil-fechar').onclick=function(){modal.hidden=true;};
 modal.onclick=function(e){if(e.target===modal)modal.hidden=true;};
 modal.querySelectorAll('[data-votar-pessoa]').forEach(function(btn){btn.onclick=function(){
  var k=btn.dataset.votarPessoa,todos=votosDe(nome),meus=meusDe(nome);
  if(meus.has(k)){meus.delete(k);todos[nome][k]=Math.max(0,todos[nome][k]-1);}
  else{meus.add(k);todos[nome][k]++;}
  localStorage.setItem('aagora-perfil-votos-pessoas',JSON.stringify(todos));
  var mm=ler('aagora-meus-votos-pessoas',{});mm[nome]=[...meus];
  localStorage.setItem('aagora-meus-votos-pessoas',JSON.stringify(mm));
  abrirPerfil(nome,arroba,inicial);};});}
document.addEventListener('keydown',function(e){if(e.key==='Escape')modal.hidden=true;});
function ligar(el,nome,arroba,inicial){if(!el)return;el.title='Ver perfil de '+nome;
 el.addEventListener('click',function(){abrirPerfil(nome,arroba,inicial);});}
document.querySelectorAll('#posts .post').forEach(function(post){
 var nome=(post.querySelector('header strong')||{}).textContent;if(!nome)return;
 var arroba=(post.querySelector('header span')||{}).textContent||'';
 var av=post.querySelector('header .avatar');
 var inicial=av&&av.textContent.trim().length<=4?av.textContent.trim():'';
 ligar(post.querySelector('header strong'),nome,arroba,inicial);
 ligar(av,nome,arroba,inicial);});
document.querySelectorAll('.pessoa').forEach(function(p){
 var nome=(p.querySelector('strong')||{}).textContent;if(!nome)return;
 var arroba=(p.querySelector('span')||{}).textContent||'';
 var av=p.querySelector('.avatar');
 ligar(p.querySelector('strong'),nome,arroba,av?av.textContent.trim():'');
 ligar(av,nome,arroba,av?av.textContent.trim():'');});
ligar(document.getElementById('perfil-avatar'),meuNome,c?'@'+c.arroba:'',c&&!c.convidado?meuNome.charAt(0).toUpperCase():'');
ligar(document.getElementById('perfil-nome'),meuNome,c?'@'+c.arroba:'',c&&!c.convidado?meuNome.charAt(0).toUpperCase():'');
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


(function(){
// Busca e premissas recolhidas em ícone na linha do Feed; clicou, expande.
function alternar(botaoId,painelId,aoAbrir){
 var b=document.getElementById(botaoId),p=document.getElementById(painelId);
 if(!b||!p)return;
 b.onclick=function(){p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));
  if(!p.hidden&&aoAbrir)aoAbrir();};}
alternar('abrir-busca','busca-expandida',function(){var i=document.getElementById('busca-feed');if(i)i.focus();});
alternar('abrir-premissas','premissas');
var salvar=document.getElementById('salvar-premissas');
if(salvar)salvar.onclick=function(){
 var vals={};document.querySelectorAll('[data-premissa]').forEach(function(x){vals[x.dataset.premissa]=x.checked;});
 try{localStorage.setItem('aagora-premissas',JSON.stringify(vals));}catch(_){}
 var ok=document.getElementById('premissas-ok');if(ok)ok.textContent='Premissas salvas neste navegador.';};
try{var salvas=JSON.parse(localStorage.getItem('aagora-premissas')||'null');
 if(salvas)document.querySelectorAll('[data-premissa]').forEach(function(x){
  if(x.dataset.premissa in salvas)x.checked=!!salvas[x.dataset.premissa];});}catch(_){}
})();
