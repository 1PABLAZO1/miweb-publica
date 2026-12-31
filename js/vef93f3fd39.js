!function(){
var TOPICS=[["economia","Economía","#2f6f62"],["geopolitica","Geopolítica","#3f5f73"],["politica","Política","#7a3e48"],["historia","Historia","#8a6a2f"],["tecnologia","Tecnología","#4f5b8a"],["otros","Pensar y comunicar","#7a6a5a"]];
var SKIP=/^(gametheory\d*|gametheory2-apuntes|gametheory-serie|naciones-serie|libros|explorar)$/;
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function J(k,d){try{return JSON.parse(localStorage.getItem(k)||"")||d}catch(e){return d}}
function rid(h){return decodeURIComponent((h||"").replace(/^#\/?/,""))}
function fmt(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return h?h+" h"+(r?" "+r+" min":""):m+" min"}
function rtime(id,fallback){if(window.RT&&RT.min&&RT.min[id])return fmt(RT.min[id]);var m=(fallback||"").match(/(\d+\s*h\s*)?\d+\s*min/);return m?m[0].replace(/\s+/g," "):""}
function icon(t){var el=document.querySelector('.topic-grid a.topic[href="#/'+t+'"] .topic-icon');if(!el)return"";var s=el.querySelector("svg");return s?s.outerHTML:'<span class="av-glyph">'+esc(el.textContent.trim())+'</span>'}
function collect(){
  var map={},order=[];
  TOPICS.forEach(function(T){document.querySelectorAll("#"+T[0]+" .topic-article-card").forEach(function(a){
    var h=a.getAttribute("href"),id=rid(h); if(!id||SKIP.test(id))return;
    if(!map[id]){map[id]={id:id,href:h,topics:[],title:(a.querySelector("h2,h3")||{}).textContent||id,kicker:((a.querySelector(".topic-card-kicker")||{}).textContent||"").trim(),desc:((a.querySelector("p")||{}).textContent||"").trim(),rt:((a.querySelector(".topic-reading-time")||{}).textContent||"")};order.push(id)}
    map[id].topics.indexOf(T[0])<0&&map[id].topics.push(T[0]);
  })});
  var imgs={};document.querySelectorAll('img[src^="data:"],img[src^="blob:"],img[src^="img/"],img[src^="../img/"]').forEach(function(i){var a=i.closest("a");a&&!a.closest("#atlas,.site-header,[id^=\"menu-\"]")&&(imgs[rid(a.getAttribute("href"))]=i.getAttribute("src"))});
  return order.map(function(id){var x=map[id];x.img=imgs[id]||({"vivienda":"../img/41478e101314759a.jpg","falacias":"../img/439beac724230ed5.webp","dalio":"../img/f48f557e23db2e5a.webp","oratoria":"../img/5dab081537d71cdf.webp","negociacion":"../img/c561a604a99f985c.webp","ia-peticiones":"../img/7ce07dfa3c288a2b.webp","storytelling":"../img/53ad0c665e57a0e6.webp","apuntes":"../img/4f883447690c233f.webp","naciones-serie":"../img/4f883447690c233f.webp","naciones-instituciones":"../img/c7018cc54149db56.webp","naciones-democracia":"../img/54a80483a6bf001a.webp","naciones-divergencia":"../img/0247b474a11c44c5.webp","naciones-globalizacion":"../img/6e88bd5649e07dd7.webp","naciones-patron-oro":"../img/707ec3438ee8c3c1.webp","naciones-edad-oro":"../img/3294059449087417.webp","naciones-repliegue":"../img/b823e3048ba5c6ab.webp","naciones-tres-gafas":"../img/07f2821e387fdf28.webp","naciones-derecho":"../img/c7676d7932d76c7c.webp","nika":"../img/5139c7eccd29a003.webp","nika-actualidad":"../img/5139c7eccd29a003.webp","revolucion-industrial":"../img/b99eb05b70cf2e1f.webp","politica-masas":"../img/ccaa4dcb6e2dab78.webp","leer-datos":"../img/93e733f6dff8cd57.webp","dinero":"../img/d79679b4648ded5e.webp","natalidad":"../img/0038d969f1a86407.webp","teoria-juegos":"../img/5dc19ec93982f2e6.webp","chips-taiwan":"../img/16beb99d5b16a932.webp","europa":"../img/fc45b9b1135d418b.webp","libro-hablar-dummies":"../img/2da462350ccd0ddf.webp","libro-leyes":"../img/35012459f33ef980.webp","libro-carnegie":"../img/6b37ebf98ea32ec4.webp","libro-arte-hablar":"../img/99ce944499743ba7.webp","libro-hcgb":"../img/f852f1c69bd63eb9.webp","libro-wnf":"../img/9adcab4083d56d50.webp","viaje-internet":"../img/d3ea94f621738fd0.webp","ia-por-dentro":"../img/ec3c79a440d9a7d0.webp","algoritmos-redes":"../img/2dedfe69331c0be8.webp","deuda":"../img/094bf9c30c37d6cb.webp","dolar":"../img/9f4b150c70ce81de.webp","pensiones":"../img/5d0290042f7543d7.webp","geopolitica-espana":"../img/9cbddfbf0b88398a.webp","inmigracion":"../img/bff1ac9641270370.webp","desigualdad":"../img/f568ee38272efde2.webp","tierras-raras":"../img/3c0c16d49812b662.webp","agua":"../img/1820ee6e96076d54.webp","inflacion":"../img/876e5558b9e6a3f0.webp","ia-trabajo":"../img/3eaf3a1f73993959.webp","india":"../img/a688c653489e8846.webp","turquia":"../img/a2c10ed343edca3e.webp","paises":"../img/9e97671bea74e1c0.webp","milagro-aleman":"../img/83c93a74d7b93e60.webp"})[id]||"";return x});
}
function progress(){var r=J("cuaderno-abierto-reading-v1",{}),d=J("cuaderno-abierto-read-v1",[]);Array.isArray(d)||(d=[]);return{pct:function(id){return d.indexOf(id)>-1?100:Math.max(0,Math.min(100,+r[id]||0))},raw:r,done:d}}
function titleOf(id){var s=document.querySelector("main > section#"+CSS.escape(id)),h=s&&s.querySelector("h1");return h?h.textContent.replace(/\s+/g," ").trim():id}
var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'};
var SUB={"comunicacion":SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
"libros":SV('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>'),
"idiomas":SV('<path d="M4 5h16v11H9l-5 4z"/><path d="M9 9h6M9 12h4"/>'),
"negociacion":SV('<path d="M3 12l4-4 4 3 3-3 4 1 3 3"/><path d="M7 8l-4 4 6 6 2-2M14 8l7 4-6 6-3-3"/>'),
"pensamiento critico":SV('<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.4v.1"/>'),
"inteligencia artificial":SV('<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M12 7.5c.7 2.6 1.9 3.8 4.5 4.5-2.6.7-3.8 1.9-4.5 4.5-.7-2.6-1.9-3.8-4.5-4.5 2.6-.7 3.8-1.9 4.5-4.5z"/>'),
"herramientas":SV('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
"recursos":SV('<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.6-.9 3 15.5-3.6.9z"/>')};
function subIcon(k){var p=norm((k||"").split("·")[1]||"").trim();return SUB[p]||""}
var STATE={topic:"",q:""};
function norm(t){return String(t).toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function render(){
  var sec=document.getElementById("articulos"); if(!sec) return;
  var intro=sec.querySelector(".page-intro"); if(!intro) return;
  var root=document.getElementById("art-v11");
  if(!root){root=document.createElement("div");root.id="art-v11";intro.insertAdjacentElement("afterend",root)}
  var arts=collect(),P=progress(),TC={};TOPICS.forEach(function(T){TC[T[0]]=T});
  var series=[].slice.call(document.querySelectorAll("#series .sr-grid a.sr-card[href]"));
  /* stats */
  var h='<div class="av-stats"><span><b>'+arts.length+'</b>lecturas</span><span><b>'+TOPICS.length+'</b>temáticas</span><span><b>'+series.length+'</b>'+(series.length===1?"serie":"series")+'</span></div>';
  /* continue reading */
  var cont=Object.keys(P.raw).filter(function(id){var v=+P.raw[id];return v>2&&v<95&&P.done.indexOf(id)<0&&document.querySelector("main > section#"+CSS.escape(id))}).sort(function(a,b){return P.raw[b]-P.raw[a]}).slice(0,3);
  if(cont.length){h+='<section class="av-sec"><div class="av-sec-h"><div><span class="av-k">Tu cuaderno</span><h2 class="av-h">Continúa leyendo</h2></div></div><div class="av-cont">'+cont.map(function(id){var p=Math.round(P.raw[id]);return'<a href="#/'+esc(id)+'"><strong>'+esc(titleOf(id))+'</strong><div class="av-bar"><i style="width:'+p+'%"></i></div><small>'+p+'% read</small></a>'}).join("")+'</div></section>'}
  /* series */
  if(series.length){h+='<section class="av-sec"><div class="av-sec-h"><div><span class="av-k">Recorridos completos</span><h2 class="av-h">Series</h2></div><a href="#/series">Ver todas →</a></div><div class="av-series">';
    series.forEach(function(c){var t=(c.querySelector("h2")||{}).textContent||"Serie",svg=c.querySelector(".sr-cover svg"),cnt=c.querySelector(".sr-cover b"),tag=c.querySelector(".sr-tag"),p=c.querySelector(".sr-body p"),meta=c.querySelector(".sr-meta"),cov=c.querySelector(".sr-cover"),bg=cov?getComputedStyle(cov).backgroundImage:"";
      var lessons=document.querySelectorAll("#gts-lessons a.ap-lesson").length,readN=document.querySelectorAll("#gts-lessons a.ap-lesson.is-read").length;
      var extra=/gametheory/.test(c.getAttribute("href"))&&lessons?(readN?" · "+readN+" de "+lessons+" leídas":""):"";
      h+='<a class="av-scard" href="'+esc(c.getAttribute("href"))+'"><span class="av-scover"'+(bg&&bg!=="none"?' style="background-image:'+esc(bg)+'"':'')+'>'+(svg?svg.outerHTML:"")+(cnt?'<b class="av-badge">'+esc(cnt.textContent)+'</b>':'')+'</span><span class="av-sbody">'+(tag?'<span class="av-tag">'+esc(tag.textContent)+'</span>':'')+'<h3>'+esc(t.trim())+'</h3>'+(p?'<p>'+esc(p.textContent.trim())+'</p>':'')+(meta?'<span class="av-meta">'+esc(meta.textContent.trim()+extra)+'</span>':'')+'<span class="av-cta">Entrar en la serie →</span></span></a>'});
    h+='</div></section>'}
  /* all articles */
  var counts={};arts.forEach(function(a){a.topics.forEach(function(t){counts[t]=(counts[t]||0)+1})});
  h+='<section class="av-sec"><div class="av-sec-h"><div><span class="av-k">Biblioteca</span><h2 class="av-h">Todos los artículos</h2></div></div><div class="av-tools"><label class="av-search"><span class="av-sicon" aria-hidden="true"></span><input id="av-q" type="search" placeholder="Search by title, topic or words…" aria-label="Buscar artículos" autocomplete="off"></label><div class="av-chips" role="group" aria-label="Filtrar por temática"><button type="button" class="av-chip" data-t="" aria-pressed="true">Todas <em>'+arts.length+'</em></button>'+TOPICS.filter(function(T){return counts[T[0]]}).map(function(T){return'<button type="button" class="av-chip" data-t="'+T[0]+'" aria-pressed="false" style="--c:'+T[2]+'"><i></i>'+T[1]+' <em>'+counts[T[0]]+'</em></button>'}).join("")+'</div></div><p class="av-count" id="av-count" aria-live="polite"></p><div class="av-grid" id="av-grid">';
  arts.forEach(function(a){var T=TC[a.topics[0]]||TOPICS[5],pct=P.pct(a.id),time=rtime(a.id,a.rt);
    h+='<a class="av-card" href="'+esc(a.href)+'" data-topics="'+a.topics.join(" ")+'" data-s="'+esc(norm(a.title+" "+a.kicker+" "+a.desc+" "+a.topics.join(" ")))+'" style="--c:'+T[2]+'"><span class="av-cover">'+(a.img?'<img alt="" loading="lazy" src="'+a.img+'">':(subIcon(a.kicker)||icon(T[0])))+(time?'<b class="av-badge">◷ '+esc(time)+'</b>':'')+(pct>=95?'<b class="av-done">✓ Leído</b>':'')+'</span><span class="av-cbody"><span class="av-tags">'+a.topics.map(function(t){var X=TC[t]||T;return'<span class="av-tag" style="--c:'+X[2]+'">'+esc(X[1])+'</span>'}).join('')+'</span><h3>'+esc(a.title)+'</h3>'+(a.desc?'<p>'+esc(a.desc)+'</p>':'')+(pct>2&&pct<95?'<div class="av-bar"><i style="width:'+Math.round(pct)+'%"></i></div>':'')+'<span class="av-cta">'+(pct>2&&pct<95?'Continuar · '+Math.round(pct)+' %':'Leer artículo')+' →</span></span></a>'});
  h+='</div><div class="av-empty" id="av-empty" hidden>Ningún artículo coincide con tu búsqueda.</div><div class="av-foot"><span>El avance se guarda solo en este navegador.</span>'+(document.getElementById("reading-reset-all")?'<button type="button" id="av-reset">Reiniciar progreso</button>':'')+'</div></section>';
  root.innerHTML=h;
  var q=document.getElementById("av-q");q.value=STATE.q;q.addEventListener("input",function(){STATE.q=q.value;filter()});
  root.querySelectorAll(".av-chip").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.t===STATE.topic?"true":"false");b.addEventListener("click",function(){STATE.topic=b.dataset.t;root.querySelectorAll(".av-chip").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});filter()})});
  var r=document.getElementById("av-reset");r&&r.addEventListener("click",function(){document.getElementById("reading-reset-all").click();setTimeout(render,50)});
  filter();
}
function filter(){
  var q=norm(STATE.q.trim()),n=0,cards=document.querySelectorAll("#av-grid .av-card");
  cards.forEach(function(c){var ok=(!STATE.topic||(" "+c.dataset.topics+" ").indexOf(" "+STATE.topic+" ")>-1)&&(!q||c.dataset.s.indexOf(q)>-1);c.hidden=!ok;ok&&n++});
  var e=document.getElementById("av-empty");e&&(e.hidden=n>0);
  var ct=document.getElementById("av-count");ct&&(ct.textContent=(STATE.topic||q)?n+(n===1?" artículo":" artículos")+" encontrados":"")
  ct&&(ct.hidden=!(STATE.topic||q));
}
function onRoute(){if(/^#\/articulos\b/.test(location.hash))setTimeout(render,80)}
document.readyState==="complete"?(render(),onRoute()):addEventListener("load",function(){render();onRoute()});
addEventListener("hashchange",onRoute);
}()