{
/* Pinball en solitario. Mesa de 100x190; el carril de lanzamiento está a la derecha (x>91).
   Cada mapa es una lista de piezas; el motor es el mismo para todos. */
const W=100,H=190,RB=2.6,DT=1/600,VMAX=330;
const hip=(x,y)=>Math.sqrt(x*x+y*y),espejo=l=>l.map(([x,y])=>[91-x,y]);
/* b: bumpers [x,y,r] · mv: bumpers móviles [x,y,r,ax,ay,seg,fase] · d: bancos de dianas [[x1,y1,x2,y2],…]
   l: luces de carril [x,y] · mu: muros · po: postes [x,y,r] · g: molinetes [x,y,ancho] · h: agujeros [x,y,vx,vy]
   p: portales [x,y,x2,y2] · ro: aspas giratorias [x,y,largo,vel] · im: imanes [x,y,radio,fuerza]
   al: palas extra [x,y,lado,largo] · gr: gravedad · co: corriente lateral */
const MAPAS=[
{id:'clasica',n:'Neón',c:['#00f0ff','#ff00e6'],b:[[30,52,6],[60,52,6],[45,72,6]],l:[[30,24],[45,20],[60,24]],mu:[[[37.5,19],[37.5,28]],[[52.5,19],[52.5,28]]],d:[[[2.5,86,2.5,92],[2.5,95,2.5,101],[2.5,104,2.5,110]]],g:[[80,72,12]],mu2:[[[74,60],[74,84]]],h:[[15,62,60,60]],t:'Tres bumpers, carriles y molinete.'},
{id:'orbita',n:'Órbita',c:['#8f7bff','#00e5ff'],gr:105,b:[[45,62,9]],mv:[[45,62,3.6,22,22,5,0],[45,62,3.6,22,22,5,2.1],[45,62,3.6,22,22,5,4.2]],l:[[16,38],[45,18],[74,38]],d:[[[2.5,96,2.5,102],[2.5,105,2.5,111],[14,112,20,116]],[[88.5,96,88.5,102],[88.5,105,88.5,111],[77,112,71,116]]],h:[[9,80,70,-60]],t:'Poca gravedad y tres lunas girando alrededor de un planeta.'},
{id:'abismo',n:'Abismo',c:['#1fd1c1','#2f7dff'],gr:105,co:46,b:[[22,60,5],[69,60,5],[45,44,5],[45,86,5]],p:[[10,94,78,32],[81,96,18,32]],l:[[33,72],[57,72],[45,64]],d:[[[30,108,37,108],[41.5,108,49.5,108],[54,108,61,108]]],t:'La corriente empuja la bola y los portales la llevan arriba.'},
{id:'casino',n:'Casino',c:['#ffc51f','#ff3b5c'],b:[[45,34,5.5],[28,46,5.5],[62,46,5.5]],d:[[[2.5,66,2.5,72],[2.5,75,2.5,81],[2.5,84,2.5,90]],[[88.5,66,88.5,72],[88.5,75,88.5,81],[88.5,84,88.5,90]]],h:[[45,66,0,-150]],mu:[[[36,74],[36,62]],[[54,74],[54,62]]],g:[[18,56,11],[73,56,11]],l:[[24,96],[45,92],[67,96]],t:'Dos bancos de dianas y un agujero en el centro.'},
{id:'fabrica',n:'Fábrica',c:['#ff8a2b','#ffc51f'],ro:[[24,60,10,2.4],[66,60,10,-2.4],[45,96,9,3]],b:[[45,38,6],[45,72,4.5]],l:[[12,40],[78,40],[45,24]],d:[[[2.5,92,2.5,98],[2.5,101,2.5,107]],[[88.5,92,88.5,98],[88.5,101,88.5,107]]],t:'Aspas en marcha que golpean la bola en cualquier dirección.'},
{id:'volcan',n:'Volcán',c:['#ff3b2f','#ffb61f'],gr:200,b:[[30,84,5],[60,84,5],[18,64,4.5],[73,64,4.5],[45,96,4.5]],h:[[45,46,120,-170]],mu:[[[27,70],[38,44]],[[64,70],[53,44]]],l:[[26,34],[45,28],[64,34]],d:[[[12,100,18,104],[73,104,79,100]]],t:'Gravedad fuerte. Mete la bola en el cráter y saldrá disparada.'},
{id:'castillo',n:'Castillo',c:['#9d6bff','#ff2bd6'],d:[[[27,66,33.5,66],[36,66,42.5,66],[48.5,66,55,66],[57.5,66,64,66]]],mu:[[[24,66],[24,46]],[[67,66],[67,46]]],h:[[45.5,50,40,140]],b:[[16.5,48,4.5],[77,56,5],[31,90,4.5],[60,90,4.5]],l:[[34,34],[45.5,30],[57,34]],g:[[45.5,104,14]],t:'Derriba la muralla de dianas para llegar al agujero.'},
{id:'laberinto',n:'Laberinto',c:['#2ee89a','#00c2d9'],mu:[[[14,46],[34,54]],[[77,46],[57,54]],[[27,76],[45,68],[64,76]],[[8,84],[20,92]],[[83,84],[71,92]],[[34,100],[45,95],[57,100]]],po:[[45,42,1.6],[45,84,1.6]],b:[[45,56,4.2],[24,65,4],[67,65,4]],l:[[36,44],[54,44],[14,72],[76,72]],d:[[[27,28,33,26],[58,26,64,28]]],t:'Rampas en zigzag con luces entre los pasillos.'},
{id:'tormenta',n:'Tormenta',c:['#5aa2ff','#ffe14a'],im:[[24,62,17,520],[67,62,17,520],[45,96,15,480]],mv:[[45,42,5,26,0,3.4,0],[45,78,4.5,24,0,4.2,1.6]],l:[[20,38],[45,24],[70,38]],d:[[[2.5,84,2.5,90],[2.5,93,2.5,99],[2.5,102,2.5,108]]],g:[[80,86,12]],mu:[[[74,76],[74,96]]],t:'Los imanes se encienden por momentos y tuercen la trayectoria.'},
{id:'gemelas',n:'Gemelas',c:['#ff2bd6','#7eeaff'],gr:165,al:[[9,92,1,11],[82,92,-1,11]],mu:[[[0,86],[9,92]],[[91,86],[82,92]]],b:[[45.5,46,5.5],[30,60,4.5],[61,60,4.5]],l:[[22,36],[45.5,26],[69,36]],d:[[[38,78,43.5,78],[47.5,78,53,78]]],h:[[45.5,66,0,-140]],t:'Cuatro palas: dos abajo y dos a media altura.'},
{id:'lluvia',n:'Lluvia',c:['#4fd3ff','#8f7bff'],gr:125,po:[[18,46,1.5],[36,46,1.5],[54,46,1.5],[72,46,1.5],[9,60,1.5],[27,60,1.5],[45,32,1.5],[63,60,1.5],[81,60,1.5],[18,74,1.5],[36,74,1.5],[54,74,1.5],[72,74,1.5],[27,88,1.5],[63,88,1.5]],b:[[45,88,4.5],[45,57,4]],l:[[27,68],[45,70],[63,68],[27,52],[63,52]],d:[[[10,100,16,104],[75,104,81,100]]],t:'Un bosque de clavos: la bola cae rebotando y enciende luces.'},
{id:'corona',n:'Corona',c:['#ffc51f','#ff00e6'],b:[[20,56,4.2],[45.5,38,5],[71,56,4.2]],mu:[[[14,86],[23,70],[30,84]],[[77,86],[68,70],[61,84]]],mv:[[45.5,58,4,12,0,3,0]],d:[[[33,90,39,90],[42.5,90,48.5,90],[52,90,58,90]]],h:[[45.5,76,-60,-130]],ro:[[45.5,107,8,-2.6]],p:[[8,100,83,42]],l:[[28,38],[63,38],[45.5,24]],t:'Portal, aspas, dianas y agujero en la misma mesa.'}];
const BANCO=(m)=>m.d||[];
/* ---------- Construcción ---------- */
const arco=(x,y,r,a,b,n)=>rango(n+1).map(i=>{const t=a+(b-a)*i/n;return [x+r*Math.cos(t),y+r*Math.sin(t)]});
function mesa(m){
  const seg=[],cir=[],pal=[],lin=[];
  const muro=(pts,e=.45,o={})=>{for(let i=1;i<pts.length;i++){seg.push({a:pts[i-1],b:pts[i],e,r:o.r??.7,...o})}lin.push({pts,o})};
  muro([[0,H+12],[0,50],...arco(50,50,50,Math.PI,2*Math.PI,56),[100,184]],.35,{r:0,borde:1});muro([[91,H+12],[91,39]],.4,{r:.6});muro([[91,184],[100,184]],.1,{r:0});
  seg.push({a:[91,39],b:[97.6,34.4],e:.3,r:.3,puerta:1});
  for(const f of [l=>l,espejo]){
    muro(f([[7.5,131],[7.5,150],[26.5,162]]),.3);
    const t=f([[15.5,130],[15.5,146],[26.5,153.5]]);lin.push({pts:[...t,t[0]],hon:1});
    seg.push({a:t[0],b:t[1],e:.3,r:.9},{a:t[1],b:t[2],e:.3,r:.9},{a:t[2],b:t[0],e:.3,r:.9,hon:115,k:'s'});
  }
  muro([[0,50],[m.dv||6,60],[0,65]],.55);muro([[91,104],[88,111],[91,115]],.5);muro([[0,104],[3,111],[0,115]],.5);
  for(const p of [...(m.mu||[]),...(m.mu2||[])])muro(p);
  for(const [x,y,r] of m.po||[])cir.push({x,y,r,e:.6,k:'p'});
  for(const [x,y,r] of m.b||[])cir.push({x,y,r,k:'b',luz:0});
  for(const [x,y,r,ax,ay,sg,f] of m.mv||[])cir.push({x,y,r,k:'b',luz:0,mov:{x,y,ax,ay,w:2*Math.PI/sg,f}});
  BANCO(m).forEach((l,j)=>l.forEach(([a,b,c,d])=>seg.push({a:[a,b],b:[c,d],e:.4,r:1.1,k:'d',banco:j,viva:true})));
  const pala=(x,y,s,l)=>pal.push({x,y,s,l,a:.48,w:0,rep:.48,sub:-.5});
  pala(28.5,163,1,14);pala(62.5,163,-1,14);for(const a of m.al||[])pala(...a);
  for(const g of seg){const q=RB+g.r+.1;g.x0=Math.min(g.a[0],g.b[0])-q;g.x1=Math.max(g.a[0],g.b[0])+q;g.y0=Math.min(g.a[1],g.b[1])-q;g.y1=Math.max(g.a[1],g.b[1])+q}
  return {m,seg,cir,pal,lin,asp:(m.ro||[]).map(([x,y,l,w])=>({x,y,l,w,a:0})),luces:(m.l||[]).map(([x,y])=>({x,y,on:false})),giros:(m.g||[]).map(([x,y,an])=>({x,y,an,v:0,a:0})),
    hoy:(m.h||[]).map(([x,y,vx,vy])=>({x,y,vx,vy,bola:null,t:0,esp:0})),por:(m.p||[]).map(([x,y,x2,y2])=>({x,y,x2,y2})),im:(m.im||[]).map(([x,y,r,f],i)=>({x,y,r,f,i,on:false})),
    bolas:[],t:0,pts:0,mult:1,quedan:0,cola:[],salva:0,ev:[],izq:false,der:false,golpes:[],tilt:false,ban:0,extra:false};
}
const bolaNueva=s=>{const b={x:95.5,y:180,vx:0,vy:0,q:0,ig:0,dentro:false};s.bolas.push(b);return b};
const gana=(s,n,b,txt)=>{if(s.tilt)return;s.pts+=n*s.mult;if(b)s.ev.push({k:'pts',x:b.x,y:b.y,n:n*s.mult,txt})};
function choca(b,nx,ny,e,min=0,wx=0,wy=0){const vn=(b.vx-wx)*nx+(b.vy-wy)*ny;if(vn>=0)return 0;const j=Math.max(-(1+e)*vn,min?min-vn:0);b.vx+=j*nx;b.vy+=j*ny;return -vn}
const pega=(b,ax,ay,bx,by,r)=>{const ex=bx-ax,ey=by-ay;let t=((b.x-ax)*ex+(b.y-ay)*ey)/(ex*ex+ey*ey||1);t=t<0?0:t>1?1:t;const px=ax+ex*t,py=ay+ey*t,dx=b.x-px,dy=b.y-py,d2=dx*dx+dy*dy,R=RB+r;if(d2>=R*R||!d2)return null;const d=Math.sqrt(d2);return {nx:dx/d,ny:dy/d,p:R-d,px,py,t}};
/* ---------- Física ---------- */
function paso(s){
  s.t+=DT;const G=s.m.gr||150;
  for(const p of s.pal){const q=!s.tilt&&(p.s>0?s.izq:s.der)?p.sub:p.rep,v=q<p.a?-19:q>p.a?11:0,a=p.a+v*DT;p.w=v;if((v<0&&a<=q)||(v>0&&a>=q)){p.a=q;p.w=0}else p.a=a}
  for(const a of s.asp)a.a+=a.w*DT;
  for(const c of s.cir)if(c.mov){const o=c.mov,t=s.t*o.w+o.f;c.x=o.x+o.ax*Math.cos(t);c.y=o.y+o.ay*Math.sin(t)}
  for(const i of s.im)i.on=(s.t+i.i*1.7)%5<2;
  for(const g of s.giros){if(g.v){const n=Math.floor(g.a/Math.PI);g.a+=g.v*DT;g.v*=1-1.1*DT;if(Math.floor(g.a/Math.PI)!==n){gana(s,150);s.ev.push({k:'giro'})}if(g.v<2)g.v=0}}
  for(const h of s.hoy){if(h.esp>0)h.esp-=DT;if(h.bola){h.t-=DT;if(h.t<=0){const b=h.bola;h.bola=null;h.esp=.7;b.preso=false;const f=.92+Math.random()*.16;b.vx=h.vx*f+(Math.random()-.5)*24;b.vy=h.vy*f;s.ev.push({k:'lanza'})}}}
  if(s.salva>0&&s.bolas.some(b=>b.dentro))s.salva-=DT;
  for(let k=s.cola.length-1;k>=0;k--)if((s.cola[k].t-=DT)<=0){const f=s.cola.splice(k,1)[0].f;if(f(s)===false)s.cola.push({t:.3,f})}
  for(const b of s.bolas){if(b.preso)continue;
    b.vy+=G*DT;if(s.m.co&&b.dentro)b.vx+=Math.sin(s.t*.9)*s.m.co*DT;
    for(const i of s.im)if(i.on){const dx=i.x-b.x,dy=i.y-b.y,d=hip(dx,dy);if(d<i.r&&d>1){b.vx+=dx/d*i.f*DT;b.vy+=dy/d*i.f*DT}}
    const v=hip(b.vx,b.vy);if(v>VMAX){b.vx*=VMAX/v;b.vy*=VMAX/v}
    b.x+=b.vx*DT;b.y+=b.vy*DT;
    for(const g of s.seg){if(g.viva===false)continue;if(b.x<g.x0||b.x>g.x1||b.y<g.y0||b.y>g.y1)continue;
      const c=pega(b,g.a[0],g.a[1],g.b[0],g.b[1],g.r);if(!c)continue;
      if(g.puerta){if(c.ny>=0||c.nx>.3)continue;b.dentro=true}
      b.x+=c.nx*c.p;b.y+=c.ny*c.p;const f=choca(b,c.nx,c.ny,g.e,g.hon&&!s.tilt&&hip(b.vx,b.vy)>14?g.hon:0);
      if(f>12){if(g.hon){g.luz=1;gana(s,50);s.ev.push({k:'goma'})}else if(g.k==='d')cae(s,g,b);else if(f>60)s.ev.push({k:'muro',f})}}
    for(const c of s.cir){const dx=b.x-c.x,dy=b.y-c.y,R=RB+c.r,d2=dx*dx+dy*dy;if(d2>=R*R||!d2)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x+=nx*(R-d);b.y+=ny*(R-d);
      const f=choca(b,nx,ny,c.k==='b'?.5:c.e,c.k==='b'&&!s.tilt?125:0);if(c.k==='b'&&f>0){c.luz=1;c.n=(c.n||0)+1;gana(s,100,b);s.ev.push({k:'bumper'})}else if(f>50)s.ev.push({k:'muro',f})}
    for(const p of s.pal){const r=p.s>0?p.a:Math.PI-p.a,ex=p.x+Math.cos(r)*p.l,ey=p.y+Math.sin(r)*p.l,c=pega(b,p.x,p.y,ex,ey,1.8);if(!c)continue;
      const w=p.w*p.s;b.x+=c.nx*c.p;b.y+=c.ny*c.p;choca(b,c.nx,c.ny,p.w<0?.25:.3,0,-w*(c.py-p.y),w*(c.px-p.x))}
    for(const a of s.asp){const dx=Math.cos(a.a)*a.l,dy=Math.sin(a.a)*a.l,c=pega(b,a.x-dx,a.y-dy,a.x+dx,a.y+dy,1.3);if(!c)continue;b.x+=c.nx*c.p;b.y+=c.ny*c.p;const f=choca(b,c.nx,c.ny,.7,55,-a.w*(c.py-a.y),a.w*(c.px-a.x));if(f>0&&!(a.esp>s.t)){a.esp=s.t+.15;a.luz=1;a.n=(a.n||0)+1;gana(s,75,b);s.ev.push({k:'goma'})}}
    for(const l of s.luces){const n=hip(b.x-l.x,b.y-l.y)<4.4;if(n&&l.pisa!==b){l.pisa=b;l.n=(l.n||0)+1;if(!l.on){l.on=true;gana(s,250,b);s.ev.push({k:'luz'});if(s.luces.every(x=>x.on)){s.mult=Math.min(6,s.mult+1);gana(s,1000,b,'×'+s.mult);s.ev.push({k:'premio',txt:`Multiplicador ×${s.mult}`});s.cola.push({t:.8,f:()=>s.luces.forEach(x=>x.on=false)})}}}else if(!n&&l.pisa===b)l.pisa=null}
    for(const g of s.giros)if(Math.abs(b.x-g.x)<g.an/2&&(b.y-g.y)*(b.y-b.vy*DT-g.y)<=0&&Math.abs(b.vy)>10){g.v=Math.min(60,Math.abs(b.vy)*.22);g.n=(g.n||0)+1}
    for(const h of s.hoy)if(!h.bola&&h.esp<=0&&!s.tilt&&hip(b.x-h.x,b.y-h.y)<3&&hip(b.vx,b.vy)<260){h.bola=b;b.preso=true;b.x=h.x;b.y=h.y;b.vx=b.vy=0;h.t=1.1;h.n=(h.n||0)+1;gana(s,2500,b);s.ev.push({k:'hoyo',txt:'Agujero: 2.500'})}
    if(b.ig>0)b.ig-=DT;else for(const p of s.por)for(const [x,y,x2,y2] of [[p.x,p.y,p.x2,p.y2],[p.x2,p.y2,p.x,p.y]])if(hip(b.x-x,b.y-y)<3.4&&!(b.ig>0)){b.x=x2;b.y=y2;b.ig=.8;p.n=(p.n||0)+1;gana(s,500,b);s.ev.push({k:'portal'})}
    /* bola parada: un empujón automático para que nunca se quede atascada */
    if(b.dentro){if(hip(b.x-(b.ax??-9),b.y-(b.ay??-9))>2.2){b.ax=b.x;b.ay=b.y;b.q=0}else{b.q+=DT;const ap=s.pal.some(p=>(p.s>0?s.izq:s.der)&&hip(b.x-p.x,b.y-p.y)<p.l+5);if(b.q>(ap?9:2.5)){b.q=0;s.atasco=(s.atasco||0)+1;b.vy-=70+Math.random()*50;b.vx+=(Math.random()-.5)*120}}}
    if(b.x<91&&!b.dentro)b.dentro=true;
  }
  const an=s.bolas.length;if(s.bolas.some(b=>b.y>=H+6||b.x<=-8||b.x>=108||b.y<=-8))s.bolas=s.bolas.filter(b=>b.y<H+6&&b.x>-8&&b.x<108&&b.y>-8);
  if(s.bolas.length<an){
    if(!s.bolas.length){if(s.salva>0&&!s.tilt){s.salva=0;s.salvadas=(s.salvadas||0)+1;const b=bolaNueva(s);b.auto=.6;s.ev.push({k:'premio',txt:'Bola salvada'})}else{s.fin=true;s.ev.push({k:'perdida'})}}
    else s.ev.push({k:'muro',f:80})}
  for(const b of s.bolas)if(b.auto){b.auto-=DT;if(b.auto<=0){b.auto=0;b.vy=-290;s.ev.push({k:'lanza'})}}
}
function cae(s,g,b){g.viva=false;g.n=(g.n||0)+1;gana(s,500,b);s.ev.push({k:'diana'});const l=s.seg.filter(x=>x.banco===g.banco);
  if(l.some(x=>x.viva))return;
  gana(s,5000,b);s.ban++;
  s.cola.push({t:6,f:()=>{if(s.bolas.some(q=>l.some(x=>pega(q,...x.a,...x.b,x.r+.5))))return false;l.forEach(x=>x.viva=true)}});
  if(s.bolas.length<2){s.salva=Math.max(s.salva,8);for(const t of [.4,1.5])s.cola.push({t,f:()=>{if(s.fin)return;if(s.bolas.some(q=>q.x>91&&q.y>120))return false;const q=bolaNueva(s);q.auto=.25}});s.ev.push({k:'premio',txt:'¡Multibola!'})}
  else s.ev.push({k:'premio',txt:'Banco completo: 5.000'})}
const lanza=(s,f)=>{const b=s.bolas.find(b=>!b.dentro&&!b.auto&&b.x>91&&b.y>176&&Math.abs(b.vy)<30);if(!b)return false;b.vy=-(150+f*170);b.vx=0;s.ev.push({k:'lanza'});return true};
const enCarril=s=>s.bolas.some(b=>!b.dentro&&!b.auto&&b.x>91&&b.y>176&&Math.abs(b.vy)<30);
const nudge=s=>{if(s.tilt)return;s.golpes=s.golpes.filter(t=>s.t-t<4);s.golpes.push(s.t);if(s.golpes.length>3){s.tilt=true;s.izq=s.der=false;s.salva=0;s.ev.push({k:'premio',txt:'TILT: las palas se bloquean'});return}const d=Math.random()<.5?-1:1;for(const b of s.bolas)if(b.dentro&&!b.preso){b.vx+=d*34;b.vy-=38}s.ev.push({k:'empuja',d})};
JUEGOS.pinball={nombre:'Pinball',min:1,max:1,solitario:true,mapas:MAPAS,
  reglas:['Mantén la bola en juego con las palas y suma puntos. Tienes 3 o 5 bolas, según elijas.','<b>Luces:</b> enciéndelas todas y sube el multiplicador, hasta ×6.','<b>Dianas:</b> al derribar un banco completo sumas 5.000 y salen dos bolas más.','<b>Agujeros:</b> 2.500 puntos y la bola vuelve a salir. <b>Portales:</b> 500. <b>Bumpers:</b> 100. <b>Molinetes:</b> 150 por vuelta.','<b>Bola extra</b> al llegar a 100.000 puntos. Si pierdes la bola en los primeros segundos, se te devuelve.','<b>Teclado:</b> flechas izquierda y derecha (o A y D) para las palas. Mantén pulsada la barra espaciadora o la flecha abajo y suelta para lanzar. Con la flecha arriba empujas la mesa, pero a la cuarta vez seguida hay <b>tilt</b> y las palas se bloquean.','<b>Pantalla táctil:</b> toca en el lado izquierdo o derecho de la pantalla para mover cada pala. Para lanzar, tira del dedo hacia abajo y suelta. Desliza hacia arriba para empujar la mesa.'],
  _:{MAPAS,mesa,paso,bolaNueva,lanza,enCarril,nudge,dibuja,DT,W,H}};
/* ---------- Dibujo ---------- */
function traza(g,l){g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
function fondo(g,m){ // motivo propio de cada mapa, tenue
  const [a,b]=m.c,al=(c,o)=>c+Math.round(o*255).toString(16).padStart(2,'0');g.save();g.lineWidth=.5;
  const cir=(x,y,r,c,o,f)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=al(c,o);g.fill()}else{g.strokeStyle=al(c,o);g.stroke()}},lin=(l,c,o,w=.5)=>{g.lineWidth=w;g.strokeStyle=al(c,o);traza(g,l);g.stroke()};
  const M={
    clasica(){for(let k=0;k<9;k++){const y=100+k*k*1.4;lin([[0,y],[91,y]],b,.12)}for(let k=-7;k<8;k++)lin([[45.5+k*4,100],[45.5+k*22,H]],b,.12);cir(45.5,100,26,a,.07,1)},
    orbita(){for(const r of [22,34,46,58])cir(45,62,r,a,.16);for(let k=0;k<50;k++)cir(k*37%91,k*53%185,.35,'#ffffff',.5,1)},
    abismo(){for(let k=0;k<14;k++)lin(rango(24).map(i=>[i*4,14+k*13+Math.sin(i*.55+k)*2.4]),a,.13)},
    casino(){for(let y=0;y<13;y++)for(let x=0;x<7;x++){const X=x*15+(y%2?7.5:0),Y=y*15+6;lin([[X,Y-5],[X+4,Y],[X,Y+5],[X-4,Y],[X,Y-5]],(x+y)%2?a:b,.13)}},
    fabrica(){for(const [x,y,r] of [[18,120,16],[72,32,18],[70,128,11]]){cir(x,y,r,a,.15);cir(x,y,r*.4,a,.15);for(let k=0;k<10;k++){const t=k*Math.PI/5;lin([[x+Math.cos(t)*r,y+Math.sin(t)*r],[x+Math.cos(t)*r*1.18,y+Math.sin(t)*r*1.18]],a,.18,3)}}},
    volcan(){g.fillStyle=al(a,.1);traza(g,[[0,150],[34,46],[57,46],[91,150]]);g.fill();for(let k=0;k<5;k++)lin([[40+k*2.5,48],[30+k*8,90],[22+k*12,150]],b,.12,1.4)},
    castillo(){for(let y=0;y<16;y++)for(let x=0;x<8;x++)lin([[x*14+(y%2?7:0),y*12],[x*14+(y%2?7:0)+13,y*12],[x*14+(y%2?7:0)+13,y*12+11]],a,.13)},
    laberinto(){for(let y=0;y<16;y++)for(let x=0;x<8;x++)lin((x*7+y*13)%3?[[x*12,y*12],[x*12+12,y*12]]:[[x*12,y*12],[x*12,y*12+12]],a,.15)},
    tormenta(){for(const [x,y] of [[20,20],[64,60],[30,112]])lin([[x,y],[x-6,y+16],[x+3,y+15],[x-5,y+34]],b,.2,1.2);for(let k=0;k<40;k++)lin([[k*29%95,k*47%180],[k*29%95-2,k*47%180+7]],a,.14)},
    gemelas(){for(const x of [28,63])for(const r of [10,18,26])cir(x,96,r,x<40?a:b,.14)},
    lluvia(){for(let k=0;k<70;k++)lin([[k*31%91,k*43%185],[k*31%91,k*43%185+5]],a,.16)},
    corona(){g.save();g.translate(45.5,122);g.scale(2,2);g.fillStyle=al(a,.09);g.fill(new Path2D('M-17-7l8 6L0-15 9-1l8-6-4 19h-26z'));g.restore();for(let k=0;k<12;k++){const t=k*Math.PI/6;lin([[45.5,60],[45.5+Math.cos(t)*90,60+Math.sin(t)*90]],b,.08,2)}}};
  M[m.id]();g.restore();
}
function estatico(g,s){ // capa fija
  const [a,b]=s.m.c;let gr=g.createLinearGradient(0,0,0,H);
  g.beginPath();g.moveTo(0,H);g.lineTo(0,50);g.arc(50,50,50,Math.PI,2*Math.PI);g.lineTo(100,H);g.closePath();g.save();g.fillStyle='#0a0a12';g.fill();g.clip();
  gr.addColorStop(0,a+'30');gr.addColorStop(.5,'#0a0a1200');gr.addColorStop(1,b+'2c');g.fillStyle=gr;g.fillRect(0,0,W,H);fondo(g,s.m);
  g.fillStyle='#07070cb0';g.fillRect(91.6,39,9,H);g.restore();
  gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(.1,a);gr.addColorStop(.9,b);g.lineJoin=g.lineCap='round';
  for(const l of s.lin){traza(g,l.pts);if(l.hon){g.fillStyle='#17162a';g.fill()}
    const an=l.o&&l.o.borde?1.6:1.5;for(const [w,c] of [[an+2.6,a+'22'],[an+1,a+'3c'],[an,gr]]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
  g.strokeStyle='#ffffff40';g.lineWidth=.7;for(let y=60;y<170;y+=12){traza(g,[[93.4,y+3],[95.5,y],[97.6,y+3]]);g.stroke()}
}
function dibuja(g,s,mini){ // piezas vivas
  const [a,b]=s.m.c,cir=(x,y,r,f,st,w)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=w;g.stroke()}};g.lineCap=g.lineJoin='round';
  for(const i of s.im){for(let k=1;k<4;k++)cir(i.x,i.y,i.r*k/3*(i.on?1-(s.t*1.4+k/3)%1*.33:1),null,b+(i.on?'90':'30'),.6);cir(i.x,i.y,2.4,i.on?b:'#17162a',b,.7)}
  for(const p of s.por)for(const [x,y] of [[p.x,p.y],[p.x2,p.y2]]){for(let k=0;k<3;k++){g.beginPath();const t=s.t*3+k*2.1;g.arc(x,y,4.4-k*.9,t,t+4);g.strokeStyle=k%2?b:a;g.lineWidth=.9;g.stroke()}}
  for(const h of s.hoy){cir(h.x,h.y,4.6,a+'28',a,.8);cir(h.x,h.y,3.3,'#030306')}
  for(const l of s.luces){cir(l.x,l.y,3.4,l.on?a:'#17162acc',a+(l.on?'':'90'),.7);if(l.on)cir(l.x,l.y,5.4,a+'30');else cir(l.x,l.y,1.1,a+'80')}
  for(const q of s.giros){const c=Math.abs(Math.cos(q.a));g.fillStyle=q.v?b:'#2a2846';g.fillRect(q.x-q.an/2+1.5,q.y-2.6*c-.3,q.an-3,5.2*c+.6);g.strokeStyle=b;g.lineWidth=.6;g.strokeRect(q.x-q.an/2+1.5,q.y-2.6*c-.3,q.an-3,5.2*c+.6)}
  for(const x of s.seg){if(x.k==='d'){traza(g,[x.a,x.b]);if(x.viva){g.lineWidth=4;g.strokeStyle=b+'30';g.stroke();g.lineWidth=2.3;g.strokeStyle=b;g.stroke();g.lineWidth=.6;g.strokeStyle='#fff';g.stroke()}else{g.lineWidth=.8;g.strokeStyle=b+'50';g.stroke()}}
    else if(x.hon&&x.luz>0){traza(g,[x.a,x.b]);g.lineWidth=3;g.strokeStyle='#fff';g.globalAlpha=x.luz;g.stroke();g.globalAlpha=1}
    else if(x.puerta){traza(g,[x.a,x.b]);g.lineWidth=.9;g.strokeStyle=b+'a0';g.stroke()}}
  for(const c of s.cir){if(c.k==='p'){cir(c.x,c.y,c.r+.5,a+'50');cir(c.x,c.y,c.r,'#eef0ff');continue}
    const l=c.luz||0;cir(c.x,c.y,c.r*(1.25+l*.3),b+'2c');cir(c.x,c.y,c.r,'#14132a',l>.1?'#fff':b,c.r*.2);cir(c.x,c.y,c.r*.58,l>.1?'#fff':a+'d0');cir(c.x,c.y,c.r*.3,'#14132a')}
  for(const r of s.asp){const dx=Math.cos(r.a)*r.l,dy=Math.sin(r.a)*r.l;traza(g,[[r.x-dx,r.y-dy],[r.x+dx,r.y+dy]]);g.lineWidth=4.6;g.strokeStyle=a+'30';g.stroke();g.lineWidth=2.7;g.strokeStyle=a;g.stroke();cir(r.x,r.y,1.7,'#0a0a12','#fff',.6)}
  for(const p of s.pal){const r=p.s>0?p.a:Math.PI-p.a,ex=p.x+Math.cos(r)*p.l,ey=p.y+Math.sin(r)*p.l,n=[-Math.sin(r),Math.cos(r)];
    g.beginPath();g.moveTo(p.x+n[0]*2.4,p.y+n[1]*2.4);g.lineTo(ex+n[0]*1.4,ey+n[1]*1.4);g.arc(ex,ey,1.4,r+Math.PI/2,r-Math.PI/2,true);g.lineTo(p.x-n[0]*2.4,p.y-n[1]*2.4);g.arc(p.x,p.y,2.4,r-Math.PI/2,r+Math.PI/2,true);g.closePath();
    g.fillStyle=s.tilt?'#4a4770':p.s>0?a:b;g.fill();cir(p.x,p.y,1,'#0a0a12')}
  for(const q of s.bolas){if(mini)break;cir(q.x+.7,q.y+1,RB,'#0008');const f=g.createRadialGradient(q.x-.9,q.y-1,.2,q.x,q.y,RB);f.addColorStop(0,'#fff');f.addColorStop(.5,'#c9cbe8');f.addColorStop(1,'#5b5a86');cir(q.x,q.y,RB,f)}
}
/* ---------- Pantallas (solo en el navegador) ---------- */
const mil=n=>Math.round(n).toLocaleString('es-ES'),rec=()=>lee('pin',{}),K={izq:['ArrowLeft','a','A'],der:['ArrowRight','d','D']};
JUEGOS.pinball.miniatura=(cv,m)=>{const s=mesa(m),d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,k=Math.min(w/(W+4),h/(H+4));cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');s.t=.8;for(const c of s.cir)if(c.mov){const o=c.mov,t=s.t*o.w+o.f;c.x=o.x+o.ax*Math.cos(t);c.y=o.y+o.ay*Math.sin(t)}s.asp.forEach(a=>a.a=.6);g.setTransform(d*k,0,0,d*k,d*(w-W*k)/2,d*(h-H*k)/2);estatico(g,s);dibuja(g,s,true)};
JUEGOS.pinball.elige=()=>{const g=JUEGOS.pinball,r=rec(),nb=lee('pin-bolas',3);
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Volver">${IC.atras}</button><h1>Pinball</h1><div class="seg" role="group" aria-label="Bolas">${[3,5].map(n=>`<button data-nb="${n}" aria-pressed="${n===nb}">${n} bolas</button>`).join('')}</div><button class="ic" id="ayuda">Reglas</button></div>
  <main class="mapas">${MAPAS.map((m,i)=>`<button class="mapa" data-i="${i}" style="--a:${m.c[0]};--b:${m.c[1]}"><canvas></canvas><b>${m.n}</b><span>${r[m.id]?'Récord: '+mil(r[m.id]):'Sin récord'}</span></button>`).join('')}</main>`,'pmapas');
  $('#atras').onclick=inicio;$('#ayuda').onclick=()=>reglas('pinball');app.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>{guarda('pin-bolas',+b.dataset.nb);g.elige()});
  const pinta=()=>app.querySelectorAll('.mapa').forEach((b,i)=>g.miniatura(b.firstChild,MAPAS[i]));app.querySelectorAll('.mapa').forEach(b=>b.onclick=()=>g.arranca(+b.dataset.i));
  pinta();let t;const ro=new ResizeObserver(()=>{if(!app.querySelector('.mapas'))return ro.disconnect();clearTimeout(t);t=setTimeout(pinta,120)});ro.observe(app.querySelector('.mapas'))};
JUEGOS.pinball.arranca=i=>{
  const m=MAPAS[i],tot=lee('pin-bolas',3);let s=mesa(m),queda=tot,fin=false,pausa=false,carga=0,cargando=false,msg='',tm=0,textos=[],antes=0,acu=0,mueve=0,raf;s.salva=9;bolaNueva(s);
  pon(`<div class="barra"><button class="ic" id="atras" aria-label="Volver a los mapas">${IC.atras}</button><h1>${m.n}</h1><button class="ic" id="pau">Pausa</button><button class="ic" id="son" aria-label="Sonido">${mudo?IC.mudo:IC.son}</button><button class="ic" id="ayuda">Reglas</button></div>
  <main class="pin" style="--a:${m.c[0]};--b:${m.c[1]}"><section class="lat"><div class="dato gran"><span>Puntos</span><strong id="p-pts">0</strong></div><div class="dato"><span>Bolas</span><div id="p-bol"></div></div><div class="dato"><span class="largo">Multiplicador</span><span class="corto">Multi</span><strong id="p-mul">×1</strong></div><div class="dato"><span>Récord</span><strong id="p-rec">${mil(rec()[m.id]||0)}</strong></div></section>
  <div class="mesa-p"><canvas id="p-cv" aria-label="Mesa de pinball ${m.n}"></canvas><p id="p-msg" role="status"></p><div id="p-fin" hidden></div></div>
  <section class="lat der"><div class="dato"><span>La mesa</span><p>${m.t}</p></div><div class="dato"><span>Objetivos</span><ul id="p-obj"></ul></div><div class="dato teclas"><span>Controles</span><p><kbd>←</kbd><kbd>→</kbd> Palas</p><p><kbd>Espacio</kbd> Mantén y suelta para lanzar</p><p><kbd>↑</kbd> Empujar la mesa</p></div></section></main>`,'pinball');
  const cv=$('#p-cv'),g=cv.getContext('2d'),capa=document.createElement('canvas');let k=1,d=1;
  const mide=()=>{const c=cv.parentNode,h=c.clientHeight,w=c.clientWidth;k=Math.min(w/(W+3),h/(H-1));d=Math.min(2,devicePixelRatio||1);cv.style.width=(W+3)*k+'px';cv.style.height=(H-1)*k+'px';for(const q of [cv,capa]){q.width=(W+3)*k*d;q.height=(H-1)*k*d}const f=capa.getContext('2d');f.setTransform(d*k,0,0,d*k,1.5*k*d,1.5*k*d);estatico(f,s)};
  const dice=t=>{msg=t;tm=2.2;$('#p-msg').textContent=t;$('#p-msg').className='ver'};let ult='';
  const tablero=()=>{const obj=[s.luces.length?`<li><i style="--v:${s.luces.filter(l=>l.on).length/s.luces.length}"></i>Luces: ${s.luces.filter(l=>l.on).length} de ${s.luces.length}</li>`:'',...BANCO(m).map((_,j)=>{const l=s.seg.filter(x=>x.banco===j),n=l.filter(x=>!x.viva).length;return `<li><i style="--v:${n/l.length}"></i>Dianas: ${n} de ${l.length}</li>`})].join(''),t=[mil(s.pts),queda,s.mult,obj].join('|');if(t===ult)return;ult=t;
    $('#p-pts').textContent=mil(s.pts);$('#p-mul').textContent='×'+s.mult;$('#p-bol').innerHTML=rango(Math.max(tot,queda)).map(i=>`<i class="${i<queda?'':'no'}"></i>`).join('');$('#p-obj').innerHTML=obj};
  const acaba=()=>{fin=true;const r=rec(),nuevo=s.pts>(r[m.id]||0);if(nuevo){r[m.id]=s.pts;guarda('pin',r)}const e=lee('est',{});e.pinball=e.pinball||{j:0,g:0};e.pinball.j++;guarda('est',e);suena(nuevo?'gana':'pierde');$('#p-rec').textContent=mil(r[m.id]||0);
    const f=$('#p-fin');f.hidden=false;f.innerHTML=`<h2>${nuevo?'¡Nuevo récord!':'Fin de la partida'}</h2><strong>${mil(s.pts)}</strong><button class="bt pri gr" id="p-otra">Jugar otra vez</button><button class="bt gr" id="p-map">Elegir otro mapa</button>`;$('#p-otra').onclick=()=>{quita();JUEGOS.pinball.arranca(i)};$('#p-map').onclick=()=>{quita();JUEGOS.pinball.elige()}};
  function cuadro(t){
    if(!cv.isConnected)return quita();raf=requestAnimationFrame(cuadro);const dt=Math.min(.034,(t-antes)/1000||0);antes=t;
    if(!pausa&&!fin){acu+=dt;if(cargando===true)carga=Math.min(1,carga+dt*.95);while(acu>=DT){acu-=DT;paso(s);if(s.fin)break}
      for(const e of s.ev){if(e.k==='pts')textos.push({x:e.x,y:e.y,t:.9,n:e.txt||'+'+mil(e.n)});else if(e.k==='premio'||e.k==='hoyo'){dice(e.txt);suena('premio')}else if(e.k==='empuja'){mueve=e.d;suena('goma')}else suena(e.k,e.f?Math.min(1,e.f/250):1)}s.ev=[];
      if(!s.extra&&s.pts>=100000){s.extra=true;queda++;dice('¡Bola extra!')}
      if(s.fin){queda--;s.fin=false;s.cola=s.cola.filter(()=>false);s.seg.forEach(x=>{if(x.k==='d')x.viva=true});if(queda<=0){tablero();acaba()}else{s.tilt=false;s.golpes=[];s.mult=1;s.salva=9;s.luces.forEach(l=>l.on=false);bolaNueva(s);dice(queda===1?'Última bola':`Quedan ${queda} bolas`)}}}
    for(const c of [...s.cir,...s.seg])if(c.luz>0)c.luz-=dt*5;
    if(tm>0&&(tm-=dt)<=0){$('#p-msg').className=''}mueve*=.86;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(capa,mueve*k*d*1.2,0);g.setTransform(d*k,0,0,d*k,(1.5+mueve*1.2)*k*d,1.5*k*d);dibuja(g,s);
    /* muelle */const y=184+carga*3;g.fillStyle='#eef0ff';g.fillRect(93.2,y-.6,4.6,1.4);g.strokeStyle=m.c[1];g.lineWidth=.8;g.beginPath();for(let q=0;q<=6;q++){const yy=y+1+q*(189-y)/6;q?g.lineTo(q%2?97:94,yy):g.moveTo(95.5,yy)}g.stroke();
    if(enCarril(s)&&!fin){g.fillStyle='#ffffff20';g.fillRect(92.4,130,1.4,46);g.fillStyle=m.c[0];g.fillRect(92.4,176-46*carga,1.4,46*carga)}
    textos=textos.filter(x=>(x.t-=dt)>0).slice(-12);g.textAlign='center';g.font='700 4.4px Segoe UI,system-ui,sans-serif';for(const x of textos){g.globalAlpha=Math.min(1,x.t*2);g.fillStyle='#fff';g.fillText(x.n,Math.max(9,Math.min(82,x.x)),x.y-5-(.9-x.t)*8)}g.globalAlpha=1;
    tablero()}
  const suelta=()=>{if(!cargando)return;cargando=false;lanza(s,carga);carga=0},pala=(q,v)=>{if(s.tilt||fin||pausa)v=false;if(v&&!s[q]){suena('pala');const L=s.luces;if(L.length>1&&L.some(l=>l.on)&&!L.every(l=>l.on)){const on=L.map(l=>l.on),n=L.length,o=q==='izq'?1:n-1;L.forEach((l,i)=>l.on=on[(i+o)%n])}}s[q]=v};
  const tecla=e=>{if(dlg.open||e.ctrlKey||e.metaKey)return;const ab=e.type==='keydown';if(fin)return;
    if(K.izq.includes(e.key))pala('izq',ab);else if(K.der.includes(e.key))pala('der',ab);
    else if(e.key===' '||e.key==='ArrowDown'){if(ab){if(!e.repeat&&enCarril(s)&&!pausa){cargando=true}}else suelta()}
    else if(e.key==='ArrowUp'){if(ab&&!e.repeat&&!pausa)nudge(s)}else if((e.key==='p'||e.key==='P')&&ab)return $('#pau').click();else return;e.preventDefault()};
  const dedos={};
  const toque={},pin=cv.closest('.pin');
  const baja=e=>{if(fin||pausa||e.target.closest('button'))return;e.preventDefault();pin.setPointerCapture(e.pointerId);toque[e.pointerId]=e.clientY;if(enCarril(s)&&s.bolas.length===1){dedos[e.pointerId]='l';cargando=true;return}const r=cv.getBoundingClientRect(),q=e.clientX-r.left<r.width/2?'izq':'der';dedos[e.pointerId]=q;pala(q,true)},sube=e=>{const q=dedos[e.pointerId];if(!q)return;delete dedos[e.pointerId];if(q==='l')suelta();else if(!Object.values(dedos).includes(q))pala(q,false)};
  pin.onpointerdown=baja;pin.onpointerup=pin.onpointercancel=sube;pin.onpointermove=e=>{const q=dedos[e.pointerId],d=e.clientY-toque[e.pointerId];if(q==='l'){if(d>8)cargando='dedo';if(cargando==='dedo')carga=Math.max(0,Math.min(1,d/130))}else if(q&&d<-55){toque[e.pointerId]=e.clientY;nudge(s)}};pin.oncontextmenu=e=>e.preventDefault();
  const para=()=>{if(!fin&&!pausa)$('#pau').click()},oculta=()=>{if(document.hidden)para()};
  const quita=()=>{cancelAnimationFrame(raf);removeEventListener('keydown',tecla);removeEventListener('keyup',tecla);removeEventListener('blur',para);document.removeEventListener('visibilitychange',oculta);ro.disconnect()};
  $('#atras').onclick=()=>{quita();JUEGOS.pinball.elige()};$('#ayuda').onclick=()=>{para();reglas('pinball')};
  $('#son').onclick=e=>{mudo=!mudo;guarda('mudo',mudo);$('#son').innerHTML=mudo?IC.mudo:IC.son;e.currentTarget.blur()};
  $('#pau').onclick=e=>{if(fin)return;pausa=!pausa;s.izq=s.der=cargando=false;carga=0;$('#pau').textContent=pausa?'Seguir':'Pausa';$('#p-msg').textContent=pausa?'En pausa':'';$('#p-msg').className=pausa?'ver':'';tm=0;$('#pau').blur()};
  addEventListener('keydown',tecla);addEventListener('keyup',tecla);addEventListener('blur',para);document.addEventListener('visibilitychange',oculta);
  const ro=new ResizeObserver(mide);ro.observe(cv.parentNode);mide();raf=requestAnimationFrame(cuadro);JUEGOS.pinball._.s=()=>s;
};
}
