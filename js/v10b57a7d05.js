
/* v34 · Falacias: saltos internos, detector y práctica */
(function(){
 "use strict";
 var D={"q": {"q1": {"t": "¿Se juzga la idea por <strong>quién la dice</strong>, de dónde viene o cuánta gente la apoya, en lugar de por sus razones?", "s": "Juzga por la fuente", "y": "r:f1", "n": "q2"}, "q2": {"t": "¿Intenta que <strong>sientas algo</strong> (pena, miedo, culpa) o te presiona, en lugar de darte motivos para creerlo?", "s": "Apela a emociones", "y": "r:f2", "n": "q3"}, "q3": {"t": "¿Ha <strong>cambiado lo que se discute</strong>: se deforma la postura del otro, se salta a otro tema o una palabra cambia de sentido?", "s": "Cambia el debate", "y": "r:f3", "n": "q4"}, "q4": {"t": "¿La conclusión se apoya en <strong>datos, casos, causas o comparaciones</strong>?", "s": "Usa datos o causas", "y": "q4b", "n": "q5"}, "q4b": {"t": "¿Esos datos son <strong>suficientes y representativos</strong>, y se han descartado otras explicaciones?", "s": "Datos suficientes", "y": "q5", "n": "r:f4"}, "q5": {"t": "¿El planteamiento <strong>da por hecho lo que se discute</strong>: solo dos opciones, la conclusión reformulada o que la falta de pruebas ya prueba algo?", "s": "Planteamiento con trampa", "y": "r:f5", "n": "r:none"}}, "fams": {"f1": {"n": "¿Quién lo dice?", "h": "Juzgar la idea por su origen", "m": [{"id": "adhominem", "n": "Ad hominem", "c": "ataca a la persona"}, {"id": "autoridad", "n": "Apelación a la autoridad", "c": "lo dice alguien importante"}, {"id": "multitud", "n": "Apelación a la multitud", "c": "lo hace mucha gente"}, {"id": "tradicion", "n": "Apelación a la tradición", "c": "siempre se ha hecho así"}, {"id": "naturaleza", "n": "Apelación a la naturaleza", "c": "es natural"}]}, "f2": {"n": "¿Qué me hace sentir?", "h": "Presionar en lugar de razonar", "m": [{"id": "emocion", "n": "Apelación a la emoción", "c": "conmueve o asusta"}, {"id": "piedad", "n": "Apelación a la piedad", "c": "pide compasión"}, {"id": "fuerza", "n": "Apelación a la fuerza", "c": "amenaza o presiona"}]}, "f3": {"n": "¿De qué hablábamos?", "h": "Cambiar el debate", "m": [{"id": "hombrepaja", "n": "Hombre de paja", "c": "deforma tu postura"}, {"id": "pistafalsa", "n": "Pista falsa", "c": "cambia de tema"}, {"id": "equivoco", "n": "Equívoco", "c": "una palabra cambia de sentido"}]}, "f4": {"n": "¿Qué dicen los datos?", "h": "Leer mal los datos y las causas", "m": [{"id": "falsacausa", "n": "Falsa causa", "c": "pasó antes, luego lo causó"}, {"id": "causacomun", "n": "Causa común", "c": "van juntos, luego uno causa el otro"}, {"id": "generalizacion", "n": "Generalización apresurada", "c": "pocos casos, regla general"}, {"id": "francotirador", "n": "Francotirador tejano", "c": "solo los datos que convienen"}, {"id": "analogia", "n": "Falsa analogía", "c": "se parecen, luego son iguales"}, {"id": "pendiente", "n": "Pendiente resbaladiza", "c": "un paso lleva al desastre"}]}, "f5": {"n": "¿Qué se da por hecho?", "h": "Premisas con trampa", "m": [{"id": "dicotomia", "n": "Falsa dicotomía", "c": "solo dos opciones"}, {"id": "circular", "n": "Razonamiento circular", "c": "la prueba es la conclusión"}, {"id": "ignorancia", "n": "Apelación a la ignorancia", "c": "no se ha probado lo contrario"}]}}};
 var NAMES={};Object.keys(D.fams).forEach(function(k){D.fams[k].m.forEach(function(x){NAMES[x.id]=x.n})});
 var RM=matchMedia("(prefers-reduced-motion: reduce)");
 function go(id){var t=document.getElementById(id);if(!t)return;t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});
  if(t.classList.contains("fx-card")){t.classList.remove("fx-flash");void t.offsetWidth;t.classList.add("fx-flash");setTimeout(function(){t.classList.remove("fx-flash")},1900)}
  if(!t.hasAttribute("tabindex"))t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}
 var ORDER=["q1","q2","q3","q4","q5"];
 function stepNo(s){return s==="q4b"?4:ORDER.indexOf(s)+1}
 function chip(x){return '<li><a class="fx-chip" href="#fx-'+x.id+'" data-fx-go="fx-'+x.id+'"><b>'+x.n+'</b><small>'+x.c+'</small></a></li>'}
 function render(box){
  var st=box.dataset.step,path=box.dataset.path?box.dataset.path.split(","):[],h="",done=st.indexOf("r:")===0;
  var trail=path.length?'<ol class="fx-det-trail" aria-label="Tus respuestas">'+path.map(function(p){var a=p.split(":");return '<li>'+D.q[a[0]].s+': '+(a[1]==="y"?"sí":"no")+'</li>'}).join("")+'</ol>':"";
  var n=done?5:stepNo(st);
  box.querySelector(".fx-det-prog").innerHTML=ORDER.map(function(_,i){return '<li'+(i<n?' class="on"':'')+'></li>'}).join("");
  var back=path.length?'<button type="button" class="fx-ghost" data-fx-back>← Atrás</button>':'';
  if(done){
   var k=st.slice(2);
   if(k==="none")h=trail+'<div class="fx-det-res"><h5>No aparece una falacia clara</h5><p>El razonamiento parece correcto. Queda la otra mitad del control: comprobar si las premisas son <strong>verdaderas</strong>. Un argumento bien construido con datos falsos tampoco demuestra nada.</p></div>';
   else{var f=D.fams[k];h=trail+'<div class="fx-det-res fx-'+k+'"><h5>'+f.n+' · '+f.h+'</h5><p>Busca entre estas falacias; la pista de cada una te ayuda a elegir. Toca una para abrir su ficha.</p><ul>'+f.m.map(chip).join("")+'</ul></div>'}
   h+='<div class="fx-det-btns"><button type="button" data-fx-restart>Analizar otra frase</button>'+back+'</div>';
  }else{
   h=trail+'<p class="fx-det-n">Pregunta '+stepNo(st)+(st==="q4b"?" · continuación":"")+'</p><p class="fx-det-qt">'+D.q[st].t+'</p><div class="fx-det-btns"><button type="button" data-fx-ans="y">Sí</button><button type="button" data-fx-ans="n">No</button>'+back+'</div>';
  }
  box.querySelector(".fx-det-body").innerHTML=h;
  var b=box.querySelector(".fx-det-body button");b&&b.focus({preventScroll:true});
 }
 function score(qz){var all=qz.querySelectorAll(".fx-q").length,ok=qz.querySelectorAll(".fx-q.is-right").length,done=qz.querySelectorAll(".fx-q.is-done").length;
  var s=qz.querySelector("[data-fx-score]");if(s)s.textContent="Llevas "+ok+" de "+all+(done===all?(ok===all?". ¡Perfecto! Tienes buen ojo.":ok>=all*0.6?". Muy bien; repasa las fichas de las que fallaste.":". Repasa el mapa y vuelve a intentarlo."):".")}
 document.addEventListener("click",function(e){
  var t=e.target;if(!t||!t.closest)return;
  var g=t.closest("#falacias [data-fx-go]");
  if(g){e.preventDefault();e.stopPropagation();go(g.getAttribute("data-fx-go"));return}
  var box=t.closest("#falacias [data-fx-det]");
  if(box){
   var a=t.closest("[data-fx-ans]");
   if(a){var st=box.dataset.step,ans=a.getAttribute("data-fx-ans");box.dataset.path=(box.dataset.path?box.dataset.path+",":"")+st+":"+ans;box.dataset.step=D.q[st][ans];render(box);return}
   if(t.closest("[data-fx-back]")){var p=box.dataset.path.split(",");var last=p.pop();box.dataset.path=p.join(",");box.dataset.step=last.split(":")[0];render(box);return}
   if(t.closest("[data-fx-restart]")){box.dataset.path="";box.dataset.step="q1";render(box);return}
  }
  var o=t.closest("#falacias [data-fx-opt]");
  if(o){var q=o.closest(".fx-q");if(!q||q.classList.contains("is-done"))return;var ok=q.dataset.ok,pick=o.getAttribute("data-fx-opt"),right=pick===ok;
   q.classList.add("is-done");right&&q.classList.add("is-right");
   q.querySelectorAll("[data-fx-opt]").forEach(function(b){b.disabled=true;var id=b.getAttribute("data-fx-opt");b.classList.add(id===ok?"is-ok":id===pick?"is-bad":"is-dim")});
   var fb=q.querySelector(".fx-q-fb");fb.innerHTML='<b>'+(right?"¡Correcto!":"No exactamente: es "+NAMES[ok]+".")+'</b> '+fb.getAttribute("data-exp")+' <a href="#fx-'+ok+'" data-fx-go="fx-'+ok+'">Ver la ficha →</a>';fb.hidden=false;
   score(q.closest("[data-fx-quiz]"));return}
  var r=t.closest("#falacias [data-fx-qreset]");
  if(r){var qz=r.closest("[data-fx-quiz]");qz.querySelectorAll(".fx-q").forEach(function(q){q.classList.remove("is-done","is-right");q.querySelectorAll("[data-fx-opt]").forEach(function(b){b.disabled=false;b.classList.remove("is-ok","is-bad","is-dim")});var fb=q.querySelector(".fx-q-fb");fb.hidden=true;fb.innerHTML=""});score(qz);var f=qz.querySelector("[data-fx-opt]");f&&f.focus()}
 },true);
})();

