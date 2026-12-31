/* Atlas Contraluz · interacción de los mapas editoriales */
!function(){
var EASE=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
function vb(s){return s.split(/\s+/).map(Number)}
function init(fig){if(fig.__atl)return;fig.__atl=1;
 var D={};try{D=JSON.parse(fig.querySelector('.atl-data').textContent)}catch(e){}
 var svg=fig.querySelector('.atl-svg'),steps=D.steps||[],chips=[].slice.call(fig.querySelectorAll('.atl-step')),panel=fig.querySelector('.atl-panel'),all=fig.querySelector('.atl-all'),tip=fig.querySelector('.atl-tip'),stage=fig.querySelector('.atl-stage'),cur=-1,anim=null,home=svg.getAttribute('data-vb');
 function setVB(to){var a=vb(svg.getAttribute('viewBox')),b=vb(to),t0=null;cancelAnimationFrame(anim);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){svg.setAttribute('viewBox',to);zoom(b[2]);return}
  (function f(ts){if(t0==null)t0=ts;var t=Math.min(1,(ts-t0)/650),e=EASE(t);var c=a.map(function(v,i){return v+(b[i]-v)*e});svg.setAttribute('viewBox',c.map(function(v){return v.toFixed(1)}).join(' '));zoom(c[2]);if(t<1)anim=requestAnimationFrame(f)})(performance.now())}
 var W0=vb(home)[2],ANC=[].slice.call(svg.querySelectorAll('.atl-anc'));
 function zoom(w){var z=Math.max(.28,w/W0);ANC.forEach(function(g){g.setAttribute('transform','translate('+g.getAttribute('data-x')+','+g.getAttribute('data-y')+') scale('+z.toFixed(3)+')')})}
 function paint(){var n=steps.length;
  if(cur<0){svg.classList.remove('is-step');[].forEach.call(svg.querySelectorAll('.is-on'),function(e){e.classList.remove('is-on')});
   if(panel){panel.querySelector('.atl-pk').textContent=n?'Recorrido · '+n+' pasos':'';panel.querySelector('.atl-pt-t').textContent=D.introT||'Cómo leer este mapa';panel.querySelector('.atl-px').textContent=D.intro||'Pulsa los pasos de arriba o «Siguiente» para recorrerlo. Pasa por encima de los puntos para ver más.';var p=panel.querySelector('.atl-prev'),x=panel.querySelector('.atl-next');p.disabled=true;x.textContent='Empezar →';x.disabled=!n}
   if(all)all.hidden=true;chips.forEach(function(c){c.classList.remove('is-on');c.setAttribute('aria-selected','false')});setVB(home);return}
  var s=steps[cur];svg.classList.toggle('is-step',!!(s.on&&s.on.length));
  [].forEach.call(svg.querySelectorAll('[data-k]'),function(e){e.classList.toggle('is-on',s.on.indexOf(e.getAttribute('data-k'))>-1)});
  chips.forEach(function(c,i){c.classList.toggle('is-on',i===cur);c.setAttribute('aria-selected',i===cur?'true':'false')});
  if(chips[cur]&&chips[cur].scrollIntoView)try{chips[cur].scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}
  if(panel){panel.querySelector('.atl-pk').textContent='Paso '+(cur+1)+' de '+n;panel.querySelector('.atl-pt-t').textContent=s.t;panel.querySelector('.atl-px').textContent=s.text||'';var p=panel.querySelector('.atl-prev'),x=panel.querySelector('.atl-next');p.disabled=false;x.disabled=false;x.textContent=cur===n-1?'Ver todo ↺':'Siguiente →'}
  if(all)all.hidden=false;setVB(s.vb);mira(s.vb)}
 function mira(to){var x=fig.querySelector('.atl-scroll'),b=vb(to);if(!x||x.scrollWidth<x.clientWidth+5)return;
  function en(q){return [].map.call(svg.querySelectorAll(q),function(g){return (+g.getAttribute('data-x')-b[0])/b[2]}).filter(function(f){return f>=0&&f<=1})}
  var P=en('.atl-anc.is-on'),Q=en('.atl-pt.is-on');
  if(!P.length)[].forEach.call(svg.querySelectorAll('.is-on'),function(e){try{var r=e.getBBox(),i=Math.max(r.x,b[0]),d=Math.min(r.x+r.width,b[0]+b[2]);if(d>i)P.push(((i+d)/2-b[0])/b[2])}catch(z){}});
  P.sort(function(p,q){return p-q});var w=x.clientWidth/x.scrollWidth*.8,n=0,f=.5;
  P.forEach(function(p,i){var G=P.filter(function(q){return q>=p&&q<=p+w}),k=G.length;Q.forEach(function(q){if(q>=p&&q<=p+w)k+=9});if(k>n){n=k;f=(p+G[G.length-1])/2}});
  x.scrollTo({left:f*x.scrollWidth-x.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 function go(i){cur=i;paint()}
 chips.forEach(function(c,i){c.addEventListener('click',function(){go(cur===i?-1:i)})});
 if(all)all.addEventListener('click',function(){go(-1)});
 if(panel){panel.querySelector('.atl-next').addEventListener('click',function(){go(cur>=steps.length-1?-1:cur+1)});panel.querySelector('.atl-prev').addEventListener('click',function(){go(cur<=0?-1:cur-1)})}
 /* fichas de los puntos */
 function show(g){var t=g.getAttribute('data-t'),n=g.getAttribute('data-note');if(!t&&!n)return;tip.innerHTML='<b></b><span></span>';tip.firstChild.textContent=t;tip.lastChild.textContent=n||'';tip.hidden=false;
  var r=g.getBoundingClientRect(),sr=stage.getBoundingClientRect(),x=r.left-sr.left+r.width/2,y=r.top-sr.top;tip.style.left=Math.max(8,Math.min(sr.width-tip.offsetWidth-8,x-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,y-tip.offsetHeight-10)+'px'}
 [].forEach.call(svg.querySelectorAll('.atl-pt'),function(g){g.addEventListener('mouseenter',function(){show(g)});g.addEventListener('focus',function(){show(g)});g.addEventListener('mouseleave',function(){tip.hidden=true});g.addEventListener('blur',function(){tip.hidden=true});g.addEventListener('click',function(){show(g)})});
 var rb=fig.querySelector('.atl-real');if(rb)rb.addEventListener('click',function(){real(fig,D)});
 paint()}
/* mapa real: Leaflet con calles (OpenStreetMap) y vista satélite (Esri) */
var LL=0;
function needL(cb){if(window.L&&window.L.map){cb();return}if(LL){setTimeout(function(){needL(cb)},120);return}LL=1;
 var c=document.getElementById('atl-leaflet-css'),j=document.getElementById('atl-leaflet-js');if(!c||!j){cb(1);return}
 var st=document.createElement('style');st.textContent=c.textContent;document.head.appendChild(st);var sc=document.createElement('script');sc.onload=function(){cb()};sc.onerror=function(){LL=0;cb(1)};sc.src=j.getAttribute("data-src");document.head.appendChild(sc)}
function real(fig,D){needL(function(err){if(err||!window.L)return;
 var R=D.real||{},title=(fig.querySelector('.atl-title')||{}).textContent||'Mapa';
 var m=document.createElement('div');m.className='atl-modal';m.setAttribute('role','dialog');m.setAttribute('aria-label',title);
 m.innerHTML='<div class="atl-mbar"><b></b><button type="button" data-l="map" class="is-on">Mapa</button><button type="button" data-l="sat">Satélite</button><button type="button" data-x>Cerrar ✕</button></div><div class="atl-mmap"></div>';
 m.querySelector('b').textContent=title;document.body.appendChild(m);document.documentElement.style.overflow='hidden';
 var map=L.map(m.querySelector('.atl-mmap'),{zoomControl:true,attributionControl:true}),
  osm=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}),
  sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Imágenes &copy; Esri, Maxar, Earthstar Geographics'});
 osm.addTo(map);map.fitBounds(R.b||[[-60,-170],[75,170]],{padding:[20,20]});
 var fails=0;function bad(){if(++fails===6){var n=document.createElement('div');n.className='atl-mnote';n.textContent='No se han podido cargar las imágenes del mapa. Necesita conexión a internet.';m.appendChild(n)}}osm.on('tileerror',bad);sat.on('tileerror',bad);
 (R.rts||[]).forEach(function(r){L.polyline(r[0],{color:r[1],weight:4,opacity:.9,dashArray:r[2]?'8 8':null}).addTo(map)});
 (R.pts||[]).forEach(function(p){L.circleMarker([p[0],p[1]],{radius:8,color:'#fff',weight:2,fillColor:/^#/.test(p[4])?p[4]:'#b0532c',fillOpacity:1}).bindPopup('<b></b><br><span></span>').on('popupopen',function(e){var c=e.popup.getElement();c.querySelector('b').textContent=p[2];c.querySelector('span').textContent=p[3]||''}).addTo(map)});
 [].forEach.call(m.querySelectorAll('[data-l]'),function(b){b.addEventListener('click',function(){var s=b.getAttribute('data-l')==='sat';map.removeLayer(s?osm:sat);(s?sat:osm).addTo(map);[].forEach.call(m.querySelectorAll('[data-l]'),function(x){x.classList.toggle('is-on',x===b)})})});
 function close(){map.remove();m.remove();document.documentElement.style.overflow='';document.removeEventListener('keydown',esc)}
 function esc(e){if(e.key==='Escape')close()}
 m.querySelector('[data-x]').addEventListener('click',close);document.addEventListener('keydown',esc);setTimeout(function(){map.invalidateSize()},60)})}
function scan(){[].forEach.call(document.querySelectorAll('figure.atl'),init)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
addEventListener('hashchange',function(){setTimeout(scan,80)});
}();
