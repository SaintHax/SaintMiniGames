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
/* Posición muerta por peones trabados: solo reyes y peones, ninguno puede avanzar ni comer, y ningún rey llega a comerse uno */
function trabada(P){const b=P.b,peones=rango(64).filter(i=>Math.abs(b[i])===1);if(P.e>=0||b.some(v=>Math.abs(v)>1&&Math.abs(v)<6))return false;
  const ata=(i,sg)=>{const c=i&7,f=i+8*sg;return f>=0&&f<64&&(c>0&&b[f-1]===sg||c<7&&b[f+1]===sg)};
  if(peones.some(i=>Math.abs(b[i-8*b[i]])!==1||ata(i,-b[i])))return false;
  for(const sg of [1,-1]){const ya=new Set([b.indexOf(6*sg)]);for(const i of ya)for(const [x] of LIN[6][i]){if(ya.has(x)||b[x]===sg||ata(x,-sg))continue;if(b[x]===-sg)return false;ya.add(x)}}
  return true}
/* Tablas que se pueden reclamar (artículos 9.2 y 9.3): ya se dan en el tablero o las completa una jugada propia */
function reclama(s,p){const P=pos(s),sg=sig(s,p);if((s.rep[clave(P,sg)]||0)>2)return 'posición repetida tres veces';if(s.q>=100)return '50 jugadas sin comer ni mover peones';
  for(const m of legales(P,sg)){if(P.b[m[1]]||Math.abs(P.b[m[0]])===1)continue;if(s.q>=99)return '50 jugadas sin comer ni mover peones';if((s.rep[clave(mueve(P,m),-sg)]||0)>1)return 'posición repetida tres veces'}
  return ''}
const solo=(s,p)=>!s.b.some(v=>v*sig(s,p)>0&&Math.abs(v)!==6); // le queda solo el rey
/* ---------- Piezas ----------
   Minimalistas: solo lo que identifica a cada una, sobre la misma base y del mismo alto (de 8 a 91 en un cuadro de 100),
   para que llenen la casilla. Dos tonos partidos por la mitad: luz a la izquierda y sombra a la derecha. */
const metal=c=>{const id=tinte(c);if(!TINTES[id+'m']&&typeof document!=='undefined'){TINTES[id+'m']=1;const v=hondo(c),m=(k)=>mezcla(c,v,k);
  document.querySelector('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}m">${[[0,mezcla(c,'#ffffff',.38)],[.5,c],[.5,m(.32)],[1,m(.85)]].map(([o,q])=>`<stop offset="${o}" stop-color="${q}"/>`).join('')}</linearGradient><linearGradient id="${id}k" x1="0" y1=".3" x2="1" y2=".7"><stop offset="0" stop-color="${mezcla(c,'#ffffff',.38)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${m(.6)}"/></linearGradient>`)}return id};
const FIG=[,
  ['M50 11A17 17 0 0 1 60.500 41.400H64A4.500 4.500 0 0 1 64 50.400H60.500C61.500 60 66 67 73 75H27C34 67 38.500 60 39.500 50.400H36A4.500 4.500 0 0 1 36 41.400H39.500A17 17 0 0 1 50 11z'],
  ['M30 75C29.500 65.500 43.500 62.500 46 49C41 47.500 36.500 50.500 33.500 54.500C30 59.500 23.500 61.500 19 57.500C14 53 14.500 47 18.500 41.500C23.500 34.500 25.500 30.500 28 25.500C31.500 18.500 38 14.500 46 13L49.500 8L56.500 13C74 17 83 34 81 53C80 62 77 69 73 75z','M56.500 13C74 17 83 34 81 53C80 62 77 69 73 75H56C65 62 69 48 65 35C62 25.500 57 19 49 13.500L49.500 8z'],
  ['M50 8A6.500 6.500 0 0 1 55 18.600C59.200 21.500 62.700 25 65.500 28.800L48.500 48L56.500 55.500L73 41.500C74.300 45.500 75 49.700 75 54C75 63 70.500 70 63.500 75H36.500C29.500 70 25 63 25 54C25 40.500 33 27 45 18.600A6.500 6.500 0 0 1 50 8z'],
  ['M21 11H35V23H44V11H56V23H65V11H79V32C78 36 72 39 69.500 43L73 75H27L30.500 43C28 39 21 36 21 32z'],
  ['M28 75L15.500 37.500A5.500 5.500 0 1 1 20.500 35.200L31.500 54L31.800 24.600A5.500 5.500 0 1 1 36.600 23.800L43.500 50L47.800 18.600A5.500 5.500 0 1 1 52.200 18.600L56.500 50L63.400 23.800A5.500 5.500 0 1 1 68.200 24.600L68.500 54L79.500 35.200A5.500 5.500 0 1 1 84.500 37.500L72 75z'],
  ['M44.500 6H55.500V13.500H65V24H55.500V34.500C60 31.500 66 31 71.500 32.500C84 35.500 87 47.500 80.500 58C76.500 64.500 73.500 69 72.500 75H27.500C26.500 69 23.500 64.500 19.500 58C13 47.500 16 35.500 28.500 32.500C34 31 40 31.500 44.500 34.500V24H35V13.500H44.500z']];
/* Trazos oscuros que rematan cada figura */
const DET=[,'','M65 23Q71 23.500 76.500 28M67.500 38Q74 38 80 41M66.500 53Q73 53.500 79 57','','M32 44.500H68','M29 66.500H71','M27 66Q50 60 73 66'];
const dib=(a,c)=>{const id=metal(c),os=mezcla(hondo(c),'#0b0a12',.86),[f,s]=FIG[a];
  const pie='<rect x="21" y="81" width="58" height="8.500" rx="3.500"/>',t=(d,k)=>`<g fill="url(#${id}${k})" stroke="url(#${id}${k})" stroke-width="2.500" stroke-linejoin="round">${d}</g>`,cu=`<path d="${f}"/>`;
  return `<g${a===1?' transform="translate(7 6) scale(.86)"':''}><g fill="${os}" stroke="${os}" stroke-width="8" stroke-linejoin="round">${pie}${cu}</g>`+t(pie,'m')+t(cu,s?'k':'m')+(s?`<path d="${s}" fill="${mezcla(c,hondo(c),.85)}" stroke="${mezcla(c,hondo(c),.85)}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="41" cy="31" r="4.300" fill="${os}"/><circle cx="39.700" cy="29.700" r="1.400" fill="#fff"/><circle cx="22.500" cy="50" r="2.300" fill="${os}"/>`:'')+(DET[a]?`<path d="${DET[a]}" fill="none" stroke="${os}" stroke-width="3.400" stroke-linecap="round"/>`:'')+'</g>'};
const figura=(a,c)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${dib(a,c)}</svg>`;
JUEGOS.ajedrez={nombre:'Ajedrez',min:2,max:2,
  reglas:['Reglamento oficial de la FIDE, sin reloj.','<b>Jaque mate:</b> gana quien ataca al rey rival sin que pueda escapar. Un rey en jaque tiene que salir de él, y ninguna jugada puede dejar en jaque al rey propio.','<b>Movimientos:</b> la torre va recta, el alfil en diagonal, la dama de las dos formas y el rey igual, pero de casilla en casilla. El caballo salta en L.','<b>Peón:</b> avanza una casilla, o dos la primera vez, y come en diagonal. Al llegar al fondo se cambia por dama, torre, alfil o caballo, aunque aún los tengas.','<b>Al paso:</b> si un peón avanza dos casillas y queda al lado del tuyo, puedes comerlo como si hubiera avanzado una, solo en la jugada siguiente.','<b>Enroque:</b> mueve el rey dos casillas hacia una torre. Ninguno de los dos se puede haber movido, no puede haber piezas en medio y el rey no puede estar en jaque, pasar por una casilla atacada ni acabar en ella.','<b>Tablas automáticas:</b> ahogado (sin jugadas y sin jaque), posición en la que nadie puede dar mate, posición repetida cinco veces y 75 jugadas de cada uno sin comer ni mover peones.','<b>Tablas que se reclaman</b> en tu turno: posición repetida tres veces y 50 jugadas de cada uno sin comer ni mover peones. El botón aparece cuando tienes derecho.','<b>Tablas de acuerdo:</b> pulsa Ofrecer tablas y haz tu jugada. El rival acepta, o las rechaza al mover.','<b>Abandonar:</b> gana el rival, salvo que solo le quede el rey; entonces son tablas.','<b>Pieza tocada:</b> si activas esta opción, la pieza que tocas y puede mover, se mueve.','<b>Controles:</b> toca una pieza y después la casilla, o arrástrala.'],
  ops:[{k:'toc',t:'Pieza tocada, pieza movida',v:[[0,'No'],[1,'Sí']],d:0}],
  crea:(n,o,ini)=>{const f=[4,2,3,5,6,3,2,4],b=rango(64).map(i=>i<8?-f[i]:i<16?-1:i>55?f[i-56]:i>47?1:0),s={b,e:-1,c:15,bl:ini%2,t:ini%2,q:0,rep:{},ult:[],k:rango(64),com:[[],[]],jq:-1,nj:0,of:-1,toc:(o||{}).toc||0,msg:`Empieza {${ini%2}}`};s.rep[clave(pos(s),1)]=1;return s},
  turnos:s=>[s.t],
  jugadas:jug,
  vale:(s,p,m)=>m.ab?true:m.ac?s.of===1-p:m.rc?!!reclama(s,p):!!m.d&&(!m.of||s.nj>0)&&jug(s,p).some(x=>x.d[0]===m.d[0]&&x.d[1]===m.d[1]&&(x.c||0)===(m.c||0)),
  aplica(s,p,m){
    if(m.ab){const t=solo(s,1-p);s.msg=t?`Tablas: {${p}} abandona, pero {${1-p}} solo tiene el rey`:`{${p}} abandona`;s.over={g:t?[]:[1-p]};return}
    if(m.ac||m.rc){s.msg='Tablas: '+(m.ac?'de acuerdo':reclama(s,p));s.over={g:[]};return}
    const sg=sig(s,p),j=dentro(m),[f,t,q]=j,a=Math.abs(s.b[f]),paso=a===1&&t===s.e,en=paso?t+8*sg:t,v=Math.abs(s.b[en]),P=mueve(pos(s),j),cambia=(x,y)=>{[s.k[x],s.k[y]]=[s.k[y],s.k[x]]}; // k: identidad de cada pieza, para animarla
    if(paso)cambia(en,t);cambia(f,t);const enr=a===6&&Math.abs(t-f)===2;if(enr)t>f?cambia(t+1,t-1):cambia(t-2,t+1);
    Object.assign(s,P);s.ult=[f,t];if(v)s.com[p].push(v);s.q=v||a===1?0:s.q+1;if(!s.q)s.rep={};
    const cl=clave(P,-sg);s.rep[cl]=(s.rep[cl]||0)+1;const jq=jaque(P.b,-sg),hay=legales(P,-sg).length;s.jq=jq?P.b.indexOf(-6*sg):-1;
    const tab=!hay&&!jq?`{${1-p}} no puede mover y no está en jaque`:sinMate(P.b)?'no quedan piezas para dar mate':trabada(P)?'nadie puede dar mate':s.rep[cl]>4?'posición repetida cinco veces':s.q>=150?'75 jugadas sin comer ni mover peones':'';
    s.msg=[enr?`{${p}} se enroca`:v?`{${p}} come ${NOM[v]}${paso?' al paso':''}`:q?`{${p}} corona`:'',jq?'Jaque':'',m.of?`{${p}} ofrece tablas`:''].filter(Boolean).join('. ');
    if(!hay&&jq){s.msg='Jaque mate';s.over={g:[p]}}else if(tab){s.msg='Tablas: '+tab;s.over={g:[]}}else s.t=1-p;s.nj=(s.nj||0)+1;s.of=m.of?p:-1},
  ia(s,p,nv){const P=pos(s),sg=sig(s,p),of=s.of===1-p,rc=!!reclama(s,p);
    if(of||rc){let v;tope=Date.now()+300;nodos=0;asesina=[];try{v=busca(P,sg,3,-1e6,1e6,1)}catch(e){if(e!==0)throw e;v=nota(P.b,sg)}if(rc&&v<40)return {rc:1};if(of&&(v<-120||s.nj>80&&v<30))return {ac:1}}
    if(nv===0&&azar(4)===0)return fuera_(elige(legales(P,sg)));return fuera_(piensa(s,P,sg,[1,2,9][nv],[300,500,900][nv],[90,25,0][nv]))},
  ui(u,i,s,yo){const l=jug(s,yo),de=(u.cam||[])[0];
    if(i==='no'){u.cam=s.toc?[de]:null;return}
    for(const k of ['of','ab'])if(i===k){u[k]=u[k]===s.nj?-1:s.nj;return} // solo valen para este turno
    const tablas=x=>u.of===s.nj&&s.nj?{...x,of:1}:x;
    if(de!==undefined&&u.cam.length===1){const x=l.filter(m=>m.d[0]===de&&m.d[1]===i);if(x.length>1){u.cam=[de,i];return}if(x.length){u.cam=null;return tablas(x[0])}
      if(s.toc&&l.some(m=>m.d[0]===de))return}
    u.cam=de!==i&&l.some(m=>m.d[0]===i)?[i]:null},
  pinta(s,yo,u){
    const l=u.puede?jug(s,yo):[],cam=u.puede?u.cam||[]:[],des=new Set(cam.length===1?l.filter(m=>m.d[0]===cam[0]).map(m=>m.d[1]):[]),mov=new Set(l.map(m=>m.d[0])),gira=!u.gente&&yo>=0&&yo!==s.bl,de=v=>u.col[v>0?s.bl:1-s.bl],ord=gira?rango(64).reverse():rango(64);
    const cor=cam.length===2?l.filter(m=>m.d[0]===cam[0]&&m.d[1]===cam[1]):[];
    return `<div class="ajb"><div class="damas ajed">${ord.map((i,n)=>{const v=s.b[i],clic=u.puede&&!cor.length&&(des.has(i)||mov.has(i)),cs='abcdefgh'[i&7]+(8-(i>>3)),et=clic?'button':'div';
      return `<${et} class="${((i>>3)+(i&7))%2?'o':'c'} ${s.ult.includes(i)?'ult':''} ${cam.includes(i)?'sel':''} ${des.has(i)?'des':''} ${des.has(i)&&v?'come':''} ${s.jq===i?'jaq':''}" ${clic?du(i):''} aria-label="${cs}${v?', '+NOMB[Math.abs(v)]+' de '+u.nom[v>0?s.bl:1-s.bl]:''}">${v?`<span class="pz ${mov.has(i)&&!cam.length?'pue':''}" data-f="a${s.k[i]}">${figura(Math.abs(v),de(v))}</span>`:''}</${et}>`}).join('')}</div>
    ${cor.length?`<div class="elec coro"><span>Elige la pieza</span><div>${cor.map(m=>`<button ${dm(u.of===s.nj&&s.nj?{...m,of:1}:m)} aria-label="${NOMB[m.c]}">${figura(m.c,u.col[yo])}</button>`).join('')}</div><button class="bt" ${du('no')}>Cancelar</button></div>`:''}</div>`},
  pie:(s,yo,u)=>{if(yo<0)return '';const b=(t,a,c)=>`<button class="bt ${c||''}" ${u.puede&&a?a:'disabled'}>${t}</button>`; // siempre ocupa lo mismo, para que el tablero no salte
    return `<div class="ajm">${u.puede&&u.ab===s.nj?b('Sí, abandonar',dm({ab:1}),'pri')+b('Seguir',du('ab')):
      (u.puede&&s.of===1-yo?b('Aceptar tablas',dm({ac:1}),'pri'):u.puede&&reclama(s,yo)?b('Reclamar tablas',dm({rc:1}),'pri'):b(u.puede&&u.of===s.nj&&s.nj?'Ahora mueve':'Ofrecer tablas',s.nj>0&&du('of'),u.puede&&u.of===s.nj&&s.nj?'on':''))+b('Abandonar',du('ab'))}</div>`},
  info:(s,p)=>{const v=[0,1,3,3,5,9],m=sg=>suma(s.b.map(x=>x*sg>0?v[Math.abs(x)]||0:0)),d=m(sig(s,p))-m(-sig(s,p));return d>0?`+${d} de ventaja`:p===s.bl?'Salió primero':''},
  bajo:(s,p)=>s.com[p].length?`<div class="comi">${s.com[p].slice().sort((a,b)=>b-a).map(a=>figura(a,COLORES[1-p])).join('')}</div>`:'',
  _:{reclama,trabada,legales,mueve,figura,dib,piensa,clave,pos}
};
}
