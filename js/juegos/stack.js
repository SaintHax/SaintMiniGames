{
/* Stack: los cinco modos de SaintStack, con sus sonidos y solo el juego. La torre vive en un plano (x, z) y sube por niveles.
   Cada piso guarda su centro (x, z), su tamaño (w en x, d en z), el nivel y el color. */
const TAM=2,VIAJE=7/3,ALTO=.22,MARGEN=.09,CRECE=.2; // tamaño inicial, recorrido, grosor, margen del perfecto y lo que crece la plataforma
const tono=i=>{const h=(185+i*17)%360,a=.76*Math.min(.59,.41);return '#'+[0,8,4].map(o=>{const p=(o+h/30)%12;return Math.round(255*(.59-a*Math.max(-1,Math.min(p-3,9-p,1)))).toString(16).padStart(2,'0')}).join('')};
const cima=s=>s.p[s.p.length-1];
/* Modos: nombre, texto, color e icono */
const MODOS={
  clasico:['Clásico','Cada vez más rápido','#55e8ff','M3 8 12 3 21 8 12 13Z M3 12l9 5 9-5 M3 16l9 5 9-5'],
  turbo:['Turbo','El doble de rápido','#ffbc42','M14 2 4 14h7l-1 8 10-13h-7Z'],
  ascenso:['Ascensión','+20 % cada 25 pisos','#52f5bf','M4 20l8-7 8 7 M4 12l8-7 8 7'],
  giro:['Rotación','La torre no para de girar','#ff42cb','M20 5v6h-6 M4 19v-6h6 M20 11a8 8 0 0 0-15-3 M4 13a8 8 0 0 0 15 3'],
  reloj:['Contrarreloj','5 segundos y +1 por perfecto','#50ffd3','M9 2h6 M12 2v3 M18 7l2-2 M12 9v5l3 2 M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0']};
const vel=s=>1.5*(s.modo==='ascenso'?1+Math.floor(s.n/25)*.2:(s.modo==='turbo'?2:1)*(1+s.n/180+s.racha/30));
function saca(s){const c=cima(s);s.act={...c,y:c.y+1,c:tono(s.n+5)};s.f=-1;s.dir=1;s.act[s.eje]=c[s.eje]-VIAJE}
function nueva(modo='clasico'){const s={modo,ang:0,queda:modo==='reloj'?5:null,p:rango(5).map(i=>({x:0,z:0,w:TAM,d:TAM,y:i,c:tono(i)})),n:0,racha:0,perf:0,eje:'z',fin:false};saca(s);return s}
function mueve(s,dt){if(s.fin)return;if(s.modo==='giro')s.ang=(s.ang+dt*Math.PI/12)%(2*Math.PI);
  if(s.queda!==null&&(s.queda=Math.max(0,s.queda-dt))===0){s.fin=true;return}
  s.f+=s.dir*dt*vel(s);while(s.f>1||s.f<-1){if(s.f>1){s.f=2-s.f;s.dir=-1}else{s.f=-2-s.f;s.dir=1}}s.act[s.eje]=cima(s)[s.eje]+s.f*VIAJE}
/* Suelta la pieza. Devuelve lo que ha pasado: {t:'fuera'|'corte'|'perfecto', cae, de, crece} */
function suelta(s){
  const c=cima(s),a=s.act,e=s.eje,m=e==='x'?'w':'d',dif=a[e]-c[e],queda=c[m]-Math.abs(dif),r={eje:e,dir:Math.sign(dif)};
  if(Math.abs(dif)<MARGEN){r.t='perfecto';a[e]=c[e];s.racha++;s.perf++;if(s.queda!==null)s.queda++;r.de={...a};
    if(s.racha>=5&&Math.min(a.w,a.d)<TAM-1e-5){a.w=Math.min(TAM,a.w+CRECE);a.d=Math.min(TAM,a.d+CRECE);r.crece=true}}
  else if(queda<=0){s.fin=true;return {...r,t:'fuera',cae:{...a}}}
  else{r.t='corte';s.racha=0;r.cae={...a,[m]:Math.abs(dif),[e]:c[e]+r.dir*(c[m]+Math.abs(dif))/2};a[m]=queda;a[e]=c[e]+dif/2}
  s.p.push({...a});if(s.p.length>35)s.p.shift();s.n++;s.eje=e==='x'?'z':'x';saca(s);return r}
/* ---------- Dibujo ---------- */
const osc=(c,k)=>'#'+c.match(/[a-f0-9]{2}/gi).map(v=>Math.round(parseInt(v,16)*k).toString(16).padStart(2,'0')).join('');
/* La cámara gira alrededor de la torre; el corte se calcula siempre sin girar */
const vx=(v,x,z)=>v.r*x+v.q*z,vz=(v,x,z)=>v.r*z-v.q*x,ojo=a=>({r:Math.cos(a)-Math.sin(a),q:-Math.cos(a)-Math.sin(a)});
/* v: {x, y, k, cam, r, q}. caida: tiempo que lleva cayendo un trozo, con su eje y sentido */
function piso(g,b,v,caida){
  const t=caida&&caida.t||0,gi=t*(caida&&caida.dir||0)*1.8,co=Math.cos(gi),se=Math.sin(gi),px=b.x+(caida&&caida.eje==='x'?t*caida.dir*1.4:0),pz=b.z+(caida&&caida.eje==='z'?t*caida.dir*1.4:0),el=b.y*ALTO-v.cam-(t*t*5-t*.3);
  const pt=(x,z,ab)=>{const rx=x*co-z*se,rz=x*se+z*co,X=px+rx,Z=pz+rz;return [v.x+vx(v,X,Z)*v.k,v.y+vz(v,X,Z)*v.k*.47-(el+Math.sin(t*2.4)*rx-ab)*v.k]},w=b.w/2,d=b.d/2,E=[[-w,-d],[w,-d],[w,d],[-w,d]],T=E.map(([x,z])=>pt(x,z,0)),B=E.map(([x,z])=>pt(x,z,ALTO));
  const cara=(l,c)=>{g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=c;g.lineWidth=.8;g.stroke()};
  g.save();g.lineJoin='round';g.globalAlpha=caida&&caida.alfa||Math.min(1,Math.max(0,(1.8-t)/.3));
  for(let i=0;i<4;i++){const j=(i+1)%4;if(T[j][0]<T[i][0])cara([T[i],T[j],B[j],B[i]],osc(b.c,.62-.235*(T[j][1]-T[i][1])/(Math.hypot(T[j][0]-T[i][0],T[j][1]-T[i][1])||1)))}
  cara(T,b.c);g.strokeStyle='#ffffff38';g.lineWidth=1;g.stroke();g.restore()}
/* Sonidos originales. Si no se pueden cargar en memoria (página abierta desde el disco), se tocan como archivos. */
const SON={},ruta=n=>`audio/stack/${n}.${n==='grow'?'wav':'mp3'}`;
function carga(){if(SON.ya)return;SON.ya=1;try{audio=audio||new (window.AudioContext||webkitAudioContext)()}catch(e){return}
  for(const n of ['brick','gameover','grow',...rango(7).map(i=>'streak'+(i+1))])fetch(ruta(n)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((a,m)=>audio.decodeAudioData(b,a,m))).then(b=>SON[n]=b).catch(()=>{})}
function toca(n){if(mudo)return;try{const v=n==='grow'?.56:1,r=n==='grow'?1.18:1;
  if(!SON[n]){const a=new Audio(ruta(n));a.volume=v;a.playbackRate=r;a.play().catch(()=>{});return}
  if(audio.state==='suspended')audio.resume();const o=audio.createBufferSource(),g=audio.createGain();o.buffer=SON[n];o.playbackRate.value=r;g.gain.value=v;o.connect(g).connect(audio.destination);o.start()}catch(e){}}
/* Récord de cada modo; el que hubiera de antes era del Clásico */
const records=()=>{const r=lee('stack',{});return typeof r.n==='number'?{clasico:r}:r},record=m=>records()[m]||{n:0,p:0};
const pisos=n=>`${n} ${n===1?'piso':'pisos'}`,barra=t=>`<div class="barra"><button class="ic" id="atras" aria-label="Volver">${IC.atras}</button><h1>${t}</h1><button class="ic" id="son" aria-label="Sonido">${mudo?IC.mudo:IC.son}</button><button class="ic" id="ayuda">Reglas</button></div>`;
const botones=vuelve=>{$('#atras').onclick=vuelve;$('#ayuda').onclick=e=>{e.currentTarget.blur();reglas('stack')};$('#son').onclick=e=>{mudo=!mudo;guarda('mudo',mudo);$('#son').innerHTML=mudo?IC.mudo:IC.son;e.currentTarget.blur()}};
JUEGOS.stack={nombre:'Stack',min:1,max:1,solitario:true,
  reglas:['Apila pisos sin que se te acabe la plataforma. Es para una persona.','<b>Soltar:</b> la pieza va y viene sobre la torre. Suéltala cuando esté encima.','<b>Corte:</b> lo que sobresale se cae, y la siguiente pieza sale de ese tamaño.','<b>Perfecto:</b> si la dejas casi clavada, no pierdes nada.','<b>Racha:</b> desde el quinto perfecto seguido, cada uno hace crecer la plataforma, hasta el tamaño inicial.','<b>Velocidad:</b> sube con los pisos y con la racha. En Ascensión, solo con los pisos.','<b>Final:</b> si la pieza cae fuera de la torre, se acaba la partida.','<b>Turbo:</b> todo va el doble de rápido.','<b>Ascensión:</b> la velocidad sube un 20 % cada 25 pisos.','<b>Rotación:</b> la cámara gira alrededor de la torre.','<b>Contrarreloj:</b> empiezas con 5 segundos y cada perfecto te da 1 más. Al llegar a cero, se acaba.','<b>Controles:</b> toca la pantalla, haz clic o pulsa la barra espaciadora.'],
  marca:()=>{const r=Math.max(0,...Object.values(records()).map(x=>x.n));return r?`Récord: ${pisos(r)}`:'5 modos, 1 jugador'},
  _:{nueva,mueve,suelta,vel,piso,tono,cima,ojo,TAM,VIAJE,MODOS,SON}
};
/* Elegir modo: cada tarjeta enseña su torre */
function retrato(cv,m,n){const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);
  /* la torre crece hasta llenar el alto de la tarjeta; cada pocos pisos se estrecha un poco, como en una partida */
  const k=Math.min(w/5.500,h/4.300),alto=Math.max(5,Math.min(70,Math.floor((h/k-2.900)/ALTO*(m==='ascenso'?.96:.84)))),v={x:w/2-.5*k,y:h/2+(alto*ALTO+.43)/2*k,k,cam:0,...ojo(m==='giro'?.42:0)};
  const b=i=>{const e=Math.floor(i/5+n*.4),l=Math.max(1.500,2-.07*e);return {x:e%2*.07,z:-(e%3)*.05,w:l,d:Math.max(1.500,2-.07*Math.floor(e/2)*2),y:i,c:tono(n*4.400+i)}};
  for(let i=0;i<alto;i++)piso(g,b(i),v);
  const c=b(alto-1),a={...c,z:c.z-(m==='turbo'?.8:1.050),y:alto+.9,c:tono(n*4.400+alto)};if(m==='turbo')for(const q of [3,2,1])piso(g,{...a,z:a.z-q*.2},v,{alfa:.4-q*.1});piso(g,a,v)}
JUEGOS.stack.elige=()=>{
  pon(`${barra('Stack')}<main class="stk-e">${Object.entries(MODOS).map(([m,[n,t,c,ic]])=>`<button class="jg" data-mo="${m}" style="--c:${c}"><canvas></canvas><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic}"/></svg>${n}</b><span>${t}</span><span class="rc">${record(m).n?`Récord: ${pisos(record(m).n)}`:'Sin récord'}</span></button>`).join('')}</main>`,'pstack');
  const cs=[...app.querySelectorAll('[data-mo]')],dib=()=>cs.forEach((b,i)=>retrato(b.firstChild,b.dataset.mo,i)),ro=new ResizeObserver(()=>cs[0].isConnected?dib():ro.disconnect());ro.observe(cs[0].parentNode);dib();
  cs.forEach(b=>b.onclick=()=>{ro.disconnect();JUEGOS.stack.arranca(b.dataset.mo)});botones(()=>{ro.disconnect();inicio()})};
JUEGOS.stack.arranca=modo=>{
  carga();let s=nueva(modo),caen=[],ondas=[],crece=null,cam=0,esc=0,antes=0,raf,fin=0,listo=false,W=0,H=0;
  pon(`${barra('Stack')}
  <main class="stk"><canvas id="st-cv" aria-label="Torre de Stack"></canvas><div class="stk-m" id="st-m"><strong id="st-n" aria-live="off">0</strong><p id="st-r"></p>${modo==='reloj'?'<p id="st-q"></p>':''}<p id="st-t" role="status"></p></div><div class="stk-f" id="st-f" hidden><button class="bt pri gr" id="st-o">Jugar otra vez</button><button class="bt gr" id="st-c">Cambiar de modo</button></div></main>`,'pstack');
  const cv=$('#st-cv'),g=cv.getContext('2d'),caja=cv.parentNode,rec=()=>record(modo),reloj=$('#st-q');
  const mide=()=>{const d=Math.min(2,devicePixelRatio||1);W=caja.clientWidth;H=caja.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
  const dice=(t,x='')=>{const e=$('#st-t');e.innerHTML=t?`<b>${t}</b>${x?`<span>${x}</span>`:''}`:'';if(t)e.animate([{transform:'scale(.9)',opacity:.4},{transform:'scale(1.08)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:300,easing:'ease-out'})};
  const datos=()=>{const r=rec();$('#st-n').textContent=s.n;$('#st-r').textContent=MODOS[modo][0]+(modo==='ascenso'?` · ${100+Math.floor(s.n/25)*20} %`:'')+(r.n?` · Récord: ${r.n}`:'')};
  const otra=()=>{s=nueva(modo);caen=[];ondas=[];crece=null;cam=0;esc=0;fin=0;listo=false;$('#st-f').hidden=true;caja.classList.remove('acabo');datos();dice('')};
  const quieto=()=>document.hidden||dlg.open;
  const acaba=t=>{const v=rec(),nuevo=s.n>v.n;guarda('stack',{...records(),[modo]:{n:Math.max(v.n,s.n),p:Math.max(v.p||0,s.perf)}});fin=.001;toca('gameover');datos();caja.classList.add('acabo');
    dice(nuevo?'¡Nuevo récord!':t,`${s.perf} ${s.perf===1?'perfecto':'perfectos'}`)};
  const pulsa=()=>{if(quieto()||s.fin)return;
    const r=suelta(s);if(r.cae)caen.push({b:r.cae,t:0,dir:r.dir,eje:r.eje});if(r.t==='fuera')return acaba('Fin de la partida');
    toca('brick');
    if(r.t==='perfecto'){toca('streak'+Math.min(s.racha,7));ondas.push({b:r.de,t:0,cr:r.crece});if(r.crece){toca('grow');crece={de:r.de,b:cima(s),t:0,ms:.75/vel(s)}}dice(modo==='reloj'?'¡Perfecto! +1 s':'¡Perfecto!',`Racha de ${s.racha}${r.crece?' · La plataforma crece':''}`)}
    else dice('');datos()};
  function cuadro(t){
    if(!cv.isConnected)return quita();raf=requestAnimationFrame(cuadro);const dt=quieto()?0:Math.min(.25,(t-antes)/1000||0);antes=t;
    const vivo=!s.fin;mueve(s,dt);if(vivo&&s.fin)acaba('Se acabó el tiempo');if(reloj){reloj.textContent=s.queda.toFixed(1).replace('.',',')+' s';reloj.classList.toggle('poco',s.queda<=3)}for(const c of caen)c.t+=dt;caen=caen.filter(c=>c.t<1.8);for(const o of ondas)o.t+=dt;ondas=ondas.filter(o=>o.t<1);if(crece&&(crece.t+=dt)>=crece.ms)crece=null;
    if(fin&&!listo&&(fin+=dt)>1.35){listo=true;$('#st-f').hidden=false;$('#st-o').focus({preventScroll:true})}
    /* encuadre: jugando se ve la cima y por dónde entra la pieza; al acabar, la torre entera */
    const o=ojo(s.ang),gi=modo==='giro',c=cima(s),bajo=innerHeight<=560,arr=bajo?6:$('#st-m').offsetHeight+12,tel=W<=600,ult=s.p[0].y*ALTO;let k,y,obj;
    if(s.fin){obj=ult;let a=1e9,b=-1e9,m=1;for(const q of s.p){const ex=(Math.abs(o.r)*q.w+Math.abs(o.q)*q.d)/2,ez=(Math.abs(o.r)*q.d+Math.abs(o.q)*q.w)/2,h=q.y*ALTO-ult,Z=vz(o,q.x,q.z);a=Math.min(a,(Z-ez)*.47-h);b=Math.max(b,(Z+ez)*.47-h+ALTO);m=Math.max(m,Math.abs(vx(o,q.x,q.z))+ex)}
      const ab=H-(bajo?14:72+Math.min(32,Math.max(16,innerHeight*.03)));k=Math.min(W*.16,H*(bajo?.2:.13),150,(W/2-14)/m,(ab-arr)/(b-a));y=(arr+ab)/2-(a+b)*k/2}
    else{obj=Math.max(0,(c.y-5)*ALTO);const rad=Math.SQRT2*(VIAJE*.8+Math.hypot(c.w,c.d)/2),m=gi?(tel?Math.hypot(TAM,TAM):rad):Math.abs(c.x-c.z)+(c.w+c.d)/2+(tel?0:VIAJE),sube=(s.act.y*ALTO-obj)+.47*(gi?rad:(c.w+c.d)/2+VIAJE-(c.x+c.z));
      k=Math.min(W*(tel?.145:.17),H*(bajo?.14:.125),150,(W/2-12)/m,(H-arr)/(sube+1.35));y=Math.max(H*(tel?.62:.64),arr+sube*k);y=Math.min(y,H-1.3*k)}
    esc=esc?esc+(k-esc)*Math.min(1,dt*6):k;cam+=(obj-cam)*Math.min(1,dt*5);if(!s.fin)cam=Math.max(cam,obj-ALTO);
    const v={x:W/2,y,k:esc,cam,...o};g.clearRect(0,0,W,H);
    for(const q of s.p){if(crece&&q===crece.b){const f=crece.t/crece.ms;piso(g,{...q,w:crece.de.w+(q.w-crece.de.w)*f,d:crece.de.d+(q.d-crece.de.d)*f},v)}else piso(g,q,v)}
    for(const q of caen)piso(g,q.b,v,q);
    for(const o of ondas){const f=1-o.t,z=1+o.t*(o.cr?.55:.12),X=v.x+vx(v,o.b.x,o.b.z)*v.k,Y=v.y+vz(v,o.b.x,o.b.z)*v.k*.47-(o.b.y*ALTO-v.cam)*v.k,w=o.b.w/2*z,d=o.b.d/2*z;g.save();g.beginPath();[[-w,-d],[w,-d],[w,d],[-w,d]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X+vx(v,a,b)*v.k,Y+vz(v,a,b)*v.k*.47));g.closePath();g.strokeStyle=`rgba(190,255,255,${f})`;g.lineWidth=3;g.shadowColor='#00f0ff';g.shadowBlur=14*f;g.stroke();g.shadowBlur=0;g.fillStyle=`rgba(190,255,255,${f})`;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,l=o.t*60+18;g.fillRect(X+Math.cos(a)*l,Y+Math.sin(a)*l*.5-o.t*25,3,3)}g.restore()}
    if(!s.fin)piso(g,s.act,v)}
  const tecla=e=>{if(e.key!==' '||dlg.open||e.target.closest&&e.target.closest('button'))return;e.preventDefault();if(!e.repeat)pulsa()};
  const quita=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',tecla);ro.disconnect()};
  caja.onpointerdown=e=>{if(!e.isPrimary||e.button||e.target.closest('button'))return;e.preventDefault();if(document.activeElement)document.activeElement.blur();pulsa()};
  const vuelve=()=>{quita();JUEGOS.stack.elige()};$('#st-o').onclick=otra;$('#st-c').onclick=vuelve;botones(vuelve);
  addEventListener('keydown',tecla);const ro=new ResizeObserver(mide);ro.observe(caja);mide();datos();raf=requestAnimationFrame(cuadro);JUEGOS.stack._.s=()=>s;JUEGOS.stack._.pulsa=pulsa;
};
}
