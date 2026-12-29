/* ================= Garabato: reglas =================
   Lo ejecuta solo el anfitrión. El estado (R.G) es JSON puro, para poder pasárselo a otra persona si el anfitrión se va.
   A cada jugador se le manda únicamente lo que puede ver (vista). Aquí no hay nada de pantalla.
   Un dibujo es {i, a:[quién puede dibujar] o 0 = todos, v:1 público o [quién lo ve], ab: abierto, o:[operaciones]}.
   Operación: trazo {i,a,c,g,p:[x,y,…]} o relleno {i,a,c,r:[x,y]}; x:1 = deshecho. El id lleva dentro a su autor. */
const GBW=1200,GBH=900,GBN=100000,GBMAX=16;
const GBG=[5,11,22,42,80]; // grosores
/* Puntos en texto: el primero entero y después diferencias, casi siempre un carácter por número */
const GBC=(()=>{const A=[];for(let i=35;i<127;i++)if(i!==92)A.push(String.fromCharCode(i));const I={};A.forEach((c,i)=>I[c]=i);
  const n=d=>d>=-45&&d<=45?A[d+45]:'!'+A[(d+4096)/91|0]+A[(d+4096)%91];
  return {pon(p,desde=0){let r='',x=0,y=0;for(let i=desde;i<p.length;i+=2){r+=n(p[i]-x)+n(p[i+1]-y);x=p[i];y=p[i+1]}return r},
    lee(t){const r=[];let i=0,x=0,y=0;t=String(t||'');const s=()=>{const c=t[i++];if(c!=='!')return (I[c]??45)-45;const v=(I[t[i]]||0)*91+(I[t[i+1]]||0)-4096;i+=2;return v};
      while(i<t.length){x+=s();y+=s();r.push(Math.max(0,Math.min(GBW,x)),Math.max(0,Math.min(GBH,y)))}return r},
    dib:d=>({i:d.i,s:d.s,o:d.o.map(o=>({...o,p:o.p&&GBC.pon(o.p)}))}),abre:d=>({...d,o:d.o.map(o=>({...o,p:o.p&&GBC.lee(o.p)}))})}})();
const GBMOD=[
  {k:'inv',n:'Tinta invisible',t:'Lo que dibujas se te borra; los demás lo ven'},{k:'tin',n:'Tinta limitada',t:'La tinta se acaba'},{k:'sin',n:'Sin goma',t:'No se puede borrar'},{k:'uno',n:'Un solo color',t:'Te toca el color que te toca'},
  {k:'tem',n:'Mano temblorosa',t:'El pulso te falla'},{k:'esp',n:'Espejo',t:'Izquierda es derecha'},{k:'gig',n:'Pincel gigante',t:'Solo el pincel más gordo'},{k:'min',n:'Pincel diminuto',t:'Solo el pincel más fino'},
  {k:'sor',n:'Colores sorpresa',t:'Cada trazo cambia de color'},{k:'gir',n:'Lienzo giratorio',t:'El lienzo da vueltas'},{k:'t1',n:'Un solo trazo',t:'Sin levantar el lápiz'},{k:'t5',n:'Cinco trazos',t:'Ni uno más'}];
const GBTINTA=9000;
const GBMODOS={
  adivina:{n:'Adivina',t:'Uno dibuja y los demás adivinan'},cadena:{n:'En cadena',t:'Dibuja, interpreta y descubre en qué acaba'},
  duelo:{n:'Duelo',t:'La misma palabra para todos: ¿quién la dibuja mejor?'},relampago:{n:'Relámpago',t:'Veinte segundos para dibujar y adivinar'},
  memoria:{n:'Memoria',t:'Mira, recuerda y dibuja'},medias:{n:'A medias',t:'Empieza un dibujo y que otro lo termine'},
  caos:{n:'Caos',t:'Como Adivina, pero cada turno trae una sorpresa'},todos:{n:'Todos a una',t:'Dibujad juntos en el mismo lienzo'}};
const GBCAT=[['Mejor dibujo','¿Cuál es el mejor?'],['Más divertido','¿Cuál es el más divertido?'],['Más original','¿Cuál es el más original?']];
const GBCFG={modo:'adivina',dur:1,dif:1,t:0,pis:true,uso:'mezcla'};
/* Cuántas rondas y cuánto tiempo, según el modo, la gente y la duración elegida */
function gbPlan(c,n){
  n=Math.max(2,n);const tope=[200,450,780][c.dur],r={},m=c.modo,co=Math.max(.6,1-(n-2)*.05);
  if(['adivina','caos','relampago'].includes(m)){
    const rel=m==='relampago',us=n===2?.55:.8,tt=t=>rel?4+t*us+3:6+t*us+5;
    r.t=c.t||(rel?20:[60,45,30,20].find(t=>n*tt(t)<=tope*1.15)||20);r.r=Math.max(1,Math.min(rel?10:6,Math.floor(tope/(n*tt(r.t)))));r.s=r.r*n*tt(r.t)}
  else if(m==='cadena'){r.t=c.t||45;const max=n===2?3:Math.max(3,n%2?n:n-1);r.l=Math.min([3,5,7][c.dur],max);r.r=n===2?[2,4,6][c.dur]:r.l<[3,5,7][c.dur]?c.dur+1:1;
    const dib=(r.l-1)/2,esc=n===2?1:(r.l+1)/2;r.s=r.r*(dib*r.t*.95+esc*17+n*(esc*3+dib*5.5)*co)}
  else if(m==='duelo'){r.t=c.t||30;r.r=[3,5,8][c.dur];r.s=r.r*(r.t+17+n*.5)}
  else if(m==='memoria'){r.t=c.t||30;r.r=[3,5,8][c.dur];r.s=r.r*(r.t+24+n*.5)}
  else if(m==='medias'){r.t=c.t||20;r.l=[3,4,5][c.dur];r.r=n===2?[1,2,3][c.dur]:1;r.s=r.r*(r.l*(r.t+1)+n*r.l*3.5*co)}
  else{r.t=c.t||60;r.r=c.t<0?1:[1,3,6][c.dur];r.s=c.t<0?0:r.r*(r.t+12)}
  r.min=Math.max(1,Math.round((r.s+4)/60));return r}

/* ---------- Ilustraciones del modo Memoria: se generan con datos que luego se pueden preguntar ---------- */
const GBILU=(()=>{
  const COL=[['rojo','#ff3b4e'],['azul','#2f7bff'],['verde','#27b35a'],['amarillo','#ffc928'],['morado','#8a4fe0'],['naranja','#ff8a1f']];
  const c=()=>azar(6),num=(a,b)=>a+azar(b-a+1);
  const mezc=(ok,l)=>baraja([ok,...baraja([...new Set(l)].filter(x=>x!==ok)).slice(0,2)]);
  const pn=(t,v,a,b)=>[t,String(v),mezc(String(v),rango(b-a+3).map(i=>String(a+i-1)).filter(x=>+x>=0&&Math.abs(x-v)<3))],pc=(t,v)=>[t,COL[v][0],mezc(COL[v][0],COL.map(x=>x[0]))],pd=(t,s,a,b)=>[t,s?a:b,[a,b]];
  const L='stroke="#1b1a2e" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"',F=(i)=>`fill="${COL[i][1]}"`;
  const T={
    casa(d){const v=num(1,4),t=c(),p=c(),z=azar(2),h=azar(2),n=num(1,3);let s=`<path d="M100 780H1100" fill="none" ${L}/>`;const x=z?620:180;
      s+=`<rect x="${x}" y="400" width="400" height="380" fill="#ffe9c7" ${L}/><path d="M${x-50} 400L${x+200} 190L${x+450} 400z" ${F(t)} ${L}/><rect x="${x+155}" y="610" width="90" height="170" ${F(p)} ${L}/>`;
      const W=[[60,440],[260,440],[45,610],[285,610]];for(let i=0;i<v;i++)s+=`<rect x="${x+W[i][0]}" y="${W[i][1]}" width="78" height="78" fill="#9fe3ff" ${L}/>`;
      const ax=z?300:900;s+=`<rect x="${ax-28}" y="560" width="56" height="220" fill="#9a5b2c" ${L}/><circle cx="${ax}" cy="470" r="140" fill="#3fbf5d" ${L}/>`;for(let i=0;i<n;i++)s+=`<circle cx="${ax-70+i*70}" cy="${450+(i%2)*70}" r="22" fill="#ff3b4e" ${L}/>`;
      if(d)s+=h?`<circle cx="${z?160:1040}" cy="150" r="70" fill="#ffc928" ${L}/>`:`<path d="M${z?120:940} 190a45 45 0 0 1 20-85a70 70 0 0 1 130 0a45 45 0 0 1 10 85z" fill="#dfe6f5" ${L}/>`;
      return [s,[pn('¿Cuántas ventanas tenía la casa?',v,1,4),pc('¿De qué color era el tejado?',t),pc('¿De qué color era la puerta?',p),pn('¿Cuántas manzanas tenía el árbol?',n,1,3),pd('¿Dónde estaba el árbol?',z,'A la izquierda','A la derecha'),...(d?[pd('¿Qué había en el cielo?',h,'Un sol','Una nube')]:[])]]},
    nieve(d){const b=num(2,4),g=c(),f=c(),e=azar(2),s0=azar(2);let s=`<circle cx="600" cy="640" r="200" fill="#fff" ${L}/><circle cx="600" cy="330" r="140" fill="#fff" ${L}/><circle cx="555" cy="310" r="12" fill="#1b1a2e"/><circle cx="645" cy="310" r="12" fill="#1b1a2e"/><path d="M600 340l80 26l-80 16z" fill="#ff8a1f" ${L}/>`;
      for(let i=0;i<b;i++)s+=`<circle cx="600" cy="${540+i*72}" r="17" fill="#1b1a2e"/>`;s+=`<rect x="450" y="195" width="300" height="34" rx="10" ${F(g)} ${L}/><rect x="505" y="70" width="190" height="130" ${F(g)} ${L}/><path d="M490 440q110 60 220 0v44q-110 60-220 0z" ${F(f)} ${L}/>`;
      s+=e?`<path d="M900 330V830M900 330l-50-60M900 330l50-60M900 330v-80" fill="none" ${L}/>`:`<path d="M300 330V830M300 330l-50-60M300 330l50-60M300 330v-80" fill="none" ${L}/>`;s+=`<path d="M420 560L300 480M780 560L900 480" fill="none" ${L}/>`;if(d)s+=s0?`<path d="M560 385q40 34 80 0" fill="none" ${L}/>`:`<path d="M560 408q40-34 80 0" fill="none" ${L}/>`;
      return [s,[pn('¿Cuántos botones tenía?',b,2,4),pc('¿De qué color era el sombrero?',g),pc('¿De qué color era la bufanda?',f),pd('¿Dónde llevaba la escoba?',!e,'A la izquierda','A la derecha'),...(d?[pd('¿Cómo estaba?',s0,'Contento','Triste')]:[])]]},
    barco(d){const b=num(1,4),q=c(),o=num(2,4),z=azar(2),v=c();let s=`<path d="M60 700q60-40 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0" fill="none" stroke="#2f7bff" stroke-width="16" stroke-linecap="round"/><path d="M250 520H950L860 680H340z" ${F(q)} ${L}/><path d="M600 520V130" ${L}/><path d="M${z?620:580} 170L${z?860:340} 480H${z?620:580}z" ${F(v)} ${L}/>`;
      for(let i=0;i<o;i++)s+=`<circle cx="${430+i*110}" cy="595" r="28" fill="#dff6ff" ${L}/>`;for(let i=0;i<b;i++)s+=`<path d="M${z?590:610} ${150+i*85}l${z?-100:100} 30l${z?100:-100} 30z" fill="#ff3b4e" ${L}/>`;
      const p=azar(2);if(d)s+=p?`<path d="M180 830q60-50 120 0q-60 50-120 0l-40-35v70z" fill="#ff8a1f" ${L}/>`:`<path d="M180 160q35-40 70 0q35-40 70 0" fill="none" ${L}/>`;
      return [s,[pn('¿Cuántas banderas tenía el barco?',b,1,4),pc('¿De qué color era el casco?',q),pc('¿De qué color era la vela?',v),pn('¿Cuántas ventanas redondas tenía?',o,2,4),...(d?[pd('¿Qué había cerca del barco?',p,'Un pez','Un pájaro')]:[])]]},
    cara(d){const g=c(),p=c(),l=num(0,3),b=azar(2),s0=azar(2);let s=`<path d="M340 380q0-250 260-250t260 250v90H340z" ${F(p)} ${L}/><circle cx="600" cy="480" r="230" fill="#ffd9b3" ${L}/><path d="M380 390q220-130 440 0q-40-170-220-170t-220 170z" ${F(p)} ${L}/><circle cx="515" cy="460" r="12" fill="#1b1a2e"/><circle cx="685" cy="460" r="12" fill="#1b1a2e"/><g fill="none" stroke="${COL[g][1]}" stroke-width="18"><circle cx="515" cy="460" r="62"/><circle cx="685" cy="460" r="62"/><path d="M577 460h46"/></g><path d="M600 490v50h-24" fill="none" ${L}/>`;
      s+=s0?`<path d="M510 610q90 70 180 0" fill="none" ${L}/>`:`<circle cx="600" cy="620" r="34" fill="#a3203c" ${L}/>`;if(b)s+=`<path d="M600 570q-50-30-110 14q70 18 110-4q40 22 110 4q-60-44-110-14z" fill="#5a3418" ${L}/>`;for(let i=0;i<l;i++)s+=`<circle cx="${440+i*24}" cy="${560+(i%2)*26}" r="8" fill="#a0522d"/>`;
      const a=azar(2);if(d)s+=a?`<circle cx="360" cy="560" r="22" fill="#ffc928" ${L}/>`:`<circle cx="840" cy="560" r="22" fill="#ffc928" ${L}/>`;
      return [s,[pc('¿De qué color eran las gafas?',g),pc('¿De qué color era el pelo?',p),pd('¿Tenía bigote?',b,'Sí','No'),pn('¿Cuántas pecas tenía?',l,0,3),pd('¿Cómo tenía la boca?',s0,'Sonriendo','Abierta'),...(d?[pd('¿Dónde llevaba el pendiente?',a,'A la izquierda','A la derecha')]:[])]]},
    robot(d){const a=c(),b=c(),q=c(),n=num(1,4),t=num(1,3),r=azar(2);let s=`<rect x="420" y="400" width="360" height="300" rx="24" ${F(q)} ${L}/><rect x="460" y="170" width="280" height="200" rx="30" fill="#dfe6f5" ${L}/><path d="M600 370v30" ${L}/><path d="M420 460H290V600" fill="none" stroke="${COL[a][1]}" stroke-width="46" stroke-linejoin="round" stroke-linecap="round"/><path d="M780 460H910V600" fill="none" stroke="${COL[b][1]}" stroke-width="46" stroke-linejoin="round" stroke-linecap="round"/><circle cx="545" cy="255" r="26" fill="#1b1a2e"/><circle cx="655" cy="255" r="26" fill="#1b1a2e"/><path d="M540 325h120" ${L}/>`;
      for(let i=0;i<n;i++)s+=`<circle cx="${480+i*80}" cy="560" r="25" fill="#ffc928" ${L}/>`;for(let i=0;i<t;i++)s+=`<path d="M${600+(i-(t-1)/2)*90} 170v-70" ${L}/><circle cx="${600+(i-(t-1)/2)*90}" cy="90" r="17" fill="#ff3b4e" ${L}/>`;s+=r?`<circle cx="500" cy="760" r="56" fill="#555b78" ${L}/><circle cx="700" cy="760" r="56" fill="#555b78" ${L}/>`:`<path d="M500 700v110h-60M700 700v110h60" fill="none" ${L}/>`;
      return [s,[pn('¿Cuántos botones tenía?',n,1,4),pn('¿Cuántas antenas tenía?',t,1,3),pc('¿De qué color era el brazo de la izquierda?',a),pc('¿De qué color era el brazo de la derecha?',b),pc('¿De qué color era el cuerpo?',q),pd('¿Qué tenía abajo?',r,'Ruedas','Piernas')]]},
    tarta(d){const v=num(2,5),p=num(2,3),a=c(),b=c(),z=azar(2);let s=`<ellipse cx="600" cy="780" rx="380" ry="40" fill="#dfe6f5" ${L}/>`;for(let i=0;i<p;i++){const w=560-i*130;s+=`<rect x="${600-w/2}" y="${620-i*150}" width="${w}" height="150" rx="18" fill="${COL[i%2?b:a][1]}" ${L}/>`}const y=620-(p-1)*150;
      for(let i=0;i<v;i++){const x=600+(i-(v-1)/2)*50;s+=`<path d="M${x} ${y}v-80" stroke="#2f7bff" stroke-width="16"/><path d="M${x} ${y-130}q26 34 0 48q-26-14 0-48z" fill="#ffc928" stroke="#ff8a1f" stroke-width="6"/>`}
      if(d)s+=z?`<rect x="130" y="640" width="130" height="120" fill="#ff3b4e" ${L}/><path d="M195 640v120M130 640q60-70 65 0q5-70 65 0" fill="none" ${L}/>`:`<circle cx="1000" cy="300" r="85" fill="#ff3b4e" ${L}/><path d="M1000 385q-40 100 0 180" fill="none" ${L}/>`;
      return [s,[pn('¿Cuántas velas tenía la tarta?',v,2,5),pn('¿Cuántos pisos tenía?',p,2,3),pc('¿De qué color era el piso de abajo?',a),pc('¿De qué color era el segundo piso?',b),...(d?[pd('¿Qué había junto a la tarta?',z,'Un regalo','Un globo')]:[])]]}};
  return {TIPOS:Object.keys(T),hace(t,dif){const [svg,q]=T[t](dif>0);return {svg,q:baraja(q).slice(0,3)}}}})();

function GBMOTOR(env){
  const R={G:null,piz:{i:0,a:0,v:1,ab:1,o:[]}};let ENV={},rit={},sucio=false,rev=0;
  const ya=env.ahora,J=p=>R.G.jug.find(j=>j.i===p),con=()=>R.G.jug.filter(j=>!j.f),act=()=>R.G.jug.filter(j=>!j.f&&j.act);
  const D=i=>i===0?R.piz:R.G&&R.G.dibs[i];
  const todos=m=>env.gente().forEach(p=>env.manda(p,m));
  const nuevoJ=(i,n)=>({i,n,f:0,act:false,pts:0,dt:0,ra:0,mr:0,ac:0,ta:0,tr:0,ri:0,vo:0,pd:0,pn:0});
  function fase(f,seg,x){const G=R.G;G.n++;G.f=f;G.ini=ya();G.fin=G.ini+seg*1000;if(x)G.x=x;sucio=true}
  function dib(a,v,mas){const G=R.G,d={i:++G.sd,a,v,ab:1,o:[],...mas};G.dibs[d.i]=d;return d.i}
  /* al cerrar, quien dibujaba recibe la versión definitiva: un trazo de última hora no se queda solo en su pantalla */
  const firme=(i,ps)=>{const d=D(i);d.o=d.o.filter(o=>!o.x);for(const p of ps)if(p&&!J(p)?.f&&ENV[p]&&ENV[p].has(i))env.manda(p,{k:'dib',fin:1,d:GBC.dib(d)})};
  const cierra=i=>{const d=D(i);if(d&&(d.ab||d.v!==1||d.a!==0&&!d.a.length)){d.ab=0;d.v=1;firme(i,d.a===0?env.gente():d.a)}};
  const vacio=i=>!D(i)||!D(i).o.some(o=>!o.x);
  const palabras=n=>{const G=R.G,w=GBP.dame(n,{dif:G.cfg.modo==='relampago'&&G.cfg.dif===1?0:G.cfg.dif,propias:R.propias||[],solo:G.cfg.uso==='solo',usadas:G.usadas});G.usadas.push(...w.map(GBP.norm));return w};
  const galeria=(d,t,a)=>{if(vacio(d))return;R.G.gal.push({d,t,a});if(R.G.gal.length>48){const q=R.G.gal.shift();if(!R.G.gal.some(g=>g.d===q.d))delete R.G.dibs[q.d]}};

  /* ---------- Empezar ---------- */
  function empieza(cfg,propias){
    const g=env.nombres();if(g.length<2)return false;const pl=gbPlan(cfg,g.length);R.propias=propias||[];
    R.G={n:Date.now()%1e6*100,f:'',ini:0,fin:0,pau:0,cfg:{...cfg,...pl},jug:baraja(g.map(x=>({...nuevoJ(x.i,x.n),act:true}))),ro:0,usadas:[],dibs:{},sd:0,gal:[],exp:[],ret:0,anf:env.yo(),mu:[],um:-1,x:{}};
    ENV={};rit={};fase('cuenta',3);vuelca();return true}
  function ronda(){
    const G=R.G,m=G.cfg.modo;for(const j of G.jug)if(!j.f)j.act=true;
    if(['adivina','caos','relampago'].includes(m))return turno();
    if(G.ro>=G.cfg.r)return final();G.ro++;
    if(m==='cadena')cadena();else if(m==='duelo')duelo();else if(m==='memoria')mira();else if(m==='medias')medias();else juntos()}

  /* ---------- Adivina, Relámpago y Caos ---------- */
  function turno(){
    const G=R.G,l=act();if(!l.length)return final();const mn=Math.min(...l.map(j=>j.dt));if(mn>=G.cfg.r)return final();
    const j=l.filter(j=>j.dt===mn).find(j=>j.i!==G.ult)||l.find(j=>j.dt===mn);G.ro=mn+1;G.ult=j.i;j.dt++;const x={d:j.i,pal:palabras(3),ac:[]};
    if(G.cfg.modo==='caos'){let l2=rango(12).filter(i=>i!==G.um&&!G.mu.includes(i));if(!l2.length){G.mu=[];l2=rango(12).filter(i=>i!==G.um)}x.mod=G.um=elige(l2);G.mu.push(x.mod);if(GBMOD[x.mod].k==='uno')x.col=elige([0,3,4,8,11,12,15])}
    fase('elige',G.cfg.modo==='relampago'?5:G.cfg.modo==='caos'?10:8,x)}
  function dibuja(w){
    const G=R.G,x=G.x;x.w=w;x.dib=dib([x.d],1,{mod:x.mod,col:x.col});x.ap=G.jug.filter(j=>!j.f&&j.act&&j.i!==x.d).map(j=>j.i);x.pis=[];x.gan={};delete x.pal;
    const L=[...w].map((c,i)=>/[\p{L}\p{N}]/u.test(c)?i:-1).filter(i=>i>=0);x.or=baraja(L.slice());x.np=G.cfg.pis?G.cfg.modo==='relampago'?Math.min(1,L.length-2):Math.min(5,Math.floor(L.length*.4)):0;if(x.np<0)x.np=0;
    fase('dibuja',G.cfg.t)}
  const faltan=()=>R.G.x.ap.filter(p=>!R.G.x.ac.includes(p)&&!J(p)?.f);
  function responde(p,t){
    const G=R.G,x=G.x,j=J(p);t=String(t||'').replace(/\s+/g,' ').trim().slice(0,40);if(!t||G.f!=='dibuja'||p===x.d||x.ac.includes(p)||!x.ap.includes(p))return;
    const r=rit[p]=(rit[p]||[]).filter(h=>ya()-h<4000);if(r.length>=6||r.length&&ya()-r[r.length-1]<250)return env.manda(p,{k:'c',q:'lento'});r.push(ya());
    const v=GBP.juzga(t,x.w);
    if(v===2){const q=Math.max(0,Math.min(1,(G.fin-ya())/(G.cfg.t*1000)));x.ac.push(p);j.ac++;j.ta+=G.cfg.t*(1-q);j.ra++;j.mr=Math.max(j.mr,j.ra);
      const mul=G.cfg.modo==='relampago'?[1,1,1.2,1.4,1.6,2][Math.min(5,j.ra)]:1;x.gan[p]=Math.round((100+400*q)*mul/5)*5;
      if(!faltan().length&&q>.5)x.pleno=1;env.manda(p,{k:'c',q:'bien',w:x.w,pts:x.gan[p]});G.jug.forEach(o=>{if(o.i!==p)env.manda(o.i,{k:'c',q:'ac',p})});sucio=true;
      if(!faltan().length)revela();return}
    if(v===1)return env.manda(p,{k:'c',q:'casi',t});
    todos({k:'c',q:'no',p,t})}
  function revela(){
    const G=R.G,x=G.x,j=J(x.d),n=x.ap.length;
    if(n){const q=x.ac.length/n;x.gan[x.d]=Math.round(400*q/5)*5+(x.pleno?100:0);j.pn++;j.pd+=q;const b=vacio(x.dib);if(!b)G.pd=!G.pd||q<G.pd.q?{q,p:x.d,w:x.w}:G.pd}
    for(const p of x.ap)if(!x.ac.includes(p)&&J(p)&&!J(p).f)J(p).ra=0;
    for(const p in x.gan){const o=J(+p);if(o)o.pts+=x.gan[p]}
    cierra(x.dib);galeria(x.dib,x.w,[x.d]);fase('revela',G.cfg.modo==='relampago'?2.5:4.5)}

  /* ---------- Tareas que se hacen a la vez y en secreto (cadena, a medias) ---------- */
  const terminada=t=>t.ok;
  function reparte(l,seg,f){ // l: [{c, p}] ; si quien tocaba no está, la hace otra persona
    const G=R.G,x=G.x,libres=baraja(act().map(j=>j.i).filter(p=>!l.some(t=>t.p===p)));
    x.tar=l.map(t=>({w:'',...t,ok:0}));for(const t of x.tar)if(!J(t.p)||J(t.p).f)t.p=libres.pop()||0;
    x.tar.forEach(monta);fase(f,seg);x.seg=seg}
  function monta(t){const G=R.G,x=G.x;if(!t.p)return;
    if(x.q==='d'){if(x.med)t.d=x.dibs[t.c];else if(!t.d||vacio(t.d))t.d=dib([t.p],[t.p]);const d=D(t.d);d.a=[t.p];d.ab=1;if(x.med)d.s=x.k;if(d.v!==1&&!d.v.includes(t.p))d.v.push(t.p)}
    const a=x.cad&&x.k>0&&x.cad[t.c][x.k-1];if(a&&a.d&&D(a.d).v!==1)D(a.d).v.push(t.p)}
  function revisa(){ // ¿han acabado todos los que están? Lo que ha dejado a medias quien se fue pasa a otra persona
    const G=R.G,x=G.x;if(!x.tar||!['escribe','traza'].includes(G.f))return;
    if(x.tar.some(t=>!t.ok&&t.p&&!J(t.p).f))return;
    const h=x.tar.filter(t=>!t.ok&&(!t.p||vacio(t.d)&&!t.w));
    if(h.length&&!x.re){const l=baraja(act().map(j=>j.i));x.re=1;for(const t of h){const ant=x.cad&&x.k?x.cad[t.c][x.k-1].a:0,i=l.findIndex(p=>p!==ant);if(i<0)break;t.p=l.splice(i,1)[0];if(x.med)D(x.dibs[t.c]).a=[t.p];else t.d=0;monta(t)}
      if(h.some(t=>t.p&&!J(t.p).f)){fase(G.f,x.seg);return}}
    cerrado()}
  function cerrado(){const G=R.G,x=G.x;x.re=0;if(x.cad)cadenaPaso();else mediasPaso()}

  /* ---------- En cadena ---------- */
  function cadena(){
    const G=R.G,l=baraja(act().map(j=>j.i)),dos=l.length===2;G.cfg.l=dos?3:Math.min(G.cfg.l,Math.max(3,l.length%2?l.length:l.length-1));
    G.x={or:l,cad:l.map(()=>dos?[{w:fraseNueva(),a:0}]:[]),k:dos?1:0};paso()}
  const fraseNueva=()=>{let f;do f=GBP.frase();while(R.G.usadas.includes(f));R.G.usadas.push(f);return f};
  function paso(){const G=R.G,x=G.x,n=x.or.length;x.q=x.k%2?'d':'f';reparte(x.cad.map((_,c)=>({c,p:x.or[(c+x.k)%n]})),x.q==='d'?G.cfg.t:x.k?25:30,x.q==='d'?'traza':'escribe')}
  function cadenaPaso(){
    const G=R.G,x=G.x;for(const t of x.tar){const c=x.cad[t.c];if(x.q==='d'){if(!t.d)t.d=dib([],1);cierra(t.d);c.push({d:t.d,a:t.p})}else c.push({w:t.w||(x.k?'':fraseNueva()),a:t.w?t.p:x.k?t.p:0})}
    if(x.q==='d')for(const t of x.tar)galeria(t.d,ultima(x.cad[t.c].slice(0,-1)),[t.p]);
    if(++x.k<G.cfg.l)return paso();expone(x.cad.map(p=>({t:'cad',p})))}
  const ultima=c=>{for(let i=c.length-1;i>=0;i--)if(c[i].w)return c[i].w;return ''};

  /* ---------- A medias ---------- */
  function medias(){const G=R.G,l=baraja(act().map(j=>j.i));G.x={med:1,q:'d',or:l,k:0,dibs:l.map(()=>dib([],[])),aut:l.map(()=>[])};mediasTarea()}
  function mediasTarea(){const G=R.G,x=G.x,n=x.or.length;reparte(x.dibs.map((d,c)=>({c,d,p:x.or[(c+x.k)%n]})),x.k?G.cfg.t:Math.max(15,G.cfg.t-5),'traza')}
  function mediasPaso(){const G=R.G,x=G.x;for(const t of x.tar){const d=D(x.dibs[t.c]);x.aut[t.c].push(t.p);firme(d.i,d.a);d.a=[]}
    if(++x.k<G.cfg.l)return mediasTarea();x.dibs.forEach((d,c)=>{cierra(d);galeria(d,'A medias',[...new Set(x.aut[c].filter(Boolean))])});expone(x.dibs.map((d,c)=>({t:'med',p:x.aut[c].map((a,s)=>({d,a,s}))})))}

  /* ---------- Exposición ---------- */
  function expone(items){const G=R.G;items=items.map(it=>({...it,p:it.p.filter(s=>!s.d||s.s===undefined||D(s.d).o.some(o=>o.s===s.s))})).filter(it=>it.p.length);if(!items.length)return ronda();G.exp.push(...items);G.x={it:items,i:0,j:0};muestra()}
  function muestra(){
    const G=R.G,x=G.x,s=x.it[x.i].p[x.j],pr=Math.max(.6,1-(x.it.length-2)*.05);x.pau=0;
    if(s.d){const o=D(s.d).o.filter(o=>s.s===undefined||o.s===s.s),pts=suma(o.map(o=>o.p?o.p.length/2:40));x.an=Math.round(Math.max(900,Math.min(4000,pts*9))*pr)}else x.an=0;
    fase('expo',s.d?x.an/1000+2.4*pr:x.j===x.it[x.i].p.length-1?4.2:3*pr+.6)}
  function sigue(){const x=R.G.x;if(x.j+1<x.it[x.i].p.length)x.j++;else if(x.i+1<x.it.length){x.i++;x.j=0}else return ronda();muestra()}

  /* ---------- Duelo y Memoria ---------- */
  function secreto(x){const G=R.G;x.dd={};act().forEach(j=>x.dd[j.i]=dib([j.i],[j.i]));x.ok=[];fase('traza',G.cfg.t,x)}
  const duelo=()=>secreto({w:palabras(1)[0],cat:(R.G.ro-1)%3});
  function mira(){const G=R.G;let t;do t=elige(GBILU.TIPOS);while(G.it&&G.it.slice(-3).includes(t));(G.it=G.it||[]).push(t);fase('mira',G.cfg.dif===0?7:G.cfg.dif===2?4:5,{ilu:GBILU.hace(t,G.cfg.dif)})}
  function votacion(){
    const G=R.G,x=G.x;for(const p in x.dd){cierra(x.dd[p]);galeria(x.dd[p],x.w||'De memoria',[+p])}
    x.duo=Object.keys(x.dd).length===2;x.vot={};x.ord=baraja(Object.keys(x.dd).map(p=>x.dd[p]).filter(d=>!vacio(d)));
    if(x.duo&&x.ilu){x.res={};return fase('pregunta',15)}
    if(!x.ord.length)return resul();fase('vota',Math.min(30,(x.duo?12:10)+x.ord.length))}
  const autor=d=>+Object.keys(R.G.x.dd).find(p=>R.G.x.dd[p]===d);
  const votan=()=>R.G.jug.filter(j=>!j.f&&j.act&&(R.G.x.duo?R.G.x.dd[j.i]:R.G.x.ord.some(d=>autor(d)!==j.i))).map(j=>j.i);
  function resul(){
    const G=R.G,x=G.x;x.gan={};
    if(x.duo){if(x.ilu)for(const p in x.res){const b=x.res[p].filter((r,i)=>r===x.ilu.q[i][1]).length;x.gan[p]=b*100;J(+p).ac+=b}
      else{const v=Object.values(x.vot);x.reto=v.length===2&&v.every(v=>v===1)?1:0;G.ret+=x.reto}}
    else{const c={};x.ord.forEach(d=>c[d]=0);for(const p in x.vot)c[x.vot[p]]++;const tot=Object.keys(x.vot).length,mx=Math.max(0,...Object.values(c)),g=x.ord.filter(d=>mx&&c[d]===mx);x.c=c;x.g=g;
      for(const d of x.ord){const a=autor(d);x.gan[a]=(g.includes(d)?Math.round(300/g.length/5)*5:0)+(tot?Math.round(200*c[d]/tot/5)*5:0);if(J(a))J(a).vo+=c[d]}}
    for(const p in x.gan)if(J(+p))J(+p).pts+=x.gan[p];fase('resul',x.duo?7:6)}

  /* ---------- Todos a una ---------- */
  function juntos(){const G=R.G,l=GBP.TEMAS.filter(t=>!G.usadas.includes(t)),w=elige(l.length?l:GBP.TEMAS);G.usadas.push(w);const d=dib(0,1);fase('juntos',G.cfg.t<0?3600:G.cfg.t,{tema:G.cfg.t<0?'Dibujo libre':GBP.may(w),dib:d,ok:[]})}
  function obra(){const G=R.G,x=G.x,d=D(x.dib);cierra(x.dib);const a=[...new Set(d.o.map(o=>o.a))];if(!a.length)return ronda();galeria(x.dib,x.tema,a);x.an=Math.min(6000,Math.max(1500,suma(d.o.map(o=>o.p?o.p.length/2:40))*4));fase('obra',x.an/1000+5)}

  /* ---------- Final y premios (solo con datos reales) ---------- */
  function final(){
    const G=R.G,m=G.cfg.modo,P=[],mx=(f,min=1)=>{const l=G.jug.filter(j=>f(j)>=min);if(!l.length)return null;const v=Math.max(...l.map(f)),g=l.filter(j=>f(j)===v);return g.length>2?null:{p:g.map(j=>j.i),v}},pon=(n,t,r)=>r&&P.push({n,p:r.p,t:t(r.v)}),s=(n,a,b)=>`${n} ${n===1?a:b}`;
    if(['adivina','caos','relampago'].includes(m)){
      pon('El Picasso',v=>`Le aciertan el ${Math.round(v*100)} % de los dibujos`,mx(j=>j.pn?j.pd/j.pn:0,.01));pon('El detective',v=>s(v,'palabra acertada','palabras acertadas'),mx(j=>j.ac));
      const r=mx(j=>j.ac>1?1000-j.ta/j.ac:0);pon('El velocista',v=>`${(1000-v).toFixed(1).replace('.',',')} segundos de media`,r);pon('El rachas',v=>`${v} aciertos seguidos`,mx(j=>j.mr,3));
      if(G.pd&&G.pd.q<.5)P.push({n:'El desastre',p:[G.pd.p],t:`«${G.pd.w}»: ${G.pd.q?`solo acertó el ${Math.round(G.pd.q*100)} %`:'no lo acertó nadie'}`})}
    if(['duelo','memoria'].includes(m))pon('El artista',v=>s(v,'voto recibido','votos recibidos'),mx(j=>j.vo));
    pon('El payaso',v=>s(v,'risa provocada','risas provocadas'),mx(j=>j.ri));pon('El detallista',v=>s(v,'trazo','trazos'),mx(j=>j.tr,5));
    const comp=['adivina','caos','relampago'].includes(m)||['duelo','memoria'].includes(m)&&G.jug.some(j=>j.pts);
    fase('final',0,{prem:P.slice(0,6),comp})}

  /* ---------- Reloj ---------- */
  function vence(){
    const G=R.G,x=G.x;switch(G.f){
      case 'cuenta':case 'revela':case 'resul':case 'obra':return ronda();
      case 'elige':return dibuja(elige(x.pal));case 'dibuja':return revela();
      case 'escribe':case 'traza':if(x.tar){if(!x.re){x.tar.forEach(t=>{if(t.p&&!J(t.p).f)t.ok=1});return revisa()}return cerrado()}return votacion();
      case 'mira':{const y=x;return secreto({ilu:y.ilu})}
      case 'vota':case 'pregunta':return resul();case 'juntos':return obra();case 'expo':return x.pau?(x.pau=0,sigue()):sigue()}}
  function tic(){
    const G=R.G,t=ya();if(!G||G.f==='final')return vuelca();
    if(con().length<2){if(!G.pau){G.pau=Math.max(600,G.fin-t);G.pt=t;sucio=true}else if(t-G.pt>300000)final();return vuelca()}
    if(G.pau){G.fin=t+G.pau;G.ini+=t-G.pt;G.pau=0;sucio=true}
    const x=G.x;
    if(G.f==='elige'&&J(x.d).f){J(x.d).dt--;J(x.d).act=false;ronda()}
    if(G.f==='dibuja'){const q=(t-G.ini)/(G.fin-G.ini),h=G.cfg.modo==='relampago'?q>.5?1:0:Math.floor(Math.max(0,q-.25)/.6*x.np+.001);
      if(x.pis.length<Math.min(h,x.np)){x.pis.push(x.or[x.pis.length]);sucio=true}
      if(J(x.d).f){x.fu=x.fu||t;if(t-x.fu>6000)revela()}else{x.fu=0;if(q>.5&&vacio(x.dib))revela()}
      if(G.f==='dibuja'&&!faltan().length)revela()}
    if(['escribe','traza'].includes(G.f)){if(x.tar)revisa();else if(!Object.keys(x.dd).some(p=>!x.ok.includes(+p)&&!J(+p).f))votacion()}
    if(G.f==='vota'&&!votan().some(p=>x.vot[p]===undefined)||G.f==='pregunta'&&!Object.keys(x.dd).some(p=>!J(+p).f&&(x.res[p]||[]).length<x.ilu.q.length))resul();
    if(G.f==='juntos'&&act().every(j=>x.ok.includes(j.i)))obra();
    if(G.f!=='final'&&t>=G.fin+(['dibuja','traza','escribe','juntos'].includes(G.f)?450:0))vence();
    vuelca()}

  /* ---------- Lo que ve cada uno ---------- */
  function vista(p){
    const G=R.G,x=G.x,v={k:'v',rev,n:G.n,f:G.f,ini:G.ini,fin:G.fin,pau:G.pau,yo:p,anf:G.anf,ro:G.ro,cfg:G.cfg,ret:G.ret,jug:G.jug,x:{},ds:[]},o=v.x,S=G.f,q=(...k)=>k.forEach(k=>{if(x[k]!==undefined)o[k]=x[k]}),d=(...l)=>l.forEach(i=>{if(i&&!v.ds.includes(i))v.ds.push(i)});
    if(S==='elige'){q('d','mod','col');if(p===x.d)q('pal')}
    if(S==='dibuja'){q('d','mod','col','ac','dib');d(x.dib);const sabe=p===x.d||x.ac.includes(p);if(sabe)q('w');o.mas=[...x.w].map((c,i)=>/[\p{L}\p{N}]/u.test(c)?x.pis.includes(i)?c:0:c);o.juega=x.ap.includes(p)}
    if(S==='revela'){q('d','w','ac','gan','dib','mod');d(x.dib)}
    if(x.tar&&(S==='escribe'||S==='traza')){o.k=x.k;o.l=G.cfg.l;o.med=x.med;o.ok=x.tar.filter(t=>t.ok).map(t=>t.p);o.hacen=x.tar.map(t=>t.p);const t=x.tar.find(t=>t.p===p&&!t.ok)||x.tar.find(t=>t.p===p);
      if(t){o.mi={w:t.w,d:t.d,ok:t.ok};d(t.d);if(x.cad&&x.k){const c=x.cad[t.c],a=c[x.k-1];if(a.d){o.pd=a.d;d(a.d)}else o.pw=a.w||ultima(c)}}}
    else if(S==='traza'){q('w','ok');o.hacen=Object.keys(x.dd).map(Number);o.mem=!!x.ilu;if(x.cat!==undefined)o.cat=x.cat;const i=x.dd[p];if(i){o.mi={d:i,ok:x.ok.includes(p)};d(i)}}
    if(S==='mira')o.svg=x.ilu.svg;
    if(S==='pregunta'){o.q=x.ilu.q.map(q=>[q[0],q[2]]);o.res=x.res[p]||[];o.juega=!!x.dd[p];o.ok=Object.keys(x.res).filter(p=>x.res[p].length>=3).map(Number)}
    if(S==='vota'){q('w','cat','ord','duo');if(x.ilu)o.svg=x.ilu.svg;o.mio=x.dd[p];o.voto=x.vot[p];o.ok=Object.keys(x.vot).map(Number);o.puede=votan().includes(p);d(...x.ord)}
    if(S==='resul'){q('w','cat','duo','gan','reto','c','g');if(x.ilu){o.svg=x.ilu.svg;if(x.duo){o.q=x.ilu.q;o.res=x.res}}o.au=x.ord.map(i=>[i,autor(i)]);d(...x.ord)}
    if(S==='juntos'){q('tema','dib','ok');d(x.dib)}if(S==='obra'){q('tema','dib','an');d(x.dib)}
    if(S==='expo'){o.i=x.i;o.tot=x.it.length;o.j=x.j;o.an=x.an;o.pau=x.pau;o.it={t:x.it[x.i].t,p:x.it[x.i].p.slice(0,x.j+1),n:x.it[x.i].p.length};d(...o.it.p.map(s=>s.d))}
    if(S==='final'){q('prem','comp');o.gal=G.gal;o.exp=G.exp;d(...G.gal.map(g=>g.d),...G.exp.flatMap(e=>e.p.map(s=>s.d)))}
    return v}
  function vuelca(p){ // manda el estado a todos (o a uno) y los dibujos que aún no tengan
    if(p===undefined){if(!sucio)return;sucio=false;rev++}const G=R.G;if(!G)return;
    for(const q of p===undefined?env.gente():[p]){if(!J(q))continue;const v=vista(q),e=ENV[q]=ENV[q]||new Set();for(const i of v.ds)if(!e.has(i)&&D(i)){e.add(i);env.manda(q,{k:'dib',d:GBC.dib(D(i))})}env.manda(q,v)}}

  /* ---------- Dibujar ---------- */
  const ve=(p,i)=>i===0||ENV[p]&&ENV[p].has(i),difD=(p,i,m)=>env.gente().forEach(q=>{if(q!==p&&ve(q,i))env.manda(q,m)});
  function trazo(p,m){
    const d=D(m.d);if(!d||!d.ab||d.a!==0&&!d.a.includes(p)||m.i/GBN>>0!==p)return;
    const x=R.G&&d.i?R.G.x:{},mo=d.mod!==undefined?GBMOD[d.mod].k:'',viva=()=>d.o.filter(o=>!o.x).length;let o=d.o.find(o=>o.i===m.i);
    if(m.k==='f'){if(o||d.o.length>700||mo==='t1'||mo==='t5'&&viva()>=5)return;const r=GBC.lee(m.r).slice(0,2);if(r.length<2)return;o={i:m.i,a:p,c:col(d,mo,m.c),r};if(d.s!==undefined)o.s=d.s;d.o.push(o);orden(d,o,p);difD(p,d.i,{k:'f',d:d.i,...o,r:m.r});return poda(d,p)}
    const g=mo==='gig'?4:mo==='min'?0:Math.max(0,Math.min(4,m.g|0)),e=m.e&&mo!=='sin'?1:0;
    if(!o){if(m.o>0)return env.manda(p,{k:'rep',d:d.i,i:m.i});if(d.o.length>900||mo==='t1'&&viva()>=1||mo==='t5'&&viva()>=5||e&&(d.a===0||d.s!==undefined))return;
      o={i:m.i,a:p,c:e?1:col(d,mo,m.c),g,p:[]};if(e)o.e=1;if(d.s!==undefined)o.s=d.s;d.o.push(o);orden(d,o,p);if(R.G&&d.i&&J(p))J(p).tr++}
    const q=GBC.lee(m.p);if(m.o>o.p.length)return env.manda(p,{k:'rep',d:d.i,i:m.i});if(o.p.length>12000)return;
    let n=q.slice(o.p.length-m.o);if(mo==='tin'){let l=suma(d.o.filter(o=>!o.x&&!o.e&&o.p).map(gbLargo));const r=[];let a=o.p.slice(-2);for(let i=0;i<n.length;i+=2){if(a.length)l+=Math.hypot(n[i]-a[0],n[i+1]-a[1]);if(l>GBTINTA*1.03)break;a=[n[i],n[i+1]];r.push(...a)}n=r}
    if(!n.length)return;const de=o.p.length;o.p.push(...n);difD(p,d.i,{k:'m',d:d.i,i:o.i,a:p,c:o.c,g:o.g,e:o.e,s:o.s,u:o.u,o:de,p:GBC.pon(n)});poda(d,p)}
  /* en los lienzos de todos, el orden de los trazos es el de llegada al anfitrión, y es el mismo para todos */
  const orden=(d,o,p)=>{if(d.a!==0)return;o.u=d.nu=(d.nu||0)+1;env.manda(p,{k:'u',d:d.i,i:o.i,u:o.u})};
  const col=(d,mo,c)=>mo==='uno'?d.col:Math.max(0,Math.min(15,c|0));
  function poda(d){if(d.i!==0||d.o.length<=320)return;const q=d.o.splice(0,40);todos({k:'q',d:0,l:q.map(o=>o.i)})} // la pizarra de la sala olvida lo más viejo
  function visto(p,m){ // deshacer, rehacer, limpiar y goma: solo lo propio
    const d=D(m.d);if(!d||!d.ab||d.a!==0&&!d.a.includes(p)||d.mod!==undefined&&GBMOD[d.mod].k==='sin'||!Array.isArray(m.l))return;const l=[];
    for(const i of m.l.slice(0,900)){const o=d.o.find(o=>o.i===i);if(o&&o.a===p&&o.s===d.s){o.x=m.x?1:0;l.push(i)}}if(l.length)difD(p,d.i,{k:'x',d:d.i,l,x:m.x?1:0})}

  /* ---------- Acciones de los jugadores ---------- */
  function accion(p,m){
    const G=R.G;if(!G||!J(p))return;const x=G.x,S=G.f,jefe=p===G.anf;
    if(m.q==='pal'&&S==='elige'&&p===x.d&&x.pal[m.v])dibuja(x.pal[m.v]);
    else if(m.q==='res')responde(p,m.v);
    else if((m.q==='txt'||m.q==='lis')&&(S==='escribe'||S==='traza'||S==='juntos')){
      if(x.tar){const t=x.tar.find(t=>t.p===p&&!t.ok);if(!t||m.n!==G.n)return;if(S==='escribe')t.w=String(m.v||'').replace(/\s+/g,' ').trim().slice(0,90);if(m.q==='lis'&&(S!=='escribe'||t.w)){t.ok=1;if(t.d&&D(t.d))D(t.d).ab=0;sucio=true;revisa()}}
      else if(m.q==='lis'&&(S==='juntos'||x.dd[p])&&!x.ok.includes(p)){x.ok.push(p);if(S==='traza')D(x.dd[p]).ab=0;sucio=true}}
    else if(m.q==='vot'&&S==='vota'&&x.vot[p]===undefined&&votan().includes(p)){if(x.duo){if(m.v===0||m.v===1)x.vot[p]=m.v}else if(x.ord.includes(m.v)&&m.v!==x.dd[p])x.vot[p]=m.v;sucio=true}
    else if(m.q==='pre'&&S==='pregunta'&&x.dd[p]){const r=x.res[p]=x.res[p]||[];if(m.i===r.length&&x.ilu.q[m.i]&&x.ilu.q[m.i][2].includes(m.v)){r.push(m.v);sucio=true}}
    else if(jefe&&m.q==='sig'){if(['revela','resul','obra'].includes(S))ronda();else if(S==='expo')sigue();else if(S==='juntos')obra()}
    else if(jefe&&S==='expo'){if(m.q==='ant'){if(x.j)x.j--;else if(x.i){x.i--;x.j=x.it[x.i].p.length-1}muestra()}
      else if(m.q==='pau'){if(x.pau){G.fin=ya()+Math.max(1200,x.pau);x.pau=0;}else{x.pau=G.fin-ya();G.fin=ya()+90000}sucio=true}
      else if(m.q==='sal'){x.an=0;G.ini=ya()-1;G.fin=ya()+2600;x.pau=0;sucio=true}
      else if(m.q==='fin'){G.x={};ronda()}}
    tic()}
  function reaccion(p,e){
    const G=R.G;e|=0;if(!G||e<0||e>6||!J(p))return;const r=rit['r'+p]=(rit['r'+p]||[]).filter(h=>ya()-h<2500);if(r.length>=5)return;r.push(ya());
    const x=G.x,a=G.f==='expo'?x.it[x.i].p[x.j].a:['dibuja','revela'].includes(G.f)?x.d:0;if(a&&a!==p&&J(a)&&(e===0||e===4))J(a).ri++;todos({k:'r',p,e})}

  return {R,tic,empieza,vista,
    recibe(p,m){if(!m||typeof m!=='object')return;try{
      if(m.k==='m'||m.k==='f')trazo(p,m);else if(m.k==='x')visto(p,m);else if(m.k==='a')accion(p,m);else if(m.k==='r')reaccion(p,m.e);
      else if(m.k==='h')env.manda(p,{k:'h',a:m.a,h:ya(),rev:R.G?rev:-1});
      else if(m.k==='pd'){const d=D(m.d);if(d&&ve(p,m.d))env.manda(p,{k:'dib',d:GBC.dib(d)})}
      else if(m.k==='pv'){if(R.G)vuelca(p)}
      else if(m.k==='lp'&&p===env.yo()){R.piz.o=[];todos({k:'dib',d:GBC.dib(R.piz)})}}catch(e){console.error('Garabato',e)}},
    /* gente que entra, vuelve o se va */
    entra(p,n){env.manda(p,{k:'dib',d:GBC.dib(R.piz)});const G=R.G;if(!G)return;delete ENV[p];let j=J(p);if(!j){j=nuevoJ(p,n);j.dt=Math.max(0,G.ro-1);G.jug.push(j)}j.f=0;j.n=n;sucio=true;tic();vuelca(p)},
    pierde(p){const G=R.G;if(!G||!J(p))return;J(p).f=1;sucio=true;tic()},
    para(){R.G=null;ENV={}},vuelca,
    /* cambio de anfitrión: todo el estado, o lo que se sabía si se ha ido sin avisar */
    copia:()=>({G:R.G,piz:GBC.dib(R.piz),propias:R.propias,ya:ya()}),
    pon(c,yo){ENV={};rit={};if(c.piz)R.piz={...R.piz,o:GBC.abre(c.piz).o};R.propias=c.propias||[];R.G=c.G||null;const G=R.G;if(G){const d=ya()-(c.ya||ya());G.ini+=d;G.fin+=d;if(G.pt)G.pt+=d;G.anf=yo;G.jug.forEach(j=>{if(j.i!==yo)j.f=1});if(J(yo))J(yo).f=0;sucio=true}},
    retoma(v,yo){const G=R.G={n:v.n+1,f:'',ini:0,fin:0,pau:0,cfg:v.cfg,jug:v.jug.map(j=>({...j,f:j.i===yo?0:1})),ro:v.ro,usadas:[],dibs:{},sd:v.n%1e6*10,gal:[],exp:[],ret:v.ret,anf:yo,mu:[],um:-1,x:v.f==='final'?v.x:{}};R.propias=[];
      if(v.f==='final'){G.f='final';G.x.gal=undefined}else{ // la ronda que se ha perdido se repite
        if(v.f==='elige'||v.f==='dibuja'){const j=J(v.x.d);if(j)j.dt--}else if(!['adivina','caos','relampago'].includes(G.cfg.modo)&&!['resul','obra','expo'].includes(v.f))G.ro=Math.max(0,G.ro-1);fase('cuenta',6)}sucio=true}}
}
const gbLargo=o=>{let l=0;for(let i=2;i<o.p.length;i+=2)l+=Math.hypot(o.p[i]-o.p[i-2],o.p[i+1]-o.p[i-1]);return l};
