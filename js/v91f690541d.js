/* Mapa de ideas (v128) · grafo limpio al estilo Obsidian: lecturas, convergencias y debates. Tinterra queda como vista alternativa. */
!function(){
'use strict';
var sec=document.getElementById('mapa-conocimiento'),root=document.getElementById('kg'),dj=document.getElementById('kg-data');
if(!sec||!root||!dj)return;
var D=JSON.parse(dj.textContent),TH=D.themes;
var LS_R='cuaderno-abierto-reading-v1',LS_D='cuaderno-abierto-read-v1';
function A(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function $(q,el){return (el||root).querySelector(q)}
function fmt(m){return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- modelo ---------- */
var HUB='gametheory-serie',RANK={complementa:1,aplica:2,choca:3};
var N=[],NI={},E=[],ADJ={};
D.nodes.forEach(function(n){N.push(n);NI[n.id]=n;ADJ[n.id]=[]});
D.ideas.forEach(function(I){var n={id:'idea:'+I.id,kind:'idea',label:I.name,title:I.name,theme:I.theme,idea:I};N.push(n);NI[n.id]=n;ADJ[n.id]=[]});
D.nodes.forEach(function(b){(b.chap||[]).forEach(function(c,i){var n={id:'ch:'+c.id,kind:'ch',parent:b.id,label:c.s,title:c.t,href:c.id,min:c.min,theme:b.theme,num:i};N.push(n);NI[n.id]=n;ADJ[n.id]=[]})});
function sat(n){return n.kind==='gt'||n.kind==='ch'}function par(n){return n.kind==='gt'?HUB:n.parent}
function addE(e){E.push(e);ADJ[e.a].push(e);ADJ[e.b].push(e)}
D.links.forEach(function(l,i){if(NI[l.a]&&NI[l.b])addE({a:l.a,b:l.b,t:l.t,why:l.why,kind:'link',i:i})});
D.ideas.forEach(function(I){I.members.forEach(function(m){if(NI[m])addE({a:'idea:'+I.id,b:m,kind:'mem'})})});
N.forEach(function(n){n.x=0;n.y=0;n.va=null;
 n.r=n.kind==='idea'?6.5:n.kind==='gt'||n.kind==='ch'?4.4:n.kind==='hub'?14:n.kind==='book'?11:Math.max(7,Math.min(11.5,6+Math.sqrt(n.min||10)*.6))});
function other(e,id){return e.a===id?e.b:e.a}
function members(I){return I.members.filter(function(m){return NI[m]})}

/* vista: las 29 clases se pliegan dentro de la serie salvo cuando se abren */
var UI={sel:null,hov:null,lens:'temas',theme:null,selLink:null,gt:false,open:null,pin:false,kf:null,kb:false,list:false};
function Rp(id){var n=NI[id];return n&&n.kind==='gt'&&UI.open!==HUB?HUB:id}
function vis(n){return n.kind==='gt'?UI.open===HUB:n.kind==='ch'?UI.open===n.parent:true}
var VE=[],VADJ={};
function buildView(){VE=[];VADJ={};var M={};N.forEach(function(n){VADJ[n.id]=[]});
 E.forEach(function(e){var a=Rp(e.a),b=Rp(e.b);if(a===b)return;var key=(a<b?a+'|'+b:b+'|'+a)+'|'+e.kind,v=M[key];
  if(!v){v=M[key]={a:a,b:b,kind:e.kind,t:e.t,src:[e],va:null};VE.push(v);VADJ[a].push(v);VADJ[b].push(v)}
  else{v.src.push(e);if(e.kind==='link'&&RANK[e.t]>RANK[v.t])v.t=e.t}})}
buildView();
function neighbors(id){id=Rp(id);var s={};s[id]=1;(VADJ[id]||[]).forEach(function(e){s[other(e,id)]=1});var c=NI[id];if(c&&c.kind==='ch'){s[c.parent]=1;N.forEach(function(g){if(g.kind==='ch'&&g.parent===c.parent)s[g.id]=1})}if(UI.open&&UI.open===id)N.forEach(function(g){if(sat(g)&&par(g)===id)s[g.id]=1});return s}

/* ---------- lectura (progreso) ---------- */
var P={},R=[];
function loadProg(){P=A(LS_R,{});R=A(LS_D,[]);if(!Array.isArray(R))R=[]}
function pageProg(id){return R.indexOf(id)>-1?100:Math.min(100,+P[id]||0)}
function prog(n){
 if(n.kind==='idea'){var m=members(n.idea),d=m.filter(function(x){return prog(NI[x])>=95}).length;return m.length?Math.round(100*d/m.length):0}
 if(n.parts&&n.parts.length){var s=0;n.parts.forEach(function(p){s+=pageProg(p)>=95?1:0});return Math.round(100*s/n.parts.length)}
 return pageProg(n.href||n.id)}
function isRead(n){return prog(n)>=95}
function stTxt(p){return p>=95?'✓ Leído':p>0?p+' % leído':'Sin leer'}
function stB(p,pre){return'<span class="kg-st '+(p>=95?'is-read':p>0?'is-mid':'is-new')+'">'+(pre||'')+stTxt(p)+'</span>'}

/* ---------- maquetación (una vez, determinista) ---------- */
var AN={eco:[-400,-70],hist:[-60,-210],geo:[290,0],crit:[-300,190],tools:[430,200]},RG=88;
function layout(){
 var L=N.filter(function(n){return !sat(n)}),i=0;
 L.forEach(function(n){var an=AN[n.theme]||[0,0],a=(i++)*2.399;
  if(n.kind==='idea'){var sx=0,sy=0,c=0;members(n.idea).forEach(function(m){var q=AN[NI[Rp(m)].theme]||[0,0];sx+=q[0];sy+=q[1];c++});an=c?[sx/c*.8,sy/c*.8]:[0,0]}
  n.x=an[0]+Math.cos(a)*50;n.y=an[1]+Math.sin(a)*50;n.vx=0;n.vy=0;n.rc=n.r+(n.id===HUB?46:0)});
 var ES=VE.filter(function(e){return NI[e.a].kind!=='gt'&&NI[e.b].kind!=='gt'});
 for(var it=0;it<600;it++){var al=1-it/600;
  for(var p_=0;p_<L.length;p_++)for(var q_=p_+1;q_<L.length;q_++){var p=L[p_],q=L[q_],dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy+.01,d=Math.sqrt(d2),f=4600/d2*al;
   var mn=p.rc+q.rc+(p.kind==='idea'&&q.kind==='idea'?72:p.kind==='idea'||q.kind==='idea'?52:64);if(d<mn)f+=(mn-d)*.5;
   var fx=dx/d*f,fy=dy/d*f;p.vx-=fx;p.vy-=fy;q.vx+=fx;q.vy+=fy}
  ES.forEach(function(e){var p=NI[e.a],q=NI[e.b],Ln=e.kind==='link'?118:92,kk=e.kind==='link'?.035:.028;
   var dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy)+.01,f=(d-Ln)*kk*al,fx=dx/d*f,fy=dy/d*f;p.vx+=fx;p.vy+=fy;q.vx-=fx;q.vy-=fy});
  L.forEach(function(n){if(n.kind!=='idea'){var an=AN[n.theme]||[0,0];n.vx+=(an[0]-n.x)*.05*al;n.vy+=(an[1]-n.y)*.05*al}else{n.vx-=n.x*.004*al;n.vy-=n.y*.004*al}
   n.vx*=.55;n.vy*=.55;n.x+=Math.max(-26,Math.min(26,n.vx));n.y+=Math.max(-26,Math.min(26,n.vy))})}
 /* posición final como destino; se arranca desde el centro para la animación de entrada */
 L.forEach(function(n){n.tx=n.x;n.ty=n.y;if(!reduce){n.x*=.22;n.y*=.22}else n.tx=null});
 ringTargets(HUB,true);
}
function ringR(g){var k=N.filter(function(n){return sat(n)&&par(n)===g}).length;return g===HUB?RG:Math.max(64,46+k*1.5)}
function ringTargets(g,jump){var h=NI[g];if(!h)return;var kids=N.filter(function(n){return sat(n)&&par(n)===g}).sort(function(a,b){return a.num-b.num}),R0=ringR(g);
 var hx=h.tx!=null?h.tx:h.x,hy=h.tx!=null?h.ty:h.y;
 kids.forEach(function(n,i){var a=-Math.PI/2+i/kids.length*Math.PI*2;n.tx=hx+Math.cos(a)*R0;n.ty=hy+Math.sin(a)*R0;if(jump||reduce){n.x=hx;n.y=hy}if(reduce){n.x=n.tx;n.y=n.ty;n.tx=null}})}
function openGroup(g){if(UI.open===g)return;if(UI.open)closeGroup(true);UI.open=g;UI.gt=g===HUB;var h=NI[g];N.forEach(function(n){if(sat(n)&&par(n)===g){n.x=h.x;n.y=h.y;n.va=0}});ringTargets(g,false);buildView();syncGtBtn()}
function closeGroup(force){if(!UI.open||(UI.pin&&!force))return;UI.open=null;UI.gt=false;if(force)UI.pin=false;buildView();syncGtBtn()}
function openGT(){openGroup(HUB)}function closeGT(){closeGroup()}
layout();

/* ---------- DOM ---------- */
var stage=$('.kg-stage'),cv=$('.kg-canvas'),ctx=cv.getContext('2d'),tip=$('.kg-tip'),panel=$('.kg-panel'),mini=$('.kg-mini'),sbox=$('.kg-search input'),sres=$('.kg-sres'),cap=$('.kg-cap');
var W=0,H=0,DPR=1,cam={k:1,x:0,y:0},fitCam=null;
function syncGtBtn(){var b=$('[data-gt]');if(b){b.setAttribute('aria-pressed',UI.open===HUB?'true':'false');b.querySelector('span').textContent=UI.open===HUB?'Plegar las clases':'Mostrar las 29 clases'}}
function resize(){var r=stage.getBoundingClientRect();if(!r.width||!r.height)return false;W=r.width;H=r.height;DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';if(!fitCam||!UI.moved){fit(false);if(W<600&&!UI.moved){var f=1.3,cx=W/2,cy=H/2;cam.x=cx-(cx-cam.x)*f;cam.y=cy-(cy-cam.y)*f;cam.k*=f}}return true}
function px(n){return n.tx!=null?n.tx:n.x}function py(n){return n.tx!=null?n.ty:n.y}
function bounds(list){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;list.forEach(function(n){var x=px(n),y=py(n);x0=Math.min(x0,x-n.r);y0=Math.min(y0,y-n.r);x1=Math.max(x1,x+n.r);y1=Math.max(y1,y+n.r+16)});return[x0,y0,x1,y1]}
function camFor(list,pad){var b=bounds(list),top=W<600?54:58,bot=list.length>2?(W<600?92:96):40,Hh=H-top-bot,sx=pad+(list.length>2?(W<600?18:72):0),k=Math.min((W-2*sx)/Math.max(1,b[2]-b[0]),(Hh-pad*.6)/Math.max(1,b[3]-b[1]),2.2);return{k:k,x:W/2-(b[0]+b[2])/2*k,y:top+Hh/2-(b[1]+b[3])/2*k}}
function fit(anim){var c=camFor(N.filter(vis),W<600?8:24);fitCam=c;go(c,anim)}
var animT=0;
function go(c,anim){if(!anim||reduce){cam.k=c.k;cam.x=c.x;cam.y=c.y;dirty();return}
 var s={k:cam.k,x:cam.x,y:cam.y},t0=performance.now(),dur=520;cancelAnimationFrame(animT);
 (function st(t){var u=Math.min(1,(t-t0)/dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;cam.k=s.k+(c.k-s.k)*e;cam.x=s.x+(c.x-s.x)*e;cam.y=s.y+(c.y-s.y)*e;draw();if(u<1)animT=requestAnimationFrame(st)})(t0)}
function focusOn(ids){var list=ids.map(function(i){return NI[Rp(i)]}).filter(Boolean);if(!list.length)return;var c=camFor(list,W<600?56:100);c.k=Math.min(c.k,list.length<3?1.7:1.9);go(c,true)}
function toW(x,y){return[(x-cam.x)/cam.k,(y-cam.y)/cam.k]}

/* ---------- dibujo ---------- */
var raf=0;function dirty(){if(!raf)raf=requestAnimationFrame(function(){raf=0;draw()})}
var COL={paper:'#fbf7f0',ink:'#33281e',edge:'#7a6a55',aplica:'#2f7f86',choca:'#c2452d',idea:'#c0913a',ideaT:'#86621c',comp:'#7d6a52',off:'#cfc5b7'};
function hexA(h,a){var n=parseInt(h.slice(1),16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function activeSet(){if(UI.selLink!=null&&!UI.hov){var l=D.links[UI.selLink],s={};s[Rp(l.a)]=1;s[Rp(l.b)]=1;return s}
 var f=UI.hov||UI.sel;return f?neighbors(f):null}
function focusId(){var f=UI.hov||UI.sel;return f?Rp(f):null}
function themeOn(n){return !UI.theme||n.theme===UI.theme||(n.g2||[]).indexOf(UI.theme)>-1||(n.kind==='idea'&&members(n.idea).some(function(m){return NI[m].theme===UI.theme}))}
function hasDeb(id){return(VADJ[id]||[]).some(function(e){return e.t==='choca'})}
function nodeAlpha(n,act){var a=1;if(act&&!act[n.id])a=.13;if(!themeOn(n))a=Math.min(a,.12);
 if(!act){if(UI.lens==='debates'&&!hasDeb(n.id))a=Math.min(a,.22);if(UI.lens==='ideas'&&n.kind!=='idea')a=Math.min(a,.5)}return a}
function edgeOn(e,act){if(!act)return false;if(UI.selLink!=null&&!UI.hov){var l=D.links[UI.selLink];return e.kind==='link'&&act[e.a]&&act[e.b]&&((e.a===Rp(l.a)&&e.b===Rp(l.b))||(e.a===Rp(l.b)&&e.b===Rp(l.a)))}var f=focusId();return e.a===f||e.b===f}
function edgeAlpha(e,act){var a=e.kind==='mem'?.16:.3;
 if(UI.lens==='ideas')a=e.kind==='mem'?.42:.05;
 if(UI.lens==='debates')a=e.t==='choca'?.85:.04;
 if(act)a=edgeOn(e,act)?.95:a*.18;
 if(!themeOn(NI[e.a])&&!themeOn(NI[e.b]))a*=.12;return a}
function edgeCol(e,on){if(e.kind==='mem')return on||UI.lens==='ideas'?COL.idea:COL.edge;if(e.t==='choca'&&(on||UI.lens==='debates'))return COL.choca;if(!on)return COL.edge;return e.t==='aplica'?COL.aplica:COL.comp}
function ease(o,t,f){return o==null?t:o+(t-o)*f}
function draw(){
 if(!W)return;var k=cam.k,moving=false,act=activeSet(),focus=focusId();
 N.forEach(function(n){if(n.tx!=null){n.x+=(n.tx-n.x)*.14;n.y+=(n.ty-n.y)*.14;if(Math.abs(n.tx-n.x)+Math.abs(n.ty-n.y)<.3){n.x=n.tx;n.y=n.ty;n.tx=null}else moving=true}
  var t=vis(n)?nodeAlpha(n,act):0;n.va=ease(n.va,t,.2);if(Math.abs(n.va-t)>.01)moving=true;else n.va=t});
 VE.forEach(function(e){var t=edgeAlpha(e,act);e.va=ease(e.va,t,.2);if(Math.abs(e.va-t)>.01)moving=true;else e.va=t});
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
 ctx.setTransform(DPR*k,0,0,DPR*k,DPR*cam.x,DPR*cam.y);
 /* anillo de la serie abierta */
 var h=UI.open&&NI[UI.open];if(h){ctx.beginPath();ctx.arc(h.x,h.y,ringR(UI.open),0,Math.PI*2);ctx.lineWidth=1/k;ctx.strokeStyle=hexA(TH[h.theme].color,.22*(h.va||0));ctx.stroke()}
 /* conexiones: primero las apagadas, encima las activas */
 ARW=[];var on=[];VE.forEach(function(e){if(edgeOn(e,act))on.push(e);else drawEdge(e,false)});on.forEach(function(e){drawEdge(e,true)});
 /* nodos */
 var ord=N.filter(function(n){return n.va>.005}).sort(function(a,b){return(a.va-b.va)||(sat(a)?-1:0)});
 ord.forEach(function(n){drawNode(n,focus)});
 ctx.setTransform(DPR,0,0,DPR,0,0);drawLabels(act,focus);drawArrows();
 if(moving)dirty();
}
var FUI=getComputedStyle(document.documentElement).getPropertyValue('--ed-ui').trim()||'system-ui, sans-serif',FD=getComputedStyle(document.documentElement).getPropertyValue('--ed-display').trim()||'Georgia, serif';
var ARW=[];
function drawArrows(){var k=cam.k;ctx.setTransform(DPR*k,0,0,DPR*k,DPR*cam.x,DPR*cam.y);ARW.forEach(function(r){var tx=r[0],ty=r[1],dx=r[2],dy=r[3],s=r[4];ctx.globalAlpha=r[5];ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx-dx*s*1.6-dy*s*.8,ty-dy*s*1.6+dx*s*.8);ctx.lineTo(tx-dx*s*1.6+dy*s*.8,ty-dy*s*1.6-dx*s*.8);ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=2.4/k;ctx.strokeStyle=COL.paper;ctx.stroke();ctx.fillStyle=COL.aplica;ctx.fill()});ctx.globalAlpha=1;ARW=[];ctx.setTransform(DPR,0,0,DPR,0,0)}
function drawEdge(e,on){var p=NI[e.a],q=NI[e.b],a=e.va,k=cam.k;if(a<.015)return;a=Math.min(a,p.va+.05,q.va+.05);if(a<.015)return;
 ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineWidth=(on?1.8:1)/k;ctx.strokeStyle=edgeCol(e,on);
 var dash=(e.t==='choca'&&(on||UI.lens==='debates'))?[6/k,4/k]:e.kind==='mem'&&on?[2/k,3/k]:null;if(dash)ctx.setLineDash(dash);ctx.stroke();if(dash)ctx.setLineDash([]);
 if(on&&e.kind==='link'&&e.t==='aplica'){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;var rq=q.r*(q.kind==='idea'?1.3:1)+(q.kind==='book'||q.kind==='hub'?7:4.5)/k,s=8/k;if(dy<-.35&&q.kind!=='idea')rq=Math.min(Math.max(rq,(q.r+(q.kind==='book'||q.kind==='hub'?3.5:0)+24/k)/-dy),l*.6);var tx=q.x-dx*rq,ty=q.y-dy*rq;if(l>rq+s*2.2)ARW.push([tx,ty,dx,dy,s,a])}
 ctx.globalAlpha=1}
function drawNode(n,focus){var k=cam.k,c=n.kind==='idea'?COL.idea:TH[n.theme].color,r=n.r,mine=UI.lens==='lectura',pr=mine?prog(n):0;
 ctx.globalAlpha=n.va;
 if(n.id===focus||n.id===UI.sel){ctx.beginPath();ctx.arc(n.x,n.y,r+9/k,0,Math.PI*2);ctx.fillStyle=hexA(c,.14);ctx.fill()}
 var fill=c,stroke=COL.paper;
 if(mine&&n.kind!=='idea'){fill=pr>=95?c:COL.paper;stroke=pr>=95?COL.paper:(pr>0?c:COL.off)}
 if(mine&&n.kind==='idea'){fill=pr>=95?c:pr>0?'#ecd3a0':'#f3e7cf';stroke=c}
 if(n.kind==='idea'){var s=r*1.3;ctx.beginPath();ctx.moveTo(n.x,n.y-s);ctx.lineTo(n.x+s,n.y);ctx.lineTo(n.x,n.y+s);ctx.lineTo(n.x-s,n.y);ctx.closePath()}
 else{ctx.beginPath();ctx.arc(n.x,n.y,r,0,Math.PI*2)}
 ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=(mine&&fill===COL.paper?1.8:1.6)/k;ctx.strokeStyle=stroke;ctx.stroke();
 if(n.kind==='book'||n.kind==='hub'){ctx.beginPath();ctx.arc(n.x,n.y,r+3.5/k,0,Math.PI*2);ctx.lineWidth=1.1/k;ctx.strokeStyle=hexA(c,.7);ctx.stroke()}
 if(n.kind==='hub'&&r*k>9&&!(mine&&pr<95)){ctx.fillStyle='#fff';ctx.font='700 '+(r*.72)+'px '+FUI;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('GT',n.x,n.y+.5)}
 if(mine&&pr>0&&pr<95&&!sat(n)&&n.kind!=='idea'){ctx.beginPath();ctx.arc(n.x,n.y,r+3.5/k,-Math.PI/2,-Math.PI/2+Math.PI*2*pr/100);ctx.lineWidth=2.6/k;ctx.strokeStyle=c;ctx.stroke()}
 if(mine&&REC&&REC.id===n.id){ctx.beginPath();ctx.arc(n.x,n.y,r+8/k,0,Math.PI*2);ctx.setLineDash([3/k,3/k]);ctx.lineWidth=1.5/k;ctx.strokeStyle=COL.ink;ctx.stroke();ctx.setLineDash([])}
 if(UI.kb&&n.id===UI.kf&&document.activeElement===cv){ctx.beginPath();ctx.arc(n.x,n.y,n.r*(n.kind==='idea'?1.3:1)+10/k,0,Math.PI*2);ctx.setLineDash([4/k,3/k]);ctx.lineWidth=2/k;ctx.strokeStyle=COL.ink;ctx.stroke();ctx.setLineDash([])}
 if(n.id===focus||n.id===UI.sel){ctx.beginPath();if(n.kind==='idea'){var s2=r*1.3+5/k;ctx.moveTo(n.x,n.y-s2);ctx.lineTo(n.x+s2,n.y);ctx.lineTo(n.x,n.y+s2);ctx.lineTo(n.x-s2,n.y);ctx.closePath()}else ctx.arc(n.x,n.y,r+(n.kind==='book'||n.kind==='hub'?7:4.5)/k,0,Math.PI*2);ctx.lineWidth=1.8/k;ctx.strokeStyle=c;ctx.stroke()}
 ctx.globalAlpha=1}
function lblShow(n,act,focus){var k=cam.k;if(n.id===focus)return 1;if(act&&act[n.id])return 1;
 if(sat(n))return k>1.45?1:0;
 if(n.kind==='idea'){if(UI.lens==='ideas'&&!act)return 1;return act?0:k>=.72?1:0}
 return 1}
function drawLabels(act,focus){var k=cam.k,boxes=[];N.forEach(function(n){if(n.va>.3&&!sat(n)){var x=n.x*k+cam.x,y=n.y*k+cam.y,r=n.r*k*(n.kind==='idea'?1.3:1);boxes.push([x-r,y-r,x+r,y+r])}});ctx.textBaseline='middle';ctx.textAlign='center';
 var order=N.filter(function(n){return n.va>.25||n.id===focus}).sort(function(a,b){return pri(b,act,focus)-pri(a,act,focus)});
 order.forEach(function(n){var la=lblShow(n,act,focus);if(la<.05)return;
  var isGt=sat(n),fs=isGt?10.5:n.kind==='idea'?12:n.kind==='hub'?13:12,txt=n.kind==='gt'?(n.id===focus?'#'+n.num+' '+n.short:'#'+n.num):n.kind==='ch'?(n.id===focus?n.label+' · '+(n.title.length>46?n.title.slice(0,44)+'…':n.title):n.label):n.label;
  ctx.font=(n.kind==='idea'?'italic 600 ':n.kind==='hub'||n.kind==='book'?'650 ':'550 ')+fs+'px '+(n.kind==='idea'?FD:FUI);
  var w=ctx.measureText(txt).width,sx=n.x*k+cam.x,sy=n.y*k+cam.y+(n.kind==='idea'?n.r*1.3:n.kind==='book'||n.kind==='hub'?n.r+3.5:n.r)*k+fs*.5+5;
  if(isGt&&n.id!==focus){var h=NI[par(n)],ang=Math.atan2(n.y-h.y,n.x-h.x);sx=(n.x+Math.cos(ang)*(n.r+9/k))*k+cam.x;sy=(n.y+Math.sin(ang)*(n.r+9/k))*k+cam.y}
  var cx0=n.x*k+cam.x,cy0=n.y*k+cam.y,rr=(n.kind==='idea'?n.r*1.3:n.kind==='book'||n.kind==='hub'?n.r+3.5:n.r)*k,cands=[[sx,sy]];
  if(!isGt){cands.push([cx0,cy0-rr-fs*.5-5]);if(n.kind!=='idea'&&k>=.55){cands.push([cx0+rr+6+w/2,cy0],[cx0-rr-6-w/2,cy0])}}
  cands.forEach(function(c){c[0]=Math.max(w/2+4,Math.min(W-w/2-4,c[0]))});
  var bx=null,clash=function(b2){return boxes.some(function(b){return !(b2[2]<b[0]||b2[0]>b[2]||b2[3]<b[1]||b2[1]>b[3])})};
  for(var ci=0;ci<cands.length;ci++){var c=cands[ci],b2=[c[0]-w/2-2,c[1]-fs/2-1,c[0]+w/2+2,c[1]+fs/2+1];if(!clash(b2)||n.id===focus){bx=b2;sx=c[0];sy=c[1];break}}
  if(!bx)return;
  if(bx[2]<-20||bx[0]>W+20||bx[3]<-10||bx[1]>H+10)return;boxes.push(bx);
  ctx.globalAlpha=Math.max(.3,n.va)*la;ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='rgba(251,247,240,.94)';ctx.strokeText(txt,sx,sy);ctx.fillStyle=n.kind==='idea'?COL.ideaT:COL.ink;ctx.fillText(txt,sx,sy);ctx.globalAlpha=1})}
function pri(n,act,focus){return(n.id===focus?1000:0)+(act&&act[n.id]?500:0)+(n.kind==='hub'?90:n.kind==='book'?60:n.kind==='idea'?(UI.lens==='ideas'?80:20):sat(n)?0:50)+(n.r||0)}

/* ---------- interacción ---------- */
function hit(x,y){var w=toW(x,y),best=null,bd=1e9;N.forEach(function(n){if(!vis(n)||n.va<.08)return;var d=Math.hypot(n.x-w[0],n.y-w[1]),lim=n.r*(n.kind==='idea'?1.3:1)+Math.max(4,10/cam.k);if(d<lim&&d<bd){bd=d;best=n}});return best}
function hitEdge(x,y){var best=null,bd=7;VE.forEach(function(e){if(e.kind!=='link'||e.va<.1)return;var p=NI[e.a],q=NI[e.b],ax=p.x*cam.k+cam.x,ay=p.y*cam.k+cam.y,bx=q.x*cam.k+cam.x,by=q.y*cam.k+cam.y,dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),d=Math.hypot(x-ax-t*dx,y-ay-t*dy);if(d<bd){bd=d;best=e}});return best}
function edgeLink(e){var s=e.src.slice().sort(function(a,b){return RANK[b.t]-RANK[a.t]});return s[0].i}
var TYN={choca:'Chocan',aplica:'Una aplica a la otra',complementa:'Se complementan'};
var PT={},drag=null,pinch=null,moved=false,lastTap=0;
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);PT[e.pointerId]=[e.offsetX,e.offsetY];moved=false;
 var ids=Object.keys(PT);if(ids.length===2){var a=PT[ids[0]],b=PT[ids[1]];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),k:cam.k,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,x:cam.x,y:cam.y};drag=null;return}
 var n=hit(e.offsetX,e.offsetY);drag=n&&!sat(n)?{n:n,ox:e.offsetX,oy:e.offsetY,x:n.x,y:n.y}:{pan:1,ox:e.offsetX,oy:e.offsetY,x:cam.x,y:cam.y,n:n}});
cv.addEventListener('pointermove',function(e){
 if(PT[e.pointerId])PT[e.pointerId]=[e.offsetX,e.offsetY];
 if(pinch){var ids=Object.keys(PT);if(ids.length<2)return;var a=PT[ids[0]],b=PT[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),k=Math.max(.35,Math.min(4,pinch.k*d/pinch.d)),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
  var wx=(pinch.cx-pinch.x)/pinch.k,wy=(pinch.cy-pinch.y)/pinch.k;cam.k=k;cam.x=cx-wx*k;cam.y=cy-wy*k;UI.moved=1;moved=true;dirty();return}
 if(drag){var dx=e.offsetX-drag.ox,dy=e.offsetY-drag.oy;if(Math.hypot(dx,dy)>(e.pointerType==='mouse'?5:12))moved=true;if(!moved)return;
  if(drag.pan){cam.x=drag.x+dx;cam.y=drag.y+dy;UI.moved=1}
  else{var n=drag.n,nx=drag.x+dx/cam.k,ny=drag.y+dy/cam.k,ddx=nx-n.x,ddy=ny-n.y;n.x=nx;n.y=ny;n.tx=null;N.forEach(function(g){if(sat(g)&&par(g)===n.id){g.x+=ddx;g.y+=ddy;if(g.tx!=null){g.tx+=ddx;g.ty+=ddy}}})}
  hideTip();dirty();return}
 if(e.pointerType==='mouse'){var n2=hit(e.offsetX,e.offsetY),id=n2?n2.id:null,e2=n2?null:hitEdge(e.offsetX,e.offsetY);cv.style.cursor=n2||e2?'pointer':'grab';if(id!==UI.hov){UI.hov=id;dirty()}
  if(n2)showTip(n2,e.offsetX,e.offsetY);else if(e2){var l=D.links[edgeLink(e2)];tip.innerHTML='<b>'+esc(TYN[l.t])+'</b><span>'+esc(lbl(NI[l.a])+' ⟷ '+lbl(NI[l.b]))+' · pulsa para ver por qué</span>';tip.hidden=false;var tw=tip.offsetWidth;tip.style.left=Math.min(W-tw-8,Math.max(8,e.offsetX+14))+'px';tip.style.top=Math.max(8,e.offsetY-50)+'px'}else hideTip()}});
function lbl(n){return n.kind==='gt'?'Clase '+n.num:n.label}
function endPt(e){delete PT[e.pointerId];if(pinch){if(Object.keys(PT).length<2)pinch=null;return}
 if(drag&&!moved){var n=drag.n||hit(e.offsetX,e.offsetY),now=performance.now();
  if(n){if(UI.sel===n.id&&now-lastTap<420&&n.href){openPage(n)}else if(UI.sel===n.id){select(null)}else select(n.id,{center:false})}
  else{var ed=hitEdge(e.offsetX,e.offsetY);if(ed){var li=edgeLink(ed);if(UI.selLink===li)select(null);else selectLink(li,{center:false})}else select(null)}lastTap=now}
 drag=null}
cv.addEventListener('pointerup',endPt);cv.addEventListener('pointercancel',function(e){delete PT[e.pointerId];drag=null;pinch=null});
cv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){UI.hov=null;hideTip();dirty()}});
cv.addEventListener('wheel',function(e){e.preventDefault();var f=Math.exp(-e.deltaY*.0016),k=Math.max(.35,Math.min(4,cam.k*f)),w=toW(e.offsetX,e.offsetY);cam.k=k;cam.x=e.offsetX-w[0]*k;cam.y=e.offsetY-w[1]*k;UI.moved=1;dirty()},{passive:false});
cv.addEventListener('dblclick',function(e){var n=hit(e.offsetX,e.offsetY);if(n&&n.href)openPage(n)});
/* v131 · teclado: flechas para moverse entre nodos, Enter para ver detalles (y otra vez para leer), Escape para salir */
var live=$('.kg-live');
function zoomBy(f){var k=Math.max(.35,Math.min(4,cam.k*f));go({k:k,x:W/2-(W/2-cam.x)/cam.k*k,y:H/2-(H/2-cam.y)/cam.k*k},true)}
function firstNode(){var s=UI.sel&&NI[UI.sel];return s&&vis(s)?s:(NI[HUB]||N[0])}
function ensureVis(n){var sx=n.x*cam.k+cam.x,sy=n.y*cam.k+cam.y,m=80;if(sx<m||sx>W-m||sy<m||sy>H-m){UI.moved=1;go({k:Math.max(cam.k,.8),x:W/2-n.x*Math.max(cam.k,.8),y:H/2-n.y*Math.max(cam.k,.8)},true)}}
function announce(n){var c=(VADJ[Rp(n.id)]||[]).length;if(live)live.textContent=(n.kind==='gt'||n.kind==='ch'?n.title:n.label)+'. '+kindTxt(n)+(c?'. '+c+' conexiones':'')+(isRead(n)?'. Leído':'')+'. Enter para ver detalles.'}
function kfSet(n){UI.kf=n.id;UI.hov=n.id;ensureVis(n);dirty();announce(n)}
cv.addEventListener('keydown',function(e){var k=e.key;if(!/^(Arrow(Up|Down|Left|Right)|Enter| |Escape|\+|-|=|0|Home)$/.test(k)||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();UI.kb=true;
 var cur=UI.kf&&NI[UI.kf]&&vis(NI[UI.kf])?NI[UI.kf]:null;
 if(k.indexOf('Arrow')===0){if(!cur){kfSet(firstNode());return}var d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k],best=null,bs=1e9;
  N.forEach(function(n){if(n===cur||!vis(n)||n.va<.3)return;var vx=n.x-cur.x,vy=n.y-cur.y,pr=vx*d[0]+vy*d[1];if(pr<=3)return;var sc=pr+Math.abs(vx*d[1]-vy*d[0])*2.2;if(sc<bs){bs=sc;best=n}});if(best)kfSet(best);return}
 if(k==='Enter'||k===' '){if(!cur){kfSet(firstNode());return}if(k==='Enter'&&UI.sel===cur.id&&cur.href){openPage(cur);return}select(cur.id);UI.hov=cur.id;if(live)live.textContent=(cur.title||cur.label)+' seleccionado. Los detalles están en el panel. Enter otra vez para '+(cur.href?'abrir la lectura.':'seguir.');return}
 if(k==='Escape'){select(null);if(cur)UI.hov=cur.id;dirty();return}
 if(k==='+'||k==='=')zoomBy(1.3);else if(k==='-')zoomBy(1/1.3);else{UI.moved=0;fit(true)}});
cv.addEventListener('focus',function(){if(UI.kb&&!UI.kf){kfSet(firstNode())}else dirty()});
cv.addEventListener('keyup',function(e){if(e.key==='Tab'&&!UI.kf){UI.kb=true;kfSet(firstNode())}});
cv.addEventListener('blur',function(){if(UI.kb){UI.hov=null;dirty()}});
cv.addEventListener('pointerdown',function(){UI.kb=false},true);
function kindTxt(n){return n.kind==='ch'?NI[n.parent].label+' · '+(n.num?'capítulo':'inicio'):n.kind==='idea'?'Convergencia · '+members(n.idea).length+' lecturas':n.kind==='gt'?'Game Theory · clase '+n.num:n.kind==='book'?'Libro · '+TH[n.theme].name:n.kind==='hub'?'Serie · 29 clases':TH[n.theme].name}
function showTip(n,x,y){tip.innerHTML='<b>'+esc(n.kind==='gt'||n.kind==='ch'?n.title:n.label)+'</b><span>'+esc(kindTxt(n))+(n.min&&n.kind!=='hub'?' · '+fmt(n.min):'')+'</span>';tip.hidden=false;var tw=tip.offsetWidth;tip.style.left=Math.min(W-tw-8,Math.max(8,x+14))+'px';tip.style.top=Math.max(8,y-50)+'px'}
function hideTip(){tip.hidden=true}
function openPage(n){if(n.href)location.hash='#/'+n.href}
/* v131 · vista en lista (útil en el móvil y con lector de pantalla) */
var listEl=$('.kg-list'),mainEl=$('.kg-main');
function renderList(){if(!listEl)return;loadProg();var h='';Object.keys(TH).forEach(function(t){var ns=N.filter(function(n){return (n.kind==='read'||n.kind==='book'||n.kind==='hub')&&n.theme===t}).sort(function(a,b){return a.label.localeCompare(b.label,'es')});if(!ns.length)return;
  h+='<section class="kg-lg" style="--c:'+TH[t].color+'"><h3><i></i>'+esc(TH[t].name)+' <small>'+ns.length+'</small></h3><ul>'+ns.map(function(n){var ids=ideasOf(n.id).map(function(i){return NI[i].label}),ls=linksOf(n.id),deb=ls.filter(function(e){return e.t==='choca'}).length,rd=isRead(n);
   return'<li><button type="button" data-kg="'+esc(n.id)+'" class="'+(UI.sel===n.id?'is-sel':'')+'"><b>'+(rd?'<span class="kg-lok">✓</span> ':'')+esc(n.title)+'</b><small>'+esc(n.kind==='book'?'Libro':n.kind==='hub'?'Serie · 29 clases':'Lectura')+(n.min&&n.kind!=='hub'?' · '+fmt(n.min):'')+(ls.length?' · '+ls.length+' conexiones':'')+(deb?' · '+deb+' debate'+(deb>1?'s':''):'')+'</small>'+(ids.length?'<span>Converge en: '+esc(ids.slice(0,3).join(', '))+(ids.length>3?' y '+(ids.length-3)+' más':'')+'</span>':'')+'</button></li>'}).join('')+'</ul></section>'});
 h+='<section class="kg-lg" style="--c:'+COL.idea+'"><h3><i class="lg-i"></i>Convergencias <small>'+D.ideas.length+'</small></h3><ul>'+D.ideas.slice().sort(function(a,b){return members(b).length-members(a).length}).map(function(I){var m=members(I),dn=m.filter(function(x){return isRead(NI[x])}).length;return'<li><button type="button" data-kg="idea:'+I.id+'" class="'+(UI.sel==='idea:'+I.id?'is-sel':'')+'"><b>'+(dn===m.length?'<span class="kg-lok">✓</span> ':'')+esc(I.name)+'</b><small>'+m.length+' lecturas · '+dn+' leídas</small><span>'+esc(I.q)+'</span></button></li>'}).join('')+'</ul></section>';
 listEl.innerHTML=h}
function setList(on){UI.list=on;mainEl.classList.toggle('is-list',on);listEl.hidden=!on;var b=$('[data-list]');if(b){b.setAttribute('aria-pressed',on?'true':'false');b.querySelector('span').textContent=on?'Ver como mapa':'Ver en lista'}ss('kg-list',on?'1':null);if(on)renderList();else setTimeout(function(){if(resize())draw()},30)}
var CAP={temas:'',ideas:'Los rombos son ideas a las que llegan varias lecturas. Pulsa uno para ver qué se concluye al leerlas juntas.',debates:'En rojo, las lecturas que explican lo mismo de formas incompatibles. Pulsa una línea roja para ver el debate.',lectura:'Relleno: leído. Arco: a medias. Hueco: pendiente. El círculo discontinuo es tu siguiente lectura recomendada.'};
function setCap(){if(!cap)return;var t=CAP[UI.lens]||'';cap.textContent=t;cap.hidden=!t}

/* ---------- selección y panel ---------- */
function select(id,o){o=o||{};var n=id&&NI[id];if(n&&(n.kind==='gt'||n.id===HUB))openGroup(HUB);else if(n&&n.kind==='ch')openGroup(n.parent);else if(n&&n.chap&&n.chap.length)openGroup(n.id);else closeGroup();UI.sel=id;UI.selLink=null;UI.hov=null;renderPanel();dirty();
 if(id&&o.center!==false){var s=Object.keys(neighbors(id));focusOn(UI.open===id?[id].concat(N.filter(function(g){return sat(g)&&par(g)===id}).map(function(g){return g.id})):n&&n.kind==='ch'?[n.parent].concat(N.filter(function(g){return g.kind==='ch'&&g.parent===n.parent}).map(function(g){return g.id})):s.length>16?[id]:s)}
 if(id&&mobile()){mini.hidden=false;renderMini()}else mini.hidden=true}
function selectLink(i,o){o=o||{};var l0=D.links[i];if(NI[l0.a].kind==='gt'||NI[l0.b].kind==='gt')openGroup(HUB);else closeGroup();UI.sel=null;UI.hov=null;UI.selLink=i;renderPanel();var l=D.links[i];if(o.center!==false)focusOn([l.a,l.b]);dirty();if(mobile()){mini.hidden=false;renderMini()}}
function mobile(){return W<760||window.innerWidth<860}
function ranges(a){a=a.slice().sort(function(x,y){return x-y});var o=[],s=a[0],p=a[0];for(var i=1;i<=a.length;i++){if(a[i]===p+1){p=a[i];continue}o.push(s===p?''+s:p===s+1?s+', '+p:s+'–'+p);s=p=a[i]}return o.join(', ')}
function chips(ms){var gt=ms.filter(function(m){return NI[m]&&NI[m].kind==='gt'}),rest=ms.filter(function(m){return NI[m]&&NI[m].kind!=='gt'});var h=rest.map(chip).join('');
 if(gt.length){var rd=gt.filter(function(m){return isRead(NI[m])}).length;h+='<button type="button" class="kg-chip kg-chip--gt" data-kg="'+(gt.length===1?gt[0]:HUB)+'" style="--c:'+TH[NI[HUB].theme].color+'">Game Theory · '+(gt.length===1?'clase ':'clases ')+ranges(gt.map(function(m){return NI[m].num}))+(rd?' <small>'+rd+'/'+gt.length+' ✓</small>':'')+'</button>'}return h}
function chip(id){var n=NI[id];if(!n)return'';var p=prog(n),rd=p>=95;return'<button type="button" class="kg-chip'+(rd?' is-read':'')+'" data-kg="'+esc(id)+'" style="--c:'+(n.kind==='idea'?COL.idea:TH[n.theme].color)+'" title="'+esc(stTxt(p))+'">'+(rd?'✓ ':'')+esc(n.kind==='gt'?'#'+n.num+' '+n.short:n.label)+(!rd&&p>0?' <small>'+p+' %</small>':'')+'</button>'}
var TYPE={choca:['Choca','Explican lo mismo de forma incompatible'],aplica:['Aplica','Una pone a prueba las herramientas de la otra'],complementa:['Complementa','Una completa lo que a la otra le falta']};
function linksOf(id){return(ADJ[id]||[]).filter(function(e){return e.kind==='link'})}
function ideasOf(id){return(ADJ[id]||[]).filter(function(e){return e.kind==='mem'}).map(function(e){return other(e,id)})}
function connRows(id){var ls=linksOf(id);if(!ls.length)return'';var out='';['choca','aplica','complementa'].forEach(function(t){var g=ls.filter(function(e){return e.t===t});if(!g.length)return;
 out+='<div class="kg-cgroup kg-t-'+t+'"><h4><i></i>'+TYPE[t][0]+'<small>'+TYPE[t][1]+'</small></h4>'+g.map(function(e){var o=NI[other(e,id)];var L=D.links[e.i];var cp=L?pageProg('conexion-'+L.a+'-'+L.b):0;return'<button type="button" class="kg-conn" data-kg="'+esc(o.id)+'"><b>'+esc(o.kind==='gt'?'Game Theory #'+o.num+': '+o.short:o.title)+'</b>'+stB(prog(o))+'<span>'+esc(e.why)+'</span></button>'+(L?'<a class="kg-cx" href="#/conexion-'+esc(L.a)+'-'+esc(L.b)+'">'+(cp>=95?'Releer la conclusión':cp>0?'Seguir la conclusión ('+cp+' %)':'Leer la conclusión')+' →</a>':'')}).join('')+'</div>'});
 return'<section class="kg-ps"><h3>Conexiones</h3>'+out+'</section>'}
function head(kick,c,title,sub){return'<button type="button" class="kg-pback" data-kg="">← Vista general</button><p class="kg-kick" style="--c:'+c+'">'+kick+'</p><h2>'+esc(title)+'</h2>'+(sub?'<p class="kg-sub">'+sub+'</p>':'')}
function renderPanel(){loadProg();var h='';
 if(UI.selLink!=null){var l=D.links[UI.selLink],a=NI[l.a],b=NI[l.b];
  var LT={choca:['Debate para pensar',COL.choca],aplica:['Una aplica a la otra',COL.aplica],complementa:['Se complementan',COL.comp]}[l.t];var cp=pageProg('conexion-'+l.a+'-'+l.b),pa=prog(a),pb=prog(b);h=head('<i></i>'+LT[0],LT[1],(a.kind==='gt'?'Clase '+a.num:a.label)+' ⟷ '+(b.kind==='gt'?'Clase '+b.num:b.label),null)+'<div class="kg-meta"><span class="'+(cp>=95?'is-read':'')+'">Conclusión: '+stTxt(cp)+'</span><span>'+((pa>=95)+(pb>=95))+' de 2 lecturas leídas</span></div><p class="kg-why">'+esc(l.why)+'</p><div class="kg-acts"><a class="kg-btn" href="#/conexion-'+esc(l.a)+'-'+esc(l.b)+'">'+(cp>=95?'Releer la conclusión':cp>0?'Seguir leyendo la conclusión':'Leer la conclusión')+' →</a></div>'+(pa<95||pb<95?'<p class="kg-hint">La conclusión se entiende mejor si antes lees '+(pa<95&&pb<95?'las dos lecturas':'«'+esc((pa<95?a:b).label)+'»')+'.</p>':'')+'<div class="kg-two">'+[a,b].map(function(n){return'<button type="button" class="kg-card" data-kg="'+esc(n.id)+'" style="--c:'+TH[n.theme].color+'"><small>'+esc(TH[n.theme].name)+'</small><b>'+esc(n.title)+'</b>'+stB(prog(n))+(n.sum?'<span>'+esc(n.sum)+'</span>':'')+'</button>'}).join('')+'</div><p class="kg-hint">'+(l.t==='choca'?'Lee las dos y decide cuál de las explicaciones encaja mejor con los datos. Las verificaciones de cada artículo te ayudarán.':l.t==='aplica'?'Lee primero la que da la herramienta y después la que la aplica: verás la idea funcionando en un caso real.':'Cada una cubre lo que a la otra le falta: juntas dan una imagen más completa que por separado.')+'</p>'}
 else if(!UI.sel)h=homePanel();
 else{var n=NI[UI.sel];if(!n){UI.sel=null;h=homePanel()}
  else if(n.kind==='idea'){var I=n.idea,ms=members(I),done=ms.filter(function(m){return isRead(NI[m])}).length,first=I.order.filter(function(m){return NI[m]&&!isRead(NI[m])})[0];
   var vp=pageProg('convergencia-'+I.id);h=head('<i></i>Convergencia · '+ms.length+' lecturas',COL.idea,I.name,esc(I.q))+'<div class="kg-meta"><span>'+done+' de '+ms.length+' lecturas leídas</span><span class="'+(vp>=95?'is-read':'')+'">Conclusión: '+stTxt(vp)+'</span></div>'
    +(done===ms.length?'<section class="kg-ps kg-box kg-donebox"><h3>✓ Convergencia completada <small>+60 XP</small></h3><p>Has leído las '+ms.length+' lecturas. La conclusión de abajo ya es tuya para discutirla: ¿estás de acuerdo con ella?</p></section>':'')
    +'<section class="kg-ps"><h3>Dónde convergen <small>'+done+' de '+ms.length+' leídas</small></h3><div class="kg-chips">'+chips(ms)+'</div></section>'
    +'<section class="kg-ps kg-box kg-juntos"><h3>Lo que se concluye al leerlas juntas</h3><p>'+esc(I.juntos)+'</p></section>'
    +'<section class="kg-ps kg-box kg-choque"><h3><i></i>Dónde chocan</h3><p>'+esc(I.choque)+'</p></section>'
    +'<section class="kg-ps kg-box kg-preg"><h3>Para pensar</h3><p>'+esc(I.pregunta)+'</p></section>'
    +'<div class="kg-acts"><a class="kg-btn" href="#/convergencia-'+esc(I.id)+'">'+(vp>=95?'Releer la conclusión':vp>0?'Seguir leyendo la conclusión':'Leer la conclusión')+' →</a></div>'+'<section class="kg-ps"><h3>Orden de lectura sugerido</h3><ol class="kg-order">'+I.order.filter(function(m){return NI[m]}).map(function(m){var o=NI[m];var op=prog(o);return'<li class="'+(op>=95?'is-read':'')+'"><a href="#/'+esc(o.href)+'">'+esc(o.kind==='gt'?'Game Theory #'+o.num+': '+o.short:o.title)+'</a><span>'+(op>=95?'✓':op>0?op+' %':'')+(o.min?' · '+fmt(o.min):'')+'</span></li>'}).join('')+'</ol>'
    +(first?'<a class="kg-btn" href="#/'+esc(NI[first].href)+'">Empezar por «'+esc(NI[first].kind==='gt'?'Clase '+NI[first].num:NI[first].label)+'» →</a>':'<p class="kg-done">✓ Has leído todo el recorrido.</p>')+'</section>'}
  else if(n.kind==='ch'){var bk=NI[n.parent],c=TH[n.theme].color,p=prog(n),sib=N.filter(function(x){return x.kind==='ch'&&x.parent===n.parent}).sort(function(a,b){return a.num-b.num}),pv=sib[n.num-1],nx=sib[n.num+1];
   h=head('<i></i>'+esc(bk.label)+' · '+(n.num?'capítulo '+n.label:'inicio'),c,n.title,null)
    +'<div class="kg-meta">'+(n.min?'<span>◷ '+fmt(n.min)+'</span>':'')+'<span class="'+(p>=95?'is-read':'')+'">'+(p>=95?'✓ Leído':p>0?p+' % leído':'Sin leer')+'</span></div>'
    +'<div class="kg-acts"><a class="kg-btn" href="#/'+esc(n.href)+'">'+(p>=95?'Releer':p>0?'Seguir leyendo':'Leer')+' →</a><button type="button" class="kg-btn kg-btn--ghost" data-kg="'+esc(bk.id)+'">Ver el libro</button></div>'
    +'<div class="kg-gtnav">'+(pv?'<button type="button" data-kg="'+pv.id+'">← '+esc(pv.label)+'</button>':'<span></span>')+(nx?'<button type="button" data-kg="'+nx.id+'">'+esc(nx.label)+' →</button>':'')+'</div>'
    +'<p class="kg-hint">Las conexiones y convergencias del libro están en su ficha: «Ver el libro».</p>'}
  else{var c=TH[n.theme].color,p=prog(n),kind=n.kind==='gt'?'Game Theory · clase '+n.num:n.kind==='book'?'Libro · '+TH[n.theme].name:n.kind==='hub'?'Serie · '+TH[n.theme].name:TH[n.theme].name;
   var ttl=n.kind==='gt'?n.short:n.title,ideas=ideasOf(n.id);
   h=head('<i></i>'+esc(kind),c,ttl,n.sum?esc(n.sum):null)
    +'<div class="kg-meta">'+(n.min?'<span>◷ '+fmt(n.min)+'</span>':'')+'<span class="'+(p>=95?'is-read':'')+'">'+(p>=95?'✓ Leído':p>0?p+' % leído':'Sin leer')+'</span>'+(n.parts?'<span>'+n.parts.length+' '+(n.kind==='hub'?'clases':'partes')+'</span>':'')+'</div>'
    +'<div class="kg-acts"><a class="kg-btn" href="#/'+esc(n.href)+'">'+(n.kind==='hub'?'Abrir la serie':n.kind==='book'?'Abrir el libro':p>=95?'Releer':p>0?'Seguir leyendo':'Leer')+' →</a>'+(n.tin?'<button type="button" class="kg-btn kg-btn--ghost" data-tin="'+esc(n.tin)+'">Ver en Tinterra</button>':'')+'</div>'
    +(n.kind==='gt'?'<div class="kg-gtnav">'+(NI[n.prev]?'<button type="button" data-kg="'+n.prev+'">← Clase '+(n.num-1)+'</button>':'<span></span>')+(NI[n.next]?'<button type="button" data-kg="'+n.next+'">Clase '+(n.num+1)+' →</button>':'')+'</div>':'')
    +(ideas.length?'<section class="kg-ps"><h3>Ideas en las que participa</h3><div class="kg-chips">'+chips(ideas)+'</div></section>':'')
    +connRows(n.id)
    +(n.chap&&n.chap.length?'<section class="kg-ps"><h3>Capítulos <small>'+n.chap.filter(function(c){return pageProg(c.id)>=95}).length+' de '+n.chap.length+' leídos</small></h3><div class="kg-gtgrid kg-chgrid" style="--c:'+c+'">'+n.chap.map(function(x){var q=pageProg(x.id);return'<button type="button" class="'+(q>=95?'is-read':q>0?'is-mid':'')+'" data-kg="ch:'+esc(x.id)+'" title="'+esc(x.t+' · '+stTxt(q))+'"'+(q>0&&q<95?' style="--p:'+q+'%"':'')+'>'+esc(x.s)+'</button>'}).join('')+'</div></section>':'')
    +(n.kind==='hub'?'<section class="kg-ps"><h3>Las 29 clases</h3><div class="kg-gtgrid">'+N.filter(function(x){return x.kind==='gt'}).sort(function(a,b){return a.num-b.num}).map(function(x){return'<button type="button" class="'+(isRead(x)?'is-read':'')+'" data-kg="'+x.id+'" title="'+esc(x.short)+'">'+x.num+'</button>'}).join('')+'</div></section>':'')}}
 panel.innerHTML=h;panel.scrollTop=0;var cl=$('.kg-clear');if(cl)cl.hidden=!(UI.sel||UI.selLink!=null);
 var live=$('.kg-live');if(live)live.textContent=UI.sel&&NI[UI.sel]?(NI[UI.sel].title||NI[UI.sel].label)+' seleccionado':''}
function convDone(){return D.ideas.filter(function(I){var m=members(I);return m.length&&m.every(function(x){return isRead(NI[x])})}).length}
var CONV_SENT={};function checkConv(){loadProg();D.ideas.forEach(function(I){var m=members(I),dn=m.filter(function(x){return isRead(NI[x])}).length,full=m.length&&dn===m.length;
 var card=document.getElementById('kg-i-'+I.id);if(card){card.classList.toggle('is-done',full);var c=card.querySelector('.kg-ccount');if(c)c.textContent=full?'✓ Completada · '+m.length+' lecturas':(dn?dn+' de '+m.length+' leídas':m.length+' lecturas')}
 if(full&&!CONV_SENT[I.id]){CONV_SENT[I.id]=1;try{window.dispatchEvent(new CustomEvent('ca-xp',{detail:{type:'conv',key:I.id,name:I.name}}))}catch(e){}}})}
var convT=0;function convSoon(){clearTimeout(convT);convT=setTimeout(checkConv,400)}
var REC=null;
function recommend(){loadProg();var best=null,bs=-1;N.forEach(function(n){if(n.kind==='idea'||n.kind==='gt'||n.kind==='ch'||n.kind==='hub'||isRead(n))return;
 var s=0,why=[];(ADJ[n.id]||[]).forEach(function(e){var o=NI[other(e,n.id)];if(o.kind==='idea'){var r=o.idea.members.filter(function(m){return NI[m]&&isRead(NI[m])}).length;if(r){s+=r*.6}}else if(isRead(o)){s+=2;why.push(o)}});
 s+=D.start.indexOf(n.id)>-1?.5+(D.start.length-D.start.indexOf(n.id))*.05:0;if(s>bs){bs=s;best={id:n.id,why:why}}});REC=best;return best}
function homePanel(){var rec=recommend(),reads=N.filter(function(n){return n.kind!=='idea'&&n.kind!=='hub'&&n.kind!=='ch'&&isRead(n)}).length,tot=N.filter(function(n){return n.kind!=='idea'&&n.kind!=='hub'&&n.kind!=='ch'}).length;
 var ideas=D.ideas.slice().sort(function(a,b){return members(b).length-members(a).length});
 var deb=D.links.map(function(l,i){return[l,i]}).filter(function(x){return x[0].t==='choca'});
 var nl=N.filter(function(n){return n.kind==='read'||n.kind==='book'||n.kind==='hub'}).length;
 return'<p class="kg-kick" style="--c:var(--ed-accent)"><i></i>Cómo leer el mapa</p><h2>Las ideas, por sus conexiones</h2>'
 +'<p class="kg-sub">Cada punto es una lectura y cada rombo dorado, una idea a la que llegan varias. Pasa por encima para ver con qué se conecta; púlsalo para leer qué se concluye.</p>'
 +'<ul class="kg-legend"><li><i class="lg-c"></i>Lectura</li><li><i class="lg-b"></i>Libro o serie</li><li><i class="lg-i"></i>Convergencia</li><li><i class="lg-l lg-choca"></i>Debate</li></ul>'
 +'<p class="kg-count">'+nl+' lecturas · 29 clases · '+D.ideas.length+' convergencias · '+deb.length+' debates</p>'
 +'<section class="kg-ps kg-you"><h3>Tu lectura <small>'+reads+' de '+tot+'</small></h3><div class="kg-bar"><i style="width:'+Math.round(100*reads/Math.max(1,tot))+'%"></i></div>'+(convDone()?'<p class="kg-convn">✓ '+convDone()+' de '+D.ideas.length+' convergencias completadas</p>':'')
 +(rec?'<button type="button" class="kg-rec" data-kg="'+esc(rec.id)+'"><small>'+(rec.why.length?'Siguiente lectura recomendada':'Para empezar')+'</small><b>'+esc(NI[rec.id].title)+'</b><span>'+(rec.why.length?'Conecta con '+rec.why.slice(0,2).map(function(o){return'«'+esc(o.label)+'»'}).join(' y ')+', que ya has leído.':'Corta y conectada con varios temas.')+'</span></button>':'<p class="kg-done">✓ Has leído todo el cuaderno.</p>')+'</section>'
 +'<section class="kg-ps"><h3>Grandes convergencias</h3>'+ideas.slice(0,5).map(function(I){return'<button type="button" class="kg-row" data-kg="idea:'+I.id+'"><i class="lg-i"></i><b>'+esc(I.name)+'</b><em>'+members(I).length+'</em></button>'}).join('')+'<a class="kg-more" href="#kg-conv">Ver las '+D.ideas.length+' con sus conclusiones ↓</a></section>'
 +'<section class="kg-ps"><h3>Debates</h3>'+deb.slice(0,4).map(function(x){var a=NI[x[0].a],b=NI[x[0].b];return'<button type="button" class="kg-row kg-row--deb" data-link="'+x[1]+'"><i class="lg-l lg-choca"></i><b>'+esc(a.kind==='gt'?'Clase '+a.num:a.label)+' ⟷ '+esc(b.kind==='gt'?'Clase '+b.num:b.label)+'</b></button>'}).join('')+'<a class="kg-more" href="#kg-deb">Ver los '+deb.length+' debates ↓</a></section>'+'<p class="kg-bk"><button type="button" class="kg-more kg-bkbtn" data-ca-backup>⤓ Copia de tu progreso</button></p>'}
function renderMini(){var t='',sub='',href='';if(UI.selLink!=null){var l=D.links[UI.selLink];t=NI[l.a].label+' ⟷ '+NI[l.b].label;sub={choca:'Debate',aplica:'Una aplica a la otra',complementa:'Se complementan'}[l.t]||'Conexión';href='conexion-'+l.a+'-'+l.b}else if(UI.sel&&NI[UI.sel]){var n=NI[UI.sel];t=n.kind==='gt'?'#'+n.num+' '+n.short:n.kind==='ch'?n.title:n.label;sub=n.kind==='idea'?'Convergencia · '+n.idea.members.length+' lecturas':TH[n.theme].name;href=n.href;if(n.kind==='idea')href='convergencia-'+n.idea.id}
 mini.innerHTML='<div><small>'+esc(sub)+'</small><b>'+esc(t)+'</b></div>'+(href?'<a href="#/'+esc(href)+'">Leer</a>':'')+'<button type="button" class="kg-mini-more">Detalles ↓</button><button type="button" class="kg-mini-x" aria-label="Cerrar">×</button>'}
mini.addEventListener('click',function(e){if(e.target.closest('.kg-mini-more')){panel.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}if(e.target.closest('.kg-mini-x')){mini.hidden=true;select(null)}});
root.addEventListener('click',function(e){var b=e.target.closest('[data-kg],[data-link],[data-tin],[data-lens],[data-theme],[data-zoom],[data-view],[data-gt],[data-clear],[data-list]');if(!b||!root.contains(b))return;
 if(b.hasAttribute('data-gt')){if(UI.open===HUB){if(UI.sel&&(UI.sel===HUB||NI[UI.sel].kind==='gt'))UI.sel=null;closeGroup(true);renderPanel();fit(true)}else{openGroup(HUB);UI.pin=true;focusOn([HUB].concat(N.filter(function(g){return g.kind==='gt'}).map(function(g){return g.id})))}dirty();return}
 if(b.hasAttribute('data-view')){setView(b.getAttribute('data-view'),true);return}
 if(b.hasAttribute('data-tin')){ss('km-focus',b.getAttribute('data-tin'));setView('tinterra',true);return}
 if(b.hasAttribute('data-link')){selectLink(+b.getAttribute('data-link'));if(b.closest('.kg-below')||mobile())stage.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});return}
 if(b.hasAttribute('data-clear')){select(null);return}
 if(b.hasAttribute('data-list')){setList(!UI.list);return}
 if(b.hasAttribute('data-lens')){if(UI.sel||UI.selLink!=null)select(null);UI.lens=b.getAttribute('data-lens');root.querySelectorAll('[data-lens]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});if(UI.lens==='lectura'){recommend()}setCap();dirty();return}
 if(b.hasAttribute('data-theme')){if(UI.sel||UI.selLink!=null)select(null);var t=b.getAttribute('data-theme')||null;UI.theme=UI.theme===t?null:t;root.querySelectorAll('[data-theme]').forEach(function(x){x.setAttribute('aria-pressed',(x.getAttribute('data-theme')||null)===UI.theme?'true':'false')});
  if(UI.theme){focusOn(N.filter(function(n){return vis(n)&&n.kind!=='idea'&&n.theme===UI.theme}).map(function(n){return n.id}))}else fit(true);dirty();return}
 if(b.hasAttribute('data-zoom')){var z=b.getAttribute('data-zoom');if(z==='fit'){UI.moved=0;fit(true)}else{var f=z==='in'?1.4:1/1.4,k=Math.max(.35,Math.min(4,cam.k*f));go({k:k,x:W/2-(W/2-cam.x)/cam.k*k,y:H/2-(H/2-cam.y)/cam.k*k},true)}return}
 var id=b.getAttribute('data-kg'),inPanel=!!b.closest('.kg-panel');select(id||null);if(id&&b.closest('.kg-below'))stage.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});else if((inPanel||b.closest('.kg-list'))&&mobile())panel.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});if(UI.list)renderList()});

/* ---------- búsqueda ---------- */
var SIDX=N.map(function(n){return{n:n,s:norm((n.kind==='gt'?'clase '+n.num+' game theory ':n.kind==='ch'?'capitulo '+NI[n.parent].label+' ':'')+(n.title||'')+' '+(n.label||'')+' '+(n.kind==='idea'?n.idea.q+' '+n.idea.juntos:n.sum||''))}});
sbox.addEventListener('input',function(){var q=norm(sbox.value.trim());if(!q){sres.hidden=true;return}var hits=SIDX.filter(function(x){return x.s.indexOf(q)>-1}).slice(0,8);
 sres.innerHTML=hits.length?hits.map(function(x,i){var n=x.n;return'<li><button type="button" data-kg="'+esc(n.id)+'"'+(i===0?' class="is-first"':'')+'><b>'+esc(n.kind==='gt'?'#'+n.num+' '+n.short:n.title||n.label)+'</b><small>'+esc(n.kind==='idea'?'Convergencia':n.kind==='gt'?'Game Theory':n.kind==='ch'?NI[n.parent].label+' · capítulo':TH[n.theme].name)+'</small></button></li>'}).join(''):'<li class="kg-nores">Nada con «'+esc(sbox.value)+'»</li>';sres.hidden=false});
sbox.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=sres.querySelector('button');if(f){f.click();sres.hidden=true;sbox.blur()}}if(e.key==='Escape'){sbox.value='';sres.hidden=true}});
sres.addEventListener('click',function(){sres.hidden=true;sbox.value=''});
document.addEventListener('click',function(e){if(!e.target.closest('.kg-search'))sres.hidden=true});
document.addEventListener('keydown',function(e){if(window.__kgv!=='graph'||sec.hidden)return;if(e.key==='/'&&document.activeElement!==sbox&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();sbox.focus()}if(e.key==='Escape'&&document.activeElement!==sbox&&(UI.sel||UI.selLink!=null)){select(null)}});

/* ---------- vistas: mapa de ideas / Tinterra ---------- */
function setView(v,user){v=v==='tinterra'?'tinterra':'graph';window.__kgv=v;sec.classList.toggle('kg-tin',v==='tinterra');sec.classList.toggle('kg-graph',v==='graph');ss('kg-view',v);
 document.querySelectorAll('[data-view]').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-view')===v?'true':'false')});
 if(v==='tinterra'){hideTip();if(user)window.scrollTo({top:0,left:0,behavior:'instant'});window.dispatchEvent(new CustomEvent('kg:tinterra'));setTimeout(function(){window.dispatchEvent(new Event('resize'))},80)}
 else{document.documentElement.classList.remove('km-hdr','km-xl');window.dispatchEvent(new Event('resize'));setTimeout(function(){if(resize())draw()},30);if(user)window.scrollTo({top:0,left:0,behavior:'instant'})}}
window.addEventListener('kg:graph',function(){setView('graph',true)});
document.addEventListener('click',function(e){var ki=e.target.closest&&e.target.closest('[data-kgidea]');if(ki){ss('kg-view','graph');ss('kg-idea',ki.getAttribute('data-kgidea'))}var kv=e.target.closest&&e.target.closest('[data-kgview]');if(kv){var v=kv.getAttribute('data-kgview');ss('kg-view',v);if(/^#\/mapa-conocimiento/.test(location.hash)){e.preventDefault();setView(v,true)}}});
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.km-back-graph')){e.preventDefault();setView('graph',true)}});
function arrive(){if(!/^#\/mapa-conocimiento/.test(location.hash))return;var kl=ss('kg-link');if(kl!=null&&D.links[+kl]){ss('kg-link',null);ss('kg-view','graph');setView('graph');setTimeout(function(){resize();selectLink(+kl)},80);return}var r=ss('km-route'),f=ss('km-focus'),z=ss('km-zone');var ki=ss('kg-idea');if(ki){ss('kg-idea',null);if(NI['idea:'+ki])f='idea:'+ki}
 if(r){setView('tinterra');return}
 if(f||z){ss('km-focus',null);ss('km-zone',null);setView('graph');setTimeout(function(){resize();if(f&&NI[f])select(f);else if(f){var m=N.filter(function(n){return n.href===f})[0];if(m)select(m.id)}
  if(z){var t=TH[z]?z:Object.keys(TH).filter(function(k){return norm(TH[k].name)===norm(z)})[0];if(t){var b=root.querySelector('[data-theme="'+t+'"]');if(b)b.click()}}},60);return}
 setView(ss('kg-view')==='tinterra'?'tinterra':'graph');setTimeout(function(){if(window.__kgv==='graph'){resize();renderPanel();draw()}},40)}
addEventListener('hashchange',arrive);
var ro=window.ResizeObserver?new ResizeObserver(function(){if(window.__kgv==='graph'&&resize())draw()}):null;if(ro)ro.observe(stage);else addEventListener('resize',function(){if(resize())draw()});
window.addEventListener('storage',function(){renderPanel();dirty();convSoon()});window.addEventListener('ca-xp',function(e){if(e.detail&&e.detail.type==='conv')return;setTimeout(function(){renderPanel();dirty()},80);convSoon()});setTimeout(checkConv,1500);
renderPanel();setCap();syncGtBtn();if(ss('kg-list')==='1')setList(true);arrive();if(!/^#\/mapa-conocimiento/.test(location.hash)){window.__kgv=ss('kg-view')==='tinterra'?'tinterra':'graph';sec.classList.add(window.__kgv==='tinterra'?'kg-tin':'kg-graph')}
window.kgMap={select:select,selectLink:selectLink,view:setView,state:function(){return{sel:UI.sel,lens:UI.lens,theme:UI.theme,cam:cam,view:window.__kgv,gt:UI.open===HUB,open:UI.open}},nodes:function(){return N}};
}();
