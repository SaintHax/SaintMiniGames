{
/* Fútbol Chapas. Campo de 200x124; el equipo 0 defiende x=0. Como en el billar, la física es
   reproducible (solo + - * / y raíz), así que online se envía únicamente el tiro.
   Piezas: 0 es el balón; después, las chapas del equipo 0 (la primera es el portero) y las del equipo 1. */
const W=200,H=124,RB=3.2,RC=6,RP=7,DT=1/240,VMAX=270,GOL=19,FON=11,CY=H/2,AC=14,AL=30,AG=34,ALG=46; // áreas: chica AC x 2·AL, grande AG x 2·ALG
const fuerza=f=>65+(VMAX-65)*f; // lo mínimo ya mueve la chapa; a tope, el balón cruza el campo entero
const radio=(i,n)=>!i?RB:(i-1)%n===0?RP:RC,equipo=(i,n)=>i?i<=n?0:1:-1,masa=(i,n)=>!i?.3:(i-1)%n===0?1.25:1;
const FORM={5:[[52,28],[52,96],[80,48],[80,76]],8:[[36,30],[36,94],[46,62],[64,40],[64,84],[84,22],[84,102]],11:[[34,18],[30,46],[30,78],[34,106],[54,34],[50,62],[54,90],[80,16],[74,44],[74,80],[80,108]].slice(0,10)};
function forma(n,saca){ // colocación inicial; una chapa del que saca queda junto al balón
  const b=[[W/2,CY]];for(let e=0;e<2;e++){const l=[[8,CY],...FORM[n].map(q=>q.slice())];if(e===saca)l[n-1]=[86,CY+5];else for(const q of l)if((q[0]-100)**2+(q[1]-CY)**2<26*26)q[0]=74;for(const [x,y] of l)b.push(e?[W-x,y]:[x,y])}return b}
function nueva(b,n,i,vx,vy){const o={n,i,x:b.map(q=>q[0]),y:b.map(q=>q[1]),vx:b.map(()=>0),vy:b.map(()=>0),r:b.map((_,k)=>radio(k,n)),m:b.map((_,k)=>masa(k,n)),toca:[],falta:0,gol:-1,pasos:0,ruido:0,fin:0,mov:b.map(()=>0)};o.vx[i]=vx;o.vy[i]=vy;o.mov[i]=1;return o}
const POSTE=[[0,CY-GOL],[0,CY+GOL],[W,CY-GOL],[W,CY+GOL]];
function paso(o){
  const {x,y,vx,vy,r,m}=o,N=x.length;let hay=false;o.ruido=0;
  for(let i=0;i<N;i++){if(!vx[i]&&!vy[i])continue;const v=Math.sqrt(vx[i]*vx[i]+vy[i]*vy[i]),q=v-((i?190:95)+v*.6)*DT;if(q<=0){vx[i]=vy[i]=0;continue}hay=true;
    vx[i]*=q/v;vy[i]*=q/v;x[i]+=vx[i]*DT;y[i]+=vy[i]*DT;const R=r[i],dy=y[i]-CY,hueco=dy<GOL-R*.35&&dy>-GOL+R*.35;
    let g=0;if(y[i]<R&&vy[i]<0){g=-vy[i];vy[i]*=-.62;y[i]=R}else if(y[i]>H-R&&vy[i]>0){g=vy[i];vy[i]*=-.62;y[i]=H-R}
    const dentro=x[i]<0||x[i]>W;
    if(!hueco&&!dentro){if(x[i]<R&&vx[i]<0){g=-vx[i];vx[i]*=-.62;x[i]=R}else if(x[i]>W-R&&vx[i]>0){g=vx[i];vx[i]*=-.62;x[i]=W-R}}
    if(dentro){if(dy>GOL-R&&vy[i]>0||dy<-GOL+R&&vy[i]<0)vy[i]*=-.3;y[i]=y[i]>CY+GOL-R?CY+GOL-R:y[i]<CY-GOL+R?CY-GOL+R:y[i]}
    const f=i?0:FON;if(x[i]<-f+(i?0:R)&&vx[i]<0){vx[i]*=i?-.4:-.12;x[i]=-f+(i?0:R)}else if(x[i]>W+f-(i?0:R)&&vx[i]>0){vx[i]*=i?-.4:-.12;x[i]=W+f-(i?0:R)}
    if(!dentro)for(const [a,b] of POSTE){const ex=x[i]-a,ey=y[i]-b,d2=ex*ex+ey*ey,t=R+1;if(d2<t*t&&d2){const d=Math.sqrt(d2),vn=(vx[i]*ex+vy[i]*ey)/d;x[i]=a+ex/d*t;y[i]=b+ey/d*t;if(vn<0){vx[i]-=1.6*vn*ex/d;vy[i]-=1.6*vn*ey/d;if(-vn>g)g=-vn}}}
    if(g>o.ruido)o.ruido=g;
    if(!i&&o.gol<0&&(x[0]<-RB||x[0]>W+RB)){o.gol=x[0]<0?0:1;o.fin=o.pasos}}
  for(let i=0;i<N-1;i++)for(let j=i+1;j<N;j++){if(!vx[i]&&!vy[i]&&!vx[j]&&!vy[j])continue;const dx=x[j]-x[i],dy=y[j]-y[i],t=r[i]+r[j],d2=dx*dx+dy*dy;if(d2>=t*t||!d2)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,im=1/m[i]+1/m[j],s=(t-d)/im;x[i]-=nx*s/m[i];y[i]-=ny*s/m[i];x[j]+=nx*s/m[j];y[j]+=ny*s/m[j];
    const ei=equipo(i,o.n),ej=equipo(j,o.n),eq=equipo(o.i,o.n);
    if(!i){if(o.toca[o.toca.length-1]!==j)o.toca.push(j)}else if(!o.toca.length&&!o.falta&&ei!==ej&&(ei===eq?o.mov[i]:o.mov[j]))o.falta=ei===eq?j:i;
    o.mov[i]=o.mov[j]=1;
    const vn=(vx[i]-vx[j])*nx+(vy[i]-vy[j])*ny;if(vn<=0)continue;hay=true;if(vn>o.ruido)o.ruido=vn;const k=(i?1.72:1.8)*vn/im;vx[i]-=k*nx/m[i];vy[i]-=k*ny/m[i];vx[j]+=k*nx/m[j];vy[j]+=k*ny/m[j]}
  o.pasos++;return hay&&o.pasos<2400&&!(o.fin&&o.pasos-o.fin>140);
}
const corre=(b,n,i,vx,vy)=>{const o=nueva(b,n,i,vx,vy);while(paso(o));return o};
const lim=(v,a,b)=>v<a?a:v>b?b:v;
/* Separa las chapas que se pisen o que ocupen un sitio reservado, sin mover las fijas */
function coloca(b,n,fijas=[],zona=null){
  for(let v=0;v<80;v++){let mal=false;
    for(let i=1;i<b.length;i++){const R=radio(i,n),q=b[i],por=(i-1)%n===0;if(fijas.includes(i))continue;
      if(!por)for(const e of [0,1]){const d=e?W-q[0]:q[0];if(d<AC+R&&Math.abs(q[1]-CY)<AL+R){mal=true;const s=AC+R-d,l=AL+R-Math.abs(q[1]-CY);if(s<=l+4)q[0]+=(e?-1:1)*(s+.1);else q[1]+=(q[1]<CY?-1:1)*(l+.1)}}
      if(zona&&zona(q,R,i))mal=true;q[0]=lim(q[0],R,W-R);q[1]=lim(q[1],R,H-R)}
    for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const t=radio(i,n)+radio(j,n)+.3;let dx=b[j][0]-b[i][0],dy=b[j][1]-b[i][1],d=Math.sqrt(dx*dx+dy*dy);if(d>=t)continue;mal=true;if(!d){dx=1;dy=.3;d=1.05}
      const fi=!i||fijas.includes(i),fj=fijas.includes(j),s=(t-d)*(fi||fj?1:.5)+.05;if(!fi){b[i][0]-=dx/d*s;b[i][1]-=dy/d*s}if(!fj){b[j][0]+=dx/d*s;b[j][1]+=dy/d*s}}
    if(!mal)break}
  for(let i=1;i<b.length;i++)b[i]=[lim(b[i][0],radio(i,n),W-radio(i,n)),lim(b[i][1],radio(i,n),H-radio(i,n))];return b}
/* El portero que está en su área chica se pone solo entre el balón y la portería */
function porteros(s,quien){for(const e of quien){const i=1+e*s.n,q=s.b[i],d=e?W-q[0]:q[0];if(d>AC+RP||Math.abs(q[1]-CY)>AL+RP)continue;
  const gx=e?W:0,dx=s.b[0][0]-gx,dy=s.b[0][1]-CY,l=Math.sqrt(dx*dx+dy*dy)||1,a=9.5,p=[lim(gx+dx/l*a,RP+.2,W-RP-.2),lim(CY+dy/l*a*1.15,CY-GOL+2,CY+GOL-2)];if((p[0]-s.b[0][0])**2+(p[1]-s.b[0][1])**2>(RP+RB+1.5)**2)s.b[i]=p}}
const usables=(s,p)=>s.ex||rango(s.n).map(k=>1+p*s.n+k),lado=(p,x)=>p?W-x:x; // distancia desde la portería propia
function saque(s,p){s.b=forma(s.n,p);s.t=p;s.ex=null;s.extra=false}
function despeje(s,p){ // saque de portería para p
  s.b[0]=[p?W-21:21,CY];const i=1+p*s.n;s.b[i]=[p?W-RP-.5:RP+.5,CY];s.t=p;s.ex=null;s.extra=false;
  coloca(s.b,s.n,[i],(q,R)=>{const d=lado(p,q[0]);if(d<AG+R&&Math.abs(q[1]-CY)<ALG+R){q[0]+=(p?-1:1)*(AG+R-d+.1);return true}})}
function penalti(s,p){ // lo tira p
  const e=1-p,sx=e?1:-1,gx=e?W:0;s.b[0]=[gx-sx*25,CY];const i=1+p*s.n+s.n-1,k=1+e*s.n;s.b[i]=[gx-sx*37,CY];s.b[k]=[gx-sx*(RP+.3),CY];
  coloca(s.b,s.n,[i,k],(q,R)=>{const d=lado(e,q[0]);if(d<AG+12+R&&Math.abs(q[1]-CY)<ALG+R){q[0]+=(e?-1:1)*(AG+12+R-d+.1);return true}});s.t=p;s.ex=[i];s.extra=false}
function fin(s){const [a,b]=s.g,n=s.tiros[0]+s.tiros[1];if(s.meta<10){if(Math.max(a,b)>=s.meta)return s.over={g:[a>b?0:1]};if(n<160)return}else if(s.tiros[0]<s.meta||s.tiros[1]<s.meta)return;
  if(a!==b)return s.over={g:[a>b?0:1]};if(n>=(s.meta<10?200:2*s.meta+20))return s.over={g:[]};if(!s.oro){s.oro=true;s.msg+='. Empate: gana el siguiente gol'}}
JUEGOS.chapas={nombre:'Fútbol Chapas',min:2,max:2,
  ops:[{k:'n',t:'Chapas por equipo',v:[[5,'5'],[8,'8'],[11,'11']],d:5},{k:'meta',t:'Final del partido',v:[[2,'A 2 goles'],[3,'A 3 goles'],[15,'15 turnos'],[25,'25 turnos']],d:3},{k:'guia',t:'Guía de puntería',v:[[1,'Con guía'],[0,'Sin guía']],d:1}],
  reglas:['En cada turno das <b>un toque</b> a una de tus chapas para mover el balón. Después le toca al rival.','<b>Tirar:</b> arrastra hacia atrás desde una chapa tuya y suelta. Cuanto más atrás, más fuerte. Si vuelves al principio, no tira. Con teclado: flechas arriba y abajo para cambiar de chapa, a los lados para girar, y mantén y suelta la barra espaciadora.','<b>Pase:</b> si el balón que tocas llega a otra chapa tuya sin rozar a un rival, tienes un toque más con una de las chapas del pase. Solo uno por turno.','<b>Falta:</b> tocar una chapa rival antes que el balón. El rival juega con dos toques. Si es dentro de tu área grande, es <b>penalti</b>.','<b>Gol:</b> solo vale si el balón estaba en campo rival al tirar. Si marcas desde tu campo, saca de portería el rival. En propia puerta vale siempre. Tras un gol saca quien lo recibe.','<b>Portero:</b> mientras esté en su área chica, se coloca solo delante del balón antes de cada tiro rival. También puedes jugar con él. Las demás chapas no pueden quedarse en las áreas chicas.','El campo tiene vallas: el balón rebota y no hay saques de banda.','<b>Final:</b> gana quien llega a los goles elegidos o quien va por delante al acabar los turnos. Si hay empate a turnos, gana el siguiente gol, con diez turnos más por equipo como máximo. A goles, el límite son 80 turnos por equipo.'],
  crea(n,o,ini){const s={n:o.n,meta:o.meta,guia:o.guia,g:[0,0],tiros:[0,0],oro:false,dos:false,pase:false,pen:false,msg:`Saca {${ini%2}}`};saque(s,ini%2);return s},
  turnos:s=>[s.t],jugadas:()=>[],
  vale:(s,p,m)=>!!m&&usables(s,p).includes(m.i)&&['dx','dy','f'].every(k=>Number.isFinite(m[k]))&&m.dx*m.dx+m.dy*m.dy>1e-6&&m.f>=.05&&m.f<=1,
  aplica(s,p,m){
    const n=s.n,r=1-p,l=Math.sqrt(m.dx*m.dx+m.dy*m.dy),v=fuerza(m.f),vx=m.dx/l*v,vy=m.dy/l*v,o=corre(s.b,n,m.i,vx,vy),ataca=lado(p,s.b[0][0])>W/2+.5,{extra:era,dos,pase,pen}=s;
    s.tiro={n:((s.tiro&&s.tiro.n)||0)+1,b:s.b,i:m.i,vx,vy,p,ms:Math.round(o.pasos*DT*1000)+(o.gol>=0&&!o.falta?1300:350)};
    const falta=o.falta,donde=falta&&[o.x[falta],o.y[falta]];if(!era)s.tiros[p]++;s.b=rango(o.x.length).map(i=>[o.x[i],o.y[i]]);s.ex=null;s.extra=s.dos=s.pase=s.pen=false;s.tiro.gol=-1;
    const orden=()=>{if(s.b[0][0]<RB||s.b[0][0]>W-RB)s.b[0][0]=lim(s.b[0][0],RB+.1,W-RB-.1);coloca(s.b,n)};
    if(falta){ // el balón vuelve a donde estaba
      s.b[0]=s.tiro.b[0].slice();const q=s.tiro.b[falta],area=lado(p,q[0])<AG&&Math.abs(q[1]-CY)<ALG;
      if(area){s.msg=`Penalti: {${p}} toca al rival antes que el balón`;penalti(s,r);s.pen=true}else{s.msg=`Falta de {${p}}: toca al rival antes que el balón. {${r}} tiene dos toques`;orden();s.t=r;s.dos=true}}
    else if(o.gol===p){s.g[r]++;s.tiro.gol=r;s.msg=`Gol en propia puerta de {${p}}`;saque(s,p)}
    else if(o.gol===r&&(ataca||pen)){s.g[p]++;s.tiro.gol=p;s.msg=`¡Gol de {${p}}!`;saque(s,r)}
    else if(o.gol===r){s.msg=`{${p}} marca desde su campo y no vale. Saca de portería {${r}}`;despeje(s,r)}
    else{orden();const i=o.toca.findIndex(k=>equipo(k,n)===r),mios=[...new Set((i<0?o.toca:o.toca.slice(0,i)).filter(k=>equipo(k,n)===p))];
      if(dos){s.extra=s.pase=true;s.msg=`{${p}} tiene otro toque`}
      else if(mios.length>1&&(!era||pase)){s.extra=true;s.ex=mios;s.msg=`Pase de {${p}}: otro toque`}
      else{s.msg=o.toca.length?'':`{${p}} no toca el balón`;s.t=r}}
    if(!s.pen)porteros(s,s.extra?[r]:[0,1]);
    if(!s.extra)fin(s)},
  ia(s,p,nv){
    const n=s.n,r=1-p,B=s.b[0],gx=p?0:W,cs=[],u=usables(s,p),gana=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5,puede=lado(p,B[0])>W/2+.5||s.pen;
    const mira=(i,tx,ty,f)=>{const dx=tx-B[0],dy=ty-B[1],l=Math.sqrt(dx*dx+dy*dy)||1,R=radio(i,n)+RB-.4,ax=B[0]-dx/l*R-s.b[i][0],ay=B[1]-dy/l*R-s.b[i][1],d=Math.sqrt(ax*ax+ay*ay)||1,cos=(ax*dx+ay*dy)/(d*l);if(cos<.15&&d>1)return;cs.push([cos*2-d/90,{i,dx:ax/d,dy:ay/d,f:lim(f+d/420+(1-cos)*.2,.1,1)}])};
    for(const i of u){for(const y of [CY-GOL+5,CY-6,CY+6,CY+GOL-5])for(const f of [.55,.95])mira(i,gx,y,f);mira(i,gx,-H+CY,.8);mira(i,gx,2*H-CY,.8);
      for(let k=1;k<n;k++){const j=1+p*n+k;if(j!==i)mira(i,s.b[j][0],s.b[j][1],.12+Math.hypot(s.b[j][0]-B[0],s.b[j][1]-B[1])/330)}
      const dx=B[0]-s.b[i][0],dy=B[1]-s.b[i][1],l=Math.sqrt(dx*dx+dy*dy);for(const f of [.25,.6,.9])cs.push([-l/70,{i,dx:dx/l,dy:dy/l,f}])}
    for(const c of cs)c[0]+=Math.random()*.6;cs.sort((a,b)=>b[0]-a[0]);
    const nota=m=>{const o=corre(s.b,n,m.i,m.dx*fuerza(m.f),m.dy*fuerza(m.f));if(o.falta)return -400;if(o.gol===p)return -2000;if(o.gol===r)return puede?1000:-120;
      const x=o.x[0],y=o.y[0],i=o.toca.findIndex(k=>equipo(k,n)===r),mios=new Set((i<0?o.toca:o.toca.slice(0,i)).filter(k=>equipo(k,n)===p)).size,extra=mios>1&&!s.extra;let v=lado(p,x)*.5;if(!o.toca.length)v-=70;if(extra)v+=45+(lado(p,x)>W/2?25:0);
      let dr=1e9,dm=1e9;for(let k=1;k<=2*n;k++){const d=Math.sqrt((o.x[k]-x)**2+(o.y[k]-y)**2);if(equipo(k,n)===r)dr=Math.min(dr,d);else dm=Math.min(dm,d)}
      if(!extra)v+=Math.min(dr,60)*.5-(lado(p,x)<W*.45&&dr<40?40:0)-Math.abs(y-CY)*.08;else v-=dm*.2;return v};
    const l=cs.slice(0,[10,34,70][nv]).map(c=>[nota(c[1]),c[1]]).sort((a,b)=>b[0]-a[0]);let m=l[0][1];
    if(nv===2){const t=l.slice(0,6).map(([v,q])=>{let z=v;for(const a of [-.012,.012])z+=nota({...q,dx:q.dx-q.dy*a,dy:q.dy+q.dx*a});return [z,q]}).sort((a,b)=>b[0]-a[0]);m=t[0][1]}
    const a=gana()*[.13,.045,.012][nv];return {i:m.i,dx:m.dx-m.dy*a,dy:m.dy+m.dx*a,f:lim(m.f*(1+gana()*[.25,.1,.03][nv]),.06,1)}},
  info:(s,p)=>`${s.g[p]} ${s.g[p]===1?'gol':'goles'}${s.meta>9?`, turno ${Math.min(s.tiros[p]+(s.t===p&&!s.extra&&!s.over?1:0),s.meta+10)} de ${s.oro?s.meta+10:s.meta}`:''}`,
  pinta:()=>`<div class="fisica"><canvas class="lienzo" aria-label="Campo de chapas"></canvas></div>`,
  vivo(mesa,s,yo,u,nuevo){
    if(!V||V.cv!==mesa.querySelector('canvas'))V=monta(mesa);
    V.s=s;V.yo=yo;V.giro=u.giro;V.col=u.col;V.puede=u.puede&&!nuevo;V.f=0;V.tira=null;clearInterval(V.carga);V.carga=0;
    if(nuevo){const t=s.tiro;V.o=nueva(t.b,s.n,t.i,t.vx,t.vy);V.t0=performance.now()+120;V.hechos=0;V.P=t.b.map(q=>q.slice())}
    else{V.o=null;if(V.puede){const l=usables(s,yo);if(!l.includes(V.sel))V.sel=null;const z=s.b[0],e=V.sel??mejores(l,i=>-((s.b[i][0]-z[0])**2+(s.b[i][1]-z[1])**2)-(lado(yo,s.b[i][0])>lado(yo,z[0])?2500:0))[0];V.elige(e)}else V.sel=null}
    V.pide()}
};
let V=null;
/* Los doce pentágonos del balón, como en uno de verdad */
const PENT=(()=>{const f=(1+Math.sqrt(5))/2,l=Math.hypot(1,f),r=[];for(const a of [1,-1])for(const b of [f,-f])r.push([0,a/l,b/l],[a/l,b/l,0],[b/l,0,a/l]);return r})();
function monta(mesa){
  const cv=mesa.querySelector('canvas'),g=cv.getContext('2d'),v={cv,raf:0,sel:null,f:0,dir:[1,0],P:null,bal:PENT.map(q=>q.slice()),carga:0};
  const pide=v.pide=()=>{if(!v.raf)v.raf=requestAnimationFrame(cuadro)};let ta=0;
  function cuadro(t){v.raf=0;if(!cv.isConnected||!v.s)return;const o=v.o,dt=Math.min(.05,(t-ta)/1000||0);ta=t;let sg=false;
    if(o){const n=Math.floor((t-v.t0)/1000/DT);let vivo=true,ru=0;while(v.hechos<n&&vivo){vivo=paso(o);v.hechos++;if(o.ruido>ru)ru=o.ruido;if(o.gol>=0&&!v.oido&&!o.falta){v.oido=true;suena('premio')}}if(ru>14)suena('bola',Math.min(1,ru/190));sg=vivo||t<v.t0||o.gol>=0}else v.oido=false;
    const m=o?o.x.map((x,i)=>[x,o.y[i]]):v.s.b;if(!v.P||v.P.length!==m.length||o)v.P=m.map(q=>q.slice());else{const k=1-Math.exp(-dt*11);for(let i=0;i<m.length;i++){const p=v.P[i],a=m[i][0]-p[0],b=m[i][1]-p[1];if(Math.abs(a)+Math.abs(b)<.08){p[0]=m[i][0];p[1]=m[i][1]}else{p[0]+=a*k;p[1]+=b*k;sg=true}}}
    dibuja(t);if(sg)pide()}
  const c=campo(cv,W,H,15,()=>v.giro,t=>{if(v.s&&v.P)dibuja(t);else pide()});
  const dientes=(R,n=21)=>{g.beginPath();for(let k=0;k<n*2;k++){const a=k*Math.PI/n,q=k%2?R:R*.915;k?g.lineTo(Math.cos(a)*q,Math.sin(a)*q):g.moveTo(q,0)}g.closePath()};
  function chapa(x,y,R,col,txt){g.save();g.translate(x,y);g.fillStyle='#0007';g.beginPath();g.arc(.7,1,R,0,7);g.fill();g.rotate(c.ang());const hn=hondo(col);
    let q=g.createLinearGradient(-R,-R,R,R);q.addColorStop(0,'#fff');q.addColorStop(.35,mezcla(col,'#ffffff',.35));q.addColorStop(.7,hn);q.addColorStop(1,mezcla(hn,'#0b0a12',.5));dientes(R);g.fillStyle=q;g.fill();g.lineWidth=.3;g.strokeStyle='#0b0a12';g.stroke();
    q=g.createLinearGradient(-R,-R,R,R);q.addColorStop(0,mezcla(hn,'#0b0a12',.35));q.addColorStop(1,mezcla(col,'#ffffff',.15));g.fillStyle=q;g.beginPath();g.arc(0,0,R*.8,0,7);g.fill();
    q=g.createLinearGradient(-R*.5,-R*.7,R*.5,R*.7);q.addColorStop(0,mezcla(col,'#ffffff',.25));q.addColorStop(1,hn);g.fillStyle=q;g.beginPath();g.arc(0,0,R*.7,0,7);g.fill();
    if(txt==='P'){g.save();g.translate(0,R*.08);g.scale(R*.025,R*.025);g.fillStyle='#0b0a12a0';g.save();g.translate(0,2.5);g.fill(COR);g.restore();g.fillStyle='#ffe27a';g.fill(COR);g.restore()}
    else{g.font=`800 ${R*.86}px Segoe UI,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#0b0a1299';g.fillText(txt,0,R*.13);g.fillStyle='#fff';g.fillText(txt,0,R*.05)}
    g.strokeStyle='#ffffff90';g.lineWidth=R*.07;g.beginPath();g.arc(0,0,R*.75,3.5,4.7);g.stroke();g.restore()}
  const COR=new Path2D('M-17-7l8 6L0-15 9-1l8-6-4 19h-26z');for(const [x,y,r] of [[-17,-9,2.6],[17,-9,2.6],[0,-17,2.8]]){COR.moveTo(x+r,y);COR.arc(x,y,r,0,7)}
  let bx=null,by=0;
  function balon(x,y){if(bx!==null){const dx=x-bx,dy=y-by,l=Math.hypot(dx,dy);if(l>.01&&l<25){const a=l/RB,ux=-dy/l,uy=dx/l,co=Math.cos(a),se=Math.sin(a);v.bal=v.bal.map(w=>{const pt=(ux*w[0]+uy*w[1])*(1-co);return [w[0]*co+uy*w[2]*se+ux*pt,w[1]*co-ux*w[2]*se+uy*pt,w[2]*co+(ux*w[1]-uy*w[0])*se]})}}bx=x;by=y;
    g.fillStyle='#0008';g.beginPath();g.arc(x+.8,y+1.1,RB,0,7);g.fill();g.save();g.beginPath();g.arc(x,y,RB,0,7);g.fillStyle='#fff';g.fill();g.clip();g.fillStyle='#17152a';for(const [a,b,z] of v.bal){if(z<.05)continue;g.save();g.translate(x+a*RB,y+b*RB);g.rotate(Math.atan2(b,a));g.scale(Math.max(.15,z),1);g.beginPath();for(let k=0;k<5;k++)g.lineTo(Math.cos(k*1.2566)*RB*.37,Math.sin(k*1.2566)*RB*.37);g.closePath();g.fill();g.restore()}
    const q=g.createRadialGradient(x-RB*.4,y-RB*.4,RB*.2,x,y,RB);q.addColorStop(0,'#fff0');q.addColorStop(1,'#1a1640a0');g.fillStyle=q;g.fillRect(x-RB,y-RB,2*RB,2*RB);g.restore();g.strokeStyle='#0b0a12';g.lineWidth=.35;g.beginPath();g.arc(x,y,RB,0,7);g.stroke()}
  function dibuja(t){
    const s=v.s;if(!s||!v.P)return;const o=v.o,n=s.n,col=v.col;c.prepara(g);const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
    let q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,col[0]);q.addColorStop(1,col[1]);
    /* valla */
    rr(-14,-14,W+28,H+28,12);{const m=g.createLinearGradient(0,-14,0,H+14);m.addColorStop(0,'#40359c');m.addColorStop(.5,'#1d1650');m.addColorStop(1,'#33156b');g.fillStyle=m}g.fill();g.lineWidth=1;g.strokeStyle=q;g.stroke();
    /* césped */
    rr(-2,-2,W+4,H+4,4);g.fillStyle='#07131c';g.fill();for(let k=0;k<10;k++){g.fillStyle=k%2?'#0b6a62':'#0d7a6c';g.fillRect(k*20,0,20.1,H)}{const m=g.createRadialGradient(W/2,CY,20,W/2,CY,130);m.addColorStop(0,'#19c7a033');m.addColorStop(1,'#050a2099');g.fillStyle=m;g.fillRect(0,0,W,H)}
    for(let e=0;e<2;e++){g.save();if(e){g.translate(W,0);g.scale(-1,1)}g.fillStyle='#080714';g.fillRect(-FON-.5,CY-GOL,FON+.6,2*GOL);g.strokeStyle='#ffffff30';g.lineWidth=.3;g.beginPath();for(let k=1;k<5;k++){g.moveTo(-k*2.3,CY-GOL);g.lineTo(-k*2.3,CY+GOL)}for(let y=-GOL+3.8;y<GOL;y+=3.8){g.moveTo(-FON,CY+y);g.lineTo(0,CY+y)}g.stroke();g.strokeStyle=col[e];g.lineWidth=1.4;g.beginPath();g.moveTo(0,CY-GOL);g.lineTo(-FON,CY-GOL);g.lineTo(-FON,CY+GOL);g.lineTo(0,CY+GOL);g.stroke();
      g.strokeStyle='#ffffffb0';g.lineWidth=.7;g.strokeRect(0,CY-AL,AC,2*AL);g.strokeRect(0,CY-ALG,AG,2*ALG);g.beginPath();g.arc(25,CY,16,-.97,.97);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(25,CY,.9,0,7);g.fill();g.beginPath();g.arc(0,CY-GOL,1.3,0,7);g.arc(0,CY+GOL,1.3,0,7);g.fill();g.restore()}
    g.strokeStyle='#ffffffb0';g.lineWidth=.7;g.strokeRect(0,0,W,H);g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.moveTo(W/2+18,CY);g.arc(W/2,CY,18,0,7);g.stroke();
    g.save();g.translate(W/2,CY);g.rotate(c.ang());g.scale(.62,.62);g.translate(0,3.9);g.globalAlpha=.13;g.fillStyle='#fff';g.fill(COR);g.restore();
    const u=v.puede&&!o?usables(s,v.yo):[];
    for(const i of u){const [x,y]=v.P[i];g.strokeStyle=i===v.sel?'#fff':'#ffffff80';g.lineWidth=i===v.sel?1.1:.6;g.beginPath();g.arc(x,y,radio(i,n)+1.4,0,7);g.stroke()}
    if(v.puede&&!o&&v.sel){const [x,y]=v.P[v.sel],[dx,dy]=v.dir,R=radio(v.sel,n);
      if(s.guia){let tm=1e9,go=-1;for(let k=0;k<v.P.length;k++){if(k===v.sel)continue;const ex=v.P[k][0]-x,ey=v.P[k][1]-y,pr=ex*dx+ey*dy,T=R+radio(k,n),d2=ex*ex+ey*ey-pr*pr;if(pr>0&&d2<T*T){const z=pr-Math.sqrt(T*T-d2);if(z<tm){tm=z;go=k}}}
        const tw=Math.min(dx>0?(W-R-x)/dx:dx<0?(R-x)/dx:1e9,dy>0?(H-R-y)/dy:dy<0?(R-y)/dy:1e9);if(tw<tm){tm=tw;go=-1}tm=Math.max(0,tm);const fx=x+dx*tm,fy=y+dy*tm,mal=go>0&&equipo(go,n)!==v.yo;
        g.strokeStyle='#fff';g.lineWidth=.6;g.setLineDash([2.2,2.2]);g.beginPath();g.moveTo(x+dx*R,y+dy*R);g.lineTo(fx,fy);g.stroke();g.setLineDash([]);g.strokeStyle=mal?'#ff3b5c':'#ffffffd0';g.beginPath();g.arc(fx,fy,R,0,7);g.stroke();
        if(go===0){const ex=v.P[0][0]-fx,ey=v.P[0][1]-fy,l=Math.hypot(ex,ey)||1;g.strokeStyle='#ffe27a';g.lineWidth=.9;g.beginPath();g.moveTo(v.P[0][0]+ex/l*RB,v.P[0][1]+ey/l*RB);{const z=v.f>0?8+v.f*48:20;g.lineTo(v.P[0][0]+ex/l*z,v.P[0][1]+ey/l*z)};g.stroke()}}
      const l=v.f>0?8+v.f*34:9,a=x+dx*(R+l),b=y+dy*(R+l),w=v.f>0?2.6:1.6;const m=g.createLinearGradient(x,y,a,b);m.addColorStop(0,'#00f0ff');m.addColorStop(1,v.f>.7?'#ff2bd6':'#8f7bff');g.strokeStyle=m;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x+dx*(R+1.5),y+dy*(R+1.5));g.lineTo(a,b);g.stroke();g.lineCap='butt';g.fillStyle=v.f>.7?'#ff2bd6':'#8f7bff';g.beginPath();g.moveTo(a+dx*4.5,b+dy*4.5);g.lineTo(a-dy*3,b+dx*3);g.lineTo(a+dy*3,b-dx*3);g.fill();
      if(v.f>0){g.save();g.translate(x-dx*(R+9),y-dy*(R+9));g.rotate(c.ang());g.font='800 7px Segoe UI,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=1.6;g.strokeStyle='#0b0a12';g.strokeText(Math.round(v.f*100)+' %',0,0);g.fillStyle='#fff';g.fillText(Math.round(v.f*100)+' %',0,0);g.restore()}}
    for(let i=1;i<v.P.length;i++){const k=(i-1)%n;chapa(v.P[i][0],v.P[i][1],radio(i,n),col[equipo(i,n)],k?String(k+1):'P')}
    balon(v.P[0][0],v.P[0][1]);
    if(o&&o.gol>=0&&!o.falta){const p=s.tiro.gol,k=Math.min(1,(o.pasos-o.fin)/30);g.save();g.translate(W/2,CY);g.rotate(c.ang());g.scale(.6+.4*k,.6+.4*k);g.globalAlpha=k;g.font=`900 ${p<0?17:34}px Segoe UI,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#0b0a12';const x=p<0?'No vale':'¡GOL!';g.strokeText(x,0,0);g.fillStyle=p<0?'#fff':col[p];g.fillText(x,0,0);g.restore()}
  }
  const apunta=(x,y)=>{const l=Math.hypot(x,y);if(l>1e-3)v.dir=[x/l,y/l]};
  v.elige=i=>{v.sel=i;const z=v.s.b[0],q=v.s.b[i];apunta(z[0]-q[0],z[1]-q[1]);pide()};
  const dispara=()=>{const f=v.f;v.f=0;if(!v.puede||f<.07||!v.sel)return pide();v.puede=false;mia({i:v.sel,dx:v.dir[0],dy:v.dir[1],f});pide()};
  cv.onpointerdown=e=>{if(!v.puede||v.tira||e.button)return;const m=c.aMesa(e),l=usables(v.s,v.yo),d=i=>Math.hypot(v.s.b[i][0]-m[0],v.s.b[i][1]-m[1]),i=l.slice().sort((a,b)=>d(a)-d(b))[0];if(d(i)<Math.max(RC*1.9,26/c.k)&&i!==v.sel)v.elige(i);
    cv.setPointerCapture(e.pointerId);v.tira={id:e.pointerId,m,dir:v.dir};pide()};
  cv.onpointermove=e=>{if(!v.tira){if(e.pointerType==='mouse'&&v.puede){const m=c.aMesa(e);cv.style.cursor=usables(v.s,v.yo).some(i=>Math.hypot(v.s.b[i][0]-m[0],v.s.b[i][1]-m[1])<RC+2)?'grab':'default'}return}if(e.pointerId!==v.tira.id||!v.puede)return;const m=c.aMesa(e),x=v.tira.m[0]-m[0],y=v.tira.m[1]-m[1],l=Math.hypot(x,y)*c.k,tope=Math.min(260,Math.max(130,c.k*46));if(l<12){v.f=0;v.dir=v.tira.dir}else{apunta(x,y);v.f=Math.min(1,(l-8)/tope)}pide()};
  cv.onpointerup=e=>{if(!v.tira||e.pointerId!==v.tira.id)return;v.tira=null;dispara()};cv.onpointercancel=()=>{v.tira=null;v.f=0;pide()};
  const suelta=e=>{if(!cv.isConnected)return removeEventListener('keyup',suelta);if(e.key===' '&&v.carga){clearInterval(v.carga);v.carga=0;dispara()}};addEventListener('keyup',suelta);
  v.tecla=e=>{if(!v.puede)return;if(e.key===' '){e.preventDefault();if(v.carga||e.repeat)return;const t0=performance.now();v.carga=setInterval(()=>{if(!cv.isConnected)return clearInterval(v.carga);const x=(performance.now()-t0)/1300%2;v.f=x>1?2-x:x;pide()},16)}
    else if(e.key==='Escape'){clearInterval(v.carga);v.carga=0;v.tira=null;v.f=0;pide()}
    else if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const l=usables(v.s,v.yo);v.elige(l[(l.indexOf(v.sel)+(e.key==='ArrowUp'?1:l.length-1))%l.length])}
    else if(/^Arrow/.test(e.key)){e.preventDefault();const a=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?.008:.035),[x,y]=v.dir;apunta(x-y*a,y+x*a);pide()}};
  return v;
}
JUEGOS.chapas.teclaVivo=e=>V&&V.cv.isConnected&&V.tecla(e);
JUEGOS.chapas._={corre,fuerza,forma,W,H,CY,usables,vista:()=>V};
}
