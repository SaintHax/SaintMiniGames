{
/* Stack: el modo Clásico de SaintStack, solo el juego. La torre vive en un plano (x, z) y sube por niveles.
   Cada piso guarda su centro (x, z), su tamaño (w en x, d en z), el nivel y el color. */
const TAM=2,VIAJE=7/3,ALTO=.22,MARGEN=.09,CRECE=.2; // tamaño inicial, recorrido, grosor, margen del perfecto y lo que crece la plataforma
const tono=i=>{const h=(185+i*17)%360,a=.76*Math.min(.59,.41);return '#'+[0,8,4].map(o=>{const p=(o+h/30)%12;return Math.round(255*(.59-a*Math.max(-1,Math.min(p-3,9-p,1)))).toString(16).padStart(2,'0')}).join('')};
const cima=s=>s.p[s.p.length-1],vel=s=>1.5*(1+s.n/180+s.racha/30);
function saca(s){const c=cima(s);s.act={...c,y:c.y+1,c:tono(s.n+5)};s.f=-1;s.dir=1;s.act[s.eje]=c[s.eje]-VIAJE}
function nueva(){const s={p:rango(5).map(i=>({x:0,z:0,w:TAM,d:TAM,y:i,c:tono(i)})),n:0,racha:0,perf:0,eje:'z',fin:false};saca(s);return s}
function mueve(s,dt){if(s.fin)return;s.f+=s.dir*dt*vel(s);while(s.f>1||s.f<-1){if(s.f>1){s.f=2-s.f;s.dir=-1}else{s.f=-2-s.f;s.dir=1}}s.act[s.eje]=cima(s)[s.eje]+s.f*VIAJE}
/* Suelta la pieza. Devuelve lo que ha pasado: {t:'fuera'|'corte'|'perfecto', cae, de, crece} */
function suelta(s){
  const c=cima(s),a=s.act,e=s.eje,m=e==='x'?'w':'d',dif=a[e]-c[e],queda=c[m]-Math.abs(dif),r={eje:e,dir:Math.sign(dif)};
  if(Math.abs(dif)<MARGEN){r.t='perfecto';a[e]=c[e];s.racha++;s.perf++;r.de={...a};
    if(s.racha>=5&&Math.min(a.w,a.d)<TAM-1e-5){a.w=Math.min(TAM,a.w+CRECE);a.d=Math.min(TAM,a.d+CRECE);r.crece=true}}
  else if(queda<=0){s.fin=true;return {...r,t:'fuera',cae:{...a}}}
  else{r.t='corte';s.racha=0;r.cae={...a,[m]:Math.abs(dif),[e]:c[e]+r.dir*(c[m]+Math.abs(dif))/2};a[m]=queda;a[e]=c[e]+dif/2}
  s.p.push({...a});if(s.p.length>35)s.p.shift();s.n++;s.eje=e==='x'?'z':'x';saca(s);return r}
/* ---------- Dibujo ---------- */
const osc=(c,k)=>'#'+c.match(/[a-f0-9]{2}/gi).map(v=>Math.round(parseInt(v,16)*k).toString(16).padStart(2,'0')).join('');
/* v: {x, y, k, cam}. caida: tiempo que lleva cayendo un trozo, con su eje y sentido */
function piso(g,b,v,caida){
  const t=caida?caida.t:0,gi=t*(caida?caida.dir:0)*1.8,co=Math.cos(gi),se=Math.sin(gi),px=b.x+(caida&&caida.eje==='x'?t*caida.dir*1.4:0),pz=b.z+(caida&&caida.eje==='z'?t*caida.dir*1.4:0),el=b.y*ALTO-v.cam-(t*t*5-t*.3);
  const pt=(x,z,ab)=>{const rx=x*co-z*se,rz=x*se+z*co,X=px+rx,Z=pz+rz;return [v.x+(X-Z)*v.k,v.y+(X+Z)*v.k*.47-(el+Math.sin(t*2.4)*rx-ab)*v.k]},w=b.w/2,d=b.d/2,E=[[-w,-d],[w,-d],[w,d],[-w,d]],T=E.map(([x,z])=>pt(x,z,0)),B=E.map(([x,z])=>pt(x,z,ALTO));
  const cara=(l,c)=>{g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=c;g.lineWidth=.8;g.stroke()};
  g.save();g.lineJoin='round';g.globalAlpha=Math.min(1,Math.max(0,(1.8-t)/.3));
  for(let i=0;i<4;i++){const j=(i+1)%4;if(T[j][0]<T[i][0])cara([T[i],T[j],B[j],B[i]],osc(b.c,T[j][1]>T[i][1]?.52:.72))}
  cara(T,b.c);g.strokeStyle='#ffffff38';g.lineWidth=1;g.stroke();g.restore()}
JUEGOS.stack={nombre:'Stack',min:1,max:1,solitario:true,
  reglas:['Apila pisos sin que se te acabe la plataforma. Es para una persona.','<b>Soltar:</b> la pieza va y viene sobre la torre. Suéltala cuando esté encima.','<b>Corte:</b> lo que sobresale se cae, y la siguiente pieza sale de ese tamaño.','<b>Perfecto:</b> si la dejas casi clavada, no pierdes nada.','<b>Racha:</b> desde el quinto perfecto seguido, cada uno hace crecer la plataforma, hasta el tamaño inicial.','<b>Velocidad:</b> sube con los pisos y con la racha.','<b>Final:</b> si la pieza cae fuera de la torre, se acaba la partida.','<b>Controles:</b> toca la pantalla, haz clic o pulsa la barra espaciadora.'],
  marca:()=>{const r=lee('stack',{n:0}).n;return r?`Récord: ${r} ${r===1?'piso':'pisos'}`:'1 jugador'},
  _:{nueva,mueve,suelta,vel,piso,tono,cima,TAM,VIAJE}
};
JUEGOS.stack.elige=()=>{
  let s=nueva(),caen=[],ondas=[],crece=null,cam=0,esc=0,antes=0,raf,fin=0,listo=false,W=0,H=0;
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Volver">${IC.atras}</button><h1>Stack</h1><button class="ic" id="son" aria-label="Sonido">${mudo?IC.mudo:IC.son}</button><button class="ic" id="ayuda">Reglas</button></div>
  <main class="stk"><canvas id="st-cv" aria-label="Torre de Stack"></canvas><div class="stk-m" id="st-m"><strong id="st-n" aria-live="off">0</strong><p id="st-r"></p><p id="st-t" role="status"></p></div><div class="stk-f" id="st-f" hidden><button class="bt pri gr" id="st-o">Jugar otra vez</button></div></main>`,'pstack');
  const cv=$('#st-cv'),g=cv.getContext('2d'),caja=cv.parentNode,rec=()=>lee('stack',{n:0,p:0});
  const mide=()=>{const d=Math.min(2,devicePixelRatio||1);W=caja.clientWidth;H=caja.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
  const dice=(t,x='')=>{const e=$('#st-t');e.innerHTML=t?`<b>${t}</b>${x?`<span>${x}</span>`:''}`:'';if(t)e.animate([{transform:'scale(.9)',opacity:.4},{transform:'scale(1.08)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:300,easing:'ease-out'})};
  const datos=()=>{const r=rec();$('#st-n').textContent=s.n;$('#st-r').textContent=r.n?`Récord: ${r.n}`:''};
  const otra=()=>{s=nueva();caen=[];ondas=[];crece=null;cam=0;esc=0;fin=0;listo=false;$('#st-f').hidden=true;caja.classList.remove('acabo');datos();dice('')};
  const quieto=()=>document.hidden||dlg.open;
  const toca=()=>{if(quieto())return;if(s.fin){if(listo)otra();return}
    const r=suelta(s);if(r.cae)caen.push({b:r.cae,t:0,dir:r.dir,eje:r.eje});
    if(r.t==='fuera'){const v=rec(),nuevo=s.n>v.n;guarda('stack',{n:Math.max(v.n,s.n),p:Math.max(v.p||0,s.perf)});fin=.001;suena(nuevo?'gana':'pierde');datos();caja.classList.add('acabo');
      dice(nuevo?'¡Nuevo récord!':'Fin de la partida',`${s.perf} ${s.perf===1?'perfecto':'perfectos'}`);return}
    if(r.t==='perfecto'){ondas.push({b:r.de,t:0,cr:r.crece});if(r.crece)crece={de:r.de,b:cima(s),t:0,ms:.75/vel(s)};{const f=523*2**([0,2,4,7,9,12,14,16][Math.min(s.racha,8)-1]/12);suena([[f,0,.12],[f*1.5,.05,.2]])};dice('¡Perfecto!',s.racha>1?`Racha de ${s.racha}${r.crece?' · La plataforma crece':''}`:'')}
    else{suena('pon');dice('')}datos()};
  function cuadro(t){
    if(!cv.isConnected)return quita();raf=requestAnimationFrame(cuadro);const dt=quieto()?0:Math.min(.1,(t-antes)/1000||0);antes=t;
    mueve(s,dt);for(const c of caen)c.t+=dt;caen=caen.filter(c=>c.t<1.8);for(const o of ondas)o.t+=dt;ondas=ondas.filter(o=>o.t<1);if(crece&&(crece.t+=dt)>=crece.ms)crece=null;
    if(fin&&!listo&&(fin+=dt)>.9){listo=true;$('#st-f').hidden=false;$('#st-o').focus({preventScroll:true})}
    /* encuadre: jugando se ve la cima y por dónde entra la pieza; al acabar, la torre entera */
    const c=cima(s),bajo=innerHeight<=560,arr=bajo?6:$('#st-m').offsetHeight+12,tel=W<=600,ult=s.p[0].y*ALTO;let k,y,obj;
    if(s.fin){obj=ult;let a=1e9,b=-1e9,m=1;for(const q of s.p){const e=(q.w+q.d)/2,h=q.y*ALTO-ult;a=Math.min(a,(q.x+q.z-e)*.47-h);b=Math.max(b,(q.x+q.z+e)*.47-h+ALTO);m=Math.max(m,Math.abs(q.x-q.z)+e)}
      const ab=H-(bajo?14:72+Math.min(32,Math.max(16,innerHeight*.03)));k=Math.min(W*.16,H*(bajo?.2:.13),150,(W/2-14)/m,(ab-arr)/(b-a));y=(arr+ab)/2-(a+b)*k/2}
    else{obj=Math.max(0,(c.y-5)*ALTO);const m=Math.abs(c.x-c.z)+(c.w+c.d)/2+(tel?0:VIAJE),sube=(s.act.y*ALTO-obj)+.47*((c.w+c.d)/2+VIAJE-(c.x+c.z));
      k=Math.min(W*(tel?.145:.17),H*(bajo?.14:.125),150,(W/2-12)/m,(H-arr)/(sube+1.35));y=Math.max(H*(tel?.62:.64),arr+sube*k);y=Math.min(y,H-1.3*k)}
    esc=esc?esc+(k-esc)*Math.min(1,dt*6):k;cam+=(obj-cam)*Math.min(1,dt*5);if(!s.fin)cam=Math.max(cam,obj-ALTO);
    const v={x:W/2,y,k:esc,cam};g.clearRect(0,0,W,H);
    for(const q of s.p){if(crece&&q===crece.b){const f=crece.t/crece.ms;piso(g,{...q,w:crece.de.w+(q.w-crece.de.w)*f,d:crece.de.d+(q.d-crece.de.d)*f},v)}else piso(g,q,v)}
    for(const q of caen)piso(g,q.b,v,q);
    for(const o of ondas){const f=1-o.t,z=1+o.t*(o.cr?.55:.12),X=v.x+(o.b.x-o.b.z)*v.k,Y=v.y+(o.b.x+o.b.z)*v.k*.47-(o.b.y*ALTO-v.cam)*v.k,w=o.b.w/2*z,d=o.b.d/2*z;g.save();g.beginPath();[[-w,-d],[w,-d],[w,d],[-w,d]].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](X+(a-b)*v.k,Y+(a+b)*v.k*.47));g.closePath();g.strokeStyle=`rgba(190,255,255,${f})`;g.lineWidth=3;g.shadowColor='#00f0ff';g.shadowBlur=14*f;g.stroke();g.restore()}
    if(!s.fin)piso(g,s.act,v)}
  const tecla=e=>{if(e.key!==' '||dlg.open||e.target.closest&&e.target.closest('.barra button,#st-o'))return;e.preventDefault();if(!e.repeat)toca()};
  const quita=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',tecla);ro.disconnect()};
  caja.onpointerdown=e=>{if(!e.isPrimary||e.button||e.target.closest('button'))return;e.preventDefault();if(document.activeElement)document.activeElement.blur();if(!s.fin)toca()};
  $('#st-o').onclick=otra;$('#atras').onclick=()=>{quita();inicio()};$('#ayuda').onclick=e=>{e.currentTarget.blur();reglas('stack')};
  $('#son').onclick=e=>{mudo=!mudo;guarda('mudo',mudo);$('#son').innerHTML=mudo?IC.mudo:IC.son;e.currentTarget.blur()};
  addEventListener('keydown',tecla);const ro=new ResizeObserver(mide);ro.observe(caja);mide();datos();raf=requestAnimationFrame(cuadro);JUEGOS.stack._.s=()=>s;JUEGOS.stack._.toca=toca;
};
}
