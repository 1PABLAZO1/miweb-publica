
/* v33 · Biblioteca, buscador, mapa, «Sobre el proyecto», inventario, índice, rutas y enlaces que dejaban la portada a la vista */
(function(){
 "use strict";
 var RM=matchMedia("(prefers-reduced-motion: reduce)");
 var body=document.body,main=document.querySelector("main");if(!main)return;
 var ART={};try{ART=JSON.parse(document.getElementById("v33-art").textContent)}catch(e){}
 var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
 var IC={
  lib:SV('<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16.5 4.6 3.8 1 -3.9 14.6-3.8-1"/>'),
  map:SV('<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  about:SV('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6"/>'),
  index:SV('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'),
  route:SV('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>'),
  explore:SV('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  search:SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  link:SV('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  warn:SV('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>')
 };
 function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function clean(t){return String(t||"").replace(/\s+/g," ").trim()}
 function fmt(m){m=Math.round(m);if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return r?h+" h "+r+" min":h+" h"}
 function mins(id){return window.RT&&RT.min?(+RT.min[id]||0):0}
 function idOf(a){return decodeURIComponent((a.getAttribute("href")||"").replace(/^#\/?/,"").split("#")[0])}
 function slug(t){return clean(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
 function vis(sel,root){return [].slice.call((root||document).querySelectorAll(sel))}

 /* Progreso guardado en este navegador (las mismas claves de siempre) */
 function readSet(){var a=[],o={};try{a=JSON.parse(localStorage.getItem("cuaderno-abierto-read-v1")||"[]");if(!Array.isArray(a))a=[]}catch(e){}try{o=JSON.parse(localStorage.getItem("cuaderno-abierto-reading-v1")||"{}")||{}}catch(e){}return function(id){return a.indexOf(id)>-1||(+o[id]||0)>=95}}

 /* ---------- Lector: dentro de <main> para que la navegación lo oculte y lo muestre como al resto ---------- */
 var reader=document.getElementById("fase45-reader"),content=document.getElementById("fase45-content");
 if(reader&&reader.parentNode!==main)main.appendChild(reader);
 var back=document.getElementById("fase45-back");
 if(back){back.textContent="← Volver a la biblioteca";back.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();location.hash="#/articulos"},true)}

 /* ---------- Portada pequeña común ---------- */
 function crumbs(list){return list.map(function(c,i){return(i?'<span aria-hidden="true">/</span>':"")+(c[0]?'<a href="'+c[0]+'">'+esc(c[1])+"</a>":'<span aria-current="page">'+esc(c[1])+"</span>")}).join("")}
 function stats(list){return list.filter(function(s){return s&&s[1]!==""&&s[1]!=null}).map(function(s){return "<div><dt>"+esc(s[0])+"</dt><dd>"+(s[2]?"<small>"+esc(s[2])+"</small>":"")+esc(s[1])+(s[3]?"<small>"+esc(s[3])+"</small>":"")+"</dd></div>"}).join("")}
 function cover(o){
  var hd=document.createElement("header");hd.className="v33-cover";
  var art=o.art&&ART[o.art]?'<figure class="v33-art"><span class="v33-art-frame"><img src="'+ART[o.art]+'" alt="" decoding="async"></span></figure>':"";
  hd.innerHTML='<div class="v33-cover-in"><nav class="v33-crumbs" aria-label="Ruta de navegación">'+crumbs(o.crumbs)+'</nav>'+
   '<div class="v33-cover-grid'+(art?"":" v33-noart")+'"><div class="v33-cover-text">'+
   '<p class="v33-kicker"><span class="v33-pill">'+(o.icon||"")+esc(o.pill)+'</span>'+(o.sub?'<span class="v33-sub">'+esc(o.sub)+"</span>":"")+'</p>'+
   '<span class="v33-slot-t"></span><span class="v33-slot-l"></span>'+
   '<dl class="v33-stats">'+stats(o.stats||[])+'</dl>'+
   '<div class="v33-tools">'+(o.tools||"")+'</div>'+(o.quick||"")+
   '</div>'+art+'</div></div>';
  var st=hd.querySelector(".v33-slot-t"),sl=hd.querySelector(".v33-slot-l");
  if(o.h1){var h=o.h1;h.classList.add("v33-title");if(clean(h.textContent).length>22)h.classList.add("v33-long");st.parentNode.replaceChild(h,st)}else st.remove();
  if(o.lede){var l=o.lede;if(l.tagName!=="P"){var p=document.createElement("p");p.innerHTML=l.innerHTML;l.setAttribute("data-v33-hide","");l=p}l.classList.add("v33-lede");sl.parentNode.replaceChild(l,sl)}else sl.remove();
  return hd;
 }
 var SEARCH_BTN='<button type="button" class="v33-btn" data-v28-search>'+IC.search+'Buscar en Contraluz <kbd>Ctrl K</kbd></button>';
 var QUICK='<nav class="v33-quick" aria-label="Otras formas de explorar"><span>Otras formas de explorar</span>'+
  '<a href="#/indice-contenidos">'+IC.index+'Índice de contenidos</a><a href="#/rutas-aprendizaje">'+IC.route+'Rutas de aprendizaje</a><a href="#/mapa-conocimiento">'+IC.map+'Mapa del conocimiento</a><a href="#/explorar">'+IC.explore+'Explorar todo</a><a href="#/linea-tiempo">'+IC.route+'Línea del tiempo</a><a href="#/glosario">'+IC.index+'Glosario</a></nav>';
 function placeShare(host){
  var sh=document.getElementById("article-share");if(!sh)return;
  if(host){var slot=host.querySelector(".v33-tools");if(slot&&sh.parentNode!==slot)slot.insertBefore(sh,slot.firstChild)}
  else if(sh.closest(".v33-cover"))main.insertBefore(sh,main.firstChild);
 }
 function enter(el){if(RM.matches)return;el.classList.remove("v33-enter");void el.offsetWidth;el.classList.add("v33-enter")}

 /* ---------- Biblioteca (#/articulos) ---------- */
 function buildLibrary(sec){
  if(sec.querySelector(":scope>.v33-cover"))return true;
  var st=sec.querySelector("#art-v11 .av-stats");if(!st)return false;
  var bs=vis("span",st).map(function(s){var b=s.querySelector("b");return[clean(s.textContent.replace(b?b.textContent:"","")),b?clean(b.textContent):""]});
  var total=0,missing=0;vis("#av-grid .av-card",sec).forEach(function(a){var m=mins(idOf(a));if(m)total+=m;else missing++});
  var S=bs.map(function(x){var t=x[0];return[t.charAt(0).toUpperCase()+t.slice(1),x[1]]}).slice(0,2);
  if(total)S.push(["Lectura total",fmt(total),missing?"más de ":""]);
  var hd=cover({crumbs:[["#/","Contraluz"],[null,"Biblioteca"]],icon:IC.lib,pill:"Biblioteca",sub:"El archivo completo",
   h1:sec.querySelector(".page-intro h1"),lede:sec.querySelector(".page-intro p"),stats:S,tools:SEARCH_BTN,quick:QUICK,art:"biblioteca"});
  sec.insertBefore(hd,sec.firstChild);return true;
 }
 /* ---------- Mapa del conocimiento ---------- */
 function buildMap(sec){
  if(sec.querySelector(":scope>.v33-cover"))return true;
  var root=sec.querySelector(".knowledge-map-page");if(!root||!root.querySelector(".km-card"))return false;
  var fn=clean((root.querySelector(".map-footnote")||{}).textContent),g=function(re){var m=fn.match(re);return m?m[1]:""};
  var hd=cover({crumbs:[["#/","Contraluz"],["#/articulos","Biblioteca"],[null,"Mapa del conocimiento"]],icon:IC.map,pill:"Mapa",sub:"Cómo se conectan las ideas",
   h1:root.querySelector(":scope>h1"),lede:root.querySelector(":scope>.lead"),
   stats:[["Países despejados","–"],["Ciudades encendidas","–"],["Caminos descubiertos","–"]],
   tools:'<a class="v33-btn" href="#/rutas-aprendizaje">'+IC.route+'Rutas de aprendizaje</a><button type="button" class="v33-btn v33-ghost" data-v33-scroll=".km-listbox">Ver en lista</button>',art:"mapa"});
  sec.insertBefore(hd,sec.firstChild);return true;
 }
 /* ---------- Sobre el proyecto ---------- */
 var WAYS=[["Índice","#/indice-contenidos",IC.index],["Mapa de conocimiento","#/mapa-conocimiento",IC.map],["Rutas de aprendizaje","#/rutas-aprendizaje",IC.route],["Lecturas relacionadas","#/articulos",IC.link],["Buscador",null,IC.search]];
 function aboutParts(){
  var p=(PAGES||[]).find(function(x){return x.id==="sobre-cuaderno-abierto"});if(!p)return null;
  var d=document.createElement("div");d.innerHTML=p.html;
  var items=vis("ul li",d).map(function(li){var s=li.querySelector("strong");var k=s?clean(s.textContent).replace(/:$/,""):"";return[k,clean(li.textContent.replace(s?s.textContent:"",""))]});
  var hs=vis("h2",d),start=hs.filter(function(h){return /empezar/i.test(h.textContent)})[0],sp=start&&start.nextElementSibling;
  var how=hs.filter(function(h){return /recorrerlo/i.test(h.textContent)})[0];
  return{items:items,how:how?clean(how.textContent):"Cómo recorrerlo",start:start?clean(start.textContent):"",startP:sp?clean(sp.textContent):"",links:vis(".about-links a",d).map(function(a){return[a.getAttribute("href"),clean(a.textContent)]})};
 }
 function ways(items){
  return '<ul class="v33-ways">'+items.map(function(it,i){
   var w=WAYS.filter(function(x){return x[0].toLowerCase()===it[0].toLowerCase()})[0]||[it[0],"#/articulos",IC.link];
   var inner='<span class="v33-ic">'+w[2]+'</span><strong>'+esc(it[0])+'</strong><small>'+esc(it[1])+'</small><span class="v33-arr" aria-hidden="true">→</span>';
   return '<li class="v33-in" style="--v33-i:'+i+'">'+(w[1]?'<a href="'+w[1]+'">'+inner+"</a>":'<button type="button" data-v28-search>'+inner+"</button>")+"</li>"}).join("")+"</ul>";
 }
 function buildAbout(sec){
  var ab=sec.querySelector(".about-panel");
  if(!sec.querySelector(":scope>.v33-cover")){
   var nArt="45";
   var nGt=vis("main>section[id]").filter(function(s){return /^gametheory(\d+|2-apuntes)$/.test(s.id)&&s.id!=="gametheory2"}).length;
   var nBk=vis("#libros .bk-book[href]").length;
   var hd=cover({crumbs:[["#/","Contraluz"],[null,"Sobre el proyecto"]],icon:IC.about,pill:"El proyecto",sub:"Apuntes y lectura crítica",
    h1:sec.querySelector(".page-intro h1"),lede:sec.querySelector(".page-intro p"),
    stats:[["Artículos",nArt],["Clases de Game Theory",nGt?String(nGt):""],["Libros",nBk?String(nBk):""]],tools:SEARCH_BTN,art:"sobre"});
   sec.insertBefore(hd,sec.firstChild);
  }
  if(ab&&!sec.querySelector(".v33-about")&&PAGES){
   var P=aboutParts();
   var wrap=document.createElement("div");wrap.className="v33-wrap";
   var txt=document.createElement("div");txt.className="v33-about-text";
   vis(":scope>*",ab).forEach(function(n){txt.appendChild(n.cloneNode(true))});
   ab.style.display="none";
   var right=P&&P.items.length?'<div><span class="v33-eyebrow">Guía de lectura</span><h2 class="v33-h2" style="margin-bottom:20px!important">'+esc(P.how)+'</h2>'+ways(P.items)+'</div>':"";
   wrap.innerHTML='<div class="v33-about"><div class="v33-in"><span class="v33-eyebrow">El proyecto</span><h2 class="v33-h2" style="margin-bottom:22px!important">Qué es Contraluz</h2></div>'+right+'</div>';
   wrap.querySelector(".v33-about>div").appendChild(txt);
   if(P&&P.start){
    var acts=P.links.map(function(l,i){return '<a class="v33-btn'+(i?" v33-ghost":"")+'" href="'+esc(l[0])+'">'+esc(l[1])+"</a>"}).join("");
    var box=document.createElement("section");box.className="v33-start v33-in";box.style.setProperty("--v33-i","6");box.setAttribute("aria-label",P.start);
    box.innerHTML='<div><span class="v33-eyebrow">Primera visita</span><h2>'+esc(P.start)+'</h2><p>'+esc(P.startP)+'</p></div><div class="v33-start-actions">'+acts+'</div><p class="v33-start-more"><a href="#/sobre-cuaderno-abierto">Leer la presentación completa →</a></p>';
    wrap.appendChild(box);
   }
   ab.parentNode.insertBefore(wrap,ab);
  }
  return true;
 }

 /* ---------- Inventario: usa la misma página de artículo de la fase 3 ---------- */
 var prevExtra=window.V30_EXTRA;
 window.V30_EXTRA=function(id){return id==="inventario-editorial"||(typeof prevExtra==="function"&&prevExtra(id))};
 function fixInventory(sec){
  var hero=sec.querySelector(":scope>.v30-hero");if(!hero||hero.dataset.v33)return;
  hero.dataset.v33="1";
  var c=hero.querySelector(".v30-crumbs");if(c)c.innerHTML='<a href="#/">Contraluz</a><span aria-hidden="true">/</span><a href="#/sobre">El proyecto</a><span aria-hidden="true">/</span><span aria-current="page">Inventario</span>';
  var k=hero.querySelector(".v30-kicker");if(k)k.innerHTML='<a href="#/sobre">'+IC.about+'El proyecto</a><span class="v30-sub">Control editorial</span>';
 }

 /* ---------- Páginas del lector ---------- */
 var PAGES=null;
 function setReadMarks(list){var R=readSet();vis(".index-entry",list).forEach(function(e){if(R(idOf(e))&&!e.querySelector(".read-mark")){var s=document.createElement("span");s.className="read-mark";s.textContent="✓ LEÍDO";e.appendChild(s)}})}
 function decorateIndex(page){
  var list=page.querySelector("#index-list"),cats=page.querySelector("#index-categories");if(!list)return;
  var counts=null;
  function deco(){
   var es=vis(".index-entry",list);
   if(!counts&&es.length&&cats&&cats.querySelector(".index-category.active")&&/^Todas/.test(clean(cats.querySelector(".index-category.active").textContent))&&!clean((page.querySelector("#index-filter")||{}).value)){
    counts={};es.forEach(function(e){var c=clean((e.querySelector("small")||{}).textContent);counts[c]=(counts[c]||0)+1});
    vis(".index-category",cats).forEach(function(b){if(b.querySelector("i"))return;var t=clean(b.textContent),n=t==="Todas"?es.length:counts[t]||0;var i=document.createElement("i");i.textContent=n;b.appendChild(i)});
    var dl=page.closest("section").querySelector(".v33-stats");if(dl)dl.innerHTML=stats([["Contenidos",String(es.length)],["Categorías",String(Object.keys(counts).length)]]);
   }
   es.forEach(function(e){
    if(e.dataset.v33)return;e.dataset.v33="1";
    e.setAttribute("data-v33c",slug((e.querySelector("small")||{}).textContent));
    var m=mins(idOf(e)),f=document.createElement("span");f.className="v33-foot";f.innerHTML="Abrir →"+(m?"<em>◷ "+esc(fmt(m))+"</em>":"");e.appendChild(f);
   });
   setReadMarks(list);
  }
  new MutationObserver(deco).observe(list,{childList:true});deco();
 }
 function decorateRoutes(page){
  var R=readSet(),all={},done={};
  vis(".route-card",page).forEach(function(card,ci){
   vis("ol li",card).forEach(function(li){if(!li.querySelector("a"))li.remove()});
   var lis=vis("ol li",card),n=0,next=null;
   lis.forEach(function(li){var id=idOf(li.querySelector("a"));all[id]=1;if(R(id)){li.classList.add("is-read");n++;done[id]=1}else if(!next){next=li}});
   if(next)next.classList.add("is-next");
   var k=card.querySelector(".route-kicker");
   var top=document.createElement("div");top.className="v33-rtop";top.innerHTML='<span class="v33-rnum">'+(ci<9?"0":"")+(ci+1)+"</span>";
   if(k)top.appendChild(k);card.insertBefore(top,card.firstChild);
   var pr=document.createElement("div");pr.className="v33-rprog";pr.innerHTML='<span aria-hidden="true"><i style="width:'+(lis.length?Math.round(n/lis.length*100):0)+'%"></i></span><b>'+n+" de "+lis.length+" leídas</b>";
   var ol=card.querySelector("ol");ol&&card.insertBefore(pr,ol);
   var btn=card.querySelector(".route-start");
   if(btn){if(n===lis.length&&n){card.classList.add("is-done");btn.textContent="Recorrido completado ✓"}else if(n&&next){btn.href=next.querySelector("a").getAttribute("href");btn.textContent="Continuar recorrido →"}}
   card.classList.add("v33-in");card.style.setProperty("--v33-i",ci);
  });
  return{routes:vis(".route-card",page).length,total:Object.keys(all).length,read:Object.keys(done).length};
 }
 function fillExplorer(page){
  var res=page.querySelector("#explorer-results"),inp=page.querySelector("#explorer-search"),sel=page.querySelector("#explorer-category"),cnt=page.querySelector("#explorer-count");
  if(!res||res.dataset.v33)return 0;res.dataset.v33="1";
  var D=[];try{D=__SX()}catch(e){}
  D=D.filter(function(x){return x.id!=="home"});
  var cs={};D.forEach(function(x){cs[x.category]=1});Object.keys(cs).sort().forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=c;sel.appendChild(o)});
  function draw(){
   var q=inp.value.toLowerCase().trim(),c=sel.value;
   var L=D.filter(function(x){return(!c||x.category===c)&&(!q||(x.title+" "+x.text).toLowerCase().indexOf(q)>-1)});
   cnt.textContent=L.length+" de "+D.length+" páginas";
   res.innerHTML=L.map(function(x){var m=x.minutes||mins(x.id);return '<a class="explorer-card" href="#/'+esc(x.id)+'"><span>'+esc(x.category)+(m?" · "+esc(fmt(m)):"")+'</span><h2>'+esc(x.title)+'</h2><p>'+esc(x.text.slice(0,180))+(x.text.length>180?"…":"")+'</p><b>Leer →</b></a>'}).join("")||"<p>No hay resultados. Prueba otra búsqueda.</p>";
  }
  inp.addEventListener("input",draw);sel.addEventListener("change",draw);draw();
  return{n:D.length,c:Object.keys(cs).length};
 }
 var READER_PAGES={
  "indice-contenidos":{icon:IC.index,pill:"Índice",art:"indice",crumbs:[["#/","Contraluz"],["#/articulos","Biblioteca"]],hero:".index-hero"},
  "rutas-aprendizaje":{icon:IC.route,pill:"Rutas",art:"rutas",crumbs:[["#/","Contraluz"],["#/articulos","Biblioteca"]],hero:".routes-hero"},
  "sobre-cuaderno-abierto":{icon:IC.about,pill:"El proyecto",art:"sobre",crumbs:[["#/","Contraluz"],["#/sobre","Sobre el proyecto"]],hero:null},
  "explorar":{icon:IC.explore,pill:"Explorar",art:"mapa",crumbs:[["#/","Contraluz"],["#/articulos","Biblioteca"]],hero:".article-hero"}
 };
 function missingHTML(id){
  return '<header class="index-hero"><h1>Esta lectura no está disponible</h1><p>El enlace apunta a una página que no está incluida en esta versión de Contraluz. Puedes buscarla o volver a la biblioteca.</p></header>'+
   '<div class="v33-missing"><div class="v33-missing-grid">'+
   '<a class="explorer-card" href="#/articulos"><span>Biblioteca</span><h2>Todos los artículos</h2><p>El archivo completo, con filtros por tema.</p><b>Abrir →</b></a>'+
   '<a class="explorer-card" href="#/indice-contenidos"><span>Índice</span><h2>Índice de contenidos</h2><p>Todo lo publicado, en una sola lista.</p><b>Abrir →</b></a>'+
   '<a class="explorer-card" href="#/"><span>Inicio</span><h2>Volver a la portada</h2><p>Las lecturas destacadas y las últimas publicadas.</p><b>Abrir →</b></a>'+
   '</div></div>';
 }
 function showReader(id,p){
  vis(":scope>section",main).forEach(function(s){s.hidden=s!==reader});
  reader.hidden=false;
  var cfg=p?READER_PAGES[id]:{icon:IC.warn,pill:"Página no disponible",crumbs:[["#/","Contraluz"]],hero:".index-hero"};
  reader.classList.remove("v33-reader","v33-generic","v33-enter");
  content.innerHTML=p?p.html:missingHTML(id);
  var h1=content.querySelector("h1");
  document.title=(h1?clean(h1.textContent):(p&&p.title)||"Página no disponible")+" | Contraluz";
  if(!cfg){reader.classList.add("v33-generic");body.classList.remove("v33-on");placeShare(null);return}
  reader.classList.add("v33-reader");body.classList.add("v33-on");
  var hero=cfg.hero?content.querySelector(cfg.hero):null,root=hero||content;
  var eb=root.querySelector(".eyebrow,:scope>span"),lede=root.querySelector("p.lead")||(hero?hero.querySelector("p"):null);
  if(!hero){var ey=content.querySelector("p.eyebrow");ey&&ey.setAttribute("data-v33-hide","");lede=content.querySelector("p.lead")}
  var title=h1?clean(h1.textContent):"";
  var o={crumbs:cfg.crumbs.concat([[null,title]]),icon:cfg.icon,pill:cfg.pill,sub:eb?clean(eb.textContent):"",h1:h1,lede:lede,art:cfg.art,stats:[]};
  if(o.sub&&o.sub.toLowerCase().indexOf(o.pill.toLowerCase())>-1&&o.sub.length<8)o.sub="";
  if(id==="sobre-cuaderno-abierto"){o.tools=SEARCH_BTN}
  if(id==="indice-contenidos"){o.tools=SEARCH_BTN}
  var hd=cover(o);
  if(id==="sobre-cuaderno-abierto"){var pr=document.createElement("div");pr.className="v33-prose";while(content.firstChild)pr.appendChild(content.firstChild);content.appendChild(pr)}
  if(id==="explorar"){var ex=document.createElement("div");ex.className="v33-explore";while(content.firstChild)ex.appendChild(content.firstChild);content.appendChild(ex)}
  content.insertBefore(hd,content.firstChild);
  if(id==="rutas-aprendizaje"){var r=decorateRoutes(content);hd.querySelector(".v33-stats").innerHTML=stats([["Recorridos",String(r.routes)],["Lecturas",String(r.total)],["Leídas",String(r.read),"","de "+r.total]])}
  if(id==="explorar"){var e=fillExplorer(content);if(e)hd.querySelector(".v33-stats").innerHTML=stats([["Páginas",String(e.n)],["Temas",String(e.c)]])}
  if(id==="indice-contenidos")decorateIndex(content);
  placeShare(hd);
 }

 /* ---------- Navegación: rutas que antes dejaban la portada a la vista ---------- */
 var ALIAS={"":"home","home":"home","inventario":"inventario-editorial","internacional":"geopolitica","libros-notion":"libros","dalio-original":"dalio"};
 function isSec(id){var s=id&&document.getElementById(id);return !!(s&&s.parentNode===main&&s.tagName==="SECTION"&&s!==reader)}
 function target(r){if(ALIAS.hasOwnProperty(r))return ALIAS[r];if(/^dalio-parte-\d+$/.test(r))return"dalio";return r}
 var synth=false,lastRoute=null;
 function fire(){synth=true;try{dispatchEvent(new HashChangeEvent("hashchange"))}finally{synth=false}}
 function route(initial){
  var h=location.hash||"";
  if(h&&!/^#\//.test(h)){var a=decodeURIComponent(h.slice(1));if(a!=="related-reading"&&isSec(a)){history.replaceState(null,"","#/"+a);fire()}return}
  var r=decodeURIComponent(h.replace(/^#\/?/,"").split("?")[0]);
  var k=r.indexOf("#");
  if(k>-1){var base=r.slice(0,k),anc=r.slice(k+1);history.replaceState(null,"","#/"+base);fire();setTimeout(function(){var t=document.getElementById(anc);t&&t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})},700);return}
  r=r.replace(/\/$/,"");
  var cta=document.getElementById("biblioteca-fase45");if(cta)cta.hidden=false;
  if(isSec(target(r))){if(!reader.hidden&&reader.dataset.v33route){reader.hidden=true}reader.dataset.v33route="";lastRoute=r;return}
  if(!PAGES)return;
  var p=PAGES.find(function(x){return x.id===r&&x.html});
  var same=lastRoute===r&&!reader.hidden;
  if(!same){showReader(r,p);reader.dataset.v33route=r;if(!initial)window.scrollTo({top:0,left:0,behavior:"instant"});enter(reader)}
  lastRoute=r;
  if(initial&&r==="indice-contenidos")fire();
 }
 addEventListener("hashchange",function(){if(!synth)route(false)});

 /* ---------- Páginas de <main> ---------- */
 var BUILD={"articulos":buildLibrary,"mapa-conocimiento":buildMap,"sobre":buildAbout};
 var lastId=null;
 function current(){return vis(":scope>section[id]",main).filter(function(s){return !s.hidden&&s.id!=="related-reading"})[0]||null}
 function run(){
  var sec=current();if(!sec)return;
  if(sec===reader){lastId=null;if(reader.classList.contains("v33-reader"))placeShare(reader.querySelector(".v33-cover"));return}
  if(sec.id==="inventario-editorial"){fixInventory(sec)}
  var b=BUILD[sec.id];
  vis(":scope>section.v33-page",main).forEach(function(s){if(s!==sec)s.classList.remove("v33-page")});
  if(!b){body.classList.remove("v33-on");placeShare(null);lastId=null;return}
  sec.classList.add("v33-page");body.classList.add("v33-on");
  if(!b(sec))return;
  placeShare(sec.querySelector(":scope>.v33-cover"));
  if(lastId!==sec.id){lastId=sec.id;enter(sec)}
 }
 document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-v33-scroll]");if(!b)return;var t=document.querySelector(".v33-page "+b.getAttribute("data-v33-scroll"));t&&t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})});
 addEventListener("hashchange",function(){run();[120,320,700,1500].forEach(function(t){setTimeout(run,t)})});
 (window.fase45PagesReady||Promise.resolve([])).then(function(P){PAGES=P||[];route(true);setTimeout(run,300)});
 run();setTimeout(run,400);setTimeout(run,1300);setTimeout(run,3000);
})();

/* v33 · Buscador: fragmentos limpios y coincidencias resaltadas */
window.V33H=function(text,terms){
 var esc=function(t){return String(t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
 var ts=(terms||[]).filter(function(t){return t&&t.length>1}).map(function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")});
 if(!ts.length)return esc(text);
 var re=new RegExp("("+ts.join("|")+")","gi");
 return String(text).split(re).map(function(part,i){return i%2?"<mark>"+esc(part)+"</mark>":esc(part)}).join("");
};
window.V33S=function(text,terms){
 text=String(text||"");var low=text.toLocaleLowerCase("es"),idx=-1;
 (terms||[]).forEach(function(t){var i=low.indexOf(t);if(i>-1&&(idx<0||i<idx))idx=i});
 var start=0,end=Math.min(text.length,160);
 if(idx>-1){start=Math.max(0,idx-70);end=Math.min(text.length,idx+130)}
 if(start>0){var sp=text.indexOf(" ",start);if(sp>-1&&sp<idx)start=sp+1}
 if(end<text.length){var sp2=text.lastIndexOf(" ",end);if(sp2>start+40)end=sp2}
 return(start>0?"…":"")+V33H(text.slice(start,end),terms)+(end<text.length?"…":"");
};

