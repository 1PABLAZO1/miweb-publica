(function(){
if(window.__lsum)return;window.__lsum=1;
var KEY='ca.lsum.v1',mem={},XP_I=10,XP_OK=25,XP_NO=5;
var SHORTOF={gt1:'gt1s',gt2:'gt2s'},ALIAS={gt1s:'gt1',gt2s:'gt2'};
var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
function load(){try{var r=localStorage.getItem(KEY);if(r){mem=JSON.parse(r)||{}}}catch(e){}return mem}
function save(o){mem=o;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function get(n){var o=load();if(!o[n])o[n]={ideas:[],ans:[],done:false};return {o:o,s:o[n]}}
function all(root,sel){return Array.prototype.slice.call(root.querySelectorAll(sel))}
function emit(type,d){try{d=d||{};d.type=type;window.dispatchEvent(new CustomEvent('ca-xp',{detail:d}))}catch(e){}}
function nrm(t){t=(t||'').toLowerCase();try{t=t.normalize('NFD').replace(/[̀-ͯ]/g,'')}catch(e){}return t.replace(/[^a-z0-9]+/g,' ').replace(/^ | $/g,'')}
function xpOf(root,s){var x=s.ideas.length*XP_I;all(root,'.lsum-qb').forEach(function(q,i){var a=s.ans[i];if(a!=null&&a>-1)x+=(a===+q.dataset.ok)?XP_OK:XP_NO});return x}
function maxXp(root){return all(root,'.lsum-card').length*XP_I+all(root,'.lsum-qb').length*XP_OK}
function steps(root){return all(root,'.lsum-card').length+all(root,'.lsum-qb').length}
function bump(root){var x=root.querySelector('.lsum-xp');if(!x)return;x.classList.add('bump');setTimeout(function(){x.classList.remove('bump')},260)}
function pop(host,txt){var p=document.createElement('span');p.className='lsum-pop';p.textContent=txt;host.appendChild(p);setTimeout(function(){if(p.parentNode)p.parentNode.removeChild(p)},950)}
function boom(root){if(reduce)return;var c=document.createElement('div');c.className='lsum-confetti';var cols=['#f6b94e','#ef7a54','#5fd0a0','#fff6ea','#ffd98e'];
for(var i=0;i<42;i++){var p=document.createElement('i');p.style.cssText='--x:'+(Math.random()*100).toFixed(1)+'%;--r:'+Math.floor(Math.random()*180)+'deg;--d:'+(1.6+Math.random()*1.3).toFixed(2)+'s;--dl:'+(Math.random()*.35).toFixed(2)+'s;--c:'+cols[i%cols.length];c.appendChild(p)}
root.appendChild(c);setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c)},3400);try{if(navigator.vibrate)navigator.vibrate([18,40,18])}catch(e){}}
function openCard(card,quiet){card.classList.add('is-open');var b=card.querySelector('.lsum-reveal');if(b)b.setAttribute('aria-expanded','true')}
function mark(q,k,quiet){var opts=all(q,'.lsum-opt'),ok=+q.dataset.ok;opts.forEach(function(o,i){o.disabled=true;if(i===ok)o.classList.add('is-ok');else if(i===k)o.classList.add('is-bad')});
var why=q.querySelector('.lsum-why');if(why){why.hidden=false;var fb=why.querySelector('.lsum-fb');if(fb){fb.className='lsum-fb '+(k===ok?'lsum-fbok':'lsum-fbno');fb.textContent=k===ok?'¡Exacto! +'+XP_OK+' XP':'Casi — +'+XP_NO+' XP por intentarlo'}}
var nx=q.nextElementSibling;if(nx&&nx.classList.contains('lsum-qb'))nx.hidden=false}
function refresh(root,fresh){var n=root.dataset.lsum,g=get(n),s=g.s,tot=steps(root),done=s.ideas.length+s.ans.filter(function(a){return a!=null&&a>-1}).length;
var bar=root.querySelector('.lsum-bar'),fill=bar&&bar.querySelector('i');if(fill)fill.style.width=Math.round(done/tot*100)+'%';if(bar)bar.setAttribute('aria-valuenow',Math.round(done/tot*100));
var bt=root.querySelector('.lsum-barn');if(bt)bt.textContent=done+' / '+tot+' pasos';var x=root.querySelector('[data-xp]');if(x)x.textContent=xpOf(root,s);
var prize=root.querySelector('.lsum-prize');var finished=done>=tot;
if(finished){var xp=xpOf(root,s),mx=maxXp(root),qs=all(root,'.lsum-qb'),right=qs.filter(function(q,i){return s.ans[i]===+q.dataset.ok}).length;
var sc=root.querySelector('[data-score]');if(sc)sc.textContent=xp+' / '+mx;var rt=root.querySelector('[data-rt]');if(rt)rt.textContent=right+' de '+qs.length+' aciertos';
var route=root.querySelector('.lsum-route-list');if(route){route.innerHTML='';var miss=qs.filter(function(q,i){return s.ans[i]!==+q.dataset.ok});var rtt=root.querySelector('.lsum-routet');
if(miss.length){if(rtt)rtt.textContent='Para afianzar lo que has fallado, empieza por aquí:';miss.forEach(function(q){var b=document.createElement('button');b.type='button';b.className='lsum-btn alt lsum-go2';b.dataset.go=q.dataset.go;b.textContent='📖 '+(q.dataset.gt||'Leer ese apartado');route.appendChild(b)})}
else if(rtt)rtt.textContent='Pleno de aciertos. Ahora sí, con esta base la lectura completa se hace mucho más rápido:';
var full=document.createElement('button');full.type='button';full.className='lsum-btn lsum-go2';full.dataset.go='toc';full.textContent='Leer '+(root.dataset.full||'el capítulo completo')+(root.dataset.rtime?' · '+root.dataset.rtime:'')+' ↓';route.appendChild(full);
if(root.dataset.next){var a=document.createElement('a');a.className='lsum-btn alt';a.href='#/'+root.dataset.next;a.textContent='Siguiente resumen → '+(root.dataset.nextT||'');route.appendChild(a)}}
if(prize){prize.classList.remove('is-locked');prize.classList.add('is-open')}
if(!s.done){s.done=true;save(g.o);if(fresh){boom(root)}emit('done',{key:n,perfect:right===qs.length})}}
else if(prize){prize.classList.add('is-locked');prize.classList.remove('is-open')}
var o=load();
all(document,'.lsum').forEach(function(r){var ds=all(r,'.lsum-dot'),c=r.querySelector('[data-coll]'),k0=r.dataset.lsum,cur=ALIAS[k0]||k0,nd=0;
ds.forEach(function(d){var k=d.dataset.c,dn=!!(o[k]&&o[k].done)||!!(SHORTOF[k]&&o[SHORTOF[k]]&&o[SHORTOF[k]].done);if(dn)nd++;d.classList.toggle('is-done',dn);d.classList.toggle('is-cur',k===cur)});
if(c)c.textContent=nd+' / '+ds.length})}
function hydrate(root){if(root.dataset.h)return;root.dataset.h='1';var s=get(root.dataset.lsum).s;all(root,'.lsum-card').forEach(function(c,i){if(s.ideas.indexOf(i)>-1)openCard(c,true)});
all(root,'.lsum-qb').forEach(function(q,i){if(s.ans[i]!=null&&s.ans[i]>-1){mark(q,s.ans[i],true)}});
var qs=all(root,'.lsum-qb');for(var i=1;i<qs.length;i++){var prev=s.ans[i-1];qs[i].hidden=!(prev!=null&&prev>-1)}
refresh(root,false)}
function scan(){var c=window.__CA&&__CA.cur(),rd=document.getElementById('fase45-reader'),rs=[];if(c)rs.push(c);if(rd&&!rd.hidden&&rd!==c)rs.push(rd);if(!rs.length)rs.push(document);rs.forEach(function(x){all(x,'.lsum:not([data-h])').forEach(hydrate)});idleScan()}
var idleOn=0;function idleScan(){if(idleOn)return;idleOn=1;var ric=window.requestIdleCallback||function(f){return setTimeout(function(){f({timeRemaining:function(){return 10}})},300)},list=null;ric(function step(dl){if(!list)list=all(document,'.lsum:not([data-h])');while(list.length&&dl.timeRemaining()>3)hydrate(list.shift());if(list.length)ric(step)},{timeout:4000})}
function findTarget(root,go){var sec=root.closest('section'),t=null,hs,i;if(!sec)return null;
if(go==='toc'){t=sec.querySelector('.lhn-toc');if(!t){hs=all(sec,'h1,h2,h3');for(i=0;i<hs.length;i++){if(root.compareDocumentPosition(hs[i])&4){t=hs[i];break}}}}
else if(go.charAt(0)==='~'){var p=nrm(go.slice(1));hs=all(sec,'h1,h2,h3,h4');for(i=0;i<hs.length;i++){if(root.contains(hs[i]))continue;if(nrm(hs[i].textContent).indexOf(p)===0){t=hs[i];break}}}
else if(/^\d+(\.\d+)?$/.test(go)){hs=all(sec,'h2,h3');for(i=0;i<hs.length;i++){var tx=(hs[i].textContent||'').trim();if(tx.indexOf(go+' ')===0||tx.indexOf(go+'.')===0&&go.indexOf('.')<0){t=hs[i];break}}}
else{try{t=sec.querySelector('#'+go)}catch(e){t=null}}
if(!t)t=sec.querySelector('h2');return t}
function scrollTo(root,go){var t=findTarget(root,go);if(!t)return;
var sy=function(){return window.pageYOffset||document.documentElement.scrollTop},want=function(){return t.getBoundingClientRect().top+sy()-96};
var dist=Math.abs(want()-sy());
if(reduce||dist<1400){window.scrollTo({top:Math.max(0,want()),behavior:reduce?'auto':'smooth'})}
else{window.scrollTo({top:Math.max(0,want()+(want()>sy()?-520:520)),behavior:'auto'});setTimeout(function(){window.scrollTo({top:Math.max(0,want()),behavior:'smooth'})},30)}
var n=0;(function fix(){setTimeout(function(){var d=t.getBoundingClientRect().top-96;if(Math.abs(d)>8&&n++<5){window.scrollTo({top:Math.max(0,sy()+d),behavior:'auto'});fix()}},n===0?750:200)})();
if(go!=='toc'){t.classList.remove('lsum-flashh');void t.offsetWidth;t.classList.add('lsum-flashh');setTimeout(function(){t.classList.remove('lsum-flashh')},2300)}}
window.__lsumFind=findTarget;
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;var root=t.closest('.lsum');if(!root)return;
var xc=t.closest('.lsum-xp');if(xc){try{if(window.caXp)window.caXp.open()}catch(x){}return}
var rv=t.closest('.lsum-reveal');if(rv){var card=rv.closest('.lsum-card'),i=all(root,'.lsum-card').indexOf(card),g=get(root.dataset.lsum);if(g.s.ideas.indexOf(i)<0){g.s.ideas.push(i);save(g.o);openCard(card);pop(card,'+'+XP_I+' XP');bump(root);try{if(navigator.vibrate)navigator.vibrate(12)}catch(x){}emit('idea',{key:root.dataset.lsum,i:i});refresh(root,true)}return}
var op=t.closest('.lsum-opt');if(op&&!op.disabled){var q=op.closest('.lsum-qb'),qi=all(root,'.lsum-qb').indexOf(q),k=all(q,'.lsum-opt').indexOf(op),g2=get(root.dataset.lsum);if(g2.s.ans[qi]==null||g2.s.ans[qi]<0){g2.s.ans[qi]=k;save(g2.o);mark(q,k);bump(root);emit('quiz',{key:root.dataset.lsum,q:qi,ok:k===+q.dataset.ok});refresh(root,true)}return}
var go=t.closest('.lsum-go,.lsum-go2,.lsum-skip');if(go){e.preventDefault();scrollTo(root,go.dataset.go||'toc');return}
var rs=t.closest('.lsum-reset');if(rs){var n=root.dataset.lsum,o=load();delete o[n];save(o);all(root,'.lsum-card').forEach(function(c){c.classList.remove('is-open');var b=c.querySelector('.lsum-reveal');if(b)b.setAttribute('aria-expanded','false')});
all(root,'.lsum-qb').forEach(function(q,i){all(q,'.lsum-opt').forEach(function(x){x.disabled=false;x.classList.remove('is-ok','is-bad')});var w=q.querySelector('.lsum-why');if(w)w.hidden=true;q.hidden=i>0});refresh(root,false)}},false);
function start(){scan();setTimeout(scan,800)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('hashchange',function(){setTimeout(scan,60)});
try{var t=null,mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(scan,150)});var m=document.getElementById('main-content');if(m)mo.observe(m,{childList:true,subtree:true})}catch(e){}
})();
