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
   Modelo Staunton, el de los campeonatos. Cada pieza se tornea por partes: se da el perfil derecho (radio, altura) y el
   izquierdo sale en espejo. Un tramo de 2 números es una recta y uno de 6, una curva. */
const metal=c=>{const id=tinte(c);if(!TINTES[id+'m']&&typeof document!=='undefined'){TINTES[id+'m']=1;const v=hondo(c),n=mezcla(v,'#0b0a12',.5),st=a=>a.map(([o,q])=>`<stop offset="${o}" stop-color="${q}"/>`).join('');
  document.querySelector('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}m">${st([[0,n],[.12,v],[.3,c],[.41,mezcla(c,'#ffffff',.72)],[.52,c],[.76,v],[.93,n],[1,v]])}</linearGradient><radialGradient id="${id}e" cx=".38" cy=".3" r=".8">${st([[0,'#ffffff'],[.18,mezcla(c,'#ffffff',.5)],[.45,c],[.8,v],[1,n]])}</radialGradient>`)}return id};
const torno=(p,k=.14)=>{const n=p.length,fin=s=>s.slice(-2),R=([x,y])=>`${50+x} ${y}`,L=([x,y])=>`${50-x} ${y}`,a=p[0],z=fin(p[n-1]);let d='M'+R(a);
  for(let i=1;i<n;i++){const s=p[i];d+=s.length>2?`C${R(s.slice(0,2))} ${R(s.slice(2,4))} ${R(fin(s))}`:'L'+R(s)}
  d+=`Q50 ${z[1]+z[0]*k*2} ${L(z)}`;
  for(let i=n-1;i;i--){const s=p[i],b=fin(p[i-1]);d+=s.length>2?`C${L(s.slice(2,4))} ${L(s.slice(0,2))} ${L(b)}`:'L'+L(b)}
  return d+(a[0]?`Q50 ${a[1]+a[0]*k*2} ${R(a)}`:'')+'z'};
const PIE=(()=>{
  const collar=(r,y,h)=>[[r-1.5,y],[r+.6,y+h*.2,r+.6,y+h*.8,r-1.5,y+h]];
  const base=(z,R)=>`<ellipse cx="51.500" cy="93.500" rx="${R+3}" ry="4.600" fill="#000" opacity=".42"/>`+z.t([[R-.6,87.500],[R+.4,88.500,R+.4,92,R-.6,93]])+z.t([[R*.62,79.500],[R*.95,80.500,R*.98,84,R-1.500,87.500]])+z.t(collar(R*.72,76.500,3.200));
  const fuste=(z,r,y,R,m)=>z.t([[r,y],[r,y+(76.500-y)*.6,r+1.500,72.500,R*(m||.62),76.500]]);
  return [,
  z=>base(z,20.500)+fuste(z,6,60,20.500)+z.b(50,46.500,11)+z.t(collar(12.500,57,3.400)),
  z=>base(z,22.500)+`<path d="M34.500 76.500C33.500 68.500 38 63.500 43 58.500C46.500 55 47.500 52.500 46.500 49.500C42.500 50 39.500 51.500 37 54.500C34.500 57.500 30.500 58.500 27.500 56C24 53 23.500 49.500 26 46C30 40.500 32 37 33.500 32C35 27 38.500 24 43 22.500L43.500 15.500C46.500 17 48.500 19 49.500 21.500L52.500 17.500C54 19 55 20.500 55.500 22C67 26.500 74 37 74.500 49.500C75 61 71.500 69.500 66.500 76.500Q50 81 34.500 76.500z" fill="url(#${z.id})" ${z.tr}/><path d="M55.500 22C67 26.500 74 37 74.500 49.500C75 61 71.500 69.500 66.500 76.500C63.500 77.500 60.500 78.200 57.500 78.500C62.500 69 64.500 59.500 63 50C61 38 56 29.500 49.500 21.500L52.500 17.500C54 19 55 20.500 55.500 22z" fill="url(#${z.id}l)" ${z.tr}/><path d="M56.500 29.500Q61.500 27 65 27.500M60.500 37Q66 34.500 70.500 35.500M63 45Q69 43 74 44.500M64 53.500Q69.500 52.500 74.500 54M63.500 62Q68.500 61.500 73 63.500M61.500 70Q66 70 70 71.500" fill="none" stroke="${z.os}" stroke-width="1.500" stroke-linecap="round"/><path d="M46.500 49.500C51.500 47.500 54.500 43 53.500 37" fill="none" stroke="${z.os}" stroke-width="1.700" stroke-linecap="round"/><path d="M36 30.500C34.500 37 32 42 28.500 47M44 25.500C41.500 26 39.500 27 38 28.500" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/><path d="M38.500 35.500C40.500 32 44.500 31.500 47.500 34.500C45 37.500 41 38 38.500 35.500z" fill="${z.os}"/><circle cx="42.800" cy="34.300" r="1.100" fill="#fff"/><path d="M37.500 31.800C40.500 28.800 45.500 28.600 49 31.500" fill="none" stroke="${z.os}" stroke-width="1.500" stroke-linecap="round"/><ellipse cx="28" cy="50" rx="1.800" ry="1.200" fill="${z.os}" transform="rotate(-45 28 50)"/><path d="M29.500 55.200C32 54.500 33.800 53 35 51" fill="none" stroke="${z.os}" stroke-width="1.400" stroke-linecap="round"/><path d="M50 56C48.500 62.500 43 67 40.500 74" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".3"/>`,
  z=>base(z,21.500)+fuste(z,6.500,54,21.500)+z.t([[1.500,19.500],[7,23,11.500,29.500,11.500,36.500],[11.500,41,9.500,44,7,46.500]])+`<path d="M58.600 26.500L51.300 36.200L54 38.200L61.100 31.200C60.500 29.500 59.700 28 58.600 26.500z" fill="${z.os}"/>`+z.b(50,17,3.500)+z.t(collar(13.500,50,3.600))+z.t(collar(10.500,46.500,3)),
  z=>base(z,23)+fuste(z,10.500,50.500,23,.64)+`<path d="M36 32h28v7H36z" fill="${z.os}"/>`+z.t([[0,32.500],[4.500,32.500],[4.500,37.500],[9,37.300],[9,31.800],[16,31],[16,39.500],[15.500,43,12,43.500,11.500,47]])+z.t(collar(14,46.500,3.600)),
  z=>base(z,24)+fuste(z,7,46,24)+z.t([[0,13],[6,13,9.500,16,10,22]])+z.b(50,11,3.400)+z.t([[0,18.500],[1.500,21.500,4,21.500,5.300,18.200],[6.500,20.700,8.700,20.300,9.800,17.300],[11,19,13,18.300,14.500,15.500],[13,23,9,29.500,8,38.500]])+z.t(collar(15,41.500,4))+z.t(collar(11.500,37.500,3.400)),
  z=>base(z,25)+fuste(z,7.500,43,25)+`<path d="M47.600 13.500L48 9.200L43 10V3L48 3.800L47.200 -.500H52.800L52 3.800L57 3V10L52 9.200L52.400 13.500z" fill="url(#${z.id}m)" ${z.tr}/>`+z.t([[0,12.500],[7,12.500,12.500,14,14,18]])+z.t([[14,18],[12.500,24,9.500,28.500,8.500,35.500]])+z.t(collar(16,38.500,4))+z.t(collar(12.500,34.500,3.400))]})();
/* Alturas oficiales con el rey en 9,5 cm: dama 8,5, alfil 7, caballo 6, torre 5,5 y peón 5. ESC las consigue (ancho y alto); ALT es la altura dibujada */
const ESC=[,[.85,.84],[.83,.775],[.92,.875],[.89,.87],[.96,.98],[.98,1]],ALT=[,50.500,61,71,55.600,86,96];
const dib=(a,c)=>{const id=metal(c),os=mezcla(hondo(c),'#0b0a12',.82),tr=`stroke="${os}" stroke-width="1.400" stroke-linejoin="round"`;
  return `<g transform="translate(50 93) scale(${ESC[a]}) translate(-50 -93)">`+PIE[a]({id,os,tr,t:p=>`<path d="${torno(p)}" fill="url(#${id}m)" ${tr}/>`,b:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}e)" ${tr}/>`})+'</g>'};
const LADO=101; // lo que mide una casilla en las unidades del dibujo: el rey cabe justo
const figura=(a,c,tab)=>`<svg viewBox="${tab?`${50-LADO/2} ${95.2-ALT[a]/2-LADO/2} ${LADO} ${LADO}`:'1 -1.500 98 99'}" aria-hidden="true">${dib(a,c)}</svg>`;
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
      return `<${et} class="${((i>>3)+(i&7))%2?'o':'c'} ${s.ult.includes(i)?'ult':''} ${cam.includes(i)?'sel':''} ${des.has(i)?'des':''} ${des.has(i)&&v?'come':''} ${s.jq===i?'jaq':''}" ${clic?du(i):''} aria-label="${cs}${v?', '+NOMB[Math.abs(v)]+' de '+u.nom[v>0?s.bl:1-s.bl]:''}">${v?`<span class="pz ${mov.has(i)&&!cam.length?'pue':''}" data-f="a${s.k[i]}">${figura(Math.abs(v),de(v),1)}</span>`:''}</${et}>`}).join('')}</div>
    ${cor.length?`<div class="elec coro"><span>Elige la pieza</span><div>${cor.map(m=>`<button ${dm(u.of===s.nj&&s.nj?{...m,of:1}:m)} aria-label="${NOMB[m.c]}">${figura(m.c,u.col[yo])}</button>`).join('')}</div><button class="bt" ${du('no')}>Cancelar</button></div>`:''}</div>`},
  pie:(s,yo,u)=>{if(yo<0)return '';const b=(t,a,c)=>`<button class="bt ${c||''}" ${u.puede&&a?a:'disabled'}>${t}</button>`; // siempre ocupa lo mismo, para que el tablero no salte
    return `<div class="ajm">${u.puede&&u.ab===s.nj?b('Sí, abandonar',dm({ab:1}),'pri')+b('Seguir',du('ab')):
      (u.puede&&s.of===1-yo?b('Aceptar tablas',dm({ac:1}),'pri'):u.puede&&reclama(s,yo)?b('Reclamar tablas',dm({rc:1}),'pri'):b(u.puede&&u.of===s.nj&&s.nj?'Ahora mueve':'Ofrecer tablas',s.nj>0&&du('of'),u.puede&&u.of===s.nj&&s.nj?'on':''))+b('Abandonar',du('ab'))}</div>`},
  info:(s,p)=>{const v=[0,1,3,3,5,9],m=sg=>suma(s.b.map(x=>x*sg>0?v[Math.abs(x)]||0:0)),d=m(sig(s,p))-m(-sig(s,p));return d>0?`+${d} de ventaja`:p===s.bl?'Salió primero':''},
  bajo:(s,p)=>s.com[p].length?`<div class="comi">${s.com[p].slice().sort((a,b)=>b-a).map(a=>figura(a,COLORES[1-p])).join('')}</div>`:'',
  _:{reclama,trabada,legales,mueve,figura,dib,piensa,clave,pos}
};
}
