/* Mapa de Tinterra (v98 · cartografía antigua, provincias, modos, ejército, velas, minimapa) · base v95 · pantalla completa, zoom con niveles de detalle, niebla en canvas, ciudades que se iluminan y rutas que despejan países */
(function(){
if(window.__caMap)return;
var sec=document.getElementById('mapa-conocimiento');if(!sec)return;
var dEl=document.getElementById('km-data'),pEl=document.getElementById('km-prog'),iEl=document.getElementById('km-img');if(!dEl||!pEl||!iEl)return;
var D,P,IMG_=null;try{D=JSON.parse(dEl.textContent);P=JSON.parse(pEl.textContent)}catch(e){return}
/* v131 · las imágenes de Tinterra (3,4 MB) solo se leen al abrir el modo explorador */
function gI(){if(!IMG_){try{IMG_=JSON.parse(iEl.textContent)}catch(e){IMG_={}}var B=window.__caB;Object.keys(IMG_).forEach(function(k){var m=new RegExp('^@'+'@B(\\d+)@'+'@$').exec(IMG_[k]);if(m&&B)IMG_[k]=B[+m[1]]})}return IMG_}
window.__caMap=1;
var view=sec.querySelector('.km-view'),svg=sec.querySelector('.km-under'),svgO=sec.querySelector('.km-over'),svgTU=null,svgT=splitText(),cvF=sec.querySelector('.km-fogc'),panel=document.getElementById('km-panel'),pw=document.getElementById('km-pw');
if(!view||!svg||!svgO||!cvF||!panel||!pw)return;
var N=D.nodes,E=D.edges,G=D.groups,C=D.concepts,NIDS=Object.keys(N),GIDS=Object.keys(G);
var NS='http://www.w3.org/2000/svg';
function CNm(g){var n=(P.zones[g]||{}).name||G[g].name;return n.charAt(0)+n.slice(1).toLowerCase()}
var LS_PROG='cuaderno-abierto-reading-v1',LS_READ='cuaderno-abierto-read-v1',LS_SUM='ca.lsum.v1',LS_MAP='ca.map.v1';
var ALI={gt1:'gt1s',gt1s:'gt1',gt2:'gt2s',gt2s:'gt2'};
var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var ROUTE={};P.routes.forEach(function(r){ROUTE[r.id]=r});
function VK(id){return id==='gametheory-serie'?'hub':N[id].kind==='gt'?'gt':'main'}
function parseRings(d){return d.split('Z').filter(function(t){return t.length>3}).map(function(t){return t.replace(/^M/,'').split('L').map(function(p){var q=p.split(' ');return[+q[0],+q[1]]})})}
function inPoly(rs,x,y){var c=false;for(var r=0;r<rs.length;r++){var R=rs[r];for(var i=0,j=R.length-1;i<R.length;j=i++){var xi=R[i][0],yi=R[i][1],xj=R[j][0],yj=R[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}}return c}
Object.keys(P.zones).forEach(function(g){var z=P.zones[g];z.rings=parseRings(z.d);z.parts.forEach(function(p){p.rings=parseRings(p.d)});
var bb=[1e9,1e9,-1e9,-1e9];z.rings.forEach(function(R){R.forEach(function(q){bb[0]=Math.min(bb[0],q[0]);bb[1]=Math.min(bb[1],q[1]);bb[2]=Math.max(bb[2],q[0]);bb[3]=Math.max(bb[3],q[1])})});z.bb=bb});
var PROV={};P.provs.forEach(function(p){PROV[p.id]=p});
var CH={},RSEG={};Object.keys(P.chains).forEach(function(c){P.chains[c].forEach(function(id,i){CH[id]={c:c,i:i}})});
P.roads.forEach(function(r){var m=r.id.split(':');RSEG[m[0]+':'+m[1]]=r.pl});

/* ---------- utilidades ---------- */
function $(s,r){return(r||sec).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||sec).querySelectorAll(s))}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lj(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function sj(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function fmt(m){m=Math.round(m);if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return r?h+' h '+r+' min':h+' h'}
function svgEl(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
function plural(n,a,b){return n+' '+(n===1?a:b)}
function clamp(v,a,b){return v<a?a:v>b?b:v}

/* ---------- progreso del lector ---------- */
function reader(){var a=lj(LS_READ,[]),o=lj(LS_PROG,{}),set={};if(!Array.isArray(a))a=[];a.forEach(function(i){set[i]=1});
return{read:function(id){return!!set[id]||(+o[id]||0)>=95},pct:function(id){return set[id]?100:Math.min(100,+o[id]||0)}}}
function sumInfo(S,k){var a=S[k]||{},b=S[ALI[k]]||{};return{done:!!(a.done||b.done),ideas:Math.max((a.ideas||[]).length,(b.ideas||[]).length)}}
function unitProg(u,R,S){var read=false,pct=0,done=false,ideas=0,has=!!(u.sk&&u.sk.length);
u.rids.forEach(function(r){if(R.read(r))read=true;pct=Math.max(pct,R.pct(r))});
(u.sk||[]).forEach(function(k){var s=sumInfo(S,k);if(s.done)done=true;ideas=Math.max(ideas,s.ideas)});
return{read:read,pct:pct,done:done,ideas:ideas,has:has,rf:read?1:Math.min(1,pct/95),sf:done?1:Math.min(.7,ideas/5*.7)}}
function nodeProg(id,R,S){var m=P.nodes[id],q;
if(m.units){var reads=0,dones=0,hasN=0,w=0,sum=0;
m.units.forEach(function(u){var x=unitProg(u,R,S);if(x.read)reads++;if(x.done)dones++;if(x.has)hasN++;w+=1+(x.has?1:0);sum+=x.rf+(x.has?x.sf:0)});
var p=w?sum/w:0,st=p<=0?0:p>=.999?3:p>=.2?2:1;
return{units:true,n:m.units.length,reads:reads,dones:dones,hasN:hasN,p:p,state:st,read:reads>0,done:dones>0,has:hasN>0}}
q=unitProg(m,R,S);var p2=q.has?(q.rf+q.sf)/2:q.rf;
var st2=(q.read&&(q.done||!q.has))?3:(q.read||q.done)?2:(q.pct>=5||q.ideas>0)?1:0;
return{units:false,p:p2,state:st2,read:q.read,done:q.done,pct:q.pct,ideas:q.ideas,has:q.has}}

/* ---------- niebla: huecos ---------- */
function cov(h,x,y){if(h.t==='c'){var d=Math.sqrt((x-h.x)*(x-h.x)+(y-h.y)*(y-h.y))/h.r;return d<=.58?1:d>=1?0:(1-d)/.42}
if(h.t==='a')return 1;
if(h.t==='z'){var dx=x-h.cx,dy=y-h.cy,e=Math.sqrt(dx*dx+dy*dy)/h.r;if(e>=1||!inPoly(h.rings,x,y))return 0;return e<=.58?1:(1-e)/.42}
return inPoly(h.rings,x,y)?1:0}
function qrad(q,f){var t=f*20,i=Math.min(19,Math.floor(t)),u=t-i;return q[i]+(q[i+1]-q[i])*u}
function covAt(H,x,y){var m=0;for(var i=0;i<H.length;i++){var c=cov(H[i],x,y);if(c>m)m=c;if(m>=1)break}return m}

function compute(fogOn){
var R=reader(),S=lj(LS_SUM,{}),nodes={},lit=0;
NIDS.forEach(function(id){var q=nodeProg(id,R,S);q.x=P.nodes[id].x;q.y=P.nodes[id].y;nodes[id]=q;if(q.state>=2)lit++});
var routes={};P.routes.forEach(function(r){var n=0,det=[];r.steps.forEach(function(s){var ok=r.kind==='sum'?sumInfo(S,s.sum||'~').done:R.read(s.id);if(ok)n++;det.push(ok)});
routes[r.id]={n:n,total:r.steps.length,frac:n/r.steps.length,done:n>=r.steps.length,steps:det}});
var zones={};GIDS.forEach(function(g){var z=P.zones[g],c=0;z.routes.forEach(function(id){c+=routes[id].frac});c=z.routes.length?c/z.routes.length:0;
var all=z.routes.length>0&&z.routes.every(function(id){return routes[id].done}),tot=0,lt=0;
NIDS.forEach(function(id){if(N[id].g===g){tot++;if(nodes[id].state>=2)lt++}});zones[g]={cz:c,cleared:all,lit:lt,total:tot,fog:100}});
var holes=[];var allClear=GIDS.every(function(g){return zones[g].cleared});if(allClear)holes.push({key:'a:all',t:'a'});
GIDS.forEach(function(g){var z=P.zones[g],en=P.nodes[z.entry];holes.push({key:'s:'+g,t:'c',x:en.x,y:en.y,r:z.er||80});
if(zones[g].cleared)holes.push({key:'f:'+g,t:'f',g:g,rings:z.rings});
else if(zones[g].cz>0){var f=Math.min(.97,.06+.9*zones[g].cz);z.parts.forEach(function(p,i){if(p.grow)holes.push({key:'z:'+g+':'+i,t:'z',g:g,i:i,cx:p.cx,cy:p.cy,r:qrad(p.q,f)/.79,rings:p.rings})})}});
NIDS.forEach(function(id){var q=nodes[id],bonus=VK(id)==='gt'?-14:0;if(q.p>0)holes.push({key:'n:'+id,t:'c',x:q.x,y:q.y,r:58+68*q.p+bonus});else if(PEEK[id])holes.push({key:'p:'+id,t:'c',x:q.x,y:q.y,r:92})});
NIDS.forEach(function(id){var q=nodes[id];q.vis=fogOn?covAt(holes,q.x,q.y)>=.5:true});
var provs={},pwon=0;P.provs.forEach(function(p){var lit=0,anyv=false;p.nodes.forEach(function(id){if(nodes[id].state>=2)lit++;if(nodes[id].vis)anyv=true});
var won=p.nodes.length>0&&lit===p.nodes.length;if(won)pwon++;provs[p.id]={lit:lit,total:p.nodes.length,won:won,vis:fogOn?(anyv||covAt(holes,p.cx,p.cy)>=.5):true}});
var found=0,edges=E.map(function(e,i){var a=nodes[e.a],b=nodes[e.b],vis=a.vis&&b.vis,f=vis&&a.state>=2&&b.state>=2;if(f)found++;
return{vis:vis,found:f,seen:vis&&!f&&(a.state>=2||b.state>=2)}});
GIDS.forEach(function(g){var z=P.zones[g],tot=z.samples.length,cl=0;z.samples.forEach(function(p){if(!fogOn||covAt(holes,p[0],p[1])>=.5)cl++});
zones[g].fog=tot?Math.round(100-100*cl/tot):0});
var zc=0,fogAvg=0;GIDS.forEach(function(g){if(zones[g].cleared)zc++;fogAvg+=zones[g].fog});
return{nodes:nodes,routes:routes,zones:zones,holes:holes,edges:edges,lit:lit,found:found,zonesCleared:zc,fog:Math.round(fogAvg/GIDS.length),provs:provs,provsWon:pwon}}

function signature(st){var a=[];NIDS.forEach(function(id){var q=st.nodes[id];a.push(q.state+''+Math.round(q.p*50)+(q.vis?'v':'h'))});
st.edges.forEach(function(e){a.push(e.found?'f':e.seen?'s':e.vis?'v':'h')});
P.routes.forEach(function(r){a.push(st.routes[r.id].n)});P.provs.forEach(function(p){var v=st.provs[p.id];a.push((v.won?'w':'u')+(v.vis?'v':'h')+v.lit)});a.push(fogOn?1:0);a.push(Object.keys(PEEK).join('|'));return a.join(',')}

/* ---------- estado de la interfaz ---------- */
var MAP=lj(LS_MAP,null),firstVisit=!MAP;MAP=MAP||{};MAP.seen=MAP.seen||{};MAP.found=MAP.found||{};MAP.hs=MAP.hs||{};
if(['countries','progress','terrain'].indexOf(MAP.mode)<0)MAP.mode='countries';if(['auto','day','dusk','night'].indexOf(MAP.tod)<0)MAP.tod='auto';
var fogOn=MAP.fog!==false;var LITE=MAP.lite===true||(MAP.lite!==false&&MAP.liteAuto===true),FS=[],slowN=0;
var UI={sel:null,hover:null,flt:'all',hp:null},PEEK={};
var ST=compute(fogOn),SIG='',BUILT=false;
var provEl={},pflagEl={},plEl={},PBB={},nodeEl={},edgeEl=[],eglowEl=[],ehitEl=[],elabEl=[],roadEl=[],roadHEl=[],islEl={},islLab={},zprog={},clab={};

function paintLite(){view.classList.toggle('km-lite',LITE);var b=$('.km-litebtn');if(b){b.setAttribute('aria-pressed',LITE?'true':'false');b.title=LITE?'Modo fluido: sin luces, mesa ni relieve inclinado, para que el mapa vaya más suave. Pulsa para ver todos los efectos.':'Todos los efectos. Si el mapa va a tirones, pulsa para el modo fluido.';b.querySelector('span').textContent=LITE?'Fluido':'Efectos'}}
function setLite(on,auto){if(on===LITE)return;LITE=on;if(auto)MAP.liteAuto=true;else{MAP.lite=on;if(!on)MAP.liteAuto=false}saveMap();paintLite();if(!on){if(gI().table&&!IM.table)loadImg('table',gI().table);if(gI().room&&!IM.room)loadImg('room',gI().room)}syncHi();rasterReset();allDirty();kick();if(auto)say('Modo fluido activado: menos efectos para que el mapa vaya suave. Puedes cambiarlo con el botón ⚡ Fluido.')}
function saveMap(){MAP.v=4;MAP.fog=fogOn;sj(LS_MAP,MAP)}

/* =====================================================================
   CÁMARA: centro (cx,cy) en el mundo y zoom z (1 = hoja entera en pantalla).
   Todo movimiento es una transformación CSS de .km-cam (GPU): rotateX(θ) · scale(s) · translate(-c).
   Las ciudades (pins) se colocan en pantalla con la misma proyección, sin tocar el SVG.
   Al alejarse (z<1) el plano se inclina hasta ver la mesa en perspectiva.
   ===================================================================== */
var SH=P.sheet.box,FT=[18,2,970,684],SHW=FT[2]-FT[0],SHH=FT[3]-FT[1],SCX=(FT[0]+FT[2])/2,SCY=(FT[1]+FT[3])/2,ART=P.sheet.art,TB=P.table;
var ZMIN=.5,ZMAX=6,TMAX=48;
var VW=0,VH=0,DPR=1,S0=1,B=1,PD=1100,CS={s:1,th:0,c:1,sn:0};
var cam={cx:SCX,cy:SCY,z:1},A=null,Z=null,INR=null,userMoved=false,lastZB=-1,fitted=false,syncZ=-1,idleT=0,hiOn=false;
var lastHz=-1,miniDirty=true,miniLast=0,miniShown=false,dirtyCam=true,dirtyFog=true,maskDirty=true,raf2=0,lastTs=0,PINS=[],RPINS=[];
var hazeEl=sec.querySelector('.km-haze'),ambEl=sec.querySelector('.km-amb'),ptipEl=sec.querySelector('.km-ptip'),miniEl=document.getElementById('km-mini'),miniCv=miniEl&&miniEl.querySelector('canvas'),camEl=sec.querySelector('.km-cam'),roomEl=sec.querySelector('.km-room'),tableEl=sec.querySelector('.km-table'),artEl=sec.querySelector('.km-art'),pinsEl=sec.querySelector('.km-pins'),rpinsEl=sec.querySelector('#km-rpins');
/* Los textos del SVG se vuelven a maquetar cada vez que cambia la escala de la cámara. Si están en el mismo SVG que las islas
   y caminos, cada fotograma de zoom obliga a repintar y rasterizar todo el mapa. Se separan en un SVG propio (su propia capa):
   el texto se recalcula solo, y la geografía se queda rasterizada. */
function splitText(){var U=sec.querySelector('.km-under'),O=sec.querySelector('.km-over');if(!U||!O)return O;
/* dos capas, para respetar la niebla: los nombres de lugares van bajo la niebla (como estaban) y los de los países, encima */
var TU=O.cloneNode(false);TU.setAttribute('class','km-svg km-txt km-txtu');TU.setAttribute('aria-hidden','true');U.parentNode.insertBefore(TU,U.nextSibling);
var T=O.cloneNode(false);T.setAttribute('class','km-svg km-over km-txt');T.setAttribute('aria-hidden','true');O.parentNode.insertBefore(T,O.nextSibling);
[].forEach.call(U.querySelectorAll(':scope>.km-terr,:scope>.km-pls'),function(g){TU.appendChild(g)});
var ed=U.querySelector('.km-edges');if(ed){var ge=document.createElementNS('http://www.w3.org/2000/svg','g');ge.setAttribute('class','km-edges km-elabs');ge.setAttribute('pointer-events','none');
[].forEach.call(ed.querySelectorAll('.km-elabel'),function(t){ge.appendChild(t)});TU.appendChild(ge)}
[].forEach.call(O.querySelectorAll(':scope>.km-clab,:scope>.km-deco'),function(g){T.appendChild(g)});
[].forEach.call(U.querySelectorAll('text'),function(t){TU.appendChild(t)});[].forEach.call(O.querySelectorAll('text'),function(t){T.appendChild(t)});
svgTU=TU;return T}
function mobile(){return window.innerWidth<760}
function tiltOf(z){if(LITE||z>=1)return 0;var t=clamp((1-z)/(1-ZMIN),0,1);return TMAX*t*t*(3-2*t)}
function ze(z){return z>=1?z:Math.pow(z,.45)}
function calcCS(){CS.s=S0*ze(cam.z);CS.th=tiltOf(cam.z);var r=CS.th*Math.PI/180;CS.c=Math.cos(r);CS.sn=Math.sin(r)}
function sc(){return S0*ze(cam.z)}
/* proyección: mundo → desplazamiento desde el centro de la vista (misma matemática que CSS: rotateX + perspective) */
function proj(x,y){var X=(x-cam.cx)*CS.s,Y=(y-cam.cy)*CS.s,f=PD/(PD-Y*CS.sn);return{x:X*f,y:Y*CS.c*f,f:f}}
function unproj(u,v){var den=PD*CS.c+v*CS.sn;if(den<PD*.08)den=PD*.08;var Y=v*PD/den,f=PD/(PD-Y*CS.sn);return{dx:(u/f)/CS.s,dy:Y/CS.s}}
function worldToScreen(x,y){var p=proj(x,y);return{x:VW/2+p.x,y:VH/2+p.y,f:p.f}}
function screenToWorld(sx,sy){calcCS();var o=unproj(sx-VW/2,sy-VH/2);return{x:cam.cx+o.dx,y:cam.cy+o.dy}}
function anchorAt(wx,wy,sx,sy){calcCS();var o=unproj(sx-VW/2,sy-VH/2);cam.cx=wx-o.dx;cam.cy=wy-o.dy}
function insets(){var m=mobile();return{l:10,r:10,t:m?104:100,b:m?122:66}}
function panelOpen(){return pw.classList.contains('is-open')}
function panelInset(){var m=mobile();if(!panelOpen())return{r:0,b:0};return m?{r:0,b:pw.offsetHeight}:{r:pw.offsetWidth+28,b:0}}
function layout(){var r=view.getBoundingClientRect();VW=Math.round(r.width);VH=Math.round(r.height);if(VW<10||VH<10)return false;
DPR=Math.min(window.devicePixelRatio||1,2);var m=mobile(),i=insets(),pr=m?0:352+28;
S0=Math.max(.05,Math.min((VW-i.l-i.r-pr)/SHW,(VH-i.t-i.b)/SHH));
B=clamp(11/(13*S0),1,2.2);ZMAX=Math.min(12,6*Math.pow(B,.9));
PD=Math.round(Math.max(700,VH*1.25));view.style.perspective=PD+'px';
dirtyCam=dirtyFog=true;return true}
function fitState(withPanel){var i=insets(),m=mobile(),pr=m?0:(withPanel&&panelOpen()?pw.offsetWidth+28:0),s=S0;
var scx=(i.l+VW-i.r-pr)/2,scy=(i.t+VH-i.b)/2;return{cx:SCX-(scx-VW/2)/s,cy:SCY-(scy-VH/2)/s,z:1}}
function clampCam(){var s=sc(),hw=VW/(2*s),hh=VH/(2*s);cam.z=clamp(cam.z,ZMIN,ZMAX);
/* v124: la hoja no puede salirse de la vista. Si la vista es mayor que la hoja, la hoja se mueve dentro de ella;
   si es menor (con zoom), se puede asomar un poco de mesa por el borde, pero no perder el mapa */
var ax=function(c,he,a,b){var hs=(b-a)/2,m=(a+b)/2,r=he>=hs?Math.max(hs*.25,he-hs):hs-he+he*.25;return clamp(c,m-r,m+r)};cam.cx=ax(cam.cx,hw,SH[0],SH[2]);cam.cy=ax(cam.cy,hh,SH[1],SH[3])}
function kick(){if(!raf2)raf2=requestAnimationFrame(frame)}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function allDirty(){dirtyCam=true}
function animTo(cx,cy,z,dur){z=clamp(z,ZMIN,ZMAX);Z=null;INR=null;
if(reduce||!dur){cam.cx=cx;cam.cy=cy;cam.z=z;clampCam();allDirty();kick();return}
A={t0:0,dur:dur,fcx:cam.cx,fcy:cam.cy,fz:Math.log(cam.z),tcx:cx,tcy:cy,tz:Math.log(z)};kick()}
function zoomAt(sx,sy,z,smooth){z=clamp(z,ZMIN,ZMAX);var w=screenToWorld(sx,sy);A=null;INR=null;userMoved=true;
if(reduce||!smooth){cam.z=z;anchorAt(w.x,w.y,sx,sy);clampCam();allDirty();kick();return}
Z={t:Math.log(z),wx:w.x,wy:w.y,ax:sx,ay:sy};kick()}
function zoomBy(k){var t=Z?Math.exp(Z.t):cam.z;zoomAt(VW/2,VH/2-0,t*k,true)}
function flyFit(){var f=fitState(true);userMoved=false;animTo(f.cx,f.cy,1,700)}
/* centra un punto del mundo en la zona libre de la pantalla (descontando panel y barras) */
function focusPoint(x,y,z,dur){var i=insets(),pi=panelInset(),s=S0*ze(z);
var scx=(i.l+VW-i.r-pi.r)/2,scy=(i.t+VH-i.b-pi.b)/2;userMoved=true;
animTo(x-(scx-VW/2)/s,y-(scy-VH/2)/s,z,dur===undefined?750:dur)}
function focusRect(x0,y0,x1,y1,zmin,zmax){var i=insets(),pi=panelInset(),aw=VW-i.l-i.r-pi.r-30,ah=VH-i.t-i.b-pi.b-30;
var z=Math.min(aw/((x1-x0)*S0),ah/((y1-y0)*S0));z=clamp(z,zmin||1,zmax||4);focusPoint((x0+x1)/2,(y0+y1)/2,z)}
function zFor(id){var vk=VK(id),zm=Math.pow(16/(13*S0*B),1/.45),z=vk==='gt'?Math.max(3,2*Math.pow(B,1.82)):vk==='hub'?zm*.85:zm;return Math.max(cam.z,Math.min(ZMAX,z))}
function focusNode(id,dur){var p=P.nodes[id];if(!p)return;focusPoint(p.x,p.y,zFor(id),dur)}

/* ---- imágenes: hoja (baja y alta resolución), mesa y sala; nubes para el lienzo de niebla ---- */
var IM={},hiReq=false;
function px(e,b){e.style.left=b[0]+'px';e.style.top=b[1]+'px';e.style.width=b[2]+'px';e.style.height=b[3]+'px'}
function loadImg(k,b64,cb){var im=new Image(),done=function(){IM[k]=im;place(k,im);dirtyFog=true;kick();cb&&cb()};im.src=/^(\.\.\/)?img\//.test(b64)?b64:'data:image/webp;base64,'+b64;
if(im.decode)im.decode().then(done,done);else im.onload=done}
function place(k,im){
if(k==='lo'||k==='hi'){im.className=k;im.alt='';im.decoding='async';im.draggable=false;artEl.appendChild(im);if(k==='hi'){prewarm(im);syncVis()}}
else if(k==='table'){var d=TB.decor,b=TB.box;im.decoding='async';im.className='km-decor';im.alt='';im.draggable=false;px(im,[d[0]-b[0],d[1]-b[1],d[2],d[3]]);tableEl.appendChild(im)}
else if(k==='room'){im.decoding='async';im.className='km-roomimg';im.alt='';im.draggable=false;roomEl.appendChild(im)}
else if(k==='wood'){tableEl.style.backgroundImage='url('+im.src+')'}}
/* sube la textura grande a la GPU en un momento tranquilo: se muestra 2 px de la imagen durante unos fotogramas */
function prewarm(im){im.style.cssText='visibility:visible;clip-path:inset(99.7% 99.7% 0 0)';requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(function(){im.style.cssText=''},160)})})}
function loadHi(){if(!hiReq){hiReq=true;loadImg('hi',gI().hi)}}
function startImages(){if(startImages.done)return;startImages.done=1;loadImg('lo',gI().lo,function(){setTimeout(prepMini,900);if(!mobile()||(navigator.deviceMemory||0)>=4)setTimeout(loadHi,1500)});
if(gI().wood)loadImg('wood',gI().wood);if(gI().table&&!LITE)loadImg('table',gI().table);if(gI().room&&!LITE)loadImg('room',gI().room);loadImg('fa',gI().fa);loadImg('fb',gI().fb)}
px(artEl,ART);px(tableEl,TB.box);
var fctx=cvF.getContext('2d'),sheetP=null;
function maybeSheet(){if(!sheetP&&window.Path2D)sheetP=new Path2D(P.sheet.d);return sheetP}
/* niebla: lienzo en coordenadas del mundo (solo se repinta si cambian los huecos o con la deriva lenta) */
function drawFog(ts){var c=fctx,FB=TB.fog,fs=cvF.width/FB[2];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cvF.width,cvF.height);
if(!fogOn||!IM.fa||!IM.fb)return;if(maskDirty)buildMask();
c.setTransform(fs,0,0,fs,-FB[0]*fs,-FB[1]*fs);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
c.save();var sp=maybeSheet();if(sp)c.clip(sp);
var dx=reduce?0:Math.sin(ts/9000)*16,dy=reduce?0:Math.cos(ts/11500)*6;
c.drawImage(IM.fa,FB[0],FB[1],FB[2],FB[3]);c.drawImage(IM.fb,FB[0]+dx,FB[1]+dy,FB[2],FB[3]);
c.globalAlpha=.3;c.fillStyle='#e7d9b1';c.fillRect(FB[0],FB[1],FB[2],FB[3]);c.globalAlpha=1;
c.globalCompositeOperation='destination-out';c.drawImage(ocv,MX,MY,MWu,MHu);c.restore()}

/* ---- máscara de la niebla (se rehace solo cuando cambian los huecos) ---- */
var MS=.9,MX=-12,MY=-12,MWu=1030,MHu=772,MW=Math.round(MWu*MS),MH=Math.round(MHu*MS);
var mcv=document.createElement('canvas');mcv.width=MW;mcv.height=MH;var mctx=mcv.getContext('2d',{willReadFrequently:true});
var ocv=document.createElement('canvas');ocv.width=MW;ocv.height=MH;var octx=ocv.getContext('2d');
var NOISE=null,zoneP2D={},partP2D={};
function genNoise(){var seed=1234567,rnd=function(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
var oct=[[70,.55],[32,.3],[14,.15]],N0=MW*MH,out=new Float32Array(N0);
oct.forEach(function(o){var cell=o[0]*MS,gw=Math.ceil(MW/cell)+2,gh=Math.ceil(MH/cell)+2,g=new Float32Array(gw*gh);for(var i=0;i<g.length;i++)g[i]=rnd();
for(var y=0;y<MH;y++){var fy=y/cell,iy=Math.floor(fy),ty=fy-iy;ty=ty*ty*(3-2*ty);for(var x=0;x<MW;x++){var fx=x/cell,ix=Math.floor(fx),tx=fx-ix;tx=tx*tx*(3-2*tx);
var a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];out[y*MW+x]+=o[1]*((a+(b-a)*tx)*(1-ty)+(c+(d-c)*tx)*ty)}}});
for(var j=0;j<N0;j++)out[j]=clamp(.5+(out[j]-.5)*1.9,0,1);NOISE=out}
function buildMask(){maskDirty=false;if(!NOISE)genNoise();
if(!Object.keys(zoneP2D).length&&window.Path2D){GIDS.forEach(function(g){var z=P.zones[g];zoneP2D[g]=new Path2D(z.d);z.parts.forEach(function(p,i){partP2D[g+':'+i]=new Path2D(p.d)})})}
var c=mctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,MW,MH);c.setTransform(MS,0,0,MS,-MX*MS,-MY*MS);
function disc(x,y,r){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#000');g.addColorStop(.58,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}
Object.keys(HOLE).forEach(function(k){var o=HOLE[k],h=o.h,r=o.cr;
if(h.t==='c'){if(r>.05)disc(h.x,h.y,r)}
else if(h.t==='z'){if(r>.05&&partP2D[h.g+':'+h.i]){c.save();c.clip(partP2D[h.g+':'+h.i]);disc(h.cx,h.cy,r);c.restore()}}
else if(h.t==='f'){if(r>.01&&zoneP2D[h.g]){c.save();c.globalAlpha=clamp(r,0,1);c.fillStyle='#000';c.strokeStyle='#000';c.lineWidth=40;c.lineJoin='round';c.fill(zoneP2D[h.g]);c.stroke(zoneP2D[h.g]);c.restore()}}
else if(r>.01){c.save();c.globalAlpha=clamp(r,0,1);c.fillStyle='#000';c.fillRect(MX,MY,MWu,MHu);c.restore()}});
c.setTransform(1,0,0,1,0,0);var img=c.getImageData(0,0,MW,MH),d=img.data,n=MW*MH;
for(var i=0,j=3;i<n;i++,j+=4){var m=d[j];if(m===0)continue;m/=255;var mm=m+(NOISE[i]-.5)*1.15*4*m*(1-m),a=(mm-.15)/.6;d[j]=a<=0?0:a>=1?255:(a*255)|0}
octx.putImageData(img,0,0)}

/* ---- bucle de dibujo: solo transformaciones; los atributos pesados se actualizan por saltos ---- */
function applyPins(){var kn=S0*B*Math.pow(cam.z,.45),i,p,X,Y,f,L=PINS,hw=VW/2+160,hh=VH/2+160,xf,yf;
for(var q=0;q<2;q++){for(i=0;i<L.length;i++){p=L[i];X=(p.x-cam.cx)*CS.s;Y=(p.y-cam.cy)*CS.s;f=PD/(PD-Y*CS.sn);xf=X*f;yf=Y*CS.c*f;
/* fuera de pantalla (con margen) no se toca el estilo: ahorra recalcular y recomponer decenas de capas */
if(xf>hw||xf<-hw||yf>hh||yf<-hh){p.off=1;continue}
p.off=0;p.el.style.transform='translate('+xf.toFixed(1)+'px,'+yf.toFixed(1)+'px) scale('+(kn*f).toFixed(4)+')'}L=RPINS}if(ARMY)placeArmy()}
var MOV=0;function applyCam(){window.__kmLast=performance.now();calcCS();if(!MOV){MOV=1;view.classList.add('is-moving')}
camEl.style.transform='rotateX('+CS.th.toFixed(2)+'deg) scale('+CS.s.toFixed(5)+') translate('+(-cam.cx).toFixed(2)+'px,'+(-cam.cy).toFixed(2)+'px)';
applyPins();
var tl=CS.th>.4;if(tl!==applyCam.tl){applyCam.tl=tl;roomEl.style.visibility=tl?'visible':'hidden';view.classList.toggle('is-tilt',tl)}
var zb=zbOf(cam.z);if(zb!==lastZB){lastZB=zb;view.setAttribute('data-zb',zb);textVisSoon()}
var hz=clamp(CS.th/26,0,1);if(hazeEl&&Math.abs(hz-lastHz)>.02){lastHz=hz;hazeEl.style.opacity=hz.toFixed(2)}
miniDirty=true;
syncHi();if(syncZ<0)syncVis();else if(Math.abs(Math.log(cam.z/syncZ))>1.1){syncZ=cam.z;if(!Z&&!PI)syncVars(false,true);rasterReset()}
rasterCheck();
clearTimeout(idleT);idleT=setTimeout(settle,170)}
/* en reposo: trazos al zoom actual y nitidez de la capa, todo en un único fotograma */
function settle(){if(A||Z||INR||(DR&&DR.on)||PI){idleT=setTimeout(settle,120);return}if(MOV){MOV=0;view.classList.remove('is-moving');miniDirty=true;kick()}syncZ=cam.z;syncVars(false,true);if(Math.abs(CS.s/RS-1)>.06)rasterReset();textVisSoon();declutter()}
/* la capa del mundo se rasteriza a una escala fija mientras se mueve (will-change): así no se redibuja en cada fotograma.
   Solo se vuelve a rasterizar cuando la escala se aleja mucho (al alejarse, para no rasterizar un área enorme a escala alta;
   al acercarse, para no ver borroso) y una vez al terminar el gesto */
var RS=0,rrT=0,TXT=null,tvR=0;
function textVis(){tvR=0;if(!svgT)return;if(!TXT)TXT=[].slice.call(svgT.querySelectorAll('text')).concat([].slice.call(svgTU.querySelectorAll('text')));
for(var i=0;i<TXT.length;i++){var t=TXT[i],h=parseFloat(getComputedStyle(t).opacity)<.01;if(h!==(t.style.display==='none'))t.style.display=h?'none':''}}
function textVisSoon(){if(!tvR)tvR=requestAnimationFrame(textVis)}
function rasterCheck(){if(!RS){RS=CS.s;return}var k=CS.s/RS;if(k<.6||k>1.75)rasterReset()}
function rasterReset(){RS=CS.s;if(rrT)return;camEl.style.willChange='auto';svgT.style.willChange='auto';svgTU.style.willChange='auto';rrT=requestAnimationFrame(function(){rrT=requestAnimationFrame(function(){rrT=0;camEl.style.willChange='';svgT.style.willChange='';svgTU.style.willChange=''})})}
/* sincroniza lo que depende del zoom pero cuesta (variables de trazo en los SVG, imagen de alta resolución) */
var varZ=-1,vJobs=null,vQ=[],vR=0,CH=60;
function buildV(){var seen=[],q=function(sel,rs){var o=[];rs.forEach(function(r){if(r)[].forEach.call(r.querySelectorAll(sel),function(e){if(seen.indexOf(e)<0){seen.push(e);o.push(e)}})});return o},kr=svgO.querySelector('#kmRoute');
/* las variables se escriben en los elementos finales (no en el contenedor): así se pueden repartir en trozos pequeños */
vJobs={ek:q('.km-island,.km-road,.km-roadh,.km-edge,.km-ehit,.km-eglow,.km-prov',[svg,svgO]),ck:q('.ck',[svgT,svgTU,svgO,svg])};if(kr)vJobs.ek.push(kr)}
function runV(){if(vR)return;vR=requestAnimationFrame(function(){vR=0;var f=vQ.shift();if(f)f();if(vQ.length)runV()})}
function flushV(){if(vR){cancelAnimationFrame(vR);vR=0}while(vQ.length)vQ.shift()()}
/* el recálculo de estilo cuesta ~30 µs por elemento: se reparte en trozos de ~60 elementos, uno por fotograma */
function syncVars(force,now){var z=cam.z;if(!force&&varZ>0&&Math.abs(Math.log(z/varZ))<.07)return;varZ=z;
if(!vJobs)buildV();var vals={ek:(B*Math.pow(z,-.8)).toFixed(3),ck:(B*Math.pow(z,-.85)).toFixed(3)};vQ=[];
['ek','ck'].forEach(function(k){var L=vJobs[k],v=vals[k],p='--'+k;for(var i=0;i<L.length;i+=CH)(function(a,b){vQ.push(function(){for(var j=a;j<b&&j<L.length;j++)L[j].style.setProperty(p,v)})})(i,i+CH)});
if(now)flushV();else runV()}
function syncVis(){syncZ=cam.z;syncVars(true,true);syncHi()}
function syncHi(){if(LITE){if(hiOn){hiOn=false;view.classList.remove('hi')}return}var z=cam.z,lop=IM.lo?IM.lo.naturalWidth/ART[2]:2,k=S0*ze(z)*DPR;
if(k>lop*1.05){if(!IM.hi)loadHi();else if(!hiOn){hiOn=true;view.classList.add('hi')}}else if(hiOn&&k<lop*.9){hiOn=false;view.classList.remove('hi')}}
function zbOf(z){var zr=z/Math.pow(B,1.82),t=[.62,1.5,2.6],b=0;for(var i=0;i<3;i++){var th=t[i]*(lastZB>i?.94:1);if(zr>=th)b=i+1}return b}
function frame(ts){raf2=0;var gap=ts-(lastTs||ts),dt=Math.min(64,gap);lastTs=ts;var busy=false;if(!LITE&&MAP.lite===undefined&&gap>0&&gap<250&&(A||Z||INR||PI||(DR&&DR.on))){FS.push(Math.min(gap,120));if(FS.length>=60){var av=FS.reduce(function(a,b){return a+b},0)/FS.length;FS=[];slowN=av>25?slowN+1:0;if(slowN>=2)setLite(true,true)}}
if(!VW&&!layout())return;
if(A){if(!A.t0)A.t0=ts;var t=Math.min(1,(ts-A.t0)/A.dur),e=ease(t);cam.cx=A.fcx+(A.tcx-A.fcx)*e;cam.cy=A.fcy+(A.tcy-A.fcy)*e;cam.z=Math.exp(A.fz+(A.tz-A.fz)*e);dirtyCam=true;if(t>=1)A=null;else busy=true}
else if(Z){var zz=Z,lz=Math.log(cam.z),d=zz.t-lz;if(Math.abs(d)<.0007){lz=zz.t;Z=null}else{lz+=d*(1-Math.exp(-dt/70));busy=true}
cam.z=Math.exp(lz);anchorAt(zz.wx,zz.wy,zz.ax,zz.ay);dirtyCam=true}
else if(INR){var s3=sc(),f=Math.exp(-dt/320);INR.vx*=f;INR.vy*=f;cam.cx-=INR.vx*dt/s3;cam.cy-=INR.vy*dt/(s3*Math.max(.55,CS.c));dirtyCam=true;if(Math.abs(INR.vx)+Math.abs(INR.vy)<.02)INR=null;else busy=true}
var T0=window.__kmT?performance.now():0,T1=0;
if(dirtyCam){clampCam();applyCam();dirtyCam=false}
if(T0)T1=performance.now();
if(dirtyFog||maskDirty){drawFog(ts);dirtyFog=false}
if(T0){var W=window.__kmT,T2=performance.now();W.cam=(W.cam||0)+T1-T0;W.fog=(W.fog||0)+T2-T1;W.n=(W.n||0)+1}
if(tw.length)busy=true;
if(ARMY&&visible()){if(!reduce){armyStep(dt);placeArmy();busy=true}}
if(miniDirty&&miniCv&&!MOV){var nw=performance.now();if(nw-miniLast>=80){miniLast=nw;miniDirty=false;drawMini()}else busy=true}
if(busy)raf2=requestAnimationFrame(frame)}
/* deriva suave de las nubes: pocos fotogramas por segundo y solo en reposo */
/* v121: sin deriva periódica de la niebla (repintaba y subía el lienzo entero varias veces por segundo en reposo) */var driftT=0;

/* ---------- construcción del DOM dinámico del SVG ---------- */
function init(){
$$('.km-node',pinsEl).forEach(function(t){var id=t.getAttribute('data-id');nodeEl[id]=t;t.setAttribute('data-ti',t.getAttribute('tabindex')||'-1');t.setAttribute('data-al',t.getAttribute('aria-label')||'');PINS.push({el:t,x:+t.getAttribute('data-x'),y:+t.getAttribute('data-y')})});
$$('.km-edge',svg).forEach(function(e){var i=+e.getAttribute('data-i');edgeEl[i]=e;e.setAttribute('pathLength','1');var pv=e.previousElementSibling;if(pv&&pv.classList.contains('km-eglow')){eglowEl[i]=pv;pv.setAttribute('pathLength','1');var p2=pv.previousElementSibling;if(p2&&p2.classList.contains('km-ehit'))ehitEl[i]=p2}
var nx=svgTU.querySelector('.km-elabel[data-i="'+i+'"]');if(nx)elabEl[i]=nx});
$$('.km-road',svg).forEach(function(e,i){roadEl[i]=e;roadHEl[i]=e.previousElementSibling});
$$('.km-island',svg).forEach(function(e){islEl[e.getAttribute('data-g')]=e});
$$('.km-island-lab',svgT).forEach(function(e){islLab[e.getAttribute('data-g')]=e});
$$('.km-zprog',svgT).forEach(function(e){zprog[e.getAttribute('data-g')]=e});
$$('.km-clab',svgT).forEach(function(e){clab[e.getAttribute('data-g')]=e});
$$('.km-prov',svg).forEach(function(e){var id=+e.getAttribute('data-p');provEl[id]=e;var bb=[1e9,1e9,-1e9,-1e9];parseRings(e.getAttribute('d')).forEach(function(R){R.forEach(function(q){bb[0]=Math.min(bb[0],q[0]);bb[1]=Math.min(bb[1],q[1]);bb[2]=Math.max(bb[2],q[0]);bb[3]=Math.max(bb[3],q[1])})});PBB[id]=bb});
$$('.km-pflag',svgO).forEach(function(e){pflagEl[+e.getAttribute('data-p')]=e});$$('.km-pl',svgTU).forEach(function(e){plEl[+e.getAttribute('data-p')]=e});fontsRepaint()}

/* Las fuentes embebidas cargan tarde y la capa SVG puede quedarse sin pintar los textos: se fuerza un repintado */
function fontsRepaint(){var fs=document.fonts;if(!fs||!fs.load)return;
function bump(){[svg,svgO,svgT,svgTU].forEach(function(s){if(s)s.style.opacity='.999'});requestAnimationFrame(function(){requestAnimationFrame(function(){[svg,svgO,svgT,svgTU].forEach(function(s){if(s)s.style.opacity=''})})})}
Promise.all(['400 22px "IM Fell English SC"','italic 400 12px "IM Fell English"','400 12px "IM Fell English"'].map(function(f){return fs.load(f).catch(function(){})})).then(function(){bump();setTimeout(bump,500);setTimeout(bump,1800)})}

/* ---------- huecos animados ---------- */
var tw=[],raf=0,HOLE={};
function holeSize(h){return h.t==='f'||h.t==='a'?1:h.r}
function touchMask(){maskDirty=true;dirtyFog=true;kick()}
function setHoles(list,mode){var animate=mode===true,prev=mode==='prev',keys={};list.forEach(function(h){keys[h.key]=1;var o=HOLE[h.key],tgt=holeSize(h);
if(!o){var start=(animate||prev)?(MAP.hs[h.key]||0):tgt;o=HOLE[h.key]={h:h,cr:start,from:start,to:prev?start:tgt,t0:0,dying:false}}
else{o.h=h;o.dying=false;if(!prev&&o.to!==tgt){o.from=o.cr;o.to=tgt;o.t0=0}}
if(!animate&&!prev){o.cr=o.from=o.to=tgt}
if(o.cr!==o.to&&tw.indexOf(o)<0)tw.push(o)});
if(prev){touchMask();return}
Object.keys(HOLE).forEach(function(k){if(!keys[k]){var o=HOLE[k];if(!o.dying){o.dying=true;o.from=o.cr;o.to=0;o.t0=0;if(!animate){o.cr=0}if(tw.indexOf(o)<0)tw.push(o)}}});
if(reduce){tw.forEach(function(o){o.cr=o.to});tw=[]}
touchMask();if(tw.length&&!raf)raf=requestAnimationFrame(tick);else flushHole()}
function flushHole(){Object.keys(HOLE).forEach(function(k){var o=HOLE[k];if(o.dying&&o.cr<=.02)delete HOLE[k]});
var hs={};Object.keys(HOLE).forEach(function(k){hs[k]=HOLE[k].to});MAP.hs=hs;saveMap();touchMask()}
function tick(ts){raf=0;var live=[];tw.forEach(function(o){if(!o.t0)o.t0=ts;var t=Math.min(1,(ts-o.t0)/1300),e=1-Math.pow(1-t,3);o.cr=o.from+(o.to-o.from)*e;if(t<1)live.push(o)});
tw=live;maskDirty=true;dirtyFog=true;kick();if(tw.length)raf=requestAnimationFrame(tick);else flushHole()}

/* ---------- pintar el estado en el mapa ---------- */
var STATE_TXT=['Sin leer','En lectura','Iluminado','Radiante'];
function stateLabel(id,q){if(q.units){if(q.state===0)return'Sin empezar';if(q.state===3)return'Completo';return q.state===1?'Primeros pasos':'En marcha'}
if(q.state===3)return q.has?'Leído y resumido':'Leído';
if(q.state===2)return q.read?'Leído · resumen pendiente':'Resumen hecho · falta leer';
if(q.state===1)return q.pct>=5?'En lectura':'Resumen empezado';return'Sin leer'}
var dcT=0,dcHid=[];
function scheduleDc(){clearTimeout(dcT);dcT=setTimeout(declutter,220)}
function declutter(){var i,e,r,p,els,L=[],placed=[],T0=window.__kmT?performance.now():0;if(!pinsEl||!VW)return;
for(i=0;i<dcHid.length;i++)dcHid[i].classList.remove('km-dc');dcHid=[];
els=pinsEl.querySelectorAll('.km-lab,.km-alias,.km-motto');
for(i=0;i<els.length;i++){e=els[i];var nd=e.parentNode;if(nd.classList.contains('is-fog'))continue;
if(parseFloat(getComputedStyle(e).opacity)<.1)continue;r=e.getBoundingClientRect();if(r.right<-20||r.left>VW+20||r.bottom<-20||r.top>VH+20)continue;
var c=e.className,sel=nd.classList.contains('is-sel')||nd.classList.contains('is-focus');
p=sel?0:/km-alias/.test(c)?4:/km-motto/.test(c)?5:/lab-s/.test(c)?3:/lab-n/.test(c)?2:1;L.push({e:e,r:r,p:p,i:i})}
L.sort(function(a,b){return a.p-b.p||a.i-b.i});
L.forEach(function(it){var r=it.r,hit=false;for(var k=0;k<placed.length;k++){var q=placed[k];if(r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-1&&r.bottom>q.top+1){hit=true;break}}
if(hit&&it.p>=2){it.e.classList.add('km-dc');dcHid.push(it.e)}else placed.push(r)});if(T0)window.__kmT.dc=performance.now()-T0}
function paint(animate,silent){scheduleDc();textVisSoon();setTimeout(textVisSoon,1700);
var announce=[],wasInit=!!MAP.init&&!silent;
NIDS.forEach(function(id){var el=nodeEl[id],q=ST.nodes[id],c=el.classList;
for(var s=0;s<4;s++)c.toggle('s'+s,q.state===s);
c.toggle('is-fog',!q.vis);
var prg=el.querySelector('.prg');if(prg)prg.setAttribute('stroke-dasharray',(q.p*100).toFixed(1)+' 100');
el.setAttribute('tabindex',q.vis?el.getAttribute('data-ti'):'-1');
if(q.vis)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true');
el.setAttribute('aria-label',el.getAttribute('data-al')+'. '+stateLabel(id,q));
if(!silent){var prev=MAP.seen[id];if(animate&&prev!==undefined&&q.state>prev&&q.state>=2){c.add('just');announce.push(CN(id));(function(e){setTimeout(function(){e.classList.remove('just')},3200)})(el)}
MAP.seen[id]=q.state}});
var inked=[];if(!silent&&visible()&&MAP.pend){Object.keys(MAP.pend).forEach(function(id){if(!N[id]||!nodeEl[id]){delete MAP.pend[id];return}if(ST.nodes[id].vis){var ne=nodeEl[id];ne.classList.add('km-new');inked.push(id);delete MAP.pend[id];(function(e){setTimeout(function(){e.classList.remove('km-new')},5600)})(ne)}})}
var newFound=0;
E.forEach(function(e,i){var s=ST.edges[i],el=edgeEl[i],eg=eglowEl[i];if(!el)return;var on=el.classList.contains('on'),hid=!s.vis||!(s.found||s.seen||on);
el.classList.toggle('is-found',s.found);el.classList.toggle('is-seen',s.seen);el.classList.toggle('is-hid',hid);
if(eg){eg.classList.toggle('is-found',s.found);eg.classList.toggle('is-hid',hid||!s.found)}
el.style.setProperty('--ec',G[N[e.a].g].color);if(eg)eg.style.setProperty('--ec',G[N[e.a].g].color);
if(!silent){if(s.found&&animate&&!MAP.found[i]){el.classList.add('just');newFound++;(function(x){setTimeout(function(){x.classList.remove('just')},2600)})(el)}
if(s.found)MAP.found[i]=1;else delete MAP.found[i]}
var h=ehitEl[i];if(h)h.style.pointerEvents=(s.found||s.seen)?'':'none'});
P.roads.forEach(function(r,i){var el=roadEl[i];if(!el)return;var a=ST.nodes[r.a],b=ST.nodes[r.b],v=a.vis&&b.vis,l=v&&a.state>=2&&b.state>=2;el.classList.toggle('is-vis',v);el.classList.toggle('is-lit',l);
var h=roadHEl[i];if(h){h.classList.toggle('is-vis',v);h.classList.toggle('is-lit',l)}});
GIDS.forEach(function(g){var z=ST.zones[g],t=zprog[g];if(t)t.textContent=z.cleared?'☀ DESPEJADO · '+z.lit+'/'+z.total:'NIEBLA '+z.fog+' % · '+z.lit+'/'+z.total;
if(islEl[g])islEl[g].classList.toggle('is-clear',z.cleared);if(clab[g])clab[g].classList.toggle('is-clear',z.cleared)});
var wonNow=[];P.provs.forEach(function(p){var ps=ST.provs[p.id],pe=provEl[p.id];if(!pe)return;var pc=pe.classList;pc.toggle('is-won',ps.won);pc.toggle('is-fog',!ps.vis);
var fl=pflagEl[p.id],lb=plEl[p.id];if(fl)fl.classList.toggle('is-on',ps.won&&ps.vis);if(lb){lb.classList.toggle('is-won',ps.won);lb.classList.toggle('is-fog',!ps.vis)}
if(!silent){if(ps.won&&!MAP.won[p.id]){if(animate&&MAP.init){wonNow.push(p);pc.add('just');if(fl)fl.classList.add('just');(function(a,b){setTimeout(function(){a.classList.remove('just');if(b)b.classList.remove('just')},3800)})(pe,fl)}MAP.won[p.id]=1}else if(!ps.won)delete MAP.won[p.id]}});
if(UI.hp!=null&&ptipEl)ptipEl.innerHTML=provTipHtml(UI.hp);
view.classList.toggle('no-fog',!fogOn);
if(!silent)setHoles(ST.holes,animate);
if(!silent)MAP.init=1;
saveMap();
paintChrome();
var m=[];if(wasInit&&announce.length)m.push((announce.length===1?'«'+announce[0]+'» se ha iluminado':announce.length+' ciudades se han iluminado'));
if(wasInit&&newFound)m.push(plural(newFound,'camino descubierto','caminos descubiertos'));
if(wonNow.length)m.push(wonNow.length===1?'⚑ Provincia conquistada: '+wonNow[0].name:'⚑ '+wonNow.length+' provincias conquistadas');
if(inked.length)m.push(inked.length===1?'✒ Nueva ciudad dibujada en el mapa: «'+CN(inked[0])+'»':'✒ '+inked.length+' ciudades nuevas dibujadas en el mapa');
if(m.length)say(m.join(' · '))}

var sayT=0;
function say(msg){var b=$('.km-say');if(!b)return;b.textContent=msg;b.classList.add('is-on');clearTimeout(sayT);sayT=setTimeout(function(){b.classList.remove('is-on')},6500)}

function paintChrome(){
var dd=$$('.v33-stats dd,.v31-stats dd');if(dd.length>=3){dd[0].textContent=ST.zonesCleared+'/'+GIDS.length;dd[1].textContent=ST.lit+'/'+NIDS.length;dd[2].textContent=ST.found+'/'+E.length}
$$('.km-stat-z').forEach(function(e){e.textContent=ST.zonesCleared+'/'+GIDS.length});
$$('.km-stat-n').forEach(function(e){e.textContent=ST.lit+'/'+NIDS.length});
$$('.km-stat-c').forEach(function(e){e.textContent=ST.found+'/'+E.length});
$$('.km-stat-f').forEach(function(e){e.textContent=(100-ST.fog)+' %'});$$('.km-stat-p').forEach(function(e){e.textContent=ST.provsWon+'/'+P.provs.length});
$$('.km-rt').forEach(function(b){var r=ST.routes[b.getAttribute('data-route')];if(!r)return;b.style.setProperty('--p',Math.round(r.frac*100));b.querySelector('.km-rt-m').textContent=r.n+'/'+r.total;b.classList.toggle('is-done',r.done)});
var fb=$('.km-fogbtn');if(fb){fb.setAttribute('aria-pressed',fogOn?'true':'false');fb.querySelector('span').textContent=fogOn?'Con niebla':'Sin niebla'}
paintList()}
function paintList(){$$('.km-item').forEach(function(it){var a=it.querySelector(':scope>a[href]');if(!a)return;var h=(a.getAttribute('href')||'').replace(/^#\//,''),id=null;
for(var i=0;i<NIDS.length;i++){if(N[NIDS[i]].href===h&&N[NIDS[i]].kind!=='hub'){id=NIDS[i];break}}
if(!id&&N[h])id=h;var st=it.querySelector('.km-st');if(!id){if(st)st.remove();return}
var q=ST.nodes[id];if(!st){st=document.createElement('span');a.parentNode.insertBefore(st,a.nextSibling);st.className='km-st'}
st.className='km-st s'+q.state;st.textContent=q.state===0?'':q.state===3?'✓ '+(q.units?'completo':q.has?'leído y resumido':'leído'):q.state===2?'◐ '+stateLabel(id,q).toLowerCase():'· en curso'})}

/* ---------- foco, selección, filtros ---------- */
function neighbours(t){var ids={},idx={};E.forEach(function(e,i){if(e.a!==t&&e.b!==t)return;ids[e.a===t?e.b:e.a]=1;idx[i]=1});
if(t==='gametheory-serie')NIDS.forEach(function(x){if(N[x].kind==='gt')ids[x]=1});return{ids:ids,idx:idx}}
function applyFocus(){
var t=UI.hover||(UI.sel&&UI.sel.k==='node'?UI.sel.id:null),nb=t?neighbours(t):{ids:{},idx:{}},rs=(UI.sel&&UI.sel.k==='route')?ROUTE[UI.sel.id]:null,inR={};
if(rs)rs.steps.forEach(function(s){if(s.node)inR[s.node]=1});
view.classList.toggle('has-focus',!!t);view.classList.toggle('has-route',!!rs);
NIDS.forEach(function(id){var c=nodeEl[id].classList,g=N[id];
c.toggle('is-sel',!!(UI.sel&&UI.sel.k==='node'&&UI.sel.id===id));c.toggle('is-focus',id===t);c.toggle('is-conn',!!nb.ids[id]);c.toggle('in-route',!!inR[id]);
var dim=UI.flt!=='all'&&!(g.g===UI.flt||(g.g2||[]).indexOf(UI.flt)>-1);c.toggle('is-dim',dim||(!!rs&&!inR[id]))});
P.provs.forEach(function(p){var pe=provEl[p.id];if(pe)pe.classList.toggle('is-sel',!!(UI.sel&&UI.sel.k==='prov'&&UI.sel.id===p.id))});
E.forEach(function(e,i){var el=edgeEl[i];if(!el)return;var on=!!nb.idx[i];el.classList.toggle('on',on);
var s=ST.edges[i];el.classList.toggle('is-hid',!s.vis||!(s.found||s.seen||on))});
GIDS.forEach(function(g){var sel=UI.sel&&UI.sel.k==='zone'&&UI.sel.id===g,nz=t&&N[t].g===g&&UI.flt==='all',on=UI.flt===g||!!sel||!!nz;if(islEl[g]){islEl[g].classList.toggle('is-on',on);islEl[g].classList.toggle('is-dimz',UI.flt!=='all'&&UI.flt!==g)}if(clab[g])clab[g].classList.toggle('is-on',on)});
$$('.km-rt').forEach(function(b){b.setAttribute('aria-pressed',UI.sel&&UI.sel.k==='route'&&UI.sel.id===b.getAttribute('data-route')?'true':'false')});
drawRoute()}
function setFilter(f){UI.flt=f;$$('.km-fchip').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-f')===f?'true':'false')});
$$('.km-card').forEach(function(c){c.classList.toggle('is-off',f!=='all'&&c.getAttribute('data-g')!==f)})}

function openPanel(on){pw.classList.toggle('is-open',on);view.classList.toggle('pw-open',on);var b=pw.querySelector('.km-ptoggle');if(b)b.setAttribute('aria-expanded',on?'true':'false')}
function choose(k,id,opts){scheduleDc();opts=opts||{};var same=UI.sel&&UI.sel.k===k&&UI.sel.id===id;
if(same&&!opts.force){UI.sel=null;if(k==='zone')setFilter('all')}
else{UI.sel={k:k,id:id};
if(k==='zone')setFilter(id);else if(k==='route')setFilter('all');
else if(k==='prov'){if(UI.flt!=='all'&&PROV[id].k!==UI.flt)setFilter('all')}
else if(UI.flt!=='all'&&!(N[id].g===UI.flt||(N[id].g2||[]).indexOf(UI.flt)>-1))setFilter('all')}
UI.hover=null;if(UI.sel)openPanel(true);renderPanel();applyFocus();
if(UI.sel&&!opts.noCam)aimCamera()}
function aimCamera(){var k=UI.sel.k,id=UI.sel.id;
if(k==='node')focusNode(id);
else if(k==='prov'){var pb=PBB[id];focusRect(pb[0]-14,pb[1]-14,pb[2]+14,pb[3]+14,1.4,3.6)}
else if(k==='zone'){var b=P.zones[id].bb;focusRect(b[0],b[1],b[2],b[3],1,3.2)}
else{var r=ROUTE[id],pts=[];r.steps.forEach(function(s){if(s.node&&ST.nodes[s.node]&&ST.nodes[s.node].vis)pts.push(P.nodes[s.node])});
if(!pts.length){var zz=P.zones[r.zone].bb;focusRect(zz[0],zz[1],zz[2],zz[3],1,3.2);return}
var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(function(p){x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)});
x0-=50;y0-=50;x1+=50;y1+=50;if(x1-x0<120){var cx=(x0+x1)/2;x0=cx-60;x1=cx+60}if(y1-y0<90){var cy=(y0+y1)/2;y0=cy-45;y1=cy+45}focusRect(x0,y0,x1,y1,1,3.4)}}
function clearAll(){UI.sel=null;UI.hover=null;setFilter('all');renderPanel();applyFocus()}

/* ---------- ruta sobre el mapa ---------- */
function segPts(a,b){var ca=CH[a],cb=CH[b];if(!ca||!cb||ca.c!==cb.c||ca.i===cb.i)return null;var pts=[],i;
if(ca.i<cb.i){for(i=ca.i;i<cb.i;i++){var pl=RSEG[ca.c+':'+i];if(!pl)return null;pts=pts.concat(i===ca.i?pl:pl.slice(1))}}
else{for(i=ca.i-1;i>=cb.i;i--){var q=RSEG[ca.c+':'+i];if(!q)return null;q=q.slice().reverse();pts=pts.concat(i===ca.i-1?q:q.slice(1))}}
return pts}
function drawRoute(){var L=svgO.querySelector('#kmRoute');if(!L)return;while(L.firstChild)L.removeChild(L.firstChild);rpinsEl.innerHTML='';RPINS=[];
if(!(UI.sel&&UI.sel.k==='route')){clearArmy();applyPins();return}var r=ROUTE[UI.sel.id],rs=ST.routes[r.id],seq=[],pl=[];
r.steps.forEach(function(s,i){if(!s.node)return;var last=seq[seq.length-1];if(last&&last.id===s.node){last.idx.push(i)}else seq.push({id:s.node,idx:[i]})});
var d='';seq.forEach(function(q,i){var p=P.nodes[q.id];if(i===0){d='M'+p.x+' '+p.y;pl.push([p.x,p.y]);return}
var pa=P.nodes[seq[i-1].id],pts=segPts(seq[i-1].id,q.id);
if(pts)pts.slice(1).forEach(function(c){d+=' L'+c[0]+' '+c[1];pl.push([c[0],c[1]])});
else{var mx=(pa.x+p.x)/2,my=(pa.y+p.y)/2,dx=p.x-pa.x,dy=p.y-pa.y,l=Math.sqrt(dx*dx+dy*dy)||1,o=Math.min(46,l*.2),qx=mx-dy/l*o,qy=my+dx/l*o;d+=' Q'+qx.toFixed(1)+' '+qy.toFixed(1)+' '+p.x+' '+p.y;for(var u=1;u<=10;u++){var t=u/10,a1=(1-t)*(1-t),b1=2*t*(1-t),c1=t*t;pl.push([a1*pa.x+b1*qx+c1*p.x,a1*pa.y+b1*qy+c1*p.y])}}});
if(pl.length>1)setArmy(r,pl);else clearArmy();
if(seq.length>1){L.appendChild(svgEl('path',{'class':'km-rpath-c',d:d}));L.appendChild(svgEl('path',{'class':'km-rpath',d:d,style:'--c:'+G[ROUTE[r.id].zone].color}))}
var nextDone=false;
seq.forEach(function(q,i){var p=P.nodes[q.id],all=q.idx.every(function(k){return rs.steps[k]});
var cls='km-rb'+(all?' is-ok':'')+(!all&&!nextDone?' is-next':'');if(!all&&!nextDone)nextDone=true;
var vk=VK(q.id),o=vk==='hub'?30:vk==='main'?17:13;
var lb=nodeEl[q.id]&&nodeEl[q.id].querySelector('.km-lab:not(.lab-n):not(.lab-s)'),up=!!lb&&parseFloat(lb.style.top)<0,ox=up?o:-o,oy=up?o:-o;
var el=document.createElement('div');el.className=cls;el.innerHTML='<span class="km-rbc" style="left:'+ox+'px;top:'+oy+'px">'+(all?'✓':(i+1))+(q.idx.length>1?'<em>×'+q.idx.length+'</em>':'')+'</span>';
rpinsEl.appendChild(el);RPINS.push({el:el,x:p.x,y:p.y})});applyPins()}

/* ---------- panel de detalle ---------- */
function minOf(e){return e.min?'◷ '+fmt(e.min)+' de lectura':''}
function barHtml(p,cls){return'<div class="kp-bar'+(cls?' '+cls:'')+'"><i style="width:'+Math.round(p*100)+'%"></i></div>'}
function progBlock(id){var e=N[id],q=ST.nodes[id],h='<div class="kp-prog s'+q.state+'"><div class="kp-ptop"><span class="kp-pst">'+esc(stateLabel(id,q))+'</span><span class="kp-ppc">'+Math.round(q.p*100)+' %</span></div>'+barHtml(q.p);
var det=[];
if(q.units){det.push(q.reads+' de '+q.n+' '+(id==='gametheory-serie'?'páginas':'capítulos y páginas')+' leídas');if(q.hasN)det.push(q.dones+' de '+q.hasN+' resúmenes completados')}
else{det.push('Lectura: '+(q.read?'completa ✓':q.pct>=5?Math.round(q.pct)+' %':'sin empezar'));
if(q.has)det.push('Resumen exprés: '+(q.done?'completado ✓':q.ideas>0?q.ideas+' de 5 ideas':'sin empezar'))}
return h+'<div class="kp-pdet">'+det.map(esc).join(' · ')+'</div></div>'}
function CN(id){var e=N[id];return e.kind==='gt'?e.short:(e.label||e.title)}
function nodeName(id,fromGt){var e=N[id];return e.kind==='gt'?'#'+e.num+' '+e.short:CN(id)}
function connTxt(c){return c.map(function(t){return C[t]}).join(' · ')}
function nodePanel(id){var e=N[id],g=G[e.g],q=ST.nodes[id],a='',vk=VK(id),kind=vk==='gt'?'Clase #'+e.num+' de Game Theory':vk==='hub'?'Capital de la Gran Calzada':'Ciudad';
a+='<div class="kp-top"><span class="kp-dot" style="background:'+g.color+'"></span><span class="kp-kind">'+esc(kind)+' · '+esc(CNm(e.g))+'</span></div>';
a+='<div class="kp-title" role="heading" aria-level="3">'+esc(vk==='gt'?e.short:vk==='hub'?e.label:e.title)+'</div><div class="kp-alias">En Tinterra: <em>'+esc(e.name)+'</em></div><div class="kp-motto">«'+esc(e.motto)+'»</div>';
var meta=[];if(e.min)meta.push(minOf(e));
if(e.g2&&e.g2.length)meta.push('También en: '+e.g2.map(function(t){return esc(CNm(t))}).join(', '));
if(meta.length)a+='<div class="kp-meta">'+meta.join(' · ')+'</div>';
a+=progBlock(id);
if(e.c&&e.c.length)a+='<div class="kp-sec">Ideas que trata</div><div class="kp-tags">'+e.c.map(function(t){return'<span>'+esc(C[t])+'</span>'}).join('')+'</div>';
var rows=[],gts=[];E.forEach(function(x,i){if(x.a!==id&&x.b!==id)return;var o=x.a===id?x.b:x.a,s=ST.edges[i];
if(N[o].kind!=='gt'||e.kind==='gt')rows.push({id:o,c:x.c,s:s,vis:ST.nodes[o].vis});else gts.push({id:o,c:x.c,s:s,vis:ST.nodes[o].vis})});
gts.sort(function(p,r){return N[p.id].num-N[r.id].num});
if(vk==='hub'){a+='<div class="kp-sec">Las '+(NIDS.filter(function(x){return N[x].kind==='gt'}).length)+' clases</div><div class="kp-nums">';
NIDS.filter(function(x){return N[x].kind==='gt'}).sort(function(p,r){return N[p].num-N[r].num}).forEach(function(x){var v=ST.nodes[x];
a+=v.vis?'<button type="button" class="kp-num s'+v.state+'" data-go="'+x+'" title="'+esc(N[x].short+' · '+N[x].name)+'">'+N[x].num+'</button>':'<span class="kp-num is-fog" title="Bajo la niebla">☁</span>'});a+='</div>'}
if(rows.length){a+='<div class="kp-sec">Se conecta con</div><div class="kp-rows">';
rows.forEach(function(r){if(r.vis){var st=ST.nodes[r.id];a+='<button type="button" class="kp-row'+(r.s.found?' is-found':'')+'" data-go="'+r.id+'"><span class="kp-rn"><i class="kp-sd s'+st.state+'"></i>'+esc(nodeName(r.id,e.kind==='gt'))+(r.s.found?'<em class="kp-ok">conexión descubierta</em>':'')+'</span><span class="kp-rst s'+st.state+'">'+esc(stateLabel(r.id,st))+(st.state!==3&&st.pct>0&&st.pct<95?' · '+Math.round(st.pct)+' %':'')+'</span><span class="kp-rw">por: '+esc(connTxt(r.c))+'</span></button>'}
else a+='<div class="kp-row is-fog"><span class="kp-rn"><i class="kp-cloud">☁</i>Ciudad oculta bajo la niebla</span><span class="kp-rw">por: '+esc(connTxt(r.c))+'</span></div>'});a+='</div>'}
if(gts.length){a+='<div class="kp-sec">Clases de Game Theory relacionadas ('+gts.length+')</div><div class="kp-nums">';
gts.forEach(function(r){var v=ST.nodes[r.id];a+=r.vis?'<button type="button" class="kp-num s'+v.state+'" data-go="'+r.id+'" title="'+esc(N[r.id].short+' · '+connTxt(r.c))+'">'+N[r.id].num+'</button>':'<span class="kp-num is-fog" title="Bajo la niebla">☁</span>'});a+='</div>'}
if(vk==='gt'){if(!rows.length)a+='<div class="kp-empty">Esta clase no comparte ideas suficientes con los demás textos del mapa como para dibujar una conexión.</div>';
a+='<div class="kp-sec">Parte de la serie</div><div class="kp-rows"><button type="button" class="kp-row" data-go="gametheory-serie"><span class="kp-rn">'+esc(CN('gametheory-serie'))+' · índice de la serie</span><span class="kp-rw">29 clases</span></button></div>'}
a+='<a class="kp-open" href="#/'+e.href+'">'+(vk==='hub'?'Abrir el índice de la serie':vk==='gt'?'Abrir la clase':/^libro-/.test(e.href)?'Abrir el libro':'Abrir el artículo')+' →</a>';return a}

function provPanel(id){var p=PROV[id],s=ST.provs[id],c=G[p.k],a='';
a+='<div class="kp-top"><span class="kp-dot" style="background:'+c.color+'"></span><span class="kp-kind">Provincia · '+esc(CNm(p.k))+'</span></div><div class="kp-title" role="heading" aria-level="3">'+esc(p.name)+'</div>';
a+='<div class="kp-meta">'+(s.won?'⚑ Provincia conquistada · +10 XP':s.lit+' de '+s.total+(s.total===1?' ciudad encendida':' ciudades encendidas')+' · se conquista al encenderlas todas (+10 XP)')+'</div>'+barHtml(s.total?s.lit/s.total:0,'z');
a+='<div class="kp-sec">'+(p.nodes.length===1?'Ciudad de la provincia':'Ciudades de la provincia')+'</div><div class="kp-rows">';
p.nodes.forEach(function(nid){var q=ST.nodes[nid];if(q.vis)a+='<button type="button" class="kp-row" data-go="'+nid+'"><span class="kp-rn"><i class="kp-sd s'+q.state+'"></i>'+esc(nodeName(nid))+'</span><span class="kp-rw">'+esc(stateLabel(nid,q))+'</span></button>';
else a+='<div class="kp-row is-fog"><span class="kp-rn"><i class="kp-cloud">☁</i>Ciudad oculta bajo la niebla</span><span class="kp-rw">Lee y recorre rutas para despejarla</span></div>'});a+='</div>';
a+='<div class="kp-sec">País</div><div class="kp-rows"><button type="button" class="kp-row" data-zone="'+p.k+'"><span class="kp-rn">'+esc(CNm(p.k))+'</span><span class="kp-rw">'+esc((P.zones[p.k]||{}).sub||c.name)+'</span></button></div>';return a}
function zonePanel(g){var z=P.zones[g],s=ST.zones[g],c=G[g],a='';
a+='<div class="kp-top"><span class="kp-dot" style="background:'+c.color+'"></span><span class="kp-kind">País de Tinterra</span></div><div class="kp-title" role="heading" aria-level="3">'+esc(CNm(g))+'</div><div class="kp-sub">'+esc(z.sub||c.name)+'</div>';
a+='<div class="kp-meta">'+(s.cleared?'☀ País despejado por completo':'Niebla '+s.fog+' % · '+s.lit+' de '+s.total+' ciudades encendidas')+'</div>'+barHtml((100-s.fog)/100,'z');
var pz=P.provs.filter(function(p){return p.k===g}),pzw=pz.filter(function(p){return ST.provs[p.id].won}).length;a+='<div class="kp-meta kp-pm">⚑ '+pzw+' de '+pz.length+' provincias conquistadas</div>';
a+='<div class="kp-sec">Caminos que despejan este país</div><div class="kp-rows">';
z.routes.forEach(function(id){var r=ROUTE[id],rs=ST.routes[id];a+='<button type="button" class="kp-row kp-route'+(rs.done?' is-found':'')+'" data-route="'+id+'"><span class="kp-rn">'+esc(r.short||r.title)+'<em class="kp-ok">'+rs.n+'/'+rs.total+'</em></span>'+barHtml(rs.frac,'sm')+'</button>'});a+='</div>';
var vis=[],hid=0;NIDS.forEach(function(id){var e=N[id];if(e.g!==g||e.kind==='gt')return;if(ST.nodes[id].vis)vis.push(id);else hid++});
var gtN=NIDS.filter(function(id){return N[id].g===g&&N[id].kind==='gt'}),gtLit=gtN.filter(function(id){return ST.nodes[id].state>=2}).length;
if(vis.length||hid){a+='<div class="kp-sec">Ciudades del país</div><div class="kp-rows">';
vis.forEach(function(id){var q=ST.nodes[id];a+='<button type="button" class="kp-row" data-go="'+id+'"><span class="kp-rn"><i class="kp-sd s'+q.state+'"></i>'+esc(CN(id))+'</span><span class="kp-rw">'+esc(stateLabel(id,q))+'</span></button>'});
if(hid)a+='<div class="kp-row is-fog"><span class="kp-rn"><i class="kp-cloud">☁</i>'+plural(hid,'ciudad oculta','ciudades ocultas')+' bajo la niebla</span><span class="kp-rw">Lee y recorre rutas para despejarlas</span></div>';a+='</div>'}
if(gtN.length)a+='<div class="kp-meta kp-gtm">Gran Calzada de Game Theory: '+gtLit+' de '+gtN.length+' clases iluminadas</div>';
return a}

function routePanel(id){var r=ROUTE[id],rs=ST.routes[id],z=G[r.zone],a='';
a+='<div class="kp-top"><span class="kp-dot" style="background:'+z.color+'"></span><span class="kp-kind">Ruta de aprendizaje · '+esc(CNm(r.zone))+'</span></div><div class="kp-title" role="heading" aria-level="3">'+esc(r.title)+'</div>';
a+='<div class="kp-meta">'+rs.n+' de '+rs.total+(r.kind==='sum'?' resúmenes':' lecturas')+' · '+(rs.done?'completada':'+'+r.bonus+' XP al terminarla')+'</div>'+barHtml(rs.frac,'z');
a+='<div class="kp-sec">Pasos</div><ol class="kp-steps">';var nextI=-1;rs.steps.forEach(function(ok,i){if(!ok&&nextI<0)nextI=i});
r.steps.forEach(function(s,i){var ok=rs.steps[i];a+='<li class="'+(ok?'is-ok':i===nextI?'is-next':'')+'"><span class="kp-sn">'+(ok?'✓':(i+1))+'</span><a class="kp-sl" href="#/'+esc(s.id)+'">'+esc(s.t)+'</a>'+(s.node&&ST.nodes[s.node].vis?'<button type="button" class="kp-loc" data-go="'+s.node+'" title="Ver dónde está en el mapa" aria-label="Ver «'+esc(s.t)+'» en el mapa"><svg viewBox="0 0 24 24" aria-hidden="true" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg></button>':'')+'</li>'});a+='</ol>';
var nx=nextI<0?r.steps[0]:r.steps[nextI];
a+='<a class="kp-open" href="#/'+esc(nx.id)+'">'+(rs.done?'Repasar la ruta':rs.n?'Continuar la ruta':'Empezar la ruta')+' →</a>';
a+='<a class="kp-alt" href="#/rutas-aprendizaje">Ver todas las rutas</a>';return a}

function hintPanel(){var n=ST.lit,f=100-ST.fog;
return'<div class="kp-hint"><div class="kp-hint-t" role="heading" aria-level="3">Descubre Tinterra</div>'
+'<div class="kp-hs"><div><b>'+f+' %</b><span>del mapa</span></div><div><b>'+n+'/'+NIDS.length+'</b><span>ciudades</span></div><div><b>'+ST.found+'/'+E.length+'</b><span>caminos</span></div></div>'
+'<ol class="kp-rules"><li><i>🔦</i><span><b>Lee un texto</b> hasta el final o <b>completa su resumen</b>: su ciudad se enciende y la niebla se retira a su alrededor.</span></li>'
+'<li><i>🧭</i><span><b>Sigue una ruta</b> de aprendizaje: es un camino del mapa. Cada paso abre terreno en su país y, al terminarla, queda despejado.</span></li>'
+'<li><i>🔗</i><span><b>Dos ciudades encendidas</b> que comparten ideas se unen con un camino. Pulsa una para ver por qué.</span></li>'
+'<li><i>⚑</i><span><b>Conquista provincias</b>: cada país se divide en provincias. Cuando se encienden todas sus ciudades, la provincia es tuya y ondea tu bandera (+10 XP).</span></li>'
+'<li><i>🔍</i><span><b>Acércate</b> con la rueda o los botones: a más zoom aparecen los nombres de las ciudades, las clases de Game Theory y sus lemas.</span></li></ol>'
+'<div class="kp-hint-p">Cada país es un tema; las ciudades con un punto de otro color pertenecen a más de un país. La Gran Calzada recorre las 29 clases de Game Theory.</div></div>'}

function renderPanel(){var ae=document.activeElement;if(ae&&panel.contains(ae)&&/^(TEXTAREA|INPUT)$/.test(ae.tagName))return;var h=UI.sel?(UI.sel.k==='node'?nodePanel(UI.sel.id):UI.sel.k==='zone'?zonePanel(UI.sel.id):UI.sel.k==='prov'?provPanel(UI.sel.id):routePanel(UI.sel.id)):hintPanel();panel.innerHTML=h;
var ttl=pw.querySelector('.km-ptl');if(ttl)ttl.textContent=UI.sel?(UI.sel.k==='node'?CN(UI.sel.id):UI.sel.k==='zone'?CNm(UI.sel.id):UI.sel.k==='prov'?PROV[UI.sel.id].name:'Ruta'):'Detalle'}

/* ---------- XP: marcas permanentes y recompensas ---------- */
var markWait=false;
function marks(st,first){var X=window.caXp;if(!X||!X.mark||!X.state||!X.state()){markWait=true;return}markWait=false;var fresh=[];
NIDS.forEach(function(id){if(st.nodes[id].state>=2)fresh.push(['n',id])});st.edges.forEach(function(e,i){if(e.found)fresh.push(['e',''+i])});
GIDS.forEach(function(g){if(st.zones[g].cleared)fresh.push(['z',g])});P.provs.forEach(function(p){if(st.provs[p.id].won)fresh.push(['p',''+p.id])});
var pend=fresh.filter(function(m){return!X.marked(m[0],m[1])});if(!pend.length)return;
var quiet=first||pend.length>4,zs=[],pvs=[];
pend.forEach(function(m){X.mark(m[0],m[1]);if(m[0]==='z')zs.push(m[1]);if(m[0]==='p')pvs.push(+m[1])});
pvs.forEach(function(id){X.award('mp:'+id,10,'Provincia conquistada: '+PROV[id].name,quiet)});
if(!quiet&&pvs.length&&pvs.length<=2)X.card('⚑','¡Provincia conquistada!',pvs.map(function(id){return PROV[id].name}).join(' · ')+' · +'+10*pvs.length+' XP','badge');
zs.forEach(function(g){X.award('mz:'+g,40,'Zona despejada: '+G[g].name,quiet);if(!quiet)X.card('☀️','¡Zona despejada!',G[g].name+' · +40 XP','badge')});
X.flush(quiet)}

/* ---------- sincronización ---------- */
var firstSync=true;
/* visible sin forzar maquetación: el tamaño de la vista lo comunica un ResizeObserver (leer offsetWidth en cada fotograma obligaba
   a maquetar a mitad de fotograma) */
var visT=-1e9,visV=false,visW=-1;
if(window.ResizeObserver){try{new ResizeObserver(function(es){var r=es[es.length-1].contentRect;visW=r.width>0&&r.height>0?1:0}).observe(view)}catch(e){}}
function visible(){if(sec.hidden)return visV=false;if(visW>=0)return visV=visW===1;var n=performance.now();if(visV&&n-visT<250)return true;visT=n;return visV=sec.offsetParent!==null&&view.offsetWidth>0}
function sync(force,animate){var st=compute(fogOn),sg=signature(st);var changed=sg!==SIG;if(!changed&&!force&&markWait)marks(ST,firstVisit);
if(changed||force){ST=st;SIG=sg;marks(st,firstSync&&firstVisit);firstSync=false;
if(BUILT&&(visible()||force)){paint(animate!==false&&visible(),!visible());if(UI.sel||changed)renderPanel();applyFocus()}}}

/* =====================================================================
   ENTRADA: ratón, táctil, rueda, teclado y botones
   ===================================================================== */
var PT={},npt=0,DR=null,PI=null,lastDragEnd=0,vtrack=[];
/* la posición de la vista se guarda: leerla en cada movimiento del puntero obligaba a recalcular estilos a mitad de fotograma */
var VR=null,VRt=0;function vrect(){var n=performance.now();if(!VR||n-VRt>400)VR=view.getBoundingClientRect();VRt=n;return VR}
window.addEventListener('scroll',function(){VR=null},{passive:true});window.addEventListener('resize',function(){VR=null});
function rel(ev){var r=vrect();return{x:ev.clientX-r.left,y:ev.clientY-r.top}}
function onUI(t){return t.closest&&t.closest('button,a,input,select,.km-pw,.km-brand,.km-hstats,.km-legend,.km-routes,.km-chips,.km-mini,.km-modes')}
function startDrag(){var p=Object.keys(PT)[0],q=PT[p],w=screenToWorld(q.x,q.y);DR={sx:q.x,sy:q.y,wx:w.x,wy:w.y,on:false}}
view.addEventListener('pointerdown',function(ev){VR=null;if(ev.pointerType==='mouse'&&ev.button!==0)return;if(onUI(ev.target))return;if(document.activeElement!==view&&!(ev.target.closest&&ev.target.closest('.km-node'))){try{view.focus({preventScroll:true})}catch(e){}}
var p=rel(ev);PT[ev.pointerId]=p;npt=Object.keys(PT).length;A=null;Z=null;INR=null;vtrack=[];
if(npt===1)startDrag();
else if(npt===2){var k=Object.keys(PT),a=PT[k[0]],b=PT[k[1]],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,w=screenToWorld(mx,my);
PI={d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),z:cam.z,wx:w.x,wy:w.y};DR=null;
try{view.setPointerCapture(ev.pointerId)}catch(e){}}});
view.addEventListener('pointermove',function(ev){if(!PT[ev.pointerId])return;var p=rel(ev);PT[ev.pointerId]=p;
if(npt>=2&&PI){var k=Object.keys(PT),a=PT[k[0]],b=PT[k[1]];if(!a||!b)return;var d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
cam.z=clamp(PI.z*d/PI.d,ZMIN,ZMAX);anchorAt(PI.wx,PI.wy,mx,my);userMoved=true;dirtyCam=true;kick();ev.preventDefault();return}
if(!DR)return;var dx=p.x-DR.sx,dy=p.y-DR.sy;
if(!DR.on){var th=ev.pointerType==='mouse'?4:7;if(Math.hypot(dx,dy)<th)return;DR.on=true;view.classList.add('is-drag');try{view.setPointerCapture(ev.pointerId)}catch(e){}hideTip()}
anchorAt(DR.wx,DR.wy,p.x,p.y);userMoved=true;dirtyCam=true;
var now=performance.now();vtrack.push({t:now,x:p.x,y:p.y});if(vtrack.length>6)vtrack.shift();kick();ev.preventDefault()});
function endPtr(ev){if(!PT[ev.pointerId])return;delete PT[ev.pointerId];npt=Object.keys(PT).length;
if(npt<2)PI=null;
if(npt===1){startDrag();DR.on=true;return}
if(npt===0){if(DR&&DR.on){lastDragEnd=performance.now();view.classList.remove('is-drag');
var n=vtrack.length;if(n>=2&&!reduce){var a=vtrack[0],b=vtrack[n-1],dt=b.t-a.t;if(dt>0&&performance.now()-b.t<90){var vx=(b.x-a.x)/dt,vy=(b.y-a.y)/dt;if(Math.hypot(vx,vy)>.25){INR={vx:vx,vy:vy};kick()}}}}
DR=null;clampCam()}}
view.addEventListener('pointerup',endPtr);view.addEventListener('pointercancel',endPtr);
/* v124: en táctil el dedo empieza capturado por el elemento tocado (una provincia, un camino…); al pasar la captura a la vista,
   ese elemento recibe «lostpointercapture», que sube hasta aquí y cortaba el arrastre tras el primer movimiento */
view.addEventListener('lostpointercapture',function(ev){if(ev.target!==view)return;endPtr(ev)});
view.addEventListener('wheel',function(ev){if(ev.target.closest&&ev.target.closest('.km-pw,.km-legend,.km-routes,.km-chips'))return;ev.preventDefault();hideTip();
var d=ev.deltaY*(ev.deltaMode===1?16:ev.deltaMode===2?400:1);d=clamp(d,-260,260);var k=ev.ctrlKey?.011:.0017,p=rel(ev),base=Z?Math.exp(Z.t):cam.z;
zoomAt(p.x,p.y,base*Math.exp(-d*k),true)},{passive:false});
view.addEventListener('click',function(ev){if(performance.now()-lastDragEnd<120){ev.stopPropagation();ev.preventDefault()}},true);
view.addEventListener('dblclick',function(ev){if(onUI(ev.target))return;var p=rel(ev);hideTip();zoomAt(p.x,p.y,cam.z*(ev.shiftKey?.5:2),true)});
view.addEventListener('keydown',function(ev){var t=ev.target;if(t!==view&&!(t.closest&&t.closest('.km-pins')))return;if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
var k=ev.key,st=70/sc(),h=false;
if(k==='ArrowLeft'){cam.cx-=st;h=true}else if(k==='ArrowRight'){cam.cx+=st;h=true}else if(k==='ArrowUp'){cam.cy-=st;h=true}else if(k==='ArrowDown'){cam.cy+=st;h=true}
else if(k==='+'||k==='='||k==='Add'){zoomBy(1.4);ev.preventDefault();return}else if(k==='-'||k==='_'||k==='Subtract'){zoomBy(1/1.4);ev.preventDefault();return}else if(k==='0'){flyFit();ev.preventDefault();return}
if(h){ev.preventDefault();A=null;Z=null;userMoved=true;allDirty();kick()}});

var tipT=0;function hideTip(){var t=$('.km-tip');if(t)t.classList.add('is-gone');clearTimeout(tipT)}
function nodeOf(t){return t.closest&&t.closest('.km-node')}
view.addEventListener('click',function(ev){var t=ev.target;/* v125: un clic en el panel puede redibujarlo; el botón pulsado ya no está en la página y no debe contar como clic en el mapa vacío */if(!t.isConnected||!view.contains(t))return;if(!t.closest||t.closest('.km-pw,.km-hud-tl,.km-hud-tc,.km-hud-tr,.km-hud-bl,.km-hud-br,.km-mini'))return;
var n=nodeOf(t);if(n&&!n.classList.contains('is-fog')){choose('node',n.getAttribute('data-id'));return}
var pv=t.closest('.km-prov');if(pv){var pid=+pv.getAttribute('data-p');if(ST.provs[pid].vis)choose('prov',pid);else say('Territorio sin explorar · lee y sigue rutas para despejar la niebla');return}
var z=t.closest('.km-island,.km-clab');if(z){choose('zone',z.getAttribute('data-g'),{noCam:!!t.closest('.km-island')&&!t.closest('.km-clab')});return}
if(UI.sel||UI.flt!=='all')clearAll()});
view.addEventListener('mouseover',function(ev){var n=nodeOf(ev.target),id=n&&!n.classList.contains('is-fog')?n.getAttribute('data-id'):null;if(id!==UI.hover){UI.hover=id;applyFocus()}});
view.addEventListener('mouseleave',function(){if(UI.hover){UI.hover=null;applyFocus()}});
pinsEl.addEventListener('keydown',function(ev){var n=nodeOf(ev.target);if(n&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();if(!n.classList.contains('is-fog'))choose('node',n.getAttribute('data-id'))}});
pinsEl.addEventListener('focusin',function(ev){var n=nodeOf(ev.target);if(n){UI.hover=n.getAttribute('data-id');applyFocus();ensureVisible(UI.hover)}});
pinsEl.addEventListener('focusout',function(){if(UI.hover){UI.hover=null;applyFocus()}});
function ensureVisible(id){var p=P.nodes[id];if(!p)return;var o=worldToScreen(p.x,p.y),pi=panelInset(),m=70;
if(o.x<m||o.y<m+30||o.x>VW-m-pi.r||o.y>VH-m-pi.b){var i=insets(),s=sc();if(cam.z<zFor(id)*.5)focusNode(id,500);else focusPoint(p.x,p.y,cam.z,450)}}

function bind(){
/* v125: al salir del mapa (por ejemplo, abriendo un artículo de una ruta) se sale también de la pantalla completa del mapa */
window.addEventListener('hashchange',function(){var fe=document.fullscreenElement||document.webkitFullscreenElement;if(fe&&sec.contains(fe)&&!/^#\/mapa-conocimiento\b/.test(location.hash)){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}});
panel.addEventListener('click',function(ev){var t=ev.target,b=t.closest&&t.closest('[data-go],[data-route],[data-zone]');if(!b||!panel.contains(b))return;
if(b.hasAttribute('data-zone')){ev.stopPropagation();choose('zone',b.getAttribute('data-zone'),{force:true});return}
if(b.hasAttribute('data-route')){ev.stopPropagation();choose('route',b.getAttribute('data-route'),{force:true});return}
ev.stopPropagation();var id=b.getAttribute('data-go');UI.sel={k:'node',id:id};UI.hover=null;renderPanel();applyFocus();focusNode(id);var n=nodeEl[id];if(n&&n.focus)try{n.focus({preventScroll:true})}catch(e){}});
document.addEventListener('keydown',function(ev){if(ev.key!=='Escape'||ev.defaultPrevented||!(UI.sel||UI.flt!=='all')||!visible())return;var t=ev.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;if(document.querySelector('.xp-open,.xp-panel.is-open,[aria-modal=true]:not([hidden])'))return;clearAll()});
$$('.km-fchip').forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');if(f==='all'){clearAll();flyFit();return}choose('zone',f)})});
$$('.km-rt').forEach(function(b){b.addEventListener('click',function(){choose('route',b.getAttribute('data-route'))})});
var rs=$('#km-reset');if(rs)rs.addEventListener('click',clearAll);
var fb=$('.km-fogbtn');if(fb)fb.addEventListener('click',function(){fogOn=!fogOn;saveMap();sync(true,true);allDirty();kick()});if(fb&&!$('.km-litebtn')){var lb=document.createElement('button');lb.type='button';lb.className='km-hb km-litebtn';lb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg><span></span>';fb.parentNode.insertBefore(lb,fb.nextSibling);lb.addEventListener('click',function(){setLite(!LITE,false)});paintLite()}
$('.km-zin').addEventListener('click',function(){zoomBy(1.6)});$('.km-zout').addEventListener('click',function(){zoomBy(1/1.6)});$('.km-zfit').addEventListener('click',flyFit);
var lg=$('#km-legend'),lb=$('.km-legbtn');if(lb&&lg)lb.addEventListener('click',function(){var o=lg.hidden;lg.hidden=!o;lb.setAttribute('aria-expanded',o?'true':'false')});
var pt=pw.querySelector('.km-ptoggle');if(pt)pt.addEventListener('click',function(){var o=!panelOpen();openPanel(o);MAP.pnl=o?1:-1;saveMap()});
var fs=$('.km-fsbtn'),box=$('#km-full');
if(fs){if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled)||!box.requestFullscreen&&!box.webkitRequestFullscreen)fs.style.display='none';
else fs.addEventListener('click',function(){var on=document.fullscreenElement||document.webkitFullscreenElement;try{if(on)(document.exitFullscreen||document.webkitExitFullscreen).call(document);else(box.requestFullscreen||box.webkitRequestFullscreen).call(box)}catch(e){}})}
function fsChange(){var on=!!(document.fullscreenElement||document.webkitFullscreenElement);box.classList.toggle('is-fs',on);if(fs){fs.setAttribute('aria-pressed',on?'true':'false');var sp=fs.querySelector('span');if(sp)sp.textContent=on?'Salir':'Pantalla completa'}setTimeout(onResize,80)}
document.addEventListener('fullscreenchange',fsChange);document.addEventListener('webkitfullscreenchange',fsChange);
var ft=$('.km-foot');if(ft)ft.addEventListener('click',function(ev){ev.preventDefault();var lbx=$('#km-listbox');if(lbx){lbx.open=true;try{lbx.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}catch(e){lbx.scrollIntoView()}}});
window.addEventListener('hashchange',function(){if(/^#\/mapa-conocimiento/.test(location.hash)&&tinOn()){arrive();setTimeout(deepLink,200)}});
/* v127: Tinterra es la vista alternativa del mapa de ideas; se despierta al elegirla */
window.addEventListener('kg:tinterra',function(){arrive();setTimeout(deepLink,220)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)sync(false,true)});
window.addEventListener('ca-xp',function(){setTimeout(function(){sync(false,true)},60)});
window.addEventListener('storage',function(){sync(false,true)});
setInterval(function(){if(!document.hidden)sync(false,true)},4000);
window.addEventListener('resize',onResize);
if(window.ResizeObserver)new ResizeObserver(onResize).observe(view);
tipT=setTimeout(hideTip,12000)}

/* ===== modo ampliado: la cabecera del sitio se oculta mientras se ve el mapa (vuelve al acercar el puntero al borde superior o con la pestaña «Menú») ===== */
var xlOn=false,xlT=0,HD=document.getElementById('site-header'),DE=document.documentElement;
function xlWant(){return tinOn()&&!MAP.xlOff&&!mobile()&&!sec.hidden&&/^#\/mapa-conocimiento/.test(location.hash)&&window.innerHeight>=520&&!!HD}
/* estilos en línea con !important: ganan a las reglas del sitio (incluidas las que están en capas) */
function xlPos(show){DE.classList.toggle('km-hdr',show);HD.style.setProperty('transform',show?'none':'translateY(-101%)','important')}
function xlSet(on){if(on===xlOn)return;xlOn=on;DE.classList.toggle('km-xl',on);
if(on){HD.style.setProperty('margin-bottom','-'+HD.offsetHeight+'px','important');HD.style.setProperty('transition','transform .24s ease','important');xlPos(false)}
else{DE.classList.remove('km-hdr');['margin-bottom','transform','transition'].forEach(function(k){HD.style.removeProperty(k)})}
setTimeout(function(){window.dispatchEvent(new Event('resize'))},40)}
function xlUpd(){xlSet(xlWant())}
function xlShow(){clearTimeout(xlT);xlPos(true)}
function xlHide(d){clearTimeout(xlT);xlT=setTimeout(function(){if(HD&&HD.matches(':hover,:focus-within'))return;xlPos(false)},d||350)}
(function(){if(!HD)return;
document.addEventListener('pointermove',function(e){if(!xlOn||e.pointerType!=='mouse')return;if(e.clientY<=6)xlShow();else if(DE.classList.contains('km-hdr')&&e.clientY>HD.offsetHeight+14)xlHide(400)},{passive:true});
HD.addEventListener('pointerleave',function(){if(xlOn)xlHide(300)});HD.addEventListener('focusin',function(){if(xlOn)xlShow()});HD.addEventListener('focusout',function(){if(xlOn)xlHide(250)});
var tb=document.createElement('button');tb.type='button';tb.className='km-xl-tab';tb.setAttribute('aria-label','Mostrar el menú del sitio');tb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg><span>Menú</span>';
tb.addEventListener('click',function(){if(DE.classList.contains('km-hdr'))xlPos(false);else xlShow()});view.appendChild(tb);
['hashchange','popstate','resize','fullscreenchange'].forEach(function(ev){window.addEventListener(ev,function(){setTimeout(xlUpd,60)})});
document.addEventListener('pointerdown',function(e){if(xlOn&&DE.classList.contains('km-hdr')&&!(e.target.closest&&(e.target.closest('#site-header')||e.target.closest('.km-xl-tab'))))xlHide(80)},true);
var fb0=document.querySelector('#mapa-conocimiento .km-fsbtn');if(fb0){var xb=document.createElement('button');xb.type='button';xb.className=fb0.className.replace('km-fsbtn','km-xlbtn');
var xr=function(){var on=!MAP.xlOff;xb.setAttribute('aria-pressed',on?'true':'false');xb.title=on?'El menú del sitio se esconde para dar más espacio al mapa. Pulsa para dejarlo fijo.':'El menú del sitio está fijo. Pulsa para esconderlo y ampliar el mapa.';xb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(on?'<path d="M4 7h16M8 12l4 4 4-4"/>':'<path d="M4 7h16M8 16l4-4 4 4"/>')+'</svg><span>'+(on?'Menú oculto':'Menú fijo')+'</span>'};
xr();xb.addEventListener('click',function(){MAP.xlOff=!MAP.xlOff;saveMap();xr();xlUpd()});fb0.parentNode.insertBefore(xb,fb0)}
setTimeout(xlUpd,200);setTimeout(xlUpd,1200)})();
function onResize(){var w=VW,h=VH;var fb=document.getElementById('km-full');if(fb){var tp=Math.max(0,Math.round(fb.getBoundingClientRect().top+window.pageYOffset));if(!document.fullscreenElement&&!document.webkitFullscreenElement)fb.style.setProperty('--hdr',tp+'px')}if(!layout())return;
if(!fitted||(!userMoved&&(w!==VW||h!==VH))){var f=fitState(true);cam.cx=f.cx;cam.cy=f.cy;cam.z=1;fitted=true;allDirty()}
kick()}

function deepLink(){var k=null,r=null,z=null;try{k=sessionStorage.getItem('km-focus');r=sessionStorage.getItem('km-route');z=sessionStorage.getItem('km-zone');
sessionStorage.removeItem('km-focus');sessionStorage.removeItem('km-route');sessionStorage.removeItem('km-zone')}catch(e){}
if(z&&!P.zones[z]){var zn=String(z).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-');Object.keys(P.zones).forEach(function(g){var nm=String(P.zones[g].name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-');if(nm===zn||g===zn)z=g})}
if(r&&ROUTE[r])setTimeout(function(){choose('route',r,{force:true,quiet:true})},120);
else if(k&&N[k])setTimeout(function(){PEEK[k]=1;sync(true,true);choose('node',k,{force:true,quiet:true})},120);
else if(z&&P.zones[z])setTimeout(function(){choose('zone',z,{force:true,quiet:true})},120)}
document.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest('a[data-km-route]');if(t){try{sessionStorage.setItem('km-route',t.getAttribute('data-km-route'))}catch(e){}}},true);
var introDone=false;
function tinOn(){return window.__kgv==='tinterra'}
function arrive(){if(!tinOn())return;startImages();setTimeout(function(){onResize();if(!introDone&&visible()){introDone=true;if(!reduce&&!UI.sel){var f=fitState(true);cam.z=.62;cam.cx=f.cx;cam.cy=f.cy;allDirty();animTo(f.cx,f.cy,1,1100)}}sync(true,true);deepLink()},90)}

/* ---------- ejército: una compañía recorre la ruta seleccionada ---------- */
var ARMY=null;
var ARMY_SVG='<svg viewBox="-24 -40 48 46" width="48" height="46" style="left:-24px;top:-40px" overflow="visible" aria-hidden="true"><ellipse cx="0" cy="1.5" rx="15" ry="3.6" fill="#1a0f06" opacity=".32"/>'
+'<g class="ar-b"><path d="M2 -2V-37" stroke="#3a2b1c" stroke-width="1.7" stroke-linecap="round"/><path d="M2.6 -37H20L15.6 -31.4 20 -25.8H2.6Z" style="fill:var(--c)" stroke="#3a2b1c" stroke-width=".9" stroke-linejoin="round"/><circle cx="2" cy="-38" r="1.7" fill="#c9983c" stroke="#3a2b1c" stroke-width=".6"/></g>'
+'<g stroke="#3a2b1c" stroke-width=".8"><path d="M-12.5 -4.5V-17" stroke-width="1.2"/><path d="M-12.5 -17l-2 3.4h4z" fill="#8a96a0"/><circle cx="-10" cy="-10" r="2.5" fill="#d9b88c"/><path d="M-13 -7.4h6.4V-1H-13Z" fill="#7a4a2a"/><circle cx="-14.4" cy="-5.5" r="3.7" style="fill:var(--c)"/></g>'
+'<g stroke="#3a2b1c" stroke-width=".8"><path d="M13.5 -4.5V-17" stroke-width="1.2"/><path d="M13.5 -17l-2 3.4h4z" fill="#8a96a0"/><circle cx="10.5" cy="-10" r="2.5" fill="#d9b88c"/><path d="M7.5 -7.4h6.4V-1H7.5Z" fill="#7a4a2a"/><circle cx="15.2" cy="-5.5" r="3.7" style="fill:var(--c)"/></g>'
+'<g stroke="#3a2b1c" stroke-width=".9"><circle cx="-2" cy="-11.5" r="3" fill="#d9b88c"/><path d="M-5.2 -14.4Q-2 -19 1.2 -14.4Z" fill="#8a96a0"/><path d="M-6 -8.2h8.6V0H-6Z" fill="#9c3326"/><path d="M-6 -8.2h8.6V-5H-6Z" fill="#c9983c" stroke="none" opacity=".6"/></g></svg>';
function clearArmy(){if(ARMY){if(ARMY.el.parentNode)ARMY.el.parentNode.removeChild(ARMY.el);ARMY=null}}
function setArmy(r,pl){var last=pl[pl.length-1],key=r.id+':'+pl.length+':'+Math.round(last[0])+':'+Math.round(last[1]);if(ARMY&&ARMY.key===key)return;clearArmy();
var cum=[0];for(var i=1;i<pl.length;i++)cum.push(cum[i-1]+Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]));
var el=document.createElement('div');el.className='km-army';el.style.setProperty('--c',G[r.zone].color);el.innerHTML=ARMY_SVG;pinsEl.appendChild(el);
ARMY={key:key,pl:pl,cum:cum,len:cum[cum.length-1],d:0,hold:0,el:el};placeArmy()}
function armyStep(dt){var a=ARMY;if(!a||a.len<1)return;if(a.hold>0){a.hold-=dt;if(a.hold<=0){a.d=0;a.el.classList.remove('is-end')}return}
a.d+=64*dt/1000;if(a.d>=a.len){a.d=a.len;a.hold=1800;a.el.classList.add('is-end')}}
function placeArmy(){var a=ARMY;if(!a)return;var d=reduce?a.len:a.d,i=1,n=a.cum.length;while(i<n-1&&a.cum[i]<d)i++;
var seg=Math.max(1e-6,a.cum[i]-a.cum[i-1]),t=clamp((d-a.cum[i-1])/seg,0,1),x=a.pl[i-1][0]+(a.pl[i][0]-a.pl[i-1][0])*t,y=a.pl[i-1][1]+(a.pl[i][1]-a.pl[i-1][1])*t;
var X=(x-cam.cx)*CS.s,Y=(y-cam.cy)*CS.s,f=PD/(PD-Y*CS.sn),kn=S0*B*Math.pow(cam.z,.45),bob=reduce?0:-Math.abs(Math.sin(d*.5))*1.8;
a.el.style.transform='translate('+(X*f).toFixed(1)+'px,'+(Y*CS.c*f).toFixed(1)+'px) scale('+(kn*f).toFixed(4)+') translateY('+bob.toFixed(1)+'px)'}

/* ---------- provincias: resalte y etiqueta flotante ---------- */
function provTipHtml(id){var p=PROV[id],s=ST.provs[id];if(!s.vis)return'<b>Territorio sin explorar</b><span>Lee y sigue rutas para despejar la niebla</span>';
return'<b>'+esc(p.name)+'</b><span>'+esc(CNm(p.k))+'</span><span class="'+(s.won?'km-pok':'')+'">'+(s.won?'⚑ Conquistada · ':'')+s.lit+'/'+s.total+(s.total===1?' ciudad encendida':' ciudades encendidas')+'</span>'}
function setHoverProv(id){if(UI.hp===id)return;if(UI.hp!=null&&provEl[UI.hp])provEl[UI.hp].classList.remove('is-hov');UI.hp=id;
if(id==null||!ptipEl){if(ptipEl)ptipEl.hidden=true;return}provEl[id].classList.add('is-hov');ptipEl.innerHTML=provTipHtml(id);ptipEl.hidden=false}
function moveTip(ev){if(!ptipEl||ptipEl.hidden)return;var r=view.getBoundingClientRect(),x=ev.clientX-r.left+16,y=ev.clientY-r.top+18,w=ptipEl.offsetWidth,h=ptipEl.offsetHeight;
if(x+w>VW-8)x=ev.clientX-r.left-w-14;if(y+h>VH-8)y=ev.clientY-r.top-h-14;ptipEl.style.transform='translate('+Math.max(6,x).toFixed(0)+'px,'+Math.max(6,y).toFixed(0)+'px)'}

/* ---------- modos de mapa, hora del día ---------- */
function applyMode(){view.setAttribute('data-mode',MAP.mode);textVisSoon();$$('.km-md').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-mode')===MAP.mode?'true':'false')})}
var TOD_TXT={auto:'Auto',day:'Día',dusk:'Atardecer',night:'Noche'};
function todNow(){var h=new Date().getHours();return h>=8&&h<17?'day':(h>=17&&h<20)||h===7?'dusk':'night'}
function applyTod(){var m=MAP.tod,t=m==='auto'?todNow():m;view.setAttribute('data-tod',t);var b=$('.km-todbtn');if(b){b.setAttribute('data-tod',m);var sp=b.querySelector('span');if(sp)sp.textContent=TOD_TXT[m]+(m==='auto'?' · '+TOD_TXT[t].toLowerCase():'');b.setAttribute('title','Hora del día en la mesa: '+TOD_TXT[m]+(m==='auto'?' (según tu reloj)':''))}}

/* ---------- ciudades nuevas: se dibujan con tinta la primera vez que se ven ---------- */
function checkNew(){var k=MAP.known;MAP.pend=MAP.pend||{};if(!k){MAP.known={};NIDS.forEach(function(id){MAP.known[id]=1});return}
NIDS.forEach(function(id){if(!k[id]){k[id]=1;MAP.pend[id]=1}})}

/* ---------- minimapa ---------- */
var miniBmp=null,miniReq=false;
function prepMini(){if(miniReq||!miniCv)return;if(gI().mini){miniReq=true;var mi=new Image(),ok=function(){miniBmp=mi;miniDirty=true;kick()};mi.src=/^(\.\.\/)?img\//.test(gI().mini)?gI().mini:'data:image/webp;base64,'+gI().mini;if(mi.decode)mi.decode().then(ok,function(){miniReq=false;miniFail=true});else mi.onload=ok;return}if(!IM.lo||!window.createImageBitmap)return;miniReq=true;var W=miniCv.width,k=W/(SH[2]-SH[0]),bw=Math.max(1,Math.round(ART[2]*k)),bh=Math.max(1,Math.round(ART[3]*k));
createImageBitmap(IM.lo,{resizeWidth:bw,resizeHeight:bh,resizeQuality:'high'}).then(function(b){miniBmp=b;miniDirty=true;kick()},function(){miniReq=false;miniFail=true})}
var miniFail=false;
function drawMini(){if(!miniCv||!miniEl)return;var on=!mobile()&&visible()&&(cam.z>1.12||!!(document.fullscreenElement||document.webkitFullscreenElement));
if(on!==miniShown){miniShown=on;miniEl.hidden=!on}if(!on)return;
var c=miniCv.getContext('2d'),W=miniCv.width,H=miniCv.height,k=W/(SH[2]-SH[0]);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.fillStyle='#2a1b0e';c.fillRect(0,0,W,H);
if(miniBmp)c.drawImage(miniBmp,(ART[0]-SH[0])*k,(ART[1]-SH[1])*k,ART[2]*k,ART[3]*k);else if(IM.lo&&(miniFail||!window.createImageBitmap))c.drawImage(IM.lo,(ART[0]-SH[0])*k,(ART[1]-SH[1])*k,ART[2]*k,ART[3]*k);else prepMini();
if(fogOn&&cvF.width){var FB=TB.fog;c.drawImage(cvF,(FB[0]-SH[0])*k,(FB[1]-SH[1])*k,FB[2]*k,FB[3]*k)}
NIDS.forEach(function(id){var q=ST.nodes[id];if(!q.vis||q.state<2||VK(id)==='gt')return;c.fillStyle='#d99a1c';c.strokeStyle='#3a2b1c';c.lineWidth=.8;c.beginPath();c.arc((q.x-SH[0])*k,(q.y-SH[1])*k,2.4,0,6.283);c.fill();c.stroke()});
var pts=[[0,0],[VW,0],[VW,VH],[0,VH]].map(function(p){var w=screenToWorld(p[0],p[1]);return[clamp((w.x-SH[0])*k,-40,W+40),clamp((w.y-SH[1])*k,-40,H+40)]});
c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();c.fillStyle='rgba(255,246,214,.16)';c.fill();c.lineWidth=2.4;c.strokeStyle='rgba(40,24,8,.85)';c.stroke();c.lineWidth=1.3;c.strokeStyle='#f6dc8c';c.stroke()}
function bindMini(){if(!miniCv)return;var dr=false;function jump(ev){var r=miniCv.getBoundingClientRect(),k=(SH[2]-SH[0])/r.width;focusPoint(SH[0]+(ev.clientX-r.left)*k,SH[1]+(ev.clientY-r.top)*k,cam.z,0);miniDirty=true}
miniCv.addEventListener('pointerdown',function(ev){dr=true;try{miniCv.setPointerCapture(ev.pointerId)}catch(e){}jump(ev);ev.preventDefault();ev.stopPropagation()});
miniCv.addEventListener('pointermove',function(ev){if(dr){jump(ev);ev.preventDefault()}});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){miniCv.addEventListener(n,function(){dr=false})});
miniCv.addEventListener('wheel',function(ev){ev.stopPropagation()},{passive:true})}

function bind2(){
$$('.km-md').forEach(function(b){b.addEventListener('click',function(){MAP.mode=b.getAttribute('data-mode');saveMap();applyMode()})});
var tb=$('.km-todbtn');if(tb)tb.addEventListener('click',function(){var o=['auto','day','dusk','night'];MAP.tod=o[(o.indexOf(MAP.tod)+1)%4];saveMap();applyTod()});
setInterval(function(){if(MAP.tod==='auto')applyTod()},120000);
view.addEventListener('mousemove',function(ev){if(!ptipEl)return;if((DR&&DR.on)||ev.buttons){setHoverProv(null);return}var t=ev.target,pe=t.closest&&t.closest('.km-prov'),id=pe?+pe.getAttribute('data-p'):null;if(id!==UI.hp)setHoverProv(id);if(id!=null)moveTip(ev)});
view.addEventListener('mouseleave',function(){setHoverProv(null)});
bindMini()}

init();bind();bind2();BUILT=true;
openPanel(MAP.pnl===1?window.innerWidth>=1100:MAP.pnl===-1?false:window.innerWidth>=1640);
ST=compute(fogOn);SIG=signature(ST);
if(!MAP.won){MAP.won={};P.provs.forEach(function(p){if(ST.provs[p.id].won)MAP.won[p.id]=1})}
checkNew();applyMode();applyTod();
marks(ST,firstVisit);firstSync=false;
renderPanel();paint(false,true);setHoles(ST.holes,'prev');
if(tinOn()&&(visible()||/^#\/mapa-conocimiento/.test(location.hash))){startImages();setTimeout(function(){onResize();sync(true,true);deepLink()},120)}
window.caMap={state:function(){return ST},mode:function(m){MAP.mode=m;saveMap();applyMode()},tod:function(m){MAP.tod=m;saveMap();applyTod()},army:function(){return ARMY},hoverProv:function(id){setHoverProv(id)},mini:function(){drawMini();return miniShown},refresh:function(){sync(true,true)},fog:function(on){fogOn=!!on;saveMap();sync(true,true);allDirty();kick()},select:choose,ui:UI,_P:P,
cam:function(){return{cx:cam.cx,cy:cam.cy,z:cam.z,s0:S0,b:B,vw:VW,vh:VH,zb:lastZB,th:CS.th,pd:PD}},proj:function(x,y){calcCS();return worldToScreen(x,y)},unproj:function(sx,sy){return screenToWorld(sx,sy)},setCam:function(cx,cy,z){A=null;Z=null;INR=null;cam.cx=cx;cam.cy=cy;cam.z=z;userMoved=true;allDirty();kick()},
flyTo:function(id){focusNode(id,0)},fit:flyFit,N:N,G:G,E:E,C:C,routes:ROUTE,store:MAP,save:saveMap,panel:openPanel,img:function(){var l=gI().lo;return l?(/^(\.\.\/)?img\//.test(l)?l:'data:image/webp;base64,'+l):''},art:ART,deep:deepLink};
})();
