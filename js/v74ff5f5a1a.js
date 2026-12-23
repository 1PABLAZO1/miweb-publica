
/* v32 · Series y libros: portadas, índice visual de capítulos, progreso y anterior/siguiente */
(function(){
 "use strict";
 var RM=matchMedia("(prefers-reduced-motion: reduce)");
 var body=document.body,main=document.querySelector("main");
 var ART={};try{var aj=document.getElementById("v32-art");if(aj)ART=JSON.parse(aj.textContent)}catch(e){}
 var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
 var IC={
  serie:SV('<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>'),
  libro:SV('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="M8.5 7.5h7"/>'),
  historia:SV('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7.5h8M8 10.5h5"/>'),
  grid:SV('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
  ext:SV('<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>'),
  apuntes:SV('<path d="M6 3.5h10a2.5 2.5 0 0 1 2.5 2.5v14H8.5A2.5 2.5 0 0 1 6 17.5z"/><path d="M6 17.5A2.5 2.5 0 0 1 8.5 15h10M10 8h5M10 11h3"/>'),
  play:SV('<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>')
 };
 function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function clean(t){return String(t||"").replace(/\s+/g," ").trim()}
 function pad(n){return(n<10?"0":"")+n}
 function fmt(m){m=Math.round(m);if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return r?h+" h "+r+" min":h+" h"}
 function mins(id){return window.RT&&RT.min?(+RT.min[id]||0):0}
 function idOf(a){return decodeURIComponent((a.getAttribute("href")||"").replace(/^#\/?/,"").split("#")[0])}
 function $(id){var s=document.getElementById(id);return s&&s.matches("main>section")?s:null}
 function vis(sel,root){return [].slice.call((root||document).querySelectorAll(sel))}

 /* ---------- Progreso guardado en este navegador (las mismas claves de siempre) ---------- */
 var R={arr:[],obj:{}};
 function load(){
  try{R.arr=JSON.parse(localStorage.getItem("cuaderno-abierto-read-v1")||"[]");if(!Array.isArray(R.arr))R.arr=[]}catch(e){R.arr=[]}
  try{R.obj=JSON.parse(localStorage.getItem("cuaderno-abierto-reading-v1")||"{}")||{}}catch(e){R.obj={}}
 }
 function st(id){var p=Math.max(0,Math.min(100,Math.round(+R.obj[id]||0))),read=R.arr.indexOf(id)>-1||p>=95;return{read:read,p:read?100:p,going:!read&&p>=5}}
 function count(list){return list.filter(function(x){return st(x.id).read}).length}
 function firstOpen(list){for(var i=0;i<list.length;i++)if(!st(list[i].id).read)return list[i];return null}

 /* ---------- Series y libros ---------- */
 var GT_IDS=["gametheory1","gametheory2-apuntes"];for(var g=3;g<=29;g++)GT_IDS.push("gametheory"+g);
 var GT_ALT={"gametheory":1,"gametheory2":2};
 var GT=null;
 function gtList(){
  if(GT)return GT;
  GT=GT_IDS.map(function(id,i){
   var s=$(id),h=s&&s.querySelector("h1"),t=h?clean(h.textContent):"",m=t.match(/«([^»]+)»/);
   if(!m){var tile=document.querySelector('.ap-lesson[href="#/'+id+'"] span');t=tile?clean(tile.textContent):t}else t=m[1];
   return{id:id,n:i+1,label:String(i+1),title:t||("Clase "+(i+1)),min:mins(id)};
  }).filter(function(x){return $(x.id)});
  return GT;
 }
 var BOOK_UNIT={"libro-leyes":["capítulo","Capítulos"]};
 var AUTHOR={"libro-hcgb": "Ray Dalio", "libro-wnf": "Acemoglu y Robinson", "libro-carnegie": "Dale Carnegie", "libro-hablar-dummies": "José María Palomares", "libro-arte-hablar": "Fernando Miralles", "libro-leyes": "Robert Greene"};
 var BOOKS={};
 function bookList(b){
  if(BOOKS[b])return BOOKS[b];
  var L=[].slice.call(document.querySelectorAll("#"+b+" .bk-chap[data-id]")).map(function(a,i){
   var n=clean((a.querySelector("b")||{}).textContent),t=clean((a.querySelector(".bk-chap-t")||{}).textContent),sm=clean((a.querySelector("small")||{}).textContent);
   return{id:a.getAttribute("data-id"),n:i+1,label:/^\d+$/.test(n)?n:"Intro",title:t,sub:sm,min:mins(a.getAttribute("data-id"))};
  }).filter(function(x){return $(x.id)});
  if(L.length)BOOKS[b]=L;return L;
 }
 function bookTitle(b){var s=$(b),h=s&&s.querySelector("h1");return h?clean(h.textContent):b}
 function shelf(){
  return vis("#libros .bk-book[href]").map(function(a,i){var id=idOf(a);return{id:id,n:i+1,label:String(i+1),title:clean((a.querySelector("h3")||{}).textContent),kick:clean((a.querySelector(".bk-bk")||{}).textContent),min:mins(id)}}).filter(function(x){return $(x.id)});
 }
 function bookOf(id){var r=null;Object.keys(BOOK_UNIT).forEach(function(b){if(!r&&bookList(b).some(function(x){return x.id===id}))r=b});return r}

 /* Contexto de una lección o capítulo */
 function ctx(id){
  var L,i;
  if(GT_IDS.indexOf(id)>-1||GT_ALT[id]){
   L=gtList();var n=GT_ALT[id]||GT_IDS.indexOf(id)+1;i=n-1;
   return{kind:"gt",id:id,list:L,i:i,hub:"gametheory-serie",hubName:"Game Theory",unit:"clase",units:"clases",
    crumbs:[["#/","Contraluz"],["#/series","Series"],["#/gametheory-serie","Game Theory"],[null,"Clase "+n]],
    pill:[IC.serie,"Serie · Game Theory","#/gametheory-serie"],sub:"Clase "+n+" de "+L.length};
  }
  var b=bookOf(id);
  if(b){
   L=bookList(b);i=L.map(function(x){return x.id}).indexOf(id);var s=$(id);
   var last=s&&s.querySelector(".bk-crumb>span:last-child"),k=s&&s.querySelector(".bk-kicker");
   return{kind:"book",id:id,book:b,list:L,i:i,hub:b,hubName:bookTitle(b),unit:BOOK_UNIT[b][0],units:BOOK_UNIT[b][1].toLowerCase(),
    crumbs:[["#/","Contraluz"],["#/libros","Libros"],["#/"+b,bookTitle(b)],[null,last?clean(last.textContent):L[i].title]],
    pill:[IC.libro,"Libro","#/"+b],sub:k?clean(k.textContent):""};
  }
  if(id==="libro-hablar-dummies"||id==="carnegie"){
   L=shelf();i=L.map(function(x){return x.id}).indexOf(id);if(i<0)return null;
   var s2=$(id),k2=s2&&s2.querySelector(".bk-kicker"),sub=k2?clean(k2.textContent).split("·").slice(1).join("·").trim():"";
   return{kind:"single",id:id,list:L,i:i,hub:"libros",hubName:"Libros",unit:"libro",units:"libros",keepHero:id==="carnegie",
    crumbs:[["#/","Contraluz"],["#/libros","Libros"],[null,L[i].title]],pill:[IC.libro,"Libro","#/libros"],sub:sub};
  }
  return null;
 }

 function crumbs(list){return list.map(function(c,i){return(i?'<span aria-hidden="true">/</span>':"")+(c[0]?'<a href="'+c[0]+'">'+esc(c[1])+"</a>":'<span aria-current="page">'+esc(c[1])+"</span>")}).join("")}
 function jumpBtn(target,label){return '<button type="button" class="v32-btn v32-ghost" data-v32-jump="'+esc(target)+'">'+IC.grid+esc(label)+"</button>"}

 /* ---------- Página de lección o capítulo ---------- */
 function rail(sec,c){
  var hero=sec.querySelector(":scope>.v30-hero .v30-hero-in");if(!hero||c.kind==="single"||c.list.length<2)return;
  var nav=hero.querySelector(".v32-rail");
  var items=c.list.map(function(x,i){
   var s=st(x.id),cls=(i===c.i?"is-current":"")+(s.read?" is-read":s.going?" is-prog":"");
   var name=(c.kind==="gt"?"Clase "+x.n:(x.label==="Intro"?"Introducción":(c.unit.charAt(0).toUpperCase()+c.unit.slice(1))+" "+x.label))+": "+x.title;
   return '<li><a class="'+cls.trim()+'" href="#/'+esc(x.id)+'" title="'+esc(name)+'"'+(i===c.i?' aria-current="page"':"")+' style="--p:'+s.p+'%"><span class="v32-rail-n">'+esc(x.label==="Intro"?"":x.label)+'</span><span class="v32-rail-t">'+esc(x.title)+'</span><span class="v32-vh">'+esc(" · "+name+(s.read?" (leída)":""))+"</span></a></li>";
  }).join("");
  var done=count(c.list),pc=Math.round(done/c.list.length*100);
  var label=c.kind==="gt"?"Clase <b>"+(c.i+1)+"</b> de "+c.list.length:"Lectura <b>"+(c.i+1)+"</b> de "+c.list.length;
  var html='<div class="v32-rail-top"><span class="v32-rail-k">'+label+'</span><span class="v32-rail-p">'+done+" de "+c.list.length+" "+(c.kind==="gt"?"leídas":"leídos")+" · "+pc+' %</span><a class="v32-rail-all" href="#/'+esc(c.hub)+'">'+IC.grid+'Ver índice</a></div><ol class="v32-rail-list">'+items+'</ol><div class="v32-rail-bar" aria-hidden="true"><i style="width:'+pc+'%"></i></div>';
  if(!nav){
   nav=document.createElement("nav");nav.className="v32-rail"+(c.list.length<=8||c.kind==="book"?" v32-rail-wide":"");nav.setAttribute("aria-label",c.kind==="gt"?"Clases de Game Theory":"Índice del libro");
   var tools=hero.querySelector(".v30-tools");tools?hero.insertBefore(nav,tools):hero.appendChild(nav);
  }
  if(nav.dataset.sig!==html){nav.dataset.sig=html;nav.innerHTML=html;center(nav)}
 }
 function center(nav){var l=nav.querySelector(".v32-rail-list"),a=l&&l.querySelector("[aria-current]");if(l&&a&&l.scrollWidth>l.clientWidth+4)l.scrollLeft=Math.max(0,a.offsetLeft-l.clientWidth/2+a.offsetWidth/2)}
 function pgItem(x,c,dir){
  if(!x)return '<span class="v32-pg '+dir+' is-empty" aria-hidden="true"></span>';
  var s=st(x.id),U=c.unit.charAt(0).toUpperCase()+c.unit.slice(1);
  var k=dir==="prev"?'<span aria-hidden="true">←</span> '+U+" anterior":U+' siguiente <span aria-hidden="true">→</span>';
  var num=c.kind==="single"?"":(x.label==="Intro"?"Intro":pad(+x.label));
  var meta=[];if(x.min)meta.push("◷ "+fmt(x.min));if(s.read)meta.push("Leída");else if(s.going)meta.push("En curso · "+s.p+" %");
  return '<a class="v32-pg '+dir+'" href="#/'+esc(x.id)+'" rel="'+dir+'"><span class="v32-pg-k">'+k+'</span>'+(num?'<span class="v32-pg-n">'+esc(num)+"</span>":"")+"<strong>"+esc(x.title)+"</strong>"+(meta.length?"<small>"+esc(meta.join(" · "))+"</small>":"")+"</a>";
 }
 function pager(sec,c){
  var layout=sec.querySelector(":scope>.reader-layout");if(!layout)return;
  var done=count(c.list);
  var up='<a class="v32-pg up" href="#/'+esc(c.hub)+'"><span class="v32-pg-ic">'+IC.grid+'</span><span class="v32-pg-k">'+(c.kind==="single"?"Estantería":c.kind==="gt"?"Índice de la serie":"Índice del libro")+"</span><strong>"+esc(c.kind==="single"?"Todos los libros":c.hubName)+"</strong><small>"+done+" de "+c.list.length+" "+esc(c.units)+" "+(c.kind==="gt"?"leídas":"leídos")+"</small></a>";
  var html='<div class="v32-pager-in">'+pgItem(c.list[c.i-1],c,"prev")+up+pgItem(c.list[c.i+1],c,"next")+"</div>";
  var nav=sec.querySelector(":scope>.v32-pager");
  if(!nav){nav=document.createElement("nav");nav.className="v32-pager";nav.setAttribute("aria-label",c.kind==="gt"?"Clase anterior y siguiente":c.kind==="single"?"Libro anterior y siguiente":"Capítulo anterior y siguiente")}
  if(layout.nextElementSibling!==nav)layout.after(nav);
  if(nav.dataset.sig!==html){nav.dataset.sig=html;nav.innerHTML=html}
 }
 /* Listas numeradas partidas en varios bloques (1. 1. 1.): se continúa la numeración */
 function fixOl(sec){
  vis(".v30-body ol:not([data-v32-ol])",sec).forEach(function(ol){
   ol.dataset.v32Ol="1";var pr=ol.previousElementSibling;if(pr&&pr.tagName==="OL")return;
   var n=ol.children.length,el=ol.nextElementSibling;
   while(el&&el.tagName==="OL"&&!el.hasAttribute("start")){el.dataset.v32Ol="1";el.setAttribute("start",n+1);n+=el.children.length;el=el.nextElementSibling}
  });
 }
 function lesson(sec){
  var c=ctx(sec.id);if(!c)return false;
  var hero=sec.querySelector(":scope>.v30-hero");if(!hero)return false;
  sec.classList.add("v32","v32-lesson");sec.dataset.v32Kind=c.kind;
  if(!hero.dataset.v32&&!c.keepHero){
   var cr=hero.querySelector(".v30-crumbs");cr&&(cr.innerHTML=crumbs(c.crumbs));
   var k=hero.querySelector(".v30-kicker");
   if(k)k.innerHTML='<a href="'+c.pill[2]+'">'+c.pill[0]+esc(c.pill[1])+"</a>"+(c.sub?'<span class="v30-sub">'+esc(c.sub)+"</span>":"");
   hero.dataset.v32="1";
  }
  rail(sec,c);pager(sec,c);fixOl(sec);
  return true;
 }

 /* ---------- Portadas de las páginas índice ---------- */
 function stat(dt,dd,key){return '<div><dt>'+esc(dt)+'</dt><dd'+(key?' data-v32-stat="'+key+'"':"")+">"+dd+"</dd></div>"}
 function cover(sec,o){
  var cv=document.createElement("header");cv.className="v32-cover";
  var art=o.art||"";
  cv.innerHTML='<div class="v31-cover-in"><nav class="v31-crumbs" aria-label="Ruta de navegación">'+crumbs(o.crumbs)+'</nav><div class="v31-cover-grid"><div class="v31-cover-text"><p class="v31-kicker"><span class="v31-pill">'+o.pill[0]+esc(o.pill[1])+"</span>"+(o.sub?'<span class="v31-sub">'+esc(o.sub)+"</span>":"")+'</p><i data-slot="h"></i><i data-slot="l"></i><dl class="v31-stats">'+o.stats.join("")+'</dl><div class="v32-prog-slot"></div><div class="v31-tools"></div></div>'+art+"</div></div>";
  var h=cv.querySelector('[data-slot="h"]'),l=cv.querySelector('[data-slot="l"]');
  if(o.h1){o.h1.classList.add("v31-title");h.replaceWith(o.h1)}else h.remove();
  if(o.lede){o.lede.classList.add("v31-lede");l.replaceWith(o.lede)}else l.remove();
  var ps=cv.querySelector(".v32-prog-slot");if(o.prog){ps.replaceWith(o.prog);o.prog.classList.add("v32-prog")}else ps.remove();
  var tl=cv.querySelector(".v31-tools");(o.tools||[]).forEach(function(n){typeof n==="string"?tl.insertAdjacentHTML("beforeend",n):tl.appendChild(n)});
  sec.insertBefore(cv,sec.firstChild);
  sec.classList.add("v31-topic","v32","v32-hub");
  return cv;
 }
 function artImg(key,badge,cls){if(key==="apuntes"&&!ART.apuntes){try{ART.apuntes=JSON.parse(document.getElementById("v33-art").textContent).sobre}catch(e){}}return ART[key]?'<figure class="v31-art'+(cls?" "+cls:"")+'"><span class="v31-art-frame"><img src="'+ART[key]+'" alt="" decoding="async"></span>'+(badge?'<span class="v32-art-badge">'+esc(badge)+"</span>":"")+"</figure>":""}
 var BC=["var(--ed-accent-deep)","var(--ed-teal-deep)","#2b2420","#8a6a2f"];
 function bookCover(id,i,big){
  var a=document.querySelector('#libros .bk-book[href="#/'+id+'"]'),t=a?clean((a.querySelector("h3")||{}).textContent):bookTitle(id),k=a?clean((a.querySelector(".bk-bk")||{}).textContent):"Libro";
  return '<span class="v32-bc'+(big?" v32-bc-big":"")+'" aria-hidden="true" style="--bc:'+BC[i%BC.length]+'"><span class="v32-bc-k">'+esc(k)+'</span><span class="v32-bc-t">'+esc(t)+"</span>"+(AUTHOR[id]?'<span class="v32-bc-a">'+esc(AUTHOR[id])+"</span>":'<span class="v32-bc-a"></span>')+"</span>";
 }
 function hide(n){n&&(n.hidden=true,n.classList.add("v32-off"))}
 function idxHead(eyebrow,title,note,search){
  var d=document.createElement("div");d.className="v32-idx-head";
  d.innerHTML='<div class="v32-idx-t"><span class="v32-eyebrow">'+esc(eyebrow)+'</span><h2 class="v32-h2">'+esc(title)+"</h2>"+(note?'<p class="v32-note">'+esc(note)+"</p>":"")+'</div><div class="v32-idx-s"></div><ul class="v32-legend" aria-label="Leyenda"><li><i class="read"></i>Leída</li><li><i class="next"></i>Siguiente</li><li><i class="prog"></i>En curso</li></ul>';
  if(search)d.querySelector(".v32-idx-s").appendChild(search);else d.querySelector(".v32-idx-s").remove();
  return d;
 }
 function gtTotal(){return gtList().reduce(function(a,x){return a+(x.min||0)},0)}
 function lessonsBtn(){return jumpBtn(".hub-slot[data-hub=gt]","Ver las "+gtList().length+" clases")}

 var HUB={
  "gametheory-serie":function(sec){
   var rc=sec.querySelector(".reader-content");if(!rc||!rc.querySelector("#gts-lessons .ap-lesson"))return false;
   var h1=rc.querySelector(".gts-head h1"),lede=rc.querySelector(".gts-head .lead"),kick=clean((rc.querySelector(".gts-kicker")||{}).textContent).split("·");
   var L=gtList(),badge=clean((rc.querySelector(".gts-cover b")||{}).textContent)||L.length+" clases";
   var tools=[];var act=rc.querySelector(".gts-actions");if(act)tools.push(act);tools.push(jumpBtn("#gts-lessons","Ver las "+L.length+" clases"));
   cover(sec,{crumbs:[["#/","Contraluz"],["#/series","Series"],[null,"Game Theory"]],pill:[IC.serie,clean(kick[0])||"Serie"],sub:clean(kick[1]),h1:h1,lede:lede,
    stats:[stat("Clases",String(L.length)),stat("Lectura",fmt(gtTotal())),stat("Leídas","0 <small>de "+L.length+"</small>","gt")],
    prog:rc.querySelector(".gts-progress"),tools:tools,art:artImg("gametheory",badge)});
   /* Presentación del curso */
   var ab=document.createElement("div");ab.className="v32-about";
   var tag=rc.querySelector(".gts-tag"),ttl=rc.querySelector(".gts-hero-title"),txt=rc.querySelector(".gts-text");
   ab.innerHTML='<div class="v32-about-h"></div><div class="v32-about-b"></div>';
   if(tag){tag.classList.add("v32-eyebrow");ab.firstChild.appendChild(tag)}if(ttl){ttl.classList.add("v32-about-title");ab.firstChild.appendChild(ttl)}if(txt)ab.lastChild.appendChild(txt);
   rc.insertBefore(ab,rc.firstChild);
   ["gt-breadcrumb","gts-head","gts-hero"].forEach(function(c){hide(rc.querySelector("."+c))});
   /* Índice */
   var slot=rc.querySelector("#gts-lessons"),p=slot&&slot.querySelector(":scope>p"),tl=rc.querySelector(".gts-tools");
   var note=p?clean(p.textContent.replace(/Ver la serie\s*→?/,"")):"";
   var hh=idxHead("Índice de clases",clean((slot.querySelector("h2")||{}).textContent)||"Clase a clase",note,tl);
   slot.parentNode.insertBefore(hh,slot);
   return true;
  },
  "apuntes":function(sec){
   var land=sec.querySelector(".topic-landing.ap"),head=land&&land.querySelector(".ap-head"),root=land&&land.querySelector("#ap-root");
   if(!head||!root||!root.querySelector(".apx-card"))return false;
   var h1=head.querySelector("h1"),lede=head.querySelector(":scope>p"),ey=clean((head.querySelector(".eyebrow")||{}).textContent);
   var stats=vis(".ap-stats li",root).map(function(li){var b=li.querySelector("b"),n=b?clean(b.textContent):"",t=clean(li.textContent.replace(n,""));return stat(t.charAt(0).toUpperCase()+t.slice(1),n)});
   var art=artImg("apuntes");if(!art&&!document.getElementById("v33-art"))return false;
   cover(sec,{crumbs:[["#/","Contraluz"],[null,"Guías"]],pill:[IC.apuntes,ey||"Estudio y lecturas"],h1:h1,lede:lede,stats:stats,
    tools:[jumpBtn(".ap-tools","Ver los apuntes")],art:art});
   hide(land.querySelector(".topic-back"));hide(head);hide(root.querySelector(".ap-stats"));
   var PC={};document.querySelectorAll('#home a[href^="#/"]').forEach(function(a){var im=a.querySelector("img"),id=a.getAttribute("href").replace(/^#\//,"");if(im&&im.getAttribute("src")&&!PC[id])PC[id]=im.getAttribute("src")});
   var SVI=function(d){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+d+'</svg>'};
   var KI={guia:SVI('<path d="M8.2 4h8a2 2 0 0 1 2 2v13H10a2 2 0 0 1-2-2z"/><path d="M8.2 17A2 2 0 0 1 10 15h8.2M11 8h4M11 11h2.5"/>'),
    libro:SVI('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>'),
    estudio:SVI('<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6 11.2V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.8"/>'),
    serie:SVI('<path d="M12 3 21 8l-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/>')};
   vis(".ap-grid",root).forEach(function(g){var kind=(g.closest(".ap-col")||{}).getAttribute&&g.closest(".ap-col").getAttribute("data-kind")||"guia",n=0;
    [].slice.call(g.children).forEach(function(c){if(!c.classList.contains("ap-card"))return;if(!c.classList.contains("is-wide"))n++;if(c.querySelector(":scope>.ap-cover"))return;
     var id=c.getAttribute("data-id"),cv=document.createElement("span");cv.className="ap-cover";cv.setAttribute("aria-hidden","true");
     cv.innerHTML=PC[id]?'<img alt="" loading="lazy" src="'+PC[id]+'">':(KI[kind]||KI.guia);
     var meta=c.querySelector(".ap-meta"),t=meta&&[].slice.call(meta.children).filter(function(x){return /^◷/.test(clean(x.textContent))})[0];
     if(t){var bd=document.createElement("b");bd.className="ap-badge";bd.textContent=clean(t.textContent);cv.appendChild(bd);t.hidden=true}
     c.insertBefore(cv,c.firstChild)});
    g.setAttribute("data-cols",n&&n%3===0?"3":n%2===0?"2":"3")});
   vis(".ap-lessons-wrap",root).forEach(function(w){w.classList.add("hub-slot","hub-lessons","v32-slot-plain");w.setAttribute("data-hub","gt")});
   return true;
  },
  "series":function(sec){
   var rc=sec.querySelector(".reader-content");if(!rc||!rc.querySelector(".sr-grid"))return false;
   var h1=rc.querySelector(".sr-head h1"),lede=rc.querySelector(".sr-head .lead"),L=gtList();
   var n=rc.querySelectorAll(".sr-grid .sr-card:not(.sr-soon)").length;
   cover(sec,{crumbs:[["#/","Contraluz"],[null,"Series"]],pill:[IC.serie,clean((rc.querySelector(".sr-kicker")||{}).textContent)||"Colecciones"],h1:h1,lede:lede,
    stats:[stat(n===1?"Serie":"Series",String(n)),stat("Clases",String(L.length)),stat("Lectura",fmt(gtTotal()))],tools:[lessonsBtn()],art:artImg("series")});
   hide(rc.querySelector(".sr-breadcrumb"));hide(rc.querySelector(".sr-head"));
   var gt=rc.querySelector('.sr-card[href="#/gametheory-serie"]');
   if(gt){
    var cv=gt.querySelector(".sr-cover");if(cv&&ART.gametheory&&!cv.querySelector("img"))cv.insertAdjacentHTML("afterbegin",'<img src="'+ART.gametheory+'" alt="" decoding="async">');
    var b=gt.querySelector(".sr-body");if(b&&!b.querySelector(".v32-sr-prog")){var m=b.querySelector(".sr-meta");var pr=document.createElement("span");pr.className="v32-sr-prog";pr.setAttribute("data-v32-gtprog","");m?m.after(pr):b.appendChild(pr)}
    gt.classList.add("v32-sr-lead");
   }
   var slot=rc.querySelector('.hub-slot[data-hub="gt"]');
   if(slot){var hh=idxHead("Índice de clases","Game Theory, clase a clase","",null);hh.classList.add("v32-idx-head-mini");slot.parentNode.insertBefore(hh,slot);slot.classList.add("v32-slot-plain")}
   /* Otras colecciones */
   var more=[["predictive-history",IC.historia],["libros",IC.libro]].filter(function(x){return $(x[0])}).map(function(x){
    var s=$(x[0]),t=clean((s.querySelector("h1")||{}).textContent),d=s.querySelector(".page-intro>p,.hub-hero .lead,.lead");d=d?clean(d.textContent).split(/(?<=\.)\s/)[0]:"";
    return '<li><a href="#/'+x[0]+'"><span class="v31-more-row"><span class="v31-more-ic">'+x[1]+'</span></span><strong>'+esc(t)+"</strong>"+(d?'<span class="v31-more-d">'+esc(d)+"</span>":"")+'<span class="v31-more-c"><span class="v31-arr" aria-hidden="true">→</span></span></a></li>';
   }).join("");
   if(more){var nav=document.createElement("nav");nav.className="v31-more v32-more";nav.setAttribute("aria-labelledby","v32-more-series");nav.innerHTML='<div class="v31-more-head"><div><span class="v31-eyebrow">Para seguir</span><h2 id="v32-more-series">Otras colecciones</h2></div></div><ul>'+more+"</ul>";var hm=rc.querySelector(".hub-more");hm?rc.insertBefore(nav,hm):rc.appendChild(nav)}
   return true;
  },
  "predictive-history":function(sec){
   var rc=sec.querySelector(".reader-content"),pi=rc&&rc.querySelector(".page-intro");if(!pi)return false;
   var h1=pi.querySelector("h1"),lede=pi.querySelector(":scope>p"),ey=clean((pi.querySelector(".eyebrow")||{}).textContent).split("·"),L=gtList();
   var inner=rc.querySelector(".article-body .article-body")||rc.querySelector(".article-body");
   var links=vis("p>a.ph-cta",inner),tools=[];
   links.forEach(function(a){
    var ext=a.target==="_blank",p=a.parentNode;
    a.classList.add("v32-btn");if(ext){a.classList.add("v32-ghost");a.textContent=clean(a.textContent).replace(/\s*↗$/,"");a.insertAdjacentHTML("beforeend",IC.ext)}else{a.classList.add("v32-primary");a.textContent=clean(a.textContent).replace(/\s*→$/,"");a.insertAdjacentHTML("beforeend",' <span aria-hidden="true">→</span>')}
    tools.push(a);if(p&&!clean(p.textContent))hide(p);
   });
   cover(sec,{crumbs:[["#/","Contraluz"],["#/historia","Historia"],[null,clean(h1&&h1.textContent)]],pill:[IC.historia,clean(ey[0])||"Historia"],sub:clean(ey[1]),h1:h1,lede:lede,
    stats:[stat("Serie","Game Theory"),stat("Clases",String(L.length)),stat("Leídas","0 <small>de "+L.length+"</small>","gt")],tools:tools,art:artImg("predictive")});
   hide(pi);
   /* Tarjeta de la serie */
   var gs=$("gametheory-serie"),gl=gs&&gs.querySelector(".lead");
   var f=document.createElement("a");f.className="v32-feature";f.href="#/gametheory-serie";
   f.innerHTML=(ART.gametheory?'<span class="v32-feature-m"><img src="'+ART.gametheory+'" alt="" decoding="async"></span>':"")+'<span class="v32-feature-b"><span class="v32-eyebrow">Serie · '+L.length+' clases</span><strong>Game Theory</strong>'+(gl?"<span class=\"v32-feature-d\">"+esc(clean(gl.textContent))+"</span>":"")+'<span class="v32-sr-prog" data-v32-gtprog></span><span class="v32-feature-go" data-v32-gtcta>Entrar en la serie <span aria-hidden="true">→</span></span></span>';
   var anchor=inner.querySelector(".route-back");anchor?inner.insertBefore(f,anchor):inner.appendChild(f);
   var rb=inner.querySelector(".route-back"),bl=rc.querySelector(".back-library");
   if(rb||bl){var row=document.createElement("p");row.className="v32-backrow";rb&&row.appendChild(rb);bl&&bl.firstElementChild&&row.appendChild(bl.firstElementChild);bl&&hide(bl);inner.appendChild(row)}
   return true;
  },
  "libros":function(sec){
   var rc=sec.querySelector(".reader-content");if(!rc||!rc.querySelector(".bk-shelf .bk-book"))return false;
   var h1=rc.querySelector(".hub-hero h1"),lede=rc.querySelector(".hub-hero .lead"),k=clean((rc.querySelector(".hub-hero .bk-kicker")||{}).textContent).split("·");
   var books=shelf(),all=[];books.forEach(function(b){var ch=bookList(b.id);all=all.concat(ch.length?ch:[b])});
   var tot=all.reduce(function(a,x){return a+(x.min||0)},0);
   var prog=document.createElement("div");prog.className="v32-shelf-prog";prog.innerHTML='<div><i data-v32-shelfbar></i></div><small data-v32-shelftxt></small>';
   cover(sec,{crumbs:[["#/","Contraluz"],["#/apuntes","Guías"],[null,clean(h1&&h1.textContent)]],pill:[IC.libro,clean(k[0])||"Apuntes"],sub:clean(k[1]),h1:h1,lede:lede,
    stats:[stat("Libros",String(books.length)),stat("Lecturas",String(all.length)),stat("Lectura",fmt(tot))],prog:prog,tools:[],art:artImg("libros")});
   hide(rc.querySelector(".bk-crumb"));hide(rc.querySelector(".hub-hero"));
   vis(".bk-shelf .bk-book",rc).forEach(function(a,i){
    var id=idOf(a);if(!a.querySelector(".v32-bc"))a.insertAdjacentHTML("afterbegin",bookCover(id,i));
    var wrap=a.querySelector(".v32-bk-b");if(!wrap){wrap=document.createElement("span");wrap.className="v32-bk-b";[].slice.call(a.children).forEach(function(c){if(!c.classList.contains("v32-bc"))wrap.appendChild(c)});a.appendChild(wrap)}
    if(!a.querySelector(".v32-bk-st")){var s=document.createElement("span");s.className="v32-bk-st";var bar=wrap.querySelector(".bk-bar");bar?wrap.insertBefore(s,bar):wrap.appendChild(s)}
   });
   var shelfEl=rc.querySelector(".bk-shelf");if(shelfEl&&!rc.querySelector(".v32-idx-head")){var hh=idxHead("Estantería","Los libros, uno a uno","",null);hh.classList.add("v32-idx-head-mini","v32-nolegend");shelfEl.parentNode.insertBefore(hh,shelfEl)}
   return true;
  }
 };
 function bookHub(sec){
  var b=sec.id,rc=sec.querySelector(".reader-content"),L=bookList(b);if(!rc||!L.length)return false;
  var h1=rc.querySelector(":scope>h1"),lede=rc.querySelector(":scope>p.lead"),k=clean((rc.querySelector(":scope>.bk-kicker")||{}).textContent).split("·");
  var tot=rc.querySelector(".bk-total strong"),U=BOOK_UNIT[b];
  var i=shelf().map(function(x){return x.id}).indexOf(b);
  var cta='<a class="v32-btn v32-primary" data-v32-bookcta href="#/'+esc(L[0].id)+'">Empezar</a>';
  cover(sec,{crumbs:[["#/","Contraluz"],["#/libros","Libros"],[null,clean(h1&&h1.textContent)]],pill:[IC.libro,clean(k[0])||"Libro"],sub:clean(k[1]),h1:h1,lede:lede,
   stats:[stat(U[1],String(L.length)),stat("Lectura",tot?esc(clean(tot.textContent)):fmt(L.reduce(function(a,x){return a+(x.min||0)},0))),stat(U[0]==="parte"?"Leídas":"Leídos","0 <small>de "+L.length+"</small>","book")],
   prog:rc.querySelector(".bk-progress"),tools:[cta,'<a class="v32-btn v32-ghost" href="#/libros">'+IC.libro+'Todos los libros</a>'],
   art:'<figure class="v31-art v32-art-book">'+bookCover(b,i<0?0:i,true)+"</figure>"});
  sec.classList.add("v32-book");
  hide(rc.querySelector(":scope>.bk-crumb"));hide(rc.querySelector(":scope>.bk-kicker"));hide(rc.querySelector(":scope>.bk-total"));
  var h2=rc.querySelector(":scope>h2"),ol=rc.querySelector(".bk-chapters");
  if(ol){var hh=idxHead("Índice",h2?clean(h2.textContent):U[1],L.length+" "+U[1].toLowerCase()+(tot?" · "+clean(tot.textContent)+" de lectura en total":""),null);ol.parentNode.insertBefore(hh,ol);hide(h2)}
  return true;
 }

 /* ---------- Estado de las tarjetas del índice ---------- */
 function mark(a,id,num,name,next,i){
  var s=st(id),state=s.read?"read":id===next?"next":s.going?"prog":"todo";
  var label=s.read?"Leída ✓":id===next?(s.going?"Continuar · "+s.p+" %":"Siguiente"):s.going?"En curso · "+s.p+" %":"";
  if(a.dataset.v32State!==state)a.dataset.v32State=state;
  if(a.dataset.v32Label!==label)a.dataset.v32Label=label;
  if(a.dataset.v32N!==num)a.dataset.v32N=num;
  a.style.setProperty("--p",s.p+"%");a.style.setProperty("--v32-i",Math.min(i,14));
  var al=name+(label?" — "+label.replace(" ✓",""):"");if(a.getAttribute("aria-label")!==al)a.setAttribute("aria-label",al);
 }
 function decorate(sec){
  if(!sec)return;
  var tiles=vis('.hub-slot[data-hub="gt"] .ap-lesson',sec);
  if(tiles.length){
   var L=gtList(),next=(firstOpen(L)||{}).id;
   tiles.forEach(function(a,i){var id=idOf(a),n=clean((a.querySelector("b")||{}).textContent),t=clean((a.querySelector("span")||{}).textContent),m=clean((a.querySelector(".ap-lesson-min")||{}).textContent);mark(a,id,pad(+n||i+1),"Clase "+n+": "+t+(m?", "+m:""),next,i)});
  }
  var chs=vis(".bk-chapters .bk-chap[data-id]",sec);
  if(chs.length){
   var BL=bookList(sec.id),nx=(firstOpen(BL)||{}).id;
   chs.forEach(function(a,i){var id=a.getAttribute("data-id"),n=clean((a.querySelector("b")||{}).textContent),t=clean((a.querySelector(".bk-chap-t")||{}).textContent),sm=clean((a.querySelector("small")||{}).textContent);mark(a,id,/^\d+$/.test(n)?pad(+n):"Intro",t+(sm?" · "+sm:"")+(mins(id)?", "+fmt(mins(id)):""),nx,i);
    if(!a.querySelector(".v32-min")&&mins(id))a.insertAdjacentHTML("beforeend",'<i class="v32-min">'+fmt(mins(id))+"</i>")});
  }
  /* Recuentos en la portada y tarjetas de la serie */
  var L2=gtList(),d=count(L2);
  vis('[data-v32-stat="gt"]',sec).forEach(function(e){var h=d+" <small>de "+L2.length+"</small>";if(e.innerHTML!==h)e.innerHTML=h});
  vis("[data-v32-gtprog]",sec).forEach(function(e){var h='<span class="v32-bar"><i style="width:'+Math.round(d/L2.length*100)+'%"></i></span><span class="v32-sr-t">'+(d?d+" de "+L2.length+" clases leídas":"Aún no has empezado la serie")+"</span>";if(e.innerHTML!==h)e.innerHTML=h});
  vis("[data-v32-gtcta]",sec).forEach(function(e){var nx=firstOpen(L2),h=!d?"Empezar por la clase 1":nx?"Continuar con la clase "+nx.n:"Serie completada";h=esc(h)+' <span aria-hidden="true">→</span>';if(e.innerHTML!==h)e.innerHTML=h});
  if(BOOK_UNIT[sec.id]){
   var BL2=bookList(sec.id),bd=count(BL2),c=sec.querySelector("[data-v32-bookcta]"),e2=sec.querySelector('[data-v32-stat="book"]'),nx2=firstOpen(BL2),U=BOOK_UNIT[sec.id][0];
   if(e2){var h2=bd+" <small>de "+BL2.length+"</small>";if(e2.innerHTML!==h2)e2.innerHTML=h2}
   if(c){var tg=nx2||BL2[0],nm=tg.label==="Intro"?"la introducción":"la "+U+" "+tg.label;if(U==="capítulo")nm=tg.label==="Intro"?"la introducción":"el capítulo "+tg.label;
    var tx=!bd?"Empezar por "+nm:nx2?"Continuar con "+nm:"Volver a empezar";var hh=esc(tx)+' <span aria-hidden="true">→</span>';
    if(c.getAttribute("href")!=="#/"+tg.id)c.setAttribute("href","#/"+tg.id);if(c.innerHTML!==hh)c.innerHTML=hh}
  }
  if(sec.id==="libros"){
   var all=[];shelf().forEach(function(b){var ch=bookList(b.id);all=all.concat(ch.length?ch:[b])});var ad=count(all);
   var bar=sec.querySelector("[data-v32-shelfbar]"),tx2=sec.querySelector("[data-v32-shelftxt]");bar&&(bar.style.width=Math.round(ad/all.length*100)+"%");
   tx2&&(tx2.textContent=ad?ad+" de "+all.length+" lecturas leídas en este navegador":"Todavía no has leído ninguna lectura en este navegador");
   vis(".bk-shelf .bk-book",sec).forEach(function(a){
    var id=idOf(a),ch=bookList(id),list=ch.length?ch:[{id:id}],dn=count(list),s=a.querySelector(".v32-bk-st"),going=list.some(function(x){return st(x.id).going});
    var t=dn===list.length?"Leído ✓":dn?dn+" de "+list.length+" leídas":going?"En curso":"Sin empezar";
    if(s&&s.textContent!==t)s.textContent=t;a.dataset.v32State=dn===list.length?"read":dn||going?"prog":"todo";
   });
  }
 }

 /* ---------- Compartir: a la portada mientras se ve la página ---------- */
 function placeShare(sec){
  var sh=document.getElementById("article-share");if(!sh)return;
  if(sec&&sec.classList.contains("v32-hub")){var slot=sec.querySelector(".v32-cover .v31-tools");if(slot&&sh.parentNode!==slot)slot.appendChild(sh)}
  else if(sh.closest(".v32-cover")&&main){main.insertBefore(sh,main.firstChild)}
 }

 /* ---------- Ciclo ---------- */
 function cur(){return [].find.call(__CA.secs(),function(x){return !x.hidden})||null}
 var lastId=null;
 function run(){
  load();
  var sec=cur(),id=sec&&sec.id,ok=false;
  if(sec){
   if(HUB[id]||BOOK_UNIT[id]){if(!sec.dataset.v32){if((HUB[id]||bookHub)(sec))sec.dataset.v32="1"}ok=!!sec.dataset.v32}
   else ok=lesson(sec);
  }
  body.classList.toggle("v32-hub-page",!!(ok&&sec.classList.contains("v32-hub")));
  body.classList.toggle("v32-lesson-page",!!(ok&&sec.classList.contains("v32-lesson")));
  placeShare(ok?sec:null);
  if(ok){decorate(sec);
   if(lastId!==id&&!RM.matches&&sec.classList.contains("v32-hub")){sec.classList.remove("v31-enter","v32-enter");void sec.offsetWidth;sec.classList.add("v31-enter","v32-enter")}
  }
  lastId=ok?id:null;
 }
 document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-v32-jump]");if(!b)return;
  var sec=cur(),t=sec&&sec.querySelector(b.getAttribute("data-v32-jump"));if(!t)return;
  e.preventDefault();var h=t.previousElementSibling&&t.previousElementSibling.classList.contains("v32-idx-head")?t.previousElementSibling:t;
  h.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});var f=t.querySelector("a");f&&f.focus({preventScroll:true});
 });
 /* Las tarjetas de Game Theory se vuelven a pintar en cada visita: se marcan de nuevo al momento */
 if("MutationObserver" in window)vis('.hub-slot[data-hub="gt"]').forEach(function(s){new MutationObserver(function(){var c=cur();c&&c.contains(s)&&c.dataset.v32&&decorate(c)}).observe(s,{childList:true})});
 addEventListener("hashchange",function(){run();[80,250,600,1300,2600].forEach(function(t){setTimeout(run,t)})});
 addEventListener("storage",run);
 addEventListener("resize",function(){var r=document.querySelector(".v32-lesson:not([hidden]) .v32-rail");r&&center(r)});
 (window.fase45PagesReady||Promise.resolve()).then(function(){setTimeout(run,350)});
 run();setTimeout(run,450);setTimeout(run,1400);setTimeout(run,3200);
 setInterval(function(){if(window.__caOnMap)return;var s=cur();if(s&&(s.classList.contains("v32")||ctx(s.id)||HUB[s.id]||BOOK_UNIT[s.id]))run()},1500);
})();

