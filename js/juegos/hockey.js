{
/* Air Hockey. Mesa de 200x108; el jugador 0 defiende x=0. Es el único juego en tiempo real: en el estado
   solo van los goles, y el disco lo calcula siempre quien lo tiene en su campo. Así, online cada uno
   golpea sin retraso; al cruzar el centro, el otro toma el relevo. */
const W=200,H=108,CY=H/2,RD=5.2,RM=8.6,GOL=20,ES=20,DT=1/240,VD=380,VM=620,TOPE=7,RITMO=[[100,26,.42],[165,19,.27],[250,13,.17]];
const lim=(v,a,b)=>v<a?a:v>b?b:v,lado=x=>x<W/2?0:1;
function nuevo(s){const p=s.saca;return {x:p?W*.8:W*.2,y:CY,vx:0,vy:0,on:true,gol:-1,golpe:0,pared:0,seg:0,due:p,k:0,t:0,ia:[{},{}],m:[0,1].map(i=>({x:i?W-22:22,y:CY,tx:i?W-22:22,ty:CY,vx:0,vy:0,v:VM}))}}
/* mios: mazos que se controlan aquí; solo ellos golpean el disco */
function paso(o,mios){
  o.golpe=o.pared=0;o.t+=DT;
  for(let i=0;i<2;i++){const m=o.m[i],ax=lim(m.tx,i?W/2:RM,i?W-RM:W/2),ay=lim(m.ty,RM,H-RM);let dx=ax-m.x,dy=ay-m.y;const d=Math.sqrt(dx*dx+dy*dy),q=m.v*DT;if(d>q){dx*=q/d;dy*=q/d}m.x+=dx;m.y+=dy;m.vx+=(dx/DT-m.vx)*.22;m.vy+=(dy/DT-m.vy)*.22}
  if(!o.on)return;
  const f=1-.16*DT;o.vx*=f;o.vy*=f;o.x+=o.vx*DT;o.y+=o.vy*DT;
  if(mios)for(const i of mios){const m=o.m[i],dx=o.x-m.x,dy=o.y-m.y,R=RD+RM,d2=dx*dx+dy*dy;if(d2>=R*R)continue;const d=Math.sqrt(d2)||1,nx=d2?dx/d:i?-1:1,ny=d2?dy/d:0,vn=(o.vx-m.vx)*nx+(o.vy-m.vy)*ny;
    o.x=m.x+nx*R;o.y=m.y+ny*R;if(vn<0){o.vx-=1.82*vn*nx;o.vy-=1.82*vn*ny;o.golpe=Math.max(o.golpe,-vn)}}
  const v=Math.sqrt(o.vx*o.vx+o.vy*o.vy);if(v>VD){o.vx*=VD/v;o.vy*=VD/v}
  const dy=Math.abs(o.y-CY);
  if(o.y<RD){o.y=RD;if(o.vy<0){o.pared=-o.vy;o.vy*=-.9}}else if(o.y>H-RD){o.y=H-RD;if(o.vy>0){o.pared=o.vy;o.vy*=-.9}}
  if(o.x<RD||o.x>W-RD){if(dy<GOL-RD*.55||o.x<0||o.x>W){o.y=lim(o.y,CY-GOL+RD*.55,CY+GOL-RD*.55);if(o.x<-RD-1||o.x>W+RD+1){o.gol=o.x<0?0:1;o.on=false}}
    else{const a=o.x<RD;if(a?o.vx<0:o.vx>0){o.pared=Math.abs(o.vx);o.vx*=-.9}o.x=a?RD:W-RD}}
  {const ex=o.x<W/2?ES:W-ES,ey=o.y<CY?ES:H-ES,dx=o.x-ex,dy=o.y-ey; // esquinas redondas
    if((o.x<W/2?dx<0:dx>0)&&(o.y<CY?dy<0:dy>0)){const d=Math.sqrt(dx*dx+dy*dy),R=ES-RD;if(d>R){const nx=dx/d,ny=dy/d,vn=o.vx*nx+o.vy*ny;o.x=ex+nx*R;o.y=ey+ny*R;if(vn>0){o.vx-=1.9*vn*nx;o.vy-=1.9*vn*ny;o.pared=Math.max(o.pared,vn)}}}}
  /* si el disco queda pillado contra la banda, el mazo cede */
  if(mios)for(const i of mios){const m=o.m[i],dx=m.x-o.x,dy=m.y-o.y,d=Math.sqrt(dx*dx+dy*dy),R=RD+RM;if(d<R-.05&&d){m.x=lim(o.x+dx/d*R,i?W/2:RM,i?W-RM:W/2);m.y=lim(o.y+dy/d*R,RM,H-RM)}}
  const l=lado(o.x);if(l!==o.lad){o.lad=l;o.seg=0}else o.seg+=DT;
}
/* CPU: defiende mientras el disco está lejos y ataca cuando lo tiene en su campo */
function piensa(o,p,nv){
  const [vel,err,rea]=RITMO[nv],m=o.m[p],a=o.ia[p],X=x=>p?W-x:x,px=X(o.x),pvx=p?-o.vx:o.vx,mx=X(m.x);m.v=vel;
  if(!(o.t<a.t)){a.t=o.t+rea*(.7+Math.random()*.6);a.e=(Math.random()+Math.random()-1)*err;a.ve=true;a.obj=CY+(Math.random()*2-1)*GOL*.7;a.banda=Math.random()<.35?(Math.random()<.5?-1:1):0;a.px=px;a.py=o.y;a.vx=pvx;a.vy=o.vy}
  let tx=20,ty;const mira=y=>{if(a.ve||a.ty===undefined){a.ty=lim(y,CY-GOL-6,CY+GOL+6);a.ve=false}return a.ty}; // solo corrige al ritmo de sus reflejos
  const llega=(xx)=>{if(pvx>=-15)return o.y;let y=o.y+o.vy*((xx-px)/pvx);for(let k=0;k<4&&(y<RD||y>H-RD);k++)y=y<RD?2*RD-y:2*(H-RD)-y;return y};
  if(!o.on){ty=CY}
  else if(px>W/2+4){ty=mira(pvx<-30?llega(20)+a.e:CY+(o.y-CY)*.35)}
  else if(pvx<-80&&px>mx){m.v=vel*1.25;ty=mira(llega(20)+a.e)}
  else if(px<RM+RD+1){if(Math.abs(o.vx)+Math.abs(o.vy)>45||a.suel>o.t){if(!(a.suel>o.t))a.suel=o.t+.35;tx=24;ty=CY+(o.y-CY)*.2}else{tx=px+2;ty=o.y+(o.y>CY?-3:3)}}
  else if(px<mx+3){tx=px-RM-RD-3;ty=o.y+(Math.abs(o.y-m.y)<RM+RD?(o.y>CY?-1:1)*(RM+RD+3):0);if(tx<RM){tx=RM;ty=o.y>CY?o.y-RM-RD*.6:o.y+RM+RD*.6}}
  else{const oy=a.banda?a.banda<0?-a.obj:2*H-a.obj:a.obj,dx=W-px,dy=oy-o.y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,rx=px-mx,ry=o.y-m.y,al=(rx*ux+ry*uy)/(Math.hypot(rx,ry)||1);
    if(al>.93){m.v=vel*(o.vx||o.vy?[1.7,2,2.3][nv]:1.25);tx=px+ux*14;ty=o.y+uy*14+a.e*.5}else{tx=px-ux*(RM+RD+6);ty=o.y-uy*(RM+RD+6)}}
  m.tx=X(tx);m.ty=ty}
JUEGOS.hockey={nombre:'Air Hockey',min:2,max:2,directo:true,
  ops:[{k:'meta',t:'Goles para ganar',v:[[5,'5'],[7,'7 (oficial)'],[10,'10']],d:7}],
  reglas:['Tú juegas abajo y el rival arriba. Mete el disco en su portería: gana quien llega antes a los goles elegidos.','<b>Mover el mazo:</b> arrastra el dedo por tu campo, o mueve el ratón. También valen las flechas o WASD.','<b>Dos en el mismo dispositivo:</b> en pantalla táctil, un dedo cada uno en su campo. En ordenador, uno con el ratón o WASD y el otro con las flechas.','No puedes pasar del centro de la mesa.','<b>Tras un gol,</b> el disco es para quien lo ha recibido.','<b>Siete segundos:</b> es el tiempo para devolver el disco al otro campo. Si se te acaba, pasa al rival.'],
  crea:(n,o,ini)=>({g:[0,0],meta:o.meta,saca:ini%2,n:1,msg:`Empieza {${ini%2}}`}),
  turnos:()=>[0,1],jugadas:()=>[],lema:s=>`Gana quien llegue a ${s.meta}`,
  /* cada uno anuncia el gol que recibe o que se le ha acabado el tiempo */
  vale:(s,p,m)=>!!m&&m.n===s.n&&(m.gol===true||m.tarde===true),
  aplica(s,p,m){s.n++;if(m.gol){s.g[1-p]++;s.saca=p;s.msg=`Gol de {${1-p}}`;s.ult=1-p;if(s.g[1-p]>=s.meta)s.over={g:[1-p]}}else{s.saca=1-p;s.ult=null;s.msg=`Siete segundos: el disco pasa a {${1-p}}`}},
  ia:()=>null,info:(s,p)=>`${s.g[p]} ${s.g[p]===1?'gol':'goles'}`,
  pinta:()=>`<div class="fisica"><canvas class="lienzo aire-h" aria-label="Mesa de air hockey"></canvas></div>`,
  vivo(mesa,s,yo,u){
    if(!V||V.cv!==mesa.querySelector('canvas'))V=monta(mesa);
    V.giro=u.giro;V.col=u.col;if(V.num!==M.num||V.n!==s.n){const an=V.num===M.num?V.o:null;V.num=M.num;V.n=s.n;V.o=nuevo(s);if(an){V.o.m=an.m;V.o.ia=an.ia.map(()=>({}))}V.desde=performance.now()+(s.over?1e12:900);V.gol=an&&s.ult!=null&&s.g[0]+s.g[1]?{p:s.ult,t:performance.now()}:null;V.dicho=false;V.ex=V.ey=0;V.cola=[];if(V.gol)suena('premio')}
    V.s=s;V.pide()},
  /* mensajes en directo: p es quien lo manda (-1 = el anfitrión) */
  rt(p,d){const v=V;if(!v||!v.cv.isConnected||!v.o||!d||d.n!==v.n||!Array.isArray(d.m))return;const o=v.o,num=x=>Number.isFinite(x),pon=(i,q)=>{if(Array.isArray(q)&&num(q[0])&&num(q[1])&&!v.mios().includes(i)){o.m[i].tx=q[0];o.m[i].ty=q[1];o.m[i].v=1400}};
    if(p>=0)pon(p,d.m[p]);else d.m.forEach((q,i)=>pon(i,q));
    if(!Array.isArray(d.d)||!d.d.every(num)||!num(d.k)||!(d.due===0||d.due===1))return;const yoMando=v.mios().includes(o.due);
    if(d.k<o.k||(d.k===o.k&&yoMando)||(p>=0&&o.due!==p))return;
    const [x,y,vx,vy]=d.d,ax=o.x+v.ex,ay=o.y+v.ey;o.x=lim(x,-RD,W+RD);o.y=lim(y,RD,H-RD);o.vx=lim(vx,-VD,VD);o.vy=lim(vy,-VD,VD);if(o.due!==d.due)o.seg=0;o.due=d.due;o.k=d.k;v.ex=lim(ax-o.x,-40,40);v.ey=lim(ay-o.y,-40,40);v.visto=performance.now()}
};
let V=null;
function monta(mesa){
  const cv=mesa.querySelector('canvas'),g=cv.getContext('2d'),v={cv,raf:0,ex:0,ey:0,cola:[],tecla:{},env:0,visto:0},toque={};
  const pide=v.pide=()=>{if(!v.raf)v.raf=requestAnimationFrame(cuadro)};let ta=0,resto=0,son=0;
  /* mazos que mueve este navegador: personas de aquí, y la CPU si lleva la partida */
  const persona=i=>M.modo==='cliente'?i===M.yo:M.modo==='host'?M.jug[i].red==='host':!M.jug[i].cpu,cpu=i=>M.modo!=='cliente'&&(!!M.jug[i].cpu||fuera(M.jug[i]));
  v.mios=()=>[0,1].filter(i=>persona(i)||cpu(i));
  const c=campo(cv,W,H,13,()=>v.giro,t=>{if(v.o)dibuja(t)},true);
  function cuadro(t){v.raf=0;if(!cv.isConnected||!v.s)return;const s=v.s,o=v.o,red=M.modo==='host'||M.modo==='cliente',para=dlg.open&&!red;let dt=Math.min(.1,(t-ta)/1000||0);ta=t;
    if(!s.over&&!para){
      const mi=v.mios(),de=mi.includes(o.due),vivo=t>v.desde&&o.on;teclado(dt);resto+=dt;let gol=0,par=0;
      while(resto>=DT){resto-=DT;for(const i of mi)if(cpu(i))piensa(o,i,M.jug[i].cpu?M.nivel:1);
        const on=o.on;if(!vivo)o.on=false;paso(o,de&&vivo?mi:null);if(!vivo){o.on=on;o.seg=0}else if(!de&&!o.on){o.on=true;o.gol=-1;o.x=lim(o.x,-RD,W+RD);o.vx=0}
        gol=Math.max(gol,o.golpe);par=Math.max(par,o.pared);
        if(de&&vivo&&o.on&&lado(o.x)!==o.due){o.due=lado(o.x);o.k++;v.env=0;break}
        if(!o.on&&on&&vivo)break}
      if(t-son>70&&(gol>25||par>60)){son=t;suena(gol>25?'bola':'muro',Math.min(1,Math.max(gol/300,par/500)))}
      if(de&&vivo&&!v.dicho){const m=o.gol>=0?{gol:true,n:s.n}:o.seg>TOPE&&!red|o.seg>TOPE+.05?{tarde:true,n:s.n}:null;if(m){v.dicho=true;const q=o.gol>=0?o.gol:o.due;if(M.modo==='cliente')manda(RED.host,{t:'act',m});else setTimeout(()=>{if(v.s===s)juega(q,m)},0)}}
      const k=Math.exp(-dt*14);v.ex*=k;v.ey*=k;
      if(red&&t>v.env){const rel=M.modo==='cliente'?RED.host&&RED.host.via>=0:Object.values(RED.con).some(x=>x.via>=0);v.env=t+(rel?90:33);
        const a=x=>Math.round(x*10)/10,d={n:v.n,k:o.k,due:o.due,m:o.m.map((m,i)=>mi.includes(i)||M.modo==='host'?[a(m.x),a(m.y)]:null)};if(o.on&&(M.modo==='host'||v.mandaba||de))d.d=[a(o.x),a(o.y),a(o.vx),a(o.vy)];v.mandaba=de;mandaRt(d)}
    }
    if(o.on&&t>v.desde){v.cola.push([o.x+v.ex,o.y+v.ey]);if(v.cola.length>12)v.cola.shift()}else v.cola.length=0;
    dibuja(t);if(!s.over)pide();else if(v.gol&&t-v.gol.t<1500)pide()}
  /* ---------- Controles ---------- */
  const gente=()=>[0,1].filter(persona),va=(i,x,y)=>{const m=v.o.m[i];m.v=VM;m.tx=lim(x,i?W/2:RM,i?W-RM:W/2);m.ty=lim(y,RM,H-RM)};
  const mueve=e=>{if(!v.o||!v.s||v.s.over)return;const q=gente();if(!q.length)return;const [x,y]=c.aMesa(e);let i=q[0];
    if(e.pointerType==='mouse'){}else{if(e.type==='pointerdown')toque[e.pointerId]=q.length>1?lado(x):q[0];if(!(e.pointerId in toque))return;i=toque[e.pointerId]}
    const ad=e.pointerType==='mouse'?0:22/c.k;va(i,x+(i?-ad:ad),y)};
  cv.onpointerdown=e=>{e.preventDefault();if(e.pointerType!=='mouse')cv.setPointerCapture(e.pointerId);mueve(e)};
  cv.onpointerup=cv.onpointercancel=e=>{delete toque[e.pointerId]};cv.onpointermove=mueve;
  const raton=e=>{if(!cv.isConnected)return removeEventListener('pointermove',raton);if(e.pointerType==='mouse'&&e.target!==cv&&!dlg.open)mueve(e)};addEventListener('pointermove',raton);
  const TEC={w:[0,0,-1],s:[0,0,1],a:[0,-1,0],d:[0,1,0],ArrowUp:[1,0,-1],ArrowDown:[1,0,1],ArrowLeft:[1,-1,0],ArrowRight:[1,1,0]},pul={};
  const baja=e=>{if(!cv.isConnected){removeEventListener('keydown',baja);removeEventListener('keyup',sube);return}const k=e.key.length===1?e.key.toLowerCase():e.key;if(!TEC[k]||e.ctrlKey||e.metaKey||e.altKey||dlg.open)return;e.preventDefault();pul[k]=1;if(!e.repeat&&v.s&&!v.s.over)teclado(.016)},sube=e=>{delete pul[e.key.length===1?e.key.toLowerCase():e.key]};addEventListener('keydown',baja);addEventListener('keyup',sube);
  function teclado(dt){const q=gente(),d=[[0,0],[0,0]];let hay=false;for(const k in pul){const [j,x,y]=TEC[k],i=q.length>1?j:0;d[i][0]+=x;d[i][1]+=y;hay=true}if(!hay||!q.length)return;
    q.forEach((i,j)=>{const [a,b]=d[j],l=Math.hypot(a,b);if(!l)return;const m=v.o.m[i],an=c.ang(),co=Math.cos(an),si=Math.sin(an);const X=(a*co-b*si)/l,Y=(a*si+b*co)/l;va(i,m.x+X*260*Math.max(dt,.016)*1.6,m.y+Y*260*Math.max(dt,.016)*1.6)})}
  /* ---------- Dibujo ---------- */
  const COR=new Path2D('M-17-7l8 6L0-15 9-1l8-6-4 19h-26z');for(const [x,y,r] of [[-17,-9,2.6],[17,-9,2.6],[0,-17,2.8]]){COR.moveTo(x+r,y);COR.arc(x,y,r,0,7)}
  let fondo=null,clave='';
  /* marcador: centrado en cada campo, a medio camino entre el círculo y el área */
  const marca=i=>[W/2+(i?1:-1)*(20+W/2-GOL-13)/2,CY];
  function base(q){const [A,B]=v.col,rr=(x,y,w,h,r)=>{q.beginPath();q.roundRect(x,y,w,h,r)};let m=q.createLinearGradient(0,0,W,0);m.addColorStop(0,A);m.addColorStop(1,B);
    rr(-12,-12,W+24,H+24,28);{const k=q.createLinearGradient(0,-12,0,H+12);k.addColorStop(0,'#443aa6');k.addColorStop(.5,'#1d1650');k.addColorStop(1,'#3a1673');q.fillStyle=k}q.fill();q.lineWidth=1;q.strokeStyle=m;q.stroke();
    rr(-1.5,-1.5,W+3,H+3,ES+1);q.fillStyle='#05050c';q.fill();rr(0,0,W,H,ES);{const k=q.createLinearGradient(0,0,W,H);k.addColorStop(0,'#10245e');k.addColorStop(.5,'#190f45');k.addColorStop(1,'#47104f');q.fillStyle=k}q.fill();
    q.save();rr(0,0,W,H,ES);q.clip();q.fillStyle='#ffffff1f';for(let x=6;x<W;x+=8)for(let y=6;y<H;y+=8){if(Math.hypot(x-W/2,y-CY)<24||[0,1].some(i=>Math.abs(x-marca(i)[0])<11&&Math.abs(y-marca(i)[1])<14))continue;q.beginPath();q.arc(x,y,.42,0,7);q.fill()}
    for(const [w,al] of [[5,.12],[2.6,.25],[.9,1]]){q.lineWidth=w;q.globalAlpha=al;for(let e=0;e<2;e++){q.strokeStyle=v.col[e];const x=e?W:0;q.beginPath();q.arc(x,CY,GOL+13,0,7);q.stroke()}q.strokeStyle='#cfd6ff';q.beginPath();q.moveTo(W/2,0);q.lineTo(W/2,CY-20);q.moveTo(W/2,CY+20);q.lineTo(W/2,H);q.stroke();q.beginPath();q.arc(W/2,CY,20,0,7);q.stroke()}
    q.globalAlpha=1;q.restore();q.save();q.translate(W/2,CY);q.rotate(c.ang());q.scale(.66,.66);q.translate(0,3.9);q.globalAlpha=.4;q.fillStyle=m;{const k=q.createLinearGradient(-17,-17,17,12);k.addColorStop(0,'#00f0ff');k.addColorStop(1,'#ff00e6');q.fillStyle=k}q.fill(COR);q.restore();
    for(let e=0;e<2;e++){q.save();if(e){q.translate(W,0);q.scale(-1,1)}q.fillStyle='#030308';q.beginPath();q.roundRect(-9,CY-GOL,10,2*GOL,3);q.fill();for(const [w,al] of [[4.5,.25],[1.6,1]]){q.globalAlpha=al;q.strokeStyle=v.col[e];q.lineWidth=w;q.beginPath();q.moveTo(.6,CY-GOL);q.lineTo(-6,CY-GOL);q.quadraticCurveTo(-9,CY-GOL,-9,CY-GOL+3);q.lineTo(-9,CY+GOL-3);q.quadraticCurveTo(-9,CY+GOL,-6,CY+GOL);q.lineTo(.6,CY+GOL);q.stroke()}q.globalAlpha=1;q.restore()}}
  function mazo(m,col){const h=hondo(col),{x,y}=m;g.fillStyle='#0007';g.beginPath();g.arc(x+1.2,y+1.8,RM,0,7);g.fill();let q=g.createLinearGradient(x-RM,y-RM,x+RM,y+RM);q.addColorStop(0,mezcla(col,'#ffffff',.45));q.addColorStop(.5,col);q.addColorStop(1,h);g.fillStyle=q;g.beginPath();g.arc(x,y,RM,0,7);g.fill();
    q=g.createRadialGradient(x,y,RM*.3,x,y,RM*.8);q.addColorStop(0,mezcla(h,'#05040c',.65));q.addColorStop(1,mezcla(h,'#05040c',.25));g.fillStyle=q;g.beginPath();g.arc(x,y,RM*.78,0,7);g.fill();
    g.fillStyle='#0006';g.beginPath();g.arc(x+.7,y+1,RM*.47,0,7);g.fill();q=g.createRadialGradient(x-RM*.18,y-RM*.2,RM*.05,x,y,RM*.48);q.addColorStop(0,'#fff');q.addColorStop(.35,mezcla(col,'#ffffff',.25));q.addColorStop(1,h);g.fillStyle=q;g.beginPath();g.arc(x,y,RM*.46,0,7);g.fill();g.strokeStyle='#ffffffb0';g.lineWidth=.5;g.beginPath();g.arc(x,y,RM*.89,3.4,4.9);g.stroke()}
  function dibuja(t){
    const o=v.o,s=v.s;if(!o||!s)return;const cl=[cv.width,cv.height,v.giro,v.col].join();if(cl!==clave){clave=cl;fondo=document.createElement('canvas');fondo.width=cv.width;fondo.height=cv.height;const q=fondo.getContext('2d');c.prepara(q);base(q)}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(fondo,0,0);c.prepara({setTransform:(...a)=>g.setTransform(...a),clearRect(){},translate:(...a)=>g.translate(...a),rotate:a=>g.rotate(a)});
    const an=c.ang(),letra=(x,y,tam,tx,col,al=1,bor=0)=>{g.save();g.translate(x,y);g.rotate(an);g.globalAlpha=al;g.font=`800 ${tam}px Segoe UI,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';{const q=g.measureText(tx);g.translate((q.actualBoundingBoxLeft-q.actualBoundingBoxRight)/2,(q.actualBoundingBoxAscent-q.actualBoundingBoxDescent)/2)}if(bor){g.lineWidth=bor;g.lineJoin='round';g.strokeStyle='#0b0a12';g.strokeText(tx,0,0)}g.fillStyle=col;g.fillText(tx,0,0);g.restore()};
    for(let i=0;i<2;i++)letra(...marca(i),19,s.g[i],v.col[i],.6);
    const C=v.cola;for(let i=1;i<C.length;i++){g.globalAlpha=i/C.length*.35;g.strokeStyle='#ffe27a';g.lineWidth=RD*1.7*i/C.length;g.lineCap='round';g.beginPath();g.moveTo(...C[i-1]);g.lineTo(...C[i]);g.stroke()}g.globalAlpha=1;g.lineCap='butt';
    for(let i=0;i<2;i++)mazo(o.m[i],v.col[i]);
    if(o.on&&!s.over){const x=o.x+v.ex,y=o.y+v.ey,k=t<v.desde?1+Math.max(0,(v.desde-t)/900)*.8:1,R=RD*k;g.globalAlpha=t<v.desde?.75:1;g.fillStyle='#ffd04a30';g.beginPath();g.arc(x,y,R*1.55,0,7);g.fill();g.fillStyle='#0007';g.beginPath();g.arc(x+.8,y+1.1,R,0,7);g.fill();const q=g.createLinearGradient(x-R,y-R,x+R,y+R);q.addColorStop(0,'#fff6cf');q.addColorStop(.5,'#ffd04a');q.addColorStop(1,'#ff8a1f');g.fillStyle=q;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.strokeStyle='#0b0a1290';g.lineWidth=.7;g.beginPath();g.arc(x,y,R*.66,0,7);g.stroke();g.strokeStyle='#ffffffc0';g.lineWidth=.5;g.beginPath();g.arc(x,y,R*.85,3.4,4.9);g.stroke();g.globalAlpha=1;
      if(o.seg>TOPE-3.5){const f=lim((TOPE-o.seg)/3.5,0,1);g.strokeStyle='#fff';g.lineWidth=1.3;g.beginPath();g.arc(x,y,R+3,-Math.PI/2,-Math.PI/2+f*Math.PI*2);g.stroke()}}
    if(v.gol&&t-v.gol.t<1100){const k=(t-v.gol.t)/1100;letra(W/2,CY,30,'¡GOL!',v.col[v.gol.p],k<.75?1:(1-k)*4,4)}
  }
  return v;
}
/* Partido completo entre dos CPU, para las pruebas */
function partido(a,b,meta=7){const s=JUEGOS.hockey.crea(2,{meta},0);let o=nuevo(s),t=0,tarde=0;while(!s.over&&t<3600){piensa(o,0,a);piensa(o,1,b);paso(o,[0,1]);t+=DT;const m=o.gol>=0?[o.gol,{gol:true,n:s.n}]:o.seg>TOPE?(tarde++,[lado(o.x),{tarde:true,n:s.n}]):null;if(m){const an=o;JUEGOS.hockey.aplica(s,...m);o=nuevo(s);o.m=an.m}if(!Number.isFinite(o.x+o.y+o.m[0].x+o.m[1].y))return {s,t,tarde,roto:true}}return {s,t,tarde}}
JUEGOS.hockey._={partido,vista:()=>V};
}
