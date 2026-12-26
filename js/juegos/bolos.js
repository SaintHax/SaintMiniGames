{
/* Diez bolos. Unidades en pulgadas; z avanza hacia los bolos. Misma idea que el billar:
   física reproducible (solo operaciones exactas) y online se envía únicamente la tirada. */
const L=300,AN=21,RB=4.3,RP=2.4,RC=3.7,DT=1/240,MB=4.2;
const POS=[];for(let k=0;k<4;k++)for(let i=0;i<=k;i++)POS.push([(i-k/2)*12,L+k*10.4]);
function nueva(pie,t){return {x:t.x,z:0,vx:t.vz*t.a,vz:t.vz,e:t.e,canal:0,pasos:0,gol:0,fin:0,
  b:POS.map(([x,z],i)=>({x,z,vx:0,vz:0,on:pie[i],cae:0,dx:0,dz:1}))}}
function paso(o){
  o.pasos++;o.gol=0;const f=o.canal;
  if(!f&&o.z>L*.32&&o.z<L)o.vx+=o.e*30*DT;
  o.x+=o.vx*DT;o.z+=o.vz*DT;
  if(!f&&(o.x>AN||o.x<-AN)&&o.z<L-6){o.canal=o.x>0?1:-1;o.x=o.canal*(AN+4.6);o.vx=0}
  const golpe=(b)=>{if(!b.cae){b.cae=o.pasos}};
  if(!f)for(const b of o.b){if(!b.on)continue;const dx=b.x-o.x,dz=b.z-o.z,r=RB+(b.cae?RC:RP),d2=dx*dx+dz*dz;if(d2>=r*r||!d2)continue;
    const d=Math.sqrt(d2),nx=dx/d,nz=dz/d,vn=(o.vx-b.vx)*nx+(o.vz-b.vz)*nz;if(vn<=0)continue;
    const j=1.72*vn/(1+1/MB);b.vx+=j*nx;b.vz+=j*nz;o.vx-=j/MB*nx;o.vz-=j/MB*nz;golpe(b);b.dx=b.vx;b.dz=b.vz;if(vn>o.gol)o.gol=vn}
  let mov=false;
  for(let i=0;i<10;i++){const b=o.b[i];if(!b.on||!b.cae)continue;const v=Math.sqrt(b.vx*b.vx+b.vz*b.vz);if(v){const q=v-95*DT;if(q<=0)b.vx=b.vz=0;else{mov=true;b.vx*=q/v;b.vz*=q/v;b.x+=b.vx*DT;b.z+=b.vz*DT;if(b.x>29&&b.vx>0||b.x<-29&&b.vx<0)b.vx*=-.55;if(b.z>L+52&&b.vz>0)b.vz*=-.25}}
    for(let k=0;k<10;k++){const c=o.b[k];if(k===i||!c.on||(c.cae&&k<i))continue;const dx=c.x-b.x,dz=c.z-b.z,r=RC+(c.cae?RC*.7:RP),d2=dx*dx+dz*dz;if(d2>=r*r||!d2)continue;const d=Math.sqrt(d2),nx=dx/d,nz=dz/d,vn=(b.vx-c.vx)*nx+(b.vz-c.vz)*nz;if(vn<=(c.cae?0:14))continue;
      const j=.86*vn;b.vx-=j*nx;b.vz-=j*nz;c.vx+=j*nx;c.vz+=j*nz;if(!c.cae){golpe(c);c.dx=c.vx;c.dz=c.vz}if(vn>o.gol)o.gol=vn}}
  if(o.z>L+62)o.fin=o.fin||o.pasos;
  return o.pasos<2400&&(!o.fin||mov&&o.pasos-o.fin<420);
}
const corre=(pie,t)=>{const o=nueva(pie,t);while(paso(o));return o};
const TODOS=()=>Array(10).fill(true),VEL=[165,205,245];
/* Puntuación oficial: devuelve los acumulados; null si faltan tiradas para cerrar la entrada */
function cuenta(fr,tot){const r=[];let ac=0;for(let i=0;i<fr.length;i++){const f=fr[i];if(i===tot-1){if(f.length<2||(f[0]+f[1]>=10&&f.length<3)){r.push(null);break}ac+=suma(f);r.push(ac);break}
    const sg=fr.slice(i+1).flat(),ne=f[0]===10?2:f.length>1&&f[0]+f[1]===10?1:0;if(f[0]!==10&&f.length<2||sg.length<ne){r.push(null);break}ac+=suma(f)+suma(sg.slice(0,ne));r.push(ac)}return r}
const total=(fr,tot)=>{const c=cuenta(fr,tot).filter(x=>x!==null);return c.length?c[c.length-1]:0};
const marcas=(f,ult)=>{const m=[];let q=10;f.forEach((x,i)=>{if(x===q&&q===10){m.push('X')}else if(x===q){m.push('/');q=10;return}else{m.push(x||'–');q-=x;if(!ult||i!==0)q=q;return}q=10});return ult?m:f[0]===10?['','X']:m};
JUEGOS.bolos={nombre:'Bolos',min:2,max:6,
  ops:[{k:'tot',t:'Entradas',v:[[3,'3'],[5,'5'],[10,'10 (oficial)']],d:10}],
  reglas:['En cada entrada tienes dos tiradas para derribar los diez bolos.','<b>Pleno (X):</b> los diez a la primera. Sumas además tus dos tiradas siguientes.','<b>Semipleno (/):</b> los diez en dos tiradas. Sumas además tu tirada siguiente.','En la última entrada, el pleno o el semipleno te dan una tercera tirada.','<b>Lanzar:</b> arrastra la bola a los lados para colocarla y desliza hacia arriba para tirarla, con el dedo o con el ratón. Va hacia donde apunte el trazo, más fuerte cuanto más rápido, y con efecto si lo haces curvo.','<b>Con botones:</b> elige efecto y velocidad y pulsa Apuntar. Pulsa Lanzar cuando la flecha señale donde quieres. En el teclado, flechas para colocarla y barra espaciadora.'],
  crea:(n,o,ini)=>({fr:rango(n).map(()=>[]),tot:o.tot,k:0,ini:ini%n,t:ini%n,pie:TODOS(),msg:`Empieza {${ini%n}}`}),
  turnos:s=>[s.t],jugadas:()=>[],
  vale:(s,p,m)=>!!m&&['x','a','e'].every(k=>Number.isFinite(m[k]))&&[0,1,2].includes(m.v)&&Math.abs(m.x)<=16&&Math.abs(m.a)<=.09&&Math.abs(m.e)<=1,
  aplica(s,p,m){
    const n=s.fr.length,t={x:m.x,a:m.a+(Math.random()-.5)*.004,e:m.e,vz:VEL[m.v]};const o=corre(s.pie,t);
    s.tiro={n:((s.tiro&&s.tiro.n)||0)+1,pie:s.pie,t,p,ms:Math.round(o.pasos*DT*1000)+900};
    const pie=s.pie.map((x,i)=>x&&!o.b[i].cae),c=s.pie.filter(Boolean).length-pie.filter(Boolean).length,ent=Math.floor(s.k/n),F=s.fr[p];if(!F[ent])F[ent]=[];const f=F[ent];f.push(c);
    const lleno=s.pie.every(Boolean),nada=!pie.some(Boolean),ult=ent===s.tot-1;
    s.msg=nada?(lleno?`¡Pleno de {${p}}!`:`Semipleno de {${p}}`):o.canal&&!c?`{${p}} la manda al canal`:c?`{${p}} derriba ${c}`:`{${p}} no derriba ninguno`;
    const fin=ult?f.length===3||(f.length===2&&f[0]+f[1]<10):f.length===2||nada;
    s.pie=fin||nada?TODOS():pie;
    if(fin){s.k++;s.t=(s.ini+s.k)%n;if(s.k>=n*s.tot){const pt=s.fr.map(x=>total(x,s.tot)),g=maximos(pt);s.over={g:g.length===n?[]:g}}}},
  ia(s,p,nv){
    const mej=[];for(let k=0;k<[5,18,30][nv];k++){const x=(Math.random()-.5)*28,e=(Math.random()-.5)*1.7,v=1+azar(2),obj=elige(POS.filter((_,i)=>s.pie[i])),t=(L*.68)/VEL[v],a=Math.max(-.08,Math.min(.08,(obj[0]+(Math.random()-.5)*7-x-.5*30*e*t*t)/L)),m={x,a,e,v};
      let q=0;for(const d of nv===2?[-.003,0,.003]:[0]){const o=corre(s.pie,{x,a:a+d,e,vz:VEL[v]});q+=o.b.filter(b=>b.on&&b.cae).length}mej.push([q/(nv===2?3:1),m])}
    const m=mej.sort((a,b)=>b[0]-a[0])[0][1],r=[.017,.0075,.003][nv];return {...m,a:Math.max(-.09,Math.min(.09,m.a+(Math.random()+Math.random()-1)*r))}},
  info:(s,p)=>`${total(s.fr[p],s.tot)} puntos`,
  bajo(s,p){const c=cuenta(s.fr[p],s.tot);return `<span class="entr">${rango(s.tot).map(i=>`<i class="${p===s.t&&!s.over&&i===Math.floor(s.k/s.fr.length)?'ya':''}"><u>${s.fr[p][i]?marcas(s.fr[p][i],i===s.tot-1).join(' '):'&nbsp;'}</u>${c[i]??'&nbsp;'}</i>`).join('')}</span>`},
  pinta:()=>`<div class="fisica"><canvas class="lienzo" aria-label="Pista de bolos"></canvas><div class="mandos" id="mandos">
    <label class="man"><span>Efecto</span><input type="range" id="bo-e" min="-1" max="1" step=".05" value="0"></label>
    <div class="man"><span>Velocidad</span><div class="seg" role="group"><button data-ve="0">Suave</button><button data-ve="1" aria-pressed="true">Media</button><button data-ve="2">Alta</button></div></div>
    <button class="bt pri gr" id="bo-t">Apuntar</button></div></div>`,
  vivo(mesa,s,yo,u,nuevo){
    if(!V||V.cv!==mesa.querySelector('canvas'))V=monta(mesa);
    V.s=s;V.puede=u.puede&&!nuevo;V.apunta=0;V.boton();V.col=u.col;mesa.querySelector('#mandos').classList.toggle('no',!V.puede);mesa.querySelectorAll('#mandos button,#mandos input').forEach(b=>b.disabled=!V.puede);
    if(nuevo){V.o=nueva(s.tiro.pie,s.tiro.t);V.t0=performance.now()+150;V.hechos=0;V.c=u.col[s.tiro.p]}else{V.o=null;V.c=u.col[s.t]}V.pide()}
};
let V=null;
function monta(mesa){
  const cv=mesa.querySelector('canvas'),g=cv.getContext('2d'),q=x=>mesa.querySelector(x),v={cv,x:0,e:0,ve:1,apunta:0,raf:0,cam:0,c:'#00e5ff'};let w=1,h=1,dpr=1;
  const mide=()=>{w=Math.min(cv.parentNode.clientWidth,1600);h=Math.max(200,altoLibre(cv,q('#mandos')));dpr=Math.min(2,devicePixelRatio||1);cv.style.width=w+'px';cv.style.height=h+'px';cv.width=w*dpr;cv.height=h*dpr;dibuja(performance.now())};
  const pide=v.pide=()=>{if(!v.raf)v.raf=requestAnimationFrame(cuadro)};
  const D=210,E=64,foco=()=>Math.min(h*.9*D/E,w*.94*D/62);
  const ang=t=>Math.sin((t-v.apunta)/520)*.075;
  function cuadro(t){v.raf=0;if(!cv.isConnected)return;const o=v.o;let sg=false,fin=0;
    if(o){const n=Math.floor((t-v.t0)/1000/DT);let vivo=true,gol=0;while(v.hechos<n&&vivo){vivo=paso(o);v.hechos++;if(o.gol>gol)gol=o.gol}if(gol>20)suena('bolo',Math.min(1,gol/170));sg=true;fin=o.fin}
    v.cam+=((o?Math.min(o.z*.72,150):0)-v.cam)*(o?.12:1);if(v.apunta)sg=true;dibuja(t);if(sg)pide()}
  function dibuja(t){
    if(!v.s)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
    const hy=h*.02,F=foco(),cx=w/2,pr=(x,y,z)=>{const s=F/(Math.max(z-v.cam,-60)+D);return [cx+x*s,hy+(E-y)*s,s]};
    const pol=(p,f)=>{g.beginPath();p.forEach(([x,y,z],i)=>{const a=pr(x,y,z);i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1])});g.closePath();g.fillStyle=f;g.fill()};
    const z0=v.cam-48,z1=L+56;
    /* fondo y foso */
    g.save();g.beginPath();g.roundRect(0,0,w,h,22);g.clip();{const n=g.createLinearGradient(0,0,w,0);n.addColorStop(0,'#0d2a5c');n.addColorStop(.5,'#1a0f3c');n.addColorStop(1,'#4a0d56');g.fillStyle=n}g.fillRect(0,0,w,h);
    for(const s of [-1,1]){pol([[s*31,0,z0],[s*170,0,z0],[s*170,0,z1],[s*31,0,z1]],'#130f30');for(let k=1;k<5;k++){const a=pr(s*(31+k*27),0,z0),b=pr(s*(31+k*27),0,z1);g.strokeStyle=s<0?'#00f0ff22':'#ff00e622';g.lineWidth=1;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
      pol([[s*AN,-1,z0],[s*30,-1,z0],[s*30,-1,z1],[s*AN,-1,z1]],'#06060b')}
    const a0=pr(0,0,z0),a1=pr(0,0,z1);let gr=g.createLinearGradient(0,a1[1],0,a0[1]);gr.addColorStop(0,'#6a4fd8');gr.addColorStop(.5,'#3d2f95');gr.addColorStop(1,'#241a5c');pol([[-AN,0,z0],[AN,0,z0],[AN,0,z1],[-AN,0,z1]],gr);
    g.strokeStyle='#ffffff20';g.lineWidth=1;for(let x=-AN+6;x<AN;x+=6){const a=pr(x,0,z0),b=pr(x,0,z1);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
    for(const [s,c] of [[-1,'#00f0ff'],[1,'#ff00e6']])for(const x of [AN,30]){const a=pr(s*x,0,z0),b=pr(s*x,0,z1);g.strokeStyle=c+(x===AN?'':'66');g.lineWidth=x===AN?2.5:1.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
    for(let k=-3;k<=3;k++){const z=112-Math.abs(k)*9,x=k*5.4;if(z>v.cam-40)pol([[x-1.1,.1,z-6],[x,.1,z+5],[x+1.1,.1,z-6],[x,.1,z-3]],'#ffffff90')}
    /* pared del fondo */
    const p1=pr(-31,34,z1),p2=pr(31,0,z1);g.fillStyle='#08080e';g.fillRect(p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1]);const t1=pr(-31,46,z1-30),t2=pr(31,29,z1-30);
    if(!v.o&&v.puede){const G=v.gesto,ap=v.apunta||G,ef=G?G.e:v.e,a=G?G.a:v.apunta?ang(t):0,x=v.x;g.setLineDash(ap?[]:[7,7]);g.strokeStyle='#fff';g.lineWidth=ap?3:1.6;g.globalAlpha=ap?1:.4;g.beginPath();const T=L/VEL[G?G.v:v.ve];for(let k=0;k<=24;k++){const z=10+(ap?150:120)*k/24,tz=Math.max(0,(z-L*.32)/VEL[G?G.v:v.ve]),p=pr(x+a*z+.5*30*ef*tz*tz,.2,z);k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();g.setLineDash([]);g.globalAlpha=1;
      if(ap){const z=162,tz=(z-L*.32)/VEL[G?G.v:v.ve],xx=x+a*z+.5*30*ef*tz*tz;pol([[xx-3.4,.2,z-7],[xx+a*8,.2,z+9],[xx+3.4,.2,z-7]],'#fff')}}
    const o=v.o,cosas=[];
    const pie=v.s.pie;for(let i=0;i<10;i++){const b=o?o.b[i]:{x:POS[i][0],z:POS[i][1],on:pie[i],cae:0};if(b.on)cosas.push([b.z,()=>bolo(b,o)])}
    const bx=o?o.x:v.x,bz=o?o.z:4;if(o?bz<z1-4:v.puede||v.s&&!v.s.over)cosas.push([bz,()=>bola(bx,bz,o&&o.canal?1:RB)]);
    cosas.sort((a,b)=>b[0]-a[0]).forEach(c=>c[1]());
    /* cartel superior, tapa el mecanismo */
    gr=g.createLinearGradient(t1[0],0,t2[0],0);gr.addColorStop(0,'#00f0ff');gr.addColorStop(1,'#ff00e6');{const n=g.createLinearGradient(0,0,w,0);n.addColorStop(0,'#123a7a');n.addColorStop(.5,'#3a1f8c');n.addColorStop(1,'#7a1580');g.fillStyle=n}g.fillRect(-5,-5,w+10,t2[1]+5);g.fillStyle=gr;g.fillRect(0,t2[1]-2,w,2.5);
    if(t2[1]>26){g.fillStyle='#eef0ff';g.font=`700 ${Math.min(22,t2[1]*.42)}px Segoe UI,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const n=pie.filter(Boolean).length;g.fillText(o?'':n===10?'Diez en pie':n===1?'Queda 1 bolo':`Quedan ${n} bolos`,w/2,t2[1]/2)}
    g.restore();g.strokeStyle='#ffffff1c';g.lineWidth=1;g.beginPath();g.roundRect(.5,.5,w-1,h-1,22);g.stroke();
    function bola(x,z,y){const p=pr(x,y,z),r=RB*p[2],s=pr(x,0,z);g.fillStyle='#0008';g.beginPath();g.ellipse(s[0],s[1],r*1.05,r*.3,0,0,7);g.fill();const c=g.createRadialGradient(p[0]-r*.35,p[1]-r*.4,r*.1,p[0],p[1],r);c.addColorStop(0,'#fff');c.addColorStop(.18,v.c);c.addColorStop(1,'#0b0a12');g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();g.strokeStyle=v.c;g.lineWidth=Math.max(1,r*.05);g.stroke();
      const gi=z/RB;g.fillStyle='#07070c';for(const [a,b] of [[-.2,.1],[.2,.1],[0,-.28]]){const yy=b*Math.cos(gi)-Math.sin(gi)*.75,zz=b*Math.sin(gi)+Math.cos(gi)*.75;if(zz>.15){g.beginPath();g.arc(p[0]+a*r,p[1]+yy*r*.9,r*.1,0,7);g.fill()}}}
    function bolo(b,o){const p=pr(b.x,0,b.z),s=p[2],c=b.cae?Math.min(1,(o.pasos-b.cae)*DT/.34):0,l=Math.hypot(b.dx||0,b.dz||1)||1,lado=(b.dx||0)/l,al=o&&o.fin?Math.max(0,1-Math.max(0,(o.pasos-o.fin)*DT-.7)*2.5):1;
      g.save();g.translate(p[0],p[1]);g.globalAlpha=b.cae?al:1;g.fillStyle='#0007';g.beginPath();g.ellipse(0,0,3*s,1*s,0,0,7);g.fill();
      const e=c*c;g.translate(0,-2.2*s*e);g.rotate(e*Math.PI/2*(lado>=0?1:-1)*Math.max(.35,Math.abs(lado)));g.scale(1,1-e*(1-Math.max(.45,Math.abs(lado)))*.7);g.scale(s,s);
      g.beginPath();g.moveTo(-1.1,0);g.bezierCurveTo(-1.9,-2.6,-2.5,-3.6,-2.4,-5);g.bezierCurveTo(-2.3,-7.2,-1,-8.6,-.95,-10.4);g.bezierCurveTo(-.9,-11.4,-1.3,-12,-1.3,-13.2);g.bezierCurveTo(-1.3,-15.5,1.3,-15.5,1.3,-13.2);g.bezierCurveTo(1.3,-12,.9,-11.4,.95,-10.4);g.bezierCurveTo(1,-8.6,2.3,-7.2,2.4,-5);g.bezierCurveTo(2.5,-3.6,1.9,-2.6,1.1,0);g.closePath();
      const f=g.createLinearGradient(-2.4,0,2.4,0);f.addColorStop(0,'#fff');f.addColorStop(.45,'#e9eaff');f.addColorStop(1,'#8c8bb8');g.fillStyle=f;g.fill();g.save();g.clip();g.fillStyle='#ff2bd6';g.fillRect(-3,-10.9,6,.75);g.fillStyle='#00c8e0';g.fillRect(-3,-9.6,6,.75);g.restore();g.restore()}
  }
  v.boton=()=>{q('#bo-t').textContent=v.apunta?'Lanzar':'Apuntar'};
  const da=()=>{if(!v.puede)return;if(!v.apunta){v.apunta=performance.now();v.boton();pide();return}const a=ang(performance.now());v.apunta=0;v.puede=false;v.boton();mia({x:v.x,a,e:v.e,v:v.ve})};
  const vel=n=>{v.ve=n;mesa.querySelectorAll('[data-ve]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.ve===n));pide()};
  q('#bo-t').onclick=da;q('#bo-e').oninput=e=>{v.e=+e.target.value;pide()};
  mesa.querySelectorAll('[data-ve]').forEach(b=>b.onclick=()=>vel(+b.dataset.ve));
  /* Gesto: a los lados coloca la bola; hacia arriba, la lanza. La dirección, la rapidez y la curva del trazo cuentan. */
  let ar=null;v.gesto=null;
  const pista=(x,y)=>{const s=Math.max(1e-3,(y-h*.02)/E);return [(x-w/2)/s,foco()/s-D]};
  const lee3=()=>{const p=ar.tr,a=p[0],b=p[p.length-1],A=pista(a.x,a.y),B=pista(b.x,b.y),dz=Math.max(12,B[1]-A[1]),an=Math.max(-.085,Math.min(.085,(B[0]-A[0])/dz)),l=Math.hypot(b.x-a.x,b.y-a.y)||1;
    let c=0;for(const q of p){const d=((q.x-a.x)*(b.y-a.y)-(q.y-a.y)*(b.x-a.x))/l/l;if(Math.abs(d)>Math.abs(c))c=d}
    c=Math.abs(c)<.035?0:c-Math.sign(c)*.035;const u=l/h/Math.max(.03,(b.t-a.t)/1000);return {a:an,e:Math.max(-1,Math.min(1,v.e+c*5)),v:u<.9?0:u<2?1:2}};
  cv.onpointerdown=e=>{if(!v.puede||ar||e.button)return;if(v.apunta)return da();cv.setPointerCapture(e.pointerId);const r=cv.getBoundingClientRect();ar={id:e.pointerId,r,x0:v.x,px:e.clientX,tr:[{x:e.clientX-r.left,y:e.clientY-r.top,t:e.timeStamp}]}};
  cv.onpointermove=e=>{if(!ar||e.pointerId!==ar.id||!v.puede)return;const q={x:e.clientX-ar.r.left,y:e.clientY-ar.r.top,t:e.timeStamp},a=ar.tr[0],sube=a.y-q.y;
    if(!v.gesto&&sube<18){v.x=Math.max(-16,Math.min(16,ar.x0+Math.round((e.clientX-ar.px)/(foco()/(D+4))*4)/4));if(Math.abs(q.y-a.y)<8||sube<0){ar.tr=[q]}}
    else{ar.tr.push(q);v.gesto=sube>=18?lee3():null}pide()};
  cv.onpointerup=e=>{if(!ar||e.pointerId!==ar.id)return;const m=v.gesto;ar=null;v.gesto=null;if(m&&v.puede){v.puede=false;vel(m.v);mia({x:v.x,a:m.a,e:m.e,v:m.v})}pide()};cv.onpointercancel=()=>{ar=null;v.gesto=null;pide()};
  v.tecla=e=>{if(!v.puede)return;if(e.key===' '){e.preventDefault();da()}else if(/^Arrow(Left|Right)$/.test(e.key)&&e.target.type!=='range'&&!v.apunta){v.x=Math.max(-16,Math.min(16,v.x+(e.key==='ArrowLeft'?-.5:.5)));pide()}};
  alMedir(cv,mide);v.mide=mide;return v;
}
JUEGOS.bolos.teclaVivo=e=>V&&V.cv.isConnected&&V.tecla(e);
JUEGOS.bolos._={corre,cuenta,total,TODOS,VEL};
}
