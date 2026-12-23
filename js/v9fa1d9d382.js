/* mint · integración del mapa Tinterra con el resto de Contraluz (v102)
   - «Continuar» en el mapa y marcador «Estás aquí»
   - tarjeta de posición en la portada y progreso en las tarjetas de ruta
   - en cada artículo: chip «En el mapa» y minimapa visual con ciudades conectadas
   - búsqueda: «Ver en el mapa» en cada resultado que es una ciudad
   - enlaces directos #/mapa-conocimiento/ciudad|ruta|pais/… y botón «Copiar enlace»
   - lista accesible: estado de lectura, «Ver en el mapa» y enlace para saltar a la lista */
(function(){'use strict';
var M=window.caMap;if(!M||!M.N)return;
var N=M.N,G=M.G,E=M.E,R=M.routes,P=M._P,ART=M.art,NIDS=Object.keys(N);
var LS_PROG='cuaderno-abierto-reading-v1';
function $(s,r){return(r||document).querySelector(s)}function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lj(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}}
function slug(t){return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function tc(t){t=String(t);return t===t.toUpperCase()?t.charAt(0)+t.slice(1).toLowerCase():t}
function zoneName(g){return P.zones[g]?tc(P.zones[g].name):(G[g]?G[g].name:g)}
function short(id){var e=N[id];return e.kind==='gt'?'#'+e.num+' '+e.short:(e.label||e.title)}
function deep(k,id){return '#/mapa-conocimiento/'+k+'/'+encodeURIComponent(k==='pais'?slug(zoneName(id)):id)}
function st(){try{return M.state()}catch(e){return null}}
var HREF={};NIDS.forEach(function(id){if(N[id].href)HREF[N[id].href]=id});
function nodeFor(sid){if(!sid)return null;sid=String(sid).replace(/^#\/?/,'').split(/[?#\/]/)[0];
if(HREF[sid])return HREF[sid];if(N[sid])return sid;
if(/^leyes-/.test(sid)&&N['libro-leyes'])return 'libro-leyes';
if(/^arte-parte-/.test(sid)&&N['libro-arte-hablar'])return 'libro-arte-hablar';
if((/^carnegie-/.test(sid)||sid==='libro-carnegie')&&N['carnegie'])return 'carnegie';
if(/^dummies-/.test(sid)&&N['libro-hablar-dummies'])return 'libro-hablar-dummies';
var b=sid.replace(/-(original|apuntes)$/,'');if(HREF[b])return HREF[b];if(HREF[b+'-apuntes'])return HREF[b+'-apuntes'];return null}
/* última lectura: la que se actualizó más recientemente en el progreso de lectura */
function lastRead(){var d=lj(LS_PROG),best=null,bt=0;Object.keys(d).forEach(function(k){var m=/^_updated_(.+)$/.exec(k);if(!m)return;var t=+d[k]||0,n=nodeFor(m[1]);if(n&&t>bt){bt=t;best={sid:m[1],node:n,pct:+d[m[1]]||0,t:t}}});return best}
/* ruta en curso: la más avanzada sin terminar; si no hay, «Empieza aquí» */
function activeRoute(){var s=st(),best=null,bf=-1;if(!s)return null;Object.keys(R).forEach(function(id){var q=s.routes[id];if(!q||q.done||!q.n)return;if(q.frac>bf){bf=q.frac;best=id}});
if(!best){best=R.empieza?'empieza':Object.keys(R)[0];if(s.routes[best]&&s.routes[best].done){var nd=Object.keys(R).filter(function(id){return !s.routes[id].done});best=nd[0]||best}}
var q=s.routes[best],i=q?q.steps.indexOf(false):0;if(i<0)i=0;return{id:best,r:R[best],q:q,i:i,step:R[best].steps[i]}}
function goMap(k,id){location.hash=deep(k,id)}

/* ---------- minimapa recortado del arte del atlas ---------- */
var IMGSRC='';function artSrc(){if(!IMGSRC)IMGSRC=M.img();return IMGSRC}
function miniMap(box,cx,cy,k,pins,lines){var src=artSrc();if(!src){box.hidden=true;return}
/* encuadre automático: que quepan todas las ciudades marcadas (con margen para las etiquetas) */
var bw=box.offsetWidth||760,bh=box.offsetHeight||220;if(pins.length>1){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pins.forEach(function(p){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)});
var kk=Math.min((bw-170)/Math.max(1,x1-x0),(bh-70)/Math.max(1,y1-y0));k=Math.max(.42,Math.min(k,kk));cx=(x0+x1)/2+40/k;cy=(y0+y1)/2}
var w=ART[2]*k,h=ART[3]*k,ox=(cx-ART[0])*k,oy=(cy-ART[1])*k;
var svg='';if(lines&&lines.length){svg='<svg class="mint-mm-l" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">';lines.forEach(function(l){svg+='<path d="M'+((l[0]-ART[0])*k).toFixed(1)+' '+((l[1]-ART[1])*k).toFixed(1)+' L'+((l[2]-ART[0])*k).toFixed(1)+' '+((l[3]-ART[1])*k).toFixed(1)+'" class="'+(l[4]||'')+'"/>'});svg+='<\/svg>'}
var a='<div class="mint-mm-in" style="width:'+w+'px;height:'+h+'px;transform:translate('+(-ox)+'px,'+(-oy)+'px)"><img src="'+src+'" alt="" width="'+Math.round(w)+'" height="'+Math.round(h)+'" style="width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px" decoding="async" draggable="false">'+svg;
pins.forEach(function(p){var x=(p.x-ART[0])*k,y=(p.y-ART[1])*k,tag=p.href?'a':'span';
a+='<'+tag+' class="mint-pin '+(p.cls||'')+'" style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;--c:'+(p.c||'#7a5a2a')+'"'+(p.href?' href="'+esc(p.href)+'"':'')+(p.title?' title="'+esc(p.title)+'"':'')+'><i><\/i>'+(p.lab?'<b>'+esc(p.lab)+'<\/b>':'')+'<\/'+tag+'>'});
box.innerHTML=a+'<\/div>'}
function nb(id){var o={};E.forEach(function(e){if(e.a===id)o[e.b]=(o[e.b]||0)+(e.c?e.c.length:1);else if(e.b===id)o[e.a]=(o[e.a]||0)+(e.c?e.c.length:1)});return Object.keys(o).sort(function(a,b){return o[b]-o[a]})}
function vis(s,id){return !s||!s.nodes[id]||s.nodes[id].vis!==false}

/* ---------- 1. mapa: «Continuar» + «Estás aquí» ---------- */
var sec=document.getElementById('mapa-conocimiento'),view=sec&&$('.km-view',sec),hud=sec&&$('.km-hud',sec);
var goEl=null,hereId=null;
function paintMap(){if(!sec||!hud)return;var lr=lastRead(),ar=activeRoute(),s=st();
var here=lr&&lr.node;if(here!==hereId){$$('.km-node.mint-here',sec).forEach(function(n){n.classList.remove('mint-here');var t=$('.mint-here-tag',n);t&&t.remove()});hereId=here;
if(here){var ne=$('.km-node[data-id="'+here+'"]',sec);if(ne){ne.classList.add('mint-here');var t=document.createElement('span');t.className='mint-here-tag';t.textContent='Estás aquí';ne.appendChild(t)}}}
if(!goEl){goEl=document.createElement('div');goEl.className='mint-go';goEl.setAttribute('role','group');goEl.setAttribute('aria-label','Seguir el viaje');hud.appendChild(goEl);
goEl.addEventListener('click',function(ev){var b=ev.target.closest('button[data-go]');if(!b)return;var k=b.getAttribute('data-k'),id=b.getAttribute('data-go');
if(k==='node'){try{M.select('node',id,{force:true})}catch(e){}}else if(k==='route'){try{M.select('route',id,{force:true})}catch(e){}}})}
var h='';
if(lr){h+='<button type="button" class="mint-go-b" data-k="node" data-go="'+lr.node+'" title="Volver a la última ciudad que visitaste"><span class="mint-go-k">Continuar<\/span><span class="mint-go-t">'+esc(N[lr.node].name)+'<\/span><span class="mint-go-s">'+esc(short(lr.node))+(lr.pct&&lr.pct<95?' · '+Math.round(lr.pct)+' %':'')+'<\/span><\/button>'}
if(ar&&ar.q){h+='<button type="button" class="mint-go-b is-route" data-k="route" data-go="'+ar.id+'" title="Ver la ruta en el mapa"><span class="mint-go-k">'+(ar.q.n?'Ruta en curso':'Primera ruta')+'<\/span><span class="mint-go-t">'+esc(ar.r.short||ar.r.title)+'<\/span><span class="mint-go-s">'+ar.q.n+' de '+ar.q.total+' · siguiente: '+esc(ar.step?ar.step.t:'')+'<\/span><\/button>'}
if(goEl.getAttribute('data-h')!==h){goEl.innerHTML=h;goEl.setAttribute('data-h',h)}
placeGo()}
function placeGo(){if(!goEl||!hud)return;var tl=$('.km-hud-tc',hud)||$('.km-hud-tl',hud),hr=hud.getBoundingClientRect(),r=tl.getBoundingClientRect(),r2=$('.km-hud-tl',hud).getBoundingClientRect();
goEl.style.top=Math.round(Math.max(r.bottom,r2.bottom)-hr.top+8)+'px'}

/* ---------- 2. portada: tarjeta de posición + progreso en las tarjetas de ruta ---------- */
function paintHome(){var c=document.getElementById('home-continue-reading');if(!c)return;var card=$('.mint-home',c);
if(!card){card=document.createElement('div');card.className='mint-home';c.appendChild(card)}
var lr=lastRead(),ar=activeRoute(),s=st(),node=lr?lr.node:(ar&&ar.step&&ar.step.node)||(ar&&ar.r.steps.filter(function(x){return x.node})[0]||{}).node;
var key=JSON.stringify([lr&&lr.node,lr&&Math.round(lr.pct),ar&&ar.id,ar&&ar.q&&ar.q.n]);if(card.getAttribute('data-k')===key)return;card.setAttribute('data-k',key);
var h='<div class="mint-home-map" aria-hidden="true"><\/div><div class="mint-home-tx"><span class="mint-eb">Tu viaje por Tinterra<\/span>';
if(lr)h+='<p class="mint-home-h">Estás en <b>'+esc(N[lr.node].name)+'<\/b>, '+esc(zoneName(N[lr.node].g))+'<\/p><p class="mint-home-p">Última lectura: '+esc(N[lr.node].kind==='gt'?N[lr.node].title:N[lr.node].title)+'<\/p>';
else h+='<p class="mint-home-h">Aún no has empezado el viaje<\/p><p class="mint-home-p">Cada lectura ilumina una ciudad del mapa y abre caminos hacia las demás.<\/p>';
if(ar&&ar.q)h+='<p class="mint-home-r"><span>'+(ar.q.n?'Ruta en curso':'Ruta recomendada')+': <b>'+esc(ar.r.title)+'<\/b> · '+ar.q.n+' de '+ar.q.total+'<\/span><span class="mint-bar"><i style="width:'+Math.round(ar.q.frac*100)+'%"><\/i><\/span><\/p>';
h+='<div class="mint-home-a">';
if(ar&&ar.step)h+='<a class="mint-btn is-pri" href="#/'+esc(ar.step.id)+'">'+(ar.q&&ar.q.n?'Siguiente paso':'Primer paso')+': '+esc(ar.step.t.length>44?ar.step.t.slice(0,42)+'…':ar.step.t)+' →<\/a>';
h+=lr?'<a class="mint-btn" href="'+deep('ciudad',lr.node)+'">Ver dónde estás en el mapa<\/a>':'<a class="mint-btn" href="'+deep('ruta',ar?ar.id:'empieza')+'">Ver la ruta en el mapa<\/a>';
h+='<\/div><\/div>';card.innerHTML=h;
if(node&&P.nodes[node]){var p=P.nodes[node],pins=[],lines=[];
if(ar&&ar.r){var prev=null;ar.r.steps.forEach(function(x,i){if(!x.node||!P.nodes[x.node])return;var q=P.nodes[x.node];if(prev)lines.push([prev.x,prev.y,q.x,q.y,'is-route']);prev=q;if(x.node!==node)pins.push({x:q.x,y:q.y,c:'#7b5ea7',cls:'is-step'+(ar.q&&ar.q.steps[i]?' is-done':''),title:x.t})})}
pins.push({x:p.x,y:p.y,c:G[N[node].g].color,cls:'is-here',lab:lr?'Estás aquí':N[node].name});
miniMap($('.mint-home-map',card),p.x,p.y,.62,pins,lines)}}
function paintRouteChips(){var s=st();if(!s)return;$$('a.rt-chip[data-route]').forEach(function(a){var id=a.getAttribute('data-route'),q=s.routes[id];if(!q||!R[id])return;
var b=$('.mint-rc',a);if(!b){b=document.createElement('span');b.className='mint-rc';a.appendChild(b);
var m=document.createElement('span');m.className='mint-rmap';m.setAttribute('role','link');m.tabIndex=0;m.title='Ver la ruta «'+R[id].title+'» en el mapa';m.textContent='Ver en el mapa';
var go=function(ev){ev.preventDefault();ev.stopPropagation();goMap('ruta',id)};m.addEventListener('click',go);m.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' ')go(ev)});a.appendChild(m)}
var t=q.done?'✓ Completada':'';if(b.getAttribute('data-t')!==t+q.frac){b.setAttribute('data-t',t+q.frac);b.title=q.n+' de '+q.total+' pasos';b.innerHTML='<span class="mint-bar"><i style="width:'+Math.round(q.frac*100)+'%"><\/i><\/span>'+(t?'<span>'+t+'<\/span>':'');a.classList.toggle('mint-done',!!q.done)}})}

/* ---------- 3. artículos: chip «En el mapa» + minimapa visual ---------- */
function curSid(){return(location.hash||'#/').replace(/^#\/?/,'').split(/[?#\/]/)[0]||'home'}
function paintArticle(){var sid=curSid(),id=nodeFor(sid);if(!id||sid==='mapa-conocimiento'||sid==='home')return;var se=document.getElementById(sid);if(!se||se.hidden)return;var s=st(),e=N[id];
if(!$('.mint-chip',se)){var h1=$('h1',se);if(h1){var a=document.createElement('a');a.className='mint-chip';a.href=deep('ciudad',id);a.style.setProperty('--c',G[e.g].color);
a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/><\/svg><span>En el mapa: <b>'+esc(e.name)+'<\/b> · '+esc(zoneName(e.g))+'<\/span>';
a.title='Ver esta lectura como ciudad en el mapa de Tinterra';h1.insertAdjacentElement('afterend',a)}}
var mk=document.getElementById('mini-km'),box=mk&&$('.mk-box',mk);if(!box||$('.mint-mm',box)||!P.nodes[id])return;
var p=P.nodes[id],pins=[],lines=[],ns=nb(id).slice(0,8),ar=activeRoute(),nxt=null;
if(ar&&ar.r){var ix=-1;ar.r.steps.forEach(function(x,i){if(x.node===id)ix=i});if(ix>=0){for(var j=ix+1;j<ar.r.steps.length;j++){var x=ar.r.steps[j];if(x.node&&x.node!==id&&P.nodes[x.node]){nxt={node:x.node,t:x.t,sid:x.id};break}}}}
ns.forEach(function(o){if(!P.nodes[o]||!vis(s,o))return;var q=P.nodes[o];lines.push([p.x,p.y,q.x,q.y,nxt&&nxt.node===o?'is-next':'']);pins.push({x:q.x,y:q.y,c:G[N[o].g].color,href:'#/'+N[o].href,title:N[o].title,lab:short(o),cls:(s&&s.nodes[o]&&s.nodes[o].state>0?'is-lit':'')+(nxt&&nxt.node===o?' is-next':'')})});
if(nxt&&ns.indexOf(nxt.node)<0&&vis(s,nxt.node)){var q=P.nodes[nxt.node];lines.push([p.x,p.y,q.x,q.y,'is-next']);pins.push({x:q.x,y:q.y,c:'#7b5ea7',href:'#/'+nxt.sid,title:nxt.t,lab:'Siguiente: '+short(nxt.node),cls:'is-next'})}
pins.push({x:p.x,y:p.y,c:G[e.g].color,cls:'is-here',lab:'Estás aquí'});
var wrap=document.createElement('div');wrap.className='mint-mm';
wrap.innerHTML='<div class="mint-mm-map" role="img" aria-label="Minimapa: '+esc(e.name)+' y las ciudades con las que conecta"><\/div><div class="mint-mm-bar"><span><b>'+esc(e.name)+'<\/b> · '+esc(zoneName(e.g))+(nxt?' · siguiente en tu ruta: <a href="#/'+esc(nxt.sid)+'">'+esc(nxt.t)+'<\/a>':'')+'<\/span><a class="mint-btn" href="'+deep('ciudad',id)+'">Abrir en el mapa →<\/a><\/div>';
box.insertBefore(wrap,box.firstChild);miniMap($('.mint-mm-map',wrap),p.x,p.y,1.05,pins,lines)}

/* ---------- 4. búsqueda: «Ver en el mapa» en cada resultado que es una ciudad ---------- */
function paintSearch(){$$('a.global-search-result:not([data-mint])').forEach(function(a){a.setAttribute('data-mint','1');var id=nodeFor(a.getAttribute('href'));if(!id)return;
var m=document.createElement('a');m.className='mint-sr';m.href=deep('ciudad',id);m.title='Ver «'+N[id].title+'» en el mapa';
m.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/><\/svg>Ver en el mapa';
m.addEventListener('click',closeSearch);a.insertAdjacentElement('afterend',m)})}
function closeSearch(){var sb=$('.search-box.open'),inp=document.getElementById('site-search');try{(inp||document).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true}))}catch(e){}
setTimeout(function(){var o=$('.search-box.open');if(o){var c=$('.search-box.open [aria-label*="errar"],.search-box.open .search-close',document);if(c)c.click();else o.classList.remove('open')}},60)}
var srT=0;function srSoon(){clearTimeout(srT);srT=setTimeout(paintSearch,260)}
document.addEventListener('input',srSoon,true);document.addEventListener('keyup',function(ev){if(ev.key==='Enter')srSoon()},true);

/* ---------- 5. panel del mapa: «Copiar enlace» ---------- */
var panel=document.getElementById('km-panel');
function copyTxt(t,cb){var ok=function(){cb(true)},ko=function(){try{var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var r=document.execCommand('copy');ta.remove();cb(r)}catch(e){cb(false)}};
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,ko);else ko()}
function paintPanel(){if(!panel||$('.mint-copy',panel))return;var u=M.ui&&M.ui.sel;if(!u)return;var k=u.k==='node'?'ciudad':u.k==='route'?'ruta':u.k==='zone'?'pais':null;if(!k)return;
var b=document.createElement('button');b.type='button';b.className='mint-copy';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/><\/svg><span>Copiar enlace a '+(k==='ciudad'?'esta ciudad':k==='ruta'?'esta ruta':'este país')+'<\/span>';
var url=location.href.split('#')[0]+deep(k,u.id);b.setAttribute('data-url',url);
b.addEventListener('click',function(){copyTxt(url,function(ok){var sp=$('span',b);sp.textContent=ok?'Enlace copiado ✓':'Copia este enlace: '+url;b.classList.toggle('is-ok',ok)})});
var anchor=$('.kp-alt',panel)||$('.kp-open',panel);if(anchor)anchor.insertAdjacentElement('afterend',b);else panel.appendChild(b)}
if(panel&&window.MutationObserver)new MutationObserver(function(){paintPanel()}).observe(panel,{childList:true});

/* ---------- 6. lista accesible ---------- */
function paintList(){var lb=document.getElementById('km-listbox');if(!lb)return;var s=st();
$$('.km-item',lb).forEach(function(it){var a=$(':scope>a[href]',it);if(!a)return;var id=nodeFor(a.getAttribute('href'));if(!id)return;
var q=s&&s.nodes[id],t=!q?'':q.read||q.state>=2?'Leída':q.p>0||q.pct>=5?'Empezada · '+Math.round((q.units?q.p*100:q.pct)||0)+' %':'Sin leer';
var b=$('.mint-li',it);if(!b){b=document.createElement('span');b.className='mint-li';it.insertBefore(b,$('.km-conn',it));
var m=document.createElement('a');m.className='mint-li-map';m.href=deep('ciudad',id);m.textContent='Ver en el mapa';m.setAttribute('aria-label','Ver «'+N[id].title+'» en el mapa');it.insertBefore(m,$('.km-conn',it))}
if(b.textContent!==t){b.textContent=t;b.className='mint-li s-'+slug(t.split(' ')[0])}})}
if(sec&&!$('.mint-skip',sec)){var sk=document.createElement('a');sk.className='mint-skip';sk.href='#/mapa-conocimiento';sk.textContent='Saltar el mapa e ir a la lista de temas';
sk.addEventListener('click',function(ev){ev.preventDefault();var lb=document.getElementById('km-listbox');if(!lb)return;lb.open=true;var su=$('summary',lb);try{lb.scrollIntoView({block:'start'})}catch(e){}su&&su.focus()});sec.insertBefore(sk,sec.firstChild)}

/* descripción emergente de los botones del mapa cuando solo muestran el icono */
if(sec)sec.addEventListener('pointerover',function(ev){var b=ev.target.closest&&ev.target.closest('.km-hud-tr .km-hb');if(!b)return;var sp=$(':scope>span',b);if(sp&&sp.textContent&&!b.getAttribute('data-tt-own')){if(b.title&&b.title!==b.getAttribute('data-tt'))b.setAttribute('data-tt-own','1');else{b.title=sp.textContent;b.setAttribute('data-tt',sp.textContent)}}});
/* ---------- ciclo ---------- */
function onMap(){return /^#\/mapa-conocimiento/.test(location.hash)}
function all(){try{if(onMap()){paintMap();paintList()}var sid=curSid();if(sid==='home'||sid===''){paintHome();paintRouteChips()}else if(!onMap())paintArticle();paintRouteChips();paintSearch()}catch(e){if(window.console)console.warn('mint',e)}}
function later(){[120,900,1800,3200].forEach(function(d){setTimeout(all,d)})}
window.addEventListener('hashchange',later);window.addEventListener('storage',later);window.addEventListener('ca-xp',function(){setTimeout(all,200)});
window.addEventListener('resize',function(){clearTimeout(later.r);later.r=setTimeout(placeGo,150)});
if(document.readyState==='complete')later();else window.addEventListener('load',later);
window.caMint={lastRead:lastRead,activeRoute:activeRoute,nodeFor:nodeFor,deep:deep,refresh:all,miniMap:miniMap,short:short,zoneName:zoneName,esc:esc,curSid:curSid,nb:nb,lj:lj,slug:slug,st:st,vis:vis,artSrc:artSrc,goMap:goMap};
})();

/* mint2 · v103: celebración al terminar, «qué leer ahora», diario de viaje, repaso espaciado,
   notas por ciudad, «Mapa» en el menú, exportar/importar progreso e imagen para compartir */
(function(){'use strict';
var M=window.caMap,T=window.caMint;if(!M||!M.N||!T)return;
var N=M.N,G=M.G,E=M.E,C=M.C||{},R=M.routes,P=M._P,ART=M.art,NIDS=Object.keys(N);
var esc=T.esc,short=T.short,zoneName=T.zoneName,deep=T.deep,nodeFor=T.nodeFor,st=T.st;
function $(s,r){return(r||document).querySelector(s)}function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
var DAY=864e5,REVIEW_DAYS=21,LS_PROG='cuaderno-abierto-reading-v1';
var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}

/* ---------- almacén propio ---------- */
var K='ca.mint.v1',S;
function load(){try{S=JSON.parse(localStorage.getItem(K)||'null')}catch(e){S=null}if(!S||typeof S!=='object')S={};
S.v=1;S.done=S.done||{};S.rt=S.rt||{};S.log=S.log||[];S.notes=S.notes||{};S.vis=S.vis||{};S.pw=S.pw||0}
load();
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function logEv(k,id,x,t){S.log.push({t:t||Date.now(),k:k,id:id||null,x:x==null?null:x});if(S.log.length>800)S.log=S.log.slice(-800)}
function isDone(q){return !!q&&(q.read||q.done||(q.units&&q.p>=.999))}
function started(q){return !!q&&(isDone(q)||q.p>0||q.pct>=5)}
function upd(){var d=T.lj(LS_PROG),o={};Object.keys(d).forEach(function(k){var m=/^_updated_(.+)$/.exec(k);if(!m)return;var id=nodeFor(m[1]);if(id)o[id]=Math.max(o[id]||0,+d[k]||0)});return o}
function touch(id,u){return Math.max(S.vis[id]||0,(u||upd())[id]||0,S.done[id]||0)}
function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fdate(t,y){var d=new Date(t);return d.getDate()+' '+MES[d.getMonth()]+(y?' '+d.getFullYear():'')}
function ago(t){var d=Math.floor((Date.now()-t)/DAY);return d<=0?'hoy':d===1?'ayer':'hace '+d+' días'}
function cname(c){return C[c]||c}

/* primera vez: el progreso anterior cuenta, pero sin celebraciones ni fechas inventadas */
function init(){if(S.init)return;var s=st();if(!s)return;var u=upd();
NIDS.forEach(function(id){if(isDone(s.nodes[id]))S.done[id]=u[id]||1});
Object.keys(u).sort(function(a,b){return u[a]-u[b]}).forEach(function(id){if(u[id]>1)logEv('visit',id,null,u[id])});
Object.keys(R).forEach(function(r){if(s.routes[r]&&s.routes[r].done)S.rt[r]=1});
S.pw=s.provsWon||0;S.init=Date.now();save()}

/* ---------- seguimiento: visitas, ciudades terminadas, rutas, provincias ---------- */
function curNode(){var sid=T.curSid();if(!sid||sid==='home'||sid==='mapa-conocimiento')return null;var se=document.getElementById(sid);if(!se||se.hidden)return null;return nodeFor(sid)}
function track(){var s=st();if(!s)return;init();var ch=false,now=Date.now(),cur=curNode(),fresh=[];
if(cur){if(!S.vis[cur]||dayKey(S.vis[cur])!==dayKey(now)){logEv('visit',cur);ch=true}S.vis[cur]=now;ch=true}
NIDS.forEach(function(id){if(isDone(s.nodes[id])&&!S.done[id]){S.done[id]=now;logEv('done',id);fresh.push(id);ch=true}});
Object.keys(R).forEach(function(r){var q=s.routes[r];if(q&&q.done&&!S.rt[r]){S.rt[r]=now;logEv('route',r);ch=true}});
if((s.provsWon||0)>S.pw){logEv('prov',null,s.provsWon);S.pw=s.provsWon;ch=true}
if(ch)save();
if(cur&&fresh.indexOf(cur)>=0)setTimeout(function(){celebrate(cur)},700)}

/* ---------- 2. qué leer ahora ---------- */
function rec(from){var s=st(),u=upd(),src=from?[from]:[],w={},why={};
if(!src.length){var lr=T.lastRead();if(lr)src=[lr.node]}
if(!src.length){var ar=T.activeRoute();if(ar&&ar.step&&ar.step.node&&!isDone(s.nodes[ar.step.node]))return{id:ar.step.node,c:[],route:ar.r.title}}
E.forEach(function(e){src.forEach(function(f){var o=e.a===f?e.b:e.b===f?e.a:null;if(!o||N[o].kind==='hub'||isDone(s&&s.nodes[o]))return;var k=(e.c||[]).length||1;w[o]=(w[o]||0)+k+(N[o].kind==='main'?.5:0);why[o]=(why[o]||[]).concat(e.c||[])})});
var ids=Object.keys(w).sort(function(a,b){return w[b]-w[a]});
if(!ids.length){var all=NIDS.filter(function(id){return N[id].kind!=='hub'&&!isDone(s&&s.nodes[id])&&s.nodes[id]&&s.nodes[id].vis});if(!all.length)return null;return{id:all[0],c:[]}}
var c=[];(why[ids[0]]||[]).forEach(function(x){if(c.indexOf(x)<0)c.push(x)});return{id:ids[0],c:c.slice(0,2),from:src[0]}}
function recHtml(r,lead){if(!r)return'';return'<span class="mint2-rec">'+(lead||'Qué leer ahora')+': <a href="#/'+esc(N[r.id].href)+'">'+esc(N[r.id].kind==='gt'?N[r.id].title:N[r.id].title)+'<\/a>'+(r.c&&r.c.length?' <small>· en común: '+esc(r.c.map(cname).join(' · '))+'<\/small>':r.route?' <small>· siguiente paso de «'+esc(r.route)+'»<\/small>':'')+'<\/span>'}

/* ---------- 4. repaso espaciado ---------- */
function reviewList(){var s=st(),u=upd(),out=[];NIDS.forEach(function(id){if(N[id].kind==='hub'||!isDone(s&&s.nodes[id]))return;var t=touch(id,u);if(t>1&&Date.now()-t>=REVIEW_DAYS*DAY)out.push({id:id,t:t,d:Math.floor((Date.now()-t)/DAY)})});return out.sort(function(a,b){return a.t-b.t})}
function reviewHref(id){return'#/'+N[id].href}
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[data-mint-review]');if(!a)return;try{sessionStorage.setItem('mint-lsum',a.getAttribute('data-mint-review'))}catch(e){}},true);
function goLsum(){var id=null;try{id=sessionStorage.getItem('mint-lsum')}catch(e){}if(!id)return;var cur=curNode();if(cur!==id)return;try{sessionStorage.removeItem('mint-lsum')}catch(e){}
var se=document.getElementById(T.curSid()),ls=se&&$('.lsum',se);if(ls)setTimeout(function(){try{ls.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}catch(e){ls.scrollIntoView()}},500)}
function paintFade(){var sec=document.getElementById('mapa-conocimiento');if(!sec)return;var L={};reviewList().forEach(function(r){L[r.id]=r});
$$('.km-node',sec).forEach(function(n){var id=n.getAttribute('data-id'),r=L[id],on=!!r;if(n.classList.contains('mint-fade')!==on)n.classList.toggle('mint-fade',on);
var b=$('.mint-fade-tag',n);if(on&&!b){b=document.createElement('span');b.className='mint-fade-tag';b.textContent='↻';b.title='Leída hace tiempo: toca repasarla';n.appendChild(b)}else if(!on&&b)b.remove();
if(on)n.style.setProperty('--fade',Math.min(1,(r.d-REVIEW_DAYS)/40+.35).toFixed(2))})}

/* ---------- 5. notas por ciudad ---------- */
function notesEl(id,where){var w=document.createElement('div');w.className='mint2-notes';w.setAttribute('data-id',id);var tid='mint2-n-'+where+'-'+id;
w.innerHTML='<label for="'+tid+'">Tus notas sobre esta ciudad<\/label><textarea id="'+tid+'" rows="3" placeholder="Ideas, questions, connections… saved only in this browser"><\/textarea><span class="mint2-nst" aria-live="polite"><\/span>';
var ta=$('textarea',w),stt=$('.mint2-nst',w),tm=0;ta.value=S.notes[id]&&S.notes[id].x||'';
ta.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){load();var v=ta.value.trim();if(v){var nw=!S.notes[id];S.notes[id]={x:ta.value,t:Date.now()};if(nw)logEv('note',id)}else delete S.notes[id];save();stt.textContent='Guardado ✓';setTimeout(function(){stt.textContent=''},1600)},450)});
ta.addEventListener('keydown',function(ev){ev.stopPropagation()});return w}

/* ---------- panel del mapa: notas, repaso, recomendación ---------- */
var panel=document.getElementById('km-panel');
function paintPanel2(){if(!panel)return;var u=M.ui&&M.ui.sel;if(!u||u.k!=='node'||$('.mint2-pext',panel))return;var id=u.id;if(N[id].kind==='hub')return;var s=st(),q=s&&s.nodes[id];
var box=document.createElement('div');box.className='mint2-pext';var h='';
var rv=reviewList().filter(function(r){return r.id===id})[0];
if(rv)h+='<div class="mint2-review"><b>↻ Toca repasar<\/b><span>La leíste '+ago(rv.t)+'. Un repaso rápido con el resumen exprés la vuelve a encender.<\/span><a class="mint-btn" data-mint-review="'+id+'" href="'+reviewHref(id)+'">Repasar con el resumen exprés →<\/a><\/div>';
var r=rec(id);if(r&&r.id!==id)h+='<div class="mint2-next"><span class="mint2-k">Después de esta ciudad<\/span><button type="button" data-go2="'+r.id+'">'+esc(N[r.id].name)+' · '+esc(short(r.id))+(r.c.length?'<small>En común: '+esc(r.c.map(cname).join(' · '))+'<\/small>':'')+'<\/button><\/div>';
box.innerHTML=h;box.appendChild(notesEl(id,'p'));
var b=$('button[data-go2]',box);if(b)b.addEventListener('click',function(){try{M.select('node',b.getAttribute('data-go2'),{force:true})}catch(e){}});
var after=$('.mint-copy',panel)||$('.kp-alt',panel)||$('.kp-open',panel);if(after)after.insertAdjacentElement('afterend',box);else panel.appendChild(box)}
if(panel&&window.MutationObserver)new MutationObserver(function(){setTimeout(paintPanel2,0)}).observe(panel,{childList:true});

/* ---------- artículo y portada ---------- */
function paintArticle2(){var id=curNode();if(!id)return;var mm=$('#mini-km .mint-mm');if(!mm||$('.mint2-art',mm))return;var x=document.createElement('div');x.className='mint2-art';
var r=rec(id);x.innerHTML=r&&r.id!==id?'<p class="mint2-recp">'+recHtml(r,'Qué leer ahora')+'<\/p>':'';x.appendChild(notesEl(id,'a'));mm.appendChild(x);goLsum()}
function paintHome2(){var tx=$('.mint-home .mint-home-tx');if(!tx||$('.mint2-home',tx))return;var x=document.createElement('div');x.className='mint2-home';var h='',r=rec(null),rv=reviewList();
if(r)h+='<p>'+recHtml(r,'Te recomiendo')+'<\/p>';
if(rv.length)h+='<p class="mint2-rvh">↻ Para repasar: <a data-mint-review="'+rv[0].id+'" href="'+reviewHref(rv[0].id)+'">'+esc(N[rv[0].id].name)+'<\/a>'+(rv.length>1?' y '+(rv.length-1)+' más':'')+'<\/p>';
h+='<p><button type="button" class="mint2-diary-open">📖 Abrir tu diario de viaje<\/button><\/p>';x.innerHTML=h;var ac=$('.mint-home-a',tx);tx.insertBefore(x,ac)}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('.mint2-diary-open');if(b){ev.preventDefault();openDiary(b)}});

/* ---------- 6. «Mapa» en el menú del sitio ---------- */
function paintNav(){var nav=document.getElementById('site-nav');if(!nav)return;var a=$('.mint-navmap',nav);
if(!a){a=document.createElement('a');a.className='mint-navmap';a.href='#/mapa-conocimiento';a.textContent='Mapa';a.title='Mapa del conocimiento';
var ref=$$(':scope>a',nav).filter(function(x){return /Sobre|About/.test(x.textContent)})[0];nav.insertBefore(a,ref||null)}
a.classList.toggle('is-on',/^#\/mapa-conocimiento/.test(location.hash))}

/* ---------- 1. celebración al terminar una lectura ---------- */
var celEl=null,lastFocus=null;
function closeCel(){if(!celEl)return;celEl.remove();celEl=null;document.removeEventListener('keydown',celKey,true);if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
function celKey(ev){if(ev.key==='Escape'){ev.stopPropagation();closeCel()}else if(ev.key==='Tab'&&celEl){var f=$$('a[href],button',celEl);if(!f.length)return;var i=f.indexOf(document.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}}
function celebrate(id){if(celEl||!N[id]||!P.nodes[id])return;var s=st(),e=N[id],p=P.nodes[id];lastFocus=document.activeElement;
var ns=T.nb(id).filter(function(o){return P.nodes[o]&&N[o].kind!=='hub'}).slice(0,6),r=rec(id),pins=[],lines=[];
ns.forEach(function(o,i){var q=P.nodes[o];lines.push([p.x,p.y,q.x,q.y,r&&r.id===o?'is-next':'']);pins.push({x:q.x,y:q.y,c:G[N[o].g].color,lab:short(o),cls:'mint2-pop'+(isDone(s.nodes[o])?' is-lit':'')+(r&&r.id===o?' is-next':''),title:N[o].title})});
pins.push({x:p.x,y:p.y,c:G[e.g].color,cls:'is-here mint2-lit',lab:e.name});
var stt=s.routes,rt=Object.keys(R).filter(function(k){return S.rt[k]>1&&Date.now()-S.rt[k]<6e4})[0];
celEl=document.createElement('div');celEl.className='mint2-ov';celEl.setAttribute('role','dialog');celEl.setAttribute('aria-modal','true');celEl.setAttribute('aria-labelledby','mint2-cel-t');
celEl.innerHTML='<div class="mint2-cel"><div class="mint2-cel-map" aria-hidden="true"><\/div><div class="mint2-cel-tx"><span class="mint-eb">Ciudad iluminada<\/span><h2 id="mint2-cel-t">'+esc(e.name)+'<\/h2>'+
'<p>Has terminado «'+esc(e.title)+'». '+(ns.length?'Desde aquí salen '+ns.length+' caminos hacia otras lecturas.':'')+'<\/p>'+(rt?'<p class="mint2-cel-rt">🏁 Además has completado la ruta «'+esc(R[rt].title)+'».<\/p>':'')+
'<div class="mint-home-a">'+(r?'<a class="mint-btn is-pri" href="#/'+esc(N[r.id].href)+'">Siguiente ciudad: '+esc(N[r.id].name)+' →<\/a>':'')+'<a class="mint-btn" href="'+deep('ciudad',id)+'">Ver en el mapa<\/a><button type="button" class="mint-btn mint2-x">Seguir aquí<\/button><\/div><\/div><\/div>';
document.body.appendChild(celEl);T.miniMap($('.mint2-cel-map',celEl),p.x,p.y,1,pins,lines);
celEl.addEventListener('click',function(ev){if(ev.target===celEl||ev.target.closest('.mint2-x')||ev.target.closest('a[href]'))setTimeout(closeCel,ev.target.closest('a[href]')?30:0)});
document.addEventListener('keydown',celKey,true);var f=$('.mint-btn.is-pri',celEl)||$('.mint2-x',celEl);setTimeout(function(){f&&f.focus()},60)}

/* ---------- 3. diario de viaje (+7 copia del progreso, +8 imagen) ---------- */
var dEl=null,dFocus=null;
function closeDiary(){if(!dEl)return;dEl.remove();dEl=null;document.removeEventListener('keydown',dKey,true);document.documentElement.classList.remove('mint2-lock');if(dFocus&&dFocus.focus)try{dFocus.focus()}catch(e){}}
function dKey(ev){if(!dEl)return;if(ev.key==='Escape'){ev.stopPropagation();closeDiary()}else if(ev.key==='Tab'){var f=$$('a[href],button:not([disabled]),textarea,input,[tabindex="0"]',dEl).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var i=f.indexOf(document.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}}
function evText(e){var n=e.id&&N[e.id];switch(e.k){case'visit':return n?'Visitaste <a href="#/'+esc(n.href)+'">'+esc(n.name)+'<\/a> <small>'+esc(short(e.id))+'<\/small>':'';
case'done':return n?'✦ Iluminaste <a href="'+deep('ciudad',e.id)+'">'+esc(n.name)+'<\/a> <small>'+esc(short(e.id))+'<\/small>':'';
case'route':return R[e.id]?'🏁 Completaste la ruta <a href="'+deep('ruta',e.id)+'">'+esc(R[e.id].title)+'<\/a>':'';
case'prov':return'⚑ Conquistaste una provincia <small>('+e.x+' en total)<\/small>';case'note':return n?'✎ Escribiste una nota en '+esc(n.name):''}return''}
function diaryHtml(){var s=st(),u=upd(),vis=0,dn=0,tot=0;NIDS.forEach(function(id){if(N[id].kind==='hub')return;tot++;if(u[id]||S.vis[id]||started(s.nodes[id]))vis++;if(isDone(s.nodes[id]))dn++});
var rtot=Object.keys(R).length,rdn=Object.keys(R).filter(function(k){return s.routes[k]&&s.routes[k].done}).length,nn=Object.keys(S.notes).length,disc=($('#mapa-conocimiento .km-stat-f')||{}).textContent||'';
var h='<div class="mint2-dg"><header><div><span class="mint-eb">Contraluz · Tinterra<\/span><h2 id="mint2-d-t">Diario de viaje<\/h2><\/div><button type="button" class="mint2-dx" aria-label="Cerrar el diario">✕<\/button><\/header><div class="mint2-db">';
h+='<dl class="mint2-stats"><div><dt>Ciudades visitadas<\/dt><dd>'+vis+' <small>de '+tot+'<\/small><\/dd><\/div><div><dt>Iluminadas<\/dt><dd>'+dn+'<\/dd><\/div><div><dt>Rutas completadas<\/dt><dd>'+rdn+' <small>de '+rtot+'<\/small><\/dd><\/div><div><dt>Provincias<\/dt><dd>'+(s.provsWon||0)+'<\/dd><\/div>'+(disc?'<div><dt>Descubierto<\/dt><dd>'+esc(disc)+'<\/dd><\/div>':'')+'<div><dt>Notas<\/dt><dd>'+nn+'<\/dd><\/div><\/dl>';
var r=rec(null);if(r)h+='<p class="mint2-dl">'+recHtml(r,'Siguiente parada recomendada')+'<\/p>';
var rv=reviewList();h+='<section><h3>Para repasar<\/h3>'+(rv.length?'<ul class="mint2-rv">'+rv.map(function(x){return'<li><b>'+esc(N[x.id].name)+'<\/b> <small>'+esc(short(x.id))+' · leída '+ago(x.t)+'<\/small> <a data-mint-review="'+x.id+'" href="'+reviewHref(x.id)+'">Repasar →<\/a><\/li>'}).join('')+'<\/ul>':'<p class="mint2-empty">Nada pendiente. Las ciudades que leíste hace más de '+REVIEW_DAYS+' días aparecerán aquí y se irán apagando en el mapa.<\/p>')+'<\/section>';
var L=S.log.slice().reverse().filter(function(e){return evText(e)}).slice(0,160),cur='',tl='';
L.forEach(function(e){var k=dayKey(e.t);if(k!==cur){if(cur)tl+='<\/ul>';cur=k;tl+='<h4>'+fdate(e.t,true)+'<\/h4><ul class="mint2-tl">'}tl+='<li>'+evText(e)+'<\/li>'});if(cur)tl+='<\/ul>';
h+='<section><h3>Tu recorrido<\/h3>'+(tl||'<p class="mint2-empty">Aún no hay etapas. Cada lectura que abras quedará apuntada aquí.<\/p>')+'<\/section>';
var NT=Object.keys(S.notes).filter(function(id){return N[id]}).sort(function(a,b){return S.notes[b].t-S.notes[a].t});
h+='<section><h3>Tus notas<\/h3>'+(NT.length?NT.map(function(id){return'<div class="mint2-nt"><a href="'+deep('ciudad',id)+'">'+esc(N[id].name)+'<\/a> <small>'+esc(short(id))+' · '+fdate(S.notes[id].t)+'<\/small><p>'+esc(S.notes[id].x).replace(/\n/g,'<br>')+'<\/p><\/div>'}).join(''):'<p class="mint2-empty">Puedes escribir notas en el panel de cada ciudad del mapa o al final de cada artículo.<\/p>')+'<\/section>';
h+='<section><h3>Compartir tu mapa<\/h3><p class="mint2-empty">Crea una imagen de tu Tinterra con las ciudades iluminadas y las rutas completadas.<\/p><button type="button" class="mint-btn is-pri mint2-img">Crear imagen<\/button><div class="mint2-imgout"><\/div><\/section>';
h+='<section><h3>Tu progreso en otro navegador<\/h3><p class="mint2-empty">El progreso se guarda solo en este navegador. Descárgalo en un archivo para recuperarlo en otro ordenador o si borras los datos del navegador.<\/p><div class="mint-home-a"><button type="button" class="mint-btn mint2-exp">⇩ Exportar progreso<\/button><label class="mint-btn mint2-impl">⇧ Importar progreso<input type="file" accept="application/json,.json" class="mint2-imp"><\/label><\/div><div class="mint2-impout" aria-live="polite"><\/div><\/section>';
return h+'<\/div><\/div>'}
function openDiary(from){if(dEl)return;track();dFocus=from||document.activeElement;dEl=document.createElement('div');dEl.className='mint2-ov mint2-dov';dEl.setAttribute('role','dialog');dEl.setAttribute('aria-modal','true');dEl.setAttribute('aria-labelledby','mint2-d-t');dEl.innerHTML=diaryHtml();document.body.appendChild(dEl);document.documentElement.classList.add('mint2-lock');
document.addEventListener('keydown',dKey,true);setTimeout(function(){var x=$('.mint2-dx',dEl);x&&x.focus()},40);
dEl.addEventListener('click',function(ev){var t=ev.target;if(t===dEl||t.closest('.mint2-dx')){closeDiary();return}if(t.closest('a[href^="#/"]')){setTimeout(closeDiary,20);return}
if(t.closest('.mint2-exp'))exportProg();else if(t.closest('.mint2-img'))makeImage($('.mint2-imgout',dEl),t.closest('.mint2-img'));else if(t.closest('.mint2-impgo'))doImport();else if(t.closest('.mint2-impno')){$('.mint2-impout',dEl).innerHTML='';pend=null}});
$('.mint2-imp',dEl).addEventListener('change',function(ev){var f=ev.target.files&&ev.target.files[0];if(f)readImport(f);ev.target.value=''})}

/* ---------- 7. exportar / importar ---------- */
function keysOf(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^(cuaderno-abierto|ca\.|toc-oculto)/.test(k))o[k]=localStorage.getItem(k)}return o}
function download(name,href){var a=document.createElement('a');a.href=href;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500)}
function stamp(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function exportProg(){var data=keysOf(),j=JSON.stringify({app:'cuaderno-abierto',v:1,exported:new Date().toISOString(),data:data},null,1);
var url;try{url=URL.createObjectURL(new Blob([j],{type:'application/json'}))}catch(e){url='data:application/json;charset=utf-8,'+encodeURIComponent(j)}
download('cuaderno-abierto-progreso-'+stamp()+'.json',url);var o=$('.mint2-impout',dEl);if(o)o.innerHTML='<p class="mint2-ok">Progreso exportado: '+Object.keys(data).length+' apartados guardados en el archivo.<\/p>'}
var pend=null;
function readImport(f){var rd=new FileReader();rd.onload=function(){var o=$('.mint2-impout',dEl);try{var j=JSON.parse(rd.result);if(!j||j.app!=='cuaderno-abierto'||!j.data||typeof j.data!=='object')throw 0;
var ks=Object.keys(j.data).filter(function(k){return /^(cuaderno-abierto|ca\.|toc-oculto)/.test(k)&&typeof j.data[k]==='string'});if(!ks.length)throw 0;pend={ks:ks,d:j.data};
o.innerHTML='<div class="mint2-warn"><p>Este archivo es del '+esc(String(j.exported||'').slice(0,10))+' y trae '+ks.length+' apartados. <b>Sustituirá el progreso actual de este navegador.<\/b><\/p><div class="mint-home-a"><button type="button" class="mint-btn is-pri mint2-impgo">Importar y recargar<\/button><button type="button" class="mint-btn mint2-impno">Cancelar<\/button><\/div><\/div>'}
catch(e){pend=null;o.innerHTML='<p class="mint2-err">Ese archivo no es una copia del progreso de Contraluz.<\/p>'}};rd.readAsText(f)}
function doImport(){if(!pend)return;var o={};pend.ks.forEach(function(k){o[k]=pend.d[k]});try{sessionStorage.setItem('mint-import',JSON.stringify(o))}catch(e){}
Object.keys(keysOf()).forEach(function(k){localStorage.removeItem(k)});pend.ks.forEach(function(k){try{localStorage.setItem(k,pend.d[k])}catch(e){}});pend=null;location.reload()}

/* ---------- 8. imagen para compartir ---------- */
function makeImage(out,btn){var src=T.artSrc();if(!src||!out)return;btn.disabled=true;btn.textContent='Dibujando…';var im=new Image();
im.onload=function(){var fl=document.fonts&&document.fonts.load?Promise.all([document.fonts.load('400 40px "IM Fell English SC"'),document.fonts.load('400 20px "IM Fell English"'),document.fonts.load('600 18px "Schibsted Grotesk"')]).catch(function(){}):Promise.resolve();
fl.then(function(){try{draw(im,out)}catch(e){out.innerHTML='<p class="mint2-err">No se pudo crear la imagen en este navegador.<\/p>'}btn.disabled=false;btn.textContent='Volver a crear'})};im.src=src}
function draw(im,out){var s=st(),k=1.1,W=Math.round(ART[2]*k),HM=Math.round(ART[3]*k),FB=96,H=HM+FB,cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');
function X(x){return(x-ART[0])*k}function Y(y){return(y-ART[1])*k}
c.drawImage(im,0,0,W,HM);
/* niebla: pergamino velado salvo alrededor de las ciudades descubiertas */
var fg=document.createElement('canvas');fg.width=W;fg.height=HM;var f=fg.getContext('2d');f.fillStyle='rgba(236,226,200,.82)';f.fillRect(0,0,W,HM);f.globalCompositeOperation='destination-out';
NIDS.forEach(function(id){var q=s.nodes[id],p=P.nodes[id];if(!q||!q.vis||!p)return;var r=isDone(q)?150:started(q)?120:90,g=f.createRadialGradient(X(p.x),Y(p.y),r*.35,X(p.x),Y(p.y),r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');f.fillStyle=g;f.beginPath();f.arc(X(p.x),Y(p.y),r,0,7);f.fill()});
c.drawImage(fg,0,0);
/* rutas completadas o en curso */
Object.keys(R).forEach(function(rid){var q=s.routes[rid];if(!q||!q.done)return;var pts=R[rid].steps.filter(function(x){return x.node&&P.nodes[x.node]&&s.nodes[x.node]&&s.nodes[x.node].vis}).map(function(x){return P.nodes[x.node]});if(pts.length<2)return;
c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(42,22,8,.4)';c.lineWidth=8;c.beginPath();pts.forEach(function(p,i){i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y))});c.stroke();
c.strokeStyle='#b8860b';c.lineWidth=4.5;c.setLineDash([1,9]);c.stroke();c.restore()});
/* ciudades */
NIDS.forEach(function(id){var q=s.nodes[id],p=P.nodes[id];if(!q||!q.vis||!p)return;var x=X(p.x),y=Y(p.y),col=G[N[id].g].color,dn=isDone(q),sd=started(q),r=N[id].kind==='main'?11:N[id].kind==='hub'?15:8;
if(dn){var g=c.createRadialGradient(x,y,0,x,y,r*3.2);g.addColorStop(0,'rgba(255,214,120,.75)');g.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*3.2,0,7);c.fill()}
c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=dn?col:'#f7f0dc';c.fill();c.lineWidth=dn?3:2.5;c.strokeStyle=dn?'#fff':col;c.stroke();
if(sd&&!dn){c.beginPath();c.moveTo(x,y);c.arc(x,y,r-2,-Math.PI/2,Math.PI/2);c.closePath();c.fillStyle=col;c.fill()}
if(dn||(sd&&N[id].kind!=='gt')){var t=N[id].name;c.font='400 '+(N[id].kind==='gt'?14:17)+'px "IM Fell English SC",Georgia,serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(247,240,220,.95)';c.strokeText(t,x,y-r-8);c.fillStyle='#2a1a0c';c.fillText(t,x,y-r-8)}});
c.textAlign='center';c.fillStyle='#3a2410';c.font='400 '+Math.round(22*k)+'px "IM Fell English SC",Georgia,serif';try{c.letterSpacing='5px'}catch(e){}c.fillText('TINTERRA',X(190),Y(663));try{c.letterSpacing='0px'}catch(e){}
c.font='italic 400 '+Math.round(13*k)+'px "IM Fell English",Georgia,serif';c.fillText('El mundo por descubrir',X(190),Y(681));c.font='400 '+Math.round(8.5*k)+'px "IM Fell English SC",Georgia,serif';c.fillText('ATLAS DE CONTRALUZ',X(190),Y(697));
/* banda inferior */
var dn=0,tot=0,rdn=0;NIDS.forEach(function(id){if(N[id].kind==='hub')return;tot++;if(isDone(s.nodes[id]))dn++});Object.keys(R).forEach(function(r){if(s.routes[r]&&s.routes[r].done)rdn++});
var disc=(($('#mapa-conocimiento .km-stat-f')||{}).textContent||'').trim();
c.fillStyle='#2a1a0c';c.fillRect(0,HM,W,FB);c.fillStyle='#b8860b';c.fillRect(0,HM,W,3);
c.textAlign='left';c.fillStyle='#f6ead2';c.font='400 34px "IM Fell English SC",Georgia,serif';c.fillText('Mi viaje por Tinterra',36,HM+46);
c.font='500 17px "Schibsted Grotesk",system-ui,sans-serif';c.fillStyle='#d9c9ad';c.fillText('Contraluz · apuntes y lectura crítica',36,HM+76);
c.textAlign='right';c.font='600 20px "Schibsted Grotesk",system-ui,sans-serif';c.fillStyle='#f6ead2';c.fillText(dn+' de '+tot+' ciudades iluminadas · '+rdn+' rutas'+(disc?' · '+disc+' descubierto':''),W-36,HM+46);
c.font='500 16px "Schibsted Grotesk",system-ui,sans-serif';c.fillStyle='#d9c9ad';c.fillText(fdate(Date.now(),true),W-36,HM+76);
var url=cv.toDataURL('image/png'),name='mi-tinterra-'+stamp()+'.png';
out.innerHTML='<img class="mint2-shot" alt="Tu mapa de Tinterra con '+dn+' ciudades iluminadas" src="'+url+'"><div class="mint-home-a"><a class="mint-btn is-pri" href="'+url+'" download="'+name+'">⇩ Descargar imagen (PNG)<\/a><\/div>';
var a=$('a[download]',out);a.addEventListener('click',function(ev){ev.stopPropagation()},true)}

/* ---------- mapa: botón del diario ---------- */
function paintMapBtn(){var g=$('#mapa-conocimiento .mint-go');if(!g||$('.mint2-diary-open',g))return;var b=document.createElement('button');b.type='button';b.className='mint-go-b mint2-diary-open is-diary';b.innerHTML='<span class="mint-go-k">Diario de viaje<\/span><span class="mint-go-s">Recorrido, repasos, notas e imagen<\/span>';g.appendChild(b)}

/* ---------- menús de la cabecera: se abren al pasar el ratón (sin depender de las media queries del navegador) ---------- */
(function(){var nav=document.getElementById('site-nav');if(!nav)return;
function desk(){var b=$('.nav-chevron',nav);return !!b&&b.offsetParent!==null&&!document.documentElement.classList.contains('v28-menu-open')&&window.innerWidth>=821}
function st(g){var b=$('.nav-chevron',g);return b&&b.getAttribute('aria-expanded')==='true'}
function open(g){if(!st(g)){var b=$('.nav-chevron',g);g._mintHov=true;b&&b.click()}}
function close(g){if(st(g)&&g._mintHov){var b=$('.nav-chevron',g);g._mintHov=false;b&&b.click()}}
$$('.nav-group',nav).forEach(function(g){var t=0;
g.addEventListener('pointerenter',function(ev){if(ev.pointerType!=='mouse'||!desk())return;clearTimeout(t);$$('.nav-group',nav).forEach(function(o){if(o!==g)close(o)});t=setTimeout(function(){open(g)},60)});
g.addEventListener('pointerleave',function(ev){if(ev.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(function(){if(g.matches(':hover')||g.contains(document.activeElement)&&document.activeElement!==$('.nav-chevron',g))return;close(g)},320)});
var b=$('.nav-chevron',g);if(b)b.addEventListener('click',function(ev){if(ev.isTrusted&&g._mintHov&&st(g)){ev.preventDefault();ev.stopImmediatePropagation();g._mintHov=false}},true)})})();
/* ---------- ciclo ---------- */
function all(){try{track();paintNav();if(/^#\/mapa-conocimiento/.test(location.hash)){paintFade();paintMapBtn();paintPanel2()}else{paintArticle2();paintHome2();goLsum()}}catch(e){if(window.console)console.warn('mint2',e)}}
function later(){[200,1000,2000,3400].forEach(function(d){setTimeout(all,d)})}
window.addEventListener('hashchange',later);window.addEventListener('storage',function(){load();later()});window.addEventListener('ca-xp',function(){setTimeout(all,300)});
setInterval(function(){if(!document.hidden)all()},3000);
if(document.readyState==='complete')later();else window.addEventListener('load',later);
window.caMint2={store:function(){return S},celebrate:celebrate,openDiary:openDiary,rec:rec,reviewList:reviewList,track:track,makeImage:makeImage};
})();
