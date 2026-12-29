{
/* Ajedrez. b: 1 peón, 2 caballo, 3 alfil, 4 torre, 5 dama y 6 rey; en negativo, los del bando que sale segundo.
   La casilla 0 es a8 y la 63 es h1. Posición: {b, e, c}, con e = casilla de captura al paso (-1 si no hay)
   y c = enroques que quedan (1 corto y 2 largo del que sale primero; 4 y 8 del otro). */
const SC=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],DI=[[-1,-1],[-1,1],[1,-1],[1,1]],RE=[[-1,0],[1,0],[0,-1],[0,1]],TO=[...DI,...RE],RAY=[,,SC,DI,RE,TO,TO];
const NOM=['','un peón','un caballo','un alfil','una torre','la dama'],NOMB=['','Peón','Caballo','Alfil','Torre','Dama','Rey'],VAL=[0,100,320,335,500,950,0];
/* Destinos de cada pieza desde cada casilla, calculados una vez */
const LIN=RAY.map((ds,t)=>ds&&rango(64).map(i=>ds.map(([dr,dc])=>{const l=[];let r=(i>>3)+dr,c=(i&7)+dc;while(r>=0&&r<8&&c>=0&&c<8){l.push(r*8+c);if(t===2||t===6)break;r+=dr;c+=dc}return l}).filter(l=>l.length)));
function atacada(b,i,sg){ // ¿ataca la casilla i alguna pieza del bando sg?
  const c=i&7,f=i+8*sg;if(f>=0&&f<64&&(c>0&&b[f-1]===sg||c<7&&b[f+1]===sg))return true;
  for(const [x] of LIN[2][i])if(b[x]===2*sg)return true;
  for(const [x] of LIN[6][i])if(b[x]===6*sg)return true;
  for(const t of [3,4])for(const l of LIN[t][i])for(const x of l){const v=b[x];if(v){if(v===t*sg||v===5*sg)return true;break}}
  return false}
const jaque=(b,sg)=>atacada(b,b.indexOf(6*sg),-sg);
/* Jugada interna: [desde, hasta, corona] */
function genera(P,sg,solo){
  const b=P.b,o=[],peon=(f,t)=>{if(t<8||t>55)for(const q of solo?[5]:[5,4,3,2])o.push([f,t,q]);else o.push([f,t,0])};
  for(let i=0;i<64;i++){const v=b[i]*sg;if(v<=0)continue;
    if(v===1){const c=i&7,d=i-8*sg;if(!b[d]&&(!solo||d<8||d>55)){peon(i,d);if(!solo&&(i>>3)===(sg>0?6:1)&&!b[d-8*sg])o.push([i,d-8*sg,0])}
      if(c>0&&(b[d-1]*sg<0||d-1===P.e))peon(i,d-1);if(c<7&&(b[d+1]*sg<0||d+1===P.e))peon(i,d+1);continue}
    for(const l of LIN[v][i])for(const t of l){const w=b[t]*sg;if(w>0)break;if(w<0||!solo)o.push([i,t,0]);if(w)break}
    if(v===6&&!solo){const h=sg>0?60:4,k=sg>0?1:4;if(i!==h)continue;
      if(P.c&k&&!b[h+1]&&!b[h+2]&&!atacada(b,h,-sg)&&!atacada(b,h+1,-sg))o.push([h,h+2,0]);
      if(P.c&2*k&&!b[h-1]&&!b[h-2]&&!b[h-3]&&!atacada(b,h,-sg)&&!atacada(b,h-1,-sg))o.push([h,h-2,0])}}
  return o}
const ESQ={0:8,7:4,56:2,63:1,4:12,60:3};
function mueve(P,[f,t,q]){
  const b=P.b.slice(),v=b[f],a=Math.abs(v),sg=v>0?1:-1;b[f]=0;b[t]=q?q*sg:v;let e=-1;
  if(a===1){if(t===P.e)b[t+8*sg]=0;if(Math.abs(t-f)===16)e=(t+f)/2}
  else if(a===6&&Math.abs(t-f)===2){const cor=t>f;b[cor?t+1:t-2]=0;b[cor?t-1:t+1]=4*sg}
  return {b,e,c:P.c&~(ESQ[f]||0)&~(ESQ[t]||0)}}
const legales=(P,sg)=>genera(P,sg).filter(m=>!jaque(mueve(P,m).b,sg));
/* ---------- CPU ---------- */
const CEN=rango(64).map(i=>6-Math.abs((i>>3)-3.5)-Math.abs((i&7)-3.5)+1); // de 0 en la esquina a 6 en el centro
function nota(b,sg){
  let v=0,mat=0;const pe=[Array(8).fill(0),Array(8).fill(0)],al=[0,0],rey=[0,0];
  for(let i=0;i<64;i++){const x=b[i];if(!x)continue;const s=x>0?1:-1,a=x*s,k=s>0?0:1,av=s>0?7-(i>>3):i>>3,c=i&7;let n=VAL[a];if(a>1&&a<6)mat+=n;
    if(a===1){pe[k][c]++;n+=[0,0,3,9,20,40,75,0][av]+(c>1&&c<6?CEN[i]*3:0)-(c>2&&c<5&&av===1?14:0)}
    else if(a===2)n+=CEN[i]*8-18-(av===0?12:0);else if(a===3){n+=CEN[i]*4-(av===0?12:0);al[k]++}
    else if(a===4)n+=av===6?20:0;else if(a===5)n+=CEN[i]*2;else rey[k]=i;
    v+=s*n}
  for(const k of [0,1]){const s=k?-1:1,r=rey[k],av=k?r>>3:7-(r>>3),c=r&7;let n=al[k]>1?28:0;
    if(mat>2600){n+=c>5||c<3?av===0?34:0:-14;n-=av*22;for(const d of [-1,0,1]){const j=r-8*s+d;if(c+d>=0&&c+d<8&&j>=0&&j<64&&b[j]===s)n+=9}}else n+=CEN[r]*9;
    for(let f=0;f<8;f++){const q=pe[k][f];if(!q)continue;if(q>1)n-=14*(q-1);if(!pe[k][f-1]&&!pe[k][f+1])n-=12;if(!pe[1-k][f]&&!pe[1-k][f-1]&&!pe[1-k][f+1])n+=mat>2600?14:36}
    for(let i=0;i<64;i++)if(b[i]===4*s&&!pe[k][i&7])n+=pe[1-k][i&7]?10:20;
    v+=s*n}
  if(mat<1500&&Math.abs(v)>350){const g=v>0?0:1,r=rey[g],q=rey[1-g];v+=(g?-1:1)*((6-CEN[q])*14-4*(Math.abs((r>>3)-(q>>3))+Math.abs((r&7)-(q&7))))} // arrincona al rey solo
  return v*sg}
let tope=0,nodos=0,asesina=[];
const orden=(P,l,pv,kl)=>{const b=P.b,pes=m=>pv&&m[0]===pv[0]&&m[1]===pv[1]&&m[2]===pv[2]?1e6:b[m[1]]?1e4+VAL[Math.abs(b[m[1]])]*10-VAL[Math.abs(b[m[0]])]:m[2]?9e3+m[2]:kl&&m[0]===kl[0]&&m[1]===kl[1]?8e3:CEN[m[1]]-CEN[m[0]];return l.map(m=>[pes(m),m]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])};
function calma(P,sg,al,be){
  if(!(++nodos&255)&&Date.now()>tope)throw 0;
  const n=nota(P.b,sg);if(n>=be)return n;if(n>al)al=n;
  for(const m of orden(P,genera(P,sg,true))){if(n+VAL[Math.abs(P.b[m[1]])]+(m[2]?850:0)+150<al)continue;const Q=mueve(P,m);if(jaque(Q.b,sg))continue;const v=-calma(Q,-sg,-be,-al);if(v>=be)return v;if(v>al)al=v}
  return al}
function busca(P,sg,prof,al,be,ply){
  const j=jaque(P.b,sg);if(j&&ply<12)prof++;if(prof<=0)return calma(P,sg,al,be);
  if(!(++nodos&255)&&Date.now()>tope)throw 0;let hay=false;
  for(const m of orden(P,genera(P,sg),null,asesina[ply])){const Q=mueve(P,m);if(jaque(Q.b,sg))continue;
    const v=hay?(x=>x>al&&x<be?-busca(Q,-sg,prof-1,-be,-al,ply+1):x)(-busca(Q,-sg,prof-1,-al-1,-al,ply+1)):-busca(Q,-sg,prof-1,-be,-al,ply+1);
    hay=true;if(v>al)al=v;if(al>=be){if(!P.b[m[1]])asesina[ply]=m;break}}
  return hay?al:j?-90000+ply:0}
function piensa(s,P,sg,max,ms,ruido){
  let l=baraja(legales(P,sg)),mejor=l[0];if(l.length===1)return mejor;tope=Date.now()+ms;nodos=0;asesina=[];
  const rep=new Map(l.map(m=>[m,(s.rep[clave(mueve(P,m),-sg)]||0)?1:0])),az=new Map(l.map(m=>[m,Math.random()*ruido]));
  try{for(let pr=1;pr<=max;pr++){let al=-1e6,b=null;
    for(const m of orden(P,l,mejor)){const v0=rep.get(m)?0:null,x=ruido?az.get(m):0;const v=v0!==null?v0:-busca(mueve(P,m),-sg,pr-1,-1e6,ruido?1e6:-al,1)+x;if(v>al){al=v;b=m}}
    mejor=b;if(al>80000)break}}catch(e){if(e!==0)throw e}
  return mejor}
/* ---------- Partida ---------- */
const sig=(s,p)=>p===s.bl?1:-1,pos=s=>({b:s.b,e:s.e,c:s.c});
const fuera_=([f,t,q])=>q?{d:[f,t],c:q}:{d:[f,t]},dentro=m=>[m.d[0],m.d[1],m.c||0];
const jug=(s,p)=>legales(pos(s),sig(s,p)).map(fuera_);
/* La captura al paso solo distingue dos posiciones si de verdad se puede hacer */
const clave=(P,sg)=>sg+P.b.join('')+'|'+P.c+'|'+(P.e>=0&&legales(P,sg).some(m=>m[1]===P.e&&P.b[m[0]]===sg)?P.e:'');
function sinMate(b){const r=[];b.forEach((v,i)=>{const a=Math.abs(v);if(a&&a!==6)r.push([a,((i>>3)+(i&7))%2])});return !r.length||r.length===1&&(r[0][0]===2||r[0][0]===3)||r.every(x=>x[0]===3&&x[1]===r[0][1])}
/* ---------- Piezas ----------
   Torneadas: cada una se monta con anillos y cuerpos de revolución. La luz entra por la izquierda y el perfil derecho
   lleva un reflejo. m: metal de lado a lado; s: cara de arriba; o: contorno. */
const metal=c=>{const id=tinte(c);if(!TINTES[id+'m']&&typeof document!=='undefined'){TINTES[id+'m']=1;const v=hondo(c),n=mezcla(v,'#0b0a12',.55),st=a=>a.map(([o,q])=>`<stop offset="${o}" stop-color="${q}"/>`).join('');
  document.querySelector('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}m">${st([[0,n],[.1,v],[.24,c],[.34,mezcla(c,'#ffffff',.78)],[.44,c],[.72,v],[.9,n],[1,mezcla(c,v,.4)]])}</linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2=".6">${st([[0,mezcla(c,'#ffffff',.6)],[.5,c],[1,v]])}</linearGradient><radialGradient id="${id}e" cx=".36" cy=".3" r=".8">${st([[0,'#ffffff'],[.16,mezcla(c,'#ffffff',.55)],[.42,c],[.78,v],[1,n]])}</radialGradient>`)}return id};
const ORO='#ffb61f';
const pzs=c=>{const id=metal(c),os=mezcla(hondo(c),'#0b0a12',.8),x=r=>[50-r,50+r],e=r=>r*.2,tr=`stroke="${os}" stroke-width="1.500" stroke-linejoin="round"`;
  const anillo=(y,h,r)=>{const [a,b]=x(r);return `<path d="M${a} ${y}V${y+h}A${r} ${e(r)} 0 0 0 ${b} ${y+h}V${y}z" fill="url(#${id}m)" ${tr}/><ellipse cx="50" cy="${y}" rx="${r}" ry="${e(r)}" fill="url(#${id}s)" ${tr}/>`};
  const cuerpo=(y0,r0,y1,r1,k=.75)=>{const [a,b]=x(r0),[p,q]=x(r1),m=y0+(y1-y0)*k;return `<path d="M${a} ${y0}C${p} ${m} ${p} ${m} ${p} ${y1}A${r1} ${e(r1)} 0 0 0 ${q} ${y1}C${q} ${m} ${q} ${m} ${b} ${y0}A${r0} ${e(r0)} 0 0 1 ${a} ${y0}z" fill="url(#${id}m)" ${tr}/>`};
  const bola=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}e)" ${tr}/>`;
  return {id,os,tr,anillo,cuerpo,bola,base:r=>`<ellipse cx="51.500" cy="93" rx="${r+3.500}" ry="${e(r)+.6}" fill="#000" opacity=".45"/>${anillo(84,7,r)}${anillo(78.500,4.500,r*.8)}`}};
const PIE=[,
 (z)=>z.base(23)+z.cuerpo(77,15,54,6.500)+z.anillo(51,3.200,12)+z.bola(50,40,12.800),
 (z,o)=>z.base(27)+z.cuerpo(77,19,70,17,.5)+o.anillo(67,3.200,18.500)+
  `<path d="M34 67C33 57 45 54 49 44C43 49 38 50 34 53C31 57 25 57 22 53C18 49 19 45 22 41C27 35 29 31 32 25C35 19 40 16 45 14L46 4L55 13C64 20 68 34 66 47C65 55 61 62 60 68C52 70.500 40 70.500 34 67z" fill="url(#${z.id})" ${z.tr}/><path d="M55 13C62 11.500 67 15 67 20.500C73 21.500 75 26 73 31C78 34 79 38.500 75.500 42.500C79 47 78 51.500 74 54.500C75.500 60 73 64.500 68 67.500C64 69.500 60.500 70 57 70C64 59 68 48 64 36C61 27 56 21 48 17z" fill="url(#${z.id}l)" ${z.tr}/><path d="M67 20.500C64 20.500 61 21.500 58.500 23.500M73 31C70 30.500 66.500 31 63.500 32.500M75.500 42.500C72.500 41.500 69 41.500 66.500 42.500M74 54.500C71 53 68 52.500 65.500 53" fill="none" stroke="${z.os}" stroke-width="1.600" stroke-linecap="round"/><path d="M47.500 8.500L52 13L48 14z" fill="${z.os}" opacity=".75"/><path d="M49 44C54 41 56 36 54 30" fill="none" stroke="${z.os}" stroke-width="1.700" stroke-linecap="round"/><path d="M49 44C52 54 45 60 43 68.500C38 68 35 67.500 34 67C33 57 45 54 49 44z" fill="#fff" opacity=".2"/><path d="M35 25.500C32 32 28 37 24.500 41.500M43 18C40 19 38 20.500 36.500 22.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".85"/><path d="M37.500 30C40 26.500 44.500 26.500 47 29.500C44 32.500 40 33 37.500 30z" fill="#0b0a12"/><circle cx="42" cy="28.900" r="1.200" fill="#fff"/><path d="M36 26.500C40 23.500 45 23.500 49 27" fill="none" stroke="${z.os}" stroke-width="1.700" stroke-linecap="round"/><ellipse cx="25" cy="46.500" rx="1.900" ry="1.300" fill="#0b0a12" transform="rotate(-40 25 46.500)"/><path d="M26 53C29 52 31 50.500 33 48.500" fill="none" stroke="${z.os}" stroke-width="1.600" stroke-linecap="round"/>`,
 (z,o)=>z.base(26)+z.cuerpo(77,17,51,7.500)+o.anillo(47,3.200,14)+z.anillo(43,2.800,10)+`<path d="M41 42.500C32 35 34 24 50 11C66 24 68 35 59 42.500A9 2 0 0 1 41 42.500z" fill="url(#${z.id}m)" ${z.tr}/><path d="M59.400 20.300L50 31.800C50.300 33.600 51.700 34.400 53.200 34L62 24.200z" fill="${z.os}"/><path d="M53.600 34.200L61.900 25" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".55"/>`+o.bola(50,9,4.200),
 (z,o)=>z.base(28)+z.cuerpo(77,20,46,13.500,.6)+o.anillo(42,3.200,17)+z.cuerpo(28,20.500,41,14,.6)+
  `<path d="M43 13.500Q50 11.800 57 13.500V24H43z" fill="url(#${z.id}l)" ${z.tr}/><ellipse cx="50" cy="24.500" rx="19.500" ry="4.300" fill="${z.os}"/><path d="M29.500 17C31 18.600 33.500 19.700 36.500 20.400V28L42.500 29V21.300C47 21.800 53 21.800 57.500 21.300V29L63.500 28V20.400C66.500 19.700 69 18.600 70.500 17V32C64 37.500 36 37.500 29.500 32z" fill="url(#${z.id}m)" ${z.tr}/><path d="M29.500 17L34.500 15.800C36 17.200 38 18 40.500 18.500L36.500 20.400C33.500 19.700 31 18.600 29.500 17zM42.500 21.300L44.500 19C48 19.400 52 19.400 55.500 19L57.500 21.300C53 21.800 47 21.800 42.500 21.300zM63.500 20.400L59.500 18.500C62 18 64 17.200 65.500 15.800L70.500 17C69 18.600 66.500 19.700 63.500 20.400z" fill="url(#${z.id}s)" ${z.tr}/>`,
 (z,o)=>z.base(29)+z.cuerpo(77,19,43,8.500)+o.anillo(39,3.200,16)+z.anillo(35,2.800,11.500)+
  `<path d="M40 34.500C37 28 32 21 27 11.500L36 21.500L38.500 8.500L45 20.500L50 6L55 20.500L61.500 8.500L64 21.500L73 11.500C68 21 63 28 60 34.500A10 2 0 0 1 40 34.500z" fill="url(#${z.id}m)" ${z.tr}/><path d="M37.300 27.500A13.500 2.800 0 0 0 62.700 27.500" fill="none" stroke="${z.os}" stroke-width="1.300" opacity=".7"/>`+[[27,11],[38.500,8],[61.500,8],[73,11]].map(([a,b])=>o.bola(a,b,3.200)).join('')+o.bola(50,5,3.900),
 (z,o)=>z.base(30)+z.cuerpo(77,20,41,9.500)+o.anillo(37,3.200,17)+z.anillo(33,2.800,12.500)+
  `<path d="M39.500 32.500C38 27 35 22 32.500 16.500A17.500 4 0 0 1 67.500 16.500C65 22 62 27 60.500 32.500A10.500 2.200 0 0 1 39.500 32.500z" fill="url(#${z.id}m)" ${z.tr}/><path d="M32 16.500C32 4 45 5 50 9.500C55 5 68 4 68 16.500A18 3.800 0 0 1 32 16.500z" fill="url(#${z.id}m)" ${z.tr}/><path d="M50 9.500C46 12 44.500 16 44.500 20M50 9.500C54 12 55.500 16 55.500 20" fill="none" stroke="${z.os}" stroke-width="1.400" stroke-linecap="round"/><path d="M32 16.500A18 3.800 0 0 0 68 16.500" fill="none" stroke="${z.os}" stroke-width="4.600" stroke-linecap="round"/><path d="M32 16.500A18 3.800 0 0 0 68 16.500" fill="none" stroke="url(#gO)" stroke-width="2.600" stroke-linecap="round"/><path d="M47.800 10V5H43V0.500H47.800V-4H52.200V0.500H57V5H52.200V10z" fill="url(#gO)" stroke="#5a2c00" stroke-width="1.500" stroke-linejoin="round"/>`];
const TAL=[,[1.22,1.14],[1.08,1.03],[1.18,1],[1.14,1.03],[1.08,1],[1.12,1]]; // ancho y alto de cada una, para que se lean bien en el móvil
const dib=(a,c)=>`<g transform="translate(50 94) scale(${TAL[a]}) translate(-50 -94)">${PIE[a](pzs(c),pzs(ORO))}</g>`;
const figura=(a,c)=>`<svg viewBox="-4 -7 108 108" aria-hidden="true">${dib(a,c)}</svg>`;
JUEGOS.ajedrez={nombre:'Ajedrez',min:2,max:2,
  reglas:['Gana quien da jaque mate: atacar al rey sin que pueda escapar. En cada partida empieza uno.','<b>Movimientos:</b> la torre va recta, el alfil en diagonal, la dama de las dos formas y el rey igual, pero de casilla en casilla. El caballo salta en L.','<b>Peón:</b> avanza una casilla, o dos la primera vez, y come en diagonal. Al llegar al fondo se cambia por dama, torre, alfil o caballo.','<b>Al paso:</b> si un peón avanza dos casillas y queda al lado del tuyo, puedes comerlo como si hubiera avanzado una, solo en la jugada siguiente.','<b>Enroque:</b> mueve el rey dos casillas hacia una torre. Vale si ninguno de los dos se ha movido, no hay piezas en medio y el rey no está en jaque ni pasa por una casilla atacada.','<b>Tablas:</b> sin jugadas posibles y sin jaque, posición repetida tres veces, 50 jugadas de cada uno sin comer ni mover peones, o piezas insuficientes para dar mate.','<b>Controles:</b> toca una pieza y después la casilla, o arrástrala.'],
  crea:(n,o,ini)=>{const f=[4,2,3,5,6,3,2,4],b=rango(64).map(i=>i<8?-f[i]:i<16?-1:i>55?f[i-56]:i>47?1:0),s={b,e:-1,c:15,bl:ini%2,t:ini%2,q:0,rep:{},ult:[],k:rango(64),com:[[],[]],jq:-1,msg:`Empieza {${ini%2}}`};s.rep[clave(pos(s),1)]=1;return s},
  turnos:s=>[s.t],
  jugadas:jug,
  aplica(s,p,m){
    const sg=sig(s,p),j=dentro(m),[f,t,q]=j,a=Math.abs(s.b[f]),paso=a===1&&t===s.e,en=paso?t+8*sg:t,v=Math.abs(s.b[en]),P=mueve(pos(s),j),cambia=(x,y)=>{[s.k[x],s.k[y]]=[s.k[y],s.k[x]]}; // k: identidad de cada pieza, para animarla
    if(paso)cambia(en,t);cambia(f,t);const enr=a===6&&Math.abs(t-f)===2;if(enr)t>f?cambia(t+1,t-1):cambia(t-2,t+1);
    Object.assign(s,P);s.ult=[f,t];if(v)s.com[p].push(v);s.q=v||a===1?0:s.q+1;if(!s.q)s.rep={};
    const cl=clave(P,-sg);s.rep[cl]=(s.rep[cl]||0)+1;const jq=jaque(P.b,-sg),hay=legales(P,-sg).length;s.jq=jq?P.b.indexOf(-6*sg):-1;
    const tab=!hay&&!jq?`{${1-p}} no puede mover y no está en jaque`:sinMate(P.b)?'no quedan piezas para dar mate':s.rep[cl]>2?'posición repetida tres veces':s.q>=100?'50 jugadas sin comer ni mover peones':'';
    s.msg=[enr?`{${p}} se enroca`:v?`{${p}} come ${NOM[v]}${paso?' al paso':''}`:q?`{${p}} corona`:'',jq?'Jaque':''].filter(Boolean).join('. ');
    if(!hay&&jq){s.msg='Jaque mate';s.over={g:[p]}}else if(tab){s.msg='Tablas: '+tab;s.over={g:[]}}else s.t=1-p},
  ia(s,p,nv){const P=pos(s),sg=sig(s,p);if(nv===0&&azar(4)===0)return fuera_(elige(legales(P,sg)));return fuera_(piensa(s,P,sg,[1,2,9][nv],[300,500,900][nv],[90,25,0][nv]))},
  ui(u,i,s,yo){const l=jug(s,yo),de=(u.cam||[])[0];
    if(i==='no'){u.cam=null;return}
    if(de!==undefined&&u.cam.length===1){const x=l.filter(m=>m.d[0]===de&&m.d[1]===i);if(x.length>1){u.cam=[de,i];return}if(x.length){u.cam=null;return x[0]}}
    u.cam=de!==i&&l.some(m=>m.d[0]===i)?[i]:null},
  pinta(s,yo,u){
    const l=u.puede?jug(s,yo):[],cam=u.puede?u.cam||[]:[],des=new Set(cam.length===1?l.filter(m=>m.d[0]===cam[0]).map(m=>m.d[1]):[]),mov=new Set(l.map(m=>m.d[0])),gira=!u.gente&&yo>=0&&yo!==s.bl,de=v=>u.col[v>0?s.bl:1-s.bl],ord=gira?rango(64).reverse():rango(64);
    const cor=cam.length===2?l.filter(m=>m.d[0]===cam[0]&&m.d[1]===cam[1]):[];
    return `<div class="ajb"><div class="damas ajed">${ord.map((i,n)=>{const v=s.b[i],clic=u.puede&&!cor.length&&(des.has(i)||mov.has(i)),cs='abcdefgh'[i&7]+(8-(i>>3)),et=clic?'button':'div';
      return `<${et} class="${((i>>3)+(i&7))%2?'o':'c'} ${s.ult.includes(i)?'ult':''} ${cam.includes(i)?'sel':''} ${des.has(i)?'des':''} ${des.has(i)&&v?'come':''} ${s.jq===i?'jaq':''}" ${clic?du(i):''} aria-label="${cs}${v?', '+NOMB[Math.abs(v)]+' de '+u.nom[v>0?s.bl:1-s.bl]:''}">${n%8===0?`<i class="co">${8-(i>>3)}</i>`:''}${n>55?`<i class="co ab">${'abcdefgh'[i&7]}</i>`:''}${v?`<span class="pz ${mov.has(i)&&!cam.length?'pue':''}" data-f="a${s.k[i]}">${figura(Math.abs(v),de(v))}</span>`:''}</${et}>`}).join('')}</div>
    ${cor.length?`<div class="elec coro"><span>Elige la pieza</span><div>${cor.map(m=>`<button ${dm(m)} aria-label="${NOMB[m.c]}">${figura(m.c,u.col[yo])}</button>`).join('')}</div><button class="bt" ${du('no')}>Cancelar</button></div>`:''}</div>`},
  info:(s,p)=>{const v=[0,1,3,3,5,9],m=sg=>suma(s.b.map(x=>x*sg>0?v[Math.abs(x)]||0:0)),d=m(sig(s,p))-m(-sig(s,p));return d>0?`+${d} de ventaja`:p===s.bl?'Salió primero':''},
  bajo:(s,p)=>s.com[p].length?`<div class="comi">${s.com[p].slice().sort((a,b)=>b-a).map(a=>figura(a,COLORES[1-p])).join('')}</div>`:'',
  _:{legales,mueve,figura,dib,piensa,clave,pos}
};
}
