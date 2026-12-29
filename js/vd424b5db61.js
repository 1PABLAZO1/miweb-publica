!function(){
var root=document.getElementById("ap-root");if(!root||root.dataset.ready)return;root.dataset.ready="1";
var K={guia:{label:"Guía",plural:"Guías",color:"#a65320"},libro:{label:"Libro",plural:"Libros",color:"#8a6a2f"},serie:{label:"Serie",plural:"Series",color:"#3f5f73"}};
var COLS=[
 {kind:"guia",eyebrow:"Apuntes propios",title:"Mis guías",desc:"Lo que he escrito yo: herramientas con método para argumentar, negociar, hablar en público, contar historias y trabajar con IA.",items:["falacias","negociacion","oratoria","storytelling","ia-peticiones"]},
 {kind:"libro",eyebrow:"Resúmenes de lectura",title:"Libros",desc:"Lo que me llevo de cada libro, capítulo a capítulo.",items:["libro-hcgb","libro-wnf","libro-carnegie","libro-hablar-dummies","libro-arte-hablar","libro-leyes"],link:{href:"#/libros",label:"Ver la estantería →"}},
 {kind:"serie",eyebrow:"Cursos seguidos",title:"Series",desc:"Cursos completos, con apuntes y lectura crítica de cada clase.",items:["gametheory-serie","predictive-history"]}
];
var INFO={
 falacias:{meta:"20 fallacies",tags:["Pensamiento crítico"],desc:"Una lista de bolsillo para detectar argumentos que suenan bien pero están mal construidos, con un ejemplo de cada falacia."},
 negociacion:{meta:"Curso de negociación",tags:["Negociación","Comunicación"],desc:"La diferencia entre posiciones e intereses y cómo añadir dimensiones para que ganen las dos partes."},
 oratoria:{meta:"8 técnicas",tags:["Oratoria","Comunicación"],desc:"Ocho técnicas sacadas de analizar discursos y convertidas en ejercicios, con un plan de cuatro semanas."},
 storytelling:{meta:"3 steps · 7 plots",tags:["Comunicación","Marketing"],desc:"Desafío, elección y resultado: cómo recortar una historia, los siete argumentos de Booker y cómo adaptarla a cada formato digital."},
 "ia-peticiones":{meta:"5 ingredients",tags:["Inteligencia artificial"],desc:"Los cinco ingredientes para pedirle bien las cosas a una IA, una plantilla para copiar y cómo comprobar la respuesta."},
 "libro-wnf":{meta:"16 lecturas · 2 h 22 min",tags:["Economía","Historia"],desc:"Acemoglu y Robinson capítulo a capítulo: por qué unos países son ricos y otros pobres."},
 "libro-hcgb":{meta:"20 lecturas · 2 h 16 min",tags:["Economía","Deuda"],desc:"Ray Dalio capítulo a capítulo: cómo se endeudan los países hasta que su Gobierno y su banco central «quiebran»."},
 "libro-carnegie":{meta:"31 lecturas · 2 h 11 min",tags:["Comunicación","Relaciones"],desc:"El clásico de Dale Carnegie regla a regla: caer bien, convencer sin discutir y corregir sin herir."},
 "libro-hablar-dummies":{meta:"13 lecturas · 1 h 13 min",tags:["Oratoria","Comunicación"],desc:"La guía de José María Palomares: mensaje, público, voz, diapositivas, estructura y miedo escénico."},
 "libro-arte-hablar":{meta:"15 lecturas · 1 h 1 min",tags:["Oratoria","Comunicación"],desc:"El manual de Fernando Miralles parte a parte: un solo mensaje, historias, cuerpo, voz, público y método ANSVA."},
 "libro-leyes":{meta:"19 lecturas · 9 h 40 min",tags:["Psicología","Comunicación"],desc:"The Laws of Human Nature, de Robert Greene: un resumen por capítulo con el ejemplo del libro y la parte práctica."},
 "gametheory-serie":{title:"Game Theory",tags:["Teoría de juegos","Geopolítica"],desc:"Las 29 clases del curso de Predictive History: la política internacional leída como un tablero de decisiones, con apuntes y lectura crítica de cada clase."},
 "predictive-history":{title:"Predictive History",meta:"Índice del proyecto",tags:["Historia","Geopolítica"],desc:"Por dónde empezar con el proyecto que reúne la serie Game Theory, y qué libros y referencias lo acompañan."}
};
function q(e){return String(e).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function S(e){return String(e).toLocaleLowerCase("es").normalize("NFD").replace(/[̀-ͯ]/g,"")}
function E(n,a,b){return n+" "+(n===1?a:b)}
function L(id){return document.querySelector("main > section#"+id)}
function H(id){var h=document.querySelector("main > section#"+id+" h1");return h?h.textContent.replace(/\s+/g," ").trim():""}
function A(k,d){try{return JSON.parse(localStorage.getItem(k)||"")||d}catch(e){return d}}
var RTm=(window.RT&&RT.min)||{},fmt=(window.RT&&RT.fmt)||function(m){return m+" min"};
var PC={};document.querySelectorAll('#home a[href^="#/"]').forEach(function(a){var im=a.querySelector("img"),id=a.getAttribute("href").replace(/^#\//,"");if(im&&im.getAttribute("src")&&!PC[id])PC[id]=im.getAttribute("src")});
var LES=[];for(var n=1;n<=29;n++){var lid=n===2?"gametheory2-apuntes":"gametheory"+n;if(!L(lid))continue;var t=H(lid),m=t.match(/«([^»]+)»/);LES.push({n:n,id:lid,title:m?m[1]:(t||"Clase "+n)})}
var ALL=[];
COLS.forEach(function(c){c.list=c.items.filter(L).map(function(id){var i=INFO[id]||{},it={id:id,kind:c.kind,title:H(id)||i.title||id,desc:i.desc||"",tags:i.tags||[],meta:i.meta||"",cover:PC[id]||({"negociacion":"../img/c561a604a99f985c.webp","oratoria":"../img/5dab081537d71cdf.webp","storytelling":"../img/53ad0c665e57a0e6.webp","ia-peticiones":"../img/7ce07dfa3c288a2b.webp","falacias":"../img/439beac724230ed5.webp"})[id]||"",minutes:c.kind==="guia"?(RTm[id]||0):0};
  if(i.title&&c.kind==="serie")it.title=i.title;
  if(id==="gametheory-serie"){it.meta=E(LES.length,"clase","clases");it.lessons=LES}
  it.search=S([it.title,it.desc,it.tags.join(" "),K[c.kind].label,K[c.kind].plural,it.meta,c.eyebrow,it.lessons?it.lessons.map(function(l){return "clase "+l.n+" "+l.title}).join(" "):""].join(" "));
  ALL.push(it);return it})});
var nK={};ALL.forEach(function(it){nK[it.kind]=(nK[it.kind]||0)+1});
root.innerHTML='<ul class="ap-stats" aria-label="Summary"><li><b>'+(nK.guia||0)+'</b>guías propias</li><li><b>'+(nK.libro||0)+'</b>libros resumidos</li><li><b>'+(nK.serie||0)+'</b>'+((nK.serie||0)===1?"serie":"series")+'</li></ul>'
 +'<div class="ap-resume" hidden></div>'
 +'<div class="ap-tools"><label class="ap-search"><i aria-hidden="true"></i><input id="ap-q" type="search" placeholder="Buscar guías, libros o clases…" aria-label="Buscar en los apuntes" autocomplete="off"></label><div class="ap-chips" role="group" aria-label="Filtrar por tipo"></div></div>'
 +'<p class="ap-count" aria-live="polite"></p><div class="apx-body"></div>'
 +'<p class="ap-empty" hidden>No hay apuntes que coincidan con tu búsqueda.<button type="button" class="ap-reset">Ver todos</button></p>'
 +'<aside class="ap-more"><p><strong>¿Buscas ver cómo se relacionan?</strong> El mapa agrupa las lecturas por temas y muestra qué ideas conectan unas con otras.</p><a href="#/mapa-conocimiento">Abrir el Mapa del conocimiento →</a></aside>';
var chips=root.querySelector(".ap-chips"),body=root.querySelector(".apx-body"),count=root.querySelector(".ap-count"),empty=root.querySelector(".ap-empty"),resume=root.querySelector(".ap-resume"),inp=root.querySelector("#ap-q"),st={q:"",kind:"todo"};
chips.innerHTML=[{id:"todo",label:"Todo",n:ALL.length}].concat(Object.keys(K).map(function(k){return{id:k,label:K[k].plural,color:K[k].color,n:nK[k]||0}})).map(function(c){return'<button type="button" class="ap-chip" data-kind="'+c.id+'" aria-pressed="'+(c.id===st.kind)+'"'+(c.color?' style="--c:'+c.color+'"':"")+'>'+(c.color?"<i></i>":"")+q(c.label)+' <span>'+c.n+'</span></button>'}).join("");
function isRead(id,P,R){return R.indexOf(id)>-1||(P[id]||0)>=95}
function card(it,P,R){
 var k=K[it.kind],p=P[it.id]||0,done=isRead(it.id,P,R),meta=[],row=it.kind!=="guia",state="";
 if(it.minutes)meta.push("<span>◷ "+q(fmt(it.minutes))+"</span>");
 if(it.meta)meta.push("<span>"+q(it.meta)+"</span>");
 if(it.lessons){var r=it.lessons.filter(function(l){return isRead(l.id,P,R)}).length;if(r)meta.push('<span class="apx-prog">'+r+" de "+it.lessons.length+" leídas</span>");p=it.lessons.length?Math.round(100*r/it.lessons.length):0;done=r&&r===it.lessons.length}
 if(it.kind==="guia")state=it.cover?'<span class="apx-state"><span class="apx-sm-hide">Guía </span>terminada</span>':'<span class="apx-state is-draft">En desarrollo</span>';
 if(done)state='<span class="apx-state is-read">✓ Leído</span>';
 var cov='<span class="apx-cover"'+(it.cover?"":' data-empty="1"')+'>'+(it.cover?'<img alt="" loading="lazy" decoding="async" src="'+it.cover+'">':'<b aria-hidden="true">'+q(it.title.charAt(0))+"</b>")+(row?"":state)+"</span>";
 return '<a class="apx-card'+(row?" apx-card--row":" apx-card--poster")+(done?" is-read":"")+'" href="#/'+encodeURIComponent(it.id)+'" data-id="'+it.id+'" style="--c:'+k.color+'">'+cov
  +'<span class="apx-text"><span class="apx-kicker">'+q(k.label)+'</span>'+(row?state:"")+"<h3>"+q(it.title)+"</h3><p>"+q(it.desc)+"</p>"
  +(it.tags.length?'<span class="apx-tags">'+it.tags.map(function(t){return'<span class="apx-tag">'+q(t)+"</span>"}).join("")+"</span>":"")
  +'<span class="apx-meta">'+meta.join("")+'<span class="apx-open">'+(it.lessons?"Ver la serie":"Abrir")+' <span aria-hidden="true">→</span></span></span></span>'
  +(p>0&&p<95?'<span class="apx-bar" role="img" aria-label="'+p+'% read"><i style="width:'+p+'%"></i></span>':"")+"</a>"}
function render(){
 var P=A("cuaderno-abierto-reading-v1",{}),R=A("cuaderno-abierto-read-v1",[]);if(!Array.isArray(R))R=[];
 body.innerHTML=COLS.filter(function(c){return c.list.length}).map(function(c){
  return '<section class="apx-sec apx-sec--'+c.kind+'" data-kind="'+c.kind+'" style="--c:'+K[c.kind].color+'" aria-labelledby="apx-h-'+c.kind+'"><header class="apx-head"><span class="apx-eyebrow">'+q(c.eyebrow)+'</span><h2 id="apx-h-'+c.kind+'">'+q(c.title)+'</h2><span class="apx-n"></span><p>'+q(c.desc)+(c.link?' <a class="apx-collink" href="'+c.link.href+'">'+q(c.link.label)+"</a>":"")+"</p></header>"
   +'<div class="apx-grid apx-grid--'+c.kind+'">'+c.list.map(function(it){return card(it,P,R)}).join("")+"</div></section>"}).join("");
 filter();
 var cand=ALL.map(function(it){return{id:it.id,title:it.title}}).concat(LES.map(function(l){return{id:l.id,title:"Game Theory · Clase "+l.n+": "+l.title}})).filter(function(a){var v=P[a.id]||0;return v>2&&v<95}).sort(function(a,b){return(P["_updated_"+b.id]||0)-(P["_updated_"+a.id]||0)});
 if(!cand.length){resume.hidden=true;return}
 resume.hidden=false;resume.innerHTML='<span>Continúa donde lo dejaste</span><a href="#/'+encodeURIComponent(cand[0].id)+'">'+q(cand[0].title)+"</a><small>"+P[cand[0].id]+"% read</small>"}
function filter(){
 var qq=S(st.q.trim()),tot=0;
 COLS.forEach(function(c){var sec=body.querySelector('.apx-sec[data-kind="'+c.kind+'"]');if(!sec)return;var on=st.kind==="todo"||st.kind===c.kind,n=0;
  c.list.forEach(function(it){var el=sec.querySelector('.apx-card[data-id="'+it.id+'"]'),ok=on&&(!qq||it.search.indexOf(qq)>-1);if(el)el.hidden=!ok;if(ok)n++});
  sec.hidden=!n;sec.querySelector(".apx-n").textContent=c.kind==="guia"?E(n,"guía","guías"):c.kind==="libro"?E(n,"libro","libros"):E(n,"serie","series");tot+=n});
 empty.hidden=tot>0;count.textContent=tot>0?(qq||st.kind!=="todo"?E(tot,"resultado","resultados"):""):"Sin resultados";
 chips.querySelectorAll(".ap-chip").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-kind")===st.kind?"true":"false")})}
inp.addEventListener("input",function(){st.q=inp.value;filter()});
chips.addEventListener("click",function(e){var b=e.target.closest(".ap-chip");if(b){st.kind=b.getAttribute("data-kind");filter()}});
root.addEventListener("click",function(e){if(e.target.closest(".ap-reset")){st.q="";st.kind="todo";inp.value="";filter();inp.focus()}});
addEventListener("hashchange",function(){if(/^#\/apuntes\/?$/.test(location.hash))setTimeout(render,60)});
render()}()