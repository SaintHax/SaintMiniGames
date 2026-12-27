{
/* Bola 8. Mesa de 200x100. La simulación solo usa + - * / y raíz cuadrada, así que da
   exactamente el mismo resultado en todos los navegadores: online basta con enviar el golpe. */
const W=200,H=100,R=2.5,DT=1/240,VMAX=310,SQ=2; // el saque se tira con más fuerza
const TRON=[[-1.5,-1.5,4.9],[100,-3.2,4.3],[201.5,-1.5,4.9],[-1.5,101.5,4.9],[100,103.2,4.3],[201.5,101.5,4.9]];
const BANDA=(()=>{const r=[],a=(x1,y1,x2,y2)=>{for(const [fx,fy] of [[0,0],[1,0],[0,1],[1,1]])r.push([fx?W-x1:x1,fy?H-y1:y1,fx?W-x2:x2,fy?H-y2:y2])};
  a(7,0,94.5,0);a(7,0,3.5,-4);a(94.5,0,96,-4);a(0,7,0,50);a(0,7,-4,3.5);return r})();
const COL=['#f4f5ff','#ffc51f','#2f7dff','#ff3b5c','#8f5bff','#ff8a2b','#1fc97e','#b3264a','#17161f'];
const color=i=>COL[i>8?i-8:i],grupo=i=>i<8?0:1,NG=['lisas','rayadas'];
function nueva(b,vx,vy,e,l){const n=16,o={l:l||0,x:[],y:[],vx:Array(n).fill(0),vy:Array(n).fill(0),on:[],meti:[],tron:{},prim:0,primx:0,cruza:0,banda:0,rb:{},e,pasos:0,gol:0};
  b.forEach((q,i)=>{o.on[i]=!!q;o.x[i]=q?q[0]:0;o.y[i]=q?q[1]:0});o.vx[0]=vx;o.vy[0]=vy;return o}
function paso(o){
  const {x,y,vx,vy,on}=o;let hay=false;o.gol=0;
  for(let i=0;i<16;i++){if(!on[i]||(!vx[i]&&!vy[i]))continue;
    const v=Math.sqrt(vx[i]*vx[i]+vy[i]*vy[i]),q=v-(34+v*.2)*DT;if(q<=0){vx[i]=vy[i]=0;continue}
    hay=true;vx[i]*=q/v;vy[i]*=q/v;x[i]+=vx[i]*DT;y[i]+=vy[i]*DT;
    if(x[i]<R+.5||x[i]>W-R-.5||y[i]<R+.5||y[i]>H-R-.5){
      for(let k=0;k<6;k++){const [a,b,c]=TRON[k],dx=x[i]-a,dy=y[i]-b;if(dx*dx+dy*dy<c*c){on[i]=false;vx[i]=vy[i]=0;o.meti.push(i);o.tron[i]=k;break}}
      if(!on[i])continue;
      for(const [a,b,c,d] of BANDA){const ex=c-a,ey=d-b;let t=((x[i]-a)*ex+(y[i]-b)*ey)/(ex*ex+ey*ey);t=t<0?0:t>1?1:t;
        const nx=x[i]-a-ex*t,ny=y[i]-b-ey*t,l=Math.sqrt(nx*nx+ny*ny);if(l>=R||!l)continue;
        x[i]+=nx/l*(R-l);y[i]+=ny/l*(R-l);const vn=(vx[i]*nx+vy[i]*ny)/l;
        if(vn<0){if(i)o.rb[i]=1;if(o.prim)o.banda=1;vx[i]-=1.76*vn*nx/l;vy[i]-=1.76*vn*ny/l;if(!i&&o.l){const q=-vn*o.l*.55;vx[0]+=q*ny/l;vy[0]-=q*nx/l;o.l*=.6}if(-vn>o.gol)o.gol=-vn}}
      if(x[i]<-7||x[i]>W+7||y[i]<-7||y[i]>H+7){on[i]=false;vx[i]=vy[i]=0;o.meti.push(i)}
    }}
  for(let i=0;i<15;i++)if(on[i])for(let j=i+1;j<16;j++){if(!on[j]||(!vx[i]&&!vy[i]&&!vx[j]&&!vy[j]))continue;
    const dx=x[j]-x[i],dy=y[j]-y[i],d2=dx*dx+dy*dy;if(d2>=4*R*R||!d2)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,s=(2*R-d)/2;x[i]-=nx*s;y[i]-=ny*s;x[j]+=nx*s;y[j]+=ny*s;
    const vn=(vx[i]-vx[j])*nx+(vy[i]-vy[j])*ny;if(vn<=0)continue;hay=true;if(vn>o.gol)o.gol=vn;
    const u=vx[0],w=vy[0],k=vn*.98;vx[i]-=k*nx;vy[i]-=k*ny;vx[j]+=k*nx;vy[j]+=k*ny;
    if(i===0&&!o.prim){o.prim=j;o.primx=x[j];vx[0]+=u*o.e*.5;vy[0]+=w*o.e*.5}}
  if(!o.prim&&x[0]>50)o.cruza=1;
  o.pasos++;return hay&&o.pasos<6000;
}
const corre=(b,vx,vy,e,l)=>{const o=nueva(b,vx,vy,e,l);while(paso(o));return o};
const libre=(b,x,y,saque)=>x>=R+.3&&x<=(saque?50:W-R-.3)&&y>=R+.3&&y<=H-R-.3&&b.every((q,i)=>!i||!q||(q[0]-x)**2+(q[1]-y)**2>4.05*R*R);
const hueco=(b,x0,y)=>{for(let d=0;d<150;d++)for(const s of [1,-1]){const x=x0+s*d;if(libre(b,x,y))return [x,y]}return [x0,y]};
const quedan=(b,g)=>rango(16).filter(i=>i&&i!==8&&b[i]&&grupo(i)===g).length;
const legal=(s,p)=>rango(16).filter(i=>i&&s.b[i]&&(s.g[p]===null?i!==8||[0,1].some(g=>!quedan(s.b,g)):quedan(s.b,s.g[p])?i!==8&&grupo(i)===s.g[p]:i===8)); // a qué bolas puede dar primero
const cantar=(s,p)=>!s.rot&&(s.canta===2||(s.canta===1&&legal(s,p).includes(8))); // ¿hay que señalar tronera?
function resultado(s,p,o,m){ // qué pasa con el tiro según las reglas de la WPA
  const r={falta:'',gana:-1,sigue:false,g:s.g[p]},v=legal(s,p),mete=o.meti.filter(i=>i&&i!==8),can=cantar(s,p),bien=i=>!can||o.tron[i]===m.c;
  if(o.meti.includes(0))r.falta='mete la blanca';else if(!o.prim)r.falta='no toca ninguna bola';
  else if(!s.rot&&!v.includes(o.prim))r.falta='toca antes una bola que no es suya';
  else if(s.cab&&!o.cruza&&o.primx<=50)r.falta='no saca la blanca de la zona de saque';
  else if(!s.rot&&!o.banda&&!o.meti.length)r.falta='no lleva ninguna bola a banda';
  if(o.meti.includes(8)&&!s.rot)r.gana=!r.falta&&v.includes(8)&&bien(8)?p:1-p;
  if(!r.falta){if(s.rot)r.sigue=o.meti.length>0;else if(r.g===null){const b=mete.find(bien);if(b){r.g=grupo(b);r.sigue=true}}else r.sigue=mete.some(i=>grupo(i)===r.g&&bien(i))}
  r.tarde=can&&mete.length>0&&!r.sigue;return r;
}
function triangulo(){ // la negra en el centro de la tercera fila; en las esquinas, una lisa y una rayada
  const b=Array(16).fill(null);b[0]=[50,50];
  const todas=baraja(rango(16).filter(i=>i&&i!==8)),li=todas.filter(i=>i<8),ra=todas.filter(i=>i>8),e=baraja([li.pop(),ra.pop()]),re=baraja([...li,...ra]);
  let k=0;for(let f=0;f<5;f++)for(let c=0;c<=f;c++,k++)b[k===4?8:k===10?e[0]:k===14?e[1]:re.pop()]=[145+f*(R*1.745),50+(c-f/2)*(2*R+.06)];
  return b}
const saca=(s,p)=>{s.b=triangulo();s.t=p;s.mano=s.cab=s.rot=true;s.g=[null,null];s.elec=null};
const TELE={sigue:'Jugar la mesa como está',mano:'Blanca en mano en la zona de saque',otra:'Colocar las bolas y sacar yo',otraEl:'Colocar las bolas y que saque el rival'};
JUEGOS.billar={nombre:'Billar',min:2,max:2,
  ops:[{k:'canta',t:'Señalar la tronera',v:[[2,'En todos los tiros'],[1,'Solo con la negra'],[0,'No hace falta']],d:2},{k:'guia',t:'Guía de puntería',v:[[1,'Con guía'],[0,'Sin guía']],d:1}],
  reglas:['Bola 8 con el reglamento mundial (WPA). Tras el saque, la mesa está <b>abierta</b>: la primera bola que alguien meta bien decide su grupo, <b>lisas</b> (1 a 7) o <b>rayadas</b> (9 a 15).','Si metes una de las tuyas en la tronera señalada, sigues tirando. Sin bolas de tu grupo, mete la <b>negra</b> y ganas.','<b>Señalar la tronera:</b> el juego marca la más probable. Toca otra para cambiarla. Una bola que entra en otra tronera se queda dentro, pero pierdes el turno.','<b>Pierdes la partida</b> si metes la negra antes de tiempo, en otra tronera o haciendo falta.','<b>Falta:</b> meter la blanca, no tocar ninguna bola, tocar primero una que no es tuya o que ninguna llegue a banda ni entre. El rival coloca la blanca donde quiera.','<b>Saque:</b> debe entrar una bola o llegar cuatro a banda. Si no, el rival elige si juega así o se repite. Si entra la negra, quien saca elige si la recoloca o repite. Con falta en el saque, la blanca se coloca en la zona de saque.','<b>En móvil:</b> arrastra por la mesa para girar el taco, o toca un punto para apuntar ahí. Afina con la rueda de la derecha. Baja el taco de la izquierda para dar fuerza y suéltalo para tirar. Si lo devuelves arriba, no tira.','<b>En ordenador:</b> apunta con el ratón, pulsa sobre la mesa, tira hacia atrás y suelta. La rueda del ratón afina y Escape cancela. Con teclado: flechas a los lados para girar, y mantén y suelta la barra espaciadora para tirar.','<b>Efecto:</b> toca la bola blanca de la derecha y elige dónde le pega el taco. Arriba, corre; abajo, retrocede; a los lados, cambia la salida de las bandas. Con la blanca en mano, arrástrala para colocarla.'],
  crea(n,o,ini){const s={guia:o.guia,canta:o.canta,msg:`Saca {${ini%2}}`};saca(s,ini%2);return s},
  turnos:s=>[s.t],jugadas:s=>(s.elec||[]).map(k=>({k})),
  vale:(s,p,m)=>!m?false:s.elec?s.elec.includes(m.k):(m.c===undefined||[0,1,2,3,4,5].includes(m.c))&&['dx','dy','f','e'].every(k=>Number.isFinite(m[k]))&&m.dx*m.dx+m.dy*m.dy>1e-6&&m.f>=.04&&m.f<=1&&Math.abs(m.e)<=1&&(m.l===undefined||(Number.isFinite(m.l)&&Math.abs(m.l)<=1))&&(m.x===undefined||(s.mano&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&libre(s.b,m.x,m.y,s.cab))),
  aplica(s,p,m){
    if(s.elec){const q=m.k;s.elec=null;s.msg='';if(q==='otra'){saca(s,p);s.msg=`Se repite el saque: saca {${p}}`}else if(q==='otraEl'){saca(s,1-p);s.msg=`Se repite el saque: saca {${1-p}}`}else if(q==='mano'){s.mano=s.cab=true;s.b[0]=hueco(s.b,40,50)}return}
    if(m.x!==undefined)s.b[0]=[m.x,m.y];
    const l=Math.sqrt(m.dx*m.dx+m.dy*m.dy),v=VMAX*m.f*(s.rot?SQ:1),vx=m.dx/l*v,vy=m.dy/l*v,o=corre(s.b,vx,vy,m.e,m.l),r=resultado(s,p,o,m);
    s.tiro={n:((s.tiro&&s.tiro.n)||0)+1,b:s.b,vx,vy,e:m.e,l:m.l||0,p,ms:Math.round(o.pasos*DT*1000)+650};
    s.b=rango(16).map(i=>o.on[i]?[o.x[i],o.y[i]]:null);
    const mete=o.meti.filter(i=>i&&i!==8),rot=s.rot,negra=o.meti.includes(8);s.rot=s.mano=s.cab=false;
    if(!s.b[0])s.b[0]=hueco(s.b,rot?40:50,50);
    if(r.gana>=0){s.msg=r.gana===p?`{${p}} mete la negra`:`{${p}} mete la negra ${r.falta?'con falta':legal({...s,b:s.tiro.b},p).includes(8)?'en otra tronera':'antes de tiempo'}`;s.over={g:[r.gana]};return}
    if(!s.b[8])s.b[8]=hueco(s.b,145,50);
    if(rot){
      if(r.falta){s.t=1-p;s.msg=`Falta en el saque: {${p}} ${r.falta}`;if(negra)s.elec=['mano','otra'];else if(o.meti.includes(0)){s.mano=s.cab=true}else s.elec=['sigue','mano'];return}
      if(negra){s.msg=`{${p}} mete la negra en el saque. Vuelve a la mesa`;s.elec=['sigue','otra'];return}
      if(!mete.length&&Object.keys(o.rb).length<4){s.t=1-p;s.msg='Saque no válido: ni entra una bola ni llegan cuatro a banda';s.elec=['sigue','otra','otraEl'];return}
    }
    s.msg=mete.length?`{${p}} mete ${mete.length===1?'la '+mete[0]:mete.length+' bolas'}`:`{${p}} no mete ninguna`;
    if(r.falta){s.msg=`Falta: {${p}} ${r.falta}. Blanca en mano para {${1-p}}`;s.mano=true;s.t=1-p;return}
    if(r.tarde)s.msg+=', pero no en la tronera señalada';
    if(!rot&&s.g[p]===null&&r.g!==null){s.g[p]=r.g;s.g[1-p]=1-r.g;s.msg+=`. Va con las ${NG[r.g]}`}
    if(!r.sigue)s.t=1-p;
    if(s.g[s.t]!==null&&!quedan(s.b,s.g[s.t]))s.msg+=`. {${s.t}} ya va a por la negra`},
  ia(s,p,nv){
    const ruido=[.045,.014,.0035][nv],gira=(dx,dy,a)=>[dx-dy*a,dy+dx*a],gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
    if(s.elec)return {k:s.elec.includes('sigue')?'sigue':'mano'};
    if(s.rot){const y=50+(azar(2)?1:-1)*(8+azar(6)),x=46,d=gira(145-x,50-y,gauss()*ruido*.4);return {x,y,dx:d[0],dy:d[1],f:1,e:0}}
    const v=legal(s,p),cam=(x,y,x2,y2,ex)=>{const dx=x2-x,dy=y2-y,l2=dx*dx+dy*dy;return s.b.every((q,i)=>{if(!q||!i||ex.includes(i))return true;const t=Math.max(0,Math.min(1,((q[0]-x)*dx+(q[1]-y)*dy)/l2)),a=q[0]-x-dx*t,b=q[1]-y-dy*t;return a*a+b*b>4*R*R*.98})};
    let c=[];
    for(const i of v)for(const [k,[tx0,ty0]] of TRON.entries()){const tx=k===1||k===4?tx0:tx0<50?1.5:198.5,ty=k===1?0:k===4?100:ty0<50?1.5:98.5;
      const [bx,by]=s.b[i],dx=tx-bx,dy=ty-by,d=Math.hypot(dx,dy);if(d<1||!cam(bx,by,tx,ty,[i]))continue;if((k===1||k===4)&&Math.abs(dy)/d<.42)continue;
      const gx=bx-dx/d*2*R,gy=by-dy/d*2*R,pos=[];
      if(s.mano)for(const dist of [16,26,38]){const x=gx-dx/d*dist,y=gy-dy/d*dist;if(libre(s.b,x,y,s.cab)&&(!s.cab||bx>50))pos.push([x,y])}else pos.push(s.b[0]);
      for(const [x,y] of pos){const ax=gx-x,ay=gy-y,l=Math.hypot(ax,ay);if(l<.5)continue;const cos=(ax*dx+ay*dy)/(l*d);if(cos<.24||!cam(x,y,gx,gy,[i]))continue;
        c.push({c:k,x,y,dx:ax/l,dy:ay/l,f:Math.min(.95,.16+(d/cos+l*.7)/330),e:0,q:cos*2.2-(d+l*.6)/190})}}
    c.sort((a,b)=>b.q-a.q);
    const prueba=m=>{const b=s.b.slice();if(s.mano)b[0]=[m.x,m.y];const o=corre(b,m.dx*VMAX*m.f,m.dy*VMAX*m.f,m.e),r=resultado({...s,b},p,o,m);
      let n=r.gana===p?100:r.gana>=0?-100:r.falta?-12:r.sigue?10:0;if(r.sigue){const z=[o.x[0],o.y[0]];n+=v.some(i=>o.on[i]&&Math.hypot(o.x[i]-z[0],o.y[i]-z[1])<60)?1:0}return n};
    if(nv&&c.length){const l=c.slice(0,nv===2?7:3).flatMap(m=>nv===2?[m,{...m,e:-.5},{...m,f:Math.min(1,m.f*1.25)}]:[m]);const x=l.map(m=>[m,prueba(m)+m.q]).sort((a,b)=>b[1]-a[1])[0];c=x[1]>-8?[x[0]]:[]}
    let m=c[0];
    if(!m){ // sin tiro claro: busca al menos un golpe legal
      let mj=-1e9;const z=s.b[0];for(let k=0;k<(nv?36:10);k++){const i=elige(v),q=s.b[i],a=k<v.length*2?0:gauss()*3.2,d=k<v.length*2?[q[0]-z[0]+gauss()*3,q[1]-z[1]+gauss()*3]:gira(q[0]-z[0],q[1]-z[1],a),h=Math.hypot(...d)||1,t={x:z[0],y:z[1],dx:d[0]/h,dy:d[1]/h,f:.3+Math.random()*.4,e:0,c:azar(6)},n=prueba(t);if(n>mj){mj=n;m=t}}}
    const d=gira(m.dx,m.dy,gauss()*ruido),r={dx:d[0],dy:d[1],f:Math.max(.05,Math.min(1,m.f*(1+gauss()*ruido*3))),e:m.e};if(m.c!==undefined)r.c=m.c;if(s.mano&&libre(s.b,m.x,m.y,s.cab)){r.x=m.x;r.y=m.y}return r},
  info:(s,p)=>s.g[p]===null?'Sin grupo':quedan(s.b,s.g[p])?`${NG[s.g[p]][0].toUpperCase()+NG[s.g[p]].slice(1)}, ${quedan(s.b,s.g[p])===1?'queda 1':'quedan '+quedan(s.b,s.g[p])}`:'A por la negra',
  bajo:(s,p)=>s.g[p]===null?'':`<span class="bolitas">${rango(16).filter(i=>i&&i!==8&&grupo(i)===s.g[p]).map(i=>`<i class="${s.b[i]?'':'no'}" style="--b:${color(i)}">${i}</i>`).join('')}</span>`,
  pinta:()=>`<div class="fisica bi"><div class="fz" id="bi-fz" role="slider" tabindex="0" aria-label="Fuerza" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="via"></i><i class="palo"></i><b id="bi-n">Fuerza</b></div>
    <div class="bi-m"><canvas class="lienzo" aria-label="Mesa de billar"></canvas><div class="elec" id="bi-el"></div></div>
    <div class="bi-d"><button class="efe" id="bi-e" aria-label="Efecto" aria-expanded="false"><i></i></button><div class="rueda" id="bi-r" role="slider" tabindex="0" aria-label="Afinar puntería" aria-orientation="vertical" aria-valuenow="0"></div></div>
    <div class="efgr" id="bi-eg" hidden><div class="bola" id="bi-b"><i></i></div><button class="bt" id="bi-c">Centrar</button></div></div>`,
  vivo(mesa,s,yo,u,nuevo){
    if(!V||V.cv!==mesa.querySelector('canvas'))V=monta(mesa);
    V.s=s;V.yo=yo;V.puede=u.puede&&!nuevo&&!s.elec;V.cm=false;const el=mesa.querySelector('#bi-el');el.innerHTML=u.puede&&s.elec&&!nuevo?`<p>¿Qué prefieres?</p>${s.elec.map(k=>`<button class="bt" ${dm({k})}>${k==='sigue'&&s.t===s.tiro.p?'Recolocar la negra y seguir':TELE[k]}</button>`).join('')}`:'';el.hidden=!el.innerHTML;mesa.querySelector('.bi').classList.toggle('no',!V.puede);mesa.querySelector('#bi-e').disabled=!V.puede;V.limpia(nuevo);
    if(nuevo){V.o=nueva(s.tiro.b,s.tiro.vx,s.tiro.vy,s.tiro.e,s.tiro.l);V.t0=performance.now()+330;V.hechos=0;V.dir=norma(s.tiro.vx,s.tiro.vy)}
    else{V.o=null;V.pos=null;if(V.puede){const v=legal(s,Math.max(0,yo)),z=s.b[0],c=s.rot?[145,50]:v.map(i=>s.b[i]).sort((a,b)=>Math.hypot(a[0]-z[0],a[1]-z[1])-Math.hypot(b[0]-z[0],b[1]-z[1]))[0];if(c)V.dir=norma(c[0]-z[0],c[1]-z[1]);if(s.mano)V.pos=z.slice()}}
    V.pide()}
};
const norma=(x,y)=>{const l=Math.hypot(x,y)||1;return [x/l,y/l]};
/* ---------- Dibujo ---------- */
let V=null;const NUM={};
function numero(i){if(NUM[i])return NUM[i];const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d');g.font='800 '+(i>9?25:30)+'px Segoe UI,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i,20,22);const d=g.getImageData(0,0,40,40).data;return NUM[i]=rango(1600).map(k=>d[k*4+3]/255)}
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
/* Bola esférica de verdad: P es el polo del número y U el eje de la franja, y giran al rodar. */
function esfera(B,i,d){
  const c=B.c||(B.c=document.createElement('canvas'));if(c.width!==d)c.width=c.height=d;const g=c.getContext('2d'),im=g.createImageData(d,d),r=d/2-1,C=rgb(color(i)),{P,U}=B,Q=[P[1]*U[2]-P[2]*U[1],P[2]*U[0]-P[0]*U[2],P[0]*U[1]-P[1]*U[0]],T=i?numero(i):null;
  for(let y=0;y<d;y++)for(let x=0;x<d;x++){const nx=(x+.5-d/2)/r,ny=(y+.5-d/2)/r,q=nx*nx+ny*ny;if(q>1.12)continue;const nz=Math.sqrt(Math.max(0,1-q));
    const a=nx*P[0]+ny*P[1]+nz*P[2],b=nx*U[0]+ny*U[1]+nz*U[2],e=nx*Q[0]+ny*Q[1]+nz*Q[2];let k=C;
    if(!i){if(Math.abs(a)>.985)k=[255,43,214]}
    else if(Math.abs(a)>.85){k=[250,250,255];const tx=Math.round(20+(a>0?-e:e)*36),ty=Math.round(20+b*36);if(tx>=0&&ty>=0&&tx<40&&ty<40){const t=T[ty*40+tx];if(t>0)k=k.map(v=>v*(1-t)+18*t)}}
    else if(i>8&&Math.abs(b)>.56)k=[240,241,252];
    const l=.42+.62*Math.max(0,-nx*.42-ny*.5+nz*.76),h=Math.max(0,-nx*.4-ny*.48+nz*.78)**38*190,o=(y*d+x)*4;
    im.data[o]=k[0]*l+h;im.data[o+1]=k[1]*l+h;im.data[o+2]=k[2]*l+h;im.data[o+3]=Math.max(0,Math.min(1,(1-Math.sqrt(q))*r+.5))*255}
  g.putImageData(im,0,0);
}
function monta(mesa){
  const cv=mesa.querySelector('canvas'),g=cv.getContext('2d'),q=x=>mesa.querySelector(x),v={cv,dir:[1,0],f:0,e:0,l:0,B:rango(16).map(()=>({P:[0,0,1],U:[0,1,0],x:null})),raf:0};let vert=false,k=1,dpr=1;const M=9;
  const mide=()=>{const w=q('.bi').clientWidth-q('#bi-fz').offsetWidth-q('.bi-d').offsetWidth-2*parseFloat(getComputedStyle(q('.bi')).columnGap)-1,h=Math.max(200,altoLibre(cv));if(!(w>0))return;dpr=Math.min(2,devicePixelRatio||1);const a=Math.min(w/(W+2*M),h/(H+2*M)),b=Math.min(w/(H+2*M),h/(W+2*M));vert=b>a*1.05;k=Math.max(a,vert?b:a);
    const cw=Math.floor((vert?H:W)*k+2*M*k),ch=Math.floor((vert?W:H)*k+2*M*k);cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=cw*dpr;cv.height=ch*dpr;v.B.forEach(b=>b.x=null);dibuja(performance.now())};
  const pide=v.pide=()=>{if(!v.raf)v.raf=requestAnimationFrame(cuadro)};
  const aMesa=e=>{const r=cv.getBoundingClientRect(),a=(e.clientX-r.left)/k-M,b=(e.clientY-r.top)/k-M;return vert?[b,H-a]:[a,b]};
  function cuadro(t){v.raf=0;if(!cv.isConnected)return;const o=v.o;let sigue=false;
    if(o){const n=Math.floor((t-v.t0)/1000/DT);let vivo=true,gol=0;while(v.hechos<n&&vivo){vivo=paso(o);v.hechos++;if(o.gol>gol)gol=o.gol;if(o.meti.length!==(v.mt||0)){v.mt=o.meti.length;suena('tronera')}}if(gol>9)suena('bola',Math.min(1,gol/160));sigue=vivo||t<v.t0;if(!vivo)v.mt=0}
    dibuja(t);if(sigue)pide()}
  function dibuja(t){
    const s=v.s;if(!s)return;const o=v.o;g.setTransform(dpr*k,0,0,dpr*k,0,0);g.clearRect(0,0,999,999);if(vert){g.translate(H+2*M,0);g.rotate(Math.PI/2)}g.translate(M,M);
    const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
    let gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#00f0ff');gr.addColorStop(1,'#ff00e6');
    rr(-8.6,-8.6,W+17.2,H+17.2,7);{const m=g.createLinearGradient(0,-8,0,H+8);m.addColorStop(0,'#40359c');m.addColorStop(.5,'#231b5e');m.addColorStop(1,'#321466');g.fillStyle=m}g.fill();g.lineWidth=.9;g.strokeStyle=gr;g.stroke();
    let f=g.createRadialGradient(100,50,10,100,50,120);f.addColorStop(0,'#1477a0');f.addColorStop(1,'#0b3a6a');g.fillStyle=f;g.fillRect(-4,-4,W+8,H+8);
    g.fillStyle='#07080d';for(const [x,y,r] of TRON){g.beginPath();g.arc(x,y,r+.6,0,7);g.fill()}
    /* bandas */
    {g.save();g.translate(W/2,H/2);g.scale(1.05,1.05);g.translate(0,3.9);g.globalAlpha=.07;g.fillStyle='#fff';g.fill(new Path2D('M-17-7l8 6L0-15 9-1l8-6-4 19h-26z'));for(const [x,y,r] of [[-17,-9,2.6],[17,-9,2.6],[0,-17,2.8]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.restore()}
    g.fillStyle='#2596bd';for(const [a,b,c,d] of [[1,1],[-1,1],[1,-1],[-1,-1]].map(([p,q])=>[p,q,0,0])){const X=x=>a>0?x:W-x,Y=y=>b>0?y:H-y;
      g.beginPath();g.moveTo(X(7),Y(0));g.lineTo(X(94.5),Y(0));g.lineTo(X(96),Y(-4));g.lineTo(X(3.5),Y(-4));g.fill();g.beginPath();g.moveTo(X(0),Y(7));g.lineTo(X(0),Y(50.2));g.lineTo(X(-4),Y(50.2));g.lineTo(X(-4),Y(3.5));g.fill()}
    g.fillStyle='#ffffff90';for(const x of [25,50,75,125,150,175])for(const y of [-6.4,H+6.4]){g.beginPath();g.arc(x,y,.55,0,7);g.fill()}for(const y of [25,50,75])for(const x of [-6.4,W+6.4]){g.beginPath();g.arc(x,y,.55,0,7);g.fill()}
    g.strokeStyle='#ffffff22';g.lineWidth=.3;g.beginPath();g.moveTo(50,0);g.lineTo(50,H);g.stroke();
    if(!o&&v.puede&&s.mano){g.fillStyle='#00f0ff12';if(s.cab)g.fillRect(0,0,50,H)}
    const P=i=>o?(o.on[i]?[o.x[i],o.y[i]]:null):i===0&&v.pos?v.pos:s.b[i];
    const z=P(0);
    if(!o&&v.puede&&z){ // guía
      const [dx,dy]=v.dir;let tm=1e9,gol=-1;for(let i=1;i<16;i++){const b=P(i);if(!b)continue;const ex=b[0]-z[0],ey=b[1]-z[1],pr=ex*dx+ey*dy,d2=ex*ex+ey*ey-pr*pr;if(pr>0&&d2<4*R*R){const t=pr-Math.sqrt(4*R*R-d2);if(t<tm){tm=t;gol=i}}}
      const tw=Math.min(dx>0?(W-R-z[0])/dx:dx<0?(R-z[0])/dx:1e9,dy>0?(H-R-z[1])/dy:dy<0?(R-z[1])/dy:1e9);if(tw<tm){tm=tw;gol=-1}if(tm<0)tm=0;
      const fx=z[0]+dx*tm,fy=z[1]+dy*tm;
      if(cantar(s,v.yo)){if(!v.cm&&gol>0){const b=P(gol),n=norma(b[0]-fx,b[1]-fy);v.c=mejores(rango(6),k=>{const q=norma(TRON[k][0]-b[0],TRON[k][1]-b[1]);return q[0]*n[0]+q[1]*n[1]})[0]}if(v.c===undefined)v.c=2;const [a,b]=TRON[v.c];g.strokeStyle='#ff2bd6';g.lineWidth=1.1;g.beginPath();g.arc(a,b,6.4,0,7);g.stroke()}g.lineWidth=.45;g.strokeStyle='#ffffffb0';g.setLineDash([1.6,1.6]);g.beginPath();g.moveTo(z[0]+dx*R,z[1]+dy*R);if(s.guia)g.lineTo(fx,fy);else g.lineTo(z[0]+dx*Math.min(tm,22),z[1]+dy*Math.min(tm,22));g.stroke();g.setLineDash([]);
      if(s.guia){const mal=gol>0&&!s.rot&&!legal(s,v.yo).includes(gol);g.strokeStyle=mal?'#ff3b5c':'#fff';g.beginPath();g.arc(fx,fy,R,0,7);g.stroke();if(gol>0){const b=P(gol),n=norma(b[0]-fx,b[1]-fy);g.strokeStyle=mal?'#ff3b5c':'#00f0ff';g.lineWidth=.6;g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[0]+n[0]*16,b[1]+n[1]*16);g.stroke();const c=dx*n[0]+dy*n[1],sx=dx-n[0]*c,sy=dy-n[1]*c;g.strokeStyle='#ffffff80';g.lineWidth=.45;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx+sx*13,fy+sy*13);g.stroke()}}}
    if(!o&&v.puede&&!s.rot&&s.g[v.yo]!==null){g.lineWidth=.45;g.strokeStyle='#ffffffa0';for(const i of legal(s,v.yo)){const b=P(i);g.beginPath();g.arc(b[0],b[1],R+1,0,7);g.stroke()}}
    const D=Math.max(8,Math.round(2*R*k*dpr)+2);
    for(let i=0;i<16;i++){const b=P(i),B=v.B[i];if(!b)continue;
      if(B.x===null){B.x=b[0];B.y=b[1];esfera(B,i,D)}
      const dx=b[0]-B.x,dy=b[1]-B.y,l=Math.hypot(dx,dy);
      if(l>.02){if(l<15){const a=l/R,ux=-dy/l,uy=dx/l,c=Math.cos(a),se=Math.sin(a),gi=w=>{const pt=(ux*w[0]+uy*w[1])*(1-c);return [w[0]*c+uy*w[2]*se+ux*pt,w[1]*c-ux*w[2]*se+uy*pt,w[2]*c+(ux*w[1]-uy*w[0])*se]};B.P=gi(B.P);B.U=gi(B.U)}B.x=b[0];B.y=b[1];esfera(B,i,D)}
      g.fillStyle='#0007';g.beginPath();g.ellipse(b[0]+.7,b[1]+.9,R,R,0,0,7);g.fill();const w=D/(k*dpr);g.drawImage(B.c,b[0]-w/2,b[1]-w/2,w,w)}
    if(z&&!o&&v.puede&&s.mano){g.strokeStyle='#00f0ff';g.lineWidth=.5;g.beginPath();g.arc(z[0],z[1],R+1.5,0,7);g.stroke();for(let a=0;a<4;a++){const c=[1,0,-1,0][a],d=[0,1,0,-1][a],x=z[0]+c*7,y=z[1]+d*7;g.fillStyle='#00f0ff';g.beginPath();g.moveTo(x+c*1.5,y+d*1.5);g.lineTo(x-d*1.3,y+c*1.3);g.lineTo(x+d*1.3,y-c*1.3);g.fill()}}
    /* taco */
    const an=o&&t<v.t0?Math.max(0,(v.t0-t)/330):0;if(z&&((!o&&v.puede)||an)){const at=o?2+an*(4+v.fu*20):2+v.f*22,[dx,dy]=v.dir,x=z[0]-dx*(R+at),y=z[1]-dy*(R+at);const tr=(a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-dx*a,y-dy*a);g.lineTo(x-dx*b,y-dy*b);g.stroke()};g.lineCap='round';tr(.6,72,2.3,'#0006');tr(0,72,1.5,'#e6d3b1');tr(38,72,2,'#1b1a2c');tr(40,42,2.1,'#ff2bd6');tr(0,1.2,1.5,'#00f0ff');g.lineCap='butt'}
  }
  /* ---------- Controles ---------- */
  const fz=q('#bi-fz'),ru=q('#bi-r'),eg=q('#bi-eg'),be=q('#bi-e');let arr=null,quieto=null,carga=0,giro=0;
  const fuerza=f=>{v.f=Math.max(0,Math.min(1,f));fz.style.setProperty('--f',v.f);const n=Math.round(v.f*100);fz.setAttribute('aria-valuenow',n);q('#bi-n').textContent=n?n+' %':'Fuerza';pide()};
  const tira=()=>{if(!v.puede)return;const f=v.f;if(f<.05)return fuerza(0);v.puede=false;v.fu=f;const m={dx:v.dir[0],dy:v.dir[1],f,e:v.e,l:v.l};if(cantar(v.s,v.yo))m.c=v.c;if(v.s.mano&&v.pos){m.x=v.pos[0];m.y=v.pos[1]}mia(m);fuerza(0)};
  const gira=a=>{if(!v.puede)return;const [x,y]=v.dir;v.dir=norma(x-y*a,y+x*a);giro+=a;ru.style.setProperty('--r',giro*600+'px');ru.setAttribute('aria-valuenow',Math.round(Math.atan2(v.dir[1],v.dir[0])*573)/10);pide()};
  const efecto=(l,e)=>{v.l=l;v.e=e;for(const b of [be,q('#bi-b')]){b.style.setProperty('--x',l);b.style.setProperty('--y',-e)}};
  const abre=si=>{eg.hidden=!si;be.setAttribute('aria-expanded',si)};
  v.limpia=nuevo=>{arr=null;quieto=null;clearInterval(carga);carga=0;abre(false);fuerza(0);if(nuevo)v.fu=Math.min(1,Math.hypot(v.s.tiro.vx,v.s.tiro.vy)/VMAX);efecto(0,0)};
  const blanca=()=>v.pos||v.s.b[0],cerca=(a,b,d)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
  const apunta=m=>{const z=blanca();if(!cerca(m,z,1))v.dir=norma(m[0]-z[0],m[1]-z[1]);pide()};
  cv.onpointerdown=e=>{if(!v.puede||arr||e.button)return;if(!eg.hidden)return abre(false);cv.setPointerCapture(e.pointerId);const m=aMesa(e),z=blanca(),raton=e.pointerType==='mouse';
    arr={id:e.pointerId,m0:m,m,px:e.clientX,py:e.clientY,raton,mov:false,que:v.s.mano&&cerca(m,z,Math.max(R*2.4,22/k))?'bola':raton?'taco':'giro',dir:v.dir}};
  cv.onpointermove=e=>{if(!v.puede)return;const m=aMesa(e);
    if(!arr){if(e.pointerType!=='mouse')return;cv.style.cursor=v.s.mano&&cerca(m,blanca(),R*2.4)?'grab':'';if(quieto){if(Math.hypot(e.clientX-quieto[0],e.clientY-quieto[1])<14)return;quieto=null}return apunta(m)}
    if(e.pointerId!==arr.id)return;if(!arr.mov&&Math.hypot(e.clientX-arr.px,e.clientY-arr.py)<5)return;arr.mov=true;
    if(arr.que==='bola'){const x=Math.max(R+.4,Math.min(v.s.cab?50:W-R-.4,m[0])),y=Math.max(R+.4,Math.min(H-R-.4,m[1]));if(libre(v.s.b,x,y,v.s.cab))v.pos=[x,y];pide()}
    else if(arr.que==='taco')fuerza(((arr.m0[0]-m[0])*v.dir[0]+(arr.m0[1]-m[1])*v.dir[1])/Math.max(38,170/k));
    else{const z=blanca(),a=arr.m,ax=a[0]-z[0],ay=a[1]-z[1],bx=m[0]-z[0],by=m[1]-z[1];if(Math.hypot(ax,ay)>4&&Math.hypot(bx,by)>4)gira(Math.atan2(ax*by-ay*bx,ax*bx+ay*by))}
    arr.m=m};
  cv.onpointerup=e=>{if(!arr||e.pointerId!==arr.id)return;const a=arr;arr=null;if(!v.puede)return;
    if(a.que==='taco'&&a.mov)return v.f>=.05?tira():fuerza(0);
    if(!a.mov){const k=cantar(v.s,v.yo)?TRON.findIndex(q=>cerca(q,a.m0,10)):-1;if(k>=0){v.c=k;v.cm=true;quieto=[e.clientX,e.clientY];v.dir=a.dir;pide()}else if(a.que==='giro')apunta(a.m0)}};
  cv.onpointercancel=()=>{arr=null;fuerza(0)};
  cv.addEventListener('wheel',e=>{if(!v.puede||arr)return;e.preventDefault();quieto=[e.clientX,e.clientY];gira(Math.sign(e.deltaY)*(e.shiftKey?.0008:.003))},{passive:false});
  /* arrastres de la barra, la rueda y la bola de efecto */
  const arrastra=(el,ini,mv,fin)=>{let id=null,y0=0;el.onpointerdown=e=>{if(!v.puede||id!==null||e.button)return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);y0=e.clientY;ini(e)};el.onpointermove=e=>{if(e.pointerId===id&&v.puede)mv(e,e.clientY-y0)};el.onpointerup=e=>{if(e.pointerId!==id)return;id=null;fin(true)};el.onpointercancel=()=>{id=null;fin(false)}};
  arrastra(fz,()=>{abre(false);fuerza(0)},(e,d)=>fuerza(d/(fz.clientHeight*.62)),si=>si?tira():fuerza(0));
  let ya=0;arrastra(ru,()=>{abre(false);ya=0},(e,d)=>{gira((d-ya)*.0016);ya=d},()=>{});
  ru.addEventListener('wheel',e=>{e.preventDefault();gira(Math.sign(e.deltaY)*.0015)},{passive:false});
  const pone=e=>{const b=q('#bi-b').getBoundingClientRect();let x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;const n=Math.hypot(x,y),t=.72;if(n>t){x*=t/n;y*=t/n}efecto(x/t*.9,-y/t*.9)};
  arrastra(q('#bi-b'),pone,pone,()=>{});be.onclick=()=>abre(eg.hidden);q('#bi-c').onclick=()=>{efecto(0,0);abre(false)};
  const suelta=e=>{if(!cv.isConnected)return removeEventListener('keyup',suelta);if(e.key===' '&&carga){clearInterval(carga);carga=0;tira()}};addEventListener('keyup',suelta);
  v.tecla=e=>{if(!v.puede)return;
    if(e.key===' '){e.preventDefault();if(carga||e.repeat)return;const t0=performance.now();carga=setInterval(()=>{const c=(performance.now()-t0)/1500%2;fuerza(c>1?2-c:c)},16)}
    else if(e.key==='Escape'){clearInterval(carga);carga=0;arr=null;abre(false);fuerza(0)}
    else if(/^Arrow/.test(e.key)){e.preventDefault();quieto=quieto||[-99,-99];gira((/Left|Up/.test(e.key)?-1:1)*(e.shiftKey?.001:.006))}};
  alMedir(cv,mide);v.mide=mide;return v;
}
JUEGOS.billar.teclaVivo=e=>V&&V.cv.isConnected&&V.tecla(e);
JUEGOS.billar._={corre,libre,VMAX,W,H,R};
}
