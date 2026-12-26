window.AAGORA_ICONE=function(p){return '<svg class="icone-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+p+'</svg>';};
document.querySelectorAll('img[data-img]').forEach(i=>{const u=(window.AAGORA_IMG||{})[i.dataset.img];if(u)i.src=u;});
(function(){
var c=document.getElementById('globo');if(!c)return;
var info=document.getElementById('globo-info');
var wrap=c.parentElement;wrap.style.position='relative';
var ov=document.createElement('canvas');ov.width=c.width;ov.height=c.height;
ov.setAttribute('aria-hidden','true');
ov.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
wrap.appendChild(ov);
var ox=ov.getContext('2d');
/* Tarja lateral oculta do Universo (mesmo comportamento do feed):
   encolhida na borda esquerda, mouse/foco/toque abre; dentro, cards das
   13 regiões, dos 53 locais mestres e das 20 maravilhas para clicar e ir
   ao lugar sem precisar dar zoom — o mapa é para visualizar. */
var tarja=document.createElement('aside');
tarja.className='universo-tarja';tarja.setAttribute('aria-label','Explorar o universo');
tarja.innerHTML='<button type="button" class="ut-balao" title="Regiões, locais mestres e maravilhas" aria-label="Abrir regiões, locais mestres e maravilhas">◎</button>'+
 '<div class="ut-painel"><div class="ut-topo"><strong>◎ <span id="ut-nivel">Planeta</span></strong>'+
 '<span id="ut-contagens"></span></div>'+
 '<div class="ut-abas" role="tablist">'+
 '<button type="button" data-ut-aba="regioes">◎ Regiões <b>13</b></button>'+
 '<button type="button" data-ut-aba="mestres">◆ Locais mestres <b>53</b></button>'+
 '<button type="button" data-ut-aba="maravilhas">★ Maravilhas <b>20</b></button></div>'+
 '<div class="ut-lista" data-ut-lista="regioes"></div>'+
 '<div class="ut-lista" data-ut-lista="mestres" hidden></div>'+
 '<div class="ut-lista" data-ut-lista="maravilhas" hidden></div></div>';
document.body.appendChild(tarja);
var utUltimaContagem='';
function utAba(nome){
 tarja.querySelectorAll('[data-ut-aba]').forEach(function(b){
  b.classList.toggle('ativa',b.dataset.utAba===nome);});
 tarja.querySelectorAll('[data-ut-lista]').forEach(function(l){
  l.hidden=l.dataset.utLista!==nome;});}
tarja.querySelectorAll('[data-ut-aba]').forEach(function(b){
 b.onclick=function(){utAba(b.dataset.utAba);};});
tarja.querySelector('.ut-balao').onclick=function(){
  tarja.classList.toggle('aberta');};
utAba('regioes');
/* Universo explorável: regiões do planeta Àagora (outro mundo, continentes
   distribuídos, retalhos atemporais). Coordenadas conferidas sobre a textura
   canônica: cada pin cai em terra, na geografia do seu retalho. */
var regions=[
{id:'capital',name:'Capital dourada',lat:20,lon:2,color:'#ffd75e',big:true,era:'Centro do poder',txt:'Capital dourada no continente central. O Planalto é o centro do poder do planeta — quem o ocupa, governa o retalho inteiro.'},
{id:'br1964',name:'BR-1964',lat:26,lon:-140,color:'#8a9a5b',era:'Retalho da Ordem Fardada · 1964–1985',txt:'Terras vulcânicas do continente do oeste, do outro lado do oceano. Aqui o tempo parou no golpe: quartéis, censura e ordem.'},
{id:'oposicao',name:'Oposição',lat:-24,lon:62,color:'#e05a4e',era:'Retalho da Rua Atemporal · 1917 · 1968 · 2013 · sempre',txt:'Continente de selva do sul, separado da capital pelo mar. A rua nunca dorme: todo ano é ano de levante.'},
{id:'frente-nacional',name:'Frente Nacional',lat:42,lon:56,color:'#e8c15a',era:'Retalho do Estado Novo · 1930–1945',txt:'Terras douradas do norte do continente central. Marchas, bandeiras e o Estado abraçando a nação.'},
{id:'frente-popular',name:'Frente Popular',lat:12,lon:110,color:'#3fae8a',era:'Retalho da Base que Subiu · 1945 · 2002–2016',txt:'Cidades vermelhas do leste, além do mar interior. A base chegou ao poder — e aprendeu o preço de ficar.'},
{id:'comunista',name:'Comunista',lat:44,lon:-62,color:'#b03a48',locked:true,era:'Névoa · retalho não liberado',txt:'Montanhas roxas do norte. Dizem que lá o inverno e a revolução chegam juntos. Região ainda em névoa.'},
{id:'conservadora',name:'Conservadora',lat:58,lon:-38,color:'#4a6fa5',locked:true,era:'Névoa · retalho não liberado',txt:'Terras altas e frias do extremo norte, onde nada muda depressa. Região ainda em névoa.'},
{id:'liberal',name:'Liberal',lat:28,lon:118,color:'#e8c832',locked:true,era:'Névoa · retalho não liberado',txt:'Costa de mercados do leste, portos abertos para todos os mares. Região ainda em névoa.'},
{id:'tecnocrata',name:'Tecnocrata',lat:24,lon:98,color:'#2bb3a3',locked:true,era:'Névoa · retalho não liberado',txt:'Planície de laboratórios entre o deserto e o mar interior. Região ainda em névoa.'},
{id:'trabalhista',name:'Trabalhista',lat:-32,lon:-78,color:'#d46a4e',locked:true,era:'Névoa · retalho não liberado',txt:'Selva do continente do sudoeste, rios largos e sindicatos de porto. Região ainda em névoa.'},
{id:'social-democrata',name:'Social-Democrata',lat:-42,lon:-58,color:'#e08a3c',locked:true,era:'Névoa · retalho não liberado',txt:'Terras temperadas do sul do continente verde. Região ainda em névoa.'},
{id:'redemocratizacao',name:'Redemocratização',lat:-40,lon:54,color:'#9a6fc0',locked:true,era:'Névoa · retalho não liberado',txt:'Savana dourada do sul do continente da selva, onde as urnas voltaram. Região ainda em névoa.'},
{id:'herdeiro',name:'Herdeiro',lat:44,lon:-148,color:'#c9a227',locked:true,era:'Névoa · retalho não liberado',txt:'Encostas vulcânicas do norte do continente do oeste, heranças antigas sob cinza. Região ainda em névoa.'}];
/* Locais de cada região: as seções do poder existem em todo retalho.
   Aparecem ao aproximar — explorar é descer do planeta ao local. */
var secoes=['Ruas','Congresso','Mídia','Tribunais','Planalto','Corte'];
var locais=[];
regions.forEach(function(r,ri){
 for(var k=0;k<3;k++){
  var ang=(ri*67+k*121)*Math.PI/180,dist=5.5+k*2.2;
  locais.push({id:r.id+'-local-'+k,region:r,name:secoes[(ri+k*2)%6]+' de '+r.name,
   secao:secoes[(ri+k*2)%6],lat:r.lat+Math.sin(ang)*dist*.72,lon:r.lon+Math.cos(ang)*dist});}});
/* 53 cards mestres reais: únicos marcadores-guia do mapa, nomeados,
   ancorados nas regiões. Clicar num mestre revela o acontecimento. */
var masterNames=['E-01 Crise Econômica','E-02 Greve ou Paralisação','E-03 Eleição Surpresa','E-04 Plebiscito','E-05 Mobilização Nacional','E-06 Panelaço Digital','E-07 Reforma Institucional','E-08 Decisão Judicial','E-09 Escassez de Recursos','E-10 Cadê o Dinheiro?','E-11 Acordo de Bastidores','E-12 Vazamento em Massa','S-01 Documento Vazado','S-02 Contradição Pública','S-03 Conflito de Interesses','S-04 Operação Investigativa','S-05 Depoimento Explosivo','S-06 Denúncia Anônima','S-07 Acusação Cruzada','S-08 Repercussão Nacional','S-09 Aliança Rompida','S-10 Interceptação','R-01 Virada de Base','R-02 Dissidência Interna','R-03 Frente Única','R-04 Mudança de Regra','R-05 Mandato Questionado','R-06 Eleição Antecipada','R-07 Anistia Política','R-08 Pauta Bomba','R-09 Contraofensiva Midiática','R-10 Reconfiguração Institucional','R-11 Reviravolta de Última Hora','R-12 Bad Trip Institucional','D-01 Reforma Administrativa','D-02 Acordo Partidário','D-03 Ampliação de Base','D-04 Campanha Nacional','D-05 Rede de Comunicação','D-06 Assessoria de Imprensa','D-07 Corpo Jurídico','D-08 Operação de Inteligência','D-09 Fundo de Campanha','D-10 Emergência Institucional','A-01 Levantamento','A-02 Mobilização Rápida','A-03 Reforço Institucional','A-04 Articulação','A-05 Fact-checking','A-06 Contra-ataque','A-07 Recurso Jurídico','A-08 Campanha Territorial','A-09 Auditoria'];
var loreM=(window.AAGORA_LORE&&window.AAGORA_LORE.masters)||[];
var masters=masterNames.map(function(n,i){
 var a=regions[i%regions.length],slot=Math.floor(i/regions.length),
 ang=((slot*137.5+i*23)%360)*Math.PI/180,rad=8+slot*3.4;
 var L=loreM[i]||[];
 return{id:'mestre-'+i,idx:i,name:n,region:a,cat:L[2]||'',efeito:L[3]||'',virgula:L[4]||'',sabor:L[5]||'',
  lat:a.lat+Math.sin(ang)*rad*.7,lon:a.lon+Math.cos(ang)*rad};});
/* Lore das 240 ilustrações dos decks: existem no universo, sem pin.
   Só os 53 mestres são marcadores-guia; o resto se descobre explorando. */
var loreD=(window.AAGORA_LORE&&window.AAGORA_LORE.decks)||{};
var deckPorRegiao={'br1964':'BR-1964','oposicao':'Oposição','frente-nacional':'Frente Nacional','frente-popular':'Frente Popular','comunista':'Comunista','conservadora':'Conservador','liberal':'Liberal','tecnocrata':'Tecnocrata','trabalhista':'Trabalhista','social-democrata':'Social-Democrata','redemocratizacao':'Redemocratização','herdeiro':'Herdeiro'};
var secoesLore=['Ruas','Ruas','Ruas','Tribunais','Tribunais','Tribunais','Mídia','Mídia','Mídia','Congresso','Congresso','Congresso','Planalto','Planalto','Planalto','Corte','Corte','Corte','Corte','Corte'];
function loreIlustracao(r,idx){
 var deck=deckPorRegiao[r.id];if(!deck||!loreD[deck])return null;
 var c=loreD[deck][idx];if(!c)return null;
 return{nome:c[0],tipo:c[1],virgula:c[2],secao:secoesLore[idx],
  txt:'Em '+r.name+' ('+r.era+'), na seção '+secoesLore[idx]+', “'+c[0]+'” é um acontecimento do retalho: '+
  'a mesma situação retorna em cada época com atores diferentes, e é assim que esta ilustração existe no planeta — '+
  'sem pin no mapa, descoberta por quem explora a região. '+(c[2]?'“'+c[2]+'”':'')};}

/* 20 maravilhas atemporais do Àagora: monumentos de todas as épocas
   coexistindo nos retalhos — Jardins da Babilônia ao lado do arranha-céu,
   porque neste planeta o tempo é território. Surgem ao aproximar e são
   desenhadas em pseudo-3D isométrico, ancoradas na coordenada. */
var wonders=[
{id:'maravilha-babilonia',name:'Jardins Suspensos da Babilônia',type:'terraco',region:'capital',lat:23.5,lon:8.5,txt:'Terraços verdes empilhados sobre arcos de tijolo, irrigados por parafusos de água do rio. Um retalho da Antiguidade florescendo a poucos quilômetros da Capital dourada — aqui, 600 a.C. é bairro.'},
{id:'maravilha-zigurate',name:'Zigurate do Planalto',type:'zigurate',region:'capital',lat:16.5,lon:-4.5,txt:'Degraus de pedra subindo ao céu do continente central. Do topo, os sacerdotes do poder leem o humor das ruas antes de qualquer pesquisa.'},
{id:'maravilha-relogio',name:'Torre do Relógio do Estado Novo',type:'torre',region:'frente-nacional',lat:45.5,lon:61,txt:'Relógio monumental das terras douradas: marca a hora oficial do retalho 1930–1945, que nunca atrasa porque nunca avança.'},
{id:'maravilha-marcha',name:'Arco das Marchas',type:'arco',region:'frente-nacional',lat:38.5,lon:50,txt:'Arco triunfal por onde desfilam as colunas do norte. Cada governo grava seu nome; a pedra já está ficando sem espaço.'},
{id:'maravilha-coliseu',name:'Coliseu das Ruas',type:'coliseu',region:'oposicao',lat:-20.5,lon:68,txt:'Arena de pedra na selva do sul onde a multidão decide no grito. Gladiadores de ontem, oradores de hoje — o espetáculo é o mesmo.'},
{id:'maravilha-praca',name:'Praça das Greves Eternas',type:'colunas',region:'oposicao',lat:-28,lon:55,txt:'Colunata aberta onde toda paralisação começa e nenhuma termina de verdade. O chão guarda séculos de cartazes.'},
{id:'maravilha-fortaleza',name:'Fortaleza do Golpe',type:'muralha',region:'br1964',lat:29.5,lon:-146,txt:'Muralhas de basalto vulcânico no continente do oeste. Dentro, o retalho 1964–1985 segue em formatura; fora, o mundo continua.'},
{id:'maravilha-farol-oeste',name:'Farol da Censura',type:'torre',region:'br1964',lat:21,lon:-133,txt:'Farol que ilumina só o que pode ser visto. Navios aprendem a rota pelo que a luz esconde.'},
{id:'maravilha-estadio',name:'Estádio do Povo',type:'coliseu',region:'frente-popular',lat:15.5,lon:116,txt:'Anel de arquibancadas nas cidades vermelhas do leste. Nos dias de jogo e nos de comício, a lotação é a mesma.'},
{id:'maravilha-biblioteca',name:'Biblioteca das Bases',type:'cupula',region:'frente-popular',lat:8,lon:103,txt:'Cúpula de leitura coletiva: cada bairro mantém uma estante, cada estante mantém um bairro.'},
{id:'maravilha-muralha',name:'Grande Muralha do Norte Roxo',type:'muralha',region:'comunista',lat:47.5,lon:-68,txt:'Serpente de pedra pelas montanhas roxas, construída para segurar o inverno e as ideias — falhou nos dois, gloriosamente.'},
{id:'maravilha-templo',name:'Templo da Montanha Roxa',type:'terraco',region:'comunista',lat:40.5,lon:-55,txt:'Terraços de oração e assembleia acima das nuvens. A névoa guarda o caminho; só sobe quem é chamado.'},
{id:'maravilha-palacio-inverno',name:'Palácio de Inverno',type:'cupula',region:'conservadora',lat:61,lon:-33,txt:'Fachada infinita nas terras altas e frias. Dentro, tudo permanece exatamente como sempre foi — por decreto e por costume.'},
{id:'maravilha-catedral',name:'Catedral de Gelo e Vidro',type:'torre',region:'conservadora',lat:54.5,lon:-44,txt:'Torres translúcidas que cantam com o vento do norte. A luz entra filtrada, como convém.'},
{id:'maravilha-porto',name:'Porto Franco',type:'arco',region:'liberal',lat:31,lon:124,txt:'Arco de entrada dos mercados do leste: nenhuma tarifa, nenhum carimbo, só maré e contrato.'},
{id:'maravilha-bolsa',name:'Bolsa das Marés',type:'colunas',region:'liberal',lat:24.5,lon:111,txt:'Colunata onde o preço sobe e desce com o oceano. Corretores leem a tábua de marés como escritura.'},
{id:'maravilha-observatorio',name:'Observatório Tecnocrata',type:'cupula',region:'tecnocrata',lat:27.5,lon:104,txt:'Domo de cálculo na planície dos laboratórios: mede o planeta, o clima e o humor do eleitorado com a mesma régua.'},
{id:'maravilha-aqueduto',name:'Aqueduto dos Dados',type:'arco',region:'tecnocrata',lat:20.5,lon:91,txt:'Arcos romanos carregando fibra e água lado a lado. Roma caiu; a infraestrutura ficou.'},
{id:'maravilha-siderurgica',name:'Siderúrgica Trabalhista',type:'torre',region:'trabalhista',lat:-28.5,lon:-84,txt:'Chaminés da selva do sudoeste que nunca esfriam. O apito marca o turno de três gerações.'},
{id:'maravilha-universidade',name:'Universidade da Redemocratização',type:'colunas',region:'redemocratizacao',lat:-36.5,lon:60,txt:'Campus aberto na savana dourada onde as urnas voltaram. A primeira aula de todo ano é na rua.'}];
wonders.forEach(function(w,i){w.idx=i;w.regionObj=regions.filter(function(r){return r.id===w.region;})[0];});
/* Monumento pseudo-3D isométrico: três faces sombreadas, tamanho em tela
   cresce devagar com a aproximação (detalhe), nunca com o mapa inteiro. */
function drawWonder(w){
 var p=w._p;if(!p||p.z<=.08||p.x<-70||p.x>c.width+70||p.y<-70||p.y>c.height+70)return;
 var s=(selected===w?1.25:1)*(zoom<1.25?.42:zoom<1.7?.62:zoom<2.4?.85:1.1)*22;
 var x=p.x,y=p.y,col=w.regionObj?w.regionObj.color:'#c9a227';
 function poly(pts,fill){ox.beginPath();ox.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++)ox.lineTo(pts[i][0],pts[i][1]);
  ox.closePath();ox.fillStyle=fill;ox.fill();
  ox.strokeStyle='rgba(10,16,32,.55)';ox.lineWidth=1;ox.stroke();}
 function shade(hex,f){var n=parseInt(hex.slice(1),16),
  r=Math.min(255,((n>>16)&255)*f),g=Math.min(255,((n>>8)&255)*f),b=Math.min(255,(n&255)*f);
  return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';}
 /* sombra no chão */
 ox.beginPath();ox.ellipse(x+s*.18,y+s*.06,s*.62,s*.16,0,0,7);
 ox.fillStyle='rgba(0,0,0,.35)';ox.fill();
 if(w.type==='terraco'||w.type==='zigurate'){
  for(var i=0;i<3;i++){var ww=s*(1.15-i*.3),yy=y-i*s*.34,hh=s*.34;
   poly([[x-ww/2,yy],[x,yy-ww*.24],[x+ww/2,yy],[x,yy+ww*.24]],shade(col,1.15-i*.12));
   poly([[x-ww/2,yy],[x,yy+ww*.24],[x,yy+ww*.24+hh],[x-ww/2,yy+hh]],shade(col,.72));
   poly([[x+ww/2,yy],[x,yy+ww*.24],[x,yy+ww*.24+hh],[x+ww/2,yy+hh]],shade(col,.92));}
  if(w.type==='terraco'){ox.fillStyle='#3fae5a';
   [[-0.3,-1.02],[0.05,-1.14],[0.34,-1.0],[-0.12,-0.68],[0.28,-0.62]].forEach(function(t){
    ox.beginPath();ox.arc(x+t[0]*s,y+t[1]*s,s*.13,0,7);ox.fill();});}
 }else if(w.type==='torre'){
  poly([[x-s*.22,y],[x,y-s*1.5],[x+s*.22,y]],shade(col,1.05));
  poly([[x,y-s*1.5],[x+s*.22,y],[x,y]],shade(col,.75));
  ox.beginPath();ox.arc(x,y-s*1.08,s*.13,0,7);ox.fillStyle='#fff3cf';ox.fill();
  ox.strokeStyle='rgba(10,16,32,.6)';ox.stroke();
 }else if(w.type==='cupula'){
  poly([[x-s*.55,y],[x-s*.55,y-s*.42],[x+s*.55,y-s*.42],[x+s*.55,y]],shade(col,.85));
  ox.beginPath();ox.arc(x,y-s*.42,s*.5,Math.PI,0);
  ox.fillStyle=shade(col,1.18);ox.fill();ox.strokeStyle='rgba(10,16,32,.55)';ox.stroke();
  ox.beginPath();ox.moveTo(x,y-s*.92);ox.lineTo(x,y-s*1.18);
  ox.strokeStyle='#fff3cf';ox.lineWidth=2;ox.stroke();
 }else if(w.type==='arco'){
  poly([[x-s*.6,y],[x-s*.6,y-s*1.05],[x+s*.6,y-s*1.05],[x+s*.6,y],[x+s*.24,y],[x+s*.24,y-s*.62],[x-s*.24,y-s*.62],[x-s*.24,y]],shade(col,1.02));
  poly([[x+s*.6,y-s*1.05],[x+s*.78,y-s*1.2],[x+s*.78,y-s*.15],[x+s*.6,y]],shade(col,.7));
 }else if(w.type==='muralha'){
  for(var mI=0;mI<4;mI++){var mx=x-s*.75+mI*s*.5;
   poly([[mx,y],[mx,y-s*.62],[mx+s*.34,y-s*.62],[mx+s*.34,y]],shade(col,mI%2?.82:1.0));
   poly([[mx,y-s*.62],[mx+s*.12,y-s*.78],[mx+s*.46,y-s*.78],[mx+s*.34,y-s*.62]],shade(col,1.2));}
 }else if(w.type==='coliseu'){
  ox.beginPath();ox.ellipse(x,y-s*.3,s*.68,s*.34,0,0,7);
  ox.fillStyle=shade(col,.9);ox.fill();ox.strokeStyle='rgba(10,16,32,.55)';ox.stroke();
  ox.beginPath();ox.ellipse(x,y-s*.42,s*.68,s*.34,0,0,7);
  ox.fillStyle=shade(col,1.15);ox.fill();ox.stroke();
  ox.beginPath();ox.ellipse(x,y-s*.42,s*.42,s*.19,0,0,7);
  ox.fillStyle='#2a2118';ox.fill();
 }else{/* colunas */
  poly([[x-s*.62,y-s*.92],[x,y-s*1.18],[x+s*.62,y-s*.92]],shade(col,1.2));
  for(var ci=0;ci<4;ci++){var cxp=x-s*.48+ci*s*.32;
   poly([[cxp,y],[cxp,y-s*.88],[cxp+s*.13,y-s*.88],[cxp+s*.13,y]],shade(col,.95));}
  poly([[x-s*.66,y],[x+s*.66,y],[x+s*.66,y+s*.08],[x-s*.66,y+s*.08]],shade(col,.7));
 }
 if(zoom>=1.9||selected===w){
  ox.font='600 12px Georgia';ox.textAlign='center';
  ox.shadowColor='rgba(0,0,0,.92)';ox.shadowBlur=6;ox.fillStyle='#ffe9a8';
  ox.fillText('★ '+w.name,x,y-s*1.32-6);ox.shadowBlur=0;}
}
function selectWonder(w){
 selected=w;markVisited(w.id);
 currentVisit={kind:'maravilha',title:w.name,era:'Maravilha atemporal · '+(w.regionObj?w.regionObj.name:''),txt:w.txt,region:w.regionObj,type:w.type,img:(window.AAGORA_MARAVILHAS_IMG||[])[w.idx],obj:w};if(w.regionObj)markVisited(w.regionObj.id);
 showInfo('★ '+w.name,'Maravilha atemporal · '+(w.regionObj?w.regionObj.name:'')+
  (w.regionObj?' · '+w.regionObj.era:''),w.txt,
  w.regionObj?[{label:'Explorar '+w.regionObj.name,fn:function(){selectRegion(w.regionObj);}}]:[],
  (window.AAGORA_MARAVILHAS_IMG||[])[w.idx]);
 flyTo(w.lon,w.lat,Math.max(zoom,2.7));}
var centerLon=-26,centerLat=14,zoom=.92,drag=null,pinch=0,texReady=false,anim=null,selected=null,currentVisit=null;
var ZMIN=.7,ZMAX=3.4;
var visited={};try{visited=JSON.parse(localStorage.getItem('aagora-universo-visitados')||'{}');}catch(_){}
function markVisited(id){if(!visited[id]){visited[id]=1;
 try{localStorage.setItem('aagora-universo-visitados',JSON.stringify(visited));}catch(_){}}}
var D=Math.PI/180;
function proj(lon,lat,R,cx,cy){
 var lo=(lon-centerLon)*D,la=lat*D,la0=centerLat*D;
 var X=Math.cos(la)*Math.sin(lo);
 var Y=Math.sin(la)*Math.cos(la0)-Math.cos(la)*Math.cos(lo)*Math.sin(la0);
 var Z=Math.sin(la)*Math.sin(la0)+Math.cos(la)*Math.cos(lo)*Math.cos(la0);
 return{x:cx+X*R,y:cy-Y*R,z:Z};}
function inv(px,py){var R=Math.min(c.width,c.height)*.44*zoom,
 qx=(px-c.width/2)/R,qy=(c.height/2-py)/R,rho=Math.hypot(qx,qy);
 if(rho>1)return null;
 var cc=Math.asin(rho),la0=centerLat*D;
 var lat=Math.asin(Math.max(-1,Math.min(1,Math.cos(cc)*Math.sin(la0)+
  (rho?qy*Math.sin(cc)*Math.cos(la0)/rho:0))))/D;
 var lon=centerLon+Math.atan2(qx*Math.sin(cc),
  rho*Math.cos(la0)*Math.cos(cc)-qy*Math.sin(la0)*Math.sin(cc))/D;
 return{lon:lon,lat:lat};}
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
function nivel(){return zoom<1.15?'Planeta':zoom<1.7?'Continente':zoom<2.4?'Região':'Local';}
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
 ox.save();
 if(R<W*.62){ox.beginPath();ox.arc(cx,cy,R,0,7);ox.clip();}
 /* Névoa e costuras: raio em tela com teto — acompanham o zoom sem
    expandir até engolir o mapa; quem cresce é a geografia, não o pin. */
 var fogR=Math.min(150,118*Math.sqrt(zoom/.92)),seamR=Math.min(128,92*Math.sqrt(zoom/.92));
 regions.forEach(function(r){var p=proj(r.lon,r.lat,R,cx,cy);r._p=p;
  if(p.z<=0||p.x<-220||p.x>W+220||p.y<-220||p.y>H+220)return;
  if(r.locked){var g=ox.createRadialGradient(p.x,p.y,0,p.x,p.y,fogR);
   g.addColorStop(0,'rgba(10,18,38,.80)');g.addColorStop(1,'rgba(10,18,38,0)');
   ox.fillStyle=g;ox.beginPath();ox.arc(p.x,p.y,fogR,0,7);ox.fill();}
  else if(!r.big){ox.beginPath();ox.setLineDash([6,5]);ox.arc(p.x,p.y,seamR,0,7);
   ox.strokeStyle=r.color;ox.globalAlpha=.7;ox.lineWidth=1.6;ox.stroke();
   ox.globalAlpha=1;ox.setLineDash([]);}});
 /* 53 mestres-guia: losango de tamanho constante em qualquer zoom */
 masters.forEach(function(m){var p=proj(m.lon,m.lat,R,cx,cy);m._p=p;
  if(p.z<=.1||p.x<-30||p.x>W+30||p.y<-30||p.y>H+30)return;
  var s=selected===m?7:4.6;
  ox.beginPath();ox.moveTo(p.x,p.y-s);ox.lineTo(p.x+s*.72,p.y);
  ox.lineTo(p.x,p.y+s);ox.lineTo(p.x-s*.72,p.y);ox.closePath();
  ox.fillStyle=visited[m.id]?'rgba(120,220,160,.95)':'rgba(255,243,207,.92)';ox.fill();
  ox.strokeStyle='rgba(90,64,10,.85)';ox.lineWidth=1;ox.stroke();
  if(zoom>=2.6||selected===m){ox.font='600 11px Georgia';ox.textAlign='center';
   ox.shadowColor='rgba(0,0,0,.92)';ox.shadowBlur=5;ox.fillStyle='#ffe9a8';
   ox.fillText(m.name,p.x,p.y-12);ox.shadowBlur=0;}});
 /* Locais: surgem ao aproximar (nível Região/Local) */
 if(zoom>=1.15)locais.forEach(function(l){var p=proj(l.lon,l.lat,R,cx,cy);l._p=p;
  if(p.z<=.08||p.x<-40||p.x>W+40||p.y<-40||p.y>H+40)return;
  ox.beginPath();ox.arc(p.x,p.y,selected===l?6:4.2,0,7);
  ox.fillStyle=visited[l.id]?'#78dca0':'#dbe2f2';ox.fill();
  ox.strokeStyle=l.region.color;ox.lineWidth=2;ox.stroke();
  if(zoom>=1.7||selected===l){ox.font='600 12px Georgia';ox.textAlign='center';
   ox.shadowColor='rgba(0,0,0,.9)';ox.shadowBlur=5;ox.fillStyle='#fff';
   ox.fillText(l.secao,p.x,p.y-11);ox.shadowBlur=0;}});
 /* 20 maravilhas: monumentos 3D surgem na aproximação */
 wonders.forEach(function(w){w._p=proj(w.lon,w.lat,R,cx,cy);drawWonder(w);});
 /* Pins das regiões: ponta fixa na coordenada, tamanho constante */
 function pin(r){
  var p=r._p;if(!p||p.z<=.05||p.x<-80||p.x>W+80||p.y<-80||p.y>H+80)return;
  var h=r.big?30:25,w=h*.62,headY=p.y-h+w/2;
  ox.beginPath();
  ox.moveTo(p.x,p.y);
  ox.quadraticCurveTo(p.x-w/2,headY+w*.28,p.x-w/2,headY);
  ox.arc(p.x,headY,w/2,Math.PI,0);
  ox.quadraticCurveTo(p.x+w/2,headY+w*.28,p.x,p.y);
  ox.fillStyle=r.locked?'rgba(70,84,110,.92)':r.color;ox.fill();
  ox.strokeStyle=selected===r?'#fff':'#fff3cf';ox.lineWidth=selected===r?2.4:1.5;ox.stroke();
  ox.beginPath();ox.arc(p.x,headY,w*.21,0,7);
  ox.fillStyle=visited[r.id]?'#123a2a':'#0a1428';ox.fill();
  ox.font='bold '+(r.big?16:14)+'px Georgia';ox.textAlign='center';
  ox.shadowColor='rgba(0,0,0,.9)';ox.shadowBlur=6;
  ox.fillStyle=r.locked?'rgba(219,226,242,.85)':'#fff';
  ox.fillText(r.locked&&zoom<1.7?'névoa':r.name,p.x,headY-w/2-7);ox.shadowBlur=0;}
 regions.forEach(pin);
 ox.restore();
 if(R<W*.62){ox.beginPath();ox.arc(cx,cy,R,0,7);
  ox.strokeStyle='rgba(201,162,39,.8)';ox.lineWidth=2;ox.stroke();}
 var vr=regions.filter(function(r){return visited[r.id];}).length,
     vm=masters.filter(function(m){return visited[m.id];}).length;
 var vw=wonders.filter(function(w){return visited[w.id];}).length;
 var contagem=vr+'/'+vm+'/'+vw+'/'+nivel();
 if(contagem!==utUltimaContagem){utUltimaContagem=contagem;
  var nv=document.getElementById('ut-nivel');if(nv)nv.textContent=nivel();
  var ct=document.getElementById('ut-contagens');
  if(ct)ct.textContent=vr+'/13 regiões · '+vm+'/53 mestres · ★ '+vw+'/20 maravilhas';
  tarja.querySelectorAll('[data-ut-id]').forEach(function(b){
   b.classList.toggle('visitado',!!visited[b.dataset.utId]);});}
}
function pos(e){var r=c.getBoundingClientRect();
 return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};}
/* Zoom ancorado num ponto da tela: o lugar sob o cursor fica sob o cursor,
   pins acompanham a geografia sem fugir nem expandir. */
function zoomAt(px,py,factor){
 var anchor=inv(px,py);
 zoom=Math.max(ZMIN,Math.min(ZMAX,zoom*factor));
 if(anchor){var R=Math.min(c.width,c.height)*.44*zoom,deg=57.2958/R;
  for(var i=0;i<6;i++){var q=proj(anchor.lon,anchor.lat,R,c.width/2,c.height/2);
   var ex=px-q.x,ey=py-q.y;if(Math.abs(ex)+Math.abs(ey)<.5)break;
   centerLon-=ex*deg/Math.max(.35,Math.cos(centerLat*D));
   centerLat=Math.max(-78,Math.min(78,centerLat+ey*deg));}}
 draw();}
function flyTo(lon,lat,targetZoom){
 if(anim)cancelAnimationFrame(anim);
 var fromLon=centerLon,fromLat=centerLat,fromZoom=zoom,t0=null;
 var dLon=((lon-fromLon+540)%360)-180;
 function step(ts){if(!t0)t0=ts;var t=Math.min(1,(ts-t0)/750);
  var e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  centerLon=fromLon+dLon*e;centerLat=fromLat+(lat-fromLat)*e;
  zoom=Math.exp(Math.log(fromZoom)+(Math.log(targetZoom)-Math.log(fromZoom))*e);
  draw();if(t<1)anim=requestAnimationFrame(step);else anim=null;}
 anim=requestAnimationFrame(step);}
function showInfo(title,era,txt,extra,img){
 if(!info)return;info.hidden=false;
 info.innerHTML=(img?'<img class="globo-info-img" alt="">':'')+'<strong></strong><span class="globo-era"></span><span></span><div class="globo-locais"></div>';
 if(img)info.querySelector('.globo-info-img').src=img;
 info.querySelector('strong').textContent=title;
 info.querySelector('.globo-era').textContent=era;
 info.querySelectorAll('span')[1].textContent=txt;
 var box=info.querySelector('.globo-locais');
 if(currentVisit){var vb=document.createElement('button');vb.type='button';
  vb.className='globo-visitar';vb.textContent='▶ Visitar espaço';
  vb.onclick=function(){openVisit(currentVisit);};box.appendChild(vb);}
 (extra||[]).forEach(function(b){var btn=document.createElement('button');
  btn.type='button';btn.textContent=b.label;btn.onclick=b.fn;box.appendChild(btn);});}
function selectRegion(r){
 selected=r;markVisited(r.id);
 currentVisit={kind:'regiao',title:r.name,era:r.era,txt:r.txt,region:r,type:r.big?'cupula':'colunas',locked:!!r.locked,obj:r};
 var ms=masters.filter(function(m){return m.region===r;});
 var ls=locais.filter(function(l){return l.region===r;});
 var deck=deckPorRegiao[r.id],total=(deck&&loreD[deck])?loreD[deck].length:0;
 var botoes=ls.map(function(l){return{label:l.secao,fn:function(){selectLocal(l);}};});
 if(total&&!r.locked){for(var i=0;i<total;i++)(function(idx){
   var il=loreIlustracao(r,idx);
   botoes.push({label:(idx+1)+' · '+il.nome,fn:function(){
     selected=r;markVisited(r.id+'-ilustracao-'+idx);
     currentVisit={kind:'ilustracao',title:il.nome,era:r.name+' · '+il.secao+' · ilustração '+(idx+1)+'/20',txt:il.txt,region:r,type:'colunas',obj:r};
     showInfo(il.nome,r.name+' · '+il.secao+' · ilustração '+(idx+1)+'/20 · sem pin',il.txt,
      [{label:'← '+r.name,fn:function(){selectRegion(r);}}]);}});})(i);}
 showInfo(r.name,r.era+' · '+ms.length+' mestres-guia'+(total?' · '+total+' ilustrações no retalho':''),r.txt+
  (r.locked&&total?' As '+total+' ilustrações deste retalho existem no universo, em névoa: aparecem conforme a exploração e as atualizações — sem pin, como todas as que não são mestres.':
   total?' As '+total+' ilustrações do deck vivem aqui, sem pin: toque num nome para ler a lore; só os cards mestres marcam o mapa.':''),
  botoes);
 flyTo(r.lon,r.lat,Math.max(zoom,1.9));}
function selectLocal(l){
 selected=l;markVisited(l.id);markVisited(l.region.id);
 currentVisit={kind:'local',title:l.name,era:l.region.era,txt:'Local de '+l.region.name+' onde a seção '+l.secao+' decide o rumo do retalho.',region:l.region,type:l.secao==='Planalto'?'cupula':l.secao==='Tribunais'?'colunas':l.secao==='Mídia'?'torre':l.secao==='Congresso'?'arco':'terraco',obj:l};
 showInfo(l.name,l.region.era,'Local de '+l.region.name+' onde a seção '+l.secao+
  ' decide o rumo do retalho. Acontecimentos dos cards mestres ao redor marcam o que já se passou aqui.',
  [{label:'← '+l.region.name,fn:function(){selectRegion(l.region);}}]);
 flyTo(l.lon,l.lat,Math.max(zoom,2.6));}
function selectMaster(m){
 selected=m;markVisited(m.id);
 currentVisit={kind:'mestre',title:m.name,era:'Card mestre · '+(m.cat||'guia')+' · '+m.region.name,txt:'Acontecimento: '+(m.efeito||'evento do retalho')+' '+(m.sabor?'“'+m.sabor+'” ':'')+(m.virgula?'“'+m.virgula+'”':''),region:m.region,type:'zigurate',img:(window.AAGORA_MESTRES_IMG||[])[m.idx],obj:m};
 showInfo(m.name,'Card mestre · '+(m.cat||'guia')+' · '+m.region.name+' · '+m.region.era,
  'Acontecimento: '+(m.efeito||'evento do retalho')+' Historicidade: em '+m.region.name+
  ', este fato retorna em cada ciclo do retalho com atores diferentes — é por isso que o pin está ativado, chamando para a região. '+
  (m.sabor?'“'+m.sabor+'” ':'')+(m.virgula?'“'+m.virgula+'”':''),
  [{label:'Explorar '+m.region.name,fn:function(){selectRegion(m.region);}}],
  (window.AAGORA_MESTRES_IMG||[])[m.idx]);
 flyTo(m.lon,m.lat,Math.max(zoom,2.2));}
/* Espaço visitável renderizado (Felipe, 22/12: "mundo renderizado com
   espaços para visitação"): clicar num lugar não é só pin + caixinha —
   entra-se numa cena renderizada do espaço, com parallax ao arrastar
   (olhar ao redor), zoom de aproximação, gente andando, monumento do
   lugar e pontos clicáveis dentro da cena para ir a locais, mestres,
   maravilhas e ilustrações vizinhas. ◎ volta ao globo. */
var visita=document.createElement('div');
visita.className='visita';visita.hidden=true;
visita.setAttribute('role','dialog');visita.setAttribute('aria-label','Espaço visitável do universo');
visita.innerHTML='<canvas class="visita-cena" aria-label="Cena renderizada do lugar: arraste para olhar ao redor, roda do mouse para aproximar"></canvas>'+
 '<div class="visita-pontos"></div>'+
 '<div class="visita-topo"><button type="button" class="visita-voltar" title="Voltar ao globo" aria-label="Voltar ao globo">◎</button>'+
 '<div class="visita-titulo"><strong></strong><span></span></div>'+
 '<button type="button" class="visita-info-btn" title="Sobre este lugar" aria-label="Sobre este lugar">ℹ</button></div>'+
 '<div class="visita-texto" hidden><p></p><div class="visita-acoes"></div></div>'+
 '<div class="visita-dica">arraste para olhar ao redor · roda do mouse aproxima · toque nos pontos ◆ ★ ◎</div>';
document.body.appendChild(visita);
var vCanvas=visita.querySelector('.visita-cena'),vCtx=vCanvas.getContext('2d');
var vPan=0,vZoom=1,vDrag=null,vAnim=null,vImg=null,vAtual=null;
var vReduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function vSeed(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return function(){h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;return((h>>>0)%10000)/10000;};}
function vShade(hex,f){var n=parseInt((hex||'#c9a227').slice(1),16);
 return 'rgb('+Math.min(255,((n>>16)&255)*f|0)+','+Math.min(255,((n>>8)&255)*f|0)+','+Math.min(255,(n&255)*f|0)+')';}
function drawVisit(ts){
 if(visita.hidden||!vAtual)return;
 var W=vCanvas.width=visita.clientWidth*devicePixelRatio,
     H=vCanvas.height=visita.clientHeight*devicePixelRatio;
 var x=vCtx,rnd=vSeed(vAtual.title),reg=vAtual.region||{},
     col=reg.color||'#c9a227',horizon=H*.68,pan=vPan;
 /* céu do retalho */
 var sky=x.createLinearGradient(0,0,0,horizon);
 sky.addColorStop(0,'#060d22');sky.addColorStop(.55,vShade(col,.38));sky.addColorStop(1,vShade(col,.85));
 x.fillStyle=sky;x.fillRect(0,0,W,H);
 /* imagem real do lugar (mestre/maravilha) como fundo da cena */
 if(vImg&&vImg.complete&&vImg.naturalWidth){
  var sc=Math.max(W/vImg.naturalWidth,H/vImg.naturalHeight)*vZoom,
      iw=vImg.naturalWidth*sc,ih=vImg.naturalHeight*sc;
  x.save();x.globalAlpha=.62;
  x.drawImage(vImg,(W-iw)/2-pan*W*.03,(H-ih)/2,iw,ih);x.restore();
  var veil=x.createLinearGradient(0,0,0,H);
  veil.addColorStop(0,'rgba(6,13,34,.42)');veil.addColorStop(.7,'rgba(6,13,34,.08)');
  veil.addColorStop(1,'rgba(4,8,20,.72)');x.fillStyle=veil;x.fillRect(0,0,W,H);}
 /* sol/lua e estrelas */
 x.fillStyle='rgba(255,243,207,.9)';
 for(var i=0;i<70;i++){x.globalAlpha=.25+rnd()*.6;
  x.fillRect(rnd()*W-pan*W*.01,rnd()*horizon*.7,2,2);}
 x.globalAlpha=1;
 var sunX=W*.72-pan*W*.04,sunY=H*.24;
 var glow=x.createRadialGradient(sunX,sunY,0,sunX,sunY,H*.34);
 glow.addColorStop(0,'rgba(255,226,150,.85)');glow.addColorStop(1,'rgba(255,226,150,0)');
 x.fillStyle=glow;x.fillRect(0,0,W,horizon);
 x.beginPath();x.arc(sunX,sunY,H*.045,0,7);x.fillStyle='#ffe9a8';x.fill();
 /* camadas: montanhas, skyline, prédios com janelas */
 function layer(base,amp,depth,fill,buildings){
  x.beginPath();x.moveTo(-W*.1,horizon);
  var n=buildings?26:14;
  for(var i=0;i<=n;i++){var px=-W*.1+(W*1.2)*i/n-pan*W*depth;
   var py=base-(buildings?(.35+rnd()*.65):rnd())*amp;
   if(buildings){x.lineTo(px,py);x.lineTo(px+W*1.2/n,py);}
   else x.lineTo(px,py);}
  x.lineTo(W*1.1,horizon);x.closePath();x.fillStyle=fill;x.fill();
  if(buildings){x.fillStyle='rgba(255,217,120,.85)';
   for(var j=0;j<130;j++){if(rnd()>.45)continue;
    x.globalAlpha=.35+rnd()*.65;
    x.fillRect(rnd()*W-pan*W*depth,base-amp*rnd(),3,4);}
   x.globalAlpha=1;}}
 layer(horizon,H*.34,.02,vShade(col,.3),false);
 layer(horizon,H*.27,.05,'rgba(10,20,44,.88)',true);
 layer(horizon,H*.17,.09,'rgba(7,14,32,.96)',true);
 /* chão/praça com perspectiva */
 var ground=x.createLinearGradient(0,horizon,0,H);
 ground.addColorStop(0,vShade(col,.34));ground.addColorStop(1,'#050a18');
 x.fillStyle=ground;x.fillRect(0,horizon,W,H-horizon);
 x.strokeStyle='rgba(255,233,168,.28)';x.lineWidth=2;
 for(var gI=-6;gI<=6;gI++){x.beginPath();
  x.moveTo(W/2+gI*W*.035-pan*W*.12,horizon);
  x.lineTo(W/2+gI*W*.19-pan*W*.12,H);x.stroke();}
 [.12,.3,.55,.85].forEach(function(t){var y=horizon+(H-horizon)*t;
  x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();});
 /* monumento central do lugar, grande, ancorado na praça */
 var mx=W/2-pan*W*.14,my=horizon+H*.1,s=H*.34*vZoom,type=vAtual.type||'colunas';
 x.beginPath();x.ellipse(mx,my,s*.95,s*.17,0,0,7);
 x.fillStyle='rgba(0,0,0,.42)';x.fill();
 function poly(pts,fill){x.beginPath();x.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);
  x.closePath();x.fillStyle=fill;x.fill();
  x.strokeStyle='rgba(4,8,20,.6)';x.lineWidth=2;x.stroke();}
 if(type==='terraco'||type==='zigurate'){
  for(var ti=0;ti<4;ti++){var tw=s*(2.1-ti*.42),ty=my-ti*s*.42;
   poly([[mx-tw/2,ty],[mx,ty-tw*.16],[mx+tw/2,ty],[mx,ty+tw*.16]],vShade(col,1.18-ti*.13));
   poly([[mx-tw/2,ty],[mx,ty+tw*.16],[mx,ty+tw*.16+s*.42],[mx-tw/2,ty+s*.42]],vShade(col,.68));
   poly([[mx+tw/2,ty],[mx,ty+tw*.16],[mx,ty+tw*.16+s*.42],[mx+tw/2,ty+s*.42]],vShade(col,.92));}
  x.fillStyle='#3fae5a';
  for(var tr=0;tr<9;tr++){x.beginPath();
   x.arc(mx+(rnd()-.5)*s*1.5,my-s*(1.25+rnd()*.5),s*(.09+rnd()*.07),0,7);x.fill();}
 }else if(type==='torre'){
  poly([[mx-s*.34,my],[mx,my-s*2.15],[mx+s*.34,my]],vShade(col,1.05));
  poly([[mx,my-s*2.15],[mx+s*.34,my],[mx,my]],vShade(col,.72));
  x.beginPath();x.arc(mx,my-s*1.55,s*.2,0,7);x.fillStyle='#fff3cf';x.fill();
  x.strokeStyle='rgba(4,8,20,.7)';x.lineWidth=3;x.stroke();
  x.beginPath();x.moveTo(mx,my-s*1.55);x.lineTo(mx+s*.11,my-s*1.66);
  x.moveTo(mx,my-s*1.55);x.lineTo(mx,my-s*1.72);x.stroke();
 }else if(type==='cupula'){
  poly([[mx-s*1.05,my],[mx-s*1.05,my-s*.72],[mx+s*1.05,my-s*.72],[mx+s*1.05,my]],vShade(col,.88));
  for(var ci2=0;ci2<7;ci2++){var cxp=mx-s*.88+ci2*s*.3;
   poly([[cxp,my],[cxp,my-s*.68],[cxp+s*.11,my-s*.68],[cxp+s*.11,my]],'rgba(255,243,207,.88)');}
  x.beginPath();x.arc(mx,my-s*.72,s*.82,Math.PI,0);
  x.fillStyle=vShade(col,1.22);x.fill();x.strokeStyle='rgba(4,8,20,.6)';x.stroke();
  x.beginPath();x.moveTo(mx,my-s*1.54);x.lineTo(mx,my-s*1.92);
  x.strokeStyle='#ffe9a8';x.lineWidth=4;x.stroke();
 }else if(type==='arco'){
  poly([[mx-s*1.05,my],[mx-s*1.05,my-s*1.7],[mx+s*1.05,my-s*1.7],[mx+s*1.05,my],
        [mx+s*.42,my],[mx+s*.42,my-s*1.02],[mx-s*.42,my-s*1.02],[mx-s*.42,my]],vShade(col,1.02));
  poly([[mx+s*1.05,my-s*1.7],[mx+s*1.3,my-s*1.92],[mx+s*1.3,my-s*.2],[mx+s*1.05,my]],vShade(col,.68));
 }else if(type==='muralha'){
  for(var mi=0;mi<5;mi++){var mxx=mx-s*1.5+mi*s*.72;
   poly([[mxx,my],[mxx,my-s*1.05],[mxx+s*.56,my-s*1.05],[mxx+s*.56,my]],vShade(col,mi%2?.82:1));
   poly([[mxx,my-s*1.05],[mxx+s*.18,my-s*1.3],[mxx+s*.74,my-s*1.3],[mxx+s*.56,my-s*1.05]],vShade(col,1.2));}
 }else if(type==='coliseu'){
  x.beginPath();x.ellipse(mx,my-s*.42,s*1.25,s*.58,0,0,7);
  x.fillStyle=vShade(col,.9);x.fill();x.strokeStyle='rgba(4,8,20,.6)';x.stroke();
  x.beginPath();x.ellipse(mx,my-s*.68,s*1.25,s*.58,0,0,7);
  x.fillStyle=vShade(col,1.16);x.fill();x.stroke();
  x.beginPath();x.ellipse(mx,my-s*.68,s*.78,s*.33,0,0,7);
  x.fillStyle='#241a10';x.fill();
 }else{
  poly([[mx-s*1.15,my-s*1.42],[mx,my-s*1.86],[mx+s*1.15,my-s*1.42]],vShade(col,1.2));
  for(var cj=0;cj<6;cj++){var cxx=mx-s*.92+cj*s*.37;
   poly([[cxx,my],[cxx,my-s*1.38],[cxx+s*.17,my-s*1.38],[cxx+s*.17,my]],'rgba(255,243,207,.92)');}
  poly([[mx-s*1.2,my],[mx+s*1.2,my],[mx+s*1.2,my+s*.14],[mx-s*1.2,my+s*.14]],vShade(col,.7));
 }
 /* bandeiras do retalho e árvores da praça */
 [-1,1].forEach(function(side){
  var bx=mx+side*s*1.55,by=my;
  x.strokeStyle='rgba(240,230,200,.9)';x.lineWidth=3;
  x.beginPath();x.moveTo(bx,by);x.lineTo(bx,by-s*1.25);x.stroke();
  var wave=Math.sin((ts||0)/420+side)*s*.05;
  poly([[bx,by-s*1.25],[bx+side*s*.52,by-s*1.12+wave],[bx,by-s*.92]],col);
  x.fillStyle='#2f6b4a';x.beginPath();
  x.arc(bx+side*s*.35,by-s*.34,s*.3,0,7);x.fill();
  x.fillStyle='#3a2a18';x.fillRect(bx+side*s*.35-3,by-s*.3,6,s*.3);});
 /* gente do lugar andando na praça */
 var t=vReduced?0:(ts||0)/1000;
 for(var pi=0;pi<14;pi++){
  var speed=.014+rnd()*.02,dir=pi%2?1:-1;
  var px=((rnd()+t*speed*dir)%1.2+1.2)%1.2-.1;
  var py=horizon+(H-horizon)*(.28+rnd()*.62);
  var ps=H*(.028+rnd()*.03)*((py-horizon)/(H-horizon)+.5);
  var bob=vReduced?0:Math.abs(Math.sin(t*6+pi))*ps*.12;
  x.fillStyle='rgba(5,9,20,.92)';
  x.beginPath();x.arc(px*W-pan*W*.16,py-ps*1.55-bob,ps*.34,0,7);x.fill();
  x.fillRect(px*W-pan*W*.16-ps*.3,py-ps*1.25-bob,ps*.6,ps*1.25);}
 /* névoa dos retalhos não liberados */
 if(vAtual.locked){
  for(var fi=0;fi<5;fi++){var fy=H*(.3+fi*.14)+Math.sin(t*.5+fi)*H*.012;
   var fog=x.createLinearGradient(0,fy-H*.09,0,fy+H*.09);
   fog.addColorStop(0,'rgba(190,205,235,0)');
   fog.addColorStop(.5,'rgba(190,205,235,.34)');
   fog.addColorStop(1,'rgba(190,205,235,0)');
   x.fillStyle=fog;x.fillRect(0,fy-H*.09,W,H*.18);}}
 if(!vReduced)vAnim=requestAnimationFrame(drawVisit);
}
function vPontos(){
 var box=visita.querySelector('.visita-pontos');box.innerHTML='';
 var reg=vAtual.region;if(!reg)return;
 var pts=[];
 locais.filter(function(l){return l.region===reg;}).forEach(function(l,i){
  pts.push({label:'◎ '+l.secao,x:14+i*11,y:64,fn:function(){selectLocal(l);openVisit(currentVisit);}});});
 wonders.filter(function(w){return w.regionObj===reg;}).forEach(function(w,i){
  pts.push({label:'★ '+w.name,x:72+i*13,y:52,fn:function(){selectWonder(w);openVisit(currentVisit);}});});
 masters.filter(function(m){return m.region===reg;}).slice(0,4).forEach(function(m,i){
  pts.push({label:'◆ '+m.name,x:22+i*17,y:38,fn:function(){selectMaster(m);openVisit(currentVisit);}});});
 if(vAtual.kind!=='regiao')pts.push({label:'◎ '+reg.name,x:88,y:70,
  fn:function(){selectRegion(reg);openVisit(currentVisit);}});
 pts.forEach(function(p){var b=document.createElement('button');b.type='button';
  b.className='visita-ponto';b.textContent=p.label;
  b.style.left=p.x+'%';b.style.top=p.y+'%';b.onclick=p.fn;box.appendChild(b);});
}
function openVisit(v){
 if(!v)return;vAtual=v;vPan=0;vZoom=1;visita.hidden=false;
 document.body.style.overflow='hidden';
 visita.querySelector('.visita-titulo strong').textContent=v.title;
 visita.querySelector('.visita-titulo span').textContent=v.era||'';
 var tx=visita.querySelector('.visita-texto');
 tx.querySelector('p').textContent=v.txt||'';
 tx.hidden=false;
 var ac=tx.querySelector('.visita-acoes');ac.innerHTML='';
 if(v.region&&v.kind!=='regiao'){var rb=document.createElement('button');
  rb.type='button';rb.textContent='◎ Explorar '+v.region.name;
  rb.onclick=function(){selectRegion(v.region);openVisit(currentVisit);};ac.appendChild(rb);}
 vImg=null;
 if(v.img){vImg=new Image();vImg.onload=function(){drawVisit(0);};vImg.src=v.img;}
 vPontos();drawVisit(0);
 visita.querySelector('.visita-voltar').focus();}
function closeVisit(){
 visita.hidden=true;document.body.style.overflow='';
 if(vAnim)cancelAnimationFrame(vAnim);vAnim=null;draw();}
visita.querySelector('.visita-voltar').onclick=closeVisit;
visita.querySelector('.visita-info-btn').onclick=function(){
 var tx=visita.querySelector('.visita-texto');tx.hidden=!tx.hidden;};
vCanvas.addEventListener('pointerdown',function(e){
 vDrag={x:e.clientX,pan:vPan};vCanvas.setPointerCapture(e.pointerId);});
vCanvas.addEventListener('pointermove',function(e){if(!vDrag)return;
 vPan=Math.max(-1,Math.min(1,vDrag.pan-(e.clientX-vDrag.x)/420));
 if(vReduced)drawVisit(0);});
vCanvas.addEventListener('pointerup',function(){vDrag=null;});
vCanvas.addEventListener('wheel',function(e){e.preventDefault();
 vZoom=Math.max(.8,Math.min(2.2,vZoom*(e.deltaY<0?1.1:.91)));
 if(vReduced)drawVisit(0);},{passive:false});
document.addEventListener('keydown',function(e){
 if(visita.hidden)return;
 if(e.key==='Escape')closeVisit();
 if(e.key==='ArrowLeft'){vPan=Math.max(-1,vPan-.18);if(vReduced)drawVisit(0);}
 if(e.key==='ArrowRight'){vPan=Math.min(1,vPan+.18);if(vReduced)drawVisit(0);}});
window.addEventListener('resize',function(){if(!visita.hidden&&vReduced)drawVisit(0);});

/* Cards da tarja: clicar vai ao lugar (voa e abre o conteúdo) sem zoom prévio */
function utCard(lista,id,icone,cor,titulo,sub,fn,img){
 var b=document.createElement('button');b.type='button';b.className='ut-card';
 b.dataset.utId=id;
 b.innerHTML='<span class="ut-icone"></span><span class="ut-texto"><strong></strong><small></small></span><span class="ut-check">✓</span>';
 var ic=b.querySelector('.ut-icone');
 if(img){var im=document.createElement('img');im.className='ut-img';im.src=img;im.alt='';im.loading='lazy';
  ic.replaceWith(im);}else{ic.textContent=icone;ic.style.color=cor||'#e8c15a';}
 b.querySelector('strong').textContent=titulo;
 b.querySelector('small').textContent=sub;
 b.onclick=function(){fn();if(window.innerWidth<=720)tarja.classList.remove('aberta');};
 tarja.querySelector('[data-ut-lista="'+lista+'"]').appendChild(b);}
regions.forEach(function(r){utCard('regioes',r.id,'◎',r.color,r.name,
 (r.locked?'Névoa · ':'')+r.era,function(){selectRegion(r);});});
masters.forEach(function(m,i){utCard('mestres',m.id,'◆',m.region.color,m.name,
 'Local mestre · '+m.region.name,function(){selectMaster(m);},
 (window.AAGORA_MESTRES_IMG||[])[i]);});
wonders.forEach(function(w,i){utCard('maravilhas',w.id,'★',
 w.regionObj?w.regionObj.color:'#e8c15a',w.name,
 'Maravilha · '+(w.regionObj?w.regionObj.name:''),function(){selectWonder(w);},
 (window.AAGORA_MARAVILHAS_IMG||[])[i]);});
c.addEventListener('pointerdown',function(e){var p=pos(e);
 if(anim){cancelAnimationFrame(anim);anim=null;}
 drag={p:p,lon:centerLon,lat:centerLat,moved:false,grab:inv(p.x,p.y)};
 c.setPointerCapture(e.pointerId);});
c.addEventListener('pointermove',function(e){if(!drag)return;var p=pos(e),
 dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
 var R=Math.min(c.width,c.height)*.44*zoom,deg=57.2958/R;
 if(drag.grab){
  for(var i=0;i<5;i++){var q=proj(drag.grab.lon,drag.grab.lat,R,c.width/2,c.height/2);
   var ex=p.x-q.x,ey=p.y-q.y;
   if(Math.abs(ex)+Math.abs(ey)<.5)break;
   centerLon-=ex*deg/Math.max(.35,Math.cos(centerLat*D));
   centerLat=Math.max(-78,Math.min(78,centerLat+ey*deg));}
 }else{
  centerLon=drag.lon-dx*deg/Math.max(.35,Math.cos(drag.lat*D));
  centerLat=Math.max(-78,Math.min(78,drag.lat+dy*deg));}
 draw();});
c.addEventListener('pointerup',function(e){
 if(drag&&!drag.moved){var p=pos(e),best=null,bestD=30;
  function consider(o,d){if(o._p&&o._p.z>.05){var dist=Math.hypot(p.x-o._p.x,p.y-o._p.y);
   if(dist<d&&dist<bestD){bestD=dist;best=o;}}}
  regions.forEach(function(r){consider(r,34);});
  if(zoom>=1.15)locais.forEach(function(l){consider(l,24);});
  masters.forEach(function(m){consider(m,20);});
  wonders.forEach(function(w){consider(w,30);});
  if(best){if(best.type&&best.regionObj!==undefined&&best.txt&&best.id.indexOf('maravilha-')===0)selectWonder(best);
   else if(best.region&&best.secao)selectLocal(best);
   else if(best.region)selectMaster(best);else selectRegion(best);}
  else{var g=inv(p.x,p.y);if(g)flyTo(g.lon,g.lat,Math.min(ZMAX,Math.max(zoom*1.35,1.5)));}}
 drag=null;});
c.addEventListener('wheel',function(e){e.preventDefault();
 var p=pos(e);zoomAt(p.x,p.y,e.deltaY<0?1.13:.885);},{passive:false});
c.addEventListener('touchmove',function(e){if(e.touches.length===2){e.preventDefault();
 var d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,
  e.touches[0].clientY-e.touches[1].clientY);
 if(pinch)zoomAt(c.width/2,c.height/2,d/pinch);pinch=d;}},{passive:false});
c.addEventListener('touchend',function(){pinch=0;});
draw();
var bm=document.getElementById('globo-menos'),bp=document.getElementById('globo-mais'),br=document.getElementById('globo-reset');
if(bm)bm.onclick=function(){zoomAt(c.width/2,c.height/2,.8);};
if(bp)bp.onclick=function(){zoomAt(c.width/2,c.height/2,1.25);};
if(br)br.onclick=function(){selected=null;if(info)info.hidden=true;flyTo(-26,14,.92);};
})();
(function(){
var posts=document.getElementById('posts');if(!posts)return;
document.querySelectorAll('.consagrar').forEach(function(b){b.onclick=function(){var n=b.querySelector('b');n.textContent=+n.textContent+1;b.disabled=true;};});
document.querySelectorAll('.comentar').forEach(function(b){b.onclick=function(){document.getElementById('post-texto').focus();};});
var txt=document.getElementById('post-texto'),cont=document.getElementById('contador');
txt.addEventListener('input',function(){cont.textContent=200-txt.value.length;});
document.getElementById('composer').addEventListener('submit',function(e){e.preventDefault();var v=txt.value.trim();if(!v)return;
 var a=document.createElement('article');a.className='post';a.dataset.tags='pais tudo';
 var contaPost={};try{contaPost=JSON.parse(localStorage.getItem('aagora-conta')||'{}');}catch(_){}
 var nomePost=contaPost.nome||'Você',inicialPost=(nomePost.trim()[0]||'V').toUpperCase();
 a.innerHTML='<header><div class="avatar small"></div><div><strong></strong><span>@'+(contaPost.arroba||'voce')+' · agora</span></div></header><p></p><footer><button type="button" class="acao consagrar">'+window.AAGORA_ICONE('<path d="M12 3l1.7 5.1L19 10l-5.3 1.9L12 17l-1.7-5.1L5 10l5.3-1.9z"/>')+' <b>0</b></button></footer>';
 a.querySelector('.avatar').textContent=inicialPost;a.querySelector('strong').textContent=nomePost;
 a.querySelector('p').textContent=v;posts.prepend(a);
 a.querySelector('.consagrar').onclick=function(){this.querySelector('b').textContent=1;this.disabled=true;};
 try{var saved=JSON.parse(localStorage.getItem('aagora-feed')||'[]');saved.unshift(v);localStorage.setItem('aagora-feed',JSON.stringify(saved.slice(0,30)));}catch(_){}
 txt.value='';cont.textContent=200;});
try{(JSON.parse(localStorage.getItem('aagora-feed')||'[]')).reverse().forEach(function(v){
 var a=document.createElement('article');a.className='post';a.dataset.tags='pais tudo';
 var contaSalva={};try{contaSalva=JSON.parse(localStorage.getItem('aagora-conta')||'{}');}catch(_){}
 var nomeSalvo=contaSalva.nome||'Você';
 a.innerHTML='<header><div class="avatar small"></div><div><strong></strong><span>@'+(contaSalva.arroba||'voce')+' · neste navegador</span></div></header><p></p>';
 a.querySelector('.avatar').textContent=(nomeSalvo.trim()[0]||'V').toUpperCase();
 a.querySelector('strong').textContent=nomeSalvo;
 a.querySelector('p').textContent=v;posts.prepend(a);});}catch(_){}
function filtrar(){var f=document.querySelector('.chip.ativo').dataset.filtro,q=document.getElementById('busca-feed').value.toLowerCase();
 posts.querySelectorAll('.post').forEach(function(p){p.style.display=(p.classList.contains('servidor')||((f==='tudo'||p.dataset.tags.includes(f))&&p.textContent.toLowerCase().includes(q)))?'':'none';});}
document.querySelectorAll('[data-filtro]').forEach(function(b){b.onclick=function(){
 document.querySelectorAll('[data-filtro]').forEach(function(x){x.classList.remove('ativo');x.setAttribute('aria-pressed','false')});b.classList.add('ativo');b.setAttribute('aria-pressed','true');filtrar();};});
document.getElementById('busca-feed').addEventListener('input',filtrar);
var travado=false,btn=document.getElementById('travar-feed');
btn.onclick=function(){travado=!travado;window.__aagoraFeedTravado=travado;btn.innerHTML=travado?window.AAGORA_ICONE('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'):window.AAGORA_ICONE('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.8-1.2"/>');btn.title=travado?'Feed travado':'Travar feed';btn.classList.toggle('ativo',travado);};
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
  p.style.display=(modo==='seguindo'&&pontos(p,modo)<0&&!p.classList.contains('servidor'))?'none':'';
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
 var geral=document.querySelector('[data-modo="geral"].ativo');if(!geral||window.__aagoraFeedTravado)return;
 var a=acontecimentos[idx++%acontecimentos.length];
 var art=document.createElement('article');art.className='post';art.dataset.tags='pais tudo';art.dataset.autor='aagora';
 art.innerHTML='<header><div class="avatar small">'+(a[0].trim()[0]||'À').toUpperCase()+'</div><div><strong></strong><span>agora · feed geral em tempo real</span></div></header><p></p><div class="motivo">Entrou no geral em tempo real. No pessoal, só pelas suas premissas.</div>';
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
 {id:'0001',nome:'Conta 0001',arroba:'master0001',email:'master@aagoraplay.com.br',papel:'master',permissoes:['tudo','administrar','moderar','publicar-servidor','gerenciar-contas']},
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
 var c=conta()||{};var privEl=document.getElementById('conta-privado');if(privEl)c.privado=privEl.checked;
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
var STATUS=[['amei',window.AAGORA_ICONE('<path d="M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z"/>')+'Amei'],['legal',window.AAGORA_ICONE('<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.6l1-6L3.3 9.4l6-.9z"/>')+'Legal'],['simpatico',window.AAGORA_ICONE('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>')+'Simpático'],['confiavel',window.AAGORA_ICONE('<path d="M4 12.5l5 5L20 6.5"/>')+'Confiável']];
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
  (proprio?'':'<button type="button" class="orkut-votar'+(meus.has(k)?' votado':'')+'" data-votar-pessoa="'+k+'" title="'+(meus.has(k)?'Votado':'Votar')+'" aria-label="'+(meus.has(k)?'Votado':'Votar')+'">'+(meus.has(k)?'✓':'+')+'</button>')+'</div>';}).join('');}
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
 inicial=inicial?inicial.trim().charAt(0).toUpperCase():'';
 var proprio=(nome===meuNome||nome==='Você');
 var contaCfg=contaAtual()||{};
 var deps=ler('aagora-depoimentos',{})[nome]||[];
 if(!deps.length)deps=[{de:'Conta 0001',texto:'Chegou na praça e já entendeu o espírito: discutir sem impor nada a ninguém.'},
  {de:'Marina',texto:'Depoimento de verdade, daqueles que a gente guardava no perfil.'}];
 modal.innerHTML='<div class="perfil-caixa"><button type="button" class="perfil-fechar" aria-label="Fechar">×</button>'+
 '<div class="avatar'+(inicial?'':' padrao')+'">'+(inicial||sil)+'</div><strong></strong><span class="arroba"></span>'+
 '<div class="orkut"><p class="orkut-titulo">Como a praça vê <span class="perfil-nivel">'+nivel(nome)+'</span></p><div class="orkut-linhas">'+linhasHTML(nome,proprio)+'</div></div>'+
 '<div class="depoimentos"><p class="orkut-titulo">'+window.AAGORA_ICONE('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/>')+'Depoimentos</p><div class="dep-lista"></div>'+
 (proprio?'':'<form class="dep-form"><input maxlength="200" placeholder="Escreva um depoimento…" aria-label="Escreva um depoimento"><button type="submit" class="icone-btn" title="Enviar depoimento" aria-label="Enviar depoimento">'+window.AAGORA_ICONE('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>')+'</button></form>')+
 (proprio?'<div class="perfil-config"><p class="orkut-titulo">'+window.AAGORA_ICONE('<circle cx="12" cy="12" r="3"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>')+'Configuração do perfil</p><label class="check config-privado"><input type="checkbox" id="config-privado"'+(contaCfg.privado?' checked':'')+'> Perfil privado</label></div>':'')+'</div></div>';
 var cfgPriv=modal.querySelector('#config-privado');
 if(cfgPriv)cfgPriv.onchange=function(){var cc=contaAtual()||{};cc.privado=cfgPriv.checked;localStorage.setItem('aagora-conta',JSON.stringify(cc));var pa=document.getElementById('perfil-arroba');if(pa)pa.textContent='@'+(cc.arroba||'')+(cc.privado?' · perfil privado':' · perfil público');};
 var dl=modal.querySelector('.dep-lista');
 deps.forEach(function(d){var el=document.createElement('div');el.className='dep';
  el.innerHTML='<strong></strong><p></p>';el.querySelector('strong').textContent=d.de;
  el.querySelector('p').textContent=d.texto;dl.appendChild(el);});
 var df=modal.querySelector('.dep-form');
 if(df)df.onsubmit=function(e){e.preventDefault();var v=df.querySelector('input').value.trim();if(!v)return;
  var todos=ler('aagora-depoimentos',{});todos[nome]=todos[nome]||deps.slice();
  todos[nome].unshift({de:meuNome,texto:v});
  localStorage.setItem('aagora-depoimentos',JSON.stringify(todos));
  abrirPerfil(nome,arroba,inicial);};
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
 var inicial=nome==='Canal do servidor'?'C':nome.trim().charAt(0).toUpperCase();
 ligar(post.querySelector('header strong'),nome,arroba,inicial);
 ligar(av,nome,arroba,inicial);});
document.querySelectorAll('.pessoa').forEach(function(p){
 var nome=(p.querySelector('strong')||{}).textContent;if(!nome)return;
 var arroba=(p.querySelector('span')||{}).textContent||'';
 var av=p.querySelector('.avatar');
 var inicialPessoa=nome.trim().charAt(0).toUpperCase();
 ligar(p.querySelector('strong'),nome,arroba,inicialPessoa);
 ligar(av,nome,arroba,inicialPessoa);});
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
 /* Prosa: Messenger/MSN ressuscitado — presença, status, chamar atenção, emoticons */
 var cab=mini.querySelector('header');
 if(cab&&!mini.querySelector('.prosa-status')){
  var st=document.createElement('span');st.className='prosa-status';
  st.innerHTML='<i class="prosa-presenca" aria-hidden="true"></i><select aria-label="Seu status na Prosa">'+
   '<option>Disponível</option><option>Ocupado</option><option>Ausente</option><option>Volto já</option></select>';
  cab.insertBefore(st,cab.querySelector('#mini-direct-fechar'));
  var frase=document.createElement('div');frase.className='prosa-frase';
  frase.textContent='“tudo se decide no àagora”';
  cab.after(frase);
  var barra=document.createElement('div');barra.className='prosa-barra';
  barra.innerHTML='<button type="button" class="prosa-nudge" title="Chamar atenção">'+window.AAGORA_ICONE('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0"/>')+'Chamar atenção</button>'+
   '<span class="prosa-emoticons"></span>';
  mini.querySelector('#mini-direct-form').before(barra);
  ['😀','😉','😛','😎','❤️','👍','🎲','★'].forEach(function(e){
   var b=document.createElement('button');b.type='button';b.textContent=e;
   b.title='Emoticon';b.onclick=function(){var inp=document.getElementById('mini-direct-texto');
    inp.value+=e;inp.focus();};
   barra.querySelector('.prosa-emoticons').appendChild(b);});
  barra.querySelector('.prosa-nudge').onclick=function(){
   mini.classList.remove('prosa-treme');void mini.offsetWidth;
   mini.classList.add('prosa-treme');
   var lista=[];try{lista=JSON.parse(localStorage.getItem('aagora-direct-Conta 0001')||'[]');}catch(_){}
   lista.push({de:'Você',texto:'📳 chamou a atenção!'});
   localStorage.setItem('aagora-direct-Conta 0001',JSON.stringify(lista.slice(-50)));
   renderMini();};
  st.querySelector('select').onchange=function(){
   st.querySelector('.prosa-presenca').dataset.status=this.value;};}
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
var tipos={video:{icone:window.AAGORA_ICONE('<path d="M8 5v14l11-7z"/>'),nome:'Vídeo',accept:'video/*'},imagem:{icone:window.AAGORA_ICONE('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>'),nome:'Imagem',accept:'image/*'},
 audio:{icone:window.AAGORA_ICONE('<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>'),nome:'Áudio',accept:'audio/*'},gif:{icone:'GIF',nome:'GIF',accept:'image/gif'},
 figurinha:{icone:window.AAGORA_ICONE('<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.6l1-6L3.3 9.4l6-.9z"/>'),nome:'Figurinha',accept:'image/*'}};
var midiaEscolhida=null; // {tipo, nome} — uma só por vez
var arquivo=document.getElementById('midia-arquivo'),rotulo=document.getElementById('midia-escolhida'),
    remover=document.getElementById('midia-remover');
function mostrarMidia(){
 document.querySelectorAll('.midia-tipo').forEach(function(b){
  b.classList.toggle('ativo',!!midiaEscolhida&&b.dataset.midia===midiaEscolhida.tipo);});
 if(rotulo){rotulo.innerHTML=midiaEscolhida?tipos[midiaEscolhida.tipo].icone+' ':'';if(midiaEscolhida)rotulo.appendChild(document.createTextNode(midiaEscolhida.nome+' (uma mídia)'));}
 if(remover)remover.hidden=!midiaEscolhida;}
document.querySelectorAll('.midia-tipo').forEach(function(b){b.onclick=function(){
 var tipo=b.dataset.midia;
 midiaEscolhida={tipo:tipo,nome:tipos[tipo].nome+' da praça'}; // simulação local, sem upload fingido
 if(arquivo){arquivo.accept=tipos[tipo].accept;arquivo.click();}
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
   b.innerHTML=tipos[m.tipo].icone+' ';b.appendChild(document.createTextNode(m.nome+' · abrir é consagrar'));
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
 v.querySelector('.palco').innerHTML=tipos[tipo].icone;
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
  [['todos','Todas'],['video',window.AAGORA_ICONE('<path d="M8 5v14l11-7z"/>')+'Vídeo'],['imagem',window.AAGORA_ICONE('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>')+'Imagem'],['audio',window.AAGORA_ICONE('<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>')+'Áudio'],['gif','GIF'],['figurinha',window.AAGORA_ICONE('<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.6l1-6L3.3 9.4l6-.9z"/>')+'Figurinha']]
  .forEach(function(f){var b=document.createElement('button');b.type='button';
   b.className='chip'+(f[0]==='todos'?' ativo':'');b.innerHTML=f[1];b.dataset.filtroReacao=f[0];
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

/* Prosa arrastável (Felipe 2026-12-23): o balão da conversa e a janelinha
   são popup flutuante de verdade. Clique curto no balão abre/fecha; segurar
   e arrastar o balão (ou o cabeçalho da janelinha) tira da posição e põe
   onde ele quiser na tela, inclusive com a janela diminuída no canto.
   O movimento escuta na janela inteira (não só no botão), então não solta
   no meio do caminho; arrastar nunca abre/fecha sem querer. */
(function(){
 var balao=document.getElementById('balao-mensagem'),mini=document.getElementById('mini-direct');
 if(!balao||!mini)return;
 var cab=mini.querySelector('header');
 function clamp(v,min,max){return Math.min(Math.max(v,min),Math.max(min,max));}
 function limitarPosicao(x,y,w,h){return{x:clamp(x,8,innerWidth-w-8),y:clamp(y,8,innerHeight-h-8)};}
 function posicaoPopup(b,p){var x=clamp(b.x+b.width-p.width,8,innerWidth-p.width-8);
  var acima=b.y-p.height-10;var y=acima>=8?acima:b.y+b.height+10;
  return{x:x,y:clamp(y,8,innerHeight-p.height-8)};}
 function aplicar(el,x,y){var r=el.getBoundingClientRect();var p=limitarPosicao(x,y,r.width,r.height);
  el.classList.add('prosa-posicionado');el.style.left=p.x+'px';el.style.top=p.y+'px';return p;}
 function ancorarPopup(){if(mini.hidden)return;
  if(mini.dataset.solto==='1'){var atual=mini.getBoundingClientRect();
   aplicar(mini,parseFloat(mini.style.left)||atual.left,parseFloat(mini.style.top)||atual.top);return;}
  var b=balao.getBoundingClientRect();
  mini.classList.add('prosa-posicionado');mini.style.visibility='hidden';
  var r=mini.getBoundingClientRect();
  var p=posicaoPopup({x:b.left,y:b.top,width:b.width,height:b.height},{width:r.width,height:r.height});
  mini.style.left=p.x+'px';mini.style.top=p.y+'px';mini.style.visibility='';}
 function salvarBalao(){var r=balao.getBoundingClientRect();
  try{localStorage.setItem('aagora-prosa-posicao',JSON.stringify({x:r.left,y:r.top}));}catch(_){}}
 function salvarJanela(){var r=mini.getBoundingClientRect();
  try{localStorage.setItem('aagora-prosa-janela-posicao',JSON.stringify({x:r.left,y:r.top}));}catch(_){}}
 function restaurar(chave,el){try{var salva=JSON.parse(localStorage.getItem(chave)||'null');
  if(salva&&isFinite(salva.x)&&isFinite(salva.y)){aplicar(el,salva.x,salva.y);return true;}}catch(_){}
  return false;}
 restaurar('aagora-prosa-posicao',balao);
 if(restaurar('aagora-prosa-janela-posicao',mini))mini.dataset.solto='1';
 balao.title='Prosa — clique abre; segure e arraste para mover';
 balao.setAttribute('aria-label','Abrir a Prosa. Segure e arraste para mover o balão.');
 if(cab){cab.title='Segure e arraste para mover a Prosa';
  if(!cab.querySelector('.prosa-alca')){var alca=document.createElement('span');
   alca.className='prosa-alca';alca.setAttribute('aria-hidden','true');alca.textContent='⠿';
   cab.insertBefore(alca,cab.firstChild);}}
 var cliqueSuprimidoAte=0;
 addEventListener('click',function(e){
  if(!e.target.closest||!e.target.closest('#balao-mensagem'))return;
  if(Date.now()<cliqueSuprimidoAte){e.preventDefault();e.stopPropagation();return;}
  requestAnimationFrame(ancorarPopup);},true);
 function arrastar(alvo,el,aoMover,aoSoltar){
  alvo.addEventListener('pointerdown',function(e){
   if(e.button!==undefined&&e.button!==0)return;
   if(el===mini&&e.target.closest('button,select,input,a,textarea'))return;
   var r=el.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=r.left,oy=r.top,mexeu=false;
   try{alvo.setPointerCapture(e.pointerId);}catch(_){}
   function mover(ev){var dx=ev.clientX-sx,dy=ev.clientY-sy;
    if(!mexeu&&Math.hypot(dx,dy)<=3)return;
    mexeu=true;ev.preventDefault();
    el.classList.add('prosa-arrastando');aplicar(el,ox+dx,oy+dy);
    if(aoMover)aoMover();}
   function soltar(){removeEventListener('pointermove',mover,true);
    removeEventListener('pointerup',soltar,true);
    removeEventListener('pointercancel',soltar,true);
    el.classList.remove('prosa-arrastando');
    if(mexeu){cliqueSuprimidoAte=Date.now()+400;if(aoSoltar)aoSoltar();}}
   addEventListener('pointermove',mover,true);
   addEventListener('pointerup',soltar,true);
   addEventListener('pointercancel',soltar,true);});}
 arrastar(balao,balao,function(){mini.dataset.solto='';ancorarPopup();},
  function(){salvarBalao();ancorarPopup();});
 if(cab)arrastar(cab,mini,function(){mini.dataset.solto='1';},salvarJanela);
 balao.addEventListener('keydown',function(e){
  if(!e.shiftKey||!e.key.startsWith('Arrow'))return;e.preventDefault();
  var r=balao.getBoundingClientRect(),d=24;
  aplicar(balao,r.left+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0),
   r.top+(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0));
  mini.dataset.solto='';salvarBalao();ancorarPopup();});
 addEventListener('resize',function(){
  if(balao.classList.contains('prosa-posicionado')){
   var r=balao.getBoundingClientRect();aplicar(balao,r.left,r.top);}
  if(!mini.hidden&&mini.classList.contains('prosa-posicionado')){
   var m=mini.getBoundingClientRect();aplicar(mini,m.left,m.top);}
  ancorarPopup();});
})();

/* Prosa amigos + expandir (Felipe 2026-12-23): dentro do balaozinho, lateral
   com os amigos adicionados; clicar troca a conversa. Botao expandir abre a
   tela da Prosa no portal (/prosa/), tipo Messenger. Funcionamento local da
   demo (sem servidor ainda): conversa guardada neste navegador por amigo. */
(function(){
 var mini=document.getElementById('mini-direct');
 if(!mini||mini.querySelector('.prosa-amigos'))return;
 var amigos=[
  {nome:'Conta 0001',detalhe:'moderadora da praça',status:'Disponível'},
  {nome:'Marina',detalhe:'Belo Horizonte',status:'Disponível'},
  {nome:'Rafael',detalhe:'São Paulo',status:'Ocupado'},
  {nome:'Luiza',detalhe:'Rio de Janeiro',status:'Ausente'}];
 var atual='Conta 0001';
 try{var salvo=localStorage.getItem('aagora-prosa-amigo');
  if(salvo&&amigos.some(function(a){return a.nome===salvo;}))atual=salvo;}catch(_){}
 var cab=mini.querySelector('header');
 var expandir=document.createElement('a');
 expandir.className='prosa-expandir';expandir.title='Expandir — abrir a tela da Prosa';
 expandir.setAttribute('aria-label','Expandir a Prosa para a tela cheia do portal');
 expandir.innerHTML=window.AAGORA_ICONE?window.AAGORA_ICONE('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'):'⤢';
 function hrefExpandir(){expandir.href='/prosa/?com='+encodeURIComponent(atual);}
 hrefExpandir();
 var fechar=document.getElementById('mini-direct-fechar');
 if(cab&&fechar)cab.insertBefore(expandir,fechar);else if(cab)cab.appendChild(expandir);
 var corpo=document.createElement('div');corpo.className='prosa-corpo';
 var lateral=document.createElement('aside');lateral.className='prosa-amigos';
 lateral.setAttribute('aria-label','Amigos adicionados');
 lateral.innerHTML='<p class="prosa-amigos-titulo">Amigos</p>';
 var conversa=document.createElement('div');conversa.className='prosa-conversa';
 var titulo=document.createElement('p');titulo.className='prosa-conversa-titulo';
 conversa.appendChild(titulo);
 // move o que ja existe (frase, mensagens, barra, formulario) p/ a conversa
 Array.prototype.slice.call(mini.children).forEach(function(el){
  if(el!==cab)conversa.appendChild(el);});
 corpo.appendChild(lateral);corpo.appendChild(conversa);mini.appendChild(corpo);
 function lerMsgs(nome){var l=[];try{l=JSON.parse(localStorage.getItem('aagora-direct-'+nome)||'[]');}catch(_){}
  if(!l.length&&nome==='Conta 0001')l=[{de:'Conta 0001',texto:'Bem-vindo à praça. Aqui a conversa nasce das pessoas.'}];
  return l;}
 function render(){
  titulo.textContent=atual;
  lateral.querySelectorAll('.prosa-amigo').forEach(function(b){
   b.classList.toggle('ativo',b.dataset.amigo===atual);});
  var box=document.getElementById('mini-direct-msgs');if(!box)return;
  box.innerHTML='';var lista=lerMsgs(atual);
  if(!lista.length){var v=document.createElement('div');v.className='msg prosa-vazia';
   v.textContent='Nenhuma conversa com '+atual+' ainda. Manda a primeira prosa.';box.appendChild(v);}
  lista.slice(-12).forEach(function(m){var d=document.createElement('div');
   d.className='msg'+(m.de==='Você'?' minha':'');d.textContent=m.de+': '+m.texto;box.appendChild(d);});
  box.scrollTop=box.scrollHeight;hrefExpandir();}
 amigos.forEach(function(a){
  var b=document.createElement('button');b.type='button';b.className='prosa-amigo';
  b.dataset.amigo=a.nome;b.title=a.nome+' · '+a.status;
  b.innerHTML='<span class="avatar small">'+a.nome.charAt(0)+
   '<i class="prosa-presenca" data-status="'+a.status+'" aria-hidden="true"></i></span>'+
   '<span class="prosa-amigo-texto"><strong></strong><small></small></span>';
  b.querySelector('strong').textContent=a.nome;
  b.querySelector('small').textContent=a.status;
  b.onclick=function(){atual=a.nome;
   try{localStorage.setItem('aagora-prosa-amigo',atual);}catch(_){}
   render();var i=document.getElementById('mini-direct-texto');if(i)i.focus();};
  lateral.appendChild(b);});
 var nota=document.createElement('p');nota.className='prosa-amigos-nota';
 nota.textContent='Amigos da demo neste navegador. Conta real entra com o servidor.';
 lateral.appendChild(nota);
 // enviar/nudge valem para o amigo aberto, nao so Conta 0001
 var form=document.getElementById('mini-direct-form');
 if(form)form.addEventListener('submit',function(e){
  e.preventDefault();e.stopImmediatePropagation();
  var inp=document.getElementById('mini-direct-texto'),v=inp.value.trim();if(!v)return;
  var lista=lerMsgs(atual);lista.push({de:'Você',texto:v});
  try{localStorage.setItem('aagora-direct-'+atual,JSON.stringify(lista.slice(-50)));}catch(_){}
  inp.value='';render();},true);
 mini.addEventListener('click',function(e){
  if(!e.target.closest('.prosa-nudge'))return;
  e.preventDefault();e.stopImmediatePropagation();
  mini.classList.remove('prosa-treme');void mini.offsetWidth;
  mini.classList.add('prosa-treme');
  var lista=lerMsgs(atual);lista.push({de:'Você',texto:'📳 chamou a atenção!'});
  try{localStorage.setItem('aagora-direct-'+atual,JSON.stringify(lista.slice(-50)));}catch(_){}
  render();},true);
 var balao=document.getElementById('balao-mensagem');
 if(balao)balao.addEventListener('click',function(){setTimeout(render,0);});
 render();
})();

/* Entalhe élfico no portal (Felipe, 2026-12-25 às 22h09): barrinha de
   quatro níveis na barra, como desenhado no tema aprovado — 0 desligado,
   1 mínimo, 2 médio, 3 avançado com filigrana nos cantos dos painéis.
   Primeira visita abre no avançado, que é o entalhe autorizado; a
   escolha fica guardada e vale também para o balão da Prosa.
   Correção de Felipe em 2026-12-26 às 10h36: nenhum texto visível no
   botão (nem rótulo, nem nome do nível), só o trilho com a gema no
   cantinho da barra, e a barrinha mora só na rede social (home); nas
   outras páginas o tema segue aplicado pela escolha guardada, sem
   controle na barra. */
(function(){
 var nomes=["desligado","mínimo","médio","avançado"],nivel=3;
 try{var n=localStorage.getItem("aagora-tema-elfico-nivel");
  if(n!==null)nivel=Math.max(0,Math.min(3,parseInt(n,10)||0));}catch(_){}
 var btn=null;
 var naHome=location.pathname==="/"||location.pathname==="/index.html";
 function aplicar(){
  document.body.dataset.elfico=String(nivel);
  document.body.classList.toggle("tema-elfico",nivel>=1);
  document.body.classList.toggle("elfico-2",nivel>=2);
  document.body.classList.toggle("elfico-3",nivel>=3);
  if(btn){btn.setAttribute("aria-valuenow",String(nivel));
   btn.setAttribute("aria-valuetext",nomes[nivel]);}
  try{localStorage.setItem("aagora-tema-elfico-nivel",String(nivel));
   localStorage.setItem("aagora-tema-elfico",nivel>=1?"1":"0");}catch(_){}}
 function garantirBotao(){
  if(!naHome)return;
  if(btn&&document.body.contains(btn))return;
  var nav=document.querySelector("header.menu-topo .menu-icones")||
   document.querySelector("body>header nav");
  if(!nav)return;
  btn=document.createElement("button");
  btn.type="button";btn.id="tema-elfico-btn";
  btn.title="Tema élfico: desligado, mínimo, médio, avançado";
  btn.setAttribute("aria-label","Nível do tema élfico");
  btn.setAttribute("role","slider");btn.setAttribute("aria-valuemin","0");
  btn.setAttribute("aria-valuemax","3");
  btn.innerHTML='<span class="trilho"><span class="ponto"></span><span class="ponto"></span>'+
   '<span class="ponto"></span><span class="ponto"></span><span class="gema"></span></span>';
  btn.onclick=function(ev){
   var t=btn.querySelector(".trilho").getBoundingClientRect();
   if(ev.clientX>=t.left&&ev.clientX<=t.right)
    nivel=Math.round((ev.clientX-t.left)/t.width*3);
   else nivel=(nivel+1)%4;
   aplicar();};
  btn.onkeydown=function(ev){
   if(ev.key==="ArrowRight"||ev.key==="ArrowUp"){nivel=Math.min(3,nivel+1);aplicar();ev.preventDefault();}
   if(ev.key==="ArrowLeft"||ev.key==="ArrowDown"){nivel=Math.max(0,nivel-1);aplicar();ev.preventDefault();}};
  nav.appendChild(btn);aplicar();}
 function cantos(){
  document.querySelectorAll(".card,.post,.composer,.profile-card,.side-card,"+
   ".gate-card,.conta-form,#mini-direct,.perfil-caixa").forEach(function(el){
   if(el.querySelector(":scope > .canto-elfico"))return;
   ["ct","c2","c3","c4"].forEach(function(c){
    var i=document.createElement("i");i.className="canto-elfico "+c;
    i.setAttribute("aria-hidden","true");el.appendChild(i);});});}
 window.__elficoNivel=function(n){
  if(typeof n==="number"){nivel=Math.max(0,Math.min(3,n));aplicar();}
  return nivel;};
 garantirBotao();aplicar();cantos();
 var t=null;
 new MutationObserver(function(){clearTimeout(t);
  t=setTimeout(function(){garantirBotao();cantos();},120);})
  .observe(document.body,{childList:true,subtree:true});
})();
