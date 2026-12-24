(function(){
"use strict";
const esc=s=>String(s??"indefinido").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
let dados=null,filtro={familia:"",classe:"",estado:""};
function contar(chave){const m=new Map();dados.registros.forEach(r=>m.set(r[chave]||"indefinido",(m.get(r[chave]||"indefinido")||0)+1));return [...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"pt-BR"));}
function botoes(el,chave){el.innerHTML=contar(chave).map(([n,c])=>`<button type="button" data-chave="${chave}" data-valor="${esc(n)}" aria-pressed="false">${esc(n)} · ${c}</button>`).join("");}
function filtrados(){return dados.registros.filter(r=>(!filtro.familia||r.familia===filtro.familia)&&(!filtro.classe||r.classe===filtro.classe)&&(!filtro.estado||r.estado===filtro.estado));}
function infobox(r){
 const papeis=Object.entries(r.papeis||{}).map(([j,p])=>`<div><dt>${esc(dados.jogos[j]?.nome||j)}</dt><dd>${esc(p)}</dd></div>`).join("");
 return `<h3>${esc(r.nome)}</h3><dl>
 <div><dt>Código</dt><dd>${esc(r.id)}</dd></div><div><dt>Categoria</dt><dd>${esc(r.origem)} · ${esc(r.estado)}</dd></div>
 <div><dt>Facção</dt><dd>${esc(r.familia)}</dd></div><div><dt>Classe</dt><dd>${esc(r.classe)}</dd></div>
 <div><dt>Tipo</dt><dd>${esc(r.tipo)}</dd></div><div><dt>Número</dt><dd>${esc(r.numero)}</dd></div>
 <div><dt>Custo</dt><dd>${esc(r.custo)}</dd></div><div><dt>Frase</dt><dd>${esc(r.frase)}</dd></div>
 <div><dt>Capacidade</dt><dd>${esc(r.capacidade)}</dd></div><div><dt>Ambiente</dt><dd>${esc(r.ambiente||"indefinido na fonte")}</dd></div>
 <div><dt>Lore registrada</dt><dd>${esc(r.lore||"indefinido na fonte")}</dd></div>${papeis}
 <div><dt>Referências</dt><dd><a href="${esc(r.carta)}">Página da carta</a> · <a href="/wiki/biblioteca/">Biblioteca por jogo</a> · <a href="/universo/">Universo</a> · <a href="/lore/">Lore</a></dd></div></dl>`;
}
function render(root){
 const lista=root.querySelector("[data-fandom-lista]"),info=root.querySelector("[data-fandom-infobox]"),busca=root.querySelector("[data-fandom-busca]"),resumo=root.querySelector("[data-fandom-resumo]");
 if(!lista||!info)return;
 let itens=filtrados();const q=norm(busca?.value);
 if(q)itens=itens.filter(r=>norm([r.id,r.nome,r.familia,r.classe,r.tipo,r.frase,r.capacidade].join(" ")).includes(q));
 if(resumo)resumo.textContent=`${itens.length} registro(s) nesta seleção, de ${dados.total} registros da fonte única.`;
 lista.innerHTML=itens.slice(0,48).map(r=>`<button type="button" data-id="${esc(r.id)}"><b>${esc(r.nome)}</b><span>${esc(r.id)} · ${esc(r.familia)} · ${esc(r.classe)} · ${esc(r.estado)}</span></button>`).join("")||"<p>Nenhum registro nesta seleção.</p>";
 lista.querySelectorAll("button").forEach(b=>b.onclick=()=>{const r=dados.registros.find(x=>x.id===b.dataset.id);if(r)info.innerHTML=infobox(r);});
 if(itens[0])info.innerHTML=infobox(itens[0]);
}
async function iniciar(){
 const roots=[...document.querySelectorAll("[data-fandom]")];if(!roots.length)return;
 try{const resp=await fetch("/wiki/biblioteca/dados.json");if(!resp.ok)throw new Error(resp.status);dados=await resp.json();}
 catch(e){roots.forEach(r=>r.insertAdjacentHTML("beforeend",'<p class="fandom-aviso">Não foi possível carregar a fonte única agora. O registro estático desta página continua disponível abaixo.</p>'));return;}
 roots.forEach(root=>{
  root.querySelectorAll("[data-fandom-categorias]").forEach(el=>botoes(el,el.dataset.fandomCategorias));
  root.querySelectorAll("[data-fandom-categorias] button").forEach(b=>b.onclick=()=>{
   const chave=b.dataset.chave;filtro[chave]=filtro[chave]===b.dataset.valor?"":b.dataset.valor;
   root.querySelectorAll(`[data-chave="${chave}"]`).forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.valor===filtro[chave])));render(root);});
  root.querySelector("[data-fandom-busca]")?.addEventListener("input",()=>render(root));
  const stats=root.querySelector("[data-fandom-stats]");
  if(stats)stats.innerHTML=[[dados.total,"registros na fonte única"],[dados.contagem.liberados,"cartas liberadas de deck"],[dados.contagem.mestres,"cartas mestres"],[dados.contagem.nevoa,"cartas em névoa"],[contar("familia").length,"famílias e facções"],[contar("classe").length,"classes e seções"]].map(([n,t])=>`<article class="fandom-card"><div class="fandom-num">${n}</div><p>${t}</p></article>`).join("");
  render(root);
 });
}
document.addEventListener("DOMContentLoaded",iniciar);
})();
