/* ======================= APP: pantallas y bucle de partida ======================= */
const $=q=>document.querySelector(q),app=$('#app'),dlg=$('#dlg');
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('smg-'+k))??d}catch(e){return d}};
const guarda=(k,v)=>{try{localStorage.setItem('smg-'+k,JSON.stringify(v))}catch(e){}};
const NIV=['Fácil','Normal','Difícil'];
/* cuántas CPU se pueden elegir: con muchas plazas, solo unas cuantas cantidades */
/* los bots de la sala conservan su nombre mientras dure; al sumar uno se le busca un nombre que no use nadie */
function botsSala(){const gente=RED.gente.map(p=>p.nom),b=(M.bots||[]).filter(x=>!gente.includes(x));if(b.length<M.cpus)b.push(...bots(M.cpus-b.length,[...gente,...b]));return M.bots=b}
const tandas=(de,a,v)=>rango(a-de+1).map(i=>i+de).filter(x=>a<=8||x===a||x===v||(de?[1,3,5,9,19]:[0,1,3,5,10,20]).includes(x));
/* modo: solo | local | host | cliente.  jug: [{nom, cpu, red}]  */
const M={pant:'inicio',modo:null,id:null,ops:{},nivel:1,cpus:0,jug:[],s:null,yo:-1,ini:0,marc:[],num:0,tn:0,anim:0,visto:-1,u:{},espera:0,fxn:0,nt:0};
let cron=null,conf={modo:'solo'};
const J=()=>JUEGOS[M.id];

/* ---------- Avisos, sonido y diálogos ---------- */
let tAviso;function avisa(t){const a=$('#aviso');a.textContent=t;a.className='ver';clearTimeout(tAviso);tAviso=setTimeout(()=>a.className='',3600)}
let audio,mudo=lee('mudo',false);
/* nota: [frecuencia, cuándo, duración, frecuencia final, tipo de onda o 'ruido', fuerza] */
let bufRuido;const ruido=()=>{if(!bufRuido){bufRuido=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=bufRuido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return bufRuido};
function suena(q,vol=1){if(mudo)return;try{audio=audio||new (window.AudioContext||webkitAudioContext)();if(audio.state==='suspended')audio.resume();
  ({pon:[[330,0,.07]],turno:[[520,0,.08],[700,.09,.1]],bola:[[900,0,.035]],tronera:[[220,0,.07],[150,.06,.12]],bolo:[[420,0,.05],[610,.02,.06],[330,.05,.07]],bumper:[[640,0,.05],[960,.03,.05]],diana:[[760,0,.05],[1140,.05,.08]],luz:[[1040,0,.06]],goma:[[300,0,.05]],muro:[[170,0,.03]],giro:[[1250,0,.02]],portal:[[400,0,.08],[800,.06,.1]],lanza:[[160,0,.06],[320,.05,.1]],pala:[[120,0,.03]],perdida:[[300,0,.12],[200,.12,.2],[130,.3,.3]],premio:[[660,0,.08],[880,.08,.08],[1320,.16,.16]],dado:[[180,0,.04],[230,.06,.04],[200,.13,.05]],gana:[[523,0,.12],[659,.13,.12],[784,.26,.12],[1046,.39,.28]],pierde:[[330,0,.16],[262,.17,.28]]}[q]||(Array.isArray(q)?q:[])).forEach(([f,t,d,f2=0,tipo='triangle',fuerza=1])=>{
    const g=audio.createGain(),h=audio.currentTime+t,fin=h+d;let o;
    if(tipo==='ruido'){o=audio.createBufferSource();o.buffer=ruido();const q=audio.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(f,h);q.frequency.exponentialRampToValueAtTime(f2||f,fin);o.connect(q).connect(g)}
    else{o=audio.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f,h);if(f2)o.frequency.exponentialRampToValueAtTime(f2,fin);o.connect(g)}
    g.gain.setValueAtTime(Math.min(.6,Math.max(.002,.13*vol*fuerza)),h);g.gain.exponentialRampToValueAtTime(.001,h+d);g.connect(audio.destination);o.start(h);o.stop(h+d+.02)})}catch(e){}}
function dialogo(tit,html,bot){ // bot: [[texto, función, clase]]
  dlg.innerHTML=`<h2>${tit}</h2>${html}<div class="fila">${bot.map((b,i)=>`<button class="bt ${b[2]||''}" data-b="${i}">${b[0]}</button>`).join('')}</div>`;
  dlg.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{dlg.close();const f=bot[b.dataset.b][1];f&&f()});if(!dlg.open)dlg.showModal()}
const reglas=id=>dialogo(JUEGOS[id].nombre,`<ul>${JUEGOS[id].reglas.map(r=>`<li>${r}</li>`).join('')}</ul>`,[['Entendido',null,'pri']]);

/* ---------- Portada ---------- */
function pon(html,pant){if(M.pant!==pant)estrena();M.pant=pant;document.body.className=pant;app.innerHTML=html;scrollTo(0,0)}
function inicio(){
  clearTimeout(cron);const p=lee('partida2',null);
  pon(`<header class="porta"><img src="img/corona.png" alt="" width="132" height="132"><h1>SaintMiniGames</h1>${AVA.boton(lee('nom','')||'Tu avatar')}
    <form id="unir"><label for="cod">Código de sala</label><div><input id="cod" maxlength="5" placeholder="ABCDE" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="bt pri">Entrar</button></div></form></header>
    ${p&&JUEGOS[p.id]?`<button class="seguir" id="seguir">Continuar tu partida de ${JUEGOS[p.id].nombre}</button>`:''}
    <main class="juegos">${Object.entries(JUEGOS).map(([id,g])=>`<button class="jg" data-j="${id}"><svg viewBox="0 0 160 110" aria-hidden="true">${ARTE[id]}</svg><b>${g.nombre}</b><span>${g.max===1?'1 jugador':g.min===g.max?'2 jugadores':`De ${g.min} a ${g.max} jugadores`}</span></button>`).join('')}</main>`,'inicio');
  app.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>prepara(b.dataset.j));
  $('#unir').onsubmit=ev=>{ev.preventDefault();unirse($('#cod').value)};
  if(p&&$('#seguir'))$('#seguir').onclick=()=>{Object.assign(M,p,{u:{},visto:-1,espera:0,fxn:p.s.fx?p.s.fx.n:0,nt:p.s.nt||0,tn:p.s.tiro?p.s.tiro.n:0,contada:false});partida();cambio(true)};
}
/* ---------- Preparar partida ---------- */
const opsDe=id=>{const o=lee('ops-'+id,{}),r={};for(const x of JUEGOS[id].ops||[])r[x.k]=x.v.some(([v])=>v===o[x.k])?o[x.k]:x.d;return r};
const sel=(n,vs,v)=>`<div class="seg" role="group">${vs.map(([x,t])=>`<button data-${n}="${esc(JSON.stringify(x))}" aria-pressed="${x===v}">${t}</button>`).join('')}</div>`;
const htmlOps=(id,ops)=>(JUEGOS[id].ops||[]).map(x=>`<div class="op"><span>${x.t}</span>${sel('op-'+x.k,x.v,ops[x.k])}</div>`).join('');
function escOps(id,ops,luego){for(const x of JUEGOS[id].ops||[])app.querySelectorAll(`[data-op-${x.k}]`).forEach(b=>b.onclick=()=>{ops[x.k]=JSON.parse(b.getAttribute('data-op-'+x.k));guarda('ops-'+id,ops);luego()})}
const miNom=()=>lee('nom','')||'Jugador 1';
function prepara(id){
  const g=JUEGOS[id];if(g.solitario||g.propia)return g.elige();if(conf.id!==id){conf={id,modo:conf.modo,ops:opsDe(id),nivel:lee('nivel',1),riv:1,loc:lee('loc',null)||[{nom:miNom(),av:AVA.mio()},{nom:'Jugador 2'}]}}
  conf.riv=Math.min(Math.max(conf.riv,g.min-1),g.max-1);conf.loc=conf.loc.slice(0,g.maxLocal||g.max);while(conf.loc.length<g.min)conf.loc.push({nom:'Jugador '+(conf.loc.length+1)});
  const c=conf,hayCpu=c.modo==='solo'||(c.modo==='local'&&c.loc.some(x=>x.cpu));
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Volver">${IC.atras}</button><h1>${g.nombre}</h1><button class="ic" id="ayuda">Reglas</button></div>
  <main class="prep"><div class="dib"><svg viewBox="0 0 160 110" aria-hidden="true">${ARTE[id]}</svg></div><div class="panel">
    ${sel('modo',[['solo','Contra la CPU'],['local','Mismo dispositivo'],['online','Online']],c.modo)}
    ${c.modo!=='local'?`<div class="op"><span>Tu nombre y avatar</span><div class="yo">${AVA.boton()}<input id="nom" maxlength="14" value="${esc(lee('nom',''))}" placeholder="Jugador 1" aria-label="Tu nombre"></div></div>`:''}
    ${c.modo==='solo'&&g.max>2?`<div class="op"><span>Rivales de la CPU</span>${sel('riv',tandas(1,g.max-1,c.riv).map(i=>[i,i]),c.riv)}</div>`:''}
    ${c.modo==='local'?`<div class="op"><span>Jugadores</span><div class="loc">${c.loc.map((x,i)=>`<div style="--c:${(g.colores?g.colores(c.loc.length):COLORES)[i]}">${x.cpu?AVA.cara('',x.nom):AVA.boton('',AVA.de(x.av,x.nom),`data-avl="${i}"`)}<input id="l${i}" maxlength="14" value="${esc(x.nom)}" aria-label="Nombre del jugador ${i+1}"><button class="bt ch" data-cpu="${i}" aria-pressed="${!!x.cpu}">${x.cpu?'CPU':'Persona'}</button>${c.loc.length>g.min?`<button class="bt ch" data-quita="${i}" aria-label="Quitar a ${esc(x.nom)}">Quitar</button>`:''}</div>`).join('')}${c.loc.length<(g.maxLocal||g.max)?'<button class="bt ch" id="mas">Añadir jugador</button>':''}</div></div>`:''}
    ${htmlOps(id,c.ops)}
    ${hayCpu&&(!g.conNivel||g.conNivel(c.ops))?`<div class="op"><span>Nivel de la CPU</span>${sel('niv',NIV.map((t,i)=>[i,t]),c.nivel)}</div>`:''}
    <button class="bt pri gr" id="ya">${c.modo==='online'?'Crear sala':'Jugar'}</button></div></main>`,'prep');
  const re=()=>prepara(id),lista=(a,f)=>app.querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=()=>{f(JSON.parse(b.getAttribute('data-'+a)));re()});
  $('#atras').onclick=inicio;$('#ayuda').onclick=()=>reglas(id);
  lista('modo',v=>c.modo=v);lista('riv',v=>c.riv=v);lista('niv',v=>{c.nivel=v;guarda('nivel',v)});escOps(id,c.ops,re);
  lista('quita',i=>c.loc.splice(i,1));lista('cpu',i=>{const x=c.loc[i];x.cpu=!x.cpu;if(/^Jugador \d$/.test(x.nom)||NOMBRES.flat().includes(x.nom))x.nom=x.cpu?bots(1,c.loc.map(y=>y.nom))[0]:'Jugador '+(i+1)});
  lista('avl',i=>{const x=c.loc[i];AVA.edita({av:AVA.de(x.av,x.nom),nom:x.nom,fin:(a,n)=>{x.av=a;if(n)x.nom=n;guarda('loc',c.loc);re()}})});
  if($('#mas'))$('#mas').onclick=()=>{c.loc.push({nom:'Jugador '+(c.loc.length+1)});re()};
  if($('#nom'))$('#nom').oninput=e=>guarda('nom',e.target.value.trim());
  c.loc.forEach((x,i)=>{const e=$('#l'+i);if(e)e.oninput=()=>{x.nom=e.value.trim()||'Jugador '+(i+1)}});
  $('#ya').onclick=()=>{
    Object.assign(M,{id,ops:{...c.ops},nivel:c.nivel,ini:0,cpus:0});
    if(c.modo==='online')return abreSala();
    if(c.modo==='local'&&c.loc.every(x=>x.cpu))return avisa('Tiene que jugar al menos una persona.');
    M.modo=c.modo;if(c.modo==='local')guarda('loc',c.loc);
    M.jug=c.modo==='solo'?[{nom:miNom(),av:AVA.mio()},...bots(c.riv,[miNom()]).map(nom=>({nom,cpu:true}))]:c.loc.map(x=>({nom:x.nom,cpu:!!x.cpu,av:x.cpu?undefined:x.av}));
    M.marc=M.jug.map(()=>0);empieza()};
}
const IC={atras:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  son:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.500 6.500q4 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mudo:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>'};

/* ---------- Salas online ---------- */
function errRed(t){history.replaceState(null,'',location.pathname);M.s=null;M.modo=null;clearTimeout(cron);inicio();dialogo('Online',`<p>${esc(t)}</p>`,[['Volver',null,'pri']])}
function esperando(t){pon(`<main class="espera"><div class="gira">${dado(5)}</div><p>${esc(t)}</p><button class="bt" id="canc">Cancelar</button></main>`,'espera');$('#canc').onclick=()=>{redFuera();inicio()}}
function abreSala(){esperando('Creando la sala…');M.modo='host';M.s=null;M.jug=[];M.bots=[];creaSala(miNom(),verSala,errRed)}
function unirse(cod){
  const va=()=>{M.modo='cliente';M.s=null;esperando('Entrando en la sala…');entraSala(cod,lee('nom','')||'Invitado',errRed)};
  if(lee('nom',''))return va();
  AVA.edita({nom:'',bot:'Entrar',fin:(a,n)=>{guarda('ava',a);guarda('nom',n||'Invitado');va()}});
}
let SALA=null; // última información de sala recibida por un invitado
function verSala(){
  if(propio())return propio().pinta();
  const h=RED.rol==='host',x=h?{cod:RED.cod,gente:RED.gente,id:M.id,ops:M.ops,nivel:M.nivel,cpus:M.cpus,yo:0}:SALA,g=JUEGOS[x.id];
  if(h){M.cpus=x.cpus=Math.max(0,Math.min(M.cpus,g.max-Math.min(x.gente.length,g.max)));x.bots=botsSala()}
  const tot=Math.min(x.gente.length,g.max)+x.cpus,falta=g.min-tot,op=(g.ops||[]).map(o=>`${o.t}: ${o.v.find(([v])=>v===x.ops[o.k])?.[1]??''}`);
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Salir de la sala">${IC.atras}</button><h1>${g.nombre}</h1><button class="ic" id="ayuda">Reglas</button></div>
  <main class="prep"><div class="dib"><svg viewBox="0 0 160 110" aria-hidden="true">${ARTE[x.id]}</svg></div><div class="panel">
  <div class="codi"><span>Código de la sala</span><strong>${esc(x.cod)}</strong><button class="bt" id="copia">Copiar enlace</button></div>
  <div class="op"><span>En la sala</span><ul class="gente">${x.gente.map((p,i)=>`<li>${AVA.cara(p.av,p.nom,(g.colores?g.colores(g.max):COLORES)[i]||COLORES[i%6])}${esc(p.nom)}${i===x.yo?' (tú)':''}${i===0?' <small>anfitrión</small>':''}${i>=g.max?' <small>espectador</small>':''}</li>`).join('')}${rango(x.cpus).map(i=>`<li>${AVA.cara('',x.bots?.[i]||'','#6f7499')}${esc(x.bots?.[i]||'')} <small>CPU ${NIV[x.nivel].toLowerCase()}</small></li>`).join('')}</ul><button class="bt ch" data-ava>Cambiar mi avatar</button></div>
  ${h?`<div class="op"><span>Juego</span><select id="cj" aria-label="Juego">${Object.entries(JUEGOS).filter(([,v])=>!v.solitario).map(([k,v])=>`<option value="${k}" ${k===x.id?'selected':''}>${v.nombre}</option>`).join('')}</select></div>
  <div class="op"><span>Jugadores de la CPU</span>${sel('cp',tandas(0,g.max-Math.min(x.gente.length,g.max),x.cpus).map(i=>[i,i]),x.cpus)}</div>
  ${htmlOps(x.id,M.ops)}${x.cpus&&(!g.conNivel||g.conNivel(M.ops))?`<div class="op"><span>Nivel de la CPU</span>${sel('niv',NIV.map((t,i)=>[i,t]),M.nivel)}</div>`:''}
  <button class="bt pri gr" id="ya" ${falta>0?'disabled':''}>${falta>0?'Esperando a otro jugador…':'Empezar'}</button><p class="nota">La partida corre en tu navegador: no cierres esta pestaña.</p>`
  :`${op.length?`<p class="nota">${op.join('. ')}.</p>`:''}<p class="nota"><b>El anfitrión elige el juego y empieza la partida.</b></p>`}</div></main>`,'sala');
  $('#atras').onclick=()=>salir();$('#ayuda').onclick=()=>reglas(x.id);
  $('#copia').onclick=async()=>{const u=location.href.split(/[?#]/)[0]+'?sala='+x.cod;try{await navigator.clipboard.writeText(u);avisa('Enlace copiado')}catch(e){dialogo('Enlace de la sala',`<p class="url">${esc(u)}</p>`,[['Cerrar',null,'pri']])}};
  if(!h)return;
  $('#cj').onchange=e=>{M.id=e.target.value;M.ops=opsDe(M.id);salaCambia()};
  app.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{M.cpus=+b.dataset.cp;salaCambia()});
  app.querySelectorAll('[data-niv]').forEach(b=>b.onclick=()=>{M.nivel=+b.dataset.niv;salaCambia()});
  escOps(M.id,M.ops,salaCambia);
  $('#ya').onclick=()=>{M.ini=0;sientaSala();empieza()};
}
function sientaSala(){const g=J(),antes=M.jug.map(j=>j.red||j.nom).join();
  M.jug=[...RED.gente.filter(p=>!p.fuera).slice(0,g.max).map(p=>({nom:p.nom,red:p.id,av:p.av})),...botsSala().slice(0,M.cpus).map(nom=>({nom,cpu:true}))].slice(0,g.max);
  if(antes!==M.jug.map(j=>j.red||j.nom).join()||M.marcId!==M.id)M.marc=M.jug.map(()=>0);M.marcId=M.id}
function clienteRecibe(m){
  if(m.t==='sala'){if(!JUEGOS[m.id]||JUEGOS[m.id].solitario)return;SALA=m;const pr=JUEGOS[m.id].red;if(pr&&m.jugando){M.s=null;M.id=m.id;M.ops=m.ops}if(!location.search.includes(m.cod))history.replaceState(null,'','?sala='+encodeURIComponent(m.cod)); // así, al recargar, se vuelve a entrar
    if(!m.jugando||M.pant==='espera'&&!pr){M.s=null;M.id=m.id;verSala()}return}
  if(!JUEGOS[m.id])return;
  const nueva=!M.s||m.n!==M.num||M.pant!=='mesa';
  Object.assign(M,{id:m.id,s:m.s,yo:m.yo,jug:m.jug,marc:m.marc,num:m.n,espera:0});
  if(nueva){M.u={};M.fxn=m.s.fx?m.s.fx.n:0;M.nt=m.s.nt||0;M.tn=m.s.tiro?m.s.tiro.n:0;M.contada=!!m.s.over;partida()}
  M.u.sel=null;pinta(true);
}
function salir(){
  const s=M.s&&!M.s.over,fin=()=>{clearTimeout(cron);redFuera();M.s=null;M.modo=null;history.replaceState(null,'',location.pathname);inicio()};
  if(propio()&&propio().salir(fin))return;
  if(M.modo==='host'&&RED.gente.length>1)return dialogo('¿Cerrar la sala?','<p>Eres el anfitrión: si sales, la sala se cierra para todos.</p>',[['Seguir aquí',null],['Cerrar la sala',fin,'pri']]);
  if(M.modo==='cliente'&&s&&M.yo>=0)return dialogo('¿Salir de la partida?','<p>La CPU terminará la partida por ti.</p>',[['Seguir jugando',null],['Salir',fin,'pri']]);
  fin();
}

/* ---------- Bucle de partida (lo lleva quien no es invitado) ---------- */
function empieza(){
  M.num=Date.now();M.s=J().crea(M.jug.length,M.ops,M.ini++);M.visto=-1;M.u={};M.fxn=0;M.nt=0;M.tn=0;M.contada=false;
  partida();if(RED.rol==='host')salaCambia();cambio(true);
}
const personas=()=>M.jug.filter(j=>!j.cpu).length;
function quienSoy(){ // asiento que mira esta pantalla; -1 = nadie en concreto
  if(M.modo==='cliente')return M.yo;
  if(M.modo==='host')return M.jug.findIndex(j=>j.red==='host');
  if(personas()===1)return M.jug.findIndex(j=>!j.cpu);
  const t=M.s.over?[]:J().turnos(M.s).filter(p=>!M.jug[p].cpu);return t.length?t[0]:-1;
}
const compartido=()=>M.modo==='local'&&personas()>1;
const tapado=v=>compartido()&&v>=0&&v!==M.visto&&J().oculto&&J().oculto(M.s);
function juega(p,m){ // única entrada para aplicar jugadas: comprueba turno y legalidad
  const g=J(),s=M.s;if(!s||s.over||s.auto&&!g.siempre||!g.turnos(s).includes(p))return false;
  try{const ok=g.vale?g.vale(s,p,m):g.jugadas(s,p).some(x=>JSON.stringify(x)===JSON.stringify(m));if(!ok)return false}catch(e){return false}
  g.aplica(s,p,m);cambio(true);return true;
}
const tiroNuevo=()=>M.s.tiro&&M.s.tiro.n!==M.tn;
const durFx=()=>tiroNuevo()?M.s.tiro.ms:M.anim>Date.now()?M.anim-Date.now():(ritmo(M.s)||{ms:0}).ms;
/* Ritmo de una jugada con dado o ficha que avanza: primero se ve el dado, luego la ficha va casilla a casilla y al final
   hay una pausa antes de cambiar de turno. at: cuándo llega la ficha a cada punto. */
function ritmo(s){
  const fx=s.fx&&s.fx.n!==M.fxn?s.fx:null,tira=(s.nt||0)!==M.nt;if(!fx&&!tira)return null;
  const dado=tira?800:0,at=[dado];let t=dado;
  if(fx){const p=fx.p,n=p.length-1,lar=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1])),mx=Math.max(...lar),paso=n===1?560:Math.min(360,Math.max(200,4600/n));
    lar.forEach((l,i)=>{if(fx.salto&&i===n-1)t+=1000;else t+=l<mx*.5&&i===n-1?170:paso;at.push(t)})}
  return {fx,tira,dado,at,ms:t+(fx?450:s.t!==s.qd?1100:150)}}
function cambio(fresco){
  const d=durFx();if(fresco)M.u.sel=null;pinta(fresco);if(M.modo==='cliente')return;
  if(M.modo==='host')enviaEstado();
  else if(M.s.over)guarda('partida2',null);else guarda('partida2',{modo:M.modo,id:M.id,ops:M.ops,nivel:M.nivel,jug:M.jug,s:M.s,ini:M.ini,marc:M.marc,num:M.num});
  programa(d);
}
/* Jugadas que se hacen solas si nadie pulsa a tiempo (tirar el dado del parchís). El plazo cuenta desde que
   termina la animación y no vuelve a empezar aunque se redibuje la mesa. Devuelve los ms que quedan. */
const PRISA=5000;
function plazo(s,d){const k=(s.nt||0)+'|'+s.t;if(M.prK!==k){M.prK=k;M.prT=Date.now()+d+PRISA}return Math.max(0,M.prT-Date.now())}
function programa(d=0){
  clearTimeout(cron);const g=J(),s=M.s;if(!s||s.over||M.modo==='cliente'||g.directo)return;
  if(s.auto){let ms=s.auto+d;
    if(g.siempre){const k=M.num+'|'+s.k;if(M.auK!==k){M.auK=k;M.auT=Date.now()+ms}ms=Math.max(0,M.auT-Date.now());if(g.salta&&g.salta(s))ms=Math.min(ms,400)} // el reloj no vuelve a empezar al redibujar
    const va=()=>{if(g.siempre&&M.modo!=='host'&&($('#dlg').open||document.hidden)){cron=setTimeout(va,500);return}g.tic(s,p=>M.jug[p].cpu?M.nivel:fuera(M.jug[p])?1:-1);cambio(true)};cron=setTimeout(va,ms);return}
  const t=g.turnos(s),auto=p=>M.jug[p].cpu||fuera(M.jug[p]),p=t.find(auto);
  if(p!==undefined){cron=setTimeout(()=>{const v=copia(s);const m=g.ia(g.vista?g.vista(v,p,true):v,p,M.jug[p].cpu?M.nivel:1);
    if(!juega(p,m)){console.error('La CPU ha propuesto una jugada no válida',M.id,m);const l=g.jugadas(s,p);if(l.length)juega(p,l[0])}},d+(M.id==='oca'||M.id==='parchis'?700:1150));return}
  if(t.length===1&&g.solo&&!tapado(quienSoy())){const m=g.solo(s,t[0]);if(m!=null){cron=setTimeout(()=>juega(t[0],m),d+750);return}}
  const m=t.length===1&&g.prisa?g.prisa(s):null;
  if(m!=null){const tira=()=>{if(M.modo!=='host'&&$('#dlg').open){cron=setTimeout(tira,1000);return}juega(t[0],m)};cron=setTimeout(tira,plazo(s,d))}
}
function mia(m){ // jugada hecha desde esta pantalla
  if(M.modo==='cliente'){if(Date.now()-M.espera<2500)return;M.espera=Date.now();manda(RED.host,{t:'act',m});return}
  /* en el mismo dispositivo, un doble toque no juega también por el siguiente */
  const s=M.s,t=s.t;if(!J().siempre&&compartido()&&performance.now()-M.pasa<350)return;
  if(juega(J().siempre?m.p:quienSoy(),m)&&s.t!==t)M.pasa=performance.now();
}
/* ---------- Mesa ---------- */
function partida(){
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Salir">${IC.atras}</button><h1>${J().nombre}</h1><button class="ic" id="son" aria-label="Sonido">${mudo?IC.mudo:IC.son}</button><button class="ic" id="ayuda">Reglas</button></div>
  <div class="jugs" id="jugs"></div><div class="msg" id="msg" aria-live="polite"></div><main id="mesa"></main><div class="adorno" aria-hidden="true"><svg viewBox="0 0 160 110">${ARTE[M.id]}</svg></div>`,'mesa');document.body.classList.add('g-'+M.id);estrena();clearTimeout(tAnim);M.anim=0;M.prK=null;
  $('#atras').onclick=salir;$('#ayuda').onclick=()=>reglas(M.id);
  $('#son').onclick=()=>{mudo=!mudo;guarda('mudo',mudo);$('#son').innerHTML=mudo?IC.mudo:IC.son};
}
const colores=()=>J().colores?J().colores(M.jug.length):COLORES;
const texto=t=>esc(t||'').replace(/\{(\d+)\}/g,(_,p)=>`<b style="color:${colores()[p]}">${esc(M.jug[p]?.nom)}</b>`);
let turnoPrevio='',tAnim;
function pinta(fresco){
  if(!M.s||M.pant!=='mesa')return;
  const g=J(),yo=quienSoy(),tapa=tapado(yo),mesa=$('#mesa');
  let s=M.s;if(M.modo!=='cliente'&&g.vista)s=g.vista(copia(s),tapa?-1:yo);
  /* juegos con física: primero se ve el tiro y después cambia el marcador */
  if(g.vivo){
    if(!mesa.querySelector('.fisica'))mesa.innerHTML=g.pinta();
    if(M.anim>Date.now())return;
    if(tiroNuevo()){M.tn=s.tiro.n;M.anim=Date.now()+s.tiro.ms;$('#msg').innerHTML=`<p class="tu">Tira <b>${esc(M.jug[s.tiro.p].nom)}</b></p>`;g.vivo(mesa,s,yo,{puede:false,col:colores(),giro:yo===1&&!compartido()},true);clearTimeout(tAnim);tAnim=setTimeout(()=>{M.anim=0;pinta(true)},s.tiro.ms);return}
  }
  if(M.anim>Date.now())return;
  /* mientras se mueve una ficha, la mesa sigue siendo de quien ha tirado; el turno cambia cuando termina */
  const rit=fresco?ritmo(s):null,mov=rit?s.qd:-1,over=rit?null:s.over,tras=M.tras;M.tras=0;
  if(rit){M.fxn=s.fx?s.fx.n:0;M.nt=s.nt||0;M.anim=Date.now()+rit.ms;M.tras=1;clearTimeout(tAnim);tAnim=setTimeout(()=>{M.anim=0;if(!M.s||M.pant!=='mesa')return;const d=durFx();if(d&&M.modo!=='cliente')programa(d);pinta(true)},rit.ms)}
  const t=rit?[mov]:s.over||s.auto||g.siempre?[]:g.turnos(s),puede=!rit&&yo>=0&&t.includes(yo)&&!tapa,col=colores();
  app.style.setProperty('--tu',t.length===1?col[t[0]]:'var(--cyan)');
  if(!tapa&&yo>=0&&compartido())M.visto=yo;
  $('#jugs').classList.toggle('giro',yo===1&&!compartido());
  const muchos=M.jug.length>6,corre=$('#jugs>div')?.scrollLeft||0,baja=$('#jugs>div')?.scrollTop||0;$('#jugs').classList.toggle('muchos',muchos);
  if(muchos)$('#jugs').innerHTML=`<p>${g.cab||'Números que faltan'}</p><div>`+g.orden(s,yo).map(i=>{const j=M.jug[i];return `<div class="jr ${over&&over.g.includes(i)?'gana':''} ${!j.cpu&&(j.fuera||M.modo==='host'&&fuera(j))?'ido':''}" style="--c:${col[i]}">${AVA.cara(j.av,j.nom)}<b>${i===yo?'Tú':esc(j.nom)}</b><span>${g.info(s,i)}</span></div>`}).join('')+'</div>',$('#jugs>div').scrollTo(corre,baja);
  else $('#jugs').innerHTML=M.jug.map((j,i)=>`<div class="jr ${t.includes(i)&&!g.directo?'act':''} ${over&&over.g.includes(i)?'gana':''}" style="--c:${col[i]}">${AVA.cara(j.av,j.nom)}<div><b>${esc(j.nom)}${i===yo&&!compartido()?' (tú)':''}</b><span>${[!j.cpu&&(j.fuera||(M.modo==='host'&&fuera(j)))?'Desconectado':'',g.info?g.info(s,i):'',j.cpu?'CPU':'',M.marc[i]?`${M.marc[i]} ${M.marc[i]===1?'victoria':'victorias'}`:''].filter(Boolean).join(' · ')}</span>${g.bajo?g.bajo(s,i):''}</div></div>`).join('');
  /* mensaje: resultado, turno y última jugada */
  if(over){
    const w=over.g,yoG=w.includes(yo)&&!compartido(),tit=!w.length?'Empate':yoG?'¡Has ganado!':w.map(p=>esc(M.jug[p].nom)).join(', ').replace(/, ([^,]*)$/,' y $1')+(w.length>1?' ganan':' gana');
    $('#msg').innerHTML=`<div class="fin">${w.length&&w.length<5?`<div class="avs">${w.map(p=>AVA.cara(M.jug[p].av,M.jug[p].nom,col[p])).join('')}</div>`:''}<h2>${tit}</h2>${s.msg?`<p>${texto(s.msg)}</p>`:''}<div class="fila">${M.modo==='cliente'?'<p>Esperando a que el anfitrión empiece otra…</p>':`<button class="bt pri" id="rev">Jugar otra vez</button><button class="bt" id="otro">${M.modo==='host'?'Volver a la sala':'Cambiar de juego'}</button>`}</div></div>`;
    if($('#rev'))$('#rev').onclick=()=>{if(M.modo==='host'){sientaSala();if(M.jug.length<g.min){M.s=null;salaCambia();verSala();return avisa('Falta gente para otra partida.')}}empieza()};
    if($('#otro'))$('#otro').onclick=()=>{M.s=null;if(M.modo==='host'){RED.gente=RED.gente.filter(x=>!x.fuera);salaCambia();verSala()}else inicio()};
  }else $('#msg').innerHTML=`<p class="tu">${s.tit?`<b>${esc(s.tit)}</b>`:g.lema&&g.lema(s)?g.lema(s):rit&&mov===yo&&!compartido()?'<b>Tu turno</b>':puede?(compartido()?`Turno de <b>${esc(M.jug[yo].nom)}</b>`:'<b>Tu turno</b>'):t.length?`Turno de <b>${t.map(p=>esc(M.jug[p].nom)).join(' y ')}</b>`:''}</p><p>${texto(s.msg)||(yo<0&&M.modo==='cliente'?'Estás viendo la partida':'')}</p>${g.pie&&!tapa?g.pie(s,yo,{...M.u,puede}):''}`;
  if(tapa){mesa.innerHTML=`<div class="tapa"><h2>Pásale el dispositivo a ${esc(M.jug[yo].nom)}</h2><p>Que no mire nadie más.</p><button class="bt pri gr" id="listo">Soy ${esc(M.jug[yo].nom)}, ver mi juego</button></div>`;
    $('#listo').onclick=()=>{M.visto=yo;estrena();pinta(false);programa()};return}
  /* tablero con animación: se recuerda dónde estaba cada pieza y se mueve hasta su nuevo sitio */
  const viejo={},vf={};mesa.querySelectorAll('.tk').forEach(e=>viejo[e.dataset.k]=[+e.dataset.x,+e.dataset.y]);mesa.querySelectorAll('[data-f]').forEach(e=>vf[e.dataset.f]=e.getBoundingClientRect());
  const foco=document.activeElement&&mesa.contains(document.activeElement)?[document.activeElement.id,document.activeElement.dataset.m,document.activeElement.dataset.u,document.activeElement.value]:null;
  const nuevoDado=!!(rit&&rit.tira);
  Object.assign(M.u,{sincpu:!M.jug.some(j=>j.cpu),gente:compartido()?rango(M.jug.length).filter(i=>!M.jug[i].cpu):null,nom:M.jug.map(j=>esc(j.nom)),ava:M.jug.map(j=>AVA.cara(j.av,j.nom)),col,puede,mueve:mov,giro:yo===1&&!compartido(),ancho:innerWidth,nuevoDado,queda:g.prisa&&g.prisa(s)!=null?plazo(s,durFx())-PRISA:0});
  if(g.vivo)g.vivo(mesa,s,yo,M.u,false);else{mesa.className=fresco?'fresco':'';mesa.innerHTML=g.pinta(s,yo,M.u)}
  if(foco){const e=foco[0]?document.getElementById(foco[0]):[...mesa.querySelectorAll('[data-m],[data-u]')].find(x=>x.dataset.m===foco[1]&&x.dataset.u===foco[2]);if(e){if(foco[0]&&e.value!==undefined&&!fresco)e.value=foco[3];e.focus({preventScroll:true})}}
  if(fresco&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const fx=rit&&rit.fx,fin=rit?rit.at[rit.at.length-1]:0,tr=([x,y])=>({transform:`translate(${x}px,${y}px)`});
    mesa.querySelectorAll('.tk').forEach(e=>{const k=e.dataset.k,a=viejo[k],b=[+e.dataset.x,+e.dataset.y];
      if(fx&&fx.k===k){estela(e,fx.p,col[mov]);e.parentNode.append(e);e.classList.add('anda');const pp=[...fx.p.slice(0,-1),b];e.animate([{...tr(pp[0]),offset:0},...pp.map((q,i)=>({...tr(q),offset:rit.at[i]/fin,easing:'cubic-bezier(.45,0,.3,1)'}))],{duration:fin,fill:'backwards'})}
      else if(a&&(a[0]!==b[0]||a[1]!==b[1]))e.animate([tr(a),tr(b)],{duration:560,delay:Math.max(0,fin-80),easing:'ease-in-out',fill:'backwards'})});
    mesa.querySelectorAll('[data-f]').forEach(e=>{const a=vf[e.dataset.f];if(!a)return;const b=e.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top;if(Math.abs(x)+Math.abs(y)>3){e.style.zIndex=5;e.animate([{translate:`${x}px ${y}px`},{translate:'0 0'}],{duration:430,easing:'cubic-bezier(.3,0,.2,1)'}).onfinish=()=>e.style.zIndex=''}});
  }
  if(fresco){
    if(over){if(!M.contada){M.contada=true;const w=s.over.g,yoG=w.includes(yo)&&!compartido();
      if(M.modo!=='cliente'){w.forEach(p=>M.marc[p]++)}
      suena(!w.length||yoG||compartido()?'gana':'pierde')}}
    else if(rit){if(rit.tira)suena('dado');if(rit.fx)suena(rit.at.slice(1).map((m,i)=>[rit.fx.salto&&i===rit.at.length-2?660:392,m/1000,.05]),.6)}
    else{const tp=puede+'|'+yo;if(!tras||puede&&tp!==turnoPrevio)suena(g.son?g.son(s,puede&&tp!==turnoPrevio):nuevoDado?'dado':puede&&tp!==turnoPrevio?'turno':'pon');turnoPrevio=tp}
  }
  M.fxn=s.fx?s.fx.n:0;M.nt=s.nt||0;
}
/* Camino que recorre la ficha y casilla a la que va; se quita al cambiar el turno */
function estela(e,p,c){const svg=e.ownerSVGElement,w=svg.viewBox.baseVal.width/100,[x,y]=p[p.length-1],h=document.createElementNS('http://www.w3.org/2000/svg','g');h.setAttribute('class','estela');
  h.innerHTML=`<path d="M${p.map(q=>q.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="${w*1.1}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><circle class="meta" cx="${x}" cy="${y}" r="${w*3.100}" fill="${c}" fill-opacity=".35" stroke="#fff" stroke-width="${w*.6}"/>`;svg.querySelector('.tk').before(h)}
/* ---------- Entrada ---------- */
function pulsa(e){
  const b=e.target.closest('[data-m],[data-u]');if(!b||M.pant!=='mesa'||!M.s||M.s.over)return;
  if(b.dataset.m)return mia(JSON.parse(b.dataset.m));
  let s=M.s;const yo=quienSoy();const antes={sel:M.u.sel,cam:JSON.stringify(M.u.cam),uno:M.u.uno,of:M.u.of,ab:M.u.ab};
  const m=J().ui(M.u,JSON.parse(b.dataset.u),s,yo);
  if(m!==undefined&&m!==null)mia(m);else if(antes.sel!==M.u.sel||antes.cam!==JSON.stringify(M.u.cam)||antes.uno!==M.u.uno||antes.of!==M.u.of||antes.ab!==M.u.ab)pinta(false);
}
/* Arrastrar y soltar en damas, ajedrez, UNO y dominó. Tocar para elegir sigue funcionando igual. */
let lleva=null,saltaClic=false;
app.addEventListener('pointerdown',e=>{const el=!lleva&&!e.button&&e.target.closest('.damas [data-u]:has(.mov,.pz),.mano-u .ok,.mano-d .ok');if(el)lleva={id:e.pointerId,el,x:e.clientX,y:e.clientY,n:null}});
addEventListener('pointermove',e=>{const l=lleva;if(!l||e.pointerId!==l.id)return;const dx=e.clientX-l.x,dy=e.clientY-l.y;
  if(!l.n){if(Math.hypot(dx,dy)<9)return;l.da=!!l.el.closest('.damas');if(l.da){const f=l.el.querySelector('.pz').dataset.f;if(!l.el.matches('.sel'))pulsa({target:l.el});l.n=app.querySelector(`.damas [data-f="${f}"]`)}else l.n=l.el;if(!l.n)return lleva=null;l.n.classList.add('aire');document.body.classList.add('llevando')}
  if(!l.n.isConnected){document.body.classList.remove('llevando');return lleva=null}l.n.style.translate=`${dx}px ${dy}px`});
const deja=e=>{const l=lleva;if(!l||e.pointerId!==l.id)return;lleva=null;if(!l.n)return;document.body.classList.remove('llevando');saltaClic=true;setTimeout(()=>saltaClic=false,0);
  const n=l.n,vuelve=()=>{if(!n.isConnected)return;n.classList.remove('aire');n.style.translate=''},en=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY);
  if(!en||!n.isConnected)return vuelve();
  if(l.da){const c=en.closest('.damas [data-u]');c&&c!==n.parentNode?pulsa({target:c}):vuelve()}
  else if(e.clientY<n.parentNode.getBoundingClientRect().top-6){pulsa({target:n});const b=M.id==='domino'&&app.querySelectorAll('.domi .fila [data-m]');if(M.id==='domino'&&M.u.sel&&b.length>1){const r=$('.cadena').getBoundingClientRect();pulsa({target:b[e.clientX<r.left+r.width/2?0:1]})}}
  else vuelve();
  setTimeout(vuelve,900)};
addEventListener('pointerup',deja);addEventListener('pointercancel',deja);
/* El toque que abre una pantalla no puede jugar en ella: ni ese mismo clic, ni soltar el dedo, ni el segundo de un doble toque.
   Cada vez que aparece una mesa (o se destapa) se anota la hora, y solo valen los toques que empiezan después. */
let nace=0,baja=0,sobre=false;const estrena=()=>{nace=performance.now()};
const pausa=()=>['inicio','prep','espera','sala'].includes(M.pant)?220:450;
for(const n of ['pointerdown','click'])addEventListener(n,e=>{const t=performance.now();if(!e.target.closest)return;if(n==='pointerdown'){baja=t;sobre=!!e.target.closest('[data-m],[data-u]')}
  if(!e.isTrusted||n==='click'&&!e.detail||!e.target.closest('#app'))return;
  if((n==='click'?baja:t)<nace+pausa()){e.stopImmediatePropagation();e.preventDefault()}},true);
app.addEventListener('click',e=>{if(!e.target.isConnected)return; // el botón ya hizo lo suyo y cambió la pantalla
  if(e.target.closest('[data-ava]'))return AVA.pulsa();if(!saltaClic)pulsa(e.detail&&sobre&&!e.target.closest('[data-m],[data-u]')?{target:document.elementFromPoint(e.clientX,e.clientY)||e.target}:e)}); // si la mesa se redibuja justo al pulsar, cuenta lo que hay debajo
addEventListener('keydown',e=>{
  if(M.pant!=='mesa'||dlg.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(J().teclaVivo&&!(e.target.closest('button')&&!e.target.closest('.gr')&&e.key===' '))J().teclaVivo(e);
  if(e.target.matches('input')){if(e.key==='Enter'){if(e.target.dataset.intro){e.preventDefault();$(e.target.dataset.intro)?.click();return}const b=e.target.id==='ah-di'?'di':e.target.id.startsWith('ah-')?'pon':0;if(b)app.querySelector(`[data-u='"${b}"']`)?.click()}return}
  if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('g[data-m],g[data-u]')){e.preventDefault();pulsa(e);return}
  const yo=quienSoy();if(M.s&&!M.s.over&&J().tecla&&yo>=0&&J().turnos(M.s).includes(yo)&&!tapado(yo)){const m=J().tecla(M.s,e.key);if(m!=null)mia(m)}
});
/* Sin menú del botón derecho ni copiar; en las casillas de escribir se puede seleccionar y pegar */
const escribe=e=>{const n=e.target.nodeType===3?e.target.parentNode:e.target;return !!(n.closest&&n.closest('input,textarea,.url'))};
addEventListener('contextmenu',e=>{if(!escribe(e)||!e.pointerType||e.pointerType==='mouse')e.preventDefault()}); // en móvil, mantener pulsada una casilla deja pegar
for(const n of ['copy','cut','selectstart','dragstart'])addEventListener(n,e=>{if(!escribe(e))e.preventDefault()});
let tRes;addEventListener('resize',()=>{clearTimeout(tRes);tRes=setTimeout(()=>{if(M.pant==='mesa'&&M.id==='domino'&&M.u.ancho!==innerWidth)pinta(false)},200)});
inicio();
{const q=new URLSearchParams(location.search).get('sala');if(q)unirse(q)}
