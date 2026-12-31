
/* v35 · Negociación: saltos internos, diagnóstico, simulador y práctica */
(function(){
 "use strict";
 var D={"q": {"q1": {"t": "¿Se está negociando <strong>solo con posiciones</strong>: sabes qué pide la otra parte, pero no por qué lo pide?", "s": "Solo posiciones", "y": "r:f1", "n": "q2"}, "q2": {"t": "¿Hay algo <strong>divisible que repartir</strong> (dinero, tiempo, un bien) y cada parte teme salir perdiendo?", "s": "Reparto difícil", "y": "r:f2", "n": "q3"}, "q3": {"t": "¿Todo gira alrededor de <strong>una sola variable</strong>, casi siempre el precio?", "s": "Una sola variable", "y": "q3b", "n": "q4"}, "q3b": {"t": "¿Ya habéis puesto sobre la mesa <strong>otras variables</strong> (plazo, entrega, garantía, volumen, servicios) y probado a intercambiarlas?", "s": "Otras variables probadas", "y": "q4", "n": "r:f3"}, "q4": {"t": "¿Estás a punto de <strong>ceder, aceptar o contar algo</strong> sin tener claro tu límite, tu alternativa o qué recibes a cambio?", "s": "Riesgo de ceder o contar de más", "y": "r:f4", "n": "q5"}, "q5": {"t": "¿Aun así el acuerdo no sale: <strong>hay un solo número en juego</strong> y lo que gana una parte lo pierde la otra?", "s": "Un número, suma cero", "y": "r:zero", "n": "r:none"}}, "fams": {"f1": {"n": "¿Qué quiere de verdad?", "h": "Entender lo que hay detrás", "m": [{"id": "posicion", "n": "Posición e interés", "c": "pide ≠ necesita"}, {"id": "preguntas", "n": "Preguntas abiertas", "c": "pregunta antes de proponer"}]}, "f2": {"n": "¿Cómo lo repartimos?", "h": "Repartir sin envidia", "m": [{"id": "cortaelige", "n": "Uno parte, el otro elige", "c": "quien corta no sabe qué elegirá el otro"}, {"id": "puntomedio", "n": "Punto medio", "c": "cada uno marca, se corta en medio"}, {"id": "valoraciones", "n": "Valoraciones", "c": "cada uno puntúa los trozos"}, {"id": "desigual", "n": "Reparto desigual y justo", "c": "un 80/20 puede ser justo"}]}, "f3": {"n": "¿Qué más cabe en la mesa?", "h": "Ampliar el pastel", "m": [{"id": "dimension", "n": "Añadir una dimensión", "c": "más variables, más acuerdos"}, {"id": "intercambio", "n": "Intercambiar lo que se valora distinto", "c": "cedo en lo que menos me importa"}, {"id": "base", "n": "Cambiar la base del acuerdo", "c": "de la cifra a lo que se mide"}]}, "f4": {"n": "¿Qué debo cuidar?", "h": "Proteger tu posición", "m": [{"id": "limite", "n": "Tu límite y tu alternativa", "c": "sabe cuándo irte"}, {"id": "informacion", "n": "Qué información revelar", "c": "explica intereses, guarda límites"}, {"id": "regalar", "n": "No regalar dimensiones", "c": "cada cesión tiene su precio"}]}}, "z": ["cortaelige", "puntomedio", "limite"]};
 var NAMES={},CUES={};Object.keys(D.fams).forEach(function(k){D.fams[k].m.forEach(function(x){NAMES[x.id]=x.n;CUES[x.id]=x.c})});
 var RM=matchMedia("(prefers-reduced-motion: reduce)");
 function go(id){var t=document.getElementById(id);if(!t)return;t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});
  if(t.classList.contains("nx-card")){t.classList.remove("nx-flash");void t.offsetWidth;t.classList.add("nx-flash");setTimeout(function(){t.classList.remove("nx-flash")},1900)}
  if(!t.hasAttribute("tabindex"))t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}
 var ORDER=["q1","q2","q3","q4","q5"];
 function stepNo(s){return s==="q3b"?3:ORDER.indexOf(s)+1}
 function chip(x){return '<li><a class="nx-chip" href="#nx-'+x.id+'" data-nx-go="nx-'+x.id+'"><b>'+x.n+'</b><small>'+x.c+'</small></a></li>'}
 function render(box){
  var st=box.dataset.step,path=box.dataset.path?box.dataset.path.split(","):[],h="",done=st.indexOf("r:")===0;
  var trail=path.length?'<ol class="nx-det-trail" aria-label="Tus respuestas">'+path.map(function(p){var a=p.split(":");return '<li>'+D.q[a[0]].s+': '+(a[1]==="y"?"sí":"no")+'</li>'}).join("")+'</ol>':"";
  var n=done?5:stepNo(st);
  box.querySelector(".nx-det-prog").innerHTML=ORDER.map(function(_,i){return '<li'+(i<n?' class="on"':'')+'></li>'}).join("");
  var back=path.length?'<button type="button" class="nx-ghost" data-nx-back>← Atrás</button>':'';
  if(done){
   var k=st.slice(2);
   if(k==="none")h=trail+'<div class="nx-det-res"><h5>No se ve un bloqueo claro</h5><p>Parece que la negociación avanza. Antes de cerrar, comprueba la otra mitad: que el acuerdo cubre de verdad los intereses de las dos partes y que supera tu alternativa.</p></div>';
   else if(k==="zero")h=trail+'<div class="nx-det-res nx-f5"><h5>Parece un juego de suma cero</h5><p>Con un solo número en juego y prioridades opuestas no hay pastel que ampliar. Queda repartir con criterios claros y conocer tu alternativa. <a href="#nx-critica" data-nx-go="nx-critica">Ver la lectura crítica →</a></p><ul>'+D.z.map(function(id){return chip({id:id,n:NAMES[id],c:CUES[id]})}).join("")+'</ul></div>';
   else{var f=D.fams[k];h=trail+'<div class="nx-det-res nx-'+k+'"><h5>'+f.n+' · '+f.h+'</h5><p>Prueba con estas herramientas; la pista de cada una te ayuda a elegir. Toca una para abrir su ficha.</p><ul>'+f.m.map(chip).join("")+'</ul></div>'}
   h+='<div class="nx-det-btns"><button type="button" data-nx-restart>Analizar otra negociación</button>'+back+'</div>';
  }else{
   h=trail+'<p class="nx-det-n">Pregunta '+stepNo(st)+(st==="q3b"?" · continuación":"")+'</p><p class="nx-det-qt">'+D.q[st].t+'</p><div class="nx-det-btns"><button type="button" data-nx-ans="y">Sí</button><button type="button" data-nx-ans="n">No</button>'+back+'</div>';
  }
  box.querySelector(".nx-det-body").innerHTML=h;
  var b=box.querySelector(".nx-det-body button");b&&b.focus({preventScroll:true});
 }
 function score(qz){var all=qz.querySelectorAll(".nx-q").length,ok=qz.querySelectorAll(".nx-q.is-right").length,done=qz.querySelectorAll(".nx-q.is-done").length;
  var s=qz.querySelector("[data-nx-score]");if(s)s.textContent="Llevas "+ok+" de "+all+(done===all?(ok===all?". ¡Perfecto! Sabes qué jugada toca.":ok>=all*0.6?". Muy bien; repasa las fichas de las que fallaste.":". Repasa el mapa y vuelve a intentarlo."):".")}
 /* Simulador: dos personas, dos partes (bizcocho y cobertura), 100 puntos cada una */
 function bar(l,v){return '<div class="nx-bar-row"><span class="nx-bar-l">'+l+'</span><div class="nx-bar"><span style="width:'+v+'%"></span></div><b class="nx-bar-v">'+v+'</b></div>'}
 function row(t,v1,v2,note){return '<div class="nx-sim-row"><h5>'+t+'</h5>'+bar("Persona 1",v1)+bar("Persona 2",v2)+(note?'<p class="nx-sim-note">'+note+'</p>':'')+'</div>'}
 function pc(x){return Math.round(x*100)+" %"}
 function sim(box){
  var a=+box.querySelector("[data-r1]").value,b=+box.querySelector("[data-r2]").value;
  box.querySelector("[data-o1]").textContent=a;box.querySelector("[data-o2]").textContent=b;
  var p1=a>=b,hi=p1?a:b,lo=p1?b:a,v,s;
  if(hi+lo>=100){var y=(hi+lo-100)/(hi+lo);v=hi*100/(hi+lo);s={bB:1-y,cB:0,bO:y,cO:1}}
  else{var x=(100-hi-lo)/(200-hi-lo);v=hi+(100-hi)*x;s={bB:1,cB:x,bO:0,cO:1-x}}
  var nB=p1?"Persona 1":"Persona 2",nO=p1?"Persona 2":"Persona 1",V=Math.round(v),gain=V-50;
  var txt=nB+": "+pc(s.bB)+" del bizcocho"+(s.cB>0.004?" y "+pc(s.cB)+" de la cobertura":"")+". "+nO+": "+(s.bO>0.004?pc(s.bO)+" del bizcocho y ":"")+pc(s.cO)+" de la cobertura.";
  var msg=a===b?'<p class="nx-sim-msg nx-sim-flat"><strong>Sin valor nuevo.</strong> Si las dos personas valoran igual cada parte, cualquier reparto reparte el mismo pastel. Aquí solo queda dividir bien.</p>':'<p class="nx-sim-msg"><strong>+'+gain+' puntos para cada persona</strong> sin quitarle nada a nadie. Las valoraciones distintas son el valor que estaba escondido.</p>';
  box.querySelector("[data-res]").innerHTML=row("Cada parte por la mitad",50,50,"Cada persona se queda con la mitad del bizcocho y la mitad de la cobertura.")+row("Cada uno con lo que más valora",V,V,txt)+msg;
 }
 document.querySelectorAll("#negociacion [data-nx-sim]").forEach(sim);
 document.addEventListener("input",function(e){var t=e.target;if(!t||!t.closest)return;var bx=t.closest("#negociacion [data-nx-sim]");if(bx)sim(bx)});
 document.addEventListener("click",function(e){
  var t=e.target;if(!t||!t.closest)return;
  var g=t.closest("#negociacion [data-nx-go]");
  if(g){e.preventDefault();e.stopPropagation();go(g.getAttribute("data-nx-go"));return}
  var box=t.closest("#negociacion [data-nx-det]");
  if(box){
   var a=t.closest("[data-nx-ans]");
   if(a){var st=box.dataset.step,ans=a.getAttribute("data-nx-ans");box.dataset.path=(box.dataset.path?box.dataset.path+",":"")+st+":"+ans;box.dataset.step=D.q[st][ans];render(box);return}
   if(t.closest("[data-nx-back]")){var p=box.dataset.path.split(",");var last=p.pop();box.dataset.path=p.join(",");box.dataset.step=last.split(":")[0];render(box);return}
   if(t.closest("[data-nx-restart]")){box.dataset.path="";box.dataset.step="q1";render(box);return}
  }
  var o=t.closest("#negociacion [data-nx-opt]");
  if(o){var q=o.closest(".nx-q");if(!q||q.classList.contains("is-done"))return;var ok=q.dataset.ok,pick=o.getAttribute("data-nx-opt"),right=pick===ok;
   q.classList.add("is-done");right&&q.classList.add("is-right");
   q.querySelectorAll("[data-nx-opt]").forEach(function(b){b.disabled=true;var id=b.getAttribute("data-nx-opt");b.classList.add(id===ok?"is-ok":id===pick?"is-bad":"is-dim")});
   var fb=q.querySelector(".nx-q-fb");fb.innerHTML='<b>'+(right?"¡Correcto!":"No exactamente: es «"+NAMES[ok]+"».")+'</b> '+fb.getAttribute("data-exp")+' <a href="#nx-'+ok+'" data-nx-go="nx-'+ok+'">Ver la ficha →</a>';fb.hidden=false;
   score(q.closest("[data-nx-quiz]"));return}
  var r=t.closest("#negociacion [data-nx-qreset]");
  if(r){var qz=r.closest("[data-nx-quiz]");qz.querySelectorAll(".nx-q").forEach(function(q){q.classList.remove("is-done","is-right");q.querySelectorAll("[data-nx-opt]").forEach(function(b){b.disabled=false;b.classList.remove("is-ok","is-bad","is-dim")});var fb=q.querySelector(".nx-q-fb");fb.hidden=true;fb.innerHTML=""});score(qz);var f=qz.querySelector("[data-nx-opt]");f&&f.focus()}
 },true);
})();
