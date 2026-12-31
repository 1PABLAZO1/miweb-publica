
/* v30 · Página de artículo: cabecera, índice lateral, fuentes y «Sigue leyendo» */
(function(){
 "use strict";
 /* Artículos sueltos; desde la v32 también las clases y capítulos (window.V30_EXTRA) */
 var ARTS=["vivienda","china-paradoja","dalio","ia-peticiones","falacias","oratoria","storytelling","negociacion","nika","nika-actualidad","revolucion-industrial","politica-masas","leer-datos","dinero","natalidad","teoria-juegos","chips-taiwan","europa","viaje-internet","ia-por-dentro","algoritmos-redes","deuda","dolar","pensiones","geopolitica-espana","inmigracion","desigualdad","tierras-raras","agua","inflacion","ia-trabajo","india","turquia","paises","milagro-aleman","teoria-juegos-geopolitica"];
 /* Fechas tomadas del propio texto de cada artículo (no se inventa ninguna) */
 var DATES={"milagro-aleman":["Data as of","31 Dec 2026"],"turquia":["Data as of","25 Dec 2026"],"paises":["Data as of","25 Dec 2026"],"india":["Data as of","25 Dec 2026"],"ia-trabajo":["Data as of","25 Dec 2026"],"inflacion":["Data as of","25 Dec 2026"],"agua":["Data as of","25 Dec 2026"],"tierras-raras":["Data as of","24 Dec 2026"],"desigualdad":["Data as of","24 Dec 2026"],"inmigracion":["Data as of","24 Dec 2026"],"geopolitica-espana":["Data as of","24 Dec 2026"],"pensiones":["Data as of","24 Dec 2026"],"dolar":["Data as of","24 Dec 2026"],"deuda":["Data as of","23 Dec 2026"],"viaje-internet":["Data as of","23 Dec 2026"],"ia-por-dentro":["Data as of","23 Dec 2026"],"algoritmos-redes":["Data as of","23 Dec 2026"],"leer-datos":["Data as of","22 Dec 2026"],"dinero":["Data as of","22 Dec 2026"],"natalidad":["Data as of","22 Dec 2026"],"teoria-juegos":["Data as of","22 Dec 2026"],"chips-taiwan":["Data as of","22 Dec 2026"],"europa":["Data as of","22 Dec 2026"],"vivienda":["Updated","23 Dec 2026"],"china-paradoja":["Data as of","23 Dec 2026"]};
 var TOPIC_IDS={"economía":"economia","geopolítica":"geopolitica","política":"politica","historia":"historia","tecnología":"tecnologia","otros":"otros"};
 var ALIAS={"vivienda-completa":"vivienda"};
 var RM=matchMedia("(prefers-reduced-motion: reduce)"),DESK=matchMedia("(min-width: 1100px)");
 var root=document.documentElement,body=document.body;
 var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
 var IC={clock:SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),cal:SV('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),list:SV('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),chev:SV('<path d="m6 9 6 6 6-6"/>')};
 function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function clean(t){return String(t||"").replace(/\s+/g," ").trim()}
 function fmt(m){m=Math.round(m);if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return r?h+" h "+r+" min":h+" h"}
 function mins(id){return window.RT&&RT.min?(RT.min[id]||RT.min[ALIAS[id]]||0):0}
 var EMO=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu;
 function pad(n){return(n<10?"0":"")+n}
 function vis(e){return !!(e&&e.getClientRects().length)}

 /* Fichas de los temas: tema, subtema y descripción de cada artículo */
 var CARDS=null;
 function cards(){
  if(CARDS)return CARDS;CARDS={};
  ["economia","geopolitica","politica","historia","tecnologia","otros"].forEach(function(t){
   document.querySelectorAll("#"+t+" .topic-article-card").forEach(function(a){
    var id=decodeURIComponent((a.getAttribute("href")||"").replace(/^#\/?/,""));if(!id||CARDS[id])return;
    var k=clean((a.querySelector(".topic-card-kicker")||{}).textContent),h=a.querySelector("h2,h3");
    var ps=[].filter.call(a.querySelectorAll("p"),function(p){return !p.matches(".topic-card-kicker,.topic-reading-time")&&clean(p.textContent).length>20});
    CARDS[id]={kicker:k,topic:t,title:clean(h&&h.textContent),desc:clean(ps[0]&&ps[0].textContent)};
   });
  });
  return CARDS;
 }
 function card(id){var c=cards();return c[id]||c[ALIAS[id]]||null}
 function topicIcon(t){var el=document.querySelector('.topic-grid a.topic[href="#/'+t+'"] .topic-icon svg');return el?el.outerHTML:""}

 function current(){var s=[].find.call(__CA.secs(),function(x){return !x.hidden});return s&&(ARTS.indexOf(s.id)>-1||(window.V30_EXTRA&&V30_EXTRA(s.id)))?s:null}

 /* ---------- Cabecera ---------- */
 function buildHero(sec){
  if(sec.querySelector(":scope>.v30-hero"))return;
  var layout=sec.querySelector(":scope>.reader-layout");if(!layout)return;
  var content=layout.querySelector(".reader-content");if(!content)return;
  var h1=content.querySelector("h1");if(!h1)return;
  var id=sec.id,c=card(id),kick=(c&&c.kicker||"Artículos").split("·").map(clean).filter(Boolean);
  var tName=kick[0]||"Artículos",tId=TOPIC_IDS[tName.toLowerCase()]||"",sub=kick[1]||"";
  var hero=document.createElement("header");hero.className="v30-hero";
  var crumbs='<nav class="v30-crumbs" aria-label="Estás en"><a href="#/">Contraluz</a><span aria-hidden="true">/</span><a href="#/articulos">Análisis</a>'+(tId?'<span aria-hidden="true">/</span><a href="#/'+tId+'">'+esc(tName)+'</a>':"")+"</nav>";
  var k='<p class="v30-kicker">'+(tId?'<a href="#/'+tId+'">'+topicIcon(tId)+esc(tName)+'</a>':'<b>'+esc(tName)+'</b>')+(sub?'<span class="v30-sub">'+esc(sub)+"</span>":"")+"</p>";
  hero.innerHTML='<div class="v30-hero-in">'+crumbs+k+'<div class="v30-hero-grid"></div><div class="v30-tools" aria-label="Herramientas de lectura"></div></div>';
  var inner=hero.firstChild,grid=inner.querySelector(".v30-hero-grid");
  var hd=h1.closest("header"),cover=hd&&hd.querySelector("img.page-cover-image");
  h1.classList.add("v30-title");inner.insertBefore(h1,grid);
  /* Entradilla: la del artículo; si no tiene, la descripción de su ficha de tema */
  var lede=content.querySelector("p.lead")||(function(){var d=content.querySelector("p.page-description");return d&&clean(d.textContent)?d:null})();
  if(lede){lede.classList.add("v30-lede");grid.appendChild(lede)}
  else if(c&&c.desc){var p=document.createElement("p");p.className="v30-lede";p.textContent=c.desc;grid.appendChild(p)}
  /* El tiempo de lectura original se conserva (oculto) para los scripts que lo actualizan */
  content.querySelectorAll(".reading-time,.china-reading-time").forEach(function(r){if(!r.closest(".v30-hero"))hero.appendChild(r)});
  var meta=document.createElement("dl");meta.className="v30-meta";grid.appendChild(meta);
  /* Imagen de portada, si el artículo la tiene */
  if(cover){var f=document.createElement("figure");f.className="v30-cover";f.appendChild(cover);hero.appendChild(f)}
  sec.insertBefore(hero,layout);
  content.classList.add("v30-body");if(h1.classList.contains("page-title"))content.dataset.v30h1="1";
  sec.classList.add("v30-art");
 }
 function fillMeta(sec,count){
  var meta=sec.querySelector(".v30-meta");if(!meta)return;
  var m=mins(sec.id),d=DATES[sec.id],h="";
  if(m)h+='<div><dt>'+IC.clock+'Lectura</dt><dd>'+fmt(m)+'</dd></div>';
  if(d)h+='<div><dt>'+IC.cal+esc(d[0])+'</dt><dd>'+esc(d[1])+'</dd></div>';
  if(count)h+='<div><dt>'+IC.list+'Apartados</dt><dd>'+count+'</dd></div>';
  if(meta.dataset.sig!==h){meta.dataset.sig=h;meta.innerHTML=h}
  meta.hidden=!h;
 }
 /* Botones de compartir y lectura: se llevan a la cabecera */
 function moveTools(sec){
  var slot=sec.querySelector(".v30-tools");if(!slot)return;
  var sh=document.getElementById("article-share"),tl=document.getElementById("article-reading-tools");
  var sep=slot.querySelector(".v30-sep");
  if(!sep){sep=document.createElement("span");sep.className="v30-sep";sep.setAttribute("aria-hidden","true");slot.appendChild(sep)}
  if(sh&&sh.parentNode!==slot)slot.insertBefore(sh,sep);
  sep.hidden=!(sh&&tl);
  if(tl&&tl.parentNode!==slot){
   slot.appendChild(tl);
   tl.querySelectorAll("[data-act=large],[data-act=wide]").forEach(function(b){
    var cls=b.dataset.act==="large"?"reading-large":"reading-wide";
    b.setAttribute("aria-pressed",body.classList.contains(cls)?"true":"false");
    if(!b.dataset.v30){b.dataset.v30="1";b.addEventListener("click",function(){setTimeout(function(){b.setAttribute("aria-pressed",body.classList.contains(cls)?"true":"false")},0)})}
   });
   var bl=tl.querySelector("[data-act=large]");bl&&bl.setAttribute("aria-label","Cambiar tamaño de letra");
  }
 }

 /* ---------- Apartados, índice y tablas ---------- */
 var SKIP=".related-reading,.related-reading-footer,.article-pagination,.series-nav,.utoc,nav,aside:not(.callout),details,.reader-toc,.article-toc,.dalio-toc,#mini-km,.mk-box,.v30-next,.article-enhancements,figure,.callout,.v30-hero,table";
 function headings(body){
  var h2=[].filter.call(body.querySelectorAll("h2"),function(h){return !h.closest(SKIP)&&clean(h.textContent).length>1&&vis(h)});
  var h1=[].filter.call(body.querySelectorAll(".page-body h1"),function(h){return !h.closest(SKIP)&&!h.classList.contains("v30-title")&&clean(h.textContent).length>1&&vis(h)});
  return body.dataset.v30h1&&h1.length>=3?h1:h2;
 }
 function prep(sec){
  var body=sec.querySelector(".v30-body");if(!body)return [];
  var hs=headings(body),n=0;
  if(body.dataset.v30h1){[["h1:not(.v30-title)","2"],["h2","3"],["h3","4"]].forEach(function(p){[].forEach.call(body.querySelectorAll(".page-body "+p[0]),function(h){h.setAttribute("role","heading");h.setAttribute("aria-level",p[1])})})}
  hs.forEach(function(h,i){
   h.classList.add("v30-h");i===0&&!h.previousElementSibling&&h.classList.add("v30-first");
   if(!h.id)h.id=sec.id+"-v30-"+(i+1);
   if(/^\s*\d+\s*[.)]/.test(h.textContent))h.removeAttribute("data-v30n");else h.setAttribute("data-v30n",pad(++n));
  });
  /* Bloque de fuentes */
  hs.forEach(function(h,i){
   if(!/^(fuentes?|fuentes y bibliograf[ií]a|fuentes consultadas|bibliograf[ií]a)$/i.test(clean(h.textContent))||h.parentNode.classList.contains("v30-sources"))return;
   var box=document.createElement("section");box.className="v30-sources";box.setAttribute("aria-label",clean(h.textContent));
   h.parentNode.insertBefore(box,h);var el=h;
   while(el){var nx=el.nextElementSibling;box.appendChild(el);el=nx;if(!el||el.matches("h1,h2,.related-reading,.related-reading-footer,.article-sequential-nav,.back-library,nav,#mini-km,.article-enhancements"))break}
  });
  /* Tablas con desplazamiento horizontal en pantallas estrechas */
  body.querySelectorAll("table").forEach(function(t){
   if(t.parentNode.classList.contains("v30-table")||t.closest(".vz,.cf,.dg,.gt-fig,.china-data-chart,.dalio-infographic,.mk-box"))return;
   var pa=t.parentNode;
   if(pa.tagName==="DIV"&&pa.children.length===1&&!pa.matches(".v30-body,.article-body,.page-body,.callout")){pa.classList.add("v30-table");pa.tabIndex=0;pa.setAttribute("role","region");pa.setAttribute("aria-label","Tabla");return}
   var w=document.createElement("div");w.className="v30-table";w.tabIndex=0;w.setAttribute("role","region");
   var cap=t.querySelector("caption");w.setAttribute("aria-label",cap?clean(cap.textContent):"Tabla");
   t.parentNode.insertBefore(w,t);w.appendChild(t);
  });
  /* Títulos repetidos en los apuntes importados (h2 del apartado + título de la página de Notion) */
  body.querySelectorAll("article.page>header>h1.page-title").forEach(function(t){var a=t.closest("article.page"),pr=a&&a.previousElementSibling;if(pr&&/^H[12]$/.test(pr.tagName)&&clean(pr.textContent)===clean(t.textContent))t.classList.add("v30-dup")});
  return hs;
 }
 function buildToc(sec,hs){
  var layout=sec.querySelector(":scope>.reader-layout"),old=layout&&layout.querySelector(":scope>.v30-toc");
  if(!layout)return;
  if(hs.length<3){old&&old.remove();sec.classList.add("v30-notoc");return}
  sec.classList.remove("v30-notoc");
  var sig=hs.map(function(h){return h.id}).join("|");
  if(old&&old.dataset.sig===sig)return;
  var nav=document.createElement("nav");nav.className="v30-toc";nav.setAttribute("aria-label","Índice del artículo");nav.dataset.sig=sig;
  var ALLN=hs.every(function(h){return /^\s*\d+\s*[.)]/.test(h.textContent)});var items=hs.map(function(h,i){var t=clean(h.textContent.replace(EMO,"")),m=t.match(/^(\d+)\s*[.)]\s*/),num=m&&ALLN?pad(+m[1]):pad(i+1);if(m)t=t.slice(m[0].length);
   return '<li><a href="#'+esc(h.id)+'" data-v30-toc="'+esc(h.id)+'"><span class="n">'+num+'</span><span class="t">'+esc(t)+"</span></a></li>"}).join("");
  nav.innerHTML='<details'+(DESK.matches?" open":"")+'><summary><span class="v30-toc-k">En este artículo</span><span class="v30-toc-n">'+hs.length+' apartados</span><span class="v30-toc-chev">'+IC.chev+'</span></summary><ol>'+items+'</ol><div class="v30-toc-foot"><div class="v30-toc-bar" aria-hidden="true"><i></i></div><span class="v30-toc-pct">0% read</span><button type="button" data-v30-top>Volver arriba ↑</button></div></details>';
  old?old.replaceWith(nav):layout.insertBefore(nav,layout.firstChild);
 }

 /* ---------- Sigue leyendo ---------- */
 function exists(id){var s=document.getElementById(id);return !!(s&&s.matches("main>section"))}
 function titleOf(id){var c=card(id);if(c&&c.title)return c.title;var s=document.getElementById(id),h=s&&s.querySelector("h1");return h?clean(h.textContent):id}
 function buildNext(sec){
  var mk=sec.querySelector("#mini-km"),seen={},items=[];seen[sec.id]=1;
  function add(href,why){var id=decodeURIComponent((href||"").replace(/^#\/?/,"").split("#")[0]);if(!id||seen[id]||!exists(id))return;seen[id]=1;items.push({id:id,why:why||""})}
  if(mk)mk.querySelectorAll(".mk-rows a.mk-row").forEach(function(a){add(a.getAttribute("href"),clean((a.querySelector(".mk-rw")||{}).textContent))});
  sec.querySelectorAll(".related-reading a[href^='#/'],.related-reading-footer a[href^='#/'],.article-related a[href^='#/']").forEach(function(a){add(a.getAttribute("href"),"")});
  if(!items.length){var me=card(sec.id),all=cards();if(me)Object.keys(all).forEach(function(id){if(items.length<3&&all[id].topic===me.topic)add("#/"+id,"")})}
  items=items.slice(0,3);
  var seqEl=sec.querySelector(".article-sequential-nav"),seq=[];
  if(seqEl)[].forEach.call(seqEl.querySelectorAll("a[href^='#/']"),function(a,i){var id=decodeURIComponent(a.getAttribute("href").replace(/^#\/?/,""));if(exists(id))seq.push({id:id,next:/siguiente/i.test(a.textContent)||i>0,t:a.getAttribute("title")||titleOf(id)})});
  var h="";
  if(items.length){
   h+='<div class="v30-cards">'+items.map(function(it){var c=card(it.id)||{},m=mins(it.id),why=it.why.replace(/^Comparten:\s*/i,"");
    return '<a class="v30-card v30-rv" href="#/'+esc(it.id)+'"><span class="v30-card-k">'+esc(c.kicker||"Artículo")+'</span><h3>'+esc(titleOf(it.id))+'</h3>'+(c.desc?'<p>'+esc(c.desc)+'</p>':"")+(why?'<p class="v30-why"><b>En común:</b> '+esc(why)+'</p>':"")+'<span class="v30-card-f"><span>'+(m?"◷ "+fmt(m)+" de lectura":"Leer")+'</span><span class="go" aria-hidden="true">→</span></span></a>'}).join("")+"</div>";
  }
  if(seq.length){
   h+='<nav class="v30-seq v30-rv" aria-label="Artículo anterior y siguiente">'+seq.map(function(s){return '<a class="'+(s.next?"next":"prev")+'" href="#/'+esc(s.id)+'"><span>'+(s.next?"Next →":"← Previous")+'</span><strong>'+esc(s.t)+"</strong></a>"}).join("")+"</nav>";
  }
  var next=sec.querySelector(":scope>.v30-next");
  if(!h){next&&next.remove();sec.classList.remove("v30-has-next","v30-has-cards");return}
  if(!next){next=document.createElement("section");next.className="v30-next";next.setAttribute("aria-labelledby",sec.id+"-v30-next")}
  var full='<div class="v30-next-head"><div><span class="v30-next-k">Para seguir</span><h2 id="'+esc(sec.id)+'-v30-next">Sigue leyendo</h2></div><a class="v30-next-all" href="#/articulos">Todos los artículos <span aria-hidden="true">→</span></a></div>'+h;
  if(next.dataset.sig!==full){next.dataset.sig=full;next.innerHTML=full;observeReveal(next)}
  if(mk){if(next.nextElementSibling!==mk)sec.insertBefore(next,mk)}else if(next.parentNode!==sec||next.nextElementSibling)sec.appendChild(next);
  sec.classList.add("v30-has-next");sec.classList.toggle("v30-has-cards",!!items.length);
 }

 /* ---------- Entradas suaves ---------- */
 var io=null;
 if("IntersectionObserver" in window&&!RM.matches){root.classList.add("v30-anim");io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -6% 0px",threshold:.05})}
 function observeReveal(scope){scope.querySelectorAll(".v30-rv:not(.is-in)").forEach(function(e){io?io.observe(e):e.classList.add("is-in")})}
 addEventListener("beforeprint",function(){document.querySelectorAll(".v30-rv").forEach(function(e){e.classList.add("is-in")})});

 /* ---------- Progreso y apartado activo ---------- */
 var HS=[],ticking=false;
 function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(update)}
 function update(){
  ticking=false;var sec=current();if(!sec)return;
  var top=scrollY+sec.getBoundingClientRect().top,d=Math.max(1,sec.offsetHeight-innerHeight),p=Math.max(0,Math.min(100,(scrollY-top)/d*100)),r=Math.round(p);
  var lab=document.getElementById("reading-progress-label");lab&&lab.style.setProperty("--v30p",r);
  var nav=sec.querySelector(".v30-toc");if(!nav)return body.classList.remove("v30-toc-visible");
  var bar=nav.querySelector(".v30-toc-bar i"),pct=nav.querySelector(".v30-toc-pct");bar&&(bar.style.width=r+"%");pct&&(pct.textContent=r+"% read");
  var line=(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||110)+40,act=-1;
  for(var i=0;i<HS.length;i++){if(HS[i].getBoundingClientRect().top-line<=0)act=i;else break}
  var links=nav.querySelectorAll("a[data-v30-toc]");
  links.forEach(function(a,i){a.classList.toggle("is-active",i===act);a.classList.toggle("is-done",i<act);i===act?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current")});
  if(DESK.matches&&act>-1){var ol=nav.querySelector("ol"),a=links[act];if(ol&&a){var ar=a.getBoundingClientRect(),or=ol.getBoundingClientRect();if(ar.top<or.top||ar.bottom>or.bottom)ol.scrollTop+=ar.top-or.top-or.height/2+ar.height/2}}
  body.classList.toggle("v30-toc-visible",DESK.matches);
 }
 document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("a[data-v30-toc]");
  if(a){var t=document.getElementById(a.dataset.v30Toc);if(t){e.preventDefault();if(!DESK.matches){var d=a.closest("details");d&&(d.open=false)}requestAnimationFrame(function(){t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});t.setAttribute("tabindex","-1");t.focus({preventScroll:true})})}return}
  var b=e.target.closest&&e.target.closest("[data-v30-top]");
  if(b){e.preventDefault();scrollTo({top:0,behavior:RM.matches?"auto":"smooth"})}
 });
 document.addEventListener("click",function(e){var s=e.target.closest&&e.target.closest(".v30-toc summary");if(s&&DESK.matches)e.preventDefault()},true);
 function syncOpen(){document.querySelectorAll(".v30-toc details").forEach(function(d){d.open=DESK.matches})}
 DESK.addEventListener?DESK.addEventListener("change",function(){syncOpen();onScroll()}):DESK.addListener(syncOpen);

 /* ---------- Ciclo ---------- */
 /* El bloque suelto «Lecturas relacionadas» repite las tarjetas de «Sigue leyendo»: solo se oculta si todas están ya incluidas */
 function dedupe(sec){var rr=document.getElementById("related-reading");if(!rr)return;var have={};sec.querySelectorAll(".v30-next a[href^='#/']").forEach(function(a){have[a.getAttribute("href")]=1});var ls=[].slice.call(rr.querySelectorAll("a[href^='#/']")),all=ls.length>0;ls.forEach(function(a){var d=!!have[a.getAttribute("href")];a.classList.toggle("v30-dup",d);if(!d)all=false});rr.classList.toggle("v30-dup",all)}
 var lastId=null;
 function run(){
  var sec=current();
  body.classList.toggle("v30-reading",!!sec);
  if(!sec){lastId=null;body.classList.remove("v30-toc-visible");return}
  buildHero(sec);if(!sec.classList.contains("v30-art"))return;
  var _sg=function(){var b=sec.querySelector(".v30-body")||sec;return sec.getElementsByTagName("*").length+":"+b.textContent.length};if(sec.__v30HS&&sec.__v30sig===_sg()){HS=sec.__v30HS}else{HS=prep(sec);buildToc(sec,HS);fillMeta(sec,HS.length>=3?HS.length:0);moveTools(sec);buildNext(sec);dedupe(sec);sec.__v30HS=HS;sec.__v30sig=_sg()}
  if(lastId!==sec.id){lastId=sec.id;if(!RM.matches){sec.classList.remove("v30-enter");void sec.offsetWidth;sec.classList.add("v30-enter")}}
  onScroll();
 }
 var t1;function soon(){clearTimeout(t1);t1=setTimeout(run,60)}
 addEventListener("hashchange",function(){run();[120,320,700,1500].forEach(function(t){setTimeout(run,t)})});
 addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
 var main=document.querySelector("main");
 if(main&&"MutationObserver" in window){
  new MutationObserver(soon).observe(main,{childList:true});
  /* #mini-km se vuelve a crear en cada visita */
  var watched=new WeakSet();setInterval(function(){if(window.__caOnMap)return;var s=current();if(s&&!watched.has(s)){watched.add(s);new MutationObserver(soon).observe(s,{childList:true})}},500);
 }
 (window.fase45PagesReady||Promise.resolve()).then(function(){setTimeout(run,300)});
 run();setTimeout(run,400);setTimeout(run,1300);setTimeout(run,3000);
})();
