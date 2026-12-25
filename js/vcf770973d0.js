/* v31 · Páginas de tema: portada pequeña, cuadrícula de revista, filtros y otros temas */
(function(){
 "use strict";
 var TOPICS=["economia","geopolitica","tecnologia","historia","politica","otros"];
 var RM=matchMedia("(prefers-reduced-motion: reduce)");
 var body=document.body,main=document.querySelector("main");
 var ALIAS={"vivienda-completa":"vivienda"};
 var SV=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'};
 var ICON={
  economia:SV('<path d="M4 19V5M4 19h16"/><path d="m6.5 15 4-4 3 2 4.5-6"/><path d="M15.5 7H18v2.5"/>'),
  geopolitica:SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 3.7 5.4 3.7 9s-1.2 6.6-3.7 9c-2.5-2.4-3.7-5.4-3.7-9S9.5 5.4 12 3z"/>'),
  tecnologia:SV('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>'),
  historia:SV('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7.5h8M8 10.5h5"/>'),
  politica:SV('<path d="M12 3v18M7 21h10M5 6h14"/><path d="m5 6-3 7a3.2 3.2 0 0 0 6 0zM19 6l-3 7a3.2 3.2 0 0 0 6 0z"/>'),
  otros:SV('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><circle cx="12" cy="12" r="2.2"/>')
 };
 var SEARCH=SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>');
 var GROUP={articulo:"Artículos",leccion:"Lecciones",serie:"Series",libro:"Libros",recurso:"Recursos"};
 var ORDER=["articulo","leccion","serie","libro","recurso"];
 var ART={};try{var j=document.getElementById("v31-topic-art");if(j)ART=JSON.parse(j.textContent)}catch(e){}

 function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
 function clean(t){return String(t||"").replace(/\s+/g," ").trim()}
 function pad(n){return(n<10?"0":"")+n}
 function fmt(m){m=Math.round(m);if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return r?h+" h "+r+" min":h+" h"}
 function idOf(a){return decodeURIComponent((a.getAttribute("href")||"").replace(/^#\/?/,""))}
 function mins(id){return window.RT&&RT.min?(RT.min[id]||RT.min[ALIAS[id]]||0):0}
 function name(t){var a=document.querySelector('.cv-topics a[href="#/'+t+'"] .cv-t');return a?clean(a.textContent):({economia:"Economía",geopolitica:"Geopolítica",tecnologia:"Tecnología",historia:"Historia",politica:"Política",otros:"Pensar y comunicar"})[t]}
 function info(t){
  var a=document.querySelector('.cv-topics a[href="#/'+t+'"]'),n=pad(TOPICS.indexOf(t)+1),d="";
  if(a){var nn=a.querySelector(".cv-n"),dd=a.querySelector(".cv-d");if(nn){var m=clean(nn.textContent).match(/\d+/);if(m)n=m[0]}if(dd)d=clean(dd.textContent)}
  return{n:n,d:d};
 }
 /* Imágenes que ya existen en la portada, por artículo */
 var PICS=null;
 function pics(){
  if(PICS)return PICS;PICS={};
  document.querySelectorAll('#home a[href^="#/"] img').forEach(function(img){var a=img.closest("a");if(!a)return;var id=idOf(a);if(id&&!PICS[id]&&img.getAttribute("src"))PICS[id]={src:img.getAttribute("src"),alt:img.getAttribute("alt")||""}});
  return PICS;
 }
 function pic(id){var p=pics();return p[id]||p[ALIAS[id]]||null}
 function kind(id){
  if(/^gametheory\d+$/.test(id))return["leccion","Lección "+id.replace(/\D/g,"")];
  if(id==="gametheory-serie"||id==="predictive-history")return["serie","Serie"];
  if(id==="libros")return["libro","Estantería"];
  if(/^libro-/.test(id))return["libro","Libro"];
  if(id==="explorar")return["recurso","Recurso"];
  return["articulo","Artículo"];
 }
 function current(){var s=[].find.call(__CA.secs(),function(x){return !x.hidden&&x.getClientRects().length});return s&&TOPICS.indexOf(s.id)>-1?s:null}
 function cardsOf(sec){return [].slice.call(sec.querySelectorAll(".topic-landing-grid .topic-article-card"))}

 /* ---------- Portada pequeña ---------- */
 function buildCover(sec,land){
  var t=sec.id,inf=info(t),nm=name(t),head=land.querySelector(".topic-landing-head");
  var h1=head&&head.querySelector("h1"),lede=head&&head.querySelector(":scope>p");
  var cs=cardsOf(sec),total=0,missing=0,subs={};
  cs.forEach(function(a){var m=mins(idOf(a));if(m)total+=m;else missing++;var k=clean((a.querySelector(".topic-card-kicker")||{}).textContent).split("·");var s=clean(k[k.length-1]);if(s)subs[s.toLocaleLowerCase("es")]=1});
  var nsubs=Object.keys(subs).length;
  var cover=document.createElement("header");cover.className="v31-cover";
  var art=ART[t]?'<figure class="v31-art"><span class="v31-art-frame"><img src="'+ART[t]+'" alt="" decoding="async"></span></figure>':"";
  cover.innerHTML='<div class="v31-cover-in">'+
   '<nav class="v31-crumbs" aria-label="Ruta de navegación"><a href="#/home">Contraluz</a><span aria-hidden="true">/</span><a href="#/articulos">Análisis</a><span aria-hidden="true">/</span><span aria-current="page">'+esc(nm)+'</span></nav>'+
   '<div class="v31-cover-grid"><div class="v31-cover-text">'+
    '<p class="v31-kicker"><span class="v31-pill">'+(ICON[t]||"")+'Tema '+esc(inf.n)+'</span>'+(inf.d?'<span class="v31-sub">'+esc(inf.d)+'</span>':"")+'</p>'+
    '<span class="v31-slot-title"></span><span class="v31-slot-lede"></span>'+
    '<dl class="v31-stats"><div><dt>Lecturas</dt><dd>'+cs.length+'</dd></div>'+
     (total?'<div><dt>Tiempo de lectura</dt><dd>'+(missing?'<small>más de </small>':'')+esc(fmt(total))+'</dd></div>':'')+
     (nsubs>1?'<div><dt>Subtemas</dt><dd>'+nsubs+'</dd></div>':'')+'</dl>'+
    '<div class="v31-tools"></div>'+
   '</div>'+art+'</div></div>';
  if(h1){h1.classList.add("v31-title");var s1=cover.querySelector(".v31-slot-title");s1.parentNode.replaceChild(h1,s1)}else cover.querySelector(".v31-slot-title").remove();
  if(lede){lede.classList.add("v31-lede");var s2=cover.querySelector(".v31-slot-lede");s2.parentNode.replaceChild(lede,s2)}else cover.querySelector(".v31-slot-lede").remove();
  sec.insertBefore(cover,sec.firstChild);
 }

 /* ---------- Barra: recuento, buscador y filtros ---------- */
 function buildBar(sec,land,grid){
  var bar=document.createElement("div");bar.className="v31-bar";
  var count=land.querySelector(".topic-landing-count"),search=land.querySelector(".topic-landing-search");
  if(count)bar.appendChild(count);
  if(search){bar.appendChild(search);if(!search.querySelector(".v31-search-ic")){var ic=document.createElement("span");ic.className="v31-search-ic";ic.innerHTML=SEARCH;search.insertBefore(ic,search.querySelector("input"))}}
  var kinds={};cardsOf(sec).forEach(function(a){var k=a.dataset.v31Kind;kinds[k]=(kinds[k]||0)+1});
  var present=ORDER.filter(function(k){return kinds[k]});
  var f=document.createElement("div");f.className="v31-filters";
  var h='';
  if(present.length>1){
   h+='<div class="v31-chips" role="group" aria-label="Filtrar por tipo de lectura"><button type="button" class="v31-chip" data-v31-filter="" aria-pressed="true">Todo <i>'+cardsOf(sec).length+'</i></button>';
   present.forEach(function(k){h+='<button type="button" class="v31-chip" data-v31-filter="'+k+'" aria-pressed="false">'+GROUP[k]+' <i>'+kinds[k]+'</i></button>'});
   h+='</div>';
  }
  h+='<span class="v31-result" aria-live="polite"></span>';
  f.innerHTML=h;bar.appendChild(f);
  grid.parentNode.insertBefore(bar,grid);
  var input=search&&search.querySelector("input");
  if(input)input.addEventListener("input",function(){setTimeout(function(){refresh(sec)},0)});
 }
 function refresh(sec){
  var grid=sec.querySelector(".topic-landing-grid");if(!grid)return;
  var on=sec.dataset.v31Filter||"",cs=cardsOf(sec),vis=0;
  cs.forEach(function(a){var off=!!on&&a.dataset.v31Kind!==on;a.classList.toggle("v31-off",off);if(!off&&!a.hidden)vis++});
  var input=sec.querySelector(".topic-page-search"),q=input&&input.value.trim();
  grid.classList.toggle("v31-filtering",!!on||!!q);
  var empty=grid.querySelector(".topic-empty");if(empty)empty.hidden=vis>0;
  var r=sec.querySelector(".v31-result");if(r)r.textContent=(on||q)?("Mostrando "+vis+" de "+cs.length):"";
 }

 /* ---------- Tarjetas ---------- */
 function buildCards(sec,grid){
  var t=sec.id,cs=cardsOf(sec);
  cs.forEach(function(a,i){
   var id=idOf(a),k=kind(id);
   a.classList.add("v31-card");a.dataset.v31Kind=k[0];a.style.setProperty("--v31-i",Math.min(i,8));
   var kick=a.querySelector(".topic-card-kicker");
   if(kick&&!kick.querySelector(".v31-k-s")){var parts=kick.textContent.split("·");if(parts.length>1){var sub=parts.pop();kick.innerHTML='<span class="v31-k-t">'+esc(clean(parts.join("·")))+'</span><span class="v31-k-sep"> · </span><span class="v31-k-s">'+esc(clean(sub))+'</span>'}}
   var top=document.createElement("span");top.className="v31-top";
   top.innerHTML='<span class="v31-num" aria-hidden="true">'+pad(i+1)+'</span><span class="v31-badge">'+esc(k[1])+'</span>';
   a.insertBefore(top,a.firstChild);
   var open=a.querySelector(".topic-card-open"),time=a.querySelector(".topic-reading-time");
   if(open&&!open.querySelector(".v31-arr")){var tx=open.textContent.replace(/\s*→\s*$/,"");open.innerHTML=esc(tx)+' <span class="v31-arr" aria-hidden="true">→</span>'}
   var foot=document.createElement("span");foot.className="v31-foot";
   if(open)foot.appendChild(open);if(time)foot.appendChild(time);
   a.appendChild(foot);
   if(i===0){
    a.classList.add("v31-lead");
    var bodyEl=document.createElement("span");bodyEl.className="v31-body";
    while(a.firstChild)bodyEl.appendChild(a.firstChild);
    var media=document.createElement("span"),p=pic(id);
    if(p){media.className="v31-media";media.innerHTML='<img src="'+p.src+'" alt="" decoding="async">'}
    else{media.className="v31-media v31-media-type";media.setAttribute("aria-hidden","true");media.innerHTML='<span class="v31-media-num">01</span><span class="v31-media-ic">'+(ICON[t]||"")+'</span>'}
    a.appendChild(media);a.appendChild(bodyEl);
   }
  });
  /* Tarjetas anchas para que las filas cierren sin huecos (3 columnas en ordenador, 2 en tableta) */
  var rest=cs.slice(1),n=rest.length;
  function wides(cols,cls){
   var r=n%cols,picks=[];
   if(cols===3){if(r===2)picks=[0];else if(r===1)picks=[0,n-1]}
   else if(r===1)picks=[0];
   picks.forEach(function(ix){rest[ix]&&rest[ix].classList.add(cls)});
  }
  if(n>1){wides(3,"v31-w3");wides(2,"v31-w2")}
 }

 /* ---------- Otros temas ---------- */
 function buildMore(sec,land){
  var t=sec.id,items="";
  TOPICS.forEach(function(o){
   if(o===t)return;var s=document.getElementById(o);var n=s?s.querySelectorAll(".topic-article-card").length:0;var inf=info(o);
   items+='<li><a href="#/'+o+'"><span class="v31-more-row"><span class="v31-more-n">'+esc(inf.n)+'</span><span class="v31-more-ic">'+(ICON[o]||"")+'</span></span><strong>'+esc(name(o))+'</strong>'+(inf.d?'<span class="v31-more-d">'+esc(inf.d)+'</span>':'')+'<span class="v31-more-c">'+(n?'<span class="v31-c-txt">'+n+(n===1?' lectura':' lecturas')+'</span> ':'')+'<span class="v31-arr" aria-hidden="true">→</span></span></a></li>';
  });
  var nav=document.createElement("nav");nav.className="v31-more";nav.setAttribute("aria-labelledby","v31-more-"+t);
  nav.innerHTML='<div class="v31-more-head"><div><span class="v31-eyebrow">Biblioteca temática</span><h2 id="v31-more-'+t+'">Otros temas</h2></div><a class="v31-more-all" href="#/articulos">Todos los artículos <span aria-hidden="true">→</span></a></div><ul>'+items+'</ul>';
  land.appendChild(nav);
 }

 function build(sec){
  if(sec.dataset.v31)return true;
  var land=sec.querySelector(".topic-landing"),grid=land&&land.querySelector(".topic-landing-grid");
  if(!land||!grid||!cardsOf(sec).length)return false;
  buildCards(sec,grid);buildCover(sec,land);buildBar(sec,land,grid);buildMore(sec,land);
  sec.classList.add("v31-topic");sec.dataset.v31="1";
  refresh(sec);
  return true;
 }
 function placeShare(sec){
  var sh=document.getElementById("article-share");if(!sh)return;
  if(sec){var slot=sec.querySelector(".v31-tools");if(slot&&sh.parentNode!==slot)slot.appendChild(sh)}
  else if(sh.closest(".v31-cover")&&main){main.insertBefore(sh,main.firstChild)}
 }

 document.addEventListener("click",function(e){
  var c=e.target.closest&&e.target.closest(".v31-chip");if(!c)return;
  var sec=c.closest("section.v31-topic");if(!sec)return;
  sec.dataset.v31Filter=c.dataset.v31Filter||"";
  sec.querySelectorAll(".v31-chip").forEach(function(b){b.setAttribute("aria-pressed",b===c?"true":"false")});
  refresh(sec);
 });

 var lastId=null;
 function run(){
  var sec=current();
  body.classList.toggle("v31-topic-page",!!sec);
  if(!sec){lastId=null;placeShare(null);return}
  if(!build(sec))return;
  placeShare(sec);
  if(lastId!==sec.id){lastId=sec.id;if(!RM.matches){sec.classList.remove("v31-enter");void sec.offsetWidth;sec.classList.add("v31-enter")}}
 }
 addEventListener("hashchange",function(){run();[120,320,700,1500].forEach(function(t){setTimeout(run,t)})});
 (window.fase45PagesReady||Promise.resolve()).then(function(){setTimeout(run,300)});
 run();setTimeout(run,400);setTimeout(run,1300);setTimeout(run,3000);
})();
